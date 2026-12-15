<?php

namespace Tests\Feature;

use App\Models\IntegrationSetting;
use App\Models\Post;
use App\Models\PublishTarget;
use App\Models\QrCode;
use App\Models\User;
use App\Services\Publishers\PublishingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MultiWordPressAndGeneralPostTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_general_post_without_pdf_for_wordpress_secondary(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('posts.store'), [
            'title' => 'ข่าวประชาสัมพันธ์ทั่วไปประจำสัปดาห์',
            'post_type' => 'general',
            'wp_content' => '<p>เนื้อหาข่าวประชาสัมพันธ์ทั่วไป ไม่จำเป็นต้องมีไฟล์ PDF ประกาศ</p>',
            'channels' => ['wordpress_secondary'],
            'publish_action' => 'draft',
            'wp_secondary_category_id' => 12,
        ]);

        $response->assertRedirect(route('posts.index'));

        $post = Post::query()->where('title', 'ข่าวประชาสัมพันธ์ทั่วไปประจำสัปดาห์')->firstOrFail();

        $this->assertSame('general', $post->post_type);
        $this->assertNull($post->pdf_media_id);
        $this->assertSame(12, $post->wp_secondary_category_id);

        $this->assertDatabaseHas('publish_targets', [
            'post_id' => $post->id,
            'channel' => 'wordpress_secondary',
            'status' => 'pending',
        ]);
    }

    public function test_user_can_create_post_publishing_to_both_web1_and_web2(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('posts.store'), [
            'title' => 'ประกาศเผยแพร่ 2 เว็บไซต์พร้อมกัน',
            'post_type' => 'general',
            'wp_content' => '<p>ข่าวประกาศลงทั้งสองเว็บไซต์</p>',
            'channels' => ['wordpress', 'wordpress_secondary'],
            'publish_action' => 'draft',
            'wp_category_id' => 5,
            'wp_secondary_category_id' => 15,
        ]);

        $response->assertRedirect(route('posts.index'));

        $post = Post::query()->where('title', 'ประกาศเผยแพร่ 2 เว็บไซต์พร้อมกัน')->firstOrFail();

        $targets = $post->targets()->pluck('channel')->all();
        $this->assertContains('wordpress', $targets);
        $this->assertContains('wordpress_secondary', $targets);
        $this->assertSame(5, $post->wp_category_id);
        $this->assertSame(15, $post->wp_secondary_category_id);
    }

    public function test_publishing_service_publishes_to_wordpress_secondary(): void
    {
        $user = User::factory()->create();

        IntegrationSetting::query()->create([
            'channel' => 'wordpress_secondary',
            'settings' => ['url' => 'https://web2.example.com', 'username' => 'editor2'],
            'encrypted_credentials' => ['password' => 'app-pass-2'],
        ]);

        Http::fake([
            'https://web2.example.com/wp-json/wp/v2/posts' => Http::response([
                'id' => 888,
                'link' => 'https://web2.example.com/news-888',
            ], 201),
        ]);

        $post = Post::query()->create([
            'title' => 'ทดสอบส่งขึ้น Web 2 จริง',
            'post_type' => 'general',
            'slug' => 'test-web-2',
            'wp_content' => '<p>ทดสอบเนื้อหา</p>',
            'wp_secondary_category_id' => 20,
            'status' => 'publishing',
            'author_id' => $user->id,
        ]);

        $target = PublishTarget::query()->create([
            'post_id' => $post->id,
            'channel' => 'wordpress_secondary',
            'status' => 'pending',
        ]);

        app(PublishingService::class)->publishPost($post);

        $target->refresh();
        $this->assertSame('published', $target->status);
        $this->assertSame('888', $target->external_id);
        $this->assertSame('https://web2.example.com/news-888', $target->external_url);
    }

    public function test_wordpress_categories_uses_short_negative_cache_on_failure(): void
    {
        $user = User::factory()->create();

        IntegrationSetting::query()->create([
            'channel' => 'wordpress',
            'settings' => ['url' => 'https://web1-down.example.com', 'username' => 'editor1'],
            'encrypted_credentials' => ['password' => 'app-pass-1'],
        ]);

        Cache::forget('wordpress.categories');
        Cache::forget('wordpress.categories.failed');

        Http::fake([
            'https://web1-down.example.com/wp-json/wp/v2/categories*' => Http::response([], 500),
        ]);

        $this->actingAs($user)->get(route('posts.create'))->assertOk();
        $this->actingAs($user)->get(route('posts.create'))->assertOk();

        Http::assertSentCount(1);
    }

    public function test_wordpress_secondary_does_not_overwrite_wordpress_url_qr_placeholder_when_web1_target_exists(): void
    {
        $user = User::factory()->create();

        IntegrationSetting::query()->create([
            'channel' => 'wordpress',
            'settings' => ['url' => 'https://web1.example.com', 'username' => 'editor1'],
            'encrypted_credentials' => ['password' => 'app-pass-1'],
        ]);

        IntegrationSetting::query()->create([
            'channel' => 'wordpress_secondary',
            'settings' => ['url' => 'https://web2.example.com', 'username' => 'editor2'],
            'encrypted_credentials' => ['password' => 'app-pass-2'],
        ]);

        Http::fake([
            'https://web1.example.com/wp-json/wp/v2/posts' => Http::response([
                'id' => 111,
                'link' => 'https://web1.example.com/news-111',
            ], 201),
            'https://web2.example.com/wp-json/wp/v2/posts' => Http::response([
                'id' => 222,
                'link' => 'https://web2.example.com/news-222',
            ], 201),
        ]);

        $qr = QrCode::query()->create([
            'user_id' => $user->id,
            'code' => 'TESTWP01',
            'title' => 'QR Test',
            'target_url' => '{wordpress_url}',
            'is_active' => true,
        ]);

        $post = Post::query()->create([
            'title' => 'ทดสอบลำดับ QR Placeholder Web 1',
            'post_type' => 'general',
            'slug' => 'test-qr-priority',
            'wp_content' => '<p>เนื้อหา</p>',
            'image_editor_data' => [
                'elements' => [
                    ['type' => 'qr', 'qrCodeId' => $qr->id],
                ],
            ],
            'status' => 'publishing',
            'author_id' => $user->id,
        ]);

        $web1Target = PublishTarget::query()->create([
            'post_id' => $post->id,
            'channel' => 'wordpress',
            'status' => 'pending',
        ]);

        $web2Target = PublishTarget::query()->create([
            'post_id' => $post->id,
            'channel' => 'wordpress_secondary',
            'status' => 'pending',
        ]);

        $service = app(PublishingService::class);
        $service->publishTarget($post, $web2Target);

        // Web 2 alone should not overwrite {wordpress_url} while Web 1 target exists
        $this->assertSame('{wordpress_url}', $qr->fresh()->target_url);

        $service->publishTarget($post, $web1Target);

        $this->assertSame('https://web1.example.com/news-111', $qr->fresh()->target_url);
    }
}
