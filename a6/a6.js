/* a5: papers are laid down once when a part comes into view; the garden window opens as the page is read. The page is complete without this file. */
(function () {
const $$ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (still || !('IntersectionObserver' in window)) { document.documentElement.classList.add('still'); return; }
const io = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; const t = e.target; io.unobserve(t); t.classList.add('go'); setTimeout(() => t.classList.remove('mv', 'go'), 2600); }), { threshold: .12 });
$$('.fig,.whos').forEach(f => { if (f.getBoundingClientRect().top < innerHeight) return; $$('.sh', f).forEach((s, i) => s.style.setProperty('--i', i % 5)); f.classList.add('mv'); io.observe(f); });
addEventListener('beforeprint', () => $$('.mv').forEach(f => f.classList.remove('mv')));
document.addEventListener('focusin', e => { const f = e.target.closest('.mv'); if (f) f.classList.remove('mv'); });
const into = document.querySelector('.into'); if (!into) return; const hole = into.querySelector('.hole img'); let tick = 0;
const open = () => { tick = 0; const r = into.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (innerHeight * .95))), e = k * k * (3 - 2 * k), a = (1 - e) * 20, b = (1 - e) * 16; hole.style.clipPath = e >= 1 ? '' : `inset(${b}% ${a}%)`; hole.style.transform = `scale(${1.12 - .12 * e})`; };
addEventListener('scroll', () => { if (!tick) { tick = 1; requestAnimationFrame(open); } }, { passive: true }); addEventListener('resize', open); open();
})();
/* seats as grains: follows the numbers that seats.js has written, nothing of its own. Grains only dance and settle; the ones over "who came" pass as one scrolls. */
(function () {
var still = matchMedia('(prefers-reduced-motion:reduce)').matches, n = document.getElementById('seatn'), box = document.getElementById('seats');
if (n) { var g = [].slice.call(box.querySelectorAll('.se')), ws = box.querySelector('[data-seat=ws]'), num = function (e) { return /満席/.test(e.textContent) ? 0 : parseInt((e.textContent.match(/\d+/) || ['x'])[0], 10); };
  var put = function () { var free = num(n) + num(ws); if (isNaN(free)) return; var t = Math.max(0, Math.min(50, 50 - free)); g.forEach(function (e, i) { e.classList.toggle('on', i < t); }); document.getElementById('taken').textContent = t; document.getElementById('seatn2').textContent = free; };
  box.classList.add('ready'); [n, ws].forEach(function (e) { new MutationObserver(put).observe(e, { childList: true, characterData: true, subtree: true }); }); put(); }
var road = document.querySelector('.way5 .m-route'); if (road && !still && road.getTotalLength) { var L = road.getTotalLength(), k = road.getScreenCTM(); L = L * (k ? Math.max(k.a, 1) : 1) + 40; road.style.strokeDasharray = L; road.style.strokeDashoffset = L; road.getBoundingClientRect(); road.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.5,0,.2,1) .3s'; road.style.strokeDashoffset = 0; setTimeout(function () { road.removeAttribute('style'); }, 2300); }
if (still || !('IntersectionObserver' in window)) return;
var set = [].slice.call(document.querySelectorAll('.danc,.seat')); set.forEach(function (e) { e.classList.add('up'); }); var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('down'); setTimeout(function () { e.target.classList.remove('up', 'down'); }, 3600); }); }, { threshold: .3 }); set.forEach(function (e) { io.observe(e); });
addEventListener('beforeprint', function () { set.forEach(function (e) { e.classList.remove('up'); }); });
var f = document.querySelector('.fl'); if (!f) return; var tick = 0, go = function () { tick = 0; var b = f.getBoundingClientRect(), q = (innerHeight - b.top) / (innerHeight + b.height); if (q > -.1 && q < 1.1) f.style.transform = 'translateX(' + ((q - .5) * 7).toFixed(2) + 'vw)'; };
addEventListener('scroll', function () { if (!tick) { tick = 1; requestAnimationFrame(go); } }, { passive: true }); go();
})();
