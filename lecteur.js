// Le petit lecteur de l'écran verrouillé d'un iPhone (anciens succès de la chaîne : Joro, Afro Tropical, Shake Body). Même dessin dans la vidéo et dans l'aperçu.
// Mesuré sur la vidéo Joro (600 × 291). Aucun logo. Formats : large (comme les anciennes) ou vertical (la carte au milieu, pochette floue autour).
(root => {
const FONT = '-apple-system, "SF Pro Display", "Segoe UI Variable Display", "Segoe UI", Arial, sans-serif', clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const COLORS = [['#ff8a3d', '#7a1f4b'], ['#22c1a4', '#0b3b5c'], ['#f25f8b', '#3a1466'], ['#f7b733', '#b3361f'], ['#5aa9ff', '#2a1a6e']];
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// Sans pochette : un dessin simple, aux couleurs tirées du titre
function plain(title) {
  const c = document.createElement('canvas'), n = c.width = c.height = 600, g = c.getContext('2d'); let h = 7; for (const x of title) h = (h * 31 + x.charCodeAt(0)) >>> 0;
  const [a, b] = COLORS[h % COLORS.length], f = g.createLinearGradient(0, 0, n, n); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, n, n);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(300, 300, 215, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; for (const r of [185, 155, 125]) { g.beginPath(); g.arc(300, 300, r, 0, 7); g.stroke(); }
  g.fillStyle = a; g.beginPath(); g.arc(300, 300, 78, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(300, 300, 13, 0, 7); g.fill(); return c;
}
const fill = (g, img, x, y, w, h, zoom = 1, cy = 0.5) => { const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih) * zoom, a = w / s, b = h / s; g.drawImage(img, (iw - a) / 2, (ih - b) * cy, a, b, x, y, w, h); };
const SKINS = { iphone: 'iPhone, sombre', clair: 'iPhone, clair', vinyle: 'Vinyle qui tourne', radio: 'Autoradio', cassette: 'Vieux baladeur' };
// Fonds flous : calculés une fois par pochette (le flou coûte cher), un peu plus grands que l'image pour pouvoir bouger
const kept = new Map(); const M = 0.08;
function backs(img, W, H, light, crisp) {
  const key = W + 'x' + H + light + crisp; let e = kept.get(img); if (e && e.key === key) return e; if (kept.size > 7) kept.delete(kept.keys().next().value);
  const w = Math.round(W * (1 + 2 * M)), h = Math.round(H * (1 + 2 * M)), make = (filter, tint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = light ? '#ddd' : '#000'; g.fillRect(0, 0, w, h); g.filter = filter; const m = W / 9; fill(g, img, -m, -m, w + 2 * m, h + 2 * m, 1, 0.4); g.filter = 'none'; if (tint) { g.fillStyle = tint; g.fillRect(0, 0, w, h); } return c; };
  e = { key, out: make(crisp ? (light ? 'brightness(.95)' : 'brightness(.5)') : light ? `blur(${W / 24}px) brightness(1.02) saturate(1.3)` : `blur(${W / 24}px) brightness(.42) saturate(1.25)`), glass: make(light ? `blur(${W / 40}px) saturate(1.4)` : `blur(${W / 60}px) brightness(.85) saturate(1.2)`, light ? 'rgba(246,247,250,.66)' : 'rgba(25,29,33,.82)') }; kept.set(img, e); return e;
}
// Fond animé : il glisse et respire lentement
const drift = (o, W, H) => (o.move ? { x: Math.sin((o.t || 0) * 0.42) * W * M * 0.72, y: Math.cos((o.t || 0) * 0.31) * H * M * 0.72 } : { x: 0, y: 0 });
const lay = (g, c, W, H, d) => g.drawImage(c, -W * M + d.x, -H * M + d.y);
const drawn = new Map(), coverOf = o => { if (o.img && (o.img.naturalWidth || o.img.width)) return o.img; const k = o.title || ''; if (!drawn.has(k)) { if (drawn.size > 20) drawn.clear(); drawn.set(k, plain(k)); } return drawn.get(k); };
const filmOf = (o, img) => (o.film && (o.film.videoWidth || o.film.displayWidth || o.film.width) ? o.film : img), sizeOf = i => [i.videoWidth || i.displayWidth || i.naturalWidth || i.width, i.videoHeight || i.displayHeight || i.naturalHeight || i.height];
const put = (g, i, x, y, w, h) => { const [iw, ih] = sizeOf(i), k = Math.max(w / iw, h / ih), a = w / k, b = h / k; g.drawImage(i, (iw - a) / 2, (ih - b) / 2, a, b, x, y, w, h); };
// Texte trop long : il défile comme sur le téléphone
function line(g, o, text, x, y, wide, size, font, color) { g.save(); g.font = `${font} ${size}px ${FONT}`; g.fillStyle = color; g.beginPath(); g.rect(x - 2, y - size * 1.2, wide, size * 1.65); g.clip(); g.textAlign = 'left'; const w = g.measureText(text).width, over = w > wide - 6, gap = w + size * 1.9, run = over ? (Math.max(0, (o.t || 0) - 1.5) * size * 1.17) % gap : 0; g.fillText(text, x - run, y); if (over) g.fillText(text, x - run + gap, y); g.restore(); }
const part = o => (o.length ? Math.min(1, Math.max(0, o.now / o.length)) : 0), left = o => '−' + clock(Math.max(0, Math.ceil(o.length) - Math.floor(o.now)));
function bar(g, x, y, w, h, p, track, on) { box(g, x, y, w, h, h / 2); g.fillStyle = track; g.fill(); g.save(); g.clip(); g.fillStyle = on; g.fillRect(x, y, w * p, h); g.restore(); }
const wave = (o, i) => Math.min(1, (o.level ?? 0.5) * 1.15) * (0.3 + 0.7 * Math.abs(Math.sin((o.t || 0) * (5.1 + (i * 3 % 5) * 0.9) + i * 1.9)));
const hook = (g, W, y, o) => { if (!o.hook) return; let px = W / 15; g.font = `800 ${px}px ${FONT}`; const w = g.measureText(o.hook).width; if (w > W * 0.88) { px *= W * 0.88 / w; g.font = `800 ${px}px ${FONT}`; } g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = px * 0.5; g.fillText(o.hook, W / 2, y); g.shadowBlur = 0; g.textAlign = 'left'; };

function phone(g, W, H, o, img) {
  const light = o.skin === 'clair', tall = H > W, k = (tall ? W * 0.985 : W) / 600, top = tall ? H * 0.43 - 145 * k : (H - 291 * k) / 2, x0 = (W - 600 * k) / 2, B = backs(img, W, H, light, !tall), d = drift(o, W, H), ink = light ? '17,19,23' : '255,255,255';
  lay(g, B.out, W, H, d); const [x, y, w, h, r] = [x0 + 17 * k, top + 8 * k, 567 * k, 266 * k, 38 * k];
  g.save(); box(g, x, y, w, h, r); g.clip(); lay(g, B.glass, W, H, d); g.restore();
  const e = g.createLinearGradient(x, y, x + w * 0.4, y + h); e.addColorStop(0, `rgba(255,255,255,${light ? 0.95 : 0.42})`); e.addColorStop(0.5, `rgba(255,255,255,${light ? 0.45 : 0.14})`); e.addColorStop(1, `rgba(255,255,255,${light ? 0.8 : 0.34})`); g.strokeStyle = e; g.lineWidth = w / 380; box(g, x, y, w, h, r); g.stroke();
  if (tall) hook(g, W, top - 60 * k, o);
  g.setTransform(k, 0, 0, k, x0, top);
  g.save(); box(g, 39, 30, 91, 91, 10); g.clip(); put(g, filmOf(o, img), 39, 30, 91, 91); g.restore();
  line(g, o, o.title || 'Titre', 147, 67, 350, 29, 700, `rgb(${ink})`); line(g, o, o.artist || 'Artiste', 147, 103, 350, 28, 400, `rgba(${ink},.56)`);
  g.fillStyle = `rgba(${ink},.5)`; for (let i = 0; i < 6; i++) { const q = 4 + 19 * wave(o, i); box(g, 512 + i * 6, 61 - q / 2, 3.4, q, 1.7); g.fill(); }
  g.font = `600 21px ${FONT}`; g.fillStyle = `rgba(${ink},.55)`; g.textAlign = 'right'; g.fillText(clock(o.now), 97, 158.5); g.textAlign = 'left'; g.fillText(left(o), 490, 158.5);
  bar(g, 110, 145.5, 367, 11, part(o), `rgba(${ink},.16)`, `rgba(${ink},.62)`);
  const tri = (x, dir) => { g.beginPath(); for (const d of [0, 28]) { const a = x + d * dir; g.moveTo(a, 201); g.lineTo(a + 28 * dir, 217.5); g.lineTo(a, 234); g.closePath(); } g.lineJoin = 'round'; g.lineWidth = 3; g.fill(); g.stroke(); };
  g.fillStyle = g.strokeStyle = `rgba(${ink},.95)`; tri(387, 1); box(g, 281, 191, 15, 54, 4); g.fill(); box(g, 305.5, 191, 15, 54, 4); g.fill(); g.fillStyle = g.strokeStyle = light ? '#a3a7ad' : '#61666a'; tri(214, -1);
  // Diffusion : trois ondes et un triangle
  g.strokeStyle = `rgba(${ink},.5)`; g.lineWidth = 2.4; g.lineCap = 'round'; for (const r of [6, 11, 16]) { g.beginPath(); g.arc(526.5, 217, r, Math.PI * 0.72, Math.PI * 2.28); g.stroke(); } g.fillStyle = `rgba(${ink},.62)`; g.beginPath(); g.moveTo(526.5, 219); g.lineTo(537, 233); g.lineTo(516, 233); g.closePath(); g.fill();
}
// Vinyle : le disque fait un tour en 1,8 s (33 tours), la pochette est l'étiquette
function vinyl(g, W, H, o, img) {
  const tall = H > W; lay(g, backs(img, W, H, false, false).out, W, H, drift(o, W, H)); const k = tall ? W / 600 : Math.min(W / 600, H / 291), R = tall ? 235 : 122, cx = tall ? 300 : 158, cy = tall ? 400 : 145.5; if (tall) hook(g, W, 105 * k, o); g.setTransform(k, 0, 0, k, (W - 600 * k) / 2, tall ? 0 : (H - 291 * k) / 2);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40 * k; g.shadowOffsetY = 12 * k; g.fillStyle = '#0c0c0f'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.shadowBlur = g.shadowOffsetY = 0; g.shadowColor = 'transparent';
  g.lineWidth = 0.7; for (let r = R * 0.47; r < R * 0.97; r += R * 0.022) { g.strokeStyle = `rgba(255,255,255,${0.035 + 0.045 * Math.abs(Math.sin(r * 1.7))})`; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
  for (const a of [-0.9, 2.24]) { const c = g.createConicGradient(a - 0.45, cx, cy); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(0.07, 'rgba(255,255,255,.16)'); c.addColorStop(0.14, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.arc(cx, cy, R * 0.985, 0, 7); g.arc(cx, cy, R * 0.44, 0, 7, true); g.fill('evenodd'); }
  g.save(); g.translate(cx, cy); g.rotate((o.t || 0) * 2 * Math.PI / 1.8); g.beginPath(); g.arc(0, 0, R * 0.42, 0, 7); g.clip(); put(g, filmOf(o, img), -R * 0.42, -R * 0.42, R * 0.84, R * 0.84); g.restore(); g.fillStyle = '#0c0c0f'; g.beginPath(); g.arc(cx, cy, R * 0.035, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke();
  // Bras : il avance avec la chanson
  const px = cx + R * 1.02, py = cy - R * 0.93, L = R * 1.32, reach = R * (0.93 - 0.42 * part(o)), dist = Math.hypot(px - cx, py - cy), base = Math.atan2(cy - py, cx - px), a = base - Math.acos(Math.min(1, Math.max(-1, (L * L + dist * dist - reach * reach) / (2 * L * dist)))); g.save(); g.translate(px, py); g.rotate(a); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 8 * k; g.shadowOffsetY = 4 * k; g.strokeStyle = '#d9d9de'; g.lineWidth = R * 0.03; g.lineCap = 'round'; g.beginPath(); g.moveTo(-R * 0.16, 0); g.lineTo(L - R * 0.1, 0); g.stroke(); g.fillStyle = '#ececf0'; box(g, L - R * 0.14, -R * 0.05, R * 0.17, R * 0.1, R * 0.02); g.fill(); g.fillStyle = '#b9b9c2'; g.beginPath(); g.arc(0, 0, R * 0.1, 0, 7); g.fill(); g.restore();
  const x = tall ? 60 : 312, w = tall ? 480 : 262, y = tall ? 735 : 105; line(g, o, o.title || 'Titre', x, y, w, tall ? 42 : 29, 750, '#fff'); line(g, o, o.artist || 'Artiste', x, y + (tall ? 48 : 34), w, tall ? 31 : 21, 400, 'rgba(255,255,255,.66)');
  const by = y + (tall ? 92 : 66); bar(g, x, by, w, tall ? 9 : 6, part(o), 'rgba(255,255,255,.22)', '#fff'); g.font = `600 ${tall ? 22 : 15}px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.66)'; g.fillText(clock(o.now), x, by + (tall ? 40 : 27)); g.textAlign = 'right'; g.fillText(left(o), x + w, by + (tall ? 40 : 27)); g.textAlign = 'left';
}
// Autoradio : tableau de bord la nuit, écran à lumière, barres de son
function radio(g, W, H, o, img) {
  const tall = H > W; lay(g, backs(img, W, H, false, false).out, W, H, drift(o, W, H)); g.fillStyle = 'rgba(4,4,9,.45)'; g.fillRect(0, 0, W, H); const k = W / 600, top = tall ? H * 0.44 - 145 * k : (H - 291 * k) / 2; if (tall) hook(g, W, top - 60 * k, o); g.setTransform(k, 0, 0, k, 0, top);
  const f = g.createLinearGradient(0, 14, 0, 277); f.addColorStop(0, '#2b2c33'); f.addColorStop(0.08, '#17181d'); f.addColorStop(1, '#0b0b0f'); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30 * k; g.fillStyle = f; box(g, 14, 14, 572, 263, 20); g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.2; g.stroke();
  const knob = (x, turn) => { const r = 38, q = g.createLinearGradient(x, 108, x, 184); q.addColorStop(0, '#4a4b55'); q.addColorStop(1, '#121318'); g.fillStyle = '#060608'; g.beginPath(); g.arc(x, 146, r + 5, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x, 146, r, 0, 7); g.fill(); g.save(); g.translate(x, 146); g.rotate(turn); g.fillStyle = '#c79bff'; g.shadowColor = '#c79bff'; g.shadowBlur = 9 * k; box(g, -2, -r + 5, 4, 14, 2); g.fill(); g.restore(); }; knob(66, -0.7); knob(534, part(o) * 4.6 - 2.3);
  g.fillStyle = '#08060f'; box(g, 124, 40, 352, 166, 10); g.fill(); g.strokeStyle = 'rgba(199,155,255,.22)'; g.stroke(); g.save(); box(g, 124, 40, 352, 166, 10); g.clip(); const c = g.createRadialGradient(300, 120, 10, 300, 120, 210); c.addColorStop(0, 'rgba(140,90,240,.26)'); c.addColorStop(1, 'rgba(140,90,240,0)'); g.fillStyle = c; g.fillRect(124, 40, 352, 166);
  g.shadowColor = '#a66bff'; g.shadowBlur = 10 * k; g.font = `700 15px ${FONT}`; g.fillStyle = '#c79bff'; g.fillText('♪  SON DE NUIT', 142, 66); g.textAlign = 'right'; g.fillText(clock(o.now), 458, 66); line(g, o, (o.title || 'Titre').toUpperCase(), 142, 103, 316, 29, 750, '#f1e7ff'); line(g, o, o.artist || 'Artiste', 142, 130, 316, 19, 500, '#b996ec');
  const n = 26, bw = 316 / n; for (let i = 0; i < n; i++) { const q = Math.max(1, Math.round(7 * Math.min(1, wave(o, i) * (1.15 - i / n * 0.5)))); for (let j = 0; j < 7; j++) { g.shadowBlur = j < q ? 5 * k : 0; g.fillStyle = j < q ? (j > 4 ? '#ff86c8' : '#a66bff') : 'rgba(166,107,255,.1)'; g.fillRect(142 + i * bw, 192 - j * 7, bw - 3, 4.5); } } g.restore(); g.shadowBlur = 0;
  bar(g, 124, 226, 352, 6, part(o), 'rgba(255,255,255,.12)', '#c79bff'); g.textAlign = 'center'; g.font = `700 13px ${FONT}`; ['◀◀', '1', '2', '3', '4', '▶▶'].forEach((t, i) => { box(g, 124 + i * 59.6, 243, 54, 22, 5); g.fillStyle = '#24252c'; g.fill(); g.fillStyle = 'rgba(255,255,255,.72)'; g.fillText(t, 151 + i * 59.6, 258.5); }); g.textAlign = 'left';
}
// Vieux baladeur : une cassette dont les bobines tournent, la bande passe de l'une à l'autre
function tape(g, W, H, o, img) {
  const tall = H > W; lay(g, backs(img, W, H, false, false).out, W, H, drift(o, W, H)); const k = W / 600, top = tall ? H * 0.43 - 145 * k : (H - 291 * k) / 2, p = part(o); if (tall) hook(g, W, top - 60 * k, o); g.setTransform(k, 0, 0, k, 0, top);
  g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 30 * k; const f = g.createLinearGradient(0, 10, 0, 281); f.addColorStop(0, '#3b3d46'); f.addColorStop(1, '#17181d'); g.fillStyle = f; box(g, 72, 10, 456, 271, 18); g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.4; g.stroke();
  for (const [x, y] of [[88, 26], [512, 26], [88, 265], [512, 265]]) { g.fillStyle = '#0c0d10'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  g.save(); box(g, 100, 26, 400, 196, 10); g.clip(); put(g, filmOf(o, img), 100, 26, 400, 196); g.fillStyle = 'rgba(12,8,22,.38)'; g.fillRect(100, 26, 400, 196); g.fillStyle = 'rgba(248,244,234,.95)'; g.fillRect(100, 26, 400, 72); g.fillStyle = '#d6537c'; g.fillRect(100, 94, 400, 4); g.restore();
  line(g, o, o.title || 'Titre', 116, 60, 372, 27, 750, '#1b1720'); line(g, o, o.artist || 'Artiste', 116, 85, 270, 18, 500, '#5d5566'); g.font = `650 17px ${FONT}`; g.fillStyle = '#5d5566'; g.textAlign = 'right'; g.fillText(clock(o.now) + ' / ' + clock(o.length), 486, 85); g.textAlign = 'left';
  box(g, 158, 116, 284, 88, 44); g.fillStyle = '#0b0b10'; g.fill(); g.save(); g.clip(); for (const [x, r] of [[204, 74 - 40 * p], [396, 34 + 40 * p]]) { g.fillStyle = '#3a2620'; g.beginPath(); g.arc(x, 160, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; for (let q = 32; q < r; q += 5) { g.beginPath(); g.arc(x, 160, q, 0, 7); g.stroke(); } } g.restore();
  for (const [x, v] of [[204, 2.1], [396, 2.9]]) { g.save(); g.translate(x, 160); g.rotate(-(o.t || 0) * v); g.fillStyle = '#eee9df'; g.beginPath(); g.arc(0, 0, 27, 0, 7); g.fill(); g.fillStyle = '#0b0b10'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.fillStyle = '#eee9df'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.fillRect(-2.6, 10, 5.2, 9); } g.restore(); }
  g.fillStyle = '#101116'; g.beginPath(); g.moveTo(170, 281); g.lineTo(188, 236); g.lineTo(412, 236); g.lineTo(430, 281); g.closePath(); g.fill(); g.fillStyle = '#c79bff'; for (let i = 0; i < 15; i++) { const q = 3 + 20 * wave(o, i); box(g, 210 + i * 12.6, 260 - q / 2, 5, q, 2.5); g.fill(); }
}
const DRAW = { iphone: phone, clair: phone, vinyle: vinyl, radio, cassette: tape };
/** o : title, artist, img (pochette), film (image du clip, facultatif), skin, move (fond animé), hook, now et length (secondes affichées), level (force du son, 0 à 1), t (secondes depuis le début) */
function paint(g, W, H, o) {
  const skin = DRAW[o.skin] ? o.skin : 'iphone'; g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fontVariantNumeric = 'tabular-nums'; DRAW[skin](g, W, H, { ...o, skin }, coverOf(o)); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
}
/** Plusieurs chansons à la suite : la suivante arrive en glissant. list : [{ at (seconde de départ), ...comme paint }] */
let side = null; const SLIDE = 0.7;
function paintMany(g, W, H, list, o) {
  const t = o.t || 0; let i = list.findIndex((x, n) => t < (list[n + 1]?.at ?? 1e9)); if (i < 0) i = list.length - 1; const one = n => ({ ...o, ...list[n], now: (list[n].from || 0) + Math.max(0, t - list[n].at), t: Math.max(0, t - list[n].at + (n ? 2 : 0)) }), next = list[i + 1], p = next ? Math.max(0, 1 - (next.at - t) / SLIDE) : 0;
  paint(g, W, H, one(i)); if (p <= 0) return; if (!side || side.width !== W || side.height !== H) { side = document.createElement('canvas'); side.width = W; side.height = H; } const s = side.getContext('2d'); s.clearRect(0, 0, W, H); paint(s, W, H, one(i + 1));
  const e = p * p * (3 - 2 * p); g.drawImage(side, W * (1 - e), 0); g.fillStyle = `rgba(0,0,0,${0.35 * (1 - e)})`; g.fillRect(0, 0, W * (1 - e), H);
}
const clean = v => (Object.hasOwn(SKINS, String(v)) ? v : 'iphone');
const A = { paint, paintMany, clock, clean, SKINS }; if (typeof module !== 'undefined' && module.exports) module.exports = A; else root.Lecteur = A;
})(typeof window !== 'undefined' ? window : globalThis);
