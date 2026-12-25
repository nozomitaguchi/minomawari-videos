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
const TOPIC = 'いきを とめる';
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
// みのまわり図鑑 動画「息をずっと止めていられないのは、どうして？」（いきを とめる）
// 出どころ：everyday-trivia trivia/breathing-hold.md
// 体の中の絵（脳・肺・血管・センサーの場所）は わかりやすくした絵で、本物の形や比率ではない

// ---------- 道具 ----------
const BH = {
  skin: '#f6d6bd', skinDk: '#e3b596', hair: '#4b3226', cheek: '#f2a99a', shirt: '#7fb3d0', shirtDk: '#5d93b3',
  brain: '#f4b6c0', brainDk: '#c97a8c', stem: '#b86a80', lung: '#f6a9a0', lungDk: '#cf6f66', pipe: '#dd8f86',
  blood: '#d8483c', bloodDk: '#a52e24', dia: '#b8533f', co2: '#8d949c', co2Dk: '#5f666e', o2: '#3f93dc', sens: '#ffcf24', sig: '#f6a500',
};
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
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const dot = (x, y, r, col, o = 1) => o <= 0.01 ? '' : `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${mix(col, '#000000', 0.3)}" stroke-width="${Math.max(2, r * 0.22)}" opacity="${clamp(o)}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.28}" fill="#fff" opacity="${0.6 * clamp(o)}"/>`;
const titleAt = (str, t, st, en = 1e9, col = C.ink, x = 1150, y = 190, size = 44) => pop(badge(str, { fill: col, size }), t, st, x, y, { end: en });
function flowRow(items, t, cx, y, { size = 36, gap = 60, start = 0, step = 0.8 } = {}) {
  const ws = items.map(([s]) => tw(s, size, 700, 0.04) + 68), tot = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - tot / 2, out = '';
  items.forEach(([s, col], i) => { const st = start + i * step; out += pop(badge(s, { fill: col, size }), t, st, x + ws[i] / 2, y); if (i) out += g(arrow2(x - gap + 10, y, x - 10, y, C.ochre, 9), { o: prog(t, st - 0.2, 0.3) }); x += ws[i] + gap; });
  return out;
}
// 体の絵（むねのまん中が原点。頭の上 -480、下 270）
//   inf: 肺のふくらみ（-1〜1）。see: 中を見せる（0 = ふつうの顔と かみ）。eyes: open|closed|tight、mouth: smile|shut|o|puff
//   center: 呼吸中枢を光らせる 0〜1。sig: 合図のつぶを流す 0〜1。sens: センサーを光らせる 0〜1。co2: 二酸化炭素のつぶの数。red: 顔の赤み 0〜1
//   diaHi: 横隔膜を光らせる 0〜1、jit: 横隔膜のふるえ（px）
function breathBody(t, { inf = 0, see = 1, eyes = 'open', mouth = 'smile', center = 0, sig = 0, sens = 0, co2 = 0, red = 0, diaHi = 0, jit = 0, seed = 1 } = {}) {
  const skin = mix(BH.skin, '#f29a8a', red * 0.55), puff = mouth === 'puff';
  let s = `<rect x="-190" y="-160" width="380" height="430" rx="90" fill="${BH.shirt}"/><rect x="-44" y="-200" width="88" height="80" fill="${skin}"/>`;
  s += `<circle cx="-150" cy="-320" r="24" fill="${skin}" stroke="${BH.skinDk}" stroke-width="5"/><circle cx="150" cy="-320" r="24" fill="${skin}" stroke="${BH.skinDk}" stroke-width="5"/>`;
  s += `<circle cx="0" cy="-330" r="150" fill="${skin}" stroke="${BH.skinDk}" stroke-width="6"/>`;
  if (see > 0) {
    let br = `<path d="M -106 -388 C -112 -444 -52 -466 0 -454 C 52 -466 112 -444 106 -388 C 106 -346 60 -330 0 -332 C -60 -330 -106 -346 -106 -388 Z" fill="${BH.brain}" stroke="${BH.brainDk}" stroke-width="5"/>`;
    br += `<path d="M 0 -452 L 0 -336 M -70 -420 Q -40 -400 -62 -372 M 66 -424 Q 38 -400 60 -370 M -30 -440 Q -20 -410 -34 -388 M 30 -438 Q 22 -412 34 -386" fill="none" stroke="${BH.brainDk}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
    if (center > 0) br += `<circle cx="0" cy="-304" r="${40 + 6 * Math.sin(t * 6)}" fill="${BH.sens}" opacity="${0.55 * center}"/>`;
    br += `<rect x="-17" y="-338" width="34" height="66" rx="15" fill="${mix(BH.stem, '#f2a200', center)}" stroke="${BH.brainDk}" stroke-width="4"/>`;
    s += g(br, { o: see });
  } else s += `<path d="M -151 -330 A 151 151 0 0 1 151 -330 Q 136 -398 84 -404 Q 42 -380 0 -404 Q -42 -380 -84 -404 Q -136 -398 -151 -330 Z" fill="${BH.hair}"/>`;
  // 顔
  const ey = -252, my = -212;
  [-1, 1].forEach(sd => { const x = sd * 50;
    if (eyes === 'closed') s += `<path d="M ${x - 14} ${ey} Q ${x} ${ey + 9} ${x + 14} ${ey}" fill="none" stroke="#3a2a22" stroke-width="6" stroke-linecap="round"/>`;
    else if (eyes === 'tight') s += `<path d="M ${x - sd * 13} ${ey - 11} L ${x + sd * 11} ${ey} L ${x - sd * 13} ${ey + 11}" fill="none" stroke="#3a2a22" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    else s += `<ellipse cx="${x}" cy="${ey}" rx="9" ry="${(t % 3.9) > 3.75 ? 2 : 12}" fill="#3a2a22"/>`;
    s += `<circle cx="${sd * (puff ? 88 : 84)}" cy="${my - 6}" r="${puff ? 34 : 17}" fill="${BH.cheek}" opacity="${puff ? 0.85 : 0.6}"/>`; });
  if (mouth === 'o') s += `<ellipse cx="0" cy="${my + 2}" rx="20" ry="24" fill="#8e3b33"/>`;
  else if (mouth === 'shut' || puff) s += `<path d="M -14 ${my} L 14 ${my}" stroke="#3a2a22" stroke-width="7" stroke-linecap="round"/>`;
  else s += `<path d="M -18 ${my - 4} Q 0 ${my + 14} 18 ${my - 4}" fill="none" stroke="#3a2a22" stroke-width="6" stroke-linecap="round"/>`;
  if (see <= 0) return s;
  // むねの中
  let c = `<rect x="-164" y="-134" width="328" height="368" rx="70" fill="#fff6ee" opacity="0.94"/>`;
  c += `<path d="M 0 -196 L 0 -78 M 0 -78 Q -34 -60 -70 -36 M 0 -78 Q 34 -60 70 -36" stroke="${BH.pipe}" stroke-width="17" fill="none" stroke-linecap="round"/>`;
  const k = 1 + 0.07 * inf;
  [-1, 1].forEach(sd => { c += `<ellipse cx="${sd * 94}" cy="26" rx="${60 * k}" ry="${108 * k}" fill="${BH.lung}" stroke="${BH.lungDk}" stroke-width="6"/><path d="M ${sd * 94} -50 L ${sd * 94} 60 M ${sd * 94} -10 L ${sd * 122} 20 M ${sd * 94} 20 L ${sd * 66} 50" stroke="${BH.lungDk}" stroke-width="5" stroke-linecap="round" opacity="0.5" fill="none"/>`; });
  // 心臓・太い血管・首の血管
  c += `<path d="M 26 -40 L 26 -204" stroke="${BH.blood}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M 10 60 L 10 -6 Q 10 -40 36 -40 Q 60 -40 60 -12 L 60 20" stroke="${BH.bloodDk}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M 10 60 L 10 -6 Q 10 -40 36 -40 Q 60 -40 60 -12 L 60 20" stroke="${BH.blood}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  c += `<path d="M 4 44 C -30 24 -44 70 4 112 C 52 70 38 24 4 44 Z" fill="${BH.blood}" stroke="${BH.bloodDk}" stroke-width="5" stroke-linejoin="round" transform="translate(0 ${2 * Math.sin(t * 7)})"/>`;
  // 横隔膜
  const dy = 8 * inf + jit;
  if (diaHi > 0) c += `<path d="M -160 ${166 + dy} Q 0 ${116 + dy} 160 ${166 + dy}" fill="none" stroke="${BH.sens}" stroke-width="40" stroke-linecap="round" opacity="${diaHi * (0.55 + 0.3 * Math.sin(t * 8))}"/>`;
  c += `<path d="M -160 ${166 + dy} Q 0 ${116 + dy} 160 ${166 + dy}" fill="none" stroke="${BH.dia}" stroke-width="13" stroke-linecap="round"/>`;
  // 二酸化炭素のつぶ
  for (let i = 0; i < Math.floor(co2); i++) { const x = (rnd(i + seed * 17, 1) - 0.5) * 280, y = -100 + rnd(i + seed * 17, 2) * 300; c += dot(x + Math.sin(t * 1.4 + i) * 5, y + Math.cos(t * 1.8 + i * 2) * 5, 11, BH.co2, clamp(co2 - i)); }
  // 合図のつぶ（呼吸中枢 → むね）
  if (sig > 0) for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; c += `<circle cx="${-14 + (i % 2) * 4}" cy="${lerp(-270, -90, f)}" r="9" fill="${BH.sig}" stroke="#fff" stroke-width="3" opacity="${sig * Math.sin(f * Math.PI)}"/>`; }
  // センサー
  if (sens > 0) [[0, -304], [26, -180], [38, -40]].forEach(([x, y], i) => { c += `<circle cx="${x}" cy="${y}" r="${24 + 5 * Math.sin(t * 6 + i * 2)}" fill="${BH.sens}" opacity="${0.45 * sens}"/><circle cx="${x}" cy="${y}" r="12" fill="${BH.sens}" stroke="#a87400" stroke-width="4" opacity="${sens}"/>`; });
  return s + g(c, { o: see });
}
const co2Dot = (x, y, r = 14, o = 1) => dot(x, y, r, BH.co2, o);
// 二酸化炭素のメーター（下のまん中が原点）
function gauge(level, t, { h = 340, w = 100, hot = 0 } = {}) {
  const lv = clamp(level), col = mix(BH.co2, C.red, hot);
  let o = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="22" fill="#fff" stroke="${BH.co2Dk}" stroke-width="7"/><rect x="${-w / 2 + 10}" y="${-10 - (h - 20) * lv}" width="${w - 20}" height="${(h - 20) * lv}" rx="14" fill="${col}"/>`;
  for (let i = 1; i < 4; i++) o += `<line x1="${w / 2 - 26}" y1="${-h * i / 4}" x2="${w / 2 - 6}" y2="${-h * i / 4}" stroke="${BH.co2Dk}" stroke-width="5" stroke-linecap="round"/>`;
  return o + ctext(0, 46, 'にさんかたんそ', { size: 32, w: 900, fill: BH.co2Dk });
}
const clockIcon = (s = 1, t = 0) => g(`<circle r="40" fill="#fff" stroke="${C.blueUi}" stroke-width="8"/><line x1="0" y1="0" x2="0" y2="-26" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" transform="rotate(${t * 60})"/><circle r="5" fill="${C.ink}"/><rect x="-8" y="-56" width="16" height="12" rx="4" fill="${C.blueUi}"/>`, { s });
// ふっと出る いき（白いけむり）
const puffs = (x, y, k, dir = 1) => { let o = ''; for (let i = 0; i < 6; i++) { const f = clamp(k * 1.3 - i * 0.06); if (f <= 0) continue; const a = (rnd(i, 3) - 0.5) * 0.9; o += `<circle cx="${x + dir * Math.cos(a) * f * 230}" cy="${y + Math.sin(a) * f * 230}" r="${14 + 26 * f}" fill="#fff" stroke="#bcd3e0" stroke-width="5" opacity="${(1 - f) * 0.95}"/>`; } return o; };

// 1. つかみ：「せーの」で息を止める → 苦しくなって「ぷはっ」
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), BX = 640, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="#fdf3dc"/><rect y="800" width="1920" height="280" fill="#ead9b4"/>`;
    out += `<rect x="1300" y="110" width="330" height="230" rx="16" fill="#cfe6f2" stroke="#fff" stroke-width="14"/><line x1="1465" y1="110" x2="1465" y2="340" stroke="#fff" stroke-width="10"/>` + cloud(1380, 200, 0.3) + cloud(1560, 280, 0.24);
    const hS = mid(0, 0.55), rS = mid(1, 0.66), held = t > hS && t < rS, hard = prog(t, c1 + 0.2, Math.max(1, rS - c1 - 0.4)), rel = prog(t, rS, 1.0);
    const shake = held ? Math.sin(t * 34) * 5 * hard : 0;
    out += g(breathBody(t, { see: 0, eyes: held ? (hard > 0.4 ? 'tight' : 'closed') : 'open', mouth: held ? 'puff' : rel > 0 && rel < 1 ? 'o' : 'smile', red: held ? hard : (1 - rel) * (t > rS ? 1 : 0) }), { x: BX + shake, y: BY, s: BS });
    out += pop(badge('せーの！', { fill: C.accent, size: 64, pad: 46 }), t, c0 + 0.3, 1060, 330, { end: c1 - 0.2 });
    out += pop(badge('いきを とめる', { fill: C.blueUi, size: 48 }), t, hS, 1060, 470, { end: c1 + 1.6 });
    out += pop(badge('くるしい…', { fill: C.redUi, size: 52 }), t, mid(1, 0.25), 1060, 400, { end: rS });
    if (held) for (let i = 0; i < 3; i++) { const f = (t * 0.8 + i / 3) % 1; out += `<path transform="translate(${BX + (i - 1) * 150 * BS + (i === 1 ? 190 : 0) * 0} ${BY - 440 * BS + f * 60 - (i === 1 ? 30 : 0)}) scale(${hard})" d="M 0 -18 C 8 -5 13 2 13 8 A 13 13 0 0 1 -13 8 C -13 2 -8 -5 0 -18 Z" fill="#7cc4ee" opacity="${1 - f}"/>`; }
    if (rel > 0) out += puffs(BX + 30, BY - 212 * BS, rel) + pop(text(0, 0, 'ぷはっ！', { size: 110, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, rS + 0.1, 1080, 420, { end: c3 + 0.2 });
    out += kidShow('B', t, 1640, 850, { s: 0.7, start: -1, n: 0, side: 'left', size: 50 });
    out += g(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre, extra: `stroke="#fdf3dc" stroke-width="18" paint-order="stroke"` }), { x: 1080, y: 440, o: win(t, c3 + 0.6, cueE(3) + 0.6, 0.3) });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">いき</tspan>を ずっと とめて</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">いられないのは、<tspan fill="${C.redUi}">どうして</tspan>？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(breathBody(1, { see: 0, eyes: 'tight', mouth: 'puff', red: 0.8 }), { s: 0.3, y: 60 }) + text(150, -10, '？', { size: 110, w: 900, fill: C.ochre }), t, t0 + 1.8, 930, 750);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const ttl = 'いきを したく させる、いちばん つよい あいずは？';
    out += pop(text(0, 0, ttl, { size: fit(ttl, 1240, 58, 900), w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'からだの なかの さんそが、へる こと'], ['②', 'むねの きんにくが、つかれる こと'], ['③', 'からだに にさんかたんそが、たまる こと']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 50)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += kidShow('S', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1680, y: 330, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 息は、脳のおくの呼吸中枢が自動で動かす。ねているあいだも。大人は1分間に12〜20回
SCENES.push({
  id: 'auto',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 520, BY = 590, BS = 0.85;
    const nk = win(t, c2 - 0.2, c3 - 0.1, 0.6);
    let out = `<rect width="1920" height="1080" fill="${mix(C.paper, '#27324d', nk * 0.9)}"/>`;
    if (nk > 0) out += g(stars(4, 50) + `<path d="M 1500 300 A 90 90 0 1 0 1500 480 A 68 68 0 1 1 1500 300 Z" fill="${C.yellow}"/>`, { o: nk });
    out += topBadge();
    const ph = t * Math.PI / 2, inf = Math.sin(ph), inn = Math.cos(ph) > 0;
    out += g(breathBody(t, { inf, eyes: nk > 0.5 ? 'closed' : 'open', center: prog(t, c0 + 0.5, 0.4), sig: prog(t, mid(0, 0.6), 0.4) }), { x: BX, y: BY, s: BS });
    out += tag(BX + 14, BY - 304 * BS, 1010, 330, 'こきゅうちゅうすう', win(t, c0 + 0.9, c1 - 0.1, 0.3), { col: '#a87400', size: 46 }) + g(ctext(1010, 400, 'のうの おく', { size: 32, w: 900, fill: C.muted }), { o: win(t, c0 + 1.2, c1 - 0.1, 0.3) });
    // すう・はく
    const aO = win(t, c1 + 0.2, c2 - 0.2, 0.3);
    if (aO > 0) {
      const mx = BX + 150, my = BY - 212 * BS;
      out += g((inn ? arrow2(mx + 190, my, mx + 40, my, C.blue, 16) : arrow2(mx + 40, my, mx + 190, my, C.ochre, 16)) + g(badge(inn ? 'すう' : 'はく', { fill: inn ? C.blue : C.ochre, size: 64, pad: 50 }), { x: 1160, y: 470 }), { o: aO });
      out += g(ctext(1160, 580, 'じどうで、すったり はいたり', { size: 40, w: 900, fill: C.muted }), { o: aO });
    }
    if (nk > 0) out += g(text(BX + 170, BY - 400 * BS, 'Z', { size: 64, w: 900, fill: '#cfe0ff' }) + text(BX + 230, BY - 460 * BS, 'z', { size: 52, w: 900, fill: '#cfe0ff' }) + text(BX + 280, BY - 505 * BS, 'z', { size: 40, w: 900, fill: '#cfe0ff' }), { o: nk * (0.6 + 0.4 * Math.sin(t * 3)) });
    // 1分間に 12〜20回
    const rO = prog(t, c3 + 0.3, 0.4);
    if (rO > 0) out += g(card(700, 400) + g(clockIcon(1.3, t), { x: -230, y: -110 }) + text(-150, -108, '1ぷんかんに', { size: 54, w: 900, anchor: 'start' }) + text(0, 20, '12〜20かい', { size: 110, w: 900, fill: C.blueUi }) + text(0, 130, 'くらい', { size: 48, w: 900 }), { x: 1260, y: 540, o: rO, s: lerp(0.94, 1, eo(rO)) });
    out += titleAt('いきは、のうが うごかして いる', t, c0 + 0.2, c1 - 0.1, '#a87400') + titleAt('きに しなくても、じどうで', t, c1 + 0.1, c2 - 0.3, C.blueUi) + titleAt('ねて いる あいだも、ずっと', t, c2 + 0.1, c3 - 0.2, '#5a6ea8') + titleAt('おとなが やすんで いる とき', t, c3 + 0.1, 1e9, C.blueUi);
    return out;
  },
});

// 4. 自分で変えることもできる：話す・歌う・息を止める
SCENES.push({
  id: 'will',
  draw(t) {
    const c0 = cue(0);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += titleAt('いきは、じぶんで かえる ことも できる', t, c0 + 0.2, 1e9, C.accent, 1100, 170, 44);
    { const oB = prog(t, c0 + 0.5, 0.5) * (1 - prog(t, cue(1) - 0.2, 0.4)); if (oB > 0) out += g(breathBody(t, { see: 0 }), { x: 1060, y: 610, s: 0.72, o: oB }); }
    const items = [['はなす', { mouth: 'o' }, text(0, 0, 'あ', { size: 64, w: 900, fill: C.blueUi })], ['うたう', { mouth: 'o', eyes: 'closed' }, text(0, 0, '♪', { size: 84, w: 900, fill: C.redUi })], ['いきを とめる', { mouth: 'puff', eyes: 'tight', red: 0.6 }, '']];
    items.forEach(([s, o, ic], i) => {
      const st = [mid(1, 0.02), mid(1, 0.3), mid(1, 0.58)][i];
      let c = card(820, 196) + `<clipPath id="wc${i}"><rect x="-400" y="-92" width="300" height="184" rx="20"/></clipPath><g clip-path="url(#wc${i})">` + g(breathBody(t, { see: 0, ...o }), { x: -280, y: 150, s: 0.42 }) + `</g>` + g(ic, { x: -140 + 6 * Math.sin(t * 4 + i), y: -40 + 5 * Math.cos(t * 3 + i) });
      c += text(110, 6, s, { size: 62, w: 900 });
      out += pop(c, t, st, 500, 340 + i * 212);
    });
    out += kidShow('S', t, 1560, 850, { s: 0.8, start: cue(2) - 0.8, n: 0, side: 'left' });
    return out;
  },
});

// 5. 血の中を見はるセンサー：脳・首の血管・心臓から出る太い血管
SCENES.push({
  id: 'sensor',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 860, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += g(breathBody(t, { inf: Math.sin(t * Math.PI / 2), sens: prog(t, c0 + 0.6, 0.5) }), { x: BX, y: BY, s: BS });
    const P = [[0, -304, 300, 'のう'], [26, -180, 440, 'くびの けっかん'], [38, -40, 590, 'ふとい けっかん']];
    P.forEach(([x, y, by, s], i) => { out += tag(BX + x * BS, BY + y * BS, 330, by, s, prog(t, [mid(1, 0.12), mid(1, 0.38), mid(1, 0.62)][i], 0.3), { col: '#a87400', size: 42 }); });
    out += g(ctext(330, 652, 'しんぞうから でる', { size: 30, w: 900, fill: C.muted }), { o: prog(t, mid(1, 0.7), 0.3) });
    // 右：血の中の 酸素と 二酸化炭素
    const pO = prog(t, c0 + 1.0, 0.5);
    if (pO > 0) {
      let p = card(640, 460) + ctext(0, -176, 'ちの なか', { size: 40, w: 900, fill: BH.bloodDk });
      p += `<rect x="-290" y="-110" width="580" height="170" fill="#fbdcd6"/><rect x="-290" y="-124" width="580" height="18" fill="${BH.bloodDk}"/><rect x="-290" y="56" width="580" height="18" fill="${BH.bloodDk}"/>`;
      for (let i = 0; i < 12; i++) { const x = -270 + ((i * 97 + t * 80) % 540), y = -25 + (rnd(i, 2) - 0.5) * 120; p += dot(x, y, 15, i % 2 ? BH.co2 : BH.o2, Math.min(1, (x + 280) / 30, (280 - x) / 30)); }
      p += `<circle cx="0" cy="-118" r="${26 + 5 * Math.sin(t * 6)}" fill="${BH.sens}" opacity="0.45"/><circle cx="0" cy="-118" r="14" fill="${BH.sens}" stroke="#a87400" stroke-width="4"/>`;
      p += g(dot(-230, 136, 17, BH.o2) + text(-200, 138, 'さんそ', { size: 38, w: 900, anchor: 'start', fill: '#2c6fb0' }) + dot(-20, 136, 17, BH.co2) + text(10, 138, 'にさんかたんそ', { size: 38, w: 900, anchor: 'start', fill: BH.co2Dk }), { o: prog(t, c2 + 0.3, 0.4) });
      out += g(p, { x: 1500, y: 560, o: pO });
    }
    out += titleAt('ちの なかを みはる センサー', t, c0 + 0.2, c2 - 0.1, '#a87400', 1280, 190) + titleAt('さんそと にさんかたんその りょうを かんじとる', t, c2 + 0.1, 1e9, '#a87400', 1280, 190, 38);
    return out;
  },
});

// 6. 二酸化炭素：エネルギーを使うとできる → はくと出ていく。ふえると 息が深く速く、へると ゆっくり浅く
SCENES.push({
  id: 'co2',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 500, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // つぶの数と 息の速さ
    const n0 = 14 * prog(t, c0 + 0.6, cueE(0) - c0 - 0.6), n1 = 9 * prog(t, c1 + 0.3, cueE(1) - c1), up = eio(prog(t, c2 + 0.5, 3.0)), dn = eio(prog(t, c3 + 0.4, 2.6));
    const n = n0 - n1 + 19 * up - 20 * dn;
    const w1 = Math.PI / 2, w2 = Math.PI * 1.1, w3 = Math.PI / 3, a2 = c2 + 1.5, a3 = c3 + 1.2;
    const ph = t < a2 ? w1 * t : t < a3 ? w1 * a2 + w2 * (t - a2) : w1 * a2 + w2 * (a3 - a2) + w3 * (t - a3);
    const amp = 1 + 0.9 * prog(t, a2, 0.6) - 1.4 * prog(t, a3, 0.8);
    out += g(breathBody(t, { inf: Math.sin(ph) * amp, co2: Math.max(0, n), mouth: t > c1 && t < c2 ? 'o' : 'smile', seed: 2 }), { x: BX, y: BY, s: BS });
    // A. できる → はくと出ていく
    const aO = 1 - prog(t, c2 - 0.4, 0.4);
    if (aO > 0) {
      let a = pop(badge('からだが エネルギーを つかう', { fill: C.ochre, size: 40 }), t, c0 + 0.3, 1300, 330) + g(arrow2(1300, 380, 1300, 440, C.ochre, 12), { o: prog(t, mid(0, 0.45), 0.3) });
      a += pop(co2Dot(-220, 0, 20) + g(badge('にさんかたんそが できる', { fill: BH.co2Dk, size: 40 }), { x: 30 }), t, mid(0, 0.5), 1300, 500);
      // はく息といっしょに出ていく つぶ
      const mx = BX + 20, my = BY - 212 * BS;
      for (let i = 0; i < 9; i++) { const st = c1 + 0.3 + i * (cueE(1) - c1) / 9, f = prog(t, st, 1.6); if (f <= 0 || f >= 1) continue; a += co2Dot(mx + f * 420, my - f * 120 + Math.sin(f * 6 + i) * 14, 13, 1 - f * f); }
      a += g(arrow2(mx + 60, my - 30, mx + 250, my - 90, C.ochre, 12), { o: prog(t, c1 + 0.2, 0.3) }) + pop(badge('いきを はくと、そとへ', { fill: C.blueUi, size: 44 }), t, c1 + 0.4, 1300, 660);
      out += g(a, { o: aO });
    }
    // B. メーター
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      const lv = 0.3 + 0.62 * up - 0.75 * dn;
      let b = g(gauge(lv, t, { hot: up - dn }), { x: 1000, y: 740 });
      b += g(arrow2(1100, 640, 1100, 480, C.red, 16), { o: win(t, c2 + 0.5, c3 - 0.1, 0.3) }) + g(arrow2(1100, 480, 1100, 640, C.blue, 16), { o: prog(t, c3 + 0.4, 0.3) });
      b += pop(text(0, -40, 'ふえると…', { size: 44, w: 900, fill: C.muted }) + text(0, 36, 'いきが ふかく、はやく', { size: 56, w: 900, fill: C.red }), t, mid(2, 0.3), 1480, 380, { end: c3 - 0.1 });
      b += pop(badge('いちばん つよい あいず', { fill: C.red, size: 46, pad: 40 }), t, mid(2, 0.7), 1480, 560, { end: c3 - 0.1 });
      b += pop(text(0, -40, 'へると…', { size: 44, w: 900, fill: C.muted }) + text(0, 36, 'いきは ゆっくり、あさく', { size: 54, w: 900, fill: C.blue }), t, mid(3, 0.35), 1480, 440);
      out += g(b, { o: bO });
    }
    out += titleAt('にさんかたんそって、なに？', t, c0 + 0.2, c2 - 0.3, BH.co2Dk) + titleAt('にさんかたんそが ふえると…', t, c2 + 0.1, c3 - 0.1, C.redUi) + titleAt('にさんかたんそが へると…', t, c3 + 0.1, 1e9, C.blueUi);
    return out;
  },
});

// 7. 息を止めると、二酸化炭素がたまる → 合図がどんどん強くなる → ずっとは止めていられない
SCENES.push({
  id: 'why',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 500, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const hS = mid(0, 0.5), rS = mid(3, 0.55), held = t > hS && t < rS, fill = prog(t, c1, cueE(2) - c1), rel = prog(t, rS, 1.2), sg = prog(t, c2 + 0.4, 0.5) * (1 - rel);
    const n = 6 + 36 * fill - 30 * eo(rel);
    const shake = held ? Math.sin(t * 34) * 5 * sg : 0;
    out += g(breathBody(t, { inf: held ? 0.4 : Math.sin(t * Math.PI / 2 * (rel > 0 ? 2 : 1)) * (rel > 0 ? 1.5 : 1), co2: n, eyes: held ? (sg > 0.3 ? 'tight' : 'closed') : 'open', mouth: held ? 'puff' : rel > 0 && rel < 1 ? 'o' : 'smile', red: held ? fill * 0.9 : (1 - rel) * (t > rS ? 0.9 : 0), sens: sg, center: sg, sig: sg, seed: 3 }), { x: BX + shake, y: BY, s: BS });
    out += pop(badge('いきを とめる', { fill: C.blueUi, size: 46 }), t, hS, BX + 340, 380, { end: c1 + 0.3 });
    out += g(g(gauge(0.14 + 0.86 * fill - 0.8 * eo(rel), t, { hot: fill - rel }), { x: 980, y: 740 }), { o: prog(t, c1 - 0.2, 0.4) });
    // 合図が どんどん強くなる
    if (sg > 0) {
      const gr = prog(t, c2 + 0.6, cueE(2) - c2), sz = lerp(0.7, 1.18, gr) * (1 + 0.05 * Math.sin(t * 12));
      for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; out += `<circle cx="${BX}" cy="${BY - 304 * BS}" r="${60 + f * 150}" fill="none" stroke="${BH.sig}" stroke-width="${8 * gr + 3}" opacity="${sg * (1 - f) * 0.8}"/>`; }
      out += g(g(badge('「いきを して！」', { fill: C.red, size: 60, pad: 46 }), { s: sz }), { x: 1500, y: 430, o: sg });
      out += g(ctext(1500, 560, 'あいずが、どんどん つよく', { size: 40, w: 900, fill: C.redUi }), { o: sg * prog(t, mid(2, 0.6), 0.4) });
    }
    if (rel > 0) {
      out += puffs(BX + 30, BY - 212 * BS, rel);
      for (let i = 0; i < 12; i++) { const f = prog(t, rS + i * 0.12, 1.5); if (f > 0 && f < 1) out += co2Dot(BX + 20 + f * 440, BY - 212 * BS - f * 110 + Math.sin(f * 6 + i) * 16, 13, 1 - f * f); }
      out += pop(text(0, 0, 'ぷはっ！', { size: 100, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, rS + 0.1, 1480, 400, { end: cue(4) - 0.2 });
    }
    out += titleAt('いきを とめると、どう なる？', t, c0 + 0.2, c1 - 0.1, C.blueUi) + titleAt('にさんかたんそが、どんどん たまる', t, c1 + 0.1, c2 - 0.1, BH.co2Dk) + titleAt('センサーが きづいて、あいずが つよく なる', t, c2 + 0.1, c3 - 0.1, C.redUi, 1150, 190, 40) + titleAt('だから、ずっとは とめて いられない', t, c3 + 0.1, 1e9, C.accent);
    out += kidShow('K', t, 1660, 850, { s: 0.8, start: cue(4) - 0.7, n: 0, bubble: false, enter: 'pop', act: 'nod' });
    out += talkBubble('K', 1470, 590, 1716, 722);  // しっぽの先は カメレオンの頭
    return out;
  },
});

// 8. 止めている終わりのほうでは、横隔膜が ぴくぴく動きだす（気持ちと関係なく）
SCENES.push({
  id: 'twitch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), BX = 560, BY = 590, BS = 0.85;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const tw0 = mid(0, 0.55), on = prog(t, tw0, 0.4), burst = Math.max(0, Math.sin(t * 5.2)) > 0.5 ? 1 : 0, jit = on * burst * Math.sin(t * 38) * 9;
    out += g(breathBody(t, { inf: 0.4, co2: 38, eyes: 'tight', mouth: 'puff', red: 0.8, diaHi: prog(t, mid(0, 0.4), 0.4), jit, seed: 3 }), { x: BX, y: BY, s: BS });
    out += tag(BX + 150 * BS, BY + 160 * BS, 1180, 660, 'おうかくまく', prog(t, mid(0, 0.42), 0.3), { col: BH.dia, size: 54 }) + g(ctext(1180, 738, 'いきを すう きんにく', { size: 36, w: 900, fill: C.muted }), { o: prog(t, mid(0, 0.5), 0.3) });
    if (on > 0) out += g(text(0, 0, 'ぴく', { size: 64, w: 900, fill: BH.dia }), { x: 900 + jit, y: 470, o: on, r: -8 }) + g(text(0, 0, 'ぴく', { size: 54, w: 900, fill: BH.dia }), { x: 1020 - jit, y: 550, o: on * prog(t, tw0 + 0.5, 0.3), r: 6 });
    out += pop(card(760, 200) + text(0, -36, 'じぶんの きもちとは かんけい なく', { size: 40, w: 900 }) + text(0, 36, 'うごく', { size: 52, w: 900, fill: BH.dia }), t, c1 + 0.3, 1440, 400);
    out += titleAt('とめて いる おわりの ほうでは…', t, c0 + 0.2, 1e9, C.blueUi);
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 390, NX = -540, s = 'からだに にさんかたんそが、たまる こと';
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1040, 56, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -124, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += flowRow([['いきを とめる', C.blueUi], ['にさんかたんそが たまる', BH.co2Dk], ['センサーが きづく', '#a87400'], ['「いきを して！」', C.red]], t, 960, 640, { start: 2.6, step: 1.0, size: 36, gap: 56 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const home = `<path d="M -26 0 L 0 -24 L 26 0 L 26 24 L -26 24 Z" fill="${C.accent}"/><rect x="-7" y="6" width="14" height="18" fill="#fff"/>`;
      const items = [
        [clockIcon(0.62, t), '1ぷんかんに なんかい いきを する？ かぞえよう', C.ink, cue(1)],
        [home, 'しずかに すわって、おとなと いっしょに', C.accent, mid(1, 0.6)],
        [text(0, 2, '？', { size: 52, w: 900, fill: C.ochre }), 'かけっこの あとは、どう なるかな', C.ink, cue(2)],
        [g(warnIcon, { s: 0.62 }), 'みずの なかで、いきを とめる きょうそうは しない', C.red, cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(70, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 150, 330 + i * 120); });
      // 息を数える絵
      const cnt = Math.floor(Math.max(0, t - cue(1) - 0.8) / 4) + 1;
      let p = card(520, 470) + g(breathBody(t, { inf: Math.sin((t - cue(1) - 0.8) * Math.PI / 2) }), { x: -110, y: 60, s: 0.44 });
      p += g(clockIcon(0.9, t), { x: 130, y: -140 }) + text(130, -10, String(cnt), { size: 120, w: 900, fill: C.blueUi }) + text(130, 90, 'かい', { size: 44, w: 900 });
      b += pop(p, t, cue(1) + 0.5, 1560, 540);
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
    out += g(text(0, 0, 'くわしくは サイトの「いきを ずっと とめて いられないのは、どうして？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1030, y: 778, o: prog(t, 2.0, 0.5) });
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
