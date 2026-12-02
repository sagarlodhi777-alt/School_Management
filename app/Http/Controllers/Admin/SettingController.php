<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SchoolSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings/Index', [
            'settings' => SchoolSetting::getAllAsMap(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'school_name' => ['required', 'string', 'max:160'],
            'school_code' => ['nullable', 'string', 'max:40'],
            'school_email' => ['nullable', 'email', 'max:150'],
            'school_phone' => ['nullable', 'string', 'max:40'],
            'school_address' => ['nullable', 'string', 'max:500'],
            'principal_name' => ['nullable', 'string', 'max:120'],
            'currency_symbol' => ['required', 'string', 'max:10'],
            'attendance_min_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $groups = [
            'school_name' => 'profile',
            'school_code' => 'profile',
            'school_email' => 'profile',
            'school_phone' => 'profile',
            'school_address' => 'profile',
            'principal_name' => 'profile',
            'currency_symbol' => 'general',
            'attendance_min_percentage' => 'academic',
        ];

        foreach ($data as $key => $value) {
            SchoolSetting::updateOrCreate(
                ['key' => $key],
                [
                    'value' => $value === null ? '' : (string) $value,
                    'group' => $groups[$key] ?? 'general',
                ],
            );
        }

        return back()->with('status', 'System settings saved successfully.');
    }
}

