<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LibraryBookCopy;
use App\Models\LibraryFine;
use App\Models\LibraryIssue;
use App\Models\LibraryMembership;
use App\Models\LibraryReservation;
use App\Models\Staff;
use App\Models\Student;
use App\Models\Teacher;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LibraryCirculationController extends Controller
{
    public function __construct(
        private readonly LibraryService $libraryService
    ) {}

    public function members(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();

        $memberships = LibraryMembership::query()
            ->with(['student:id,name,admission_no', 'staff:id,full_name,employee_id', 'teacher:id,name,employee_id'])
            ->withCount(['issues' => fn ($q) => $q->whereIn('status', ['issued', 'overdue'])])
            ->when($search !== '', fn ($q) => $q->where('membership_number', 'like', "%{$search}%"))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Library/Members', [
            'memberships' => $memberships,
            'unlinkedStudents' => Student::where('status', 'active')->whereNotIn('id', LibraryMembership::whereNotNull('student_id')->pluck('student_id'))->orderBy('name')->get(['id', 'name', 'admission_no']),
            'unlinkedStaff' => Staff::where('status', 'active')->whereNotIn('id', LibraryMembership::whereNotNull('staff_id')->pluck('staff_id'))->orderBy('full_name')->get(['id', 'full_name', 'employee_id']),
            'unlinkedTeachers' => Teacher::where('status', 'active')->whereNotIn('id', LibraryMembership::whereNotNull('teacher_id')->pluck('teacher_id'))->orderBy('name')->get(['id', 'name', 'employee_id']),
            'filters' => ['search' => $search],
        ]);
    }

    public function storeMember(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'member_type' => ['required', Rule::in(['student', 'staff'])],
            'student_id' => ['nullable', 'exists:students,id', 'unique:library_memberships,student_id'],
            'staff_id' => ['nullable', 'exists:staff,id', 'unique:library_memberships,staff_id'],
            'teacher_id' => ['nullable', 'exists:teachers,id', 'unique:library_memberships,teacher_id'],
            'start_date' => ['required', 'date'],
            'expiry_date' => ['nullable', 'date', 'after_or_equal:start_date'],
        ]);

        LibraryMembership::create($validated + [
            'membership_number' => $this->libraryService->generateMembershipNumber(),
            'status' => 'active',
        ]);

        return back()->with('status', 'Library membership activated.');
    }

    public function updateMemberStatus(Request $request, LibraryMembership $membership): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['active', 'suspended', 'expired'])],
            'expiry_date' => ['nullable', 'date'],
        ]);

        $membership->update($validated);

        return back()->with('status', 'Membership status updated.');
    }

    public function issues(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $issues = LibraryIssue::query()
            ->with([
                'book:id,title,book_code',
                'copy:id,accession_number,barcode',
                'membership.student:id,name,admission_no',
                'membership.staff:id,full_name,employee_id',
                'membership.teacher:id,name,employee_id',
            ])
            ->when($search !== '', fn ($q) => $q->where(function ($sq) use ($search) {
                $sq->where('issue_number', 'like', "%{$search}%")
                    ->orWhereHas('copy', fn ($cq) => $cq->where('accession_number', 'like', "%{$search}%")->orWhere('barcode', 'like', "%{$search}%"));
            }))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Library/Circulation', [
            'issues' => $issues,
            'memberships' => LibraryMembership::where('status', 'active')
                ->with(['student:id,name,admission_no', 'staff:id,full_name,employee_id', 'teacher:id,name'])
                ->get(),
            'availableCopies' => LibraryBookCopy::where('availability_status', 'available')
                ->with('book:id,title,book_code')
                ->get(),
            'fines' => LibraryFine::with(['membership.student:id,name', 'membership.staff:id,full_name', 'issue.book:id,title'])
                ->latest()
                ->take(30)
                ->get(),
            'reservations' => LibraryReservation::with(['book:id,title', 'membership.student:id,name', 'membership.staff:id,full_name'])
                ->latest()
                ->take(30)
                ->get(),
            'filters' => ['search' => $search, 'status' => $status],
        ]);
    }

    public function issueBook(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'membership_id' => ['required', 'exists:library_memberships,id'],
            'copy_id' => ['nullable', 'exists:library_book_copies,id'],
            'barcode' => ['nullable', 'string', 'max:60'],
            'issue_date' => ['nullable', 'date'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $membership = LibraryMembership::findOrFail($validated['membership_id']);
        $copy = ! empty($validated['copy_id'])
            ? LibraryBookCopy::findOrFail($validated['copy_id'])
            : LibraryBookCopy::where('barcode', $validated['barcode'])->orWhere('accession_number', $validated['barcode'])->firstOrFail();

        $this->libraryService->issueBook(
            $membership,
            $copy,
            $validated['issue_date'] ?? null,
            Auth::guard('admin')->id(),
            $validated['remarks'] ?? null
        );

        return back()->with('status', "Issued '{$copy->book?->title}' ({$copy->accession_number}).");
    }

    public function returnBook(Request $request, LibraryIssue $issue): RedirectResponse
    {
        $validated = $request->validate([
            'return_date' => ['nullable', 'date'],
            'condition' => ['required', Rule::in(['new', 'good', 'damaged', 'under_repair', 'lost'])],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $this->libraryService->returnBook(
            $issue,
            $validated['return_date'] ?? null,
            $validated['condition'],
            Auth::guard('admin')->id(),
            $validated['remarks'] ?? null
        );

        return back()->with('status', 'Book return processed and inventory updated.');
    }

    public function payFine(Request $request, LibraryFine $fine): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_date' => ['required', 'date'],
            'payment_method' => ['required', Rule::in(['cash', 'card', 'upi', 'bank_transfer'])],
            'transaction_reference' => ['nullable', 'string', 'max:120'],
        ]);

        $this->libraryService->recordFinePayment($fine, $validated, Auth::guard('admin')->id(), null);

        return back()->with('status', 'Fine payment recorded.');
    }

    public function waiveFine(Request $request, LibraryFine $fine): RedirectResponse
    {
        $validated = $request->validate([
            'waived_amount' => ['required', 'numeric', 'min:0.01'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $this->libraryService->waiveFine($fine, (float) $validated['waived_amount'], Auth::guard('admin')->id(), $validated['notes'] ?? null);

        return back()->with('status', 'Fine waiver recorded.');
    }

    public function cancelReservation(LibraryReservation $reservation): RedirectResponse
    {
        $reservation->update(['status' => 'cancelled']);

        return back()->with('status', 'Reservation cancelled.');
    }
}
