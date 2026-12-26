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
const TOPIC = 'トンボ';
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
// みのまわり図鑑 動画「トンボの めは、どうして あんなに おおきいの？」
// 出どころ：everyday-trivia trivia/dragonfly-eyes.md（絵の見本：assets/figures-theme4.js の dfe-、メモ：ideas/notes/dragonfly-eyes.md）
// 色の約束：ふくがん＝みどり、たんがん＝きいろ、みえる はんい＝うすい きいろ、えもの＝こい はいいろ、さきよみ＝むらさき
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const DF = { body: '#e0452f', bodyDk: '#b53422', thorax: '#c9682f', thoraxDk: '#9a4d20', eye: '#6aa84f', eyeDk: '#3f7a34', eyeLt: '#a9d48f', face: '#f0d98a', faceDk: '#c9a94a',
  wing: '#dff1fb', wingLn: '#8fb9cf', oc: '#f6b500', ocDk: '#c98f00', see: '#ffe27a', prey: '#4a4f55', sky: '#dff1fb', grass: '#a9d48f', grassDk: '#7fb86a', water: '#9fd0ea', pred: '#8a5cf0' };
const note = (str, t, start, end, fill, x, y = 150, maxW = 650) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 44 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.95"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const warnIcon = () => `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
const qMark = (x, y, t, o = 1, size = 150, col = C.ochre) => g(text(0, 0, '？', { size, w: 900, fill: col, extra: 'stroke="#fffaf0" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), { x, y: y + Math.sin(t * 3) * 8, o });
const titleLine = (inner, y, t, st, size = 108) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
const meadow = (gy = 800) => `<rect width="1920" height="1080" fill="${DF.sky}"/>` + cloud(1560, 190, 0.9) + cloud(380, 250, 0.6) + `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="${DF.grass}"/>` +
  Array.from({ length: 24 }, (_, i) => `<path d="M ${i * 84 + 20} ${gy + 4} q 6 -34 16 -44 q -2 24 6 44 Z" fill="${DF.grassDk}"/>`).join('');

// ---------- トンボ（よこから。右が まえ。むねの まん中が 0,0）。flap: はばたき(0 とまる/1 とぶ)、head: 頭の むき（度。+で 下むき）、legs: あし ----------
function wingSide(ang, len = 250, o = 0.85) {
  return `<g transform="rotate(${F1(ang)})" opacity="${o}"><path d="M 0 0 Q ${len * 0.4} -44 ${len} -22 Q ${len * 1.06} 0 ${len} 16 Q ${len * 0.4} 30 0 0 Z" fill="${DF.wing}" stroke="${DF.wingLn}" stroke-width="3"/>` +
    `<path d="M 6 -2 Q ${len * 0.5} -22 ${len * 0.98} -6 M ${len * 0.3} -20 L ${len * 0.34} 16 M ${len * 0.6} -27 L ${len * 0.62} 20" fill="none" stroke="${DF.wingLn}" stroke-width="2" opacity="0.8"/><rect x="${len * 0.84}" y="-24" width="${len * 0.08}" height="8" fill="${DF.bodyDk}" opacity="0.7"/></g>`;
}
function dragonfly(t, { flap = 0, head = 0, legs = true } = {}) {
  const f = flap ? Math.sin(t * 46) : 0, up = flap ? 22 * f : 0;
  let s = '';
  // おなか（しっぽ）
  s += `<path d="M -50 -14 L -430 -4 Q -446 4 -430 12 L -50 18 Z" fill="${DF.body}" stroke="${DF.bodyDk}" stroke-width="4" stroke-linejoin="round"/>`;
  for (let i = 1; i < 8; i++) s += `<line x1="${-50 - i * 47}" y1="${-13 + i * 1.2}" x2="${-50 - i * 47}" y2="${17 - i * 0.7}" stroke="${DF.bodyDk}" stroke-width="3"/>`;
  // はね（おく）
  s += g(wingSide(-128 - up, 250, 0.6), { x: -22, y: -34 }) + g(wingSide(-150 - up * 0.8, 230, 0.6), { x: -40, y: -30 });
  if (legs) s += `<path d="M 30 30 l 10 40 l -8 26 M 4 36 l 0 44 l -12 22 M -24 34 l -12 40 l -14 20" fill="none" stroke="${DF.thoraxDk}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  else s += `<path d="M 30 30 l 30 14 l 20 -8 M 4 36 l 26 18 l 22 -6 M -24 34 l 22 20 l 22 -2" fill="none" stroke="${DF.thoraxDk}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  // むね
  s += `<ellipse cx="0" cy="0" rx="72" ry="48" fill="${DF.thorax}" stroke="${DF.thoraxDk}" stroke-width="4"/><path d="M -30 -40 Q -10 0 -36 40 M 8 -44 Q 28 0 4 44" fill="none" stroke="${DF.thoraxDk}" stroke-width="5" opacity="0.6"/>`;
  // はね（てまえ）
  s += g(wingSide(-112 + up, 262), { x: -6, y: -40 }) + g(wingSide(-138 + up * 0.8, 240), { x: -28, y: -38 });
  // あたま（大きな 目）
  s += `<g transform="translate(66 -6) rotate(${F1(head)})"><ellipse cx="40" cy="10" rx="34" ry="34" fill="${DF.face}" stroke="${DF.faceDk}" stroke-width="4"/>` +
    `<ellipse cx="30" cy="-10" rx="40" ry="38" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="4"/><path d="M -8 -4 Q 30 6 68 -8 Q 60 26 30 28 Q 0 26 -8 -4 Z" fill="${DF.eyeLt}" opacity="0.55"/>` +
    `<ellipse cx="42" cy="-24" rx="12" ry="8" fill="#fff" opacity="0.75" transform="rotate(20 42 -24)"/><path d="M 60 30 q 10 6 6 14" fill="none" stroke="${DF.faceDk}" stroke-width="4" stroke-linecap="round"/></g>`;
  return s;
}
// トンボ（うえから。上が まえ。むねの まん中が 0,0）
function dragonflyTop(t, { sp = 1 } = {}) {
  const w = (y, len, a, o = 0.85) => [-1, 1].map(sd => `<g transform="translate(${sd * 20} ${y}) scale(${sd} 1) rotate(${a})" opacity="${o}"><path d="M 0 0 Q ${len * 0.4} -34 ${len} -18 Q ${len * 1.06} 0 ${len} 14 Q ${len * 0.4} 26 0 0 Z" fill="${DF.wing}" stroke="${DF.wingLn}" stroke-width="3"/><path d="M 6 -2 Q ${len * 0.5} -16 ${len * 0.98} -4" fill="none" stroke="${DF.wingLn}" stroke-width="2"/></g>`).join('');
  let s = `<path d="M -11 40 L -8 330 Q 0 344 8 330 L 11 40 Z" fill="${DF.body}" stroke="${DF.bodyDk}" stroke-width="4" stroke-linejoin="round"/>`;
  for (let i = 1; i < 7; i++) s += `<line x1="-10" y1="${40 + i * 42}" x2="10" y2="${40 + i * 42}" stroke="${DF.bodyDk}" stroke-width="3"/>`;
  s += w(-22, 250 * sp, -6) + w(16, 232 * sp, 8);
  s += `<ellipse cx="0" cy="0" rx="36" ry="58" fill="${DF.thorax}" stroke="${DF.thoraxDk}" stroke-width="4"/>`;
  s += `<ellipse cx="0" cy="-66" rx="26" ry="20" fill="${DF.face}" stroke="${DF.faceDk}" stroke-width="3"/><ellipse cx="-24" cy="-74" rx="27" ry="30" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="4"/><ellipse cx="24" cy="-74" rx="27" ry="30" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="4"/>` +
    `<ellipse cx="-30" cy="-84" rx="8" ry="6" fill="#fff" opacity="0.7"/><ellipse cx="18" cy="-84" rx="8" ry="6" fill="#fff" opacity="0.7"/>`;
  return s;
}
// トンボの かお（まえから。まん中が 0,0、よこ ±270、たて -200〜230）。hiC: ふくがんの ひかり、hiO: たんがんの ひかり
function dfFace(t, { hiC = 0, hiO = 0 } = {}) {
  let s = `<path d="M -20 -176 Q -60 -230 -80 -250 M 20 -176 Q 60 -230 80 -250" fill="none" stroke="${DF.thoraxDk}" stroke-width="7" stroke-linecap="round"/>`;
  s += `<path d="M -90 40 Q -100 200 0 226 Q 100 200 90 40 Z" fill="${DF.face}" stroke="${DF.faceDk}" stroke-width="6" stroke-linejoin="round"/><path d="M -52 150 Q 0 176 52 150" fill="none" stroke="${DF.faceDk}" stroke-width="7" stroke-linecap="round"/><path d="M -28 182 Q 0 200 28 182" fill="none" stroke="${DF.thoraxDk}" stroke-width="7" stroke-linecap="round"/>`;
  [-1, 1].forEach(sd => {
    s += `<g transform="translate(${sd * 132} -24) rotate(${sd * 14})">` + (hiC > 0 ? `<ellipse rx="158" ry="186" fill="${C.yellow}" opacity="${0.5 * hiC}" filter="url(#soft)"/>` : '') +
      `<ellipse rx="140" ry="170" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="7"/><path d="M -138 20 Q 0 70 138 20 Q 120 150 0 168 Q -120 150 -138 20 Z" fill="${DF.eyeLt}" opacity="0.5"/>`;
    for (let i = 0; i < 40; i++) { const a = rnd(i, 7 + sd) * 6.283, r = Math.sqrt(rnd(i, 9 + sd)) * 0.9; s += `<circle cx="${F1(Math.cos(a) * r * 132)}" cy="${F1(Math.sin(a) * r * 160)}" r="5" fill="${DF.eyeDk}" opacity="0.28"/>`; }
    s += `<ellipse cx="${-sd * 40}" cy="-86" rx="34" ry="22" fill="#fff" opacity="0.7" transform="rotate(${-sd * 30} ${-sd * 40} -86)"/></g>`;
  });
  // たんがん（3つ）
  s += `<path d="M -44 -150 Q 0 -196 44 -150 Q 30 -96 0 -84 Q -30 -96 -44 -150 Z" fill="${DF.thorax}" stroke="${DF.thoraxDk}" stroke-width="5" stroke-linejoin="round"/>`;
  [[0, -152], [-20, -122], [20, -122]].forEach(([x, y]) => { s += (hiO > 0 ? `<circle cx="${x}" cy="${y}" r="24" fill="${C.yellow}" opacity="${0.6 * hiO}" filter="url(#soft)"/>` : '') + `<circle cx="${x}" cy="${y}" r="11" fill="${DF.oc}" stroke="${DF.ocDk}" stroke-width="3"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#fff"/>`; });
  return s;
}
// 小さな 虫（えもの。右むき）
const bug = (t, s = 1) => `<g transform="scale(${s})"><ellipse cx="-4" cy="-12" rx="16" ry="${7 + Math.abs(Math.sin(t * 50)) * 5}" fill="#fff" stroke="#b9c3cc" stroke-width="2" opacity="0.9"/><ellipse rx="15" ry="9" fill="${DF.prey}"/><circle cx="15" cy="-2" r="7" fill="${DF.prey}"/></g>`;
// 六角形の レンズ（ふくがんを 大きく した ところ）
function hexLens(R, t) {
  const r = 46, h = r * Math.sqrt(3) / 2; let s = `<rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="${DF.eyeDk}"/>`;
  for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
    const x = i * r * 1.5, y = j * h * 2 + (i % 2 ? h : 0); if (Math.hypot(x, y) > R + r) continue;
    let d = ''; for (let k = 0; k < 6; k++) d += `${k ? 'L' : 'M'} ${F1(x + Math.cos(k * 60 * RAD) * (r - 4))} ${F1(y + Math.sin(k * 60 * RAD) * (r - 4))} `;
    const sh = 0.5 + 0.5 * Math.sin(t * 2 + i * 0.7 + j * 0.9);
    s += `<path d="${d}Z" fill="${mix(DF.eye, DF.eyeLt, 0.25 + 0.45 * sh)}"/><ellipse cx="${F1(x - 12)}" cy="${F1(y - 14)}" rx="11" ry="7" fill="#fff" opacity="${0.35 + 0.3 * sh}"/>`;
  }
  return s;
}
// ヨシの くき（トンボが とまる）
const reed = (x, y0, y1) => `<path d="M ${x} ${y1} Q ${x - 14} ${(y0 + y1) / 2} ${x + 6} ${y0}" fill="none" stroke="#7a9a4a" stroke-width="14" stroke-linecap="round"/><path d="M ${x - 4} ${y1 - 120} q -70 -50 -110 -150 q 70 40 110 110 Z" fill="#8fb35a"/>`;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = meadow(800) + topBadge();
    const DX = 500, DY = 430;
    out += reed(DX + 20, DY + 50, 830) + g(dragonfly(t, { flap: 0 }), { x: DX, y: DY + Math.sin(t * 1.6) * 3, s: 1.05 });
    // あたまを 大きく
    const zO = prog(t, cue(0) + 0.35 * (cueE(0) - cue(0)), 0.5), ZX = 1200, ZY = 420, ZR = 270;
    if (zO > 0) {
      const hi = win(t, cue(1) + 0.4 * (cueE(1) - cue(1)), cue(3) - 0.2, 0.3) * (0.7 + 0.3 * Math.sin(t * 5));
      out += g(`<line x1="${DX + 104}" y1="${DY - 40}" x2="${ZX - ZR + 30}" y2="${ZY - 60}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/><circle cx="${DX + 104}" cy="${DY - 12}" r="56" fill="none" stroke="${C.blueUi}" stroke-width="7"/>` +
        g(`<clipPath id="hkz"><circle r="${ZR - 6}"/></clipPath><circle r="${ZR}" fill="#fff" stroke="${C.blueUi}" stroke-width="12" filter="url(#shadow)"/><g clip-path="url(#hkz)"><rect x="-300" y="-300" width="600" height="600" fill="${DF.sky}"/>` + g(dfFace(t, { hiC: hi }), { y: -6, s: 0.86 }) + `</g>`, { x: ZX, y: ZY, s: lerp(0.85, 1, eo(zO)) }), { o: zO });
      const mO = win(t, cue(1) + 0.4 * (cueE(1) - cue(1)), cue(3) - 0.2, 0.3);
      out += tag(ZX - 230, 110, 'め', ZX - 130, ZY - 120, mO, { col: DF.eyeDk, size: 54 }) + tag(ZX + 230, 110, 'め', ZX + 130, ZY - 120, mO, { col: DF.eyeDk, size: 54 });
    }
    out += kidShow('S', t, 1730, 850, { s: 0.5, start: cue(2) - 1.0, n: 0, bubble: false });
    out += talkBubble('S', 1700, 500, 1730, 850 - KID_HEAD.S[0] * 0.5 - 6);
    out += qMark(1700, 300, t, win(t, cue(3) + 0.4, cueE(3) + 0.6, 0.3), 200);
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 210);
      out += titleLine(`トンボの <tspan fill="${DF.eyeDk}">め</tspan>は`, 360, t, t0 + 0.6);
      out += titleLine('どうして あんなに おおきいの？', 530, t, t0 + 1.1, 96);
      out += pop(g(dfFace(t), { s: 0.42 }), t, t0 + 1.7, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして めが おおきいの？', { size: 66, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'とびながら むしを つかまえる ため'], ['②', 'てきを こわがらせる ため'], ['③', 'あたまを かるく する ため']];
    const cur = curLine(), osz = Math.min(...opts.map(o => fit(o[1], 900, 54)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += pop(g(dfFace(t), { s: 0.34 }), t, 0.8, 1690, 230);
    out += kidShow('B', t, 1700, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 小さな 目が、何万個も あつまって いる
SCENES.push({
  id: 'compound',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const FX = 420, FY = 480, ZX = 1470, ZY = 450, ZR = 270, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d3 = cueE(3) - cue(3);
    out += g(dfFace(t, { hiC: win(t, cue(0) + 0.2, cue(1), 0.3) * 0.8 }), { x: FX, y: FY, s: 0.92 });
    out += note('ひとつの めでは ない', t, cue(0) + 0.5 * d0, cue(1) - 0.2, DF.eyeDk, 1380, 150);
    const zO = prog(t, cue(1) - 0.1, 0.5);
    if (zO > 0) {
      const [ex, ey] = [FX + 150, FY - 60];
      out += g(`<line x1="${ex + 34}" y1="${ey}" x2="${ZX - ZR}" y2="${ZY}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/><circle cx="${ex}" cy="${ey}" r="34" fill="none" stroke="${C.blueUi}" stroke-width="7"/>` +
        g(`<clipPath id="cpz"><circle r="${ZR - 6}"/></clipPath><circle r="${ZR}" fill="#fff" stroke="${C.blueUi}" stroke-width="12" filter="url(#shadow)"/><g clip-path="url(#cpz)">${hexLens(ZR, t)}</g>`, { x: ZX, y: ZY, s: lerp(0.85, 1, eo(zO)) }), { o: zO });
      out += tag(ZX - 120, ZY + 340, 'ちいさな レンズの ついた め', ZX - 46, ZY + 40, win(t, cue(1) + 0.3 * d1, cue(3) - 0.2, 0.3), { col: DF.eyeDk, size: 44 });
    }
    out += note('ちいさな めが たくさん あつまる', t, cue(1) + 0.5 * d1, cue(2) - 0.2, DF.eyeDk, 1380, 110);
    out += pop(badge('ふくがん', { fill: DF.eyeDk, size: 64, pad: 50 }), t, cue(2) + 0.3, 880, 180, { end: cue(3) - 0.2 });
    out += pop(card(540, 240) + ctext(0, -70, '1つの ふくがんに', { size: 40, w: 900, fill: C.muted }) + ctext(0, 2, 'やく 2まん8せんこ', { size: 52, w: 900, fill: DF.eyeDk }) + ctext(0, 72, '（しゅるいに よっては）', { size: 32, w: 700, fill: C.muted }), t, cue(3) + 0.45 * d3, 900, 200);
    out += kidShow('B', t, 880, 850, { s: 0.5, start: cue(4) - 1.0, n: 0, bubble: false });
    out += talkBubble('B', 880, 540, 880, 850 - KID_HEAD.B[0] * 0.5 - 6);
    return out;
  },
});

// 4. すぐ 後ろ いがい、ぐるりと 見える・目は 5つ
SCENES.push({
  id: 'view',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    const CX = 520, CY = 490, R = 300, d0 = cueE(0) - cue(0), d2 = cueE(2) - cue(2);
    const h = lerp(0, 164, eio(prog(t, cue(0) + 0.3 * d0, 0.45 * d0)));
    if (h > 1) {
      const a0 = (-90 - h) * RAD, a1 = (-90 + h) * RAD;
      out += `<path d="M ${CX} ${CY - 66} L ${F1(CX + Math.cos(a0) * R)} ${F1(CY - 66 + Math.sin(a0) * R)} A ${R} ${R} 0 ${h > 90 ? 1 : 0} 1 ${F1(CX + Math.cos(a1) * R)} ${F1(CY - 66 + Math.sin(a1) * R)} Z" fill="${DF.see}" opacity="0.75" stroke="${C.yellow}" stroke-width="5" stroke-linejoin="round"/>`;
    }
    out += g(dragonflyTop(t), { x: CX, y: CY, s: 0.82 }) + topBadge();
    // まわりの 虫
    [[-60, 0.86], [-150, 0.8], [-10, 0.72], [150, 0.82], [215, 0.7], [-255, 0.78]].forEach(([a, k], i) => {
      const x = CX + Math.cos(a * RAD) * R * k, y = CY - 66 + Math.sin(a * RAD) * R * k, seen = Math.abs(((a + 90 + 540) % 360) - 180) < h;
      out += g(bug(t + i, 1.1), { x, y: y + Math.sin(t * 3 + i) * 5, o: prog(t, cue(0) + 0.2 + i * 0.12, 0.3) }) + (seen ? g(text(0, 0, '！', { size: 44, w: 900, fill: C.red }), { x: x + 30, y: y - 34 }) : '');
    });
    const bO = prog(t, cue(0) + 0.78 * d0, 0.4);
    out += g(ctext(CX + 300, CY + 300, 'まうしろ', { size: 40, w: 900, fill: C.muted }) + `<line x1="${CX + 200}" y1="${CY + 290}" x2="${CX + 20}" y2="${CY + 230}" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`, { o: bO });
    out += note('まうしろ いがい、ほとんど みえる', t, cue(0) + 0.5 * d0, cue(1) - 0.2, C.ochre, 1380, 150);
    // 目は 5つ
    const fO = prog(t, cue(1) - 0.1, 0.5), FX = 1400, FY = 480;
    if (fO > 0) {
      const hiC = win(t, cue(2) + 0.05 * d2, cue(2) + 0.42 * d2, 0.3), hiO = prog(t, cue(2) + 0.5 * d2, 0.3) * (0.7 + 0.3 * Math.sin(t * 6));
      out += g(card(760, 620) + g(dfFace(t, { hiC, hiO }), { y: 30, s: 0.8 }), { x: FX, y: FY, o: fO, s: lerp(0.9, 1, eo(fO)) });
      out += pop(`<circle r="74" fill="${C.ink}"/>` + ctext(0, 4, '5つ', { size: 62, w: 900, fill: '#fff' }), t, cue(1) + 0.55 * (cueE(1) - cue(1)), FX + 300, FY - 250);
      out += note('めは ぜんぶで 5つ', t, cue(1) + 0.3, cue(2) - 0.2, C.ink, FX - 60, 110, 520);
      out += tag(FX - 200, FY + 260, 'ふくがん 2つ', FX - 150, FY + 60, prog(t, cue(2) + 0.1 * d2, 0.3), { col: DF.eyeDk, size: 42 });
      out += tag(FX - 190, FY - 250, 'たんがん 3つ', FX - 14, FY - 86, prog(t, cue(2) + 0.55 * d2, 0.3), { col: DF.ocDk, size: 42 });
    }
    return out;
  },
});

// 5. 色を かんじる もとが、人より ずっと 多い
SCENES.push({
  id: 'opsin',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3);
    if (aO > 0) {
      let a = note('いろを かんじる もと（いでんし）', t, cue(0) + 0.3, 1e9, C.ink, 960, 118, 900);
      const HX = 480, TX2 = 1360, dots = (n, x0, y0, per, st, step, cols, dim = 1e9) => Array.from({ length: n }, (_, i) => pop(`<circle r="26" fill="${cols(i)}" opacity="${i >= dim ? 0.45 : 1}"/><circle cx="-8" cy="-8" r="8" fill="#fff" opacity="0.6"/>`, t, st + i * step, x0 + (i % per) * 64, y0 + Math.floor(i / per) * 64)).join('');
      a += pop(card(640, 600) + g(eyeIcon(0.9), { y: -150 }) + ctext(0, -262, 'ひと', { size: 48, w: 900, fill: C.blueUi }), t, cue(0) + 0.5, HX, 530);
      a += dots(3, HX - 64, 560, 3, cue(1) + 0.5 * (cueE(1) - cue(1)), 0.25, i => ['#e8412c', '#36b24a', '#2f7de1'][i]);
      a += pop(ctext(0, 0, '3つ', { size: 84, w: 900, fill: C.blueUi }), t, cue(1) + 0.5 * (cueE(1) - cue(1)) + 0.8, HX, 700);
      a += pop(card(760, 600) + g(dfFace(t), { y: -150, s: 0.36 }) + ctext(0, -262, 'トンボ', { size: 48, w: 900, fill: DF.eyeDk }), t, cue(0) + 0.9, TX2, 530);
      a += dots(30, TX2 - 288, 500, 10, cue(2) + 0.45 * d2, 0.04, i => `hsl(${(i * 37) % 360} 70% 55%)`, 11);
      a += pop(ctext(0, 0, '11〜30', { size: 84, w: 900, fill: DF.eyeDk }), t, cue(2) + 0.6 * d2, TX2, 740);
      a += pop(badge('にほんの けんきゅう（12しゅるいの トンボ・2015ねん）', { fill: C.muted, size: 30 }), t, cue(2) + 0.2, 960, 192);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const EX = 820, EY = 470;
      let b = `<rect x="0" y="0" width="1920" height="230" fill="${DF.sky}"/>` + sunDisc(1560, 110, 54, 0) + cloud(420, 120, 0.6) + `<rect x="0" y="760" width="1920" height="320" fill="${DF.grass}"/>` +
        Array.from({ length: 24 }, (_, i) => `<path d="M ${i * 84 + 20} 764 q 6 -34 16 -44 q -2 24 6 44 Z" fill="${DF.grassDk}"/>`).join('') + topBadge();
      // 大きな よこがお（右むき）
      b += `<ellipse cx="${EX - 330}" cy="${EY + 40}" rx="200" ry="150" fill="${DF.thorax}" stroke="${DF.thoraxDk}" stroke-width="7"/>`;
      b += `<ellipse cx="${EX + 130}" cy="${EY + 70}" rx="150" ry="150" fill="${DF.face}" stroke="${DF.faceDk}" stroke-width="7"/>`;
      b += `<clipPath id="opU"><rect x="${EX - 260}" y="${EY - 260}" width="520" height="260"/></clipPath><clipPath id="opL"><rect x="${EX - 260}" y="${EY}" width="520" height="260"/></clipPath>`;
      const uO = prog(t, cue(3) + 0.2 * d3, 0.4), lO = prog(t, cue(4) + 0.2, 0.4);
      b += `<ellipse cx="${EX}" cy="${EY}" rx="230" ry="220" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="8"/>`;
      b += `<ellipse cx="${EX}" cy="${EY}" rx="226" ry="216" fill="#4a9be0" opacity="${0.8 * uO}" clip-path="url(#opU)"/><ellipse cx="${EX}" cy="${EY}" rx="226" ry="216" fill="#e89a3a" opacity="${0.8 * lO}" clip-path="url(#opL)"/>`;
      b += `<line x1="${EX - 228}" y1="${EY}" x2="${EX + 228}" y2="${EY}" stroke="#fff" stroke-width="6" stroke-dasharray="16 12" opacity="${uO}"/><ellipse cx="${EX + 70}" cy="${EY - 120}" rx="50" ry="30" fill="#fff" opacity="0.6" transform="rotate(24 ${EX + 70} ${EY - 120})"/>`;
      const p = Math.sin(t * 4) * 6;
      b += g(`<path d="M 0 0 L 0 -150 M -26 -116 L 0 -152 L 26 -116" fill="none" stroke="#2f7de1" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`, { x: EX + 330, y: EY - 60 - p, o: uO });
      b += g(ctext(EX + 620, EY - 190, 'うえ はんぶん', { size: 46, w: 900, fill: '#2f7de1' }) + ctext(EX + 620, EY - 128, 'そらの ひかりを みる', { size: 46, w: 900, fill: '#2f7de1' }), { o: uO });
      b += g(`<path d="M 0 0 L 0 150 M -26 116 L 0 152 L 26 116" fill="none" stroke="#c9741a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`, { x: EX + 330, y: EY + 60 + p, o: lO });
      b += g(ctext(EX + 620, EY + 130, 'した はんぶん', { size: 46, w: 900, fill: '#c9741a' }) + ctext(EX + 620, EY + 192, 'じめんの ものを みる', { size: 46, w: 900, fill: '#c9741a' }), { o: lO });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 飛びながら、ほとんど つかまえる
const owlG = () => `<ellipse cx="0" cy="10" rx="50" ry="60" fill="#9a7048"/><path d="M -44 -34 L -34 -66 L -14 -44 Z M 44 -34 L 34 -66 L 14 -44 Z" fill="#9a7048"/><ellipse cx="0" cy="26" rx="30" ry="36" fill="#e3c9a0"/><circle cx="-20" cy="-14" r="18" fill="#fff"/><circle cx="20" cy="-14" r="18" fill="#fff"/><circle cx="-20" cy="-14" r="8" fill="${C.ink}"/><circle cx="20" cy="-14" r="8" fill="${C.ink}"/><path d="M -7 0 L 7 0 L 0 14 Z" fill="${C.yellow}"/>`;
SCENES.push({
  id: 'catch',
  draw(t) {
    let out = meadow(820) + topBadge();
    // おいかける（左から 右へ。トンボも 虫も 右むき）
    const T = 3.6, q = (Math.max(0, t - cue(0)) % T) / T, on = t >= cue(0);
    if (on) {
      const bx = lerp(260, 760, q) + 40, by = 470 + Math.sin(q * 9) * 40, dx = lerp(-260, 740, Math.pow(q, 1.25)), dy = lerp(700, 480, eo(q)) + Math.sin(q * 9 - 0.6) * 30 * q;
      const got = q > 0.88, e = Math.min(clamp(q / 0.06), clamp((1 - q) / 0.05));
      if (!got) out += g(bug(t, 1.3), { x: bx, y: by, o: e });
      out += g(dragonfly(t, { flap: 1, legs: false, head: -8 }), { x: dx, y: dy, s: 0.62, r: -10 * (1 - q), o: e });
      if (got) out += g(text(0, 0, 'パクッ', { size: 60, w: 900, fill: C.red, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x: dx + 90, y: dy - 110, o: e });
    }
    out += note('とびながら むしを つかまえる', t, cue(0) + 0.3, cue(1) - 0.2, C.accent, 520, 180, 760);
    // くらべる
    const BX = 1000, BW = 760, d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const row = (y, lab, icon, pct, col, k, numO) => card(900, 170) + g(icon, { x: -380, y: 0 }) + text(-320, -40, lab, { size: 38, w: 900, fill: C.ink, anchor: 'start' }) +
      `<rect x="-320" y="4" width="${BW - 150}" height="50" rx="25" fill="${C.paperSoft}"/><rect x="-320" y="4" width="${F1((BW - 150) * pct / 100 * k)}" height="50" rx="25" fill="${col}"/>` +
      g(text(410, -40, `やく ${pct}パーセント`, { size: 40, w: 900, fill: col, anchor: 'end' }), { o: numO });
    out += pop(row(0, 'トンボ', g(dfFace(t), { s: 0.16 }), 95, DF.eyeDk, eo(prog(t, cue(1) + 0.55 * d1, 1.0)), prog(t, cue(1) + 0.55 * d1 + 0.5, 0.3)), t, cue(1) + 0.2, BX + 400, 270);
    out += pop(row(0, 'フクロウや タカなど', g(owlG(), { s: 0.62 }), 25, C.ochre, eo(prog(t, cue(2) + 0.5 * d2, 0.8)), prog(t, cue(2) + 0.5 * d2 + 0.4, 0.3)), t, cue(2) + 0.1, BX + 400, 460);
    out += g(ctext(BX + 400, 112, 'つかまえるのに せいこうする わりあい', { size: 34, w: 900, fill: C.muted }), { o: prog(t, cue(1) + 0.3, 0.4) });
    out += g(ctext(BX + 400, 158, '（トンボは、かこいの なかに はなした むしで しらべた・2013ねん）', { size: 26, w: 700, fill: C.muted }), { o: prog(t, cue(1) + 0.4 * d1, 0.4) });
    out += kidShow('K', t, 1700, 850, { s: 0.8, start: cue(3) - 1.0, n: 0, bubble: false });
    out += talkBubble('K', 1480, 640, 1780, 716);
    return out;
  },
});

// 7. えものの 動きを 先読みする
SCENES.push({
  id: 'predict',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${DF.sky}"/>` + cloud(1620, 700, 0.7, '#fff', 0.7) + cloud(300, 180, 0.6, '#fff', 0.7) + topBadge();
    const T = 4.4, q = (Math.max(0, t - cue(0) + 0.3) % T) / T, u = clamp(q / 0.82), d1 = cueE(1) - cue(1), d3 = cueE(3) - cue(3);
    const PX0 = 520, PX1 = 1380, PY = 420, px = lerp(PX0, PX1, u), py = PY;
    // トンボの 道（下から 上へ まがって 近づく）
    const D = v => { const m = 1 - v; return [m * m * 240 + 2 * m * v * 900 + v * v * (PX1 - 60), m * m * 760 + 2 * m * v * 780 + v * v * (PY + 50)]; };
    const [dx, dy] = D(u), [ex, ey] = D(Math.min(1, u + 0.02)), [fx, fy] = D(Math.max(0, u - 0.02)), ang = Math.atan2(ey - fy, ex - fx) / RAD;
    const sight = Math.atan2(py - (dy - 10), px - (dx + 60)) / RAD, headA = clamp(sight - ang, -50, 50);
    const e = Math.min(clamp(q / 0.05), clamp((1 - q) / 0.06)), got = q > 0.82;
    // えものの 道
    out += `<line x1="${PX0}" y1="${PY}" x2="${PX1 + 120}" y2="${PY}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="6 16" stroke-linecap="round" opacity="0.6"/>`;
    const prO = prog(t, cue(3) + 0.3, 0.4), blO = prog(t, cue(4) + 0.1, 0.4);
    if (prO > 0) {
      let d = ''; for (let i = 0; i <= 20; i++) { const [x, y] = D(i / 20); d += `${i ? ' L' : 'M'} ${F1(x)} ${F1(y)}`; }
      out += `<path d="${d}" fill="none" stroke="${DF.pred}" stroke-width="6" stroke-dasharray="18 14" stroke-linecap="round" opacity="${0.7 * prO}"/>`;
      out += g(`<circle r="40" fill="none" stroke="${DF.pred}" stroke-width="7" stroke-dasharray="12 9"/>` + g(bug(0, 1.2), { o: 0.35 }), { x: PX1, y: PY, o: prO });
      out += tag(PX1 + 200, PY - 140, 'ここに くる！', PX1 + 26, PY - 30, prO * (1 - blO) * (q > 0.82 ? 0 : 1), { col: DF.pred, size: 46 });
    }
    if (!got) out += g(bug(t, 1.4), { x: px, y: py + Math.sin(t * 8) * 3, o: e });
    // 目から えものへの 線
    const sO = prog(t, cue(1) + 0.25 * d1, 0.4);
    if (sO > 0 && !got) out += `<line x1="${F1(dx + Math.cos(ang * RAD) * 66)}" y1="${F1(dy + Math.sin(ang * RAD) * 66 - 6)}" x2="${F1(px - 22)}" y2="${F1(py + 6)}" stroke="${C.red}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round" opacity="${0.8 * sO * e}"/>`;
    out += g(dragonfly(t, { flap: 1, legs: false, head: headA }), { x: dx, y: dy, s: 0.7, r: ang, o: e });
    if (got) out += g(text(0, 0, 'パクッ', { size: 60, w: 900, fill: C.red, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x: PX1 + 10, y: PY - 110, o: e });
    out += g(ctext(PX0 - 30, PY - 60, 'えもの', { size: 40, w: 900, fill: DF.prey }), { o: win(t, 0.5, cue(1) - 0.2, 0.3) });
    out += note('アメリカの けんきゅう（2014ねん）', t, cue(0) + 0.3, cue(1) - 0.2, C.ink, 1380, 150);
    out += note('あたまを まわして、えものを みつづける', t, cue(1) + 0.3, cue(2) - 0.2, C.redUi, 1340, 150, 760);
    out += note('みてから うごくには はやすぎる', t, cue(2) + 0.3, cue(3) - 0.2, C.ochre, 1380, 150);
    out += note('えものの うごきを さきよみ', t, cue(3) + 0.3, cue(4) - 0.2, DF.pred, 1380, 150);
    out += note('したから ちかづく ことが おおい', t, cue(4) + 0.2, 1e9, C.blueUi, 1380, 150);
    out += g(`<path d="M 0 0 Q 120 -10 190 -110 M 150 -96 L 192 -112 L 196 -68" fill="none" stroke="${C.blueUi}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` + ctext(60, 60, 'したから', { size: 44, w: 900, fill: C.blueUi }), { x: 1180, y: 700, o: blO });
    return out;
  },
});

// 8. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 320, NX = -530, L1 = 'とびながら むしを つかまえる ため';
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: fit(L1, 960, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(g(dragonfly(t, { flap: 1, legs: false }), { s: 0.7 }), t, 1.8, 760, 640) + pop(bug(t, 1.6), t, 2.2, 1010, 600);
      a += pop(badge('えものを みつけて、おいかける め', { fill: DF.eyeDk, size: 44 }), t, 2.6, 1240, 740);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`, d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
      const items = [
        [dot(C.blueUi), 'とまって いる トンボに そっと ちかづき、よこから みる', C.ink, cue(1) + 0.35 * d1],
        [dot(C.accent), 'めは あたまの どれくらい？', C.ink, cue(2) + 0.05 * d2],
        [dot(C.ochre), 'めと めは くっついて いる？ はなれて いる？', C.ink, cue(2) + 0.4 * d2],
        [warnIcon(), 'さわらない。つかまえたら、みるだけで にがす', C.red, cue(3)],
        [warnIcon(), 'いけや かわは、かならず おとなと いっしょに', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1580, PY = 510, W = 520, H = 540, clip = (s, id) => `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2 + 80}" width="${W}" height="${H - 80}" rx="28"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
      const panel = (inner, lab, col) => card(W, H) + inner + ctext(0, -222, lab, { size: fit(lab, 470, 40, 900), w: 900, fill: col });
      const p1 = win(t, cue(1) + 0.3 * d1, cue(2) + 0.05 * d2, 0.3);
      if (p1 > 0) b += g(panel(clip(`<rect x="-260" y="-190" width="520" height="460" fill="${DF.sky}"/><rect x="-260" y="190" width="520" height="80" fill="${DF.grass}"/>` + reed(40, 30, 250) + g(dragonfly(t, {}), { x: 20, y: -10, s: 0.62 }), 'lk1'), 'よこから そっと', C.blueUi), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.05 * d2, cue(2) + 0.4 * d2, 0.3);
      if (p2 > 0) b += g(panel(g(`<ellipse cx="-200" cy="30" rx="120" ry="100" fill="${DF.thorax}" stroke="${DF.thoraxDk}" stroke-width="6"/><ellipse cx="80" cy="50" rx="100" ry="100" fill="${DF.face}" stroke="${DF.faceDk}" stroke-width="6"/><ellipse cx="0" cy="0" rx="150" ry="145" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="7"/><ellipse cx="44" cy="-76" rx="34" ry="20" fill="#fff" opacity="0.6" transform="rotate(24 44 -76)"/>`, { x: 30, y: 40, s: 0.9 }), 'あたまの どれくらいが め？', C.accent), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(2) + 0.4 * d2, cue(3) - 0.1, 0.3);
      if (p3 > 0) {
        const hd = gap => `<ellipse cx="0" cy="26" rx="44" ry="34" fill="${DF.face}" stroke="${DF.faceDk}" stroke-width="4"/><ellipse cx="${-34 - gap}" cy="0" rx="40" ry="46" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="5"/><ellipse cx="${34 + gap}" cy="0" rx="40" ry="46" fill="${DF.eye}" stroke="${DF.eyeDk}" stroke-width="5"/>`;
        b += g(panel(g(hd(0), { x: -120, y: 0, s: 1.25 }) + g(hd(22), { x: 120, y: 0, s: 1.25 }) + ctext(-120, 130, 'くっつく', { size: 36, w: 900, fill: C.ochre }) + ctext(120, 130, 'はなれる', { size: 36, w: 900, fill: C.ochre }) + ctext(0, 200, '（うえから みた あたま）', { size: 26, w: 700, fill: C.muted }), 'めと めの あいだは？', C.ochre), { x: PX, y: PY, o: p3 });
      }
      const p4 = win(t, cue(3) - 0.1, cue(4) - 0.1, 0.3);
      if (p4 > 0) { const fly = prog(t, cue(3) + 0.45 * (cueE(3) - cue(3)), 1.6);
        b += g(panel(clip(`<rect x="-260" y="-190" width="520" height="460" fill="${DF.sky}"/><rect x="-260" y="190" width="520" height="80" fill="${DF.grass}"/>` +
          `<path d="M -70 210 Q -80 120 -40 110 L 40 110 Q 80 120 70 210 Z" fill="#f6d6bd" stroke="#d9a888" stroke-width="5"/>` + g(dragonfly(t, { flap: fly > 0 ? 1 : 0, legs: fly <= 0 }), { x: lerp(10, 190, eo(fly)), y: lerp(60, -110, eo(fly)), s: 0.4, r: lerp(0, -28, eo(fly)) }), 'lk4') + (fly > 0.2 ? ctext(-110, -90, 'バイバイ', { size: 40, w: 900, fill: C.accent }) : ''), 'みるだけで にがす', C.red), { x: PX, y: PY, o: p4 }); }
      const p5 = prog(t, cue(4) - 0.1, 0.3);
      if (p5 > 0) {
        const adult = `<rect x="-30" y="-150" width="60" height="110" rx="24" fill="${C.blueUi}"/><rect x="-22" y="-50" width="18" height="52" rx="8" fill="#3b4a5c"/><rect x="4" y="-50" width="18" height="52" rx="8" fill="#3b4a5c"/><circle cx="0" cy="-184" r="34" fill="#f6d6bd"/><path d="M -35 -186 Q -36 -224 0 -222 Q 36 -224 35 -186 Q 20 -206 0 -206 Q -20 -206 -35 -186 Z" fill="#3a2a22"/><line x1="26" y1="-120" x2="62" y2="-84" stroke="#f6d6bd" stroke-width="14" stroke-linecap="round"/>`;
        const kid = `<rect x="-22" y="-96" width="44" height="66" rx="18" fill="#e0715f"/><rect x="-16" y="-36" width="13" height="38" rx="6" fill="#35657f"/><rect x="3" y="-36" width="13" height="38" rx="6" fill="#35657f"/><circle cx="0" cy="-122" r="28" fill="#f6d6bd"/><path d="M -29 -124 Q -30 -154 0 -152 Q 30 -154 29 -124 Q 16 -140 0 -140 Q -16 -140 -29 -124 Z" fill="#3a2a22"/><line x1="-18" y1="-80" x2="-40" y2="-90" stroke="#f6d6bd" stroke-width="12" stroke-linecap="round"/>`;
        b += g(panel(clip(`<rect x="-260" y="-190" width="520" height="460" fill="${DF.sky}"/><rect x="-260" y="130" width="520" height="140" fill="${DF.grass}"/><path d="M 20 150 Q 140 110 260 140 L 260 270 L -40 270 Q -20 190 20 150 Z" fill="${DF.water}"/>` + g(adult, { x: -150, y: 190 }) + g(kid, { x: -66, y: 196 }) + g(dragonfly(t, { flap: 1, legs: false }), { x: 130 + Math.sin(t * 1.4) * 30, y: -40 + Math.sin(t * 2.2) * 14, s: 0.32 }), 'lk5'), 'おとなと いっしょに', C.red), { x: PX, y: PY, o: p5 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「トンボ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
