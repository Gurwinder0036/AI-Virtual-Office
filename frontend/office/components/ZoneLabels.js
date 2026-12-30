import * as THREE from 'three';

/** Crisp canvas-texture sprite used for floating zone names. */
export function makeZoneLabel(text, color = '#6366f1') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  const label = String(text || 'Zone').slice(0, 26);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Rounded pill
  const r = 24;
  ctx.beginPath();
  ctx.moveTo(r + 8, 12);
  ctx.lineTo(canvas.width - r - 8, 12);
  ctx.quadraticCurveTo(canvas.width - 8, 12, canvas.width - 8, 12 + r);
  ctx.lineTo(canvas.width - 8, canvas.height - 12 - r);
  ctx.quadraticCurveTo(canvas.width - 8, canvas.height - 12, canvas.width - r - 8, canvas.height - 12);
  ctx.lineTo(r + 8, canvas.height - 12);
  ctx.quadraticCurveTo(8, canvas.height - 12, 8, canvas.height - 12 - r);
  ctx.lineTo(8, 12 + r);
  ctx.quadraticCurveTo(8, 12, r + 8, 12);
  ctx.closePath();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(42, 56, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '600 34px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 66, 58, canvas.width - 90);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(4.2, 0.92, 1);
  sprite.renderOrder = 20;
  return sprite;
}
