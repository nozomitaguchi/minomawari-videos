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
const TOPIC = 'うめぼしと つば';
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
// ---------- よく使う道具 ----------
const f1 = v => Math.round(v * 10) / 10;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const paperBg = (c = C.paper) => `<rect width="1920" height="1080" fill="${c}"/>`;
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
// 白い下じきつきの文字
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return ''; const w = tw(str, size, 900) + 40;
  return g(`<rect x="${-w / 2}" y="${-size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.5}" fill="${fill}" opacity="0.94"/>` + ctext(0, 2, str, { size, w: 900, fill: col }), { x, y, o });
};
// 絵の (x, y) を指す線と、(bx, by) に置く名前
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => o <= 0 ? '' :
  g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="12" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="4"/>`, { o }) + lab(bx, by, str, o, { col, size });
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const arrowR = (len = 90, col = C.ochre) => `<path d="M ${-len / 2} 0 L ${len / 2 - 6} 0 M ${len / 2 - 30} -24 L ${len / 2} 0 L ${len / 2 - 30} 24" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
// 0→1 に d 秒かけて上がる坂を a から t まで足しあわせたもの（進んだ道のりに使う）
const rampI = (t, a, d) => t <= a ? 0 : t < a + d ? (t - a) * (t - a) / (2 * d) : t - a - d / 2;
// 予想の3択
function guessScene(t, title, OPTS, kid) {
  let out = paperBg() + topBadge();
  out += pop(text(0, 0, title, { size: fit(title, 1300, 84, 900), w: 900 }), t, 0.3, 900, 210);
  const cur = curLine(), sz = Math.min(...OPTS.map(o => fit(o[1], 1010, 54)));
  OPTS.forEach(([n, s], i) => {
    const on = cur === i + 1;
    out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
      `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
      text(-430, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
  });
  out += pop(`<g transform="scale(0.72)">${kid === 'B' ? brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] }) : sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
  const c0 = cueE(3) + 0.3;
  [3, 2, 1].forEach((n, i) => {
    const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
    if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
  });
  return out;
}
// 正解のカード（n: 0〜2 が正解の番号）。丸は番号の丸の中心に合わせる
function answerCard(t, OPTS, n, chips, { chipSize = 42 } = {}) {
  const s = OPTS[n][1], CX = 960, CY = 420, NX = -540;
  let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${[C.blueUi, C.accent, C.redUi][n]}"/>` + text(NX, 3, OPTS[n][0], { size: 56, w: 900, fill: '#fff' }) +
    text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
  const ring = prog(t, 1.2, 0.5);
  a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
  a += chipsRow(chips, t, 960, 660, { start: 2.4, step: 0.9, size: chipSize });
  return a;
}
// おわりの場面
function endScene(t, pg) {
  const D = sceneDur(NOW.i);
  let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
  out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
  out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
  out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
  const p2 = 'くわしくは サイトの「' + pg + '」へ';
  out += g(text(0, 0, p2, { size: fit(p2, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
  const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
  out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
  out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
  out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
  const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
  out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
  out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
  return out;
}
// 題名の場面（つかみの終わりにかぶせる）
function titleCard(t, t0, line1, line2, icon = '') {
  const tk = prog(t, t0, 0.6); if (tk <= 0) return '';
  let out = `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
  out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
  const T = (inner, size) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`;
  out += g(T(line1[0], line1[1]), { x: 960, y: 440, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
  out += g(T(line2[0], line2[1]), { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
  if (icon) out += pop(icon, t, t0 + 1.8, 960, 830);
  return out;
}
// みのまわり図鑑 動画「梅干しを見ただけで、どうしてつばが出るの？」
// 色の約束：つば・よだれ＝みずいろ、うめぼし＝あか、レモン＝きいろ

const SV = { ume: '#c8362f', umeD: '#9c231e', lemon: '#f6d23a', lemonD: '#dcae1c', drop: '#8fd0f0', dropD: '#3f95cf', dog: '#cf9f66', dogD: '#a8763d', skin: '#f6d6bd', hair: '#3a2a22', wood: '#b98a55' };

// ---------- 小さな絵 ----------
const umeG = () => `<circle r="60" fill="${SV.ume}"/><path d="M -38 -22 q 16 14 6 34 M 4 -40 q 18 16 2 38 M 30 -6 q 10 16 -4 34 M -24 22 q 14 8 30 2" fill="none" stroke="${SV.umeD}" stroke-width="6" stroke-linecap="round"/><ellipse cx="-22" cy="-30" rx="14" ry="8" fill="#fff" opacity="0.45" transform="rotate(-30 -22 -30)"/><circle cx="6" cy="-52" r="5" fill="${SV.umeD}"/>`;
const plateG = (rx = 150) => `<ellipse cx="0" cy="62" rx="${rx}" ry="${f1(rx * 0.24)}" fill="#fff" stroke="#d9d0bd" stroke-width="6"/><ellipse cx="0" cy="60" rx="${f1(rx * 0.62)}" ry="${f1(rx * 0.13)}" fill="#f3efe6"/>`;
const lemonG = () => `<path d="M -74 0 Q -62 -48 0 -50 Q 56 -48 74 -10 Q 90 0 74 10 Q 56 48 0 50 Q -62 48 -74 0 Z" fill="${SV.lemon}" stroke="${SV.lemonD}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-24" cy="-22" rx="20" ry="9" fill="#fff" opacity="0.5" transform="rotate(-18 -24 -22)"/>`;
const lemonSlice = () => { let s = `<circle r="58" fill="${SV.lemon}" stroke="${SV.lemonD}" stroke-width="5"/><circle r="47" fill="#fdf3b0"/>`; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; s += `<line x1="0" y1="0" x2="${f1(Math.cos(a) * 46)}" y2="${f1(Math.sin(a) * 46)}" stroke="#fffbe0" stroke-width="5"/>`; } return s + `<circle r="6" fill="#fffbe0"/>`; };
const sdrop = (s = 1, col = SV.drop) => `<path d="M 0 ${f1(-30 * s)} Q ${f1(22 * s)} ${f1(2 * s)} ${f1(17 * s)} ${f1(14 * s)} A ${f1(17 * s)} ${f1(17 * s)} 0 1 1 ${f1(-17 * s)} ${f1(14 * s)} Q ${f1(-22 * s)} ${f1(2 * s)} 0 ${f1(-30 * s)} Z" fill="${col}" stroke="${SV.dropD}" stroke-width="${f1(3 * s)}"/><ellipse cx="${f1(-6 * s)}" cy="${f1(10 * s)}" rx="${f1(4 * s)}" ry="${f1(7 * s)}" fill="#fff" opacity="0.7"/>`;
// 口のまわりに出る つば（pts は [x, y] のならび）
const saliva = (t, st, pts, s = 1, end = 1e9) => pts.map(([x, y], i) => pop(sdrop(s), t, st + i * 0.3, x, y + Math.sin(t * 3 + i * 2) * 5, { end })).join('');
const chipsG = () => [[-40, 10, -18], [30, -6, 14], [-4, -36, 4], [44, 34, -24]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="46" ry="30" fill="#f3cf6b" stroke="#d9a83a" stroke-width="4"/><path d="M -30 -4 q 30 -16 60 0" fill="none" stroke="#fbe7a6" stroke-width="5" stroke-linecap="round"/><circle cx="-12" cy="10" r="3" fill="#d9a83a"/><circle cx="14" cy="8" r="3" fill="#d9a83a"/></g>`).join('');
const breadG = () => `<path d="M -70 -30 Q -84 -66 -40 -66 L 40 -66 Q 84 -66 70 -30 L 70 56 Q 70 66 60 66 L -60 66 Q -70 66 -70 56 Z" fill="#f4dcae" stroke="#c98f4a" stroke-width="8" stroke-linejoin="round"/><path d="M -52 -34 L 50 -40 L 56 44 L -48 48 Z" fill="#f8c63d" stroke="#e0a520" stroke-width="4" stroke-linejoin="round"/><circle cx="-16" cy="-4" r="10" fill="#e9ad24"/><circle cx="24" cy="18" r="8" fill="#e9ad24"/><circle cx="20" cy="-22" r="5" fill="#e9ad24"/>`;
const blockG = () => `<rect x="-62" y="-50" width="124" height="100" rx="8" fill="${SV.wood}" stroke="#8f6636" stroke-width="6"/><path d="M -46 -24 q 40 -14 92 0 M -46 4 q 44 -12 92 2 M -46 30 q 40 -10 92 0" fill="none" stroke="#9f7641" stroke-width="5" stroke-linecap="round"/>`;
const onigiri = () => `<path d="M 0 -62 Q 16 -62 28 -40 L 62 26 Q 74 54 44 56 L -44 56 Q -74 54 -62 26 L -28 -40 Q -16 -62 0 -62 Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="-30" y="12" width="60" height="46" rx="4" fill="#2f3a34"/>`;
const bowlG = (full = 1) => (full > 0 ? `<ellipse cx="0" cy="-34" rx="50" ry="${f1(22 * full)}" fill="#8a5a36"/>` : '') + `<path d="M -66 -34 L 66 -34 L 48 4 Q 46 10 38 10 L -38 10 Q -46 10 -48 4 Z" fill="#5a9fd0" stroke="#3f7fae" stroke-width="5" stroke-linejoin="round"/>`;
const thought = (w, h, inner, dir = -1) => `<g filter="url(#shadow)"><ellipse rx="${w / 2}" ry="${h / 2}" fill="#fff"/><circle cx="${dir * w * 0.36}" cy="${h * 0.5}" r="20" fill="#fff"/><circle cx="${dir * w * 0.46}" cy="${h * 0.5 + 40}" r="12" fill="#fff"/></g>` + inner;
const person = (col, hair = SV.hair) => `<path d="M -50 96 Q -50 10 0 10 Q 50 10 50 96 Z" fill="${col}"/><circle cy="-30" r="44" fill="${SV.skin}"/><path d="M -44 -34 Q -44 -78 0 -78 Q 44 -78 44 -34 Q 20 -56 0 -56 Q -20 -56 -44 -34 Z" fill="${hair}"/><circle cx="-15" cy="-26" r="5" fill="${CH.line}"/><circle cx="15" cy="-26" r="5" fill="${CH.line}"/><path d="M -10 -10 Q 0 -2 10 -10" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/>`;

// ---------- いぬ（よこむき・みぎを むく。あしもとが 0,0） ----------
function dog(t, { drool = 0, wag = 1, happy = 0 } = {}) {
  const tw2 = Math.sin(t * 9) * 16 * wag;
  let o = `<path d="M -84 -92 Q ${f1(-130 + tw2)} -130 ${f1(-118 + tw2 * 1.4)} -170" fill="none" stroke="${SV.dog}" stroke-width="16" stroke-linecap="round"/>`;
  o += [[-62, SV.dogD], [48, SV.dogD], [-40, SV.dog], [70, SV.dog]].map(([x, c]) => `<rect x="${x - 11}" y="-58" width="22" height="58" rx="10" fill="${c}"/>`).join('');
  o += `<ellipse cx="4" cy="-78" rx="96" ry="44" fill="${SV.dog}"/><ellipse cx="10" cy="-58" rx="60" ry="20" fill="#e8c594"/>`;
  o += `<rect x="62" y="-126" width="40" height="40" rx="14" fill="${SV.dog}" transform="rotate(20 82 -106)"/><rect x="68" y="-112" width="38" height="12" rx="6" fill="${C.red}" transform="rotate(24 86 -106)"/>`;
  o += `<g transform="translate(112 -150)"><circle r="50" fill="${SV.dog}"/><ellipse cx="46" cy="16" rx="36" ry="25" fill="#e8c594"/><ellipse cx="78" cy="4" rx="10" ry="8" fill="${CH.line}"/>
    <path d="M -22 -44 Q -56 -34 -44 22 Q -30 30 -18 4 Z" fill="${SV.dogD}"/><ellipse cx="16" cy="-12" rx="6" ry="${happy > 0.5 ? 3 : 8}" fill="${CH.line}"/>
    ${drool > 0.3 ? `<path d="M 30 28 Q 52 44 72 28 Q 60 50 44 46 Z" fill="#8e3b33"/><path d="M 46 36 q 10 4 8 ${f1(14 + 8 * drool)} q -12 2 -14 -12 Z" fill="#f08a8a"/>` : `<path d="M 34 30 Q 54 40 72 28" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`}</g>`;
  if (drool > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; if (i / 3 < drool) o += g(sdrop(0.55), { x: 168 + i * 8 - 8, y: -96 + u * 80, o: Math.min(1, u * 5, (1 - u) * 3) * Math.min(1, drool * 1.5) }); }
  return o;
}
// メトロノーム（あしもとが 0,0）。on：うごいて おとが 出ている
function metronome(t, on = 1) {
  const a = Math.sin(t * 5) * 26 * on;
  let o = `<path d="M -62 0 L 62 0 L 30 -190 Q 0 -204 -30 -190 Z" fill="#8a5a36" stroke="#6b4426" stroke-width="6" stroke-linejoin="round"/><path d="M -36 -24 L 36 -24 L 20 -170 L -20 -170 Z" fill="#f1e2c4"/>`;
  for (let i = 0; i < 6; i++) o += `<line x1="-10" y1="${-44 - i * 20}" x2="10" y2="${-44 - i * 20}" stroke="#b89b6a" stroke-width="3"/>`;
  o += `<g transform="translate(0 -30) rotate(${f1(a)})"><line x1="0" y1="0" x2="0" y2="-150" stroke="#4a4f55" stroke-width="7" stroke-linecap="round"/><rect x="-13" y="-112" width="26" height="22" rx="4" fill="${C.yellow}" stroke="#a87c10" stroke-width="3"/></g><rect x="-62" y="-22" width="124" height="22" rx="6" fill="#6b4426"/>`;
  if (on > 0) { const k = Math.abs(Math.sin(t * 5)); [-1, 1].forEach(sd => { o += `<path d="M ${sd * 84} -150 q ${sd * 22} 30 0 60 M ${sd * 112} -170 q ${sd * 34} 50 0 100" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" opacity="${f1(on * (0.35 + 0.65 * k))}"/>`; }); }
  return o;
}
// あるく人（よこむき・みぎを むく。あしもとが 0,0）。coat：ふくの色、beard：ひげ、bowl：えさの うつわを もつ
function walker(t, { walk = 0, coat = '#fff', beard = false, bowl = false, hair = '#8d8d8d' } = {}) {
  const sw = Math.sin(t * 7) * 26 * walk, bob = -Math.abs(Math.cos(t * 7)) * 5 * walk;
  const leg = (s, c) => pline([[0, -150 + bob], [s * sw * 0.6, -76 + bob], [s * sw, -6]], 24, c) + `<ellipse cx="${f1(s * sw + 10)}" cy="-4" rx="22" ry="10" fill="#3a2a22"/>`;
  let o = leg(-1, '#3d4654') + leg(1, '#4a5565');
  o += pline([[4, -292 + bob], [0, -150 + bob]], 76, coat) + pline([[4, -292 + bob], [0, -150 + bob]], 76, '#d9d0bd', 'opacity="0"');
  o += `<path d="M ${f1(-34)} ${f1(-150 + bob)} L 38 ${f1(-150 + bob)} L 46 ${f1(-96 + bob)} L -42 ${f1(-96 + bob)} Z" fill="${coat}"/>`;
  o += `<path d="M -34 ${f1(-296 + bob)} L 42 ${f1(-296 + bob)} L 46 ${f1(-98 + bob)} L -42 ${f1(-98 + bob)} Z" fill="none" stroke="#cfc6b2" stroke-width="4" stroke-linejoin="round"/>`;
  o += `<g transform="translate(10 ${f1(-352 + bob)})"><circle r="44" fill="${SV.skin}"/><path d="M -45 6 Q -52 -50 -4 -50 Q 38 -50 43 -16 Q 12 -32 -12 -24 Q -30 -14 -30 14 Z" fill="${hair}"/><ellipse cx="22" cy="-4" rx="5" ry="7" fill="${CH.line}"/>
    ${beard ? `<path d="M -6 16 Q 6 10 40 14 Q 44 44 14 54 Q -6 46 -6 16 Z" fill="${hair}"/><path d="M 20 18 q 8 6 16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : `<path d="M 20 18 Q 28 26 36 18" fill="none" stroke="${CH.line}" stroke-width="4.5" stroke-linecap="round"/><circle cx="12" cy="16" r="8" fill="#f2a99a" opacity="0.7"/>`}</g>`;
  const hx = bowl ? 84 : 20 - sw * 0.6, hy = (bowl ? -196 : -160) + bob;
  o += pline([[6, -278 + bob], [bowl ? 40 : 10 - sw * 0.3, -222 + bob], [hx, hy]], 22, coat) + `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="13" fill="${SV.skin}"/>`;
  if (bowl) o += g(bowlG(1), { x: hx + 26, y: hy - 6, s: 0.8 });
  return o;
}

const OPTS = [['①', 'すっぱい においが、はなに とどくから'], ['②', 'まえに たべて、すっぱかったのを おぼえて いるから'], ['③', 'あかい いろを みると、つばが でるから']];

// 1. つかみ：うめぼしを じーっと見る
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = paperBg('#fbeed8') + `<rect y="700" width="1920" height="380" fill="#e9cfa4"/><rect y="700" width="1920" height="10" fill="#d6b987"/>`;
    const zoom = lerp(1.9, 2.5, eio(prog(t, c0 + 0.5, 3)));
    out += g(plateG(120) + umeG(), { x: 960, y: 560, s: zoom, o: prog(t, 0.2, 0.3) });
    out += pop(text(0, 0, 'じーっ', { size: 70, w: 900, fill: C.ochre }), t, cueF(0, 0.45), 960, 250, { end: c1 });
    out += kidShow('B', t, 380, 850, { s: 0.85, start: 0.3, n: 0, enter: 'slideL', eyes: 'wide', look: [9, 3] });
    out += kidShow('S', t, 1560, 850, { s: 0.8, start: 0.5, n: 1, enter: 'slideR', eyes: 'wide', look: [-9, 3], bubble: false });
    out += saliva(t, c1 + 1.2, [[300, 690], [462, 696]], 1.1) + saliva(t, c1 + 2.0, [[1486, 640], [1634, 646]], 1.0);
    out += pop(text(0, 0, 'じわっ', { size: 64, w: 900, fill: SV.dropD, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c1 + 1.4, 600, 760 - 120, { end: c3 });
    const lm = win(t, cueF(3, 0.1), 99, 0.4);
    if (lm > 0) out += pop(g(lemonG(), { s: 1.5, r: -12 }), t, cueF(3, 0.1), 1250, 330);
    const icon = g(umeG(), { x: -110, s: 0.9 }) + g(lemonG(), { x: 60, s: 0.8, r: -10 }) + g(sdrop(1.2), { x: 190, y: 6 });
    out += titleCard(t, cueE(3) + 0.6, ['梅干しを 見ただけで、', 116], [`どうして <tspan fill="${SV.dropD}">つば</tspan>が 出るの？`, 124], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'どうしてだと思う？', OPTS, 'S'); } });

// 3. 口に入ると、つばが出る（うまれつき）
SCENES.push({
  id: 'reflex',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 480, Y = 850, S = 1.05, MX = X, MY = Y - 242 * S;
    let out = paperBg() + topBadge();
    const eat = cueF(0, 0.34);
    out += kidShow('B', t, X, Y, { s: S, start: 0.2, n: 0, enter: 'pop', mouth: t > c0 + 0.6 && t < eat + 0.2 ? 'open' : 'smile', eyes: t > eat ? 'smile' : 'open', bubble: false });
    const fk = eio(prog(t, c0 + 0.5, eat - c0 - 0.5)), fo = 1 - prog(t, eat, 0.25);
    if (fo > 0 && t > c0 + 0.3) out += g(onigiri(), { x: lerp(900, MX + 30, fk), y: lerp(MY - 60, MY + 6, fk), s: lerp(1.2, 0.5, fk) * (0.4 + 0.6 * fo), o: Math.min(prog(t, c0 + 0.3, 0.3), fo) });
    out += saliva(t, cueF(0, 0.55), [[X - 104, MY + 56], [X + 104, MY + 60], [X - 150, MY + 0]], 1.1);
    out += tag(X + 112, MY + 46, X + 300, MY + 130, 'つば', prog(t, cueF(0, 0.7), 0.3), { col: SV.dropD, size: 50 });
    const RX = 1330;
    out += pop(card(760, 130) + ctext(0, 2, 'たべものが くちに はいる', { size: 48, w: 900 }), t, c0 + 0.4, RX, 290);
    out += pop(g(arrowR(80), { r: 90 }), t, cueF(0, 0.5), RX, 395);
    out += pop(card(760, 130) + g(sdrop(1.1), { x: -250, y: 4 }) + ctext(20, 2, 'つばが でる', { size: 52, w: 900, fill: SV.dropD }), t, cueF(0, 0.55), RX, 500);
    out += pop(badge('ならわなくても、うまれつき おこる', { fill: C.accent, size: 44 }), t, c1 + 0.3, RX, 650);
    out += pop(badge('これが「はんしゃ」', { fill: C.blueUi, size: 54, pad: 44 }), t, c2 + 0.2, RX, 770);
    return out;
  },
});

// 4. パブロフの犬
SCENES.push({
  id: 'pavlov',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), G = 800;
    let out = paperBg('#f3efe6') + `<rect y="${G}" width="1920" height="${1080 - G}" fill="#e3d9c3"/>` + topBadge();
    out += pop(badge('1902ねん ロシア', { fill: C.ochre, size: 44 }), t, c0 + 0.2, 960, 180);
    // パブロフ（ひだりで見ている）
    out += pop(g(walker(t, { beard: true }), { s: 1.05 }), t, c0 + 0.5, 240, G);
    out += pop(lab(0, 0, 'パブロフ', 1, { size: 44, col: C.ochre }), t, cueF(0, 0.3), 240, G - 480);
    // 犬
    const ap = eio(prog(t, c1 + 0.2, cueF(1, 0.5) - c1 - 0.2)), dr = prog(t, cueF(1, 0.3), 1.2);
    out += g(dog(t, { drool: dr, wag: 0.4 + ap * 0.6 }), { x: 640, y: G, s: 1.45, o: prog(t, 0.2, 0.3) });
    // えさを くれる人（みぎから ちかづく。ひだりを むく）
    if (t > c1 - 0.1) {
      const hx = lerp(2150, 1200, ap);
      out += `<g transform="translate(${f1(hx)} ${G}) scale(-1.12 1.12)">${walker(t, { walk: ap < 1 ? 1 : 0, coat: '#9cc3a5', bowl: true, hair: '#5a4136' })}</g>`;
      out += pop(lab(0, 0, 'えさを くれる ひと', 1, { size: 38, col: C.accent }), t, cueF(1, 0.5), 1200, G - 520);
      for (let i = 0; i < 3; i++) { const o = win(t, c1 + 0.4 + i * 0.5, c1 + 1.2 + i * 0.5, 0.2); if (o > 0 && ap < 1) out += g(text(0, 0, 'コツ', { size: 40, w: 900, fill: C.muted }), { x: hx + 150 + i * 30, y: G - 60 - i * 50, o }); }
    }
    out += pop(badge('ちかづく だけで よだれ', { fill: SV.dropD, size: 48 }), t, cueF(1, 0.55), 720, 405);
    out += kidShow('S', t, 1720, 842, { s: 0.5, start: cueE(1) - 0.6, n: 0 });
    return out;
  },
});

// 5. 音だけで、よだれ → じょうけんはんしゃ
SCENES.push({
  id: 'metro',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), G = 800, DX = 420, MXX = 1010;
    let out = paperBg('#f3efe6') + `<rect y="${G}" width="1920" height="${1080 - G}" fill="#e3d9c3"/>` + topBadge();
    // えさと おとを いっしょに（3かい）
    const reps = [0.32, 0.54, 0.76].map(f => cueF(0, f)), repLen = (cueE(0) - c0) * 0.17;
    let food = 0, repN = 0; reps.forEach((r, i) => { const w = win(t, r, r + repLen, 0.2); if (w > food) food = w; if (t > r) repN = i + 1; });
    const fade3 = 1 - prog(t, c3 + 0.4, 3.5);
    const tick = t < c1 - 0.3 ? (food > 0 ? 1 : 0.0) : 1;
    const drool = t < c1 ? food * 0.8 : prog(t, c1 + 0.8, 0.8) * (t > c3 ? Math.max(0, fade3) : 1);
    out += g(dog(t, { drool, wag: 0.5 + 0.5 * Math.min(1, drool + food), happy: food }), { x: DX, y: G, s: 1.4, o: prog(t, 0.2, 0.3) });
    out += `<rect x="${MXX - 110}" y="${G - 150}" width="220" height="16" rx="8" fill="#8a6a45"/><rect x="${MXX - 90}" y="${G - 136}" width="16" height="136" fill="#8a6a45"/><rect x="${MXX + 74}" y="${G - 136}" width="16" height="136" fill="#8a6a45"/>`;
    out += g(metronome(t, tick), { x: MXX, y: G - 150, s: 1.15, o: prog(t, 0.3, 0.3) });
    if (tick > 0) out += g(text(0, 0, Math.sin(t * 5) > 0 ? 'カチ' : 'コチ', { size: 44, w: 900, fill: C.ochre }), { x: MXX + (Math.sin(t * 5) > 0 ? 190 : -190), y: G - 420, o: tick * Math.abs(Math.sin(t * 5)) });
    if (food > 0) out += g(bowlG(1), { x: DX + 370, y: G - 12, s: 1.2 * Math.max(back(food), 0.001), o: food });
    out += pop(badge('えさの とき、いつも メトロノームの おと', { fill: C.ochre, size: 42 }), t, c0 + 0.3, 700, 180, { end: c1 - 0.2 });
    if (repN > 0 && t < c1 - 0.2) out += pop(g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 2, repN + 'かいめ', { size: 32, w: 900, fill: '#fff' }), {}), t, reps[repN - 1], DX + 370, G - 150, { end: reps[repN - 1] + repLen });
    out += pop(badge('おとを きいた だけで よだれ', { fill: SV.dropD, size: 46 }), t, c1 + 0.9, 700, 180, { end: c3 });
    out += pop(lab(0, 0, 'えさは ない', 1, { size: 40, col: C.redUi }), t, c1 + 0.3, DX + 930, G - 40, { end: c2 });
    // じょうけんはんしゃ
    const RX = 1530;
    out += pop(badge('じょうけんはんしゃ', { fill: C.accent, size: 56, pad: 44 }), t, cueF(2, 0.55), RX, 300);
    out += g(text(RX, 392, 'けいけんと がくしゅうで', { size: 38, w: 900 }) + text(RX, 442, 'みに つく はんしゃ', { size: 38, w: 900 }), { o: prog(t, c2 + 0.3, 0.4) });
    // 音だけを くりかえすと…
    if (t > c3 - 0.1) {
      out += pop(badge('おとだけを くりかえすと…', { fill: C.redUi, size: 46 }), t, c3 + 0.2, 700, 180);
      [3, 2, 1, 0].forEach((n, i) => {
        const st = cueF(3, 0.3 + i * 0.15), x = RX - 255 + i * 170;
        let it = `<circle r="68" fill="#fff" filter="url(#shadow)"/>`;
        if (n === 0) it += text(0, 4, 'なし', { size: 34, w: 900, fill: C.muted });
        for (let j = 0; j < n; j++) it += g(sdrop(0.7), { x: (j - (n - 1) / 2) * 36, y: 2 });
        out += pop(it, t, st, x, 580) + (i < 3 ? pop(g(arrowR(40, C.muted), { s: 0.6 }), t, st + 0.2, x + 85, 580) : '');
      });
      out += pop(text(0, 0, 'よだれは だんだん でなく なる', { size: 42, w: 900, fill: C.redUi }), t, cueF(3, 0.78), RX, 710);
    }
    return out;
  },
});

// 6. うめぼしも おなじ
SCENES.push({
  id: 'ume',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), SX = 400, SY = 850, SS = 0.8;
    let out = paperBg() + topBadge();
    out += pop(badge('うめぼしも おなじ しくみ', { fill: C.accent, size: 46 }), t, c0 + 0.2, 960, 170, { end: c2 - 0.2 });
    out += pop(g(plateG(120) + umeG(), { s: 1.35 }), t, 0.3, 960, 450);
    out += kidShow('S', t, SX, SY, { s: SS, start: 0.3, n: 0, enter: 'pop', look: [9, -2], eyes: 'wide', bubble: false });
    out += saliva(t, c0 + 1.6, [[SX - 84, SY - 250], [SX + 84, SY - 246]], 1.0);
    // たべた けいけん
    const mem = thought(460, 220, g(umeG(), { x: -150, y: -4, s: 0.62 }) + text(50, -26, 'まえに たべた', { size: 32, w: 900, fill: C.muted }) + text(50, 26, 'すっぱかった！', { size: 34, w: 900, fill: C.red }), -1);
    out += pop(mem, t, c1 + 0.4, 520, 330);
    out += pop(g(`<rect x="-150" y="-48" width="300" height="96" rx="40" fill="#fff" filter="url(#shadow)"/>` + ctext(0, 2, '「うめぼし」', { size: 46, w: 900, fill: SV.umeD }) + `<path d="M 170 -30 q 18 30 0 60 M 198 -46 q 28 46 0 92" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round"/>`, {}), t, cueF(1, 0.55), 1000, 290, { end: c2 - 0.2 });
    out += pop(lab(0, 0, 'きく だけでも つばが わく', 1, { size: 36, col: C.ochre }), t, cueF(1, 0.68), 960, 640, { end: c2 - 0.2 });
    // たべた ことが ない人
    if (t > c2 - 0.1) {
      const PX = 1520;
      out += pop(g(person('#6f9fbc', '#5a4136'), { s: 1.25 }), t, c2 + 0.1, PX, 640);
      out += pop(lab(0, 0, 'たべた ことが ない ひと', 1, { size: 40, col: C.blueUi }), t, c2 + 0.3, PX, 250, { end: c3 });
      out += pop(lab(0, 0, 'すっぱい おもいでが ない', 1, { size: 40, col: C.redUi }), t, c3 + 0.1, PX, 250);
      const ring = win(t, c3, 99, 0.3) * (0.5 + 0.5 * Math.sin(t * 6));
      out += pop(thought(260, 150, g(umeG(), { x: -50, s: 0.5, o: 0.25 }) + g(bigQ(84), { x: 40, y: 2 }) + (ring > 0 ? `<ellipse rx="138" ry="83" fill="none" stroke="${C.redUi}" stroke-width="6" opacity="${f1(ring)}"/>` : ''), -1), t, c2 + 0.6, PX + 30, 400);
      out += pop(badge('つばは でない', { fill: C.redUi, size: 46 }), t, cueF(2, 0.6), PX, 810);
    }
    out += kidShow('K', t, 1170, 880, { s: 0.55, start: c3 + 1.0, n: 1, enter: 'pop', side: 'left' });
    return out;
  },
});

// 7. すっぱいものは、とくによく出る
SCENES.push({
  id: 'lemon',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    out += pop(badge('オランダの けんきゅう（2016ねん）', { fill: C.ochre, size: 42 }), t, c0 + 0.2, 960, 180);
    const iO = win(t, c0 + 0.8, c1 - 0.1, 0.3);
    if (iO > 0) out += g(g(eyeIcon(0.9), { x: -330, y: 0 }) + g(arrowR(110), { x: -110 }) + g(sdrop(2.6), { x: 60, y: 10 }) + text(150, 4, 'を はかる', { size: 60, w: 900, anchor: 'start' }) +
      ctext(0, 200, 'いろいろな ものを みて もらって、つばの りょうを はかった', { size: 44, w: 900 }), { x: 960, y: 450, o: iO });
    const items = [[chipsG(), 'ポテトチップス', 0.14, 1.0, true], [breadG(), 'チーズを のせた パン', 0.36, 0.7, false], [g(lemonSlice(), { s: 1.25 }), 'レモンの きれはし', 0.6, 1.0, true], [blockG(), 'きの ブロック', 0.84, 0.25, false]];
    items.forEach(([ic, nm, f, amt, top], i) => {
      const x = 330 + i * 420, st = cueF(1, f);
      if (t < c1 - 0.1) return;
      out += pop(card(370, 290) + g(ic, { y: -30, s: 1.05 }) + ctext(0, 104, nm, { size: fit(nm, 330, 36, 900), w: 900 }), t, st, x, 410);
      const bst = c2 + 0.3 + (i === 3 ? 0 : 0.9 + i * 0.3), k = eo(prog(t, bst, 0.9)), W = 300 * amt * k;
      if (t > bst) out += g(g(sdrop(0.8), { x: -160, y: 2 }) + `<rect x="-130" y="-22" width="300" height="44" rx="22" fill="#efe8d8"/><rect x="-130" y="-22" width="${f1(Math.max(44, W))}" height="44" rx="22" fill="${i === 3 ? '#b9c7d0' : SV.dropD}"/>`, { x, y: 620, o: prog(t, bst, 0.3) });
      if (i === 3) out += pop(text(0, 0, 'すくない', { size: 38, w: 900, fill: C.muted }), t, c2 + 1.2, x, 700);
      if (top) out += pop(badge('いちばん おおい', { fill: C.red, size: 36 }), t, c3 + (i === 2 ? 1.2 : cueF(3, 0.62) - c3), x, 704);
    });
    out += pop(lab(0, 0, 'すきな たべもの', 1, { size: 34, col: C.ochre }), t, cueF(3, 0.66), 330, 778);
    out += pop(lab(0, 0, 'すっぱい もの', 1, { size: 34, col: C.ochre }), t, c3 + 1.5, 1170, 778);
    return out;
  },
});

// 8. おもいうかべると、もっと
SCENES.push({
  id: 'imagine',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), X = 400, Y = 850, S = 0.86;
    let out = paperBg() + topBadge();
    out += kidShow('S', t, X, Y, { s: S, start: 0.2, n: 0, enter: 'pop', pose: 'think', eyes: 'closed', bubble: false });
    const sw = prog(t, c1 - 0.2, 0.5);
    const inner = g(g(lemonSlice(), { x: -80, s: 0.9 }) + text(70, 4, 'すっぱ〜い', { size: 36, w: 900, fill: C.red }), { o: 1 - sw }) + g(g(chipsG(), { x: -80, s: 0.75 }) + text(76, 4, 'だいすき！', { size: 36, w: 900, fill: C.ochre }), { o: sw });
    out += pop(thought(430, 230, inner, -1), t, cueF(0, 0.2), 700, 300);
    out += saliva(t, cueF(0, 0.5), [[X - 90, Y - 262], [X + 90, Y - 258], [X - 124, Y - 210], [X + 124, Y - 206]], 1.0);
    const BX = 1020;
    [['みる だけ', 0.5, c0 + 0.6, '#9cc7e2'], ['たべて いる ところを おもいうかべる', 0.92, cueF(0, 0.5), SV.dropD]].forEach(([nm, amt, st, col], i) => {
      const y = 380 + i * 190, k = eo(prog(t, st + 0.2, 1.0));
      out += g(text(BX, y - 62, nm, { size: 42, w: 900, anchor: 'start' }) + g(sdrop(1.0), { x: BX + 20, y: y + 6 }) + `<rect x="${BX + 60}" y="${y - 26}" width="700" height="60" rx="30" fill="#efe8d8"/><rect x="${BX + 60}" y="${y - 26}" width="${f1(Math.max(60, 700 * amt * k))}" height="60" rx="30" fill="${col}"/>`, { o: prog(t, st, 0.3) });
    });
    out += pop(badge('もっと ふえた', { fill: SV.dropD, size: 48 }), t, cueF(0, 0.72), 1600, 660);
    const s2 = 'すきな ものを おもいうかべる だけでも ふえる';
    out += pop(badge(s2, { fill: C.ochre, size: fit(s2, 860, 44) }), t, cueF(1, 0.35), 1380, 780);
    return out;
  },
});

// 9. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 1, [['たべた けいけんで みに つく', C.accent], ['じょうけんはんしゃ', C.blueUi]], { chipSize: 44 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [`<circle r="58" fill="#fbeee6"/>` + g(umeG(), { x: -18, y: -6, s: 0.5 }) + g(lemonG(), { x: 20, y: 18, s: 0.42 }), 'うめぼしか レモンの えや しゃしんを みて、', C.ink, c1, '「すっぱい！」と おもいうかべる'],
        [`<circle r="58" fill="#e4f1f8"/>` + g(sdrop(1.3), { y: 4 }), 'くちの なかは どう なるかな', C.ink, c2, ''],
        [`<circle r="58" fill="#f3efe6"/>` + g(bigQ(72), { y: 2 }), 'まだ たべた ことの ない たべものの しゃしんでは', C.ink, c3, 'どうかな。くらべて みよう'],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1230, 54, 900), sub ? fit(sub, 1230, 54, 900) : 99)));
      const ys = [340, 510, 680];
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -34 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 36, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, ys[i]);
      });
      b += kidShow('K', t, 1730, 560, { s: 0.6, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'うめぼしを みた だけで、どうして つばが でるの？'); } });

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
