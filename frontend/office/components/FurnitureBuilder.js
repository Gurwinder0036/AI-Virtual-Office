import * as THREE from 'three';
import { makeZoneLabel } from './ZoneLabels.js';

const matCache = new Map();
function material(color, opts = {}) {
  const key = `${color}|${opts.roughness ?? 0.75}|${opts.metalness ?? 0.05}|${opts.opacity ?? 1}|${opts.emissive || ''}|${opts.emissiveIntensity ?? 0}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color: new THREE.Color(color || '#94a3b8'),
      roughness: opts.roughness ?? 0.75,
      metalness: opts.metalness ?? 0.05,
      transparent: (opts.opacity ?? 1) < 1,
      opacity: opts.opacity ?? 1,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      side: opts.side || THREE.FrontSide,
    }));
  }
  return matCache.get(key);
}

function mesh(geo, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

function box(w, h, d, color, x, y, z, opts = {}) {
  return mesh(new THREE.BoxGeometry(w, h, d), material(color, opts), x, y, z, opts.cast !== false, opts.receive !== false);
}

function cyl(rt, rb, h, color, x, y, z, seg = 12, opts = {}) {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material(color, opts), x, y, z);
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function disposeGroup(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.isSprite && obj.material?.map) obj.material.map.dispose();
    if (obj.material && !Array.from(matCache.values()).includes(obj.material)) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
}

export class FurnitureBuilder {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'OfficeFurniture';
    this.clickTargets = [];
    this.obstacles = [];
    this.zoneCenters = new Map();
    this.sprites = [];
  }

  build(layout) {
    const bounds = layout.bounds || { min_x: -26, max_x: 26, min_z: -20, max_z: 20 };
    this.buildGround(bounds);
    (layout.zones || []).forEach((z) => this.buildZone(z));
    (layout.obstacles || []).forEach((o) => this.buildObstacle(o));
    (layout.workstations || []).forEach((w) => this.buildWorkstation(w));
    this.buildMeetingArea(layout);
    this.buildReception(layout);
    this.buildBreakRoom(layout);
    this.buildDecor(layout, bounds);
    return {
      group: this.group,
      obstacles: this.obstacles,
      zoneCenters: this.zoneCenters,
      clickTargets: this.clickTargets,
      sprites: this.sprites,
    };
  }

  buildGround(bounds) {
    const w = (num(bounds.max_x, 26) - num(bounds.min_x, -26)) + 4;
    const d = (num(bounds.max_z, 20) - num(bounds.min_z, -20)) + 4;
    const cx = (num(bounds.max_x, 26) + num(bounds.min_x, -26)) / 2;
    const cz = (num(bounds.max_z, 20) + num(bounds.min_z, -20)) / 2;
    const base = box(w, 0.16, d, '#dbe4ee', cx, -0.1, cz, { cast: false, roughness: 0.9 });
    base.name = 'ground';
    this.group.add(base);
    const grid = new THREE.GridHelper(Math.max(w, d), Math.round(Math.max(w, d) / 2), 0xb6c4d4, 0xcbd5e1);
    grid.position.set(cx, -0.01, cz);
    grid.material.transparent = true;
    grid.material.opacity = 0.45;
    this.group.add(grid);

    // Outer low walls (non-blocking visually)
    const wallColor = '#e2e8f0';
    this.group.add(box(w, 0.45, 0.22, wallColor, cx, 0.22, cz - d / 2 + 0.11, { opacity: 0.85 }));
    this.group.add(box(w, 0.45, 0.22, wallColor, cx, 0.22, cz + d / 2 - 0.11, { opacity: 0.85 }));
    this.group.add(box(0.22, 0.45, d, wallColor, cx - w / 2 + 0.11, 0.22, cz, { opacity: 0.85 }));
    this.group.add(box(0.22, 0.45, d, wallColor, cx + w / 2 - 0.11, 0.22, cz, { opacity: 0.85 }));
  }

  buildZone(zone) {
    const meta = zone.metadata || {};
    const b = meta.bounds || {};
    let minX = num(b.min_x, NaN), maxX = num(b.max_x, NaN);
    let minZ = num(b.min_z, NaN), maxZ = num(b.max_z, NaN);
    if (!Number.isFinite(minX)) minX = num(zone.x, 0) - num(zone.width, 8) / 2;
    if (!Number.isFinite(maxX)) maxX = num(zone.x, 0) + num(zone.width, 8) / 2;
    if (!Number.isFinite(minZ)) minZ = num(zone.z, 0) - num(zone.depth, 7) / 2;
    if (!Number.isFinite(maxZ)) maxZ = num(zone.z, 0) + num(zone.depth, 7) / 2;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    const w = Math.max(1, maxX - minX);
    const d = Math.max(1, maxZ - minZ);
    const color = meta.color || zone.color || '#6366f1';
    const code = String(zone.zone_code || zone.code || zone.name || 'zone');

    this.zoneCenters.set(code, { x: cx, z: cz, name: zone.name || code, color, bounds: { min_x: minX, max_x: maxX, min_z: minZ, max_z: maxZ } });

    // Colored floor tile + rug
    const tile = box(w, 0.035, d, color, cx, 0.02, cz, { cast: false, roughness: 0.9, opacity: 0.14 });
    tile.userData = { zoneCode: code, clickable: 'zone' };
    this.clickTargets.push(tile);
    this.group.add(tile);
    this.group.add(box(w - 0.6, 0.015, d - 0.6, '#f8fafc', cx, 0.045, cz, { cast: false, opacity: 0.55, roughness: 0.95 }));
    this.group.add(box(Math.min(3.2, w * 0.45), 0.018, Math.min(2.2, d * 0.35), color, cx, 0.06, cz, { cast: false, opacity: 0.22, roughness: 0.95 }));

    // Low translucent perimeter partitions with a central doorway gap on each side.
    const wallOpts = { opacity: 0.42, roughness: 0.35, cast: false };
    const h = 0.62;
    const t = 0.12;
    const segment = Math.max(0.5, (w - 3.0) / 2);
    if (segment > 0.6) {
      this.group.add(box(segment, h, t, color, minX + segment / 2, h / 2 + 0.05, minZ, wallOpts));
      this.group.add(box(segment, h, t, color, maxX - segment / 2, h / 2 + 0.05, minZ, wallOpts));
      this.group.add(box(segment, h, t, color, minX + segment / 2, h / 2 + 0.05, maxZ, wallOpts));
      this.group.add(box(segment, h, t, color, maxX - segment / 2, h / 2 + 0.05, maxZ, wallOpts));
    }
    const sideSeg = Math.max(0.5, (d - 3.0) / 2);
    if (sideSeg > 0.6) {
      this.group.add(box(t, h, sideSeg, color, minX, h / 2 + 0.05, minZ + sideSeg / 2, wallOpts));
      this.group.add(box(t, h, sideSeg, color, minX, h / 2 + 0.05, maxZ - sideSeg / 2, wallOpts));
      this.group.add(box(t, h, sideSeg, color, maxX, h / 2 + 0.05, minZ + sideSeg / 2, wallOpts));
      this.group.add(box(t, h, sideSeg, color, maxX, h / 2 + 0.05, maxZ - sideSeg / 2, wallOpts));
    }

    // Floating zone label sprite
    const label = makeZoneLabel(zone.name || code, color);
    label.position.set(cx, 2.45, cz);
    label.userData = { zoneCode: code, clickable: 'zone' };
    this.clickTargets.push(label);
    this.group.add(label);
    this.sprites.push(label);

    // Zone metadata obstacles -> render wall rectangles from layout data
    (meta.obstacles || []).forEach((o) => this.buildObstacle({ ...o, zone_code: code }));
  }

  buildObstacle(o) {
    const x = num(o.x), z = num(o.z), w = num(o.width, 1), d = num(o.depth, 1);
    if (w <= 0 || d <= 0) return;
    const type = String(o.type || 'obstacle');
    // Desk & table rectangles are visualised by their dedicated furniture builders.
    if (type === 'desk' || type === 'workstation' || type === 'meeting_table') {
      this.obstacles.push({ x, z, width: w, depth: d, type, code: o.code || null });
      return;
    }
    const height = type === 'wall' ? 0.7 : 0.85;
    const color = type === 'wall' ? '#94a3b8' : o.color || '#cbd5e1';
    const wall = box(w, height, d, color, x, height / 2 + 0.05, z, { opacity: 0.68, roughness: 0.5 });
    wall.userData = { obstacleCode: o.code || type, clickable: 'obstacle' };
    this.group.add(wall);
    this.obstacles.push({ x, z, width: w, depth: d, type, code: o.code || null });
  }

  buildWorkstation(ws) {
    const meta = ws.metadata || {};
    const dx = num(meta.desk_x, num(ws.x, 0));
    const dz = num(meta.desk_z, num(ws.z, 0));
    const width = num(meta.desk_width, num(ws.width, 2.2));
    const depth = num(meta.desk_depth, num(ws.depth, 1.1));
    const chairX = num(meta.chair_x, num(ws.x, dx));
    const chairZ = num(meta.chair_z, num(ws.z, dz + 1.2));
    const accent = ws.color || '#6366f1';
    const facing = chairZ > dz ? 0 : Math.PI; // monitor faces the chair

    const g = new THREE.Group();
    g.position.set(dx, 0, dz);
    g.rotation.y = facing;

    // Desk top + legs
    g.add(box(width, 0.09, depth, '#c9a782', 0, 0.76, 0, { roughness: 0.6 }));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      g.add(box(0.08, 0.72, 0.08, '#475569', sx * (width / 2 - 0.16), 0.38, sz * (depth / 2 - 0.14)));
    }
    // Monitor (emissive screen) + stand
    g.add(box(0.34, 0.03, 0.22, '#334155', 0, 0.82, -depth * 0.28));
    g.add(box(0.06, 0.26, 0.06, '#334155', 0, 0.96, -depth * 0.28));
    g.add(box(0.92, 0.56, 0.06, '#1e293b', 0, 1.28, -depth * 0.28));
    g.add(box(0.84, 0.47, 0.02, accent, 0, 1.28, -depth * 0.28 + 0.04, { emissive: accent, emissiveIntensity: 0.42, roughness: 0.25 }));
    // Keyboard + mouse + mug
    g.add(box(0.62, 0.025, 0.2, '#e2e8f0', 0, 0.82, 0.12));
    g.add(box(0.1, 0.025, 0.15, '#e2e8f0', 0.44, 0.82, 0.12));
    g.add(cyl(0.055, 0.05, 0.12, '#f8fafc', -width * 0.36, 0.86, 0.14, 10));
    // Small desk plant
    if (width > 1.8) {
      g.add(cyl(0.08, 0.06, 0.14, '#d97706', width * 0.38, 0.88, -0.22, 8));
      g.add(mesh(new THREE.SphereGeometry(0.13, 8, 8), material('#22c55e'), width * 0.38, 1.02, -0.22));
    }
    this.group.add(g);

    // Office chair at chair point
    const chair = this.makeChair(accent);
    chair.position.set(chairX, 0, chairZ);
    chair.rotation.y = facing;
    this.group.add(chair);

    this.obstacles.push({ x: dx, z: dz, width, depth, type: 'desk', code: ws.code || null });
    if (!this.obstacles.some((o) => o.type === 'meeting_table' && Math.hypot(o.x - dx, o.z - dz) < 0.2)) {
      // desk rectangles added by obstacles array are already present; avoid duplicates
    }
  }

  makeChair(accent = '#475569') {
    const g = new THREE.Group();
    g.add(cyl(0.28, 0.28, 0.05, '#334155', 0, 0.05, 0, 10));
    g.add(cyl(0.045, 0.045, 0.4, '#475569', 0, 0.27, 0, 8));
    g.add(box(0.48, 0.09, 0.46, accent, 0, 0.49, 0));
    g.add(box(0.46, 0.52, 0.08, accent, 0, 0.78, -0.2));
    return g;
  }

  buildMeetingArea(layout) {
    const seats = layout.meeting_seats || [];
    let mx = 0, mz = -1;
    if (seats.length) {
      const meta = seats[0].metadata || {};
      mx = num(meta.meeting_x, seats.reduce((s, c) => s + num(c.x), 0) / seats.length);
      mz = num(meta.meeting_z, seats.reduce((s, c) => s + num(c.z), 0) / seats.length);
    } else if (layout.obstacles?.some((o) => o.type === 'meeting_table')) {
      const t = layout.obstacles.find((o) => o.type === 'meeting_table');
      mx = num(t.x); mz = num(t.z);
    }
    const table = new THREE.Group();
    table.position.set(mx, 0, mz);
    table.add(box(5.0, 0.1, 3.0, '#b4835a', 0, 0.74, 0, { roughness: 0.55 }));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      table.add(cyl(0.07, 0.07, 0.7, '#334155', sx * 2.0, 0.36, sz * 1.0, 10));
    }
    table.add(box(1.1, 0.02, 0.7, '#e2e8f0', 0, 0.8, 0, { cast: false }));
    this.group.add(table);
    if (!this.obstacles.some((o) => o.type === 'meeting_table')) {
      this.obstacles.push({ x: mx, z: mz, width: 5.0, depth: 3.0, type: 'meeting_table', code: 'MEETING' });
    }
    seats.forEach((s) => {
      const chair = this.makeChair('#6366f1');
      chair.position.set(num(s.x), 0, num(s.z));
      chair.rotation.y = num(s.rotation, 0);
      this.group.add(chair);
    });
    // Whiteboard near meeting area
    const wb = new THREE.Group();
    wb.add(box(4.0, 1.6, 0.08, '#f8fafc', 0, 1.35, 0));
    wb.add(box(4.1, 0.06, 0.12, '#64748b', 0, 0.55, 0));
    wb.add(box(0.08, 1.7, 0.08, '#64748b', -1.9, 0.85, 0));
    wb.add(box(0.08, 1.7, 0.08, '#64748b', 1.9, 0.85, 0));
    wb.add(box(1.2, 0.16, 0.02, '#6366f1', -0.8, 1.65, 0.06));
    wb.add(box(1.6, 0.08, 0.02, '#94a3b8', 0.4, 1.25, 0.06));
    wb.position.set(mx, 0, mz - 4.6);
    this.group.add(wb);
  }

  buildReception(layout) {
    const x = -19.5, z = -1.2;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.add(box(4.4, 1.05, 1.0, '#334155', 0, 0.52, 0));
    g.add(box(4.6, 0.1, 1.15, '#6366f1', 0, 1.08, 0));
    g.add(box(1.4, 0.6, 0.06, '#1e293b', 0, 0.55, 0.54, { emissive: '#6366f1', emissiveIntensity: 0.25 }));
    this.group.add(g);
    this.obstacles.push({ x, z, width: 4.4, depth: 1.0, type: 'reception', code: 'RECEPTION' });
    const label = makeZoneLabel('Reception', '#64748b');
    label.position.set(x, 2.3, z);
    this.group.add(label);
    this.sprites.push(label);
    void layout;
  }

  buildBreakRoom(layout) {
    const x = 19.5, z = -1.2;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    // Rug
    g.add(box(7.2, 0.02, 4.6, '#f59e0b', 0, 0.06, 0, { cast: false, opacity: 0.18 }));
    // Two sofas + coffee table
    for (const sz of [-1.35, 1.35]) {
      g.add(box(2.6, 0.34, 0.8, '#14b8a6', -0.8, 0.36, sz));
      g.add(box(2.6, 0.55, 0.18, '#0f766e', -0.8, 0.7, sz + (sz < 0 ? -0.32 : 0.32)));
    }
    g.add(box(1.4, 0.08, 0.9, '#c9a782', -0.8, 0.34, 0));
    // Coffee machine counter + water cooler
    g.add(box(1.2, 0.9, 0.75, '#475569', 2.3, 0.45, -1.2));
    g.add(box(0.45, 0.5, 0.4, '#1e293b', 2.3, 1.15, -1.2));
    g.add(cyl(0.22, 0.22, 0.9, '#38bdf8', 2.75, 0.45, 1.2, 12, { opacity: 0.75 }));
    g.add(cyl(0.25, 0.25, 0.25, '#0284c7', 2.75, 1.02, 1.2, 12));
    this.group.add(g);
    this.obstacles.push({ x: x + 2.3, z: z - 1.2, width: 1.2, depth: 0.75, type: 'counter', code: 'COFFEE' });
    const label = makeZoneLabel('Break Room', '#f59e0b');
    label.position.set(x, 2.3, z);
    this.group.add(label);
    this.sprites.push(label);
    void layout;
  }

  buildDecor(layout, bounds) {
    // Potted plants along corridor edges
    const spots = [[-23, 0.5], [-11, -3.2], [11, -3.2], [23, 0.5], [-6, 4.4], [6, 4.4]];
    spots.forEach(([px, pz]) => {
      if (px < bounds.min_x || px > bounds.max_x || pz < bounds.min_z || pz > bounds.max_z) return;
      const plant = new THREE.Group();
      plant.add(cyl(0.24, 0.18, 0.36, '#d97706', 0, 0.18, 0, 10));
      plant.add(cyl(0.03, 0.03, 0.5, '#15803d', 0, 0.55, 0, 6));
      plant.add(mesh(new THREE.SphereGeometry(0.34, 10, 8), material('#22c55e'), 0, 0.92, 0));
      plant.add(mesh(new THREE.SphereGeometry(0.24, 8, 8), material('#16a34a'), 0.18, 1.12, 0.08));
      plant.position.set(px, 0, pz);
      this.group.add(plant);
    });
    // Bookshelf near reception
    const shelf = new THREE.Group();
    shelf.add(box(1.8, 1.8, 0.35, '#92400e', 0, 0.9, 0));
    for (let i = 0; i < 3; i++) {
      shelf.add(box(1.6, 0.08, 0.3, '#b45309', 0, 0.45 + i * 0.5, 0.04));
      for (let b = 0; b < 6; b++) {
        shelf.add(box(0.16, 0.3, 0.22, ['#6366f1', '#ef4444', '#22c55e', '#f59e0b', '#0ea5e9', '#ec4899'][(i + b) % 6], -0.65 + b * 0.25, 0.64 + i * 0.5, 0.05));
      }
    }
    shelf.position.set(-23.2, 0, 2.4);
    this.group.add(shelf);
    void layout;
  }
}
