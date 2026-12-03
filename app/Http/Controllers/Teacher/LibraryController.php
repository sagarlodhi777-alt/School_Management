<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\LibraryBook;
use App\Models\LibraryMembership;
use App\Models\LibraryReservation;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class LibraryController extends Controller
{
    public function __construct(
        private readonly LibraryService $libraryService
    ) {}

    private function resolveTeacherMembership(): ?LibraryMembership
    {
        $teacher = Auth::guard('teacher')->user();

        return LibraryMembership::query()
            ->where('teacher_id', $teacher->id)
            ->when($teacher->staff, fn ($q) => $q->orWhere('staff_id', $teacher->staff->id))
            ->first();
    }

    public function index(Request $request): Response
    {
        $membership = $this->resolveTeacherMembership();
        $search = $request->string('search')->trim()->value();

        $books = LibraryBook::query()
            ->where('status', 'active')
            ->with(['author:id,name', 'category:id,name'])
            ->withCount(['copies', 'availableCopies'])
            ->when($search !== '', fn ($q) => $q->where('title', 'like', "%{$search}%"))
            ->orderBy('title')
            ->take(24)
            ->get();

        return Inertia::render('Teacher/Library', [
            'membership' => $membership,
            'books' => $books,
            'issues' => $membership
                ? $membership->issues()->with(['book:id,title', 'copy:id,accession_number'])->latest()->get()
                : collect(),
            'fines' => $membership ? $membership->fines()->with('issue.book:id,title')->latest()->get() : collect(),
            'reservations' => $membership ? $membership->reservations()->with('book:id,title')->latest()->get() : collect(),
            'filters' => ['search' => $search],
        ]);
    }

    public function reserve(LibraryBook $book): RedirectResponse
    {
        $membership = $this->resolveTeacherMembership();
        abort_if(! $membership, 403, 'Active library membership required.');

        $this->libraryService->reserveBook($membership, $book);

        return back()->with('status', "Reserved '{$book->title}'.");
    }

    public function cancelReservation(LibraryReservation $reservation): RedirectResponse
    {
        $membership = $this->resolveTeacherMembership();
        abort_unless($membership && (int) $reservation->membership_id === (int) $membership->id, 403);

        $reservation->update(['status' => 'cancelled']);

        return back()->with('status', 'Reservation cancelled.');
    }
}
