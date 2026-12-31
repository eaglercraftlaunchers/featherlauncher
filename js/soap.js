/* Soap bubble buttons, on every page. Written for FeatherLauncher. The look is inspired by reactdrops.dev's Soap Bubble;
   none of its code is used here.

   How it stays light: one shared graphics context draws the film for every button that is on screen into one sheet, and
   each button gets its piece on a small canvas behind its text. Resting bubbles drift at about 15 frames a second, only
   a hovered or pressed one runs at full speed. If drawing turns out slow on this computer, resting bubbles hold still.
   Nothing moves while the tab is hidden, a game is running or "reduce motion" is on.
   html.soap is set while it's on. In Performance mode, or without a graphics chip, it's off and every button is the normal one. */
(() => {
const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion:reduce)");
/* what counts as a button. Left alone: picture cards, plain text links, rows in menus and lists, dropdown fields and on/off switches */
const YES = "button,.btn,a.ibtn,a.sdet,a.sjoin,a.back,a.vinst,a.mgo,a.gb-btn,a.hplay,a.hpbtn,a.srplay,a.gplay,a.fplay";
const NO = ".gart,.bgopt,.skpre button,.flinks button,.rlink,.dd,.tog,.mlist button,.gb-menu button,.srlist button,.back.label,[data-nosoap]";
const PAD = 8;              /* room around a button for the bubble to stretch into */
const IDLE = 66;            /* ms between frames while nothing jiggles */
const VS = "attribute vec2 a;varying vec2 p;uniform vec2 box;void main(){p=a*box;gl_Position=vec4(a,0.,1.);}";
const FS = `precision highp float;
varying vec2 p;             /* css pixels from the button's middle, up is positive */
uniform float t,seed,px,r;  /* seconds, per-bubble offset, size of one screen pixel, corner radius */
uniform vec2 hs;            /* half the button's size */
uniform vec4 w;             /* wobble: stretch, direction, ripple, swell */
uniform vec4 tint;          /* the button's own color, and how strong */
float h(vec2 v){v=fract(v*vec2(.1031,.1130));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x*7.13);}
float n2(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 v){return n2(v)*.6+n2(v*2.1+7.)*.4;}
void main(){
  float m=min(hs.x,hs.y),a=atan(p.y/hs.y,p.x/hs.x),c2=cos(2.*w.y)*w.x;
  vec2 H=hs+m*vec2(w.w+c2,w.w-c2);
  float R=min(r,min(H.x,H.y));
  vec2 k=abs(p)-H+R;
  float sd=length(max(k,0.))+min(max(k.x,k.y),0.)-R-m*w.z*cos(3.*a+seed);
  float mask=1.-smoothstep(-px,px*.3,sd);
  if(mask<=0.){gl_FragColor=vec4(0.);return;}
  float bevel=min(m,26.),d=clamp(1.+sd/bevel,0.,1.);     /* 0 in the clear middle, 1 at the edge */
  vec2 nrm=max(k.x,k.y)>0.?normalize(max(k,0.)+1e-4):(k.x>k.y?vec2(1,0):vec2(0,1));
  nrm*=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.);
  float nz=sqrt(max(0.,1.-d*d)),rim=pow(1.-nz,2.4);
  /* film thickness in nm: runs thinner at the top, stirred by slow swirls */
  float wide=clamp(max(hs.x,hs.y)/m-1.,0.,1.);   /* longer buttons get longer, calmer swirls */
  vec2 q=p/min(m,30.),s=q*mix(vec2(1.),vec2(.35,.55),wide)+seed;
  s+=1.3*vec2(fbm(s+t*.13),fbm(s.yx-t*.11+4.));
  float th=500.-170.*clamp(q.y,-1.,1.)+300.*(fbm(s+vec2(t*.07,-t*.05))-.5);
  float path=2.*1.33*th*sqrt(1.-(1.-nz*nz)/1.77);
  vec3 film=.5-.5*cos(6.2832*path/vec3(640.,540.,450.));
  film=clamp(mix(vec3(dot(film,vec3(.33))),film,.95)*.40+.58,0.,1.);   /* pale, like a clean bubble rather than oil */
  /* clear middle (or the button's own color) so the words stay readable; the film is a thin pale edge */
  float al=mix(.24,.94,tint.a);
  vec3 c=mix(vec3(.10,.09,.14),tint.rgb,tint.a)*al+film*(.06+.12*smoothstep(.35,1.,d))*(1.-.4*tint.a);
  float edge=clamp(rim*.45+.40*smoothstep(1.-2.2/bevel,1.,d),0.,1.)*mix(.85,.75,tint.a);
  al+=(1.-al)*edge;
  c=mix(c,film,edge);
  /* light: a soft streak at the top left corner, its smaller reflection at the bottom right */
  float dir=dot(nrm,normalize(vec2(-.6,.8)));
  float arc=smoothstep(.82,1.,dir)*smoothstep(.62,.76,d)*(1.-smoothstep(.80,.92,d));
  float low=smoothstep(.86,1.,-dir)*smoothstep(.70,.80,d)*(1.-smoothstep(.82,.92,d));
  c+=arc*.8+low*.5;
  al=clamp(max(al,max(max(c.r,c.g),c.b)),0.,1.);
  gl_FragColor=vec4(min(c,vec3(al)),al)*mask;
}`;

let sheet, gl, U, dead = false, on = false, still = false, timer = 0, raf = 0, last = 0, cost = 0, count = 0;
const all = new Map(), seen = new Set();   /* every bubble by its button, and the ones on screen */

function setup(){
  sheet = window.OffscreenCanvas ? new OffscreenCanvas(1024, 256) : document.createElement("canvas");
  /* a computer that would have to draw this without its graphics chip keeps the normal buttons */
  try { gl = sheet.getContext("webgl", {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
    powerPreference: "low-power", failIfMajorPerformanceCaveat: true}); } catch (e) {}
  if (!gl || !window.IntersectionObserver || !window.ResizeObserver) return false;
  const pr = gl.createProgram();
  for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]){
    const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)){ console.warn("[soap]", gl.getProgramInfoLog(pr)); return false; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  U = {}; for (const k of ["box", "t", "seed", "px", "r", "hs", "w", "tint"]) U[k] = gl.getUniformLocation(pr, k);
  /* the graphics chip was reset (sleep, driver update): normal buttons until the next page */
  sheet.addEventListener("webglcontextlost", () => { dead = true; sync(); });
  return true;
}

/* ---------- finding buttons and reading their own look ---------- */
const nums = s => (s.match(/[\d.]+/g) || []).map(Number);
let accent = [.6, .5, 1];
function readAccent(){
  const m = /#(\w\w)(\w\w)(\w\w)/.exec(getComputedStyle(root).getPropertyValue("--acc2"));
  if (m) accent = m.slice(1).map(x => parseInt(x, 16) / 255);
}
/* buttons keep their meaning: the green ones stay green, red stays red, the picked tab stays lit */
function look(b){
  const cs = getComputedStyle(b.el), [R, G, B, A = 1] = nums(cs.backgroundColor), rad = cs.borderTopLeftRadius;
  const hi = Math.max(R, G, B), color = hi - Math.min(R, G, B) > 45 && A > .1;
  const picked = b.el.matches("[aria-pressed=true],[aria-selected=true],[aria-checked=true],[aria-current]") && !b.el.matches(".fav");
  b.tint = color ? [R / 255, G / 255, B / 255, A > .5 ? .92 : .3] : picked ? [...accent, .38] : [0, 0, 0, 0];
  b.r = rad.endsWith("%") ? 999 : parseFloat(rad) || 0;
  b.pos = cs.position === "static" ? "s" : "p";
}
function readAll(list){   /* all the reading first, then all the writing, so the page is only laid out once */
  if (!list.length) return;
  list.forEach(b => { b.el.removeAttribute("data-soap"); b.el.setAttribute("data-soap-read", ""); });
  list.forEach(look);
  list.forEach(b => { b.el.removeAttribute("data-soap-read"); b.el.setAttribute("data-soap", b.pos); });
}
const io = window.IntersectionObserver && new IntersectionObserver(es => {
  for (const e of es){ const b = all.get(e.target); if (!b) continue; if (e.isIntersecting) seen.add(b), b.stale = true; else seen.delete(b); }
  wake();
}, {rootMargin: "60px"});
const ro = window.ResizeObserver && new ResizeObserver(es => { for (const e of es){ const b = all.get(e.target); if (b) b.size = true, b.stale = true; } wake(); });
let next = 0;
function add(els){
  const fresh = [];
  for (const el of els){
    if (all.has(el) || !el.matches(YES) || el.matches(NO)) continue;
    el.querySelectorAll(".soapcv").forEach(c => c.remove());   /* left over from copied markup */
    const cv = document.createElement("canvas"); cv.className = "soapcv"; cv.setAttribute("aria-hidden", "true");
    const b = {el, cv, g: cv.getContext("2d"), seed: next++ * 3.7 % 60 + 1, x: 0, v: 0, sw: 0, sv: 0, ang: 0, size: true, stale: true};
    all.set(el, b); fresh.push(b);
  }
  readAll(fresh);
  fresh.forEach(b => { b.el.appendChild(b.cv); io.observe(b.el); ro.observe(b.el); });
}
function drop(b){
  all.delete(b.el); seen.delete(b); io.unobserve(b.el); ro.unobserve(b.el);
  b.cv.remove(); b.el.removeAttribute("data-soap"); move(b, true);
}
const STATE = ["class", "aria-pressed", "aria-selected", "aria-checked", "aria-current"];
const mo = new MutationObserver(ms => {
  const add1 = new Set(), re = new Set(); let gone = false;
  for (const m of ms){
    if (m.type === "attributes"){ const b = all.get(m.target); if (b) re.add(b); continue; }
    if (m.removedNodes.length) gone = true;
    const own = m.target.closest && all.get(m.target.closest("[data-soap]"));
    if (own && own.cv.parentNode !== own.el){   /* the page rewrote the button's words */
      own.el.querySelectorAll(".soapcv").forEach(c => c.remove()); own.el.appendChild(own.cv);
    }
    for (const n of m.addedNodes) if (n.nodeType === 1 && n.className !== "soapcv"){ add1.add(n); n.querySelectorAll(YES).forEach(e => add1.add(e)); }
  }
  if (gone) for (const b of [...all.values()]) if (!b.el.isConnected) drop(b);
  if (add1.size) add(add1);
  const list = [...re].filter(b => b.el.isConnected);
  if (list.length){ readAll(list); list.forEach(b => { b.stale = true; }); }
  if (add1.size || list.length) wake();
});
const watch = () => mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: STATE});

/* ---------- jiggle ---------- */
/* two springs per bubble: x stretches it back and forth, sw swells it while pressed. Returns true while moving. */
function step(b, dt){
  const to = b.down ? .1 : 0;
  for (let n = Math.ceil(dt / .008), s = dt / n; n > 0; n--){
    b.v += (-420 * b.x - 7 * b.v) * s; b.x += b.v * s;
    b.sv += (-500 * (b.sw - to) - 15 * b.sv) * s; b.sw += b.sv * s;
  }
  if (Math.abs(b.x) + Math.abs(b.v) / 20 + Math.abs(b.sw - to) + Math.abs(b.sv) / 20 > .002) return true;
  b.x = b.v = b.sv = 0; b.sw = to; return false;
}
/* the icon and labels move with the bubble. "scale" leaves any transform of their own alone */
function move(b, reset){
  const c = Math.cos(2 * b.ang) * b.x, v = reset || !b.x && !b.sw ? "" : `${(1 + b.sw + c).toFixed(3)} ${(1 + b.sw - c).toFixed(3)}`;
  for (const k of b.el.children) if (k !== b.cv && !k.classList.contains("rdot")) k.style.scale = v;
}

/* ---------- drawing ---------- */
const busy = () => root.classList.contains("gaming");
function draw(now){
  raf = 0;
  const t0 = performance.now(), dpr = Math.min(devicePixelRatio || 1, 2);
  const idle = !still && !calm.matches && !busy(), due = idle && now - last >= IDLE - 12;
  if (due || !idle) last = now;
  let moving = false; const list = [];
  for (const b of seen){
    const was = b.live; b.live = !calm.matches && (b.live || b.kick) && step(b, Math.min(.05, Math.max(.001, (now - (b.at || now - 16)) / 1000)));
    b.at = b.live ? now : 0; b.kick = false; moving = moving || b.live;
    if (b.live || was) move(b);
    if (b.live || was || b.stale || due) list.push(b);
  }
  /* sizes: read together, then set */
  for (const b of list) if (b.size){ b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; b.bl = b.el.clientLeft; b.bt = b.el.clientTop; }
  const W = 1024 * dpr, jobs = []; let x = 0, y = 0, row = 0;
  for (const b of list){
    if (!b.w || !b.h) continue;
    const cw = Math.ceil((b.w + PAD * 2) * dpr), ch = Math.ceil((b.h + PAD * 2) * dpr);
    if (b.size || b.cv.width !== cw || b.cv.height !== ch){
      b.size = false; if (b.cv.width !== cw) b.cv.width = cw; if (b.cv.height !== ch) b.cv.height = ch;
      b.cv.style.cssText = `left:${-PAD - b.bl}px;top:${-PAD - b.bt}px;width:${cw / dpr}px;height:${ch / dpr}px`;
    }
    if (cw > W) continue;
    if (x + cw > W){ x = 0; y += row; row = 0; }
    jobs.push([b, x, y, cw, ch]); x += cw; row = Math.max(row, ch); b.stale = false;
  }
  const H = y + row;
  if (jobs.length){
    if (sheet.width !== W) sheet.width = W;
    if (sheet.height < H || sheet.height > H * 4) sheet.height = Math.min(4096, Math.ceil(H / 128) * 128);
    const t = Date.now() / 1000 % 4000;   /* the clock, not the page's age, so the colors carry on when you change page */
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.t, t); gl.uniform1f(U.px, 1 / dpr);
    for (const [b, jx, jy, cw, ch] of jobs){
      gl.viewport(jx, sheet.height - jy - ch, cw, ch);
      gl.uniform2f(U.box, cw / dpr / 2, ch / dpr / 2); gl.uniform2f(U.hs, b.w / 2, b.h / 2);
      gl.uniform1f(U.r, Math.min(b.r, b.w / 2, b.h / 2)); gl.uniform1f(U.seed, b.seed);
      gl.uniform4f(U.w, b.x, b.ang, b.x * .3, b.sw); gl.uniform4fv(U.tint, b.tint);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    const pic = sheet.transferToImageBitmap ? sheet.transferToImageBitmap() : sheet;
    for (const [b, jx, jy, cw, ch] of jobs){ b.g.globalCompositeOperation = "copy"; b.g.drawImage(pic, jx, jy, cw, ch, 0, 0, cw, ch); }
    if (pic.close) pic.close();
    /* too slow here (after a few frames to warm up): resting bubbles stop drifting, hover and press still jiggle */
    if (due && ++count > 8){ cost = cost ? cost * .9 + (performance.now() - t0) * .1 : performance.now() - t0; if (count > 24 && cost > 7) still = true; }
  }
  if (moving) raf = requestAnimationFrame(draw);
  else if (idle && !still && seen.size) timer = setTimeout(() => { timer = 0; raf = requestAnimationFrame(draw); }, IDLE - 8);
}
function stop(){ clearTimeout(timer); cancelAnimationFrame(raf); timer = raf = 0; }
function wake(){ if (!on || document.hidden || raf) return; clearTimeout(timer); timer = 0; raf = requestAnimationFrame(draw); }

/* bubbles or normal buttons, whenever something that decides it changes */
function sync(){
  let want = !dead && !root.classList.contains("lite");
  if (want && !gl && !setup()){ dead = true; want = false; }
  if (want === on) return;
  on = want; root.classList.toggle("soap", on);
  if (on){ readAccent(); add(document.querySelectorAll(YES)); watch(); wake(); }
  else { stop(); mo.disconnect(); [...all.values()].forEach(drop); }
}

function kick(b, e, v){
  if (calm.matches || busy()) return;
  const r = b.el.getBoundingClientRect();
  b.ang = r.width > r.height * 1.6 ? 0 : Math.atan2(r.top + r.height / 2 - e.clientY, e.clientX - r.left - r.width / 2);
  b.v += v; b.kick = true; wake();
}
const find = e => { const el = e.target.closest && e.target.closest("[data-soap]"); return el && all.get(el); };
document.addEventListener("pointerover", e => { const b = find(e); if (b && !b.el.contains(e.relatedTarget) && e.pointerType !== "touch") kick(b, e, -2.2); });
document.addEventListener("pointerdown", e => { const b = find(e); if (b && !b.el.disabled){ b.down = true; kick(b, e, -2.6); } });
const up = () => all.forEach(b => { if (b.down){ b.down = false; if (!calm.matches && !busy()){ b.v += 1.6; b.kick = true; } wake(); } });
for (const k of ["pointerup", "pointercancel", "dragend"]) addEventListener(k, up);

let theme = root.dataset.theme || "";
new MutationObserver(() => {   /* Performance mode, theme, or a game starting */
  sync();
  const t = root.dataset.theme || "";
  if (on && t !== theme){ readAccent(); readAll([...all.values()]); all.forEach(b => { b.stale = true; }); }
  theme = t; wake();
}).observe(root, {attributes: true, attributeFilter: ["class", "data-theme"]});
calm.addEventListener("change", wake);
document.addEventListener("visibilitychange", () => document.hidden ? stop() : wake());
addEventListener("resize", () => { all.forEach(b => { b.stale = true; }); wake(); });
sync();
})();
