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
const TOPIC = 'カモ';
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
// カモの赤ちゃんは、一列で泳ぐとどんないいことがあるの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const DK = { water: '#a9d8e8', waterDk: '#7fc0d8', deep: '#8fcbe6', mom: '#9b7653', momDk: '#77583b', head: '#8b6846', baby: '#f6d860', babyDk: '#a9803f', beak: '#e8973a', bbeak: '#c9772e', grass: '#7cc06a', decoy: '#cdbb9d', decoyDk: '#a8977a' };

// ---------- カモ（上から見た絵。頭は右＝+x） ----------
function duckTop({ baby = false, wig = 0 } = {}) {
  let o;
  if (baby) {
    o = `<ellipse cx="0" cy="0" rx="54" ry="38" fill="${DK.baby}"/><ellipse cx="-10" cy="0" rx="34" ry="19" fill="${DK.babyDk}" opacity="0.75"/>` +
      `<ellipse cx="88" cy="0" rx="13" ry="9" fill="${DK.bbeak}"/><circle cx="56" cy="0" r="28" fill="${DK.baby}"/><ellipse cx="50" cy="0" rx="16" ry="11" fill="${DK.babyDk}" opacity="0.8"/>` +
      `<circle cx="68" cy="-15" r="4.5" fill="${C.ink}"/><circle cx="68" cy="15" r="4.5" fill="${C.ink}"/>`;
  } else {
    o = `<path d="M -98 -24 L -152 0 L -98 24 Z" fill="${DK.momDk}"/><ellipse cx="0" cy="0" rx="112" ry="62" fill="${DK.mom}"/>` +
      `<path d="M -66 -30 Q 6 -54 72 -24 M -66 30 Q 6 54 72 24 M -70 0 L 20 0" fill="none" stroke="${DK.momDk}" stroke-width="7" stroke-linecap="round" opacity="0.8"/>` +
      `<ellipse cx="180" cy="0" rx="27" ry="16" fill="${DK.beak}"/><circle cx="130" cy="0" r="42" fill="${DK.head}"/><path d="M 100 0 L 160 0" stroke="${DK.momDk}" stroke-width="10" stroke-linecap="round" opacity="0.6"/>` +
      `<circle cx="144" cy="-24" r="6" fill="${C.ink}"/><circle cx="144" cy="24" r="6" fill="${C.ink}"/>`;
  }
  return `<g transform="rotate(${F1(wig)})">${o}</g>`;
}
// ---------- カモ（横から見た絵。頭は右。y=0 が水面） ----------
// sw: 足のふり（-1〜1）、amp: 足の動きの大きさ
function duckSide({ baby = false, decoy = false, sw = 0, amp = 1 } = {}) {
  const a = F1(sw * 34 * amp);
  if (baby) {
    const leg = `<g transform="translate(-4 6) rotate(${a})"><line x1="0" y1="0" x2="0" y2="30" stroke="${DK.beak}" stroke-width="6" stroke-linecap="round"/><path d="M -2 28 L -22 40 L 6 40 Z" fill="${DK.beak}"/></g>`;
    return leg + `<path d="M -44 -24 L -70 -44 L -50 -8 Z" fill="${DK.babyDk}"/><ellipse cx="0" cy="-16" rx="54" ry="30" fill="${DK.baby}"/><path d="M -40 -30 Q 0 -52 30 -32 Q 0 -12 -40 -30 Z" fill="${DK.babyDk}" opacity="0.75"/>` +
      `<path d="M 66 -64 L 94 -55 L 66 -48 Z" fill="${DK.bbeak}"/><circle cx="44" cy="-58" r="27" fill="${DK.baby}"/><path d="M 22 -74 Q 44 -92 64 -76 Q 44 -78 22 -74 Z" fill="${DK.babyDk}"/><circle cx="53" cy="-62" r="4.8" fill="${C.ink}"/>`;
  }
  const body = decoy ? DK.decoy : DK.mom, dk = decoy ? DK.decoyDk : DK.momDk, hd = decoy ? DK.decoy : DK.head;
  let o = decoy ? `<line x1="0" y1="-80" x2="0" y2="-300" stroke="#8b8f94" stroke-width="10" stroke-linecap="round"/>`
    : `<g transform="translate(-10 12) rotate(${a})"><line x1="0" y1="0" x2="0" y2="48" stroke="${DK.beak}" stroke-width="9" stroke-linecap="round"/><path d="M -4 44 L -34 64 L 8 62 Z" fill="${DK.beak}"/></g>`;
  o += `<path d="M -108 -50 L -170 -94 L -120 -18 Z" fill="${dk}"/><path d="M 62 -46 Q 92 -110 96 -140 L 146 -116 Q 124 -66 116 -22 Z" fill="${body}"/><ellipse cx="0" cy="-30" rx="126" ry="56" fill="${body}"/>` +
    `<path d="M -74 -48 Q 0 -92 74 -44 Q 10 -8 -74 -48 Z" fill="${dk}" opacity="0.8"/>` +
    `<path d="M 148 -148 L 206 -134 Q 210 -124 198 -121 L 150 -122 Z" fill="${decoy ? dk : DK.beak}"/><circle cx="118" cy="-140" r="38" fill="${hd}"/>` +
    (decoy ? `<circle cx="130" cy="-148" r="6" fill="${dk}"/>` : `<circle cx="130" cy="-148" r="6.5" fill="${C.ink}"/><circle cx="132" cy="-150" r="2.2" fill="#fff"/>`);
  return o;
}
// ---------- 水（上から）。水のすじと葉っぱが左へ流れる＝カモが右へ進んでいる ----------
function pondTop(t, sp = 90) {
  let o = `<rect width="1920" height="1080" fill="${DK.water}"/>`;
  for (let i = 0; i < 30; i++) {
    const x = 2060 - ((rnd(i, 1) * 2300 + t * sp) % 2300), y = 40 + rnd(i, 2) * 1000, l = 40 + rnd(i, 3) * 70;
    o += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(x + l)}" y2="${F1(y)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.32"/>`;
  }
  [[0.1, 130, 62], [0.55, 175, 46], [0.3, 950, 66], [0.8, 1000, 50]].forEach(([p, y, r], i) => {
    const x = 2200 - ((p * 2700 + t * sp) % 2700);
    o += `<g transform="translate(${F1(x)} ${y}) rotate(${i * 70})"><path d="M 0 0 L ${r} -14 A ${r} ${r} 0 1 0 ${r} 14 Z" fill="${DK.grass}"/><path d="M 0 0 L ${-r * 0.8} 0 M 0 0 L 0 ${r * 0.8} M 0 0 L 0 ${-r * 0.8}" stroke="#5aa552" stroke-width="4"/></g>`;
  });
  return o;
}
// 後ろに広がる波（上から）。(x, y) はカモのおしり側
function wakeTop(x, y, len, t, { w = 1, o = 1, hi = 0 } = {}) {
  const tan = 0.36, col = hi > 0 ? mix('#ffffff', C.yellow, hi) : '#fff';
  let out = `<path d="M ${x} ${y} L ${x - len} ${F1(y - len * tan)} M ${x} ${y} L ${x - len} ${F1(y + len * tan)}" stroke="${col}" stroke-width="${6 * w + 4 * hi}" stroke-linecap="round" opacity="${0.6 * o}" fill="none"/>`;
  const sp = 120 * w, n = Math.floor(len / sp), ph = (t * 0.75) % 1;
  for (let i = 0; i <= n; i++) {
    const d = (i + ph) * sp; if (d < 30 || d > len) continue;
    const hw = d * tan * 0.92, fo = (1 - d / len) * 0.8 * o * clamp((d - 30) / 60);
    out += `<path d="M ${F1(x - d)} ${F1(y - hw)} Q ${F1(x - d - hw * 0.5)} ${y} ${F1(x - d)} ${F1(y + hw)}" fill="none" stroke="${col}" stroke-width="${5 * w + 3 * hi}" stroke-linecap="round" opacity="${F1(fo * 100) / 100}"/>`;
  }
  return out;
}
// 水（横から）。yf(x) が水面の高さ
function waterSide(yf, t, { x0 = 0, x1 = 1920, bottom = 1080, sp = 90, drift = true } = {}) {
  let d = `M ${x0} ${bottom}`, top = '';
  for (let x = x0; x <= x1; x += 20) { const y = F1(yf(x)); d += ` L ${x} ${y}`; top += `${top ? ' L' : 'M'} ${x} ${y}`; }
  let o = `<path d="${d} L ${x1} ${bottom} Z" fill="${DK.deep}" opacity="0.8"/><path d="${top}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`;
  if (drift) for (let i = 0; i < 16; i++) {
    const W = x1 - x0, x = x1 - ((rnd(i, 5) * W + t * sp) % W), y = yf(x) + 50 + rnd(i, 6) * (bottom - yf(x) - 90);
    if (y < bottom - 20) o += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(Math.min(x + 46, x1))}" y2="${F1(y)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.35"/>`;
  }
  return o;
}
// 矢印（右向きが基本。r で回す）
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${len} 0 M ${len - 30} -26 L ${len + 2} 0 L ${len - 30} 26" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 線つきの名札
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.92"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
// 親子の列（上から）。xs: 子ガモの x。ret 文字列
function family(t, mx, y, xs, { ms = 1.05, bs = 1, wake = 1, bob = true } = {}) {
  let o = '';
  if (wake > 0) {
    o += wakeTop(mx - 130 * ms, y, mx - 130 * ms + 100, t, { o: wake });
    xs.forEach((x, i) => { o += wakeTop(x - 50 * bs, y, 150, t + i * 0.3, { w: 0.5, o: wake * 0.7 }); });
  }
  xs.forEach((x, i) => { o += g(duckTop({ baby: true, wig: Math.sin(t * 6 + i * 1.7) * 4 }), { x, y: y + (bob ? Math.sin(t * 3 + i * 1.3) * 5 : 0), s: bs }); });
  o += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: mx, y, s: ms });
  return o;
}

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const ent = eo(prog(t, 0.3, cue(1) + 0.8)), dx = -(1 - ent) * 1750, Y = 400;
    const xs = [990, 825, 660, 495, 330].map(x => x + dx);
    out += family(t, 1280 + dx, Y, xs);
    out += kidShow('B', t, 1640, 850, { s: 0.55, start: cue(1) + 1.2, n: 0, side: 'left', look: [-7, -6], end: cue(3) - 0.2 });
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const q = 'いちれつだと どんな いいこと？';
      out += g(card(tw(q, 64, 900) + 150, 170) + ctext(0, 4, q, { size: 64, w: 900 }) + g(text(0, 0, '？', { size: 120, w: 900, fill: C.ochre }), { x: tw(q, 64, 900) / 2 + 150, y: -70 + Math.sin(t * 3) * 6 }), { x: 900, y: 660 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">カモの 赤ちゃん</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">一列</tspan>だと どんな いいこと？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(family(t, 400, 0, [130, -40, -210, -380], { wake: 0 }), { s: 0.8 }), t, t0 + 1.8, 950, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'いちれつだと どんな いいこと？', { size: 68, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'みずが あたたかく なる'], ['②', 'エサが たくさん みつかる'], ['③', 'なみに のって、らくに すすめる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1000, 50)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += pop(g(duckTop({ baby: true, wig: Math.sin(t * 5) * 5 }), { s: 1.1 }) + g(duckTop({ baby: true, wig: Math.sin(t * 5 + 2) * 5 }), { x: -190, s: 1.1 }), t, 0.8, 1720, 250);
    out += kidShow('S', t, 1700, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 波を作るのにも力がいる
SCENES.push({
  id: 'wake',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const X = 1120, Y = 450, S = 1.35;
    const hi = win(t, cue(0) + 1.4, cue(2) - 0.2, 0.4) * (0.6 + 0.4 * Math.sin(t * 5));
    out += wakeTop(X - 130 * S, Y, 900, t, { w: 1.3, hi: Math.max(0, hi) });
    out += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: X, y: Y, s: S });
    out += tag(520, 190, 'なみが できる', 560, Y - 150, prog(t, cue(0) + 1.6, 0.4), { col: C.blueUi, size: 56 });
    out += pop(badge('なみを つくるのにも ちからを つかう', { fill: C.blueUi, size: 46 }), t, cue(1) + 0.3, 1180, 740);
    const rO = prog(t, cue(2) + 0.3, 0.4);
    if (rO > 0) {
      const p = Math.sin(t * 5) * 12;
      out += g(arrowR(170, C.red, 22), { x: 1700 + p, y: Y, r: 180, o: rO });
      out += g(badge('すすみにくさ', { fill: C.red, size: 54 }), { x: 1560, y: Y - 150, o: rO });
    }
    return out;
  },
});

// 4. 波のどこに乗る？（横から見た図）
const RIDE = { Y0: 580, A: 30, K: Math.PI * 2 / 520, XD: 900, XM: 1440 };
const rideY = (x, t) => RIDE.Y0 + RIDE.A * clamp((RIDE.XM - 20 - x) / 160) * Math.sin(RIDE.K * (x - RIDE.XD)) + 3 * Math.sin(x * 0.045 + t * 3);
const bank = () => `<path d="M 0 1080 L 0 470 Q 200 450 250 520 Q 290 600 300 1080 Z" fill="#b89366"/><path d="M 0 500 L 0 440 Q 210 420 262 520 Q 200 470 0 500 Z" fill="${DK.grass}"/>`;
SCENES.push({
  id: 'ride',
  draw(t) {
    const { Y0, A, K, XD, XM } = RIDE;
    let out = `<rect width="1920" height="1080" fill="#eaf5f3"/>` + topBadge();
    const yf = x => rideY(x, t);
    const dO = prog(t, cue(1) - 0.2, 0.5);
    // 親ガモ
    out += g(duckSide({ sw: Math.sin(t * 5) }), { x: XM, y: yf(XM) + 4, s: 1.25 });
    // 子ガモ（後ろが高く前が低い場所）
    if (dO > 0) out += g(duckSide({ baby: true, sw: Math.sin(t * 7), amp: 0.5 }), { x: XD + Math.sin(t * 2) * 5, y: yf(XD) + 6, s: 1.45, r: 13, o: dO });
    out += waterSide(yf, t) + bank();
    out += g(badge('よこから みた ず', { fill: C.muted, size: 34 }), { x: 1740, y: 180, o: prog(t, 0.3, 0.4) });
    // 親の後ろの波
    const wO = win(t, cue(0) + 1.0, cue(1) - 0.2, 0.4);
    if (wO > 0) {
      let d = ''; for (let x = 360; x <= XM - 170; x += 20) d += `${d ? ' L' : 'M'} ${x} ${F1(yf(x))}`;
      out += g(`<path d="${d}" fill="none" stroke="${C.yellow}" stroke-width="14" stroke-linecap="round" opacity="${0.6 + 0.4 * Math.sin(t * 5)}"/>`, { o: wO });
      out += tag(800, 330, 'おやの うしろの なみ', 770, Y0 - A - 14, wO, { col: C.blueUi, size: 52 });
    }
    // 高い・低い
    const hO = win(t, cue(1) + 1.0, cue(2) - 0.1, 0.3);
    out += tag(560, 400, 'うしろが たかい', XD - 130, Y0 - A - 6, hO, { col: C.blueUi, size: 46 });
    out += tag(1110, 760, 'まえが ひくい', XD + 130, Y0 + A + 10, hO, { col: C.blueUi, size: 46 });
    // 前へおす矢印
    const aO = prog(t, cue(1) + 0.55 * (cueE(1) - cue(1)), 0.4);
    if (aO > 0) {
      const big = prog(t, cue(3) + 0.55 * (cueE(3) - cue(3)), 0.5), p = Math.max(0, Math.sin(t * 5)) * 16;
      out += g(arrowR(150 + 70 * eo(big), C.green, 22), { x: XD - 60 + p, y: 395, o: aO });
      out += g(ctext(XD + 30, 318, 'まえへ おされる', { size: 48, w: 900, fill: '#1f8a36' }), { o: aO });
    }
    // ちょうどよい間かく
    const sO = win(t, cue(2) + 0.4, cue(3) - 0.1, 0.3);
    if (sO > 0) {
      const y = 730;
      out += g(`<path d="M ${XD} ${y} L ${XM} ${y} M ${XD} ${y - 26} L ${XD} ${y + 26} M ${XM} ${y - 26} L ${XM} ${y + 26}" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round"/>` +
        `<rect x="${(XD + XM) / 2 - 250}" y="${y - 40}" width="500" height="80" rx="18" fill="#fff"/>` + ctext((XD + XM) / 2, y + 2, 'ちょうど よい あいだ', { size: 46, w: 900, fill: C.ochre }), { o: sO });
      out += g(badge('おやの まっすぐ うしろ', { fill: C.ochre, size: 50 }), { x: 1130, y: 200, o: sO });
    }
    // 計算でわかったこと
    out += pop(badge('じぶんの なみの すすみにくさが うちけされる', { fill: C.blueUi, size: 44 }), t, cue(3) + 0.4, 1000, 200, { end: cue(4) - 0.3 });
    out += pop(badge('けいさんで わかった', { fill: C.ochre, size: 44 }), t, cueE(3) - 2.0, 1130, 760);
    out += `<g transform="translate(260 0) scale(-1 1)">${kidShow('K', t, 130, 458, { s: 0.6, start: cue(4) - 1.3, n: 0, bubble: false })}</g>`;
    out += talkBubble('K', 470, 300, 205, 372);
    return out;
  },
});

// 5. くっつきすぎると
SCENES.push({
  id: 'close',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const MX = 1300, Y = 440, MS = 1.25;
    const mv = eio(prog(t, cue(0) + 0.6, 1.6)), bx = lerp(640, 1020, mv);
    const gone = prog(t, cue(1) + 1.6, 0.6);
    out += wakeTop(MX - 130 * MS, Y, 1000, t, { w: 1.2 });
    const wob = mv >= 1 ? Math.sin(t * 13) * 7 : Math.sin(t * 6) * 4;
    out += g(duckTop({ baby: true, wig: wob }), { x: bx - (mv >= 1 ? Math.abs(Math.sin(t * 6.5)) * 10 : 0), y: Y, s: 1.5, o: 1 - gone * 0.75 });
    out += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: MX, y: Y, s: MS });
    const rO = prog(t, cue(0) + 2.4, 0.4);
    if (rO > 0) {
      out += g(arrowR(150, C.red, 22), { x: 1060 + Math.sin(t * 5) * 10, y: Y - 130, r: 180, o: rO });
      out += g(badge('くっつきすぎ', { fill: C.red, size: 54 }), { x: 620, y: 220, o: rO }) + g(badge('すすみにくい', { fill: C.red, size: 54 }), { x: 1060, y: 220, o: prog(t, cue(0) + 3.4, 0.4) });
    }
    const eO = prog(t, cue(1) + 0.6, 0.4);
    if (eO > 0) {
      out += g(`<ellipse cx="${1020}" cy="${Y}" rx="150" ry="100" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="22 16"/>`, { o: eO });
      out += pop(badge('じっけんでも、この ばしょの こガモは みられなかった', { fill: C.ink, size: 44 }), t, cue(1) + 1.0, 960, 730);
    }
    return out;
  },
});

// 6. 後ろの子にも届く？
SCENES.push({
  id: 'pass',
  draw(t) {
    let out = pondTop(t) + topBadge();
    const MX = 1560, Y = 380, xs = [1270, 1040, 810, 580], d1 = cueE(1) - cue(1), lab = 1 - prog(t, cue(2) - 0.3, 0.4);
    // 波の力が後ろへ伝わる
    const p0 = cue(2) + 0.3, per = 2.6, on = t > p0 && t < cue(3) + 1.6;
    const px = on ? MX - 140 - (((t - p0) % per) / per) * 1200 : 1e9;
    out += wakeTop(MX - 136, Y, 1300, t, { w: 1.1 });
    xs.forEach((x, i) => { out += wakeTop(x - 62, Y, 170, t + i * 0.3, { w: 0.55, o: 0.7 }); });
    if (on) out += `<ellipse cx="${F1(px)}" cy="${Y}" rx="36" ry="120" fill="none" stroke="${C.yellow}" stroke-width="14" opacity="${F1(clamp((px - 380) / 200) * 100) / 100}"/>`;
    xs.forEach((x, i) => {
      const near = on ? Math.max(0, 1 - Math.abs(px - x) / 110) : 0;
      out += g(duckTop({ baby: true, wig: Math.sin(t * 6 + i * 1.7) * 4 }), { x: x + near * 14, y: Y + Math.sin(t * 3 + i * 1.3) * 4, s: 1.25 * (1 + near * 0.1) });
      out += pop(`<circle r="34" fill="${C.accent}"/>` + text(0, 3, String(i + 1), { size: 44, w: 900, fill: '#fff' }), t, 0.5 + i * 0.25, x, Y - 110);
    });
    out += g(duckTop({ wig: Math.sin(t * 4) * 2 }), { x: MX, y: Y, s: 1.1 });
    out += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: 695, y: 620 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.6, cue(1) + 0.2, 0.3) });
    // 1・2番目：前へおされる
    const a1 = prog(t, cue(1) + 0.15 * d1, 0.4) * lab, a0 = prog(t, cue(1) - 0.2, 0.4) * lab, p = Math.max(0, Math.sin(t * 5)) * 12;
    out += g(arrowR(90, C.green, 18), { x: xs[0] - 40 + p, y: Y + 100, o: a0 }) + g(arrowR(90, C.green, 18), { x: xs[1] - 40 + p, y: Y + 100, o: a1 });
    out += g(ctext((xs[0] + xs[1]) / 2 + 10, Y + 190, 'まえへ おされる', { size: 46, w: 900, fill: '#1f8a36' }), { o: a1 });
    // 3番目より後ろ：ほぼゼロ
    const zO = prog(t, cue(1) + 0.5 * d1, 0.4) * lab;
    if (zO > 0) out += g(`<path d="M ${xs[3] - 90} ${Y + 110} L ${xs[3] - 90} ${Y + 130} L ${xs[2] + 90} ${Y + 130} L ${xs[2] + 90} ${Y + 110}" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="${(xs[2] + xs[3]) / 2 - 365}" y="${Y + 150}" width="620" height="80" rx="18" fill="#fff" opacity="0.92"/>` + ctext((xs[2] + xs[3]) / 2 - 55, Y + 192, 'なみの すすみにくさ ほぼ ゼロ', { size: 40, w: 900, fill: C.blueUi }), { o: zO });
    out += pop(badge('なみの ちからを つぎの こへ うけわたす', { fill: C.ochre, size: 48 }), t, cue(2) + 0.6, 860, 750);
    out += kidShow('S', t, 1740, 850, { s: 0.5, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. 本物の子ガモで測ると（流れのある水路）
SCENES.push({
  id: 'flume',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const Y0 = 600, X0 = 160, X1 = 1760, B = 820, DX = 1430;
    const yf = x => Y0 + 4 * Math.sin(x * 0.04 + t * 3);
    const four = prog(t, cue(3) - 0.2, 0.5), xs = [1060, 830, 600, 370];
    const dO = prog(t, cue(1) + 0.5 * (cueE(1) - cue(1)), 0.5), kO = prog(t, cue(1) + 0.2, 0.5);
    // 水路
    out += `<rect x="${X0}" y="380" width="${X1 - X0}" height="${B - 380}" fill="#f2f7f8"/>`;
    if (kO > 0) out += g(duckSide({ decoy: true }), { x: DX, y: Y0 + 4, s: 1.15, o: kO });
    xs.forEach((x, i) => {
      const o = i === 0 ? dO : four;
      if (o > 0) out += g(duckSide({ baby: true, sw: Math.sin(t * 8 + i), amp: i === 0 ? lerp(1, 0.85, four) : 0.85 - i * 0.17 }), { x: x + Math.sin(t * 2 + i) * 4, y: yf(x) + 6, s: 1.3, o });
    });
    out += waterSide(yf, t, { x0: X0, x1: X1, bottom: B, sp: 140 });
    out += `<path d="M ${X0} 380 L ${X0} ${B} L ${X1} ${B} L ${X1} 380" fill="none" stroke="${C.housing}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>`;
    // 流れの矢印
    [0, 1, 2].forEach(i => { const x = 1650 - ((t * 140 + i * 480) % 1400); out += g(arrowR(70, '#fff', 12), { x, y: 760, r: 180, o: 0.8 * clamp((x - 260) / 100) * clamp((1700 - x) / 100) }); });
    out += pop(badge('フランク・フィッシュさんの じっけん', { fill: C.accent, size: 42 }), t, cue(1) + 0.2, 1360, 170, { end: cue(2) - 0.2 });
    out += tag(1690, 320, 'おとり', DX + 60, Y0 - 130, win(t, cue(1) + 0.5, 1e9, 0.4) * kO, { col: C.ochre, size: 50 });
    out += tag(520, 300, 'マガモの ひな', xs[0] - 10, Y0 - 100, win(t, cue(1) + 0.5 * (cueE(1) - cue(1)) + 0.4, cue(2) - 0.2, 0.3), { col: C.ink, size: 46 });
    out += pop(badge('ながれの ある すいろ', { fill: C.blueUi, size: 38 }), t, cue(1) + 0.8, 400, 770, { end: cue(3) - 0.2 });
    // くらべる棒
    const cO = win(t, cue(2) + 0.3, 1e9, 0.4);
    if (cO > 0) {
      const k = eo(prog(t, cue(2) + 1.6, 1.2)), L = 420;
      let c = card(1000, 240);
      c += text(-460, -62, 'ひとりで およぐ', { size: 38, w: 900, anchor: 'start' }) + `<rect x="-40" y="-86" width="${L}" height="48" rx="12" fill="${C.muted}"/>`;
      c += text(-460, 18, 'おとりの すぐ うしろ', { size: 38, w: 900, anchor: 'start', fill: '#1f8a36' }) + `<rect x="-40" y="-6" width="${F1(L * (1 - 0.377 * k))}" height="48" rx="12" fill="${C.green}"/>`;
      c += g(text(-460, 88, 'つかう エネルギー：うまれて 3かの ひなで 37.7％ すくない', { size: 31, w: 700, anchor: 'start' }), { o: prog(t, cue(2) + 2.8, 0.4) });
      out += g(c, { x: 880, y: 226, o: cO });
    }
    // 後ろほど得
    const fO = prog(t, cue(3) + 0.45 * (cueE(3) - cue(3)), 0.4);
    out += tag(520, 430, 'うしろの ひなほど とく', xs[3] + 20, Y0 - 100, prog(t, cue(3) + 1.0, 0.4), { col: '#1f8a36', size: 46 });
    if (fO > 0) {
      out += g(`<circle cx="${xs[3]}" cy="${Y0 + 50}" r="52" fill="none" stroke="${C.yellow}" stroke-width="8"/><circle cx="${xs[2]}" cy="${Y0 + 50}" r="52" fill="none" stroke="${C.yellow}" stroke-width="8"/>`, { o: fO * (0.6 + 0.4 * Math.sin(t * 5)) });
      out += g(badge('あしで みずを かく うごきが ちいさい', { fill: C.ochre, size: 40 }), { x: 720, y: 760, o: fO });
    }
    return out;
  },
});

// 8. わかっていないこと
SCENES.push({
  id: 'limits',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const wl = (w) => `<rect x="${-w / 2}" y="40" width="${w}" height="110" rx="0" fill="${DK.deep}" opacity="0.8"/><line x1="${-w / 2}" y1="40" x2="${w / 2}" y2="40" stroke="#fff" stroke-width="6"/>`;
    // 計算の形
    let a = card(780, 470) + ctext(0, -180, 'けいさんの かたち', { size: 46, w: 900, fill: C.blueUi });
    a += `<ellipse cx="170" cy="30" rx="130" ry="50" fill="#b9c4cc"/><ellipse cx="-70" cy="36" rx="58" ry="26" fill="#cfd8de"/><ellipse cx="-230" cy="36" rx="58" ry="26" fill="#cfd8de"/>` + wl(700);
    a += ctext(0, 196, 'なめらかな だえん', { size: 42, w: 900 });
    out += pop(a, t, cue(0) + 0.3, 500, 440);
    // 本物
    const d0 = cueE(0) - cue(0);
    let b = card(780, 470) + ctext(0, -180, 'ほんものの カモ', { size: 46, w: 900, fill: DK.momDk });
    b += g(duckSide({ sw: Math.sin(t * 6) }), { x: 150, y: 44, s: 0.85 }) + g(duckSide({ baby: true, sw: Math.sin(t * 9) }), { x: -90, y: 46, s: 0.95 }) + g(duckSide({ baby: true, sw: Math.sin(t * 9 + 2) }), { x: -240, y: 46, s: 0.95 }) + wl(700);
    b += ctext(0, 196, 'はねや あしが うごく', { size: 42, w: 900 });
    out += pop(b, t, cue(0) + 0.35 * d0, 1420, 440);
    out += pop(text(0, 0, '≠', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.35 * d0 + 0.5, 960, 440);
    out += pop(badge('うごきを はぶいて けいさんした', { fill: C.blueUi, size: 42 }), t, cue(0) + 0.6 * d0, 960, 760, { end: cue(1) - 0.1 });
    out += pop(badge('いちれつに なる りゆうは、これだけとは きまって いない', { fill: C.ink, size: 44 }), t, cue(1) + 0.4, 960, 760);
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
      const CX = 960, CY = 300, NX = -470, L1 = 'なみに のって、らくに すすめる', sz = fit(L1, 860, 60, 900);
      let a = pop(card(1120, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const fo = prog(t, 1.8, 0.5);
      if (fo > 0) a += g(`<rect x="-640" y="-150" width="1280" height="300" rx="40" fill="${DK.water}"/><clipPath id="lkc"><rect x="-640" y="-150" width="1280" height="300" rx="40"/></clipPath><g clip-path="url(#lkc)">` + family(t, 400, 0, [140, -30, -200, -370], { ms: 0.95, bs: 0.95 }) + `</g>`, { x: 960, y: 610, o: fo });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const items = [
        [dot(C.blueUi), 'むねの まえと、しっぽの うしろの すいめんを みる', C.ink],
        [dot(C.accent), 'れつが まがると、なみは どう かわる？', C.ink],
        [warn, 'ちかづかずに、とおくから みるだけ', C.red],
        [dot(C.ochre), 'おやに いちばん ちかいのは なんばんめ？', C.ink],
        [warn, 'いけの ふちに ちかづきすぎない。おとなと いっしょに', C.red],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 44, 900)));
      items.forEach(([icn, s, col], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 110, 330 + i * 104); });
      const PX = 1560, PY = 500, W = 560, H = 520, cd = (f = DK.water) => card(W, H, { fill: f }), clip = s => `<clipPath id="lkp"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#lkp)">${s}</g>`;
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) { const pu = 5 * Math.sin(t * 4), yf = x => 40 + 12 * Math.sin((x + 30) * 0.03) + 2 * Math.sin(x * 0.05 + t * 3);
        b += g(cd('#eaf5f3') + clip(g(duckSide({ baby: true, sw: Math.sin(t * 7), amp: 0.6 }), { x: 0, y: 44, s: 1.5 }) + waterSide(yf, t, { x0: -280, x1: 280, bottom: 260, drift: false })) +
          `<circle cx="150" cy="30" r="${F1(50 + pu)}" fill="none" stroke="${C.red}" stroke-width="8"/><circle cx="-140" cy="30" r="${F1(50 - pu)}" fill="none" stroke="${C.red}" stroke-width="8"/>` + ctext(150, -60, 'まえ', { size: 40, w: 900, fill: C.red }) + ctext(-140, -60, 'うしろ', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { // 曲がる列（円にそって進む。頭は接線の向き）
        const R = 250, cx = -20, cy = 250; let s = '';
        const w0 = t * 0.12;
        [0, 1, 2, 3].forEach(i => { const th = -Math.PI / 2 + 0.6 - [0, 0.6, 1.06, 1.52][i] + Math.sin(w0) * 0.05, x = cx + R * Math.cos(th), y = cy + R * Math.sin(th), deg = th * 180 / Math.PI + 90;
          s += g(i === 0 ? duckTop({}) : duckTop({ baby: true, wig: Math.sin(t * 6 + i) * 4 }), { x, y, r: deg, s: i === 0 ? 0.62 : 0.8 }); });
        let arc = ''; for (let k = 0; k < 4; k++) { const th = -Math.PI / 2 - 1.2 - k * 0.14; arc += `<circle cx="${F1(cx + R * Math.cos(th))}" cy="${F1(cy + R * Math.sin(th))}" r="${10 - k * 2}" fill="#fff" opacity="0.7"/>`; }
        b += g(cd() + clip(arc + s) + g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: -10, y: 170 + Math.sin(t * 3) * 6 }), { x: PX, y: PY, o: p2 }); }
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) { // 遠くから見る
        let s = cd('#eaf5f3') + clip(`<rect x="-280" y="-80" width="330" height="340" fill="${DK.water}"/><path d="M 50 -80 Q 90 60 60 260 L 280 260 L 280 -80 Z" fill="${DK.grass}"/>` +
          g(family(t, 60, 0, [-90, -190], { ms: 0.5, bs: 0.55, wake: 0 }), { x: -150, y: 60, s: 0.8 }) +
          `<g transform="translate(205 235) scale(0.42)">${sister(t, { pose: 'pointL', eyes: 'open', mouth: 'smile', look: [-8, -2] })}</g>` +
          `<path d="M 80 40 L 130 40 M 96 22 L 78 40 L 96 58 M 114 22 L 132 40 L 114 58" fill="none" stroke="${C.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`);
        s += ctext(0, -200, 'とおくから みる', { size: 44, w: 900, fill: C.red });
        b += g(s, { x: PX, y: PY, o: p3 }); }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「カモ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
