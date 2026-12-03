<?php

namespace App\Http\Middleware;

use App\Services\Tenancy\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenantContext
{
    public function handle(Request $request, Closure $next): Response
    {
        TenantContext::clear();

        if (! $request->is('super-admin*')) {
            foreach (['admin', 'teacher', 'student', 'accountant', 'parent'] as $guard) {
                if (Auth::guard($guard)->check()) {
                    $user = Auth::guard($guard)->user();
                    if ($user && ! empty($user->tenant_id)) {
                        TenantContext::setById((int) $user->tenant_id);
                    }
                    break;
                }
            }
        }

        $tenant = TenantContext::tenant();
        if (
            $tenant &&
            ! $tenant->isOperational() &&
            ! in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'], true) &&
            ! $request->is('*/logout') &&
            ! $request->is('admin/support*')
        ) {
            if ($request->expectsJson() || $request->is('api/*')) {
                abort(403, "School account is currently {$tenant->status}. Mutating operations are restricted.");
            }

            return back()->with('error', "School account is currently {$tenant->status}. Please contact support or renew your subscription.");
        }

        try {
            return $next($request);
        } finally {
            TenantContext::clear();
        }
    }
}
