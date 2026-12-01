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
const TOPIC = 'カタツムリ';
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
// みのまわり図鑑 動画「カタツムリの あかちゃんは、さいしょの からを どこで みつけるの？」（カタツムリ）
// 出どころ：everyday-trivia trivia/snail-first-shell.md（絵の見本：assets/figures-snail.js、メモ：ideas/notes/snail-first-shell.md）
// 色の約束：たまごの 中で できた から＝もも色、あとから 足した から＝ちゃいろ、からを つくる まく＝みどり、
// カルシウム＝白い つぶ（青い ふち）、きんにく＝赤、つち＝ちゃいろ

const SN = {
  shell: '#d9a868', shellD: '#8a5a3a', shellNew: '#f2d9a6', baby: '#f0a9b6', babyD: '#c2687c',
  body: '#ecdfc2', bodyD: '#b9a47c', soil: '#b98d5f', soilD: '#7d5a3a', soilL: '#d2ab7e',
  egg: '#fbf8ee', eggD: '#cfc7b0', mantle: '#2e9a63', leaf: '#7fbf69', leafD: '#4f9a47', leafB: '#5fa858',
  ca: '#ffffff', caD: '#4f8fc8', muscle: '#e0685a', stone: '#b9bcc0', stoneD: '#8a8e93', sky: '#d3ecf6', sky2: '#eef7ee',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const TAU = Math.PI * 2, SPW = 1.75, TB = 1.3 * TAU;   // SPW：1まわりで 半径が 何倍に なるか、TB：たまごの 中で できた ところ（巻きの 角度）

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
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// だめ の しるし（赤い まると ななめの 線）
const noSign = (r = 70) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.14}"/><line x1="${-r * 0.7}" y1="${-r * 0.7}" x2="${r * 0.7}" y2="${r * 0.7}" stroke="${C.red}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;

// ---------- カタツムリの道具 ----------
const spR = (unit, th) => unit * Math.pow(SPW, th / TAU);
function spPt(cx, cy, unit, th, phi0) { const r = spR(unit, th), a = phi0 + th; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
// から（よこから 見た うずまき）。(cx,cy)：うずの まん中、unit：はじまりの 半径、thEnd：口の ふちまでの 巻きの 角度。
//   phiAp：口の ふちの むき（画面の 角度）。もも色＝thBaby まで（たまごの 中で できた ところ）。
//   lip：口の ふちの そりかえり 0〜1、mantle：からを つくる まく（みどり）0〜1、fresh：足した ばかりの ところ（うすい色）の 角度
function shell(cx, cy, unit, thEnd, { phiAp = 0.66, thBaby = TB, lip = 0, mantle = 0, o = 1, pale = 0, fresh = 0, line = 5 } = {}) {
  if (thEnd <= 0.05) return '';
  const phi0 = phiAp - thEnd, cuts = [0];
  for (let k = 1; k * TAU < thEnd; k++) cuts.push(k * TAU);
  if (thBaby < thEnd) cuts.push(thBaby);
  if (fresh > 0 && thEnd - fresh > 0) cuts.push(thEnd - fresh);
  cuts.push(thEnd); cuts.sort((a, b) => a - b);
  const colB = pale ? mix(SN.baby, '#ffffff', pale) : SN.baby;
  let d = '';
  // 外がわの 巻きから ぬって、内がわの 巻きを 上に かさねる
  for (let i = cuts.length - 2; i >= 0; i--) {
    const a0 = cuts[i], a1 = cuts[i + 1]; if (a1 - a0 < 1e-4) continue;
    const mid = (a0 + a1) / 2, col = mid <= thBaby ? colB : (fresh > 0 && mid > thEnd - fresh ? SN.shellNew : SN.shell);
    const n = Math.max(2, Math.ceil((a1 - a0) / 0.1)); let p = `M ${cx.toFixed(1)} ${cy.toFixed(1)}`;
    for (let j = 0; j <= n; j++) { const [x, y] = spPt(cx, cy, unit, a0 + (a1 - a0) * j / n, phi0); p += ` L ${x.toFixed(1)} ${y.toFixed(1)}`; }
    d += `<path d="${p} Z" fill="${col}" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  const n = Math.ceil(thEnd / 0.1); let sp = '';
  for (let j = 0; j <= n; j++) { const [x, y] = spPt(cx, cy, unit, thEnd * j / n, phi0); sp += (j ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1); }
  d += `<path d="${sp}" fill="none" stroke="${SN.shellD}" stroke-width="${line}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 口の ふち
  const [ox, oy] = spPt(cx, cy, unit, thEnd, phi0), [ix, iy] = thEnd > TAU ? spPt(cx, cy, unit, thEnd - TAU, phi0) : [cx, cy];
  const R = spR(unit, thEnd), ux = Math.cos(phiAp), uy = Math.sin(phiAp), vx = -uy, vy = ux;
  d += `<line x1="${ix.toFixed(1)}" y1="${iy.toFixed(1)}" x2="${ox.toFixed(1)}" y2="${oy.toFixed(1)}" stroke="${SN.shellD}" stroke-width="${line}" stroke-linecap="round"/>`;
  if (lip > 0.01) {
    const ex = ox + (ux * 0.17 - vx * 0.13) * R * lip, ey = oy + (uy * 0.17 - vy * 0.13) * R * lip, qx = ox + (ux * 0.2 + vx * 0.07) * R * lip, qy = oy + (uy * 0.2 + vy * 0.07) * R * lip;
    const mx = lerp(ix, ox, 0.45), my = lerp(iy, oy, 0.45), lp = `M ${mx.toFixed(1)} ${my.toFixed(1)} L ${ox.toFixed(1)} ${oy.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    d += `<path d="${lp}" fill="none" stroke="${SN.shellD}" stroke-width="${R * 0.1 * lip + line * 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${lp}" fill="none" stroke="#f8ecd2" stroke-width="${R * 0.1 * lip}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (mantle > 0.01) d += `<line x1="${(ix + vx * 8 + ux * 6).toFixed(1)}" y1="${(iy + vy * 8 + uy * 6).toFixed(1)}" x2="${(ox + vx * 8).toFixed(1)}" y2="${(oy + vy * 8).toFixed(1)}" stroke="${SN.mantle}" stroke-width="${Math.max(8, R * 0.07)}" stroke-linecap="round" opacity="${clamp(mantle)}"/>`;
  return o < 1 ? `<g opacity="${clamp(o)}">${d}</g>` : d;
}
// カタツムリ（dir=1 で 右むき、-1 で 左むき）。(x,y) は 足の うらの まん中。s=1 で 長さ 350 くらい。
//   turns：からの 巻きの 数、baby：うまれた ばかり（すきとおった 体と から）、sr：からの 大きさ（1 が ふつう）、stalk：つのの 長さ 0〜1
function snail(x, y, s, { dir = 1, t = 0, turns = 3.3, lip = 0, baby = false, mantle = 0, o = 1, sr = 1, stalk = 1, shellO = 1, muscle = 0, happy = false } = {}) {
  if (o <= 0.01) return '';
  const R = 118 * sr, unit = R / Math.pow(SPW, turns), sway = Math.sin(t * 2.1) * 5, st = Math.sin(t * 2.6) * 0.02;
  const bf = baby ? '#f6eedb' : SN.body, bl = baby ? '#cdbf9c' : SN.bodyD, bo = baby ? 0.75 : 1;
  const sh = shell(-20, -150 + 118 - R, unit, turns * TAU, { lip, mantle, o: (baby ? 0.82 : 1) * shellO, pale: baby ? 0.3 : 0 });
  let body = `<path d="M -176 0 Q -150 -30 -96 -40 L 40 -46 Q 96 -50 112 -92 Q 122 -124 152 -120 Q 184 -112 180 -76 Q 174 -24 128 -6 Q 104 0 70 0 Z" fill="${bf}" stroke="${bl}" stroke-width="5" stroke-linejoin="round"/>`;
  body += `<path d="M -140 -8 Q -30 2 112 -12" fill="none" stroke="${bl}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`;
  if (stalk > 0.05) {
    const L = stalk;
    body += `<g transform="rotate(${sway} 146 -116)"><path d="M 146 -114 Q 136 ${-114 - 46 * L} 130 ${-114 - 82 * L}" fill="none" stroke="${bl}" stroke-width="13" stroke-linecap="round"/><path d="M 146 -114 Q 136 ${-114 - 46 * L} 130 ${-114 - 82 * L}" fill="none" stroke="${bf}" stroke-width="7" stroke-linecap="round"/><circle cx="130" cy="${-116 - 84 * L}" r="11" fill="${bf}" stroke="${bl}" stroke-width="4"/><circle cx="131" cy="${-117 - 84 * L}" r="5" fill="${C.ink}"/></g>`;
    body += `<g transform="rotate(${-sway * 0.7} 166 -112)"><path d="M 166 -110 Q 176 ${-110 - 46 * L} 182 ${-110 - 80 * L}" fill="none" stroke="${bl}" stroke-width="13" stroke-linecap="round"/><path d="M 166 -110 Q 176 ${-110 - 46 * L} 182 ${-110 - 80 * L}" fill="none" stroke="${bf}" stroke-width="7" stroke-linecap="round"/><circle cx="182" cy="${-112 - 82 * L}" r="11" fill="${bf}" stroke="${bl}" stroke-width="4"/><circle cx="183" cy="${-113 - 82 * L}" r="5" fill="${C.ink}"/></g>`;
    body += `<path d="M 178 -84 L ${178 + 24 * L} -77 M 174 -66 L ${174 + 22 * L} -54" stroke="${bl}" stroke-width="8" stroke-linecap="round"/>`;
  }
  body += happy ? `<path d="M 152 -62 q 9 10 18 0" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>` : `<path d="M 154 -60 q 8 6 16 0" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  // きんにく（からの まん中の じくと 体を つなぐ）
  const mus = muscle > 0.01 ? `<path d="M -20 -150 Q 30 -150 52 -100 Q 66 -66 100 -58" fill="none" stroke="${SN.muscle}" stroke-width="20" stroke-linecap="round" opacity="${clamp(muscle)}"/><circle cx="-20" cy="-150" r="14" fill="${SN.muscle}" opacity="${clamp(muscle)}"/>` : '';
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * dir * (1 + st)).toFixed(4)} ${s})" opacity="${clamp(o)}">${sh}<g opacity="${bo}">${body}</g>${mus}</g>`;
}
const eggBall = (x, y, r, coat = 0, o = 1) => o <= 0.01 ? '' : `<g opacity="${clamp(o)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${SN.egg}" stroke="${coat > 0 ? mix(SN.eggD, '#ffffff', coat) : SN.eggD}" stroke-width="${4 + coat * r * 0.22}"/><ellipse cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.34).toFixed(1)}" rx="${r * 0.2}" ry="${r * 0.13}" fill="#fff" transform="rotate(-30 ${(x - r * 0.3).toFixed(1)} ${(y - r * 0.34).toFixed(1)})"/></g>`;
// カルシウムの つぶ
const caDot = (x, y, r = 11, o = 1) => o <= 0.01 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${SN.ca}" stroke="${SN.caD}" stroke-width="${Math.max(3, r * 0.36)}" opacity="${clamp(o)}"/>`;
const leafShape = (x, y, s, r = 0, col = SN.leaf) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M -300 0 Q -160 -150 60 -120 Q 240 -90 320 0 Q 240 80 60 100 Q -160 120 -300 0 Z" fill="${col}" stroke="${SN.leafD}" stroke-width="6" stroke-linejoin="round"/><path d="M -290 0 L 300 0 M -120 0 L -40 -80 M 20 0 L 110 -78 M -60 0 L 10 70 M 100 0 L 170 62" fill="none" stroke="${SN.leafD}" stroke-width="5" stroke-linecap="round" opacity="0.7"/></g>`;
const dew = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.82}" fill="#e4f5fc" stroke="#8fc3e0" stroke-width="3"/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.3}" rx="${r * 0.24}" ry="${r * 0.16}" fill="#fff"/>`;
// 雨上がりの にわ（大きな 葉っぱの 上が カタツムリの みち）
const LEAF = { cx: 1250, cy: 900, rx: 840, ry: 215 };
const leafY = x => LEAF.cy - LEAF.ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - LEAF.cx) / LEAF.rx, 2)));
function garden(t, id = 'gd') {
  let b = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SN.sky}"/><stop offset="1" stop-color="${SN.sky2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
  // にじ
  ['#f08a7a', '#f6c35a', '#8fd08a', '#7fb6ea'].forEach((c, i) => { b += `<path d="M ${1080 + i * 26} 640 A ${520 - i * 26} ${520 - i * 26} 0 0 1 ${2120 - i * 26} 640" fill="none" stroke="${c}" stroke-width="26" opacity="0.4"/>`; });
  b += cloud(380, 170, 0.8, '#fff', 0.9) + cloud(1500, 120, 0.6, '#fff', 0.85);
  b += leafShape(300, 520, 0.9, -24, SN.leafB) + leafShape(1700, 560, 1.0, 200, SN.leafB) + leafShape(1000, 420, 0.7, 12, SN.leafB);
  b += dew(260, 500, 16) + dew(1010, 400, 13) + dew(1730, 540, 15);
  b += `<rect x="0" y="820" width="1920" height="260" fill="#9ed694"/>`;
  b += `<path d="M 470 880 Q 430 960 440 1080 L 500 1080 Q 490 960 520 890 Z" fill="${SN.leafD}"/>`;
  b += `<ellipse cx="${LEAF.cx}" cy="${LEAF.cy}" rx="${LEAF.rx}" ry="${LEAF.ry}" fill="${SN.leaf}" stroke="${SN.leafD}" stroke-width="8"/><path d="M ${LEAF.cx - LEAF.rx + 30} ${LEAF.cy} Q ${LEAF.cx} ${LEAF.cy - 60} ${LEAF.cx + LEAF.rx} ${LEAF.cy - 20}" fill="none" stroke="${SN.leafD}" stroke-width="7" opacity="0.6"/>`;
  b += [[700, 20], [1010, 14], [1480, 18], [1700, 12]].map(([x, r]) => dew(x, leafY(x) + 40 + r, r)).join('');
  return b;
}
// つちの 中（よこから 見た ところ）。GY：じめんの 線
function soilBg(GY, id = 'so') {
  let b = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SN.sky}"/><stop offset="1" stop-color="${SN.sky2}"/></linearGradient><rect width="1920" height="${GY}" fill="url(#${id})"/>`;
  b += leafShape(250, GY - 90, 0.7, -14, SN.leafB) + leafShape(1640, GY - 100, 0.8, 190, SN.leafB);
  b += `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="${SN.soil}"/>`;
  for (let i = 0; i < 46; i++) b += `<ellipse cx="${(rnd(i, 41) * 1920).toFixed(0)}" cy="${(GY + 40 + rnd(i, 42) * (1040 - GY)).toFixed(0)}" rx="${(8 + rnd(i, 43) * 14).toFixed(0)}" ry="${(5 + rnd(i, 44) * 8).toFixed(0)}" fill="${i % 3 ? SN.soilL : SN.soilD}" opacity="0.45"/>`;
  b += `<path d="M 0 ${GY + 12} ` + Array.from({ length: 49 }, (_, i) => `L ${i * 40} ${GY + (i % 2 ? -16 : 6)}`).join(' ') + ` L 1920 ${GY + 12} Z" fill="#7fc276"/><rect x="0" y="${GY + 4}" width="1920" height="14" fill="#7fc276"/>`;
  return b;
}
// しめった つちの しずく
const wetDrops = (GY, o = 1) => o <= 0.01 ? '' : `<g opacity="${o}">` + Array.from({ length: 12 }, (_, i) => { const x = 120 + rnd(i, 51) * 1680, y = GY + 70 + rnd(i, 52) * 380, r = 9 + rnd(i, 53) * 5; return `<path d="M ${x.toFixed(0)} ${(y - r * 1.6).toFixed(0)} Q ${(x + r).toFixed(0)} ${(y - r * 0.3).toFixed(0)} ${(x + r).toFixed(0)} ${(y + r * 0.2).toFixed(0)} A ${r.toFixed(0)} ${r.toFixed(0)} 0 1 1 ${(x - r).toFixed(0)} ${(y + r * 0.2).toFixed(0)} Q ${(x - r).toFixed(0)} ${(y - r * 0.3).toFixed(0)} ${x.toFixed(0)} ${(y - r * 1.6).toFixed(0)} Z" fill="#9fd0ee" opacity="0.8"/>`; }).join('') + '</g>';

// 1. つかみ：雨上がりの 葉っぱの 上。小さな 赤ちゃんにも、ちゃんと からが ある
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = garden(t);
    const ax = 1340 + t * 6, bx = 800 + t * 4;
    out += snail(ax, leafY(ax) + 6, 1.05, { t, lip: 1 }) + snail(bx, leafY(bx) + 6, 0.36, { t: t + 1, turns: 1.6, baby: false });
    out += kidShow('S', t, 330, 842, { s: 0.56, start: 0.3, n: 1, bubble: false, look: [7, 0] });
    out += kidShow('B', t, 160, 842, { s: 0.56, start: 0.1, n: 0, look: [7, 0] });
    out += lab(1340, 330, 'カタツムリ', win(t, cue(0) + 1.4, cue(1) - 0.2, 0.3), { col: SN.shellD, size: 48 });
    // 小さな 赤ちゃんを 大きく うつす
    const zO = win(t, cue(1) + 0.4, cue(3) + 0.3, 0.35);
    if (zO > 0) {
      const ZX = 900, ZY = 330, ZR = 200, by = leafY(bx) + 6;
      let z = `<line x1="${bx - 60}" y1="${by - 110}" x2="${ZX - 150}" y2="${ZY + 132}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/><line x1="${bx + 70}" y1="${by - 110}" x2="${ZX + 150}" y2="${ZY + 132}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/>`;
      z += `<rect x="${bx - 84}" y="${by - 116}" width="168" height="126" rx="14" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
      z += `<circle cx="${ZX}" cy="${ZY}" r="${ZR + 8}" fill="#fff" filter="url(#shadow)"/><clipPath id="hkz"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><g clip-path="url(#hkz)"><rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#e6f5f0"/><rect x="${ZX - ZR}" y="${ZY + 112}" width="${ZR * 2}" height="100" fill="${SN.leaf}"/>` +
        snail(ZX - 10, ZY + 118, 0.95, { t: t + 1, turns: 1.6 }) + `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
      out += g(z, { o: zO }) + lab(ZX, ZY - ZR - 44, 'あかちゃんにも から', zO * prog(t, cue(1) + 1.6, 0.3), { col: SN.babyD, size: 44 });
    }
    // どこで 見つけた？
    out += pop(text(0, 0, '？', { size: 230, w: 900, fill: '#fff', extra: `stroke="${SN.shellD}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.6, 1260, 300);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">カタツムリの <tspan fill="${SN.babyD}">あかちゃん</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">さいしょの <tspan fill="${SN.shellD}">から</tspan>を どこで みつけるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(snail(-190, 60, 0.75, { t, lip: 1 }) + snail(150, 60, 0.34, { t: t + 1, turns: 1.6 }) + text(170, -70, '？', { size: 80, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 780);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
const OPTS = [['①', 'たまごの なかで からを つくって、せおって うまれる'], ['②', 'おちて いる、からっぽの からを さがして はいる'], ['③', 'うまれてから、せなかに からが はえて くる']];
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    const q = 'さいしょの からを、どうやって てに いれる？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(snail(0, 60, 0.42, { t, turns: 1.6, dir: -1 }) + text(110, -60, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 250);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. しめった 土の 中に たまごを うむ。大きくても 数ミリ、数週間で かえる
const EGGP = [[-110, 60], [-50, 70], [10, 72], [70, 68], [126, 58], [-80, 14], [-20, 22], [40, 22], [98, 12], [-46, -30], [14, -26], [70, -34]];
const chamber = (cx, cy, GY) => `<path d="M ${cx - 40} ${GY + 6} L ${cx - 26} ${cy - 120} Q ${cx - 220} ${cy - 100} ${cx - 220} ${cy} Q ${cx - 220} ${cy + 120} ${cx} ${cy + 120} Q ${cx + 220} ${cy + 120} ${cx + 220} ${cy} Q ${cx + 220} ${cy - 100} ${cx + 30} ${cy - 120} L ${cx + 44} ${GY + 6} Z" fill="${SN.soilD}"/>`;
SCENES.push({
  id: 'eggs',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), GY = 360, CX = 900, CY = 600;
    let out = soilBg(GY) + wetDrops(GY, prog(t, c0 + 2.2, 0.6)) + chamber(CX, CY, GY);
    // たまご（1つずつ 下りて くる）
    const wig = prog(t, c1 + 3.4, 0.4);
    EGGP.forEach(([dx, dy], i) => {
      const k = prog(t, c0 + 1.2 + i * 0.24, 0.5); if (k <= 0) return;
      out += eggBall(CX + dx * lerp(0.1, 1, eo(k)) + Math.sin(t * 9 + i * 2) * 3 * wig, lerp(GY + 40, CY + dy, eo(k)), 30);
    });
    const px = lerp(520, 760, eio(prog(t, 0.2, 1.4)));
    out += snail(px, GY + 4, 0.8, { t, lip: 1 });
    out += tag(CX - 150, CY + 40, 360, 610, 'しめった つちの なか', prog(t, c0 + 2.8, 0.3), { col: '#3f78a8', size: 44 });
    out += lab(CX, CY + 176, 'たまご', prog(t, c0 + 3.6, 0.3), { col: SN.soilD, size: 44 });
    // 大きさ：大きくても 数ミリ
    const zO = prog(t, c1 + 0.1, 0.4);
    if (zO > 0) {
      let z = card(560, 340) + `<rect x="-220" y="30" width="440" height="76" rx="8" fill="#f6e7b0" stroke="#c9a94e" stroke-width="5"/>`;
      for (let i = 0; i <= 10; i++) z += `<line x1="${-200 + i * 40}" y1="30" x2="${-200 + i * 40}" y2="${i % 5 ? 56 : 70}" stroke="#8a6d1c" stroke-width="5" stroke-linecap="round"/>`;
      z += eggBall(-20, -28, 58) + `<path d="M -78 -104 L 38 -104 M -78 -116 L -78 -92 M 38 -116 L 38 -92" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/>`;
      z += ctext(0, -136, 'おおきくても すうミリ', { size: 40, w: 900, fill: C.red }) + ctext(150, 134, 'めもりは 1ミリ', { size: 28, w: 700, fill: C.muted });
      out += pop(z, t, c1 + 0.1, 1500, 600);
    }
    out += pop(badge('すうしゅうかんで かえる', { fill: C.ochre, size: 50, pad: 40 }), t, c1 + 3.2, 1300, 220);
    return out;
  },
});

// 4. たまごの 中で、からづくりが はじまる。すきとおった うすい からを せおって 出て くる
SCENES.push({
  id: 'inside',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e2 = cueE(2), c3 = cue(3), EX = 600, EY = 430, ER = 300, GY = 724;
    let out = PAPER + `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="${SN.soil}"/><rect x="0" y="${GY}" width="1920" height="12" fill="${SN.soilD}" opacity="0.5"/>` + topBadge();
    const k = prog(t, c1 + 0.2, e2 - c1 - 0.6), k2 = clamp((k - 0.12) / 0.88);   // k：たまごの 中で そだつ 進み
    const hat = prog(t, c3 + 0.4, 0.5), go = eio(prog(t, c3 + 0.9, 3.6));
    // たまご
    let eg = `<circle cx="${EX}" cy="${EY}" r="${ER}" fill="${SN.egg}" stroke="${SN.eggD}" stroke-width="12"/><circle cx="${EX}" cy="${EY}" r="${ER - 34}" fill="#fffdf6" opacity="0.8"/>`;
    if (hat > 0) {
      // われた ところ（右がわ）
      const pts = [[0.86, -0.56], [0.7, -0.4], [0.82, -0.22], [0.66, -0.06], [0.8, 0.1], [0.64, 0.26], [0.8, 0.44], [1.3, 0.5], [1.3, -0.62]].map(([a, b]) => `${EX + a * ER} ${EY + b * ER}`).join(' L ');
      eg += g(`<path d="M ${pts} Z" fill="${C.paper}"/><path d="M ${[[0.86, -0.56], [0.7, -0.4], [0.82, -0.22], [0.66, -0.06], [0.8, 0.1], [0.64, 0.26], [0.8, 0.44]].map(([a, b]) => `${EX + a * ER} ${EY + b * ER}`).join(' L ')}" fill="none" stroke="${SN.eggD}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`, { o: hat });
    }
    out += pop(eg, t, 0.2, 0, 0, { d: 0.01 });
    out += tag(EX + 190, EY - 236, 1010, 130, 'たまごの なか', win(t, c0 + 0.4, c1 - 0.2, 0.3), { col: SN.soilD, size: 44 });
    // 中の 赤ちゃん → 出て くる
    const sc = lerp(0.5, 1.0, eo(k)) * lerp(1, 0.86, go), bx = lerp(EX - 10, 1130, go), by = lerp(EY + 150, GY + 4, clamp(go * 2.2));
    out += snail(bx, by, sc, { t, baby: true, turns: lerp(1.0, 1.3, k2), sr: k2 <= 0 ? 0.001 : lerp(0.14, 1, eo(k2)), stalk: clamp((k - 0.3) / 0.5), happy: go > 0.9 });
    // はじめの ころ → うまれる まえ
    const pO = win(t, c1 - 0.1, c3 - 0.2, 0.3);
    if (pO > 0) {
      const X0 = 1140, X1 = 1700, Y = 250;
      let p = `<line x1="${X0}" y1="${Y}" x2="${X1}" y2="${Y}" stroke="${C.line}" stroke-width="14" stroke-linecap="round"/><line x1="${X0}" y1="${Y}" x2="${lerp(X0, X1, k)}" y2="${Y}" stroke="${SN.babyD}" stroke-width="14" stroke-linecap="round"/>`;
      p += `<circle cx="${X0}" cy="${Y}" r="16" fill="${SN.babyD}"/><circle cx="${X1}" cy="${Y}" r="16" fill="${k >= 1 ? SN.babyD : C.line}"/><circle cx="${lerp(X0, X1, k)}" cy="${Y}" r="24" fill="#fff" stroke="${SN.babyD}" stroke-width="8"/>`;
      p += ctext(X0, Y - 56, 'はじめの ころ', { size: 38, w: 900, fill: k < 0.5 ? C.ink : C.muted }) + ctext(X1, Y - 56, 'うまれる まえ', { size: 38, w: 900, fill: k >= 0.5 ? C.ink : C.muted });
      out += g(p, { o: pO });
      const shx = bx - 20 * sc, shy = by - 150 * sc;
      out += tag(shx + 20, shy, 1420, 430, 'からが できはじめる', win(t, c1 + 1.6, c2 - 0.1, 0.3), { col: SN.babyD, size: 44 });
      out += tag(shx + 40, shy - 30, 1420, 430, 'もう ちいさな からが ある', win(t, c2 + 0.8, c3 - 0.2, 0.3), { col: SN.babyD, size: 44 });
    }
    out += tag(bx - 20 * sc, by - 180 * sc, 1300, 300, 'すきとおった、うすい から', prog(t, c3 + 4.6, 0.3), { col: SN.babyD, size: 44 });
    out += kidShow('S', t, 1740, 846, { s: 0.5, start: cue(4) - 0.9, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 5. からの 材料は カルシウム。土の 上の たまごは まわりから もらえない。親が 体に ためた カルシウムを たまごの からに つける
const CAS = Array.from({ length: 22 }, (_, i) => [80 + rnd(i, 61) * 1760, 470 + rnd(i, 62) * 330]);
SCENES.push({
  id: 'calcium',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), GY = 380, CX = 1240, CY = 620;
    let out = '';
    const aO = 1 - prog(t, c1 - 0.5, 0.5);
    if (aO > 0) {
      let a = PAPER + topBadge();
      const SX = 640, SY = 470, unit = 250 / Math.pow(SPW, 3.3);
      a += pop(shell(0, 0, unit, 3.3 * TAU, { line: 7 }), t, 0.2, SX, SY);
      for (let i = 0; i < 12; i++) { const f = ((t * 0.35 + i / 12) % 1), an = i * 2.4 + t * 0.3, r = lerp(420, 150, eio(f)); a += caDot(SX + Math.cos(an) * r, SY + Math.sin(an) * r * 0.8, 14, prog(t, c0 + 0.6, 0.4) * Math.min(1, f * 6, (1 - f) * 4)); }
      a += pop(text(0, 0, 'からの ざいりょうは', { size: 56, w: 900 }), t, c0 + 0.3, 1380, 380);
      a += pop(caDot(-200, 0, 26) + g(badge('カルシウム', { fill: SN.caD, size: 64, pad: 44 }), { x: 40 }), t, c0 + 1.0, 1400, 500);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.4, 0.5);
    if (bO > 0) {
      let b = soilBg(GY, 'so2') + chamber(CX, CY, GY);
      const coat = eo(prog(t, c2 + 3.4, 3.0)), no = win(t, c1 + 0.6, c2 - 0.2, 0.3), give = prog(t, c2 + 1.6, 0.6);
      EGGP.slice(0, 9).forEach(([dx, dy]) => { b += eggBall(CX + dx * 1.1, CY + dy * 1.1 + 10, 34, coat); });
      // まわりの 土の カルシウム（たまごには 入って こられない）
      CAS.forEach(([x, y], i) => {
        if (Math.hypot(x - CX, (y - CY) * 1.6) < 300) return;
        b += caDot(x + Math.sin(t * 1.3 + i) * 5, y + Math.cos(t * 1.1 + i * 2) * 5, 11, 0.9);
      });
      [[-1, -0.1], [1, -0.2], [-0.8, 0.9], [0.9, 0.8]].forEach(([ux, uy], i) => {
        const f = (t * 0.6 + i * 0.25) % 1, d = 330 - Math.sin(f * Math.PI) * 70, x = CX + ux * d, y = CY + uy * d * 0.55;
        b += caDot(x, y, 12, no) + g(cross(CX + ux * 250, CY + uy * 250 * 0.55, 0.45), { o: no * clamp(Math.sin(f * Math.PI) * 2 - 0.6) });
      });
      b += lab(CX - 500, CY + 30, 'まわりからは もらえない', no, { col: C.red, size: 44 });
      // 親（体に ためた カルシウム）
      const pO = prog(t, c2 - 0.3, 0.5), px = lerp(560, 980, eio(prog(t, c2 - 0.3, 1.6)));
      if (pO > 0) {
        b += snail(px, GY + 4, 1.0, { t, lip: 1, o: pO });
        const store = [[-60, -150], [-10, -190], [20, -130], [-30, -100], [60, -30], [0, -22], [-70, -20], [110, -40]];
        store.forEach(([dx, dy], i) => { b += caDot(px + dx, GY + 4 + dy + Math.sin(t * 3 + i) * 3, 10, pO * prog(t, c2 + 0.4 + i * 0.08, 0.3)); });
        // 親から たまごへ
        if (give > 0) for (let i = 0; i < 7; i++) {
          const f = (t * 0.45 + i / 7) % 1, P0 = [px + 100, GY - 20], P1 = [CX + 2, GY + 30], P2 = [CX, CY - 40];
          const q = f < 0.4 ? [lerp(P0[0], P1[0], f / 0.4), lerp(P0[1], P1[1], f / 0.4) - Math.sin(f / 0.4 * Math.PI) * 40] : [lerp(P1[0], P2[0], (f - 0.4) / 0.6) + Math.sin(i * 2.1) * 60 * (f - 0.4), lerp(P1[1], P2[1], (f - 0.4) / 0.6)];
          b += caDot(q[0], q[1], 11, give * Math.min(1, f * 8, (1 - f) * 6));
        }
        b += tag(px - 20, GY - 150, 560, 150, 'おやが からだに ためた カルシウム', prog(t, c2 + 1.0, 0.3), { col: SN.caD, size: 42 });
        b += tag(CX + 150, CY + 20, 1560, 480, 'たまごの からに つける', prog(t, c2 + 4.2, 0.3), { col: SN.caD, size: 42 });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 口の ふちに 新しい からを 足して 大きく なる。だから、うずの まん中が いちばん 古い
SCENES.push({
  id: 'grow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c2 = cue(2), e2 = cueE(2), c3 = cue(3);
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, c1 - 0.5, 0.5);
    if (aO > 0) {
      let a = `<rect x="200" y="640" width="1520" height="16" rx="8" fill="${SN.leafD}" opacity="0.5"/>`;
      a += pop(snail(0, 0, 0.42, { t, baby: true, turns: 1.3 }), t, c0 + 0.2, 520, 640) + pop(snail(0, 0, 1.25, { t: t + 1, lip: 1 }), t, c0 + 1.6, 1320, 640);
      a += g(arrow2(680, 520, 980, 520, C.ochre, 14), { o: prog(t, c0 + 1.0, 0.4) }) + pop(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), t, c0 + 2.2, 830, 420);
      a += lab(520, 730, 'うまれた ばかり', prog(t, c0 + 0.6, 0.3), { col: SN.babyD, size: 40 }) + lab(1320, 730, 'おとな', prog(t, c0 + 2.0, 0.3), { col: SN.shellD, size: 40 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.4, 0.5);
    if (bO > 0) {
      const SX = 640, SY = 396, unit = 262 / Math.pow(SPW, 3.4), DT = 0.15;
      // 少しずつ 足す（1回に 0.15まわり）
      const stair = (u, n) => { const uu = clamp(u, 0, n); return (Math.floor(uu) + eio(clamp((uu - Math.floor(uu)) * 2))) * DT; };
      const n1 = 4, n2 = 10, u1 = (t - c1 - 2.0) / ((e1 - c1 - 2.0) / n1), u2 = (t - c2 - 0.3) / ((e2 - c2 - 0.6) / n2);
      const turns = 1.3 + stair(u1, n1) + stair(u2, n2), thEnd = turns * TAU, phiAp = 0.9 + (turns - 1.3) * TAU;
      const pulse = Math.max(u1 > 0 && u1 < n1 ? 1 - ((u1 % 1) * 2) : 0, u2 > 0 && u2 < n2 ? 1 - ((u2 % 1) * 2) : 0);
      let b = shell(SX, SY, unit, thEnd, { phiAp, mantle: 1, fresh: turns > 1.31 ? DT * TAU : 0, line: 6 });
      // 足した ところが ひかる
      const [ox, oy] = spPt(SX, SY, unit, thEnd, phiAp - thEnd), R = spR(unit, thEnd), ux = Math.cos(phiAp), uy = Math.sin(phiAp);
      if (pulse > 0) b += sparkle(ox - ux * R * 0.2, oy - uy * R * 0.2, 30 * pulse + 8, pulse, '#fff7c9');
      out += g(b, { o: bO });
      const mx = ox - ux * R * 0.3 - uy * 10, my = oy - uy * R * 0.3 + ux * 10;
      out += tag(mx, my, 1400, 250, 'からを つくる まく', win(t, c1 + 0.6, c2 - 0.2, 0.3) * bO, { col: SN.mantle, size: 44 });
      out += tag(ox, oy, 1400, 250, 'くちの ふちに たす', win(t, c2 + 0.4, c3 - 0.2, 0.3), { col: SN.shellD, size: 44 });
      out += g(chipsRow([['もも色：たまごの なかで できた から', SN.babyD]], t, 640, 716, { start: c1 + 0.3, size: 32 }) + chipsRow([['ちゃいろ：あとから たした から', SN.shellD]], t, 640, 780, { start: c1 + 3.0, size: 32 }), { o: bO });
      // まん中が いちばん 古い
      const mO = prog(t, c3 + 1.0, 0.4);
      if (mO > 0) {
        const rb = spR(unit, TB) * 1.06;
        out += `<circle cx="${SX}" cy="${SY}" r="${rb + Math.sin(t * 5) * 5}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="20 14" opacity="${mO}"/>`;
        out += tag(SX + rb * 0.7, SY - rb * 0.7, 1400, 250, 'まんなかが いちばん ふるい', mO, { col: C.red, size: 44 });
        out += tag(ox, oy, 1380, 380, 'ふちが いちばん あたらしい', win(t, c3 + 3.4, cue(4) - 0.3, 0.3), { col: SN.shellD, size: 40 });
      }
      out += kidShow('B', t, 1740, 846, { s: 0.5, start: cue(4) - 0.9, n: 0, side: 'left', size: 40 });
    }
    return out;
  },
});

// 7. からは ひろった 入れものでは ない。筋肉で 体と つながった 体の 一部。生まれた あとの カルシウムは 自分で とる
SCENES.push({
  id: 'body',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e2 = cueE(2);
    let out = PAPER + topBadge();
    // A：ひろった 入れものでは ない
    const aO = 1 - prog(t, c1 - 0.5, 0.5);
    if (aO > 0) {
      const unit = 150 / Math.pow(SPW, 3.0);
      let a = `<rect x="360" y="640" width="1200" height="16" rx="8" fill="${SN.leafD}" opacity="0.5"/>`;
      a += pop(shell(0, 0, unit, 3.0 * TAU, { phiAp: 2.4 }) + `<ellipse cx="-96" cy="96" rx="34" ry="46" fill="#5a4030" transform="rotate(40 -96 96)"/>`, t, c0 + 0.2, 1180, 490);
      a += lab(1180, 730, 'からっぽの から', prog(t, c0 + 0.5, 0.3), { col: SN.shellD, size: 40 });
      a += g(`<path d="M 600 560 Q 820 420 1010 540" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-dasharray="26 18" stroke-linecap="round"/><path d="M 1010 540 L 968 532 M 1010 540 L 992 500" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round"/>`, { o: prog(t, c0 + 0.9, 0.4) });
      a += `<ellipse cx="560" cy="600" rx="120" ry="40" fill="${SN.body}" stroke="${SN.bodyD}" stroke-width="5"/>` + ctext(560, 730, 'ひろって はいる？', { size: 40, w: 900, fill: C.muted });
      a += g(cross(960, 440, 2.0), { o: prog(t, c0 + 1.8, 0.25), s: 1 });
      a += pop(badge('ひろった いれものでは ない', { fill: C.red, size: 50, pad: 40 }), t, c0 + 2.0, 960, 240);
      out += g(a, { o: aO });
    }
    // B：筋肉で つながった 体の 一部
    const bO = win(t, c1 - 0.4, c2 - 0.3, 0.45);
    if (bO > 0) {
      const mk = prog(t, c1 + 0.5, 0.6);
      let b = `<rect x="360" y="700" width="1200" height="16" rx="8" fill="${SN.leafD}" opacity="0.5"/>`;
      b += snail(900, 700, 1.7, { t, lip: 1, shellO: lerp(1, 0.45, mk), muscle: mk });
      b += tag(900 + 40 * 1.7, 700 - 124 * 1.7, 470, 280, 'きんにくで つながって いる', prog(t, c1 + 1.2, 0.3), { col: SN.muscle, size: 44 });
      b += pop(badge('からは からだの いちぶ', { fill: C.accent, size: 54, pad: 44 }), t, c1 + 2.4, 1440, 250);
      out += g(b, { o: bO });
    }
    // C：生まれた あとの カルシウムは、葉っぱ・土・石から 自分で とる
    const cO = prog(t, c2 - 0.3, 0.5);
    if (cO > 0) {
      const GY2 = 640, D = e2 - c2, items = [[560, 'はっぱ'], [960, 'つち'], [1360, 'いし']];
      let c = `<rect x="0" y="${GY2}" width="1920" height="${1080 - GY2}" fill="#cfe8c4"/><rect x="0" y="${GY2}" width="1920" height="10" fill="${SN.leafD}" opacity="0.35"/>`;
      c += leafShape(560, GY2 - 16, 0.42, -8) + `<circle cx="640" cy="${GY2 - 40}" r="${22 * prog(t, c2 + D * 0.2, 0.5)}" fill="#cfe8c4"/><circle cx="668" cy="${GY2 - 22}" r="${16 * prog(t, c2 + D * 0.25, 0.5)}" fill="#cfe8c4"/>`;
      c += `<path d="M 850 ${GY2} Q 960 ${GY2 - 110} 1070 ${GY2} Z" fill="${SN.soil}" stroke="${SN.soilD}" stroke-width="5"/>`;
      c += `<path d="M 1270 ${GY2} L 1290 ${GY2 - 80} L 1350 ${GY2 - 116} L 1430 ${GY2 - 92} L 1456 ${GY2} Z" fill="${SN.stone}" stroke="${SN.stoneD}" stroke-width="5" stroke-linejoin="round"/>` + g(`<path d="M 1300 ${GY2 - 60} l 26 10 M 1306 ${GY2 - 42} l 30 10 M 1300 ${GY2 - 24} l 26 8" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`, { o: prog(t, c2 + D * 0.78, 0.4) });
      items.forEach(([x, s], i) => { c += lab(x, GY2 + 80, s, prog(t, c2 + 0.3 + i * 0.3, 0.3), { col: [SN.leafD, SN.soilD, SN.stoneD][i], size: 44 }); });
      // カタツムリが 右へ 進みながら、口から とる
      const sx = lerp(230, 1210, eio(prog(t, c2 + 0.3, D * 0.82)));
      c += snail(sx, GY2 + 2, 0.72, { t, turns: 2.4, happy: true });
      items.forEach(([x], i) => {
        const near = clamp(1 - Math.abs((sx + 130) - (x - 40)) / 150);
        if (near > 0) for (let j = 0; j < 3; j++) { const f = (t * 1.6 + j / 3) % 1; c += caDot(lerp(x - 10, sx + 122, f), lerp(GY2 - 50, GY2 - 46, f) - Math.sin(f * Math.PI) * 30, 9, near * Math.min(1, f * 6, (1 - f) * 6)); }
      });
      c += pop(caDot(-170, 0, 20) + text(-136, 2, 'カルシウムを じぶんで とる', { size: 48, w: 900, anchor: 'start', fill: SN.caD }), t, c2 + 1.0, 800, 260);
      out += g(c, { o: cO }) + (cO > 0.5 ? topBadge() : '');
    }
    return out;
  },
});

// 8. 大人に なると、口の ふちが くるんと そりかえる
SCENES.push({
  id: 'adult',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), CXc = 540, AXc = 1380, GY = 760;
    let out = PAPER + `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="#cfe8c4"/><rect x="0" y="${GY}" width="1920" height="10" fill="${SN.leafD}" opacity="0.35"/>` + topBadge();
    const lipK = eo(prog(t, c0 + 3.6, 1.6));
    out += pop(snail(0, 0, 0.6, { t, turns: 2.5, dir: 1 }), t, 0.2, 200, GY + 2) + pop(snail(0, 0, 0.8, { t: t + 1, lip: lipK, dir: -1 }), t, 0.5, 1745, GY + 2);
    out += g(`<line x1="240" y1="${GY - 110}" x2="${CXc - 110}" y2="540" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round"/><line x1="1690" y1="${GY - 130}" x2="${AXc + 110}" y2="520" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round"/>`, { o: prog(t, c0 + 1.0, 0.4) });
    // 口の ふちを 大きく うつす
    const zoom = (cx, id, lip, turns, col) => {
      const R = 210, unit = 330 / Math.pow(SPW, turns), phiAp = 0.5;
      // 口の ふちの 外がわの 点が、まるの まん中に 来るように
      const sx = cx - Math.cos(phiAp) * 330 * 0.78, sy = 400 - Math.sin(phiAp) * 330 * 0.78;
      return `<circle cx="${cx}" cy="400" r="${R + 10}" fill="#fff" filter="url(#shadow)"/><clipPath id="${id}"><circle cx="${cx}" cy="400" r="${R}"/></clipPath><g clip-path="url(#${id})"><rect x="${cx - R}" y="${400 - R}" width="${R * 2}" height="${R * 2}" fill="#eef6ea"/>` +
        `<path d="M ${cx - 40} ${400 + 60} Q ${cx + 80} ${400 + 40} ${cx + R + 40} ${400 + 150} L ${cx + R + 40} ${400 + R + 20} L ${cx - 80} ${400 + R + 20} Z" fill="${SN.body}" stroke="${SN.bodyD}" stroke-width="6"/>` +
        shell(sx, sy, unit, turns * TAU, { phiAp, lip, line: 8 }) + `</g><circle cx="${cx}" cy="400" r="${R}" fill="none" stroke="${col}" stroke-width="8"/>`;
    };
    out += pop(g(zoom(0, 'adz1', 0, 2.5, SN.babyD), { y: -400 }), t, c0 + 0.6, CXc + 60, 400) + pop(g(zoom(0, 'adz2', lipK, 3.3, SN.shellD), { y: -400 }), t, c0 + 1.0, AXc - 60, 400);
    out += pop(badge('こども', { fill: SN.babyD, size: 46, pad: 36 }), t, c0 + 0.8, CXc + 60, 140) + pop(badge('おとな', { fill: SN.shellD, size: 46, pad: 36 }), t, c0 + 1.2, AXc - 60, 140);
    out += lab(CXc + 60, 668, 'ふちが うすくて まっすぐ', prog(t, c0 + 2.2, 0.3), { col: SN.babyD, size: 40 });
    out += lab(AXc - 60, 668, 'ふちが くるんと そりかえる', prog(t, c0 + 4.4, 0.3), { col: SN.shellD, size: 40 });
    if (lipK > 0 && lipK < 1) out += sparkle(AXc - 60 + 30, 400 + 20, 40 * Math.sin(lipK * Math.PI), Math.sin(lipK * Math.PI), '#fff7c9');
    out += pop(text(0, 0, 'くちの', { size: 46, w: 900, fill: C.ochre }) + text(0, 62, 'ふちで', { size: 46, w: 900, fill: C.ochre }) + text(0, 124, 'わかる！', { size: 46, w: 900, fill: C.ochre }), t, c1 + 1.0, 960, 340);
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NXc = -620, as = OPTS[0][1];
      let a = pop(card(1420, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NXc, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1180, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['たまごの なかで から づくり', SN.babyD], ['からを せおって うまれる', C.accent], ['くちの ふちに たして おおきく', SN.shellD]], t, 960, 560, { start: 2.6, step: 1.5, size: 38, gap: 22 });
      const u0 = 50 / Math.pow(SPW, 1.3);
      a += pop(`<circle r="76" fill="${SN.egg}" stroke="${SN.eggD}" stroke-width="7"/>` + snail(-4, 44, 0.3, { baby: true, turns: 1.3, stalk: 0.6 }), t, 2.6, 380, 700) + pop(snail(0, 50, 0.5, { t, baby: true, turns: 1.3 }), t, 4.1, 940, 700) + pop(snail(0, 56, 0.6, { t, lip: 1 }), t, 5.6, 1500, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 172);
      const ui = 30 / Math.pow(SPW, 3.0), spIc = shell(0, 0, ui, 3.0 * TAU, { line: 3 }), lipIc = `<path d="M -26 20 Q -6 -30 26 -26 Q 40 -24 34 -8" fill="none" stroke="${SN.shellD}" stroke-width="9" stroke-linecap="round"/>`;
      const items = [
        [g(eyeIcon(0.3)), [['あめあがりに カタツムリを みつけたら、', cue(1)], ['さわらずに、からを みて みよう', cue(1)]], C.ink],
        [spIc, [['うずの まんなかが、', cue(2)], ['あかちゃんの ときの から', cue(2)]], C.ink],
        [lipIc, [['くちの ふちは、まっすぐ？', cue(3)], ['それとも、そりかえって いる？', cue(3)]], C.ink],
        [warnIcon(0.5), [['さわったら、よく てを あらおう。', cue(4)], ['くちには、ぜったいに いれない', cue(4)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 950, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 306 + i * 132;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - 26 + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① さわらずに 見る
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#e6f5f0"/><ellipse cx="60" cy="230" rx="420" ry="150" fill="${SN.leaf}" stroke="${SN.leafD}" stroke-width="6"/>` + dew(-150, 120, 14) + dew(220, 130, 11);
        q += snail(70, 84, 0.62, { t, lip: 1 });
        q += `<g transform="translate(-226 190) scale(0.34)">${sister(NOW.t, { pose: 'stand', look: [8, -2], eyes: 'wide' })}</g>`;
        q += ctext(-150, -140, 'みるだけ', { size: 40, w: 900, fill: C.accent });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② うずの まん中
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        const u2 = 150 / Math.pow(SPW, 3.3), rb = spR(u2, TB) * 1.1;
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fff"/>` + shell(-70, 10, u2, 3.3 * TAU, { line: 5 });
        q += `<circle cx="-70" cy="10" r="${rb + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 10"/><line x1="${-70 + rb * 0.72}" y1="${10 - rb * 0.72}" x2="92" y2="-84" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>`;
        q += ctext(170, -136, 'あかちゃんの', { size: 34, w: 900, fill: C.red }) + ctext(170, -92, 'ときの から', { size: 34, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ 口の ふち
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        const u3 = 84 / Math.pow(SPW, 3.0);
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fff"/>`;
        q += shell(-150, -30, u3, 3.0 * TAU, { line: 4, phiAp: 0.5 }) + shell(130, -30, u3, 3.0 * TAU, { line: 4, phiAp: 0.5, lip: 1 });
        q += `<circle cx="${-150 + 74}" cy="${-30 + 40}" r="34" fill="none" stroke="${SN.babyD}" stroke-width="6"/><circle cx="${130 + 84}" cy="${-30 + 44}" r="40" fill="none" stroke="${C.red}" stroke-width="6"/>`;
        q += ctext(-150, 110, 'まっすぐ', { size: 36, w: 900, fill: SN.babyD }) + ctext(-150, 152, '→ こども', { size: 32, w: 900, fill: SN.babyD }) + ctext(140, 110, 'そりかえる', { size: 36, w: 900, fill: C.red }) + ctext(140, 152, '→ おとな', { size: 32, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p3 });
      }
      // ④ 手を あらう
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#e8f4fb"/>`;
        q += `<path d="M -40 -190 L -40 -120 Q -40 -96 -16 -96 L 20 -96" fill="none" stroke="#9aa6b0" stroke-width="26" stroke-linecap="round"/>`;
        for (let i = 0; i < 5; i++) { const f = (t * 1.4 + i / 5) % 1; q += `<line x1="20" y1="${-84 + f * 110}" x2="20" y2="${-60 + f * 110}" stroke="#7fc0ea" stroke-width="12" stroke-linecap="round" opacity="${1 - f * 0.5}"/>`; }
        const hand = (x, r) => `<g transform="translate(${x} 70) rotate(${r})"><rect x="-44" y="-56" width="88" height="120" rx="40" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><path d="M -22 -44 L -22 -10 M 0 -48 L 0 -10 M 22 -44 L 22 -10" stroke="${CH.skinShade}" stroke-width="4" stroke-linecap="round"/></g>`;
        q += hand(-34 + Math.sin(t * 6) * 8, -24) + hand(64 - Math.sin(t * 6) * 8, 22);
        [[-90, 20, 20], [-60, -20, 14], [120, 10, 22], [100, -30, 13], [10, 130, 16], [-20, 100, 11], [60, 140, 12]].forEach(([x, y, r], i) => { q += `<circle cx="${x + Math.sin(t * 3 + i) * 5}" cy="${y + Math.cos(t * 2.4 + i) * 5}" r="${r}" fill="#fff" stroke="#9fd0ee" stroke-width="4" opacity="0.9"/>`; });
        q += ctext(-170, -130, 'てを', { size: 40, w: 900, fill: C.red }) + ctext(-170, -82, 'あらう', { size: 40, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 846, { s: 0.62, start: cue(1) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「かたつむりの さいしょの から」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
