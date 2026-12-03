<?php

namespace App\Http\Middleware;

class RedirectIfParentAuthenticated extends RedirectIfPanelAuthenticated
{
    protected string $panel = 'parent';
}
