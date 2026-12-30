<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DepartmentController extends Controller
{
    public function index(Request $request)
    {
        $departments = Department::query()
            ->withCount('agents')
            ->orderBy('sort_order')->orderBy('name')->get()
            ->map(fn (Department $d) => $this->serialize($d));
        return response()->json(['data' => $departments]);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        $data['slug'] = $data['slug'] ?? Str::slug($data['name']);
        $data['code'] = $data['code'] ?? strtoupper(Str::slug($data['name'], '_'));
        $department = Department::create($data);
        return response()->json(['data' => $this->serialize($department->fresh())], 201);
    }

    public function show(Department $department)
    {
        $department->loadCount('agents');
        return response()->json(['data' => $this->serialize($department)]);
    }

    public function update(Request $request, Department $department)
    {
        $data = $this->validated($request, $department->id);
        $department->fill($data)->save();
        return response()->json(['data' => $this->serialize($department->fresh()->loadCount('agents'))]);
    }

    public function destroy(Department $department)
    {
        if ($department->agents()->exists()) {
            return response()->json(['message' => 'Cannot delete a department that still has employees. Reassign them first.'], 422);
        }
        $department->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    private function validated(Request $request, ?int $id = null): array
    {
        return $request->validate([
            'name' => [$id ? 'sometimes' : 'required', 'string', 'max:120', 'unique:departments,name,' . ($id ?? 'NULL')],
            'slug' => ['nullable', 'string', 'max:120', 'unique:departments,slug,' . ($id ?? 'NULL')],
            'code' => ['nullable', 'string', 'max:40', 'unique:departments,code,' . ($id ?? 'NULL')],
            'description' => ['nullable', 'string'],
            'zone_code' => ['nullable', 'string', 'max:80'],
            'color' => ['nullable', 'string', 'max:20'],
            'icon' => ['nullable', 'string', 'max:80'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);
    }

    private function serialize(Department $d): array
    {
        $count = (int) ($d->agents_count ?? $d->agents()->count());
        return [
            'id' => $d->id,
            'name' => $d->name,
            'slug' => $d->slug,
            'code' => $d->code,
            'description' => $d->description,
            'zone_code' => $d->zone_code,
            'color' => $d->color,
            'icon' => $d->icon,
            'is_active' => (bool) $d->is_active,
            'sort_order' => (int) $d->sort_order,
            'agents_count' => $count,
            'employees_count' => $count,
            'created_at' => $d->created_at?->toIso8601String(),
        ];
    }
}
