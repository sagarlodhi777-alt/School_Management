<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ParentAccount;
use App\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ParentController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->value());

        $parents = ParentAccount::query()
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($inner) use ($search) {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->with(['children:id,name,admission_no'])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $students = Student::query()
            ->where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'admission_no']);

        return Inertia::render('Admin/Parents', [
            'parents' => $parents,
            'students' => $students,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:parents,email'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
            'phone' => ['nullable', 'string', 'max:30'],
            'occupation' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string', 'max:500'],
            'student_id' => ['nullable', 'integer', 'exists:students,id'],
            'relation' => ['nullable', Rule::in(['father', 'mother', 'guardian'])],
        ]);

        $parent = ParentAccount::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'phone' => $validated['phone'] ?? null,
            'occupation' => $validated['occupation'] ?? null,
            'address' => $validated['address'] ?? null,
            'status' => 'active',
        ]);

        if (! empty($validated['student_id'])) {
            $parent->children()->syncWithoutDetaching([
                $validated['student_id'] => [
                    'relation' => $validated['relation'] ?? 'guardian',
                    'is_primary' => true,
                    'can_view_academics' => true,
                    'can_view_fees' => true,
                    'can_apply_leave' => true,
                ],
            ]);
        }

        return back()->with('status', 'Parent account created successfully.');
    }

    public function linkStudent(Request $request, ParentAccount $parent): RedirectResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'integer', 'exists:students,id'],
            'relation' => ['required', Rule::in(['father', 'mother', 'guardian'])],
        ]);

        $parent->children()->syncWithoutDetaching([
            $validated['student_id'] => [
                'relation' => $validated['relation'],
                'is_primary' => $parent->children()->count() === 0,
                'can_view_academics' => true,
                'can_view_fees' => true,
                'can_apply_leave' => true,
            ],
        ]);

        return back()->with('status', 'Student linked to parent account.');
    }

    public function unlinkStudent(ParentAccount $parent, Student $student): RedirectResponse
    {
        $parent->children()->detach($student->id);

        return back()->with('status', 'Student unlinked from parent account.');
    }

    public function toggleStatus(ParentAccount $parent): RedirectResponse
    {
        $parent->update([
            'status' => $parent->status === 'active' ? 'inactive' : 'active',
        ]);

        return back()->with('status', 'Parent account status updated.');
    }
}

