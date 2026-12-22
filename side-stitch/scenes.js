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
const TOPIC = 'よこっぱら';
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
// みのまわり図鑑 動画「走ると、どうして横っ腹が痛くなるの？」
// 色の約束：いたい所＝あか、おうかくまく＝ちゃいろ、ふくまく＝むらさき、じんたい（ひも）＝きいろ

const ST = { skin: '#f6d6bd', skinD: '#e6bb9e', cav: '#fff3ea', lung: '#f7a8b4', lungD: '#e58a9a', dia: '#a9744a', hot: '#e8412c',
  liver: '#b5604a', stom: '#f3a9a0', gut: '#e8b08c', gut2: '#f4c7a6', memI: '#7a5cc8', memO: '#b39be6', lig: '#e0a92a', hair: '#3a2a22', pain: '#e8412c' };

// ---------- はしる子（よこむき・みぎへ すすむ） ----------
// run：0 立つ〜1 はしる。pain：0〜1 で よこっぱらを おさえて前かがみ
function runnerK(t, who, { run = 1, pain = 0 } = {}) {
  const S = who === 'S', H = S ? 1 : 0.82, ph = t * 11 + (S ? 0 : 1.7);
  const sw = Math.sin(ph) * 30 * run, bob = -Math.abs(Math.cos(ph)) * 9 * run, lean = 8 * run + 16 * pain;
  const hip = [0, -92 * H + bob], sh = [lean, -182 * H + bob + 6 * pain], hx = lean + 8 + 6 * pain, hy = sh[1] - 56 + 6 * pain;
  const leg = (s, col, dx) => {
    const lift = Math.max(0, -s * Math.sin(ph)) * 26 * run, kx = hip[0] + dx + s * sw * 0.8 + 6 * run, fx = kx + s * sw * 0.7 - 10 * run - lift * 0.6, fy = -8 - lift;
    return pline([[hip[0] + dx, hip[1]], [kx, hip[1] + 48 * H - lift * 0.3], [fx, fy]], 20, col) + `<ellipse cx="${f1(fx + 7)}" cy="${f1(fy + 2)}" rx="17" ry="10" fill="${CH.shoe}"/>`;
  };
  const arm = (s, col) => {
    let e = [sh[0] - s * sw * 0.7 - 4, sh[1] + 40 * H], h = [sh[0] - s * sw * 1.1 + 16 * run, sh[1] + 68 * H - 14 * run];
    if (s > 0 && pain > 0) { e = [lerp(e[0], sh[0] - 14, pain), lerp(e[1], sh[1] + 46 * H, pain)]; h = [lerp(h[0], hip[0] + 20, pain), lerp(h[1], hip[1] - 34 * H, pain)]; }
    return pline([sh, e, h], 15, col) + `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="10" fill="${col}"/>`;
  };
  let o = leg(-1, CH.skinShade, -5) + arm(-1, CH.skinShade);
  if (S) o += pline([sh, [hip[0], hip[1] - 10]], 56, CH.dress) + `<path d="M ${f1(hip[0] - 34)} ${f1(hip[1] - 24)} L ${f1(hip[0] + 34)} ${f1(hip[1] - 24)} L ${f1(hip[0] + 50)} ${f1(hip[1] + 26)} L ${f1(hip[0] - 50)} ${f1(hip[1] + 26)} Z" fill="${CH.dress}"/>`;
  else o += pline([[hip[0], hip[1] - 8], [hip[0], hip[1] + 10]], 52, CH.shortsB) + pline([sh, [hip[0], hip[1] - 20]], 54, CH.shirtB);
  o += leg(1, CH.skin, 5);
  // あたま
  const psw = Math.sin(ph * 0.5) * 8 * run;
  let hd = '';
  if (S) hd += `<path d="M -36 -26 Q ${f1(-96 - psw)} -34 ${f1(-88 - psw)} 34 Q -66 6 -38 -2 Z" fill="${CH.hairG}"/>`;
  hd += `<circle r="44" fill="${CH.skin}"/>`;
  hd += `<path d="M -45 8 Q -52 -50 -4 -50 Q 38 -50 43 -12 Q 12 -30 -12 -22 Q -30 -12 -30 16 Z" fill="${S ? CH.hairG : CH.hairB}"/>`;
  if (S) hd += `<ellipse cx="-34" cy="-30" rx="8" ry="11" fill="${CH.clip}"/>`; else hd += `<path d="M -8 -48 Q -4 -64 14 -62 Q 6 -56 8 -46 Z" fill="${CH.hairB}"/>`;
  hd += `<circle cx="14" cy="18" r="8" fill="${CH.cheek}" opacity="0.7"/>`;
  if (pain > 0.5) hd += `<path d="M 16 -10 L 28 -3 L 16 4" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M 20 22 q 6 -6 12 0 q 4 4 8 0" fill="none" stroke="${CH.line}" stroke-width="4.5" stroke-linecap="round"/>`;
  else hd += `<ellipse cx="24" cy="-3" rx="5.5" ry="7.5" fill="${CH.line}"/>` + (run > 0.5 ? `<ellipse cx="32" cy="20" rx="6" ry="7" fill="#8e3b33"/>` : `<path d="M 22 18 Q 30 26 38 18" fill="none" stroke="${CH.line}" stroke-width="4.5" stroke-linecap="round"/>`);
  o += `<g transform="translate(${f1(hx)} ${f1(hy)})">${hd}</g>`;
  o += arm(1, CH.skin);
  return o;
}

// ---------- からだの中の絵（前から見た図。まんなかは おなかの上あたり） ----------
// d：おうかくまくの動き 0〜1、hot：おうかくまくを赤く、mem：ふくまくを目立たせる、lig：ひも（じんたい）、oy：おなかの中みの ずれ
const dCtrl = d => -120 + 50 * d;
const domeY = (x, d) => { const u = (x + 178) / 356; return -30 + 2 * u * (1 - u) * (dCtrl(d) + 30); };
const MEM_D = 'M -158 20 Q -158 -40 -90 -52 Q 0 -66 90 -52 Q 158 -40 158 20 L 158 220 Q 158 262 116 262 L -116 262 Q -158 262 -158 220 Z';
function torso(tt, { d = 0, hot = 0, mem = 0.3, lig = 0, oy = 0, head = true, face = 'smile', pain = 0, organs = 1 } = {}) {
  let o = '';
  o += `<path d="M -236 -250 L -252 150 M 236 -250 L 252 150" stroke="${ST.skin}" stroke-width="54" stroke-linecap="round" fill="none"/>`;
  o += `<path d="M -60 -330 C -150 -330 -214 -300 -216 -230 L -200 280 Q -198 304 -174 304 L 174 304 Q 198 304 200 280 L 216 -230 C 214 -300 150 -330 60 -330 Z" fill="${ST.skin}" stroke="${ST.skinD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<rect x="-46" y="-384" width="92" height="66" fill="${ST.skin}"/>`;
  if (head) o += `<g transform="translate(0 -466) scale(1.16)"><circle r="88" fill="${ST.skin}"/><circle cx="-88" cy="8" r="16" fill="${ST.skin}"/><circle cx="88" cy="8" r="16" fill="${ST.skin}"/>
    <path d="M -92 10 Q -100 -62 -50 -92 Q 0 -114 52 -92 Q 100 -66 92 10 Q 88 -16 76 -30 Q 54 -10 28 -38 Q 2 -16 -24 -42 Q -48 -24 -70 -34 Q -86 -20 -92 10 Z" fill="${ST.hair}"/><path d="M -6 -106 Q -2 -128 26 -126 Q 14 -118 16 -104 Z" fill="${ST.hair}"/>
    <circle cx="-52" cy="30" r="14" fill="#f2a99a" opacity="0.75"/><circle cx="52" cy="30" r="14" fill="#f2a99a" opacity="0.75"/>${chEyes(0, 6, 32, tt, face === 'pain' ? 'closed' : 'open', [0, 0], 4.2)}${chMouth(0, 40, tt, face === 'pain' ? 'flat' : 'smile')}</g>`;
  o += `<path d="M -176 -286 Q 0 -316 176 -286 L 178 250 Q 176 276 150 276 L -150 276 Q -176 276 -178 250 Z" fill="${ST.cav}"/>`;
  // はい
  const lung = `<path d="M -22 -270 C -60 -304 -152 -292 -160 -200 L -164 ${f1(domeY(-164, d) - 18)} Q -92 ${f1(domeY(-92, d) - 26)} -22 ${f1(domeY(-22, d) - 18)} Z" fill="${ST.lung}" stroke="${ST.lungD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<g opacity="${organs}">` + lung + `<g transform="scale(-1 1)">${lung}</g></g>`;
  // ふくまく（そとがわ：おなかの かべに ついている）
  o += `<g transform="translate(0 104) scale(1.07 1.06) translate(0 -104)"><path d="${MEM_D}" fill="none" stroke="${ST.memO}" stroke-width="${f1(5 + 5 * mem)}" opacity="${f1(0.35 + 0.65 * mem)}"/></g>`;
  // ひも（じんたい）
  if (lig > 0) [-84, 92].forEach(x => { o += pline([[x, domeY(x, d) + 8], [x, (x < 0 ? -26 : -8) + oy + 14]], 8, ST.lig, `opacity="${lig}"`); });
  // おなかの中み
  let b = `<path d="M -150 -6 Q -100 -50 -10 -40 Q 30 -36 40 -14 Q 0 30 -70 50 Q -140 56 -150 -6 Z" fill="${ST.liver}"/>`;
  b += `<path d="M 40 -20 C 90 -50 150 -20 140 40 C 134 90 80 100 50 70 C 30 50 60 20 40 -20 Z" fill="${ST.stom}"/>`;
  b += `<path d="M -118 226 L -118 118 Q -118 92 -92 92 L 92 92 Q 118 92 118 118 L 118 226" fill="none" stroke="${ST.gut}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += `<path d="M -70 140 q 35 -26 70 0 t 70 0 M -70 184 q 35 -26 70 0 t 70 0 M -70 226 q 35 -26 70 0 t 70 0" fill="none" stroke="${ST.gut2}" stroke-width="24" stroke-linecap="round"/>`;
  b += `<path d="${MEM_D}" fill="${ST.memI}" fill-opacity="${f1(0.10 * mem)}" stroke="${ST.memI}" stroke-width="${f1(5 + 5 * mem)}" opacity="${f1(0.35 + 0.65 * mem)}"/>`;
  o += `<g transform="translate(0 ${f1(14 + oy)})" opacity="${organs}">${b}</g>`;
  // おうかくまく
  const dc = mix(ST.dia, ST.hot, clamp(hot)), dq = `M -178 -30 Q 0 ${f1(dCtrl(d))} 178 -30`;
  if (hot > 0) o += `<path d="${dq}" fill="none" stroke="${dc}" stroke-width="${f1(50 + Math.sin(tt * 6) * 8)}" stroke-linecap="round" opacity="${f1(0.3 * hot)}"/>`;
  o += `<path d="${dq}" fill="none" stroke="${dc}" stroke-width="20" stroke-linecap="round" opacity="${organs}"/>`;
  if (pain > 0) o += `<circle cx="-150" cy="60" r="${f1(54 + Math.sin(tt * 8) * 8)}" fill="${ST.pain}" opacity="${f1(0.4 * pain)}"/>` + spark(-150, 60, 96, pain * (0.6 + 0.4 * Math.sin(tt * 12)), ST.pain);
  return o;
}

// ---------- 小さな絵 ----------
const person = (col, hair = ST.hair) => `<path d="M -50 96 Q -50 10 0 10 Q 50 10 50 96 Z" fill="${col}"/><circle cy="-30" r="44" fill="${ST.skin}"/><path d="M -44 -34 Q -44 -78 0 -78 Q 44 -78 44 -34 Q 20 -56 0 -56 Q -20 -56 -44 -34 Z" fill="${hair}"/><circle cx="-15" cy="-26" r="5" fill="${CH.line}"/><circle cx="15" cy="-26" r="5" fill="${CH.line}"/><path d="M -10 -10 Q 0 -2 10 -10" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/>`;
// およぐ人（みぎへ）
const swimIcon = t => { const a = Math.sin(t * 5); return `<path d="M -90 20 q 22 -16 44 0 t 44 0 t 44 0 t 44 0" fill="none" stroke="#4fa3d8" stroke-width="9" stroke-linecap="round"/><path d="M -90 46 q 22 -16 44 0 t 44 0 t 44 0 t 44 0" fill="none" stroke="#8fc7e8" stroke-width="9" stroke-linecap="round"/>` +
  pline([[-56, 6], [4, 2]], 26, '#e0715f') + pline([[4, -4], [f1(-16 + a * 30), f1(-46 - Math.abs(a) * 6)], [f1(34 + a * 34), -40]], 12, ST.skin) + `<circle cx="34" cy="-6" r="22" fill="${ST.skin}"/><path d="M 12 -8 Q 14 -30 36 -29 Q 54 -28 56 -12 Q 36 -20 12 -8 Z" fill="#35657f"/><circle cx="44" cy="-4" r="4" fill="${CH.line}"/>`; };
// じてんしゃ（みぎへ）
const bikeIcon = t => { const a = t * 6; const sp = (cx) => [0, 1, 2].map(i => { const an = a + i * Math.PI / 3; return `<line x1="${f1(cx - Math.cos(an) * 34)}" y1="${f1(30 - Math.sin(an) * 34)}" x2="${f1(cx + Math.cos(an) * 34)}" y2="${f1(30 + Math.sin(an) * 34)}" stroke="#9aa3ad" stroke-width="3"/>`; }).join('');
  return sp(-58) + sp(58) + `<circle cx="-58" cy="30" r="36" fill="none" stroke="${C.ink}" stroke-width="8"/><circle cx="58" cy="30" r="36" fill="none" stroke="${C.ink}" stroke-width="8"/>` +
  pline([[-58, 30], [-18, -24], [34, -24], [58, 30]], 8, '#35657f') + pline([[-18, -24], [2, 30], [34, -24]], 8, '#35657f') + pline([[34, -24], [30, -46], [46, -50]], 7, C.ink) + pline([[-28, -34], [-8, -34]], 10, C.ink) +
  pline([[-16, -40], [f1(2 + Math.cos(a) * 12), f1(30 + Math.sin(a) * 12)]], 13, '#4a5a6e') + pline([[-16, -44], [6, -84]], 30, '#f0b45a') + pline([[4, -80], [38, -50]], 11, ST.skin) + `<circle cx="16" cy="-114" r="22" fill="${ST.skin}"/><path d="M -6 -116 Q -4 -138 18 -137 Q 36 -136 38 -122 Q 18 -128 -6 -116 Z" fill="${ST.hair}"/><circle cx="26" cy="-112" r="4" fill="${CH.line}"/>`; };
// うまに のる人（みぎへ）
const horseIcon = t => { const b = Math.sin(t * 7) * 4; return `<g transform="translate(0 ${f1(b)})">` + pline([[-44, 14], [-52, 62]], 11, '#8a5a36') + pline([[-22, 16], [-18, 62]], 11, '#a06a40') + pline([[30, 16], [26, 62]], 11, '#8a5a36') + pline([[50, 12], [60, 62]], 11, '#a06a40') +
  `<path d="M -62 -8 Q -96 0 -92 40" fill="none" stroke="#5a3a22" stroke-width="10" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="66" ry="28" fill="#a06a40"/><path d="M 40 -14 L 74 -64 L 96 -52 L 66 6 Z" fill="#a06a40"/><ellipse cx="96" cy="-58" rx="30" ry="16" fill="#a06a40" transform="rotate(24 96 -58)"/><path d="M 76 -76 l 6 -18 l 10 16 Z" fill="#a06a40"/><circle cx="100" cy="-62" r="4" fill="${CH.line}"/><path d="M 44 -18 L 74 -66" stroke="#5a3a22" stroke-width="9" stroke-linecap="round"/>` +
  pline([[-4, -22], [6, 24]], 13, '#4a5a6e') + pline([[-6, -30], [2, -78]], 30, '#5f9e86') + pline([[2, -72], [40, -44]], 11, ST.skin) + `<circle cx="6" cy="-108" r="22" fill="${ST.skin}"/><path d="M -18 -108 Q -16 -134 8 -133 Q 30 -132 30 -112 L -18 -108 Z" fill="#3a3f44"/><circle cx="16" cy="-104" r="4" fill="${CH.line}"/></g>`; };
const cup = (lv, col, id) => `<clipPath id="${id}"><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z"/></clipPath><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="#fff"/><rect x="-60" y="${f1(72 - 142 * lv)}" width="120" height="150" fill="${col}" clip-path="url(#${id})"/><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
const onigiri = () => `<path d="M 0 -62 Q 16 -62 28 -40 L 62 26 Q 74 54 44 56 L -44 56 Q -74 54 -62 26 L -28 -40 Q -16 -62 0 -62 Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="-30" y="12" width="60" height="46" rx="4" fill="#2f3a34"/>`;

const OPTS = [['①', 'じつは、まだ はっきり わかって いない'], ['②', 'おなかが、からっぽだから'], ['③', 'おなかが、つめたく なるから']];

// 1. つかみ：公園でかけっこ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), ts = cueF(0, 0.62), tp = c1 + 1.4, V = 460;
    const dist = V * (rampI(t, ts, 0.5) - rampI(t, tp, 1.2));
    const runS = prog(t, ts, 0.5) - prog(t, tp, 1.2), pain = prog(t, tp + 0.5, 0.7);
    const runB = prog(t, ts, 0.5) - prog(t, tp + 0.9, 0.9), xB = 1010 + V * (rampI(t, tp, 1.2) - rampI(t, tp + 0.9, 0.9));
    let out = skyRect('skh', 0) + sunDisc(1640, 170, 64, 0);
    out += cloud(((300 - dist * 0.05) % 2400 + 2400) % 2400 - 200, 220, 0.9) + cloud(((1300 - dist * 0.05) % 2400 + 2400) % 2400 - 200, 150, 0.7);
    out += `<path d="M 0 640 Q 480 560 960 630 T 1920 600 L 1920 1080 L 0 1080 Z" fill="#9bd08f"/>`;
    for (let i = 0; i < 6; i++) { const x = (((i * 470 + 200 - dist * 0.5) % 2820) + 2820) % 2820 - 300; out += tree(x, 700, 1.0 + (i % 2) * 0.25, i % 2 ? '#3f8f4a' : '#4c9c58'); }
    out += `<rect y="690" width="1920" height="390" fill="#7cc072"/><rect y="730" width="1920" height="130" fill="#e7cfa2"/><rect y="730" width="1920" height="8" fill="#d6b987"/>`;
    for (let i = 0; i < 9; i++) { const x = (((i * 260 - dist) % 2340) + 2340) % 2340 - 200; out += `<rect x="${f1(x)}" y="790" width="110" height="8" rx="4" fill="#f6ead0"/>`; }
    const lx = 610 - dist; if (lx > -50) out += `<rect x="${f1(lx)}" y="730" width="14" height="130" fill="#fff"/>`;
    // よーい、どん！
    out += pop(badge('よーい…', { fill: C.blueUi, size: 60, pad: 46 }), t, cueF(0, 0.36), 960, 330, { end: ts });
    out += pop(badge('どん！', { fill: C.red, size: 76, pad: 54 }), t, ts, 960, 330, { end: ts + 1.3 });
    // はしる ふたり
    const XS = 540, Y = 822, sS = 1.3;
    out += g(runnerK(t, 'B', { run: runB }), { x: xB, y: Y, s: sS * (t > tp + 2.4 ? 1 : 1) });
    out += g(runnerK(t, 'S', { run: runS, pain }), { x: XS, y: Y, s: sS });
    // いたい
    const px = XS + 26 * sS, py = Y - 128 * sS;
    if (pain > 0) {
      out += `<circle cx="${px}" cy="${py}" r="${f1(34 + Math.sin(t * 8) * 6)}" fill="${ST.pain}" opacity="${f1(0.45 * pain)}"/>` + spark(px, py, 78, pain * (0.6 + 0.4 * Math.sin(t * 12)), ST.pain);
      out += pop(text(0, 0, 'きゅーっ', { size: 64, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, tp + 0.7, px + 190, py - 30, { end: c3 + 0.2 });
    }
    // おねえちゃんの吹き出し（しっぽは頭へ）
    const hx = XS + 36 * sS, hy = Y - 300 * sS;
    out += talkBubble('S', hx + 250, hy - 60, hx + 30, hy + 4, 46);
    // 題名
    const icon = g(runnerK(0.25, 'S', { run: 0, pain: 1 }), { x: 0, y: 130, s: 0.8 }) + spark(22, 28, 60, 1, ST.pain);
    out += titleCard(t, cueE(3) + 0.6, ['走ると、どうして', 120], [`<tspan fill="${C.red}">横っ腹</tspan>が 痛くなるの？`, 124], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'どうしてだと思う？', OPTS, 'B'); } });

// 3. かたがわが いたい・やすむと おさまる
SCENES.push({
  id: 'where',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), X = 420, Y = 838, S = 1.02;
    let out = paperBg() + topBadge();
    const a0 = cueF(0, 0.45), a1 = cueF(0, 0.68), a2 = cueF(0, 0.92), off = cueF(1, 0.55);
    const pA = Math.max(win(t, a0, a1, 0.2), win(t, a2, off + 0.6, 0.3)), pB = win(t, a1, a2, 0.2), hurt = Math.max(pA, pB);
    out += g(sister(NOW.t, { pose: 'stand', eyes: hurt > 0.5 ? 'closed' : 'open', mouth: hurt > 0.5 ? 'flat' : 'smile' }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    [[-1, pA], [1, pB]].forEach(([sd, p]) => {
      if (p <= 0) return; const x = X + sd * 56 * S, y = Y - 166 * S;
      out += `<circle cx="${x}" cy="${y}" r="${f1(36 + Math.sin(t * 8) * 6)}" fill="${ST.pain}" opacity="${f1(0.5 * p)}"/>` + spark(x, y, 80, p * (0.6 + 0.4 * Math.sin(t * 12)), ST.pain);
    });
    out += pop(badge('おなかの かたがわが いたい', { fill: C.redUi, size: 44 }), t, a0, X + 40, 250, { end: off + 0.6 });
    out += pop(badge('やすむと おさまる', { fill: C.accent, size: 46 }), t, off + 0.7, X + 40, 250);
    // 右：うんどうで はじまり、やすむと おさまる
    const e1 = c3 - 0.2;
    out += pop(card(440, 400) + g(runnerK(t, 'B', { run: 0.7, pain: 1 }), { x: -20, y: 80, s: 0.95 }) + spark(4, -20, 54, 0.6 + 0.4 * Math.sin(t * 12), ST.pain) +
      ctext(0, 124, 'うんどうを はじめると', { size: 34, w: 900 }) + ctext(0, 166, 'いたく なる', { size: 36, w: 900, fill: C.red }), t, c1 + 0.2, 1080, 420, { end: e1 });
    out += pop(arrowR(90), t, cueF(1, 0.45), 1340, 420, { end: e1 });
    out += pop(card(440, 400) + g(runnerK(t, 'B', { run: 0 }), { x: -10, y: 80, s: 0.95 }) + `<rect x="-150" y="80" width="300" height="10" rx="5" fill="#cfc6b2"/>` + ctext(110, -70, 'ふう', { size: 40, w: 900, fill: C.blueUi }) +
      ctext(0, 124, 'やすむと', { size: 34, w: 900 }) + ctext(0, 166, 'おさまる', { size: 36, w: 900, fill: C.accent }), t, cueF(1, 0.5), 1600, 420, { end: e1 });
    const s2 = 'よく ある こと。おもい びょうきでは ない';
    out += pop(badge(s2, { fill: C.blueUi, size: 44 }), t, c2 + 0.2, 1340, 740, { end: e1 });
    // 10にんに 7にん
    if (t > c3 - 0.1) {
      for (let i = 0; i < 10; i++) {
        const x = 1000 + (i % 5) * 170, y = 300 + Math.floor(i / 5) * 210, on = i < 7 ? prog(t, cueF(3, 0.2) + i * 0.22, 0.3) : 0;
        out += pop(g(person(mix('#c9c3b6', '#f08a3c', on)), { s: 0.82 }), t, c3 + i * 0.05, x, y);
      }
      out += pop(text(0, 0, '10にんに 7にんくらい', { size: 68, w: 900, fill: '#d86a1e' }), t, cueF(3, 0.3), 1340, 690);
      out += g(text(0, 0, 'はしる ひとが 1ねんの あいだに けいけん', { size: 38, w: 700, fill: C.muted }), { x: 1340, y: 780, o: prog(t, cueF(3, 0.5), 0.4) });
    }
    return out;
  },
});

// 4. どんな うんどうで おおい？
SCENES.push({
  id: 'sports',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.4, 0.4);
    if (aO > 0) {
      let a = pop(badge('1ねんの あいだに よこっぱらが いたく なった ひと', { fill: C.accent, size: 40 }), t, 0.3, 960, 190);
      const rows = [['はしる', 69, t2 => g(runnerK(t2, 'S', { run: 1 }), { y: 62, s: 0.42 }), c0 + 0.4, '#f08a3c'], ['およぐ', 75, t2 => g(swimIcon(t2), { s: 0.62 }), cueF(0, 0.45), '#f08a3c'],
        ['うまに のる', 62, t2 => g(horseIcon(t2), { y: 14, s: 0.6 }), cueF(0, 0.66), '#f08a3c'], ['じてんしゃ', 32, t2 => g(bikeIcon(t2), { y: 22, s: 0.6 }), c1 + 0.1, '#6f9fbc']];
      rows.forEach(([nm, pct, ic, st, col], i) => {
        const y = 320 + i * 138, k = eo(prog(t, st + 0.3, 0.9)), W = 820 * pct / 100;
        let r = `<circle cx="330" cy="${y}" r="58" fill="#fff" filter="url(#shadow)"/>` + g(ic(t), { x: 330, y }) + text(420, y + 2, nm, { size: 46, w: 900, anchor: 'start' });
        r += `<rect x="740" y="${y - 30}" width="820" height="60" rx="30" fill="#efe8d8"/><rect x="740" y="${y - 30}" width="${f1(Math.max(60, W * k))}" height="60" rx="30" fill="${col}"/>`;
        r += text(740 + Math.max(60, W * k) + 24, y + 2, Math.round(pct * k) + '%', { size: 50, w: 900, anchor: 'start', fill: col });
        a += g(r, { o: prog(t, st, 0.3) });
      });
      a += pop(badge('すくなめ', { fill: '#4f7f9c', size: 40 }), t, c1 + 1.2, 1300, 320 + 3 * 138);
      a += g(text(1640, 808, '965にんの ちょうさ', { size: 30, w: 700, fill: C.muted, anchor: 'end' }), { o: prog(t, 1.0, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      let b = pop(badge('わかい ひとに おおい', { fill: C.accent, size: 50, pad: 40 }), t, c2, 960, 200);
      [['20さいより わかい ひと', 77, '#f08a3c', c2 + 0.5], ['40さいより うえの ひと', 40, '#6f9fbc', c2 + 1.2]].forEach(([nm, pct, col, st], i) => {
        const y = 400 + i * 220, k = eo(prog(t, st + 0.2, 0.9)), W = 900 * pct / 100;
        b += g(text(300, y - 64, nm, { size: 48, w: 900, anchor: 'start' }) + `<rect x="300" y="${y - 24}" width="900" height="84" rx="42" fill="#efe8d8"/><rect x="300" y="${y - 24}" width="${f1(Math.max(84, W * k))}" height="84" rx="42" fill="${col}"/>` +
          text(300 + Math.max(84, W * k) + 28, y + 20, Math.round(pct * k) + '%', { size: 68, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.3) });
      });
      b += kidShow('S', t, 1640, 830, { s: 0.6, start: c2 + 1.6, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. げんいんは、まだ わかっていない
SCENES.push({
  id: 'unknown',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 960, Y = 620, S = 0.58;
    let out = paperBg('#f3efe6') + topBadge();
    out += g(torso(t, { pain: win(t, 0.4, c2, 0.4), face: 'pain', mem: 0.3 }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += pop(g(bigQ(200), { r: -10 + Math.sin(t * 2) * 4 }), t, c0 + 0.5, 600, 400, { end: c2 });
    out += pop(g(bigQ(150), { r: 12 + Math.sin(t * 2 + 1) * 4 }), t, c0 + 1.0, 1320, 360, { end: c2 });
    out += pop(badge('まだ はっきり わかって いない', { fill: C.redUi, size: 50, pad: 40 }), t, c1 + 0.6, 960, 170);
    // いくつもの説
    const P = (lx, ly) => [X + lx * S, Y + ly * S];
    const chips = [[P(-60, -60), 470, 320, 'おうかくまく？', ST.dia], [P(-84, -34), 420, 470, 'じんたい（ひも）？', '#b98412'], [P(-40, 200), 450, 620, 'ちょう？', '#c57a45'],
      [P(150, 20), 1460, 300, 'ふくまく？', ST.memI], [P(120, 130), 1500, 420, 'しんけい？', C.blueUi]];
    chips.forEach(([[x, y], bx, by, s, col], i) => { const st = c2 + 0.1 + i * 0.45; out += tag(x, y, bx, by, s, prog(t, st, 0.3), { col, size: 42 }); });
    out += kidShow('K', t, 1650, 820, { s: 0.6, start: c2 + 1.2, n: 0, enter: 'pop' });
    return out;
  },
});

// 6. むかしの説：おうかくまくに ちが たりない
SCENES.push({
  id: 'dia',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), X = 520, Y = 600, S = 0.66, fast = prog(t, c1 + 0.3, 1.0);
    const ph = t * 2.2 + fast * (t - c1) * 3.2, d = 0.5 - 0.5 * Math.cos(ph);
    let out = paperBg('#f3efe6') + topBadge();
    out += g(torso(t, { d, hot: win(t, cueF(0, 0.2), 99, 0.5) * 0.6, mem: 0.15 }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += pop(badge('むかしの せつ（1941ねん）', { fill: C.ochre, size: 44 }), t, c0 + 0.2, 1270, 180);
    out += tag(X + 100 * S, Y + domeY(100, d) * S, 1050, 320, 'おうかくまく', prog(t, cueF(0, 0.22), 0.3), { col: ST.dia, size: 48 });
    out += g(text(1230, 322, 'いきを する ときの きんにく', { size: 36, w: 700, fill: C.muted, anchor: 'start' }), { o: prog(t, cueF(0, 0.3), 0.3) });
    // ち（あかい しずく）が たりない？
    const bk = win(t, cueF(0, 0.55), c1 + 0.4, 0.4);
    if (bk > 0) for (let i = 0; i < 3; i++) {
      const u = ((t * 0.35 + i / 3) % 1), x = lerp(X - 250 * S, X - 40 * S, u), y = Y + (domeY(lerp(-178, -20, u), d) + 44) * S;
      out += g(`<path d="M 0 -20 Q 15 2 12 10 A 12 12 0 1 1 -12 10 Q -15 2 0 -20 Z" fill="${C.red}" stroke="#fff" stroke-width="3"/>`, { x, y, o: bk * Math.min(1, u * 6, (1 - u) * 3) * 0.9, s: 1.1 - u * 0.5 });
    }
    out += pop(card(900, 150) + g(`<path d="M 0 -30 Q 22 4 18 16 A 18 18 0 1 1 -18 16 Q -22 4 0 -30 Z" fill="${C.red}"/>`, { x: -370, y: 0 }) + text(-320, 2, 'ちが たりなく なるから？', { size: 52, w: 900, anchor: 'start' }), t, cueF(0, 0.55), 1320, 480, { end: 1e9 });
    const gray = prog(t, cueF(1, 0.62), 0.4);
    if (gray > 0) out += `<rect x="870" y="405" width="900" height="150" rx="28" fill="#f3efe6" opacity="${f1(0.55 * gray)}"/>`;
    const s1 = 'うんどうちゅうは おうかくまくも いっしょうけんめい';
    out += pop(badge(s1, { fill: ST.dia, size: fit(s1, 880, 42, 700) }), t, c1 + 0.5, 1320, 625);
    out += pop(g(`<rect x="-300" y="-58" width="600" height="116" rx="18" fill="#fff" stroke="${C.redUi}" stroke-width="8"/>` + ctext(0, 4, 'いまは にんきが ない', { size: 52, w: 900, fill: C.redUi }), { r: -5 }), t, cueF(1, 0.62), 1360, 750);
    return out;
  },
});

// 7. ゆれで ひっぱられる説
SCENES.push({
  id: 'shake',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), X = 500, Y = 610, S = 0.66, amp = win(t, c0 + 0.3, c1 + 0.2, 0.5);
    const by = -Math.abs(Math.sin(t * 6.5)) * 30 * amp, oy = (10 + 12 * Math.sin(t * 13 + 1.2)) * amp;
    let out = paperBg('#f3efe6') + topBadge();
    out += `<ellipse cx="${X}" cy="${Y + 320 * S}" rx="${f1(170 + by)}" ry="14" fill="#d9d0bd"/>`;
    out += g(torso(t, { lig: prog(t, c0 + 0.4, 0.4), oy, mem: 0.15 }), { x: X, y: Y + by, s: S, o: prog(t, 0.2, 0.3) });
    [-1, 1].forEach(sd => { out += g(`<path d="M 0 -40 L 0 40 M -16 -22 L 0 -40 L 16 -22 M -16 22 L 0 40 L 16 22" fill="none" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { x: X + sd * 250, y: Y - 60, o: amp }); });
    out += pop(badge('ゆれの せつ', { fill: C.ochre, size: 46 }), t, c0 + 0.2, 1290, 180);
    const e0 = c1 - 0.1;
    out += tag(X - 84 * S, Y + by + (domeY(-84, 0) + 30) * S, 1060, 330, 'ひも（じんたい）', win(t, cueF(0, 0.3), e0, 0.3), { col: '#b98412', size: 44 });
    out += pop(text(0, 0, 'はしる ゆれで', { size: 54, w: 900 }) + text(0, 70, 'おなかの なかが ひっぱられる？', { size: 50, w: 900, fill: '#b98412' }), t, cueF(0, 0.45), 1330, 500, { end: e0 });
    // でも、ゆれの すくない うんどうでも いたくなる
    out += pop(text(0, 0, 'ゆれの すくない うんどうでも いたく なる', { size: 44, w: 900 }), t, c1 + 0.3, 1330, 300);
    out += pop(card(360, 290) + g(swimIcon(t), { y: -30, s: 1.05 }) + ctext(0, 96, 'すいえい', { size: 40, w: 900 }) + spark(-120, -100, 34, 0.9, ST.pain), t, cueF(1, 0.14), 1130, 500);
    out += pop(card(360, 290) + g(bikeIcon(t), { y: 10, s: 0.82 }) + ctext(0, 96, 'じてんしゃ', { size: 40, w: 900 }) + spark(-120, -100, 34, 0.9, ST.pain), t, cueF(1, 0.3), 1530, 500);
    out += pop(badge('これだけでは せつめい できない', { fill: C.redUi, size: 46 }), t, cueF(1, 0.66), 1330, 760);
    return out;
  },
});

// 8. いま ゆうりょく：ふくまくが こすれる
SCENES.push({
  id: 'membrane',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 470, Y = 610, S = 0.66, ZX = 1130, ZY = 520, R = 225;
    let out = paperBg('#f3efe6') + topBadge();
    const mem = 0.75 + 0.25 * Math.sin(t * 4);
    out += g(torso(t, { mem: prog(t, c0 + 0.3, 0.5) * mem }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += pop(badge('いま いちばん ゆうりょくな せつ', { fill: ST.memI, size: 46 }), t, c0 + 0.3, 1200, 180, { end: c2 });
    out += pop(badge('900にんより おおくを しらべた けんきゅうから', { fill: C.blueUi, size: 42 }), t, c2 + 0.2, 1200, 180);
    out += tag(X + 166 * S, Y + 120 * S, 1010, 360, 'ふくまく', win(t, cueF(0, 0.55), c1 - 0.1, 0.3), { col: ST.memI, size: 52 });
    out += g(text(1150, 362, 'ぞうきを つつむ まく', { size: 40, w: 700, fill: C.muted, anchor: 'start' }), { o: win(t, cueF(0, 0.7), c1 - 0.1, 0.3) });
    // 大きくして見る
    const zk = prog(t, c1 + 0.1, 0.5);
    if (zk > 0) {
      const sx = X + 166 * S, sy = Y + 150 * S, rub = prog(t, cueF(1, 0.12), 0.5), sl = Math.sin(t * 7) * 30 * rub;
      let z = `<line x1="${sx}" y1="${sy}" x2="${ZX - R * 0.8}" y2="${ZY - R * 0.6}" stroke="${ST.memI}" stroke-width="4" stroke-dasharray="10 8"/><line x1="${sx}" y1="${sy}" x2="${ZX - R * 0.8}" y2="${ZY + R * 0.6}" stroke="${ST.memI}" stroke-width="4" stroke-dasharray="10 8"/><circle cx="${sx}" cy="${sy}" r="24" fill="none" stroke="${ST.memI}" stroke-width="5"/>`;
      let in2 = `<rect x="-300" y="-300" width="600" height="600" fill="#fff8ef"/>`;
      in2 += `<rect x="-300" y="-300" width="600" height="250" fill="${ST.skin}"/>`;
      in2 += `<rect x="-300" y="-80" width="600" height="46" fill="${ST.memO}"/>`;
      in2 += `<g transform="translate(${f1(sl)} 0)"><rect x="-360" y="34" width="720" height="300" fill="${ST.stom}"/><rect x="-360" y="-8" width="720" height="46" fill="${ST.memI}"/>${[-270, -150, -30, 90, 210].map(x => `<path d="M ${x} 110 q 30 -24 60 0" fill="none" stroke="#e58a82" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>`;
      for (let i = 0; i < 6; i++) { const x = -200 + i * 80 + Math.sin(t * 9 + i * 2) * 10, a = 0.5 + 0.5 * Math.sin(t * 14 + i * 1.9); in2 += `<path d="M ${f1(x)} -44 l 8 10 l -12 6 l 8 10" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(a * rub)}"/>`; }
      z += `<clipPath id="zc"><circle cx="0" cy="0" r="${R}"/></clipPath><g transform="translate(${ZX} ${ZY})"><g clip-path="url(#zc)">${in2}</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>` +
        lab(0, -150, 'おなかの かべ', 1, { size: 32, col: C.muted }) + lab(-20, -100, 'そとがわの まく', 1, { size: 32, col: '#6b55b5' }) + lab(70, 62, 'うちがわの まく', 1, { size: 32, col: ST.memI }) + lab(0, 150, 'ぞうき', 1, { size: 32, col: '#c0564c' }) + `</g>`;
      out += g(z, { o: zk });
      out += pop(text(0, 0, 'こすれあう', { size: 56, w: 900, fill: C.red }), t, cueF(1, 0.3), 1560, 420, { end: c2 + 1 });
      out += pop(text(0, 0, 'しげきされて', { size: 46, w: 900 }) + text(0, 62, 'いたむのでは？', { size: 50, w: 900, fill: C.red }), t, cueF(1, 0.58), 1600, 540, { end: c2 + 1 });
    }
    out += kidShow('B', t, 1720, 842, { s: 0.52, start: c2 + 1.3, n: 0 });
    return out;
  },
});

// 9. たべた すぐあとは、おこりやすい
SCENES.push({
  id: 'food',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    out += pop(badge('わかって いる ことも ある', { fill: C.accent, size: 50, pad: 40 }), t, c0 + 0.2, 960, 190);
    // A たべて すぐ
    const aE = c2 - 0.2;
    out += pop(card(420, 330) + g(onigiri(), { x: -80, y: -20, s: 1.2 }) + g(cup(0.7, '#f5a742', 'cA'), { x: 100, y: -20, s: 0.95 }), t, c1 + 0.2, 400, 440, { end: aE });
    out += pop(text(0, 0, 'たべて すぐ・のんで すぐ', { size: 40, w: 900 }), t, c1 + 0.4, 400, 680, { end: aE });
    out += pop(arrowR(100), t, cueF(1, 0.3), 690, 440, { end: aE });
    out += pop(card(420, 330) + g(runnerK(t, 'S', { run: 1 }), { x: -10, y: 130, s: 0.88 }), t, cueF(1, 0.3), 980, 440, { end: aE });
    out += pop(text(0, 0, 'うんどう', { size: 40, w: 900 }), t, cueF(1, 0.35), 980, 680, { end: aE });
    out += pop(arrowR(100), t, cueF(1, 0.6), 1270, 440, { end: aE });
    out += pop(card(420, 330) + g(runnerK(t, 'S', { run: 0.5, pain: 1 }), { x: -20, y: 130, s: 0.88 }) + spark(6, 20, 56, 0.6 + 0.4 * Math.sin(t * 12), ST.pain), t, cueF(1, 0.6), 1560, 440, { end: aE });
    out += pop(text(0, 0, 'いたく なりやすい', { size: 42, w: 900, fill: C.red }), t, cueF(1, 0.65), 1560, 680, { end: aE });
    // B のみものの くらべ
    const bE = c3 - 0.2;
    if (t > c2 - 0.1 && t < bE + 0.4) {
      const items = [['くだものの ジュース', '#f5a742', cueF(2, 0.08), 1], ['あまい スポーツドリンク', '#bfe3f2', cueF(2, 0.28), 1], ['みず', '#dff1fa', cueF(2, 0.62), 0]];
      items.forEach(([nm, col, st, hot], i) => {
        const x = 440 + i * 520, res = cueF(2, 0.78) + (hot ? 0 : 0.5);
        out += pop(card(440, 400) + g(cup(0.75, col, 'cB' + i), { y: -70, s: 1.05 }) + ctext(0, 60, nm, { size: fit(nm, 390, 38, 900), w: 900 }), t, st, x, 500, { end: bE });
        out += pop(hot ? spark(0, 0, 40, 1, ST.pain) + text(60, 2, 'よく いたく なった', { size: 34, w: 900, fill: C.red, anchor: 'start' }) : text(0, 2, 'すくなかった', { size: 36, w: 900, fill: C.blueUi }), t, res, hot ? x - 180 : x, 640, { end: bE });
      });
    }
    // C しょくじは すくなめ
    if (t > c3 - 0.1) {
      const plate = `<ellipse cx="0" cy="40" rx="230" ry="60" fill="#fff" stroke="#cfc6b2" stroke-width="8"/><ellipse cx="0" cy="36" rx="160" ry="38" fill="#f6f1e6"/>` + g(onigiri(), { x: 0, y: -10, s: 0.9 });
      out += pop(card(700, 380) + g(plate, { y: -20 }), t, c3 + 0.1, 760, 480);
      out += kidShow('S', t, 1440, 800, { s: 0.62, start: c3 + 0.5, n: 0, bubble: false });
      out += pop(badge('うんどうの まえの しょくじは すくなめに', { fill: C.accent, size: 44 }), t, cueF(3, 0.3), 800, 760);
    }
    return out;
  },
});

// 10. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 0, [['げんいんは まだ なぞ', C.redUi], ['ゆうりょくなのは「まくが こすれる」せつ', ST.memI]]), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const rest = `<circle r="56" fill="#e6f0e8"/>` + g(runnerK(t, 'S', { run: 0 }), { x: -6, y: 46, s: 0.3 });
      const items = [
        [rest, 'よこっぱらが いたく なったら、', C.ink, c1, 'はしるのを やめて すこし やすむ'],
        [`<circle r="56" fill="#e6f0e8"/>` + g(bigQ(70), { y: 2 }), 'いたみが おさまるかな', C.ink, c2, ''],
        [warnIcon(0.95), 'やすんでも いたみが つづく とき・', C.red, c3, 'むねが いたい ときは、すぐ おとなに いう'],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1230, 56, 900), sub ? fit(sub, 1230, 56, 900) : 99)));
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
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'はしると、どうして よこっぱらが いたく なるの？'); } });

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
