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
const TOPIC = 'はなげ';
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
// ---------- はな の道具（booger と同じ） ----------
const SKIN = '#f6d6bd', HAIR = '#3a2a22';
const NC = {
  mucus: '#cdeaf6', mucusDk: '#8fc3da', wall: '#f6c3bd', wallDk: '#e79a96', cav: '#fdf4ee', room: '#fbefd9', floor: '#e9cfa6',
  hair: '#4a3528', dust: '#a39c90', dustDk: '#6f695f', pollen: '#f2c230', pollenDk: '#c08f0c', germ: '#9a7fc4', germDk: '#5d4a86',
  boog: '#c2b45c', boogDk: '#8a7c2e',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
// k 番目の行の、はじめから f（0〜1）のところの秒
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// 空気の中のゴミ（どれも まるい つぶ。向きはない）
function dust(x, y, r, o = 1, rot = 0) {
  if (o <= 0.01) return '';
  return g(`<g transform="rotate(${F1(rot)})"><circle r="${r}" fill="${NC.dust}"/><circle cx="${F1(r * 0.62)}" cy="${F1(-r * 0.36)}" r="${F1(r * 0.62)}" fill="${NC.dust}"/><circle cx="${F1(-r * 0.56)}" cy="${F1(r * 0.4)}" r="${F1(r * 0.58)}" fill="${NC.dust}"/>` +
    `<circle cx="${F1(-r * 0.2)}" cy="${F1(-r * 0.3)}" r="${F1(r * 0.2)}" fill="${NC.dustDk}"/><circle cx="${F1(r * 0.5)}" cy="${F1(r * 0.1)}" r="${F1(r * 0.16)}" fill="${NC.dustDk}"/><circle cx="${F1(-r * 0.5)}" cy="${F1(r * 0.5)}" r="${F1(r * 0.14)}" fill="${NC.dustDk}"/></g>`, { x, y, o });
}
function pollen(x, y, r, o = 1, rot = 0) {
  if (o <= 0.01) return '';
  let b = '';
  for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9; b += `<circle cx="${F1(Math.cos(a) * r)}" cy="${F1(Math.sin(a) * r)}" r="${F1(r * 0.3)}" fill="${NC.pollenDk}"/>`; }
  b += `<circle r="${r}" fill="${NC.pollen}"/><circle cx="${F1(-r * 0.3)}" cy="${F1(-r * 0.3)}" r="${F1(r * 0.28)}" fill="#fff" opacity="0.5"/>`;
  return g(`<g transform="rotate(${F1(rot)})">${b}</g>`, { x, y, o });
}
function germ(x, y, r, o = 1, rot = 0) {
  if (o <= 0.01) return '';
  let b = '';
  for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7; b += `<line x1="${F1(Math.cos(a) * r * 0.8)}" y1="${F1(Math.sin(a) * r * 0.8)}" x2="${F1(Math.cos(a) * r * 1.4)}" y2="${F1(Math.sin(a) * r * 1.4)}" stroke="${NC.germDk}" stroke-width="${F1(Math.max(2, r * 0.2))}" stroke-linecap="round"/>`; }
  b += `<circle r="${r}" fill="${NC.germ}" stroke="${NC.germDk}" stroke-width="${F1(Math.max(2, r * 0.16))}"/>`;
  return g(`<g transform="rotate(${F1(rot)})">${b}</g>`, { x, y, o });
}
const PART = { dust, pollen, germ };
// しずく
const dropPic = (s = 1, col = NC.mucus) => g(`<path d="M 0 -30 Q 22 2 22 14 A 22 22 0 0 1 -22 14 Q -22 2 0 -30 Z" fill="${col}" stroke="${NC.mucusDk}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="-8" cy="12" rx="5" ry="8" fill="#fff" opacity="0.8"/>`, { s });
// はなくそ（k=0 ぬれた鼻水のかたまり → k=1 かわいた鼻くそ）
function boogerPic(s = 1, k = 1, seed = 0) {
  const col = mix(NC.mucus, NC.boog, k), dk = mix(NC.mucusDk, NC.boogDk, k);
  let b = `<path d="M -92 14 Q -104 -34 -58 -50 Q -34 -84 14 -66 Q 62 -82 84 -38 Q 116 -6 86 30 Q 70 62 22 52 Q -22 72 -56 48 Q -88 46 -92 14 Z" fill="${col}" stroke="${dk}" stroke-width="7" stroke-linejoin="round" opacity="${lerp(0.88, 1, k)}"/>`;
  b += dust(-42, 2, 13) + pollen(8, -26, 12) + germ(44, 14, 9) + dust(52, -30, 8) + pollen(-10, 28, 8) + germ(-52, -24, 6);
  b += `<ellipse cx="-30" cy="-40" rx="${18 * (1 - k * 0.6)}" ry="${8 * (1 - k * 0.6)}" fill="#fff" opacity="${0.75 * (1 - k * 0.5)}"/>`;
  if (k > 0.6) b += `<path d="M 60 -8 L 74 4 L 66 18 M -74 24 L -62 14 M 16 44 L 24 34" fill="none" stroke="${dk}" stroke-width="4" stroke-linecap="round" opacity="${(k - 0.6) / 0.4}"/>`;
  return g(b, { s });
}
// ティッシュ（まん中に ついたもの。col が null なら「？」）
const tissuePic = (col, s = 1) => g(`<path d="M -92 -70 Q -44 -94 0 -74 Q 46 -94 94 -68 Q 106 -8 90 66 Q 42 90 0 72 Q -46 92 -94 64 Q -106 0 -92 -70 Z" fill="#fff" stroke="#d3c8b1" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="M -66 -42 Q -44 -10 -62 34 M 62 -44 Q 42 -6 64 36" fill="none" stroke="#ebe3d0" stroke-width="5" stroke-linecap="round"/>` +
  (col ? `<path d="M -38 -6 Q -36 -38 0 -34 Q 38 -38 40 -2 Q 44 30 6 32 Q -34 36 -38 -6 Z" fill="${col}" stroke="${mix(col, '#000000', 0.25)}" stroke-width="4" stroke-linejoin="round"/>` : text(0, 4, '？', { size: 84, w: 900, fill: C.ochre })), { s });
// 子どもの顔（正面）。drip: 鼻水、boog: 鼻くそが見える
function kidFace(t, { drip = 0, eyes = 'open', mouth = 'smile', boog = 0 } = {}) {
  const L = 16 + 24 * clamp(drip) + Math.sin(t * 2.2) * 2.5, blink = eyes === 'closed' || (t % 3.4) > 3.25;
  let b = `<circle cx="-150" cy="14" r="24" fill="${SKIN}"/><circle cx="150" cy="14" r="24" fill="${SKIN}"/><circle r="150" fill="${SKIN}"/>`;
  b += `<path d="M -151 6 Q -170 -170 0 -172 Q 170 -170 151 6 Q 120 -92 0 -98 Q -120 -92 -151 6 Z" fill="${HAIR}"/>`;
  b += eyes === 'closed' ? `<path d="M -70 -4 Q -54 -18 -38 -4 M 38 -4 Q 54 -18 70 -4" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`
    : `<ellipse cx="-54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/><ellipse cx="54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/>`;
  b += `<circle cx="-90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/><circle cx="90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/>`;
  if (drip > 0) b += `<path d="M 3 46 L 3 ${F1(46 + L)} A 9 9 0 0 0 21 ${F1(46 + L)} L 21 46 Z" fill="${NC.mucus}" stroke="${NC.mucusDk}" stroke-width="3.5" stroke-linejoin="round" opacity="${clamp(drip * 4)}"/>`;
  b += `<ellipse cx="0" cy="38" rx="24" ry="16" fill="#f0a39a"/><ellipse cx="-10" cy="43" rx="5" ry="4" fill="#c97b73"/><ellipse cx="10" cy="43" rx="5" ry="4" fill="#c97b73"/>`;
  if (boog > 0) b += `<circle cx="11" cy="46" r="${6 * boog}" fill="${NC.boog}" stroke="${NC.boogDk}" stroke-width="2.5"/>`;
  b += mouth === 'o' ? `<ellipse cx="0" cy="106" rx="20" ry="24" fill="#8a3b33"/>`
    : mouth === 'flat' ? `<path d="M -20 108 L 20 108" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M -26 100 Q 0 122 26 100" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`;
  return b;
}
const roomBg = () => `<rect width="1920" height="1080" fill="${NC.room}"/><rect y="806" width="1920" height="274" fill="${NC.floor}"/><rect y="798" width="1920" height="12" fill="#d9b98a"/>`;

// ---------- 鼻の中を大きくした絵（左が入り口、右がおく。上下が鼻の中のかべ） ----------
const PN = { x: 560, y: 190, w: 1290, h: 580 }, WT = PN.y + 80, WB = PN.y + PN.h - 80;
// 鼻毛 12本（0〜5 は上のかべ、6〜11 は下のかべ）
function hairGeo(j, t) {
  const top = j < 6, i = j % 6, bx = PN.x + 56 + i * 50 + rnd(j, 71) * 16, len = 150 + rnd(j, 72) * 50, lean = -34 - rnd(j, 73) * 22, sw = Math.sin(t * 1.6 + j * 1.3) * 7;
  const by = top ? WT - 4 : WB + 4, ty = top ? WT + len : WB - len;
  return { bx, by, cx: bx + lean * 0.05, cy: (by + ty) / 2, tx: bx + lean + sw, ty };
}
const hairPt = (h, u) => [(1 - u) * (1 - u) * h.bx + 2 * u * (1 - u) * h.cx + u * u * h.tx, (1 - u) * (1 - u) * h.by + 2 * u * (1 - u) * h.cy + u * u * h.ty];
function tunnel(t, { mucus = 0.3, gloss = 0, air = 1, hi = 0, inner = '', over = '', hairs = 1 } = {}) {
  const { x, y, w, h } = PN, th = 12 + 44 * mucus;
  let o = `<clipPath id="pnc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36"/></clipPath>`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="${NC.cav}" filter="url(#shadow)"/><g clip-path="url(#pnc)">`;
  // 空気の流れ（右＝おくへ）
  if (air > 0) for (let i = 0; i < 9; i++) {
    const yy = WT + 60 + i * 38 + rnd(i, 33) * 14, xx = x + (((rnd(i, 31) * w + t * 130 * (0.7 + rnd(i, 32) * 0.6)) % w) + w) % w;
    o += `<line x1="${F1(xx)}" y1="${F1(yy)}" x2="${F1(xx + 70)}" y2="${F1(yy)}" stroke="#bcdcea" stroke-width="6" stroke-linecap="round" opacity="${0.55 * air}"/>`;
  }
  // かべ
  o += `<rect x="${x}" y="${y}" width="${w}" height="80" fill="${NC.wall}"/><rect x="${x}" y="${WB}" width="${w}" height="80" fill="${NC.wall}"/>`;
  for (let i = 0; i < 12; i++) {
    o += `<rect x="${x + 4 + i * 108}" y="${WB + 8}" width="100" height="110" rx="20" fill="#f9d6d1" stroke="${NC.wallDk}" stroke-width="4"/><circle cx="${x + 54 + i * 108}" cy="${WB + 46}" r="12" fill="${NC.wallDk}" opacity="0.7"/>`;
    o += `<rect x="${x + 4 + i * 108}" y="${y - 38}" width="100" height="110" rx="20" fill="#f9d6d1" stroke="${NC.wallDk}" stroke-width="4"/><circle cx="${x + 54 + i * 108}" cy="${y + 34}" r="12" fill="${NC.wallDk}" opacity="0.7"/>`;
  }
  // 鼻水のまく（上と下のかべの表面）
  let d1 = `M ${x} ${WB + 6}`, d2 = `M ${x} ${WT - 6}`;
  for (let i = 0; i <= 24; i++) { const xx = x + w * i / 24; d1 += ` L ${F1(xx)} ${F1(WB - th + Math.sin(i * 0.9 + t * 1.6) * 4)}`; d2 += ` L ${F1(xx)} ${F1(WT + th + Math.sin(i * 1.1 - t * 1.4) * 4)}`; }
  d1 += ` L ${x + w} ${WB + 6} Z`; d2 += ` L ${x + w} ${WT - 6} Z`;
  const mc = mix(NC.mucus, '#8fd3f2', hi * (0.5 + 0.5 * Math.sin(t * 7)));
  o += `<path d="${d1}" fill="${mc}" stroke="${NC.mucusDk}" stroke-width="${3 + hi * 3}" opacity="0.93"/><path d="${d2}" fill="${mc}" stroke="${NC.mucusDk}" stroke-width="${3 + hi * 3}" opacity="0.93"/>`;
  for (let i = 0; i < 7; i++) o += `<line x1="${x + 90 + i * 180}" y1="${F1(WB - th * 0.5)}" x2="${x + 130 + i * 180}" y2="${F1(WB - th * 0.5)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  o += inner;
  // 鼻毛
  if (hairs > 0) for (let j = 0; j < 12; j++) {
    const hg = hairGeo(j, t), d = `M ${F1(hg.bx)} ${F1(hg.by)} Q ${F1(hg.cx)} ${F1(hg.cy)} ${F1(hg.tx)} ${F1(hg.ty)}`;
    if (gloss > 0) o += `<path d="${d}" fill="none" stroke="#8fd3f2" stroke-width="19" stroke-linecap="round" opacity="${0.7 * gloss}"/>`;
    o += `<path d="${d}" fill="none" stroke="${NC.hair}" stroke-width="8" stroke-linecap="round" opacity="${hairs}"/>`;
    if (gloss > 0) o += `<path d="M ${F1(hg.bx - 4)} ${F1(lerp(hg.by, hg.ty, 0.3))} L ${F1(lerp(hg.bx, hg.tx, 0.5) - 4)} ${F1(lerp(hg.by, hg.ty, 0.6))}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${0.8 * gloss}"/>`;
  }
  o += over;
  o += text(x + 34, y + 40, 'はなの いりぐち', { size: 30, w: 900, fill: '#a9544f', anchor: 'start', extra: `stroke="#fdeeea" stroke-width="8" paint-order="stroke"` });
  o += text(x + w - 34, y + 40, 'はなの おく →', { size: 30, w: 900, fill: '#a9544f', anchor: 'end', extra: `stroke="#fdeeea" stroke-width="8" paint-order="stroke"` });
  o += `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="none" stroke="#fff" stroke-width="10"/>`;
  return o;
}
// 左の顔と、鼻から絵への点線
function faceCol(t, o = {}) {
  return `<path d="M 300 366 L ${PN.x} ${PN.y + 30} M 300 372 L ${PN.x} ${PN.y + PN.h - 30}" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>` + pop(g(kidFace(t, o), { s: 0.85 }), t, 0.2, 290, 334);
}
const topNote = (str, t, st, en = 1e9, col = C.blueUi) => pop(badge(str, { fill: col, size: 38 }), t, st, PN.x + PN.w / 2 + 60, 138, { end: en });
// 鼻毛につかまる大きなゴミ
const BIGS = [['dust', 1, 26], ['pollen', 7, 24], ['dust', 9, 22], ['pollen', 3, 22], ['dust', 5, 24], ['pollen', 10, 24]];
function bigParts(t, st0 = -1e9, LIST = BIGS) {
  let o = '';
  LIST.forEach(([ty, j, r], i) => {
    const st = st0 + 0.3 + i * 0.5, a = eo(prog(t, st, 1.2)); if (a <= 0) return;
    const [cx, cy] = hairPt(hairGeo(j, t), 0.62), sx = PN.x - 80, sy = cy + (rnd(i, 81) - 0.5) * 120;
    o += PART[ty](lerp(sx, cx, a), lerp(sy, cy, a) + Math.sin(a * Math.PI * 2) * 16 * (1 - a), r, 1, (1 - a) * 200 + i * 40);
    const ring = prog(t, st + 1.15, 0.4);
    if (ring > 0 && ring < 1) o += `<circle cx="${F1(cx)}" cy="${F1(cy)}" r="${F1(r + 30 * ring)}" fill="none" stroke="${C.ochre}" stroke-width="6" opacity="${1 - ring}"/>`;
  });
  return o;
}
// すりぬける小さなゴミ
const SMALL = [['germ', 1090, 350], ['dust', 1230, 545], ['pollen', 1370, 400], ['germ', 1010, 520], ['dust', 1560, 345], ['germ', 1700, 470], ['pollen', 1500, 560]];
const SR_ = [13, 11, 11, 12, 10, 13, 10];
function smallParts(t, st0 = -1e9, stick0 = 1e9, th = 0) {
  let o = '';
  SMALL.forEach(([ty, px, py], i) => {
    const st = st0 + 0.3 + i * 0.35, a = eio(prog(t, st, 2.6)); if (prog(t, st, 2.6) <= 0) return;
    const sy = WT + 110 + rnd(i, 91) * 200;
    let x = lerp(PN.x - 60, px, a) + Math.sin(t * 0.9 + i) * 8 * a, y = lerp(sy, py, a) + Math.sin(a * Math.PI * 3) * 34 + Math.sin(t * 1.5 + i * 2) * 7 * a;
    const k = eio(prog(t, stick0 + i * 0.3, 0.8)), wy = py < (WT + WB) / 2 ? WT + th * 0.55 : WB - th * 0.55;
    y = lerp(y, wy, k); x = lerp(x, px + 30, k);
    o += PART[ty](x, y, SR_[i], 1, t * 30 * (1 - k) + i * 50);
  });
  return o;
}

// ---------- はなげ の道具 ----------
const xIcon = (s = 1) => g(`<circle r="30" fill="#fff" stroke="${C.red}" stroke-width="7"/><path d="M -14 -14 L 14 14 M 14 -14 L -14 14" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, { s });
const bigX = (s = 1) => `<path d="M ${-150 * s} ${-150 * s} L ${150 * s} ${150 * s} M ${150 * s} ${-150 * s} L ${-150 * s} ${150 * s}" stroke="${C.red}" stroke-width="30" stroke-linecap="round" opacity="0.9"/>`;
// 鼻の入り口を下からのぞいた絵。len：毛の長さ、thick：太さ
const NOSH = 7;
function nostrilHair(k, t, len = 1) {
  const a = lerp(200, 340, k / (NOSH - 1)) * Math.PI / 180, bx = Math.cos(a) * 98, by = 12 + Math.sin(a) * 74;
  const L = (0.5 + 0.12 * rnd(k, 5)) * len, tx = lerp(bx, 0, L) + Math.sin(t * 1.5 + k) * 3, ty = lerp(by, 46, L) + 10 * len;
  return { bx, by, cx: lerp(bx, tx, 0.5) + (k - 3) * 4, cy: lerp(by, ty, 0.3), tx, ty };
}
function nostrilPic(t, { len = 1, thick = 1, hi = -1 } = {}) {
  let b = `<path d="M -170 40 Q -190 -110 0 -124 Q 190 -110 170 40 Q 150 112 0 112 Q -150 112 -170 40 Z" fill="#f3b3a8" stroke="#dd8f86" stroke-width="8" stroke-linejoin="round"/>`;
  b += `<ellipse cx="0" cy="12" rx="104" ry="80" fill="#b96a63"/><ellipse cx="0" cy="24" rx="72" ry="52" fill="#96504b"/>`;
  for (let k = 0; k < NOSH; k++) {
    const h = nostrilHair(k, t, len);
    b += `<path d="M ${F1(h.bx)} ${F1(h.by)} Q ${F1(h.cx)} ${F1(h.cy)} ${F1(h.tx)} ${F1(h.ty)}" fill="none" stroke="${k === hi ? '#fff' : '#2c1f19'}" stroke-width="${F1(6 * thick)}" stroke-linecap="round"/>`;
  }
  b += `<path d="M -120 -78 Q -60 -104 0 -100" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.5"/>`;
  return b;
}
// 肺
const lungPic = (s = 1) => g(`<rect x="-7" y="-88" width="14" height="56" rx="6" fill="#d9827a"/>` +
  `<path d="M -10 -44 Q -62 -50 -74 30 Q -80 84 -34 72 Q -10 64 -10 30 Z" fill="#f3a9a0" stroke="#d9827a" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="M 10 -44 Q 62 -50 74 30 Q 80 84 34 72 Q 10 64 10 30 Z" fill="#f3a9a0" stroke="#d9827a" stroke-width="5" stroke-linejoin="round"/>`, { s });
// ピンセット（先が 0,0。上へのびる）
const tweezers = () => `<path d="M -3 0 L -30 -230 L -14 -234 Z" fill="#aab4bd" stroke="#6f7a84" stroke-width="4" stroke-linejoin="round"/><path d="M 3 0 L 30 -230 L 14 -234 Z" fill="#c4ccd3" stroke="#6f7a84" stroke-width="4" stroke-linejoin="round"/>`;
// 上のかべから下がる毛（len 長さ px、thick 太さ）
function hairRow(t, len, thick, n = 6, W = 560) {
  let b = `<rect x="${-W / 2}" y="-150" width="${W}" height="70" rx="18" fill="${NC.wall}" stroke="${NC.wallDk}" stroke-width="5"/>`;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + 60 + i * (W - 120) / (n - 1), L = len * (0.85 + 0.3 * rnd(i, 44)), sw = Math.sin(t * 1.4 + i * 1.3) * 6;
    b += `<circle cx="${F1(x)}" cy="-84" r="${F1(4 + thick * 0.5)}" fill="${NC.wallDk}"/>`;
    b += `<path d="M ${F1(x)} -84 Q ${F1(x - 6)} ${F1(-84 + L * 0.55)} ${F1(x - 26 + sw)} ${F1(-84 + L)}" fill="none" stroke="${NC.hair}" stroke-width="${F1(thick)}" stroke-linecap="round"/>`;
  }
  return b;
}
const BIGS2 = [['pollen', 0, 22], ['dust', 4, 22], ['pollen', 8, 20], ['dust', 11, 22]];
const hairFrame = (o, col = C.ochre) => o <= 0 ? '' : `<rect x="${PN.x + 14}" y="${WT - 14}" width="386" height="${WB - WT + 28}" rx="30" fill="none" stroke="${col}" stroke-width="9" stroke-dasharray="22 16" opacity="${o}"/>`;

// 1. つかみ：鼻の中に毛が生えている
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = roomBg();
    out += `<rect x="96" y="150" width="230" height="150" rx="14" fill="#cfe6f2" stroke="#fff" stroke-width="14"/><line x1="211" y1="150" x2="211" y2="300" stroke="#fff" stroke-width="10"/>`;
    const FX = 430, FY = 500, FS = 1.3;
    out += pop(g(kidFace(t, { mouth: t > c3 ? 'flat' : 'smile' }), { s: FS }), t, 0.2, FX, FY);
    const LX = 1020, LY = 430, R = 240, lk = prog(t, c0 + 1.2, 0.6);
    if (lk > 0) {
      out += g(`<path d="M ${FX + 14} ${FY + 54} L ${LX - R * 0.75} ${LY - R * 0.68} M ${FX + 14} ${FY + 60} L ${LX - R * 0.75} ${LY + R * 0.68}" stroke="#c9ab7c" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
      out += g(`<circle r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="16"/>` + g(nostrilPic(t), { s: 1.18, y: 0 }), { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      const h = nostrilHair(3, t);
      out += tag(LX + h.tx * 1.18, LY + h.ty * 1.18 - 14, LX + 60, LY + R + 66, 'はなげ', prog(t, c1 + 0.1, 0.3), { col: NC.hair, size: 54 });
    }
    out += kidShow('B', t, 1730, 850, { s: 0.7, start: 0.5, n: 0, side: 'left', size: 46, look: [-6, -2] });
    [[700, 190, 110, -12], [1400, 250, 130, 10], [690, 730, 90, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${NC.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.5 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#a9544f">はなげ</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なんの ために あるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(nostrilPic(t), { x: -90, s: 0.62 }) + text(110, -4, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 770);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'はなげは、なんの ために あると おもう？', { size: 58, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['においを、かぎわける ため']], ['②', ['くうきの ゴミを、とめる ため']], ['③', ['はなの あなを、ささえる ため']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 48))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(nostrilPic(t), { s: 0.6 }) + text(150, -76, '？', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 320);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 空気には小さなつぶがまじっている
const AIRP = Array.from({ length: 14 }, (_, i) => { const a = rnd(i, 11) * Math.PI * 2, d = 50 + rnd(i, 12) * 200; return [['dust', 'pollen'][i % 2], Math.cos(a) * d, Math.sin(a) * d * 0.92]; });
SCENES.push({
  id: 'air',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const FX = 380, FY = 470, FS = 1.25, NX = FX, NY = FY + 44 * FS;
    out += pop(g(kidFace(t, {}), { s: FS }), t, 0.2, FX, FY);
    for (let i = 0; i < 8; i++) {
      const f = (t * 0.55 + i / 8) % 1, sd = i % 2 ? 1 : -1, sx = NX + sd * (130 + (i % 4) * 34), sy = NY + 190 + (i % 3) * 30;
      const x = lerp(sx, NX + sd * 12, eio(f)), y = lerp(sy, NY + 8, eo(f));
      out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(13 * (1 - f * 0.6))}" fill="#6fb8d8" opacity="${prog(t, c0 + 0.3, 0.5) * Math.sin(f * Math.PI)}"/>`;
    }
    out += pop(badge('はなから くうきを すう', { fill: C.blueUi, size: 40 }), t, c0 + 0.8, FX, 800);
    const LX = 1150, LY = 460, R = 290, lk = prog(t, c1 - 0.3, 0.6);
    if (lk > 0) {
      out += g(`<path d="M ${NX + 150} ${NY + 190} L ${LX - R * 0.8} ${LY - R * 0.6} M ${NX + 150} ${NY + 200} L ${LX - R * 0.8} ${LY + R * 0.6}" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
      let b = `<circle r="${R}" fill="#eaf5fa" stroke="${C.blueUi}" stroke-width="16"/>`;
      const ST = { dust: mid(1, 0.15), pollen: mid(1, 0.4) };
      AIRP.forEach(([ty, px, py], i) => {
        const k = prog(t, ST[ty] + (i / 2 | 0) * 0.12, 0.4); if (k <= 0) return;
        b += g(PART[ty](0, 0, ty === 'dust' ? 22 : 19, 1, t * 14 + i * 40), { x: px + Math.sin(t * 0.8 + i * 1.7) * 14, y: py + Math.cos(t * 0.7 + i * 2.1) * 12, s: Math.max(back(k), 0.001) });
      });
      out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      out += pop(badge('くうきを おおきく みると', { fill: C.blueUi, size: 34 }), t, c1 + 0.1, LX, 130);
      const TG = [['dust', 'ほこり', NC.dustDk, 340], ['pollen', 'かふん', NC.pollenDk, 560]];
      TG.forEach(([ty, s, col, y]) => {
        const i = AIRP.map((p, n) => [p[0] === ty ? p[1] : -1e9, n]).sort((a, b) => b[0] - a[0])[0][1];
        out += tag(LX + AIRP[i][1] + 18, LY + AIRP[i][2], 1690, y, s, prog(t, ST[ty] + 0.3, 0.3), { col, size: 48 });
      });
    }
    out += pop(g(warnIcon, { s: 0.6, x: -(tw('からだに はいると、びょうきの もとに なる ことも', 36, 700, 0.04) / 2 + 80) }) + badge('からだに はいると、びょうきの もとに なる ことも', { fill: C.redUi, size: 36 }), t, c2 + 0.5, 1270, 802);
    return out;
  },
});

// 4. 鼻毛は、空気のフィルター
SCENES.push({
  id: 'filter',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += faceCol(t);
    let ov = bigParts(t, c1);
    ov += g(lungPic(1.3) + text(0, 136, 'はい', { size: 40, w: 900, fill: '#a9544f', extra: `stroke="${NC.cav}" stroke-width="10" paint-order="stroke"` }), { x: 1660, y: 450, o: prog(t, c1 + 0.4, 0.4) });
    ov += g(arrow2(1180, 470, 1500, 470, '#9cc7da', 20), { o: prog(t, c1 + 0.4, 0.4) * 0.9 });
    ov += g(text(1330, 410, 'きれいな くうき', { size: 36, w: 900, fill: '#4f8fae', extra: `stroke="${NC.cav}" stroke-width="10" paint-order="stroke"` }), { o: prog(t, mid(1, 0.6), 0.4) });
    out += tunnel(t, { mucus: 0.3, gloss: 0, over: ov });
    out += hairFrame(win(t, c2 + 0.3, 1e9, 0.3) * (0.7 + 0.3 * Math.sin(t * 5)));
    const hg = hairGeo(2, t), [hx, hy] = hairPt(hg, 0.5);
    out += tag(hx, hy, 1130, 620, 'はなげ', win(t, c0 + 0.8, c1 + 0.4, 0.3), { col: NC.hair, size: 54 });
    out += topNote('はいに とどく まえに、つぶを とめて あつめる', t, c1 + 1.0, c2);
    out += topNote('はなげは、くうきの フィルター', t, c2 + 0.4, 1e9, C.accent);
    return out;
  },
});

// 5. 表面のねばねば と、すりぬける小さなつぶ
SCENES.push({
  id: 'sticky',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4), c5 = cue(5);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += faceCol(t);
    const mk = 0.3 + 0.7 * eio(prog(t, c4 + 0.2, 1.4)), th = 12 + 44 * mk;
    out += tunnel(t, { mucus: mk, gloss: prog(t, c0 + 0.3, 1.0), hi: win(t, c4 + 0.3, c5, 0.3), inner: smallParts(t, c3, c4 + 1.2, th), over: bigParts(t) + bigParts(t, c1, BIGS2) });
    const hg = hairGeo(3, t), [hx, hy] = hairPt(hg, 0.45);
    out += tag(hx + 8, hy, 1150, 400, 'うすい ねばねば', win(t, c0 + 1.2, c1 + 0.2, 0.3), { col: C.blueUi, size: 50 });
    BIGS2.forEach(([, j], i) => {
      if (i % 2) return;
      const [cx, cy] = hairPt(hairGeo(j, t), 0.62);
      out += pop(text(0, 0, 'ぺたっ', { size: 44, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="10" paint-order="stroke"` }), t, c1 + 1.5 + i * 0.5, PN.x + 500, cy + (j < 6 ? 20 : -20), { end: c3 });
    });
    out += topNote('うすい ねばねばで、つぶが くっつきやすい', t, c0 + 0.6, c3);
    out += topNote('とても ちいさな つぶは、すりぬける', t, c3 + 0.5, c4, C.redUi);
    out += topNote('すりぬけた つぶは、はなみずが つかまえる', t, c4 + 0.5, c5);
    out += tag(1420, WB - 12, 1250, 620, 'ねばねばの はなみず', win(t, c4 + 0.6, c5, 0.3), { col: C.blueUi, size: 44 });
    // ふたつの守り
    out += topNote('はなげと はなみず、ふたつの まもり', t, c5 + 0.4, 1e9, C.accent);
    out += hairFrame(prog(t, c5 + 0.6, 0.3));
    out += g(`<rect x="${PN.x + 420}" y="${WT - 14}" width="${PN.w - 440}" height="${WB - WT + 28}" rx="30" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-dasharray="22 16"/>`, { o: prog(t, c5 + 1.6, 0.3) });
    out += pop(badge('① はなげ', { fill: C.ochre, size: 46 }), t, c5 + 0.7, PN.x + 207, 480);
    out += pop(badge('② はなみず', { fill: C.blueUi, size: 46 }), t, c5 + 1.7, PN.x + 420 + (PN.w - 440) / 2, 480);
    const KY = 850, ks = 0.78, ht = KY - KID_HEAD.K[0] * ks;
    out += kidShow('K', t, 290, KY, { s: ks, start: c1 + 1.0, n: 0, bubble: false });
    out += talkBubble('K', 290, ht - 84, 290, ht - 4, 42);
    return out;
  },
});

// 6. つかまったつぶのゆくえ
SCENES.push({
  id: 'out',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += pop(text(0, 0, 'つかまった つぶは、どこへ？', { size: 60, w: 900 }), t, c0 + 0.2, 1010, 150);
    // はじめ：つぶ と ？
    const q = win(t, c0 + 0.5, c1 - 0.1, 0.3);
    if (q > 0) out += g(g(hairRow(t, 190, 9, 5, 520), { y: 40 }) + dust(-150, 60, 26) + pollen(-20, 96, 24) + dust(110, 50, 22) + pollen(190, 110, 20) +
      text(360, 40, '？', { size: 170, w: 900, fill: C.ochre }), { x: 900, y: 470, o: q, s: 1.25 });
    const CW = 540, CH2 = 470, CY = 500, XS = [350, 960, 1570];
    const m1 = mid(1, 0.05), m2 = mid(1, 0.42);
    // はなを かむ
    let p = card(CW, CH2) + g(kidFace(t, { eyes: 'closed' }), { y: -50, s: 0.95 });
    p += g(tissuePic(NC.room, 0.62), { y: 22 + Math.sin(t * 3) * 4 }).replace(/<path d="M -38 -6[^>]*>/, '');
    p += text(0, 186, 'はなを かむ', { size: 44, w: 900, fill: C.blueUi });
    out += pop(p, t, m1, XS[0], CY);
    // くしゃみ
    let sn = '';
    for (let i = 0; i < 10; i++) { const f = (t * 1.1 + i / 10) % 1, a = 0.35 + (i % 5) * 0.14; sn += `<circle cx="${F1(-20 + Math.cos(a) * f * 190)}" cy="${F1(10 + Math.sin(a) * f * 110)}" r="${F1(6 + (i % 3) * 2.5)}" fill="${NC.mucus}" stroke="${NC.mucusDk}" stroke-width="3" opacity="${1 - f}"/>`; }
    p = card(CW, CH2) + g(kidFace(t, { eyes: 'closed', mouth: 'o' }), { x: -70, y: -50, s: 0.95 }) + sn + text(0, 186, 'くしゃみを する', { size: 44, w: 900, fill: C.blueUi });
    out += pop(p, t, m2, XS[1], CY);
    out += pop(badge('そとへ でて いく', { fill: C.blueUi, size: 46 }), t, mid(1, 0.72), (XS[0] + XS[1]) / 2, 790);
    // のみこまれる（鼻のおく → のど → おなか）
    p = card(CW, CH2);
    p += `<path d="M -110 60 Q -110 0 -40 -8 L 40 -8 Q 110 0 110 60 L 110 150 L -110 150 Z" fill="${CH.shirtB}"/>`;
    p += `<path d="M 0 -150 L 0 30 Q 0 70 30 84" fill="none" stroke="#fbe3dc" stroke-width="30" stroke-linecap="round"/>`;
    p += `<path d="M 6 60 Q 78 50 76 104 Q 70 146 14 136 Q -24 126 -10 86 Z" fill="#f6b9ae" stroke="#d98880" stroke-width="5" stroke-linejoin="round"/>`;
    p += g(kidFace(t, {}), { y: -120, s: 0.62 });
    for (let i = 0; i < 4; i++) {
      const f = (t * 0.33 + i / 4) % 1, y = lerp(-92, 96, f), x = f > 0.75 ? lerp(0, 34, (f - 0.75) / 0.25) : 0;
      if (f > 0.42) p += PART[i % 2 ? 'pollen' : 'dust'](x, y, 9, Math.sin(clamp((f - 0.42) / 0.58) * Math.PI) * 0.95 + 0.05, i * 40);
    }
    p += text(0, 190, 'のどから おなかへ', { size: 40, w: 900, fill: C.accent });
    out += pop(p, t, c2 + 0.1, XS[2], CY);
    out += pop(badge('のみこまれる', { fill: C.accent, size: 46 }), t, mid(2, 0.55), XS[2], 790);
    return out;
  },
});

// 7. 年とともに、長く太くなる
SCENES.push({
  id: 'age',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const k = eio(prog(t, c0 + 1.2, 3.6));
      let a = pop(card(820, 600) + g(hairRow(t, lerp(80, 260, k), lerp(5, 13, k), 6, 620), { y: -70 }) +
        `<rect x="-300" y="216" width="600" height="14" rx="7" fill="#e6dcc8"/><rect x="-300" y="216" width="${F1(600 * k)}" height="14" rx="7" fill="${C.ochre}"/><circle cx="${F1(-300 + 600 * k)}" cy="223" r="22" fill="${C.ochre}" stroke="#fff" stroke-width="6"/>` +
        text(-300, 266, 'わかい', { size: 32, w: 900, anchor: 'start', fill: C.muted }) + text(300, 266, 'としを とる', { size: 32, w: 900, anchor: 'end', fill: C.muted }), t, 0.2, 500, 450);
      a += pop(badge('はなげ', { fill: NC.hair, size: 40 }), t, 0.5, 220, 196);
      a += pop(badge('しぜんに ながく、ふとく なる', { fill: C.ochre, size: 40 }), t, mid(0, 0.55), 500, 800);
      // 耳の毛・まゆ毛
      let e = card(700, 270) + `<path d="M -230 -86 Q -150 -110 -130 -20 Q -120 60 -190 96 Q -250 100 -262 40 Q -250 30 -240 -10 Q -262 -50 -230 -86 Z" fill="${SKIN}" stroke="#d9a98a" stroke-width="6" stroke-linejoin="round"/><path d="M -214 -52 Q -166 -60 -160 0 Q -160 40 -196 56" fill="none" stroke="#d9a98a" stroke-width="6" stroke-linecap="round"/><ellipse cx="-208" cy="6" rx="12" ry="18" fill="#b9836a"/>`;
      for (let i = 0; i < 5; i++) e += `<path d="M -208 ${4 + i * 3} Q -240 ${-14 + i * 10} -276 ${-30 + i * 16 + Math.sin(t * 1.5 + i) * 3}" fill="none" stroke="${NC.hair}" stroke-width="5" stroke-linecap="round"/>`;
      e += text(-60, 2, 'みみの け', { size: 50, w: 900, anchor: 'start' });
      a += pop(e, t, mid(1, 0.05), 1420, 330);
      let m = card(700, 270) + `<ellipse cx="-196" cy="30" rx="56" ry="34" fill="#fff" stroke="${CH.line}" stroke-width="6"/><circle cx="-196" cy="30" r="20" fill="${CH.line}"/><circle cx="-203" cy="23" r="6" fill="#fff"/>`;
      m += `<path d="M -270 -30 Q -200 -74 -122 -36" fill="none" stroke="${NC.hair}" stroke-width="22" stroke-linecap="round"/>`;
      for (let i = 0; i < 5; i++) m += `<path d="M ${-250 + i * 28} ${-42 - (i === 2 ? 8 : 4)} Q ${-246 + i * 28} ${-70} ${-232 + i * 28 + Math.sin(t * 1.5 + i) * 3} ${-86 - (i % 2) * 10}" fill="none" stroke="${NC.hair}" stroke-width="5" stroke-linecap="round"/>`;
      m += text(-60, 2, 'まゆげ', { size: 50, w: 900, anchor: 'start' });
      a += pop(m, t, mid(1, 0.4), 1420, 620);
      a += pop(badge('おなじ ことが おきる', { fill: C.ochre, size: 40 }), t, mid(1, 0.7), 1420, 800);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const X0 = 250, PXM = 720, Y = 262, gk = eio(prog(t, mid(2, 0.3), 3.0)), L = PXM * 1.86 * gk;
      let b = pop(text(0, 0, 'ひとつの けあなから のびる はなげ', { size: 56, w: 900 }), t, c2, 1010, 150);
      b += `<rect x="${X0 - 150}" y="${Y - 90}" width="150" height="180" rx="22" fill="${NC.wall}" stroke="${NC.wallDk}" stroke-width="6"/><circle cx="${X0 - 14}" cy="${Y}" r="13" fill="${NC.wallDk}"/>`;
      b += text(X0 - 82, Y + 124, 'けあな', { size: 34, w: 900, fill: '#a9544f' });
      // ものさし
      const RY = Y + 54;
      b += `<rect x="${X0}" y="${RY}" width="${PXM * 2 + 20}" height="60" rx="8" fill="#fff3c4" stroke="${C.ochre}" stroke-width="5"/>`;
      for (let i = 0; i <= 20; i++) b += `<line x1="${X0 + 10 + i * PXM / 10}" y1="${RY}" x2="${X0 + 10 + i * PXM / 10}" y2="${RY + (i % 10 === 0 ? 38 : i % 5 === 0 ? 28 : 18)}" stroke="${C.ink}" stroke-width="${i % 10 === 0 ? 6 : 4}"/>`;
      b += text(X0 + 10 + PXM, RY + 86, '1メートル', { size: 38, w: 900 }) + text(X0 + 10 + PXM * 2 - 40, RY + 86, '2メートル', { size: 38, w: 900 });
      if (L > 0) b += `<path d="M ${X0 - 14} ${Y} L ${F1(X0 + 10 + L)} ${Y}" stroke="${NC.hair}" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="${F1(X0 + 10 + L)}" cy="${Y}" r="${9 + 4 * Math.sin(t * 8) * (gk < 1 ? 1 : 0)}" fill="${C.ochre}"/>`;
      b += pop(text(0, 0, 'いっしょうで あわせると', { size: 50, w: 900, fill: C.muted }), t, mid(2, 0.3), 700, 560);
      b += pop(text(0, 0, '2メートル ちかく', { size: 130, w: 900, fill: C.red }), t, mid(2, 0.62), 700, 690);
      b += kidShow('S', t, 1700, 850, { s: 0.5, start: c2 + 0.6, n: 0, size: 44 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. ぬかない
SCENES.push({
  id: 'pluck',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    if (aO > 0) {
      // 左：ピンセットでぬく → ばつ
      const pull = Math.max(0, Math.sin(t * 2.2)) * 14, h = nostrilHair(3, t);
      let p = card(640, 560) + g(nostrilPic(t, { hi: -1 }), { s: 1.45, y: -40 });
      p += g(tweezers(), { x: h.tx * 1.45, y: -40 + h.ty * 1.45 + 8 + pull, r: 180 });
      p += g(bigX(1.1), { y: -10, s: Math.max(back(prog(t, c0 + 1.2, 0.4)), 0.001), o: prog(t, c0 + 1.2, 0.2) });
      let a = pop(p, t, 0.2, 410, 500);
      a += pop(g(warnIcon, { s: 0.6, x: -(tw('はなげは、ぬかない', 46, 700, 0.04) / 2 + 84) }) + badge('はなげは、ぬかない', { fill: C.redUi, size: 46 }), t, c0 + 0.5, 1340, 150);
      // 右上：もぐる／ばいきん
      const skin = (inner) => `<rect x="-200" y="-10" width="400" height="110" rx="14" fill="${NC.wall}" stroke="${NC.wallDk}" stroke-width="5"/><line x1="-200" y1="-10" x2="200" y2="-10" stroke="${NC.wallDk}" stroke-width="7"/>` + inner;
      let q = card(520, 330) + g(skin(`<path d="M -20 80 Q -24 30 10 22 Q 60 14 70 50 Q 74 74 40 72" fill="none" stroke="${NC.hair}" stroke-width="9" stroke-linecap="round"/><circle cx="-20" cy="82" r="10" fill="${NC.wallDk}"/>`) +
        `<path d="M -90 -90 L -40 -40" stroke="${C.muted}" stroke-width="0"/>`, { y: -70 });
      q += text(0, 104, 'けが ひふに もぐる', { size: 38, w: 900 });
      a += pop(q, t, mid(1, 0.2), 1040, 400);
      let gm = '';
      for (let i = 0; i < 4; i++) { const f = (t * 0.4 + i / 4) % 1; gm += germ(lerp(-110 + i * 70, 0, eo(f)), lerp(-96, 20, f), 13, Math.sin(f * Math.PI), t * 30 + i * 60); }
      q = card(520, 330) + g(skin(`<path d="M -16 -12 L -8 60 L 8 60 L 16 -12 Z" fill="#c97b73"/>` + germ(-4, 44, 10, 1, 20) + germ(6, 24, 8, 1, 70)) + gm, { y: -70 });
      q += text(0, 104, 'ばいきんが はいる', { size: 38, w: 900 });
      a += pop(q, t, mid(1, 0.62), 1600, 400);
      // 右下：はれる
      const sw = 0.6 + 0.4 * Math.sin(t * 4);
      let r = card(1080, 240) + g(kidFace(t, { mouth: 'flat' }) + `<ellipse cx="0" cy="40" rx="${34 + sw * 4}" ry="${24 + sw * 3}" fill="${C.red}" opacity="${0.45 + 0.2 * sw}"/>`, { x: -440, y: -4, s: 0.58 });
      r += text(-340, -38, 'はなの いりぐちが はれる びょうきの けんきゅう', { size: 32, w: 700, anchor: 'start', fill: C.muted });
      r += text(-340, 34, '「ぬく こと」が おおきな げんいんの ひとつ', { size: 37, w: 900, anchor: 'start', fill: C.red });
      a += pop(r, t, c2 + 0.3, 1320, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c3 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(text(0, 0, 'きる ときは、おとなが', { size: 64, w: 900 }), t, c3, 1010, 170);
      // 先の丸いはさみ
      const op = 10 + 8 * Math.sin(t * 3);
      const blade = (sg) => `<g transform="rotate(${sg * op})"><path d="M -12 30 L -12 -150 Q -12 -176 0 -176 Q 12 -176 12 -150 L 12 30 Z" fill="#c4ccd3" stroke="#6f7a84" stroke-width="5" stroke-linejoin="round"/><circle cx="${sg * 34}" cy="96" r="44" fill="none" stroke="${sg > 0 ? C.blueUi : C.redUi}" stroke-width="18"/><path d="M 0 30 L ${sg * 20} 58" stroke="${sg > 0 ? C.blueUi : C.redUi}" stroke-width="18" stroke-linecap="round"/></g>`;
      let p = card(700, 500) + g(blade(1) + blade(-1) + `<circle r="8" fill="#6f7a84"/>`, { y: -20, s: 1.05 });
      p += `<circle cx="0" cy="-205" r="46" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-dasharray="12 10"/>`;
      p += text(0, 200, 'さきの まるい はさみ', { size: 46, w: 900 });
      b += pop(p, t, c3 + 0.5, 540, 520);
      // 専用の道具
      let q = card(700, 500) + `<g transform="translate(0 -30) rotate(28)"><rect x="-42" y="-40" width="84" height="230" rx="34" fill="${C.blueUi}" stroke="#2f5f7a" stroke-width="6"/><rect x="-26" y="-150" width="52" height="120" rx="24" fill="#c4ccd3" stroke="#6f7a84" stroke-width="6"/><line x1="-14" y1="-124" x2="14" y2="-124" stroke="#6f7a84" stroke-width="5"/><line x1="-14" y1="-106" x2="14" y2="-106" stroke="#6f7a84" stroke-width="5"/><circle cx="0" cy="60" r="16" fill="#fff"/></g>`;
      q += text(0, 200, 'せんようの どうぐ', { size: 46, w: 900 });
      b += pop(q, t, mid(3, 0.5), 1380, 520);
      out += g(b, { o: bO });
    }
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
      const CX = 960, CY = 330, NX = -560, L1 = 'くうきの ゴミを、とめる ため', sz = fit(L1, 1040, 56, 900);
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const Y = 620;
      a += pop(dust(-50, 0, 24) + pollen(6, -34, 20) + dust(44, 24, 16) + text(0, 104, 'ゴミ', { size: 40, w: 900 }), t, 2.4, 400, Y);
      a += g(arrow2(520, Y, 680, Y, C.ochre, 16), { o: prog(t, 2.9, 0.4) });
      a += pop(g(hairRow(t, 130, 9, 5, 420), { y: 40 }) + dust(-110, 30, 20) + pollen(-10, 50, 18) + dust(90, 36, 17) + text(0, 170, 'はなげが とめる', { size: 40, w: 900, fill: NC.hair }), t, 3.3, 920, Y - 40);
      a += g(arrow2(1180, Y, 1340, Y, '#b9b2a4', 16) + g(xIcon(0.9), { x: 1256, y: Y }), { o: prog(t, 4.2, 0.4) });
      a += pop(lungPic(1.2) + text(0, 134, 'はい', { size: 40, w: 900, fill: '#a9544f' }), t, 4.6, 1480, Y - 30);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const wr = g(warnIcon, { s: 0.62 });
      const mir = `<ellipse cx="0" cy="-4" rx="24" ry="30" fill="#cfe6f2" stroke="${C.ochre}" stroke-width="7"/><rect x="-6" y="26" width="12" height="18" rx="5" fill="${C.ochre}"/>`;
      const items = [
        [mir, 'かがみで、はなの いりぐちを のぞいて みよう', C.ink, mid(1, 0.45)],
        ['', '（かぜを ひいて いない ひに）', C.muted, cue(1) + 0.2],
        [text(0, 2, '？', { size: 52, w: 900, fill: C.ochre }), 'はなげは、どの むきに はえて いるかな', C.ink, cue(2)],
        [wr, 'ゆびや めんぼうを、はなの おくに いれない', C.red, cue(3)],
        [wr, 'はなげは、ぬかない', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 310 + i * 100); });
      const PX = 1590, PY = 500;
      // かがみ
      const p1 = win(t, cue(1) + 0.3, cue(2) - 0.1, 0.3);
      if (p1 > 0) {
        let p = card(540, 500, { fill: NC.room }) + `<rect x="-22" y="150" width="44" height="90" rx="18" fill="${C.ochre}"/><ellipse cx="0" cy="-30" rx="215" ry="205" fill="${C.ochre}"/><ellipse cx="0" cy="-30" rx="190" ry="180" fill="#dff0f7"/>`;
        p += g(kidFace(t, {}), { y: -24, s: 0.95 });
        p += `<path d="M -150 -110 L -100 -160 M -160 -70 L -80 -150" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`;
        b += g(p, { x: PX, y: PY, o: p1 });
      }
      // むき
      const p2 = win(t, cue(2) + 0.1, cue(3) - 0.1, 0.3);
      if (p2 > 0) {
        const hi = Math.floor(t * 1.2) % NOSH;
        let p = card(540, 500, { fill: NC.room }) + g(nostrilPic(t, { hi }), { s: 1.45, y: -20 }) + text(200, -180, '？', { size: 110, w: 900, fill: C.ochre });
        b += g(p, { x: PX, y: PY, o: p2 });
      }
      // いれない・ぬかない
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) {
        let p = card(540, 500, { fill: NC.room }) + g(kidFace(t, { mouth: 'flat' }), { x: -30, y: -10, s: 1.0 });
        p += `<g transform="translate(-14 44) rotate(-38)"><rect x="-22" y="6" width="44" height="190" rx="22" fill="${SKIN}" stroke="#d9a98a" stroke-width="5"/><rect x="-12" y="12" width="24" height="20" rx="8" fill="#fbeee6"/></g>`;
        p += g(bigX(1), { y: 10, s: Math.max(back(prog(t, cue(3) + 0.8, 0.4)), 0.001), o: prog(t, cue(3) + 0.8, 0.2) });
        b += g(p, { x: PX, y: PY, o: p3 });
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
    out += g(text(0, 0, 'くわしくは サイトの「はなげは なんの ために あるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 778, o: prog(t, 2.0, 0.5) });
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
