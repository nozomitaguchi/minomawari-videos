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
const TOPIC = 'ふみきり';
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
// みのまわり図鑑 動画「ふみきりは、どうして でんしゃが くると わかるの？」
// 出どころ：everyday-trivia trivia/railroad-crossing.md（メモ：ideas/notes/railroad-crossing.md）
// 色の約束：レール＝はいいろ、でんき＝あお、ちかみち＝きいろ、しゃりんと しゃじく＝ちゃいろ、おと＝あか。でんしゃは いつも ひだりから みぎへ すすむ（みぎが まえ）。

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

// ---------- この動画の絵 ----------
const RC = { rail: '#9aa5ab', railD: '#5f6a70', railL: '#e3e9ec', tie: '#b89268', tieD: '#7c5d3d', gravel: '#e8e1d0', elec: '#2f86ff', short: '#ffc400', wheel: '#a56f42', wheelD: '#6e4526', yel: '#f6c400', blk: '#2b2f33', lampOn: '#ff3b2f', lampOff: '#5a2a26', trainG: '#4f9a62', trainB: '#3f7fc4', sound: '#e8412c', rust: '#b5622e' };

// ふみきりの けいほうき（ねもとが (0,0)、たかさ 430）。on: なって いる（0〜1）、arm: しゃだんきの ぼう（null=なし、0=あがって いる、1=おりて いる）。ぼうは ひだりへ のびる
function xing(t, { on = 0, arm = null, armL = 520 } = {}) {
  let o = '';
  if (arm !== null) {
    let bar = ''; const n = Math.round(armL / 52);
    for (let i = 0; i < n; i++) bar += `<rect x="${-(i + 1) * 52}" y="-9" width="52" height="18" fill="${i % 2 ? RC.blk : RC.yel}"/>`;
    bar += `<rect x="${-n * 52}" y="-9" width="${n * 52}" height="18" rx="6" fill="none" stroke="${RC.blk}" stroke-width="4"/>`;
    o += `<g transform="translate(0 -128) rotate(${f1(78 * (1 - arm))})">${bar}</g>`;
    o += `<rect x="-26" y="-176" width="52" height="176" rx="8" fill="#6a7176"/>`;
  }
  for (let i = 0; i < 10; i++) o += `<rect x="-10" y="${-400 + i * 40}" width="20" height="40" fill="${i % 2 ? RC.blk : RC.yel}"/>`;
  o += `<path d="M -16 -400 L 16 -400 L 24 -430 L -24 -430 Z" fill="#6a7176"/>`;
  [32, -32].forEach(a => { o += `<g transform="translate(0 -340) rotate(${a})"><rect x="-120" y="-15" width="240" height="30" rx="4" fill="${RC.yel}" stroke="${RC.blk}" stroke-width="5"/><rect x="-106" y="-15" width="26" height="30" fill="${RC.blk}"/><rect x="-54" y="-15" width="26" height="30" fill="${RC.blk}"/><rect x="28" y="-15" width="26" height="30" fill="${RC.blk}"/><rect x="80" y="-15" width="26" height="30" fill="${RC.blk}"/></g>`; });
  o += `<rect x="-94" y="-268" width="188" height="72" rx="36" fill="${RC.blk}"/>`;
  const ph = Math.floor(t * 2.4) % 2;
  [-48, 48].forEach((x, i) => {
    const lit = on > 0 && ph === i ? on : 0;
    if (lit > 0) o += `<circle cx="${x}" cy="-232" r="44" fill="${RC.lampOn}" opacity="${f2(0.45 * lit)}"/>`;
    o += `<circle cx="${x}" cy="-232" r="25" fill="${mix(RC.lampOff, RC.lampOn, lit)}"/><circle cx="${x - 8}" cy="-240" r="7" fill="#fff" opacity="${f2(0.25 + 0.5 * lit)}"/>`;
  });
  return o;
}
// おとの なみ（あかい ゆみがた。ang の むきへ ひろがる）
function sndArcs(x, y, ang, t, { n = 3, r0 = 34, gap = 34, sp = 1.1, col = RC.sound, w = 8, o = 1, half = 0.55 } = {}) {
  if (o <= 0) return '';
  let out = '';
  for (let i = 0; i < n; i++) {
    const ph = ((t * sp / n + i / n) % 1 + 1) % 1, r = r0 + ph * n * gap, op = o * Math.min(1, ph * 6) * (1 - ph);
    const a1 = ang - half, a2 = ang + half;
    out += `<path d="M ${f1(x + Math.cos(a1) * r)} ${f1(y + Math.sin(a1) * r)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(x + Math.cos(a2) * r)} ${f1(y + Math.sin(a2) * r)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${f2(op)}"/>`;
  }
  return out;
}
// カンカン（おとの しるし）
const kan = (x, y, t, o = 1, s = 1) => o <= 0 ? '' : g(ctext(0, 0, 'カン', { size: 50, w: 900, fill: RC.sound, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: x - 60 * s, y: y + (Math.floor(t * 2.4) % 2 ? -8 : 0), s, o: o * (Math.floor(t * 2.4) % 2 ? 1 : 0.45), r: -8 }) +
  g(ctext(0, 0, 'カン', { size: 50, w: 900, fill: RC.sound, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: x + 60 * s, y: y + 26 * s + (Math.floor(t * 2.4) % 2 ? 0 : -8), s, o: o * (Math.floor(t * 2.4) % 2 ? 0.45 : 1), r: 8 });
// でんしゃ（よこから。みぎが まえ）。レールの うえ、まんなかが (0,0)
function trainSide(col = RC.trainG, { w = 460 } = {}) {
  const x0 = -w / 2, x1 = w / 2, dk = mix(col, '#000000', 0.3);
  let o = '';
  [x0 + 70, x0 + 128, x1 - 128, x1 - 70].forEach(x => { o += `<circle cx="${x}" cy="-22" r="22" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/><circle cx="${x}" cy="-22" r="6" fill="${RC.wheelD}"/>`; });
  o += `<rect x="${x0 + 30}" y="-54" width="${w - 60}" height="20" rx="6" fill="#4a5055"/>`;
  o += `<path d="M ${x0 + 14} -196 L ${x1 - 56} -196 Q ${x1} -196 ${x1} -140 L ${x1} -66 Q ${x1} -48 ${x1 - 18} -48 L ${x0 + 14} -48 Q ${x0} -48 ${x0} -62 L ${x0} -182 Q ${x0} -196 ${x0 + 14} -196 Z" fill="${col}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<rect x="${x0 + 3}" y="-98" width="${w - 6}" height="14" fill="#fffaf0" opacity="0.9"/>`;
  const nw = Math.floor((w - 150) / 84);
  for (let i = 0; i < nw; i++) o += `<rect x="${x0 + 26 + i * 84}" y="-174" width="62" height="54" rx="8" fill="#d7efff" stroke="${dk}" stroke-width="4"/>`;
  o += `<path d="M ${x1 - 66} -176 L ${x1 - 26} -176 Q ${x1 - 10} -176 ${x1 - 10} -158 L ${x1 - 10} -120 L ${x1 - 66} -120 Z" fill="#d7efff" stroke="${dk}" stroke-width="4" stroke-linejoin="round"/>`;
  o += `<circle cx="${x1 - 12}" cy="-72" r="9" fill="#fff3b0" stroke="${dk}" stroke-width="3"/>`;
  return o;
}
// せんろ（よこから）
function trackSide(x1, x2, y) {
  let o = `<path d="M ${x1} ${y + 44} L ${x1} ${y + 14} L ${x2} ${y + 14} L ${x2} ${y + 44} Z" fill="${RC.gravel}" stroke="#d2c8b2" stroke-width="3"/>`;
  for (let x = x1 + 10; x < x2; x += 48) o += `<rect x="${x}" y="${y + 6}" width="26" height="12" rx="3" fill="${RC.tie}"/>`;
  return o + `<rect x="${x1}" y="${y - 2}" width="${x2 - x1}" height="10" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="3"/>`;
}
// せんろ（うえから）。レールは yA と yB
function trackTop(x1, x2, yA, yB, { tieGap = 76 } = {}) {
  let o = `<rect x="${x1}" y="${yA - 84}" width="${x2 - x1}" height="${yB - yA + 168}" fill="${RC.gravel}"/>`;
  for (let x = x1 + 20; x < x2; x += tieGap) o += `<rect x="${x}" y="${yA - 56}" width="34" height="${yB - yA + 112}" rx="5" fill="${RC.tie}" stroke="${RC.tieD}" stroke-width="3"/>`;
  [yA, yB].forEach(y => { o += `<rect x="${x1}" y="${y - 13}" width="${x2 - x1}" height="26" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="4"/><rect x="${x1}" y="${y - 6}" width="${x2 - x1}" height="7" fill="${RC.railL}"/>`; });
  return o;
}
// でんきの つぶ（pts の みちを すすむ。さいごから さいしょへ もどる）
function flowDots(t, pts, { gap = 70, speed = 250, r = 13, o = 1, col = RC.elec } = {}) {
  if (o <= 0) return '';
  const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  const n = Math.max(1, Math.floor(total / gap)), gp = total / n; let out = pline(pts, r * 1.7, col, `opacity="${f2(0.25 * o)}"`);
  for (let k = 0; k < n; k++) {
    let d = ((t * speed + k * gp) % total + total) % total, i = 0;
    while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
    const f = clamp(d / seg[i]), x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
    out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r * 1.8}" fill="${col}" opacity="${f2(0.3 * o)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${col}" opacity="${f2(o)}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.32)}" fill="#fff" opacity="${f2(0.85 * o)}"/>`;
  }
  return out;
}
// しゃりんと しゃじく（うえから）。まんなかの x が 0
function axleTop(yA, yB, hl = 0) {
  let s = `<rect x="-14" y="${yA}" width="28" height="${yB - yA}" fill="${mix(RC.wheel, RC.short, hl * 0.75)}" stroke="${RC.wheelD}" stroke-width="5"/>`;
  [yA, yB].forEach((y, i) => { s += `<rect x="-50" y="${y - 23}" width="100" height="46" rx="10" fill="${mix(RC.wheel, RC.short, hl * 0.55)}" stroke="${RC.wheelD}" stroke-width="5"/><rect x="-46" y="${i ? y - 20 : y + 10}" width="92" height="10" rx="4" fill="${RC.wheelD}" opacity="0.55"/>`; });
  return s;
}
// でんきを おくる はこ（レールの あいだ）
function srcBox(x, yA, yB) {
  const cy = (yA + yB) / 2;
  return `<line x1="${x}" y1="${yA}" x2="${x}" y2="${yB}" stroke="${RC.railD}" stroke-width="10"/>` +
    `<rect x="${x - 96}" y="${cy - 50}" width="192" height="100" rx="18" fill="#fff" stroke="${C.blueUi}" stroke-width="6"/>` +
    `<path d="M ${x - 70} ${cy + 6} L ${x - 52} ${cy - 32} L ${x - 52} ${cy - 5} L ${x - 36} ${cy - 5} L ${x - 56} ${cy + 34} L ${x - 56} ${cy + 6} Z" fill="${RC.short}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>` +
    text(x - 28, cy + 2, 'でんき', { size: 36, w: 900, anchor: 'start', fill: C.blueUi, ls: 0 });
}
const endWire = (x, yA, yB) => `<line x1="${x}" y1="${yA}" x2="${x}" y2="${yB}" stroke="${RC.railD}" stroke-width="10"/><rect x="${x - 22}" y="${(yA + yB) / 2 - 22}" width="44" height="44" rx="8" fill="#fff" stroke="${RC.railD}" stroke-width="5"/>`;
// とけい（わが すすむ）
const ringClock = (r, k, col = C.accent) => `<circle r="${r}" fill="#fff" stroke="${C.line}" stroke-width="10"/>` +
  (k > 0.001 ? `<circle r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="butt" stroke-dasharray="${f1(clamp(k) * 2 * Math.PI * r)} ${f1(2 * Math.PI * r + 10)}" transform="rotate(-90)"/>` : '') +
  `<circle r="5" fill="${col}"/><line x1="0" y1="0" x2="${f1(Math.sin(clamp(k) * Math.PI * 2) * r * 0.62)}" y2="${f1(-Math.cos(clamp(k) * Math.PI * 2) * r * 0.62)}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
const flagPole = (col = C.red) => `<line x1="0" y1="0" x2="0" y2="-150" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path d="M 0 -150 L 74 -128 L 0 -104 Z" fill="${col}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`;
const leaf = (r = 0, col = '#c98a2b') => `<g transform="rotate(${r})"><path d="M -22 0 Q 0 -18 22 0 Q 0 18 -22 0 Z" fill="${col}" stroke="#8a5a1a" stroke-width="3"/><line x1="-22" y1="0" x2="22" y2="0" stroke="#8a5a1a" stroke-width="2"/></g>`;

const OPTS = [['①', 'ふみきりの カメラが みて いる'], ['②', 'うんてんしさんが ボタンを おす'], ['③', 'しゃりんが レールの でんきで しらせる']];

// 1. つかみ：カンカン なって いるのに、でんしゃは まだ みえない
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = `<linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fd"/></linearGradient><rect width="1920" height="1080" fill="url(#hsky)"/>`;
    out += cloud(300 + t * 6, 210, 0.8) + cloud(1250 - t * 4, 170, 0.6, '#fff', 0.85);
    out += `<path d="M 0 610 Q 380 540 800 600 T 1920 580 L 1920 700 L 0 700 Z" fill="#b5dba3"/>`;
    out += house(240, 632, 0.6) + tree(420, 636, 0.6) + tree(1640, 626, 0.7) + house(1800, 628, 0.5, '#f4ead8', '#5d7fa8');
    // みち（おくから てまえへ）と じめん
    out += `<rect x="0" y="640" width="1920" height="440" fill="#dfe8cf"/>`;
    out += `<path d="M 900 600 L 1160 600 L 1190 660 L 870 660 Z" fill="#cfc9bd"/><path d="M 840 720 L 1220 720 L 1400 1080 L 660 1080 Z" fill="#cfc9bd"/>`;
    out += trackSide(-10, 1930, 676);
    out += `<rect x="872" y="668" width="316" height="52" fill="#b9b3a6"/><rect x="-10" y="674" width="1940" height="10" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="3"/>`;
    // けいほうき（おくは ちいさく）
    const on = prog(t, c0 - 0.3, 0.3), arm = eio(prog(t, c0 + 0.6, 2.2));
    out += g(xing(t, { on }), { x: 846, y: 664, s: 0.46 });
    out += g(xing(t, { on, arm, armL: 468 }), { x: 1330, y: 800, s: 0.92 });
    out += kan(1560, 380, t, on * (1 - prog(t, c3 + 0.4, 0.4) * 0.4));
    out += sndArcs(1330, 560, 0, t, { o: on * 0.8, n: 3, gap: 34, r0: 120, half: 0.4 }) + sndArcs(1330, 560, Math.PI, t, { o: on * 0.8, n: 3, gap: 34, r0: 120, half: 0.4 });
    // でんしゃは まだ みえない（ひだりも みぎも）
    const nO = win(t, c1 + 0.3, c3 + 0.2, 0.3);
    out += lab(210, 520, 'みえない…', nO * prog(t, c1 + 0.3, 0.3), { col: C.muted, size: 40 }) + lab(1700, 500, 'みえない…', nO * prog(t, c1 + 1.0, 0.3), { col: C.muted, size: 40 });
    out += g(arrow2(330, 590, 120, 648, C.muted, 8), { o: nO * prog(t, c1 + 0.3, 0.3) }) + g(arrow2(1640, 570, 1840, 646, C.muted, 8), { o: nO * prog(t, c1 + 1.0, 0.3) });
    // こどもたち（はなれた ところで まって いる）
    const lk = t > c1 && t < c3 ? [Math.sin((t - c1) * 2.2) * 9, -3] : [7, -4];
    out += kidShow('S', t, 250, 838, { s: 0.5, start: 0.1, n: 0, bubble: false, look: lk });
    out += kidShow('B', t, 430, 838, { s: 0.5, start: 0.3, n: 1, look: lk });
    out += pop(bigQ(150), t, c3 + 0.8, 520, 330);
    out += lab(1010, 330, 'どうして でんしゃが くると わかるの？', prog(t, c3 + 1.2, 0.3), { col: C.redUi, size: 44 });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#c79a00">ふみきり</tspan>は、どうして</text>`, { x: 960, y: 330, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">でんしゃが くると わかるの？</text>`, { x: 960, y: 490, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(xing(t, { on: 1 }), t, tt0 + 1.6, 960, 846, { s: 0.58 });
      out += kan(960, 660, t, prog(t, tt0 + 1.9, 0.3) * 0, 0.8);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして でんしゃが くると わかるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // ちいさな ふみきりと せんろ。さいごに レールを ルーペで のぞく
    const kx = 1650, ky = 436;
    out += pop(trackSide(-150, 150, 0), t, cue(0) + 0.5, kx, ky + 8);
    out += pop(xing(t, { on: 1 }), t, cue(0) + 0.6, kx, ky, { s: 0.5 });
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1520, y: 290, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    const lz = prog(t, cue(4) + 0.3, 0.6);
    if (lz > 0) out += g(lensIcon(), { x: lerp(1480, kx + 86, eo(lz)), y: lerp(640, ky + 6, eo(lz)), s: 0.56, o: Math.min(1, lz * 3) });
    out += burst(1700, 540, 'レールを みよう', t, cue(4) + 1.0, { col: C.accent, size: 34 });
    out += kidShow('S', t, 1780, 860, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 716, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 2ほんの レールに でんきが ながれて いる（うえから みた せんろ）
const TV = { yA: 400, yB: 580, SX: 240, EX: 1700 };
const loopPts = () => [[TV.SX, TV.yA], [TV.EX, TV.yA], [TV.EX, TV.yB], [TV.SX, TV.yB]];
SCENES.push({
  id: 'rails',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), { yA, yB, SX, EX } = TV;
    let out = paperBg();
    out += trackTop(-20, 1940, yA, yB);
    const eO = prog(t, c1 + 0.2, 0.5);
    out += g(srcBox(SX, yA, yB) + endWire(EX, yA, yB), { o: eO });
    out += flowDots(t - c1, loopPts(), { o: eO });
    out += topBadge();
    out += lab(1060, 220, 'うえから みた せんろ', win(t, 0.3, c1 - 0.1, 0.3), { col: C.accent, size: 44 });
    out += tag(520, yA, 520, 240, 'レール', prog(t, c0 + 0.9, 0.3) * (1 - prog(t, c1 + 0.1, 0.3)), { col: RC.railD, size: 46 });
    out += tag(1220, yB, 1220, 730, 'レール', prog(t, c0 + 1.5, 0.3) * (1 - prog(t, c1 + 0.1, 0.3)), { col: RC.railD, size: 46 });
    out += lab(960, 220, '2ほんの レールに でんきが ながれて いる', prog(t, c1 + 0.8, 0.3), { col: C.blueUi, size: 46 });
    out += lab(960, 750, 'でんきは ぐるっと まわる', prog(t, c1 + 2.4, 0.3), { col: C.blueUi, size: 46 });
    return out;
  },
});

// 4. しゃりんは みぎと ひだりが てつの ぼう（しゃじく）で つながって いる（まえから）
SCENES.push({
  id: 'axle',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    const CX = 960, GY = 720, HW = 300;
    // じめんと レール（きった ところ）
    out += `<rect x="${CX - 620}" y="${GY + 60}" width="1240" height="36" rx="10" fill="${RC.gravel}" stroke="#d2c8b2" stroke-width="3"/><rect x="${CX - 520}" y="${GY + 44}" width="1040" height="22" rx="6" fill="${RC.tie}" stroke="${RC.tieD}" stroke-width="3"/>`;
    [-HW, HW].forEach(x => { out += `<path d="M ${CX + x - 30} ${GY} h 60 v 20 h -20 v 14 h 30 v 12 h -80 v -12 h 30 v -14 h -20 Z" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="4" stroke-linejoin="round"/>`; });
    // しゃたい（まえから。うすく）
    const bo = 1 - 0.72 * eio(prog(t, c0 + 1.2, 1.0));
    out += g(`<rect x="-330" y="-560" width="660" height="430" rx="46" fill="${RC.trainG}" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="6"/><rect x="-260" y="-510" width="520" height="170" rx="20" fill="#d7efff" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="5"/><rect x="-330" y="-300" width="660" height="20" fill="#fffaf0"/><circle cx="-230" cy="-220" r="22" fill="#fff3b0"/><circle cx="230" cy="-220" r="22" fill="#fff3b0"/><rect x="-270" y="-136" width="540" height="40" rx="10" fill="#4a5055"/>`, { x: CX, y: GY, o: bo });
    // しゃりんと しゃじく
    const hl = win(t, c1 + 0.3, 99, 0.4) * (0.5 + 0.5 * Math.sin(t * 5));
    const wcol = mix(RC.wheel, RC.short, 0);
    out += `<rect x="${CX - HW}" y="${GY - 146}" width="${2 * HW}" height="32" rx="8" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/>`;
    [-1, 1].forEach(sd => {
      const x = CX + sd * HW;
      out += `<rect x="${x - 26}" y="${GY - 260}" width="52" height="260" rx="14" fill="${wcol}" stroke="${RC.wheelD}" stroke-width="5"/>`;
      out += `<rect x="${sd < 0 ? x + 20 : x - 40}" y="${GY - 274}" width="20" height="292" rx="8" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/>`;
    });
    out += tag(CX - HW, GY - 200, CX - HW - 250, 330, 'しゃりん', prog(t, cueF(0, 0.12), 0.3), { col: RC.wheelD, size: 46 });
    out += tag(CX + HW, GY - 200, CX + HW + 250, 330, 'しゃりん', prog(t, cueF(0, 0.2), 0.3), { col: RC.wheelD, size: 46 });
    out += tag(CX, GY - 130, CX, GY - 330, 'しゃじく（てつの ぼう）', prog(t, cueF(0, 0.62), 0.3) * (1 - prog(t, c1 + 1.6, 0.3)), { col: RC.wheelD, size: 46 });
    // でんきが とおれる（レール → しゃりん → しゃじく → しゃりん → レール）
    const eO = prog(t, cueF(1, 0.45), 0.5);
    if (eO > 0) {
      const pts = [[CX - HW, GY + 10], [CX - HW, GY - 130], [CX + HW, GY - 130], [CX + HW, GY + 10]];
      out += pline(pts, 16, RC.short, `opacity="${f2(0.9 * eO)}"`) + flowDots(t, [...pts, [CX + HW, GY + 10]], { o: eO, speed: 300, gap: 110 });
      out += lab(CX, GY - 330, 'でんきが とおれる', prog(t, c1 + 1.8, 0.3), { col: C.blueUi, size: 50 });
    }
    out += pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.3, CX - HW - 130, GY - 120) + pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.6, CX, GY - 206) + pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.9, CX + HW + 130, GY - 120);
    return out;
  },
});

// 5. ちかみち（見せ場）：しゃりんが のると、でんきが しゃりんと しゃじくを とおって ちかみちを する →「でんしゃが きた」
SCENES.push({
  id: 'short',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5), { yA, yB, SX, EX } = TV;
    let out = paperBg();
    out += trackTop(-20, 1940, yA, yB);
    out += srcBox(SX, yA, yB) + endWire(EX, yA, yB);
    const WX = 760 + 26 * Math.max(0, t - c5 - 0.4);
    const sh = eio(prog(t, c1, 0.6));                // ちかみちに きりかわる
    const tOn = c1 - 0.5;                            // しゃりんが のる とき
    // でんき：ぐるっと まわる → ちかみち
    out += flowDots(t, loopPts(), { o: 1 - sh });
    const sp = [[SX, yA], [WX, yA], [WX, yB], [SX, yB]];
    out += flowDots(t, sp, { o: sh });
    // でんしゃの かたち（うえから。みぎが まえ）
    const trO = prog(t, c5 + 0.4, 0.8);
    if (trO > 0) {
      out += g(`<path d="M ${WX - 110} ${yA - 70} L ${WX + 700} ${yA - 70} Q ${WX + 800} ${yA - 70} ${WX + 800} ${(yA + yB) / 2} Q ${WX + 800} ${yB + 70} ${WX + 700} ${yB + 70} L ${WX - 110} ${yB + 70} Z" fill="${RC.trainG}" fill-opacity="0.3" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="6" stroke-linejoin="round"/>`, { o: trO });
      [150, 520, 670].forEach(dx => { out += g(axleTop(yA, yB), { x: WX + dx, o: trO }); });
      out += g(arrow2(WX + 250, (yA + yB) / 2, WX + 430, (yA + yB) / 2, '#fff', 16), { o: trO });
    }
    // しゃりんと しゃじく（うえから おりて きて、レールに のる）
    const dn = prog(t, c0 + 0.5, 0.5);
    if (dn > 0) {
      const k = eo(prog(t, tOn - 0.9, 0.9)), hl = win(t, c2 + 0.2, c3, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
      out += `<ellipse cx="${WX + 14 * (1 - k)}" cy="${(yA + yB) / 2 + 20 * (1 - k)}" rx="${70}" ry="${(yB - yA) / 2 + 30}" fill="#3d311f" opacity="${f2(0.14 * dn * (1 - k))}"/>`;
      out += g(axleTop(yA, yB, hl), { x: WX, y: lerp(-70, 0, k) * 0 + (1 - k) * -60, s: 1, o: dn });
      if (k < 1) out += g(axleTop(yA, yB), { x: WX, y: (1 - k) * -60, o: 0 });
    }
    out += topBadge();
    // ふみきり（みぎうえ）
    const ring = prog(t, cueF(3, 0.4), 0.3);
    out += g(xing(t, { on: ring }), { x: 1760, y: 300, s: 0.5 });
    out += kan(1560, 150, t, ring, 0.8);
    out += lab(960, 220, 'でんきは ぐるっと まわる', win(t, 0.2, c1 - 0.2, 0.3), { col: C.blueUi, size: 46 });
    out += tag(WX, (yA + yB) / 2, WX + 250, 730, 'ちかみち', prog(t, c1 + 0.7, 0.3) * (1 - prog(t, c5 + 0.2, 0.3)), { col: '#b98a00', size: 50 });
    out += lab(960, 220, 'レールが しゃりんで つながった', win(t, c2 + 0.3, c3 - 0.1, 0.3), { col: RC.wheelD, size: 46 });
    out += burst(1180, 210, '「でんしゃが きた！」', t, cueF(3, 0.4), { col: RC.sound, size: 50, end: c5 + 0.3 });
    out += lab(1010, 750, 'でんしゃが じぶんの しゃりんで「きたよ」', prog(t, c5 + 1.2, 0.3), { col: C.accent, size: 46 });
    // おねえちゃん
    out += kidShow('S', t, 170, 838, { s: 0.4, start: cue(4) - 0.9, n: 0, bubble: false });
    out += talkBubble('S', 470, 760, 216, 716, 44);
    return out;
  },
});

// 6. とおくで みつける：なりはじめる ばしょは「ならして おきたい じかん × いちばん はやい はやさ」
const FR = { y: 640, fx: 330, cx: 1640, w: 460 };
SCENES.push({
  id: 'far',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), D = sceneDur(NOW.i), { y, fx, cx, w } = FR;
    let out = paperBg() + topBadge();
    out += trackSide(-10, 1930, y);
    // でんしゃ（ひだりから みぎへ、おなじ はやさ）。まえが はたを とおると なりはじめる
    const tF = cueF(2, 0.62), tE = D - 0.5, v = (cx - 60 - fx) / (tE - tF), front = fx + v * (t - tF);
    const ring = t >= tF ? 1 : 0, k = clamp((front - fx) / (cx - 60 - fx));
    out += g(xing(t, { on: ring }), { x: cx, y: y + 8, s: 0.6 });
    out += g(ctext(0, 0, 'ふみきり', { size: 40, w: 900 }), { x: cx, y: y + 88 });
    // はた（ここを とおったら なりはじめる）
    const fO = prog(t, c0 + 0.8, 0.4);
    out += g(flagPole(), { x: fx, y: y + 2, o: fO, s: Math.max(back(fO), 0.001) });
    out += lab(fx + 60, y + 112, 'ここを とおったら なりはじめる', prog(t, c0 + 1.2, 0.3), { col: C.red, size: 38 });
    if (front > -40) out += g(trainSide(RC.trainG, { w }), { x: front - w / 2, y: y - 2 });
    // ながさの やじるし（でんしゃより うえ）
    const aO = prog(t, c0 + 2.0, 0.4), AY = 352;
    out += g(`<path d="M ${fx} ${AY} L ${cx} ${AY} M ${fx + 26} ${AY - 18} L ${fx} ${AY} L ${fx + 26} ${AY + 18} M ${cx - 26} ${AY - 18} L ${cx} ${AY} L ${cx - 26} ${AY + 18} M ${fx} ${AY - 24} L ${fx} ${AY + 24}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: aO });
    out += lab(960, AY, 'ずっと てまえ', aO * (1 - prog(t, cueF(2, 0.45) - 0.3, 0.3)), { col: C.ink, size: 44 });
    out += lab(960, AY, 'やく 800メートル', prog(t, cueF(2, 0.45), 0.3), { col: C.red, size: 48 });
    // きめかた
    const EY = 216;
    const eq = (a, b, c, o, cols) => {
      const sz = 42, ws = [a, b, c].map(s => tw(s, sz, 900) + 64), gap = 76, tot = ws[0] + ws[1] + ws[2] + gap * 2; let x = 960 - tot / 2, r = '';
      [a, b, c].forEach((s, i) => {
        r += `<rect x="${x}" y="${EY - 44}" width="${ws[i]}" height="88" rx="22" fill="#fff" stroke="${cols[i]}" stroke-width="5"/>` + ctext(x + ws[i] / 2, EY + 2, s, { size: sz, w: 900, fill: cols[i] });
        if (i < 2) r += ctext(x + ws[i] + gap / 2, EY + 2, i ? '＝' : '×', { size: 56, w: 900 });
        x += ws[i] + gap;
      });
      return g(r, { o });
    };
    out += eq('ならして おきたい じかん', 'いちばん はやい はやさ', 'てまえの ながさ', win(t, c1 + 0.3, c2 + 0.3, 0.3), [C.accent, C.blueUi, C.red]);
    out += eq('34びょう', 'びょうそく 23.6メートル', 'やく 800メートル', win(t, c2 + 0.5, c3 + 0.1, 0.3), [C.accent, C.blueUi, C.red]);
    out += lab(960, EY, 'はやい でんしゃは きゅうには とまれない', prog(t, c3 + 0.4, 0.3), { col: C.redUi, size: 48 });
    // なって いる じかん
    if (ring) out += g(ringClock(52, k, C.accent) + ctext(0, 92, Math.round(k * 34) + 'びょう', { size: 38, w: 900, fill: C.accent }), { x: 1806, y: 470, o: prog(t, tF, 0.3) });
    out += kidShow('B', t, 1810, 838, { s: 0.4, start: cue(4) - 0.9, n: 0, bubble: false });
    out += talkBubble('B', 1440, 812, 1770, 738, 44);
    return out;
  },
});

// 7. とまる でんしゃも とおりすぎる でんしゃも、おなじ ばしょで みつける → ゆっくりの でんしゃは ながく なる
SCENES.push({
  id: 'slow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), fx = 330, cx = 1380, w = 380, ts = 0.72;
    let out = paperBg() + topBadge();
    const tS = c1 - 0.6;
    const lanes = [[400, RC.trainG, 3.0, 'とおりすぎる でんしゃ（はやい）', 'みじかい', C.accent], [700, RC.trainB, 8.2, 'えきに とまる でんしゃ（ゆっくり）', 'ながい', '#d4612a']];
    out += `<line x1="${fx}" y1="236" x2="${fx}" y2="752" stroke="${C.red}" stroke-width="6" stroke-dasharray="16 12"/>`;
    out += lab(fx + 190, 782, 'おなじ ばしょで みつける', prog(t, c0 + 0.5, 0.3), { col: C.red, size: 42 });
    lanes.forEach(([y, col, dur, name, word, ccol], i) => {
      const v = (cx - 40 - fx) / dur, front = fx + v * (t - tS), k = clamp((front - fx) / (cx - 40 - fx)), tail = front - w * ts;
      const ring = front >= fx && tail < cx + 60 ? 1 : 0;
      out += trackSide(-10, 1930, y);
      out += g(xing(t, { on: ring }), { x: cx, y: y + 6, s: 0.36 });
      if (front > -40 && tail < 1960) out += g(trainSide(col, { w }), { x: front - w * ts / 2, y: y - 2, s: ts });
      out += g(ctext(0, 0, name, { size: 40, w: 900, fill: mix(col, '#000000', 0.25) }), { x: 860, y: y - 196, o: prog(t, c0 + 1.0 + i * 0.6, 0.3) });
      out += g(ringClock(46, k, ccol), { x: 1780, y: y - 196, o: prog(t, tS - 0.4, 0.3) });
      out += lab(1610, y - 196, word, k >= 1 ? prog(t, tS + dur, 0.3) : 0, { col: ccol, size: 42 });
    });
    return out;
  },
});

// 8. さびや おちばで、あいずが つたわりにくい ことが ある → ブレーキを かけて てまえで とめる しくみ
SCENES.push({
  id: 'rust',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), { yA, yB, SX, EX } = TV;
    let out = paperBg();
    const aO = 1 - prog(t, c2 - 0.5, 0.5);
    if (aO > 0) {
      let a = trackTop(-20, 1940, yA, yB) + srcBox(SX, yA, yB) + endWire(EX, yA, yB);
      const WX = 900, dirt = prog(t, c1 - 0.2, 0.6);
      // さび と おちば
      [[-140, 0], [-60, 1], [10, 0], [90, 1], [170, 0], [-200, 1], [240, 1]].forEach(([dx, r], i) => {
        const o = dirt * clamp(prog(t, c1 - 0.2 + i * 0.12, 0.3));
        a += `<ellipse cx="${WX + dx}" cy="${(r ? yB : yA) + (i % 2 ? 3 : -3)}" rx="${38 + (i % 3) * 8}" ry="12" fill="${RC.rust}" opacity="${f2(0.85 * o)}"/>`;
      });
      [[-90, yA - 6, 20], [40, yA + 4, -30], [-20, yB + 2, 50], [120, yB - 6, -10], [200, yA, 70], [-170, yB + 6, 10]].forEach(([dx, y, r], i) => { a += g(leaf(r, i % 2 ? '#d9a13a' : '#c9772b'), { x: WX + dx, y: y + (1 - eo(prog(t, cueF(1, 0.45) + i * 0.15, 0.6))) * -260, s: 1.5, o: prog(t, cueF(1, 0.45) + i * 0.15, 0.3) }); });
      // でんき：しゃりんが のっても、ちかみちが できず、ぐるっと まわった まま
      a += flowDots(t, loopPts(), { o: 1 });
      a += g(axleTop(yA, yB), { x: WX, o: prog(t, c0 + 0.3, 0.4) });
      a += `<line x1="${WX}" y1="${yA + 30}" x2="${WX}" y2="${yB - 30}" stroke="${RC.short}" stroke-width="12" stroke-dasharray="16 16" opacity="${f2(prog(t, cueF(0, 0.5), 0.3))}"/>`;
      a += g(cross(0, 0, 0.6), { x: WX, y: (yA + yB) / 2, o: prog(t, cueF(0, 0.62), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(0, 0.62), 0.3))) });
      out += g(a, { o: aO });
      out += lab(960, 220, 'うまく ふれないと、ちかみちが できない', aO * win(t, cueF(0, 0.5), c1 - 0.1, 0.3), { col: C.redUi, size: 46 });
      out += tag(WX - 140, yA, WX - 330, 230, 'さび', aO * prog(t, c1 + 0.9, 0.3), { col: RC.rust, size: 48 });
      out += tag(WX + 120, yB - 6, WX + 380, 740, 'おちば', aO * prog(t, cueF(1, 0.55), 0.3), { col: '#a8641a', size: 48 });
      out += lab(960, 750, 'あいずが つたわりにくい ことが ある', aO * prog(t, cueF(1, 0.72), 0.3) * 0, { col: C.redUi, size: 44 });
      out += g(xing(t, { on: 0 }), { x: 1760, y: 300, s: 0.5, o: aO });
      out += g(text(0, 0, '？', { size: 100, w: 900, fill: C.ochre }), { x: 1620, y: 170, o: aO * prog(t, cueF(1, 0.72), 0.3) });
    }
    // そのときは：ブレーキを かけて、ふみきりの てまえで とめる
    const bO = prog(t, c2 - 0.2, 0.5);
    if (bO > 0) {
      const y = 620, w = 460, dx = 640, sx = 1290, cx = 1560;
      let b = trackSide(-10, 1930, y);
      b += g(xing(t, { on: 0 }), { x: cx, y: y + 8, s: 0.6 }) + g(ctext(0, 0, 'なって いない', { size: 40, w: 900, fill: C.muted }), { x: cx + 30, y: y + 100 });
      // せんろわきの そうち
      b += `<rect x="${dx - 34}" y="${y + 14}" width="68" height="22" rx="6" fill="${RC.yel}" stroke="${C.ink}" stroke-width="4"/>`;
      b += lab(dx, y + 100, 'せんろわきの そうち', prog(t, c2 + 0.6, 0.3), { col: C.ink, size: 38 });
      // でんしゃ：そうちを とおると ブレーキが かかって、ふみきりの てまえで とまる（みぎむきに すすむ）
      const t0 = c2 + 0.3, tB = t0 + 1.7, v = (dx + 100) / 1.7, T2 = 2 * (sx - dx) / v;
      const u = clamp((t - tB) / T2), front = t < tB ? -100 + v * (t - t0) : dx + (sx - dx) * (2 * u - u * u);
      if (front > -40) b += g(trainSide(RC.trainG, { w }), { x: front - w / 2, y: y - 2 });
      b += burst(dx + 120, 300, 'ブレーキ！', t, tB + 0.1, { col: C.red, size: 64, end: tB + T2 + 1.2, shake: 2 * (1 - u) });
      b += lab(sx - 40, 300, 'ふみきりの てまえで とまる', prog(t, tB + T2 + 1.0, 0.3), { col: C.accent, size: 46 });
      out += g(b, { o: bO });
    }
    out += topBadge();
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const cs = [1, 2, 3, 4, 5].map(k => cue(k));
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cs[0] - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[2][1], CX = 960, CY = 420, NX = -560;
      let a = pop(card(1340, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1060, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['2ほんの レールに でんき', C.blueUi], ['しゃりんと しゃじくが つなぐ', RC.wheelD], ['ちかみちが あいず', RC.sound]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cs[0] - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 54, pad: 44 }), t, cs[0] - 0.2, 400, 196);
      const cnt = ringClock(38, ((((t - cs[0]) / 6) % 1) + 1) % 1, C.accent);
      const two = g(trainSide(RC.trainG, { w: 300 }), { x: -6, y: -2, s: 0.26 }) + g(trainSide(RC.trainB, { w: 300 }), { x: -6, y: 46, s: 0.26 });
      const btn = `<rect x="-40" y="-40" width="80" height="80" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle r="24" fill="${C.red}"/>`;
      const items = [
        [cnt, 'はなれた ほどうで、なりはじめてから かぞえる', C.ink],
        [two, 'とまる でんしゃと とおりすぎる でんしゃを くらべる', C.ink],
        [warnIcon(0.85), 'なったら ぜったいに わたらない', C.red],
        [warnIcon(0.85), 'せんろや しゃだんきの うちがわに はいらない', C.red],
        [btn, 'こまったら ひじょうボタン（おとなが おす）', C.ink],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1160, 48, 900)));
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(108, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, cs[i], 230, 318 + i * 112);
      });
      b += g(text(0, 0, '（おとなと いっしょに）', { size: 34, w: 700, anchor: 'start', fill: C.muted }), { x: 1380, y: 320, o: prog(t, cs[0] + 0.5, 0.3) }) ;
      b += kidShow('K', t, 1720, 800, { s: 0.72, start: cs[0] + 0.8, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「ふみきりは、どうして でんしゃが くると わかるの？」へ';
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
