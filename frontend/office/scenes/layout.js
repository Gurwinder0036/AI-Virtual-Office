/**
 * Default fallback layout used ONLY when GET /api/office/layout fails.
 * The UI displays a visible warning when fallback data is active.
 */
export function fallbackLayout() {
  const bounds = { min_x: -25, max_x: 25, min_z: -18, max_z: 18 };
  const palette = {
    management: '#6366f1', research: '#0ea5e9', development: '#22c55e',
    design: '#ec4899', quality: '#f59e0b', marketing: '#f97316',
    operations: '#14b8a6', infrastructure: '#8b5cf6', executive: '#e11d48', reception: '#64748b',
  };
  const zoneDefs = [
    { code: 'management', name: 'Management', color: palette.management },
    { code: 'research', name: 'Research', color: palette.research },
    { code: 'development', name: 'Development', color: palette.development },
    { code: 'design', name: 'Design', color: palette.design },
    { code: 'quality', name: 'Quality Assurance', color: palette.quality },
    { code: 'executive', name: 'Executive Wing', color: palette.executive },
    { code: 'marketing', name: 'Marketing', color: palette.marketing },
    { code: 'operations', name: 'Operations', color: palette.operations },
    { code: 'infrastructure', name: 'Infrastructure', color: palette.infrastructure },
    { code: 'reception', name: 'Reception & Lounge', color: palette.reception },
  ];

  const colStarts = [-23, -13.5, -4, 5.5, 15];
  const colWidth = 9;
  const rows = [
    { min_z: -16.5, max_z: -8.5 },
    { min_z: 7.5, max_z: 15.5 },
  ];

  const zones = [];
  const workstations = [];
  const obstacles = [];

  zoneDefs.forEach((def, idx) => {
    const col = idx % 5;
    const row = Math.floor(idx / 5);
    const min_x = colStarts[col];
    const max_x = min_x + colWidth;
    const { min_z, max_z } = rows[row];
    zones.push({
      id: idx + 1,
      code: def.code,
      name: def.name,
      type: 'zone',
      zone_code: def.code,
      x: (min_x + max_x) / 2,
      z: (min_z + max_z) / 2,
      width: colWidth,
      depth: max_z - min_z,
      metadata: { bounds: { min_x, max_x, min_z, max_z }, color: def.color },
    });

    // Low partition walls along zone perimeter (corridor-facing side has a doorway gap).
    const t = 0.18;
    const wallH = 0.6;
    const corridorSide = row === 0 ? max_z : min_z;
    const farSide = row === 0 ? min_z : max_z;
    obstacles.push(
      { x: (min_x + max_x) / 2, z: farSide, width: colWidth, depth: t, type: 'wall', code: `${def.code}-n` },
      { x: min_x, z: (min_z + max_z) / 2, width: t, depth: max_z - min_z, type: 'wall', code: `${def.code}-w` },
      { x: max_x, z: (min_z + max_z) / 2, width: t, depth: max_z - min_z, type: 'wall', code: `${def.code}-e` },
      { x: min_x + 2.1, z: corridorSide, width: 4.2, depth: t, type: 'wall', code: `${def.code}-s1` },
      { x: max_x - 2.1, z: corridorSide, width: 4.2, depth: t, type: 'wall', code: `${def.code}-s2` },
    );
    void wallH;

    // Two desks per zone (20 total), facing the corridor with chair outside the desk.
    for (let k = 0; k < 2; k++) {
      const desk_x = min_x + 2.35 + k * 4.3;
      const desk_z = row === 0 ? (min_z + max_z) / 2 - 0.7 : (min_z + max_z) / 2 + 0.7;
      const desk_width = 2.25;
      const desk_depth = 1.05;
      const chair_z = row === 0 ? desk_z + 1.15 : desk_z - 1.15;
      const id = workstations.length + 1;
      workstations.push({
        id,
        code: `WS-${String(id).padStart(2, '0')}`,
        name: `${def.name} Desk ${k + 1}`,
        type: 'workstation',
        zone_code: def.code,
        x: desk_x,
        z: chair_z,
        rotation: row === 0 ? Math.PI : 0,
        width: 1,
        depth: 1,
        color: def.color,
        metadata: { desk_x, desk_z, desk_width, desk_depth, chair_x: desk_x, chair_z },
      });
      obstacles.push({ x: desk_x, z: desk_z, width: desk_width, depth: desk_depth, type: 'desk', code: `WS-${id}` });
    }
  });

  const meeting_seats = [];
  const mx = 0, mz = -1;
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    meeting_seats.push({
      id: 100 + i, code: `MS-${i + 1}`, name: `Meeting Seat ${i + 1}`, type: 'meeting_seat',
      zone_code: 'management',
      x: mx + Math.cos(angle) * 3.1,
      z: mz + Math.sin(angle) * 2.1,
      rotation: -angle + Math.PI / 2,
      metadata: { meeting_x: mx, meeting_z: mz },
    });
  }
  obstacles.push({ x: mx, z: mz, width: 5.2, depth: 3.2, type: 'meeting_table', code: 'MEETING' });

  const break_seats = [
    { id: 200, code: 'BS-1', name: 'Break Sofa A', type: 'break_seat', zone_code: 'reception', x: 17.5, z: -3.5, rotation: 0 },
    { id: 201, code: 'BS-2', name: 'Break Sofa B', type: 'break_seat', zone_code: 'reception', x: 21.5, z: -3.5, rotation: 0 },
    { id: 202, code: 'BS-3', name: 'Coffee Table', type: 'break_seat', zone_code: 'reception', x: 19.5, z: -1.5, rotation: 0 },
  ];

  return {
    bounds, zones, workstations, meeting_seats, break_seats, obstacles,
    isFallback: true,
  };
}
