<?php

namespace App\Services;

use App\Enums\PublishChannel;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class WordPressCategoryService
{
    public function __construct(
        private IntegrationSettingsService $settings,
    ) {}

    /**
     * Fetch WordPress categories with 1-hour positive cache and 60-second negative cache.
     *
     * @return array<int, mixed>
     */
    public function getCategories(PublishChannel $channel = PublishChannel::WordPress): array
    {
        $cacheKey = $channel->categoryCacheKey();
        if ($cacheKey === null) {
            return [];
        }

        $wordpress = $channel === PublishChannel::WordPressSecondary
            ? $this->settings->wordpressSecondary()
            : $this->settings->wordpress();

        $url = rtrim($wordpress['url'] ?? '', '/');
        if ($url === '' || ($wordpress['username'] ?? '') === '') {
            return [];
        }

        $failedCacheKey = "{$cacheKey}.failed";
        $cached = Cache::get($cacheKey);

        if (is_array($cached) && $cached !== []) {
            return $cached;
        }

        if (Cache::has($failedCacheKey)) {
            return [];
        }

        try {
            $response = Http::connectTimeout(3)
                ->timeout(8)
                ->get($url.'/wp-json/wp/v2/categories', ['per_page' => 100]);

            $categories = $response->successful() ? $response->json() : [];

            if (is_array($categories) && $categories !== []) {
                Cache::forget($failedCacheKey);
                Cache::put($cacheKey, $categories, now()->addHour());

                return $categories;
            }

            Cache::put($failedCacheKey, true, now()->addSeconds(60));

            return [];
        } catch (\Throwable) {
            Cache::put($failedCacheKey, true, now()->addSeconds(60));

            return [];
        }
    }

    public function forgetCache(PublishChannel $channel): void
    {
        $cacheKey = $channel->categoryCacheKey();
        if ($cacheKey === null) {
            return;
        }

        Cache::forget($cacheKey);
        Cache::forget("{$cacheKey}.failed");
    }
}
