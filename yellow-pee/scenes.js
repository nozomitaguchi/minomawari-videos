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
const TOPIC = 'おしっこの いろ';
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
// みのまわり図鑑 動画「おしっこは、どうして黄色いの？」（おしっこの いろ）
// 出どころ：everyday-trivia trivia/pee-yellow.md（ほかに poop-color.md, pee-basics.md）
// 体の絵・赤いつぶ・細菌の道具は poop-color/ と同じもの
// ---------- うんちの色の道具 ----------
const PC = {
  skin: '#f6d6bd', skinShade: '#ecc0a2', hair: '#4b3226', cheek: '#f2a99a',
  tube: '#f3aea2', tubeDk: '#c96a62', inside: '#fbe3dc', stom: '#f0a094',
  large: '#e09a84', largeDk: '#b3654f',
  poop: '#9a6a3c', poopDk: '#7a4f28', poopLt: '#b98850',
  pale: '#ece6d6', paleDk: '#a89c80', paleLt: '#fffdf5',
  cell: '#e0564a', cellDk: '#b3352c', cellOld: '#b9958e', cellOldDk: '#8a6d68', heme: '#d42a1e',
  bili: '#f6c21c', biliDk: '#a97c00',
  bile: '#c3cc3e', bileDk: '#7e8a14',
  uro: '#efe3c2', uroDk: '#8a7a4e',
  liver: '#b65a42', liverDk: '#8a3c2a',
  pee: '#f4d53a', peeDk: '#a98a00',
  bug: ['#4bb7a6', '#6aa8e0', '#e58ab8'], bugInk: '#2f8576',
  meco: '#2f5a3a', mecoLt: '#5a8a62',
  mush: '#e3d3b0', room: '#f3ead6', floor: '#e6d6b4',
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
// k 番目の行の、はじめから f（0〜1）のところの秒
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;

// ---- 折れ線の道具 ----
const _plc = new WeakMap();
function polyL(P) { let L = _plc.get(P); if (!L) { L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); _plc.set(P, L); } return L; }
const polyLen = P => { const L = polyL(P); return L[L.length - 1]; };
function polyAt(P, k) {
  const L = polyL(P), d = clamp(k) * L[L.length - 1]; let i = 1; while (i < P.length - 1 && L[i] < d) i++;
  const u = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
  return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)];
}
const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); });
function subPts(P, f0, f1) {
  const n = Math.max(2, Math.ceil(polyLen(P) * (f1 - f0) / 5)), pts = [];
  for (let i = 0; i <= n; i++) pts.push(polyAt(P, lerp(f0, f1, i / n)).map(v => v.toFixed(1)).join(','));
  return pts.join(' ');
}
const ptsOf = P => P.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');

// ---- 小さな絵 ----
// 色のつぶ
const dot = (x, y, r, col, o = 1) => o <= 0.01 ? '' : `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${mix(col, '#000000', 0.3)}" stroke-width="${Math.max(2, r * 0.22)}" opacity="${clamp(o)}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.28}" fill="#fff" opacity="${0.6 * clamp(o)}"/>`;
const waterDrop = (x, y, s = 1, o = 1, col = '#58b4e6') => o <= 0.01 ? '' : `<path transform="translate(${x} ${y}) scale(${s})" d="M 0 -22 C 10 -6 16 2 16 10 A 16 16 0 0 1 -16 10 C -16 2 -10 -6 0 -22 Z" fill="${col}" opacity="${clamp(o)}"/>`;
// 赤いつぶ（赤血球）
const redCell = (x, y, s = 1, r = 0, col = PC.cell, dk = PC.cellDk) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="100" ry="84" fill="${col}" stroke="${dk}" stroke-width="9"/><ellipse rx="50" ry="38" fill="${dk}" opacity="0.32"/><path d="M -72 -34 Q -50 -62 -14 -66" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.45"/></g>`;
// 肝臓
const LIVER_D = 'M -200 -30 C -205 -105 -90 -128 30 -120 C 150 -112 214 -72 204 -28 C 196 14 120 26 50 56 C -30 92 -150 104 -186 46 C -196 28 -199 0 -200 -30 Z';
const liverPic = (s = 1, hi = 0, t = 0) => g((hi > 0 ? `<path d="${LIVER_D}" fill="none" stroke="#ffd23a" stroke-width="52" stroke-linejoin="round" opacity="${hi * (0.55 + 0.3 * Math.sin(t * 6))}"/>` : '') +
  `<path d="${LIVER_D}" fill="${PC.liver}" stroke="${PC.liverDk}" stroke-width="9" stroke-linejoin="round"/><path d="M -150 -50 C -120 -92 -40 -100 20 -94" fill="none" stroke="#d98a70" stroke-width="12" stroke-linecap="round" opacity="0.7"/>`, { s });
// 腸の細菌（なかよしの顔）
const bug = (x, y, s, t, col, i = 0) => {
  const r = Math.sin(t * 2.2 + i * 1.7) * 14 + (rnd(i, 2) - 0.5) * 50, dk = mix(col, '#000000', 0.25);
  let b = '';
  for (let k = 0; k < 4; k++) { const xx = -36 + k * 24; b += `<path d="M ${xx} -24 q ${4 * Math.sin(t * 6 + k + i)} -10 0 -20 M ${xx} 24 q ${4 * Math.sin(t * 6 + k + i + 2)} 10 0 20" fill="none" stroke="${dk}" stroke-width="5" stroke-linecap="round"/>`; }
  b += `<rect x="-58" y="-28" width="116" height="56" rx="28" fill="${col}" stroke="${dk}" stroke-width="5"/><circle cx="-16" cy="-4" r="7" fill="#fff"/><circle cx="16" cy="-4" r="7" fill="#fff"/><circle cx="-15" cy="-3" r="3.5" fill="#2a2a2a"/><circle cx="17" cy="-3" r="3.5" fill="#2a2a2a"/><path d="M -10 11 Q 0 19 10 11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  return g(b, { x: x + Math.sin(t * 1.7 + i) * 8, y: y + Math.cos(t * 2.1 + i * 2) * 8, s, r });
};
// 赤ちゃん
const babyPic = (s = 1, t = 0) => g(
  `<ellipse cx="-38" cy="116" rx="28" ry="19" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="4"/><ellipse cx="38" cy="116" rx="28" ry="19" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="4"/>` +
  `<ellipse cx="0" cy="50" rx="64" ry="68" fill="#fff" stroke="#e4dccb" stroke-width="5"/>` +
  `<path d="M -56 74 Q 0 92 56 74 Q 54 122 0 126 Q -54 122 -56 74 Z" fill="#dff0f6" stroke="#b9d9e6" stroke-width="4" stroke-linejoin="round"/>` +
  `<ellipse cx="-70" cy="26" rx="26" ry="16" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="4" transform="rotate(${-24 + Math.sin(t * 3) * 10} -52 30)"/><ellipse cx="70" cy="26" rx="26" ry="16" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="4" transform="rotate(${24 - Math.sin(t * 3 + 1) * 10} 52 30)"/>` +
  `<circle cx="0" cy="-60" r="74" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="5"/><path d="M -8 -132 Q 2 -158 22 -148 Q 8 -142 10 -128" fill="none" stroke="${PC.hair}" stroke-width="8" stroke-linecap="round"/>` +
  `<path d="M -38 -64 Q -26 -76 -14 -64 M 14 -64 Q 26 -76 38 -64" fill="none" stroke="#3a2a22" stroke-width="5.5" stroke-linecap="round"/><circle cx="-46" cy="-40" r="13" fill="${PC.cheek}" opacity="0.65"/><circle cx="46" cy="-40" r="13" fill="${PC.cheek}" opacity="0.65"/><path d="M -10 -38 Q 0 -28 10 -38" fill="none" stroke="#3a2a22" stroke-width="5" stroke-linecap="round"/>`, { s });
// 母子健康手帳
// ---- 体の絵（前から。口 → 食道 → 胃 → 小腸 → 大腸 → おしり、と 肝臓） ----
//   わかりやすくした絵で、管の太さ・長さ・位置は 本物の比率ではない
const TR = (() => {
  const eso = bez([0, -262], [0, -220], [2, -160], [26, -116], 16);
  const sto = bez([26, -116], [112, -124], [124, -20], [22, -6], 20);
  const inn = bez([22, -6], [-10, 0], [-112, 20], [-74, 84], 16);
  const serp = []; { const x0 = -74, x1 = 74, y0 = 84, dy = 28, rows = 6, r = dy / 2;
    for (let i = 0; i < rows; i++) { const y = y0 + i * dy, l2r = i % 2 === 0, xs = l2r ? [x0, x1] : [x1, x0]; serp.push([xs[0], y], [xs[1], y]);
      if (i < rows - 1) for (let j = 1; j < 8; j++) { const a = -Math.PI / 2 + j / 8 * Math.PI; serp.push([xs[1] + (l2r ? 1 : -1) * Math.cos(a) * r, y + r + Math.sin(a) * r]); } } }
  const join = bez([-74, 224], [-100, 224], [-112, 252], [-140, 252], 8);
  const sm = [...inn, ...serp.slice(1), ...join.slice(1)];
  const arc = (cx, cy, r, a0, a1) => Array.from({ length: 9 }, (_, i) => { const a = lerp(a0, a1, i / 8); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const lg = [[-140, 252], [-140, 60], ...arc(-112, 60, 28, Math.PI, Math.PI * 1.5), [112, 32], ...arc(112, 60, 28, -Math.PI / 2, 0), [140, 232]];
  const sig = bez([140, 232], [140, 306], [40, 262], [0, 312], 14);
  const rec = [[0, 312], [0, 386]];
  return { eso, sto, sm, lg: [...lg, ...sig.slice(1)], rec };
})();
const STOM_D = 'M 10 -128 C 40 -154 120 -150 132 -92 C 142 -42 104 -2 56 0 C 38 0 30 -10 16 8 L 0 -14 C 14 -28 30 -36 36 -58 C 40 -84 14 -100 10 -128 Z';
// 肝臓 → 管 → 小腸 の道すじ（体の絵の中の印が進む）
const MAPP = [[-74, -98], [-54, -62], [-42, -28], [-24, 0], ...TR.sm.slice(6)];
// tract: 管を見せる 0〜1。hi: 光らせる所 'sm'|'lg'。liver: 肝臓を見せる 0〜1、liverHi: 肝臓を光らせる
function bodyMap(t, { tract = 1, hi = null, liver = 0, liverHi = 0, marks = [] } = {}) {
  let s = `<path d="M -62 -205 Q -200 -200 -214 -120 L -206 330 Q -200 402 -130 406 L 130 406 Q 200 402 206 330 L 214 -120 Q 200 -200 62 -205 Z" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="7"/>`;
  s += `<rect x="-36" y="-222" width="72" height="40" fill="${PC.skin}"/>`;
  s += `<circle cx="-104" cy="-300" r="17" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="5"/><circle cx="104" cy="-300" r="17" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="5"/>`;
  s += `<circle cx="0" cy="-305" r="105" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="7"/>`;
  s += `<path d="M -106 -310 A 106 106 0 0 1 106 -310 Q 96 -352 60 -356 Q 30 -340 0 -356 Q -30 -340 -60 -356 Q -96 -352 -106 -310 Z" fill="${PC.hair}"/>`;
  const blink = (t % 3.7) > 3.55;
  s += `<ellipse cx="-36" cy="-312" rx="8" ry="${blink ? 2 : 11}" fill="#3a2a22"/><ellipse cx="36" cy="-312" rx="8" ry="${blink ? 2 : 11}" fill="#3a2a22"/>`;
  s += `<circle cx="-62" cy="-282" r="13" fill="${PC.cheek}" opacity="0.6"/><circle cx="62" cy="-282" r="13" fill="${PC.cheek}" opacity="0.6"/>`;
  if (tract <= 0) return s + `<path d="M -16 -264 Q 0 -252 16 -264" fill="none" stroke="#3a2a22" stroke-width="6" stroke-linecap="round"/>`;
  const pulse = 0.55 + 0.3 * Math.sin(t * 6);
  const seg = (P, w, col, dk, key) => { const pts = ptsOf(P);
    return (hi === key ? `<polyline points="${pts}" fill="none" stroke="#ffd23a" stroke-width="${w + 26}" stroke-linecap="round" stroke-linejoin="round" opacity="${pulse}"/>` : '') +
      `<polyline points="${pts}" fill="none" stroke="${dk}" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
  let o = seg(TR.sm, 15, PC.tube, PC.tubeDk, 'sm') + seg(TR.lg, 30, PC.large, PC.largeDk, 'lg') + seg(TR.rec, 30, PC.large, PC.largeDk, 'x');
  o += `<path d="${STOM_D}" fill="${PC.stom}" stroke="${PC.tubeDk}" stroke-width="6" stroke-linejoin="round"/>` + seg(TR.eso, 13, PC.tube, PC.tubeDk, 'eso');
  o += `<ellipse cx="0" cy="-262" rx="19" ry="13" fill="#8a3a32" stroke="${PC.tubeDk}" stroke-width="5"/>`;
  if (liver > 0) o += g(`<polyline points="-54,-62 -42,-28 -24,0" fill="none" stroke="${PC.bileDk}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><polyline points="-54,-62 -42,-28 -24,0" fill="none" stroke="${PC.bile}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + g(liverPic(0.42, liverHi, t), { x: -74, y: -98 }), { o: liver });
  s += g(o, { o: tract });
  marks.forEach(([x, y, c]) => { s += `<circle cx="${x}" cy="${y}" r="19" fill="#fff" opacity="0.9"/>` + dot(x, y, 13, c); });
  return s;
}
// 体の絵を置く場所（説明の場面では、左に置く）と、右の説明の わく
const BM = { x: 300, y: 483, s: 0.86 };
const PN = { x: 1190, y: 470, w: 1240, h: 640 };
const panel = (fill = '#fff') => g(card(PN.w, PN.h, { fill }), { x: PN.x, y: PN.y });
const titleAt = (str, t, st, en = 1e9, col = C.ink, x = PN.x, y = PN.y - PN.h / 2 + 62, size = 42) => pop(badge(str, { fill: col, size }), t, st, x, y, { end: en });
// 矢印でつないだチップの列
function flowRow(items, t, cx, y, { size = 36, gap = 60, start = 0, step = 0.8 } = {}) {
  const ws = items.map(([s]) => tw(s, size, 700, 0.04) + 68), tot = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let x = cx - tot / 2, out = '';
  items.forEach(([s, col], i) => { const st = start + i * step; out += pop(badge(s, { fill: col, size }), t, st, x + ws[i] / 2, y); if (i) out += g(arrow2(x - gap + 10, y, x - 10, y, C.ochre, 9), { o: prog(t, st - 0.2, 0.3) }); x += ws[i] + gap; });
  return out;
}


// ---------- おしっこの色の道具 ----------
const YP = {
  pee: '#f6d32d', peeDk: '#b08a00', pale: '#fbf7dc', paleDk: '#c2b878', deep: '#eeb000', deepDk: '#a07400',
  ora: '#f39a1c', oraDk: '#b86a00', noneDk: '#8f9aa3', kid: '#b9584c', kidDk: '#7e342c',
  wall: '#e3f1f4', tile: '#cfe4ea', floor: '#eadfc6', red: '#e8695a', redDk: '#a8382c', brown: '#a9713c', brownDk: '#74481c',
};
const DROP_D = 'M 0 -120 C 50 -40 86 4 86 46 A 86 86 0 0 1 -86 46 C -86 4 -50 -40 0 -120 Z';
// おしっこの しずく（顔つき）
function peeDrop(s = 1, col = YP.pee, dk = YP.peeDk, { face = true } = {}) {
  return g(`<path d="${DROP_D}" fill="${col}" stroke="${dk}" stroke-width="9" stroke-linejoin="round"/><path d="M -50 44 Q -56 6 -28 -30" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.65"/>` +
    (face ? `<circle cx="-24" cy="42" r="9" fill="#3a2a22"/><circle cx="24" cy="42" r="9" fill="#3a2a22"/><path d="M -15 70 Q 0 84 15 70" fill="none" stroke="#3a2a22" stroke-width="6" stroke-linecap="round"/>` : ''), { s });
}
// 色のない つぶ
const ghost = (x, y, r, o = 1) => o <= 0.01 ? '' : `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${YP.noneDk}" stroke-width="${Math.max(2.5, r * 0.2)}" stroke-dasharray="${r * 0.5} ${r * 0.32}" opacity="${clamp(o)}"/>`;
// 色が変わる つぶ（k: 0 = 色あり col → 1 = 色なし）
const fadeDot = (x, y, r, col, k, o = 1) => k <= 0 ? dot(x, y, r, col, o) : k >= 1 ? ghost(x, y, r, o) : dot(x, y, r, mix(col, '#ffffff', k), o);
const toilet = (s = 1) => g(`<rect x="-150" y="-250" width="92" height="196" rx="16" fill="#fff" stroke="#aebbc4" stroke-width="7"/><rect x="-160" y="-270" width="112" height="32" rx="12" fill="#fff" stroke="#aebbc4" stroke-width="7"/>` +
  `<path d="M -64 -66 L 140 -66 Q 138 30 30 52 L 22 112 L -64 112 Z" fill="#fff" stroke="#aebbc4" stroke-width="7" stroke-linejoin="round"/><rect x="-76" y="-92" width="236" height="30" rx="15" fill="#fff" stroke="#aebbc4" stroke-width="7"/><rect x="-82" y="106" width="124" height="24" rx="8" fill="#fff" stroke="#aebbc4" stroke-width="7"/>`, { s });
const glass = (s = 1) => g(`<path d="M -44 -30 L 44 -30 L 37 70 L -37 70 Z" fill="#8fd0f2"/><path d="M -50 -70 L 50 -70 L 39 76 L -39 76 Z" fill="#eaf6fb" fill-opacity="0.4" stroke="#7fa9bf" stroke-width="7" stroke-linejoin="round"/><path d="M -34 -52 L -27 52" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.9"/>`, { s });
// 腎臓（そらまめの形。へこみが左）
const kidney = (s = 1) => g(`<path d="M -20 -130 C 70 -140 120 -60 110 20 C 100 110 30 150 -30 130 C -80 112 -70 60 -40 30 C -20 10 -20 -10 -44 -34 C -80 -70 -70 -124 -20 -130 Z" fill="${YP.kid}" stroke="${YP.kidDk}" stroke-width="9" stroke-linejoin="round"/><path d="M 20 -96 C 66 -84 84 -36 78 14" fill="none" stroke="#dd9485" stroke-width="12" stroke-linecap="round" opacity="0.75"/>`, { s });
// 酵素（細菌の道具）：はぐるまの形で あらわす
const gear = (s = 1, r = 0) => { let tth = ''; for (let i = 0; i < 8; i++) tth += `<rect x="-11" y="-52" width="22" height="24" rx="5" fill="#5b79c9" transform="rotate(${i * 45})"/>`; return g(tth + `<circle r="38" fill="#7e9be6" stroke="#4763ad" stroke-width="6"/><circle r="13" fill="#fff" stroke="#4763ad" stroke-width="5"/>`, { s, r }); };
// 中の見える いれもの（下のまん中が原点）。level 0〜1、dots: 黄色のもとの数
function cupOf(level, col, t, { dots = 0, seed = 1, hi = 0 } = {}) {
  const W = 260, H = 330, h = H * level;
  let o = level > 0.005 ? `<rect x="${-W / 2}" y="${-h}" width="${W}" height="${h}" fill="${col}"/><rect x="${-W / 2}" y="${-h - 5}" width="${W}" height="10" fill="${mix(col, '#ffffff', 0.45)}"/>` : '';
  for (let i = 0; i < dots; i++) {
    const x = (rnd(i + seed * 13, 1) - 0.5) * (W - 60) + Math.sin(t * 1.3 + i) * 5, y = -18 - rnd(i + seed * 13, 2) * Math.max(0, h - 40) + Math.cos(t * 1.7 + i * 2) * 4;
    if (hi > 0) o += `<circle cx="${x}" cy="${y}" r="${24 + 4 * Math.sin(t * 6 + i)}" fill="none" stroke="${C.red}" stroke-width="5" opacity="${hi}"/>`;
    o += dot(x, y, 13, '#e39a00');
  }
  o += `<path d="M ${-W / 2 - 6} ${-H - 20} L ${-W / 2 - 6} 0 Q ${-W / 2 - 6} 14 ${-W / 2 + 8} 14 L ${W / 2 - 8} 14 Q ${W / 2 + 6} 14 ${W / 2 + 6} 0 L ${W / 2 + 6} ${-H - 20}" fill="none" stroke="#7fa9bf" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M ${-W / 2 + 22} ${-H + 10} L ${-W / 2 + 22} -40" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.7"/>`;
  return o;
}
const person = (col, t, i, bugCol = null, s = 1) => g(`<rect x="-48" y="-52" width="96" height="150" rx="34" fill="${col}"/><circle cx="0" cy="-92" r="38" fill="${PC.skin}" stroke="${PC.skinShade}" stroke-width="4"/><path d="M -38 -98 A 38 38 0 0 1 38 -98 Q 20 -116 0 -110 Q -20 -116 -38 -98 Z" fill="${PC.hair}"/><circle cx="-13" cy="-88" r="4.5" fill="#3a2a22"/><circle cx="13" cy="-88" r="4.5" fill="#3a2a22"/><path d="M -9 -74 Q 0 -67 9 -74" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>` +
  (bugCol ? `<circle cx="0" cy="30" r="34" fill="#fff" opacity="0.92"/>` + bug(0, 30, 0.42, t, bugCol, i) : ''), { s });
const beet = (s = 1) => g(`<path d="M -8 -52 Q -40 -110 -20 -140 Q 0 -100 0 -52 Z" fill="#4c9a4a"/><path d="M 8 -52 Q 44 -104 26 -138 Q 4 -100 0 -52 Z" fill="#5fb05a"/><path d="M -2 -50 L -2 -120 M 4 -50 L 14 -112" stroke="#b03060" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M -62 -10 C -62 -62 62 -62 62 -10 C 62 44 20 62 6 96 Q 0 112 -6 96 C -20 62 -62 44 -62 -10 Z" fill="#a8275a" stroke="#7a163e" stroke-width="6" stroke-linejoin="round"/><path d="M -38 -18 Q -30 -40 -8 -44" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.4"/>`, { s });
const hospital = (s = 1) => g(`<rect x="-100" y="-110" width="200" height="210" rx="12" fill="#fff" stroke="#aebbc4" stroke-width="7"/><rect x="-22" y="-84" width="44" height="100" rx="6" fill="${C.sig}"/><rect x="-50" y="-56" width="100" height="44" rx="6" fill="${C.sig}"/><rect x="-28" y="44" width="56" height="56" fill="#cfe4ea" stroke="#aebbc4" stroke-width="5"/><rect x="-80" y="40" width="34" height="30" rx="4" fill="#cfe4ea"/><rect x="46" y="40" width="34" height="30" rx="4" fill="#cfe4ea"/>`, { s });
const bathroom = () => { let o = `<rect width="1920" height="1080" fill="${YP.wall}"/>`; for (let x = 0; x <= 1920; x += 160) o += `<line x1="${x}" y1="0" x2="${x}" y2="800" stroke="${YP.tile}" stroke-width="5"/>`; for (let y = 0; y <= 800; y += 160) o += `<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="${YP.tile}" stroke-width="5"/>`; return o + `<rect y="800" width="1920" height="280" fill="${YP.floor}"/><rect y="792" width="1920" height="16" fill="#d5c7a6"/>`; };
const sunIcon = (s = 1) => { let r = ''; for (let i = 0; i < 8; i++) r += `<rect x="-4" y="-40" width="8" height="14" rx="4" fill="#f6a500" transform="rotate(${i * 45})"/>`; return g(r + `<circle r="20" fill="#f6b500"/>`, { s }); };

// 1. つかみ：おしっこは黄色い。でも、水をたくさん飲んだあとは、ほとんど色がない
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), X1 = 680, X2 = 1050, DY = 560;
    let out = bathroom();
    out += g(toilet(1.5), { x: 270, y: 600 });
    out += pop(peeDrop(1.3), t, c0 + 0.2, X1, DY) + pop(badge('きいろ', { fill: YP.peeDk, size: 48 }), t, c0 + 0.9, X1, 770);
    // 水をたくさん飲む → うすい
    const gS = c1 + 0.3, pS = mid(1, 0.45);
    [0, 1, 2].forEach(i => { out += pop(glass(0.62), t, gS + i * 0.35, 800 + i * 66, 400, { end: cueE(3) + 0.4 }); });
    out += g(arrow2(800, 560, 920, 560, C.ochre, 14), { o: prog(t, pS - 0.4, 0.3) });
    out += pop(peeDrop(1.3, YP.pale, YP.paleDk), t, pS, X2, DY) + pop(badge('うすい', { fill: '#8f8450', size: 48 }), t, pS + 0.6, X2, 770);
    out += kidShow('S', t, 1700, 850, { s: 0.8, start: -1, n: 0, side: 'left', size: 50 });
    // どうして？
    const qO = win(t, c3 + 0.4, cueE(3) + 0.6, 0.3);
    out += `<circle cx="${X1}" cy="${DY + 14}" r="${186 + 5 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 14" opacity="${qO}"/>`;
    out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: `stroke="${YP.wall}" stroke-width="18" paint-order="stroke"` }), { x: 500, y: 300, o: win(t, c3 + 0.8, cueE(3) + 0.6, 0.3) });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">おしっこは、どうして</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${YP.deepDk}">きいろい</tspan>の？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(peeDrop(0.62), { x: -170, y: 0 }) + text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }) + g(peeDrop(0.62, YP.pale, YP.paleDk), { x: 170, y: 0 }), t, t0 + 1.8, 960, 770);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'おしっこの きいろの もとは、なに？', { size: 66, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'ふるく なった、ちの あかい つぶ'], ['②', 'たべものの、きいろい いろ'], ['③', 'おしっこを ためる、ふくろの いろ']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: 52, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(peeDrop(0.9) + text(120, -80, '？', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 300);
    out += kidShow('B', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1550, y: 600, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 血の赤いつぶ（赤血球）が古くなってこわれる → オレンジ色のもと → 腸へ
SCENES.push({
  id: 'blood',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = `<rect x="0" y="330" width="1920" height="380" fill="#fbdcd6"/><rect x="0" y="316" width="1920" height="26" fill="${PC.cellDk}"/><rect x="0" y="698" width="1920" height="26" fill="${PC.cellDk}"/>`;
      for (let i = 0; i < 13; i++) { const x = ((i * 171 + t * 150) % 2223) - 150, y = 520 + (rnd(i, 2) - 0.5) * 230 + Math.sin(t * 2 + i) * 8; a += redCell(x, y, 0.52 + rnd(i, 4) * 0.14, rnd(i, 5) * 40 - 20 + Math.sin(t * 1.5 + i) * 10); }
      a += pop(badge('ちの なかの あかい つぶ', { fill: PC.cellDk, size: 48 }), t, c0 + 0.3, 960, 210);
      a += pop(badge('せっけっきゅう', { fill: '#fff', color: PC.cellDk, size: 44 }), t, mid(0, 0.6), 960, 790);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.4);
    if (bO > 0) {
      const CX = 430, CY = 540, R = 190, TX = 960, TY = 540, BX = 1580, BY = 525, BS = 0.72;
      const old = prog(t, c1 + 0.2, 1.2), bS = mid(1, 0.6), brk = prog(t, bS, 0.9);
      const col = mix(PC.cell, PC.cellOld, old), dk = mix(PC.cellDk, PC.cellOldDk, old);
      let b = '';
      // 体の絵（腸を光らせる）
      const bodyO = prog(t, c3 - 0.2, 0.5);
      if (bodyO > 0) b += g(bodyMap(t, { hi: 'sm' }), { x: BX, y: BY, s: BS, o: bodyO }) + g(arrow2(1150, 560, 1370, 610, C.ochre, 16), { o: prog(t, c3 + 0.3, 0.3) });
      if (brk <= 0) { const wob = old > 0 ? 1 + 0.015 * Math.sin(t * 9) * old : 1; b += `<g transform="translate(${CX} ${CY}) scale(${wob} ${2 - wob})"><circle r="${R}" fill="${col}" stroke="${dk}" stroke-width="12"/><circle r="${R * 0.52}" fill="${dk}" opacity="0.22"/><path d="M -132 -86 Q -96 -142 -30 -156" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.4"/></g>`; }
      else for (let k = 0; k < 6; k++) {
        const a0 = k * Math.PI / 3, a1 = a0 + Math.PI / 3, am = (a0 + a1) / 2, d = eo(brk) * 60;
        b += `<path transform="translate(${CX + Math.cos(am) * d} ${CY + Math.sin(am) * d}) rotate(${brk * 14 * (k % 2 ? 1 : -1)})" d="M 0 0 L ${Math.cos(a0) * R} ${Math.sin(a0) * R} A ${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z" fill="${col}" stroke="${dk}" stroke-width="10" stroke-linejoin="round" opacity="${lerp(1, 0.3, brk)}"/>`;
      }
      // オレンジ色のもと：こわれた所から出て、まん中に集まり、腸へ
      const ND = 14;
      for (let i = 0; i < ND; i++) {
        const a = i * 2.4 + rnd(i, 1) * 0.6, rr = (0.2 + 0.55 * Math.sqrt((i + 0.5) / ND)) * R;
        const x0 = CX + Math.cos(a) * rr, y0 = CY + Math.sin(a) * rr;
        const b2 = i * 2.4 + 1, q = 30 + 80 * Math.sqrt((i + 0.5) / ND);
        const x1 = TX + Math.cos(b2) * q * 1.15 + Math.sin(t * 1.4 + i) * 4, y1 = TY + Math.sin(b2) * q + Math.cos(t * 1.7 + i) * 4;
        const st = c2 + 0.2 + i * 0.08, m = eio(prog(t, st + 0.2, 1.3)), m2 = eio(prog(t, c3 + 0.7 + i * 0.1, 1.5));
        const x2 = BX + (Math.cos(b2) * 46) * BS, y2 = BY + (150 + Math.sin(b2) * 60) * BS;
        const x = lerp(lerp(x0, x1, m), x2, m2), y = lerp(lerp(y0, y1, m) - Math.sin(m * Math.PI) * 50, y2, m2) - Math.sin(m2 * Math.PI) * 40;
        b += dot(x, y, lerp(21, 9, m2), YP.ora, prog(t, st, 0.3));
      }
      b += pop(badge('オレンジいろの もと', { fill: YP.oraDk, size: 46 }), t, c2 + 1.6, TX, 330, { end: c3 + 0.6 });
      b += g(ctext(TX, 396, 'ビリルビン', { size: 30, w: 900, fill: C.muted }), { o: win(t, c2 + 1.9, c3 + 0.6, 0.3) });
      out += g(b, { o: bO });
      out += titleAt('ふるく なると、こわれる', t, c1 + 0.1, c2 - 0.1, PC.cellOldDk, 960, 200, 46) + titleAt('オレンジいろの、いろの もとが できる', t, c2 + 0.1, c3 - 0.1, YP.oraDk, 960, 200, 46) + titleAt('オレンジいろの もとは、ちょうへ', t, c3 + 0.1, 1e9, YP.oraDk, 960, 200, 46);
    }
    return out;
  },
});

// 4. 腸の細菌が、酵素という道具で、オレンジ色のもとを 色のないものに変える
const GUT_BUGS = [[230, 560, 0.8, 0], [480, 690, 0.7, 1], [1220, 660, 0.75, 2], [1480, 300, 0.6, 0], [330, 340, 0.6, 1], [1040, 700, 0.6, 2], [1700, 560, 0.7, 1]];
function gutBg(t) {
  let o = `<rect width="1920" height="1080" fill="${PC.inside}"/>`, top = 'M 0 0 L 0 150', bot = 'M 0 1080 L 0 800';
  for (let i = 0; i < 12; i++) { top += ` Q ${i * 160 + 80} ${200 + 8 * Math.sin(t * 1.2 + i)} ${(i + 1) * 160} 150`; bot += ` Q ${i * 160 + 80} ${750 - 8 * Math.sin(t * 1.2 + i * 2)} ${(i + 1) * 160} 800`; }
  return o + `<path d="${top} L 1920 0 Z" fill="${PC.tube}" stroke="${PC.tubeDk}" stroke-width="8"/><path d="${bot} L 1920 1080 Z" fill="${PC.tube}" stroke="${PC.tubeDk}" stroke-width="8"/>`;
}
SCENES.push({
  id: 'bacteria',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = gutBg(t) + topBadge();
    const dim = lerp(1, 0.35, prog(t, c1 - 0.2, 0.5));
    GUT_BUGS.forEach(([x, y, s, ci], i) => { out += g(pop(bug(0, 0, s, t, PC.bug[ci], i), t, c0 + 0.3 + i * 0.25, x, y), { o: dim }); });
    // 大きな細菌と、道具（酵素）
    const BX = 700, BY = 610, GX = 960, GY = 470;
    out += pop(bug(0, 0, 2.0, t, PC.bug[0], 20), t, c1 + 0.1, BX, BY);
    const gk = prog(t, c1 + 0.9, 0.5), work = prog(t, c2 + 0.2, 0.4);
    if (gk > 0) {
      out += `<line x1="${BX + 110}" y1="${BY - 50}" x2="${GX - 40}" y2="${GY + 36}" stroke="${PC.bugInk}" stroke-width="12" stroke-linecap="round" opacity="${gk}"/>`;
      out += g(gear(1.25 * Math.max(back(gk), 0.001), t * (40 + 140 * work)), { x: GX, y: GY });
      out += tag(GX + 40, GY - 30, 1290, 420, 'こうそ（どうぐ）', win(t, c1 + 1.4, c2 + 0.2, 0.3), { col: '#4763ad', size: 44 });
    }
    // オレンジ色のもと → 道具を通ると 色がなくなる
    const P = [[60, 360], [GX, GY], [1500, 400]], ND = 10;
    for (let i = 0; i < ND; i++) {
      const st = c2 + 0.4 + i * 0.42, p = prog(t, st, 2.2); if (p <= 0) continue;
      const fx = 1380 + (i % 5) * 60, fy = 316 + Math.floor(i / 5) * 60;
      let x, y; if (p < 0.5) { x = lerp(P[0][0], P[1][0], p * 2); y = lerp(P[0][1], P[1][1], p * 2); } else { const u = eo((p - 0.5) * 2); x = lerp(P[1][0], fx, u); y = lerp(P[1][1], fy, u); }
      out += fadeDot(x, y, 22, YP.ora, clamp((p - 0.46) / 0.1));
    }
    out += pop(badge('オレンジいろの もと', { fill: YP.oraDk, size: 38 }), t, c2 + 0.3, 250, 290, { end: cueE(2) + 0.2 });
    out += pop(badge('いろの ない もの', { fill: YP.noneDk, size: 42 }), t, c2 + 3.0, 1500, 470, { end: cue(3) - 0.3 }) + g(ctext(1500, 532, 'ウロビリノーゲン', { size: 30, w: 900, fill: C.muted }), { o: win(t, c2 + 3.3, cue(3) - 0.3, 0.3) });
    out += titleAt('ちょうの なかの、ちいさな さいきん', t, c0 + 0.2, c1 - 0.1, PC.bugInk, 960, 250, 46) + titleAt('さいきんは「こうそ」と いう どうぐを もつ', t, c1 + 0.1, c2 - 0.1, '#4763ad', 960, 250, 46);
    out += kidShow('K', t, 1660, 850, { s: 0.8, start: cue(3) - 0.7, n: 0, bubble: false, enter: 'pop', act: 'nod' });
    out += talkBubble('K', 1480, 590, 1716, 722);  // しっぽの先は カメレオンの頭
    return out;
  },
});

// 5. 色のないものの一部は血にもどり、ひとりでに黄色いウロビリンに。腎臓が血をこして おしっこに
const URO_G = Array.from({ length: 10 }, (_, i) => [250 + (i % 4) * 58 - (Math.floor(i / 4) % 2) * 20, 420 + Math.floor(i / 4) * 58]);
SCENES.push({
  id: 'uro',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), VY = 470, KX = 1560, KY = 470;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 血管
    const vO = prog(t, c0 + 0.2, 0.5), vx1 = 1490;
    out += g(`<rect x="520" y="${VY - 70}" width="${vx1 - 520}" height="140" fill="#fbdcd6"/><rect x="520" y="${VY - 84}" width="${vx1 - 520}" height="18" fill="${PC.cellDk}"/><rect x="520" y="${VY + 66}" width="${vx1 - 520}" height="18" fill="${PC.cellDk}"/>`, { o: vO });
    for (let i = 0; i < 7; i++) { const x = 540 + ((i * 139 + t * 70) % 930), y = VY + (rnd(i, 2) - 0.5) * 80; out += g(redCell(x, y, 0.2, rnd(i, 5) * 40 - 20), { o: vO * Math.min(1, (x - 530) / 40, (vx1 - 20 - x) / 40) * 0.8 }); }
    out += g(ctext(760, 344, 'ち（けっかん）', { size: 36, w: 900, fill: PC.cellDk }), { o: vO });
    // 腎臓
    const kO = prog(t, c3 - 0.3, 0.5);
    if (kO > 0) {
      out += g(kidney(1.15), { x: KX, y: KY, o: kO });
      out += tag(KX + 60, KY - 120, KX + 60, 290, 'じんぞう', prog(t, c3 + 0.3, 0.3), { col: YP.kidDk, size: 42 });
      const dk2 = prog(t, c3 + 2.0, 1.4);
      if (dk2 > 0) out += `<line x1="${KX - 20}" y1="${KY + 150}" x2="${KX - 20}" y2="${KY + 150 + 60 * clamp(dk2 * 2)}" stroke="${YP.peeDk}" stroke-width="22" stroke-linecap="round"/><line x1="${KX - 20}" y1="${KY + 150}" x2="${KX - 20}" y2="${KY + 150 + 60 * clamp(dk2 * 2)}" stroke="${YP.pee}" stroke-width="12" stroke-linecap="round"/>` +
        g(peeDrop(0.62 * eo(clamp(dk2 * 1.5 - 0.3)) + 0.001), { x: KX - 20, y: 770 }) + pop(badge('おしっこ', { fill: YP.peeDk, size: 42 }), t, c3 + 3.0, KX + 180, 770);
    }
    // 色のない つぶ（10こ のうち 5こ が血へ）
    URO_G.forEach(([x, y], i) => {
      const j = i % 2 ? (i - 1) / 2 : -1, bob = Math.sin(t * 1.5 + i) * 4;
      if (j < 0) { out += ghost(x, y + bob, 20, prog(t, 0.2 + i * 0.05, 0.3)); return; }
      const mA = eio(prog(t, c0 + 0.6 + j * 0.3, 1.2)), mB = eio(prog(t, c1 + 0.2, Math.max(1.5, cueE(1) - c1 - 0.4))), mC = eio(prog(t, c3 + 0.8 + j * 0.3, 1.2));
      const xa = 600 + j * 44, ya = VY + (j % 2 ? 26 : -26), xb = 800 + j * 110, yk = prog(t, c1 + 0.8 + j * 0.45, 0.7);
      const xx = lerp(lerp(lerp(x, xa, mA), xb, mB), KX - 10, mC), yy = lerp(lerp(y + bob, ya, mA), KY, mC);
      out += fadeDot(xx, yy, 20, YP.pee, 1 - yk, 1 - prog(t, c3 + 1.6 + j * 0.3, 0.3));
    });
    out += g(ctext(336, 610, 'いろの ない もの', { size: 38, w: 900, fill: YP.noneDk }), { o: prog(t, 0.4, 0.4) });
    out += g(arrow2(480, VY, 540, VY, C.ochre, 12), { o: win(t, c0 + 0.4, c1, 0.3) });
    const uk = prog(t, c2 + 0.1, 0.4);
    if (uk > 0) out += pop(badge('ウロビリン', { fill: YP.peeDk, size: 60, pad: 48 }), t, c2 + 0.1, 900, 650) + g(ctext(900, 742, 'おしっこの きいろの もと', { size: 42, w: 900, fill: YP.peeDk }), { o: prog(t, mid(2, 0.4), 0.4) });
    out += titleAt('いちぶは、ちに もどる', t, c0 + 0.2, c1 - 0.1, PC.cellDk, 960, 200, 46) + titleAt('ひとりでに かわって、きいろい ものに', t, c1 + 0.1, c3 - 0.1, YP.peeDk, 960, 200, 46) + titleAt('じんぞうが、ちを こして おしっこに', t, c3 + 0.1, 1e9, YP.kidDk, 960, 200, 46);
    return out;
  },
});

// 6. 100年以上なぞだった。酵素が見つかったと発表されたのは2024年
SCENES.push({
  id: 'mystery',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), CY = 335;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    let a = card(760, 380) + g(peeDrop(0.95), { x: -260, y: 6 }) + text(-150, -110, '？', { size: 100, w: 900, fill: C.ochre });
    a += g(text(120, -34, '100ねん いじょう', { size: 52, w: 900 }) + text(120, 50, 'なぞの まま', { size: 52, w: 900, fill: C.ochre }), { o: prog(t, mid(0, 0.5), 0.4) });
    out += pop(a, t, c0 + 0.2, 480, CY);
    out += g(arrow2(884, CY, 964, CY, C.ochre, 16), { o: prog(t, c1, 0.3) });
    let b = card(860, 380) + g(badge('2024ねん', { fill: C.ochre, size: 52, pad: 44 }), { x: 0, y: -122 });
    b += bug(-300, 50, 1.4, t, PC.bug[0], 20) + g(gear(0.9, t * 60), { x: -160, y: 10 });
    b += g(text(150, 10, 'こうそを はっけん！', { size: 46, w: 900, fill: '#4763ad' }) + text(150, 96, 'アメリカの けんきゅうしゃたち', { size: 30, w: 900, fill: C.muted }), { o: prog(t, mid(1, 0.25), 0.4) });
    out += pop(b, t, c1 + 0.2, 1420, CY);
    out += kidShow('B', t, 900, 850, { s: 0.4, start: cue(2) - 0.8, n: 0, side: 'right' });
    return out;
  },
});

// 7. 大人はほぼ全員がもつ。生まれたばかりの赤ちゃんでは見つからないことが多い → 1さいの終わりごろには ほとんどの子がもつ
SCENES.push({
  id: 'baby',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), CY = 500;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    let a = card(800, 480) + text(0, -186, 'けんこうな おとな', { size: 44, w: 900 });
    const cols = ['#6fa3c4', '#e0715f', '#5f9e86', '#d9a441', '#9a86c8'];
    cols.forEach((col, i) => { a += pop(person(col, t, i, prog(t, mid(0, 0.45) + i * 0.2, 0.01) > 0 ? PC.bug[i % 3] : null), t, c0 + 0.3 + i * 0.12, -292 + i * 146, 10); });
    a += g(text(0, 176, 'ほぼ ぜんいんが もって いる', { size: 42, w: 900, fill: PC.bugInk }), { o: prog(t, mid(0, 0.6), 0.4) });
    out += pop(a, t, c0 + 0.1, 470, CY);
    const k = eio(prog(t, c2 + 0.2, 0.8));
    let b = card(900, 480);
    b += g(text(0, -186, 'うまれた ばかりの あかちゃん', { size: 44, w: 900 }), { o: 1 - k }) + g(text(0, -186, '1さいの おわりごろ', { size: 46, w: 900 }), { o: k });
    b += g(babyPic(lerp(1.0, 1.1, k), t), { x: -220, y: lerp(20, 36, k) });
    // おなかの印：？（見つからない）→ 細菌（もつ）
    const tx = -220, ty = lerp(20, 36, k) + 50 * lerp(1.0, 1.1, k);
    b += `<circle cx="${tx}" cy="${ty}" r="40" fill="#fff" opacity="0.94"/>` + g(`<circle cx="${tx}" cy="${ty}" r="38" fill="none" stroke="${YP.noneDk}" stroke-width="5" stroke-dasharray="10 8"/>` + text(tx, ty + 2, '？', { size: 48, w: 900, fill: YP.noneDk }), { o: 1 - k }) + g(bug(tx, ty, 0.5, t, PC.bug[1], 3), { o: k });
    b += g(text(190, -20, 'みつからない', { size: 50, w: 900, fill: C.redUi }) + text(190, 52, 'ことが おおい', { size: 50, w: 900, fill: C.redUi }), { o: prog(t, mid(1, 0.5), 0.4) * (1 - k) });
    b += g(text(190, -20, 'ほとんどの こが', { size: 50, w: 900, fill: PC.bugInk }) + text(190, 52, 'もつように なる', { size: 50, w: 900, fill: PC.bugInk }), { o: k });
    out += pop(b, t, c1 + 0.1, 1400, CY);
    out += titleAt('さいきんの「こうそ」を もって いる ひとは？', t, c0 + 0.2, 1e9, '#4763ad', 1060, 190, 42);
    return out;
  },
});

// 8. 水をたくさん飲むと うすく、少ないと 濃く。黄色のもとの量が同じでも、水が多いと うすまる
SCENES.push({
  id: 'water',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), LX = 500, RX = 1420, BY = 700;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // はじめ：うすい しずく と こい しずく
    const aO = win(t, c0 + 0.2, c1 - 0.2, 0.35);
    if (aO > 0) out += g(g(peeDrop(1.2, YP.pale, YP.paleDk), { x: 620, y: 520 }) + g(peeDrop(1.2, YP.deep, YP.deepDk), { x: 1300, y: 520 }) + text(960, 500, '？', { size: 190, w: 900, fill: C.ochre }) +
      g(badge('うすい ひ', { fill: '#8f8450', size: 44 }), { x: 620, y: 730 }) + g(badge('こい ひ', { fill: YP.deepDk, size: 44 }), { x: 1300, y: 730 }), { o: aO });
    // 左：水が多い
    const lO = prog(t, c1 - 0.1, 0.4), hi = win(t, c4 + 0.3, 1e9, 0.4);
    if (lO > 0) {
      const lv = lerp(0.12, 0.92, eio(prog(t, c1 + 0.4, 2.6)));
      out += g(g(cupOf(lv, mix(YP.pee, '#ffffff', lerp(0.1, 0.8, (lv - 0.12) / 0.8)), t, { dots: 8, seed: 1, hi }), { x: LX, y: BY }), { o: lO });
      [0, 1, 2, 3].forEach(i => { out += pop(glass(0.45), t, c1 + 0.3 + i * 0.4, LX - 105 + i * 70, 286); });
      out += pop(badge('みずが おおい → うすい', { fill: '#5d8fb0', size: 38 }), t, mid(1, 0.55), LX, 768);
    }
    // 右：水が少ない
    const rO = prog(t, c2 - 0.1, 0.4);
    if (rO > 0) {
      out += g(g(cupOf(0.28, YP.deep, t, { dots: 8, seed: 2, hi }), { x: RX, y: BY }), { o: rO });
      out += pop(glass(0.45), t, c2 + 0.3, RX, 286);
      out += pop(badge('みずが すくない → こい', { fill: YP.deepDk, size: 38 }), t, mid(2, 0.4), RX, 768);
    }
    // 朝が濃いわけ
    const mO = win(t, c3, c4 - 0.1, 0.35);
    if (mO > 0) {
      let m = card(520, 330) + `<path d="M -150 -112 A 44 44 0 1 0 -150 -24 A 33 33 0 1 1 -150 -112 Z" fill="${C.yellow}"/>` + text(-104, -100, 'Z', { size: 40, w: 900, fill: C.blueUi }) + text(-76, -130, 'z', { size: 32, w: 900, fill: C.blueUi });
      m += text(96, -92, 'ねて いる あいだ', { size: 36, w: 900 }) + text(96, -40, 'みずを のまない', { size: 36, w: 900 });
      m += g(arrow2(-140, 70, -60, 70, C.ochre, 12) + g(sunIcon(1.1), { x: -196, y: 70 }) + text(-36, 72, 'あさは こい', { size: 46, w: 900, fill: YP.deepDk, anchor: 'start' }), { o: prog(t, mid(3, 0.45), 0.4) });
      out += g(m, { x: 960, y: 500, o: mO });
    }
    // 黄色のもとは同じ数
    const eO = prog(t, c4 + 0.3, 0.4);
    if (eO > 0) out += g(text(960, 400, '＝', { size: 150, w: 900, fill: C.ochre }) + text(960, 530, 'きいろの もとは', { size: 46, w: 900 }) + text(960, 594, 'おなじ かず', { size: 54, w: 900, fill: C.red }), { o: eO });
    out += titleAt('うすい ひと、こい ひが あるのは どうして？', t, c0 + 0.2, c1 - 0.1, C.ochre, 1060, 190, 42) + titleAt('みずの りょうで、こさが かわる', t, c1 + 0.1, 1e9, '#5d8fb0', 1060, 190, 44);
    return out;
  },
});

// 9. 食べものの色で赤っぽくなることも。黄色ではない色が続くときは病院へ
SCENES.push({
  id: 'other',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), CY = 470;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    let a = card(800, 500) + g(beet(1.25), { x: -220, y: -30 }) + ctext(-220, 120, 'ビーツ など', { size: 32, w: 900, fill: C.muted });
    a += g(arrow2(-110, -30, 10, -30, C.ochre, 14) + g(peeDrop(0.85, YP.red, YP.redDk), { x: 170, y: -40 }), { o: prog(t, mid(0, 0.35), 0.4) });
    a += g(text(0, 196, 'たべものの いろで、あかっぽく', { size: 42, w: 900, fill: YP.redDk }), { o: prog(t, mid(0, 0.5), 0.4) });
    out += pop(a, t, c0 + 0.2, 470, CY);
    let b = card(860, 500);
    [[YP.red, YP.redDk], [YP.brown, YP.brownDk], [YP.red, YP.redDk]].forEach(([c, d], i) => { b += pop(peeDrop(0.42, c, d, { face: false }), t, c1 + 0.4 + i * 0.3, -300 + i * 110, -50); });
    b += g(ctext(-190, 50, 'つづく とき', { size: 38, w: 900, fill: C.redUi }), { o: prog(t, c1 + 1.3, 0.4) });
    b += g(arrow2(-40, -40, 70, -40, C.ochre, 14) + g(hospital(1.0), { x: 240, y: -44 }), { o: prog(t, mid(1, 0.5), 0.4) });
    b += g(text(0, 196, 'びょういんで みて もらう', { size: 44, w: 900, fill: C.accent }), { o: prog(t, mid(1, 0.6), 0.4) });
    out += pop(b, t, c1 + 0.1, 1400, CY);
    return out;
  },
});

// 10. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 390, NX = -510;
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, 'ふるく なった、ちの あかい つぶ', { size: 58, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -124, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += flowRow([['あかい つぶ', PC.cellDk], ['オレンジの もと', YP.oraDk], ['さいきんが かえる', PC.bugInk], ['きいろ', YP.peeDk]], t, 960, 640, { start: 2.4, step: 0.9, size: 40, gap: 64 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [g(sunIcon(0.9)), 'あさと、みずを のんだ あとの いろを くらべる', C.ink, cue(1)],
        [g(toilet(0.24), { y: 14 }), 'トイレの みずに まざる まえの いろを みる', C.ink, cue(2)],
        [g(warnIcon, { s: 0.62 }), 'みるだけ。さわらない', C.red, cue(3)],
        [g(warnIcon, { s: 0.62 }), 'あかや ちゃいろが つづいたら、おとなに いう', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 900, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(70, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 150, 330 + i * 120); });
      let p = card(640, 430) + g(peeDrop(0.9, YP.deep, YP.deepDk), { x: -160, y: -40 }) + g(peeDrop(0.9, YP.pale, YP.paleDk), { x: 160, y: -40 });
      p += text(0, -30, '⇔', { size: 70, w: 900, fill: C.ochre }) + ctext(-160, 150, 'あさ', { size: 42, w: 900, fill: YP.deepDk }) + ctext(160, 150, 'みずの あと', { size: 42, w: 900, fill: '#8f8450' });
      b += pop(p, t, cue(1) + 0.4, 1530, 520);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 11. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'くわしくは サイトの「おしっこは、どうして きいろいの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 778, o: prog(t, 2.0, 0.5) });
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
