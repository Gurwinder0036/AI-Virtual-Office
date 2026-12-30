<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\OfficeLocation;
use Database\Seeders\Support\OfficeLayout;
use Illuminate\Database\Seeder;

class OfficeLocationSeeder extends Seeder
{
    public function run(): void
    {
        $departmentIds = Department::pluck('id', 'slug');

        // 1. Ten named zones (created first so children can reference them).
        foreach (OfficeLayout::zones() as $code => $zone) {
            $b = $zone['bounds'];
            $metadata = [
                'bounds' => $b,
                'color' => $zone['color'],
                'obstacles' => OfficeLayout::zoneObstacles($code),
            ];
            if (isset($zone['subzones'])) {
                $metadata['subzones'] = $zone['subzones'];
            }

            OfficeLocation::updateOrCreate(
                ['code' => $code],
                [
                    'name' => $zone['name'],
                    'type' => 'zone',
                    'zone_code' => $code,
                    'department_id' => $zone['department_slug'] ? ($departmentIds[$zone['department_slug']] ?? null) : null,
                    'parent_id' => null,
                    'x' => ($b['min_x'] + $b['max_x']) / 2,
                    'z' => ($b['min_z'] + $b['max_z']) / 2,
                    'rotation' => 0,
                    'width' => $b['max_x'] - $b['min_x'],
                    'depth' => $b['max_z'] - $b['min_z'],
                    'is_obstacle' => false,
                    'capacity' => 0,
                    'metadata' => $metadata,
                    'is_active' => true,
                ]
            );
        }

        $zoneIds = OfficeLocation::where('type', 'zone')->pluck('id', 'code');

        // 2. Twenty employee workstations with desk footprint metadata.
        foreach (OfficeLayout::workstations() as $ws) {
            OfficeLocation::updateOrCreate(
                ['code' => $ws['code']],
                [
                    'name' => $ws['name'],
                    'type' => 'workstation',
                    'zone_code' => $ws['zone_code'],
                    'department_id' => $departmentIds[$ws['department_slug']] ?? null,
                    'parent_id' => $zoneIds[$ws['zone_code']] ?? null,
                    'x' => $ws['x'],
                    'z' => $ws['z'],
                    'rotation' => $ws['rotation'],
                    'width' => $ws['width'],
                    'depth' => $ws['depth'],
                    'is_obstacle' => false,
                    'capacity' => 1,
                    'metadata' => $ws['metadata'],
                    'is_active' => true,
                ]
            );
        }

        // 3. Meeting seats, break seats and reception points.
        $seats = array_merge(
            array_map(fn ($s) => $s + ['type' => 'meeting_seat'], OfficeLayout::meetingSeats()),
            array_map(fn ($s) => $s + ['type' => 'break_seat'], OfficeLayout::breakSeats()),
            array_map(fn ($s) => $s + ['type' => 'reception'], OfficeLayout::receptionPoints())
        );

        foreach ($seats as $seat) {
            OfficeLocation::updateOrCreate(
                ['code' => $seat['code']],
                [
                    'name' => $seat['name'],
                    'type' => $seat['type'],
                    'zone_code' => $seat['zone_code'],
                    'department_id' => null,
                    'parent_id' => $zoneIds[$seat['zone_code']] ?? null,
                    'x' => $seat['x'],
                    'z' => $seat['z'],
                    'rotation' => 0,
                    'width' => 0.8,
                    'depth' => 0.8,
                    'is_obstacle' => false,
                    'capacity' => 1,
                    'metadata' => $seat['metadata'] ?? ['kind' => $seat['type']],
                    'is_active' => true,
                ]
            );
        }

        // 4. Static wall obstacles.
        foreach (OfficeLayout::wallObstacles() as $wall) {
            OfficeLocation::updateOrCreate(
                ['code' => $wall['code']],
                [
                    'name' => $wall['name'],
                    'type' => 'obstacle',
                    'zone_code' => $wall['zone_code'],
                    'department_id' => null,
                    'parent_id' => null,
                    'x' => $wall['x'],
                    'z' => $wall['z'],
                    'rotation' => 0,
                    'width' => $wall['width'],
                    'depth' => $wall['depth'],
                    'is_obstacle' => true,
                    'capacity' => 0,
                    'metadata' => [
                        'kind' => 'wall',
                        'rect' => ['x' => $wall['x'], 'z' => $wall['z'], 'width' => $wall['width'], 'depth' => $wall['depth']],
                    ],
                    'is_active' => true,
                ]
            );
        }
    }
}
