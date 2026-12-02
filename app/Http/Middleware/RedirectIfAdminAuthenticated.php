<?php

namespace App\Http\Middleware;

class RedirectIfAdminAuthenticated extends RedirectIfPanelAuthenticated
{
    protected string $panel = 'admin';
}

