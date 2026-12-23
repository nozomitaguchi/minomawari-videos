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
const TOPIC = 'ばね';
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
// ---------- ばね の道具 ----------
const SK = { front: '#4f8fd0', back: '#2f5f96', red: '#e8412c', redDk: '#a52a18', skin: '#ffd9b8', skinDk: '#e2a273', sleeve: '#6fb08a', org: '#f08a24', bg: '#eef4fb', floor: '#d9e4f0', iron: '#8e99a6', ironDk: '#5d6875' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
// 白いふちの矢印
const arrowW = (x1, y1, x2, y2, col, w = 14) => arrow2(x1, y1, x2, y2 + Math.sign(y2 - y1) * 4, '#fff', w + 8) + arrow2(x1, y1, x2, y2, col, w);
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="10" fill="${col}" stroke="#fff" stroke-width="3"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const qmark = (x, y, sz, r, o) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke"` }), { x, y, r, o });
// ---- ばね（げんてん＝つるした ときの いちばん したの まき）----
// L: ぜんたいの ながさ。u: 1＝のびたまま … 0＝ぜんぶ ちぢんだ（うえから u より うえの まきが かたまりに なる）。fall: ぶつかった あとに おちた ぶん
const SN = 22, SC0 = 9;
function coilYs(L, u = 1, fall = 0, N = SN, c0 = SC0) {
  const A = Math.max(0, L - c0 * (N - 1)), yAt = xi => -(c0 * xi * (N - 1) + A * xi * xi), ys = [];
  for (let i = 0; i < N; i++) { const xi = i / (N - 1); ys.push((xi <= u ? yAt(xi) : yAt(u) - (xi - u) * (N - 1) * c0) + fall); }
  return ys;
}
// おちはじめてからの じかん（0〜1）→ u。ばね ぜんたいの まんなかが ふつうに おちる ように きめる
const uOf = tau => { const x = clamp(1 - tau * tau); return 0.5 - Math.sin(Math.asin(1 - 2 * x) / 3); };
const frontY = (L, u, N = SN, c0 = SC0) => -(c0 * u * (N - 1) + Math.max(0, L - c0 * (N - 1)) * u * u);
const comY = (L, u, fall = 0, N = SN, c0 = SC0) => coilYs(L, u, fall, N, c0).reduce((a, b) => a + b, 0) / N;
function slinky(L, { u = 1, fall = 0, R = 90, N = SN, c0 = SC0, hl = true, sw = 7 } = {}) {
  const ys = coilYs(L, u, fall, N, c0), ry = R * 0.24; let b = '', f = '';
  for (let i = N - 1; i >= 0; i--) { const y = F1(ys[i]), red = hl && i === 0;
    b += `<path d="M ${-R} ${y} A ${R} ${F1(ry)} 0 0 1 ${R} ${y}" stroke="${red ? SK.redDk : SK.back}"/>`;
    f += `<path d="M ${-R} ${y} A ${R} ${F1(ry)} 0 0 0 ${R} ${y}" stroke="${red ? SK.red : SK.front}"/>`; }
  return `<g fill="none" stroke-width="${sw}" stroke-linecap="round">${b}${f}</g>`;
}
// て（げんてん＝つまんで いる ところ）。open: 0 にぎる → 1 ひらいて うえへ
const hand = (open = 0) => `<g transform="translate(0 ${F1(-open * 46)})"><rect x="-40" y="-330" width="80" height="250" fill="${SK.sleeve}"/><rect x="-46" y="-104" width="92" height="26" rx="10" fill="${mix(SK.sleeve, '#000', 0.2)}"/>` +
  `<rect x="${F1(-52 - open * 14)}" y="-84" width="${F1(104 + open * 28)}" height="${F1(92 - open * 18)}" rx="34" fill="${SK.skin}" stroke="${SK.skinDk}" stroke-width="7"/>` +
  [-22, 0, 22].map(x => `<line x1="${F1(x * (1 + open * 0.5))}" y1="${F1(-28 - open * 10)}" x2="${F1(x * (1 + open * 0.5))}" y2="${F1(2 - open * 22)}" stroke="${SK.skinDk}" stroke-width="6" stroke-linecap="round"/>`).join('') + '</g>';
const dashLine = (x1, x2, y, col = C.red, o = 1) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#fff" stroke-width="10" opacity="${o}"/><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="6" stroke-dasharray="18 12" opacity="${o}"/>`;
const bgRoom = (floorY = 810) => `<rect width="1920" height="1080" fill="${SK.bg}"/><rect y="${floorY}" width="1920" height="${1080 - floorY}" fill="${SK.floor}"/>`;
// ぶつかった あとの おちかた（ゆかで とまる）
const fallOf = (dt, max) => dt <= 0 ? 0 : Math.min(max, 70 * dt + 260 * dt * dt);
// ---- いちばん したの まきを おおきく みる まど（げんてん＝まどの まんなか。600×600）----
function zoomPanel(t, { up = 0, down = 0, eq = 0, upLab = '', downLab = '', eqLab = '', sub = '', think = 0 } = {}) {
  const X = -150, R = 115, ry = 30;
  let s = card(600, 600, { fill: '#fff' });
  const coil = (y, red, o = 1) => `<g opacity="${o}"><path d="M ${X - R} ${y} A ${R} ${ry} 0 0 1 ${X + R} ${y}" stroke="${red ? SK.redDk : SK.back}"/><path d="M ${X - R} ${y} A ${R} ${ry} 0 0 0 ${X + R} ${y}" stroke="${red ? SK.red : SK.front}"/></g>`;
  s += `<g fill="none" stroke-width="13" stroke-linecap="round">${coil(-150, false, 0.35)}${coil(-96, false, 0.7)}${coil(-46, false)}${coil(0, true)}</g>`;
  if (up > 0) s += g(arrowW(X - 44, -6, X - 44, -190, SK.org, 16), { o: up }) + g(ctext(0, -250, upLab, { size: fit(upLab, 540, 40, 900), w: 900, fill: SK.org }), { o: up });
  if (down > 0) s += g(arrowW(X + 44, 34, X + 44, 200, C.blue, 16), { o: down }) + g(ctext(0, 252, downLab, { size: fit(downLab, 540, 40, 900), w: 900, fill: C.blue }), { o: down });
  if (eq > 0) s += g(g(badge(eqLab, { fill: C.accent, size: 44, pad: 30 }), { x: 140, y: -20 }) + ctext(140, 70, sub, { size: fit(sub, 300, 40, 900), w: 900, fill: C.ink }), { o: eq });
  if (think > 0) s += qmark(140, -20 + Math.sin(t * 3) * 6, 130, 0, think);
  return s;
}

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c2 = cue(2), c3 = cue(3), X = 960, TAB = 790;
    let out = bgRoom(800) + topBadge();
    // のびちぢみ → つるす
    const lift = eo(prog(t, c2 + 0.2, 1.6));
    const bounce = 189 + 210 * (0.5 - 0.5 * Math.cos(Math.max(0, t - 0.6) * 3.4)) * prog(t, 0.6, 0.8);
    const L = lerp(bounce, 430, lift), yBot = lerp(TAB - 12, 620, lift);
    out += g(slinky(L, { R: 120 }), { x: X, y: yBot }) + g(hand(0), { x: X, y: yBot - L - 4 });
    out += pop(badge('スリンキー', { fill: C.accent, size: 56, pad: 44 }), t, mid(0, 0.55), 1420, 330, { end: c2 - 0.2 });
    out += kidShow('B', t, 250, 832, { s: 0.6, start: cue(1) - 1.2, n: 0, look: [6, -4], side: 'right', end: c3 - 0.3 });
    // たてに つるす
    const a1 = win(t, c2 + 1.6, c3 - 0.1, 0.3);
    if (a1 > 0) out += g(arrow2(1150, 210, 1150, 610, C.ochre, 9) + arrow2(1150, 610, 1150, 210, C.ochre, 9) + ctext(1350, 410, 'ながーく のびる', { size: 46, w: 900, fill: C.ochre }), { o: a1 });
    // どうなる？
    const q = prog(t, c3 + 0.1, 0.4);
    if (q > 0) {
      out += tag(X + 62, 190 - 50, 1420, 150, 'てを はなすと…', prog(t, c3 + 0.3, 0.3), { col: C.accent });
      const rk = prog(t, mid(3, 0.45), 0.4);
      out += g(`<ellipse rx="162" ry="62" fill="none" stroke="#fff" stroke-width="16"/><ellipse rx="162" ry="62" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: X, y: 620, o: rk, s: Math.max(back(rk), 0.001) });
      out += tag(X + 162, 620, 1500, 540, 'いちばん したの はし', prog(t, mid(3, 0.5), 0.3), { col: C.red });
      out += qmark(640, 600 + Math.sin(t * 3) * 6, 150, -8, prog(t, mid(3, 0.7), 0.3));
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.accent}">ばね</tspan>を おとすと、</text>`, { x: 960, y: 330, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.red}">したの はし</tspan>は どうなる？</text>`, { x: 960, y: 510, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(slinky(200, { R: 70, N: 16, sw: 6 }), t, t0 + 1.8, 960, 850, { s: 1 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'てを はなすと、したの はしは？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'すこしの あいだ、くうちゅうで とまって いる'], ['②', 'うえも したも、いっしょに おちる'], ['③', 'したの はしが、うえへ もどって くる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(`<circle r="130" fill="${SK.bg}"/>` + g(slinky(190, { R: 46, N: 14, sw: 5 }), { y: 96 }), t, cue(0) + 0.6, 1680, 290);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ゆっくり さいせいで みる
SCENES.push({
  id: 'slow',
  draw(t) {
    const X = 760, YB = 620, L = 430, FL = 810;
    const r0 = cue(0) + 1.3, hT = mid(3, 0.55), tau = clamp((t - r0) / (hT - r0)), u = uOf(tau);
    const fall = fallOf(t - hT, FL - 8 - YB);
    let out = bgRoom(FL) + topBadge();
    out += pop(`<rect x="-250" y="-44" width="500" height="88" rx="44" fill="${C.ink}"/><path d="M -205 -20 L -175 0 L -205 20 Z M -172 -20 L -142 0 L -172 20 Z" fill="${C.yellow}"/>` + ctext(30, 2, 'ゆっくり さいせい', { size: 44, w: 900, fill: '#fff' }), t, 0.3, 1330, 120);
    out += dashLine(520, 1040, YB, C.red, prog(t, 0.6, 0.4));
    out += g(ctext(360, YB, 'はじめの たかさ', { size: 38, w: 900, fill: C.red }), { o: prog(t, 0.8, 0.4) });
    out += g(hand(eo(prog(t, r0, 0.4))), { x: X, y: YB - L - 4 });
    out += g(slinky(L, { u, fall, R: 120 }), { x: X, y: YB });
    const fy = YB + frontY(L, u) + fall;
    out += tag(X + 126, Math.min(fy - 20, YB - 40), 1330, 290, 'うえの まきは おちる', win(t, r0 + 0.6, cue(1) - 0.2, 0.3), { col: C.blueUi });
    if (t > r0 && t < cue(1)) out += g(arrow2(X - 190, fy - 90, X - 190, fy - 10, C.blueUi, 12), { o: win(t, r0 + 0.3, cue(1) - 0.1, 0.3) });
    const s1 = win(t, cue(1) + 0.4, hT - 0.2, 0.3);
    out += tag(X + 126, YB, 1330, 420, 'したの まきは そのまま', s1, { col: C.red });
    const hit = win(t, hT - 0.05, hT + 0.9, 0.2);
    if (hit > 0) { const k = prog(t, hT, 0.5);
      for (let i = 0; i < 8; i++) { const a = Math.PI * (0.1 + i / 7 * 0.8) + Math.PI, r1 = 150 + k * 30, r2 = 190 + k * 60;
        out += `<line x1="${F1(X + Math.cos(a) * r1)}" y1="${F1(YB - 40 + Math.sin(a) * r1 * 0.6)}" x2="${F1(X + Math.cos(a) * r2)}" y2="${F1(YB - 40 + Math.sin(a) * r2 * 0.6)}" stroke="${C.yellow}" stroke-width="9" stroke-linecap="round" opacity="${hit}"/>`; }
      out += g(ctext(0, 0, 'こつん', { size: 54, w: 900, fill: C.ochre }), { x: X - 290, y: YB - 130, o: hit, r: -8 }); }
    out += pop(badge('やっと したも おちる', { fill: C.redUi, size: 46, pad: 38 }), t, hT + 0.5, 1330, 400);
    out += kidShow('K', t, 1760, 850, { s: 0.62, start: cue(2) - 1.2, n: 0, side: 'left' });
    return out;
  },
});

// 4. はなす まえ：したの まきは つりあって いる
SCENES.push({
  id: 'balance',
  draw(t) {
    const X = 1290, YB = 660, L = 450, PX = 600, PY = 470;
    let out = bgRoom(820) + topBadge();
    out += pop(badge('てを はなす まえ', { fill: C.accent, size: 48, pad: 40 }), t, mid(0, 0.55), 900, 100);
    out += g(slinky(L, { R: 110 }), { x: X, y: YB }) + g(hand(0), { x: X, y: YB - L - 4 });
    const z = eo(prog(t, cue(1) - 0.7, 0.7));
    if (z > 0) {
      out += g(`<path d="M ${X - 130} ${YB - 14} L ${PX + 300} ${PY - 300} L ${PX + 300} ${PY + 300} L ${X - 130} ${YB + 34} Z" fill="${C.ochre}" opacity="0.2"/><rect x="${X - 130}" y="${YB - 36}" width="260" height="76" rx="12" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { o: z });
      out += g(zoomPanel(t, { down: prog(t, cue(1) + 0.5, 0.4), up: prog(t, cue(2) + 0.5, 0.4), eq: prog(t, mid(3, 0.3), 0.4), downLab: 'ちきゅうが したへ ひっぱる', upLab: 'うえの まきが ひきあげる', eqLab: 'つりあう', sub: 'だから とまる' }), { x: PX, y: PY, o: z, s: lerp(0.6, 1, z) });
    }
    const h = prog(t, cue(4) + 0.3, 0.3);
    if (h > 0) {
      const pulse = 1 + Math.sin(t * 5) * 0.05;
      out += g(`<circle r="92" fill="none" stroke="#fff" stroke-width="16"/><circle r="92" fill="none" stroke="${C.accent}" stroke-width="9"/>`, { x: X, y: YB - L - 44, o: h, s: pulse });
      out += tag(X + 92, YB - L - 44, 1640, 130, 'さわるのは ここ', h, { col: C.accent, size: 40 });
      const b = prog(t, mid(4, 0.4), 0.4);
      out += g(arrow2(1470, 240, 1470, 650, C.ochre, 9) + arrow2(1470, 650, 1470, 240, C.ochre, 9) + ctext(1620, 445, 'とおく', { size: 50, w: 900, fill: C.ochre }) + ctext(1640, 510, 'はなれて いる', { size: 36, w: 900, fill: C.ochre }), { o: b });
    }
    return out;
  },
});

// 5. うえから じゅんに ちぢむ。しらせが とどくまで したは うごかない
SCENES.push({
  id: 'front',
  draw(t) {
    const X = 800, YB = 640, L = 440, PX = 1480, PY = 460, D = sceneDur(NOW.i);
    const r0 = cue(0) + 0.9, tau = 0.6 * prog(t, r0, D - r0 - 0.4), u = uOf(tau), fy = YB + frontY(L, u);
    let out = bgRoom(820) + topBadge();
    out += dashLine(620, 980, YB, C.red, 0.9);
    out += g(hand(eo(prog(t, r0, 0.4))), { x: X, y: YB - L - 4 });
    out += g(slinky(L, { u, R: 110 }), { x: X, y: YB });
    // ひっぱる ちから（さかいめより したに だけ のこる）
    const fo = prog(t, cue(1) - 0.3, 0.4);
    if (fo > 0) {
      const ax = X + 165; let a = '';
      for (let y = YB - 10; y > YB - L + 40; y -= 74) { const alive = y - 60 > fy + 6; a += g(arrow2(ax, y, ax, y - 58, alive ? SK.org : '#b9c2cc', 11), { o: alive ? 1 : 0.45 }); }
      out += g(a, { o: fo });
      out += g(ctext(ax + 10, YB + 50, 'ひっぱる ちから', { size: 34, w: 900, fill: SK.org }), { o: fo });
      out += tag(ax + 16, Math.max(YB - L + 60, fy - 70), 1260, 150, 'うえから じゅんに なくなる', win(t, cue(1) + 0.8, cue(2) - 0.2, 0.3), { col: C.muted, size: 40 });
    }
    // しらせ
    const no = win(t, cue(2) + 0.2, cue(3) - 0.1, 0.3);
    if (no > 0) {
      const lab = 'てが はなれたよ！', w = tw(lab, 38, 900) + 60, bx = X - 150 - w / 2;
      out += g(`<path d="M ${bx + w / 2 - 6} ${fy - 18} L ${X - 116} ${fy} L ${bx + w / 2 - 6} ${fy + 18} Z" fill="${C.yellow}"/><rect x="${bx - w / 2}" y="${fy - 38}" width="${w}" height="76" rx="38" fill="${C.yellow}"/>` + ctext(bx, fy + 2, lab, { size: 38, w: 900, fill: C.ink }), { o: no });
      out += g(ctext(bx, fy - 68, 'しらせ', { size: 34, w: 900, fill: C.ochre }), { o: no });
      out += g(arrow2(bx, fy + 50, bx, fy + 120, C.ochre, 9), { o: no });
    }
    const z = eo(prog(t, cue(2) + 0.6, 0.6));
    if (z > 0) {
      const k3 = prog(t, cue(3) + 0.4, 0.4);
      out += g(`<path d="M ${X + 130} ${YB - 14} L ${PX - 300} ${PY - 300} L ${PX - 300} ${PY + 300} L ${X + 130} ${YB + 34} Z" fill="${C.ochre}" opacity="0.2"/>`, { o: z });
      out += g(zoomPanel(t, { think: (1 - k3) * prog(t, cue(2) + 1.2, 0.3), up: k3, down: k3, eq: prog(t, mid(3, 0.55), 0.4), upLab: 'ひきあげる ちからは もとのまま', downLab: 'ちきゅうが したへ ひっぱる', eqLab: 'つりあう', sub: 'だから うごかない' }), { x: PX, y: PY, o: z, s: lerp(0.6, 1, z) });
      out += g(ctext(PX, PY - 250, 'しらせが まだ とどかない', { size: 40, w: 900, fill: C.ochre }), { o: z * (1 - k3) * prog(t, cue(2) + 1.2, 0.3) });
    }
    out += kidShow('S', t, 150, 850, { s: 0.55, start: cue(4) - 1.2, n: 0, side: 'right', size: 40 });
    return out;
  },
});

// 6. とまって みえるのは やく 0.3びょう。まんなかは おちて いる
SCENES.push({
  id: 'time',
  draw(t) {
    let out = bgRoom(820) + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('シドニーだいがくの 2人', { fill: C.accent, size: 44, pad: 38 }), t, cue(0) + 0.3, 1000, 110);
      // カメラ
      a += pop(`<rect x="-90" y="-60" width="180" height="120" rx="20" fill="${C.ink}"/><rect x="-60" y="-84" width="60" height="30" rx="8" fill="${C.ink}"/><circle r="42" fill="#3b5d78" stroke="#fff" stroke-width="8"/><circle cx="-12" cy="-12" r="10" fill="#fff" opacity="0.7"/><circle cx="66" cy="-36" r="8" fill="${C.red}"/>`, t, cue(0) + 0.8, 190, 420);
      a += pop(ctext(0, 0, '1びょうに', { size: 40, w: 900, fill: C.ink }) + ctext(0, 62, '300コマ', { size: 62, w: 900, fill: C.red }), t, mid(0, 0.4), 190, 560);
      // コマ
      const FW = 220, FH = 380, n = 6, x0 = 480, YT = 250, Lm = 250;
      for (let i = 0; i < n; i++) {
        const tau = i / (n - 1) * 1.12, u = uOf(Math.min(1, tau)), fall = tau > 1 ? 34 : 0, x = x0 + i * (FW + 16);
        a += pop(`<rect x="${-FW / 2}" y="0" width="${FW}" height="${FH}" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` + g(slinky(Lm, { u, fall, R: 56, N: 14, c0: 7, sw: 5 }), { y: 30 + Lm }), t, mid(0, 0.5) + i * 0.3, x, YT);
      }
      const lo = prog(t, cue(1) - 0.2, 0.4);
      a += dashLine(x0 - FW / 2 - 10, x0 + (n - 1) * (FW + 16) + FW / 2 + 10, YT + 30 + Lm, C.red, lo);
      const bo = prog(t, cue(1) + 0.5, 0.4), xa = x0 - FW / 2, xb = x0 + (n - 2) * (FW + 16) + FW / 2;
      a += g(`<path d="M ${xa} ${YT + FH + 20} v 22 H ${xb} v -22" fill="none" stroke="${C.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: bo });
      a += pop(ctext(0, 0, 'したの はしが とまるのは', { size: 40, w: 900, fill: C.ink }), t, cue(1) + 0.6, (xa + xb) / 2 - 240, YT + FH + 100);
      a += pop(ctext(0, 0, 'やく 0.3びょう', { size: 76, w: 900, fill: C.red }), t, mid(1, 0.55), (xa + xb) / 2 + 330, YT + FH + 96);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      const X = 700, YB = 600, L = 420, BX = 1180, FL = 820;
      const r0 = cue(2) + 1.2, dd = Math.max(3.2, (cueE(2) - cue(2)) * 0.62), tau = clamp((t - r0) / dd), u = uOf(tau), fall = fallOf((t - r0 - dd) * 0.8, FL - 8 - YB);
      const cy0 = YB + comY(L, 1), cy = YB + comY(L, u, fall);
      let b = pop(badge('まんなかは ずっと おちて いる', { fill: C.accent, size: 46, pad: 40 }), t, cue(2) + 0.2, 1280, 110);
      b += dashLine(500, 900, YB, C.red, 0.9);
      b += g(hand(eo(prog(t, r0, 0.4))), { x: X, y: YB - L - 4 }) + g(slinky(L, { u, fall, R: 110 }), { x: X, y: YB });
      b += `<line x1="${X}" y1="${F1(cy)}" x2="${BX}" y2="${F1(cy)}" stroke="${C.green}" stroke-width="6" stroke-dasharray="6 12" stroke-linecap="round"/>`;
      b += `<circle cx="${X}" cy="${F1(cy)}" r="20" fill="${C.green}" stroke="#fff" stroke-width="6"/>`;
      b += `<circle cx="${BX}" cy="${F1(cy)}" r="46" fill="${C.yellow}" stroke="${C.ochre}" stroke-width="7"/><circle cx="${BX - 14}" cy="${F1(cy - 14)}" r="12" fill="#fff" opacity="0.7"/>`;
      b += g(ctext(BX, cy0 - 90, 'ふつうの もの', { size: 40, w: 900, fill: C.ochre }), { o: 1 - prog(t, r0 + 0.2, 0.4) });
      b += tag(X - 20, cy, 330, 330, 'まんなか', 1, { col: C.green });
      b += pop(ctext(0, 0, 'おなじ ように', { size: 50, w: 900, fill: C.green }) + ctext(0, 70, 'おちる', { size: 50, w: 900, fill: C.green }), t, r0 + 0.6, 1560, 400);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. てつの ぼうでも おなじ。でも いっしゅん
SCENES.push({
  id: 'bar',
  draw(t) {
    const BX = 600, SX = 1600, YT = 200, BL = 400, FL = 820;
    let out = bgRoom(FL) + topBadge();
    out += `<line x1="960" y1="150" x2="960" y2="790" stroke="#fff" stroke-width="8" stroke-dasharray="4 22" stroke-linecap="round"/>`;
    out += pop(badge('てつの ぼう', { fill: SK.ironDk, size: 48, pad: 40 }), t, cue(0) + 0.3, BX - 310, 240);
    // ぼう：1かいめ（cue0）と 2かいめ（cue1）
    const d1 = mid(0, 0.5), d2 = mid(1, 0.62), second = t >= cue(1) - 0.5;
    const rel = second ? d2 : d1, fall = fallOf((t - rel) * 2.2, FL - 6 - (YT + BL));
    const inO = second ? prog(t, cue(1) - 0.3, 0.3) : 1 - prog(t, cue(1) - 0.9, 0.3);
    let b = `<rect x="-26" y="${F1(fall)}" width="52" height="${BL}" rx="10" fill="${SK.iron}" stroke="${SK.ironDk}" stroke-width="7"/><rect x="-12" y="${F1(fall + 14)}" width="10" height="${BL - 28}" rx="5" fill="#fff" opacity="0.4"/>`;
    b += g(hand(eo(prog(t, rel, 0.3))), { y: 0 });
    out += g(b, { x: BX, y: YT, o: inO });
    out += pop(ctext(0, 0, 'おなじ ことが', { size: 44, w: 900, fill: C.ink }) + ctext(0, 60, 'おきて いる', { size: 44, w: 900, fill: C.ink }), t, mid(0, 0.6), BX - 310, 420, { end: cue(1) - 0.4 });
    // しらせが はやい
    if (second) {
      const z0 = cue(1) + 0.8, per = 0.9, n = Math.floor((t - z0) / per), ph = (t - z0) / per - n;
      if (t > z0 && t < d2 && n < 4 && ph < 0.35) { const y = YT + ph / 0.35 * BL;
        out += `<path d="M ${BX - 70} ${F1(y - 26)} L ${BX - 44} ${F1(y)} L ${BX - 70} ${F1(y + 26)} M ${BX + 70} ${F1(y - 26)} L ${BX + 44} ${F1(y)} L ${BX + 70} ${F1(y + 26)}" fill="none" stroke="${C.yellow}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><rect x="${BX - 26}" y="${F1(y - 8)}" width="52" height="16" fill="${C.yellow}"/>`; }
      out += pop(ctext(0, 0, 'しらせが', { size: 44, w: 900, fill: C.ochre }) + ctext(0, 64, 'すごく はやい', { size: 52, w: 900, fill: C.ochre }), t, cue(1) + 0.9, BX - 310, 400);
      out += pop(badge('おくれは いっしゅん', { fill: C.redUi, size: 42, pad: 34 }), t, mid(1, 0.66), BX - 310, 600);
    }
    // スリンキー
    const so = lerp(0.35, 1, prog(t, cue(2) - 0.4, 0.4)), L = 420, YB = YT + L;
    const r0 = cue(2) + 1.0, dd = Math.max(3.4, (cueE(2) - cue(2)) * 0.6), tau = clamp((t - r0) / dd), u = uOf(tau), sf = fallOf((t - r0 - dd) * 0.9, FL - 8 - YB);
    let s = pop(badge('スリンキー', { fill: C.blueUi, size: 48, pad: 40 }), t, 0.4, SX - 360, 240);
    s += dashLine(SX - 180, SX + 180, YB, C.red, 0.9) + g(hand(eo(prog(t, r0, 0.4))), { x: SX, y: YT - 4 }) + g(slinky(L, { u, fall: sf, R: 110 }), { x: SX, y: YB });
    s += pop(ctext(0, 0, 'やわらかい ばね', { size: 44, w: 900, fill: C.blueUi }), t, cue(2) + 0.5, SX - 360, 380);
    s += pop(ctext(0, 0, 'つたわるのが', { size: 40, w: 900, fill: C.ink }) + ctext(0, 58, 'おそい', { size: 52, w: 900, fill: C.ink }), t, mid(2, 0.35), SX - 360, 480);
    s += pop(badge('めで みえる', { fill: C.accent, size: 46, pad: 38 }), t, mid(2, 0.7), SX - 360, 660);
    out += g(s, { o: so });
    return out;
  },
});

// 8. せいかいと、みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const mini = (u, fall = 0, o = {}) => slinky(250, { u, fall, R: 60, N: 14, c0: 7, sw: 5, ...o });
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -590, L1 = 'すこしの あいだ、くうちゅうで とまって いる', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      let row = `<rect x="380" y="420" width="1160" height="400" rx="34" fill="${SK.bg}"/>`;
      const YB = 740;
      [[620, 1, 'つるす'], [960, uOf(0.55), 'うえが ちぢむ'], [1300, uOf(0.93), 'したは まだ']].forEach(([x, u, lab], i) => {
        row += pop(mini(u), t, 2.0 + i * 0.5, x, YB) + g(ctext(x, YB + 44, lab, { size: 34, w: 900, fill: i === 2 ? C.red : C.ink }), { o: prog(t, 2.2 + i * 0.5, 0.3) });
        if (i < 2) row += g(arrow2(x + 120, 600, x + 220, 600, C.ochre, 9), { o: prog(t, 2.3 + i * 0.5, 0.3) });
      });
      row += dashLine(440, 1480, YB, C.red, prog(t, 3.2, 0.4));
      a += g(row, { o: prog(t, 1.8, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'スマホの スローさつえいで、おちる ところを とる', cue(1)],
        [dot(C.accent), 'うえと した、どっちが さきに うごく？ よそうする', cue(2)],
        [dot(C.ochre), 'さいしょの したの はしに、よこの せんを あわせる', cue(3)],
        [dot(C.redUi), 'てを はなすのは おとな。したに ものが ない ばしょで', cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 330 + i * 110); });
      const PX = 1570, PY = 500, W = 560, H = 560, cd = (fill = SK.bg) => card(W, H, { fill });
      const lab = (x, y, s, col = C.ink, size = 36) => ctext(x, y, s, { size, w: 900, fill: col });
      const loopU = (st, per = 3.2) => { const ph = ((t - st) % per) / per; return ph < 0.15 ? [1, 0] : ph < 0.75 ? [uOf((ph - 0.15) / 0.6), 0] : [0, Math.min(60, (ph - 0.75) * 400)]; };
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) { const [u, f] = loopU(cue(1));
        b += g(cd() + `<rect x="-125" y="-235" width="250" height="440" rx="30" fill="${C.ink}"/><rect x="-108" y="-205" width="216" height="372" rx="12" fill="#fff"/>` + g(mini(u, f, { R: 48 }), { x: 0, y: 100 }) + g(badge('スロー', { fill: C.red, size: 30, pad: 20 }), { x: -40, y: -170 }) + `<circle cx="0" cy="186" r="12" fill="#fff" opacity="0.8"/>` + lab(0, 245, 'ゆっくり とれる', C.accent, 38), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + g(mini(1), { x: -60, y: 150 }) + qmark(110, -100 + Math.sin(t * 3) * 6, 100, 0, 1) + qmark(110, 150 + Math.sin(t * 3 + 1) * 6, 100, 0, 1) + lab(110, -180, 'うえ', C.blueUi, 40) + lab(110, 70, 'した', C.red, 40) + lab(0, -235, 'どっちが さき？', C.ochre, 44), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const [u, f] = loopU(cue(3));
        b += g(cd() + g(mini(u, f), { x: 0, y: 130 }) + dashLine(-230, 230, 130, C.red, 1) + lab(172, 80, 'よこの せん', C.red, 34) + lab(0, -235, 'せんと くらべる', C.accent, 44), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(cd('#fdf3e3') + `<clipPath id="lk4"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#lk4)"><rect x="${-W / 2}" y="200" width="${W}" height="80" fill="${C.ochreSoft}"/>` + g(hand(0), { x: -90, y: -124 }) + `</g>` + g(mini(1), { x: -90, y: 130 }) +
        g(badge('おとな', { fill: C.redUi, size: 40, pad: 30 }), { x: 110, y: -170 }) + g(arrow2(40, -170, -30, -170, C.redUi, 8), {}) +
        `<rect x="-200" y="150" width="400" height="46" rx="12" fill="none" stroke="${C.accent}" stroke-width="6" stroke-dasharray="12 10"/>` + lab(120, 50, 'したに', C.accent, 36) + lab(120, 96, 'ものが ない', C.accent, 36), { x: PX, y: PY, o: p4 });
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
    const pg = 'くわしくは サイトの「ばねを おとすと したの はしは どう なるの？」へ ／ 出典は 概要欄に';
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
