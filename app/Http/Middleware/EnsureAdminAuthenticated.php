<?php

namespace App\Http\Middleware;

class EnsureAdminAuthenticated extends EnsurePanelAuthenticated
{
    protected string $panel = 'admin';
}

