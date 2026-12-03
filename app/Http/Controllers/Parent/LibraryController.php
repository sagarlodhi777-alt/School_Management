<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Models\LibraryMembership;
use App\Services\ParentPortalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class LibraryController extends Controller
{
    public function __construct(
        private readonly ParentPortalService $portalService
    ) {}

    public function index(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null
        );

        $membership = $activeChild
            ? LibraryMembership::where('student_id', $activeChild->id)->first()
            : null;

        return Inertia::render('Parent/Library', [
            'children' => $children,
            'activeChild' => $activeChild,
            'membership' => $membership,
            'issues' => $membership
                ? $membership->issues()->with(['book:id,title', 'copy:id,accession_number'])->latest()->get()
                : collect(),
            'fines' => $membership
                ? $membership->fines()->with('issue.book:id,title')->latest()->get()
                : collect(),
        ]);
    }
}
