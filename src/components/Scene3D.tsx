"use client";

/**
 * Fixed WebGL world behind the page: one continuous shaft of eight
 * chapter "stations" (gear machine, blueprint, knot halo, journey path,
 * contribution voxels, education slabs, store shelf, contact signal).
 * Scrolling flies the camera down the shaft; chapters are read from
 * `[data-chapter]` sections so the world stays in sync with the DOM.
 * Pure decoration — if WebGL/three fails the CSS gradient shows through.
 * `paused` (nav toggle) and `prefers-reduced-motion` freeze the clock.
 */
import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";

type ThreeModule = typeof ThreeNS;

const STATION_GAP = 9;

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Station = { group: ThreeNS.Group; update: (t: number) => void };

function buildStations(THREE: ThreeModule): Station[] {
  const matLime = () =>
    new THREE.MeshStandardMaterial({
      color: 0xc6f52e, emissive: 0x6f9a00, emissiveIntensity: 0.55,
      metalness: 0.35, roughness: 0.35, transparent: true,
    });
  const matSteel = () =>
    new THREE.MeshStandardMaterial({ color: 0x707a87, metalness: 0.6, roughness: 0.38, emissive: 0x11161f, emissiveIntensity: 0.8, transparent: true });
  const matDark = () =>
    new THREE.MeshStandardMaterial({ color: 0x565e68, metalness: 0.4, roughness: 0.5, transparent: true });
  const matGraphite = () =>
    new THREE.MeshStandardMaterial({ color: 0x8a93a1, metalness: 0.4, roughness: 0.45, transparent: true });
  const matGhost = () =>
    new THREE.MeshStandardMaterial({
      color: 0xc6f52e, emissive: 0xc6f52e, emissiveIntensity: 0.25,
      transparent: true, opacity: 0.35, metalness: 0.2, roughness: 0.5,
    });

  function gearGeometry(radius: number, teeth: number, depth: number) {
    const shape = new THREE.Shape();
    const root = radius * 0.8;
    const step = (Math.PI * 2) / teeth;
    let first = true;
    for (let i = 0; i < teeth; i++) {
      const a = i * step;
      const ring: Array<[number, number]> = [
        [root, a], [radius, a + step * 0.26], [radius, a + step * 0.5], [root, a + step * 0.76],
      ];
      for (const [r, ang] of ring) {
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (first) { shape.moveTo(x, y); first = false; } else shape.lineTo(x, y);
      }
    }
    shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, radius * 0.3, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 24,
    });
    geo.translate(0, 0, -depth / 2);
    return geo;
  }

  function makeGear(radius: number, teeth: number, depth: number, mat: ThreeNS.Material) {
    const g = new THREE.Group();
    const wheel = new THREE.Mesh(gearGeometry(radius, teeth, depth), mat);
    g.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.3, radius * 0.3, depth * 1.9, 20), mat);
    hub.rotation.x = Math.PI / 2;
    g.add(hub);
    g.userData.wheel = wheel;
    return g;
  }

  function makeLabel(text: string, worldW: number, color = "#c6f52e") {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 128;
    const ctx = c.getContext("2d");
    if (!ctx) return new THREE.Sprite();
    ctx.font = '700 62px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.8)";
    ctx.shadowBlur = 8;
    ctx.fillStyle = color;
    ctx.fillText(text, 512, 68);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    spr.scale.set(worldW, worldW * (128 / 1024), 1);
    return spr;
  }

  function edges(mesh: ThreeNS.Mesh, color = 0xc6f52e, opacity = 0.7) {
    const lines = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
    );
    mesh.add(lines);
    return mesh;
  }

  // 0 — hero gear machine
  function heroMachine(): Station {
    const group = new THREE.Group();
    const main = makeGear(2.4, 18, 0.45, matSteel());
    const second = makeGear(1.25, 12, 0.4, matLime());
    second.position.set(2.7, -2.0, -0.35);
    const third = makeGear(0.7, 10, 0.34, matGraphite());
    third.position.set(-2.3, 1.65, -0.55);
    group.add(main, second, third);
    const orbit = new THREE.Group();
    orbit.rotation.set(1.0, 0.25, 0);
    orbit.add(new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.04, 10, 100), matLime()));
    for (let i = 0; i < 8; i++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 6), i % 2 ? matSteel() : matDark());
      const a = (i / 8) * Math.PI * 2;
      bolt.position.set(Math.cos(a) * 3.0, Math.sin(a) * 3.0, 0);
      bolt.rotation.x = Math.PI / 2;
      orbit.add(bolt);
    }
    group.add(orbit);
    const rand = mulberry32(7);
    const cubes: ThreeNS.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const s = 0.16 + rand() * 0.2;
      const cube = edges(new THREE.Mesh(new THREE.BoxGeometry(s, s, s), matGhost()), 0xf4f4f0, 0.5);
      cube.position.set(-3.4 + rand() * 6.8, -2.4 + rand() * 4.8, -1 + rand() * 1.6);
      cube.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      cube.userData = { baseY: cube.position.y, phase: rand() * 6.28, spin: 0.3 + rand() * 0.7 };
      cubes.push(cube);
      group.add(cube);
    }
    return {
      group,
      update(t) {
        main.userData.wheel.rotation.z = t * 0.22;
        second.userData.wheel.rotation.z = -t * 0.42 + 0.4;
        third.userData.wheel.rotation.z = -t * 0.6;
        orbit.rotation.z = t * 0.1;
        orbit.rotation.x = 1.0 + Math.sin(t * 0.24) * 0.18;
        for (const c of cubes) {
          c.position.y = c.userData.baseY + Math.sin(t * 0.9 + c.userData.phase) * 0.14;
          c.rotation.x += 0.004 * c.userData.spin;
          c.rotation.y += 0.003 * c.userData.spin;
        }
      },
    };
  }

  // 1 — blueprint / about: wireframe cubes + measuring ring
  function blueprint(): Station {
    const group = new THREE.Group();
    const frames: ThreeNS.Group[] = [];
    const specs = [
      { size: [2.3, 2.3, 0.08], pos: [0, 0.2, 0], speed: 0.22, mat: matSteel },
      { size: [1.6, 1.6, 0.08], pos: [0.7, -0.3, 0.7], speed: -0.3, mat: matLime },
      { size: [1.0, 1.0, 0.08], pos: [-0.8, 0.7, 1.1], speed: 0.42, mat: matGraphite },
    ] as const;
    for (const sp of specs) {
      const geo = new THREE.BoxGeometry(sp.size[0], sp.size[1], sp.size[2]);
      const holder = new THREE.Group();
      holder.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        color: 0xc6f52e, transparent: true, opacity: 0.08, depthWrite: false,
      })));
      holder.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0xa1a1a1, transparent: true, opacity: 0.9 })));
      holder.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
      holder.rotation.set(0.4, 0.6, 0);
      holder.userData.speed = sp.speed;
      frames.push(holder);
      group.add(holder);
    }
    const measure = new THREE.Group();
    measure.add(new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.025, 8, 80), matLime()));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.035, i % 6 === 0 ? 0.24 : 0.12, 0.035), matSteel());
      tick.position.set(Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0);
      tick.rotation.z = a + Math.PI / 2;
      measure.add(tick);
    }
    measure.position.z = -0.9;
    group.add(measure);
    const label = makeLabel("DESIGN · MEASURE · BUILD", 3.0, "#f4f4f0");
    label.position.set(0, -1.9, 0);
    group.add(label);
    return {
      group,
      update(t) {
        for (const f of frames) f.rotation.y = t * f.userData.speed;
        measure.rotation.z = t * 0.12;
        measure.rotation.x = Math.sin(t * 0.2) * 0.25;
      },
    };
  }

  // 2 — gallery halo: knot + rings
  function halo(): Station {
    const group = new THREE.Group();
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.35, 0.38, 100, 14), matSteel());
    group.add(knot);
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.035, 10, 100), matLime());
    ringA.rotation.x = 1.15;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.025, 10, 100), matGraphite());
    ringB.rotation.set(0.5, 0.4, 0);
    group.add(ringA, ringB);
    const label = makeLabel("LIFE IN FRAMES", 2.6);
    label.position.set(0, -2.2, 0);
    group.add(label);
    return {
      group,
      update(t) {
        knot.rotation.x = t * 0.16;
        knot.rotation.y = t * 0.22;
        ringA.rotation.z = t * 0.1;
        ringB.rotation.z = -t * 0.07;
      },
    };
  }

  // 3 — journey path
  function journeyPath(): Station {
    const group = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.3, 0),
      new THREE.Vector3(1.25, 1.15, -0.4),
      new THREE.Vector3(-1.15, 0, -0.2),
      new THREE.Vector3(1.05, -1.15, -0.5),
      new THREE.Vector3(0, -2.3, 0),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.035, 8), matLime()));
    const stops: Array<[number, string]> = [
      [0.04, "2020 · CS STUDENT"], [0.5, "2025 · WEB DEV"], [0.96, "2026 · STORE OWNER"],
    ];
    const collars: ThreeNS.Mesh[] = [];
    for (const [tt, text] of stops) {
      const node = new THREE.Group();
      node.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), matSteel()));
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 10, 40), matLime());
      collar.rotation.x = Math.PI / 2.4;
      node.add(collar);
      collars.push(collar);
      const spr = makeLabel(text, 1.7, "#f4f4f0");
      spr.position.set(0, 0.62, 0);
      node.add(spr);
      node.position.copy(curve.getPointAt(tt));
      group.add(node);
    }
    const courier = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), matLime());
    group.add(courier);
    return {
      group,
      update(t) {
        collars.forEach((c, i) => { c.rotation.z = t * (0.5 + i * 0.17); });
        courier.position.copy(curve.getPointAt((t * 0.045) % 1));
        group.rotation.y = Math.sin(t * 0.15) * 0.35;
      },
    };
  }

  // 4 — github voxel skyline
  function voxels(): Station {
    const group = new THREE.Group();
    const rand = mulberry32(42);
    const cols = 26, rows = 6, spacing = 0.335;
    const geo = new THREE.BoxGeometry(0.27, 1, 0.27);
    geo.translate(0, 0.5, 0);
    const inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({
      metalness: 0.35, roughness: 0.45, transparent: true,
    }), cols * rows);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const cEmpty = new THREE.Color(0x262626);
    const cLow = new THREE.Color(0x4a6b12);
    const cHi = new THREE.Color(0xc6f52e);
    const col = new THREE.Color();
    let idx = 0;
    for (let cx = 0; cx < cols; cx++) {
      for (let rz = 0; rz < rows; rz++) {
        const r = rand();
        const wave = 0.35 + 0.3 * Math.sin(cx * 0.55 + rz * 0.8);
        const hgt = 0.1 + Math.pow(r, 2.4) * 1.45 * wave + (rand() > 0.94 ? 0.85 : 0);
        pos.set((cx - cols / 2) * spacing, 0, (rz - rows / 2) * spacing);
        scl.set(1, hgt, 1);
        m4.compose(pos, q, scl);
        inst.setMatrixAt(idx, m4);
        col.copy(cEmpty).lerp(r > 0.5 ? cHi : cLow, Math.min(1, hgt / 1.3));
        inst.setColorAt(idx, col);
        idx++;
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    group.add(inst);
    const base = new THREE.Mesh(new THREE.BoxGeometry(cols * spacing + 0.5, 0.16, rows * spacing + 0.5), matDark());
    base.position.y = -0.08;
    group.add(base);
    const label = makeLabel("CONTRIBUTIONS — 52 WEEKS", 3.2, "#f4f4f0");
    label.position.set(0, 2.1, 0);
    group.add(label);
    group.scale.setScalar(0.62);
    group.rotation.set(0.5, -0.55, 0);
    return {
      group,
      update(t) {
        group.rotation.y = -0.55 + Math.sin(t * 0.18) * 0.22;
        group.position.y = Math.sin(t * 0.5) * 0.08;
      },
    };
  }

  // 5 — education slabs
  function slabs(): Station {
    const group = new THREE.Group();
    const defs = [
      { y: -0.55, rot: -0.22, mat: matDark, w: 2.7 },
      { y: 0, rot: 0.14, mat: matSteel, w: 2.45 },
      { y: 0.55, rot: -0.08, mat: matLime, w: 2.2 },
    ];
    for (const d of defs) {
      const slab = edges(new THREE.Mesh(new THREE.BoxGeometry(d.w, 0.5, 1.85), d.mat()), 0xf4f4f0, 0.45);
      slab.position.y = d.y;
      slab.rotation.y = d.rot;
      group.add(slab);
    }
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 10, 50), matLime());
    cap.rotation.x = Math.PI / 2;
    cap.position.y = 1.55;
    group.add(cap);
    const sparks: ThreeNS.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), matLime());
      s.userData.phase = i / 3;
      sparks.push(s);
      group.add(s);
    }
    const label = makeLabel("B.SC · COMPUTER SCIENCE", 2.8, "#f4f4f0");
    label.position.set(0, -1.5, 0);
    group.add(label);
    return {
      group,
      update(t) {
        cap.rotation.z = t * 0.2;
        cap.position.y = 1.55 + Math.sin(t * 0.9) * 0.07;
        for (const s of sparks) {
          const u = (t * 0.16 + s.userData.phase) % 1;
          s.position.set(Math.sin(u * 9) * 0.12, 0.85 + u * 2.2, Math.cos(u * 7) * 0.12);
          s.scale.setScalar(1 - u * 0.5);
        }
        group.rotation.y = Math.sin(t * 0.14) * 0.3;
      },
    };
  }

  // 6 — store shelf + gears + wrench
  function shelf(): Station {
    const group = new THREE.Group();
    const rand = mulberry32(23);
    const shelfGroup = new THREE.Group();
    const mats = [matDark, matGraphite, matSteel, matLime];
    for (let level = 0; level < 3; level++) {
      const y = -1.05 + level * 1.05;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 1.05), matDark());
      plank.position.y = y;
      shelfGroup.add(plank);
      let x = -1.55;
      while (x < 1.45) {
        if (rand() > 0.25) {
          const h = 0.42 + rand() * 0.3;
          const can = rand() > 0.45
            ? new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, h, 18), mats[(rand() * 4) | 0]())
            : new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.34), mats[(rand() * 4) | 0]());
          can.position.set(x, y + 0.07 + h / 2, (rand() - 0.5) * 0.4);
          can.rotation.y = rand() * 0.6;
          shelfGroup.add(can);
          x += 0.42 + rand() * 0.2;
        } else x += 0.3;
      }
    }
    shelfGroup.position.set(-1.15, 0, 0);
    shelfGroup.rotation.y = 0.28;
    group.add(shelfGroup);
    const gear = makeGear(1.05, 14, 0.36, matLime());
    gear.position.set(2.15, 0.75, -0.3);
    const gear2 = makeGear(0.62, 10, 0.3, matSteel());
    gear2.position.set(3.25, -0.35, -0.45);
    group.add(gear, gear2);
    const wrench = new THREE.Group();
    wrench.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.2, 0.11), matSteel()));
    const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 10, 26, 4.4), matSteel());
    jaw.position.x = 0.98; jaw.rotation.z = 0.7;
    const jaw2 = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.08, 10, 22, 4.4), matSteel());
    jaw2.position.x = -0.92; jaw2.rotation.z = -2.2;
    wrench.add(jaw, jaw2);
    wrench.position.set(0.4, -1.85, 0.9);
    wrench.rotation.set(0.25, 0.3, -0.5);
    group.add(wrench);
    const label = makeLabel("SHAHIN MACHINERY", 2.9);
    label.position.set(0, 2.2, 0);
    group.add(label);
    return {
      group,
      update(t) {
        gear.userData.wheel.rotation.z = t * 0.3;
        gear2.userData.wheel.rotation.z = -t * 0.52 + 0.3;
        wrench.position.y = -1.85 + Math.sin(t * 0.8) * 0.1;
        wrench.rotation.z = -0.5 + Math.sin(t * 0.5) * 0.08;
        shelfGroup.rotation.y = 0.28 + Math.sin(t * 0.12) * 0.1;
      },
    };
  }

  // 7 — contact signal
  function signal(): Station {
    const group = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 20), matLime());
    group.add(core);
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.78, 1)),
      new THREE.LineBasicMaterial({ color: 0xf4f4f0, transparent: true, opacity: 0.85 }),
    );
    group.add(wire);
    const rings: ThreeNS.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 80),
        new THREE.MeshBasicMaterial({ color: 0xc6f52e, transparent: true, opacity: 0.5, depthWrite: false }));
      ring.rotation.x = Math.PI / 2.6;
      ring.userData.phase = i / 3;
      rings.push(ring);
      group.add(ring);
    }
    const orbit = new THREE.Group();
    orbit.rotation.x = 1.05;
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), i % 2 ? matSteel() : matDark());
      const a = (i / 6) * Math.PI * 2;
      c.position.set(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9);
      c.rotation.set(i, i * 0.7, 0);
      orbit.add(c);
    }
    group.add(orbit);
    const label = makeLabel("GET IN TOUCH", 2.6);
    label.position.set(0, -1.7, 0);
    group.add(label);
    return {
      group,
      update(t) {
        core.scale.setScalar(1 + Math.sin(t * 2) * 0.12);
        wire.rotation.y = t * 0.25;
        wire.rotation.x = t * 0.1;
        orbit.rotation.y = t * 0.4;
        for (const r of rings) {
          const u = (t * 0.22 + r.userData.phase) % 1;
          r.scale.setScalar(0.7 + u * 2.1);
          (r.material as ThreeNS.MeshBasicMaterial).opacity = (1 - u) * 0.55;
        }
      },
    };
  }

  return [heroMachine(), blueprint(), halo(), journeyPath(), voxels(), slabs(), shelf(), signal()];
}

export function Scene3D({ paused = false }: { paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup: (() => void) | null = null;
    let cleanupScene: (() => void) | null = null;

    (async () => {
      let THREE: ThreeModule;
      try {
        THREE = await import("three");
      } catch {
        return; // gradient fallback remains
      }
      if (disposed || !canvasRef.current) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const finePointer = window.matchMedia("(pointer: fine)").matches;
      const lite =
        (window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 560) ||
        ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4 ||
        navigator.hardwareConcurrency <= 4;

      let renderer: ThreeNS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas, antialias: !lite, alpha: true, powerPreference: lite ? "low-power" : "high-performance",
        });
      } catch {
        return;
      }
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.15 : 2));

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x0a0a0a, 9, 26);
      const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(5, 8, 7);
      scene.add(key);
      const rim = new THREE.PointLight(0xc6f52e, 60, 40, 1.8);
      rim.position.set(-7, 3, 4);
      scene.add(rim);

      const stations = buildStations(THREE);
      const stationX = stations.map((_, i) => (i === 0 ? 3.4 : i % 2 ? -3.1 : 3.1));
      const stationY = stations.map((_, i) => (i % 2 ? 0.35 : -0.25));
      const matsByStation: ThreeNS.Material[][] = stations.map((st) => {
        const mats: ThreeNS.Material[] = [];
        st.group.traverse((o) => {
          const m = (o as ThreeNS.Mesh).material as ThreeNS.Material | ThreeNS.Material[] | undefined;
          if (Array.isArray(m)) mats.push(...m);
          else if (m) mats.push(m);
        });
        mats.forEach((m) => { m.transparent = true; });
        return mats;
      });
      stations.forEach((st, i) => {
        if (i === 0) st.group.scale.setScalar(0.55);
        st.group.position.set(stationX[i], stationY[i], -i * STATION_GAP);
        scene.add(st.group);
      });

      // Dust between stations
      const dustCount = lite ? 180 : 650;
      const dustPos = new Float32Array(dustCount * 3);
      const rand = mulberry32(99);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (rand() - 0.5) * 16;
        dustPos[i * 3 + 1] = (rand() - 0.5) * 10;
        dustPos[i * 3 + 2] = 4 - rand() * (stations.length * STATION_GAP + 8);
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
        color: 0xc6f52e, size: 0.045, transparent: true, opacity: 0.55, depthWrite: false,
      }));
      scene.add(dust);

      const chapterEls = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"))
        .sort((a, b) => Number(a.dataset.chapter) - Number(b.dataset.chapter));
      // `data-chapter` is the station index in the 3D shaft, so sections may
      // skip stations (e.g. hero=0, journey=3, store=6, contact=7).
      const chapterValues = chapterEls.map((el) => Number(el.dataset.chapter));
      let centers: number[] = [];
      const measure = () => {
        const vh = window.innerHeight;
        centers = chapterEls.map((el) => {
          const top = el.getBoundingClientRect().top + window.scrollY;
          return Math.max(0, top + el.offsetHeight / 2 - vh / 2);
        });
      };
      const chapterAt = (y: number) => {
        if (centers.length === 0) return 0;
        if (y <= centers[0]) return chapterValues[0] ?? 0;
        for (let i = 1; i < centers.length; i++) {
          if (y <= centers[i]) {
            const span = Math.max(centers[i] - centers[i - 1], 1);
            const from = chapterValues[i - 1] ?? i - 1;
            const to = chapterValues[i] ?? i;
            return from + ((y - centers[i - 1]) / span) * (to - from);
          }
        }
        return chapterValues[chapterValues.length - 1] ?? centers.length - 1;
      };

      let mouseX = 0, mouseY = 0, smx = 0, smy = 0;
      const onMouse = (e: MouseEvent) => {
        if (!finePointer) return;
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = (e.clientY / window.innerHeight) * 2 - 1;
      };

      const resize = () => {
        const w = window.innerWidth, h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        measure();
      };
      resize();

      let raf = 0;
      let last = performance.now();
      let clock = 0;
      let smoothChapter = 0;
      let lastFrameDrawn = -999;

      const render = (t: number) => {
        const target = chapterAt(window.scrollY || 0);
        smoothChapter += (target - smoothChapter) * (reduced || pausedRef.current ? 1 : 0.08);
        const f = smoothChapter;
        const i0 = Math.max(0, Math.min(stations.length - 1, Math.floor(f)));
        const i1 = Math.min(stations.length - 1, i0 + 1);
        const frac = f - i0;
        smx += (mouseX - smx) * 0.05;
        smy += (mouseY - smy) * 0.05;
        const par = finePointer && !reduced ? 1 : 0;
        const sx = THREE.MathUtils.lerp(stationX[i0], stationX[i1], frac);
        const sy = THREE.MathUtils.lerp(stationY[i0], stationY[i1], frac);
        const sideScale = window.innerWidth < 768 ? 0.55 : 1;
        camera.position.set(
          sx * sideScale * 0.45 + smx * 0.7 * par,
          sy + 0.55 - smy * 0.4 * par,
          -f * STATION_GAP + 8.6,
        );
        camera.lookAt(sx * sideScale, sy, -f * STATION_GAP);
        dust.position.y = Math.sin(t * 0.1) * 0.15;
        stations.forEach((st, i) => {
          const dist = Math.abs(f - i);
          st.group.visible = dist < 1.7;
          if (!st.group.visible) return;
          const opacity = THREE.MathUtils.clamp(1.55 - dist, 0, 1) * (i === 0 ? 0.45 : 0.9);
          for (const m of matsByStation[i]) {
            const std = m as ThreeNS.MeshStandardMaterial;
            if (typeof std.opacity === "number") {
              const base = (m.userData.baseOpacity as number | undefined) ?? m.opacity;
              m.userData.baseOpacity = base;
              m.opacity = Math.min(base, opacity) * (m === (matsByStation[i][0]) ? 1 : 1);
              if (base < 1) m.opacity = base * opacity;
              else m.opacity = opacity;
            }
          }
          st.update(t);
        });
        renderer.render(scene, camera);
      };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (document.hidden) { last = now; return; }
        if (lite && now - lastFrameDrawn < 33) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        lastFrameDrawn = now;
        if (!pausedRef.current && !reduced) clock += dt;
        render(clock);
      };

      if (reduced) {
        render(0);
        const onScroll = () => render(0);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        cleanup = () => {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
        };
      } else {
        raf = requestAnimationFrame(frame);
        window.addEventListener("mousemove", onMouse, { passive: true });
        window.addEventListener("resize", resize);
        cleanup = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener("mousemove", onMouse);
          window.removeEventListener("resize", resize);
        };
      }

      cleanupScene = () => {
        scene.traverse((o) => {
          const mesh = o as ThreeNS.Mesh & ThreeNS.Points;
          mesh.geometry?.dispose?.();
          const m = mesh.material as ThreeNS.Material | ThreeNS.Material[] | undefined;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m?.dispose?.();
        });
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
      cleanupScene?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      tabIndex={-1}
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
