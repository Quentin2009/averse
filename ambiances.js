// Ambiances posées sur l'image des vidéos musique : pluie, neige, fumée, vieille cassette, voiture de nuit.
// Un seul fichier pour le montage (src/Neon.tsx), l'aperçu du studio et le site : modifier studio/ambiances.js, puis le recopier dans site/.
// Tout dépend du numéro d'image (30 par seconde) : deux rendus donnent la même chose. hit : force du temps (0 à 1), W et H : taille de l'image.
(root => {
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, TAU = Math.PI * 2, mod = (a, b) => ((a % b) + b) % b;
const NAMES = { pluie: ['🌧️', 'Pluie'], neige: ['❄️', 'Neige'], fumee: ['🌫️', 'Fumée'], cassette: ['📼', 'Vieille cassette'], voiture: ['🚗', 'Voiture de nuit'] };
const soft = (g, x, y, r, stops) => { const d = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([k, c]) => d.addColorStop(k, c)); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); };
const hex = a => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
// Perles d'eau sur la vitre : elles glissent par à-coups
function beads(g, f, W, H, count = 34) {
  for (let i = 0; i < count; i++) {
    const life = 110 + rnd(i) * 160, n = f + rnd(i + 0.5) * life, turn = Math.floor(n / life), t = mod(n, life) / life, x = rnd(i * 3 + turn) * W, y = rnd(i * 5 + turn) * H * 0.9 + (t > 0.55 ? ((t - 0.55) / 0.45) ** 2 * 420 : 0), r = 3 + rnd(i + turn * 2) * 6, a = Math.min(1, t * 8, (1 - t) * 6);
    const d = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r); d.addColorStop(0, `rgba(255,255,255,${0.55 * a})`); d.addColorStop(0.5, `rgba(190,215,255,${0.16 * a})`); d.addColorStop(1, `rgba(190,215,255,${0.03 * a})`); g.fillStyle = d; g.beginPath(); g.ellipse(x, y, r, r * 1.25, 0, 0, 7); g.fill();
  }
}
function drops(g, f, hit, W, H, share = 1) {
  g.lineCap = 'round'; const area = W * H / 2073600;
  for (const [k, count, speed, len, width, alpha] of [[0, 150, 38, 46, 1.3, 0.16], [1, 85, 58, 84, 2, 0.24], [2, 26, 86, 150, 3.2, 0.3]]) {
    g.lineWidth = width; g.strokeStyle = `rgba(205,225,255,${alpha + 0.12 * hit})`; g.beginPath();
    for (let i = 0; i < Math.round(count * share * area); i++) { const s = k * 1000 + i, span = H + 400, y = mod(rnd(s) * span + f * speed * (0.85 + 0.3 * rnd(s + 0.3)), span) - 200, turn = Math.floor((rnd(s) * span + f * speed) / span), x = rnd(s + turn * 7.7 + 0.6) * (W + 200) - y * 0.07; g.moveTo(x, y); g.lineTo(x - len * 0.09, y + len); }
    g.stroke();
  }
}
const draw = {
  pluie(g, f, hit, c, W, H) { drops(g, f, hit, W, H); beads(g, f, W, H); const m = g.createLinearGradient(0, H * 0.72, 0, H); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, c + '26'); g.fillStyle = m; g.fillRect(0, H * 0.72, W, H * 0.28); },
  neige(g, f, hit, c, W, H) {
    const area = W * H / 2073600;
    for (const [k, count, speed, size, alpha] of [[0, 170, 2.6, 2.6, 0.5], [1, 80, 4.6, 5, 0.75], [2, 20, 8.5, 15, 0.42]]) for (let i = 0; i < Math.round(count * area); i++) {
      const s = k * 1000 + i, span = H + 120, way = rnd(s) * span + f * speed * (0.75 + 0.5 * rnd(s + 0.3)), y = mod(way, span) - 60, turn = Math.floor(way / span), x = mod(rnd(s + turn * 7.7 + 0.6) * (W + 160) + Math.sin(f / (34 + 30 * rnd(s + 0.1)) + s) * (18 + 26 * k) + f * 0.5 * (k + 1), W + 160) - 80, r = size * (0.6 + 0.8 * rnd(s + 0.9)) * (1 + 0.12 * hit), a = alpha * (0.6 + 0.4 * rnd(s + 0.4));
      if (k) soft(g, x, y, r * 1.6, [[0, `rgba(255,255,255,${a})`], [0.4, `rgba(235,242,255,${a * 0.6})`], [1, 'rgba(220,232,255,0)']]); else { g.fillStyle = `rgba(240,245,255,${a})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    }
    // Givre dans les coins de la vitre et brume froide en bas
    const e = Math.max(W, H); for (const [x, y, r] of [[0, 0, 0.3], [W, 0, 0.26], [0, H, 0.34], [W, H, 0.3]]) soft(g, x, y, r * e, [[0, 'rgba(215,232,255,.26)'], [0.55, 'rgba(200,222,255,.07)'], [1, 'rgba(200,222,255,0)']]);
    const m = g.createLinearGradient(0, H * 0.78, 0, H); m.addColorStop(0, 'rgba(210,225,255,0)'); m.addColorStop(1, 'rgba(210,225,255,.16)'); g.fillStyle = m; g.fillRect(0, H * 0.78, W, H * 0.22);
  },
  fumee(g, f, hit, c, W, H) {
    for (let i = 0; i < 26; i++) {
      const life = 260 + 200 * rnd(i), n = f + rnd(i + 0.5) * life, turn = Math.floor(n / life), t = mod(n, life) / life, s = i + turn * 41, fade = Math.sin(Math.PI * t) ** 1.2, side = rnd(s + 0.2) > 0.5 ? 1 : -1;
      const x = W * (0.5 + (rnd(s) - 0.5) * 1.25) + side * 160 * t + Math.sin(f / 60 + i) * 40, y = H * 1.02 - t * H * (0.35 + 0.4 * rnd(s + 0.7)), r = (170 + 330 * t) * (0.8 + 0.5 * rnd(s + 0.4)) * (1 + 0.05 * hit), a = (0.11 + 0.05 * hit) * fade;
      g.save(); g.translate(x, y); g.rotate(rnd(s) * 6 + f / 400 * side); g.scale(1.35, 0.8); const col = i % 3 ? '#c9cfe6' : c; soft(g, 0, 0, r, [[0, col + hex(a)], [0.45, col + hex(a * 0.55)], [1, col + '00']]); soft(g, r * 0.4, -r * 0.2, r * 0.6, [[0, col + hex(a * 0.7)], [1, col + '00']]); g.restore();
    }
    for (let i = 0; i < 40; i++) { const life = 150 + 160 * rnd(i), n = f + rnd(i + 0.2) * life, t = mod(n, life) / life, s = i + Math.floor(n / life) * 29; g.fillStyle = (i % 2 ? '#ffd9a8' : c) + hex(0.75 * Math.sin(Math.PI * t) * (0.5 + 0.5 * hit)); g.beginPath(); g.arc(rnd(s) * W + Math.sin(f / 25 + i) * 30, H - t * H * 0.8, 1.4 + 2.4 * rnd(s + 0.4), 0, TAU); g.fill(); }
  },
  voiture(g, f, hit, c, W, H) {
    drops(g, f, hit, W, H, 0.45);
    // Lampadaires qui défilent sur le pare-brise
    for (let k = 0; k < 2; k++) { const t = mod(f + k * 34, 68) / 68, x = W * (1.1 - 1.35 * t), col = k ? c : '#ffb566'; g.save(); g.translate(x, H * 0.32); g.rotate(0.35); const s = g.createLinearGradient(-130, 0, 130, 0); s.addColorStop(0, col + '00'); s.addColorStop(0.5, col + hex(0.17 * Math.sin(Math.PI * t))); s.addColorStop(1, col + '00'); g.fillStyle = s; g.fillRect(-130, -H, 260, H * 2); g.restore(); }
    // Gouttes chassées par l'essuie-glace : un aller-retour toutes les 3 s
    const cx = W * 0.5, cy = H * 1.02, len = Math.hypot(W * 0.62, H * 0.72), k = mod(f, 90) / 90, sweep = k < 0.4 ? (1 - Math.cos(Math.PI * k / 0.4)) / 2 : k < 0.8 ? (1 + Math.cos(Math.PI * (k - 0.4) / 0.4)) / 2 : 0, ang = Math.PI * (1.02 + 0.96 * sweep);
    for (let i = 0; i < 150; i++) { const x = rnd(i * 3.1) * W, y = rnd(i * 5.3) * H * 0.84, a = Math.atan2(y - cy, x - cx) + TAU, at = (a / Math.PI - 1.02) / 0.96, gone = at <= 0 || at >= 1 ? 1 : (() => { const go = 0.4 * Math.acos(1 - 2 * at) / Math.PI, back = 0.4 + 0.4 * Math.acos(2 * at - 1) / Math.PI, since = Math.min(mod(k - go, 1), mod(k - back, 1)); return Math.min(1, since * 2.2); })(), r = (2.5 + 6 * rnd(i + 0.6)) * gone; if (r < 1) continue; soft(g, x, y, r, [[0, `rgba(255,255,255,${0.6 * gone})`], [0.55, `rgba(190,215,255,${0.2 * gone})`], [1, 'rgba(190,215,255,0)']]); }
    return () => { // par-dessus, sans transparence : essuie-glace et tableau de bord
      g.save(); g.translate(cx, cy); g.rotate(ang); g.fillStyle = 'rgba(3,3,8,.94)'; g.fillRect(0, -7, len, 14); g.fillRect(len * 0.28, -13, len * 0.7, 8); g.restore();
      const y = H * 0.86, d = g.createLinearGradient(0, y - 40, 0, H); d.addColorStop(0, '#0a0912'); d.addColorStop(0.35, '#050509'); d.addColorStop(1, '#010103'); g.fillStyle = d; g.beginPath(); g.moveTo(-10, H + 10); g.lineTo(-10, y + 50); g.quadraticCurveTo(W * 0.5, y - 60, W + 10, y + 50); g.lineTo(W + 10, H + 10); g.fill(); g.strokeStyle = c + '66'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, y + 50); g.quadraticCurveTo(W * 0.5, y - 60, W + 10, y + 50); g.stroke();
      const R = Math.min(W, H * 0.56) * 0.085, gy = H * 0.945; for (const [x, v] of [[W / 2 - R * 1.6, 0.35 + 0.3 * hit], [W / 2 + R * 1.6, 0.6 + 0.02 * Math.sin(f / 20)]]) { soft(g, x, gy, R * 1.7, [[0, c + '30'], [1, c + '00']]); g.strokeStyle = c + 'cc'; g.lineWidth = 4; g.beginPath(); g.arc(x, gy, R, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); g.lineWidth = 2; for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + 1.4 * i / 8); g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.86, gy + Math.sin(a) * R * 0.86); g.lineTo(x + Math.cos(a) * R * 0.97, gy + Math.sin(a) * R * 0.97); g.stroke(); } const a = Math.PI * (0.8 + 1.4 * v); g.strokeStyle = '#ff5060'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, gy); g.lineTo(x + Math.cos(a) * R * 0.8, gy + Math.sin(a) * R * 0.8); g.stroke(); }
    };
  },
  cassette(g, f, hit, c, W, H) {
    // Léger voile laiteux et grain
    g.fillStyle = 'rgba(70,62,95,.10)'; g.fillRect(0, 0, W, H); for (let i = 0; i < 420; i++) { const s = i + Math.floor(f / 2) * 13.7, a = 0.05 + 0.16 * rnd(s + 0.2); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(rnd(s) * W, rnd(s + 0.5) * H, 2 + rnd(s + 0.3) * 9, 2); }
    // Bandes qui montent, et accroc de lecture en bas
    const by = H - mod(f * 6.5, H * 1.5); const b = g.createLinearGradient(0, by, 0, by + 150); b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(0.5, 'rgba(255,255,255,.10)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.fillRect(0, by, W, 150);
    for (let i = 0; i < 16; i++) { const s = i + f * 3.1, y = H - 70 + rnd(s) * 62; g.fillStyle = `rgba(255,255,255,${0.1 + 0.4 * rnd(s + 0.4)})`; g.fillRect(rnd(s + 0.1) * W, y, 40 + 240 * rnd(s + 0.7), 2 + 3 * rnd(s + 0.6)); }
    return () => {
      g.fillStyle = 'rgba(0,0,0,.20)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2.4);
      const px = Math.min(W, H) * 0.043, m = Math.min(W, H) * 0.07, top = H > W ? H * 0.105 : m + px, sec = Math.floor(mod(f, 108000) / 30), two = n => String(n).padStart(2, '0'); g.font = `700 ${px}px "Courier New",Courier,monospace`; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.86)'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 6; g.textAlign = 'left'; g.fillText('PLAY ▶', m, top); g.fillText('SP', m, top + px * 1.35); g.textAlign = 'right'; g.fillText(`0:${two(Math.floor(sec / 60))}:${two(sec % 60)}`, W - m, top); g.shadowBlur = 0;
    };
  }
};
/** Dessine l'ambiance. part : 'light' (à poser en mode écran), 'top' (par-dessus), sinon les deux dans le même dessin. */
function paint(name, g, f, hit, c, W, H, part = '') {
  const d = draw[A.clean(name)]; g.save();
  if (part === 'top') { g.beginPath(); g.rect(0, 0, 0, 0); g.save(); g.clip(); const over = d(g, f, hit, c, W, H); g.restore(); over?.(); }
  else { if (!part) g.globalCompositeOperation = 'screen'; const over = d(g, f, hit, c, W, H); if (!part && over) { g.globalCompositeOperation = 'source-over'; over(); } }
  g.restore();
}
/** Ondes du son : level(i) = force du son il y a i images (0 à 1). Du centre vers les bords, comme une goutte dans l'eau. */
function wave(g, level, c, W, wide) {
  const n = 23, step = wide ? 20 : 17, w = 7, y = 1130; g.save(); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 16;
  for (let i = -n; i <= n; i++) { const d = Math.abs(i), v = Math.max(0, Math.min(1, level(d) || 0)), h = 7 + 120 * Math.pow(v, 1.7) * (1 - 0.62 * d / n); g.globalAlpha = 0.95 - 0.7 * d / n; g.beginPath(); if (g.roundRect) g.roundRect(W / 2 + i * step - w / 2, y - h / 2, w, h, w / 2); else g.rect(W / 2 + i * step - w / 2, y - h / 2, w, h); g.fill(); }
  g.restore();
}
const A = { wave, NAMES, draw, paint, clean: v => (Object.hasOwn(NAMES, String(v)) ? v : 'pluie'), layered: v => v === 'voiture' || v === 'cassette' };
if (typeof module !== 'undefined' && module.exports) module.exports = A; else root.Ambiances = A;
})(typeof window !== 'undefined' ? window : globalThis);
