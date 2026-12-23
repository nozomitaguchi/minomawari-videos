// みのまわり図鑑 動画「雨がふりはじめると、どうして「雨のにおい」がするの？」
// show(sceneIndex, t) で、その場面の t 秒目の絵を描く（毎フレーム描き直す、決まった絵になる）。

// ---------- 色 ----------
const C = {
  paper: '#fffaf0', paperSoft: '#f8f1e3', ink: '#1e1d19', muted: '#69685f', line: '#e4dccb',
  accent: '#4f6f5f', accentSoft: '#dfe9dc', blueUi: '#35657f', blueSoft: '#dce8ef',
  redUi: '#a85a4d', ochre: '#9a7438', ochreSoft: '#eee2c5',
  night: '#1b2536', night2: '#25324a',
  red: '#e8412c', yellow: '#f6b500', sig: '#00b39b', green: '#36b24a', blue: '#2f7de1',
  white: '#fffbea', housing: '#2b2f33', off: '#454b51',
};

// ---------- 時間の道具 ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prog = (t, s, d) => clamp((t - s) / d);
const eo = x => 1 - Math.pow(1 - x, 3);
const eio = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = x => { const c1 = 1.9, c3 = c1 + 1; return x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const win = (t, s, e, f = 0.35) => Math.min(prog(t, s, f), 1 - prog(t, e - f, f));
const mix = (c1, c2, k) => {
  const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const a = h(c1), b = h(c2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join('');
};

// ---------- 絵の道具 ----------
const g = (inner, { x = 0, y = 0, s = 1, o = 1, r = 0 } = {}) =>
  o <= 0.001 ? '' : `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${clamp(o)}">${inner}</g>`;
// pop: 出てくるときに少し大きくはねる
const pop = (inner, t, start, x, y, { d = 0.55, end = 1e9, s = 1 } = {}) => {
  const k = back(prog(t, start, d));
  const o = Math.min(prog(t, start, 0.2), 1 - prog(t, end - 0.3, 0.3));
  return g(inner, { x, y, s: s * Math.max(k, 0.001), o });
};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x, y, str, { size = 48, w = 700, fill = C.ink, anchor = 'middle', ls = 0.04, extra = '' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}em" dominant-baseline="middle" ${extra}>${esc(str)}</text>`;

// 文字の幅を実際にはかる（中央ぞろえのため）
function tw(str, size, w = 700, ls = 0.04) {
  const m = document.getElementById('measure');
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  el.setAttribute('font-size', size); el.setAttribute('font-weight', w); el.setAttribute('letter-spacing', ls + 'em');
  el.textContent = str; m.appendChild(el);
  const v = el.getComputedTextLength(); m.removeChild(el);
  return v;
}
// 字間は最後の文字のあとにもつくので、その半分だけ右へずらすと見た目の中央になる
const ctext = (x, y, str, o = {}) => { const size = o.size || 48, ls = o.ls ?? 0.04; return text(x + size * ls / 2, y, str, { ...o, anchor: 'middle' }); };

const DEFS = `<defs>
  <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="22"/></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#3d311f" flood-opacity="0.14"/></filter>
  <linearGradient id="greenblue" x1="0" x2="1"><stop offset="0" stop-color="${C.green}"/><stop offset="0.55" stop-color="${C.sig}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>
  <radialGradient id="lampshine" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>`;

// 光るランプ
const lamp = (cx, cy, r, color, on = 1, { glow = true } = {}) => {
  const fill = on > 0 ? mix(C.off, color, on) : C.off;
  return (glow && on > 0 ? `<circle cx="${cx}" cy="${cy}" r="${r * 1.25}" fill="${color}" opacity="${0.55 * on}" filter="url(#glow)"/>` : '') +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#lampshine)" opacity="${0.35 + 0.65 * on}"/>`;
};

// 日本の横型信号（左から 青・黄・赤）。on = {g, y, r} それぞれ 0〜1
const signalH = (x, y, on, { s = 1, gColor = C.sig } = {}) => {
  const w = 420, h = 136, r = 48;
  const xs = [x + 70, x + 210, x + 350];
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${C.housing}"/>`;
  out += `<rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="20" fill="none" stroke="#3a3f44" stroke-width="3"/>`;
  out += lamp(xs[0], y + h / 2, r, gColor, on.g || 0);
  out += lamp(xs[1], y + h / 2, r, C.yellow, on.y || 0);
  out += lamp(xs[2], y + h / 2, r, C.red, on.r || 0);
  // ひさし
  xs.forEach(cx => { const cy = y + h / 2; out += `<path d="M ${cx - 52.6} ${cy - 19} A 56 56 0 0 1 ${cx + 52.6} ${cy - 19}" fill="none" stroke="#15181b" stroke-width="9" stroke-linecap="round"/>`; });
  return s === 1 ? out : `<g transform="translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})">${out}</g>`;
};

// 縦型の3色信号（歴史の絵用）
const signalV = (cx, cy, on, { r = 34, gColor = C.green } = {}) => {
  const w = r * 2 + 36, h = r * 6 + 70;
  let out = `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="18" fill="${C.housing}"/>`;
  out += lamp(cx, cy - r * 2 - 14, r, C.red, on.r || 0);
  out += lamp(cx, cy, r, C.yellow, on.y || 0);
  out += lamp(cx, cy + r * 2 + 14, r, gColor, on.g || 0);
  return out;
};

// 案内役のルーペ（オリジナル）
const mascot = (t, { blinkAt = [1.7, 4.9, 8.3, 12.1, 15.6, 19.4, 23.2] } = {}) => {
  const blink = blinkAt.some(b => t > b && t < b + 0.14);
  const bob = Math.sin(t * 2.4) * 6;
  const eyeH = blink ? 2 : 13;
  return `<g transform="translate(0 ${bob})">
    <rect x="44" y="58" width="26" height="110" rx="13" fill="${C.ochre}" transform="rotate(-38 57 58)"/>
    <circle cx="0" cy="0" r="86" fill="#e7f3f6" stroke="${C.blueUi}" stroke-width="16"/>
    <path d="M -46 -38 A 60 60 0 0 1 -6 -62" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.9"/>
    <ellipse cx="-26" cy="-4" rx="9" ry="${eyeH}" fill="${C.ink}"/>
    <ellipse cx="26" cy="-4" rx="9" ry="${eyeH}" fill="${C.ink}"/>
    <path d="M -18 26 Q 0 42 18 26" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="-50" cy="20" r="11" fill="#f1b8a8" opacity="0.8"/>
    <circle cx="50" cy="20" r="11" fill="#f1b8a8" opacity="0.8"/>
  </g>`;
};

const bubble = (w, h, str, { size = 44, tail = 'left', fill = '#fff', color = C.ink } = {}) => {
  const tl = tail === 'left' ? `M ${-w / 2 + 40} ${h / 2 - 4} L ${-w / 2 + 6} ${h / 2 + 40} L ${-w / 2 + 92} ${h / 2 - 4} Z`
    : `M ${w / 2 - 40} ${h / 2 - 4} L ${w / 2 - 6} ${h / 2 + 40} L ${w / 2 - 92} ${h / 2 - 4} Z`;
  return `<g filter="url(#shadow)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2.4}" fill="${fill}"/><path d="${tl}" fill="${fill}"/></g>` +
    text(0, 2, str, { size, fill: color });
};

const badge = (str, { fill = C.ink, color = '#fff', size = 40, pad = 34 } = {}) => {
  const w = tw(str, size, 700, 0.04) + pad * 2;
  return `<rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.7}" rx="${size * 0.85}" fill="${fill}"/>` + ctext(0, 2, str, { size, fill: color });
};

const card = (w, h, { fill = '#fff' } = {}) =>
  `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="${fill}" filter="url(#shadow)"/>`;

const stars = (seed = 7, n = 70) => {
  let s = seed, out = '';
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) out += `<circle cx="${rnd() * 1920}" cy="${rnd() * 560}" r="${1.5 + rnd() * 2.5}" fill="#fff" opacity="${0.25 + rnd() * 0.5}"/>`;
  return out;
};

// 色の玉と名前（色見本）
const chip = (color, label, sub, { r = 64, on = 1, labelColor = C.ink, subColor = C.muted } = {}) =>
  lamp(0, 0, r, color, on) +
  text(0, r + 58, label, { size: 50, w: 900, fill: labelColor }) +
  (sub ? text(0, r + 116, sub, { size: 34, w: 500, fill: subColor }) : '');


// この動画の題（左上のバッジと、キャラクターの出かたを決める乱数のもとになる）
const TOPIC = 'あめの におい';
const topBadge = (night = false) => {
  const str = 'みのまわり図鑑 ｜ ' + TOPIC, size = 30, ls = 0.06, w = tw(str, size, 700, ls) + 64;
  return `<g transform="translate(70 70)"><rect x="0" y="-34" width="${w}" height="68" rx="34" fill="${night ? 'rgba(255,250,240,0.14)' : 'rgba(255,250,240,0.82)'}"/>
   ${ctext(w / 2, 2, str, { size, w: 700, fill: night ? '#f4efe2' : C.accent, ls })}</g>`;
};

// ---------- 空の道具 ----------
const SKY = {
  dayTop: '#3f93dc', dayMid: '#86c2ef', dayBot: '#d6edfa',
  sunTop: '#36477e', sunMid: '#e9805a', sunBot: '#ffc46b',
};
const skyCols = k => [mix(SKY.dayTop, SKY.sunTop, k), mix(SKY.dayMid, SKY.sunMid, k), mix(SKY.dayBot, SKY.sunBot, k)];
function skyRect(id, k, { x = 0, y = 0, w = 1920, h = 1080, rx = 0 } = {}) {
  const [a, b, c] = skyCols(k);
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${id})"/>`;
}
// 太陽（k=0 昼の白っぽい黄色 → k=1 夕日のオレンジ）
const sunCol = k => mix('#fff3b8', '#ff7a32', k);
const sunDisc = (x, y, r, k = 0, { glow = 1 } = {}) =>
  `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${sunCol(k)}" opacity="${0.35 * glow}" filter="url(#glow)"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${sunCol(k)}"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lampshine)" opacity="0.6"/>`;
const cloud = (x, y, s, col = '#fff', o = 0.95) =>
  `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="0" rx="120" ry="44" fill="${col}"/><circle cx="-46" cy="-24" r="46" fill="${col}"/><circle cx="20" cy="-40" r="58" fill="${col}"/><circle cx="72" cy="-14" r="38" fill="${col}"/></g>`;
const house = (x, y, s, wall = '#f4ead8', roof = '#c0624c') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-60" y="-80" width="120" height="80" fill="${wall}"/><path d="M -78 -76 L 0 -140 L 78 -76 Z" fill="${roof}"/><rect x="-16" y="-44" width="32" height="44" fill="${mix(roof, '#000', 0.25)}"/><rect x="26" y="-64" width="22" height="20" fill="#bfe0f2"/></g>`;
const tree = (x, y, s, col = '#3f8f4a') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-60" width="18" height="60" fill="#7a5a3a"/><circle cx="0" cy="-92" r="52" fill="${col}"/><circle cx="-32" cy="-70" r="34" fill="${col}"/><circle cx="32" cy="-70" r="34" fill="${col}"/></g>`;
// 光のつぶ（色の玉）
const LIGHT = { red: '#ff4b3a', orange: '#ff9a2e', yellow: '#ffd23a', green: '#3cc35a', blue: '#2f86ff', violet: '#8a5cf0' };
const ballG = (x, y, col, r = 13) => `<circle cx="${x}" cy="${y}" r="${r * 2}" fill="${col}" opacity="0.35" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#fff" opacity="0.7"/>`;
// きまった乱数
const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
// ばつ印
const cross = (x, y, s = 1, col = C.red) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -60 -60 L 60 60 M 60 -60 L -60 60" stroke="${col}" stroke-width="22" stroke-linecap="round"/></g>`;
// 小さな目のアイコン
const eyeIcon = (s = 1) => `<g transform="scale(${s})"><path d="M -120 0 Q 0 -96 120 0 Q 0 96 -120 0 Z" fill="#fff" stroke="${C.ink}" stroke-width="10"/><circle r="46" fill="#6b4a2f"/><circle r="22" fill="${C.ink}"/><circle cx="-14" cy="-14" r="10" fill="#fff"/></g>`;
const lensIcon = () => `<rect x="44" y="58" width="26" height="110" rx="13" fill="${C.ochre}" transform="rotate(-38 57 58)"/>
  <circle cx="0" cy="0" r="86" fill="#e7f3f6" fill-opacity="0.85" stroke="${C.blueUi}" stroke-width="16"/>
  <path d="M -46 -38 A 60 60 0 0 1 -6 -62" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.9"/>`;

// ---------- セリフ（timeline.js の時刻） ----------
let NOW = { i: 0, t: 0 };
const SL = () => (window.TL ? TL.scenes[NOW.i].lines : []);
const cue = k => (SL()[k] ? SL()[k].start : 1e9);
const cueE = k => (SL()[k] ? SL()[k].end : 1e9);
function lineOf(who, hold = 0) { return SL().find(l => l.who === who && NOW.t >= l.start - 0.1 && NOW.t < l.end + hold) || null; }
const talking = who => { const L = lineOf(who); return L && NOW.t < L.end ? 1 : 0; };
// いま読んでいる行の番号（なければ -1）
const curLine = () => SL().findIndex(l => NOW.t >= l.start - 0.1 && NOW.t < l.end + 0.15);
function sayBubble(who, x, y, { tail = 'left', size = 46, fill = '#fff', color = C.ink } = {}) {
  const L = lineOf(who); if (!L) return '';
  const k = back(clamp((NOW.t - L.start + 0.1) / 0.35));
  const o = Math.min(clamp((NOW.t - L.start + 0.1) / 0.15), clamp((L.end - NOW.t) / 0.25));
  const w = tw(L.text, size, 700, 0.04) + 70;
  return g(bubble(w, size * 2.3, L.text, { size, tail, fill, color }), { x, y, s: Math.max(k, 0.001), o });
}
// ---------- キャラクターの出かた（動画ごとに変わる） ----------
// VSEED は TOPIC から決まる。同じ動画なら何度書き出しても同じ、動画がちがえば出かた・動きが変わる。
const VSEED = (() => { let h = 7; for (const c of TOPIC) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; })();
const vpick = (arr, key) => arr[Math.floor(rnd(VSEED * 0.013 + key * 1.7, 3.1) * arr.length) % arr.length];
// 出てくるときの動き
const KID_ENTER = ['pop', 'slideL', 'slideR', 'rise', 'drop', 'hop', 'spin', 'stretch'];
// 吹き出しが出ているあいだ（話しているあいだ）の動き
const KID_ACT = ['bounce', 'jump', 'wave', 'sway', 'nod', 'cheer', 'look', 'shrug', 'point', 'pointL', 'spin', 'tiptoe'];
// 頭のてっぺん（足もとからの高さ。scale 1 のとき）と頭の半径
const KID_HEAD = { S: [452, 92, 360], B: [370, 88, 282], K: [250, 70, 190] };
function kidBody(who, t, o) {
  if (who === 'S') return sister(t, o);
  if (who === 'B') return brother(t + 1, o);
  return `<g transform="scale(0.9)">${chameleon(t, { holdLens: true, mouth: o.mouth === 'open' ? 'open' : 'smile' })}</g>`;
}
// 話すキャラクターの絵＋動き＋吹き出し。
//   who: 'S' おねえちゃん / 'B' おとうと / 'K' カメレオン。x, y は足もと、s は大きさ。
//   start: 出てくる秒（場面の中の t）。n: その場面で何人目か（動きの選び分けに使う）。
//   enter / act を書かなければ、動画ごとにちがう動きが自動で選ばれる。bubble: false で吹き出しなし。
//   side: 吹き出しを出す向き 'right' | 'left'（書かなければ画面の右半分なら左に出す）。
function kidShow(who, t, x, y, { s = 0.5, start = 0, n = 0, enter = null, act = null, pose = null, eyes = null, mouth = null, look = [0, 0], bubble = true, side = null, end = 1e9, size = 46 } = {}) {
  const key = NOW.i * 7 + n * 3 + (who === 'S' ? 0 : who === 'B' ? 1 : 2);
  const en = enter || vpick(KID_ENTER, key), ac = act || vpick(KID_ACT, key + 50);
  const D = 0.6, e = clamp((t - start) / D), fade = clamp((end - t) / 0.3);
  if (e <= 0 || fade <= 0) return '';
  const T = NOW.t, tk = talking(who), L = lineOf(who);
  const since = L ? T - L.start : 0;
  // 出てくる動き
  let dx = 0, dy = 0, sc = 1, rot = 0, sx = 1, o = Math.min(1, e * 3) * fade;
  if (en === 'pop') sc = back(e);
  else if (en === 'slideL' || en === 'slideR') { const from = en === 'slideL' ? -x - 300 : 2220 - x; dx = from * (1 - eo(e)); dy = -Math.abs(Math.sin(e * Math.PI * 3)) * 18 * (1 - e); sx = (en === 'slideL' ? 1 : -1) * (e < 1 ? 1 : 1); }
  else if (en === 'rise') { dy = (1 - eo(e)) * 420; }
  else if (en === 'drop') { const b = e < 0.7 ? Math.pow(e / 0.7, 2) : 1 - Math.sin((e - 0.7) / 0.3 * Math.PI) * 0.12; dy = -(1 - b) * 600; }
  else if (en === 'hop') { dx = -220 * (1 - e) * (x > 960 ? -1 : 1); dy = -Math.abs(Math.sin(e * Math.PI * 2)) * 90 * (1 - e * 0.5); }
  else if (en === 'spin') { sc = eo(e); rot = (1 - eo(e)) * -300; }
  else if (en === 'stretch') { const k = Math.sin(e * Math.PI) * 0.25; sc = eo(e); sx = 1 + k; dy = 0; o *= 1; }
  // 話しているあいだの動き
  let pose2 = pose || 'stand', eyes2 = eyes || 'open', mouth2 = mouth || 'smile', look2 = look, hop = 0;
  if (tk) {
    mouth2 = mouth || 'open';
    if (ac === 'bounce') hop = Math.abs(Math.sin(T * 9)) * 14;
    else if (ac === 'jump') { pose2 = pose || 'jump'; hop = Math.abs(Math.sin(T * 6)) * 46; eyes2 = eyes || 'smile'; }
    else if (ac === 'wave') pose2 = pose || 'wave';
    else if (ac === 'sway') rot += Math.sin(T * 3.2) * 7;
    else if (ac === 'nod') { rot += Math.sin(T * 8) * 3; hop = Math.max(0, Math.sin(T * 8)) * 6; }
    else if (ac === 'cheer') { pose2 = pose || 'cheer'; eyes2 = eyes || 'smile'; hop = Math.abs(Math.sin(T * 7)) * 18; }
    else if (ac === 'look') { pose2 = pose || 'point'; look2 = [Math.sin(T * 2.5) * 8, -4]; eyes2 = eyes || 'wide'; }
    else if (ac === 'shrug') { pose2 = pose || 'shrug'; hop = Math.max(0, Math.sin(T * 5)) * 10; }
    else if (ac === 'point') pose2 = pose || 'point';
    else if (ac === 'pointL') pose2 = pose || 'pointL';
    else if (ac === 'spin') sx *= Math.cos(clamp(since / 0.6) * Math.PI * 2);
    else if (ac === 'tiptoe') { hop = 10 + Math.sin(T * 10) * 4; rot += Math.sin(T * 5) * 3; }
  }
  if (who === 'K') sx *= x > 960 ? 1 : -1;  // カメレオンは画面の内がわを向く
  const body = `<g transform="translate(${x + dx} ${y + dy}) rotate(${rot}) scale(${s * sc * sx} ${s * sc})">${kidBody(who, T, { pose: pose2, eyes: eyes2, mouth: mouth2, look: look2, hop })}</g>`;
  let out = `<g opacity="${o}">${body}</g>`;
  if (bubble && L) {
    const [top, r] = KID_HEAD[who], sd = side || (x > 1300 ? 'left' : 'right'), dir = sd === 'right' ? 1 : -1;
    const tipX = x + dx + dir * r * s * 0.55, tipY = y + dy - (top + 12) * s - hop * s;
    const w = tw(L.text, size, 700, 0.04) + 70, h = size * 2.3;
    out += talkBubble(who, tipX + dir * (w / 2 - 30), tipY - h / 2 - 46, tipX, tipY, size);
  }
  return out;
}
// しっぽの先を (tipX, tipY) に向けた吹き出し（話している行のあいだだけ出る）
function talkBubble(who, x, y, tipX, tipY, size = 44) {
  const L = lineOf(who); if (!L) return '';
  const k = back(clamp((NOW.t - L.start + 0.1) / 0.35));
  const o = Math.min(clamp((NOW.t - L.start + 0.1) / 0.15), clamp((L.end - NOW.t) / 0.25));
  const w = tw(L.text, size, 700, 0.04) + 70, h = size * 2.3;
  const dx = tipX - x, dy = tipY - y;
  let base;
  if (Math.abs(dy) - h / 2 > Math.abs(dx) - w / 2) {
    const bx = Math.max(-w / 2 + 40, Math.min(w / 2 - 40, dx)), by = Math.sign(dy) * (h / 2 - 4);
    base = `${bx - 22} ${by} L ${bx + 22} ${by}`;
  } else {
    const bx = Math.sign(dx) * (w / 2 - 4), by = Math.max(-h / 2 + 30, Math.min(h / 2 - 30, dy));
    base = `${bx} ${by - 18} L ${bx} ${by + 18}`;
  }
  const body = `<g filter="url(#shadow)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2.4}" fill="#fff"/><path d="M ${base} L ${dx} ${dy} Z" fill="#fff"/></g>` + text(0, 2, L.text, { size, fill: C.ink });
  return g(body, { x, y, s: Math.max(k, 0.001), o });
}
// おわりの場面で、どちらの子が左に立つか（動画ごとに変わる）
const END_SWAP = rnd(VSEED * 0.013, 9.7) < 0.5;

// 横に並べたチップ（幅をはかって間をそろえる）
function chipsRow(items, t, cx, y, { size = 38, gap = 36, start = 0, step = 0.6 } = {}) {
  const ws = items.map(([s]) => tw(s, size, 700, 0.04) + 68);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - total / 2, out = '';
  items.forEach(([s, col], i) => { out += pop(badge(s, { fill: col, size }), t, start + i * step, x + ws[i] / 2, y); x += ws[i] + gap; });
  return out;
}

// ---------- 場面 ----------
const SCENES = [];
// 0. オープニング（サウンドロゴに合わせる：み・の・ま・わ・り → 図鑑）
const NOTE = [0.5, 0.65, 0.8, 0.95, 1.1], ZUKAN = 1.35;
const icons = {
  signal: `<rect x="-58" y="-22" width="116" height="44" rx="12" fill="${C.housing}"/>${lamp(-34, 0, 13, C.sig, 1, { glow: false })}${lamp(0, 0, 13, C.off, 0, { glow: false })}${lamp(34, 0, 13, C.off, 0, { glow: false })}`,
  pencil: `<g transform="rotate(-35)"><rect x="-60" y="-14" width="96" height="28" fill="${C.yellow}"/><rect x="-74" y="-14" width="16" height="28" rx="4" fill="#e79aa0"/><path d="M 36 -14 L 66 0 L 36 14 Z" fill="#f1d7b0"/><path d="M 56 -5 L 66 0 L 56 5 Z" fill="${C.ink}"/></g>`,
  ant: `<circle cx="-34" cy="0" r="14" fill="${C.ink}"/><circle cx="-6" cy="2" r="11" fill="${C.ink}"/><ellipse cx="28" cy="4" rx="22" ry="16" fill="${C.ink}"/><path d="M -40 -12 L -52 -32 M -30 -12 L -24 -34 M -6 10 L -18 28 M -6 10 L 6 28 M 20 16 L 14 32 M 30 16 L 38 32" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`,
  bottle: `<rect x="-14" y="-62" width="28" height="16" rx="4" fill="${C.redUi}"/><path d="M -12 -46 L 12 -46 L 30 -14 L 30 52 Q 30 62 20 62 L -20 62 Q -30 62 -30 52 L -30 -14 Z" fill="#cfe7ef"/><rect x="-30" y="0" width="60" height="26" fill="${C.blueUi}" opacity="0.7"/>`,
  cup: `<path d="M -40 -40 L 40 -40 L 30 44 L -30 44 Z" fill="#f4c9a0"/><path d="M 38 -18 Q 66 -14 58 14 Q 52 30 34 26" fill="none" stroke="#f4c9a0" stroke-width="10"/><rect x="-40" y="-40" width="80" height="12" fill="#e3ab78"/>`,
  moon: `<path d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="${C.yellow}"/>`,
};
SCENES.push({
  id: 'opening', dur: 4.5,
  caps: [],
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    // 背景にうすい丸が広がる
    const bg = eo(prog(t, 0.0, 1.2));
    out += `<circle cx="960" cy="540" r="${1150 * bg}" fill="${C.accentSoft}"/>`;
    out += `<circle cx="960" cy="540" r="${1150 * eo(prog(t, 0.25, 1.1))}" fill="${C.paper}"/>`;
    // まわりのもの
    const ring = [['signal', 470, 260], ['pencil', 1450, 250], ['ant', 400, 800], ['bottle', 1500, 800], ['cup', 760, 860], ['moon', 1190, 190]];
    ring.forEach(([k, x, y], i) => {
      const st = ZUKAN + 0.05 + i * 0.07;
      out += pop(g(icons[k], { r: Math.sin(t * 2 + i) * 6 }), t, st, x, y + Math.sin(t * 2.2 + i) * 8, { s: 1.15 });
    });
    // み・の・ま・わ・り
    const chars = ['み', 'の', 'ま', 'わ', 'り'], cols = [C.accent, C.blueUi, C.redUi, C.ochre, C.accent];
    const x0 = 960 - 525 + 75;
    chars.forEach((ch, i) => {
      out += pop(text(0, 0, ch, { size: 150, w: 900, fill: cols[i], ls: 0 }), t, NOTE[i], x0 + i * 150, 520 - (1 - eo(prog(t, NOTE[i], 0.3))) * 60, { d: 0.45 });
    });
    // 図鑑：上から落ちてきて着地
    const zk = prog(t, ZUKAN, 0.5);
    if (zk > 0) {
      const sq = zk < 1 ? 1 + 0.18 * Math.sin(Math.PI * zk) * (zk > 0.5 ? 1 : 0) : 1;
      out += g(text(0, 0, '図鑑', { size: 168, w: 900, fill: C.ink, ls: 0 }), { x: x0 + 5 * 150 + 95, y: lerp(260, 520, eo(zk)), s: sq, o: prog(t, ZUKAN, 0.1) });
      // きらきら
      const sp = prog(t, ZUKAN + 0.35, 0.7);
      if (sp > 0 && sp < 1) for (let k = 0; k < 10; k++) {
        const a = k / 10 * Math.PI * 2, r = 150 + 140 * eo(sp);
        out += `<circle cx="${x0 + 845 + Math.cos(a) * r}" cy="${520 + Math.sin(a) * r * 0.7}" r="${9 * (1 - sp)}" fill="${[C.yellow, C.sig, C.red][k % 3]}"/>`;
      }
    }
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 46, w: 700, fill: C.muted }), { x: 960, y: 690, o: prog(t, 1.9, 0.5) });
    // ルーペ：文字が出るのにあわせてのぞきこみ、最後は右上へ
    const ci = clamp(Math.floor((t - 0.45) / 0.15), 0, 5);
    const follow = t < 0.45 ? -200 : t < 1.4 ? x0 + Math.min(ci, 4) * 150 + 30 * prog(t, 0.45 + ci * 0.15, 0.15) : x0 + 4 * 150;
    const fin = eio(prog(t, 1.5, 0.7));
    const mx = lerp(follow, 1630, fin), my = lerp(330, 470, fin);
    const wink = t > 2.6 && t < 2.85;
    const ms = lensIcon();
    out += g(ms, { x: mx, y: my, s: lerp(0.7, 0.85, fin), r: lerp(-12, 0, fin), o: prog(t, 0.2, 0.2) });
    return out;
  },
});
// ---------- 雨のにおいの道具 ----------
const RS = { sky: '#cfe9f8', rainSky: '#c9d6df', soil: '#a97f55', soilL: '#c49a6c', soilDk: '#74553a', dry: '#d8bf95', grass: '#8fc06f', grassDk: '#6fa558',
  water: '#5fa8e0', waterL: '#cfe6f6', smell: '#9b6fd6', smellDk: '#6f45b0', smellL: '#e4d8f7', oil: '#f0c23a', oilDk: '#c99a12',
  stone: '#b9b0a4', stoneDk: '#978d80', germ: '#f6ecd0', germDk: '#b89a5c', asphalt: '#8d9499', bug: '#9c8fd0', bugDk: '#5b4f8f', spore: '#4fae63', gold: '#f2b632' };
const F1 = v => Math.round(v * 10) / 10;
// 場面の k 番目の行の、はじめから f（0〜1）のところの秒
const lf = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const cloudG = (x, y, s, o = 1) => cloud(x, y, s, '#aebcc7', 0.95 * o);
function rain(t, n, { x0 = 0, x1 = 1920, y0 = 0, y1 = 600, o = 1, len = 34, sp = 900, seed = 0, w = 5 } = {}) {
  if (o <= 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd(i + seed, 1) * (x1 - x0), y = y0 + ((rnd(i + seed, 2) * (y1 - y0) + t * sp * (0.8 + rnd(i + seed, 3) * 0.4)) % (y1 - y0));
    s += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(x - len * 0.14)}" y2="${F1(Math.min(y1, y + len))}" stroke="${RS.water}" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  return `<g opacity="${F1(o * 100) / 100}">${s}</g>`;
}
const drop = (x, y, s = 1, col = RS.water) => `<g transform="translate(${F1(x)} ${F1(y)}) scale(${s})"><path d="M 0 -36 C 14 -12 24 2 24 14 A 24 24 0 0 1 -24 14 C -24 2 -14 -12 0 -36 Z" fill="${col}"/><ellipse cx="-9" cy="12" rx="5" ry="9" fill="#fff" opacity="0.6"/></g>`;
// においの つぶ：ゆらゆら のぼる
function smellUp(t, x, y, n, { w = 200, h = 300, o = 1, seed = 0, rate = 0.22, r = 10 } = {}) {
  if (o <= 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const f = (t * rate * (0.7 + rnd(i + seed, 1) * 0.6) + rnd(i + seed, 2)) % 1;
    const px = x + (rnd(i + seed, 3) - 0.5) * w + Math.sin(f * 7 + i) * 20, py = y - f * h;
    s += `<circle cx="${F1(px)}" cy="${F1(py)}" r="${F1(r * (0.6 + f * 0.7))}" fill="${RS.smell}" opacity="${F1(Math.sin(f * Math.PI) * 80) / 100}"/>`;
  }
  return `<g opacity="${F1(clamp(o) * 100) / 100}">${s}</g>`;
}
// においの ゆげ（なみなみの線）
const wisp = (x, y, t, s = 1, o = 1, i = 0) => { const a = 18 + Math.sin(t * 3 + i * 1.7) * 9; return g(`<path d="M 0 0 q ${F1(a)} -22 0 -44 q ${F1(-a)} -22 0 -44 q ${F1(a)} -22 0 -44" fill="none" stroke="${RS.smell}" stroke-width="9" stroke-linecap="round"/>`, { x, y, s, o }); };
function ground(gy, { col = RS.soil, grass = true, y1 = 1080, seed = 0, n = 46, dk = RS.soilDk } = {}) {
  let s = `<rect x="0" y="${gy}" width="1920" height="${y1 - gy}" fill="${col}"/>`;
  for (let i = 0; i < n; i++) s += `<ellipse cx="${F1(rnd(i + seed, 21) * 1920)}" cy="${F1(gy + 26 + rnd(i + seed, 22) * (y1 - gy - 40))}" rx="${F1(9 + rnd(i + seed, 23) * 13)}" ry="${F1(5 + rnd(i + seed, 24) * 6)}" fill="${dk}" opacity="0.3"/>`;
  if (grass) { s += `<rect x="0" y="${gy - 12}" width="1920" height="24" fill="${RS.grass}"/>`; for (let i = 0; i < 40; i++) { const x = 20 + i * 48 + rnd(i, 25) * 20; s += `<path d="M ${F1(x)} ${gy - 8} l -8 -22 l 10 14 l 4 -24 l 6 24 l 10 -16 l -6 24 Z" fill="${RS.grassDk}"/>`; } }
  return s;
}
// すきまの ある じめん（つぶつぶ）
function grains(gy, y1 = 1080) {
  let s = `<rect x="0" y="${gy}" width="1920" height="${y1 - gy}" fill="${RS.soilDk}"/>`, row = 0;
  for (let y = gy + 34; y < y1 + 40; y += 62, row++) for (let i = 0; i < 28; i++) {
    const k = i + row * 31, x = i * 72 + (row % 2) * 36 + (rnd(k, 4) - 0.5) * 14;
    s += `<circle cx="${F1(x)}" cy="${F1(y + (rnd(k, 7) - 0.5) * 10)}" r="${F1(27 + rnd(k, 5) * 7)}" fill="${mix(RS.soil, RS.soilL, rnd(k, 6))}"/>`;
  }
  return s;
}
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 44 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${F1(sx)}" y1="${F1(sy)}" x2="${F1(tx)}" y2="${F1(ty)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(tx)}" cy="${F1(ty)}" r="9" fill="${col}"/>` +
    `<rect x="${F1(x - w / 2 - 22)}" y="${y - size * 0.8}" width="${F1(w + 44)}" height="${size * 1.6}" rx="18" fill="#fff" opacity="0.95"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
// 文字だけの ふだ（白い地）
const plate = (x, y, str, o, { col = C.ink, size = 46 } = {}) => { if (o <= 0) return ''; const w = tw(str, size, 900); return g(`<rect x="${F1(-w / 2 - 26)}" y="${-size * 0.85}" width="${F1(w + 52)}" height="${size * 1.7}" rx="20" fill="#fff" opacity="0.95" filter="url(#shadow)"/>` + ctext(0, 2, str, { size, w: 900, fill: col }), { x, y, o, s: lerp(0.92, 1, eo(o)) }); };
// ほうせんきん（えだわかれした 糸の かたちの さいきん）
function germ(x, y, s, t, i = 0) {
  const a = Math.sin(t * 2 + i * 2.1) * 5;
  const d = `M -64 22 Q -32 ${F1(-10 + a)} 0 0 Q 30 ${F1(12 - a)} 66 -14 M 0 0 Q 8 -30 ${F1(-10 + a)} -58 M 26 6 Q 44 30 ${F1(36 - a)} 56 M -32 4 Q -46 -20 -66 ${F1(-26 + a)}`;
  return `<g transform="translate(${F1(x)} ${F1(y)}) scale(${s})"><path d="${d}" fill="none" stroke="${RS.germDk}" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${RS.germ}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="-7" cy="-2" r="3.6" fill="${C.ink}"/><circle cx="8" cy="0" r="3.6" fill="${C.ink}"/></g>`;
}
const leaf = (x, y, s, r, col = '#b98a4a') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M -40 0 Q 0 -30 44 0 Q 0 30 -40 0 Z" fill="${col}"/><path d="M -40 0 L 44 0" stroke="${mix(col, '#000000', 0.25)}" stroke-width="3"/></g>`;
const stoneG = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -300 0 Q -310 -120 -180 -160 Q -40 -200 120 -170 Q 290 -140 300 0 Z" fill="${RS.stone}"/><path d="M -300 0 Q -306 -60 -270 -100 Q -250 -30 -120 -14 Q 120 6 300 0 Z" fill="${RS.stoneDk}" opacity="0.55"/><path d="M -150 -130 Q -60 -160 40 -150" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.4"/></g>`;
// トビムシ（右向き。足もとは y=44）
function springtail(t, { walk = 1, spores = 0 } = {}) {
  const w = Math.sin(t * 14) * 9 * walk;
  let s = '';
  [-44, -6, 32].forEach((x, i) => { const d = i % 2 ? -w : w; s += `<path d="M ${x} 16 L ${F1(x + d)} 44" stroke="${RS.bugDk}" stroke-width="8" stroke-linecap="round"/>`; });
  s += `<path d="M -80 8 Q -106 16 -116 40" fill="none" stroke="${RS.bugDk}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<path d="M 96 -24 Q 122 -52 144 -44 M 88 -30 Q 104 -64 126 -68" fill="none" stroke="${RS.bugDk}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<ellipse cx="-12" cy="0" rx="76" ry="30" fill="${RS.bug}"/>` + [-52, -22, 8].map(x => `<path d="M ${x} -27 Q ${x + 7} 0 ${x} 27" fill="none" stroke="${RS.bugDk}" stroke-width="4" opacity="0.5"/>`).join('');
  s += `<circle cx="76" cy="-4" r="29" fill="${RS.bug}"/><circle cx="88" cy="-10" r="8" fill="${C.ink}"/><circle cx="91" cy="-13" r="2.6" fill="#fff"/><path d="M 84 8 Q 94 14 102 6" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  [[-50, -30], [-20, -36], [12, -34], [-36, 8], [0, 12], [-66, -8]].forEach(([x, y], i) => { const k = clamp(spores * 6 - i); if (k > 0) s += `<circle cx="${x}" cy="${y}" r="${F1(8 * k)}" fill="${RS.spore}" stroke="#2f7d43" stroke-width="2"/>`; });
  return s;
}
const xmark = (x, y, o, s = 1) => g(cross(0, 0, s), { x, y, o, s: lerp(1.4, 1, eo(o)) });
const warnIcon = () => `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });

// 1. つかみ：雨がふりはじめると、土っぽいにおい
SCENES.push({
  id: 'hook',
  draw(t) {
    const GY = 640, rk = prog(t, lf(0, 0.45), 2.2);
    let out = `<rect width="1920" height="1080" fill="${mix('#bfe2f7', RS.rainSky, rk)}"/>`;
    out += g(sunDisc(1640, 170, 72, 0), { o: 1 - rk });
    out += cloud(520 + t * 6, 190, 0.9, mix('#ffffff', '#aebcc7', rk)) + g(cloudG(1250 - t * 4, 170, 1.5) + cloudG(1720, 260, 1.0) + cloudG(820, 120, 1.2), { o: rk });
    out += `<path d="M 0 ${GY} Q 480 ${GY - 70} 960 ${GY - 20} T 1920 ${GY - 40} L 1920 ${GY + 10} L 0 ${GY + 10} Z" fill="${RS.grass}"/>`;
    out += house(1380, GY - 16, 0.95) + tree(1700, GY - 14, 1.0) + tree(1080, GY - 10, 0.7, '#4c9a55');
    out += ground(GY, { col: mix(RS.dry, RS.soil, rk * 0.7), grass: false, seed: 3 });
    // 雨つぶの あと
    for (let i = 0; i < 26; i++) { const k = prog(t, lf(0, 0.5) + i * 0.32, 0.3); if (k > 0) out += `<ellipse cx="${F1(560 + rnd(i, 31) * 1300)}" cy="${F1(GY + 40 + rnd(i, 32) * 170)}" rx="${F1(26 * k)}" ry="${F1(9 * k)}" fill="${RS.soilDk}" opacity="0.5"/>`; }
    out += rain(t, 22, { y1: GY + 60, o: rk, sp: 700, len: 30 });
    // におい
    const sO = prog(t, cue(1) + 0.2, 1.0);
    out += smellUp(t, 1200, GY + 40, 26, { w: 1250, h: 360, o: sO, seed: 5 });
    [[760, 0], [1010, 1], [1290, 2], [1560, 3]].forEach(([x, i]) => { out += wisp(x, GY - 10 - ((t * 26 + i * 37) % 90), t, 1.25, sO * (1 - ((t * 26 + i * 37) % 90) / 90) * 0.9, i); });
    out += topBadge();
    out += plate(1180, 330, 'つちっぽい「あめの におい」', win(t, cue(1) + 0.8, cue(3) - 0.1, 0.35), { col: RS.smellDk, size: 52 });
    out += plate(1180, 330, 'はれの ひが つづいた あと、あめが ポツポツ', win(t, cue(0) + 0.3, cue(1) - 0.1, 0.35), { col: C.blueUi, size: 44 });
    out += kidShow('S', t, 170, 850, { s: 0.5, start: 0.3, n: 1, bubble: false, look: [8, -4] });
    out += kidShow('B', t, 360, 850, { s: 0.5, start: 0.15, n: 0 });
    // どこから？
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      let c = card(900, 250) + ctext(-60, 0, 'この におい、どこから？', { size: 62, w: 900 }) + wisp(360, 60, t, 1, 1, 7);
      out += g(c, { x: 1160, y: 330 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">雨</tspan>が ふりはじめると、どうして</text>`, { x: 960, y: 440, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${RS.smellDk}">「雨の におい」</tspan>が するの？</text>`, { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(drop(-150, 10, 1.7) + drop(-60, -20, 1.2) + wisp(60, 50, t, 1, 1, 1) + wisp(130, 50, t, 1, 1, 2) + wisp(200, 50, t, 1, 1, 3), t, t0 + 1.8, 940, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どこから くると おもう？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const icons = [drop(0, 4, 1.25), `<path d="M -62 30 Q 0 -44 62 30 Z" fill="${RS.soil}"/><rect x="-66" y="26" width="132" height="12" rx="6" fill="${RS.grass}"/>`, `<g transform="translate(0 16)">${cloud(0, 0, 0.5, '#aebcc7', 1)}</g>`];
    const opts = [['①', 'あめの みずの におい'], ['②', 'じめんから でて くる におい'], ['③', 'くもの におい']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }) + g(icons[i], { x: 500, y: 0 }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('S', t, 1690, 850, { s: 0.6, start: 0.1, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 210, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 雨の水には、においがない → もとは地面
SCENES.push({
  id: 'water',
  draw(t) {
    const GY = 700;
    let out = `<rect width="1920" height="1080" fill="#e8f3f9"/>` + cloudG(380, 200, 1.1, 0.7) + cloudG(1500, 170, 1.3, 0.7) + rain(t, 12, { y1: GY, sp: 600, o: 0.6, len: 28 });
    out += ground(GY, { seed: 9 }) + topBadge();
    // 大きな雨つぶ
    out += pop(drop(0, 0, 5.2) + `<circle cx="-34" cy="60" r="9" fill="${C.ink}"/><circle cx="34" cy="60" r="9" fill="${C.ink}"/><path d="M -18 92 Q 0 106 18 92" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`, t, 0.3, 560, 400);
    out += plate(560, 150, 'あめの みず', prog(t, 0.6, 0.4), { col: C.blueUi, size: 52 });
    // におい × 
    const nO = prog(t, lf(0, 0.45), 0.4);
    out += g(wisp(-50, 60, t, 1.5, 0.5, 0) + wisp(20, 60, t, 1.5, 0.5, 1) + wisp(90, 60, t, 1.5, 0.5, 2), { x: 830, y: 400, o: nO });
    out += xmark(850, 360, prog(t, lf(0, 0.7), 0.3), 1.0);
    out += plate(700, 630, 'においは ほとんど ない', prog(t, lf(0, 0.72), 0.4), { col: C.redUi, size: 48 });
    // もとは じめん
    const gO = prog(t, cue(1) + 0.2, 0.5);
    if (gO > 0) {
      const b = Math.sin(t * 5) * 10;
      out += `<rect x="1000" y="${GY - 14}" width="820" height="150" rx="30" fill="none" stroke="${RS.smell}" stroke-width="10" opacity="${gO * (0.6 + 0.4 * Math.sin(t * 6))}"/>`;
      out += smellUp(t, 1410, GY + 10, 18, { w: 700, h: 230, o: gO, seed: 2 });
      out += g(`<path d="M 0 0 L 0 170 M -44 124 L 0 176 L 44 124" fill="none" stroke="${RS.smellDk}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 1410, y: 330 + b, o: gO });
      out += plate(1410, 240, 'においの もとは じめんに ある', gO, { col: RS.smellDk, size: 50 });
    }
    return out;
  },
});

// 4. 土の細菌が作るゲオスミン
SCENES.push({
  id: 'geosmin',
  draw(t) {
    const GY = 250, LX = 640, LY = 560, LR = 262;
    let out = `<rect width="1920" height="1080" fill="#e8f3f9"/>` + ground(GY, { seed: 4, n: 70 }) + topBadge();
    [[330, 236, 1, 12], [470, 246, 0.8, -20], [1240, 240, 1, 8], [1500, 246, 0.9, -14], [1700, 238, 1, 24], [1010, 244, 0.8, -8]].forEach(([x, y, s, r], i) => { out += leaf(x, y, s, r, i % 2 ? '#c79a4c' : '#a9783e'); });
    // ルーペの中
    const lO = prog(t, 0.3, 0.5);
    let L = `<clipPath id="lensc"><circle cx="${LX}" cy="${LY}" r="${LR}"/></clipPath><g clip-path="url(#lensc)"><rect x="${LX - LR}" y="${LY - LR}" width="${LR * 2}" height="${LR * 2}" fill="${RS.soilDk}"/>`;
    for (let i = 0; i < 26; i++) L += `<circle cx="${F1(LX - LR + rnd(i, 41) * LR * 2)}" cy="${F1(LY - LR + rnd(i, 42) * LR * 2)}" r="${F1(16 + rnd(i, 43) * 22)}" fill="${RS.soil}" opacity="0.55"/>`;
    L += leaf(LX + 90, LY + 150, 2.6, -18, '#b98a4a') + `<circle cx="${LX + 30}" cy="${LY + 132}" r="22" fill="${RS.soilDk}"/><circle cx="${LX + 150}" cy="${LY + 176}" r="16" fill="${RS.soilDk}"/>`;
    L += germ(LX - 90, LY - 70, 1.25, t, 0) + germ(LX + 100, LY + 10, 1.1, t, 1) + germ(LX - 50, LY + 110, 1.0, t, 2);
    L += smellUp(t, LX, LY + 40, 16, { w: 380, h: 300, o: prog(t, lf(0, 0.3), 0.6), seed: 7, r: 12 });
    L += `</g><circle cx="${LX}" cy="${LY}" r="${LR}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><rect x="${LX + LR * 0.74}" y="${LY + LR * 0.74 - 16}" width="150" height="34" rx="17" fill="${C.ochre}" transform="rotate(45 ${LX + LR * 0.74} ${LY + LR * 0.74})"/>`;
    out += g(L, { o: lO });
    out += g(`<path d="M ${LX - 60} ${GY + 6} L ${LX - 150} ${LY - LR + 30} M ${LX + 60} ${GY + 6} L ${LX + 150} ${LY - LR + 30}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="12 10" opacity="0.7"/>`, { o: lO });
    out += plate(LX, 150, 'つちの なか', prog(t, 0.5, 0.4), { col: RS.soilDk, size: 46 });
    // ゲオスミン
    const gO = prog(t, lf(0, 0.45), 0.4);
    out += g(`<rect x="-290" y="-80" width="580" height="160" rx="34" fill="${RS.smell}" filter="url(#shadow)"/>` + ctext(0, 2, 'ゲオスミン', { size: 88, w: 900, fill: '#fff' }), { x: 1400, y: 420, o: gO, s: lerp(0.9, 1, back(gO)) });
    out += g(`<line x1="1104" y1="420" x2="${LX + 150}" y2="${LY - 150}" stroke="${RS.smellDk}" stroke-width="6" stroke-linecap="round"/><circle cx="${LX + 150}" cy="${LY - 150}" r="10" fill="${RS.smellDk}"/>`, { o: gO });
    out += g(ctext(1400, 540, 'あめの においの ちゅうしん', { size: 44, w: 900, fill: RS.smellDk }), { o: prog(t, lf(0, 0.6), 0.4) });
    out += tag(1400, 660, 'ほうせんきん（さいきんの なかま）', LX + 170, LY + 20, prog(t, lf(1, 0.45), 0.4), { col: '#7b5f24', size: 42 });
    out += plate(1400, 770, 'かれた くさや はを ぶんかい', prog(t, lf(1, 0.15), 0.4), { col: C.accent, size: 42 });
    return out;
  },
});

// 5. 石や土にたまる油
const OILS = Array.from({ length: 16 }, (_, i) => i < 9 ? [640 + rnd(i, 51) * 480, 510 + rnd(i, 52) * 110] : [330 + rnd(i, 53) * 1150, 690 + rnd(i, 54) * 120]);
SCENES.push({
  id: 'oil',
  draw(t) {
    const GY = 650, wk = prog(t, cue(1) - 0.2, 1.6);
    let out = `<rect width="1920" height="1080" fill="${mix('#fdebb9', RS.rainSky, wk)}"/>`;
    const sp = 1 + Math.sin(t * 3) * 0.04;
    out += g(`<g transform="scale(${sp})">` + Array.from({ length: 12 }, (_, i) => `<rect x="-9" y="-190" width="18" height="60" rx="9" fill="#f6a81e" transform="rotate(${i * 30 + t * 8})"/>`).join('') + `</g>` + sunDisc(0, 0, 96, 0.35), { x: 300, y: 250, o: 1 - wk });
    out += g(cloudG(420, 210, 1.5) + cloudG(1350, 170, 1.4), { o: wk }) + rain(t, 18, { y1: GY + 40, o: wk, sp: 650, len: 28 });
    out += ground(GY, { col: mix(RS.dry, RS.soil, wk * 0.8), grass: false, seed: 12, dk: '#a88a5c' });
    [[420, 730, 70], [1250, 760, 90], [1560, 720, 60]].forEach(([x, y, w]) => { out += `<path d="M ${x} ${y} l ${w * 0.4} 18 l ${w * 0.3} -12 l ${w * 0.3} 20" fill="none" stroke="#a88a5c" stroke-width="5" stroke-linecap="round" opacity="${1 - wk}"/>`; });
    out += stoneG(880, GY + 14, 1);
    // あぶらが しみこむ
    OILS.forEach(([x, y], i) => { const k = prog(t, lf(0, 0.3) + i * 0.28, 0.5); if (k > 0) out += `<ellipse cx="${F1(x)}" cy="${F1(y)}" rx="${F1((16 + rnd(i, 55) * 10) * k)}" ry="${F1((10 + rnd(i, 56) * 6) * k)}" fill="${RS.oil}" stroke="${RS.oilDk}" stroke-width="3" opacity="0.92"/>`; });
    out += topBadge();
    out += plate(1180, 170, 'かわいた あつい ひが つづく', win(t, cue(0) + 0.3, cue(1) - 0.1, 0.35), { col: '#b5651d', size: 48 });
    out += tag(1000, 330, 'きいろっぽい あぶらが たまる', 900, 520, win(t, lf(0, 0.55), cue(1) + 0.4, 0.35), { col: '#8a6a0c', size: 46 });
    // しめりけで におう
    const sO = prog(t, cue(1) + 0.9, 0.8);
    out += smellUp(t, 880, 560, 14, { w: 520, h: 300, o: sO, seed: 21 }) + smellUp(t, 500, 700, 6, { w: 320, h: 240, o: sO, seed: 31 }) + smellUp(t, 1330, 700, 6, { w: 300, h: 240, o: sO, seed: 41 });
    out += plate(860, 170, 'しめりけで でて きて、においの もとに', prog(t, cue(1) + 1.2, 0.4), { col: RS.smellDk, size: 46 });
    out += kidShow('S', t, 1690, 850, { s: 0.5, start: cue(1) + 1.6, n: 0 });
    return out;
  },
});

// 6. 雨つぶの中のあわが、においを飛ばす
const BUBS = [[790, 20], [880, 24], [960, 18], [1050, 25], [1135, 19]];
SCENES.push({
  id: 'bubbles',
  draw(t) {
    const GY = 640, CX = 960, RX = 390, RY = 230;
    const topY = x => GY - RY * Math.sqrt(Math.max(0, 1 - Math.pow((x - CX) / RX, 2)));
    let out = `<rect width="1920" height="1080" fill="#e8f3f9"/>` + cloudG(300, 150, 1.2, 0.6) + cloudG(1600, 130, 1.4, 0.6);
    out += grains(GY);
    // じめんの においの つぶ
    for (let i = 0; i < 40; i++) out += `<circle cx="${F1(36 + i * 48 + rnd(i, 61) * 14)}" cy="${F1(GY + 30 + rnd(i, 62) * 90)}" r="8" fill="${RS.smell}" stroke="#fff" stroke-width="2"/>`;
    out += topBadge();
    // A どうやって？
    out += plate(960, 250, 'においは どうやって くうきへ？', win(t, cue(0) + 0.3, cue(1) - 0.2, 0.35), { col: RS.smellDk, size: 56 });
    out += tag(420, 500, 'じめんの におい', 440, GY + 60, win(t, cue(0) + 0.8, cue(1) - 0.2, 0.35), { col: RS.smellDk, size: 42 });
    // B 高速カメラ
    const camO = win(t, cue(1) - 0.1, cue(2) - 0.2, 0.35);
    if (camO > 0) {
      const cyc = ((t - cue(1)) % 1.2) / 1.2, dy = 120 + cyc * cyc * 1.6 * (GY - 150);
      let c = dy < GY - 30 ? drop(CX, dy, 1.5) : `<path d="M ${CX - 70} ${GY} A 70 26 0 0 1 ${CX + 70} ${GY} Z" fill="${RS.water}" opacity="${F1(1 - (cyc - 0.79) * 4)}"/>`;
      c += `<g transform="translate(430 420)"><rect x="-120" y="-70" width="220" height="140" rx="22" fill="#3b4148"/><rect x="100" y="-36" width="60" height="72" rx="10" fill="#565d66"/><circle cx="130" cy="0" r="24" fill="#9fd0ee"/><rect x="-90" y="-98" width="80" height="32" rx="8" fill="#565d66"/><circle cx="-80" cy="-36" r="${cyc < 0.5 ? 11 : 6}" fill="${C.red}"/><rect x="-20" y="70" width="20" height="${GY - 420 - 70}" fill="#565d66"/><rect x="-80" y="${GY - 420 - 12}" width="140" height="14" rx="7" fill="#3b4148"/></g>`;
      c += `<path d="M 600 420 L 880 330 L 880 600 Z" fill="#fff6c8" opacity="0.35"/>`;
      out += g(c, { o: camO });
      out += plate(1380, 300, 'こうそくカメラで やく600かい', camO, { col: C.blueUi, size: 50 });
      out += g(ctext(1380, 390, 'マサチューセッツこうかだいがく（2015ねん）', { size: 34, w: 700, fill: C.muted }), { o: camO });
    }
    // C 大きな雨つぶ → ドーム
    const fall = prog(t, cue(2) + 0.1, 0.9), dome = prog(t, cue(2) + 1.0, 0.35);
    if (t > cue(2)) {
      if (dome <= 0) out += drop(CX, lerp(-140, GY - 150, fall * fall), 5.5);
      else {
        const k = lerp(0.55, 1, back(dome));
        out += `<path d="M ${F1(CX - RX * k)} ${GY} A ${F1(RX * k)} ${F1(RY * (2 - k))} 0 0 1 ${F1(CX + RX * k)} ${GY} Z" fill="${RS.waterL}" fill-opacity="0.88" stroke="${RS.water}" stroke-width="8"/>`;
        out += `<path d="M ${CX - 250} ${GY - 150} Q ${CX - 150} ${GY - 215} ${CX - 30} ${GY - 222}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.8"/>`;
      }
    }
    // あわ
    const bIn = lf(2, 0.55), rise0 = cue(3) + 0.2, riseD = Math.max(1.2, (cueE(3) - cue(3)) * 0.55), popT = rise0 + riseD;
    BUBS.forEach(([x, r], i) => {
      const a = prog(t, bIn + i * 0.25, 0.4); if (a <= 0) return;
      const rk = eio(prog(t, rise0 + i * 0.06, riseD - 0.1)), y0 = GY - r - 6, y1 = topY(x) + r * 0.3, y = lerp(y0, y1, rk);
      const pp = prog(t, popT + i * 0.06, 0.35);
      if (pp <= 0) out += `<circle cx="${F1(x + Math.sin(t * 6 + i) * 4 * rk)}" cy="${F1(y)}" r="${F1(r * back(a))}" fill="#fff" stroke="${RS.water}" stroke-width="5"/><circle cx="${F1(x - r * 0.3)}" cy="${F1(y - r * 0.3)}" r="${F1(r * 0.22)}" fill="${RS.waterL}"/>`;
      else if (pp < 1) out += `<circle cx="${x}" cy="${F1(y1)}" r="${F1(r + 40 * pp)}" fill="none" stroke="${RS.water}" stroke-width="6" opacity="${F1(1 - pp)}"/>`;
    });
    // 小さいあわが つづけて のぼる（シュワッ）
    if (t > popT + 0.5) for (let i = 0; i < 12; i++) {
      const f = ((t - popT) * 0.55 + rnd(i, 71)) % 1, x = CX - 280 + rnd(i, 72) * 560, yT = topY(x) + 14;
      out += `<circle cx="${F1(x + Math.sin(f * 9 + i) * 5)}" cy="${F1(lerp(GY - 14, yT, f))}" r="${F1(8 + rnd(i, 73) * 6)}" fill="#fff" stroke="${RS.water}" stroke-width="4" opacity="${F1(Math.min(1, (1 - f) * 5))}"/>`;
    }
    out += tag(1560, 520, 'ちいさな くうきの あわ', 1150, GY - 30, win(t, bIn + 0.6, cue(3) + 0.3, 0.35), { col: C.blueUi, size: 44 });
    out += tag(330, 760, 'すきまの ある じめん', 560, GY + 40, win(t, cue(2) + 1.2, cue(3) - 0.2, 0.35), { col: RS.soilDk, size: 42 });
    out += plate(960, 190, 'あわが のぼって…', win(t, cue(3) + 0.2, popT, 0.3), { col: C.blueUi, size: 52 });
    const pk = prog(t, popT, 0.3);
    out += g(`<path d="M -236 -50 L -200 -30 M -226 -4 L -190 -8 M 236 -50 L 200 -30 M 226 -4 L 190 -8" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/>` + ctext(0, -16, 'パチン！', { size: 76, w: 900, fill: C.red }), { x: 960, y: 190, o: win(t, popT, cue(4) + 0.3, 0.25), s: lerp(1.3, 1, eo(pk)) });
    // とびだす つぶ
    if (t > popT) for (let i = 0; i < 46; i++) {
      const b0 = popT + (i % 5) * 0.06 + Math.floor(i / 5) * 0.34, T = 2.6;
      if (t < b0) continue;
      const first = t - b0 < T, age = (t - b0) % T;
      const x0 = first ? BUBS[i % 5][0] : CX - 280 + rnd(i, 81) * 560, y0 = topY(x0);
      const vx = (rnd(i, 82) - 0.5) * 240, vy = 300 + rnd(i, 83) * 170, px = x0 + vx * age * 0.6, py = y0 - vy * age + 62 * age * age, o = clamp(1 - age / T) * Math.min(1, age * 8);
      out += `<circle cx="${F1(px)}" cy="${F1(py)}" r="${F1(8 + rnd(i, 84) * 5)}" fill="${RS.smell}" stroke="${RS.waterL}" stroke-width="4" opacity="${F1(o * 100) / 100}"/>`;
    }
    out += tag(1480, 250, 'とても ちいさな つぶが くうきへ', 1090, 300, prog(t, lf(4, 0.35), 0.4), { col: RS.smellDk, size: 44 });
    return out;
  },
});

// 7. 弱い雨のほうが、よく飛ぶ
SCENES.push({
  id: 'light',
  draw(t) {
    const GY = 650;
    let out = `<rect width="1920" height="1080" fill="#e8f3f9"/><rect x="960" y="0" width="960" height="${GY}" fill="#c3d0da"/>`;
    out += cloudG(480, 170, 1.3, 0.8) + cloud(1440, 190, 1.6, '#8695a3', 0.95);
    out += grains(GY) + `<rect x="950" y="0" width="20" height="1080" fill="${C.paper}"/>` + topBadge();
    // 左：よわい雨
    const T = 2.4, DX = [250, 480, 720];
    DX.forEach((x, i) => {
      const f = ((t + i * 0.8) % T) / T;
      if (f < 0.25) out += drop(x, lerp(400, GY - 24, Math.pow(f / 0.25, 2)), 1.0);
      else {
        const k = clamp((f - 0.25) / 0.06), fo = clamp((1 - f) / 0.12);
        out += `<path d="M ${x - 70 * k} ${GY} A ${70 * k} ${F1(46 * k)} 0 0 1 ${x + 70 * k} ${GY} Z" fill="${RS.waterL}" stroke="${RS.water}" stroke-width="5" opacity="${F1(fo)}"/>`;
        const bf = clamp((f - 0.3) / 0.2);
        if (bf < 1) [-26, 4, 30].forEach((dx, j) => { out += `<circle cx="${x + dx}" cy="${F1(lerp(GY - 9, GY - 34, bf))}" r="${7 + j}" fill="#fff" stroke="${RS.water}" stroke-width="3"/>`; });
        else for (let j = 0; j < 9; j++) {
          const a = (f - 0.5) / 0.5, px = x + (rnd(j + i * 9, 91) - 0.5) * 220 * a, py = GY - 46 - (190 + rnd(j + i * 9, 92) * 170) * a + 60 * a * a;
          out += `<circle cx="${F1(px)}" cy="${F1(py)}" r="8" fill="${RS.smell}" stroke="${RS.waterL}" stroke-width="3" opacity="${F1(clamp((1 - a) * 2.5) * 100) / 100}"/>`;
        }
      }
    });
    // 右：つよい雨（はやすぎて あわが できない）
    out += rain(t, 34, { x0: 1000, x1: 1900, y0: 120, y1: GY, sp: 1900, len: 90, w: 7, seed: 50 });
    for (let i = 0; i < 9; i++) { const f = ((t * 2.2 + rnd(i, 95)) % 1), x = 1040 + i * 100 + rnd(i, 96) * 30; out += `<path d="M ${x - 30 - 24 * f} ${GY - 6 - 30 * f} L ${x - 14} ${GY - 2} M ${x + 30 + 24 * f} ${GY - 6 - 30 * f} L ${x + 14} ${GY - 2}" stroke="${RS.water}" stroke-width="6" stroke-linecap="round" opacity="${F1(1 - f)}"/>`; }
    { const f = (t % 3.2) / 3.2; out += `<circle cx="${F1(1440 + f * 30)}" cy="${F1(GY - 40 - f * 200)}" r="8" fill="${RS.smell}" stroke="${RS.waterL}" stroke-width="3" opacity="${F1(Math.sin(f * Math.PI) * 0.9)}"/>`; }
    out += pop(badge('よわい あめ', { fill: C.blueUi, size: 52, pad: 40 }), t, 0.3, 470, 200);
    out += pop(badge('つよい あめ', { fill: '#4a5a6a', size: 52, pad: 40 }), t, 0.5, 1440, 200);
    out += plate(470, 330, 'とびだす つぶ：おおい', prog(t, lf(0, 0.35), 0.4), { col: RS.smellDk, size: 46 });
    out += plate(1440, 330, 'すくない', prog(t, lf(0, 0.75), 0.4), { col: C.redUi, size: 46 });
    out += plate(1440, 450, 'はやすぎて あわが できない', prog(t, cue(1) + 0.4, 0.4), { col: '#4a5a6a', size: 42 });
    const hO = prog(t, cue(2) + 0.4, 0.5);
    if (hO > 0) out += g(card(1060, 130) + ctext(0, -22, 'こさめの あとに におうのは、この せい かも', { size: 42, w: 900, fill: RS.smellDk }) + ctext(0, 30, '（けんきゅうしゃの かんがえ）', { size: 34, w: 700, fill: C.muted }), { x: 960, y: 724, o: hO, s: lerp(0.94, 1, eo(hO)) });
    return out;
  },
});

// 8. 人の鼻は、ほんのわずかでも気づく
const NOSE_G = [[2, 4], [7, 1], [9, 5]];
SCENES.push({
  id: 'nose',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += plate(430, 210, 'ひとの はなは とても びんかん', prog(t, 0.4, 0.4), { col: C.accent, size: 46 });
    const X0 = 1000, Y0 = 250, DXg = 74, DYg = 62, gO = prog(t, lf(0, 0.22), 0.5);
    let gr = '';
    for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) {
      const hit = NOSE_G.some(([a, b]) => a === i && b === j), hk = hit ? prog(t, lf(0, 0.55), 0.5) : 0;
      const x = X0 + i * DXg, y = Y0 + j * DYg + Math.sin(t * 1.6 + i + j) * 3;
      if (hk > 0) gr += `<circle cx="${x}" cy="${F1(y)}" r="${F1(30 * hk)}" fill="${RS.smell}" opacity="0.3"/>`;
      gr += `<circle cx="${x}" cy="${F1(y)}" r="${F1(15 + 4 * hk)}" fill="${mix('#bcdcf0', RS.smell, hk)}"/>`;
    }
    out += g(gr, { o: gO });
    out += plate(1370, 150, 'くうきの つぶ 1ちょうこの なかに…', prog(t, lf(0, 0.25), 0.4), { col: C.blueUi, size: 44 });
    out += tag(1370, 730, 'ゲオスミンは すうこ だけ', X0 + 9 * DXg, Y0 + 5 * DYg + 18, prog(t, lf(0, 0.6), 0.4), { col: RS.smellDk, size: 46 });
    out += g(ctext(1370, 810, '（えは イメージ）', { size: 32, w: 700, fill: C.muted }), { o: prog(t, lf(0, 0.6), 0.4) });
    // はなへ とどく
    const sk = prog(t, lf(0, 0.8), 1.0);
    if (sk > 0) {
      const x1 = X0 + 2 * DXg, y1 = Y0 + 4 * DYg, x2 = 392, y2 = 688;
      out += `<path d="M ${x1} ${y1} Q 760 520 ${x2} ${y2}" fill="none" stroke="${RS.smell}" stroke-width="8" stroke-dasharray="4 22" stroke-linecap="round" stroke-dashoffset="${F1(-t * 60)}" opacity="${sk}"/>`;
      out += plate(720, 330, 'それでも きづく！', prog(t, lf(0, 0.86), 0.4), { col: RS.smellDk, size: 50 });
    }
    out += kidShow('B', t, 330, 850, { s: 0.62, start: 0.2, n: 0, look: [8, -2] });
    return out;
  },
});

// 9. 名前は「ペトリコール＝石の血」
SCENES.push({
  id: 'name',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += g(ctext(960, 170, 'あめの においの なまえ', { size: 50, w: 900, fill: C.muted }), { o: prog(t, 0.4, 0.4) });
    const nk = prog(t, lf(0, 0.4), 0.5);
    out += g(`<rect x="-560" y="-100" width="1120" height="200" rx="44" fill="${RS.smellL}"/>` + ctext(0, 4, 'ペトリコール', { size: 140, w: 900, fill: RS.smellDk, ls: 0.06 }), { x: 960, y: 320, o: nk, s: lerp(0.85, 1, back(nk)) });
    out += [0, 1, 2].map(i => wisp(330 + i * 44, 400, t, 1, nk * 0.8, i) + wisp(1500 + i * 44, 400, t, 1, nk * 0.8, i + 3)).join('');
    out += pop(badge('1964ねん　オーストラリアの けんきゅうしゃが なづけた', { fill: C.ochre, size: 42 }), t, cue(1) + 0.2, 960, 490);
    // いし ＋ かみさまの ち ＝ いしの ち
    const a = prog(t, lf(2, 0.05), 0.4), b = prog(t, lf(2, 0.38), 0.4), c = prog(t, cue(3) + 0.1, 0.5);
    out += g(`<g transform="scale(0.36)">${stoneG(0, 80, 1)}</g>` + ctext(0, 86, 'ペトラ', { size: 46, w: 900 }) + ctext(0, 142, '（いし）', { size: 40, w: 700, fill: C.muted }), { x: 400, y: 620, o: a, s: lerp(0.9, 1, back(a)) });
    out += g(ctext(0, 0, '＋', { size: 90, w: 900, fill: C.muted }), { x: 640, y: 620, o: b });
    out += g(drop(0, -6, 2.3, RS.gold) + `<path d="M -70 -60 l 14 14 M 70 -60 l -14 14 M 0 -106 l 0 18" stroke="${RS.gold}" stroke-width="7" stroke-linecap="round"/>` + ctext(0, 86, 'イーコール', { size: 46, w: 900 }) + ctext(0, 142, '（かみさまの ち）', { size: 40, w: 700, fill: C.muted }), { x: 880, y: 620, o: b, s: lerp(0.9, 1, back(b)) });
    out += g(ctext(0, 0, '＝', { size: 90, w: 900, fill: C.muted }), { x: 1130, y: 620, o: c });
    out += g(card(500, 190, { fill: RS.smellL }) + ctext(0, 4, '「いしの ち」', { size: 76, w: 900, fill: RS.smellDk }), { x: 1470, y: 630, o: c, s: lerp(0.85, 1, back(c)) });
    return out;
  },
});

// 10. おまけ：においでトビムシをよぶ
SCENES.push({
  id: 'springtail',
  draw(t) {
    const GY = 250, FL = 700;
    let out = `<rect width="1920" height="1080" fill="#e8f3f9"/>` + ground(GY, { seed: 14, n: 60 });
    out += `<rect x="0" y="${FL - 190}" width="1920" height="200" fill="${RS.soilDk}" opacity="0.55"/><rect x="0" y="${FL + 6}" width="1920" height="10" fill="${RS.soilDk}" opacity="0.5"/>`;
    out += topBadge();
    // さいきんと ほうし
    out += germ(330, FL - 56, 1.2, t, 0) + germ(470, FL - 130, 1.0, t, 1) + germ(240, FL - 140, 0.9, t, 2);
    [[400, -40], [300, -100], [520, -70], [420, -160], [250, -60]].forEach(([x, y]) => { out += `<circle cx="${x}" cy="${FL + y}" r="9" fill="${RS.spore}" stroke="#2f7d43" stroke-width="2"/>`; });
    // におい（右へ ひろがる）
    for (let i = 0; i < 16; i++) { const f = (t * 0.16 * (0.7 + rnd(i, 101) * 0.6) + rnd(i, 102)) % 1; out += `<circle cx="${F1(520 + f * 900)}" cy="${F1(FL - 60 - rnd(i, 103) * 110 + Math.sin(f * 8 + i) * 14)}" r="${F1(8 + f * 5)}" fill="${RS.smell}" opacity="${F1(Math.sin(f * Math.PI) * 0.8)}"/>`; }
    out += plate(960, 150, 'さいきんは どうして においを だすの？', win(t, cue(0) + 0.3, cue(1) - 0.2, 0.35), { col: RS.smellDk, size: 50 });
    out += tag(420, 390, 'ほうせんきん', 400, FL - 150, win(t, cue(0) + 0.8, lf(1, 0.45), 0.35), { col: '#7b5f24', size: 40 });
    out += pop(badge('2020ねんの けんきゅう', { fill: C.ochre, size: 42 }), t, cue(1) + 0.2, 1500, 150);
    // トビムシ：右から 歩いてくる → 食べる → ほうしを つけて 右へ
    const inK = eio(prog(t, cue(1) + 0.6, (cueE(1) - cue(1)) * 0.75)), eatS = cue(2) + 0.2, eatD = (cueE(2) - cue(2)) * 0.38, goS = eatS + eatD, goK = eio(prog(t, goS, (cueE(2) - goS) + 1.0));
    const X1 = 650, X2 = 1450;
    if (t > cue(1) + 0.5) {
      const going = t >= goS, x = going ? lerp(X1, X2, goK) : lerp(2120, X1, inK), dir = going ? 1 : -1;
      const walking = going ? (goK > 0 && goK < 1 ? 1 : 0) : (inK < 1 ? 1 : 0);
      const eat = !going && t > eatS ? Math.abs(Math.sin((t - eatS) * 9)) * 8 : 0;
      const sp = prog(t, eatS + 0.3, eatD);
      const S = 1.25;
      out += `<g transform="translate(${F1(x + dir * eat)} ${FL - 44 * S}) scale(${dir * S} ${S})">${springtail(t, { walk: walking, spores: sp })}</g>`;
      out += tag(x + 30, FL - 250, 'トビムシ', x, FL - 110, win(t, cue(1) + 1.6, cue(2) - 0.1, 0.35), { col: RS.bugDk, size: 44 });
      out += plate(820, 400, 'さいきんを たべる', win(t, eatS, goS + 0.2, 0.3), { col: RS.bugDk, size: 46 });
      out += plate(1180, 400, 'ほうしを ほかの ばしょへ はこぶ', prog(t, goS + 0.5, 0.4), { col: '#2f7d43', size: 46 });
      // はこんだ先で ほうしが おちる
      const dk = prog(t, goS + (cueE(2) - goS) + 0.9, 0.5);
      if (dk > 0) [[90, -10], [130, -4], [60, -2]].forEach(([dx, dy]) => { out += `<circle cx="${X2 + 120 + dx}" cy="${F1(lerp(FL - 80, FL - 10 + dy, eo(dk)))}" r="9" fill="${RS.spore}" stroke="#2f7d43" stroke-width="2" opacity="${dk}"/>`; });
    }
    return out;
  },
});

// 11. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'じめんから でて くる におい', { size: 60, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['もとは つちや いしに', RS.soilDk], ['あまつぶの あわが はじけて', C.blueUi], ['においが くうきへ', RS.smellDk]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [`<rect x="-62" y="-52" width="124" height="104" rx="8" fill="${RS.waterL}" stroke="#8a6a44" stroke-width="9"/><path d="M 0 -52 L 0 52" stroke="#8a6a44" stroke-width="7"/>` + drop(-30, -6, 0.5) + drop(28, 14, 0.5), 'ふりはじめに、まどを すこし あけて クンクン', C.ink],
        [`<rect x="-70" y="-36" width="70" height="72" rx="10" fill="${RS.soil}"/><rect x="-70" y="-44" width="70" height="16" rx="8" fill="${RS.grass}"/><rect x="0" y="-36" width="70" height="72" rx="10" fill="${RS.asphalt}"/><path d="M 14 0 L 30 0 M 42 0 L 58 0" stroke="#fff" stroke-width="6"/>`, 'つちの ちかくと アスファルトの ちかくで くらべる', C.ink],
        [warnIcon(), 'かみなりが なって いたら そとに でない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 360 + i * 150);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1620, 850, { s: 0.8 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 12. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「あめの におい」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
