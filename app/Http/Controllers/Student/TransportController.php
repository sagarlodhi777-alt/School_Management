<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Services\TransportService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TransportController extends Controller
{
    public function __construct(
        private readonly TransportService $transportService
    ) {}

    public function index(): Response
    {
        $student = Auth::guard('student')->user();
        $summary = $this->transportService->getStudentTransportSummary($student);

        return Inertia::render('Student/Transport', [
            'allocation' => $summary['allocation'],
            'transportFees' => $summary['transportFees'],
        ]);
    }
}
