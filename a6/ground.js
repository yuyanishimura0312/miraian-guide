/* Ground: a block cut out of the land. The top is relief drawn with fine lines, the cut face shows the layers.
   One renderer for both sites: made-up ground for the course, surveyed ground for the guide.  x = east, z = north, y = up. */
(function () {
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const M = { // column-major 4x4
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(f, a, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  look(e, c) { const s = (a, b) => a.map((v, i) => v - b[i]), n = a => { const l = Math.hypot(...a); return a.map(v => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const f = n(s(c, e)), r = n(x(f, [0, 1, 0])), u = x(r, f); return new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -d(r, e), -d(u, e), d(f, e), 1]); } };
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
uniform mat4 uVP; uniform sampler2D uH; uniform vec2 uSize; uniform float uK,uT,uWave,uGrow; uniform vec3 uHand; uniform vec3 uEye;
float raw(vec2 q){ return texture(uH,q).r; }
float hand(vec2 q){ vec2 d=(q-uHand.xy)*uSize; return uHand.z*exp(-dot(d,d)/(uSize.x*uSize.x*.0042)); }
float top(vec2 q){ vec2 h=texture(uH,q).rg; float w=uWave*(sin(q.x*9.+uT*.35+q.y*4.)*.6+sin(q.x*17.-uT*.27+q.y*11.)*.4); return (h.r+h.g*uGrow)*uK+w+hand(q); }
vec3 at(vec2 q){ return vec3(q.x*uSize.x,top(q),q.y*uSize.y); }`;
const TOP_V = HEAD + `
in vec2 a; out vec2 q; out vec3 w; out vec3 n;
void main(){ q=a; w=at(a); vec2 e=vec2(.0022,.0036); float dx=(top(a+vec2(e.x,0))-top(a-vec2(e.x,0)))/(2.*e.x*uSize.x), dz=(top(a+vec2(0,e.y))-top(a-vec2(0,e.y)))/(2.*e.y*uSize.y); n=normalize(vec3(-dx,1.,-dz)); gl_Position=uVP*vec4(w,1.); }`;
const INK = `
uniform vec3 uC[12]; uniform vec3 uPaper; uniform float uBand,uTone,uFogA,uFogB,uPx; uniform vec2 uDir; uniform float uLines,uNow,uTopG;
float r1(float x){ return fract(sin(x*12.9898+4.1)*43758.5453); }
vec3 bandAt(float y,vec2 s){ float k=y/uBand+.10*sin(s.x*1.3+s.y*.7)+.05*sin(s.x*3.1-s.y*2.); float i=floor(k),f=fract(k); vec3 a=uC[int(mod(i,12.))],b=uC[int(mod(i+1.,12.))]; float aa=clamp(fwidth(k)*1.2,.004,.5); return mix(a,b,smoothstep(1.-aa,1.,f)); }`;
const TOP_F = HEAD.replace('in vec2 a;', '') + INK + `
in vec2 q; in vec3 w; in vec3 n; out vec4 o;
void main(){ float far=distance(w,uEye); vec3 b=bandAt(w.y,w.xz); float steep=1.-n.y; vec3 c=mix(uPaper,b,uTone*(.34+.9*smoothstep(0.,.35,steep)));
  c=mix(c,uPaper,.93*step(uNow,w.x)); c*=1.-.10*smoothstep(.0,.5,steep)*clamp(dot(n,normalize(vec3(.6,.2,.4))),0.,1.);
  float k=dot(q*uSize,uDir)*uLines,i=floor(k),f=abs(fract(k)-.5),aa=fwidth(k); float wd=(.55+.9*r1(i))*uPx; float l=1.-smoothstep(max(0.,(wd-.5)*aa),(wd+.5)*aa,.5-f); l=mix(l,min(1.,wd*2.*aa),smoothstep(.28,.6,aa));
  vec3 lc=mix(uC[int(r1(i+7.)*11.99)],vec3(.478,.251,.2),.30+.35*r1(i+3.)); c=mix(c,lc,l*(.42+.5*smoothstep(0.,.3,steep)));
  float lt=smoothstep(.80,.95,texture(uH,q).g/uTopG)*smoothstep(.5,1.,uGrow); c=mix(c,uPaper,lt*.94);
  float nw=abs(w.x-uNow),na=fwidth(w.x); if(uNow<1e4) c=mix(c,vec3(.478,.251,.2),1.-smoothstep(1.2*uPx*na,2.2*uPx*na,nw));
  c=mix(c,uPaper,smoothstep(uFogA,uFogB,far)); o=vec4(c,1.); }`;
const FACE_V = HEAD + `
in vec2 a; uniform vec4 uEdge; uniform float uBase; out vec3 w; out float d; out vec2 s;
void main(){ vec2 q=mix(uEdge.xy,uEdge.zw,a.x); w=at(q); float t=w.y; w.y=mix(uBase,t,a.y); d=t-w.y; s=q; gl_Position=uVP*vec4(w,1.); }`;
const FACE_F = HEAD.replace('in vec2 a;', '') + INK + `
in vec3 w; in float d; in vec2 s; out vec4 o; uniform float uFaceTone,uGrain;
void main(){ vec3 b=bandAt(w.y,w.xz); float to=step(uNow,w.x); vec3 c=mix(uPaper,b,uFaceTone*(1.-.93*to)); float x=w.x+w.z;
  float k=(w.y+.05*uBand*sin(x*2.3+w.y*4.)+.03*uBand*sin(x*6.1-w.y*9.))*uGrain,i=floor(k),f=abs(fract(k)-.5),aa=fwidth(k); float r=r1(i),wd=(.25+1.0*r)*uPx; float l=1.-smoothstep(max(0.,(wd-.5)*aa),(wd+.5)*aa,.5-f); l*=1.-smoothstep(.3,.7,aa);
  float dash=smoothstep(.2,.5,sin(x*(1.1+3.*r1(i+9.))+i*2.)+.75); bool light=r>.7; c=mix(c,light?uPaper:mix(b,vec3(.478,.251,.2),.45),l*dash*(light?.75:.5));
  c=mix(c,vec3(.478,.251,.2),(1.-smoothstep(0.,2.2*fwidth(d),d))*.55); if(uNow<1e4){ float na=fwidth(w.x); c=mix(c,vec3(.478,.251,.2),1.-smoothstep(1.2*uPx*na,2.2*uPx*na,abs(w.x-uNow))); } o=vec4(mix(c,uPaper,smoothstep(uFogA,uFogB,distance(w,uEye))),1.); }`;
const PATH_V = HEAD + `
in vec4 a; in vec2 b; uniform vec2 uRes; uniform float uWide,uLift; out float p; out float e;
void main(){ vec3 A=at(a.xy),B=at(a.zw); A.y+=uLift; B.y+=uLift; vec4 P=uVP*vec4(A,1.),Q=uVP*vec4(B,1.); vec2 d=(Q.xy/Q.w-P.xy/P.w)*uRes; float l=length(d); d=l>1e-3?d/l:vec2(1,0); vec2 n=vec2(-d.y,d.x); P.xy+=n*b.x*uWide/uRes*P.w; P.z-=.0009*P.w; p=b.y; e=b.x; gl_Position=P; }`;
const PATH_F = `#version 300 es
precision highp float; in float p; in float e; out vec4 o; uniform float uGo,uFrom; uniform vec3 uInk; uniform float uA; void main(){ if(p>uGo||p<uFrom) discard; o=vec4(uInk,1.)*uA*(1.-smoothstep(.72,1.,abs(e))); }`;

window.Ground = class {
  constructor(cv, o) {
    this.cv = cv; this.o = o; const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.keep });
    if (!gl) throw new Error('no webgl2'); gl.getExtension('OES_texture_float_linear'); this.lin = !!gl.getExtension('OES_texture_float_linear');
    this.p = { top: this.prog(TOP_V, TOP_F), face: this.prog(FACE_V, FACE_F), path: this.prog(PATH_V, PATH_F) };
    const { nx, ny } = o; this.tex = gl.createTexture(); this.setHeights(o.h, o.g);
    const [mx, my] = o.mesh || [Math.min(nx, 460), Math.min(ny, 290)], v = new Float32Array(mx * my * 2), ix = new Uint32Array((mx - 1) * (my - 1) * 6);
    for (let y = 0, k = 0; y < my; y++) for (let x = 0; x < mx; x++) { v[k++] = x / (mx - 1); v[k++] = y / (my - 1); }
    for (let y = 0, k = 0; y < my - 1; y++) for (let x = 0; x < mx - 1; x++) { const i = y * mx + x; ix.set([i, i + 1, i + mx, i + 1, i + mx + 1, i + mx], k); k += 6; }
    this.top = this.vao(this.p.top, { a: [v, 2] }, ix); this.topN = ix.length;
    const F = 700, f = new Float32Array((F + 1) * 4); for (let i = 0; i <= F; i++) f.set([i / F, 0, i / F, 1], i * 4); this.face = this.vao(this.p.face, { a: [f, 2] }); this.faceN = (F + 1) * 2;
    this.paths = []; this.t = 0; this.grow = 1; this.hand = [.5, .5, 0]; this.cam = o.cam;
  }
  prog(v, f) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; }
  vao(p, at, ix) { const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); for (const n in at) { const l = gl.getAttribLocation(p.p, n); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, at[n][0], gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, at[n][1], gl.FLOAT, false, 0, 0); }
    if (ix) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); } gl.bindVertexArray(null); return a; }
  setHeights(h, g) { const gl = this.gl, { nx, ny } = this.o, d = new Float32Array(nx * ny * 2); for (let i = 0; i < nx * ny; i++) { d[i * 2] = h[i]; d[i * 2 + 1] = g ? g[i] : 0; } this.h = h; this.g = g; gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, nx, ny, 0, gl.RG, gl.FLOAT, d);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, this.lin ? gl.LINEAR : gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }
  height(u, v) { const { nx, ny } = this.o, x = Math.min(nx - 1.001, Math.max(0, u * (nx - 1))), y = Math.min(ny - 1.001, Math.max(0, v * (ny - 1))), i = x | 0, j = y | 0, a = x - i, b = y - j, f = A => A ? (A[j * nx + i] * (1 - a) + A[j * nx + i + 1] * a) * (1 - b) + (A[j * nx + nx + i] * (1 - a) + A[j * nx + nx + i + 1] * a) * b : 0; return (f(this.h) + f(this.g) * this.grow) * this.o.k; }
  world(u, v, up = 0) { return [u * this.o.size[0], this.height(u, v) + up, v * this.o.size[1]]; }
  addPath(pts, o = {}) { // pts in 0..1; o: ink, wide(px), lift, a. resampled so the line lies on the ground
    const S = this.o.size, L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * S[0], (pts[i][1] - pts[i - 1][1]) * S[1])); const T = L[L.length - 1], n = Math.max(2, Math.ceil(T / (o.step || S[0] / 900))), q = [];
    for (let i = 0, k = 0; i <= n; i++) { const d = T * i / n; while (k < pts.length - 2 && L[k + 1] < d) k++; const f = Math.min(1, (d - L[k]) / ((L[k + 1] - L[k]) || 1)); q.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]); }
    const A = new Float32Array(q.length * 8), B = new Float32Array(q.length * 4); q.forEach((p, i) => { const r = i < q.length - 1 ? q[i + 1] : [2 * p[0] - q[i - 1][0], 2 * p[1] - q[i - 1][1]]; A.set([...p, ...r, ...p, ...r], i * 8); B.set([-1, i / n, 1, i / n], i * 4); });
    const w = Object.assign({ ink: '#7A4033', wide: 3, lift: 0, a: 1, go: 1, from: 0 }, o, { q, n: q.length * 2, vao: this.vao(this.p.path, { a: [A, 4], b: [B, 2] }) }); this.paths.push(w); return w; }
  resize(w, h, d) { this.w = w; this.H = h; this.d = d; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); }
  view() { const c = this.cam; this.vp = M.mul(M.persp(c.fov * Math.PI / 180, this.w / this.H, c.near || .05, c.far || 80), M.look(c.eye, c.at)); for (const i of [0, 4, 8, 12]) this.vp[i] *= -1; /* z is north: without this east would be on the left */ if (c.shift) { const s = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, c.shift[0], c.shift[1], 0, 1]); this.vp = M.mul(s, this.vp); } return this.vp; }
  project(p) { const m = this.vp, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return { x: (x / w * .5 + .5) * this.w, y: (.5 - y / w * .5) * this.H, w }; }
  pick(x, y) { // nearest ground point under the pointer: coarse search on the projected surface
    let b = 1e9, r = null; for (let j = 0; j <= 24; j++) for (let i = 0; i <= 48; i++) { const u = i / 48, v = j / 24, p = this.project(this.world(u, v)), d = (p.x - x) ** 2 + (p.y - y) ** 2; if (p.w > 0 && d < b) { b = d; r = [u, v]; } } return b < 9000 ? r : null; }
  use(P, u) { const gl = this.gl; gl.useProgram(P.p); for (const n in u) { const l = P.u[n], v = u[n]; if (l === undefined) continue; if (v instanceof Float32Array && v.length === 16) gl.uniformMatrix4fv(l, false, v); else if (n === 'uC') gl.uniform3fv(l, v); else if (Array.isArray(v)) gl['uniform' + v.length + 'fv'](l, v); else gl.uniform1f(l, v); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(P.u.uH, 0); }
  draw() { const gl = this.gl, o = this.o; this.view(); gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
    const c = { uVP: this.vp, uSize: o.size, uK: o.k, uT: this.t, uWave: o.wave || 0, uGrow: this.grow, uHand: this.hand, uEye: this.cam.eye, uC: o.colours.flatMap(rgb), uPaper: rgb('#FAF8F5'), uBand: o.band, uTone: o.tone ?? .6, uFogA: o.fog ? o.fog[0] : 1e5, uFogB: o.fog ? o.fog[1] : 1e6, uPx: this.d * (o.px || .8), uDir: o.dir || [0, 1], uLines: o.lines, uFaceTone: o.faceTone ?? .62, uGrain: o.grain, uBase: o.base, uNow: o.now ?? 1e5, uTopG: o.topG || 1e6 };
    this.use(this.p.top, c); gl.bindVertexArray(this.top); gl.drawElements(gl.TRIANGLES, this.topN, gl.UNSIGNED_INT, 0);
    for (const e of o.edges || [[0, 0, 1, 0]]) { this.use(this.p.face, { ...c, uEdge: e }); gl.bindVertexArray(this.face); gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.faceN); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const p of this.paths) { if (p.a <= 0 || p.go <= p.from) continue; this.use(this.p.path, { ...c, uRes: [this.cv.width, this.cv.height], uWide: p.wide * this.d, uLift: p.lift, uGo: p.go, uFrom: p.from, uInk: rgb(p.ink), uA: p.a }); gl.bindVertexArray(p.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, p.n); } gl.disable(gl.BLEND); }
};
/* word(text, nx, ny, box, blur): a soft relief of real letters, 0..1, for the g channel */
window.Ground.word = function (nx, ny, draw, blur) { const S = 2, c = document.createElement('canvas'); c.width = nx * S; c.height = ny * S; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = `blur(${blur * S}px)`; g.scale(S, S); draw(g); /* row 0 is the near edge, so the caller draws with y pointing away */ const d = g.getImageData(0, 0, nx * S, ny * S).data, o = new Float32Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) o[y * nx + x] = d[(y * S * nx * S + x * S) * 4 + 3] / 255; return o; };
})();
