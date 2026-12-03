<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LibraryBook;
use App\Models\LibraryBookCopy;
use App\Models\LibraryCategory;
use App\Models\LibraryFine;
use App\Models\LibraryIssue;
use App\Models\LibraryReservation;
use App\Models\LibrarySetting;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class LibraryDashboardController extends Controller
{
    public function __construct(
        private readonly LibraryService $libraryService
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Library/Dashboard', $this->libraryService->getDashboardData());
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Library/Settings', [
            'settings' => LibrarySetting::current(),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'max_books_student' => ['required', 'integer', 'min:1', 'max:50'],
            'max_books_staff' => ['required', 'integer', 'min:1', 'max:50'],
            'student_borrow_days' => ['required', 'integer', 'min:1', 'max:180'],
            'staff_borrow_days' => ['required', 'integer', 'min:1', 'max:365'],
            'fine_per_day' => ['required', 'numeric', 'min:0'],
            'grace_period_days' => ['required', 'integer', 'min:0', 'max:30'],
            'max_fine_limit' => ['required', 'numeric', 'min:0'],
            'reservation_expiry_days' => ['required', 'integer', 'min:1', 'max:30'],
            'opening_time' => ['required', 'string', 'max:10'],
            'closing_time' => ['required', 'string', 'max:10'],
        ]);

        LibrarySetting::current()->update($validated);

        return back()->with('status', 'Library settings updated.');
    }

    public function reports(Request $request): Response
    {
        $categoryId = $request->integer('category_id');

        $books = LibraryBook::query()
            ->with(['category:id,name', 'author:id,name', 'publisher:id,name'])
            ->withCount(['copies', 'availableCopies'])
            ->when($categoryId > 0, fn ($q) => $q->where('category_id', $categoryId))
            ->orderBy('title')
            ->get();

        $overdueIssues = LibraryIssue::query()
            ->whereIn('status', ['issued', 'overdue'])
            ->whereDate('due_date', '<', now()->toDateString())
            ->with(['book:id,title', 'copy:id,accession_number', 'membership.student:id,name', 'membership.staff:id,full_name'])
            ->get();

        $fines = LibraryFine::query()
            ->with(['membership.student:id,name', 'membership.staff:id,full_name', 'issue.book:id,title'])
            ->latest()
            ->take(30)
            ->get();

        $lostDamaged = LibraryBookCopy::query()
            ->whereIn('condition', ['lost', 'damaged', 'under_repair'])
            ->with('book:id,title')
            ->get();

        return Inertia::render('Admin/Library/Reports', [
            'books' => $books,
            'overdueIssues' => $overdueIssues,
            'fines' => $fines,
            'lostDamaged' => $lostDamaged,
            'categories' => LibraryCategory::orderBy('name')->get(['id', 'name']),
            'reservationsCount' => LibraryReservation::whereIn('status', ['pending', 'available'])->count(),
            'filters' => ['category_id' => $categoryId ?: ''],
        ]);
    }

    public function exportCsv()
    {
        $books = LibraryBook::query()
            ->with(['category:id,name', 'author:id,name', 'publisher:id,name'])
            ->withCount(['copies', 'availableCopies'])
            ->orderBy('title')
            ->get();

        $csv = "Book Code,ISBN,Title,Author,Category,Publisher,Total Copies,Available Copies\n";
        foreach ($books as $b) {
            $csv .= sprintf(
                "\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%d,%d\n",
                $b->book_code,
                $b->isbn ?? '',
                $b->title,
                $b->author?->name ?? '',
                $b->category?->name ?? '',
                $b->publisher?->name ?? '',
                $b->copies_count,
                $b->available_copies_count
            );
        }

        return HttpResponse::make($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="library-inventory-report.csv"',
        ]);
    }
}
