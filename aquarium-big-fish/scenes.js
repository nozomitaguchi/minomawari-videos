// みのまわり図鑑 動画の道具（色・時間・絵）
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
const TOPIC = 'すいぞくかん';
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
// みのまわり図鑑 動画「すいぞくかんの おおきな さかなは、となりの ちいさな さかなを たべちゃわないの？」（すいぞくかん）
// 出どころ：everyday-trivia trivia/fish-aquarium-tankmates.md（絵の見本：assets/figures-aquarium.js、メモ：ideas/notes/aquarium-big-fish.md）
// 色の約束：水＝みずいろ、サメ＝はいいろ、ハタ＝ちゃいろ、小さな魚＝きいろ・オレンジ・あお、えさ＝あか、かかりの人＝みどり
// 動く 魚は、いつも 頭が 進む ほうを 向く（dir と 動く 向きを そろえる）。食べられる 場面 そのものは かかない。

const AQ = {
  w1: '#c9e8f2', w2: '#7fbfd9', w3: '#4f9cc0', night1: '#101c33', night2: '#27456e', shark: '#8e9aa3', sharkD: '#5f6c75', belly: '#eef1f2',
  grp: '#b98a5e', grpD: '#8a6340', y: '#f2c23a', yD: '#b8902a', o: '#f08a4b', oD: '#b9602a', b: '#5aa7ea', bD: '#2f6fae', pale: '#e6e2d2', paleD: '#aaa493',
  food: '#d9604c', foodD: '#a8402f', keeper: '#2e8a63', keeperD: '#1f6648', sand: '#ecd9a6', sandD: '#d2bb82', floor: '#3d4d5e', deck: '#eef1ec', deckD: '#c8d0c8', rock: '#8d99a6', coral: '#f08aa0',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const TAU = Math.PI * 2;

// ---------- 道具 ----------
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const noSign = (r = 70) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.14}"/><line x1="${-r * 0.7}" y1="${-r * 0.7}" x2="${r * 0.7}" y2="${r * 0.7}" stroke="${C.red}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;
const okMark = (r = 40, col = C.red) => `<circle r="${r}" fill="none" stroke="${col}" stroke-width="${r * 0.22}"/>`;
const check = (s = 1, col = '#2e8a63') => `<path d="M ${-14 * s} 0 L ${-3 * s} ${12 * s} L ${16 * s} ${-14 * s}" fill="none" stroke="${col}" stroke-width="${7 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
// くふうの 題（上の まん中）
const kufuu = (n, str, t, col, cx = 960) => pop(`<circle cx="0" cy="0" r="40" fill="${col}"/>` + text(0, 3, n, { size: 46, w: 900, fill: '#fff' }), t, 0.3, cx - (tw(str, 46, 900) + 120) / 2 + 20, 84) +
  g(`<rect x="${-(tw(str, 46, 900) + 56) / 2}" y="-40" width="${tw(str, 46, 900) + 56}" height="80" rx="40" fill="#fff" stroke="${col}" stroke-width="5"/>` + ctext(0, 2, str, { size: 46, w: 900, fill: col }), { x: cx + 50, y: 84, o: prog(t, 0.4, 0.4) });

// ---------- 生きものの 道具 ----------
// サメ（シロワニの ような 形）。(x,y)＝体の まん中、dir＝1 で 右むき。s＝1 で 長さ およそ 175。
//   mouth：'closed' | 'open'、sleepy：ねむそうな 目、full：おなかの ふくらみ 0〜1、rot：かたむき（度）
function shark(x, y, s = 1, dir = 1, { mouth = 'closed', sleepy = 0, t = 0, full = 0, o = 1, rot = 0 } = {}) {
  if (o <= 0.001) return '';
  const wag = Math.sin(t * 5 + x * 0.003) * 9;
  const body = 'M78 4Q70 -20 30 -22Q-20 -22 -62 -4Q-70 0 -62 6Q-20 20 30 18Q66 16 78 4Z';
  const m = mouth === 'open'
    ? `<path d="M76 6Q62 27 38 15Q58 10 76 6Z" fill="#7a3b34"/><path d="M44 14l3 5l3 -5M53 14l3 5l3 -5M62 12l3 5l3 -5" fill="#fff"/>`
    : `<path d="M74 8Q60 16 42 13" fill="none" stroke="#4d575e" stroke-width="2" stroke-linecap="round"/><path d="M50 14l2 3l2 -3M58 14l2 3l2 -3" fill="#fff"/>`;
  const eye = sleepy > 0.5 ? `<path d="M50 -6q6 5 11 0" fill="none" stroke="#2a2924" stroke-width="2.6" stroke-linecap="round"/>`
    : `<circle cx="56" cy="-6" r="4.4" fill="#fff"/><circle cx="57" cy="-6" r="2.5" fill="#2a2924"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -60 0)"><path d="M-58 0L-96 -34Q-86 -6 -80 2Q-88 14 -94 22Z" fill="${AQ.sharkD}"/></g>
    <path d="M-4 -20L10 -48L22 -21Z" fill="${AQ.sharkD}"/><path d="M-40 -12L-32 -28L-26 -12Z" fill="${AQ.sharkD}"/><path d="M14 14L2 34L30 16Z" fill="${AQ.sharkD}"/>
    <path d="${body}" fill="${AQ.belly}"/><path d="M78 4Q70 -20 30 -22Q-20 -22 -62 -4Q-20 2 30 4Q60 6 78 4Z" fill="${AQ.shark}"/>
    <path d="${body}" fill="none" stroke="${AQ.sharkD}" stroke-width="1.4" stroke-linejoin="round"/>
    ${full > 0 ? `<ellipse cx="-2" cy="${11 + 4 * full}" rx="38" ry="${7 + 9 * full}" fill="${AQ.belly}" stroke="${AQ.sharkD}" stroke-width="1.2"/>` : ''}
    <path d="M30 -12v14M36 -12v14M42 -11v12" stroke="${AQ.sharkD}" stroke-width="1.6"/>${eye}${m}</g>`;
}
// 進む むき（角度 a：ラジアン）へ 頭を 向けた サメ。左へ 進む ときは うらがえして、おなかが 下に なるように する
const sharkA = (x, y, s, a, o = {}) => Math.cos(a) >= 0 ? shark(x, y, s, 1, { ...o, rot: a * 180 / Math.PI }) : shark(x, y, s, -1, { ...o, rot: a * 180 / Math.PI - 180 });
// 小さな 魚。(x,y)＝体の まん中、dir＝1 で 右むき。s＝1 で 長さ およそ 36。
function fish(x, y, s = 1, dir = 1, { col = AQ.y, colD = AQ.yD, t = 0, o = 1, weak = 0, rot = 0 } = {}) {
  if (o <= 0.001) return '';
  const wag = Math.sin(t * 9 + x * 0.02 + y * 0.03) * 14 * (1 - weak * 0.6);
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -10 0)"><path d="M-10 0L-22 -9Q-18 0 -22 9Z" fill="${colD}"/></g>
    <path d="M-2 -8Q3 -15 8 -7Z" fill="${colD}"/>
    <path d="M14 0Q10 -9 0 -9Q-8 -9 -12 0Q-8 9 0 9Q10 9 14 0Z" fill="${col}" stroke="${colD}" stroke-width="1"/>
    ${weak > 0.5 ? `<path d="M5 -3l4 2" stroke="#2a2924" stroke-width="1.3" stroke-linecap="round"/>` : `<circle cx="7" cy="-2" r="2.3" fill="#fff"/><circle cx="7.6" cy="-2" r="1.4" fill="#2a2924"/>`}</g>`;
}
// せの 高い 魚（チョウチョウウオの ような 形）。s＝1 で 長さ およそ 50、高さ およそ 52。
function tallFish(x, y, s = 1, dir = 1, { t = 0, o = 1 } = {}) {
  const wag = Math.sin(t * 8 + x * 0.02) * 12;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -16 0)"><path d="M-16 0L-30 -11Q-26 0 -30 11Z" fill="${AQ.oD}"/></g>
    <path d="M20 0Q14 -24 -2 -26Q-18 -18 -18 0Q-18 18 -2 26Q14 24 20 0Z" fill="#fff0b8" stroke="${AQ.oD}" stroke-width="1.4"/>
    <path d="M-8 -22Q-12 0 -8 22M2 -25Q-2 0 2 25" fill="none" stroke="${AQ.o}" stroke-width="4"/>
    <path d="M10 -14Q7 0 10 14" fill="none" stroke="#2a2924" stroke-width="3" opacity="0.6"/>
    <circle cx="12" cy="-4" r="2.6" fill="#fff"/><circle cx="12.6" cy="-4" r="1.5" fill="#2a2924"/></g>`;
}
// ハタ（ずんぐり、口が 大きい）。open：口の ひらき 0〜1。s＝1 で 長さ およそ 140。
function grouper(x, y, s = 1, dir = 1, { open = 0, t = 0, o = 1 } = {}) {
  const wag = Math.sin(t * 4) * 6;
  const m = open > 0.05 ? `<path d="M62 ${-4 - 12 * open}L${42 - 6 * open} 2L62 ${6 + 12 * open}Z" fill="#6b3d2a"/>` : `<path d="M62 4Q50 10 38 6" fill="none" stroke="#5a3c26" stroke-width="2.4" stroke-linecap="round"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir * s} ${s})" opacity="${clamp(o)}">
    <g transform="rotate(${wag.toFixed(1)} -52 0)"><path d="M-52 0L-80 -24Q-74 0 -80 24Z" fill="${AQ.grpD}"/></g>
    <path d="M-30 -30Q0 -48 30 -32Z" fill="${AQ.grpD}"/><path d="M-20 28Q0 40 18 30Z" fill="${AQ.grpD}"/>
    <path d="M60 0Q56 -30 14 -34Q-34 -32 -54 -4Q-58 0 -54 4Q-34 32 14 32Q56 28 60 0Z" fill="${AQ.grp}" stroke="${AQ.grpD}" stroke-width="1.4"/>
    ${[[-30, -12], [-14, 8], [2, -14], [-28, 14], [10, 16], [-4, -2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.4" fill="${AQ.grpD}"/>`).join('')}
    <path d="M26 -24Q16 0 26 24" fill="none" stroke="${AQ.grpD}" stroke-width="2.4"/>
    <circle cx="40" cy="-12" r="5" fill="#fff"/><circle cx="41" cy="-12" r="2.7" fill="#2a2924"/>${m}</g>`;
}
// えさ（赤い きりみ）
const bait = (x, y, s = 1, o = 1) => o <= 0 ? '' : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" opacity="${clamp(o)}"><path d="M-9 -5Q0 -9 9 -5L7 5Q0 8 -7 5Z" fill="${AQ.food}" stroke="${AQ.foodD}" stroke-width="1"/><path d="M-4 -3L-2 4M3 -4L4 4" stroke="${AQ.foodD}" stroke-width="1.2"/></g>`;
// かかりの 人。(x,y)＝あしもと。dir＝1 で 右むき。arm：うでを 前に 出す 0〜1
function keeper(x, y, s = 1, dir = 1, { arm = 0, board = true } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${dir * s} ${s})">
    <rect x="-22" y="-62" width="18" height="62" rx="8" fill="#3a4a5c"/><rect x="4" y="-62" width="18" height="62" rx="8" fill="#3a4a5c"/>
    <path d="M-30 -150Q0 -164 30 -150L34 -56L-34 -56Z" fill="${AQ.keeper}" stroke="${AQ.keeperD}" stroke-width="3" stroke-linejoin="round"/>
    ${board ? `<g transform="translate(-34 -112) rotate(-8)"><rect x="-24" y="-30" width="48" height="62" rx="5" fill="#fff" stroke="#8a6238" stroke-width="4"/><path d="M-13 -12h26M-13 2h26M-13 16h16" stroke="#9aa6b0" stroke-width="3" stroke-linecap="round"/></g>` : ''}
    <g transform="translate(24 -140) rotate(${-30 - arm * 55})"><rect x="-9" y="0" width="18" height="60" rx="9" fill="${AQ.keeper}" stroke="${AQ.keeperD}" stroke-width="3"/><circle cx="0" cy="64" r="11" fill="#f6d6bd"/></g>
    <circle cx="0" cy="-186" r="34" fill="#f6d6bd"/>
    <path d="M-35 -190Q-36 -226 0 -226Q34 -226 36 -198L56 -194L56 -185L-35 -186Z" fill="${AQ.keeper}" stroke="${AQ.keeperD}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="15" cy="-176" r="4.2" fill="#2a2924"/><path d="M10 -164q8 6 15 -1" stroke="#b36a5e" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
}
// 水そう（水・光・すな・あわ）。night：夜の 海 0〜1、deck：上に かかりの 人の 足場（水面は y＝200）、floor：手前に お客さんの ゆか
function tank(t, { night = 0, deck = false, floor = true, id = 'tk' } = {}) {
  const c1 = mix(AQ.w1, AQ.night2, night), c2 = mix(AQ.w3, AQ.night1, night), top = deck ? 200 : 0;
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
  for (let i = 0; i < 5; i++) { const x = 260 + i * 390 + Math.sin(t * 0.4 + i) * 30; s += `<path d="M ${x} ${top} L ${x + 130} ${top} L ${x - 70} 900 L ${x - 280} 900 Z" fill="#fff" opacity="${0.08 * (1 - night * 0.55)}"/>`; }
  s += `<path d="M 0 800 Q 400 760 900 800 T 1920 786 L 1920 1080 L 0 1080 Z" fill="${mix(AQ.sand, '#2f3f55', night * 0.75)}"/>`;
  [[150, 806, 90, 50], [1760, 796, 110, 60], [1000, 812, 70, 34]].forEach(([x, y, rx, ry]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${mix(AQ.rock, '#22304a', night * 0.7)}"/>`; });
  [[80, 0], [1840, 1], [1100, 2]].forEach(([x, k]) => { for (let j = 0; j < 3; j++) { const sw = Math.sin(t * 1.2 + k + j) * 14; s += `<path d="M ${x + j * 26} 800 Q ${x + j * 26 + sw} 740 ${x + j * 26 - sw * 0.6} ${690 - j * 24}" fill="none" stroke="${mix('#4fae7a', '#1f4a45', night * 0.7)}" stroke-width="14" stroke-linecap="round"/>`; } });
  for (let i = 0; i < 9; i++) { const f = ((t * 0.09 + rnd(i, 31)) % 1), x = 120 + rnd(i, 32) * 1700 + Math.sin(t * 2 + i) * 8; s += `<circle cx="${x.toFixed(0)}" cy="${(790 - f * (790 - top)).toFixed(0)}" r="${5 + rnd(i, 33) * 6}" fill="none" stroke="#fff" stroke-width="3" opacity="${0.5 * (1 - night * 0.5) * Math.min(1, (1 - f) * 5)}"/>`; }
  if (deck) {
    s += `<rect width="1920" height="200" fill="${AQ.deck}"/><rect y="168" width="1920" height="32" fill="${AQ.deckD}"/>`;
    s += `<path d="M 0 200 ${Array.from({ length: 25 }, (_, i) => `q 20 ${i % 2 ? -8 : 8} 40 0 t 40 0`).join(' ')} L 1920 216 L 0 216 Z" fill="${c1}"/>`;
  }
  if (floor) s += `<rect y="846" width="1920" height="234" fill="${AQ.floor}"/><rect y="836" width="1920" height="14" fill="#56687a"/>`;
  return s;
}
// むれ（ならびかた）
const SCH = [[0, 0], [-62, -34], [-74, 36], [-136, 4], [-150, -52], [-196, 44], [-236, -10], [44, 40], [-104, -78], [30, -44]];
const school = (x, y, s, dir, t, o = {}) => SCH.slice(0, o.n || SCH.length).map(([ox, oy], i) => fish(x + ox * dir * s / 2.4, y + oy * s / 2.4 + Math.sin(t * 3 + i * 1.7) * 5, s, dir, { t: t + i, ...o })).join('');
const OPTS = [['①', 'ちいさな さかなは、サメに みえないから'], ['②', 'とうめいな かべで、わけて あるから'], ['③', 'サメに、ごはんを たっぷり あげて いるから']];

// 1. つかみ：大きな 水そう。サメの すぐ そばを 小さな 魚が およぐ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = tank(t);
    const sx = 400 + t * 22, sy = 320 + Math.sin(t * 0.8) * 12;
    const fx = 640 + t * 30, fy = 560;
    out += school(1980 - t * 48, 716, 2.0, -1, t, { col: AQ.o, colD: AQ.oD, n: 7 });
    out += shark(sx, sy, 3.6, 1, { t });
    out += school(fx, fy, 2.4, 1, t);
    out += tag(sx - 60, sy - 80, sx - 150, sy - 210, 'サメ', win(t, cue(0) + 1.6, cue(1) - 0.2, 0.3), { col: AQ.sharkD, size: 46 });
    out += tag(fx - 110, fy + 44, fx - 60, fy + 150, 'ちいさな さかな', win(t, cue(0) + 3.6, cue(1) - 0.2, 0.3), { col: AQ.yD, size: 44 });
    out += kidShow('S', t, 1740, 850, { s: 0.52, start: 0.4, n: 1, bubble: false, look: [-8, -6] });
    out += kidShow('B', t, 180, 850, { s: 0.52, start: 0.2, n: 0, look: [8, -6] });
    // 海の サメは 魚を 食べる
    const cO = win(t, cue(2) - 0.1, cue(3) - 0.2, 0.3);
    if (cO > 0) {
      const k = prog(t, cue(2) + 0.3, cueE(2) - cue(2));
      let c = card(600, 360) + `<clipPath id="hkc"><rect x="-276" y="-156" width="552" height="250" rx="18"/></clipPath><g clip-path="url(#hkc)"><rect x="-276" y="-156" width="552" height="250" fill="#2f6f95"/>`;
      c += shark(lerp(-190, -70, k), -30, 1.7, 1, { t, mouth: 'open' }) + fish(lerp(120, 250, k), -14, 2.0, 1, { t }) + fish(lerp(170, 300, k), -64, 1.8, 1, { t: t + 1, col: AQ.o, colD: AQ.oD }) + `</g>`;
      c += ctext(0, 134, 'うみの サメは さかなを たべる', { size: 36, w: 900, fill: AQ.sharkD });
      out += g(c, { x: 1500, y: 300, o: cO, s: lerp(0.94, 1, eo(cO)) });
    }
    out += pop(text(0, 0, '？', { size: 230, w: 900, fill: '#fff', extra: `stroke="${AQ.w3}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.6, 1500, 300);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      const l1 = 'すいぞくかんの おおきな さかなは、', l2 = 'となりの ちいさな さかなを たべちゃわないの？';
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="${fit(l1, 1700, 100, 900)}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">すいぞくかんの <tspan fill="${AQ.sharkD}">おおきな さかな</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="${fit(l2, 1760, 84, 900)}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">となりの <tspan fill="${AQ.yD}">ちいさな さかな</tspan>を たべちゃわないの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(shark(-170, 0, 2.2, 1, { t }) + fish(110, 30, 2.4, 1, { t }) + fish(190, -20, 2.2, 1, { t: t + 1, col: AQ.o, colD: AQ.oD }) + text(330, -20, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 900, 780);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    const q = 'ちいさな さかなが たべられないのは、どうして？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(shark(-40, 20, 1.5, 1, { t }) + fish(130, 50, 1.8, 1, { t }) + text(150, -50, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 240);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 海の サメ：夜、なかまと むれを とりかこむ。水そうでも 食べる ことが ある → くふうが いる
SCENES.push({
  id: 'wild', night: true,
  draw(t) {
    const day = eio(prog(t, cue(2) - 0.6, 0.8));
    let out = tank(t, { night: 1 - day, floor: day > 0.5 }) + topBadge(day < 0.5);
    if (day < 1) {
      let a = `<circle cx="1600" cy="-40" r="260" fill="#cfe0ff" opacity="0.16" filter="url(#glow)"/>`;
      const CXc = 960, CYc = 470, RX = 560, RY = 205;
      // まん中の むれ（その場で ゆれる）
      SCH.forEach(([ox, oy], i) => { a += fish(CXc + 70 + ox * 0.9, CYc + oy * 0.9 + Math.sin(t * 4 + i * 1.3) * 7, 2.2, 1, { t: t + i, col: i % 3 ? AQ.y : AQ.o, colD: i % 3 ? AQ.yD : AQ.oD }); });
      // サメ：まわりを ぐるぐる（進む むきに 頭）
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? prog(t, 0.2, 0.6) : prog(t, cue(1) - 0.2 + i * 0.3, 0.8); if (o <= 0) continue;
        const an = 2.6 + i * TAU / 3 + t * 0.34, x = CXc + RX * Math.cos(an), y = CYc + RY * Math.sin(an), hd = Math.atan2(RY * Math.cos(an), -RX * Math.sin(an));
        a += sharkA(x, y, 2.5, hd, { t: t + i, o });
      }
      a += lab(760, 104, 'うみ・よる', prog(t, cue(0) + 2.2, 0.3), { col: AQ.night2, size: 44 });
      a += lab(960, 770, 'シロワニ（サメの なかま）', win(t, cue(0) + 1.0, cue(1) - 0.2, 0.3), { col: '#44525c', size: 46 });
      a += lab(960, 770, 'なかまと、むれを とりかこむ', prog(t, cue(1) + 1.0, 0.3), { col: '#44525c', size: 46 });
      out += g(a, { o: 1 - day });
    }
    if (day > 0) {
      let b = lab(960, 170, 'すいそうでも、たべる ことが ある', prog(t, cue(2) + 0.6, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: AQ.grpD, size: 46 });
      const dx = (t - cue(2)) * 16;
      b += grouper(560, 480 + Math.sin(t * 1.4) * 8, 3.4, 1, { t });
      b += school(1300 + dx, 470, 2.4, 1, t, { n: 8 });
      b += pop(text(0, 0, '！', { size: 110, w: 900, fill: C.red }), t, cue(2) + 1.4, 1360 + dx, 330, { end: cue(3) - 0.2 });
      // くふうが いる
      const kO = prog(t, cue(3) + 0.3, 0.4);
      if (kO > 0) {
        b += pop(badge('おなじ すいそうで くらすには、くふうが いる', { fill: AQ.w3, size: 48, pad: 44 }), t, cue(3) + 0.3, 960, 210);
        b += chipsRow([['くふう ①', C.blueUi], ['くふう ②', C.accent], ['くふう ③', C.redUi]], t, 960, 700, { start: cue(3) + 1.6, step: 0.5, size: 46, gap: 40 });
      }
      out += g(b, { o: day });
    }
    return out;
  },
});

// 4. くふう①：きまって ごはんを あげて、食べた ようすを きろく。まんぷくの サメは おいかけない
SCENES.push({
  id: 'full',
  draw(t) {
    let out = tank(t, { deck: true }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    const KX = 700, BX = 800, BY1 = 450, S = 3.0, NOSE = 78 * S;
    const bt = i => cue(0) + d0 * (0.42 + 0.17 * i), eatT = i => bt(i) + 0.9;
    const full = clamp([0, 1, 2].reduce((a, i) => a + prog(t, eatT(i), 0.4), 0) / 3);
    const inK = eio(prog(t, cue(0) + d0 * 0.1, d0 * 0.27)), turn = t >= cue(1) - 0.4;
    const shx = turn ? BX + NOSE + (t - (cue(1) - 0.4)) * 5 : lerp(1800, BX + NOSE, inK), shy = BY1 + 6 + Math.sin(t * 1.2) * 5;
    const mo = !turn && [0, 1, 2].some(i => t > eatT(i) - 0.45 && t < eatT(i) + 0.12);
    // はやい 魚が 目の前を 通る（サメは おいかけない）
    const z1 = cue(1) + d1 * 0.28, z2 = cue(1) + d1 * 0.62;
    if (t > z1) out += school(2150 - (t - z1) * 520, 650, 2.2, -1, t, { col: AQ.b, colD: AQ.bD, n: 7 });
    if (t > z2) out += school(-120 + (t - z2) * 520, 700, 2.2, 1, t, { col: AQ.o, colD: AQ.oD, n: 6 });
    out += shark(shx, shy, S, turn ? 1 : -1, { t, mouth: mo ? 'open' : 'closed', sleepy: turn ? 1 : 0, full });
    // えさ
    for (let i = 0; i < 3; i++) { const k = prog(t, bt(i), 0.9); if (k > 0 && k < 1) out += bait(BX + Math.sin(k * 9) * 6, lerp(190, BY1 + 12, k * k), 2.6); }
    const arm = Math.max(...[0, 1, 2].map(i => win(t, bt(i) - 0.35, bt(i) + 0.35, 0.25)));
    out += keeper(KX, 196, 0.8, 1, { arm });
    out += kufuu('1', 'サメを おなか いっぱいに する', t, C.blueUi, 1320);
    // きろく
    const rO = win(t, cue(0) + d0 * 0.4, cue(1) - 0.3, 0.3);
    if (rO > 0) {
      let c = card(380, 300) + `<rect x="-60" y="-166" width="120" height="34" rx="10" fill="#8a6238"/>` + ctext(0, -96, 'きろく', { size: 44, w: 900, fill: AQ.keeperD });
      c += shark(-112, -18, 0.62, 1, {}) + ctext(-112, 34, 'サメ', { size: 30, w: 900, fill: AQ.sharkD });
      for (let i = 0; i < 3; i++) c += `<rect x="${-34 + i * 70}" y="-48" width="56" height="56" rx="10" fill="#f3efe4" stroke="#c9c2ae" stroke-width="3"/>` + g(bait(0, 0, 1.7) + g(check(1.1), { x: 8, y: 8 }), { x: -6 + i * 70, y: -20, o: prog(t, eatT(i), 0.25), s: lerp(1.5, 1, eo(prog(t, eatT(i), 0.3))) });
      c += ctext(0, 96, 'たべた ようすを かく', { size: 34, w: 900, fill: C.ink });
      out += g(c, { x: 1580, y: 450, o: rO, s: lerp(0.94, 1, eo(rO)) });
    }
    out += tag(shx + 150, shy - 30, shx + 60, 290, 'まんぷく…', prog(t, cue(1) + 0.5, 0.3) * (turn ? 1 : 0), { col: AQ.sharkD, size: 44 });
    out += lab(1560, 290, 'おいかけない', prog(t, cue(1) + d1 * 0.5, 0.3), { col: C.blueUi, size: 48 });
    out += pop(badge('ちからを むだに つかわない', { fill: C.blueUi, size: 46 }), t, cue(3) + 0.5, 900, 730);
    out += kidShow('S', t, 1740, 850, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 5. くふう②：1ぴきずつ きまった 場所で ごはん。食べた 数が わかる。小さな 魚は はなれた ところで
const signA = (x, y) => `<line x1="${x}" y1="200" x2="${x}" y2="${y}" stroke="#7a8794" stroke-width="10"/><circle cx="${x}" cy="${y}" r="52" fill="#fff" stroke="${C.blueUi}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="26" fill="${C.blueUi}"/>`;
const signB = (x, y) => `<line x1="${x}" y1="200" x2="${x}" y2="${y}" stroke="#7a8794" stroke-width="10"/><circle cx="${x}" cy="${y}" r="52" fill="#fff" stroke="${C.ochre}" stroke-width="10"/><path d="M ${x} ${y - 30} L ${x + 28} ${y + 20} L ${x - 28} ${y + 20} Z" fill="${C.yellow}" stroke="${C.ochre}" stroke-width="4" stroke-linejoin="round"/>`;
SCENES.push({
  id: 'seat',
  draw(t) {
    let out = tank(t, { deck: true }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const S = 2.7, NOSE = 78 * S, AX = 300, AY = 370, BX = 430, BY = 630;
    const aK = eio(prog(t, cue(0) + d0 * 0.2, 1.9)), bK = eio(prog(t, cue(0) + d0 * 0.34, 1.9));
    // えさ：[どちらの サメ, 落ちはじめ]
    const BT = [['A', cue(0) + d0 * 0.6], ['B', cue(0) + d0 * 0.76], ['A', cue(1) + d1 * 0.12], ['B', cue(1) + d1 * 0.36], ['A', cue(1) + d1 * 0.6]];
    const cnt = w => BT.filter(([k, st]) => k === w && t >= st + 0.75).length;
    const mo = w => BT.some(([k, st]) => k === w && t > st + 0.35 && t < st + 0.9);
    out += signA(AX, AY) + signB(BX, BY);
    // 小さな 魚の むれ：はじめは 右下、ごはんの ときは 右上の すみへ（右上へ 進む・右むき）
    const mvK = eo(prog(t, cue(2) + 0.2, 2.0));
    if (mvK > 0) out += school(lerp(2200, 1500, mvK), 390, 2.2, -1, t, { n: 9 });
    if (t > cue(2) + 0.6) for (let i = 0; i < 14; i++) { const f = ((t * 0.5 + rnd(i, 41)) % 1); out += `<circle cx="${1480 + rnd(i, 42) * 220}" cy="${216 + f * 150}" r="6" fill="${AQ.o}" opacity="${1 - f}"/>`; }
    out += shark(lerp(1850, AX + 62 + NOSE, aK), AY + Math.sin(t * 1.3) * 4, S, -1, { t, mouth: mo('A') ? 'open' : 'closed', full: cnt('A') / 3 });
    out += shark(lerp(1950, BX + 62 + NOSE, bK), BY + Math.sin(t * 1.3 + 2) * 4, S, -1, { t: t + 2, mouth: mo('B') ? 'open' : 'closed', full: cnt('B') / 3 });
    BT.forEach(([k, st]) => { const q = prog(t, st, 0.75); if (q > 0 && q < 1) out += bait((k === 'A' ? AX : BX) + 70, lerp(190, (k === 'A' ? AY : BY) + 16, q * q), 2.4); });
    out += keeper(700, 196, 0.8, -1, { arm: Math.max(...BT.map(([, st]) => win(t, st - 0.3, st + 0.3, 0.2))) });
    out += kufuu('2', '1ぴきずつ、きまった ばしょで ごはん', t, C.accent, 1300);
    out += lab(AX + 250, AY - 120, 'じぶんの ばしょ', win(t, cue(0) + d0 * 0.5, cue(1) - 0.2, 0.3), { col: C.blueUi, size: 42 });
    // 食べた 数
    const rO = win(t, cue(1) - 0.1, cue(2) - 0.2, 0.3);
    if (rO > 0) {
      let c = card(480, 260) + ctext(0, -84, 'たべた かず', { size: 40, w: 900, fill: AQ.keeperD });
      [['A', C.blueUi, -20], ['B', C.ochre, 60]].forEach(([w, col, y]) => {
        c += `<circle cx="-180" cy="${y}" r="26" fill="#fff" stroke="${col}" stroke-width="7"/>` + (w === 'A' ? `<circle cx="-180" cy="${y}" r="12" fill="${col}"/>` : `<path d="M -180 ${y - 14} L -167 ${y + 9} L -193 ${y + 9} Z" fill="${C.yellow}" stroke="${col}" stroke-width="3"/>`);
        for (let i = 0; i < 3; i++) c += `<rect x="${-130 + i * 66}" y="${y - 26}" width="52" height="52" rx="10" fill="#f3efe4" stroke="#c9c2ae" stroke-width="3"/>` + (i < cnt(w) ? bait(-104 + i * 66, y, 1.7) : '');
        c += text(96, y + 2, cnt(w) + 'こ', { size: 44, w: 900, fill: col, anchor: 'start' });
      });
      out += g(c, { x: 1250, y: 340, o: rO, s: lerp(0.94, 1, eo(rO)) });
    }
    out += lab(1130, 260, 'はなれた ところで ごはん', prog(t, cue(2) + d2 * 0.45, 0.3), { col: AQ.yD, size: 44 });
    out += kidShow('B', t, 1740, 850, { s: 0.5, start: cue(3) - 0.9, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 6. くふう③：いっしょに くらす あいてを えらぶ（ねらう あいてとは いっしょに しない・口に 入らない 大きさ）
// えものを ねらう 魚（細長い 形）。s＝1 で 長さ およそ 150
const hunter = (x, y, s = 1, dir = 1, t = 0) => `<g transform="translate(${x} ${y}) scale(${dir * s} ${s})"><g transform="rotate(${Math.sin(t * 6) * 8} -60 0)"><path d="M-60 0L-84 -18Q-78 0 -84 18Z" fill="#4f7f78"/></g><path d="M-10 -12L4 -26L14 -12Z" fill="#4f7f78"/><path d="M70 2Q40 -16 -10 -14Q-50 -12 -64 0Q-50 12 -10 14Q40 14 70 2Z" fill="#8fbdb2" stroke="#4f7f78" stroke-width="1.6"/><path d="M68 4Q52 12 34 9" fill="none" stroke="#2f4f4a" stroke-width="2"/><path d="M40 9l3 5l3 -5M49 9l3 5l3 -5M58 7l3 5l3 -5" fill="#fff"/><circle cx="46" cy="-4" r="4.4" fill="#fff"/><circle cx="47" cy="-4" r="2.5" fill="#2a2924"/><path d="M40 -11l11 3" stroke="#2f4f4a" stroke-width="2.4" stroke-linecap="round"/></g>`;
const bracketV = (x, y0, y1, col = C.red) => `<path d="M ${x - 14} ${y0} L ${x + 14} ${y0} M ${x} ${y0} L ${x} ${y1} M ${x - 14} ${y1} L ${x + 14} ${y1}" stroke="${col}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
SCENES.push({
  id: 'choose',
  draw(t) {
    let out = tank(t) + topBadge();
    const d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3);
    out += kufuu('3', 'いっしょに くらす あいてを えらぶ', t, C.redUi, 1120);
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4), bO = prog(t, cue(2) - 0.2, 0.4);
    if (aO > 0) {
      const xk = prog(t, cue(1) + d1 * 0.55, 0.35), dv = eo(prog(t, cue(1) + d1 * 0.45, 0.5));
      let a = pop(text(0, 0, '？', { size: 150, w: 900, fill: '#fff', extra: `stroke="${AQ.w3}" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, cue(0) + 0.8, 960, 260, { end: cue(1) + d1 * 0.4 });
      a += hunter(520, 470 + Math.sin(t * 1.4) * 6, 3.2, 1, t) + school(1400, 470, 2.6, -1, t, { col: AQ.b, colD: AQ.bD, n: 8 });
      a += lab(520, 640, 'さかなを ねらう ほう', prog(t, cue(1) + 0.3, 0.3), { col: '#3f6f68', size: 40 }) + lab(1350, 640, 'ねらわれる ほう', prog(t, cue(1) + 0.9, 0.3), { col: AQ.bD, size: 40 });
      a += `<line x1="960" y1="${lerp(180, 180, dv)}" x2="960" y2="${lerp(180, 800, dv)}" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="${dv > 0 ? 0.9 : 0}"/>`;
      a += g(cross(960, 450, 1.3), { o: xk }) + lab(960, 730, 'いっしょに しない', xk, { col: C.red, size: 48 });
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      const GX = 430, GY = 470, GS = 4.2, op = eio(prog(t, cue(2) + d2 * 0.22, 0.6));
      const mx = GX + 62 * GS + 34, mh = (10 + 24 * op) * GS / 2;
      let b = grouper(GX, GY, GS, 1, { t, open: op });
      b += g(bracketV(mx, GY + 4 - mh, GY + 4 + mh) + '', { o: prog(t, cue(2) + d2 * 0.3, 0.3) });
      b += lab(mx + 20, GY + 4 + mh + 60, 'くちの はば', prog(t, cue(2) + d2 * 0.34, 0.3), { col: C.red, size: 38 });
      // 小さい 魚：入る／せの 高い 魚：入らない
      const s1 = prog(t, cue(2) + d2 * 0.5, 0.4), s2 = prog(t, cue(2) + d2 * 0.68, 0.4);
      b += g(fish(1010, GY + 4, 4.2, -1, { t }) + bracketV(1090, GY + 4 - 38, GY + 4 + 38, AQ.yD), { o: s1 });
      b += lab(1030, GY + 130, 'はいる', prog(t, cue(2) + d2 * 0.56, 0.3), { col: AQ.yD, size: 40 });
      const go = eio(prog(t, cue(3) + d3 * 0.5, 2.4)), tx = 1500 + go * 190, tdir = go > 0 ? 1 : -1;
      b += g(tallFish(tx, GY + 4, 4.6, tdir, { t }) + (go > 0 ? '' : bracketV(1640, GY + 4 - 120, GY + 4 + 120, AQ.oD)), { o: s2 });
      b += lab(1500, GY + 190, 'はいらない', prog(t, cue(2) + d2 * 0.78, 0.3) * (1 - prog(t, cue(3) + 0.1, 0.3)), { col: C.red, size: 44 });
      b += g(`<circle cx="${tx}" cy="${GY + 4}" r="170" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="26 16"/>`, { o: win(t, cue(3) + 0.3, cue(3) + d3 * 0.5, 0.3) });
      b += lab(1180, 250, 'くちに はいらない おおきさを えらぶ', prog(t, cue(3) + 0.5, 0.3), { col: C.redUi, size: 46 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. それでも ゼロでは ない → だから 毎日 ようすを 見る
SCENES.push({
  id: 'notzero',
  draw(t) {
    let out = tank(t, { deck: true }) + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    // バケツ（やすむ ところ）
    const kO = prog(t, cue(1) - 0.2, 0.4);
    out += g(`<path d="M 520 116 L 680 116 L 664 196 L 536 196 Z" fill="#bfe3ef" stroke="#5f8fa6" stroke-width="6" stroke-linejoin="round"/><rect x="512" y="106" width="176" height="16" rx="8" fill="#5f8fa6"/>`, { o: kO });
    // サメは はなれた ところで ゆっくり（その場で ゆれる）
    out += shark(1420, 640 + Math.sin(t * 1.1) * 8, 3.0, -1, { t });
    // むれ（右へ ゆっくり）
    const gx = 940 + t * 12, gy = 420, ck0 = cue(1) + d1 * 0.28;
    out += school(gx, gy, 2.4, 1, t, { n: 8 });
    [0, 3, 5, 1].forEach((j, i) => { const [ox, oy] = SCH[j]; out += pop(`<circle r="26" fill="#fff"/>` + check(1.0), t, ck0 + i * 0.35, gx + ox, gy + oy - 46); });
    // よわった 魚：おくれて ふらふら → あみで すくって バケツへ（まっすぐ 上へ）
    const wx = Math.min(600, 470 + t * 9), nt = cue(1) + d1 * 0.56, nk = eio(prog(t, nt, 0.7)), up = eio(prog(t, nt + 0.9, 1.2));
    const wy = lerp(540, 158, up) + (up > 0 ? 0 : Math.sin(t * 2.3) * 10);
    if (nk > 0) {
      const ny = lerp(160, wy, up > 0 ? 1 : nk);
      out += `<line x1="${wx + 70}" y1="60" x2="${wx + 44}" y2="${ny - 6}" stroke="#7a8794" stroke-width="9" stroke-linecap="round"/>`;
      out += `<path d="M ${wx - 52} ${ny - 6} Q ${wx} ${ny + 78} ${wx + 52} ${ny - 6}" fill="rgba(255,255,255,0.35)" stroke="#fff" stroke-width="5"/><ellipse cx="${wx}" cy="${ny - 6}" rx="52" ry="12" fill="none" stroke="#7a8794" stroke-width="8"/>`;
    }
    out += fish(wx, wy, 2.6, 1, { t, weak: 1, col: AQ.pale, colD: AQ.paleD, rot: up > 0 ? 0 : 10 + Math.sin(t * 2) * 8 });
    if (up < 0.05) out += `<path d="M ${wx + 30} ${wy - 44} q 8 -12 16 0 M ${wx + 4} ${wy - 56} q 8 -12 16 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${0.5 + 0.4 * Math.sin(t * 5)}"/>`;
    out += tag(wx - 20, wy + 34, wx + 60, 700, 'よわった さかな', win(t, cue(0) + d0 * 0.3, nt - 0.1, 0.3), { col: AQ.paleD, size: 42 });
    out += keeper(800, 196, 0.8, -1, { arm: nk > 0 ? 0.5 : 0 });
    out += g(`<rect x="${1300 - (tw('それでも、ゼロでは ない', 46, 900) + 56) / 2}" y="44" width="${tw('それでも、ゼロでは ない', 46, 900) + 56}" height="80" rx="40" fill="#fff" stroke="${AQ.sharkD}" stroke-width="5"/>` + ctext(1300, 86, 'それでも、ゼロでは ない', { size: 46, w: 900, fill: AQ.sharkD }), { o: prog(t, 0.4, 0.4) });
    out += lab(1180, 280, 'よわった さかなが、まれに…', win(t, cue(0) + d0 * 0.45, cue(1) - 0.2, 0.3), { col: AQ.sharkD, size: 44 });
    out += lab(1180, 740, 'まいにち、みんなが げんきか みて いる', prog(t, cue(1) + d1 * 0.4, 0.3), { col: AQ.keeperD, size: 44 });
    out += tag(600, 150, 420, 300, 'やすむ ところ', prog(t, nt + 2.2, 0.3), { col: '#5f8fa6', size: 40 });
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 320, NXc = -620, as = OPTS[2][1];
      let a = pop(card(1420, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.redUi}"/>` + text(NXc, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1180, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const XS = [380, 960, 1540], ST = [2.6, cue(1) + 0.3, cue(1) + 1.6];
      [['① おなか いっぱいに する', C.blueUi], ['② きまった ばしょで ごはん', C.accent], ['③ あいてを えらぶ', C.redUi]].forEach(([s, col], i) => { a += pop(badge(s, { fill: col, size: 36 }), t, ST[i], XS[i], 530); });
      a += pop(shark(0, 0, 1.6, 1, { t, sleepy: 1, full: 1 }), t, ST[0], XS[0], 690);
      a += pop(`<line x1="-150" y1="-90" x2="-150" y2="-10" stroke="#7a8794" stroke-width="8"/><circle cx="-150" cy="0" r="34" fill="#fff" stroke="${C.blueUi}" stroke-width="8"/><circle cx="-150" cy="0" r="16" fill="${C.blueUi}"/>` + shark(30, 4, 1.5, -1, { t }), t, ST[1], XS[1], 690);
      a += pop(grouper(-90, 0, 1.5, 1, { t }) + tallFish(110, 0, 2.4, -1, { t }), t, ST[2], XS[2], 690);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(2) - 0.2, 400, 172);
      const items = [
        [g(eyeIcon(0.3)), [['ごはんの じかんに、', cue(2)], ['サメが どこで たべるか みよう', cue(2)]], C.ink],
        [fish(0, 0, 2.4, 1, {}), [['ちいさな さかなは、', cue(3)], ['どこで たべて いるかな', cue(3)]], C.ink],
        [grouper(0, 0, 0.62, 1, { open: 1 }), [['おおきな さかなの くちと、ちいさな', cue(4)], ['さかなの からだの たかさを くらべよう', cue(4)]], C.ink],
        [warnIcon(0.5), [['すいそうの ガラスは、', cue(5)], ['たたかない', cue(5)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 950, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 306 + i * 132;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - 26 + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      b += g(text(188, 306 + 86, '（じかんは、すいぞくかんの あんないで たしかめよう）', { size: 28, w: 700, anchor: 'start', fill: C.muted }), { o: prog(t, cue(2) + 1.0, 0.35) * (1 - prog(t, cue(3) - 0.3, 0.3)) });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      const water = `<rect x="-300" y="-190" width="600" height="380" fill="${AQ.w2}"/><rect x="-300" y="150" width="600" height="40" fill="${AQ.sand}"/>`;
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① サメは どこで 食べる？
      const p1 = ph(cue(2) - 0.2, cue(3) - 0.1);
      if (p1 > 0) {
        let q = water + `<line x1="-200" y1="-190" x2="-200" y2="-40" stroke="#7a8794" stroke-width="8"/><circle cx="-200" cy="-30" r="36" fill="#fff" stroke="${C.blueUi}" stroke-width="8"/><circle cx="-200" cy="-30" r="17" fill="${C.blueUi}"/>`;
        q += shark(10, -22 + Math.sin(t * 1.4) * 4, 1.9, -1, { t, mouth: Math.sin(t * 3) > 0.3 ? 'open' : 'closed' });
        const f = (t * 0.7) % 1; q += bait(-156, lerp(-190, -16, f * f), 1.9, 1 - f * 0.3);
        q += ctext(150, 120, 'どこで たべる？', { size: 36, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② 小さな 魚は どこで？
      const p2 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        let q = water + shark(-170, 60, 1.3, -1, { t, sleepy: 1, full: 1 });
        for (let i = 0; i < 10; i++) { const f = ((t * 0.5 + rnd(i, 51)) % 1); q += `<circle cx="${90 + rnd(i, 52) * 170}" cy="${-190 + f * 110}" r="5" fill="${AQ.o}" opacity="${1 - f}"/>`; }
        q += school(214, -70, 1.7, 1, t, { n: 7 });
        q += `<ellipse cx="170" cy="-76" rx="${134 + Math.sin(t * 5) * 3}" ry="${88 + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 10"/>`;
        q += ctext(-150, -130, 'はなれた', { size: 34, w: 900, fill: '#fff' }) + ctext(-150, -88, 'すみで？', { size: 34, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ 口と 体の 高さ
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = water + grouper(-150, -10, 2.3, 1, { t, open: 1 }) + bracketV(18, -10 + 4 - 37, -10 + 4 + 37);
        q += tallFish(170, -10, 2.9, -1, { t }) + bracketV(260, -10 - 75, -10 + 75, AQ.oD);
        q += ctext(0, 128, 'くちに はいりそう？', { size: 36, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p3 });
      }
      // ④ ガラスを たたかない
      const p4 = prog(t, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        let q = water + school(-90, -40, 1.8, 1, t, { n: 7 }) + shark(60, 70, 1.2, 1, { t });
        q += `<rect x="-300" y="-190" width="600" height="380" fill="#fff" opacity="0.12"/><path d="M -240 -150 L -120 -150 L -260 -10 Z" fill="#fff" opacity="0.2"/>`;
        const kn = Math.abs(Math.sin(t * 6)) * 10;
        q += `<g transform="translate(${200 - kn} 30) rotate(-20)"><rect x="-40" y="-36" width="80" height="72" rx="30" fill="#f6d6bd" stroke="#ecc0a2" stroke-width="5"/><path d="M -22 -30 L -22 22 M -2 -32 L -2 24 M 18 -30 L 18 22" stroke="#ecc0a2" stroke-width="4" stroke-linecap="round"/></g>`;
        q += `<path d="M 130 -30 l -22 -14 M 126 4 l -26 0 M 130 36 l -22 14" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" opacity="${0.4 + 0.5 * Math.abs(Math.sin(t * 6))}"/>`;
        q += g(noSign(84), { x: 190, y: 26 });
        q += ctext(-120, 126, 'たたかない', { size: 40, w: 900, fill: '#fff' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(2) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 846, { s: 0.62, start: cue(2) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「すいぞくかんの おおきな さかな」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
