<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TransportDriver;
use App\Models\TransportDriverDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TransportDriverController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $drivers = TransportDriver::query()
            ->with(['documents', 'routes:id,name,code,driver_id'])
            ->when($search !== '', fn ($q) => $q->where(function ($sq) use ($search) {
                $sq->where('full_name', 'like', "%{$search}%")
                    ->orWhere('license_number', 'like', "%{$search}%")
                    ->orWhere('contact_number', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Transport/Drivers', [
            'drivers' => $drivers,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'contact_number' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
            'date_of_birth' => ['nullable', 'date'],
            'license_number' => ['required', 'string', 'max:60', 'unique:transport_drivers,license_number'],
            'license_expiry_date' => ['required', 'date'],
            'joining_date' => ['nullable', 'date'],
            'emergency_contact' => ['nullable', 'string', 'max:60'],
            'experience_years' => ['required', 'integer', 'min:0', 'max:70'],
            'status' => ['required', Rule::in(['active', 'inactive', 'on_leave', 'terminated'])],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        TransportDriver::create($validated);

        return back()->with('status', 'Driver added successfully.');
    }

    public function update(Request $request, TransportDriver $driver): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'contact_number' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
            'date_of_birth' => ['nullable', 'date'],
            'license_number' => ['required', 'string', 'max:60', Rule::unique('transport_drivers', 'license_number')->ignore($driver->id)],
            'license_expiry_date' => ['required', 'date'],
            'joining_date' => ['nullable', 'date'],
            'emergency_contact' => ['nullable', 'string', 'max:60'],
            'experience_years' => ['required', 'integer', 'min:0', 'max:70'],
            'status' => ['required', Rule::in(['active', 'inactive', 'on_leave', 'terminated'])],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $driver->update($validated);

        return back()->with('status', 'Driver updated successfully.');
    }

    public function destroy(TransportDriver $driver): RedirectResponse
    {
        if ($driver->routes()->where('status', 'active')->exists()) {
            return back()->with('error', 'Cannot delete a driver assigned to an active route.');
        }

        $driver->delete();

        return back()->with('status', 'Driver deleted successfully.');
    }

    public function uploadDocument(Request $request, TransportDriver $driver): RedirectResponse
    {
        $validated = $request->validate([
            'document_type' => ['required', Rule::in(['driving_license', 'identity_document', 'other'])],
            'title' => ['required', 'string', 'max:120'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ]);

        $file = $request->file('file');
        $path = $file->store("driver-documents/{$driver->id}", 'local');

        TransportDriverDocument::create([
            'driver_id' => $driver->id,
            'document_type' => $validated['document_type'],
            'title' => $validated['title'],
            'file_path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getClientMimeType(),
            'file_size' => $file->getSize(),
        ]);

        return back()->with('status', 'Driver document uploaded securely.');
    }

    public function downloadDocument(TransportDriverDocument $document): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($document->file_path), 404);

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }
}
