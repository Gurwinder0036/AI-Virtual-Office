<?php

namespace Database\Seeders\Support;

/**
 * Single source of truth for the seeded 3D office geometry.
 * All coordinates stay within bounds [-26,26] x [-20,20] with >=2.5 unit corridors.
 */
class OfficeLayout
{
    public const BOUNDS = ['min_x' => -26, 'max_x' => 26, 'min_z' => -20, 'max_z' => 20];

    public const DESK_WIDTH = 2.2;

    public const DESK_DEPTH = 1.1;

    /** @return array<string, array<string, mixed>> */
    public static function zones(): array
    {
        return [
            'reception' => [
                'name' => 'Reception',
                'department_slug' => null,
                'color' => '#14b8a6',
                'bounds' => ['min_x' => -25, 'max_x' => -17, 'min_z' => -6, 'max_z' => 4],
                'furniture' => [
                    ['code' => 'reception-desk', 'x' => -21, 'z' => -2.5, 'width' => 3.4, 'depth' => 1.2, 'type' => 'desk'],
                ],
            ],
            'management' => [
                'name' => 'Management',
                'department_slug' => 'management',
                'color' => '#6366f1',
                'bounds' => ['min_x' => -14, 'max_x' => -4, 'min_z' => -18, 'max_z' => -9],
                'furniture' => [],
            ],
            'research' => [
                'name' => 'Research',
                'department_slug' => 'research',
                'color' => '#06b6d4',
                'bounds' => ['min_x' => -14, 'max_x' => -4, 'min_z' => -6, 'max_z' => 4],
                'furniture' => [],
            ],
            'development' => [
                'name' => 'Development',
                'department_slug' => 'development',
                'color' => '#22c55e',
                'bounds' => ['min_x' => -1, 'max_x' => 9, 'min_z' => -18, 'max_z' => -9],
                'furniture' => [],
            ],
            'design' => [
                'name' => 'Design',
                'department_slug' => 'design',
                'color' => '#ec4899',
                'bounds' => ['min_x' => -1, 'max_x' => 9, 'min_z' => -6, 'max_z' => 4],
                'furniture' => [],
            ],
            'marketing' => [
                'name' => 'Marketing',
                'department_slug' => 'marketing',
                'color' => '#f59e0b',
                'bounds' => ['min_x' => 12, 'max_x' => 25, 'min_z' => -18, 'max_z' => -9],
                'furniture' => [],
            ],
            'qa' => [
                'name' => 'QA & Quality Assurance',
                'department_slug' => 'quality',
                'color' => '#8b5cf6',
                'bounds' => ['min_x' => 12, 'max_x' => 25, 'min_z' => -6, 'max_z' => 4],
                'furniture' => [],
            ],
            'operations' => [
                'name' => 'Operations & Infrastructure',
                'department_slug' => 'operations',
                'color' => '#0ea5e9',
                'bounds' => ['min_x' => -14, 'max_x' => 9, 'min_z' => 7, 'max_z' => 18],
                'furniture' => [],
                'subzones' => [
                    'operations' => ['min_x' => -1, 'max_x' => 9, 'min_z' => 7, 'max_z' => 18, 'label' => 'Operations wing'],
                    'infrastructure' => ['min_x' => -14, 'max_x' => -4, 'min_z' => 7, 'max_z' => 18, 'label' => 'Infrastructure technical wing'],
                ],
            ],
            'meeting' => [
                'name' => 'Meeting Room',
                'department_slug' => null,
                'color' => '#ef4444',
                'bounds' => ['min_x' => 12, 'max_x' => 25, 'min_z' => 7, 'max_z' => 18],
                'furniture' => [
                    ['code' => 'meeting-table', 'x' => 18.5, 'z' => 12.5, 'width' => 5, 'depth' => 2.6, 'type' => 'table'],
                ],
            ],
            'break' => [
                'name' => 'Break Room',
                'department_slug' => null,
                'color' => '#84cc16',
                'bounds' => ['min_x' => -25, 'max_x' => -17, 'min_z' => 7, 'max_z' => 18],
                'furniture' => [
                    ['code' => 'break-table-1', 'x' => -21, 'z' => 9, 'width' => 2.8, 'depth' => 1, 'type' => 'table'],
                    ['code' => 'break-table-2', 'x' => -21, 'z' => 12.5, 'width' => 2.8, 'depth' => 1, 'type' => 'table'],
                    ['code' => 'break-table-3', 'x' => -21, 'z' => 16, 'width' => 2.8, 'depth' => 1, 'type' => 'table'],
                ],
            ],
        ];
    }

    /**
     * Workstations keyed by employee_code. x/z is the avatar standing point (chair),
     * desk_x/desk_z is the non-overlapping desk obstacle footprint center.
     *
     * @return array<string, array<string, mixed>>
     */
    public static function workstations(): array
    {
        $rows = [
            // Management
            ['EMP-0001', 'AI Manager Desk', 'management', 'management', -11.5, -15.0, null],
            ['EMP-0002', 'Project Manager Desk', 'management', 'management', -6.5, -15.0, null],
            // Research
            ['EMP-0003', 'Research Analyst Desk', 'research', 'research', -11.5, -3.5, null],
            ['EMP-0004', 'Data Scientist Desk', 'research', 'research', -6.5, -3.5, null],
            ['EMP-0005', 'Business Analyst Desk', 'research', 'research', -9.0, 0.5, null],
            // Development
            ['EMP-0006', 'Lead Developer Desk', 'development', 'development', 1.5, -15.5, null],
            ['EMP-0007', 'Backend Developer Desk', 'development', 'development', 6.5, -15.5, null],
            ['EMP-0008', 'Frontend Developer Desk', 'development', 'development', 1.5, -11.5, null],
            ['EMP-0009', 'Full Stack Developer Desk', 'development', 'development', 6.5, -11.5, null],
            // Design
            ['EMP-0010', 'UI/UX Designer Desk', 'design', 'design', 1.5, -3.5, null],
            ['EMP-0011', 'Visual Designer Desk', 'design', 'design', 6.5, -3.5, null],
            // Quality
            ['EMP-0012', 'QA Lead Desk', 'qa', 'quality', 15.0, -3.5, null],
            ['EMP-0013', 'Test Engineer Desk', 'qa', 'quality', 21.0, -3.5, null],
            // Marketing
            ['EMP-0014', 'Content Strategist Desk', 'marketing', 'marketing', 15.0, -15.0, null],
            ['EMP-0015', 'Marketing Specialist Desk', 'marketing', 'marketing', 21.0, -15.0, null],
            // Operations wing
            ['EMP-0016', 'Operations Coordinator Desk', 'operations', 'operations', 1.5, 9.5, 'operations'],
            ['EMP-0017', 'Documentation Specialist Desk', 'operations', 'operations', 6.5, 9.5, 'operations'],
            // Infrastructure technical wing (inside operations zone)
            ['EMP-0018', 'System Architect Desk', 'operations', 'infrastructure', -11.5, 9.5, 'infrastructure'],
            ['EMP-0019', 'DevOps Engineer Desk', 'operations', 'infrastructure', -11.5, 14.5, 'infrastructure'],
            ['EMP-0020', 'Security Analyst Desk', 'operations', 'infrastructure', -6.5, 14.5, 'infrastructure'],
        ];

        $result = [];
        foreach ($rows as [$code, $name, $zoneCode, $departmentSlug, $deskX, $deskZ, $subzone]) {
            $chairX = $deskX;
            $chairZ = $deskZ + 1.4;
            $result[$code] = [
                'code' => 'ws-'.$code,
                'name' => $name,
                'zone_code' => $zoneCode,
                'department_slug' => $departmentSlug,
                'x' => $chairX,
                'z' => $chairZ,
                'rotation' => 0.0,
                'width' => self::DESK_WIDTH,
                'depth' => self::DESK_DEPTH,
                'metadata' => [
                    'kind' => 'workstation',
                    'employee_code' => $code,
                    'desk_x' => $deskX,
                    'desk_z' => $deskZ,
                    'desk_width' => self::DESK_WIDTH,
                    'desk_depth' => self::DESK_DEPTH,
                    'chair_x' => $chairX,
                    'chair_z' => $chairZ,
                    'subzone' => $subzone,
                ],
            ];
        }

        return $result;
    }

    /** @return list<array<string, mixed>> */
    public static function meetingSeats(): array
    {
        $points = [
            [16.0, 10.2], [18.5, 10.2], [21.0, 10.2],
            [16.0, 14.8], [18.5, 14.8], [21.0, 14.8],
            [14.8, 11.2], [14.8, 12.5], [14.8, 13.8],
            [22.2, 11.2], [22.2, 12.5], [22.2, 13.8],
        ];

        $seats = [];
        foreach ($points as $i => [$x, $z]) {
            $seats[] = [
                'code' => sprintf('seat-meeting-%02d', $i + 1),
                'name' => 'Meeting Seat '.($i + 1),
                'zone_code' => 'meeting',
                'x' => $x,
                'z' => $z,
                'metadata' => ['kind' => 'meeting_seat', 'seat_index' => $i],
            ];
        }

        return $seats;
    }

    /** @return list<array<string, mixed>> */
    public static function breakSeats(): array
    {
        $points = [
            [-23.0, 9.0], [-19.0, 9.0],
            [-23.0, 12.5], [-19.0, 12.5],
            [-23.0, 16.0], [-19.0, 16.0],
        ];

        $seats = [];
        foreach ($points as $i => [$x, $z]) {
            $seats[] = [
                'code' => sprintf('seat-break-%02d', $i + 1),
                'name' => 'Break Seat '.($i + 1),
                'zone_code' => 'break',
                'x' => $x,
                'z' => $z,
                'metadata' => ['kind' => 'break_seat', 'seat_index' => $i],
            ];
        }

        return $seats;
    }

    /** @return list<array<string, mixed>> */
    public static function receptionPoints(): array
    {
        return [
            ['code' => 'reception-point-1', 'name' => 'Reception Waiting Point 1', 'zone_code' => 'reception', 'x' => -23.0, 'z' => 0.5],
            ['code' => 'reception-point-2', 'name' => 'Reception Waiting Point 2', 'zone_code' => 'reception', 'x' => -19.0, 'z' => 0.5],
        ];
    }

    /** Static wall obstacle rows (type=obstacle, is_obstacle=true). */
    public static function wallObstacles(): array
    {
        return [
            ['code' => 'wall-outer-north', 'name' => 'North Wall', 'zone_code' => 'management', 'x' => 0, 'z' => -19.4, 'width' => 52, 'depth' => 0.6],
            ['code' => 'wall-outer-south', 'name' => 'South Wall', 'zone_code' => 'operations', 'x' => 0, 'z' => 19.4, 'width' => 52, 'depth' => 0.6],
            ['code' => 'wall-outer-west', 'name' => 'West Wall', 'zone_code' => 'reception', 'x' => -25.4, 'z' => 0, 'width' => 0.6, 'depth' => 40],
            ['code' => 'wall-outer-east', 'name' => 'East Wall', 'zone_code' => 'meeting', 'x' => 25.4, 'z' => 0, 'width' => 0.6, 'depth' => 40],
            ['code' => 'wall-divider-west-north', 'name' => 'West Corridor Wall North', 'zone_code' => 'management', 'x' => -15.5, 'z' => -13.5, 'width' => 0.5, 'depth' => 9],
            ['code' => 'wall-divider-west-mid', 'name' => 'West Corridor Wall Mid', 'zone_code' => 'research', 'x' => -15.5, 'z' => -1, 'width' => 0.5, 'depth' => 9],
            ['code' => 'wall-divider-east-north', 'name' => 'East Corridor Wall North', 'zone_code' => 'marketing', 'x' => 10.5, 'z' => -13.5, 'width' => 0.5, 'depth' => 9],
            ['code' => 'wall-divider-east-mid', 'name' => 'East Corridor Wall Mid', 'zone_code' => 'qa', 'x' => 10.5, 'z' => -1, 'width' => 0.5, 'depth' => 9],
        ];
    }

    /**
     * Per-zone obstacle rectangles: low perimeter walls (with door gaps) plus furniture
     * and all desk footprints of workstations in the zone.
     *
     * @return list<array<string, mixed>>
     */
    public static function zoneObstacles(string $zoneCode): array
    {
        $zone = self::zones()[$zoneCode] ?? null;
        if ($zone === null) {
            return [];
        }

        $b = $zone['bounds'];
        $width = $b['max_x'] - $b['min_x'];
        $depth = $b['max_z'] - $b['min_z'];
        $cx = ($b['min_x'] + $b['max_x']) / 2;
        $cz = ($b['min_z'] + $b['max_z']) / 2;
        $t = 0.3;

        // Split north and south walls around a 3-unit doorway so avatars can enter.
        $segment = max(1.0, ($width - 3.0) / 2);
        $obstacles = [
            ['code' => $zoneCode.'-wall-nw', 'kind' => 'wall', 'type' => 'wall', 'x' => $b['min_x'] + $segment / 2, 'z' => $b['min_z'], 'width' => $segment, 'depth' => $t],
            ['code' => $zoneCode.'-wall-ne', 'kind' => 'wall', 'type' => 'wall', 'x' => $b['max_x'] - $segment / 2, 'z' => $b['min_z'], 'width' => $segment, 'depth' => $t],
            ['code' => $zoneCode.'-wall-sw', 'kind' => 'wall', 'type' => 'wall', 'x' => $b['min_x'] + $segment / 2, 'z' => $b['max_z'], 'width' => $segment, 'depth' => $t],
            ['code' => $zoneCode.'-wall-se', 'kind' => 'wall', 'type' => 'wall', 'x' => $b['max_x'] - $segment / 2, 'z' => $b['max_z'], 'width' => $segment, 'depth' => $t],
            ['code' => $zoneCode.'-wall-w', 'kind' => 'wall', 'type' => 'wall', 'x' => $b['min_x'], 'z' => $cz, 'width' => $t, 'depth' => $depth],
            ['code' => $zoneCode.'-wall-e', 'kind' => 'wall', 'type' => 'wall', 'x' => $b['max_x'], 'z' => $cz, 'width' => $t, 'depth' => $depth],
        ];

        foreach ($zone['furniture'] as $item) {
            $obstacles[] = [
                'code' => $item['code'],
                'kind' => 'furniture',
                'type' => $item['type'],
                'x' => $item['x'],
                'z' => $item['z'],
                'width' => $item['width'],
                'depth' => $item['depth'],
            ];
        }

        foreach (self::workstations() as $ws) {
            if ($ws['zone_code'] !== $zoneCode) {
                continue;
            }
            $obstacles[] = [
                'code' => $ws['code'].'-desk',
                'kind' => 'desk',
                'type' => 'desk',
                'x' => $ws['metadata']['desk_x'],
                'z' => $ws['metadata']['desk_z'],
                'width' => $ws['metadata']['desk_width'],
                'depth' => $ws['metadata']['desk_depth'],
            ];
        }

        return $obstacles;
    }
}
