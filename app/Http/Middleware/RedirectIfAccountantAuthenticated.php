<?php

namespace App\Http\Middleware;

class RedirectIfAccountantAuthenticated extends RedirectIfPanelAuthenticated
{
    protected string $panel = 'accountant';
}

