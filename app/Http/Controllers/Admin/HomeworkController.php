<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Homework;
use App\Models\SchoolClass;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HomeworkController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $classId = $request->integer('school_class_id');
        $status = $request->string('status')->trim()->value();

        $homeworks = Homework::query()
            ->with(['schoolClass:id,name', 'section:id,name', 'subject:id,name,code', 'teacher:id,name'])
            ->withCount('submissions')
            ->when($search !== '', fn ($q) => $q->where('title', 'like', "%{$search}%"))
            ->when($classId > 0, fn ($q) => $q->where('school_class_id', $classId))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest('assigned_date')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Homework/Index', [
            'homeworks' => $homeworks,
            'classes' => SchoolClass::query()->where('status', 'active')->orderBy('numeric_level')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'school_class_id' => $classId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function downloadAttachment(Homework $homework): StreamedResponse
    {
        abort_unless($homework->attachment_path && Storage::disk('local')->exists($homework->attachment_path), 404);

        return Storage::disk('local')->download($homework->attachment_path, $homework->attachment_name);
    }
}

