/*!
Soap bubble film renderer (Bubble UI 0.1.0) from https://reactdrops.dev/components/button/soap-bubble
Part of the FeatherLauncher website, used under the license below. Not offered for reuse: get it from reactdrops.dev.
Changed for FeatherLauncher: only the renderer is included (no React components), every host counts as a button,
and it can't take pictures of the page. js/soap.js puts it on the launcher's buttons.

ReactDrops Component License 1.0

Copyright (c) 2026 ReactDrops

1. Scope and definitions

This license applies to ReactDrops software and associated documentation that
expressly carry this license or are distributed under a LICENSE file containing
it (the "Software"). "Licensor" means the copyright holder granting rights in
the Software, and only to the extent that holder has authority to grant them.
"You" means the individual or entity exercising these rights.

An "End Product" is a website, application, service, or other finished project
whose primary purpose is something other than providing reusable components,
source code, templates, or development assets to others.

2. Permitted uses

Subject to this license, Licensor grants You a worldwide, non-exclusive,
royalty-free license to use, copy, modify, and incorporate the Software into
unlimited personal, internal, and commercial End Products. You may charge for
End Products, subscriptions, development services, and work for clients.

You may distribute the Software as an integrated part of an End Product,
including in browser-delivered JavaScript. You may provide End Product source
code to a client, and share the Software with employees and contractors who
need it to develop or maintain End Products. Those recipients may use the
Software for those purposes subject to this license. This permission does not
authorize them to redistribute the Software as a reusable development asset.

3. Restricted redistribution

Unless You obtain separate written permission from Licensor, You may not sell,
sublicense, publish, share, or otherwise redistribute the Software, or a
substantial portion of it, whether unchanged or modified:

(a) as a standalone component, component library, UI kit, source-code bundle,
    registry, or other collection of reusable development assets;
(b) as part of a theme, template, starter project, or similar product offered
    to multiple recipients for reuse in their own projects; or
(c) through a builder or generation service that offers the Software as
    reusable blocks or source-code exports for others' projects.

These restrictions apply to paid and free redistribution. Renaming, restyling,
repackaging, translating, or modifying the Software does not remove them.
Building separate finished websites or applications for multiple clients is
permitted; offering a reusable template or kit containing the Software is not.

Public source-code hosting by Licensor is not permission to republish the
Software under another license. This license does not override any separate
rights granted directly by Licensor or applicable code-hosting terms.

4. Notices and ownership

Retain this license and applicable copyright and third-party notices in source
copies of the Software and permitted source distributions. No visible credit
or ReactDrops logo is required in an End Product's user interface.

Licensor retains ownership of its Software. You retain rights in Your own
contributions, subject to the license for any incorporated Software. No rights
to trademarks, trade names, or logos are granted by this license.

5. Third-party materials and separate grants

Dependencies, fonts, images, videos, and other third-party materials remain
subject to their respective licenses. Separately identified third-party code
is licensed under its stated terms, and these restrictions do not limit rights
granted by its copyright holders. Retain all required third-party notices.
Demo media are not licensed by this document; obtain Your own permission or
replace them with media You are entitled to use.

This license does not revoke rights granted under other valid licenses. It does
not assert ownership of third-party work or grant rights Licensor lacks.

6. Termination

The permissions granted here continue unless terminated for a material breach.
If You fail to cure a material breach within 30 days after receiving written
notice from Licensor, Your permissions terminate. On termination, cease uses
and distributions requiring this license. Rights under independently granted
licenses and rights that applicable law does not allow to be restricted remain
unaffected. Sections 3 through 7 survive termination.

7. Disclaimer

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. TO THE MAXIMUM EXTENT
PERMITTED BY APPLICABLE LAW, LICENSOR AND CONTRIBUTORS SHALL NOT BE LIABLE FOR
ANY CLAIM, DAMAGES, OR OTHER LIABILITY, WHETHER IN CONTRACT, TORT, OR OTHERWISE,
ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR ITS USE.

This license does not limit rights or exceptions that applicable law makes
non-waivable. No other permissions are granted by implication.
*/
var SoapBubble=(()=>{var ht=Object.defineProperty;var Ho=Object.getOwnPropertyDescriptor;var _o=Object.getOwnPropertyNames;var Do=Object.prototype.hasOwnProperty;var Uo=(e,o,a)=>()=>{if(a)throw a[0];try{return e&&(o=e(e=0)),o}catch(r){throw a=[r],r}};var Dt=(e,o)=>{for(var a in o)ht(e,a,{get:o[a],enumerable:!0})},No=(e,o,a,r)=>{if(o&&typeof o=="object"||typeof o=="function")for(let t of _o(o))!Do.call(e,t)&&t!==a&&ht(e,t,{get:()=>o[t],enumerable:!(r=Ho(o,t))||r.enumerable});return e};var qo=e=>No(ht({},"__esModule",{value:!0}),e);var Ke={};Dt(Ke,{getFontEmbedCSS:()=>Vo,toCanvas:()=>Ko});var Ko,Vo,Ve=Uo(()=>{Ko=()=>Promise.reject(new Error("no page capture")),Vo=()=>Promise.resolve("")});var ua={};Dt(ua,{createSoapBubbleRenderer:()=>Bo,normalizeSoapBubble:()=>Lo});var xe=[768,48];function Jo(e){let o=(a,r,t)=>{let l=(e-a)*(e<a?r:t);return Math.exp(-.5*l*l)};return[.362*o(442,.0624,.0374)+1.056*o(599.8,.0264,.0323)-.065*o(501.1,.049,.0382),.821*o(568.8,.0213,.0247)+.286*o(530.9,.0613,.0322),1.217*o(437,.0845,.0278)+.681*o(459,.0385,.0725)]}function Xo(){let t=new Float32Array(16),l=new Float32Array(16),d=new Float32Array(48),u=[0,0,0];for(let n=0;n<16;n++){let i=385+(n+.5)*20.625,[c,B,O]=Jo(i),N=[3.2406*c-1.5372*B-.4986*O,-.9689*c+1.8758*B+.0415*O,.0557*c-.204*B+1.057*O];t[n]=i,l[n]=20.625/i;for(let b=0;b<3;b++)d[n*3+b]=N[b],u[b]+=N[b]}for(let n=0;n<16;n++)for(let i=0;i<3;i++)d[n*3+i]/=u[i];return{lambda:t,bandwidth:l,weights:d}}var ve=1.333,Ut=(e,o)=>2*e*(1-o)/(1+e*e-2*e*o);function Nt(){let{lambda:e,bandwidth:o,weights:a}=Xo(),[r,t]=xe,l=e.length,d=new Float32Array(r*t*4),u=new Float64Array(r*3);for(let n=0;n<t;n++){let i=Math.max(1e-4,n/(t-1)),c=1-i*i,B=Math.sqrt(Math.max(0,1-c/(ve*ve))),O=(i-ve*B)/(i+ve*B),N=(ve*i-B)/(ve*i+B),b=O*O,z=N*N,L=4*Math.PI*ve*3e3*B/(r-1);u.fill(0);for(let C=0;C<l;C++){let k=L/e[C],I=.5*k*o[C],y=Math.cos(k),A=Math.sin(k),Q=Math.cos(I),re=Math.sin(I),le=a[C*3],W=a[C*3+1],Z=a[C*3+2],q=1,w=0,E=1,g=0;for(let M=0;M<r;M++){let P=M*I,J=P<.001?1:g/P,X=q*J,T=.5*(Ut(b,X)+Ut(z,X));u[M*3]+=T*le,u[M*3+1]+=T*W,u[M*3+2]+=T*Z;let K=q;q=K*y-w*A,w=w*y+K*A;let he=E;E=he*Q-g*re,g=g*Q+he*re}}let R=n*r*4;for(let C=0;C<u.length;C+=3)d[R++]=Math.max(0,u[C]),d[R++]=Math.max(0,u[C+1]),d[R++]=Math.max(0,u[C+2]),d[R++]=1}return d}var ft=8,Fe=64,Jt=`#version 300 es
layout(location = 0) in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,Xe=`#version 300 es
precision highp float;

#define FILM_MAX ${3e3.toFixed(1)}
#define NOISE_PERIOD ${ft.toFixed(1)}
#define PI 3.14159265

uniform vec2 uResolution;      // drawing buffer, device pixels
uniform vec2 uCenter;          // bubble centre, device pixels from the bottom left
uniform float uRadius;         // short half side, device pixels
uniform vec2 uExtent;          // half size in radii (x >= 1 for a pill)
uniform float uCorner;         // corner radius in radii (1 is fully round)
uniform float uBevel;          // glass bevel width in radii
uniform vec4 uModeBasis;       // l=2 amplitude \xD7 (cos, sin) of twice its angle, l=3 \xD7 thrice its
uniform vec2 uSquash;          // press squash and stretch
uniform float uPressScale;    // native press swell, independent of glyph size
uniform vec4 uJoin0;           // nearby button centre xy and half size zw, in radii
uniform vec4 uJoin1;
uniform vec4 uJoin2;
uniform vec4 uJoin3;
uniform vec4 uJoinCorners;
uniform vec4 uJoinAmounts;     // smooth-union radius; zero disables the contact
uniform vec4 uJoinTint0;
uniform vec4 uJoinTint1;
uniform vec4 uJoinTint2;
uniform vec4 uJoinTint3;
uniform float uTime;
uniform float uFlow;           // film flow clock
uniform float uThickness;
uniform float uIridescence;
uniform float uOilOpacity;
uniform float uDrainage;
uniform float uSwirl;
uniform float uFilmScale;      // size of the film's colour bands
uniform float uReflectivity;
uniform float uMirage;
uniform float uSeeThrough;     // share of the covered bubbles seen through the film
uniform float uCoveredBend;    // how far they bend, relative to the backdrop's refraction
uniform bool uHasCovered;
uniform sampler2D uCovered;    // the backdrop with its bubbles in it
uniform float uFloorLight;
uniform float uReach;         // radius of the reflected surroundings, in radii
uniform float uRefraction;
uniform float uGlass;          // 0 soap film, 1 liquid glass
uniform float uDispersion;
uniform float uSeed;
uniform int uEnvironment;      // 0 studio, 1 window, 2 sky, 3 soft
uniform mat3 uEnvRotation;
// Interference reflectance precomputed over thickness (x, 0 to FILM_MAX nm)
// and the cosine of incidence (y): the spectral integral costs one lookup.
uniform sampler2D uFilmTable;
uniform mediump sampler3D uNoise;
uniform float uOilCoverage;    // share of the film that shows oil colours
uniform float uOilEdge;        // device px from the rim the oil reaches; 0 is everywhere
uniform float uOilLarge;       // 0 for small controls, 1 for large panels and bars
uniform float uClearCenter;    // where the oil fades, also drop the reflected haze
uniform vec4 uTint;            // CSS colour and opacity, applied under the film
uniform vec4 uSoapColor;       // film palette; resolved from tint when auto
uniform bool uCustomSoapPalette;
uniform vec4 uSoapPaletteRed;
uniform vec4 uSoapPaletteGold;
uniform vec4 uSoapPaletteGreen;
uniform vec4 uSoapPaletteCyan;
uniform vec4 uSoapPaletteBlue;
uniform vec4 uSoapPaletteViolet;
uniform vec4 uSoapShadeColor;  // darker faces, inner reflection and shade
uniform vec4 uSoapHighlightColor; // reflected room, bevel and window light
uniform bool uLightTheme;      // keep the original oil rendering in dark themes
uniform bool uWindowLight;     // the intro's window, along the top edge
uniform float uSpark;          // which small glint this bubble's window has, 0\u20131
uniform float uWindowSize;     // thickness of the window and its glint, 1 as drawn
uniform float uWindowIntensity;// brightness of the window and its twin
uniform int uWindowStyle;      // 0 runs along the edge, 1 the intro's bean as it first was
uniform float uWindowLength;   // how far the window runs, 1 as drawn
uniform float uWindowMargin;   // how far in from the edge it sits, 1 as drawn
uniform float uWindowBend;     // how closely it follows a long shape's curve, 0 straight to 1 the edge
uniform float uTopLength;      // how far the overhead light's highlight runs, 1 as drawn
uniform float uTopTail;        // how its far end thins to a point or stays blunt, 1 as drawn
uniform float uTopFade;        // how long the overhead light's highlight along a top edge fades
uniform float uWindowGradient; // how much the window fades towards its right end, 0.24 as drawn
uniform float uWindowWidth;    // thickness of the window band alone, 1 as drawn
uniform float uWindowHead;     // thickness of its thick left end against the rest, 1 as drawn
uniform float uWindowTail;     // thickness of its far end: low is pointed, high is blunt
uniform int uGlintShape;       // 0 auto, 1 dot, 2 dash, 3 pair, 4 none
uniform float uGlintSize;
uniform float uGlintIntensity;
uniform vec2 uGlintOffset;     // along the window and inwards, 0 as drawn
uniform bool uWindowTwin;      // the window's inverted twin on the far wall
uniform int uTwinShape;        // 0 arc, 1 crescent, 2 streak, 3 dot, 4 mirror
uniform bool uKeyLight;        // the room's key light (window, softbox or sun)
uniform bool uBottomShade;     // soft band on the far, lower wall
uniform vec4 uShadeColor;      // its straight RGBA colour; alpha below 0 follows the theme
uniform float uOilFade;        // 0\u20131 clears the middle of large panels, above 1 also narrows the rim band

uniform sampler2D uBackdrop;
uniform bool uHasBackdrop;
uniform vec2 uBackdropOrigin;  // bubble centre in backdrop UV
uniform vec2 uBackdropScale;   // one radius in backdrop UV
uniform vec2 uBackdropSize;    // texels

// A flat coloured layer under the bubble, such as a switch or slider track,
// in radii around the bubble centre: centre, half size, corner radius and the
// x where the fill ends. Thumbs refract it like any other backdrop.
uniform bool uHasLayer;
uniform vec4 uLayerRect;       // centre xy, half size zw
uniform float uLayerCorner;
uniform float uLayerFill;
uniform vec4 uLayerTrack;      // straight RGBA
uniform vec4 uLayerFrom;
uniform vec4 uLayerTo;


out vec4 outColor;

const float WATER = 1.333;

// ---------------------------------------------------------------- noise

// Gradient noise in [-1, 1], baked into a tiling 3D texture that repeats
// every NOISE_PERIOD units: one lookup instead of eight hashed gradients.
float noise(vec3 p) {
  return textureLod(uNoise, p / NOISE_PERIOD, 0.0).r * 2.0 - 1.0;
}

float fbm(vec3 p) {
  float sum = 0.0;
  float amplitude = 0.55;
  for (int i = 0; i < 3; i++) {
    sum += amplitude * noise(p);
    p = p * 2.03 + vec3(1.7, -3.1, 2.3);
    amplitude *= 0.5;
  }
  return sum;
}

vec3 rotateY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

// ---------------------------------------------------------------- film

// Thickness of the film at a point of the shell. Gravity drains water to the
// bottom, so the cap thins towards black film while the base stays thick and
// pale. Marangoni flow stirs the film into swirls that drift around the
// vertical axis and rise as thin patches.
float filmThickness(vec3 p, float scale, float seed) {
  float t = uFlow;
  float below = clamp(0.5 - 0.5 * p.y, 0.0, 1.0);
  float profile = mix(1.0, 0.18 + 1.9 * pow(below, 1.6), uDrainage);
  vec3 q = rotateY(p, t * 0.11 + seed) * (1.35 / uFilmScale) + vec3(seed * 3.1, -t * 0.06, uSeed);
  vec3 warp = vec3(noise(q + vec3(0.0, t * 0.05, 0.0)), noise(q + vec3(5.2, 1.3, -t * 0.04)),
                   noise(q + vec3(-3.7, 9.2, 2.8)));
  q += warp * (0.45 + 1.1 * uSwirl);
  // Bands stay roughly horizontal: gravity stratifies the film.
  float swirl = fbm(q * vec3(1.0, 1.0 + 1.6 * uDrainage, 1.0));
  float cells = noise(q * 3.1 + vec3(0.0, -t * 0.18, 0.0));
  float variation = swirl * (0.35 + 0.55 * uSwirl) + cells * 0.12 * uSwirl;
  return max(0.0, uThickness * scale * profile * (1.0 + variation));
}

// Reflectance of the film in linear sRGB. oil (0\u20131) is how much of the
// interference shows at this point; elsewhere the film reflects without
// colour, like clear water between oil slicks.
vec3 film(float thickness, float cosI, float oil) {
  cosI = clamp(cosI, 1e-4, 1.0);
  float sin2 = 1.0 - cosI * cosI;
  float cosT = sqrt(max(0.0, 1.0 - sin2 / (WATER * WATER)));
  float rs = (cosI - WATER * cosT) / (cosI + WATER * cosT);
  float rp = (WATER * cosI - cosT) / (WATER * cosI + cosT);
  float rs2 = rs * rs, rp2 = rp * rp;
  vec2 cell = vec2(${xe.join(".0, ")}.0);
  vec2 uv = (vec2(clamp(thickness / FILM_MAX, 0.0, 1.0), cosI) * (cell - 1.0) + 0.5) / cell;
  vec3 interference = textureLod(uFilmTable, uv, 0.0).rgb;
  float incoherent = 0.5 * (2.0 * rs2 / (1.0 + rs2) + 2.0 * rp2 / (1.0 + rp2));
  float strength = uIridescence * oil * uOilOpacity;
  vec3 colour = mix(vec3(incoherent), interference, clamp(strength, 0.0, 1.0));
  float luma = dot(colour, vec3(0.2126, 0.7152, 0.0722));
  colour = max(vec3(0.0), luma + (colour - luma) * max(1.0, strength));
  return min(colour * uReflectivity, vec3(1.0));
}

// Where the oil colours show. Coverage below 1 leaves clear film between
// broad slicks the size of the film's bands.
float oilMask(vec3 p, float seed) {
  if (uOilCoverage >= 0.999) return 1.0;
  vec3 q = rotateY(p, uFlow * 0.05 + seed) * (0.9 / uFilmScale) + vec3(uSeed * 1.3, -uFlow * 0.03, seed);
  float n = 0.5 + 0.5 * (noise(q) * 0.7 + noise(q * 2.1 + 4.2) * 0.3);
  float edge = 1.0 - uOilCoverage;
  return smoothstep(edge - 0.12, edge + 0.12, n);
}

// ---------------------------------------------------------------- lighting

float roundedRect(vec2 p, vec2 halfSize, float r) {
  vec2 d = abs(p) - halfSize + r;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}

// A light panel seen in direction dir: axis is where it hangs, its plane is
// spanned by right and up, size is the gnomonic half extent.
float panel(vec3 dir, vec3 axis, vec2 size, float panes, float soft, float tail) {
  float facing = dot(dir, axis);
  if (facing <= 0.05) return 0.0;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), axis));
  vec3 up = cross(axis, right);
  vec2 q = vec2(dot(dir, right), dot(dir, up)) / facing;
  // soft draws the panel's ends out sideways into a long, gentle falloff,
  // for diffusers whose light fades away; its top and bottom stay crisp.
  vec2 reach = size + vec2(soft * 0.6, 0.0);
  // tail narrows (below 1) or widens (above 1) the panel towards its ends,
  // so the highlight it lays along a top edge thins to a point or stays blunt.
  float taper = clamp((abs(q.x) - size.x * 0.3) / max(reach.x - size.x * 0.3, 1e-4), 0.0, 1.0);
  reach.y *= mix(1.0, tail, taper);
  float edge = roundedRect(q, reach, min(size.x, reach.y) * 0.18);
  float body = 1.0 - smoothstep(-0.02, 0.02, edge);
  if (soft > 0.0) {
    float beyond = clamp((abs(q.x) - (size.x - soft * 0.6)) / (soft * 1.2), 0.0, 1.0);
    body *= 1.0 - beyond * beyond * (3.0 - 2.0 * beyond);
  }
  if (panes > 0.0) {
    // Window bars between the panes.
    vec2 cell = (0.5 - abs(fract(q / size * panes * 0.5) - 0.5)) * size * 2.0 / panes;
    float bars = smoothstep(0.012, 0.022, min(cell.x, cell.y));
    body *= mix(1.0, bars, step(edge, -0.03));
    // Daylight is brighter towards the top of the window.
    body *= 0.75 + 0.35 * clamp(q.y / size.y, -1.0, 1.0);
  } else {
    body *= 0.85 + 0.15 * smoothstep(0.0, -0.25, edge);
  }
  return body;
}

// Radiance of the surroundings. Directions with z > 0 point at the room in
// front of the screen, where the lights are; z < 0 points behind the bubble.
vec3 environment(vec3 dir) {
  dir = uEnvRotation * dir;
  float up = dir.y;
  if (uEnvironment == 2) {
    vec3 zenith = vec3(0.12, 0.32, 0.85);
    vec3 horizon = vec3(0.78, 0.86, 0.98);
    vec3 ground = vec3(0.16, 0.2, 0.12);
    vec3 sky = mix(horizon, zenith, pow(clamp(up, 0.0, 1.0), 0.55));
    vec3 colour = up > 0.0 ? sky : mix(horizon * 0.55, ground, smoothstep(0.0, 0.25, -up));
    vec3 sun = normalize(vec3(-0.55, 0.62, 0.56));
    float s = max(dot(dir, sun), 0.0);
    if (uKeyLight) colour += vec3(1.0, 0.92, 0.78) * (pow(s, 900.0) * 40.0 + pow(s, 24.0) * 0.6);
    // Soft clouds.
    float cloud = smoothstep(0.1, 0.6, fbm(vec3(dir.xz / max(up, 0.08) * 0.9, 3.0)) + 0.1);
    colour = mix(colour, vec3(1.15), cloud * 0.55 * smoothstep(0.02, 0.2, up));
    return colour;
  }
  vec3 colour;
  if (uEnvironment == 3) {
    // A bright, diffuse room for light interfaces: pale walls and floor as
    // light as the page, so no dark line traces the lower rim, and a soft key
    // panel overhead.
    colour = mix(vec3(0.86, 0.87, 0.9), vec3(1.0, 1.0, 1.02), smoothstep(-0.7, 0.6, up));
    // The overhead panel is a broad diffuser: its light fades out towards
    // its border, so the long highlight it lays along a top edge does too.
    colour += vec3(1.4) * panel(dir, normalize(vec3(-0.3, 0.75, 0.6)), vec2(0.5 * uTopLength, 0.32), 0.0, uTopFade, uTopTail);
    // The mirror inner reflection turns this highlight round too, fainter,
    // along the bottom edge.
    if (uWindowLight && uWindowTwin && uTwinShape == 4)
      colour += vec3(0.6) * panel(dir, normalize(vec3(0.3, -0.75, 0.6)), vec2(0.5 * uTopLength, 0.32), 0.0, uTopFade, uTopTail);
    colour += vec3(0.5, 0.55, 0.65) * panel(dir, normalize(vec3(0.8, 0.1, 0.5)), vec2(0.08, 0.6), 0.0, 0.0, 1.0);
    // The bright window and its small companion that give bubbles their
    // crisp white highlights: radiant enough that even a thin film's few
    // percent of reflectance clips to white, with oil colours at the edges.
    if (uKeyLight) colour += vec3(48.0) * panel(dir, normalize(vec3(-0.6, 0.6, 0.53)), vec2(0.22, 0.16), 2.0, 0.0, 1.0);
    colour += vec3(28.0) * panel(dir, normalize(vec3(0.5, -0.38, 0.78)), vec2(0.08, 0.06), 0.0, 0.0, 1.0);
    return colour;
  }
  if (uEnvironment == 1) {
    // A bright room with one large window.
    colour = mix(vec3(0.22, 0.2, 0.19), vec3(0.42, 0.42, 0.44), smoothstep(-0.6, 0.8, up));
    colour = mix(colour, vec3(0.12, 0.1, 0.09), smoothstep(-0.1, -0.6, up));
    if (uKeyLight) colour += vec3(2.8, 2.95, 3.2) * panel(dir, normalize(vec3(-0.46, 0.4, 0.79)), vec2(0.36, 0.46), 2.0, 0.0, 1.0);
    colour += vec3(0.9, 0.85, 0.8) * panel(dir, normalize(vec3(0.82, 0.05, 0.35)), vec2(0.22, 0.6), 0.0, 0.0, 1.0);
    return colour;
  }
  // Studio: dark cyclorama, a large key softbox, a strip light and a kicker.
  colour = mix(vec3(0.018, 0.02, 0.026), vec3(0.06, 0.065, 0.08), smoothstep(-0.8, 0.9, up));
  if (uKeyLight) colour += vec3(4.0) * panel(dir, normalize(vec3(-0.5, 0.48, 0.72)), vec2(0.3, 0.24), 0.0, 0.0, 1.0);
  if (uKeyLight && uWindowLight && uWindowTwin && uTwinShape == 4)
    colour += vec3(1.6) * panel(dir, normalize(vec3(0.5, -0.48, 0.72)), vec2(0.3, 0.24), 0.0, 0.0, 1.0);
  colour += vec3(1.8, 1.9, 2.05) * panel(dir, normalize(vec3(0.7, 0.05, 0.71)), vec2(0.06, 0.55), 0.0, 0.0, 1.0);
  colour += uFloorLight * vec3(0.45, 0.5, 0.6) * panel(dir, normalize(vec3(0.1, -0.8, 0.3)), vec2(0.7, 0.2), 0.0, 0.0, 1.0);
  return colour;
}

vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }

// Recolour an optical contribution without flattening its light/dark detail.
// A transparent palette is an exact no-op, preserving the original material.
vec3 soapPalette(vec3 source, vec4 palette) {
  float peak = max(max(source.r, source.g), source.b);
  return mix(source, toLinear(palette.rgb) * peak, palette.a);
}

// A soap film is a spectrum, not a painted fill. Grade its wavelengths with
// a gentle colour filter instead of replacing every pixel with the same hue.
// Even an opaque palette keeps every spectral channel and the moving bands.
vec3 soapSpectrum(vec3 source, vec4 palette) {
  if (palette.a <= 0.0) return source;
  vec3 colourFilter = mix(vec3(1.0), vec3(0.85) + 0.15 * toLinear(palette.rgb), palette.a);
  vec3 graded = source * colourFilter;
  float peak = max(max(source.r, source.g), source.b);
  float gradedPeak = max(max(graded.r, graded.g), graded.b);
  return graded * (peak / max(gradedPeak, 1e-5));
}

// Remap the existing spectral hue families, keeping the film's spatial
// bands and optical shading. Natural mode bypasses the palette exactly.
vec3 soapFilmPalette(vec3 source) {
  if (!uCustomSoapPalette) return soapSpectrum(source, uSoapColor);
  float peak = max(max(source.r, source.g), source.b);
  float low = min(min(source.r, source.g), source.b);
  float chroma = peak - low;
  if (chroma < 1e-5) return soapSpectrum(source, uSoapColor);
  float hue = source.r == peak ? (source.g - source.b) / chroma
            : source.g == peak ? 2.0 + (source.b - source.r) / chroma
            : 4.0 + (source.r - source.g) / chroma;
  hue = mod(hue + 6.0, 6.0);
  float t = fract(hue);
  vec4 palette = hue < 1.0 ? mix(uSoapPaletteRed, uSoapPaletteGold, t)
               : hue < 2.0 ? mix(uSoapPaletteGold, uSoapPaletteGreen, t)
               : hue < 3.0 ? mix(uSoapPaletteGreen, uSoapPaletteCyan, t)
               : hue < 4.0 ? mix(uSoapPaletteCyan, uSoapPaletteBlue, t)
               : hue < 5.0 ? mix(uSoapPaletteBlue, uSoapPaletteViolet, t)
               : mix(uSoapPaletteViolet, uSoapPaletteRed, t);
  vec3 chosen = toLinear(palette.rgb);
  vec3 mapped = mix(vec3(peak), chosen * peak, chroma / max(peak, 1e-5));
  return soapSpectrum(mix(source, mapped, palette.a), uSoapColor);
}

// What a ray from a point of the bubble sees. Rays heading into the page
// meet the things around the bubble, modelled as a dome of radius uReach
// standing on the page: a grazing reflection at the rim sees the page right
// behind it, and the reflection reaches further out towards the horizon.
// Texture lookups run after a per-pixel early exit, where implicit
// derivatives are undefined, so every lookup chooses its level explicitly:
// spread is how many radii of page one radius of shell sweeps over.
float backdropLod(float spread) {
  float texels = uBackdropScale.x * uBackdropSize.x / uRadius;
  return log2(max(texels * spread, 1.0));
}

vec3 radiance(vec3 origin, vec3 dir, float mirage, float spread) {
  vec3 room = environment(dir);
  if (!uHasBackdrop || dir.z > -0.005) return room;
  vec2 hit = origin.xy + dir.xy * uReach;
  vec2 uv = uBackdropOrigin + vec2(hit.x, -hit.y) * uBackdropScale;
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  vec2 edge = min(uv, 1.0 - uv);
  float fade = inside.x * inside.y * smoothstep(0.0, 0.03, min(edge.x, edge.y));
  // Grazing rays meet the page far away and at a shallow angle.
  fade *= smoothstep(0.0, 0.2, -dir.z) * min(mirage, 1.0);
  vec3 page = toLinear(textureLod(uBackdrop, clamp(uv, 0.0, 1.0), backdropLod(spread)).rgb) *
              max(mirage, 1.0);
  return mix(room, page, clamp(fade, 0.0, 1.0));
}

// The layer at a point, premultiplied.
vec4 layerAt(vec2 xy) {
  if (!uHasLayer) return vec4(0.0);
  vec2 local = xy - uLayerRect.xy;
  float r = min(uLayerCorner, min(uLayerRect.z, uLayerRect.w));
  float edge = 0.75 / uRadius;
  float track = roundedRect(local, uLayerRect.zw, r);
  vec4 colour = uLayerTrack;
  float left = uLayerRect.x - uLayerRect.z;
  float fillHalf = max(0.0, 0.5 * (uLayerFill - left));
  // The fill is a pill of its own that ends in a round cap.
  float fill = roundedRect(xy - vec2(left + fillHalf, uLayerRect.y), vec2(fillHalf, uLayerRect.w),
                           min(r, fillHalf));
  float along = clamp((xy.x - left) / max(2.0 * uLayerRect.z, 1e-4), 0.0, 1.0);
  vec4 tint = mix(uLayerFrom, uLayerTo, along);
  colour = mix(colour, tint, clamp(0.5 - fill / edge, 0.0, 1.0) * step(1e-4, fillHalf));
  float a = colour.a * clamp(0.5 - track / edge, 0.0, 1.0);
  return vec4(colour.rgb * a, a);
}

vec3 pageThrough(vec2 xy) {
  vec2 uv = uBackdropOrigin + vec2(xy.x, -xy.y) * uBackdropScale;
  return toLinear(textureLod(uBackdrop, clamp(uv, 0.0, 1.0), backdropLod(1.0)).rgb);
}

// What lies behind a point of the bubble, in linear light. Over a captured
// backdrop it is opaque; over the live page only the layer is known, so the
// result is premultiplied with the layer's coverage as alpha.
vec4 behindAt(vec2 xy) {
  vec4 layer = layerAt(xy);
  vec3 tint = layer.a > 0.0 ? toLinear(layer.rgb / layer.a) : vec3(0.0);
  if (uHasBackdrop) return vec4(mix(pageThrough(xy), tint, layer.a), 1.0);
  return vec4(tint * layer.a, layer.a);
}

// ---------------------------------------------------------------- shape

// A point in the shape's rest frame, after undoing wobble and squash.
// The modes' cos(2(\u03B8 - a)) and cos(3(\u03B8 - b)) come from the direction's own
// double and triple angle, which need no atan or cos; at rest there is no
// wobble to undo.
vec2 restPoint(vec2 p) {
  float swell = uPressScale > 0.0 ? uPressScale : 1.0;
  p /= (uExtent + swell - 1.0) / uExtent;
  p /= uSquash;
  if (uModeBasis == vec4(0.0)) return p;
  vec2 d = p * inversesqrt(max(dot(p, p), 1e-30));
  vec2 d2 = vec2(d.x * d.x - d.y * d.y, 2.0 * d.x * d.y);
  vec2 d3 = vec2(d2.x * d.x - d2.y * d.y, d2.y * d.x + d2.x * d.y);
  float wobble = 1.0 + dot(d2, uModeBasis.xy) + dot(d3, uModeBasis.zw);
  return p / wobble;
}

/* CUSTOM_OUTLINE */

// Signed distance to the outline, in radii, after wobble and squash.
float ownOutline(vec2 p) {
  // Contacts use the same analytic geometry on both canvases. Independent
  // wobble modes would otherwise disagree about the position of the seam.
  if (any(greaterThan(uJoinAmounts, vec4(0.0)))) {
    float swell = uPressScale > 0.0 ? uPressScale : 1.0;
    return roundedRect(p, uExtent + swell - 1.0, clamp(uCorner, 0.0, 1.0) * swell);
  }
  return (/* OUTLINE_DISTANCE */ roundedRect(restPoint(p), uExtent, clamp(uCorner, 0.0, 1.0))) * (uPressScale > 0.0 ? uPressScale : 1.0);
}

float joinedDistance(float a, vec2 p, vec4 other, float corner, float amount) {
  if (amount <= 0.0) return a;
  float b = roundedRect(p - other.xy, other.zw, corner);
  float h = clamp(0.5 + 0.5 * (b - a) / amount, 0.0, 1.0);
  return mix(b, a, h) - amount * h * (1.0 - h);
}

float outline(vec2 p) {
  float d = ownOutline(p);
  d = joinedDistance(d, p, uJoin0, uJoinCorners.x, uJoinAmounts.x);
  d = joinedDistance(d, p, uJoin1, uJoinCorners.y, uJoinAmounts.y);
  d = joinedDistance(d, p, uJoin2, uJoinCorners.z, uJoinAmounts.z);
  return joinedDistance(d, p, uJoin3, uJoinCorners.w, uJoinAmounts.w);
}

// Each canvas paints its own half of a shared liquid neck. The partition
// never enters the SDF, so no glass bevel is drawn down the seam.
bool ownsContact(vec2 p) {
  float d = ownOutline(p);
  // A small opaque overlap covers the two canvases' different pixel grids.
  // Feathering both halves would composite two half-alphas and expose the
  // page as a light or dark hairline.
  float overlap = max(2.0 / uRadius, 0.06);
  if (uJoinAmounts.x > 0.0 && roundedRect(p - uJoin0.xy, uJoin0.zw, uJoinCorners.x) < d - overlap) return false;
  if (uJoinAmounts.y > 0.0 && roundedRect(p - uJoin1.xy, uJoin1.zw, uJoinCorners.y) < d - overlap) return false;
  if (uJoinAmounts.z > 0.0 && roundedRect(p - uJoin2.xy, uJoin2.zw, uJoinCorners.z) < d - overlap) return false;
  if (uJoinAmounts.w > 0.0 && roundedRect(p - uJoin3.xy, uJoin3.zw, uJoinCorners.w) < d - overlap) return false;
  return true;
}

vec4 contactTint(vec4 tint, vec2 p, vec4 other, float corner, float amount, vec4 otherTint) {
  if (amount <= 0.0) return tint;
  float a = ownOutline(p);
  float b = roundedRect(p - other.xy, other.zw, corner);
  float peer = clamp(0.5 - 0.5 * (b - a) / amount, 0.0, 1.0);
  // Transparent tint can contain white or black RGB depending on theme.
  // Mix premultiplied colour so that invisible RGB never paints a divider.
  float alpha = mix(tint.a, otherTint.a, peer);
  vec3 colour = mix(tint.rgb * tint.a, otherTint.rgb * otherTint.a, peer);
  return vec4(alpha > 1e-5 ? colour / alpha : vec3(0.0), alpha);
}

// A film stretched over a rounded frame bulges only as far in as its corner
// radius: a sphere for a circle, a pillow edge for a panel. Glass narrows
// that into a bevel.
float bevelWidth() {
  float soap = clamp(uCorner, 0.04, 1.0);
  return mix(soap, min(soap, clamp(uBevel, 0.04, 1.0)), uGlass);
}

float shellInset(float sdf) {
  return clamp(-sdf / bevelWidth(), 0.0, 1.0);
}

// Height of the shell across its edge, 0 at the rim and 1 where the face
// turns flat. A free film is a sphere (circular arc). Glass follows the
// squircle that liquid glass uses, flatter where it meets the face so the
// bevel reads thinner.
float profile(float x) {
  x = clamp(x, 0.0, 1.0);
  float circle = sqrt(max(0.0, 1.0 - (1.0 - x) * (1.0 - x)));
  float r = 1.0 - x;
  float squircle = sqrt(sqrt(max(0.0, 1.0 - r * r * r * r)));
  return mix(circle, squircle, uGlass);
}

float shellLift(float inset) {
  return bevelWidth() * profile(inset);
}

// Outward-facing normal of the shell: the profile's slope by central
// difference, turned into a tilt along the outline gradient.
vec3 shellNormal(float inset, vec2 gradient, float side) {
  float d = 0.002;
  float slope = (profile(inset + d) - profile(max(inset - d, 0.0))) / (inset + d - max(inset - d, 0.0));
  return normalize(vec3(gradient * slope, side));
}

// Blend the soap film towards a glass surface: Schlick Fresnel for n = 1.5
// carrying the film's colour variation as an oil coating.
vec3 surface(vec3 soap, float cosI) {
  if (uGlass <= 0.0) return soap;
  float fresnel = 0.04 + 0.96 * pow(1.0 - cosI, 5.0);
  float luma = dot(soap, vec3(0.2126, 0.7152, 0.0722));
  vec3 coated = max(vec3(0.0), fresnel * uReflectivity + (soap - luma) * 0.8);
  return min(mix(soap, coated, uGlass), vec3(1.0));
}

// The glint past the window, as a distance in its own units (about 0.09
// across): a dot, a short dash, a pair of dots, or none.
float glintShape(vec2 local, int shape) {
  if (shape == 1) return (length(local / vec2(0.09, 0.07)) - 1.0) * 0.07;
  if (shape == 2) {
    vec2 dash = vec2(clamp(local.x, -0.12, 0.08), 0.0);
    return length(local - dash) - mix(0.05, 0.03, (local.x + 0.12) / 0.2);
  }
  if (shape == 3) {
    vec2 second = local - vec2(0.15, 0.05);
    return min(length(local / vec2(0.07, 0.055)) - 1.0, length(second / vec2(0.045, 0.04)) - 1.0) * 0.05;
  }
  return 1.0;
}

// The window of the promo's intro bubbles, seen in a shape's top-left edge:
// a band with round ends set in from that edge and following it, with a
// small spark past its end. q is in radii, in the shape's rest frame; side
// is +1 for the window and -1 for its inverted twin on the far wall, which
// is seen through the film: blurred, without frame or glint.
// Returns its light and how far across the band the point lies.
vec2 windowLight(vec2 q, float rc, float pixel, float side) {
  // The mirror twin is the front window itself, turned round: it takes the
  // same shape, gradient and motion rather than the twin's blurred arc.
  bool twin = side < 0.0 && uTwinShape != 4;
  q *= side;
  // It follows the shape's own curve: an arc on a round bubble, a pill's
  // rounded end and then its top, a panel's corner.
  float depth = -roundedRect(q, uExtent, rc);
  float left = -uExtent.x;
  float straight = max(0.0, 2.0 * (uExtent.x - rc));
  // On a round bubble it spans the cartoon's arc, from 126 to 72 degrees.
  // On a long shape its tip reaches further round the rounded end, down
  // towards the left; a round bubble keeps the cartoon's arc.
  float elongated = clamp((uExtent.x / uExtent.y - 1.0) * 2.0, 0.0, 1.0);
  float from = left + mix(0.59, 0.5, elongated) * rc;
  float to = from + ((1.22 - 0.59) * rc + min(straight * 0.3, 1.2 * rc)) * uWindowLength;
  // Light moves along a glossy surface, not across it: as the room turns the
  // window slides along the edge, keeping to its curve, and draws in or out
  // a little; the twin, on the far wall, moves the other way.
  vec3 facing = uEnvRotation * vec3(0.0, 0.0, 1.0);
  float slide = -facing.x * 0.9 * rc * side;
  from += slide;
  to += slide;
  // The twin can take another shape: a thin crescent near the rim, a short
  // straight streak, or a soft dot.
  int style = twin ? uTwinShape : 0;
  // On a long shape the window keeps clear of the rim's curve: its depth is
  // partly measured from the straight top instead, so it bends less.
  float flatDepth = uExtent.y - q.y;
  float windowDepth = mix(depth, flatDepth, twin ? 0.0 : (1.0 - uWindowBend) * elongated);
  vec2 here = vec2(q.x, style == 2 ? flatDepth : windowDepth);
  float h = clamp((here.x - from) / max(to - from, 1e-4), 0.0, 1.0);
  // Set in a little further from the edge than the cartoon, for margin.
  float inward = facing.y * 0.15 * side;
  vec2 core = vec2(mix(from, to, h), (style == 1 ? 0.13 : twin ? 0.3 : 0.35 * uWindowMargin + inward) * rc);
  // Thick at the left, where it faces the light, thinner along the tail and
  // foreshortened at both ends, where the surface turns away.
  float ends = 1.0 - 0.25 * pow(abs(h * 2.0 - 1.0), 3.0);
  float halfWidth = (style == 1 ? 0.055 : style == 2 ? 0.07 : twin ? mix(0.17, 0.12, h)
      : mix(0.14 * uWindowHead, 0.1 * uWindowTail, h) * uWindowSize * uWindowWidth) * rc * ends;
  if (style == 3) {
    core = vec2(mix(from, to, 0.45), 0.3 * rc);
    halfWidth = 0.11 * rc;
  }
  float offset = length(here - core);
  float band = offset - halfWidth;
  // The small glint past the window. On auto it differs from bubble to
  // bubble: a dot, a short dash along the window, a pair of dots, or none.
  // Smaller than the cartoon's, so it does not read as a dot first.
  vec2 sparkAt = vec2(to + (0.22 + 0.3 * uGlintOffset.x) * rc, (0.4 + 0.15 * uGlintOffset.y) * rc);
  float sparkScale = 0.75 * rc * uWindowSize * uGlintSize;
  int sparkShape = uGlintShape != 0 ? uGlintShape
      : uSpark < 0.35 ? 1 : uSpark < 0.7 ? 2 : uSpark < 0.86 ? 3 : 4;
  float spark = glintShape((here - sparkAt) / sparkScale, sparkShape) * sparkScale;
  // Crisp towards the rim, where the surface turns away fast; melting
  // towards the middle of the face.
  float feather = max(pixel, (twin ? (style == 0 ? 0.09 : 0.05) : 0.03) * rc);
  float edge = feather * mix(1.0, 3.0, step(core.y, here.y));
  float shape = 1.0 - smoothstep(-edge, edge * 0.6, band);
  float across = clamp(offset / halfWidth, 0.0, 1.0);
  float glow = 1.0 - 0.28 * across * across;
  // A faint, soft frame bar part way along.
  float run = abs(h - 0.42) * (to - from) / rc;
  float bar = twin ? 1.0 : 1.0 - 0.15 * (1.0 - smoothstep(0.0, 0.05, run));
  // Towards its right end the window dims by the gradient: 0 keeps it even.
  float pane = shape * glow * bar * 0.92 * (1.0 - (twin ? 0.24 : uWindowGradient) * h);
  float glint = twin ? 0.0 : min(1.0, (1.0 - smoothstep(-feather * 0.6, feather * 0.6, spark)) * 0.6 * uGlintIntensity);
  return vec2(max(pane, glint), across);
}

// The window as it first was: the intro's bean and its round glint, drawn
// on a dome so it slides with the room and rides the wobble. The drawing is
// the original's, unchanged; only the circle it was drawn on is wrapped
// round the shape's real outline: round the top-left rounding by angle and
// along a straight top by distance, so on a round bubble it is exactly the
// original and on a pill it bends with the pill. Returns its light and how
// far across the bean the point lies.
vec2 bubbleWindow(vec2 rest, float rc, float pixel) {
  vec2 corner = vec2(-(uExtent.x - rc), uExtent.y - rc);
  vec2 fromCorner = rest - corner;
  // Round the rounding: angle about its centre and depth in from its rim.
  float angle = atan(fromCorner.y, fromCorner.x);
  float depth = 1.0 - length(fromCorner) / rc;
  // Over the straight part of the top: distance along it stands for angle,
  // and depth is measured down from the top edge.
  if (rest.x > corner.x && rest.x < uExtent.x - rc) {
    // Held at the bottom once past the bean, so it never comes round again.
    angle = max(0.5 * PI - (rest.x - corner.x) / rc, -0.5 * PI);
    depth = (uExtent.y - rest.y) / rc;
  }
  vec2 curve = (1.0 - depth) * vec2(cos(angle), sin(angle));
  const float flatness = 0.6;
  vec2 tilt = curve * flatness;
  vec3 dome = vec3(tilt, sqrt(max(0.0, 1.0 - dot(tilt, tilt))));
  vec3 ray = uEnvRotation * reflect(vec3(0.0, 0.0, -1.0), dome);
  vec2 u = ray.xy / max(ray.z + 1.0, 0.05) / flatness;
  float px = pixel / rc;
  vec2 d = u - vec2(-0.05, -0.22);
  // Length opens the arch about its middle; margin draws it inwards.
  float span = 0.15 * PI * uWindowLength;
  float radius = 0.8 - 0.12 * (uWindowMargin - 1.0);
  float a = clamp(atan(d.y, d.x), 0.55 * PI - span, 0.55 * PI + span);
  float toward = (a - (0.55 * PI - span)) / max(2.0 * span, 1e-4);
  float thick = 0.17 * uWindowSize * uWindowWidth * mix(uWindowTail, uWindowHead, toward);
  float offset = length(d - radius * vec2(cos(a), sin(a)));
  float arch = offset - thick;
  // Its glint is the original dot unless another shape is chosen; distance
  // moves it on round the arch and height in towards the middle.
  float sparkScale = uWindowSize * uGlintSize;
  vec2 sparkAt = vec2(0.5 + 0.25 * uGlintOffset.x, 0.42 - 0.12 * uGlintOffset.y);
  vec2 s = (u - sparkAt) / sparkScale;
  s = mat2(cos(0.6), -sin(0.6), sin(0.6), cos(0.6)) * s;
  float spark = glintShape(s, uGlintShape == 0 ? 1 : uGlintShape) * sparkScale;
  float feather = max(px, 0.04);
  float head = (a - (0.55 * PI - span)) / max(2.0 * span, 1e-4);
  // Towards its right end it dims by the gradient: 0 keeps it even.
  float window = (1.0 - smoothstep(-feather, feather, arch)) * 0.96 * (1.0 - uWindowGradient * 1.04 * (1.0 - head));
  float glint = min(1.0, (1.0 - smoothstep(-feather * 0.6, feather * 0.6, spark)) * 0.85 * uGlintIntensity);
  // Only near the top-left, inside the outline.
  float inside = 1.0 - smoothstep(0.95, 1.05, length(curve));
  return vec2(max(window, glint) * inside, clamp(offset / thick, 0.0, 1.0));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - uCenter) / uRadius;
  float pixel = 1.0 / uRadius;
  float sdf = outline(p);
  float coverage = clamp(0.5 - sdf / pixel, 0.0, 1.0);
  // Around the bubble only the layer is drawn, flat and unrefracted.
  vec4 outside = layerAt(p);
  if (coverage <= 0.0 || !ownsContact(p)) {
    outColor = outside;
    return;
  }
  // Where two rims become one surface, the old individual rims must stop
  // reflecting. Keep the real outer edge, but clear the internal bevel,
  // window and oil ring that would otherwise divide the liquid neck.
  float contactOptics = 1.0 - smoothstep(0.002, 0.06, ownOutline(p) - sdf)
    * smoothstep(0.01, 0.1, -sdf);
  vec2 e = vec2(pixel * 0.75, 0.0);
  vec2 gradient = vec2(outline(p + e.xy) - outline(p - e.xy), outline(p + e.yx) - outline(p - e.yx));
  gradient /= max(length(gradient), 1e-5);
  // The shell is the dome over the outline: an exact sphere for a circle.
  // Towards liquid glass the dome becomes a slab with a flat face and the
  // curvature gathers into a bevel around the edge.
  float inset = shellInset(sdf);
  float lift = shellLift(inset);
  vec3 front = shellNormal(inset, gradient, 1.0);
  vec3 back = vec3(front.xy, -front.z);
  vec3 frontPoint = vec3(p, lift);
  vec3 backPoint = vec3(p, -lift);
  vec3 view = vec3(0.0, 0.0, -1.0);
  float cosI = max(front.z, 0.0);

  // Film colour at both walls of the shell; glass trades the film for the
  // Fresnel reflectance of a solid surface, keeping the film's hues as an
  // oily coating when Oil film is up.
  // On large panels and bars the oil gathers near the rim and the middle
  // stays clear; small controls keep it all over.
  float band = uOilEdge / max(1.0, uOilFade);
  float rimOil = uOilEdge > 0.0
      ? mix(1.0, 1.0 - smoothstep(band * 0.5, band * 1.5, -sdf * uRadius),
            uOilLarge * min(uOilFade, 1.0))
      : 1.0;
  float frontOil = oilMask(frontPoint, 0.0) * rimOil * contactOptics;
  vec3 naturalSoap = film(filmThickness(frontPoint, 1.0, 0.0), cosI, frontOil);
  vec3 frontSoap = soapFilmPalette(naturalSoap);
  float paletteBrightness = uCustomSoapPalette
      ? max(max(frontSoap.r, frontSoap.g), frontSoap.b) /
        max(max(max(naturalSoap.r, naturalSoap.g), naturalSoap.b), 1e-5)
      : 1.0;
  vec3 frontFilm = surface(frontSoap, cosI);
  vec3 backFilm = surface(soapFilmPalette(film(filmThickness(backPoint, 1.0, 0.0), cosI, oilMask(backPoint, 0.0) * rimOil)), cosI);
  // Clear centre also works on small controls and with Oil edge at zero.
  // A radius-relative window keeps the oily rim at every scale; large panels
  // retain their existing, narrower pixel-sized oil band.
  float clearRim = min(rimOil, 1.0 - smoothstep(0.12, 0.55, -sdf));
  float clarity = mix(1.0, clearRim, uClearCenter);
  frontFilm *= clarity * contactOptics;
  backFilm *= clarity * contactOptics;

  // Outer wall: convex mirror, upright image. Inner wall: concave mirror seen
  // through the front film, inverted image. Solid glass has no thin back
  // wall to mirror, so that image fades with the glass.
  vec3 frontRay = reflect(view, front);
  vec3 backRay = reflect(view, -back);
  // The reflected direction turns twice as fast as the normal, which turns
  // as 1 / n.z towards the rim.
  float spread = 2.0 * uReach / max(front.z, 0.03);
  vec3 frontReflection = frontFilm * radiance(frontPoint, frontRay, uMirage, spread);
  vec3 backReflection = backFilm * (1.0 - frontFilm) * (1.0 - frontFilm) * (1.0 - 0.7 * uGlass) *
                        radiance(backPoint, backRay, uMirage, spread);
  frontReflection = soapSpectrum(frontReflection, uSoapHighlightColor);
  backReflection = soapSpectrum(backReflection, uSoapShadeColor);

  // Light from behind, refracted only if the film is given body. The ray is
  // followed across the shell to where it meets the back wall, so rays near
  // the rim cross a long chord just as they do in a ball lens.
  vec3 behind = vec3(0.0);
  float behindAlpha = uHasBackdrop ? 1.0 : 0.0;
  vec3 covered = vec3(0.0);
  float coveredWeight = 0.0;
  if (uHasBackdrop || uHasLayer) {
    vec2 exitXY = p;
    vec3 outward = view;
    float exitZ = -lift;
    float eta = 1.0 + 0.333 * uRefraction + 0.25 * uGlass;
    // A flat face passes light straight through: only the bevel is traced.
    if (eta > 1.0003 && inset < 0.999) {
      vec3 ray = refract(view, front, 1.0 / eta);
      // Distance along the ray at which it leaves through the back wall.
      float near = 0.0;
      float far = (lift + 1.0) / max(-ray.z, 0.05);
      for (int i = 0; i < 10; i++) {
        float mid = 0.5 * (near + far);
        vec3 x = frontPoint + ray * mid;
        float sd = outline(x.xy);
        if (x.z > -shellLift(shellInset(sd)) && sd < 0.0) near = mid; else far = mid;
      }
      vec3 x = frontPoint + ray * near;
      exitXY = x.xy;
      exitZ = x.z;
      vec2 exitGradient = vec2(outline(x.xy + e.xy) - outline(x.xy - e.xy),
                               outline(x.xy + e.yx) - outline(x.xy - e.yx));
      exitGradient /= max(length(exitGradient), 1e-5);
      float exitInset = shellInset(outline(x.xy));
      vec3 exitNormal = shellNormal(exitInset, exitGradient, -1.0);
      outward = refract(ray, -exitNormal, eta);
      if (dot(outward, outward) < 1e-4) outward = reflect(ray, -exitNormal);
    }
    float t = (-1.3 - exitZ) / min(outward.z, -0.05);
    vec2 target = exitXY + outward.xy * t;
    // Glass disperses: red bends less than blue.
    vec2 shift = target - p;
    float split = 0.12 * uGlass * uDispersion;
    vec4 green = behindAt(target);
    behind = green.rgb;
    behindAlpha = green.a;
    if (split > 1e-4 && dot(shift, shift) > 1e-8) {
      behind.r = behindAt(p + shift * (1.0 - split)).r;
      behind.b = behindAt(p + shift * (1.0 + split)).b;
    }
    // The bubbles this one covers, which the backdrop leaves out, seen along
    // the same ray bent as far as asked.
    if (uHasCovered) {
      vec2 bent = p + shift * uCoveredBend;
      vec2 uv = uBackdropOrigin + vec2(bent.x, -bent.y) * uBackdropScale;
      covered = toLinear(textureLod(uCovered, clamp(uv, 0.0, 1.0), 0.0).rgb);
      // Only where a bubble lies: over the bare page the film stays whole.
      vec3 page = toLinear(textureLod(uBackdrop, clamp(uv, 0.0, 1.0), 0.0).rgb);
      vec3 apart = abs(covered - page);
      coveredWeight = smoothstep(0.01, 0.06, max(max(apart.r, apart.g), apart.b));
    }
  }
  // User-controlled tint under the film, independent of the page theme.
  // Premultiplied compositing also works without a captured backdrop.
  vec4 bodyTint = contactTint(uTint, p, uJoin0, uJoinCorners.x, uJoinAmounts.x, uJoinTint0);
  bodyTint = contactTint(bodyTint, p, uJoin1, uJoinCorners.y, uJoinAmounts.y, uJoinTint1);
  bodyTint = contactTint(bodyTint, p, uJoin2, uJoinCorners.z, uJoinAmounts.z, uJoinTint2);
  bodyTint = contactTint(bodyTint, p, uJoin3, uJoinCorners.w, uJoinAmounts.w, uJoinTint3);
  behind = behind * (1.0 - bodyTint.a) + toLinear(bodyTint.rgb) * bodyTint.a;
  behindAlpha = behindAlpha * (1.0 - bodyTint.a) + bodyTint.a;

  // Back wall and whatever lies behind it.
  vec3 colour = behind * (1.0 - backFilm) + backReflection;
  vec3 through = 1.0 - backFilm;

  colour = colour * (1.0 - frontFilm) + frontReflection;
  through *= 1.0 - frontFilm;

  // The oil is an outer coating, separate from the base tint. Give that
  // coating its own spectral colour so an opaque tint cannot fill its colour
  // bands away. Only light themes use this extra coating: dark themes keep
  // their original spectral reflections and transmission unchanged.
  if (uLightTheme) {
    float oilCoat = min(uIridescence * 0.3, 0.65) * uGlass * frontOil * clarity * uOilOpacity;
    float oilPeak = max(max(frontSoap.r, frontSoap.g), frontSoap.b);
    vec3 oilHue = frontSoap / max(oilPeak, 1e-4);
    float baseLight = max(0.1, dot(colour, vec3(0.2126, 0.7152, 0.0722)));
    colour = mix(colour, oilHue * baseLight * paletteBrightness, oilCoat);
    through *= 1.0 - oilCoat;
  }

  // Liquid glass catches light along its bevel: a bright upper-left rim and
  // a fainter one opposite.
  if (uGlass > 0.0) {
    float bevel = pow(1.0 - cosI, 3.0) * smoothstep(0.0, 0.08, inset);
    vec2 side = normalize(front.xy + 1e-5);
    float lit = pow(max(dot(side, normalize(vec2(-0.6, 0.8))), 0.0), 2.0) +
                0.45 * pow(max(dot(side, normalize(vec2(0.6, -0.8))), 0.0), 2.0);
    colour += soapPalette(vec3(0.9, 0.95, 1.0), uSoapHighlightColor) * uGlass * uReflectivity * 0.55 * bevel * lit * contactOptics;
  }

  // Roll off reflected highlights, leaving a cleared centre's page colours intact.
  colour = colour / (1.0 + max(colour - 0.85, 0.0) * 0.6 * clarity);
  float darkFace = (1.0 - smoothstep(0.08, 0.6, max(max(colour.r, colour.g), colour.b))) * clarity;
  colour = mix(colour, soapSpectrum(colour, uSoapShadeColor), darkFace);

  // The bubbles of the promo's intro: a soft band where the far, lower wall
  // catches the light (a shade on light pages, a glow on dark ones), and
  // the room's key light mirrored large across the top.
  if (uBottomShade) {
    // Measured from the shape's own rounding, raised a little: a crescent
    // inside a round bubble, a band along the whole bottom of a pill.
    float rc = clamp(uCorner, 0.05, 1.0);
    vec2 raised = restPoint(p) - vec2(0.0, 0.4 * rc);
    vec2 inner = max(uExtent - rc, 0.0);
    float t = length(raised - clamp(raised, -inner, inner)) / (1.35 * rc);
    float band = t < 0.6 ? 0.0
      : t < 0.88 ? (t - 0.6) / 0.28
      : mix(1.0, 0.35, (t - 0.88) / 0.12);
    band = clamp(band, 0.0, 1.0);
    // The theme's shade, a soft shadow on light pages and a glow on dark
    // ones, unless a colour is given; its opacity sets the strength.
    bool themed = uShadeColor.a < 0.0;
    vec3 shade = themed ? (uLightTheme ? vec3(0.0) : vec3(1.0)) : toLinear(uShadeColor.rgb);
    shade = mix(shade, toLinear(uSoapShadeColor.rgb), uSoapShadeColor.a);
    float strength = (themed ? (uLightTheme ? 0.16 : 0.2) : uShadeColor.a * 0.35) * contactOptics;
    colour = mix(colour, shade, band * strength);
    through *= 1.0 - band * strength;
  }
  // Keep the spectral coating above an opaque base and its coloured shades.
  // Oil opacity, not Tint alpha or spectral saturation, controls its opacity.
  // Coverage and Clear centre keep defining where the spectrum lies.
  // An explicitly transparent soap colour keeps legacy base-only accents
  // (such as the green +) from gaining an additional spectral coating.
  float tintPresent = uCustomSoapPalette ? 1.0 : smoothstep(0.0, 0.2, uSoapColor.a);
  float tintedOil = tintPresent * smoothstep(0.0, 0.05, uIridescence) * 0.95 *
                    uOilOpacity * frontOil * clarity;
  if (tintedOil > 0.0) {
    vec3 spectrum = frontSoap;
    float peak = max(max(spectrum.r, spectrum.g), spectrum.b);
    vec3 hue = spectrum / max(peak, 1e-4);
    float baseLight = max(0.1, dot(colour, vec3(0.2126, 0.7152, 0.0722)));
    colour = mix(colour, hue * baseLight * paletteBrightness, tintedOil);
    through *= 1.0 - tintedOil;
  }
  if (uWindowLight) {
    // The intro's window, set in from and following the top-left edge (an
    // arc on a round bubble, the end and then the top of a pill, a panel's
    // corner), and its inverted twin, small and faint, on the far wall at
    // the bottom right, as on a real bubble. Both slide as the pointer turns
    // the room and ride the wobble, so they read as reflections.
    float rc = clamp(uCorner, 0.05, 1.0);
    // The edge window and its twin move along the edge themselves; only the
    // wobble moves the shape under them.
    vec2 q = restPoint(p);
    vec2 near = uWindowStyle == 1 ? bubbleWindow(q, rc, pixel) : windowLight(q, rc, pixel, 1.0);
    vec2 far = windowLight(uTwinShape == 4 ? q : q * 1.35, rc, pixel, -1.0);
    float light = min(1.0, near.x * uWindowIntensity) * smoothstep(0.05, 0.35, gradient.y) * contactOptics;
    // Thin shapes need more light to read at all.
    float twinStrength = uTwinShape == 0 ? 0.16 : uTwinShape == 2 ? 0.26 : uTwinShape == 4 ? 0.45 : 0.3;
    float twin = uWindowTwin ? min(1.0, far.x * twinStrength * uWindowIntensity) * smoothstep(0.05, 0.35, -gradient.y) * contactOptics : 0.0;
    // The film's oil colours show at the window's edges, as on a bubble.
    float peak = max(max(frontSoap.r, frontSoap.g), frontSoap.b);
    vec3 hue = frontSoap / max(peak, 1e-4);
    float fringe = clamp(near.y * 1.2 - 0.3, 0.0, 1.0) * min(uIridescence, 1.5) * 0.3;
    vec3 reflected = mix(vec3(1.0), hue, fringe) * light + vec3(twin);
    reflected = soapPalette(reflected, uSoapHighlightColor);
    // Reflected light adds to what is there rather than covering it.
    colour = 1.0 - (1.0 - colour) * (1.0 - min(reflected, vec3(1.0)));
    through *= 1.0 - max(light, twin);
  }
  // Laid over the film rather than under it, so See-through reads the same
  // on a light page, where the film's bright reflections would bury it.
  if (uHasCovered) {
    // What lies behind, so a solid body (Opacity) hides it as it hides the page.
    colour = mix(colour, covered, uSeeThrough * coveredWeight * (1.0 - uTint.a));
  }
  vec3 encoded = pow(max(colour, 0.0), vec3(1.0 / 2.2));
  vec4 bubble;
  if (uHasBackdrop) {
    bubble = vec4(encoded, 1.0);
  } else {
    // Over live page content: the page is seen undistorted through the film,
    // dimmed by what the film reflects away.
    float alpha = 1.0 - dot(through, vec3(0.2126, 0.7152, 0.0722)) * (1.0 - behindAlpha);
    bubble = vec4(encoded, clamp(alpha, 0.0, 1.0));
    bubble.a = max(bubble.a, max(max(bubble.r, bubble.g), bubble.b));
  }
  outColor = bubble * coverage + outside * (1.0 - coverage);
}
`;function Yo(){let e=ft,o=Fe,a=625341585,r=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a>>>0)/4294967296),t=new Float64Array(e**3*3);for(let b=0;b<t.length;b+=3){let z=r()*2-1,L=r()*Math.PI*2,R=Math.sqrt(1-z*z);t[b]=R*Math.cos(L),t[b+1]=R*Math.sin(L),t[b+2]=z}let l=b=>b*b*b*(b*(b*6-15)+10),d=e/o,u=new Int32Array(o*2),n=new Float64Array(o*2),i=new Float64Array(o*2);for(let b=0;b<o;b++){let z=b*d,L=Math.floor(z),R=z-L,C=l(R);for(let k=0;k<2;k++)u[b*2+k]=((L+k)%e+e)%e,n[b*2+k]=R-k,i[b*2+k]=k?C:1-C}let c=new Uint8Array(o**3),B=new Float64Array(e),O=new Float64Array(e),N=0;for(let b=0;b<o;b++)for(let z=0;z<o;z++){B.fill(0),O.fill(0);for(let L=0;L<4;L++){let R=z*2+(L&1),C=b*2+(L>>1),k=i[R]*i[C];for(let I=0;I<e;I++){let y=3*(I+e*(u[R]+e*u[C]));B[I]+=t[y]*k,O[I]+=(t[y+1]*n[R]+t[y+2]*n[C])*k}}for(let L=0;L<o*2;L+=2){let R=L+1,C=(B[u[L]]*n[L]+O[u[L]])*i[L]+(B[u[R]]*n[R]+O[u[R]])*i[R];c[N++]=Math.round(Math.min(1,Math.max(0,.5+.5*C*1.6))*255)}}return c}var jo=["uCenter","uRadius","uExtent","uCorner","uBevel","uModeBasis","uSquash","uPressScale","uJoin0","uJoin1","uJoin2","uJoin3","uJoinCorners","uJoinAmounts","uJoinTint0","uJoinTint1","uJoinTint2","uJoinTint3","uTime","uFlow","uThickness","uIridescence","uDrainage","uSwirl","uOilCoverage","uOilOpacity","uOilEdge","uOilLarge","uOilFade","uClearCenter","uTint","uSoapColor","uCustomSoapPalette","uSoapPaletteRed","uSoapPaletteGold","uSoapPaletteGreen","uSoapPaletteCyan","uSoapPaletteBlue","uSoapPaletteViolet","uSoapShadeColor","uSoapHighlightColor","uLightTheme","uWindowLight","uKeyLight","uWindowTwin","uWindowWidth","uWindowGradient","uTopFade","uTopTail","uTopLength","uWindowHead","uWindowTail","uGlintShape","uGlintSize","uGlintIntensity","uGlintOffset","uWindowStyle","uWindowLength","uWindowMargin","uWindowBend","uWindowSize","uWindowIntensity","uTwinShape","uSpark","uBottomShade","uShadeColor","uFilmScale","uReflectivity","uMirage","uSeeThrough","uCoveredBend","uHasCovered","uFloorLight","uReach","uRefraction","uGlass","uDispersion","uSeed","uEnvironment","uEnvRotation","uBackdrop","uHasBackdrop","uBackdropOrigin","uBackdropScale","uBackdropSize","uHasLayer","uLayerRect","uLayerCorner","uLayerFill","uLayerTrack","uLayerFrom","uLayerTo"];function $o(e){let o=new Map,a=(t,l)=>{let d=o.get(t);return d||o.set(t,d=new Float64Array(l).fill(Number.NaN)),d},r=(t,l,d,u,n)=>{if(!t)return;let i=a(t,4);i[0]===l&&i[1]===d&&i[2]===u&&i[3]===n||(i[0]=l,i[1]=d,i[2]=u,i[3]=n,e.uniform4f(t,l,d,u,n))};return{f1(t,l){if(!t)return;let d=a(t,1);d[0]!==l&&(d[0]=l,e.uniform1f(t,l))},f2(t,l,d){if(!t)return;let u=a(t,2);u[0]===l&&u[1]===d||(u[0]=l,u[1]=d,e.uniform2f(t,l,d))},f4:r,v4:(t,l)=>r(t,l[0],l[1],l[2],l[3]),i1(t,l){if(!t)return;let d=a(t,1);d[0]!==l&&(d[0]=l,e.uniform1i(t,l))},m3(t,l){if(!t)return;let d=a(t,9),u=!0;for(let n=0;n<9;n++)d[n]!==l[n]&&(u=!1,d[n]=l[n]);u||e.uniformMatrix3fv(t,!1,Array.from(l))}}}var Ie,mt=new Map;function Tt(e){let o=mt.get(e);return o||mt.set(e,o=e.getBoundingClientRect()),o}function jt(){return Ie===void 0&&(Ie=to(Xe,{paced:!0})),Ie}var $t=typeof navigator<"u"&&(/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),Qo=12,We=new Map,bt=0,Zo=typeof FinalizationRegistry=="function"?new FinalizationRegistry(()=>{bt--}):null,Xt;function ea(){let e=Xt??{film:Nt(),noise:Yo()};return $t&&(Xt=e),e}function Qt(e){let o=We.get(e);if(o){We.delete(e);for(let a of Se.values())a.uploads.delete(o.gl);o.gl.getExtension("WEBGL_lose_context")?.loseContext()}}function Zt(e){if(!$t)return null;let o=We.get(e);if(o)return o;for(let r of We.keys())r.isConnected||Qt(r);if(bt>=Qo)return null;let a=to(Xe,{surface:e});return a?(We.set(e,a),bt++,Zo?.register(a.gl,null),a):null}function eo(e){window.setTimeout(()=>{e.isConnected||Qt(e)})}function to(e=Xe,{paced:o=!1,surface:a}={}){let r=a??(typeof OffscreenCanvas=="function"?new OffscreenCanvas(1024,512):Object.assign(document.createElement("canvas"),{width:1024,height:512})),t=r.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1,preserveDrawingBuffer:!o||!!a});if(!t)return null;let l=o||a?t.getExtension("KHR_parallel_shader_compile"):null,d=(w,E)=>{let g=t.createShader(w);return t.shaderSource(g,E),t.compileShader(g),g},u=t.createProgram(),n=d(t.VERTEX_SHADER,Jt),i=d(t.FRAGMENT_SHADER,e);t.attachShader(u,n),t.attachShader(u,i),t.linkProgram(u);let c=ea(),B=t.createTexture();t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,B),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,xe[0],xe[1],0,t.RGBA,t.FLOAT,c.film);let O=t.createTexture();t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_3D,O),t.texParameteri(t.TEXTURE_3D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_3D,t.TEXTURE_MAG_FILTER,t.LINEAR);for(let w of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T,t.TEXTURE_WRAP_R])t.texParameteri(t.TEXTURE_3D,w,t.REPEAT);t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.texImage3D(t.TEXTURE_3D,0,t.R8,Fe,Fe,Fe,0,t.RED,t.UNSIGNED_BYTE,c.noise),t.pixelStorei(t.UNPACK_ALIGNMENT,4),t.activeTexture(t.TEXTURE0);let N={},b=!1,z=!1,L=()=>{if(!t.getProgramParameter(u,t.LINK_STATUS)){let w=[n,i].map(E=>t.getShaderParameter(E,t.COMPILE_STATUS)?"":t.getShaderInfoLog(E)).find(Boolean)||t.getProgramInfoLog(u);throw t.deleteShader(n),t.deleteShader(i),t.deleteProgram(u),new Error(w||"Soap Bubble program failed to link.")}t.deleteShader(n),t.deleteShader(i),t.useProgram(u);for(let w of jo)N[w]=t.getUniformLocation(u,w);t.uniform1i(N.uBackdrop,0),t.uniform1i(t.getUniformLocation(u,"uFilmTable"),1),t.uniform1i(t.getUniformLocation(u,"uNoise"),2),t.uniform1i(t.getUniformLocation(u,"uCovered"),3),b=!0};l||L();let R=t.createVertexArray();t.bindVertexArray(R),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let C=io(t);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),t.generateMipmap(t.TEXTURE_2D);let k={gl:t,canvas:r,u:N,set:$o(t),emptyTexture:C,flush:()=>q(),ready(){if(b)return!0;if(z||!t.getProgramParameter(u,l.COMPLETION_STATUS_KHR))return!1;try{L()}catch{z=!0}return b},inFlight(w){for(;W.length&&(t.isContextLost()?t.SIGNALED:t.getSyncParameter(W[0].sync,t.SYNC_STATUS))===t.SIGNALED;){let g=W.shift();t.deleteSync(g.sync),na(w-g.at)}return W.length},begin(w,E,g){if(a)return t.viewport(0,0,w,E),g?(t.enable(t.SCISSOR_TEST),t.scissor(g.x,E-g.y-g.height,g.width,g.height)):t.disable(t.SCISSOR_TEST),[0,0];let M=g??{x:0,y:0,width:w,height:E},[P,J]=Z(M.width,M.height),X=P-M.x,T=J-(E-M.y-M.height);return t.viewport(X,T,w,E),g?(t.enable(t.SCISSOR_TEST),t.scissor(P,J,M.width,M.height)):t.disable(t.SCISSOR_TEST),re={x:P,y:J,width:M.width,height:M.height,left:M.x,top:M.y},[X,T]},present(w){w&&I.push({target:w,...re}),le||(le=!0,queueMicrotask(q))}},I=[],y={x:0,y:0,shelf:0,right:0},A={width:0,height:0,frames:0},Q=(w,E)=>{let g=M=>Math.min(8192,Math.max(64,Math.ceil(M/64)*64));r.width!==g(w)&&(r.width=g(w)),r.height!==g(E)&&(r.height=g(E))},re={x:0,y:0,width:0,height:0,left:0,top:0},le=!1,W=[],Z=(w,E)=>{if(y.x+w>r.width&&(y.x=0,y.y+=y.shelf,y.shelf=0),y.y+E>r.height||w>r.width){let M=y.y+E;q(),Q(Math.max(r.width,w),Math.max(r.height,M))}let g=[y.x,y.y];return y.x+=w,y.shelf=Math.max(y.shelf,E),y.right=Math.max(y.right,y.x),g},q=()=>{le=!1,mt.clear();let w=y.right,E=y.y+y.shelf;if(y.x=0,y.y=0,y.shelf=0,y.right=0,!!I.length){if(o&&W.length<4){let g=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);g&&W.push({sync:g,at:performance.now()})}for(let{target:g,x:M,y:P,width:J,height:X,left:T,top:K}of I)g.clearRect(T,K,J,X),g.drawImage(r,M,r.height-P-X,J,X,T,K,J,X);I.length=0,A.width=Math.max(A.width,w),A.height=Math.max(A.height,E),!(++A.frames<60)&&(A.width*A.height*2<r.width*r.height&&Q(A.width,A.height),A.width=0,A.height=0,A.frames=0)}};return k}function oo(e,o){let a=o;return no(e,a.uploads,a.source,a.version,!0)}function ao(e,o,a){let r=o.covered.get(a);return r?.canvas?no(e,r.uploads,r.canvas,r.version,!1):null}function Ge(e,o,a,r){let t=e,l=t.covered.get(o);if(!l){if(a<=0)return;t.covered.set(o,l={canvas:null,version:0,uploads:new Map,wanted:0,shown:0}),t.layer.canvas&&ho(t,o,l)}if(l.wanted+=a,l.shown+=r,l.wanted>0)return Ct(t);gt(l.uploads),t.covered.delete(o)}function gt(e){for(let[o,a]of e)o.isContextLost()||o.deleteTexture(a.texture)}function no(e,o,a,r,t){let l=o.get(e);return l||o.set(e,l={texture:io(e,t),version:0}),a&&l.version!==r&&(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,l.texture),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a),t&&e.generateMipmap(e.TEXTURE_2D),l.version=r),l.texture}function io(e,o=!0){let a=e.createTexture();return e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,o?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),a}var Se=new Map,ro="[data-soap-bubble], [data-soap-bubble-group]",ta=e=>(e instanceof Element?e:e.parentElement)?.closest(ro)!=null,Qe="[data-soap-bubble-group]",lo=e=>(e instanceof Element?e:e.parentElement)?.closest(Qe)!=null;function so(e,o){let a=Se.get(e);if(!a){let l={element:e,source:null,version:0,uploads:new Map,covered:new Map,layer:{canvas:null,stale:!0,capturing:!1,timer:0},fontEmbedCSS:null,size:null,failed:!1,listeners:new Set,capturing:!1,dirty:!1,timer:0,mutations:new MutationObserver(d=>{d.some(u=>!ta(u.target))&&wt(l),d.some(u=>!lo(u.target)&&u.attributeName!=="data-backdrop")&&vt(l)}),resize:new ResizeObserver(()=>{wt(l),vt(l)})};l.mutations.observe(e,{subtree:!0,childList:!0,characterData:!0,attributes:!0}),l.resize.observe(e),Se.set(e,l),a=l,uo(l)}let r=a,t=()=>o(r);return r.listeners.add(t),(r.size||r.failed)&&t(),()=>{if(r.listeners.delete(t),!r.listeners.size){window.clearTimeout(r.timer),r.mutations.disconnect(),r.resize.disconnect(),gt(r.uploads),window.clearTimeout(r.layer.timer);for(let l of r.covered.values())gt(l.uploads);Se.delete(e)}}}function wt(e){window.clearTimeout(e.timer),e.timer=window.setTimeout(()=>{uo(e)},180)}async function uo(e){if(e.capturing){e.dirty=!0;return}e.capturing=!0,e.dirty=!1;let{element:o}=e;try{let a=o.getBoundingClientRect();if(a.width<1||a.height<1)throw new Error("Empty backdrop");let r;if(o instanceof HTMLImageElement)await o.decode(),r=o;else if(o instanceof HTMLCanvasElement)r=o;else{await document.fonts?.ready;let{toCanvas:t}=await Promise.resolve().then(()=>(Ve(),Ke));r=await t(o,{width:a.width,height:a.height,pixelRatio:Math.min(1.5,window.devicePixelRatio||1),includeQueryParams:!0,fontEmbedCSS:await co(e),style:{transform:"none"},filter:l=>!(l instanceof Element&&l.matches(ro))})}if(Se.get(o)!==e)return;e.source=r,e.version++,e.size=r instanceof HTMLImageElement?[r.naturalWidth,r.naturalHeight]:[r.width,r.height],e.failed=!1,vt(e)}catch{e.failed=!e.size}finally{e.capturing=!1,e.listeners.forEach(a=>a()),e.dirty&&Se.get(o)===e&&wt(e)}}function co(e){return e.fontEmbedCSS??(e.fontEmbedCSS=Promise.resolve().then(()=>(Ve(),Ke)).then(({getFontEmbedCSS:o})=>o(e.element)).catch(()=>"")),e.fontEmbedCSS}function vt(e){e.layer.stale=!0,Ct(e)}function Ct(e){let{layer:o}=e;!e.covered.size||!o.stale||!e.source||o.canvas&&![...e.covered.values()].some(a=>a.shown>0)||(window.clearTimeout(o.timer),o.timer=window.setTimeout(()=>{oa(e)},700))}async function oa(e){let{element:o,layer:a}=e;if(!(a.capturing||!e.covered.size||!e.source)){a.capturing=!0,a.stale=!1;try{let r=o.getBoundingClientRect();if(r.width<1||r.height<1)return;let t;if(o instanceof HTMLImageElement||o instanceof HTMLCanvasElement)t=Object.assign(document.createElement("canvas"),{width:e.size[0],height:e.size[1]});else{let{toCanvas:l}=await Promise.resolve().then(()=>(Ve(),Ke));t=await l(o,{width:r.width,height:r.height,pixelRatio:Math.min(1.5,window.devicePixelRatio||1),includeQueryParams:!0,fontEmbedCSS:`${await co(e)}
${Qe}, ${Qe} * { visibility: hidden !important; }`,style:{transform:"none",background:"transparent"},filter:d=>!(d instanceof Element&&d.localName==="canvas")})}if(Se.get(o)!==e)return;a.canvas=t;for(let[l,d]of e.covered)ho(e,l,d);e.listeners.forEach(l=>l())}catch{}finally{a.capturing=!1,a.stale&&Ct(e)}}}function ho(e,o,a){let{element:r,layer:t}=e;if(!t.canvas||!e.source)return;let l=r.getBoundingClientRect(),d=t.canvas.width/Math.max(1,l.width),u=Object.assign(document.createElement("canvas"),{width:t.canvas.width,height:t.canvas.height}),n=u.getContext("2d");if(!n)return;n.drawImage(t.canvas,0,0);let i=[...r.querySelectorAll(Qe),...o?[o]:[]];o&&!lo(o)&&aa(n,o,l,d),n.globalCompositeOperation="destination-over";for(let c of r.querySelectorAll("[data-soap-bubble] canvas")){if(!c.width||i.some(O=>O.contains(c)))continue;let B=c.getBoundingClientRect();n.drawImage(c,(B.left-l.left)*d,(B.top-l.top)*d,B.width*d,B.height*d)}n.drawImage(e.source,0,0,u.width,u.height),a.canvas=u,a.version++}function aa(e,o,a,r){let t=document.createTreeWalker(o,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),l=document.createRange();for(let d=t.currentNode;d;d=t.nextNode()){let u;if(d.nodeType===Node.TEXT_NODE){if(!d.textContent?.trim())continue;l.selectNodeContents(d),u=l.getClientRects()}else if(d instanceof SVGSVGElement||d instanceof HTMLImageElement)u=[d.getBoundingClientRect()];else continue;for(let n of u)e.clearRect((n.left-a.left)*r-1,(n.top-a.top)*r-1,n.width*r+2,n.height*r+2)}}var Ze=new Set,et=0;function fo(e){Ze.add(e),et||(et=requestAnimationFrame(vo))}function po(e){Ze.delete(e)}var Kt=new Set,Vt=0,xt=!1,mo=()=>xt,bo=[1,.8,.65,.5],yt=0,St=new Set,go=()=>bo[yt];function wo(e){return St.add(e),()=>{St.delete(e)}}var ye=[],pt=0,Yt=0,Ye=0,je=0,$e=0;function na(e){ye.push(e)}function ia(e,o){if(e-Yt>250&&(pt=e,Ye=0,je=0,ye.length=0),Yt=e,je++,o&&Ye++,e-pt<1e3)return;ye.sort((t,l)=>t-l),$e=(ye.length>=8?ye[ye.length>>1]:0)>34||Ye*3>je?$e+1:0,pt=e,Ye=0,je=0,ye.length=0,$e>=2&&yt<bo.length-1&&($e=0,yt++,St.forEach(t=>t()))}function vo(e){et=0;let o=(Ie?.inFlight(e)??0)>=2;if(Ie&&ia(e,o),o){et=requestAnimationFrame(vo);return}xt=e-Vt>=31,xt&&(Vt=e);let a=Ze;Ze=Kt,Kt=a;for(let r of a)r(e);a.clear()}function xo(e,o){let a=Math.min(e.radius,e.width/2,e.height/2)+Math.min(o.radius,o.width/2,o.height/2),r=Math.abs(e.x-o.x)-(e.width+o.width)/2+a,t=Math.abs(e.y-o.y)-(e.height+o.height)/2+a,l=Math.max(0,Math.hypot(Math.max(r,0),Math.max(t,0))+Math.min(Math.max(r,t),0)-a),d=Math.min(e.width,e.height,o.width,o.height),u=Math.min(1,Math.max(0,(l/d-.25)/.07));return 1-u*u*(3-2*u)}function yo(e,o,a){let r=o?1250:420,t=o?40:16,l=Math.max(1,Math.ceil(a*240)),d=a/l;for(let u=0;u<l;u++)e.velocity+=((Number(o)-e.value)*r-e.velocity*t)*d,e.value+=e.velocity*d;Math.abs(Number(o)-e.value)+Math.abs(e.velocity)<.001&&(e.value=Number(o),e.velocity=0)}var Mt=["studio","window","sky","soft"],Sa=[...Mt,"auto"],Co=["edge","bubble"],Eo=["auto","dot","dash","pair","none"],Mo=["arc","crescent","streak","dot","mirror"],ra={radius:9999,bevel:24,thickness:520,iridescence:1,drainage:.6,swirl:.65,filmScale:1,oilOpacity:1,oilCoverage:1,oilEdge:0,oilEdgeFade:1,clearCenter:0,tint:"#ffffff00",soapColor:"auto",soapPalette:"natural",soapPaletteRed:"#ff6685",soapPaletteGold:"#f6d365",soapPaletteGreen:"#83e8a9",soapPaletteCyan:"#60dce9",soapPaletteBlue:"#7799ff",soapPaletteViolet:"#c084fc",soapShadeColor:"auto",soapHighlightColor:"auto",reflectivity:1.6,mirage:1,seeThrough:0,seeThroughBend:.3,opacity:-1,floorLight:1,windowLight:!1,windowStyle:"edge",windowLength:1,windowMargin:1,windowBend:.6,windowSize:1,windowWidth:1,windowGradient:.24,topFade:.4,topTail:1,topLength:1,windowHead:1,windowTail:1,glintShape:"auto",glintSize:1,glintIntensity:1,glintDistance:0,glintHeight:0,windowIntensity:1,windowTwin:!0,windowTwinShape:"mirror",keyLight:!0,bottomShade:!1,bottomShadeColor:"auto",reach:2.6,refraction:.08,glass:0,dispersion:1,environment:"studio",tilt:1,wobble:1,speed:1,paused:!1,seed:7,maxDpr:2},f=(e,o,a,r)=>Math.min(a,Math.max(o,Number.isFinite(e)?e:r)),Et=["soapPaletteRed","soapPaletteGold","soapPaletteGreen","soapPaletteCyan","soapPaletteBlue","soapPaletteViolet"],So=["uSoapPaletteRed","uSoapPaletteGold","uSoapPaletteGreen","uSoapPaletteCyan","uSoapPaletteBlue","uSoapPaletteViolet"];function Lo(e){let o=ra,a={...o,...e};return{radius:f(a.radius,0,9999,o.radius),bevel:f(a.bevel,2,200,o.bevel),thickness:f(a.thickness,0,2400,o.thickness),iridescence:f(a.iridescence,0,3,o.iridescence),drainage:f(a.drainage,0,1,o.drainage),swirl:f(a.swirl,0,1,o.swirl),filmScale:f(a.filmScale,.2,6,o.filmScale),oilOpacity:f(a.oilOpacity,0,1,o.oilOpacity),oilCoverage:f(a.oilCoverage,0,1,o.oilCoverage),oilEdge:f(a.oilEdge,0,400,o.oilEdge),oilEdgeFade:f(a.oilEdgeFade,0,3,o.oilEdgeFade),clearCenter:f(a.clearCenter,0,1,o.clearCenter),tint:typeof a.tint=="string"&&a.tint.trim()?a.tint:o.tint,soapColor:typeof a.soapColor=="string"&&a.soapColor.trim()?a.soapColor:o.soapColor,soapPalette:a.soapPalette==="custom"?"custom":"natural",...Object.fromEntries(Et.map(r=>[r,typeof a[r]=="string"&&a[r].trim()?a[r]:o[r]])),soapShadeColor:typeof a.soapShadeColor=="string"&&a.soapShadeColor.trim()?a.soapShadeColor:o.soapShadeColor,soapHighlightColor:typeof a.soapHighlightColor=="string"&&a.soapHighlightColor.trim()?a.soapHighlightColor:o.soapHighlightColor,reflectivity:f(a.reflectivity,0,6,o.reflectivity),mirage:f(a.mirage,0,3,o.mirage),seeThrough:f(a.seeThrough,0,1,o.seeThrough),seeThroughBend:f(a.seeThroughBend,0,2,o.seeThroughBend),opacity:f(a.opacity,-1,1,o.opacity),floorLight:f(a.floorLight,0,1,o.floorLight),windowLight:!!a.windowLight,windowStyle:Co.includes(a.windowStyle)?a.windowStyle:o.windowStyle,windowLength:f(a.windowLength,.3,2,o.windowLength),windowMargin:f(a.windowMargin,.4,2.2,o.windowMargin),windowBend:f(a.windowBend,0,1,o.windowBend),windowSize:f(a.windowSize,.4,2,o.windowSize),windowWidth:f(a.windowWidth,.3,2.5,o.windowWidth),windowGradient:f(a.windowGradient,0,1,o.windowGradient),topFade:f(a.topFade,0,1,o.topFade),topTail:f(a.topTail,.05,2,o.topTail),topLength:f(a.topLength,.2,2.5,o.topLength),windowHead:f(a.windowHead,.3,2,o.windowHead),windowTail:f(a.windowTail,.05,2.5,o.windowTail),glintShape:Eo.includes(a.glintShape)?a.glintShape:o.glintShape,glintSize:f(a.glintSize,0,3,o.glintSize),glintIntensity:f(a.glintIntensity,0,2,o.glintIntensity),glintDistance:f(a.glintDistance,-1,2,o.glintDistance),glintHeight:f(a.glintHeight,-1.5,1.5,o.glintHeight),windowIntensity:f(a.windowIntensity,0,2,o.windowIntensity),windowTwin:a.windowTwin!==!1,windowTwinShape:Mo.includes(a.windowTwinShape)?a.windowTwinShape:o.windowTwinShape,keyLight:a.keyLight!==!1,bottomShade:!!a.bottomShade,bottomShadeColor:typeof a.bottomShadeColor=="string"&&a.bottomShadeColor.trim()?a.bottomShadeColor:o.bottomShadeColor,reach:f(a.reach,.5,8,o.reach),refraction:f(a.refraction,0,1,o.refraction),glass:f(a.glass,0,1,o.glass),dispersion:f(a.dispersion,0,3,o.dispersion),environment:Mt.includes(a.environment)?a.environment:o.environment,tilt:f(a.tilt,0,2,o.tilt),wobble:f(a.wobble,0,3,o.wobble),speed:f(a.speed,0,4,o.speed),paused:!!a.paused,seed:f(a.seed,0,9999,o.seed),maxDpr:f(a.maxDpr,.5,3,o.maxDpr)}}var He=new Map,Y=null,To=new Map;function me(e){let o=To.get(e);if(o)return o;if(Y??(Y=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Y)return[0,0,0,0];Y.clearRect(0,0,1,1),Y.fillStyle="#000",Y.fillStyle=e,Y.fillRect(0,0,1,1);let[a,r,t,l]=Y.getImageData(0,0,1,1).data,d=[a/255,r/255,t/255,l/255];return To.set(e,d),d}var la=[0,0,0,0];function sa(e){if(Y??(Y=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Y)return[1,1,1];Y.fillStyle="#000",Y.fillStyle=e;let o=String(Y.fillStyle),a=o.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);if(a)return[1,2,3].map(t=>parseInt(a[t],16)/255);let r=o.match(/[\d.]+/g)?.map(Number)??[255,255,255];return[r[0]/255,r[1]/255,r[2]/255]}function Bo(e,o,a,r){let t=Zt(e),l=t??jt(),d=t?null:e.getContext("2d");if(!l||!t&&!d)return null;let{gl:u,u:n,set:i}=l,c=a,B=s=>s.tint.trim().toLowerCase()==="auto"?[...A?[1,1,1]:[0,0,0],Math.max(0,s.opacity)]:s.opacity<0?me(s.tint):[...sa(s.tint),s.opacity],O=s=>s.trim().toLowerCase()==="auto"?la:me(s),N=O(a.soapColor),b=O(a.soapShadeColor),z=O(a.soapHighlightColor),L=Et.map(s=>me(a[s])),R=s=>({glintShape:Eo.indexOf(s.glintShape),windowStyle:Co.indexOf(s.windowStyle),twinShape:Mo.indexOf(s.windowTwinShape),environment:Mt.indexOf(s.environment)}),C=s=>s.bottomShadeColor.trim().toLowerCase()==="auto"?[0,0,0,-1]:me(s.bottomShadeColor),k=R(a),I=C(a),y=o.closest("[data-theme]")?.getAttribute("data-theme"),A=y==="light"||y!=="dark"&&!matchMedia("(prefers-color-scheme: dark)").matches,Q=B(a),re=!1,le=!1,W=!0,Z=0,q=0,w=0,E=Math.random(),g=!0,M=!1,P=1,J=1,X=1,T=null,K=1,he=1,Be=1,ee=null,be=1,fe=1,_e=window.matchMedia?.("(prefers-reduced-motion: reduce)"),pe=_e?.matches??!1,G=Array.from({length:4},()=>({value:0,velocity:0})),te={value:0,velocity:0},Re=!1,se={value:0,velocity:0},Te=!0,De=()=>Te&&!pe?se.value*Math.min(1.6,c.wobble/.4):0,ke=()=>1+.36*De(),Ce=[0,0],ue=[0,0],j={x:0,y:0,inside:!1,time:0},Ro=()=>{let s=Math.min(K,fe);return[K/s,fe/s]},ko=s=>{let p=2*Math.PI*2.1,x=p*Math.sqrt(30/12),m=.09;G.forEach((h,ae)=>{let V=ae<2?p:x;h.velocity+=(-V*V*h.value-2*m*V*h.velocity)*s,h.value+=h.velocity*s});let H=2*Math.PI*3.2,_=Re&&!Te?.075*c.wobble:0;te.velocity+=(-H*H*(te.value-_)-2*.22*H*te.velocity)*s,te.value+=te.velocity*s;for(let h=0;h<2;h++)ue[h]+=(Ce[h]-ue[h])*Math.min(1,s*4)},oe=new Float32Array(9),U=null,Ue=null,tt=()=>{},ge=e.closest("[data-soap-bubble]")??o,$,Po=s=>{let p=ge.getBoundingClientRect();for(let x of s.querySelectorAll("[data-soap-bubble]")){if(x===ge||x.contains(ge)||ge.contains(x)||!x.querySelector("canvas"))continue;let m=x.getBoundingClientRect(),H=Math.max(p.left,m.left),_=Math.min(p.right,m.right),h=Math.max(p.top,m.top),ae=Math.min(p.bottom,m.bottom);if(H>=_||h>=ae)continue;let V=document.elementsFromPoint((H+_)/2,(h+ae)/2),ne=V.findIndex(Le=>ge.contains(Le)),Oe=V.findIndex(Le=>x.contains(Le));if(ne>=0&&(Oe<0||ne<Oe))return!0}return!1},we=!1,Ee=()=>{let s,p=g&&!document.hidden;if(U&&c.seeThrough>0&&Q[3]<1){let m=ge.closest("[data-soap-bubble-group]")!=null;m&&!p?s=null:Po(U.element)&&(s=m?null:ge)}let x=s!==void 0&&p;s===$&&x===we||(U&&$!==void 0&&Ge(U,$,-1,we?-1:0),$=s,we=x,U&&$!==void 0&&Ge(U,$,1,we?1:0))},Me=(s=!1)=>{if(re)return!1;if(!l.ready())return F(),!1;let[p,x]=Ro(),m=Math.min(K,fe)/2,H=m*P,_=e.getBoundingClientRect(),h=o.getBoundingClientRect(),ae=_.width?J/_.width:1,V=h.width/he,ne=h.height/Be,Oe=ee?ee.x+ee.width/2:he/2,Le=ee?ee.y+ee.height/2:Be/2,Ae=(h.left+Oe*V-_.left)*ae,Je=(h.top+Le*ne-_.top)*ae,Ot=null;if(s){let S=2*P,D=Math.max(0,Math.floor((Ae-K/2)*P-S)),v=Math.max(0,Math.floor((Je-fe/2)*P-S)),ie=Math.min(e.width,Math.ceil((Ae+K/2)*P+S)),de=Math.min(e.height,Math.ceil((Je+fe/2)*P+S));ie>D&&de>v&&(Ot={x:D,y:v,width:ie-D,height:de-v})}let[zo,Fo]=l.begin(e.width,e.height,Ot);i.f2(n.uCenter,zo+Ae*P,Fo+e.height-Je*P),i.f1(n.uRadius,H),i.f2(n.uExtent,p,x),i.f1(n.uPressScale,ke());let at=[];if(Te&&!pe&&!o.parentElement?.matches(".soap-bubble-menu[data-open]")){for(let[S,D]of He){if(S===o||!S.isConnected||D.scope()!==Ue||S.parentElement?.matches(".soap-bubble-menu[data-open]")||Math.max(De(),D.strength())<=.001)continue;let v=Tt(S);if(!v.width||!v.height)continue;let ie=xo({x:h.left+h.width/2,y:h.top+h.height/2,width:h.width,height:h.height,radius:c.radius*be*Math.min(V,ne)},{x:v.left+v.width/2,y:v.top+v.height/2,width:v.width,height:v.height,radius:D.corner()*Math.min(V,ne)});if(ie===0)continue;let de=Math.abs(h.left+h.width/2-v.left-v.width/2),ze=Math.abs(h.top+h.height/2-v.top-v.height/2),_t=Math.hypot(Math.max(0,de-(h.width+v.width)/2-Math.min(h.width,h.height)/2*(ke()-1)-Math.min(v.width,v.height)/2*(D.scale()-1)),Math.max(0,ze-(h.height+v.height)/2-Math.min(h.width,h.height)/2*(ke()-1)-Math.min(v.width,v.height)/2*(D.scale()-1)));_t<Math.min(h.width,h.height,v.width,v.height)*.4&&at.push({box:v,entry:D,distance:_t,spacing:ie})}at.sort((S,D)=>S.distance-D.distance)}let At=[0,0,0,0],zt=[0,0,0,0],Io=[n.uJoin0,n.uJoin1,n.uJoin2,n.uJoin3],Wo=[n.uJoinTint0,n.uJoinTint1,n.uJoinTint2,n.uJoinTint3];for(let S=0;S<4;S++){let D=at[S];if(!D)continue;let{box:v,entry:ie}=D,de=Math.min(v.width/V,v.height/ne)/2,ze=ie.scale();i.f4(Io[S],(v.left+v.width/2-h.left-h.width/2)/V/m,-(v.top+v.height/2-h.top-h.height/2)/ne/m,(v.width/V/2+de*(ze-1))/m,(v.height/ne/2+de*(ze-1))/m),At[S]=Math.min(de,ie.corner())*ze/m,zt[S]=.8*Math.min(1,de/m)*Math.min(1,Math.max(De(),ie.strength()))*D.spacing,i.v4(Wo[S],ie.tint())}i.v4(n.uJoinCorners,At),i.v4(n.uJoinAmounts,zt),i.f1(n.uCorner,Math.min(1,c.radius*be/m)),i.f1(n.uBevel,c.bevel*be/m),i.f1(n.uFilmScale,c.filmScale),i.f1(n.uOilOpacity,c.oilOpacity),i.f1(n.uOilCoverage,c.oilCoverage),i.f1(n.uOilEdge,c.oilEdge*be*P),i.f1(n.uOilFade,c.oilEdgeFade),i.f1(n.uClearCenter,c.clearCenter),i.v4(n.uTint,Q),i.v4(n.uSoapColor,N),i.v4(n.uSoapShadeColor,b),i.v4(n.uSoapHighlightColor,z),i.i1(n.uCustomSoapPalette,c.soapPalette==="custom"?1:0);for(let S=0;S<So.length;S++)i.v4(n[So[S]],L[S]);i.i1(n.uLightTheme,A?1:0),i.i1(n.uWindowLight,c.windowLight?1:0),i.i1(n.uKeyLight,c.keyLight?1:0),i.i1(n.uWindowTwin,c.windowTwin?1:0),i.f1(n.uWindowSize,c.windowSize),i.f1(n.uWindowWidth,c.windowWidth),i.f1(n.uWindowGradient,c.windowGradient),i.f1(n.uTopFade,c.topFade),i.f1(n.uTopTail,c.topTail),i.f1(n.uTopLength,c.topLength),i.f1(n.uWindowHead,c.windowHead),i.f1(n.uWindowTail,c.windowTail),i.i1(n.uGlintShape,k.glintShape),i.f1(n.uGlintSize,c.glintSize),i.f1(n.uGlintIntensity,c.glintIntensity),i.f2(n.uGlintOffset,c.glintDistance,c.glintHeight),i.i1(n.uWindowStyle,k.windowStyle),i.f1(n.uWindowLength,c.windowLength),i.f1(n.uWindowMargin,c.windowMargin),i.f1(n.uWindowBend,c.windowBend),i.f1(n.uWindowIntensity,c.windowIntensity),i.i1(n.uTwinShape,k.twinShape),i.f1(n.uSpark,E),i.i1(n.uBottomShade,c.bottomShade?1:0),i.v4(n.uShadeColor,I);let Go=Math.max(K,fe)/(16*be),nt=Math.min(1,Math.max(0,(Go-8)/6));i.f1(n.uOilLarge,nt*nt*(3-2*nt));let it=Math.hypot(G[0].value,G[1].value),rt=Math.hypot(G[2].value,G[3].value),Ft=it>0?Math.min(.12,it)/it:0,It=rt>0?Math.min(.08,rt)/rt:0;i.f4(n.uModeBasis,G[0].value*Ft,G[1].value*Ft,G[2].value*It,G[3].value*It);let Wt=te.value;i.f2(n.uSquash,1+Wt*.7,1-Wt),i.f1(n.uTime,q),i.f1(n.uFlow,w),i.f1(n.uThickness,c.thickness),i.f1(n.uIridescence,c.iridescence),i.f1(n.uDrainage,c.drainage),i.f1(n.uSwirl,c.swirl),i.f1(n.uReflectivity,c.reflectivity),i.f1(n.uMirage,c.mirage),i.f1(n.uSeeThrough,c.seeThrough),i.f1(n.uFloorLight,c.floorLight),i.f1(n.uReach,c.reach),i.f1(n.uRefraction,c.refraction),i.f1(n.uGlass,c.glass),i.f1(n.uDispersion,c.dispersion),i.f1(n.uSeed,c.seed%97*.731),i.i1(n.uEnvironment,k.environment);let Gt=(ue[0]*.35+Math.sin(q*.13)*.05)*c.tilt,Ht=(ue[1]*.25+Math.cos(q*.11)*.03)*c.tilt,lt=Math.cos(Gt),st=Math.sin(Gt),ut=Math.cos(Ht),ct=Math.sin(Ht);oe[0]=lt,oe[1]=st*ct,oe[2]=-st*ut,oe[3]=0,oe[4]=ut,oe[5]=ct,oe[6]=st,oe[7]=-lt*ct,oe[8]=lt*ut,i.m3(n.uEnvRotation,oe);let ce=U?.size?U:null;i.i1(n.uHasBackdrop,ce?1:0);let dt=ce&&$!==void 0?ao(u,ce,$):null;if(i.i1(n.uHasCovered,dt?1:0),dt&&(i.f1(n.uCoveredBend,c.seeThroughBend),u.activeTexture(u.TEXTURE3),u.bindTexture(u.TEXTURE_2D,dt)),u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,ce?oo(u,ce):l.emptyTexture),ce){let S=Tt(ce.element);i.f2(n.uBackdropOrigin,(h.left+Oe*V-S.left)/Math.max(1,S.width),(h.top+Le*ne-S.top)/Math.max(1,S.height)),i.f2(n.uBackdropSize,ce.size[0],ce.size[1]),i.f2(n.uBackdropScale,m/Math.max(1,S.width),m/Math.max(1,S.height))}return i.i1(n.uHasLayer,T?1:0),T&&(i.f4(n.uLayerRect,(T.x+T.width/2-Ae)/m,-(T.y+T.height/2-Je)/m,T.width/2/m,T.height/2/m),i.f1(n.uLayerCorner,T.radius/m),i.f1(n.uLayerFill,(T.x+T.width*Math.min(1,Math.max(0,T.fill))-Ae)/m),i.v4(n.uLayerTrack,me(T.track)),i.v4(n.uLayerFrom,me(T.from)),i.v4(n.uLayerTo,me(T.to??T.from))),u.drawArrays(u.TRIANGLES,0,3),l.present(d),M||(M=!0,r?.()),!0},Lt=()=>g&&!pe&&!document.hidden,Oo=()=>!c.paused&&Lt(),Bt=()=>Lt()&&(Re||Math.abs(se.value)+Math.abs(se.velocity)>1e-4||Math.abs(te.value)+Math.abs(te.velocity)>1e-4||G.some(s=>Math.abs(s.value)+Math.abs(s.velocity)*.1>1e-4)||ue.some((s,p)=>Math.abs(s-Ce[p])>.001)),Rt=s=>{le=!1;let p=Oo(),x=Bt();if(p&&!x&&!W&&!mo()){F();return}let m=Z?Math.min(1/20,(s-Z)/1e3):1/60;if(Z=s,Te&&!pe){let H=se.value;if(yo(se,Re,m),H!==se.value){o.style.setProperty("--soap-bubble-press",String(Math.max(0,se.value))),W=!0;for(let[_,h]of He)_!==o&&h.invalidate()}}if(p&&(q+=m*c.speed,w+=m*c.speed),x){let H=Math.max(1,Math.ceil(m*240)),_=c.paused?1:Math.max(.25,c.speed);for(let h=0;h<H;h++)ko(m*_/H)}Me(p&&!x&&!W)&&(W=!1),p||Bt()?F():Z=0};function F(){le||re||(le=!0,fo(Rt))}let Ne=()=>{let s=getComputedStyle(e);J=Math.max(1,Number.parseFloat(s.width)||e.clientWidth),X=Math.max(1,Number.parseFloat(s.height)||e.clientHeight),he=Math.max(1,o.clientWidth),Be=Math.max(1,o.clientHeight),K=ee?ee.width:he,fe=ee?ee.height:Be,be=(Number.parseFloat(getComputedStyle(o).fontSize)||16)/16;let p=Math.min(window.devicePixelRatio||1,c.maxDpr);P=Math.max(Math.min(1,p),p*go()),P=Math.min(P,Math.sqrt(8e5/(J*X)));let x=Math.max(1,Math.round(J*P)),m=Math.max(1,Math.round(X*P));e.width!==x&&(e.width=x),e.height!==m&&(e.height=m),Ee(),Me(),F()},ot=new ResizeObserver(Ne);ot.observe(e),ot.observe(o);let kt=new IntersectionObserver(([s])=>{g=s?.isIntersecting??!0,Ee(),Z=0,g&&F()});kt.observe(e);let Ao=wo(Ne),qe=()=>{pe=_e?.matches??!1,Ee(),pe&&(se.value=se.velocity=0,o.style.removeProperty("--soap-bubble-press")),Z=0,F()},Pt=()=>{(U?.size||T)&&F()};_e?.addEventListener?.("change",qe),document.addEventListener("visibilitychange",qe),window.addEventListener("scroll",Pt,{passive:!0,capture:!0}),Te&&He.set(o,{scale:ke,strength:De,corner:()=>c.radius*be,tint:()=>Q,scope:()=>Ue,invalidate:()=>{W=!0,F()}}),Ne();let Pe=(s,p)=>{if(pe)return;let x=s*c.wobble;G[0].velocity+=Math.cos(p*2)*x,G[1].velocity+=Math.sin(p*2)*x,G[2].velocity+=Math.cos(p*3)*x*.5,G[3].velocity+=Math.sin(p*3)*x*.5,F()};return{update(s){c=s,Q=B(s),Ee(),N=O(s.soapColor),b=O(s.soapShadeColor),z=O(s.soapHighlightColor),L=Et.map(p=>me(s[p])),k=R(s),I=C(s),Z=0,Ne()},setBackdrop(s){s!==Ue&&(U&&$!==void 0&&Ge(U,$,-1,we?-1:0),$=void 0,we=!1,tt(),Ue=s,U=null,delete e.dataset.backdrop,tt=s?so(s,p=>{U=p,Ee();let x=p.size?"captured":"failed";e.dataset.backdrop!==x&&(e.dataset.backdrop=x),Me(),F()}):()=>{},Me(),F())},setLightTheme(s){A!==s&&(A=s,Q=B(c),Ee(),W=!0,F())},setLayer(s){T=s,Me()},invalidate(){W=!0,F()},pointer(s,p,x){let m=performance.now();if(x){let H=Math.max(16,m-j.time)/1e3,_=j.inside?(s-j.x)/H:0,h=j.inside?(p-j.y)/H:0;if(!j.inside)Pe(.35,Math.atan2(p,s));else{let ae=Math.min(6,Math.hypot(_,h));ae>.2&&Pe(ae*.02,Math.atan2(h,_))}Ce[0]=s,Ce[1]=p}else j.inside&&Pe(.25,Math.atan2(j.y,j.x)),Ce[0]=0,Ce[1]=0;j.x=s,j.y=p,j.inside=x,j.time=m,F()},motion(){return{pressScale:ke(),time:q,spark:E,flow:w,modes:G.map(s=>({...s})),squash:{...te},tilt:[ue[0],ue[1]]}},adopt(s){q=s.time,E=s.spark,w=s.flow,s.modes.forEach((p,x)=>Object.assign(G[x],p)),Object.assign(te,s.squash),ue[0]=s.tilt[0],ue[1]=s.tilt[1],W=!0,F()},setShape(s){ee=s,K=Math.max(1,s?s.width:he),fe=Math.max(1,s?s.height:Be),Me(),F()},rebound(){pe||(Pe(1.4,Math.PI/5),te.velocity-=.7*c.wobble,F())},press(s){s!==Re&&(Re=s,s||Pe(.6,Math.PI/2),F())},dispose(){if(re=!0,Te){He.delete(o),o.style.removeProperty("--soap-bubble-press");for(let s of He.values())s.invalidate()}t&&eo(e),po(Rt),U&&$!==void 0&&Ge(U,$,-1,we?-1:0),tt(),ot.disconnect(),kt.disconnect(),Ao(),_e?.removeEventListener?.("change",qe),document.removeEventListener("visibilitychange",qe),window.removeEventListener("scroll",Pt,{capture:!0})}}}return qo(ua);})();
