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
const TOPIC = 'あかちゃんのほね';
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
// みのまわり図鑑 動画「赤ちゃんの骨は、大人より多いってほんと？」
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


const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
// ---------- この動画の色と絵 ----------
// 色の約束：かたい ほね＝クリームいろ、なんこつ＝みずいろ、あたまの すきま＝ピンク
const BB = { bone: '#fbf3e2', boneD: '#bfa878', cart: '#bfe3f0', cartD: '#5fa5c4', skin: '#f7d6c0', skinD: '#e3b79b', sil: '#f1ddd0', gap: '#f0a090', womb: '#f9d5d0', wombD: '#e79a94' };
// ほね1本（よこむき、原点は まんなか。len は りょうはしの こぶの まんなか まで）
const boneP = (len, w, col = BB.bone, ed = BB.boneD) => {
  const r = w * 0.6, sw = Math.max(1.5, w * 0.13);
  const sh = st => [-1, 1].map(a => [-1, 1].map(b => `<circle cx="${f1(a * len / 2)}" cy="${f1(b * w * 0.4)}" r="${f1(r)}" ${st}/>`).join('')).join('') + `<rect x="${f1(-len / 2)}" y="${f1(-w / 2)}" width="${f1(len)}" height="${f1(w)}" ${st}/>`;
  return sh(`fill="${ed}" stroke="${ed}" stroke-width="${f1(sw * 2)}"`) + sh(`fill="${col}"`);
};
// (x1,y1)→(x2,y2) に n本に わけた ほね
function segB(x1, y1, x2, y2, w, n = 1) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, gp = n > 1 ? w * 0.9 : 0, pl = (L - gp * (n - 1)) / n;
  let o = '';
  for (let i = 0; i < n; i++) o += `<g transform="translate(${f1(-L / 2 + pl / 2 + i * (pl + gp))} 0)">${boneP(Math.max(2, pl - w * 1.2), w)}</g>`;
  return `<g transform="translate(${f1((x1 + x2) / 2)} ${f1((y1 + y2) / 2)}) rotate(${f1(a)})">${o}</g>`;
}
const limb = (p, w, c) => `<path d="M${p.map(q => q[0] + ' ' + q[1]).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// おとな（原点は あしもと、せの たかさ 560）。sk: 0 ふく → 1 からだの なかの ほね
const AD = { sh: [66, -425], el: [88, -345], ha: [98, -262], hip: [30, -272], kn: [33, -150], ft: [35, -24] };
function adult(t, { sk = 0 } = {}) {
  const m = ([x, y], s) => [x * s, y];
  const shape = (c) => {
    let o = '';
    [-1, 1].forEach(s => { o += limb([m(AD.hip, s), m(AD.kn, s), m(AD.ft, s)], 46, c.leg) + `<ellipse cx="${s * 42}" cy="-12" rx="34" ry="15" fill="${c.shoe}"/>`; });
    [-1, 1].forEach(s => { o += limb([m(AD.sh, s), m(AD.el, s), m(AD.ha, s)], 36, c.arm) + `<circle cx="${s * 99}" cy="-250" r="20" fill="${c.hand}"/>`; });
    o += `<rect x="-70" y="-448" width="140" height="196" rx="34" fill="${c.shirt}"/><rect x="-16" y="-470" width="32" height="40" fill="${c.hand}"/>`;
    o += `<circle cx="0" cy="-505" r="52" fill="${c.hand}"/>`;
    return o;
  };
  let o = '';
  if (sk < 1) {
    let a = shape({ leg: '#4a5a6e', shoe: '#3a3f44', arm: '#6f9fbc', hand: BB.skin, shirt: '#6f9fbc' });
    a += `<path d="M -52 -512 Q -56 -566 0 -566 Q 56 -566 52 -512 Q 30 -540 0 -540 Q -30 -540 -52 -512 Z" fill="#4b3226"/>`;
    o += g(a, { o: 1 - sk });
  }
  if (sk > 0) {
    let b = shape({ leg: BB.sil, shoe: BB.sil, arm: BB.sil, hand: BB.sil, shirt: BB.sil });
    b += `<ellipse cx="0" cy="-508" rx="38" ry="40" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="3"/><path d="M -22 -474 Q 0 -456 22 -474" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="3"/>`;
    b += segB(0, -440, 0, -290, 13, 1);
    [-400, -372, -344].forEach(y => { [-1, 1].forEach(s => { b += `<path d="M ${s * 6} ${y} Q ${s * 52} ${y - 8} ${s * 48} ${y + 20}" fill="none" stroke="${BB.boneD}" stroke-width="11" stroke-linecap="round"/><path d="M ${s * 6} ${y} Q ${s * 52} ${y - 8} ${s * 48} ${y + 20}" fill="none" stroke="${BB.bone}" stroke-width="7" stroke-linecap="round"/>`; }); });
    b += `<path d="M -46 -288 Q 0 -262 46 -288 Q 40 -256 0 -250 Q -40 -256 -46 -288 Z" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="3"/>`;
    [-1, 1].forEach(s => {
      b += segB(s * AD.sh[0], AD.sh[1] + 6, s * AD.el[0], AD.el[1] - 4, 11, 1) + segB(s * AD.el[0], AD.el[1] + 8, s * AD.ha[0], AD.ha[1], 9, 1);
      b += segB(s * AD.hip[0], AD.hip[1] + 14, s * AD.kn[0], AD.kn[1] - 6, 14, 1) + segB(s * AD.kn[0], AD.kn[1] + 10, s * AD.ft[0], AD.ft[1] - 8, 12, 1);
    });
    o += g(b, { o: sk });
  }
  o += chEyes(0, -506, 18, t, 'open', [0, 0], 4) + `<path d="M -10 -482 Q 0 -474 10 -482" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round" opacity="${1 - sk * 0.5}"/>`;
  return o;
}
// あかちゃん（原点は おしり、たかさ 285。おすわり）。sk: 0 → 1 からだの なかの ほね
const BA = { sh: [46, -128], el: [86, -100], ha: [110, -134], hip: [30, -40], kn: [80, -20], ft: [116, -44] };
function baby(t, { sk = 0, eyes = 'open', mouth = 'smile' } = {}) {
  const m = ([x, y], s) => [x * s, y];
  const shape = c => {
    let o = '';
    [-1, 1].forEach(s => { o += limb([m(BA.hip, s), m(BA.kn, s), m(BA.ft, s)], 40, c); o += limb([m(BA.sh, s), m(BA.el, s), m(BA.ha, s)], 32, c); });
    o += `<ellipse cx="0" cy="-88" rx="62" ry="72" fill="${c}"/><circle cx="0" cy="-205" r="82" fill="${c}"/>`;
    return o;
  };
  let o = '';
  if (sk < 1) o += g(shape(BB.skin) + `<path d="M -60 -66 Q 0 -44 60 -66 Q 62 -18 0 -14 Q -62 -18 -60 -66 Z" fill="#fff" stroke="#d9d2c0" stroke-width="3"/>` +
    `<path d="M -6 -286 q 4 -22 22 -16 q -14 4 -10 18" fill="none" stroke="#6b4a3a" stroke-width="7" stroke-linecap="round"/>`, { o: 1 - sk });
  if (sk > 0) {
    let b = shape(BB.sil);
    // あたま：いちまいでは なく、わかれて いる
    b += `<circle cx="0" cy="-210" r="64" fill="${BB.gap}" opacity="0.7"/>`;
    b += `<path d="M -5 -274 A 64 64 0 0 0 -63 -216 L -5 -216 Z" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="2.5"/><path d="M 5 -274 A 64 64 0 0 1 63 -216 L 5 -216 Z" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="2.5"/>`;
    b += `<path d="M -63 -206 A 64 64 0 0 0 -5 -147 L -5 -206 Z" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="2.5"/><path d="M 63 -206 A 64 64 0 0 1 5 -147 L 5 -206 Z" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="2.5"/>`;
    b += segB(0, -138, 0, -40, 9, 6);
    [-118, -98, -78].forEach(y => { [-1, 1].forEach(s => { b += segB(s * 8, y, s * 30, y + 2, 6, 1) + segB(s * 34, y + 3, s * 50, y + 12, 6, 1); }); });
    [-1, 1].forEach(s => { b += segB(s * 8, -34, s * 22, -30, 8, 1); });
    [-1, 1].forEach(s => {
      b += segB(s * BA.sh[0], BA.sh[1], s * BA.el[0], BA.el[1], 8, 3) + segB(s * (BA.el[0] + 4), BA.el[1] - 6, s * BA.ha[0], BA.ha[1], 7, 3);
      b += segB(s * BA.hip[0], BA.hip[1], s * BA.kn[0], BA.kn[1], 10, 3) + segB(s * (BA.kn[0] + 6), BA.kn[1] - 4, s * BA.ft[0], BA.ft[1], 9, 3);
    });
    o += g(b, { o: sk });
  }
  if (sk < 0.6) o += g(chEyes(0, -200, 30, t, eyes, [0, 0], 2) + chMouth(0, -170, t, mouth) + `<circle cx="-50" cy="-176" r="13" fill="${CH.cheek}" opacity="0.8"/><circle cx="50" cy="-176" r="13" fill="${CH.cheek}" opacity="0.8"/>`, { o: 1 - sk / 0.6 });
  return o;
}
// よこから みた あかちゃん（原点は からだの まんなか、あたまが みぎ）。k: 0 まっすぐ → 1 まるく なる
function sideBaby(t, k, { bones = 1, st = 0 } = {}) {
  const N = 7, seg = 44; let pts = [[0, 0]], hd = [];
  for (let i = 1; i <= N; i++) { const a = Math.PI - k * 0.4 * (i - 0.5); hd.push(a); pts.push([pts[i - 1][0] + Math.cos(a) * seg, pts[i - 1][1] + Math.sin(a) * seg]); }
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  pts = pts.map(p => [p[0] - mx, p[1] - my]);
  const P = pts.map(p => [f1(p[0]), f1(p[1])]);
  const aE = Math.PI - k * 0.4 * N, la = st ? aE - 0.12 : aE - 1.0 - k * 1.5, ka = st ? la + 0.1 : la - 0.5 + k * 2.0;       // あし
  const L0 = pts[N - 1], L1 = [L0[0] + Math.cos(la) * 96, L0[1] + Math.sin(la) * 96], L2 = [L1[0] + Math.cos(ka) * 84, L1[1] + Math.sin(ka) * 84];
  const aa = st ? Math.PI - 0.25 : Math.PI * 0.5 - k * 0.9, A0 = pts[2], A1 = [A0[0] + Math.cos(aa) * 84, A0[1] + Math.sin(aa) * 84];
  let o = limb([L0, L1, L2].map(p => [f1(p[0]), f1(p[1])]), 44, BB.skinD);
  o += limb(P.slice(1), 124, BB.skin);
  // あたま（かおは おなかの がわ）
  const H = [pts[0][0] + 26, pts[0][1] + k * 10];
  o += `<circle cx="${f1(H[0])}" cy="${f1(H[1])}" r="84" fill="${BB.skin}"/>`;
  if (bones > 0) { let b = ''; for (let i = 1; i < N; i++) b += `<g transform="translate(${P[i + 1][0]} ${P[i + 1][1]}) rotate(${f1(hd[i] * 180 / Math.PI + 90)})">${boneP(20, 13)}</g>`; o += g(b, { o: bones }); }
  o += limb([A0, A1].map(p => [f1(p[0]), f1(p[1])]), 34, BB.skinD) + `<circle cx="${f1(A1[0])}" cy="${f1(A1[1])}" r="20" fill="${BB.skinD}"/>`;
  o += `<path d="M ${f1(H[0] + 14)} ${f1(H[1] + 22)} q 14 12 28 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(H[0] + 2)}" cy="${f1(H[1] + 44)}" r="12" fill="${CH.cheek}" opacity="0.8"/>`;
  o += `<path d="M ${f1(H[0] - 20)} ${f1(H[1] - 80)} q 14 -20 30 -8" fill="none" stroke="#6b4a3a" stroke-width="7" stroke-linecap="round"/>`;
  return o;
}
// うえから みた あかちゃんの あたま（原点は まんなか、うえが まえ）。cl: 0 すきまが あいて いる → 1 とじた。hl: すきまを ひからせる
function skullTop(t, { n = 5, cl = 0, hl = 0, sq = 0, peko = 0 } = {}) {
  const gp = lerp(13, 1.5, cl), RX = 236, RY = 286;
  const polys = [
    [[-320, -330], [-gp, -330], [-gp, -90 - gp], [-320, -90 - gp]],
    [[320, -330], [gp, -330], [gp, -90 - gp], [320, -90 - gp]],
    [[-gp, -90 + gp], [-gp, 118 - gp], [-250 - 0.67 * gp, 345 - 0.74 * gp], [-330, 345], [-330, -90 + gp]],
    [[gp, -90 + gp], [gp, 118 - gp], [250 + 0.67 * gp, 345 - 0.74 * gp], [330, 345], [330, -90 + gp]],
    [[0, 120 + 1.4 * gp], [-262, 358 + 1.4 * gp], [262, 358 + 1.4 * gp]],
  ];
  const gapC = mix(BB.gap, '#ff6a4a', hl * (0.5 + 0.5 * Math.sin(t * 6)));
  let o = `<ellipse cx="-246" cy="20" rx="26" ry="44" fill="${BB.skin}" stroke="${BB.skinD}" stroke-width="5"/><ellipse cx="246" cy="20" rx="26" ry="44" fill="${BB.skin}" stroke="${BB.skinD}" stroke-width="5"/><ellipse cx="0" cy="-292" rx="30" ry="26" fill="${BB.skin}" stroke="${BB.skinD}" stroke-width="5"/>`;
  o += `<ellipse rx="${RX + 16}" ry="${RY + 16}" fill="${BB.skin}" stroke="${BB.skinD}" stroke-width="5"/>`;
  o += `<clipPath id="skc"><ellipse rx="${RX}" ry="${RY}"/></clipPath><g clip-path="url(#skc)"><rect x="-300" y="-300" width="600" height="600" fill="${gapC}" opacity="${f2(clamp(n))}"/>`;
  polys.forEach((p, i) => { const k = back(clamp(n - i)); if (k > 0) o += `<path d="M${p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}Z" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="4" stroke-linejoin="round" opacity="${f2(clamp(n - i))}"/>`; });
  // せんもん
  const d1 = lerp(54, 0, cl) * (1 + peko * 0.12 * Math.sin(t * 9)), d2 = lerp(34, 0, cl);
  if (d1 > 1) o += `<path d="M 0 ${f1(-90 - d1 * 1.25)} L ${f1(d1)} -90 L 0 ${f1(-90 + d1 * 1.25)} L ${f1(-d1)} -90 Z" fill="${gapC}"/>`;
  if (d2 > 1) o += `<path d="M 0 ${f1(120 - d2)} L ${f1(d2 * 1.1)} ${f1(120 + d2 * 0.9)} L ${f1(-d2 * 1.1)} ${f1(120 + d2 * 0.9)} Z" fill="${gapC}"/>`;
  o += `</g>`;
  return `<g transform="scale(${f2(1 - sq * 0.09)} ${f2(1 + sq * 0.07)})">${o}</g>`;
}
const SKP = [[-110, -190], [110, -190], [-125, 40], [125, 40], [0, 215]];  // ほねの ばんごうを おく ところ
const OPTS = [['①', 'あかちゃんも おとなも おなじ'], ['②', 'あかちゃんの ほうが おおい'], ['③', 'おとなの ほうが おおい']];
const roomBg = () => `<rect width="1920" height="1080" fill="#eef3ea"/><rect y="770" width="1920" height="310" fill="#e3d3b4"/><rect y="770" width="1920" height="10" fill="#d1bf98"/>`;
const softBg = () => `<rect width="1920" height="1080" fill="#f3efe6"/>`;
// いくつかの ちいさな ほねが くっついて 1ぽんに なる（原点は まんなか）。k: 0 → 1
function fuseDemo(t, n, k, { w = 70, total = 640 } = {}) {
  const pl = total / n, sp = lerp(pl + 64, pl - 4, eio(clamp(k / 0.8))), one = prog(k, 0.8, 0.12);
  let o = '';
  if (one < 1) {
    let a = '';
    for (let i = 0; i < n - 1; i++) { const x = (i - (n - 2) / 2) * sp; a += `<rect x="${f1(x - (sp - pl) / 2 - 30)}" y="${-w * 0.36}" width="${f1(sp - pl + 60)}" height="${w * 0.72}" rx="12" fill="${BB.cart}" stroke="${BB.cartD}" stroke-width="4"/>`; }
    for (let i = 0; i < n; i++) a += `<g transform="translate(${f1((i - (n - 1) / 2) * sp)} 0)">${boneP(pl - w * 1.3, w)}</g>`;
    o += g(a, { o: 1 - one });
  }
  if (one > 0) o += g(boneP(total - w * 0.6, w * 1.12), { o: one, s: lerp(0.96, 1, back(one)) });
  return o;
}

// 1. つかみ：あかちゃんは ふにゃふにゃ、おとなは がっしり
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), BX = 860, BY = 800, AX = 1420, AY = 815;
    let out = roomBg();
    const wob = win(t, c0 + 0.3, c1, 0.4);
    out += g(`<g transform="rotate(${f1(Math.sin(t * 3.4) * 5 * wob)}) scale(${f2(1 + Math.sin(t * 6.8) * 0.03 * wob)} ${f2(1 - Math.sin(t * 6.8) * 0.03 * wob)})">${baby(t, { eyes: 'smile' })}</g>`, { x: BX, y: BY, s: 1.45, o: prog(t, 0.2, 0.3) });
    out += g(adult(t), { x: AX, y: AY, s: 0.95, o: prog(t, c1 - 0.2, 0.35) });
    out += burst(BX, 270, 'ふにゃふにゃ', t, cueF(0, 0.5), { col: '#c9634e', size: 56, end: c3 + 0.1 });
    out += burst(AX + 260, 245, 'がっしり', t, cueF(1, 0.5), { col: C.blueUi, size: 50, end: c3 + 0.1 });
    out += kidShow('S', t, 210, 838, { s: 0.55, start: 0.4, n: 0, look: [6, -2] });
    out += lab(1130, 170, 'ほねの かずは、どっちが おおい？', prog(t, c3 + 0.4, 0.3), { col: C.redUi, size: 50 });
    out += pop(bigQ(120), t, cueF(3, 0.4), BX + 190, 420) + pop(bigQ(120), t, cueF(3, 0.4) + 0.3, AX + 230, 420);
    out += topBadge();
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(`<rect width="1920" height="1080" fill="#fbeee6"/>`, { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      const T1 = (s, y, st) => g(`<text x="0" y="0" font-size="102" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${s}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T1(`あかちゃんの <tspan fill="${C.red}">ほね</tspan>は、`, 350, tt0 + 0.6);
      out += T1(`おとなより おおいって ほんと？`, 510, tt0 + 1.1);
      out += pop(g(boneP(300, 70), { r: -12 }), t, tt0 + 1.6, 960, 730);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'ほねの かずが おおいのは？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 68, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<circle r="150" fill="#fbeee6"/>` + g(boneP(150, 44), { r: -20 }), t, cue(0) + 0.5, 1680, 380);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('B', t, 1790, 845, { s: 0.55, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. かずを くらべる：おとな 206こ、あかちゃん やく275〜300こ
SCENES.push({
  id: 'count',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 300, AX = 1650, GY = 810;
    let out = softBg() + topBadge();
    out += g(adult(t, { sk: prog(t, c0 + 0.3, 0.8) }), { x: AX, y: GY, s: 1.12, o: prog(t, 0.2, 0.3) });
    out += g(baby(t, { sk: prog(t, c1 + 0.3, 0.8) }), { x: BX, y: GY - 10, s: 1.5, o: prog(t, 0.2, 0.3) });
    out += lab(BX, 250, 'あかちゃん', prog(t, 0.4, 0.3), { size: 44, col: '#c9634e' });
    out += lab(AX, 122, 'おとな', prog(t, 0.4, 0.3), { size: 44, col: C.blueUi });
    const num = (s, unit, col, pre) => (pre ? text(-tw(s, 96, 900) / 2 - 16, 14, pre, { size: 44, w: 900, fill: col, anchor: 'end' }) : '') + ctext(0, 0, s, { size: 96, w: 900, fill: col }) + text(tw(s, 96, 900) / 2 + 12, 14, unit, { size: 50, w: 900, fill: col, anchor: 'start' });
    out += pop(num('206', 'こ', C.blueUi), t, cueF(0, 0.45), 1320, 430);
    out += pop(num('275〜300', 'こ', '#c9634e', 'やく'), t, cueF(1, 0.5), 810, 430);
    out += pop(text(0, 0, '＞', { size: 90, w: 900, fill: C.ochre }), t, c2 + 0.3, 1160, 432);
    out += pop(badge('ほねの かずは、あかちゃんの ほうが おおい', { fill: C.accent, size: 44 }), t, cueF(2, 0.35), 1010, 640);
    out += g(ctext(1010, 760, '※ えは イメージです', { size: 30, w: 700, fill: C.muted }), { o: prog(t, c0 + 0.8, 0.3) });
    return out;
  },
});

// 4. なんこつ：ゴムのように だんりょくが ある → かたい ほねに かわる
SCENES.push({
  id: 'cartilage',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), X = 900, Y = 500;
    let out = softBg() + topBadge();
    out += pop(`<circle r="118" fill="#fbeee6" stroke="#d9d2c0" stroke-width="5"/>` + g(baby(t, { sk: 1 }), { y: 96, s: 0.62 }), t, 0.2, 200, 300);
    out += g(`<path d="M 300 260 L 420 330" stroke="${C.red}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>`, { o: prog(t, 0.6, 0.3) });
    // おおきな ほね1ぽん。なかの かたい ぶぶんが ひろがる
    const press = t > c1 + 0.5 && t < c3 - 0.1 ? Math.abs(Math.sin((t - c1 - 0.5) * 3.2)) : 0, bend = press * 70;
    const os = lerp(0.2, 1, eio(prog(t, c3 + 0.5, cueE(3) - c3 - 0.6))), endC = mix(BB.cart, BB.bone, prog(os, 0.88, 0.12)), endD = mix(BB.cartD, BB.boneD, prog(os, 0.88, 0.12));
    const d = `M -330 0 Q 0 ${f1(bend * 2)} 330 0`;
    let b = '';
    [-1, 1].forEach(a => [-1, 1].forEach(s => { b += `<circle cx="${a * 340}" cy="${s * 44}" r="60" fill="${endC}" stroke="${endD}" stroke-width="7"/>`; }));
    b += `<path d="${d}" fill="none" stroke="${endD}" stroke-width="124" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${endC}" stroke-width="110" stroke-linecap="round"/>`;
    [-1, 1].forEach(a => [-1, 1].forEach(s => { b += `<circle cx="${a * 340}" cy="${s * 44}" r="53" fill="${endC}"/>`; }));
    b += `<path d="${d}" fill="none" stroke="${BB.boneD}" stroke-width="110" pathLength="100" stroke-dasharray="0 ${f1(50 - os * 50)} ${f1(os * 100)} 100"/><path d="${d}" fill="none" stroke="${BB.bone}" stroke-width="${os > 0.97 ? 110 : 96}" pathLength="100" stroke-dasharray="0 ${f1(50 - os * 50 + 0.8)} ${f1(Math.max(0, os * 100 - 1.6))} 100"/>`;
    out += pop(b, t, 0.3, X, Y, { d: 0.5 });
    // おす ゆび
    const fo = win(t, c1 + 0.3, c3, 0.3);
    out += g(`<rect x="-34" y="-250" width="68" height="250" rx="34" fill="${BB.skin}" stroke="${BB.skinD}" stroke-width="5"/><path d="M -18 -22 q 18 14 36 0" fill="none" stroke="${BB.skinD}" stroke-width="4" stroke-linecap="round"/>`, { x: X, y: Y - 62 + bend - (1 - press) * 26, o: fo });
    out += tag(X - 200, Y - 30, X - 250, 250, 'なんこつ', prog(t, cueF(0, 0.55), 0.3) * (1 - prog(os, 0.75, 0.15)), { size: 48, col: BB.cartD });
    out += tag(X + 10, Y + 30, X + 150, 690, 'かたい ほね', prog(t, cueF(0, 0.3), 0.3), { size: 46, col: '#8a7440' });
    out += pop(badge('ほねの おおくは「なんこつ」から はじまる', { fill: BB.cartD, size: 44 }), t, cueF(0, 0.6), 960, 800, { end: c1 + 0.2 });
    out += pop(badge('じょうぶ ＋ ゴムのように だんりょくが ある', { fill: C.accent, size: 44 }), t, c1 + 0.4, 960, 800, { end: c3 + 0.2 });
    out += pop(badge('そだつ うちに、かたい ほねに かわる', { fill: '#8a7440', size: 44 }), t, c3 + 0.5, 960, 800);
    out += kidShow('B', t, 1660, 760, { s: 0.6, start: c2 - 0.5, n: 0, side: 'left', end: c3 + 0.6 });
    return out;
  },
});

// 5. くっついて かずが へる
SCENES.push({
  id: 'fuse',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const k1 = prog(t, c0 + 0.8, cueE(0) - c0 - 1.2), k2 = prog(t, c1 + 0.4, cueE(1) - c1 - 0.6);
    const cnt = (x, y, a, b, k, st) => pop(card(300, 120) + ctext(0, 2, k < 0.86 ? a : b, { size: 64, w: 900, fill: k < 0.86 ? BB.cartD : C.red }), t, st, x, y);
    out += pop(fuseDemo(t, 3, k1), t, c0 + 0.2, 560, 420);
    out += cnt(560, 230, '3こ', '1こ', k1, c0 + 0.4);
    out += spark(560, 420, 240 * eo(prog(k1, 0.82, 0.15)), win(k1, 0.82, 1.0, 0.06) * (t < c1 ? 1 : 0), C.yellow);
    out += pop(fuseDemo(t, 2, k2, { total: 520 }), t, c1 + 0.1, 1380, 420);
    out += cnt(1380, 230, '2こ', '1こ', k2, c1 + 0.2);
    out += pop(badge('ちいさな ほねが くっついて、おおきな 1つの ほねに', { fill: C.accent, size: 42 }), t, cueF(0, 0.5), 960, 610, { end: c2 + 0.1 });
    // かずが へる
    const ro = prog(t, c2 + 0.1, 0.4);
    if (ro > 0) {
      let r = pop(card(640, 190) + g(baby(t), { x: -230, y: 78, s: 0.5 }) + ctext(80, -44, 'あかちゃん', { size: 34, w: 700, fill: C.muted }) + ctext(80, 26, 'やく275〜300こ', { size: 48, w: 900, fill: '#c9634e' }), t, c2 + 0.2, 480, 690);
      r += pop(arrow2(-90, 0, 90, 0, C.ochre, 16) + ctext(0, -52, 'へる', { size: 40, w: 900, fill: C.ochre }), t, c2 + 0.7, 960, 690);
      r += pop(card(520, 190) + g(adult(t), { x: -190, y: 84, s: 0.29 }) + ctext(50, -44, 'おとな', { size: 34, w: 700, fill: C.muted }) + ctext(50, 26, '206こ', { size: 64, w: 900, fill: C.blueUi }), t, cueF(2, 0.45), 1400, 690);
      out += r;
    }
    return out;
  },
});

// 6. いつから いつまで：おなかの なかで つくられはじめ、ししゅんきか その すぐ あとまで くっつく
SCENES.push({
  id: 'grow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), XS = [300, 640, 980, 1320, 1650], LY = 520;
    let out = softBg() + topBadge();
    out += g(`<line x1="200" y1="${LY}" x2="1750" y2="${LY}" stroke="#cfc6b2" stroke-width="10" stroke-linecap="round"/>` + arrow2(1700, LY, 1790, LY, '#cfc6b2', 10), { o: prog(t, 0.2, 0.3) });
    const names = ['おなかの なか', 'あかちゃん', 'こども', 'ししゅんき', 'おとな'];
    names.forEach((s, i) => { const o = prog(t, 0.3 + i * 0.25, 0.3); out += g(`<circle cx="${XS[i]}" cy="${LY}" r="16" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`, { o }) + lab(XS[i], LY + 66, s, o, { size: 36, col: C.ink }); });
    out += pop(`<circle cy="-130" r="112" fill="${BB.womb}" stroke="${BB.wombD}" stroke-width="7"/>` + g(sideBaby(t, 1, { bones: 0 }), { y: -130, s: 0.42, r: -60 }), t, 0.3, XS[0], LY - 30);
    out += pop(baby(t), t, 0.55, XS[1], LY - 34, { s: 0.72 });
    out += kidShow('S', t, XS[2], LY - 30, { s: 0.46, start: 0.8, n: 0, bubble: false, enter: 'pop' });
    out += pop(adult(t), t, 1.05, XS[3], LY - 30, { s: 0.42 });
    out += pop(adult(t), t, 1.3, XS[4], LY - 30, { s: 0.5 });
    // つくられはじめる
    out += pop(g(boneP(70, 24), { y: 0 }) + `<rect x="-250" y="46" width="500" height="76" rx="38" fill="${C.accent}"/>` + ctext(0, 86, 'ほねが つくられはじめる', { size: 36, w: 900, fill: '#fff' }), t, c0 + 0.5, 330, LY + 120);
    // くっつく あいだ
    const bk = eio(prog(t, c1 + 0.3, cueE(1) - c1 - 0.5)), wig = t > c2 ? Math.sin((t - c2) * 3) * 50 * win(t, c2, c2 + 60, 0.4) : 0;
    const x0 = 640, x1 = lerp(x0 + 40, 1400, bk) + wig, BYY = LY + 250;
    if (bk > 0) {
      out += `<linearGradient id="fgr" x1="0" x2="1"><stop offset="0" stop-color="${C.ochre}" stop-opacity="0"/><stop offset="0.35" stop-color="${C.ochre}" stop-opacity="1"/></linearGradient>`;
      out += `<rect x="${x0}" y="${BYY - 32}" width="${f1(x1 - x0)}" height="64" rx="32" fill="url(#fgr)"/>`;
      out += g(ctext(lerp(x0, 1400, 0.56), BYY + 2, 'ほねが くっつく', { size: 38, w: 900, fill: '#fff' }), { o: prog(bk, 0.6, 0.3) });
      out += g(`<line x1="${f1(x1)}" y1="${LY + 100}" x2="${f1(x1)}" y2="${BYY + 44}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>`, { o: prog(bk, 0.9, 0.1) });
    }
    out += pop(badge('ししゅんきか、その すぐ あとまで', { fill: C.ochre, size: 38 }), t, cueF(1, 0.55), 1300, 140, { end: c2 + 0.1 });
    out += pop(badge('いつ おわるかは、ひとに よって ちがう', { fill: C.redUi, size: 38 }), t, c2 + 0.3, 1300, 140);
    out += g(arrow2(x1 - 30, BYY - 62, x1 - 90, BYY - 62, C.redUi, 8) + arrow2(x1 + 30, BYY - 62, x1 + 90, BYY - 62, C.redUi, 8), { o: prog(t, c2 + 0.3, 0.3) });
    return out;
  },
});

// 7. やわらかいと、まるく なれて、とおりぬけやすい
SCENES.push({
  id: 'curl',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), WX = 520, WY = 480;
    let out = softBg() + topBadge();
    const qo = 1 - prog(t, c1 - 0.5, 0.4);
    if (qo > 0) {
      let a = g(baby(t, { sk: prog(t, 0.5, 0.6) }), { x: 960, y: 760, s: 1.7 });
      a += lab(960, 190, 'どうして ちいさくて やわらかいの？', prog(t, c0 + 0.3, 0.3), { col: C.redUi, size: 50 });
      a += pop(bigQ(150), t, cueF(0, 0.5), 1300, 420);
      out += g(a, { o: qo });
    }
    const ao = prog(t, c1 - 0.2, 0.4);
    if (ao > 0) {
      const ck = eio(prog(t, c1 + 0.4, 1.8));
      let a = `<circle cx="${WX}" cy="${WY}" r="${f1(lerp(330, 262, ck))}" fill="${BB.womb}" stroke="${BB.wombD}" stroke-width="10"/>`;
      a += g(sideBaby(t, lerp(0.25, 1, ck)), { x: WX + 4, y: WY + 6, s: lerp(0.8, 0.98, ck), r: lerp(-20, -64, ck) + Math.sin(t * 1.3) * 3 });
      a += lab(WX, 150, 'おなかの なか', 1, { size: 44, col: BB.wombD });
      a += pop(badge('まるく なって いられる', { fill: C.accent, size: 44 }), t, cueF(1, 0.55), WX, 800);
      out += g(a, { o: ao });
    }
    const bo = prog(t, c2 - 0.1, 0.4);
    if (bo > 0) {
      const X0 = 1010, X1 = 1850, TY = 480, mv = eio(prog(t, c2 + 0.5, cueE(2) - c2 - 0.3)), bx = lerp(X0 + 230, X1 - 250, mv), nar = 1 - Math.min(1, Math.abs(bx + 110 - 1430) / 230);
      const wall = s => `<path d="M ${X0} ${TY + s * 250} L ${X0} ${TY + s * 150} Q ${X0 + 250} ${TY + s * 140} 1430 ${TY + s * 84} Q ${X1 - 250} ${TY + s * 140} ${X1} ${TY + s * 150} L ${X1} ${TY + s * 250} Z" fill="${BB.womb}" stroke="${BB.wombD}" stroke-width="8" stroke-linejoin="round"/>`;
      let b = `<rect x="${X0}" y="${TY - 150}" width="${X1 - X0}" height="300" fill="#fdf1ee"/>` + wall(-1) + wall(1);
      b += `<clipPath id="tun"><rect x="${X0}" y="${TY - 260}" width="${X1 - X0}" height="520"/></clipPath><g clip-path="url(#tun)">` + g(`<g transform="scale(${f2(1 + nar * 0.08)} ${f2(1 - nar * 0.14)})">${sideBaby(t, 0.12, { st: 1 })}</g>`, { x: bx, y: TY + 6, s: 0.8 }) + `</g>`;
      b += g(arrow2(bx + 190, TY - 110 + nar * 20, bx + 270, TY - 110 + nar * 20, C.ochre, 10), { o: mv < 0.8 ? 1 : 0 });
      b += lab(1430, 150, 'せまい とおりみち', 1, { size: 44, col: BB.wombD });
      b += pop(badge('とおりぬけやすい', { fill: C.accent, size: 44 }), t, cueF(2, 0.55), 1430, 800);
      out += g(b, { o: bo });
    }
    return out;
  },
});

// 8. あたまの ほねは 5まい。すきま（せんもん）は 1〜2さいまでに とじる
SCENES.push({
  id: 'skull',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), SX = 640, SY = 480, S = 1.0;
    let out = paperBg() + topBadge();
    const n = prog(t, 0.35, 1.5) * 5, cl = eio(prog(t, c5 + 0.6, cueE(5) - c5 - 0.8)), sq = t > c1 && t < c2 ? Math.max(0, Math.sin((t - c1 - 0.3) * 2.6)) * win(t, c1 + 0.3, c2 - 0.1, 0.3) : 0;
    const hl = win(t, c2 + 0.3, c5 + 0.3, 0.3);
    out += pop(skullTop(t, { n, cl, hl, sq, peko: hl }), t, 0.3, SX, SY, { d: 0.5, s: S });
    out += lab(SX, 132, 'まえ', prog(t, 0.6, 0.3), { size: 32, col: C.muted });
    out += lab(SX, 818, 'うしろ', prog(t, 0.6, 0.3), { size: 32, col: C.muted });
    out += lab(250, 270, 'うえから みた あたま', prog(t, 0.6, 0.3), { size: 34, col: C.accent });
    // ばんごう
    SKP.forEach(([x, y], i) => { const st = c0 + 0.5 + i * 0.4; out += pop(`<circle r="34" fill="${C.blueUi}"/>` + text(0, 3, String(i + 1), { size: 42, w: 900, fill: '#fff' }), t, st, SX + x, SY + y, { end: c2 + 0.2 }); });
    out += pop(text(0, 0, 'おおきな ほねが 5まい', { size: 58, w: 900, fill: C.blueUi }), t, cueF(0, 0.5), 1390, 330, { end: c1 + 0.1 });
    // かたちが かわる
    const so = win(t, c1 + 0.2, c2, 0.3);
    out += g(arrow2(SX - 380, SY, SX - 290, SY, C.ochre, 12) + arrow2(SX + 380, SY, SX + 290, SY, C.ochre, 12), { o: so });
    out += pop(text(0, -40, 'うまれて くる とき、', { size: 50, w: 900, fill: C.ochre }) + text(0, 40, 'かたちが すこし かわれる', { size: 50, w: 900, fill: C.ochre }), t, c1 + 0.4, 1390, 330, { end: c2 + 0.1 });
    // せんもん
    out += pop(text(0, -40, 'すきま ＝「せんもん」', { size: 54, w: 900, fill: '#d9573f' }) + text(0, 40, 'ペコペコ やわらかい', { size: 50, w: 900, fill: '#d9573f' }), t, c2 + 0.4, 1390, 330, { end: c4 + 0.1 });
    const t1 = prog(t, c4 + 0.4, 0.3) * (1 - prog(t, c5 + 0.2, 0.3)), t2 = prog(t, cueF(4, 0.5), 0.3) * (1 - prog(t, c5 + 0.2, 0.3));
    out += tag(SX + 30, SY - 90, 1300, 300, 'だいせんもん（ひしがた）', t1, { size: 42, col: '#d9573f' });
    out += tag(SX + 22, SY + 135, 1300, 600, 'しょうせんもん（さんかく）', t2, { size: 42, col: '#d9573f' });
    out += pop(text(0, -40, 'すきまは、たいてい', { size: 50, w: 900, fill: C.accent }) + text(0, 44, '1〜2さいまでに とじる', { size: 62, w: 900, fill: C.accent }), t, c5 + 0.5, 1390, 330);
    out += kidShow('K', t, 1500, 800, { s: 0.75, start: c3 - 0.5, n: 0, enter: 'pop', end: c4 + 0.2 });
    return out;
  },
});

// 9. 正解と みてみよう
const photoIcon = () => `<g transform="rotate(-6)"><rect x="-46" y="-52" width="92" height="104" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="5"/><rect x="-36" y="-42" width="72" height="66" fill="#fbeee6"/><circle cx="0" cy="-14" r="20" fill="${BB.skin}"/><ellipse cx="0" cy="18" rx="24" ry="12" fill="${BB.skin}"/></g>`;
const headIcon = () => `<circle r="46" fill="${BB.skin}" stroke="${BB.skinD}" stroke-width="5"/><path d="M 0 -30 L 14 -10 L 0 10 L -14 -10 Z" fill="${BB.gap}"/>`;
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[1][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['あかちゃん やく275〜300こ', '#c9634e'], ['おとな 206こ', C.blueUi]], t, 960, 660, { start: 2.4, step: 0.8, size: 44 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const items = [
        [photoIcon(), 'あかちゃんの ころの しゃしんを みて、', C.ink, c1, 'あたまの かたちや、てあしの まるさを くらべる'],
        [headIcon(), 'あかちゃんが いるなら、あたまの やわらかい', C.ink, c2, 'ところが どこか、おとなに おしえて もらう'],
        [warnIcon(0.9), 'そこは おさない。みる だけに する', C.red, c3, ''],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1180, 50, 900), sub ? fit(sub, 1180, 50, 900) : 99)));
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -30 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 32, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, 345 + i * 150);
      });
      const fo = prog(t, c4, 0.4);
      if (fo > 0) {
        const s = 'みんなも あかちゃんの ころは、いまより ほねが おおかった';
        const w = tw(s, 42, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 42, w: 900, fill: C.accent }), { x: 830, y: 792, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += kidShow('K', t, 1730, 800, { s: 0.7, start: c1 + 0.8, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「あかちゃんの ほねは、おとなより おおいって ほんと？」へ';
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
