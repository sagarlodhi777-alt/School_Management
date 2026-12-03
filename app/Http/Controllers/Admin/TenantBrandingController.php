<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SupportTicket;
use App\Models\SupportTicketMessage;
use App\Services\Tenancy\TenantContext;
use App\Services\Tenancy\TenantLimitService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TenantBrandingController extends Controller
{
    public function __construct(
        private readonly TenantLimitService $limitService
    ) {}

    public function index(): Response
    {
        $tenant = TenantContext::tenant();
        abort_unless($tenant !== null, 403);

        return Inertia::render('Admin/TenantSettings', [
            'tenant' => $tenant->load('activeSubscription.plan'),
            'usage' => $this->limitService->getUsageSummary($tenant),
            'tickets' => SupportTicket::where('tenant_id', $tenant->id)->with('messages')->latest()->get(),
        ]);
    }

    public function updateBranding(Request $request): RedirectResponse
    {
        $tenant = TenantContext::tenant();
        abort_unless($tenant !== null, 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'address' => ['nullable', 'string', 'max:255'],
            'primary_color' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'secondary_color' => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'logo' => ['nullable', 'file', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
        ]);

        $logoPath = $tenant->logo_path;
        if ($request->hasFile('logo')) {
            $logoPath = $request->file('logo')->store("tenants/{$tenant->id}/branding", 'local');
        }

        $tenant->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'primary_color' => $validated['primary_color'],
            'secondary_color' => $validated['secondary_color'],
            'logo_path' => $logoPath,
        ]);

        return back()->with('status', 'School branding updated.');
    }

    public function storeTicket(Request $request): RedirectResponse
    {
        $tenant = TenantContext::tenant();
        abort_unless($tenant !== null, 403);

        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:40'],
            'priority' => ['required', Rule::in(['low', 'normal', 'high', 'urgent'])],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $ticket = SupportTicket::create([
            'ticket_number' => 'TKT-' . strtoupper(Str::random(6)),
            'tenant_id' => $tenant->id,
            'submitted_by_type' => 'admin',
            'submitted_by_id' => (int) Auth::guard('admin')->id(),
            'subject' => $validated['subject'],
            'category' => $validated['category'],
            'priority' => $validated['priority'],
            'status' => 'open',
        ]);

        SupportTicketMessage::create([
            'support_ticket_id' => $ticket->id,
            'sender_type' => 'admin',
            'sender_id' => (int) Auth::guard('admin')->id(),
            'message' => $validated['message'],
        ]);

        return back()->with('status', "Support ticket {$ticket->ticket_number} submitted.");
    }
}
