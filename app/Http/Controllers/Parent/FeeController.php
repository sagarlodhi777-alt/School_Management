<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Models\FeePayment;
use App\Services\ParentPortalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class FeeController extends Controller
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
            $request->integer('student_id') ?: null,
            'can_view_fees'
        );

        $feeData = $activeChild
            ? $this->portalService->getFeeSummary($activeChild)
            : [
                'fees' => collect(),
                'payments' => collect(),
                'upcomingDues' => collect(),
                'summary' => ['totalBilled' => 0, 'totalDiscount' => 0, 'totalApplicable' => 0, 'totalPaid' => 0, 'outstanding' => 0],
            ];

        return Inertia::render('Parent/Fees', [
            'children' => $children,
            'activeChild' => $activeChild,
            'fees' => $feeData['fees'],
            'payments' => $feeData['payments'],
            'upcomingDues' => $feeData['upcomingDues'],
            'summary' => $feeData['summary'],
            'onlinePaymentConfigured' => false,
        ]);
    }

    public function receipt(FeePayment $payment): Response
    {
        $parent = Auth::guard('parent')->user();
        $this->portalService->resolveAuthorizedChild($parent, (int) $payment->student_id, 'can_view_fees');

        $payment->load([
            'student:id,name,admission_no',
            'studentFee.feeCategory:id,name',
            'studentFee.academicYear:id,name',
            'collectedByAccountant:id,name',
        ]);

        return Inertia::render('Parent/Receipt', [
            'payment' => $payment,
        ]);
    }
}
