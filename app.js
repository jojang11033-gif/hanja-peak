{
const KEY = 'hanja-peak-1', app = document.getElementById('app'), ALL = STAGES.flatMap(s => [...s.chars]);
const day = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
const fresh = () => ({ c: {}, won: {}, days: {}, exam: {}, voice: true, sound: true, grade: '준5급' });
let S = fresh();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
/* 봉우리 구성이 바뀌어도 정복 표시를 잇습니다: 속한 글자가 모두 예전에 정복한 봉우리에 있었으면 정복입니다 */
const beat = new Set(Object.keys(S.won).join('')); for (const s of STAGES) if ([...s.chars].every(c => beat.has(c))) S.won[s.chars] = 1;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = s => app.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
/* 획 데이터는 급수별 파일이라 필요할 때 불러옵니다 */
const GI = Object.fromEntries(STAGES.flatMap(s => [...s.chars].map(c => [c, GRADES.findIndex(g => g.id === s.grade)]))), loads = {};
const load = i => loads[i] || (loads[i] = new Promise((ok, no) => { const e = document.createElement('script'); e.src = `strokes-${i}.js`; e.onload = ok; e.onerror = () => { delete loads[i]; e.remove(); no(); }; document.head.append(e); }));
async function need(chars) { const L = [...new Set([...chars].map(c => GI[c]))].filter(i => !STAGES.some(s => GI[s.chars[0]] === i && STROKES[s.chars[0]])); if (!L.length) return true;
  try { await Promise.all(L.map(load)); return true; } catch { view(`<div class="pad"><div class="center">${Art.tiger('sad')}<h2>글자를 불러오지 못했어요</h2><p>인터넷 연결을 확인하고 다시 눌러 주세요.</p><button class="big" id="b">지도로</button></div></div>`); on('#b', home); return false; } }
const upto = i => ALL.filter(c => GI[c] <= i);
const known = c => !!S.c[c], stars = c => S.c[c]?.s || 0;

/* 복습 간격(일): 맞히면 다음 칸, 틀리면 처음으로 */
const GAP = [1, 1, 3, 7, 16, 35];
function mark(c, right, star) { const r = S.c[c] || (S.c[c] = { s: 0, b: 0, d: 0, x: 0 });
  if (right) { if (r.d <= day()) r.b = Math.min(5, r.b + 1); } else { r.b = 0; r.x++; }
  r.d = day() + GAP[r.b]; if (star) r.s = Math.max(r.s, star); S.days[day()] = (S.days[day()] || 0) + 1; save(); }
const due = () => ALL.filter(c => known(c) && S.c[c].d <= day()).sort((a, b) => S.c[a].d - S.c[b].d);

/* 소리: 효과음은 직접 합성하고, 말소리는 기기에 들어 있는 한국어 음성을 씁니다 */
let ac;
function tone(notes) { if (!S.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
  notes.forEach(([f, t, l = .16]) => { const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.2, at + .01); g.gain.exponentialRampToValueAtTime(.001, at + l); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + l + .02); }); } catch {} }
const sfx = { tick: () => tone([[660, 0, .1]]), ok: () => tone([[523, 0], [784, .1]]), no: () => tone([[220, 0, .2]]), win: () => tone([[523, 0], [659, .12], [784, .24], [1047, .36, .4]]) };
function speak(t) { if (!S.voice || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = .85;
  const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith('ko')); if (v) u.voice = v; speechSynthesis.speak(u); } catch {} }

let board, onSize = null;
function view(html, cls = 'sheet') { if (board) { board.stop(); board = null; } onSize = null; app.className = cls; app.innerHTML = html; app.scrollTop = 0; }
const on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
const starRow = n => `<div class="stars" aria-label="별 ${n}개">${[1, 2, 3].map(i => Art.star(i <= n)).join('')}</div>`;
const nowTag = c => HANJA[c].now ? `<div class="now">${HANJA[c].now.includes('읽어요') ? '' : '요즘 말로 '}${HANJA[c].now}</div>` : '';
const wordRow = c => { const h = HANJA[c]; return `<div class="word"><b>${h.word}</b><i lang="ko">${h.hanja}</i><br>${h.mean}</div>`; };

let page = -1;
function home() {
  let g = GRADES.find(x => x.id === S.grade && x.ready) || GRADES.find(x => x.ready), gi = GRADES.indexOf(g);
  const own = STAGES.map((s, k) => ({ ...s, k })).filter(s => s.grade === g.id), open = s => [...s.chars].some(c => !known(c)), pages = Math.ceil(own.length / 5);
  const nk = own.findIndex(open); if (page < 0 || page >= pages) page = Math.floor(Math.max(0, nk) / 5);
  const list = own.slice(page * 5, page * 5 + 5), D = due(), got = upto(gi).filter(known).length, all = upto(gi).length;
  view(`<svg id="scene" aria-hidden="true"></svg><div class="pad"><div class="top"><h1>한자 봉우리</h1><button class="plain" id="grade">${g.id} <small>급수 바꾸기</small></button><div class="sp"></div><button class="plain" id="exam">모의시험</button><button class="plain" id="par">부모님</button></div></div><div id="spots"></div>
    <div class="dock">${Art.tiger()}<div class="say" id="say"></div>${pages > 1 ? `<div class="pager"><button class="plain" id="pp" aria-label="이전 산" ${page ? '' : 'disabled'}>${Art.arrow(1)}</button><span>${page + 1} / ${pages}</span><button class="plain" id="pn" aria-label="다음 산" ${page < pages - 1 ? '' : 'disabled'}>${Art.arrow()}</button></div>` : ''}<button class="big" id="rev"></button></div>`, '');
  const draw = () => { const w = app.clientWidth, h = app.clientHeight, sc = Art.scene(w, h, list.map(s => [...s.chars].filter(known).length / s.chars.length));
    $('#scene').setAttribute('viewBox', `0 0 ${w} ${h}`); $('#scene').innerHTML = sc.svg;
    $('#spots').innerHTML = list.map((s, i) => `<button class="peak ${s.k === own[nk]?.k ? 'next' : ''}" data-i="${s.k}" style="left:${sc.spots[i][0]}px;top:${sc.spots[i][1]}px"><b>${s.name}</b><small>${S.won[s.chars] ? '정복!' : `${[...s.chars].filter(known).length} / ${s.chars.length}`}</small></button>`).join('');
    app.querySelectorAll('.peak').forEach(b => b.onclick = () => stage(+b.dataset.i)); };
  draw(); onSize = draw;
  $('#say').textContent = D.length ? `잊기 전에 ${Math.min(12, D.length)}글자만 다시 보자!` : !got ? '노란 이름표 봉우리부터 색칠해 볼까?' : got === all ? `${g.id}까지 다 만났어! 모의시험도 해 봐.` : `${g.id}까지 ${all}글자 중에 ${got}글자를 만났어!`;
  const r = $('#rev'); r.textContent = D.length ? `오늘의 복습 ${Math.min(12, D.length)}` : nk < 0 ? '모의시험 보기' : '이어서 배우기';
  r.onclick = () => D.length ? review(D.slice(0, 12)) : nk < 0 ? examIntro() : learn(own[nk].k, [...own[nk].chars].find(c => !known(c)));
  on('#pp', () => { page--; home(); }); on('#pn', () => { page++; home(); }); on('#grade', pick); on('#exam', examIntro); on('#par', parent);
}
function pick() { view(`<div class="pad"><div class="stage"><div class="bar"><button class="plain" id="back">지도로</button><h2>급수 고르기</h2></div><div class="cards grades">${GRADES.map((g, i) => { const mine = ALL.filter(c => GI[c] === i); return `<button class="card ${g.id === S.grade ? 'here' : ''}" data-i="${i}" ${g.ready ? '' : 'disabled'}><b>${g.id}</b><span>${g.ready ? `새 글자 ${g.fresh}자` : '준비 중'}</span>${g.ready ? `<div class="meter"><div style="width:${mine.filter(known).length / mine.length * 100}%"></div></div>` : ''}</button>`; }).join('')}</div></div></div>`);
  on('#back', home); app.querySelectorAll('.card').forEach(b => b.onclick = () => { S.grade = GRADES[b.dataset.i].id; page = -1; save(); home(); }); }

async function stage(k) { if (!await need(STAGES[k].chars)) return; const s = STAGES[k], cs = [...s.chars], n = cs.filter(known).length, first = cs.find(c => !known(c));
  view(`<div class="pad"><div class="stage"><div class="bar"><button class="plain" id="back">지도로</button><h2>${s.name}</h2></div><div class="cards">${cs.map(c => `<button class="card" data-c="${c}">${Art.glyph(c, known(c) ? '#1f1a17' : '#b5a785')}<span>${HANJA[c].hun}</span>${starRow(stars(c))}</button>`).join('')}</div>
    <div class="row"><button class="${first ? 'big' : 'plain'}" id="go">${first ? (n ? '이어서 배우기' : '배우기') : '처음부터 다시'}</button><button class="${first ? 'plain' : 'big'}" id="fight" ${n < 4 ? 'disabled' : ''}>${n < 4 ? '4글자를 배우면 먹깨비 대결' : '먹깨비 대결'}</button></div></div></div>`);
  on('#back', home); on('#go', () => learn(k, first || cs[0])); on('#fight', () => battle(k));
  app.querySelectorAll('.card').forEach(b => b.onclick = () => learn(k, b.dataset.c)); }

const WRONG = { order: i => `다른 획이 먼저예요. ${i}번째 획부터 써 봐요.`, reverse: () => '방향이 반대예요. 반대쪽에서 시작해요.', no: i => `${i}번째 획을 다시 써 봐요.` };
async function learn(k, c) { if (!await need(STAGES[k].chars)) return; const cs = [...STAGES[k].chars], h = HANJA[c], at = cs.indexOf(c), N = { watch: 0, trace: 1, solo: 2 };
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">${STAGES[k].name}</button><div class="sp"></div><span>${at + 1} / ${cs.length}</span></div><div class="work"><div class="info"><div class="hun">${h.hun}</div>${nowTag(c)}${wordRow(c)}<div class="steps"><span>보기</span><span>따라 쓰기</span><span>혼자 쓰기</span></div><p class="tip" role="status"></p><div class="row" style="padding:0;justify-content:inherit"><button class="plain" id="say">소리 듣기</button><button class="plain" id="hint">힌트</button><button class="big" id="next" hidden>다음 글자</button></div></div><div class="board"></div></div></div></div>`);
  const tip = (t, m = '') => { $('.tip').textContent = t; $('.tip').className = 'tip ' + m; };
  const go = m => { app.querySelectorAll('.steps span').forEach((e, i) => e.className = i === N[m] ? 'on' : ''); $('#hint').textContent = m === 'watch' ? '바로 쓰기' : '힌트';
    tip(m === 'watch' ? `모두 ${h.n}획이에요. 순서를 잘 보세요.` : m === 'trace' ? '빨간 점에서 시작해서 따라 써요.' : '이제 안 보고 혼자 써 봐요!'); b.start(m); };
  let ended = false;
  const b = board = new Board($('.board'), c, {
    stroke: () => sfx.tick(), wrong: (r, i) => { sfx.no(); tip(WRONG[r](i), 'bad'); },
    done: async (miss, m) => { if (m === 'watch') { await wait(500); if (board === b && b.mode === 'watch') go('trace'); return; }
      sfx.ok(); if (m === 'trace') { tip('잘 따라 썼어요!', 'good'); await wait(900); if (board === b) go('solo'); return; }
      ended = true; const hints = b.hints || 0, s = miss + hints * 2 === 0 ? 3 : miss + hints * 2 <= 3 ? 2 : 1; mark(c, s > 1, s); sfx.win(); speak(h.hun);
      tip(['', '다 썼어요! 한 번 더 쓰면 별이 늘어요.', '참 잘했어요! 별 두 개!', '완벽해요! 별 세 개!'][s], 'good'); $('.tip').insertAdjacentHTML('beforeend', starRow(s));
      $('#hint').textContent = '다시 쓰기'; $('#next').hidden = false; $('#next').textContent = cs.every(known) ? '봉우리 보기' : '다음 글자'; } });
  on('#back', () => stage(k)); on('#say', () => speak(`${h.hun}. ${h.word}`));
  on('#hint', () => { if (ended) { ended = false; $('#next').hidden = true; b.hints = 0; return go('solo'); } if (b.mode === 'watch') return go('trace'); if (b.mode === 'solo') b.hints = (b.hints || 0) + 1; b.hint(); });
  on('#next', () => { const nx = cs.slice(at + 1).concat(cs).find(x => !known(x)); nx ? learn(k, nx) : stage(k); });
  speak(h.hun); go('watch'); }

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
function write(box, c) { box.innerHTML = `<p><span style="font-size:1.6em">${HANJA[c].hun}</span> 써 봐요<br>‘${HANJA[c].word}’에 들어가는 글자예요</p><div class="board" style="width:min(100%,56vh)"></div><p class="tip" role="status" style="min-height:30px"></p>`;
  return new Promise(r => { const b = board = new Board(box.querySelector('.board'), c, { stroke: () => sfx.tick(), wrong: (w, i) => { sfx.no(); box.querySelector('.tip').textContent = WRONG[w](i); }, done: async m => { sfx.ok(); await wait(700); r(m < 3); } }); b.start('solo'); }); }

async function battle(k) { if (!await need(STAGES[k].chars)) return; const cs = [...STAGES[k].chars].filter(known), T = ['hun', 'char', 'write', 'read'];
  const total = 10; let hp = total, hearts = 5, n = 0, line = mix(cs), missed = new Set();
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">그만하기</button><h2>먹깨비 대결</h2><div class="sp"></div><div class="hearts"></div></div><div class="quiz"><div class="foe"><div id="foe">${Art.goblin()}</div><div class="meter"><div></div></div><p id="line">내 먹물을 받아라!</p></div><div class="ask"></div></div></div></div>`);
  const box = $('.ask'); on('#back', () => stage(k));
  const show = () => { $('.hearts').innerHTML = [1, 2, 3, 4, 5].map(i => Art.heart(i <= hearts)).join(''); $('.hearts').setAttribute('aria-label', `남은 하트 ${hearts}개`); $('.meter div').style.width = hp / total * 100 + '%'; }; show();
  while (hp > 0 && hearts > 0) { if (!line.length) line = mix(cs); const c = line.shift(), t = T[n++ % 4]; const ok = t === 'write' ? await write(box, c) : await choose(box, question(c, t, cs)); if (!box.isConnected) return;
    if (board) { board.stop(); board = null; }
    if (ok) { hp--; mark(c, true); $('.foe').classList.remove('hit'); void $('.foe').offsetWidth; $('.foe').classList.add('hit'); $('#line').textContent = mix(['으악, 아는구나!', '이럴 수가!', '아야야!'])[0]; } else { hearts--; missed.add(c); mark(c, false); line.splice(2, 0, c); $('#line').textContent = '헤헤, 또 물어볼 거야!'; } show(); }
  const win = hp <= 0; if (win) { if ([...STAGES[k].chars].every(known)) S.won[STAGES[k].chars] = 1; save(); sfx.win(); }
  view(`<div class="pad"><div class="center">${win ? `<div style="width:min(40vw,30vh)">${Art.goblin(true)}</div><h2>먹깨비를 물리쳤어요!</h2><p>${S.won[STAGES[k].chars] ? `${STAGES[k].name} 정복!` : '남은 글자도 배우면 봉우리를 정복해요.'}</p>` : `${Art.tiger('sad')}<h2>아깝다, 다시 해 보자!</h2>`}${missList([...missed])}<div class="row"><button class="plain" id="a">봉우리로</button><button class="big" id="b">${win ? '지도로' : '다시 대결'}</button></div></div></div>`);
  on('#a', () => stage(k)); on('#b', () => win ? home() : battle(k)); }
const missList = l => l.length ? `<p>한 번 더 볼 글자</p><div class="miss">${l.map(c => `<div>${Art.glyph(c)}${HANJA[c].hun}</div>`).join('')}</div>` : '';

async function review(list) { if (!await need(ALL.filter(known))) return; const miss = []; let i = 0;
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">그만하기</button><h2>오늘의 복습</h2><div class="sp"></div><span id="n"></span></div><div class="quiz solo"><div class="ask"></div></div></div></div>`); on('#back', home); const box = $('.ask');
  for (const c of list) { $('#n').textContent = `${++i} / ${list.length}`; const ok = i % 2 ? await write(box, c) : await choose(box, question(c, mix(['hun', 'char', 'read'])[0], ALL.filter(known))); if (!box.isConnected) return; if (board) { board.stop(); board = null; } if (!ok) miss.push(c); mark(c, ok); }
  sfx.win(); view(`<div class="pad"><div class="center">${Art.tiger()}<h2>복습 끝!</h2><p>${list.length}글자 가운데 ${list.length - miss.length}글자를 바로 기억했어요.</p>${missList(miss)}<button class="big" id="b">지도로</button></div></div>`); on('#b', home); }

function examIntro() { const g = GRADES.find(x => x.id === S.grade), pass = Math.ceil(g.q * .7); view(`<div class="pad"><div class="center">${Art.tiger()}<h2>${g.id} 모의시험</h2><p>${g.q}문항, 40분이에요. ${pass}문항을 맞히면 합격!</p><p style="color:var(--soft);max-width:520px">문항 수, 시간, 합격선은 대한검정회 ${g.id}과 같아요. 문제는 이 게임에서 만든 것이라 실제 시험과 달라요.</p>${S.exam[g.id] ? `<p>가장 잘한 점수 ${S.exam[g.id]}점</p>` : ''}<div class="row"><button class="plain" id="a">지도로</button><button class="big" id="b">시작</button></div></div></div>`); on('#a', home); on('#b', exam); }
async function exam() { const g = GRADES.find(x => x.id === S.grade), gi = GRADES.indexOf(g), all = upto(gi), N = g.q, pass = Math.ceil(N * .7); if (!await need(all)) return; const cs = mix(all.concat(all.length < N ? all : [])).slice(0, N), T = ['hun', 'char', 'read', 'mean', 'hun'], Q = cs.map((c, i) => question(c, T[i % 5], all)), A = Array(N).fill(-1); let i = 0; const end = Date.now() + 40 * 6e4;
  view(`<div class="pad"><div class="play"><div class="bar"><button class="plain" id="back">그만하기</button><h2 id="n"></h2><div class="sp"></div><span id="t"></span></div><div class="quiz solo"><div><div class="ask"></div><div class="row"><button class="plain" id="p">이전</button><button class="big" id="x">다음</button></div></div></div></div></div>`);
  const box = $('.ask');
  const finish = () => { clearInterval(tm); const bad = []; let ok = 0; Q.forEach((q, j) => { const r = !!q.o[A[j]]?.ok; r ? ok++ : bad.push(q.c); if (known(q.c)) mark(q.c, r); }); const pt = Math.round(ok / N * 100); S.exam[g.id] = Math.max(S.exam[g.id] || 0, pt); save(); if (ok >= pass) sfx.win();
    view(`<div class="pad"><div class="center">${Art.tiger(ok >= pass ? 'smile' : 'sad')}<h2>${pt}점, ${ok >= pass ? '합격이에요!' : '조금만 더!'}</h2><p>${N}문항 가운데 ${ok}문항을 맞혔어요.</p>${missList([...new Set(bad)])}<button class="big" id="b">지도로</button></div></div>`); on('#b', home); };
  const clock = () => { if (!box.isConnected) return clearInterval(tm); const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#t').textContent = `남은 시간 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) finish(); }; const tm = setInterval(clock, 1000);
  const show = () => { $('#n').textContent = `${i + 1}번`; box.innerHTML = askHtml(Q[i]); const bs = box.querySelectorAll('.opts button'); const paint = () => bs.forEach((b, j) => { b.style.background = j === A[i] ? 'var(--gold)' : ''; b.setAttribute('aria-pressed', j === A[i]); }); paint(); bs.forEach((b, j) => b.onclick = () => { A[i] = j; paint(); sfx.tick(); }); $('#p').disabled = !i; $('#x').textContent = i === N - 1 ? '답안 내기' : '다음'; };
  on('#back', () => { clearInterval(tm); home(); }); on('#p', () => { i--; show(); });
  on('#x', () => { if (i < N - 1) { i++; return show(); } const left = A.findIndex(a => a < 0); if (left >= 0 && !$('#x').dataset.sure) { $('#x').dataset.sure = 1; i = left; show(); $('#n').textContent = `${left + 1}번, 안 푼 문제예요`; return; } finish(); });
  show(); clock(); }

async function parent() { if (!await need(ALL.filter(c => S.c[c]?.x > 1))) return; const t = day(), W = [6, 5, 4, 3, 2, 1, 0].map(n => [S.days[t - n] || 0, '일월화수목금토'[(new Date(Date.now() - n * 864e5)).getDay()]]), M = Math.max(10, ...W.map(w => w[0])), hard = ALL.filter(c => S.c[c]?.x > 1).sort((a, b) => S.c[b].x - S.c[a].x).slice(0, 10);
  view(`<div class="pad"><div class="par"><div class="bar"><button class="plain" id="back">지도로</button><h2>부모님 화면</h2></div>
    <p>만난 글자 ${ALL.filter(known).length}자, 별 세 개 ${ALL.filter(c => stars(c) === 3).length}자${Object.entries(S.exam).map(([g, p]) => `, ${g} 모의시험 최고 ${p}점`).join('')}</p>
    <h3>지난 7일 동안 연습한 횟수</h3><div class="week">${W.map(([n, d]) => `<div>${n}<i style="height:${n / M * 90}px"></i>${d}</div>`).join('')}</div>
    ${hard.length ? `<h3>자주 틀리는 글자</h3><div class="miss" style="justify-content:flex-start">${hard.map(c => `<div>${Art.glyph(c)}${HANJA[c].hun}</div>`).join('')}</div>` : ''}
    <h3>설정</h3><label><input type="checkbox" id="v" ${S.voice ? 'checked' : ''}>훈음 읽어 주기</label><label><input type="checkbox" id="s" ${S.sound ? 'checked' : ''}>효과음</label>
    <h3>기록</h3><p>기록은 이 기기에만 저장되고 밖으로 보내지 않습니다. 홈 화면의 앱이나 사이트 데이터를 지우면 기록도 사라집니다.</p><button class="plain" id="z">기록 모두 지우기</button>
    <h3>만든 재료</h3><p>글자의 획 모양과 순서는 <a href="https://github.com/parsimonhi/animCJK">AnimCJK</a>에서 필요한 글자를 골라 형식을 바꾼 것으로, <a href="ARPHICPL.TXT">Arphic Public License</a>를 따릅니다. 획 데이터는 이 게임의 strokes 파일들에 그대로 공개되어 있습니다. 글꼴은 주아체이며 <a href="OFL.txt">SIL Open Font License</a>를 따릅니다.</p><p>대한검정회와 관계없이 만든 연습용 게임입니다.</p></div></div>`);
  on('#back', home); $('#v').onchange = e => { S.voice = e.target.checked; save(); }; $('#s').onchange = e => { S.sound = e.target.checked; save(); };
  on('#z', () => { const b = $('#z'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '정말 지울까요? 한 번 더 누르면 지워요'; return; } S = fresh(); save(); home(); }); }

let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => onSize && onSize(), 120); });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
home();
if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
