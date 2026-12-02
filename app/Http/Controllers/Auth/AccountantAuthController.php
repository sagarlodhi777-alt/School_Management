<?php

namespace App\Http\Controllers\Auth;

use App\Models\Accountant;

class AccountantAuthController extends PanelAuthController
{
    protected string $panel = 'accountant';

    protected string $broker = 'accountants';

    protected string $modelClass = Accountant::class;
}

