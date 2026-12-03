<?php

namespace Database\Seeders;

use App\Models\Accountant;
use App\Models\Admin;
use App\Models\ParentAccount;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Admin::updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'System Administrator',
                'password' => '123456',
                'status' => 'active',
                'role_title' => 'Super Admin',
            ],
        );

        Teacher::updateOrCreate(
            ['email' => 'teacher@gmail.com'],
            [
                'name' => 'Faculty Teacher',
                'password' => '123456',
                'status' => 'active',
                'employee_id' => 'TCH-1001',
                'department' => 'Mathematics',
            ],
        );

        $student = Student::updateOrCreate(
            ['email' => 'student1@gmail.com'],
            [
                'name' => 'Enrolled Student',
                'password' => '123456',
                'status' => 'active',
                'admission_no' => 'STU-2026-001',
            ],
        );

        $parent = ParentAccount::updateOrCreate(
            ['email' => 'parent@gmail.com'],
            [
                'name' => 'Parent Guardian',
                'password' => '123456',
                'status' => 'active',
                'phone' => '+91 9876543210',
                'occupation' => 'Engineer',
            ],
        );

        $parent->children()->syncWithoutDetaching([
            $student->id => [
                'relation' => 'father',
                'is_primary' => true,
                'can_view_academics' => true,
                'can_view_fees' => true,
                'can_apply_leave' => true,
            ],
        ]);

        Accountant::updateOrCreate(
            ['email' => 'accountant@gmail.com'],
            [
                'name' => 'Chief Accountant',
                'password' => '123456',
                'status' => 'active',
                'employee_id' => 'ACC-1001',
                'designation' => 'Senior Accountant',
            ],
        );
    }
}
