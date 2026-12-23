/* 획 판정과 쓰기판. 좌표는 글자 데이터 기준(가로 0~1024, 세로 900~-124, 위쪽이 큰 값)입니다. */
const Stroke = {
  len(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; },
  resample(p, n = 24) {
    const L = this.len(p); if (!L) return Array.from({ length: n }, () => p[0]);
    const out = [p[0]]; let i = 1, at = 0, a = p[0];
    for (let k = 1; k < n - 1; k++) { const goal = L * k / (n - 1);
      while (i < p.length) { const d = Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
        if (at + d >= goal) { const t = d ? (goal - at) / d : 0; a = [a[0] + (p[i][0] - a[0]) * t, a[1] + (p[i][1] - a[1]) * t]; at = goal; break; }
        at += d; a = p[i++]; }
      out.push(a); }
    out.push(p[p.length - 1]); return out;
  },
  /* 0이면 똑같고, 클수록 다릅니다. 위치 차이와 모양 차이를 함께 봅니다. */
  score(user, med) {
    const a = this.resample(user), b = this.resample(med), n = a.length;
    let pos = 0, cx = 0, cy = 0;
    for (let i = 0; i < n; i++) { const dx = a[i][0] - b[i][0], dy = a[i][1] - b[i][1]; pos += Math.hypot(dx, dy); cx += dx; cy += dy; }
    cx /= n; cy /= n; let form = 0;
    for (let i = 0; i < n; i++) form += Math.hypot(a[i][0] - b[i][0] - cx, a[i][1] - b[i][1] - cy);
    return { pos: pos / n, form: form / n, v: pos / n + form / n };
  },
  fits(user, med, ease) {
    const s = this.score(user, med), L = this.len(med), r = (this.len(user) + 40) / (L + 40);
    return s.pos < 125 * ease && s.form < (32 + L * .11) * ease && r > .4 && r < 2.1;
  },
  /* 결과: ok, order(다른 획을 먼저 씀), reverse(방향이 반대), no */
  judge(user, meds, i, ease = 1) {
    if (this.len(user) < 18) return 'tiny';
    const back = user.slice().reverse(), mine = this.score(user, meds[i]).v, rev = this.score(back, meds[i]).v;
    let best = i, bv = mine;
    for (let k = i + 1; k < meds.length; k++) { const v = this.score(user, meds[k]).v; if (v < bv * .6 && this.fits(user, meds[k], ease)) { best = k; bv = v; } }
    if (best !== i && !(rev < bv)) return 'order';
    if (rev < mine * .8 && this.fits(back, meds[i], ease)) return 'reverse';
    return this.fits(user, meds[i], ease) ? 'ok' : 'no';
  },
  /* 글자 전체를 크기와 위치만 맞춰 겹쳐 본 거리입니다 */
  apart(u, t) { const n = u.length, m = p => [0, 1].map(j => p.reduce((s, q) => s + q[j], 0) / n), [ax, ay] = m(u), [bx, by] = m(t); let p = 0, q = 0, d = 0;
    for (let i = 0; i < n; i++) { const a = u[i][0] - ax, b = u[i][1] - ay; p += a * (t[i][0] - bx) + b * (t[i][1] - by); q += a * a + b * b; } const k = p / q;
    for (let i = 0; i < n; i++) d += Math.hypot((u[i][0] - ax) * k - t[i][0] + bx, (u[i][1] - ay) * k - t[i][1] + by); return d / n; },
  /* 획을 하나씩 보면 통과하지만 다른 글자에 더 가까우면 그 글자를 돌려줍니다 (土와 士, 天과 夫) */
  twin(strokes, c) { const m = STROKES[c].m, flat = l => l.flatMap(s => this.resample(s, 10)), u = flat(strokes), mine = this.apart(u, flat(m)); let best = null, bd = mine * .85;
    for (const o in STROKES) { const w = STROKES[o].m; if (o === c || w.length !== m.length || !w.every((s, i) => this.judge(s, m, i, 1.15) === 'ok')) continue; const d = this.apart(u, flat(w)); if (d < bd) { bd = d; best = o; } } return best; }
};

let penSeen = false;
class Board {
  /* mode: watch(보기), trace(따라 쓰기), solo(혼자 쓰기) */
  constructor(box, char, on) { this.box = box; this.on = on; this.c = char; this.d = STROKES[char]; this.run = 0; this.dead = false;
    box.innerHTML = `<svg viewBox="0 0 1024 1024"><path d="M512 0V1024M0 512H1024" stroke="#e9b9a6" stroke-width="4" stroke-dasharray="18 16"/><path d="M0 0L1024 1024M1024 0L0 1024" stroke="#f3dcd0" stroke-width="3" stroke-dasharray="14 18"/>
      <g transform="translate(0,900) scale(1,-1)"><g class="ghost" fill="#e6dcc6"></g><g class="cur" fill="#f6c9a8"></g><g class="done" fill="#1f1a17"></g><g class="show"></g><g class="dot"></g></g></svg><canvas></canvas>`;
    this.q = s => box.querySelector(s); this.cv = this.q('canvas'); this.cx = this.cv.getContext('2d');
    box.onpointerdown = e => this.down(e); box.onpointermove = e => this.move(e);
    box.onpointerup = box.onpointercancel = e => this.up(e);
  }
  start(mode) { const run = ++this.run; this.mode = mode; this.i = 0; this.miss = 0; this.bad = 0; this.mine = []; this.pts = null; this.wipe();
    ['.ghost', '.cur', '.done', '.show', '.dot'].forEach(s => this.q(s).innerHTML = '');
    if (mode !== 'solo') this.q('.ghost').innerHTML = this.d.s.map(p => `<path d="${p}"/>`).join('');
    if (mode === 'watch') this.watch(run); else this.guide(); }
  stop() { this.run++; this.dead = true; }
  async watch(run) { for (let i = 0; i < this.d.s.length; i++) { await this.draw(i, '#d63c25'); if (run !== this.run) return;
      this.q('.show').innerHTML = ''; this.ink(i); await new Promise(r => setTimeout(r, 160)); if (run !== this.run) return; }
    this.on.done && this.on.done(0, 'watch'); }
  draw(i, color) { const m = this.d.m[i], id = 'c' + i, L = Stroke.len(m) + 90, g = this.q('.show');
    g.innerHTML = `<clipPath id="${id}"><path d="${this.d.s[i]}"/></clipPath><path clip-path="url(#${id})" d="M${m.map(p => p.join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="190" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L} ${L + 400}" stroke-dashoffset="${L}"/>`;
    const p = g.lastChild, a = p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 320 + L * .85, easing: 'ease-in-out', fill: 'forwards' });
    return a.finished.catch(() => {}); }
  ink(i) { this.q('.done').insertAdjacentHTML('beforeend', `<path d="${this.d.s[i]}"/>`); }
  guide() { if (this.mode !== 'trace' || this.i >= this.d.s.length) { this.q('.cur').innerHTML = this.q('.dot').innerHTML = ''; return; }
    const [x, y] = this.d.m[this.i][0]; this.q('.cur').innerHTML = `<path d="${this.d.s[this.i]}"/>`;
    this.q('.dot').innerHTML = `<circle cx="${x}" cy="${y}" r="34" fill="#d63c25"/><text transform="translate(${x} ${y - 17}) scale(1,-1)" text-anchor="middle" font-size="48" fill="#fff">${this.i + 1}</text>`; }
  async hint() { if (this.mode === 'watch' || this.i >= this.d.s.length) return; const run = this.run, i = this.i; await this.draw(i, '#f2b632');
    if (run === this.run) setTimeout(() => { if (run === this.run) this.q('.show').innerHTML = ''; }, 250); }
  at(e) { const r = this.box.getBoundingClientRect(), b = this.box.clientLeft, k = 1024 / this.box.clientWidth; return [(e.clientX - r.left - b) * k, 900 - (e.clientY - r.top - b) * k]; }
  down(e) { if (e.pointerType === 'pen') penSeen = true; else if (penSeen && e.pointerType === 'touch') return;
    if (this.dead || this.mode === 'watch' || this.pts || this.i >= this.d.s.length) return;
    e.preventDefault(); this.pid = e.pointerId; try { this.box.setPointerCapture(e.pointerId); } catch {}
    const px = this.box.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2); this.cv.width = this.cv.height = px * dpr;
    Object.assign(this.cx, { lineCap: 'round', lineJoin: 'round', strokeStyle: '#1f1a17', fillStyle: '#1f1a17' }); this.k = px * dpr / 1024; this.w = 34; this.pts = [this.at(e)];
    const [x, y] = this.pts[0]; this.cx.beginPath(); this.cx.arc(x * this.k, (900 - y) * this.k, 17 * this.k, 0, 7); this.cx.fill(); }
  move(e) { if (!this.pts || e.pointerId !== this.pid) return; e.preventDefault();
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const v of list.length ? list : [e]) { const p = this.at(v), l = this.pts[this.pts.length - 1], d = Math.hypot(p[0] - l[0], p[1] - l[1]); if (d < 3) continue;
      this.w += (Math.max(20, 50 - d * .5) - this.w) * .25; const c = this.cx, k = this.k; c.lineWidth = this.w * k; c.beginPath(); c.moveTo(l[0] * k, (900 - l[1]) * k); c.lineTo(p[0] * k, (900 - p[1]) * k); c.stroke(); this.pts.push(p); } }
  wipe() { this.cv.width = this.cv.width; }
  up(e) { if (!this.pts || e.pointerId !== this.pid) return; const pts = this.pts; this.pts = null; this.wipe(); if (e.type === 'pointercancel') return;
    const r = Stroke.judge(pts, this.d.m, this.i, this.mode === 'trace' ? 1 : 1.15); if (r === 'tiny') return;
    if (r === 'ok') { this.mine.push(pts); this.ink(this.i++); this.bad = 0; this.q('.show').innerHTML = ''; this.guide(); this.on.stroke && this.on.stroke(this.i, this.d.s.length);
      if (this.i === this.d.s.length && this.mode === 'solo') { const o = Stroke.twin(this.mine, this.c); if (o) { const m = this.miss + 3, h = this.hints; this.start('solo'); this.miss = m; this.hints = h; this.box.classList.remove('shake'); void this.box.offsetWidth; this.box.classList.add('shake'); this.on.wrong && this.on.wrong('twin', o); return; } }
      if (this.i === this.d.s.length) this.on.done && this.on.done(this.miss, this.mode); }
    else { this.miss++; this.bad++; this.box.classList.remove('shake'); void this.box.offsetWidth; this.box.classList.add('shake'); this.on.wrong && this.on.wrong(r, this.i + 1); if (this.bad >= 2) this.hint(); } }
}
