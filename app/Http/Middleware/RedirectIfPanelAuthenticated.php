<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

abstract class RedirectIfPanelAuthenticated
{
    protected string $panel;

    public function handle(Request $request, Closure $next): Response
    {
        $guard = Auth::guard($this->panel);

        if ($guard->check()) {
            $user = $guard->user();

            if ($user && $user->isActive()) {
                return redirect()->route("{$this->panel}.dashboard");
            }

            $guard->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return $next($request);
    }
}

