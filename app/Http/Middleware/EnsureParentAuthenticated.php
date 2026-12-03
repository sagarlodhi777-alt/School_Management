<?php

namespace App\Http\Middleware;

class EnsureParentAuthenticated extends EnsurePanelAuthenticated
{
    protected string $panel = 'parent';
}
