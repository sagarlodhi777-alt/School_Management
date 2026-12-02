<?php

namespace App\Http\Controllers\Auth;

use App\Models\Teacher;

class TeacherAuthController extends PanelAuthController
{
    protected string $panel = 'teacher';

    protected string $broker = 'teachers';

    protected string $modelClass = Teacher::class;
}

