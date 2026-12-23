/* 돌아다니는 화면. 낮은 해상도로 그린 뒤 크게 늘려 도트가 또렷하게 보입니다. */
const seeded = n => () => ((n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296));
/* 급수마다 다른 땅. f는 바닥 묶음의 위치, t는 작은 나무, T는 큰 나무(없으면 작은 나무) */
const LAND = [
  { f: [0, 7], t: [0, 0], T: [4, 2, 4, 3], d: [0, 10], n: 'field' }, { f: [11, 7], t: [2, 0], T: [0, 2, 4, 3], d: [4, 10], n: 'forest' },
  { f: [11, 0], t: [14, 0], T: [12, 2, 4, 3], d: [6, 11], n: 'field' }, { f: [0, 7], t: [6, 8], T: [3, 18, 3, 3], d: [0, 11], n: 'field' },
  { f: [0, 0], t: [13, 8], T: [9, 18, 3, 3], d: [1, 11], n: 'forest' }, { f: [0, 14], t: [10, 0], T: [8, 5, 4, 3], d: [4, 12], n: 'forest' }, { f: [11, 14], t: [4, 0], T: [0, 5, 4, 3], d: [4, 9], n: 'forest' }];
const MON = [['Slime', 'Slime4', 'Mushroom', 'Larva'], ['Mouse', 'Snake3', 'Owl', 'Racoon'], ['Axolot', 'Octopus2', 'BlueBat', 'Flam'], ['Bamboo', 'Lizard', 'Panda', 'Mushroom'], ['Dragon', 'Reptile', 'Flam', 'GoldRacoon'], ['Spirit', 'Flam2', 'Mole2', 'Slime'], ['Beast', 'Cyclope2', 'Spirit2', 'BlueBat']];
const BOSS = [['GiantFrog', 5], ['GiantSlime', 5], ['GiantBamboo', 6], ['GiantRacoon', 6], ['GiantFlam', 5], ['SquidGreen', 4], ['GiantSpirit', 5], ['DemonCyclop', 5], ['GiantFrog2', 5], ['GiantSlime2', 5]];
const MNAME = { Slime: '파란 물방울', Slime4: '초록 물방울', Mushroom: '버섯돌이', Larva: '도토리벌레', Mouse: '찍찍이', Snake3: '꼬마 뱀', Owl: '부엉이', Racoon: '장난 너구리', Axolot: '도롱이', Octopus2: '바다 문어', BlueBat: '파란 박쥐', Flam: '불꽃이', Flam2: '도깨비불', Bamboo: '대나무 괴물', Lizard: '해골 도마뱀', Panda: '화난 판다', Dragon: '아기 용', Reptile: '뿔 도마뱀', GoldRacoon: '황금 너구리', Spirit: '하얀 넋', Spirit2: '붉은 넋', Mole2: '눈 두더지', Beast: '붉은 짐승', Cyclope2: '외눈이',
  GiantFrog: '왕개구리', GiantSlime: '왕물방울', GiantBamboo: '대나무 대왕', GiantRacoon: '너구리 대왕', GiantFlam: '불꽃 대왕', SquidGreen: '문어 대왕', GiantSpirit: '넋 대왕', DemonCyclop: '외눈 대왕', GiantFrog2: '독개구리 대왕', GiantSlime2: '늪물방울 대왕' };

function ground(W, H, land, dirt, rnd, top = 0) { const cv = document.createElement('canvas'); cv.width = W * 16; cv.height = (H + top) * 16; const cx = cv.getContext('2d'), [fx, fy] = land.f, D = (x, y) => dirt.has(x + ',' + y); cx.translate(0, top * 16);
  for (let y = -top; y < H; y++) for (let x = 0; x < W; x++) { const r = rnd(); spr(cx, 'floor', (fx + (r < .16 ? 1 + Math.floor(r * 25) : 0)) * 16, (fy + 5) * 16, 16, 16, x * 16, y * 16);
    if (D(x, y)) { const N = D(x, y - 1), E = D(x + 1, y), Z = D(x, y + 1), Q = D(x - 1, y); let m = N | E << 1 | Z << 2 | Q << 3; [[1, -1, N && E], [1, 1, Z && E], [-1, 1, Z && Q], [-1, -1, N && Q]].forEach(([a, b, ok], i) => { if (ok && D(x + a, y + b)) m |= 16 << i; });
      const t = BLOB[m] || BLOB[m & 15] || BLOB[255]; spr(cx, 'floor', (fx + t[0]) * 16, (fy + t[1]) * 16, 16, 16, x * 16, y * 16); } }
  return cv; }

/* spec: W, H, land, dirt(Set), start[x,y], things[{x,y,w,h,solid,draw,label,hit,roam}] */
const TOP = 2; /* 위쪽 단추에 가리지 않게 남기는 줄 */
class Field {
  constructor(box, spec, get) { Object.assign(this, spec); this.box = box; this.get = get; this.t = 0; this.busy = false; this.path = []; this.dir = this.face ?? 0; this.px = this.start[0] * 16; this.py = this.start[1] * 16; this.pet = [this.px + 14, this.py];
    box.innerHTML = '<canvas class="px"></canvas><div class="labels"></div>'; this.cv = box.firstChild; this.cx = this.cv.getContext('2d'); this.lab = box.lastChild;
    this.bg = ground(this.W, this.H, this.land, this.dirt, seeded(this.seed || 7), TOP); this.block = new Set(); for (const o of this.things) if (o.solid) for (let a = 0; a < o.solid[2]; a++) for (let b = 0; b < o.solid[3]; b++) this.block.add((o.solid[0] + a) + ',' + (o.solid[1] + b));
    for (const o of this.things) if (o.label) { const e = document.createElement(o.hit ? 'button' : 'div'); e.className = 'tag ' + (o.cls || ''); e.innerHTML = o.label; if (o.hit) e.onclick = v => { v.stopPropagation(); this.go(o); }; this.lab.append(e); o.el = e; }
    this.size(); box.onpointerdown = e => { if (e.target.closest('button') || this.busy) return; const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / this.k + this.camx, y = (e.clientY - r.top) / this.k + this.camy;
      const o = this.things.filter(o => o.hit && !o.gone).find(o => x >= o.x * 16 - 5 && x <= (o.x + o.w) * 16 + 5 && y >= o.y * 16 - 8 && y <= (o.y + o.h) * 16 + 5); if (o) this.go(o); else { this.goal = null; this.walk(Math.floor(x / 16), Math.floor(y / 16)); this.mark = [x, y, .5]; } };
    this.key = e => { const d = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!d || this.busy) return; e.preventDefault(); if (this.path.length < 2) { this.goal = null; const [x, y] = this.cell(); const p = this.path[0] || [x, y], n = [p[0] + d[0], p[1] + d[1]]; if (this.free(...n)) this.path.push(n); else { const o = this.things.find(o => o.hit && !o.gone && n[0] >= o.x && n[0] < o.x + o.w && n[1] >= o.y && n[1] < o.y + o.h); if (o && !this.path.length) this.touch(o); } } }; addEventListener('keydown', this.key);
    this.last = performance.now(); const loop = n => { if (this.dead) return; const dt = Math.min(.05, (n - this.last) / 1000); this.last = n; this.step(dt); this.draw(); this.raf = requestAnimationFrame(loop); }; this.step(0); this.draw(); this.raf = requestAnimationFrame(loop); }
  stop() { this.dead = true; cancelAnimationFrame(this.raf); removeEventListener('keydown', this.key); }
  size() { const w = this.box.clientWidth, h = this.box.clientHeight; this.k = Math.max(w / this.W / 16, h / (this.H + TOP) / 16, Math.sqrt(w * h / 71680)); this.cv.width = Math.ceil(w / this.k); this.cv.height = Math.ceil(h / this.k); }
  cell() { return [Math.round(this.px / 16), Math.round(this.py / 16)]; }
  free(x, y) { return x >= 0 && y >= 1 && x < this.W && y < this.H && !this.block.has(x + ',' + y); }
  route(ok, near) { const s = this.path.length ? this.path[0] : this.cell(), q = [s], from = { [s]: null }; let best = s, bd = near(...s); while (q.length) { const c = q.shift(), d = near(...c); if (d < bd) { bd = d; best = c; } if (ok(...c)) { best = c; break; }
      for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const n = [c[0] + a, c[1] + b]; if (!(n in from) && this.free(...n)) { from[n] = c; q.push(n); } } }
    const p = []; for (let c = best; c; c = from[c]) p.unshift(c); this.path = this.path.length ? p : p.slice(1); }
  walk(x, y) { this.route((a, b) => a === x && b === y, (a, b) => Math.hypot(a - x, b - y)); }
  by(o, x, y) { const f = o.solid || [Math.round(o.x), Math.round(o.y), o.w, o.h]; return x >= f[0] - 1 && x <= f[0] + f[2] && y >= f[1] - 1 && y <= f[1] + f[3] && !((x === f[0] - 1 || x === f[0] + f[2]) && (y === f[1] - 1 || y === f[1] + f[3])); }
  go(o) { if (this.busy || o.gone) return; this.goal = o; this.path = this.path.slice(0, 1); const [x, y] = this.cell(); if (!this.path.length && this.by(o, x, y)) return this.touch(o); const cx = o.x + o.w / 2, cy = o.y + o.h; this.route((a, b) => this.by(o, a, b), (a, b) => Math.hypot(a - cx, b - cy)); }
  touch(o) { this.goal = null; this.path = []; const dx = (o.x + o.w / 2) * 16 - this.px - 8, dy = (o.y + o.h / 2) * 16 - this.py - 8; this.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 2 : 3 : dy < 0 ? 1 : 0; this.box.style.setProperty('--n', 1); o.hit(o); }
  step(dt) { this.t += dt; if (this.busy) return; let mv = 95 * dt; this.moving = !!this.path.length; this.safe = Math.max(0, (this.safe || 0) - dt);
    while (mv > 0 && this.path.length) { const [tx, ty] = this.path[0], dx = tx * 16 - this.px, dy = ty * 16 - this.py, d = Math.abs(dx) + Math.abs(dy); if (d) this.dir = dx ? dx < 0 ? 2 : 3 : dy < 0 ? 1 : 0;
      if (d <= mv) { this.px = tx * 16; this.py = ty * 16; mv -= d; this.path.shift(); const g = this.goal; if (g && (this.by(g, tx, ty))) return this.touch(g); if (g && g.roam && !this.path.length) return this.go(g); } else { this.px += Math.sign(dx) * mv; this.py += Math.sign(dy) * mv; mv = 0; } }
    const pd = Math.hypot(this.px - this.pet[0], this.py - this.pet[1]); if (pd > 18) { const s = Math.min(pd - 18, 110 * dt); this.pflip = this.px < this.pet[0]; this.pet[0] += (this.px - this.pet[0]) / pd * s; this.pet[1] += (this.py - this.pet[1]) / pd * s; this.pmove = true; } else this.pmove = false;
    for (const o of this.things) if (o.roam && !o.gone) { o.wait = (o.wait ?? Math.random() * 2) - dt; if (o.to) { const dx = o.to[0] - o.x, dy = o.to[1] - o.y, d = Math.abs(dx) + Math.abs(dy), s = 1.6 * dt; if (d <= s) { [o.x, o.y] = o.to; o.to = null; } else { o.x += Math.sign(dx) * Math.min(s, Math.abs(dx)); o.y += Math.sign(dy) * Math.min(s, Math.abs(dy)); } }
        else if (o.wait < 0) { o.wait = .6 + Math.random() * 2; const [a, b] = [[0, 1], [0, -1], [1, 0], [-1, 0]][Math.floor(Math.random() * 4)], n = [o.x + a, o.y + b]; if (this.free(...n) && !(this.haven && Math.hypot(n[0] - this.start[0], n[1] - this.start[1]) < this.haven) && Math.abs(n[0] - o.home[0]) < (o.wide || 3) && Math.abs(n[1] - o.home[1]) < (o.wide || 2)) { o.to = n; o.dir = a ? a < 0 ? 2 : 3 : b < 0 ? 1 : 0; } }
        if (o.bump && !o.calm && !(this.safe > 0) && Math.abs(o.x * 16 - this.px) < 13 && Math.abs(o.y * 16 - this.py) < 13) return this.touch(o); if (o.calm && Math.hypot(o.x * 16 - this.px, o.y * 16 - this.py) > 40) o.calm = false; } }
  draw() { const { cx, cv, W, H } = this, w = cv.width, h = cv.height; this.camx = W * 16 <= w ? (W * 16 - w) / 2 : Math.max(0, Math.min(W * 16 - w, this.px + 8 - w / 2)); this.camy = Math.max(-TOP * 16, Math.min(H * 16 - h, this.py + 8 - h / 2)); this.camx = Math.round(this.camx); this.camy = Math.round(this.camy);
    cx.imageSmoothingEnabled = false; cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(this.bg, -this.camx, -this.camy - TOP * 16); cx.translate(-this.camx, -this.camy);
    if (this.mark && (this.mark[2] -= .016) > 0) { cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.beginPath(); cx.ellipse(this.mark[0], this.mark[1], 8 - this.mark[2] * 8, 4 - this.mark[2] * 4, 0, 0, 7); cx.stroke(); }
    const L = this.things.filter(o => !o.gone && o.draw).map(o => [o.z ?? (o.y + o.h) * 16, () => o.draw(cx, o, this.t)]), wear = this.get(), f = this.moving ? Math.floor(this.t * 8) % 4 : 0;
    L.push([this.py + 16, () => { spr(cx, 'shadow', 0, 0, 12, 7, this.px + 2, this.py + 11); if (this.safe && Math.floor(this.t * 12) % 2) cx.globalAlpha = .35; drawDoll(cx, wear, this.dir, f, this.px, this.py - 7); cx.globalAlpha = 1; }]);
    if (wear.pet) L.push([this.pet[1] + 15, () => { spr(cx, 'shadow', 0, 0, 12, 7, this.pet[0] + 2, this.pet[1] + 11); drawPet(cx, wear.pet, this.pmove ? this.t : 0, this.pet[0], this.pet[1], 1, this.pflip); }]);
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (this.dark) { const x = this.px + 8, y = this.py + 4, g = cx.createRadialGradient(x, y, this.dark * .55, x, y, this.dark); g.addColorStop(0, '#0d0a1400'); g.addColorStop(1, '#0d0a14f7'); cx.fillStyle = g; cx.fillRect(this.camx, this.camy, w, h); }
    for (const o of this.things) if (o.el) { let x = ((o.x + o.w / 2) * 16 - this.camx) * this.k, y = (o.y * 16 - this.camy + (o.ly || 0)) * this.k; if (!this.dark && !this.pin && y < 78 + (o.th = o.th || o.el.offsetHeight) && ((o.y + o.h) * 16 - this.camy) * this.k > 84) y = 78 + o.th; if (this.pin && /place/.test(o.cls)) { const m = o.el.offsetWidth / 2 + 8; x = Math.max(m, Math.min(this.box.clientWidth - m, x)); y = Math.max(118, Math.min(this.box.clientHeight - 96, y)); } o.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; o.el.hidden = !!o.gone || !!this.dark && Math.hypot(o.x * 16 - this.px, o.y * 16 - this.py) > this.dark * .85; } }
}
const tree = (land, x, y, big) => { const [a, b, w, h] = big ? land.T : [...land.t, 2, 2]; return { x, y, w, h, solid: [x, y + h - 1, w, 1], draw: (cx, o) => spr(cx, 'nature', a * 16, b * 16, w * 16, h * 16, x * 16, y * 16) }; };
const monster = (id, x, y, hit) => ({ x, y, w: 1, h: 1, home: [x, y], dir: 0, roam: true, bump: true, id, hit, draw: (cx, o, t) => { spr(cx, 'shadow', 0, 0, 12, 7, o.x * 16 + 2, o.y * 16 + 11); spr(cx, 'm_' + id, o.dir * 16, Math.floor(t * 6) % 4 * 16, 16, 16, o.x * 16, o.y * 16); } });

/* 봉우리 하나를 비석, 몬스터, 상자, 대장이 있는 땅으로 만듭니다. 같은 봉우리는 늘 같은 모양입니다. */
function wilds(k, gi, n, make) { const rnd = seeded(k * 97 + 13), land = LAND[gi % LAND.length], rows = Math.ceil(n / 2), W = 22, H = 9 + rows * 4, dirt = new Set(), things = [], rect = (x, y, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) dirt.add((x + a) + ',' + (y + b)); };
  rect(10, 5, 2, H - 8); rect(7, 3, 8, 4); rect(8, H - 5, 6, 3); const used = new Set(), keep = (x, y, w, h) => { for (let a = -1; a <= w; a++) for (let b = -1; b <= h; b++) used.add((x + a) + ',' + (y + b)); };
  for (let i = 0; i < n; i++) { const left = i % 2 === 0, y = H - 8 - Math.floor(i / 2) * 4, x = left ? 3 + Math.floor(rnd() * 3) : 16 + Math.floor(rnd() * 3); left ? rect(x, y + 1, 11 - x, 2) : rect(11, y + 1, x - 10, 2); things.push(make.stele(i, x, y - 1)); keep(x, y - 1, 1, 2); }
  for (let i = 0; i < 4; i++) { const j = i % rows, y = H - 7 - j * 4, x = i % 2 ? 6 : 15; things.push(make.mon(MON[gi % MON.length][Math.floor(rnd() * 4)], x, y)); }
  /* 놀이 천막: 들어서자마자 보이는 길가에 둘, 조금 더 가면 둘 */
  for (let i = 0; i < 4; i++) { const y = H - 9 - Math.floor(i / 2) * 4, x = i % 2 ? 13 : 7; things.push(make.game(i, x, y)); keep(x, y, 2, 2); }
  things.push(make.boss(BOSS[k % BOSS.length], 9, 1)); keep(7, 1, 8, 4);
  [[1.6, 0], [18.4, 1]].forEach(([x, i]) => { const y = H - 6 - Math.floor(rnd() * rows) * 4, X = i ? 19 : 2; rect(Math.min(X, 10), y - 0, i ? 9 : 9, 1); things.push(make.chest(i, X, y - 1)); keep(X, y - 1, 1, 1); });
  const open = (x, y, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const c = (x + a) + ',' + (y + b); if (dirt.has(c) || used.has(c)) return false; } return true; };
  const put = (x, y, big) => { const [w, h] = big ? land.T.slice(2) : [2, 2]; if (x < -1 || x + w > W + 1 || y + h > H + 1 || !open(x, y + 1, w, h - 1)) return; for (let a = 0; a < w; a++) for (let b = 1; b < h; b++) used.add((x + a) + ',' + (y + b)); things.push(tree(land, x, y, big)); };
  for (let y = -1; y < H; y += 2) { put(0, y, false); put(W - 2, y, false); } for (let x = 0; x < W; x += 2) { put(x, -1, false); put(x, -2, false); put(x, H - 1, false); }
  for (let i = 0; i < 120; i++) put(Math.floor(rnd() * W), Math.floor(rnd() * H), rnd() < .45);
  for (let i = 0; i < 60; i++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); if (!open(x, y, 1, 1)) continue; used.add(x + ',' + y); const a = land.d[0] + Math.floor(rnd() * 2); things.push({ x, y, w: 1, h: 1, z: 0, draw: cx => spr(cx, 'nature', a * 16, land.d[1] * 16, 16, 16, x * 16, y * 16) }); }
  return { W, H, land, dirt, things, start: [11, H - 4], face: 1, seed: k + 1 }; }

function townSpec(make) { const W = 24, H = 16, land = LAND[0], dirt = new Set(), rect = (x, y, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) dirt.add((x + a) + ',' + (y + b)); };
  rect(11, -2, 2, 15); rect(3, 6, 18, 2); rect(8, 9, 8, 4); rect(4, 5, 2, 2); rect(18, 5, 2, 2);
  const house = (spriteName, x, y, label, hit) => ({ x, y, w: 4, h: 3, solid: [x, y + 1, 4, 2], label, hit, ly: 2, cls: 'place', draw: cx => spr(cx, spriteName, 0, 0, 64, 48, x * 16, y * 16) });
  const things = [house('shop', 3, 2, '꾸미기 상점', make.shop), house('exam', 17, 2, '시험장', make.exam), house('dojo', 2, 9, '복습 도장', make.review), house('home', 18, 9, '놀이터', make.run),
    { x: 7, y: 4, w: 3, h: 1, solid: [7, 4, 3, 1], label: '오늘의 미션', hit: make.board, cls: 'place', draw: cx => spr(cx, 'board', 0, 0, 48, 16, 112, 64) },
    { x: 11, y: 0, w: 2, h: 1, solid: [11, 0, 2, 1], label: '모험 떠나기', hit: make.map, cls: 'place go', ly: 8 },
    ...[[7, 8], [16, 8]].map(([x, y]) => ({ x, y, w: 1, h: 2, solid: [x, y + 1, 1, 1], draw: cx => spr(cx, 'lamp', 0, 0, 16, 32, x * 16, y * 16) })),
    ...[['chick', 14, 11], ['dog', 9, 10]].map(([id, x, y]) => ({ x, y, w: 1, h: 1, home: [x, y], roam: true, draw: (cx, o, t) => drawPet(cx, id, o.to ? t : 0, o.x * 16, o.y * 16, 1, o.dir === 2) }))];
  [[0, 0, 1], [7, 0, 0], [14, 0, 0], [20, -1, 1], [9, -1, 0], [22, 4, 0], [0, 4, 0], [0, 13, 1], [6, 13, 0], [8, 14, 0], [13, 14, 0], [16, 13, 1], [21, 13, 0], [0, 7, 0], [22, 7, 0], [4, 13, 0]].forEach(([x, y, b]) => things.push(tree(land, x, y, !!b)));
  [[6, 9], [15, 5], [14, 8], [9, 5], [17, 12], [5, 12], [13, 4]].forEach(([x, y], i) => things.push({ x, y, w: 1, h: 1, z: 0, draw: cx => spr(cx, 'nature', i % 4 * 16, 176, 16, 16, x * 16, y * 16) }));
  return { W, H, land, dirt, things, start: [12, 7], seed: 3, pin: true }; }

/* 전투 장면 */
class Arena {
  constructor(cv, id, boss, frames, gi, wear) { Object.assign(this, { cv, id, boss, frames, wear, t: 0, fx: null, shake: 0, lunge: 0, pose: 0, foe: 1 }); cv.width = 200; cv.height = 190; this.cx = cv.getContext('2d'); const land = LAND[gi % LAND.length], dirt = new Set(); for (let x = 1; x < 12; x++) for (let y = 5; y < 11; y++) dirt.add(x + ',' + y); this.bg = ground(13, 12, land, dirt, seeded(5)); this.land = land;
    this.last = performance.now(); const loop = n => { if (this.dead) return; const dt = Math.min(.05, (n - this.last) / 1000); this.last = n; this.t += dt; this.shake = Math.max(0, this.shake - dt); this.lunge = Math.max(0, this.lunge - dt); this.draw(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  stop() { this.dead = true; }
  hit(kind, foe) { this.lunge = foe ? 0 : .3; this.back = foe ? .3 : 0; this.fx = { kind, i: 0, foe }; if (!foe) this.shake = .5; else this.hurt = .5; }
  draw(dt) { const { cx, t } = this; cx.imageSmoothingEnabled = false; cx.drawImage(this.bg, -4, 0); for (let i = 0; i < 6; i++) spr(cx, 'nature', this.land.t[0] * 16, this.land.t[1] * 16, 32, 32, i * 34 - 6, i % 2 * 5 - 2);
    this.back = Math.max(0, (this.back || 0) - dt); this.hurt = Math.max(0, (this.hurt || 0) - dt); const sx = this.shake ? Math.sin(t * 70) * 4 : 0, bx = this.back ? -22 : 0;
    if (this.foe > 0) { cx.globalAlpha = this.shake && Math.floor(t * 20) % 2 ? .35 : Math.min(1, this.foe); if (this.boss) { const a = ATLAS['b_' + this.id], w = a[2] / this.frames, k = 2, f = Math.floor(t * 6) % this.frames; cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(136, 128, w * .7, 9, 0, 0, 7); cx.fill(); spr(cx, 'b_' + this.id, f * w, 0, w, a[3], 136 - w * k / 2 + sx + bx, 130 - a[3] * k, k); }
      else { cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(140, 116, 22, 7, 0, 0, 7); cx.fill(); spr(cx, 'm_' + this.id, 0, Math.floor(t * 5) % 4 * 16, 16, 16, 108 + sx + bx, 54, 4); } cx.globalAlpha = 1; if (this.fall) this.foe -= dt * 1.6; }
    const hx = 20 + (this.lunge ? 24 : 0) + (this.hurt ? Math.sin(t * 60) * 3 : 0); cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(hx + 24, 176, 20, 6, 0, 0, 7); cx.fill(); if (this.hurt && Math.floor(t * 20) % 2) cx.globalAlpha = .4; drawDoll(cx, this.wear, this.pose ? 1 : 3, this.pose ? 6 : this.lunge ? 4 : Math.floor(t * 3) % 2 * 2, hx, 111, 3); cx.globalAlpha = 1; if (this.wear.pet) drawPet(cx, this.wear.pet, t * .5, 74, 146, 2);
    if (this.fx) { const [n, d] = FX[this.fx.kind], a = ATLAS['f_' + this.fx.kind], w = Math.floor(a[2] / n), f = Math.floor(this.fx.i / d), k = this.fx.foe ? 2 : 3; if (f >= n) this.fx = null; else { const x = this.fx.foe ? hx + 24 : 138, y = this.fx.foe ? 150 : 90; spr(cx, 'f_' + this.fx.kind, f * w, 0, w, a[3], x - w * k / 2, y - a[3] * k / 2, k); this.fx.i += dt; } } }
}
