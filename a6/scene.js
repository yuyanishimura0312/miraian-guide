/* Scene: a stage that stays on the screen while the page is scrolled; camera and captions follow the scroll position 0..1.
   Without WebGL, or with script off, the still picture and all the words remain (class "live" is only set when this runs). */
(function () {
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
window.ss = ss; window.mixv = mix;
window.keyed = (ks, p) => { let i = 0; while (i < ks.length - 2 && p > ks[i + 1].p) i++; const a = ks[i], b = ks[i + 1], k = ss(a.p, b.p, p), o = {}; for (const n in a) if (n !== 'p') o[n] = mix(a[n], b[n], k); return o; };
window.scene = function (o) {
  const wrap = document.querySelector('.wrap'), stage = document.querySelector('.stage'), cv = document.getElementById('c'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let g;
  try { g = o.make(cv); } catch (e) { console.warn('still picture:', e.message); return; }
  document.documentElement.classList.add('live'); if (still) document.documentElement.classList.add('calm');
  const q = new URLSearchParams(location.search), fixP = q.has('p') ? +q.get('p') : null, end = q.has('end') || still; let run = true, t = 0, last = 0, p = 0, hp = null, hz = 0, size = '', dirty = 9, seen = true;
  const fit = () => { const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, r.width < 760 ? 2 : 1.6), k = r.width + 'x' + r.height; if (k === size) return; size = k; g.resize(r.width, r.height, d); g.phone = r.width < 760; dirty = 9; };
  const goal = () => { if (fixP !== null) return fixP; if (window.__goal !== undefined) return window.__goal; const r = wrap.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); };
  fit(); new ResizeObserver(fit).observe(stage); new IntersectionObserver(e => { seen = e[0].isIntersecting; dirty = 9; }).observe(stage);
  if (o.touch) { stage.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = cv.getBoundingClientRect(); hp = g.pick(e.clientX - r.left, e.clientY - r.top); }); stage.addEventListener('pointerleave', () => { hp = null; }); stage.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); hp = g.pick(e.clientX - r.left, e.clientY - r.top); if (e.pointerType === 'touch') setTimeout(() => { hp = null; }, 1600); }); }
  function step(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (seen || dirty > 0) { const P = goal(), was = p; p = still || fixP !== null || end ? P : p + (P - p) * Math.min(1, dt * 2.6); if (Math.abs(P - p) < .0002) p = P;
      if (run && !end) t += dt * 1.3; if (end) t = 60; const hw = hz; hz += ((hp && run ? 1 : 0) - hz) * Math.min(1, dt * 4); if (hp) { g.hand[0] += (hp[0] - g.hand[0]) * Math.min(1, dt * 7); g.hand[1] += (hp[1] - g.hand[1]) * Math.min(1, dt * 7); } g.hand[2] = hz * (o.lift || 0); g.t = t;
      if (dirty > 0 || p !== was || (run && !end && (o.alive ? o.alive(t, p) : true)) || Math.abs(hz - hw) > 1e-4) { o.frame(g, p, t); g.draw(); if (o.after) o.after(g, p, t); dirty--; window.__drawn = (window.__drawn || 0) + 1; } }
    requestAnimationFrame(step); }
  requestAnimationFrame(n => { last = n; step(n); }); const b = document.getElementById('stop'); if (b) b.onclick = () => { run = !run; dirty = 2; b.textContent = run ? '動きを止める' : '動かす'; b.setAttribute('aria-pressed', !run); }; return g; };
window.put = (e, x, y) => { e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; };
window.show = (e, k) => { e.style.opacity = k.toFixed(3); e.style.visibility = k < .01 ? 'hidden' : 'visible'; };
})();
