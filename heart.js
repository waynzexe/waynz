'use strict';
/*
  Dönen 3D "Seni seviyorum" kalbi
  love_heart.py dosyasının tarayıcı (WebGL2) sürümü: aynı geometri, aynı ışıklandırma,
  aynı giriş animasyonu, kıvılcımlar, parıltı ve neon glow — ama canlı ve gerçek zamanlı.

  Aşağıdaki sabitler Python dosyasındakilerle aynı isimde. Oynayarak görünümü değiştirebilirsin.
*/

/* ───────────────────────── Ayarlar ───────────────────────── */
const USERNAME = 'diamondart.dev';   // sol alttaki yazı. Boş bırakırsan ('') gizlenir.

const WIDTH = 1080, HEIGHT = 1920;   // Python'daki referans kare (9:16)
const INTRO_SECONDS = 3.0;           // yazıların toplanma süresi
const LOOP_SECONDS = 12.0;           // bir tam dönüş döngüsü
const START_ANGLE = 0.0;
const FRONT_LINGER = 0.25;           // kalp önüne dönünce biraz yavaşlar
const SEED = 14;

const GATHER_END = 0.66, FLIGHT = 0.40;
const SCATTER_RADIUS = [1.9, 2.7];
const SWIRL = 1.7;
const GATHER_STARS = 120;
const SPARKLE_ARRIVAL = [0.45, 0.92];
const SPARKLE_FADE_IN = 0.08;
const SHEEN_TIME = [0.7, 0.9], SHEEN_WIDTH = 0.07, SHEEN_SLANT = 0.45, SHEEN_PASSES = 2;
const AMBIENT_STARS = 70, GLITTER_STARS = 180, GLITTER_SHARPNESS = 10;

const HEART_WIDTH = 0.98;
const THICKNESS = 0.24, SOFTNESS = 0.16, EDGE_SOFT = 0.26, EDGE_DIM = 0.75;
const CAMERA_DISTANCE = 4.5;
const DEPTH_DIM = 0.8, BACK_DIM = 0.06, BACK_FADE = [-0.35, 0.2];
const MIN_SQUASH = 0.55;
const KEY_LIGHT = (() => { const v = [-0.45, 0.55, 0.70], n = Math.hypot(...v); return v.map(a => a / n); })();

const PHRASE_SIZE = 30, LINE_SPACING = 0.72, PHRASE_GAP = -0.18, ROW_MARGIN = -0.02;
const TEXT_LAYERS = 2, LAYER_SINK = 0.05, LAYER_LIGHT = 0.42;
const RIM_SPACING = 0.075, RIM_INSET = 0.02, RIM_SIZE = 0.8, RIM_LIGHT = 0.9;

const SPARKLE_SIZE = 84, SPARKLE_BRIGHTNESS = 1.7, SPARKLE_RAY = 0.085;
const PINK = [255, 170, 225];        // yazı rengi (karanlıktan bu renge doğru)
const NEON_GLOW = [255, 120, 200];
const STAR_COLOR = [255, 236, 248];
const BRIGHTNESS = 1.25, GLOW = 0.8, GLOW_WIDE = 0.35;
const MIN_FONT_PX = 6;

/* 29 dil. Arapça ve İbranice artık doğru (mantıksal) sırada yazılı: tarayıcı kendisi çeviriyor. */
const PHRASES = [
  'I love you', 'Seni seviyorum', 'Te amo', "Je t'aime", 'Ti amo', 'Ich liebe dich', 'Eu te amo', 'Amo te',
  "Σ' αγαπώ", 'Я тебя люблю', '愛してる', '사랑해요', '我爱你', 'أحبك', 'אני אוהב אותך',
  'मैं तुमसे प्यार करता हूँ', 'ฉันรักคุณ', 'Ik hou van jou', 'Jag älskar dig', 'Kocham cię',
  'Səni sevirəm', 'Nakupenda', 'Rakastan sinua', 'Te iubesc', 'Szeretlek', 'Ég elska þig',
  'Is breá liom thú', 'Я тебе кохаю', 'Anh yêu em',
];
const FONT_STACK = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, "Noto Sans", ' +
  '"Noto Sans CJK JP", "Noto Sans Thai", "Noto Sans Devanagari", "Noto Sans Arabic", "Noto Sans Hebrew", sans-serif';

const TAU = Math.PI * 2;

/* ───────────────────────── Yardımcılar ───────────────────────── */
const clamp = (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
function smoothstep(lo, hi, x) { const t = clamp((x - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t); }
function easeOut(x) { const u = 1 - clamp(x, 0, 1); return 1 - u * u * u; }

function makeRng(seed) {               // mulberry32: tohumlu, tekrarlanabilir rastgelelik
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    uniform: (lo, hi) => lo + (hi - lo) * next(),
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo)),          // hi dahil değil
    choice: (arr) => arr[Math.floor(next() * arr.length)],
  };
}

/* ───────────────────────── Kalp geometrisi ───────────────────────── */
let OUT_X, OUT_Y, OUT_N = 2400, OUT_TOP, OUT_BOTTOM;

function buildOutline() {
  const n = OUT_N;
  let x = new Float64Array(n + 1), y = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    const t = TAU * i / n;
    x[i] = Math.sin(t) ** 3;
    y[i] = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16;
  }
  x[n] = x[0]; y[n] = y[0];
  // eş aralıklı (yay uzunluğuna göre) yeniden örnekleme
  const length = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) length[i + 1] = length[i] + Math.hypot(x[i + 1] - x[i], y[i + 1] - y[i]);
  const total = length[n];
  const rx = new Float64Array(n), ry = new Float64Array(n);
  for (let i = 0, j = 0; i < n; i++) {
    const e = total * i / n;
    while (j < n - 1 && length[j + 1] < e) j++;
    const f = (e - length[j]) / (length[j + 1] - length[j] || 1);
    rx[i] = x[j] + f * (x[j + 1] - x[j]);
    ry[i] = y[j] + f * (y[j + 1] - y[j]);
  }
  // köşeleri yumuşat (Python'daki FFT gauss bulanıklığının dairesel evrişim karşılığı)
  const sigma = SOFTNESS / total * n, R = Math.ceil(sigma * 4);
  const kern = new Float64Array(2 * R + 1);
  let ks = 0;
  for (let d = -R; d <= R; d++) { kern[d + R] = Math.exp(-0.5 * (d / sigma) ** 2); ks += kern[d + R]; }
  for (let d = 0; d < kern.length; d++) kern[d] /= ks;
  const sx = new Float64Array(n), sy = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let ax = 0, ay = 0;
    for (let d = -R; d <= R; d++) {
      const j = (i + d + n * 4) % n;
      ax += rx[j] * kern[d + R]; ay += ry[j] * kern[d + R];
    }
    sx[i] = ax; sy[i] = ay;
  }
  let maxX = 0, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    maxX = Math.max(maxX, Math.abs(sx[i]));
    minY = Math.min(minY, sy[i]); maxY = Math.max(maxY, sy[i]);
  }
  const scale = 1 / maxX, mid = 0.5 * (maxY + minY);
  for (let i = 0; i < n; i++) { sx[i] *= scale; sy[i] = (sy[i] - mid) * scale; }
  OUT_X = sx; OUT_Y = sy;
  OUT_TOP = (maxY - mid) * scale; OUT_BOTTOM = (minY - mid) * scale;
}

function rowSegments(y, margin) {
  const xs = [], n = OUT_N;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, ay = OUT_Y[i] - y, by = OUT_Y[j] - y;
    if (ay * by < 0) {
      const share = (y - OUT_Y[i]) / (OUT_Y[j] - OUT_Y[i]);
      xs.push(OUT_X[i] + share * (OUT_X[j] - OUT_X[i]));
    }
  }
  xs.sort((a, b) => a - b);
  const pairs = [];
  for (let k = 0; k + 1 < xs.length; k += 2) {
    const lo = xs[k] + margin, hi = xs[k + 1] - margin;
    if (hi > lo) pairs.push([lo, hi]);
  }
  return pairs;
}

function edgeDistance(x, y) {
  let best = Infinity;
  for (let j = 0; j < OUT_N; j += 4) {
    const dx = OUT_X[j] - x, dy = OUT_Y[j] - y, d = dx * dx + dy * dy;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}
const heartDepth = (x, y) => THICKNESS * Math.sqrt(clamp(edgeDistance(x, y) / 0.55, 0, 1));

function surfaceNormal(x, y, side) {
  const step = 0.02;
  const dx = (heartDepth(x + step, y) - heartDepth(x - step, y)) / (2 * step);
  const dy = (heartDepth(x, y + step) - heartDepth(x, y - step)) / (2 * step);
  const nx = -side * dx, ny = -side * dy, nz = side, l = Math.hypot(nx, ny, nz);
  return [nx / l, ny / l, nz / l];
}

/* Satırlara yazı dizme */
function layoutRows(widths, rng, size, offset) {
  const items = [];
  const pick = (room, sz, previous) => {
    const fits = [];
    for (let i = 0; i < widths.length; i++) if (widths[i] * sz <= room && i !== previous) fits.push(i);
    return fits.length ? rng.choice(fits) : -1;
  };
  const fill = (lo, hi, y, swell) => {
    const roomSize = size * swell, gap = PHRASE_GAP * roomSize;
    const chosen = []; let used = 0, previous = -1;
    for (;;) {
      const p = pick(hi - lo - used - gap * (chosen.length + 1), roomSize, previous);
      if (p < 0) break;
      chosen.push(p); used += widths[p] * roomSize; previous = p;
    }
    if (!chosen.length) return;
    const spare = (hi - lo - used) / (chosen.length + 1);
    let x = lo + spare;
    for (const p of chosen) {
      const w = widths[p] * roomSize;
      items.push([x + w / 2, y, p]);
      x += w + spare;
    }
  };
  let y = OUT_TOP - size * LINE_SPACING * (0.75 + offset);
  while (y > OUT_BOTTOM + size * LINE_SPACING * 0.5) {
    const swell = CAMERA_DISTANCE / (CAMERA_DISTANCE - heartDepth(0, y));
    for (const [lo, hi] of rowSegments(y, ROW_MARGIN)) fill(lo, hi, y, swell);
    y -= size * LINE_SPACING * swell;
  }
  return items;
}

/* Kalbin kenarındaki ince yazı halkası */
function rimPoints() {
  const n = OUT_N, nrm = new Float64Array(2 * n);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const a = (i + n - 1) % n, b = (i + 1) % n;
    const tx = OUT_X[b] - OUT_X[a], ty = OUT_Y[b] - OUT_Y[a], l = Math.hypot(tx, ty);
    nrm[2 * i] = ty / l; nrm[2 * i + 1] = -tx / l;
    sum += nrm[2 * i] * OUT_X[i] + nrm[2 * i + 1] * OUT_Y[i];
  }
  const flip = sum < 0 ? -1 : 1;
  const length = new Float64Array(n);
  for (let i = 1; i < n; i++) length[i] = length[i - 1] + Math.hypot(OUT_X[i] - OUT_X[i - 1], OUT_Y[i] - OUT_Y[i - 1]);
  const px = [], py = [], pnx = [], pny = [];
  for (let s = 0, j = 0; s < length[n - 1]; s += RIM_SPACING) {
    while (j < n - 1 && length[j] < s) j++;
    if (!(OUT_X[j] > RIM_SPACING / 2)) continue;
    const nx = nrm[2 * j] * flip, ny = nrm[2 * j + 1] * flip;
    px.push(OUT_X[j] - nx * RIM_INSET); py.push(OUT_Y[j] - ny * RIM_INSET);
    pnx.push(nx); pny.push(ny);
  }
  return { x: px, y: py, nx: pnx, ny: pny };
}

/* Tüm kelimeler (ön yüz, arka yüz, kenar halkası) tek yapıda */
function buildHeart(widths, rng) {
  const unitPx = HEART_WIDTH * WIDTH / 2;
  const face = [];
  for (let layer = 0; layer < TEXT_LAYERS; layer++) {
    for (const [x, y, p] of layoutRows(widths, rng, PHRASE_SIZE / unitPx, layer / TEXT_LAYERS)) {
      face.push({ x, y, p, sink: 0.98 - LAYER_SINK * layer, light: LAYER_LIGHT ** layer });
    }
  }
  const rim = rimPoints();
  const front = face.length, rims = rim.x.length, count = 2 * front + 2 * rims;

  const H = {
    count, front,
    phrase: new Int16Array(count), size: new Float32Array(count), light: new Float32Array(count),
    bias: new Float32Array(count), anchor: new Float32Array(count * 3), normal: new Float32Array(count * 3),
    soft: new Float32Array(count), start: new Float32Array(count),
    cyl: new Float32Array(count * 3), scatter: new Float32Array(count * 3),
  };
  const rimPhrase = Array.from({ length: rims }, () => rng.int(0, PHRASES.length));

  for (let i = 0; i < count; i++) {
    let x, y, z, nrm, ph, size, light;
    if (i < 2 * front) {
      const f = face[i % front], back = i >= front;
      const d = heartDepth(f.x, f.y) * f.sink;
      x = back ? -f.x : f.x; y = f.y; z = back ? -d : d;
      nrm = surfaceNormal(x, y, back ? -1 : 1);
      ph = f.p; size = PHRASE_SIZE; light = f.light;
    } else {
      const r = (i - 2 * front) % rims, mirror = (i - 2 * front) >= rims;
      x = mirror ? -rim.x[r] : rim.x[r]; y = rim.y[r]; z = 0;
      nrm = [mirror ? -rim.nx[r] : rim.nx[r], rim.ny[r], 0];
      ph = rimPhrase[r]; size = RIM_SIZE * PHRASE_SIZE; light = RIM_LIGHT;
    }
    H.phrase[i] = ph; H.size[i] = size; H.light[i] = light; H.bias[i] = 0;
    H.anchor.set([x, y, z], i * 3); H.normal.set(nrm, i * 3);
    H.soft[i] = EDGE_DIM + (1 - EDGE_DIM) * smoothstep(0, EDGE_SOFT, edgeDistance(x, y));
    H.start[i] = rng.uniform(0, GATHER_END - FLIGHT);
    const ang = Math.atan2(z, x);
    H.cyl.set([Math.hypot(x, z), ang, y], i * 3);
    H.scatter.set([rng.uniform(...SCATTER_RADIUS), ang + SWIRL + rng.uniform(-0.6, 0.6), y * 1.5 + rng.uniform(-1.1, 1.1)], i * 3);
  }
  H.stars = buildStars(H, rng);
  return H;
}

/* Kıvılcımlar */
function mirrored(arr) {                // [x,y,z] listesini (−x, y, −z) ile ikiye katla
  return arr.concat(arr.map(([x, y, z]) => [-x, y, -z]));
}
function buildStars(H, rng) {
  const S = {};
  let half = AMBIENT_STARS / 2;
  const amb = [], ambRate = [], ambPhase = [];
  for (let i = 0; i < half; i++) {
    const j = rng.int(0, OUT_N), spread = rng.uniform(1.06, 1.32);
    amb.push([OUT_X[j] * spread, OUT_Y[j] * spread, rng.uniform(-0.7, 0.7)]);
    ambRate.push(rng.int(1, 5)); ambPhase.push(rng.uniform(0, 1));
  }
  S.ambient = mirrored(amb); S.ambientRate = ambRate.concat(ambRate); S.ambientPhase = ambPhase.concat(ambPhase);

  S.gatherTo = []; S.gatherFrom = []; S.gatherStart = []; S.twinkle = [];
  for (let i = 0; i < GATHER_STARS; i++) {
    const a = rng.int(0, H.count) * 3, x = H.anchor[a], y = H.anchor[a + 1], z = H.anchor[a + 2];
    const ang = Math.atan2(z, x);
    S.gatherTo.push([Math.hypot(x, z), ang, y]);
    S.gatherFrom.push([rng.uniform(...SCATTER_RADIUS), ang + SWIRL + rng.uniform(-1, 1), rng.uniform(-1.6, 1.6)]);
    S.gatherStart.push(rng.uniform(0, GATHER_END - FLIGHT));
    S.twinkle.push(rng.uniform(0, TAU));
  }
  half = GLITTER_STARS / 2;
  const gl = [], glRate = [], glPhase = [];
  for (let i = 0; i < half; i++) {
    const a = rng.int(0, H.front) * 3;
    gl.push([H.anchor[a] + H.normal[a] * 0.03 + rng.uniform(-0.07, 0.07),
             H.anchor[a + 1] + H.normal[a + 1] * 0.03,
             H.anchor[a + 2] + H.normal[a + 2] * 0.03]);
    glRate.push(rng.int(2, 7)); glPhase.push(rng.uniform(0, 1));
  }
  S.glitter = mirrored(gl); S.glitterRate = glRate.concat(glRate); S.glitterPhase = glPhase.concat(glPhase);
  S.ambientArrival = S.ambient.map(() => rng.uniform(...SPARKLE_ARRIVAL));
  S.glitterArrival = S.glitter.map(() => rng.uniform(...SPARKLE_ARRIVAL));
  S.max = S.ambient.length + S.glitter.length + GATHER_STARS;
  S.pos = new Float32Array(S.max * 3); S.lit = new Float32Array(S.max);
  return S;
}

/* O anki kıvılcım konumları ve parlaklıkları (pos/lit dizilerine yazar, adet döner) */
function starPoints(S, seconds, t) {
  let n = 0;
  const put = (x, y, z, l) => { S.pos[n * 3] = x; S.pos[n * 3 + 1] = y; S.pos[n * 3 + 2] = z; S.lit[n++] = l; };
  const loop = (seconds - INTRO_SECONDS) / LOOP_SECONDS;
  if (t > SPARKLE_ARRIVAL[0]) {
    for (let i = 0; i < S.ambient.length; i++) {
      const calm = t < 1 ? smoothstep(S.ambientArrival[i], S.ambientArrival[i] + SPARKLE_FADE_IN, t) : 1;
      const l = (0.5 + 0.5 * Math.sin(TAU * (S.ambientRate[i] * loop + S.ambientPhase[i]))) ** 4 * calm;
      put(S.ambient[i][0], S.ambient[i][1], S.ambient[i][2], 0.8 * l);
    }
    for (let i = 0; i < S.glitter.length; i++) {
      const calm = t < 1 ? smoothstep(S.glitterArrival[i], S.glitterArrival[i] + SPARKLE_FADE_IN, t) : 1;
      const l = (0.5 + 0.5 * Math.sin(TAU * (S.glitterRate[i] * loop + S.glitterPhase[i]))) ** GLITTER_SHARPNESS * calm;
      put(S.glitter[i][0], S.glitter[i][1], S.glitter[i][2], l);
    }
  }
  if (t < 1) {
    for (let i = 0; i < GATHER_STARS; i++) {
      const p = (t - S.gatherStart[i]) / FLIGHT;
      if (p <= 0 || p >= 1) continue;
      const g = easeOut(p), a = S.gatherFrom[i], b = S.gatherTo[i];
      const r = a[0] + (b[0] - a[0]) * g, ang = a[1] + (b[1] - a[1]) * g, y = a[2] + (b[2] - a[2]) * g;
      put(r * Math.cos(ang), y, r * Math.sin(ang), Math.sin(Math.PI * p) * (0.6 + 0.4 * Math.sin(18 * seconds + S.twinkle[i])));
    }
  }
  return n;
}

/* ───────────────────────── Yazı atlası (tüm cümleler tek dokuda) ───────────────────────── */
const ATLAS_FONT = 96, ATLAS_PAD = 14, ATLAS_W = 2048;
function buildAtlas() {
  const cellH = Math.ceil(ATLAS_FONT * 1.9);
  const c = document.createElement('canvas');
  let g = c.getContext('2d');
  const font = `400 ${ATLAS_FONT}px ${FONT_STACK}`;
  g.font = font;
  const textW = PHRASES.map(t => g.measureText(t).width);
  const cells = []; let x = 0, y = 0;
  for (const w of textW) {
    const cw = Math.ceil(w) + 2 * ATLAS_PAD;
    if (x + cw > ATLAS_W) { x = 0; y += cellH; }
    cells.push({ x, y, w: cw });
    x += cw;
  }
  const height = y + cellH;
  c.width = ATLAS_W; c.height = height;
  g = c.getContext('2d');
  g.font = font; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  PHRASES.forEach((t, i) => g.fillText(t, cells[i].x + ATLAS_PAD, cells[i].y + cellH / 2));
  return {
    canvas: c, cellH, height, cells,
    widthsEm: textW.map(w => w / ATLAS_FONT),      // Python'daki "widths" (em cinsinden genişlik)
  };
}

/* ───────────────────────── WebGL ───────────────────────── */
const canvas = document.getElementById('stage');
const hudEl = document.getElementById('hud');
const hintEl = document.getElementById('hint');
const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });

function fail(msg) {
  const el = document.getElementById('fail');
  if (el) { el.hidden = false; if (msg) el.querySelector('p').textContent = msg; }
}

if (!gl) {
  fail();
} else {
  start().catch(err => { console.error(err); fail('Bir şeyler ters gitti: ' + err.message); });
}

function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
function program(vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
  return { p, u };
}

const GLSL_HEAD = '#version 300 es\nprecision highp float;\n';
const QUAD_VS = GLSL_HEAD + `
in vec2 aCorner; in vec4 aRect; in vec4 aUV; in vec3 aColor;
uniform vec2 uRes;
out vec2 vUV; out vec3 vColor; out vec2 vLocal;
void main(){
  vec2 p = aRect.xy + (aCorner - 0.5) * aRect.zw;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  vUV = mix(aUV.xy, aUV.zw, aCorner);
  vLocal = aCorner * 2.0 - 1.0;
  vColor = aColor;
}`;
const WORD_FS = GLSL_HEAD + `
in vec2 vUV; in vec3 vColor; in vec2 vLocal;
uniform sampler2D uAtlas;
uniform vec2 uRes;
uniform vec4 uSheen;   // x: bandın merkez x'i, y: merkez satır y'si, z: eğim, w: genişlik(px) ; w<=0 ise kapalı
out vec4 o;
void main(){
  float a = texture(uAtlas, vUV).r;
  vec3 col = vColor;
  if (uSheen.w > 0.0) {
    vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    float across = (px.x - uSheen.x + (px.y - uSheen.y) * uSheen.z) / uSheen.w;
    col *= 1.0 + ${SHEEN_PASSES.toFixed(1)} * exp(-across * across);
  }
  o = vec4(col * a, a);
}`;
const SPARKLE_FS = GLSL_HEAD + `
in vec2 vUV; in vec3 vColor; in vec2 vLocal;
out vec4 o;
float ray(float along, float across){
  return pow(clamp(1.0 - abs(along), 0.0, 1.0), 2.2) * exp(-pow(across / ${SPARKLE_RAY.toFixed(4)}, 2.0));
}
void main(){
  float x = vLocal.x, y = vLocal.y;
  float core = exp(-(x * x + y * y) / 0.012);
  float shape = clamp(max(ray(x, y), ray(y, x)) + core, 0.0, 1.0);
  o = vec4(vColor * shape, 1.0);
}`;
const FULL_VS = GLSL_HEAD + `
out vec2 vUV;
void main(){
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vUV = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;
const NEON_GLSL = `
const vec3 NEON = vec3(${NEON_GLOW.map(v => (v / 255).toFixed(5)).join(',')});
vec3 neon(vec3 a, float g){ return vec3(max(a.r, max(a.g, a.b))) * 1.3 * g * NEON; }`;
const DOWN_FS = GLSL_HEAD + NEON_GLSL + `
in vec2 vUV; out vec4 o;
uniform sampler2D uSrc; uniform sampler2D uHalo;
uniform vec2 uSrcSize; uniform vec2 uOutSize;
uniform int uTaps; uniform float uUseHalo; uniform float uGain1;
void main(){
  vec2 ratio = uSrcSize / uOutSize;
  vec3 acc = vec3(0.0);
  for (int j = 0; j < 32; j++) {
    if (j >= uTaps) break;
    for (int i = 0; i < 32; i++) {
      if (i >= uTaps) break;
      vec2 off = ((vec2(float(i), float(j)) + 0.5) / float(uTaps) - 0.5) * ratio;
      vec2 uv = vUV + off / uSrcSize;
      vec3 s = texture(uSrc, uv).rgb;
      if (uUseHalo > 0.5) s = max(s, neon(texture(uHalo, uv).rgb, uGain1));
      acc += s;
    }
  }
  o = vec4(acc / float(uTaps * uTaps), 1.0);
}`;
const FINAL_FS = GLSL_HEAD + NEON_GLSL + `
in vec2 vUV; out vec4 o;
uniform sampler2D uScene; uniform sampler2D uSmall1; uniform sampler2D uSmall2;
uniform float uGain1; uniform float uGain2;
void main(){
  vec3 c = texture(uScene, vUV).rgb;
  c = max(c, neon(texture(uSmall1, vUV).rgb, uGain1));
  c = max(c, neon(texture(uSmall2, vUV).rgb, uGain2));
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  c += (n - 0.5) / 255.0;
  o = vec4(c, 1.0);
}`;

async function start() {
  if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) { /* önemli değil */ } }

  /* --- veri --- */
  const atlas = buildAtlas();
  buildOutline();
  const heart = buildHeart(atlas.widthsEm, makeRng(SEED));
  const S = heart.stars;
  const LIGHT_KEY = KEY_LIGHT;

  /* --- programlar --- */
  const wordProg = program(QUAD_VS, WORD_FS);
  const sparkProg = program(QUAD_VS, SPARKLE_FS);
  const downProg = program(FULL_VS, DOWN_FS);
  const finalProg = program(FULL_VS, FINAL_FS);

  /* --- dokular --- */
  const atlasTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, atlas.canvas);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));

  // cümle başına UV dikdörtgeni
  const uv = atlas.cells.map(c => [c.x / ATLAS_W, c.y / atlas.height, (c.x + c.w) / ATLAS_W, (c.y + atlas.cellH) / atlas.height]);

  /* --- örnek (instance) tamponları --- */
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);

  function makeInstanced(prog, floatsPerInst, maxInst, layout) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const cLoc = gl.getAttribLocation(prog.p, 'aCorner');
    gl.enableVertexAttribArray(cLoc); gl.vertexAttribPointer(cLoc, 2, gl.FLOAT, false, 0, 0);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, maxInst * floatsPerInst * 4, gl.DYNAMIC_DRAW);
    let off = 0;
    for (const [name, size] of layout) {
      const loc = gl.getAttribLocation(prog.p, name);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, floatsPerInst * 4, off * 4);
        gl.vertexAttribDivisor(loc, 1);
      }
      off += size;
    }
    gl.bindVertexArray(null);
    return { vao, buf, data: new Float32Array(maxInst * floatsPerInst) };
  }
  const words = makeInstanced(wordProg, 11, heart.count, [['aRect', 4], ['aUV', 4], ['aColor', 3]]);
  const sparks = makeInstanced(sparkProg, 7, S.max, [['aRect', 4], ['aColor', 3]]);
  // kıvılcım programı aUV kullanmıyor; yer tutucu olarak sabit değer
  const emptyVao = gl.createVertexArray();

  /* --- çerçeve tamponları (boyuta bağlı) --- */
  let W = 0, H = 0, scene, small1, small2, renderScale = 1;
  function makeTarget(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  }
  function freeTarget(t) { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } }

  // görünüm ölçüleri (piksel). Kalp, 9:16 referans karedeki oranlarla yerleşir.
  const view = { unit: 1, k: 1, cx: 0, cy: 0, focal: 1, shrink1: 6, shrink2: 20 };

  function resize() {
    const cssW = Math.max(1, window.innerWidth), cssH = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2) * renderScale;
    const budget = 3.2e6;
    if (cssW * cssH * dpr * dpr > budget) dpr = Math.sqrt(budget / (cssW * cssH));
    const w = Math.max(2, Math.round(cssW * dpr)), h = Math.max(2, Math.round(cssH * dpr));
    if (w === W && h === H) return;
    W = w; H = h; canvas.width = W; canvas.height = H;
    freeTarget(scene); freeTarget(small1); freeTarget(small2);

    const unit = Math.min(HEART_WIDTH * W / 2, 0.40 * H) * 0.9;
    const k = unit / (HEART_WIDTH * WIDTH / 2 * 0.9);
    const aspect = H / W, portrait = clamp((aspect - 1) / (HEIGHT / WIDTH - 1), 0, 1);
    view.unit = unit; view.k = k; view.focal = unit * CAMERA_DISTANCE;
    view.cx = W / 2; view.cy = H * (0.5 - 0.04 * portrait);
    view.shrink1 = Math.max(2, 4.5 * k); view.shrink2 = Math.max(4, 15 * k);

    scene = makeTarget(W, H);
    small1 = makeTarget(Math.ceil(W / view.shrink1), Math.ceil(H / view.shrink1));
    small2 = makeTarget(Math.ceil(W / view.shrink2), Math.ceil(H / view.shrink2));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* --- sahne durumu --- */
  const params = new URLSearchParams(location.search);
  let seconds = 0, paused = false, yawOffset = 0, yawVel = 0, dragging = false;
  if (params.has('t')) { seconds = parseFloat(params.get('t')) || 0; paused = true; }
  else if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { seconds = INTRO_SECONDS + 1; paused = true; }
  if (params.get('hud') === '0') hudEl.hidden = true;
  if (!USERNAME) hudEl.querySelector('.name').hidden = true; else hudEl.querySelector('.name').textContent = USERNAME;

  const order = new Uint32Array(heart.count);
  const depthKey = new Float32Array(heart.count);
  const tmp = new Float32Array(heart.count * 5);      // kelime başına: x, y, parlaklık, yazı boyu, sıkışma
  let shownWords = 0, lastGlow = 0, lastYawDeg = 0;

  function render() {
    const t = INTRO_SECONDS > 0 ? seconds / INTRO_SECONDS : 1;
    const phase = TAU * ((((seconds - INTRO_SECONDS) / LOOP_SECONDS) % 1 + 1) % 1);
    const yaw = START_ANGLE * Math.PI / 180 + (phase - FRONT_LINGER * Math.sin(phase)) / 2 + yawOffset;
    const done = smoothstep(0, GATHER_END, t);
    const moodLight = BRIGHTNESS * (0.55 + 0.45 * done), glow = GLOW * (0.35 + 0.65 * done);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const { k, cx, cy, focal } = view;
    const minFont = MIN_FONT_PX * k / (4 / 3);

    /* kelimeler */
    const A = heart.anchor, N = heart.normal, CY = heart.cyl, SC = heart.scatter;
    const wd = words.data;
    let count = 0;
    for (let i = 0; i < heart.count; i++) {
      let px, py, pz, grow = 1;
      if (t >= 1) { px = A[i * 3]; py = A[i * 3 + 1]; pz = A[i * 3 + 2]; }
      else {
        grow = easeOut((t - heart.start[i]) / FLIGHT);
        const r = SC[i * 3] + (CY[i * 3] - SC[i * 3]) * grow;
        const a = SC[i * 3 + 1] + (CY[i * 3 + 1] - SC[i * 3 + 1]) * grow;
        py = SC[i * 3 + 2] + (CY[i * 3 + 2] - SC[i * 3 + 2]) * grow;
        px = r * Math.cos(a); pz = r * Math.sin(a);
      }
      const x2 = px * c + pz * s, z2 = -px * s + pz * c;
      const depth = Math.max(CAMERA_DISTANCE - z2, 0.6);
      const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      const facing = -nx * s + nz * c, tx = nx * c + nz * s;
      const front = clamp((z2 + 1) / 2, 0, 1);
      const dot = Math.max(tx * LIGHT_KEY[0] + ny * LIGHT_KEY[1] + facing * LIGHT_KEY[2], 0);
      let shade = (DEPTH_DIM + (1 - DEPTH_DIM) * front ** 1.3) * (0.72 + 0.28 * dot);
      shade *= 1 + (BACK_DIM + (1 - BACK_DIM) * smoothstep(BACK_FADE[0], BACK_FADE[1], facing) - 1) * grow;
      const seen = t < 1 ? smoothstep(heart.start[i] - 0.12, heart.start[i], t) : 1;
      const soft = 1 + (heart.soft[i] - 1) * c * c;
      const value = clamp((shade * heart.light[i] * moodLight + heart.bias[i]) * soft * (0.3 + 0.7 * grow) * seen, 0, 1);
      if (value * 47 < 1.5) continue;            // görünmeyecek kadar sönük
      order[count++] = i; depthKey[i] = z2;
      const o = i * 5;
      const zoom = CAMERA_DISTANCE / depth;
      tmp[o] = cx + x2 * focal / depth;
      tmp[o + 1] = cy - py * focal / depth;
      tmp[o + 2] = value;
      tmp[o + 3] = Math.max(heart.size[i] * k * zoom * (0.6 + 0.4 * grow), minFont);
      tmp[o + 4] = 1 + (MIN_SQUASH + (1 - MIN_SQUASH) * Math.abs(facing) - 1) * grow;
    }
    const ord = order.subarray(0, count).sort((a, b) => depthKey[a] - depthKey[b]);
    const v = tmp;
    for (let n = 0; n < count; n++) {
      const i = ord[n], o = i * 5, u = uv[heart.phrase[i]], cell = atlas.cells[heart.phrase[i]];
      const scale = v[o + 3] / ATLAS_FONT, value = v[o + 2], b = n * 11;
      wd[b] = v[o]; wd[b + 1] = v[o + 1];
      wd[b + 2] = cell.w * scale * v[o + 4]; wd[b + 3] = atlas.cellH * scale;
      wd[b + 4] = u[0]; wd[b + 5] = u[1]; wd[b + 6] = u[2]; wd[b + 7] = u[3];
      wd[b + 8] = value * PINK[0] / 255; wd[b + 9] = value * PINK[1] / 255; wd[b + 10] = value * PINK[2] / 255;
    }
    shownWords = count;

    /* kıvılcımlar */
    const ns = starPoints(S, seconds, t), sd = sparks.data;
    let sc = 0;
    for (let i = 0; i < ns; i++) {
      const px = S.pos[i * 3], py = S.pos[i * 3 + 1], pz = S.pos[i * 3 + 2];
      const x2 = px * c + pz * s, z2 = -px * s + pz * c;
      const depth = Math.max(CAMERA_DISTANCE - z2, 0.6), zoom = CAMERA_DISTANCE / depth;
      const front = clamp((z2 + 1.3) / 2.6, 0, 1);
      const value = clamp(SPARKLE_BRIGHTNESS * S.lit[i] * (0.35 + 0.65 * front), 0, 1);
      if (value * 47 < 1.5) continue;
      const size = Math.max(SPARKLE_SIZE * k * zoom * (1 / 6 + 5 / 6 * value), 5), b = sc * 7;
      sd[b] = cx + x2 * focal / depth; sd[b + 1] = cy - py * focal / depth; sd[b + 2] = size; sd[b + 3] = size;
      sd[b + 4] = STAR_COLOR[0] / 255 * value; sd[b + 5] = STAR_COLOR[1] / 255 * value; sd[b + 6] = STAR_COLOR[2] / 255 * value;
      sc++;
    }

    /* parıltı şeridi (giriş animasyonunda soldan sağa süpürür) */
    let sheen = [0, 0, SHEEN_SLANT, 0];
    if (t > SHEEN_TIME[0] && t < SHEEN_TIME[1]) {
      const travel = smoothstep(SHEEN_TIME[0], SHEEN_TIME[1], t), vw = view.unit * 2 / HEART_WIDTH;
      sheen = [-0.3 * vw + travel * (W + 0.6 * vw), cy, SHEEN_SLANT, SHEEN_WIDTH * vw];
    }

    /* 1) sahne */
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fbo);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(wordProg.p);
    gl.uniform2f(wordProg.u.uRes, W, H);
    gl.uniform4f(wordProg.u.uSheen, sheen[0], sheen[1], sheen[2], sheen[3]);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.uniform1i(wordProg.u.uAtlas, 0);
    gl.bindVertexArray(words.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, words.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, wd, 0, count * 11);
    if (count) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);

    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(sparkProg.p);
    gl.uniform2f(sparkProg.u.uRes, W, H);
    gl.bindVertexArray(sparks.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, sparks.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, sd, 0, sc * 7);
    if (sc) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sc);
    gl.disable(gl.BLEND);

    /* 2) küçültülmüş ortalama (yakın glow) */
    gl.bindVertexArray(emptyVao);
    gl.useProgram(downProg.p);
    gl.uniform1i(downProg.u.uSrc, 0); gl.uniform1i(downProg.u.uHalo, 1);
    gl.uniform2f(downProg.u.uSrcSize, W, H);
    gl.uniform1f(downProg.u.uGain1, glow);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene.tex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, scene.tex);   // bu geçişte kullanılmıyor (kendi hedefimizi okumayalım)

    gl.bindFramebuffer(gl.FRAMEBUFFER, small1.fbo);
    gl.viewport(0, 0, small1.w, small1.h);
    gl.uniform2f(downProg.u.uOutSize, small1.w, small1.h);
    gl.uniform1i(downProg.u.uTaps, clamp(Math.ceil(W / small1.w / 2), 2, 30));
    gl.uniform1f(downProg.u.uUseHalo, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    /* 3) geniş glow: sahne + yakın glow'un küçültülmüşü */
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, small1.tex);
    gl.bindFramebuffer(gl.FRAMEBUFFER, small2.fbo);
    gl.viewport(0, 0, small2.w, small2.h);
    gl.uniform2f(downProg.u.uOutSize, small2.w, small2.h);
    gl.uniform1i(downProg.u.uTaps, clamp(Math.ceil(W / small2.w / 2), 2, 30));
    gl.uniform1f(downProg.u.uUseHalo, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    /* 4) ekrana birleştir */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(finalProg.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene.tex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, small1.tex);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, small2.tex);
    gl.uniform1i(finalProg.u.uScene, 0); gl.uniform1i(finalProg.u.uSmall1, 1); gl.uniform1i(finalProg.u.uSmall2, 2);
    gl.uniform1f(finalProg.u.uGain1, glow); gl.uniform1f(finalProg.u.uGain2, glow * GLOW_WIDE);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    lastGlow = glow;
    lastYawDeg = ((yaw * 180 / Math.PI) % 360 + 360) % 360;
  }

  /* --- bilgi paneli (HUD) --- */
  let hudAt = 0;
  const hudRot = hudEl.querySelector('.rot'), hudLang = hudEl.querySelector('.lang');
  function updateHud(now) {
    if (hudEl.hidden || now - hudAt < 90) return;
    hudAt = now;
    hudRot.textContent = `rotation ${lastYawDeg.toFixed(2).padStart(6, '0')}°   glow ${String(Math.round(lastGlow * 100)).padStart(3, ' ')}%`;
    hudLang.textContent = `languages ${PHRASES.length}   words ${shownWords.toLocaleString('en-US')}`;
  }

  /* --- etkileşim --- */
  const hide = () => hintEl.classList.add('gone');
  setTimeout(hide, 8000);
  let lastX = 0, lastMove = 0;
  canvas.addEventListener('pointerdown', e => {
    dragging = true; lastX = e.clientX; lastMove = performance.now(); yawVel = 0;
    canvas.setPointerCapture(e.pointerId); hide();
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX, dt = Math.max((now - lastMove) / 1000, 0.001);
    yawOffset += dx * 0.008; yawVel = clamp(dx * 0.008 / dt, -8, 8);
    lastX = e.clientX; lastMove = now;
  });
  const release = () => { dragging = false; if (performance.now() - lastMove > 120) yawVel = 0; };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  function toggleFullscreen() {
    const d = document;
    if (d.fullscreenElement) d.exitFullscreen && d.exitFullscreen();
    else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {});
  }
  canvas.addEventListener('dblclick', toggleFullscreen);
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === ' ') { paused = !paused; e.preventDefault(); hide(); }
    else if (key === 'r') { seconds = 0; yawOffset = 0; yawVel = 0; paused = false; }
    else if (key === 'f') toggleFullscreen();
    else if (key === 'h') hudEl.hidden = !hudEl.hidden;
  });

  /* --- döngü --- */
  window.addEventListener('resize', resize);
  resize();
  let last = performance.now(), ema = 16.7, sinceChange = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const raw = now - last, dt = Math.min(raw / 1000, 0.1);
    last = now;
    if (!paused) seconds += dt;
    if (!dragging) { yawOffset += yawVel * dt; yawVel *= Math.exp(-dt * 2.5); }
    render();
    updateHud(now);

    // yavaş cihazlarda çözünürlüğü otomatik düşür
    ema += (Math.min(raw, 100) - ema) * 0.05; sinceChange++;
    if (sinceChange > 90 && ema > 26 && renderScale > 0.5 && !params.has('t')) {
      renderScale = Math.max(0.5, renderScale * 0.85); sinceChange = 0; resize();
    }
  }
  requestAnimationFrame(tick);
  window.__heart = { render, get seconds() { return seconds; }, set seconds(v) { seconds = v; }, get count() { return shownWords; }, heart, view };
}
