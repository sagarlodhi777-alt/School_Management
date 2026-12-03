<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('notifications:process-scheduled')->everyFiveMinutes();
Schedule::command('reports:process-scheduled')->hourly();
Schedule::command('schoolos:backup')->dailyAt('02:00');
