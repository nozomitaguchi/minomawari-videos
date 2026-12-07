// みのまわり図鑑 動画「どうして大人になると、背がのびなくなるの？」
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
const TOPIC = 'せの たかさ';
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
// みのまわり図鑑 動画「どうして おとなに なると、せが のびなく なるの？」（せの たかさ）
// 出どころ：everyday-trivia trivia/height-growth-plate.md、trivia/growing-taller.md（絵の見本：assets/figures-height.js）
// 色の約束：ほね＝クリーム、やわらかい いた（なんこつ）＝みずいろ、つぶ（さいぼう）＝あお、あたらしく できた ほね＝きいろ、のびる・のびた ぶん＝だいだい

// ---------- せの たかさの道具 ----------
const MS = { skin: '#f6d6bd', sick: '#f6d6bd', hair: '#3a2a22', cheek: '#f2a99a', sickCheek: '#f2a99a' };   // pface 用
const HB = {
  bone: '#fbf1de', boneLn: '#c9ad84', boneTx: '#8f6d3f', hole: '#ecd9b6',
  plate: '#a9dcf2', plateDk: '#2f8fbe', cell: '#58b0e6', cellDk: '#2c78b0',
  newBone: '#ffdf85', grow: '#f08a24', growDk: '#c8641a', growLt: '#ffe7cc',
  wall: '#f7ecd6', floor: '#dcc59c', floorDk: '#c9ae80', wood: '#e9cfa2', woodDk: '#8f6740',
  sil: '#ebe0cf', xbg: '#101827', xbone: '#e8eef6',
  skin: '#f6d6bd',
};
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const heartIcon = (s = 1, col = '#e8697f') => `<path transform="scale(${s})" d="M 0 18 C -34 -6 -22 -30 -8 -26 C -2 -24 0 -18 0 -18 C 0 -18 2 -24 8 -26 C 22 -30 34 -6 0 18 Z" fill="${col}"/>`;
// ギザギザの ふちの ことば（キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
// ---------- かんたんな 人の かお（まん中が 0,0、半径 r）----------
function pface(t, { r = 50, sick = 0, hair = 'short', eyes = null, mouth = null, look = [0, 0], glasses = false, hairCol = MS.hair, seed = 0 } = {}) {
  const k = r / 88, skin = MS.skin, ck = MS.cheek;
  const ey = eyes || 'open', mo = mouth || 'smile';
  let s = `<g transform="scale(${k})"><circle cx="-88" cy="8" r="15" fill="${skin}"/><circle cx="88" cy="8" r="15" fill="${skin}"/><circle r="88" fill="${skin}"/>`;
  if (hair === 'short') s += `<path d="M -92 6 Q -100 -70 -46 -94 Q 0 -112 50 -94 Q 100 -68 92 6 Q 84 -30 60 -46 Q 0 -66 -60 -46 Q -84 -30 -92 6 Z" fill="${hairCol}"/>`;
  else if (hair === 'bob') s += `<path d="M -98 56 Q -110 -82 -40 -98 Q 0 -110 44 -98 Q 110 -82 98 56 Q 92 -10 64 -44 Q 0 -70 -64 -44 Q -92 -10 -98 56 Z" fill="${hairCol}"/>`;
  else if (hair === 'baby') s += `<path d="M -16 -84 Q 0 -116 24 -94 Q 6 -96 4 -80 Z" fill="${hairCol}"/>`;
  else if (hair === 'tot') s += `<path d="M -70 -52 Q -40 -100 0 -98 Q 44 -100 70 -52 Q 30 -74 -10 -70 Q -44 -70 -70 -52 Z" fill="${hairCol}"/><path d="M -10 -92 Q 4 -122 28 -100 Q 10 -100 8 -86 Z" fill="${hairCol}"/>`;
  s += `<circle cx="-52" cy="30" r="13" fill="${ck}" opacity="0.75"/><circle cx="52" cy="30" r="13" fill="${ck}" opacity="0.75"/>`;
  s += chEyes(0, 6, 32, t, ey, look, seed);
  s += chMouth(0, 40, t, mo, 0);
  if (glasses) s += `<circle cx="-32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><circle cx="32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><path d="M -7 4 L 7 4" stroke="${CH.line}" stroke-width="5"/>`;
  return s + `</g>`;
}
// おとな（あしもとが 0,0、あたまの てっぺんまでが h）
function grownup(t, { h = 600, look = [0, 0], eyes = 'open', mouth = 'smile', shirt = '#6f93b8', pants = '#4a5568', hair = 'short', glasses = true, seed = 5 } = {}) {
  const k = h / 612;
  const arm = (x, a) => `<g transform="translate(${x} -458) rotate(${a})"><rect x="-22" y="0" width="44" height="206" rx="22" fill="${shirt}"/><circle cx="0" cy="212" r="22" fill="${HB.skin}"/></g>`;
  return `<g transform="scale(${k})">
    <rect x="-64" y="-270" width="58" height="262" rx="24" fill="${pants}"/><rect x="6" y="-270" width="58" height="262" rx="24" fill="${pants}"/>
    <path d="M -74 -24 Q -74 -2 -50 -2 L -4 -2 Q -2 -20 -10 -28 Z" fill="#5a4636"/><path d="M 74 -24 Q 74 -2 50 -2 L 4 -2 Q 2 -20 10 -28 Z" fill="#5a4636"/>
    ${arm(-102, 6)}${arm(102, -6)}
    <rect x="-88" y="-478" width="176" height="244" rx="46" fill="${shirt}"/>
    <rect x="-18" y="-500" width="36" height="40" fill="${HB.skin}"/>
    <path d="M -30 -478 Q 0 -452 30 -478 Z" fill="${HB.skin}"/>
    <g transform="translate(0 -538)">${pface(t, { r: 66, hair, glasses, eyes, mouth, look, seed })}</g>
  </g>`;
}
// へやの かべと ゆか
function room(FY) {
  return `<rect width="1920" height="1080" fill="${HB.wall}"/>` +
    `<rect x="0" y="${FY}" width="1920" height="${1080 - FY}" fill="${HB.floor}"/><rect x="0" y="${FY}" width="1920" height="12" fill="${HB.floorDk}"/>` +
    `<g transform="translate(260 300)"><rect x="-150" y="-130" width="300" height="260" rx="14" fill="#cfe8f6" stroke="#fff" stroke-width="16"/><path d="M 0 -130 L 0 130 M -150 0 L 150 0" stroke="#fff" stroke-width="10"/><circle cx="-80" cy="-70" r="26" fill="#fff" opacity="0.8"/><circle cx="-50" cy="-78" r="32" fill="#fff" opacity="0.8"/><circle cx="-18" cy="-68" r="24" fill="#fff" opacity="0.8"/></g>`;
}
// せいくらべの いた（まん中が x、あしもとが FY）
function board(x, FY, h = 700, w = 160) {
  let s = `<rect x="${x - w / 2}" y="${FY - h}" width="${w}" height="${h}" rx="10" fill="${HB.wood}" stroke="${HB.woodDk}" stroke-width="6"/>`;
  for (let i = 1; i * 50 < h - 10; i++) s += `<line x1="${x - w / 2 + 3}" y1="${FY - i * 50}" x2="${x - w / 2 + (i % 2 ? 20 : 34)}" y2="${FY - i * 50}" stroke="${HB.woodDk}" stroke-width="4" opacity="0.7"/>`;
  return s;
}
// いたの しるし（よこの せんと ことば）
function bmark(x, y, str, t, st, { col = C.accent, w = 160, below = false, end = 1e9, size = 30 } = {}) {
  const k = prog(t, st, 0.3), o = Math.min(k, 1 - prog(t, end - 0.3, 0.3)); if (o <= 0) return '';
  return g(`<line x1="${x - w / 2 + 8}" y1="${y}" x2="${x - w / 2 + 8 + (w - 16) * eo(k)}" y2="${y}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>` + ctext(x + 14, y + (below ? size : -size * 0.87), str, { size, w: 900, fill: col }), { o });
}

// よこむきの ながい ほね（まん中が 0,0）。H: はしまでの 半分の ながさ。k: はしの ふくらみの ながさ。pt: やわらかい いたの あつさ（0 で なし）。
//   scar: いたの あとの せん（0〜1）。dots: いたの 中の つぶ（0=なし、1=うごく）。pulse: いたを ひからせる（0〜1）
function boneH(H, { a = 46, e = 92, k = 120, pt = 22, scar = 0, dots = -1, t = 0, pulse = 0 } = {}) {
  const P = H - k - pt;   // じくの はし
  const fl = Math.min(210, P * 0.6);
  const shaft = `M ${-P} ${-e} C ${-P + fl * 0.43} ${-e} ${-P + fl * 0.57} ${-a} ${-P + fl} ${-a} L ${P - fl} ${-a} C ${P - fl * 0.57} ${-a} ${P - fl * 0.43} ${-e} ${P} ${-e} L ${P} ${e} C ${P - fl * 0.43} ${e} ${P - fl * 0.57} ${a} ${P - fl} ${a} L ${-P + fl} ${a} C ${-P + fl * 0.57} ${a} ${-P + fl * 0.43} ${e} ${-P} ${e} Z`;
  const knob = sd => {
    const x0 = sd * (P + pt), X = sd * H, q = k / 120;
    return `M ${x0} ${-e} C ${x0 + sd * 40 * q} ${-e * 1.26} ${X + sd * 10 * q} ${-e * 1.09} ${X} ${-e * 0.42} C ${X - sd * 4 * q} ${-e * 0.13} ${X - sd * 24 * q} ${-e * 0.09} ${X - sd * 24 * q} 0 C ${X - sd * 24 * q} ${e * 0.09} ${X - sd * 4 * q} ${e * 0.13} ${X} ${e * 0.42} C ${X + sd * 10 * q} ${e * 1.09} ${x0 + sd * 40 * q} ${e * 1.26} ${x0} ${e} Z`;
  };
  const sw = Math.max(3, e * 0.065);
  let s = '';
  // やわらかい いた
  if (pt > 0.5) [-1, 1].forEach(sd => {
    const x = sd > 0 ? P : -P - pt;
    if (pulse > 0) s += `<rect x="${x - 10}" y="${-e - 12}" width="${pt + 20}" height="${e * 2 + 24}" rx="10" fill="${HB.plateDk}" opacity="${0.35 * pulse}" filter="url(#soft)"/>`;
    s += `<rect x="${x}" y="${-e}" width="${pt}" height="${e * 2}" fill="${HB.plate}" stroke="${HB.plateDk}" stroke-width="${sw * 0.7}"/>`;
    if (dots >= 0 && pt > 14) for (let i = 0; i < 6; i++) {
      const y = -e + (i + 0.5) * (e * 2 / 6), r = Math.min(pt * 0.28, 10) * (1 + 0.25 * dots * Math.sin(t * 7 + i * 1.7 + sd));
      s += `<ellipse cx="${x + pt / 2}" cy="${y}" rx="${r * 1.25}" ry="${r * 0.8}" fill="${mix(HB.cell, '#9aa7b4', 1 - clamp(dots))}"/>`;
    }
  });
  s += `<path d="${shaft}" fill="${HB.bone}" stroke="${HB.boneLn}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  s += `<path d="${knob(-1)}" fill="${HB.bone}" stroke="${HB.boneLn}" stroke-width="${sw}" stroke-linejoin="round"/><path d="${knob(1)}" fill="${HB.bone}" stroke="${HB.boneLn}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  s += `<path d="M ${-P + fl + 10} ${-a * 0.55} L ${P - fl - 10} ${-a * 0.55}" stroke="#fff" stroke-width="${a * 0.2}" stroke-linecap="round" opacity="0.8"/>`;
  if (scar > 0) [-1, 1].forEach(sd => { const x = sd * (P + pt / 2); s += `<line x1="${x}" y1="${-e + 8}" x2="${x}" y2="${e - 8}" stroke="${HB.boneLn}" stroke-width="${sw * 0.8}" stroke-dasharray="${sw * 2} ${sw * 2}" opacity="${scar}"/>`; });
  return s;
}
const plateX = (H, k = 120, pt = 22) => H - k - pt / 2;

// たって いる ひとの かげと、たてに つみかさなった ほね（あしもとが 0,0、たかさ Hh）。
//   v = { sil, skull, spine, leg }：それぞれ 0〜1 で あらわれる。hl = { spine, leg }：だいだいに ひかる（0〜1）
function skeleton(Hh, t, v = {}, hl = {}) {
  const u = Hh / 600, sil = v.sil ?? 1;
  let s = `<g transform="scale(${u})">`;
  // かげ
  s += `<g opacity="${sil}" fill="${HB.sil}"><circle cx="0" cy="-538" r="62"/><rect x="-22" y="-486" width="44" height="30"/>` +
    `<rect x="-92" y="-470" width="184" height="226" rx="50"/>` +
    `<g transform="translate(-92 -448) rotate(10)"><rect x="-22" y="0" width="44" height="216" rx="22"/></g><g transform="translate(92 -448) rotate(-10)"><rect x="-22" y="0" width="44" height="216" rx="22"/></g>` +
    `<rect x="-78" y="-272" width="70" height="272" rx="30"/><rect x="8" y="-272" width="70" height="272" rx="30"/></g>`;
  const B = (inner, k, glow = 0) => k <= 0 ? '' : `<g opacity="${clamp(k)}">${glow > 0 ? `<g opacity="${glow}" filter="url(#soft)" stroke="${HB.grow}" stroke-width="22" fill="${HB.grow}">${inner}</g>` : ''}<g fill="${HB.bone}" stroke="${HB.boneLn}" stroke-width="5" stroke-linejoin="round">${inner}</g></g>`;
  const vb = (x, y0, y1, w) => { const r = w * 0.62; return `<rect x="${x - w / 2}" y="${y0 + r * 0.6}" width="${w}" height="${y1 - y0 - r * 1.2}"/><circle cx="${x - r * 0.62}" cy="${y0 + r}" r="${r}"/><circle cx="${x + r * 0.62}" cy="${y0 + r}" r="${r}"/><circle cx="${x - r * 0.62}" cy="${y1 - r}" r="${r}"/><circle cx="${x + r * 0.62}" cy="${y1 - r}" r="${r}"/><rect x="${x - w / 2 + 2.5}" y="${y0 + r}" width="${w - 5}" height="${y1 - y0 - r * 2}" stroke="none"/>`; };
  // あしの ほね（ふともも・すね・かかと）
  let leg = '';
  [-43, 43].forEach(x => { leg += vb(x, -262, -142, 22) + vb(x, -138, -26, 19) + `<rect x="${x - 26}" y="-22" width="52" height="18" rx="8"/>`; });
  s += B(`<path d="M -78 -300 Q 0 -318 78 -300 L 60 -258 Q 0 -246 -60 -258 Z"/>`, v.leg ?? 1, 0);   // こつばん
  s += B(leg, v.leg ?? 1, hl.leg || 0);
  // せぼね
  let sp = '';
  for (let i = 0; i < 8; i++) { const y = -476 + i * 21.5; sp += `<rect x="-20" y="${y}" width="40" height="15" rx="5"/>`; }
  let disc = '';
  for (let i = 0; i < 8; i++) disc += `<rect x="-16" y="${-476 + i * 21.5 + 15.5}" width="32" height="5.5" rx="2.5" fill="#f2a9b4"/>`;
  s += B(sp, v.spine ?? 1, hl.spine || 0) + g(disc, { o: v.spine ?? 1 });
  // あたまの ほね
  const sk = `<rect x="-30" y="-506" width="60" height="30" rx="12"/><circle cx="0" cy="-540" r="54"/><rect x="-27" y="-504" width="54" height="14" rx="6" stroke="none"/>`;
  s += B(sk, v.skull ?? 1, 0) + g(`<ellipse cx="-20" cy="-532" rx="11" ry="13" fill="${HB.hole}"/><ellipse cx="20" cy="-532" rx="11" ry="13" fill="${HB.hole}"/>`, { o: v.skull ?? 1 });
  return s + `</g>`;
}

// あかちゃん（あしもとが 0,0、あたまの てっぺんまでが L）。hr: あたまの たかさ ÷ せの たかさ
function babyFig(L, t, { hr = 0.25, col = '#f3c15a', hair = 'baby', eyes = 'open', seed = 2 } = {}) {
  const r = L * hr / 2, top = -L, neck = top + r * 2 - 6, hip = -L * 0.34, bw = L * 0.19;
  const arm = (sd) => `<g transform="translate(${sd * bw * 0.86} ${neck + L * 0.06}) rotate(${sd * -12})"><rect x="${-L * 0.05}" y="0" width="${L * 0.1}" height="${L * 0.22}" rx="${L * 0.05}" fill="${col}"/><circle cx="0" cy="${L * 0.235}" r="${L * 0.05}" fill="${HB.skin}"/></g>`;
  const legp = (sd) => `<g transform="translate(${sd * bw * 0.5} ${hip - L * 0.02}) rotate(${sd * -7})"><rect x="${-L * 0.07}" y="0" width="${L * 0.14}" height="${L * 0.34}" rx="${L * 0.07}" fill="${col}"/></g>`;
  return arm(-1) + arm(1) + legp(-1) + legp(1) +
    `<rect x="${-bw}" y="${neck}" width="${bw * 2}" height="${hip - neck + L * 0.06}" rx="${bw * 0.6}" fill="${col}"/>` +
    `<path d="M ${-bw * 0.5} ${neck + 2} Q 0 ${neck + L * 0.07} ${bw * 0.5} ${neck + 2}" fill="none" stroke="#fff" stroke-width="${L * 0.014}" stroke-linecap="round" opacity="0.85"/>` +
    g(pface(t, { r, hair, eyes, seed }), { y: top + r });
}

// 手の レントゲンの え（まん中が 0,0。1めもり = U px）。child: ゆびの ほねの はしに すきま。ring: すきまに わ（0〜1）。plate: すきまを みずいろに（0〜1）
function handX(child, t, { U = 3.4, ring = 0, plate = 0 } = {}) {
  const fingers = [[-30, 52, 3], [-14, 66, 3], [2, 70, 3], [18, 64, 3], [34, 40, 2]];
  let s = `<rect x="${-52 * U}" y="${-92 * U}" width="${104 * U}" height="${160 * U}" rx="26" fill="${HB.xbg}" stroke="#6b7a96" stroke-width="6"/>`;
  s += `<g transform="scale(${U})" fill="${HB.xbone}">`;
  const gap = (x, y, w) => (plate > 0 ? `<rect x="${x}" y="${y}" width="${w}" height="2.5" fill="${HB.plate}" opacity="${plate}"/>` : '') +
    (ring > 0 ? `<ellipse cx="${x + w / 2}" cy="${y + 1.25}" rx="${w * 0.95}" ry="4.6" fill="none" stroke="${HB.grow}" stroke-width="1.3" opacity="${ring}"/>` : '');
  // うでの ほね
  if (child) s += `<rect x="-26" y="48.5" width="16" height="19.5"/><rect x="-4" y="48.5" width="20" height="19.5"/><rect x="-26" y="40" width="16" height="6" rx="2.5"/><rect x="-4" y="40" width="20" height="6" rx="2.5"/>` + gap(-26, 46, 16) + gap(-4, 46, 20);
  else s += `<path d="M -26 68 L -26 44 Q -26 40 -22 40 L -14 40 Q -10 40 -10 44 L -10 68 Z"/><path d="M -4 68 L -4 44 Q -4 40 0 40 L 12 40 Q 16 40 16 44 L 16 68 Z"/>`;
  // 手くびの 小さな ほね
  [[-20, 30], [-8, 28], [4, 28], [16, 30], [-14, 18], [0, 16], [12, 18]].forEach(([cx, cy], i) => { s += `<circle cx="${cx}" cy="${cy}" r="${child ? 3.2 + (i % 3) * 0.6 : 5}"/>`; });
  fingers.forEach(([fx, len, n], i) => {
    const ang = (i - 2) * 7 + (i === 4 ? 26 : 0);
    s += `<g transform="rotate(${ang} ${fx * 0.5} 10)">`;
    let yy = 8;
    const segs = [len * 0.45, ...(n === 3 ? [len * 0.3, len * 0.25] : [len * 0.55])];
    segs.forEach(sl => {
      s += `<rect x="${fx - 4}" y="${yy - sl + 1}" width="8" height="${sl - (child ? 8 : 1.5)}" rx="3"/>`;
      if (child) s += `<rect x="${fx - 4.5}" y="${yy - 4.5}" width="9" height="3.5" rx="1.5"/>` + gap(fx - 4.5, yy - 7, 9);
      yy -= sl;
    });
    s += `</g>`;
  });
  return s + `</g>`;
}

const OPTS = [['①', 'からだが おもく なって、ほねが のびられないから'], ['②', 'ほねを のばす えいようを、つかいきるから'], ['③', 'ほねを のばす ばしょが、なくなるから']];

// 1. つかみ：こどもは まいとし のびる。おとうさんは きょねんと おなじ
SCENES.push({
  id: 'hook',
  draw(t) {
    const FY = 820, BX = 960;
    let out = room(FY) + topBadge();
    out += board(BX, FY, 700);
    // おねえちゃん：4さい → 5さい → 6さい
    const d0 = cueE(0) - cue(0), ages = [[0.60, '4さい'], [0.72, '5さい'], [0.84, '6さい']];
    const st = i => cue(0) + d0 * (0.1 + i * 0.36);
    let s = ages[0][0];
    ages.forEach(([v], i) => { if (i) s = lerp(s, v, back(prog(t, st(i) - 0.4, 0.5))); });
    ages.forEach(([v, str], i) => { out += bmark(BX, FY - 452 * v, str, t, st(i), { col: i === 2 ? HB.growDk : C.accent }); });
    out += kidShow('S', t, 716, FY, { s, start: 0.2, n: 0, bubble: false, look: [6, -3] });
    const gk = prog(t, cue(0) + d0 * 0.9, 0.5);
    if (gk > 0) out += g(arrow2(540, FY - 452 * 0.60 + 6, 540, FY - 452 * 0.60 + 6 - (452 * 0.24 + 40) * eo(gk), HB.grow, 14) + ctext(430, FY - 452 * 0.72, 'ぐんぐん', { size: 44, w: 900, fill: HB.growDk }), { o: gk });
    // おとうさん：きょねんと ことしの しるしが おなじ
    const d1 = cueE(1) - cue(1), FT = 600;
    out += pop(grownup(NOW.t, { h: FT, look: [-5, 0] }), t, cue(1) - 0.3, 1210, FY, { d: 0.45 });
    out += bmark(BX, FY - FT, 'きょねん', t, cue(1) + d1 * 0.42, { col: C.redUi });
    out += bmark(BX, FY - FT, 'ことし', t, cue(1) + d1 * 0.68, { col: C.redUi, below: true });
    out += burst(1500, 200, 'おなじ！', t, cue(1) + d1 * 0.82, { col: C.redUi, size: 54, shake: t > cue(3) ? 1.5 : 0 });
    // おとうと
    out += kidShow('B', t, 1500, FY, { s: 0.62, start: cue(2) - 0.7, n: 1, bubble: false, look: [-6, -8] });
    out += talkBubble('B', 1610, 420, 1506, FY - 382 * 0.62 - 4);
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 0.5, 1760, 420);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして おとなに なると、</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${HB.growDk}">せ</tspan>が のびなく なるの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = g(boneH(300, { a: 22, e: 44, k: 58, pt: 12 }), { x: -260 }) + arrow2(110, 0, 200, 0, C.ochre, 12) + g(boneH(300, { a: 22, e: 44, k: 58, pt: 0, scar: 1 }), { x: 560 });
      out += pop(g(ic, { x: -150 }), t, t0 + 1.8, 960, 760, { s: 0.8 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうしてだと おもう？', { size: 72, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // 小さな え：せいくらべの いたと「？」
    const ic = board(0, 150, 300, 110) + `<line x1="-46" y1="-60" x2="46" y2="-60" stroke="${C.redUi}" stroke-width="7" stroke-linecap="round"/><line x1="-46" y1="-48" x2="46" y2="-48" stroke="${C.redUi}" stroke-width="7" stroke-linecap="round"/>` + text(110, -110, '？', { size: 100, w: 900, fill: C.ochre });
    out += pop(ic, t, cue(0) + 0.6, 1660, 330);
    out += kidShow('S', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 640, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. せの たかさは、ほねの つみかさね
SCENES.push({
  id: 'stack',
  draw(t) {
    const FY = 800, Hh = 590, top = FY - Hh, SX = 1010;
    let out = paperBg() + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    // あたまの てっぺんと かかとの せん
    const l1 = prog(t, cue(0) + d0 * 0.32, 0.5), l2 = prog(t, cue(0) + d0 * 0.6, 0.5);
    const dash = (y, k) => k <= 0 ? '' : `<line x1="130" y1="${y}" x2="${130 + 1040 * eo(k)}" y2="${y}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="18 14" stroke-linecap="round"/>`;
    out += dash(top, l1) + dash(FY, l2);
    out += kidShow('S', t, 330, FY, { s: Hh / 452, start: 0.15, n: 0, bubble: false, enter: 'pop' });
    out += lab(720, top, 'あたまの てっぺん', l1, { col: C.blueUi, size: 38 }) + lab(720, FY, 'かかと', l2, { col: C.blueUi, size: 38 });
    const ak = prog(t, cue(0) + d0 * 0.75, 0.6);
    if (ak > 0) {
      const m = (top + FY) / 2, hl = (Hh / 2 - 60) * eo(ak);
      out += g(arrow2(720, m, 720, m - hl, C.blueUi, 10) + arrow2(720, m, 720, m + hl, C.blueUi, 10), { o: ak });
      out += lab(720, m, 'せの たかさ', ak, { col: C.blueUi, size: 46, fill: C.blueSoft });
    }
    // ほねの つみかさね
    const sv = prog(t, cue(1) - 0.4, 0.5);
    const v = { sil: sv, skull: prog(t, cue(1) + d1 * 0.02, 0.4), spine: prog(t, cue(1) + d1 * 0.34, 0.4), leg: prog(t, cue(1) + d1 * 0.56, 0.4) };
    const hk = prog(t, cue(2) + d2 * 0.42, 0.5), pu = hk * (0.55 + 0.35 * Math.sin(t * 5));
    out += g(skeleton(Hh, t, v, { leg: pu, spine: pu }), { x: SX, y: FY });
    const oc = hk > 0.5 ? HB.growDk : HB.boneTx;
    out += tag(SX + 50, top + 62, 1400, top + 62, 'あたまの ほね', v.skull, { col: HB.boneTx });
    out += tag(SX + 26, FY - 392, 1360, FY - 392, 'せぼね', v.spine, { col: oc });
    out += tag(SX + 60, FY - 150, 1390, FY - 150, 'あしの ほね', v.leg, { col: oc });
    if (hk > 0) {
      const up = y => arrow2(1180, y, 1180, y - 46, HB.grow, 9) + arrow2(1180, y, 1180, y + 46, HB.grow, 9);
      out += g(`<path d="M 1590 ${FY - 392} Q 1640 ${FY - 392} 1640 ${FY - 330} L 1640 ${FY - 212} Q 1640 ${FY - 150} 1590 ${FY - 150}" fill="none" stroke="${HB.grow}" stroke-width="7" stroke-linecap="round"/>`, { o: hk });
      out += pop(badge('ながく なる', { fill: HB.grow, size: 42 }), t, cue(2) + d2 * 0.42 + 0.2, 1740, FY - 271);
    }
    return out;
  },
});

// 4. ほねの どこが のびる？（まん中では なく、はしの ちかくの やわらかい いた）
SCENES.push({
  id: 'plate',
  draw(t) {
    const CX = 960, CY = 470, H0 = 680, LY = 225, BP = { a: 53, e: 106, k: 138 };
    let out = paperBg() + topBadge();
    const d3 = cueE(3) - cue(3);
    const gk = eio(prog(t, cue(3) + d3 * 0.3, 2.4)), H = H0 + 60 * gk;
    const pk = prog(t, cue(2) + 0.3, 0.5);
    const bk = prog(t, 0.2, 0.5);
    // はじめの ながさ
    if (gk > 0.01) out += [-1, 1].map(sd => `<line x1="${CX + sd * H0}" y1="${CY - 175}" x2="${CX + sd * H0}" y2="${CY + 175}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="12 12" opacity="0.7"/>`).join('');
    out += g(boneH(H, { ...BP, pt: 30 * pk, pulse: pk * (t < cue(3) ? 0.6 + 0.4 * Math.sin(t * 5) : 0.3) }), { x: CX, y: CY, o: bk, s: lerp(0.9, 1, eo(bk)) });
    out += lab(CX, LY, 'あしの ほね', win(t, 0.5, cue(1) - 0.2, 0.3), { col: HB.boneTx, size: 46 });
    // 「？」
    const qo = win(t, cue(0) + 0.5, cue(1) + 0.2, 0.3);
    if (qo > 0) out += [[CX - 590, CY + 215], [CX, CY + 170], [CX + 590, CY + 215]].map(([x, y], i) => g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x, y: y + Math.sin(t * 3 + i) * 8, o: qo * prog(t, cue(0) + 0.5 + i * 0.3, 0.3) })).join('');
    // まん中では ない
    const mo = win(t, cue(1) + 0.1, cue(2) + 0.1, 0.3);
    if (mo > 0) {
      out += g(`<ellipse cx="${CX}" cy="${CY}" rx="260" ry="126" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="20 14"/>`, { o: mo });
      const ck = prog(t, cue(1) + 0.9, 0.3);
      out += g(cross(0, 0, 1.1), { x: CX, y: CY, o: mo * ck, s: lerp(1.5, 1, eo(ck)) });
      out += lab(CX, LY, 'まんなかでは ない', mo * prog(t, cue(1) + 0.9, 0.3), { col: C.red, size: 46 });
    }
    // やわらかい いた
    const P = plateX(H, 138, 30);
    const to = prog(t, cue(2) + 1.0, 0.4);
    out += tag(CX - P, CY - 110, CX - P - 40, LY, 'やわらかい いた', to, { col: HB.plateDk, size: 44 });
    out += tag(CX + P, CY - 110, CX + P + 40, LY, 'やわらかい いた', to, { col: HB.plateDk, size: 44 });
    out += lab(CX, LY, 'うすい', win(t, cue(2) + 1.6, cue(3) - 0.1, 0.3), { col: HB.plateDk, size: 40, fill: C.blueSoft });
    // ここで ながく なる
    const go = prog(t, cue(3) + d3 * 0.3, 0.4);
    if (go > 0) {
      [-1, 1].forEach(sd => { const x = CX + sd * (P + 30); out += g(arrow2(x, CY + 172, x + sd * (70 + 50 * gk), CY + 172, HB.grow, 14), { o: go }); });
      out += pop(badge('ここで ながく なる', { fill: HB.grow, size: 46 }), t, cue(3) + d3 * 0.3 + 0.2, CX, LY);
    }
    // おねえちゃん
    out += kidShow('S', t, 600, 852, { s: 0.5, start: cue(4) - 0.8, n: 0, bubble: false, look: [6, -6] });
    out += talkBubble('S', 1060, 704, 600 + 50, 852 - 360 * 0.5, 48);
    return out;
  },
});

// 5. いたの 中：つぶが ふえて コインの ように ならび、まん中に ちかい ほうから ほねに いれかわる
const CZ = { x0: 560, x1: 1160, y0: 150, y1: 830, pt: 300, pb: 600 };
function coin(x, y, k = 1, col = HB.cell, o = 1) {
  if (k <= 0.02 || o <= 0.01) return '';
  return `<g opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="${40 * k}" ry="${15 * k}" fill="${col}" stroke="${mix(col, '#1c3f66', 0.45)}" stroke-width="4"/><ellipse cx="${x}" cy="${y}" rx="${10 * k}" ry="${5 * k}" fill="${mix(col, '#1c3f66', 0.4)}"/></g>`;
}
SCENES.push({
  id: 'coins',
  draw(t) {
    let out = paperBg() + topBadge();
    const { x0, x1, y0, y1, pt, pb } = CZ, cxm = (x0 + x1) / 2;
    const zo = prog(t, cue(0) + 0.5, 0.6);
    // 左上：ほねと むしめがね
    const ins = prog(t, 0.2, 0.4);
    out += g(boneH(600, { pt: 26 }), { x: 290, y: 290, s: 0.34, o: ins });
    const lx = 290 + plateX(600, 120, 26) * 0.34;
    out += g(`<path d="M ${lx} ${290 - 62} L ${x0} ${y0 + 20} L ${x0} ${y0 + 420} L ${lx} ${290 + 62} Z" fill="${C.blueSoft}" opacity="0.7"/>`, { o: zo });
    out += g(`<circle cx="${lx}" cy="290" r="62" fill="none" stroke="${C.blueUi}" stroke-width="9"/><rect x="${lx - 8}" y="${290 + 60}" width="16" height="56" rx="8" fill="${C.ochre}" transform="rotate(30 ${lx} ${290 + 60})"/>`, { o: prog(t, cue(0) + 0.1, 0.3) });
    // 大きく した ところ
    if (zo > 0) {
      const dN = cueE(1) - cue(1);
      const grow1 = clamp((t - cue(1) - 0.5) / Math.max(1.5, dN - 1.2));
      const flow = Math.max(0, t - cue(3) - 0.6) * 0.8;
      let p = `<clipPath id="cz"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="28"/></clipPath><g clip-path="url(#cz)">`;
      p += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${pt - y0}" fill="${HB.bone}"/>`;
      p += `<rect x="${x0}" y="${pt}" width="${x1 - x0}" height="${pb - pt}" fill="${HB.plate}"/>`;
      p += `<rect x="${x0}" y="${pb}" width="${x1 - x0}" height="${y1 - pb}" fill="${HB.bone}"/>`;
      // あたらしく できた ほね（いたの すぐ下が きいろ）
      const nb = clamp(flow / 1.2);
      if (nb > 0) p += `<linearGradient id="nbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HB.newBone}"/><stop offset="1" stop-color="${HB.newBone}" stop-opacity="0"/></linearGradient><rect x="${x0}" y="${pb}" width="${x1 - x0}" height="${Math.min(150, 40 + flow * 20)}" fill="url(#nbg)" opacity="${nb}"/>`;
      // ほねの もよう（下へ ながれる）
      const scroll = flow * 34;
      for (let k = 0; k < 16; k++) {
        const x = x0 + 40 + rnd(k, 31) * (x1 - x0 - 80), y = pb + 24 + ((rnd(k, 32) * 220 + scroll) % 220);
        p += `<ellipse cx="${x}" cy="${y}" rx="${16 + rnd(k, 33) * 12}" ry="${9 + rnd(k, 34) * 6}" fill="${HB.hole}" opacity="${clamp((y - pb - 16) / 30)}"/>`;
      }
      for (let k = 0; k < 7; k++) p += `<ellipse cx="${x0 + 60 + rnd(k, 41) * (x1 - x0 - 120)}" cy="${y0 + 26 + rnd(k, 42) * 36}" rx="${16 + rnd(k, 43) * 10}" ry="${8 + rnd(k, 44) * 5}" fill="${HB.hole}"/>`;
      // つぶ（コイン）
      for (let i = 0; i < 6; i++) {
        const x = x0 + 60 + i * 96;
        const g1 = clamp(grow1 * 1.3 - rnd(i, 21) * 0.3);
        const c = 1 + 7 * g1 + Math.max(0, flow - rnd(i, 22) * 0.6);
        const n = Math.floor(c), fr = c - n;
        for (let j = Math.max(0, n - 12); j <= n; j++) {
          const y = pt + 26 + (c - j) * 34;
          if (y > pb + 110) continue;
          const conv = clamp((y - (pb - 26)) / 44);
          p += coin(x, y, j === n ? fr : 1, mix(HB.cell, HB.newBone, conv), 1 - clamp((y - pb - 50) / 50));
        }
      }
      p += `<line x1="${x0}" y1="${pt}" x2="${x1}" y2="${pt}" stroke="${HB.plateDk}" stroke-width="5"/><line x1="${x0}" y1="${pb}" x2="${x1}" y2="${pb}" stroke="${HB.plateDk}" stroke-width="5"/>`;
      p += `</g><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="28" fill="none" stroke="${C.blueUi}" stroke-width="9"/>`;
      p += ctext(cxm, y0 + 96, 'ほねの はしっこ', { size: 44, w: 900, fill: HB.boneTx });
      const bo = prog(t, cue(3) + 0.3, 0.4);
      p += g(`<rect x="${cxm - 200}" y="${y1 - 104}" width="400" height="76" rx="38" fill="${HB.bone}" opacity="0.9"/>` + ctext(cxm, y1 - 64, 'かたい ほね', { size: 44, w: 900, fill: HB.boneTx }), { o: bo });
      out += g(p, { o: zo });
      // 右の ことば
      const e3 = cue(3) - 0.1, e4 = cue(4) - 0.2;
      out += tag(x1 - 14, 330, 1450, 230, 'やわらかい いた', win(t, cue(0) + 1.4, e3, 0.3), { col: HB.plateDk });
      out += tag(x0 + 60 + 5 * 96 + 30, pt + 94, 1500, 440, 'つぶ（さいぼう）が ふえる', win(t, cue(1) + 0.6, e3, 0.3), { col: HB.cellDk, size: 40 });
      const co = win(t, cue(1) + dN * 0.55, e3, 0.3);
      if (co > 0) out += g([0, 1, 2, 3, 4].map(m => `<ellipse cx="0" cy="${-m * 14}" rx="46" ry="13" fill="${C.yellow}" stroke="#b98400" stroke-width="4"/>`).join('') + text(70, -28, 'コインを つんだ みたい', { size: 40, w: 900, anchor: 'start', fill: C.ink }), { x: 1260, y: 600, o: co });
      out += tag(x1 - 14, pb, 1500, 500, 'かたい ほねに いれかわる', win(t, cue(3) + 1.0, e4, 0.3), { col: HB.growDk, size: 40 });
      const mo = win(t, cue(3) + 0.4, e4, 0.3);
      if (mo > 0) out += g(arrow2(1260, 640, 1260, 760, HB.boneTx, 10) + text(1290, 700, 'ほねの まんなかの ほう', { size: 38, w: 900, anchor: 'start', fill: HB.boneTx }), { o: mo });
      // ほねが すこしずつ ながく なる
      const go = prog(t, cue(4) + 0.2, 0.5);
      if (go > 0) {
        const GX = 1520, GB = 770, Hg0 = 190, Hg = Hg0 + Math.min(70, Math.max(0, t - cue(4) - 0.6) * 9);
        let q = `<line x1="${GX - 150}" y1="${GB - Hg0 * 2}" x2="${GX + 150}" y2="${GB - Hg0 * 2}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="12 12"/>` + text(GX - 160, GB - Hg0 * 2, 'はじめ', { size: 34, w: 900, anchor: 'end', fill: C.muted });
        q += g(boneH(Hg, { a: 20, e: 42, k: 54, pt: 12 }), { x: GX, y: GB - Hg, r: 90 });
        if (Hg > Hg0 + 4) q += arrow2(GX + 120, GB - Hg0 * 2, GX + 120, GB - Hg * 2, HB.grow, 12) + text(GX + 150, GB - Hg0 - Hg, 'のびた', { size: 38, w: 900, anchor: 'start', fill: HB.growDk });
        q += ctext(GX + 20, 190, 'すこしずつ ながく なる', { size: 44, w: 900, fill: HB.growDk });
        out += g(q, { o: go });
      }
    }
    // おとうと
    out += kidShow('B', t, 150, 852, { s: 0.5, start: cue(2) - 0.8, n: 0, size: 42 });
    return out;
  },
});

// 6. いちばん はやく のびるのは あかちゃん（うまれた とき やく49センチ → 1さいで やく74センチ）
SCENES.push({
  id: 'baby',
  draw(t) {
    let out = paperBg() + topBadge();
    const K = 8.5, X0 = 420, L0 = 49 * K, L1 = 74 * K, Y0 = 280, Y1 = 618;
    const d1 = cueE(1) - cue(1);
    const a0 = prog(t, cue(0) + 0.3, 0.5), a1 = prog(t, cue(1) + d1 * 0.5, 0.5);
    out += pop(badge('あかちゃんの とき', { fill: C.accent, size: 44 }), t, cue(0) + 0.2, 1560, 130);
    // はかる だい（あしの いたと ものさし）
    const bed = (y, len, hh, o) => g(`<rect x="${X0}" y="${y + hh - 6}" width="${len + 50}" height="26" rx="8" fill="${HB.wood}" stroke="${HB.woodDk}" stroke-width="5"/>` +
      Array.from({ length: Math.floor((len + 30) / 85) + 1 }, (_, i) => `<line x1="${X0 + i * 85}" y1="${y + hh - 6}" x2="${X0 + i * 85}" y2="${y + hh + 8}" stroke="${HB.woodDk}" stroke-width="4"/>`).join('') +
      `<rect x="${X0 - 26}" y="${y - hh}" width="26" height="${hh * 2 + 20}" rx="8" fill="${HB.woodDk}"/>`, { o });
    out += bed(Y0, L0, 128, a0) + bed(Y1, L1, 190, a1);
    // のびた ぶん
    const gk = prog(t, cue(2) + 0.3, 0.8);
    if (gk > 0) out += `<rect x="${X0 + L0}" y="${Y1 - 176}" width="${(L1 - L0) * eo(gk)}" height="362" fill="${HB.growLt}"/>`;
    const dl = prog(t, cue(1) + d1 * 0.5 + 0.4, 0.5);
    if (dl > 0) out += `<line x1="${X0 + L0}" y1="${Y0 - 130}" x2="${X0 + L0}" y2="${lerp(Y0 - 130, Y1 + 170, eo(dl))}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="16 12" stroke-linecap="round"/>`;
    out += g(babyFig(L0, NOW.t, { hr: 0.25, col: '#f3c15a', hair: 'baby', eyes: 'closed' }), { x: X0, y: Y0, r: 90, o: a0, s: lerp(0.9, 1, eo(a0)) });
    out += g(babyFig(L1, NOW.t, { hr: 0.22, col: '#8fc4a8', hair: 'tot', eyes: 'open', seed: 6 }), { x: X0, y: Y1, r: 90, o: a1, s: lerp(0.9, 1, eo(a1)) });
    // ことば
    const t0 = prog(t, cue(1) + 0.2, 0.4);
    out += g(text(0, -34, 'うまれた とき', { size: 46, w: 900, anchor: 'start' }) + text(0, 36, 'やく 49センチ', { size: 60, w: 900, anchor: 'start', fill: C.blueUi }), { x: X0 + L0 + 60, y: Y0, o: t0 });
    out += g(text(0, -34, '1さい', { size: 46, w: 900, anchor: 'start' }) + text(0, 36, 'やく 74センチ', { size: 60, w: 900, anchor: 'start', fill: C.blueUi }), { x: X0 + L1 + 60, y: Y1, o: a1 });
    if (gk > 0) {
      const y = Y1 - 150;
      out += g(arrow2(X0 + L0 + 8, y, X0 + L0 + 8 + (L1 - L0 - 16) * eo(gk), y, HB.grow, 12), { o: gk });
      out += pop(badge('1ねんで やく24センチ のびる', { fill: HB.grow, size: 44 }), t, cue(2) + 0.9, X0 + L1 + 410, Y1 + 126);
    }
    return out;
  },
});

// 7. おとなに ちかづくと：あいず → つぶが ふえるのを やめる → いたが ぜんぶ ほねに → もう のびない
SCENES.push({
  id: 'close',
  draw(t) {
    const FY = 830;
    let out = paperBg() + topBadge();
    const d2 = cueE(2) - cue(2);
    const mv = eio(prog(t, cue(4) - 0.2, 0.9));     // さいごに ほねが 右上へ
    const Y0 = 450, CX = lerp(960, 1380, mv), CY = lerp(Y0, 330, mv), SC = lerp(1, 0.52, mv), H = 680, K = 138;
    const cl = eio(prog(t, cue(2) + 0.5, Math.max(2, d2 - 1.4)));   // いたが とじる
    const pt = 44 * (1 - cl), act = 1 - prog(t, cue(1) + 2.0, 0.7);
    const bk = prog(t, 0.2, 0.5);
    let b = boneH(H, { a: 53, e: 106, k: K, pt, dots: act, t, scar: prog(t, cue(2) + 0.5 + Math.max(2, d2 - 1.4) - 0.3, 0.4) * 0.9, pulse: t < cue(2) ? 0.3 : 0 });
    out += g(b, { x: CX, y: CY, s: SC * lerp(0.9, 1, eo(bk)), o: bk });
    const P = H - K - 22;   // いたの まん中（とじる まえ）
    out += lab(960, 200, 'こどもの ほね', win(t, 0.5, cue(1) - 0.1, 0.3), { col: HB.boneTx, size: 46 });
    out += tag(960 - P, Y0 + 110, 960 - P, 670, 'やわらかい いた', win(t, cue(0) + 0.8, cue(1) + 1.8, 0.3), { col: HB.plateDk });
    out += tag(960 + P, Y0 + 110, 960 + P, 670, 'やわらかい いた', win(t, cue(0) + 0.8, cue(1) + 1.8, 0.3), { col: HB.plateDk });
    // からだの あいず
    const so = win(t, cue(1) + 0.1, cue(2) + 0.6, 0.3);
    if (so > 0) {
      out += lab(960, 170, 'からだの あいず（ホルモン）', so, { col: C.redUi, size: 44 });
      for (let j = 0; j < 8; j++) {
        const sd = j % 2 ? 1 : -1, k = prog(t, cue(1) + 0.5 + Math.floor(j / 2) * 0.45, 1.3);
        if (k <= 0 || k >= 1) continue;
        const x = lerp(960 + sd * 60, 960 + sd * P, eio(k)), y = lerp(256, Y0 - 120, eio(k)) - Math.sin(k * Math.PI) * 30;
        out += g(`<circle r="24" fill="${C.yellow}" stroke="#b98400" stroke-width="4"/>` + text(0, 2, '！', { size: 34, w: 900 }), { x, y, o: so * Math.min(1, (1 - k) * 5) });
      }
      const fo = win(t, cue(1) + 2.2, cue(2) + 0.6, 0.3);
      out += lab(960 - P, 670, 'ふえるのを やめた', fo, { col: C.muted, size: 40 }) + lab(960 + P, 670, 'ふえるのを やめた', fo, { col: C.muted, size: 40 });
    }
    // ぜんぶ ほねに
    out += lab(960, 680, 'いたが ぜんぶ かたい ほねに', win(t, cue(2) + 1.2, cue(3) - 0.1, 0.3), { col: HB.growDk, size: 46 });
    // もう ながく ならない
    const no = win(t, cue(3) + 0.2, cue(4) - 0.2, 0.3);
    if (no > 0) {
      [-1, 1].forEach(sd => {
        const x = 960 + sd * (H + 20);
        out += g(arrow2(x, Y0, x + sd * 150, Y0, '#f6c28e', 18), { o: no });
        const ck = prog(t, cue(3) + 0.9, 0.3);
        out += g(cross(0, 0, 0.6), { x: x + sd * 80, y: Y0, o: no * ck, s: lerp(1.5, 1, eo(ck)) });
      });
      out += lab(960, 680, 'もう ながく ならない', no * prog(t, cue(3) + 0.9, 0.3), { col: C.red, size: 50 });
    }
    // だから おとなは のびない
    if (mv > 0) {
      out += lab(CX, CY + 120, 'いたが なくなった ほね', prog(t, cue(4) + 0.8, 0.4), { col: HB.boneTx, size: 40 });
      const FT = 560;
      out += g(board(820, FY, 680), { o: prog(t, cue(4) + 0.6, 0.4) });
      out += pop(grownup(NOW.t, { h: FT, look: [5, 0] }), t, cue(4) + 0.7, 560, FY, { d: 0.45 });
      out += bmark(820, FY - FT, 'きょねん', t, cue(4) + 1.3, { col: C.redUi });
      out += bmark(820, FY - FT, 'ことし', t, cue(4) + 1.8, { col: C.redUi, below: true });
      out += burst(1340, 640, 'せは のびない', t, cue(4) + 2.4, { col: C.redUi, size: 56 });
    }
    return out;
  },
});

// 8. 手の レントゲンの え：こどもは すきまの せん、おとなには ない
SCENES.push({
  id: 'xray', night: true,
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.night}"/>` + topBadge(true);
    const U = 3.85, PY = 118 + 92 * U, XC = 400, XA = 1520, NY = 780;
    const d1 = cueE(1) - cue(1);
    const ring = win(t, cue(1) + d1 * 0.35, cue(2) + 0.2, 0.3) * (0.6 + 0.4 * Math.sin(t * 6));
    const plate = t > cue(2) + 0.6 ? prog(t, cue(2) + 0.6, 0.5) * (0.55 + 0.45 * Math.sin((t - cue(2)) * 2.6)) : 0;
    const dim = 1 - 0.45 * win(t, cue(1) + 0.2, cue(3) - 0.2, 0.4);
    const dimC = 1 - 0.45 * prog(t, cue(3) + 0.1, 0.4);
    const i1 = prog(t, 0.3, 0.5), i2 = prog(t, 0.6, 0.5);
    out += g(handX(true, t, { U, ring, plate }), { x: XC, y: PY, o: dimC * i1, s: lerp(0.95, 1, eo(i1)) });
    out += g(handX(false, t, { U }), { x: XA, y: PY, o: dim * i2, s: lerp(0.95, 1, eo(i2)) });
    const c1 = cue(1) + d1 * 0.7, c3 = cue(3) + 0.4;
    out += pop(badge('こどもの て', { fill: '#3f6f8f', size: 40 }), t, 0.5, XC, NY, { end: c1 });
    out += pop(badge('こども：すきま あり', { fill: HB.growDk, size: 38 }), t, c1, XC, NY);
    out += pop(badge('おとなの て', { fill: '#3f6f8f', size: 40 }), t, 0.8, XA, NY, { end: c3 });
    out += pop(badge('おとな：すきま なし', { fill: C.accent, size: 38 }), t, c3, XA, NY);
    out += g(ctext(960, 300, 'くらべて みよう', { size: 56, w: 900, fill: '#f4efe2' }), { o: win(t, cue(0) + 0.6, cue(1) + 0.2, 0.3) });
    // すきまの せん
    const gx = XC + 2 * U, gy = PY + (-29.25) * U;
    out += tag(gx + 26, gy, 960, 230, 'すきまの せん', win(t, cue(1) + d1 * 0.35, cue(3) - 0.2, 0.3), { col: HB.growDk, size: 46 });
    // やわらかい いたは うつらない
    const po = win(t, cue(2) + 0.3, cue(3) - 0.2, 0.3);
    if (po > 0) {
      out += g(`<rect x="-300" y="-150" width="600" height="300" rx="28" fill="rgba(255,250,240,0.1)" stroke="#6b7a96" stroke-width="4"/>` +
        `<rect x="-200" y="-104" width="150" height="56" rx="14" fill="${HB.xbone}"/><rect x="-36" y="-108" width="30" height="64" fill="${HB.plate}" opacity="${0.25 + 0.75 * (0.5 + 0.5 * Math.sin((t - cue(2)) * 2.6))}" stroke="${HB.plateDk}" stroke-width="3" stroke-dasharray="8 6"/><rect x="8" y="-110" width="46" height="68" rx="14" fill="${HB.xbone}"/>` +
        text(80, -76, '← ここ', { size: 36, w: 900, anchor: 'start', fill: HB.plate }) +
        ctext(0, 20, 'やわらかい いたは', { size: 42, w: 900, fill: '#f4efe2' }) + ctext(0, 84, 'レントゲンに うつらない', { size: 42, w: 900, fill: HB.plate }), { x: 960, y: 480, o: po });
    }
    // おとなには ない
    const ao = prog(t, cue(3) + 0.4, 0.4);
    if (ao > 0) {
      const ax = XA + 2 * U;
      out += tag(ax - 26, gy, 960, 400, 'すきまが ない', ao, { col: C.accent, size: 46 });
      out += lab(960, 540, 'いたが ほねに いれかわったから', prog(t, cue(3) + 1.6, 0.4), { col: HB.boneTx, size: 40 });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['はしっこの いたで のびる', HB.plateDk], ['いたが ほねに いれかわる', HB.growDk], ['いたが なくなると のびない', C.redUi]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [okIcon(), 'きろくで、1ねんに なんセンチ のびたか くらべる', '', C.ink, cue(1)],
        [okIcon(), 'ほねの ひょうほんで、はしの ふくらみを さがす', '（あしの ながい ほねの りょうはし）', C.ink, cue(2)],
        [heartIcon(1.3), 'せの たかさは ひとそれぞれ', 'たかいほど よい、と いう ものでは ない', C.accent, cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 46, 900)));
      items.forEach(([icn, s, s2, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }) + (s2 ? text(64, 62, s2, { size: 36, w: 700, anchor: 'start', fill: C.muted }) : ''), t, st, 124, 350 + i * 150); });
      // 絵
      const PX = 1590, PYc = 500;
      let p = card(540, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      // ① きろくを くらべる
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = board(-70, 170, 400, 150);
        q += `<line x1="-136" y1="-40" x2="-4" y2="-40" stroke="${C.accent}" stroke-width="8" stroke-linecap="round"/>` + ctext(-58, -12, 'きょねん', { size: 26, w: 900, fill: C.accent });
        q += `<line x1="-136" y1="-130" x2="-4" y2="-130" stroke="${HB.growDk}" stroke-width="8" stroke-linecap="round"/>` + ctext(-58, -158, 'ことし', { size: 26, w: 900, fill: HB.growDk });
        q += `<path d="M 30 -130 L 54 -130 L 54 -40 L 30 -40" fill="none" stroke="${HB.grow}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + text(70, -100, 'なん', { size: 38, w: 900, anchor: 'start', fill: HB.growDk }) + text(70, -56, 'センチ？', { size: 38, w: 900, anchor: 'start', fill: HB.growDk });
        q += cap('1ねんごとに くらべる');
        p += g(q, { o: p1 });
      }
      // ② あしの ほねの はしの ふくらみ
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        let q = g(boneH(200, { a: 22, e: 46, k: 60, pt: 0 }), { y: -40, r: 90 });
        const pu = 0.6 + 0.4 * Math.sin(t * 5);
        q += `<circle cx="0" cy="-208" r="74" fill="none" stroke="${HB.grow}" stroke-width="8" stroke-dasharray="18 12" opacity="${pu}"/><circle cx="0" cy="128" r="74" fill="none" stroke="${HB.grow}" stroke-width="8" stroke-dasharray="18 12" opacity="${pu}"/>`;
        q += text(92, -208, 'ふくらみ', { size: 36, w: 900, anchor: 'start', fill: HB.growDk }) + text(92, 128, 'ふくらみ', { size: 36, w: 900, anchor: 'start', fill: HB.growDk });
        q += cap('はしの ふくらみを さがす');
        p += g(q, { o: p2 });
      }
      // ③ ひとそれぞれ
      const p3 = prog(t, cue(3) - 0.1, 0.3);
      if (p3 > 0) {
        let q = `<line x1="-230" y1="170" x2="230" y2="170" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
        q += g(sister(NOW.t, { eyes: 'smile' }), { x: -150, y: 170, s: 0.5 });
        q += g(grownup(NOW.t, { h: 300, shirt: '#e3a65a', pants: '#6a7a5a', glasses: false, hair: 'bob', seed: 3, eyes: 'smile' }), { x: 10, y: 170 });
        q += g(brother(NOW.t, { eyes: 'smile' }), { x: 160, y: 170, s: 0.5 });
        q += pop(heartIcon(2.2), t, cue(3) + 1.2, 150, -200);
        q += cap('ひとそれぞれ', C.accent);
        p += g(q, { o: p3 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    const es = 'くわしくは サイトの「ほねの はしっこの やわらかい いたの ひみつ」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, es, { size: fit(es, 1180, 34), w: 700, fill: '#d9e6dc' }), { x: 1020, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
