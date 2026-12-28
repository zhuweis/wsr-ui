// WSR UI — WebGL / GLSL Shader Lab (6 Real-Time Interactive Shaders)
// Zero dependencies, runs only when WebGL view is active.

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
];

let instances = [];
let rafId = null;
let initialized = false;
const state = { speed: 1.0, scale: 1.0 };

function createProgram(gl, fragSrc) {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, VERT);
  gl.compileShader(vs);
  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fs, fragSrc);
  gl.compileShader(fs);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  return prog;
}

export function initWebGLLab(container, onCopy) {
  if (initialized) return;
  initialized = true;

  container.innerHTML = '';
  SHADERS.forEach((sh) => {
    const card = document.createElement('div');
    card.className = 'specimen';
    card.innerHTML = `
      <div class="specimen-bar">
        <span class="specimen-title">${sh.title} <span class="source-tag">${sh.tag}</span></span>
        <button class="copy-btn" type="button">Copy GLSL</button>
      </div>
      <div class="canvas-stage"><canvas></canvas></div>
    `;
    const canvas = card.querySelector('canvas');
    card.querySelector('.copy-btn').addEventListener('click', () => onCopy(sh.frag.trim(), `${sh.id}.frag`));
    container.appendChild(card);

    const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: false });
    if (!gl) return;
    const prog = createProgram(gl, sh.frag);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const inst = {
      canvas,
      gl,
      prog,
      buf,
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

    instances.push(inst);
  });
}

export function setWebGLParams({ speed, scale }) {
  if (speed !== undefined) state.speed = speed;
  if (scale !== undefined) state.scale = scale;
}

export function startWebGL() {
  if (rafId) return;
  let last = performance.now();
  let t = 0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt * state.speed;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light' ? 1.0 : 0.0;

    for (const inst of instances) {
      const { canvas, gl, prog, buf } = inst;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.floor(canvas.clientWidth * dpr);
      const h = Math.floor(canvas.clientHeight * dpr);
      if (w === 0 || h === 0) continue;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(inst.aPos);
      gl.vertexAttribPointer(inst.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(inst.uRes, w, h);
      gl.uniform1f(inst.uTime, t);
      gl.uniform2f(inst.uMouse, inst.mouse[0], inst.mouse[1]);
      gl.uniform1f(inst.uScale, state.scale);
      gl.uniform1f(inst.uLight, isLight);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
