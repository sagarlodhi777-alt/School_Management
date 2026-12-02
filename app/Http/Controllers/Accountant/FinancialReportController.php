<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\FeePayment;
use App\Models\StudentFee;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FinancialReportController extends Controller
{
    public function index(Request $request): Response
    {
        $today = now()->toDateString();
        $monthStart = now()->startOfMonth()->toDateString();
        $yearStart = now()->startOfYear()->toDateString();

        $dailyCollection = (float) FeePayment::whereDate('payment_date', $today)->sum('amount');
        $monthlyCollection = (float) FeePayment::whereDate('payment_date', '>=', $monthStart)->sum('amount');
        $annualCollection = (float) FeePayment::whereDate('payment_date', '>=', $yearStart)->sum('amount');
        $monthlyExpenses = (float) Expense::whereDate('expense_date', '>=', $monthStart)->sum('amount');

        $totalBilled = (float) StudentFee::selectRaw('COALESCE(SUM(total_amount - discount_amount), 0) as net')->value('net');
        $totalCollected = (float) StudentFee::sum('paid_amount');
        $totalPending = max(0, round($totalBilled - $totalCollected, 2));

        $pendingFees = StudentFee::query()
            ->whereIn('status', ['pending', 'partial'])
            ->with(['student:id,name,admission_no', 'feeCategory:id,name'])
            ->latest()
            ->take(15)
            ->get();

        $recentPayments = FeePayment::query()
            ->with(['student:id,name,admission_no', 'studentFee:id,title'])
            ->latest('payment_date')
            ->take(15)
            ->get();

        return Inertia::render('Accountant/Reports', [
            'summary' => [
                'dailyCollection' => $dailyCollection,
                'monthlyCollection' => $monthlyCollection,
                'annualCollection' => $annualCollection,
                'monthlyExpenses' => $monthlyExpenses,
                'totalBilled' => $totalBilled,
                'totalCollected' => $totalCollected,
                'totalPending' => $totalPending,
            ],
            'pendingFees' => $pendingFees,
            'recentPayments' => $recentPayments,
        ]);
    }
}

