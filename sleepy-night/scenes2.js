// ---------- この動画の道具 ----------
const NT = { mel: '#8f74e6', melL: '#cfc2ff', night: '#22305c', brain: '#f4b4bf', brainL: '#d98a98', pine: '#f2a23c', skin: '#f6d6bd', cheek: '#f2a99a', moon: '#ffe9a6', day: '#bfe3fb' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const zzz = (x, y, t, o = 1, col = '#cfd9f5', s = 1) => o <= 0.01 ? '' : [0, 1, 2].map(i => { const u = (t * 0.4 + i / 3) % 1; return `<text x="${(x + u * 60 * s + Math.sin(u * 6 + i) * 8).toFixed(1)}" y="${(y - u * 90 * s).toFixed(1)}" font-size="${((30 + u * 34) * s).toFixed(1)}" font-weight="900" fill="${col}" opacity="${(o * Math.sin(Math.PI * u)).toFixed(2)}">Z</text>`; }).join('');
// メラトニンのつぶ
const mel = (x, y, r = 14, o = 1) => o <= 0.01 ? '' : `<g opacity="${clamp(o)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${NT.mel}" stroke="#fff" stroke-width="${r * 0.22}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="#fff" opacity="0.75"/></g>`;
// 三日月（中心 0,0、半径 r）
const moonI = (r = 50, col = NT.moon) => `<path transform="scale(${r / 50})" d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="${col}"/>`;
const sunI = (r = 40) => { let o = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; o += `<line x1="${Math.cos(a) * r * 1.3}" y1="${Math.sin(a) * r * 1.3}" x2="${Math.cos(a) * r * 1.75}" y2="${Math.sin(a) * r * 1.75}" stroke="#f6a800" stroke-width="${r * 0.2}" stroke-linecap="round"/>`; } return o + `<circle r="${r}" fill="#ffc928"/>`; };
// かんたんな顔（中心 0,0）。eyes: 'open' | 'sleep'
const faceI = (r = 90, eyes = 'open') => `<circle r="${r}" fill="${NT.skin}"/><path d="M ${-r * 0.98} ${-r * 0.1} Q ${-r} ${-r * 1.05} 0 ${-r * 1.06} Q ${r} ${-r * 1.05} ${r * 0.98} ${-r * 0.1} Q ${r * 0.5} ${-r * 0.62} 0 ${-r * 0.6} Q ${-r * 0.5} ${-r * 0.62} ${-r * 0.98} ${-r * 0.1} Z" fill="#4b3226"/>` +
  `<circle cx="${-r * 0.55}" cy="${r * 0.35}" r="${r * 0.15}" fill="${NT.cheek}" opacity="0.7"/><circle cx="${r * 0.55}" cy="${r * 0.35}" r="${r * 0.15}" fill="${NT.cheek}" opacity="0.7"/>` +
  [-1, 1].map(sd => eyes === 'sleep' ? `<path d="M ${sd * r * 0.36 - r * 0.14} ${r * 0.08} Q ${sd * r * 0.36} ${r * 0.2} ${sd * r * 0.36 + r * 0.14} ${r * 0.08}" fill="none" stroke="#3a2a22" stroke-width="${r * 0.06}" stroke-linecap="round"/>` : `<ellipse cx="${sd * r * 0.36}" cy="${r * 0.08}" rx="${r * 0.1}" ry="${r * 0.13}" fill="#3a2a22"/>`).join('') +
  (eyes === 'sleep' ? `<ellipse cx="0" cy="${r * 0.5}" rx="${r * 0.09}" ry="${r * 0.11}" fill="#8e3b33"/>` : `<path d="M ${-r * 0.16} ${r * 0.44} Q 0 ${r * 0.58} ${r * 0.16} ${r * 0.44}" fill="none" stroke="#3a2a22" stroke-width="${r * 0.06}" stroke-linecap="round"/>`);
// 頭と脳（正面。中心 0,0、頭の半径 260）。brainO: 脳の見えかた、pin: 松果体の見えかた
const PIN = [0, -50];
function headBrain(t, { brainO = 1, pin = 0 } = {}) {
  let o = `<circle cx="-258" cy="40" r="44" fill="${NT.skin}"/><circle cx="258" cy="40" r="44" fill="${NT.skin}"/><circle r="260" fill="${NT.skin}" filter="url(#shadow)"/>`;
  o += `<path d="M -30 -258 Q -10 -320 40 -306 Q 14 -292 22 -258 Z" fill="#4b3226"/>`;
  o += `<circle cx="-150" cy="150" r="30" fill="${NT.cheek}" opacity="0.7"/><circle cx="150" cy="150" r="30" fill="${NT.cheek}" opacity="0.7"/>`;
  o += `<ellipse cx="-92" cy="112" rx="20" ry="26" fill="#3a2a22"/><ellipse cx="92" cy="112" rx="20" ry="26" fill="#3a2a22"/><circle cx="-85" cy="102" r="8" fill="#fff"/><circle cx="99" cy="102" r="8" fill="#fff"/>`;
  o += `<path d="M -34 176 Q 0 204 34 176" fill="none" stroke="#3a2a22" stroke-width="10" stroke-linecap="round"/>`;
  if (brainO > 0.01) {
    let b = `<path d="M -4 -226 C -120 -240 -214 -170 -210 -70 C -212 10 -150 62 -70 60 C -40 66 -14 54 -4 40 Z" fill="${NT.brain}" stroke="${NT.brainL}" stroke-width="8" stroke-linejoin="round"/>`;
    b += `<path d="M 4 -226 C 120 -240 214 -170 210 -70 C 212 10 150 62 70 60 C 40 66 14 54 4 40 Z" fill="${NT.brain}" stroke="${NT.brainL}" stroke-width="8" stroke-linejoin="round"/>`;
    [[-150, -150, 40, 20], [-90, -190, 50, 40], [-170, -70, 60, -10], [-110, -20, 50, 30], [-70, -110, 30, -40]].forEach(([x, y, dx, dy]) => {
      b += `<path d="M ${x} ${y} q ${dx * 0.5} ${dy - 22} ${dx} ${dy}" fill="none" stroke="${NT.brainL}" stroke-width="7" stroke-linecap="round"/><path d="M ${-x} ${y} q ${-dx * 0.5} ${dy - 22} ${-dx} ${dy}" fill="none" stroke="${NT.brainL}" stroke-width="7" stroke-linecap="round"/>`;
    });
    o += g(b, { o: brainO });
  }
  if (pin > 0.01) {
    const pu = (t * 0.8) % 1;
    o += `<circle cx="${PIN[0]}" cy="${PIN[1]}" r="${24 + 50 * pu}" fill="none" stroke="${NT.pine}" stroke-width="6" opacity="${(1 - pu) * pin}"/>`;
    o += g(pineNut(), { x: PIN[0], y: PIN[1], s: 0.3 * Math.max(back(pin), 0.001) });
  }
  return o;
}
// 松の実の形（中心 0,0、高さ およそ160）
const pineNut = (col = NT.pine) => `<path d="M 0 -82 C 46 -60 62 10 40 56 C 26 84 -26 84 -40 56 C -62 10 -46 -60 0 -82 Z" fill="${col}" stroke="#fff" stroke-width="10"/><path d="M -14 -40 Q -24 10 -12 50" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.6"/>`;
// 点から線をのばしてラベルを出す
function leadLabel(t, st, x1, y, x2, str, col, { size = 46, end = 1e9 } = {}) {
  const w = tw(str, size, 700, 0.04) + 68, k = prog(t, st, 0.3), o = Math.min(k, 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0) return '';
  return g(`<line x1="${x1}" y1="${y}" x2="${lerp(x1, x2, eo(k))}" y2="${y}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><circle cx="${x1}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="5"/>`, { o }) + pop(badge(str, { fill: col, size }), t, st + 0.2, x2 + w / 2, y, { end });
}
// 体内時計（中心 0,0、半径 r）。上半分が昼、下半分が夜。hand: 針の角度（度、0 が真上）
function bodyClock(r, hand) {
  let o = `<circle r="${r + 14}" fill="#fff" filter="url(#shadow)"/><path d="M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0 Z" fill="${NT.day}"/><path d="M ${-r} 0 A ${r} ${r} 0 0 0 ${r} 0 Z" fill="${NT.night}"/>`;
  o += g(sunI(r * 0.16), { x: 0, y: -r * 0.58 }) + g(moonI(r * 0.2), { x: 0, y: r * 0.6 });
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r1 = r * (i % 6 ? 0.92 : 0.86); o += `<line x1="${Math.cos(a) * r1}" y1="${Math.sin(a) * r1}" x2="${Math.cos(a) * r}" y2="${Math.sin(a) * r}" stroke="${Math.sin(a) < -0.01 ? '#5b88a6' : '#aab7dd'}" stroke-width="${i % 6 ? 4 : 7}" stroke-linecap="round"/>`; }
  o += `<g transform="rotate(${hand})"><line x1="0" y1="${r * 0.12}" x2="0" y2="${-r * 0.8}" stroke="${C.red}" stroke-width="${r * 0.06}" stroke-linecap="round"/></g><circle r="${r * 0.09}" fill="${C.red}" stroke="#fff" stroke-width="5"/>`;
  return o;
}
// 小さな鳥（右向き。中心 0,0）。flap: 羽ばたき
const birdI = (flap, col = '#4a5b78') => `<path d="M -6 -4 Q -30 ${-46 * flap - 6} -58 ${-30 * flap}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="34" ry="15" fill="${col}"/><path d="M -30 0 L -56 -10 L -52 8 Z" fill="${col}"/><circle cx="32" cy="-8" r="13" fill="${col}"/><path d="M 43 -10 L 62 -5 L 43 -1 Z" fill="#f2a23c"/><circle cx="36" cy="-11" r="3" fill="#fff"/><path d="M 4 -4 Q 0 ${-50 * flap - 6} -30 ${-44 * flap - 4}" fill="none" stroke="${mix(col, '#ffffff', 0.25)}" stroke-width="12" stroke-linecap="round"/>`;
// ひつじ（右向き。足もと 0,0）
const sheepI = () => `<rect x="-34" y="-30" width="12" height="30" rx="5" fill="#3a2a22"/><rect x="22" y="-30" width="12" height="30" rx="5" fill="#3a2a22"/>` +
  [[-36, -56], [-10, -70], [20, -68], [40, -52], [-30, -36], [0, -34], [28, -36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="#fff"/>`).join('') +
  `<ellipse cx="66" cy="-66" rx="24" ry="20" fill="#3a2a22"/><ellipse cx="46" cy="-80" rx="12" ry="7" fill="#3a2a22" transform="rotate(-30 46 -80)"/><circle cx="72" cy="-70" r="5" fill="#fff"/><circle cx="50" cy="-80" r="20" fill="#fff"/>`;
// 天井の明かり（つりさげ。上のつけ根 0,0）
const lampI = (on = 1) => `<line x1="0" y1="0" x2="0" y2="46" stroke="#5b6170" stroke-width="6"/><path d="M -62 96 Q -60 44 0 44 Q 60 44 62 96 Z" fill="#f4f1e6" stroke="#5b6170" stroke-width="5"/><ellipse cx="0" cy="98" rx="40" ry="16" fill="${mix('#8a8f99', '#fff3b0', on)}"/>` + (on > 0.01 ? `<circle cx="0" cy="100" r="120" fill="#fff3b0" opacity="${0.4 * on}" filter="url(#glow)"/>` : '');
// タブレット（中心 0,0）
const tabletI = (s = 1) => `<g transform="scale(${s})"><rect x="-56" y="-40" width="112" height="80" rx="10" fill="#3b4252"/><rect x="-46" y="-31" width="92" height="62" rx="4" fill="#cfeaff"/><circle cx="-14" cy="-4" r="12" fill="#ffc928"/><path d="M -40 26 L -10 2 L 10 18 L 26 6 L 46 26 Z" fill="#6fba68"/></g>`;
// 光をあびる顔と、まわりのメラトニン（n こ残る）
function melRing(t, n, total = 12, R = 150) {
  let o = '';
  for (let i = 0; i < total; i++) {
    const a = -Math.PI / 2 + (i * 5 % total) / total * Math.PI * 2 + Math.sin(t * 0.8) * 0.06, keep = clamp(n - i);
    o += mel(Math.cos(a) * R, Math.sin(a) * R + Math.sin(t * 2 + i) * 4, 17 * (0.4 + 0.6 * keep), keep);
  }
  return o;
}

// 1. つかみ：昼から夜へ。暗くなると、ねむくなる
SCENES.push({
  id: 'hook',
  draw(t) {
    const L0 = cueE(0) - cue(0);
    const k = eio(prog(t, cue(0) + 0.2, L0 * 0.7));
    let out = `<linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#3f93dc', '#0f1833', k)}"/><stop offset="0.62" stop-color="${mix('#86c2ef', '#22305c', k)}"/><stop offset="1" stop-color="${mix('#d6edfa', '#3b4a7a', k)}"/></linearGradient><rect width="1920" height="1080" fill="url(#hs)"/>`;
    out += g(stars(7, 70), { o: prog(k, 0.6, 0.4) });
    out += g(sunDisc(1480, lerp(230, 880, k), 80, k * 0.8), { o: 1 - prog(k, 0.75, 0.25) });
    out += g(`<circle r="150" fill="${NT.moon}" opacity="0.25" filter="url(#glow)"/>` + moonI(84), { x: 1520, y: lerp(620, 230, eo(prog(k, 0.45, 0.55))), o: prog(k, 0.45, 0.3) });
    const cc = mix('#ffffff', '#55648f', k);
    out += cloud(300 + t * 8, 240, 0.9, cc, 0.9) + cloud(980 + t * 5, 170, 0.65, cc, 0.8);
    out += `<path d="M 0 760 Q 420 650 860 740 T 1920 700 L 1920 1080 L 0 1080 Z" fill="${mix('#93cf8c', '#2c3f56', k)}"/>`;
    // 家（夜は窓に明かり）
    const wall = mix('#f4ead8', '#8d8aa6', k), roof = mix('#c0624c', '#5b3a4c', k), wn = mix('#bfe0f2', '#ffd86b', k);
    out += `<g transform="translate(1180 800)">${k > 0.3 ? `<circle cx="0" cy="-120" r="150" fill="#ffd86b" opacity="${0.3 * prog(k, 0.3, 0.5)}" filter="url(#glow)"/>` : ''}<rect x="-190" y="-230" width="380" height="230" fill="${wall}"/><path d="M -236 -220 L 0 -390 L 236 -220 Z" fill="${roof}"/><rect x="-140" y="-120" width="80" height="120" rx="6" fill="${mix(roof, '#000000', 0.25)}"/>
      <rect x="10" y="-170" width="130" height="110" rx="8" fill="${wn}" stroke="#fff" stroke-width="10"/><path d="M 75 -170 V -60 M 10 -115 H 140" stroke="#fff" stroke-width="7"/></g>`;
    out += tree(1560, 790, 1.2, mix('#3f8f4a', '#24384a', k)) + tree(820, 770, 0.8, mix('#3f8f4a', '#24384a', k));
    out += `<path d="M 0 860 Q 620 770 1240 880 T 1920 850 L 1920 1080 L 0 1080 Z" fill="${mix('#5fae5f', '#22344a', k)}"/>`;
    // 昼間は元気に遊んでいた
    const cO = win(t, cue(1) - 0.1, cue(2) - 0.1, 0.35);
    if (cO > 0) {
      let c = card(620, 430) + `<clipPath id="hc"><rect x="-280" y="-185" width="560" height="300" rx="20"/></clipPath><g clip-path="url(#hc)"><rect x="-280" y="-185" width="560" height="300" fill="#86c2ef"/>${g(sunI(34), { x: -200, y: -110 })}${cloud(120, -110, 0.5)}<path d="M -280 60 Q 0 20 280 60 V 120 H -280 Z" fill="#6fba68"/></g>`;
      const by = -Math.abs(Math.sin(t * 5)) * 70;
      c += `<circle cx="150" cy="${20 + by}" r="30" fill="${C.red}" stroke="#fff" stroke-width="6"/><path d="M 124 ${20 + by} Q 150 ${0 + by} 176 ${20 + by}" fill="none" stroke="#fff" stroke-width="5"/>`;
      c += text(0, 162, 'ひるまは げんき', { size: 46, w: 900 });
      out += g(c, { x: 520, y: 370 - (1 - eo(prog(t, cue(1) - 0.1, 0.5))) * 40, o: cO });
      out += g(kidShow('B', t, 450, 470, { s: 0.36, start: cue(1) + 0.1, n: 1, bubble: false, enter: 'pop', pose: 'cheer', eyes: 'smile', mouth: 'open', end: cue(2) - 0.2 }), { o: cO });
    }
    out += kidShow('S', t, 330, 850, { s: 0.52, start: cue(2) - 0.6, n: 0, eyes: 'closed', mouth: 'o' });
    out += zzz(430, 590, t, prog(t, cueE(2) + 0.3, 0.5), '#e3e9ff', 1.1);
    out += pop(text(0, 0, '？', { size: 260, w: 900, fill: NT.moon }), t, cue(3) + 0.4, 760, 380);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      const T = (y, inner, st2) => g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st2, 0.4), s: lerp(0.94, 1, eo(prog(t, st2, 0.6))) });
      out += T(400, `<tspan fill="#3b4a9a">夜</tspan>に なると、`, t0 + 0.6);
      out += T(570, `どうして <tspan fill="${NT.mel}">ねむく</tspan> なるの？`, t0 + 1.1);
      out += pop(`<circle r="92" fill="${NT.night}"/>` + g(moonI(50), { x: -6, y: 4 }) + `<circle cx="44" cy="-40" r="6" fill="#fff"/><circle cx="56" cy="20" r="4" fill="#fff"/>`, t, t0 + 1.8, 960, 780);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'よる、からだの なかで なにが おきる？', { size: 64, w: 900 }), t, 0.3, 820, 215);
    const opts = [['①', 'おなかが いっぱいに なる'], ['②', 'あたまで ねむく なる もとが ふえる'], ['③', 'からだが つめたく なる']];
    const snow = [0, 60, 120].map(a => `<g transform="rotate(${a})"><path d="M 0 -50 V 50 M -14 -36 L 0 -22 L 14 -36 M -14 36 L 0 22 L 14 36" fill="none" stroke="#5aa7ea" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('');
    const rice = `<path d="M 0 -46 Q 14 -46 44 14 Q 58 44 30 46 L -30 46 Q -58 44 -44 14 Q -14 -46 0 -46 Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="-22" y="12" width="44" height="34" rx="4" fill="#2f3a2f"/>`;
    const head = g(faceI(46, 'sleep'), { y: 8 }) + mel(-40, -44, 11) + mel(0, -58, 11) + mel(40, -44, 11);
    const IC = [rice, head, snow];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 50, w: 700, anchor: 'start' }) + g(IC[i], { x: 510, s: 0.92 }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.8)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1710, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 脳の中の松果体で、メラトニンが作られる
SCENES.push({
  id: 'pineal',
  draw(t) {
    let out = paperBg() + topBadge();
    const X = 480, Y = 480, L2 = cueE(2) - cue(2), L3 = cueE(3) - cue(3), L4 = cueE(4) - cue(4);
    out += pop(headBrain(t, { brainO: prog(t, cue(0) + 0.7, 0.6), pin: prog(t, cue(1) + (cueE(1) - cue(1)) * 0.3, 0.5) }), t, 0.2, X, Y, { d: 0.5 });
    out += leadLabel(t, cue(0) + 1.3, X + 150, Y - 190, 770, 'のう', '#d0667a', { size: 50 });
    out += leadLabel(t, cue(1) + (cueE(1) - cue(1)) * 0.38, X + PIN[0] + 26, Y + PIN[1], 770, 'しょうかたい', C.ochre, { size: 50 });
    // 大きさ
    const c1 = prog(t, cue(2) - 0.1, 0.4);
    if (c1 > 0) {
      let c = card(700, 280);
      c += g(pineNut(), { x: -240, y: 10, s: 0.85, r: 90 });
      c += `<path d="M -310 -84 H -170 M -310 -100 V -68 M -170 -100 V -68" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
      c += pop(text(0, 0, 'ながさ やく 8ミリ', { size: 44, w: 900, anchor: 'start' }), t, cue(2) + L2 * 0.08, -130, -50) + pop(text(0, 0, 'おもさ やく 0.2グラム', { size: 44, w: 900, anchor: 'start' }), t, cue(2) + L2 * 0.55, -130, 46);
      out += g(c, { x: 1530, y: 300, o: c1, s: lerp(0.95, 1, eo(c1)) });
    }
    const c2 = prog(t, cue(3) - 0.1, 0.4);
    if (c2 > 0) {
      let c = card(700, 230);
      [[-200, -6, -14], [-110, 6, 10], [-155, -40, 30]].forEach(([x, y, r], i) => { c += pop(g(pineNut('#e9cf9a'), { s: 0.62, r }), t, cue(3) + 0.2 + i * 0.2, x, y); });
      c += text(-40, -30, 'まつの みの', { size: 44, w: 900, anchor: 'start' }) + text(-40, 34, 'ような かたち', { size: 44, w: 900, anchor: 'start' });
      out += g(c, { x: 1530, y: 590, o: c2, s: lerp(0.95, 1, eo(c2)) });
    }
    // メラトニンが作られる
    for (let i = 0; i < 12; i++) {
      const st = cue(4) + 0.3 + i * L4 * 0.06, k = prog(t, st, 1.4);
      if (k <= 0) continue;
      const a = i * 2.4 + 0.5, R = 60 + 150 * eo(k) + Math.sin(t * 1.5 + i) * 6;
      out += mel(X + PIN[0] + Math.cos(a) * R * 1.1, Y + PIN[1] + Math.sin(a) * R * 0.75, 16, prog(t, st, 0.3));
    }
    out += pop(badge('メラトニンが つくられる', { fill: NT.mel, size: 50, pad: 44 }), t, cue(4) + L4 * 0.35, 1500, 790);
    return out;
  },
});

// 4. 体内時計のはたらきで、昼は少なく、夜に多い
SCENES.push({
  id: 'daynight',
  draw(t) {
    let out = paperBg() + topBadge();
    const L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2);
    // A ねむりと目ざめのリズム
    const aO = win(t, cue(0), cue(1) - 0.2, 0.4);
    if (aO > 0) {
      let a = pop(badge('メラトニン', { fill: NT.mel, size: 60, pad: 50 }), t, cue(0) + 0.1, 960, 250);
      a += pop(`<circle r="120" fill="${NT.night}"/>` + g(moonI(60), { x: -6 }) + text(0, 180, 'ねむり', { size: 56, w: 900 }), t, cue(0) + L0 * 0.25, 620, 520);
      a += pop(`<circle r="120" fill="${NT.day}"/>` + sunI(48) + text(0, 180, 'めざめ', { size: 56, w: 900 }), t, cue(0) + L0 * 0.45, 1300, 520);
      const ak = prog(t, cue(0) + L0 * 0.6, 0.5);
      a += g(`<path d="M 790 470 Q 960 380 1130 470 M 1104 436 L 1132 471 L 1088 478" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M 1130 570 Q 960 660 790 570 M 816 604 L 788 569 L 832 562" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + text(960, 522, 'リズム', { size: 54, w: 900, fill: C.ochre }), { o: ak });
      out += g(a, { o: aO });
    }
    // B 体内時計
    const bO = prog(t, cue(1) - 0.1, 0.5);
    if (bO > 0) {
      const hand = 90 + (t - cue(1)) * 40;
      let b = g(bodyClock(200, hand), { x: 400, y: 450 });
      b += pop(badge('たいない どけい', { fill: C.blueUi, size: 46 }), t, cue(1) + L1 * 0.55, 400, 740);
      b += pop(text(0, 0, 'やく 24じかんの リズム', { size: 44, w: 900 }), t, cue(1) + L1 * 0.2, 400, 180);
      // C 昼は少なく、夜は多い
      const cO = prog(t, cue(2) - 0.1, 0.4);
      if (cO > 0) {
        const hd = eo(prog(t, cue(2) + L2 * 0.5, 0.6)), hn = eo(prog(t, cue(2) + L2 * 0.72, 0.9));
        let c = text(960, 180, 'ちの なかの メラトニン', { size: 48, w: 900, fill: NT.mel });
        c += `<line x1="760" y1="700" x2="1160" y2="700" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
        c += `<rect x="790" y="${700 - 60 * hd}" width="140" height="${60 * hd}" rx="14" fill="${NT.melL}"/><rect x="990" y="${700 - 350 * hn}" width="140" height="${350 * hn}" rx="14" fill="${NT.mel}"/>`;
        c += g(sunI(26), { x: 860, y: 580, o: hd }) + g(`<circle r="46" fill="${NT.night}"/>` + moonI(26), { x: 1060, y: 292, o: prog(t, cue(2) + L2 * 0.72 + 0.7, 0.3) });
        c += text(860, 750, 'ひる', { size: 52, w: 900 }) + text(1060, 750, 'よる', { size: 52, w: 900 });
        c += g(text(860, 800, 'すくない', { size: 38, w: 700, fill: C.muted }), { o: hd }) + g(text(1060, 800, 'おおい', { size: 38, w: 900, fill: NT.mel }), { o: hn });
        b += g(c, { o: cO });
      }
      out += g(b, { o: bO });
    }
    out += kidShow('B', t, 1690, 840, { s: 0.5, start: cue(3) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 5. 強い光で、へる
SCENES.push({
  id: 'light',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    // 左：昼の太陽
    const n1 = 12 - 10 * eio(prog(t, cue(1) + L(1) * 0.25, L(1) * 0.6));
    const sunK = prog(t, cue(0) + L(0) * 0.45, 0.5);
    let a = `<rect x="-380" y="-250" width="760" height="500" rx="28" fill="${NT.day}" filter="url(#shadow)"/>`;
    a += pop(badge('ひるの たいよう', { fill: '#e08a00', size: 40 }), t, cue(0) + L(0) * 0.45, 110, -195);
    if (sunK > 0) {
      const rl = eo(prog(t, cue(1) - 0.2, 0.8));
      a += `<path d="M -250 -110 L ${lerp(-250, -30, rl)} ${lerp(-110, 85, rl)} L ${lerp(-250, 190, rl)} ${lerp(-110, -45, rl)} Z" fill="#fff3a0" opacity="0.55"/>`;
      a += g(sunI(54), { x: -250, y: -110, s: Math.max(back(sunK), 0.001), r: t * 10 });
    }
    a += g(faceI(84) + melRing(t, n1, 12, 138), { x: 80, y: 5 });
    a += pop(text(0, 0, 'ぐっと へる', { size: 52, w: 900, fill: C.red }), t, cue(1) + L(1) * 0.75, -190, 205);
    out += g(a, { x: 500, y: 430, o: prog(t, 0.2, 0.4) });
    // 右：夜の明かり
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      const n2 = 12 - 4 * eio(prog(t, cue(2) + L(2) * 0.4, L(2) * 0.5));
      let b = `<rect x="-380" y="-250" width="760" height="500" rx="28" fill="${NT.night}" filter="url(#shadow)"/>` + stars(3, 24).replace(/cx="([\d.]+)" cy="([\d.]+)"/g, (m, x, y) => `cx="${(+x) * 0.38 - 365}" cy="${(+y) * 0.3 - 240}"`);
      b += pop(badge('よるの あかり', { fill: '#5d6fc0', size: 40 }), t, cue(2) + 0.1, 110, -195);
      b += g(lampI(prog(t, cue(2) + L(2) * 0.2, 0.4)), { x: -250, y: -250, s: 1.2 });
      b += g(faceI(84) + melRing(t, n2, 12, 138), { x: 80, y: 5 });
      b += pop(text(0, 0, 'へる ことが ある', { size: 46, w: 900, fill: '#ffd86b' }), t, cue(2) + L(2) * 0.7, -150, 205);
      out += g(b, { x: 1420, y: 430, o: bO });
      out += pop(badge('いえの あかりくらいでも', { fill: C.ochre, size: 42 }), t, cue(3) + L(3) * 0.08, 1420, 740, { end: cue(4) - 0.1 });
      out += pop(badge('ひとに よって ちがう', { fill: C.accent, size: 42 }), t, cue(3) + L(3) * 0.6, 500, 740, { end: cue(4) - 0.1 });
    }
    out += pop(badge('よるに あかるい ひかり → ねむく なりにくい ことが ある', { fill: NT.mel, size: 46, pad: 44 }), t, cue(4) + L(4) * 0.2, 960, 760);
    return out;
  },
});

// 6. 目のおくの細胞は、青い光に反応しやすい
SCENES.push({
  id: 'blue',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    const Y = 400, EX = 520, CX = 1000, KX = 1480;
    out += pop(eyeIcon(1.3), t, 0.2, EX, Y);
    out += pop(text(0, 0, 'め', { size: 50, w: 900 }), t, 0.5, EX, Y + 175);
    // 光：赤 → 緑 → 青 の順に目に入る
    const cols = [LIGHT.red, LIGHT.green, LIGHT.blue], ts = [cue(1) - 1.6, cue(1) - 0.6, cue(1) + L(1) * 0.3];
    let flash = 0, sig = '';
    cols.forEach((col, i) => {
      const k = prog(t, ts[i], 0.8);
      if (k > 0 && k < 1) out += `<line x1="${lerp(40, EX - 190, k) - 70}" y1="${Y}" x2="${lerp(40, EX - 190, k)}" y2="${Y}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="0.45"/>` + ballG(lerp(40, EX - 190, k), Y, col, 22);
      const s = prog(t, ts[i] + 0.8, 0.5);
      if (s > 0 && s < 1) sig += ballG(lerp(EX + 170, CX - 90, s), Y, col, 10);
      const f = win(t, ts[i] + 1.25, ts[i] + (i === 2 ? 3.4 : 1.9), 0.2) * (i === 2 ? 1 : 0.22);
      flash = Math.max(flash, f);
    });
    if (t > cue(1) + L(1) * 0.3 + 3.4) flash = Math.max(flash, 0.5 + 0.5 * Math.abs(Math.sin(t * 2.2)));
    const cO = prog(t, cue(0) + L(0) * 0.25, 0.4);
    if (cO > 0) {
      let c = `<line x1="${EX + 170}" y1="${Y}" x2="${CX - 90}" y2="${Y}" stroke="#b9c2cf" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/>` + sig;
      if (flash > 0.3) for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + t; c += `<line x1="${CX + Math.cos(a) * 100}" y1="${Y + Math.sin(a) * 100}" x2="${CX + Math.cos(a) * (112 + 30 * flash)}" y2="${Y + Math.sin(a) * (112 + 30 * flash)}" stroke="${LIGHT.blue}" stroke-width="9" stroke-linecap="round" opacity="${flash}"/>`; }
      c += `<circle cx="${CX}" cy="${Y}" r="${130 * flash}" fill="${LIGHT.blue}" opacity="${0.4 * flash}" filter="url(#glow)"/>`;
      c += g(`<path d="M -70 -20 C -76 -70 -20 -90 20 -74 C 70 -80 92 -30 76 10 C 86 56 30 84 -10 70 C -56 82 -92 30 -70 -20 Z" fill="${mix('#f3d9a4', '#7fb2ff', flash)}" stroke="${mix('#d9a441', '#2f6fd6', flash)}" stroke-width="8"/><circle r="26" fill="${mix('#d9a441', '#2f6fd6', flash)}"/>`, { x: CX, y: Y, s: 1 + 0.1 * flash });
      c += text(CX, Y + 175, 'ひかりを かんじる', { size: 40, w: 900 }) + text(CX, Y + 225, 'さいぼう', { size: 40, w: 900 });
      out += g(c, { o: cO });
    }
    const kO = prog(t, cue(0) + L(0) * 0.6, 0.4);
    if (kO > 0) {
      let c = `<path d="M ${CX + 110} ${Y} H ${KX - 190} M ${KX - 216} ${Y - 24} L ${KX - 188} ${Y} L ${KX - 216} ${Y + 24}" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
      c += text((CX + KX) / 2 - 10, Y - 62, 'しらせる', { size: 38, w: 900, fill: C.ochre });
      c += g(bodyClock(120, 60 + t * 20), { x: KX, y: Y }) + text(KX, Y + 175, 'たいない どけい', { size: 44, w: 900 });
      out += g(c, { o: kO });
    }
    out += pop(badge('あおい ひかりに はんのう しやすい', { fill: C.blue, size: 50, pad: 44 }), t, cue(1) + L(1) * 0.3 + 1.3, 1130, 170);
    out += kidShow('S', t, 230, 1040, { s: 0.5, start: cue(2) - 0.5, n: 0, side: 'right', end: cue(3) + 0.2 });
    // 白いLED
    const lO = prog(t, cue(3) + 0.1, 0.4);
    if (lO > 0) {
      let c = `<path d="M -50 -30 Q -50 -96 0 -96 Q 50 -96 50 -30 Q 50 0 30 16 V 40 H -30 V 16 Q -50 0 -50 -30 Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="-30" y="40" width="60" height="34" rx="6" fill="#8a8f99"/><circle cx="0" cy="-34" r="90" fill="#eaf2ff" opacity="0.7" filter="url(#glow)"/>`;
      c += text(0, 118, 'しろい LED', { size: 40, w: 900 });
      out += g(c, { x: 170, y: 640, o: lO });
      for (let i = 0; i < 5; i++) { const u = ((t - cue(3)) * 0.45 + i / 5) % 1; out += g(ballG(lerp(210, EX - 150, u), lerp(590, Y + 40, u), i % 2 ? '#ffffff' : LIGHT.blue, i % 2 ? 9 : 14), { o: lO * Math.sin(Math.PI * u) }); }
      out += pop(badge('ねむりや たいないどけいを みだすのでは？ と いわれている', { fill: C.blueUi, size: 42, pad: 40 }), t, cue(3) + L(3) * 0.5, 1060, 740);
    }
    return out;
  },
});

// 7. 季節のリズムにも関わる
SCENES.push({
  id: 'season',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    // 1年の輪
    const X = 440, Y = 450, R = 210;
    const Q = [['はる', '#f6b7c8'], ['なつ', '#8fd08a'], ['あき', '#f2a65a'], ['ふゆ', '#a9cdee']];
    let ring = `<circle r="${R + 14}" fill="#fff" filter="url(#shadow)"/>`;
    Q.forEach(([s, col], i) => {
      const a0 = -Math.PI / 2 + i * Math.PI / 2, a1 = a0 + Math.PI / 2, am = (a0 + a1) / 2;
      ring += `<path d="M 0 0 L ${Math.cos(a0) * R} ${Math.sin(a0) * R} A ${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z" fill="${col}" stroke="#fff" stroke-width="6"/>` + text(Math.cos(am) * R * 0.62, Math.sin(am) * R * 0.62, s, { size: 48, w: 900 });
    });
    ring += `<circle r="52" fill="#fff"/>` + mel(0, 0, 26);
    const ha = t * 50;
    ring += `<g transform="rotate(${ha})"><path d="M 0 ${-R - 34} l 16 26 h -32 Z" fill="${C.red}" transform="rotate(180 0 ${-R - 21})"/></g>`;
    out += pop(ring, t, 0.3, X, Y, { d: 0.5 });
    out += pop(badge('きせつの リズム', { fill: NT.mel, size: 50, pad: 44 }), t, cue(0) + L(0) * 0.5, X, 760);
    // わたり鳥
    const c1 = prog(t, cue(1) - 0.1, 0.4);
    if (c1 > 0) {
      let c = `<clipPath id="sc1"><rect x="-400" y="-150" width="800" height="230" rx="24"/></clipPath>` + card(840, 360) + `<g clip-path="url(#sc1)"><rect x="-400" y="-150" width="800" height="230" fill="#bfe3fb"/>${cloud(-200, 20, 0.5)}${cloud(260, -60, 0.4)}`;
      const bx = -330 + (t - cue(1)) * 42;
      [[0, 0], [-90, -44], [-90, 44], [-180, -88], [-180, 88]].forEach(([dx, dy], i) => { c += g(birdI(Math.sin(t * 9 + i)), { x: bx + dx + 200, y: -36 + dy, s: 0.6 }); });
      c += `</g>` + text(0, 128, 'わたりどりが わたる じき', { size: 46, w: 900 });
      out += g(c, { x: 1340, y: 290, o: c1, s: lerp(0.95, 1, eo(c1)) });
    }
    const c2 = prog(t, cue(1) + L(1) * 0.5, 0.4);
    if (c2 > 0) {
      let c = card(840, 290) + `<rect x="-400" y="-125" width="800" height="170" rx="24" fill="#dff0d0"/><path d="M -400 10 H 400 V 21 Q 400 45 376 45 H -376 Q -400 45 -400 21 Z" fill="#8fd08a"/>`;
      c += g(sheepI(), { x: -110, y: 20, s: 1.25 }) + g(sheepI(), { x: 110, y: 22 + Math.abs(Math.sin(t * 5)) * -10, s: 0.62 });
      c += text(0, 96, 'どうぶつが こどもを うむ きせつ', { size: 46, w: 900 });
      out += g(c, { x: 1340, y: 650, o: c2, s: lerp(0.95, 1, eo(c2)) });
    }
    return out;
  },
});

// 8. 正解と、みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'あたまで ねむく なる もとが ふえる', { size: 52, w: 900, anchor: 'start' }) + g(mel(0, 0, 30), { x: 540 }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['もとは メラトニン', NT.mel], ['ひるは すくなく よるは おおい', C.blueUi], ['つよい ひかりで へる', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dim = `<circle r="46" fill="${NT.night}"/>` + g(moonI(24), { x: -2 });
      const bright = `<circle r="46" fill="#fff3b0"/>` + tabletI(0.62);
      const q = `<circle r="44" fill="${NT.mel}"/>` + text(0, 4, '？', { size: 56, w: 900, fill: '#fff' });
      const clk = `<circle r="44" fill="#fff" stroke="${C.ink}" stroke-width="6"/><path d="M 0 -26 V 0 L 18 12" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
      const items = [
        [dim, 'ねる まえの 1じかん、へやを すこし くらく', C.ink],
        [bright, 'べつの ひは、あかるい まま テレビや タブレット', C.ink],
        [q, 'ねむく なるまでの じかんを くらべよう', C.ink],
        [clk, 'ねる じこくは、どちらも いつもと おなじ', C.red],
        [g(mel(0, 0, 34)), 'ねむく なったら メラトニンを おもいだそう', C.ink],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(80, 2, s, { size: 42, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 220, 320 + i * 110);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1640, 300, { s: 0.7 });
      // くらべる2つの夜
      let c1 = `<rect x="-190" y="-90" width="380" height="180" rx="24" fill="${NT.night}" filter="url(#shadow)"/>` + g(moonI(30), { x: -130, y: -36 }) + g(faceI(50, 'sleep'), { x: 30, y: 10 }) + zzz(90, -20, t, 1, '#e3e9ff', 0.7);
      b += pop(c1, t, cue(1) + (cueE(1) - cue(1)) * 0.6, 1610, 500);
      let c2 = `<rect x="-190" y="-90" width="380" height="180" rx="24" fill="#fff3b0" filter="url(#shadow)"/>` + g(tabletI(1), { x: -100, y: 20 }) + g(faceI(50, 'open'), { x: 60, y: 10 });
      b += pop(c2, t, cue(2) + (cueE(2) - cue(2)) * 0.4, 1610, 710);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 9. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「よるに ねむく なる わけ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR), 372, face(kR));
    out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
    return out;
  },
});
// ---------- 描く ----------
const svg = document.getElementById('stage');
const capEl = document.querySelector('#cap span');
function sceneDur(i) { return window.TL ? TL.scenes[i].dur : 10; }
function show(i, t) {
  const sc = SCENES[i];
  const D = sceneDur(i);
  NOW = { i, t };
  const edge = i === 0 ? 1 - prog(t, D - 0.3, 0.3) : i === SCENES.length - 1 ? prog(t, 0, 0.3) : Math.min(prog(t, 0, 0.3), 1 - prog(t, D - 0.3, 0.3));
  svg.innerHTML = DEFS + sc.draw(t) + (edge < 1 ? `<rect width="1920" height="1080" fill="${C.paper}" opacity="${1 - edge}"/>` : '');
  const L = SL().find(l => l.who === 'N' && l.text && t >= l.start - 0.15 && t < l.end + 0.35);
  capEl.textContent = L ? L.text : '';
  capEl.className = sc.night ? 'night' : '';
  capEl.style.opacity = L ? String(win(t, L.start - 0.15, L.end + 0.35, 0.15)) : '0';
}
window.sceneDur = sceneDur;
window.SCENES = SCENES;
window.show = show;
window.TOTAL = SCENES.reduce((a, s, i) => a + sceneDur(i), 0);
