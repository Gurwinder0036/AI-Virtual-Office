/**
 * Grid A* pathfinder for the virtual office.
 * Pure JS (no DOM / Three.js) so it can be unit tested under Node.
 * Obstacles are axis-aligned rectangles {x, z, width, depth} centered at (x, z).
 */
export class Pathfinder {
  constructor(bounds = {}, obstacles = [], options = {}) {
    this.bounds = {
      min_x: Number(bounds.min_x ?? -26),
      max_x: Number(bounds.max_x ?? 26),
      min_z: Number(bounds.min_z ?? -20),
      max_z: Number(bounds.max_z ?? 20),
    };
    this.cellSize = Number(options.cellSize || 0.8);
    this.agentRadius = Number(options.agentRadius ?? 0.35);
    this.wallMargin = Number(options.wallMargin ?? 0.4);
    this.cols = Math.max(2, Math.floor((this.bounds.max_x - this.bounds.min_x) / this.cellSize));
    this.rows = Math.max(2, Math.floor((this.bounds.max_z - this.bounds.min_z) / this.cellSize));
    this.setObstacles(obstacles);
  }

  setObstacles(obstacles = []) {
    this.obstacles = (Array.isArray(obstacles) ? obstacles : [])
      .map((o) => ({
        x: Number(o.x ?? 0),
        z: Number(o.z ?? 0),
        width: Number(o.width ?? 0),
        depth: Number(o.depth ?? 0),
        type: o.type || 'obstacle',
        code: o.code || null,
      }))
      .filter((o) => o.width > 0 && o.depth > 0)
      .map((o) => ({
        ...o,
        minX: o.x - o.width / 2 - this.agentRadius,
        maxX: o.x + o.width / 2 + this.agentRadius,
        minZ: o.z - o.depth / 2 - this.agentRadius,
        maxZ: o.z + o.depth / 2 + this.agentRadius,
      }));
    this.blockedGrid = new Uint8Array(this.cols * this.rows);
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const { x, z } = this.cellCenter(c, r);
        this.blockedGrid[r * this.cols + c] = this.isPointBlocked(x, z) ? 1 : 0;
      }
    }
  }

  cellCenter(col, row) {
    return {
      x: this.bounds.min_x + (col + 0.5) * this.cellSize,
      z: this.bounds.min_z + (row + 0.5) * this.cellSize,
    };
  }

  worldToCell(x, z) {
    const col = Math.min(this.cols - 1, Math.max(0, Math.floor((x - this.bounds.min_x) / this.cellSize)));
    const row = Math.min(this.rows - 1, Math.max(0, Math.floor((z - this.bounds.min_z) / this.cellSize)));
    return { col, row };
  }

  isInsideBounds(x, z) {
    const m = this.wallMargin;
    return x >= this.bounds.min_x + m && x <= this.bounds.max_x - m &&
      z >= this.bounds.min_z + m && z <= this.bounds.max_z - m;
  }

  /** Continuous collision check (inflated by agent radius). */
  isPointBlocked(x, z) {
    if (!this.isInsideBounds(x, z)) return true;
    for (const o of this.obstacles) {
      if (x >= o.minX && x <= o.maxX && z >= o.minZ && z <= o.maxZ) return true;
    }
    return false;
  }

  isBlockedCell(col, row) {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return true;
    return this.blockedGrid[row * this.cols + col] === 1;
  }

  /** Nearest unblocked grid cell via expanding ring search. */
  nearestFreeCell(col, row) {
    col = Math.max(0, Math.min(this.cols - 1, col));
    row = Math.max(0, Math.min(this.rows - 1, row));
    if (!this.isBlockedCell(col, row)) return { col, row };
    const maxRadius = Math.max(this.cols, this.rows);
    for (let radius = 1; radius <= maxRadius; radius++) {
      let best = null;
      let bestDist = Infinity;
      for (let dr = -radius; dr <= radius; dr++) {
        for (let dc = -radius; dc <= radius; dc++) {
          if (Math.max(Math.abs(dr), Math.abs(dc)) !== radius) continue;
          const c = col + dc;
          const r = row + dr;
          if (this.isBlockedCell(c, r)) continue;
          const d = dc * dc + dr * dr;
          if (d < bestDist) { bestDist = d; best = { col: c, row: r }; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  /** Nearest free continuous point, respecting bounds and inflated obstacles. */
  nearestFreePoint(x, z) {
    if (!this.isPointBlocked(x, z)) return { x, z };
    const { col, row } = this.worldToCell(x, z);
    const cell = this.nearestFreeCell(col, row);
    if (!cell) return null;
    return this.cellCenter(cell.col, cell.row);
  }

  lineOfSight(a, b) {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / (this.cellSize / 3)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (this.isPointBlocked(a.x + dx * t, a.z + dz * t)) return false;
    }
    return true;
  }

  /** Find an obstacle-free path from start to target; [] when impossible. */
  findPath(start, target) {
    if (!start || !target || !Number.isFinite(Number(start.x)) || !Number.isFinite(Number(target.x))) return [];
    const from = { x: Number(start.x), z: Number(start.z) };
    const to = { x: Number(target.x), z: Number(target.z) };

    const startBlocked = this.isPointBlocked(from.x, from.z);
    const targetBlocked = this.isPointBlocked(to.x, to.z);
    if (!startBlocked && !targetBlocked && this.lineOfSight(from, to)) return [from, to];

    const startCell = this.nearestFreeCell(this.worldToCell(from.x, from.z).col, this.worldToCell(from.x, from.z).row);
    const endCell = this.nearestFreeCell(this.worldToCell(to.x, to.z).col, this.worldToCell(to.x, to.z).row);
    if (!startCell || !endCell) return [];

    const key = (c, r) => r * this.cols + c;
    const startKey = key(startCell.col, startCell.row);
    const goalKey = key(endCell.col, endCell.row);

    const gScore = new Float64Array(this.cols * this.rows).fill(Infinity);
    const fScore = new Float64Array(this.cols * this.rows).fill(Infinity);
    const cameFrom = new Int32Array(this.cols * this.rows).fill(-1);
    const closed = new Uint8Array(this.cols * this.rows);
    const open = [startKey];
    const inOpen = new Uint8Array(this.cols * this.rows);
    inOpen[startKey] = 1;

    const heuristic = (c, r) => {
      const dc = Math.abs(c - endCell.col);
      const dr = Math.abs(r - endCell.row);
      return (Math.max(dc, dr) + (Math.SQRT2 - 1) * Math.min(dc, dr)) * this.cellSize;
    };

    gScore[startKey] = 0;
    fScore[startKey] = heuristic(startCell.col, startCell.row);

    const DIRS = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
    ];

    let found = false;
    while (open.length) {
      // Pick lowest fScore (grid is small: ~65x50 => linear scan is fine).
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) if (fScore[open[i]] < fScore[open[bestIdx]]) bestIdx = i;
      const current = open.splice(bestIdx, 1)[0];
      inOpen[current] = 0;
      if (current === goalKey) { found = true; break; }
      closed[current] = 1;
      const c = current % this.cols;
      const r = Math.floor(current / this.cols);

      for (const [dc, dr, cost] of DIRS) {
        const nc = c + dc;
        const nr = r + dr;
        if (this.isBlockedCell(nc, nr)) continue;
        if (dc !== 0 && dr !== 0) {
          // Prevent diagonal corner cutting.
          if (this.isBlockedCell(c + dc, r) || this.isBlockedCell(c, r + dr)) continue;
        }
        const nKey = key(nc, nr);
        if (closed[nKey]) continue;
        const tentative = gScore[current] + cost * this.cellSize;
        if (tentative < gScore[nKey]) {
          cameFrom[nKey] = current;
          gScore[nKey] = tentative;
          fScore[nKey] = tentative + heuristic(nc, nr);
          if (!inOpen[nKey]) { open.push(nKey); inOpen[nKey] = 1; }
        }
      }
    }
    if (!found) return [];

    const raw = [];
    let cursor = goalKey;
    while (cursor !== -1) {
      raw.push(this.cellCenter(cursor % this.cols, Math.floor(cursor / this.cols)));
      if (cursor === startKey) break;
      cursor = cameFrom[cursor];
    }
    raw.reverse();

    // Build continuous path using only collision-free points (snap blocked endpoints).
    const points = startBlocked ? [...raw] : [from, ...raw];
    if (!targetBlocked) points.push(to);

    // Simplify via greedy line-of-sight smoothing.
    const simplified = [points[0]];
    let i = 0;
    while (i < points.length - 1) {
      let next = i + 1;
      for (let j = points.length - 1; j > i + 1; j--) {
        if (this.lineOfSight(points[i], points[j])) { next = j; break; }
      }
      simplified.push(points[next]);
      i = next;
    }
    return simplified;
  }
}
