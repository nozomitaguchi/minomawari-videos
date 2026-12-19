// みのまわり図鑑 動画「点字ブロックの黄色いでこぼこは、何のためにあるの？」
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
const TOPIC = 'てんじブロック';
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
// みのまわり図鑑 動画「てんじブロックの きいろい でこぼこは、なんの ため？」
// 出どころ：everyday-trivia trivia/tactile-block.md（メモ：ideas/notes/braille-block.md）。ホームの せんは trivia/railway-tactile-block-inner-line.md も
// 色の約束：てんじブロック＝きいろ、ほどう＝うすい はいいろ、しろい つえ＝しろ（さきは あか）、すすむ むき＝みどりの やじるし、きを つける＝あか。
// 絵の約束：じめんは うえから みた え、ひとは よこから みた え。つえの ひとは みぎへ すすみ、かおも みぎを むく。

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
const sankaku = (r = 46) => `<circle r="${r}" fill="${C.ochre}"/><path d="M 0 ${-r * 0.5} L ${r * 0.5} ${r * 0.36} L ${-r * 0.5} ${r * 0.36} Z" fill="none" stroke="#fff" stroke-width="${r * 0.18}" stroke-linejoin="round"/>`;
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
const otext = (x, y, str, { size = 48, fill = C.ink, sw = 12 } = {}) => ctext(x, y, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` });
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};

// ---------- この動画の絵 ----------
const B = { y: '#f7c61e', yD: '#d39c00', yL: '#ffe36e', pave: '#d9d5cc', paveD: '#c6c1b6', road: '#6b6f76', sky: '#e3f3fb', shirt: '#5b8fd0', pants: '#4a5568', go: '#2fa84f' };
const GRAY = { col: '#b3afa5', hi: '#c0bcb2', lo: '#a19d93' };
// せんの ブロック（うえから）。(0,0) は ひだりうえ、s は 1まいの おおきさ。vert：せんが たて
function tileLine(s, { vert = false, col = B.y, hi = B.yL, lo = B.yD } = {}) {
  let o = `<rect width="${s}" height="${s}" fill="${col}" stroke="${lo}" stroke-width="${f1(s * 0.025)}"/>`;
  for (let i = 0; i < 4; i++) {
    const c = s * (0.2 + i * 0.2), w = s * 0.085, l = s * 0.84, d = s * 0.014;
    o += vert ? `<rect x="${f1(c - w / 2 + d)}" y="${f1(s * 0.08 + d)}" width="${f1(w)}" height="${f1(l)}" rx="${f1(w / 2)}" fill="${lo}"/><rect x="${f1(c - w / 2 - d)}" y="${f1(s * 0.08 - d)}" width="${f1(w)}" height="${f1(l)}" rx="${f1(w / 2)}" fill="${hi}"/>`
      : `<rect x="${f1(s * 0.08 + d)}" y="${f1(c - w / 2 + d)}" width="${f1(l)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${lo}"/><rect x="${f1(s * 0.08 - d)}" y="${f1(c - w / 2 - d)}" width="${f1(l)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${hi}"/>`;
  }
  return o;
}
// てんの ブロック。inner：true なら、したがわに せんを 1ぽん（ホームの うちがわの しるし）
function tileDot(s, { col = B.y, hi = B.yL, lo = B.yD, inner = false } = {}) {
  let o = `<rect width="${s}" height="${s}" fill="${col}" stroke="${lo}" stroke-width="${f1(s * 0.025)}"/>`;
  const rows = inner ? 4 : 5, r = s * 0.056, d = s * 0.014;
  for (let i = 0; i < 5; i++) for (let j = 0; j < rows; j++) {
    const x = s * (0.1 + i * 0.2), y = inner ? s * (0.1 + j * 0.19) : s * (0.1 + j * 0.2);
    o += `<circle cx="${f1(x + d)}" cy="${f1(y + d)}" r="${f1(r)}" fill="${lo}"/><circle cx="${f1(x - d)}" cy="${f1(y - d)}" r="${f1(r)}" fill="${hi}"/>`;
  }
  if (inner) { const w = s * 0.085; o += `<rect x="${f1(s * 0.06 + d)}" y="${f1(s * 0.87 - w / 2 + d)}" width="${f1(s * 0.88)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${lo}"/><rect x="${f1(s * 0.06 - d)}" y="${f1(s * 0.87 - w / 2 - d)}" width="${f1(s * 0.88)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${hi}"/>`; }
  return o;
}
// ブロックを よこに n まい ならべる
const strip = (x, y, n, s, fn, opt = {}) => { let o = ''; for (let i = 0; i < n; i++) o += `<g transform="translate(${x + i * s} ${y})">${fn(s, opt)}</g>`; return o; };
// まち（じめんは うえから）。SY：ブロックの おびの うえの はし、TS：1まいの おおきさ
const SY = 640, TS = 80, DOTX = 1520;
function street({ cross = true } = {}) {
  let o = `<rect width="1920" height="540" fill="${B.sky}"/>` + cloud(420, 150, 0.9) + cloud(1500, 120, 0.7);
  [[80, 250, '#e9d9c4'], [330, 180, '#d7e3ea'], [600, 300, '#ecdcd0'], [900, 210, '#dfe7d6'], [1180, 280, '#e6dccb'], [1440, 200, '#d9e2ea']].forEach(([x, h, c], i) => {
    o += `<rect x="${x}" y="${540 - h}" width="230" height="${h}" fill="${c}"/>`;
    for (let r = 0; r < Math.floor(h / 70); r++) for (let k = 0; k < 3; k++) o += `<rect x="${x + 30 + k * 62}" y="${540 - h + 24 + r * 66}" width="38" height="36" rx="4" fill="#fff" opacity="0.7"/>`;
  });
  o += `<rect x="0" y="540" width="1920" height="540" fill="${B.pave}"/>`;
  for (let x = 0; x <= 1920; x += 160) o += `<line x1="${x}" y1="540" x2="${x}" y2="1080" stroke="${B.paveD}" stroke-width="3"/>`;
  for (let y = 540; y <= 1080; y += 100) o += `<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="${B.paveD}" stroke-width="3"/>`;
  o += `<rect x="0" y="536" width="1920" height="10" fill="${B.paveD}"/>`;
  if (cross) {
    o += `<rect x="1640" y="540" width="280" height="540" fill="${B.road}"/><rect x="1632" y="540" width="14" height="540" fill="#a8a49a"/>`;
    for (let i = 0; i < 3; i++) o += `<rect x="${1680 + i * 86}" y="${SY - 60}" width="50" height="${TS + 120}" fill="#fff"/>`;
    o += strip(0, SY, DOTX / TS, TS, tileLine);
    for (let j = -1; j <= 1; j++) o += `<g transform="translate(${DOTX} ${SY + j * TS})">${tileDot(TS)}</g>`;
  } else o += strip(0, SY, 24, TS, tileLine);
  return o;
}
// しろい つえの ひと（よこから・みぎむき）。(0,0) は あしもと。ph：あるく うごき（moving の とき）
function canePerson(ph, { moving = true } = {}) {
  const sw = moving ? Math.sin(ph) : 0, bob = moving ? -Math.abs(Math.cos(ph)) * 5 : 0;
  const leg = a => `<g transform="translate(0 -158) rotate(${f1(a)})"><rect x="-14" y="0" width="28" height="146" rx="14" fill="${B.pants}"/><path d="M -14 138 h 38 q 14 0 14 12 v 8 h -52 Z" fill="#3a2a22"/></g>`;
  const tipX = 178 + (moving ? Math.sin(ph + 1) * 24 : 0);
  let o = leg(sw * 22);
  o += `<g transform="translate(0 ${f1(bob)})">`;
  o += `<rect x="-40" y="-318" width="80" height="182" rx="36" fill="${B.shirt}"/>`;
  o += `</g>` + leg(-sw * 22) + `<g transform="translate(0 ${f1(bob)})">`;
  // つえ（てから じめんへ）
  const hx = 64, hy = -182, tx = tipX, ty = -4 - bob, mx = lerp(hx, tx, 0.8), my = lerp(hy, ty, 0.8);
  o += `<line x1="${hx}" y1="${hy}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="#7d8189" stroke-width="14" stroke-linecap="round"/><line x1="${hx}" y1="${hy}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><line x1="${f1(mx)}" y1="${f1(my)}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`;
  o += `<path d="M 4 -288 L ${hx} ${hy}" stroke="${mix(B.shirt, '#000000', 0.12)}" stroke-width="30" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="16" fill="${CH.skin}"/>`;
  // あたま（みぎむき）
  o += `<g transform="translate(6 -372)"><circle r="56" fill="${CH.skin}"/><path d="M 44 6 q 22 6 6 22 Z" fill="${CH.skin}"/><path d="M -58 6 Q -66 -62 0 -62 Q 46 -62 56 -22 Q 20 -34 -8 -22 Q -22 -8 -20 20 Q -44 26 -58 6 Z" fill="${CH.hairB}"/>` +
    `<circle cx="-10" cy="8" r="10" fill="${CH.skinShade}"/><path d="M 22 -6 q 9 -7 18 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><path d="M 20 26 q 12 9 24 2" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="14" r="9" fill="${CH.cheek}" opacity="0.6"/></g>`;
  return o + `</g>`;
}
const OPTS = [['①', 'ここは、はしって いいよ'], ['②', 'ここで とまって、きを つけて'], ['③', 'ここは、すべりやすいよ']];
const ring = (x, y, w, h, t, o = 1, col = C.red) => o <= 0 ? '' : `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="14" fill="none" stroke="${col}" stroke-width="${f1(10 + 4 * Math.sin(t * 6))}" opacity="${o}"/>`;
// まるい まど（おおきく みる）
const lensWin = (id, x, y, r, inner, o = 1, bg = '#fff') => g(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o });

// 1. つかみ：えきや ほどうの きいろい でこぼこ。よく みると せんと てんの 2しゅるい
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = street();
    out += ring(0, SY, DOTX + TS, TS, t, win(t, cueF(0, 0.3), c1 - 0.2, 0.3), B.yD);
    out += lab(700, 580, 'きいろい でこぼこ', win(t, c0 + 0.4, cueF(0, 0.55), 0.3), { size: 50, col: B.yD });
    out += lab(700, 580, 'てんじブロック', win(t, cueF(0, 0.6), c1 - 0.2, 0.3), { size: 56 });
    out += kidShow('S', t, 150, 628, { s: 0.5, start: 0.1, n: 0, look: [8, 4], bubble: false });
    out += kidShow('B', t, 320, 628, { s: 0.5, start: 0.3, n: 1, look: [8, 4] });
    // まるい まど：せんの かたち と てんの かたち
    const wO = prog(t, c1 - 0.1, 0.5), WX = 1180, WY = 300, WR = 240;
    if (wO > 0) {
      out += `<line x1="1000" y1="${SY}" x2="${WX - 150}" y2="${WY + 190}" stroke="${C.accent}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round" opacity="${wO}"/>`;
      const a = prog(t, c1 + 0.3, 0.3), b = prog(t, cueF(1, 0.5), 0.3);
      let w = g(`<g transform="translate(${WX - 196} ${WY - 110})">${tileLine(180)}</g>`, { o: a }) + g(`<g transform="translate(${WX + 16} ${WY - 110})">${tileDot(180)}</g>`, { o: b });
      w += g(ctext(WX - 106, WY + 118, 'せん', { size: 50, w: 900 }), { o: a }) + g(ctext(WX + 106, WY + 118, 'てん', { size: 50, w: 900 }), { o: b });
      out += lensWin('hkw', WX, WY, WR, w, wO, '#fffdf5');
      out += pop(badge('2しゅるい', { fill: C.accent, size: 44 }), t, cueF(1, 0.75), WX + 250, WY - 200);
    }
    out += lab(700, 480, 'なんの ため？', win(t, c3 + 0.3, 1e9, 0.3), { size: 56, col: C.redUi });
    out += pop(bigQ(170), t, cueF(3, 0.45), 700, 330);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${B.yD}">てんじブロック</tspan>の でこぼこは</text>`, { x: 960, y: 350, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.redUi}">なんの ため</tspan>？</text>`, { x: 960, y: 520, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) { let r = ''; for (let i = 0; i < 6; i++) r += pop(`<g transform="translate(-60 -60)">${i < 4 ? tileLine(120) : tileDot(120)}</g>`, t, tt0 + 1.5 + i * 0.18, 660 + i * 120, 740); out += r; }
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'てんの でこぼこは、なんの あいず？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const XX = 1690, YY = 330;
    out += pop(`<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/><g transform="translate(-100 -100)">${tileDot(200)}</g>`, t, cue(0) + 0.6, XX, YY);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: XX, y: 130, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.5, 0.3)) });
    out += burst(XX, 520, 'だれが つかう？', t, cue(4) + 1.0, { col: C.blueUi, size: 32 });
    out += kidShow('B', t, 1760, 890, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. めの みえない ひと・みえにくい ひとが、あんぜんに あるく ための みちしるべ。でこぼこは あしもとで かんじる
SCENES.push({
  id: 'who',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = street({ cross: false });
    const x = 220 + (t * 42), S = 0.86;
    out += `<ellipse cx="${f1(x + 10)}" cy="${SY + 62}" rx="70" ry="12" fill="#000" opacity="0.12"/>`;
    out += g(canePerson(t * 5.2), { x, y: SY + 60, s: S });
    out += lab(800, 190, 'めの みえない ひと・みえにくい ひと', prog(t, cueF(0, 0.2), 0.3), { size: 50, col: C.blueUi });
    out += lab(800, 290, 'あんぜんに あるく ための みちしるべ', prog(t, cueF(0, 0.6), 0.3), { size: 50, col: C.accent });
    // まるい まど：でこぼこを あしもとで かんじる
    const wO = prog(t, c1 - 0.2, 0.5), WX = 1560, WY = 540, WR = 220;
    if (wO > 0) {
      const gy = WY + 90, press = 4 + 4 * Math.sin(t * 5);
      let w = `<rect x="${WX - 260}" y="${gy}" width="520" height="200" fill="${B.y}"/>`;
      for (let i = 0; i < 6; i++) w += `<rect x="${WX - 250 + i * 88}" y="${gy - 26}" width="56" height="40" rx="18" fill="${B.yL}" stroke="${B.yD}" stroke-width="5"/>`;
      w += `<rect x="${WX - 260}" y="${gy + 8}" width="520" height="8" fill="${B.yD}" opacity="0.5"/>`;
      // くつ（みぎむき）
      w += `<g transform="translate(${WX - 40} ${gy - 30 + press})"><rect x="-70" y="-190" width="74" height="150" fill="${B.pants}"/><path d="M -84 -60 Q -84 -4 -40 -4 L 120 -4 Q 150 -6 146 -30 Q 140 -52 96 -58 L 20 -70 L 6 -96 L -84 -96 Z" fill="#3a2a22"/><rect x="-84" y="-10" width="232" height="12" rx="5" fill="#6b5a4d"/></g>`;
      const pu = 0.6 + 0.4 * Math.sin(t * 5);
      for (let i = 0; i < 3; i++) w += `<path d="M ${WX - 120 + i * 88} ${gy - 44} q 14 -${10 + 6 * pu} 28 0" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round" opacity="${pu}"/>`;
      out += lensWin('whw', WX, WY, WR, w, wO, '#f4f1ea');
      out += lab(WX, WY - WR - 50, 'よこから みると', wO * (1 - prog(t, cueF(1, 0.55) - 0.3, 0.3)), { size: 40 });
      out += tag(WX + 130, WY + 80, WX - 60, WY + WR + 30, 'でこぼこ', prog(t, c1 + 0.3, 0.3), { size: 44, col: B.yD });
      out += burst(WX + 60, WY - WR - 50, 'あしもとで わかる！', t, cueF(1, 0.55), { col: C.accent, size: 40 });
    }
    out += topBadge();
    return out;
  },
});

// 4. せんの でこぼこ ＝「この むきに すすむ」
SCENES.push({
  id: 'line',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<rect width="1920" height="1080" fill="${B.pave}"/>`;
    const S = 190;
    out += strip(120, 380, 5, S, tileLine);
    // すすむ むき（みぎへ ながれる やじるし）
    const aO = prog(t, c0 + 0.6, 0.4), sh = (t * 90) % 200;
    for (let i = 0; i < 5; i++) { const x = 100 + i * 200 + sh, o = aO * Math.min(1, (x - 100) / 80, (1090 - x) / 80); if (o > 0) out += g(arrow2(x, 300, x + 110, 300, B.go, 16), { o }); }
    out += lab(600, 190, 'せんの でこぼこ', prog(t, 0.4, 0.3), { size: 54 });
    out += burst(600, 690, 'この むきに すすむ', t, cueF(0, 0.45), { col: B.go, size: 54 });
    // たての れい
    const vO = prog(t, c1 - 0.2, 0.4);
    if (vO > 0) {
      let v = ''; for (let j = 0; j < 4; j++) v += `<g transform="translate(1440 ${130 + j * S})">${tileLine(S, { vert: true })}</g>`;
      const sv = (t * 90) % 200;
      for (let j = 0; j < 4; j++) { const y = 870 - j * 200 - sv, o = Math.min(1, (890 - y) / 80, (y - 190) / 80); if (o > 0) v += g(arrow2(1340, y, 1340, y - 110, B.go, 16), { o }); }
      out += g(v, { o: vO });
      out += lab(1535, 70, 'せんの むき ＝ すすむ むき', prog(t, c1 + 0.3, 0.3), { size: 44, col: B.go });
    }
    out += topBadge();
    return out;
  },
});

// 5. せんを たどって すすむ → てんで とまる → その さきに おうだんほどうや かいだん（見せ場）
SCENES.push({
  id: 'path',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4), S = 0.8;
    let out = street();
    // つえの ひと：ひだりから みぎへ あるき、てんの ブロックで とまる（かおは みぎ）
    const T0 = c0 + 0.2, T1 = c1 + 0.5, k = prog(t, T0, T1 - T0), X0 = 430, X1 = DOTX - 120, x = lerp(X0, X1, 1 - Math.pow(1 - k, 1.5)), moving = k > 0 && k < 1;
    out += ring(DOTX, SY - TS, TS, TS * 3, t, prog(t, c1 + 0.2, 0.3) * (1 - prog(t, c4 - 0.2, 0.3)));
    out += `<ellipse cx="${f1(x + 10)}" cy="${SY + 62}" rx="66" ry="11" fill="#000" opacity="0.12"/>`;
    out += g(canePerson((t - T0) * 6.2, { moving }), { x, y: SY + 60, s: S });
    out += kidShow('S', t, 130, 628, { s: 0.48, start: 0.1, n: 0, look: [8, 2] });
    out += kidShow('B', t, 280, 628, { s: 0.48, start: 0.3, n: 1, look: [8, 2], bubble: false });
    // すすむ むき
    const gO = win(t, c0 + 0.4, c1 + 0.2, 0.3);
    for (let i = 0; i < 3; i++) out += g(arrow2(x + 230 + i * 120, SY - 40, x + 320 + i * 120, SY - 40, B.go, 14), { o: gO * (x + 320 + i * 120 < DOTX - 20 ? 0.9 : 0) });
    out += lab(900, 210, 'せん ＝ この むきに すすむ', win(t, c0 + 0.5, c1 - 0.1, 0.3), { size: 50, col: B.go });
    out += tag(DOTX + TS / 2, SY - TS + 10, 1700, 440, 'てんの でこぼこ', win(t, c1 + 0.3, c4 - 0.2, 0.3), { size: 48, col: C.red });
    out += lab(900, 180, 'てん ＝ あぶない ばしょ や もくてきち', win(t, c2 + 0.3, c4 - 0.2, 0.3), { size: 50, col: C.red });
    out += burst(900, 300, 'ここで きを つけて', t, cueF(2, 0.6), { col: C.red, size: 52, end: c4 - 0.2 });
    // その さき
    const nx = prog(t, c4 + 0.3, 0.3);
    out += ring(1672, SY - 68, 232, TS + 136, t, nx * (0.6 + 0.4 * Math.sin(t * 5)), B.go);
    out += tag(1790, SY - 68, 1700, 430, 'おうだんほどう', nx, { size: 46, col: B.go });
    // かいだんの れい
    const st = cueF(4, 0.6);
    let sc = card(520, 330) + ctext(0, 118, 'かいだんの まえにも', { size: 40, w: 900 });
    for (let i = 0; i < 4; i++) sc += `<rect x="${20 + i * 46}" y="${-40 + i * 26}" width="${200 - i * 46}" height="26" fill="${['#cfcabf', '#c2bdb2', '#b5b0a5', '#a8a398'][i]}"/>`;
    sc += `<rect x="-220" y="-66" width="240" height="130" fill="${B.pave}"/>` + [0, 1].map(j => `<g transform="translate(-44 ${-66 + j * 64})">${tileDot(64)}</g>`).join('') + [0, 1, 2].map(i => `<g transform="translate(${-220 + i * 58} -30)">${tileLine(58)}</g>`).join('');
    out += pop(sc, t, st, 1010, 330);
    out += topBadge();
    return out;
  },
});

// 6. きいろの わけ：まわりの みちと あかるさの さを つけて、みえにくい ひとにも みつけやすく
SCENES.push({
  id: 'yellow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const bl = eio(prog(t, c2 + 0.2, 1.4)) * 13;
    out += `<filter id="ylb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f1(bl)}"/></filter>`;
    const panel = (id, x, opt, name, st) => {
      let p = `<rect x="-400" y="-230" width="800" height="460" fill="#c9c5bb"/>`;
      for (let i = -400; i <= 400; i += 160) p += `<line x1="${i}" y1="-230" x2="${i}" y2="230" stroke="#bbb6ab" stroke-width="3"/>`;
      for (let j = -230; j <= 230; j += 115) p += `<line x1="-400" y1="${j}" x2="400" y2="${j}" stroke="#bbb6ab" stroke-width="3"/>`;
      p += strip(-420, -70, 6, 140, tileLine, opt);
      return pop(`<clipPath id="${id}"><rect x="-400" y="-230" width="800" height="460" rx="28"/></clipPath><rect x="-408" y="-238" width="816" height="476" rx="34" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#${id})"><g ${bl > 0.2 ? 'filter="url(#ylb)"' : ''}>${p}</g></g>`, t, st, x, 470) + lab(x, 180, name, prog(t, st + 0.3, 0.3), { size: 46 });
    };
    out += panel('yl1', 490, GRAY, 'はいいろ だったら', c0 + 0.6);
    out += panel('yl2', 1430, {}, 'きいろ だと', cueF(0, 0.6));
    out += lab(490, 760, 'みちと にて いる', win(t, c1 + 0.3, c2 - 0.1, 0.3), { size: 46, col: C.muted });
    out += lab(1430, 760, 'あかるさの さが おおきい', win(t, cueF(1, 0.45), c2 - 0.1, 0.3), { size: 46, col: B.yD });
    const r = cueF(2, 0.55);
    out += pop(card(470, 110) + g(sankaku(36), { x: -180, y: 0 }) + text(-128, 2, 'みつけにくい', { size: 44, w: 900, fill: C.ochre, anchor: 'start' }), t, r, 490, 760);
    out += pop(card(470, 110) + g(maru(36), { x: -180, y: 0 }) + text(-128, 2, 'みつけやすい', { size: 44, w: 900, fill: C.accent, anchor: 'start' }), t, r + 0.4, 1430, 760);
    out += lab(960, 90, 'みえにくい ひとの みえかたの イメージ', prog(t, c2 + 0.4, 0.3), { size: 36, col: C.muted });
    out += topBadge();
    return out;
  },
});

// 7. えきの ホーム：てんの ブロックに せんが 1ぽん。せんの ある がわが ホームの うちがわ
SCENES.push({
  id: 'home',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), PY = 360, S = 96, TY = PY + 60;
    let out = `<rect width="1920" height="${PY}" fill="#8f8b84"/>`;
    for (let x = 20; x < 1920; x += 90) out += `<rect x="${x}" y="140" width="34" height="200" rx="4" fill="#6b5a4d"/>`;
    out += `<rect x="0" y="190" width="1920" height="16" fill="#4d5157"/><rect x="0" y="306" width="1920" height="16" fill="#4d5157"/>`;
    out += `<rect x="0" y="${PY}" width="1920" height="${1080 - PY}" fill="#e4e0d7"/><rect x="0" y="${PY}" width="1920" height="18" fill="#fff"/><rect x="0" y="${PY + 18}" width="1920" height="6" fill="#bdb8ad"/>`;
    out += strip(0, TY, 20, S, tileDot, { inner: true });
    out += otext(1120, 250, 'せんろ', { size: 60, fill: '#4d5157' });
    out += lab(330, 600, 'えきの ホーム', prog(t, 0.4, 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { size: 48 });
    out += kidShow('B', t, 640, 840, { s: 0.5, start: 0.2, n: 0, look: [6, -4] });
    out += kidShow('S', t, 800, 840, { s: 0.5, start: 0.4, n: 1, look: [6, -4], bubble: false });
    // まるい まど：てん ＋ せん 1ぽん
    const wO = prog(t, c0 + 0.8, 0.5), WX = 1480, WY = 632, WR = 190;
    if (wO > 0) {
      const TS2 = 250, bar = prog(t, cueF(0, 0.6), 0.3);
      let w = `<g transform="translate(${WX - TS2 / 2} ${WY - TS2 / 2})">${tileDot(TS2, { inner: true })}</g>`;
      w += ring(WX - TS2 / 2 + 14, WY - TS2 / 2 + TS2 * 0.87 - 22, TS2 - 28, 44, t, bar, C.red);
      out += lensWin('hmw', WX, WY, WR, w, wO, '#e4e0d7');
      out += tag(WX + 105, WY + TS2 * 0.37, 1730, 590, 'せんが 1ぽん', bar, { size: 44, col: C.red });
    }
    // どっちが うちがわ？
    const dO = prog(t, c1 + 0.3, 0.3), bob = Math.sin(t * 5) * 6;
    out += g(arrow2(300, TY + S + 20, 300, TY + S + 150 + bob, B.go, 18) + lab(300, TY + S + 210, 'ホームの うちがわ', 1, { size: 46, col: B.go }), { o: dO });
    out += g(arrow2(300, TY - 20, 300, TY - 110 - bob, C.red, 18) + lab(520, TY - 130, 'せんろ がわ', 1, { size: 44, col: C.red }), { o: prog(t, cueF(1, 0.45), 0.3) });
    out += topBadge();
    return out;
  },
});

// 8. おかやまで うまれた：みやけ せいいち さんが かんがえ、1967ねん 3がつ 18にち、せかいで はじめて しかれた
const pinIcon = () => `<path d="M 0 60 C -50 0 -56 -30 -56 -44 A 56 56 0 1 1 56 -44 C 56 -30 50 0 0 60 Z" fill="${C.red}"/><circle cx="0" cy="-44" r="22" fill="#fff"/>`;
const bulb = () => `<circle cx="0" cy="-10" r="40" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/><rect x="-18" y="28" width="36" height="24" rx="6" fill="#8d949a" stroke="${C.ink}" stroke-width="5"/><path d="M -70 -10 h -24 M 70 -10 h 24 M 0 -70 v -22 M -50 -58 l -16 -16 M 50 -58 l 16 -16" stroke="${C.yellow}" stroke-width="8" stroke-linecap="round"/>`;
SCENES.push({
  id: 'okayama',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg();
    // うまれた ところ
    let a = card(820, 380) + g(pinIcon(), { x: -280, y: -30, s: 1.3 }) + text(-170, -60, 'にほんの', { size: 50, w: 900, anchor: 'start', fill: C.muted }) + text(-170, 20, 'おかやま', { size: 96, w: 900, anchor: 'start', fill: C.redUi });
    a += `<g transform="translate(120 70)">${tileLine(90)}</g><g transform="translate(220 70)">${tileDot(90)}</g>` + text(-170, 118, 'で うまれた', { size: 50, w: 900, anchor: 'start' });
    out += pop(a, t, c0 + 0.2, 480, 330);
    // かんがえた ひと
    let b = card(820, 380) + text(-370, -140, 'かんがえた ひと', { size: 38, w: 900, anchor: 'start', fill: C.muted }) + text(-370, -76, 'みやけ せいいち さん', { size: 60, w: 900, anchor: 'start' });
    b += g(g(canePerson(t * 5, { moving: true }), { s: 0.36 }), { x: -290, y: 160, o: prog(t, cueF(1, 0.3), 0.3) });
    b += g(g(bulb(), { s: 0.8 }), { x: 320, y: -110, o: prog(t, cueF(1, 0.55), 0.3) });
    b += g(`<rect x="-170" y="16" width="550" height="120" rx="40" fill="${C.accentSoft}"/>` + text(105, 54, 'あんぜんに あるける', { size: 40, w: 900, fill: C.accent }) + text(105, 104, 'めじるしを つくりたい', { size: 40, w: 900, fill: C.accent }), { o: prog(t, cueF(1, 0.55), 0.3) });
    out += pop(b, t, c1 - 0.2, 1440, 330);
    // いつ・どこに
    let c = card(1500, 230) + text(-700, -44, '1967ねん 3がつ 18にち', { size: 66, w: 900, anchor: 'start', fill: C.blueUi });
    const l1 = 1 - prog(t, c3 - 0.2, 0.3), l2 = win(t, c3, c4 - 0.2, 0.3), l3 = prog(t, c4, 0.3);
    c += g(text(-700, 50, 'おかやまの こうさてんに、せかいで はじめて しかれた', { size: 42, w: 900, anchor: 'start' }), { o: l1 });
    c += g(text(-700, 50, 'はじめは、やくに たつ ことが なかなか わかって もらえなかった', { size: 38, w: 900, anchor: 'start', fill: C.muted }), { o: l2 });
    c += g(text(-700, 50, '3がつ 18にちは「てんじブロックの ひ」', { size: 46, w: 900, anchor: 'start', fill: C.redUi }), { o: l3 });
    c += g(`<rect x="-70" y="-64" width="140" height="130" rx="16" fill="#fff" stroke="${C.redUi}" stroke-width="6"/><rect x="-70" y="-64" width="140" height="38" rx="16" fill="${C.redUi}"/>` + text(0, -44, '3がつ', { size: 26, w: 900, fill: '#fff' }) + text(0, 22, '18', { size: 70, w: 900, fill: C.redUi }), { x: 600, y: 0, o: prog(t, c2 + 0.6, 0.3), s: 1 + 0.06 * l3 * Math.sin(t * 6) });
    out += pop(c, t, c2 - 0.2, 960, 690);
    out += burst(1330, 575, 'せかいで はじめて！', t, cueF(2, 0.6), { col: C.redUi, size: 36, end: c3 });
    out += topBadge();
    return out;
  },
});

// 9. 答え と みてみよう
const bikeIcon = () => `<circle cx="-60" cy="20" r="44" fill="none" stroke="${C.ink}" stroke-width="9"/><circle cx="70" cy="20" r="44" fill="none" stroke="${C.ink}" stroke-width="9"/><path d="M -60 20 L -16 -44 L 46 -44 L 70 20 M -16 -44 L 10 20 L -60 20 M 46 -44 L 34 -74 h 30 M -30 -60 h 34" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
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
      a += chipsRow([['せん＝すすむ むき', B.go], ['てん＝とまって きを つける', C.redUi], ['きいろ＝みつけやすい', B.yD]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c3b = cueF(3, 0.5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'せんが てんに かわる ばしょを さがす', C.ink, c1],
        [okIcon(), 'てんの さきに なにが ある？', C.ink, c2],
        [warnIcon(0.5), 'ブロックの うえで たちどまらない', C.red, c3],
        [warnIcon(0.5), 'じてんしゃや にもつを おかない', C.red, c3b],
        [warnIcon(0.5), 'めを つぶって あるいて ためさない', C.red, c4],
        [okIcon(), 'だれかの たいせつな みちしるべ', C.accent, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 292 + i * 94); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = B.pave) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        let q = strip(-270, -110, 3, 110, tileLine) + [-1, 0, 1].map(j => `<g transform="translate(60 ${-110 + j * 110})">${tileDot(110)}</g>`).join('');
        q += ring(60, -110, 110, 110, t, 0.8) + g(lensIcon(), { x: 190, y: 80, s: 0.6 });
        p += g(clip('lk1', q) + cap('せん → てん に かわる ところ'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const a1 = prog(t, cueF(2, 0.42), 0.25), a2 = prog(t, cueF(2, 0.62), 0.25), a3 = prog(t, cueF(2, 0.82), 0.25);
        let q = [-1, 0, 1].map(i => `<g transform="translate(${-225 + (i + 1) * 170} 60)">${tileDot(110)}</g>`).join('');
        q += g(`<rect x="-64" y="-64" width="128" height="128" rx="14" fill="${B.road}"/>` + [0, 1, 2].map(i => `<rect x="${-46 + i * 36}" y="-50" width="22" height="100" fill="#fff"/>`).join(''), { x: -172, y: -120, o: a1, s: 1.2 }) + g(ctext(-172, -14, 'おうだんほどう', { size: 26, w: 900 }), { o: a1 });
        q += g(`<rect x="-64" y="-64" width="128" height="128" rx="14" fill="#f4f1ea"/>` + [0, 1, 2, 3].map(i => `<rect x="${-50 + i * 25}" y="${30 - i * 25}" width="${100 - i * 25}" height="25" fill="${['#a8a398', '#b5b0a5', '#c2bdb2', '#cfcabf'][i]}"/>`).join(''), { x: 0, y: -120, o: a2, s: 1.2 }) + g(ctext(0, -14, 'かいだん', { size: 26, w: 900 }), { o: a2 });
        q += g(`<rect x="-64" y="-64" width="128" height="128" rx="14" fill="#f4f1ea"/><rect x="-50" y="-30" width="30" height="80" rx="6" fill="${C.blueUi}"/><rect x="20" y="-30" width="30" height="80" rx="6" fill="${C.blueUi}"/><path d="M -20 0 l 18 10 l -18 10 Z M 20 0 l -18 10 l 18 10 Z" fill="${C.ochre}"/>`, { x: 172, y: -120, o: a3, s: 1.2 }) + g(ctext(172, -14, 'かいさつ', { size: 26, w: 900 }), { o: a3 });
        p += g(clip('lk2', q) + cap('てんの さきに なにが ある？'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = strip(-330, -50, 6, 110, tileLine);
        q += g(`<rect x="-30" y="-30" width="60" height="96" rx="24" fill="${CH.shirtB}"/><rect x="-24" y="50" width="20" height="40" rx="9" fill="${CH.skin}"/><rect x="4" y="50" width="20" height="40" rx="9" fill="${CH.skin}"/><g transform="translate(0 -80) scale(0.62)"><circle cx="-88" cy="8" r="16" fill="${CH.skin}"/><circle cx="88" cy="8" r="16" fill="${CH.skin}"/><circle r="90" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/><circle cx="-34" cy="4" r="10" fill="${CH.line}"/><circle cx="34" cy="4" r="10" fill="${CH.line}"/><path d="M -14 44 Q 0 58 14 44" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`, { x: -60, y: -60, o: 1 - prog(t, c3b - 0.2, 0.3) });
        q += g(bikeIcon(), { x: -90, y: -40, s: 1.1, o: prog(t, c3b - 0.1, 0.3) }) + g(`<rect x="-50" y="-70" width="100" height="90" rx="8" fill="#c79a5b" stroke="#8a6a3a" stroke-width="6"/><path d="M -50 -40 h 100 M 0 -70 v 90" stroke="#8a6a3a" stroke-width="5"/>`, { x: 150, y: 20, o: prog(t, c3b + 0.4, 0.3) });
        q += g(batsu(60), { x: 180, y: -190, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) });
        const cp = t < c3b - 0.1 ? 'うえで たちどまらない' : 'ものを おかない';
        p += g(clip('lk3', q) + cap(cp, C.red), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<g transform="translate(0 -70) scale(1.3)"><circle cx="-88" cy="8" r="16" fill="${CH.skin}"/><circle cx="88" cy="8" r="16" fill="${CH.skin}"/><circle r="90" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/><path d="M -48 6 q 14 10 28 0 M 20 6 q 14 10 28 0" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/><circle cx="-54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><circle cx="54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><path d="M -12 48 h 24" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`;
        q += g(batsu(60), { x: 180, y: -190, o: prog(t, c4 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.6, 0.3))) });
        p += g(clip('lk4', q, '#fdf3d8') + cap('めを つぶって あるかない', C.red), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        const xx = -150 + ((t - c5) * 30);
        let q = strip(-330, 30, 6, 110, tileLine) + g(canePerson(t * 5), { x: xx, y: 120, s: 0.72 });
        p += g(clip('lk5', q) + cap('たいせつな みちしるべ', C.accent), { o: p5 });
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
    const pg = '「てんじブロックの きいろい でこぼこは、なんの ため？」へ';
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
