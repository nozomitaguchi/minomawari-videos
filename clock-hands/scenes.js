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
const TOPIC = 'とけいの はり';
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
// みのまわり図鑑 動画「とけいの はりは どうして いつも おなじ はやさで すすむの？」
// 出どころ：everyday-trivia trivia/clock-hands.md（メモ：ideas/notes/clock-hands.md）
// 色の約束：びょうしん＝あか、すいしょう＝みずいろ、モーターの じしゃく＝あか（N）と あお（S）、
//           はぐるま＝びょうしん ももいろ・ふんしん きいろ・じしん みどり、でんきの あいず＝きいろ。
// 絵の約束：はりも はぐるまも、とけいまわり（みぎまわり）に すすむ。となりの はぐるまは ぎゃくに まわる。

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

// ---------- この動画の絵 ----------
const CK = {
  sec: '#e8412c', quartz: '#6cc6ea', quartzD: '#2a86b6', quartzL: '#d3f0fb', N: '#e8412c', S: '#2f7de1',
  gS: '#f29bb8', gM: '#f2c53a', gH: '#58b872', metal: '#aab7c4', metalD: '#74808c',
  wall: '#f7ecd4', wallD: '#efdfbf', floor: '#d8b98e', face: '#fffdf6', rim: '#6b4a2f', wood: '#9a6a43', woodD: '#74502f',
  elec: '#f5b800', iron: '#bcc5cd', ironD: '#7f8a94', coil: '#cf7f3c',
};
const OPTS = [['①', 'ちいさな ふりこが、ゆれて いる'], ['②', 'すいしょうと いう いしが、ふるえて いる'], ['③', 'でんちの でんきの つよさで、きまる']];
// びょうしんの「カチッ」：x びょうめに、つぎの めもりへ ぱっと うごく
const tickEase = x => { const n = Math.floor(x), fr = x - n; return n + back(clamp(fr / 0.16)); };

// とけいの もじばん。sec / min / hr：はりの かく（ど。0 は ま上、みぎまわり）。null なら かかない
function clockFace(r, { sec = null, min = null, hr = null, nums = true, rim = CK.rim, minCol = C.ink, hrCol = C.ink, secCol = CK.sec, face = CK.face } = {}) {
  let o = `<circle r="${f1(r * 1.09)}" fill="${rim}"/><circle r="${r}" fill="${face}"/>`;
  for (let i = 0; i < 60; i++) { const big = i % 5 === 0; o += `<line x1="0" y1="${f1(-r * 0.94)}" x2="0" y2="${f1(-r * (big ? 0.83 : 0.89))}" stroke="${C.ink}" stroke-width="${f1(big ? r * 0.028 : r * 0.012)}" stroke-linecap="round" transform="rotate(${i * 6})"/>`; }
  if (nums) for (let n = 1; n <= 12; n++) { const a = n * 30 * Math.PI / 180; o += ctext(Math.sin(a) * r * 0.68, -Math.cos(a) * r * 0.68 + r * 0.01, String(n), { size: Math.round(r * 0.17), w: 900, ls: 0 }); }
  const hand = (ang, len, w, col, tail = 0) => `<line x1="0" y1="${f1(len * tail)}" x2="0" y2="${f1(-len)}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" transform="rotate(${f1(ang)})"/>`;
  if (hr !== null) o += hand(hr, r * 0.46, r * 0.065, hrCol);
  if (min !== null) o += hand(min, r * 0.72, r * 0.045, minCol);
  if (sec !== null) o += hand(sec, r * 0.82, r * 0.022, secCol, 0.22) + `<circle r="${f1(r * 0.045)}" fill="${secCol}"/>`;
  return o + `<circle r="${f1(r * 0.028)}" fill="${C.ink}"/>`;
}
// はぐるま。n：はの かず、rot：まわった かく（ラジアン）。はの おおきさは r / n が おなじなら かみあう
function gear(r, n, rot, col, { th = 8, holes = 5, hub = true } = {}) {
  const st = Math.PI * 2 / n, ro = r + th, ri = r - th; let d = '';
  for (let i = 0; i < n; i++) {
    const a = rot + i * st;
    [[-0.27, ri], [-0.13, ro], [0.13, ro], [0.27, ri]].forEach(([k, rr], j) => { d += (i + j ? 'L' : 'M') + f1(Math.cos(a + k * st) * rr) + ' ' + f1(Math.sin(a + k * st) * rr); });
  }
  const dk = mix(col, '#000000', 0.3);
  let o = `<path d="${d}Z" fill="${col}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/>`;
  if (holes && r > 60) for (let i = 0; i < holes; i++) { const a = rot + i * Math.PI * 2 / holes; o += `<circle cx="${f1(Math.cos(a) * r * 0.56)}" cy="${f1(Math.sin(a) * r * 0.56)}" r="${f1(r * 0.17)}" fill="${dk}" opacity="0.4"/>`; }
  if (hub) o += `<circle r="${f1(Math.max(8, r * 0.14))}" fill="${dk}"/><circle r="${f1(Math.max(3, r * 0.05))}" fill="#fff" opacity="0.85"/>`;
  return o;
}
// A（は nA まい、かく rotA）と かみあう B（は nB まい）の かく。theta：A から B への むき
const meshRot = (rotA, nA, nB, theta = 0) => theta + Math.PI + Math.PI / nB - (rotA - theta) * nA / nB;
// すいしょう（ふたまたの フォークの かたち）。(0,0) は ねもとの した。ph：ふるえの いち、amp：ふるえの はば
function fork(h, ph = 0, amp = 0, { w = 150 } = {}) {
  const b = h * 0.34, tn = w * 0.31, x1 = w / 2, x0 = x1 - tn, mid = -(b + h) / 2;
  const tine = (sg, d, fill, op = 1) => `<path d="M ${sg * x1} ${f1(-b + 12)} Q ${sg * x1} ${f1(mid)} ${f1(sg * (x1 + d))} ${-h} L ${f1(sg * (x0 + d))} ${-h} Q ${sg * x0} ${f1(mid)} ${sg * x0} ${f1(-b + 12)} Z" fill="${fill}" opacity="${op}"/>`;
  const dx = amp * Math.sin(ph);
  let o = '';
  if (amp > 0.5) [-1, 1].forEach(sg => { o += tine(sg, amp, CK.quartz, 0.25) + tine(sg, -amp, CK.quartz, 0.25); });
  o += `<path d="M ${-x1} ${f1(-b)} L ${-x1} -14 Q ${-x1} 0 ${-x1 + 14} 0 L ${x1 - 14} 0 Q ${x1} 0 ${x1} -14 L ${x1} ${f1(-b)} L ${x0} ${f1(-b)} Q 0 ${f1(-b + tn * 1.2)} ${-x0} ${f1(-b)} Z" fill="${CK.quartz}"/>`;
  [-1, 1].forEach(sg => {
    o += tine(sg, dx, CK.quartz);
    o += `<path d="M ${f1(sg * (x1 - tn * 0.3))} ${f1(-b)} Q ${f1(sg * (x1 - tn * 0.3))} ${f1(mid)} ${f1(sg * (x1 - tn * 0.3 + dx))} ${-h + 14}" fill="none" stroke="${CK.quartzL}" stroke-width="${f1(tn * 0.2)}" stroke-linecap="round" opacity="0.9"/>`;
  });
  o += `<rect x="${f1(-x1 + 14)}" y="${f1(-b * 0.62)}" width="${f1(w - 28)}" height="${f1(b * 0.3)}" rx="6" fill="${CK.quartzD}" opacity="0.55"/>`;
  return o;
}
// ふるい おおきな ふりこどけい。sw：ふりこの かく（ど）
function grandfather(sw) {
  let o = `<path d="M -116 -250 L 0 -306 L 116 -250 Z" fill="${CK.woodD}"/><rect x="-96" y="-252" width="192" height="500" rx="12" fill="${CK.wood}"/><rect x="-114" y="232" width="228" height="28" rx="8" fill="${CK.woodD}"/>`;
  o += g(clockFace(64, { min: 60, hr: 305, nums: false, rim: CK.woodD }), { x: 0, y: -162 });
  o += `<rect x="-64" y="-72" width="128" height="286" rx="10" fill="#f6ecd6" stroke="${CK.woodD}" stroke-width="6"/>`;
  o += `<g transform="translate(0 -58) rotate(${f1(sw)})"><rect x="-4" y="0" width="8" height="200" fill="#b98a2e"/><circle cx="0" cy="208" r="28" fill="#e9b93a" stroke="#b98a2e" stroke-width="5"/><circle cx="-8" cy="200" r="8" fill="#fff" opacity="0.5"/></g><circle cx="0" cy="-58" r="8" fill="${CK.woodD}"/>`;
  return o;
}
// かんでんち（みぎが ＋）
const battery = () => `<rect x="-100" y="-38" width="192" height="76" rx="12" fill="#3b4652"/><rect x="26" y="-38" width="66" height="76" rx="12" fill="#d9a441"/><rect x="26" y="-38" width="16" height="76" fill="#d9a441"/><rect x="92" y="-15" width="14" height="30" rx="4" fill="${CK.metal}"/>` + ctext(-58, 2, '−', { size: 48, w: 900, fill: '#fff' }) + ctext(60, 2, '＋', { size: 40, w: 900, fill: '#3b4652' });
// うでどけい
const wristwatch = (t, r = 90) => `<rect x="${-r * 0.6}" y="${-r * 2}" width="${r * 1.2}" height="${r * 4}" rx="${r * 0.22}" fill="#5c6873"/><rect x="${-r * 0.6}" y="${-r * 2}" width="${r * 1.2}" height="${r * 4}" rx="${r * 0.22}" fill="none" stroke="#444c54" stroke-width="4"/>` + clockFace(r, { sec: 6 * tickEase(t), min: 60, hr: 305, nums: false, rim: '#8a97a3' });
// かいろ（IC）
const icChip = (s = 1) => `<g transform="scale(${s})">${[-30, 0, 30].map(y => `<rect x="-66" y="${y - 6}" width="132" height="12" rx="4" fill="${CK.metal}"/>`).join('')}<rect x="-48" y="-48" width="96" height="96" rx="12" fill="#2f3840"/><circle cx="-30" cy="-30" r="6" fill="#59656f"/></g>`;
// でんきの あいず（しかくい やま）が せんを つたわる。times：みぎはしに つく じこく
function pulseLine(x1, x2, y, t, times, { speed = 520, h = 34, w = 30, col = CK.elec, sw = 8 } = {}) {
  const xs = times.map(P => x2 - (P - t) * speed).filter(x => x > x1 + w && x < x2 - w / 2).sort((a, b) => a - b);
  let d = `M ${x1} ${y}`;
  xs.forEach(x => { d += ` L ${f1(x - w / 2)} ${y} L ${f1(x - w / 2)} ${y - h} L ${f1(x + w / 2)} ${y - h} L ${f1(x + w / 2)} ${y}`; });
  return `<path d="${d} L ${x2} ${y}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// じしゃくの モーター。ang：まんなかの じしゃくの かく（ど）、topN：うえの はしが N か、on：じしゃくに なって いる つよさ
function motor(ang, topN, on) {
  const pc = n => mix(CK.iron, n ? CK.N : CK.S, 0.22 + 0.78 * on), st = `stroke="${CK.ironD}" stroke-width="4" stroke-linejoin="round"`;
  let o = `<path d="M -330 -200 L 56 -200 L 56 -140 L -268 -140 L -268 140 L 56 140 L 56 200 L -330 200 Z" fill="${CK.iron}" ${st}/>`;
  o += `<path d="M -56 -200 L 56 -200 L 56 -88 A 104 104 0 0 0 -56 -88 Z" fill="${pc(topN)}" ${st}/><path d="M -56 200 L 56 200 L 56 88 A 104 104 0 0 1 -56 88 Z" fill="${pc(!topN)}" ${st}/>`;
  o += g(ctext(0, -152, topN ? 'N' : 'S', { size: 54, w: 900, fill: '#fff', ls: 0 }) + ctext(0, 156, topN ? 'S' : 'N', { size: 54, w: 900, fill: '#fff', ls: 0 }), { o: 0.3 + 0.7 * on });
  o += `<rect x="-356" y="-104" width="116" height="208" rx="18" fill="${CK.coil}"/>` + [...Array(9)].map((_, i) => `<line x1="-356" y1="${-84 + i * 21}" x2="-240" y2="${-76 + i * 21}" stroke="#a45f25" stroke-width="5"/>`).join('');
  const a = ang * Math.PI / 180;
  o += `<g transform="rotate(${f1(ang)})"><path d="M -90 0 A 90 90 0 0 1 90 0 Z" fill="${CK.N}"/><path d="M -90 0 A 90 90 0 0 0 90 0 Z" fill="${CK.S}"/></g><circle r="90" fill="none" stroke="${C.ink}" stroke-width="5"/>`;
  o += ctext(Math.sin(a) * 50, -Math.cos(a) * 50 + 2, 'N', { size: 46, w: 900, fill: '#fff', ls: 0 }) + ctext(-Math.sin(a) * 50, Math.cos(a) * 50 + 2, 'S', { size: 46, w: 900, fill: '#fff', ls: 0 });
  return o + `<circle r="15" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`;
}
// おとの もじ「カチッ」
function kachi(x, y, age, str = 'カチッ', { size = 64, life = 0.6, col = CK.sec } = {}) {
  if (age < 0 || age > life) return '';
  const k = age / life;
  return g(ctext(0, 0, str, { size, w: 900, fill: col, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), { x, y: y - 30 * eo(k), s: Math.max(back(clamp(age / 0.16)), 0.001), o: 1 - prog(age, life - 0.2, 0.2), r: -6 });
}
// おへや（かべ と ゆか）
const room = () => `<rect width="1920" height="1080" fill="${CK.wall}"/>` + [...Array(13)].map((_, i) => `<rect x="${i * 160 - 20}" y="0" width="60" height="846" fill="${CK.wallD}" opacity="0.5"/>`).join('') + `<rect x="0" y="846" width="1920" height="234" fill="${CK.floor}"/><rect x="0" y="834" width="1920" height="14" fill="#c7a373"/>`;
// せんの うえの てん（pts を つないだ みちの、u の ところ）
function alongPts(pts, u) {
  const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = ls.reduce((a, b) => a + b, 0);
  let d = mod(u, 1) * tot;
  for (let i = 0; i < ls.length; i++) { if (d <= ls[i]) { const k = d / ls[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= ls[i]; }
  return pts[pts.length - 1];
}
const wire = (pts, col = '#59656f', w = 7) => `<path d="M${pts.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// 1. つかみ：びょうしんの カチッ。どうして おなじ はやさ？
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), CX = 1330, CY = 424;
    let out = room();
    out += g(clockFace(270, { sec: 6 * tickEase(t), min: 50, hr: 305 }), { x: CX, y: CY });
    // カチッ
    if (t > c0 + 0.2 && t < c2 - 0.3) { const n = Math.floor(t), fr = t - n; out += kachi(1770, n % 2 ? 250 : 620, fr, 'カチッ', { size: 68 }); }
    out += kidShow('S', t, 190, 846, { s: 0.62, start: 0.1, n: 0, look: [8, -8], bubble: false });
    out += kidShow('B', t, 400, 846, { s: 0.62, start: 0.3, n: 1, look: [8, -8], size: 42 });
    // きのうも きょうも
    out += pop(badge('きのうも', { fill: C.blueUi, size: 50 }), t, c2 + 0.2, 400, 210, { end: c3 - 0.1 });
    out += pop(badge('きょうも', { fill: C.accent, size: 50 }), t, cueF(2, 0.3), 730, 210, { end: c3 - 0.1 });
    out += lab(565, 340, 'いつも おなじ はやさ', win(t, cueF(2, 0.55), c3 - 0.1, 0.3), { size: 56, col: C.redUi });
    out += pop(bigQ(150), t, cueF(3, 0.4), 250, 230);
    out += lab(640, 230, 'どうして おなじ はやさ？', win(t, c3 + 0.3, 1e9, 0.3), { size: 52, col: C.redUi });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">とけいの <tspan fill="${CK.sec}">はり</tspan>は どうして</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="94" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">いつも <tspan fill="${C.blueUi}">おなじ はやさ</tspan>で すすむの？</text>`, { x: 960, y: 470, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(clockFace(110, { sec: 6 * tickEase(t), min: 50, hr: 305, nums: false }), t, tt0 + 1.6, 960, 700);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'とけいの なかで、1びょうを きめて いるのは？';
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
    ab += g(clockFace(84, { sec: 6 * tickEase(t), min: 50, hr: 305, nums: false }), { x: 0, y: -14 }) + g(bigQ(70), { x: 84, y: 84 });
    out += pop(ab, t, cue(0) + 0.6, XX, YY);
    out += kidShow('S', t, 1770, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1580, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. とけいは くりかえしを かぞえる。むかしは ふりこ、いまは すいしょう
SCENES.push({
  id: 'count',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += lab(960, 172, 'おなじ はやさの くりかえしを かぞえる', prog(t, cueF(0, 0.35), 0.3), { size: 50, col: C.accent });
    // ひだり：ふりこ
    const st = c0 + 0.4, n = Math.max(0, Math.floor(t - st) + 1), fr = t - st - Math.floor(t - st);
    let a = card(760, 540) + g(grandfather(-8 * Math.cos(Math.PI * (t - st))), { x: -200, y: 6, s: 0.9 });
    a += ctext(160, -196, 'ゆれた かず', { size: 40, w: 900, fill: C.muted });
    a += `<rect x="30" y="-150" width="260" height="170" rx="26" fill="${C.ochreSoft}"/>` + g(ctext(0, 0, String(n), { size: 120, w: 900, fill: C.ochre, ls: 0 }), { x: 160, y: -62, s: lerp(1.25, 1, eo(clamp(fr / 0.25))) });
    a += g(ctext(160, 86, 'ふりこの ゆれ', { size: 46, w: 900, fill: CK.woodD }), { o: prog(t, cueF(1, 0.45), 0.3) });
    a += pop(badge('むかしの おおきな とけい', { fill: CK.woodD, size: 36 }), t, c1 + 0.2, 160, 184);
    out += pop(a, t, c0 + 0.2, lerp(960, 500, eio(prog(t, c2 - 0.9, 0.7))), 516);
    // みぎ：すいしょう
    let b = card(760, 540) + g(clockFace(130, { sec: 6 * tickEase(t), min: 50, hr: 305 }), { x: -200, y: -10 });
    b += `<line x1="-200" y1="-10" x2="60" y2="-70" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>`;
    b += lensWin('cn1', 180, -70, 120, g(fork(190, t * 40, 9, { w: 80 }), { x: 180, y: 30 }), 1, '#f2fbfe');
    b += kachi(60, -196, mod(t * 2.2, 1) * 0.6, 'ブルブル', { size: 34, life: 0.6, col: CK.quartzD });
    b += g(ctext(180, 106, 'すいしょうの ふるえ', { size: 44, w: 900, fill: CK.quartzD }), { o: prog(t, cueF(2, 0.5), 0.3) });
    b += pop(badge('いまの でんちの とけい', { fill: C.blueUi, size: 36 }), t, c2 + 0.5, 180, 184);
    out += pop(b, t, c2 - 0.2, 1420, 516);
    return out;
  },
});

// 4. すいしょうは でんきで ふるえる。1びょうかんに 32768かい
SCENES.push({
  id: 'quartz',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), FX = 820, FY = 720, H = 470;
    let out = paperBg();
    const vib = prog(t, cueF(1, 0.3), 0.6), aO = 1 - prog(t, c1 - 0.4, 0.4);
    // うでどけい と、おおきく した すいしょう
    out += g(`<path d="M 250 400 L ${FX - 80} ${FY - H} M 250 400 L ${FX - 80} ${FY}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`, { o: prog(t, c0 + 0.5, 0.4) * aO });
    out += pop(wristwatch(t, 84), t, 0.2, 250, 400);
    out += g(ctext(250, 610, 'うでどけい', { size: 38, w: 900, fill: C.muted }), { o: prog(t, 0.5, 0.3) * aO });
    out += pop(fork(H, t * 40, 16 * vib), t, c0 + 0.6, FX, FY, { d: 0.5 });
    out += tag(FX - 52, FY - 70, 585, 596, 'すいしょう', prog(t, c0 + 1.0, 0.3), { size: 46, col: CK.quartzD });
    // ながさ 3ミリほど・フォークの かたち
    const dO = prog(t, cueF(0, 0.22), 0.3) * aO, DX = FX + 140;
    out += g(`<path d="M ${DX - 18} ${FY - H} h 36 M ${DX - 18} ${FY} h 36 M ${DX} ${FY - H} V ${FY}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`, { o: dO });
    out += lab(1210, 400, 'ながさ 3ミリほど', dO, { size: 52, col: C.accent });
    out += lab(1270, 540, 'ふたまたの フォークの かたち', prog(t, cueF(0, 0.6), 0.3) * aO, { size: 44 });
    // でんきを ながすと ふるえる
    const eO = prog(t, c1 - 0.2, 0.4);
    if (eO > 0) {
      const W1 = [[436, 660], [FX - 76, 660]], W2 = [[FX, FY], [FX, 792], [190, 792], [190, 660], [230, 660]];
      let e = wire(W1) + wire(W2) + g(battery(), { x: 330, y: 660 }) + ctext(330, 738, 'でんち', { size: 38, w: 900, fill: C.muted });
      const fl = prog(t, cueF(1, 0.1), 0.4);
      for (let i = 0; i < 4; i++) { const p = alongPts(W1, t * 0.9 + i / 4); e += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${CK.elec}" stroke="#fff" stroke-width="3" opacity="${fl}"/>`; }
      for (let i = 0; i < 8; i++) { const p = alongPts(W2, t * 0.26 + i / 8); e += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${CK.elec}" stroke="#fff" stroke-width="3" opacity="${fl}"/>`; }
      out += g(e, { o: eO });
      const bz = vib;
      if (bz > 0) {
        out += g(ctext(0, 0, 'ブルブル', { size: 60, w: 900, fill: CK.quartzD, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: 590 + Math.sin(t * 31) * 5, y: 300 + Math.cos(t * 27) * 4, o: bz, r: -8 });
        out += g(ctext(0, 0, 'ブルブル', { size: 60, w: 900, fill: CK.quartzD, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: 1050 + Math.sin(t * 29 + 1) * 5, y: 650 + Math.cos(t * 33) * 4, o: bz, r: 8 });
      }
      out += lab(1230, 470, 'でんきを ながすと ふるえる', win(t, cueF(1, 0.35), c2 - 0.3, 0.3), { size: 46, col: CK.quartzD });
    }
    // 1びょうかんに 32768かい
    let m = card(760, 280) + ctext(-150, -76, '1びょうかんに', { size: 50, w: 900 }) + g(ctext(-20, 28, '32768', { size: 150, w: 900, fill: CK.quartzD, ls: 0.02 }) + text(250, 44, 'かい', { size: 64, w: 900, anchor: 'start' }), { x: -50 });
    m += g(ctext(180, -76, '（3まん 2768）', { size: 38, w: 900, fill: C.muted }), { o: prog(t, cueF(2, 0.6), 0.3) });
    out += pop(m, t, cueF(2, 0.3), 1360, 290);
    out += kidShow('S', t, 1560, 846, { s: 0.5, start: cueE(2) - 0.4, n: 0, enter: 'slideR' });
    return out + topBadge();
  },
});

// 5. はんぶん、はんぶん…と 15かい わって「1びょうに 1かい」（みせば）
const HALF = [...Array(16)].map((_, i) => 32768 >> i);
SCENES.push({
  id: 'divide',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg();
    // A：32768かいの ふるえ → 1びょうに 1かい。どうやって？
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      let l = card(620, 430) + g(fork(250, t * 40, 10, { w: 100 }), { x: -170, y: 150 }) + ctext(110, -110, 'すいしょう', { size: 44, w: 900, fill: CK.quartzD }) + ctext(110, -20, '1びょうに', { size: 40, w: 900 }) + ctext(110, 60, '32768かい', { size: 56, w: 900, fill: CK.quartzD, ls: 0 });
      let r = card(620, 430) + g(clockFace(130, { sec: 6 * tickEase(t), min: 50, hr: 305, nums: false }), { x: -150, y: 10 }) + ctext(140, -110, 'びょうしん', { size: 44, w: 900, fill: CK.sec }) + ctext(140, -20, '1びょうに', { size: 40, w: 900 }) + ctext(140, 60, '1かい', { size: 56, w: 900, fill: CK.sec, ls: 0 });
      a += pop(l, t, 0.2, 440, 460) + pop(r, t, 0.5, 1480, 460);
      a += g(arrow2(800, 460, 1120, 460, C.ochre, 16), { o: prog(t, 0.8, 0.3) }) + pop(bigQ(150), t, cueF(0, 0.3), 960, 330);
      a += lab(960, 760, 'どうやって、ちょうど 1びょう？', prog(t, cueF(0, 0.3), 0.3), { size: 54, col: C.redUi });
      out += g(a, { o: aO });
    }
    // B：はんぶんを 15かい
    const bO = prog(t, c1 - 0.3, 0.4);
    if (bO > 0) {
      const nMid = 10, m0 = cueE(2) + 0.25, m1 = cueF(3, 0.42);
      const T = HALF.map((_, i) => i === 0 ? cueF(1, 0.2) : i === 1 ? cueF(2, 0.36) : i === 2 ? cueF(2, 0.74) : i < 13 ? lerp(m0, m1, (i - 3) / (nMid - 1)) : cueF(3, [0.56, 0.74, 0.9][i - 13]));
      const k = Math.max(0, T.filter(x => t >= x).length - 1);
      let b = g(icChip(0.8), { x: 150, y: 186 }) + text(220, 188, 'かいろ', { size: 40, w: 900, anchor: 'start', fill: C.muted });
      b += lab(880, 172, 'はんぶん、また はんぶん…', prog(t, cueF(1, 0.45), 0.3), { size: 50, col: C.accent });
      b += g(`<rect x="-210" y="-44" width="420" height="88" rx="44" fill="${C.ochreSoft}"/>` + text(-176, 2, 'はんぶんに', { size: 38, w: 900, anchor: 'start', fill: C.ochre }) + ctext(92, 2, String(k), { size: 64, w: 900, fill: C.ochre, ls: 0 }) + text(130, 4, 'かい', { size: 38, w: 900, anchor: 'start', fill: C.ochre }), { x: 1590, y: 172, o: prog(t, cueF(1, 0.5), 0.3) });
      HALF.forEach((v, i) => {
        const x = 960 + ((i % 8) - 3.5) * 224, y = 340 + Math.floor(i / 8) * 190, last = i === 15, s = String(v);
        const hot = i <= 2 ? win(t, T[i], T[i] + 1.0, 0.2) * (i === 0 ? prog(t, c2 - 0.1, 0.1) : 1) : last ? 1 : win(t, T[i], T[i] + 0.5, 0.15);
        const fill = last ? CK.sec : CK.quartzL, col = last ? '#fff' : CK.quartzD;
        b += pop(`<rect x="-98" y="-58" width="196" height="116" rx="22" fill="${fill}" filter="url(#shadow)"/>` + (hot > 0 && !last ? `<rect x="-98" y="-58" width="196" height="116" rx="22" fill="none" stroke="${C.ochre}" stroke-width="7" opacity="${f1(hot)}"/>` : '') + ctext(0, 3, s, { size: fit(s, 164, 60, 900), w: 900, fill: col, ls: 0 }), t, T[i], x, y);
        if (i > 0) {
          const ax = i === 8 ? 960 - 3.5 * 224 - 112 : x - 112, ao = prog(t, T[i] - 0.05, 0.2);
          b += g(`<path d="M -11 -14 L 12 0 L -11 14 Z" fill="${C.ochre}"/>`, { x: ax, y, o: ao });
        }
      });
      // はんぶんに する ようす：やまの かずが はんぶん、また はんぶん
      const wO = win(t, cueF(1, 0.5), T[13] - 0.2, 0.4);
      if (wO > 0) {
        const sq = (y, p, col) => { let d = `M 520 ${y}`; const sh = mod(t * 60, 160); for (let x = 520 - sh; x < 1500; x += p) { const xa = Math.max(520, x), xb = Math.max(520, Math.min(1500, x + p / 2)), xc = Math.min(1500, x + p); if (xc <= 520) continue; d += ` L ${f1(xa)} ${y} L ${f1(xa)} ${y - 38} L ${f1(xb)} ${y - 38} L ${f1(xb)} ${y} L ${f1(xc)} ${y}`; } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`; };
        let w = `<rect x="250" y="606" width="1420" height="222" rx="28" fill="#fff" filter="url(#shadow)"/>`;
        [['もとの ふるえ', 40, CK.quartzD, 0], ['はんぶん', 80, C.accent, 0.45], ['また はんぶん', 160, C.ochre, 0.7]].forEach(([nm, p, col, f], i) => {
          const y = 678 + i * 64, o = i ? prog(t, cueF(1, f), 0.3) : 1;
          w += g(text(496, y - 18, nm, { size: 34, w: 900, anchor: 'end', fill: col }) + sq(y, p, col), { o });
        });
        b += g(w, { o: wO });
      }
      // 1びょうに 1かいの あいず
      const sO = prog(t, T[15] + 0.3, 0.4);
      if (sO > 0) {
        const P0 = T[15] + 0.3, times = [...Array(40)].map((_, i) => P0 + 1.6 + i), nP = times.filter(P => t >= P).length, last = times[Math.max(0, nP - 1)];
        let s = pulseLine(300, 1620, 790, t, times, { speed: 420 }) + g(clockFace(70, { sec: 6 * (nP - 1 + back(clamp((t - last) / 0.16))) * (nP ? 1 : 0), min: 50, hr: 305, nums: false }), { x: 1700, y: 760 });
        s += text(300, 742, 'あいず', { size: 36, w: 900, anchor: 'start', fill: '#b98a00' });
        if (nP) s += kachi(1775, 646, t - last, 'カチッ', { size: 46 });
        out += g(b, { o: bO }); b = '';
        out += g(s, { o: sO });
        out += burst(1190, 650, '1びょうに 1かいの あいず！', t, cueF(4, 0.5), { col: CK.sec, size: 40 });
        out += pop(badge('15かい わると ちょうど 1', { fill: C.ochre, size: 42 }), t, cue(4) + 0.2, 420, 650);
      }
      if (b) out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 6. あいずの たびに じしゃくの モーターが はんかいてん → はぐるま → びょうしんが ひとめもり
SCENES.push({
  id: 'motor',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const times = [...Array(40)].map((_, i) => c0 + 1.4 + i), nP = times.filter(P => t >= P).length, last = nP ? times[nP - 1] : -9;
    const turn = nP ? nP - 1 + eio(clamp((t - last - 0.12) / 0.4)) : 0, ang = 180 * turn;
    const on = nP ? Math.max(0.12, 1 - prog(t, last + 0.55, 0.3)) : 0, topN = nP % 2 === 1;
    const mv = eio(prog(t, c1 - 0.5, 0.8)), MX = lerp(800, 330, mv), MY = lerp(470, 500, mv), MS = lerp(1.25, 0.8, mv);
    // あいずの せん
    const wx = MX - 356 * MS, wy = MY + 60 * MS;
    out += pulseLine(-20, wx, wy, t, times, { speed: 520 }) + wire([[-20, MY - 60 * MS], [wx, MY - 60 * MS]], CK.elec, 8);
    out += g(motor(ang, topN, on), { x: MX, y: MY, s: MS });
    const aO = 1 - prog(t, c1 - 0.6, 0.4);
    if (aO > 0) {
      out += lab(190, 300, 'あいず', aO * prog(t, c0 + 0.3, 0.3), { size: 46, col: '#b98a00' });
      out += tag(MX + 80, MY - 50, 1380, 300, 'じしゃく', aO * prog(t, cueF(0, 0.45), 0.3), { size: 50, col: CK.sec });
      out += lab(1380, 450, 'くるっと はんかいてん', aO * prog(t, cueF(0, 0.7), 0.3), { size: 50 });
      // まわる むきの やじるし
      const ar = aO * prog(t, cueF(0, 0.7), 0.3);
      out += g(`<path d="M 126 -40 A 132 132 0 0 1 40 126" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><path d="M 40 126 l 30 -4 l -14 -28 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`, { x: MX, y: MY, o: ar, s: MS });
      if (nP && t - last < 0.7) out += kachi(1380, 610, t - last - 0.1, 'くるっ', { size: 60, life: 0.6, col: C.blueUi });
    }
    // はぐるま と びょうしん
    const bO = prog(t, c1 - 0.1, 0.5);
    if (bO > 0) {
      const phi = ang * Math.PI / 180, R0 = [330, 500], G1 = [456, 500], G2 = [636, 500];
      const r1 = meshRot(phi, 6, 36), rp = r1 + 0.3, r2 = meshRot(rp, 10, 50);
      let b = g(gear(108, 36, r1, CK.metal), { x: G1[0], y: G1[1] }) + g(gear(150, 50, r2, CK.gS, { holes: 6 }), { x: G2[0], y: G2[1] });
      b += g(gear(30, 10, rp, CK.metalD, { th: 7, holes: 0 }), { x: G1[0], y: G1[1] }) + g(gear(18, 6, phi, '#4a535c', { th: 6, holes: 0 }), { x: R0[0], y: R0[1] });
      const sa = 6 * turn;
      b += `<line x1="${G2[0]}" y1="${G2[1]}" x2="${G2[0]}" y2="${G2[1] - 126}" stroke="${CK.sec}" stroke-width="9" stroke-linecap="round" transform="rotate(${f1(sa)} ${G2[0]} ${G2[1]})"/><circle cx="${G2[0]}" cy="${G2[1]}" r="14" fill="${CK.sec}"/>`;
      // とけい
      const CX = 1500, CY = 450, R = 230;
      b += g(clockFace(R, { sec: sa, min: 50, hr: 305, minCol: '#c9c4b8', hrCol: '#c9c4b8' }), { x: CX, y: CY });
      if (nP && t > c1) { const f = 1 - prog(t, last + 0.7, 0.4); const p = (a, rr) => f1(CX + Math.cos(a) * rr) + ' ' + f1(CY + Math.sin(a) * rr); const aA = (6 * (nP - 1) - 90) * Math.PI / 180, aB = (6 * nP - 90) * Math.PI / 180; b += `<path d="M ${p(aA, R * 0.99)} A ${R * 0.99} ${R * 0.99} 0 0 1 ${p(aB, R * 0.99)} L ${p(aB, R * 0.8)} A ${R * 0.8} ${R * 0.8} 0 0 0 ${p(aA, R * 0.8)} Z" fill="${CK.sec}" opacity="${f1(0.45 * f)}"/>`; }
      b += g(arrow2(830, 330, 1220, 330, C.ochre, 12), { o: prog(t, cueF(1, 0.5), 0.3) });
      b += lab(520, 250, 'はぐるまで ゆっくりに', prog(t, cueF(1, 0.25), 0.3), { size: 46, col: C.accent });
      b += tag(G2[0] - 40, G2[1] + 120, 470, 760, 'びょうしんの はぐるま', prog(t, cueF(1, 0.5), 0.3), { size: 40, col: '#c04a78' });
      b += lab(1500, 150, 'びょうしんが ひとめもり', prog(t, cueF(1, 0.7), 0.3), { size: 46, col: CK.sec });
      if (nP && t > c2 && t - last < 0.8) b += kachi(1500, 770, t - last - 0.3, 'カチッ！', { size: 64, life: 0.5 });
      out += g(b, { o: bO });
      out += kidShow('K', t, 1010, 846, { s: 0.7, start: cueE(2) - 0.5, n: 0, bubble: false });
      out += talkBubble('K', 990, 640, 1096, 736, 42);
    }
    return out + topBadge();
  },
});

// 7. はぐるまで ふんしんは 60ぶんの1、じしんは 12ぶんの1
SCENES.push({
  id: 'gears',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), Y = 440, R = 150;
    let out = paperBg();
    const sa = 60 * Math.max(0, t - c0), ma = sa / 60, ha = ma / 12;
    const dial = (deg, col, hcol, len, w) => gear(R, 50, deg * Math.PI / 180, col, { holes: 0, hub: false }) + `<circle r="${R * 0.84}" fill="${CK.face}" opacity="0.9"/>` +
      [...Array(12)].map((_, i) => `<line x1="0" y1="${-R * 0.78}" x2="0" y2="${-R * 0.68}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join('') +
      `<line x1="0" y1="0" x2="0" y2="${-len}" stroke="${hcol}" stroke-width="${w}" stroke-linecap="round" transform="rotate(${f1(deg)})"/><circle r="12" fill="${hcol}"/>`;
    const D = [[360, 'びょうしん', '60びょうで 1しゅう', CK.gS, CK.sec, sa, 112, 7], [960, 'ふんしん', '60ぷんで 1しゅう', CK.gM, C.ink, ma, 96, 11], [1560, 'じしん', '12じかんで 1しゅう', CK.gH, C.ink, ha, 70, 15]];
    D.forEach(([x, nm, per, col, hcol, deg, len, w], i) => {
      const st = c0 + 0.2 + i * 0.5;
      out += pop(dial(deg, col, hcol, len, w), t, st, x, Y);
      out += pop(badge(nm, { fill: mix(col, '#000000', 0.38), size: 44 }), t, st + 0.2, x, 208);
      out += g(ctext(x, 656, per, { size: 40, w: 900 }), { o: prog(t, cueF(0, 0.45) + i * 0.4, 0.3) });
    });
    out += lab(1620, 110, 'はやおくり ▶▶', prog(t, c0 + 0.5, 0.3), { size: 32, col: C.muted });
    // 60ぶんの1・12ぶんの1
    const o1 = prog(t, c1 + 0.2, 0.3), o2 = prog(t, c2 + 0.2, 0.3);
    out += g(arrow2(560, 400, 760, 400, C.ochre, 12) + ctext(660, 340, 'はやさは', { size: 34, w: 900, fill: C.muted }), { o: o1 }) + lab(660, 476, '60ぶんの1', prog(t, cueF(1, 0.5), 0.3), { size: 40, col: C.ochre });
    out += g(arrow2(1160, 400, 1360, 400, C.ochre, 12) + ctext(1260, 340, 'さらに', { size: 34, w: 900, fill: C.muted }), { o: o2 }) + lab(1260, 476, '12ぶんの1', prog(t, cueF(2, 0.55), 0.3), { size: 40, col: C.ochre });
    // みんな おなじ すいしょうの ふるえ
    const qO = prog(t, cueF(3, 0.3), 0.4);
    if (qO > 0) {
      let q = '';
      D.forEach(([x]) => { q += `<path d="M 960 742 Q ${(960 + x) / 2} 700 ${x} 690" fill="none" stroke="${CK.quartzD}" stroke-width="6" stroke-dasharray="4 13" stroke-linecap="round"/>`; });
      out += g(q, { o: qO });
      const s = 'みんな おなじ すいしょうの ふるえ', w = tw(s, 44, 900) + 150;
      out += pop(`<rect x="${-w / 2}" y="-42" width="${w}" height="84" rx="42" fill="#fff" stroke="${CK.quartzD}" stroke-width="5"/>` + g(fork(60, t * 40, 4, { w: 30 }), { x: -w / 2 + 50, y: 30 }) + ctext(36, 2, s, { size: 44, w: 900, fill: CK.quartzD }), t, cueF(3, 0.3), 960, 780);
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
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['すいしょうの ふるえ', CK.quartzD], ['はんぶんを 15かい', C.ochre], ['モーターと はぐるま', C.redUi]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'びょうしんは カチッ？ なめらか？', C.ink, c1],
        [okIcon(), '1しゅうで、ふんしんは どれだけ すすむ？', C.ink, c2],
        [okIcon(), 'じしんは 15ふん あけて みくらべる', C.ink, c3],
        [warnIcon(0.5), 'とけいを はずす・でんちの ふたは おとなに', C.red, c4],
        [warnIcon(0.5), 'でんちは ぜったいに くちに いれない', C.red, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 106); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = CK.wall) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const x = t - c1, fr = x - Math.floor(x);
        let q = g(clockFace(160, { sec: 6 * tickEase(x), min: 50, hr: 305 }), { x: 0, y: -56 }) + (x > 0 ? kachi(190, -210, fr, 'カチッ', { size: 40, life: 0.5 }) : '');
        p += g(clip('lk1', q) + cap('カチッ？ なめらか？'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const sa = 360 * eio(mod((t - c2) / 4.2, 1));
        let q = g(clockFace(160, { sec: sa, min: 60, hr: 305, minCol: C.ochre }), { x: 0, y: -56 });
        q += `<path d="M 0 -56 m 0 -120 a 120 120 0 1 1 -0.1 0" fill="none" stroke="${CK.sec}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round" opacity="0.6"/>`;
        q += g(`<circle r="40" fill="${C.ochre}"/>` + ctext(0, 3, '？', { size: 52, w: 900, fill: '#fff' }), { x: 196, y: -130, s: 1 + Math.sin(t * 5) * 0.06 });
        p += g(clip('lk2', q) + cap('ふんしんは どれだけ？', C.ochre), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const k = prog(t, cueF(3, 0.5), 0.3);
        let q = g(clockFace(94, { min: 0, hr: 90, hrCol: '#2f8a4a', nums: false }), { x: -140, y: -60 }) + ctext(-140, 98, 'いま', { size: 40, w: 900 });
        q += g(g(clockFace(94, { min: 90, hr: 97.5, hrCol: '#2f8a4a', nums: false }), { x: 140, y: -60 }) + ctext(140, 98, '15ふん あと', { size: 40, w: 900 }), { o: k });
        q += g(arrow2(-26, -60, 26, -60, C.ochre, 9), { o: k });
        p += g(clip('lk3', q, '#fffdf5') + cap('じしんを みくらべる', '#2f8a4a'), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        // とけいの うら（でんちの ふた）
        let q = `<circle cx="0" cy="-56" r="176" fill="${CK.rim}"/><circle cx="0" cy="-56" r="158" fill="#8a6a4c"/><rect x="-96" y="-30" width="192" height="100" rx="12" fill="#5b4433" stroke="#3f2f22" stroke-width="5"/><rect x="-22" y="52" width="44" height="14" rx="6" fill="#3f2f22"/><path d="M -16 -200 L 0 -222 L 16 -200" fill="none" stroke="#3f2f22" stroke-width="8" stroke-linecap="round"/>`;
        q += ctext(0, 20, 'でんちの ふた', { size: 28, w: 900, fill: '#f1e4d0' });
        q += g(warnIcon(1.5), { x: 170, y: -190, o: prog(t, c4 + 0.4, 0.25), s: lerp(1.4, 1, eo(prog(t, c4 + 0.4, 0.3))) });
        p += g(clip('lk4', q) + cap('おとなに まかせる', C.red), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        let q = g(battery(), { x: -20, y: -60, s: 1.5, r: -18 });
        q += g(batsu(74), { x: 150, y: -170, o: prog(t, c5 + 0.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c5 + 0.4, 0.3))) });
        p += g(clip('lk5', q, '#fffdf5') + cap('くちに いれない', C.red), { o: p5 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = '「とけいの はりは どうして いつも おなじ はやさで すすむの？」へ';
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
