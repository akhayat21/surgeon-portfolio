import * as THREE from "three";

export interface HelixObject {
  /** Outer group — apply lean / offset / parallax here. */
  root: THREE.Group;
  /** Inner group — spins around its own vertical axis. */
  spin: THREE.Group;
}

/**
 * A refined DNA double helix:
 *  - two continuous gold backbone tubes spiralling around a shared axis
 *  - frosted green "base-pair" rungs connecting them
 *  - small polished nodes where each rung meets the backbone
 * Tubes are single meshes; nodes and rungs are instanced — a handful of draws.
 */
export function createHelix(): HelixObject {
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);

  const TURNS = 3.0;
  const RADIUS = 1.7;
  const HEIGHT = 8.6;
  const TUBE_SEGMENTS = 260;
  const NODES = 24;

  // ── Materials ──────────────────────────────────────────────
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xc6a05c,
    metalness: 1.0,
    roughness: 0.26,
    clearcoat: 0.5,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.25,
  });
  const rungMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, // tinted per-instance
    metalness: 0.15,
    roughness: 0.42,
    envMapIntensity: 0.85,
  });

  // ── Backbone tubes ─────────────────────────────────────────
  const strandPoints = (phase: number): THREE.Vector3[] => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= TUBE_SEGMENTS; i++) {
      const t = i / TUBE_SEGMENTS;
      const angle = t * TURNS * Math.PI * 2 + phase;
      const y = (t - 0.5) * HEIGHT;
      pts.push(new THREE.Vector3(Math.cos(angle) * RADIUS, y, Math.sin(angle) * RADIUS));
    }
    return pts;
  };

  const curveA = new THREE.CatmullRomCurve3(strandPoints(0));
  const curveB = new THREE.CatmullRomCurve3(strandPoints(Math.PI));
  const tubeA = new THREE.Mesh(
    new THREE.TubeGeometry(curveA, TUBE_SEGMENTS, 0.08, 14, false),
    goldMat
  );
  const tubeB = new THREE.Mesh(
    new THREE.TubeGeometry(curveB, TUBE_SEGMENTS, 0.08, 14, false),
    goldMat
  );
  spin.add(tubeA, tubeB);

  // ── Nodes (junction spheres) + rungs (base pairs) ──────────
  const nodeGeo = new THREE.SphereGeometry(0.17, 22, 22);
  const nodes = new THREE.InstancedMesh(nodeGeo, goldMat, NODES * 2);

  const RUNG_LEN = RADIUS * 2;
  const rungGeo = new THREE.CylinderGeometry(0.045, 0.045, RUNG_LEN, 14, 1, true);
  const rungs = new THREE.InstancedMesh(rungGeo, rungMat, NODES);

  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const greenA = new THREE.Color(0x3c7460);
  const greenB = new THREE.Color(0x2c5446);
  const c = new THREE.Color();

  let nIdx = 0;
  for (let i = 0; i < NODES; i++) {
    const t = NODES > 1 ? i / (NODES - 1) : 0;
    const angle = t * TURNS * Math.PI * 2;
    const y = (t - 0.5) * HEIGHT;

    a.set(Math.cos(angle) * RADIUS, y, Math.sin(angle) * RADIUS);
    b.set(Math.cos(angle + Math.PI) * RADIUS, y, Math.sin(angle + Math.PI) * RADIUS);

    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.position.copy(a);
    dummy.updateMatrix();
    nodes.setMatrixAt(nIdx++, dummy.matrix);

    dummy.position.copy(b);
    dummy.updateMatrix();
    nodes.setMatrixAt(nIdx++, dummy.matrix);

    dir.subVectors(a, b).normalize();
    dummy.quaternion.setFromUnitVectors(up, dir);
    dummy.position.set(0, y, 0);
    dummy.updateMatrix();
    rungs.setMatrixAt(i, dummy.matrix);
    rungs.setColorAt(i, c.copy(i % 2 === 0 ? greenA : greenB));
  }

  nodes.instanceMatrix.needsUpdate = true;
  rungs.instanceMatrix.needsUpdate = true;
  if (rungs.instanceColor) rungs.instanceColor.needsUpdate = true;

  spin.add(nodes, rungs);

  return { root, spin };
}
