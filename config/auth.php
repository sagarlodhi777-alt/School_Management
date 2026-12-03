<?php

use App\Models\Accountant;
use App\Models\Admin;
use App\Models\ParentAccount;
use App\Models\Student;
use App\Models\SuperAdmin;
use App\Models\Teacher;

return [

    /*
    |--------------------------------------------------------------------------
    | Authentication Defaults
    |--------------------------------------------------------------------------
    */

    'defaults' => [
        'guard' => env('AUTH_GUARD', 'admin'),
        'passwords' => env('AUTH_PASSWORD_BROKER', 'admins'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Authentication Guards
    |--------------------------------------------------------------------------
    */

    'guards' => [
        'admin' => [
            'driver' => 'session',
            'provider' => 'admins',
        ],

        'teacher' => [
            'driver' => 'session',
            'provider' => 'teachers',
        ],

        'student' => [
            'driver' => 'session',
            'provider' => 'students',
        ],

        'accountant' => [
            'driver' => 'session',
            'provider' => 'accountants',
        ],

        'parent' => [
            'driver' => 'session',
            'provider' => 'parents',
        ],

        'super_admin' => [
            'driver' => 'session',
            'provider' => 'super_admins',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | User Providers
    |--------------------------------------------------------------------------
    */

    'providers' => [
        'admins' => [
            'driver' => 'eloquent',
            'model' => Admin::class,
        ],

        'teachers' => [
            'driver' => 'eloquent',
            'model' => Teacher::class,
        ],

        'students' => [
            'driver' => 'eloquent',
            'model' => Student::class,
        ],

        'accountants' => [
            'driver' => 'eloquent',
            'model' => Accountant::class,
        ],

        'parents' => [
            'driver' => 'eloquent',
            'model' => ParentAccount::class,
        ],

        'super_admins' => [
            'driver' => 'eloquent',
            'model' => SuperAdmin::class,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Resetting Passwords
    |--------------------------------------------------------------------------
    */

    'passwords' => [
        'admins' => [
            'provider' => 'admins',
            'table' => 'admin_password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],

        'teachers' => [
            'provider' => 'teachers',
            'table' => 'teacher_password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],

        'students' => [
            'provider' => 'students',
            'table' => 'student_password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],

        'accountants' => [
            'provider' => 'accountants',
            'table' => 'accountant_password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],

        'parents' => [
            'provider' => 'parents',
            'table' => 'parent_password_reset_tokens',
            'expire' => 60,
            'throttle' => 60,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Password Confirmation Timeout
    |--------------------------------------------------------------------------
    */

    'password_timeout' => env('AUTH_PASSWORD_TIMEOUT', 10800),

];
