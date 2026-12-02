<?php

namespace App\Http\Middleware;

class RedirectIfTeacherAuthenticated extends RedirectIfPanelAuthenticated
{
    protected string $panel = 'teacher';
}

