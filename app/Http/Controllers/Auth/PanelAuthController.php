<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\PanelForgotPasswordRequest;
use App\Http\Requests\Auth\PanelLoginRequest;
use App\Http\Requests\Auth\PanelResetPasswordRequest;
use App\Models\LoginActivity;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

abstract class PanelAuthController extends Controller
{
    protected string $panel;

    protected string $broker;

    /** @var class-string */
    protected string $modelClass;

    protected function panelStudly(): string
    {
        return Str::studly($this->panel);
    }

    public function showLogin(): Response
    {
        return Inertia::render("Auth/{$this->panelStudly()}Login", [
            'status' => session('status'),
        ]);
    }

    public function login(PanelLoginRequest $request): RedirectResponse
    {
        $request->ensureIsNotRateLimited($this->panel);

        $email = Str::lower($request->string('email')->value());
        $password = $request->string('password')->value();

        $user = $this->modelClass::where('email', $email)->first();

        if ($user && Hash::check($password, $user->password) && ! $user->isActive()) {
            RateLimiter::hit($request->throttleKey($this->panel));
            LoginActivity::create([
                'guard' => $this->panel,
                'user_id' => $user->id,
                'email' => $email,
                'ip_address' => $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 450),
                'status' => 'inactive',
            ]);

            throw ValidationException::withMessages([
                'email' => 'Your account is currently inactive. Please contact the administrator.',
            ]);
        }

        $authenticated = Auth::guard($this->panel)->attempt(
            [
                'email' => $email,
                'password' => $password,
                'status' => 'active',
            ],
            $request->boolean('remember'),
        );

        if (! $authenticated) {
            RateLimiter::hit($request->throttleKey($this->panel));
            LoginActivity::create([
                'guard' => $this->panel,
                'user_id' => $user?->id,
                'email' => $email,
                'ip_address' => $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 450),
                'status' => 'failed',
            ]);

            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        RateLimiter::clear($request->throttleKey($this->panel));

        LoginActivity::create([
            'guard' => $this->panel,
            'user_id' => Auth::guard($this->panel)->id(),
            'email' => $email,
            'ip_address' => $request->ip(),
            'user_agent' => Str::limit((string) $request->userAgent(), 450),
            'status' => 'success',
        ]);

        $request->session()->regenerate();
        $request->session()->forget('url.intended');

        return redirect()->route("{$this->panel}.dashboard");
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard($this->panel)->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route("{$this->panel}.login");
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render("Auth/{$this->panelStudly()}ForgotPassword", [
            'status' => session('status'),
        ]);
    }

    public function sendResetLink(PanelForgotPasswordRequest $request): RedirectResponse
    {
        $email = Str::lower($request->string('email')->value());

        Password::broker($this->broker)->sendResetLink([
            'email' => $email,
        ]);

        // Never reveal whether an email exists in a particular panel.
        return back()->with(
            'status',
            'If an account exists with that email address, we have emailed your password reset link.',
        );
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render("Auth/{$this->panelStudly()}ResetPassword", [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(PanelResetPasswordRequest $request): RedirectResponse
    {
        $status = Password::broker($this->broker)->reset(
            [
                'email' => Str::lower($request->string('email')->value()),
                'password' => $request->string('password')->value(),
                'password_confirmation' => $request->string('password_confirmation')->value(),
                'token' => $request->string('token')->value(),
            ],
            function ($user, string $password): void {
                $user->forceFill([
                    'password' => $password,
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            },
        );

        if ($status === Password::PASSWORD_RESET) {
            return redirect()
                ->route("{$this->panel}.login")
                ->with('status', __($status));
        }

        return back()
            ->withInput($request->only('email'))
            ->withErrors(['email' => __($status)]);
    }
}

