<?php

namespace App\Http\Controllers;

use App\Enums\PublishChannel;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PostAutosaveController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $title = trim((string) ($validated['title'] ?? '')) ?: 'ร่างข่าวที่ยังไม่มีชื่อ';
        $actionButtons = $this->normalizeActionButtons($request->input('action_buttons', []));

        $post = Post::query()->create([
            'title' => $title,
            'post_type' => $validated['post_type'] ?? 'recruitment',
            'slug' => Str::slug($title).'-'.Str::lower(Str::random(8)),
            'wp_content' => $validated['wp_content'] ?? null,
            'fb_caption' => $validated['fb_caption'] ?? null,
            'fb_comment' => $validated['fb_comment'] ?? null,
            'fb_comment_2' => $validated['fb_comment_2'] ?? null,
            'action_buttons' => ! empty($actionButtons) ? $actionButtons : null,
            'pdf_media_id' => $validated['pdf_media_id'] ?? null,
            'drive_sync_enabled' => $request->boolean('drive_sync_enabled', false),
            'drive_employee_category' => $validated['drive_employee_category'] ?? null,
            'drive_announcement_stage' => $validated['drive_announcement_stage'] ?? null,
            'drive_document_date' => $validated['drive_document_date'] ?? null,
            'drive_position_title' => $validated['drive_position_title'] ?? null,
            'status' => 'draft',
            'author_id' => $request->user()->id,
            'wp_category_id' => $validated['wp_category_id'] ?? null,
            'wp_secondary_category_id' => $validated['wp_secondary_category_id'] ?? null,
            'featured_image_id' => $validated['featured_image_id'] ?? null,
            'image_editor_data' => $validated['image_editor_data'] ?? null,
        ]);

        foreach ($validated['channels'] ?? [] as $channel) {
            $post->targets()->create([
                'channel' => $channel,
                'status' => 'pending',
            ]);
        }

        return response()->json([
            'success' => true,
            'post_id' => $post->id,
            'saved_at' => now()->toIso8601String(),
        ]);
    }

    public function update(Request $request, Post $post): JsonResponse
    {
        abort_if($post->author_id !== $request->user()->id, 403);

        if ($post->status !== 'draft') {
            return response()->json([
                'success' => false,
                'message' => 'Autosave ใช้ได้เฉพาะโพสต์ฉบับร่าง',
            ], 422);
        }

        $validated = $this->validatePayload($request);

        if ($post->replacement_of_post_id && isset($validated['channels']) && $validated['channels'] !== [PublishChannel::Facebook->value]) {
            return response()->json(['success' => false, 'message' => 'โพสต์ทดแทนต้องใช้ Facebook เท่านั้น'], 422);
        }

        $updates = collect($validated)->except('channels')->all();
        if (array_key_exists('title', $updates)) {
            $updates['title'] = trim((string) $updates['title']) ?: $post->title;
        }

        if (array_key_exists('action_buttons', $updates)) {
            $updates['action_buttons'] = $this->normalizeActionButtons($updates['action_buttons'] ?? []);
            if (empty($updates['action_buttons'])) {
                $updates['action_buttons'] = null;
            }
        }

        $post->fill($updates);
        $post->status = 'draft';
        $post->save();

        if (array_key_exists('channels', $validated)) {
            $channels = $validated['channels'] ?? [];
            $post->targets()->whereNotIn('channel', $channels)->update(['status' => 'detached']);

            foreach ($channels as $channel) {
                $target = $post->targets()->firstOrNew(['channel' => $channel]);
                if (! $target->exists || $target->status === 'detached') {
                    $target->status = 'pending';
                    $target->external_id = null;
                    $target->external_url = null;
                    $target->error_message = null;
                }
                $target->save();
            }
        }

        return response()->json([
            'success' => true,
            'post_id' => $post->id,
            'saved_at' => now()->toIso8601String(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePayload(Request $request): array
    {
        return $request->validate([
            'title' => 'nullable|string|max:255',
            'post_type' => 'nullable|string|in:recruitment,general',
            'wp_content' => 'nullable|string',
            'fb_caption' => 'nullable|string',
            'fb_comment' => 'nullable|string',
            'fb_comment_2' => 'nullable|string',
            'action_buttons' => 'nullable|array',
            'action_buttons.*.label' => 'nullable|string|max:255',
            'action_buttons.*.url' => 'nullable|string|max:2048',
            'pdf_media_id' => 'nullable|integer|exists:post_media,id',
            'drive_sync_enabled' => 'nullable|boolean',
            'drive_employee_category' => 'nullable|string|max:100',
            'drive_announcement_stage' => 'nullable|string|max:100',
            'drive_document_date' => 'nullable|date',
            'drive_position_title' => 'nullable|string|max:255',
            'channels' => 'nullable|array',
            'channels.*' => PublishChannel::validationRule(),
            'wp_category_id' => 'nullable|integer',
            'wp_secondary_category_id' => 'nullable|integer',
            'featured_image_id' => 'nullable|integer|exists:post_media,id',
            'image_editor_data' => 'nullable|array',
        ]);
    }

    /**
     * @param  array<int, mixed>  $buttons
     * @return array<int, array{label: string, url: string}>
     */
    private function normalizeActionButtons(array $buttons): array
    {
        return collect($buttons)
            ->filter(fn ($btn) => is_array($btn) && (trim((string) ($btn['label'] ?? '')) !== '' || trim((string) ($btn['url'] ?? '')) !== ''))
            ->map(fn ($btn) => [
                'label' => trim((string) ($btn['label'] ?? '')),
                'url' => trim((string) ($btn['url'] ?? '')),
            ])
            ->values()
            ->all();
    }
}
