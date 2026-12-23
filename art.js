/* 그림: 모두 이 게임을 위해 새로 그린 SVG입니다. */
const Art = {
  star: on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.6 7 .8-5.200 4.900 1.400 7.100L12 17.900 5.800 21.400l1.400-7.100L2 9.400l7-.8z" fill="${on ? '#f2b632' : '#e4d6b3'}"/></svg>`,
  heart: on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.500A5 5 0 0 1 12 6a5 5 0 0 1 10 1.500C22 11 20 15 12 21z" fill="${on ? '#d63c25' : '#e4d6b3'}"/></svg>`,
  arrow: back => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="${back ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  tiger: (mood = 'smile') => `<svg class="tiger" viewBox="0 0 240 250" aria-hidden="true">
    <path d="M196 214c34 4 44-22 32-46-8-16 2-28 10-24" fill="none" stroke="#c96a12" stroke-width="17" stroke-linecap="round"/>
    <path d="M52 246c-12-72 18-112 68-112s80 40 68 112z" fill="#f29a2e"/>
    <path d="M150 140c30 14 46 50 38 106h-30c8-40 6-76-8-106z" fill="#d97f18"/>
    <path d="M86 246c-6-50 8-82 34-82s40 32 34 82z" fill="#fff3d6"/>
    <path d="M58 190l24 6M55 212l24 4M182 190l-24 6M185 212l-24 4" stroke="#2b1a12" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="88" cy="240" rx="25" ry="12" fill="#ffb04a"/><ellipse cx="152" cy="240" rx="25" ry="12" fill="#ffb04a"/>
    <circle cx="58" cy="44" r="23" fill="#f29a2e"/><circle cx="182" cy="44" r="23" fill="#d97f18"/>
    <circle cx="58" cy="46" r="11" fill="#7a3414"/><circle cx="182" cy="46" r="11" fill="#7a3414"/>
    <path d="M120 22c58 0 86 34 86 74s-36 70-86 70-86-30-86-70 28-74 86-74z" fill="#f9a63a"/>
    <path d="M168 36c26 12 38 34 38 60 0 40-36 70-86 70 44-10 70-60 48-130z" fill="#e78c20"/>
    <path d="M120 28v26M100 32l5 20M140 32l-5 20M38 92l24 6M40 116l24-1M202 92l-24 6M200 116l-24-1" stroke="#2b1a12" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="102" cy="126" rx="27" ry="21" fill="#fff3d6"/><ellipse cx="138" cy="126" rx="27" ry="21" fill="#fff3d6"/>
    <circle cx="86" cy="86" r="18" fill="#fff"/><circle cx="154" cy="86" r="18" fill="#fff"/>
    <circle cx="90" cy="88" r="10" fill="#2b1a12"/><circle cx="150" cy="88" r="10" fill="#2b1a12"/>
    <circle cx="93" cy="84" r="3.500" fill="#fff"/><circle cx="153" cy="84" r="3.500" fill="#fff"/>
    <path d="M108 106h24l-12 13z" fill="#d63c25"/>
    ${mood === 'sad' ? '<path d="M100 144q20-16 40 0" fill="none" stroke="#2b1a12" stroke-width="6" stroke-linecap="round"/>'
      : '<path d="M96 128q24 30 48 0z" fill="#8f2415"/><path d="M96 128q24 30 48 0" fill="none" stroke="#2b1a12" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'}
  </svg>`,
  goblin: (down) => `<svg viewBox="0 0 260 250" aria-hidden="true">
    <ellipse cx="130" cy="236" rx="96" ry="12" fill="#e0d0a8"/>
    <path d="M92 66C78 40 82 18 96 6c4 24 14 36 30 46zM168 66c14-26 10-48-4-60-4 24-14 36-30 46z" fill="#f2b632"/>
    <path d="M130 44c60 0 88 44 86 96-1 30 14 44 10 66-5 26-32 14-42 26-12 12-30 2-54 2s-42 10-54-2c-10-12-37 0-42-26-4-22 11-36 10-66-2-52 26-96 86-96z" fill="#35304a"/>
    <path d="M172 54c32 18 45 50 44 86-1 30 14 44 10 66-5 26-32 14-42 26-6 6-14 6-24 4 34-50 42-110 12-182z" fill="#252136"/>
    <path d="M70 92q20-26 44-24" fill="none" stroke="#5d5680" stroke-width="8" stroke-linecap="round"/>
    ${down ? '<path d="M78 104l28 24M106 104l-28 24M154 104l28 24M182 104l-28 24" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M98 180q32-26 64 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
      : '<circle cx="94" cy="116" r="25" fill="#fff"/><circle cx="166" cy="116" r="25" fill="#fff"/><circle cx="100" cy="120" r="12" fill="#d63c25"/><circle cx="160" cy="120" r="12" fill="#d63c25"/><path d="M66 82l44 14M194 82l-44 14" stroke="#141020" stroke-width="10" stroke-linecap="round"/><path d="M82 160q48 48 96 0z" fill="#d63c25"/><path d="M96 162l9 16 9-14zM146 164l9 14 9-16z" fill="#fff"/>'}
  </svg>`,
  /* 획으로 글자를 그립니다 */
  glyph: (c, color = '#1f1a17') => `<svg class="g" viewBox="0 0 1024 1024" role="img" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)" fill="${color}">${STROKES[c].s.map(d => `<path d="${d}"/>`).join('')}</g></svg>`,

  /* 일월오봉도를 본뜬 배경. 익힌 만큼 봉우리에 색이 차오릅니다. */
  scene(w, h, fill) {
    const tall = h > w * 1.05, water = h * (tall ? .8 : .79);
    const N = fill.length, B = .84;
    const P = tall
      ? { 1: [[.5, .8, .8, .5]], 2: [[.3, .5, .6, .3], [.68, .8, .7, .3]], 3: [[.27, .5, .58, .3], [.73, .5, .58, .3], [.5, .8, .72, .3]], 4: [[.27, .5, .58, .3], [.73, .5, .58, .3], [.27, .8, .6, .27], [.73, .8, .6, .27]], 5: [[.2, .5, .5, .3], [.52, .5, .56, .38], [.83, .5, .5, .3], [.29, .8, .62, .27], [.73, .8, .62, .27]] }[N]
      : { 1: [[.5, B, .5, .64]], 2: [[.32, B, .42, .54], [.68, B, .42, .62]], 3: [[.2, B, .42, .48], [.5, B, .46, .64], [.8, B, .42, .52]], 4: [[.13, B, .34, .44], [.38, B, .38, .6], [.63, B, .38, .54], [.87, B, .34, .44]], 5: [[.11, B, .3, .4], [.3, B, .32, .52], [.51, B, .34, .64], [.72, B, .32, .52], [.9, B, .3, .4]] }[N];
    const order = fill.map((_, i) => i).sort((a, b) => P[a][1] - P[b][1] || P[a][3] - P[b][3]);
    const shape = (x, b, pw, ph) => { const l = x - pw / 2, r = x + pw / 2, t = b - ph;
      return `M${l} ${b}C${l + pw * .06} ${b - ph * .3} ${l + pw * .16} ${b - ph * .42} ${l + pw * .22} ${b - ph * .55}C${l + pw * .25} ${b - ph * .72} ${x - pw * .19} ${t} ${x} ${t}C${x + pw * .19} ${t} ${r - pw * .25} ${b - ph * .72} ${r - pw * .22} ${b - ph * .55}C${r - pw * .16} ${b - ph * .42} ${r - pw * .06} ${b - ph * .3} ${r} ${b}Z`; };
    const row = (y, color, k = 0) => { const s = 58; let d = `M${-s} ${h + 9}V${y}`;
      for (let x = -s + (k % 2) * s / 2 - s / 2; x < w + s; x += s) d += `Q${x + s / 2} ${y - 30} ${x + s} ${y}`;
      return `<path d="${d}V${h + 9}Z" fill="${color}" stroke="#e6f1ee" stroke-width="4"/>`; };
    const spots = [];
    const peaks = order.map(i => { const [a, b0, c, d] = P[i], x = a * w, b = b0 * h, pw = c * w, ph = d * h, f = fill[i];
      const bands = (cols, line) => { let s = '';
        [[1, 1], [.8, .8], [.58, .58], [.34, .34]].forEach(([kx, ky], n) => { s += `<path d="${shape(x, b, pw * kx, ph * ky)}" fill="${cols[n]}" stroke="${line}" stroke-width="2.500"/>`; }); return s; };
      spots[i] = [x, b - ph * (tall ? .42 : .5)];
      const lake = tall && b0 > .6 && P.some(p => p[1] < .6) && order.find(j => P[j][1] > .6) === i ? row(h * .5, '#3f82ab') : '';
      return `${lake}<g>${bands(['#e9e0c9', '#ded3b8', '#e9e0c9', '#ded3b8'], '#b5a785')}
        <clipPath id="cp${i}"><rect x="${x - pw}" y="${b - ph * f}" width="${pw * 2}" height="${ph * f + 2}"/></clipPath>
        <g clip-path="url(#cp${i})">${bands(['#1c7f8c', '#2fa08a', '#7cbf6b', '#d9b45a'], '#0f4a55')}</g></g>`; }).join('');
    const r = Math.min(w, h) * .075, sy = tall ? h * .19 : h * .24;
    let waves = '';
    ['#2c78a6', '#22658f', '#1b547b', '#164666'].forEach((color, k) => waves += row(water + (h - water) * k * .27, color, k));
    const pine = (x, b, k) => `<g transform="translate(${x} ${b}) scale(${k})"><path d="M-8 0C-2-60-24-90 0-150c6-20 2-40 0-60l14 0c4 30 8 50 0 74-14 50 10 80 8 136z" fill="#a8472b"/><path d="M8-120q30-14 50-40M-2-90q-30-10-44-30" stroke="#a8472b" stroke-width="9" fill="none"/>
      ${[[4, -214, 58], [58, -164, 44], [-50, -124, 42], [-34, -182, 40]].map(([a, c, q]) => `<ellipse cx="${a}" cy="${c}" rx="${q}" ry="${q * .5}" fill="#1f5b3a"/><ellipse cx="${a - q * .15}" cy="${c - q * .13}" rx="${q * .72}" ry="${q * .28}" fill="#3a8a4e"/>`).join('')}</g>`;
    const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0h150a18 18 0 0 0 0-36h-14a34 34 0 0 0-62-14 28 28 0 0 0-46 14H0a18 18 0 0 0 0 36z" fill="#5f8fb8"/>`;
    return { spots, svg: `<defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#1d4674"/><stop offset="1" stop-color="#4b86ad"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="url(#sk)"/>
      ${cloud(w * .3, h * .24, .8)}${cloud(w * .62, h * .19, .6)}
      <circle cx="${w * (tall ? .14 : .19)}" cy="${sy}" r="${r}" fill="#f7f1df"/><circle cx="${w * (tall ? .86 : .81)}" cy="${sy}" r="${r}" fill="#d63c25"/>
      ${peaks}${pine(w * .025, h * .86, h / 1000)}${pine(w * .975, h * .86, h / 1000)}${waves}` };
  }
};
