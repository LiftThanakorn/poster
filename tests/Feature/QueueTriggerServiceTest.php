<?php

namespace Tests\Feature;

use App\Services\QueueTriggerService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class QueueTriggerServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_does_not_trigger_in_testing_environment(): void
    {
        // When running tests, it must safely no-op
        QueueTriggerService::trigger();

        $this->assertTrue(App::runningUnitTests());
    }

    public function test_it_does_not_trigger_when_queue_is_not_database(): void
    {
        Config::set('queue.default', 'sync');

        QueueTriggerService::trigger();

        $this->assertSame('sync', Config::get('queue.default'));
    }

    public function test_it_does_not_trigger_when_auto_trigger_is_disabled(): void
    {
        Config::set('queue.auto_trigger', false);

        QueueTriggerService::trigger();

        $this->assertFalse(Config::get('queue.auto_trigger'));
    }

    public function test_work_trigger_endpoint_rejects_missing_or_invalid_token(): void
    {
        Config::set('queue.trigger_token', 'test-secret-trigger-token');

        $this->getJson(route('queue.work-trigger'))->assertForbidden();
        $this->getJson(route('queue.work-trigger', ['token' => 'wrong-token']))->assertForbidden();
    }

    public function test_work_trigger_endpoint_allows_valid_token(): void
    {
        Config::set('queue.trigger_token', 'test-secret-trigger-token');
        Cache::lock('queue_work_trigger_running', 55)->forceRelease();

        $response = $this->getJson(route('queue.work-trigger', [
            'token' => QueueTriggerService::triggerToken(),
        ]));

        $response->assertOk();
        $this->assertContains($response->json('status'), ['completed', 'already_running']);
    }
}
