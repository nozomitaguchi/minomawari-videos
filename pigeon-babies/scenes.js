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
const TOPIC = 'ハトの あかちゃん';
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
// みのまわり図鑑 動画「ハトの あかちゃんは、どこに いるの？」（ハトの あかちゃん）
// 出どころ：everyday-trivia trivia/bird-pigeon-babies.md（絵の見本：assets/figures-pigeon.js、メモ：ideas/notes/pigeon-babies.md）
// 色の約束：おとなの ハト＝はいいろ（くびが みどりと むらさきに ひかる・めは オレンジ・しろい こぶ）、
// わかい ハト＝くすんだ はいいろ（めは くろっぽい・こぶは ちいさく ピンクっぽい）、ヒナ＝ピンクに きいろい うぶげ、
// す＝ちゃいろの えだ、ミルク＝うすい きいろ、オスの ふだ＝あお、メスの ふだ＝あか

const PB = {
  body: '#a4adb8', belly: '#c6cdd5', wing: '#8792a0', wing2: '#6f7a88', dark: '#4d5863',
  neck: '#4fae90', neck2: '#9a80cc', beak: '#3d4650', cere: '#fffdf6', eye: '#ee7a26', foot: '#d9705f',
  yBody: '#a8aaac', yBelly: '#c7c9ca', yWing: '#8e9296', yWing2: '#7a7f85', yNeck: '#979a9c', yEye: '#4a372b', yCere: '#dba6ae',
  pink: '#f3c6bf', pinkD: '#e3a59c', down: '#e8b93a', nest: '#b0835a', nestD: '#8a6340', nestL: '#cfa57a',
  egg: '#fffdf6', milk: '#f7e6a4', milkD: '#d2a93a',
  wall: '#dfe2de', wallD: '#b4bab4', wallDD: '#8f9690', slab: '#eceeea', recess: '#7f8782', back: '#c9cdc8',
  cliff: '#c8b494', cliffD: '#a08a68', rain: '#5f93c4', grass: '#8ccd7c', grass2: '#6fb868', sand: '#ead9b4',
  male: '#35657f', female: '#a85a4d',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;

// ---------- 道具 ----------
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const sexTag = (x, y, male, o = 1) => g(badge(male ? 'オス' : 'メス', { fill: male ? PB.male : PB.female, size: 34, pad: 24 }), { x, y, o });
// だめ の しるし（赤い まると ななめの 線）
const noSign = (r = 70) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.14}"/><line x1="${-r * 0.7}" y1="${-r * 0.7}" x2="${r * 0.7}" y2="${r * 0.7}" stroke="${C.red}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;

// ---------- ハトの道具 ----------
// はね1まい（つけ根が (0,0)、先が上）
const leaf = (L, w, fill, ln = PB.dark, sw = 3) => `<path d="M 0 0 C ${-w} ${-L * 0.25} ${-w} ${-L * 0.8} 0 ${-L} C ${w} ${-L * 0.8} ${w} ${-L * 0.25} 0 0 Z" fill="${fill}" stroke="${ln}" stroke-width="${sw}" stroke-linejoin="round"/><line x1="0" y1="${-L * 0.08}" x2="0" y2="${-L * 0.92}" stroke="${ln}" stroke-width="${sw * 0.8}" opacity="0.55"/>`;
// はばたき。かえすのは [k（つばさの上下 1〜-0.85）, open（はねの すきま 0〜1）]
function flap(u, down = 0.45) {
  u = ((u % 1) + 1) % 1;
  if (u < down) { const f = u / down; return [lerp(1, -0.85, eio(f)), 0]; }
  const f = (u - down) / (1 - down); return [lerp(-0.85, 1, eio(f)), clamp(f * 6) * clamp((1 - f) * 6)];
}
const WL = [120, 142, 164, 184, 200, 206, 192];
function wingSide(open = 0, c1 = PB.wing, c2 = PB.wing2, ln = PB.dark) {
  let s = '';
  for (let i = 0; i < 7; i++) {
    const a = lerp(-60, 8, i / 6), w = i >= 2 ? lerp(30, 8, open) : 30;
    s += `<g transform="translate(-4 -34) rotate(${a})">${leaf(WL[i], w, i % 2 ? c2 : c1, ln)}</g>`;
  }
  return s + `<ellipse cx="-10" cy="-30" rx="44" ry="50" fill="${c1}" stroke="${ln}" stroke-width="3" transform="rotate(-24 -10 -30)"/><path d="M -36 -36 Q -12 -54 16 -42 M -38 -14 Q -10 -30 22 -18" fill="none" stroke="${ln}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`;
}
// ハト（よこ向き。dir=1 で 右むき、-1 で 左むき）。(x,y) は からだの まん中。足の先は y + 92*s。
//   k：つばさの上下（null なら たたむ）、step：あるく ときの 足の 進み、head：あたまを さげる 角度、
//   young：わかい ハト、twig：くちばしに えだ、crop：のどの ふくろ（そのう）を 光らせる 0〜1、sit：すに すわる（足を かかない）
function pigeon(x, y, s, { k = null, open = 0, dir = 1, step = null, head = 0, young = false, twig = false, crop = 0, sit = false, gape = false } = {}) {
  const P = young ? { body: PB.yBody, belly: PB.yBelly, w1: PB.yWing, w2: PB.yWing2, ln: '#5d615c' } : { body: PB.body, belly: PB.belly, w1: PB.wing, w2: PB.wing2, ln: PB.dark };
  let o = '';
  if (k !== null) o += `<g transform="translate(26 -26) rotate(-6) scale(0.94 ${(k * 0.94).toFixed(3)})">${wingSide(open, mix(P.w1, '#000000', 0.2), mix(P.w2, '#000000', 0.2), P.ln)}</g>`;
  o += `<path d="M -74 -18 L -178 -24 L -186 4 L -174 26 L -76 28 Z" fill="${P.w1}" stroke="${P.ln}" stroke-width="3" stroke-linejoin="round"/><path d="M -150 -23 L -178 -24 L -186 4 L -174 26 L -148 27 Z" fill="${P.ln}"/>`;
  if (!sit) {
    if (k === null) {
      const a = step === null ? 0 : Math.sin(step) * 15, x1 = -16 + a, x2 = 16 - a;
      o += `<path d="M -12 46 L ${x1} 86 M 16 46 L ${x2} 86" stroke="${PB.foot}" stroke-width="8" stroke-linecap="round"/><path d="M ${x1} 86 l -18 6 M ${x1} 86 l 18 6 M ${x1} 86 l 2 10 M ${x2} 86 l -16 6 M ${x2} 86 l 20 6 M ${x2} 86 l 4 10" stroke="${PB.foot}" stroke-width="6" stroke-linecap="round"/>`;
    } else o += `<ellipse cx="-26" cy="52" rx="16" ry="8" fill="${PB.foot}"/><ellipse cx="2" cy="55" rx="16" ry="8" fill="${PB.foot}"/>`;
  }
  o += `<ellipse cx="0" cy="0" rx="98" ry="56" fill="${P.body}" transform="rotate(-8)"/><path d="M -74 26 Q -4 66 70 24 Q 30 40 -10 40 Q -44 38 -74 26 Z" fill="${P.belly}"/>`;
  o += `<g transform="rotate(${head} 56 -10)"><path d="M 34 -44 Q 62 -84 96 -92 L 132 -46 Q 106 -16 86 18 Z" fill="${P.body}"/>` +
    (young ? `<ellipse cx="80" cy="-26" rx="18" ry="30" fill="${PB.yNeck}" opacity="0.7" transform="rotate(28 80 -26)"/>`
      : `<ellipse cx="80" cy="-30" rx="20" ry="32" fill="${PB.neck}" transform="rotate(28 80 -30)"/><ellipse cx="74" cy="-12" rx="16" ry="20" fill="${PB.neck2}" opacity="0.8" transform="rotate(28 74 -12)"/>`) +
    `<circle cx="104" cy="-64" r="31" fill="${P.body}"/>` + (gape ? `<path d="M 131 -72 L 166 -70 L 132 -61 Z" fill="${PB.beak}"/><path d="M 131 -60 L 160 -45 L 132 -51 Z" fill="${PB.beak}"/>` : `<path d="M 131 -70 L 164 -58 L 132 -52 Z" fill="${PB.beak}"/>`) +
    (young ? `<ellipse cx="134" cy="-67" rx="5.5" ry="3.8" fill="${PB.yCere}"/>` : `<ellipse cx="135" cy="-68" rx="9" ry="6.2" fill="${PB.cere}"/>`) +
    (young ? `<circle cx="112" cy="-70" r="8" fill="${PB.yEye}"/><circle cx="113" cy="-70" r="4.5" fill="${C.ink}"/>` : `<circle cx="112" cy="-70" r="8" fill="${PB.eye}"/><circle cx="113" cy="-70" r="4" fill="${C.ink}"/>`) +
    `<circle cx="110.5" cy="-72.5" r="1.8" fill="#fff"/>` +
    (twig ? `<path d="M 144 -58 L 232 -88 M 200 -77 l 10 -22 M 178 -70 l 16 12" fill="none" stroke="${PB.nestD}" stroke-width="9" stroke-linecap="round"/>` : '') + `</g>`;
  if (crop > 0.01) o += `<g opacity="${clamp(crop)}"><circle cx="70" cy="6" r="52" fill="${PB.milk}" opacity="0.55" filter="url(#soft)"/><ellipse cx="70" cy="6" rx="30" ry="34" fill="${PB.milk}" stroke="${PB.milkD}" stroke-width="5" transform="rotate(18 70 6)"/></g>`;
  if (k === null) o += `<path d="M -150 12 Q -110 -30 -20 -42 Q 40 -44 56 -18 Q 30 22 -40 26 Q -100 28 -150 12 Z" fill="${P.w1}" stroke="${P.ln}" stroke-width="3" stroke-linejoin="round"/><path d="M -60 -24 Q -46 0 -64 22 M -24 -32 Q -8 -6 -26 22" fill="none" stroke="${P.ln}" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
  else o += `<g transform="translate(8 -18) rotate(-12) scale(1 ${k.toFixed(3)})">${wingSide(open, P.w1, P.w2, P.ln)}</g>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s * dir} ${s})">${o}</g>`;
}
// とんで いく ハト（(x0,y0) から (x1,y1) へ。頭は 進む むき）。とぶ 前・ついた あとは つばさを たたむ
function flyTo(t, st, d, x0, y0, x1, y1, s, { arc = 60, twig = false, before = {}, after = {} } = {}) {
  const f = prog(t, st, d), dir = x1 > x0 ? 1 : -1;
  if (f <= 0) return pigeon(x0, y0, s, { dir, ...before });
  if (f >= 1) return pigeon(x1, y1, s, { dir, ...after });
  const [k, op] = flap((t - st) * 4.2);
  return pigeon(lerp(x0, x1, eio(f)), lerp(y0, y1, eio(f)) - Math.sin(f * Math.PI) * arc, s, { k, open: op, dir, twig });
}
// あるいて うごく ハトの 場所。keys = [[秒, x], ...]。かえすのは { x, moving, dir（進む むき） }
function walker(t, keys) {
  let x = keys[0][1], moving = 0, dir = 0;
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, x0] = keys[i], [t1, x1] = keys[i + 1];
    if (t >= t1) { x = x1; continue; }
    if (t > t0) { x = lerp(x0, x1, eio((t - t0) / (t1 - t0))); if (x1 !== x0) { moving = 1; dir = x1 > x0 ? 1 : -1; } }
    break;
  }
  return { x, moving, dir };
}
// ヒナ。stage 0：うまれたて（ピンク・まばらな きいろい うぶげ・めは とじて いる）、1：はねが はえはじめた ころ。
//   (x,y) は からだの まん中。up：あたまを もちあげて 口を あける 0〜1
function squab(x, y, s, { stage = 0, dir = 1, t = 0, up = 0, sleep = false, o = 1 } = {}) {
  if (o <= 0.01) return '';
  const hr = -up * 30 + (sleep ? 10 : Math.sin(t * 3.1) * 4 * (1 - up));
  const tuft = (px, py, r = 0, col = PB.down) => `<g transform="translate(${px} ${py}) rotate(${r})"><path d="M 0 0 L -7 -17 M 0 0 L 1 -20 M 0 0 L 9 -16" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  let b = '';
  if (stage === 0) {
    b += `<ellipse cx="0" cy="0" rx="64" ry="44" fill="${PB.pink}" stroke="${PB.pinkD}" stroke-width="3"/>`;
    b += `<ellipse cx="-10" cy="-2" rx="30" ry="15" fill="${PB.pinkD}" opacity="0.7" transform="rotate(-16 -10 -2)"/>`;
    b += tuft(-40, -30, -20) + tuft(-12, -40, -5) + tuft(16, -38, 8) + tuft(-54, -8, -40);
    b += `<g transform="rotate(${hr} 30 -16)"><path d="M 16 -30 Q 34 -56 52 -66 L 84 -36 Q 62 -12 44 6 Z" fill="${PB.pink}"/><circle cx="62" cy="-54" r="30" fill="${PB.pink}" stroke="${PB.pinkD}" stroke-width="3"/>` +
      `<circle cx="70" cy="-58" r="12" fill="#b58a96" opacity="0.5"/><path d="M 60 -56 Q 70 -49 80 -56" fill="none" stroke="#6b4a52" stroke-width="3.5" stroke-linecap="round"/>` +
      (up > 0.2 ? `<path d="M 86 -70 L 128 -66 L 88 -54 Z" fill="#e6cdb2" stroke="#b79877" stroke-width="3" stroke-linejoin="round"/><path d="M 86 -50 L 124 -38 L 86 -38 Z" fill="#e6cdb2" stroke="#b79877" stroke-width="3" stroke-linejoin="round"/>`
        : `<path d="M 86 -66 L 128 -50 L 86 -38 Z" fill="#e6cdb2" stroke="#b79877" stroke-width="3" stroke-linejoin="round"/><path d="M 112 -56 L 128 -50 L 112 -45 Z" fill="#7a6656"/>`) +
      tuft(46, -80, -12) + tuft(68, -84, 10) + `</g>`;
  } else {
    b += `<ellipse cx="0" cy="0" rx="80" ry="52" fill="#c2b9b2" stroke="#9a918a" stroke-width="3"/>`;
    b += `<path d="M -70 -4 Q -30 -40 30 -30 Q 50 -4 20 18 Q -30 26 -70 -4 Z" fill="#a9a8a4" stroke="#7d7f7b" stroke-width="3" stroke-linejoin="round"/>`;
    b += [[-46, -8], [-28, -14], [-10, -16], [8, -14], [-36, 6], [-16, 4], [4, 4]].map(([px, py]) => `<line x1="${px}" y1="${py}" x2="${px - 12}" y2="${py + 14}" stroke="#6f7a88" stroke-width="5" stroke-linecap="round"/>`).join('');
    b += tuft(-58, -30, -30) + tuft(40, -44, 14);
    b += `<g transform="rotate(${hr} 40 -20)"><path d="M 26 -36 Q 46 -66 66 -78 L 100 -44 Q 78 -16 58 6 Z" fill="#c2b9b2"/><circle cx="78" cy="-64" r="31" fill="#b9b3ad" stroke="#9a918a" stroke-width="3"/>` +
      `<circle cx="86" cy="-68" r="8" fill="${PB.yEye}"/><circle cx="88" cy="-70.5" r="2.5" fill="#fff"/><path d="M 104 -76 L 146 -60 L 104 -50 Z" fill="#6b6259"/><ellipse cx="110" cy="-72" rx="7" ry="5" fill="${PB.yCere}"/>` +
      tuft(62, -92, -10) + tuft(84, -96, 10) + `</g>`;
  }
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s * dir} ${s})" opacity="${clamp(o)}">${b}</g>`;
}
// す（えだを くんだ おさらの かたち）。(x,y) は ふちの まん中。下の はしは y + 78*s。k：できぐあい 0〜1
const NTW = Array.from({ length: 36 }, (_, i) => { const u = rnd(i, 21) * 2 - 1; return [u * 172, -6 + (1 - u * u) * 56 + (rnd(i, 22) - 0.5) * 30, -u * 30 + (rnd(i, 23) - 0.5) * 50, 70 + rnd(i, 24) * 60, i % 3]; });
const nestBack = (x, y, s, k = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${clamp(k * 2.5)}"><ellipse cx="0" cy="-2" rx="176" ry="30" fill="#6f4e30"/></g>`;
function nestFront(x, y, s, k = 1) {
  const n = Math.round(clamp(k) * NTW.length), cols = [PB.nest, PB.nestD, PB.nestL];
  let o = `<path d="M -186 -8 Q -150 74 0 78 Q 150 74 186 -8 Q 96 34 0 36 Q -96 34 -186 -8 Z" fill="${PB.nestD}" opacity="${clamp(k * 1.6)}"/>`;
  for (let i = 0; i < n; i++) { const [cx, cy, a, L, c] = NTW[i]; o += `<line x1="${(-L / 2).toFixed(1)}" y1="0" x2="${(L / 2).toFixed(1)}" y2="0" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${a.toFixed(1)})" stroke="${cols[c]}" stroke-width="9" stroke-linecap="round"/>`; }
  return `<g transform="translate(${x} ${y}) scale(${s})">${o}</g>`;
}
const egg = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${r * 0.78}" ry="${r}" fill="${PB.egg}" stroke="#cfc6b4" stroke-width="4"/><ellipse cx="${-r * 0.28}" cy="${-r * 0.36}" rx="${r * 0.16}" ry="${r * 0.26}" fill="#fff" transform="rotate(20)"/></g>`;
const twigIcon = (s = 1, col = PB.nestD) => `<g transform="scale(${s})"><path d="M -40 12 L 40 -12 M 12 -4 l 8 -18 M -10 3 l 12 12" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/></g>`;

// ---------- 背景 ----------
const bench = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-110" y="-64" width="220" height="16" rx="6" fill="#b9814c"/><rect x="-110" y="-104" width="220" height="14" rx="6" fill="#b9814c"/><rect x="-110" y="-130" width="220" height="14" rx="6" fill="#b9814c"/><path d="M -92 -132 L -92 0 M 92 -132 L 92 0" stroke="#7a5a3a" stroke-width="10" stroke-linecap="round"/></g>`;
// こうえん
const park = (t, id = 'pk') => skyRect(id, 0) + cloud(1010 + t * 5, 170, 0.7) + cloud(300 + t * 4, 250, 0.55, '#fff', 0.85) + cloud(1640 - t * 3, 290, 0.5, '#fff', 0.8) +
  `<path d="M 0 560 Q 480 530 960 552 T 1920 544 L 1920 1080 L 0 1080 Z" fill="${PB.grass}"/>` +
  tree(130, 590, 1.7) + tree(1810, 584, 1.5, '#4a9a55') + tree(1180, 566, 1.0, '#4a9a55') + bench(1560, 606, 1.0) +
  `<path d="M 0 612 Q 620 584 1240 608 T 1920 598 L 1920 1080 L 0 1080 Z" fill="${PB.sand}"/>`;
// じめんの ハトたち。[x, y, 大きさ, むき, うごき, はやさ, ずれ]
const FLOCK = [
  [760, 648, 0.44, 1, 'walk', 10, 0.0],
  [1130, 656, 0.44, -1, 'peck', 0, 1.2],
  [1570, 650, 0.44, -1, 'walk', 10, 2.1],
  [930, 736, 0.58, 1, 'peck', 0, 0.4],
  [1200, 748, 0.62, 1, 'walk', 10, 3.3],
  [1790, 750, 0.6, -1, 'peck', 0, 2.6],
  [650, 756, 0.6, 1, 'look', 0, 1.7],
];
function flockPos(i, t) { const [x0, y, s, dir, mode, sp] = FLOCK[i]; return [x0 + (mode === 'walk' ? dir * sp * t : 0), y, s, dir]; }
function flock(t, { young = -1 } = {}) {
  return FLOCK.map(([x0, y, s, dir, mode, sp, ph], i) => {
    const [x] = flockPos(i, t), yg = i === young;
    if (mode === 'walk') return pigeon(x, y, s, { dir, step: t * 8 + ph, head: 4 + Math.sin(t * 8 + ph) * 7, young: yg });
    if (mode === 'peck') return pigeon(x, y, s, { dir, head: 26 + Math.max(0, Math.sin(t * 5 + ph)) * 30, young: yg });
    return pigeon(x, y, s, { dir, head: Math.sin(t * 1.6 + ph) * 8, young: yg });
  }).join('');
}
// たてものの でっぱりの した（ずかんの 1ページの ように、わくの 中に かく）。ハトの 足もとは NK.floor
const NK = { x: 90, y: 120, w: 1740, h: 700, floor: 668 };
function nook(inner, { id = 'nk', skyK = 0, night = 0, sky = '' } = {}) {
  const { x, y, w, h } = NK;
  let b = skyRect(id + 's', skyK, { x, y, w: 520, h }) + sky;
  // とおくの まち
  b += [[120, 470, 90], [220, 520, 70], [300, 440, 110], [420, 500, 80], [510, 540, 70]].map(([bx, by, bw]) => `<rect x="${bx}" y="${by}" width="${bw}" height="${700 - by}" fill="${mix('#c9dbe6', '#6b6f8a', skyK * 0.6)}"/>`).join('');
  // おくの かべ と、うえの かげ
  b += `<rect x="600" y="${y}" width="${x + w - 600}" height="${h}" fill="${PB.back}"/>`;
  b += `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f6762" stop-opacity="0.6"/><stop offset="1" stop-color="#5f6762" stop-opacity="0"/></linearGradient><rect x="600" y="214" width="${x + w - 600}" height="250" fill="url(#${id}g)"/>`;
  b += `<path d="M 1010 214 L 1010 628 M 1420 214 L 1420 628" stroke="${PB.wallD}" stroke-width="4" opacity="0.6"/>`;
  // かど の はしら
  b += `<rect x="560" y="${y}" width="56" height="${h}" fill="${PB.wall}"/><line x1="616" y1="${y}" x2="616" y2="630" stroke="${PB.wallD}" stroke-width="4"/>`;
  // ゆか（でっぱり）
  b += `<rect x="${x}" y="628" width="${w}" height="82" fill="${PB.slab}"/><rect x="${x}" y="708" width="${w}" height="${y + h - 708}" fill="${PB.wall}"/><line x1="${x}" y1="708" x2="${x + w}" y2="708" stroke="${PB.wallD}" stroke-width="5"/>`;
  // うえの でっぱり（ひさし）
  b += `<rect x="${x}" y="${y}" width="${w}" height="92" fill="${PB.wall}"/><rect x="${x}" y="${y + 90}" width="${w}" height="12" fill="${PB.wallD}"/>`;
  const frame = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="#fff" filter="url(#shadow)"/>`;
  return frame + `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36"/></clipPath><g clip-path="url(#${id})">${b}${inner}` +
    (night > 0.01 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#141d36" opacity="${0.55 * night}"/>` : '') + `</g>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="none" stroke="#fff" stroke-width="10"/>`;
}
// すの 高さ（ゆかに おく）と、すに すわる ハトの 高さ
const nestY = (F, s) => F - 60 * s;
// あたまだけの 大きな 絵（右むき）。(0,0) は あたまの まん中あたり
function headBig(young, t) {
  const body = young ? PB.yBody : PB.body;
  let o = `<path d="M -170 330 Q -170 60 -50 -30 L 100 10 Q 130 160 170 330 Z" fill="${body}"/>`;
  if (!young) {
    o += `<linearGradient id="hbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PB.neck}"/><stop offset="0.3" stop-color="${PB.neck}"/><stop offset="0.62" stop-color="${PB.neck2}"/></linearGradient>`;
    o += `<g filter="url(#soft)"><path d="M -128 330 Q -128 150 -60 60 Q 20 40 76 90 Q 100 200 124 330 Z" fill="url(#hbg)" opacity="0.92"/></g>`;
    o += [[-60, 150, 20, 0], [30, 170, 15, 1.3], [-20, 240, 18, 2.4], [60, 270, 13, 3.6], [-90, 260, 12, 4.4]].map(([px, py, r, ph]) => sparkle(px, py, r * (0.7 + 0.3 * Math.sin(t * 4 + ph)), 0.5 + 0.5 * Math.sin(t * 4 + ph), '#ffffff')).join('');
  } else o += `<g filter="url(#soft)"><path d="M -128 330 Q -128 150 -60 60 Q 20 40 76 90 Q 100 200 124 330 Z" fill="${PB.yNeck}" opacity="0.6"/></g>`;
  o += `<circle cx="10" cy="-70" r="118" fill="${body}"/>`;
  o += `<path d="M 112 -100 L 256 -52 L 112 -22 Z" fill="${PB.beak}" stroke="#2a3138" stroke-width="3" stroke-linejoin="round"/><path d="M 122 -58 L 246 -52" stroke="#2a3138" stroke-width="4" stroke-linecap="round"/>`;
  o += young ? `<ellipse cx="130" cy="-90" rx="22" ry="13" fill="${PB.yCere}" stroke="#b98890" stroke-width="3" transform="rotate(16 130 -90)"/>`
    : `<ellipse cx="140" cy="-94" rx="40" ry="27" fill="${PB.cere}" stroke="#cfc9bb" stroke-width="4" transform="rotate(16 140 -94)"/><path d="M 126 -90 Q 142 -84 158 -80" fill="none" stroke="#cfc9bb" stroke-width="4" stroke-linecap="round"/>`;
  o += young ? `<circle cx="38" cy="-92" r="33" fill="${PB.yEye}" stroke="#2a1f18" stroke-width="4"/><circle cx="38" cy="-92" r="17" fill="${C.ink}"/>`
    : `<circle cx="38" cy="-92" r="34" fill="${PB.eye}" stroke="#b8501a" stroke-width="4"/><circle cx="38" cy="-92" r="15" fill="${C.ink}"/>`;
  o += `<circle cx="28" cy="-103" r="6.5" fill="#fff"/>`;
  return o;
}

// 1. つかみ：公園に ハトは たくさん。でも、ちいさな あかちゃんは 見かけない
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = park(t) + flock(t);
    out += kidShow('B', t, 420, 842, { s: 0.56, start: 0.3, n: 1, bubble: false, look: [6, 2] });
    out += kidShow('S', t, 250, 842, { s: 0.56, start: 0.1, n: 0, look: [6, 2] });
    out += lab(900, 478, 'ハトが いっぱい', win(t, cue(0) + 0.8, cue(1) - 0.2, 0.3), { col: PB.dark, size: 46 });
    // おもいうかべる：ちいさな あかちゃんの ハト（見た ことが ないので、点線）
    const th = win(t, cue(1) + 0.5, cue(3) + 0.3, 0.35);
    if (th > 0) {
      const TX = 1340, TY = 300;
      let b = `<circle cx="${TX - 290}" cy="${TY + 215}" r="16" fill="#fff"/><circle cx="${TX - 245}" cy="${TY + 170}" r="26" fill="#fff"/>`;
      b += `<g filter="url(#shadow)"><ellipse cx="${TX}" cy="${TY}" rx="290" ry="185" fill="#fff"/></g>`;
      b += `<g opacity="0.5">${pigeon(TX - 40, TY - 36, 0.46, { dir: 1 })}</g><ellipse cx="${TX - 34}" cy="${TY - 34}" rx="120" ry="80" fill="none" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/>`;
      b += text(TX + 150, TY - 50, '？', { size: 120, w: 900, fill: C.ochre });
      b += ctext(TX, TY + 96, 'ちいさな あかちゃんは？', { size: 34, w: 900, fill: C.ochre });
      out += g(b, { o: th });
    }
    // どこに いる？
    out += pop(text(0, 0, '？', { size: 240, w: 900, fill: '#fff', extra: `stroke="${PB.dark}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.6, 1340, 320);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ハトの <tspan fill="${C.redUi}">あかちゃん</tspan>は、</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="136" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どこに いるの？</text>`, { x: 960, y: 590, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(pigeon(-150, 0, 0.62, { dir: 1 }) + pigeon(170, 4, 0.62, { dir: -1 }) + text(10, -78, '？', { size: 90, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 790);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
const OPTS = [['①', 'こうえんの、きの うえの すの なか'], ['②', 'じめんに ほった、あなの なか'], ['③', 'たてものの すきまや、はしの したの すの なか']];
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    out += pop(text(0, 0, 'ハトの あかちゃんは、どこに いる？', { size: 64, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(pigeon(0, 20, 0.5, { dir: -1 }) + text(120, -80, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1650, 250);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. すは どこ？：ビルの でっぱりの した、はしの した。あめの かからない すきま。もとは がけの とり
const BLD = (() => {
  let b = `<rect x="110" y="40" width="590" height="760" fill="${PB.wall}" stroke="${PB.wallD}" stroke-width="4"/>`;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) b += `<rect x="${160 + c * 135}" y="${80 + r * 100}" width="86" height="64" rx="6" fill="#bcd9e6" stroke="${PB.wallD}" stroke-width="4"/>`;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) b += `<rect x="${160 + c * 135}" y="${486 + r * 104}" width="86" height="64" rx="6" fill="#bcd9e6" stroke="${PB.wallD}" stroke-width="4"/>`;
  b += `<rect x="170" y="318" width="470" height="110" fill="${PB.recess}"/>`;
  b += `<rect x="84" y="286" width="642" height="34" rx="4" fill="${PB.slab}" stroke="${PB.wallD}" stroke-width="4"/>`;
  b += `<rect x="150" y="424" width="510" height="16" rx="4" fill="${PB.slab}" stroke="${PB.wallD}" stroke-width="4"/>`;
  return b;
})();
const BRG = (() => {
  let b = `<rect x="876" y="356" width="80" height="450" fill="${PB.wall}" stroke="${PB.wallD}" stroke-width="4"/>`;
  [1330, 1730].forEach(cx => {
    b += `<rect x="${cx - 60}" y="548" width="120" height="260" fill="${PB.wall}" stroke="${PB.wallD}" stroke-width="4"/><rect x="${cx - 160}" y="500" width="320" height="50" rx="6" fill="${PB.slab}" stroke="${PB.wallD}" stroke-width="4"/>`;
    b += `<rect x="${cx - 132}" y="442" width="40" height="58" fill="${PB.recess}"/><rect x="${cx + 92}" y="442" width="40" height="58" fill="${PB.recess}"/>`;
  });
  b += `<rect x="900" y="402" width="1020" height="42" fill="#9aa19c"/>`;
  b += `<rect x="868" y="356" width="1052" height="48" fill="${PB.slab}" stroke="${PB.wallD}" stroke-width="4"/>`;
  for (let x = 900; x < 1920; x += 85) b += `<line x1="${x}" y1="316" x2="${x}" y2="356" stroke="${PB.wallDD}" stroke-width="7"/>`;
  b += `<line x1="868" y1="316" x2="1920" y2="316" stroke="${PB.wallDD}" stroke-width="9" stroke-linecap="round"/>`;
  return b;
})();
SCENES.push({
  id: 'nest',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = '';
    const aO = 1 - prog(t, c4 - 0.5, 0.5);
    if (aO > 0) {
      const rain = win(t, c1 + 0.1, c2 - 0.3, 0.5), PS = 0.36;
      let a = skyRect('nsk', 0) + (rain > 0 ? `<rect width="1920" height="1080" fill="#8795a3" opacity="${0.5 * rain}"/>` : '');
      a += cloud(800, 170, 0.8, mix('#ffffff', '#b9c2cc', rain)) + cloud(1500, 130, 0.7, mix('#ffffff', '#b9c2cc', rain));
      // あめ（あいた そらの ところだけ。でっぱりの した・はしの したには ふらない）
      if (rain > 0) {
        let r = '';
        for (let i = 0; i < 150; i++) { const x = rnd(i, 31) * 1920, sp = 900 + rnd(i, 32) * 300, y = ((rnd(i, 33) * 900 + t * sp) % 900) - 60; r += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 8).toFixed(0)}" y2="${(y + 50).toFixed(0)}" stroke="#eaf3fb" stroke-width="5" stroke-linecap="round"/>`; }
        a += `<clipPath id="nrc"><path d="M 0 0 L 1920 0 L 1920 312 L 866 312 L 866 800 L 0 800 Z"/></clipPath><g clip-path="url(#nrc)" opacity="${0.85 * rain}">${r}</g>`;
      }
      // じめん・かわ
      a += `<rect x="0" y="790" width="1920" height="290" fill="${PB.grass}"/><path d="M 960 790 L 1920 790 L 1920 1080 L 920 1080 Z" fill="#9cc9e8"/>`;
      a += BLD + BRG;
      // あめの はねる ところ（でっぱりの うえ・はしの うえ）
      if (rain > 0) for (let i = 0; i < 14; i++) {
        const u = (t * 2.2 + rnd(i, 35)) % 1, sx = i < 6 ? 110 + rnd(i, 36) * 590 : 900 + rnd(i, 36) * 1000, sy = i < 6 ? 286 : 316;
        a += `<path d="M ${sx - 12 * u - 4} ${sy - 14 * u} L ${sx - 4} ${sy} M ${sx + 12 * u + 4} ${sy - 14 * u} L ${sx + 4} ${sy}" stroke="#eaf3fb" stroke-width="5" stroke-linecap="round" opacity="${(1 - u) * rain}"/>`;
      }
      // す（ビルの すきまの 中。おおきく うつすまでは 見えない）
      const nk = prog(t, c2 - 0.1, 0.4);
      if (nk > 0) a += g(nestBack(0, 0, 0.3) + pigeon(4, -2, 0.3, { sit: true, dir: -1 }) + nestFront(0, 0, 0.3), { x: 480, y: 406, o: nk });
      // とんで いく 2わ（頭は 進む むき）
      a += flyTo(t, c0 + 0.3, 2.3, 800, 742, 300, 424 - 92 * PS, PS, { arc: 70, before: { head: 26 + Math.max(0, Math.sin(t * 6)) * 26 } });
      a += flyTo(t, c0 + 1.5, 2.6, 700, 752, 1730, 500 - 92 * PS, PS, { arc: 90, before: { head: 26 + Math.max(0, Math.sin(t * 5 + 1)) * 26 } });
      a += tag(400, 330, 420, 208, 'ビルの でっぱりの した', win(t, c0 + 2.8, c1 + 0.3, 0.3), { col: PB.dark, size: 40 });
      a += tag(1730, 480, 1500, 640, 'はしの した', win(t, c0 + 4.3, c1 + 0.3, 0.3), { col: PB.dark, size: 40 });
      a += tag(430, 380, 430, 540, 'ここは ぬれない', win(t, c1 + 1.0, c2 - 0.2, 0.3), { col: C.blueUi, size: 40 });
      a += tag(1730, 480, 1500, 640, 'ここも ぬれない', win(t, c1 + 1.6, c2 - 0.2, 0.3), { col: C.blueUi, size: 40 });
      // おおきく うつす：えだを くんだ おさらの かたちの す
      const zO = win(t, c2 - 0.1, c3 - 0.2, 0.35);
      if (zO > 0) {
        const ZX = 1010, ZY = 420, ZR = 250, zk = eo(prog(t, c2 - 0.1, 0.5));
        let z = `<line x1="560" y1="330" x2="${ZX - 130}" y2="${ZY - 214}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/><line x1="560" y1="424" x2="${ZX - 190}" y2="${ZY + 162}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/>`;
        z += `<rect x="390" y="322" width="170" height="104" rx="10" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
        z += `<circle cx="${ZX}" cy="${ZY}" r="${ZR + 8}" fill="#fff" filter="url(#shadow)"/><clipPath id="nzc"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><g clip-path="url(#nzc)">` +
          `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="${PB.back}"/><rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="96" fill="${PB.wall}"/><rect x="${ZX - ZR}" y="${ZY - ZR + 94}" width="${ZR * 2}" height="10" fill="${PB.wallD}"/>` +
          `<rect x="${ZX - ZR}" y="${ZY + 112}" width="${ZR * 2}" height="60" fill="${PB.slab}"/><rect x="${ZX - ZR}" y="${ZY + 170}" width="${ZR * 2}" height="90" fill="${PB.wall}"/><line x1="${ZX - ZR}" y1="${ZY + 170}" x2="${ZX + ZR}" y2="${ZY + 170}" stroke="${PB.wallD}" stroke-width="5"/>` +
          nestBack(ZX, ZY + 96, 1.0) + pigeon(ZX + 14, ZY + 90, 0.82, { sit: true, dir: -1, head: Math.sin(t * 1.8) * 5 }) + nestFront(ZX, ZY + 96, 1.0) + `</g>` +
          `<circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
        a += g(z, { o: zO }) + lab(ZX, ZY + ZR + 62, 'えだを くんだ、おさらの かたちの す', zO * zk, { col: PB.nestD, size: 40 });
      }
      // じめんからは 見えにくい
      const gO = prog(t, c3 - 0.1, 0.4);
      if (gO > 0) {
        const ex = 846, ey = 842 - 282 * 0.42;
        a += g(`<line x1="${ex - 30}" y1="${ey - 20}" x2="640" y2="458" stroke="${C.ochre}" stroke-width="7" stroke-dasharray="16 14" stroke-linecap="round"/>` + text(596, 486, '？', { size: 80, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"' }), { o: prog(t, c3 + 0.8, 0.4) });
        a += lab(1180, 660, 'じめんからは みえにくい', prog(t, c3 + 1.4, 0.3), { col: PB.dark, size: 42 });
      }
      out += g(a, { o: aO });
      if (gO > 0) out += g(kidShow('B', t, 846, 842, { s: 0.42, start: c3 - 0.1, n: 0, bubble: false, look: [-7, -9], enter: 'pop' }), { o: aO });
    }
    // もとは がけに すを つくる とり
    const bO = prog(t, c4 - 0.4, 0.5);
    if (bO > 0) {
      let b = skyRect('nck', 0) + cloud(420, 200, 0.9) + cloud(900, 120, 0.6);
      b += `<rect x="0" y="720" width="1920" height="360" fill="#6fb1dc"/>` + [0, 1, 2, 3, 4].map(j => `<path d="M ${60 + j * 200 + Math.sin(t * 1.5 + j) * 14} ${770 + (j % 2) * 44} q 40 -22 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`).join('');
      b += `<path d="M 1000 1080 L 1050 640 L 1016 430 L 1090 250 L 1060 0 L 1920 0 L 1920 1080 Z" fill="${PB.cliff}"/>`;
      b += `<path d="M 1060 150 L 1500 120 M 1090 250 L 1300 262 M 1330 700 L 1920 660 M 1050 640 L 1220 680 M 1560 240 L 1920 220" fill="none" stroke="${PB.cliffD}" stroke-width="7" stroke-linecap="round" opacity="0.7"/>`;
      // がけの たな と すきま
      b += `<path d="M 1150 420 L 1260 396 L 1420 404 L 1600 388 L 1730 410 L 1760 560 L 1130 572 Z" fill="${mix(PB.cliffD, '#000000', 0.3)}"/><path d="M 1090 380 L 1200 350 L 1400 362 L 1620 344 L 1790 372 L 1730 418 L 1600 394 L 1420 410 L 1260 402 L 1150 426 Z" fill="${mix(PB.cliff, '#ffffff', 0.18)}" stroke="${PB.cliffD}" stroke-width="4" stroke-linejoin="round"/><path d="M 1080 570 L 1300 556 L 1560 566 L 1790 552 L 1806 598 L 1560 612 L 1300 600 L 1090 616 Z" fill="${mix(PB.cliff, '#ffffff', 0.28)}" stroke="${PB.cliffD}" stroke-width="4" stroke-linejoin="round"/>`;
      b += nestBack(1520, 536, 0.5) + pigeon(1526, 532, 0.46, { sit: true, dir: -1 }) + nestFront(1520, 536, 0.5);
      b += flyTo(t, c4 + 0.2, 2.6, 180, 480, 1300, 560 - 92 * 0.46, 0.46, { arc: 50 });
      b += pop(badge('まちの ハトは、もとは がけの とり', { fill: PB.cliffD, size: 50, pad: 40 }), t, c4 + 0.3, 560, 250);
      b += tag(1500, 500, 620, 520, 'がけの すきまに す', prog(t, c4 + 2.2, 0.3), { col: PB.nestD, size: 44 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. すづくり：オスが えだを 1ぽんずつ はこび、すに すわった メスが くむ
SCENES.push({
  id: 'build',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), F = NK.floor, S = 0.92, NS = 1.05, NX = 1340, WX = 930, PER = 3.4, standY = F - 92 * S;
    // えだを わたす ところが、ふきだしの 出る ころに 来るように、はじまりを ずらす（T0 は 0 より 前）
    const T0 = ((((cue(2) - 1.4) % PER) + PER) % PER) - PER;
    const n = Math.floor((t - T0) / PER), u = t - T0 - n * PER;   // n：何回め、u：その 中の 秒
    const done = n + (u > 2.2 ? 1 : 0);   // わたした えだの 数
    const kN = clamp(0.3 + done * 0.16), arr = u > 2.2 && u < 3.3 ? Math.sin((u - 2.2) / 1.1 * Math.PI) : 0;
    let inner = nestBack(NX, nestY(F, NS), NS, kN);
    inner += pigeon(NX + 16, nestY(F, NS) - 6 * S, S, { sit: true, dir: -1, head: 6 + arr * 30 + Math.sin(t * 12) * arr * 5 });
    inner += nestFront(NX, nestY(F, NS), NS, kN);
    // オス（えだを くわえて とんで くる → あるいて わたす → むきを かえて、また とりに いく）
    if (u < 1.2) { const f = u / 1.2, [k, op] = flap(u * 4.2); inner += pigeon(lerp(20, 780, eio(f)), lerp(480, standY, eio(f)) - Math.sin(f * Math.PI) * 30, S, { k, open: op, dir: 1, twig: true }); }
    else if (u < 1.9) inner += pigeon(lerp(780, WX, (u - 1.2) / 0.7), standY, S, { dir: 1, step: u * 14, head: 4 + Math.sin(u * 14) * 6, twig: true });
    else if (u < 2.35) inner += pigeon(WX, standY, S, { dir: 1, head: Math.sin((u - 1.9) / 0.45 * Math.PI) * 16, twig: u < 2.2 });
    else if (u < 2.6) inner += pigeon(WX, standY, S, { dir: -1 });
    else { const f = (u - 2.6) / 0.8, [k, op] = flap(u * 4.2); inner += pigeon(lerp(WX, 0, eio(f)), lerp(standY, 480, eio(f)) - Math.sin(f * Math.PI) * 20, S, { k, open: op, dir: -1 }); }
    // はこんだ えだ（1ぽんずつ ふえる）
    for (let i = 0; i < Math.min(done, 5); i++) inner += pop(twigIcon(0.8), t, T0 + i * PER + 2.2, 1120 + i * 110, 764);
    let out = PAPER + topBadge() + nook(inner, { id: 'nkb' });
    out += lab(860, 292, 'オスが えだを はこぶ', prog(t, c0 + 1.0, 0.3), { col: PB.male, size: 40 });
    out += lab(1440, 292, 'メスが すわって くむ', prog(t, c1 + 0.4, 0.3), { col: PB.female, size: 40 });
    out += kidShow('B', t, 180, 846, { s: 0.5, start: c1 + 1.2, n: 0 });
    return out;
  },
});

// 5. たまごは ふつう 2つ。オスと メスが こうたいで あたためる。18にち ほどで うまれる
SCENES.push({
  id: 'eggs',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e2 = cueE(2), c3 = cue(3), F = NK.floor, S = 0.98, NS = 1.1, NX = 900, LX = 420, RX = 1400, NY = nestY(F, NS);
    const s1 = c1 + 1.8, D2 = e2 - c2 + 0.4, s2 = c2 + 0.2 + 0.2 * D2;
    // メス：右に 立つ → すわる → 右へ → （夕方）すわる → （うまれる ころ）右へ
    const fw = walker(t, [[0, RX], [c1 + 0.2, RX], [c1 + 1.0, NX], [s1, NX], [s1 + 0.9, RX], [s2 + 0.6, RX], [s2 + 1.5, NX], [c3 + 1.0, NX], [c3 + 1.9, RX]]);
    // オス：左に 立つ → メスと こうたいして すわる → （夕方）左へ
    const mw = walker(t, [[0, LX], [s1 + 0.6, LX], [s1 + 1.5, NX], [s2, NX], [s2 + 1.0, LX]]);
    // ひるま → 夕方 → よる → つぎの あさ
    const p = prog(t, c2 + 0.2, D2), night = eio(clamp((p - 0.46) / 0.14)) * (1 - eio(clamp((p - 0.88) / 0.12))), dusk = clamp(1 - Math.abs(p - 0.42) / 0.14);
    const bird = (w, face, male) => {
      const sk = eio(clamp(1 - Math.abs(w.x - NX) / 190)), y = lerp(F - 92 * S, NY - 6 * S, sk);
      return [sk, pigeon(w.x, y, S, { dir: w.moving ? w.dir : face, sit: sk > 0.6, step: w.moving ? t * 11 : null, head: w.moving ? 4 + Math.sin(t * 11) * 6 : (sk > 0.9 ? Math.sin(t * 1.5 + (male ? 0 : 2)) * 4 : 0) }), w.x, y];
    };
    const [fk, fb, fx, fy] = bird(fw, -1, false), [mk, mb, mx, my] = bird(mw, 1, true);
    const hatch = prog(t, c3 + 2.8, 0.4), crack = prog(t, c3 + 1.9, 0.6);
    let inner = nestBack(NX, NY, NS);
    if (hatch < 1) {
      const sh = crack > 0 && hatch <= 0 ? Math.sin(t * 30) * 3 * crack : 0;
      inner += g(egg(NX - 48 + sh, NY - 20, 52, -14) + egg(NX + 46 - sh, NY - 16, 52, 12), { o: (1 - hatch) * (1 - Math.max(fk, mk)) });
      if (crack > 0) inner += g(`<path d="M ${NX - 72} ${NY - 36} l 14 10 l 8 -14 l 12 12 l 10 -10" fill="none" stroke="#8a7f6a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M ${NX + 24} ${NY - 30} l 12 10 l 10 -14 l 12 12" fill="none" stroke="#8a7f6a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`, { o: crack * (1 - hatch) * (1 - Math.max(fk, mk)) });
    }
    // われた からの かけら
    if (hatch > 0) inner += g(`<path d="M ${NX - 150} ${NY - 6} q 20 -34 44 -6 l -8 -10 l -8 10 l -8 -10 l -8 10 Z" fill="${PB.egg}" stroke="#cfc6b4" stroke-width="4" stroke-linejoin="round"/><path d="M ${NX + 112} ${NY - 4} q 20 -30 42 -4 l -8 -10 l -7 10 l -7 -10 l -8 10 Z" fill="${PB.egg}" stroke="#cfc6b4" stroke-width="4" stroke-linejoin="round"/>`, { o: hatch });
    if (hatch > 0) inner += squab(NX - 56, NY - 14, 0.78 * back(hatch), { stage: 0, dir: -1, t }) + squab(NX + 52, NY - 10, 0.78 * back(hatch), { stage: 0, dir: 1, t: t + 1.3 });
    inner += (fk > 0.2 ? fb : '') + (mk > 0.2 ? mb : '');
    inner += nestFront(NX, NY, NS);
    inner += (fk <= 0.2 ? fb : '') + (mk <= 0.2 ? mb : '');
    // そらの おひさま・おつきさま
    let sky = '';
    if (night < 0.6) sky += g(sunDisc(330, lerp(250, 420, eio(clamp(p / 0.46))), 44, dusk * 0.9, { glow: 0.6 }), { o: 1 - night / 0.6 });
    if (night > 0.2) sky += g(`<path d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="#fff3b0"/>` + [[-150, -60], [-90, 70], [120, -90], [150, 60], [-190, 150]].map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r="5" fill="#fff"/>`).join(''), { x: 330, y: 280, o: clamp((night - 0.2) / 0.5) });
    let out = PAPER + topBadge() + nook(inner, { id: 'nke', skyK: dusk, night, sky });
    // ふだ
    const tO = prog(t, c1 - 0.3, 0.4);
    out += sexTag(mx, my - 150 * S, true, tO) + sexTag(fx, fy - 150 * S, false, tO);
    // 1：たまごは ふつう 2つ
    const o0 = win(t, c0 + 0.5, c1 - 0.2, 0.3);
    out += lab(900, 336, 'たまごは ふつう 2つ', o0, { col: C.ink, size: 52 });
    out += pop(`<circle r="30" fill="${C.ochre}"/>` + text(0, 3, '1', { size: 40, w: 900, fill: '#fff' }), t, c0 + 1.0, NX - 50, NY - 108, { end: c1 - 0.1 }) + pop(`<circle r="30" fill="${C.ochre}"/>` + text(0, 3, '2', { size: 40, w: 900, fill: '#fff' }), t, c0 + 1.5, NX + 48, NY - 104, { end: c1 - 0.1 });
    out += lab(900, 444, 'しろい たまご', win(t, c0 + 2.4, c1 - 0.2, 0.3), { col: PB.nestD, size: 40 });
    // 2：こうたいで あたためる
    out += lab(900, 336, 'こうたいで あたためる', win(t, c1 + 0.5, c2 - 0.1, 0.3), { col: C.ink, size: 52 });
    // 3：ひるまは オス、夕方から つぎの あさまでは メス
    const o2 = win(t, c2, c3 - 0.1, 0.3);
    if (o2 > 0) {
      const BX0 = 520, BW = 800, BY = 300, DAYW = 0.36;
      let b = `<rect x="${BX0 - 30}" y="${BY - 86}" width="${BW + 60}" height="196" rx="30" fill="#fff" filter="url(#shadow)"/>`;
      b += `<clipPath id="egb"><rect x="${BX0}" y="${BY - 22}" width="${BW}" height="44" rx="22"/></clipPath><g clip-path="url(#egb)"><rect x="${BX0}" y="${BY - 22}" width="${BW * DAYW}" height="44" fill="#8fd0f5"/><rect x="${BX0 + BW * DAYW}" y="${BY - 22}" width="${BW * 0.12}" height="44" fill="#f0a060"/><rect x="${BX0 + BW * (DAYW + 0.12)}" y="${BY - 22}" width="${BW * 0.4}" height="44" fill="#27345a"/><rect x="${BX0 + BW * (DAYW + 0.52)}" y="${BY - 22}" width="${BW}" height="44" fill="#f3c98a"/></g>`;
      b += ctext(BX0 + BW * DAYW / 2, BY - 52, 'ひるま', { size: 34, w: 900, fill: C.blueUi }) + ctext(BX0 + BW * (DAYW + 1) / 2, BY - 52, 'ゆうがた 〜 よる 〜 つぎの あさ', { size: 34, w: 900, fill: '#27345a' });
      b += g(badge('オスの ばん', { fill: PB.male, size: 32, pad: 26 }), { x: BX0 + BW * DAYW / 2, y: BY + 66, o: p < 0.36 ? 1 : 0.3 }) + g(badge('メスの ばん', { fill: PB.female, size: 32, pad: 26 }), { x: BX0 + BW * (DAYW + 1) / 2, y: BY + 66, o: p >= 0.36 ? 1 : 0.3 });
      b += `<circle cx="${BX0 + BW * p}" cy="${BY}" r="20" fill="#fff" stroke="${C.ochre}" stroke-width="8"/>`;
      out += g(b, { o: o2 });
    }
    // 4：18にち ほどで うまれる
    out += pop(badge('18にち ほどで うまれる', { fill: C.ochre, size: 54, pad: 44 }), t, c3 + 0.3, 900, 320);
    if (hatch > 0) out += [[-210, -150, 30], [220, -130, 24], [-150, -220, 20], [160, -230, 26]].map(([dx, dy, r], i) => sparkle(NX + dx, NY + dy + 40, r * (0.8 + 0.2 * Math.sin(t * 5 + i)), hatch)).join('');
    return out;
  },
});

// 6. うまれたての ヒナ と、おやの のどの ふくろから 出る「ピジョンミルク」
SCENES.push({
  id: 'milk',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), F = NK.floor, PS = 1.1, NS = 1.25, NX = 830, NY = nestY(F, NS), standY = F - 92 * PS;
    const feed = eio(prog(t, c4 + 0.9, 0.7));
    // 右の おや：c1 で あるいて くる → c4 で 右へ かえる
    const rw = walker(t, [[0, 2080], [c1 - 0.4, 2080], [c1 + 0.9, 1420], [c4 + 0.1, 1420], [c4 + 1.3, 2080]]);
    // 左の おや：c3 で あるいて くる → c4 で ヒナに 近づく
    const lw = walker(t, [[0, -260], [c3 - 0.3, -260], [c3 + 1.0, 330], [c4 + 0.2, 330], [c4 + 0.9, 500]]);
    const cropR = prog(t, c1 + 1.6, 0.5) * (1 - prog(t, c4, 0.3)), cropL = prog(t, c3 + 1.2, 0.5);
    const CX = NX - 30, CY = NY - 30, CS = 1.36;   // 手前の ヒナ
    let inner = nestBack(NX, NY, NS);
    inner += squab(NX + 96, NY - 26, 1.0, { stage: 0, dir: 1, t, sleep: true });
    inner += squab(CX, CY, CS, { stage: 0, dir: -1, t, up: feed * 0.15 });
    inner += nestFront(NX, NY, NS);
    const LHD = -feed * 8;   // えさを やる ときの 左の おやの あたまの かたむき
    inner += pigeon(rw.x, standY, PS, { dir: rw.moving ? rw.dir : -1, step: rw.moving ? t * 11 : null, head: rw.moving ? 4 + Math.sin(t * 11) * 6 : 0, crop: cropR });
    inner += pigeon(lw.x, standY, PS, { dir: 1, step: lw.moving ? t * 11 : null, head: lw.moving ? 4 + Math.sin(t * 11) * 6 : LHD, crop: cropL, gape: feed > 0.5 });
    // ミルクが のどの ふくろから 口へ、口から ヒナへ
    if (feed > 0.6) {
      const P0 = [lw.x + 70 * PS, standY + 6 * PS], rad = LHD * Math.PI / 180, bx = 108 * Math.cos(rad) + 48 * Math.sin(rad), by = 108 * Math.sin(rad) - 48 * Math.cos(rad);
      const P1 = [lw.x + (56 + bx) * PS, standY + (-10 + by) * PS], P2 = [P1[0] + 64, P1[1] + 2];
      for (let i = 0; i < 5; i++) {
        const f = (t * 0.9 + i / 5) % 1, q = f < 0.6 ? [lerp(P0[0], P1[0], f / 0.6), lerp(P0[1], P1[1], f / 0.6) - Math.sin(f / 0.6 * Math.PI) * 30] : [lerp(P1[0], P2[0], (f - 0.6) / 0.4), lerp(P1[1], P2[1], (f - 0.6) / 0.4)];
        inner += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="10" fill="${PB.milk}" stroke="${PB.milkD}" stroke-width="4" opacity="${clamp((feed - 0.6) / 0.3) * Math.min(1, f * 8, (1 - f) * 8)}"/>`;
      }
    }
    // はじめは ヒナを 大きく うつし、おやが 来る ときに ひく（ゆかの 線 F を うごかさない）
    const Z = lerp(1.5, 1, eio(prog(t, c1 - 0.9, 0.9))), zx = x => NX + (x - NX) * Z, zy = y => F + (y - F) * Z;
    // くちうつしの ときも、口もとを 大きく うつす
    const Z2 = 1 + 0.4 * eio(prog(t, c4 + 0.8, 0.9)) * (1 - eio(prog(t, cue(5) - 1.0, 0.8))), ZC = NX - 190;
    let out = PAPER + topBadge() + nook(`<g transform="translate(${ZC} ${F}) scale(${Z2}) translate(${NX - ZC} 0) scale(${Z}) translate(${-NX} ${-F})">${inner}</g>`, { id: 'nkm' });
    // 1：うまれた ばかり
    out += lab(830, 268, 'うまれた ばかりの あかちゃん', win(t, c0 + 0.4, c1 - 1.0, 0.3), { col: C.redUi, size: 44 });
    out += tag(zx(CX - 70 * CS), zy(CY - 58 * CS), 400, 400, 'めは まだ みえない', win(t, c0 + 2.6, c1 - 1.0, 0.3), { col: PB.dark, size: 40 });
    out += tag(zx(CX + 12 * CS), zy(CY - 58 * CS), 1260, 400, 'うぶげが まばら', win(t, c0 + 5.0, c1 - 1.0, 0.3), { col: '#b08a1c', size: 40 });
    // 2：のどの ふくろ
    out += tag(rw.x - 70 * PS, standY + 6 * PS, 1420, 372, 'のどの ふくろ', cropR * (1 - prog(t, c3 - 0.2, 0.3)), { col: PB.milkD, size: 42 });
    // 3：ピジョンミルク
    out += pop(`<circle cx="-250" cy="0" r="30" fill="${PB.milk}" stroke="${PB.milkD}" stroke-width="6"/>` + g(badge('ピジョンミルク', { fill: PB.milkD, size: 56, pad: 44 }), { x: 30 }), t, c2 + 0.2, 900, 290);
    // 4：オスも メスも
    const o3 = win(t, c3 + 1.2, c4 + 0.1, 0.3);
    out += sexTag(lw.x + 30, standY - 160 * PS, true, o3) + sexTag(rw.x - 30, standY - 160 * PS, false, o3);
    out += lab(900, 400, 'オスも メスも だせる', win(t, c3 + 1.6, c4 - 0.1, 0.3), { col: C.ink, size: 44 });
    // 5：くちうつし
    out += lab(1180, 400, 'くちうつしで あげる', prog(t, c4 + 1.5, 0.3), { col: C.redUi, size: 44 });
    out += kidShow('K', t, 1640, 850, { s: 0.74, start: cue(5) - 0.7, n: 0, side: 'left' });
    return out;
  },
});

// 7. すの 中で 1かげつ ほど。すを 出る ころには、おやと 同じ 大きさ。だから 公園で 見ても わからない
SCENES.push({
  id: 'grow',
  draw(t) {
    const c0 = cue(0), e0 = cueE(0), c1 = cue(1), c2 = cue(2), F = NK.floor, S = 1.0, NS = 1.1, NX = 620, NY = nestY(F, NS), standY = F - 92 * S;
    let out = '';
    const aO = 1 - prog(t, c2 - 0.5, 0.5);
    if (aO > 0) {
      const gk = prog(t, c0 + 0.5, e0 - c0);   // そだつ 進み 0〜1
      const o0 = 1 - prog(gk, 0.3, 0.05), o1 = Math.min(prog(gk, 0.3, 0.05), 1 - prog(gk, 0.66, 0.05)), o2 = prog(gk, 0.66, 0.05);
      // わかい ハト：すの 中 → 出て きて、おやの となりに 立つ
      const yw = walker(t, [[0, NX], [c1 + 0.3, NX], [c1 + 1.5, 1000]]), sk = eio(clamp(1 - Math.abs(yw.x - NX) / 190));
      let inner = nestBack(NX, NY, NS);
      inner += squab(NX - 6, NY - 22, lerp(0.8, 1.2, clamp(gk / 0.33)), { stage: 0, dir: 1, t, o: o0 });
      inner += squab(NX - 6, NY - 30, lerp(1.0, 1.3, clamp((gk - 0.3) / 0.36)), { stage: 1, dir: 1, t, o: o1 });
      const yb = o2 > 0 ? g(pigeon(yw.x, lerp(standY, NY - 6 * S, sk), lerp(0.86, 1, o2) * S, { young: true, dir: 1, sit: sk > 0.6, step: yw.moving ? t * 11 : null, head: yw.moving ? 4 + Math.sin(t * 11) * 6 : 0 }), { o: o2 }) : '';
      inner += (sk > 0.2 ? yb : '') + nestFront(NX, NY, NS) + (sk <= 0.2 ? yb : '');
      // おや（右から 見まもる）
      inner += pigeon(1440, standY, S, { dir: -1, head: Math.sin(t * 1.4) * 5 });
      out += PAPER + topBadge() + nook(inner, { id: 'nkg' });
      // すの 中で 1かげつ ほど
      const bO = win(t, c0 + 0.3, c1 - 0.1, 0.3);
      if (bO > 0) {
        const BX0 = 520, BW = 880, BY = 330;
        let b = `<rect x="${BX0 - 30}" y="${BY - 96}" width="${BW + 60}" height="150" rx="30" fill="#fff" filter="url(#shadow)"/>`;
        b += ctext(BX0 + BW / 2, BY - 52, 'すの なかで 1かげつ ほど（25〜32にち）', { size: 38, w: 900 });
        b += `<rect x="${BX0}" y="${BY - 14}" width="${BW}" height="36" rx="18" fill="${C.line}"/><rect x="${BX0}" y="${BY - 14}" width="${Math.max(36, BW * gk)}" height="36" rx="18" fill="${C.ochre}"/>`;
        b += `<circle cx="${BX0 + Math.max(18, BW * gk - 18)}" cy="${BY + 4}" r="26" fill="#fff" stroke="${C.ochre}" stroke-width="8"/>`;
        out += g(b, { o: bO });
      }
      // おやと 同じ 大きさ
      const sO = prog(t, c1 + 1.8, 0.4);
      if (sO > 0) {
        const topY = standY - 96 * S, x0 = 820, x1 = 1620;
        let m = `<line x1="${x0}" y1="${topY}" x2="${x1}" y2="${topY}" stroke="${C.red}" stroke-width="6" stroke-dasharray="18 14" stroke-linecap="round"/><line x1="${x0}" y1="${F + 6}" x2="${x1}" y2="${F + 6}" stroke="${C.red}" stroke-width="6" stroke-dasharray="18 14" stroke-linecap="round"/>`;
        m += arrow2(1220, (topY + F) / 2, 1220, topY + 8, C.red, 8) + arrow2(1220, (topY + F) / 2, 1220, F - 2, C.red, 8);
        out += g(m, { o: sO }) + lab(1220, topY - 60, 'おなじ おおきさ', sO, { col: C.red, size: 48 });
        out += lab(1000, 770, 'すを でる ころの こども', sO, { col: '#5d615c', size: 38 }) + lab(1440, 770, 'おや', sO, { col: PB.dark, size: 38 });
        out += lab(1220, 300, 'はねも おやと そっくり', prog(t, c1 + 4.4, 0.3), { col: PB.dark, size: 44 });
      }
      out = g(out, { o: aO });
    }
    // 公園の ハトの 中に、すを 出た ばかりの 子が いるかも
    const pO = prog(t, c2 - 0.4, 0.5);
    if (pO > 0) {
      let b = park(t, 'pk2') + flock(t, { young: 4 });
      [[1, c2 + 1.2], [4, c2 + 1.9], [3, c2 + 2.6]].forEach(([i, st]) => { const [x, y, s] = flockPos(i, t); b += pop(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), t, st, x, y - 150 * s - 40); });
      b += lab(1130, 330, 'あかちゃんだと わからない', prog(t, c2 + 3.2, 0.3), { col: PB.dark, size: 50 });
      out += g(b, { o: pO });
      out += g(kidShow('S', t, 250, 842, { s: 0.56, start: c2 - 0.3, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [6, 2], enter: 'pop' }), { o: pO });
    }
    return out;
  },
});

// 8. よく 見ると ちがう：め・くちばしの つけねの こぶ・くびの ひかり
SCENES.push({
  id: 'young',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), AX = 400, YX = 1520, PY = 440, R = 250, HS = 0.9;
    let out = PAPER + topBadge();
    const port = (cx, young, dir, id) => `<circle cx="${cx}" cy="${PY}" r="${R + 10}" fill="#fff" filter="url(#shadow)"/><clipPath id="${id}"><circle cx="${cx}" cy="${PY}" r="${R}"/></clipPath><g clip-path="url(#${id})"><rect x="${cx - R}" y="${PY - R}" width="${R * 2}" height="${R * 2}" fill="#dff0fb"/><g transform="translate(${cx - dir * 34} ${PY + 30}) scale(${HS * dir} ${HS})">${headBig(young, t)}</g></g><circle cx="${cx}" cy="${PY}" r="${R}" fill="none" stroke="${young ? '#8d9089' : PB.dark}" stroke-width="8"/>`;
    out += pop(g(port(0, false, 1, 'ya'), { y: -PY }), t, c0 + 0.2, AX, PY) + pop(g(port(0, true, -1, 'yy'), { y: -PY }), t, c0 + 0.6, YX, PY);
    out += pop(badge('おとなの ハト', { fill: PB.dark, size: 44, pad: 36 }), t, c0 + 0.5, AX, 742) + pop(badge('すを でた ばかりの わかい ハト', { fill: '#7e817a', size: 40, pad: 32 }), t, c0 + 0.9, YX - 80, 742);
    out += pop(text(0, 0, 'どこが', { size: 62, w: 900, fill: C.ochre }) + text(0, 80, 'ちがう？', { size: 62, w: 900, fill: C.ochre }), t, c0 + 1.4, 960, 400, { end: c1 + 0.2 });
    // 指す ところ（あたまの 絵の 中の 点 → 画面の 点）
    const pt = (cx, dir, hx, hy) => [cx - dir * 34 + dir * hx * HS, PY + 30 + hy * HS];
    const [aex, aey] = pt(AX, 1, 38, -92), [acx, acy] = pt(AX, 1, 150, -96), [anx, any] = pt(AX, 1, 30, 150);
    const [yex, yey] = pt(YX, -1, 38, -92), [ycx, ycy] = pt(YX, -1, 136, -92), [ynx, yny] = pt(YX, -1, 30, 150);
    out += tag(aex, aey - 30, 900, 190, 'め：オレンジや あかっぽい', prog(t, c1 + 1.6, 0.3), { col: '#c4560f', size: 40 });
    out += tag(acx + 8, acy, 840, 330, 'しろい こぶ', prog(t, c1 + 5.0, 0.3), { col: PB.dark, size: 42 });
    out += tag(yex, yey - 30, 1100, 260, 'め：くろっぽい', prog(t, c2 + 1.0, 0.3), { col: PB.yEye, size: 40 });
    out += tag(ycx - 6, ycy, 1080, 410, 'こぶが ちいさい', prog(t, c2 + 2.8, 0.3), { col: '#a9606c', size: 42 });
    out += tag(anx, any, 840, 560, 'くびが ひかる', prog(t, c2 + 4.4, 0.3), { col: '#2f8a6e', size: 42 });
    out += tag(ynx, yny, 1080, 640, 'あまり ひからない', prog(t, c2 + 4.9, 0.3), { col: '#6d706a', size: 42 });
    out += g(ctext(960, 806, '※ みわけにくい ことも あるよ', { size: 36, w: 700, fill: C.muted }), { o: prog(t, c2 + 5.6, 0.4) });
    return out;
  },
});

// 9. 正解 と みてみよう
const grownup = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-44" y="-250" width="88" height="170" rx="36" fill="${C.blueUi}"/><rect x="-34" y="-96" width="28" height="96" rx="12" fill="#4a4a52"/><rect x="6" y="-96" width="28" height="96" rx="12" fill="#4a4a52"/><circle cx="0" cy="-306" r="52" fill="${CH.skin}"/><path d="M -54 -306 Q -56 -366 0 -366 Q 56 -366 54 -306 Q 30 -340 0 -338 Q -30 -340 -54 -306 Z" fill="${CH.hairB}"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NXc = -590, as = OPTS[2][1];
      let a = pop(card(1360, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.redUi}"/>` + text(NXc, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1120, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['すきまの すで うまれる', PB.nestD], ['おやの ミルクで そだつ', PB.milkD], ['おおきく なってから でて くる', PB.dark]], t, 960, 560, { start: 2.6, step: 1.4, size: 40, gap: 24 });
      a += pop(nestBack(0, 0, 0.4) + egg(-18, 0, 18, -14) + egg(18, 2, 18, 12) + nestFront(0, 0, 0.4), t, 2.6, 400, 690, { s: 1.5 }) + pop(squab(0, 0, 1.1, { stage: 0, t }), t, 4.0, 930, 710) + pop(pigeon(0, 0, 0.7, { young: true }), t, 5.4, 1480, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const bldIc = `<rect x="-26" y="-30" width="52" height="60" fill="${PB.wall}" stroke="${PB.wallDD}" stroke-width="4"/><rect x="-34" y="-8" width="68" height="10" fill="${PB.wallDD}"/><path d="M 0 30 L 0 6 M -9 16 L 0 6 L 9 16" fill="none" stroke="${C.accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 16)"/>`;
      const items = [
        [g(eyeIcon(0.3)), [['はなれた ところから、ハトの かおを みくらべよう', cue(1)], ['めが くろっぽい ハトは、わかい ハトかも', cue(2)]], C.ink],
        [bldIc, [['はしの したや、ビルの でっぱりの したを、', cue(3)], ['おとなと いっしょに みあげて みよう', cue(3)]], C.ink],
        [warnIcon(0.5), [['ハトに ちかづかない・おいかけない・', cue(4)], ['エサを あげない', cue(4)]], C.red],
        [warnIcon(0.5), [['すを みつけても、さわらない。', cue(5)], ['そっと はなれよう', cue(5)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 970, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 322 + i * 136;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - 26 + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① はなれた ところから 見くらべる
      const p1 = ph(cue(1) - 0.2, cue(3) - 0.1);
      if (p1 > 0) {
        const yk = prog(t, cue(2) + 0.4, 0.4);
        let q = `<rect x="-300" y="-190" width="600" height="250" fill="#dff0fb"/><rect x="-300" y="60" width="600" height="130" fill="${PB.sand}"/>`;
        q += `<g transform="translate(-226 96) scale(0.3)">${sister(NOW.t, { pose: 'stand', look: [8, 0] })}</g>`;
        q += pigeon(120, 46, 0.32, { dir: -1, head: 20 + Math.max(0, Math.sin(t * 5)) * 24 }) + pigeon(226, 60, 0.34, { dir: -1, young: true, head: Math.sin(t * 1.6) * 6 });
        q += `<path d="M -160 124 L 40 124 M -144 112 L -160 124 L -144 136 M 24 112 L 40 124 L 24 136" fill="none" stroke="${C.accent}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + ctext(-60, 160, 'はなれて みる', { size: 34, w: 900, fill: C.accent });
        q += g(`<circle cx="${226 - 112 * 0.34}" cy="${60 - 68 * 0.34}" r="26" fill="none" stroke="${C.red}" stroke-width="6"/>` + ctext(150, -70, 'わかい ハトかも', { size: 34, w: 900, fill: C.red }) + `<line x1="170" y1="-50" x2="${226 - 112 * 0.34 - 8}" y2="${60 - 68 * 0.34 - 26}" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>`, { o: yk });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② はしの したなどを 大人と いっしょに 見上げる
      const p2 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#dff0fb"/><rect x="-300" y="110" width="600" height="80" fill="${PB.grass}"/>`;
        q += `<rect x="90" y="-60" width="110" height="180" fill="${PB.wall}" stroke="${PB.wallD}" stroke-width="4"/><rect x="30" y="-96" width="230" height="38" rx="5" fill="${PB.slab}" stroke="${PB.wallD}" stroke-width="4"/><rect x="-300" y="-190" width="600" height="56" fill="${PB.slab}" stroke="${PB.wallD}" stroke-width="4"/><rect x="-300" y="-136" width="600" height="24" fill="#9aa19c"/>`;
        q += g(nestBack(0, 0, 0.2) + pigeon(2, -2, 0.2, { sit: true, dir: -1 }) + nestFront(0, 0, 0.2), { x: 130, y: -108 });
        q += grownup(-110, 150, 0.52) + `<g transform="translate(-200 150) scale(0.3)">${sister(NOW.t, { pose: 'point', look: [8, -9] })}</g>`;
        q += `<line x1="-80" y1="-20" x2="96" y2="-96" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="12 10" stroke-linecap="round"/>`;
        q += ctext(-120, -160, 'おとなと いっしょに', { size: 32, w: 900, fill: C.accent });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ ちかづかない・おいかけない・エサを あげない
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        const ic = [
          pigeon(14, 4, 0.2, { dir: -1 }) + `<path d="M -52 8 L -30 8 M -38 0 L -30 8 L -38 16" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
          pigeon(18, 4, 0.2, { dir: 1 }) + `<path d="M -54 -6 L -40 6 L -54 18 M -38 -6 L -24 6 L -38 18" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
          `<path d="M -30 -6 Q -30 -30 0 -30 Q 30 -30 30 -6 L 30 24 L -30 24 Z" fill="#e9c58a" stroke="#b08a4e" stroke-width="5" stroke-linejoin="round"/><circle cx="-36" cy="40" r="5" fill="#b08a4e"/><circle cx="-10" cy="44" r="5" fill="#b08a4e"/><circle cx="20" cy="40" r="5" fill="#b08a4e"/>`,
        ];
        const names = ['ちかづかない', 'おいかけない', 'エサを あげない'];
        let q = '';
        ic.forEach((s, i) => { q += pop(g(`<circle r="76" fill="#fff"/>` + s + noSign(76), { s: 0.66 }) + text(84, 2, names[i], { size: 40, w: 900, fill: C.red, anchor: 'start' }), t, cue(4) + 0.3 + i * 0.9, -190, -116 + i * 116); });
        p += g(q, { o: p3 });
      }
      // ④ すを 見つけても、さわらない。そっと はなれる
      const p4 = prog(t, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${PB.back}"/><rect x="-300" y="-190" width="600" height="60" fill="${PB.wall}"/><rect x="-300" y="-132" width="600" height="8" fill="${PB.wallD}"/><rect x="-300" y="40" width="600" height="150" fill="${PB.slab}"/>`;
        q += g(nestBack(0, 0, 0.5) + pigeon(6, -4, 0.46, { sit: true, dir: -1 }) + nestFront(0, 0, 0.5), { x: 110, y: 30 });
        q += g(`<path d="M -20 30 L -20 -20 Q -20 -34 -8 -34 Q 2 -34 2 -20 L 2 -40 Q 2 -54 14 -54 Q 24 -54 24 -40 L 24 -24 Q 24 -36 36 -36 Q 46 -36 46 -24 L 46 30 Q 46 60 12 60 Q -20 60 -20 30 Z" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5" stroke-linejoin="round"/>` + g(noSign(70), { x: 12, y: 4 }), { x: -170, y: -10 });
        q += ctext(-170, 104, 'さわらない', { size: 36, w: 900, fill: C.red }) + ctext(110, 142, 'そっと はなれる', { size: 36, w: 900, fill: C.accent });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 846, { s: 0.62, start: cue(1) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「ハトの あかちゃんは どこに いるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
