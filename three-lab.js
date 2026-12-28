// WSR UI — Three.js 3D Component Lab (6 Live Interactive Scenes)
// Dynamically imports self-hosted ./vendor/three.module.js when opened.

let THREE = null;
let scenes = [];
let rafId = null;
let initialized = false;
const state = { speed: 1.0, wireframe: false, autoRotate: true };

const SCENE_DEFS = [
  {
    id: 'orbital-knot',
    title: 'Orbital Torus Knot',
    tag: 'Drag · Mint Rim',
    snippet: `const geo = new THREE.TorusKnotGeometry(1.1, 0.34, 140, 24);
const mat = new THREE.MeshStandardMaterial({ color: 0x151820, metalness: 0.7, roughness: 0.22 });
scene.add(new THREE.Mesh(geo, mat));`,
    build(T, scene) {
      const geo = new T.TorusKnotGeometry(1.05, 0.32, 128, 20);
      const mat = new T.MeshStandardMaterial({ color: 0x1a1f28, metalness: 0.72, roughness: 0.22 });
      const mesh = new T.Mesh(geo, mat);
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
const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.035, color: 0x7ce8d8 }));`,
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
      const mat = new T.PointsMaterial({ size: 0.035, color: 0x7ce8d8, transparent: true, opacity: 0.9 });
      const pts = new T.Points(geo, mat);
      pts.rotation.x = 0.55;
      scene.add(pts);
      return {
        meshes: [],
        update(t) {
          pts.rotation.y = t * 0.32;
        },
      };
    },
  },
  {
    id: 'geodesic-morph',
    title: 'Geodesic Wire Sphere',
    tag: 'Icosahedron · Hybrid',
    snippet: `const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 2), new THREE.MeshStandardMaterial({ flatShading: true }));
const wire = new THREE.LineSegments(new THREE.WireframeGeometry(core.geometry), new THREE.LineBasicMaterial({ color: 0x7ce8d8 }));`,
    build(T, scene) {
      const group = new T.Group();
      const geo = new T.IcosahedronGeometry(1.28, 2);
      const mat = new T.MeshStandardMaterial({ color: 0x141820, metalness: 0.4, roughness: 0.45, flatShading: true });
      const core = new T.Mesh(geo, mat);
      const wire = new T.LineSegments(
        new T.WireframeGeometry(geo),
        new T.LineBasicMaterial({ color: 0x7ce8d8, transparent: true, opacity: 0.55 })
      );
      wire.scale.setScalar(1.015);
      group.add(core, wire);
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
    snippet: `const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), mat, 64);`,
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
            const s = 0.55 + 0.45 * Math.sin(t * 2.2 + (x + y + z) * 0.9);
            c.scale.setScalar(s);
          }
        },
      };
    },
  },
  {
    id: 'gyro-rings',
    title: 'Gyroscopic Orbital Rings',
    tag: 'WSR Signature',
    snippet: `const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.025, 16, 100), new THREE.MeshStandardMaterial({ color: 0x7ce8d8 }));`,
    build(T, scene) {
      const group = new T.Group();
      const m1 = new T.MeshStandardMaterial({ color: 0x7ce8d8, metalness: 0.6, roughness: 0.2 });
      const m2 = new T.MeshStandardMaterial({ color: 0xf2f3f4, metalness: 0.8, roughness: 0.25 });
      const m3 = new T.MeshStandardMaterial({ color: 0xff5a1f, metalness: 0.5, roughness: 0.3 });
      const r1 = new T.Mesh(new T.TorusGeometry(1.55, 0.024, 16, 96), m1);
      const r2 = new T.Mesh(new T.TorusGeometry(1.18, 0.022, 16, 96), m2);
      const r3 = new T.Mesh(new T.TorusGeometry(0.82, 0.02, 16, 96), m3);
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
    snippet: `const plane = new THREE.PlaneGeometry(4.4, 4.4, 28, 28);
// Displace Z in animation loop: pos.setZ(i, Math.sin(x * 1.5 + t) * 0.35);`,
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
];

export async function initThreeLab(container, onCopy) {
  if (initialized) return;
  initialized = true;
  container.innerHTML = `<div style="grid-column:1/-1;padding:32px;text-align:center;font-family:var(--wsr-font-mono);font-size:12px;color:var(--wsr-fg-muted);">Loading Three.js engine...</div>`;

  THREE = await import('./vendor/three.module.js');
  container.innerHTML = '';

  for (const def of SCENE_DEFS) {
    const card = document.createElement('div');
    card.className = 'specimen';
    card.innerHTML = `
      <div class="specimen-bar">
        <span class="specimen-title">${def.title} <span class="source-tag">${def.tag}</span></span>
        <button class="copy-btn" type="button">Copy Code</button>
      </div>
      <div class="canvas-stage three-stage"><canvas></canvas></div>
    `;
    const canvas = card.querySelector('canvas');
    card.querySelector('.copy-btn').addEventListener('click', () => onCopy(def.snippet, `${def.id}.js`));
    container.appendChild(card);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.1, 100);
    camera.position.set(0, 0.2, 4.4);

    // WSR Signature Lighting: Mint Key + Vermilion Rim + Soft Fill
    const amb = new THREE.AmbientLight(0xffffff, 0.55);
    const key = new THREE.DirectionalLight(0x7ce8d8, 2.2);
    key.position.set(3, 4, 4);
    const rim = new THREE.DirectionalLight(0xff5a1f, 1.5);
    rim.position.set(-4, -2, -2);
    scene.add(amb, key, rim);

    const root = new THREE.Group();
    scene.add(root);
    const built = def.build(THREE, root);

    // Simple drag-to-orbit on root group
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

    scenes.push({ canvas, renderer, scene, camera, built });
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
  if (rafId || !scenes.length) return;
  let last = performance.now();
  let t = 0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (state.autoRotate) t += dt * state.speed;

    for (const s of scenes) {
      const w = s.canvas.clientWidth;
      const h = s.canvas.clientHeight;
      if (w === 0 || h === 0) continue;
      if (s.canvas.width !== Math.floor(w * s.renderer.getPixelRatio()) || s.canvas.height !== Math.floor(h * s.renderer.getPixelRatio())) {
        s.renderer.setSize(w, h, false);
        s.camera.aspect = w / h;
        s.camera.updateProjectionMatrix();
      }
      if (state.autoRotate) s.built.update(t);
      s.renderer.render(s.scene, s.camera);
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
