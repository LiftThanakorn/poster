<?php

namespace App\Support;

use App\Enums\PublishChannel;
use App\Models\PostMedia;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FacebookMediaGuard
{
    public static function rejectPdf(Request $request): void
    {
        $channels = (array) $request->input('channels', []);

        if (! in_array(PublishChannel::Facebook->value, $channels, true)) {
            return;
        }

        $file = $request->file('file');
        if ($file && $file->getMimeType() === 'application/pdf') {
            throw ValidationException::withMessages([
                'file' => 'Facebook ไม่รองรับไฟล์ PDF เป็นรูปประกอบ กรุณาเลือกไฟล์รูปภาพ JPG, PNG หรือ WEBP',
            ]);
        }

        $featuredImageId = $request->input('featured_image_id');
        if ($featuredImageId) {
            $media = PostMedia::query()->find($featuredImageId);

            if ($media?->mime_type === 'application/pdf') {
                throw ValidationException::withMessages([
                    'featured_image_id' => 'ไม่สามารถใช้ไฟล์ PDF เป็นรูปประกอบสำหรับ Facebook ได้',
                ]);
            }
        }
    }
}
