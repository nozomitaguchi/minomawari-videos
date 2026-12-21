// みのまわり図鑑 動画「電車が走り出すときの「ウィーン」は、何の音？」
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
const TOPIC = 'でんしゃの ウィーン';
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
// みのまわり図鑑 動画「でんしゃが はしりだす ときの「ウィーン」は、なんの おと？」
// 出どころ：everyday-trivia trivia/train-motor-sound.md（メモ：ideas/notes/train-motor-sound.md）
// 色の約束：でんき＝きいろ、おと＝あか、インバーター＝あお、モーター＝オレンジ、てつの しん＝はいいろ。
// 絵の約束：でんしゃは みぎへ すすむ（せんとうは みぎ）。しゃりんは みぎへ ころがる むきに まわる。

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
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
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
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// まるい まど（おおきく みる）
const lensWin = (id, x, y, r, inner, o = 1, bg = '#fff') => o <= 0 ? '' : g(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 12}" fill="#fff" filter="url(#shadow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r + 6}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>`, { o });
const mod = (a, n) => ((a % n) + n) % n;
// カメレオンを ひだりむきに（えの ほうを みる）
const chamL = (t, x, y, o = {}) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${kidShow('K', t, x, y, { enter: 'rise', ...o, bubble: false })}</g>`;
// 0 から 1 へ まっすぐ ふえる もの（a から d びょう かけて）を、はじめから t まで たした もの
const rampInt = (t, a, d) => t <= a ? 0 : t < a + d ? (t - a) * (t - a) / (2 * d) : d / 2 + (t - a - d);

// ---------- この動画の絵 ----------
const R = {
  rail: '#8a97a3', railD: '#5c6873', railL: '#c9d3db', tie: '#8a6444', tieD: '#6c4c32', stone: '#bdb8ae', stoneD: '#a19b90',
  body: '#f4f2ea', band: '#2f9e6e', bandD: '#1f7a52', glass: '#bfe0f2', under: '#4f565e', wheel: '#7b858e', wheelD: '#444c54',
  snd: '#e8412c', sky: '#dff1f7', hill: '#a8d79c', hill2: '#8fcf88', plat: '#d9d5cc', platL: '#eceae2',
  elec: '#f6b500', elecD: '#c98a00', inv: '#3b7fc4', invD: '#2a5f96', motor: '#e0903c', motorD: '#a8621f', core: '#8792a0', coreD: '#56606b', coil: '#d9742e',
  red: '#d8352a', redD: '#a9241b',
};
const OPTS = [['①', 'おとを ならす、スピーカーの おと'], ['②', 'しゃりんが、レールに こすれる おと'], ['③', 'モーターの てつが、でんきで ふるえる おと']];
const WIRE = 391;  // パンタグラフの うえ（でんせん）の たかさ（しゃたいの めもり）

// せんろ（よこから）。y：レールの うえ。off：ながれた きょり
function trackSide(y, { off = 0, h = 22 } = {}) {
  let o = `<path d="M -20 ${y + h + 20} L 1940 ${y + h + 20} L 1940 ${y + h + 96} L -20 ${y + h + 96} Z" fill="${R.stone}"/>`;
  for (let i = 0; i < 40; i++) { const x = mod(i * 53 + rnd(i, 61) * 30 - off, 2040) - 60; o += `<ellipse cx="${f1(x)}" cy="${f1(y + h + 40 + rnd(i, 62) * 44)}" rx="15" ry="9" fill="${R.stoneD}" opacity="0.6"/>`; }
  for (let x = -mod(off, 80) - 80; x < 2000; x += 80) o += `<rect x="${f1(x)}" y="${y + h}" width="44" height="26" rx="4" fill="${R.tie}"/>`;
  return o + `<rect x="-20" y="${y}" width="1960" height="${h}" fill="${R.rail}"/><rect x="-20" y="${y}" width="1960" height="5" fill="${R.railL}"/>`;
}
// しゃりん。rot：まわった かく（ど）
function wheel(r, rot = 0) {
  let o = `<circle r="${r}" fill="${R.wheel}" stroke="${R.wheelD}" stroke-width="${f1(r * 0.12)}"/><circle r="${f1(r * 0.62)}" fill="none" stroke="${R.wheelD}" stroke-width="${f1(r * 0.05)}" opacity="0.6"/>`;
  for (let i = 0; i < 6; i++) { const a = (rot + i * 60) * Math.PI / 180; o += `<circle cx="${f1(Math.cos(a) * r * 0.4)}" cy="${f1(Math.sin(a) * r * 0.4)}" r="${f1(r * 0.1)}" fill="${R.wheelD}"/>`; }
  return o + `<circle r="${f1(r * 0.17)}" fill="${R.wheelD}"/><circle r="${f1(r * 0.07)}" fill="${R.railL}"/>`;
}
// でんしゃ 1りょう（よこから・みぎへ すすむ）。(0,0) は ひだりはしの レールの うえ。front：みぎが せんとう。panto：パンタグラフの x
function car(rot = 0, { w = 720, front = false, body = R.body, band = R.band, bandD = R.bandD, panto = null } = {}) {
  let o = '';
  if (panto != null) o += `<g transform="translate(${panto} -300)"><rect x="-46" y="-10" width="92" height="12" rx="4" fill="${R.under}"/>` + pline([[-22, -8], [24, -46], [-8, -82]], 7, R.under) + `<rect x="-44" y="-${WIRE - 300}" width="76" height="9" rx="4" fill="${R.wheelD}"/></g>`;
  [140, w - 140].forEach(bx => { o += `<rect x="${bx - 96}" y="-58" width="192" height="26" rx="10" fill="${R.under}"/>`; [-52, 52].forEach(dx => { o += `<g transform="translate(${bx + dx} -30)">${wheel(30, rot)}</g>`; }); });
  o += `<rect x="250" y="-78" width="${w - 500}" height="36" rx="8" fill="${R.under}"/>`;
  o += front ? `<path d="M 0 -82 L 0 -274 Q 0 -300 26 -300 L ${w - 130} -300 Q ${w - 40} -296 ${w - 8} -190 L ${w} -110 Q ${w} -82 ${w - 28} -82 Z" fill="${body}" stroke="${R.railD}" stroke-width="4"/>` : `<rect x="0" y="-300" width="${w}" height="218" rx="26" fill="${body}" stroke="${R.railD}" stroke-width="4"/>`;
  o += `<rect x="2" y="-150" width="${w - (front ? 30 : 4)}" height="30" fill="${band}"/><rect x="2" y="-120" width="${w - (front ? 20 : 4)}" height="8" fill="${bandD}"/>`;
  const nwin = front ? Math.floor((w - 180) / 126) : 5;
  for (let i = 0; i < nwin; i++) o += `<rect x="${50 + i * 126}" y="-262" width="96" height="84" rx="10" fill="${R.glass}"/>`;
  if (front) o += `<path d="M ${w - 150} -262 L ${w - 96} -262 Q ${w - 60} -250 ${w - 40} -178 L ${w - 150} -178 Z" fill="${R.glass}"/><circle cx="${w - 22}" cy="-108" r="9" fill="#ffe27a"/>`;
  return o;
}
const CW = 720, TRAINW = CW * 2 + 16;
const train = (rot, o = {}) => car(rot, { ...o, panto: 360 }) + `<rect x="${CW}" y="-200" width="16" height="90" fill="${R.under}"/><g transform="translate(${CW + 16} 0)">${car(rot, { ...o, front: true })}</g>`;
// けしき（そら・やま・でんちゅう・でんせん）。wireY：でんせんの たかさ（なければ かかない）
function bgRun(off, Y, { wireY = null, sky = R.sky } = {}) {
  let o = `<rect width="1920" height="1080" fill="${sky}"/>` + cloud(mod(400 - off * 0.05, 2300) - 200, 180, 0.9, '#fff', 0.85) + cloud(mod(1500 - off * 0.05, 2300) - 200, 280, 0.6, '#fff', 0.8);
  for (let i = 0; i < 5; i++) { const x = mod(i * 520 - off * 0.2, 2600) - 340; o += `<ellipse cx="${f1(x)}" cy="${Y + 40}" rx="330" ry="${150 + (i % 2) * 50}" fill="${i % 2 ? R.hill : R.hill2}"/>`; }
  o += `<rect x="0" y="${Y + 20}" width="1920" height="${1080 - Y}" fill="#9fd08f"/>`;
  if (wireY != null) {
    for (let i = 0; i < 3; i++) { const x = mod(i * 760 + 1840 - off, 2280) - 180; o += `<rect x="${f1(x)}" y="${f1(wireY - 46)}" width="14" height="${f1(Y - wireY + 76)}" fill="#8d949b"/><rect x="${f1(x - 70)}" y="${f1(wireY - 26)}" width="84" height="8" fill="#8d949b"/><rect x="${f1(x - 70)}" y="${f1(wireY - 26)}" width="6" height="24" fill="#8d949b"/>`; }
    o += `<line x1="-20" y1="${f1(wireY)}" x2="1940" y2="${f1(wireY)}" stroke="#5c6873" stroke-width="5"/>`;
  }
  return o;
}
// えきの ホーム（でんしゃの むこうがわ）。x0〜x1、s：でんしゃの おおきさ
function station(x0, x1, Y, s = 1) {
  if (x1 < -200) return '';
  let o = `<rect x="${f1(x0)}" y="${f1(Y - 100 * s)}" width="${f1(x1 - x0)}" height="${f1(124 * s)}" fill="${R.plat}"/><rect x="${f1(x0)}" y="${f1(Y - 100 * s)}" width="${f1(x1 - x0)}" height="${f1(12 * s)}" fill="${R.platL}"/>`;
  const sx = x1 - 150 * s;
  o += `<rect x="${f1(sx - 70 * s)}" y="${f1(Y - 250 * s)}" width="${f1(10 * s)}" height="${f1(150 * s)}" fill="#8d949b"/><rect x="${f1(sx + 60 * s)}" y="${f1(Y - 250 * s)}" width="${f1(10 * s)}" height="${f1(150 * s)}" fill="#8d949b"/>`;
  o += `<rect x="${f1(sx - 100 * s)}" y="${f1(Y - 284 * s)}" width="${f1(200 * s)}" height="${f1(96 * s)}" rx="${f1(10 * s)}" fill="#fff" stroke="${C.blueUi}" stroke-width="${f1(6 * s)}"/>` + ctext(sx, Y - 234 * s, 'えき', { size: 52 * s, w: 900, fill: C.blueUi });
  return o;
}
// さく（こどもは さくの そとから みる）
function fence(Y) {
  let o = `<rect x="0" y="${Y + 150}" width="1920" height="10" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/><rect x="0" y="${Y + 186}" width="1920" height="10" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/>`;
  for (let x = 30; x < 1920; x += 110) o += `<rect x="${x}" y="${Y + 128}" width="16" height="96" rx="4" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/>`;
  return o;
}
// おとの なみ（わ の いちぶが ひろがる）。dir：むき（ど）、spread：ひらき
function sndArcs(x, y, t, { n = 3, r0 = 30, r1 = 150, dir = -90, spread = 50, col = R.snd, w = 8, o = 1, speed = 1.2 } = {}) {
  if (o <= 0) return '';
  let out = '';
  const a0 = (dir - spread) * Math.PI / 180, a1 = (dir + spread) * Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const k = mod(t * speed + i / n, 1), r = lerp(r0, r1, k);
    out += `<path d="M ${f1(x + Math.cos(a0) * r)} ${f1(y + Math.sin(a0) * r)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(x + Math.cos(a1) * r)} ${f1(y + Math.sin(a1) * r)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${f1(Math.sin(k * Math.PI) * o)}"/>`;
  }
  return out;
}
// 「ウィーン」の もじ。みぎへ いくほど たかく（おとが あがる かんじ）。k：0〜1 で 1もじずつ でる
function wiin(x, y, k, { size = 70, step = 16, n = 2, col = R.snd, o = 1 } = {}) {
  if (o <= 0 || k <= 0) return '';
  const chars = ['ウ', 'ィ', ...Array(n).fill('ー'), 'ン']; let out = '';
  chars.forEach((ch, i) => {
    const kk = clamp(k * chars.length - i); if (kk <= 0) return;
    const s = size * (1 + i * 0.05);
    out += g(ctext(0, 0, ch, { size: f1(s), w: 900, fill: col, ls: 0, extra: `stroke="#fff" stroke-width="${f1(s * 0.2)}" paint-order="stroke" stroke-linejoin="round"` }), { x: x + i * size * 0.95, y: y - i * step, o: kk * o, s: Math.max(back(kk), 0.001) });
  });
  return out;
}
// おんぷ
const note = (col = R.snd, s = 1) => `<g transform="scale(${s})"><ellipse cx="-8" cy="18" rx="15" ry="11" fill="${col}" transform="rotate(-20 -8 18)"/><rect x="3" y="-34" width="6" height="52" fill="${col}"/><path d="M 9 -34 Q 34 -26 30 0 Q 26 -14 9 -16 Z" fill="${col}"/></g>`;
// つけたり けしたり の なみ（しかくい なみ）。(x0〜x1) を きりとる。per：1かいぶんの はば
function sqWave(id, x0, x1, y, h, per, ph = 0, col = R.elec, w = 8) {
  let d = `M ${x0 - per} ${y}`;
  for (let x = x0 - mod(ph, per) - per; x < x1 + per; x += per) d += ` L ${f1(x)} ${y} L ${f1(x)} ${y - h} L ${f1(x + per / 2)} ${y - h} L ${f1(x + per / 2)} ${y}`;
  return `<clipPath id="${id}"><rect x="${x0}" y="${y - h - w}" width="${x1 - x0}" height="${h + w * 2}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/></g>`;
}
// なみ（なめらか）＋ こまかい ギザギザ。fn(x) → y の ずれ
function wavePath(x0, x1, fn, col, w = 8, stepx = 3) {
  let d = '';
  for (let x = x0; x <= x1; x += stepx) d += (d ? ' L ' : 'M ') + f1(x) + ' ' + f1(fn(x));
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const tri = x => { const f = mod(x, 1); return f < 0.5 ? f * 4 - 1 : 3 - f * 4; };
// インバーターの はこ（あお）
const invBox = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.14}" fill="${R.inv}" stroke="${R.invD}" stroke-width="5"/>` + [-0.28, 0, 0.28].map(k => `<rect x="${f1(w * k - w * 0.09)}" y="${f1(-h * 0.26)}" width="${f1(w * 0.18)}" height="${f1(h * 0.52)}" rx="4" fill="${R.invD}" opacity="0.55"/>`).join('');
// モーター（そとがわ・よこから）
const motorSide = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h * 0.3}" fill="${R.motor}" stroke="${R.motorD}" stroke-width="5"/>` + [-0.25, -0.08, 0.09, 0.26].map(k => `<line x1="${f1(w * k)}" y1="${f1(-h * 0.36)}" x2="${f1(w * k)}" y2="${f1(h * 0.36)}" stroke="${R.motorD}" stroke-width="4" opacity="0.6"/>`).join('');
// モーターの なか（わぎり）。r：そとの はんけい、rot：なかの まわる ぶぶんの かく、sx/sy：てつの しんの のびちぢみ
function motorCut(r, rot = 0, sx = 1, sy = 1) {
  let o = `<circle r="${r}" fill="${R.motor}" stroke="${R.motorD}" stroke-width="${f1(r * 0.04)}"/>`;
  // てつの しん（そとがわの わ と は）
  let st = `<circle r="${f1(r * 0.9)}" fill="${R.core}" stroke="${R.coreD}" stroke-width="${f1(r * 0.025)}"/><circle r="${f1(r * 0.52)}" fill="#fffdf5"/>`;
  for (let i = 0; i < 6; i++) {
    const a = i * 60;
    st += `<g transform="rotate(${a})"><rect x="${f1(-r * 0.1)}" y="${f1(-r * 0.72)}" width="${f1(r * 0.2)}" height="${f1(r * 0.24)}" fill="${R.core}"/>` +
      `<rect x="${f1(-r * 0.17)}" y="${f1(-r * 0.7)}" width="${f1(r * 0.34)}" height="${f1(r * 0.15)}" rx="${f1(r * 0.05)}" fill="${R.coil}" stroke="${R.motorD}" stroke-width="3"/>` +
      [-0.09, 0, 0.09].map(k => `<line x1="${f1(r * k)}" y1="${f1(-r * 0.7)}" x2="${f1(r * k)}" y2="${f1(-r * 0.55)}" stroke="${R.motorD}" stroke-width="3" opacity="0.6"/>`).join('') + `</g>`;
  }
  o += `<g transform="scale(${sx.toFixed(4)} ${sy.toFixed(4)})">${st}</g>`;
  // なかで まわる ぶぶん
  let ro = `<circle r="${f1(r * 0.4)}" fill="#b9c2cc" stroke="${R.coreD}" stroke-width="${f1(r * 0.025)}"/>`;
  for (let i = 0; i < 4; i++) ro += `<rect x="${f1(-r * 0.05)}" y="${f1(-r * 0.37)}" width="${f1(r * 0.1)}" height="${f1(r * 0.2)}" rx="4" fill="${R.coreD}" opacity="0.5" transform="rotate(${i * 90})"/>`;
  ro += `<circle r="${f1(r * 0.12)}" fill="${R.wheelD}"/><circle r="${f1(r * 0.05)}" fill="${R.railL}"/>`;
  return o + `<g transform="rotate(${f1(rot)})">${ro}</g>`;
}
// スピーカーの え
const speakerIcon = (s = 1) => `<g transform="scale(${s})"><rect x="-70" y="-90" width="140" height="180" rx="16" fill="#5a6470" stroke="${C.ink}" stroke-width="6"/><circle cx="0" cy="26" r="42" fill="#2e353c"/><circle cx="0" cy="26" r="18" fill="#8d97a2"/><circle cx="0" cy="-50" r="18" fill="#2e353c"/></g>`;

// 1. つかみ：えきで でんしゃが うごきだす。ゆかの したから「ウィーン」
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4), Y = 540, S = 0.86, TX = 420;
    // だんだん はやく（さいごは おなじ はやさ）
    const A = 42, VM = 620, tm = VM / A, dt = Math.max(0, t - (c0 + 1.4));
    const off = dt < tm ? 0.5 * A * dt * dt : 0.5 * A * tm * tm + VM * (dt - tm);
    let out = bgRun(off, Y, { wireY: Y - WIRE * S }) + station(-400 - off, 1900 - off, Y, S) + trackSide(Y, { off });
    out += g(train(off / (30 * S) * 180 / Math.PI), { x: TX, y: Y, s: S });
    // おと：ゆかの したから
    const sO = prog(t, c1 - 0.1, 0.4);
    if (sO > 0) {
      [TX + 360 * S, TX + (CW + 16 + 360) * S].forEach((x, i) => { out += sndArcs(x, Y - 50 * S, t + i * 0.3, { dir: 90, spread: 62, r0: 24, r1: 120, o: sO, speed: 1.1 + Math.min(1.2, dt * 0.08) }); });
      const ph = mod(t - c1 - 0.1, 2.8);
      out += wiin(830, 236, ph / 1.3, { size: 76, step: 18, n: 2, o: sO * (1 - prog(ph, 2.3, 0.4)) * (1 - prog(t, c4 - 0.3, 0.3)) });
    }
    // さく（こどもは さくの そとから みる）
    out += fence(Y);
    out += kidShow('S', t, 130, 846, { s: 0.5, start: 0.1, n: 0, look: [8, -4], bubble: false });
    out += kidShow('B', t, 290, 846, { s: 0.5, start: 0.3, n: 1, look: [8, -4] });
    // おとが だんだん たかく
    const pO = prog(t, c3 - 0.2, 0.4);
    if (pO > 0) {
      const p = clamp((t - c3) / (cueE(3) - c3 + 1.2));
      let c = card(500, 250) + text(-218, -84, 'おとの たかさ', { size: 36, w: 900, anchor: 'start' });
      c += `<path d="M -200 -40 L -200 90 L 215 90" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      const X = k => -180 + 370 * k, Yv = k => 74 - 120 * Math.pow(k, 0.9);
      const pts = []; for (let i = 0; i <= 30; i++) { const k = p * i / 30; pts.push([X(k), Yv(k)]); }
      c += pline(pts, 10, R.snd) + g(note(R.snd, 0.8), { x: X(p) + 4, y: Yv(p) - 30 });
      c += g(text(204, 56, 'たかく なる', { size: 34, w: 900, anchor: 'end', fill: R.snd }), { o: prog(p, 0.5, 0.2) });
      out += g(c, { x: 1600, y: 200, o: pO, s: lerp(0.94, 1, eo(pO)) });
    }
    out += pop(bigQ(150), t, cueF(4, 0.3), 640, 190);
    out += lab(950, 190, 'なんの おと？', prog(t, cueF(4, 0.45), 0.3), { size: 58, col: C.redUi });
    out += topBadge();
    // 題名
    const tt0 = cueE(4) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">でんしゃが はしりだす ときの</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">「<tspan fill="${R.snd}">ウィーン</tspan>」は、<tspan fill="${C.blueUi}">なんの おと</tspan>？</text>`, { x: 960, y: 480, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(g(car(t * 200, { front: true }), { x: -200, y: 110, s: 0.55 }) + sndArcs(0, 80, t, { dir: 90, spread: 60, r0: 14, r1: 70, w: 6 }), t, tt0 + 1.6, 960, 640);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'なんの おとだと おもう？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 76, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const XX = 1690, YY = 330, ph = mod(t, 2.4);
    let ab = `<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/>`;
    ab += wiin(-96, 0, ph / 1.0, { size: 46, step: 12, n: 2, o: 1 - prog(ph, 2.0, 0.3) }) + ctext(0, 84, '？', { size: 60, w: 900, fill: C.ochre });
    out += pop(ab, t, cue(0) + 0.6, XX, YY);
    out += kidShow('S', t, 1770, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 700, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. でんせん → インバーター → モーター。インバーターは でんきを つけたり けしたり
SCENES.push({
  id: 'motor',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), Y = 660, S = 1.2, CX = 120, WY = Y - WIRE * S;
    const off = 150 * t;
    let out = bgRun(off, Y, { wireY: WY }) + trackSide(Y, { off });
    out += g(car(off / (30 * S) * 180 / Math.PI, { front: true, panto: 300 }), { x: CX, y: Y, s: S });
    const P = (x, y) => [CX + x * S, Y + y * S];
    // ゆかの したの モーター と インバーター
    const MO = P(580, -36), IV = P(360, -68);
    const mO = prog(t, cueF(0, 0.55), 0.3);
    out += g(motorSide(64 * S, 44 * S), { x: MO[0], y: MO[1], o: mO, s: lerp(1.3, 1, eo(mO)) });
    out += pop(invBox(190 * S, 62 * S), t, c1 + 0.3, IV[0], IV[1]);
    // でんきの みち：でんせん → パンタグラフ → ゆかの した → モーター
    const path = [P(300, -WIRE), P(300, -300), P(300, -68), P(520, -68), P(520, -36), P(548, -36)];
    const segs = []; let tot = 0;
    for (let i = 0; i < path.length - 1; i++) { const dx = path[i + 1][0] - path[i][0], dy = path[i + 1][1] - path[i][1], l = Math.hypot(dx, dy); segs.push([path[i], dx / l, dy / l, l, tot]); tot += l; }
    const at = d => { const sg = segs.find(s => d <= s[4] + s[3]) || segs[segs.length - 1]; return [sg[0][0] + sg[1] * (d - sg[4]), sg[0][1] + sg[2] * (d - sg[4])]; };
    const L = tot * eo(prog(t, c0 + 0.6, (cueE(0) - c0) * 0.55));
    if (L > 0) {
      const pts = [path[0]]; segs.forEach(sg => { if (L > sg[4]) pts.push(L >= sg[4] + sg[3] ? [sg[0][0] + sg[1] * sg[3], sg[0][1] + sg[2] * sg[3]] : at(L)); });
      out += pline(pts, 16, '#fff', 'opacity="0.85"') + pline(pts, 9, R.elec);
      for (let d = mod(t * 220, 70); d < L; d += 70) { const [x, y] = at(d); out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#fff8d6" stroke="${R.elecD}" stroke-width="4"/>`; }
    }
    out += tag(700, WY, 900, WY - 62, 'でんせん', prog(t, c0 + 0.8, 0.3), { size: 44, col: R.elecD });
    out += tag(MO[0], MO[1] + 26 * S, 1010, 780, 'モーター', prog(t, cueF(0, 0.6), 0.3), { size: 46, col: R.motorD });
    out += tag(IV[0] - 60, IV[1] + 30 * S, 330, 780, 'インバーター', prog(t, c1 + 0.5, 0.3), { size: 46, col: R.invD });
    // みぎ：インバーターの しごと（つけたり けしたり）
    const kO = prog(t, c2 - 0.2, 0.4);
    if (kO > 0) {
      const fast = eio(prog(t, c3 + 0.2, 1.2)), hz = lerp(1.6, 9, fast), on = mod(t * hz, 1) < 0.5;
      let c = card(740, 560) + g(invBox(150, 76), { x: -260, y: -212 }) + text(-164, -210, 'インバーター', { size: 46, w: 900, anchor: 'start', fill: R.invD });
      // スイッチ
      const ang = on ? 0 : -34;
      c += `<line x1="-320" y1="-70" x2="-200" y2="-70" stroke="${R.elec}" stroke-width="12" stroke-linecap="round"/><line x1="-60" y1="-70" x2="60" y2="-70" stroke="${on ? R.elec : '#cfc9ba'}" stroke-width="12" stroke-linecap="round"/>`;
      c += `<g transform="translate(-200 -70) rotate(${ang})"><line x1="0" y1="0" x2="140" y2="0" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/></g><circle cx="-200" cy="-70" r="13" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="-60" cy="-70" r="13" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`;
      c += `<circle cx="150" cy="-70" r="${on ? 62 : 50}" fill="${R.elec}" opacity="${on ? 0.35 : 0}" filter="url(#soft)"/><circle cx="150" cy="-70" r="46" fill="${on ? '#ffd84d' : '#e9e4d6'}" stroke="${on ? R.elecD : '#b9b3a3'}" stroke-width="6"/>` + ctext(150, -68, on ? 'つく' : 'きえる', { size: on ? 30 : 24, w: 900, fill: on ? C.ink : C.muted });
      c += g(ctext(282, -70, 'パチ', { size: 34, w: 900, fill: R.invD }), { o: on ? 1 : 0.25 });
      // しかくい なみ
      const slow = 1 - fast;
      c += `<rect x="-320" y="20" width="640" height="150" rx="18" fill="#f5f1e4"/>`;
      if (slow > 0.01) c += g(sqWave('mq1', -200, 300, 140, 84, 150, -t * 150 * 1.6, R.elecD, 9), { o: slow });
      if (fast > 0.01) c += g(sqWave('mq2', -300, 300, 140, 84, 20, -t * 80, R.elecD, 5), { o: fast });
      c += g(text(-304, 58, 'つける', { size: 30, w: 900, anchor: 'start', fill: R.elecD }) + text(-304, 140, 'けす', { size: 30, w: 900, anchor: 'start', fill: C.muted }), { o: slow });
      const l1 = 'とても はやく、つけたり けしたり';
      c += g(ctext(0, 232, l1, { size: fit(l1, 640, 40, 900), w: 900 }), { o: prog(t, cueF(2, 0.35), 0.3) * slow });
      c += g(ctext(0, 232, 'こんなに はやい でんしゃも ある', { size: 38, w: 900, fill: R.invD }), { o: fast * prog(t, cueF(3, 0.2), 0.3) });
      out += g(c, { x: 1470, y: 440, o: kO, s: lerp(0.95, 1, eo(kO)) });
      out += burst(1470, 118, '1びょうに 1800かい！', t, cueF(3, 0.12), { col: R.invD, size: 46 });
    }
    return out + topBadge();
  },
});

// 4. でんきの こまかい ふるえ → てつの しんが のびちぢみ → くうきが ゆれて おとに
const AIRD = Array.from({ length: 70 }, (_, i) => [980 + (i % 10) * 92 + rnd(i, 21) * 40, 250 + Math.floor(i / 10) * 74 + rnd(i, 22) * 30]);
SCENES.push({
  id: 'core',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = paperBg();
    // でんきの なみ（おおきな なみ ＋ こまかい ギザギザ）
    const ripple = (x, amp, jag, wl, jl, ph) => amp * Math.sin((x - ph) / wl * Math.PI * 2) + jag * tri((x - ph * 2.2) / jl);
    // A：インバーター → モーター へ ながれる でんき
    const aO = 1 - prog(t, c1 - 0.6, 0.4);
    if (aO > 0) {
      const WYy = 430, ph = t * 160;
      let a = `<line x1="330" y1="${WYy}" x2="1560" y2="${WYy}" stroke="#d8d2c2" stroke-width="10" stroke-linecap="round"/>`;
      a += g(invBox(230, 150), { x: 230, y: WYy }) + ctext(230, WYy + 124, 'インバーター', { size: 42, w: 900, fill: R.invD });
      a += g(motorCut(110, t * 200), { x: 1680, y: WYy }) + ctext(1680, WYy + 160, 'モーター', { size: 42, w: 900, fill: R.motorD });
      const xe = lerp(370, 1540, eo(prog(t, c0 + 0.2, 1.4)));
      a += `<clipPath id="cra"><rect x="360" y="${WYy - 160}" width="${f1(xe - 360)}" height="320"/></clipPath><g clip-path="url(#cra)">${wavePath(360, 1550, x => WYy + ripple(x, 84, 13, 560, 34, ph), R.elecD, 9, 2)}</g>`;
      a += lab(960, 190, 'つけたり けしたり した でんき', prog(t, c0 + 0.4, 0.3), { size: 50, col: R.elecD });
      // おおきく みる
      const lO = prog(t, cueF(0, 0.45), 0.4);
      if (lO > 0) {
        const LX = 960, LY = 690, LR = 128, sx = 900;
        a += g(`<circle cx="${sx}" cy="${f1(WYy + ripple(sx, 84, 0, 560, 34, ph))}" r="34" fill="none" stroke="${C.blueUi}" stroke-width="7"/><line x1="${sx}" y1="${f1(WYy + ripple(sx, 84, 0, 560, 34, ph) + 34)}" x2="${LX}" y2="${LY - LR}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="10 10"/>`, { o: lO });
        a += lensWin('crl', LX, LY, LR, wavePath(LX - 150, LX + 150, x => LY + 30 - (x - LX) * 0.22 + 26 * tri((x - ph * 0.9) / 62), R.elecD, 12, 2), lO, '#fffdf5');
        a += lab(1330, 690, 'こまかい ふるえ', prog(t, cueF(0, 0.6), 0.3), { size: 52, col: C.redUi });
      }
      out += g(a, { o: aO });
    }
    // B：モーターの なか
    const bO = prog(t, c1 - 0.3, 0.4);
    if (bO > 0) {
      const MX = 560, MY = 470, MR = 250;
      const shakeOn = prog(t, cueF(1, 0.3), 0.5), wob = Math.sin(t * 38) * 0.022 * shakeOn;
      let b = `<line x1="-20" y1="${MY}" x2="${MX - MR}" y2="${MY}" stroke="#d8d2c2" stroke-width="10"/>`;
      b += wavePath(0, MX - MR - 6, x => MY + ripple(x, 30, 9, 260, 26, t * 160), R.elecD, 7, 2);
      b += ctext(150, MY - 76, 'でんき', { size: 40, w: 900, fill: R.elecD });
      b += g(motorCut(MR, t * 240, 1 + wob, 1 - wob * 0.6), { x: MX, y: MY });
      b += lab(MX, 150, 'モーターの なか', prog(t, c1 - 0.1, 0.3), { size: 48, col: R.motorD });
      b += tag(MX + 150, MY - 150, 1010, 190, 'てつの しん', prog(t, cueF(1, 0.22), 0.3) * (1 - prog(t, c4 - 0.4, 0.3)), { size: 50, col: R.coreD });
      // ブルブルの しるし
      if (shakeOn > 0) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i) => {
        const k = mod(t * 3 + i * 0.25, 1), rr = MR + 18 + k * 30, a0 = Math.atan2(sy, sx) - 0.22, a1 = a0 + 0.44;
        b += `<path d="M ${f1(MX + Math.cos(a0) * rr)} ${f1(MY + Math.sin(a0) * rr)} A ${f1(rr)} ${f1(rr)} 0 0 1 ${f1(MX + Math.cos(a1) * rr)} ${f1(MY + Math.sin(a1) * rr)}" fill="none" stroke="${R.coreD}" stroke-width="7" stroke-linecap="round" opacity="${f1((1 - k) * shakeOn)}"/>`;
      });
      // のびる・ちぢむ（おおげさに）
      const dO = win(t, cueF(1, 0.42), c2 - 0.3, 0.35);
      if (dO > 0) {
        const s = Math.sin((t - c1) * 3.2), w = 300 + 34 * s;
        let d = card(720, 330) + ctext(0, -112, s > 0 ? 'のびる' : 'ちぢむ', { size: 52, w: 900, fill: s > 0 ? R.elecD : C.blueUi });
        d += `<rect x="${f1(-w / 2)}" y="-46" width="${f1(w)}" height="92" rx="12" fill="${R.core}" stroke="${R.coreD}" stroke-width="6"/><rect x="${f1(-w / 2 + 8)}" y="-38" width="${f1(w - 16)}" height="22" rx="8" fill="#b4bdc8"/>`;
        d += s > 0 ? arrow2(-w / 2 - 20, 0, -w / 2 - 110, 0, R.elecD, 12) + arrow2(w / 2 + 20, 0, w / 2 + 110, 0, R.elecD, 12) : arrow2(-w / 2 - 110, 0, -w / 2 - 20, 0, C.blueUi, 12) + arrow2(w / 2 + 110, 0, w / 2 + 20, 0, C.blueUi, 12);
        d += ctext(0, 104, 'ほんの すこしだけ', { size: 40, w: 900 }) + ctext(0, 146, '（えは、おおげさに かいて います）', { size: 26, w: 700, fill: C.muted });
        b += g(d, { x: 1420, y: 520, o: dO, s: lerp(0.95, 1, eo(dO)) });
      }
      // くうきが ゆれて おとに
      const sO = prog(t, c2 - 0.1, 0.4);
      if (sO > 0) {
        const hide = 1 - prog(t, c4 - 0.4, 0.3);
        b += g(AIRD.map(([x, y], i) => `<circle cx="${f1(x + Math.sin(t * 9 - x * 0.02) * 12)}" cy="${y}" r="9" fill="#a9bccb"/>`).join(''), { o: sO * hide });
        b += sndArcs(MX, MY, t, { dir: 0, spread: 26, r0: MR + 30, r1: MR + 700, n: 4, w: 8, o: sO * (0.25 + 0.5 * hide), speed: 0.5 });
        b += lab(1520, 190, 'くうきが ゆれる', sO * hide * prog(t, cueF(2, 0.25), 0.3), { size: 48, col: C.blueUi });
        if (t > cueF(2, 0.45)) b += wiin(1290, 770, mod(t - cueF(2, 0.45), 2.8) / 1.2, { size: 84, step: 20, n: 2, o: hide * (1 - prog(mod(t - cueF(2, 0.45), 2.8), 2.3, 0.4)) });
      }
      // おとを ならす そうち では ない
      const nO = prog(t, c4 - 0.1, 0.4);
      if (nO > 0) {
        let n = card(800, 500);
        n += g(speakerIcon(0.9), { x: -220, y: -80 }) + ctext(-220, 60, 'おとを ならす', { size: 36, w: 900 }) + ctext(-220, 108, 'そうち', { size: 36, w: 900 });
        n += g(batsu(64), { x: -220, y: -80, o: prog(t, cueF(4, 0.16), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(4, 0.16), 0.3))) });
        n += `<line x1="0" y1="-190" x2="0" y2="130" stroke="${C.line}" stroke-width="5"/>`;
        const rO = prog(t, cueF(4, 0.42), 0.3);
        n += g(g(motorCut(84, t * 240), { x: 210, y: -86 }) + sndArcs(210, -86, t, { dir: -40, spread: 30, r0: 96, r1: 170, w: 6, n: 2 }) + ctext(210, 60, 'モーターを うごかすと', { size: 34, w: 900, fill: R.motorD }) + ctext(210, 108, 'もともと でる おと', { size: 36, w: 900, fill: R.snd }) + g(okIcon(), { x: 330, y: -180, s: 1.4 }), { o: rO });
        b += g(n, { x: 1420, y: 430, o: nO, s: lerp(0.95, 1, eo(nO)) });
      }
      out += g(b, { o: bO });
      out += chamL(t, 1010, 846, { s: 0.8, start: cueE(2) - 0.5, n: 0, end: c4 + 0.1 });
      out += talkBubble('K', 1140, 560, 930, 668);
    }
    return out + topBadge();
  },
});

// 5. はやく なるほど おとが たかく なる（みせば）
SCENES.push({
  id: 'pitch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), D = sceneDur(NOW.i), Y = 790, S = 0.42, TX = 640;
    const e3 = cueE(3), d1 = e3 - c1, d2 = Math.max(1, D - e3);
    const k = 0.85 * clamp((t - c1) / d1) + 0.15 * clamp((t - e3) / d2);
    const I = 0.85 * rampInt(t, c1, d1) + 0.15 * rampInt(t, e3, d2);
    const off = 950 * I;
    let out = bgRun(off, Y, { wireY: Y - WIRE * S }) + station(-300 - off, 1560 - off, Y, S) + trackSide(Y, { off, h: 12 });
    out += g(train(off / (30 * S) * 180 / Math.PI), { x: TX, y: Y, s: S });
    if (k > 0.01) {
      [TX + 360 * S, TX + (CW + 16 + 360) * S].forEach((x, i) => { out += sndArcs(x, Y - 40 * S, t + i * 0.3, { dir: 90, spread: 60, r0: 10, r1: 56, w: 5, speed: 1 + k * 1.6, o: 0.9 }); });
      const ph = mod(t - c1, 2.6);
      out += wiin(TX + 660, Y - 62, ph / 1.2, { size: 48, step: 5 + 12 * k, n: 2, o: 1 - prog(ph, 2.1, 0.4) });
    }
    // はじめの といかけ
    out += pop(bigQ(190), t, cueF(0, 0.35), 620, 330, { end: c1 - 0.2 });
    out += lab(1080, 330, 'どうして たかく なる？', win(t, cueF(0, 0.45), c1 - 0.2, 0.3), { size: 60, col: C.redUi });
    // 3つの めもり
    const PY = 330;
    // ① はやさ
    const gauge = () => {
      let c = card(440, 360) + ctext(0, -130, 'モーターの はやさ', { size: 38, w: 900, fill: R.motorD });
      const cx = 0, cy = 70, r = 130;
      c += `<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="#e9e4d6" stroke-width="30" stroke-linecap="round"/>`;
      const ae = Math.PI * (1 + 0.04 + 0.92 * k);
      c += `<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${f1(cx + Math.cos(ae) * r)} ${f1(cy + Math.sin(ae) * r)}" fill="none" stroke="${R.motor}" stroke-width="30" stroke-linecap="round"/>`;
      c += `<line x1="${cx}" y1="${cy}" x2="${f1(cx + Math.cos(ae) * (r - 26))}" y2="${f1(cy + Math.sin(ae) * (r - 26))}" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="18" fill="${C.ink}"/>`;
      c += text(-178, 122, 'おそい', { size: 30, w: 900, anchor: 'start', fill: C.muted }) + text(178, 122, 'はやい', { size: 30, w: 900, anchor: 'end', fill: R.motorD });
      return c;
    };
    // ② でんきの ふるえ
    const changed = t > cueF(4, 0.42) ? 1 : 0, wcol = changed ? '#8a5cf0' : R.elecD;
    const wave = () => {
      let c = card(440, 360) + ctext(0, -130, 'でんきの ふるえ', { size: 38, w: 900, fill: R.elecD });
      c += `<rect x="-190" y="-84" width="380" height="200" rx="18" fill="#f5f1e4"/>`;
      const cyc = 2.5 + 11 * k, ph = (1.1 * t + 7 * I) * Math.PI * 2;
      const fn = x => { const u = (x + 180) / 360 * cyc * Math.PI * 2 - ph; return 16 + (changed ? 46 * Math.sin(u) * (0.55 + 0.45 * Math.sin(u * 0.25)) + 16 * Math.sin(u * 3) : 62 * Math.sin(u)); };
      c += wavePath(-180, 180, fn, wcol, 7, 1.5);
      c += text(0, 146, k < 0.3 ? 'ゆっくり' : k < 0.65 ? 'はやく なる' : 'とても はやい', { size: 32, w: 900, fill: wcol });
      return c;
    };
    // ③ おとの たかさ
    const pitch = () => {
      let c = card(440, 360) + ctext(0, -130, 'おとの たかさ', { size: 38, w: 900, fill: R.snd });
      const h = 24 + 190 * k;
      c += `<rect x="-120" y="-84" width="90" height="230" rx="16" fill="#f1ddd8"/><rect x="-120" y="${f1(146 - h)}" width="90" height="${f1(h)}" rx="16" fill="${R.snd}"/>`;
      c += g(note('#fff', 0.9), { x: -75, y: 146 - h + 34 });
      c += text(-8, -62, 'たかい', { size: 32, w: 900, anchor: 'start', fill: R.snd }) + text(-8, 126, 'ひくい', { size: 32, w: 900, anchor: 'start', fill: C.muted });
      return c;
    };
    out += pop(gauge(), t, c1 - 0.2, 380, PY) + pop(wave(), t, cueF(1, 0.45), 960, PY) + pop(pitch(), t, c2 - 0.2, 1540, PY);
    out += pop(arrow2(-44, 0, 44, 0, C.ink, 16), t, cueF(1, 0.5), 670, PY) + pop(arrow2(-44, 0, 44, 0, C.ink, 16), t, c2, 1250, PY);
    out += burst(960, 568, 'はやい ほど、たかい おと', t, cueF(3, 0.45), { col: R.snd, size: 44, end: c4 - 0.1 });
    out += burst(960, 100, 'ガラッ！', t, cueF(4, 0.42), { col: '#6a43c8', size: 46, shake: t < cueF(4, 0.42) + 0.5 ? 5 : 0 });
    out += lab(960, 566, 'とちゅうで おとの かんじが かわる ことも', prog(t, cueF(4, 0.5), 0.3), { size: 42, col: '#6a43c8' });
    return out + topBadge();
  },
});

// 6. うたう でんしゃ（けいきゅうの いちぶの でんしゃ）
const DOREMI = [['ファ', 0], ['ソ', 2], ['ラ', 4], ['シ', 6], ['ド', 7], ['レ', 9], ['ミ', 11], ['ファ', 12], ['ソー', 14]];
SCENES.push({
  id: 'sing',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4), Y = 640, S = 0.5, TX = 760;
    const RED = { body: R.red, band: '#f4f2ea', bandD: '#d9d5cb' };
    const A = 60, VM = 520, tm = VM / A, dt = Math.max(0, t - (c1 + 0.3));
    const off = dt < tm ? 0.5 * A * dt * dt : 0.5 * A * tm * tm + VM * (dt - tm);
    let out = bgRun(off, Y, { wireY: Y - WIRE * S, sky: '#e6f1f4' }) + station(-300 - off, 1800 - off, Y, S) + trackSide(Y, { off, h: 16 });
    out += g(train(off / (30 * S) * 180 / Math.PI, RED), { x: TX, y: Y, s: S });
    // さく（こどもは さくの そとから みる）
    out += fence(Y - 30);
    // うたう でんしゃ
    out += pop(badge('うたう でんしゃ', { fill: R.red, size: 60, pad: 50 }) + g(note(R.red, 1.5), { x: -330, y: -10 }) + g(note(R.red, 1.5), { x: 330, y: -10 }), t, cueF(0, 0.5), 960, 220, { end: c1 - 0.1 });
    out += lab(960, 350, 'けいきゅうの いちぶの でんしゃ', win(t, c0 + 0.5, c1 - 0.1, 0.3), { size: 46 });
    // おんかい（かいだん）
    const stO = prog(t, c1, 0.3) * (1 - prog(t, c4 - 0.5, 0.4));
    const t0s = cueF(1, 0.3), t1s = cueF(1, 0.74), stepT = i => lerp(t0s, t1s, i / 8);
    const SX = i => 660 + i * 132, SY = st => 392 - st * 17;
    if (stO > 0) {
      let s = '';
      const lineK = prog(t, cueF(3, 0.4), 1.0);
      if (lineK > 0) s += pline(DOREMI.slice(0, Math.max(2, Math.ceil(lineK * 9))).map(([, st], i) => [SX(i), SY(st)]), 22, '#f3c6bf', 'opacity="0.9"');
      DOREMI.forEach(([nm, st], i) => {
        const ts = stepT(i), cur = t >= ts && (i === 8 ? t < ts + 1.2 : t < stepT(i + 1));
        const col = mix(R.elec, R.snd, i / 8);
        s += pop(`<rect x="-58" y="-28" width="116" height="56" rx="18" fill="${col}" stroke="${cur ? C.ink : 'none'}" stroke-width="6"/>` + ctext(0, 2, nm, { size: 36, w: 900, fill: '#fff' }) + (cur ? g(note(col, 1.1), { x: 0, y: -76 - Math.abs(Math.sin((t - ts) * 9)) * 10 }) : ''), t, ts, SX(i), SY(st), { d: 0.35 });
      });
      out += g(s, { o: stO });
    }
    // おんかいの ための そうち では ない
    const nO = win(t, c3 - 0.1, c4 - 0.3, 0.4);
    if (nO > 0) {
      let n = card(500, 320);
      n += `<rect x="-90" y="-120" width="180" height="130" rx="16" fill="#5a6470" stroke="${C.ink}" stroke-width="6"/>` + g(note('#fff', 1.5), { x: 0, y: -58 });
      n += g(batsu(60), { x: 0, y: -55, o: prog(t, cueF(3, 0.14), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(3, 0.14), 0.3))) });
      n += ctext(0, 60, 'おんかいの ための', { size: 38, w: 900 }) + ctext(0, 110, 'そうち では ない', { size: 38, w: 900, fill: C.red });
      out += g(n, { x: 330, y: 300, o: nO, s: lerp(0.95, 1, eo(nO)) });
      out += lab(1530, 376, 'もともと でる おとの あがりかた', nO * prog(t, cueF(3, 0.45), 0.3), { size: 38, col: R.snd });
    }
    // でんしゃから おんぷ
    const sing = prog(t, t0s, 0.3) * (1 - prog(t, cueF(4, 0.72), 0.5));
    if (sing > 0) for (let i = 0; i < 4; i++) {
      const kk = mod(t * 0.5 + i / 4, 1);
      out += g(note(mix(R.elec, R.snd, i / 3), 1.0), { x: TX + 300 * S + i * 250 * S + Math.sin(kk * 6 + i) * 12, y: Y - 310 * S - kk * 40, o: Math.sin(kk * Math.PI) * sing });
    }
    out += kidShow('S', t, 170, 846, { s: 0.5, start: cueE(1) - 0.6, n: 0, look: [8, -4] });
    // だんだん へって、2021ねん 7がつに さいごの 1ぽん
    const eO = prog(t, c4 - 0.2, 0.4);
    if (eO > 0) {
      let e = '';
      for (let i = 0; i < 5; i++) {
        const x = 500 + i * 230, gone = i < 4 ? prog(t, cueF(4, 0.08) + i * (cueE(4) - c4) * 0.09, 0.5) : 0;
        const quiet = i === 4 ? prog(t, cueF(4, 0.74), 0.5) : 0;
        e += g(g(car(0, { ...RED, w: 440, front: true }), { x: x - 88, y: 340, s: 0.4 }) + g(note(R.snd, 1.1), { x, y: 176 - Math.abs(Math.sin(t * 5 + i)) * 8, o: 1 - quiet }), { o: 1 - gone * 0.88 });
      }
      out += g(e, { o: eO });
      out += pop(badge('2021ねん 7がつ', { fill: C.ochre, size: 46, pad: 40 }), t, cueF(4, 0.42), 960, 92);
      out += lab(960, 396, 'さいごの 1ぽんが うたいおえた', prog(t, cueF(4, 0.72), 0.3), { size: 44, col: R.redD });
    }
    return out + topBadge();
  },
});

// 7. あたらしい でんしゃは、おとが ちいさく なった
SCENES.push({
  id: 'quiet',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    const mk = (isNew, id) => {
      let c = card(820, 540) + ctext(0, -216, isNew ? 'あたらしい でんしゃ' : 'まえの でんしゃ', { size: 50, w: 900, fill: isNew ? C.blueUi : C.ochre });
      c += g(car(t * 160, { w: 560, front: true, band: isNew ? '#3b7fc4' : R.band, bandD: isNew ? '#2a5f96' : R.bandD }), { x: -350, y: -20, s: 0.5 });
      // つけたり けしたり
      c += `<rect x="-350" y="30" width="700" height="130" rx="18" fill="#f5f1e4"/>` + sqWave(id, -330, 330, 138, 80, isNew ? 26 : 120, -t * (isNew ? 90 : 150), isNew ? R.invD : R.elecD, isNew ? 5 : 8);
      const s1 = isNew ? 'もっと はやく、つけたり けしたり' : 'つけたり けしたり';
      c += g(ctext(0, 204, s1, { size: fit(s1, 700, 40, 900), w: 900, fill: isNew ? R.invD : C.ink }), { o: prog(t, isNew ? cueF(0, 0.5) : c0 + 0.6, 0.3) });
      // おとの おおきさ
      const sO = prog(t, isNew ? cueF(1, 0.3) : c1, 0.4);
      if (sO > 0) {
        const ph = mod(t - c1, 2.6), sz = isNew ? 34 : 60;
        c += sndArcs(30, -90, t, { dir: 0, spread: 40, r0: isNew ? 14 : 24, r1: isNew ? 50 : 96, w: isNew ? 5 : 9, n: 3, o: sO });
        c += wiin(isNew ? 120 : 160, isNew ? -84 : -66, ph / 1.1, { size: sz, step: isNew ? 5 : 12, n: 2, o: sO * (1 - prog(ph, 2.2, 0.3)) });
      }
      return c;
    };
    out += pop(mk(false, 'qq0'), t, 0.2, 500, 440) + pop(mk(true, 'qq1'), t, cueF(0, 0.12), 1420, 440);
    out += pop(arrow2(-40, 0, 40, 0, C.ink, 18), t, cueF(0, 0.12), 960, 440);
    out += lab(960, 776, 'ちいさく、みみざわりで ない おとに なった', prog(t, cueF(1, 0.5), 0.3), { size: 46, col: C.accent });
    return out;
  },
});

// 8. こたえ と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const AX = 960, AY = 440, NX = -530, s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 78, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, AX, AY);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: AX + NX, y: AY, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['でんきの こまかい ふるえ', R.elecD], ['てつの しんが のびちぢみ', R.coreD], ['はやい ほど たかい おと', R.snd]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c2b = cueF(2, 0.5), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'うごきだす とき、おとが あがるのを きく', C.ink, c1],
        [okIcon(), 'とちゅうで、おとの かんじは かわる？', C.ink, c2],
        [okIcon(), 'ちがう かたちの でんしゃと ききくらべる', C.ink, c2b],
        [warnIcon(0.5), 'ホームでは きいろい せんの うちがわで', C.red, c3],
        [warnIcon(0.5), 'せんろには ぜったいに はいらない', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 46, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 104); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = R.sky) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const plat = `<rect x="-270" y="60" width="540" height="100" fill="${R.plat}"/><rect x="-270" y="60" width="540" height="10" fill="${R.platL}"/>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const dt = mod(t - c1, 4.5), mv = 30 * dt * dt;
        let q = `<rect x="-270" y="60" width="540" height="12" fill="${R.rail}"/><rect x="-270" y="72" width="540" height="90" fill="${R.stone}"/>` + g(car(mv / 15 * 180 / Math.PI, { w: 560, front: true }), { x: -330 + mv, y: 60, s: 0.5 });
        q += wiin(-200, -150, dt / 1.6, { size: 54, step: 16, n: 3, o: 1 - prog(dt, 3.8, 0.5) });
        p += g(clip('lk1', q) + cap('おとが あがって いく'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        let q = `<rect x="-270" y="-60" width="540" height="10" fill="${R.rail}"/><rect x="-270" y="130" width="540" height="10" fill="${R.rail}" opacity="${prog(t, c2b - 0.1, 0.3)}"/>`;
        q += g(car(0, { w: 560, front: true }), { x: -250, y: -60, s: 0.46 }) + g(g(car(0, { w: 560, front: true, body: '#f7f9fb', band: '#3b7fc4', bandD: '#2a5f96' }), { x: -250, y: 130, s: 0.46 }), { o: prog(t, c2b - 0.1, 0.3) });
        q += wiin(60, -200, mod(t - c2, 2.4) / 1.0, { size: 40, step: 12, n: 2 }) + g(wiin(60, -14, mod(t - c2b, 2.4) / 1.0, { size: 30, step: 5, n: 2, col: C.blueUi }), { o: prog(t, c2b, 0.3) });
        q += g(ctext(200, -110, '？', { size: 70, w: 900, fill: C.ochre }), { o: prog(t, cueF(2, 0.3), 0.3) });
        p += g(clip('lk2', q, '#fffdf5') + cap(t < c2b - 0.1 ? 'かんじが かわる？' : 'ききくらべて みよう'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = `<rect x="-270" y="40" width="540" height="130" fill="${R.plat}"/><rect x="-270" y="110" width="540" height="20" fill="#f7c61e"/>` + [...Array(9)].map((_, i) => `<circle cx="${-240 + i * 60}" cy="120" r="5" fill="#d39c00"/>`).join('');
        q += `<rect x="-270" y="130" width="540" height="40" fill="#bdb8ae"/>`;
        q += `<g transform="translate(-20 100) scale(0.34)">${sister(t, { pose: 'stand', eyes: 'open', mouth: 'smile' })}</g>`;
        q += arrow2(150, -40, 150, 96, '#d39c00', 9) + ctext(150, -70, 'きいろい せん', { size: 32, w: 900, fill: '#a87c00' });
        q += g(okIcon(), { x: -180, y: -190, s: 1.8, o: prog(t, c3 + 0.6, 0.3) });
        p += g(clip('lk3', q) + cap('きいろい せんの うちがわ', C.red), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-270" y="-60" width="540" height="230" fill="${R.stone}"/>` + [-200, -100, 0, 100, 200].map(x => `<rect x="${x - 22}" y="-40" width="44" height="190" rx="5" fill="${R.tie}"/>`).join('') + `<rect x="-270" y="-10" width="540" height="18" fill="${R.rail}"/><rect x="-270" y="100" width="540" height="18" fill="${R.rail}"/>`;
        q += `<rect x="-270" y="-270" width="540" height="210" fill="${R.sky}"/>`;
        q += g(batsu(70), { x: 0, y: -150, o: prog(t, c4 + 0.5, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.5, 0.3))) });
        p += g(clip('lk4', q) + cap('せんろに はいらない', C.red), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = '「でんしゃが はしりだす ときの「ウィーン」は、なんの おと？」へ';
    out += g(text(0, -10, 'くわしくは サイトの', { size: 30, w: 700, fill: '#d9e6dc' }) + text(0, 36, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 82, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
