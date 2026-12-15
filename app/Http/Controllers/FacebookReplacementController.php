<?php

namespace App\Http\Controllers;

use App\Enums\PublishChannel;
use App\Jobs\DeleteReplacedFacebookPostJob;
use App\Models\Post;
use App\Models\PostMedia;
use App\Models\PublishTarget;
use App\Services\QueueTriggerService;
use App\Support\FacebookMediaGuard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class FacebookReplacementController extends Controller
{
    public function store(Request $request, Post $post): JsonResponse
    {
        abort_unless($post->author_id === $request->user()->id, 403);

        $post->targets()
            ->where('channel', PublishChannel::Facebook->value)
            ->where('status', 'published')
            ->whereNotNull('external_id')
            ->firstOrFail();

        foreach (['image_editor_data', 'action_buttons'] as $jsonField) {
            if (is_string($request->input($jsonField))) {
                $decoded = json_decode($request->input($jsonField), true);
                if (is_array($decoded)) {
                    $request->merge([$jsonField => $decoded]);
                }
            }
        }

        $request->merge(['channels' => [PublishChannel::Facebook->value]]);
        FacebookMediaGuard::rejectPdf($request);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'wp_content' => 'nullable|string',
            'fb_caption' => 'nullable|string',
            'fb_comment' => 'nullable|string',
            'fb_comment_2' => 'nullable|string',
            'action_buttons' => 'nullable|array',
            'action_buttons.*.label' => 'nullable|string|max:255',
            'action_buttons.*.url' => 'nullable|string|max:2048',
            'pdf_media_id' => 'nullable|integer|exists:post_media,id',
            'pdf_file' => 'nullable|file|mimes:pdf|max:20480',
            'drive_sync_enabled' => 'nullable|boolean',
            'drive_employee_category' => 'nullable|string|max:100',
            'drive_announcement_stage' => 'nullable|string|max:100',
            'drive_document_date' => 'nullable|date',
            'drive_position_title' => 'nullable|string|max:255',
            'drive_custom_filename' => 'nullable|string|max:255',
            'featured_image_id' => 'nullable|integer|exists:post_media,id',
            'image_editor_data' => 'nullable|array',
            'image_editor_data.canvasWidth' => 'nullable|integer|min:320|max:4096',
            'image_editor_data.canvasHeight' => 'nullable|integer|min:320|max:4096',
            'image_editor_data.backgroundColor' => 'nullable|string|max:32',
            'image_editor_data.backgroundImage' => 'nullable|array',
            'image_editor_data.backgroundImage.src' => 'nullable|string|max:4096',
            'image_editor_data.backgroundImage.mediaId' => 'nullable|integer|exists:post_media,id',
            'image_editor_data.elements' => 'nullable|array|max:100',
            'wp_category_id' => 'nullable|integer',
            'file' => 'nullable|file|mimes:jpg,jpeg,png,webp|max:10240',
        ]);

        $copy = DB::transaction(function () use ($request, $post, $validated): Post {
            $featuredImageId = $validated['featured_image_id'] ?? null;
            $pdfMediaId = $validated['pdf_media_id'] ?? $post->pdf_media_id;
            $newMedia = [];

            if ($request->hasFile('file')) {
                $file = $request->file('file');
                $newMedia[] = PostMedia::create([
                    'file_path' => $file->store('media', 'public'),
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $file->getMimeType(),
                    'file_size' => $file->getSize(),
                    'is_featured' => true,
                ]);
                $featuredImageId = $newMedia[array_key_last($newMedia)]->id;
            }

            if ($request->hasFile('pdf_file')) {
                $file = $request->file('pdf_file');
                $newMedia[] = PostMedia::create([
                    'file_path' => $file->store('media', 'public'),
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $file->getMimeType(),
                    'file_size' => $file->getSize(),
                    'category' => 'เอกสารแนบ',
                    'is_featured' => false,
                ]);
                $pdfMediaId = $newMedia[array_key_last($newMedia)]->id;
            }

            $actionButtons = collect($validated['action_buttons'] ?? [])
                ->filter(fn ($button) => trim((string) ($button['label'] ?? '')) !== '' || trim((string) ($button['url'] ?? '')) !== '')
                ->map(fn ($button) => [
                    'label' => trim((string) ($button['label'] ?? '')),
                    'url' => trim((string) ($button['url'] ?? '')),
                ])->values()->all();

            $copy = Post::query()->create([
                'replacement_of_post_id' => $post->id,
                'title' => $validated['title'],
                'slug' => Str::slug($validated['title']).'-replacement-'.Str::lower(Str::random(8)),
                'wp_content' => $validated['wp_content'] ?? $post->wp_content,
                'fb_caption' => $validated['fb_caption'] ?? null,
                'fb_comment' => $validated['fb_comment'] ?? null,
                'fb_comment_2' => $validated['fb_comment_2'] ?? null,
                'action_buttons' => $actionButtons ?: null,
                'pdf_media_id' => $pdfMediaId,
                'drive_sync_enabled' => $request->has('drive_sync_enabled') ? $request->boolean('drive_sync_enabled') : $post->drive_sync_enabled,
                'drive_employee_category' => $validated['drive_employee_category'] ?? $post->drive_employee_category,
                'drive_announcement_stage' => $validated['drive_announcement_stage'] ?? $post->drive_announcement_stage,
                'drive_document_date' => $validated['drive_document_date'] ?? $post->drive_document_date,
                'drive_position_title' => $validated['drive_position_title'] ?? $post->drive_position_title,
                'wp_category_id' => $validated['wp_category_id'] ?? $post->wp_category_id,
                'featured_image_id' => $featuredImageId,
                'image_editor_data' => $validated['image_editor_data'] ?? null,
                'status' => 'draft',
                'author_id' => $request->user()->id,
                'published_at' => null,
                'scheduled_at' => null,
            ]);

            foreach ($newMedia as $media) {
                $media->update(['post_id' => $copy->id]);
            }

            $copy->targets()->create(['channel' => PublishChannel::Facebook->value, 'status' => 'pending']);

            return $copy;
        });

        return response()->json([
            'success' => true,
            'message' => 'สร้างฉบับร่าง Facebook ใหม่แล้ว โพสต์เดิมยังอยู่',
            'post_id' => $copy->id,
            'redirect_url' => route('posts.edit', $copy),
        ]);
    }

    public function deleteOriginal(Request $request, Post $post): JsonResponse
    {
        abort_unless($post->author_id === $request->user()->id, 403);
        abort_unless($post->replacement_of_post_id, 404);

        $post->targets()
            ->where('channel', PublishChannel::Facebook->value)
            ->where('status', 'published')
            ->whereNotNull('external_id')
            ->firstOrFail();

        $original = Post::query()->findOrFail($post->replacement_of_post_id);
        abort_unless($original->author_id === $request->user()->id, 403);

        $target = DB::transaction(function () use ($original): PublishTarget {
            $target = $original->targets()
                ->where('channel', PublishChannel::Facebook->value)
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($target->status === 'published' && $target->external_id, 422);

            $target->update(['status' => 'deleting', 'error_message' => null]);

            return $target;
        });

        DeleteReplacedFacebookPostJob::dispatch($target->id, $target->external_id)->onConnection('database');
        QueueTriggerService::trigger();

        return response()->json([
            'success' => true,
            'message' => 'ส่งคำขอลบโพสต์เก่าเข้าคิวแล้ว โพสต์ใหม่ไม่ถูกกระทบ',
        ]);
    }
}
