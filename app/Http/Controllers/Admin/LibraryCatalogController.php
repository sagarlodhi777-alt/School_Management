<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LibraryAuthor;
use App\Models\LibraryBook;
use App\Models\LibraryBookCopy;
use App\Models\LibraryCategory;
use App\Models\LibraryConditionLog;
use App\Models\LibraryPublisher;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LibraryCatalogController extends Controller
{
    public function __construct(
        private readonly LibraryService $libraryService
    ) {}

    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $categoryId = $request->integer('category_id');

        $books = LibraryBook::query()
            ->with(['author:id,name', 'publisher:id,name', 'category:id,name', 'copies'])
            ->withCount(['copies', 'availableCopies'])
            ->when($search !== '', fn ($q) => $q->where(function ($sq) use ($search) {
                $sq->where('title', 'like', "%{$search}%")
                    ->orWhere('isbn', 'like', "%{$search}%")
                    ->orWhere('book_code', 'like', "%{$search}%");
            }))
            ->when($categoryId > 0, fn ($q) => $q->where('category_id', $categoryId))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Library/Books', [
            'books' => $books,
            'categories' => LibraryCategory::orderBy('name')->get(),
            'authors' => LibraryAuthor::orderBy('name')->get(),
            'publishers' => LibraryPublisher::orderBy('name')->get(),
            'filters' => [
                'search' => $search,
                'category_id' => $categoryId ?: '',
            ],
        ]);
    }

    public function storeBook(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'isbn' => ['nullable', 'string', 'max:30', 'unique:library_books,isbn'],
            'book_code' => ['required', 'string', 'max:40', 'unique:library_books,book_code'],
            'author_id' => ['nullable', 'exists:library_authors,id'],
            'publisher_id' => ['nullable', 'exists:library_publishers,id'],
            'category_id' => ['nullable', 'exists:library_categories,id'],
            'edition' => ['nullable', 'string', 'max:60'],
            'publication_year' => ['nullable', 'integer', 'min:1500', 'max:2100'],
            'language' => ['required', 'string', 'max:60'],
            'shelf_number' => ['nullable', 'string', 'max:40'],
            'rack_number' => ['nullable', 'string', 'max:40'],
            'description' => ['nullable', 'string', 'max:1000'],
            'initial_copies' => ['nullable', 'integer', 'min:0', 'max:100'],
        ]);

        $initialCopies = (int) ($validated['initial_copies'] ?? 0);
        unset($validated['initial_copies']);

        $book = LibraryBook::create($validated + ['status' => 'active']);

        for ($i = 0; $i < $initialCopies; $i++) {
            $ids = $this->libraryService->generateCopyIdentifiers();
            LibraryBookCopy::create([
                'book_id' => $book->id,
                'accession_number' => $ids['accession_number'],
                'barcode' => $ids['barcode'],
                'qr_code' => $ids['qr_code'],
                'shelf_location' => trim(($book->shelf_number ?? '') . ' ' . ($book->rack_number ?? '')) ?: null,
                'condition' => 'new',
                'availability_status' => 'available',
            ]);
        }

        return back()->with('status', "Book '{$book->title}' added to catalog.");
    }

    public function updateBook(Request $request, LibraryBook $book): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'isbn' => ['nullable', 'string', 'max:30', Rule::unique('library_books', 'isbn')->ignore($book->id)],
            'book_code' => ['required', 'string', 'max:40', Rule::unique('library_books', 'book_code')->ignore($book->id)],
            'author_id' => ['nullable', 'exists:library_authors,id'],
            'publisher_id' => ['nullable', 'exists:library_publishers,id'],
            'category_id' => ['nullable', 'exists:library_categories,id'],
            'edition' => ['nullable', 'string', 'max:60'],
            'publication_year' => ['nullable', 'integer', 'min:1500', 'max:2100'],
            'language' => ['required', 'string', 'max:60'],
            'shelf_number' => ['nullable', 'string', 'max:40'],
            'rack_number' => ['nullable', 'string', 'max:40'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $book->update($validated);

        return back()->with('status', 'Book updated.');
    }

    public function destroyBook(LibraryBook $book): RedirectResponse
    {
        $hasActiveIssue = $book->copies()->whereHas('issues', fn ($q) => $q->whereIn('status', ['issued', 'overdue']))->exists();
        if ($hasActiveIssue) {
            return back()->with('error', 'Cannot delete book while physical copies are currently issued.');
        }

        $book->delete();

        return back()->with('status', 'Book archived.');
    }

    public function storeCopy(Request $request, LibraryBook $book): RedirectResponse
    {
        $validated = $request->validate([
            'accession_number' => ['nullable', 'string', 'max:50', 'unique:library_book_copies,accession_number'],
            'shelf_location' => ['nullable', 'string', 'max:80'],
            'purchase_date' => ['nullable', 'date'],
            'purchase_price' => ['nullable', 'numeric', 'min:0'],
            'condition' => ['required', Rule::in(['new', 'good', 'damaged', 'under_repair', 'lost'])],
        ]);

        $ids = $this->libraryService->generateCopyIdentifiers();

        LibraryBookCopy::create([
            'book_id' => $book->id,
            'accession_number' => $validated['accession_number'] ?: $ids['accession_number'],
            'barcode' => $ids['barcode'],
            'qr_code' => $ids['qr_code'],
            'shelf_location' => $validated['shelf_location'] ?? null,
            'purchase_date' => $validated['purchase_date'] ?? null,
            'purchase_price' => $validated['purchase_price'] ?? 0,
            'condition' => $validated['condition'],
            'availability_status' => in_array($validated['condition'], ['damaged', 'under_repair', 'lost'], true)
                ? $validated['condition']
                : 'available',
        ]);

        return back()->with('status', 'Physical copy added with barcode & QR code.');
    }

    public function updateCopyCondition(Request $request, LibraryBookCopy $copy): RedirectResponse
    {
        $validated = $request->validate([
            'condition' => ['required', Rule::in(['new', 'good', 'damaged', 'under_repair', 'lost'])],
            'description' => ['nullable', 'string', 'max:500'],
            'replacement_cost' => ['nullable', 'numeric', 'min:0'],
        ]);

        $prev = $copy->condition;
        $newCond = $validated['condition'];

        $availability = $copy->availability_status === 'issued'
            ? 'issued'
            : (in_array($newCond, ['damaged', 'under_repair', 'lost'], true) ? $newCond : 'available');

        $copy->update([
            'condition' => $newCond,
            'availability_status' => $availability,
        ]);

        LibraryConditionLog::create([
            'copy_id' => $copy->id,
            'previous_condition' => $prev,
            'new_condition' => $newCond,
            'description' => $validated['description'] ?? "Condition updated from {$prev} to {$newCond}.",
            'replacement_cost' => $validated['replacement_cost'] ?? 0,
            'resolution_status' => $newCond === 'good' || $newCond === 'new' ? 'restored' : 'reported',
            'reported_at' => now()->toDateString(),
            'resolved_at' => in_array($newCond, ['good', 'new'], true) ? now()->toDateString() : null,
        ]);

        return back()->with('status', 'Book copy condition updated.');
    }

    public function destroyCopy(LibraryBookCopy $copy): RedirectResponse
    {
        if ($copy->issues()->whereIn('status', ['issued', 'overdue'])->exists()) {
            return back()->with('error', 'Cannot delete a copy that has an active issue record.');
        }

        $copy->delete();

        return back()->with('status', 'Physical copy removed.');
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:40', 'unique:library_categories,code'],
            'parent_id' => ['nullable', 'exists:library_categories,id'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        LibraryCategory::create($validated + ['status' => 'active']);

        return back()->with('status', 'Book category created.');
    }

    public function destroyCategory(LibraryCategory $category): RedirectResponse
    {
        if ($category->books()->exists()) {
            return back()->with('error', 'Cannot delete a category that has books.');
        }
        $category->delete();

        return back()->with('status', 'Category deleted.');
    }

    public function storeAuthor(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'country' => ['nullable', 'string', 'max:80'],
            'biography' => ['nullable', 'string', 'max:1000'],
        ]);

        LibraryAuthor::create($validated);

        return back()->with('status', 'Author added.');
    }

    public function storePublisher(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'contact_person' => ['nullable', 'string', 'max:120'],
            'email' => ['nullable', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);

        LibraryPublisher::create($validated);

        return back()->with('status', 'Publisher added.');
    }
}
