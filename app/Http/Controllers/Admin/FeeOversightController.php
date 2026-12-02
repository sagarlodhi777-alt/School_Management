<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FeeCategory;
use App\Models\FeePayment;
use App\Models\StudentFee;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeeOversightController extends Controller
{
    public function categories(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $categories = FeeCategory::query()
            ->withCount('structures')
            ->when($search !== '', fn ($query) => $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Fees/Categories', [
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function overview(): Response
    {
        $totalBilled = (float) StudentFee::selectRaw('COALESCE(SUM(total_amount - discount_amount), 0) as net')->value('net');
        $totalCollected = (float) StudentFee::sum('paid_amount');
        $totalPending = max(0, round($totalBilled - $totalCollected, 2));

        return Inertia::render('Admin/Fees/Overview', [
            'summary' => [
                'totalBilled' => $totalBilled,
                'totalCollected' => $totalCollected,
                'totalPending' => $totalPending,
            ],
            'pendingFees' => StudentFee::query()
                ->whereIn('status', ['pending', 'partial'])
                ->with(['student:id,name,admission_no', 'feeCategory:id,name'])
                ->latest()
                ->take(20)
                ->get(),
            'recentPayments' => FeePayment::query()
                ->with(['student:id,name,admission_no', 'studentFee:id,title'])
                ->latest('payment_date')
                ->take(20)
                ->get(),
        ]);
    }
}

