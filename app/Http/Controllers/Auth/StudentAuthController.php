<?php

namespace App\Http\Controllers\Auth;

use App\Models\Student;

class StudentAuthController extends PanelAuthController
{
    protected string $panel = 'student';

    protected string $broker = 'students';

    protected string $modelClass = Student::class;
}

