<?php

namespace App\Http\Middleware;

class EnsureTeacherAuthenticated extends EnsurePanelAuthenticated
{
    protected string $panel = 'teacher';
}

