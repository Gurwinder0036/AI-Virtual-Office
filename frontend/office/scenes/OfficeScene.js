import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FurnitureBuilder, disposeGroup } from '../components/FurnitureBuilder.js';
import { createAvatar } from '../avatars/AvatarFactory.js';
import { createAvatarFromModel } from '../avatars/GLBLoader.js';
import { Pathfinder } from '../navigation/Pathfinder.js';
import { MovementController } from '../navigation/MovementController.js';

export class OfficeScene {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.agents = new Map(); // agentId -> { group, avatar, state, movement }
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.cameraTween = null;
    this.disposed = false;
    this.lastTime = performance.now() / 1000;
    this.frameCount = 0;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#eef2f7');
    this.scene.fog = new THREE.Fog('#eef2f7', 65, 120);

    const rect = container.getBoundingClientRect();
    const w = Math.max(320, rect.width || 800);
    const h = Math.max(300, rect.height || 600);
    const aspect = w / h;
    const frustum = 30;
    this.camera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2, (frustum * aspect) / 2,
      frustum / 2, -frustum / 2, 0.1, 200
    );
    this.camera.position.set(30, 32, 34);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.className = 'office-canvas';
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.screenSpacePanning = true;
    this.controls.maxPolarAngle = Math.PI * 0.42;
    this.controls.minPolarAngle = Math.PI * 0.16;
    this.controls.minZoom = 0.55;
    this.controls.maxZoom = 3.4;
    this.controls.target.set(0, 0, 0);

    // Lighting
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.15));
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const sun = new THREE.DirectionalLight(0xfff7ed, 1.55);
    sun.position.set(18, 34, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -36;
    sun.shadow.camera.right = 36;
    sun.shadow.camera.top = 30;
    sun.shadow.camera.bottom = -30;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 100;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);
    const fill = new THREE.DirectionalLight(0xbae6fd, 0.45);
    fill.position.set(-22, 18, -16);
    this.scene.add(fill);

    this.furnitureRoot = null;
    this.agentsRoot = new THREE.Group();
    this.agentsRoot.name = 'Agents';
    this.scene.add(this.agentsRoot);
    this.clickTargets = [];
    this.pathfinder = new Pathfinder();
    this.movement = new MovementController(this.pathfinder, {
      onStateChange: (id, state) => {
        const a = this.agents.get(id);
        if (a) a.state = { ...a.state, ...state };
      },
      onArrival: (agentId, pos, nextAnimation) => {
        this.movement.reportArrival(agentId, pos, nextAnimation);
        this.options.onArrival?.(agentId, pos, nextAnimation);
      },
    });

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(container);
    }

    this._onClick = (e) => {
      const hit = this.pick(e.clientX, e.clientY);
      if (hit) this.options.onSelect?.(hit);
    };
    this._onMove = (e) => {
      const hit = this.pick(e.clientX, e.clientY);
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      this.options.onHover?.(hit, e.clientX, e.clientY);
    };
    this.renderer.domElement.addEventListener('click', this._onClick);
    this.renderer.domElement.addEventListener('pointermove', this._onMove);

    this.animate();
  }

  loadLayout(layout) {
    if (this.furnitureRoot) {
      this.scene.remove(this.furnitureRoot);
      disposeGroup(this.furnitureRoot);
    }
    const builder = new FurnitureBuilder();
    const built = builder.build(layout);
    this.furnitureRoot = built.group;
    this.scene.add(this.furnitureRoot);
    this.clickTargets = built.clickTargets;
    this.zoneCenters = built.zoneCenters;

    const obstacles = [
      ...(layout.obstacles || []),
      ...built.obstacles,
    ];
    this.pathfinder = new Pathfinder(layout.bounds || {}, obstacles);
    this.movement.setPathfinder(this.pathfinder);
    this.bounds = layout.bounds || { min_x: -26, max_x: 26, min_z: -20, max_z: 20 };
  }

  async syncPositions(positions, departments = []) {
    const deptMap = new Map(departments.map((d) => [d.id, d]));
    const alive = new Set();
    for (const p of (positions || [])) {
      const id = p.agent_id ?? p.id;
      if (id === undefined || id === null) continue;
      alive.add(id);
      const dept = deptMap.get(p.department_id) || p.department || {};
      const color = p.color || dept.color || '#6366f1';
      let entry = this.agents.get(id);
      if (!entry) {
        const employee = { ...p, department: dept, color };
        const avatar = p.model_url ? await createAvatarFromModel(employee, { departmentColor: color }) : createAvatar(employee, { departmentColor: color });
        const group = avatar.group;
        group.position.set(Number(p.position?.x ?? p.x ?? 0), 0, Number(p.position?.z ?? p.z ?? 0));
        this.agentsRoot.add(group);
        entry = { group, avatar, state: { ...p }, movement: false };
        this.agents.set(id, entry);
      }
      entry.state = {
        ...entry.state,
        ...p,
        department: dept,
        color,
        status: p.status || entry.state.status || 'IDLE',
        animation_state: p.animation_state || p.status || 'IDLE',
      };
      entry.avatar.setStatus(entry.state.status);
      if (!this.movement.isMoving(id) && Number.isFinite(Number(p.position?.x))) {
        entry.group.position.set(Number(p.position.x), 0, Number(p.position.z));
      }
    }
    for (const [id, entry] of Array.from(this.agents.entries())) {
      if (!alive.has(id)) {
        this.agentsRoot.remove(entry.group);
        entry.avatar.dispose();
        this.agents.delete(id);
      }
    }
    this.movement.syncSnapshot(positions || [], this.agents);
  }

  setSelected(agentId) {
    for (const [id, entry] of this.agents) entry.avatar.setSelected(String(id) === String(agentId));
  }

  setAgentOverlayState(agentId, overlay) {
    const entry = this.agents.get(agentId);
    if (!entry) return;
    if (overlay === null || overlay === undefined) { entry.overlay = null; return; }
    entry.overlay = { ...(entry.overlay || {}), ...overlay };
  }

  moveAgent(agentId, destination, nextAnimation = 'WORKING') {
    const entry = this.agents.get(agentId);
    return this.movement.setDestination(agentId, destination, {
      from: entry ? { x: entry.group.position.x, z: entry.group.position.z } : null,
      nextAnimation,
    });
  }

  focusOn(x, z, zoom = 1.6) {
    this.cameraTween = {
      target: new THREE.Vector3(Number(x) || 0, 0, Number(z) || 0),
      zoom,
      start: performance.now() / 1000,
      duration: 0.7,
      fromTarget: this.controls.target.clone(),
      fromZoom: this.camera.zoom,
    };
  }

  resetCamera() {
    this.focusOn(0, 0, 1);
  }

  resize() {
    if (this.disposed) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(320, rect.width);
    const h = Math.max(300, rect.height);
    const aspect = w / h;
    const frustum = 30;
    this.camera.left = (-frustum * aspect) / 2;
    this.camera.right = (frustum * aspect) / 2;
    this.camera.top = frustum / 2;
    this.camera.bottom = -frustum / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  pick(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const agentGroups = Array.from(this.agents.values()).map((a) => a.group);
    const agentHits = this.raycaster.intersectObjects(agentGroups, true);
    if (agentHits.length) {
      let obj = agentHits[0].object;
      while (obj && obj.userData.agentId === undefined) obj = obj.parent;
      if (obj) return { type: 'agent', id: obj.userData.agentId };
    }
    const zoneHits = this.raycaster.intersectObjects(this.clickTargets, false);
    if (zoneHits.length) {
      const u = zoneHits[0].object.userData || {};
      if (u.clickable === 'zone') return { type: 'zone', code: u.zoneCode };
    }
    return null;
  }

  project(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (v.x * 0.5 + 0.5) * rect.width,
      y: (-v.y * 0.5 + 0.5) * rect.height,
      visible: v.z < 1 && v.z > -1,
    };
  }

  agentScreenPosition(agentId, y = 2.1) {
    const entry = this.agents.get(agentId);
    if (!entry) return null;
    return this.project(entry.group.position.x, y, entry.group.position.z);
  }

  animate() {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(() => this.animate());
    const now = performance.now() / 1000;
    const dt = Math.min(0.1, now - this.lastTime);
    this.lastTime = now;

    if (this.cameraTween) {
      const t = Math.min(1, (now - this.cameraTween.start) / this.cameraTween.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      this.controls.target.lerpVectors(this.cameraTween.fromTarget, this.cameraTween.target, ease);
      this.camera.zoom = this.cameraTween.fromZoom + (this.cameraTween.zoom - this.cameraTween.fromZoom) * ease;
      this.camera.updateProjectionMatrix();
      if (t >= 1) this.cameraTween = null;
    }

    this.movement.update(dt, this.agents);
    for (const entry of this.agents.values()) {
      entry.avatar.animate(dt, now, entry.overlay ? { ...entry.state, ...entry.overlay } : entry.state);
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.frameCount++;
    this.options.onFrame?.(this.agents, now);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this._onResize);
    this.resizeObserver?.disconnect();
    this.renderer.domElement.removeEventListener('click', this._onClick);
    this.renderer.domElement.removeEventListener('pointermove', this._onMove);
    this.controls.dispose();
    if (this.furnitureRoot) disposeGroup(this.furnitureRoot);
    for (const entry of this.agents.values()) entry.avatar.dispose();
    this.agents.clear();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
