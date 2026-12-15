<?php

namespace App\Enums;

use App\Services\IntegrationSettingsService;
use App\Services\Publishers\FacebookPublisher;
use App\Services\Publishers\PublisherInterface;
use App\Services\Publishers\WordPressPublisher;
use InvalidArgumentException;

enum PublishChannel: string
{
    case WordPress = 'wordpress';
    case WordPressSecondary = 'wordpress_secondary';
    case Facebook = 'facebook';

    public function label(): string
    {
        return match ($this) {
            self::WordPress => 'WordPress (Web 1)',
            self::WordPressSecondary => 'WordPress (Web 2)',
            self::Facebook => 'Facebook',
        };
    }

    public function shortLabel(): string
    {
        return match ($this) {
            self::WordPress => 'WP Web 1',
            self::WordPressSecondary => 'WP Web 2',
            self::Facebook => 'Facebook',
        };
    }

    public function isWordPress(): bool
    {
        return $this === self::WordPress || $this === self::WordPressSecondary;
    }

    public function categoryCacheKey(): ?string
    {
        return match ($this) {
            self::WordPress => 'wordpress.categories',
            self::WordPressSecondary => 'wordpress_secondary.categories',
            self::Facebook => null,
        };
    }

    public function publisher(?IntegrationSettingsService $settings = null): PublisherInterface
    {
        return match ($this) {
            self::WordPress, self::WordPressSecondary => new WordPressPublisher(
                $settings ?? app(IntegrationSettingsService::class),
                $this->value,
            ),
            self::Facebook => app(FacebookPublisher::class),
        };
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * @return array<int, string>
     */
    public static function wordPressValues(): array
    {
        return [
            self::WordPress->value,
            self::WordPressSecondary->value,
        ];
    }

    public static function validationRule(): string
    {
        return 'in:'.implode(',', self::values());
    }

    public static function publisherFor(string $channel, ?IntegrationSettingsService $settings = null): PublisherInterface
    {
        $resolved = self::tryFrom($channel);
        if (! $resolved) {
            throw new InvalidArgumentException("Unsupported publishing channel [{$channel}].");
        }

        return $resolved->publisher($settings);
    }
}
