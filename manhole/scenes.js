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
const TOPIC = 'マンホール';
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
// みのまわり図鑑 動画「マンホールの ふたは、どうして まるいの？」
// 出どころ：everyday-trivia trivia/manhole-round.md（メモ：ideas/notes/manhole.md）
// 絵の約束：ふたは あなより ひとまわり 大きく（あなは ふたの 0.9ばい）、ふちの だんに のっている。
// ななめ上から見た絵（lid3d / hole3d）は、じめんの おくゆきを 0.5ばい、たかさを 0.866ばいに つぶした へいこうとうえい。
// まるい ふたを たてて あなに 入れると、あなの ふちの 2かしょに ひっかかって 止まる（ふたの はば＝ちょっけいは どの むきでも あなより 大きい）。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const maru = (r = 46) => `<circle r="${r}" fill="${C.accent}"/><circle r="${r * 0.5}" fill="none" stroke="#fff" stroke-width="${r * 0.2}"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const rad = d => d * Math.PI / 180;
const f1 = v => (Math.round(v * 10) / 10).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}

// ---------- この動画の絵 ----------
const MH = { road: '#aab0b6', roadD: '#989fa6', walk: '#e2dac8', walkD: '#cfc6b2', iron: '#6a6e75', ironD: '#4b4f55', ironL: '#8f949c', bump: '#878c94', hole: '#131518', wall: '#3d4147', frame: '#5a5e64', ledge: '#33363b', hi: '#f6b500', soil: '#c9a57a', soilD: '#b58f63' };
// かたち（まんなかが 0,0）。R は まるなら はんけい、しかくなら いっぺんの はんぶん
const shp = (shape, R, attrs = '') => shape === 'round' ? `<circle r="${f1(R)}" ${attrs}/>` : `<rect x="${f1(-R)}" y="${f1(-R)}" width="${f1(2 * R)}" height="${f1(2 * R)}" rx="${f1(R * 0.05)}" ${attrs}/>`;
// ふたの おもて（でこぼこの もよう）
function lidFace(shape, R) {
  let o = shp(shape, R, `fill="${MH.iron}"`);
  const step = R / 4.4, b = step * 0.56;
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    const x = i * step, y = j * step;
    if ((shape === 'round' ? Math.hypot(x, y) : Math.max(Math.abs(x), Math.abs(y))) > R * 0.8) continue;
    if (Math.hypot(x, y) < R * 0.3) continue;
    o += `<rect x="${f1(x - b / 2)}" y="${f1(y - b / 2)}" width="${f1(b)}" height="${f1(b)}" rx="${f1(b * 0.25)}" fill="${MH.bump}"/>`;
  }
  o += shp(shape, R * 0.9, `fill="none" stroke="${MH.ironD}" stroke-width="${f1(R * 0.035)}"`);
  o += `<circle r="${f1(R * 0.21)}" fill="${MH.ironL}" stroke="${MH.ironD}" stroke-width="${f1(R * 0.03)}"/><circle r="${f1(R * 0.09)}" fill="${MH.iron}"/>`;
  o += shp(shape, R, `fill="none" stroke="${MH.ironD}" stroke-width="${f1(R * 0.05)}"`);
  return o;
}
const lidBack = (shape, R) => shp(shape, R, `fill="#5d6168" stroke="${MH.ironD}" stroke-width="${f1(R * 0.05)}"`) + shp(shape, R * 0.62, `fill="none" stroke="${MH.ironD}" stroke-width="${f1(R * 0.04)}"`) +
  `<path d="M ${f1(-R * 0.62)} 0 H ${f1(R * 0.62)} M 0 ${f1(-R * 0.62)} V ${f1(R * 0.62)}" stroke="${MH.ironD}" stroke-width="${f1(R * 0.04)}"/>`;

// ---------- ななめ上から見た絵 ----------
const KY = 0.5, KZ = 0.866;
// 面を おく 行列。(cx, cy) は じめん（z=0）での まんなかの 画面の 位置。yaw：じめんの上で まわす、tilt：0＝ねている・90＝たっている、pz：まんなかの たかさ
function planeM(cx, cy, yaw, tilt, pz = 0) {
  const p = rad(yaw), q = rad(tilt), cp = Math.cos(p), sp = Math.sin(p), cq = Math.cos(q), sq = Math.sin(q);
  return { a: cp, b: -sp * KY, c: -cq * sp, d: -(cq * cp * KY + sq * KZ), e: cx, f: cy - pz * KZ, n: [sq * sp, -sq * cp, cq], sq, cq, cp, sp };
}
const mstr = (M, k = 0) => `matrix(${M.a.toFixed(4)} ${M.b.toFixed(4)} ${M.c.toFixed(4)} ${M.d.toFixed(4)} ${f1(M.e + M.n[0] * k)} ${f1(M.f - (M.n[1] * KY + M.n[2] * KZ) * k)})`;
// あな（ふちの わく・だん・あな）。id は あなの 口の clipPath の 名前に なる
function hole3d(id, shape, r, cx, cy, yaw, { R = r / 0.9, hi = 0 } = {}) {
  const m = mstr(planeM(cx, cy, yaw, 0, 0));
  let o = `<clipPath id="${id}">${shp(shape, r, `transform="${m}"`)}</clipPath>`;
  o += `<g transform="${m}">${shp(shape, R * 1.14, `fill="${MH.frame}" stroke="${MH.ironD}" stroke-width="5"`)}${shp(shape, R * 1.01, `fill="${MH.ledge}"`)}${shp(shape, r, `fill="${MH.wall}"`)}</g>`;
  o += `<g clip-path="url(#${id})"><g transform="translate(0 ${f1(r * 0.5)})"><g transform="${m}">${shp(shape, r, `fill="${MH.hole}"`)}</g></g></g>`;
  if (hi > 0) o += `<g transform="${m}" opacity="${hi}">${shp(shape, (R * 1.01 + r) / 2, `fill="none" stroke="${MH.hi}" stroke-width="${f1(R * 1.01 - r + 6)}"`)}</g>`;
  return o;
}
// ふた。holeClip を わたすと、じめんより 下の 部分は あなの 口から 見える ところだけ かく
function lid3d(id, shape, R, cx, cy, { yaw = 0, tilt = 0, pz = 0, th = 18, holeClip = null, o = 1 } = {}) {
  if (o <= 0.001) return '';
  const M = planeM(cx, cy, yaw, tilt, pz), top = -M.n[1] * KZ + M.n[2] * KY >= 0, K = 6, layers = [];
  for (let k = 0; k <= K; k++) {
    const off = top ? -th * (1 - k / K) : -th * (k / K);
    layers.push([mstr(M, off), k < K ? shp(shape, R, `fill="${MH.ironD}"`) : (top ? lidFace(shape, R) : lidBack(shape, R))]);
  }
  const low = pz - R * Math.abs(M.sq);
  let body;
  if (low >= -0.5 || !holeClip) body = layers.map(([m, s]) => `<g transform="${m}">${s}</g>`).join('');
  else {
    const v0 = -pz / Math.max(M.sq, 0.02);
    body = `<clipPath id="${id}A"><rect x="${f1(-2 * R)}" y="${f1(v0)}" width="${f1(4 * R)}" height="${f1(4 * R)}"/></clipPath><clipPath id="${id}B"><rect x="${f1(-2 * R)}" y="${f1(v0 - 4 * R)}" width="${f1(4 * R)}" height="${f1(4 * R)}"/></clipPath>`;
    body += `<g clip-path="url(#${holeClip})">` + layers.map(([m, s]) => `<g transform="${m}"><g clip-path="url(#${id}B)">${s}</g></g>`).join('') + `</g>`;
    body += layers.map(([m, s]) => `<g transform="${m}"><g clip-path="url(#${id}A)">${s}</g></g>`).join('');
  }
  return o < 1 ? `<g opacity="${o}">${body}</g>` : body;
}
// じめんに おちる かげ
function shadow3d(shape, R, cx, cy, yaw, tilt, o = 0.22) {
  const M = planeM(cx, cy, yaw, tilt, 0);
  return `<g transform="matrix(${M.a.toFixed(4)} ${M.b.toFixed(4)} ${M.c.toFixed(4)} ${(-M.cq * M.cp * KY).toFixed(4)} ${f1(cx)} ${f1(cy)})" opacity="${o}">${shp(shape, R, 'fill="#1c1f24"')}</g>`;
}
// どうろ（アスファルト）
const SPECK = Array.from({ length: 90 }, (_, i) => [rnd(i, 21) * 1920, 150 + rnd(i, 22) * 930, 3 + rnd(i, 23) * 4]);
const roadBg = () => `<rect width="1920" height="1080" fill="${MH.road}"/>` + SPECK.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${MH.roadD}"/>`).join('') +
  `<rect width="1920" height="118" fill="${MH.walk}"/><rect y="118" width="1920" height="18" fill="${MH.walkD}"/>`;
// ほどう（しきいし）
const walkBg = (y0 = 600) => {
  let o = `<rect y="${y0}" width="1920" height="${1080 - y0}" fill="${MH.walk}"/>`;
  [0.12, 0.3, 0.55, 0.85].forEach(k => { o += `<line x1="0" y1="${y0 + (1080 - y0) * k}" x2="1920" y2="${y0 + (1080 - y0) * k}" stroke="${MH.walkD}" stroke-width="5"/>`; });
  for (let i = -8; i <= 8; i++) o += `<line x1="${960 + i * 170}" y1="${y0}" x2="${960 + i * 300}" y2="1080" stroke="${MH.walkD}" stroke-width="5"/>`;
  return o + `<rect y="${y0 - 6}" width="1920" height="12" fill="${MH.walkD}"/>`;
};
// たてもの（ドアも まども しかく）
function bldg(x, w, h, col, { door = false, cols = 2, rows = 2, hi = 0 } = {}) {
  const y0 = 600 - h, ws = 76, gx = (w - cols * ws) / (cols + 1);
  let o = `<rect x="${x}" y="${y0}" width="${w}" height="${h}" fill="${col}"/><rect x="${x - 10}" y="${y0 - 16}" width="${w + 20}" height="24" rx="6" fill="${mix(col, '#000000', 0.2)}"/>`;
  const sq = (X, Y, W, H) => hi > 0 ? `<rect x="${X - 10}" y="${Y - 10}" width="${W + 20}" height="${H + 20}" fill="none" stroke="${C.blue}" stroke-width="8" stroke-dasharray="16 10" stroke-dashoffset="${-NOW.t * 30}" opacity="${hi}"/>` : '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + gx + c * (ws + gx), wy = y0 + 48 + r * 118;
    if (door && r === rows - 1 && c === 0) continue;
    o += `<rect x="${wx}" y="${wy}" width="${ws}" height="${ws}" fill="#bfe0f2" stroke="#fff" stroke-width="7"/><path d="M ${wx + ws / 2} ${wy} v ${ws} M ${wx} ${wy + ws / 2} h ${ws}" stroke="#fff" stroke-width="5"/>` + sq(wx, wy, ws, ws);
  }
  if (door) { const dx = x + gx - 6, dw = 90, dh = 160; o += `<rect x="${dx}" y="${600 - dh}" width="${dw}" height="${dh}" fill="${mix(col, '#5a3a2a', 0.75)}"/><circle cx="${dx + dw - 18}" cy="${600 - dh / 2}" r="7" fill="#f6d26b"/>` + sq(dx, 600 - dh, dw, dh - 14); }
  return o;
}
const OPTS = [['①', 'まるい ほうが、つくるのが かんたんだから'], ['②', 'まるいと、あなの なかに おちないから'], ['③', 'まるいと、くるまが ふんでも おとが しないから']];

// 1. つかみ：あしもとに まるい ふた。ドアも まども しかくいのに
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), LX = 1180, LY = 745, R = 150;
    let out = `<rect width="1920" height="1080" fill="#d8ecf7"/>` + cloud(380 + t * 6, 150, 0.7, '#ffffff', 0.9) + cloud(1500 - t * 4, 110, 0.55, '#ffffff', 0.85);
    const hi = prog(t, c2 + 0.2, 0.4) * (1 - prog(t, c3 - 0.2, 0.4));
    out += bldg(120, 330, 300, '#f0d9b5', { door: true, hi }) + bldg(500, 300, 390, '#e8b7a0', { rows: 3, hi }) + bldg(850, 360, 280, '#c9dcc0', { door: true, cols: 3, hi }) + bldg(1260, 300, 420, '#d9c8e6', { rows: 3, hi }) + bldg(1610, 260, 320, '#f3e2a6', { door: true, hi });
    out += walkBg(600);
    // ふた（ほどうの うえ）
    out += `<g transform="${mstr(planeM(LX, LY, 0, 0, 0))}">${shp('round', R * 1.14, `fill="${MH.frame}" stroke="${MH.ironD}" stroke-width="5"`)}</g>` + lid3d('hk', 'round', R, LX, LY, { th: 4 });
    const lk = prog(t, cueF(0, 0.3), 0.4) * (1 - prog(t, c2 - 0.2, 0.4)), lk2 = prog(t, cueF(2, 0.55), 0.4);
    const ringO = Math.max(lk, lk2) * (0.7 + 0.3 * Math.sin(t * 6));
    out += `<ellipse cx="${LX}" cy="${LY}" rx="${R * 1.28}" ry="${R * 1.28 * KY}" fill="none" stroke="${lk2 > 0 ? C.red : MH.hi}" stroke-width="12" opacity="${ringO}"/>`;
    out += lab(LX + 10, LY - 170, 'マンホールの ふた', prog(t, cueF(0, 0.62), 0.3) * (1 - prog(t, c2 - 0.2, 0.3)), { size: 44 });
    // しかく と まる
    out += lab(690, 150, 'ドアも まども しかく', prog(t, c2 + 0.5, 0.3) * (1 - prog(t, c3 - 0.2, 0.3)), { col: C.blueUi, size: 46 });
    out += lab(LX + 10, LY - 170, 'ふたは まる', lk2 * (1 - prog(t, c3 + 0.9, 0.3)), { col: C.redUi, size: 46 });
    // こどもたち
    out += kidShow('S', t, 330, 850, { s: 0.5, start: 0.1, n: 0, bubble: false, look: [8, 6] });
    out += kidShow('B', t, 520, 850, { s: 0.5, start: 0.3, n: 1, look: [8, 6] });
    out += pop(bigQ(150), t, c3 + 0.8, 1500, 700);
    out += lab(LX + 10, LY - 170, 'どうして まるいの？', prog(t, c3 + 1.2, 0.3), { col: C.redUi, size: 46 });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">マンホールの ふたは、</text>`, { x: 960, y: 360, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${C.red}">まるい</tspan>の？</text>`, { x: 960, y: 530, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      // ころがって くる ふた（みぎへ すすむ ＝ とけいまわり）
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) { const r = 100, xx = lerp(60, 960, eo(prog(t, tt0 + 1.5, 2.2))); out += g(lidFace('round', r), { x: xx, y: 760, r: (xx - 960) / r * 180 / Math.PI, o: bo }); }
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして まるいの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // まるい ふた。さいごに しかくい ふたに かわる（つぎは しかくで ためす）
    const m = eio(prog(t, cue(4) + 1.0, 0.7));
    out += pop(g(lidFace('round', 100), { o: 1 - m, r: m * 90 }) + g(lidFace('square', 88), { o: m, r: (1 - m) * -90 }), t, cue(0) + 0.6, 1690, 300);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1690, y: 150, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.6, 0.3)) });
    out += burst(1700, 462, 'しかくで ためす', t, cue(4) + 1.6, { col: C.blueUi, size: 30 });
    out += kidShow('S', t, 1770, 860, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 620, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. しかくい ふた：まっすぐなら ふちに ひっかかる。たてて ななめに むけると ストンと おちる
SCENES.push({
  id: 'square',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), R = 210, r = R * 0.9, CX = 900, CY = 620;
    let out = roadBg();
    const up1 = eio(prog(t, c1 + 0.3, 0.8)) - eio(prog(t, c1 + 2.4, 0.8));
    out += hole3d('sqh', 'square', r, CX, CY, 45, { R, hi: up1 * (0.6 + 0.4 * Math.sin(t * 7)) });
    // ふたの うごき
    const land = eo(prog(t, c0 + 0.2, 0.9)), st = eio(prog(t, c2 + 0.2, 1.5));
    const ta = c2 + 2.1, tb = Math.max(ta + 1.2, c3 - 0.9), turn = eio(prog(t, ta, tb - ta));
    const fall = prog(t, c3 + 0.05, 0.7);
    const tilt = 90 * st, yaw = lerp(45, 0, turn);
    let pz = lerp(520, 0, land) + 150 * up1 + lerp(0, R, st) + 70 * Math.sin(Math.PI * st) - (R * 2 + 360) * fall * fall;
    if (pz > 4 && fall <= 0) out += shadow3d('square', R, CX, CY, yaw, tilt, 0.2 * Math.min(1, land * 2));
    out += lid3d('sql', 'square', R, CX, CY, { yaw, tilt, pz, holeClip: 'sqh', o: prog(t, c0 + 0.2, 0.25) });
    // ふだ
    const LB = (s, a, b, o = {}) => lab(300, 420, s, win(t, a, b, 0.3), { size: 44, ...o });
    out += LB('しかくい ふた', c0 + 1.2, c1 + 0.2);
    out += LB('ふちに ひっかかる', c1 + 1.0, c2 - 0.1, { col: C.accent });
    out += g(maru(38), { x: 300, y: 530, o: win(t, c1 + 2.6, c2 - 0.1, 0.3), s: lerp(1.4, 1, eo(prog(t, c1 + 2.6, 0.3))) });
    out += LB('ふたを たてる', c2 + 0.3, ta + 0.2, { col: C.blueUi });
    out += LB('ななめに むける', ta + 0.2, c3 + 0.2, { col: C.blueUi });
    // まわす むきの やじるし
    const ao = win(t, ta + 0.1, tb + 0.2, 0.3);
    if (ao > 0) out += g(`<path d="M ${CX + 290} ${CY - 250} Q ${CX + 340} ${CY - 170} ${CX + 262} ${CY - 120}" fill="none" stroke="${C.blueUi}" stroke-width="12" stroke-linecap="round"/><path d="M ${CX + 244} ${CY - 108} l 44 -6 l -18 -36 Z" fill="${C.blueUi}"/>`, { o: ao });
    out += burst(CX, CY - 250, 'ストン！', t, c3 + 0.35, { col: C.red, size: 84, shake: prog(t, c3 + 0.35, 0.1) * (1 - prog(t, c3 + 0.9, 0.3)) * 6 });
    const dn = prog(t, c3 + 0.9, 0.4);
    if (dn > 0) out += g(arrow2(CX, CY - 120, CX, CY - 20 + Math.sin(t * 6) * 8, C.red, 14), { o: dn });
    out += LB('あなに おちた', c3 + 1.0, 99, { col: C.red });
    out += g(batsu(38), { x: 300, y: 530, o: prog(t, c3 + 1.3, 0.3), s: lerp(1.4, 1, eo(prog(t, c3 + 1.3, 0.3))) });
    // こどもたち
    out += kidShow('S', t, 1640, 850, { s: 0.5, start: 0.2, n: 0, look: [-8, 2], eyes: fall > 0 ? 'wide' : null });
    out += kidShow('B', t, 1790, 850, { s: 0.5, start: 0.4, n: 1, bubble: false, look: [-8, 2], eyes: fall > 0 ? 'wide' : null, mouth: fall > 0 ? 'o' : null });
    out += topBadge();
    return out;
  },
});

// 4. しかくは、ふちより「かどから かど」の ほうが ながい（やく 1.4ばい）。だから ななめだと あなの ほうが ひろい
SCENES.push({
  id: 'diag',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), A = 180, SX = 370, SY = 500, BX = 700, bY = 400, rY = 560, D = 2 * A * Math.SQRT2;
    let out = paperBg() + topBadge();
    out += pop(lidFace('square', A), t, 0.3, SX, SY);
    const eb = eo(prog(t, cueF(0, 0.1), 0.7)), er = eo(prog(t, cueF(0, 0.4), 0.9)), mv = eio(prog(t, c1 - 0.4, 1.0));
    const ln = (p, q, col, w, o = 1) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
    // ふたの うえに のこる せん
    if (eb > 0) out += ln([SX - A, SY + A + 34], [SX - A + 2 * A * eb, SY + A + 34], C.blue, 12, mv > 0 ? 0.35 : 1);
    if (er > 0) out += ln([SX - A, SY + A], [SX - A + 2 * A * er, SY + A - 2 * A * er], C.red, 12, mv > 0 ? 0.35 : 1);
    out += lab(SX, SY + A + 100, 'ふち', prog(t, cueF(0, 0.1) + 0.5, 0.3), { col: C.blueUi, size: 44 });
    out += lab(SX, SY - A - 70, 'かどから かど', prog(t, cueF(0, 0.4) + 0.7, 0.3), { col: C.redUi, size: 44 });
    // ぬけ出して、よこに ならべて くらべる
    if (mv > 0) {
      out += ln([lerp(SX - A, BX, mv), lerp(SY + A + 34, bY, mv)], [lerp(SX + A, BX + 2 * A, mv), lerp(SY + A + 34, bY, mv)], C.blue, 26);
      out += ln([lerp(SX - A, BX, mv), lerp(SY + A, rY, mv)], [lerp(SX + A, BX + D, mv), lerp(SY - A, rY, mv)], C.red, 26);
      const lo = prog(t, c1 + 0.7, 0.3);
      out += g(text(BX - 12, bY - 54, 'ふち', { size: 44, w: 900, fill: C.blueUi, anchor: 'start' }) + text(BX - 12, rY - 54, 'かどから かど', { size: 44, w: 900, fill: C.redUi, anchor: 'start' }), { o: lo });
      const xo = prog(t, cueF(1, 0.45), 0.4);
      out += g(`<line x1="${BX + 2 * A}" y1="${bY - 40}" x2="${BX + 2 * A}" y2="${rY + 40}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="12 10"/>` +
        `<rect x="${BX + 2 * A}" y="${rY - 13}" width="${f1(D - 2 * A)}" height="26" fill="${C.yellow}" opacity="${0.55 + 0.35 * Math.sin(t * 6)}"/>` + text(BX + 2 * A + (D - 2 * A) / 2, rY + 56, 'ここが ながい', { size: 34, w: 900, fill: C.redUi }), { o: xo });
      out += pop(badge('やく 1.4ばい', { fill: C.red, size: 56, pad: 44 }), t, cueF(1, 0.62), BX + 200, 730, { end: c2 + 0.3 });
    }
    // うえから みた あな。たてた ふた（ほそい ぼう）を ななめに むけると すきまが できて おちる
    const hO = prog(t, c2 - 0.3, 0.5);
    if (hO > 0) {
      const HX = 1560, HY = 470, hr = A * 0.9, ang = 45 * eio(prog(t, cueF(2, 0.18), 1.5)), fl = prog(t, cueF(2, 0.72), 0.7);
      let h = shp('square', A * 1.14, `fill="${MH.frame}" stroke="${MH.ironD}" stroke-width="5"`) + shp('square', A * 1.01, `fill="${MH.ledge}"`) + shp('square', hr, `fill="${MH.hole}"`);
      h += g(`<line x1="${-hr}" y1="${hr}" x2="${hr}" y2="${-hr}" stroke="${C.red}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: prog(t, cueF(2, 0.3), 0.4) * 0.9 });
      // ふた（うえから 見ると ほそい ぼう）。はしが ふちに のって いる あいだは あかい しるし
      const on = ang < 20 ? 1 : 0;
      h += g(`<rect x="${-A}" y="-17" width="${2 * A}" height="34" rx="6" fill="${MH.iron}" stroke="${MH.ironD}" stroke-width="5"/><rect x="${-A + 10}" y="-9" width="${2 * A - 20}" height="8" rx="4" fill="${MH.ironL}"/>` +
        (on ? `<circle cx="${-A + 10}" cy="0" r="16" fill="none" stroke="${MH.hi}" stroke-width="7"/><circle cx="${A - 10}" cy="0" r="16" fill="none" stroke="${MH.hi}" stroke-width="7"/>` : ''), { r: -ang, s: lerp(1, 0.5, fl * fl), o: 1 - fl * fl });
      out += g(h, { x: HX, y: HY, o: hO });
      out += lab(HX, 200, 'うえから みると', hO, { size: 42 });
      out += lab(HX, 740, 'ななめだと あなの ほうが ひろい', prog(t, cueF(2, 0.45), 0.3), { col: C.redUi, size: 38 });
      out += burst(HX, HY, 'ストン！', t, cueF(2, 0.72) + 0.5, { col: C.red, size: 56 });
    }
    return out;
  },
});

// 5. まるい ふた：どの むきでも はばが おなじ。たてても ななめでも あなの ふちに ひっかかる
SCENES.push({
  id: 'round',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), R = 210, r = R * 0.9, CX = 1000, CY = 620, h0 = Math.sqrt(R * R - r * r);
    let out = roadBg();
    out += hole3d('rdh', 'round', r, CX, CY, 0, { R });
    const land = eo(prog(t, c0 + 0.2, 0.9)), st = eio(prog(t, c2 + 0.2, 1.3)), dr = prog(t, c2 + 1.6, 0.35), tau = t - (c2 + 1.95);
    const sp0 = c2 + 2.4, sp1 = c4 - 0.9, lb = eio(prog(t, c4 - 0.6, 1.1));
    let yaw = 540 * eio(prog(t, sp0, sp1 - sp0));
    let tilt = 90 * st - 40 * Math.pow(Math.sin(Math.PI * prog(t, c2 + 3.2, 3.4)), 2) - 34 * Math.pow(Math.sin(Math.PI * prog(t, c3 + 0.6, 3.4)), 2);
    let pz = lerp(520, 0, land) + lerp(0, R + 50, st);
    if (dr > 0) pz = lerp(R + 50, h0, dr * dr) + (tau > 0 ? 16 * Math.exp(-5 * tau) * Math.abs(Math.sin(16 * tau)) : 0);
    const caught = dr >= 1 && lb <= 0;
    if (lb > 0) { tilt = lerp(tilt, 0, lb); pz = lerp(h0, R * Math.sin(rad(tilt)) + 3, clamp(lb * 3)); }
    if (pz > 4 && !caught && dr <= 0) out += shadow3d('round', R, CX, CY, yaw, tilt, 0.2 * Math.min(1, land * 2));
    out += lid3d('rdl', 'round', R, CX, CY, { yaw, tilt, pz, holeClip: 'rdh', o: prog(t, c0 + 0.2, 0.25) });
    // ひっかかって いる 2かしょ
    if (caught) {
      const q = rad(tilt), p = rad(yaw), v0 = -h0 / Math.sin(q), u0 = Math.sqrt(Math.max(0, R * R - v0 * v0)), pu = 0.6 + 0.4 * Math.sin(t * 8);
      [-1, 1].forEach(sg => {
        const wx = sg * u0 * Math.cos(p) - v0 * Math.cos(q) * Math.sin(p), wy = sg * u0 * Math.sin(p) + v0 * Math.cos(q) * Math.cos(p);
        out += `<circle cx="${f1(CX + wx)}" cy="${f1(CY - wy * KY)}" r="${f1(20 + 6 * pu)}" fill="none" stroke="${MH.hi}" stroke-width="9" opacity="${prog(tau, 0, 0.3)}"/>`;
      });
    }
    // ふだ（ひだり）
    const LB = (s, a, b, o = {}) => lab(1560, 300, s, win(t, a, b, 0.3), { size: 44, ...o });
    out += LB('まるい ふた', c0 + 1.2, c1 - 0.1);
    out += LB('たてても', c2 + 0.3, c2 + 3.0, { col: C.blueUi });
    out += LB('ななめに むけても', c2 + 3.0, c3 - 0.1, { col: C.blueUi });
    out += g(lab(1560, 400, 'ふちに ひっかかる', 1, { col: C.accent, size: 40 }), { o: win(t, c2 + 2.2, c3 - 0.1, 0.3) });
    out += burst(1540, 330, 'とおりぬけない！', t, c3 + 0.9, { col: C.accent, size: 44, end: c4 - 0.3 });
    out += g(maru(44), { x: 1540, y: 490, o: win(t, c3 + 1.4, c4 - 0.3, 0.3), s: lerp(1.4, 1, eo(prog(t, c3 + 1.4, 0.3))) });
    // はばは どの むきでも おなじ（ひだりの カード）
    const cO = win(t, c1 - 0.2, c4 - 0.4, 0.4);
    if (cO > 0) {
      const a = (t - c1) * 50, RR = 150;
      let c = card(500, 560) + g(lidFace('round', RR), { y: -40 });
      c += `<g transform="translate(0 -40) rotate(${f1(a)})"><line x1="${-RR}" y1="0" x2="${RR}" y2="0" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/><path d="M ${-RR} -26 v 52 M ${RR} -26 v 52" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/></g>`;
      c += text(0, 168, 'はばは どの むきでも', { size: 40, w: 900 }) + text(0, 222, 'おなじ', { size: 46, w: 900, fill: C.red });
      out += g(c, { x: 330, y: 480, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    // きたきゅうしゅうしの せつめい
    const qO = prog(t, c4 + 0.2, 0.5);
    if (qO > 0) {
      let c = card(600, 330) + text(0, -70, '「ふたが なかに', { size: 46, w: 900 }) + text(0, -8, 'おちない ため」', { size: 46, w: 900, fill: C.red });
      c += text(0, 76, 'きたきゅうしゅうしの', { size: 32, w: 700, fill: C.muted }) + text(0, 118, 'じょうげすいどうきょく', { size: 32, w: 700, fill: C.muted });
      out += g(c, { x: 1580, y: 400, o: qO, s: lerp(0.95, 1, eo(qO)) });
    }
    out += topBadge();
    return out;
  },
});

// 6. てつの ふた：とかした てつを かたに ながす → なん十キロも → たてて ころがせる（とも いわれる）
const worker = (t, walk = 1) => {
  const sw = Math.sin(t * 7) * 24 * walk;
  return `<line x1="-8" y1="-170" x2="${f1(-8 - sw)}" y2="-8" stroke="#3f5f8a" stroke-width="36" stroke-linecap="round"/><line x1="8" y1="-170" x2="${f1(8 + sw)}" y2="-8" stroke="#4a6fa0" stroke-width="36" stroke-linecap="round"/>
    <rect x="-54" y="-350" width="108" height="210" rx="42" fill="#5b88c4"/>
    <line x1="14" y1="-300" x2="128" y2="-262" stroke="#4f7ab3" stroke-width="32" stroke-linecap="round"/><circle cx="134" cy="-260" r="19" fill="${CH.skin}"/>
    <circle cx="6" cy="-412" r="64" fill="${CH.skin}"/><path d="M -62 -424 A 68 68 0 0 1 74 -424 L 98 -420 L 98 -406 L -62 -406 Z" fill="${C.yellow}"/>
    <circle cx="38" cy="-396" r="7" fill="${CH.line}"/><path d="M 34 -372 q 12 9 24 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="-378" r="10" fill="${CH.cheek}" opacity="0.7"/>`;
};
SCENES.push({
  id: 'iron',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // A とかした てつを かたに ながして かためる
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      const HOT = '#ff9a2e', fill = eo(prog(t, c0 + 1.2, 2.2)), pourO = win(t, c0 + 0.7, c0 + 3.5, 0.3), outT = cueF(0, 0.5), ok = eio(prog(t, outT, 1.3));
      let a = '';
      // かた（すなの はこ）
      a += `<rect x="470" y="560" width="560" height="190" rx="18" fill="#b98f62" stroke="#8a6a45" stroke-width="6"/><rect x="560" y="560" width="380" height="54" fill="#5e4630"/>`;
      a += `<rect x="560" y="${f1(614 - 54 * fill)}" width="380" height="${f1(54 * fill)}" fill="${HOT}"/>`;
      a += `<rect x="470" y="556" width="90" height="12" fill="#8a6a45"/><rect x="940" y="556" width="90" height="12" fill="#8a6a45"/>`;
      a += lab(750, 800, 'かた', prog(t, c0 + 0.6, 0.3), { size: 42, col: '#7a5a3a' });
      // ひしゃく
      const tip = -32 * pourO;
      a += `<g transform="translate(470 330) rotate(${f1(tip)})"><rect x="-330" y="-16" width="230" height="32" rx="14" fill="#6b6f76"/><path d="M -120 -80 L 120 -80 L 92 80 L -92 80 Z" fill="#555a61" stroke="${MH.ironD}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="0" cy="-80" rx="120" ry="20" fill="${HOT}"/><ellipse cx="0" cy="-80" rx="120" ry="20" fill="#fff3b0" opacity="${0.4 + 0.2 * Math.sin(t * 9)}"/></g>`;
      if (pourO > 0) a += `<path d="M 590 300 Q 640 330 648 ${f1(lerp(320, 600, clamp(pourO * 2)))}" fill="none" stroke="${HOT}" stroke-width="22" stroke-linecap="round" opacity="${pourO}"/><circle cx="648" cy="600" r="${f1(40 + 8 * Math.sin(t * 12))}" fill="#ffd98a" opacity="${0.5 * pourO}" filter="url(#soft)"/>`;
      a += lab(330, 180, 'とかした てつ', prog(t, c0 + 0.5, 0.3), { size: 42, col: '#c8602c' });
      // できた ふた（あつい オレンジ → さめて はいいろ）
      if (ok > 0) {
        const lx = lerp(750, 1400, ok), ly = lerp(560, 440, ok) - 120 * Math.sin(Math.PI * ok), cool = prog(t, outT + 1.0, 1.6);
        a += g(lidFace('round', 170) + `<circle r="170" fill="${HOT}" opacity="${0.85 * (1 - cool)}"/>`, { x: lx, y: ly, s: lerp(0.5, 1, ok), o: Math.min(1, ok * 4) });
      }
      a += chipsRow([['じょうぶ', C.accent], ['ながもち', C.blueUi]], t, 1400, 700, { start: cueF(0, 0.78), step: 0.7, size: 44, gap: 28 });
      out += g(a, { o: aO });
    }
    // B おもさ：なん十キロも
    const bO = win(t, c1 - 0.2, c2 - 0.05, 0.4);
    if (bO > 0) {
      const dp = eo(prog(t, c1 + 0.2, 0.5)), nd = eo(prog(t, c1 + 0.7, 0.9)), sqz = Math.sin(Math.PI * prog(t, c1 + 0.7, 0.35)) * 10;
      let b = `<rect x="680" y="${620 + sqz}" width="560" height="${190 - sqz}" rx="26" fill="#aab6bd" stroke="#7d8a92" stroke-width="6"/><ellipse cx="960" cy="${620 + sqz}" rx="300" ry="150" fill="#d5dde1" stroke="#7d8a92" stroke-width="6"/>`;
      b += lid3d('irw', 'round', 230, 960, 612 + sqz, { pz: lerp(360, 0, dp), th: 20, o: prog(t, c1 + 0.2, 0.2) });
      b += `<circle cx="960" cy="${742 + sqz / 2}" r="56" fill="#fff" stroke="#7d8a92" stroke-width="6"/>` + [...Array(9)].map((_, i) => { const an = rad(-200 + i * 27.5); return `<line x1="${f1(960 + Math.cos(an) * 40)}" y1="${f1(742 + Math.sin(an) * 40)}" x2="${f1(960 + Math.cos(an) * 50)}" y2="${f1(742 + Math.sin(an) * 50)}" stroke="#7d8a92" stroke-width="4"/>`; }).join('');
      const na = rad(-200 + 205 * nd + Math.sin(t * 14) * 3 * (1 - prog(t, c1 + 1.6, 0.8)));
      b += `<line x1="960" y1="${742 + sqz / 2}" x2="${f1(960 + Math.cos(na) * 44)}" y2="${f1(742 + sqz / 2 + Math.sin(na) * 44)}" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/><circle cx="960" cy="${742 + sqz / 2}" r="8" fill="${C.ink}"/>`;
      b += burst(960, 250, 'なんじゅっキロも！', t, c1 + 1.3, { col: C.redUi, size: 64 });
      b += g(text(0, 0, 'ずっしり', { size: 54, w: 900, fill: C.muted }), { x: 1420, y: 560, o: prog(t, c1 + 0.9, 0.3), r: 8 }) + g(text(0, 0, 'ずっしり', { size: 54, w: 900, fill: C.muted }), { x: 500, y: 560, o: prog(t, c1 + 1.1, 0.3), r: -8 });
      out += g(b, { o: bO });
    }
    // C たてて ころがして はこぶ（とも いわれて いる）
    const cO = prog(t, c2 - 0.4, 0.4);
    if (cO > 0) {
      const RR = 150, GY = 800, x = lerp(520, 1420, prog(t, c2 + 0.2, sceneDur(NOW.i) - c2 - 0.2));
      let c = `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="${MH.walk}"/><rect x="0" y="${GY - 5}" width="1920" height="10" fill="${MH.walkD}"/>`;
      c += g(worker(t), { x: x - RR - 122, y: GY, s: 0.86 });
      c += g(lidFace('round', RR), { x, y: GY - RR, r: (x - 520) / RR * 180 / Math.PI });
      c += [0, 1, 2].map(i => `<line x1="${f1(x - RR - 330 - i * 46)}" y1="${GY - 60 - i * 70}" x2="${f1(x - RR - 400 - i * 46)}" y2="${GY - 60 - i * 70}" stroke="${C.muted}" stroke-width="8" stroke-linecap="round" opacity="0.5"/>`).join('');
      c += lab(960, 220, 'まるければ、たてて ころがして はこべる', prog(t, c2 + 0.5, 0.3), { size: 46, col: C.blueUi });
      c += g(text(960, 312, '…とも いわれて います', { size: 40, w: 700, fill: C.muted }), { o: prog(t, cueF(2, 0.6), 0.3) });
      out += g(c, { o: cO });
    }
    return out;
  },
});

// 7. しかくい ふたも ある：ひとが 出入り しない ハンドホールなど
SCENES.push({
  id: 'handhole',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), GY = 480;
    let out = paperBg();
    const cut = prog(t, c1 - 0.2, 0.6);
    // じめんの なか
    out += g(`<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="${MH.soil}"/>` + SPECK.filter(([, y]) => y > GY + 20).map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r + 2)}" fill="${MH.soilD}"/>`).join('') + `<rect x="0" y="${GY - 16}" width="1920" height="22" fill="${MH.road}"/>`, { o: cut });
    // うえから 見た ふた
    out += pop(lidFace('round', 112), t, c0 + 0.2, 500, 280);
    out += pop(lidFace('square', 84), t, c0 + 0.9, 1360, 290);
    const hl = win(t, c0 + 1.3, c1 + 0.3, 0.3);
    out += `<rect x="${1360 - 112}" y="${290 - 112}" width="224" height="224" rx="20" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="18 12" stroke-dashoffset="${-t * 30}" opacity="${hl}"/>`;
    out += lab(1360, 130, 'しかくい ふた', hl, { col: C.redUi, size: 44 });
    out += lab(790, 240, 'マンホール', cut, { size: 46 }) + lab(790, 330, 'ひとが はいる', prog(t, cueF(1, 0.25), 0.3), { size: 40, col: C.accent });
    out += lab(1660, 240, 'ハンドホール', prog(t, cueF(1, 0.5), 0.3), { size: 46 }) + lab(1660, 330, 'ひとは はいらない', prog(t, cueF(1, 0.36), 0.3), { size: 40, col: C.redUi });
    if (cut > 0) {
      // マンホール：ふかい たてあな と はしご と さぎょうの ひと
      let a = `<rect x="390" y="${GY}" width="220" height="640" fill="#eef2f3" stroke="#8d949a" stroke-width="8"/><rect x="372" y="${GY - 20}" width="256" height="26" rx="6" fill="${MH.iron}" stroke="${MH.ironD}" stroke-width="4"/>`;
      for (let i = 0; i < 10; i++) a += `<path d="M 398 ${GY + 50 + i * 56} h 34" stroke="#8d949a" stroke-width="9" stroke-linecap="round"/>`;
      const wy = GY + 170 + Math.sin(t * 2) * 14;
      a += `<g transform="translate(510 ${f1(wy)})"><rect x="-52" y="30" width="104" height="150" rx="40" fill="#5b88c4"/><line x1="-30" y1="60" x2="-84" y2="20" stroke="#4f7ab3" stroke-width="26" stroke-linecap="round"/><circle cx="-86" cy="18" r="15" fill="${CH.skin}"/><circle cx="0" cy="0" r="52" fill="${CH.skin}"/><path d="M -56 -8 A 56 56 0 0 1 56 -8 L 64 -2 L -64 -2 Z" fill="${C.yellow}"/><circle cx="-18" cy="10" r="6" fill="${CH.line}"/><circle cx="18" cy="10" r="6" fill="${CH.line}"/><path d="M -12 28 q 12 9 24 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/></g>`;
      // ハンドホール：あさい はこ と つうしんの せん
      let b = `<rect x="1050" y="${GY + 60}" width="740" height="30" rx="15" fill="#9aa1a7"/><rect x="1320" y="${GY}" width="200" height="150" fill="#eef2f3" stroke="#8d949a" stroke-width="8"/><rect x="1304" y="${GY - 20}" width="232" height="26" rx="6" fill="${MH.iron}" stroke="${MH.ironD}" stroke-width="4"/>`;
      [['#e8412c', 0], ['#2f7de1', 1], ['#36b24a', 2]].forEach(([col, i]) => { b += `<path d="M 1050 ${GY + 68 + i * 7} H 1340 q 40 0 50 ${26 + i * 12} t 60 ${-10 - i * 6} t 50 ${-16 - i * 6} H 1790" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`; });
      b += lab(1420, GY + 290, 'つうしんの せつび など', prog(t, cueF(1, 0.12), 0.3), { size: 38, col: C.blueUi });
      out += g(a, { o: cut }) + g(b, { o: prog(t, c1 + 0.2, 0.5) });
    }
    out += kidShow('K', t, 900, 846, { s: 0.62, start: cueE(1) - 0.6, n: 0, bubble: false });
    out += talkBubble('K', 1040, 640, 850, 742, 46);
    out += topBadge();
    return out;
  },
});

// 8. もようは すべりどめ。それでも あめの ひは すべりやすい
const shoe = (col = '#e0715f') => `<path d="M -150 0 L -150 -66 Q -140 -124 -50 -124 L 10 -124 Q 44 -70 150 -50 Q 168 -30 160 0 Z" fill="${col}"/><path d="M -150 -10 L 162 -10 L 160 14 Q 158 24 146 24 L -138 24 Q -150 24 -150 12 Z" fill="#fffaf0" stroke="#d8cdb8" stroke-width="4"/><path d="M -10 -110 l 40 30 M 14 -96 l 40 22" stroke="#fffaf0" stroke-width="9" stroke-linecap="round"/>` +
  [...Array(7)].map((_, i) => `<rect x="${-132 + i * 40}" y="24" width="24" height="14" rx="3" fill="#8a7a66"/>`).join('');
SCENES.push({
  id: 'pattern',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), LX = 540, LY = 500, R = 270, WX = 1380, WY = 430, WR = 250;
    const rain = prog(t, c2 + 0.2, 1.0);
    let out = `<rect width="1920" height="1080" fill="${mix(C.paper, '#c9d6de', rain * 0.7)}"/>`;
    out += pop(lidFace('round', R), t, 0.2, LX, LY);
    out += `<circle cx="${LX}" cy="${LY}" r="${R}" fill="#7fc4ee" opacity="${0.28 * rain}"/><path d="M ${LX - 150} ${LY - 120} q 60 -70 150 -80" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="${0.55 * rain}"/>`;
    // ルーペ
    const lz = win(t, c0 + 0.4, c1 + 2.2, 0.4);
    if (lz > 0) out += g(lensIcon(), { x: LX + 60 + Math.sin(t * 1.1) * 90, y: LY - 30 + Math.cos(t * 1.7) * 60, s: 1.0, o: lz });
    out += lab(LX, 166, 'でこぼこの もよう', prog(t, c0 + 0.8, 0.3) * (1 - prog(t, c2 - 0.1, 0.3)), { size: 44 });
    out += pop(badge('すべりどめ', { fill: C.accent, size: 56, pad: 44 }), t, c1 + 0.2, LX, 832, { end: c2 + 0.1 });
    // まるい まど：よこから 見た でこぼこ と くつ
    const wO = prog(t, cueF(0, 0.45), 0.5);
    if (wO > 0) {
      const slip = eio(prog(t, c2 + 2.2, 0.7)), down = eo(prog(t, c1 - 0.6, 0.6));
      let w = `<rect x="${WX - WR}" y="${WY + 90}" width="${2 * WR}" height="${WR}" fill="${MH.iron}"/>`;
      for (let i = -3; i <= 3; i++) w += `<rect x="${WX + i * 76 - 26}" y="${WY + 56}" width="52" height="40" rx="8" fill="${MH.bump}" stroke="${MH.ironD}" stroke-width="4"/>`;
      w += `<rect x="${WX - WR}" y="${WY + 46}" width="${2 * WR}" height="60" fill="#7fc4ee" opacity="${0.6 * rain}"/>`;
      const sx = WX - 20 + slip * 170, sy = WY + 20 - (1 - down) * 460 + slip * 6;
      w += g(shoe(), { x: sx, y: sy, r: -slip * 14 });
      if (slip > 0 && slip < 1) w += [0, 1, 2].map(i => `<line x1="${sx - 190 - i * 30}" y1="${sy - 20 - i * 34}" x2="${sx - 260 - i * 30}" y2="${sy - 20 - i * 34}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" opacity="0.5"/>`).join('');
      // ぎゅっ（すべりどめ）
      const gk = win(t, c1 + 0.1, c2 - 0.1, 0.3);
      if (gk > 0) w += g(text(0, 0, 'ぎゅっ', { size: 54, w: 900, fill: C.accent, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: WX + 60, y: WY - 150, o: gk, r: -8 });
      const sk = prog(t, c2 + 2.4, 0.3);
      if (sk > 0) w += g(text(0, 0, 'つるっ', { size: 60, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: WX - 60, y: WY - 150, o: sk, r: -10 });
      out += g(`<clipPath id="ptw"><circle cx="${WX}" cy="${WY}" r="${WR}"/></clipPath><circle cx="${WX}" cy="${WY}" r="${WR + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${WX}" cy="${WY}" r="${WR}" fill="${mix('#fdf3d8', '#dbe6ec', rain)}"/><g clip-path="url(#ptw)">${w}</g><circle cx="${WX}" cy="${WY}" r="${WR}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o: wO });
    }
    // あめ
    if (rain > 0) for (let i = 0; i < 70; i++) {
      const x = rnd(i, 31) * 2100 - 90, sp = 900 + rnd(i, 32) * 500, y = ((t * sp + rnd(i, 33) * 1300) % 1300) - 120;
      out += `<line x1="${f1(x - y * 0.12)}" y1="${f1(y)}" x2="${f1(x - (y + 46) * 0.12)}" y2="${f1(y + 46)}" stroke="#5a9fd6" stroke-width="6" stroke-linecap="round" opacity="${0.6 * rain}"/>`;
    }
    out += pop(warnIcon(0.8) + g(lab(0, 0, 'あめの ひは すべりやすい', 1, { col: C.red, size: 46 }), { x: 370 }), t, c2 + 1.2, WX - 330, 780);
    out += topBadge();
    return out;
  },
});

// 9. 答え と みてみよう
const kidFace = (s = 1) => `<g transform="scale(${s})"><circle cx="0" cy="0" r="92" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/><circle cx="-34" cy="4" r="10" fill="${CH.line}"/><circle cx="34" cy="4" r="10" fill="${CH.line}"/><circle cx="-54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><circle cx="54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><path d="M -14 44 Q 0 58 14 44" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`;
const scissors = () => `<g><path d="M -10 -10 L 150 -110 L 170 -92 L 6 14 Z" fill="#cfd6da" stroke="#8d949a" stroke-width="5" stroke-linejoin="round"/><path d="M -10 10 L 150 110 L 170 92 L 6 -14 Z" fill="#dfe5e8" stroke="#8d949a" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="0" r="9" fill="#8d949a"/><ellipse cx="-74" cy="-52" rx="56" ry="36" fill="none" stroke="${C.red}" stroke-width="20" transform="rotate(32 -74 -52)"/><ellipse cx="-74" cy="52" rx="56" ry="36" fill="none" stroke="${C.red}" stroke-width="20" transform="rotate(-32 -74 52)"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['まるは どの むきでも おなじ はば', C.blueUi], ['だから あなに おちない', C.accent]], t, 960, 660, { start: 2.6, step: 0.9, size: 40, gap: 30 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'ほどうから、まるい ふた・しかくい ふたを さがす', C.ink, c1],
        [okIcon(), 'かみで まると しかくを きって、あなを とおるか ためす', C.ink, c2],
        [warnIcon(0.5), 'はさみは おとなと いっしょに', C.red, c3],
        [warnIcon(0.5), 'ほんものの ふたは あけない・もちあげない', C.red, c4],
        [warnIcon(0.5), 'あめの ひは ふたの うえを はしらない', C.red, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 306 + i * 112); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#eef6f1') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="${MH.walk}"/><path d="M -270 -120 H 270 M -270 40 H 270 M -90 -270 L -130 160 M 110 -270 L 170 160" stroke="${MH.walkD}" stroke-width="5"/>`;
        q += g(lidFace('round', 100), { x: -120, y: -70 }) + g(lidFace('square', 66), { x: 140, y: -20 });
        q += g(lensIcon(), { x: Math.sin((t - c1) * 1.3) * 130 + 10, y: -70 + Math.cos((t - c1) * 2.6) * 24, s: 0.7 });
        p += g(clip('lk1', q) + cap('まる？ しかく？'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        // かみの あな（うえから）と、たてた かみの かたち（ほそい ぼう）
        const ang = 45 * eio(prog(t, c2 + 2.6, 1.2)), a2 = (t - c2) * 40;
        let q = `<rect x="-250" y="-240" width="230" height="300" rx="10" fill="#fff" stroke="#d8cdb8" stroke-width="4"/><rect x="20" y="-240" width="230" height="300" rx="10" fill="#fff" stroke="#d8cdb8" stroke-width="4"/>`;
        q += `<circle cx="-135" cy="-110" r="80" fill="#cfe0d6" stroke="${C.ink}" stroke-width="4" stroke-dasharray="10 8"/><rect x="65" y="-180" width="140" height="140" fill="#cfe0d6" stroke="${C.ink}" stroke-width="4" stroke-dasharray="10 8"/>`;
        q += `<g transform="translate(-135 -110) rotate(${f1(a2)})"><rect x="-80" y="-9" width="160" height="18" rx="4" fill="${C.blue}"/></g>`;
        q += `<g transform="translate(135 -110) rotate(${f1(-ang)})"><rect x="-70" y="-9" width="140" height="18" rx="4" fill="${C.red}"/></g>`;
        q += g(maru(26), { x: -135, y: 16 }) + g(batsu(26), { x: 135, y: 16, o: prog(t, c2 + 3.6, 0.3) });
        q += ctext(-135, 112, 'とおらない', { size: 32, w: 900, fill: C.accent }) + g(ctext(135, 112, 'ななめで とおる', { size: 30, w: 900, fill: C.red }), { o: prog(t, c2 + 3.6, 0.3) });
        p += g(clip('lk2', q, '#f3ead6') + cap('かみで ためす'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = g(scissors(), { x: 30, y: -40, s: 1.1, r: -20 + Math.sin(t * 3) * 4 });
        q += g(kidFace(0.62), { x: -190, y: 90 }) + `<g transform="translate(190 80) scale(0.8)"><circle r="92" fill="${CH.skin}"/><path d="M -94 0 Q -100 -100 0 -102 Q 100 -100 94 0 Q 70 -50 0 -54 Q -70 -50 -94 0 Z" fill="${CH.hairG}"/><circle cx="-32" cy="6" r="9" fill="${CH.line}"/><circle cx="32" cy="6" r="9" fill="${CH.line}"/><path d="M -16 44 Q 0 58 16 44" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`;
        p += g(clip('lk3', q) + cap('はさみは おとなと', C.red), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        const mv = Math.sin(t * 3) * 10;
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="${MH.walk}"/>` + g(lidFace('round', 150), { x: -30, y: -40 });
        q += g(`<path d="M 0 0 L 0 -130" stroke="${C.red}" stroke-width="14" stroke-linecap="round"/><path d="M 0 -160 l -26 40 h 52 Z" fill="${C.red}"/>`, { x: 190, y: 40 - mv });
        q += g(batsu(60), { x: 170, y: -180, o: prog(t, c4 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.6, 0.3))) });
        p += g(clip('lk4', q) + cap('あけない・もちあげない', C.red), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="#c9d6de"/><rect x="-270" y="30" width="540" height="130" fill="${MH.walk}"/>`;
        q += `<g transform="translate(0 70) scale(1 0.42)">${lidFace('round', 190)}<circle r="190" fill="#7fc4ee" opacity="0.3"/></g>`;
        for (let i = 0; i < 16; i++) { const x = -260 + rnd(i, 41) * 520, y = ((t * 700 + rnd(i, 42) * 430) % 430) - 270; q += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x - 5)}" y2="${f1(y + 40)}" stroke="#5a9fd6" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`; }
        q += g(shoe(), { x: -40 + Math.sin(t * 4) * 12, y: 20, s: 0.8, r: -12 });
        q += g(batsu(60), { x: 170, y: -180, o: prog(t, c5 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c5 + 0.6, 0.3))) });
        p += g(clip('lk5', q) + cap('ふたの うえを はしらない', C.red), { o: p5 });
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
    const pg = 'くわしくは サイトの「マンホールの ふたは、どうして まるいの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 34), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
