<?php

namespace App\Http\Middleware;

class EnsureStudentAuthenticated extends EnsurePanelAuthenticated
{
    protected string $panel = 'student';
}

