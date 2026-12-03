<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\StudentDocument;
use App\Services\ParentPortalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ChildController extends Controller
{
    public function __construct(
        private readonly ParentPortalService $portalService
    ) {}

    public function index(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $requestedId = $request->integer('student_id') ?: null;
        $activeChild = $this->portalService->resolveAuthorizedChild($parent, $requestedId);

        return Inertia::render('Parent/Children', [
            'children' => $children,
            'activeChild' => $activeChild,
        ]);
    }

    public function show(Request $request, ?Student $student = null): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $targetId = $student?->id ?? ($request->integer('student_id') ?: null);
        $activeChild = $this->portalService->resolveAuthorizedChild($parent, $targetId);

        if ($activeChild) {
            $activeChild->load([
                'currentEnrollment.academicYear:id,name',
                'currentEnrollment.schoolClass:id,name,code',
                'currentEnrollment.section:id,name,room_number',
                'documents' => fn ($q) => $q->latest(),
            ]);
        }

        return Inertia::render('Parent/ChildProfile', [
            'children' => $children,
            'activeChild' => $activeChild,
        ]);
    }

    public function downloadDocument(StudentDocument $document): StreamedResponse
    {
        $parent = Auth::guard('parent')->user();
        $this->portalService->resolveAuthorizedChild($parent, (int) $document->student_id);

        abort_unless(Storage::disk('local')->exists($document->file_path), 404);

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }
}
