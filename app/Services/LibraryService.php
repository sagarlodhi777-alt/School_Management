<?php

namespace App\Services;

use App\Models\LibraryActivityLog;
use App\Models\LibraryBook;
use App\Models\LibraryBookCopy;
use App\Models\LibraryCategory;
use App\Models\LibraryConditionLog;
use App\Models\LibraryFine;
use App\Models\LibraryFinePayment;
use App\Models\LibraryIssue;
use App\Models\LibraryMembership;
use App\Models\LibraryReservation;
use App\Models\LibrarySetting;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LibraryService
{
    public function toCents(string|int|float $amount): int
    {
        $str = number_format((float) $amount, 2, '.', '');
        [$whole, $frac] = explode('.', $str);

        return ((int) $whole * 100) + (int) $frac;
    }

    public function fromCents(int $cents): string
    {
        $sign = $cents < 0 ? '-' : '';
        $abs = abs($cents);

        return sprintf('%s%d.%02d', $sign, intdiv($abs, 100), $abs % 100);
    }

    public function logActivity(string $action, string $description, ?string $actorType = null, ?int $actorId = null): void
    {
        LibraryActivityLog::create([
            'action' => $action,
            'description' => $description,
            'actor_type' => $actorType,
            'actor_id' => $actorId,
            'created_at' => now(),
        ]);
    }

    public function generateCopyIdentifiers(): array
    {
        $year = now()->format('Y');
        $count = LibraryBookCopy::count() + 1;

        do {
            $acc = 'ACC-' . $year . '-' . str_pad((string) $count, 5, '0', STR_PAD_LEFT);
            $exists = LibraryBookCopy::where('accession_number', $acc)->exists();
            $count++;
        } while ($exists);

        return [
            'accession_number' => $acc,
            'barcode' => 'BC-' . strtoupper(Str::random(8)),
            'qr_code' => 'QR-' . $acc,
        ];
    }

    public function generateMembershipNumber(): string
    {
        $year = now()->format('Y');
        $count = LibraryMembership::count() + 1;

        do {
            $num = 'LIB-' . $year . '-' . str_pad((string) $count, 4, '0', STR_PAD_LEFT);
            $exists = LibraryMembership::where('membership_number', $num)->exists();
            $count++;
        } while ($exists);

        return $num;
    }

    public function getDashboardData(): array
    {
        $today = now()->toDateString();

        $totalOutstandingFines = (float) LibraryFine::query()
            ->whereIn('status', ['pending', 'partially_paid'])
            ->selectRaw('COALESCE(SUM(fine_amount - paid_amount - waived_amount), 0) as pending')
            ->value('pending');

        return [
            'stats' => [
                'totalBooks' => LibraryBook::count(),
                'totalCopies' => LibraryBookCopy::count(),
                'availableBooks' => LibraryBookCopy::where('availability_status', 'available')->count(),
                'issuedBooks' => LibraryBookCopy::where('availability_status', 'issued')->count(),
                'reservedBooks' => LibraryReservation::whereIn('status', ['pending', 'available'])->count(),
                'overdueBooks' => LibraryIssue::whereIn('status', ['issued', 'overdue'])->whereDate('due_date', '<', $today)->count(),
                'studentMembers' => LibraryMembership::where('member_type', 'student')->where('status', 'active')->count(),
                'staffMembers' => LibraryMembership::where('member_type', 'staff')->where('status', 'active')->count(),
                'issuedToday' => LibraryIssue::whereDate('issue_date', $today)->count(),
                'returnedToday' => LibraryIssue::whereDate('return_date', $today)->count(),
                'pendingReturns' => LibraryIssue::whereIn('status', ['issued', 'overdue'])->count(),
                'outstandingFines' => max(0, round($totalOutstandingFines, 2)),
            ],
            'popularCategories' => LibraryCategory::withCount('books')->orderByDesc('books_count')->take(5)->get(['id', 'name']),
            'recentIssues' => LibraryIssue::with(['book:id,title', 'copy:id,accession_number', 'membership.student:id,name', 'membership.staff:id,full_name', 'membership.teacher:id,name'])
                ->latest()
                ->take(5)
                ->get(),
            'recentReturns' => LibraryIssue::where('status', 'returned')
                ->with(['book:id,title', 'copy:id,accession_number', 'membership.student:id,name', 'membership.staff:id,full_name'])
                ->latest('return_date')
                ->take(5)
                ->get(),
            'recentActivities' => LibraryActivityLog::latest('created_at')->take(8)->get(),
        ];
    }

    /**
     * Issue a physical book copy to an active library member inside a DB transaction.
     *
     * @throws ValidationException
     */
    public function issueBook(
        LibraryMembership $membership,
        LibraryBookCopy $copy,
        ?string $issueDate = null,
        ?int $adminId = null,
        ?string $remarks = null
    ): LibraryIssue {
        return DB::transaction(function () use ($membership, $copy, $issueDate, $adminId, $remarks) {
            $today = $issueDate ?: now()->toDateString();

            if ($membership->status !== 'active') {
                throw ValidationException::withMessages([
                    'membership_id' => 'Library membership is not active.',
                ]);
            }

            if ($membership->expiry_date && $membership->expiry_date->toDateString() < $today) {
                throw ValidationException::withMessages([
                    'membership_id' => 'Library membership has expired.',
                ]);
            }

            $settings = LibrarySetting::current();
            $limit = $membership->member_type === 'staff'
                ? (int) $settings->max_books_staff
                : (int) $settings->max_books_student;

            $activeCount = LibraryIssue::query()
                ->where('membership_id', $membership->id)
                ->whereIn('status', ['issued', 'overdue'])
                ->count();

            if ($activeCount >= $limit) {
                throw ValidationException::withMessages([
                    'membership_id' => "Borrowing limit of {$limit} book(s) reached.",
                ]);
            }

            if (in_array($copy->condition, ['lost', 'damaged', 'under_repair'], true)) {
                throw ValidationException::withMessages([
                    'copy_id' => "Copy is marked as {$copy->condition} and cannot be issued.",
                ]);
            }

            $matchingReservation = LibraryReservation::query()
                ->where('book_id', $copy->book_id)
                ->where('membership_id', $membership->id)
                ->whereIn('status', ['pending', 'available'])
                ->first();

            if ($copy->availability_status === 'reserved' && ! $matchingReservation) {
                throw ValidationException::withMessages([
                    'copy_id' => 'This copy is reserved for another member.',
                ]);
            }

            if (! in_array($copy->availability_status, ['available', 'reserved'], true)) {
                throw ValidationException::withMessages([
                    'copy_id' => 'Selected physical copy is currently unavailable.',
                ]);
            }

            $activeCopyIssue = LibraryIssue::query()
                ->where('copy_id', $copy->id)
                ->whereIn('status', ['issued', 'overdue'])
                ->exists();

            if ($activeCopyIssue) {
                throw ValidationException::withMessages([
                    'copy_id' => 'This physical copy already has an active issue record.',
                ]);
            }

            $borrowDays = $membership->member_type === 'staff'
                ? (int) $settings->staff_borrow_days
                : (int) $settings->student_borrow_days;

            $dueDate = Carbon::parse($today)->addDays($borrowDays)->toDateString();

            $issue = LibraryIssue::create([
                'issue_number' => 'ISS-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5)),
                'copy_id' => $copy->id,
                'book_id' => $copy->book_id,
                'membership_id' => $membership->id,
                'issue_date' => $today,
                'due_date' => $dueDate,
                'daily_fine_rate' => $settings->fine_per_day,
                'grace_days' => $settings->grace_period_days,
                'max_fine_limit' => $settings->max_fine_limit,
                'status' => 'issued',
                'issued_by_admin_id' => $adminId,
                'remarks' => $remarks,
            ]);

            $copy->update(['availability_status' => 'issued']);

            if ($matchingReservation) {
                $matchingReservation->update(['status' => 'fulfilled', 'copy_id' => $copy->id]);
            }

            $this->logActivity('book_issued', "Issued {$copy->accession_number} to {$membership->membership_number}.", 'admin', $adminId);

            try {
                if ($membership->member_type === 'student' && $membership->student_id) {
                    app(\App\Services\NotificationCenterService::class)->dispatchToRecipient('student', (int) $membership->student_id, [
                        'title' => 'Library Book Issued',
                        'message' => "Book '{$copy->book?->title}' ({$copy->accession_number}) has been issued to you. Due date: {$dueDate}.",
                        'category' => 'library',
                        'priority' => 'normal',
                        'channels' => ['in_app'],
                        'action_url' => '/notifications/inbox',
                        'sender_type' => 'admin',
                        'sender_id' => $adminId,
                    ]);
                } elseif ($membership->member_type === 'staff' && $membership->staff?->teacher_id) {
                    app(\App\Services\NotificationCenterService::class)->dispatchToRecipient('teacher', (int) $membership->staff->teacher_id, [
                        'title' => 'Library Book Issued',
                        'message' => "Book '{$copy->book?->title}' ({$copy->accession_number}) has been issued to you. Due date: {$dueDate}.",
                        'category' => 'library',
                        'priority' => 'normal',
                        'channels' => ['in_app'],
                        'action_url' => '/notifications/inbox',
                        'sender_type' => 'admin',
                        'sender_id' => $adminId,
                    ]);
                }
            } catch (\Throwable) {
            }

            return $issue;
        });
    }

    /**
     * Return a physical book copy, calculate decimal-safe overdue fines, and update inventory.
     *
     * @throws ValidationException
     */
    public function returnBook(
        LibraryIssue $issue,
        ?string $returnDate = null,
        string $condition = 'good',
        ?int $adminId = null,
        ?string $remarks = null
    ): LibraryIssue {
        return DB::transaction(function () use ($issue, $returnDate, $condition, $adminId, $remarks) {
            if (! in_array($issue->status, ['issued', 'overdue'], true)) {
                throw ValidationException::withMessages([
                    'issue_id' => 'This issue record has already been closed.',
                ]);
            }

            $returnedOn = Carbon::parse($returnDate ?: now()->toDateString());
            $dueOn = Carbon::parse($issue->due_date);

            $rawOverdueDays = $returnedOn->greaterThan($dueOn) ? (int) $dueOn->diffInDays($returnedOn) : 0;
            $billableDays = max(0, $rawOverdueDays - (int) $issue->grace_days);

            if ($billableDays > 0) {
                $dailyCents = $this->toCents($issue->daily_fine_rate);
                $maxCents = $this->toCents($issue->max_fine_limit);
                $fineCents = min($maxCents, $billableDays * $dailyCents);

                if ($fineCents > 0) {
                    LibraryFine::create([
                        'issue_id' => $issue->id,
                        'membership_id' => $issue->membership_id,
                        'fine_type' => 'late_return',
                        'fine_amount' => $this->fromCents($fineCents),
                        'paid_amount' => '0.00',
                        'waived_amount' => '0.00',
                        'fine_date' => $returnedOn->toDateString(),
                        'status' => 'pending',
                        'notes' => "Late return by {$rawOverdueDays} day(s).",
                    ]);
                }
            }

            $copy = $issue->copy;
            $prevCondition = $copy->condition;

            $newAvailability = match ($condition) {
                'lost' => 'lost',
                'damaged' => 'damaged',
                'under_repair' => 'under_repair',
                default => 'available',
            };

            $issueStatus = $condition === 'lost' ? 'lost' : 'returned';

            $issue->update([
                'return_date' => $returnedOn->toDateString(),
                'status' => $issueStatus,
                'return_condition' => $condition,
                'returned_to_admin_id' => $adminId,
                'remarks' => $remarks ?? $issue->remarks,
            ]);

            $copy->update([
                'condition' => $condition,
                'availability_status' => $newAvailability,
            ]);

            if (in_array($condition, ['lost', 'damaged', 'under_repair'], true)) {
                LibraryConditionLog::create([
                    'copy_id' => $copy->id,
                    'membership_id' => $issue->membership_id,
                    'previous_condition' => $prevCondition,
                    'new_condition' => $condition,
                    'description' => $remarks ?: "Book returned with condition: {$condition}",
                    'replacement_cost' => 0,
                    'resolution_status' => $condition === 'under_repair' ? 'under_repair' : 'reported',
                    'reported_at' => $returnedOn->toDateString(),
                ]);
            }

            $this->logActivity('book_returned', "Returned {$copy->accession_number} ({$condition}).", 'admin', $adminId);

            return $issue;
        });
    }

    public function recordFinePayment(
        LibraryFine $fine,
        array $data,
        ?int $adminId = null,
        ?int $accountantId = null
    ): LibraryFinePayment {
        return DB::transaction(function () use ($fine, $data, $adminId, $accountantId) {
            $outstandingCents = $this->toCents($fine->fine_amount) - $this->toCents($fine->paid_amount) - $this->toCents($fine->waived_amount);
            $payCents = $this->toCents($data['amount']);

            if ($payCents <= 0 || $payCents > $outstandingCents) {
                throw ValidationException::withMessages([
                    'amount' => 'Payment amount must be greater than 0 and not exceed outstanding fine.',
                ]);
            }

            $payment = LibraryFinePayment::create([
                'fine_id' => $fine->id,
                'amount' => $this->fromCents($payCents),
                'payment_date' => $data['payment_date'],
                'payment_method' => $data['payment_method'],
                'transaction_reference' => $data['transaction_reference'] ?? null,
                'recorded_by_admin_id' => $adminId,
                'recorded_by_accountant_id' => $accountantId,
            ]);

            $newPaidCents = $this->toCents($fine->paid_amount) + $payCents;
            $remainingCents = $outstandingCents - $payCents;

            $fine->update([
                'paid_amount' => $this->fromCents($newPaidCents),
                'status' => $remainingCents === 0 ? 'paid' : 'partially_paid',
            ]);

            $this->logActivity('fine_paid', "Fine #{$fine->id} payment of {$this->fromCents($payCents)} recorded.", $accountantId ? 'accountant' : 'admin', $accountantId ?? $adminId);

            return $payment;
        });
    }

    public function waiveFine(LibraryFine $fine, float $waiveAmount, ?int $adminId = null, ?string $notes = null): LibraryFine
    {
        return DB::transaction(function () use ($fine, $waiveAmount, $adminId, $notes) {
            $outstandingCents = $this->toCents($fine->fine_amount) - $this->toCents($fine->paid_amount) - $this->toCents($fine->waived_amount);
            $waiveCents = $this->toCents($waiveAmount);

            if ($waiveCents <= 0 || $waiveCents > $outstandingCents) {
                throw ValidationException::withMessages([
                    'waived_amount' => 'Waiver amount cannot exceed outstanding fine.',
                ]);
            }

            $newWaivedCents = $this->toCents($fine->waived_amount) + $waiveCents;
            $remainingCents = $outstandingCents - $waiveCents;

            $fine->update([
                'waived_amount' => $this->fromCents($newWaivedCents),
                'status' => $remainingCents === 0 ? 'waived' : 'partially_paid',
                'notes' => $notes ?: $fine->notes,
            ]);

            $this->logActivity('fine_waived', "Fine #{$fine->id} waived ({$this->fromCents($waiveCents)}).", 'admin', $adminId);

            return $fine;
        });
    }

    public function reserveBook(LibraryMembership $membership, LibraryBook $book): LibraryReservation
    {
        if ($membership->status !== 'active') {
            throw ValidationException::withMessages([
                'membership_id' => 'Only active library members can reserve books.',
            ]);
        }

        $duplicate = LibraryReservation::query()
            ->where('book_id', $book->id)
            ->where('membership_id', $membership->id)
            ->whereIn('status', ['pending', 'available'])
            ->exists();

        if ($duplicate) {
            throw ValidationException::withMessages([
                'book_id' => 'You already have an active reservation for this book.',
            ]);
        }

        $settings = LibrarySetting::current();

        return LibraryReservation::create([
            'book_id' => $book->id,
            'membership_id' => $membership->id,
            'reservation_date' => now()->toDateString(),
            'expiry_date' => now()->addDays((int) $settings->reservation_expiry_days)->toDateString(),
            'status' => 'pending',
        ]);
    }
}
