/* 게임의 뼈대: 마을, 들판, 전투, 달리기, 상점, 레벨, 미션, 출석, 칭호 */
const level = xp => { let l = 1, n = 60; while (xp >= n) { xp -= n; l++; n = 40 + l * 20; } return { l, at: xp, n }; };
const maxHp = () => Math.min(10, 5 + Math.floor((level(S.g.xp).l - 1) / 3));
/* 새 기능이 생기기 전부터 공부한 기록도 경험치와 포인트로 쳐 줍니다 */
function start() { const k = ALL.filter(known), st = k.reduce((a, c) => a + stars(c), 0); S.g = Object.assign({ xp: k.length * 20 + st * 5, pt: 50 + k.length * 5 + st * 2, own: {}, wear: {}, stamps: 0, kills: 0, boss: 0, runs: 0, titles: {}, title: '', chest: {}, seen: level(k.length * 20 + st * 5).l, day: 0 }, S.g); }
function today() { const g = S.g; if (g.day !== day()) { g.day = day(); g.m = { write: 0, right: 0, mon: 0, run: 0, got: {} }; } return g.m; }
const earn = (xp, pt) => { S.g.xp += xp; S.g.pt += pt; save(); };
const reward = due => earn(due ? 10 : 3, due ? 3 : 0);
const MISSION = [['write', '비석 글자 쓰기', 3, 20], ['right', '문제 맞히기', 15, 20], ['mon', '몬스터 물리치기', 3, 20]];
const TITLE = [['t1', '새싹 탐험가', '한자 1글자를 배워요', () => ALL.some(known)], ['t2', '글자 사냥꾼', '한자 30글자를 배워요', () => ALL.filter(known).length >= 30], ['t3', '한자 탐험가', '한자 100글자를 배워요', () => ALL.filter(known).length >= 100], ['t4', '한자 박사', '한자 300글자를 배워요', () => ALL.filter(known).length >= 300],
  ['t5', '붓의 달인', '별 세 개를 50글자에서 받아요', () => ALL.filter(c => stars(c) > 2).length >= 50], ['t6', '들판의 용사', '몬스터를 30번 물리쳐요', () => S.g.kills >= 30], ['t7', '봉우리 정복자', '봉우리 3곳을 정복해요', () => STAGES.filter(s => S.won[s.chars]).length >= 3], ['t8', '꾸준한 새', '출석 도장 7개를 모아요', () => S.g.stamps >= 7], ['t9', '꾸준한 용', '출석 도장 30개를 모아요', () => S.g.stamps >= 30],
  ['t10', '바람의 다리', '한자 달리기에서 20점을 넘겨요', () => (S.g.best || 0) >= 20], ['t11', '멋쟁이', '꾸미기 물건 10개를 모아요', () => Object.keys(S.g.own).length >= 10], ['t12', '합격생', '모의시험에 합격해요', () => Object.values(S.exam).some(p => p >= 70)]];
if (!S.g || S.g.xp == null) start(); Sound.fx = S.sound; Sound.bgm = S.bgm !== false;

const heroPic = (mood = 'smile') => `<canvas class="tiger px doll" width="16" height="22" data-d="${mood === 'sad' ? 0 : 1}" data-r="${mood === 'sad' ? 0 : 6}" aria-hidden="true"></canvas>`;
const paintDolls = box => box.querySelectorAll('canvas.doll').forEach(e => { const cx = e.getContext('2d'); cx.imageSmoothingEnabled = false; cx.clearRect(0, 0, 16, 22); drawDoll(cx, e.dataset.w ? JSON.parse(e.dataset.w) : S.g.wear, +e.dataset.d, +e.dataset.r, 0, 0); });
const hud = () => { const v = level(S.g.xp), t = TITLE.find(t => t[0] === S.g.title); return `<button class="hud" id="me" aria-label="내 수첩 열기"><canvas class="px doll" width="16" height="22" data-d="0" data-r="0"></canvas><span>${t ? `<small>${t[1]}</small>` : ''}<b>레벨 ${v.l}</b><i><u style="width:${v.at / v.n * 100}%"></u></i></span></button><div class="purse">${Art.coin}<b>${S.g.pt}</b></div>`; };
function pop(html, label = '좋아!') { return new Promise(r => { const e = document.createElement('div'); e.className = 'pop'; e.innerHTML = `<div role="dialog" aria-modal="true">${html}<button class="big">${label}</button></div>`; e.querySelector('button.big').onclick = () => { e.remove(); r(); }; document.body.append(e); paintDolls(e); e.querySelector('button.big').focus({ preventScroll: true }); }); }
function toast(t) { document.querySelectorAll('.toast').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2600); }
/* 밀린 축하를 차례로 보여 줍니다 */
let cheering = false;
async function cheer() { if (cheering) return; cheering = true; const g = S.g;
  if (today().right + today().write > 0 && g.stamp !== day()) { g.stamp = day(); g.stamps++; const big = g.stamps % 7 === 0, p = big ? 100 : 20; earn(0, p); Sound.play('coin'); await pop(`<h2>오늘 출석 도장 꾹!</h2>${stampRow()}<p>${big ? '일곱 칸을 다 채웠어요! ' : ''}${Art.coin} ${p}포인트를 받았어요.</p>`); }
  for (const t of TITLE) if (!g.titles[t[0]] && t[3]()) { g.titles[t[0]] = 1; g.title = t[0]; earn(0, 30); Sound.play('secret', .6); await pop(`<h2>새 칭호</h2><div class="medal">${t[1]}</div><p>‘${t[2]}’ 도전 성공! ${Art.coin} 30포인트</p>`); }
  const l = level(g.xp).l; if (l > g.seen) { const up = Math.min(10, 5 + Math.floor((l - 1) / 3)) > Math.min(10, 5 + Math.floor((g.seen - 1) / 3)); g.seen = l; earn(0, 30); Sound.duck(3); Sound.play('level', .7); await pop(`${heroPic()}<h2>레벨 ${l} 달성!</h2><p>${up ? '하트가 하나 늘었어요. ' : ''}${Art.coin} 30포인트를 받았어요.</p>`); }
  cheering = false; const p = $('.purse b'); if (p) p.textContent = S.g.pt; }
const stampRow = () => { const n = S.g.stamps ? (S.g.stamps - 1) % 7 + 1 : 0; return `<div class="stamps" aria-label="도장 ${n}개">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i <= n ? 'on' : ''}">${i <= n ? '참 잘했어요' : i === 7 ? '선물' : i}</span>`).join('')}</div>`; };

/* 마을 */
let spot = null; const where = {};
function home() { Sound.music('village'); const D = due(), own = STAGES.map((s, k) => ({ ...s, k })).filter(s => s.grade === S.grade), nx = own.find(s => [...s.chars].some(c => !known(c)));
  view(`<div class="field" id="f"></div><div class="over">${hud()}<div class="sp"></div><button class="plain" id="par">부모님</button></div><div class="under"><button class="plain" id="gomap">모험 지도</button><button class="big" id="goon">${nx ? `${nx.name} 이어 가기` : '모험 떠나기'}</button></div>`, '');
  const go = f => () => { spot = [...F.cell(), 0]; f(); };
  const spec = townSpec({ shop: go(shop), exam: go(examIntro), review: go(() => D.length ? review(D.slice(0, 12)) : note('오늘 복습할 글자는 다 봤어! 새 비석을 찾아볼까?')), run: go(run), board: go(book), map: go(map) });
  if (spot) { spec.start = spot.slice(0, 2); spec.face = spot[2]; }
  for (const o of spec.things) { if (o.label === '오늘의 미션' && MISSION.some(([id, , n]) => today()[id] >= n && !today().got[id])) o.label += ' <em>!</em>'; if (o.label === '복습 도장' && D.length) o.label += ` <em>${Math.min(99, D.length)}</em>`; }
  const F = new Field($('#f'), spec, () => S.g.wear); live.push(F); onSize = () => F.size();
  const note = t => { toast(t); F.busy = false; };
  on('#me', go(book)); on('#par', parents); on('#gomap', go(map)); on('#goon', go(() => nx ? enter(nx.k) : map())); cheer(); }

/* 들판 */
const slain = {};
const enter = k => { slain[k] = new Set(); delete where[k]; stage(k); };
async function stage(k) { const s = STAGES[k], cs = [...s.chars]; if (!await need(cs)) return; const gi = GI[cs[0]], n = cs.filter(known).length, first = cs.find(c => !known(c)), all = n === cs.length, land = LAND[gi % LAND.length], dead = slain[k] || (slain[k] = new Set()); Sound.music(land.n);
  view(`<div class="field" id="f"></div><div class="over"><button class="plain" id="back">지도로</button><div class="sign">${s.name} <small>${S.won[s.chars] ? '정복!' : `${n} / ${cs.length}`}</small></div><div class="sp"></div><div class="purse">${Art.coin}<b>${S.g.pt}</b></div><button class="plain" id="list">글자 목록</button></div>`, '');
  let F, id = 0; const leave = f => { where[k] = [...F.cell(), F.dir]; F.busy = true; f(); };
  const spec = wilds(k, gi, cs.length, {
    stele: (i, x, y) => { const c = cs[i], on = known(c); return { x, y, w: 1, h: 2, solid: [x, y + 1, 1, 1], cls: `glyph ${on ? 'lit' : c === first ? 'next' : ''}`, label: `${Art.glyph(c, on ? '#1f1a17' : '#fff')}<span>${HANJA[c].hun}</span>`, ly: 2, hit: () => leave(() => learn(k, c)), draw: (cx, o, t) => { spr(cx, 'stele', 0, 0, 16, 32, x * 16, y * 16); if (on && Math.floor(t * 2 + i) % 4 === 0) { cx.fillStyle = '#fff6c8'; cx.fillRect(x * 16 + 3 + (Math.floor(t) * 5 + i * 3) % 10, y * 16 + 6 + (Math.floor(t) * 7 + i) % 16, 1, 1); } } }; },
    mon: (m, x, y) => { const i = id++, o = monster(m, x, y, () => { if (n < 4) { o.calm = true; return toast('비석 4개를 배우면 몬스터와 싸울 수 있어!'); } leave(() => battle(k, { id: m, i })); }); o.calm = true; if (dead.has(i)) o.gone = true; if (n < 4) o.bump = false; return o; },
    boss: ([b, fr], x, y) => ({ x, y, w: 4, h: 3, solid: [x, y, 4, 3], label: `${all ? '' : '잠든 '}${MNAME[b]}`, cls: 'boss', ly: -8, hit: () => all ? leave(() => battle(k, { id: b, boss: true, fr })) : toast(`비석 ${cs.length - n}개를 더 배우면 대장이 깨어나!`), draw: (cx, o, t) => { const a = ATLAS['b_' + b], w = a[2] / fr, f = all ? Math.floor(t * 6) % fr : 0; spr(cx, 'shadow', 0, 0, 12, 7, x * 16 + 26, y * 16 + 43); if (!all) cx.globalAlpha = .75; spr(cx, 'b_' + b, f * w, 0, w, a[3], x * 16 + 32 - w / 2, y * 16 + 48 - a[3]); cx.globalAlpha = 1; } }),
    chest: (i, x, y) => { const key = k + '-' + i, got = () => S.g.chest[key] === day(); return { x, y, w: 1, h: 1, solid: [x, y, 1, 1], hit: () => got() ? toast('이 상자는 내일 다시 채워져.') : n ? leave(() => chest(k, key)) : toast('비석을 하나 배우면 상자를 열 수 있어!'), draw: cx => spr(cx, 'chest', got() ? 16 : 0, 0, 16, 14, x * 16, y * 16 + 1) }; } });
  if (where[k]) { spec.start = where[k].slice(0, 2); spec.face = where[k][2]; }
  F = new Field($('#f'), spec, () => S.g.wear); live.push(F); onSize = () => F.size();
  on('#back', map); on('#list', () => leave(() => cards(k))); cheer(); if (!n) toast('비석을 눌러 봐! 걸어가서 한자를 배우자.'); }
async function chest(k, key) { const cs = [...STAGES[k].chars].filter(known), pool = [...STAGES[k].chars], c = mix(cs)[0]; view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">들판으로</button><h2>상자의 수수께끼</h2></div><div class="quiz solo"><div class="ask"></div></div></div></div>`); on('#back', () => stage(k)); const box = $('.ask');
  const ok = await choose(box, question(c, mix(['hun', 'char', 'read'])[0], pool)); if (!box.isConnected) return; mark(c, ok); S.g.chest[key] = day(); for (const x in S.g.chest) if (S.g.chest[x] !== day()) delete S.g.chest[x]; const p = ok ? 25 : 8; earn(0, p); Sound.play('coin'); stage(k); toast(ok ? `정답! 상자에서 ${p}포인트가 나왔어.` : `아쉬워! 그래도 ${p}포인트가 남아 있었어.`); }

/* 전투: 한자 기술 카드를 고르고, 맞히면 그 글자의 힘으로 공격합니다 */
const POWER = { fire: '불', water: '물', wood: '나무', stone: '돌', ice: '얼음', light: '빛', slash: '베기', cross: '십자 베기', claw: '할퀴기' };
const SND = { fire: 'fire', water: 'water', wood: 'wood', stone: 'stone', light: 'light', ice: 'light' };
async function battle(k, foe) { if (!await need(STAGES[k].chars)) return; const s = STAGES[k], cs = [...s.chars].filter(known), T = { write: 3, char: 2, hun: 2, read: 2 }, max = foe.boss ? 20 : 8, HP = maxHp(); let hp = max, hearts = HP, combo = 0, last = [], turn = 0; const missed = new Set(); Sound.music(foe.boss ? 'boss' : 'battle'); Sound.play('alert', .5);
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">도망가기</button><h2>${MNAME[foe.id]}</h2><div class="sp"></div><div class="hearts"></div></div><div class="quiz fight"><div class="foe"><div class="meter"><div></div></div><canvas class="px" id="ar"></canvas><p id="line" role="status">${foe.boss ? '내 봉우리에 온 걸 후회하게 해 주지!' : `${MNAME[foe.id]}${(MNAME[foe.id].charCodeAt(MNAME[foe.id].length - 1) - 44032) % 28 ? '이' : '가'} 길을 막았다!`}</p></div><div class="ask"></div></div></div></div>`);
  const A = new Arena($('#ar'), foe.id, foe.boss, foe.fr, GI[s.chars[0]], S.g.wear), box = $('.ask'), line = t => $('#line').textContent = t; live.push(A); on('#back', () => stage(k));
  const show = () => { $('.hearts').innerHTML = Array.from({ length: HP }, (_, i) => Art.heart(i < hearts)).join(''); $('.hearts').setAttribute('aria-label', `남은 하트 ${hearts}개`); $('.fight .meter div').style.width = Math.max(0, hp) / max * 100 + '%'; }; show();
  const weight = c => (S.c[c].d <= day() ? 3 : 0) + (missed.has(c) ? 3 : 0) + Math.min(3, S.c[c].x) * .5 + (3 - stars(c)) * .4 + Math.random() * 3 - (last.includes(c) ? 9 : 0);
  while (hp > 0 && hearts > 0) { const W = new Map(cs.map(c => [c, weight(c)])), three = [...cs].sort((a, b) => W.get(b) - W.get(a)).slice(0, 3), kinds = mix(['write', turn % 2 ? 'hun' : 'char', 'read']); turn++;
    box.innerHTML = `<p>어떤 기술을 쓸까?</p><div class="skills">${three.map((c, i) => { const t = kinds[i], e = elem(c); return `<button class="skill ${e}" data-i="${i}"><small>${POWER[e]} 기술</small><div>${t === 'hun' ? Art.glyph(c) : t === 'read' ? `<span lang="ko">${HANJA[c].hanja}</span>` : HANJA[c].hun}</div><b>${{ write: '한자 쓰기', char: '한자 찾기', hun: '뜻과 음', read: '낱말 읽기' }[t]}</b><i>힘 ${T[t]}</i></button>`; }).join('')}</div>`;
    const i = await new Promise(r => box.querySelectorAll('.skill').forEach(b => b.onclick = () => { Sound.play('tick'); r(+b.dataset.i); })), c = three[i], t = kinds[i]; last = [c];
    const ok = t === 'write' ? await write(box, c) : await choose(box, question(c, t, [...s.chars])); if (!box.isConnected) return; if (board) { board.stop(); board = null; } mark(c, ok); box.innerHTML = '';
    if (ok) { combo++; const e = elem(c), d = T[t] + (combo > 2 ? 1 : 0); A.hit(e); Sound.play(SND[e] || 'slash', .7); speak(HANJA[c].hun); await wait(350); if (!box.isConnected) return; Sound.play('hit', .7); hp -= d; line(combo > 2 ? `${combo}번 연속 성공! 힘이 1 세졌다!` : `${POWER[e]} 기술이 통했다! 힘 ${d}`); show(); await wait(800); }
    else { combo = 0; missed.add(c); A.hit('claw', true); await wait(250); if (!box.isConnected) return; Sound.play('hurt', .7); hearts--; line(`아야! 정답은 ${HANJA[c].hun}. 다시 나오면 맞혀 보자.`); show(); await wait(1300); }
    if (!box.isConnected) return; }
  const win = hp <= 0; let xp = 0, pt = 0, extra = '';
  if (win) { A.fall = true; A.pose = 1; A.fx = null; A.hit('smoke'); A.lunge = 0; const m = today(); m.mon++; S.g.kills++; if (foe.boss) { const neu = !S.won[s.chars]; S.won[s.chars] = 1; S.g.boss++; xp = neu ? 80 : 30; pt = neu ? 80 : 20; if (neu) extra = `${s.name} 정복!`; } else { slain[k]?.add(foe.i); if (slain[k]?.size >= 4) slain[k] = new Set(); xp = 15; pt = m.mon <= 10 ? 15 : 3; } earn(xp, pt); }
  Sound.duck(3); Sound.play(win ? 'win' : 'lose', .6); await wait(win ? 1300 : 600); if (!box.isConnected) return;
  view(`<div class="pad"><div class="center">${heroPic(win ? 'smile' : 'sad')}<h2>${win ? `${MNAME[foe.id]} 물리치기 성공!` : '아깝다, 다시 해 보자!'}</h2>${extra ? `<p>${extra}</p>` : ''}${win ? `<div class="loot"><span>경험치 +${xp}</span><span>${Art.coin} +${pt}</span></div>` : '<p>하트는 다시 가득 차요.</p>'}${missList([...missed])}<div class="row"><button class="plain" id="a">들판으로</button>${win ? '' : '<button class="big" id="b">다시 대결</button>'}</div></div></div>`);
  if (win) $('#a').className = 'big'; on('#a', () => stage(k)); on('#b', () => battle(k, foe)); cheer(); }

/* 한자 달리기: 60초 동안 훈음에 맞는 한자 문으로 달립니다 */
async function run() { const pool = ALL.filter(known); if (pool.length < 6) { home(); return toast('한자를 6글자 배우면 달리기를 할 수 있어!'); } if (!await need(pool)) return; Sound.music('battle');
  view(`<div class="field race" id="f"><canvas></canvas></div><div class="over"><button class="plain" id="back">마을로</button><div class="sp"></div><div class="purse"><b id="sc">0</b>점</div><div class="purse"><b id="tm">60</b>초</div></div><div class="ask-top" id="q"></div>`, '');
  const box = $('#f'), cv = box.firstChild, cx = cv.getContext('2d'), P = {}, path = c => P[c] || (P[c] = new Path2D(STROKES[c].s.join(' '))); let w, h, u, bg; const N = 15, dirt = new Set(); for (let x = 3; x < 12; x++) for (let y = -1; y < 17; y++) dirt.add(x + ',' + y); bg = ground(N, 16, LAND[0], dirt, seeded(9));
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); w = cv.width = box.clientWidth * r; h = cv.height = box.clientHeight * r; u = Math.max(w / (N * 16), Math.min(w / (9 * 16), h / 300)); }; size();
  let lane = 1, hx = 1, score = 0, combo = 0, left = 60, off = 0, dead = false, t = 0, fx = null, slow = 0, gate; const miss = new Set();
  const next = () => { const c = mix(due().filter(known).concat(mix(pool).slice(0, 6)))[0], o = [c]; for (const x of mix(pool)) if (o.length < 3 && !o.includes(x) && HANJA[x].hun !== HANJA[c].hun) o.push(x); gate = { c, o: mix(o), y: -.12 }; $('#q').textContent = HANJA[c].hun; };
  const steer = l => { if (l !== lane) { lane = Math.max(0, Math.min(2, l)); Sound.play('tick', .3); } };
  box.onpointerdown = e => { const r = box.getBoundingClientRect(), lx = ((e.clientX - r.left) / r.width * w - (w - N * 16 * u) / 2) / u / 16; steer(lx < 6 ? 0 : lx < 9 ? 1 : 2); };
  const key = e => { if (e.key === 'ArrowLeft') steer(lane - 1); if (e.key === 'ArrowRight') steer(lane + 1); }; addEventListener('keydown', key); live.push({ stop() { dead = true; removeEventListener('keydown', key); } }); onSize = size; on('#back', home); next();
  const end = () => { dead = true; const g = S.g, best = score > (g.best || 0), one = !today().run; today().run++; g.runs++; if (best) g.best = score; const pt = best || one ? Math.min(40, score * 2) : Math.min(10, Math.floor(score / 3)); earn(score, pt); Sound.duck(3); Sound.play('win', .6);
    view(`<div class="pad"><div class="center">${heroPic()}<h2>${score}점!</h2><p>${best && score ? '최고 기록이에요!' : `최고 기록은 ${g.best || 0}점이에요.`}</p><div class="loot"><span>경험치 +${score}</span><span>${Art.coin} +${pt}</span></div>${missList([...miss].slice(0, 8))}<div class="row"><button class="plain" id="a">마을로</button><button class="big" id="b">한 번 더</button></div></div></div>`); on('#a', home); on('#b', run); cheer(); };
  let last = performance.now(); const loop = now => { if (dead) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!document.querySelector('.pop')) { t += dt; left -= dt; } $('#tm').textContent = Math.max(0, Math.ceil(left)); if (left <= 0) return end(); slow = Math.max(0, slow - dt); const v = (slow ? .1 : Math.min(.5, .27 + score * .008)) * dt; gate.y += v; off = (off + v * h / u) % 256; hx += (lane - hx) * Math.min(1, dt * 18);
    const heroY = .8; if (gate.y > heroY - .06) { const ok = gate.o[lane] === gate.c, x = lane; if (ok) { score++; combo++; Sound.play('ok', .6); mark(gate.c, true); fx = { x, i: 0, k: 'spark' }; } else { combo = 0; slow = 1; miss.add(gate.c); Sound.play('no', .7); toast(`${HANJA[gate.c].hun} 자리는 ${gate.o.indexOf(gate.c) + 1}번째 문이었어`); fx = { x, i: 0, k: 'smoke' }; } $('#sc').textContent = score; next(); }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; const x0 = (w - N * 16 * u) / 2, lx = l => x0 + (4.5 + l * 3) * 16 * u; for (let y = off - 256; y < h / u; y += 256) cx.drawImage(bg, x0, Math.floor(y * u), N * 16 * u, 256 * u + 1);
    const s = Math.min(2.6 * 16 * u, h * .15), gy = gate.y * h; gate.o.forEach((c, l) => { const X = lx(l) - s / 2, Y = gy - s / 2; cx.fillStyle = '#7a3f1d'; cx.fillRect(X - u * 2, Y - u * 2, s + u * 4, s + u * 4); cx.fillStyle = l === lane ? '#ffe9a8' : '#fffdf6'; cx.fillRect(X, Y, s, s); cx.save(); cx.translate(X, Y); cx.scale(s / 1024, -s / 1024); cx.translate(0, -900); cx.fillStyle = '#1f1a17'; cx.fill(path(c)); cx.restore(); });
    const k = u * 1.7, X = lx(hx), Y = heroY * h; cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(X, Y + 16 * k, 6 * k, 2.5 * k, 0, 0, 7); cx.fill(); drawDoll(cx, S.g.wear, 1, slow ? 0 : Math.floor(t * 10) % 4, X - 8 * k, Y - 5 * k, k); if (S.g.wear.pet) drawPet(cx, S.g.wear.pet, t, X + 10 * k, Y + 5 * k, u);
    if (fx) { const [n, d] = FX[fx.k], a = ATLAS['f_' + fx.k], fw = Math.floor(a[2] / n), f = Math.floor(fx.i / d); if (f >= n) fx = null; else { spr(cx, 'f_' + fx.k, f * fw, 0, fw, a[3], lx(fx.x) - fw * u, heroY * h - a[3] * u, u * 2); fx.i += dt; } }
    requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

/* 꾸미기 상점 */
function shop(tab = 'hat') { if (typeof tab !== 'string') tab = 'hat'; Sound.music('village'); const g = S.g, own = (t, id) => !id || g.own[t + ':' + id]; let tryOn = { ...g.wear }, pick = g.wear[tab] || '';
  view(`<div class="pad"><div class="stage"><div class="bar"><button class="plain" id="back">마을로</button><h2>꾸미기 상점</h2><div class="sp"></div><div class="purse">${Art.coin}<b></b></div></div><div class="tabs" role="tablist">${Object.entries(SHOP).map(([id, [n]]) => `<button role="tab" data-t="${id}">${n}</button>`).join('')}</div><div class="store"><div class="mirror"><canvas class="px" width="60" height="40"></canvas><p id="nm"></p><button class="big" id="buy"></button></div><div class="shelf"></div></div></div></div>`);
  const cx = $('.mirror canvas').getContext('2d'), t0 = performance.now(); let dead = false; live.push({ stop() { dead = true; } });
  const loop = n => { if (dead) return; const t = (n - t0) / 1000; cx.imageSmoothingEnabled = false; cx.clearRect(0, 0, 60, 40); const d = [0, 3, 1, 2][Math.floor(t / 1.6) % 4]; spr(cx, 'shadow', 0, 0, 12, 7, 16, 32); drawDoll(cx, tryOn, d, Math.floor(t * 6) % 4, 14, 14); if (tryOn.pet) drawPet(cx, tryOn.pet, t * .6, 34, 21); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  const draw = () => { const items = SHOP[tab][1], it = items.find(i => i[0] === pick) || items[0]; $('.purse b').textContent = g.pt; app.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab)); $('#nm').textContent = it[1]; const b = $('#buy'), has = own(tab, it[0]), wearing = (g.wear[tab] || '') === it[0]; b.disabled = has ? wearing : g.pt < it[2]; b.innerHTML = has ? wearing ? (it[0] ? '쓰는 중' : '지금 모습') : it[0] ? '이걸로 바꾸기' : '벗기' : g.pt < it[2] ? `${it[2] - g.pt}포인트 더 모으기` : `${it[2]}포인트로 사기`;
    b.onclick = () => { if (!has) { g.pt -= it[2]; g.own[tab + ':' + it[0]] = 1; Sound.play('coin'); } else Sound.play('tick'); g.wear = { ...g.wear, [tab]: it[0] }; if (!['suit', 'pet'].includes(tab) && it[0]) g.wear.suit = ''; tryOn = { ...g.wear }; save(); draw(); cheer(); };
    $('.shelf').innerHTML = items.map(([id, n, p]) => { const w = { ...g.wear, suit: '', [tab]: id }; return `<button class="ware ${id === it[0] ? 'here' : ''}" data-id="${id}" aria-pressed="${id === it[0]}">${tab === 'pet' ? `<canvas class="px pet" width="22" height="22" data-p="${id}"></canvas>` : `<canvas class="px doll" width="16" height="22" data-d="0" data-r="0" data-w='${JSON.stringify(w)}'></canvas>`}<span>${n}</span><small>${own(tab, id) ? (g.wear[tab] || '') === id ? '쓰는 중' : '내 것' : `${Art.coin} ${p}`}</small></button>`; }).join('');
    paintDolls($('.shelf')); app.querySelectorAll('.pet').forEach(e => { const c = e.getContext('2d'); c.imageSmoothingEnabled = false; const a = ATLAS['p_' + e.dataset.p]; if (a) drawPet(c, e.dataset.p, 0, (22 - a[2] / 2) / 2, 22 - a[3] - 2); });
    app.querySelectorAll('.ware').forEach(b => b.onclick = () => { pick = b.dataset.id; tryOn = { ...g.wear, [tab]: pick }; if (!['suit', 'pet'].includes(tab)) tryOn.suit = ''; Sound.play('tick'); const y = $('.shelf').scrollTop; draw(); $('.shelf').scrollTop = y; }); };
  app.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; pick = g.wear[tab] || ''; tryOn = { ...g.wear }; draw(); $('.shelf').scrollTop = 0; }); on('#back', home); draw(); }

/* 수첩: 미션, 출석, 칭호, 오답노트 */
function book() { const g = S.g, m = today(), v = level(g.xp), hard = ALL.filter(c => S.c[c]?.x > 0 && S.c[c].b < 2).sort((a, b) => S.c[b].x - S.c[a].x);
  view(`<div class="pad"><div class="par book"><div class="bar"><button class="plain" id="back">마을로</button><h2>모험 수첩</h2><div class="sp"></div><div class="purse">${Art.coin}<b>${g.pt}</b></div></div>
    <h3>오늘의 미션</h3><div class="quests">${MISSION.map(([id, n, max, p]) => { const ok = m[id] >= max; return `<div><b>${n}</b><div class="meter"><div style="width:${Math.min(1, m[id] / max) * 100}%"></div></div><span>${Math.min(max, m[id])} / ${max}</span><button class="${ok && !m.got[id] ? 'big' : 'plain'}" data-m="${id}" ${ok && !m.got[id] ? '' : 'disabled'}>${m.got[id] ? '받았어요' : `${p}포인트`}</button></div>`; }).join('')}</div><p>${m.got.all ? '오늘 미션을 모두 끝냈어요!' : '세 가지를 모두 받으면 50포인트를 더 받아요.'}</p>
    <h3>출석 도장</h3>${stampRow()}<p>그날 처음 공부하면 도장을 찍어 줘요. 일곱 번째 칸은 100포인트!</p>
    <h3>오답노트</h3><p>${hard.length ? `자꾸 헷갈리는 글자가 ${hard.length}개 있어요.` : '헷갈리는 글자가 없어요. 멋져요!'}</p>${hard.length ? '<button class="big" id="hard">오답노트 풀기</button>' : ''}
    <h3>칭호</h3><div class="titles">${TITLE.map(([id, n, d]) => `<button data-id="${id}" class="${g.titles[id] ? 'on' : ''} ${g.title === id ? 'here' : ''}" ${g.titles[id] ? '' : 'disabled'}><b>${n}</b><small>${d}</small></button>`).join('')}</div>
    <h3>내 기록</h3><p>레벨 ${v.l}, 다음 레벨까지 경험치 ${v.n - v.at}<br>배운 한자 ${ALL.filter(known).length}글자, 물리친 몬스터 ${g.kills}마리, 달리기 최고 ${g.best || 0}점</p></div></div>`);
  on('#back', home); on('#hard', () => review(hard.slice(0, 12), '오답노트'));
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const id = b.dataset.m; m.got[id] = 1; let p = MISSION.find(x => x[0] === id)[3]; if (MISSION.every(x => m.got[x[0]])) { m.got.all = 1; p += 50; } earn(10, p); Sound.play('coin'); book(); toast(`${p}포인트를 받았어!`); });
  app.querySelectorAll('.titles button').forEach(b => b.onclick = () => { g.title = g.title === b.dataset.id ? '' : b.dataset.id; save(); const y = $('.par').scrollTop; book(); $('.par').scrollTop = y; }); }

let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => onSize && onSize(), 120); });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
atlas.decode().catch(() => {}).then(home);
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {});
