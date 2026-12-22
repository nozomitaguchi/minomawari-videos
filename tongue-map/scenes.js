// みのまわり図鑑 動画「舌の先はあまくて、奥はにがい…ってほんと？」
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
const TOPIC = 'したの ちず';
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
// ---------- この動画の道具 ----------
const TG = { fill: '#f4a3ad', line: '#d9707f', sweet: '#f2a23c', salty: '#4f9fd6', sour: '#a9c22a', bitter: '#7a68c8', gray: '#9aa0a8', ok: '#3aa856' };
const TASTES = [['あまい', TG.sweet], ['しょっぱい', TG.salty], ['すっぱい', TG.sour], ['にがい', TG.bitter]];
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const zzz = (x, y, t, o = 1, col = '#9db4d6', s = 1) => o <= 0.01 ? '' : [0, 1, 2].map(i => { const u = (t * 0.4 + i / 3) % 1; return `<text x="${(x + u * 60 * s + Math.sin(u * 6 + i) * 8).toFixed(1)}" y="${(y - u * 90 * s).toFixed(1)}" font-size="${((30 + u * 34) * s).toFixed(1)}" font-weight="900" fill="${col}" opacity="${(o * Math.sin(Math.PI * u)).toFixed(2)}">Z</text>`; }).join('');
const okMark = (r = 40) => `<circle r="${r}" fill="${TG.ok}" stroke="#fff" stroke-width="${r * 0.14}"/><path d="M ${-r * 0.42} ${r * 0.02} l ${r * 0.3} ${r * 0.32} l ${r * 0.56} ${-r * 0.62}" fill="none" stroke="#fff" stroke-width="${r * 0.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ngMark = (r = 40) => `<circle r="${r}" fill="${C.red}" stroke="#fff" stroke-width="${r * 0.14}"/><path d="M ${-r * 0.36} ${-r * 0.36} L ${r * 0.36} ${r * 0.36} M ${r * 0.36} ${-r * 0.36} L ${-r * 0.36} ${r * 0.36}" stroke="#fff" stroke-width="${r * 0.2}" stroke-linecap="round"/>`;
// 4つの味の色の丸（2×2）
const dots4 = (r = 17) => TASTES.map(([, col], i) => `<circle cx="${(i % 2 ? 1 : -1) * r * 1.15}" cy="${(i < 2 ? -1 : 1) * r * 1.15}" r="${r}" fill="${col}" stroke="#fff" stroke-width="5"/>`).join('');
// 上から見た舌（奥が上、先が下。中心 0,0、幅430×高さ532）。zones: { tip, side, back } それぞれ [色, 濃さ]
const TPATH = 'M -190 -260 H 190 Q 215 -260 215 -230 V 20 Q 215 250 0 272 Q -215 250 -215 20 V -230 Q -215 -260 -190 -260 Z';
const TZONE = {
  tip: 'M -230 150 Q 0 70 230 150 V 300 H -230 Z',
  back: 'M -230 -280 H 230 V -150 Q 0 -110 -230 -150 Z',
  side: 'M -230 -130 Q -120 -110 -118 0 Q -120 90 -230 128 Z M 230 -130 Q 120 -110 118 0 Q 120 90 230 128 Z',
};
function tongue(id, { zones = {}, fill = TG.fill, inner = '' } = {}) {
  let o = `<clipPath id="${id}"><path d="${TPATH}"/></clipPath><path d="${TPATH}" fill="${fill}" filter="url(#shadow)"/><g clip-path="url(#${id})">`;
  o += `<ellipse cx="-80" cy="-110" rx="80" ry="150" fill="#fff" opacity="0.13"/>`;
  for (const k of ['back', 'side', 'tip']) if (zones[k] && zones[k][1] > 0.01) o += `<path d="${TZONE[k]}" fill="${zones[k][0]}" opacity="${clamp(zones[k][1])}"/>`;
  o += inner + `</g><path d="M 0 -236 V 150" fill="none" stroke="${TG.line}" stroke-width="7" stroke-linecap="round" opacity="0.6"/><path d="${TPATH}" fill="none" stroke="${TG.line}" stroke-width="8"/>`;
  return o;
}
// むかしの「舌の地図」の色分け（先＝あまい、横＝すっぱい、奥＝にがい）
const mapZones = (k1 = 1, k2 = 1, k3 = 1) => ({ tip: [TG.sweet, k1 * 0.92], side: [TG.sour, k2 * 0.92], back: [TG.bitter, k3 * 0.92] });
// 点 (x1, y) から右へ線をのばして、その先にラベルを出す
function leadLabel(t, st, x1, y, x2, str, col, { size = 46, end = 1e9 } = {}) {
  const w = tw(str, size, 700, 0.04) + 68, k = prog(t, st, 0.3), o = Math.min(k, 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0) return '';
  return g(`<line x1="${x1}" y1="${y}" x2="${lerp(x1, x2, eo(k))}" y2="${y}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><circle cx="${x1}" cy="${y}" r="13" fill="${col}" stroke="#fff" stroke-width="5"/>`, { o }) + pop(badge(str, { fill: col, size }), t, st + 0.2, x2 + w / 2, y, { end });
}
// 舌の地図のラベル3つ（舌の中心 X,Y、大きさ S）。st = [先, 横, 奥] の出る秒
function mapLabels(t, X, Y, S, st, x2, end = 1e9) {
  return leadLabel(t, st[2], X + 150 * S, Y - 205 * S, x2, 'おく：にがい', TG.bitter, { end }) +
    leadLabel(t, st[1], X + 172 * S, Y, x2, 'よこ：すっぱい', TG.sour, { end }) +
    leadLabel(t, st[0], X + 110 * S, Y + 205 * S, x2, 'さき：あまい', TG.sweet, { end });
}
// めんぼう（先が 0,0。持つほうは右）
const swab = () => `<line x1="0" y1="0" x2="250" y2="0" stroke="#d9d2c0" stroke-width="12" stroke-linecap="round"/><ellipse cx="250" cy="0" rx="24" ry="16" fill="#fff" stroke="${C.ink}" stroke-width="4"/><ellipse cx="0" cy="0" rx="26" ry="17" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`;
// 大きくあけた口（中心 0,0）
function mouthOpen(id) {
  let o = `<ellipse rx="270" ry="215" fill="#d9776a"/><clipPath id="${id}"><ellipse rx="225" ry="172"/></clipPath><g clip-path="url(#${id})"><rect x="-240" y="-190" width="480" height="380" fill="#7a2c33"/>`;
  o += `<path d="M -230 -40 Q 0 -260 230 -40 Q 0 -70 -230 -40 Z" fill="#e9a0a0"/>`;
  o += `<ellipse cx="0" cy="-6" rx="78" ry="54" fill="#45141a"/><path d="M -15 -66 Q 0 -8 15 -66 Z" fill="#e58a8a"/>`;
  for (let i = -3; i <= 3; i++) { const x = i * 56, y = -172 * Math.sqrt(1 - Math.pow(x / 232, 2)) - 4; o += `<rect x="${x - 24}" y="${y}" width="48" height="46" rx="12" fill="#fff"/>`; }
  o += `<ellipse cx="0" cy="130" rx="180" ry="96" fill="${TG.fill}" stroke="${TG.line}" stroke-width="6"/><path d="M 0 60 V 170" stroke="${TG.line}" stroke-width="6" stroke-linecap="round" opacity="0.6"/></g>`;
  return o;
}

// 1. つかみ：味は舌で感じる。「舌の地図」って、ほんと？
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = paperBg();
    const X = 500, Y = 440, L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1);
    const st = [cue(1) + L1 * 0.06, cue(1) + L1 * 0.3, cue(1) + L1 * 0.5];
    out += pop(tongue('th', { zones: mapZones(prog(t, st[0], 0.5), prog(t, st[1], 0.5), prog(t, st[2], 0.5)) }), t, 0.2, X, Y, { d: 0.5 });
    // 4つの味
    const cO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (cO > 0) {
      let c = '';
      TASTES.forEach(([s, col], i) => { c += pop(badge(s, { fill: col, size: 64, pad: 46 }), t, cue(0) + 0.1 + L0 * i * 0.15, 1130 + (i % 2) * 400, 330 + Math.floor(i / 2) * 170); });
      c += pop(text(0, 0, 'あじは したで かんじる', { size: 60, w: 900 }), t, cue(0) + L0 * 0.68, 1330, 690);
      out += g(c, { o: cO });
    }
    // 舌の地図
    out += mapLabels(t, X, Y, 1, st.map(s => s + 0.3), 860);
    out += pop(text(0, 0, '「したの ちず」', { size: 66, w: 900 }), t, cue(1) + L1 * 0.72, 1330, 110);
    out += pop(text(0, 0, '？', { size: 280, w: 900, fill: TG.bitter }), t, cue(3) + 0.3, 1600, 400);
    out += kidShow('B', t, 1740, 1040, { s: 0.5, start: cue(2) - 0.5, n: 0, side: 'left' });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      const T = (y, inner, st2) => g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st2, 0.4), s: lerp(0.94, 1, eo(prog(t, st2, 0.6))) });
      out += T(400, `したの さきは <tspan fill="${TG.sweet}">あまくて</tspan>、`, t0 + 0.6);
      out += T(560, `おくは <tspan fill="${TG.bitter}">にがい</tspan>…って ほんと？`, t0 + 1.1);
      out += pop(tongue('tt', { zones: mapZones() }), t, t0 + 1.8, 960, 790, { s: 0.3 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'あまい あじは、したの どこで わかる？', { size: 64, w: 900 }), t, 0.3, 820, 215);
    const opts = [['①', 'したの さきだけ'], ['②', 'したの おくだけ'], ['③', 'したの どこでも']];
    const Z = [{ zones: { tip: [TG.sweet, 0.95] } }, { zones: { back: [TG.sweet, 0.95] } }, { fill: TG.sweet }];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }) + g(tongue('tg' + i, Z[i]), { x: 490, s: 0.2 }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.8)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1710, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 有名な「舌の地図」。でも、まちがい
SCENES.push({
  id: 'map',
  draw(t) {
    let out = paperBg() + topBadge();
    const X = 470, Y = 450, S = 0.92, L0 = cueE(0) - cue(0);
    const zs = [cue(0) + L0 * 0.1, cue(0) + L0 * 0.2, cue(0) + L0 * 0.3];
    out += pop(tongue('tm', { zones: mapZones(prog(t, zs[0], 0.4), prog(t, zs[1], 0.4), prog(t, zs[2], 0.4)) }), t, 0.2, X, Y, { d: 0.5, s: S });
    out += mapLabels(t, X, Y, S, [cue(0) + L0 * 0.48, cue(0) + L0 * 0.86, cue(0) + L0 * 0.68], 860);
    // 教科書
    const bk = `<path d="M -230 -150 Q -120 -180 0 -150 Q 120 -180 230 -150 V 170 Q 120 140 0 170 Q -120 140 -230 170 Z" fill="#fff" stroke="${C.ochre}" stroke-width="10" stroke-linejoin="round"/><path d="M 0 -150 V 170" stroke="${C.ochre}" stroke-width="8"/>` +
      g(tongue('tb', { zones: mapZones() }), { x: -115, y: 6, s: 0.36 }) + [-90, -50, -10, 30, 70, 110].map((y, i) => `<line x1="40" y1="${y}" x2="${i % 3 === 2 ? 150 : 195}" y2="${y + 4}" stroke="${C.line}" stroke-width="9" stroke-linecap="round"/>`).join('');
    out += pop(bk, t, cue(1) + 0.2, 1580, 470);
    out += pop(text(0, 0, 'きょうかしょ などに', { size: 42, w: 900 }), t, cue(1) + 0.9, 1580, 706, { end: cue(3) - 0.5 });
    out += pop(text(0, 0, 'ながい あいだ のって きた', { size: 42, w: 900 }), t, cue(1) + 1.6, 1580, 766, { end: cue(3) - 0.5 });
    // まちがい
    const xk = prog(t, cue(2) + 0.9, 0.35);
    if (xk > 0) {
      out += g(cross(0, 0, 2.3), { x: X, y: Y, o: xk * 0.92, s: lerp(1.3, 1, eo(xk)) });
      out += g(cross(0, 0, 1.0), { x: 1465, y: 476, o: xk * 0.92, s: lerp(1.3, 1, eo(xk)) });
      out += pop(badge('まちがい！', { fill: C.red, size: 64, pad: 46 }), t, cue(2) + 1.2, X, 778);
    }
    out += kidShow('K', t, 1720, 1050, { s: 0.5, start: cue(3) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 4. もとは1901年の論文。1942年の本で描き直され、読みちがえられた
SCENES.push({
  id: 'paper',
  draw(t) {
    let out = paperBg() + topBadge();
    const CX = [330, 960, 1590], CY = 450, L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2), L3 = cueE(3) - cue(3);
    const axes = tick => `<path d="M -180 -70 V 170 H 190" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + (tick ? [-30, 20, 70, 120].map(y => `<line x1="-196" y1="${y}" x2="-180" y2="${y}" stroke="${C.ink}" stroke-width="5"/>`).join('') : '');
    const head = (yr, sub) => g(badge(yr, { fill: C.ochre, size: 46, pad: 36 }), { y: -196 }) + text(0, -122, sub, { size: 42, w: 900 });
    // 1901年：ドイツの論文
    const gk = eo(prog(t, cue(1) + L1 * 0.55, 1.2));
    let c1 = card(540, 500) + head('1901ねん', 'ドイツの ろんぶん');
    c1 += g(axes(true) + [['さき', 150], ['よこ', 166], ['おく', 138]].map(([s, h], i) => `<rect x="${-130 + i * 105}" y="${170 - h * gk}" width="64" height="${Math.max(h * gk, 0.001)}" rx="8" fill="${C.blueUi}"/>` + text(-98 + i * 105, 204, s, { size: 30, w: 900, fill: C.muted })).join(''), { o: prog(t, cue(1) + L1 * 0.4, 0.4) });
    out += pop(c1, t, cue(0) + 0.3, CX[0], CY);
    out += pop(text(0, 0, 'どれくらい うすい あじまで', { size: 38, w: 900 }), t, cue(1) + 0.4, CX[0], CY + 296);
    out += pop(text(0, 0, 'わかるかを しらべた', { size: 38, w: 900 }), t, cue(1) + 0.9, CX[0], CY + 348);
    const arrow = `<path d="M -34 0 H 30 M 6 -26 L 34 0 L 6 26" fill="none" stroke="${C.ochre}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
    // 1942年：アメリカの本
    out += pop(arrow, t, cue(2) + 0.2, 645, CY);
    const ck = prog(t, cue(2) + L2 * 0.55, 1.2);
    let c2 = card(540, 500) + head('1942ねん', 'アメリカの ほん');
    c2 += g(axes(false) + [[TG.sweet, 'M -160 150 C -60 150 -20 40 170 -20'], [TG.sour, 'M -160 60 C -60 -40 60 140 170 90'], [TG.bitter, 'M -160 -30 C -40 -20 40 100 170 140']].map(([col, d]) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - ck}"/>`).join(''), { o: prog(t, cue(2) + L2 * 0.5, 0.3) });
    out += pop(c2, t, cue(2) + 0.5, CX[1], CY);
    out += pop(text(0, 0, 'グラフを かきなおした', { size: 38, w: 900 }), t, cue(2) + L2 * 0.62, CX[1], CY + 296);
    out += pop(text(0, 0, 'めもりが きちんと ついて いなかった', { size: 32, w: 900, fill: C.muted }), t, cue(2) + L2 * 0.85, CX[1], CY + 348);
    // 読みちがい → 地図
    out += pop(arrow, t, cue(3) + 0.2, 1275, CY);
    let c3 = card(540, 500) + g(tongue('tp', { zones: mapZones() }), { y: -34, s: 0.66 }) + text(0, 206, 'ばしょごとに ひとつの あじ？', { size: 34, w: 900 });
    out += pop(c3, t, cue(3) + 0.5, CX[2], CY);
    out += pop(badge('よみちがい', { fill: C.red, size: 52, pad: 40 }), t, cue(3) + L3 * 0.52, CX[2], CY - 250);
    out += pop(text(0, 0, 'ちずが ひろまった', { size: 38, w: 900 }), t, cue(4) + 0.5, CX[2], CY + 296);
    return out;
  },
});

// 5. ほんとうは、どこでも感じる
SCENES.push({
  id: 'every',
  draw(t) {
    let out = paperBg() + topBadge();
    const X = 470, Y = 460, S = 0.92, L0 = cueE(0) - cue(0), L2 = cueE(2) - cue(2);
    // 舌じゅうに広がる 味のつぶ
    let dots = '', n = 0;
    for (let r = 0; r < 6; r++) {
      const xs = r < 5 ? [-140, -47, 47, 140] : [-66, 66];
      xs.forEach((x, c) => {
        const st = cue(2) + 0.2 + rnd(n, 2) * L2 * 0.7, col = TASTES[(r + c) % 4][1];
        dots += pop(`<circle r="24" fill="${col}" stroke="#fff" stroke-width="6"/>`, t, st, x + (rnd(n, 5) - 0.5) * 30, -205 + r * 80 + (rnd(n, 7) - 0.5) * 24, { d: 0.4 });
        n++;
      });
    }
    const bk = prog(t, cue(4) + 0.6, 0.5);
    out += pop(tongue('te', { zones: { back: [TG.bitter, bk * (0.4 + 0.15 * Math.sin(NOW.t * 4))] }, inner: dots }), t, 0.2, X, Y, { d: 0.5, s: S });
    // もとの論文が示していたこと
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      const row = (icon, s) => card(940, 150) + g(icon, { x: -390 }) + text(-320, 2, s, { size: 48, w: 900, anchor: 'start' });
      let a = pop(text(0, 0, 'もとの ろんぶんが しめして いたのは…', { size: 44, w: 900, fill: C.muted }), t, cue(0) + 0.4, 1290, 210);
      a += pop(row(okMark(44), 'かんじやすさに すこしだけ さ'), t, cue(0) + L0 * 0.45, 1290, 370);
      a += pop(row(ngMark(44), 'あじの しゅるいが ちがう'), t, cue(1) + 0.6, 1290, 570);
      out += g(a, { o: aO });
    }
    // 舌じゅうに
    const bO = Math.min(prog(t, cue(2) - 0.1, 0.4), 1 - prog(t, cue(4) - 0.4, 0.4));
    if (bO > 0) {
      let b = pop(text(0, 0, 'したじゅうに ひろがって いる', { size: 58, w: 900 }), t, cue(2) + L2 * 0.45, 1290, 190);
      TASTES.forEach(([s, col], i) => { b += pop(badge(s, { fill: col, size: 50, pad: 40 }), t, cue(2) + 0.3 + i * 0.35, 1090 + (i % 2) * 400, 350 + Math.floor(i / 2) * 140); });
      out += g(b, { o: bO });
    }
    out += kidShow('S', t, 1770, 1040, { s: 0.44, start: cue(3) - 0.5, n: 0, side: 'left', end: cue(4) + 0.3 });
    // 少しの差はある
    const cO = prog(t, cue(4) - 0.1, 0.4);
    if (cO > 0) {
      out += leadLabel(t, cue(4) + 0.8, X + 150 * S, Y - 205 * S, 860, 'おくは にがい あじに すこし びんかん', TG.bitter, { size: 44 });
      out += pop(text(0, 0, 'すこしの さは ある', { size: 60, w: 900 }), t, cue(4) + (cueE(4) - cue(4)) * 0.6, 1290, 500);
    }
    return out;
  },
});

// 6. 1974年に確かめられた
SCENES.push({
  id: 'check',
  draw(t) {
    let out = paperBg() + topBadge();
    const X = 470, Y = 510, S = 0.84, L1 = cueE(1) - cue(1);
    out += pop(badge('1974ねん もう いちど しらべた', { fill: C.ochre, size: 48, pad: 40 }), t, cue(0) + 0.3, 960, 170);
    out += pop(tongue('tc'), t, 0.2, X, Y, { d: 0.5, s: S });
    [[0, 200], [-150, 10], [150, 10], [0, -195]].forEach(([px, py], i) => {
      const st = cue(1) + 0.2 + i * L1 * 0.14;
      out += pop(dots4(), t, st, X + px * S, Y + py * S, { d: 0.4 });
      out += pop(okMark(26), t, st + 0.4, X + px * S + 50, Y + py * S - 46, { d: 0.4 });
    });
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(text(0, 0, 'どの あじも、どこでも かんじる', { size: 58, w: 900 }), t, cue(1) + L1 * 0.5, 1290, 420);
      a += chipsRow(TASTES, t, 1290, 560, { size: 40, gap: 30, start: cue(1) + L1 * 0.55, step: 0.25 });
      out += g(a, { o: aO });
    }
    // 上あごのやわらかいところ・のどの入り口
    const bO = prog(t, cue(2) - 0.1, 0.4);
    if (bO > 0) {
      const MX = 1150, MY = 550, L2 = cueE(2) - cue(2);
      let b = pop(mouthOpen('mo'), t, cue(2), MX, MY, { d: 0.5 });
      const s1 = cue(2) + 0.7, k1 = prog(t, s1, 0.3), s2 = cue(2) + L2 * 0.45;
      b += g(`<line x1="${MX}" y1="${MY - 74}" x2="${MX}" y2="${lerp(MY - 74, 300, eo(k1))}" stroke="${TG.ok}" stroke-width="7" stroke-linecap="round"/>`, { o: k1 });
      b += pop(okMark(26), t, s1, MX, MY - 74, { d: 0.4 }) + pop(badge('うわあごの やわらかい ところ', { fill: TG.ok, size: 42 }), t, s1 + 0.2, MX, 266);
      b += leadLabel(t, s2, MX, MY - 6, 1450, 'のどの いりぐち', TG.ok, { size: 42 }) + pop(okMark(26), t, s2, MX, MY - 6, { d: 0.4 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. 1993年：舌の先の神経を止めても、あまい味がわかった
SCENES.push({
  id: 'nerve',
  draw(t) {
    let out = paperBg() + topBadge();
    const X = 540, Y = 500, S = 0.9, L1 = cueE(1) - cue(1);
    out += pop(badge('1993ねんの じっけん', { fill: C.ochre, size: 48, pad: 40 }), t, cue(0) + 0.3, 960, 170);
    const sl = cue(1) + L1 * 0.08, dr = cue(1) + L1 * 0.58, hit = dr + 0.6;
    // あまい味の波
    let rip = '';
    if (t > hit) for (let i = 0; i < 3; i++) { const u = ((NOW.t * 0.5 + i / 3) % 1), big = 1 + prog(t, cue(2) + 0.4, 0.6) * 0.5; rip += `<circle cx="0" cy="-70" r="${(30 + u * 190) * big}" fill="none" stroke="${TG.sweet}" stroke-width="${16 * big}" opacity="${(1 - u) * 0.7 * prog(t, hit, 0.3)}"/>`; }
    out += pop(tongue('tn', { zones: { tip: [TG.gray, prog(t, sl, 0.5) * 0.9] }, inner: rip }), t, 0.2, X, Y, { d: 0.5, s: S });
    out += zzz(X + 30, Y + 190 * S, NOW.t, prog(t, sl + 0.4, 0.3), '#6f7780', 0.8);
    out += leadLabel(t, sl + 0.5, X + 120 * S, Y + 222 * S, 860, 'さきの しんけいを ますいで とめる', TG.gray, { size: 44 });
    // さとう水のしずく
    const dk = prog(t, dr, 0.6);
    if (dk > 0 && t < hit + 0.15) out += g(`<path d="M 0 -34 C 26 2 30 16 0 30 C -30 16 -26 2 0 -34 Z" fill="#fff" stroke="${TG.sweet}" stroke-width="7" stroke-linejoin="round"/>`, { x: X, y: lerp(Y - 330, Y - 70 * S, dk * dk), o: 1 - prog(t, hit, 0.15) });
    out += pop(text(0, 0, 'さとうみず', { size: 40, w: 900, fill: C.muted }), t, dr - 0.2, X - 190, 222, { end: hit + 0.6 });
    const big = lerp(1, 1.25, eo(prog(t, cue(2) + 0.4, 0.5)));
    out += pop(text(0, 0, 'あまい！', { size: 110, w: 900, fill: TG.sweet }), t, hit + 0.2, 1330, 380, { s: big });
    const sO = prog(t, cue(2) + 0.5, 0.4);
    out += sparkle(1080, 300, 28, sO * (0.6 + 0.4 * Math.sin(NOW.t * 6))) + sparkle(1590, 310, 24, sO * (0.6 + 0.4 * Math.sin(NOW.t * 5 + 1))) + sparkle(1560, 450, 16, sO);
    out += pop(text(0, 0, 'かえって つよく かんじた', { size: 56, w: 900 }), t, cue(2) + 0.7, 1330, 540);
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'したの どこでも', { size: 60, w: 900, anchor: 'start' }) + g(tongue('ta', { fill: TG.sweet }), { x: 500, s: 0.25 }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ちずは よみちがい', C.redUi], ['どの あじも どこでも', TG.bitter], ['さは すこしだけ', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const cup = `<path d="M -34 -40 H 34 L 26 44 H -26 Z" fill="#eaf4fb" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M -30 -8 H 30 L 25 40 H -25 Z" fill="#bfe0f2"/><g transform="translate(6 -4) rotate(-62) scale(0.36)">${swab()}</g>`;
      const q = `<circle r="44" fill="${TG.sweet}"/>` + text(0, 4, '？', { size: 56, w: 900, fill: '#fff' });
      const items = [
        [cup, 'めんぼうに さとうみずを すこし つける', C.ink],
        [g(tongue('ti'), { s: 0.2 }), 'したの さき・よこ・おくに そっと つける', C.ink],
        [q, 'どこでも あまいかな？', C.ink],
        [warnIcon(0.9), 'めんぼうは くちの おくまで いれない', C.red],
        [warnIcon(0.9), 'かならず おとなと いっしょに', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(90, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 320 + i * 110);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1640, 290, { s: 0.7 });
      // ためしているところ：綿棒が 先 → 横 → 奥のほう へ
      const TX = 1500, TY = 580, TS = 0.6, L2 = cueE(2) - cue(2);
      const P = [[0, 205], [165, 0], [0, -150]].map(([x, y]) => [TX + x * TS, TY + y * TS]);
      const ts = [cue(2) + L2 * 0.1, cue(2) + L2 * 0.42, cue(2) + L2 * 0.68];
      b += pop(tongue('tl'), t, cue(2) - 0.4, TX, TY, { s: TS });
      P.forEach(([x, y], i) => { b += pop(`<circle r="20" fill="${TG.sweet}" stroke="#fff" stroke-width="6"/>`, t, ts[i] + 0.5, x, y, { d: 0.35 }); });
      if (t > ts[0] - 0.6) {
        const k1 = eio(prog(t, ts[1] - 0.5, 0.9)), k2 = eio(prog(t, ts[2] - 0.5, 0.9)), k0 = eo(prog(t, ts[0] - 0.6, 0.9));
        let x = lerp(lerp(P[0][0], P[1][0], k1), P[2][0], k2), y = lerp(lerp(P[0][1], P[1][1], k1), P[2][1], k2);
        x += (1 - k0) * 160; y += (1 - k0) * 90;
        b += g(swab(), { x, y, r: 28, o: prog(t, ts[0] - 0.6, 0.3) });
      }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「したの ちず」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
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
