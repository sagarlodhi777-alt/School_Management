<?php

namespace Database\Seeders;

use App\Models\Accountant;
use App\Models\Admin;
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

        Student::updateOrCreate(
            ['email' => 'student1@gmail.com'],
            [
                'name' => 'Enrolled Student',
                'password' => '123456',
                'status' => 'active',
                'admission_no' => 'STU-2026-001',
            ],
        );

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
