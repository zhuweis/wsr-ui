// WSR UI — WebGL / GLSL Shader Lab (12 Real-Time Interactive Shaders)
// Uses 1 shared WebGL context + IntersectionObserver for 60fps & zero context-limit issues.

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const COMMON = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_scale;
uniform float u_light;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}
`;

export const SHADERS = [
  {
    id: 'fluid-noise',
    title: 'Luminous Fluid Noise',
    tag: 'fBm · Mouse',
    frag: `${COMMON}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - 0.5) * vec2(u_res.x / u_res.y, 1.0) * (2.2 * u_scale);
  vec2 m = (u_mouse - 0.5) * 1.4;
  float t = u_time * 0.25;
  vec2 q = vec2(fbm(p + t + m * 0.4), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  float f = fbm(p + 2.4 * q + t * 0.3);
  vec3 bg = mix(vec3(0.02, 0.025, 0.035), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 spark = vec3(1.0, 0.353, 0.122);
  vec3 col = mix(bg, mint, smoothstep(0.28, 0.78, f));
  col = mix(col, spark, smoothstep(0.72, 0.96, q.x * f * 1.5) * 0.55);
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'mesh-gradient',
    title: 'Chromatic Mesh Gradient',
    tag: 'Orbital · Smooth',
    frag: `${COMMON}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float t = u_time * 0.35;
  vec2 p1 = vec2(0.3 + 0.25 * sin(t), 0.5 + 0.25 * cos(t * 0.8));
  vec2 p2 = vec2(0.7 + 0.22 * cos(t * 0.9), 0.4 + 0.25 * sin(t * 1.1));
  vec2 p3 = mix(vec2(0.5, 0.75), u_mouse, 0.45);
  float d1 = exp(-length(uv - p1) * 3.2 * u_scale);
  float d2 = exp(-length(uv - p2) * 3.0 * u_scale);
  float d3 = exp(-length(uv - p3) * 3.6 * u_scale);
  vec3 bg = mix(vec3(0.02, 0.024, 0.03), vec3(0.949, 0.945, 0.925), u_light);
  vec3 c1 = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 c2 = vec3(0.23, 0.51, 0.96);
  vec3 c3 = vec3(1.0, 0.353, 0.122);
  vec3 col = bg + (c1 - bg) * d1 * 0.72 + (c2 - bg) * d2 * 0.48 + (c3 - bg) * d3 * 0.45;
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'ripple-grid',
    title: 'Interactive Ripple Grid',
    tag: 'Carbon · Pointer',
    frag: `${COMMON}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = uv * vec2(aspect, 1.0);
  vec2 m = u_mouse * vec2(aspect, 1.0);
  float d = length(p - m);
  float wave = sin(d * 24.0 - u_time * 3.2) * exp(-d * 3.5) * 0.018;
  vec2 g = (p + normalize(p - m + 0.0001) * wave) * (14.0 * u_scale);
  vec2 grid = abs(fract(g - 0.5) - 0.5) / 0.04;
  float line = 1.0 - min(min(grid.x, grid.y), 1.0);
  vec3 bg = mix(vec3(0.02, 0.02, 0.025), vec3(0.95, 0.945, 0.925), u_light);
  vec3 fg = mix(vec3(0.95, 0.95, 0.96), vec3(0.08, 0.08, 0.08), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  float glow = exp(-d * 4.5);
  vec3 col = mix(bg, mix(fg * 0.22, mint, glow), line);
  col += mint * glow * 0.14 * (1.0 - u_light * 0.6);
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'halftone-scan',
    title: 'Halftone Dot Matrix',
    tag: 'CRT · Precision',
    frag: `${COMMON}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  float cells = 28.0 * u_scale;
  vec2 st = uv * vec2(aspect, 1.0) * cells;
  vec2 id = floor(st);
  vec2 f = fract(st) - 0.5;
  float t = u_time * 0.8;
  float v = 0.5 + 0.5 * sin(id.x * 0.28 + t) * cos(id.y * 0.28 - t * 0.7);
  float md = length(uv - u_mouse);
  v = clamp(v + exp(-md * 5.0) * 0.6, 0.05, 0.95);
  float r = length(f);
  float dotMask = 1.0 - smoothstep(v * 0.42 - 0.04, v * 0.42 + 0.04, r);
  vec3 bg = mix(vec3(0.02, 0.022, 0.028), vec3(0.95, 0.945, 0.925), u_light);
  vec3 ink = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 col = mix(bg, ink, dotMask * (0.35 + 0.65 * v));
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'aurora-ribbon',
    title: 'Aurora Ribbon Field',
    tag: 'Silk · Wave',
    frag: `${COMMON}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 bg = mix(vec3(0.02, 0.024, 0.032), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 spark = vec3(1.0, 0.353, 0.122);
  vec3 col = bg;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float y = 0.5 + 0.22 * sin(uv.x * (3.0 + fi) * u_scale + u_time * (0.5 + fi * 0.15) + u_mouse.x * 2.0);
    float band = exp(-abs(uv.y - y) * (16.0 - fi * 2.0));
    vec3 tint = i == 3 ? spark : mint;
    col = mix(col, tint, band * 0.48);
  }
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'glass-caustics',
    title: 'Voronoi Glass Caustics',
    tag: 'Optical · Cellular',
    frag: `${COMMON}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_res) * vec2(u_res.x / u_res.y, 1.0) * (4.5 * u_scale);
  vec2 i_st = floor(uv);
  vec2 f_st = fract(uv);
  float m_dist = 1.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 pt = vec2(hash(i_st + neighbor), hash(i_st + neighbor + 17.3));
      pt = 0.5 + 0.45 * sin(u_time * 0.8 + 6.2831 * pt + u_mouse * 1.5);
      float dist = length(neighbor + pt - f_st);
      m_dist = min(m_dist, dist);
    }
  }
  float caustic = pow(m_dist, 2.2);
  vec3 bg = mix(vec3(0.02, 0.024, 0.032), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 col = mix(bg, mint, clamp(caustic * 1.35, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'liquid-chrome',
    title: 'Liquid Metal Chrome',
    tag: 'Specular · Mercury',
    frag: `${COMMON}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_res - 0.5) * vec2(u_res.x / u_res.y, 1.0) * (2.6 * u_scale);
  float t = u_time * 0.5;
  float h1 = fbm(uv + vec2(t * 0.3, -t * 0.2));
  float h2 = fbm(uv + vec2(0.02, 0.0) + vec2(t * 0.3, -t * 0.2));
  float h3 = fbm(uv + vec2(0.0, 0.02) + vec2(t * 0.3, -t * 0.2));
  vec3 n = normalize(vec3(h1 - h2, h1 - h3, 0.05));
  vec3 l = normalize(vec3(u_mouse - 0.5, 0.6));
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0);
  float fresnel = pow(1.0 - max(n.z, 0.0), 2.5);
  vec3 base = mix(vec3(0.06, 0.07, 0.09), vec3(0.84, 0.84, 0.82), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 col = base + mint * fresnel * 0.75 + vec3(1.0) * spec * 0.9;
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'topo-contour',
    title: 'Topo Contour Lines',
    tag: 'Swiss · Cartography',
    frag: `${COMMON}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_res - 0.5) * vec2(u_res.x / u_res.y, 1.0) * (2.5 * u_scale);
  float t = u_time * 0.14;
  float e = fbm(uv + vec2(t, t * 0.6) + (u_mouse - 0.5) * 0.5);
  float lines = abs(fract(e * 14.0) - 0.5);
  float stroke = 1.0 - smoothstep(0.03, 0.09, lines);
  vec3 bg = mix(vec3(0.02, 0.022, 0.028), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 spark = vec3(1.0, 0.353, 0.122);
  vec3 lineCol = mix(mint, spark, smoothstep(0.62, 0.78, e));
  vec3 col = mix(bg, lineCol, stroke * 0.85);
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'laser-tunnel',
    title: 'Laser Warp Tunnel',
    tag: 'Radial · Vortex',
    frag: `${COMMON}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_res - 0.5) * vec2(u_res.x / u_res.y, 1.0);
  uv -= (u_mouse - 0.5) * 0.25;
  float r = length(uv) + 0.001;
  float a = atan(uv.y, uv.x);
  float ring = abs(fract(0.8 * u_scale / r - u_time * 0.65) - 0.5);
  float spokes = 0.5 + 0.5 * cos(a * 12.0 + u_time);
  float line = (1.0 - smoothstep(0.02, 0.09, ring)) * smoothstep(0.05, 0.35, r);
  vec3 bg = mix(vec3(0.02, 0.02, 0.025), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 spark = vec3(1.0, 0.353, 0.122);
  vec3 col = mix(bg, mix(mint, spark, spokes * 0.45), line);
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'plasma-moire',
    title: 'Plasma Interference',
    tag: 'Harmonic · Moiré',
    frag: `${COMMON}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_res - 0.5) * vec2(u_res.x / u_res.y, 1.0) * (7.0 * u_scale);
  float t = u_time * 0.9;
  float v = sin(uv.x + t) + sin(uv.y - t * 0.7) + sin((uv.x + uv.y) * 0.7 + t * 0.5);
  v += sin(length(uv - (u_mouse - 0.5) * 4.0) * 2.0 - t * 1.4);
  float band = 0.5 + 0.5 * sin(v * 2.4);
  vec3 bg = mix(vec3(0.02, 0.024, 0.03), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 spark = vec3(1.0, 0.353, 0.122);
  vec3 col = mix(bg, mint, smoothstep(0.25, 0.85, band) * 0.8);
  col = mix(col, spark, smoothstep(0.88, 0.99, band) * 0.6);
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'pixel-rain',
    title: 'Data Stream Matrix',
    tag: 'Columns · Generative',
    frag: `${COMMON}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float cols = 32.0 * u_scale;
  float cx = floor(uv.x * cols);
  float speed = 0.35 + hash(vec2(cx, 1.0)) * 0.8;
  float y = fract(uv.y + u_time * speed + hash(vec2(cx, 7.0)));
  float head = smoothstep(0.82, 1.0, y);
  float tail = smoothstep(0.15, 0.98, y) * 0.55;
  float cell = step(0.18, fract(uv.x * cols)) * step(0.22, fract(uv.y * cols * 0.8));
  vec3 bg = mix(vec3(0.02, 0.022, 0.028), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 col = mix(bg, mint, (tail + head * 0.8) * cell);
  gl_FragColor = vec4(col, 1.0);
}`,
  },
  {
    id: 'solar-eclipse',
    title: 'Solar Eclipse Corona',
    tag: 'WSR · Orbital',
    frag: `${COMMON}
void main() {
  vec2 uv = (gl_FragCoord.xy / u_res - 0.5) * vec2(u_res.x / u_res.y, 1.0);
  uv -= (u_mouse - 0.5) * 0.18;
  float r = length(uv);
  float a = atan(uv.y, uv.x);
  float n = fbm(vec2(cos(a) * 2.0, sin(a) * 2.0) * u_scale + u_time * 0.25);
  float ring = exp(-abs(r - (0.28 + n * 0.035)) * 28.0);
  float halo = exp(-max(r - 0.26, 0.0) * 6.5) * (0.45 + 0.55 * n);
  float core = smoothstep(0.265, 0.255, r);
  vec3 bg = mix(vec3(0.02, 0.02, 0.024), vec3(0.95, 0.945, 0.925), u_light);
  vec3 mint = mix(vec3(0.486, 0.91, 0.847), vec3(0.06, 0.46, 0.43), u_light);
  vec3 spark = vec3(1.0, 0.353, 0.122);
  vec3 col = bg + mix(mint, spark, 0.28) * halo * (1.0 - u_light * 0.45);
  col = mix(col, mix(vec3(1.0), mint, u_light), ring);
  col = mix(col, bg, core);
  gl_FragColor = vec4(col, 1.0);
}`,
  },
];

let sharedCanvas = null;
let gl = null;
let sharedBuf = null;
let instances = [];
let rafId = null;
let initialized = false;
let visObserver = null;
const state = { speed: 1.0, scale: 1.0 };

function createProgram(glCtx, fragSrc) {
  const vs = glCtx.createShader(glCtx.VERTEX_SHADER);
  glCtx.shaderSource(vs, VERT);
  glCtx.compileShader(vs);
  const fs = glCtx.createShader(glCtx.FRAGMENT_SHADER);
  glCtx.shaderSource(fs, fragSrc);
  glCtx.compileShader(fs);
  const prog = glCtx.createProgram();
  glCtx.attachShader(prog, vs);
  glCtx.attachShader(prog, fs);
  glCtx.linkProgram(prog);
  return prog;
}

export function initWebGLLab(container, onCopy) {
  if (initialized) return;
  initialized = true;

  sharedCanvas = document.createElement('canvas');
  sharedCanvas.width = 480;
  sharedCanvas.height = 300;
  gl = sharedCanvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
  if (!gl) return;

  sharedBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, sharedBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  visObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const inst = instances.find((x) => x.canvas === e.target);
        if (inst) inst.visible = e.isIntersecting;
      });
    },
    { rootMargin: '120px' }
  );

  container.innerHTML = '';
  SHADERS.forEach((sh) => {
    const card = document.createElement('div');
    card.className = 'specimen';
    card.innerHTML = `
      <div class="specimen-bar">
        <span class="specimen-title">${sh.title} <span class="source-tag">${sh.tag}</span></span>
        <button class="copy-btn" type="button">Copy GLSL</button>
      </div>
      <div class="canvas-stage"><canvas width="480" height="300"></canvas></div>
    `;
    const canvas = card.querySelector('canvas');
    const ctx2d = canvas.getContext('2d');
    card.querySelector('.copy-btn').addEventListener('click', () => onCopy(sh.frag.trim(), `${sh.id}.frag`));
    container.appendChild(card);

    const prog = createProgram(gl, sh.frag);
    const inst = {
      canvas,
      ctx2d,
      prog,
      visible: true,
      mouse: [0.5, 0.5],
      uRes: gl.getUniformLocation(prog, 'u_res'),
      uTime: gl.getUniformLocation(prog, 'u_time'),
      uMouse: gl.getUniformLocation(prog, 'u_mouse'),
      uScale: gl.getUniformLocation(prog, 'u_scale'),
      uLight: gl.getUniformLocation(prog, 'u_light'),
      aPos: gl.getAttribLocation(prog, 'a_pos'),
    };

    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      inst.mouse = [(e.clientX - r.left) / r.width, 1.0 - (e.clientY - r.top) / r.height];
    });

    visObserver.observe(canvas);
    instances.push(inst);
  });
}

export function setWebGLParams({ speed, scale }) {
  if (speed !== undefined) state.speed = speed;
  if (scale !== undefined) state.scale = scale;
}

export function startWebGL() {
  if (rafId || !gl) return;
  let last = performance.now();
  let t = 0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt * state.speed;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light' ? 1.0 : 0.0;
    const w = sharedCanvas.width;
    const h = sharedCanvas.height;

    gl.viewport(0, 0, w, h);
    gl.bindBuffer(gl.ARRAY_BUFFER, sharedBuf);

    for (const inst of instances) {
      if (!inst.visible) continue;
      gl.useProgram(inst.prog);
      gl.enableVertexAttribArray(inst.aPos);
      gl.vertexAttribPointer(inst.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(inst.uRes, w, h);
      gl.uniform1f(inst.uTime, t);
      gl.uniform2f(inst.uMouse, inst.mouse[0], inst.mouse[1]);
      gl.uniform1f(inst.uScale, state.scale);
      gl.uniform1f(inst.uLight, isLight);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      inst.ctx2d.drawImage(sharedCanvas, 0, 0, inst.canvas.width, inst.canvas.height);
    }
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);
}

export function stopWebGL() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}
