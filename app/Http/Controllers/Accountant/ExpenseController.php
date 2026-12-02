<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\ExpenseCategoryRequest;
use App\Http\Requests\Finance\ExpenseRequest;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $categoryId = $request->integer('expense_category_id');

        $expenses = Expense::query()
            ->with(['category:id,name', 'recordedByAccountant:id,name'])
            ->when($search !== '', fn ($query) => $query->where('title', 'like', "%{$search}%"))
            ->when($categoryId > 0, fn ($query) => $query->where('expense_category_id', $categoryId))
            ->latest('expense_date')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Accountant/Expenses', [
            'expenses' => $expenses,
            'categories' => ExpenseCategory::query()->orderBy('name')->get(),
            'filters' => [
                'search' => $search,
                'expense_category_id' => $categoryId ?: '',
            ],
        ]);
    }

    public function storeCategory(ExpenseCategoryRequest $request): RedirectResponse
    {
        ExpenseCategory::create($request->validated());

        return back()->with('status', 'Expense category created successfully.');
    }

    public function store(ExpenseRequest $request): RedirectResponse
    {
        Expense::create([
            ...$request->validated(),
            'recorded_by_accountant_id' => Auth::guard('accountant')->id(),
        ]);

        return back()->with('status', 'Expense recorded successfully.');
    }

    public function destroy(Expense $expense): RedirectResponse
    {
        $expense->delete();

        return back()->with('status', 'Expense deleted successfully.');
    }
}

