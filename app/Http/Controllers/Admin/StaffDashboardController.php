<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\StaffService;
use Inertia\Inertia;
use Inertia\Response;

class StaffDashboardController extends Controller
{
    public function __construct(
        private readonly StaffService $staffService
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Staff/Dashboard', $this->staffService->getDashboardData());
    }
}
