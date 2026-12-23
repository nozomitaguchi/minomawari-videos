// みのまわり図鑑 動画「スケートのスピンは、うでをちぢめるとなぜ速くなるの？」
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
const TOPIC = 'スケート';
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


// ---------- スケートのスピンの道具 ----------
const TAU = Math.PI * 2;
const F1 = v => Math.round(v * 10) / 10;
const fit = (str, maxw, size, w = 900) => Math.min(size, Math.floor(size * maxw / Math.max(1, tw(str, size, w, 0.04))));
// うでの広げぐあい armFn(時刻)（1=広げる 0=よせる）から、回った角度を出す。広げて wOut 回/秒、よせると ratio 倍
function spinPhi(t, armFn, wOut, ratio = 6, t0 = 0) {
  let a = 0; const dt = 1 / 60;
  for (let x = t0; x < t; x += dt) a += dt * wOut * ratio / (1 + (ratio - 1) * armFn(x));
  return a * TAU;
}
const SK = { dress: '#d9457a', dressDark: '#a92e5c', hair: '#5a3b2a', skin: '#f6d2b8', boot: '#ffffff', ice: '#e6f3fa', ice2: '#cfe6f3' };
// 正面から見た、回る人。phi=回った角度、arm=うで（1 広げる〜0 よせる）。足もとが (0,0)
function skater(phi, arm, { dress = SK.dress, dark = SK.dressDark, hair = SK.hair, seat = false, bottles = false, spd = 0, pony = false } = {}) {
  const c = Math.cos(phi), s = Math.sin(phi);
  const P = (x, z) => x * c + z * s, Dp = (x, z) => -x * s + z * c;
  let back = '', front = '';
  // うで
  [1, -1].forEach(sg => {
    const H = [sg * lerp(10, 185, arm), lerp(44, 0, arm), lerp(-258, -300, arm)];
    const E = [sg * lerp(64, 110, arm), lerp(18, 0, arm), lerp(-232, -298, arm)];
    const S = [sg * 34, 0, -294];
    const hx = P(H[0], H[1]);
    let a = `<path d="M ${F1(P(S[0], S[1]))} ${S[2]} L ${F1(P(E[0], E[1]))} ${F1(E[2])} L ${F1(hx)} ${F1(H[2])}" fill="none" stroke="${dark}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (bottles) a += `<g transform="translate(${F1(hx)} ${F1(H[2] - 30)})"><rect x="-13" y="-34" width="26" height="62" rx="8" fill="#bfe3f5" stroke="#6aa6c8" stroke-width="3"/><rect x="-13" y="-8" width="26" height="36" rx="6" fill="#5fb2e6" opacity="0.8"/><rect x="-8" y="-44" width="16" height="12" rx="3" fill="#3f79a8"/></g>`;
    a += `<circle cx="${F1(hx)}" cy="${F1(H[2])}" r="13" fill="${SK.skin}"/>`;
    if (Dp(H[0], H[1]) >= 0) front += a; else back += a;
  });
  let out = '';
  // 足
  let legsB = '', legsF = '';
  if (seat) {
    [1, -1].forEach(sg => {
      const hx = P(sg * 14, 0), kx = P(sg * 17, 60), d = Dp(sg * 17, 60);
      const l = `<path d="M ${F1(hx)} -152 L ${F1(kx)} -148" stroke="${dark}" stroke-width="26" stroke-linecap="round"/><path d="M ${F1(kx)} -146 L ${F1(kx)} -78" stroke="${SK.skin}" stroke-width="18" stroke-linecap="round"/><ellipse cx="${F1(kx + 6 * s)}" cy="-66" rx="${F1(13 + 8 * Math.abs(s))}" ry="11" fill="#e86a5c"/>`;
      if (d >= 0) legsF += l; else legsB += l;
    });
    const bx = -52 * s, bw = 84 * Math.abs(c) + 16;
    const backrest = `<rect x="${F1(bx - 5)}" y="-190" width="10" height="46" fill="#58677a"/><rect x="${F1(bx - bw / 2)}" y="-296" width="${F1(bw)}" height="118" rx="14" fill="#6f8196" stroke="#58677a" stroke-width="4"/>`;
    // いすの足
    out += `<ellipse cx="0" cy="-6" rx="96" ry="16" fill="#000" opacity="0.08"/>`;
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; out += `<path d="M 0 -30 L ${F1(84 * Math.cos(a))} ${F1(-14 + 12 * Math.sin(a))}" stroke="#58677a" stroke-width="9" stroke-linecap="round"/><circle cx="${F1(84 * Math.cos(a))}" cy="${F1(-8 + 12 * Math.sin(a))}" r="8" fill="#3d4856"/>`; }
    out += `<rect x="-8" y="-136" width="16" height="108" rx="4" fill="#8794a3"/>`;
    if (c >= 0) out += backrest;
    out += back + legsB + `<ellipse cx="0" cy="-138" rx="70" ry="16" fill="#6f8196" stroke="#58677a" stroke-width="4"/>`;
    front += c < 0 ? '@@BACKREST@@' + backrest : '';
  } else {
    out += back;
    [1, -1].forEach(sg => {
      const x = P(sg * 11, 0);
      out += `<rect x="${F1(x - 9)}" y="-160" width="18" height="124" rx="8" fill="#f0c4ae"/><path d="M ${F1(x - 11)} -46 L ${F1(x + 11)} -46 L ${F1(x + 11 + 12 * Math.abs(s) * Math.sign(s || 1))} -8 L ${F1(x - 11 - 2)} -8 Z" fill="${SK.boot}" stroke="#b9c7d2" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M ${F1(x - 10 - 20 * Math.abs(s))} -2 L ${F1(x + 10 + 26 * Math.abs(s))} -2" stroke="#8d9aa6" stroke-width="6" stroke-linecap="round"/>`;
    });
  }
  // 体
  const fl = 66 + 26 * clamp(spd);
  out += `<path d="M -36 -302 Q 0 -312 36 -302 L 24 -214 L ${fl} ${-150 - 14 * clamp(spd)} Q 0 ${-134 - 4 * clamp(spd)} ${-fl} ${-150 - 14 * clamp(spd)} L -24 -214 Z" fill="${dress}"/>`;
  [0, 2.1, 4.2].forEach(a => { const k = Math.cos(phi + a); if (k > 0.1) out += `<ellipse cx="${F1(46 * Math.sin(phi + a))}" cy="-170" rx="${F1(8 * k)}" ry="8" fill="#ffe27a"/>`; });
  if (c > 0.1) out += `<ellipse cx="${F1(26 * s)}" cy="-276" rx="${F1(9 * c)}" ry="9" fill="#ffe27a"/>`;
  out += legsF;
  // 頭
  let head = `<rect x="-9" y="-316" width="18" height="18" fill="${SK.skin}"/>`;
  if (pony) { const px = -50 * s; if (c >= 0) head += `<ellipse cx="${F1(px)}" cy="-336" rx="${F1(14 + 10 * Math.abs(s))}" ry="34" fill="${hair}"/>`; }
  head += `<circle cx="0" cy="-352" r="48" fill="${hair}"/>`;
  if (c > 0.05) {
    head += `<ellipse cx="${F1(24 * s)}" cy="-346" rx="${F1(43 * c)}" ry="40" fill="${SK.skin}"/>`;
    [0.45, -0.45].forEach(a => { const k = Math.cos(phi + a); if (k > 0.15) head += `<ellipse cx="${F1(40 * Math.sin(phi + a))}" cy="-348" rx="${F1(5.5 * k)}" ry="7.5" fill="#2b2420"/>`; });
    [0.85, -0.85].forEach(a => { const k = Math.cos(phi + a); if (k > 0.2) head += `<ellipse cx="${F1(38 * Math.sin(phi + a))}" cy="-330" rx="${F1(9 * k)}" ry="7" fill="#f2a6a0" opacity="0.8"/>`; });
    head += `<path d="M ${F1(40 * s - 9 * c)} -328 Q ${F1(40 * s)} ${-328 + 9} ${F1(40 * s + 9 * c)} -328" fill="none" stroke="#2b2420" stroke-width="4" stroke-linecap="round"/>`;
  }
  head += `<path d="M -48 -356 Q -44 -402 0 -400 Q 44 -402 48 -356 Q 22 -380 0 -376 Q -22 -380 -48 -356 Z" fill="${hair}"/>`;
  if (pony) { const px = -50 * s; if (c < 0) head += `<ellipse cx="${F1(px)}" cy="-336" rx="${F1(14 + 10 * Math.abs(s))}" ry="34" fill="${mix(hair, '#000000', 0.12)}"/>`; }
  else head += `<circle cx="0" cy="-408" r="17" fill="${hair}"/><rect x="-14" y="-398" width="28" height="7" rx="3" fill="#ffe27a"/>`;
  const fr = front.split('@@BACKREST@@');
  out += fr[0] + head + (fr[1] || '');
  // 速いときの線
  const sp = clamp(spd);
  if (sp > 0.05) [[-250, 150, 20], [-120, 120, 16]].forEach(([y, rx, ry], i) => {
    out += `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#8fc3e6" stroke-width="5" stroke-linecap="round" stroke-dasharray="90 150" stroke-dashoffset="${F1(-phi * 60 + i * 80)}" opacity="${0.75 * sp}"/>`;
  });
  return out;
}
// 上から見た、回る人。R=うでを広げたときの手までの長さ
function skaterTop(phi, arm, { R = 240, glow = 0, dress = SK.dress, dark = SK.dressDark } = {}) {
  const r = lerp(R * 0.2, R, arm), deg = phi * 180 / Math.PI;
  let o = `<g transform="rotate(${F1(deg)})">`;
  [1, -1].forEach(sg => {
    if (glow > 0) o += `<circle cx="${F1(sg * r)}" cy="0" r="34" fill="#ffb020" opacity="${0.55 * glow}"/>`;
    o += `<path d="M ${sg * 34} 0 L ${F1(sg * r)} 0" stroke="${dark}" stroke-width="24" stroke-linecap="round"/><circle cx="${F1(sg * r)}" cy="0" r="17" fill="${SK.skin}"/>`;
  });
  o += `<ellipse cx="0" cy="0" rx="58" ry="30" fill="${dress}"/><circle cx="0" cy="-30" r="9" fill="${SK.skin}"/><circle cx="0" cy="0" r="34" fill="${SK.hair}"/><circle cx="0" cy="26" r="13" fill="${mix(SK.hair, '#000000', 0.15)}"/></g>`;
  return o;
}
// スケートリンク
function rink(t) {
  let o = `<rect width="1920" height="1080" fill="#d5e7f2"/>`;
  for (let i = 0; i < 16; i++) o += `<circle cx="${60 + i * 122}" cy="${250 + (i % 2) * 34}" r="26" fill="${['#f2b8a6', '#f6d28c', '#b8d8b0', '#c3b8e6'][i % 4]}" opacity="0.55"/>`;
  o += `<rect x="0" y="330" width="1920" height="110" fill="#ffffff"/><rect x="0" y="330" width="1920" height="16" fill="#d9614f"/><rect x="0" y="428" width="1920" height="12" fill="#b9cbd8"/>`;
  o += `<linearGradient id="iceg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK.ice2}"/><stop offset="1" stop-color="${SK.ice}"/></linearGradient><rect x="0" y="440" width="1920" height="640" fill="url(#iceg)"/>`;
  [[300, 560, 260], [1300, 520, 320], [900, 980, 420], [1650, 760, 200], [160, 860, 180]].forEach(([x, y, w]) => { o += `<path d="M ${x} ${y} q ${w / 2} -14 ${w} 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`; });
  return o;
}
const iceShadow = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${110 * s}" ry="${20 * s}" fill="#7fa9c4" opacity="0.35"/>`;
// まるい矢印（回るしるし）
const circArrow = (r, col, sw = 10, a0 = -60, a1 = 240) => {
  const p = a => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)], [x0, y0] = p(a0), [x1, y1] = p(a1);
  const tx = -Math.sin(a1 * Math.PI / 180), ty = Math.cos(a1 * Math.PI / 180), nx = Math.cos(a1 * Math.PI / 180), ny = Math.sin(a1 * Math.PI / 180), h = sw * 2.2;
  return `<path d="M ${F1(x0)} ${F1(y0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${F1(x1)} ${F1(y1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x1 + nx * h)} ${F1(y1 + ny * h)} L ${F1(x1 + tx * h * 1.5)} ${F1(y1 + ty * h * 1.5)} L ${F1(x1 - nx * h)} ${F1(y1 - ny * h)} Z" fill="${col}"/>`;
};
// 飛びこみの選手（tuck 0=のばす 1=丸める）。頭が上（-y）
function diverFig(tuck) {
  const ext = `<path d="M -10 -66 L -7 -150 M 10 -66 L 7 -150" stroke="${SK.skin}" stroke-width="14" stroke-linecap="round"/><rect x="-16" y="0" width="32" height="112" rx="15" fill="${SK.skin}"/><rect x="-21" y="-74" width="42" height="92" rx="18" fill="#2f6fb5"/><circle cx="0" cy="-96" r="25" fill="${SK.skin}"/><path d="M -25 -98 A 25 25 0 0 1 25 -98 Z" fill="#e8543a"/>`;
  const tk = `<circle cx="0" cy="4" r="46" fill="#2f6fb5"/><ellipse cx="24" cy="6" rx="24" ry="42" fill="${SK.skin}"/><path d="M -8 -22 Q 40 -10 44 22" fill="none" stroke="${SK.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="14" cy="-48" r="25" fill="${SK.skin}"/><path d="M -11 -50 A 25 25 0 0 1 39 -50 Z" fill="#e8543a"/>`;
  return g(ext, { o: 1 - clamp(tuck * 1.6 - 0.3) }) + g(tk, { o: clamp(tuck * 1.6 - 0.3) });
}
const onigiri = `<path d="M 0 -52 Q 16 -52 48 18 Q 60 46 30 48 L -30 48 Q -60 46 -48 18 Q -16 -52 0 -52 Z" fill="#fff" stroke="#d9d2c2" stroke-width="5"/><rect x="-24" y="8" width="48" height="42" rx="6" fill="#2d3a2f"/>`;
const muscle = `<path d="M -56 34 Q -60 4 -30 -4 L 6 -40 Q 0 -62 18 -66 Q 40 -68 44 -46 L 40 -20 Q 62 0 50 30 Q 20 50 -56 34 Z" fill="${SK.skin}" stroke="#c99a7e" stroke-width="5" stroke-linejoin="round"/><path d="M -10 6 Q 14 -18 36 4" fill="none" stroke="#c99a7e" stroke-width="5" stroke-linecap="round"/>`;
const warnIcon = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });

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
// 1. つかみ：うでをよせると、きゅうに速く回る
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = rink(t) + topBadge();
    const tIn = cue(1) + (cueE(1) - cue(1)) * 0.5;
    const armF = x => 1 - eio(prog(x, tIn, 0.9));
    const arm = armF(t), phi = spinPhi(t, armF, 0.42, 6);
    out += iceShadow(960, 792, 1.2) + g(skater(phi, arm, { spd: 1 - arm }), { x: 960, y: 790, s: 1.25 });
    out += pop(badge('スピン', { fill: C.blueUi, size: 52, pad: 44 }), t, cue(0) + 2.2, 960, 180, { end: cue(1) + 0.3 });
    out += pop(badge('うでを ぎゅっ', { fill: SK.dressDark, size: 46 }), t, tIn + 0.2, 560, 420, { end: cue(3) - 0.2 });
    out += pop(badge('きゅうに はやく！', { fill: '#d4612a', size: 46 }), t, tIn + 1.0, 1380, 420, { end: cue(3) - 0.2 });
    out += kidShow('B', t, 1680, 850, { s: 0.55, start: cue(2) - 1.4, n: 0, side: 'left', look: [-7, -4], end: cue(3) + 0.2 });
    const cO = win(t, cue(3) + 0.3, cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const q = 'けりなおして いないのに、なぜ はやく なるの？', sz = fit(q, 1180, 58);
      out += g(card(1320, 150) + ctext(0, 4, q, { size: sz, w: 900 }), { x: 960, y: 200 - (1 - eo(prog(t, cue(3) + 0.3, 0.5))) * 30, o: cO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">スケートの <tspan fill="${SK.dress}">スピン</tspan>は、</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">うでを ちぢめると なぜ <tspan fill="#d4612a">速く</tspan>なるの？</text>`, { x: 960, y: 570, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const a2 = x => (Math.floor((x - t0) / 1.6) % 2 === 0 ? 1 : 0), ar = x => { const u = (x - t0) / 1.6, f = u - Math.floor(u), on = Math.floor(u) % 2 === 0 ? 1 : 0; return f < 0.25 ? lerp(1 - on, on, eio(f / 0.25)) : on; };
      out += pop(g(skater(spinPhi(t, ar, 0.4, 5, t0), ar(t), { spd: 1 - ar(t) }), { s: 0.62 }), t, t0 + 1.8, 960, 900);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'うでの おもさが、からだの まんなかに ちかづく'], ['②', 'うでを よせる ときに、こおりを つよく けっている'], ['③', 'うでを ちぢめると、かぜが あたらなく なる']];
    const sz = Math.min(...opts.map(([, s]) => fit(s, 1040, 50, 700)));
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-610" y="-76" width="1220" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1200, 132) +
        `<circle cx="-520" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-520, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-456, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 760, 390 + i * 168);
    });
    out += kidShow('S', t, 1690, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1690, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 上から見る：じくから遠い重さほど、回り方を変えにくい
SCENES.push({
  id: 'top',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const armF = x => 1 - eio(prog(x, cue(3) + 0.6, 1.0));
    const arm = armF(t), phi = spinPhi(t, armF, 0.16, 4);
    // 正面の人と、じく
    const FX = 400, FY = 800;
    out += `<ellipse cx="${FX}" cy="${FY + 4}" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(phi, arm, {}), { x: FX, y: FY, s: 1.15 });
    const ax = eo(prog(t, cue(0) + 1.0, 1.0));
    if (ax > 0) {
      out += `<line x1="${FX}" y1="${lerp(540, 220, ax)}" x2="${FX}" y2="${lerp(540, 840, ax)}" stroke="${C.red}" stroke-width="7" stroke-dasharray="22 14" stroke-linecap="round"/>`;
      out += pop(badge('じく', { fill: C.red, size: 44 }), t, cue(0) + 1.8, FX + 110, 230);
    }
    // 上から見た絵
    const TX = 1240, TY = 440, R = 235;
    const tO = prog(t, cue(1) - 0.4, 0.5);
    if (tO > 0) {
      let a = `<circle r="${R + 62}" fill="${SK.ice}" stroke="${SK.ice2}" stroke-width="6"/>`;
      const r = lerp(R * 0.2, R, arm);
      a += `<circle r="${F1(r)}" fill="none" stroke="#e58a2a" stroke-width="7" stroke-dasharray="18 14" opacity="${prog(t, cue(1) + 1.6, 0.5)}"/>`;
      a += skaterTop(phi, arm, { R, glow: win(t, cue(2), cue(3) + 0.4, 0.4) * (0.7 + 0.3 * Math.sin(t * 6)) });
      a += `<circle r="9" fill="${C.red}"/>`;
      out += g(a, { x: TX, y: TY, o: tO });
      out += pop(badge('うえから みると', { fill: C.blueUi, size: 40 }), t, cue(1) - 0.2, TX, 130);
      out += pop(badge('おおきな えん', { fill: '#d4762a', size: 42 }), t, cue(1) + 2.6, TX + 330, 220, { end: cue(2) - 0.2 });
      const c2 = 'とおい おもさほど、まわりかたを かえにくい';
      out += pop(badge(c2, { fill: C.ink, size: fit(c2, 900, 44) }), t, cue(2) + 0.6, TX - 60, 786, { end: cue(3) + 0.3 });
      const c3 = 'よせると「かえにくさ」が ちいさく なる';
      out += pop(badge(c3, { fill: SK.dressDark, size: fit(c3, 900, 44) }), t, cue(3) + 1.4, TX - 60, 786);
    }
    return out;
  },
});

// 4. 回るいきおいは、そのまま
SCENES.push({
  id: 'keep',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const tIn = cue(2) + 1.6;
    const armF = x => 1 - eio(prog(x, tIn, 1.2));
    const arm = armF(t), phi = spinPhi(t, armF, 0.3, 4);
    out += `<ellipse cx="330" cy="804" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(phi, arm, { spd: (1 - arm) * 0.9 }), { x: 330, y: 800, s: 1.15 });
    // 四角：よこ＝変えにくさ、たて＝速さ、広さ＝回るいきおい（同じ）
    const A = 600 * 200, W = lerp(240, 600, arm), H = A / W, X0 = 880, Y0 = 720;
    const rO = prog(t, cue(0) + 0.4, 0.5);
    if (rO > 0) {
      let r = `<rect x="${X0}" y="${F1(Y0 - H)}" width="${F1(W)}" height="${F1(H)}" rx="18" fill="#ffd98a" stroke="#d4762a" stroke-width="8"/>`;
      r += ctext(X0 + W / 2, Y0 - H / 2 - (W < 420 ? 30 : 0), W < 420 ? 'まわる' : 'まわる いきおい', { size: 46, w: 900, fill: '#8a4a12' });
      if (W < 420) r += ctext(X0 + W / 2, Y0 - H / 2 + 30, 'いきおい', { size: 46, w: 900, fill: '#8a4a12' });
      out += g(r, { o: rO });
      const lk = prog(t, cue(1) + 1.2, 0.4);
      out += pop(badge('ひろさは おなじ まま', { fill: '#d4762a', size: 42 }), t, cue(1) + 3.0, 1200, 160);
      const dO = prog(t, cue(2) + 0.3, 0.4);
      if (dO > 0) {
        let d = `<path d="M ${X0} ${Y0 + 44} L ${F1(X0 + W)} ${Y0 + 44} M ${X0 + 18} ${Y0 + 30} L ${X0} ${Y0 + 44} L ${X0 + 18} ${Y0 + 58} M ${F1(X0 + W - 18)} ${Y0 + 30} L ${F1(X0 + W)} ${Y0 + 44} L ${F1(X0 + W - 18)} ${Y0 + 58}" fill="none" stroke="${SK.dressDark}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
        d += text(X0 + W + 30, Y0 + 46, 'かえにくさ', { size: 42, w: 900, fill: SK.dressDark, anchor: 'start' });
        d += `<path d="M ${X0 - 44} ${Y0} L ${X0 - 44} ${F1(Y0 - H)} M ${X0 - 58} ${Y0 - 18} L ${X0 - 44} ${Y0} L ${X0 - 30} ${Y0 - 18} M ${X0 - 58} ${F1(Y0 - H + 18)} L ${X0 - 44} ${F1(Y0 - H)} L ${X0 - 30} ${F1(Y0 - H + 18)}" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
        d += text(X0 - 70, Y0 - H / 2, 'はやさ', { size: 42, w: 900, fill: C.blueUi, anchor: 'end' });
        out += g(d, { o: dO });
      }
    }
    out += kidShow('S', t, 1740, 850, { s: 0.5, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 5. 計算すると、6倍より速い
SCENES.push({
  id: 'calc',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('きょうかしょの けいさんの れい', { fill: C.ochre, size: 40 }), t, 0.4, 960, 150);
    const P = [[520, 0.8, 1, '1びょうに 0.8かい', C.blueUi, cue(0) + 1.0], [1400, 5.16, 0, '1びょうに およそ 5かい', '#d4612a', cue(1) - 0.2]];
    P.forEach(([x, w, arm, lab, col, st]) => {
      const o = prog(t, st, 0.5); if (o <= 0) return;
      let a = card(700, 560, { fill: SK.ice });
      a += `<ellipse cx="0" cy="186" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(t * w * TAU, arm, { spd: arm ? 0.15 : 1 }), { x: 0, y: 182, s: 0.95 });
      out += g(a, { x, y: 470, o });
      out += pop(badge(lab, { fill: col, size: 46 }), t, st + 0.8, x, 800);
    });
    const k = prog(t, cue(1) + 3.4, 0.4);
    if (k > 0) out += pop(`<path d="M -70 -30 L 20 -30 L 20 -62 L 90 0 L 20 62 L 20 30 L -70 30 Z" fill="#d4612a"/>`, t, cue(1) + 3.4, 960, 400, { s: 0.9 }) + pop(text(0, 0, '6ばいより', { size: 56, w: 900, fill: '#d4612a' }), t, cue(1) + 3.6, 960, 510) + pop(text(0, 0, 'はやい', { size: 56, w: 900, fill: '#d4612a' }), t, cue(1) + 3.7, 960, 580);
    return out;
  },
});

// 6. エネルギーは、きん肉から
SCENES.push({
  id: 'energy',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // うでを引きよせる動きをくり返す
    const per = 3.2, armF = x => { const f = (x % per) / per; return f < 0.45 ? 1 : f < 0.6 ? 1 - eio((f - 0.45) / 0.15) : f < 0.9 ? 0 : eio((f - 0.9) / 0.1); };
    const arm = armF(t), phi = spinPhi(t, armF, 0.3, 4);
    const SX = 430, SY = 800;
    out += `<ellipse cx="${SX}" cy="${SY + 4}" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater(phi, arm, { spd: (1 - arm) * 0.9 }), { x: SX, y: SY, s: 1.15 });
    out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 760, y: 300 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.6, cue(1) - 0.1, 0.3) });
    const q = 'はやく まわる ぶんの エネルギーは どこから？';
    out += pop(badge(q, { fill: C.ochre, size: fit(q, 900, 42) }), t, cue(0) + 0.4, 1240, 170, { end: cue(1) - 0.1 });
    // 引きよせる矢印
    const pull = win(t, cue(1) + 0.3, cue(2) - 0.2, 0.3) * clamp(arm < 1 && arm > 0 ? 1 : 0.5);
    if (pull > 0) [1, -1].forEach(sg => { out += g(`<path d="M ${sg * 230} 0 L ${sg * 120} 0 M ${sg * 150} -22 L ${sg * 120} 0 L ${sg * 150} 22" fill="none" stroke="#d4612a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x: SX, y: SY - 420, o: pull }); });
    // 食べもの → きん肉 → 回る
    const items = [[940, cue(2) + 0.2, onigiri, 'たべもの'], [1290, cue(1) + 0.4, g(muscle, { s: 1.15 }), 'きんにくの しごと'], [1640, cue(1) + 2.4, g(circArrow(46, C.blueUi, 12), {}), 'はやく まわる']];
    items.forEach(([x, st, ic, lab]) => {
      out += pop(`<circle r="104" fill="#fff" filter="url(#shadow)"/>` + ic + ctext(0, 152, lab, { size: 38, w: 900 }), t, st, x, 330);
    });
    const arrow = (x, st) => pop(`<path d="M -26 0 L 26 0 M 6 -20 L 26 0 L 6 20" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, t, st, x, 330);
    out += arrow(1115, cue(2) + 0.8) + arrow(1465, cue(1) + 2.0);
    out += kidShow('K', t, 1500, 840, { s: 0.6, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. 氷はすべりやすいから、いきおいが長くのこる
SCENES.push({
  id: 'ice',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#dcedf7"/>`;
    out += `<linearGradient id="iceg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="${SK.ice2}"/></linearGradient><rect x="0" y="640" width="1920" height="440" fill="url(#iceg2)"/><rect x="0" y="640" width="1920" height="8" fill="#fff"/>` + topBadge();
    // スケートぐつ（大きく）
    const BX = 620, BY = 640, sl = Math.sin(t * 1.4) * 60;
    let b = `<path d="M -150 -330 L 10 -330 L 16 -170 Q 150 -150 190 -90 Q 200 -40 180 -40 L -160 -40 Q -170 -180 -150 -330 Z" fill="#fff" stroke="#b9c7d2" stroke-width="8" stroke-linejoin="round"/>`;
    for (let i = 0; i < 4; i++) b += `<path d="M ${-40 + i * 8} ${-300 + i * 40} l 50 6" stroke="#8d9aa6" stroke-width="7" stroke-linecap="round"/>`;
    b += `<rect x="-130" y="-40" width="26" height="30" fill="#8d9aa6"/><rect x="110" y="-40" width="26" height="30" fill="#8d9aa6"/><path d="M -190 -12 L 210 -12 Q 236 -12 240 -34 L 240 0 L -190 0 Z" fill="#aab6c1" stroke="#7d8a96" stroke-width="5" stroke-linejoin="round"/>`;
    b += `<rect x="-150" y="-470" width="150" height="150" rx="30" fill="#f0c4ae"/>`;
    out += g(b, { x: BX + sl, y: BY });
    out += pop(badge('スケートぐつの は', { fill: '#58677a', size: 40 }), t, cue(0) + 3.4, 980, 560, { end: cue(1) - 0.2 });
    const fO = win(t, cue(0) + 5.2, cue(1) + 0.2, 0.4);
    if (fO > 0) out += g(`<path d="M 40 0 L -40 0 M -18 -18 L -40 0 L -18 18" fill="none" stroke="${C.red}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` + text(70, 2, 'まさつが ちいさい', { size: 46, w: 900, fill: C.red, anchor: 'start' }), { x: 400, y: 730, o: fO });
    out += pop(badge('とても すべりやすい', { fill: C.blueUi, size: 46 }), t, cue(0) + 1.2, 620, 180, { end: cue(1) - 0.2 });
    // 回りつづける人
    const o2 = prog(t, cue(1) - 0.2, 0.5);
    if (o2 > 0) {
      let a = card(620, 640, { fill: '#fff' });
      a += `<ellipse cx="0" cy="226" rx="150" ry="22" fill="${SK.ice2}"/>` + g(skater((t - cue(1)) * 2.2 * TAU, 0, { spd: 1 }), { x: 0, y: 222, s: 1.0 });
      a += g(circArrow(60, C.blueUi, 10), { x: 210, y: -230 });
      out += g(a, { x: 1440, y: 440, o: o2 });
      const c2 = 'いきおいが ながく のこる';
      out += pop(badge(c2, { fill: C.blueUi, size: 44 }), t, cue(1) + 3.6, 1440, 800);
      const c1 = 'じゃまする ちからが ちいさい';
      out += pop(badge(c1, { fill: C.red, size: 42 }), t, cue(1) + 0.8, 620, 180);
    }
    return out;
  },
});

// 8. 回るいすでも同じ
SCENES.push({
  id: 'chair',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fbf1dc"/><rect x="0" y="760" width="1920" height="320" fill="#e9d3ae"/><rect x="0" y="752" width="1920" height="14" fill="#d9bf92"/>`;
    out += `<rect x="1380" y="200" width="330" height="270" rx="12" fill="#bfe0f2" stroke="#fff" stroke-width="16"/><path d="M 1545 200 L 1545 470 M 1380 335 L 1710 335" stroke="#fff" stroke-width="10"/>` + topBadge();
    const tA = cue(1) + (cueE(1) - cue(1)) * 0.46, tB = cue(2) - 0.5, tC = cue(2) + (cueE(2) - cue(2)) * 0.62;
    const armF = x => x < tB ? 1 - eio(prog(x, tA, 0.9)) : x < tC ? eio(prog(x, tB, 0.7)) : 1 - eio(prog(x, tC, 0.9));
    const bot = t > tB + 0.2, ratio = t > tB ? 5 : 3;
    // ペットボトルを持つと、ちがいが大きくなる（角度は つなぎ目で飛ばないように足す）
    const phi = t <= tB ? spinPhi(t, armF, 0.22, 3) : spinPhi(tB, armF, 0.22, 3) + spinPhi(t, armF, 0.18, 5, tB);
    const arm = armF(t);
    out += g(skater(phi, arm, { seat: true, bottles: bot, dress: '#e8744f', dark: '#c4552f', hair: '#6b4a34', pony: true, spd: (1 - arm) * 0.8 }), { x: 800, y: 830, s: 1.3 });
    out += pop(badge('まわる いす', { fill: C.accent, size: 46 }), t, cue(0) + 0.8, 800, 170, { end: cue(1) - 0.1 });
    out += pop(badge('ひろげると ゆっくり', { fill: C.blueUi, size: 46 }), t, cue(1) + 0.5, 360, 330, { end: tA + 0.2 });
    out += pop(badge('よせると はやい', { fill: '#d4612a', size: 46 }), t, tA + 0.6, 360, 330, { end: tB });
    const c = 'みずを いれた ペットボトル';
    out += pop(badge(c, { fill: '#3f79a8', size: 42 }), t, cue(2) + 0.6, 380, 330);
    out += pop(badge('もっと よく わかる', { fill: '#d4612a', size: 46 }), t, tC + 0.8, 1300, 600);
    return out;
  },
});

// 9. 飛びこみの選手
SCENES.push({
  id: 'diver',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#cfeaf7"/>`;
    out += `<rect x="0" y="760" width="1920" height="320" fill="#4aa3d8"/><rect x="0" y="760" width="1920" height="10" fill="#bfe6f7"/>`;
    for (let i = 0; i < 6; i++) out += `<path d="M ${120 + i * 330 + Math.sin(t + i) * 20} ${800 + (i % 2) * 20} q 40 -12 80 0" fill="none" stroke="#bfe6f7" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
    // 飛びこみ台
    out += `<rect x="150" y="440" width="40" height="330" fill="#8794a3"/><rect x="110" y="412" width="470" height="34" rx="8" fill="#e9eef2" stroke="#8794a3" stroke-width="6"/>` + topBadge();
    const t0 = cue(1) + 0.3, T = Math.max(3, cueE(1) - cue(1) - 0.8), u = clamp((t - t0) / T);
    const tuckF = v => Math.min(eio(clamp((v - 0.14) / 0.12)), 1 - eio(clamp((v - 0.72) / 0.12)));
    // 回る角度：丸めているときは速い。合わせて 2回半（頭から水に入る）
    const rot = v => { let a = 0, tot = 0; const n = 200; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, w = 1 / (1 - 0.82 * tuckF(x)); tot += w; if (x <= v) a += w; } return v >= 1 ? 900 : a / tot * 900; };
    const pos = v => [560 + 760 * v, 300 - 520 * v + 980 * v * v];
    const pose = v => g(diverFig(tuckF(v)), { x: pos(v)[0], y: pos(v)[1], r: rot(v), s: 1.0 });
    const uu = (t - t0) / T;
    if (t < t0) out += g(diverFig(0), { x: 540, y: 300 });
    else {
      // 通ったあとを うすく のこす
      [0.08, 0.3, 0.44, 0.58, 0.86].forEach(v => { if (u > v + 0.06) out += g(pose(v), { o: 0.3 }); });
      if (uu < 1.3) out += `<clipPath id="dvc"><rect x="0" y="0" width="1920" height="764"/></clipPath><g clip-path="url(#dvc)">${pose(uu)}</g>`;
      if (u >= 1) { const sp = prog(t, t0 + T, 0.9); out += [-1, 1].map(sg => `<path d="M ${1320 + sg * 20} 760 q ${sg * 60} ${-180 * Math.sin(sp * Math.PI)} ${sg * 130 * sp} ${-20}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="${1 - sp}"/>`).join('') + `<ellipse cx="1320" cy="766" rx="${60 + 120 * sp}" ry="${10 + 10 * sp}" fill="none" stroke="#fff" stroke-width="7" opacity="${1 - sp}"/>`; }
    }
    out += pop(badge('とびこみ', { fill: C.blueUi, size: 48 }), t, cue(0) + 0.8, 1300, 180, { end: cue(1) + 0.2 });
    out += pop(badge('まるめる → はやく まわる', { fill: '#d4612a', size: 42 }), t, t0 + T * 0.26, 1400, 130);
    out += pop(badge('のばす → おそく なる', { fill: C.blueUi, size: 42 }), t, t0 + T * 0.76, 1560, 560);
    return out;
  },
});

// 10. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -540, L1 = 'うでの おもさが、からだの まんなかに ちかづく', sz = fit(L1, 1000, 56, 900);
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['おもさが じくに ちかづく', SK.dressDark], ['いきおいは そのまま', '#d4762a'], ['だから はやく まわる', C.blueUi]], t, 960, 560, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      const ar = x => { const f = (x % 4) / 4; return f < 0.4 ? 1 : f < 0.52 ? 1 - eio((f - 0.4) / 0.12) : f < 0.9 ? 0 : eio((f - 0.9) / 0.1); };
      a += pop(g(skater(spinPhi(t, ar, 0.35, 5), ar(t), { spd: 1 - ar(t) }), { s: 0.55 }), t, 2.0, 960, 840);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'うでを ひろげた ときと、よせた ときを くらべる', C.ink, cue(1)],
        [dot(C.accent), 'おなじ びょうすうで、かおが なんかい こっちを むく？', C.ink, cue(2)],
        [warnIcon, 'まわる いすは、かならず おとなと いっしょに', C.red, cue(3)],
        [warnIcon, 'まわりに ものが ない ところで、ゆっくり まわす', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1000, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 110, 350 + i * 118); });
      // くらべる絵：同じ時間に、顔がこっちを向いた回数
      const PX = 1560, PY = 520, tt = Math.max(0, t - cue(1));
      let p = card(600, 560, { fill: SK.ice });
      [[-150, 0.5, 1, C.blueUi], [150, 2.5, 0, '#d4612a']].forEach(([x, w, arm, col]) => {
        const turns = tt * w, n = Math.floor(Math.min(tt % 5.5, 4) * w + 0.25);
        p += `<ellipse cx="${x}" cy="206" rx="110" ry="16" fill="${SK.ice2}"/>` + g(skater(turns * TAU, arm, { spd: arm ? 0.1 : 0.9 }), { x, y: 202, s: 0.72 });
        p += `<circle cx="${x}" cy="-200" r="48" fill="${col}"/>` + text(x, -197, String(n), { size: 52, w: 900, fill: '#fff' });
      });
      p += `<rect x="-240" y="-262" width="480" height="12" rx="6" fill="#fff"/><rect x="-240" y="-262" width="${F1(480 * Math.min(tt % 5.5, 4) / 4)}" height="12" rx="6" fill="${C.ochre}"/>`;
      b += g(p, { x: PX, y: PY, o: prog(t, cue(1) + 0.3, 0.4) });
      b += pop(badge('かおが むいた かず', { fill: C.ink, size: 34 }), t, cue(2) + 0.2, PX, 200);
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「スケート」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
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
