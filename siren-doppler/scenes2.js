// みのまわり図鑑 動画「きゅうきゅうしゃが とおりすぎると、どうして サイレンの おとが かわるの？」
// 出どころ：everyday-trivia trivia/ambulance-siren-doppler.md（メモ：ideas/notes/siren-doppler.md）
// 色の約束：おとの なみ＝むらさき、たかい おと＝あか、ひくい おと＝あお。きゅうきゅうしゃは しろい くるまに あかい せんと あかい ランプ

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}

// ---------- サイレンの道具 ----------
const SD = {
  snd: '#7a5cc0', sndSoft: '#e6defa', hi: '#e04a36', hiSoft: '#fbe0db', lo: '#2f6fd0', loSoft: '#dbe7fa',
  road: '#8b939b', roadLn: '#f3f0e6', walk: '#e2d9c6', curb: '#bfb49c',
  amb: '#ffffff', ambLn: '#aab3bc', glass: '#bfe0f2', pi: '#d08a1e', po: '#3f8f6a',
  skin: '#f6d6bd', skinLn: '#d9a888', hair: '#4b3226',
};
// きゅうきゅうしゃ（みぎむき。まえが みぎ）。あしもと（タイヤの した）の まん中が 0,0。はば 300、たかさ 215 くらい。
//   roll: タイヤの まわった かくど（ラジアン）、flash: ランプの ひかり 0〜1、rider: まどの なかに のっている ひとを かく
// サイレン（やねの あかい ランプ）の まん中は SIREN = [10, -203]
const SIREN = [10, -203];
function ambulance(t, { roll = 0, flash = 1, rider = false } = {}) {
  const wheel = x => `<g transform="translate(${x} -30)"><circle r="30" fill="#2b2f33"/><circle r="14" fill="#c9ced4"/><g transform="rotate(${(roll * 180 / Math.PI) % 360})"><path d="M -12 0 L 12 0 M 0 -12 L 0 12" stroke="#7d868f" stroke-width="5" stroke-linecap="round"/></g></g>`;
  const blink = 0.5 + 0.5 * Math.sin(t * 13);
  let s = '';
  // ランプ
  s += flash > 0 ? `<circle cx="${SIREN[0]}" cy="${SIREN[1]}" r="46" fill="${C.red}" opacity="${(0.5 * flash * blink).toFixed(2)}" filter="url(#soft)"/>` : '';
  s += `<rect x="-22" y="-216" width="64" height="28" rx="10" fill="${mix('#b8352a', '#ff5a44', flash * blink)}"/><rect x="-14" y="-211" width="18" height="8" rx="4" fill="#fff" opacity="0.6"/>`;
  // くるまの はこ
  s += `<path d="M -150 -42 L -150 -170 Q -150 -190 -130 -190 L 66 -190 Q 94 -190 108 -168 L 138 -118 Q 150 -108 150 -90 L 150 -42 Z" fill="${SD.amb}" stroke="${SD.ambLn}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<rect x="-148" y="-104" width="296" height="18" fill="${C.red}"/>`;
  s += `<path d="M 74 -176 L 92 -176 Q 100 -176 104 -168 L 128 -124 L 74 -124 Z" fill="${SD.glass}" stroke="${SD.ambLn}" stroke-width="4" stroke-linejoin="round"/>`;
  if (rider) {
    // おおきな まどと、のっている ひと
    s += `<rect x="-96" y="-178" width="150" height="62" rx="10" fill="${SD.glass}" stroke="${SD.ambLn}" stroke-width="4"/>`;
    s += `<clipPath id="ambw"><rect x="-96" y="-178" width="150" height="62" rx="10"/></clipPath><g clip-path="url(#ambw)"><rect x="-44" y="-128" width="48" height="30" rx="12" fill="#7fa9c9"/><circle cx="-20" cy="-146" r="19" fill="${SD.skin}"/><path d="M -39 -148 A 19 19 0 0 1 -1 -148 Q -8 -156 -20 -155 Q -34 -154 -39 -148 Z" fill="${SD.hair}"/><circle cx="-10" cy="-145" r="2.4" fill="${SD.hair}"/><circle cx="-22" cy="-145" r="2.4" fill="${SD.hair}"/><path d="M -20 -137 Q -15 -133 -10 -137" fill="none" stroke="#b36a5e" stroke-width="2.2" stroke-linecap="round"/></g>`;
  } else {
    s += `<rect x="-52" y="-176" width="104" height="52" rx="9" fill="${SD.glass}" stroke="${SD.ambLn}" stroke-width="4"/>`;
  }
  s += `<line x1="-104" y1="-186" x2="-104" y2="-46" stroke="${SD.ambLn}" stroke-width="4"/><line x1="62" y1="-120" x2="62" y2="-46" stroke="${SD.ambLn}" stroke-width="4"/>`;
  s += `<rect x="134" y="-62" width="22" height="18" rx="6" fill="#9aa3ac"/><circle cx="141" cy="-76" r="8" fill="#ffe27a" stroke="${SD.ambLn}" stroke-width="3"/><rect x="-156" y="-60" width="12" height="16" rx="4" fill="#d9534a"/>`;
  s += wheel(-88) + wheel(86);
  return s;
}
// うごく おとの もとから 出る なみの わ。(sx, sy) は いまの おとの もと。v: もとの はやさ（みぎへ）、c: おとの はやさ、T: わを 出す あいだ
//   わの まん中は「出した ときに いた ばしょ」なので、まえ（みぎ）は つまり、うしろ（ひだり）は ひろがる。
function dopRings(sx, sy, t, { v = 100, c = 300, T = 0.6, maxR = 900, col = SD.snd, w = 7, o = 1, dots = 0, since = 1e9 } = {}) {
  if (o <= 0) return '';
  let out = '';
  const ph = ((t % T) + T) % T;
  for (let j = 0; j * T + ph < maxR / c; j++) {
    const age = j * T + ph; if (age > since) break;
    const r = c * age, k = 1 - r / maxR, cx = sx - v * age;
    out += `<circle cx="${cx.toFixed(1)}" cy="${sy}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${(o * k).toFixed(2)}"/>`;
    if (dots > 0 && age > 0.05) out += `<circle cx="${cx.toFixed(1)}" cy="${sy}" r="9" fill="${SD.snd}" stroke="#fff" stroke-width="3" opacity="${(dots * Math.min(1, k * 2.2)).toFixed(2)}"/>`;
  }
  return out;
}
// まえ＝あか、うしろ＝あお の ぬりわけ（x を まん中に）
const hiLoGrad = (id, x, k = 1) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x - 260}" y1="0" x2="${x + 260}" y2="0"><stop offset="0" stop-color="${mix(SD.snd, SD.lo, k)}"/><stop offset="0.5" stop-color="${SD.snd}"/><stop offset="1" stop-color="${mix(SD.snd, SD.hi, k)}"/></linearGradient>`;
const clipTop = (id, yMax, inner) => `<clipPath id="${id}"><rect x="0" y="0" width="1920" height="${yMax}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
// どうろ（y0〜y1）。off: ながれた きょり（みぎへ すすむと ひだりへ ながれる）
function roadBand(y0, y1, off = 0) {
  let s = `<rect x="0" y="${y0}" width="1920" height="${y1 - y0}" fill="${SD.road}"/>`;
  const ym = (y0 + y1) / 2, m = ((off % 240) + 240) % 240;
  for (let x = -240 - m; x < 2000; x += 240) s += `<rect x="${x.toFixed(1)}" y="${ym - 6}" width="120" height="12" rx="6" fill="${SD.roadLn}" opacity="0.9"/>`;
  return s;
}
// まちなみ（いえと き）。base: じめんの たかさ、off: ながれた きょり
const TOWN = [[120, 'h', 1.0, '#f4ead8', '#c0624c'], [330, 't', 1.0], [520, 'h', 1.25, '#e9eef2', '#5d7fa8'], [760, 't', 0.8], [900, 'h', 0.9, '#f7e3c9', '#7a8f5a'], [1120, 't', 1.1], [1300, 'h', 1.15, '#f4ead8', '#b8763c'], [1540, 'h', 0.9, '#e9eef2', '#c0624c'], [1720, 't', 0.9], [1900, 'h', 1.2, '#f7e3c9', '#5d7fa8'], [2140, 't', 1.0], [2300, 'h', 1.0, '#f4ead8', '#7a8f5a']];
function town(base, off = 0, sc = 1) {
  let s = '';
  TOWN.forEach(([x, k, z, a, b]) => {
    const px = (((x - off) % 2480) + 2480) % 2480 - 280;
    s += k === 'h' ? house(px, base, z * sc * 1.5, a, b) : tree(px, base, z * sc * 1.3);
  });
  return s;
}
// サイレンの そばの ちいさな わ（おとが 出ている しるし）
const sirenArcs = (x, y, t, { s = 1, col = SD.snd, o = 1 } = {}) => o <= 0 ? '' : [0, 1, 2].map(i => { const u = (t * 1.1 + i / 3) % 1, r = (26 + u * 60) * s; return [-1, 1].map(d => `<path d="M ${x + d * r * 0.62} ${y - r * 0.78} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x + d * r * 0.62} ${y + r * 0.78}" fill="none" stroke="${col}" stroke-width="${6 * s}" stroke-linecap="round" opacity="${(o * (1 - u)).toFixed(2)}"/>`).join(''); }).join('');
// よこむきの みみ（まん中が 0,0）
const earBig = (s = 1) => `<g transform="scale(${s})"><path d="M -10 -110 Q 80 -120 86 -20 Q 90 40 40 70 Q 20 84 18 110 Q 10 132 -14 124 Q -34 114 -24 86 Q -10 60 10 44 Q 40 20 36 -20 Q 30 -64 -12 -62 Q -44 -58 -46 -24" fill="${SD.skin}" stroke="${SD.skinLn}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M -6 -36 Q 14 -38 14 -12 Q 12 6 -4 10" fill="none" stroke="${SD.skinLn}" stroke-width="6" stroke-linecap="round"/><ellipse cx="-14" cy="18" rx="12" ry="16" fill="#c98a74"/></g>`;
// かんたんな ひと（あしもとが 0,0、たかさ 120 くらい）
const person = (s = 1, { shirt = '#e0715f', pants = '#35657f', hair = SD.hair, hat = null } = {}) => `<g transform="scale(${s})"><rect x="-13" y="-28" width="10" height="28" rx="5" fill="${pants}"/><rect x="3" y="-28" width="10" height="28" rx="5" fill="${pants}"/><rect x="-18" y="-76" width="36" height="54" rx="12" fill="${shirt}"/><circle cx="0" cy="-98" r="24" fill="${SD.skin}"/><path d="M -24 -100 A 24 24 0 0 1 24 -100 Q 0 -114 -24 -100 Z" fill="${hair}"/>${hat ? `<rect x="-17" y="-146" width="34" height="30" rx="3" fill="${hat}"/><rect x="-28" y="-120" width="56" height="8" rx="4" fill="${hat}"/>` : ''}</g>`;
// きしゃ（みぎむき）。レールの うえ、まん中が 0,0
function loco(roll = 0) {
  const wh = (x, r) => `<g transform="translate(${x} ${-r})"><circle r="${r}" fill="#3a2a22"/><circle r="${r - 7}" fill="#a8482f"/><g transform="rotate(${(roll * 30 / r * 180 / Math.PI) % 360})"><path d="M ${-r + 8} 0 L ${r - 8} 0 M 0 ${-r + 8} L 0 ${r - 8}" stroke="#3a2a22" stroke-width="5"/></g><circle r="6" fill="#3a2a22"/></g>`;
  let s = `<rect x="-132" y="-58" width="262" height="16" rx="4" fill="#7a2f22"/>`;
  s += `<rect x="-40" y="-128" width="164" height="74" rx="30" fill="#3d5a4c"/><rect x="96" y="-128" width="12" height="74" fill="#c9a24a"/><rect x="10" y="-128" width="10" height="74" fill="#c9a24a"/>`;
  s += `<rect x="-132" y="-156" width="94" height="102" rx="6" fill="#2f4a3e"/><rect x="-116" y="-140" width="50" height="40" rx="6" fill="${SD.glass}"/><rect x="-142" y="-168" width="114" height="14" rx="5" fill="#22352c"/>`;
  s += `<rect x="78" y="-182" width="26" height="58" fill="#22352c"/><rect x="70" y="-194" width="42" height="14" rx="4" fill="#22352c"/><circle cx="34" cy="-130" r="17" fill="#c9a24a"/>`;
  s += `<path d="M 130 -58 L 166 -8 L 130 -8 Z" fill="#7a2f22"/>`;
  s += wh(-78, 34) + wh(0, 34) + wh(88, 22);
  const a = roll * 30 / 34; s += `<line x1="${-78 + Math.cos(a) * 18}" y1="${-34 + Math.sin(a) * 18}" x2="${Math.cos(a) * 18}" y2="${-34 + Math.sin(a) * 18}" stroke="#c9ced4" stroke-width="7" stroke-linecap="round"/>`;
  return s;
}
// やねの ない かしゃと、がっきを ふく ひと（みぎむき）。レールの うえ、まん中が 0,0。がっきの さき（おとの もと）は HORN = [84, -196]
const HORN = [84, -196];
function wagon(roll = 0, t = 0) {
  const wh = x => `<g transform="translate(${x} -20)"><circle r="20" fill="#3a2a22"/><circle r="13" fill="#a8482f"/><g transform="rotate(${(roll * 30 / 20 * 180 / Math.PI) % 360})"><path d="M -12 0 L 12 0 M 0 -12 L 0 12" stroke="#3a2a22" stroke-width="4"/></g></g>`;
  let s = `<rect x="-120" y="-58" width="240" height="18" rx="4" fill="#7a5a3a"/><rect x="-120" y="-88" width="240" height="32" rx="4" fill="#a9825a"/>`;
  for (let x = -90; x <= 90; x += 45) s += `<line x1="${x}" y1="-88" x2="${x}" y2="-58" stroke="#7a5a3a" stroke-width="4"/>`;
  // ふく ひと
  const sw = Math.sin(t * 6) * 1.5;
  s += g(person(1.25, { shirt: '#4a4f6a', pants: '#2f3340', hat: '#2b2b33' }), { x: -6, y: -84 });
  s += `<g transform="rotate(${sw} 20 -196)"><path d="M 22 -200 L 60 -202 L 86 -222 L 86 -170 L 60 -190 L 22 -192 Z" fill="#d9a93a" stroke="#a87a1e" stroke-width="3" stroke-linejoin="round"/></g>`;
  s += `<path d="M 8 -168 Q 24 -176 30 -194" fill="none" stroke="#4a4f6a" stroke-width="11" stroke-linecap="round"/><circle cx="30" cy="-194" r="8" fill="${SD.skin}"/>`;
  s += wh(-74) + wh(74);
  return s;
}
const OPTS = [['①', 'おとの なみが、まえで つまり うしろで ひろがる'], ['②', 'うんてんする ひとが、ひくい おとに きりかえる'], ['③', 'とおく なると、おとが つかれて ひくく なる']];
// おんぷ
const note = (col = SD.snd, s = 1) => `<g transform="scale(${s})"><ellipse cx="-8" cy="14" rx="14" ry="10" fill="${col}" transform="rotate(-20 -8 14)"/><rect x="3" y="-34" width="6" height="48" fill="${col}"/><path d="M 9 -34 Q 30 -28 26 -6 Q 22 -20 9 -20 Z" fill="${col}"/></g>`;

// 1. つかみ：ピーポーが、とおりすぎた とたんに ひくく なる
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(3), c3 = cue(4);
    const tm = cueE(1) - 0.6, t0 = c0 + 2.4, v = 1220 / (tm - t0), ax = -260 + v * (t - t0);
    let out = skyRect('skh', 0) + cloud(300 + t * 6, 190, 0.9) + cloud(1500 - t * 4, 150, 0.7, '#fff', 0.85);
    out += `<rect x="0" y="548" width="1920" height="20" fill="#9fcf8e"/>` + town(556, 0);
    out += roadBand(562, 726) + `<rect x="0" y="726" width="1920" height="354" fill="${SD.walk}"/><rect x="0" y="726" width="1920" height="12" fill="${SD.curb}"/>`;
    // きゅうきゅうしゃ（ひだりから みぎへ。まえが みぎ）
    const AY = 700, sx = ax + SIREN[0] * 1.25, sy = AY + SIREN[1] * 1.25;
    const passed = prog(t, tm, 0.25), col = mix(SD.hi, SD.lo, passed);
    out += g(ambulance(t, { roll: ax / 37.5 }), { x: ax, y: AY, s: 1.25 });
    out += sirenArcs(sx, sy, t, { s: 1.1, col, o: ax > -200 && ax < 2100 ? 0.9 : 0 });
    // ピーポー（くる とき＝あか、いった あと＝あお）
    const px = clamp(ax + 10, 190, 1730), pO = prog(t, c0 + 0.7, 0.5) * (ax < -150 ? 0.6 : 1) * (1 - prog(ax, 1900, 200));
    out += g(`<rect x="-150" y="-46" width="300" height="92" rx="46" fill="#fff" opacity="0.92"/>` + ctext(0, 3, 'ピーポー', { size: 56, w: 900, fill: col }), { x: px, y: lerp(330, 366, passed), o: pO, s: 1 + 0.04 * Math.sin(t * 9) });
    // こどもたち（ほどうで 見ている。目で おいかける）
    const look = [clamp((ax - 935) / 400, -1, 1) * 7, -5];
    out += kidShow('B', t, 1010, 846, { s: 0.42, start: 0.4, n: 1, bubble: false, look });
    out += kidShow('S', t, 860, 846, { s: 0.42, start: 0.2, n: 0, side: 'left', look });
    // たかい → ひくい
    out += pop(lab(0, 0, 'くる とき：たかい ピーポー', 1, { col: SD.hi, size: 40 }) + g(note(SD.hi, 1.1), { x: -330, y: -36 }), t, c2 + 0.2, 500, 200);
    out += pop(lab(0, 0, 'いった あと：ひくい ピーポー', 1, { col: SD.lo, size: 40 }) + g(note(SD.lo, 1.1), { x: 356, y: 30 }), t, c2 + 2.2, 1380, 200);
    out += g(arrow2(872, 200, 990, 200, C.ink, 9), { o: prog(t, c2 + 1.6, 0.3) });
    out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` }), t, c3 + 0.6, 960, 345);
    // 題名
    const tt0 = cueE(4) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="88" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">きゅうきゅうしゃが とおりすぎると</text>`, { x: 960, y: 330, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="88" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${SD.snd}">サイレンの おと</tspan>が かわるの？</text>`, { x: 960, y: 470, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(g(ambulance(t, {}), { s: 1.1 }) + sirenArcs(SIREN[0] * 1.1, SIREN[1] * 1.1, t, { s: 1.2 }), t, tt0 + 1.6, 960, 830);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'とおりすぎると、どうして おとが ひくく なる？';
    out += pop(text(0, 0, q, { size: fit(q, 1300, 60, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(ambulance(t, {}), { s: 0.8, y: 80 }) + sirenArcs(SIREN[0] * 0.8, 80 + SIREN[1] * 0.8, t, { s: 0.9 }) + text(150, -150, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1620, 400);
    out += kidShow('B', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 640, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. おとは くうきの ふるえ。1びょうに とどく ふるえが おおいと たかい、すくないと ひくい
SCENES.push({
  id: 'wave',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    // A くうきの つぶが つぎつぎに ゆれて、みみまで とどく
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('おとは くうきの ふるえ', { fill: SD.snd, size: 52, pad: 44 }), t, c0 + 0.2, 960, 200);
      a += g(ambulance(t, {}), { x: 260, y: 700, s: 1.2 });
      const X0 = 470, X1 = 1400, tw0 = c0 + 2.6, vf = 330, front = X0 + (t - tw0) * vf, lam = 150;
      for (let r = 0; r < 6; r++) for (let x = X0; x <= X1; x += 31) {
        const act = clamp((front - x) / 60), ph = (x / lam) * Math.PI * 2 - (t - tw0) * (vf / lam) * Math.PI * 2;
        const dx = act * 17 * Math.sin(ph), dn = act * (0.5 - 0.5 * Math.cos(ph));
        a += `<circle cx="${(x + dx + (r % 2) * 14).toFixed(1)}" cy="${380 + r * 44}" r="9" fill="${mix('#a9bccb', SD.snd, dn)}"/>`;
      }
      a += sirenArcs(260 + SIREN[0] * 1.2, 700 + SIREN[1] * 1.2, t, { s: 1.2, o: prog(t, c0 + 2.0, 0.3) });
      a += g(earBig(1.2), { x: 1560, y: 500 });
      a += g(text(0, 0, 'みみ', { size: 44, w: 900 }), { x: 1570, y: 690 });
      a += tag(900, 362, 900, 290, 'くうきの つぶ', prog(t, c0 + 1.2, 0.3), { col: '#6f8799', size: 38 });
      const hear = prog(t, tw0 + (X1 - X0) / vf, 0.3);
      a += sirenArcs(1470, 500, t, { s: 0.8, o: hear * 0.9 }) + pop(lab(0, 0, 'きこえた！', 1, { col: SD.snd, size: 44 }), t, tw0 + (X1 - X0) / vf + 0.2, 1640, 330);
      a += g(arrow2(540, 690, 1340, 690, SD.snd, 10) + ctext(940, 740, 'つぎつぎに ゆれて とどく', { size: 40, w: 900, fill: SD.snd }), { o: prog(t, c0 + 4.4, 0.4) });
      out += g(a, { o: aO });
    }
    // B ふるえの かず：おおいと たかい、すくないと ひくい
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(badge('1びょうに とどく ふるえの かず', { fill: C.ink, size: 46, pad: 40 }), t, c1, 960, 190);
      const lane = (y, gap, col, soft, name, cnt, st) => {
        const k = prog(t, st, 0.4); if (k <= 0) return '';
        let s = `<rect x="330" y="${y - 84}" width="1010" height="168" rx="30" fill="${soft}"/>`;
        s += `<clipPath id="ln${y}"><rect x="340" y="${y - 84}" width="990" height="168"/></clipPath><g clip-path="url(#ln${y})">`;
        const sp = 230, m = ((t * sp) % gap + gap) % gap;
        for (let x = 330 - gap + m; x < 1350; x += gap) s += `<path d="M ${(x - 14).toFixed(1)} ${y - 56} Q ${(x + 16).toFixed(1)} ${y} ${(x - 14).toFixed(1)} ${y + 56}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>`;
        s += `</g>`;
        // みみに とどく たびに ひかる
        const since = (((t * sp) - (1340 - 330)) % gap + gap) % gap / sp, fl = Math.exp(-since * 9);
        s += `<circle cx="1420" cy="${y}" r="${78 + fl * 14}" fill="${col}" opacity="${(0.12 + 0.3 * fl).toFixed(2)}"/>` + g(earBig(0.62), { x: 1424, y });
        s += g(badge(name, { fill: col, size: 44 }), { x: 180, y });
        s += g(ctext(1700, y - 26, cnt, { size: 40, w: 900, fill: col }) + ctext(1700, y + 30, 'とどく', { size: 40, w: 900, fill: col }), {});
        return g(s, { o: k });
      };
      b += lane(410, 78, SD.hi, SD.hiSoft, 'たかい おと', 'たくさん', c1 + 2.6);
      b += lane(660, 190, SD.lo, SD.loSoft, 'ひくい おと', 'すこし', c1 + 5.0);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. サイレンは、きまった たかさの ピーと ポーを くりかえしている
SCENES.push({
  id: 'pipo',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const AX = 400, AY = 720, S = 1.45;
    out += pop(g(ambulance(t, {}), { s: S }), t, 0.2, AX, AY);
    // ピー・ポー（0.65びょうずつ）
    const P = 0.65, n = Math.floor((t - c0) / P), isPi = n % 2 === 0, u = ((t - c0) / P) % 1;
    if (t > c0) {
      const col = isPi ? SD.pi : SD.po;
      out += sirenArcs(AX + SIREN[0] * S, AY + SIREN[1] * S, t, { s: 1.3, col });
      out += g(`<rect x="-92" y="-52" width="184" height="104" rx="52" fill="#fff" stroke="${col}" stroke-width="6"/>` + ctext(0, 4, isPi ? 'ピー' : 'ポー', { size: 64, w: 900, fill: col }), { x: AX + 20, y: (isPi ? 250 : 300), s: lerp(1.12, 1, eo(clamp(u * 3))) });
    }
    // たかさの ず（ピー＝うえ、ポー＝した）
    const gO = prog(t, c0 + 1.2, 0.5);
    if (gO > 0) {
      const W = 880, H = 330, yPi = -70, yPo = 50, step = 110;
      let c = card(W, H);
      c += text(-W / 2 + 36, yPi, 'たかい', { size: 34, w: 900, fill: C.muted, anchor: 'start' }) + text(-W / 2 + 36, yPo, 'ひくい', { size: 34, w: 900, fill: C.muted, anchor: 'start' });
      const L = -W / 2 + 180, R = W / 2 - 40;
      // きまった たかさの てんせん
      const fx = prog(t, c1 + 0.4, 0.5);
      if (fx > 0) c += `<line x1="${L}" y1="${yPi}" x2="${R}" y2="${yPi}" stroke="${SD.pi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity="${fx}"/><line x1="${L}" y1="${yPo}" x2="${R}" y2="${yPo}" stroke="${SD.po}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity="${fx}"/>`;
      c += `<clipPath id="ppc"><rect x="${L}" y="${-H / 2 + 20}" width="${R - L}" height="${H - 40}"/></clipPath><g clip-path="url(#ppc)">`;
      // いまが みぎはし。ひだりへ ながれる
      const now = (t - c0) / P;
      for (let k = Math.max(0, Math.floor(now) - 7); k <= Math.floor(now); k++) {
        const x1 = R - (now - k) * step, x2 = Math.min(R, x1 + step), pi = k % 2 === 0, y = pi ? yPi : yPo, col = pi ? SD.pi : SD.po;
        c += `<rect x="${x1.toFixed(1)}" y="${y - 22}" width="${Math.max(0, x2 - x1 - 8).toFixed(1)}" height="44" rx="22" fill="${col}"/>`;
        if (x2 - x1 > 90) c += ctext((x1 + x2) / 2 - 4, y + 2, pi ? 'ピー' : 'ポー', { size: 30, w: 900, fill: '#fff' });
      }
      c += `</g>`;
      c += ctext(60, 124, 'ピー・ポー・ピー・ポー…', { size: 36, w: 900, fill: C.muted });
      out += g(c, { x: 1270, y: 370, o: gO, s: lerp(0.95, 1, eo(gO)) });
      out += pop(lab(0, 0, 'たかさは きまっている', 1, { col: C.ink, size: 40 }), t, c1 + 0.9, 1040, 156);
      out += pop(lab(0, 0, 'ずっと おなじ', 1, { col: SD.snd, size: 40 }), t, c1 + 3.4, 1540, 156);
    }
    out += pop(lab(0, 0, 'サイレンは おとを かえていない', 1, { col: C.red, size: 46 }), t, c2 + 0.5, 1130, 730);
    out += kidShow('B', t, 1790, 850, { s: 0.38, start: c3 - 0.7, n: 0 });
    return out;
  },
});

// 5. はしりながら おとを 出すと、まえでは なみが つまり、うしろでは ひろがる（きゅうきゅうしゃを おいかけて 見る）
SCENES.push({
  id: 'bunch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const V = 112, CS = 300, T = 0.6, AX = 960, AY = 742, S = 1.3, off = V * t;
    let out = `<rect width="1920" height="1080" fill="#eaf4fb"/>` + cloud(1500 - off * 0.15, 170, 0.7) + cloud(2300 - off * 0.15, 240, 0.6);
    out += `<rect x="0" y="690" width="1920" height="20" fill="#9fcf8e"/>` + g(town(700, off, 0.62), { o: 0.9 });
    out += roadBand(706, 808, off) + `<rect x="0" y="808" width="1920" height="272" fill="${SD.walk}"/><rect x="0" y="808" width="1920" height="10" fill="${SD.curb}"/>`;
    const sx = AX + SIREN[0] * S, sy = AY + SIREN[1] * S;
    const colK = prog(t, c2 - 0.2, 0.8);
    out += hiLoGrad('bg5', sx, colK);
    out += clipTop('cl5', 806, dopRings(sx, sy, t, { v: V, c: CS, T, maxR: 1050, col: 'url(#bg5)', w: 8, o: 0.95, dots: prog(t, c1 - 0.2, 0.4) }));
    out += g(ambulance(t, { roll: off / 39 }), { x: AX, y: AY, s: S });
    // すすむ むき
    out += g(arrow2(1190, 762, 1380, 762, '#fff', 12) + ctext(1285, 728, 'すすむ', { size: 34, w: 900, fill: '#fff' }), { o: prog(t, c0 + 0.6, 0.4) });
    out += pop(badge('はしりながら おとを だす', { fill: SD.snd, size: 48, pad: 42 }), t, c0 + 0.3, 960, 190, { end: c2 - 0.1 });
    // なみを 出した ばしょ（うしろに のこる）
    const dO = win(t, c1 + 0.6, c2 - 0.1, 0.3);
    if (dO > 0) {
      const ph = t % T, ageA = ph + T, ageB = ph + 2 * T;
      out += g(`<line x1="${sx - V * ageA}" y1="${sy + 14}" x2="${sx - V * ageA}" y2="${sy + 64}" stroke="${SD.snd}" stroke-width="4"/>` + `<line x1="${sx - V * ageB}" y1="${sy + 14}" x2="${sx - V * ageB}" y2="${sy + 64}" stroke="${SD.snd}" stroke-width="4"/>`, { o: dO });
      out += g(lab(0, 0, 'なみを だした ばしょ', 1, { col: SD.snd, size: 36 }), { x: sx - 330, y: sy - 120, o: dO });
      out += g(`<line x1="${sx - 300}" y1="${sy - 90}" x2="${sx - V * ageB - 4}" y2="${sy - 14}" stroke="${SD.snd}" stroke-width="4" stroke-linecap="round"/>`, { o: dO });
      out += g(lab(0, 0, 'すこし まえへ すすむ', 1, { col: C.ink, size: 36 }), { x: sx + 250, y: sy - 120, o: win(t, c1 + 3.0, c2 - 0.1, 0.3) });
    }
    // まえ：つまる／うしろ：ひろがる
    out += pop(lab(0, 0, 'まえ：ぎゅっと つまる', 1, { col: SD.hi, size: 46 }), t, c2 + 1.0, 1500, 250);
    out += pop(lab(0, 0, 'うしろ：ひろがる', 1, { col: SD.lo, size: 46 }), t, c2 + 3.6, 400, 250);
    return out;
  },
});

// 6. まえの ひとには なみが たくさん とどいて たかく、うしろの ひとには すこしで ひくく きこえる
SCENES.push({
  id: 'frontback',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const tA = c0 - 0.5, tB = cueE(1) + 1.0, V = 840 / (tB - tA), CS = 3 * V, T = 0.75, S = 0.95, GY = 800;
    const tt = Math.min(t, tB), X = u => 530 + V * (u - tA), ax = X(tt);
    const XB = 170, XF = 1750;
    let out = `<rect width="1920" height="1080" fill="#eef6fb"/>` + topBadge();
    out += `<rect x="0" y="${GY}" width="1920" height="280" fill="${SD.walk}"/><rect x="0" y="${GY - 6}" width="1920" height="12" fill="${SD.curb}"/>`;
    const sx = ax + SIREN[0] * S, sy = GY + SIREN[1] * S;
    out += hiLoGrad('bg6', sx, 1);
    out += clipTop('cl6', GY - 4, dopRings(sx, sy, tt, { v: V, c: CS, T, maxR: 1500, col: 'url(#bg6)', w: 8, o: 0.95 }));
    out += g(ambulance(tt, { roll: (ax - 530) / 28.5, flash: 1 }), { x: ax, y: GY, s: S });
    out += g(arrow2(ax + 170, GY - 60, ax + 290, GY - 60, C.muted, 9), { o: 0.9 * (1 - prog(t, tB - 0.5, 0.5)) });
    // とどいた なみを かぞえる（まえ：みぎの おねえちゃん、うしろ：ひだりの おとうと）
    const arrivals = (xL, from) => {
      let n = 0, last = -9;
      for (let i = Math.floor((from - 12) / T); i * T <= tt; i++) {
        const te = i * T, arr = te + Math.abs(xL - (X(te) + SIREN[0] * S)) / CS;
        if (arr > from && arr <= tt) { n++; last = Math.max(last, arr); }
      }
      return [n, last];
    };
    const tally = (cx, n, col, soft, title, o) => {
      if (o <= 0) return '';
      let s = `<rect x="${cx - 190}" y="210" width="380" height="250" rx="26" fill="#fff" filter="url(#shadow)"/>` + ctext(cx, 252, title, { size: 34, w: 900, fill: C.ink });
      for (let i = 0; i < Math.min(n, 36); i++) s += `<circle cx="${cx - 153 + (i % 12) * 27.8}" cy="${306 + Math.floor(i / 12) * 34}" r="10" fill="${col}"/>`;
      return g(s, { o });
    };
    const [nF, lastF] = arrivals(XF, c0 + 0.4), [nB, lastB] = arrivals(XB, c0 + 0.4);
    const tO = prog(t, c0 + 0.2, 0.4);
    out += tally(1640, nF, SD.hi, SD.hiSoft, 'まえに とどいた なみ', tO);
    out += tally(280, nB, SD.lo, SD.loSoft, 'うしろに とどいた なみ', tO);
    out += pop(badge('たくさん → たかい おと', { fill: SD.hi, size: 36 }), t, c0 + 3.4, 1640, 424);
    out += pop(badge('すこし → ひくい おと', { fill: SD.lo, size: 36 }), t, c1 + 2.4, 280, 424);
    const fl = (x, y, last, col) => { const k = Math.exp(-(tt - last) * 7); return t >= tB ? '' : `<circle cx="${x}" cy="${y}" r="${60 + 26 * k}" fill="${col}" opacity="${(0.42 * k).toFixed(2)}"/>`; };
    out += fl(XF, GY - 144, lastF, SD.hi) + fl(XB, GY - 113, lastB, SD.lo);
    out += kidShow('S', t, XF, GY, { s: 0.4, start: 0, n: 0, bubble: false, look: [-7, -2], enter: 'pop' });
    out += kidShow('B', t, XB, GY, { s: 0.4, start: 0, n: 1, bubble: false, look: [7, -2], enter: 'pop' });
    out += g(lab(0, 0, 'まえ', 1, { col: SD.hi, size: 36 }), { x: XF - 10, y: 540, o: tO }) + g(lab(0, 0, 'うしろ', 1, { col: SD.lo, size: 36 }), { x: XB + 20, y: 560, o: tO });
    // ドップラーこうか
    const dk = prog(t, c2 + 0.3, 0.4);
    if (dk > 0) out += pop(`<rect x="-410" y="-78" width="820" height="156" rx="78" fill="${SD.snd}" filter="url(#shadow)"/>` + ctext(0, 4, 'ドップラーこうか', { size: 82, w: 900, fill: '#fff' }), t, c2 + 0.3, 960, 320);
    return out;
  },
});

// 7. くる あいだは たかい まま、とおりすぎる ときに ストンと さがって、あとは ひくい まま
SCENES.push({
  id: 'drop',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const tp = c1 + 1.1, V = 540 / (tp - c0), ax = 960 + V * (t - tp), X0 = 420;
    let out = paperBg() + topBadge();
    out += `<rect x="150" y="196" width="1620" height="118" rx="20" fill="${SD.road}"/>`;
    for (let x = 200; x < 1720; x += 200) out += `<rect x="${x}" y="250" width="100" height="10" rx="5" fill="${SD.roadLn}" opacity="0.9"/>`;
    const col = mix(SD.hi, SD.lo, prog(ax, 950, 20));
    out += `<clipPath id="cl7"><rect x="150" y="60" width="1620" height="254" rx="20"/></clipPath><g clip-path="url(#cl7)">` + g(ambulance(t, { roll: ax / 21 }), { x: ax, y: 302, s: 0.7 }) + `</g>`;
    out += sirenArcs(ax + SIREN[0] * 0.7, 302 + SIREN[1] * 0.7, t, { s: 0.7, col, o: ax > 200 && ax < 1700 ? 0.9 : 0 });
    // たかさの ず
    const W = 1520, H = 356, CY = 638, yHi = 562, yLo = 726;
    let c = g(card(W, H), { x: 960, y: CY });
    c += text(250, yHi, 'たかい', { size: 38, w: 900, fill: SD.hi, anchor: 'start' }) + text(250, yLo, 'ひくい', { size: 38, w: 900, fill: SD.lo, anchor: 'start' });
    c += `<line x1="960" y1="${CY - H / 2 + 16}" x2="960" y2="${CY + H / 2 - 16}" stroke="${C.line}" stroke-width="5" stroke-dasharray="10 12"/>`;
    c += ctext(960, CY + H / 2 - 30, 'めの まえ', { size: 30, w: 900, fill: C.muted });
    // まちがいの よそう：だんだん たかく？
    const wO = win(t, c0 + 1.2, c1 + 0.2, 0.3);
    if (wO > 0) {
      c += g(`<line x1="${X0}" y1="716" x2="930" y2="598" stroke="${C.muted}" stroke-width="7" stroke-dasharray="16 14" stroke-linecap="round"/>` + ctext(640, 734, 'だんだん たかく？', { size: 36, w: 900, fill: C.muted }), { o: wO });
      c += g(batsu(34), { x: 850, y: 680, o: wO * prog(t, c0 + 3.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c0 + 3.4, 0.3))) });
    }
    // きこえる たかさの せん（きゅうきゅうしゃの ま下に のびる）
    const f = x => lerp(yHi, yLo, 1 / (1 + Math.exp(-(x - 960) / 9)));
    const xe = clamp(ax, X0, 1520);
    if (ax > X0) {
      const seg = (a, b, colr) => { if (b <= a) return ''; let d = ''; for (let x = a; x <= b; x += 4) d += (d ? ' L ' : 'M ') + x + ' ' + f(x).toFixed(1); d += ` L ${b} ${f(b).toFixed(1)}`; return `<path d="${d}" fill="none" stroke="${colr}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`; };
      c += seg(X0, Math.min(xe, 960), SD.hi) + seg(960, xe, SD.lo);
      c += `<circle cx="${xe}" cy="${f(xe)}" r="16" fill="#fff" stroke="${col}" stroke-width="8"/>`;
      if (ax < 1520) c += `<line x1="${ax}" y1="318" x2="${ax}" y2="${f(xe) - 22}" stroke="${col}" stroke-width="4" stroke-dasharray="6 10" opacity="0.7"/>`;
    }
    out += c;
    out += pop(lab(0, 0, 'たかい まま', 1, { col: SD.hi, size: 40 }), t, c0 + 4.2, 660, 506);
    out += burst(1190, 640, 'ストン！', t, tp + 0.1, { col: SD.snd, size: 54 });
    out += pop(lab(0, 0, 'ひくい まま', 1, { col: SD.lo, size: 40 }), t, tp + 2.6, 1565, 672);
    // きいている おねえちゃん（みちの てまえ）
    out += kidShow('S', t, 960, 452, { s: 0.3, start: 0, n: 0, side: 'left', size: 40, look: [clamp((ax - 960) / 300, -1, 1) * 7, -6], enter: 'pop' });
    return out;
  },
});

// 8. のっている ひとには、おとは かわらない（サイレンと いっしょに うごいているから）
SCENES.push({
  id: 'rider',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    const V = 230, off = V * t, AX = 700, AY = 770, S = 2.0;
    let out = `<rect width="1920" height="1080" fill="#eaf4fb"/>` + cloud(1700 - off * 0.1, 160, 0.7) + cloud(900 - off * 0.1, 230, 0.55, '#fff', 0.8);
    out += `<rect x="0" y="706" width="1920" height="20" fill="#9fcf8e"/>` + g(town(716, off, 0.7), { o: 0.9 });
    out += roadBand(722, 830, off) + `<rect x="0" y="830" width="1920" height="250" fill="${SD.walk}"/><rect x="0" y="830" width="1920" height="10" fill="${SD.curb}"/>`;
    out += topBadge();
    out += g(ambulance(t, { roll: off / 60, rider: true }), { x: AX, y: AY, s: S });
    const sx = AX + SIREN[0] * S, sy = AY + SIREN[1] * S, rx = AX - 20 * S, ry = AY - 146 * S;
    out += sirenArcs(sx, sy, t, { s: 1.3, o: 0.9 });
    out += tag(rx, ry - 36, rx - 250, ry - 190, 'のっている ひと', prog(t, c0 + 0.6, 0.3), { col: C.ink, size: 40 });
    out += tag(sx, sy - 30, sx + 120, sy - 150, 'サイレン', prog(t, c0 + 1.4, 0.3), { col: SD.snd, size: 40 });
    out += pop(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), t, c0 + 1.8, AX + 470, 330, { end: c1 + 0.2 });
    // いっしょに、おなじ はやさで うごく
    const mO = prog(t, c1 + 0.4, 0.4);
    if (mO > 0) {
      const sl = Math.sin(t * 5) * 10;
      out += g(arrow2(sx + 60 + sl, sy + 4, sx + 220 + sl, sy + 4, SD.snd, 12) + arrow2(rx + 150 + sl, ry + 10, rx + 310 + sl, ry + 10, C.ink, 12), { o: mO });
      out += pop(lab(0, 0, 'いっしょに おなじ はやさ', 1, { col: C.ink, size: 40 }), t, c1 + 1.0, AX + 120, AY + 36);
    }
    // きこえる たかさ：ずっと おなじ
    const pO = prog(t, c1 + 2.6, 0.4);
    if (pO > 0) {
      let c = card(640, 330);
      c += ctext(0, -116, 'のっている ひとに きこえる たかさ', { size: 32, w: 900, fill: C.muted });
      const k = prog(t, c1 + 3.0, 2.4), x2 = lerp(-250, 250, k);
      c += `<line x1="-250" y1="-20" x2="250" y2="-20" stroke="${C.line}" stroke-width="6" stroke-dasharray="8 12"/><line x1="-250" y1="-20" x2="${x2}" y2="-20" stroke="${SD.snd}" stroke-width="14" stroke-linecap="round"/><circle cx="${x2}" cy="-20" r="15" fill="#fff" stroke="${SD.snd}" stroke-width="8"/>`;
      c += pop(badge('ずっと おなじ', { fill: SD.snd, size: 46, pad: 40 }), t, c1 + 3.6, 0, 80);
      out += g(c, { x: 1500, y: 360, o: pO, s: lerp(0.95, 1, eo(pO)) });
    }
    return out;
  },
});

// 9. 1845ねん オランダ：きしゃに がっきを ふく ひとを のせて たしかめた
SCENES.push({
  id: 'train',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const tp = c2 + 3.1, LX = 1000, RY = 700, S = 1.15;
    const V = 1300 / (tp - (c0 + 0.8)), wx = LX + V * (t - tp), roll = wx / 30;
    let out = `<rect width="1920" height="1080" fill="#f6ead0"/>`;
    out += `<circle cx="1560" cy="230" r="70" fill="#f3d48a" opacity="0.8"/>` + cloud(420, 210, 0.8, '#fffaf0', 0.9) + cloud(1180, 150, 0.6, '#fffaf0', 0.8);
    out += `<path d="M 0 640 Q 400 540 820 630 T 1920 600 L 1920 1080 L 0 1080 Z" fill="#cfd9a6"/>`;
    // ふうしゃ（オランダ）
    const mill = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -34 0 L -20 -120 L 20 -120 L 34 0 Z" fill="#b08a5c"/><path d="M -24 -120 L 0 -150 L 24 -120 Z" fill="#7a5a3a"/><g transform="translate(0 -124) rotate(${t * 20})"><path d="M -6 0 L -14 -100 L 14 -100 L 6 0 Z M 0 -6 L 100 -14 L 100 14 L 0 6 Z M 6 0 L 14 100 L -14 100 L -6 0 Z M 0 6 L -100 14 L -100 -14 L 0 -6 Z" fill="#f4ead8" stroke="#7a5a3a" stroke-width="4"/></g></g>`;
    out += mill(330, 600, 1.0) + mill(1640, 590, 0.75);
    out += `<rect x="0" y="${RY - 4}" width="1920" height="60" fill="#b9a780"/>`;
    for (let x = 10; x < 1920; x += 56) out += `<rect x="${x}" y="${RY + 6}" width="30" height="16" rx="3" fill="#7a5a3a"/>`;
    out += `<rect x="0" y="${RY - 2}" width="1920" height="9" fill="#6b7178"/>`;
    out += `<rect x="0" y="${RY + 56}" width="1920" height="330" fill="#d9cfa6"/>`;
    out += pop(badge('1845ねん オランダ', { fill: C.ochre, size: 46, pad: 40 }), t, c0 + 0.2, 400, 190);
    // きしゃ（みぎへ すすむ。きかんしゃが まえ）
    const hx = wx + HORN[0] * S, hy = RY + HORN[1] * S;
    const rO = prog(t, c1 + 2.2, 0.5);
    out += hiLoGrad('bg9', hx, prog(t, c2 - 0.2, 0.6));
    out += clipTop('cl9', RY - 6, dopRings(hx, hy, t, { v: V, c: V * 3, T: 0.62, maxR: 1100, col: 'url(#bg9)', w: 7, o: 0.9 * rO, since: t - (c1 + 2.2) }));
    // けむり
    const cx = wx + (290 + 91) * S, cy = RY - 196 * S;
    for (let i = 0; i < 7; i++) { const u = ((t * 0.55 + i / 7) % 1); out += `<circle cx="${(cx - u * 300 - Math.sin(i * 3 + t) * 10).toFixed(1)}" cy="${(cy - u * 150).toFixed(1)}" r="${18 + u * 40}" fill="#fff" opacity="${(0.75 * (1 - u)).toFixed(2)}"/>`; }
    out += g(`<line x1="120" y1="-50" x2="160" y2="-50" stroke="#3a2a22" stroke-width="8"/>` + wagon(roll, t) + g(loco(roll), { x: 290 }), { x: wx, y: RY, s: S });
    out += tag(wx - 10, RY - 250 * S, Math.max(wx - 150, 250), RY - 250 * S - 110, 'がっきを ふく ひと', win(t, c1 + 0.8, c2 + 0.4, 0.3), { col: C.ink, size: 38 });
    // せんろの そばで きく ひと
    const passed = prog(t, tp, 0.25), lcol = mix(SD.hi, SD.lo, passed);
    out += g(person(1.9, { shirt: '#8a5a3c', pants: '#4a3a2c', hat: '#5a4636' }), { x: LX, y: 846 });
    const lO = prog(t, c2 + 0.3, 0.4);
    out += tag(LX + 44, 716, LX + 380, 792, passed < 0.5 ? 'ちかづく おと：たかい' : 'とおざかる おと：ひくい', lO * (t > tp - 0.3 && t < tp + 0.3 ? 1 - Math.sin((t - tp + 0.3) / 0.6 * Math.PI) : 1), { col: lcol, size: 42 });
    out += g(tag(LX + 44, 700, LX + 300, 790, 'きく ひと', 1, { col: C.ink, size: 36 }), { o: win(t, c1 + 3.4, c2 + 0.2, 0.3) });
    return out;
  },
});

// 10. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['まえは つまる → たかい', SD.hi], ['うしろは ひろがる → ひくい', SD.lo], ['ドップラーこうか', SD.snd]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'おとなと いっしょに、ほどうの おくで とまる', C.ink, c1],
        [okIcon(), 'くる ときと、とおりすぎた あとを くらべる', C.ink, c2],
        [warnIcon(0.5), 'おいかけない。どうろに でない', C.red, c3],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 960, 46, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 330 + i * 130); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const p1 = win(t, c1 - 0.2, c3 - 0.1, 0.3);
      if (p1 > 0) {
        const u = ((t - c1) % 7 + 7) % 7 / 7, x = lerp(-420, 420, u), psd = x > 20;
        let q = `<clipPath id="lkq"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#lkq)"><rect x="-270" y="-270" width="540" height="430" fill="#eaf4fb"/><rect x="-270" y="-150" width="540" height="120" fill="${SD.road}"/><rect x="-270" y="-30" width="540" height="190" fill="${SD.walk}"/><rect x="-270" y="-30" width="540" height="8" fill="${SD.curb}"/>`;
        q += g(ambulance(t, { roll: x / 16 }), { x, y: -52, s: 0.55 });
        q += g(person(1.5, { shirt: '#5f8fb5', pants: '#3a4a5c' }), { x: -30, y: 140 }) + g(person(1.0, { shirt: '#5f9e86', pants: '#35657f' }), { x: 44, y: 140 });
        q += `</g>`;
        if (t > c2) q += g(lab(0, 0, psd ? 'ひくい' : 'たかい', 1, { col: psd ? SD.lo : SD.hi, size: 34 }), { x: clamp(x, -170, 170), y: -214 });
        q += ctext(0, 212, t > c2 ? 'くる とき と いった あと' : 'どうろから はなれて とまる', { size: 36, w: 900, fill: C.ink });
        p += g(q, { o: p1 });
      }
      const p2 = prog(t, c3 - 0.1, 0.3);
      if (p2 > 0) {
        let q = `<clipPath id="lkq2"><rect x="-270" y="-270" width="540" height="390" rx="20"/></clipPath><g clip-path="url(#lkq2)"><rect x="-270" y="-270" width="540" height="390" fill="#eaf4fb"/><rect x="-270" y="-170" width="540" height="150" fill="${SD.road}"/><rect x="-270" y="-20" width="540" height="140" fill="${SD.walk}"/><rect x="-270" y="-20" width="540" height="8" fill="${SD.curb}"/>`;
        q += g(ambulance(t, {}), { x: 150, y: -60, s: 0.55 });
        q += g(person(1.0, { shirt: '#5f9e86', pants: '#35657f' }), { x: -150, y: 90 }) + arrow2(-110, 30, -10, -70, C.red, 10);
        q += `</g>`;
        q += g(batsu(60), { x: -40, y: -60, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) });
        q += ctext(0, 176, 'おいかけない', { size: 42, w: 900, fill: C.red }) + ctext(0, 234, 'どうろに でない', { size: 42, w: 900, fill: C.red });
        p += g(q, { o: p2 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 11. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「きゅうきゅうしゃが とおりすぎると、どうして サイレンの おとが かわるの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1500, 30), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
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
