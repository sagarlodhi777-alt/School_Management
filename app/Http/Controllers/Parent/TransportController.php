<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Services\ParentPortalService;
use App\Services\TransportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TransportController extends Controller
{
    public function __construct(
        private readonly ParentPortalService $portalService,
        private readonly TransportService $transportService
    ) {}

    public function index(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null
        );

        $summary = $activeChild
            ? $this->transportService->getStudentTransportSummary($activeChild)
            : ['allocation' => null, 'transportFees' => collect()];

        return Inertia::render('Parent/Transport', [
            'children' => $children,
            'activeChild' => $activeChild,
            'allocation' => $summary['allocation'],
            'transportFees' => $summary['transportFees'],
        ]);
    }
}
