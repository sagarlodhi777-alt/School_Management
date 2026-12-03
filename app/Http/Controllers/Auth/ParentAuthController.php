<?php

namespace App\Http\Controllers\Auth;

use App\Models\ParentAccount;

class ParentAuthController extends PanelAuthController
{
    protected string $panel = 'parent';

    protected string $broker = 'parents';

    protected string $modelClass = ParentAccount::class;
}
