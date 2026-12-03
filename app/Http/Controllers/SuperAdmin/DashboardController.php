<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\PlatformActivityLog;
use App\Models\Student;
use App\Models\Subscription;
use App\Models\SubscriptionHistory;
use App\Models\SubscriptionInvoice;
use App\Models\SubscriptionPlan;
use App\Models\SupportTicket;
use App\Models\SupportTicketMessage;
use App\Models\Teacher;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $activeSubs = Subscription::with('plan')->where('status', 'active')->get();
        $mrr = round((float) $activeSubs->sum(fn ($s) => $s->billing_cycle === 'annual' ? ($s->plan->annual_price / 12) : $s->plan->monthly_price), 2);
        $arr = round($mrr * 12, 2);

        $stats = [
            'total_schools' => Tenant::count(),
            'active_schools' => Tenant::where('status', 'active')->count(),
            'trial_schools' => Tenant::where('status', 'trial')->count(),
            'suspended_schools' => Tenant::where('status', 'suspended')->count(),
            'expired_schools' => Tenant::where('status', 'expired')->count(),
            'total_students' => Student::withoutGlobalScope('tenant')->count(),
            'total_teachers' => Teacher::withoutGlobalScope('tenant')->count(),
            'total_admins' => Admin::withoutGlobalScope('tenant')->count(),
            'mrr' => $mrr,
            'arr' => $arr,
        ];

        return Inertia::render('SuperAdmin/Dashboard', [
            'stats' => $stats,
            'tenants' => Tenant::with(['activeSubscription.plan'])->latest()->get(),
            'plans' => SubscriptionPlan::orderBy('monthly_price')->get(),
            'invoices' => SubscriptionInvoice::with('tenant:id,name,code')->latest()->take(20)->get(),
            'tickets' => SupportTicket::with('tenant:id,name,code')->latest()->take(20)->get(),
            'activities' => PlatformActivityLog::latest('created_at')->take(25)->get(),
        ]);
    }

    public function updateTenantStatus(Request $request, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'trial', 'active', 'suspended', 'expired', 'cancelled'])],
        ]);

        $old = $tenant->status;
        $tenant->update([
            'status' => $validated['status'],
            'approved_at' => $validated['status'] === 'active' && ! $tenant->approved_at ? now() : $tenant->approved_at,
        ]);

        PlatformActivityLog::create([
            'actor_type' => 'super_admin',
            'actor_id' => Auth::guard('super_admin')->id(),
            'tenant_id' => $tenant->id,
            'action' => 'tenant_status_updated',
            'description' => "Tenant {$tenant->name} ({$tenant->code}) changed from {$old} to {$validated['status']}.",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('status', "School status updated to {$validated['status']}.");
    }

    public function storePlan(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:40', 'unique:subscription_plans,code'],
            'description' => ['nullable', 'string'],
            'monthly_price' => ['required', 'numeric', 'min:0'],
            'annual_price' => ['required', 'numeric', 'min:0'],
            'trial_days' => ['required', 'integer', 'min:0', 'max:90'],
            'student_limit' => ['required', 'integer', 'min:1'],
            'staff_limit' => ['required', 'integer', 'min:1'],
            'storage_limit_mb' => ['required', 'integer', 'min:100'],
        ]);

        $plan = SubscriptionPlan::create($validated + ['status' => 'active', 'features' => ['academics', 'attendance', 'reports']]);

        PlatformActivityLog::create([
            'actor_type' => 'super_admin',
            'actor_id' => Auth::guard('super_admin')->id(),
            'action' => 'plan_created',
            'description' => "Created subscription plan {$plan->name} ({$plan->code}).",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('status', 'Subscription plan created.');
    }

    public function assignSubscription(Request $request, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'subscription_plan_id' => ['required', 'exists:subscription_plans,id'],
            'billing_cycle' => ['required', Rule::in(['monthly', 'annual'])],
            'status' => ['required', Rule::in(['trial', 'active', 'past_due', 'expired', 'suspended', 'cancelled'])],
        ]);

        DB::transaction(function () use ($tenant, $validated) {
            $plan = SubscriptionPlan::findOrFail($validated['subscription_plan_id']);
            $prev = $tenant->activeSubscription;
            $endsAt = $validated['billing_cycle'] === 'annual' ? now()->addYear() : now()->addMonth();

            $sub = Subscription::create([
                'tenant_id' => $tenant->id,
                'subscription_plan_id' => $plan->id,
                'billing_cycle' => $validated['billing_cycle'],
                'status' => $validated['status'],
                'starts_at' => now(),
                'ends_at' => $endsAt,
                'trial_ends_at' => $validated['status'] === 'trial' ? now()->addDays($plan->trial_days) : null,
            ]);

            SubscriptionHistory::create([
                'tenant_id' => $tenant->id,
                'subscription_id' => $sub->id,
                'old_plan_id' => $prev?->subscription_plan_id,
                'new_plan_id' => $plan->id,
                'action' => $prev ? 'plan_changed' : 'assigned',
                'notes' => "Assigned {$plan->name} ({$validated['billing_cycle']})",
                'acted_by_type' => 'super_admin',
                'acted_by_id' => Auth::guard('super_admin')->id(),
            ]);

            $amount = $validated['billing_cycle'] === 'annual' ? $plan->annual_price : $plan->monthly_price;
            SubscriptionInvoice::create([
                'tenant_id' => $tenant->id,
                'subscription_id' => $sub->id,
                'invoice_number' => 'INV-' . strtoupper($tenant->code) . '-' . now()->format('YmdHis'),
                'amount' => $amount,
                'currency' => 'INR',
                'status' => $validated['status'] === 'active' ? 'paid' : 'pending',
                'due_date' => now()->addDays(7)->toDateString(),
                'paid_at' => $validated['status'] === 'active' ? now() : null,
            ]);

            if (in_array($validated['status'], ['active', 'trial'], true)) {
                $tenant->update(['status' => $validated['status']]);
            }
        });

        return back()->with('status', 'Subscription updated and invoice recorded.');
    }

    public function replyTicket(Request $request, SupportTicket $ticket): RedirectResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'max:2000'],
            'status' => ['required', Rule::in(['open', 'in_progress', 'waiting_for_school', 'resolved', 'closed'])],
        ]);

        SupportTicketMessage::create([
            'support_ticket_id' => $ticket->id,
            'sender_type' => 'super_admin',
            'sender_id' => Auth::guard('super_admin')->id(),
            'message' => $validated['message'],
        ]);

        $ticket->update([
            'status' => $validated['status'],
            'assigned_super_admin_id' => Auth::guard('super_admin')->id(),
        ]);

        return back()->with('status', 'Ticket updated.');
    }
}
