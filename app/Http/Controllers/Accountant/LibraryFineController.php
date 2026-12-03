<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Models\LibraryFine;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LibraryFineController extends Controller
{
    public function __construct(
        private readonly LibraryService $libraryService
    ) {}

    public function index(): Response
    {
        $fines = LibraryFine::query()
            ->with(['membership.student:id,name,admission_no', 'membership.staff:id,full_name,employee_id', 'issue.book:id,title', 'payments'])
            ->latest()
            ->paginate(15);

        return Inertia::render('Accountant/LibraryFines', [
            'fines' => $fines,
        ]);
    }

    public function pay(Request $request, LibraryFine $fine): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_date' => ['required', 'date'],
            'payment_method' => ['required', Rule::in(['cash', 'card', 'upi', 'bank_transfer'])],
            'transaction_reference' => ['nullable', 'string', 'max:120'],
        ]);

        $this->libraryService->recordFinePayment($fine, $validated, null, Auth::guard('accountant')->id());

        return back()->with('status', 'Library fine payment recorded.');
    }
}
