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
const TOPIC = 'カメ';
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
// ---------- カメ の道具 ----------
const TU = {
  sky: '#e3f3fb', water: '#9fd3e8', waterDk: '#6fb4d2', bank: '#b9d98a', bankDk: '#8fbb5c', rock: '#b7b2a8', rockDk: '#8d877b', room: '#f4f1e2',
  shell: '#86a857', shellDk: '#4c6e2e', shellLt: '#a9c77b', skin: '#b5cf7a', skinDk: '#6f9140', belly: '#e0d49a', bellyDk: '#b0a160',
  bone: '#f6eed8', boneDk: '#b9a777', rib: '#2f7fd0', ribDk: '#1f5c9e', scap: '#e0503a', human: '#fbe3cd', humanDk: '#d9a273', lung: '#f4a9b4', lungDk: '#d9707f', mus: '#f09a3c',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const roomBg = () => `<rect width="1920" height="1080" fill="${TU.room}"/>`;
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};

// ---- よこから みた カメ（あたまは みぎ。げんてん＝おなかの したの まんなか） ----
//   tuck: 0 のばす → 1 ひっこめる ／ cut: なかを みせる ／ lung: はいの ふくらみ 0〜1
function turtleSide(t, { tuck = 0, cut = false, lung = 0.5, blink = false } = {}) {
  const k = 1 - tuck;
  let s = `<path d="M -190 -40 Q ${F1(-200 - 60 * k)} -30 ${F1(-210 - 70 * k)} -6" fill="none" stroke="${TU.skin}" stroke-width="20" stroke-linecap="round"/>`;
  [-112, 112].forEach(x => { const h = 12 + 62 * k; s += `<rect x="${x - 32}" y="-20" width="64" height="${F1(h + 20)}" rx="26" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/>`; });
  const hx = 120 + 150 * k;
  s += `<g transform="translate(${F1(hx)} ${F1(-70 - 16 * k)})"><rect x="-150" y="-20" width="160" height="46" rx="20" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/><ellipse cx="24" cy="-6" rx="54" ry="42" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/>` +
    (blink ? `<path d="M 30 -18 L 50 -18" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` : `<circle cx="40" cy="-18" r="8" fill="${C.ink}"/><circle cx="42" cy="-21" r="3" fill="#fff"/>`) + `<path d="M 50 8 Q 64 12 76 2" fill="none" stroke="${TU.skinDk}" stroke-width="5" stroke-linecap="round"/></g>`;
  s += `<path d="M -176 -30 L 176 -30 Q 190 6 156 8 L -156 8 Q -190 6 -176 -30 Z" fill="${TU.belly}" stroke="${TU.bellyDk}" stroke-width="6" stroke-linejoin="round"/>`;
  const dome = 'M -204 -34 Q -204 -214 0 -218 Q 204 -214 204 -34 Z';
  if (!cut) {
    s += `<path d="${dome}" fill="${TU.shell}" stroke="${TU.shellDk}" stroke-width="8" stroke-linejoin="round"/>`;
    s += `<path d="M -70 -206 L -96 -120 L -150 -60 M 70 -206 L 96 -120 L 150 -60 M -96 -120 L 96 -120 M -40 -120 L -56 -40 M 40 -120 L 56 -40 M -204 -70 L 204 -70" fill="none" stroke="${TU.shellDk}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
    s += `<path d="M -150 -150 Q -100 -196 -30 -200" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.35"/>`;
  } else {
    s += `<path d="${dome}" fill="#f1f4dc"/>`;
    const l = 0.8 + 0.2 * lung, m = (1 - lung) * 22;
    s += `<ellipse cx="0" cy="-128" rx="${F1(96 * l)}" ry="${F1(52 * l)}" fill="${TU.lung}" stroke="${TU.lungDk}" stroke-width="6"/>`;
    s += `<ellipse cx="${F1(138 - m)}" cy="-76" rx="30" ry="46" fill="${TU.mus}" stroke="#c9731c" stroke-width="5"/><ellipse cx="${F1(-138 + m)}" cy="-76" rx="30" ry="46" fill="${TU.mus}" stroke="#c9731c" stroke-width="5"/>`;
    s += `<path d="${dome}" fill="none" stroke="${TU.shell}" stroke-width="26" stroke-linejoin="round"/><path d="${dome}" fill="none" stroke="${TU.shellDk}" stroke-width="5" stroke-linejoin="round" transform="translate(0 -1) scale(1.06 1.06) translate(0 7)"/>`;
  }
  return s;
}
// ---- うえから みた カメ（あたまは みぎ。げんてん＝こうらの まんなか） ----
const edgeY = x => 205 * Math.sqrt(Math.max(0, 1 - (x / 270) * (x / 270)));
function topBody(tuck = 0) {
  const k = 1 - tuck;
  let s = `<path d="M -262 0 L ${F1(-262 - 70 * k)} 0" stroke="${TU.skin}" stroke-width="22" stroke-linecap="round"/>`;
  [[170, -178, -42], [170, 178, 42], [-170, -178, 42], [-170, 178, -42]].forEach(([x, y, r]) => { s += `<ellipse cx="${F1(x * (0.82 + 0.18 * k))}" cy="${F1(y * (0.8 + 0.2 * k))}" rx="70" ry="40" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6" transform="rotate(${r} ${x} ${y})"/>`; });
  s += `<rect x="200" y="-28" width="${F1(40 + 80 * k)}" height="56" rx="24" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/><ellipse cx="${F1(250 + 96 * k)}" cy="0" rx="60" ry="50" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="6"/><circle cx="${F1(272 + 96 * k)}" cy="-26" r="7" fill="${C.ink}"/><circle cx="${F1(272 + 96 * k)}" cy="26" r="7" fill="${C.ink}"/>`;
  return s;
}
const RIBX = [-196, -142, -88, -34, 20, 74, 128, 182];
function topBones(ribK = 1, o = 1) {
  if (o <= 0) return '';
  let s = '';
  RIBX.forEach((x, i) => { const fan = (i - 3.5) * 9 * ribK, len = lerp(64, edgeY(x + fan) - 26, ribK), w = lerp(12, 40, ribK);
    [-1, 1].forEach(sd => { s += `<line x1="${x}" y1="0" x2="${F1(x + fan)}" y2="${F1(sd * len)}" stroke="${TU.ribDk}" stroke-width="${F1(w + 6)}" stroke-linecap="round"/>`; });
    [-1, 1].forEach(sd => { s += `<line x1="${x}" y1="0" x2="${F1(x + fan)}" y2="${F1(sd * len)}" stroke="${TU.rib}" stroke-width="${F1(w)}" stroke-linecap="round"/>`; }); });
  s += `<line x1="-236" y1="0" x2="236" y2="0" stroke="${TU.boneDk}" stroke-width="34" stroke-linecap="round"/><line x1="-236" y1="0" x2="236" y2="0" stroke="${TU.bone}" stroke-width="26" stroke-linecap="round"/>`;
  for (let x = -210; x <= 210; x += 42) s += `<line x1="${x}" y1="-13" x2="${x}" y2="13" stroke="${TU.boneDk}" stroke-width="4"/>`;
  return g(s, { o });
}
const topShell = (o = 1, line = 1) => `<ellipse rx="270" ry="205" fill="${TU.shell}" opacity="${F1(o)}"/>` +
  `<g opacity="${F1(Math.max(o, line) * 0.6)}" fill="none" stroke="${TU.shellDk}" stroke-width="5" stroke-linejoin="round"><path d="M -160 -62 L -70 -62 L -30 0 L -70 62 L -160 62 L -200 0 Z M -30 0 L 30 0 M 30 0 L 70 -62 L 160 -62 L 200 0 L 160 62 L 70 62 Z M -70 -62 L -90 -150 M 70 -62 L 90 -150 M -70 62 L -90 150 M 70 62 L 90 150 M -160 -62 L -210 -110 M 160 -62 L 210 -110 M -160 62 L -210 110 M 160 62 L 210 110 M 0 -62 L 0 -200 M 0 62 L 0 200"/></g>` +
  `<ellipse rx="270" ry="205" fill="none" stroke="${TU.shellDk}" stroke-width="9"/>`;
// ---- ひとの むね（まえから）。b = いきで ふくらむ 0〜1 ----
function humanFront(t, { bones = 1, b = 0, lungs = 0 } = {}) {
  let s = `<rect x="-34" y="-216" width="68" height="60" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="6"/><circle cy="-270" r="78" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="6"/><path d="M -60 -330 Q 0 -372 60 -330 Q 30 -344 0 -340 Q -30 -344 -60 -330 Z" fill="#4a3a2c" stroke="#4a3a2c" stroke-width="20" stroke-linejoin="round"/>` +
    `<circle cx="-26" cy="-272" r="7" fill="${C.ink}"/><circle cx="26" cy="-272" r="7" fill="${C.ink}"/><path d="M -16 -244 Q 0 -232 16 -244" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M -150 -176 Q -206 -170 -210 -110 L -220 120 L -168 120 L -160 -40 L -150 210 L 150 210 L 160 -40 L 168 120 L 220 120 L 210 -110 Q 206 -170 150 -176 Q 0 -196 -150 -176 Z" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="6" stroke-linejoin="round"/>`;
  if (bones <= 0) return s;
  let bn = '';
  if (lungs > 0) bn += g(`<ellipse cx="-58" cy="-30" rx="${F1(44 + 8 * b)}" ry="${F1(86 + 8 * b)}" fill="${TU.lung}" stroke="${TU.lungDk}" stroke-width="5"/><ellipse cx="58" cy="-30" rx="${F1(44 + 8 * b)}" ry="${F1(86 + 8 * b)}" fill="${TU.lung}" stroke="${TU.lungDk}" stroke-width="5"/>`, { o: lungs });
  bn += `<line x1="0" y1="-170" x2="0" y2="190" stroke="${TU.boneDk}" stroke-width="30" stroke-linecap="round"/><line x1="0" y1="-170" x2="0" y2="190" stroke="${TU.bone}" stroke-width="22" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) { const y = -140 + i * 42, w = (92 + i * 7) * (1 + 0.09 * b);
    [-1, 1].forEach(sd => { bn += `<path d="M 0 ${y} Q ${F1(sd * w * 1.3)} ${y - 16} ${F1(sd * w)} ${y + 30} Q ${F1(sd * w * 0.62)} ${y + 54} ${sd * 16} ${y + 44}" fill="none" stroke="${TU.rib}" stroke-width="13" stroke-linecap="round"/>`; }); }
  return s + g(bn, { o: bones });
}
// ---- わぎり（せなかが うえ）----
const xsHuman = () => `<ellipse rx="232" ry="168" fill="${TU.human}" stroke="${TU.humanDk}" stroke-width="7"/>` +
  [-1, 1].map(sd => `<path d="M ${sd * 26} -60 Q ${sd * 150} -92 ${sd * 160} 10 Q ${sd * 150} 92 ${sd * 36} 98" fill="none" stroke="${TU.rib}" stroke-width="22" stroke-linecap="round"/>`).join('') +
  [-1, 1].map(sd => `<line x1="${sd * 52}" y1="-126" x2="${sd * 164}" y2="-90" stroke="${TU.scap}" stroke-width="22" stroke-linecap="round"/>`).join('') +
  `<circle cy="-62" r="30" fill="${TU.bone}" stroke="${TU.boneDk}" stroke-width="6"/>`;
const XP0 = [-200, 40, -200, -150, 0, -150, 200, -150, 200, 40, 200, 130, 0, 130, -200, 130, -200, 40];
const XP1 = [-262, 62, -252, -168, 0, -168, 252, -168, 262, 62, 256, 104, 0, 104, -256, 104, -262, 62];
function xsTurtle(k = 1) {
  const p = XP0.map((v, i) => F1(lerp(v, XP1[i], k)));
  const d = `M ${p[0]} ${p[1]} Q ${p[2]} ${p[3]} ${p[4]} ${p[5]} Q ${p[6]} ${p[7]} ${p[8]} ${p[9]} Q ${p[10]} ${p[11]} ${p[12]} ${p[13]} Q ${p[14]} ${p[15]} ${p[16]} ${p[17]} Z`;
  let s = `<path d="${d}" fill="#eef2d6" stroke="${mix(TU.skinDk, TU.shell, k)}" stroke-width="${F1(lerp(8, 30, k))}" stroke-linejoin="round"/>`;
  [-1, 1].forEach(sd => { s += `<line x1="${F1(sd * lerp(150, 126, k))}" y1="${F1(lerp(-84, -64, k))}" x2="${F1(sd * lerp(162, 150, k))}" y2="${F1(lerp(20, 44, k))}" stroke="${TU.scap}" stroke-width="22" stroke-linecap="round"/>`; });
  [-1, 1].forEach(sd => { s += `<path d="M ${sd * 24} ${F1(lerp(-112, -146, k))} Q ${F1(sd * lerp(78, 208, k))} ${F1(lerp(-122, -160, k))} ${F1(sd * lerp(104, 250, k))} ${F1(lerp(-76, 20, k))}" fill="none" stroke="${TU.rib}" stroke-width="${F1(lerp(18, 24, k))}" stroke-linecap="round"/>`; });
  s += `<circle cy="${F1(lerp(-108, -138, k))}" r="27" fill="${TU.bone}" stroke="${TU.boneDk}" stroke-width="6"/>`;
  return s;
}
const legend = (items, size = 40) => items.map(([col, str], i) => `<rect x="0" y="${i * 66 - 13}" width="58" height="26" rx="13" fill="${col}"/>` + text(78, i * 66 + 2, str, { size, w: 900, anchor: 'start', fill: C.ink })).join('');
// カタツムリ（みぎむき。げんてん＝あしもと）
const snail = () => `<path d="M -150 0 Q -160 -40 -90 -44 L 110 -44 Q 170 -50 176 -96 Q 196 -100 200 -70 Q 200 -10 150 0 Z" fill="#f0d9a6" stroke="#b58f4a" stroke-width="6" stroke-linejoin="round"/><line x1="182" y1="-96" x2="196" y2="-146" stroke="#b58f4a" stroke-width="6" stroke-linecap="round"/><circle cx="197" cy="-150" r="8" fill="${C.ink}"/><line x1="166" y1="-92" x2="162" y2="-134" stroke="#b58f4a" stroke-width="6" stroke-linecap="round"/><circle cx="162" cy="-138" r="7" fill="${C.ink}"/>` +
  `<circle cx="-10" cy="-120" r="104" fill="#c98b4f" stroke="#8a5a2a" stroke-width="7"/><path d="M -10 -120 m 0 -74 a 74 74 0 1 0 60 30 a 48 48 0 1 0 -64 -4 a 24 24 0 1 0 20 -10" fill="none" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/>`;
// いけ
const pond = t => `<rect width="1920" height="1080" fill="${TU.sky}"/><ellipse cx="400" cy="560" rx="700" ry="150" fill="${TU.bank}"/><ellipse cx="1600" cy="590" rx="620" ry="130" fill="${TU.bankDk}"/>` +
  `<rect y="600" width="1920" height="480" fill="${TU.water}"/>` + [[260, 700], [1280, 760], [620, 860], [1560, 660]].map(([x, y], i) => `<path d="M ${F1(x + Math.sin(t + i) * 10)} ${y} q 30 -12 60 0 q 30 12 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`).join('') +
  `<ellipse cx="1700" cy="900" rx="560" ry="150" fill="${TU.bank}"/>`;
const rock = (x, y) => `<path d="M ${x - 330} ${y + 110} Q ${x - 340} ${y - 10} ${x - 180} ${y - 4} L ${x + 200} ${y - 4} Q ${x + 350} ${y} ${x + 340} ${y + 110} Z" fill="${TU.rock}" stroke="${TU.rockDk}" stroke-width="7" stroke-linejoin="round"/><path d="M ${x - 220} ${y + 40} q 40 -14 80 0 M ${x + 60} ${y + 60} q 40 -14 80 0" fill="none" stroke="${TU.rockDk}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
const sunRays = (x, y, t) => `<circle cx="${x}" cy="${y}" r="70" fill="#ffd95a"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="0" y1="-92" x2="0" y2="${F1(-124 - Math.sin(t * 3 + a) * 8)}" stroke="#ffd95a" stroke-width="12" stroke-linecap="round" transform="translate(${x} ${y}) rotate(${a})"/>`).join('');

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = pond(t) + sunRays(260, 220, t) + rock(860, 650);
    const ts = mid(1, 0.12), tuck = eio(prog(t, ts + 0.5, 0.7));
    out += g(turtleSide(t, { tuck, blink: (t % 3.2) > 3.05 }), { x: 860, y: 640 + Math.sin(prog(t, ts, 0.3) * Math.PI) * -14, s: 1.15 });
    out += g(text(0, 0, '！', { size: 130, w: 900, fill: C.red }), { x: 1260, y: 330, o: win(t, ts, ts + 1.0, 0.15) });
    out += g(text(0, 0, 'すっ', { size: 84, w: 900, fill: C.ochre, extra: `stroke="${TU.sky}" stroke-width="14" paint-order="stroke"` }), { x: 1250, y: 420, r: -8, o: win(t, ts + 0.6, cueE(1) + 0.3, 0.25) });
    out += kidShow('S', t, 1640, 850, { s: 0.55, start: cue(2) - 1.3, n: 0, look: [-6, -2], side: 'left' });
    [[420, 330, 120, -12], [1320, 250, 130, 10], [560, 520, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${TU.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="130" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${TU.shellDk}">カメ</tspan>は、</text>`, { x: 960, y: 340, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.red}">こうら</tspan>を ぬげるの？</text>`, { x: 960, y: 510, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(turtleSide(t), { s: 0.7 }), t, t0 + 1.8, 930, 830);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'カメは こうらを ぬげるのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'ぬげる。おおきく なったら、べつの こうらに ひっこし'], ['②', 'ぬげない。こうらは、カメの からだの ほねだから'], ['③', 'ぬげない。のりのような もので くっついて いるから']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(turtleSide(t), { s: 0.42 }), t, cue(0) + 0.6, 1660, 330);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ろっこつが こうらに なる
SCENES.push({
  id: 'ribs',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    const HX = 470, HY = 520;
    out += pop(humanFront(t, { bones: prog(t, c0 + 1.2, 0.8) }), t, c0 + 0.2, HX, HY, { s: 1.05 });
    out += g(ctext(HX, 800, 'ひと', { size: 50, w: 900 }), { o: prog(t, c0 + 0.6, 0.3) });
    out += tag(HX + 108, HY - 60, 880, 250, 'ろっこつ', win(t, mid(0, 0.6), c2 - 0.2, 0.3), { col: TU.rib, size: 54 });
    out += tag(HX, HY + 150, 880, 700, 'せぼね', win(t, c1 + 0.6, c2 - 0.2, 0.3), { col: TU.boneDk, size: 46 });
    const ar = win(t, mid(1, 0.4), c2 - 0.2, 0.3);
    out += g(`<path d="M ${HX + 30} ${HY - 190} Q ${HX + 190} ${HY - 200} ${HX + 176} ${HY - 40}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 12" stroke-linecap="round"/><path d="M ${HX - 30} ${HY - 190} Q ${HX - 190} ${HY - 200} ${HX - 176} ${HY - 40}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 12" stroke-linecap="round"/>`, { o: ar });
    out += pop(badge('むねを かこむ', { fill: C.red, size: 46, pad: 38 }), t, mid(1, 0.5), 900, 400, { end: c2 - 0.2 });
    // カメ
    const TX = 1340, TY = 470, tk = prog(t, c2 - 0.2, 0.5);
    if (tk > 0) {
      const rk = eio(prog(t, mid(2, 0.42), 2.6)), sh = prog(t, c3 + 0.4, 1.6);
      out += g(topBody() + `<ellipse rx="262" ry="198" fill="#eef2d6" stroke="${TU.shellDk}" stroke-width="6"/>` + topBones(rk) + topShell(sh * 0.55, sh), { x: TX, y: TY, s: 1.1, o: tk });
      out += g(ctext(TX, 800, 'カメ（うえから）', { size: 50, w: 900 }), { o: tk });
      out += g(arrow2(TX - 40, TY - 60, TX - 40, TY - 190, C.red, 12) + arrow2(TX - 40, TY + 60, TX - 40, TY + 190, C.red, 12), { o: win(t, mid(2, 0.42), c3 - 0.2, 0.3) });
      out += tag(TX + 150, TY - 110, TX - 60, 160, 'よこに ひろがる ろっこつ', win(t, mid(2, 0.55), c3 - 0.2, 0.3), { col: TU.rib, size: 44 });
      out += pop(badge('こうらの いちぶに なる', { fill: TU.shellDk, size: 50, pad: 40 }), t, mid(3, 0.5), TX, 150);
    }
    return out;
  },
});

// 4. こうらと ほねは ひとつ
SCENES.push({
  id: 'one',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = roomBg() + topBadge();
    const TX = 720, TY = 500, S = 1.25;
    const see = eio(prog(t, c0 + 0.4, 1.2));
    const lift = eio(Math.min(prog(t, c2 + 0.8, 1.4), 1 - prog(t, cueE(2) + 0.2, 1.0)));
    out += g(topBody() + `<ellipse rx="258" ry="194" fill="#eef2d6" stroke="${TU.skinDk}" stroke-width="6"/>`, { x: TX, y: TY, s: S });
    const glow = win(t, c1 + 0.4, c2 - 0.2, 0.3);
    out += g((glow > 0 ? `<ellipse rx="286" ry="221" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="18 14" opacity="${F1(glow * (0.6 + 0.4 * Math.sin(t * 5)))}"/>` : '') + `<ellipse rx="262" ry="198" fill="#f7f4e4" opacity="${F1(lift)}"/>` + topBones(1) + topShell(lerp(1, 0.4, see), 1), { x: TX - lift * 260, y: TY - lift * 90, s: S, r: lift * -8 });
    out += g(ctext(TX, 110, 'うえから みた ところ', { size: 38, w: 900, fill: C.muted }), { o: 1 - lift });
    out += tag(TX - 170 * S, TY, 1500, 250, 'せぼね', win(t, mid(0, 0.3), c1 - 0.2, 0.3), { col: TU.boneDk, size: 52 });
    out += tag(TX + 90 * S, TY - 120 * S, 1500, 400, 'ひらたい ろっこつ', win(t, mid(0, 0.55), c1 - 0.2, 0.3), { col: TU.rib, size: 48 });
    out += pop(card(560, 330) + ctext(0, -96, 'こうら', { size: 50, w: 900, fill: TU.shellDk }) + ctext(0, -30, '＋ せぼね', { size: 50, w: 900, fill: TU.boneDk }) + ctext(0, 36, '＋ ろっこつ', { size: 50, w: 900, fill: TU.rib }) + ctext(0, 110, '＝ ひとつ', { size: 58, w: 900, fill: C.red }), t, c1 + 0.5, 1520, 380, { end: c2 - 0.2 });
    out += g(cross(TX + 120, TY + 40, 1.5), { o: win(t, c2 + 2.2, cueE(2) + 0.2, 0.25) });
    out += pop(badge('ほねまで はずれて しまう', { fill: C.red, size: 48, pad: 40 }), t, mid(2, 0.55), 1420, 330, { end: cue(3) - 0.2 });
    out += kidShow('K', t, 1640, 800, { s: 0.7, start: cue(3) - 1.3, n: 0, side: 'left', end: c4 + 0.6 });
    out += pop(card(600, 300) + ctext(0, -64, 'きて いる いえ では なく', { size: 40, w: 900, fill: C.muted }) + ctext(0, 36, 'からだの ほね そのもの', { size: 48, w: 900, fill: TU.shellDk }), t, c4 + 1.0, 1570, 300);
    return out;
  },
});

// 5. かたの ほねは うちがわ
SCENES.push({
  id: 'shoulder',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const AX = 500, BX = 1400, Y = 480;
    // はじめ：よこむきの カメと かたの ばしょ
    const iO = 1 - prog(t, c1 - 0.5, 0.4);
    if (iO > 0) {
      out += g(g(turtleSide(t), { x: 900, y: 680, s: 1.4 }) + `<circle cx="1050" cy="530" r="${F1(70 + Math.sin(t * 4) * 5)}" fill="none" stroke="${C.red}" stroke-width="10" opacity="${prog(t, mid(0, 0.6), 0.3)}"/>` + tag(1100, 480, 1420, 300, 'かたの ほね？', prog(t, mid(0, 0.65), 0.3), { col: C.red, size: 54 }), { o: iO });
    }
    const pO = prog(t, c1 - 0.2, 0.4);
    if (pO > 0) {
      out += g(ctext(960, 130, 'からだを わぎりに して、せなかを うえに した ず', { size: 38, w: 900, fill: C.muted }), { o: pO });
      out += g(card(800, 640) + g(xsHuman(), { y: -20, s: 1.05 }) + ctext(0, 250, 'ひと', { size: 50, w: 900 }), { x: AX, y: Y, o: pO });
      out += tag(AX + 120, Y - 138, AX + 150, Y - 280, 'かたの ほねが そとがわ', win(t, mid(1, 0.3), 1e9, 0.3), { col: TU.scap, size: 42 });
      const tO = prog(t, c2 - 0.1, 0.4);
      out += g(card(800, 640) + g(xsTurtle(1), { y: -10, s: 1.05 }) + ctext(0, 250, 'カメ', { size: 50, w: 900 }), { x: BX, y: Y, o: tO });
      out += tag(BX + 146, Y - 10, BX + 60, Y + 130, 'かたの ほねが うちがわ', win(t, mid(2, 0.25), 1e9, 0.3), { col: TU.scap, size: 42 });
      out += tag(BX - 190, Y - 150, BX - 150, Y - 280, 'ろっこつ', win(t, mid(2, 0.25), 1e9, 0.3), { col: TU.rib, size: 42 });
      out += tag(AX - 160, Y - 20, AX - 150, Y + 130, 'ろっこつ', win(t, mid(1, 0.3), 1e9, 0.3), { col: TU.rib, size: 42 });
      out += pop(`<circle r="92" fill="${C.red}"/>` + ctext(0, 2, 'ぎゃく！', { size: 44, w: 900, fill: '#fff' }), t, mid(2, 0.68), 950, 470);
    }
    return out;
  },
});

// 6. たまごの なかで いれかわる
const egg = () => `<ellipse rx="150" ry="120" fill="#fffdf6" stroke="#cfc6ad" stroke-width="7"/><ellipse cx="-50" cy="-50" rx="40" ry="22" fill="#fff" opacity="0.8" transform="rotate(-30 -50 -50)"/>`;
SCENES.push({
  id: 'embryo',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = roomBg() + topBadge();
    // 100ねんの なぞ
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) out += g(g(xsTurtle(1), { x: 960, y: 470, s: 0.9 }) + [[520, 330, 150, -12], [1420, 300, 170, 10], [1380, 620, 120, 8]].map(([x, y, sz, r], i) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre }), { x, y: y + Math.sin(t * 3 + i) * 6, r })).join('') + pop(badge('100ねん いじょうの なぞ', { fill: C.ink, size: 54, pad: 44 }), t, c0 + 0.8, 960, 760), { o: aO });
    // たまご
    const bO = win(t, c1 - 0.2, c2 - 0.2, 0.4);
    if (bO > 0) {
      const zk = eio(prog(t, mid(1, 0.5), 1.0));
      out += g(g(egg(), { x: 600, y: 480, s: 1.5 }) + g(`<ellipse rx="70" ry="50" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="5"/><circle cx="74" cy="-10" r="30" fill="${TU.skin}" stroke="${TU.skinDk}" stroke-width="5"/><circle cx="84" cy="-16" r="5" fill="${C.ink}"/>`, { x: 590, y: 500, s: 0.9 + 0.03 * Math.sin(t * 3) }) +
        ctext(600, 740, 'たまごの なかの スッポンの あかちゃん', { size: 42, w: 900 }) + g(g(lensIcon(), { s: 1.5 }), { x: lerp(1500, 980, zk), y: lerp(330, 420, zk) }) + pop(badge('そだつ とちゅうを しらべる', { fill: C.accent, size: 46, pad: 38 }), t, mid(1, 0.55), 1380, 640), { o: bO });
    }
    // わぎりの ず が かわって いく
    const cO = prog(t, c2 - 0.1, 0.4);
    if (cO > 0) {
      const k = eio(prog(t, c3 + 0.6, cueE(4) - c3 - 1.0));
      const X = 760, Y = 480;
      out += g(ctext(X, 130, 'あかちゃんの からだを わぎりに した ず', { size: 38, w: 900, fill: C.muted }) + g(xsTurtle(k), { x: X, y: Y, s: 1.45 }), { o: cO });
      const sx = X + lerp(156, 138, k) * 1.45, sy = Y + lerp(-30, -10, k) * 1.45;
      out += tag(sx, sy, 1500, 330, 'かたの ほね', cO * prog(t, mid(2, 0.3), 0.3), { col: TU.scap, size: 48 });
      out += tag(X - lerp(70, 190, k) * 1.45, Y + lerp(-118, -128, k) * 1.45, 240, 210, 'ろっこつ', cO * prog(t, mid(2, 0.3), 0.3), { col: TU.rib, size: 48 });
      out += pop(badge('はじめは そとがわ', { fill: TU.scap, size: 46, pad: 38 }), t, mid(2, 0.6), 1500, 480, { end: c3 - 0.2 });
      out += g(arrow2(X + 150, Y - 250, X + 330, Y - 230, TU.rib, 14) + arrow2(X - 150, Y - 250, X - 330, Y - 230, TU.rib, 14), { o: win(t, c3 + 0.5, c4 - 0.2, 0.3) });
      out += pop(badge('おうぎのように ひろがる', { fill: TU.rib, size: 46, pad: 38 }), t, c3 + 0.8, 1500, 480, { end: c4 - 0.2 });
      out += pop(badge('ろっこつの したに', { fill: C.red, size: 50, pad: 40 }), t, mid(4, 0.45), 760, 780);
    }
    out += kidShow('B', t, 1640, 834, { s: 0.55, start: cue(5) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. いきの しかた
SCENES.push({
  id: 'breath',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const b = 0.5 - 0.5 * Math.cos(t * 2.2);
    out += pop(humanFront(t, { bones: 1, b, lungs: 1 }), t, c0 + 0.2, 430, 540, { s: 0.95 });
    out += g(ctext(430, 800, 'ひと', { size: 48, w: 900 }), { o: prog(t, c0 + 0.5, 0.3) });
    out += g(arrow2(580, 500, 640 + b * 20, 500, TU.rib, 12) + arrow2(280, 500, 220 - b * 20, 500, TU.rib, 12), { o: win(t, mid(0, 0.3), 1e9, 0.3) });
    out += pop(badge('ろっこつが うごく', { fill: TU.rib, size: 44, pad: 36 }), t, mid(0, 0.4), 430, 170);
    const tO = prog(t, c1 - 0.1, 0.4);
    if (tO > 0) {
      const cut = prog(t, c2 + 0.3, 0.6), TX = 1320, TY = 640, S = 1.5;
      out += g(g(turtleSide(t, { cut: false }), { o: 1 - cut }) + (cut > 0 ? g(turtleSide(t, { cut: true, lung: b }), { o: cut }) : ''), { x: TX, y: TY, s: S, o: tO });
      out += g(ctext(TX, 800, 'カメ', { size: 48, w: 900 }), { o: tO });
      out += pop(badge('こうらは うごかない', { fill: TU.shellDk, size: 44, pad: 36 }), t, mid(1, 0.45), TX, 170);
      out += tag(TX + (138 - (1 - b) * 22) * S, TY - 76 * S, 1700, 330, 'きんにく', win(t, mid(2, 0.3), 1e9, 0.3), { col: '#c9731c', size: 44 });
      out += tag(TX - 30, TY - 140 * S, 960, 330, 'はい', win(t, mid(2, 0.6), 1e9, 0.3), { col: TU.lungDk, size: 44 });
    }
    return out;
  },
});

// 8. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -590, L1 = 'ぬげない。こうらは、カメの からだの ほねだから', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const see = eio(prog(t, 2.6, 1.6));
      a += pop(g(topBody() + `<ellipse rx="258" ry="194" fill="#eef2d6"/>` + topBones(1) + topShell(lerp(1, 0.35, see), 1), { s: 0.68 }), t, 1.8, 960, 610);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'いけや すいぞくかんの カメを よこから みる', cue(1)],
        [dot(C.accent), 'こうらの ふちの どこから あたまと あしが でる？', cue(2)],
        [dot(C.ochre), 'カタツムリの からも、からだの いちぶ', cue(3)],
        [dot(C.redUi), 'せおって いる ものは、かりもの？ からだの いちぶ？', cue(4)],
        [dot(C.blueUi), 'おどろかせないで、そっと みる', cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 310 + i * 98); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: TU.sky });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + `<rect x="-280" y="110" width="560" height="150" fill="${TU.water}"/><rect x="-280" y="232" width="560" height="28" rx="14" fill="${TU.water}"/>` + g(turtleSide(t), { x: -30, y: 130, s: 0.85 }) + ctext(0, -200, 'よこから', { size: 42, w: 900, fill: C.blueUi }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { const pu = 6 * Math.sin(t * 4);
        b += g(cd() + g(turtleSide(t), { x: -40, y: 110, s: 0.85 }) + `<circle cx="140" cy="42" r="${F1(50 + pu)}" fill="none" stroke="${C.red}" stroke-width="8"/><circle cx="-135" cy="134" r="${F1(40 + pu)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${prog(t, cue(2) + 1.2, 0.3)}"/><circle cx="55" cy="134" r="${F1(40 + pu)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${prog(t, cue(2) + 1.2, 0.3)}"/>` + ctext(0, 210, 'どこから でて いる？', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(card(W, H, { fill: '#eef5e2' }) + g(snail(), { x: -20, y: 130, s: 0.95 }) + ctext(0, 204, 'うまれた ときから もって いる', { size: 34, w: 900, fill: C.accent }), { x: PX, y: PY, o: p3 });
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) b += g(card(W, H, { fill: '#eef5e2' }) + g(turtleSide(t), { x: -130, y: 20, s: 0.5 }) + g(snail(), { x: 140, y: 20, s: 0.55 }) + ctext(0, 110, 'かりもの？', { size: 44, w: 900, fill: C.muted }) + ctext(0, 184, 'からだの いちぶ？', { size: 44, w: 900, fill: C.accent }) + g(text(0, 0, '？', { size: 80, w: 900, fill: C.ochre }), { x: 0, y: -190 + Math.sin(t * 3) * 6 }), { x: PX, y: PY, o: p4 });
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) b += g(cd() + `<rect x="-280" y="110" width="560" height="150" fill="${TU.water}"/><rect x="-280" y="232" width="560" height="28" rx="14" fill="${TU.water}"/>` + g(turtleSide(t, { blink: (t % 3) > 2.8 }), { x: -30, y: 130, s: 0.85 }) + ctext(0, -196, 'そっと…', { size: 50, w: 900, fill: C.blueUi }), { x: PX, y: PY, o: p5 });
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
    const pg = 'くわしくは サイトの「カメは こうらを ぬげるの？」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, pg, { size: fit(pg, 1160, 30), w: 700, fill: '#d9e6dc' }), { x: 1040, y: 778, o: prog(t, 2.0, 0.5) });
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
