<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\FeeCategoryRequest;
use App\Models\FeeCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeeCategoryController extends Controller
{
    public function index(Request $request): Response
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

        return Inertia::render('Accountant/FeeCategories', [
            'categories' => $categories,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function store(FeeCategoryRequest $request): RedirectResponse
    {
        FeeCategory::create($request->validated());

        return back()->with('status', 'Fee category created successfully.');
    }

    public function update(FeeCategoryRequest $request, FeeCategory $feeCategory): RedirectResponse
    {
        $feeCategory->update($request->validated());

        return back()->with('status', 'Fee category updated successfully.');
    }

    public function destroy(FeeCategory $feeCategory): RedirectResponse
    {
        $feeCategory->delete();

        return back()->with('status', 'Fee category deleted successfully.');
    }
}

