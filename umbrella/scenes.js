// みのまわり図鑑 動画の共通の道具（色・時間・絵）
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
const TOPIC = 'かさ';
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
// みのまわり図鑑 動画「かさは、どうして ぜんぶの ほねが いっぺんに ひらくの？」
// 出どころ：everyday-trivia trivia/umbrella-open.md（メモ：ideas/notes/umbrella.md）
// 色の約束：なかぼう＝はいいろ、おやぼね＝あお、うけぼね＝だいだい、したろくろ＝あか、うえろくろ＝むらさき、はじき＝みどり、ばね＝きいろ、ぬの＝うすき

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


// ---------- かさの道具 ----------
const UM = {
  shaft: '#8e959c', shaftD: '#6f777e', rib: '#2f6fd0', str: '#e58a1f', run: '#e04a36', top: '#7a5cc0', haj: '#3f9a57', spr: '#e9b800',
  cloth: '#fbe9a8', clothD: '#dfc266', wood: '#9a6b3c', mute: '#c3c9cf', skin: '#f6d6bd', skinLn: '#d9a888', hair: '#4b3226',
  sky: '#b9c7d4', sky2: '#d6dee5', ground: '#aab4bc', wall: '#f4ead8',
};
const rad = d => d * Math.PI / 180;
const TH0 = 3, TH1 = 64;
// よこから 見た かさの かたち。yN: てっぺん（うえろくろ）、th: おやぼねの ひらき（ど）、s: おおきさ
//   おやぼね 100、うけぼねの つなぎめまで 42、うけぼね 46（図鑑の ずと おなじ わりあい）。yR は したろくろの たかさ
function ugeo(yN, th, s = 1) {
  const L = 100 * s, a = 42 * s, S = 46 * s, sn = Math.sin(rad(th)), cs = Math.cos(rad(th));
  const yR = yN + a * cs + Math.sqrt(Math.max(0, S * S - a * a * sn * sn));
  return { L, a, S, sn, cs, yR, tipX: L * sn, tipY: yN + L * cs, jX: a * sn, jY: yN + a * cs };
}
const ubar = (x1, y1, x2, y2, col, w) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/>`;
const upin = (x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" stroke="${C.ink}" stroke-width="${(r * 0.45).toFixed(1)}"/>`;
// かさ（よこから）。o.cloth: ぬのの こさ 0〜1、o.front: ぬのを ほねの てまえに かく（ほねが かくれる）、o.col: ぶひんの いろを かえる
//   o.pins: つなぎめの まる、o.spring: ぼうの なかの ばね、o.btn: ボタン、o.handle: false で てもとなし
function umb(cx, yN, th, s = 1, o = {}) {
  const G = ugeo(yN, th, s), H = (o.H || 112) * s, col = { shaft: UM.shaft, rib: UM.rib, str: UM.str, run: UM.run, top: UM.top, ...(o.col || {}) };
  const cO = o.cloth ?? 1, lx = cx - G.tipX, rx = cx + G.tipX, ty = G.tipY, bul = 10 * s * G.sn + 2;
  let cl = '';
  if (cO > 0) {
    let d = `M ${lx.toFixed(1)} ${ty.toFixed(1)} Q ${(cx - G.tipX * 0.55).toFixed(1)} ${(yN + (ty - yN) * 0.35 - bul).toFixed(1)} ${cx} ${(yN - 2 * s).toFixed(1)} Q ${(cx + G.tipX * 0.55).toFixed(1)} ${(yN + (ty - yN) * 0.35 - bul).toFixed(1)} ${rx.toFixed(1)} ${ty.toFixed(1)}`;
    // すその なみなみ（みぎから ひだりへ）
    for (let i = 0; i < 4; i++) { const xa = rx - (rx - lx) * (i / 4), xb = rx - (rx - lx) * ((i + 1) / 4); d += ` Q ${((xa + xb) / 2).toFixed(1)} ${(ty - 15 * s * G.sn).toFixed(1)} ${xb.toFixed(1)} ${ty.toFixed(1)}`; }
    cl = `<path d="${d} Z" fill="${o.clothC || UM.cloth}" stroke="${UM.clothD}" stroke-width="${Math.max(2, s)}" stroke-linejoin="round" opacity="${cO}"/>`;
    if (o.front) for (let i = 1; i < 4; i++) { const xb = rx - (rx - lx) * (i / 4); cl += `<path d="M ${cx} ${(yN - 2 * s).toFixed(1)} Q ${((cx + xb) / 2 + (xb - cx) * 0.12).toFixed(1)} ${(yN + (ty - yN) * 0.3 - bul * 0.6).toFixed(1)} ${xb.toFixed(1)} ${ty.toFixed(1)}" fill="none" stroke="${UM.clothD}" stroke-width="${Math.max(2, s * 0.8)}" opacity="${cO * 0.8}"/>`; }
  }
  let out = o.front ? '' : cl;
  // いしづき・なかぼう・てもと
  out += ubar(cx, yN - 13 * s, cx, yN + H, col.shaft, 3.2 * s);
  if (o.spring) {
    const y0 = yN + H - 3 * s, y1 = G.yR + 1 * s, n = 9; let d = `M ${cx} ${y0}`;
    for (let i = 1; i <= n * 2; i++) d += ` L ${(cx + (i % 2 ? 1 : -1) * 4.4 * s).toFixed(1)} ${(y0 + (y1 - y0) * (i / (n * 2))).toFixed(1)}`;
    out += `<rect x="${cx - 6 * s}" y="${Math.min(y0, y1)}" width="${12 * s}" height="${Math.abs(y0 - y1)}" rx="${2 * s}" fill="#fffdf2" stroke="${col.shaft}" stroke-width="${0.8 * s}"/><path d="${d}" fill="none" stroke="${UM.spr}" stroke-width="${1.7 * s}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  if (o.handle !== false) out += `<path d="M ${cx} ${yN + H} v ${8 * s} q 0 ${12 * s} ${-11 * s} ${12 * s} q ${-9 * s} 0 ${-9 * s} ${-8 * s}" fill="none" stroke="${o.handleC || UM.wood}" stroke-width="${4.6 * s}" stroke-linecap="round"/>`;
  if (o.btn !== undefined) out += `<rect x="${cx + 1.4 * s - o.btn * 1.6 * s}" y="${yN + H - 9 * s}" width="${4 * s}" height="${6 * s}" rx="${1.4 * s}" fill="${UM.haj}" stroke="#2c7040" stroke-width="${0.5 * s}"/>`;
  // おやぼね
  out += ubar(cx, yN, lx, ty, col.rib, 2.8 * s) + ubar(cx, yN, rx, ty, col.rib, 2.8 * s);
  // うけぼね
  const ay = G.yR - 4 * s;
  out += ubar(cx, ay, cx - G.jX, G.jY, col.str, 2.5 * s) + ubar(cx, ay, cx + G.jX, G.jY, col.str, 2.5 * s);
  // したろくろ・うえろくろ
  out += `<rect x="${cx - 6 * s}" y="${G.yR - 8 * s}" width="${12 * s}" height="${8 * s}" rx="${2 * s}" fill="${col.run}"/>`;
  out += `<rect x="${cx - 5 * s}" y="${yN - 3.5 * s}" width="${10 * s}" height="${7 * s}" rx="${2 * s}" fill="${col.top}"/>`;
  if (o.pins) out += upin(cx - G.jX, G.jY, 1.9 * s) + upin(cx + G.jX, G.jY, 1.9 * s) + upin(cx, ay, 1.7 * s) + upin(cx, yN, 1.7 * s);
  return out + (o.front ? cl : '');
}
// したから 見あげた かさ（8ほんの ほね）。R: ひらききった ときの おやぼねの さきまでの はんけい
function umbBottom(cx, cy, th, R, { cloth = 1, pulse = 0 } = {}) {
  const k = Math.sin(rad(th)) / Math.sin(rad(TH1)), rT = R * k, rJ = rT * 0.42, n = 8;
  const P = (r, i) => [cx + Math.cos(rad(i * 45 + 22.5)) * r, cy + Math.sin(rad(i * 45 + 22.5)) * r];
  let d = '';
  for (let i = 0; i < n; i++) { const [x, y] = P(rT, i), [mx, my] = P(rT * 0.8, i + 0.5), [nx, ny] = P(rT, i + 1); d += (i ? '' : `M ${x.toFixed(1)} ${y.toFixed(1)}`) + ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`; }
  let out = `<path d="${d} Z" fill="${UM.cloth}" stroke="${UM.clothD}" stroke-width="5" stroke-linejoin="round" opacity="${cloth}"/>`;
  for (let i = 0; i < n; i++) { const [x, y] = P(rT, i); out += ubar(cx, cy, x, y, UM.rib, 15); }
  for (let i = 0; i < n; i++) { const [x, y] = P(rJ, i); out += ubar(cx, cy, x, y, UM.str, 10) + upin(x, y, 8); }
  if (pulse > 0 && pulse < 1) for (let i = 0; i < n; i++) { const [x, y] = P(rJ * pulse, i); out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="#fff" opacity="${(0.9 * (1 - pulse)).toFixed(2)}"/>`; }
  out += `<circle cx="${cx}" cy="${cy}" r="40" fill="${UM.run}"/><circle cx="${cx}" cy="${cy}" r="15" fill="${UM.shaft}" stroke="${UM.shaftD}" stroke-width="4"/>`;
  return out;
}
// かんたんな ひと（あしもとが 0,0、たかさ 120 くらい）
const person = (s = 1, { shirt = '#e0715f', pants = '#35657f', hair = UM.hair } = {}) => `<g transform="scale(${s})"><rect x="-13" y="-28" width="10" height="28" rx="5" fill="${pants}"/><rect x="3" y="-28" width="10" height="28" rx="5" fill="${pants}"/><rect x="-18" y="-76" width="36" height="54" rx="12" fill="${shirt}"/><circle cx="0" cy="-98" r="24" fill="${UM.skin}"/><path d="M -24 -100 A 24 24 0 0 1 24 -100 Q 0 -114 -24 -100 Z" fill="${hair}"/></g>`;
// ゆび（さきが みぎを むく）
const finger = () => `<rect x="-120" y="-20" width="120" height="40" rx="20" fill="${UM.skin}" stroke="${UM.skinLn}" stroke-width="5"/><path d="M -26 -14 Q -8 -14 -8 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
// あめ（skip(x, y) が true の ところは かかない）
function rain(t, skip = null, n = 90) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = rnd(i, 1) * 2000 - 40, y = ((rnd(i, 2) * 1180 + t * (780 + rnd(i, 3) * 260)) % 1180) - 100;
    if (skip && skip(x, y)) continue;
    s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 8).toFixed(1)}" y2="${(y + 44).toFixed(1)}" stroke="#eef5fa" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`;
  }
  return s;
}
const OPTS = [['①', 'ぬのが、ほねを ひっぱっている'], ['②', 'みじかい ほねが、みんな おなじ つつに つながっている'], ['③', 'なかの ばねが、1ぽんずつ おしている']];
const upArrow = (x, y, len, col = UM.run, w = 12) => arrow2(x, y, x, y - len, col, w);

// 1. つかみ：かさを ひらくと、ほねが ぜんぶ いっしょに パッ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(2), c2 = cue(3);
    const PX = 560, GY = 846, UX = PX + 96, YN = 236, S = 3.0;
    // ひらきぐあい：パッと ひらく → いちど とじて、ほねを 見せながら ゆっくり ひらく
    const op1 = back(prog(t, c0 + 2.3, 0.45)), cls = eio(prog(t, c1 + 0.2, 0.8)), op2 = eio(prog(t, c1 + 1.5, 3.6));
    const k = t < c1 + 0.2 ? Math.min(op1, 1.04) : t < c1 + 1.5 ? 1 - cls : op2;
    const th = lerp(TH0, TH1, k), G = ugeo(YN, th, S), see = prog(t, c1 + 0.1, 0.5);
    let out = `<linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UM.sky}"/><stop offset="1" stop-color="${UM.sky2}"/></linearGradient><rect width="1920" height="1080" fill="url(#rsky)"/>`;
    out += cloud(300, 170, 1.2, '#e9eef2', 0.9) + cloud(980, 120, 1.0, '#e9eef2', 0.9) + cloud(1600, 150, 0.9, '#e9eef2', 0.8);
    out += `<rect x="1180" y="150" width="740" height="${GY - 150}" fill="${UM.wall}"/><rect x="1560" y="520" width="200" height="${GY - 520}" fill="#b98a5c"/><circle cx="1722" cy="690" r="10" fill="#f6d27a"/><rect x="1290" y="560" width="170" height="130" rx="8" fill="#bfe0f2" stroke="#c9a877" stroke-width="12"/>`;
    out += `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="${UM.ground}"/>`;
    out += rain(t, (x, y) => (x > 1130 && y > 430) || (k > 0.6 && Math.abs(x - UX) < G.tipX - 10 && y > G.tipY - 30) || y > GY + 30);
    // ひさし
    out += `<path d="M 1120 470 L 1920 470 L 1920 400 L 1180 400 Z" fill="#c0624c"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M ${1150 + i * 160} 470 L ${1230 + i * 160} 470 L ${1270 + i * 160} 400 L ${1200 + i * 160} 400 Z" fill="#f7efe2"/>`).join('');
    // おとな と かさ
    out += g(person(3.0, { shirt: '#5f8fb5', pants: '#3a4a5c' }), { x: PX, y: GY });
    out += umb(UX, YN, th, S, { cloth: lerp(1, 0.42, see), front: see < 0.5, pins: see > 0.5 });
    out += ubar(PX + 44, GY - 204, UX - 6, YN + 112 * S - 30, '#5f8fb5', 30) + `<circle cx="${UX - 4}" cy="${YN + 112 * S - 34}" r="20" fill="${UM.skin}"/>`;
    out += ubar(PX + 40, GY - 214, UX + 4, G.yR + 18, '#5f8fb5', 30) + `<circle cx="${UX + 4}" cy="${G.yR + 8}" r="20" fill="${UM.skin}"/>`;
    out += burst(UX + 330, 240, 'パッ', t, c0 + 2.4, { col: UM.run, size: 70, end: c1 });
    // つつを おしあげる
    const aO = win(t, c1 + 1.3, c2 - 0.2, 0.3);
    out += g(upArrow(UX + 80, G.yR + 60, 110) + lab(UX + 290, G.yR + 10, 'つつを おしあげる', 1, { col: UM.run, size: 40 }), { o: aO });
    out += pop(lab(0, 0, 'ほねが ぜんぶ いっしょに ひらく', 1, { col: UM.rib, size: 40 }), t, c1 + 4.6, UX - 60, 150, { end: cueE(3) + 0.4 });
    out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` }), t, c2 + 0.6, 1040, 320);
    // こどもたち（ひさしの 下で 見ている）
    out += kidShow('B', t, 1500, GY, { s: 0.42, start: 0.4, n: 1, bubble: false, look: [-7, -5] });
    out += kidShow('S', t, 1340, GY, { s: 0.42, start: 0.2, n: 0, side: 'right', look: [-7, -5] });
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">かさは、どうして</text>`, { x: 960, y: 330, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${UM.rib}">ぜんぶの ほね</tspan>が いっぺんに ひらくの？</text>`, { x: 960, y: 480, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(umb(0, 0, lerp(TH0, TH1, eio(prog(t, tt0 + 2.0, 1.2))), 2.0, { cloth: 0.5, pins: true }), t, tt0 + 1.6, 960, 590);
    }
    return out;
  },
});

// 2. 予想（正解は 2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'かさの ほねが、ぜんぶ いっしょに ひらくのは なぜ？';
    out += pop(text(0, 0, q, { size: fit(q, 1300, 60, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(umb(0, -110, 58, 1.5, { front: true }) + text(150, -150, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 400);
    out += kidShow('S', t, 1770, 850, { s: 0.45, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 680, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ぶひん：なかぼう・おやぼね（ながい ほね）・したろくろ（うごく つつ）・うけぼね（みじかい ほね）
SCENES.push({
  id: 'parts',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const CX = 700, YN = 190, S = 5.0;
    // したろくろが うごく ところ（c2 で すこし 上下する）
    const wig = win(t, c2 + 1.0, c3 - 0.2, 0.5) * Math.sin((t - c2) * 2.6) * 9;
    const th = 50 + wig, G = ugeo(YN, th, S);
    const k0 = prog(t, c0 + 0.3, 0.5), k1 = prog(t, c1 + 0.2, 0.5), k1b = prog(t, c1 + 3.4, 0.5), k2 = prog(t, c2 + 0.3, 0.5), k3 = prog(t, c3 + 0.5, 0.5);
    const col = { shaft: mix(UM.mute, UM.shaft, k0), rib: mix(UM.mute, UM.rib, k1), top: mix(UM.mute, UM.top, k1b), run: mix(UM.mute, UM.run, k2), str: mix(UM.mute, UM.str, k3) };
    out += pop(umb(0, 0, th, S, { cloth: 0.4, col, pins: k3 > 0.5, handleC: mix(UM.mute, UM.wood, k0) }), t, 0.1, CX, YN, { d: 0.4 });
    // なまえ
    const TX = 1420;
    out += tag(CX, YN + 500, TX, 760, 'なかぼう（まん中の ぼう）', k0, { col: UM.shaftD, size: 40 });
    out += tag(CX + G.tipX * 0.8, YN + (G.tipY - YN) * 0.8, TX, 270, 'おやぼね（ながい ほね）', k1, { col: UM.rib, size: 40 });
    out += tag(CX, YN - 6, TX - 60, 150, 'てっぺん（うえろくろ）', k1b, { col: UM.top, size: 36 });
    out += tag(CX + 30, G.yR - 20, TX, 560, 'したろくろ（うごく つつ）', k2, { col: UM.run, size: 40 });
    out += tag(CX + G.jX * 0.5, (G.jY + G.yR - 4 * S) / 2, TX, 415, 'うけぼね（みじかい ほね）', k3, { col: UM.str, size: 40 });
    // つつが 上下に すべる しるし
    const sO = win(t, c2 + 0.8, c3 - 0.2, 0.3);
    out += g(arrow2(CX - 70, G.yR - 30, CX - 70, G.yR - 110, UM.run, 9) + arrow2(CX - 70, G.yR + 10, CX - 70, G.yR + 90, UM.run, 9), { o: sO });
    // つなぎめ
    out += pop(lab(0, 0, 'おやぼねの とちゅうに つながる', 1, { col: C.ink, size: 36 }), t, c3 + 3.6, CX - 330, YN + 40);
    if (t > c3 + 3.4) out += `<circle cx="${CX - G.jX}" cy="${G.jY}" r="${26 + 5 * Math.sin(t * 6)}" fill="none" stroke="${C.ink}" stroke-width="6" opacity="${prog(t, c3 + 3.4, 0.3)}"/>` + g(`<line x1="${CX - 300}" y1="${YN + 74}" x2="${CX - G.jX - 22}" y2="${G.jY - 20}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`, { o: prog(t, c3 + 3.6, 0.3) });
    return out;
  },
});

// 4. したろくろを おしあげると、うけぼねが おきあがって、おやぼねを そとへ おす（三角形）
SCENES.push({
  id: 'push',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const CX = 960, YN = 170, S = 5.0;
    // ひらく（c1 から ゆっくり）→ c2 で 三角形を 見せながら いちど もどして もう いちど ひらく
    const open = eio(prog(t, c1 + 0.2, 4.4));
    const sw = t > c2 + 3.0 ? 0.5 - 0.5 * Math.cos(clamp((t - (c2 + 3.0)) / 5.2) * Math.PI * 2) : 0;   // 0→1→0
    const th = lerp(TH0, TH1, open) - sw * 40, G = ugeo(YN, th, S);
    // 三角形（みぎがわ）
    const triO = prog(t, c2 + 0.3, 0.5);
    let tri = '';
    if (triO > 0) tri = `<path d="M ${CX} ${YN} L ${CX + G.jX} ${G.jY} L ${CX} ${G.yR - 4 * S} Z" fill="${UM.str}" opacity="${0.3 * triO}"/>`;
    out += umb(CX, YN, th, S, { cloth: 0.35, pins: true }).replace('<line', tri + '<line');
    if (triO > 0) {
      out += `<line x1="${CX}" y1="${YN}" x2="${CX}" y2="${G.yR - 4 * S}" stroke="${C.ink}" stroke-width="9" stroke-dasharray="4 16" stroke-linecap="round" opacity="${triO}"/>`;
      out += tag(CX - 6, (YN + G.yR - 4 * S) / 2, CX - 500, 700, 'この へんが みじかく なると…', win(t, c2 + 2.2, c3 + 2, 0.3), { col: C.ink, size: 38 });
      out += pop(lab(0, 0, 'さんかくけい', 1, { col: UM.str, size: 44 }), t, c2 + 0.6, 1500, 150, { end: c2 + 6 });
      const ox = CX + G.tipX + 30, oy = G.tipY - 20;
      out += g(arrow2(ox, oy, ox + 110, oy - 40, UM.rib, 12), { o: win(t, c2 + 5.4, c3 + 2, 0.3) }) + pop(lab(0, 0, 'そとへ ひらく', 1, { col: UM.rib, size: 42 }), t, c2 + 5.6, 1610, 300);
    }
    // おしあげる て と やじるし
    const hO = win(t, c0 + 0.4, c2 - 0.2, 0.3);
    out += g(upArrow(CX - 110, G.yR + 70, 130) + `<rect x="${CX + 34}" y="${G.yR - 44}" width="130" height="52" rx="26" fill="${UM.skin}" stroke="${UM.skinLn}" stroke-width="5"/>`, { o: hO });
    out += pop(lab(0, 0, 'したろくろを おしあげる', 1, { col: UM.run, size: 42 }), t, c0 + 0.5, 420, 760, { end: c2 - 0.1 });
    // うけぼねが おきあがる・おやぼねを おす
    const pO = win(t, c1 + 1.0, c2 - 0.1, 0.3);
    out += g(lab(0, 0, 'うけぼねが おきあがる', 1, { col: UM.str, size: 40 }), { x: 1480, y: 640, o: pO }) + g(`<line x1="1280" y1="620" x2="${CX + G.jX * 0.6 + 14}" y2="${(G.jY + G.yR) / 2}" stroke="${UM.str}" stroke-width="5" stroke-linecap="round"/>`, { o: pO });
    const p2 = win(t, c1 + 3.2, c2 - 0.1, 0.3);
    out += g(lab(0, 0, 'おやぼねを そとへ おす', 1, { col: UM.rib, size: 40 }), { x: 1500, y: 170, o: p2 });
    [-1, 1].forEach(d => { out += g(arrow2(CX + d * (G.jX + 26), G.jY - 14, CX + d * (G.jX + 96), G.jY - 46, UM.rib, 11), { o: p2 * (0.6 + 0.4 * Math.sin(t * 7)) }); });
    out += kidShow('B', t, 1740, 850, { s: 0.42, start: c3 - 0.7, n: 0 });
    return out;
  },
});

// 5. うけぼねは ぜんぶ、おなじ 1つの したろくろに ついている（したから 見あげる）
SCENES.push({
  id: 'all',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    // ひらきぐあい：c2 から 2かい「とじる → ひらく」
    let k = 1;
    if (t > c2 + 0.6 && t < c3 - 0.2) { const u = clamp((t - (c2 + 0.6)) / Math.max(3, (c3 - 0.8 - c2))); k = 0.12 + 0.88 * (0.5 + 0.5 * Math.cos(u * Math.PI * 4)); }
    const th = lerp(TH0, TH1, k);
    // A といかけ（よこから）
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = umb(960, 290, TH1, 3.8, { cloth: 0.4, pins: true });
      a += pop(text(0, 0, 'どうして ぜんぶ いっしょ？', { size: 64, w: 900 }), t, c0 + 0.3, 960, 150);
      [-1, 1].forEach(d => { a += pop(text(0, 0, '？', { size: 120, w: 900, fill: C.ochre }), t, c0 + 1.2 + (d > 0 ? 0.4 : 0), 960 + d * 560, 520); });
      out += g(a, { o: aO });
    }
    // B したから 見あげる
    const bO = prog(t, c1 - 0.2, 0.5);
    if (bO > 0) {
      const BX = 600, BY = 520, R = 310;
      let b = umbBottom(BX, BY, th, R, { cloth: 0.55, pulse: t > c2 ? ((t - c2) * 0.9) % 1.6 : 0 });
      b += pop(badge('したから みあげた かさ', { fill: C.ink, size: 40 }), t, c1, BX, 150);
      b += tag(BX, BY, 1260, 250, 'したろくろは 1つ', prog(t, c1 + 2.4, 0.3), { col: UM.run, size: 42 });
      const j = [BX + Math.cos(rad(-22.5)) * R * 0.42 * 0.7 * (Math.sin(rad(th)) / Math.sin(rad(TH1))), BY + Math.sin(rad(-22.5)) * R * 0.42 * 0.7 * (Math.sin(rad(th)) / Math.sin(rad(TH1)))];
      b += tag(j[0], j[1], 1300, 390, 'うけぼねは ほねの かずだけ', prog(t, c1 + 0.8, 0.3), { col: UM.str, size: 42 });
      // よこからの かさ（いっしょに うごく）
      const sO = prog(t, c2 + 0.2, 0.4);
      if (sO > 0) {
        const G = ugeo(520, th, 2.4);
        let s = card(560, 420) + umb(0, -150, th, 2.4, { cloth: 0.4, H: 100 });
        s += upArrow(-110, G.yR - 520 - 150 + 70, 80) + ctext(0, 178, '1かい おすと ぜんぶ おきあがる', { size: 32, w: 900, fill: UM.run });
        b += g(s, { x: 1500, y: 640, o: sO * (1 - prog(t, c3 - 0.3, 0.3)) });
      }
      // むかしの かさ
      const oO = prog(t, c3 + 0.1, 0.4);
      if (oO > 0) {
        let s = card(620, 400, { fill: '#f6ead0' });
        s += g(umb(0, -130, TH1, 2.3, { cloth: 0.45, H: 78, handle: false, clothC: '#d9c7a0', col: { shaft: '#a8894a', rib: '#5b5246', str: '#6f777e', run: '#b8893a', top: '#b8893a' }, handleC: '#7a5a3a' }), {});
        s += pop(badge('1775〜1820ねんごろ', { fill: C.ochre, size: 34 }), t, c3 + 0.5, -150, -170) + ctext(0, 104, 'イギリスの かさも 8ほん', { size: 38, w: 900 }) + ctext(0, 154, 'おなじ しくみ', { size: 34, w: 900, fill: C.muted });
        b += g(s, { x: 1500, y: 640, o: oO, s: lerp(0.95, 1, eo(oO)) });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. ひらいたら、うえはじきが ばねで ピョコッと 出て、したろくろを 下から とめる
function catchZoom(t, { yb, p, fing = 0 }) {
  // なかぼうの ズーム。まん中が 0,0。yb: したろくろの 下の はし、p: うえはじきの 出ぐあい 0〜1、fing: ゆびの おしこみ 0〜1
  const HY = 40, RH = 170;
  let s = `<clipPath id="czc"><rect x="-300" y="-330" width="600" height="660" rx="30"/></clipPath><rect x="-300" y="-330" width="600" height="660" rx="30" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#czc)">`;
  // なかぼう（なかが 見える）
  s += `<rect x="-34" y="-340" width="68" height="700" fill="${UM.shaft}"/><rect x="-20" y="-340" width="40" height="700" fill="#e9edf0"/>`;
  // ばね（きいろ）と うえはじき（みどり）
  const px = 34 + p * 46;
  s += `<path d="M -16 ${HY + 34} L ${(px - 46) * 0.25 + 2} ${HY + 22} L -12 ${HY + 12} L ${(px - 46) * 0.5 + 8} ${HY + 2}" fill="none" stroke="${UM.spr}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M 14 ${HY + 76} L ${px} ${HY} L 14 ${HY} Z" fill="${UM.haj}" stroke="#2c7040" stroke-width="5" stroke-linejoin="round"/>`;
  // したろくろ（あかい つつ）と うけぼねの ねもと
  s += `<path d="M 60 ${yb - RH + 30} L 330 ${yb - RH - 150}" stroke="${UM.str}" stroke-width="26" stroke-linecap="round"/><path d="M -60 ${yb - RH + 30} L -330 ${yb - RH - 150}" stroke="${UM.str}" stroke-width="26" stroke-linecap="round"/>`;
  s += `<rect x="-66" y="${yb - RH}" width="132" height="${RH}" rx="18" fill="${UM.run}" opacity="0.92"/><rect x="-66" y="${yb - RH}" width="132" height="34" rx="14" fill="#c23b2a"/>` + upin(60, yb - RH + 30, 11) + upin(-60, yb - RH + 30, 11);
  if (fing > 0) s += g(finger(), { x: 34 + 46 * p + 8, y: HY + 30, r: 180, o: Math.min(1, fing * 4) });
  s += `</g>`;
  return s;
}
SCENES.push({
  id: 'catch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), cS = cue(2), c2 = cue(3);
    let out = paperBg() + topBadge();
    // ひだり：ひらいた かさ（てを はなしても とじない）
    const closing = eio(prog(t, c2 + 3.6, 1.6));
    const thL = lerp(TH1, 20, closing);
    out += pop(umb(0, 0, thL, 3.0, { cloth: 0.5, pins: true, H: 80 }), t, 0.2, 480, 186, { d: 0.4 });
    const GL = ugeo(186, thL, 3.0), LX = 480;
    out += pop(lab(0, 0, 'てを はなしても とじない', 1, { col: C.ink, size: 40 }), t, c0 + 1.2, 480, 640, { end: cS - 0.9 });
    // ズームの わく
    const zO = prog(t, c1 - 0.3, 0.5);
    if (zO > 0) {
      const ZX = 1330, ZY = 470;
      // したろくろが のぼってきて、うえはじきを こえると ピョコッ
      const tu = c1 + 0.6, up = eio(prog(t, tu, 2.4)), tPop = tu + 2.4, settle = prog(t, tPop, 0.25);
      let yb = lerp(330, 26, up) + settle * 14, p;
      if (t < tPop) p = Math.max(0.06, 1 - clamp((116 - (yb - 170)) / 40));   // つつが かぶさると おしこまれる
      else p = Math.min(1.12, back(prog(t, tPop, 0.3)));
      // とじる とき：ゆびで おしこんで、したろくろを さげる
      const tf = c2 + 2.6, fin = prog(t, tf, 0.5), down = eio(prog(t, tf + 0.9, 1.6));
      if (t > tf) { p = Math.max(0.06, 1 - fin); yb = lerp(40, 330, down); }
      out += g(`<line x1="${LX + 14}" y1="${GL.yR - 16}" x2="${ZX - 300}" y2="${ZY - 200}" stroke="${C.line}" stroke-width="5"/><line x1="${LX + 14}" y1="${GL.yR + 40}" x2="${ZX - 300}" y2="${ZY + 200}" stroke="${C.line}" stroke-width="5"/><circle cx="${LX}" cy="${GL.yR + 10}" r="38" fill="none" stroke="${C.ink}" stroke-width="6"/>`, { o: zO * (1 - closing) });
      let z = catchZoom(t, { yb, p, fing: t > tf - 0.5 ? Math.min(prog(t, tf - 0.5, 0.3), 1 - prog(t, tf + 0.9, 0.3)) : 0 });
      z += tag(-34, -200, -400, -250, 'なかぼう', prog(t, c1 + 0.2, 0.3), { col: UM.shaftD, size: 36 });
      z += tag(0, yb - 110, -420, 250, 'したろくろ', prog(t, c1 + 0.6, 0.3), { col: UM.run, size: 36 });
      out += g(z, { x: ZX, y: ZY, o: zO, s: lerp(0.94, 1, eo(zO)) });
      out += burst(ZX + 250, ZY - 60, 'ピョコッ', t, tPop + 0.05, { col: UM.haj, size: 54, end: cS + 1.6 });
      out += tag(ZX + 60, ZY + 60, ZX + 190, ZY + 250, 'うえはじき', prog(t, c2 + 0.3, 0.3) * (1 - prog(t, tf + 0.6, 0.3)), { col: UM.haj, size: 44 });
      out += pop(lab(0, 0, 'ばねで とびだして、下から とめる', 1, { col: UM.haj, size: 38 }), t, tPop + 1.0, ZX, 100, { end: c2 + 0.1 });
      out += pop(lab(0, 0, 'とじる ときは おしこんで さげる', 1, { col: C.ink, size: 38 }), t, tf - 0.2, ZX, 100);
    }
    out += kidShow('S', t, 180, 850, { s: 0.4, start: cS - 0.7, n: 0, side: 'right' });
    return out;
  },
});

// 7. ボタンで ひらく かさは、ばねが したろくろを おしあげる
SCENES.push({
  id: 'jump',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const CX = 640, YN = 200, S = 4.5;
    // c0：ボタンを おすと パッ。c1：とじた ところから、ばねが のびるのを ゆっくり
    const tb = c0 + 2.2, fast = back(prog(t, tb + 0.25, 0.4)), slow = eio(prog(t, c1 + 1.4, 3.6));
    const reset = prog(t, c1 - 0.3, 0.3);
    const k = t < c1 - 0.3 ? Math.min(fast, 1.03) : t < c1 + 1.4 ? (1 - reset) : slow;
    const th = lerp(TH0, TH1, k), G = ugeo(YN, th, S), see = prog(t, c1 - 0.2, 0.4);
    const press = win(t, tb, tb + 0.5, 0.15);
    out += umb(CX, YN, th, S, { cloth: lerp(1, 0.4, see), front: see < 0.5, pins: see > 0.5, spring: see > 0.5, btn: press });
    out += g(finger(), { x: CX + 6 * S + 126 - press * 12, y: YN + 112 * S - 6 * S, r: 180, o: win(t, c0 + 1.2, tb + 1.0, 0.3) });
    out += tag(CX + 5 * S, YN + 112 * S - 6 * S, CX + 330, YN + 112 * S + 60, 'ボタン', win(t, c0 + 0.6, c1 - 0.4, 0.3), { col: UM.haj, size: 40 });
    out += burst(CX + 420, 200, 'パッ', t, tb + 0.3, { col: UM.run, size: 70, end: c1 - 0.3 });
    // ばね
    const sO = prog(t, c1 + 0.2, 0.4);
    out += tag(CX + 4.4 * S, (YN + 112 * S + G.yR) / 2, CX + 380, 640, 'ばね', sO, { col: '#b08a00', size: 44 });
    out += g(upArrow(CX - 90, G.yR + 70, 120, '#b08a00'), { o: win(t, c1 + 1.2, c2 - 0.2, 0.3) });
    out += pop(lab(0, 0, 'ばねが したろくろを おしあげる', 1, { col: '#b08a00', size: 40 }), t, c1 + 2.6, 1320, 250, { end: c2 - 0.1 });
    // ちゅうい
    const wO = prog(t, c2 - 0.1, 0.4);
    if (wO > 0) {
      let w = card(640, 600);
      w += g(warnIcon(0.9), { y: -226 });
      w += ctext(0, -136, 'ばねの ちからは つよい', { size: 42, w: 900, fill: C.red });
      [['ボタンは おとなが おす', c2 + 1.8], ['かおや からだから はなす', c2 + 3.6]].forEach(([str, st], i) => { w += pop(okIcon() + text(44, 2, str, { size: 40, w: 900, anchor: 'start' }), t, st, -250, -50 + i * 84); });
      w += g(person(1.3, { shirt: '#5f8fb5', pants: '#3a4a5c' }) + ubar(22, -84, 92, -70, '#5f8fb5', 14) + g(umb(0, 0, 16, 0.62, { front: true, H: 80 }), { x: 100, y: -150, r: 38 }), { x: -40, y: 280, o: prog(t, c2 + 3.6, 0.4) });
      out += g(w, { x: 1480, y: 430, o: wO, s: lerp(0.95, 1, eo(wO)) });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['うけぼねが おきあがる', UM.str], ['おやぼねを そとへ おす', UM.rib], ['ぜんぶ 1つの つつに つながる', UM.run]], t, 960, 660, { start: 2.6, step: 0.9, size: 34, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'おとなに ゆっくり ひらいて もらい、はなれて よこから みる', C.ink, c1],
        [okIcon(), 'みじかい ほねの うごきと、ちいさな かなぐを さがす', C.ink, c2],
        [warnIcon(0.5), 'ひとや かおに むけない', C.red, c3],
        [warnIcon(0.5), 'すきまに ゆびを いれない。くるくる まわさない', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 110); });
      let p = card(560, 600, { fill: '#fff' });
      const p1 = win(t, c1 - 0.2, c3 - 0.1, 0.3);
      if (p1 > 0) {
        const u = ((t - c1) % 5 + 5) % 5, k = eio(clamp(u / 3.2)), th = lerp(TH0, TH1, k), G = ugeo(-230, th, 2.6);
        let q = umb(-60, -230, th, 2.6, { cloth: 0.45, pins: true, H: 104 });
        q += g(person(1.0, { shirt: '#5f9e86', pants: '#35657f' }), { x: 200, y: 150 });
        q += `<path d="M 120 100 Q 60 80 20 ${G.yR + 20}" fill="none" stroke="${C.muted}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>`;
        if (t > c2 + 3.0 && k > 0.95) q += `<circle cx="-60" cy="${ugeo(-230, TH1, 2.6).yR + 12}" r="${20 + 4 * Math.sin(t * 6)}" fill="none" stroke="${UM.haj}" stroke-width="6"/>`;
        q += ctext(0, 240, t > c2 ? 'みじかい ほねは どう うごく？' : 'はなれて よこから みる', { size: 34, w: 900, fill: C.ink });
        p += g(q, { o: p1 });
      }
      const p2 = prog(t, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const second = prog(t, c4 - 0.1, 0.3);
        let q = '';
        // かおに むけない
        q += g(g(umb(0, 0, 10, 1.9, { front: true, H: 96 }), { x: -20, y: -120, r: 78 }) + g(person(1.3, { shirt: '#e0715f' }), { x: 170, y: 110 }) + g(batsu(46), { x: 60, y: -150, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) }) + ctext(0, 190, 'ひとや かおに むけない', { size: 38, w: 900, fill: C.red }), { o: 1 - second });
        // ゆびを いれない・まわさない
        if (second > 0) {
          const G = ugeo(-250, TH1, 2.2);
          q += g(umb(0, -250, TH1, 2.2, { cloth: 0.45, pins: true, H: 100 }) + g(finger(), { x: -70, y: G.yR - 10, s: 0.5 }) + g(batsu(34), { x: -150, y: G.yR - 60, o: prog(t, c4 + 0.6, 0.25) }) +
            `<path d="M -90 110 A 90 30 0 1 0 90 110" fill="none" stroke="${C.muted}" stroke-width="7" stroke-linecap="round"/><path d="M 90 110 l -4 -26 l 24 14 Z" fill="${C.muted}"/>` + g(batsu(34), { x: 140, y: 70, o: prog(t, c4 + 3.6, 0.25) }) +
            ctext(0, 190, 'ゆびを いれない', { size: 36, w: 900, fill: C.red }) + ctext(0, 240, 'くるくる まわさない', { size: 36, w: 900, fill: C.red }), { o: second });
        }
        p += g(q, { o: p2 });
      }
      b += pop(p, t, c1 + 0.3, 1580, 520);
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
    const pg = 'くわしくは サイトの「かさは、どうして ぜんぶの ほねが いっぺんに ひらくの？」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, pg, { size: fit(pg, 1400, 30), w: 700, fill: '#d9e6dc' }), { x: 1040, y: 790, o: prog(t, 2.0, 0.5) });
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
