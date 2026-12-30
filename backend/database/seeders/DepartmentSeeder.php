<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['name' => 'Management', 'slug' => 'management', 'code' => 'MANAGEMENT', 'zone_code' => 'management', 'color' => '#6366f1', 'icon' => 'bi-diagram-3', 'description' => 'AI orchestration, project governance, planning and executive reporting.', 'sort_order' => 1],
            ['name' => 'Research', 'slug' => 'research', 'code' => 'RESEARCH', 'zone_code' => 'research', 'color' => '#06b6d4', 'icon' => 'bi-search', 'description' => 'Domain research, data analysis, evidence gathering and requirements discovery.', 'sort_order' => 2],
            ['name' => 'Development', 'slug' => 'development', 'code' => 'DEVELOPMENT', 'zone_code' => 'development', 'color' => '#22c55e', 'icon' => 'bi-code-slash', 'description' => 'Backend, frontend and full-stack implementation of verified deliverables.', 'sort_order' => 3],
            ['name' => 'Design', 'slug' => 'design', 'code' => 'DESIGN', 'zone_code' => 'design', 'color' => '#ec4899', 'icon' => 'bi-palette', 'description' => 'User experience, interface specifications and visual asset systems.', 'sort_order' => 4],
            ['name' => 'Quality', 'slug' => 'quality', 'code' => 'QUALITY', 'zone_code' => 'qa', 'color' => '#8b5cf6', 'icon' => 'bi-check2-circle', 'description' => 'Independent verification, acceptance criteria and deliverable review.', 'sort_order' => 5],
            ['name' => 'Marketing', 'slug' => 'marketing', 'code' => 'MARKETING', 'zone_code' => 'marketing', 'color' => '#f59e0b', 'icon' => 'bi-megaphone', 'description' => 'Content strategy, audience messaging and campaign analysis.', 'sort_order' => 6],
            ['name' => 'Operations', 'slug' => 'operations', 'code' => 'OPERATIONS', 'zone_code' => 'operations', 'color' => '#0ea5e9', 'icon' => 'bi-gear', 'description' => 'Coordination, documentation and day-to-day office workflow reliability.', 'sort_order' => 7],
            ['name' => 'Infrastructure', 'slug' => 'infrastructure', 'code' => 'INFRASTRUCTURE', 'zone_code' => 'operations', 'color' => '#64748b', 'icon' => 'bi-hdd-network', 'description' => 'System architecture, DevOps automation and security hardening in the technical wing.', 'sort_order' => 8],
        ];

        foreach ($departments as $dept) {
            Department::updateOrCreate(['slug' => $dept['slug']], $dept);
        }
    }
}
