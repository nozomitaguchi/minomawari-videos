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
const TOPIC = 'ぬれた ふく';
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
// ぬれた服の色：すきとおった水でぬらしたのに、どうして色がこく見える？
// ---------- この動画の道具 ----------
const WD = { dry: '#a9c4da', wet: '#3f6f99', vivid: '#2f62a0', thread: '#4a86c5', threadD: '#2f62a0', water: '#bfe3f5', waterD: '#6fb4d8', air: '#ffffff',
  inL: '#f6b500', outL: '#ff9a2e', wall: '#fdf3df', table: '#e9d3ad', orange: '#f08a2c' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / Math.max(1, tw(str, size, w, 0.04))));
const f1 = v => Math.round(v * 10) / 10;
// Tシャツ（中心 0,0。はば 460、たかさ 410）。inner はシャツの形で切りぬかれる
const SHIRT_D = 'M -70 -200 Q 0 -150 70 -200 L 130 -200 L 230 -110 L 170 -40 L 120 -80 L 120 210 L -120 210 L -120 -80 L -170 -40 L -230 -110 L -130 -200 Z';
function shirt(id, col, inner = '') {
  const ln = mix(col, '#1e2d3d', 0.35);
  return `<clipPath id="${id}"><path d="${SHIRT_D}"/></clipPath><path d="${SHIRT_D}" fill="${col}"/><g clip-path="url(#${id})">${inner}</g>` +
    `<path d="${SHIRT_D}" fill="none" stroke="${ln}" stroke-width="8" stroke-linejoin="round"/><path d="M -70 -200 Q 0 -128 70 -200" fill="none" stroke="${ln}" stroke-width="8" stroke-linecap="round"/>`;
}
// しみ（ぬれたところ）。k=0〜1 で広がる
const BLOB = [[0, 0, 1], [-0.62, 0.18, 0.62], [0.58, -0.12, 0.66], [0.2, 0.62, 0.6], [-0.3, -0.55, 0.55], [0.7, 0.5, 0.42], [-0.72, -0.32, 0.4]];
const blot = (cx, cy, r, k, col, o = 1) => k <= 0 ? '' : BLOB.map(([dx, dy, s]) => `<circle cx="${f1(cx + dx * r * k)}" cy="${f1(cy + dy * r * k)}" r="${f1(r * s * k)}" fill="${col}" opacity="${o}"/>`).join('');
// コップ（中心 0,0。たかさ 400）。level=水の高さ 0〜1
function glass(level = 0.7, { id = 'gl' } = {}) {
  const d = 'M -150 -190 L 150 -190 L 118 190 Q 116 210 96 210 L -96 210 Q -116 210 -118 190 Z';
  const y = 205 - 380 * level;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><rect x="-160" y="${y}" width="320" height="420" fill="${WD.water}" opacity="0.75"/><rect x="-160" y="${y}" width="320" height="10" fill="#fff" opacity="0.7"/></g>` +
    `<path d="${d}" fill="#eaf4fa" fill-opacity="0.25" stroke="#8fb3c6" stroke-width="10" stroke-linejoin="round"/><path d="M -112 -150 L -86 170" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.9"/>`;
}
const drop = (x, y, s = 1, col = WD.waterD) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><path d="M 0 -34 Q 26 6 26 22 A 26 26 0 1 1 -26 22 Q -26 6 0 -34 Z" fill="${col}"/><ellipse cx="-9" cy="18" rx="6" ry="10" fill="#fff" opacity="0.7"/></g>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 L -3 9 L 12 -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// 折れ線の道のり。f=0〜1 の点、f までの線
function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function pcut(P, f) {
  let rest = plen(P) * clamp(f); const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (rest >= d) { out.push(P[i]); rest -= d; } else { const k = d ? rest / d : 0; out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; }
  }
  return out;
}
// 光のすじ。k=0〜1 でのびる。のびきったあとは、つぶが流れる
function ray(P, k, t, { col = WD.inL, w = 12, core = null, flow = true, o = 1, seed = 0 } = {}) {
  if (k <= 0 || o <= 0) return '';
  const Q = pcut(P, k), d = 'M ' + Q.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L '), h = Q[Q.length - 1];
  let out = `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
  if (core) out += `<path d="${d}" fill="none" stroke="${core}" stroke-width="${w * 0.42}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k < 1) out += `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="${w * 1.1}" fill="${core || '#fff6c9'}" stroke="${col}" stroke-width="4"/>`;
  else if (flow) for (let j = 0; j < 2; j++) { const q = pcut(P, (t * 0.45 + j / 2 + seed * 0.37) % 1).pop(); out += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${w * 0.55}" fill="${core || '#fff6c9'}" opacity="0.95"/>`; }
  return g(out, { o });
}
const spark = (x, y, k, col = WD.outL) => (k <= 0 || k >= 1) ? '' : `<circle cx="${x}" cy="${y}" r="${f1(10 + 34 * k)}" fill="none" stroke="${col}" stroke-width="6" opacity="${f1(1 - k)}"/>`;

// 布を横から見た絵（中心 0,0、1200×620）。water=水の深さ 0〜1（上からうまる）
const SEC = { W: 1200, H: 620, rows: [-220, -100, 20, 140, 260], r: 46 };
function section(id, { water = 0, white = false } = {}) {
  const { W, H, rows, r } = SEC;
  let o = `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30"/></clipPath><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="${WD.air}" filter="url(#shadow)"/><g clip-path="url(#${id})">`;
  if (water > 0) o += `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${f1(H * water)}" fill="${WD.water}"/>` + (water < 1 ? `<rect x="${-W / 2}" y="${f1(-H / 2 + H * water - 8)}" width="${W}" height="8" fill="${WD.waterD}" opacity="0.6"/>` : '');
  rows.forEach((y, j) => {
    for (let k = -5; k <= 5; k++) {
      const x = k * 130 + (j % 2 ? 65 : 0);
      o += white ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f1ea" stroke="#cfc9bc" stroke-width="5"/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" fill="${WD.thread}" stroke="${WD.threadD}" stroke-width="5"/><path d="M ${x - 26} ${y - 16} A 32 32 0 0 1 ${x - 6} ${y - 30}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/>`;
    }
  });
  return o + `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="none" stroke="${C.line}" stroke-width="6"/>`;
}
// かわいた布：さかい目ではね返る道
const DRYRAYS = [
  [[-440, -310], [-408, -262], [-400, -310]],
  [[-200, -310], [-195, -146], [-188, -310]],
  [[-45, -310], [-10, -265], [22, -310]],
  [[58, -310], [65, -146], [73, -310]],
  [[190, -310], [195, -146], [203, -310]],
  [[440, -310], [408, -262], [426, -310]],
];
// ぬれた布：おくまで進んで、糸（色のもと）にすいこまれる道
const WETRAYS = [
  [[-300, -310], [-285, -100], [-262, 20]],
  [[-80, -310], [-70, -100], [-66, 138]],
  [[120, -310], [127, -100], [131, 258]],
  [[330, -310], [326, -100], [324, 138]],
  [[480, -310], [505, -100], [518, 20]],
];
// 2つに分けた道（行き＝黄、帰り＝白っぽいオレンジ）
function bounce(P, t, t0, i, { dur = 0.7, o = 1 } = {}) {
  const kin = prog(t, t0, dur), kout = prog(t, t0 + dur, dur);
  return ray([P[0], P[1]], kin, t, { seed: i, o }) + ray([P[1], P[2]], kout, t, { col: WD.outL, core: '#fff', seed: i + 3, o }) + spark(P[1][0], P[1][1], prog(t, t0 + dur - 0.05, 0.6));
}
const arrowR = (x1, y1, x2, y2, col = C.ink, w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6; return `<path d="M ${x1} ${y1} L ${x2} ${y2} M ${f1(x2 - h * Math.cos(a - 0.5))} ${f1(y2 - h * Math.sin(a - 0.5))} L ${x2} ${y2} L ${f1(x2 - h * Math.cos(a + 0.5))} ${f1(y2 - h * Math.sin(a + 0.5))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const OPTS = [['①', ['みずで、ふくの いろが', 'とけて ひろがるから']], ['②', ['みずが すきまに はいって、', 'ひかりが はねかえりにくく なるから']], ['③', ['みずに、うすい いろが', 'ついているから']]];
const optText = (lines, x, size, w = 700) => lines.map((s, j) => text(x, 2 + (j - (lines.length - 1) / 2) * size * 1.22, s, { size, w, anchor: 'start' })).join('');

// 1. つかみ：水をこぼしたら、ぬれたところだけ こい
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4);
    let out = `<rect width="1920" height="1080" fill="${WD.wall}"/><rect y="800" width="1920" height="280" fill="${WD.table}"/>` + topBadge();
    const wetK = eo(prog(t, c0 + 2.0, 1.8)), dark = prog(t, c0 + 2.3, 1.4);
    out += g(shirt('hs', WD.dry, blot(10, 20, 105, wetK, mix(WD.dry, WD.wet, dark))), { x: 680, y: 520, s: 1.3 });
    // コップがかたむいて、水がこぼれる
    const gO = win(t, 0.3, c1 - 0.3, 0.4);
    if (gO > 0) {
      const tilt = eio(prog(t, c0 + 0.9, 0.8)) * (1 - eio(prog(t, c0 + 3.2, 0.7)));
      out += g(glass(lerp(0.7, 0.3, prog(t, c0 + 1.5, 1.4)), { id: 'hg' }), { x: 420, y: 250, s: 0.55, r: tilt * 72, o: gO });
      for (let i = 0; i < 7; i++) {
        const a = (t - (c0 + 1.5 + i * 0.2)) / 0.5;
        if (a > 0 && a < 1) out += drop(lerp(520, 680, a), lerp(200, 520, a * a), 0.8);
      }
    }
    const rk = win(t, c1 + 0.5, c3 - 0.2, 0.4);
    if (rk > 0) out += `<circle cx="693" cy="546" r="196" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="22 16" stroke-dashoffset="${f1(-t * 30)}" opacity="${rk}"/>`;
    out += pop(badge('ぬれた ところだけ こい', { fill: WD.vivid, size: 44 }), t, c1 + 0.3, 680, 190);
    out += kidShow('S', t, 1480, 846, { s: 0.55, start: 0.3, n: 0, look: [-8, -2] });
    out += kidShow('B', t, 1700, 846, { s: 0.55, start: 0.5, n: 1, look: [-8, -2], bubble: false });
    // コップの水は すきとおっている
    const cO = prog(t, c3 - 0.1, 0.4);
    if (cO > 0) {
      let c = card(640, 340) + g(glass(0.7, { id: 'hg2' }), { x: -190, y: 0, s: 0.6 });
      c += ctext(100, -80, 'コップの みず', { size: 42, w: 900 }) + ctext(100, -14, 'すきとおっている', { size: 40, w: 700 });
      c += pop(badge('いろは ない', { fill: C.blueUi, size: 40 }), t, c3 + 2.4, 100, 82);
      out += g(c, { x: 1560, y: 300, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    out += pop(ctext(0, 0, '？', { size: 180, w: 900, fill: C.ochre }), t, c4 + 1.2, 1100, 330);
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">すきとおった 水なのに、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ぬれると どうして <tspan fill="${WD.vivid}">こく</tspan> 見える？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(shirt('ht1', WD.dry), { x: -200, s: 0.42 }) + arrowR(-60, 0, 60, 0, C.ochre, 12) + g(shirt('ht2', WD.dry, blot(10, 20, 105, 1, WD.wet)), { x: 200, s: 0.42 }), t, t0 + 1.8, 960, 850);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうしてだと おもう？', { size: 80, w: 900 }), t, 0.3, 880, 210);
    const cur = curLine();
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-540" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-540, 3, n, { size: 50, w: 900, fill: '#fff' }) + optText(s, -466, 46), t, cue(i + 1) - 0.2, 880, 390 + i * 166);
    });
    out += kidShow('S', t, 1770, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    out += pop(g(shirt('gs', WD.dry, blot(10, 20, 105, 1, WD.wet)), { s: 0.5 }), t, cue(0) + 0.6, 1700, 300);
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1590, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 説明の場面の上の見出し
const capBadge = (t, s, st, en, col = C.blueUi) => { const o = win(t, st, en, 0.3); return o <= 0 ? '' : g(badge(s, { fill: col, size: Math.min(42, fit(s, 1040, 42)) }), { x: 1260, y: 120, o }); };
const PX = 1260, PY = 490;

// 3. かわいた布の中は、空気のすき間だらけ
function weave() {
  const { W, H } = SEC;
  let o = `<clipPath id="wvc"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30"/></clipPath><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="${WD.air}" filter="url(#shadow)"/><g clip-path="url(#wvc)">`;
  const v = '#4a86c5', h = '#7fb0e0', e = WD.threadD;
  for (let i = 0; i < 12; i++) o += `<rect x="${-600 + i * 100 + 12}" y="-320" width="76" height="640" fill="${v}" stroke="${e}" stroke-width="4"/>`;
  for (let j = 0; j < 7; j++) o += `<rect x="-610" y="${-310 + j * 100 + 12}" width="1220" height="76" fill="${h}" stroke="${e}" stroke-width="4"/>`;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2 === 0) o += `<rect x="${-600 + i * 100 + 12}" y="${-310 + j * 100 + 4}" width="76" height="92" fill="${v}"/><path d="M ${-600 + i * 100 + 12} ${-310 + j * 100 + 4} v 92 M ${-600 + i * 100 + 88} ${-310 + j * 100 + 4} v 92" stroke="${e}" stroke-width="4"/>`;
  return o + `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="none" stroke="${C.line}" stroke-width="6"/>`;
}
SCENES.push({
  id: 'dry',
  draw(t) {
    const c = [0, 1, 2, 3, 4, 5].map(cue);
    let out = paperBg() + topBadge();
    // 左：シャツ（ここを大きくする）
    const sO = 1 - prog(t, c[4] - 0.4, 0.4);
    if (sO > 0) {
      let s = g(shirt('ds', WD.dry), { x: 340, y: 340, s: 0.8 }) + `<rect x="300" y="330" width="80" height="80" rx="10" fill="none" stroke="${C.ochre}" stroke-width="8"/>`;
      s += `<path d="M 380 330 L 660 180 M 380 410 L 660 800" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="14 12" opacity="${prog(t, 0.5, 0.5)}"/>`;
      s += ctext(340, 560, 'かわいた シャツ', { size: 40, w: 900 }) + g(ctext(340, 620, 'おおきく すると…', { size: 34, w: 700, fill: C.muted }), { o: prog(t, 0.6, 0.4) });
      out += g(s, { o: sO });
    }
    // 右：上から見た布 → 横から見た布
    const sec = prog(t, c[1] - 0.3, 0.6);
    if (sec < 1) out += g(weave(), { x: PX, y: PY, o: prog(t, 0.2, 0.4) });
    if (sec > 0) {
      let p = section('dsec');
      // いと・すき間の名前
      const lO = win(t, c[1] + 1.0, c[2] - 0.2, 0.3);
      if (lO > 0) {
        p += g(`<path d="M -325 186 L -300 258" stroke="${C.ink}" stroke-width="5"/>` + g(badge('いと', { fill: WD.vivid, size: 36 }), { x: -300, y: 262 }) +
          `<circle cx="130" cy="92" r="18" fill="none" stroke="${C.ochre}" stroke-width="6"/><path d="M 136 110 L 180 240" stroke="${C.ochre}" stroke-width="5"/>` + g(badge('くうきの すきま', { fill: C.ochre, size: 36 }), { x: 190, y: 262 }), { o: lO });
        for (let k = -4; k <= 4; k++) p += `<circle cx="${k * 130 + 65}" cy="-160" r="${f1(13 + Math.sin(t * 4 + k) * 3)}" fill="none" stroke="${C.ochre}" stroke-width="5" opacity="${lO * 0.8}"/>`;
      }
      DRYRAYS.forEach((P, i) => { p += bounce(P, t, c[2] + 0.5 + i * 0.6, i); });
      out += g(p, { x: PX, y: PY, o: sec });
    }
    out += capBadge(t, 'ぬのは、ほそい いとが おりあわさって できている', c[0] + 0.2, c[1] - 0.3, WD.vivid);
    out += capBadge(t, 'いとの あいだは、くうきの すきま', c[1] + 0.1, c[2] - 0.2, C.ochre);
    out += capBadge(t, 'さかいめで、ひかりが すこしずつ はねかえる', c[2], c[3] - 0.2, '#d4761a');
    out += capBadge(t, 'しろっぽい ひかりが、たくさん めに もどる', c[3], 999, '#d4761a');
    // 左：しろっぽい あお
    const eO = prog(t, c[4] - 0.1, 0.5);
    if (eO > 0) {
      let e = card(540, 380) + ctext(0, -140, 'かわいた シャツの いろ', { size: 38, w: 900 });
      const cir = (x, col, lab, st) => pop(`<circle r="56" fill="${col}" stroke="#b9c4cc" stroke-width="5"/>` + lab.map((q, j) => ctext(0, 92 + j * 40, q, { size: 34, w: 900 })).join(''), t, st, x, -30);
      e += cir(-180, WD.vivid, ['あお'], c[4] + 0.6) + pop(ctext(0, 0, '＋', { size: 50, w: 900 }), t, c[4] + 1.2, -90, -30) + cir(0, '#ffffff', ['しろ'], c[4] + 1.4) +
        pop(ctext(0, 0, '＝', { size: 50, w: 900 }), t, c[4] + 2.6, 90, -30) + cir(180, WD.dry, ['しろっぽい', 'あお'], c[4] + 2.8);
      out += g(e, { x: 340, y: 350, o: eO });
      out += kidShow('B', t, 330, 834, { s: 0.5, start: c[4] + 2.0, n: 0, bubble: false, look: [8, -6] });
      out += talkBubble('B', 340, 592, 332, 646, 38);
    }
    return out;
  },
});

// 4. 水がすき間をうめると、はね返りがへる
SCENES.push({
  id: 'wet',
  draw(t) {
    const c = [0, 1, 2, 3, 4].map(cue);
    let out = paperBg() + topBadge();
    const water = eio(prog(t, c[0] + 0.5, 3.2));
    let p = section('wsec', { water });
    // おくで すいこまれる（糸が こくなる）
    WETRAYS.forEach((P, i) => {
      const st = c[3] + 0.4 + i * 0.45, ak = prog(t, st + 0.9, 0.8);
      if (ak > 0) p += `<circle cx="${P[2][0]}" cy="${P[2][1]}" r="${f1(46 + Math.sin(ak * Math.PI) * 10)}" fill="#163f78" opacity="${f1(0.75 * ak)}"/>`;
    });
    WETRAYS.forEach((P, i) => {
      p += ray([P[0], P[1]], prog(t, c[2] + 0.4 + i * 0.35, 0.8), t, { seed: i, flow: t < c[3] });
      const st = c[3] + 0.4 + i * 0.45;
      p += ray([P[1], P[2]], prog(t, st, 0.9), t, { seed: i + 2, flow: false });
      if (t > st + 0.9) for (let j = 0; j < 2; j++) { const q = pcut(P, (t * 0.4 + j / 2 + i * 0.37) % 1).pop(); p += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6.6" fill="#fff6c9" opacity="0.95"/>`; }
      p += spark(P[2][0], P[2][1], prog(t, st + 0.9, 0.7), '#fff6c9');
    });
    // もどる光は すこしだけ
    p += bounce(DRYRAYS[3], t, c[4] + 0.4, 9);
    const lO = win(t, c[3] + 2.6, c[4] - 0.2, 0.3);
    if (lO > 0) p += g(`<path d="M -262 70 L -300 232" stroke="${C.ink}" stroke-width="5"/>` + g(badge('いろの もと', { fill: '#163f78', size: 36 }), { x: -330, y: 262 }), { o: lO });
    out += g(p, { x: PX, y: PY });
    // 水のしずく
    for (let i = 0; i < 3; i++) { const a = (t - (c[0] + 0.1 + i * 0.25)) / 0.5; if (a > 0 && a < 1) out += drop(PX - 200 + i * 200, lerp(60, 190, a * a), 0.8); }
    out += capBadge(t, 'すきまが、くうきの かわりに みずで うまる', c[0] + 0.7, c[1] - 0.2);
    out += capBadge(t, 'いとと みずは、ひかりの すすみかたが にている', c[1], c[2] - 0.2);
    out += capBadge(t, 'さかいめで はねかえる ひかりが へる', c[2], c[3] - 0.2, '#d4761a');
    out += capBadge(t, 'ひかりは おくへ。いろの もとに すいこまれる', c[3], c[4] - 0.2, '#163f78');
    out += capBadge(t, 'めに もどる ひかりが へる → こく みえる', c[4], 999, WD.vivid);
    const s0 = 1 - prog(t, c[1] - 0.5, 0.4);
    if (s0 > 0) out += g(g(shirt('wsh0', WD.dry, blot(10, 20, 105, water, mix(WD.dry, WD.wet, water))), { x: 340, y: 380, s: 0.85 }) + ctext(340, 610, 'みずが しみこむ', { size: 40, w: 900 }), { o: s0 * prog(t, 0.2, 0.4) });
    // 左：くらべ
    const pO = win(t, c[1] - 0.1, c[4] - 0.3, 0.4);
    if (pO > 0) {
      let q = card(520, 400) + ctext(0, -150, 'ひかりの すすみかた', { size: 36, w: 900 });
      const th = x => `<circle cx="${x}" cy="0" r="40" fill="${WD.thread}" stroke="${WD.threadD}" stroke-width="5"/>`;
      const sq = (x, col) => `<rect x="${x - 40}" y="-40" width="80" height="80" rx="12" fill="${col}" stroke="#9db4c4" stroke-width="5"/>`;
      q += pop(th(-180) + sq(-80, '#fff') + ctext(-180, 62, 'いと', { size: 28, w: 900 }) + ctext(-80, 62, 'くうき', { size: 28, w: 900 }) + ctext(110, 0, 'ちがう', { size: 44, w: 900, fill: C.redUi }), t, c[1] + 2.0, 0, -50);
      q += pop(th(-180) + sq(-80, WD.water) + ctext(-180, 62, 'いと', { size: 28, w: 900 }) + ctext(-80, 62, 'みず', { size: 28, w: 900 }) + ctext(110, 0, 'にている', { size: 44, w: 900, fill: C.blueUi }), t, c[1] + 0.6, 0, 90);
      out += g(q, { x: 340, y: 400, o: pO });
    }
    const sO = prog(t, c[4] - 0.1, 0.5);
    if (sO > 0) {
      out += g(g(shirt('wsh', WD.dry, blot(10, 20, 105, 1, WD.wet)), { x: 340, y: 380, s: 0.85 }), { o: sO });
      out += pop(badge('こく みえる', { fill: WD.vivid, size: 44 }), t, c[4] + 2.2, 340, 620);
    }
    return out;
  },
});

// 5. あざやかにもなる。かわけば もどる
SCENES.push({
  id: 'vivid',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const wetK = eio(prog(t, c0 + 0.7, 1.6)), back2 = eio(prog(t, c2 + 2.0, 3.4));
    const col = mix(WD.dry, WD.vivid, wetK * (1 - back2));
    out += g(shirt('v1', WD.dry), { x: 520, y: 470, s: 1.05 }) + g(shirt('v2', col), { x: 1400, y: 470, s: 1.05 });
    out += g(badge('かわいた', { fill: '#7f95a6', size: 40 }), { x: 520, y: 190 });
    out += g(badge('ぬれた', { fill: WD.vivid, size: 40 }), { x: 1400, y: 190, o: Math.min(prog(t, c0 + 0.9, 0.4), 1 - prog(t, c2 + 3.2, 0.5)) });
    out += g(badge('かわいた', { fill: '#7f95a6', size: 40 }), { x: 1400, y: 190, o: prog(t, c2 + 3.8, 0.5) });
    for (let i = 0; i < 4; i++) { const a = (t - (c0 + 0.1 + i * 0.16)) / 0.5; if (a > 0 && a < 1) out += drop(1340 + i * 40, lerp(120, 400, a * a), 0.9); }
    // 白っぽさが とれていく
    for (let i = 0; i < 16; i++) {
      const a = (t - (c0 + 1.0 + i * 0.13)) / 1.8;
      if (a > 0 && a < 1) out += `<circle cx="${f1(1400 + (rnd(i, 1) - 0.5) * 230)}" cy="${f1(500 + (rnd(i, 2) - 0.5) * 300 - a * 190)}" r="${f1(15 - a * 5)}" fill="#fff" stroke="#c6d3dd" stroke-width="3" opacity="${f1(1 - a)}"/>`;
    }
    out += pop(badge('しろっぽさが とれる', { fill: C.ochre, size: 42 }), t, c0 + 1.6, 960, 190, { end: c1 + 0.3 });
    const l1 = Math.min(prog(t, c1 + 0.3, 0.4), 1), l2 = Math.min(prog(t, c1 + 1.9, 0.4), 1 - prog(t, c2 + 2.0, 0.5));
    out += g(ctext(520, 770, 'しろっぽい あお', { size: 56, w: 900, fill: '#6f8ba3' }), { o: l1 });
    out += g(ctext(1400, 770, 'ただの あお', { size: 56, w: 900, fill: WD.vivid }), { o: l2 });
    out += g(arrowR(800, 470, 1110, 470, C.ochre, 14), { o: Math.min(prog(t, c1 + 1.2, 0.4), 1 - prog(t, c2 + 0.2, 0.4)) });
    // かわくと もとの色
    out += pop(sunDisc(0, 0, 60, 0.15), t, c2 + 1.4, 960, 300);
    for (let i = 0; i < 5; i++) {
      const a = ((t - c2 - 2.0) * 0.5 + i / 5) % 1, on = Math.min(prog(t, c2 + 2.0, 0.4), 1 - prog(t, c2 + 5.2, 0.6));
      if (on > 0 && t > c2 + 2.0) out += `<path d="M ${1280 + i * 60} ${f1(160 - a * 70)} q 12 -12 0 -24 t 0 -24" fill="none" stroke="#9fc4d8" stroke-width="7" stroke-linecap="round" opacity="${f1(on * Math.sin(a * Math.PI) * 0.9)}"/>`;
    }
    out += pop(badge('かわくと もとの いろ', { fill: C.accent, size: 42 }), t, c2 + 4.2, 1400, 770);
    return out;
  },
});

// 6. 白い服は、こくならずに すける
const starD = (R, r) => 'M ' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return f1(Math.cos(a) * q) + ' ' + f1(Math.sin(a) * q); }).join(' L ') + ' Z';
SCENES.push({
  id: 'white',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${WD.wall}"/><rect y="800" width="1920" height="280" fill="${WD.table}"/>` + topBadge();
    const SX = 800, SY = 510, S = 1.3;
    const star = `<path d="${starD(118, 52)}" fill="${WD.orange}" stroke="#c96a14" stroke-width="6" stroke-linejoin="round" transform="translate(0 34)"/>`;
    out += g(star, { x: SX, y: SY, s: S });
    const lab = win(t, 0.4, c0 + 1.6, 0.3);
    out += g(`<path d="M 420 520 L 600 540" stroke="${C.ink}" stroke-width="5"/>` + g(badge('オレンジの かみ', { fill: '#c96a14', size: 38 }), { x: 300, y: 520 }), { o: lab });
    const dn = eo(prog(t, c0 + 1.2, 1.0)), bk = eo(prog(t, c2 + 0.9, 1.8));
    let inner = '';
    if (bk > 0) inner = `<clipPath id="wbl">${blot(6, 40, 104, bk, '#000')}</clipPath>` + blot(6, 40, 104, bk, '#dfe6ea') + `<g clip-path="url(#wbl)" opacity="0.72">${star}</g>`;
    out += g(shirt('wh', '#fbfaf5', inner), { x: SX, y: lerp(-420, SY, dn), s: S });
    out += pop(ctext(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), t, c0 + 2.6, 1210, 330, { end: c1 - 0.1 });
    for (let i = 0; i < 4; i++) { const a = (t - (c2 + 0.2 + i * 0.15)) / 0.5; if (a > 0 && a < 1) out += drop(SX - 40 + i * 30, lerp(120, 500, a * a), 0.9); }
    // 白い布には 色のもとが ほとんどない
    const iO = prog(t, c1, 0.4);
    if (iO > 0) {
      let q = card(540, 290, { fill: '#eef3f6' });
      for (let j = 0; j < 2; j++) for (let k = -2; k <= 2; k++) { const x = k * 92 + (j ? 46 : 0); if (Math.abs(x) < 230) q += `<circle cx="${x}" cy="${-78 + j * 82}" r="34" fill="#fbfaf5" stroke="#bdb7aa" stroke-width="5"/>`; }
      q += ctext(0, 96, 'いろの もとが ほとんど ない', { size: 32, w: 900 });
      out += g(q, { x: 1560, y: 325, o: iO, s: lerp(0.95, 1, eo(iO)) });
    }
    out += pop(badge('こく ならずに、すけて みえる', { fill: '#c96a14', size: 44 }), t, c2 + 2.6, 800, 180);
    out += kidShow('S', t, 1590, 846, { s: 0.46, start: c2 + 1.4, n: 0, look: [-8, -2] });
    return out;
  },
});

// 7. 服だけじゃない：砂・コンクリート。まだ研究が必要
function halfCard(id, title, dryC, wetC, k, dots) {
  let o = card(680, 400) + `<clipPath id="${id}"><rect x="-300" y="-150" width="600" height="250" rx="18"/></clipPath><g clip-path="url(#${id})"><rect x="-300" y="-150" width="600" height="250" fill="${dryC}"/><rect x="${f1(300 - 300 * k)}" y="-150" width="${f1(300 * k)}" height="250" fill="${wetC}"/>`;
  for (let i = 0; i < 46; i++) { const x = -290 + rnd(i, 21) * 580, y = -140 + rnd(i, 22) * 230; o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3 + rnd(i, 23) * 4)}" fill="${dots}" opacity="0.35"/>`; }
  o += `</g>` + ctext(-150, 142, 'かわいた', { size: 36, w: 900 }) + g(ctext(150, 142, 'ぬれた', { size: 36, w: 900, fill: C.blueUi }), { o: k });
  return o + g(badge(title, { fill: C.ink, size: 38 }), { y: -200 });
}
SCENES.push({
  id: 'more',
  draw(t) {
    const c = [0, 1, 2, 3].map(cue);
    let out = paperBg() + topBadge();
    const a = 1 - prog(t, c[1] - 0.5, 0.4);
    if (a > 0) out += g(g(shirt('ms', WD.dry, blot(10, 20, 105, 1, WD.wet)), { x: 960, y: 500, s: 1.0 }) + pop(ctext(0, 0, 'だけじゃ ない！', { size: 64, w: 900, fill: C.ochre }), t, c[0] + 1.6, 960, 790), { o: a });
    out += capBadge(t, 'ぬれると こく みえるのは、ふくだけじゃ ない', c[0] + 0.2, c[1] - 0.4).replace('translate(1260 120)', 'translate(960 150)');
    const b = prog(t, c[1] - 0.2, 0.4);
    if (b > 0) {
      const rain = (x, st) => { let o = ''; for (let i = 0; i < 4; i++) { const q = (t - (st + i * 0.15)) / 0.5; if (q > 0 && q < 1) o += drop(x + i * 50, lerp(120, 330, q * q), 0.8); } return o; };
      out += pop(halfCard('mc1', 'すな', '#ead9ae', '#b0915c', eo(prog(t, c[1] + 0.9, 1.0)), '#7a6033'), t, c[1] + 0.1, 500, 440) + rain(580, c[1] + 0.5);
      out += pop(halfCard('mc2', 'コンクリート', '#cfcfc9', '#868682', eo(prog(t, c[1] + 2.9, 1.0)), '#4f4f4c'), t, c[1] + 2.1, 1400, 440) + rain(1480, c[1] + 2.5);
      // 砂のはね返り：ぬれると およそ半分
      const bO = prog(t, c[2], 0.4);
      if (bO > 0) {
        const k1 = eo(prog(t, c[2] + 0.5, 0.9)), k2 = eo(prog(t, c[2] + 1.6, 0.9));
        let q = ctext(0, -82, 'すなが はねかえす ひかり', { size: 32, w: 900, fill: C.muted });
        q += text(-150, -30, 'かわいた', { size: 34, w: 900, anchor: 'end' }) + `<rect x="-130" y="-50" width="${f1(380 * k1)}" height="40" rx="20" fill="${WD.outL}"/>`;
        q += text(-150, 30, 'ぬれた', { size: 34, w: 900, anchor: 'end', fill: C.blueUi }) + `<rect x="-130" y="10" width="${f1(190 * k2)}" height="40" rx="20" fill="#c9742a"/>`;
        q += pop(badge('およそ はんぶん', { fill: C.ochre, size: 32 }), t, c[2] + 2.8, 210, 32);
        out += g(q, { x: 500, y: 750, o: bO });
      }
      const kO = prog(t, c[3], 0.4);
      if (kO > 0) {
        out += pop(badge('ふくの ぬのは、まだ けんきゅうが ひつよう', { fill: C.accent, size: 34 }), t, c[3] + 1.2, 1300, 730);
        out += kidShow('K', t, 1770, 846, { s: 0.5, start: c[3] + 0.3, n: 0, bubble: false });
      }
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const AX = 960, AY = 440, NX = -540;
      let a = pop(card(1240, 190) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + optText(OPTS[1][1], NX + 80, 50, 900), t, 0.15, AX, AY);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: AX + NX, y: AY, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['すきまに みずが はいる', C.blueUi], ['ひかりが おくまで すすむ', '#d4761a'], ['いろの もとに すいこまれる', WD.vivid]], t, 960, 680, { start: 2.6, step: 0.9, size: 36, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'いろの ハンカチを はんぶん ぬらして、くらべる', C.ink, c1],
        [okIcon(), 'しろい ハンカチを、いろがみの うえで ぬらす', C.ink, c2],
        [warnIcon(0.5), 'みずは おとなと、こぼしても いい ばしょで', C.red, c3],
        [warnIcon(0.5), 'こぼれた みずは、すぐに ふく', C.red, c4],
      ];
      const isz = Math.min(...items.map(it => fit(it[1], 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 320 + i * 120); });
      let p = card(560, 580);
      const cap = (s, col = C.ink) => ctext(0, 232, s, { size: fit(s, 500, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const k = eo(prog(t, c1 + 1.6, 1.2));
        p += g(`<rect x="-170" y="-210" width="340" height="340" rx="14" fill="${WD.dry}"/><rect x="${f1(170 - 170 * k)}" y="-210" width="${f1(170 * k)}" height="340" fill="${WD.vivid}"/><rect x="-170" y="-210" width="340" height="340" rx="14" fill="none" stroke="#5b7f9c" stroke-width="7"/>` +
          ctext(-85, 162, 'かわいた', { size: 30, w: 900 }) + g(ctext(85, 162, 'ぬれた', { size: 30, w: 900, fill: C.blueUi }), { o: k }) + cap('はんぶん だけ ぬらす'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const k = eo(prog(t, c2 + 2.0, 1.4));
        p += g(`<rect x="-200" y="-230" width="400" height="400" rx="10" fill="${WD.orange}"/>` + `<clipPath id="lkb">${blot(0, -30, 80, k, '#000')}</clipPath><rect x="-130" y="-160" width="260" height="260" rx="10" fill="#fbfaf5" stroke="#bdb7aa" stroke-width="6"/><g clip-path="url(#lkb)"><rect x="-130" y="-160" width="260" height="260" fill="${WD.orange}" opacity="0.7"/></g>` + cap('したの いろが すける？'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) p += g(`<rect x="-210" y="60" width="420" height="50" rx="16" fill="#c9b48c" stroke="#9a8257" stroke-width="6"/>` + g(glass(0.6, { id: 'lkg' }), { x: -80, y: -70, s: 0.6 }) + `<rect x="60" y="-40" width="130" height="100" rx="10" fill="${WD.dry}" stroke="#5b7f9c" stroke-width="6"/>` + g(warnIcon(0.9), { x: 150, y: -160 }) + cap('おとなと いっしょに', C.red), { o: p3 });
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        const wx = Math.sin(t * 3) * 70, dry = prog(t, c4 + 0.8, 2.6);
        p += g(`<rect x="-250" y="70" width="500" height="20" fill="${WD.table}"/><ellipse cx="0" cy="60" rx="${f1(190 * (1 - dry * 0.75))}" ry="${f1(34 * (1 - dry * 0.6))}" fill="${WD.water}" stroke="${WD.waterD}" stroke-width="5"/>` +
          `<g transform="translate(${f1(wx)} 10)"><rect x="-90" y="-36" width="180" height="76" rx="16" fill="#f4e7a8" stroke="#b89d3c" stroke-width="6"/><path d="M -50 -36 v 76 M 0 -36 v 76 M 50 -36 v 76" stroke="#b89d3c" stroke-width="4" opacity="0.6"/></g>` + g(warnIcon(0.9), { x: 0, y: -150 }) + cap('すぐに ふく', C.red), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1590, 500);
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
    const pg = '「すきとおった みずで ぬらしたのに、ふくの いろが こく みえるのは どうして？」へ';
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
