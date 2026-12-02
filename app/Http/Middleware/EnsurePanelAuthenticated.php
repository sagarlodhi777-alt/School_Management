<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

abstract class EnsurePanelAuthenticated
{
    protected string $panel;

    public function handle(Request $request, Closure $next): Response
    {
        $guard = Auth::guard($this->panel);

        if (! $guard->check()) {
            return redirect()->guest(route("{$this->panel}.login"));
        }

        $user = $guard->user();

        if (! $user || ! $user->isActive()) {
            $guard->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()
                ->route("{$this->panel}.login")
                ->with('error', 'Your account is currently inactive. Please contact the administrator.');
        }

        $response = $next($request);

        $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        $response->headers->set('Pragma', 'no-cache');
        $response->headers->set('Expires', 'Sat, 01 Jan 2000 00:00:00 GMT');

        return $response;
    }
}

