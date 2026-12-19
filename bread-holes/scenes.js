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
const TOPIC = 'パンの あな';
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
// みのまわり図鑑 動画「パンの なかに あなが たくさん あるのは なぜ？」
// 出どころ：everyday-trivia trivia/bread-holes.md（メモ：ideas/notes/bread-holes.md）
// 色の約束：くうきの あわ＝しろ（はいいろの ふち）、たんさんガス＝あおい つぶ、みず＝みずいろ、イースト＝きいろ、
//           グルテン＝ちゃいろの せん、やけた あな＝こい クリーム。
// 絵の約束：こどもは ナイフ・オーブン・トースターを さわらない（こねる ては おとなの て）。
//           イーストは あなを あけない（ガスを だすだけ）。ガスは まず みずへ、いっぱいに なってから あわへ。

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
const mod = (a, n) => ((a % n) + n) % n;
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// まるい まど（おおきく みる）
const lensWin = (id, x, y, r, inner, o = 1, bg = '#fff') => o <= 0 ? '' : g(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 12}" fill="#fff" filter="url(#shadow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r + 6}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>`, { o });
const dotLine = (x1, y1, x2, y2, o = 1) => o <= 0 ? '' : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity="${f1(o)}"/>`;

// ---------- この動画の絵 ----------
const BR = {
  crust: '#c98a4b', crustD: '#a8692f', crumb: '#f9ecce', hole: '#e6cb93', holeD: '#cfa968',
  dough: '#f3e3bd', doughD: '#d2b67c', air: '#ffffff', airL: '#8f8f86', co2: '#3f86d6', water: '#bfe3f2', waterD: '#7fbdd6',
  yeast: '#f2c552', yeastD: '#b8902a', gluten: '#a9794c', wall: '#fbf1dc', wallD: '#f4e6c8', table: '#dcae74', tableD: '#b98448',
  oven: '#5b5a52', hot: '#f08a3c', skin: '#f6cfae', skinD: '#dba77f', tin: '#8f979f',
};
const MEMO = {};
const memo = (k, fn) => (k in MEMO ? MEMO[k] : (MEMO[k] = fn()));
// かたちの なかに まるを ならべる（inside(x, y, r) が true の ところ）。きまった ならび
function scatter(key, n, inside, rmin, rmax, seed, gap, bx, by, bw, bh, pw = 1.6) {
  return memo('sc' + key, () => {
    const out = [];
    for (let i = 0; i < 9000 && out.length < n; i++) {
      const rr = rmin + (rmax - rmin) * Math.pow(rnd(i, seed), pw), x = bx + rnd(i, seed + 1.3) * bw, y = by + rnd(i, seed + 2.7) * bh;
      if (!inside(x, y, rr)) continue;
      if (out.some(p => Math.hypot(p.x - x, p.y - y) < p.r + rr + gap)) continue;
      out.push({ x, y, r: rr, k: 0.78 + rnd(i, seed + 3.1) * 0.22, a: (rnd(i, seed + 4.9) - 0.5) * 40 });
    }
    return out;
  });
}
const holesSvg = (ps, fill = BR.hole, edge = BR.holeD) => ps.map(p =>
  `<ellipse cx="${f1(p.x)}" cy="${f1(p.y)}" rx="${f1(p.r)}" ry="${f1(p.r * p.k)}" transform="rotate(${f1(p.a)} ${f1(p.x)} ${f1(p.y)})" fill="${fill}"/>` +
  (p.r > 5 ? `<path d="M ${f1(p.x - p.r * 0.8)} ${f1(p.y - p.r * 0.2)} Q ${f1(p.x)} ${f1(p.y - p.r * p.k * 1.05)} ${f1(p.x + p.r * 0.8)} ${f1(p.y - p.r * 0.2)}" transform="rotate(${f1(p.a)} ${f1(p.x)} ${f1(p.y)})" fill="none" stroke="${edge}" stroke-width="${f1(Math.max(1.5, p.r * 0.16))}" stroke-linecap="round"/>` : '')).join('');
// しょくパン 1まい（まんなかが 0,0。w は はば）。あなは こまかく そろって いる
function shokupan(w, { seed = 7, holes = true } = {}) {
  return memo(`sk${w}_${seed}_${holes}`, () => {
    const h = w * 1.02, x0 = -w / 2, y0 = -h / 2, b = Math.max(8, w * 0.055);
    const path = `M ${x0 + 6} ${y0 + h} L ${x0 + 2} ${y0 + w * 0.1} Q ${x0} ${y0} ${x0 + w * 0.12} ${y0 + 2} L ${x0 + w - w * 0.12} ${y0 + 2} Q ${x0 + w} ${y0} ${x0 + w - 2} ${y0 + w * 0.1} L ${x0 + w - 6} ${y0 + h} Z`;
    let s = `<path d="${path}" fill="${BR.crust}" stroke="${BR.crustD}" stroke-width="${f1(b * 0.3)}" stroke-linejoin="round"/>`;
    s += `<rect x="${f1(x0 + b + 2)}" y="${f1(y0 + b + 1)}" width="${f1(w - 2 * b - 4)}" height="${f1(h - 2 * b - 1)}" rx="${f1(b * 1.6)}" fill="${BR.crumb}"/>`;
    if (holes) {
      const ix = x0 + b + 6, iy = y0 + b + 5, iw = w - 2 * b - 12, ih = h - 2 * b - 9;
      s += holesSvg(scatter(`sk${w}_${seed}`, Math.round(w * w / 400), (x, y, r) => x - r > ix && x + r < ix + iw && y - r > iy && y + r < iy + ih, w * 0.011 + 1, w * 0.024 + 1.5, seed, w * 0.008 + 1, ix, iy, iw, ih));
    }
    return s;
  });
}
// フランスパンの わぎり（まんなかが 0,0）。おおきい あなと ちいさい あなが まじる
function baguette(rx, ry, { seed = 5, holes = true } = {}) {
  return memo(`bg${rx}_${ry}_${seed}_${holes}`, () => {
    const b = Math.max(9, rx * 0.085);
    let s = `<ellipse rx="${rx}" ry="${ry}" fill="${BR.crust}" stroke="${BR.crustD}" stroke-width="${f1(b * 0.3)}"/><ellipse rx="${f1(rx - b)}" ry="${f1(ry - b)}" fill="${BR.crumb}"/>`;
    if (holes) {
      const ax = rx - b - 5, ay = ry - b - 5;
      s += holesSvg(scatter(`bg${rx}_${seed}`, 44, (x, y, r) => Math.hypot(x / (ax - r), y / (ay - r)) < 1, rx * 0.035, rx * 0.2, seed, rx * 0.04, -ax, -ay, ax * 2, ay * 2, 2.4));
    }
    return s;
  });
}
// くうきの あわ（しろ・はいいろの ふち）
const airB = (x, y, r, o = 1) => o <= 0 || r <= 0.2 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${BR.air}" stroke="${BR.airL}" stroke-width="${f1(Math.max(2, r * 0.12))}" opacity="${f1(o)}"/>` + (r > 9 ? `<path d="M ${f1(x - r * 0.55)} ${f1(y - r * 0.2)} A ${f1(r * 0.6)} ${f1(r * 0.6)} 0 0 1 ${f1(x - r * 0.1)} ${f1(y - r * 0.58)}" fill="none" stroke="#d9d9d2" stroke-width="${f1(Math.max(2, r * 0.1))}" stroke-linecap="round" opacity="${f1(o)}"/>` : '');
// たんさんガスの つぶ（あお）
const gasDot = (x, y, r = 11, o = 1) => o <= 0 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${BR.co2}" stroke="#fff" stroke-width="3" opacity="${f1(o)}"/>`;
// イースト（きいろ。ちいさな なかま）。munch：たべて いる
function yeastCell(r, t = 0, { munch = 0, seed = 0 } = {}) {
  const mo = munch > 0 ? Math.abs(Math.sin(t * 9)) : 0;
  let o = `<circle cx="${f1(r * 0.9)}" cy="${f1(-r * 0.58)}" r="${f1(r * 0.36)}" fill="${BR.yeast}" stroke="${BR.yeastD}" stroke-width="${f1(r * 0.07)}"/>`;
  o += `<ellipse rx="${r}" ry="${f1(r * 0.86 * (1 + Math.sin(t * 2.2 + seed) * 0.025))}" fill="${BR.yeast}" stroke="${BR.yeastD}" stroke-width="${f1(r * 0.07)}"/>`;
  o += `<ellipse cx="${f1(-r * 0.4)}" cy="${f1(-r * 0.42)}" rx="${f1(r * 0.2)}" ry="${f1(r * 0.11)}" fill="#fff" opacity="0.55" transform="rotate(-28 ${f1(-r * 0.4)} ${f1(-r * 0.42)})"/>`;
  o += `<circle cx="${f1(-r * 0.3)}" cy="${f1(-r * 0.1)}" r="${f1(r * 0.085)}" fill="${C.ink}"/><circle cx="${f1(r * 0.3)}" cy="${f1(-r * 0.1)}" r="${f1(r * 0.085)}" fill="${C.ink}"/>`;
  o += `<circle cx="${f1(-r * 0.52)}" cy="${f1(r * 0.14)}" r="${f1(r * 0.12)}" fill="#f1a07e" opacity="0.6"/><circle cx="${f1(r * 0.52)}" cy="${f1(r * 0.14)}" r="${f1(r * 0.12)}" fill="#f1a07e" opacity="0.6"/>`;
  o += munch > 0 ? `<ellipse cx="0" cy="${f1(r * 0.26)}" rx="${f1(r * 0.17)}" ry="${f1(r * (0.05 + 0.13 * mo))}" fill="#7a2f28"/>`
    : `<path d="M ${f1(-r * 0.17)} ${f1(r * 0.2)} Q 0 ${f1(r * 0.36)} ${f1(r * 0.17)} ${f1(r * 0.2)}" fill="none" stroke="${C.ink}" stroke-width="${f1(r * 0.06)}" stroke-linecap="round"/>`;
  return o;
}
const sugarCube = (s = 1) => `<g transform="scale(${s})"><rect x="-18" y="-18" width="36" height="36" rx="7" fill="#fff" stroke="#c9c0aa" stroke-width="3"/><path d="M -8 -8 L 2 -8 M -8 -1 L -3 -1" stroke="#e4dccb" stroke-width="3" stroke-linecap="round"/></g>`;
// ガラスの ボウル（ふちの まんなかが 0,0）
const bowlPath = w => `M ${-w / 2} 0 Q ${-w / 2 + 10} ${f1(w * 0.42)} 0 ${f1(w * 0.44)} Q ${w / 2 - 10} ${f1(w * 0.42)} ${w / 2} 0 Z`;
const bowlBack = w => `<path d="${bowlPath(w)}" fill="#e8f3f6"/>`;
const bowlFront = w => `<path d="${bowlPath(w)}" fill="#cfe6ee" opacity="0.28"/><path d="${bowlPath(w)}" fill="none" stroke="#8fb3c2" stroke-width="7" stroke-linejoin="round"/><path d="M ${-w / 2 - 12} 0 L ${w / 2 + 12} 0" stroke="#8fb3c2" stroke-width="10" stroke-linecap="round"/><path d="M ${f1(-w * 0.36)} ${f1(w * 0.1)} Q ${f1(-w * 0.33)} ${f1(w * 0.26)} ${f1(-w * 0.2)} ${f1(w * 0.34)}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.8"/>`;
// おとなの うでと て（ななめ うえから のびて くる）。(x1,y1) が ての ひら。side：-1 ひだりて、1 みぎて
function armHand(x0, y0, x1, y1, side) {
  const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI - 90, mx = lerp(x0, x1, 0.56), my = lerp(y0, y1, 0.56);
  let o = `<line x1="${f1(mx)}" y1="${f1(my)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${BR.skinD}" stroke-width="66" stroke-linecap="round"/><line x1="${f1(mx)}" y1="${f1(my)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${BR.skin}" stroke-width="58" stroke-linecap="round"/>`;
  o += `<line x1="${x0}" y1="${y0}" x2="${f1(mx)}" y2="${f1(my)}" stroke="#b9c9d1" stroke-width="100" stroke-linecap="round"/><line x1="${x0}" y1="${y0}" x2="${f1(mx)}" y2="${f1(my)}" stroke="#eef4f7" stroke-width="92" stroke-linecap="round"/>`;
  // て（ゆびを そろえて おす）
  let h = `<ellipse cx="${-side * 50}" cy="8" rx="20" ry="34" fill="${BR.skin}" stroke="${BR.skinD}" stroke-width="4" transform="rotate(${side * 38} ${-side * 50} 8)"/>`;
  h += `<path d="M -50 -6 Q -54 62 -30 74 Q 0 88 30 74 Q 54 62 50 -6 Q 0 -30 -50 -6 Z" fill="${BR.skin}" stroke="${BR.skinD}" stroke-width="4" stroke-linejoin="round"/>`;
  h += [-22, 0, 22].map(x => `<line x1="${x}" y1="40" x2="${x}" y2="78" stroke="${BR.skinD}" stroke-width="3.5" stroke-linecap="round"/>`).join('');
  return o + `<g transform="translate(${f1(x1)} ${f1(y1)}) rotate(${f1(a)})">${h}</g>`;
}
// きじの なかの あわの ならび（u：よこ -1〜1、v：たかさ 0〜1）
const DB = (() => { const out = []; for (let i = 0; out.length < 20 && i < 400; i++) { const u = -0.86 + rnd(i, 41) * 1.72, v = 0.12 + rnd(i, 42) * 0.74, r = 11 + rnd(i, 43) * 9; if (out.some(p => Math.hypot((p.u - u) * 5, (p.v - v) * 3.2) < 0.55)) continue; out.push({ u, v, r }); } return out; })();
// かた（よこから）と きじ。(0,0) は かたの そこの まんなか。W：うちがわの はば、H：かたの たかさ、h：きじの たかさ
//   bk：あわの おおきさ、set：0 やわらかい きじ 〜 1 かたまった パン（あわ → あな）、gas：あわの なかの ガス
function tinDough(W, H, h, { dome = 34, bk = 1, set = 0, crust = 0, n = 20, wob = 0, t = 0 } = {}) {
  const d = `M ${-W / 2} 0 L ${-W / 2} ${f1(-h)} Q 0 ${f1(-h - dome * 2)} ${W / 2} ${f1(-h)} L ${W / 2} 0 Z`;
  let o = `<path d="${d}" fill="${mix(BR.dough, BR.crumb, set)}" stroke="${mix(BR.doughD, BR.crustD, crust)}" stroke-width="5" stroke-linejoin="round"/>`;
  if (crust > 0) o += `<path d="M ${-W / 2} ${f1(-h + 18)} L ${-W / 2} ${f1(-h)} Q 0 ${f1(-h - dome * 2)} ${W / 2} ${f1(-h)} L ${W / 2} ${f1(-h + 18)} Q 0 ${f1(-h - dome * 2 + 30)} ${-W / 2} ${f1(-h + 18)} Z" fill="${BR.crust}" opacity="${f1(crust)}"/>`;
  DB.slice(0, n).forEach((p, i) => {
    const x = p.u * (W / 2 - 34), y = -p.v * (h + dome * (1 - p.u * p.u) * 0.8), r = p.r * bk * (1 + (wob ? Math.sin(t * 5 + i * 1.7) * 0.05 * wob : 0));
    o += set > 0.5 ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 0.9)}" fill="${BR.hole}" stroke="${BR.holeD}" stroke-width="2.5"/>` : airB(x, y, r);
  });
  o += `<path d="M ${-W / 2 - 9} ${-H} L ${-W / 2 - 9} 9 L ${W / 2 + 9} 9 L ${W / 2 + 9} ${-H}" fill="none" stroke="${BR.tin}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>`;
  return o;
}
// だいどころ（かべ と テーブル）
function kitchen() {
  let o = `<rect width="1920" height="1080" fill="${BR.wall}"/>` + [...Array(13)].map((_, i) => `<rect x="${i * 160 - 20}" y="0" width="60" height="660" fill="${BR.wallD}" opacity="0.7"/>`).join('');
  return o;
}
const tableTop = () => `<rect x="0" y="650" width="1920" height="430" fill="${BR.table}"/><rect x="0" y="650" width="1920" height="16" fill="#eccb9c"/><line x1="0" y1="760" x2="1920" y2="760" stroke="${BR.tableD}" stroke-width="3" opacity="0.4"/><line x1="0" y1="900" x2="1920" y2="900" stroke="${BR.tableD}" stroke-width="3" opacity="0.4"/>`;
const plate = (rx = 230) => `<ellipse cx="0" cy="8" rx="${rx}" ry="${f1(rx * 0.17)}" fill="#000" opacity="0.1"/><ellipse rx="${rx}" ry="${f1(rx * 0.16)}" fill="#fff" stroke="#d9d3c4" stroke-width="4"/><ellipse rx="${f1(rx * 0.68)}" ry="${f1(rx * 0.1)}" fill="none" stroke="#e7e1d2" stroke-width="3"/>`;
const chamL = (t, x, y, o = {}) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${kidShow('K', t, x, y, { ...o, bubble: false })}</g>`;

const OPTS = [['①', 'こねる ときに はいった、くうきの あわ'], ['②', 'ちいさな いきものが、ほった あな'], ['③', 'やく ときに でた、けむりの あと']];

// 1. つかみ：あさごはんの しょくパン。きりくちは あなだらけ。フランスパンも
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), SX = 1130, FX = 1610;
    let out = kitchen();
    out += kidShow('S', t, 230, 770, { s: 0.6, start: 0.1, n: 0, look: [8, 2], bubble: false, pose: 'stand' });
    out += kidShow('B', t, 450, 770, { s: 0.6, start: 0.3, n: 1, look: [8, 2], bubble: false, pose: 'stand' });
    out += tableTop();
    // しょくパン
    out += g(plate(240), { x: SX, y: 700 }) + pop(shokupan(340, { seed: 7 }), t, 0.2, SX, 512);
    out += lab(SX, 790, 'しょくパン', prog(t, c0 + 0.3, 0.3), { size: 44, col: BR.crustD });
    // おおきく みる
    const lO = win(t, cueF(0, 0.38), c2 - 0.15, 0.3);
    if (lO > 0) {
      const ps = scatter('hookzoom', 46, (x, y, r) => Math.hypot(x, y) < 215 - r * 0.2, 13, 34, 9, 7, -220, -220, 440, 440);
      out += dotLine(SX + 120, 440, FX - 170, 400, lO);
      out += `<circle cx="${SX + 80}" cy="460" r="46" fill="none" stroke="${C.blueUi}" stroke-width="7" opacity="${f1(lO)}"/>`;
      out += lensWin('hk1', FX, 400, 190, g(holesSvg(ps), { x: FX, y: 400 }), lO, BR.crumb);
      out += lab(FX, 150, 'ちいさな あなが いっぱい', lO * prog(t, cueF(0, 0.55), 0.3), { size: 46, col: C.blueUi });
    }
    // フランスパン
    out += g(plate(220), { x: FX, y: 700, o: prog(t, c2 - 0.1, 0.3) }) + pop(baguette(180, 138, { seed: 5 }), t, c2, FX, 552);
    out += lab(FX, 790, 'フランスパン', prog(t, c2 + 0.3, 0.3), { size: 44, col: BR.crustD });
    out += lab(FX, 345, 'こっちも あなだらけ', win(t, cueF(2, 0.45), c3 - 0.2, 0.3), { size: 44, col: C.blueUi });
    // ふしぎ
    out += pop(bigQ(150), t, cueF(3, 0.4), 800, 235);
    out += lab(1260, 190, 'どうして あなが あるの？', win(t, c3 + 0.3, 1e9, 0.3), { size: 56, col: C.redUi });
    out += talkBubble('B', 500, 330, 462, 540, 46);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${BR.crustD}">パン</tspan>の なかに、</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">あな</tspan>が たくさん あるのは なぜ？</text>`, { x: 960, y: 470, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(shokupan(230, { seed: 12 }), t, tt0 + 1.6, 820, 690) + pop(baguette(130, 100, { seed: 8 }), t, tt0 + 1.8, 1110, 700);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'パンの あなの もとは、なに？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const XX = 1690, YY = 330;
    let ab = `<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/>`;
    ab += g(shokupan(170, { seed: 3 }), { x: -10, y: -10, r: -6 }) + g(bigQ(70), { x: 84, y: 84 });
    out += pop(ab, t, cue(0) + 0.6, XX, YY);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. こねると グルテンの あみ。くうきが まきこまれて ちいさな あわに（あなの もと）
SCENES.push({
  id: 'knead',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 620, BY = 520, BW = 620, LX = 1400, LY = 470, LR = 235;
    let out = paperBg();
    const Tw0 = cueF(0, 0.28), Tw1 = cueF(0, 0.6), Tk = cueF(0, 0.66), Tstop = cueF(3, 0.42);
    const kn = Math.min(prog(t, Tk, 0.5), 1 - prog(t, Tstop, 0.5));  // こねて いる
    const sq = Math.sin((t - Tk) * 5) * kn, dk = prog(t, Tw1 - 0.6, 1.0);  // きじに なる
    // ボウル と なかみ
    out += g(bowlBack(BW), { x: BX, y: BY });
    const DY = BY + 138, rx = lerp(200, 232, dk) + 12 * sq, ry = lerp(96, 118, dk) - 9 * sq;
    let dough = `<clipPath id="kbowl"><path d="${bowlPath(BW)}" transform="translate(${BX} ${BY - 300})"/><rect x="${BX - 400}" y="${BY - 320}" width="800" height="322"/></clipPath>`;
    let inner = dk < 1 ? `<path d="M ${BX - 200} ${DY + 66} Q ${BX - 150} ${DY - 30} ${BX - 40} ${DY - 78} Q ${BX} ${DY - 92} ${BX + 40} ${DY - 78} Q ${BX + 150} ${DY - 30} ${BX + 200} ${DY + 66} Q ${BX} ${DY + 120} ${BX - 200} ${DY + 66} Z" fill="#ffffff" stroke="#cfc6b0" stroke-width="5" stroke-linejoin="round" opacity="${f1(1 - dk)}"/>` : '';
    inner += g(`<ellipse cx="${BX}" cy="${DY}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="5"/>`, { o: dk });
    // きじの なかの あわ（こねる ときに はいる）
    const NB = 14;
    for (let i = 0; i < NB; i++) {
      const st = c2 + 0.9 + i * 0.3, a = (i / NB) * Math.PI * 2 + rnd(i, 5) * 0.8, rr = 0.25 + rnd(i, 6) * 0.55;
      const x = BX + Math.cos(a) * rx * rr, y = DY + Math.sin(a) * ry * rr * 0.9;
      inner += airB(x, y, (9 + rnd(i, 7) * 6) * back(prog(t, st, 0.3)));
    }
    out += inner;
    // みずを いれる
    const wO = win(t, Tw0 - 0.5, Tk - 0.1, 0.3);
    if (wO > 0) {
      const tilt = -50 * Math.min(prog(t, Tw0 - 0.2, 0.4), 1 - prog(t, Tw1 - 0.2, 0.3));
      const pour = Math.min(prog(t, Tw0 + 0.2, 0.2), 1 - prog(t, Tw1 - 0.2, 0.2));
      let cup = `<g transform="translate(900 300) rotate(${f1(tilt)})"><rect x="-60" y="-80" width="120" height="150" rx="14" fill="#e8f3f6" stroke="#8fb3c2" stroke-width="6"/><rect x="-52" y="${f1(-20 + 40 * prog(t, Tw0 + 0.2, Tw1 - Tw0))}" width="104" height="${f1(82 - 40 * prog(t, Tw0 + 0.2, Tw1 - Tw0))}" rx="8" fill="${BR.water}"/><path d="M 60 -40 Q 104 -30 104 0 Q 104 30 60 40" fill="none" stroke="#8fb3c2" stroke-width="8"/></g>`;
      if (pour > 0) cup += `<path d="M 834 262 Q 760 300 ${BX + 60} ${DY - 120}" fill="none" stroke="${BR.waterD}" stroke-width="${f1(14 * pour)}" stroke-linecap="round" opacity="0.9"/>`;
      out += g(cup, { o: wO });
      out += tag(960, 300, 1130, 220, 'みず', wO * prog(t, Tw0, 0.3), { size: 46, col: C.blueUi });
    }
    out += tag(BX - 90, DY - 30, 250, 330, 'こむぎこ', win(t, c0 + 0.2, Tk - 0.1, 0.3), { size: 46, col: C.ochre });
    // こねる て
    if (kn > 0) {
      const lift = (1 - kn) * 220;
      out += g(armHand(BX - 400, -70, BX - 120, DY - ry - 74 + 18 * Math.max(0, sq) - lift, -1) + armHand(BX + 400, -70, BX + 120, DY - ry - 74 + 18 * Math.max(0, -sq) - lift, 1), { o: kn });
    }
    out += g(bowlFront(BW), { x: BX, y: BY });
    out += lab(200, 470, 'こねる', win(t, Tk + 0.2, c1 + 1.5, 0.3), { size: 56, col: C.accent });
    // まるい まど：きじの なか
    const lO = prog(t, c1 - 0.3, 0.4);
    if (lO > 0) {
      const st = 1 + 0.34 * Math.max(0, Math.sin((t - c1) * 2.4)) * (1 - prog(t, c2 - 0.3, 0.5));
      let net = '';
      for (let i = -5; i <= 5; i++) {
        let dh = '', dv = '';
        for (let j = -6; j <= 6; j++) { const u = j * 50; dh += (j === -6 ? 'M ' : ' L ') + u + ' ' + f1(i * 56 + Math.sin(j * 1.3 + i) * 12); dv += (j === -6 ? 'M ' : ' L ') + f1(i * 56 + Math.cos(j * 1.1 + i * 2) * 12) + ' ' + u; }
        net += `<path d="${dh}" fill="none" stroke="${BR.gluten}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="${dv}" fill="none" stroke="${BR.gluten}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`;
      }
      let q = `<g transform="translate(${LX} ${LY}) scale(${f1(st * 10) / 10 === 1 ? 1 : st.toFixed(3)} ${(1 / Math.sqrt(st)).toFixed(3)})">${net}</g>`;
      // あみに つつまれた あわ
      const cells = [[-84, -84], [84, -28], [-28, 84], [140, 112], [-140, 28], [28, -140], [-112, -168], [112, -140], [-168, 140], [56, 168]];
      cells.forEach(([x, y], i) => { q += airB(LX + x, LY + y, 23 * back(prog(t, c2 + 0.9 + i * 0.42, 0.35))); });
      out += dotLine(BX + 180, DY - 40, LX - LR - 6, LY + 40, lO * 0.9);
      out += lensWin('kn1', LX, LY, LR, q, lO, BR.dough);
      // これが あなの もと
      const hi = prog(t, c3 + 0.2, 0.3);
      if (hi > 0) [[-84, -84], [84, -28], [-28, 84]].forEach(([x, y], i) => { out += `<circle cx="${LX + x}" cy="${LY + y}" r="${f1(34 + Math.sin(t * 6 + i) * 4)}" fill="none" stroke="${C.red}" stroke-width="6" opacity="${f1(hi * (1 - prog(t, Tstop + 0.3, 0.4)))}"/>`; });
    }
    out += lab(LX, 150, 'グルテン（のびる あみ）', win(t, c1 + 0.2, c2 - 0.1, 0.3), { size: 46, col: BR.gluten });
    out += lab(LX, 775, 'ゴムの ように のびて、もどる', win(t, cueF(1, 0.45), c2 - 0.1, 0.3), { size: 38 });
    out += lab(LX, 150, 'くうきの ちいさな あわ', win(t, c2 + 0.9, c3 - 0.1, 0.3), { size: 46, col: C.blueUi });
    out += lab(LX, 150, 'これが、あなの もと', prog(t, c3 + 0.2, 0.3), { size: 50, col: C.red });
    // くうきが まきこまれる
    const aO = win(t, c2 + 0.1, c3 - 0.2, 0.3);
    if (aO > 0) {
      const AR = '#6fb2d0';
      out += g(`<path d="M 150 640 Q 260 520 ${BX - 190} ${DY - 60}" fill="none" stroke="${AR}" stroke-width="11" stroke-linecap="round" stroke-dasharray="2 22"/>` + arrow2(BX - 230, DY - 80, BX - 176, DY - 52, AR, 11) +
        `<path d="M 1060 250 Q 960 380 ${BX + 196} ${DY - 96}" fill="none" stroke="${AR}" stroke-width="11" stroke-linecap="round" stroke-dasharray="2 22"/>` + arrow2(BX + 236, DY - 136, BX + 190, DY - 90, AR, 11), { o: aO });
      for (let i = 0; i < NB; i++) {
        const st = c2 + 0.3 + i * 0.3, k = prog(t, st, 0.7); if (k <= 0 || k >= 1) continue;
        const L = i % 2 === 0, x = L ? lerp(150, BX - 150, eio(k)) : lerp(1060, BX + 160, eio(k)), y = L ? lerp(640, DY - 30, eio(k)) - Math.sin(k * Math.PI) * 70 : lerp(250, DY - 50, eio(k)) + Math.sin(k * Math.PI) * 30;
        out += airB(x, y, 13, Math.min(1, (1 - k) * 4));
      }
      out += lab(200, 330, 'まわりの くうき', aO, { size: 42, col: AR });
    }
    // こねた あとは、もう はいらない
    const nO = prog(t, Tstop + 0.5, 0.4);
    if (nO > 0) {
      const AR = '#6fb2d0';
      for (let i = 0; i < 3; i++) {
        const k = mod((t - Tstop) * 0.55 + i / 3, 1), b = k < 0.5 ? k * 2 : (1 - k) * 2, x = BX + (i - 1) * 150, y = lerp(170, DY - ry - 40, eo(b));
        out += airB(x, y, 14, nO * Math.min(1, b * 4));
      }
      out += g(batsu(52), { x: BX, y: DY - ry - 110, o: nO, s: lerp(1.5, 1, eo(nO)) });
      out += lab(BX, 240, 'あたらしい くうきは、もう はいらない', nO, { size: 44, col: C.red });
    }
    return out + topBadge();
  },
});

// 4. イーストは とうを たべて たんさんガスを だす。ガスは まず みずに とけ、いっぱいに なってから あわへ
SCENES.push({
  id: 'yeast',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), YX = 330, YY = 500, WX0 = 600, WX1 = 880, AX = 1110, AY = 490;
    let out = paperBg();
    out += `<rect x="100" y="200" width="1280" height="600" rx="46" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="6"/>`;
    out += g(ctext(240, 240, 'きじの なか', { size: 32, w: 900, fill: BR.gluten }), { o: prog(t, 0.3, 0.3) });
    // みず
    const full = prog(t, cueF(3, 0.3), 0.4);
    out += `<rect x="${WX0}" y="270" width="${WX1 - WX0}" height="490" rx="60" fill="${BR.water}" stroke="${mix(BR.waterD, C.blueUi, full)}" stroke-width="${f1(5 + full * 4)}"/>`;
    out += `<path d="M ${WX0 + 40} 330 q 30 -16 60 0 t 60 0 t 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`;
    out += g(ctext((WX0 + WX1) / 2, 730, 'みず', { size: 40, w: 900, fill: C.blueUi }), { o: prog(t, c0 + 0.6, 0.3) });
    // くうきの あわ
    const E0 = cueF(1, 0.55), NW = 14, stepW = Math.max(0.3, (c3 - 0.4 - E0) / NW), P0 = cueF(3, 0.42), NP = 12, stepP = 0.42;
    let arrived = 0;
    for (let j = 0; j < NP; j++) arrived += prog(t, P0 + j * stepP + 1.9, 0.4);
    const AR = 128 + arrived * 4.2;
    out += airB(AX, AY, AR + Math.sin(t * 3) * 1.5);
    out += g(ctext(AX, 745, 'くうきの あわ', { size: 38, w: 900, fill: BR.airL }), { o: prog(t, c0 + 0.9, 0.3) });
    // ちいさな イーストたち
    out += g(yeastCell(34, t, { seed: 2 }), { x: 170, y: 590, o: 0.9 }) + g(yeastCell(28, t, { seed: 4 }), { x: 530, y: 640, o: 0.9 });
    // とうを たべる
    const eat = win(t, c1 + 0.3, E0 + 0.6, 0.2) > 0 ? 1 : 0;
    for (let i = 0; i < 4; i++) {
      const st = c1 + 0.4 + i * 0.55, k = prog(t, st, 0.9);
      if (t > c1 - 0.2 && k < 1) out += g(sugarCube(1.25), { x: lerp(180 + i * 30, YX - 20, eio(k)), y: lerp(380 + (i % 2) * 30, YY + 22, eio(k)), o: Math.min(prog(t, c1 - 0.2 + i * 0.1, 0.3), 1 - prog(k, 0.85, 0.15)), r: k * 90 });
    }
    out += lab(330, 312, 'とう（あまい もの）', win(t, c1 - 0.1, E0 + 0.3, 0.3), { size: 34, col: C.ochre });
    // イースト
    out += pop(yeastCell(92, t, { munch: eat }), t, c0 + 0.2, YX, YY);
    out += lab(YX, 660, 'イースト', prog(t, c0 + 0.6, 0.3), { size: 46, col: BR.yeastD });
    out += g(ctext(YX + 40, 728, '（ちいさな いきもの）', { size: 30, w: 700, fill: C.muted }), { o: prog(t, cueF(0, 0.6), 0.3) });
    // たんさんガス：まず みずへ
    for (let i = 0; i < NW; i++) {
      const st = E0 + i * stepW, k = prog(t, st, 1.5); if (k <= 0) continue;
      const tx = WX0 + 50 + rnd(i, 31) * (WX1 - WX0 - 100), ty = 360 + (i * 0.618 % 1) * 320;
      const x = lerp(YX + 96, tx, eio(k)), y = lerp(YY - 30, ty, eio(k)) - Math.sin(k * Math.PI) * 40 + (k >= 1 ? Math.sin(t * 2 + i) * 6 : 0);
      out += gasDot(x + (k >= 1 ? Math.cos(t * 1.6 + i * 2) * 5 : 0), y, 12, k >= 1 ? 0.8 : 1);
    }
    // いっぱいに なると、あわの なかへ
    for (let j = 0; j < NP; j++) {
      const st = P0 + j * stepP, k = prog(t, st, 2.1); if (k <= 0) continue;
      const a = j * 2.4, rr = (0.25 + rnd(j, 33) * 0.55) * (AR - 30), ex = AX + Math.cos(a) * rr, ey = AY + Math.sin(a) * rr;
      const my = 400 + (j % 4) * 60;
      const x = k < 0.5 ? lerp(YX + 96, (WX0 + WX1) / 2, k * 2) : lerp((WX0 + WX1) / 2, ex, eio((k - 0.5) * 2));
      const y = k < 0.5 ? lerp(YY - 30, my, eio(k * 2)) : lerp(my, ey, eio((k - 0.5) * 2));
      out += gasDot(x + (k >= 1 ? Math.cos(t * 2 + j) * 7 : 0), y + (k >= 1 ? Math.sin(t * 2.3 + j * 2) * 7 : 0), 12);
    }
    out += lab(YX + 100, 330, 'たんさんガス', win(t, E0 + 0.1, c2 - 0.1, 0.3), { size: 40, col: BR.co2 });
    out += lab((WX0 + WX1) / 2, 140, 'まず、みずに とける', win(t, c2 + 0.2, c3 + 0.1, 0.3), { size: 48, col: C.blueUi });
    out += burst((WX0 + WX1) / 2, 420, 'いっぱい！', t, cueF(3, 0.3), { col: C.blueUi, size: 46, end: cueE(3) + 0.3 });
    out += lab(900, 140, 'いっぱいに なると、あわの なかへ', prog(t, cueF(3, 0.45), 0.3), { size: 48, col: C.accent });
    out += g(arrow2(WX1 + 14, AY, AX - AR - 16, AY, BR.co2, 12), { o: prog(t, cueF(3, 0.45), 0.3) });
    out += kidShow('S', t, 1650, 846, { s: 0.5, start: cueE(3) - 0.5, n: 0, bubble: false });
    out += talkBubble('S', 1640, 440, 1650, 606, 44);
    return out + topBadge();
  },
});

// 5. グルテンの まくの あわが、ふうせんの ように ふくらむ。きじは やく 3ばいに
SCENES.push({
  id: 'balloon',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), CX = 740, CY = 480;
    let out = paperBg();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const gk = eio(prog(t, c0 + 0.6, cueE(0) - c0 - 0.4)), R = lerp(105, 232, gk) + Math.sin(t * 3) * 2;
      let a = `<rect x="330" y="190" width="820" height="600" rx="46" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="6"/>`;
      // グルテンの まく（ふうせん）
      a += `<circle cx="${CX}" cy="${CY}" r="${f1(R)}" fill="#fff"/><circle cx="${CX}" cy="${CY}" r="${f1(R)}" fill="none" stroke="${BR.gluten}" stroke-width="${f1(lerp(22, 11, gk))}"/>`;
      a += `<circle cx="${CX}" cy="${CY}" r="${f1(R)}" fill="none" stroke="#d9b48c" stroke-width="${f1(lerp(8, 4, gk))}" stroke-dasharray="${f1(lerp(10, 22, gk))} ${f1(lerp(14, 30, gk))}"/>`;
      a += `<path d="M ${f1(CX - R * 0.62)} ${f1(CY - R * 0.3)} A ${f1(R * 0.7)} ${f1(R * 0.7)} 0 0 1 ${f1(CX - R * 0.2)} ${f1(CY - R * 0.66)}" fill="none" stroke="#e4e4dc" stroke-width="10" stroke-linecap="round"/>`;
      // イーストたち と ガス
      const YS = [[420, 300, 0], [430, 690, 2], [1060, 720, 4]];
      YS.forEach(([x, y, sd]) => { a += g(yeastCell(42, t, { seed: sd }), { x, y }); });
      const ND = 30;
      for (let i = 0; i < ND; i++) {
        const st = c0 + 0.5 + i * 0.36, k = prog(t, st, 1.3); if (k <= 0) continue;
        const [sx, sy] = YS[i % 3], an = i * 2.4, rr = (0.15 + rnd(i, 51) * 0.62) * (R - 26), ex = CX + Math.cos(an + t * 0.25) * rr, ey = CY + Math.sin(an + t * 0.25) * rr;
        a += gasDot(lerp(sx + 30, ex, eio(k)), lerp(sy - 10, ey, eio(k)), 12);
      }
      // そとへ おす やじるし
      const pO = win(t, cueF(0, 0.55), c1 - 0.2, 0.3);
      if (pO > 0) [0, 90, 180, 270].forEach(d => { const r0 = R * 0.52, r1 = R * 0.86, an = (d + 45) * Math.PI / 180; a += g(arrow2(CX + Math.cos(an) * r0, CY + Math.sin(an) * r0, CX + Math.cos(an) * r1, CY + Math.sin(an) * r1, C.ochre, 9), { o: pO }); });
      a += tag(CX + R * 0.72, CY - R * 0.7, 1480, 250, 'グルテンの まく', prog(t, c0 + 0.5, 0.3), { size: 46, col: BR.gluten });
      a += lab(1500, 400, 'ふうせんの ように ふくらむ', win(t, cueF(0, 0.55), c1 - 0.1, 0.3), { size: 40, col: C.accent });
      // イーストは あなを あけない
      const r1 = prog(t, c1 + 0.3, 0.3), r2 = prog(t, cueF(1, 0.5), 0.3);
      a += g(g(batsu(34), { x: 1250, y: 400 }) + text(1304, 402, 'あなを あける', { size: 48, w: 900, anchor: 'start', fill: C.red }), { o: r1 });
      a += g(g(okIcon(), { x: 1250, y: 520, s: 1.4 }) + text(1304, 522, 'あわを ふくらませる', { size: 48, w: 900, anchor: 'start', fill: C.accent }), { o: r2 });
      a += g(ctext(1500, 610, '（イーストの しごと）', { size: 32, w: 700, fill: C.muted }), { o: r2 });
      out += g(a, { o: aO });
      out += g(chamL(t, 170, 846, { s: 0.68, start: c0 + 0.8, n: 0, end: c2 - 0.4 }), { o: aO });
    }
    // きじは、やく まえに やく 3ばいに
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const k = eio(prog(t, c2 + 0.5, cueE(2) - c2 - 0.9)), W = 560, h = lerp(105, 315, k), BXc = 900, BYb = 780;
      let b = g(tinDough(W, 400, h, { dome: lerp(16, 40, k), bk: lerp(0.55, 1.5, k), wob: 1, t }), { x: BXc, y: BYb });
      b += `<line x1="${BXc - W / 2 - 60}" y1="${BYb - 105}" x2="${BXc + W / 2 + 60}" y2="${BYb - 105}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" opacity="0.7"/>`;
      b += text(BXc - W / 2 - 78, BYb - 105, 'はじめ', { size: 40, w: 900, anchor: 'end' });
      b += g(arrow2(BXc + W / 2 + 110, BYb - 105, BXc + W / 2 + 110, BYb - 105 - 210 * k - 1, C.accent, 14), { o: prog(t, c2 + 0.7, 0.3) });
      b += burst(1500, 330, 'やく 3ばい', t, cueF(2, 0.72), { col: C.accent, size: 64 });
      b += lab(BXc, 190, 'やく まえの きじ', 1, { size: 46, col: BR.gluten });
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// オーブン（まどの なかに かたと きじ）。x,y は ひだりうえ
function ovenBox(w, h, glow) {
  let o = `<rect x="0" y="0" width="${w}" height="${h}" rx="26" fill="${BR.oven}"/><rect x="40" y="46" width="${w - 80}" height="${h - 150}" rx="16" fill="${mix('#3a3832', '#8a4a22', glow)}"/>`;
  o += `<rect x="60" y="62" width="${w - 120}" height="12" rx="6" fill="${mix('#6a665c', '#ff9a3c', glow)}"/><rect x="60" y="${h - 132}" width="${w - 120}" height="12" rx="6" fill="${mix('#6a665c', '#ff9a3c', glow)}"/>`;
  o += `<rect x="40" y="${h - 84}" width="${w - 80}" height="14" rx="7" fill="#8a887e"/>` + [0, 1, 2].map(i => `<circle cx="${w - 80 - i * 70}" cy="${h - 40}" r="20" fill="#d9d3c4" stroke="#3a3832" stroke-width="5"/>`).join('');
  return o;
}
// 6. オーブンで さらに ふくらむ。60どを こえると でんぷんが かたまって、あなが のこる
SCENES.push({
  id: 'oven',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), OX = 110, OY = 200, OW = 620, OH = 600, TX = 830, LX = 1250, LY = 470, LR = 200;
    let out = paperBg();
    const Tset = cueF(1, 0.3), glow = prog(t, 0.3, 1.2), rise = eio(prog(t, c0 + 0.6, cueE(0) - c0 - 0.2)), set = prog(t, Tset, 1.6), out_ = prog(t, cueF(2, 0.2), 2.4);
    // オーブン
    let ov = ovenBox(OW, OH, glow);
    ov += g(tinDough(330, 190, lerp(176, 262, rise), { dome: lerp(22, 44, rise), bk: lerp(0.8, 1.05, rise), set, crust: prog(t, c1 + 1.5, 3), n: 14, wob: 1 - set, t }), { x: OW / 2, y: OH - 150 });
    for (let i = 0; i < 4; i++) { const k = mod(t * 0.5 + i / 4, 1); ov += `<path d="M ${90 + i * 150} ${f1(OH - 150 - k * 60)} q 14 -22 0 -44 q -14 -22 0 -44" fill="none" stroke="#ffb26b" stroke-width="7" stroke-linecap="round" opacity="${f1(glow * 0.6 * Math.sin(k * Math.PI))}"/>`; }
    ov += `<rect x="40" y="46" width="${OW - 80}" height="${OH - 150}" rx="16" fill="#ffb26b" opacity="${f1(glow * 0.12)}"/><rect x="40" y="46" width="${OW - 80}" height="${OH - 150}" rx="16" fill="none" stroke="#2f2d28" stroke-width="10"/>`;
    out += g(ov, { x: OX, y: OY });
    out += lab(1300, 140, 'オーブンで、さらに ふくらむ', win(t, c0 + 0.3, c1 - 0.1, 0.3), { size: 46, col: BR.hot });
    out += g(arrow2(OX + OW / 2 + 215, OY + 330, OX + OW / 2 + 215, OY + 230, '#ffd9a8', 13), { o: win(t, c0 + 0.8, c1 - 0.1, 0.3) });
    // おんどけい（きじの なかの おんど）
    const TT = 250, TB = 700, lvl = lerp(0.3, 0.95, t < c1 ? 0.25 * prog(t, c0, c1 - c0) : 0.25 + 0.75 * prog(t, c1, (Tset - c1) / 0.282)), y60 = TB - 0.6 * (TB - TT), yl = TB - lvl * (TB - TT), over = lvl >= 0.6;
    let th = `<rect x="${TX - 20}" y="${TT - 24}" width="40" height="${TB - TT + 50}" rx="20" fill="#fff" stroke="#8f979f" stroke-width="6"/><circle cx="${TX}" cy="${TB + 44}" r="38" fill="${C.red}" stroke="#8f979f" stroke-width="6"/>`;
    th += `<rect x="${TX - 10}" y="${f1(yl)}" width="20" height="${f1(TB + 30 - yl)}" rx="8" fill="${C.red}"/>`;
    th += `<line x1="${TX - 34}" y1="${y60}" x2="${TX + 44}" y2="${y60}" stroke="${over ? C.red : C.ink}" stroke-width="7" stroke-linecap="round"/>`;
    th += g(lab(TX + 120, y60, '60ど', 1, { size: over ? 50 : 42, col: over ? C.red : C.ink }), {});
    out += g(th, { o: prog(t, c0 + 1.0, 0.4) });
    out += g(ctext(TX + 40, 200, 'きじの おんど', { size: 30, w: 900, fill: C.muted }), { o: prog(t, c0 + 1.0, 0.4) });
    // まるい まど：きじの なか（やわらかい あわ → かたまって あなが のこる）
    const lO = prog(t, c1 - 0.3, 0.4);
    if (lO > 0) {
      const ps = scatter('ovenlens', 15, (x, y, r) => Math.hypot(x, y) < LR - r * 0.5, 30, 54, 17, 12, -LR, -LR, LR * 2, LR * 2, 1.2);
      let q = '';
      ps.forEach((p, i) => {
        const wob = (1 - set) * Math.sin(t * 4 + i * 1.3), r = p.r * (1 + wob * 0.07), x = LX + p.x + wob * 4, y = LY + p.y + (1 - set) * Math.cos(t * 3 + i) * 4;
        q += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${mix('#ffffff', BR.hole, set * 0.75)}" stroke="${mix(BR.airL, BR.holeD, set)}" stroke-width="${f1(lerp(4, 7, set))}"/>`;
        // あわの なかの ガス（ぬけて いく）
        for (let j = 0; j < 3; j++) {
          const kk = clamp(out_ * 1.6 - (i * 3 + j) % 7 * 0.08), a = i * 1.7 + j * 2.1 + t * 0.8 * (1 - kk);
          q += gasDot(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45 - kk * 260, 10, 1 - kk);
        }
      });
      out += dotLine(OX + OW - 60, OY + 300, LX - LR - 8, LY + 30, lO * 0.9);
      out += lensWin('ov1', LX, LY, LR, q, lO, mix(BR.dough, BR.crumb, set));
      out += lab(LX, 760, set < 0.5 ? 'やわらかい きじ' : 'かたまった！ スポンジの よう', lO, { size: 40, col: set < 0.5 ? BR.gluten : C.accent });
    }
    out += lab(LX + 90, 150, '60どを こえると、でんぷんが かたまる', win(t, cueF(1, 0.22), c2 - 0.1, 0.3), { size: 40, col: C.red });
    out += lab(LX + 90, 150, 'ガスが ぬけても、あなは のこる', prog(t, c2 + 0.3, 0.3), { size: 44, col: C.accent });
    out += kidShow('B', t, 1760, 846, { s: 0.5, start: cueE(2) - 0.5, n: 0, bubble: false });
    out += talkBubble('B', 1716, 556, 1752, 668, 40);
    return out + topBadge();
  },
});

// 7. しょくパンは 6つに わけて うすく のばし、まいて かたに つめる。フランスパンは こねるのを ひかえる
SCENES.push({
  id: 'shape',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(shokupan(370, { seed: 21 }), t, 0.2, 400, 450);
      a += lab(400, 720, 'こまかくて、そろって いる', prog(t, cueF(0, 0.3), 0.3), { size: 40, col: BR.crustD });
      // つくりかたの 4つの だん
      const XS = [870, 1130, 1390, 1650], Y = 330, F = [0.3, 0.48, 0.62, 0.8];
      const caps = ['6つに わける', 'うすく のばす', 'くるくる まく', 'かたに つめる'];
      const pics = [
        () => [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="${-56 + (i % 3) * 56}" cy="${-26 + Math.floor(i / 3) * 56}" rx="25" ry="21" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="4"/>`).join(''),
        () => `<rect x="-84" y="10" width="168" height="22" rx="11" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="4"/><g transform="translate(${f1(Math.sin(t * 2.4) * 40)} -22)"><rect x="-56" y="-18" width="112" height="36" rx="16" fill="#d9a86c" stroke="#a87a3f" stroke-width="4"/><rect x="-84" y="-7" width="30" height="14" rx="6" fill="#a87a3f"/><rect x="54" y="-7" width="30" height="14" rx="6" fill="#a87a3f"/></g>`,
        () => { let d = ''; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 5, r = 6 + i * 0.9; d += (i ? ' L ' : 'M ') + f1(Math.cos(a) * r) + ' ' + f1(Math.sin(a) * r * 0.92); } return `<ellipse rx="64" ry="59" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="4"/><path d="${d}" fill="none" stroke="${BR.doughD}" stroke-width="5" stroke-linecap="round"/>`; },
        () => `<rect x="-88" y="-34" width="176" height="78" rx="8" fill="#e9edf0"/>` + [0, 1, 2].map(i => `<path d="M ${-74 + i * 52} -20 L ${-74 + i * 52} 14 Q ${-74 + i * 52} 34 ${-54 + i * 52} 34 Q ${-34 + i * 52} 34 ${-34 + i * 52} 14 L ${-34 + i * 52} -20" fill="none" stroke="${BR.dough}" stroke-width="20" stroke-linecap="round"/><path d="M ${-74 + i * 52} -20 L ${-74 + i * 52} 14 Q ${-74 + i * 52} 34 ${-54 + i * 52} 34 Q ${-34 + i * 52} 34 ${-34 + i * 52} 14 L ${-34 + i * 52} -20" fill="none" stroke="${BR.doughD}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`).join('') + `<path d="M -94 -46 L -94 50 L 94 50 L 94 -46" fill="none" stroke="${BR.tin}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>`,
      ];
      XS.forEach((x, i) => {
        const st = cueF(1, F[i]) - 0.3;
        a += pop(card(230, 230) + `<circle cx="-84" cy="-84" r="24" fill="${C.accent}"/>` + ctext(-84, -82, String(i + 1), { size: 30, w: 900, fill: '#fff', ls: 0 }) + pics[i]() + ctext(0, 88, caps[i], { size: 28, w: 900 }), t, st, x, Y);
        if (i < 3) a += g(arrow2(x + 118, Y, x + 142, Y, C.muted, 8), { o: prog(t, cueF(1, F[i + 1]) - 0.3, 0.3) });
      });
      // のばすと あわが わかれて ふえる
      const dO = prog(t, c2 - 0.2, 0.4);
      if (dO > 0) {
        const k = eio(prog(t, c2 + 0.8, cueE(2) - c2 - 1.0)), DXc = 1260, DYc = 640, rx = lerp(150, 400, k), ry = lerp(84, 36, k);
        let d = `<ellipse cx="${DXc}" cy="${DYc}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="5"/>`;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
          const n = i * 3 + j, x = lerp(DXc + (i - 1.5) * 62, DXc + (n - 5.5) * 60, k), y = DYc + (n % 2 ? 1 : -1) * 7 * k;
          d += airB(x, y, lerp(26, 10.5, k));
        }
        const px = DXc - rx * 0.7 + mod(t * 0.45, 1) * rx * 1.4;
        d += `<g transform="translate(${f1(px)} ${f1(DYc - ry - 30)})"><rect x="-70" y="-26" width="140" height="52" rx="24" fill="#d9a86c" stroke="#a87a3f" stroke-width="4"/><rect x="-104" y="-9" width="36" height="18" rx="8" fill="#a87a3f"/><rect x="68" y="-9" width="36" height="18" rx="8" fill="#a87a3f"/></g>`;
        a += g(d, { o: dO });
        a += lab(DXc, 770, 'のばすと、あわが わかれて ふえる', dO * prog(t, cueF(2, 0.35), 0.3), { size: 40, col: C.accent });
      }
      out += g(a, { o: aO });
    }
    // むかしながらの フランスパン
    const bO = prog(t, c3 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(baguette(200, 154, { seed: 5 }), t, c3 - 0.1, 380, 450);
      b += lab(380, 720, 'むかしながらの フランスパン', prog(t, c3 + 0.3, 0.3), { size: 38, col: BR.crustD });
      const panel = (x, id, many) => {
        const ps = many ? scatter('shpA', 60, (px, py, r) => Math.abs(px) < 165 - r && Math.abs(py) < 165 - r, 13, 20, 61, 5, -170, -170, 340, 340, 1)
          : scatter('shpB', 9, (px, py, r) => Math.abs(px) < 160 - r && Math.abs(py) < 160 - r, 24, 44, 67, 46, -170, -170, 340, 340, 1);
        return `<rect x="${x - 185}" y="265" width="370" height="370" rx="30" fill="${BR.dough}" stroke="${BR.doughD}" stroke-width="6"/>` + ps.map(p => airB(x + p.x, 450 + p.y, p.r)).join('');
      };
      b += g(panel(930, 'a', true) + lab(930, 200, 'よく こねる', 1, { size: 42, col: C.muted }) + ctext(930, 690, 'あわが おおい・まくが うすい', { size: 28, w: 900, fill: C.muted }), { o: prog(t, cueF(3, 0.1), 0.4) });
      b += g(panel(1510, 'b', false) + lab(1510, 200, 'すこしで やめる', 1, { size: 44, col: C.accent }), { o: prog(t, cueF(3, 0.3), 0.4) });
      b += lab(1510, 700, 'あわが すくない・まくが あつい', prog(t, cueF(3, 0.62), 0.3), { size: 34, col: C.accent });
      b += g(ctext(930, 148, '（しょくパンなど）', { size: 26, w: 700, fill: C.muted }) + ctext(1510, 148, '（むかしながらの フランスパン）', { size: 26, w: 700, fill: C.muted }), { o: prog(t, cueF(3, 0.3), 0.4) });
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 8. こたえ と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['こねる ときの くうきの あわ', C.blueUi], ['イーストの ガスで ふくらむ', BR.yeastD], ['やくと かたまって のこる', BR.crustD]], t, 960, 660, { start: 2.4, step: 0.8, size: 34, gap: 22 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c = k => cue(k), c1 = c(1);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 54, pad: 44 }), t, c1 - 0.2, 390, 176);
      const items = [
        [okIcon(), 'しょくパンと フランスパンの きりくちを みくらべる', C.ink, c(1)],
        [okIcon(), 'どっちが おおきい？ そろって いる？ よそうして から', C.ink, c(2)],
        [warnIcon(0.5), 'パンを きるのは おとな。ナイフには さわらない', C.red, c(3)],
        [warnIcon(0.5), 'やいた パンや トースターは あつい。さわらない', C.red, c(4)],
        [warnIcon(0.5), 'たべるのは、おとなに きいて から', C.red, c(5)],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(60, 2, s, { size: fit(s, 1040, 42, 900), w: 900, anchor: 'start', fill: col }), t, st, 116, 300 + i * 104); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#fffdf5') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const W = k => win(t, c(k) - 0.1, k < 5 ? c(k + 1) - 0.1 : 1e9, 0.3);
      const two = () => g(shokupan(210, { seed: 33 }), { x: -128, y: -60 }) + g(baguette(112, 86, { seed: 9 }), { x: 132, y: -52 }) + ctext(-128, 86, 'しょくパン', { size: 28, w: 900, fill: BR.crustD }) + ctext(132, 86, 'フランスパン', { size: 28, w: 900, fill: BR.crustD });
      if (W(1) > 0) p += g(clip('lk1', two()) + cap('ならべて みくらべる'), { o: W(1) });
      if (W(2) > 0) {
        let q = two();
        [[-128, -60], [132, -52]].forEach(([x, y], i) => { q += g(`<circle r="40" fill="${C.ochre}"/>` + ctext(0, 3, '？', { size: 50, w: 900, fill: '#fff' }), { x: x + 60, y: y - 130, s: 1 + Math.sin(t * 5 + i * 2) * 0.07, o: prog(t, cueF(2, 0.15 + i * 0.25), 0.3) }); });
        p += g(clip('lk2', q) + cap('よそうして から みる'), { o: W(2) });
      }
      if (W(3) > 0) {
        // パンと ナイフ（ナイフは おとなだけ）
        let q = `<path d="M -220 40 Q -230 -90 -90 -96 L 110 -96 Q 230 -90 222 40 Z" fill="${BR.crust}" stroke="${BR.crustD}" stroke-width="6" stroke-linejoin="round"/><rect x="-250" y="40" width="500" height="26" rx="10" fill="#d9a86c" stroke="#a87a3f" stroke-width="4"/>`;
        q += `<g transform="translate(60 -150) rotate(-14)"><path d="M -150 -16 L 60 -16 Q 80 0 60 16 L -150 16 Z" fill="#d5dbe0" stroke="#8f979f" stroke-width="4" stroke-linejoin="round"/><rect x="60" y="-20" width="130" height="40" rx="16" fill="#7a5a3a"/></g>`;
        q += g(batsu(64), { x: -180, y: -190, o: prog(t, c(3) + 0.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c(3) + 0.4, 0.3))) });
        p += g(clip('lk3', q) + cap('きるのは おとな', C.red), { o: W(3) });
      }
      if (W(4) > 0) {
        // トースター
        let q = g(shokupan(150, { seed: 5, holes: false }), { x: -70, y: -92 }) + g(shokupan(150, { seed: 6, holes: false }), { x: 70, y: -92 });
        q += `<rect x="-200" y="-70" width="400" height="200" rx="34" fill="#e9e3d4" stroke="#b9b09c" stroke-width="6"/><rect x="-160" y="-70" width="150" height="14" rx="6" fill="#5b5a52"/><rect x="10" y="-70" width="150" height="14" rx="6" fill="#5b5a52"/><rect x="150" y="10" width="26" height="60" rx="8" fill="#8f979f"/>`;
        for (let i = 0; i < 3; i++) { const k = mod(t * 0.6 + i / 3, 1); q += `<path d="M ${-110 + i * 110} ${f1(-180 - k * 50)} q 14 -18 0 -36 q -14 -18 0 -36" fill="none" stroke="${BR.hot}" stroke-width="8" stroke-linecap="round" opacity="${f1(Math.sin(k * Math.PI))}"/>`; }
        q += g(warnIcon(1.2), { x: 200, y: -190, o: prog(t, c(4) + 0.4, 0.25), s: lerp(1.4, 1, eo(prog(t, c(4) + 0.4, 0.3))) });
        p += g(clip('lk4', q) + cap('あついので さわらない', C.red), { o: W(4) });
      }
      if (W(5) > 0) {
        let q = g(plate(190), { x: 0, y: 96 }) + g(shokupan(230, { seed: 44 }), { x: 0, y: -44 });
        q += g(`<circle r="46" fill="${C.ochre}"/>` + ctext(0, 3, '？', { size: 58, w: 900, fill: '#fff' }), { x: 190, y: -190, s: 1 + Math.sin(t * 5) * 0.06 });
        p += g(clip('lk5', q) + cap('おとなに きいて から', C.red), { o: W(5) });
      }
      b += pop(p, t, c1 + 0.3, 1580, 500, { s: 0.94 });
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
    const pg = '「パンの なかに あなが たくさん あるのは なぜ？」へ';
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
