import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAvatar, STATUS_RING_COLORS } from './AvatarFactory.js';

const loader = new GLTFLoader();
const attempted = new Set();

/** Optional GLB loading only for employees with an explicit model_url; seamless fallback. */
export async function createAvatarFromModel(employee, options = {}) {
  const url = employee.model_url || employee.metadata?.model_url || employee.office_location?.metadata?.model_url;
  if (!url || attempted.has(url)) return createAvatar(employee, options);
  attempted.add(url);
  try {
    const gltf = await loader.loadAsync(url);
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0.01) {
      const scale = 1.75 / size.y;
      model.scale.setScalar(scale);
      model.position.y = -box.min.y * scale;
    }
    model.traverse((obj) => {
      if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; }
    });
    const root = new THREE.Group();
    root.userData.agentId = employee.id ?? employee.agent_id;
    root.userData.clickable = 'agent';
    root.add(model);

    const ringMat = new THREE.MeshStandardMaterial({
      color: STATUS_RING_COLORS.IDLE,
      emissive: STATUS_RING_COLORS.IDLE,
      emissiveIntensity: 0.6,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.045, 8, 28), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.045;
    ring.name = 'statusRing';
    root.add(ring);

    const selectRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.035, 8, 32),
      new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#facc15', emissiveIntensity: 0.9 })
    );
    selectRing.rotation.x = Math.PI / 2;
    selectRing.position.y = 0.035;
    selectRing.visible = false;
    selectRing.name = 'selectRing';
    root.add(selectRing);

    return {
      group: root,
      parts: { statusRing: ring, selectRing },
      isGlb: true,
      setStatus(status) {
        const c = STATUS_RING_COLORS[String(status || 'IDLE').toUpperCase()] || STATUS_RING_COLORS.IDLE;
        ringMat.color.set(c);
        ringMat.emissive.set(c);
      },
      setSelected(flag) { selectRing.visible = !!flag; },
      animate(dt, time, state = {}) {
        const st = String(state.animation_state || state.status || 'IDLE').toUpperCase();
        model.position.y = (st === 'WALKING' ? Math.abs(Math.sin(time * 8)) * 0.05 : Math.sin(time * 1.5) * 0.012);
        if (st === 'COMMUNICATING' || st === 'RESEARCHING') model.rotation.y = Math.sin(time * 2) * 0.12;
        else model.rotation.y = 0;
      },
      dispose() {
        root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      },
    };
  } catch (err) {
    console.info('[office] GLB unavailable, using procedural avatar:', url);
    return createAvatar(employee, options);
  }
}
