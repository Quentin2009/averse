// Aperçu en direct du style « néon sous la pluie » : même pluie, mêmes mots et même orage que src/Neon.tsx, dessinés dans la page.
// Partagé par le studio (page Vidéos musique) et le site (atelier) : modifier studio/apercu.js, puis le recopier dans site/.
window.Apercu = (() => {
let W = 1080; const H = 1920, FONT = '"Segoe UI Black","Arial Black",Arial,sans-serif', rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const COLORS = { nuit: ['Violet de nuit', '#e07bff', '#e07bff'], glace: ['Bleu glace', '#5ce1ff', '#ff4fd8'], rose: ['Rose', '#ff5fd2', '#5ce1ff'], violet: ['Violet', '#b18cff', '#5cffc9'], vert: ['Vert', '#4dff9d', '#ffe14d'], rouge: ['Rouge', '#ff4d5e', '#ffd34d'], or: ['Or', '#ffd34d', '#ff6a4d'] };
/** Un mot après l'autre : les mots courts se collent au suivant, la fin de phrase dure plus longtemps. Durées en secondes, à vitesse normale. */
function words(text) {
  const out = []; let t = 0.15;
  for (const line of String(text || '').replace(/\[[\d:.]+\]/g, '').split(/\n+/)) {
    const l = line.trim().split(/\s+/).filter(Boolean).slice(0, 60), parts = [];
    for (let i = 0; i < l.length; i++) { let w = l[i]; while (w.length < 3 && i + 1 < l.length && !/[.!?,…]$/.test(w)) w += ' ' + l[++i]; parts.push(w.replace(/^[«"(]+\s*|[.,;:»")]+$/g, '').slice(0, 26)); }
    parts.filter(Boolean).forEach((w, i, a) => { const end = i === a.length - 1, d = Math.min(0.75, 0.3 + w.length * 0.03) + (end ? 0.35 : 0); out.push({ t: w, f: t, u: t + d - (end ? 0.12 : 0), k: end && a.length > 1 }); t += d; });
  }
  return { list: out, length: t + 0.3 };
}
function bolt(g, n, a, color) {
  g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = a; g.strokeStyle = '#fff'; g.shadowColor = color;
  const path = (x, y, to, lean, seed, wide, deep) => { const p = [[x, y]]; for (let i = 0; y < to; i++) { y += 9 + 24 * rnd(seed + i); x += lean * 9 + (rnd(seed + i + 0.5) - 0.5) * 58; p.push([x, y]); if (deep && rnd(seed + i + 0.8) > 0.9) path(x, y, y + 160 + 260 * rnd(seed + i), rnd(seed + i + 0.2) > 0.5 ? 1.6 : -1.6, seed + i * 9 + 3, wide * 0.45, 0); }
    for (const b of [30, 8]) { g.shadowBlur = b; g.lineWidth = wide; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); } };
  path(W * (0.18 + 0.64 * rnd(n * 3.3)), -20, 620 + 260 * rnd(n), (rnd(n + 0.4) - 0.5) * 0.9, n * 17, 5, 1); g.restore();
}
/** Son : même élément pour l'écoute, l'écho du ralenti et la mesure des basses. À créer après un clic. */
function sound(el) {
  const ac = new AudioContext(), src = ac.createMediaElementSource(el), out = ac.createGain(), v = ac.createConvolver(), wet = ac.createGain(), an = ac.createAnalyser(), n = Math.round(ac.sampleRate * 2.4), b = ac.createBuffer(2, n, ac.sampleRate);
  for (let k = 0; k < 2; k++) { const q = b.getChannelData(k); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  v.buffer = b; wet.gain.value = 0; an.fftSize = 256; const data = new Uint8Array(an.frequencyBinCount); let low = 0;
  // Même ordre que le montage : basses, écho, puis le son qui tourne (un tour en 8 s environ)
  const bass = ac.createBiquadFilter(), pan = ac.createStereoPanner(), lfo = ac.createOscillator(), depth = ac.createGain(); bass.type = 'lowshelf'; bass.frequency.value = 110; bass.gain.value = 0; lfo.frequency.value = 1 / 8; depth.gain.value = 0; lfo.connect(depth).connect(pan.pan); lfo.start();
  src.connect(an); src.connect(bass); bass.connect(out); bass.connect(v).connect(wet).connect(out); out.connect(pan).connect(ac.destination);
  return { ac, out, wet, freq: data, set(m) { bass.gain.value = m.bass * 0.9; wet.gain.value = m.echo * 0.1; depth.gain.value = m.spin * 0.095; out.gain.value = 1 - m.bass * 0.045; }, beat() { an.getByteFrequencyData(data); const x = (data[1] + data[2] + data[3]) / 765, r = Math.max(0, Math.min(1, (x - low) * 5)); low += (x - low) * 0.06; return r; } };
}
/** Dessine en continu dans un canvas. read() rend les réglages du moment : { image, film, words, color, plain, storm, rate, title, sign, beat, time } */
function live(canvas, read) {
  const g = canvas.getContext('2d'), mots = new Map(), past = []; let on = false, t0 = 0, prev = 0, hit = 0, strike = -9, count = 0, quiet = 0, raf = 0;
  const size = s => { let w = mots.get(s); if (!w) { g.font = `900 100px ${FONT}`; w = Math.max(0.1, g.measureText(s.toUpperCase()).width / 100); if (mots.size > 400) mots.clear(); mots.set(s, w); } return w; };
  function draw(now) {
    const o = read(), dt = Math.min(0.1, (now - prev) / 1000); prev = now; W = canvas.width * H / canvas.height; const t = o.time ?? (now - t0) / 1000, f = t * 30, k = canvas.height / H, [, color, accent] = COLORS[o.color] || COLORS.nuit;
    const b = o.beat || 0; hit = Math.max(hit * Math.exp(-dt * 9), b); quiet += dt;
    if (o.skin && window.Lecteur) { window.Lecteur.paint(g, canvas.width, canvas.height, { skin: o.skin, move: true, title: o.title, artist: o.artist, img: o.cover, now: o.now ?? t, length: o.length || 180, level: o.playing ? 0.25 + hit : 0.35, t }); if (o.sign) { g.font = `700 ${Math.round(canvas.width / 36)}px "Segoe UI",Arial,sans-serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(o.sign, canvas.width / 2, canvas.height * 0.9); } return; }
    if (o.storm && ((b > 0.72 && quiet > 1.6) || quiet > 5)) { strike = now; count++; quiet = 0; }
    const age = (now - strike) / 1000 * 30, flash = o.storm && age < 14 ? (age < 1 ? 1 : age < 2 ? 0.45 : Math.exp(-(age - 2) / 3.2) * 0.85) : 0;
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#04030c'; g.fillRect(0, 0, W, H);
    const film = o.film && o.film.videoWidth ? o.film : null, pic = film || (o.image && o.image.complete && o.image.naturalWidth ? o.image : null);
    if (pic) { const pw = film ? film.videoWidth : pic.naturalWidth, ph = film ? film.videoHeight : pic.naturalHeight, z = Math.max(W / pw, H / ph) * (1.04 + 0.02 * Math.sin(t / 3) + 0.025 * hit + 0.05 * flash + (o.pulse ? 0.075 * hit : 0)), x = (W - pw * z) / 2 + Math.sin(age * 2.6) * 16 * flash, y = (H - ph * z) / 2 + Math.cos(age * 3.1) * 11 * flash;
      if (film || o.dim) g.filter = `brightness(${0.62 * (o.plain && film ? 0.62 : 1) * (1 + 0.75 * flash)}) contrast(1.15) saturate(${o.plain ? 0.62 : 0.78})`; g.drawImage(pic, x, y, pw * z, ph * z); g.filter = 'none'; }
    if (flash > 0.02) { g.globalCompositeOperation = 'screen'; const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#e9e4ff'); s.addColorStop(0.55, color); s.addColorStop(1, 'transparent'); g.globalAlpha = 0.3 * flash; g.fillStyle = s; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (!film && age < 6) bolt(g, count, [1, 0.35, 0.95, 0.6, 0.3, 0.12][Math.floor(age)] || 0, color); }
    const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(0,0,0,.45)'); v.addColorStop(0.22, 'rgba(0,0,0,.12)'); v.addColorStop(0.66, 'rgba(0,0,0,.16)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    if (o.pulse && hit > 0.05) { const q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.55); q.addColorStop(0, color + '00'); q.addColorStop(1, color + Math.round(120 * hit).toString(16).padStart(2, '0')); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    window.Ambiances.paint(window.Ambiances.clean(o.weather), g, f, hit, color, W, H);
    past.unshift(Math.max(hit, Math.min(1, b * 0.8))); past.length = Math.min(past.length, 60); if (o.wave) window.Ambiances.wave(g, i => past[i] || 0, color, W, W >= H);
    // Le mot du moment ; sans texte, le titre
    const w = o.words, at = w && w.list.length ? (t * (o.rate || 1)) % w.length : 0, m = w && w.list.length ? w.list.find(x => at >= x.f && at < x.u) : o.title ? { t: o.title, f: -9 } : null;
    if (m) { const c = m.k ? accent : color, wide = size(m.t), px = Math.min((o.plain ? 92 : m.k ? 168 : 146) * (W >= H ? 1.45 : 1), W * 0.778 / wide), pop = Math.min(1 + (o.plain ? 0.06 : 0.2) * Math.exp(-(at - m.f) * 30 / 1.7), Math.max(1, W * 0.852 / (px * wide))) * (1 + 0.025 * hit);
      g.save(); g.translate(W / 2, 890); g.scale(pop, pop); g.font = `900 ${px}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.shadowColor = c; const s = m.t.toUpperCase(); for (const q of [46 + 30 * hit, 14 + 16 * hit]) { g.shadowBlur = q * k; g.fillText(s, 0, 0); } g.restore(); }
    if (o.sign) { g.font = '700 30px "Segoe UI",Arial,sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillText(o.sign, W / 2, W >= H ? 1245 : 1345); }
  }
  const loop = now => { if (!on) return; draw(now); raf = requestAnimationFrame(loop); };
  return { start() { if (on) return; on = true; prev = performance.now(); if (!t0) t0 = prev; raf = requestAnimationFrame(loop); }, stop() { on = false; cancelAnimationFrame(raf); }, reset() { t0 = performance.now(); }, once() { prev = performance.now(); if (!t0) t0 = prev; draw(prev); }, get on() { return on; } };
}
return { COLORS, words, sound, live };
})();
