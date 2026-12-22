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
const TOPIC = 'オタマジャクシ';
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
// ---------- よく使う道具 ----------
const f1 = v => Math.round(v * 10) / 10;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const paperBg = (c = C.paper) => `<rect width="1920" height="1080" fill="${c}"/>`;
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
// 白い下じきつきの文字
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return ''; const w = tw(str, size, 900) + 40;
  return g(`<rect x="${-w / 2}" y="${-size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.5}" fill="${fill}" opacity="0.94"/>` + ctext(0, 2, str, { size, w: 900, fill: col }), { x, y, o });
};
// 絵の (x, y) を指す線と、(bx, by) に置く名前
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => o <= 0 ? '' :
  g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="12" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="4"/>`, { o }) + lab(bx, by, str, o, { col, size });
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const arrowR = (len = 90, col = C.ochre) => `<path d="M ${-len / 2} 0 L ${len / 2 - 6} 0 M ${len / 2 - 30} -24 L ${len / 2} 0 L ${len / 2 - 30} 24" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
// 0→1 に d 秒かけて上がる坂を a から t まで足しあわせたもの（進んだ道のりに使う）
const rampI = (t, a, d) => t <= a ? 0 : t < a + d ? (t - a) * (t - a) / (2 * d) : t - a - d / 2;
// 予想の3択
function guessScene(t, title, OPTS, kid) {
  let out = paperBg() + topBadge();
  out += pop(text(0, 0, title, { size: fit(title, 1300, 84, 900), w: 900 }), t, 0.3, 900, 210);
  const cur = curLine(), sz = Math.min(...OPTS.map(o => fit(o[1], 1010, 54)));
  OPTS.forEach(([n, s], i) => {
    const on = cur === i + 1;
    out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
      `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
      text(-430, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
  });
  out += pop(`<g transform="scale(0.72)">${kid === 'B' ? brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] }) : sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
  const c0 = cueE(3) + 0.3;
  [3, 2, 1].forEach((n, i) => {
    const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
    if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
  });
  return out;
}
// 正解のカード（n: 0〜2 が正解の番号）。丸は番号の丸の中心に合わせる
function answerCard(t, OPTS, n, chips, { chipSize = 42 } = {}) {
  const s = OPTS[n][1], CX = 960, CY = 420, NX = -540;
  let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${[C.blueUi, C.accent, C.redUi][n]}"/>` + text(NX, 3, OPTS[n][0], { size: 56, w: 900, fill: '#fff' }) +
    text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
  const ring = prog(t, 1.2, 0.5);
  a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
  a += chipsRow(chips, t, 960, 660, { start: 2.4, step: 0.9, size: chipSize });
  return a;
}
// おわりの場面
function endScene(t, pg) {
  const D = sceneDur(NOW.i);
  let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
  out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
  out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
  out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
  const p2 = 'くわしくは サイトの「' + pg + '」へ';
  out += g(text(0, 0, p2, { size: fit(p2, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
  const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
  out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
  out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
  out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
  const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
  out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
  out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
  return out;
}
// 題名の場面（つかみの終わりにかぶせる）
function titleCard(t, t0, line1, line2, icon = '') {
  const tk = prog(t, t0, 0.6); if (tk <= 0) return '';
  let out = `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
  out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
  const T = (inner, size) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`;
  out += g(T(line1[0], line1[1]), { x: 960, y: 440, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
  out += g(T(line2[0], line2[1]), { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
  if (icon) out += pop(icon, t, t0 + 1.8, 960, 830);
  return out;
}
// みのまわり図鑑 動画「オタマジャクシのしっぽは、どこに消えるの？」
// 絵のきまり：オタマジャクシは上から見た絵で、頭が上（泳ぐときは rotate で頭を進む向きにする）。画面の左が、体の左。
const TD = { body: '#4a4f40', bodyD: '#2f3329', frog: '#8cc63f', frogD: '#5f9a2a', belly: '#efe8d2', water: '#cfeaf0', waterD: '#9fd3de', pad: '#5aa860', padD: '#3f8a4a', grass: '#8cc27a' };
const OPTS = [['①', 'すこしずつ、からだに すいとられる'], ['②', 'トカゲみたいに、きれて おちる'], ['③', 'かたちを かえて、うしろあしに なる']];

// ---------- 小さな絵 ----------
// しっぽ（つけ根が (0,55)、下へのびる）
function tadTail(t, tail, wag, col, hl = 0) {
  if (tail <= 0.02) return '';
  const L = 175 * tail, n = 10, amp = 26 * wag * Math.min(1, tail + 0.3), P = [];
  for (let i = 0; i <= n; i++) { const f = i / n; P.push([Math.sin(t * 7 - f * 3.2) * amp * f, 55 + L * f, f]); }
  const side = wf => { const a = P.map(([x, y, f]) => [x - wf(f), y]), b = P.map(([x, y, f]) => [x + wf(f), y]).reverse(); return 'M' + a.concat(b).map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z'; };
  const core = side(f => lerp(24, 3, f) * (0.55 + 0.45 * tail)), fin = side(f => lerp(30, 5, f) * (0.3 + 0.7 * tail) + 16 * Math.sin(f * Math.PI) * tail);
  return (hl > 0 ? `<path d="${fin}" fill="none" stroke="${C.yellow}" stroke-width="${f1(16 * hl)}" stroke-linejoin="round" opacity="${f1(hl)}"/>` : '') + `<path d="${fin}" fill="${mix(col, '#ffffff', 0.35)}" opacity="${f1(0.55 * Math.min(1, tail * 1.6))}"/><path d="${core}" fill="${col}"/>`;
}
// 上から見たオタマジャクシ〜子ガエル。tail しっぽの長さ 0〜1、hind 後ろ足 0〜1、fl/fr 左・右の前足 0〜1、frog カエルらしさ 0〜1、
// belly おなか側から見た絵、inside 中にすけて見える前足、hole 左のえら孔の印、kick 後ろ足をのばす 0〜1
function tad(t, { tail = 1, hind = 0, fl = 0, fr = 0, frog = 0, wag = 1, belly = false, inside = 0, hole = 0, kick = 0, hl = 0 } = {}) {
  const col = mix(TD.body, TD.frog, frog), colD = mix(TD.bodyD, TD.frogD, frog);
  const rx = lerp(64, 56, frog), ry = lerp(82, 78, frog);
  let o = tadTail(t, tail, wag, col, hl);
  if (hind > 0.02) [-1, 1].forEach(sg => {
    const h = hind, K = [lerp(40 + 64 * h, 40 + 36 * h, kick), lerp(40 + 6 * h, 50 + 62 * h, kick)], A = [lerp(40 + 30 * h, 40 + 46 * h, kick), lerp(50 + 62 * h, 50 + 128 * h, kick)];
    o += pline([[sg * 40, 46], [sg * K[0], K[1]], [sg * A[0], A[1]]], 18 * h + 2, col);
    [-0.5, 0.1, 0.7].forEach(a => { o += pline([[sg * A[0], A[1]], [sg * (A[0] + Math.sin(a) * 30 * h), A[1] + Math.cos(a) * 30 * h]], 7 * h + 1, col); });
  });
  [[-1, fl], [1, fr]].forEach(([sg, f]) => { if (f > 0.02) {
    o += pline([[sg * 46, -20], [sg * (46 + 40 * f), -34 - 6 * f], [sg * (46 + 58 * f), -22 - 52 * f]], 13 * f + 1, col);
    [-0.6, 0, 0.6].forEach(a => { o += pline([[sg * (46 + 58 * f), -22 - 52 * f], [sg * (46 + 58 * f + Math.sin(a) * 18 * f + 6 * f), -22 - 52 * f - Math.cos(a) * 20 * f]], 6 * f + 1, col); });
  } });
  o += `<ellipse rx="${f1(rx)}" ry="${f1(ry)}" fill="${belly ? TD.belly : col}" ${belly ? `stroke="${col}" stroke-width="7"` : ''}/>`;
  if (belly) {
    if (inside > 0.02) [-1, 1].forEach(sg => { o += g(pline([[sg * 40, -34], [sg * 14, -20], [sg * 34, 6]], 13, '#c79a86') + pline([[sg * 34, 6], [sg * 26, 20]], 6, '#c79a86') + pline([[sg * 34, 6], [sg * 40, 20]], 6, '#c79a86'), { o: inside }); });
    o += `<path d="M -14 -60 Q 0 -52 14 -60" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
  } else {
    o += `<ellipse cx="${f1(-rx * 0.3)}" cy="${f1(-ry * 0.25)}" rx="${f1(rx * 0.3)}" ry="${f1(ry * 0.36)}" fill="#ffffff" opacity="0.10"/>`;
    const ex = lerp(36, 30, frog), ey = lerp(-46, -54, frog), er = lerp(10, 17, frog);
    [-1, 1].forEach(sg => { o += (frog > 0.3 ? `<circle cx="${f1(sg * ex)}" cy="${f1(ey)}" r="${f1(er + 5)}" fill="${col}"/>` : '') + `<circle cx="${f1(sg * ex)}" cy="${f1(ey)}" r="${f1(er)}" fill="#fff"/><circle cx="${f1(sg * ex)}" cy="${f1(ey - 2)}" r="${f1(er * 0.55)}" fill="${C.ink}"/>`; });
    if (frog > 0.5) o += `<circle cx="-18" cy="20" r="7" fill="${colD}" opacity="0.5"/><circle cx="20" cy="-6" r="9" fill="${colD}" opacity="0.5"/><circle cx="8" cy="40" r="6" fill="${colD}" opacity="0.5"/>`;
  }
  if (hole > 0) o += `<ellipse cx="${f1(-rx + 8)}" cy="-14" rx="6" ry="12" fill="${TD.bodyD}"/><circle cx="${f1(-rx + 8)}" cy="-14" r="${f1(24 + 3 * Math.sin(t * 6))}" fill="none" stroke="${C.yellow}" stroke-width="7" opacity="${f1(hole)}"/>`;
  return o;
}
const padLeaf = (r, rot = 0) => `<g transform="rotate(${rot})"><path d="M 0 0 L ${r} ${f1(-r * 0.18)} A ${r} ${r} 0 1 0 ${r} ${f1(r * 0.18)} Z" fill="${TD.pad}"/><path d="M 0 0 L ${f1(-r * 0.8)} 0 M 0 0 L ${f1(-r * 0.3)} ${f1(-r * 0.75)} M 0 0 L ${f1(-r * 0.3)} ${f1(r * 0.75)}" stroke="${TD.padD}" stroke-width="5" opacity="0.6"/></g>`;
// 池（上から見たところ）
function pondBg(id, t = 0, pads = true) {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TD.water}"/><stop offset="1" stop-color="${TD.waterD}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
  for (let i = 0; i < 7; i++) { const f = ((t * 0.18 + i / 7) % 1); o += `<ellipse cx="${200 + i * 260}" cy="${200 + (i % 3) * 210}" rx="${f1(40 + f * 90)}" ry="${f1(14 + f * 30)}" fill="none" stroke="#fff" stroke-width="5" opacity="${f1(0.5 * (1 - f))}"/>`; }
  if (pads) o += g(padLeaf(90, 200), { x: 1780, y: 150 }) + g(padLeaf(70, 40), { x: 1060, y: 730 });
  return o;
}
const waterBg = () => `<rect width="1920" height="1080" fill="#e4f3f1"/>`;
// 藻（かべに生えた緑のもの）
const algae = () => [-60, -30, 0, 30, 60].map((x, i) => `<path d="M ${x} 40 Q ${x - 14} ${-10 - (i % 2) * 30} ${x + 6} ${-60 - (i % 3) * 16}" fill="none" stroke="#5aa860" stroke-width="14" stroke-linecap="round"/>`).join('') + `<rect x="-90" y="36" width="180" height="20" rx="8" fill="#9aa39a"/>`;

// 1. つかみ：池のオタマジャクシと、カエル
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), e3 = cueE(3);
    let out = pondBg('ph', t);
    out += g(padLeaf(190, 20), { x: 1450, y: 390, o: prog(t, c1 - 0.3, 0.4) });
    const TP = [[300, 300, 1.1, 0], [60, 190, 0.8, 1.3], [640, 480, 0.9, 2.4]];
    TP.forEach(([x0, y, s, ph]) => { const x = x0 + t * 26; out += `<g transform="translate(${f1(x)} ${f1(y + Math.sin(t * 1.3 + ph) * 8)}) rotate(90) scale(${s})">${tad(t + ph)}</g>`; });
    const hx = 300 + t * 26;
    out += lab(hx - 130, 400, 'ながい しっぽ', win(t, c0 + 1.6, c1 + 0.3, 0.3), { size: 44 });
    out += pop(`<g transform="rotate(-90) scale(1.5)">${tad(t, { tail: 0, hind: 1, fl: 1, fr: 1, frog: 1 })}</g>`, t, c1 + 0.2, 1450, 390);
    out += pop(lab(0, 0, 'しっぽが ない！', 1, { size: 48, col: TD.frogD }), t, cueF(1, 0.5), 1450, 640, { end: c3 + 0.3 });
    out += `<path d="M 0 806 Q 480 780 960 800 T 1920 796 L 1920 1080 L 0 1080 Z" fill="${TD.grass}"/>`;
    out += pop(bigQ(190), t, c3 + 0.8, 1040, 640);
    out += kidShow('S', t, 160, 856, { s: 0.5, start: 0.2, n: 0, bubble: false, look: [6, -6] });
    out += kidShow('B', t, 330, 856, { s: 0.48, start: 0.4, n: 1, look: [6, -6] });
    out += topBadge();
    const icon = `<g transform="rotate(90) scale(1.15)">${tad(t)}</g>`;
    out += titleCard(t, e3 + 0.6, [`オタマジャクシの`, 118], [`<tspan fill="${C.redUi}">しっぽ</tspan>は どこへ きえるの？`, 112], g(icon, { x: 100, y: 10 }));
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'しっぽは どう なる？', OPTS, 'S'); } });

// 3. 後ろ足が先、前足は体の中で育つ
SCENES.push({
  id: 'legs',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c2 = cue(2), c3 = cue(3);
    let out = waterBg() + topBadge();
    const h = 0.4 * eo(prog(t, cueF(0, 0.55), 1.6)) + 0.6 * prog(t, c1, e1 - c1);
    out += `<g transform="translate(520 370) scale(1.7)">${tad(t, { hind: h, wag: 0.6 })}</g>`;
    out += tag(520, 470, 250, 600, 'しっぽの つけね', win(t, cueF(0, 0.45), c1 + 0.2, 0.3), { size: 42, col: C.ochre });
    out += tag(600 + 60 * h, 450 + 60 * h, 900, 600, 'うしろあし', prog(t, cueF(0, 0.75), 0.4), { size: 46, col: TD.frogD });
    out += pop(lab(0, 0, 'からだの そとで おおきく なる', 1, { size: 42 }), t, c1 + 0.5, 520, 170, { end: c2 - 0.1 });
    const bO = prog(t, c2 - 0.1, 0.5);
    if (bO > 0) {
      let b = `<g transform="translate(1400 370) scale(1.7)">${tad(t, { hind: 1, wag: 0.6, belly: true, inside: eo(prog(t, c2 + 0.6, 2.0)) })}</g>`;
      b += lab(1400, 170, 'おなかから みた ところ', 1, { size: 42, col: C.blueUi });
      b += tag(1352, 350, 1090, 250, 'まえあし', prog(t, cueF(2, 0.45), 0.4), { size: 46, col: '#a8644c' });
      b += pop(lab(0, 0, 'すけて みえる', 1, { size: 46, col: '#a8644c' }), t, cueF(3, 0.5), 1090, 340);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. 左の前足が先に出る
SCENES.push({
  id: 'left',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = waterBg() + topBadge();
    const fl = eo(prog(t, c0 + 0.9, 0.8)), tr = cueF(3, 0.3), fr = eo(prog(t, tr, 0.5));
    out += `<g transform="translate(640 360) scale(1.7)">${tad(t, { hind: 1, fl, fr, wag: 0.5, frog: 0.15 })}</g>`;
    out += pop(badge('ひだり', { fill: C.blueUi, size: 44 }), t, c0 + 0.3, 440, 150) + pop(badge('みぎ', { fill: C.muted, size: 44 }), t, c0 + 0.5, 850, 150);
    out += tag(470, 250, 240, 330, 'ひだりの まえあし', prog(t, c0 + 1.6, 0.4), { size: 42, col: C.blueUi });
    if (t > tr && t < tr + 0.7) out += spark(730, 320, 40 + (t - tr) * 90, 1 - (t - tr) / 0.7, C.red);
    out += tag(812, 250, 1000, 330, '1にちほど あと', prog(t, tr + 0.6, 0.4), { size: 42, col: C.redUi });
    // 出てくる前のようす
    const iO = prog(t, c1 - 0.2, 0.5);
    if (iO > 0) {
      const f2 = eo(prog(t, c2 + 0.8, 1.2));
      let b = g(card(540, 520), { x: 1470, y: 380 });
      b += `<g transform="translate(1500 350) scale(1.25)">${tad(t, { hind: 1, fl: f2, wag: 0.4, frog: 0.15, hole: 1 - prog(t, c2 + 1.6, 0.5) })}</g>`;
      b += tag(1500 - 70, 333, 1470, 175, 'えらに つながる あな', prog(t, cueF(1, 0.4), 0.4), { size: 40, col: '#8a6a00' });
      b += g(arrowR(70, C.ochre), { x: 1330, y: 333, o: win(t, c2 + 0.3, c3 - 0.2, 0.3) }) ;
      out += g(b, { o: iO });
    }
    const kx = 1010, ky = 826, ks = 0.42;
    out += kidShow('S', t, kx, ky, { s: ks, start: c3 + 0.5, n: 0, bubble: false });
    out += talkBubble('S', 1260, 694, kx + 40, ky - KID_HEAD.S[2] * ks);
    return out;
  },
});

// 5. しっぽは切れずに、すいとられる
SCENES.push({
  id: 'tail',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = waterBg() + topBadge();
    const ST = [[300, 1, 0.2, c0 + 0.2], [740, 0.66, 0.45, cueF(2, 0.1)], [1180, 0.33, 0.7, cueF(2, 0.4)], [1620, 0, 1, cueF(2, 0.7)]];
    ST.forEach(([x, tl, fg, t0], i) => {
      out += pop(`<g transform="scale(1.25)">${tad(t + i, { tail: tl, hind: 1, fl: 1, fr: 1, frog: fg, wag: 0.5 })}</g>`, t, t0, x, 340);
      if (i) out += g(arrowR(90), { x: x - 220, y: 340, o: prog(t, t0 - 0.2, 0.3) });
    });
    out += pop(lab(0, 0, 'あしは 4ほん', 1, { size: 44, col: TD.frogD }), t, cueF(0, 0.3), 300, 150, { end: c2 - 0.2 });
    out += tag(300, 560, 520, 690, 'まだ ながい しっぽ', win(t, cueF(0, 0.55), c2 - 0.2, 0.3), { size: 44, col: C.ochre });
    // 切れて落ちるのではない
    const xO = win(t, c1 + 0.2, c2 - 0.2, 0.3);
    if (xO > 0) out += g(g(`<g transform="rotate(60) translate(0 -140)">${tadTail(0.4, 1, 1, TD.body)}</g>`, { x: 1250, y: 380, s: 1.3 }) + pop(cross(0, 0, 1.2), t, cueF(1, 0.4), 1210, 400) + lab(1210, 600, 'きれて おちるのでは ない', 1, { size: 46 }), { o: xO });
    out += pop(lab(0, 0, 'すこしずつ からだに すいとられて、みじかく なる', 1, { size: 46, col: C.blueUi }), t, cueF(2, 0.5), 960, 720);
    out += pop(badge('いけで、きれた しっぽは みつかって いない', { fill: C.ochre, size: 40, pad: 36 }), t, c3 + 0.3, 1180, 90);
    return out;
  },
});

// 6. 食べないあいだの栄養は、しっぽ
SCENES.push({
  id: 'food',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = waterBg() + topBadge();
    out += `<g transform="translate(520 330) scale(1.6)">${tad(t, { tail: 0.75, hind: 1, fl: 1, fr: 1, frog: 0.4, wag: 0.4 })}</g>`;
    const aO = win(t, c0 + 0.4, c2 - 0.2, 0.3);
    if (aO > 0) out += g(g(algae(), { x: 1100, y: 330, s: 1.5 }) + pop(cross(0, 0, 1.2), t, cueF(0, 0.55), 1100, 320) + pop(lab(0, 0, 'えさを たべなく なる', 1, { size: 46 }), t, cueF(0, 0.6), 1100, 520), { o: aO });
    // しっぽから体へ
    if (t > c1) for (let i = 0; i < 6; i++) { const f = ((t * 0.55 + i / 6) % 1), y = lerp(600, 400, f); out += `<circle cx="${f1(520 + Math.sin(i * 2.1 + t * 3) * 10)}" cy="${f1(y)}" r="11" fill="${C.yellow}" stroke="#fff" stroke-width="3" opacity="${f1(Math.sin(f * Math.PI) * prog(t, c1, 0.4))}"/>`; }
    out += pop(lab(0, 0, 'しっぽが えいように なる', 1, { size: 46, col: '#8a6a00' }), t, cueF(1, 0.35), 520, 730);
    const bO = prog(t, c2 - 0.1, 0.5);
    if (bO > 0) {
      let b = `<g transform="translate(1480 280) scale(1.35)">${tad(t + 2, { wag: 0.4, hl: 0.6 + 0.3 * Math.sin(t * 4) })}</g>`;
      b += lab(1700, 280, 'からだ', 1, { size: 40 }) + lab(1690, 480, 'しっぽ', 1, { size: 40, col: '#8a6a00' });
      b += pop(lab(0, 0, 'しっぽは からだ ぜんたいの はんぶんほど', 1, { size: 40, col: C.blueUi }), t, cueF(2, 0.45), 1400, 730);
      out += g(b, { o: bO });
    }
    out += kidShow('K', t, 900, 500, { s: 0.55, start: c3 - 0.6, n: 0, bubble: false });
    out += talkBubble('K', 960, 250, 846, 414);
    return out;
  },
});

// 7. 合図はホルモン
SCENES.push({
  id: 'hormone',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), D = sceneDur(NOW.i);
    let out = paperBg() + topBadge();
    const tl = lerp(0.8, 0.4, prog(t, c0 + 1.5, D - c0 - 2.5));
    out += `<g transform="translate(520 340) scale(1.6)">${tad(t, { tail: tl, hind: 1, fl: 1, fr: 1, frog: 0.5, wag: 0.4 })}</g>`;
    const hO = prog(t, c0 + 0.6, 0.4);
    for (let i = 0; i < 9; i++) { const f = ((t * 0.4 + i / 9) % 1); out += `<circle cx="${f1(520 + Math.sin(i * 2.3) * 44 * (1 - f * 0.6))}" cy="${f1(312 + f * 260)}" r="9" fill="#9a6fd8" opacity="${f1(Math.sin(f * Math.PI) * hO)}"/>`; }
    out += g(`<circle cx="520" cy="312" r="${f1(18 + 3 * Math.sin(t * 6))}" fill="#9a6fd8" stroke="#fff" stroke-width="5"/>`, { o: hO });
    out += tag(520, 312, 1180, 290, 'ホルモン（からだの なかの あいず）', prog(t, cueF(0, 0.5), 0.4), { size: 42, col: '#6b46b0' });
    out += pop(lab(0, 0, 'しっぽが ちぢむ', 1, { size: 44, col: C.ochre }), t, cueF(0, 0.75), 520, 740);
    if (t > c1 - 0.2) {
      const k = lerp(0.2, 0.92, eo(prog(t, c1 + 0.5, e1 - c1 - 0.5)));
      let b = card(560, 300) + ctext(0, -96, 'ちの なかの ホルモン', { size: 40, w: 900, fill: '#6b46b0' }) + `<rect x="-220" y="-40" width="440" height="56" rx="28" fill="#e9e1f6"/><rect x="-220" y="-40" width="${f1(440 * k)}" height="56" rx="28" fill="#9a6fd8"/>` + ctext(0, 80, 'ふえる', { size: 44, w: 900, fill: C.ink });
      out += pop(b, t, c1 + 0.2, 1300, 520);
      out += pop(lab(0, 0, 'からだの へんかが すすむ', 1, { size: 46, col: C.accent }), t, cueF(1, 0.55), 1300, 740);
    }
    return out;
  },
});

// 8. 陸へ
SCENES.push({
  id: 'land',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e2 = cueE(2);
    let out = pondBg('pl', t, false);
    out += `<path d="M 1340 0 Q 1260 270 1330 540 T 1300 1080 L 1920 1080 L 1920 0 Z" fill="${TD.grass}"/><path d="M 1340 0 Q 1260 270 1330 540 T 1300 1080" fill="none" stroke="#e9dfb8" stroke-width="18"/>` + g(padLeaf(80, 160), { x: 300, y: 720 });
    const sw = prog(t, c0 + 0.3, c2 + 0.6 - c0 - 0.3), hopK = prog(t, c2 + 0.8, e2 - c2 - 1.2);
    const x = lerp(260, 1180, sw) + lerp(0, 440, hopK), onLand = hopK > 0.25;
    const kick = sw < 1 ? 0.5 + 0.5 * Math.sin(t * 5.5) : 0, jump = hopK > 0 && hopK < 1 ? Math.abs(Math.sin(hopK * Math.PI * 3)) : 0;
    out += `<ellipse cx="${f1(x)}" cy="${470 + (onLand ? 14 : 0)}" rx="${f1(70 - jump * 20)}" ry="${f1(60 - jump * 16)}" fill="#1e3d2a" opacity="${onLand ? 0.18 : 0}"/>`;
    out += `<g transform="translate(${f1(x)} ${f1(470 - jump * 10)}) rotate(90) scale(${f1(1.05 + jump * 0.18)})">${tad(t, { tail: lerp(0.3, 0.06, prog(t, c0, e2 - c0)), hind: 1, fl: 1, fr: 1, frog: lerp(0.75, 1, sw), kick, wag: 0.3 })}</g>`;
    out += pop(lab(0, 0, 'うしろあしで、ひらおよぎ みたいに およぐ', 1, { size: 44, col: C.blueUi }), t, cueF(0, 0.4), 700, 180, { end: c1 - 0.1 });
    if (t > c1 - 0.2 && t < c2 + 0.2) out += g(chipsRow([['えらで いき', C.blueUi], ['はいで いき', C.accent]], t, 660, 180, { start: c1 + 0.2, step: 1.3, size: 46, gap: 150 }) + g(arrowR(90), { x: 660, y: 180, o: prog(t, c1 + 1.0, 0.3) }), { o: 1 - prog(t, c2 - 0.2, 0.3) });
    out += pop(lab(0, 0, 'ヤマアカガエルの こガエル', 1, { size: 42, col: TD.frogD }), t, c2 + 0.3, 1560, 200);
    out += pop(lab(0, 0, 'からだの ながさ やく 2センチ', 1, { size: 42 }), t, cueF(2, 0.4), 1560, 290);
    out += topBadge();
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 0, [['きれて おちない', C.redUi], ['からだに すいとられる', C.accent], ['えいように なる', C.ochre]], { chipSize: 42 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const ic = (inner, bg = '#dff1ee') => `<circle r="58" fill="${bg}"/>` + inner;
      const items = [
        [ic(g(tad(0.3, { tail: 0.5, hind: 1, fl: 1, fr: 1, frog: 0.5, wag: 0.4 }), { y: -12, s: 0.36 })), 'いけや すいぞくかん、ずかんで しっぽの ながさを くらべる', C.ink, c1],
        [ic(g(tad(0.3, { tail: 0.6, hind: 1, fl: 1, wag: 0.4 }), { y: -12, s: 0.36 })), 'まえあしが ひだりだけ でて いる こは いるかな', C.ink, c2],
        [ic(g(eyeIcon(0.36), {}), '#fdeee9'), 'いきものは みるだけ。すくったら もとの ばしょへ', C.red, c3],
        [warnIcon(0.95), 'いけや かわには、かならず おとなと いっしょに', C.red, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1300, 52, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(110, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 320 + i * 138); });
      b += kidShow('K', t, 1740, 720, { s: 0.5, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'おたまじゃくしの しっぽは どこへ いくの？'); } });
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
