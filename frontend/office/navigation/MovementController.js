import { api } from '../../assets/js/api.js';

const WALK_SPEED = 2.0; // world units / second
const ARRIVE_DIST = 0.22;
const SEPARATION_RADIUS = 0.72;

function angleLerp(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export class MovementController {
  constructor(pathfinder, options = {}) {
    this.pathfinder = pathfinder;
    this.active = new Map(); // agentId -> { path, index, target, nextAnimation, retries }
    this.onArrival = options.onArrival || ((agentId, pos, nextAnimation) => this.reportArrival(agentId, pos, nextAnimation));
    this.onStateChange = options.onStateChange || (() => {});
  }

  setPathfinder(pf) {
    this.pathfinder = pf;
    this.active.clear();
  }

  isMoving(agentId) { return this.active.has(agentId); }

  stop(agentId) { this.active.delete(agentId); }

  setDestination(agentId, destination, opts = {}) {
    if (!agentId || !destination || !Number.isFinite(Number(destination.x)) || !Number.isFinite(Number(destination.z))) return false;
    const entry = this.active.get(agentId);
    const from = entry ? entry.path[entry.index] : opts.from;
    if (!from) return false;
    const target = { x: Number(destination.x), z: Number(destination.z) };
    if (Math.hypot(target.x - from.x, target.z - from.z) < ARRIVE_DIST) {
      this.active.delete(agentId);
      return false;
    }
    const path = this.pathfinder.findPath(from, target);
    if (!path.length) return false;
    this.active.set(agentId, {
      path,
      index: 0,
      target,
      nextAnimation: opts.nextAnimation || 'WORKING',
    });
    this.onStateChange(agentId, { animation_state: 'WALKING' });
    return true;
  }

  /** Reconcile local avatars with authoritative backend positions snapshot. */
  syncSnapshot(positions, agentsMap) {
    if (!Array.isArray(positions)) return;
    const alive = new Set();
    for (const p of positions) {
      const id = p.agent_id ?? p.id;
      if (!id) continue;
      alive.add(id);
      const entry = agentsMap.get(id);
      const current = entry ? { x: entry.group.position.x, z: entry.group.position.z } : p.position;
      const target = p.target || (p.animation_state === 'WALKING' ? p.destination || p.movement_destination : null);
      const targetPoint = target && Number.isFinite(Number(target.x)) ? { x: Number(target.x), z: Number(target.z) } : null;

      if (targetPoint && Math.hypot(targetPoint.x - Number(current?.x ?? 0), targetPoint.z - Number(current?.z ?? 0)) > 0.45) {
        this.setDestination(id, targetPoint, { from: current, nextAnimation: p.next_animation || 'WORKING' });
      } else if (this.isMoving(id)) {
        // Backend no longer expects movement: abort local path and obey snapshot.
        this.active.delete(id);
        if (entry && current) {
          entry.group.position.set(Number(current.x), 0, Number(current.z));
        }
        this.onStateChange(id, {
          status: p.status || 'IDLE',
          animation_state: p.animation_state || p.status || 'IDLE',
        });
      } else if (p.animation_state === 'WALKING' && targetPoint && entry && current) {
        // Already at target but backend still says WALKING -> confirm arrival.
        this.reportArrival(id, current, 'WORKING');
      }
    }
    for (const id of Array.from(this.active.keys())) {
      if (!alive.has(id)) this.active.delete(id);
    }
  }

  update(dt, agentsMap) {
    const step = Math.min(dt, 0.05);
    const allPositions = [];
    for (const [id, a] of agentsMap) {
      if (!this.active.has(id)) continue;
      allPositions.push({ id, x: a.group.position.x, z: a.group.position.z });
    }

    for (const [id, mov] of Array.from(this.active.entries())) {
      const agent = agentsMap.get(id);
      if (!agent) { this.active.delete(id); continue; }
      const goal = mov.path[mov.index + 1];
      if (!goal) {
        this.finish(id, mov, agent);
        continue;
      }
      let dx = goal.x - agent.group.position.x;
      let dz = goal.z - agent.group.position.z;
      const dist = Math.hypot(dx, dz);
      const travel = WALK_SPEED * step;

      let nx, nz;
      if (dist <= travel + ARRIVE_DIST) {
        nx = goal.x; nz = goal.z;
        mov.index++;
        if (mov.index >= mov.path.length - 1) {
          agent.group.position.set(nx, 0, nz);
          this.finish(id, mov, agent);
          continue;
        }
      } else {
        dx /= dist; dz /= dist;
        nx = agent.group.position.x + dx * travel;
        nz = agent.group.position.z + dz * travel;
      }

      // Local separation steering against nearby avatars (obstacle-safe).
      let sx = 0, sz = 0;
      for (const other of allPositions) {
        if (other.id === id) continue;
        const ox = agent.group.position.x - other.x;
        const oz = agent.group.position.z - other.z;
        const d = Math.hypot(ox, oz);
        if (d > 0.001 && d < SEPARATION_RADIUS) {
          const push = (SEPARATION_RADIUS - d) / SEPARATION_RADIUS;
          sx += (ox / d) * push * 0.45;
          sz += (oz / d) * push * 0.45;
        }
      }
      if (sx || sz) {
        const cx = nx + sx * step * 2;
        const cz = nz + sz * step * 2;
        if (!this.pathfinder.isPointBlocked(cx, cz)) { nx = cx; nz = cz; }
      }

      const moveX = nx - agent.group.position.x;
      const moveZ = nz - agent.group.position.z;
      agent.group.position.set(nx, 0, nz);
      if (Math.hypot(moveX, moveZ) > 0.0001) {
        const targetAngle = Math.atan2(moveX, moveZ);
        agent.group.rotation.y = angleLerp(agent.group.rotation.y, targetAngle, Math.min(1, step * 9));
      }
      agent.movement = true;
    }
  }

  finish(agentId, mov, agent) {
    const final = mov.target || mov.path.at(-1);
    agent.group.position.set(final.x, 0, final.z);
    agent.movement = false;
    this.active.delete(agentId);
    const nextAnim = mov.nextAnimation || 'WORKING';
    const statusMap = { MEETING: 'MEETING', IDLE: 'IDLE', WAITING: 'WAITING', PAUSED: 'PAUSED', OFFLINE: 'OFFLINE' };
    this.onStateChange(agentId, {
      status: statusMap[nextAnim] || 'WORKING',
      animation_state: nextAnim,
    });
    this.onArrival(agentId, { x: Number(final.x.toFixed(3)), z: Number(final.z.toFixed(3)) }, nextAnim);
  }

  /** POST /api/office/movement-completed with one graceful retry. */
  async reportArrival(agentId, position, nextAnimation) {
    const body = { agent_id: agentId, x: position.x, z: position.z };
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await api.post('/office/movement-completed', body);
        return true;
      } catch (err) {
        if (attempt === 0 && err?.status >= 400 && err.status !== 401) continue;
        if (err?.status !== 401) console.warn('[office] movement-completed failed', err?.message);
        return false;
      }
    }
    return false;
  }
}
