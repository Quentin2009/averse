// Le guide du site : à chaque étape, l'écran s'assombrit et l'endroit utile s'éclaire, comme la visite dans Averse.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches, M = $('#mots').dataset, V = window.Vitre;
let playing = null;
class Demo {
  constructor(el) {
    this.el = el; this.steps = JSON.parse(el.dataset.cadres); this.n = Math.max(...this.steps.map(s => s.i)) + 1; this.img = $('img', el); this.cam = $('.cam', el); this.spot = $('.spot', el); this.btns = $$('.etapes button', el); this.go = $('.jouer', el); this.at = -1; this.shot = -1;
    this.btns.forEach((b, i) => b.addEventListener('click', () => { this.stop(); this.show(i); if (innerWidth < 900) $('.ecr', el).scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }));
    this.go.addEventListener('click', () => this.timer ? this.stop() : this.play()); this.show(0);
  }
  show(i) {
    const s = this.steps[i], cut = s.i !== this.shot && this.shot >= 0; this.at = i;
    this.btns.forEach((b, k) => { b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    $('.ou', this.el).textContent = `${i + 1} / ${this.steps.length}`;
    if (cut && !still) this.cam.animate([{ opacity: .1 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
    this.shot = s.i; this.img.style.transform = `translateY(${-100 * s.i / this.n}%)`; this.place();
  }
  // La caméra s'approche de l'endroit éclairé, davantage sur un téléphone
  place() {
    const s = this.steps[this.at], r = s.r, small = this.el.clientWidth < 760; let z = 1, x = 0, y = 0;
    if (r) { const [a, b, w, h] = r, lim = (t, zz) => Math.max(100 - 100 * zz, Math.min(0, t)); z = Math.max(small ? Math.min(1.4, 96 / h) : 1, Math.min(small ? 2.5 : 1.6, 88 / w, 80 / h)); x = lim(50 - z * (a + w / 2), z); y = lim(50 - z * (b + h / 2), z); Object.assign(this.spot.style, { left: a + '%', top: b + '%', width: w + '%', height: h + '%' }); }
    this.spot.classList.toggle('off', !r); this.cam.style.setProperty('--z', z); this.cam.style.transform = `translate(${x}%,${y}%) scale(${z})`;
  }
  play() { if (playing) playing.stop(); playing = this; this.el.classList.add('joue'); this.go.lastElementChild.textContent = M.pause; this.show(this.at >= this.steps.length - 1 ? 0 : this.at); this.next(); }
  next() { const ms = 2400 + this.btns[this.at].textContent.length * 38; this.el.style.setProperty('--ms', ms + 'ms'); this.timer = setTimeout(() => { if (this.at >= this.steps.length - 1) return this.stop(); this.show(this.at + 1); this.next(); }, ms); }
  stop() { clearTimeout(this.timer); this.timer = null; if (playing === this) playing = null; this.el.classList.remove('joue'); this.go.lastElementChild.textContent = M.jouer; }
}
const demos = new Map($$('.demo').map(e => [e.closest('section').id, new Demo(e)]));
addEventListener('resize', () => demos.forEach(d => d.place()));
const see = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting && playing && playing.el === e.target) playing.stop(); })); demos.forEach(d => see.observe(d.el));
// Le menu dit où tu es, et la nuit change de décor en chemin
const secs = $$('section[data-decor]'), here = $('#ici'), links = $$('#sujets a'); let now = null, wait = false;
const where = () => { wait = false; let s = null; for (const e of secs) if (e.getBoundingClientRect().top < innerHeight * .5) s = e; if (s === now) return; now = s; here.textContent = s ? $('h2', s).textContent : M.sujets; links.forEach(a => a.toggleAttribute('aria-current', !!s && a.hash === '#' + s.id)); if (V && V.ok) V.show(s ? s.dataset.decor : 'eiffel', true); };
addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(where); } }, { passive: true }); where();
$('#sujets').addEventListener('click', e => { if (e.target.closest('a')) $('#sujets').hidePopover?.(); });
// Recherche : dans les titres, les étapes et les conseils ; un clic ouvre la bonne étape
const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' '), rows = $$('#liste a'), q = $('#q');
const index = rows.map(a => { const s = $(a.hash); return { a, small: $('small', a), title: flat(a.firstElementChild.textContent), steps: $$('.etapes button', s).map((b, i) => ({ i, t: $('span', b).textContent, f: flat(b.textContent) })), all: flat(s.textContent) }; });
q.addEventListener('input', () => { const w = flat(q.value).split(/\s+/).filter(Boolean); let n = 0; for (const x of index) { const ok = w.every(k => x.all.includes(k) || x.title.includes(k)); x.a.hidden = !ok; if (ok) n++; const s = w.length && ok ? x.steps.find(s => w.every(k => s.f.includes(k))) : null; x.small.textContent = s ? s.t : ''; x.a.dataset.etape = s ? s.i : ''; } $('#rien').hidden = !!n; });
q.form.addEventListener('submit', e => { e.preventDefault(); rows.find(a => !a.hidden)?.click(); });
for (const a of rows) a.addEventListener('click', () => { if (a.dataset.etape) { const d = demos.get(a.hash.slice(1)); d.stop(); d.show(+a.dataset.etape); } });
})();
