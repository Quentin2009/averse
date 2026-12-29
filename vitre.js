// La vitre : ville floue, gouttes, buée qu'on essuie, panneaux de verre qui déforment ce qu'il y a derrière. WebGL2, sans bibliothèque.
window.Vitre = (() => {
const c = document.querySelector('#vitre'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const api = { ok: false, pace: 1, beat: 0, scene: document.querySelector('#mot').dataset.decor || 'eiffel', show() {}, flash() {}, still };
const gl = c.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return api;
const N = 14, FOCUS = { eiffel: .47, arc: .5, route: .56, tours: .5, metro: .5, mer: .46 };
const FS = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 R,M;uniform float T,K,X,FA,FB,FOG,DIM,FL,BT,WS;uniform sampler2D A,B,W,L;uniform vec4 WR,G[${N}];uniform float GR[${N}];
float h(float n){return fract(sin(n*91.345)*47453.545);}
vec3 h3(vec2 p){float n=dot(p,vec2(127.1,311.7));return fract(sin(vec3(n,n+57.3,n+113.9))*43758.5453);}
vec3 city(vec2 p,float lod){float iw=max(.62*R.x,R.y*.5625),ih=iw*1.7778,m=.5*R.y/ih;float x=(p.x-R.x*.5)/iw+.5,y=(p.y-R.y*.5)/ih;
 vec3 a=textureLod(A,vec2(x,clamp(FA,m,1.-m)+y),lod).rgb;return mix(a,textureLod(B,vec2(x,clamp(FB,m,1.-m)+y),lod).rgb,X);}
vec3 slide(vec2 u,float t,float n){vec2 p=u*vec2(n,n*.3);float ix=floor(p.x),q=h(ix+n);p.y-=t*(.05+.07*q)-q*9.;vec2 id=vec2(ix,floor(p.y)),f=fract(p)-.5;vec3 r=h3(id+n);if(r.x<.42)return vec3(0.);
 float s=fract(t*.16+r.y),y=-.38+.76*s*s*(3.-2.*s),x=(r.z-.5)*.52+sin(u.y*26.+r.y*40.)*.045,rad=.09+.12*r.x*r.y;
 vec2 d=vec2(f.x-x,(f.y-y)*3.33);d.y*=d.y<0.?.72:1.15;float m=smoothstep(rad,rad*.45,length(d));
 float tr=smoothstep(rad*.85,rad*.3,abs(d.x))*step(f.y,y)*smoothstep(-.5,y,f.y);return vec3(d/rad*m,max(m,tr*.8));}
vec3 bead(vec2 u,float t,float n){vec2 p=u*n,id=floor(p),f=fract(p)-.5;vec3 r=h3(id);float l=fract(t*.05*(.4+r.z)+r.x),rad=.06+.2*r.y*r.z;vec2 d=f-(r.xy-.5)*.55;float m=smoothstep(rad,rad*.35,length(d))*smoothstep(0.,.08,l)*smoothstep(1.,.55,l);return vec3(d/rad*m,m);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),u=p/(900.*K);
 int gi=-1;float sd=1e5;vec2 gn=vec2(0.);
 for(int i=0;i<${N};i++){vec2 b=G[i].zw*.5,q=p-G[i].xy-b;float r=GR[i];vec2 a=abs(q)-b+r;float s=length(max(a,0.))+min(max(a.x,a.y),0.)-r;if(G[i].z>0.&&s<sd){sd=s;gi=i;gn=a.x>0.&&a.y>0.?normalize(a)*sign(q):(a.x>a.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y)));}}
 vec3 col;
 if(sd<0.){float band=30.*K,e=1.-smoothstep(0.,band,-sd),e2=e*e;vec2 of=-gn*e2*e*70.*K;float lod=mix(5.,2.4,e);
  col=vec3(city(p+of*1.06,lod).r,city(p+of,lod).g,city(p+of*.94,lod).b);col=mix(col*.62+vec3(.028,.024,.055),col*1.25+.03,e2);
  vec2 ld=normalize(vec2(-.55,-.83)+(M-p)/(1400.*K));float rim=1.-smoothstep(0.,1.7*K,-sd),sp=pow(abs(dot(gn,ld)),3.);col+=rim*(.12+.6*sp)+e2*e2*sp*.13;
  float g=exp(-length(M-p)/(190.*K));col+=vec3(.75,.68,1.)*g*.09;col*=1.-DIM*.35;
 }else{vec3 d=bead(u,T,34.)+bead(u*1.7+3.1,T,30.)*.6,a=slide(u,T,6.5),b=slide(u*1.6+7.3,T*1.15,7.);d.xy+=a.xy+b.xy*.7;float cl=max(d.z,max(a.z,b.z));
  float w=textureLod(W,p/R,0.).r;vec2 lq=(p-WR.xy)/WR.zw;float word=0.;if(lq.x>0.&&lq.x<1.&&lq.y>0.&&lq.y<1.)word=textureLod(L,lq,0.).r*WS;
  float wipe=max(smoothstep(.08,.6,w),smoothstep(.15,.7,word));cl=max(cl,wipe);cl=max(cl,1.-FOG);
  float edge=smoothstep(.05,.3,word)*(1.-smoothstep(.45,.9,word));
  vec2 q=p-d.xy*46.*K;vec3 fo=city(q,5.3);fo=fo*.86+vec3(.092,.084,.14);vec3 cr=city(q,mix(1.2,0.,cl))*1.14;
  vec2 s=vec2(p.x+p.y*.16,p.y)/K;float cx=floor(s.x/9.),r=h(cx),ry=fract(s.y/520.-T*(1.3+r)+r*13.);cr+=vec3(.6,.62,.85)*step(.72,r)*smoothstep(.9,1.,ry)*smoothstep(.5,.0,abs(fract(s.x/9.)-.5)*3.)*.32;
  col=mix(fo,cr,cl);float ww=smoothstep(.15,.7,word);col=mix(col,cr*1.75+vec3(.30,.21,.46),ww*.8)+edge*vec3(.16,.13,.22);float sp=clamp(dot(normalize(d.xy+1e-4),vec2(-.5,-.85)),0.,1.)*length(d.xy);col+=sp*sp*.22;
  col*=1.+BT*.22;vec2 v=p/R-.5;col*=1.-dot(v,v)*.55;col*=1.-DIM;col*=1.-.42*exp(-max(sd,0.)/(26.*K))*step(sd,200.*K);}
 col+=FL*vec3(.5,.52,.72)*(.35+col);o=vec4(col+(h(dot(p,vec2(.013,.171)))-.5)/200.,1.);}`;
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
const P = gl.createProgram();
try { gl.attachShader(P, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); }
catch (e) { console.warn('Vitre', e.message); return api; }
gl.useProgram(P); gl.bindVertexArray(gl.createVertexArray()); const U = {}; for (const n of ['R','M','T','K','X','FA','FB','FOG','DIM','FL','BT','WS','A','B','W','L','WR','G','GR']) U[n] = gl.getUniformLocation(P, n);
gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.W, 2); gl.uniform1i(U.L, 3);
const tex = (u, wrap, min) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); return t; };
const cache = {}, load = n => cache[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = tex(0, gl.MIRRORED_REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); ok(t); }; i.onerror = no; i.src = n + '.jpg'; });
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
// Buée : une petite grille qui garde la trace du doigt et se referme doucement
const GW = 240, GH = 150, grid = new Float32Array(GW * GH), bytes = new Uint8Array(GW * GH); tex(2, gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, GW, GH, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);
let last = null, live = 0; const mouse = { x: innerWidth * .3, y: -200 };
const wipe = (x, y, r = 46) => { const sx = GW / innerWidth, sy = GH / innerHeight, a = last || { x, y }, n = Math.min(40, Math.ceil(Math.hypot(x - a.x, y - a.y) / 12) + 1);
  for (let k = 1; k <= n; k++) { const px = a.x + (x - a.x) * k / n, py = a.y + (y - a.y) * k / n; for (let j = Math.max(0, Math.floor((py - r) * sy)); j <= Math.min(GH - 1, (py + r) * sy); j++) for (let i = Math.max(0, Math.floor((px - r) * sx)); i <= Math.min(GW - 1, (px + r) * sx); i++) { const d = Math.hypot(i / sx - px, j / sy - py) / r; if (d < 1) { const v = Math.min(1, 1.6 * (1 - d)); if (v > grid[j * GW + i]) grid[j * GW + i] = v; } } }
  last = { x, y }; live = 1; kick(); };
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (e.pointerType === 'mouse') wipe(e.clientX, e.clientY); }, { passive: true });
addEventListener('touchstart', () => { last = null; }, { passive: true }); addEventListener('touchmove', e => { const t = e.touches[0]; mouse.x = t.clientX; mouse.y = t.clientY; wipe(t.clientX, t.clientY, 34); }, { passive: true });
document.addEventListener('pointerleave', () => { last = null; });
// « AVERSE » tracé au doigt, avec quelques coulures
const word = document.querySelector('#mot'), wc = document.createElement('canvas'), x2 = wc.getContext('2d', { willReadFrequently: true }); wc.width = 960; wc.height = 250; tex(3, gl.CLAMP_TO_EDGE, gl.LINEAR);
const GLY = { A: ['M6 98Q30 48 46 4Q62 46 92 97', 'M20 66Q46 58 80 64'], V: ['M4 4Q26 58 46 97Q66 50 92 3'], E: ['M88 5Q42 1 12 6Q8 50 13 96Q48 99 90 94', 'M14 49Q44 45 78 48'], R: ['M12 98Q8 50 12 5C92 -10 98 52 16 52Q54 66 92 97'], S: ['M88 16C60 -8 6 2 14 30C22 56 88 42 88 72C88 104 26 104 8 82'], G: ['M88 20C70 -6 8 -4 9 52C10 108 90 106 89 58Q74 54 55 57'], U: ['M10 4Q5 60 16 82Q48 114 80 80Q92 56 87 3'], I: ['M18 4Q13 50 18 97'], H: ['M12 4Q8 50 13 97', 'M88 4Q92 50 87 97', 'M11 52Q50 46 89 50'], L: ['M14 4Q8 50 13 95Q48 99 88 94'], P: ['M13 98Q8 50 12 5C92 -8 98 56 15 55'], Y: ['M8 4Q28 44 50 50Q74 40 92 4', 'M50 50Q46 76 50 97'], 'Í': ['M18 26Q13 60 18 97', 'M12 9Q22 6 32 -3'], D: ['M12 97Q7 50 13 5C70 -4 94 24 92 52C90 88 58 102 12 97'] };
// Le mot à écrire : « AVERSE », ou celui de data-mot (« GUIDE » sur la page du guide). Chaque lettre a sa largeur ; les coulures partent du bas des traits.
const NAME = word.dataset.mot || 'AVERSE', WIDE = l => l === 'I' || l === 'Í' ? 36 : 100, SPAN = [...NAME].reduce((n, l) => n + WIDE(l) + 22.95, -22.95), SX = 916 / SPAN; let at = 22; const LET = [...NAME].map(l => { const o = { d: GLY[l], x: at }; at += (WIDE(l) + 22.95) * SX; return o; }); word.style.setProperty('--ratio', (3.84 * SPAN / 714.75).toFixed(3));
const strokes = LET.flatMap(l => l.d.map(d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return { p: new Path2D(d), n: e.getTotalLength(), x: l.x }; })), total = strokes.reduce((s, k) => s + k.n, 0), DRIPS = NAME === 'AVERSE' ? [[0, 92, 97, 70], [2, 14, 97, 46], [3, 92, 97, 84], [4, 10, 84, 58], [1, 46, 97, 40]] : [[0, 74, 90, 62], [2, 18, 97, 84], [NAME.length - 1, 92, 95, 50], [1, 47, 97, 40]];
let t0 = 0, wordDone = false; const drawWord = s => { x2.setTransform(1, 0, 0, 1, 0, 0); x2.globalAlpha = 1; x2.fillStyle = '#000'; x2.fillRect(0, 0, 960, 250); x2.strokeStyle = '#fff'; x2.lineCap = x2.lineJoin = 'round'; let left = total * Math.min(1, s / 2.6);
  for (const k of strokes) { if (left <= 0) break; x2.setTransform(SX, 0, 0, 1.531, k.x, 21); x2.setLineDash(left >= k.n ? [] : [left, 999]); for (const [w, a] of [[17, .22], [14.5, .4], [12, 1]]) { x2.lineWidth = w; x2.globalAlpha = a; x2.stroke(k.p); } left -= k.n; }
  x2.setLineDash([]); x2.globalAlpha = 1; DRIPS.forEach(([i, a, b, n], q) => { const g = Math.max(0, Math.min(1, (s - 2.9 - q * .5) / 5)); if (!g) return; x2.setTransform(SX, 0, 0, 1.531, LET[i].x, 21); x2.lineWidth = 3.6; const y = b + n * .5 * (1 - (1 - g) ** 2); x2.beginPath(); x2.moveTo(a, b); x2.lineTo(a, y); x2.stroke(); x2.lineWidth = 6; x2.beginPath(); x2.moveTo(a, y); x2.lineTo(a, y + .1); x2.stroke(); });
  gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, wc); };
let glass = []; api.panels = () => { glass = [...document.querySelectorAll('[data-glass]')]; kick(); }; const rects = new Float32Array(N * 4), radii = new Float32Array(N), zones = [...document.querySelectorAll('[data-fog]')];
// Téléphone ou petit ordinateur : image moins fine dès le départ, et 30 images par seconde si ça ne suffit pas
const touch = matchMedia('(pointer:coarse)').matches, weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || !!navigator.connection?.saveData; let half = weak && touch, odd = false;
let q = Math.min(devicePixelRatio || 1, weak ? .75 : touch ? 1 : 1.5), K = 1, T = 20, fog = 1, dim = 0, flash = 0, mix = 0, cur = null, next = null, prev = 0, slow = 0, seen = 0, queued = false, beat = 0, fA = .47, fB = .47;
const size = () => { let k = q; const px = innerWidth * innerHeight * k * k; if (px > 1.9e6) k *= Math.sqrt(1.9e6 / px); K = k; const w = Math.round(c.clientWidth * k), H = Math.round(c.clientHeight * k); if (c.width !== w || c.height !== H) { c.width = w; c.height = H; gl.viewport(0, 0, w, H); } };
const frame = t => { queued = false; if (!cur) return; if (half && !still && (odd = !odd)) return kick(); const dt = Math.min(60, t - prev || 16) / 1000; prev = t; T += still ? 0 : dt * api.pace; size();
  // Zone au milieu de l'écran : elle règle la buée et l'obscurité
  let z = zones[0], y = innerHeight * .55; for (const s of zones) if (s.getBoundingClientRect().top < y) z = s; const e = still ? 1 : 1 - Math.exp(-dt * 3.2); fog += (+z.dataset.fog - fog) * e; dim += (+z.dataset.dim - dim) * e; flash *= Math.exp(-dt * 4.5); beat += (api.beat - beat) * .35; if (flash < .004) flash = 0;
  if (next) { mix = still ? 1 : Math.min(1, mix + dt * 1.4); if (mix >= 1) { cur = next; fA = fB; next = null; mix = 0; } }
  if (live > 0) { let m = 0; for (let i = 0; i < grid.length; i++) { const v = grid[i] = Math.max(0, grid[i] - dt * (still ? 0 : .13)); bytes[i] = v * 255; if (v > m) m = v; } live = m; gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RED, gl.UNSIGNED_BYTE, bytes); }
  if (seen === 3 && gl.getError()) return down();
  if (!wordDone) { const s = still ? 20 : (t - t0) / 1000; if (s < 2.7 ? seen % 2 : seen % 5 === 0) drawWord(s); if (s > 10.5) { drawWord(s); wordDone = true; seen = 0; slow = 0; } }
  let n = 0; rects.fill(0); for (const g of glass) { if (n >= N) break; const r = g.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40 || !r.width) continue; rects.set([r.left * K, r.top * K, r.width * K, r.height * K], n * 4); radii[n++] = Math.min(+g.dataset.glass, r.height / 2) * K; }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, next || cur);
  const w = word.getBoundingClientRect(); gl.uniform4f(U.WR, w.left * K, w.top * K, w.width * K, w.height * K); gl.uniform2f(U.R, c.width, c.height); gl.uniform2f(U.M, mouse.x * K, mouse.y * K); gl.uniform4fv(U.G, rects); gl.uniform1fv(U.GR, radii);
  for (const [k, v] of [['T', T], ['K', K], ['X', mix * mix * (3 - 2 * mix)], ['FA', fA], ['FB', fB], ['FOG', fog], ['DIM', dim], ['FL', flash], ['BT', beat], ['WS', 1]]) gl.uniform1f(U[k], v);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  // Ordinateur trop lent : image moins fine, jamais saccadée
  if (++seen > 30 && !still) { slow = slow * .95 + dt * 50; if (slow / 1000 > (wordDone ? .024 : .032) * (half ? 1.7 : 1) && seen > 90) { if (q > .5) q *= .8; else half = true; seen = 31; slow = 0; } }
  if (!still || next || (live && 0)) kick(); };
function kick() { if (!queued && !document.hidden) { queued = true; requestAnimationFrame(frame); } }
api.show = (n, soft) => !api.ok ? Promise.resolve() : load(n).then(t => { if (n === api.scene && cur) return; api.scene = n; if (next) { cur = next; fA = fB; } if (!cur) { cur = t; fA = fB = FOCUS[n]; t0 = performance.now(); } else { next = t; fB = FOCUS[n]; mix = 0; if (!soft) api.flash(.55); } kick(); });
api.flash = v => { if (!still) flash = Math.max(flash, v); kick(); };
api.ok = true; document.documentElement.classList.add('gl'); for (const e of ['scroll', 'resize']) addEventListener(e, kick, { passive: true }); document.addEventListener('visibilitychange', () => { prev = performance.now(); kick(); });
const down = () => { api.ok = false; cur = null; c.style.display = 'none'; document.documentElement.classList.remove('gl'); document.documentElement.style.backgroundImage = `url(${api.scene}.jpg)`; }; c.addEventListener('webglcontextlost', down); api.stats = () => ({ q, half, K, w: c.width, h: c.height, seen });
api.panels(); api.show(api.scene).catch(down);
return api;
})();
