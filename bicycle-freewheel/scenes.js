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
const TOPIC = 'じてんしゃ';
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
// みのまわり図鑑 動画「じてんしゃは、ペダルを とめても どうして すすめるの？」
// 出どころ：everyday-trivia trivia/bicycle-freewheel.md（メモ：ideas/notes/bicycle-freewheel.md）
// 色の約束（サイトの図と同じ）：ペダルと いっしょに まわる ぶひん＝オレンジ、タイヤと いっしょに まわる ぶひん＝あお、つめ＝あか、ばね＝きいろ
// 向きの約束：じてんしゃは みぎへ すすむ。タイヤ・はぐるま・ペダルは とけいまわり（rotate の プラス）

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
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
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const f1 = v => (Math.round(v * 10) / 10).toString();
const pol = (cx, cy, r, a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
const wrapX = (x, W) => ((x % W) + W) % W;
// 行の中の とちゅう（f = 0〜1）の秒
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });

function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
// とけいまわり（dir=1）／はんとけいまわり（dir=-1）の まるい やじるし。a0 から a1 へ（ど）
function arcArrow(cx, cy, r, a0, a1, col, w = 12, dir = 1) {
  const h = w * 2.6, back2 = deg(h * 0.7 / r) * dir;
  const s = pol(cx, cy, r, a0), e = pol(cx, cy, r, a1), e2 = pol(cx, cy, r, a1 - back2);
  const large = Math.abs(a1 - back2 - a0) > 180 ? 1 : 0, ta = rad(a1 + 90 * dir - 8 * dir);
  return `<path d="M${f1(s[0])} ${f1(s[1])}A${r} ${r} 0 ${large} ${dir > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(e[0])} ${f1(e[1])} L ${f1(e[0] - Math.cos(ta - 0.5) * h)} ${f1(e[1] - Math.sin(ta - 0.5) * h)} L ${f1(e[0] - Math.cos(ta + 0.5) * h)} ${f1(e[1] - Math.sin(ta + 0.5) * h)} Z" fill="${col}"/>`;
}

// ---------- じてんしゃの道具 ----------
const BK = {
  ped: '#e09d62', pedD: '#b06f37', tire: '#6a98bd', tireD: '#3f6f96', pawl: '#c9634e', pawlD: '#9c4636', spring: '#e5b844', springD: '#a8811f',
  ink: '#2a2924', spoke: '#8c979b', rim: '#c9ced1', frame: '#8f83bf', gnd: '#e6dcc4', gndD: '#cfc3a4',
  skin: '#f0d9bd', skinD: '#d9b48f', shirt: '#e5b844', pants: '#4f565b', pantsD: '#3b4146', helmet: '#c9634e', wood: '#8a6442', woodD: '#6b4a2f', hi: '#f6b500',
};
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
// くるま（そとの ふちが r）。rot：かいてん（ど、プラスが とけいまわり）。はんしゃばん（きいろ）で まわって いるのが わかる
function bwheel(cx, cy, r, rot = 0, { spokes = 10, tire = BK.ink, spoke = BK.spoke, rim = BK.rim, mark = BK.hi } = {}) {
  let sp = '';
  for (let i = 0; i < spokes; i++) { const [x, y] = pol(cx, cy, r * 0.9, rot + i * 360 / spokes); sp += `M${f1(cx)} ${f1(cy)}L${f1(x)} ${f1(y)}`; }
  const [mx, my] = pol(cx, cy, r * 0.58, rot + 18), [nx, ny] = pol(cx, cy, r * 0.58, rot + 198);
  return `<path d="${sp}" stroke="${spoke}" stroke-width="${f1(r * 0.028)}"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.87)}" fill="none" stroke="${rim}" stroke-width="${f1(r * 0.05)}"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.945)}" fill="none" stroke="${tire}" stroke-width="${f1(r * 0.11)}"/>` +
    (mark ? `<circle cx="${f1(mx)}" cy="${f1(my)}" r="${f1(r * 0.075)}" fill="${mark}" stroke="${BK.ink}" stroke-width="${f1(r * 0.015)}"/><circle cx="${f1(nx)}" cy="${f1(ny)}" r="${f1(r * 0.05)}" fill="#fff" stroke="${BK.ink}" stroke-width="${f1(r * 0.015)}"/>` : '') +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.07)}" fill="${BK.ink}"/>`;
}
// はぐるま（は の かず n）
function bgear(cx, cy, r, n, fill, rot = 0, sw = 1.4) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const [x, y] = pol(cx, cy, i % 2 ? r * 0.84 : r * 1.08, rot + i * 180 / n); d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`; }
  const [hx, hy] = pol(cx, cy, r * 0.5, rot + 40);
  return `<path d="${d}Z" fill="${fill}" stroke="${BK.ink}" stroke-width="${sw}" stroke-linejoin="round"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.3)}" fill="#fff" stroke="${BK.ink}" stroke-width="${sw}"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(r * 0.13)}" fill="#fff" opacity="0.85"/>`;
}
// 2つの かんせつの あし（こし hip → ひざ → あし ft）。ひざは まえ（みぎ）へ まがる
function legIK(hip, ft, L, w, c, s, shoe = BK.ink) {
  const dx = ft[0] - hip[0], dy = ft[1] - hip[1], d = Math.min(Math.hypot(dx, dy), 2 * L - 0.01);
  const ph = Math.atan2(dy, dx), a = Math.acos(d / (2 * L));
  const knee = [hip[0] + Math.cos(ph - a) * L, hip[1] + Math.sin(ph - a) * L];
  return pline([hip, knee, ft], w, c) + `<ellipse cx="${f1(ft[0] + 2.2 * s)}" cy="${f1(ft[1] - 0.6 * s)}" rx="${f1(5.6 * s)}" ry="${f1(2.7 * s)}" fill="${shoe}"/>`;
}
// じてんしゃ（よこから。みぎむき）。x, y：うしろの じく。s：おおきさ（くるまの はんけい＝30s）
//   o.rot：くるまの かいてん（ど） o.crank：ペダルの かいてん（ど） o.rider：のる ひと o.hi：{pedal, ring, chain, cog, tire} の ひかり 0〜1
function bike(x, y, s, o = {}) {
  const P = (px, py) => [x + px * s, y + py * s];
  const rot = o.rot || 0, ca = o.crank ?? 25, hi = o.hi || {};
  const R = P(0, 0), F = P(92, 0), BB = P(40, 4), ST = P(31, -38), HT = P(78, -40), HB = P(81, -51), SD = P(29, -45);
  const r1 = 5.5 * s, r2 = 9.5 * s, cl = 13 * s, wr = 30 * s, col = o.color || BK.frame;
  const pd = a => [BB[0] + Math.cos(rad(a)) * cl, BB[1] + Math.sin(rad(a)) * cl];
  const p1 = pd(ca), p2 = pd(ca + 180);
  const pedal = p => `<rect x="${f1(p[0] - 5.5 * s)}" y="${f1(p[1] - 1.7 * s)}" width="${f1(11 * s)}" height="${f1(3.4 * s)}" rx="${f1(1.2 * s)}" fill="${BK.ink}"/>`;
  // チェーン（うえ→まえの はぐるまを まわって→した→うしろの はぐるま）。うえがわは まえ（みぎ）へ うごく
  const dx = BB[0] - R[0], dy = BB[1] - R[1], Ld = Math.hypot(dx, dy), b = Math.atan2(dy, dx), gg = Math.acos((r1 - r2) / Ld);
  const pt = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const t1 = pt(R, r1, b - gg), t2 = pt(BB, r2, b - gg), u2 = pt(BB, r2, b + gg), u1 = pt(R, r1, b + gg);
  const cpath = `M${f1(t1[0])} ${f1(t1[1])}L${f1(t2[0])} ${f1(t2[1])}A${f1(r2)} ${f1(r2)} 0 1 1 ${f1(u2[0])} ${f1(u2[1])}L${f1(u1[0])} ${f1(u1[1])}A${f1(r1)} ${f1(r1)} 0 0 1 ${f1(t1[0])} ${f1(t1[1])}Z`;
  const cmove = o.chain ?? rad(ca) * r2;
  const hip = P(31, -52), sh = P(50, -80), hd = P(55, -93), Lg = 37 * s;
  let out = '';
  if (hi.tire > 0) out += `<circle cx="${f1(R[0])}" cy="${f1(R[1])}" r="${f1(wr)}" fill="none" stroke="${BK.hi}" stroke-width="${f1(9 * s)}" opacity="${0.55 * clamp(hi.tire)}"/>`;
  if (o.rider) out += legIK(hip, [p2[0], p2[1] - 2.2 * s], Lg, 6.2 * s, BK.pantsD, s) + pline([BB, p2], 2.6 * s, BK.ink) + pedal(p2);
  else out += pline([BB, p2], 2.6 * s, BK.ink) + pedal(p2);
  out += bwheel(R[0], R[1], wr, rot) + bwheel(F[0], F[1], wr, rot + 27);
  out += pline([R, BB, ST, R], 3.6 * s, col) + pline([ST, HT, BB], 3.6 * s, col) + pline([HT, F], 3.6 * s, col);
  out += pline([HT, HB, P(73, -53)], 3 * s, BK.ink) + pline([ST, SD], 2.6 * s, BK.ink) + pline([[SD[0] - 8 * s, SD[1]], [SD[0] + 8 * s, SD[1]]], 4.4 * s, BK.ink);
  if (hi.chain > 0) out += `<path d="${cpath}" fill="none" stroke="${BK.hi}" stroke-width="${f1(6 * s)}" stroke-linejoin="round" opacity="${0.7 * clamp(hi.chain)}"/>`;
  if (hi.cog > 0) out += `<circle cx="${f1(R[0])}" cy="${f1(R[1])}" r="${f1(r1 + 4 * s)}" fill="${BK.hi}" opacity="${0.75 * clamp(hi.cog)}"/>`;
  if (hi.ring > 0) out += `<circle cx="${f1(BB[0])}" cy="${f1(BB[1])}" r="${f1(r2 + 4 * s)}" fill="${BK.hi}" opacity="${0.75 * clamp(hi.ring)}"/>`;
  out += `<path d="${cpath}" fill="none" stroke="${BK.ink}" stroke-width="${f1(1.8 * s)}" stroke-dasharray="${f1(2.4 * s)} ${f1(1.5 * s)}" stroke-dashoffset="${f1(-cmove)}"/>`;
  out += bgear(R[0], R[1], r1 * 0.9, 9, BK.ped, ca * (r2 / r1), 0.3 * s) + bgear(BB[0], BB[1], r2 * 0.92, 16, BK.ped, ca, 0.3 * s);
  if (hi.pedal > 0) out += `<circle cx="${f1(p1[0])}" cy="${f1(p1[1])}" r="${f1(9 * s)}" fill="${BK.hi}" opacity="${0.7 * clamp(hi.pedal)}"/>`;
  out += pline([BB, p1], 2.6 * s, BK.ink) + pedal(p1);
  if (o.rider) {
    out += legIK(hip, [p1[0], p1[1] - 2.2 * s], Lg, 6.6 * s, BK.pants, s);
    out += pline([hip, sh], 10.5 * s, o.shirt || BK.shirt) + pline([sh, P(66, -63), P(80, -53)], 4.2 * s, BK.skin);
    out += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(8.5 * s)}" fill="${BK.skin}" stroke="${BK.ink}" stroke-width="${f1(0.35 * s)}"/>`;
    out += `<path d="M${f1(hd[0] - 8.7 * s)} ${f1(hd[1] - 1.6 * s)}a${f1(8.7 * s)} ${f1(8.7 * s)} 0 0 1 ${f1(17.4 * s)} 0Z" fill="${o.helmet || BK.helmet}"/>`;
    out += `<circle cx="${f1(hd[0] + 4.2 * s)}" cy="${f1(hd[1] + 1.2 * s)}" r="${f1(1.15 * s)}" fill="${BK.ink}"/><path d="M${f1(hd[0] + 3 * s)} ${f1(hd[1] + 4.6 * s)}q${f1(2 * s)} ${f1(1.4 * s)} ${f1(4 * s)} 0" fill="none" stroke="${BK.ink}" stroke-width="${f1(0.6 * s)}" stroke-linecap="round"/>`;
  }
  return out;
}
const bikeBB = (x, y, s) => [x + 40 * s, y + 4 * s];
const bikePedal = (x, y, s, ca) => [x + 40 * s + Math.cos(rad(ca)) * 13 * s, y + 4 * s + Math.sin(rad(ca)) * 13 * s];
// スピードの せん（じてんしゃの うしろ）
function speedLines(x, y, k = 1, t = 0) {
  if (k <= 0.02) return '';
  let o = '';
  for (let i = 0; i < 4; i++) { const ph = ((t * 2.2 + i * 0.27) % 1), len = (90 + i * 26) * k; o += `<line x1="${f1(x - ph * 70)}" y1="${y + i * 46}" x2="${f1(x - ph * 70 - len)}" y2="${y + i * 46}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${f1(0.85 * (1 - ph) * clamp(k * 1.5))}"/>`; }
  return o;
}
// そとの けしき（カメラは じてんしゃと いっしょに うごく → けしきは ひだりへ ながれる）。scroll：すすんだ きょり（px）
function roadBg(scroll, gy = 770) {
  let o = `<linearGradient id="bksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="1920" height="1080" fill="url(#bksky)"/>`;
  [[260, 190, 1.0], [1080, 140, 0.8], [1760, 250, 1.1]].forEach(([x, y, s]) => { o += cloud(wrapX(x - scroll * 0.04, 2400) - 240, y, s, '#fff', 0.92); });
  const hp = [];
  for (let x = 0; x <= 1920; x += 40) { const u = x + scroll * 0.1; hp.push(`${x} ${f1(gy - 110 - 60 * Math.sin(u / 310) - 26 * Math.sin(u / 113 + 1))}`); }
  o += `<path d="M0 ${gy}L${hp.join('L')}L1920 ${gy}Z" fill="#cfe5c4"/>`;
  for (let i = 0; i < 8; i++) {
    const x = wrapX(i * 340 + rnd(i, 2) * 120 - scroll * 0.45, 2720) - 400;
    o += i % 3 === 1 ? bhouse(x, gy, 1.3 + rnd(i, 5) * 0.3, ['#c98a78', '#d9a25f', '#b98f6a'][i % 3]) : tree(x, gy, 1.1 + rnd(i, 4) * 0.5, ['#8cc48a', '#9fd09a', '#7fba86'][i % 3]);
  }
  o += `<rect x="0" y="${gy - 12}" width="1920" height="24" fill="#9ccf8a"/><rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="#d9d2c0"/><rect x="0" y="${gy}" width="1920" height="8" fill="#bfb69e"/>`;
  for (let i = 0; i < 9; i++) { const x = wrapX(i * 250 - scroll, 2250) - 260; o += `<rect x="${f1(x)}" y="${gy + 66}" width="130" height="14" rx="7" fill="#fff" opacity="0.85"/>`; }
  return o;
}
const bhouse = (x, y, s, roof) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})"><rect x="-60" y="-80" width="120" height="80" fill="#f4ead8"/><path d="M -78 -76 L 0 -140 L 78 -76 Z" fill="${roof}"/><rect x="-16" y="-44" width="32" height="44" fill="#8a6442"/><rect x="26" y="-64" width="22" height="20" fill="#bfe0f2"/></g>`;
// まるい「ワイプ」（けしきが ながれて いる ときの こどもたち）
const wipe = (id, cx, cy, r, inner) => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fdf3d8"/><g clip-path="url(#${id})">${inner}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`;

// ---------- ラチェット（うしろの じくの だんめん） ----------
// aOut：タイヤがわ（あお）の かいてん、aIn：ペダルがわ（オレンジ）の かいてん（ど、プラスが とけいまわり）。
// aOut − aIn が 30 の ばいすうの とき、つめが はの だんに かかる。aOut だけ すすむと、はの さかが つめを おしあげて、だんを こえると ばねで たにへ おちる（チッ）
const RT = { n: 12, P: 30, eps: 3, rV: 0.80, rT: 0.67, rb: 0.5, L: 0.55, cap: 0.0375, piv: -48 };
function pawlGeom(R, aOut, aIn, k) {
  const th = aIn + k * 180, phiP = th + RT.piv, pv = pol(0, 0, RT.rb * R, phiP), L = RT.L * R;
  const prof = ang => { const u = (((ang - (aOut + RT.eps)) / RT.P) % 1 + 1) % 1; return R * (RT.rT + (RT.rV - RT.rT) * u); };
  // ばねは つめを そとへ おす。そとがわ（たに）から うちへ さがして、はに あたらない いちばん そとの ところで とまる
  let tip = null;
  for (let gm = 90.5; gm <= 128; gm += 0.25) {
    const a = rad(phiP + gm), tx = pv[0] + L * Math.cos(a), ty = pv[1] + L * Math.sin(a);
    tip = [tx, ty];
    if (Math.hypot(tx, ty) + RT.cap * R <= prof(deg(Math.atan2(ty, tx)))) break;
  }
  const sb = pol(0, 0, RT.rb * R, th - 5);                        // ばねの ねもと
  const mid = [lerp(pv[0], tip[0], 0.78), lerp(pv[1], tip[1], 0.78)];
  return { pv, tip, sb, mid, spm: [(sb[0] + mid[0]) / 2, (sb[1] + mid[1]) / 2] };
}
// つめが たにへ おちる（チッ）ときの aOut − aIn（mod 30）
const CLICK_PHASE = (() => {
  let prev = null;
  for (let d = 0; d < 30; d += 0.05) { const r = Math.hypot(...pawlGeom(100, d, 0, 0).tip); if (prev !== null && r - prev > 3) return d; prev = r; }
  return 0;
})();
function ratchet(R, aOut, aIn, o = {}) {
  const { n, P, eps, rV, rT, rb } = RT, ro = aOut + eps;
  let d = '', out = '';
  for (let i = 0; i < n; i++) { const p0 = pol(0, 0, rT * R, ro + i * P), p1 = pol(0, 0, rV * R, ro + (i + 1) * P); d += `${i ? 'L' : 'M'}${f1(p0[0])} ${f1(p0[1])}L${f1(p1[0])} ${f1(p1[1])}`; }
  if (o.spokes) { let sp = ''; for (let i = 0; i < 12; i++) { const a = pol(0, 0, R * 0.98, aOut + i * 30 + 15), b = pol(0, 0, R * 1.7, aOut + i * 30 + 15); sp += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; } out += `<path d="${sp}" stroke="${BK.spoke}" stroke-width="${f1(R * 0.022)}" stroke-linecap="round"/>`; }
  if (o.hiOut > 0) out += `<circle r="${f1(R * 1.03)}" fill="none" stroke="${BK.hi}" stroke-width="${f1(R * 0.07)}" opacity="${0.85 * clamp(o.hiOut)}"/>`;
  out += `<path d="M${-R} 0A${R} ${R} 0 1 1 ${R} 0A${R} ${R} 0 1 1 ${-R} 0Z ${d}Z" fill="${BK.tire}" fill-rule="evenodd" stroke="${BK.tireD}" stroke-width="${f1(R * 0.014)}" stroke-linejoin="round"/>`;
  for (let i = 0; i < n; i++) { const [x, y] = pol(0, 0, R * 0.91, aOut + i * P + 17); out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R * (i === 0 ? 0.042 : 0.026))}" fill="${i === 0 ? '#fff' : '#a9c6dc'}" stroke="${BK.tireD}" stroke-width="${f1(R * 0.008)}"/>`; }
  if (o.hiTeeth > 0) out += `<path d="${d}Z" fill="none" stroke="${BK.hi}" stroke-width="${f1(R * 0.035)}" stroke-linejoin="round" opacity="${clamp(o.hiTeeth)}"/>`;
  // ペダルがわ（オレンジ）
  if (o.hiIn > 0) out += `<circle r="${f1(rb * R + R * 0.035)}" fill="none" stroke="${BK.hi}" stroke-width="${f1(R * 0.07)}" opacity="${0.85 * clamp(o.hiIn)}"/>`;
  out += `<circle r="${f1(rb * R)}" fill="${BK.ped}" stroke="${BK.pedD}" stroke-width="${f1(R * 0.014)}"/>`;
  for (let i = 0; i < 3; i++) { const [x, y] = pol(0, 0, R * 0.29, aIn + 60 + i * 120); out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R * (i === 0 ? 0.075 : 0.05))}" fill="${i === 0 ? '#fff' : '#f4d3b0'}" stroke="${BK.pedD}" stroke-width="${f1(R * 0.01)}"/>`; }
  out += `<circle r="${f1(R * 0.12)}" fill="#fff" stroke="${BK.ink}" stroke-width="${f1(R * 0.014)}"/><circle r="${f1(R * 0.035)}" fill="${BK.ink}"/>`;
  for (let k = 0; k < 2; k++) {
    const { pv, tip, sb, mid } = pawlGeom(R, aOut, aIn, k);
    // ばね（ジグザグ）
    const vx = mid[0] - sb[0], vy = mid[1] - sb[1], vl = Math.hypot(vx, vy) || 1, nx = -vy / vl, ny = vx / vl, zz = [sb];
    for (let i = 1; i < 6; i++) zz.push([sb[0] + vx * i / 6 + nx * (i % 2 ? 1 : -1) * R * 0.036, sb[1] + vy * i / 6 + ny * (i % 2 ? 1 : -1) * R * 0.036]);
    zz.push(mid);
    if (o.hiSpring > 0 && k === 0) out += pline(zz, R * 0.06, BK.hi, `opacity="${0.8 * clamp(o.hiSpring)}"`);
    out += pline(zz, R * 0.03, BK.springD) + pline(zz, R * 0.017, BK.spring);
    if (o.hiPawl > 0) out += pline([pv, tip], R * 0.13, BK.hi, `opacity="${0.8 * clamp(o.hiPawl)}"`);
    out += pline([pv, tip], R * 0.075 + R * 0.012, BK.pawlD) + pline([pv, tip], R * 0.075 - R * 0.012, BK.pawl);
    out += `<circle cx="${f1(pv[0])}" cy="${f1(pv[1])}" r="${f1(R * 0.022)}" fill="${BK.ink}"/>`;
  }
  return out;
}
// まるい のぞきまど（むしめがねで みた ところ）
const LX = 860, LY = 490, LR = 300, LENS = 352;
const lensView = inner => `<clipPath id="lensc"><circle cx="${LX}" cy="${LY}" r="${LENS}"/></clipPath><circle cx="${LX}" cy="${LY}" r="${LENS + 10}" fill="#fff" filter="url(#shadow)"/><circle cx="${LX}" cy="${LY}" r="${LENS}" fill="#f8fbfc"/><g clip-path="url(#lensc)"><g transform="translate(${LX} ${LY})">${inner}</g></g><circle cx="${LX}" cy="${LY}" r="${LENS}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>`;
const lp = (r, a) => pol(LX, LY, LR * r, a);
// ひだりうえの ちいさな じてんしゃ（どこを みて いるか）
function insetBike(o = {}) {
  const x = 130, y = 350, s = 2.0;
  let out = `<rect x="40" y="130" width="420" height="300" rx="28" fill="#fff" filter="url(#shadow)"/><rect x="40" y="${y + 60}" width="420" height="${430 - y - 60}" fill="${BK.gnd}"/><rect x="40" y="402" width="420" height="28" rx="14" fill="${BK.gnd}"/>`;
  out += bike(x, y, s, o);
  out += `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${C.blueUi}" stroke-width="7"/>`;
  out += `<line x1="${x + 24}" y1="${y + 12}" x2="${LX - LENS + 26}" y2="${LY + 60}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.75"/>`;
  return out;
}

const OPTS = [['①', 'うしろの タイヤに「いっぽうつうこう」の しかけ'], ['②', 'タイヤの なかに ばねが はいって いる'], ['③', 'チェーンが のびて ひっぱって いる']];

// 1. つかみ：こいで、あしを とめても、スーッと すすむ
const HK = { x: 800, y: 644, s: 4.2, w: 250 };
SCENES.push({
  id: 'hook',
  draw(t) {
    const c2 = cue(2), c3 = cue(3);
    const tS = cueF(0, 0.72);                                   // あしを とめる
    const rot = HK.w * t, crank = 25 + (HK.w / 1.727) * Math.min(t, tS);
    const scroll = rad(HK.w) * 30 * HK.s * t;
    let out = roadBg(scroll, 770);
    out += speedLines(HK.x - 170, 520, 1, t);
    out += bike(HK.x, HK.y, HK.s, { rot, crank, rider: true });
    out += burst(1510, 500, 'ぴたっ', t, tS, { col: C.redUi, size: 60, end: tS + 1.4 });
    // ペダルは とまって いる ／ タイヤは くるくる
    const [px, py] = bikePedal(HK.x, HK.y, HK.s, crank);
    out += tag(px + 14, py, 1540, 560, 'ペダルは とまって いる', prog(t, cueF(2, 0.42), 0.3), { col: BK.pedD, size: 46 });
    const k2 = prog(t, cueF(2, 0.74), 0.3);
    out += g(arcArrow(HK.x, HK.y, 168, 196, 318, BK.tireD, 14), { o: k2 });
    out += tag(HK.x - 96, HK.y - 150, 470, 300, 'タイヤは くるくる', k2, { col: BK.tireD, size: 46 });
    out += lab(540, 452, 'スーッ', win(t, c2 + 0.2, cueF(2, 0.4), 0.25), { col: C.accent, size: 54 });
    out += pop(bigQ(170), t, c3 + 0.9, 1560, 300);
    // こどもたち（ワイプ）
    out += wipe('hkw', 250, 590, 165, kidShow('S', t, 190, 722, { s: 0.46, start: 0.2, n: 0, bubble: false, look: [7, -3] }) + kidShow('B', t, 322, 722, { s: 0.46, start: 0.4, n: 1, bubble: false, look: [7, -3] }));
    out += talkBubble('B', 452, 372, 326, 722 - (KID_HEAD.B[0] + 10) * 0.46, 46);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 210);
      const l1 = 'じてんしゃは、ペダルを とめても', sz = fit(l1, 1640, 104, 900);
      out += g(`<text x="0" y="0" font-size="${sz}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${BK.tireD}">じてんしゃ</tspan>は、ペダルを とめても</text>`, { x: 960, y: 370, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="${sz}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして すすめるの？</text>`, { x: 960, y: 520, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      // ちいさな じてんしゃが、こがずに スーッと みぎへ
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) {
        const bx = lerp(240, 1400, prog(t, tt0 + 1.5, 4.2)), bs = 2.4, by = 890;
        out += g(`<rect x="160" y="${by + 30 * bs}" width="1600" height="10" rx="5" fill="${BK.gndD}"/>` + speedLines(bx - 100, by - 80, 0.6, t).replace(/#fff/g, '#e3dac4') + bike(bx, by, bs, { rot: deg((bx - 240) / (30 * bs)), crank: 25, rider: true }), { o: bo });
      }
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'あしを とめても、どうして すすめるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(bike(-150, 0, 2.3, { rot: t * 120, crank: 25 }) + text(40, -210, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1712, 400);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. あしの ちからは、チェーンで うしろの タイヤへ
const DV = { x: 700, y: 690, s: 4.6 };
function flowRow(items, t, cx, y, size = 36) {
  const gap = 58, ws = items.map(([s]) => tw(s, size, 700, 0.04) + 60), total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - total / 2, out = '';
  items.forEach(([s, col, st], i) => {
    if (i) out += g(`<path d="M -12 -14 L 12 0 L -12 14 Z" fill="${C.muted}"/>`, { x: x - gap / 2, y, o: prog(t, st, 0.3) });
    out += pop(badge(s, { fill: col, size, pad: 30 }), t, st, x + ws[i] / 2, y); x += ws[i] + gap;
  });
  return out;
}
SCENES.push({
  id: 'drive',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const { x, y, s } = DV, gy = y + 30 * s;
    const crank = 25 + 95 * t, rot = (crank - 25) * 1.727;
    let out = paperBg() + `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="${BK.gnd}"/><rect x="0" y="${gy}" width="1920" height="6" fill="${BK.gndD}"/>`;
    const tP = c0 + 0.2, tR = cueF(0, 0.5), tC = c1 + 0.3, tG = cueF(1, 0.6), tT = cueF(2, 0.5);
    const pulse = 0.75 + 0.25 * Math.sin(t * 6);
    out += bike(x, y, s, { rot, crank, rider: true, hi: { pedal: win(t, tP, tR + 0.6, 0.3) * pulse, ring: win(t, tR, c1 + 0.4, 0.3) * pulse, chain: win(t, tC, c2 + 0.3, 0.3) * pulse, cog: win(t, tG, tT + 0.5, 0.3) * pulse, tire: prog(t, tT, 0.3) * pulse } });
    const [bx, by] = bikeBB(x, y, s);
    // まわる むき
    out += g(arcArrow(bx, by, 86, 300, 420, BK.pedD, 12), { o: win(t, tR, c1 + 0.4, 0.3) });
    out += g(arcArrow(x, y, 30 * s + 30, 196, 300, BK.tireD, 14), { o: prog(t, tT, 0.3) });
    // なまえ
    const [ppx, ppy] = bikePedal(x, y, s, crank);
    out += tag(ppx + 10, ppy + 4, 1600, 730, 'ペダル', prog(t, tP, 0.3), { col: C.ink, size: 48 });
    out += tag(bx + 9.5 * s - 4, by - 8, 1600, 590, 'まえの はぐるま', prog(t, tR, 0.3), { col: BK.pedD, size: 46 });
    out += tag(x + 20 * s, y - 4.6 * s, 540, 296, 'チェーン', prog(t, tC, 0.3), { col: C.ink, size: 48 });
    out += tag(x - 4.5 * s, y - 4, 290, 470, 'うしろの はぐるま', prog(t, tG, 0.3), { col: BK.pedD, size: 42 });
    out += tag(x - 25 * s, y + 13 * s, 290, 610, 'うしろの タイヤ', prog(t, tT, 0.3), { col: BK.tireD, size: 44 });
    // ちからの とおりみち
    out += flowRow([['ペダル', C.ink, tP], ['まえの はぐるま', BK.pedD, tR], ['チェーン', C.ink, tC], ['うしろの はぐるま', BK.pedD, tG], ['タイヤ', BK.tireD, tT]], t, 1150, 168, 34);
    return out + topBadge();
  },
});

// 4. うしろの タイヤの まんなかに「いっぽうつうこう」の しかけ（ラチェット）
SCENES.push({
  id: 'ratchet',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg();
    const zt = c1 - 0.9, zk = eio(prog(t, zt, 0.9));
    if (zk < 1) {
      // じてんしゃ → うしろの じくへ ズーム
      const { x, y, s } = DV, gy = y + 30 * s, K = lerp(1, 6, zk), hx = lerp(x, LX, zk), hy = lerp(y, LY, zk);
      let a = `<rect x="-400" y="${gy}" width="2800" height="600" fill="${BK.gnd}"/>` + bike(x, y, s, { rot: 40, crank: 25, rider: true });
      a = `<g transform="translate(${f1(hx)} ${f1(hy)}) scale(${f1(K)}) translate(${-x} ${-y})">${a}</g>`;
      out += g(a, { o: 1 - prog(t, zt + 0.5, 0.4) });
      const pk = win(t, 0.5, zt + 0.1, 0.3);
      out += g(`<circle cx="${x}" cy="${y}" r="${52 + Math.sin(t * 6) * 8}" fill="none" stroke="${C.red}" stroke-width="10"/>`, { o: pk });
      out += tag(x - 40, y - 44, 330, 380, 'ここ！', pk, { col: C.red, size: 56 });
    }
    const bO = prog(t, zt + 0.45, 0.45);
    if (bO > 0) {
      const A0 = -10;
      const hIn = win(t, c2, c3 - 0.1, 0.3), hOut = win(t, c3, cueF(3, 0.55), 0.3), hT = win(t, cueF(3, 0.55), c4 - 0.1, 0.3), hS = win(t, cueF(4, 0.05), cueF(4, 0.45), 0.25), hP = win(t, cueF(4, 0.4), cueE(4) + 0.4, 0.3);
      const pulse = 0.7 + 0.3 * Math.sin(t * 6);
      let b = lensView(ratchet(LR, A0, A0, { spokes: true, hiIn: hIn * pulse, hiOut: hOut * pulse, hiTeeth: hT * pulse, hiSpring: hS * pulse, hiPawl: hP * pulse }));
      b += insetBike({ rot: 40, crank: 25 });
      b += pop(badge('ラチェット', { fill: C.ink, size: 56, pad: 46 }), t, c1 + 0.2, 1540, 190);
      // いっぽうつうこう
      const ow = win(t, cueF(1, 0.36), c2 - 0.2, 0.3);
      if (ow > 0) {
        let c = card(600, 400) + ctext(0, -140, 'いっぽうつうこう', { size: 48, w: 900, fill: C.ink });
        c += g(arcArrow(0, 0, 50, 150, 400, BK.tireD, 13) + g(okIcon(), { x: 0, y: 0, s: 1.0 }), { x: -150, y: 10 }) + ctext(-150, 118, 'まわる', { size: 42, w: 900, fill: C.accent });
        c += g(arcArrow(0, 0, 50, 30, -220, C.muted, 13, -1) + g(batsu(26), { x: 0, y: 0 }), { x: 150, y: 10, o: prog(t, cueF(1, 0.5), 0.3) }) + g(ctext(150, 118, 'まわらない', { size: 42, w: 900, fill: C.red }), { o: prog(t, cueF(1, 0.5), 0.3) });
        b += g(c, { x: 1540, y: 500, o: ow, s: lerp(0.94, 1, eo(ow)) });
      }
      // ぶひんの なまえ
      const pg = pawlGeom(LR, A0, A0, 0);
      const [ox, oy] = lp(0.33, 62), [ux, uy] = lp(0.92, -36), [tx, ty] = lp(0.705, 33);
      b += tag(ox, oy, 1560, 786, 'ペダルと つながる', prog(t, c2 + 0.2, 0.3), { col: BK.pedD, size: 42 });
      b += tag(ux, uy, 1560, 316, 'タイヤと つながる', prog(t, c3 + 0.2, 0.3), { col: BK.tireD, size: 42 });
      b += tag(tx, ty, 1560, 670, 'は', prog(t, cueF(3, 0.6), 0.3), { col: BK.tireD, size: 50 });
      b += tag(LX + pg.spm[0], LY + pg.spm[1], 1560, 548, 'ばね', prog(t, cueF(4, 0.08), 0.3), { col: BK.springD, size: 48 });
      b += tag(LX + pg.tip[0] - 20, LY + pg.tip[1] - 16, 1560, 432, 'つめ', prog(t, cueF(4, 0.42), 0.3), { col: BK.pawlD, size: 50 });
      out += g(b, { o: bO });
    }
    out += pop(chameleon(NOW.t, { holdLens: true, eyeL: -20, eyeR: -20 }), t, 0.5, 130, 838, { s: 0.7 });
    return out + topBadge();
  },
});

// 5. こぐと、つめが はに ひっかかる → タイヤも いっしょに まわる
const WR = 60;   // ラチェットの まわる はやさ（ど／びょう）
SCENES.push({
  id: 'pedal',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    const t0 = cueF(0, 0.22), tK = t0 + 1.0;                    // こぎはじめ → カチッ
    const aIn = -28 + 18 * eio(prog(t, t0, 1.0)) + WR * Math.max(0, t - tK), aOut = Math.max(-10, aIn);
    let out = paperBg();
    out += lensView(ratchet(LR, aOut, aIn, { spokes: true, hiPawl: win(t, tK - 0.1, tK + 1.2, 0.2) }));
    out += insetBike({ rot: (aOut + 10) * 1.2, crank: 25 + (aIn + 28) * 0.7, rider: true });
    // まわる むき
    out += g(arcArrow(LX, LY, LR * 0.31, 110, 250, '#fff', 13), { o: prog(t, t0, 0.3) * 0.95 });
    out += g(arcArrow(LX, LY, LR * 0.91, 96, 150, '#fff', 12), { o: prog(t, tK, 0.3) * 0.95 });
    out += burst(1300, 232, 'カチッ', t, tK, { col: BK.pawlD, size: 62, end: tK + 1.5 });
    out += lab(1560, 220 + 150, 'つめが はに ひっかかる', prog(t, tK + 0.2, 0.3), { col: BK.pawlD, size: 42 });
    out += lab(1560, 520, 'こぐ ちからが つたわる', prog(t, c1 + 0.3, 0.3), { col: BK.pedD, size: 42 });
    out += lab(1560, 670, 'タイヤも いっしょに まわる', prog(t, cueF(1, 0.5), 0.3), { col: BK.tireD, size: 40 });
    const ak = prog(t, c1 + 0.3, 0.3);
    out += g(arrow2(1560, 566, 1560, 622, C.muted, 10), { o: prog(t, cueF(1, 0.5), 0.3) }) + g(arrow2(1560, 416, 1560, 472, C.muted, 10), { o: ak });
    out += pop(chameleon(NOW.t, { holdLens: true, eyeL: -20, eyeR: -20 }), t, -1, 130, 838, { s: 0.7 });
    return out + topBadge();
  },
});

// 6. あしを とめると、つめは はの うえを すべるだけ（チッチッチッ）
const coastStop = () => cueF(0, 0.3);
SCENES.push({
  id: 'coast',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const tS = coastStop();
    const aOut = -10 + WR * (t - tS), aIn = -10 + WR * (Math.min(t, tS) - tS);
    let out = paperBg();
    const st = t > tS;
    out += lensView(ratchet(LR, aOut, aIn, { spokes: true, hiPawl: win(t, c1 + 0.2, c2 - 0.2, 0.3) * 0.8 }));
    out += insetBike({ rot: (aOut + 10) * 1.2, crank: 25 + (aIn + 10) * 0.7, rider: true });
    out += g(arcArrow(LX, LY, LR * 0.31, 110, 250, '#fff', 13), { o: (1 - prog(t, tS, 0.25)) * 0.95 });
    out += g(arcArrow(LX, LY, LR * 0.91, 96, 150, '#fff', 12), { o: 0.95 });
    out += burst(1290, 600, 'ぴたっ', t, tS, { col: C.redUi, size: 58, end: tS + 1.3 });
    // いまの ようす
    let sc = card(640, 250);
    const row = (y, col, name, state, scol) => `<circle cx="-262" cy="${y}" r="24" fill="${col}"/>` + text(-222, y + 2, name, { size: 40, w: 900, anchor: 'start' }) + g(badge(state, { fill: scol, size: 38, pad: 28 }), { x: 206, y });
    sc += row(-56, BK.ped, 'ペダルがわ', st ? 'とまる' : 'まわる', st ? C.redUi : C.accent) + row(56, BK.tire, 'タイヤがわ', 'まわる', C.accent);
    out += pop(sc, t, 0.3, 1560, 300);
    // はが つめを おしあげる → すべるだけ
    const pg = pawlGeom(LR, aOut, aIn, 0);
    const k1 = win(t, c1 + 0.4, c2 - 0.2, 0.3);
    if (st) out += tag(LX + pg.tip[0] + 10, LY + pg.tip[1] - 6, 1560, 520, 'はが つめを おしあげる', k1, { col: BK.pawlD, size: 40 });
    out += lab(1560, 650, 'つめは すべるだけ', win(t, cueF(1, 0.6), c2 - 0.2, 0.3), { col: C.ink, size: 44 });
    out += lab(1560, 520, 'タイヤだけ まわる', win(t, c2 + 0.3, c3 - 0.2, 0.3), { col: BK.tireD, size: 44 });
    out += lab(1560, 650, 'ペダルは とまった まま', win(t, cueF(2, 0.45), c3 - 0.2, 0.3), { col: BK.pedD, size: 42 });
    // チッ・チッ・チッ（つめが たにへ おちる たび）
    if (t > c3 - 0.2) {
      const kc = Math.floor((WR * (t - tS) - CLICK_PHASE) / RT.P), tc = tS + (CLICK_PHASE + kc * RT.P) / WR, dt = t - tc;
      if (kc >= 0 && dt >= 0 && dt < 0.34) {
        const o = 1 - prog(dt, 0.2, 0.14), sc2 = lerp(0.7, 1.1, eo(clamp(dt / 0.15)));
        const chi = text(0, 0, 'チッ', { size: 62, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` });
        const [ax, ay] = lp(0.98, -30), [bx2, by2] = lp(0.98, 150);
        out += g(chi, { x: ax, y: ay, o, s: sc2 }) + g(chi, { x: bx2, y: by2, o, s: sc2 });
      }
      out += pop(badge('チッ チッ チッ', { fill: C.redUi, size: 50, pad: 40 }), t, cueF(3, 0.45), 1500, 500, { end: c4 - 0.1 });
    }
    out += kidShow('S', t, 1716, 846, { s: 0.42, start: c3 + 0.4, n: 0, bubble: false, look: [-7, -3] });
    out += talkBubble('S', 1530, 540, 1700, 846 - (KID_HEAD.S[0] + 12) * 0.42, 42);
    out += pop(chameleon(NOW.t, { holdLens: true, eyeL: -20, eyeR: -20 }), t, -1, 130, 838, { s: 0.7 });
    return out + topBadge();
  },
});

// 7. うごいて いる ものは、うごきつづけようと する → だんだん おそく
SCENES.push({
  id: 'inertia',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), D = sceneDur(NOW.i);
    const v0 = rad(HK.w) * 30 * HK.s, Dd = Math.max(1, D - c1), tau = clamp(t - c1, 0, Dd), kEnd = 0.2;
    const v = v0 * (1 - (1 - kEnd) * tau / Dd), k = v / v0;
    const scroll = v0 * Math.min(t, c1) + v0 * (tau - (1 - kEnd) * tau * tau / (2 * Dd));
    let out = roadBg(scroll + 700, 770);
    out += speedLines(HK.x - 170, 520, k, t);
    out += bike(HK.x, HK.y, HK.s, { rot: deg(scroll / (30 * HK.s)), crank: 25, rider: true });
    // すすむ いきおい（やじるしの ながさ＝はやさ）
    const ax = 1310, ay = 560, len = 110 + 380 * k;
    out += g(arrow2(ax, ay, ax + len, ay, C.accent, 26), { o: prog(t, c0 + 0.4, 0.3) });
    out += lab(1540, 420, 'うごきつづけようと する', prog(t, cueF(0, 0.3), 0.3), { col: C.accent, size: 42 });
    out += lab(1590, 700, 'だんだん おそく', prog(t, cueF(1, 0.5), 0.3), { col: C.redUi, size: 46 });
    const [px, py] = bikePedal(HK.x, HK.y, HK.s, 25);
    out += tag(px + 10, py + 6, 420, 330, 'あしは とめた まま', prog(t, c0 + 0.6, 0.3), { col: BK.pedD, size: 44 });
    return out + topBadge();
  },
});

// 8. しかけが なかったら ／ 1860ねんだいの じてんしゃ
// むかしの じてんしゃ（ベロシペード）。x, y：うしろの じく。ペダルは まえの くるまの じくに じかに ついて いる
//   rot：まえの くるま（と ペダル）の かいてん。up：0＝ペダルを ふむ、1＝あしを「あしのせ」に あげる
function velo(x, y, s, { rot = 0, up = 0, hiPedal = 0, hiRest = 0 } = {}) {
  const P = (px, py) => [x + px * s, y + py * s];
  const R = P(0, 0), F = P(74, -8), rr = 22 * s, rf = 30 * s, cl = 9.5 * s;
  const pd = a => [F[0] + Math.cos(rad(a)) * cl, F[1] + Math.sin(rad(a)) * cl];
  const p1 = pd(rot), p2 = pd(rot + 180);
  const pedal = p => `<rect x="${f1(p[0] - 5 * s)}" y="${f1(p[1] - 1.6 * s)}" width="${f1(10 * s)}" height="${f1(3.2 * s)}" rx="${f1(1.1 * s)}" fill="${BK.pawl}" stroke="${BK.ink}" stroke-width="${f1(0.3 * s)}"/>`;
  const wopt = { spokes: 12, tire: BK.woodD, spoke: BK.wood, rim: '#b99a78', mark: '#fff' };
  const hip = P(30, -49), sh = P(41, -77), hd = P(45, -90), Lg = 35 * s;
  const rest = P(86, -47), f1p = [lerp(p1[0], rest[0], up), lerp(p1[1] - 2 * s, rest[1] - 1.5 * s, up)], f2p = [lerp(p2[0], rest[0] - 3 * s, up), lerp(p2[1] - 2 * s, rest[1] - 2.5 * s, up)];
  let out = '';
  out += legIK(hip, f2p, Lg, 6 * s, BK.pantsD, s) + pline([F, p2], 2.4 * s, BK.ink) + pedal(p2);
  out += bwheel(R[0], R[1], rr, rot * (rf / rr), wopt) + bwheel(F[0], F[1], rf, rot, wopt);
  out += pline([R, P(24, -41), P(66, -41), F], 4.2 * s, '#b0835a');
  out += pline([P(66, -41), P(63, -53)], 3 * s, BK.ink) + pline([P(57, -54), P(69, -53)], 3.4 * s, BK.ink);
  out += pline([P(18, -45), P(38, -45)], 5 * s, BK.ink);
  // あしのせ（まえへ つきでた ぼう）
  if (hiRest > 0) out += `<circle cx="${f1(rest[0])}" cy="${f1(rest[1])}" r="${f1(9 * s)}" fill="${BK.hi}" opacity="${0.7 * clamp(hiRest)}"/>`;
  out += pline([P(66, -41), P(78, -45), P(90, -45.5)], 2.6 * s, BK.ink);
  if (hiPedal > 0) out += `<circle cx="${f1(F[0])}" cy="${f1(F[1])}" r="${f1(cl + 6 * s)}" fill="${BK.hi}" opacity="${0.6 * clamp(hiPedal)}"/>`;
  out += `<circle cx="${f1(F[0])}" cy="${f1(F[1])}" r="${f1(3 * s)}" fill="${BK.ink}"/>` + pline([F, p1], 2.4 * s, BK.ink) + pedal(p1);
  out += legIK(hip, f1p, Lg, 6.4 * s, BK.pants, s);
  out += pline([hip, sh], 10 * s, '#5f9e86') + pline([sh, P(52, -62), P(63, -54)], 4 * s, BK.skin);
  out += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(8.2 * s)}" fill="${BK.skin}" stroke="${BK.ink}" stroke-width="${f1(0.35 * s)}"/>`;
  out += `<rect x="${f1(hd[0] - 6.5 * s)}" y="${f1(hd[1] - 19 * s)}" width="${f1(13 * s)}" height="${f1(12.5 * s)}" rx="${f1(1.2 * s)}" fill="${BK.ink}"/><rect x="${f1(hd[0] - 10.5 * s)}" y="${f1(hd[1] - 8 * s)}" width="${f1(21 * s)}" height="${f1(2.6 * s)}" rx="${f1(1.3 * s)}" fill="${BK.ink}"/>`;
  out += `<circle cx="${f1(hd[0] + 4 * s)}" cy="${f1(hd[1] + 0.8 * s)}" r="${f1(1.1 * s)}" fill="${BK.ink}"/><path d="M${f1(hd[0] + 2.6 * s)} ${f1(hd[1] + 4.2 * s)}q${f1(2.2 * s)} ${f1(1.6 * s)} ${f1(4.4 * s)} -0.4" fill="none" stroke="${BK.ink}" stroke-width="${f1(0.6 * s)}" stroke-linecap="round"/>`;
  return out;
}
const SLOPE = 12, SL0 = 470;
SCENES.push({
  id: 'old',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = '';
    const aO = 1 - prog(t, c1 - 0.6, 0.5), bO = prog(t, c1 - 0.4, 0.5);
    if (aO > 0) {
      // くだりざか。しかけが ないと、ペダルも あしも ぐるぐる
      const tg = Math.tan(rad(SLOPE)), sy = x => SL0 + x * tg, s = 4.0, wr = 30 * s;
      const vv = 1000, scroll = vv * t, rot = deg(scroll / wr), crank = 25 + rot / 1.727;
      let a = `<rect width="1920" height="1080" fill="#d7eefa"/>` + cloud(wrapX(400 - scroll * 0.03, 2400) - 240, 170, 1, '#fff', 0.9) + cloud(wrapX(1500 - scroll * 0.03, 2400) - 240, 250, 0.8, '#fff', 0.9);
      for (let i = 0; i < 7; i++) { const x = wrapX(i * 420 + rnd(i, 7) * 150 - scroll * 0.6, 2940) - 500; a += tree(x, sy(x) + 6, 1.2 + rnd(i, 4) * 0.5, ['#8cc48a', '#9fd09a', '#7fba86'][i % 3]); }
      a += `<path d="M0 ${SL0}L1920 ${f1(sy(1920))}V1080H0Z" fill="#d9d2c0"/><path d="M0 ${SL0}L1920 ${f1(sy(1920))}" stroke="#bfb69e" stroke-width="10"/>`;
      for (let i = 0; i < 9; i++) { const x = wrapX(i * 260 - scroll, 2340) - 280; a += `<g transform="translate(${f1(x)} ${f1(sy(x) + 62)}) rotate(${SLOPE})"><rect x="0" y="0" width="130" height="14" rx="7" fill="#fff" opacity="0.85"/></g>`; }
      const cx = 640, ax = cx + Math.sin(rad(SLOPE)) * wr, ay = sy(cx) - Math.cos(rad(SLOPE)) * wr;
      a += `<g transform="translate(${f1(ax)} ${f1(ay)}) rotate(${SLOPE})">${speedLines(-150, -130, 1, t)}${bike(0, 0, s, { rot, crank, rider: true })}</g>`;
      // あせ
      const hx = ax + 310, hy = ay - 330;
      for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; a += `<path d="M 0 -12 Q 9 2 0 8 Q -9 2 0 -12 Z" fill="#6ab7e6" transform="translate(${f1(hx - 70 - ph * 90 - i * 14)} ${f1(hy - 40 + ph * 30 - i * 26)})" opacity="${f1(1 - ph)}"/>`; }
      a += pop(badge('しかけが なかったら…', { fill: C.ink, size: 46, pad: 40 }), t, c0 + 0.2, 1400, 190);
      const bbx = ax + (40 * s) * Math.cos(rad(SLOPE)) - (4 * s) * Math.sin(rad(SLOPE)), bby = ay + (40 * s) * Math.sin(rad(SLOPE)) + (4 * s) * Math.cos(rad(SLOPE));
      a += g(arcArrow(bbx, bby, 92, 290, 560, C.red, 13), { o: prog(t, cueF(0, 0.42), 0.3) });
      a += tag(bbx + 70, bby - 60, 1480, 340, 'ペダルも あしも ぐるぐる', prog(t, cueF(0, 0.5), 0.3), { col: C.red, size: 44 });
      a += lab(1480, 470, 'あしを とめられない', prog(t, cueF(0, 0.74), 0.3), { col: C.ink, size: 44 });
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      // 1860ねんだいの じてんしゃ
      const vx = 560, vy = 660, s = 4.8, gy = vy + 22 * s;
      const tU = c2 + 0.5, up = eio(prog(t, tU, 0.8));
      const w1 = 45, w2 = 150, tb = Math.max(0, t - c1);
      const tau = Math.max(0, t - tU), rot = w1 * tb + (w2 - w1) * (tau < 1 ? tau * tau / 2 : tau - 0.5);   // ゆっくり → スーッ
      const scroll = rad(rot) * 30 * s;
      let b = paperBg() + `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="${BK.gnd}"/><rect x="0" y="${gy}" width="1920" height="6" fill="${BK.gndD}"/>`;
      for (let i = 0; i < 9; i++) { const x = wrapX(i * 250 - scroll, 2250) - 260; b += `<rect x="${f1(x)}" y="${gy + 34}" width="110" height="10" rx="5" fill="${BK.gndD}"/>`; }
      b += speedLines(vx - 150, 470, up * 0.9, t).replace(/#fff/g, '#d8cfb8');
      b += velo(vx, vy, s, { rot, up, hiPedal: win(t, cueF(1, 0.3), c2 + 0.2, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)), hiRest: win(t, cueF(2, 0.15), cueF(2, 0.75), 0.3) * (0.7 + 0.3 * Math.sin(t * 6)) });
      b += pop(badge('1860ねんだいの じてんしゃ', { fill: C.ochre, size: 46, pad: 40 }), t, c1 - 0.1, 1420, 150);
      const fx = vx + 74 * s, fy = vy - 8 * s, rx = vx + 86 * s, ry = vy - 47 * s;
      b += tag(fx + 10, fy + 10, 1540, 372, 'ペダル', prog(t, cueF(1, 0.3), 0.3), { col: BK.pawlD, size: 48 });
      b += lab(1530, 560, 'まえの タイヤに じかに', win(t, cueF(1, 0.55), c2 - 0.1, 0.3), { col: C.ink, size: 42 });
      b += tag(rx + 6, ry - 6, 1540, 256, 'あしのせ', prog(t, cueF(2, 0.2), 0.3), { col: C.ink, size: 48 });
      b += lab(330, 330, 'あしを あげて スーッ', win(t, cueF(2, 0.5), 1e9, 0.3), { col: C.accent, size: 42 });
      // けしきが ながれて いるので、こどもは ワイプで
      b += g(wipe('oldw', 1740, 728, 116, kidShow('B', t, 1740, 826, { s: 0.45, start: c2 + 1.0, n: 0, bubble: false, look: [-7, -3] })), { o: prog(t, c2 + 0.8, 0.3) });
      b += talkBubble('B', 1530, 570, 1728, 826 - (KID_HEAD.B[0] + 8) * 0.45, 42);
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 9. 正解 と みてみよう
const kidFace = (s = 1) => `<g transform="scale(${s})"><circle cx="0" cy="-70" r="62" fill="${CH.skin}"/><path d="M -62 -74 A 62 62 0 0 1 62 -74 Q 30 -108 0 -100 Q -34 -108 -62 -74 Z" fill="${CH.hairB}"/><circle cx="-22" cy="-66" r="7" fill="${CH.hairB}"/><circle cx="22" cy="-66" r="7" fill="${CH.hairB}"/><path d="M -14 -40 Q 0 -30 14 -40" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/></g>`;
const earIcon = (s = 1) => `<g transform="scale(${s})"><path d="M -8 34 Q -34 10 -30 -18 Q -26 -50 6 -50 Q 36 -50 36 -18 Q 36 4 18 14 Q 8 22 8 34 Z" fill="${CH.skin}" stroke="${BK.skinD}" stroke-width="5" stroke-linejoin="round"/><path d="M -12 -14 Q -10 -32 6 -32 Q 20 -32 20 -18 Q 20 -8 8 -2" fill="none" stroke="${BK.skinD}" stroke-width="5" stroke-linecap="round"/></g>`;
const fingerPt = (x, y, r = 0, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})"><rect x="-20" y="-150" width="40" height="170" rx="20" fill="${CH.skin}" stroke="${BK.skinD}" stroke-width="5"/><path d="M -11 2 Q 0 12 11 2 L 11 -14 Q 0 -22 -11 -14 Z" fill="#fbe9dc" stroke="${BK.skinD}" stroke-width="3"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['こぐと つめが かかる', BK.pedD], ['とめると つめが すべる', BK.pawlD], ['タイヤだけ まわる', BK.tireD]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'おとなが こいで あしを とめたら、はなれて きく', C.ink, c1],
        [okIcon(), 'きこえたら、うしろの タイヤを みる', C.ink, c2],
        [okIcon(), 'とめて ある じてんしゃの はぐるまを めで たどる', C.ink, c3],
        [warnIcon(0.5), 'はしって いる じてんしゃに ちかづかない', C.red, c4],
        [warnIcon(0.5), 'はぐるまや チェーンに ゆびを いれない', C.red, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 106); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="#eef6f1"/><rect x="-270" y="96" width="540" height="64" fill="${BK.gnd}"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const bs = 2.1, bxx = -200;
        let q = bike(bxx, 96 - 30 * bs, bs, { rot: t * 200, crank: 25, rider: true });
        const kc = Math.floor(t * 3), dt = t * 3 - kc;
        q += g(text(0, 0, 'チッ', { size: 40, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` }), { x: bxx + 10 + (kc % 2) * 30, y: -30 - (kc % 3) * 22, o: 1 - dt });
        q += g(kidFace(0.82), { x: 196, y: 96 }) + g(earIcon(0.8), { x: 132, y: -4 });
        q += g(arrow2(20, -200, -40, -200, C.accent, 9) + arrow2(60, -200, 130, -200, C.accent, 9), {}) + ctext(40, -238, 'はなれて', { size: 34, w: 900, fill: C.accent });
        p += g(clip('lk1', q) + ctext(0, 212, 'はなれて みみを すます', { size: 40, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const bs = 3.0, bxx = -170, byy = 96 - 30 * bs;
        let q = bike(bxx, byy, bs, { rot: t * 200, crank: 25, hi: { tire: 0.7 + 0.3 * Math.sin(t * 6) } });
        q += arcArrow(bxx, byy, 30 * bs + 22, 200, 300, BK.tireD, 11);
        const [qx, qy] = bikePedal(bxx, byy, bs, 25);
        q += tag(qx + 8, qy, 150, -210, 'とまって いる', 1, { col: BK.pedD, size: 30 });
        q += tag(bxx - 40, byy - 70, -150, -236, 'まわって いる', 1, { col: BK.tireD, size: 30 });
        p += g(clip('lk2', q) + ctext(0, 212, 'うしろの タイヤを みる', { size: 40, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const bs = 3.6, bxx = -170, byy = 96 - 30 * bs;
        const hk = 0.6 + 0.4 * Math.sin(t * 5);
        let q = bike(bxx, byy, bs, { rot: 30, crank: 25, hi: { chain: hk, cog: hk, ring: hk } });
        q += g(eyeIcon(0.42), { x: -180, y: -205 });
        p += g(clip('lk3', q) + ctext(0, 212, 'はぐるまと チェーンを たどる', { size: 38, w: 900, fill: C.ink }), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        const bs = 2.0, u = ((t - c4) * 0.35) % 1, bxx = lerp(-420, 60, u);
        let q = speedLines(bxx - 60, -30, 0.5, t).replace(/#fff/g, '#b9c9c0') + bike(bxx, 96 - 30 * bs, bs, { rot: deg((bxx + 420) / (30 * bs)), crank: 25 + deg((bxx + 420) / (30 * bs)) / 1.727, rider: true });
        q += g(kidFace(0.82), { x: 206, y: 96 });
        q += g(batsu(40), { x: 110, y: -150, o: prog(t, c4 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.6, 0.3))) });
        p += g(clip('lk4', q) + ctext(0, 212, 'ちかづかない', { size: 44, w: 900, fill: C.red }), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        const bs = 7.5, bxx = -70, byy = 30;
        let q = bike(bxx, byy, bs, { rot: 30, crank: 25 });
        q += fingerPt(150 - Math.sin(t * 3) * 10, -70 + Math.sin(t * 3) * 10, 215, 0.95);
        q += g(batsu(52), { x: 150, y: -150, o: prog(t, c5 + 0.7, 0.25), s: lerp(1.5, 1, eo(prog(t, c5 + 0.7, 0.3))) });
        p += g(clip('lk5', q) + ctext(0, 212, 'ゆびを いれない', { size: 44, w: 900, fill: C.red }), { o: p5 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「じてんしゃは、ペダルを とめても どうして まえに すすめるの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
