// みのまわり図鑑 動画「車が走りだすと、風船はどっちへ動くの？」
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
const TOPIC = 'ふうせん';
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
// 車が走りだすと、風船はどっちへ動くの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const BC = { sky: '#e3f3fb', road: '#a3a9b0', roadDk: '#868d95', body: '#f4b740', bodyDk: '#d99a2b', cabin: '#fbfdff', seat: '#9aa7b4', seatDk: '#7c8894',
  balloon: '#ef5a4c', balloonDk: '#c94335', weight: '#59626e', air: '#3f8fd0', fwd: '#1f8a36', back: '#b0562f' };
// 矢印（右向きが基本。r で回す）
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${len} 0 M ${len - w * 1.8} ${-w * 1.6} L ${len + 2} 0 L ${len - w * 1.8} ${w * 1.6}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 線つきの名札
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
// 走りだしたときの「かたむき」（0 → 少し行きすぎて → 1 に落ちつく）
const lean = (t, ts) => { const x = t - ts; return x <= 0 ? 0 : 1 - Math.exp(-2.4 * x) * Math.cos(4.6 * x); };
const RAD = Math.PI / 180, BX0 = -10, WX0 = -390;

// ---------- 道（車は右へ進む＝けしきが左へ流れる） ----------
function street(off, GY) {
  let o = `<rect width="1920" height="1080" fill="${BC.sky}"/>`;
  [[300, 170, 0.9], [1500, 250, 0.7], [2300, 150, 0.8]].forEach(([b, y, s]) => { o += cloud(F1(2500 - ((b + off * 0.04) % 2900)), y, s, '#fff', 0.9); });
  [[200, 't'], [700, 'h'], [1150, 't'], [1500, 't'], [2100, 'h'], [2600, 't'], [2900, 't']].forEach(([b, k], i) => {
    const x = F1(2300 - ((b + off) % 3200));
    o += k === 't' ? tree(x, GY + 4, 1.7, i % 2 ? '#5aa85f' : '#3f8f4a') : house(x, GY + 4, 1.7, '#f4ead8', i === 1 ? '#c0624c' : '#5f86a8');
  });
  o += `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="${BC.road}"/><rect x="0" y="${GY}" width="1920" height="10" fill="${BC.roadDk}"/>`;
  for (let i = 0; i < 9; i++) { const x = F1(2000 - ((i * 260 + off) % 2340)); o += `<rect x="${x}" y="${GY + 120}" width="120" height="14" rx="7" fill="#fff" opacity="0.8"/>`; }
  return o;
}

// ---------- 車（中が見える絵。前は右＝+x。y=0 が床） ----------
const CABIN = 'M -560 0 L -560 -330 Q -560 -372 -520 -372 L 365 -372 Q 400 -372 422 -335 L 500 -185 L 500 0 Z';
function carShell(rot, brake = 0) {
  const wheel = x => `<g transform="translate(${x} 70)"><circle r="92" fill="#2b2f33"/><circle r="52" fill="#c9ced4"/><g transform="rotate(${F1(rot % 360)})">` +
    [0, 60, 120].map(a => `<rect x="-6" y="-50" width="12" height="100" rx="6" fill="#8b9199" transform="rotate(${a})"/>`).join('') + `</g><circle r="14" fill="#2b2f33"/></g>`;
  return `<path d="M -600 70 L -600 -350 Q -600 -410 -540 -410 L 380 -410 Q 440 -410 470 -350 L 545 -200 L 640 -170 Q 680 -158 680 -110 L 680 70 Z" fill="${BC.body}"/>` +
    `<path d="M -600 14 L 680 14 L 680 70 L -600 70 Z" fill="${BC.bodyDk}"/>` +
    `<path d="${CABIN}" fill="${BC.cabin}"/>` +
    `<rect x="646" y="-142" width="34" height="46" rx="10" fill="#fff6c8"/>` +
    (brake > 0 ? `<circle cx="-600" cy="-120" r="60" fill="#ff3b2f" opacity="${0.6 * brake}" filter="url(#soft)"/>` : '') +
    `<rect x="-600" y="-152" width="24" height="64" rx="8" fill="${mix('#a8433a', '#ff3b2f', brake)}"/>` +
    text(-150, 44, '← うしろ', { size: 34, w: 900, fill: '#5b3d0c' }) + text(210, 44, 'まえ →', { size: 34, w: 900, fill: '#5b3d0c' }) +
    wheel(-360) + wheel(430);
}
const seatG = () => `<path d="M 232 -50 L 212 -250 Q 210 -282 238 -282 Q 264 -282 268 -250 L 288 -50 Z" fill="${BC.seat}"/><path d="M 236 0 L 236 -40 Q 236 -62 258 -62 L 392 -62 Q 414 -62 414 -40 L 414 0 Z" fill="${BC.seatDk}"/>` +
  `<path d="M 500 -185 L 446 -176 Q 424 -172 424 -150 L 424 0 L 500 0 Z" fill="${BC.seatDk}"/><line x1="428" y1="-158" x2="394" y2="-186" stroke="#4d5660" stroke-width="10" stroke-linecap="round"/><ellipse cx="390" cy="-190" rx="10" ry="40" fill="none" stroke="#4d5660" stroke-width="9" transform="rotate(-40 390 -190)"/>`;
// 座っている人（かんたんな絵）。press: シートにおしつけられる
const passenger = (press = 0, hold = false) => `<g transform="translate(${F1(-press * 7)} 0)">
  <rect x="268" y="-92" width="150" height="36" rx="18" fill="#35657f"/><rect x="392" y="-92" width="34" height="76" rx="16" fill="#35657f"/>
  <path d="M 266 -58 L 254 -186 Q 254 -212 282 -210 L 314 -206 Q 334 -202 332 -180 L 322 -58 Z" fill="${CH.shirtB}"/>
  <line x1="300" y1="-176" x2="${hold ? 384 : 366}" y2="-118" stroke="${CH.skin}" stroke-width="20" stroke-linecap="round"/>
  <circle cx="290" cy="-250" r="42" fill="${CH.skin}"/><path d="M 248 -250 Q 244 -298 292 -294 Q 330 -292 332 -262 Q 300 -272 276 -268 Q 262 -262 258 -236 Z" fill="${CH.hairB}"/>
  <circle cx="310" cy="-246" r="5" fill="${CH.line}"/><path d="M 304 -228 Q 314 -222 322 -230" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/></g>`;
// 車の中の空気（kx>0 で後ろ、kx<0 で前にこみあう。ky>0 で下にこみあう）
function airG(t, kx, ky, o, tint, id = 'airg') {
  if (o <= 0) return '';
  const X0 = -545, X1 = 395, Y0 = -356, Y1 = -14, m = Math.min(1, Math.hypot(kx, ky));
  let s = '';
  if (tint > 0 && m > 0.02) {
    const h = Math.hypot(kx, ky), dx = kx / h, dy = ky / h;
    s += `<linearGradient id="${id}" x1="${F1(50 - 50 * dx)}%" y1="${F1(50 + 50 * dy)}%" x2="${F1(50 + 50 * dx)}%" y2="${F1(50 - 50 * dy)}%"><stop offset="0" stop-color="${BC.air}" stop-opacity="${F1(55 * m * tint * o) / 100}"/><stop offset="0.85" stop-color="${BC.air}" stop-opacity="0"/></linearGradient><path d="${CABIN}" fill="url(#${id})"/>`;
  }
  for (let i = 0; i < 120; i++) {
    const u = rnd(i, 11), v = rnd(i, 12);
    const uu = kx >= 0 ? Math.pow(u, 1 + 1.2 * kx) : 1 - Math.pow(1 - u, 1 - 1.2 * kx), vv = Math.pow(v, 1 + 1.1 * ky);
    s += `<circle cx="${F1(lerp(X0, X1, uu) + Math.sin(t * 1.7 + i) * 5)}" cy="${F1(lerp(Y1, Y0, vv) + Math.cos(t * 1.3 + i * 2) * 5)}" r="7" fill="${BC.air}" opacity="${F1(55 * o) / 100}"/>`;
  }
  return s;
}
const balloonShape = (rx = 62, ry = 76) => `<path d="M -10 ${ry - 4} L 10 ${ry - 4} L 0 ${ry + 12} Z" fill="${BC.balloonDk}"/><ellipse cx="0" cy="0" rx="${rx}" ry="${ry}" fill="${BC.balloon}"/><ellipse cx="${-rx * 0.36}" cy="${-ry * 0.36}" rx="${rx * 0.22}" ry="${ry * 0.3}" fill="#fff" opacity="0.55" transform="rotate(25 ${-rx * 0.36} ${-ry * 0.36})"/>`;
// 風船（床の x=-40 につなぐ。ph>0 で前へかたむく）
const balloonG = (ph, up = 0) => `<g transform="translate(${BX0} 0) rotate(${F1(ph)})"><line x1="0" y1="0" x2="0" y2="-142" stroke="#5a5a5a" stroke-width="4"/>` +
  (up > 0 ? g(`<g transform="translate(-52 -30) rotate(-90)">${arrowR(80, BC.air, 14)}</g><g transform="translate(52 -30) rotate(-90)">${arrowR(80, BC.air, 14)}</g>`, { o: up }) : '') +
  `<g transform="translate(0 -228)">${balloonShape()}</g></g><circle cx="${BX0}" cy="0" r="9" fill="#5a5a5a"/>`;
// おもり（天井の x=-330 からつるす。th>0 で後ろへふれる）
const weightG = th => `<g transform="translate(${WX0} -372) rotate(${F1(th)})"><line x1="0" y1="0" x2="0" y2="172" stroke="#5a5a5a" stroke-width="4"/><path d="M -20 172 L 20 172 L 30 228 Q 30 236 22 236 L -22 236 Q -30 236 -30 228 Z" fill="${BC.weight}"/><circle cx="0" cy="170" r="9" fill="${BC.weight}"/></g><circle cx="${WX0}" cy="-372" r="8" fill="#5a5a5a"/>`;
// 車まるごと。o: off(進んだきょり) th ph kx ky air tint showW showB brake pass press up
function carAll(t, o = {}) {
  const rot = (o.off || 0) / 92 / RAD;
  return carShell(rot, o.brake || 0) + seatG() + airG(t, o.kx || 0, o.ky || 0, o.air || 0, o.tint ?? 1, o.id) +
    ((o.pass || 0) > 0 ? g(passenger(o.press || 0), { o: o.pass }) : '') +
    (o.showW === false ? '' : weightG(o.th || 0)) + (o.showB === false ? '' : balloonG(o.ph || 0, o.up || 0)) +
    `<path d="${CABIN}" fill="none" stroke="${C.blueUi}" stroke-width="6" stroke-linejoin="round"/>`;
}
// 道＋車
function drive(t, o) {
  const s = o.s || 1;
  return street(o.off || 0, o.fy + 162 * s) + g(carAll(t, o), { x: o.cx, y: o.fy, s });
}
// 風船のまん中・おもりのまん中（画面の座標）
const balloonAt = (o, ph = 0) => [o.cx + (BX0 + 228 * Math.sin(ph * RAD)) * (o.s || 1), o.fy - 228 * Math.cos(ph * RAD) * (o.s || 1)];
const weightAt = (o, th = 0) => [o.cx + (WX0 - 204 * Math.sin(th * RAD)) * (o.s || 1), o.fy + (-372 + 204 * Math.cos(th * RAD)) * (o.s || 1)];
const topNote = (str, t, start, end = 1e9, fill = C.blueUi, x = 1060) => pop(badge(str, { fill, size: fit(str, 1150, 46) }), t, start, x, 150, { end });

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const P = { cx: 760, fy: 640, s: 0.85 }, ph = Math.sin(t * 1.4) * 3, [bx, by] = balloonAt(P, ph);
    let out = drive(t, { ...P, ph, showW: false }) + topBadge();
    out += tag(470, 540, 'ゆかに つなぐ', P.cx + BX0 * P.s - 8, P.fy - 6, win(t, cue(1) + 0.4, cue(3) - 0.2, 0.3), { col: C.blueUi, size: 46 });
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: cue(1) + 1.6, n: 0, side: 'left', look: [-7, -4], end: cue(3) + 1.0 });
    const qO = prog(t, cue(3) + 0.45 * (cueE(3) - cue(3)), 0.4), p = Math.max(0, Math.sin(t * 5)) * 10;
    if (qO > 0) {
      out += g(arrowR(96, C.ochre, 18), { x: bx - 84 - p, y: by, r: 180, o: qO }) + g(arrowR(96, C.ochre, 18), { x: bx + 84 + p, y: by, o: qO });
      out += g(ctext(bx - 170, by - 78, 'うしろ？', { size: 46, w: 900, fill: C.ochre }) + ctext(bx + 150, by - 78, 'まえ？', { size: 46, w: 900, fill: C.ochre }), { o: qO });
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">くるまが はしりだすと</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${BC.balloonDk}">ふうせん</tspan>は どっちへ？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(carAll(t, { ph: Math.sin(t * 1.4) * 3, showW: false }), { s: 0.36 }), t, t0 + 1.8, 975, 790);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'ふうせんは どっちへ うごく？', { size: 68, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'まえへ うごく'], ['②', 'うしろへ うごく'], ['③', 'うごかない']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += pop(`<line x1="0" y1="70" x2="${F1(Math.sin(t * 2) * 8)}" y2="170" stroke="#5a5a5a" stroke-width="4"/><g transform="rotate(${F1(Math.sin(t * 2) * 4)})">${balloonShape(58, 70)}</g>`, t, 0.8, 1700, 190);
    out += kidShow('B', t, 1700, 850, { s: 0.68, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. おもりは、取り残されて後ろへ
SCENES.push({
  id: 'weight',
  draw(t) {
    const P = { cx: 900, fy: 640, s: 1 }, ts = cue(1) + 0.3, x = Math.max(0, t - ts), k = lean(t, ts), th = 24 * k;
    const pO = prog(t, cue(4) + 0.3, 0.4);
    let out = drive(t, { ...P, off: 45 * x * x, th, showB: false, pass: pO, press: pO }) + topBadge();
    const [wx, wy] = weightAt(P, th);
    out += tag(P.cx - 20, P.fy - 250, 'おもり', wx + 32, wy, win(t, cue(0) + 0.55 * (cueE(0) - cue(0)), cue(1) - 0.1, 0.3), { size: 50 });
    out += topNote('まどを しめた くるま', t, cue(0) + 0.3, cue(1) - 0.2, C.muted);
    const bO = win(t, cue(1) + 1.6, cue(2) - 0.2, 0.3), p = Math.max(0, Math.sin(t * 5)) * 8;
    out += g(arrowR(84, BC.back, 18), { x: wx + 150 - p, y: wy, r: 180, o: bO }) + g(ctext(wx + 200, wy + 4, 'うしろへ', { size: 46, w: 900, fill: BC.back, anchor: 'start' }), { o: 0 });
    out += tag(P.cx - 20, P.fy - 250, 'うしろへ ふれる', wx + 160, wy - 20, bO, { col: BC.back, size: 46 });
    out += topNote('ものは、いまの うごきを つづけようと する', t, cue(2) + 0.3, cue(3) - 0.2);
    const d3 = cueE(3) - cue(3), gO = win(t, cue(3) + 0.2, cue(4) - 0.2, 0.3);
    if (gO > 0) {
      out += g(arrowR(150, BC.fwd, 22), { x: 1450 + p, y: 330, o: gO }) + g(ctext(1600, 258, 'くるまは まえへ', { size: 44, w: 900, fill: BC.fwd }), { o: gO });
      out += g(`<line x1="${P.cx + WX0}" y1="${P.fy - 366}" x2="${P.cx + WX0}" y2="${P.fy - 130}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="14 12"/>`, { o: gO });
    }
    out += topNote('おもりは とりのこされる', t, cue(3) + 0.5 * d3, cue(4) - 0.2, BC.back, 900);
    if (pO > 0) {
      out += g(arrowR(70, C.red, 18), { x: P.cx + 420 - p, y: P.fy - 150, r: 180, o: pO });
      out += pop(text(0, 0, 'ぎゅっ', { size: 54, w: 900, fill: C.red }), t, cue(4) + 0.8, P.cx + 120, P.fy - 250);
    }
    out += topNote('からだが シートに おしつけられるのも おなじ', t, cue(4) + 0.5 * (cueE(4) - cue(4)), 1e9, C.redUi);
    return out;
  },
});

// 4. 風船は、前にかたむく
SCENES.push({
  id: 'forward',
  draw(t) {
    const P = { cx: 760, fy: 640, s: 0.85 }, ts = cue(1) + 0.7, x = Math.max(0, t - ts), k = lean(t, ts), th = 24 * k, ph = 20 * k + Math.sin(t * 1.4) * 2;
    let out = drive(t, { ...P, off: 45 * x * x, th, ph }) + topBadge();
    const [bx, by] = balloonAt(P, ph), [wx, wy] = weightAt(P, th);
    out += g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: bx + 110, y: by - 40 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.8, ts, 0.3) });
    const fO = prog(t, cue(1) + 0.6 * (cueE(1) - cue(1)), 0.4), wO = prog(t, cue(2) + 0.2, 0.4), p = Math.max(0, Math.sin(t * 5)) * 8;
    out += g(arrowR(84, BC.fwd, 18), { x: bx + 70 + p, y: by - 10, o: fO }) + g(ctext(bx + 120, by - 78, 'まえへ', { size: 46, w: 900, fill: BC.fwd }), { o: fO });
    out += g(arrowR(74, BC.back, 18), { x: wx + 136 - p, y: wy, r: 180, o: wO }) + g(ctext(wx + 150, wy + 62, 'うしろへ', { size: 42, w: 900, fill: BC.back }), { o: wO });
    out += topNote('おもりと ふうせんは はんたいの むき', t, cue(2) + 0.4, 1e9, C.ochre, 1000);
    out += `<g transform="translate(3400 0) scale(-1 1)">${kidShow('K', t, 1700, 850, { s: 0.9, start: cue(3) - 1.2, n: 0, bubble: false })}</g>`;
    out += talkBubble('K', 1600, 500, 1590, 632);
    return out;
  },
});

// 5. 空気も後ろに寄る
SCENES.push({
  id: 'air',
  draw(t) {
    const P = { cx: 900, fy: 640, s: 1 }, ts = cue(2) + 0.3, x = Math.max(0, t - ts), k = lean(t, ts), kx = 0.95 * eo(prog(t, ts, 1.6));
    const aO = prog(t, cue(0) + 0.7, 0.7);
    let out = drive(t, { ...P, off: 40 * x * x, th: 24 * k, ph: 20 * k + Math.sin(t * 1.4) * 2, kx, air: aO, tint: 0.55 + 0.45 * prog(t, cue(3), 0.6) }) + topBadge();
    out += tag(P.cx + 60, P.fy - 440 + 20, 'くるまの なかの くうき', P.cx + 130, P.fy - 300, win(t, cue(0) + 1.4, cue(1) - 0.1, 0.3), { col: BC.air, size: 44 });
    out += topNote('くうきにも おもさが ある', t, cue(1) + 0.3, cue(2) - 0.2, BC.air);
    const cO = prog(t, cue(2) + 0.55 * (cueE(2) - cue(2)), 0.4);
    if (cO > 0) out += g(`<ellipse cx="${P.cx - 420}" cy="${P.fy - 186}" rx="132" ry="176" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-dasharray="22 16"/>`, { o: cO * (1 - 0.6 * prog(t, cue(3) + 0.4, 0.4)) });
    out += topNote('うしろが こみあう', t, cue(2) + 0.55 * (cueE(2) - cue(2)), cue(3) - 0.1, C.blueUi, 620);
    const fO = prog(t, cue(3) + 0.8, 0.4), p = Math.max(0, Math.sin(t * 5)) * 12;
    if (fO > 0) [-290, -180, -70].forEach((dy, i) => { out += g(arrowR(90, C.blueUi, 16), { x: P.cx - 500 + p + (i === 1 ? 20 : 0), y: P.fy + dy - 15, o: fO }); });
    out += topNote('こみあった ところは おす ちからが つよい', t, cue(3) + 0.3, 1e9, C.blueUi);
    return out;
  },
});

// 6. 後ろからおされて、前へ（風船のまわりを大きく）
SCENES.push({
  id: 'push',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${BC.cabin}"/><linearGradient id="pushg" x1="0" x2="1"><stop offset="0" stop-color="${BC.air}" stop-opacity="0.5"/><stop offset="0.9" stop-color="${BC.air}" stop-opacity="0.04"/></linearGradient><rect width="1920" height="1080" fill="url(#pushg)"/>`;
    for (let i = 0; i < 170; i++) {
      const u = Math.pow(rnd(i, 21), 2.1), v = rnd(i, 22);
      out += `<circle cx="${F1(u * 1920 + Math.sin(t * 1.7 + i) * 7)}" cy="${F1(120 + v * 740 + Math.cos(t * 1.3 + i * 2) * 7)}" r="11" fill="${BC.air}" opacity="0.5"/>`;
    }
    out += topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    const mv = eio(prog(t, cue(1) + 0.6 * d1, 1.8)), bx = 900 + 190 * mv + Math.sin(t * 2) * 4, by = 400, KX = 700, KY = 1010;
    const ang = Math.atan2(bx - KX, KY - (by + 190)) / RAD;
    out += `<line x1="${KX}" y1="${KY}" x2="${F1(bx)}" y2="${by + 186}" stroke="#5a5a5a" stroke-width="7"/>`;
    out += g(balloonShape(150, 182), { x: bx, y: by, r: ang * 0.5 });
    const lO = prog(t, cue(0) + 0.3 * d0, 0.4), rO = prog(t, cue(0) + 0.55 * d0, 0.4), sO = prog(t, cue(0) + 0.82 * d0, 0.4), p = Math.max(0, Math.sin(t * 5)) * 14;
    out += g(arrowR(250, C.blueUi, 44), { x: bx - 500 + p, y: by, o: lO }) + g(ctext(bx - 400, by - 120, 'うしろから おす ちから', { size: 46, w: 900, fill: C.blueUi }), { o: lO });
    out += g(arrowR(100, C.blueUi, 22), { x: bx + 330 - p * 0.4, y: by, r: 180, o: rO }) + g(ctext(bx + 420, by - 120, 'まえから おす ちから', { size: 46, w: 900, fill: C.blueUi }), { o: rO });
    out += pop(badge('つよい', { fill: C.blueUi, size: 54 }), t, cue(0) + 0.82 * d0, bx - 330, by + 150) + (sO > 0 ? pop(badge('よわい', { fill: C.muted, size: 44 }), t, cue(0) + 0.82 * d0 + 0.3, bx + 420, by + 120) : '');
    out += topNote('ふうせんの まわりを おおきく みると', t, 0.4, cue(0) + 0.3 * d0 + 2.0, C.muted);
    out += g(ctext(150, 200, '← うしろ', { size: 44, w: 900, fill: C.muted }) + ctext(1770, 200, 'まえ →', { size: 44, w: 900, fill: C.muted }), { o: prog(t, 0.5, 0.4) });
    out += pop(badge('ふうせんは くうきより ずっと かるい', { fill: BC.balloonDk, size: 46 }), t, cue(1) + 0.3, 1350, 770);
    out += kidShow('B', t, 120, 850, { s: 0.55, start: cue(2) - 1.2, n: 0, side: 'right' });
    return out;
  },
});

// 7. ふだん浮かぶのと、同じしくみ
SCENES.push({
  id: 'same',
  draw(t) {
    const P = { cx: 900, fy: 640, s: 1 }, ts = cue(3) + 0.4, x = Math.max(0, t - ts), k = lean(t, ts), d3 = cueE(3) - cue(3);
    const ky = eo(prog(t, cue(1) + 0.3, 1.6)), kx = 0.85 * eo(prog(t, ts + 0.3, 1.8)), aO = prog(t, cue(1) - 0.2, 0.6), uO = prog(t, cue(2) + 0.2, 0.4);
    let out = drive(t, { ...P, off: 40 * x * x, th: 24 * k, ph: 20 * k + Math.sin(t * 1.4) * 2, kx, ky, air: aO, up: uO * (0.7 + 0.3 * Math.sin(t * 5)) }) + topBadge();
    out += topNote('ふだん ふうせんが うかぶのも おなじ しくみ', t, cue(0) + 0.4, cue(1) - 0.2, C.ochre);
    out += topNote('くうきは したの ほうが こみあう', t, cue(1) + 0.6, cue(2) - 0.2, C.blueUi);
    out += topNote('したから おす ちからで、うえへ', t, cue(2) + 0.3, cue(3) - 0.2, C.blueUi);
    const sO = win(t, cue(1) + 1.6, cue(3) - 0.2, 0.4);
    if (sO > 0) out += g(`<rect x="${P.cx - 548}" y="${P.fy - 112}" width="948" height="104" rx="30" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-dasharray="22 16"/>`, { o: sO * 0.9 });
    out += topNote('こみあう ところが うしろにも ずれる', t, cue(3) + 0.25 * d3, cue(3) + 0.62 * d3, C.blueUi);
    out += topNote('おされる むきが まえに かたむく', t, cue(3) + 0.64 * d3, 1e9, BC.fwd);
    return out;
  },
});

// 8. ブレーキでは、逆になる
SCENES.push({
  id: 'brake',
  draw(t) {
    const P = { cx: 900, fy: 640, s: 1 }, V0 = 620, tb = cue(1) + 0.2, Db = cueE(2) + 0.5 - tb, pb = prog(t, tb, Db);
    const off = V0 * Math.min(t, tb) + V0 * Db * (pb - pb * pb / 2), rel = 1 - eio(prog(t, tb + Db, 1.0)), k = lean(t, tb) * rel;
    const th = -24 * k, ph = -20 * k + Math.sin(t * 1.4) * 2, kx = -0.95 * eo(prog(t, tb, 1.6)) * rel;
    let out = drive(t, { ...P, off, th, ph, kx, air: 1, brake: pb > 0 && pb < 1 ? 1 : 0 }) + topBadge();
    const [bx, by] = balloonAt(P, ph), [wx, wy] = weightAt(P, th), p = Math.max(0, Math.sin(t * 5)) * 8;
    out += topNote('ブレーキを かけると？', t, cue(0) + 0.4, cue(1) - 0.1, C.redUi);
    out += topNote('こんどは くうきが まえに よる', t, cue(1) + 0.5, 1e9, C.blueUi);
    const bO = prog(t, cue(1) + 0.55 * (cueE(1) - cue(1)), 0.4) * rel, wO = prog(t, cue(2) + 0.4, 0.4) * rel;
    out += g(arrowR(74, BC.back, 18), { x: bx - 70 - p, y: by - 10, r: 180, o: bO }) + g(ctext(bx + 50, by - 112, 'うしろへ', { size: 44, w: 900, fill: BC.back }), { o: bO });
    out += g(arrowR(74, BC.fwd, 18), { x: wx - 134 + p, y: wy, o: wO }) + g(ctext(wx - 120, wy + 62, 'まえへ', { size: 44, w: 900, fill: BC.fwd }), { o: wO });
    return out;
  },
});

// 9. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -330, L1 = 'まえへ うごく';
      let a = pop(card(860, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: 64, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const fo = prog(t, 1.8, 0.5);
      if (fo > 0) {
        const x = Math.max(0, t - 2.4), k = lean(t, 2.4);
        let dash = ''; for (let i = 0; i < 8; i++) dash += `<rect x="${F1(700 - ((i * 200 + 60 * x * x) % 1600))}" y="128" width="90" height="10" rx="5" fill="#fff" opacity="0.8"/>`;
        a += g(`<clipPath id="lkc"><rect x="-640" y="-165" width="1280" height="330" rx="40"/></clipPath><g clip-path="url(#lkc)"><rect x="-640" y="-165" width="1280" height="330" fill="${BC.sky}"/><rect x="-640" y="85" width="1280" height="80" fill="${BC.road}"/>${dash}` +
          g(carAll(t, { off: 60 * x * x / 0.42, th: 24 * k, ph: 20 * k }), { x: -20, y: 58, s: 0.42 }) + `</g>`, { x: 960, y: 610, o: fo });
      }
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const d3 = cueE(3) - cue(3);
      const items = [
        [dot(C.blueUi), 'はしりだす ときと ブレーキの とき、どっちに かたむく？', C.ink, cue(1)],
        [dot(C.accent), 'そとの けしきでは なく、てんじょうや ざせきを めじるしに', C.ink, cue(2)],
        [warn, 'うんてんする ひとの じゃまを しない', C.red, cue(3)],
        [warn, 'ひもは みじかく。すわって いる ひとが もつ', C.red, cue(3) + 0.5 * d3],
        [dot(C.ochre), 'みずの びんの あわは、どっちへ うごく？', C.ink, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520, cd = (f = '#fff') => card(W, H, { fill: f }), clip = (s, id) => `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
      const ground = `<rect x="-280" y="150" width="560" height="120" fill="${BC.road}"/>`;
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) { // 走りだす／ブレーキ を交互に
        const T = 3.2, ph0 = ((t - cue(1)) % (T * 2) + T * 2) % (T * 2), go = ph0 < T, tt = go ? ph0 : ph0 - T, k = lean(tt, 0.3) * (1 - eio(clamp((tt - T + 0.7) / 0.6))) * (go ? 1 : -1);
        b += g(cd(BC.sky) + clip(ground + g(carAll(t, { th: 24 * k, ph: 20 * k, brake: go ? 0 : 1 }), { x: -14, y: 84, s: 0.38 }), 'lk1') +
          ctext(0, -195, go ? 'はしりだす' : 'ブレーキ', { size: 50, w: 900, fill: go ? BC.fwd : C.redUi }) + g(text(0, 0, '？', { size: 90, w: 900, fill: C.ochre }), { x: 180, y: -90 + Math.sin(t * 3) * 5 }), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { // 目じるし：天井と座席
        const pu = 4 * Math.sin(t * 4);
        b += g(cd(BC.sky) + clip(ground + g(carAll(t, { ph: 12 + Math.sin(t * 1.4) * 3 }), { x: -14, y: 84, s: 0.38 }), 'lk2') +
          `<ellipse cx="-30" cy="-56" rx="${F1(150 + pu)}" ry="20" fill="none" stroke="${C.red}" stroke-width="7"/><ellipse cx="80" cy="30" rx="${F1(40 + pu)}" ry="62" fill="none" stroke="${C.red}" stroke-width="7"/>` +
          ctext(0, -195, 'くるまの なかを めじるしに', { size: 38, w: 900, fill: C.red }) + ctext(-60, -112, 'てんじょう', { size: 34, w: 900, fill: C.red }) + ctext(205, -42, 'ざせき', { size: 34, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { // ひもは短く、座っている人がもつ
        const s3 = seatG() + passenger(0, true) + `<line x1="384" y1="-120" x2="${F1(398 + Math.sin(t * 2) * 3)}" y2="-170" stroke="#5a5a5a" stroke-width="4"/><g transform="translate(${F1(400 + Math.sin(t * 2) * 4)} -232)">${balloonShape(50, 60)}</g>`;
        b += g(cd('#eef6fa') + clip(`<rect x="-280" y="190" width="560" height="80" fill="${BC.seatDk}" opacity="0.5"/>` + g(s3, { x: -400, y: 190, s: 1.2 }), 'lk3') + ctext(0, -205, 'ひもは みじかく', { size: 46, w: 900, fill: C.red }), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) { // 水のびんの あわ
        const pm = Math.max(0, Math.sin(t * 4)) * 14;
        let s4 = `<rect x="-200" y="-60" width="350" height="140" rx="34" fill="#dff1f8" stroke="${C.blueUi}" stroke-width="7"/><rect x="-193" y="-53" width="336" height="126" rx="28" fill="#8ccbee" opacity="0.75"/>` +
          `<rect x="150" y="-22" width="52" height="64" fill="#dff1f8" stroke="${C.blueUi}" stroke-width="7"/><rect x="198" y="-30" width="34" height="80" rx="8" fill="${C.redUi}"/>` +
          `<ellipse cx="-24" cy="-34" rx="36" ry="15" fill="#fff"/>`;
        s4 += g(arrowR(150, BC.fwd, 20), { x: -90 + pm, y: 128 }) + ctext(0, 212, 'てで まえへ うごかす', { size: 38, w: 900, fill: BC.fwd });
        s4 += ctext(-24, -110, 'あわ', { size: 40, w: 900, fill: C.blueUi }) + g(text(0, 0, '？', { size: 80, w: 900, fill: C.ochre }), { x: 80, y: -120 + Math.sin(t * 3) * 5 });
        b += g(cd() + s4 + ctext(0, -205, 'みずを いれた びん', { size: 42, w: 900, fill: C.ink }), { x: PX, y: PY, o: p4 }); }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「ふうせん」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
