import * as THREE from "three";

export interface ParticlesObject {
  points: THREE.Points;
  update: (dt: number, elapsed: number) => void;
}

/** Generate a soft round sprite so points read as gentle motes, not squares. */
function makeDotTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.7)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Slowly drifting dust motes in gold and green, filling the space around the helix. */
export function createParticles(): ParticlesObject {
  const COUNT = 260;
  const RANGE_XZ = 8;
  const RANGE_Y = 12;

  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  const sway = new Float32Array(COUNT);

  const gold = new THREE.Color(0xc5a05c);
  const green = new THREE.Color(0x5b8a73);
  const c = new THREE.Color();

  for (let i = 0; i < COUNT; i++) {
    // Deterministic-ish scatter (Math.random is fine here — runs once at load).
    positions[i * 3 + 0] = (Math.random() - 0.5) * RANGE_XZ * 2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * RANGE_Y;
    positions[i * 3 + 2] = (Math.random() - 0.5) * RANGE_XZ * 2 - 1.5;

    c.copy(Math.random() > 0.45 ? gold : green);
    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    speeds[i] = 0.12 + Math.random() * 0.4;
    sway[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.16,
    map: makeDotTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, material);

  const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;

  const update = (dt: number, elapsed: number) => {
    for (let i = 0; i < COUNT; i++) {
      let y = posAttr.getY(i) + speeds[i] * dt;
      if (y > RANGE_Y / 2) y = -RANGE_Y / 2; // wrap to bottom
      posAttr.setY(i, y);

      const baseX = ((i / COUNT) - 0.5) * RANGE_XZ * 2;
      const x = posAttr.getX(i);
      posAttr.setX(i, x + Math.sin(elapsed * 0.3 + sway[i]) * 0.0025 + (baseX - x) * 0.00002);
    }
    posAttr.needsUpdate = true;
  };

  return { points, update };
}
