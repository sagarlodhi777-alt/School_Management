<?php

namespace App\Http\Middleware;

class EnsureAccountantAuthenticated extends EnsurePanelAuthenticated
{
    protected string $panel = 'accountant';
}

