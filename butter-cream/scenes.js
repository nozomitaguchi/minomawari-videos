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
const TOPIC = 'バター';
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
// ---------- バター の道具 ----------
const BT = {
  room: '#fdf1dc', counter: '#e7cfa6', counterDk: '#bf9f6f', cream: '#fffdf2', creamSh: '#e6dcc0', milk: '#f6f1e2', milkDk: '#d8cfb6',
  fat: '#fff0bd', fatDk: '#e8b63a', mem: '#e2813a', butter: '#f8d24e', butterDk: '#cf9a1c', glass: '#eaf5f8', glassDk: '#4d8fb0',
  air: '#ffffff', airDk: '#7fb6d6', water: '#d9eaf3', lid: '#e0624d', lidDk: '#a83f2f', skin: '#f6cfa8', skinDk: '#d9a273', grass: '#57a84a', grassDk: '#2f7a34',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const roomBg = () => `<rect width="1920" height="1080" fill="${BT.room}"/>`;
const counter = (y = 760) => `<rect y="${y}" width="1920" height="${1080 - y}" fill="${BT.counter}"/><rect y="${y}" width="1920" height="12" fill="${BT.counterDk}" opacity="0.6"/>`;
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const ramp = (t, segs) => { let v = segs[0][2]; for (const [a, b, v0, v1] of segs) if (t >= a) v = lerp(v0, v1, eio(prog(t, a, b - a))); return v; };

// ---- いれもの（げんてん＝そこの まんなか） ----
const jarG = (id, inner) => `<clipPath id="${id}"><rect x="-104" y="-294" width="208" height="288" rx="24"/></clipPath>` +
  `<rect x="-110" y="-300" width="220" height="300" rx="30" fill="${BT.glass}"/><g clip-path="url(#${id})">${inner}</g>` +
  `<rect x="-110" y="-300" width="220" height="300" rx="30" fill="none" stroke="${BT.glassDk}" stroke-width="8"/>` +
  `<path d="M -84 -262 L -84 -90" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.7"/>` +
  `<rect x="-90" y="-350" width="180" height="56" rx="12" fill="${BT.lid}" stroke="${BT.lidDk}" stroke-width="6"/>`;
// なかみ：クリーム（lv=たかさ 0〜1、w=なみ）
const creamIn = (lv = 0.5, w = 0, ph = 0) => { const y = -288 * lv; return `<path d="M -110 ${F1(y + Math.sin(ph) * w)} Q -55 ${F1(y - Math.cos(ph) * w * 1.6)} 0 ${F1(y + Math.sin(ph + 1) * w)} T 110 ${F1(y - Math.sin(ph) * w)} L 110 0 L -110 0 Z" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="6"/>`; };
// なかみ：ふわふわの あわ
const foamIn = (lv = 0.85) => { const y = -288 * lv; let s = `<rect x="-110" y="${F1(y)}" width="220" height="${F1(-y)}" fill="${BT.cream}"/>`;
  [-88, -44, 0, 44, 88].forEach((x, i) => { s += `<circle cx="${x}" cy="${F1(y + (i % 2) * 6)}" r="30" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="5"/>`; });
  s += `<rect x="-110" y="${F1(y + 8)}" width="220" height="${F1(-y)}" fill="${BT.cream}"/>`;
  [[-60, 0.3, 13], [10, 0.5, 10], [56, 0.25, 15], [-20, 0.72, 12], [66, 0.7, 9], [-74, 0.8, 8]].forEach(([x, f, r]) => { s += `<circle cx="${x}" cy="${F1(y * (1 - f))}" r="${r}" fill="none" stroke="${BT.creamSh}" stroke-width="4"/>`; });
  return s; };
// なかみ：きいろい かたまりと しろい えき（k=0 ばらばらの つぶ → 1 ひとかたまり）
const GR = [[-52, -52, 30], [0, -40, 34], [50, -50, 30], [-30, -92, 30], [26, -96, 32], [-4, -134, 26], [-66, -98, 22], [66, -92, 22]];
const GR0 = [[-70, -40], [-10, -150], [64, -60], [-56, -190], [40, -210], [0, -90], [-78, -120], [74, -150]];
const butterIn = (k = 1, t = 0) => { let s = `<rect x="-110" y="-120" width="220" height="120" fill="${BT.milk}"/><line x1="-110" y1="-120" x2="110" y2="-120" stroke="${BT.milkDk}" stroke-width="6"/>`;
  const P = GR.map(([x, y, r], i) => [lerp(GR0[i][0] + Math.sin(t * 2 + i) * 6 * (1 - k), x, k), lerp(GR0[i][1] * 0.52 - 14, y, k), r]);
  P.forEach(([x, y, r]) => { s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${r + 5}" fill="${BT.butterDk}"/>`; });
  P.forEach(([x, y, r]) => { s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${r}" fill="${BT.butter}"/>`; });
  P.forEach(([x, y, r]) => { s += `<circle cx="${F1(x - r * 0.3)}" cy="${F1(y - r * 0.35)}" r="${F1(r * 0.22)}" fill="#fff" opacity="0.6"/>`; });
  return s; };
// ---- おおきくして みた ところ ----
const zoomView = (id, cx, cy, R, inner) => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${R}" fill="${BT.water}"/><g clip-path="url(#${id})"><g transform="translate(${cx} ${cy})">${inner}</g></g><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${BT.glassDk}" stroke-width="14"/>`;
const glob = (x, y, r, mem = 1, dash = 0, fill = BT.fat) => `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${fill}"/>` +
  (mem > 0 ? `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="none" stroke="${BT.mem}" stroke-width="${F1(r * 0.2)}" opacity="${F1(mem)}"${dash > 0 ? ` stroke-dasharray="${F1(r * (1.2 - dash * 0.8))} ${F1(r * dash * 0.9)}"` : ''}/>` : '') +
  `<circle cx="${F1(x - r * 0.3)}" cy="${F1(y - r * 0.32)}" r="${F1(r * 0.2)}" fill="#fff" opacity="0.75"/>`;
const GP = [[-210, -150], [-90, -205], [40, -190], [170, -150], [-235, -20], [-120, -60], [10, -70], [135, -30], [240, 20], [-200, 110], [-70, 70], [60, 60], [175, 125], [-110, 205], [20, 190], [125, 235]];
const GRr = i => 30 + rnd(i, 4) * 9;
const drift = (i, t, a = 1) => [GP[i][0] + Math.sin(t * 0.8 + i * 1.3) * 10 * a, GP[i][1] + Math.cos(t * 0.7 + i * 2.1) * 8 * a];
// あわと、そのまわりに ならぶ つぶ
const AB = [[-125, -85, 100], [120, 55, 108], [-105, 200, 58]];
const AOF = [[0, 6], [6, 7], [13, 3]];
const onBub = i => { const b = i < 6 ? 0 : i < 13 ? 1 : 2, [cx, cy, R] = AB[b], [i0, n] = AOF[b], a = (i - i0) / n * Math.PI * 2 + b * 0.5 + 0.3, rr = R + 20; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; };
const airBub = (x, y, r, o = 1) => r < 2 ? '' : `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${BT.air}" stroke="${BT.airDk}" stroke-width="7" opacity="${F1(o)}"/><path d="M ${F1(x - r * 0.6)} ${F1(y - r * 0.2)} A ${F1(r * 0.65)} ${F1(r * 0.65)} 0 0 1 ${F1(x - r * 0.15)} ${F1(y - r * 0.62)}" fill="none" stroke="${BT.airDk}" stroke-width="6" stroke-linecap="round" opacity="${F1(o * 0.5)}"/>`;
// くっついた かたまり
const CL = [[-93, -93], [-31, -93], [31, -93], [93, -93], [-124, -39], [-62, -39], [0, -39], [62, -39], [124, -39], [-93, 15], [-31, 15], [31, 15], [93, 15], [-62, 69], [0, 69], [62, 69]];
// おおきな つぶ 1こ（crack=まくの さけめ、leak=もれた あぶら、cryst=けっしょう、poke=つきやぶる、dots=きいろの もと）
const CRY = [[-0.45, -0.3, 30, 0.3], [-0.1, 0.42, -40, 0.34], [-0.5, 0.25, 80, 0.24], [0.1, -0.5, -15, 0.3], [0.05, -0.02, 55, 0.26]];
const crystal = (x, y, a, l, s = 1) => g(`<path d="M ${F1(-l)} 0 L 0 ${F1(-l * 0.3)} L ${F1(l)} 0 L 0 ${F1(l * 0.3)} Z" fill="#fff" stroke="${BT.airDk}" stroke-width="5" stroke-linejoin="round"/>`, { x, y, r: a, s: Math.max(s, 0.001), o: Math.min(1, s * 2) });
function bigGlob(R, { crack = 0, leak = 0, cryst = 0, poke = 0, dots = 0 } = {}) {
  let s = '';
  if (leak > 0) s += `<ellipse cx="${F1(R + leak * 46)}" cy="${F1(leak * 14)}" rx="${F1(leak * 74)}" ry="${F1(leak * 46)}" fill="${BT.fat}" stroke="${BT.fatDk}" stroke-width="4"/>`;
  s += `<circle r="${R}" fill="${BT.fat}"/><circle cx="${F1(-R * 0.34)}" cy="${F1(-R * 0.4)}" r="${F1(R * 0.16)}" fill="#fff" opacity="0.7"/>`;
  if (dots > 0) for (let i = 0; i < 14; i++) { const a = rnd(i, 1) * 6.283, d = Math.sqrt(rnd(i, 2)) * R * 0.74; s += `<circle cx="${F1(Math.cos(a) * d)}" cy="${F1(Math.sin(a) * d)}" r="${F1(R * 0.085)}" fill="${BT.butterDk}" opacity="${F1(clamp(dots * 14 - i))}"/>`; }
  if (cryst > 0) CRY.forEach(([x, y, a, l], i) => { s += crystal(x * R, y * R, a, l * R, back(clamp(cryst * 5 - i))); });
  const gp = crack * 0.42;
  s += gp <= 0 ? `<circle r="${R}" fill="none" stroke="${BT.mem}" stroke-width="${F1(R * 0.11)}"/>` :
    `<path d="M ${F1(R * Math.cos(gp))} ${F1(R * Math.sin(gp))} A ${R} ${R} 0 1 1 ${F1(R * Math.cos(gp))} ${F1(-R * Math.sin(gp))}" fill="none" stroke="${BT.mem}" stroke-width="${F1(R * 0.11)}" stroke-linecap="round"/>`;
  if (poke > 0 || cryst >= 1) s += crystal(R * lerp(0.5, 0.98, poke), 0, 0, R * 0.34, cryst >= 1 || poke > 0 ? 1 : 0);
  return s;
}
// て（いれものを もつ）
const holdHand = (sd) => `<g transform="scale(${sd} 1)"><ellipse cx="128" cy="-150" rx="40" ry="74" fill="${BT.skin}" stroke="${BT.skinDk}" stroke-width="5"/>` + [-196, -166, -136, -106].map(y => `<rect x="62" y="${y}" width="66" height="26" rx="13" fill="${BT.skin}" stroke="${BT.skinDk}" stroke-width="4"/>`).join('') + `</g>`;
// だいず
const soy = (s = 1) => `<g transform="scale(${s})"><ellipse rx="44" ry="38" fill="#ecd9a0" stroke="#b79a52" stroke-width="5"/><ellipse cx="6" cy="2" rx="6" ry="13" fill="#8a6a34"/><ellipse cx="-16" cy="-14" rx="9" ry="6" fill="#fff" opacity="0.6"/></g>`;
// うし（ひだりむき。げんてん＝あしもと）
const cow = (t, munch = 0) => { const hd = Math.sin(t * 7) * 5 * munch, ink = '#3a332c';
  let s = [[-92, 0], [-52, 0], [92, 0], [130, 0]].map(([x]) => `<rect x="${x - 14}" y="-96" width="28" height="92" rx="10" fill="#fff" stroke="${ink}" stroke-width="6"/><rect x="${x - 15}" y="-18" width="30" height="18" rx="6" fill="${ink}"/>`).join('');
  s += `<path d="M 168 -196 Q 214 -170 200 -96" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="-90" r="11" fill="${ink}"/>`;
  s += `<ellipse cx="92" cy="-78" rx="30" ry="20" fill="#f5b9b0" stroke="${ink}" stroke-width="5"/>`;
  s += `<ellipse cx="20" cy="-160" rx="158" ry="84" fill="#fff" stroke="${ink}" stroke-width="6"/><path d="M -30 -236 Q 30 -210 10 -160 Q -30 -130 -70 -170 Q -80 -220 -30 -236 Z" fill="${ink}"/><path d="M 110 -200 Q 160 -190 150 -140 Q 110 -120 90 -160 Z" fill="${ink}"/>`;
  s += `<g transform="translate(-150 ${F1(-110 + hd)}) rotate(-28)"><path d="M 30 -46 L 50 -76 L 12 -50 Z" fill="#e9dfc8" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="46" cy="-30" rx="24" ry="13" fill="#fff" stroke="${ink}" stroke-width="5" transform="rotate(-30 46 -30)"/><ellipse cx="0" cy="0" rx="70" ry="48" fill="#fff" stroke="${ink}" stroke-width="6"/><path d="M 20 -44 Q 56 -30 50 10 Q 20 20 6 -10 Z" fill="${ink}"/><ellipse cx="-46" cy="8" rx="32" ry="30" fill="#f5c4bb" stroke="${ink}" stroke-width="5"/><circle cx="-56" cy="2" r="5" fill="${ink}"/><circle cx="-38" cy="-2" r="5" fill="${ink}"/><circle cx="6" cy="-10" r="8" fill="${ink}"/></g>`;
  return s; };
const grassTuft = (x, y, s = 1, sway = 0) => `<g transform="translate(${x} ${y}) scale(${s})">` + [-40, -22, -6, 12, 30].map((dx, i) => `<path d="M ${dx} 0 Q ${F1(dx + (i - 2) * 6 + sway)} -40 ${F1(dx + (i - 2) * 12 + sway * 2)} ${-60 - (i % 2) * 22}" fill="none" stroke="${i % 2 ? BT.grass : BT.grassDk}" stroke-width="11" stroke-linecap="round"/>`).join('') + `</g>`;
// ペットボトル（げんてん＝そこの まんなか）
const petG = (id, inner) => `<clipPath id="${id}"><path d="M -64 -6 L -64 -250 Q -64 -290 -30 -310 L 30 -310 Q 64 -290 64 -250 L 64 -6 Z"/></clipPath>` +
  `<path d="M -70 0 L -70 -252 Q -70 -296 -30 -318 L -30 -350 L 30 -350 L 30 -318 Q 70 -296 70 -252 L 70 0 Z" fill="${BT.glass}"/><g clip-path="url(#${id})">${inner}</g>` +
  `<path d="M -70 0 L -70 -252 Q -70 -296 -30 -318 L -30 -350 L 30 -350 L 30 -318 Q 70 -296 70 -252 L 70 0 Z" fill="none" stroke="${BT.glassDk}" stroke-width="7" stroke-linejoin="round"/><rect x="-36" y="-384" width="72" height="40" rx="8" fill="${BT.lid}" stroke="${BT.lidDk}" stroke-width="5"/>`;
const petCream = (lv = 0.5) => `<rect x="-70" y="${F1(-310 * lv)}" width="140" height="${F1(310 * lv)}" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="5"/>`;
const petButter = () => `<rect x="-70" y="-90" width="140" height="90" fill="${BT.milk}" stroke="${BT.milkDk}" stroke-width="5"/>` + [[-26, -40, 26], [20, -44, 28], [-4, -84, 26], [34, -86, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="${BT.butterDk}"/>`).join('') + [[-26, -40, 26], [20, -44, 28], [-4, -84, 26], [34, -86, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BT.butter}"/>`).join('');
const shakeTxt = (x, y, str, o, r = -10, col = C.ochre, size = 80) => g(text(0, 0, str, { size, w: 900, fill: col, extra: `stroke="${BT.room}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x, y, r, o });

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = roomBg() + counter(760);
    const JX = 860, JY = 720;
    const sh = Math.min(prog(t, mid(0, 0.45), 0.5), 1 - prog(t, mid(1, 0.6), 1.2));
    const ph = t * 19, dy = Math.sin(ph) * 34 * sh - 70 * eio(Math.min(prog(t, mid(0, 0.3), 0.6), 1 - prog(t, mid(1, 0.75), 1.0))), rot = Math.cos(ph) * 7 * sh;
    const kb = prog(t, mid(1, 0.25), 1.4);
    const inner = kb <= 0 ? creamIn(0.5, 16 * sh, ph) : kb >= 1 ? butterIn(1, t) : creamIn(0.5, 16 * sh, ph) + g(butterIn(lerp(0.2, 1, kb), t), { o: kb });
    const hO = Math.min(prog(t, mid(0, 0.25), 0.4), 1 - prog(t, mid(1, 0.8), 0.6));
    out += g(jarG('jh', inner) + g(holdHand(1) + holdHand(-1), { o: hO }), { x: JX, y: JY + dy, r: rot, s: 1.3 });
    out += shakeTxt(1300, 300, 'しゃか', win(t, mid(0, 0.5), c1 + 0.8, 0.25) * (0.6 + 0.4 * Math.sin(t * 9)));
    out += shakeTxt(420, 400, 'しゃか', win(t, mid(0, 0.62), c1 + 0.8, 0.25) * (0.6 + 0.4 * Math.cos(t * 9)), 10);
    out += tag(JX + 40, JY - 130, 1360, 330, 'きいろっぽい かたまり', win(t, mid(1, 0.75), c3 - 0.2, 0.3), { col: BT.butterDk, size: 46 });
    out += kidShow('S', t, 1640, 834, { s: 0.55, start: cue(2) - 1.3, n: 0, look: [-6, -2], side: 'left' });
    [[380, 300, 120, -12], [1250, 250, 130, 10], [560, 520, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${BT.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なまクリームを ふると、</text>`, { x: 960, y: 340, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${BT.butterDk}">バター</tspan>に なるの？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(jarG('jt1', creamIn(0.5)), { x: -210, s: 0.62 }) + arrow2(-90, -100, 70, -100, C.ochre, 14) + g(jarG('jt2', butterIn(1)), { x: 210, s: 0.62 }), t, t0 + 1.8, 960, 850);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして バターに なるのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'ふると、くうきが たくさん はいって、かたまるから'], ['②', 'ふると、なかの みずが、すこしずつ なくなるから'], ['③', 'なかに ある、あぶらの ちいさな つぶが、くっつくから']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(jarG('jg', butterIn(1)), { s: 0.5 }), t, cue(0) + 0.6, 1680, 330);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// おおきくした ずの おきば
const ZX = 760, ZY = 470, ZR = 310, SJX = 200, SJY = 640;
const sideJar = (id, inner, o = 1) => g(jarG(id, inner), { x: SJX, y: SJY, s: 0.8, o }) +
  g(`<path d="M ${SJX + 60} ${SJY - 250} L ${ZX - ZR * 0.72} ${ZY - ZR * 0.7} M ${SJX + 60} ${SJY - 60} L ${ZX - ZR * 0.72} ${ZY + ZR * 0.7}" stroke="${BT.glassDk}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round" fill="none"/>`, { o });
const zoomCap = (str, o = 1) => g(ctext(ZX, 126, str, { size: 38, w: 900, fill: C.muted }), { o });

// 3. あぶらの つぶと まく
SCENES.push({
  id: 'tsubu',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const zk = eo(prog(t, c0 + 0.8, 0.9));
    out += sideJar('js', creamIn(0.5), 1);
    let inner = '';
    const bp = Math.abs(Math.sin(Math.max(0, t - c2 - 0.6) * 2.4)) * 30 * prog(t, c2 + 0.6, 0.3);
    GP.forEach((p, i) => { let [x, y] = drift(i, t); if (i === 5) x += bp; if (i === 6) x -= bp; const k = back(prog(t, mid(0, 0.4) + i * 0.08, 0.4)); inner += glob(x, y, GRr(i) * Math.max(k, 0.001), prog(t, mid(0, 0.4) + i * 0.08, 0.3)); });
    // ぶつかった しるし
    const hit = bp > 26 ? 1 : 0;
    if (hit) inner += `<path d="M -55 -130 L -55 -160 M -80 -122 L -96 -146 M -30 -122 L -14 -146" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`;
    out += g(zoomView('zs', ZX, ZY, ZR, inner), { o: zk });
    out += zoomCap('うんと おおきく して みた ところ', prog(t, c0 + 1.4, 0.4));
    out += tag(ZX + GP[7][0], ZY + GP[7][1], 1470, 300, 'あぶらの つぶ', win(t, mid(0, 0.55), c1 - 0.2, 0.3), { col: BT.butterDk, size: 50 });
    // まくの アップ
    const mO = win(t, c1 + 0.3, c2 - 0.2, 0.3);
    if (mO > 0) out += g(card(560, 520) + g(bigGlob(150), { y: -30 }) + g(`<circle r="150" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 12" opacity="${F1(0.5 + 0.5 * Math.sin(t * 5))}"/>`, { y: -30, s: 1.12 }) + ctext(0, 200, 'うすい まく', { size: 52, w: 900, fill: BT.mem }), { x: 1500, y: 450, o: mO });
    out += pop(badge('ぶつかっても、すぐには くっつかない', { fill: C.accent, size: 44, pad: 36 }), t, mid(2, 0.5), 1480, 330);
    out += pop(card(620, 150) + g(glob(-60, 0, 44) + glob(60, 0, 44) + `<path d="M -14 0 L 14 0" stroke="${C.red}" stroke-width="8" stroke-linecap="round"/><path d="M -6 -12 L -14 0 L -6 12 M 6 -12 L 14 0 L 6 12" stroke="${C.red}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, { x: -170 }) + text(-40, 2, 'まくが まもる', { size: 40, w: 900, anchor: 'start', fill: BT.mem }), t, mid(2, 0.7), 1480, 520);
    return out;
  },
});

// 4. あわの まわりに つぶが あつまる
const whip = () => `<path d="M -150 20 Q -150 120 0 120 Q 150 120 150 20 Z" fill="#cfe3ee" stroke="${BT.glassDk}" stroke-width="7" stroke-linejoin="round"/>` +
  `<path d="M -138 22 Q -150 -40 -90 -44 Q -80 -100 -20 -84 Q 0 -150 30 -84 Q 90 -100 96 -40 Q 150 -36 138 22 Z" fill="${BT.cream}" stroke="${BT.creamSh}" stroke-width="7" stroke-linejoin="round"/><path d="M -60 -30 Q -30 -50 0 -30 M 20 -10 Q 50 -30 80 -10" fill="none" stroke="${BT.creamSh}" stroke-width="6" stroke-linecap="round"/>`;
SCENES.push({
  id: 'foam',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    const fk = prog(t, c3, 1.0);
    const sh = win(t, c0 + 0.2, c2, 0.4), ph = t * 19;
    out += g(sideJar('jf', fk <= 0 ? creamIn(lerp(0.5, 0.72, prog(t, c0, c3 - c0)), 12 * sh, ph) : foamIn(0.86)), { y: Math.sin(ph) * 10 * sh });
    out += shakeTxt(200, 250, 'しゃか しゃか', sh * (0.6 + 0.4 * Math.sin(t * 9)), -6, C.ochre, 50);
    let inner = '';
    const bk = i => back(prog(t, c0 + 0.8 + i * 0.7, 0.6));
    AB.forEach(([x, y, r], i) => { inner += airBub(x, y, r * Math.max(0, bk(i))); });
    const mk = eio(prog(t, c1 + 0.3, 2.6));
    const link = prog(t, c2 + 0.3, 1.2);
    if (link > 0) AB.forEach(([x, y, r]) => { inner += `<circle cx="${x}" cy="${y}" r="${r + 20}" fill="none" stroke="${BT.mem}" stroke-width="16" opacity="${F1(link * 0.55)}"/>`; });
    GP.forEach((p, i) => { const [x0, y0] = drift(i, t, 1 - mk), [x1, y1] = onBub(i); inner += glob(lerp(x0, x1, mk), lerp(y0, y1, mk), lerp(GRr(i), 27, mk)); });
    out += zoomView('zf', ZX, ZY, ZR, inner);
    out += zoomCap('うんと おおきく して みた ところ');
    out += tag(ZX + AB[1][0] + 30, ZY + AB[1][1] - 20, 1480, 280, 'くうきの あわ', win(t, c0 + 1.6, c1 - 0.2, 0.3), { col: BT.glassDk, size: 50 });
    out += tag(ZX + onBub(7)[0], ZY + onBub(7)[1], 1480, 300, 'つぶが ならぶ', win(t, mid(1, 0.6), c2 - 0.2, 0.3), { col: BT.butterDk, size: 50 });
    out += pop(badge('つぶが つながる', { fill: BT.mem, size: 48, pad: 40 }), t, c2 + 0.6, 1480, 260, { end: c3 - 0.2 });
    out += pop(badge('あわが つぶれない', { fill: C.accent, size: 48, pad: 40 }), t, mid(2, 0.55), 1480, 390, { end: c3 - 0.2 });
    out += pop(card(520, 380) + g(whip(), { y: -30 }) + ctext(0, 140, 'ホイップクリーム', { size: 46, w: 900, fill: C.ink }), t, c3 + 0.4, 1400, 290);
    out += kidShow('B', t, 1700, 840, { s: 0.5, start: cue(4) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 5. まくが やぶれて つぶが くっつく
SCENES.push({
  id: 'break',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const sh = win(t, c0 + 0.2, cueE(2), 0.5), ph = t * 19;
    out += g(sideJar('jb', foamIn(lerp(0.86, 0.7, prog(t, c1, 6)))), { y: Math.sin(ph) * 10 * sh });
    out += shakeTxt(200, 250, 'しゃか しゃか', sh * (0.6 + 0.4 * Math.sin(t * 9)), -6, C.ochre, 50);
    let inner = '';
    // あわが こわれたり できたり
    const gone = prog(t, c2 - 0.4, 0.8);
    AB.forEach(([x, y, r], i) => { const per = 2.6, u = ((t - c0 - 0.6 + i * 0.9) % per + per) % per / per; const f = t < c0 + 0.6 ? 1 : u < 0.5 ? 1 : u < 0.56 ? 1 + (u - 0.5) * 4 : u < 0.72 ? 0 : back((u - 0.72) / 0.28);
      inner += airBub(x, y, r * f * (1 - gone));
      if (u >= 0.56 && u < 0.7 && t > c0 + 0.6 && gone < 1) for (let k = 0; k < 8; k++) { const a = k * 0.785, d = r * (0.9 + (u - 0.56) * 3); inner += `<line x1="${F1(x + Math.cos(a) * d)}" y1="${F1(y + Math.sin(a) * d)}" x2="${F1(x + Math.cos(a) * (d + 22))}" y2="${F1(y + Math.sin(a) * (d + 22))}" stroke="${BT.airDk}" stroke-width="6" stroke-linecap="round"/>`; } });
    const dk = prog(t, c1 + 0.4, 2.4), jk = eio(prog(t, c2 + 0.6, 3.6));
    const P = GP.map((p, i) => { const [x1, y1] = onBub(i), jit = (1 - jk) * 5 * prog(t, c0 + 0.6, 0.5); return [lerp(x1, CL[i][0] * 1.5, jk) + Math.sin(t * 13 + i * 2) * jit, lerp(y1, CL[i][1] * 1.5 + 20, jk) + Math.cos(t * 11 + i * 3) * jit]; });
    if (jk > 0) for (let i = 0; i < 16; i++) for (let j = i + 1; j < 16; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < 130) inner += `<line x1="${F1(P[i][0])}" y1="${F1(P[i][1])}" x2="${F1(P[j][0])}" y2="${F1(P[j][1])}" stroke="${mix(BT.fat, BT.butter, jk * 0.5)}" stroke-width="${F1(66 * clamp((130 - d) / 30))}" stroke-linecap="round"/>`; }
    P.forEach(([x, y], i) => { inner += glob(x, y, lerp(27, 40, jk), 1 - jk * 0.45, dk, mix(BT.fat, BT.butter, jk * 0.5)); });
    out += zoomView('zb', ZX, ZY, ZR, inner);
    out += zoomCap('うんと おおきく して みた ところ');
    out += pop(badge('あわが こわれる', { fill: BT.glassDk, size: 46, pad: 38 }), t, c0 + 1.4, 1480, 260, { end: c1 - 0.2 });
    out += pop(badge('また できる', { fill: BT.glassDk, size: 46, pad: 38 }), t, mid(0, 0.6), 1480, 380, { end: c1 - 0.2 });
    // まくが やぶれる アップ
    const cO = win(t, c1 + 0.2, cueE(2) + 1.4, 0.3);
    if (cO > 0) {
      const ck = eio(prog(t, c1 + 1.0, 1.6)), lk = eio(prog(t, c2 + 0.4, 2.0));
      out += g(card(600, 540) + g(bigGlob(140, { crack: ck, leak: lk }), { x: -50, y: -40 }) +
        g(ctext(0, 200, 'まくが やぶれる', { size: 50, w: 900, fill: BT.mem }), { o: 1 - prog(t, c2 + 0.2, 0.3) }) + g(ctext(0, 200, 'あぶらが「のり」に なる', { size: 46, w: 900, fill: BT.butterDk }), { o: prog(t, c2 + 0.5, 0.3) }), { x: 1500, y: 450, o: cO });
    }
    out += tag(ZX + 150, ZY + 60, 1500, 790, 'つぶが つながって いく', prog(t, mid(2, 0.6), 0.3), { col: BT.butterDk, size: 46 });
    return out;
  },
});

// 6. バターと バターミルク
SCENES.push({
  id: 'clump',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + counter(760) + topBadge();
    const JX = 560, JY = 740, S = 1.7;
    const k = eio(prog(t, c0 + 0.6, 3.4));
    out += g(jarG('jc', butterIn(k, t)), { x: JX, y: JY, s: S });
    // だいずと くらべる
    out += pop(card(540, 360) + g(soy(1.3), { x: -120, y: -50 }) + `<circle cx="120" cy="-50" r="56" fill="${BT.butterDk}"/><circle cx="120" cy="-50" r="50" fill="${BT.butter}"/><circle cx="104" cy="-68" r="11" fill="#fff" opacity="0.6"/>` +
      ctext(-120, 50, 'だいず', { size: 40, w: 900 }) + ctext(120, 50, 'かたまり', { size: 40, w: 900, fill: BT.butterDk }) + ctext(0, 124, 'おなじ くらいの おおきさ', { size: 38, w: 900, fill: C.muted }), t, mid(0, 0.5), 1300, 360, { end: c1 - 0.2 });
    out += tag(JX + 20, JY - 100 * S, 1150, 220, 'バター', prog(t, c1 + 0.3, 0.3), { col: BT.butterDk, size: 64 });
    out += tag(JX + 80 * S, JY - 20 * S, 1150, 420, 'バターミルク', prog(t, mid(2, 0.55), 0.3), { col: C.blueUi, size: 54 });
    out += kidShow('S', t, 1760, 840, { s: 0.56, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 7. きいろは かくれて いた
SCENES.push({
  id: 'yellow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    // しろ → きいろ？
    const aO = win(t, c0 + 0.2, c1 - 0.2, 0.3);
    if (aO > 0) {
      out += g(g(jarG('jy1', creamIn(0.5)), { x: 520, y: 700, s: 1.2 }) + ctext(520, 780, 'しろい クリーム', { size: 46, w: 900 }) + arrow2(760, 500, 1100, 500, C.ochre, 18) +
        g(jarG('jy2', butterIn(1)), { x: 1340, y: 700, s: 1.2 }) + ctext(1340, 780, 'きいろい バター', { size: 46, w: 900, fill: BT.butterDk }), { o: aO });
      out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 930, y: 370 + Math.sin(t * 3) * 6, o: aO * prog(t, mid(0, 0.5), 0.3) });
    }
    // うしと ぼくそう
    const bO = win(t, c1 + 0.1, c2 - 0.2, 0.3);
    if (bO > 0) {
      let b = `<rect x="80" y="690" width="900" height="60" rx="30" fill="#cfe6b8"/>`;
      [160, 250, 330].forEach((x, i) => { b += grassTuft(x, 716, 1.2, Math.sin(t * 2 + i) * 4); });
      b += g(cow(t, 1), { x: 640, y: 716, s: 1.25 });
      b += ctext(250, 800, 'ぼくそう', { size: 44, w: 900, fill: BT.grassDk });
      const k2 = prog(t, mid(1, 0.45), 0.4);
      b += g(arrow2(1010, 470, 1170, 470, BT.butterDk, 16), { o: k2 });
      b += g(card(560, 520) + g(bigGlob(140, { dots: prog(t, mid(1, 0.5), 2.0) }), { y: -40 }) + ctext(0, 190, 'あぶらの つぶに はいる', { size: 42, w: 900, fill: BT.butterDk }), { x: 1500, y: 450, o: k2 });
      b += tag(300, 640, 420, 260, 'きいろの もと', prog(t, mid(1, 0.25), 0.3), { col: BT.butterDk, size: 46 });
      out += g(b, { o: bO });
    }
    // ちらばる と まとまる
    const pO = prog(t, c2 + 0.1, 0.4);
    if (pO > 0) {
      let a = card(760, 560) + `<clipPath id="yp"><rect x="-330" y="-240" width="660" height="340" rx="20"/></clipPath><rect x="-330" y="-240" width="660" height="340" rx="20" fill="${BT.water}"/><g clip-path="url(#yp)">`;
      for (let i = 0; i < 70; i++) a += `<circle cx="${F1(-320 + rnd(i, 5) * 640 + Math.sin(t + i) * 3)}" cy="${F1(-230 + rnd(i, 6) * 320)}" r="${F1(9 + rnd(i, 7) * 5)}" fill="${BT.fat}" stroke="#fff" stroke-width="3"/>`;
      // ひかりが はねかえる
      [[-220, -80, -300, -330], [-60, -20, 20, -330], [120, -100, 60, -330], [230, 0, 330, -280]].forEach(([x, y, ex, ey], i) => { const u = ((t * 0.7 + i * 0.27) % 1); const px = u < 0.5 ? lerp(x - 40, x, u * 2) : lerp(x, ex, (u - 0.5) * 2), py = u < 0.5 ? lerp(-330, y, u * 2) : lerp(y, ey, (u - 0.5) * 2);
        a += `<line x1="${F1(x - 40)}" y1="-330" x2="${x}" y2="${y}" stroke="#ffb300" stroke-width="6" opacity="0.55"/><line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="#ffb300" stroke-width="6" opacity="0.55"/><circle cx="${F1(px)}" cy="${F1(py)}" r="12" fill="#ffb300"/>`; });
      a += `</g>` + ctext(0, 152, 'ちいさな つぶが ちらばる', { size: 40, w: 900, fill: C.muted }) + ctext(0, 222, 'しろく みえる', { size: 52, w: 900, fill: C.ink });
      out += g(a, { x: 500, y: 460, o: pO });
      const qO = prog(t, c3 + 0.2, 0.4);
      const mk = eio(prog(t, c3 + 0.6, 2.4));
      let b = card(760, 560) + `<rect x="-330" y="-240" width="660" height="340" rx="20" fill="${BT.water}"/>`;
      for (let i = 0; i < 26; i++) { const x0 = -300 + rnd(i, 8) * 600, y0 = -220 + rnd(i, 9) * 300; b += `<circle cx="${F1(lerp(x0, 0, mk))}" cy="${F1(lerp(y0, -70, mk))}" r="${F1(lerp(13, 40, mk))}" fill="${mix(BT.fat, BT.butter, mk)}"/>`; }
      b += g(`<ellipse cx="0" cy="-70" rx="190" ry="120" fill="${BT.butter}" stroke="${BT.butterDk}" stroke-width="7"/><ellipse cx="-70" cy="-116" rx="34" ry="18" fill="#fff" opacity="0.5"/>`, { o: prog(t, c3 + 2.7, 0.5) });
      b += ctext(0, 152, 'あぶらが 1つに まとまる', { size: 40, w: 900, fill: C.muted }) + ctext(0, 222, 'きいろが みえる', { size: 52, w: 900, fill: BT.butterDk });
      out += g(b, { x: 1400, y: 460, o: qO });
      out += g(arrow2(900, 460, 1000, 460, C.ochre, 16), { o: qO });
    }
    return out;
  },
});

// 8. つめたい クリームと けっしょう
const thermo = (lv) => `<rect x="-22" y="-190" width="44" height="230" rx="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cy="60" r="44" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cy="60" r="30" fill="${C.blue}"/><rect x="-10" y="${F1(40 - 200 * lv)}" width="20" height="${F1(200 * lv + 10)}" rx="8" fill="${C.blue}"/>` + [-150, -110, -70, -30, 10].map(y => `<line x1="30" y1="${y}" x2="48" y2="${y}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`).join('');
const snow = (s = 1) => `<g transform="scale(${s})" stroke="${C.blue}" stroke-width="9" stroke-linecap="round" fill="none">` + [0, 60, 120].map(a => `<g transform="rotate(${a})"><path d="M 0 -50 L 0 50 M -14 -36 L 0 -24 L 14 -36 M -14 36 L 0 24 L 14 36"/></g>`).join('') + `</g>`;
SCENES.push({
  id: 'cold',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + counter(760) + topBadge();
    out += pop(jarG('jk', creamIn(0.5)), t, c0 + 0.3, 330, 740, { s: 1.25 });
    out += pop(thermo(lerp(0.75, 0.2, eio(prog(t, c0 + 0.8, 1.6)))), t, c0 + 0.6, 610, 560, { s: 1.1 });
    out += pop(snow(1.1), t, c0 + 1.4, 110, 430);
    out += pop(snow(0.7), t, c0 + 1.7, 720, 300);
    out += g(ctext(390, 230, 'つめたい クリーム', { size: 50, w: 900, fill: C.blue }), { o: prog(t, c0 + 1.2, 0.3) });
    const gO = prog(t, c1 + 0.2, 0.4);
    if (gO > 0) {
      const ck = prog(t, mid(1, 0.45), 2.4), pk = eio(prog(t, c2 + 0.5, 1.4));
      out += g(card(660, 600) + ctext(0, -246, 'つぶの なか', { size: 40, w: 900, fill: C.muted }) + g(bigGlob(170, { cryst: ck, poke: pk, crack: pk * 0.5 }), { x: -20, y: -20 }) +
        g(ctext(0, 232, 'あぶらの けっしょう', { size: 48, w: 900, fill: C.blueUi }), { o: prog(t, mid(1, 0.6), 0.3) * (1 - prog(t, c2 + 0.3, 0.3)) }) +
        g(ctext(0, 232, 'まくを つきやぶる', { size: 48, w: 900, fill: C.red }), { o: prog(t, c2 + 0.6, 0.3) }), { x: 1100, y: 450, o: gO });
      out += g(`<path d="M 0 -34 L 10 -10 L 34 0 L 10 10 L 0 34 L -10 10 L -34 0 L -10 -10 Z" fill="${C.red}"/>`, { x: 1100 - 20 + 170 + 70, y: 430 - 70, o: win(t, c2 + 1.6, c2 + 3.2, 0.3), s: 1 + 0.2 * Math.sin(t * 8) });
    }
    out += pop(`<rect x="-200" y="-110" width="400" height="220" rx="40" fill="${C.accent}"/>` + ctext(0, -36, 'バターに', { size: 54, w: 900, fill: '#fff' }) + ctext(0, 40, 'なりやすい', { size: 54, w: 900, fill: '#fff' }), t, mid(2, 0.62), 1670, 450);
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
      const CX = 960, CY = 330, NX = -590, L1 = 'なかに ある、あぶらの ちいさな つぶが、くっつくから', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      // つぶが くっついて バターに
      const jk = eio(prog(t, 2.6, 2.6));
      let cl = '';
      const P = CL.slice(0, 9).map(([x, y], i) => [lerp(x * 1.7, x, jk) + Math.sin(t * 2 + i) * 6 * (1 - jk), lerp(y * 1.2 - 4, y, jk)]);
      for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < 90) cl += `<line x1="${F1(P[i][0])}" y1="${F1(P[i][1])}" x2="${F1(P[j][0])}" y2="${F1(P[j][1])}" stroke="${BT.fat}" stroke-width="${F1(44 * clamp((90 - d) / 24))}" stroke-linecap="round"/>`; }
      P.forEach(([x, y]) => { cl += glob(x, y, 27, 1 - jk * 0.75, jk); });
      a += pop(`<rect x="-420" y="-170" width="840" height="300" rx="40" fill="${BT.water}"/>` + g(cl, { y: 70, s: 1.5 }), t, 1.8, 960, 660);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'ペットボトルに つめたい なまクリームを はんぶん', cue(1)],
        [dot(C.accent), 'ふたを しめて、おとなと こうたいで ふる', cue(2)],
        [dot(C.ochre), 'ぱしゃぱしゃ → おとが きえる → ごとごと', cue(3)],
        [dot(C.redUi), 'きいろい かたまりと しろい えきを みくらべる', cue(4)],
        [dot(C.blueUi), 'ふる まえに、なんぷんで かわるか よそう', cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 310 + i * 98); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: BT.room });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + g(petG('pb1', petCream(0.5 * eo(prog(t, cue(1) + 0.8, 1.6)))), { x: -120, y: 170, s: 0.95 }) + `<line x1="-30" y1="24" x2="50" y2="24" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 8"/>` + text(64, 26, 'はんぶん', { size: 34, w: 900, fill: C.red, anchor: 'start' }) + ctext(0, 216, 'にゅうしぼうの おおい もの', { size: 34, w: 900, fill: C.muted }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + g(petG('pb2', petCream(0.5)), { x: 0, y: 150 + Math.sin(t * 17) * 22, s: 0.85, r: Math.cos(t * 17) * 8 }) + g(text(0, 0, 'しゃか', { size: 50, w: 900, fill: C.ochre }), { x: -170, y: -90, r: -12 }) + g(text(0, 0, 'しゃか', { size: 50, w: 900, fill: C.ochre }), { x: 170, y: 20, r: 12 }) + ctext(0, 216, 'ふたは しっかり', { size: 38, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const L3 = [['ぱしゃぱしゃ', C.blueUi, 0.02], ['……（おとが きえる）', C.muted, 0.3], ['ごとごと', BT.butterDk, 0.52]];
        b += g(cd() + L3.map(([s, col, f], i) => g(ctext(0, 0, s, { size: i === 1 ? 38 : 60, w: 900, fill: col }), { y: -130 + i * 130, o: prog(t, mid(3, f), 0.3) })).join('') + g(arrow2(0, -86, 0, -44, C.ochre, 10), { o: prog(t, mid(3, 0.3), 0.3) }) + g(arrow2(0, 44, 0, 86, C.ochre, 10), { o: prog(t, mid(3, 0.52), 0.3) }), { x: PX, y: PY, o: p3 }); }
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) b += g(cd() + g(petG('pb4', petButter()), { x: -90, y: 180, s: 0.95 }) + text(20, -30, 'きいろい', { size: 36, w: 900, fill: BT.butterDk, anchor: 'start' }) + text(20, 16, 'かたまり', { size: 36, w: 900, fill: BT.butterDk, anchor: 'start' }) + text(20, 110, 'しろい えき', { size: 36, w: 900, fill: C.blueUi, anchor: 'start' }), { x: PX, y: PY, o: p4 });
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) { const ang = (t - cue(5)) * 60;
        b += g(cd() + `<circle cy="-30" r="150" fill="#fff" stroke="${C.ink}" stroke-width="10"/>` + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<line x1="0" y1="-164" x2="0" y2="-146" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" transform="rotate(${a} 0 -30)"/>`).join('') + `<line x1="0" y1="-30" x2="0" y2="-140" stroke="${C.red}" stroke-width="9" stroke-linecap="round" transform="rotate(${F1(ang)} 0 -30)"/><circle cy="-30" r="12" fill="${C.ink}"/>` + ctext(0, 200, 'なんぷんで かわる？', { size: 42, w: 900, fill: C.ochre }), { x: PX, y: PY, o: p5 }); }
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
    const pg = 'くわしくは サイトの「クリームを ふると なぜ バターに なるの？」へ ／ 出典は 概要欄に';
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
