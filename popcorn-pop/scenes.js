// みのまわり図鑑 動画「ポップコーンは、どうしてポンッとはじけるの？」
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
const TOPIC = 'ポップコーン';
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


// ---------- ポップコーンの道具 ----------
const TAU = Math.PI * 2;
const F1 = v => Math.round(v * 10) / 10;
const fit = (str, maxw, size, w = 900) => Math.min(size, Math.floor(size * maxw / Math.max(1, tw(str, size, w, 0.04))));
const PC = { skin: '#e29a22', skinDark: '#a85e10', in: '#fbe7a8', white: '#fffdf2', edge: '#e0d2b0', water: '#3f8fd8', pot: '#6f8196', potDark: '#4a5560' };
const K_PATH = 'M 0 -58 C 42 -58 56 -22 50 10 C 44 42 20 62 0 66 C -20 62 -44 42 -50 10 C -56 -22 -42 -58 0 -58 Z';
// つぶ（外から見たところ）。とがったほうが下
const kernel = ({ scar = false } = {}) => `<path d="${K_PATH}" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="4"/><path d="M -12 40 Q 0 30 12 40 Q 8 60 0 64 Q -8 60 -12 40 Z" fill="#f7e2b0"/><path d="M -30 -34 Q -18 -48 2 -48" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>` +
  (scar ? `<path d="M 16 -40 l 8 12 l -8 8 l 10 12" fill="none" stroke="#5a3208" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : '');
const DROPS = [[-18, -26], [14, -30], [-26, 2], [2, -6], [26, 0], [-12, 26], [14, 24], [0, 44], [-2, -40]];
const PUSH = [[0, -1], [0.75, -0.6], [1, 0.1], [0.7, 0.75], [0, 1.1], [-0.7, 0.75], [-1, 0.1], [-0.75, -0.6]];
// つぶを切ったところ。heat 0〜1：水（青）→ 湯気（白）で動きがはげしくなる。push：内がわからおす矢印。scar：皮のきず。leak：きずから湯気がもれる
function kernelCut(t, { heat = 0, push = 0, scar = false, crack = 0, hi = 0, drops = 1, leak = 0 } = {}) {
  let o = (hi > 0 ? `<path d="${K_PATH}" fill="none" stroke="#ff7a1a" stroke-width="16" opacity="${0.7 * hi}"/>` : '') + `<path d="${K_PATH}" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="3"/>`;
  o += `<g transform="scale(0.82) translate(0 1)"><path d="${K_PATH}" fill="${PC.in}"/></g><ellipse cx="0" cy="40" rx="12" ry="9" fill="#f3d488"/>`;
  if (scar) o += `<path d="M 30 -50 L 46 -30" stroke="${PC.in}" stroke-width="9" stroke-linecap="butt"/>`;
  const amp = 1 + 6 * heat, sp = 2.5 + heat * 9, col = mix(PC.water, '#ffffff', heat * 0.9);
  DROPS.forEach(([x, y], i) => {
    const k = clamp(drops * DROPS.length - i); if (k <= 0) return;
    const dx = Math.sin(t * sp + i * 2.3) * amp, dy = Math.cos(t * sp * 0.9 + i * 1.7) * amp, r = (5.5 + 2.5 * heat) * k;
    o += heat < 0.5 ? `<path d="M ${F1(x + dx)} ${F1(y + dy - r * 1.5)} Q ${F1(x + dx + r * 1.2)} ${F1(y + dy + r * 0.4)} ${F1(x + dx)} ${F1(y + dy + r)} Q ${F1(x + dx - r * 1.2)} ${F1(y + dy + r * 0.4)} ${F1(x + dx)} ${F1(y + dy - r * 1.5)} Z" fill="${col}"/>`
      : `<circle cx="${F1(x + dx)}" cy="${F1(y + dy)}" r="${F1(r)}" fill="${col}" stroke="#b9d3e6" stroke-width="1.5"/>`;
  });
  if (push > 0) PUSH.forEach(([ux, uy], i) => {
    const m = 0.5 + 0.5 * Math.sin(t * 7 + i), r0 = 20 + 5 * m, r1 = 36 + 5 * m, n = Math.hypot(ux, uy), ax = ux / n, ay = uy / n, sy = 1.12;
    const x0 = ax * r0, y0 = ay * r0 * sy + 4, x1 = ax * r1, y1 = ay * r1 * sy + 4;
    o += `<path d="M ${F1(x0)} ${F1(y0)} L ${F1(x1)} ${F1(y1)} M ${F1(x1 - ax * 7 - ay * 5)} ${F1(y1 - ay * 7 + ax * 5)} L ${F1(x1)} ${F1(y1)} L ${F1(x1 - ax * 7 + ay * 5)} ${F1(y1 - ay * 7 - ax * 5)}" fill="none" stroke="#e8412c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${F1(push * (0.55 + 0.45 * m))}"/>`;
  });
  if (leak > 0) for (let i = 0; i < 5; i++) { const f = (t * 0.7 + i / 5) % 1; o += `<circle cx="${F1(40 + f * 40 + Math.sin(t * 3 + i) * 6)}" cy="${F1(-42 - f * 40)}" r="${F1(6 + f * 10)}" fill="#fff" stroke="#c9dbe6" stroke-width="1.5" opacity="${F1(leak * (1 - f) * 0.95)}"/>`; }
  if (crack > 0) o += `<path d="M -6 -60 l 10 18 l -12 14 l 12 16 l -8 14" fill="none" stroke="#fff" stroke-width="${F1(3 + 7 * crack)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return o;
}
// はじけたあと（白くふくらんだでんぷん）。大きさは つぶの およそ2倍（半径 110 くらい）
const POPC = [[0, 0, 62], [-58, -28, 44], [54, -34, 48], [-46, 40, 44], [52, 40, 42], [2, -66, 42], [0, 62, 38], [-84, 8, 26], [86, 4, 26]];
function popped({ hull = true, k = 1 } = {}) {
  let o = POPC.map(([x, y, r]) => `<circle cx="${x * k}" cy="${y * k}" r="${r * k + 4}" fill="${PC.edge}"/>`).join('') + POPC.map(([x, y, r]) => `<circle cx="${x * k}" cy="${y * k}" r="${r * k}" fill="${PC.white}"/>`).join('');
  o += `<path d="M -40 -20 q 10 -16 26 -12 M 30 -40 q 14 4 18 18 M -30 44 q 12 10 26 4 M 34 34 q 10 -4 12 -14" fill="none" stroke="${PC.edge}" stroke-width="5" stroke-linecap="round"/>`;
  if (hull) o += `<path d="M -22 -6 Q -4 -26 20 -8 Q 2 -12 -22 -6 Z" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="3" stroke-linejoin="round"/><path d="M -18 12 Q 4 30 24 10 Q 2 16 -18 12 Z" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="3" stroke-linejoin="round"/>`;
  return o;
}
const flame = (x, y, s, t, i = 0) => { const k = 1 + 0.14 * Math.sin(t * 11 + i * 2.1); return `<g transform="translate(${x} ${y}) scale(${s} ${F1(s * k * 100) / 100})"><path d="M 0 -60 C 26 -30 34 -10 22 8 Q 12 22 0 22 Q -12 22 -22 8 C -34 -10 -14 -24 0 -60 Z" fill="#ff8a1e"/><path d="M 0 -26 C 12 -12 16 0 10 10 Q 4 18 0 18 Q -6 18 -10 10 C -16 0 -6 -10 0 -26 Z" fill="#ffd84a"/></g>`; };
const flames = (x0, x1, y, t, n = 6, s = 0.7) => Array.from({ length: n }, (_, i) => flame(lerp(x0, x1, n === 1 ? 0.5 : i / (n - 1)), y, s, t, i)).join('');
const warnIcon = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
// 「ポンッ」の文字
const ponText = (x, y, k, size = 70) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="#e8541e" stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round">ポンッ</text>`, { x, y: y - 30 * eo(k), s: 0.6 + 0.5 * back(clamp(k * 2.5)), o: Math.min(1, (1 - k) * 3), r: -8 });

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
// 1. つかみ：なべの中で、つぶがポンッとはじける
const HK = Array.from({ length: 17 }, (_, i) => ({ x: 430 + i * 39 + (rnd(i, 21) - 0.5) * 10, ord: 0, fy: 650 - rnd(i, 22) * 150, rot: rnd(i, 23) * 360 }));
[...HK.keys()].sort((a, b) => rnd(a, 24) - rnd(b, 24)).forEach((i, k) => { HK[i].ord = k; });
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fbf1dc"/><rect x="0" y="790" width="1920" height="290" fill="#d9cdb8"/>` + topBadge();
    const CXP = 740, tHeat = cue(1), t0 = cue(1) + 2.2, step = Math.max(0.25, (cueE(1) - t0 + 1.2) / 17);
    // こんろと火
    out += `<rect x="${CXP - 470}" y="790" width="940" height="34" rx="8" fill="#58616b"/>`;
    if (t > tHeat - 0.3) out += g(flames(CXP - 300, CXP + 300, 770, t, 7, 0.62), { o: prog(t, tHeat - 0.3, 0.5) });
    // つぶ
    let lidHop = 0, pons = '';
    let ks = '';
    HK.forEach((k, i) => {
      const tp = t0 + k.ord * step, a = t - tp;
      if (a < 0) { const sh = t > tHeat ? Math.sin(t * 30 + i) * 1.5 * prog(t, tHeat, 2) : 0; ks += g(kernel(), { x: k.x + sh, y: 668, s: 0.42, r: (i % 2 ? 80 : -70) + i * 9 }); return; }
      const u = clamp(a / 0.7), hop = Math.sin(u * Math.PI) * (110 + 70 * rnd(i, 25)), y = lerp(650, k.fy, eo(u)) - hop;
      ks += g(popped({}), { x: k.x + (rnd(i, 26) - 0.5) * 60 * eo(u), y, s: 0.36 * Math.max(back(clamp(a / 0.25)), 0.3), r: k.rot + a * 200 * (1 - u) });
      if (a < 0.25) lidHop = Math.max(lidHop, Math.sin(a / 0.25 * Math.PI) * 10);
      if (k.ord % 3 === 0 && a < 0.7) pons += ponText(k.x + 40, 300 - (k.ord % 2) * 40, a / 0.7, 64);
    });
    // なべ（中が見える）
    out += `<rect x="${CXP - 400}" y="430" width="800" height="270" rx="18" fill="#eef5f8" fill-opacity="0.6" stroke="${PC.pot}" stroke-width="10"/>`;
    out += ks;
    out += `<rect x="${CXP - 410}" y="696" width="820" height="30" rx="10" fill="${PC.potDark}"/>`;
    out += `<rect x="${CXP - 480}" y="470" width="84" height="26" rx="12" fill="${PC.potDark}"/><rect x="${CXP + 396}" y="470" width="84" height="26" rx="12" fill="${PC.potDark}"/>`;
    out += g(`<path d="M ${-420} 0 Q 0 -150 420 0 Z" fill="#dfeef7" fill-opacity="0.55" stroke="${PC.pot}" stroke-width="10" stroke-linejoin="round"/><rect x="-36" y="-104" width="72" height="30" rx="12" fill="${PC.potDark}"/>`, { x: CXP, y: 430 - lidHop });
    out += pons;
    out += pop(badge('とうもろこしの つぶ', { fill: C.ochre, size: 44 }), t, cue(0) + 0.8, CXP, 240, { end: cue(1) + 0.2 });
    out += kidShow('S', t, 1740, 850, { s: 0.55, start: cue(2) - 1.4, n: 0, side: 'left', look: [-7, -2], end: cue(3) + 0.2 });
    const cO = win(t, cue(3) + 0.3, cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const q = 'かたい つぶが、どうして ポンッと はじけるの？', sz = fit(q, 1180, 58);
      out += g(card(1320, 150) + ctext(0, 4, q, { size: sz, w: 900 }), { x: 960, y: 200 - (1 - eo(prog(t, cue(3) + 0.3, 0.5))) * 30, o: cO });
    }
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#c77d14">ポップコーン</tspan>は、</text>`, { x: 960, y: 400, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="110" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="#e8541e">ポンッ</tspan>と はじけるの？</text>`, { x: 960, y: 570, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(g(kernel(), { x: -190, s: 1.0 }) + `<path d="M -70 0 L 40 0 M 14 -24 L 40 0 L 14 24" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + g(popped({}), { x: 190, s: 1.0 }), t, tt0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'つぶが、あぶらを すって ふくらむ'], ['②', 'なかの みずが ゆげに なって、なかから おす'], ['③', 'かわが ねつで ちぢんで、なかみを おしだす']];
    const sz = Math.min(...opts.map(([, s]) => fit(s, 1040, 50, 700)));
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-610" y="-76" width="1220" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1200, 132) +
        `<circle cx="-520" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-520, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-456, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 760, 390 + i * 168);
    });
    out += kidShow('B', t, 1690, 850, { s: 0.68, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1690, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. つぶの中には水。かたい皮がとじこめている
SCENES.push({
  id: 'water',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const KX = 560, KY = 480, KS = 4.6;
    const hi = win(t, cue(2), 99, 0.4) * (0.7 + 0.3 * Math.sin(t * 5));
    out += g(kernelCut(t, { drops: prog(t, cue(0) + 0.8, 1.6), heat: 0.12 * prog(t, cue(2) + 1, 1), hi }), { x: KX, y: KY, s: KS });
    out += pop(badge('つぶを きった ところ', { fill: C.ochre, size: 38 }), t, 0.3, KX, 150, { end: cue(2) - 0.2 });
    // 水のラベル
    const wl = prog(t, cue(0) + 2.2, 0.4);
    if (wl > 0) out += g(`<path d="M ${KX + 70} ${KY - 30} L ${KX + 330} ${KY - 150}" stroke="${PC.water}" stroke-width="6" stroke-linecap="round"/><circle cx="${KX + 70}" cy="${KY - 30}" r="9" fill="${PC.water}"/>`, { o: wl }) + pop(badge('みず', { fill: PC.water, size: 52, pad: 40 }), t, cue(0) + 2.2, KX + 410, KY - 170);
    // 重さのうち 13〜14.5%
    const bO = win(t, cue(1) - 0.1, cue(2) - 0.1, 0.4);
    if (bO > 0) {
      const BX = 1050, BY = 560, BW = 720, wk = eo(prog(t, cue(1) + 0.6, 1.2));
      let b = text(BX, BY - 80, 'つぶの おもさ', { size: 42, w: 900, anchor: 'start' });
      b += `<rect x="${BX}" y="${BY - 40}" width="${BW}" height="80" rx="16" fill="${PC.in}" stroke="${PC.skinDark}" stroke-width="5"/>`;
      b += `<rect x="${BX}" y="${BY - 40}" width="${F1(BW * 0.14 * wk)}" height="80" rx="16" fill="${PC.water}"/>`;
      b += g(text(BX, BY + 96, 'みず：およそ 13〜14.5パーセント', { size: 44, w: 900, anchor: 'start', fill: '#2f6fb5' }), { o: prog(t, cue(1) + 1.6, 0.4) });
      out += g(b, { o: bO });
    }
    // かたい皮
    const sl = prog(t, cue(2) + 0.3, 0.4);
    if (sl > 0) {
      out += g(`<path d="M ${KX + 222} ${KY + 60} L ${KX + 420} ${KY + 60}" stroke="${PC.skinDark}" stroke-width="6" stroke-linecap="round"/><circle cx="${KX + 222}" cy="${KY + 60}" r="9" fill="${PC.skinDark}"/>`, { o: sl }) + pop(badge('かたい かわ', { fill: PC.skinDark, size: 52, pad: 40 }), t, cue(2) + 0.3, KX + 590, KY + 60);
      const c = 'みずを そとへ にがさない';
      out += pop(badge(c, { fill: C.ink, size: 44 }), t, cue(2) + 2.4, 1250, 700);
    }
    return out;
  },
});

// 4. 熱すると、湯気が中からおす
SCENES.push({
  id: 'pressure',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf3e3"/>` + topBadge();
    const KX = 600, KY = 436, KS = 3.8, tBreak = cue(3) + (cueE(3) - cue(3)) * 0.72;
    const hk = prog(t, cue(0) + 0.5, Math.max(4, tBreak - cue(0) - 0.5)), temp = Math.round(lerp(20, 180, hk) / 5) * 5;
    out += `<rect x="${KX - 380}" y="700" width="760" height="26" rx="10" fill="${PC.potDark}"/>` + flames(KX - 260, KX + 260, 790, t, 6, 0.7);
    const heat = eo(clamp(hk * 1.6)), push = prog(t, cue(0) + 3.2, 1.2) * (0.6 + 0.4 * hk), brk = prog(t, tBreak, 0.5);
    const sh = hk * 3 * (1 - brk);
    out += g(kernelCut(t, { heat, push: push * (1 - brk), crack: brk }), { x: KX + Math.sin(t * 40) * sh, y: KY + Math.cos(t * 33) * sh * 0.5, s: KS * (1 + 0.03 * hk) });
    if (brk > 0 && brk < 1) out += `<circle cx="${KX}" cy="${KY - 160}" r="${F1(60 + 260 * brk)}" fill="#fff" opacity="${F1(0.8 * (1 - brk))}"/>`;
    if (t > tBreak && t < tBreak + 0.9) out += ponText(KX + 268, 250, (t - tBreak) / 0.9, 90);
    out += pop(badge('みず → ゆげ', { fill: PC.water, size: 46 }), t, cue(0) + 2.0, KX, 146, { end: cue(2) - 0.2 });
    // 温度計
    const TX = 1130, T0 = 660, T1 = 270, ty = lerp(T0, T1, hk);
    let th = `<rect x="${TX - 22}" y="${T1 - 30}" width="44" height="${T0 - T1 + 50}" rx="22" fill="#fff" stroke="#b9c0c8" stroke-width="6"/><circle cx="${TX}" cy="${T0 + 40}" r="40" fill="#e8412c" stroke="#b9c0c8" stroke-width="6"/>`;
    th += `<rect x="${TX - 10}" y="${F1(ty)}" width="20" height="${F1(T0 + 30 - ty)}" rx="8" fill="#e8412c"/>`;
    th += `<path d="M ${TX + 34} ${T1} l 30 0" stroke="${C.ink}" stroke-width="5"/>` + text(TX + 74, T1 + 2, '180ど', { size: 36, w: 900, anchor: 'start', fill: C.muted });
    th += `<rect x="${TX - 100}" y="${T1 - 150}" width="200" height="84" rx="20" fill="${hk >= 1 ? '#e8412c' : C.ink}"/>` + ctext(TX, T1 - 106, temp + 'ど', { size: 50, w: 900, fill: '#fff' });
    out += g(th, { o: prog(t, 0.4, 0.5) });
    // 圧力なべ
    const pO = prog(t, cue(2) - 0.1, 0.5);
    if (pO > 0) {
      let c = card(460, 380);
      c += `<rect x="-130" y="-40" width="260" height="150" rx="22" fill="#9aa7b4" stroke="#6f7d8a" stroke-width="6"/><rect x="-150" y="-66" width="300" height="34" rx="14" fill="#6f7d8a"/><rect x="-200" y="-10" width="60" height="22" rx="10" fill="#3d4650"/><rect x="140" y="-10" width="60" height="22" rx="10" fill="#3d4650"/>`;
      c += `<rect x="-12" y="${F1(-104 + Math.sin(t * 9) * 3)}" width="24" height="38" rx="6" fill="#3d4650"/>`;
      for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; c += `<circle cx="${F1(Math.sin(t * 2 + i * 2) * 14)}" cy="${F1(-116 - f * 60)}" r="${F1(8 + f * 12)}" fill="#dfe9f0" opacity="${F1((1 - f) * 0.9)}"/>`; }
      c += ctext(0, 156, 'あつりょくなべ みたい', { size: 36, w: 900 });
      out += g(c, { x: 1560, y: 340, o: pO, s: lerp(0.95, 1, eo(pO)) });
    }
    out += pop(badge('かわが やぶれる！', { fill: '#e8412c', size: 48 }), t, tBreak + 0.95, KX, 146);
    out += kidShow('B', t, 1700, 850, { s: 0.55, start: cue(1) - 1.3, n: 0, side: 'left', end: cue(2) + 0.3 });
    return out;
  },
});

// 5. 皮がやぶれて、でんぷんがふくらむ
SCENES.push({
  id: 'foam',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // A ふくらむところ
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) {
      const gk = eo(prog(t, cue(0) + 0.6, 2.6)), CX = 960, CY = 470;
      let a = '';
      // 湯気
      for (let i = 0; i < 8; i++) { const f = ((t - cue(0)) * 0.5 + i / 8) % 1, an = i * 0.785 + 0.3; a += `<circle cx="${F1(CX + Math.cos(an) * (150 + f * 240) * gk)}" cy="${F1(CY + Math.sin(an) * (120 + f * 200) * gk - f * 60)}" r="${F1(16 + f * 26)}" fill="#e6eef4" opacity="${F1(gk * (1 - f) * 0.9)}"/>`; }
      if (gk < 0.35) a += g(kernelCut(t, { heat: 1, crack: 1 }), { x: CX, y: CY, s: 3.0 * (1 + gk * 0.4), o: 1 - prog(gk, 0.2, 0.15) });
      if (gk > 0.05) a += g(popped({}), { x: CX, y: CY, s: lerp(0.5, 2.6, gk), r: lerp(-30, 0, gk), o: prog(gk, 0.05, 0.15) });
      a += pop(badge('やわらかい でんぷんが ふくらむ', { fill: C.ochre, size: 44 }), t, cue(0) + 2.4, CX, 150);
      a += pop(badge('ゆげ', { fill: '#7f95a6', size: 40 }), t, cue(0) + 3.6, CX + 470, 330);
      out += g(a, { o: aO });
    }
    // B くらべる
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      const KX = 330, PX = 760, Y = 400, rk = 62 * 1.5, rp = rk * 2;
      let b = g(kernel(), { x: KX, y: Y, s: 1.5 }) + g(popped({}), { x: PX, y: Y, s: rp / 105 });
      const lk = prog(t, cue(1) + 0.8, 0.5);
      const dim = (x, r, lab, col) => `<path d="M ${x - r} ${Y + 230} L ${x + r} ${Y + 230} M ${x - r} ${Y + 212} L ${x - r} ${Y + 248} M ${x + r} ${Y + 212} L ${x + r} ${Y + 248}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
      b += g(dim(KX, rk, '', C.blueUi) + dim(PX, rp, '', '#e8541e'), { o: lk });
      b += pop(badge('おおきさ およそ 2ばい', { fill: '#e8541e', size: 44 }), t, cue(1) + 1.4, (KX + PX) / 2 + 40, 150);
      // てんびん
      const sO = prog(t, cue(1) + 3.4, 0.5);
      if (sO > 0) {
        const SX = 1380, SY = 300, tilt = Math.sin(t * 2) * 1.2 * (1 - prog(t, cue(1) + 3.4, 2));
        let s = `<path d="M 0 0 L 0 300 M -90 300 L 90 300" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>`;
        s += `<g transform="rotate(${F1(tilt)})"><path d="M -260 0 L 260 0" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>` +
          [[-260, g(kernel(), { y: 132, s: 0.6 })], [260, g(popped({}), { y: 112, s: 0.56 })]].map(([x, it]) => `<g transform="translate(${x} 0)"><path d="M 0 0 L -80 180 M 0 0 L 80 180" stroke="${C.muted}" stroke-width="5"/><path d="M -96 180 Q 0 220 96 180 Z" fill="#c9b78f"/>${it}</g>`).join('') + `</g><circle r="14" fill="${C.ink}"/>`;
        b += g(s, { x: SX, y: SY, o: sO * (1 - prog(t, cue(2) - 0.4, 0.3)) });
        b += pop(badge('おもさは ほとんど おなじ', { fill: C.blueUi, size: 42 }), t, cue(1) + 4.2, SX, 150, { end: cue(2) - 0.2 });
      }
      // あわの中
      const zO = prog(t, cue(2) - 0.1, 0.5);
      if (zO > 0) {
        const ZX = 1380, ZY = 440, ZR = 250;
        let z = `<path d="M ${PX + 90} ${Y - 30} L ${ZX - ZR + 30} ${ZY - 80}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 10"/><circle cx="${PX + 80}" cy="${Y - 30}" r="46" fill="none" stroke="${C.blueUi}" stroke-width="8"/>`;
        z += `<clipPath id="fz"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="${PC.white}"/><g clip-path="url(#fz)">`;
        for (let i = 0; i < 46; i++) { const x = ZX - ZR + rnd(i, 31) * ZR * 2, y = ZY - ZR + rnd(i, 32) * ZR * 2, r = 22 + rnd(i, 33) * 40; z += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r * Math.max(back(prog(t, cue(2) + 0.3 + i * 0.03, 0.4)), 0))}" fill="#f3ead2" stroke="${PC.edge}" stroke-width="5"/>`; }
        z += `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>`;
        b += g(z, { o: zO }) + pop(badge('すきまだらけの あわ', { fill: C.blueUi, size: 46 }), t, cue(2) + 1.0, ZX, 760);
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. とびはねるのは、でんぷんの「足」が底をけるから
SCENES.push({
  id: 'leg',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf3e3"/>`;
    const PAN = 760;
    out += `<rect x="0" y="${PAN}" width="1920" height="40" fill="${PC.potDark}"/><rect x="0" y="${PAN + 40}" width="1920" height="300" fill="#39424b"/>` + topBadge();
    // A ぴょんぴょん はねる
    const aO = 1 - prog(t, cue(1) - 0.4, 0.4);
    if (aO > 0) {
      let a = '';
      [[420, 0.5, 300], [900, 1.5, 380], [1380, 2.4, 260], [660, 3.1, 330], [1160, 3.8, 300]].forEach(([x, st, h], i) => {
        const q = t - st;
        if (q < 0) { a += g(kernel(), { x, y: PAN - 26, s: 0.7, r: 84 }); return; }
        const u = clamp(q / 1.0), y = PAN - 60 - Math.sin(u * Math.PI) * h;
        a += g(popped({}), { x: x + u * 70, y, s: 0.7 * Math.max(back(clamp(q / 0.2)), 0.3), r: u * 300 });
        if (q < 0.6) a += ponText(x + 20, PAN - 200, q / 0.6, 60);
      });
      a += pop(badge('ぴょん！', { fill: '#e8541e', size: 52, pad: 40 }), t, cue(0) + 1.2, 960, 200);
      out += g(a, { o: aO });
    }
    // B ゆっくり見る
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      const tL = cue(1) + (cueE(1) - cue(1)) * 0.5, tPush = cue(2) + 0.6, tJump = cue(2) + (cueE(2) - cue(2)) * 0.62;
      const leg = eo(prog(t, tL, 2.0)), ps = eio(prog(t, tPush, tJump - tPush)), air = clamp((t - tJump) / 2.6), flying = t > tJump;
      const BX0 = 820, BY0 = PAN - 172, FX = 570, FY = PAN - 36;
      // 体の場所：足でおして少しもち上がり、そのあと とび上がる
      let bx = BX0, by = BY0 - ps * 70, rot = -6 * ps;
      if (flying) { bx = BX0 + air * 260; by = BY0 - 70 - Math.sin(air * Math.PI) * 250 + air * 58; rot = -6 + air * 186; }
      let b = '';
      const legLen = flying ? 1 - clamp(air * 3) : 1;
      if (leg > 0 && legLen > 0) {
        const fx = flying ? lerp(FX, bx - 90, clamp(air * 3)) : lerp(bx - 90, FX, leg), fy = flying ? lerp(FY, by + 60, clamp(air * 3)) : lerp(by + 50, FY, leg);
        const sq = flying ? 0 : Math.sin(prog(t, tPush, (tJump - tPush) * 0.5) * Math.PI) * 14;
        b += `<path d="M ${F1(bx - 80)} ${F1(by + 50)} Q ${F1((bx + fx) / 2 - 30 - sq)} ${F1((by + fy) / 2 + 30)} ${F1(fx)} ${F1(fy)}" fill="none" stroke="${PC.edge}" stroke-width="88" stroke-linecap="round"/><path d="M ${F1(bx - 80)} ${F1(by + 50)} Q ${F1((bx + fx) / 2 - 30 - sq)} ${F1((by + fy) / 2 + 30)} ${F1(fx)} ${F1(fy)}" fill="none" stroke="${PC.white}" stroke-width="80" stroke-linecap="round"/>`;
      }
      b += g(popped({}), { x: bx, y: by, s: 1.6, r: rot });
      out += g(b, { o: bO });
      out += pop(badge('1びょうに 2900コマの カメラ', { fill: C.ink, size: 38 }), t, cue(1) + 0.4, 1500, 150, { end: cue(4) - 0.3 });
      out += pop(`<path d="M 60 -40 L 0 0" stroke="#e8541e" stroke-width="7" stroke-linecap="round"/>` + g(badge('あし', { fill: '#e8541e', size: 50, pad: 38 }), { x: 120, y: -70 }), t, tL + 1.6, FX - 250, FY - 150, { end: tJump + 0.3 });
      if (!flying) {
        const dn = win(t, tPush, tJump, 0.3);
        if (dn > 0) out += g(`<path d="M 0 -50 L 0 0 M -20 -22 L 0 0 L 20 -22" fill="none" stroke="#e8412c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` + text(-30, -40, 'そこを おす', { size: 40, w: 900, fill: '#e8412c', anchor: 'end' }), { x: FX - 40, y: FY - 60 + Math.sin(t * 8) * 5, o: dn });
      } else {
        const up = win(t, tJump, Math.min(tJump + 2.4, cue(4) - 0.2), 0.3);
        if (up > 0) out += g(`<path d="M 0 50 L 0 0 M -20 22 L 0 0 L 20 22" fill="none" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` + text(34, 26, 'ばねの ように はねる', { size: 40, w: 900, fill: C.blueUi, anchor: 'start' }), { x: 1400, y: 330, o: up });
      }
      // ロケットではない
      const rO = prog(t, cue(4) - 0.1, 0.5);
      if (rO > 0) {
        let c = card(520, 430);
        c += g(popped({}), { x: 0, y: -70, s: 0.6 });
        for (let i = 0; i < 5; i++) { const f = (t * 1.2 + i / 5) % 1; c += `<circle cx="${F1(Math.sin(i * 2.4) * 16 * f)}" cy="${F1(10 + f * 90)}" r="${F1(10 + f * 16)}" fill="#dfe9f0" opacity="${F1(1 - f)}"/>`; }
        c += ctext(0, 160, 'ゆげの ロケット？', { size: 40, w: 900 });
        c += g(cross(0, -20, 1.5), { o: prog(t, cue(4) + 1.6, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(4) + 1.6, 0.3))) });
        out += g(c, { x: 1560, y: 400, o: rO, s: lerp(0.95, 1, eo(rO)) });
      }
      out += kidShow('K', t, 300, 740, { s: 0.6, start: cue(3) - 1.3, n: 0, side: 'right', end: cue(4) + 0.4 });
    }
    return out;
  },
});

// 7. ポンッという音
SCENES.push({
  id: 'sound',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 1160, y: 330 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.5, cue(1) - 0.1, 0.3) });
    if (t < cue(1)) { const q = (t - cue(0) - 0.4) % 1.6; out += g(popped({}), { x: 800, y: 400, s: 1.2, o: win(t, 0.3, cue(1) - 0.1, 0.3) }) + (q > 0 && q < 0.9 ? g(ponText(800, 190, q / 0.9, 100), { o: win(t, 0.3, cue(1) - 0.1, 0.3) }) : ''); }
    // 時間の線
    const lO = prog(t, cue(1) - 0.2, 0.5);
    if (lO > 0) {
      const X0 = 260, X1 = 1660, Y = 660, XA = 620, XB = 1200;
      const tA = cue(1) + 1.2, tB = cue(1) + (cueE(1) - cue(1)) * 0.72, ph = t < tA ? lerp(X0, XA, prog(t, cue(1), 1.2)) : t < tB ? lerp(XA, XB, (t - tA) / (tB - tA)) : lerp(XB, X1 - 40, eo(prog(t, tB, 3)));
      let l = `<path d="M ${X0} ${Y} L ${X1} ${Y} M ${X1 - 26} ${Y - 22} L ${X1} ${Y} L ${X1 - 26} ${Y + 22}" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` + text(X1 - 10, Y + 56, 'じかん', { size: 36, w: 900, anchor: 'end', fill: C.muted });
      l += `<path d="M ${X0} ${Y} L ${F1(ph)} ${Y}" stroke="#e8541e" stroke-width="10" stroke-linecap="round"/><circle cx="${F1(ph)}" cy="${Y}" r="18" fill="#e8541e"/>`;
      const hitA = prog(t, tA, 0.3), hitB = prog(t, tB, 0.3);
      l += `<circle cx="${XA}" cy="${Y}" r="14" fill="${C.ink}"/><circle cx="${XB}" cy="${Y}" r="14" fill="${C.ink}"/>`;
      l += g(kernelCut(t, { heat: 1, crack: hitA }), { x: XA, y: 400, s: 2.2 }) + g(ctext(0, 0, 'かわが やぶれる', { size: 44, w: 900 }), { x: XA, y: Y + 70, o: hitA });
      if (hitB > 0) {
        let s = g(popped({}), { x: XB, y: 420, s: 1.25 * Math.max(back(hitB), 0.01) });
        for (let i = 0; i < 6; i++) { const f = ((t - tB) * 0.6 + i / 6) % 1, an = -Math.PI / 2 + (i - 2.5) * 0.5; s += `<circle cx="${F1(XB + Math.cos(an) * (130 + f * 130))}" cy="${F1(420 + Math.sin(an) * (130 + f * 130))}" r="${F1(12 + f * 20)}" fill="#e3ebf1" opacity="${F1(hitB * (1 - f))}"/>`; }
        l += s + g(ctext(0, 0, 'すこし あとに', { size: 44, w: 900, fill: '#e8541e' }), { x: XB, y: Y + 70, o: hitB });
        const q = t - tB; if (q < 1.0) l += ponText(XB + 300, 360, q / 1.0, 100); else l += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="#e8541e" stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round">ポンッ</text>`, { x: XB + 300, y: 330, r: -8, s: 1.1 });
      }
      out += g(l, { o: lO });
      const c = 'ゆげが そとへ ぬける おと…かも（まだ かんがえ）';
      out += pop(badge(c, { fill: C.blueUi, size: fit(c, 1100, 46) }), t, cue(2) + 0.6, 960, 160);
    }
    return out;
  },
});

// 8. はじけないつぶ：皮のきずから湯気がもれる
SCENES.push({
  id: 'crack',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fdf3e3"/>` + topBadge();
    const LX = 520, RX = 1400, KY = 430, KS = 3.3;
    out += `<rect x="120" y="700" width="1680" height="26" rx="10" fill="${PC.potDark}"/>` + flames(LX - 200, LX + 200, 790, t, 4, 0.7) + flames(RX - 200, RX + 200, 790, t, 4, 0.7);
    const tPop = cue(1) + (cueE(1) - cue(1)) * 0.8, hk = prog(t, 0.3, Math.max(3, tPop - 0.3)), heat = eo(clamp(hk * 1.5)), pp = prog(t, tPop, 0.4);
    // 左：きずなし → はじける
    if (pp < 1) out += g(kernelCut(t, { heat, push: hk * 0.9, crack: pp }), { x: LX + Math.sin(t * 40) * hk * 3, y: KY, s: KS, o: 1 - pp });
    if (pp > 0) out += g(popped({}), { x: LX, y: KY - 20, s: lerp(0.6, 2.0, eo(prog(t, tPop, 0.6))), o: pp }) + (t - tPop < 0.9 ? ponText(LX + 230, 240, (t - tPop) / 0.9, 90) : '');
    // 右：きずあり → 湯気がもれて、はじけない
    out += g(kernelCut(t, { heat: heat * 0.8, scar: true, leak: prog(t, cue(1) + 0.4, 1), push: 0.18 * hk }), { x: RX, y: KY, s: KS });
    out += pop(badge('きずの ない つぶ', { fill: C.accent, size: 42 }), t, 0.5, LX + 60, 152, { end: tPop });
    out += pop(badge('はじけた！', { fill: '#e8541e', size: 46 }), t, tPop + 0.95, LX + 60, 152);
    out += pop(badge('かわに きずが ある つぶ', { fill: PC.skinDark, size: 42 }), t, cue(0) + 1.2, RX - 130, 152);
    out += pop(badge('ゆげが もれる', { fill: C.red, size: 38 }), t, cue(1) + 1.6, RX + 290, KY - 40);
    out += pop(`<path d="M 180 -26 L 226 0 L 180 26 Z" fill="${C.ink}"/>` + card(380, 170, { fill: C.ink }) + ctext(0, -30, 'おす ちからが', { size: 42, w: 900, fill: '#fff' }) + ctext(0, 32, 'たかまらない', { size: 42, w: 900, fill: '#fff' }), t, cue(1) + 4.6, 960, 460);
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -540, L1 = 'なかの みずが ゆげに なって、なかから おす', sz = fit(L1, 1000, 56, 900);
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['みずが ゆげに なる', '#2f6fb5'], ['かわを なかから おす', PC.skinDark], ['かわが やぶれて ふくらむ', '#e8541e']], t, 960, 540, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      a += pop(g(kernelCut(t, { heat: 0.7, push: 0.8 }), { x: -200, s: 1.5 }) + `<path d="M -60 0 L 50 0 M 24 -24 L 50 0 L 24 24" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + g(popped({}), { x: 200, s: 0.95 }), t, 2.0, 960, 720);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'おとなが つくる とき、はなれた ところから みる', C.ink],
        [dot(C.accent), 'はじける まえの つぶと、あとの しろい ところを くらべる', C.ink],
        [dot(C.ochre), 'はじけなかった つぶの かわに、きずは ある？', C.ink],
        [warnIcon, 'なべ・あぶら・ゆげは あつい。つくるのは おとな', C.red],
        [warnIcon, 'ふたを とる ときも、かおを ちかづけない', C.red],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 44, 900)));
      items.forEach(([icn, s, col], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 110, 330 + i * 104); });
      const PX = 1560, PY = 500, W = 560, H = 520;
      const p1 = win(t, cue(1) + 0.3, cue(3) + 0.1, 0.3);
      if (p1 > 0) b += g(card(W, H, { fill: '#fdf3e3' }) + g(kernel(), { x: -130, y: 10, s: 1.3 }) + g(popped({}), { x: 110, y: 0, s: 1.15 }) + ctext(-130, 180, 'まえ', { size: 44, w: 900 }) + ctext(110, 180, 'あと', { size: 44, w: 900 }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p2 > 0) b += g(card(W, H, { fill: '#fdf3e3' }) + g(kernel({ scar: true }), { x: -20, y: 10, s: 2.6 }) + `<circle cx="42" cy="-52" r="${F1(66 + Math.sin(t * 4) * 5)}" fill="none" stroke="${C.red}" stroke-width="9"/>` + ctext(0, 222, 'きずは あるかな？', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 });
      const p3 = prog(t, cue(4) + 0.1, 0.3);
      if (p3 > 0) {
        let s = card(W, H, { fill: '#fdf3e3' });
        s += `<rect x="-250" y="150" width="270" height="20" rx="8" fill="#58616b"/><rect x="-220" y="40" width="210" height="100" rx="14" fill="#9aa7b4" stroke="${PC.pot}" stroke-width="6"/><path d="M -230 40 Q -115 -20 0 40 Z" fill="#dfeef7" stroke="${PC.pot}" stroke-width="6" stroke-linejoin="round"/>` + flames(-190, -40, 172, t, 3, 0.36);
        for (let i = 0; i < 3; i++) { const f = (t * 0.6 + i / 3) % 1; s += `<circle cx="${F1(-115 + Math.sin(t * 2 + i * 2) * 14)}" cy="${F1(-30 - f * 90)}" r="${F1(12 + f * 16)}" fill="#fff" opacity="${F1((1 - f) * 0.9)}"/>`; }
        s += `<g transform="translate(170 235) scale(0.42)">${sister(t, { pose: 'stand', eyes: 'open', mouth: 'smile', look: [-8, -2] })}</g>`;
        s += `<path d="M 40 80 L 100 80 M 58 62 L 40 80 L 58 98 M 82 62 L 100 80 L 82 98" fill="none" stroke="${C.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
        s += ctext(0, -200, 'はなれて みる', { size: 44, w: 900, fill: C.red });
        b += g(s, { x: PX, y: PY, o: p3 });
      }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「とうもろこし」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
