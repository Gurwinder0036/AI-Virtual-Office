import * as THREE from 'three';

const SKIN_TONES = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#d8a07b'];
const HAIR_TONES = ['#1e1b18', '#3b2417', '#6b4423', '#a16207', '#4b5563', '#111827'];

export const STATUS_RING_COLORS = {
  IDLE: '#94a3b8', WORKING: '#3b82f6', RESEARCHING: '#06b6d4',
  COMMUNICATING: '#f59e0b', MEETING: '#a855f7', WAITING: '#eab308',
  COMPLETED: '#22c55e', ERROR: '#ef4444', PAUSED: '#f97316', OFFLINE: '#475569',
};

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < String(str || 'avatar').length; i++) {
    h ^= String(str).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.05,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
}

function piece(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function mixHex(a, b, t) {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return '#' + ca.lerp(cb, t).getHexString();
}

/**
 * Procedural articulated human avatar.
 * Returns a group with named body parts + animate(dt, time, state).
 */
export function createAvatar(employee = {}, options = {}) {
  const seed = hashSeed(employee.avatar || employee.employee_code || employee.name || employee.id);
  const deptColor = options.departmentColor || employee.department?.color || employee.color || '#6366f1';
  const skin = SKIN_TONES[seed % SKIN_TONES.length];
  const hair = HAIR_TONES[(seed >> 3) % HAIR_TONES.length];
  const shirt = mixHex(deptColor, '#f8fafc', 0.18 + (seed % 5) * 0.04);
  const pants = ['#1e293b', '#334155', '#475569', '#312e81', '#0f172a'][(seed >> 5) % 5];
  const hasGlasses = (seed % 3) === 0;
  const hasHeadset = (seed % 4) === 1;
  const hasBadge = true;

  const materials = {
    skin: mat(skin),
    hair: mat(hair, { roughness: 0.9 }),
    shirt: mat(shirt),
    pants: mat(pants),
    shoes: mat('#111827', { roughness: 0.45 }),
    eye: mat('#0f172a', { roughness: 0.2 }),
    accent: mat(deptColor, { emissive: deptColor, emissiveIntensity: 0.2 }),
    white: mat('#f8fafc'),
  };

  const root = new THREE.Group();
  root.name = `avatar-${employee.id ?? employee.agent_id ?? 'unknown'}`;
  root.userData.agentId = employee.id ?? employee.agent_id;
  root.userData.clickable = 'agent';

  // Selection + status rings on ground
  const statusRing = piece(new THREE.TorusGeometry(0.44, 0.045, 8, 28), mat(STATUS_RING_COLORS.IDLE, { emissive: STATUS_RING_COLORS.IDLE, emissiveIntensity: 0.6 }), 0, 0.045, 0);
  statusRing.rotation.x = Math.PI / 2;
  statusRing.castShadow = false;
  statusRing.name = 'statusRing';
  root.add(statusRing);

  const selectRing = piece(new THREE.TorusGeometry(0.58, 0.035, 8, 32), mat('#facc15', { emissive: '#facc15', emissiveIntensity: 0.9 }), 0, 0.035, 0);
  selectRing.rotation.x = Math.PI / 2;
  selectRing.visible = false;
  selectRing.castShadow = false;
  selectRing.name = 'selectRing';
  root.add(selectRing);

  // Body pivot (allows sitting/bobbing)
  const body = new THREE.Group();
  body.name = 'body';
  root.add(body);

  // Legs (pivoted at hips)
  const leftLeg = new THREE.Group();
  leftLeg.name = 'leftLeg';
  leftLeg.position.set(-0.12, 0.86, 0);
  leftLeg.add(piece(new THREE.BoxGeometry(0.17, 0.42, 0.19), materials.pants, 0, -0.21, 0));
  const leftShin = new THREE.Group();
  leftShin.name = 'leftShin';
  leftShin.position.set(0, -0.42, 0);
  leftShin.add(piece(new THREE.BoxGeometry(0.15, 0.4, 0.17), materials.pants, 0, -0.2, 0));
  leftShin.add(piece(new THREE.BoxGeometry(0.18, 0.09, 0.28), materials.shoes, 0, -0.42, 0.05));
  leftLeg.add(leftShin);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.name = 'rightLeg';
  rightLeg.position.set(0.12, 0.86, 0);
  rightLeg.add(piece(new THREE.BoxGeometry(0.17, 0.42, 0.19), materials.pants, 0, -0.21, 0));
  const rightShin = new THREE.Group();
  rightShin.name = 'rightShin';
  rightShin.position.set(0, -0.42, 0);
  rightShin.add(piece(new THREE.BoxGeometry(0.15, 0.4, 0.17), materials.pants, 0, -0.2, 0));
  rightShin.add(piece(new THREE.BoxGeometry(0.18, 0.09, 0.28), materials.shoes, 0, -0.42, 0.05));
  rightLeg.add(rightShin);
  body.add(rightLeg);

  // Torso
  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.set(0, 0.86, 0);
  body.add(torso);
  torso.add(piece(new THREE.BoxGeometry(0.44, 0.56, 0.25), materials.shirt, 0, 0.28, 0));
  torso.add(piece(new THREE.BoxGeometry(0.46, 0.08, 0.27), materials.accent, 0, 0.55, 0));
  if (hasBadge) {
    torso.add(piece(new THREE.BoxGeometry(0.12, 0.16, 0.015), materials.white, 0.13, 0.34, 0.135));
    torso.add(piece(new THREE.BoxGeometry(0.08, 0.03, 0.016), materials.accent, 0.13, 0.37, 0.145));
  }

  // Arms (pivoted at shoulders with elbow forearms)
  function makeArm(side) {
    const upper = new THREE.Group();
    upper.name = side < 0 ? 'leftArm' : 'rightArm';
    upper.position.set(side * 0.28, 0.51, 0);
    upper.add(piece(new THREE.BoxGeometry(0.14, 0.3, 0.15), materials.shirt, 0, -0.15, 0));
    const lower = new THREE.Group();
    lower.name = side < 0 ? 'leftForearm' : 'rightForearm';
    lower.position.set(0, -0.3, 0);
    lower.add(piece(new THREE.BoxGeometry(0.12, 0.26, 0.13), materials.skin, 0, -0.13, 0));
    lower.add(piece(new THREE.SphereGeometry(0.07, 8, 8), materials.skin, 0, -0.29, 0));
    upper.add(lower);
    torso.add(upper);
    return { upper, lower };
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Head
  const head = new THREE.Group();
  head.name = 'head';
  head.position.set(0, 0.65, 0);
  torso.add(head);
  head.add(piece(new THREE.SphereGeometry(0.19, 14, 12), materials.skin, 0, 0.16, 0));
  // Hair cap
  const hairCap = piece(new THREE.SphereGeometry(0.198, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), materials.hair, 0, 0.18, -0.01);
  head.add(hairCap);
  // Eyes
  head.add(piece(new THREE.SphereGeometry(0.022, 6, 6), materials.eye, -0.065, 0.17, 0.172));
  head.add(piece(new THREE.SphereGeometry(0.022, 6, 6), materials.eye, 0.065, 0.17, 0.172));
  if (hasGlasses) {
    const frame = mat('#334155', { metalness: 0.4 });
    head.add(piece(new THREE.TorusGeometry(0.055, 0.008, 6, 12), frame, -0.065, 0.17, 0.175));
    head.add(piece(new THREE.TorusGeometry(0.055, 0.008, 6, 12), frame, 0.065, 0.17, 0.175));
    head.add(piece(new THREE.BoxGeometry(0.03, 0.008, 0.008), frame, 0, 0.17, 0.175));
  }
  if (hasHeadset) {
    const hs = mat('#1e293b');
    head.add(piece(new THREE.TorusGeometry(0.205, 0.016, 6, 16, Math.PI), hs, 0, 0.17, 0));
    head.add(piece(new THREE.BoxGeometry(0.05, 0.11, 0.06), materials.accent, 0.2, 0.14, 0.02));
    head.add(piece(new THREE.BoxGeometry(0.06, 0.02, 0.02), hs, 0.18, 0.1, 0.15));
  }

  const parts = {
    body, torso, head, leftLeg, rightLeg, leftShin, rightShin,
    leftArm: leftArm.upper, rightArm: rightArm.upper,
    leftForearm: leftArm.lower, rightForearm: rightArm.lower,
    statusRing, selectRing,
  };

  let stateStart = performance.now() / 1000;
  let lastState = '';
  let currentStatus = 'IDLE';
  let selected = false;

  function setStatus(status) {
    currentStatus = String(status || 'IDLE').toUpperCase();
    const color = STATUS_RING_COLORS[currentStatus] || STATUS_RING_COLORS.IDLE;
    statusRing.material.color.set(color);
    statusRing.material.emissive.set(color);
    const dim = currentStatus === 'OFFLINE';
    Object.values(materials).forEach((m) => {
      m.transparent = dim;
      m.opacity = dim ? 0.55 : 1;
    });
  }

  function setSelected(flag) {
    selected = !!flag;
    selectRing.visible = selected;
  }

  function animate(dt, time, state = {}) {
    const animState = String(state.animation_state || state.status || currentStatus || 'IDLE').toUpperCase();
    if (animState !== lastState) { stateStart = time; lastState = animState; }
    const elapsed = Math.max(0, time - stateStart);
    const speed = 7.5;

    // Reset base pose
    body.position.y = 0;
    body.rotation.x = 0;
    torso.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    leftLeg.rotation.set(0, 0, 0);
    rightLeg.rotation.set(0, 0, 0);
    leftShin.rotation.set(0, 0, 0);
    rightShin.rotation.set(0, 0, 0);
    leftArm.upper.rotation.set(0, 0, 0.07);
    rightArm.upper.rotation.set(0, 0, -0.07);
    leftArm.lower.rotation.set(0, 0, 0);
    rightArm.lower.rotation.set(0, 0, 0);

    switch (animState) {
      case 'WALKING': {
        const swing = Math.sin(time * speed) * 0.55;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftShin.rotation.x = Math.max(0, -swing) * 0.7;
        rightShin.rotation.x = Math.max(0, swing) * 0.7;
        leftArm.upper.rotation.x = -swing * 0.7;
        rightArm.upper.rotation.x = swing * 0.7;
        body.position.y = Math.abs(Math.sin(time * speed)) * 0.045;
        torso.rotation.x = 0.07;
        break;
      }
      case 'WORKING': {
        body.position.y = -0.12;
        leftLeg.rotation.x = -1.05; rightLeg.rotation.x = -1.05;
        leftShin.rotation.x = 1.15; rightShin.rotation.x = 1.15;
        torso.rotation.x = 0.13;
        head.rotation.x = 0.16;
        leftArm.upper.rotation.x = -0.95; rightArm.upper.rotation.x = -0.95;
        leftArm.lower.rotation.x = -0.55 + Math.sin(time * 15 + seed) * 0.12;
        rightArm.lower.rotation.x = -0.55 + Math.cos(time * 14 + seed) * 0.12;
        break;
      }
      case 'RESEARCHING': {
        head.rotation.y = Math.sin(time * 1.4) * 0.45;
        head.rotation.x = 0.1;
        rightArm.upper.rotation.x = -0.75 + Math.sin(time * 2) * 0.12;
        rightArm.lower.rotation.x = -0.65;
        torso.rotation.y = Math.sin(time * 0.8) * 0.1;
        break;
      }
      case 'COMMUNICATING': {
        const talk = Math.sin(time * 6);
        head.rotation.x = talk * 0.08;
        head.rotation.z = Math.sin(time * 2.3) * 0.09;
        rightArm.upper.rotation.x = -0.55 + talk * 0.25;
        rightArm.upper.rotation.z = -0.35;
        rightArm.lower.rotation.x = -0.6;
        leftArm.upper.rotation.x = -0.25 + Math.cos(time * 3) * 0.15;
        break;
      }
      case 'MEETING': {
        body.position.y = -0.14;
        leftLeg.rotation.x = -1.25; rightLeg.rotation.x = -1.25;
        leftShin.rotation.x = 1.3; rightShin.rotation.x = 1.3;
        torso.rotation.x = 0.04;
        head.rotation.x = Math.sin(time * 1.6 + seed) * 0.08;
        leftArm.upper.rotation.x = -0.7; rightArm.upper.rotation.x = -0.7;
        leftArm.lower.rotation.x = -0.5; rightArm.lower.rotation.x = -0.5;
        break;
      }
      case 'WAITING': {
        head.rotation.y = Math.sin(time * 0.9 + seed) * 0.35;
        body.position.y = Math.sin(time * 1.8) * 0.012;
        break;
      }
      case 'COMPLETED': {
        const burst = elapsed < 2.6 ? Math.sin(elapsed * 5) : 0;
        leftArm.upper.rotation.z = 2.4 + burst * 0.22;
        rightArm.upper.rotation.z = -2.4 - burst * 0.22;
        body.position.y = Math.abs(Math.sin(time * 6)) * 0.09;
        head.rotation.x = -0.12;
        break;
      }
      case 'ERROR': {
        head.rotation.y = Math.sin(time * 14) * 0.28;
        torso.rotation.z = Math.sin(time * 8) * 0.05;
        statusRing.material.emissiveIntensity = 0.5 + Math.abs(Math.sin(time * 5)) * 1.2;
        break;
      }
      case 'OFFLINE':
      case 'PAUSED':
      default: {
        body.position.y = Math.sin(time * 1.4 + seed) * 0.008;
        head.rotation.y = Math.sin(time * 0.5 + seed) * 0.12;
        leftArm.upper.rotation.z = 0.1;
        rightArm.upper.rotation.z = -0.1;
        break;
      }
    }

    if (animState !== 'ERROR') statusRing.material.emissiveIntensity = selected ? 1.0 : 0.55;
    if (selected) selectRing.rotation.z = time * 0.7;
    statusRing.scale.setScalar(1 + Math.sin(time * 2.5 + seed) * 0.03);
  }

  function dispose() {
    root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }

  setStatus(employee.status || 'IDLE');

  return { group: root, parts, animate, setStatus, setSelected, dispose };
}
