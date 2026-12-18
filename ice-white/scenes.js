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
const TOPIC = 'しろい こおり';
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
// みのまわり図鑑 動画「おうちの こおりは、どうして まんなかが しろいの？」
// 出どころ：everyday-trivia trivia/ice-white.md（メモ：ideas/notes/ice-white.md）
// 色の約束：みず＝あお、こおり＝うすい みずいろ、くうきの あわ＝しろい まる、ミネラル＝オレンジの つぶ、ひかり＝きいろ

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
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const f1 = v => (Math.round(v * 10) / 10).toString();
const pol = (cx, cy, r, a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
const wrapX = (x, W) => ((x % W) + W) % W;
// 行の中の とちゅう（f = 0〜1）の秒
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });

function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
// とけいまわり（dir=1）／はんとけいまわり（dir=-1）の まるい やじるし。a0 から a1 へ（ど）
function arcArrow(cx, cy, r, a0, a1, col, w = 12, dir = 1) {
  const h = w * 2.6, back2 = deg(h * 0.7 / r) * dir;
  const s = pol(cx, cy, r, a0), e = pol(cx, cy, r, a1), e2 = pol(cx, cy, r, a1 - back2);
  const large = Math.abs(a1 - back2 - a0) > 180 ? 1 : 0, ta = rad(a1 + 90 * dir - 8 * dir);
  return `<path d="M${f1(s[0])} ${f1(s[1])}A${r} ${r} 0 ${large} ${dir > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(e[0])} ${f1(e[1])} L ${f1(e[0] - Math.cos(ta - 0.5) * h)} ${f1(e[1] - Math.sin(ta - 0.5) * h)} L ${f1(e[0] - Math.cos(ta + 0.5) * h)} ${f1(e[1] - Math.sin(ta + 0.5) * h)} Z" fill="${col}"/>`;
}


// ---------- こおりの道具 ----------
const ICE = {
  water: '#9fd3ee', waterD: '#5fa9d6', ice: '#d6ecf7', iceD: '#b9dcec', edge: '#8fc3dc', edgeD: '#5b9bc4',
  air: '#ffffff', airLn: '#5b9bc4', min: '#e09d62', minD: '#b06f37', tray: '#8fb7a4', trayD: '#5f8f78',
  cold: '#4a90c2', freezer: '#e3f0f8', metal: '#b9bcc0', metalD: '#7d8287', brine: '#3b7ea1', brineD: '#2c627f',
  light: '#f6b500', murk: '#fdf6dd', table: '#e7cfa5', tableD: '#cfae78', wall: '#fdf3d8', hose: '#c9634e', hoseD: '#9c4636',
};
// しかくい こおり（まんなかが 0,0）。cloud：まんなかの しろい にごり 0〜1
function iceCube(sz, { cloud = 1, seed = 1 } = {}) {
  const h = sz / 2, r = sz * 0.14;
  let o = `<rect x="${f1(-h)}" y="${f1(-h)}" width="${f1(sz)}" height="${f1(sz)}" rx="${f1(r)}" fill="${ICE.ice}" stroke="${ICE.edge}" stroke-width="${f1(sz * 0.035)}"/>`;
  o += `<rect x="${f1(-h + sz * 0.075)}" y="${f1(-h + sz * 0.075)}" width="${f1(sz * 0.85)}" height="${f1(sz * 0.85)}" rx="${f1(r * 0.75)}" fill="none" stroke="#fff" stroke-width="${f1(sz * 0.022)}" opacity="0.85"/>`;
  if (cloud > 0) {
    o += `<ellipse rx="${f1(sz * 0.25)}" ry="${f1(sz * 0.21)}" fill="#fff" opacity="${f1(0.55 * cloud)}"/><ellipse rx="${f1(sz * 0.19)}" ry="${f1(sz * 0.16)}" fill="#fff" opacity="${f1(0.9 * cloud)}"/>`;
    for (let i = 0; i < 12; i++) { const a = i * 30 + rnd(i, seed) * 22, r1 = sz * (0.1 + rnd(i, seed + 3) * 0.06), r2 = sz * (0.24 + rnd(i, seed + 5) * 0.08), p = pol(0, 0, r1, a), q = pol(0, 0, r2, a); o += `<line x1="${f1(p[0])}" y1="${f1(p[1] * 0.85)}" x2="${f1(q[0])}" y2="${f1(q[1] * 0.85)}" stroke="#fff" stroke-width="${f1(sz * 0.014)}" stroke-linecap="round" opacity="${f1(0.9 * cloud)}"/>`; }
    for (let i = 0; i < 12; i++) { const p = pol(0, 0, sz * (0.03 + rnd(i, seed + 7) * 0.17), rnd(i, seed + 9) * 360); o += `<circle cx="${f1(p[0])}" cy="${f1(p[1] * 0.85)}" r="${f1(sz * (0.012 + rnd(i, seed + 11) * 0.012))}" fill="#fff" stroke="${ICE.edge}" stroke-width="${f1(sz * 0.006)}" opacity="${f1(cloud)}"/>`; }
  }
  o += `<path d="M ${f1(-h + sz * 0.15)} ${f1(-h + sz * 0.33)} L ${f1(-h + sz * 0.33)} ${f1(-h + sz * 0.15)}" stroke="#fff" stroke-width="${f1(sz * 0.045)}" stroke-linecap="round" opacity="0.95"/>`;
  return o;
}
const sparkle = (x, y, s = 1, col = '#fff', o = 1) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})" d="M0 -26 Q 3 -3 26 0 Q 3 3 0 26 Q -3 3 -26 0 Q -3 -3 0 -26 Z" fill="${col}" stroke="${ICE.edge}" stroke-width="2" opacity="${f1(o)}"/>`;
const snowflake = (x, y, s = 1, col = ICE.cold, o = 1) => { let d = ''; for (let i = 0; i < 3; i++) { const p = pol(0, 0, 16, i * 60), q = pol(0, 0, 16, i * 60 + 180); d += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; } return `<path transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})" d="${d}" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity="${f1(o)}"/>`; };
// つめたい くうきの やじるし（ゆらゆら）
function coldArrow(x1, y1, x2, y2, t, ph = 0) {
  const k = ((t * 0.7 + ph) % 1), dx = x2 - x1, dy = y2 - y1, mx = x1 + dx * (0.15 + 0.2 * k), my = y1 + dy * (0.15 + 0.2 * k);
  return g(arrow2(x1 + dx * 0.2 * k, y1 + dy * 0.2 * k, x2 - dx * 0.1 * (1 - k), y2 - dy * 0.1 * (1 - k), ICE.cold, 12), { o: 0.55 + 0.45 * Math.sin(k * Math.PI) }) + snowflake(x1 - dx * 0.18, y1 - dy * 0.18, 1.1, ICE.cold, 0.9);
}
const bubbleDot = (x, y, r, o = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${ICE.air}" stroke="${ICE.airLn}" stroke-width="${f1(Math.max(2, r * 0.22))}" opacity="${f1(o)}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.22)}" fill="${ICE.airLn}" opacity="${f1(0.35 * o)}"/>`;
const minDot = (x, y, r, o = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${ICE.min}" stroke="${ICE.minD}" stroke-width="2" opacity="${f1(o)}"/>`;
// れいとうざらの 1ます（よこから きった ところ）。cx, cy：まんなか。W, H：なかの おおきさ。p：こおった わりあい 0〜1（そとがわから）
function trayCell(cx, cy, W, H, p, { cloud = 0, parts = 0, t = 0 } = {}) {
  const x0 = cx - W / 2, y0 = cy - H / 2, wall = 26;
  let o = `<path d="M${x0 - wall / 2} ${y0 - 20}V${y0 + H + wall / 2}H${x0 + W + wall / 2}V${y0 - 20}" fill="none" stroke="${ICE.tray}" stroke-width="${wall}" stroke-linejoin="round" stroke-linecap="round"/>`;
  o += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" rx="14" fill="${ICE.ice}"/>`;
  const q = clamp(p), ww = W * (1 - q), hh = H * (1 - q);
  if (q < 0.995) o += `<rect x="${f1(cx - ww / 2)}" y="${f1(cy - hh / 2)}" width="${f1(ww)}" height="${f1(hh)}" rx="${f1(14 + 30 * q)}" fill="${ICE.water}"/>`;
  // こおりの ふち（しろい すじ）
  if (q > 0.01 && q < 0.995) o += `<rect x="${f1(cx - ww / 2)}" y="${f1(cy - hh / 2)}" width="${f1(ww)}" height="${f1(hh)}" rx="${f1(14 + 30 * q)}" fill="none" stroke="#fff" stroke-width="6" opacity="0.9"/>`;
  if (parts > 0) {
    // みずに とけて いる くうき（しろ）と ミネラル（オレンジ）。こおりに おされて まんなかへ
    const k = Math.max(0.16, 1 - q);
    for (let i = 0; i < 22; i++) {
      const bx = (rnd(i, 21) - 0.5) * (W - 60), by = (rnd(i, 22) - 0.5) * (H - 60), jig = (1 - q) * 5;
      const x = cx + bx * k + Math.sin(t * 2.3 + i) * jig, y = cy + by * k + Math.cos(t * 1.9 + i * 1.7) * jig;
      o += i % 3 === 2 ? minDot(x, y, 7, parts) : bubbleDot(x, y, 9, parts);
    }
  }
  if (cloud > 0) o += `<ellipse cx="${cx}" cy="${cy}" rx="${f1(W * 0.2)}" ry="${f1(H * 0.18)}" fill="#fff" opacity="${f1(0.75 * cloud)}"/>`;
  o += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" rx="14" fill="none" stroke="${ICE.edge}" stroke-width="5"/>`;
  return o;
}
const thermo = (x, y, str, o = 1, col = ICE.cold) => {
  if (o <= 0) return '';
  const w = tw(str, 40, 900) + 120;
  return g(`<rect x="${-w / 2}" y="-38" width="${w}" height="76" rx="38" fill="#fff" stroke="${col}" stroke-width="4"/>` +
    `<rect x="${-w / 2 + 30}" y="-24" width="12" height="36" rx="6" fill="#fff" stroke="${col}" stroke-width="4"/><circle cx="${-w / 2 + 36}" cy="16" r="12" fill="${col}"/><rect x="${-w / 2 + 33}" y="-2" width="6" height="16" fill="${col}"/>` +
    text(-w / 2 + 68, 2, str, { size: 40, w: 900, fill: col, anchor: 'start' }), { x, y, o });
};

const OPTS = [['①', 'ぎゅうにゅうが まざって いる'], ['②', 'ちいさな あわや つぶが とじこめられて いる'], ['③', 'れいとうこの しもが はいりこんだ']];

// 1. つかみ：おさらに のせた こおり。まわりは すきとおって、まんなかだけ しろい
const kitchenBg = () => `<rect width="1920" height="1080" fill="${ICE.wall}"/><rect x="0" y="640" width="1920" height="440" fill="${ICE.table}"/><rect x="0" y="640" width="1920" height="10" fill="${ICE.tableD}"/>`;
const plate = (x, y, rx = 360, ry = 92) => `<ellipse cx="${x}" cy="${y + 14}" rx="${rx}" ry="${ry}" fill="#3d311f" opacity="0.12"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="#d9d2c0" stroke-width="5"/><ellipse cx="${x}" cy="${y - 4}" rx="${rx * 0.72}" ry="${ry * 0.66}" fill="#f6f3ea"/>`;
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    let out = kitchenBg() + plate(1060, 716);
    const drop = (st, x, y, sz, r, seed) => { const e = prog(t, st, 0.5), b = e < 0.7 ? Math.pow(e / 0.7, 2) : 1 - Math.sin((e - 0.7) / 0.3 * Math.PI) * 0.1; return e <= 0 ? '' : g(iceCube(sz, { seed }), { x, y: y - (1 - b) * 520, r, o: Math.min(1, e * 4) }); };
    out += drop(c0 + 0.5, 880, 640, 150, -9, 2) + drop(c0 + 1.1, 1240, 648, 150, 11, 5) + drop(c0 + 0.8, 1060, 610, 196, 2, 1);
    out += kidShow('B', t, 430, 850, { s: 0.5, start: 0.4, n: 1, bubble: false, look: [7, -3] });
    out += kidShow('S', t, 250, 850, { s: 0.5, start: 0.2, n: 0, look: [7, -3], side: 'right', size: 42 });
    // おおきく して みる
    const zk = prog(t, c2 + 0.2, 0.5);
    if (zk > 0) {
      const LXc = 1490, LYc = 350, R = 232;
      let z = `<line x1="1110" y1="560" x2="${LXc - 150}" y2="${LYc + 170}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.75"/>`;
      z += `<circle cx="${LXc}" cy="${LYc}" r="${R + 10}" fill="#fff" filter="url(#shadow)"/><circle cx="${LXc}" cy="${LYc}" r="${R}" fill="#f3ead6"/>` + g(iceCube(300, { seed: 1 }), { x: LXc, y: LYc }) + `<circle cx="${LXc}" cy="${LYc}" r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>`;
      z += tag(LXc + 122, LYc - 118, 1030, 150, 'まわりは すきとおって いる', prog(t, cueF(2, 0.12), 0.3), { col: ICE.edgeD, size: 42 });
      z += tag(LXc - 20, LYc + 20, 960, 330, 'まんなかだけ しろい', prog(t, cueF(2, 0.55), 0.3), { col: C.ink, size: 44 });
      out += g(z, { o: zk });
    }
    out += pop(bigQ(170), t, c3 + 0.9, 700, 480);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 210);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">おうちの <tspan fill="${ICE.edgeD}">こおり</tspan>は、どうして</text>`, { x: 960, y: 370, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">まんなかが しろいの？</text>`, { x: 960, y: 520, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(iceCube(250, { seed: 1 }), t, tt0 + 1.6, 960, 800) + sparkle(1130, 690, 1.1, '#fff', win(t, tt0 + 2.0, tt0 + 9, 0.3) * (0.6 + 0.4 * Math.sin(t * 5))) + sparkle(800, 880, 0.8, '#fff', win(t, tt0 + 2.3, tt0 + 9, 0.3) * (0.6 + 0.4 * Math.sin(t * 5 + 2)));
    }
    return out;
  },
});

// 2. 予想（正解は 2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'こおりの しろい ところは、なに？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(iceCube(190, { seed: 1 }) + text(120, -150, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1660, 400);
    out += kidShow('B', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. れいとうこの なか：そとがわから こおる
SCENES.push({
  id: 'outside',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const CX = 720, CY = 520, W = 460, H = 400;
    let out = `<rect width="1920" height="1080" fill="${ICE.freezer}"/><rect x="0" y="760" width="1920" height="320" fill="#d3e4ef"/><rect x="0" y="760" width="1920" height="8" fill="#bcd3e2"/>`;
    for (let i = 0; i < 14; i++) out += snowflake(80 + rnd(i, 1) * 1760, 130 + rnd(i, 2) * 560 + Math.sin(t * 0.8 + i) * 10, 0.6 + rnd(i, 3) * 0.5, '#bcd7e8', 0.8);
    const p = 0.84 * eio(prog(t, c1 + 0.5, Math.max(4, cueE(2) - c1 - 1.0)));
    out += trayCell(CX, CY, W, H, p);
    out += pop(badge('れいとうこの なか', { fill: C.blueUi, size: 44, pad: 40 }), t, 0.3, CX, 170);
    // つめたい くうき
    const ak = prog(t, c0 + 0.6, 0.4);
    out += g(coldArrow(CX - 110, 232, CX - 110, 300, t, 0) + coldArrow(CX + 110, 232, CX + 110, 300, t, 0.5) + coldArrow(CX - W / 2 - 150, CY - 40, CX - W / 2 - 40, CY - 40, t, 0.3) + coldArrow(CX + W / 2 + 150, CY + 40, CX + W / 2 + 40, CY + 40, t, 0.8), { o: ak });
    out += tag(CX + 110, 262, 1500, 262, 'つめたい くうき', prog(t, cueF(0, 0.35), 0.3), { col: ICE.cold, size: 46 });
    out += thermo(1500, 380, 'やく マイナス20ど', prog(t, cueF(0, 0.7), 0.3));
    // そとがわから こおる
    const ik = prog(t, c1 + 0.8, 0.3);
    out += tag(CX + W / 2 - 22, CY - 60, 1500, 530, 'そとがわから こおる', prog(t, cueF(1, 0.45), 0.3), { col: ICE.edgeD, size: 44 });
    if (ik > 0) { const d = 34 + Math.sin(t * 4) * 8; out += g(arrow2(CX - W / 2 + 10, CY, CX - W / 2 + 10 + d * 2, CY, '#fff', 12) + arrow2(CX + W / 2 - 10, CY, CX + W / 2 - 10 - d * 2, CY, '#fff', 12) + arrow2(CX, CY - H / 2 + 10, CX, CY - H / 2 + 10 + d * 1.7, '#fff', 12) + arrow2(CX, CY + H / 2 - 10, CX, CY + H / 2 - 10 - d * 1.7, '#fff', 12), { o: ik * (1 - prog(t, c2 - 0.2, 0.4)) }); }
    out += tag(CX + 6, CY + 4, 1500, 690, 'まんなかは さいごまで みず', prog(t, c2 + 0.4, 0.3), { col: ICE.waterD, size: 40 });
    return out + topBadge();
  },
});

// 4. こおりに なれるのは みずの つぶだけ。くうきや ミネラルは、まんなかへ おいだされる
const PW = { x0: 450, x1: 1410, y0: 210, y1: 700 };
SCENES.push({
  id: 'push',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const { x0, x1, y0, y1 } = PW, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2, H = y1 - y0;
    let out = paperBg();
    const F = 330 * (0.28 * eio(prog(t, c1 + 0.3, 2.2)) + 0.72 * eio(prog(t, c2 + 0.2, Math.max(4, cueE(3) - c2 - 0.6))));   // かたがわの こおりの あつさ
    let w = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${H}" fill="${ICE.water}"/>`;
    w += `<rect x="${x0}" y="${y0}" width="${f1(F)}" height="${H}" fill="${ICE.ice}"/><rect x="${f1(x1 - F)}" y="${y0}" width="${f1(F)}" height="${H}" fill="${ICE.ice}"/>`;
    // みずの つぶ（こおりの なかは きちんと ならぶ、みずの なかは ゆらゆら）
    for (let j = 0; j < 13; j++) for (let i = 0; i < 25; i++) {
      const gx = x0 + 22 + i * 38.5 + (j % 2) * 19, gy = y0 + 22 + j * 38, inIce = gx < x0 + F - 6 || gx > x1 - F + 6;
      if (inIce) w += `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="7" fill="#fff" stroke="${ICE.edge}" stroke-width="2.5"/>`;
      else w += `<circle cx="${f1(gx + Math.sin(t * 3 + i * 1.3 + j) * 8)}" cy="${f1(gy + Math.cos(t * 2.6 + i + j * 1.7) * 8)}" r="6.5" fill="${ICE.waterD}" opacity="0.75"/>`;
    }
    if (F > 2) w += `<rect x="${f1(x0 + F - 5)}" y="${y0}" width="10" height="${H}" fill="#fff"/><rect x="${f1(x1 - F - 5)}" y="${y0}" width="10" height="${H}" fill="#fff"/>`;
    // くうき と ミネラル（まんなかへ よせられる）
    const k = (hw - F - 26) / (hw - 26), pk = prog(t, c0 + 0.3, 0.4);
    for (let i = 0; i < 30; i++) {
      const bx = (rnd(i, 31) - 0.5) * 2 * (hw - 40), by = (rnd(i, 32) - 0.5) * (H - 70);
      const x = cx + bx * k + Math.sin(t * 2.1 + i * 2.3) * 7, y = cy + by + Math.cos(t * 1.7 + i * 1.3) * 9;
      w += i % 5 < 2 ? minDot(x, y, 11, pk) : bubbleDot(x, y, 15, pk);
    }
    out += `<clipPath id="pwc"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${H}" rx="26"/></clipPath><rect x="${x0 - 8}" y="${y0 - 8}" width="${x1 - x0 + 16}" height="${H + 16}" rx="32" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#pwc)">${w}</g><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${H}" rx="26" fill="none" stroke="${C.blueUi}" stroke-width="10"/>`;
    // おす やじるし
    const ak = win(t, c2 + 0.5, c3 + 0.3, 0.3);
    if (ak > 0 && F > 20) { const d = Math.sin(t * 5) * 8; [0.25, 0.5, 0.75].forEach(f => { const y = y0 + H * f; out += g(arrow2(x0 + F - 70 + d, y, x0 + F + 20 + d, y, C.redUi, 13) + arrow2(x1 - F + 70 - d, y, x1 - F - 20 - d, y, C.redUi, 13), { o: ak }); }); }
    // なまえ
    const ik = prog(t, c1 + 1.2, 0.3);
    out += lab(x0 + 110, y0 - 56, 'こおり', ik, { col: ICE.edgeD, size: 42 }) + lab(x1 - 110, y0 - 56, 'こおり', ik, { col: ICE.edgeD, size: 42 }) + lab(cx, y0 - 56, 'みず', prog(t, c0 + 0.2, 0.3), { col: ICE.waterD, size: 42 });
    const LGX = 1670;
    out += pop(card(420, 330) + g(bubbleDot(0, 0, 20), { x: -140, y: -80 }) + text(-96, -78, 'くうき', { size: 46, w: 900, anchor: 'start' }) + g(minDot(0, 0, 15), { x: -140, y: 14 }) + text(-96, 16, 'ミネラル', { size: 46, w: 900, anchor: 'start' }) +
      `<circle cx="-140" cy="104" r="9" fill="${ICE.waterD}"/>` + text(-96, 106, 'みずの つぶ', { size: 40, w: 900, anchor: 'start', fill: ICE.waterD }), t, cueF(0, 0.2), LGX, 400);
    const b1 = win(t, c1 + 0.3, c2 - 0.1, 0.3), b2 = win(t, c2 + 0.4, c3 - 0.1, 0.3), b3 = prog(t, c3 + 0.3, 0.3);
    out += lab(cx, 778, 'こおりに なれるのは みずの つぶだけ', b1, { col: ICE.edgeD, size: 42 });
    out += lab(cx, 778, 'くうきや ミネラルは おいだされる', b2, { col: C.redUi, size: 42 });
    out += lab(cx, 778, 'まんなかの みずは どんどん こく なる', b3, { col: C.ink, size: 42 });
    out += pop(chameleon(NOW.t, { holdLens: true, eyeL: -20, eyeR: -20, mouth: talking('K') ? 'open' : 'smile' }), t, 0.5, 150, 846, { s: 0.7 });
    out += talkBubble('K', 222, 590, 216, 720, 40);
    return out + topBadge();
  },
});

// 5. さいごに まんなかが こおる → あわや つぶが とじこめられる → ひかりを はねかえす → しろい
SCENES.push({
  id: 'trap',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const CX = 640, CY = 470, S = 520, h = S / 2;
    let out = paperBg();
    const tF = cueF(0, 0.62), fz = eio(prog(t, c0 + 0.5, Math.max(1.5, tF - c0 - 0.5)));      // まんなかが こおる
    const ws = 170 * (1 - fz), done = prog(t, tF, 0.5);
    let cb = `<rect x="${CX - h}" y="${CY - h}" width="${S}" height="${S}" rx="70" fill="${ICE.ice}" stroke="${ICE.edge}" stroke-width="16"/><rect x="${CX - h + 36}" y="${CY - h + 36}" width="${S - 72}" height="${S - 72}" rx="50" fill="none" stroke="#fff" stroke-width="10" opacity="0.85"/>`;
    cb += `<path d="M ${CX - h + 76} ${CY - h + 170} L ${CX - h + 170} ${CY - h + 76}" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity="0.95"/>`;
    if (ws > 1) cb += `<rect x="${f1(CX - ws / 2 - 50)}" y="${f1(CY - ws / 2 - 40)}" width="${f1(ws + 100)}" height="${f1(ws + 80)}" rx="${f1(40 + ws * 0.2)}" fill="${ICE.water}" opacity="${f1(1 - done)}"/>`;
    cb += `<ellipse cx="${CX}" cy="${CY}" rx="150" ry="124" fill="#fff" opacity="${f1(0.5 * done)}"/><ellipse cx="${CX}" cy="${CY}" rx="112" ry="92" fill="#fff" opacity="${f1(0.85 * done)}"/>`;
    for (let i = 0; i < 26; i++) {
      const p = pol(0, 0, 18 + rnd(i, 41) * 92, rnd(i, 42) * 360), jig = (1 - done) * 5;
      const x = CX + p[0] + Math.sin(t * 2.4 + i) * jig, y = CY + p[1] * 0.82 + Math.cos(t * 2 + i * 1.6) * jig;
      cb += i % 4 === 3 ? minDot(x, y, 8) : bubbleDot(x, y, 9 + rnd(i, 43) * 5);
    }
    out += cb;
    out += burst(CX + 250, CY - 300, 'カチン', t, tF, { col: ICE.edgeD, size: 56, end: tF + 1.4 });
    out += tag(CX + 70, CY + 50, 1440, 640, 'あわや つぶが とじこめられる', win(t, cueF(0, 0.7), c1 + 0.2, 0.3), { col: C.ink, size: 40 });
    // ひかり
    const lk = prog(t, c1 + 0.2, 0.4);
    if (lk > 0) {
      let l = sunDisc(150, CY - 60, 44, 0, { glow: 0.8 }) + ctext(150, CY + 30, 'ひかり', { size: 38, w: 900, fill: C.ochre });
      // うえの すきとおった ところ：まっすぐ とおる
      const ra = eo(prog(t, c1 + 0.5, 0.9)), ya = CY - 180;
      l += `<line x1="210" y1="${ya - 20}" x2="${f1(lerp(210, 1010, ra))}" y2="${ya - 20}" stroke="${ICE.light}" stroke-width="12" stroke-linecap="round"/>` + (ra > 0.98 ? arrow2(1000, ya - 20, 1060, ya - 20, ICE.light, 12) : '');
      l += tag(1040, ya - 20, 1470, 230, 'すきとおった ところは まっすぐ', prog(t, c1 + 1.3, 0.3), { col: C.ochre, size: 38 });
      // まんなか：あちこちに はねかえす
      const rb = eo(prog(t, cueF(1, 0.35), 0.7)), sc = eo(prog(t, cueF(1, 0.35) + 0.6, 0.7));
      l += `<line x1="210" y1="${CY + 6}" x2="${f1(lerp(210, CX - 96, rb))}" y2="${CY + 6}" stroke="${ICE.light}" stroke-width="12" stroke-linecap="round"/>`;
      if (sc > 0) [-150, -112, -70, -30, 14, 58, 100, 140, 178].forEach((a, i) => { const pls = 0.85 + 0.15 * Math.sin(t * 6 + i), p0 = pol(CX, CY, 70, a), p1 = pol(CX, CY, 70 + (150 + (i % 3) * 36) * sc * pls, a); l += arrow2(p0[0], p0[1], p1[0], p1[1], ICE.light, 9); });
      l += lab(1470, 400, 'あわや つぶが はねかえす', prog(t, cueF(1, 0.6), 0.3) * (1 - prog(t, c3 - 0.4, 0.3)), { col: C.ochre, size: 40 });
      out += g(l, { o: lk });
    }
    // だから しろく みえる
    const wk = win(t, c2 + 0.1, c3 - 0.3, 0.3);
    out += g(g(eyeIcon(0.62), { x: -210, y: 0 }) + g(badge('しろく みえる', { fill: C.ink, size: 54, pad: 44 }), { x: 60, y: 0 }), { x: 1480, y: 560, o: wk, s: lerp(0.9, 1, eo(wk)) });
    // ゆきと おなじ
    const sk = prog(t, c3 + 0.2, 0.5);
    if (sk > 0) {
      let s = card(760, 470);
      const flake = (x, y, sc2) => { let d = ''; for (let i = 0; i < 6; i++) { const a = i * 60, p1 = pol(0, 0, 40, a), b1 = pol(0, 0, 26, a), b2 = pol(b1[0], b1[1], 14, a + 50), b3 = pol(b1[0], b1[1], 14, a - 50); d += `M0 0L${f1(p1[0])} ${f1(p1[1])}M${f1(b1[0])} ${f1(b1[1])}L${f1(b2[0])} ${f1(b2[1])}M${f1(b1[0])} ${f1(b1[1])}L${f1(b3[0])} ${f1(b3[1])}`; } return `<g transform="translate(${x} ${y}) scale(${sc2})"><circle r="52" fill="#eaf5fb"/><path d="${d}" stroke="${ICE.edgeD}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`; };
      s += flake(-230, -70, 1.25) + ctext(-230, 40, 'ひとつひとつは', { size: 34, w: 900, fill: ICE.edgeD }) + ctext(-230, 86, 'すきとおって いる', { size: 34, w: 900, fill: ICE.edgeD });
      s += g(arrow2(-90, -60, 0, -60, C.muted, 12), { o: prog(t, cueF(3, 0.3), 0.3) });
      const mk = prog(t, cueF(3, 0.35), 0.4);
      s += g(`<rect x="10" y="-150" width="340" height="170" rx="24" fill="#dcecf5"/><path d="M 30 0 Q 60 -110 170 -120 Q 290 -128 330 0 Z" fill="#fff" stroke="${ICE.edge}" stroke-width="5" stroke-linejoin="round"/><path d="M 80 -30 Q 120 -80 170 -86" fill="none" stroke="#dfeef6" stroke-width="8" stroke-linecap="round"/>` + ctext(180, 40, 'たくさん あつまると', { size: 34, w: 900, fill: C.ink }) + ctext(180, 86, 'しろい', { size: 44, w: 900, fill: C.ink }), { o: mk });
      s += g(badge('ゆきと おなじ', { fill: C.blueUi, size: 44, pad: 40 }), { x: 0, y: 176, o: prog(t, cueF(3, 0.62), 0.3) });
      out += g(s, { x: 1460, y: 560, o: sk, s: lerp(0.94, 1, eo(sk)) });
    }
    return out + topBadge();
  },
});

// 6. おみせの すきとおった こおり：そとから すこしずつ・くうきで みずを うごかす・にごりを すいだす・48じかん いじょう
const CAN = { x: 810, w: 300, y0: 150, y1: 740 };
SCENES.push({
  id: 'shop',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c6 = cue(6);
    let out = paperBg();
    const aO = 1 - prog(t, c1 - 0.6, 0.5), bO = prog(t, c1 - 0.4, 0.5);
    if (aO > 0) {
      // おみせの こおり と おうちの こおり
      let a = `<rect x="0" y="700" width="1920" height="380" fill="${ICE.table}"/><rect x="0" y="700" width="1920" height="10" fill="${ICE.tableD}"/>`;
      let bag = `<path d="M -210 -250 Q 0 -290 210 -250 L 230 210 Q 0 240 -230 210 Z" fill="#eef7fb" stroke="${ICE.edge}" stroke-width="8" stroke-linejoin="round"/><rect x="-150" y="-300" width="300" height="60" rx="14" fill="${C.blueUi}"/>` + ctext(0, -268, 'こおり', { size: 40, w: 900, fill: '#fff' });
      [[-110, -120, 120, -8], [50, -150, 130, 10], [-40, 10, 140, 4], [110, 40, 110, -12], [-130, 110, 110, 14], [30, 140, 110, -6]].forEach(([x, y, sz, r], i) => { bag += g(iceCube(sz, { cloud: 0 }), { x, y, r }); });
      a += pop(bag, t, 0.3, 720, 470, { s: 1 }) + sparkle(960, 250, 1.3, '#fff', 0.6 + 0.4 * Math.sin(t * 5)) + sparkle(480, 330, 1, '#fff', 0.6 + 0.4 * Math.sin(t * 5 + 2));
      a += lab(720, 800, 'おみせの こおり', prog(t, 0.6, 0.3), { col: C.blueUi, size: 46 });
      a += pop(iceCube(220, { seed: 1 }), t, cueF(0, 0.3), 1320, 560) + lab(1320, 800, 'おうちの こおり', prog(t, cueF(0, 0.3) + 0.2, 0.3), { col: C.ink, size: 46 });
      a += pop(bigQ(150), t, cueF(0, 0.6), 1020, 520);
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      const { x, w, y0, y1 } = CAN, xi0 = x - w / 2 + 12, xi1 = x + w / 2 - 12, yw = y0 + 60, yb = y1 - 12, iw = xi1 - xi0;
      const tIn = cueF(1, 0.32), tI0 = cueF(1, 0.5), tPump = cueF(3, 0.35), tEnd = cueF(4, 0.72);
      // こおりの あつさ（0〜1）
      const p = t < c3 ? 0.62 * prog(t, tI0, c3 - tI0) : t < c4 ? 0.62 + 0.14 * prog(t, c3, c4 - c3) : 0.76 + 0.24 * eio(prog(t, c4, tEnd - c4));
      const d = p * (iw / 2), dy = p * 150;
      const sink = (1 - eio(prog(t, c1 + 0.1, tIn - c1 - 0.1))) * -150;
      let b = `<rect x="0" y="860" width="1920" height="220" fill="#e6dcc4"/>`;
      // つめたい えきの すいそう
      b += `<rect x="470" y="330" width="680" height="540" rx="18" fill="#dfe6ea" stroke="${ICE.metalD}" stroke-width="12"/><rect x="482" y="392" width="656" height="466" rx="8" fill="${ICE.brine}"/>`;
      for (let i = 0; i < 6; i++) b += `<path d="M ${f1(500 + i * 108 + Math.sin(t * 1.5 + i) * 10)} 420 q 26 -14 52 0" fill="none" stroke="#7fb3cc" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
      // アイスかん
      let can = `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" rx="10" fill="${ICE.metal}" stroke="${ICE.metalD}" stroke-width="8"/>`;
      can += `<rect x="${xi0}" y="${y0 + 12}" width="${iw}" height="${yb - y0 - 12}" fill="#f3f6f8"/><rect x="${xi0}" y="${yw}" width="${iw}" height="${yb - yw}" fill="${ICE.ice}"/>`;
      if (p < 0.995) {
        can += `<rect x="${f1(xi0 + d)}" y="${yw}" width="${f1(iw - 2 * d)}" height="${f1(yb - yw - dy)}" rx="${f1(p * 20)}" fill="${ICE.water}"/>`;
        if (p > 0.01) can += `<path d="M${f1(xi0 + d)} ${yw}V${f1(yb - dy)}H${f1(xi1 - d)}V${yw}" fill="none" stroke="#fff" stroke-width="6" opacity="0.9"/>`;
      }
      // にごり（まんなかに あつまる → ポンプで すいだす）
      const mk = prog(t, tI0 + 1.5, Math.max(2, c3 - tI0 - 1.5)) * (1 - prog(t, tPump, cueE(3) - tPump - 0.3));
      if (mk > 0.01) for (let i = 0; i < 26; i++) {
        const up = prog(t, tPump, cueE(3) - tPump - 0.3), fy = rnd(i, 52), yy = lerp(yw + 30 + fy * (yb - dy - yw - 60), yw - 40, clamp(up * (1.5 - fy * 0.5)));
        const xx = x + (rnd(i, 51) - 0.5) * Math.max(20, (iw - 2 * d) * 0.7) * (1 - up * 0.7) + Math.sin(t * 2 + i) * 4;
        can += i % 4 === 0 ? minDot(xx, yy, 6, mk) : `<circle cx="${f1(xx)}" cy="${f1(yy)}" r="${f1(7 + rnd(i, 53) * 5)}" fill="${ICE.murk}" stroke="#d8c98f" stroke-width="2" opacity="${f1(mk)}"/>`;
      }
      // くうきの パイプ（ぶくぶく）
      const pk = win(t, c2 + 0.1, c3 + 0.4, 0.4);
      if (pk > 0) {
        let a = `<path d="M ${x - 200} ${y0 - 70} H ${x - 30} V ${f1(yb - dy - 50)}" fill="none" stroke="#5a6a73" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>`;
        for (let i = 0; i < 9; i++) { const ph = (t * 0.8 + i / 9) % 1, yy = lerp(yb - dy - 50, yw + 10, ph), xx = x - 30 + Math.sin(ph * 12 + i) * 16 + (i % 2 ? 22 : -8); a += bubbleDot(xx, yy, 6 + (i % 3) * 3, Math.sin(ph * Math.PI)); }
        const cw = Math.max(16, iw / 2 - d - 14);
        a += g(arcArrow(x + 20, (yw + yb - dy) / 2, Math.min(60, cw), 200, 470, '#fff', 8), { o: 0.9 });
        can += g(a, { o: pk });
      }
      // ポンプの ホース
      const hk = win(t, c3 + 0.2, c4 + 0.2, 0.4);
      if (hk > 0) can += g(`<path d="M ${x + 250} ${y0 - 60} H ${x + 24} V ${f1(lerp(yw - 30, yb - dy - 70, eio(prog(t, c3 + 0.3, 0.9))))}" fill="none" stroke="${ICE.hoseD}" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/><path d="M ${x + 250} ${y0 - 60} H ${x + 24} V ${f1(lerp(yw - 30, yb - dy - 70, eio(prog(t, c3 + 0.3, 0.9))))}" fill="none" stroke="${ICE.hose}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>` +
        `<rect x="${x + 240}" y="${y0 - 110}" width="150" height="100" rx="16" fill="${ICE.hose}" stroke="${ICE.hoseD}" stroke-width="6"/>` + ctext(x + 315, y0 - 58, 'ポンプ', { size: 36, w: 900, fill: '#fff' }), { o: hk });
      if (p > 0.99) can += sparkle(x - 70, 330, 1.2, '#fff', 0.6 + 0.4 * Math.sin(t * 5)) + sparkle(x + 60, 560, 0.9, '#fff', 0.6 + 0.4 * Math.sin(t * 5 + 2));
      b += g(can, { y: sink });
      b += ctext(810, 806, 'つめたい えき（やく マイナス10ど）', { size: 34, w: 900, fill: '#fff' });
      b += pop(badge('こうじょう', { fill: C.ink, size: 46, pad: 40 }), t, c1 - 0.2, 245, 180);
      // せつめい
      b += tag(x - w / 2 + 6, y0 + 200, 245, 470, 'おおきな かん', win(t, cueF(1, 0.2), c2 - 0.1, 0.3), { col: ICE.metalD, size: 42 });
      b += tag(xi0 + 20, 600, 245, 600, 'そとから こおる', win(t, cueF(1, 0.62), c2 - 0.1, 0.3), { col: ICE.edgeD, size: 40 });
      b += tag(x - 190, y0 - 70, 245, 470, 'パイプから くうき', win(t, c2 + 0.3, c3 - 0.1, 0.3), { col: '#5a6a73', size: 38 });
      b += lab(245, 600, 'みずを うごかす', win(t, cueF(2, 0.5), c3 - 0.1, 0.3), { col: ICE.waterD, size: 40 });
      b += tag(x + 4, 470, 245, 470, 'まんなかに にごり', win(t, c3 + 0.2, cueF(3, 0.5), 0.3), { col: '#8a7a3a', size: 38 });
      b += lab(245, 600, 'ポンプで すいだす', win(t, cueF(3, 0.45), c4 - 0.1, 0.3), { col: ICE.hoseD, size: 40 });
      b += lab(245, 540, 'ゆっくり つくる', win(t, c4 + 0.4, 1e9, 0.3), { col: C.accent, size: 44 });
      // とけい（48じかん いじょう）
      const q = prog(t, tI0, tEnd - tI0), KX = 1560, KY = 420, ck = 1 - prog(t, c6 - 0.4, 0.4);
      if (ck > 0) {
        let k = card(480, 470), R = 120, ang = q * 360;
        const e = pol(0, -70, R, ang - 90);
        k += `<circle cx="0" cy="-70" r="${R}" fill="#f3f6f8" stroke="${C.line}" stroke-width="10"/>` + (q > 0.001 ? (q >= 0.999 ? `<circle cx="0" cy="-70" r="${R}" fill="none" stroke="${C.accent}" stroke-width="22"/>` : `<path d="M 0 ${-70 - R} A ${R} ${R} 0 ${ang > 180 ? 1 : 0} 1 ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${C.accent}" stroke-width="22" stroke-linecap="round"/>`) : '');
        k += ctext(0, -82, String(Math.round(48 * q)), { size: 96, w: 900, fill: C.ink }) + ctext(0, -16, 'じかん', { size: 34, w: 900, fill: C.muted });
        k += g(badge('48じかん いじょう', { fill: C.accent, size: 38, pad: 30 }), { x: 0, y: 184, o: prog(t, tEnd, 0.3), s: lerp(1.2, 1, eo(prog(t, tEnd, 0.3))) });
        // ひると よる ×2
        [0, 1, 2, 3].forEach(i => { const on = clamp((q * 4 - i) * 3), xx = -165 + i * 110, yy = 106; k += i % 2 === 0 ? `<circle cx="${xx}" cy="${yy}" r="22" fill="${mix('#d9d5c8', '#f6b500', on)}"/>` : `<path transform="translate(${xx} ${yy})" d="M 8 -22 A 22 22 0 1 0 8 22 Q -10 0 8 -22 Z" fill="${mix('#d9d5c8', '#5a6fb0', on)}"/>`; });
        b += g(k, { x: KX, y: KY, o: ck * prog(t, cueF(1, 0.4), 0.4) });
      }
      // できあがった こおりの はしら
      const fk = prog(t, c6 - 0.1, 0.5);
      if (fk > 0) {
        let k = card(480, 620);
        k += `<rect x="-95" y="-270" width="190" height="400" rx="26" fill="${ICE.ice}" stroke="${ICE.edge}" stroke-width="12"/><rect x="-70" y="-246" width="140" height="352" rx="18" fill="none" stroke="#fff" stroke-width="8" opacity="0.85"/><path d="M -60 -170 L -20 -220" stroke="#fff" stroke-width="16" stroke-linecap="round"/>`;
        k += sparkle(120, -220, 1.2, '#fff', 0.6 + 0.4 * Math.sin(t * 5)) + sparkle(-130, 60, 0.9, '#fff', 0.6 + 0.4 * Math.sin(t * 5 + 2));
        k += ctext(0, 178, 'こおりの はしら', { size: 36, w: 900, fill: ICE.edgeD }) + g(badge('1ぽん やく135キロ', { fill: C.ink, size: 40, pad: 30 }), { x: 0, y: 250, o: prog(t, cueF(6, 0.5), 0.3) });
        b += g(k, { x: KX, y: 440, o: fk, s: lerp(0.94, 1, eo(fk)) });
      }
      b += kidShow('B', t, 1846, 850, { s: 0.4, start: c5 - 0.6, n: 0, bubble: false, look: [-7, -3] });
      b += talkBubble('B', 1630, 760, 1808, 850 - KID_HEAD.B[2] * 0.4, 42);
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 7. くらべる：おうちは はやく こおる ／ こうじょうは ゆっくり
SCENES.push({
  id: 'compare',
  draw(t) {
    const c0 = cue(0), D = sceneDur(NOW.i);
    let out = paperBg() + topBadge();
    // おうちの れいとうこ
    const p1 = eio(prog(t, c0 + 0.6, 2.6)), cl = prog(t, c0 + 2.8, 0.6);
    let a = card(820, 640) + g(badge('おうちの れいとうこ', { fill: C.blueUi, size: 42, pad: 36 }), { x: 0, y: -256 });
    a += trayCell(-215, 20, 250, 250, p1, { parts: 1 - cl * 0.2, cloud: cl, t });
    a += g(thermo(0, 0, 'やく マイナス20ど', 1), { x: 210, y: -110, s: 0.78 });
    a += g(badge('はやく こおる', { fill: C.redUi, size: 46, pad: 34 }), { x: 210, y: 0, o: prog(t, c0 + 1.0, 0.3) });
    a += g(ctext(210, 110, 'くうきが', { size: 36, w: 900 }) + ctext(210, 158, 'とじこめられる', { size: 36, w: 900 }), { o: prog(t, cueF(0, 0.55), 0.3) });
    a += g(ctext(-215, 240, 'まんなかが しろい', { size: 38, w: 900, fill: C.ink }), { o: cl });
    out += pop(a, t, 0.2, 480, 470);
    // こうじょう
    const p2 = 0.32 * prog(t, c0 + 0.6, D);
    let b = card(820, 640) + g(badge('こうじょう', { fill: C.ink, size: 42, pad: 36 }), { x: 0, y: -256 });
    b += trayCell(-215, 20, 250, 250, p2, { t }).replace(new RegExp(ICE.tray, 'g'), ICE.metal);
    b += g(thermo(0, 0, 'やく マイナス10ど', 1, ICE.brineD), { x: 210, y: -110, s: 0.78 });
    b += g(badge('ゆっくり こおる', { fill: C.accent, size: 46, pad: 34 }), { x: 210, y: 0, o: prog(t, c0 + 1.4, 0.3) });
    b += g(ctext(210, 110, '48じかん いじょう', { size: 36, w: 900 }), { o: prog(t, c0 + 2.0, 0.3) });
    b += g(ctext(-215, 240, 'すきとおる', { size: 38, w: 900, fill: ICE.edgeD }) + sparkle(-90, -130, 1, '#fff', 0.6 + 0.4 * Math.sin(t * 5)), { o: prog(t, c0 + 2.4, 0.4) });
    out += pop(b, t, 0.5, 1440, 470);
    return out;
  },
});

// 8. 正解 と みてみよう
const bigHand = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -150 -40 Q -60 -70 30 -50 L 96 -42 Q 116 -38 112 -22 Q 108 -8 90 -10 L 40 -14 L 110 6 Q 128 14 122 30 Q 116 44 98 40 L 20 22 Q -60 44 -150 30 Z" fill="${CH.skin}" stroke="#d9a888" stroke-width="6" stroke-linejoin="round"/><rect x="-250" y="-52" width="110" height="94" rx="20" fill="${C.blueUi}"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['そとがわから こおる', ICE.edgeD], ['まんなかへ おいだされる', C.redUi], ['ひかりを はねかえして しろい', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'こおりを 1つ おさらに のせて、しろい ところを さがす', C.ink, c1],
        [okIcon(), 'まんなか？ かど？ うえ？ さきに よそうする', C.ink, c2],
        [okIcon(), 'おみせの すきとおった こおりと くらべる', C.ink, c3],
        [warnIcon(0.5), 'こおりは おとなに だして もらう（てに くっつく）', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 316 + i * 118); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${ICE.wall}"/><rect x="-270" y="40" width="540" height="120" fill="${ICE.table}"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        let q = plate(0, 70, 210, 54) + g(iceCube(190, { seed: 1 }), { x: 0, y: -40 });
        p += g(clip('lk1', q) + ctext(0, 212, 'しろい ところは どこ？', { size: 40, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        let q = plate(0, 70, 210, 54) + g(iceCube(190, { cloud: 0.25, seed: 1 }), { x: 0, y: -40 });
        const loop = Math.floor(Math.max(0, t - c2) / 1.1) % 3;
        const spots = [[0, -40, 'まんなか？'], [70, -110, 'かど？'], [0, -122, 'うえ？']];
        spots.forEach(([x, y, s], i) => { const on = i === loop; q += `<circle cx="${x}" cy="${y}" r="${on ? 34 + Math.sin(t * 8) * 4 : 26}" fill="${on ? C.yellow : '#fff'}" fill-opacity="${on ? 0.55 : 0.2}" stroke="${on ? C.ochre : C.muted}" stroke-width="${on ? 7 : 4}" stroke-dasharray="${on ? '' : '8 8'}"/>`; });
        q += ctext(0, -224, spots[loop][2], { size: 46, w: 900, fill: C.ochre });
        p += g(clip('lk2', q) + ctext(0, 212, 'さきに よそうして みる', { size: 40, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = plate(0, 76, 250, 56) + g(iceCube(150, { seed: 1 }), { x: -110, y: -16 }) + g(iceCube(150, { cloud: 0 }), { x: 110, y: -16 }) + sparkle(190, -110, 0.9, '#fff', 0.6 + 0.4 * Math.sin(t * 5));
        q += ctext(-110, -140, 'おうち', { size: 36, w: 900, fill: C.ink }) + ctext(110, -140, 'おみせ', { size: 36, w: 900, fill: C.blueUi });
        q += ctext(0, -224, 'ふくろに「純氷（じゅんぴょう）」', { size: 30, w: 900, fill: C.muted });
        p += g(clip('lk3', q) + ctext(0, 212, 'ならべて くらべる', { size: 40, w: 900, fill: C.ink }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        const mv = eio(prog(t, c4 + 0.4, 1.2));
        let q = plate(110, 76, 150, 40) + bigHand(lerp(-40, 60, mv), lerp(-120, -60, mv), 0.9) + g(iceCube(96, { seed: 1 }), { x: lerp(60, 150, mv), y: lerp(-70, -8, mv) });
        q += g(okIcon(), { x: -200, y: -210, s: 1.4 }) + text(-150, -208, 'おとなが だす', { size: 40, w: 900, anchor: 'start', fill: C.accent });
        p += g(clip('lk4', q) + ctext(0, 200, 'おとなに だして もらう', { size: 40, w: 900, fill: C.red }) + ctext(0, 250, 'だした ばかりは てに くっつきやすい', { size: 28, w: 900, fill: C.muted }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「おうちの こおりは、どうして まんなかが しろいの？」へ';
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
