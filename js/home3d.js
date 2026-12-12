/* ============================================================
   3D HOME SCREEN (Home page only)
   Uses Chrome's HTML-in-Canvas API (Chrome 157+): the hero text, the PLAY NOW button and three version cards are
   moved into a WebGL <canvas content="drawable">, drawn as floating panels in a small voxel scene, and stay real,
   clickable, focusable HTML (hit testing and the accessibility tree follow the panels via updateElementGeometry).
   Nothing changes when any of these is true, so the page looks exactly like before:
     - the browser doesn't have HTML-in-Canvas (Firefox, Safari, older Chrome) or WebGL 2
     - Performance mode is on (html.lite), or the window is narrower than 900px
     - "3D home screen" is Off in Settings ("featherapp.home3d" = "off", this device only)
     - the scene ran too slowly here before ("featherapp.home3d" = "slow", set by the frame check below)
   With reduced motion asked for, the scene is drawn still: no orbit, no bobbing, only redrawn when something changes.
   The scene (floating island, blocks, clouds, textures) is drawn from code; there are no game assets in it.
   ============================================================ */
(function(){
"use strict";
const L = window.L; if (!L) return;
const de = document.documentElement, hero = document.querySelector(".hhero"), copy = hero && hero.querySelector(".hcopy");
if (!hero || !copy) return;

function supported(){
  try {
    const c = document.createElement("canvas"); c.setAttribute("content", "drawable");
    return c.content === "drawable" && typeof c.requestPaint === "function" && typeof c.updateElementGeometry === "function"
      && typeof WebGL2RenderingContext !== "undefined" && typeof WebGL2RenderingContext.prototype.texElementSubImage2D === "function";
  } catch (e) { return false; }
}
const pref = () => L.store.get("featherapp.home3d");
const wide = matchMedia("(min-width: 900px)"), still = matchMedia("(prefers-reduced-motion: reduce)");
const allowed = () => supported() && !L.isLite() && wide.matches && pref() !== "off" && pref() !== "slow";
window.Home3D = {supported};
if (!supported()) return;

/* ---------- tiny matrix helpers (column-major, like WebGL and DOMMatrix.fromFloat32Array) ---------- */
const M = {
  id(){ const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(a, b){ const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o; },
  persp(fov, asp, n, f){ const t = 1 / Math.tan(fov / 2), m = new Float32Array(16);
    m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; },
  tr(x, y, z){ const m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
  sc(x, y, z){ const m = M.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
  rx(a){ const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
  ry(a){ const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
  rz(a){ const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
  chain(...ms){ return ms.reduce((a, b) => M.mul(a, b)); }
};

/* ---------- seeded noise ---------- */
function rng(seed){ let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noise2(seed){
  const r = rng(seed), g = [];
  for (let i = 0; i < 64 * 64; i++) g.push(r());
  const at = (x, y) => g[((y & 63) << 6) | (x & 63)], sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
}

/* ---------- block textures: 16x16 tiles painted from code into one strip ---------- */
const T = {grassTop: 0, grassSide: 1, dirt: 2, stone: 3, sand: 4, logSide: 5, logTop: 6, leaves: 7, water: 8, cloud: 9, flower: 10, ore: 11};
const TILES = 12;
function atlas(){
  const c = document.createElement("canvas"); c.width = 16 * TILES; c.height = 16;
  const x = c.getContext("2d"), r = rng(1337);
  const px = (t, i, j, rgb, v) => { const k = 1 + (r() - .5) * v; x.fillStyle = `rgb(${rgb.map(n => Math.max(0, Math.min(255, n * k | 0))).join()})`; x.fillRect(t * 16 + i, j, 1, 1); };
  const fill = (t, rgb, v) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) px(t, i, j, rgb, v); };
  fill(T.grassTop, [92, 160, 60], .28);
  fill(T.dirt, [134, 96, 67], .3);
  fill(T.grassSide, [134, 96, 67], .3);
  for (let i = 0; i < 16; i++){ const h = 3 + (r() * 3 | 0); for (let j = 0; j < h; j++) px(T.grassSide, i, j, [92, 160, 60], .25); }
  fill(T.stone, [124, 124, 130], .22);
  for (let k = 0; k < 6; k++){ const i = r() * 15 | 0, j = r() * 15 | 0; px(T.stone, i, j, [96, 96, 104], .1); px(T.stone, i + 1, j, [96, 96, 104], .1); }
  fill(T.ore, [124, 124, 130], .22);
  for (let k = 0; k < 4; k++){ const i = 2 + r() * 11 | 0, j = 2 + r() * 11 | 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) px(T.ore, i + a, j + b, [120, 200, 230], .15); }
  fill(T.sand, [222, 207, 150], .14);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) px(T.logSide, i, j, (i % 4 === 0) ? [84, 62, 38] : [110, 82, 50], .18);
  fill(T.logTop, [176, 140, 88], .12);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++){ const d = Math.max(Math.abs(i - 7.5), Math.abs(j - 7.5)); if (d > 6.5) px(T.logTop, i, j, [110, 82, 50], .15); else if (d | 0) if ((d | 0) % 2 === 0) px(T.logTop, i, j, [150, 116, 70], .1); }
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) px(T.leaves, i, j, r() < .18 ? [40, 92, 30] : [62, 128, 44], .3);
  fill(T.water, [58, 110, 210], .1);
  for (let k = 0; k < 10; k++){ const i = r() * 13 | 0, j = r() * 16 | 0; for (let a = 0; a < 3; a++) px(T.water, i + a, j, [110, 160, 235], .05); }
  fill(T.cloud, [250, 250, 255], .02);
  fill(T.flower, [92, 160, 60], .28);
  for (const [i, j, col] of [[3, 4, [240, 210, 60]], [11, 3, [230, 90, 120]], [7, 10, [250, 250, 250]], [12, 12, [240, 210, 60]], [2, 12, [170, 120, 240]]])
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) px(T.flower, i + a, j + b, col, .08);
  return c;
}

/* ---------- the floating island ---------- */
function island(){
  const R = 12, n1 = noise2(7), n2 = noise2(21), r = rng(99), cols = new Map(), inst = [];
  const key = (x, z) => x + "," + z;
  for (let x = -R - 2; x <= R + 2; x++) for (let z = -R - 2; z <= R + 2; z++){
    const d = Math.hypot(x, z * 1.08) / R, edge = .78 + n1(x * .23 + 3, z * .23 + 9) * .4;
    if (d > edge) continue;
    const f = d / edge;
    let top = Math.round(3 + n2(x * .16, z * .16) * 4 - f * 1.5);
    const depth = Math.round(2 + Math.pow(1 - f, 1.3) * 14 + n1(x * .4, z * .4) * 3);
    cols.set(key(x, z), {x, z, top, bot: top - depth, f});
  }
  /* a pond in a dip on the island */
  const WL = 3, pond = (x, z) => Math.hypot(x - 3.5, z + 2) < 3.4 + n1(x * .5, z * .5);
  cols.forEach(c => { if (pond(c.x, c.z) && c.f < .7){ c.top = Math.min(c.top, WL - 1); c.water = true; } });
  const covers = (x, z, y) => { const c = cols.get(key(x, z)); return c && y <= c.top && y >= c.bot; };
  const add = (x, y, z, top, side, bot) => inst.push(x, y, z, top, side, bot);
  cols.forEach(c => {
    const nearWater = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].some(([a, b]) => { const o = cols.get(key(c.x + a, c.z + b)); return o && o.water; });
    for (let y = c.bot; y <= c.top; y++){
      const exposed = y === c.top || y === c.bot || !covers(c.x + 1, c.z, y) || !covers(c.x - 1, c.z, y) || !covers(c.x, c.z + 1, y) || !covers(c.x, c.z - 1, y);
      if (!exposed) continue;
      if (y === c.top){
        if (c.water || nearWater) add(c.x, y, c.z, T.sand, T.sand, T.sand);
        else add(c.x, y, c.z, r() < .06 ? T.flower : T.grassTop, T.grassSide, T.dirt);
      } else if (y >= c.top - 2) add(c.x, y, c.z, T.dirt, T.dirt, T.dirt);
      else { const t = r() < .05 ? T.ore : T.stone; add(c.x, y, c.z, t, t, t); }
    }
    if (c.water) for (let y = c.top + 1; y <= WL; y++) add(c.x, y, c.z, T.water, T.water, T.water);
  });
  /* trees on grass, away from the pond and the edge */
  const spots = [...cols.values()].filter(c => !c.water && c.f < .62 && !pond(c.x, c.z) && Math.hypot(c.x - 3.5, c.z + 2) > 5.5);
  const trees = [];
  for (let tries = 0; tries < 200 && trees.length < 6; tries++){
    const c = spots[r() * spots.length | 0];
    if (trees.some(t => Math.hypot(t.x - c.x, t.z - c.z) < 5)) continue;
    trees.push(c);
    const h = 4 + (r() * 2 | 0), base = c.top + 1;
    for (let y = 0; y < h; y++) add(c.x, base + y, c.z, T.logTop, T.logSide, T.logTop);
    for (let y = h - 2; y <= h + 1; y++){ const rad = y >= h ? 1 : 2;
      for (let a = -rad; a <= rad; a++) for (let b = -rad; b <= rad; b++){
        if (Math.abs(a) === rad && Math.abs(b) === rad && (y === h + 1 || r() < .5)) continue;
        if (a === 0 && b === 0 && y < h) continue;
        add(c.x + a, base + y, c.z + b, T.leaves, T.leaves, T.leaves);
      } }
  }
  return new Float32Array(inst);
}
function clouds(){
  const r = rng(5), inst = [], list = [];
  for (let k = 0; k < 6; k++){
    const a0 = k / 7 * Math.PI * 2 + r(), rad = 17 + r() * 9, cx = Math.cos(a0) * rad, cz = Math.sin(a0) * rad * .8, cy = 10 + r() * 5, w = 2 + r() * 3 | 0, d = 1 + r() * 2 | 0;
    for (let a = -w; a <= w; a++) for (let b = -d; b <= d; b++) if (Math.hypot(a / w, b / d) < 1 - r() * .25) inst.push(cx + a * 1.6, cy, cz + b * 1.6, T.cloud, T.cloud, T.cloud);
    list.push({cx, cz});
  }
  return new Float32Array(inst);
}

/* ---------- GL ---------- */
function shader(gl, vs, fs){
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]){
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++){ const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
  return {p, u};
}
const BLOCK_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNorm; layout(location=2) in vec2 aUV;
layout(location=3) in vec3 iPos; layout(location=4) in vec3 iTile;
uniform mat4 uP, uMV; uniform vec3 uScale;
out vec2 vUV; out float vTile, vShade, vDist;
void main(){
  vec4 v = uMV * vec4((aPos * uScale + iPos), 1.0);
  gl_Position = uP * v;
  vTile = aNorm.y > .5 ? iTile.x : aNorm.y < -.5 ? iTile.z : iTile.y;
  vUV = aUV;
  vShade = aNorm.y > .5 ? 1.0 : aNorm.y < -.5 ? .5 : abs(aNorm.x) > .5 ? .78 : .64;
  vDist = -v.z;
}`;
const BLOCK_FS = `#version 300 es
precision mediump float;
in vec2 vUV; in float vTile, vShade, vDist;
uniform sampler2D uTex; uniform float uTiles, uAlpha, uTime; uniform vec3 uHaze; uniform vec2 uFog;
out vec4 o;
void main(){
  vec2 uv = vUV;
  if (abs(vTile - 8.0) < .5) uv.y = fract(uv.y - uTime * .25);
  vec3 c = texture(uTex, vec2((vTile + uv.x) / uTiles, uv.y)).rgb * vShade;
  float f = clamp((vDist - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
  o = vec4(mix(c, uHaze, f * .55), uAlpha);
}`;
const PANEL_VS = `#version 300 es
layout(location=0) in vec2 aUV;
uniform mat4 uMVP; uniform vec2 uSize;
out vec2 vUV;
void main(){ vUV = aUV; gl_Position = uMVP * vec4(aUV * uSize, 0.0, 1.0); }`;
const PANEL_FS = `#version 300 es
precision mediump float;
in vec2 vUV; uniform sampler2D uTex; uniform float uAlpha;
out vec4 o;
void main(){ vec4 c = texture(uTex, vUV); o = vec4(c.rgb * uAlpha, c.a); }`;

function cubeMesh(){
  const faces = [ /* normal, 4 corners (counter-clockwise from outside), uv top-left origin */
    [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]],
    [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]],
    [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]],
    [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]],
    [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]],
    [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]]];
  const uv = [[0, 1], [1, 1], [1, 0], [0, 0]], out = [];
  for (const [nm, cs] of faces) for (const i of [0, 1, 2, 0, 2, 3]) out.push(cs[i][0] - .5, cs[i][1] - .5, cs[i][2] - .5, ...nm, ...uv[i]);
  return new Float32Array(out);
}

/* ---------- the 3D hero ---------- */
let live = null;

function cardHTML(v){
  const b = L.build(v), nice = v.title.replace(/^BETA/, "Beta").replace(/^ALPHA/, "Alpha").replace(/^INDEV$/, "Indev");
  return `<a class="hart" href="client.html#${L.slug(v.id)}" aria-label="${L.esc(v.name)} details"><img src="${L.esc(v.image)}" alt=""></a>
    <span class="hver">${L.esc(nice)}</span>
    <a class="hpbtn" href="${L.esc(L.playHref(v, b))}" target="_blank" rel="noopener" data-go="${L.esc(v.id)}" aria-label="Play ${L.esc(v.name)}"><svg viewBox="0 0 12 12" fill="#fff"><path d="M3 1.5 10 6 3 10.5z"/></svg></a>`;
}
function pickCards(){
  const pop = L.list.filter(v => v.image && !v.hidden).sort((a, b) => (a.pop || 99) - (b.pop || 99)), out = [];
  const home = L.state.home;
  if (home && home.image) out.push(home);
  for (const v of pop){ if (out.length >= 3) break; if (!out.includes(v)) out.push(v); }
  return out;
}

function start(){
  if (live || !allowed()) return;
  const canvas = document.createElement("canvas");
  canvas.className = "h3d"; canvas.setAttribute("content", "drawable");
  const gl = canvas.getContext("webgl2", {antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power"});
  if (!gl) return;

  const panel = document.createElement("div");
  panel.className = "h3d-panel"; panel.setAttribute("drawable", "");
  const cards = pickCards().map(v => { const d = document.createElement("div"); d.className = "hc h3d-card"; d.setAttribute("drawable", ""); d.innerHTML = cardHTML(v); return d; });
  const placeholder = document.createComment("hcopy");
  copy.replaceWith(placeholder); panel.appendChild(copy);
  canvas.append(panel, ...cards);
  hero.prepend(canvas); hero.classList.add("h3d-on");

  let prog, panelProg, blocks, cloudBuf, cube, quad, atlasTex, nBlocks, nClouds, vaoB, vaoC, vaoQ;
  try {
    prog = shader(gl, BLOCK_VS, BLOCK_FS); panelProg = shader(gl, PANEL_VS, PANEL_FS);
    const mesh = cubeMesh(), isl = island(), cl = clouds();
    nBlocks = isl.length / 6; nClouds = cl.length / 6;
    cube = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cube); gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    const mkVao = data => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, cube);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(3, 1);
      gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 3, gl.FLOAT, false, 24, 12); gl.vertexAttribDivisor(4, 1);
      gl.bindVertexArray(null); return vao;
    };
    vaoB = mkVao(isl); vaoC = mkVao(cl);
    vaoQ = gl.createVertexArray(); gl.bindVertexArray(vaoQ);
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    atlasTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  } catch (e) { console.warn("3D home screen off:", e); placeholder.replaceWith(copy); canvas.remove(); hero.classList.remove("h3d-on"); return; }

  /* one texture per floating panel, filled from the live HTML in the paint event */
  const items = [panel, ...cards].map((el, i) => ({el, i, tex: gl.createTexture(), w: 0, h: 0, lift: 0, liftTo: 0, ready: false}));
  items.forEach(it => {
    gl.bindTexture(gl.TEXTURE_2D, it.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const on = () => { it.liftTo = 1; kick(); }, off = () => { if (!it.el.matches(":hover, :focus-within")){ it.liftTo = 0; kick(); } };
    it.el.addEventListener("pointerenter", on); it.el.addEventListener("pointerleave", off);
    it.el.addEventListener("focusin", on); it.el.addEventListener("focusout", () => setTimeout(off));
  });
  function upload(it){
    const s = canvas.getElementImageDefaultSize(it.el), w = Math.max(1, Math.ceil(s.width)), h = Math.max(1, Math.ceil(s.height));
    gl.bindTexture(gl.TEXTURE_2D, it.tex);
    if (w !== it.w || h !== it.h){ gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); it.w = w; it.h = h; }
    gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, it.el);
    it.ready = true;
  }

  /* ---- sizing ---- */
  let cssW = 1, cssH = 1, dpr = 1;
  const ro = new ResizeObserver(([e]) => {
    cssW = e.contentRect.width; cssH = e.contentRect.height; dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
    items.forEach(it => { it.w = it.h = 0; it.ready = false; });
    kick(true);
  });
  ro.observe(canvas);

  /* ---- motion state ---- */
  let mouseX = 0, mouseY = 0, mx = 0, my = 0, t0 = performance.now(), last = t0, visible = true, raf = false;
  const moving = () => !still.matches;
  const onMove = e => { const r = canvas.getBoundingClientRect(); mouseX = ((e.clientX - r.left) / r.width) * 2 - 1; mouseY = ((e.clientY - r.top) / r.height) * 2 - 1; if (moving()) kick(); };
  hero.addEventListener("pointermove", onMove);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
  io.observe(canvas);
  const onVis = () => { if (!document.hidden) kick(); };
  document.addEventListener("visibilitychange", onVis);
  function kick(force){ if (force || !raf){ raf = true; canvas.requestPaint(); } }

  /* ---- slow-device check: if the scene can't hold ~30fps after it settles, turn it off here and remember that ---- */
  const frames = []; let checked = false;
  function checkSpeed(dt){
    if (checked || !moving()) return;
    frames.push(dt);
    if (frames.length === 40) frames.length = 0;           /* skip the first frames while things load */
    if (frames.length >= 120){
      checked = true;
      const s = frames.slice().sort((a, b) => a - b), med = s[s.length >> 1];
      if (med > 34){ L.store.set("featherapp.home3d", "slow"); undo(); L.toast && L.toast("3D home screen turned off: it was running slowly on this device"); }
    }
  }

  /* ---- layout: where things sit on screen, as fractions of the canvas ---- */
  const FOV = 38 * Math.PI / 180, TAN = Math.tan(FOV / 2);
  /* Layouts (pick one with ?layout=... while we compare them; "side" is the default):
     side   - text panel on the left, island top right, cards fanned under it
     center - island centred behind the text, cards in a row underneath
     orbit  - text panel on the left, cards slowly circling the island on the right
     stage  - island on the left, text panel on the right with the cards in a row below it */
  const LAYOUT = (new URLSearchParams(location.search).get("layout") || hero.dataset.layout || "side");
  hero.dataset.h3dLayout = LAYOUT;
  let orbitA = 0;
  const LAYOUTS = {
    side: () => ({isl: {sx: .74, sy: .34, w: .34}, spots: [
      {sx: .29, sy: .5, d: 10, yaw: .16, roll: 0, ph: 0, s: 1},
      {sx: .6, sy: .7, d: 11, yaw: -.22, roll: -.03, ph: 1.7, s: .78},
      {sx: .735, sy: .74, d: 10.6, yaw: -.3, roll: .02, ph: 3.1, s: .82},
      {sx: .865, sy: .69, d: 11.4, yaw: -.38, roll: .05, ph: 4.4, s: .76}]}),
    center: () => ({isl: {sx: .5, sy: .5, w: .66}, spots: [
      {sx: .5, sy: .36, d: 10, yaw: 0, roll: 0, ph: 0, s: .92},
      {sx: .37, sy: .8, d: 11, yaw: .12, roll: -.02, ph: 1.7, s: .62},
      {sx: .5, sy: .82, d: 10.7, yaw: 0, roll: 0, ph: 3.1, s: .64},
      {sx: .63, sy: .8, d: 11, yaw: -.12, roll: .02, ph: 4.4, s: .62}]}),
    orbit: () => {
      const cx = .755, cy = .5, out = [{sx: .28, sy: .5, d: 10, yaw: .16, roll: 0, ph: 0, s: 1}];
      for (let k = 0; k < 3; k++){
        const a = orbitA + k * Math.PI * 2 / 3, front = (Math.sin(a) + 1) / 2;   /* 1 = nearest the viewer */
        out.push({sx: cx + Math.cos(a) * .165, sy: cy + Math.sin(a) * .27, d: 11.6 - front * 1.6, yaw: -Math.cos(a) * .35, roll: 0, ph: k * 1.9, s: .58 + front * .16, dim: .55 + front * .45});
      }
      return {isl: {sx: cx, sy: cy - .04, w: .3}, spots: out};
    },
    stage: () => ({isl: {sx: .27, sy: .48, w: .42}, spots: [
      {sx: .69, sy: .33, d: 10, yaw: -.14, roll: 0, ph: 0, s: .9},
      {sx: .56, sy: .79, d: 11, yaw: -.08, roll: -.02, ph: 1.7, s: .6},
      {sx: .69, sy: .8, d: 11, yaw: -.14, roll: 0, ph: 3.1, s: .6},
      {sx: .82, sy: .79, d: 11, yaw: -.2, roll: .02, ph: 4.4, s: .6}]})
  };
  const layoutOf = LAYOUTS[LAYOUT] || LAYOUTS.side;
  const at = (sx, sy, d, asp) => [(sx * 2 - 1) * d * TAN * asp, (1 - sy * 2) * d * TAN, -d];

  canvas.onpaint = e => {
    raf = false;
    if (!live) return;
    const now = performance.now(), dt = now - last; last = now;
    const changed = e.changedElements ? [...e.changedElements] : [];
    for (const it of items) if (!it.ready || changed.includes(it.el)) { try { upload(it); } catch (err) { console.warn("3D home screen off:", err); undo(); return; } }
    const mo = moving(), t = mo ? (now - t0) / 1000 : 0;
    const k = mo ? 1 - Math.pow(.001, dt / 1000 * 1.6) : 1;   /* smoothing toward targets, frame-rate independent */
    mx += (mouseX - mx) * k; my += (mouseY - my) * k;
    let settling = Math.abs(mouseX - mx) > .002 || Math.abs(mouseY - my) > .002;
    for (const it of items){ it.lift += (it.liftTo - it.lift) * (mo ? 1 - Math.pow(.0001, dt / 1000 * 2) : 1); if (Math.abs(it.liftTo - it.lift) > .002) settling = true; }

    const W = canvas.width, H = canvas.height, asp = cssW / cssH;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const P = M.persp(FOV, asp, .5, 200);

    /* island: on the right, above the cards, turning slowly */
    if (mo && LAYOUT === "orbit" && !items.some(it => it.liftTo)) orbitA += dt / 1000 * .12;   /* stops while you point at a card */
    const lay = layoutOf(), SPOTS = lay.spots;
    const D = Math.max(40, 30 / (lay.isl.w * 2 * TAN * asp)), c = at(lay.isl.sx, lay.isl.sy, D, asp);
    const MV = M.chain(M.tr(c[0], c[1] + Math.sin(t * .6) * .35, c[2]), M.rx(.42 + my * .04), M.ry(t * .06 + mx * .12 - .5));
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.useProgram(prog.p);
    gl.uniformMatrix4fv(prog.u.uP, false, P); gl.uniformMatrix4fv(prog.u.uMV, false, MV);
    gl.uniform3f(prog.u.uScale, 1, 1, 1); gl.uniform1f(prog.u.uTiles, TILES); gl.uniform1f(prog.u.uAlpha, 1); gl.uniform1f(prog.u.uTime, t);
    gl.uniform3f(prog.u.uHaze, .2, .16, .3); gl.uniform2f(prog.u.uFog, D - 10, D + 30);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex); gl.uniform1i(prog.u.uTex, 0);
    gl.bindVertexArray(vaoB); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nBlocks);
    /* clouds drift around it, see-through */
    const CM = M.mul(MV, M.ry(t * .02));
    gl.uniformMatrix4fv(prog.u.uMV, false, CM); gl.uniform1f(prog.u.uAlpha, .6); gl.uniform3f(prog.u.uScale, 1.6, .7, 1.6);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.bindVertexArray(vaoC); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nClouds);
    gl.depthMask(true);

    /* floating HTML panels, far ones first so the nearest is on top for both drawing and clicks */
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.useProgram(panelProg.p); gl.bindVertexArray(vaoQ);
    const vp = M.chain(M.tr(cssW / 2, cssH / 2, 0), M.sc(cssW / 2, -cssH / 2, 1));   /* clip space -> canvas CSS pixels */
    const order = items.slice().sort((a, b) => (SPOTS[b.i].d - b.lift) - (SPOTS[a.i].d - a.lift));
    for (const it of order){
      if (!it.ready) continue;
      const sp = SPOTS[it.i], ew = it.el.offsetWidth, eh = it.el.offsetHeight;
      const d = sp.d - it.lift * .8, p = at(sp.sx, sp.sy, sp.d, asp);
      p[0] *= d / sp.d; p[1] *= d / sp.d; p[2] = -d;
      const px = 2 * d * TAN / cssH * sp.s;                 /* world units per element pixel, so 1px looks like ~1px */
      const bob = mo ? Math.sin(t * .9 + sp.ph) * .08 : 0;
      const Mdl = M.chain(M.tr(p[0], p[1] + bob, p[2]),
        M.ry(sp.yaw * (1 - it.lift * .6) + mx * .07), M.rx(my * .05 + (mo ? Math.sin(t * .7 + sp.ph) * .015 : 0)), M.rz(sp.roll * (1 - it.lift)),
        M.sc(px, -px, px), M.tr(-ew / 2, -eh / 2, 0));       /* element pixels (y down) -> centred, y up */
      const MVP = M.mul(P, Mdl);
      gl.uniformMatrix4fv(panelProg.u.uMVP, false, MVP); gl.uniform2f(panelProg.u.uSize, ew, eh); gl.uniform1f(panelProg.u.uAlpha, sp.dim ? Math.min(1, sp.dim + it.lift) : 1);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.tex); gl.uniform1i(panelProg.u.uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      canvas.updateElementGeometry(it.el, {canvasTransform: DOMMatrix.fromFloat32Array(M.mul(vp, MVP))});
    }
    gl.bindVertexArray(null);

    if (mo) checkSpeed(dt);
    if (live && visible && !document.hidden && (mo || settling)) kick();
  };

  function undo(){
    live = null;
    try { ro.disconnect(); io.disconnect(); } catch (e) {}
    hero.removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", onVis);
    canvas.onpaint = null;
    placeholder.replaceWith(copy);
    canvas.remove(); hero.classList.remove("h3d-on");
    const lose = gl.getExtension("WEBGL_lose_context"); lose && lose.loseContext();
  }
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); if (live) undo(); });
  live = {undo, kick, items};
  window.Home3D.live = live;
  kick(true);
}
function stop(){ if (live) live.undo(); }
function sync(){ allowed() ? start() : stop(); }
wide.addEventListener("change", sync);
still.addEventListener("change", () => live && live.kick(true));
new MutationObserver(sync).observe(de, {attributes: true, attributeFilter: ["class"]});   /* Performance mode turned on */
window.Home3D.start = start; window.Home3D.stop = stop;
/* after the fonts load, so the first snapshot of the panels has the right text */
(document.fonts ? document.fonts.ready : Promise.resolve()).then(sync);
})();
