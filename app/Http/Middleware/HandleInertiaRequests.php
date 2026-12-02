<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'adminUser' => function () {
                $admin = Auth::guard('admin')->user();

                return $admin ? [
                    'id' => $admin->id,
                    'name' => $admin->name,
                    'email' => $admin->email,
                    'role_title' => $admin->role_title,
                    'status' => $admin->status,
                ] : null;
            },
            'teacherUser' => function () {
                $teacher = Auth::guard('teacher')->user();

                return $teacher ? [
                    'id' => $teacher->id,
                    'name' => $teacher->name,
                    'email' => $teacher->email,
                    'employee_id' => $teacher->employee_id,
                    'department' => $teacher->department,
                    'status' => $teacher->status,
                ] : null;
            },
            'accountantUser' => function () {
                $accountant = Auth::guard('accountant')->user();

                return $accountant ? [
                    'id' => $accountant->id,
                    'name' => $accountant->name,
                    'email' => $accountant->email,
                    'employee_id' => $accountant->employee_id,
                    'designation' => $accountant->designation,
                    'status' => $accountant->status,
                ] : null;
            },
            'studentUser' => function () {
                $student = Auth::guard('student')->user();

                return $student ? [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'admission_no' => $student->admission_no,
                    'status' => $student->status,
                ] : null;
            },
        ];
    }
}
