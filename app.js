const KEY = 'hanja-peak-1', app = document.getElementById('app'), ALL = STAGES.flatMap(s => [...s.chars]);
const day = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
const fresh = () => ({ c: {}, won: {}, days: {}, exam: {}, voice: true, sound: true, bgm: true, grade: '5급' });
let S = fresh();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
/* 봉우리 구성이 바뀌어도 정복 표시를 잇습니다: 속한 글자가 모두 예전에 정복한 봉우리에 있었으면 정복입니다 */
const beat = new Set(Object.keys(S.won).join('')); for (const s of STAGES) if ([...s.chars].every(c => beat.has(c))) S.won[s.chars] = 1;
/* 틀린 글자 모음. w는 앞으로 몇 번 더 맞히면 졸업하는지입니다. 새 글자를 배우는 사이, 놀이, 전투, 상자에 먼저 나옵니다 */
const AGAIN = 3; if (!S.w) { S.w = {}; for (const c in S.c) if (S.c[c].x > 0 && S.c[c].b < 2) S.w[c] = AGAIN; }
const wrongs = () => mix(Object.keys(S.w || {}).filter(known));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = s => app.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
/* 획 데이터는 급수별 파일이라 필요할 때 불러옵니다 */
const GI = Object.fromEntries(STAGES.flatMap(s => [...s.chars].map(c => [c, GRADES.findIndex(g => g.id === s.grade)]))), loads = {};
const load = i => loads[i] || (loads[i] = new Promise((ok, no) => { const e = document.createElement('script'); e.src = `strokes-${i}.js`; e.onload = ok; e.onerror = () => { delete loads[i]; e.remove(); no(); }; document.head.append(e); }));
async function need(chars) { const L = [...new Set([...chars].map(c => GI[c]))].filter(i => !STAGES.some(s => GI[s.chars[0]] === i && STROKES[s.chars[0]])); if (!L.length) return true;
  try { await Promise.all(L.map(load)); return true; } catch { view(`<div class="pad"><div class="center">${heroPic('sad')}<h2>글자를 불러오지 못했어요</h2><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="big" id="b">마을로</button></div></div>`); on('#b', home); return false; } }
const upto = i => ALL.filter(c => GI[c] <= i);
const known = c => !!S.c[c], stars = c => S.c[c]?.s || 0;

/* 복습 간격(일): 맞히면 다음 칸, 틀리면 처음으로 */
const GAP = [1, 1, 3, 7, 16, 35];
function mark(c, right, star) { const r = S.c[c] || (S.c[c] = { s: 0, b: 0, d: 0, x: 0 });
  if (right) { delete r.p; reward(r.d <= day()); if (r.d <= day()) { r.b = Math.min(5, r.b + 1); r.d = day() + GAP[r.b]; } } else { r.b = 0; r.x++; r.d = day() + 1; }
  S.w = S.w || {}; if (!right) S.w[c] = AGAIN; else if (S.w[c] && !--S.w[c]) delete S.w[c];
  if (star) r.s = Math.max(r.s, star); S.days[day()] = (S.days[day()] || 0) + 1; if (right) today().right++; save(); }
const due = () => ALL.filter(c => known(c) && S.c[c].d <= day()).sort((a, b) => S.c[a].d - S.c[b].d);

/* 말소리는 기기에 들어 있는 한국어 음성을 씁니다 */
const sfx = { tick: () => Sound.play('tick', .5), ok: () => Sound.play('ok', .8), no: () => Sound.play('no', .8), win: () => { Sound.duck(2.5); Sound.play('win', .6); } };
function speak(t) { if (!S.voice || !window.speechSynthesis) return; try { Sound.duck(1.6); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = .85;
  const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith('ko')); if (v) u.voice = v; speechSynthesis.speak(u); } catch {} }

let board, onSize = null, live = [];
function view(html, cls = 'sheet') { if (board) { board.stop(); board = null; } live.forEach(x => x.stop()); live = []; onSize = null; app.className = cls; app.innerHTML = html; app.scrollTop = 0; paintDolls(app); }
const on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
const starRow = n => `<div class="stars" aria-label="별 ${n}개">${[1, 2, 3].map(i => Art.star(i <= n)).join('')}</div>`;
const nowTag = c => HANJA[c].now ? `<div class="now">${HANJA[c].now.includes('읽어요') ? '' : '요즘 말로 '}${HANJA[c].now}</div>` : '';
const wordRow = c => { const h = HANJA[c]; return `<div class="word"><b>${h.word}</b><i lang="ko">${h.hanja}</i><br>${h.mean}</div>`; };

let page = -1;
function map() { Sound.music('village');
  let g = GRADES.find(x => x.id === S.grade && x.ready) || GRADES.find(x => x.ready), gi = GRADES.indexOf(g);
  const own = STAGES.map((s, k) => ({ ...s, k })).filter(s => s.grade === g.id), open = s => [...s.chars].some(c => !known(c)), pages = Math.ceil(own.length / 5);
  const nk = own.findIndex(open); if (page < 0 || page >= pages) page = Math.floor(Math.max(0, nk) / 5);
  const list = own.slice(page * 5, page * 5 + 5), D = due(), got = upto(gi).filter(known).length, all = upto(gi).length;
  view(`<svg id="scene" aria-hidden="true"></svg><div class="pad"><div class="top"><button class="plain" id="town">마을로</button><h1>모험 지도</h1><button class="plain" id="grade">${g.id} <small>급수 바꾸기</small></button><div class="sp"></div><button class="plain" id="exam">모의시험</button></div></div><div id="spots"></div>
    <div class="dock">${heroPic()}<div class="say" id="say"></div>${pages > 1 ? `<div class="pager"><button class="plain" id="pp" aria-label="이전 산" ${page ? '' : 'disabled'}>${Art.arrow(1)}</button><span>${page + 1} / ${pages}</span><button class="plain" id="pn" aria-label="다음 산" ${page < pages - 1 ? '' : 'disabled'}>${Art.arrow()}</button></div>` : ''}<button class="big" id="rev"></button></div>`, '');
  const draw = () => { const w = app.clientWidth, h = app.clientHeight, sc = Art.scene(w, h, list.map(s => [...s.chars].filter(known).length / s.chars.length));
    $('#scene').setAttribute('viewBox', `0 0 ${w} ${h}`); $('#scene').innerHTML = sc.svg;
    $('#spots').innerHTML = list.map((s, i) => `<button class="peak ${s.k === own[nk]?.k ? 'next' : ''}" data-i="${s.k}" style="left:${sc.spots[i][0]}px;top:${sc.spots[i][1]}px"><b>${s.name}</b><small>${S.won[s.chars] ? '정복!' : `${[...s.chars].filter(known).length} / ${s.chars.length}`}</small></button>`).join('');
    app.querySelectorAll('.peak').forEach(b => b.onclick = () => enter(+b.dataset.i)); };
  draw(); onSize = draw;
  $('#say').textContent = D.length ? `잊기 전에 ${Math.min(12, D.length)}글자만 다시 보자!` : !got ? '노란 이름표 봉우리부터 색칠해 볼까?' : got === all ? `${g.id}까지 다 만났어! 모의시험도 해 봐.` : `${g.id}까지 ${all}글자 중에 ${got}글자를 만났어!`;
  const r = $('#rev'); r.textContent = D.length ? `오늘의 복습 ${Math.min(12, D.length)}` : nk < 0 ? nextStage() ? '앞 급수 글자 배우기' : '모의시험 보기' : '이어서 배우기';
  r.onclick = () => D.length ? review(D.slice(0, 12)) : nk < 0 ? nextStage() ? enter(nextStage().k) : examIntro() : learn(own[nk].k, [...own[nk].chars].find(c => !known(c)));
  on('#pp', () => { page--; map(); }); on('#pn', () => { page++; map(); }); on('#grade', pick); on('#exam', examIntro); on('#town', home);
}
function pick() { view(`<div class="pad"><div class="stage"><div class="bar"><button class="plain" id="back">지도로</button><h2>급수 고르기</h2></div><div class="cards grades">${GRADES.map((g, i) => { const mine = ALL.filter(c => GI[c] === i); return `<button class="card ${g.id === S.grade ? 'here' : ''}" data-i="${i}" ${g.ready ? '' : 'disabled'}><b>${g.id}</b><span>${g.ready ? `새 글자 ${g.fresh}자` : '준비 중'}</span>${g.ready ? `<div class="meter"><div style="width:${mine.filter(known).length / mine.length * 100}%"></div></div>` : ''}</button>`; }).join('')}</div></div></div>`);
  on('#back', map); app.querySelectorAll('.card').forEach(b => b.onclick = () => { S.grade = GRADES[b.dataset.i].id; page = -1; save(); map(); }); }

async function cards(k) { if (!await need(STAGES[k].chars)) return; const s = STAGES[k], cs = [...s.chars], n = cs.filter(known).length, first = cs.find(c => !known(c));
  view(`<div class="pad"><div class="stage"><div class="bar"><button class="plain" id="back">들판으로</button><h2>${s.name}</h2></div><div class="cards">${cs.map(c => `<button class="card" data-c="${c}">${Art.glyph(c, known(c) ? '#1f1a17' : '#b5a785')}<span>${HANJA[c].hun}</span>${starRow(stars(c))}</button>`).join('')}</div>
    <div class="row"><button class="${first ? 'big' : 'plain'}" id="go">${first ? (n ? '이어서 배우기' : '배우기') : '처음부터 다시'}</button></div></div></div>`);
  on('#back', () => stage(k)); on('#go', () => learn(k, first || cs[0]));
  app.querySelectorAll('.card').forEach(b => b.onclick = () => learn(k, b.dataset.c)); }

const WRONG = { order: i => `다른 획이 먼저예요. ${i}번째 획부터 써 봐요.`, reverse: () => '방향이 반대예요. 반대쪽에서 시작해요.', no: i => `${i}번째 획을 다시 써 봐요.`, twin: o => `‘${HANJA[o].hun}’ 글자처럼 보여요. 획의 길이와 튀어나온 곳을 살펴봐요.` };
async function learn(k, c) { if (!await need(STAGES[k].chars)) return; const cs = [...STAGES[k].chars], h = HANJA[c], at = cs.indexOf(c), N = { watch: 0, trace: 1, solo: 2 };
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">${STAGES[k].name}</button><div class="sp"></div><span>${at + 1} / ${cs.length}</span></div><div class="work"><div class="info"><div class="hun">${h.hun}</div>${nowTag(c)}${wordRow(c)}<div class="steps"><span>보기</span><span>따라 쓰기</span><span>혼자 쓰기</span></div><p class="tip" role="status"></p><div class="row" style="padding:0;justify-content:inherit"><button class="plain" id="say">소리 듣기</button><button class="plain" id="hint">힌트</button><button class="big" id="next" hidden>다음 글자</button></div></div><div class="board"></div></div></div></div>`);
  const tip = (t, m = '') => { $('.tip').textContent = t; $('.tip').className = 'tip ' + m; };
  const go = m => { app.querySelectorAll('.steps span').forEach((e, i) => e.className = i === N[m] ? 'on' : ''); $('#hint').textContent = m === 'watch' ? '바로 쓰기' : '힌트';
    tip(m === 'watch' ? `모두 ${h.n}획이에요. 순서를 잘 보세요.` : m === 'trace' ? '빨간 점에서 시작해서 따라 써요.' : '이제 안 보고 혼자 써 봐요!'); b.start(m); };
  let ended = false;
  const b = board = new Board($('.board'), c, {
    stroke: () => sfx.tick(), wrong: (r, i) => { sfx.no(); tip(WRONG[r](i), 'bad'); },
    done: async (miss, m) => { if (m === 'watch') { await wait(500); if (board === b && b.mode === 'watch') go('trace'); return; }
      sfx.ok(); if (m === 'trace') { tip('잘 따라 썼어요!', 'good'); await wait(900); if (board === b) known(c) ? go('solo') : finish(1); return; }
      const hints = b.hints || 0; finish(miss + hints * 2 === 0 ? 3 : miss + hints * 2 <= 3 ? 2 : 1); } });
  const finish = s => { ended = true; const first = !known(c); mark(c, s > 1 || first, s); if (first) { streak++; if (S.no) delete S.no[c]; } today().write++; const pt = first ? 10 : 2; earn(first ? 20 : 5, pt); sfx.win(); speak(h.hun);
      tip(['', first ? '새 한자를 배웠어요! 혼자 써 보면 별이 늘어요.' : '다 썼어요! 한 번 더 쓰면 별이 늘어요.', '참 잘했어요! 별 두 개!', '완벽해요! 별 세 개!'][s], 'good'); $('.tip').insertAdjacentHTML('beforeend', `<div class="got">${starRow(s)}<span>${Art.coin} +${pt}</span></div>`);
      $('#hint').textContent = first ? '혼자 써 보기' : '다시 쓰기'; $('#next').hidden = false; $('#next').textContent = streak >= 2 ? '깜짝 놀이!' : cs.every(known) ? '들판으로' : '다음 글자'; };
  on('#back', () => stage(k)); on('#say', () => speak(`${h.hun}. ${h.word}`));
  on('#hint', () => { if (ended) { ended = false; $('#next').hidden = true; b.hints = 0; return go('solo'); } if (b.mode === 'watch') return go('trace'); if (b.mode === 'solo') b.hints = (b.hints || 0) + 1; b.hint(); });
  on('#next', async () => { if (streak >= 2) return surprise(k); if (streak && !await again(k)) return; const nx = cs.slice(at + 1).concat(cs).find(x => !known(x)); nx ? learn(k, nx) : stage(k); });
  app.querySelectorAll('.steps span').forEach((e, i) => e.onclick = () => { if (!known(c) && i === 2) return; ended = false; $('#next').hidden = true; b.hints = 0; go(['watch', 'trace', 'solo'][i]); });
  speak(h.hun); go(known(c) ? 'solo' : 'watch'); }

/* 시험에는 앞 급수 글자도 나옵니다. 이미 아는 글자는 여기서 확인하고, 모르는 글자는 모험에서 배웁니다 */
const lower = () => { const gi = GRADES.findIndex(g => g.id === S.grade), ck = S.ck || {}; return gi > 0 ? upto(gi - 1).filter(c => !known(c) && !ck[c]) : []; };
function nextStage() { const gi = GRADES.findIndex(g => g.id === S.grade), open = STAGES.map((s, k) => ({ ...s, k })).filter(s => GI[[...s.chars][0]] <= gi && [...s.chars].some(c => !known(c))); return (lower().length ? open.find(s => s.grade === S.grade) : null) || open[0]; }
/* 합격한 급수의 글자를 한꺼번에 아는 글자로 넘깁니다. 정말 기억하는지는 4주에 나누어 복습에서 확인합니다. p는 아직 확인 전이라는 표시입니다 */
function passAll() { const L = mix(lower()); L.forEach((c, i) => { S.c[c] = { s: 1, b: 3, d: day() + 1 + Math.floor(i * 28 / L.length), x: 0, p: 1 }; }); save(); return L.length; }
async function askLower() { const n = lower().length; if (!n) return; const a = await ask(`<h2>${S.grade} 시험에는 앞 급수 글자도 나와요</h2><p>앞 급수에 합격했다면 ${n}글자를 한 번에 넘길 수 있어요. 넘긴 글자는 앞으로 4주 동안 하루 몇 글자씩 복습에 섞여 나와요.</p>`, ['합격했어요, 모두 넘기기', '20글자씩 확인하기', '나중에']);
  if (a === 0) { const k = passAll(); home(); toast(`${k}글자를 아는 글자로 넘겼어요!`); } else if (a === 1) check(); }
async function check() { const all = lower(), list = all.slice(0, 20), pool = upto(GI[all[0]] + 1); if (!await need(pool)) return; let yes = 0, n = 0; Sound.music('village'); S.ck = S.ck || {};
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">그만하기</button><h2>앞 급수 글자 확인</h2><div class="sp"></div><span id="n"></span></div><div class="quiz solo"><div class="ask"></div></div></div></div>`); on('#back', home); const box = $('.ask');
  for (const c of list) { $('#n').textContent = `${++n} / ${list.length}`; const q = question(c, 'hun', pool); box.innerHTML = askHtml(q) + '<button class="plain" id="dk">아직 몰라요</button>'; const ok = await new Promise(r => { $('#dk').onclick = () => r(false); box.querySelectorAll('.opts button').forEach((b, i) => b.onclick = () => { box.querySelectorAll('.opts button').forEach((x, j) => { if (q.o[j].ok) x.className = 'ok'; }); if (!q.o[i].ok) b.className = 'no'; r(q.o[i].ok); }); }); if (!box.isConnected) return;
    S.ck[c] = 1; if (ok) { yes++; S.c[c] = { s: 1, b: 2, d: day() + 1 + n % 5, x: 0 }; earn(3, 1); sfx.ok(); } else sfx.no(); save(); await wait(ok ? 450 : 1300); if (!box.isConnected) return; }
  const left = lower().length; sfx.win(); view(`<div class="pad"><div class="center">${heroPic()}<h2>${list.length}글자 가운데 ${yes}글자를 알아요!</h2><p>${yes < list.length ? '모르는 글자는 모험에서 차례로 배워요.' : '모두 알고 있네요!'}<br>아는 글자도 잊지 않게 며칠 뒤에 다시 나와요.</p><div class="row"><button class="plain" id="a">마을로</button>${left ? `<button class="big" id="b">남은 ${left}글자 확인하기</button>` : ''}</div></div></div>`); on('#a', home); on('#b', check); }

/* 새 글자를 하나 배울 때마다 예전에 틀린 글자를 둘까지 다시 묻습니다. 끝까지 하면 true */
let asked = [];
async function again(k) { const L = wrongs().sort((a, b) => asked.indexOf(a) - asked.indexOf(b)).slice(0, 2); if (!L.length) return true; if (!await need([...L, ...STAGES[k].chars])) return false; asked = asked.filter(c => !L.includes(c)).concat(L);
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">들판으로</button><h2>다시 만난 글자</h2><div class="sp"></div><span id="n"></span></div><div class="quiz solo"><div class="ask"></div></div></div></div>`); on('#back', () => stage(k)); const box = $('.ask'), pool = L.concat([...STAGES[k].chars]); let i = 0;
  for (const c of L) { $('#n').textContent = `${++i} / ${L.length}`; const ok = await choose(box, question(c, mix(['hun', 'char', 'read'])[0], pool)); if (!box.isConnected) return false; mark(c, ok); toast(!ok ? `‘${HANJA[c].hun}’, 조금 뒤에 다시 만나자!` : S.w[c] ? `정답! ${S.w[c]}번 더 맞히면 졸업이야.` : `‘${HANJA[c].hun}’ 졸업! 이제 완전히 내 글자야.`); }
  return true; }

/* 문제 만들기. type: hun(한자 보고 훈음), char(훈음 보고 한자), read(낱말 읽기), mean(낱말 뜻) */
function question(c, type, pool) { const h = HANJA[c], uniq = (f, not) => { const seen = new Set([not]), out = []; for (const x of mix(pool).concat(mix(upto(Math.max(3, GI[c]))))) { const v = f(x); if (!seen.has(v) && x !== c) { seen.add(v); out.push(x); if (out.length === 3) break; } } return out; };
  const word = `<div class="word-q" lang="ko">${h.hanja}</div>`;
  if (type === 'hun') return { c, p: '이 한자의 뜻과 음은?', q: Art.glyph(c), o: mix([c, ...uniq(x => HANJA[x].hun, h.hun)]).map(x => ({ ok: x === c, t: HANJA[x].hun })), a: h.hun };
  if (type === 'char') return { c, p: '알맞은 한자를 골라요', q: h.hun, o: mix([c, ...uniq(x => STROKES[x] ? HANJA[x].hun : h.hun, h.hun)]).map(x => ({ ok: x === c, t: Art.glyph(x) })), a: h.hun };
  if (type === 'read') { const L = h.word.length, near = pool.concat(upto(Math.max(3, GI[c]))).filter(x => HANJA[x].word.length === L); const seen = new Set([h.word]), out = []; for (const x of mix(near)) { const w = HANJA[x].word; if (!seen.has(w)) { seen.add(w); out.push(w); if (out.length === 3) break; } }
    return { c, p: '어떻게 읽을까요?', q: word, o: mix([h.word, ...out]).map(t => ({ ok: t === h.word, t })), a: `${h.word} (${h.hanja})` }; }
  return { c, p: '무슨 뜻일까요?', q: `${h.word}${word}`, o: mix([c, ...uniq(x => HANJA[x].mean, h.mean)]).map(x => ({ ok: x === c, t: `<span style="font-size:.72em">${HANJA[x].mean}</span>` })), a: `${h.word}: ${h.mean}` }; }

const askHtml = q => `<p>${q.p}</p><div class="q">${q.q}</div><div class="opts">${q.o.map((o, i) => `<button data-i="${i}">${o.t}</button>`).join('')}</div>`;
function choose(box, q) { box.innerHTML = askHtml(q); return new Promise(r => box.querySelectorAll('.opts button').forEach(b => b.onclick = async () => { const o = q.o[b.dataset.i]; box.querySelectorAll('.opts button').forEach((x, i) => { x.onclick = null; if (q.o[i].ok) x.className = 'ok'; }); if (!o.ok) b.className = 'no'; o.ok ? sfx.ok() : sfx.no(); await wait(o.ok ? 700 : 2000); r(o.ok); })); }
function write(box, c) { box.innerHTML = `<p><span style="font-size:1.6em">${HANJA[c].hun}</span> 써 봐요<br>‘${HANJA[c].word}’에 들어가는 글자예요</p><div class="board free"></div><p class="tip" role="status" style="min-height:30px"></p>`;
  return new Promise(r => { const b = board = new Board(box.querySelector('.board'), c, { stroke: () => sfx.tick(), wrong: (w, i) => { sfx.no(); box.querySelector('.tip').textContent = WRONG[w](i); }, done: async m => { sfx.ok(); await wait(700); r(m < 3); } }); b.start('solo'); }); }

const missList = l => l.length ? `<p>한 번 더 볼 글자</p><div class="miss">${l.map(c => `<div>${Art.glyph(c)}${HANJA[c].hun}</div>`).join('')}</div>` : '';

async function review(list, title = '오늘의 복습') { if (!await need(ALL.filter(known))) return; const miss = []; let i = 0;
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">그만하기</button><h2>${title}</h2><div class="sp"></div><span id="n"></span></div><div class="quiz solo"><div class="ask"></div></div></div></div>`); on('#back', home); const box = $('.ask');
  for (const c of list) { $('#n').textContent = `${++i} / ${list.length}`; const ok = i % 2 ? await write(box, c) : await choose(box, question(c, mix(['hun', 'char', 'read'])[0], ALL.filter(known))); if (!box.isConnected) return; if (board) { board.stop(); board = null; } if (!ok) miss.push(c); mark(c, ok); }
  earn(10, 10);   sfx.win(); view(`<div class="pad"><div class="center">${heroPic()}<h2>복습 끝!</h2><p>${list.length}글자 가운데 ${list.length - miss.length}글자를 바로 기억했어요.</p>${missList(miss)}<button class="big" id="b">마을로</button></div></div>`); on('#b', home); }

function examIntro() { Sound.music(null); const g = GRADES.find(x => x.id === S.grade), pass = Math.ceil(g.q * .7); view(`<div class="pad"><div class="center">${heroPic()}<h2>${g.id} 모의시험</h2><p>${g.q}문항, 40분이에요. ${pass}문항을 맞히면 합격!</p><p style="color:var(--soft);max-width:520px">문항 수, 시간, 합격선은 대한검정회 ${g.id}과 같아요. 문제는 이 게임에서 만든 것이라 실제 시험과 달라요.</p>${S.exam[g.id] ? `<p>가장 잘한 점수 ${S.exam[g.id]}점</p>` : ''}<div class="row"><button class="plain" id="a">마을로</button><button class="big" id="b">시작</button></div>${lower().length ? `<p>앞 급수 글자 가운데 아직 확인하지 않은 글자가 ${lower().length}개 있어요.</p><button class="plain" id="ck">앞 급수 글자 정리하기</button>` : ''}</div></div>`); on('#a', home); on('#b', exam); on('#ck', askLower); }
async function exam() { const g = GRADES.find(x => x.id === S.grade), gi = GRADES.indexOf(g), all = upto(gi), N = g.q, pass = Math.ceil(N * .7); if (!await need(all)) return; const cs = mix(all.concat(all.length < N ? all : [])).slice(0, N), T = ['hun', 'char', 'read', 'mean', 'hun'], Q = cs.map((c, i) => question(c, T[i % 5], all)), A = Array(N).fill(-1); let i = 0; const end = Date.now() + 40 * 6e4;
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">그만하기</button><h2 id="n"></h2><div class="sp"></div><span id="t"></span></div><div class="quiz solo"><div><div class="ask"></div><div class="row"><button class="plain" id="p">이전</button><button class="big" id="x">다음</button></div></div></div></div></div>`);
  const box = $('.ask');
  const finish = () => { clearInterval(tm); const bad = []; let ok = 0, bonus = ''; Q.forEach((q, j) => { const r = !!q.o[A[j]]?.ok; r ? ok++ : bad.push(q.c); if (A[j] < 0) return; if (known(q.c)) mark(q.c, r); else if (!r) (S.no = S.no || {})[q.c] = 1; }); const pt = Math.round(ok / N * 100); if (ok >= pass && !(S.exam[g.id] >= 70)) { earn(150, 150); bonus = '<p>첫 합격 선물 150포인트!</p>'; } S.exam[g.id] = Math.max(S.exam[g.id] || 0, pt); save(); if (ok >= pass) sfx.win();
    view(`<div class="pad"><div class="center">${heroPic(ok >= pass ? 'smile' : 'sad')}<h2>${pt}점, ${ok >= pass ? '합격이에요!' : '조금만 더!'}</h2><p>${N}문항 가운데 ${ok}문항을 맞혔어요.</p>${bonus}${missList([...new Set(bad)])}<button class="big" id="b">마을로</button></div></div>`); on('#b', home); };
  const clock = () => { if (!box.isConnected) return clearInterval(tm); const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#t').textContent = `남은 시간 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) finish(); }; const tm = setInterval(clock, 1000);
  const show = () => { $('#n').textContent = `${i + 1}번`; box.innerHTML = askHtml(Q[i]); const bs = box.querySelectorAll('.opts button'); const paint = () => bs.forEach((b, j) => { b.style.background = j === A[i] ? 'var(--gold)' : ''; b.setAttribute('aria-pressed', j === A[i]); }); paint(); bs.forEach((b, j) => b.onclick = () => { A[i] = j; paint(); sfx.tick(); }); $('#p').disabled = !i; $('#x').textContent = i === N - 1 ? '답안 내기' : '다음'; };
  on('#back', () => { clearInterval(tm); home(); }); on('#p', () => { i--; show(); });
  on('#x', () => { if (i < N - 1) { i++; return show(); } const left = A.findIndex(a => a < 0); if (left >= 0 && !$('#x').dataset.sure) { $('#x').dataset.sure = 1; i = left; show(); $('#n').textContent = `${left + 1}번, 안 푼 문제예요`; return; } finish(); });
  show(); clock(); }

async function parents() { if (!await need(ALL.filter(c => S.c[c]?.x > 1))) return; const t = day(), W = [6, 5, 4, 3, 2, 1, 0].map(n => [S.days[t - n] || 0, '일월화수목금토'[(new Date(Date.now() - n * 864e5)).getDay()]]), M = Math.max(10, ...W.map(w => w[0])), hard = ALL.filter(c => S.c[c]?.x > 1).sort((a, b) => S.c[b].x - S.c[a].x).slice(0, 10);
  view(`<div class="pad"><div class="par"><div class="bar"><button class="plain" id="back">마을로</button><h2>부모님 화면</h2></div>
    <p>만난 글자 ${ALL.filter(known).length}자, 별 세 개 ${ALL.filter(c => stars(c) === 3).length}자${Object.entries(S.exam).map(([g, p]) => `, ${g} 모의시험 최고 ${p}점`).join('')}</p>
    <h3>지난 7일 동안 연습한 횟수</h3><div class="week">${W.map(([n, d]) => `<div>${n}<i style="height:${n / M * 90}px"></i>${d}</div>`).join('')}</div>
    ${hard.length ? `<h3>자주 틀리는 글자</h3><div class="miss" style="justify-content:flex-start">${hard.map(c => `<div>${Art.glyph(c)}${HANJA[c].hun}</div>`).join('')}</div>` : ''}
    <h3>설정</h3><label><input type="checkbox" id="v" ${S.voice ? 'checked' : ''}>훈음 읽어 주기</label><label><input type="checkbox" id="s" ${S.sound ? 'checked' : ''}>효과음</label><label><input type="checkbox" id="m" ${S.bgm ? 'checked' : ''}>배경음악</label>
    <h3>기록</h3><p>기록은 이 기기에만 저장되고 밖으로 보내지 않습니다. 홈 화면의 앱이나 사이트 데이터를 지우면 기록도 사라집니다.</p><button class="plain" id="z">기록 모두 지우기</button>
    <h3>만든 재료</h3><p>글자의 획 모양과 순서는 <a href="https://github.com/parsimonhi/animCJK">AnimCJK</a>에서 필요한 글자를 골라 형식을 바꾼 것으로, <a href="ARPHICPL.TXT">Arphic Public License</a>를 따릅니다. 획 데이터는 이 게임의 strokes 파일들에 그대로 공개되어 있습니다. 글꼴은 주아체이며 <a href="OFL.txt">SIL Open Font License</a>를 따릅니다.</p><p>마을과 들판, 캐릭터, 몬스터 그림과 음악, 효과음은 Pixel-Boy와 AAA의 <a href="https://pixel-boy.itch.io/ninja-adventure-asset-pack">Ninja Adventure Asset Pack</a>(<a href="CC0.txt">CC0</a>)에서 골랐습니다. 모자 그림과 옷 색은 이 게임에서 새로 만들었습니다.</p><p>대한검정회와 관계없이 만든 연습용 게임입니다.</p></div></div>`);
  on('#back', home); $('#v').onchange = e => { S.voice = e.target.checked; save(); }; $('#s').onchange = e => { S.sound = Sound.fx = e.target.checked; save(); }; $('#m').onchange = e => { S.bgm = Sound.bgm = e.target.checked; save(); Sound.music('village'); };
  on('#z', () => { const b = $('#z'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '정말 지울까요? 한 번 더 누르면 지워요'; return; } S = fresh(); S.w = {}; start(); save(); home(); }); }

