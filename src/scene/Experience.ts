import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createHelix, type HelixObject } from "./Helix";
import { createParticles, type ParticlesObject } from "./Particles";

/**
 * Owns the WebGL hero scene: a slowly turning DNA helix with drifting motes,
 * lit for a soft, light-palette look. Renders only while the hero is visible.
 */
export class Experience {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private clock = new THREE.Clock();

  private helix: HelixObject;
  private particles: ParticlesObject;

  private pointer = new THREE.Vector2(0, 0);
  private smoothed = new THREE.Vector2(0, 0);

  private baseZ = 13.5;
  private baseY = 0;
  private active = true;
  private raf = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    this.camera.position.set(0, 0, this.baseZ);

    this.setupEnvironment();
    this.setupLights();

    this.helix = createHelix();
    this.helix.root.rotation.z = -0.14; // gentle lean
    this.helix.root.rotation.x = 0.05;
    this.scene.add(this.helix.root);

    this.particles = createParticles();
    this.scene.add(this.particles.points);

    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.onPointerMove);

    this.loop();
  }

  /** Neutral studio reflections so the gold backbone reads as polished metal. */
  private setupEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new RoomEnvironment();
    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    this.scene.environment = envTex;
    pmrem.dispose();
  }

  private setupLights() {
    const hemi = new THREE.HemisphereLight(0xfffdf4, 0x9bb0a4, 0.55);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff3da, 1.5);
    key.position.set(5, 8, 6);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x77a78f, 0.7);
    rim.position.set(-6, 1, -5);
    this.scene.add(rim);
  }

  private onPointerMove = (e: PointerEvent) => {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  private resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Wide screens: helix to the right of the headline.
    // Below 900px (hamburger nav): a centred backdrop behind a strong veil.
    if (w >= 900) {
      this.helix.root.position.x = 2.5;
      this.helix.root.scale.setScalar(1);
      this.baseZ = 13.5;
      this.baseY = 0;
    } else if (w >= 600) {
      this.helix.root.position.x = 0;
      this.helix.root.scale.setScalar(0.95);
      this.baseZ = 15;
      this.baseY = 0;
    } else {
      this.helix.root.position.x = 0;
      this.helix.root.scale.setScalar(0.82);
      this.baseZ = 16;
      this.baseY = 0.2;
    }

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  };

  /** Toggle rendering — paused by the page when the hero scrolls out of view. */
  setActive(active: boolean) {
    if (active && !this.active) this.clock.getDelta(); // drop the gap
    this.active = active;
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.active) return;

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Spin the helix around its own axis + a soft vertical bob.
    this.helix.spin.rotation.y += dt * 0.22;
    this.helix.root.position.y = this.baseY + Math.sin(elapsed * 0.5) * 0.18;

    this.particles.update(dt, elapsed);

    // Eased parallax toward the pointer.
    this.smoothed.x += (this.pointer.x - this.smoothed.x) * 0.04;
    this.smoothed.y += (this.pointer.y - this.smoothed.y) * 0.04;
    this.camera.position.x = this.smoothed.x * 0.9;
    this.camera.position.y = -this.smoothed.y * 0.6;
    this.camera.position.z = this.baseZ;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("pointermove", this.onPointerMove);
    this.renderer.dispose();
  }
}
