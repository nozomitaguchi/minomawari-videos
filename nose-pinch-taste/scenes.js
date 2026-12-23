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
const TOPIC = 'はなと あじ';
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
// みのまわり図鑑 動画「はなを つまむと、どうして あじが わからなく なるの？」
// 出どころ：everyday-trivia trivia/nose-pinch-taste.md（絵の見本：assets/figures-theme4.js の npt-、メモ：ideas/notes/nose-pinch-taste.md）
// 色の約束：くうきの とおりみち＝みずいろ、くうきの ながれ＝あお、においの つぶ＝むらさき、においの センサー＝きいろ、した＝もも
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const NP = { skin: '#f6d6bd', skinLn: '#d9a888', hair: '#3a2a22', air: '#d3eefa', airDk: '#4aa3d8', flow: '#2f7de1', smell: '#8a5cf0', smellLt: '#e6dcff',
  tongue: '#f6a9b4', tongueDk: '#d97d8c', soft: '#e0607a', softDk: '#b33f5a', bone: '#fbe9d7', boneDk: '#d9b99a', sensor: '#f6b500', sensorDk: '#c98f00',
  berry: '#e23d4b', leaf: '#4f9a4a', out: '#e8762c', model: '#e7ecf1', modelLn: '#9aa6b1', brain: '#f4b4c0', brainDk: '#d97d8c' };
const note = (str, t, start, end, fill, x, y = 150, maxW = 650) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 44 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.95"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const warnIcon = () => `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
const qMark = (x, y, t, o = 1, size = 150, col = C.ochre) => g(text(0, 0, '？', { size, w: 900, fill: col, extra: 'stroke="#fffaf0" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), { x, y: y + Math.sin(t * 3) * 8, o });
// いちご・りんご・コップ（まん中が 0,0）
const berry = (s = 1) => `<g transform="scale(${s})"><path d="M 0 78 Q -84 20 -66 -40 Q -40 -76 0 -60 Q 40 -76 66 -40 Q 84 20 0 78 Z" fill="${NP.berry}" stroke="#b52a38" stroke-width="5" stroke-linejoin="round"/>` +
  [[-30, -22], [0, -8], [30, -22], [-18, 16], [18, 16], [0, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="7" fill="#ffe9a8"/>`).join('') +
  `<path d="M -46 -54 Q -20 -66 0 -52 Q 20 -66 46 -54 Q 24 -84 0 -72 Q -24 -84 -46 -54 Z" fill="${NP.leaf}"/><rect x="-5" y="-92" width="10" height="24" rx="5" fill="${NP.leaf}"/></g>`;
const apple = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -48 Q -40 -74 -70 -36 Q -92 6 -58 56 Q -30 86 0 70 Q 30 86 58 56 Q 92 6 70 -36 Q 40 -74 0 -48 Z" fill="#e85a4a" stroke="#b83a2e" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="M 0 -48 Q 2 -74 14 -88" fill="none" stroke="#7a5a3a" stroke-width="8" stroke-linecap="round"/><path d="M 14 -78 Q 44 -100 62 -74 Q 36 -56 14 -78 Z" fill="${NP.leaf}"/></g>`;
// コップ（上のふちが y=-80、そこが 0〜160。ストローつき）
const cup = (col, { straw = true, s = 1 } = {}) => `<g transform="scale(${s})">` + (straw ? `<path d="M 6 60 L 30 -130 L 74 -150" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M 6 60 L 30 -130 L 74 -150" fill="none" stroke="${C.redUi}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="14 14"/>` : '') +
  `<path d="M -62 -80 L 62 -80 L 48 80 L -48 80 Z" fill="#eef7fb" stroke="#9fb9c6" stroke-width="5" stroke-linejoin="round" opacity="0.95"/><path d="M -57 -30 L 57 -30 L 46 75 L -46 75 Z" fill="${col}" opacity="0.85"/></g>`;

// ---------- 前むきの 大きな顔（まん中が 0,0、半径 210）。pinch: 0〜1（はなを つまむ手）、sick: かぜ ----------
function bigFace(t, { pinch = 0, eyes = 'open', mouth = 'smile', sick = 0, straw = false } = {}) {
  let s = `<circle r="210" fill="${NP.skin}"/><circle cx="-208" cy="20" r="30" fill="${NP.skin}"/><circle cx="208" cy="20" r="30" fill="${NP.skin}"/>`;
  s += `<path d="M -214 -10 Q -236 -236 0 -232 Q 236 -236 214 -10 Q 196 -90 140 -112 Q 80 -70 10 -118 Q -60 -76 -130 -112 Q -190 -90 -214 -10 Z" fill="${NP.hair}"/>`;
  s += `<circle cx="-124" cy="66" r="30" fill="#f2a99a" opacity="0.65"/><circle cx="124" cy="66" r="30" fill="#f2a99a" opacity="0.65"/>`;
  const blink = [1.3, 3.9, 6.6].some(b => (t % 8) > b && (t % 8) < b + 0.13);
  [-78, 78].forEach(x => {
    if (eyes === 'closed' || blink) s += `<path d="M ${x - 24} -8 Q ${x} 10 ${x + 24} -8" fill="none" stroke="${NP.hair}" stroke-width="9" stroke-linecap="round"/>`;
    else if (eyes === 'smile') s += `<path d="M ${x - 24} 0 Q ${x} -24 ${x + 24} 0" fill="none" stroke="${NP.hair}" stroke-width="9" stroke-linecap="round"/>`;
    else s += `<ellipse cx="${x}" cy="-8" rx="${eyes === 'wide' ? 19 : 16}" ry="${eyes === 'wide' ? 26 : 22}" fill="${NP.hair}"/><circle cx="${x + 5}" cy="-17" r="6" fill="#fff"/>`;
  });
  // はな
  const nw = lerp(26, 15, pinch);
  s += `<ellipse cx="0" cy="48" rx="${F1(nw)}" ry="20" fill="${sick ? '#f0a090' : '#efc0a4'}" stroke="${NP.skinLn}" stroke-width="4"/>`;
  if (sick) s += `<path d="M -10 68 q -6 14 0 22 q 6 -8 0 -22 Z" fill="#bfe3f5" stroke="#7fbfe0" stroke-width="3"/>`;
  // くち
  if (straw) s += `<ellipse cx="-34" cy="122" rx="13" ry="11" fill="#8e3b33"/>`;
  else if (mouth === 'open') s += `<path d="M -40 106 Q 0 156 40 106 Z" fill="#8e3b33"/>`;
  else if (mouth === 'flat') s += `<path d="M -30 122 Q 0 114 30 122" fill="none" stroke="${NP.hair}" stroke-width="9" stroke-linecap="round"/>`;
  else s += `<path d="M -36 108 Q 0 140 36 108" fill="none" stroke="${NP.hair}" stroke-width="9" stroke-linecap="round"/>`;
  // つまむ手（右下から）
  if (pinch > 0.01) {
    const k = eo(clamp(pinch)), dx = (1 - k) * 150, dy = (1 - k) * 130;
    s += g(`<line x1="96" y1="140" x2="330" y2="330" stroke="#5f9e86" stroke-width="74" stroke-linecap="round"/><line x1="92" y1="136" x2="150" y2="184" stroke="${NP.skin}" stroke-width="56" stroke-linecap="round"/>` +
      `<circle cx="84" cy="124" r="46" fill="${NP.skin}" stroke="${NP.skinLn}" stroke-width="4"/>` +
      `<line x1="56" y1="112" x2="-22" y2="54" stroke="${NP.skinLn}" stroke-width="32" stroke-linecap="round"/><line x1="56" y1="112" x2="-22" y2="54" stroke="${NP.skin}" stroke-width="25" stroke-linecap="round"/>` +
      `<line x1="74" y1="92" x2="24" y2="44" stroke="${NP.skinLn}" stroke-width="32" stroke-linecap="round"/><line x1="74" y1="92" x2="24" y2="44" stroke="${NP.skin}" stroke-width="25" stroke-linecap="round"/>`, { x: dx, y: dy, o: clamp(pinch * 2) });
  }
  return s;
}

// ---------- よこがおの だんめん（左が まえ。まん中が 0,0、よこ -306〜285、たて -340〜330） ----------
const HEAD_D = 'M -215 -190 Q -240 -140 -235 -95 L -302 -8 Q -306 14 -262 22 L -266 58 Q -268 72 -244 82 Q -266 96 -260 116 Q -262 150 -240 186 Q -220 232 -120 236 L -80 330 L 200 330 L 210 180 Q 290 80 280 -80 Q 262 -330 0 -340 Q -170 -340 -215 -190 Z';
const AIR_D = 'M -274 6 Q -230 -70 -150 -86 L 60 -86 Q 150 -86 150 -20 L 150 330 L 84 330 L 84 196 L -200 196 Q -228 150 -232 112 L -246 84 L -210 44 L 40 44 L 40 16 L -200 16 Q -244 18 -274 6 Z';
// 道すじ（頭の中の座標）
const P_RETRO = [[-100, 58], [10, 64], [84, 92], [120, 56], [122, -14], [92, -58], [0, -66], [-140, -54], [-246, -8], [-330, 40]];   // 口 → のどのおく → はな → そと
const P_ORTHO = [[-350, 60], [-262, 0], [-150, -52], [-10, -66]];                                                                   // はなの あな → センサー
const P_OUT = [[117, 326], [117, 170], [108, 96], [122, 40], [122, -14], [92, -58], [0, -66], [-140, -54], [-246, -8], [-330, 40]]; // はく いき
const P_IN = [[-330, 40], [-246, -8], [-140, -54], [0, -66], [100, -58], [134, -10], [138, 110], [128, 326]];                       // すう いき
const polyLen = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
function polyAt(P, d) {
  for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= L || i === P.length - 1) { const k = clamp(d / L); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; } d -= L; }
}
// 道すじを 流れる つぶ。ph: 流れの進みぐあい（秒×はやさ）。u0〜u1 の はんいだけ かく
function flowDots(P, ph, { n = 9, col = NP.flow, r = 10, o = 1, u0 = 0, u1 = 1 } = {}) {
  if (o <= 0.01) return '';
  const Ln = polyLen(P); let s = '';
  for (let i = 0; i < n; i++) { const u = (((ph + i / n) % 1) + 1) % 1; if (u < u0 || u > u1) continue; const [x, y] = polyAt(P, u * Ln), e = Math.min(1, (u - u0) * 10, (u1 - u) * 10);
    s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${r}" fill="${col}" opacity="${F1(o * e * 90) / 100}"/>`; }
  return s;
}
// においの つぶ（むらさき。小さな しっぽつき）
const smellDot = (x, y, r = 10, o = 1) => `<circle cx="${F1(x)}" cy="${F1(y)}" r="${r}" fill="${NP.smell}" stroke="#fff" stroke-width="3" opacity="${F1(o * 100) / 100}"/>`;
function smellFlow(P, ph, { n = 6, o = 1, u0 = 0, u1 = 1, r = 13 } = {}) {
  if (o <= 0.01) return '';
  const Ln = polyLen(P); let s = '';
  for (let i = 0; i < n; i++) { const u = (((ph + i / n) % 1) + 1) % 1; if (u < u0 || u > u1) continue; const [x, y] = polyAt(P, u * Ln), e = Math.min(1, (u - u0) * 12, (u1 - u) * 12);
    s += smellDot(x + Math.sin(ph * 40 + i * 2) * 5, y + Math.cos(ph * 33 + i) * 5, r, o * e); }
  return s;
}
// 口の中に とどまる つぶ
const smellStay = (t, cx, cy, n = 5, o = 1, sp = 46) => o <= 0.01 ? '' : Array.from({ length: n }, (_, i) => smellDot(cx + (rnd(i, 3) - 0.5) * sp * 2 + Math.sin(t * 3 + i * 2) * 5, cy + (rnd(i, 5) - 0.5) * 22 + Math.cos(t * 2.6 + i) * 4, 12, o)).join('');
//   pinch: 0〜1（はなを つまむ ゆび）、glow: センサーの ひかり、food: 口の中の いちご、model: 3Dプリンターの もけい、block: はなづまり
function headCut(t, { pinch = 0, glow = 0, food = 0, model = false, block = 0, eye = 'open', hiNose = 0 } = {}) {
  const skin = model ? NP.model : NP.skin, ln = model ? NP.modelLn : NP.skinLn;
  let s = `<path d="${HEAD_D}" fill="${skin}" stroke="${ln}" stroke-width="6" stroke-linejoin="round"/>`;
  if (!model) {
    s += `<path d="M -222 -176 Q -236 -300 -110 -352 Q 50 -400 220 -310 Q 320 -220 286 -30 Q 262 -130 200 -180 Q 60 -262 -100 -232 Q -180 -216 -222 -176 Z" fill="${NP.hair}"/>`;
    s += eye === 'closed' ? `<path d="M -206 -140 Q -184 -126 -160 -140" fill="none" stroke="${NP.hair}" stroke-width="9" stroke-linecap="round"/>`
      : `<ellipse cx="-184" cy="-144" rx="15" ry="${[1.3, 3.9, 6.6].some(b => (t % 8) > b && (t % 8) < b + 0.13) ? 3 : 20}" fill="${NP.hair}"/><circle cx="-188" cy="-152" r="6" fill="#fff"/>`;
  }
  s += `<path d="${AIR_D}" fill="${model ? '#f6f9fb' : NP.air}" stroke="${model ? NP.modelLn : NP.airDk}" stroke-width="5" stroke-linejoin="round"/>`;
  if (hiNose > 0) s += `<path d="M -274 6 Q -230 -70 -150 -86 L 60 -86 Q 130 -86 146 -40 L 40 16 L -200 16 Q -244 18 -274 6 Z" fill="${C.yellow}" opacity="${0.5 * hiNose}"/>`;
  if (block > 0) s += `<path d="M -240 -14 Q -200 -60 -140 -70 L 40 -70 Q 110 -70 120 -30 Q 60 -8 40 4 L -190 4 Q -226 4 -240 -14 Z" fill="#f4a6a0" stroke="#d9777a" stroke-width="4" opacity="${block}"/>` +
    `<path d="M -256 6 q -8 16 0 26 q 8 -10 0 -26 Z" fill="#bfe3f5" stroke="#7fbfe0" stroke-width="3" opacity="${block}"/>`;
  // した
  s += `<path d="M -205 196 Q -216 100 -150 82 Q -60 64 10 84 Q 62 104 66 150 Q 66 190 30 196 Z" fill="${model ? '#d5dde4' : NP.tongue}" stroke="${model ? NP.modelLn : NP.tongueDk}" stroke-width="5" stroke-linejoin="round"/>`;
  // 上あごと 歯、のどちんこ
  s += `<rect x="-200" y="16" width="242" height="28" rx="10" fill="${model ? '#d5dde4' : NP.bone}" stroke="${model ? NP.modelLn : NP.boneDk}" stroke-width="4"/><rect x="-216" y="42" width="16" height="24" rx="5" fill="#fff" stroke="${model ? NP.modelLn : NP.boneDk}" stroke-width="3"/>`;
  s += `<g transform="translate(40 30) rotate(34)"><path d="M 0 -13 L 34 -11 Q 52 -9 52 2 Q 52 13 38 11 L 0 13 Z" fill="${model ? '#c3ccd4' : NP.soft}" stroke="${model ? NP.modelLn : NP.softDk}" stroke-width="4" stroke-linejoin="round"/></g>`;
  // においの センサー（はなの てんじょう）
  if (glow > 0) s += `<ellipse cx="-10" cy="-86" rx="90" ry="34" fill="${NP.sensor}" opacity="${0.55 * glow}" filter="url(#soft)"/>`;
  s += `<rect x="-70" y="-94" width="120" height="16" rx="8" fill="${model ? '#c3ccd4' : NP.sensor}" stroke="${model ? NP.modelLn : NP.sensorDk}" stroke-width="3"/>`;
  if (!model) for (let i = 0; i < 7; i++) s += `<line x1="${-58 + i * 16}" y1="-78" x2="${-58 + i * 16 + Math.sin(t * 3 + i) * 3}" y2="-66" stroke="${NP.sensorDk}" stroke-width="4" stroke-linecap="round"/>`;
  if (food > 0) s += g(berry(0.3), { x: -100, y: 56 + Math.abs(Math.sin(t * 7)) * 5, o: food });
  // ゆび（左から）
  if (pinch > 0.01) {
    const k = eo(clamp(pinch)), dx = -(1 - k) * 130;
    s += g(`<line x1="-420" y1="70" x2="-560" y2="170" stroke="#5f9e86" stroke-width="80" stroke-linecap="round"/><circle cx="-392" cy="46" r="52" fill="${NP.skin}" stroke="${NP.skinLn}" stroke-width="4"/>` +
      `<line x1="-372" y1="18" x2="-286" y2="-34" stroke="${NP.skinLn}" stroke-width="36" stroke-linecap="round"/><line x1="-372" y1="18" x2="-286" y2="-34" stroke="${NP.skin}" stroke-width="29" stroke-linecap="round"/>` +
      `<line x1="-366" y1="52" x2="-284" y2="28" stroke="${NP.skinLn}" stroke-width="36" stroke-linecap="round"/><line x1="-366" y1="52" x2="-284" y2="28" stroke="${NP.skin}" stroke-width="29" stroke-linecap="round"/>`, { x: dx, o: clamp(pinch * 2) });
  }
  return s;
}
const hp = (OX, OY, S, p) => [OX + p[0] * S, OY + p[1] * S];
// のう（まん中が 0,0）
const brainG = () => `<path d="M -170 40 Q -220 -10 -170 -70 Q -160 -140 -80 -140 Q -30 -180 40 -150 Q 120 -170 160 -100 Q 220 -60 190 10 Q 200 80 120 100 Q 60 140 -10 110 Q -100 130 -170 40 Z" fill="${NP.brain}" stroke="${NP.brainDk}" stroke-width="7" stroke-linejoin="round"/>` +
  `<path d="M -110 -60 Q -60 -100 -20 -60 Q 20 -20 60 -70 M -120 20 Q -60 -10 -20 30 Q 30 70 90 20 M 90 -90 Q 130 -50 110 -10" fill="none" stroke="${NP.brainDk}" stroke-width="7" stroke-linecap="round"/>`;
const curveArrow = (x1, y1, cx, cy, x2, y2, col, w = 14, o = 1, k = 1) => {
  if (o <= 0 || k <= 0) return '';
  const q = u => [(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2];
  let d = ''; const N = 24, kk = clamp(k); for (let i = 0; i <= N; i++) { const [x, y] = q(i / N * kk); d += `${i ? ' L' : 'M'} ${F1(x)} ${F1(y)}`; }
  const [ex, ey] = q(kk), [px, py] = q(Math.max(0, kk - 0.06)), a = Math.atan2(ey - py, ex - px) * 180 / Math.PI;
  return `<g opacity="${o}"><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(${F1(ex)} ${F1(ey)}) rotate(${F1(a)})" d="M ${-w * 1.6} ${-w * 1.6} L ${w * 0.6} 0 L ${-w * 1.6} ${w * 1.6}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
};
const titleLine = (inner, y, t, st, size = 108) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const FX = 560, FY = 440, rel = t >= cue(3) && t < cue(4) - 0.3;
    const pinch = rel ? 1 - prog(t, cue(3), 0.4) : t < cue(3) ? prog(t, cue(0) + 0.2, 0.5) : prog(t, cue(4) - 0.3, 0.5);
    const sip = t > cue(0) + 0.9 && t < cue(1) - 0.2;
    out += g(cup('#f08aa0'), { x: FX - 250, y: FY + 290 + (sip ? Math.sin(t * 9) * 3 : 0) });
    out += g(bigFace(t, { pinch, straw: !rel, eyes: rel ? 'smile' : t > cue(1) ? 'wide' : 'open', mouth: rel ? 'open' : 'smile' }), { x: FX, y: FY, s: 0.95 });
    const d1 = cueE(1) - cue(1);
    out += pop(badge('あまいのは わかる', { fill: C.accent, size: 46 }), t, cue(1) + 0.2, 1150, 230, { end: cue(3) - 0.2 });
    out += pop(badge('なにあじかは わからない', { fill: C.ochre, size: 46 }), t, cue(1) + 0.45 * d1, 1150, 350, { end: cue(3) - 0.2 });
    out += kidShow('S', t, 1620, 850, { s: 0.55, start: cue(2) - 1.0, n: 0 });
    out += pop(berry(1.5), t, cue(3) + 0.5 * (cueE(3) - cue(3)), 1120, 300, { end: cue(4) - 0.2 });
    out += pop(badge('いちごあじ だ！', { fill: NP.berry, size: 50 }), t, cue(3) + 0.5 * (cueE(3) - cue(3)) + 0.3, 1120, 500, { end: cue(4) - 0.2 });
    out += qMark(1120, 330, t, win(t, cue(4) + 0.4, cueE(4) + 0.6, 0.3), 260);
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += titleLine('はなを つまむと', 390, t, t0 + 0.6);
      out += titleLine(`どうして <tspan fill="${NP.smell}">あじ</tspan>が わからないの？`, 560, t, t0 + 1.1, 100);
      out += pop(berry(1.0), t, t0 + 1.7, 820, 770) + qMark(1050, 770, t, prog(t, t0 + 1.9, 0.3), 170);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして あじが わからなく なる？', { size: 64, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'においが はなの おくに とどかない'], ['②', 'したが びっくりして やすむ'], ['③', 'くちの なかが かわく']];
    const cur = curLine(), osz = Math.min(...opts.map(o => fit(o[1], 900, 54)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += qMark(1700, 250, t, prog(t, 0.8, 0.3), 130);
    out += kidShow('B', t, 1700, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. したが わかるのは 5つだけ
const TASTES = [['あまい', '#e8718a'], ['しょっぱい', '#4a8fd0'], ['すっぱい', '#d9a400'], ['にがい', '#5a8a4a'], ['うまみ', '#b0762a']];
SCENES.push({
  id: 'five',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const TX = 430, TY = 525;
    // した（上が おく、下が さき）
    let tg = `<path d="M -250 -300 L 250 -300 Q 270 40 180 190 Q 0 360 -180 190 Q -270 40 -250 -300 Z" fill="${NP.tongue}" stroke="${NP.tongueDk}" stroke-width="7" stroke-linejoin="round"/><path d="M 0 -280 Q 6 -40 0 150" fill="none" stroke="${NP.tongueDk}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`;
    for (let i = 0; i < 70; i++) { const x = (rnd(i, 1) - 0.5) * 430, y = -270 + rnd(i, 2) * 500; if (Math.abs(x) > 228 - Math.max(0, y) * 0.55 || Math.abs(x) < 14) continue;
      tg += `<circle cx="${F1(x)}" cy="${F1(y)}" r="7" fill="${NP.soft}" opacity="${0.55 + 0.3 * Math.sin(t * 2 + i)}"/>`; }
    out += g(tg, { x: TX, y: TY }) + pop(badge('した', { fill: NP.tongueDk, size: 44 }), t, 0.4, TX, 165);
    // みらい（大きくして 見る）
    const zO = win(t, cue(0) + 0.3, cue(1) - 0.2, 0.3), ZX = 1380, ZY = 470;
    if (zO > 0) {
      let z = `<circle r="230" fill="#fff" stroke="${C.blueUi}" stroke-width="12"/><rect x="-226" y="20" width="452" height="200" fill="${NP.tongue}" clip-path="circle(224px at 0 -20px)"/>`;
      z = `<clipPath id="fvz"><circle r="224"/></clipPath><circle r="230" fill="#fff" stroke="${C.blueUi}" stroke-width="12"/><g clip-path="url(#fvz)"><rect x="-230" y="-10" width="460" height="250" fill="${NP.tongue}"/>` +
        `<path d="M -60 -10 Q -84 60 -50 130 Q 0 170 50 130 Q 84 60 60 -10 Z" fill="#fff3f5" stroke="${NP.softDk}" stroke-width="6"/>` +
        [-30, 0, 30].map((x, i) => `<path d="M ${x * 0.5} -6 Q ${x * 1.5} 60 ${x * 0.6} 132" fill="none" stroke="${NP.soft}" stroke-width="16" stroke-linecap="round"/>`).join('') +
        `<path d="M -14 -10 L -8 -44 M 0 -10 L 0 -50 M 14 -10 L 8 -44" stroke="${NP.softDk}" stroke-width="5" stroke-linecap="round"/></g>`;
      out += g(`<line x1="${TX + 120}" y1="${TY - 60}" x2="${ZX - 230}" y2="${ZY}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/><circle cx="${TX + 120}" cy="${TY - 60}" r="22" fill="none" stroke="${C.blueUi}" stroke-width="7"/>` + g(z, { x: ZX, y: ZY }), { o: zO });
      out += tag(ZX, ZY - 300, 'みらい（あじの センサー）', ZX, ZY - 60, zO * prog(t, cue(0) + 0.3 * (cueE(0) - cue(0)), 0.3), { col: NP.softDk, size: 44 });
      out += note('なんぜんこも ある', t, cue(0) + 0.6 * (cueE(0) - cue(0)), cue(1) - 0.2, NP.softDk, ZX, 760, 600);
    }
    // 5つの あじ
    const d1 = cueE(1) - cue(1);
    TASTES.forEach(([s, col], i) => { out += pop(badge(s, { fill: col, size: 52, pad: 40 }), t, cue(1) + (0.16 + 0.13 * i) * d1, 1010, 250 + i * 108); });
    out += pop(`<circle r="92" fill="${C.ink}"/>` + ctext(0, 4, '5つ', { size: 76, w: 900, fill: '#fff' }), t, cue(1) + 0.86 * d1, 1380, 330, { end: cue(2) - 0.2 });
    out += g(ctext(1010, 800, 'したの どこでも、5つとも わかるよ', { size: 32, w: 700, fill: C.muted }), { o: prog(t, cue(1) + 0.9 * d1, 0.4) });
    // いちごらしさ・りんごらしさ
    const d2 = cueE(2) - cue(2);
    out += pop(berry(1.15), t, cue(2) + 0.1, 1330, 330) + pop(apple(1.15), t, cue(2) + 0.3 * d2, 1590, 330);
    out += qMark(1400, 250, t, prog(t, cue(2) + 0.6 * d2, 0.3), 110) + qMark(1660, 250, t + 1, prog(t, cue(2) + 0.6 * d2 + 0.2, 0.3), 110);
    out += note('いちごらしさ・りんごらしさは？', t, cue(2) + 0.2, 1e9, C.ochre, 1460, 130, 760);
    out += kidShow('B', t, 1600, 850, { s: 0.55, start: cue(3) - 1.0, n: 0 });
    return out;
  },
});

// 4. 「なにあじか」は はなが きめて いる
SCENES.push({
  id: 'brain',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const OX = 470, OY = 520, S = 0.98, BX = 1420, BY = 420, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const hi = win(t, cue(0) + 0.3 * d0, cue(1) - 0.1, 0.3), gl = prog(t, cue(1) + 0.2, 0.4) * (0.75 + 0.25 * Math.sin(t * 5));
    out += g(headCut(t, { hiNose: hi, glow: gl }), { x: OX, y: OY, s: S });
    const [nx, ny] = hp(OX, OY, S, [-120, -40]), [sx, sy] = hp(OX, OY, S, [-10, -86]), [tx, ty] = hp(OX, OY, S, [-60, 110]);
    out += tag(210, 250, 'はな', nx, ny, win(t, cue(0) + 0.3 * d0, cue(1) - 0.1, 0.3), { col: C.blueUi, size: 50 });
    out += note('なにあじかを おしえるのは、はな', t, cue(0) + 0.5 * d0, cue(1) - 0.2, C.blueUi, 1380, 150, 800);
    out += tag(960, 250, 'においの センサー', sx, sy, win(t, cue(1) + 0.2, cue(2) - 0.1, 0.3), { col: NP.sensorDk, size: 46 });
    out += note('センサーが なんびゃくまんも ある', t, cue(1) + 0.4 * d1, cue(2) - 0.2, NP.sensorDk, 1380, 150, 900);
    // のう と しらせ
    out += pop(brainG() + ctext(0, 160, 'のう', { size: 50, w: 900, fill: NP.brainDk }), t, cue(2) - 0.3, BX, BY);
    const a1 = prog(t, cue(2) + 0.12 * d2, 0.8), a2 = prog(t, cue(2) + 0.36 * d2, 0.8);
    out += curveArrow(tx + 40, ty + 20, 900, 800, BX - 150, BY + 120, NP.tongueDk, 16, clamp(a1 * 4), eo(a1));
    out += curveArrow(sx + 40, sy - 10, 900, 300, BX - 215, BY - 20, NP.smell, 16, clamp(a2 * 4), eo(a2));
    out += pop(badge('したから「あまい」', { fill: NP.tongueDk, size: 40 }), t, cue(2) + 0.12 * d2 + 0.3, 1000, 610);
    out += pop(badge('はなから「いちごの におい」', { fill: NP.smell, size: 40 }), t, cue(2) + 0.36 * d2 + 0.3, 1000, 330);
    const r0 = cue(2) + 0.66 * d2;
    out += pop(berry(0.8), t, r0, BX - 190, 745) + pop(badge('いちごあじ！', { fill: NP.berry, size: 54 }), t, r0 + 0.2, BX + 60, 745);
    out += note('のうが ふたつを あわせる', t, cue(2) + 0.5 * d2, 1e9, NP.brainDk, 1380, 150, 900);
    return out;
  },
});

// 5. においは、のどの おくから はなへ のぼる
const HD = { OX: 760, OY: 480, S: 1.12, NX: 1500 };
SCENES.push({
  id: 'path',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const { OX, OY, S, NX } = HD, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d3 = cueE(3) - cue(3);
    const fO = prog(t, cue(1) - 0.2, 0.4), airO = prog(t, cue(1) + 0.3 * d1, 0.5), smO = prog(t, cue(2) + 0.2, 0.5), orO = prog(t, cue(3) + 0.1, 0.5);
    const gl = Math.max(win(t, cue(0) + 0.2, cue(1) - 0.2, 0.3) * 0.7, prog(t, cue(2) + 1.2, 0.6) * (0.75 + 0.25 * Math.sin(t * 5)));
    let in1 = flowDots(P_RETRO, t * 0.22, { n: 10, o: airO, u1: 0.84 }) + smellFlow(P_RETRO, t * 0.22 + 0.05, { n: 5, o: smO, u1: 0.62 });
    in1 += flowDots(P_ORTHO, t * 0.3, { n: 5, o: orO, col: '#29a3a3' });
    out += g(headCut(t, { glow: gl, food: fO }) + in1, { x: OX, y: OY, s: S });
    const [sx, sy] = hp(OX, OY, S, [30, -90]), [mx, my] = hp(OX, OY, S, [-150, 60]), [hx, hy] = hp(OX, OY, S, [-262, 0]), [px, py] = hp(OX, OY, S, [120, 20]);
    out += tag(NX - 60, 300, 'においの センサー', sx, sy, win(t, cue(0) + 0.2, cue(3) - 0.2, 0.3), { col: NP.sensorDk, size: 46 });
    out += note('はなの いちばん うえの てんじょう', t, cue(0) + 0.45 * d0, cue(1) - 0.2, NP.sensorDk, NX, 150);
    out += note('くちの くうきが、のどの おくから はなへ', t, cue(1) + 0.3 * d1, cue(2) - 0.2, C.blueUi, NX, 150);
    out += tag(NX - 60, 620, 'のどの おく', px, py + 60, win(t, cue(1) + 0.45 * d1, cue(3) - 0.2, 0.3), { col: C.blueUi, size: 46 });
    out += note('においの つぶを センサーまで はこぶ', t, cue(2) + 0.2, cue(3) - 0.2, NP.smell, NX, 150);
    out += g(smellDot(NX - 250, 470, 16) + text(NX - 216, 472, 'においの つぶ', { size: 42, w: 900, fill: NP.smell, anchor: 'start' }), { o: win(t, cue(2) + 0.2, cue(3) - 0.2, 0.3) });
    out += note('においの みちは ふたつ', t, cue(3) + 0.2, 1e9, C.ink, NX, 150);
    out += tag(215, 640, 'はなの あなから', hx - 20, hy + 10, prog(t, cue(3) + 0.25 * d3, 0.3), { col: '#1f8a8a', size: 42 });
    out += tag(215, 790, 'くちの なかから', mx, my, prog(t, cue(3) + 0.55 * d3, 0.3), { col: NP.smell, size: 42 });
    return out;
  },
});

// 6. はなを つまむと、くうきが ながれない
SCENES.push({
  id: 'pinch',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const { OX, OY, S, NX } = HD, d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3);
    const tp = cue(1) + 0.12 * d1, tr = cue(3) + 0.08 * d3;
    const pin = t < tr ? prog(t, tp, 0.5) : 1 - prog(t, tr, 0.4), fl = t < tr ? 1 - prog(t, tp + 0.4, 0.5) : prog(t, tr + 0.3, 0.5);
    const gl = fl * (0.75 + 0.25 * Math.sin(t * 5)) * (t < tr ? 1 : prog(t, tr + 1.2, 0.6));
    let in1 = flowDots(P_RETRO, t * 0.22, { n: 10, o: fl, u1: 0.84 }) + smellFlow(P_RETRO, t * 0.22 + 0.05, { n: 5, o: fl, u1: 0.62 }) + smellStay(t, -30, 62, 5, 1 - fl);
    out += g(headCut(t, { glow: gl, food: 1, pinch: pin, eye: pin > 0.5 ? 'closed' : 'open' }) + in1, { x: OX, y: OY, s: S });
    const [sx, sy] = hp(OX, OY, S, [30, -90]), [tx, ty] = hp(OX, OY, S, [0, 130]), [hx, hy] = hp(OX, OY, S, [-150, -30]);
    out += note('くうきが ながれないと とどかない', t, cue(0) + 0.3, cue(1) - 0.2, C.blueUi, NX, 150);
    out += note('くうきの ながれが とまる', t, tp + 0.7, cue(2) - 0.2, C.redUi, NX, 150);
    out += pop(cross(0, 0, 0.55), t, tp + 0.8, hx, hy, { end: tr });
    out += tag(NX - 60, 660, 'した：あまい', tx, ty, win(t, cue(2) + 0.25 * d2, tr, 0.3), { col: NP.tongueDk, size: 46 });
    out += tag(NX - 60, 300, 'センサー：とどかない', sx, sy, win(t, cue(2) + 0.55 * d2, tr, 0.3), { col: C.muted, size: 46 });
    out += qMark(NX + 250, 440, t, win(t, cue(2) + 0.6 * d2, tr, 0.3), 150);
    out += note('あまいけど、なにあじか わからない', t, cue(2) + 0.2, cue(3) - 0.2, C.ochre, NX, 150);
    out += note('てを はなすと、においが とどく', t, tr + 0.3, 1e9, NP.smell, NX, 150);
    out += pop(berry(1.0), t, tr + 1.6, NX - 230, 330);
    out += kidShow('S', t, 1660, 850, { s: 0.55, start: cue(4) - 1.0, n: 0 });
    return out;
  },
});

// 7. はく いきが、においを はこぶ
SCENES.push({
  id: 'exhale',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const OX = 700, OY = 470, S = 1.08, NX = 1470, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const exO = win(t, cue(2) + 0.1, cue(3) - 0.2, 0.4), inO = prog(t, cue(3) + 0.1, 0.4), clO = prog(t, cue(1) + 0.2, 0.4);
    let in1 = smellStay(t, 78, 100, 6, clO, 20);
    in1 += flowDots(P_OUT, t * 0.2, { n: 11, o: exO, col: NP.out }) + smellFlow(P_OUT, t * 0.2 + 0.04, { n: 5, o: exO, u0: 0.2, u1: 0.66 });
    in1 += flowDots(P_IN, t * 0.2, { n: 11, o: inO, col: NP.flow });
    out += `<rect x="${OX - 190}" y="${OY + 330 * S}" width="460" height="26" rx="10" fill="#c3ccd4" stroke="${NP.modelLn}" stroke-width="5"/>`;
    out += g(headCut(t, { model: true }) + in1, { x: OX, y: OY, s: S });
    out += pop(badge('2015ねん　アメリカの イェールだいがく', { fill: C.ink, size: fit('2015ねん　アメリカの イェールだいがく', 760, 44) }), t, cue(0) + 0.2, NX, 150, { end: cue(1) - 0.2 });
    out += tag(NX, 330, '3Dプリンターで つくった のど', OX + 250 * S, OY - 120 * S, win(t, cue(0) + 0.4 * d0, cue(1) - 0.2, 0.3), { col: C.blueUi, size: 42 });
    out += g(ctext(NX, 470, 'くうきの ながれを しらべた', { size: 42, w: 900, fill: C.muted }), { o: win(t, cue(0) + 0.7 * d0, cue(1) - 0.2, 0.3) });
    const [cx, cy] = hp(OX, OY, S, [78, 100]);
    out += g(`<circle cx="${cx}" cy="${cy}" r="${62 + Math.sin(t * 4) * 4}" fill="none" stroke="${NP.smell}" stroke-width="7" stroke-dasharray="16 10"/>`, { o: win(t, cue(1) + 0.3, cue(2) - 0.1, 0.3) });
    out += note('くちの おく', t, cue(1) + 0.2, cue(2) - 0.2, NP.smell, NX, 150);
    out += tag(NX, 420, 'つぶが たまりやすい ばしょ', cx + 50, cy - 20, win(t, cue(1) + 0.3 * d1, cue(2) - 0.2, 0.3), { col: NP.smell, size: 42 });
    out += note('はく いき', t, cue(2) + 0.1, cue(3) - 0.2, NP.out, NX, 150);
    out += g(ctext(NX, 330, 'つぶを よく ひろって', { size: 48, w: 900, fill: NP.out }) + ctext(NX, 400, 'はなへ はこぶ', { size: 48, w: 900, fill: NP.out }), { o: win(t, cue(2) + 0.35 * d2, cue(3) - 0.2, 0.3) });
    out += note('すう いき', t, cue(3) + 0.1, 1e9, NP.flow, NX, 150);
    out += g(ctext(NX, 330, 'つぶの よこを', { size: 48, w: 900, fill: NP.flow }) + ctext(NX, 400, 'とおりすぎる', { size: 48, w: 900, fill: NP.flow }), { o: prog(t, cue(3) + 0.35 * (cueE(3) - cue(3)), 0.3) });
    return out;
  },
});

// 8. かぜで あじが うすいのも おなじ
SCENES.push({
  id: 'cold',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const d0 = cueE(0) - cue(0);
    out += g(bigFace(t, { sick: 1, mouth: 'flat', eyes: 'open' }), { x: 480, y: 440, s: 0.9 });
    // ごはん（オムライス）
    out += g(`<ellipse cx="0" cy="40" rx="190" ry="44" fill="#fff" stroke="#c9c2b2" stroke-width="6"/><path d="M -130 30 Q -120 -70 0 -74 Q 120 -70 130 30 Q 0 60 -130 30 Z" fill="#f6c94a" stroke="#d9a400" stroke-width="5"/><path d="M -60 -30 q 20 -20 40 0 t 40 0 t 40 0" fill="none" stroke="${NP.berry}" stroke-width="14" stroke-linecap="round"/>`, { x: 480, y: 760, s: 0.8 });
    out += note('かぜで はなが つまる', t, cue(0) + 0.2, cue(1) - 0.2, C.blueUi, 1320, 150, 900);
    out += pop(`<g filter="url(#shadow)"><ellipse rx="230" ry="96" fill="#fff"/><circle cx="-170" cy="110" r="22" fill="#fff"/><circle cx="-210" cy="150" r="12" fill="#fff"/></g>` + ctext(0, 4, 'あじが うすい…', { size: 56, w: 900, fill: C.muted }), t, cue(0) + 0.5 * d0, 1020, 300, { end: cue(1) - 0.2 });
    const zO = prog(t, cue(1) - 0.1, 0.4), ZX = 1330, ZY = 500;
    if (zO > 0) {
      const in1 = smellStay(t, 60, 80, 5, 1, 34) + g(cross(0, 0, 0.42), { x: 70, y: -40 });
      out += g(`<clipPath id="cdz"><circle r="318"/></clipPath><circle r="326" fill="#fff" stroke="${C.blueUi}" stroke-width="12" filter="url(#shadow)"/><g clip-path="url(#cdz)">` + g(headCut(t, { block: 1, food: 1 }) + in1, { x: 30, y: 20, s: 0.86 }) + `</g>`, { x: ZX, y: ZY, o: zO, s: lerp(0.9, 1, eo(zO)) });
      out += note('においが はなの おくまで とどかない', t, cue(1) + 0.3, 1e9, NP.smell, 1320, 110, 900);
    }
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
      const CX = 960, CY = 320, NX = -530, L1 = 'においが はなの おくに とどかない';
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: fit(L1, 960, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(g(headCut(t, { food: 1, pinch: 1, eye: 'closed' }) + smellStay(t, -30, 62, 5, 1), { s: 0.56 }), t, 1.8, 760, 650);
      a += pop(g(cross(0, 0, 0.5), {}), t, 2.4, 680, 630);
      a += pop(badge('においが とどかない', { fill: NP.smell, size: 46 }), t, 2.6, 1280, 600);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`, d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
      const items = [
        [dot(C.blueUi), 'いろの ちがう ジュースを 2つ（おとなに たのむ）', C.ink, cue(1) + 0.1 * d1],
        [dot(C.accent), 'めを つぶり、はなを つまんで のみくらべる', C.ink, cue(1) + 0.55 * d1],
        [dot(C.ochre), 'よそうして から、てを はなして たしかめる', C.ink, cue(2) + 0.2],
        [warnIcon(), 'むせないように、すわって すこしずつ のむ', C.red, cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 340 + i * 112); });
      const PX = 1580, PY = 510, W = 520, H = 540;
      const panel = (inner, lab, col) => card(W, H) + inner + ctext(0, -222, lab, { size: fit(lab, 470, 40, 900), w: 900, fill: col });
      const p1 = win(t, cue(1) + 0.1 * d1, cue(1) + 0.55 * d1, 0.3);
      if (p1 > 0) b += g(panel(g(cup('#e23d4b', { straw: false }), { x: -110, y: 30, s: 1.3 }) + g(cup('#f5a623', { straw: false }), { x: 110, y: 30, s: 1.3 }), 'いろの ちがう ジュース', C.blueUi), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(1) + 0.55 * d1, cue(2) + 0.45 * d2, 0.3);
      if (p2 > 0) b += g(panel(g(cup('#e23d4b', { s: 0.62 }), { x: -150, y: 170 }) + g(bigFace(t, { pinch: 1, eyes: 'closed', straw: true }), { x: 20, y: 20, s: 0.66 }) + qMark(170, -120, t, 1, 90), 'めを つぶって、はなを つまむ', C.accent), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(2) + 0.45 * d2, cue(3) - 0.1, 0.3);
      if (p3 > 0) b += g(panel(g(bigFace(t, { eyes: 'smile', mouth: 'open' }), { x: -30, y: 30, s: 0.66 }) + g(berry(0.6), { x: 170, y: -110 }), 'てを はなすと…？', C.ochre), { x: PX, y: PY, o: p3 });
      const p4 = prog(t, cue(3) - 0.1, 0.3);
      if (p4 > 0) {
        const chair = `<rect x="-150" y="96" width="250" height="22" rx="8" fill="#b98a5a"/><rect x="78" y="-120" width="22" height="330" rx="8" fill="#b98a5a"/><rect x="-146" y="110" width="20" height="100" rx="6" fill="#9a7048"/>`;
        const kid = `<line x1="-40" y1="84" x2="-120" y2="84" stroke="${C.blueUi}" stroke-width="38" stroke-linecap="round"/><line x1="-120" y1="84" x2="-120" y2="190" stroke="${C.blueUi}" stroke-width="34" stroke-linecap="round"/><ellipse cx="-128" cy="204" rx="30" ry="14" fill="#6b4a3a"/>` +
          `<rect x="-52" y="-50" width="104" height="150" rx="40" fill="#e0715f"/><line x1="-20" y1="-10" x2="-96" y2="10" stroke="${NP.skin}" stroke-width="24" stroke-linecap="round"/>` +
          `<circle cx="-8" cy="-112" r="70" fill="${NP.skin}"/><path d="M -78 -116 Q -84 -190 -8 -186 Q 70 -188 62 -100 Q 40 -150 -20 -150 Q -60 -150 -78 -116 Z" fill="${NP.hair}"/><circle cx="-40" cy="-108" r="8" fill="${NP.hair}"/><path d="M -56 -80 Q -44 -72 -34 -80" fill="none" stroke="${NP.hair}" stroke-width="5" stroke-linecap="round"/>`;
        b += g(panel(chair + kid + g(cup('#f5a623', { s: 0.42 }), { x: -116, y: 6 + Math.sin(t * 2.5) * 4 }), 'すわって、すこしずつ', C.red), { x: PX, y: PY, o: p4 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「はな」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
