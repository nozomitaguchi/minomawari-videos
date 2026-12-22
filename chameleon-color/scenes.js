// みのまわり図鑑 動画「昼は青いのに、どうして夕やけは赤い？」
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
const TOPIC = 'カメレオンのいろ';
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
// みのまわり図鑑 動画「カメレオンは、どうやって色を変えるの？」
// show(sceneIndex, t) で、その場面の t 秒目の絵を描く。秒は cue() に合わせる（決め打ちにしない）。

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
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;



// ---------- この動画の色と絵 ----------
// 色の約束：おちついた カメレオン＝みどり、こうふん＝きいろに あかの しま、まけた＝くすんだ いろ。けっしょうの つぶ＝みずいろ
const CALM = { a: '#5fae55', b: '#3d8f62' }, EXC = { a: '#f2c230', b: '#e2502f' }, DULL = { a: '#8f957c', b: '#7c836b' };
const cmix = (p, q, k) => ({ a: mix(p.a, q.a, k), b: mix(p.b, q.b, k) });
let RCID = 0;
const RC_BODY = 'M -200 -92 C -196 -190 -60 -238 60 -208 C 118 -194 150 -168 156 -136 C 160 -96 120 -54 40 -52 L -120 -52 C -172 -54 -200 -64 -200 -92 Z';
const RC_HEAD = 'M 108 -186 C 118 -240 150 -270 180 -264 C 192 -236 216 -202 252 -178 L 300 -138 C 312 -124 304 -106 284 -102 L 150 -84 C 120 -92 102 -130 108 -186 Z';
// ほんものの カメレオン（よこむき・みぎむき、原点は あしもと＝えだの うえ）
function rc(t, { a = CALM.a, b = CALM.b, spots = 0, check = false, eye = 0, ring = 0 } = {}) {
  const id = 'rc' + (RCID++), dk = mix(a, '#1f3a22', 0.35), lt = mix(a, '#ffffff', 0.42);
  const pts = [];
  for (let i = 0; i <= 40; i++) { const k = i / 40, an = -0.4 - k * Math.PI * 2.3, r = 58 - 44 * k; pts.push(f1(-252 + Math.cos(an) * r) + ' ' + f1(-76 + Math.sin(an) * r)); }
  const leg = (x, far) => `<path d="M ${x} -74 Q ${x + 26} -40 ${x + 4} -8" fill="none" stroke="${far ? dk : a}" stroke-width="22" stroke-linecap="round"/><ellipse cx="${x + 6}" cy="-4" rx="22" ry="11" fill="${far ? dk : a}"/>`;
  let o = `<path d="M ${pts.join(' L ')}" fill="none" stroke="${a}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
  o += leg(-80, true) + leg(118, true);
  o += `<path d="${RC_BODY}" fill="${a}"/><path d="${RC_HEAD}" fill="${a}"/>`;
  o += `<clipPath id="${id}"><path d="${RC_BODY}"/><path d="${RC_HEAD}"/></clipPath><g clip-path="url(#${id})">`;
  if (check) { for (let r = 0; r < 6; r++) for (let c = 0; c < 13; c++) o += `<rect x="${-210 + c * 40}" y="${-280 + r * 40}" width="40" height="40" fill="${(r + c) % 2 ? '#2b2f33' : '#fbfbf6'}"/>`; }
  else {
    for (let i = 0; i < 5; i++) o += `<rect x="${-164 + i * 64}" y="-250" width="26" height="220" rx="13" fill="${b}" opacity="0.9" transform="rotate(12 ${-150 + i * 64} -140)"/>`;
    o += `<path d="M -190 -70 C -100 -44 60 -44 150 -100 L 150 -40 L -190 -40 Z" fill="${lt}" opacity="0.75"/>`;
    if (spots > 0) [[-150, -120], [-88, -170], [-24, -110], [40, -168], [100, -118], [-118, -76], [10, -76]].forEach(([x, y]) => { o += `<circle cx="${x}" cy="${y}" r="11" fill="#fff" opacity="${f2(spots)}"/>`; });
  }
  o += `</g>`;
  o += `<path d="M -150 -196 l 14 -14 l 10 12 l 16 -16 l 10 13 l 16 -16 l 10 13 l 16 -15 l 10 14 l 16 -13 l 10 15" fill="none" stroke="${dk}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
  o += `<path d="${RC_HEAD}" fill="none" stroke="${dk}" stroke-width="4" opacity="0.45"/>`;
  o += `<path d="M 176 -108 Q 244 -108 298 -126" fill="none" stroke="${check ? '#2b2f33' : dk}" stroke-width="6" stroke-linecap="round"/>`;
  o += leg(-110, false) + leg(88, false);
  // め（まるい とうの うえに ひとみ）
  const ex = 196 + Math.cos(eye) * 9, ey = -152 + Math.sin(eye) * 9;
  o += `<circle cx="196" cy="-152" r="32" fill="${lt}" stroke="${dk}" stroke-width="5"/><circle cx="${f1(ex)}" cy="${f1(ey)}" r="13" fill="#2a211c"/><circle cx="${f1(ex + 4)}" cy="${f1(ey - 5)}" r="4" fill="#fff"/>`;
  if (ring > 0) o += `<circle cx="-20" cy="-130" r="${f1(62 + Math.sin(t * 5) * 4)}" fill="none" stroke="${C.red}" stroke-width="9" opacity="${f2(ring)}"/>`;
  return o;
}
// むき（dir=-1 で ひだりむき）
const rcAt = (x, y, s, dir, inner, o = 1) => o <= 0.001 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f2(s * dir)} ${f2(s)})" opacity="${f2(o)}">${inner}</g>`;
const branch = (x1, x2, y, th = 30) => {
  let o = `<line x1="${x1}" y1="${y + th / 2}" x2="${x2}" y2="${y + th / 2}" stroke="#8a6238" stroke-width="${th}" stroke-linecap="round"/><line x1="${x1 + 20}" y1="${y + th * 0.3}" x2="${x2 - 20}" y2="${y + th * 0.3}" stroke="#a67c4e" stroke-width="${th * 0.25}" stroke-linecap="round" opacity="0.7"/>`;
  return o;
};
const leaf = (x, y, r, s = 1, col = '#4f9f58') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M 0 0 Q 50 -46 120 0 Q 50 46 0 0 Z" fill="${col}"/><path d="M 6 0 L 108 0" stroke="${mix(col, '#1f3a22', 0.3)}" stroke-width="4"/></g>`;
const jungleBg = () => `<rect width="1920" height="1080" fill="#e3f1df"/><circle cx="260" cy="120" r="330" fill="#d3e9cd"/><circle cx="1700" cy="180" r="380" fill="#d3e9cd"/><rect y="880" width="1920" height="200" fill="#cfe3c4"/>` +
  leaf(40, 250, 20, 1.6, '#9fcf96') + leaf(1900, 330, 160, 1.7, '#9fcf96') + leaf(1500, 90, 30, 1.2, '#b5dbaa') + leaf(330, 80, 150, 1.1, '#b5dbaa');
// けっしょうの つぶの ならび（まんなかが 原点）
function lat(nx, ny, gap, r, col, t = 0) {
  let o = '';
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) o += `<circle cx="${f1((i - (nx - 1) / 2) * gap)}" cy="${f1((j - (ny - 1) / 2) * gap)}" r="${r}" fill="${col}"/><circle cx="${f1((i - (nx - 1) / 2) * gap - r * 0.3)}" cy="${f1((j - (ny - 1) / 2) * gap - r * 0.3)}" r="${f1(r * 0.3)}" fill="#fff" opacity="0.7"/>`;
  return o;
}
// ひかりの すじ（(x1,y1)→(x2,y2) へ ながれる）。k: のびぐあい 0〜1
function ray(x1, y1, x2, y2, col, t, k = 1, w = 14) {
  if (k <= 0) return '';
  const xe = lerp(x1, x2, k), ye = lerp(y1, y2, k);
  return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(xe)}" y2="${f1(ye)}" stroke="${col}" stroke-width="${w + 10}" stroke-linecap="round" opacity="0.25"/>` +
    `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(xe)}" y2="${f1(ye)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="34 22" stroke-dashoffset="${f1(-t * 160)}"/>`;
}
const LCOL = '#6fb1dc';
const WHITE_RAY = '#f4c21f';  // たいようの ひかり（しろい かみの うえで みえるように きいろ）
// CD（原点は まんなか）。tilt: かたむき -1〜1
function cdPic(t, R = 170, tilt = 0) {
  const cols = ['#e8554a', '#f39a35', '#f4d43a', '#59c06a', '#3d93e0', '#8a63d8'];
  let o = `<circle r="${R}" fill="#e3e8ee" stroke="#aab4c0" stroke-width="6"/>`;
  const a0 = -70 + tilt * 50;
  [a0, a0 + 180].forEach(base => cols.forEach((c, i) => {
    const a1 = (base + i * 9) * Math.PI / 180, a2 = (base + (i + 1) * 9 + 0.6) * Math.PI / 180, r1 = R * 0.3, r2 = R * 0.96;
    o += `<path d="M ${f1(Math.cos(a1) * r1)} ${f1(Math.sin(a1) * r1)} L ${f1(Math.cos(a1) * r2)} ${f1(Math.sin(a1) * r2)} A ${r2} ${r2} 0 0 1 ${f1(Math.cos(a2) * r2)} ${f1(Math.sin(a2) * r2)} L ${f1(Math.cos(a2) * r1)} ${f1(Math.sin(a2) * r1)} Z" fill="${c}" opacity="0.85"/>`;
  }));
  o += `<circle r="${R * 0.3}" fill="#f6f8fa" stroke="#aab4c0" stroke-width="4"/><circle r="${R * 0.1}" fill="${C.paper}" stroke="#aab4c0" stroke-width="4"/>`;
  return `<g transform="rotate(${f1(tilt * 10)}) scale(1 ${f2(0.86 - Math.abs(tilt) * 0.2)})">${o}</g>`;
}
const paintIcon = () => `<ellipse rx="86" ry="62" fill="#e9d2a6" stroke="#b89a62" stroke-width="5"/><circle cx="-44" cy="-14" r="15" fill="#e8554a"/><circle cx="-8" cy="-32" r="15" fill="#f4d43a"/><circle cx="32" cy="-20" r="15" fill="#3d93e0"/><circle cx="42" cy="16" r="13" fill="#59c06a"/><ellipse cx="-22" cy="24" rx="16" ry="11" fill="${C.paper}"/>`;
const OPTS = [['①', 'まわりの いろを、からだに うつして いる'], ['②', 'ひふの なかの つぶの ならびかたを かえて いる'], ['③', 'からだの なかで、えのぐを まぜて いる']];

// 1. つかみ：みどりの カメレオンが きいろや あかに
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = jungleBg();
    out += branch(640, 1740, 640, 34) + leaf(1620, 640, -30, 1.1) + leaf(760, 648, 200, 1.0);
    const k = eio(prog(t, c1 + 0.5, 2.6));
    out += rcAt(1180, 640, 1.3, 1, rc(t, { ...cmix(CALM, EXC, k), eye: Math.sin(t * 0.9) * 0.8 }), prog(t, 0.2, 0.4));
    out += lab(1160, 180, 'からだの いろを かえる', win(t, c0 + 0.6, c1 + 0.2, 0.3), { col: C.accent, size: 50 });
    out += lab(1160, 180, 'みどり → きいろ・あか', win(t, c1 + 0.8, c3 + 0.2, 0.3), { col: C.redUi, size: 50 });
    out += lab(1160, 180, 'どうやって かえて いるの？', prog(t, c3 + 0.5, 0.3), { col: C.redUi, size: 50 });
    out += pop(bigQ(150), t, c3 + 0.9, 1700, 330);
    out += kidShow('S', t, 250, 850, { s: 0.55, start: c1 + 0.3, n: 0, look: [7, -5], side: 'right' });
    out += topBadge();
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(`<rect width="1920" height="1080" fill="#e3f1df"/>`, { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      const T1 = (s, y, st) => g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${s}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T1(`<tspan fill="#3f9a4a">カメレオン</tspan>は、どうやって`, 320, tt0 + 0.6);
      out += T1(`<tspan fill="${C.red}">いろ</tspan>を かえるの？`, 475, tt0 + 1.1);
      const kk = 0.5 + 0.5 * Math.sin((t - tt0) * 1.6 - 1.2);
      out += pop(branch(-330, 330, 0, 24) + g(rc(t, { ...cmix(CALM, EXC, eio(kk)) }), { s: 0.8 }), t, tt0 + 1.6, 960, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうやって いろを かえて いる？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 68, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<circle r="150" fill="#e3f1df"/>` + g(rc(t, { ...cmix(CALM, EXC, 0.5 + 0.5 * Math.sin(t * 1.2)) }), { x: -22, y: 72, s: 0.48 }), t, cue(0) + 0.5, 1680, 380);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('B', t, 1790, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ひふの おもてがわの さいぼうに、ちいさな けっしょうの つぶが ならぶ。ひかりの はねかえりで いろ
SCENES.push({
  id: 'crystal',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), ZX = 1330, ZY = 450, ZR = 290;
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    // ひだり：カメレオン
    out += g(branch(110, 760, 600, 28) + rcAt(450, 600, 1.0, 1, rc(t, { eye: Math.sin(t * 0.8) * 0.6, ring: prog(t, c0 + 0.3, 0.3) })), { o: prog(t, 0.2, 0.4) });
    // かくだい
    const zo = prog(t, c0 + 0.6, 0.5);
    out += g(`<path d="M 478 430 L ${ZX - ZR + 30} ${ZY - 150} M 478 510 L ${ZX - ZR + 30} ${ZY + 150}" stroke="${C.red}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round" fill="none"/>`, { o: zo });
    let z = `<clipPath id="zc"><circle r="${ZR}"/></clipPath><circle r="${ZR}" fill="#eaf3e2"/><g clip-path="url(#zc)">`;
    z += `<rect x="-300" y="-300" width="600" height="150" fill="#f3efe6"/><rect x="-300" y="-160" width="600" height="44" fill="${CALM.a}"/>`;
    // さいぼう（3つ ならぶ。まんなかを くわしく）
    [-330, 0, 330].forEach((x, i) => { z += `<rect x="${x - 152}" y="-100" width="304" height="330" rx="46" fill="#fbfdf7" stroke="#b9cfa9" stroke-width="6"/>`; });
    const lo = prog(t, c1 + 0.3, 0.5);
    [-330, 0, 330].forEach(x => { z += g(lat(6, 6, 42, 12, LCOL), { x, y: 66, o: lo }); });
    z += `<rect x="-300" y="244" width="600" height="80" fill="#d9e6cf"/></g><circle r="${ZR}" fill="none" stroke="${C.ink}" stroke-width="10"/>`;
    // ひかり
    const r1 = prog(t, c2 + 0.3, 0.6), r2 = prog(t, c2 + 0.9, 0.6);
    z += ray(-190, -280, -20, -30, WHITE_RAY, t, r1) + ray(-20, -30, 170, -280, '#2f86ff', t, r2);
    out += g(z, { x: ZX, y: ZY, o: zo, s: lerp(0.9, 1, eo(zo)) });
    out += tag(ZX - 200, ZY - 138, ZX - 440, 200, 'ひふの おもてがわ', prog(t, c0 + 1.2, 0.3), { size: 42, col: '#3f8f4a' });
    out += tag(ZX + 150, ZY + 180, ZX + 330, 770, 'とくべつな さいぼう', win(t, cueF(0, 0.55), c2 + 0.2, 0.3), { size: 42, col: '#6c8a55' });
    out += tag(ZX - 105, ZY + 171, ZX - 330, 770, 'ちいさな けっしょうの つぶ', win(t, c1 + 0.9, c2 + 0.2, 0.3), { size: 42, col: '#3f7fae' });
    out += lab(ZX - 190, 120, 'ひかり', win(t, c2 + 0.3, c3 + 0.2, 0.3), { size: 40, col: '#b98a00' });
    out += pop(badge('つぶの ならびが ひかりを はねかえして、いろを つくる', { fill: C.blueUi, size: 40 }), t, c2 + 1.3, 1100, 800, { end: c3 + 0.2 });
    // えのぐでは ない
    const po = prog(t, c3 + 0.3, 0.4);
    out += g(g(paintIcon(), { s: 1.0 }) + cross(0, 0, 0.8), { x: 300, y: 740, o: po });
    out += lab(560, 740, 'えのぐの いろでは ない', po, { size: 40, col: C.redUi });
    out += pop(badge('ひかりの はねかえりで できる いろ', { fill: C.blueUi, size: 46 }), t, cueF(3, 0.45), 1330, 800);
    return out;
  },
});

// 4. つまると あお、ひろがると きいろや あか
SCENES.push({
  id: 'lattice',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const panel = (title, col, gap, rays, ch, tl) => {
      let p = card(840, 560) + g(badge(title, { fill: col, size: 44 }), { y: -222 });
      p += `<rect x="-380" y="-150" width="360" height="360" rx="30" fill="#f1f6ee" stroke="#b9cfa9" stroke-width="5"/>` + g(lat(5, 5, gap, 13, LCOL), { x: -200, y: 30 });
      p += rays;
      p += g(branch(-170, 170, 0, 18) + g(rc(t, ch), { s: 0.56 }), { x: 215, y: 150 });
      return p;
    };
    // ひだり：おちついて いる
    const rb = prog(t, c1 + 0.3, 0.6);
    const raysL = ray(-360, -150, -215, 0, WHITE_RAY, t, prog(t, c1, 0.5), 11) + ray(-215, 0, -70, -150, '#2f86ff', t, rb, 11);
    out += pop(panel('おちついて いる とき', C.accent, 44, raysL, { ...CALM, eye: 0.3 }), t, c0 + 0.2, 490, 470);
    out += lab(490, 800, 'つぶの あいだが つまる', prog(t, cueF(0, 0.55), 0.3), { size: 44, col: C.accent });
    out += pop(badge('あおい ひかり', { fill: '#2f86ff', size: 40 }), t, c1 + 0.9, 705, 365);
    // みぎ：こうふん
    const wk = eio(prog(t, c2 + 0.6, 1.6)), ry = prog(t, c3 + 0.3, 0.6);
    const raysR = ray(-360, -150, -215, 0, WHITE_RAY, t, prog(t, c3, 0.5), 11) + ray(-215, 0, -60, -150, '#f0a500', t, ry, 11) + ray(-215, 0, -130, -160, '#e8412c', t, prog(t, c3 + 0.6, 0.6), 11);
    out += pop(panel('こうふんした とき', C.redUi, lerp(44, 72, wk), raysR, { ...cmix(CALM, EXC, eio(prog(t, c3 + 0.4, 1.6))), eye: -0.3 }), t, c2 + 0.1, 1430, 470);
    out += lab(1430, 800, 'つぶの あいだが ひろがる', prog(t, c2 + 0.8, 0.3), { size: 44, col: C.redUi });
    out += pop(badge('きいろ・あかの ひかり', { fill: '#e07a1f', size: 34 }), t, c3 + 0.9, 1630, 365);
    return out;
  },
});

// 5. ライバルに あうと 1〜2ふんで かわる。いろは なかまへの あいず
SCENES.push({
  id: 'rival',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), BY = 640;
    let out = jungleBg() + topBadge();
    const aO = 1 - prog(t, c4 - 0.5, 0.4);
    if (aO > 0) {
      let a = branch(140, 1780, BY, 34) + leaf(200, BY + 6, 200, 1.0) + leaf(1720, BY, -20, 1.0);
      const ka = eio(prog(t, cueF(1, 0.35), 2.6)), kd = eio(prog(t, c3 + 0.3, 1.6));
      const colA = cmix(CALM, EXC, ka), colB = cmix(cmix(CALM, EXC, ka * 0.8), DULL, kd);
      a += rcAt(560, BY, 1.15, 1, rc(t, { ...colA, spots: prog(t, c2 + 0.6, 0.6), eye: 0 }));
      a += rcAt(1360, BY + kd * 6, 1.15 - kd * 0.12, -1, rc(t, { ...colB, eye: kd * 1.2 }));
      a += lab(960, 170, 'どんな ときに いろを かえる？', win(t, c0 + 0.3, c1 + 0.2, 0.3), { size: 48, col: C.redUi });
      a += lab(960, 170, 'パンサーカメレオンの オスと オス', win(t, c1 + 0.3, c2 + 0.2, 0.3), { size: 46, col: C.accent });
      // 1〜2ふん
      const to = win(t, cueF(1, 0.5), c2 + 0.2, 0.3), sw = prog(t, cueF(1, 0.5), 2.4);
      let ck = `<circle r="74" fill="#fff" stroke="${C.ink}" stroke-width="9"/><path d="M 0 0 L 0 -74 A 74 74 0 ${sw > 0.5 ? 1 : 0} 1 ${f1(Math.sin(sw * 6.283 * 0.999) * 74)} ${f1(-Math.cos(sw * 6.283 * 0.999) * 74)} Z" fill="#cfe6f5"/><circle r="74" fill="none" stroke="${C.ink}" stroke-width="9"/><line x1="0" y1="0" x2="${f1(Math.sin(sw * 6.283) * 54)}" y2="${f1(-Math.cos(sw * 6.283) * 54)}" stroke="${C.red}" stroke-width="8" stroke-linecap="round"/><circle r="9" fill="${C.ink}"/>`;
      a += g(g(ck, { x: -190 }) + text(70, 4, '1〜2ふん', { size: 76, w: 900, fill: C.blueUi, anchor: 'middle' }) , { x: 960, y: 772, o: to, s: 0.7 });
      a += tag(560, BY - 280, 560, 250, 'なわばりを もつ オス', win(t, c2 + 0.2, c4, 0.3), { size: 42, col: C.redUi });
      a += g(chipsRow([['きいろ', '#d9a400'], ['あか', C.red], ['しろ', '#8d8d86']], t, 560, 790, { size: 40, start: c2 + 0.8, step: 0.5 }), { o: 1 - prog(t, c4 - 0.5, 0.3) });
      a += tag(1360, BY - 250, 1360, 250, 'よわい ほうの オス', win(t, c3 + 0.2, c4, 0.3), { size: 42, col: '#69685f' });
      a += pop(badge('いろを けす ＝ まけ', { fill: '#69685f', size: 42 }), t, cueF(3, 0.5), 1360, 790);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c4 - 0.2, 0.4);
    if (bO > 0) {
      const ph = 0.5 + 0.5 * Math.sin((t - c4) * 1.5 - 1.57), F1 = { a: '#7a8f6a', b: '#4f5f47' }, F2 = { a: '#8fcf7a', b: '#62b08a' };
      let b = branch(560, 1360, BY, 34) + rcAt(960, BY, 1.25, 1, rc(t, { ...cmix(F1, F2, eio(ph)), eye: Math.sin(t) * 0.5 }));
      b += lab(960, 170, 'メスも、いろで つたえる', 1, { size: 46, col: C.accent });
      b += g(lab(330, 420, '「ちかづかないで」', 1, { size: 44, col: '#4f5f47' }), { o: lerp(0.3, 1, 1 - ph) * prog(t, cueF(4, 0.3), 0.3) });
      b += g(lab(1600, 420, '「いいよ」', 1, { size: 44, col: '#3f9a4a' }), { o: lerp(0.3, 1, ph) * prog(t, cueF(4, 0.6), 0.3) });
      b += pop(badge('なかまに きもちを つたえる ための ことが おおい', { fill: C.accent, size: 44 }), t, c5 + 0.5, 960, 790);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. チェスの いたには なれない。できる いろは かぎられて いる
SCENES.push({
  id: 'chess',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c3 - 0.1, 0.4);
    const board = (cols, rows, sz) => { let b = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) b += `<rect x="${(c - cols / 2) * sz}" y="${(r - rows / 2) * sz}" width="${sz}" height="${sz}" fill="${(r + c) % 2 ? '#2b2f33' : '#fbfbf6'}"/>`; return b + `<rect x="${-cols * sz / 2}" y="${-rows * sz / 2}" width="${cols * sz}" height="${rows * sz}" fill="none" stroke="#8a6238" stroke-width="14"/>`; };
    if (aO > 0) {
      let a = lab(620, 190, 'どんな もようにも あわせられる？', prog(t, c0 + 0.3, 0.3), { size: 46, col: C.redUi });
      a += pop(board(8, 4, 100), t, 0.3, 620, 570);
      a += pop(rc(t, { eye: Math.sin(t * 0.9) * 0.7 }), t, 0.6, 610, 690, { s: 1.0 });
      a += lab(620, 800, 'チェスの いた', prog(t, c1 + 0.2, 0.3), { size: 38, col: '#8a6238' });
      // そうぞう：チェックもようの カメレオン
      let im = card(660, 400) + g(board(6, 3, 90), { y: 40, o: 0.35 }) + g(rc(t, { check: true }), { x: -10, y: 150, s: 0.78 });
      im += cross(0, 20, 1.9);
      a += pop(im, t, cueF(1, 0.3), 1470, 372);
      a += pop(badge('ほんとうでは ない', { fill: C.red, size: 46 }), t, cueF(1, 0.7), 1470, 622);
      a += kidShow('K', t, 1740, 850, { s: 0.6, start: c2 - 0.3, n: 0, bubble: false });
      a += talkBubble('K', 1560, 716, 1796, 752, 42);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c3 + 0.2, 0.4);
    if (bO > 0) {
      const ph = 0.5 + 0.5 * Math.sin((t - c3) * 2.0 - 1.57);
      let b = lab(960, 170, 'カメレオンに できる こと', 1, { size: 48, col: C.accent });
      const cardC = (title, colr, icon) => card(760, 470) + g(badge(title, { fill: C.blueUi, size: 44 }), { y: -176 }) + g(branch(-230, 230, 0, 20) + g(rc(t, colr), { s: 0.72 }), { x: 0, y: 150 }) + icon;
      const LIGHT2 = { a: '#a9dc8f', b: '#7fc47f' }, DARK2 = { a: '#3f7a44', b: '#2c5c3c' }, HUE2 = { a: '#9cc24a', b: '#6f9f3f' };
      b += pop(cardC('あかるさを かえる', cmix(LIGHT2, DARK2, eio(ph)), ''), t, c3 + 0.4, 500, 480);
      b += pop(cardC('いろを すこし かえる', cmix(CALM, HUE2, eio(ph)), ''), t, cueF(3, 0.3), 1420, 480);
      b += pop(badge('できる いろは かぎられて いる', { fill: C.ochre, size: 46 }), t, cueF(3, 0.62), 960, 795);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. ふかい そうは、たいようの ねつを はこぶ ひかりを はねかえす
SCENES.push({
  id: 'deep',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X0 = 470, X1 = 1290, Y0 = 290;
    let out = `<rect width="1920" height="1080" fill="#f6efe0"/>` + topBadge();
    // ひふの だんめん
    let sk = `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="40" rx="10" fill="${CALM.a}"/>`;
    sk += `<rect x="${X0}" y="${Y0 + 40}" width="${X1 - X0}" height="150" fill="#eaf3e2"/>`;
    for (let i = 0; i < 4; i++) sk += `<rect x="${X0 + 14 + i * 202}" y="${Y0 + 52}" width="188" height="126" rx="26" fill="#fbfdf7" stroke="#b9cfa9" stroke-width="4"/>` + g(lat(6, 4, 26, 7, LCOL), { x: X0 + 108 + i * 202, y: Y0 + 115 });
    const hl = prog(t, c0 + 0.5, 0.4);
    sk += `<rect x="${X0}" y="${Y0 + 190}" width="${X1 - X0}" height="200" fill="${mix('#e6e3f2', '#d7d2ee', hl)}"/>`;
    for (let i = 0; i < 26; i++) { const x = X0 + 40 + rnd(i, 1) * (X1 - X0 - 80), y = Y0 + 222 + rnd(i, 2) * 136, r = 13 + rnd(i, 3) * 13; sk += `<rect x="${f1(x - r)}" y="${f1(y - r * 0.7)}" width="${f1(r * 2)}" height="${f1(r * 1.4)}" rx="5" fill="#8f86c9" transform="rotate(${f1(rnd(i, 4) * 180)} ${f1(x)} ${f1(y)})"/>`; }
    sk += `<rect x="${X0}" y="${Y0 + 390}" width="${X1 - X0}" height="50" fill="#e4d6c6"/>`;
    sk += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="440" rx="10" fill="none" stroke="${C.ink}" stroke-width="8"/>`;
    out += pop(sk, t, 0.3, 0, 0, { d: 0.4 });
    out += g(`<rect x="${X0 - 6}" y="${Y0 + 190}" width="${X1 - X0 + 12}" height="200" fill="none" stroke="#6b5fc0" stroke-width="9" stroke-dasharray="8 16" stroke-linecap="round"/>`, { o: hl * (1 - prog(t, c1, 0.4)) });
    out += tag(X1 - 20, Y0 + 110, 1560, 300, 'うえの そう', prog(t, 0.9, 0.3), { size: 40, col: '#3f7fae' });
    out += tag(X1 - 20, Y0 + 300, 1590, 490, 'ふかい そう', prog(t, c0 + 0.6, 0.3), { size: 46, col: '#6b5fc0' });
    out += g(ctext(1600, 652, 'おおきくて ばらばらの つぶ', { size: 34, w: 700, fill: C.muted }), { o: prog(t, cueF(0, 0.5), 0.3) });
    // たいようと ねつの ひかり
    const so = prog(t, c1 - 0.2, 0.4);
    out += g(sunDisc(220, 300, 80, 0.25), { o: so });
    const wav = (x1, y1, x2, y2, k, ph) => {
      if (k <= 0) return ''; const n = 40, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len; let d = '';
      for (let i = 0; i <= n * k; i++) { const s = i / n * len, w = Math.sin(s / 16 - t * 9 + ph) * 6; d += (i ? ' L ' : 'M ') + f1(x1 + ux * s - uy * w) + ' ' + f1(y1 + uy * s + ux * w); }
      return `<path d="${d}" fill="none" stroke="${C.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="26 12"/>`;
    };
    [0, 1, 2].forEach(i => {
      const st = c1 + 0.4 + i * 0.35, hx = 640 + i * 230, hy = Y0 + 196;
      out += wav(hx - 100, 170, hx, hy, prog(t, st, 0.9), i);
      const k2 = prog(t, st + 0.9, 0.8);
      out += wav(hx, hy, hx + 100, 180, k2, i + 2);
      if (k2 >= 1) out += `<path d="M ${hx + 104} 160 l -30 14 l 34 18 Z" fill="${C.red}"/>`;
    });
    out += lab(1160, 110, 'たいようの ねつを はこぶ、めに みえない ひかり', win(t, c1 + 0.5, c2 + 0.3, 0.3), { size: 36, col: C.red });
    out += pop(badge('よく はねかえす', { fill: '#6b5fc0', size: 44 }), t, cueF(1, 0.6), 880, 795, { end: c2 + 0.2 });
    out += pop(badge('からだを ねつから まもるのに、やくだって いるらしい', { fill: C.ochre, size: 42 }), t, c2 + 0.5, 960, 795);
    return out;
  },
});

// 8. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[1][1], CX = 960, CY = 420, NX = -560;
      let a = pop(card(1340, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1060, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['つまると あお', '#2f86ff'], ['ひろがると きいろや あか', '#e07a1f'], ['なかまへの あいず', C.accent]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const items = [
        [g(cdPic(t, 170, 0), { s: 0.3 }), 'CDや DVDの うらを ひかりに かざして、', C.ink, c1, 'かたむけて みよう'],
        [`<circle r="44" fill="#fff" stroke="#d9d2c0" stroke-width="4"/>` + ['#e8554a', '#f4d43a', '#59c06a', '#3d93e0'].map((c, i) => `<path d="M ${-30 + i * 6} 16 A ${30 - i * 6} ${30 - i * 6} 0 0 1 ${30 - i * 6} 16" fill="none" stroke="${c}" stroke-width="6"/>`).join(''), 'ぬって いないのに、にじいろ', C.ink, c2, 'カメレオンと おなじ「ひかりの いろ」'],
        [warnIcon(0.9), 'どうぶつえんでは ガラスを たたかずに、', C.red, c4, 'そっと いろを みる'],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1000, 50, 900)));
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -26 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 34, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, 345 + i * 150);
      });
      const tilt = Math.sin((t - c1) * 1.6);
      b += pop(cdPic(t, 170, tilt), t, c1 + 0.4, 1640, 330);
      b += kidShow('B', t, 1700, 848, { s: 0.5, start: c2 + 0.5, n: 0, side: 'left' });
      out += g(b, { o: bO });
    }
    return out;
  },
});
// おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「カメレオンは、どうやって いろを かえるの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
