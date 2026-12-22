// みのまわり図鑑 動画「カンガルーの赤ちゃんは、どうやってふくろに入るの？」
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
const TOPIC = 'カンガルー';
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

// ---------- カンガルー の道具 ----------
const KG = {
  fur: '#c98656', furDk: '#9c6238', belly: '#f0d9b5', pouch: '#e6c596', ink: '#5a3a22', pink: '#f6b3aa', pinkDk: '#d9776e',
  sky: '#cfeaf5', ground: '#ecc07f', groundDk: '#d9a25c', bush: '#8aa55a', hi: '#e8412c', in: '#f9dccf', inDk: '#e2a48f',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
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
const ramp = (t, segs) => { let v = segs[0][2]; for (const [a, b, v0, v1] of segs) if (t >= a) v = lerp(v0, v1, eio(prog(t, a, b - a))); return v; };
const outback = (sun = true) => `<rect width="1920" height="1080" fill="${KG.sky}"/>` + (sun ? `<circle cx="1650" cy="210" r="90" fill="#fff3b8"/>` : '') +
  `<path d="M 0 700 Q 400 640 800 690 Q 1300 740 1920 660 L 1920 1080 L 0 1080 Z" fill="${KG.groundDk}" opacity="0.55"/><rect y="760" width="1920" height="320" fill="${KG.ground}"/>` +
  [[140, 770, 1.1], [1820, 780, 1.3], [1240, 764, 0.7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-30" rx="80" ry="44" fill="${KG.bush}"/><ellipse cx="-50" cy="-14" rx="46" ry="28" fill="${KG.bush}"/><ellipse cx="54" cy="-16" rx="50" ry="30" fill="${KG.bush}"/></g>`).join('');

// ---- カンガルー（よこむき・みぎを むく。げんてん＝あしもと） ----
//   peek: ふくろから かおを だす ぐあい 0〜1 ／ bulge: ふくろの ふくらみ ／ legCol: うしろあしの いろ
function roo({ peek = 0, pouch = true, bulge = 0, legCol = null, t = 0 } = {}) {
  const st = `stroke="${KG.furDk}" stroke-width="6" stroke-linejoin="round"`, leg = legCol || KG.fur, legSt = legCol ? `stroke="${mix(legCol, '#000000', 0.25)}" stroke-width="6" stroke-linejoin="round"` : st;
  let s = '';
  s += `<path d="M -70 -240 Q -230 -130 -384 -24 Q -400 -2 -368 0 Q -190 -30 -30 -110 Z" fill="${KG.fur}" ${st}/>`;
  // みみ
  s += `<g transform="translate(44 -548) rotate(-16)"><ellipse cx="0" cy="-40" rx="19" ry="52" fill="${KG.fur}" ${st}/><ellipse cx="0" cy="-36" rx="9" ry="36" fill="${KG.pink}"/></g>`;
  s += `<g transform="translate(84 -556) rotate(8)"><ellipse cx="0" cy="-40" rx="19" ry="52" fill="${KG.fur}" ${st}/><ellipse cx="0" cy="-36" rx="9" ry="36" fill="${KG.pink}"/></g>`;
  // どう
  s += `<path d="M -120 -130 Q -160 -310 -50 -450 Q 20 -520 80 -450 Q 128 -310 96 -160 Q 66 -66 -30 -66 Q -100 -76 -120 -130 Z" fill="${KG.fur}" ${st}/>`;
  s += `<path d="M 70 -430 Q 116 -310 88 -166 Q 62 -86 -4 -80 Q 44 -200 30 -350 Z" fill="${KG.belly}"/>`;
  // あたま
  s += `<path d="M 10 -500 Q 20 -566 86 -560 Q 130 -556 176 -520 Q 204 -500 190 -478 Q 170 -458 120 -462 Q 60 -440 20 -462 Z" fill="${KG.fur}" ${st}/>`;
  const bl = (t % 3.7) > 3.56;
  s += bl ? `<path d="M 100 -516 L 120 -516" stroke="${KG.ink}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="110" cy="-518" r="9" fill="${KG.ink}"/><circle cx="113" cy="-521" r="3" fill="#fff"/>`;
  s += `<ellipse cx="186" cy="-500" rx="11" ry="9" fill="${KG.ink}"/><path d="M 150 -476 Q 166 -470 180 -476" fill="none" stroke="${KG.ink}" stroke-width="4" stroke-linecap="round"/>`;
  // うしろあし
  s += `<ellipse cx="-52" cy="-140" rx="104" ry="80" transform="rotate(-24 -52 -140)" fill="${leg}" ${legSt}/>`;
  s += `<path d="M 6 -110 Q -10 -60 -44 -30 L -70 -30 Q -84 -14 -70 0 L 140 0 Q 160 -4 150 -22 Q 80 -40 10 -36 Q 36 -70 44 -100 Z" fill="${leg}" ${legSt}/>`;
  // あかちゃんの かお
  if (pouch && peek > 0.01) {
    const py = -232 + (1 - peek) * 90;
    s += `<g transform="translate(70 ${F1(py)}) scale(1.45)"><ellipse cx="-12" cy="-34" rx="8" ry="24" transform="rotate(-14 -12 -34)" fill="${KG.fur}" ${st}/><ellipse cx="12" cy="-36" rx="8" ry="24" transform="rotate(10 12 -36)" fill="${KG.fur}" ${st}/>` +
      `<path d="M -30 2 Q -30 -30 4 -30 Q 30 -30 52 -10 Q 62 2 50 12 Q 20 30 -10 28 Q -30 24 -30 2 Z" fill="${mix(KG.fur, '#ffffff', 0.18)}" ${st}/><circle cx="14" cy="-8" r="5" fill="${KG.ink}"/><ellipse cx="51" cy="-2" rx="5" ry="4" fill="${KG.ink}"/></g>`;
  }
  if (pouch) {
    const b = bulge;
    s += `<path d="M 16 -226 Q 60 -204 ${104 + b * 4} -230 Q ${118 + b * 26} -150 ${74 + b * 8} -104 Q 26 -96 16 -226 Z" fill="${KG.pouch}" stroke="${KG.furDk}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M 16 -226 Q 60 -204 ${104 + b * 4} -230" fill="none" stroke="${KG.ink}" stroke-width="7" stroke-linecap="round"/>`;
  }
  // まえあし
  s += `<path d="M 56 -380 Q 112 -350 124 -300" fill="none" stroke="${KG.furDk}" stroke-width="34" stroke-linecap="round"/><path d="M 56 -380 Q 112 -350 124 -300" fill="none" stroke="${KG.fur}" stroke-width="24" stroke-linecap="round"/><circle cx="126" cy="-292" r="15" fill="${KG.ink}"/>`;
  return s;
}
// ---- うまれた ばかりの あかちゃん（あたまが うえ。げんてん＝からだの まんなか。たかさは およそ 210） ----
function neo(ph = 0, { col = KG.pink, dk = KG.pinkDk, hind = 1, eye = true } = {}) {
  const r = Math.sin(ph);
  const arm = (sg, up) => {
    const hx = sg * 72, hy = -52 - up * 42, ex = sg * 60, ey = -4 - up * 10, d = `M ${sg * 26} -10 Q ${ex} ${F1(ey)} ${hx} ${F1(hy)}`;
    let s = `<path d="${d}" fill="none" stroke="${dk}" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round"/>`;
    [-1, 0, 1].forEach(j => { s += `<line x1="${hx + j * 7}" y1="${F1(hy - 10)}" x2="${hx + j * 11}" y2="${F1(hy - 24)}" stroke="${KG.ink}" stroke-width="4" stroke-linecap="round"/>`; });
    return s;
  };
  let s = `<path d="M -8 96 Q 2 132 12 96 Z" fill="${col}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/>`;
  s += [-1, 1].map(sg => `<ellipse cx="${sg * 30}" cy="86" rx="${13 * hind}" ry="${10 * hind}" fill="${col}" stroke="${dk}" stroke-width="5"/>`).join('');
  s += arm(-1, r) + arm(1, -r);
  s += `<path d="M -36 -24 Q -48 60 -14 98 Q 14 112 34 74 Q 48 20 34 -28 Z" fill="${col}" stroke="${dk}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<circle cx="0" cy="-58" r="46" fill="${col}" stroke="${dk}" stroke-width="6"/>`;
  if (eye) s += `<circle cx="-20" cy="-60" r="8" fill="${dk}" opacity="0.5"/><circle cx="20" cy="-60" r="8" fill="${dk}" opacity="0.5"/><ellipse cx="0" cy="-92" rx="9" ry="5" fill="${dk}" opacity="0.7"/>`;
  return s;
}
const NEO_HAND = (ph, sg) => [sg * 72, -52 - sg * -1 * Math.sin(ph) * 42 * (sg < 0 ? 1 : 1)];
// じょうぎ（x0 = 0 の めもり）
function ruler(x0, y, px, n, { h = 120, hi = 0 } = {}) {
  let s = `<rect x="${x0 - 34}" y="${y}" width="${n * px + 68}" height="${h}" rx="10" fill="#ffe7a0" stroke="#c9a23a" stroke-width="5"/>`;
  if (hi > 0) s += `<rect x="${x0}" y="${y}" width="${2 * px}" height="${h}" fill="${KG.hi}" opacity="${0.22 * hi}"/>`;
  for (let i = 0; i <= n * 10; i++) { const L = i % 10 === 0 ? h * 0.42 : i % 5 === 0 ? h * 0.3 : h * 0.18; s += `<line x1="${F1(x0 + i * px / 10)}" y1="${y}" x2="${F1(x0 + i * px / 10)}" y2="${F1(y + L)}" stroke="${C.ink}" stroke-width="${i % 10 === 0 ? 5 : 3}"/>`; }
  for (let i = 0; i <= n; i++) s += ctext(x0 + i * px, y + h * 0.72, String(i), { size: h * 0.36, w: 900 });
  return s;
}
const jellybean = (col = '#e9548a') => `<path d="M -100 -4 Q -104 -72 -36 -66 Q 6 -60 40 -68 Q 104 -74 102 0 Q 100 68 30 64 Q -30 60 -64 56 Q -98 48 -100 -4 Z" fill="${col}" stroke="${mix(col, '#000000', 0.25)}" stroke-width="6"/><path d="M -70 -30 Q -50 -50 -16 -46" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>`;
const fur = (W, H, n = 160, seed = 3) => { let s = ''; for (let i = 0; i < n; i++) { const x = rnd(i, seed) * W, y = rnd(i, seed + 1) * H; s += `<path d="M ${F1(x)} ${F1(y)} q 6 16 0 30" fill="none" stroke="${KG.furDk}" stroke-width="5" stroke-linecap="round" opacity="0.28"/>`; } return s; };

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    const KX = 820, KY = 836, KS = 1.12;
    let out = outback();
    const pk = eo(prog(t, c1 + 0.2, 0.9)) * (1 + 0.06 * Math.sin(t * 2.2));
    out += g(roo({ peek: Math.min(pk, 1.06), bulge: 1, t }), { x: KX, y: KY, s: KS });
    out += tag(KX + 64 * KS, KY - 160 * KS, 1330, 640, 'ふくろ', win(t, mid(0, 0.45), c3 - 0.2, 0.3), { col: KG.furDk, size: 54 });
    out += tag(KX + 78 * KS, KY - 292 * KS, 1340, 470, 'あかちゃん', win(t, c1 + 1.2, c3 - 0.2, 0.3), { col: KG.hi, size: 54 });
    out += kidShow('S', t, 300, 850, { s: 0.56, start: c1 + 0.6, n: 0, look: [6, -2], side: 'right' });
    [[1250, 300, 130, 10], [1480, 520, 110, -8], [520, 250, 110, -12]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${KG.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 150);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${KG.furDk}">カンガルー</tspan>の あかちゃんは、</text>`, { x: 960, y: 300, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうやって <tspan fill="${C.red}">ふくろ</tspan>に はいるの？</text>`, { x: 960, y: 450, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(roo({ peek: 1, bulge: 1, t }), { s: 0.62 }), t, t0 + 1.8, 1000, 960);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうやって はいったのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['おかあさんが、てで ふくろに いれて あげる']], ['②', ['ふくろの なかで、うまれて くる']], ['③', ['あかちゃんが、じぶんで よじのぼって はいる']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 46))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(roo({ peek: 1, bulge: 1, t }), { s: 0.36 }), t, cue(0) + 0.6, 1680, 400);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うまれた ときの おおきさ
SCENES.push({
  id: 'bean',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = '';
    const B = prog(t, c2 - 0.5, 0.5);
    if (B < 1) {
      let a = outback() + topBadge();
      const KX = 560, KY = 836, KS = 1.0;
      a += g(roo({ t }), { x: KX, y: KY, s: KS });
      // にっすうの カード
      const n = Math.round(33 * eio(prog(t, c0 + 1.0, cueE(0) - c0 - 1.6)));
      a += pop(card(620, 330) + ctext(0, -104, 'おなかの なかに いるのは', { size: 40, w: 900, fill: C.muted }) +
        text(-30, 30, String(n), { size: 190, w: 900, fill: KG.hi }) + text(170, 60, 'にち', { size: 70, w: 900 }) + text(-250, 60, 'およそ', { size: 44, w: 900, fill: C.muted }), t, c0 + 0.5, 1380, 330);
      // うまれる
      const bO = prog(t, c1 + 0.6, 0.4);
      a += g(`<circle r="26" fill="${KG.hi}" opacity="${0.25 + 0.15 * Math.sin(t * 6)}"/><ellipse rx="9" ry="12" fill="${KG.pink}" stroke="${KG.pinkDk}" stroke-width="4"/>`, { x: KX + 40, y: KY - 96, o: bO });
      a += tag(KX + 40, KY - 96, 1330, 700, 'ふくろの そとで うまれる', win(t, c1 + 1.0, c2, 0.3), { col: KG.hi, size: 50 });
      a += tag(KX + 64, KY - 170, 1250, 570, 'ふくろ', win(t, c1 + 0.4, c2, 0.3), { col: KG.furDk, size: 46 });
      out += g(a, { o: 1 });
    }
    if (B > 0) {
      const X0 = 200, PX = 235, RY = 580;
      let b = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      b += pop(ruler(X0, RY, PX, 4, { hi: prog(t, mid(2, 0.3), 0.5) }), t, c2 - 0.3, 0, 0, { d: 0.01 });
      b += g(ctext(X0 + 4 * PX + 4, RY + 144, 'センチ', { size: 34, w: 900, fill: C.muted }), { o: prog(t, c2, 0.3) });
      b += pop(g(neo(t * 1.6), { r: 90, s: 2.16 }), t, c2 + 0.3, X0 + PX + 8, 350);
      const d1 = prog(t, mid(2, 0.3), 0.4);
      b += g(`<path d="M ${X0} 722 L ${X0} 742 L ${X0 + 2 * PX} 742 L ${X0 + 2 * PX} 722" fill="none" stroke="${KG.hi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: d1 });
      b += pop(badge('ながさ およそ 2センチ', { fill: KG.hi, size: 44 }), t, mid(2, 0.3), X0 + PX, 796);
      b += pop(badge('おもさ およそ 1グラム', { fill: C.blueUi, size: 44 }), t, mid(2, 0.72), X0 + PX * 3.5, 796);
      b += pop(g(jellybean(), { s: 2.2 }), t, c3 + 0.4, X0 + PX * 3.25, 400);
      b += pop(badge('ゼリービーンズ（おかし）', { fill: '#c23a6e', size: 42 }), t, c3 + 0.9, X0 + PX * 3.5, 180);
      b += kidShow('K', t, 1700, 836, { s: 0.66, start: cue(4) - 1.2, n: 0 });
      out += g(b, { o: B });
    }
    return out;
  },
});

// 4. まえあしが さき
SCENES.push({
  id: 'arms',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const NX = 560, NY = 540, NS = 2.55, ph = t * 1.5;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += `<ellipse cx="${NX}" cy="${NY + 20}" rx="380" ry="310" fill="${KG.in}" opacity="0.6"/>`;
    const hA = win(t, c1 + 0.3, c2 - 0.2, 0.3), hH = win(t, c2 + 0.3, c3 + 3, 0.3);
    out += g(neo(ph), { x: NX, y: NY, s: NS });
    const hand = sg => [NX + sg * 72 * NS, NY + (-52 + sg * Math.sin(ph) * 42) * NS];
    const [lx, ly] = hand(-1), [rx, ry] = hand(1);
    if (hA > 0) out += g(`<circle cx="${F1(lx)}" cy="${F1(ly - 20)}" r="74" fill="none" stroke="${KG.hi}" stroke-width="9"/><circle cx="${F1(rx)}" cy="${F1(ry - 20)}" r="74" fill="none" stroke="${KG.hi}" stroke-width="9"/>`, { o: hA });
    if (hH > 0) out += g(`<ellipse cx="${NX}" cy="${NY + 86 * NS}" rx="170" ry="62" fill="none" stroke="${C.blueUi}" stroke-width="9"/>`, { o: hH });
    // ワラビーの しょうかい
    const w0 = win(t, c0 + 0.4, c1 - 0.1, 0.35);
    if (w0 > 0) out += g(card(620, 560) + g(roo({ t }), { x: 40, y: 190, s: 0.56 }) + ctext(0, -228, 'ワラビー', { size: 56, w: 900, fill: KG.furDk }) + ctext(0, 236, 'カンガルーの ちいさな なかま', { size: 36, w: 900, fill: C.muted }), { x: 1430, y: 470, o: w0 });
    out += pop(badge('ワラビーの あかちゃん', { fill: KG.pinkDk, size: 40 }), t, c0 + 1.2, 560, 160);
    out += tag(rx + 60, ry - 10, 1400, 330, 'まえあし：うでの かたち', win(t, c1 + 0.5, c2 - 0.2, 0.3), { col: KG.hi, size: 48 });
    out += tag(rx + 30, ry - 70, 1400, 190, 'ゆびの さきに つめ', win(t, mid(1, 0.6), c2 - 0.2, 0.3), { col: KG.hi, size: 48 });
    out += tag(NX + 150, NY + 86 * NS, 1330, 690, 'うしろあし：まだ ほとんど できて いない', win(t, c2 + 0.5, c3 - 0.2, 0.3), { col: C.blueUi, size: 42 });
    // おとなの カンガルー
    const aO = prog(t, c3 + 0.3, 0.4);
    if (aO > 0) {
      out += g(roo({ t, legCol: '#e8862c' }), { x: 1500, y: 820, s: 0.8, o: aO });
      out += pop(badge('おおきく なると いちばん つよい あし', { fill: '#b85c10', size: 42 }), t, c3 + 1.0, 1400, 200);
      out += g(arrow2(NX + 190, NY + 86 * NS, 1130, NY + 86 * NS - 10, C.blueUi, 12), { o: prog(t, c3 + 1.8, 0.3) });
      out += g(ctext(960, NY + 86 * NS + 62, 'いまは まだ', { size: 42, w: 900, fill: C.blueUi }), { o: prog(t, c3 + 1.8, 0.3) });
    }
    return out;
  },
});

// 5. おなかの なかで れんしゅう
SCENES.push({
  id: 'utero',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const mO = prog(t, 0.1, 0.5), MX = 610, MY = 480;
    const mv = prog(t, c1 + 0.2, 0.6), ph = mv > 0 ? (t - c1) * 3.0 : 0;
    let m = `<rect x="-470" y="-320" width="940" height="650" rx="36" fill="#2b3a44"/><rect x="-440" y="-290" width="880" height="590" rx="18" fill="#0d1a22"/>`;
    m += `<path d="M 0 -270 L -400 230 Q 0 330 400 230 Z" fill="#1c3a4a"/>`;
    for (let i = 0; i < 70; i++) { const a = (rnd(i, 5) - 0.5) * 1.3, r = 80 + rnd(i, 6) * 430; m += `<circle cx="${F1(Math.sin(a) * r)}" cy="${F1(-270 + Math.cos(a) * r)}" r="${F1(2 + rnd(i, 7) * 4)}" fill="#9fd0e0" opacity="${F1(0.1 + 0.25 * rnd(i, 8 + Math.floor(t * 6)))}"/>`; }
    m += `<ellipse cx="0" cy="40" rx="250" ry="190" fill="#0a1218" opacity="0.8"/>`;
    m += g(neo(ph, { col: '#d9eef4', dk: '#7fb0c0', eye: false }), { y: 50 + Math.sin(ph) * 6, s: 1.35, r: Math.sin(ph) * 3 });
    const sw = (t * 0.5) % 1;
    m += `<line x1="0" y1="-270" x2="${F1(Math.sin(lerp(-0.66, 0.66, sw)) * 520)}" y2="${F1(-270 + Math.cos(lerp(-0.66, 0.66, sw)) * 520)}" stroke="#9fe6ff" stroke-width="4" opacity="0.35"/>`;
    m += text(-410, -252, 'おなかの なかの えいぞう', { size: 32, w: 700, fill: '#9fd0e0', anchor: 'start' });
    out += g(m, { x: MX, y: MY, o: mO });
    out += pop(badge('ちょうおんぱ（おなかの なかを みる どうぐ）', { fill: C.blueUi, size: 36 }), t, c0 + 1.4, 1010, 110);
    out += pop(badge('うまれる およそ 3かまえから', { fill: KG.hi, size: 44 }), t, c1 + 0.3, 1500, 240);
    // みぎ・ひだり
    const on = Math.sin(ph), lO = prog(t, c1 + 1.0, 0.4);
    [[-1, 'ひだり'], [1, 'みぎ']].forEach(([sg, s]) => {
      const k = mv * clamp(sg * -on * 2 + 0.2);
      out += g(`<circle r="74" fill="${mix('#e9e2d2', '#f6b500', k)}" stroke="${mix('#cfc6b2', '#c98a00', k)}" stroke-width="6"/>` + ctext(0, 2, s, { size: 40, w: 900, fill: mix(C.muted, C.ink, k) }), { x: 1500 + sg * 110, y: 372 - k * 14, o: lO });
    });
    out += pop(badge('つかんで のぼる うごき', { fill: C.accent, size: 44 }), t, c2 + 0.4, MX, 752);
    out += kidShow('B', t, 1660, 840, { s: 0.5, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 6. じぶんで よじのぼる
SCENES.push({
  id: 'climb',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // おなかの アップ
    const PX0 = 120, PY0 = 140, PW = 1130, PH = 700;
    let p = `<clipPath id="bellyclip"><rect x="0" y="0" width="${PW}" height="${PH}" rx="36"/></clipPath><g clip-path="url(#bellyclip)"><rect width="${PW}" height="${PH}" fill="${KG.belly}"/>` + fur(PW, PH, 190) ;
    const SX = 565, SY = 170;  // ふくろの いりぐち
    p += `<path d="M ${SX - 300} ${SY + 30} Q ${SX} ${SY - 70} ${SX + 300} ${SY + 30} Q ${SX} ${SY + 50} ${SX - 300} ${SY + 30} Z" fill="#6b3f26"/>`;
    p += `<path d="M ${SX - 320} ${SY + 34} Q ${SX} ${SY + 62} ${SX + 320} ${SY + 34}" fill="none" stroke="${KG.furDk}" stroke-width="12" stroke-linecap="round"/>`;
    // のぼる みち
    const k = ramp(t, [[c0 + 1.2, cueE(1), 0, 0.86], [c2 + 0.2, c2 + 1.6, 0.86, 1]]);
    const pos = kk => [SX + Math.sin(kk * 9) * 46 * (1 - kk), lerp(600, SY + 120, kk)];
    for (let i = 0; i < 26; i++) { const kk = i / 26; if (kk < k - 0.03) { const [x, y] = pos(kk); p += `<circle cx="${F1(x)}" cy="${F1(y + 60)}" r="7" fill="${KG.hi}" opacity="0.55"/>`; } }
    const [nx, ny] = pos(k), inK = prog(t, c2 + 1.6, 1.0), ph = k < 1 ? t * 5 : 0;
    const dxk = (pos(Math.min(k + 0.01, 1))[0] - pos(Math.max(k - 0.01, 0))[0]), ang = clamp(dxk * 1.6, -22, 22);
    p += g(neo(ph), { x: nx, y: ny - inK * 150, s: lerp(0.86, 0.5, inK), r: ang, o: 1 - prog(t, c2 + 2.0, 0.6) });
    p += `</g><rect x="0" y="0" width="${PW}" height="${PH}" rx="36" fill="none" stroke="${KG.furDk}" stroke-width="8"/>`;
    out += g(p, { x: PX0, y: PY0 });
    out += pop(badge('おかあさんの おなか', { fill: KG.furDk, size: 40 }), t, 0.5, PX0 + 200, PY0 + PH - 50);
    out += tag(PX0 + SX + 250, PY0 + SY + 20, 1560, 664, 'ふくろの いりぐち', prog(t, c0 + 0.8, 0.3), { col: KG.furDk, size: 46 });
    const gz = win(t, c1 + 1.4, cueE(1) + 0.3, 0.2), gp = Math.floor((t - c1) * 1.6) % 2;
    out += g(text(0, 0, 'ぎゅっ', { size: 70, w: 900, fill: KG.hi, extra: `stroke="${KG.belly}" stroke-width="14" paint-order="stroke"` }), { x: PX0 + nx + (gp ? 210 : -210), y: PY0 + ny - 40, r: gp ? 8 : -8, o: gz });
    out += pop(badge('つかうのは まえあし だけ', { fill: KG.hi, size: 44 }), t, c1 + 0.3, 1570, 784);
    // どこを みて いるか
    out += pop(card(560, 380) + g(roo({ t }), { x: 40, y: 170, s: 0.46 }) + `<rect x="36" y="52" width="64" height="84" rx="12" fill="none" stroke="${KG.hi}" stroke-width="8"/>` + ctext(0, -150, 'ここを おおきく みて いるよ', { size: 32, w: 900, fill: C.muted }), t, 0.6, 1580, 300);
    const done = prog(t, c2 + 2.4, 0.4);
    out += pop(badge('ふくろに はいった！', { fill: C.accent, size: 52, pad: 42 }), t, c2 + 2.4, PX0 + SX, PY0 + SY + 190);
    return out;
  },
});

// 7. おっぱいに すいつく
SCENES.push({
  id: 'teat',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${KG.belly}"/>` + fur(1920, 1080, 150, 11) + topBadge();
    const CX = 660, CY = 500;
    out += `<path d="M ${CX - 480} ${CY - 250} Q ${CX} ${CY - 380} ${CX + 480} ${CY - 250} Q ${CX + 560} ${CY + 120} ${CX + 300} ${CY + 310} Q ${CX} ${CY + 380} ${CX - 300} ${CY + 310} Q ${CX - 560} ${CY + 120} ${CX - 480} ${CY - 250} Z" fill="${KG.in}" stroke="${KG.furDk}" stroke-width="14" stroke-linejoin="round"/>`;
    out += pop(badge('ふくろの なか', { fill: KG.furDk, size: 44 }), t, 0.5, CX - 230, CY + 262);
    // おっぱい
    const TX = CX - 80, TY = CY - 296, tl = 64;
    [TX, TX + 240].forEach((x, i) => { const y0 = i ? TY + 6 : TY; out += `<path d="M ${x - 30} ${y0} Q ${x - 16} ${y0 + tl} ${x} ${y0 + tl + 8} Q ${x + 16} ${y0 + tl} ${x + 30} ${y0} Z" fill="#ee9a94" stroke="${KG.pinkDk}" stroke-width="6" stroke-linejoin="round"/>`; });
    out += tag(TX + 240, TY + 50, 1500, 190, 'おっぱい', win(t, c0 + 0.6, 1e9, 0.3), { col: KG.pinkDk, size: 50 });
    // あかちゃん
    const mk = eio(prog(t, c1 + 0.6, 2.8)), gk = eio(prog(t, c2 + 0.4, 5.0));
    const s = lerp(1.15, 1.9, gk), ex = TX, ey = TY + tl + 104 * s - 2;
    const x = lerp(CX + 250, ex, mk), y = lerp(CY + 150, ey, mk), suck = mk >= 1 ? Math.sin(t * 7) * 2 : 0;
    out += g(neo(mk < 1 ? t * 5 : t * 1.2, { col: mix(KG.pink, '#d9a888', gk * 0.6), dk: mix(KG.pinkDk, KG.furDk, gk * 0.6), hind: 1 + gk * 1.2 }), { x, y: y + suck, s, r: lerp(-52, 0, eo(prog(mk, 0.6, 0.4))), o: prog(t, 0.4, 0.4) });
    // 2ふん
    const wO = prog(t, mid(1, 0.5), 0.4);
    if (wO > 0) {
      const hk = prog(t, mid(1, 0.5), 2.0);
      out += pop(card(520, 300) + `<circle cx="-150" cy="10" r="84" fill="#fff" stroke="${C.ink}" stroke-width="9"/><rect x="-164" y="-98" width="28" height="22" rx="5" fill="${C.ink}"/><path d="M -150 10 L -150 -74 A 84 84 0 0 1 ${F1(-150 + Math.sin(hk * 1.2) * 84)} ${F1(10 - Math.cos(hk * 1.2) * 84)} Z" fill="${KG.hi}" opacity="0.35"/>` +
        `<line x1="-150" y1="10" x2="${F1(-150 + Math.sin(hk * 1.2) * 64)}" y2="${F1(10 - Math.cos(hk * 1.2) * 64)}" stroke="${KG.hi}" stroke-width="9" stroke-linecap="round"/><circle cx="-150" cy="10" r="9" fill="${C.ink}"/>` +
        text(90, -34, '2ふん', { size: 80, w: 900, fill: KG.hi }) + text(90, 56, 'いないに すいつく', { size: 34, w: 900 }), t, mid(1, 0.5), 1530, 420);
    }
    out += pop(badge('なんかげつも おっぱいを のむ', { fill: C.accent, size: 42 }), t, c2 + 0.6, 1500, 700);
    return out;
  },
});

// 8. かおを だすのは 5かげつはん ごろ
SCENES.push({
  id: 'peek',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = outback(false) + topBadge();
    const XS = [360, 960, 1560], GY = 772, S = 0.62;
    out += pop(badge('どうぶつえんの ワラビーの きろく', { fill: C.blueUi, size: 34 }), t, 0.5, 1180, 70);
    out += `<line x1="150" y1="812" x2="1770" y2="812" stroke="${KG.furDk}" stroke-width="8" stroke-linecap="round"/>` + arrow2(1700, 812, 1790, 812, KG.furDk, 8);
    const st = [0.4, mid(0, 0.45), c1 + 0.3];
    const lab = [['うまれて すぐ', 'ふくろの なか'], ['5かげつはん ごろ', 'はじめて あたまを だす'], ['およそ 8かげつ', 'はじめて ぜんしんで でる']];
    XS.forEach((x, i) => {
      const o = prog(t, st[i], 0.5);
      if (o <= 0) return;
      const pk = i === 1 ? eo(prog(t, st[1] + 0.5, 0.9)) : 0;
      out += g(roo({ t: t + i, peek: pk, bulge: i === 2 ? 0 : i === 1 ? 1 : 0.5 }), { x: x - 30, y: GY, s: S, o });
      if (i === 2) out += g(roo({ t: t + 1.3, pouch: false }), { x: x + 190, y: GY, s: 0.3, o: prog(t, st[2] + 0.5, 0.5) });
      out += `<circle cx="${x}" cy="812" r="14" fill="${KG.furDk}" opacity="${o}"/>`;
      out += pop(badge(lab[i][0], { fill: [C.muted, KG.hi, C.accent][i], size: 44 }), t, st[i] + 0.2, x, 190);
      out += g(ctext(x, 270, lab[i][1], { size: 36, w: 900, fill: C.ink, extra: `stroke="${KG.sky}" stroke-width="10" paint-order="stroke"` }), { o: prog(t, st[i] + 0.5, 0.3) });
    });
    const r2 = win(t, c2 + 0.6, 1e9, 0.3);
    out += g(`<circle r="58" fill="none" stroke="${KG.hi}" stroke-width="8"/>`, { x: XS[1] - 30 + 90 * S, y: GY - 244 * S, o: r2 });
    out += tag(XS[1] - 30 + 90 * S + 50, GY - 244 * S - 28, XS[1] + 300, 440, 'もう おおきい！', prog(t, c2 + 1.2, 0.3), { col: KG.hi, size: 44 });
    return out;
  },
});

// 9. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -590, L1 = 'あかちゃんが、じぶんで よじのぼって はいる', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(g(roo({ t, peek: 1, bulge: 1 }), { s: 0.62 }), t, 1.8, 820, 820);
      const ck = (t * 0.35) % 1;
      a += pop(g(neo(t * 5), { y: lerp(120, -120, ck), s: 0.6 }) + arrow2(150, 120, 150, -120, KG.hi, 12), t, 2.4, 1200, 620);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'じょうぎの 0から 2センチを みる', C.ink, cue(1)],
        [dot(C.accent), 'そこに おさまる あかちゃんを おもいうかべる', C.ink, cue(2)],
        [dot(C.ochre), 'かおを だして いる こと くらべる', C.ink, cue(3)],
        [dot(C.redUi), 'おおきな こえは ださない', C.ink, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 120, 330 + i * 110); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: '#fff' });
      const p1 = win(t, cue(1) + 0.3, cue(3) + 0.1, 0.3);
      if (p1 > 0) {
        const n2 = prog(t, cue(2) + 0.4, 0.5);
        b += g(cd() + ruler(-210, 40, 150, 3, { h: 96, hi: 1 }) + g(neo(t * 1.5), { x: -60, y: -50, r: 90, s: 1.38, o: n2 }) + ctext(0, -218, '0から 2センチ', { size: 40, w: 900, fill: KG.hi }), { x: PX, y: PY, o: p1 });
      }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(cd() + g(roo({ t, peek: 1, bulge: 1 }), { x: 20, y: 232, s: 0.58 }) + `<circle cx="${20 + 90 * 0.58}" cy="${232 - 244 * 0.58}" r="56" fill="none" stroke="${KG.hi}" stroke-width="8"/>` + ctext(0, -222, 'かおを だして いる こ', { size: 36, w: 900, fill: KG.hi }), { x: PX, y: PY, o: p3 });
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(cd() + g(roo({ t, peek: 1, bulge: 1 }), { x: 20, y: 220, s: 0.56 }) + ctext(0, -200, 'しずかに みよう', { size: 42, w: 900, fill: C.accent }), { x: PX, y: PY, o: p4 });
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
    const pg = 'くわしくは サイトの「カンガルーの あかちゃんは どうやって ふくろに はいるの？」へ ／ 出典は 概要欄に';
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
