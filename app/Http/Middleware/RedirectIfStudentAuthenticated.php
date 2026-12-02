<?php

namespace App\Http\Middleware;

class RedirectIfStudentAuthenticated extends RedirectIfPanelAuthenticated
{
    protected string $panel = 'student';
}

