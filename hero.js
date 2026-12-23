/* 주인공 꾸미기. 바탕 그림에 머리색, 옷, 바지, 신발, 모자를 겹쳐 그립니다. 모자는 이 게임을 위해 새로 찍은 도트입니다. */
const atlas = new Image(); atlas.src = 'atlas.png';
const spr = (cx, name, sx, sy, w, h, x, y, k = 1) => { const a = ATLAS[name]; cx.drawImage(atlas, a[0] + sx, a[1] + sy, w, h, Math.round(x), Math.round(y), w * k, h * k); };
const HATS = {
  cap: { at: -2, c: { A: '#d63c25', B: '#98230f', W: '#fff' }, f: ['....OOOOOOOO....', '..OOAAAAAAAAOO..', '.OAAAAAWWAAAAAO.', 'OAAAAAWWWWAAAAAO', 'OAAAAAAWWAAAAAAO', 'OBBBBBBBBBBBBBBO', '.OOOOOOOOOOOOOO.'], s: ['..OOOOOOOO......', '.OAAAAAAAAOO....', 'OAAAAAAAAAAAO...', 'OAAAAAAAAAAAAO..', 'OAAAAAAAAAAAAAO.', 'OBBBBBBBBBBBBBO.', 'OOOOOOOOOOOOOO..'] },
  straw: { at: -3, c: { A: '#f2cf7a', C: '#d63c25' }, f: ['.....OOOOOO.....', '....OAAAAAAO....', '...OAAAAAAAAO...', '...OCCCCCCCCO...', 'OOOOAAAAAAAAOOOO', 'OAAAAAAAAAAAAAAO', '.OOOOOOOOOOOOOO.'] },
  flower: { at: 0, c: { R: '#ff8fb0', Y: '#ffd84a', G: '#3a8a4e' }, f: ['..........ORRO..', '.........ORYYRO.', '.OGGGGGGGORYYRO.', 'OGGGGGGGGGORROGO'] },
  party: { at: -6, c: { A: '#4aa3df', B: '#fff', Y: '#ffd84a' }, f: ['.......OO.......', '......OYYO......', '......OAAO......', '.....OABBAO.....', '.....OAAAAO.....', '....OBBAAABO....', '...OAAAABBAAO...', '...OOOOOOOOOO...'] },
  tiger: { at: -2, c: { A: '#f29a2e', K: '#2b1a12', W: '#fff', P: '#d63c25', R: '#7a3414' }, f: ['.OOO........OOO.', 'OARAO.OOOO.OARAO', 'OAAAOAAKKAAOAAAO', '.OAAAAAKKAAAAAO.', 'OAAKWAAAAAAWKAAO', 'OAKAAAAPPAAAAKAO', 'OOWOOWOOOOWOOWOO'], b: ['.OOO........OOO.', 'OAAAO.OOOO.OAAAO', 'OAAAOAKKKKAOAAAO', '.OAAAAAAAAAAAAO.', 'OAAAAKKKKKKAAAAO', 'OAAAAAAAAAAAAAAO', '.OOOOOOOOOOOOOO.'] },
  gat: { at: -6, c: { K: '#34303c', G: '#6a6478' }, f: ['....OOOOOOOO....', '....OKKKKKKO....', '....OKGKKKKO....', '....OKGKKKKO....', '....OGGGGGGO....', 'OOOOOOOOOOOOOOOO', 'OKKKKKKKKKKKKKKO', '.OOOOOOOOOOOOOO.'] },
  wizard: { at: -6, c: { A: '#6b4bb8', B: '#f2b632', Y: '#ffd84a' }, f: ['.........OOO....', '.......OOAAO....', '......OAAAO.....', '.....OAAAAAO....', '....OAAYYAAAO...', '...OBBBBBBBBO...', 'OOOOAAAAAAAAOOOO', '.OOOOOOOOOOOOOO.'] },
  crown: { at: -4, c: { A: '#ffcf3a', B: '#c98a12', R: '#d63c25' }, f: ['..O....OO....O..', '.OAO..OAAO..OAO.', '.OAAOOAAAAOOAAO.', '.OAAAAARRAAAAAO.', '.OBBBBBBBBBBBBO.', '..OOOOOOOOOOOO..'] }
};
const SHOP = {
  hat: ['모자', [['', '안 쓰기', 0], ['cap', '빨간 야구모자', 60], ['flower', '꽃 머리띠', 80], ['straw', '밀짚모자', 100], ['party', '고깔모자', 140], ['tiger', '호랑이 모자', 220], ['gat', '갓', 260], ['wizard', '마법사 모자', 320], ['crown', '황금 왕관', 600]]],
  top: ['옷', [['', '흰 옷', 0], ['#4aa3df', '하늘색 옷', 40], ['#d63c25', '빨간 옷', 40], ['#3a8a4e', '초록 옷', 40], ['#f2b632,#d63c25', '노란 줄무늬', 90], ['#fff,#2f5fb3', '파란 줄무늬', 90], ['#ffb3c7,#d63c25', '분홍 저고리', 160], ['#35304a,#ffcf3a', '별밤 옷', 240]]],
  bottom: ['바지', [['', '청바지', 0], ['#35304a', '검은 바지', 30], ['#a8472b', '밤색 바지', 30], ['#3a8a4e', '풀색 바지', 30], ['#2f5fb3', '파란 한복 바지', 90], ['#ffcf3a', '금빛 바지', 200]]],
  shoes: ['신발', [['', '맨 신발', 0], ['#d63c25', '빨간 운동화', 40], ['#ffffff', '흰 고무신', 60], ['#1f8a7a', '초록 장화', 60], ['#6b4bb8', '보라 구두', 90], ['#ffcf3a', '황금 신발', 260]]],
  hair: ['머리색', [['', '빨강', 0], ['#5a3a28,#33201a', '밤색', 30], ['#3a3a48,#22222c', '검정', 30], ['#f2cf5a,#c98a12', '금색', 80], ['#5fb6e6,#2f6fa8', '파랑', 80], ['#f7a8c8,#c9628c', '분홍', 80], ['#e8eef2,#9fb0bc', '은색', 150]]],
  suit: ['변신', [['', '안 입기', 0], ['Pig', '아기 돼지', 200], ['MaskFrog', '개구리 가면', 250], ['MaskRacoon', '너구리 가면', 250], ['Eskimo', '털옷 탐험가', 300], ['Inspector', '탐정', 300], ['Noble', '멋쟁이 신사', 350], ['CaveLion', '사자 전사', 400], ['Knight', '은빛 기사', 500], ['RobotGreen', '초록 로봇', 600], ['LionBoy', '깃털 용사', 600], ['SorcererBlack', '마법사', 700], ['KnightGold', '황금 기사', 1200]]],
  pet: ['친구', [['', '혼자 가기', 0], ['chick', '닭', 80], ['hamster', '햄스터', 120], ['frog', '개구리', 120], ['cat', '여우', 200], ['dog', '강아지', 200], ['pig', '돼지', 200], ['parrot', '앵무새', 260], ['raccoon', '너구리', 320], ['lion', '아기 사자', 500]]]
};
/* 완성된 그림판: 가로 4방향(앞, 뒤, 왼쪽, 오른쪽) × 세로 7동작, 한 칸 16×22 */
const FW = 16, FH = 22, dolls = {};
function doll(wear) { const key = JSON.stringify(wear); if (dolls[key]) return dolls[key]; const cv = document.createElement('canvas'); cv.width = 64; cv.height = FH * 7; const cx = cv.getContext('2d', { willReadFrequently: true });
  for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) spr(cx, wear.suit ? 's_' + wear.suit : 'boy', c * 16, r * 16, 16, 16, c * 16, r * FH + 6);
  if (!wear.suit) { const im = cx.getImageData(0, 0, 64, cv.height), D = im.data, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), is = (i, h) => D[i + 3] && rgb(h).every((v, k) => D[i + k] === v), put = (i, h) => rgb(h).forEach((v, k) => D[i + k] = v);
    const [t1, t2] = (wear.top || '').split(','), [h1, h2] = (wear.hair || '').split(','), tops = [];
    const full = h => h.length === 4 ? '#' + [...h.slice(1)].map(x => x + x).join('') : h;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { const at = (x, y) => ((r * FH + y) * 64 + c * 16 + x) * 4; let top = 0; while (top < FH && ![...Array(16)].some((_, x) => D[at(x, top) + 3])) top++; tops.push(top);
      for (let x = 0; x < 16; x++) { let shoe = false; for (let y = FH - 1; y >= 0; y--) { const i = at(x, y);
        if (is(i, '#548789')) { if (!shoe) { shoe = true; if (wear.shoes) { put(i, wear.shoes); continue; } } if (wear.bottom) put(i, wear.bottom); }
        else if (is(i, '#e3f1f5') && y >= top + 9 && t1) put(i, full(t2 && (x + (y - top)) % 3 === 0 ? t2 : t1));
        else if (h1 && is(i, '#d14b34')) put(i, h1); else if (h1 && is(i, '#965340')) put(i, h2); } } }
    cx.putImageData(im, 0, 0);
    const H = HATS[wear.hat]; if (H) for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { if (r === 6 && c !== 1) continue; const art = r === 6 ? H.f : c === 1 ? H.b || H.f : c > 1 ? H.s || H.f : H.f;
      art.forEach((row, j) => [...row].forEach((ch, x) => { if (ch === '.') return; cx.fillStyle = ch === 'O' ? '#141b1b' : H.c[ch]; cx.fillRect(c * 16 + (c === 3 && H.s ? 15 - x : x), r * FH + tops[r * 4 + c] + H.at + j, 1, 1); })); } }
  if (atlas.complete && atlas.naturalWidth) dolls[key] = cv; return cv; }
const drawDoll = (cx, wear, dir, row, x, y, k = 1) => cx.drawImage(doll(wear), dir * FW, row * FH, FW, FH, Math.round(x), Math.round(y), FW * k, FH * k);
/* 동물은 두 칸짜리 옆모습 그림입니다 */
const drawPet = (cx, id, t, x, y, k = 1, flip = false) => { const a = ATLAS['p_' + id]; if (!a) return; const w = a[2] / 2, f = Math.floor(t * 5) % 2; cx.save(); cx.translate(Math.round(x + (flip ? w * k : 0)), Math.round(y)); if (flip) cx.scale(-1, 1); cx.drawImage(atlas, a[0] + f * w, a[1], w, a[3], 0, 0, w * k, a[3] * k); cx.restore(); };
const FX = { fire: [8, .07], water: [9, .07], wood: [8, .07], stone: [10, .06], ice: [10, .06], light: [8, .06], boom: [9, .06], slash: [4, .07], cross: [4, .07], claw: [4, .07], smoke: [6, .07], spark: [9, .06] };
const ELEM = { fire: '火赤熱炎烈燈煙災暑', water: '水江海川河洋湖流雨洗浴泉波漁漢油溪雲淸溫浪', wood: '木林草花植樹竹松葉根村果菜春柳楓枝栽茂綠', stone: '石土山地金玉銀鐵原陸田巖島坤', ice: '冰冬雪寒冷涼霜', light: '電光日明太陽星天曜晴月景' };
const elem = c => Object.keys(ELEM).find(k => ELEM[k].includes(c)) || ['slash', 'cross', 'claw'][c.codePointAt(0) % 3];
