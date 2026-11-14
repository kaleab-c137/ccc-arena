import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type Mode = "controller" | "orb";

const LIME = 0xa3e635;
const VIOLET = 0x8b5cf6;

function buildController() {
  const group = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({
    color: 0x1a1e27,
    roughness: 0.42,
    metalness: 0.15,
    clearcoat: 0.8,
    clearcoatRoughness: 0.25,
  });
  const gloss = new THREE.MeshPhysicalMaterial({
    color: 0x07080c,
    roughness: 0.12,
    metalness: 0.3,
    clearcoat: 1,
  });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0e13, roughness: 0.85 });
  const glow = new THREE.MeshStandardMaterial({
    color: LIME,
    emissive: LIME,
    emissiveIntensity: 2.2,
    roughness: 0.3,
  });

  const body = new THREE.Mesh(new RoundedBoxGeometry(3.3, 1.45, 0.78, 6, 0.36), shell);
  group.add(body);

  // Grips: capsules angled down and out from the body.
  for (const side of [-1, 1]) {
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.0, 8, 20), shell);
    grip.position.set(side * 1.22, -0.78, -0.02);
    grip.rotation.z = side * 0.42;
    grip.scale.z = 0.92;
    group.add(grip);

    const bumper = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.22, 0.5, 4, 0.1), rubber);
    bumper.position.set(side * 1.05, 0.78, -0.1);
    bumper.rotation.z = side * -0.12;
    group.add(bumper);
  }

  const pad = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.62, 0.08, 4, 0.06), gloss);
  pad.position.set(0, 0.26, 0.4);
  group.add(pad);

  const bar = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.05, 0.06, 2, 0.02), glow);
  bar.position.set(0, 0.62, 0.38);
  group.add(bar);

  // Thumbsticks.
  for (const x of [-0.62, 0.62]) {
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 32), gloss);
    well.rotation.x = Math.PI / 2;
    well.position.set(x, -0.3, 0.4);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 20), rubber);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(x, -0.3, 0.5);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.1, 32), rubber);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(x, -0.3, 0.62);
    group.add(well, stem, cap);
  }

  // D-pad.
  const dpadA = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.15, 0.1, 2, 0.03), gloss);
  const dpadB = dpadA.clone();
  dpadB.rotation.z = Math.PI / 2;
  dpadA.position.set(-1.12, 0.2, 0.42);
  dpadB.position.copy(dpadA.position);
  group.add(dpadA, dpadB);

  // Face buttons, each lit in its own colour.
  const faceColours = [LIME, VIOLET, 0xf4f4f5, 0xf97316];
  const offsets = [
    [0, 0.22],
    [0.22, 0],
    [0, -0.22],
    [-0.22, 0],
  ];
  const buttons: THREE.Mesh[] = [];
  offsets.forEach(([dx, dy], i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: faceColours[i],
      emissive: faceColours[i],
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 24), mat);
    b.rotation.x = Math.PI / 2;
    b.position.set(1.12 + dx, 0.2 + dy, 0.42);
    buttons.push(b);
    group.add(b);
  });

  return { group, buttons };
}

function buildOrb() {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0x14181f,
      roughness: 0.15,
      metalness: 0.6,
      clearcoat: 1,
      flatShading: true,
    }),
  );
  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.6, 1),
    new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: 0.35 }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.1, 0.025, 12, 120),
    new THREE.MeshStandardMaterial({ color: VIOLET, emissive: VIOLET, emissiveIntensity: 1.6 }),
  );
  ring.rotation.x = Math.PI / 2.4;
  group.add(core, cage, ring);
  return { group, buttons: [] as THREE.Mesh[], cage, ring };
}

export default function ArenaScene({
  mode = "controller",
  className = "",
}: {
  mode?: Mode;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 5, 6);
    const limeRim = new THREE.PointLight(LIME, 40, 20);
    limeRim.position.set(-4, 2, 2);
    const violetRim = new THREE.PointLight(VIOLET, 46, 20);
    violetRim.position.set(4, -2.5, 1.5);
    scene.add(key, limeRim, violetRim);

    const hero: {
      group: THREE.Group;
      buttons: THREE.Mesh[];
      cage?: THREE.Mesh;
      ring?: THREE.Mesh;
    } = mode === "controller" ? buildController() : buildOrb();
    const pivot = new THREE.Group();
    pivot.add(hero.group);
    scene.add(pivot);
    if (mode === "controller") {
      hero.group.rotation.x = 0.35;
    }

    // Floating props: crystals, coins and dice orbiting the main object.
    const props: {
      mesh: THREE.Mesh;
      radius: number;
      speed: number;
      phase: number;
      y: number;
      spin: number;
    }[] = [];
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: LIME,
      emissive: 0x3f6212,
      roughness: 0.1,
      metalness: 0.2,
      transmission: 0.35,
      thickness: 0.6,
      flatShading: true,
    });
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xe8b64a,
      metalness: 1,
      roughness: 0.28,
    });
    const diceMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f4f5,
      roughness: 0.3,
      clearcoat: 1,
    });
    const violetMat = new THREE.MeshPhysicalMaterial({
      color: VIOLET,
      emissive: 0x2e1065,
      roughness: 0.15,
      flatShading: true,
    });
    const shapes = [
      () => new THREE.Mesh(new THREE.OctahedronGeometry(0.32), crystalMat),
      () => new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 36), coinMat),
      () => new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.38, 0.38, 3, 0.07), diceMat),
      () => new THREE.Mesh(new THREE.TetrahedronGeometry(0.3), violetMat),
    ];
    const count = window.innerWidth < 640 ? 7 : 11;
    for (let i = 0; i < count; i++) {
      const mesh = shapes[i % shapes.length]();
      props.push({
        mesh,
        radius: 3 + (i % 3) * 0.6,
        speed: 0.12 + (i % 4) * 0.04,
        phase: (i / count) * Math.PI * 2,
        y: ((i * 37) % 7) / 3 - 1.1,
        spin: 0.4 + (i % 5) * 0.2,
      });
      scene.add(mesh);
    }

    // Dust field.
    const dustCount = 420;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 22;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 3;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xc7f27a, size: 0.035, transparent: true, opacity: 0.55 }),
    );
    scene.add(dust);

    const pointer = { x: 0, y: 0 };
    let spin = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    const onClick = () => {
      spin += Math.PI * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("click", onClick);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep the object whole on narrow frames.
      camera.position.z = w / h < 1 ? 12.5 : 9.5;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(el);

    const clock = new THREE.Clock();
    let spun = 0;
    let raf = 0;
    // Drop to 1x resolution when the machine cannot hold a smooth frame rate.
    let slowFrames = 0;
    let last = performance.now();
    let downgraded = false;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const now = performance.now();
      if (!downgraded && now - last > 34 && ++slowFrames > 40) {
        downgraded = true;
        renderer.setPixelRatio(1);
        resize();
      }
      last = now;
      const t = clock.getElapsedTime();
      spun += (spin - spun) * 0.06;
      pivot.rotation.y += (pointer.x * 0.55 + spun - pivot.rotation.y) * 0.06;
      pivot.rotation.x += (pointer.y * 0.3 - pivot.rotation.x) * 0.06;
      hero.group.position.y = Math.sin(t * 1.1) * 0.12;
      if (hero.cage) hero.cage.rotation.y = t * 0.25;
      if (hero.ring) hero.ring.rotation.z = t * 0.4;
      hero.buttons.forEach((b, i) => {
        const m = b.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = 0.4 + Math.max(0, Math.sin(t * 2.4 - i * 0.9)) * 1.6;
      });
      props.forEach((p) => {
        const a = p.phase + t * p.speed;
        p.mesh.position.set(
          Math.cos(a) * p.radius,
          p.y + Math.sin(t + p.phase) * 0.25,
          Math.sin(a) * p.radius * 0.55 - 0.8,
        );
        p.mesh.rotation.x = t * p.spin;
        p.mesh.rotation.y = t * p.spin * 0.7;
      });
      dust.rotation.y = t * 0.015;
      renderer.render(scene, camera);
    };
    if (reduced) {
      renderer.render(scene, camera);
      props.forEach((p) => {
        p.mesh.position.set(
          Math.cos(p.phase) * p.radius,
          p.y,
          Math.sin(p.phase) * p.radius * 0.55 - 0.8,
        );
      });
      renderer.render(scene, camera);
    } else {
      frame();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("click", onClick);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => m.dispose());
        }
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mode]);

  return (
    <div ref={host} className={`arena-scene ${className}`} aria-hidden="true">
      {failed && <img src="/media/hero.jpg" alt="" className="arena-scene__fallback" />}
    </div>
  );
}
