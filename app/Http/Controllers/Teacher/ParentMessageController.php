<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\ParentTeacherMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ParentMessageController extends Controller
{
    public function index(Request $request): Response
    {
        $teacher = Auth::guard('teacher')->user();
        abort_unless($teacher, 403);

        $status = $request->string('status')->value();

        $messages = ParentTeacherMessage::query()
            ->where('teacher_id', $teacher->id)
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->with([
                'parent:id,name,email,phone',
                'student:id,name,admission_no',
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Teacher/ParentMessages', [
            'messages' => $messages,
            'filters' => [
                'status' => $status ?: 'all',
            ],
        ]);
    }

    public function reply(Request $request, ParentTeacherMessage $message): RedirectResponse
    {
        $teacher = Auth::guard('teacher')->user();
        abort_unless($teacher && $message->teacher_id === $teacher->id, 403);

        $validated = $request->validate([
            'reply' => ['required', 'string', 'max:2000'],
        ]);

        $message->update([
            'reply' => $validated['reply'],
            'replied_at' => now(),
            'status' => 'replied',
        ]);

        return back()->with('status', 'Reply sent to parent.');
    }
}

