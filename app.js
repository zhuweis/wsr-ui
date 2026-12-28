import { initWebGLLab, setWebGLParams, startWebGL, stopWebGL } from './webgl-lab.js?v=7';
import { initThreeLab, setThreeParams, startThree, stopThree } from './three-lab.js?v=7';

const SWATCHES = [
  { name: 'Background', var: '--wsr-bg', dark: '#050505', light: '#f2f1ec' },
  { name: 'Surface', var: '--wsr-surface', dark: '#0b0d12', light: '#eae9e5' },
  { name: 'Surface 2', var: '--wsr-surface-2', dark: '#12151c', light: '#e1e0da' },
  { name: 'Border', var: '--wsr-border', dark: 'rgba(242,243,244,.12)', light: 'rgba(20,20,19,.13)' },
  { name: 'Primary Ink', var: '--wsr-fg', dark: '#f2f3f4', light: '#141413' },
  { name: 'Muted Ink', var: '--wsr-fg-muted', dark: 'rgba(242,243,244,.42)', light: '#87867f' },
  { name: 'Luminous Mint', var: '--wsr-accent', dark: '#7ce8d8', light: '#0f766e' },
  { name: 'Spark', var: '--wsr-spark', dark: '#ff5a1f', light: '#e04810' },
  { name: 'Success', var: '--wsr-success', dark: '#5ef2b6', light: '#15803d' },
  { name: 'Danger', var: '--wsr-danger', dark: '#ff5a4f', light: '#dc2626' },
];

const GRAYS = [
  { k: '50', h: '#f7f7f5', ink: '#141413' },
  { k: '100', h: '#f2f1ec', ink: '#141413' },
  { k: '200', h: '#e1e0da', ink: '#141413' },
  { k: '300', h: '#c8c7c0', ink: '#141413' },
  { k: '400', h: '#9e9d96', ink: '#141413' },
  { k: '500', h: '#73726c', ink: '#ffffff' },
  { k: '600', h: '#52524e', ink: '#ffffff' },
  { k: '700', h: '#343538', ink: '#ffffff' },
  { k: '800', h: '#1d1f24', ink: '#f2f3f4' },
  { k: '900', h: '#0b0d12', ink: '#f2f3f4' },
  { k: '950', h: '#050505', ink: '#f2f3f4' },
];

const SNIPPETS = {
  typography: `--wsr-font-display: 'Anthropic Serif', Georgia, serif;\n--wsr-font-sans: -apple-system, 'SF Pro Text', 'Inter', 'PingFang SC', sans-serif;\n--wsr-font-mono: ui-monospace, 'SF Mono', 'JetBrains Mono', monospace;`,
  geometry: `--wsr-radius-sharp: 2px;\n--wsr-radius-sm: 6px;\n--wsr-radius-md: 10px;\n--wsr-radius-lg: 14px;`,
  button: `<button className="h-[34px] px-3.5 rounded-[6px] bg-[var(--wsr-primary)] text-[var(--wsr-primary-fg)] text-[13px] font-medium">Primary</button>`,
  'btn-group': `<div className="inline-flex divide-x divide-[var(--wsr-border)] rounded-[6px] border border-[var(--wsr-border-strong)] overflow-hidden">...</div>`,
  input: `<input className="h-9 w-full bg-[var(--wsr-surface-2)] border-b border-[var(--wsr-border-strong)] px-3 text-[13px] focus:border-b-2 focus:border-[var(--wsr-accent)] focus:outline-none" />`,
  select: `<select className="h-9 w-full rounded-[6px] border border-[var(--wsr-border)] bg-[var(--wsr-bg)] px-3 text-[13px]">...</select>`,
  switch: `<button role="switch" aria-checked={on} className="w-9 h-5 rounded-full bg-[var(--wsr-accent)]" />`,
  slider: `<input type="range" className="w-full accent-[var(--wsr-accent)]" />`,
  alert: `<div className="border border-[var(--wsr-border)] border-l-[3px] border-l-[var(--wsr-accent)] rounded-[6px] bg-[var(--wsr-bg)] px-3 py-2.5 text-xs">Synced</div>`,
  chips: `<button className="h-7 px-3 rounded-[6px] border border-[var(--wsr-accent)] bg-[var(--wsr-accent-soft)] text-[var(--wsr-accent)] text-xs">✓ WebGL</button>`,
  popover: `<div className="rounded-[6px] border border-[var(--wsr-border-strong)] bg-[var(--wsr-surface)] p-1 shadow-lg">...</div>`,
  dialog: `<dialog className="w-[420px] rounded-[14px] border border-[var(--wsr-border-strong)] bg-[var(--wsr-surface)] p-5">...</dialog>`,
  navbar: `<nav className="flex items-center justify-between border border-[var(--wsr-border)] rounded-[6px] bg-[var(--wsr-bg)] px-3.5 py-2.5">...</nav>`,
  tabs: `<div className="flex gap-4 border-b border-[var(--wsr-border)]"><button className="border-b-2 border-[var(--wsr-fg)] py-2 text-[13px]">Overview</button></div>`,
  accordion: `<div className="divide-y divide-[var(--wsr-border)] rounded-[6px] border border-[var(--wsr-border)]">...</div>`,
  stepper: `<div className="grid grid-cols-3 gap-2"><div className="flex items-center gap-2 rounded-[6px] border border-[var(--wsr-accent)] p-2.5 text-xs">1 Tokens</div></div>`,
  kpi: `<div className="grid grid-cols-4 divide-x divide-[var(--wsr-border)] rounded-[6px] border border-[var(--wsr-border)] bg-[var(--wsr-bg)]">...</div>`,
  bento: `<div className="grid grid-cols-[1.4fr_1fr] gap-2.5">...</div>`,
  table: `<table className="w-full border-collapse text-[13px] tabular-nums">...</table>`,
  empty: `<div className="flex flex-col items-center gap-2.5 rounded-[6px] border border-dashed border-[var(--wsr-border-strong)] py-7">...</div>`,
  'ai-composer': `<form className="flex items-center gap-2 rounded-[10px] border border-[var(--wsr-border-strong)] bg-[var(--wsr-bg)] p-1.5 pl-3">...</form>`,
  trace: `<div className="flex items-center justify-between rounded-[6px] border border-[var(--wsr-border)] bg-[var(--wsr-bg)] px-3 py-2 font-mono text-[11px]">...</div>`,
  codeblock: `@import "https://www.zhuwei.design/ui/tokens.css";`,
  charts: `<svg viewBox="0 0 240 80"><path d="M0 64 C 35 58, 50 28, 85 36..." stroke="var(--wsr-accent)" fill="none" stroke-width="2"/></svg>`,
  dropzone: `<label className="flex flex-col items-center gap-2 rounded-[6px] border border-dashed border-[var(--wsr-border-strong)] py-6 cursor-pointer">Drop file</label>`,
};

const CMD_ITEMS = [
  { name: 'Switch to UI System', hub: 'ui', tag: 'Hub' },
  { name: 'Switch to Icon Library (4,049)', hub: 'icons', tag: 'Hub' },
  { name: 'Switch to WebGL Shaders (6)', hub: 'webgl', tag: 'Hub' },
  { name: 'Switch to Three.js 3D (6)', hub: 'three', tag: 'Hub' },
  { name: 'Tokens & DNA', href: '#tokens', hub: 'ui', tag: 'UI' },
  { name: 'Buttons, Inputs & Slider', href: '#forms', hub: 'ui', tag: 'UI' },
  { name: 'Alerts, Chips & Overlays', href: '#feedback', hub: 'ui', tag: 'UI' },
  { name: 'KPI, Table, Charts & Calendar', href: '#blocks', hub: 'ui', tag: 'UI' },
  { name: 'AI Composer & Trace', href: '#ai-ui', hub: 'ui', tag: 'UI' },
  { name: 'Switch Dark / Light Theme', action: 'theme', tag: 'Action' },
];

const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`Copied ${label}`);
  } catch {
    showToast('Copy failed');
  }
}

function getTheme() {
  return document.documentElement.getAttribute('data-theme') || 'dark';
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('setDark')?.classList.toggle('active', theme === 'dark');
  document.getElementById('setLight')?.classList.toggle('active', theme === 'light');
  const dt = document.getElementById('drawerTheme');
  if (dt) dt.textContent = theme === 'dark' ? 'Obsidian Dark' : 'Warm Paper Light';
  renderSwatches();
}

function renderSwatches() {
  const grid = document.getElementById('swatchGrid');
  const theme = getTheme();
  grid.innerHTML = '';
  SWATCHES.forEach((s) => {
    const val = theme === 'dark' ? s.dark : s.light;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.innerHTML = `
      <div class="swatch-chip" style="background: var(${s.var});"></div>
      <span class="swatch-name">${s.name}</span>
      <span class="swatch-val">${val}</span>
    `;
    btn.addEventListener('click', () => copyText(`var(${s.var}) /* ${val} */`, s.var));
    grid.appendChild(btn);
  });
}

function renderGrays() {
  const strip = document.getElementById('grayStrip');
  GRAYS.forEach((g) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gray-step';
    b.style.background = g.h;
    b.style.color = g.ink;
    b.textContent = g.k;
    b.addEventListener('click', () => copyText(g.h, `gray-${g.k} (${g.h})`));
    strip.appendChild(b);
  });
}

// Self-Hosted Icon Library: Line (2,537 Lucide) + Solid (1,512 Phosphor Fill)
let LINE_ICONS = [];
let SOLID_ICONS = [];
const iconState = { style: 'line', cat: 'all', q: '', stroke: '1.5', size: '20', fmt: 'svg', limit: 120 };

function renderIcons(resetLimit = false) {
  if (resetLimit) iconState.limit = 120;
  const grid = document.getElementById('iconGrid');
  const meta = document.getElementById('iconMeta');
  const navCount = document.getElementById('navIconCount');
  const pager = document.getElementById('iconPager');
  const loadBtn = document.getElementById('iconLoadMore');
  const strokeTabs = document.getElementById('iconStrokeTabs');

  const isSolid = iconState.style === 'solid';
  const pool = isSolid ? SOLID_ICONS : LINE_ICONS;

  if (strokeTabs) {
    strokeTabs.style.opacity = isSolid ? '0.35' : '1';
    strokeTabs.style.pointerEvents = isSolid ? 'none' : 'auto';
  }
  if (navCount) {
    const total = (LINE_ICONS.length || 2537) + (SOLID_ICONS.length || 1512);
    navCount.textContent = String(total);
  }

  const q = iconState.q.toLowerCase();
  const matched = pool.filter(
    ([name, cat]) => (iconState.cat === 'all' || cat === iconState.cat) && (!q || name.includes(q) || cat.includes(q))
  );
  const visible = matched.slice(0, iconState.limit);

  const modeLabel = isSolid ? 'Solid' : 'Line';
  if (meta) {
    meta.textContent = `${modeLabel} · ${matched.length.toLocaleString()} / ${pool.length.toLocaleString()} icons · ${iconState.fmt.toUpperCase()}`;
  }

  const frag = document.createDocumentFragment();
  visible.forEach(([name, , paths]) => {
    let svg, jsx;
    if (isSolid) {
      svg = `<svg width="${iconState.size}" height="${iconState.size}" viewBox="0 0 256 256" fill="currentColor">${paths}</svg>`;
      jsx = `<svg width={${iconState.size}} height={${iconState.size}} viewBox="0 0 256 256" fill="currentColor">${paths}</svg>`;
    } else {
      svg = `<svg width="${iconState.size}" height="${iconState.size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${iconState.stroke}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
      jsx = `<svg width={${iconState.size}} height={${iconState.size}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={${iconState.stroke}} strokeLinecap="round" strokeLinejoin="round">${paths}</svg>`;
    }
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'icon-tile';
    cell.title = `Copy ${name} (${modeLabel} ${iconState.fmt.toUpperCase()})`;
    cell.innerHTML = `${svg}<span>${name}</span>`;
    cell.addEventListener('click', () =>
      copyText(iconState.fmt === 'jsx' ? jsx : svg, `${name} (${modeLabel} ${iconState.fmt.toUpperCase()})`)
    );
    frag.appendChild(cell);
  });

  grid.innerHTML = '';
  grid.appendChild(frag);

  if (pager && loadBtn) {
    const remain = matched.length - visible.length;
    if (remain > 0) {
      pager.style.display = 'flex';
      loadBtn.textContent = `Load more (${visible.length} / ${matched.length})`;
    } else {
      pager.style.display = 'none';
    }
  }
}

async function loadIconLibrary() {
  try {
    const res = await fetch('./icons-data.json?v=4');
    LINE_ICONS = await res.json();
    renderIcons(true);
  } catch {
    const meta = document.getElementById('iconMeta');
    if (meta) meta.textContent = 'Failed to load icons';
  }
}

async function ensureSolidIcons() {
  if (SOLID_ICONS.length) return;
  const meta = document.getElementById('iconMeta');
  if (meta) meta.textContent = 'Loading Solid icons...';
  const res = await fetch('./icons-solid.json?v=5');
  SOLID_ICONS = await res.json();
}

document.getElementById('iconLoadMore')?.addEventListener('click', () => {
  iconState.limit += 180;
  renderIcons(false);
});

let searchTimer;
document.getElementById('iconSearch')?.addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    iconState.q = e.target.value.trim();
    renderIcons(true);
  }, 80);
});

// Theme buttons
document.getElementById('setDark')?.addEventListener('click', () => setTheme('dark'));
document.getElementById('setLight')?.addEventListener('click', () => setTheme('light'));

// Copy AI Prompt
function copyAiPrompt() {
  copyText(
    'Follow the WSR UI design system: https://www.zhuwei.design/ui/llms.txt and https://www.zhuwei.design/ui/tokens.css',
    'AI prompt'
  );
}
document.getElementById('copyAiPrompt')?.addEventListener('click', copyAiPrompt);
document.getElementById('copyAiPromptRail')?.addEventListener('click', copyAiPrompt);

// Copy JSX & tokens
document.querySelectorAll('.copy-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-copy');
    if (SNIPPETS[key]) copyText(SNIPPETS[key], key);
  });
});
document.querySelectorAll('.radius-item').forEach((item) => {
  item.addEventListener('click', () => {
    const val = item.getAttribute('data-token');
    if (val) copyText(val, val.split(':')[0]);
  });
});

// Switches, Chips, Groups, Tabs, Underline Tabs, Accordion, Stepper, Pagination
document.querySelectorAll('.switch').forEach((sw) => {
  sw.addEventListener('click', () => {
    sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
  });
});

document.querySelectorAll('.chip').forEach((ch) => {
  ch.addEventListener('click', () => {
    const sel = ch.classList.toggle('selected');
    const clean = ch.textContent.replace(/^✓\s*/, '');
    ch.textContent = sel ? `✓ ${clean}` : clean;
  });
});

document.querySelectorAll('[data-group]').forEach((g) => {
  g.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => {
      g.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
    });
  });
});

document.querySelectorAll('[data-utabs]').forEach((g) => {
  g.querySelectorAll('.utab').forEach((b) => {
    b.addEventListener('click', () => {
      g.querySelectorAll('.utab').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
    });
  });
});

document.querySelectorAll('.tabs').forEach((group) => {
  group.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      group.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      if (group.id === 'tableFilter') filterTable();
      if (group.id === 'billingToggle') {
        const mode = tab.getAttribute('data-bill');
        document.querySelectorAll('.price-num').forEach((el) => {
          el.textContent = el.getAttribute(`data-${mode}`);
        });
      }
      if (group.id === 'iconStyleTabs') {
        iconState.style = tab.getAttribute('data-style');
        if (iconState.style === 'solid') {
          ensureSolidIcons().then(() => renderIcons(true));
        } else {
          renderIcons(true);
        }
      }
      if (group.id === 'iconCatTabs') { iconState.cat = tab.getAttribute('data-cat'); renderIcons(true); }
      if (group.id === 'iconStrokeTabs') { iconState.stroke = tab.getAttribute('data-stroke'); renderIcons(false); }
      if (group.id === 'iconSizeTabs') { iconState.size = tab.getAttribute('data-size'); renderIcons(false); }
      if (group.id === 'iconFmtTabs') { iconState.fmt = tab.getAttribute('data-fmt'); renderIcons(false); }
    });
  });
});

document.querySelectorAll('.acc-head').forEach((h) => {
  h.addEventListener('click', () => {
    const item = h.parentElement;
    const open = item.classList.toggle('open');
    h.lastElementChild.textContent = open ? '−' : '+';
  });
});

document.querySelectorAll('#demoStepper .step').forEach((step) => {
  step.addEventListener('click', () => {
    document.querySelectorAll('#demoStepper .step').forEach((s) => s.classList.remove('active'));
    step.classList.add('active');
  });
});

document.querySelectorAll('#demoPagination .page-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.textContent === '‹' || btn.textContent === '›') return;
    document.querySelectorAll('#demoPagination .page-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Slider & Textarea counter
const slider = document.getElementById('demoSlider');
slider?.addEventListener('input', () => {
  document.getElementById('sliderVal').textContent = `${slider.value}%`;
  document.getElementById('demoProgress').style.width = `${slider.value}%`;
});
const ta = document.getElementById('demoTextarea');
ta?.addEventListener('input', () => {
  document.getElementById('charCount').textContent = String(ta.value.length);
});

// Popover
const popBtn = document.getElementById('popoverBtn');
const popMenu = document.getElementById('popoverMenu');
popBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  popMenu.classList.toggle('open');
});
popMenu?.querySelectorAll('button').forEach((b) => {
  b.addEventListener('click', () => {
    popMenu.classList.remove('open');
    showToast(b.getAttribute('data-action'));
  });
});
document.addEventListener('click', () => popMenu?.classList.remove('open'));

// Table Filter + Search + Check All
function filterTable() {
  const activeTab = document.querySelector('#tableFilter .tab.active')?.getAttribute('data-filter') || 'all';
  const q = (document.getElementById('tableSearch')?.value || '').toLowerCase();
  document.querySelectorAll('#demoTable tbody tr').forEach((row) => {
    const st = row.getAttribute('data-status');
    const txt = row.textContent.toLowerCase();
    const ok = (activeTab === 'all' || st === activeTab) && (!q || txt.includes(q));
    row.style.display = ok ? '' : 'none';
  });
}
document.getElementById('tableSearch')?.addEventListener('input', filterTable);
document.getElementById('checkAll')?.addEventListener('change', (e) => {
  document.querySelectorAll('#demoTable tbody input[type="checkbox"]').forEach((c) => {
    c.checked = e.target.checked;
  });
});

// Dialog, Drawer, Snackbar, FAB
const dialog = document.getElementById('demoDialog');
document.getElementById('openDialog')?.addEventListener('click', () => dialog.showModal());
document.getElementById('closeDialog')?.addEventListener('click', () => dialog.close());
document.getElementById('confirmDialog')?.addEventListener('click', () => {
  dialog.close();
  copyText('https://www.zhuwei.design/ui/tokens.css', 'tokens URL');
});
document.getElementById('triggerToast')?.addEventListener('click', () => showToast('Saved to WSR UI'));
document.getElementById('fabDemo')?.addEventListener('click', () => showToast('Created new canvas'));

const drawer = document.getElementById('drawerBackdrop');
document.getElementById('openDrawer')?.addEventListener('click', () => drawer.classList.add('open'));
document.getElementById('closeDrawer')?.addEventListener('click', () => drawer.classList.remove('open'));
document.getElementById('drawerDone')?.addEventListener('click', () => drawer.classList.remove('open'));
drawer?.addEventListener('click', (e) => { if (e.target === drawer) drawer.classList.remove('open'); });

// Command Palette (⌘K)
const cmdDialog = document.getElementById('cmdDialog');
const cmdInput = document.getElementById('cmdInput');
const cmdList = document.getElementById('cmdList');

function renderCmd(q = '') {
  const lower = q.toLowerCase();
  cmdList.innerHTML = '';
  CMD_ITEMS.filter((i) => i.name.toLowerCase().includes(lower) || i.tag.toLowerCase().includes(lower)).forEach((item) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cmd-item';
    b.innerHTML = `<span>${item.name}</span><span class="source-tag">${item.tag}</span>`;
    b.addEventListener('click', () => {
      cmdDialog.close();
      if (item.action === 'theme') setTheme(getTheme() === 'dark' ? 'light' : 'dark');
      else if (item.hub) {
        switchHub(item.hub);
        if (item.href) setTimeout(() => { location.hash = item.href; }, 30);
      }
    });
    cmdList.appendChild(b);
  });
}

function openCmd() {
  cmdInput.value = '';
  renderCmd('');
  cmdDialog.showModal();
  cmdInput.focus();
}
document.getElementById('openCmd')?.addEventListener('click', openCmd);
document.getElementById('openCmdBtn')?.addEventListener('click', openCmd);
cmdInput?.addEventListener('input', () => renderCmd(cmdInput.value));
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdDialog.open ? cmdDialog.close() : openCmd();
  }
});

// AI Composer + Suggestion Chips
const aiForm = document.getElementById('aiForm');
const aiInput = document.getElementById('aiInput');
const aiFeed = document.getElementById('aiFeed');

function sendAiPrompt(text) {
  if (!text) return;
  const u = document.createElement('div');
  u.className = 'ai-msg user';
  u.textContent = text;
  aiFeed.appendChild(u);

  const thinking = document.createElement('div');
  thinking.className = 'ai-msg bot';
  thinking.innerHTML = `<span class="ai-thinking"><span class="pulse"></span>Thinking...</span>`;
  aiFeed.appendChild(thinking);

  setTimeout(() => {
    thinking.innerHTML = `
      <div style="display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
        <span class="tool-pill"><span class="dot" style="color:var(--wsr-accent);"></span>wsr-ui</span>
        <span class="tool-pill">tokens.css</span>
      </div>
      Generated with WSR Obsidian/Paper tokens, 1px hairline grid, and Luminous Mint accent.
    `;
  }, 600);
}

aiForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const t = aiInput.value.trim();
  aiInput.value = '';
  sendAiPrompt(t);
});

document.querySelectorAll('.ai-chip').forEach((c) => {
  c.addEventListener('click', () => sendAiPrompt(c.getAttribute('data-prompt')));
});

// Scroll Spy
const navLinks = Array.from(document.querySelectorAll('.nav a'));
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  },
  { rootMargin: '-20% 0px -70% 0px' }
);
sections.forEach((s) => observer.observe(s));

// Hub View Switching (UI / Icons / WebGL / Three.js)
let iconsLoaded = false;
async function switchHub(name) {
  document.querySelectorAll('.hub-tab').forEach((t) => t.classList.toggle('active', t.getAttribute('data-hub') === name));
  document.querySelectorAll('.hub-view').forEach((v) => v.classList.toggle('active', v.id === `view-${name}`));
  window.scrollTo({ top: 0, behavior: 'instant' });

  stopWebGL();
  stopThree();

  if (name === 'icons' && !iconsLoaded) {
    iconsLoaded = true;
    loadIconLibrary();
  } else if (name === 'webgl') {
    initWebGLLab(document.getElementById('webglGrid'), copyText);
    startWebGL();
  } else if (name === 'three') {
    await initThreeLab(document.getElementById('threeGrid'), copyText);
    startThree();
  }
}

document.querySelectorAll('.hub-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchHub(btn.getAttribute('data-hub')));
});

// WebGL & Three.js live controls
document.getElementById('glSpeed')?.addEventListener('input', (e) => setWebGLParams({ speed: parseFloat(e.target.value) }));
document.getElementById('glScale')?.addEventListener('input', (e) => setWebGLParams({ scale: parseFloat(e.target.value) }));
document.getElementById('threeSpeed')?.addEventListener('input', (e) => setThreeParams({ speed: parseFloat(e.target.value) }));
document.getElementById('threeWire')?.addEventListener('change', (e) => setThreeParams({ wireframe: e.target.checked }));
document.getElementById('threeAuto')?.addEventListener('change', (e) => setThreeParams({ autoRotate: e.target.checked }));

// New UI Blocks: Dropzone, Calendar, Accent Picker, Star Rating
const dropzone = document.getElementById('dropzone');
const dropInput = document.getElementById('dropInput');
const dropStatus = document.getElementById('dropStatus');
const dropBar = document.getElementById('dropBar');
function simulateUpload(fileName) {
  if (dropStatus) dropStatus.textContent = `Uploaded: ${fileName}`;
  if (dropBar) {
    dropBar.style.width = '20%';
    setTimeout(() => { dropBar.style.width = '100%'; showToast(`Loaded ${fileName}`); }, 260);
  }
}
dropInput?.addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (f) simulateUpload(f.name);
});
dropzone?.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('drag'); });
dropzone?.addEventListener('dragleave', () => dropzone.classList.remove('drag'));
dropzone?.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('drag');
  const f = e.dataTransfer?.files?.[0];
  if (f) simulateUpload(f.name);
});

// Interactive Calendar
const calGrid = document.getElementById('calGrid');
if (calGrid) {
  ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach((d) => {
    const h = document.createElement('div');
    h.className = 'cal-head';
    h.textContent = d;
    calGrid.appendChild(h);
  });
  for (let d = 1; d <= 31; d++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `cal-day${d === 29 ? ' selected' : ''}`;
    b.textContent = String(d);
    b.addEventListener('click', () => {
      calGrid.querySelectorAll('.cal-day').forEach((x) => x.classList.remove('selected'));
      b.classList.add('selected');
      const lbl = document.getElementById('calSelected');
      if (lbl) lbl.textContent = `2026-12-${String(d).padStart(2, '0')}`;
    });
    calGrid.appendChild(b);
  }
}

// Live Accent Picker
document.querySelectorAll('#accentPicker .accent-dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    document.querySelectorAll('#accentPicker .accent-dot').forEach((d) => d.classList.remove('active'));
    dot.classList.add('active');
    const c = dot.getAttribute('data-accent');
    document.documentElement.style.setProperty('--wsr-accent', c);
    showToast(`Accent ${c}`);
  });
});

// Star Rating
document.querySelectorAll('#starRating .star-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const v = Number(btn.getAttribute('data-v'));
    document.querySelectorAll('#starRating .star-btn').forEach((s) => {
      s.classList.toggle('lit', Number(s.getAttribute('data-v')) <= v);
    });
  });
});

renderSwatches();
renderGrays();
if (location.hash === '#icons' || location.hash === '#view=icons') switchHub('icons');
else if (location.hash === '#webgl' || location.hash === '#view=webgl') switchHub('webgl');
else if (location.hash === '#three' || location.hash === '#view=three') switchHub('three');
