<?php

namespace App\Http\Controllers\Auth;

use App\Models\Admin;

class AdminAuthController extends PanelAuthController
{
    protected string $panel = 'admin';

    protected string $broker = 'admins';

    protected string $modelClass = Admin::class;
}

