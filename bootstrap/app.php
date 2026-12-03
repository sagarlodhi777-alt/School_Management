<?php

use App\Http\Middleware\EnsureAccountantAuthenticated;
use App\Http\Middleware\EnsureAdminAuthenticated;
use App\Http\Middleware\EnsureParentAuthenticated;
use App\Http\Middleware\EnsureStudentAuthenticated;
use App\Http\Middleware\EnsureSuperAdminAuthenticated;
use App\Http\Middleware\EnsureTeacherAuthenticated;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RedirectIfAccountantAuthenticated;
use App\Http\Middleware\RedirectIfAdminAuthenticated;
use App\Http\Middleware\RedirectIfParentAuthenticated;
use App\Http\Middleware\RedirectIfStudentAuthenticated;
use App\Http\Middleware\RedirectIfSuperAdminAuthenticated;
use App\Http\Middleware\RedirectIfTeacherAuthenticated;
use App\Http\Middleware\ResolveTenantContext;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            SecurityHeaders::class,
            ResolveTenantContext::class,
            HandleInertiaRequests::class,
        ]);

        $middleware->alias([
            'auth.admin' => EnsureAdminAuthenticated::class,
            'auth.teacher' => EnsureTeacherAuthenticated::class,
            'auth.student' => EnsureStudentAuthenticated::class,
            'auth.accountant' => EnsureAccountantAuthenticated::class,
            'auth.parent' => EnsureParentAuthenticated::class,
            'auth.super_admin' => EnsureSuperAdminAuthenticated::class,
            'guest.admin' => RedirectIfAdminAuthenticated::class,
            'guest.teacher' => RedirectIfTeacherAuthenticated::class,
            'guest.student' => RedirectIfStudentAuthenticated::class,
            'guest.accountant' => RedirectIfAccountantAuthenticated::class,
            'guest.parent' => RedirectIfParentAuthenticated::class,
            'guest.super_admin' => RedirectIfSuperAdminAuthenticated::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
