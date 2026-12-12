/* ============================================================
   3D FEATHER (Home page hero)
   Turns the pixel feather next to the hero text into real 3D blocks: it's built from the squares in
   images/feather-hero.svg, drawn with WebGL 2, floats like before, sways slowly, tilts toward the mouse and
   does a spin when you point at it. The rest of the home page is unchanged.
   The flat picture stays (nothing changes) when any of these is true:
     - no WebGL 2, or the feather picture couldn't be read
     - Performance mode is on (html.lite)
     - reduced motion is asked for
     - it ran too slowly here before ("featherapp.feather3d" = "slow", set by the frame check below)
   ============================================================ */
(function(){
"use strict";
const box = document.querySelector(".hfeather"), img = box && box.querySelector(".hf-img");
if (!box || !img || typeof WebGL2RenderingContext === "undefined") return;
const de = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)");
const store = {get(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }};
const allowed = () => !de.classList.contains("lite") && !still.matches && store.get("featherapp.feather3d") !== "slow";

/* ---------- read the feather's squares (front faces) from the SVG ---------- */
let cellsP = null;
function cells(){
  return cellsP || (cellsP = fetch(img.src).then(r => r.text()).then(t => {
    const doc = new DOMParser().parseFromString(t, "image/svg+xml"), out = [];
    doc.querySelectorAll("rect").forEach(r => {
      const x = +r.getAttribute("x"), y = +r.getAttribute("y"), w = +r.getAttribute("width"), f = r.getAttribute("fill") || "";
      const m = /^#([0-9a-f]{6})$/i.exec(f); if (!m || !w) return;
      const n = parseInt(m[1], 16);
      out.push({gx: Math.round((x - 4) / w), gy: Math.round((y - 4) / w), c: [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]});
    });
    if (out.length < 10) throw new Error("no squares");
    return out;
  }));
}

/* ---------- small matrix helpers (column-major) ---------- */
const M = {
  id(){ const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(a, b){ const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o; },
  persp(fov, asp, n, f){ const t = 1 / Math.tan(fov / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; },
  tr(x, y, z){ const m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
  rx(a){ const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
  ry(a){ const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
  rz(a){ const m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
};

const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNorm;
layout(location=2) in vec3 iPos; layout(location=3) in vec3 iCol;
uniform mat4 uP, uM; uniform float uDepth;
out vec3 vCol; out vec3 vN; out float vFront;
void main(){
  vec3 p = aPos; p.z *= uDepth;
  gl_Position = uP * uM * vec4(p + iPos, 1.0);
  vN = mat3(uM) * aNorm; vCol = iCol; vFront = abs(aNorm.z);
}`;
const FS = `#version 300 es
precision mediump float;
in vec3 vCol; in vec3 vN; in float vFront;
uniform vec3 uLight;
out vec4 o;
void main(){
  vec3 n = normalize(vN);
  float l = .68 + .34 * max(dot(n, uLight), 0.0);
  vec3 c = vCol * mix(.72, 1.0, vFront) * l;          /* sides a little darker, like the flat picture */
  c += vec3(.79, .72, 1.0) * pow(max(dot(n, normalize(uLight + vec3(0, 0, 1))), 0.0), 24.0) * .18 * vFront;  /* soft purple shine */
  o = vec4(c, 1.0);
}`;
function cube(){
  const F = [[[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]],
    [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]],
    [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]]], out = [];
  for (const [n, c] of F) for (const i of [0, 1, 2, 0, 2, 3]) out.push(c[i][0] - .5, c[i][1] - .5, c[i][2] - .5, ...n);
  return new Float32Array(out);
}

let live = null;
async function start(){
  if (live || !allowed()) return;
  let list; try { list = await cells(); } catch (e) { return; }
  if (live || !allowed()) return;
  const canvas = document.createElement("canvas");
  canvas.className = "hf-3d"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", {antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power"});
  if (!gl) return;
  let prog;
  try {
    prog = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]){
      const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn("3D feather off:", e); return; }
  const U = n => gl.getUniformLocation(prog, n), uP = U("uP"), uM = U("uM"), uDepth = U("uDepth"), uLight = U("uLight");

  /* centre the feather on its squares */
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  list.forEach(c => { x0 = Math.min(x0, c.gx); x1 = Math.max(x1, c.gx); y0 = Math.min(y0, c.gy); y1 = Math.max(y1, c.gy); });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, span = Math.max(x1 - x0, y1 - y0) + 1;
  const inst = new Float32Array(list.length * 6);
  list.forEach((c, i) => inst.set([c.gx - cx, cy - c.gy, 0, ...c.c], i * 6));

  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, cube(), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(2, 1);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 24, 12); gl.vertexAttribDivisor(3, 1);
  gl.bindVertexArray(null);

  box.appendChild(canvas); box.classList.add("hf-on");

  let size = 1;
  const ro = new ResizeObserver(([e]) => {
    size = e.contentRect.width; const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.max(1, Math.round(size * dpr)); frame();
  });
  ro.observe(canvas);

  /* motion: float (same 6s rhythm as the flat one), slow sway, tilt toward the pointer, a spin when pointed at */
  let mouseX = 0, mouseY = 0, mx = 0, my = 0, spin = 0, spinFrom = -1, raf = 0, visible = true, last = performance.now();
  const t0 = last, hero = box.closest(".hhero") || document;
  const onMove = e => { const r = box.getBoundingClientRect(); mouseX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)); mouseY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2)); };
  const onEnter = () => { if (spinFrom < 0) spinFrom = performance.now(); };
  hero.addEventListener("pointermove", onMove); box.addEventListener("pointerenter", onEnter);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }); io.observe(box);
  const onVis = () => loop(); document.addEventListener("visibilitychange", onVis);

  const frames = []; let checked = false;
  function frame(){
    const now = performance.now(), dt = Math.min(100, now - last), t = (now - t0) / 1000; last = now;
    const k = 1 - Math.pow(.02, dt / 1000);
    mx += (mouseX - mx) * k; my += (mouseY - my) * k;
    if (spinFrom >= 0){ const p = Math.min(1, (now - spinFrom) / 1100); spin = (1 - Math.pow(1 - p, 3)) * Math.PI * 2; if (p >= 1){ spinFrom = -1; spin = 0; } }
    const W = canvas.width; gl.viewport(0, 0, W, W);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    gl.useProgram(prog);
    const fov = 30 * Math.PI / 180, dist = span / .74 / (2 * Math.tan(fov / 2));   /* the feather fills ~74% of the box, like the picture */
    const floatY = Math.sin(t * Math.PI * 2 / 6) * (16 / size) * span / .74;      /* up and down 16px every 6s */
    const m = [M.tr(0, floatY, -dist), M.rx(-my * .22 + Math.sin(t * .7) * .05), M.ry(Math.sin(t * .45) * .45 + mx * .5 + spin), M.rz(Math.sin(t * .6) * .03)].reduce(M.mul);
    gl.uniformMatrix4fv(uP, false, M.persp(fov, 1, dist * .3, dist * 3)); gl.uniformMatrix4fv(uM, false, m);
    gl.uniform1f(uDepth, 1.1); gl.uniform3f(uLight, -.35, .55, .76);
    gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, list.length); gl.bindVertexArray(null);
    /* slow-device check: once it settles, if it can't hold ~30fps, go back to the flat picture and remember */
    if (!checked){ frames.push(dt); if (frames.length === 30) frames.length = 0;
      if (frames.length >= 120){ checked = true; const s = frames.slice().sort((a, b) => a - b); if (s[s.length >> 1] > 34){ store.set("featherapp.feather3d", "slow"); stop(); } } }
  }
  function loop(){
    if (raf || !live || !visible || document.hidden) return;
    raf = requestAnimationFrame(() => { raf = 0; if (!live) return; frame(); loop(); });
  }
  function stop(){
    if (!live) return; live = null;
    cancelAnimationFrame(raf); raf = 0; ro.disconnect(); io.disconnect();
    hero.removeEventListener("pointermove", onMove); box.removeEventListener("pointerenter", onEnter); document.removeEventListener("visibilitychange", onVis);
    box.classList.remove("hf-on"); canvas.remove();
    const lose = gl.getExtension("WEBGL_lose_context"); lose && lose.loseContext();
  }
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); stop(); });
  live = {stop};
  window.Feather3D = {live};
  last = performance.now(); loop();
}
function sync(){ allowed() ? start() : live && live.stop(); }
still.addEventListener("change", sync);
new MutationObserver(sync).observe(de, {attributes: true, attributeFilter: ["class"]});   /* Performance mode turned on */
sync();
})();
