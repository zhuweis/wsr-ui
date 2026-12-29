// WSR UI — Three.js 3D Component Lab (12 Live Interactive Scenes)
// Uses 1 shared Three.js WebGLRenderer + IntersectionObserver for zero context-limit issues.

let THREE = null;
let sharedRenderer = null;
let scenes = [];
let rafId = null;
let initialized = false;
let visObserver = null;
const state = { speed: 1.0, wireframe: false, autoRotate: true };

const SCENE_DEFS = [
  {
    id: 'orbital-knot',
    title: 'Orbital Torus Knot',
    tag: 'Drag · Mint Rim',
    snippet: `const mesh = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.05, 0.32, 128, 20),
  new THREE.MeshStandardMaterial({ color: 0x1a1f28, metalness: 0.72, roughness: 0.22 })
);`,
    build(T, scene) {
      const mat = new T.MeshStandardMaterial({ color: 0x1a1f28, metalness: 0.72, roughness: 0.22 });
      const mesh = new T.Mesh(new T.TorusKnotGeometry(1.05, 0.32, 128, 20), mat);
      scene.add(mesh);
      return {
        meshes: [mat],
        update(t) {
          mesh.rotation.x = t * 0.45;
          mesh.rotation.y = t * 0.65;
        },
      };
    },
  },
  {
    id: 'particle-galaxy',
    title: 'Particle Spiral Field',
    tag: '2,400 Points',
    snippet: `const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.035, color: 0x7ce8d8 })));`,
    build(T, scene) {
      const count = 2400;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = Math.pow(Math.random(), 0.7) * 2.5;
        const arm = (i % 3) * ((Math.PI * 2) / 3);
        const angle = arm + r * 1.9 + (Math.random() - 0.5) * 0.45;
        pos[i * 3] = Math.cos(angle) * r;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 0.35 * (1 - r / 3);
        pos[i * 3 + 2] = Math.sin(angle) * r;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ size: 0.04, color: 0x7ce8d8, transparent: true, opacity: 0.9 }));
      pts.rotation.x = 0.55;
      scene.add(pts);
      return { meshes: [], update(t) { pts.rotation.y = t * 0.32; } };
    },
  },
  {
    id: 'geodesic-morph',
    title: 'Geodesic Wire Sphere',
    tag: 'Icosahedron · Hybrid',
    snippet: `const geo = new THREE.IcosahedronGeometry(1.28, 2);
const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x7ce8d8 }));`,
    build(T, scene) {
      const group = new T.Group();
      const geo = new T.IcosahedronGeometry(1.28, 2);
      const mat = new T.MeshStandardMaterial({ color: 0x141820, metalness: 0.4, roughness: 0.45, flatShading: true });
      const wire = new T.LineSegments(
        new T.WireframeGeometry(geo),
        new T.LineBasicMaterial({ color: 0x7ce8d8, transparent: true, opacity: 0.55 })
      );
      wire.scale.setScalar(1.015);
      group.add(new T.Mesh(geo, mat), wire);
      scene.add(group);
      return {
        meshes: [mat],
        update(t) {
          group.rotation.y = t * 0.45;
          group.rotation.z = Math.sin(t * 0.6) * 0.22;
        },
      };
    },
  },
  {
    id: 'cube-matrix',
    title: 'Kinetic Cube Matrix',
    tag: 'Carbon · 4×4×4',
    snippet: `const geo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
// Scale each cube with Math.sin(t * 2.2 + (x + y + z) * 0.9)`,
    build(T, scene) {
      const group = new T.Group();
      const geo = new T.BoxGeometry(0.28, 0.28, 0.28);
      const mat = new T.MeshStandardMaterial({ color: 0x222733, metalness: 0.5, roughness: 0.3 });
      const cubes = [];
      for (let x = -1.5; x <= 1.5; x++) {
        for (let y = -1.5; y <= 1.5; y++) {
          for (let z = -1.5; z <= 1.5; z++) {
            const c = new T.Mesh(geo, mat);
            c.position.set(x * 0.55, y * 0.55, z * 0.55);
            c.userData = { x, y, z };
            group.add(c);
            cubes.push(c);
          }
        }
      }
      scene.add(group);
      return {
        meshes: [mat],
        update(t) {
          group.rotation.y = t * 0.35;
          group.rotation.x = 0.45;
          for (const c of cubes) {
            const { x, y, z } = c.userData;
            c.scale.setScalar(0.55 + 0.45 * Math.sin(t * 2.2 + (x + y + z) * 0.9));
          }
        },
      };
    },
  },
  {
    id: 'gyro-rings',
    title: 'Gyroscopic Orbital Rings',
    tag: 'WSR Signature',
    snippet: `const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.024, 16, 96), mat);`,
    build(T, scene) {
      const group = new T.Group();
      const m1 = new T.MeshStandardMaterial({ color: 0x7ce8d8, metalness: 0.6, roughness: 0.2 });
      const m2 = new T.MeshStandardMaterial({ color: 0xf2f3f4, metalness: 0.8, roughness: 0.25 });
      const m3 = new T.MeshStandardMaterial({ color: 0xff5a1f, metalness: 0.5, roughness: 0.3 });
      const r1 = new T.Mesh(new T.TorusGeometry(1.55, 0.026, 16, 96), m1);
      const r2 = new T.Mesh(new T.TorusGeometry(1.18, 0.024, 16, 96), m2);
      const r3 = new T.Mesh(new T.TorusGeometry(0.82, 0.022, 16, 96), m3);
      const core = new T.Mesh(new T.OctahedronGeometry(0.32, 0), m2);
      group.add(r1, r2, r3, core);
      scene.add(group);
      return {
        meshes: [m1, m2, m3],
        update(t) {
          r1.rotation.x = t * 0.6;
          r1.rotation.y = t * 0.3;
          r2.rotation.y = -t * 0.8;
          r2.rotation.z = t * 0.4;
          r3.rotation.x = -t * 1.1;
          core.rotation.y = t * 1.2;
        },
      };
    },
  },
  {
    id: 'wave-plane',
    title: 'Dynamic Terrain Mesh',
    tag: 'Vertex Wave',
    snippet: `const geo = new THREE.PlaneGeometry(4.4, 4.4, 24, 24);
// Animate pos.setZ(i, Math.sin(x * 1.4 + t * 1.8) * 0.28);`,
    build(T, scene) {
      const geo = new T.PlaneGeometry(4.4, 4.4, 24, 24);
      const mat = new T.MeshBasicMaterial({ color: 0x7ce8d8, wireframe: true, transparent: true, opacity: 0.78 });
      const mesh = new T.Mesh(geo, mat);
      mesh.rotation.x = -1.05;
      scene.add(mesh);
      const pos = geo.attributes.position;
      return {
        meshes: [],
        update(t) {
          for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            pos.setZ(i, Math.sin(x * 1.4 + t * 1.8) * 0.28 + Math.cos(y * 1.4 + t * 1.4) * 0.28);
          }
          pos.needsUpdate = true;
          mesh.rotation.z = t * 0.12;
        },
      };
    },
  },
  {
    id: 'dna-helix',
    title: 'DNA Double Helix',
    tag: 'Biotech · PrimaLux',
    snippet: `// Twin helical strands with connecting cylinder rungs`,
    build(T, scene) {
      const group = new T.Group();
      const sGeo = new T.SphereGeometry(0.085, 14, 14);
      const rGeo = new T.CylinderGeometry(0.018, 0.018, 1.3, 8);
      const mMint = new T.MeshStandardMaterial({ color: 0x7ce8d8, metalness: 0.4, roughness: 0.25 });
      const mSpark = new T.MeshStandardMaterial({ color: 0xff5a1f, metalness: 0.4, roughness: 0.25 });
      const mBar = new T.MeshStandardMaterial({ color: 0x8a929e, metalness: 0.5, roughness: 0.4 });
      const steps = 18;
      for (let i = 0; i < steps; i++) {
        const y = (i - steps / 2) * 0.22;
        const a = i * 0.48;
        const a1 = new T.Mesh(sGeo, mMint);
        a1.position.set(Math.cos(a) * 0.65, y, Math.sin(a) * 0.65);
        const a2 = new T.Mesh(sGeo, mSpark);
        a2.position.set(-Math.cos(a) * 0.65, y, -Math.sin(a) * 0.65);
        const rung = new T.Mesh(rGeo, mBar);
        rung.position.y = y;
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = -a;
        group.add(a1, a2, rung);
      }
      group.rotation.z = 0.28;
      scene.add(group);
      return { meshes: [mMint, mSpark, mBar], update(t) { group.rotation.y = t * 0.65; } };
    },
  },
  {
    id: 'crystal-cluster',
    title: 'Crystal Constellation',
    tag: 'Faceted · Floating',
    snippet: `const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), new THREE.MeshStandardMaterial({ flatShading: true }));`,
    build(T, scene) {
      const group = new T.Group();
      const mat = new T.MeshStandardMaterial({ color: 0x202632, metalness: 0.78, roughness: 0.16, flatShading: true });
      const accentMat = new T.MeshStandardMaterial({ color: 0x7ce8d8, metalness: 0.5, roughness: 0.2, flatShading: true });
      const items = [];
      for (let i = 0; i < 9; i++) {
        const g = new T.OctahedronGeometry(i === 0 ? 0.68 : 0.22 + (i % 3) * 0.08, 0);
        const m = new T.Mesh(g, i % 4 === 1 ? accentMat : mat);
        if (i > 0) {
          const ang = (i / 8) * Math.PI * 2;
          m.position.set(Math.cos(ang) * 1.45, Math.sin(ang * 2) * 0.55, Math.sin(ang) * 1.45);
        }
        m.userData = { idx: i, baseY: m.position.y };
        group.add(m);
        items.push(m);
      }
      scene.add(group);
      return {
        meshes: [mat, accentMat],
        update(t) {
          group.rotation.y = t * 0.35;
          items.forEach((m) => {
            m.rotation.x = t * (0.4 + m.userData.idx * 0.08);
            m.position.y = m.userData.baseY + Math.sin(t * 1.6 + m.userData.idx) * 0.14;
          });
        },
      };
    },
  },
  {
    id: 'nested-tori',
    title: 'Dual Wireframe Torus',
    tag: 'Architectural · Mesh',
    snippet: `const outer = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.32, 16, 48), new THREE.MeshBasicMaterial({ wireframe: true }));`,
    build(T, scene) {
      const group = new T.Group();
      const m1 = new T.MeshBasicMaterial({ color: 0x7ce8d8, wireframe: true, transparent: true, opacity: 0.72 });
      const m2 = new T.MeshBasicMaterial({ color: 0xff5a1f, wireframe: true, transparent: true, opacity: 0.6 });
      const t1 = new T.Mesh(new T.TorusGeometry(1.25, 0.34, 14, 42), m1);
      const t2 = new T.Mesh(new T.TorusGeometry(0.65, 0.18, 12, 32), m2);
      group.add(t1, t2);
      scene.add(group);
      return {
        meshes: [],
        update(t) {
          t1.rotation.x = t * 0.5;
          t1.rotation.y = t * 0.35;
          t2.rotation.x = -t * 0.85;
          t2.rotation.z = t * 0.6;
        },
      };
    },
  },
  {
    id: 'pendulum-wave',
    title: 'Harmonic Pendulum Wave',
    tag: '12 Phase Spheres',
    snippet: `// 12 phase-shifted spheres oscillating on a harmonic curve`,
    build(T, scene) {
      const group = new T.Group();
      const geo = new T.SphereGeometry(0.14, 18, 18);
      const m1 = new T.MeshStandardMaterial({ color: 0x7ce8d8, metalness: 0.5, roughness: 0.2 });
      const m2 = new T.MeshStandardMaterial({ color: 0xf2f3f4, metalness: 0.7, roughness: 0.2 });
      const spheres = [];
      for (let i = 0; i < 12; i++) {
        const s = new T.Mesh(geo, i % 3 === 0 ? m1 : m2);
        s.position.x = (i - 5.5) * 0.34;
        s.userData = { i };
        group.add(s);
        spheres.push(s);
      }
      scene.add(group);
      return {
        meshes: [m1, m2],
        update(t) {
          spheres.forEach((s) => {
            const freq = 1.4 + s.userData.i * 0.14;
            s.position.y = Math.sin(t * freq) * 0.95;
            s.position.z = Math.cos(t * freq) * 0.55;
          });
        },
      };
    },
  },
  {
    id: 'mobius-ribbon',
    title: 'Parametric Möbius Strip',
    tag: 'Topology · Metal',
    snippet: `// Parametric Möbius ribbon built via BufferGeometry`,
    build(T, scene) {
      const segU = 72, segV = 10;
      const positions = [];
      const indices = [];
      for (let i = 0; i <= segU; i++) {
        const u = (i / segU) * Math.PI * 2;
        for (let j = 0; j <= segV; j++) {
          const v = (j / segV - 0.5) * 0.85;
          const x = (1.3 + v * Math.cos(u / 2)) * Math.cos(u);
          const y = (1.3 + v * Math.cos(u / 2)) * Math.sin(u);
          const z = v * Math.sin(u / 2);
          positions.push(x, y, z);
        }
      }
      for (let i = 0; i < segU; i++) {
        for (let j = 0; j < segV; j++) {
          const a = i * (segV + 1) + j;
          const b = (i + 1) * (segV + 1) + j;
          const c = (i + 1) * (segV + 1) + (j + 1);
          const d = i * (segV + 1) + (j + 1);
          indices.push(a, b, d, b, c, d);
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mat = new T.MeshStandardMaterial({ color: 0x222936, metalness: 0.72, roughness: 0.22, side: T.DoubleSide });
      const mesh = new T.Mesh(geo, mat);
      scene.add(mesh);
      return {
        meshes: [mat],
        update(t) {
          mesh.rotation.x = t * 0.55;
          mesh.rotation.y = t * 0.4;
        },
      };
    },
  },
  {
    id: 'starfield-warp',
    title: 'Starfield Warp Cloud',
    tag: '1,800 Stars · Z-Flow',
    snippet: `// 1,800 particles streaming along +Z camera axis`,
    build(T, scene) {
      const count = 1800;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 9;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
        pos[i * 3 + 2] = Math.random() * 12 - 8;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ size: 0.045, color: 0xf2f3f4, transparent: true, opacity: 0.85 }));
      scene.add(pts);
      return {
        meshes: [],
        update(t) {
          const arr = geo.attributes.position.array;
          for (let i = 0; i < count; i++) {
            arr[i * 3 + 2] += 0.06 * state.speed;
            if (arr[i * 3 + 2] > 4) arr[i * 3 + 2] = -8;
          }
          geo.attributes.position.needsUpdate = true;
          pts.rotation.z = t * 0.08;
        },
      };
    },
  },
];

export async function initThreeLab(container, onCopy) {
  if (initialized) return;
  initialized = true;
  container.innerHTML = `<div style="grid-column:1/-1;padding:32px;text-align:center;font-family:var(--wsr-font-mono);font-size:12px;color:var(--wsr-fg-muted);">Loading Three.js engine...</div>`;

  THREE = await import('./vendor/three.module.js');
  sharedRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  sharedRenderer.setSize(480, 300, false);

  visObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const s = scenes.find((x) => x.canvas === e.target);
        if (s) s.visible = e.isIntersecting;
      });
    },
    { rootMargin: '120px' }
  );

  container.innerHTML = '';

  for (const def of SCENE_DEFS) {
    const card = document.createElement('div');
    card.className = 'specimen';
    card.innerHTML = `
      <div class="specimen-bar">
        <span class="specimen-title">${def.title} <span class="source-tag">${def.tag}</span></span>
        <button class="copy-btn" type="button">Copy Code</button>
      </div>
      <div class="canvas-stage three-stage"><canvas width="480" height="300"></canvas></div>
    `;
    const canvas = card.querySelector('canvas');
    const ctx2d = canvas.getContext('2d');
    card.querySelector('.copy-btn').addEventListener('click', () => onCopy(def.snippet, `${def.id}.js`));
    container.appendChild(card);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 480 / 300, 0.1, 100);
    camera.position.set(0, 0.2, 4.4);

    const amb = new THREE.AmbientLight(0xffffff, 0.58);
    const key = new THREE.DirectionalLight(0x7ce8d8, 2.2);
    key.position.set(3, 4, 4);
    const rim = new THREE.DirectionalLight(0xff5a1f, 1.5);
    rim.position.set(-4, -2, -2);
    scene.add(amb, key, rim);

    const root = new THREE.Group();
    scene.add(root);
    const built = def.build(THREE, root);

    let dragging = false;
    let px = 0, py = 0;
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      px = e.clientX;
      py = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      root.rotation.y += (e.clientX - px) * 0.01;
      root.rotation.x += (e.clientY - py) * 0.01;
      px = e.clientX;
      py = e.clientY;
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });

    visObserver.observe(canvas);
    scenes.push({ canvas, ctx2d, scene, camera, built, visible: true });
  }
}

export function setThreeParams({ speed, wireframe, autoRotate }) {
  if (speed !== undefined) state.speed = speed;
  if (autoRotate !== undefined) state.autoRotate = autoRotate;
  if (wireframe !== undefined) {
    state.wireframe = wireframe;
    for (const s of scenes) {
      for (const m of s.built.meshes) m.wireframe = wireframe;
    }
  }
}

export function startThree() {
  if (rafId || !scenes.length || !sharedRenderer) return;
  let last = performance.now();
  let t = 0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (state.autoRotate) t += dt * state.speed;

    for (const s of scenes) {
      if (!s.visible) continue;
      if (state.autoRotate) s.built.update(t);
      sharedRenderer.render(s.scene, s.camera);
      s.ctx2d.clearRect(0, 0, s.canvas.width, s.canvas.height);
      s.ctx2d.drawImage(sharedRenderer.domElement, 0, 0, s.canvas.width, s.canvas.height);
    }
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);
}

export function stopThree() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}
