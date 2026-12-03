<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Models\StudentFee;
use App\Models\StudentTransportAllocation;
use App\Services\TransportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TransportFeeController extends Controller
{
    public function __construct(
        private readonly TransportService $transportService
    ) {}

    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();

        $allocations = StudentTransportAllocation::query()
            ->where('status', 'active')
            ->with(['student:id,name,admission_no', 'route:id,name,code', 'vehicle:id,registration_number'])
            ->when($search !== '', fn ($q) => $q->whereHas('student', fn ($sq) => $sq
                ->where('name', 'like', "%{$search}%")
                ->orWhere('admission_no', 'like', "%{$search}%")))
            ->latest()
            ->get();

        $transportFees = StudentFee::query()
            ->whereNotNull('transport_allocation_id')
            ->with(['student:id,name,admission_no', 'academicYear:id,name', 'payments' => fn ($q) => $q->latest('payment_date')])
            ->when($search !== '', fn ($q) => $q->whereHas('student', fn ($sq) => $sq
                ->where('name', 'like', "%{$search}%")
                ->orWhere('admission_no', 'like', "%{$search}%")))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Accountant/TransportFees', [
            'allocations' => $allocations,
            'transportFees' => $transportFees,
            'stats' => $this->transportService->getDashboardStats(),
            'filters' => ['search' => $search],
        ]);
    }

    public function generate(Request $request, StudentTransportAllocation $allocation): RedirectResponse
    {
        $validated = $request->validate([
            'billing_period' => ['required', 'string', 'max:40'],
            'due_date' => ['nullable', 'date'],
        ]);

        $this->transportService->generateTransportFee(
            $allocation,
            $validated['billing_period'],
            $validated['due_date'] ?? null
        );

        return back()->with('status', 'Transport fee billed to student ledger.');
    }
}
