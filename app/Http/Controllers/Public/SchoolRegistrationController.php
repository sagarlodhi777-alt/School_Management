<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\PlatformActivityLog;
use App\Models\SchoolSetting;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class SchoolRegistrationController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Public/RegisterSchool', [
            'plans' => SubscriptionPlan::where('status', 'active')->orderBy('monthly_price')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:160'],
            'school_code' => ['required', 'string', 'max:40', 'alpha_dash', 'unique:tenants,code'],
            'school_email' => ['required', 'email', 'max:160'],
            'contact_number' => ['nullable', 'string', 'max:40'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:80'],
            'state' => ['nullable', 'string', 'max:80'],
            'country' => ['nullable', 'string', 'max:80'],
            'pin_code' => ['nullable', 'string', 'max:20'],
            'website' => ['nullable', 'url', 'max:255'],
            'school_type' => ['nullable', 'string', 'max:60'],
            'board_affiliation' => ['nullable', 'string', 'max:80'],
            'principal_name' => ['nullable', 'string', 'max:120'],
            'admin_name' => ['required', 'string', 'max:120'],
            'admin_email' => ['required', 'email', 'max:160', 'unique:admins,email'],
            'admin_mobile' => ['nullable', 'string', 'max:40'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
            'plan_id' => ['nullable', 'exists:subscription_plans,id'],
        ]);

        $admin = DB::transaction(function () use ($validated, $request) {
            $code = strtoupper($validated['school_code']);
            $plan = ! empty($validated['plan_id'])
                ? SubscriptionPlan::find($validated['plan_id'])
                : SubscriptionPlan::where('code', 'STARTER')->first() ?? SubscriptionPlan::first();

            $tenant = Tenant::create([
                'uuid' => (string) Str::uuid(),
                'name' => $validated['school_name'],
                'code' => $code,
                'subdomain' => Str::slug($code),
                'email' => $validated['school_email'],
                'phone' => $validated['contact_number'] ?? null,
                'address' => $validated['address'] ?? null,
                'city' => $validated['city'] ?? null,
                'state' => $validated['state'] ?? null,
                'country' => $validated['country'] ?? null,
                'pin_code' => $validated['pin_code'] ?? null,
                'website' => $validated['website'] ?? null,
                'school_type' => $validated['school_type'] ?? null,
                'board_affiliation' => $validated['board_affiliation'] ?? null,
                'principal_name' => $validated['principal_name'] ?? null,
                'status' => 'trial',
                'onboarding_completed_at' => now(),
                'approved_at' => now(),
            ]);

            if ($plan) {
                Subscription::create([
                    'tenant_id' => $tenant->id,
                    'subscription_plan_id' => $plan->id,
                    'billing_cycle' => 'monthly',
                    'status' => 'trial',
                    'starts_at' => now(),
                    'trial_ends_at' => now()->addDays($plan->trial_days),
                    'ends_at' => now()->addDays($plan->trial_days),
                ]);
            }

            foreach ([
                'school_name' => $tenant->name,
                'school_email' => $tenant->email,
                'school_phone' => $tenant->phone ?? '',
                'school_address' => $tenant->address ?? '',
            ] as $key => $val) {
                SchoolSetting::create([
                    'tenant_id' => $tenant->id,
                    'key' => $key,
                    'value' => $val,
                    'group' => 'general',
                ]);
            }

            $admin = Admin::create([
                'tenant_id' => $tenant->id,
                'name' => $validated['admin_name'],
                'email' => Str::lower($validated['admin_email']),
                'phone' => $validated['admin_mobile'] ?? null,
                'password' => $validated['password'],
                'role_title' => 'School Administrator',
                'status' => 'active',
            ]);

            PlatformActivityLog::create([
                'actor_type' => 'tenant_registration',
                'actor_id' => $admin->id,
                'tenant_id' => $tenant->id,
                'action' => 'school_registered',
                'description' => "School {$tenant->name} ({$tenant->code}) registered and onboarded.",
                'ip_address' => $request->ip(),
            ]);

            return $admin;
        });

        Auth::guard('admin')->login($admin);
        $request->session()->regenerate();

        return redirect()->route('admin.dashboard')->with('status', 'School registered and trial activated!');
    }
}
