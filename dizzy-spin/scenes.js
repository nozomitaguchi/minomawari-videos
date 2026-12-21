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
const TOPIC = 'めが まわる';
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
// みのまわり図鑑 動画「ぐるぐる回ると、どうして目が回るの？」
// show(sceneIndex, t) で、その場面の t 秒目の絵を描く。秒は cue() に合わせる（決め打ちにしない）。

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
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const sparkle = (x, y, r, t, col = '#fff') => { const k = 0.7 + 0.3 * Math.sin(t * 9); return `<path d="M ${x} ${f1(y - r * k)} L ${f1(x + r * 0.22)} ${f1(y - r * 0.22)} L ${f1(x + r * k)} ${y} L ${f1(x + r * 0.22)} ${f1(y + r * 0.22)} L ${x} ${f1(y + r * k)} L ${f1(x - r * 0.22)} ${f1(y + r * 0.22)} L ${f1(x - r * k)} ${y} L ${f1(x - r * 0.22)} ${f1(y - r * 0.22)} Z" fill="${col}"/>`; };

// ---------- この動画の色と絵 ----------
// 色の約束：くだ＝ピンク、えき＝みずいろ、ゼリーの ふた＝きいろ、け＝こげちゃ、あたま（くだ）の うごき＝あか、えきの うごき＝あお
const CD = { tube: '#f2a6b4', tubeD: '#d67f90', fluid: '#cfeaf8', fluidD: '#3f95cf', jelly: '#f7dc7a', jellyD: '#c79a1e', hair: '#5b4636', head: '#e8412c', bg: '#f3efe6', room: '#f6ead2', floor: '#d9bd8e', A: '#e8663c', B: '#3f8fd0', Cc: '#3f9d62' };
const softBg = (c = CD.bg) => `<rect width="1920" height="1080" fill="${c}"/>`;
// まるい やじるし（中心 0,0、半径 r、a0→a1 ど。みぎまわりが プラス）
function arcArrow(r, a0, a1, col, w = 12) {
  const rad = a => a * Math.PI / 180, p = a => [Math.cos(rad(a)) * r, Math.sin(rad(a)) * r], [x0, y0] = p(a0), [x1, y1] = p(a1), cw = a1 > a0;
  const ta = rad(a1) + (cw ? Math.PI / 2 : -Math.PI / 2), h = w * 2.4;
  return `<path d="M ${f1(x0)} ${f1(y0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${cw ? 1 : 0} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(x1 + Math.cos(ta) * h)} ${f1(y1 + Math.sin(ta) * h)} L ${f1(x1 + Math.cos(ta + 2.2) * h * 0.8)} ${f1(y1 + Math.sin(ta + 2.2) * h * 0.8)} L ${f1(x1 + Math.cos(ta - 2.2) * h * 0.8)} ${f1(y1 + Math.sin(ta - 2.2) * h * 0.8)} Z" fill="${col}"/>`;
}
// うえから みた あたま（まえは うえ。原点は まんなか）
function headTop(r) {
  return `<ellipse cx="${-r}" cy="6" rx="${f1(r * 0.16)}" ry="${f1(r * 0.24)}" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="3"/><ellipse cx="${r}" cy="6" rx="${f1(r * 0.16)}" ry="${f1(r * 0.24)}" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="3"/>` +
    `<path d="M ${f1(-r * 0.16)} ${f1(-r * 0.96)} Q 0 ${f1(-r * 1.3)} ${f1(r * 0.16)} ${f1(-r * 0.96)} Z" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="3"/>` +
    `<circle r="${r}" fill="${CH.skin}"/><path d="M ${f1(-r * 0.97)} ${f1(-r * 0.24)} Q 0 ${f1(-r * 0.75)} ${f1(r * 0.97)} ${f1(-r * 0.24)} A ${r} ${r} 0 1 1 ${f1(-r * 0.97)} ${f1(-r * 0.24)} Z" fill="${CH.hairG}"/>` +
    `<ellipse cx="${f1(r * 0.5)}" cy="${f1(r * 1.05)}" rx="${f1(r * 0.2)}" ry="${f1(r * 0.34)}" fill="${CH.hairG}" transform="rotate(-24 ${f1(r * 0.5)} ${f1(r * 1.05)})"/><circle cx="${f1(r * 0.42)}" cy="${f1(r * 0.8)}" r="${f1(r * 0.1)}" fill="${CH.clip}"/>`;
}
// くだを わに して うえから みた ず。th: くだ（あたま）の かくど、tf: えきの かくど、lean: ふたの たおれ（ど）
function ringCanal(t, { th = 0, tf = 0, lean = 0, R = 210, W = 84, bg = CD.bg, head = true, glow = 0 } = {}) {
  const ro = R + W / 2, ri = R - W / 2, rad = a => a * Math.PI / 180;
  let o = `<circle r="${ro + 10}" fill="${CD.tube}"/><circle r="${ro - 2}" fill="${CD.fluid}"/><circle r="${ri + 2}" fill="${CD.tube}"/><circle r="${ri - 10}" fill="${bg}"/>`;
  // えきの つぶ
  for (let i = 0; i < 16; i++) { const a = rad(tf + i * 22.5), rr = R + (i % 2 ? 14 : -14); o += `<circle cx="${f1(Math.cos(a) * rr)}" cy="${f1(Math.sin(a) * rr)}" r="${i % 4 === 0 ? 9 : 6.5}" fill="${CD.fluidD}" opacity="${i % 4 === 0 ? 0.95 : 0.6}"/>`; }
  // くだ（しるし と ふた）は あたまと いっしょに まわる
  let tb = '';
  for (let i = 0; i < 12; i++) { const a = rad(i * 30 + 15); tb += `<line x1="${f1(Math.cos(a) * (ro + 1))}" y1="${f1(Math.sin(a) * (ro + 1))}" x2="${f1(Math.cos(a) * (ro + 9))}" y2="${f1(Math.sin(a) * (ro + 9))}" stroke="${CD.tubeD}" stroke-width="7" stroke-linecap="round"/><line x1="${f1(Math.cos(a) * (ri - 1))}" y1="${f1(Math.sin(a) * (ri - 1))}" x2="${f1(Math.cos(a) * (ri - 9))}" y2="${f1(Math.sin(a) * (ri - 9))}" stroke="${CD.tubeD}" stroke-width="7" stroke-linecap="round"/>`; }
  let cup = `<ellipse cx="0" cy="0" rx="40" ry="13" fill="${CD.tubeD}"/>`;
  let lid = `<rect x="-26" y="2" width="52" height="${W - 16}" rx="24" fill="${CD.jelly}" stroke="${CD.jellyD}" stroke-width="4" opacity="0.92"/>`;
  [-15, -5, 5, 15].forEach(x => { lid += `<line x1="${x}" y1="4" x2="${f1(x * 0.8)}" y2="${f1(W * 0.52)}" stroke="${CD.hair}" stroke-width="4.5" stroke-linecap="round"/>`; });
  if (glow > 0) cup += `<circle cx="0" cy="${W * 0.4}" r="${W * 0.75}" fill="${C.yellow}" opacity="${f2(0.35 * glow)}" filter="url(#soft)"/>`;
  tb += `<g transform="translate(0 ${-ro + 3})">${cup}<g transform="rotate(${f1(lean)})">${lid}</g></g>`;
  if (head) tb += headTop(ri - 52);
  return o + `<g transform="rotate(${f1(th)})">${tb}</g>`;
}
// のう
const brainIcon = (s = 1) => `<g transform="scale(${s})"><path d="M -62 6 Q -76 -34 -40 -50 Q -22 -74 10 -62 Q 44 -72 60 -40 Q 82 -16 62 14 Q 60 44 26 46 Q 0 58 -26 46 Q -58 44 -62 6 Z" fill="#f4a9b8" stroke="#c9667c" stroke-width="5"/><path d="M -36 -22 Q -18 -40 -4 -22 Q 10 -6 26 -24 M -40 14 Q -22 -2 -6 14 Q 8 28 28 10 M 6 -48 Q 14 -36 6 -26" fill="none" stroke="#c9667c" stroke-width="5" stroke-linecap="round"/></g>`;
// ぐるぐるの め
const swirl = (r, col = C.ink, w = 4) => { let d = ''; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 4.4, rr = r * i / 40; d += (i ? ' L ' : 'M ') + f1(Math.cos(a) * rr) + ' ' + f1(Math.sin(a) * rr); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
const dizzyFace = (t) => `<circle r="92" fill="${CH.skin}"/><path d="M -93 -2 Q -98 -98 0 -100 Q 98 -98 93 -2 Q 88 -40 64 -56 Q 30 -70 0 -68 Q -30 -70 -64 -56 Q -88 -40 -93 -2 Z" fill="${CH.hairG}"/><circle cx="-34" cy="4" r="19" fill="#fff"/><circle cx="34" cy="4" r="19" fill="#fff"/>` +
  `<g transform="translate(-34 4) rotate(${f1(t * 200)})">${swirl(16)}</g><g transform="translate(34 4) rotate(${f1(t * 200 + 90)})">${swirl(16)}</g><path d="M -20 46 q 7 -9 14 0 t 14 0 t 12 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`;
const OPTS = [['①', 'みみの おくの えきが まだ まわって いる'], ['②', 'おなかの なかが ゆれて いる'], ['③', 'あたまの ほねが ゆれて いる']];
// きまった はやさで かくどを つみあげる。hw(t): あたまの はやさ 0〜1、rw(t): えきの ずれ（えき − あたま）
function spinSim(t, hw, rw, WS = 150) {
  let th = 0, tf = 0; const dt = 1 / 30, n = Math.max(0, Math.floor(t / dt));
  for (let i = 0; i < n; i++) { const u = i * dt, h = hw(u); th += h * WS * dt; tf += (h + rw(u)) * WS * dt; }
  const h = hw(t), r = rw(t); th += h * WS * (t - n * dt); tf += (h + r) * WS * (t - n * dt);
  return { th, tf, h, f: h + r, lean: -34 * r };
}
// みぎの らん：はやさ くらべ と のうへの しらせ
function spinPanel(t, S, { o = 1, msg = '', sub = '', hot = 0 } = {}) {
  if (o <= 0) return '';
  const X = 1170, bar = (y, name, col, v) => text(X, y, name, { size: 40, w: 900, anchor: 'start', fill: col }) + `<rect x="${X + 150}" y="${y - 22}" width="470" height="44" rx="22" fill="#fff" stroke="${col}" stroke-width="4"/><rect x="${X + 156}" y="${y - 16}" width="${f1(Math.max(0, 458 * clamp(v)))}" height="32" rx="16" fill="${col}"/>`;
  let p = lab(X + 310, 210, 'はやさ くらべ', 1, { size: 38, col: C.muted });
  p += bar(300, 'くだ', CD.head, S.h) + bar(380, 'えき', CD.fluidD, S.f);
  p += g(card(680, 230, { fill: hot > 0.5 ? '#fff6d8' : '#fff' }), { x: X + 310, y: 560 }) + g(brainIcon(1.25), { x: X + 90, y: 560 });
  p += text(X + 200, 470, 'のうへの しらせ', { size: 30, w: 900, anchor: 'start', fill: C.muted });
  if (msg) p += text(X + 200, sub ? 546 : 570, msg, { size: fit(msg, 420, 50, 900), w: 900, anchor: 'start', fill: hot > 0.5 ? CD.head : C.muted });
  if (sub) p += text(X + 200, 610, sub, { size: fit(sub, 420, 34, 700), w: 700, anchor: 'start', fill: C.muted });
  return g(p, { o });
}
const RX = 600, RY = 462;
function spinStage(t, S, opt = {}) {
  let o = g(ringCanal(t, { th: S.th, tf: S.tf, lean: S.lean, bg: CD.bg, glow: Math.min(1, Math.abs(S.lean) / 14) }), { x: RX, y: RY });
  if (S.h > 0.05) o += g(arcArrow(300, -62, -18, CD.head, 14), { x: RX, y: RY, o: clamp(S.h * 2) });
  if (S.f > 0.05) o += g(arcArrow(300, 118, 162, CD.fluidD, 14), { x: RX, y: RY, o: clamp(S.f * 2) });
  return o;
}

// 1. つかみ：ぐるぐる まわって ぴたっと とまると、けしきが まわって みえる
function room() {
  let o = `<rect x="-400" y="-300" width="2720" height="1140" fill="${CD.room}"/><rect x="-400" y="790" width="2720" height="700" fill="${CD.floor}"/><rect x="-400" y="778" width="2720" height="14" fill="#c4a373"/>`;
  o += `<rect x="1180" y="220" width="360" height="300" rx="10" fill="#bfe0f2" stroke="#fffaf0" stroke-width="16"/><line x1="1360" y1="220" x2="1360" y2="520" stroke="#fffaf0" stroke-width="10"/><line x1="1180" y1="370" x2="1540" y2="370" stroke="#fffaf0" stroke-width="10"/>` + cloud(1270, 300, 0.4);
  o += `<rect x="820" y="260" width="190" height="150" rx="6" fill="#fff" stroke="#b98a52" stroke-width="12"/><circle cx="880" cy="330" r="30" fill="#f6b500"/><path d="M 900 390 L 950 320 L 1000 390 Z" fill="#6fba68"/>`;
  o += `<g transform="translate(0 -48)"><rect x="1630" y="700" width="90" height="130" rx="10" fill="#c0624c"/><path d="M 1675 700 Q 1600 600 1620 520 Q 1670 590 1675 700 Q 1690 580 1750 540 Q 1740 640 1675 700" fill="#4f9a55"/></g>`;
  o += `<g transform="translate(0 -48)"><rect x="60" y="600" width="250" height="230" rx="10" fill="#b98a52"/><rect x="78" y="620" width="214" height="90" fill="#e9d5b0"/><rect x="78" y="726" width="214" height="90" fill="#e9d5b0"/><rect x="96" y="640" width="26" height="70" fill="#e0715f"/><rect x="126" y="650" width="22" height="60" fill="#35657f"/><rect x="152" y="636" width="30" height="74" fill="#5f9e86"/><circle cx="230" cy="786" r="30" fill="#e8663c"/></g>`;
  return o;
}
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), X = 700, Y = 800, S = 0.62;
    const sp0 = c0 + 0.5, spD = Math.max(1.5, cueE(0) - 0.9 - sp0), turns = Math.max(2, Math.round(spD * 1.3)), sp = prog(t, sp0, spD), ang = sp * turns * Math.PI * 2;
    const stopT = sp0 + spD, u = t - stopT, dz = u > 0 ? Math.exp(-u / 9) : 0;
    // けしき：とまった あと ゆれて まわって みえる
    const br = u > 0 ? Math.sin(u * 1.9) * 7 * dz : 0, bx = u > 0 ? Math.sin(u * 1.3 + 1) * 110 * dz : 0;
    let out = `<g transform="translate(${f1(bx)} 0) rotate(${f1(br)} 960 700)">${room()}</g>`;
    // まわって いる あいだの せん
    if (sp > 0 && sp < 1) out += `<ellipse cx="${X}" cy="${Y - 8}" rx="170" ry="34" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="90 60" stroke-dashoffset="${f1(-t * 700)}" opacity="0.9"/><ellipse cx="${X}" cy="${Y - 250}" rx="150" ry="30" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="70 80" stroke-dashoffset="${f1(-t * 700)}" opacity="0.7"/>`;
    const cs = sp > 0 && sp < 1 ? Math.cos(ang) : 1, sway = u > 0 ? Math.sin(u * 2.6) * 7 * dz : 0;
    let kid = kidShow('S', t, X, Y, { s: S, start: -1, n: 0, enter: 'pop', bubble: false, pose: sp > 0 && sp < 1 ? 'cheer' : (u > 0 ? 'shrug' : 'stand'), mouth: u > 0 ? 'o' : 'smile', eyes: u > 0 && u < 14 ? 'closed' : 'open' });
    const hx = X, hy = Y - 360 * S;
    if (cs < 0) kid += `<circle cx="${hx}" cy="${hy}" r="${92 * S}" fill="${CH.hairG}"/>`;
    if (u > 0 && u < 14) kid += `<circle cx="${hx - 34 * S}" cy="${hy + 4 * S}" r="${17 * S}" fill="#fff"/><circle cx="${hx + 34 * S}" cy="${hy + 4 * S}" r="${17 * S}" fill="#fff"/><g transform="translate(${hx - 34 * S} ${hy + 4 * S}) rotate(${f1(t * 240)})">${swirl(14 * S, C.ink, 3)}</g><g transform="translate(${hx + 34 * S} ${hy + 4 * S}) rotate(${f1(t * 240 + 80)})">${swirl(14 * S, C.ink, 3)}</g>`;
    out += `<g transform="translate(${X} ${Y}) rotate(${f1(sway)}) scale(${f2(Math.abs(cs) < 0.08 ? 0.08 : cs)} 1) translate(${-X} ${-Y})">${kid}</g>`;
    out += talkBubble('S', X + 250, hy - 170, X + 40, hy - 92 * S - 8, 46);
    out += lab(X, 150, 'ぐるぐる ぐるぐる…', win(t, sp0 + 0.2, stopT, 0.25), { size: 50, col: C.blueUi });
    out += burst(X + 40, 150, 'ぴたっ', t, stopT, { col: C.red, size: 60, end: c1 + 0.3 });
    out += lab(1180, 150, 'けしきが まわって みえる', win(t, c1 + 0.5, c3, 0.3), { size: 48, col: C.redUi });
    out += lab(1180, 150, 'とまって いるのに どうして？', prog(t, c3 + 1.0, 0.3), { size: 48, col: C.redUi });
    out += pop(bigQ(150), t, c3 + 0.8, 470, 420);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(softBg('#fdf3dc'), { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">ぐるぐる</tspan> まわると、</text>`, { x: 960, y: 340, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${C.redUi}">めが まわる</tspan>の？</text>`, { x: 960, y: 500, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(dizzyFace(t), t, tt0 + 1.6, 960, 740, { s: 1.1 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'とまったのに どうして めが まわるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const kx = 1680, ky = 370;
    out += pop(`<circle r="150" fill="#fdf3dc" stroke="#ead9b0" stroke-width="6"/>` + g(dizzyFace(t), { y: 8, s: 1.15 }), t, cue(0) + 0.6, kx, ky);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 220, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    out += burst(1400, 802, 'みみの おくを のぞくと…', t, cue(4) + 0.3, { col: C.blueUi, size: 26 });
    out += kidShow('B', t, 1800, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. みみの おくの 3つの はんえんの くだ「さんはんきかん」
const loop = (shape, col, hot) => `<g>${shape(`fill="none" stroke="${hot ? col : CD.tube}" stroke-width="30"`)}${shape(`fill="none" stroke="${CD.fluid}" stroke-width="11"`)}</g>`;
const LOOPS = [
  a => `<circle cx="-100" cy="-90" r="112" ${a}/>`,
  a => `<ellipse cx="110" cy="40" rx="130" ry="46" ${a}/>`,
  a => `<ellipse cx="60" cy="-110" rx="52" ry="120" transform="rotate(24 60 -110)" ${a}/>`,
];
function innerEar(hot) {
  // hot: 0〜3（いろを つける くだの かず）
  let o = '';
  // おとを きく ところ（うずまき）は うすく
  let d = ''; for (let i = 0; i <= 50; i++) { const a = i / 50 * Math.PI * 4.2 + 1.2, r = 14 + 62 * i / 50; d += (i ? ' L ' : 'M ') + f1(-130 + Math.cos(a) * r) + ' ' + f1(150 + Math.sin(a) * r * 0.9); }
  o += `<path d="${d}" fill="none" stroke="#e3cfd4" stroke-width="30" stroke-linecap="round"/>`;
  const cols = [CD.A, CD.B, CD.Cc];
  [2, 0, 1].forEach(i => { o += loop(LOOPS[i], cols[i], hot > i); });
  o += `<ellipse cx="-10" cy="60" rx="100" ry="68" fill="${CD.tube}"/><ellipse cx="-10" cy="60" rx="78" ry="48" fill="${CD.fluid}"/>`;
  return o;
}
// ちいさな かお（うなずく・くびを ふる・かしげる）
function miniFace(kind, t) {
  const k = Math.sin(t * 4.5), dx = kind === 1 ? k * 12 : 0, dy = kind === 0 ? k * 10 : 0, rot = kind === 2 ? k * 16 : 0;
  return `<g transform="rotate(${f1(rot)} 0 50)"><circle r="58" fill="${CH.skin}"/><path d="M -58 -4 Q -62 -62 0 -62 Q 62 -62 58 -4 Q 50 -34 0 ${f1(-40 + dy * 0.6)} Q -50 -34 -58 -4 Z" fill="${CH.hairB}"/>` +
    `<circle cx="${f1(-20 + dx)}" cy="${f1(2 + dy)}" r="6.5" fill="${CH.line}"/><circle cx="${f1(20 + dx)}" cy="${f1(2 + dy)}" r="6.5" fill="${CH.line}"/><path d="M ${f1(-10 + dx)} ${f1(24 + dy)} Q ${f1(dx)} ${f1(33 + dy)} ${f1(10 + dx)} ${f1(24 + dy)}" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/></g>`;
}
SCENES.push({
  id: 'canals',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), EX = 880, EY = 450, ER = 300, KX = 240, KY = 838, KS = 0.62;
    let out = softBg() + topBadge();
    out += kidShow('S', t, KX, KY, { s: KS, start: 0.1, n: 0, bubble: false, look: [6, 0] });
    const earX = KX + 90 * KS, earY = KY - 352 * KS, zo = prog(t, c0 + 0.3, 0.4);
    if (zo > 0) {
      let z = `<circle cx="${earX}" cy="${earY}" r="24" fill="none" stroke="${C.red}" stroke-width="7"/><path d="M ${earX + 14} ${earY - 20} L ${EX - ER + 60} ${EY - 200} M ${earX + 14} ${earY + 20} L ${EX - ER + 70} ${EY + 210}" stroke="${C.red}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
      z += `<circle cx="${EX}" cy="${EY}" r="${ER}" fill="#fff8ea" stroke="${C.red}" stroke-width="10"/>`;
      const hot = t < c3 ? 0 : (t >= c4 ? 3 : 1 + Math.floor(clamp((t - c3) / Math.max(0.1, cueE(3) - c3), 0, 0.999) * 3));
      z += g(innerEar(hot), { x: EX + 10, y: EY + 20, s: 1.12 });
      out += g(z, { o: zo });
      out += lab(earX + 20, earY - 150, 'みみの おく', win(t, c0 + 0.5, c1 + 0.2, 0.3), { size: 40, col: C.red });
    }
    // かぞえる 1・2・3
    [[EX - 160, EY - 160], [EX + 120, EY - 250], [EX + 250, EY + 30]].forEach(([x, y], i) => { out += pop(`<circle r="34" fill="${C.ink}"/>` + text(0, 3, i + 1, { size: 44, w: 900, fill: '#fff' }), t, cueF(0, 0.5) + i * 0.45, x, y, { end: c2 }); });
    out += lab(EX, 800, 'はんえんの くだが 3つ', win(t, cueF(0, 0.4), c1 + 0.1, 0.3), { size: 46, col: CD.tubeD });
    out += lab(EX, 800, 'さんはんきかん', prog(t, c1 + 0.3, 0.3), { size: 56, col: CD.tubeD });
    // ふとさ
    const to = win(t, cueF(1, 0.3), c2 + 0.1, 0.3);
    if (to > 0) {
      let r = lab(0, -150, 'くだの ふとさ', 1, { size: 40, col: C.muted });
      r += `<rect x="-200" y="-20" width="400" height="64" rx="8" fill="#ffe9a8" stroke="${C.ochre}" stroke-width="5"/>`;
      for (let i = 0; i <= 10; i++) r += `<line x1="${-200 + i * 40}" y1="-20" x2="${-200 + i * 40}" y2="${i % 5 === 0 ? 14 : 2}" stroke="${C.ochre}" stroke-width="4"/>`;
      r += text(-200, 82, '0', { size: 32, w: 900, fill: C.ochre }) + text(200, 82, '1ミリ', { size: 32, w: 900, fill: C.ochre });
      r += `<rect x="-200" y="-86" width="120" height="40" rx="20" fill="${CD.tube}"/><rect x="-200" y="-86" width="200" height="40" rx="20" fill="none" stroke="${CD.tubeD}" stroke-width="4" stroke-dasharray="8 8"/>`;
      r += pop(badge('0.3〜0.5ミリ', { fill: CD.tubeD, size: 50 }), t, cueF(1, 0.45), 0, 190);
      r += g(ctext(0, 280, 'とても ほそい', { size: 40, w: 900, fill: CD.tubeD }), { o: prog(t, cueF(1, 0.7), 0.3) });
      out += g(r, { x: 1540, y: 400, o: to });
    }
    // ちょっかく
    const ro = win(t, c2 + 0.3, c3 + 0.1, 0.3);
    if (ro > 0) out += g(`<path d="M -70 -80 V 60 H 70" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M -70 20 H -30 V 60" fill="none" stroke="${C.red}" stroke-width="8" stroke-linejoin="round"/>` + lab(0, 150, 'たがいに ちょっかく', 1, { size: 44, col: C.ink }), { x: 1540, y: 400, o: ro });
    // 3つの むき
    const names = ['うなずく', 'くびを ふる', 'くびを かしげる'], cols = [CD.A, CD.B, CD.Cc];
    names.forEach((nm, i) => {
      const st = lerp(c3, cueE(3), i / 3) - 0.1;
      out += pop(`<circle r="76" fill="#fff" stroke="${cols[i]}" stroke-width="9"/>` + g(miniFace(i, t), { s: 0.95 }) + text(110, 2, nm, { size: 44, w: 900, fill: cols[i], anchor: 'start' }), t, st, 1360, 180 + i * 150);
    });
    out += lab(1560, 600, 'べつの むきの かいてん', win(t, c4 + 0.5, cue(5) - 0.3, 0.3), { size: 38, col: C.ink });
    out += kidShow('B', t, 1520, 845, { s: 0.42, start: cue(5) - 0.4, n: 1, side: 'right', size: 42, enter: 'pop' });
    return out;
  },
});

// 4. まわりはじめ：くだは まわるが、えきは おくれる → ふたが たおれて けが まがる
SCENES.push({
  id: 'lag',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), s0 = c2 + 0.4;
    let out = softBg() + topBadge();
    const hw = u => eio(clamp((u - s0) / 1.4)), rw = u => u < s0 ? 0 : -hw(u) * Math.exp(-(u - s0) / 22);
    const S = spinSim(t, hw, rw);
    out += pop(spinStage(t, S), t, 0.2, 0, 0, { d: 0.4 });
    // なまえ（まわりはじめる まで）
    const ro = 252;
    out += lab(RX, 150, 'くだを わに して うえから みた ず', win(t, 0.5, c0 + 0.1, 0.3), { size: 36, col: C.muted });
    out += tag(RX + 200, RY + 70, 1120, 640, 'えき', win(t, c0 + 0.4, s0, 0.3), { size: 56, col: CD.fluidD });
    out += tag(RX - 230, RY + 110, 200, 800, 'くだ', win(t, c0 + 0.2, s0, 0.3), { size: 46, col: CD.tubeD });
    out += tag(RX + 8, RY - ro + 6, 1150, 190, 'けの はえた さいぼう', win(t, c1 + 0.4, s0, 0.3), { size: 44, col: CD.hair });
    out += tag(RX - 6, RY - ro + 62, 1150, 330, 'ゼリーの ような ふた', win(t, cueF(1, 0.45), s0, 0.3), { size: 44, col: CD.jellyD });
    // はやさ と のうへの しらせ
    const hot = Math.abs(S.lean) > 8 && t > c4 - 0.3 ? 1 : 0;
    out += spinPanel(t, S, { o: prog(t, s0 - 0.2, 0.4), msg: t > c4 + 0.3 ? (hot ? 'まわって いるよ！' : '') : '', hot });
    out += lab(RX, 782, 'あたまと いっしょに くだも まわる', win(t, c2 + 0.8, c3 + 0.1, 0.3), { size: 42, col: CD.head });
    out += lab(RX, 782, 'えきは すこし おくれる', win(t, c3 + 0.4, c4 + 0.1, 0.3), { size: 44, col: CD.fluidD });
    out += lab(RX, 782, 'ふたが たおれて けが まがる', prog(t, c4 + 0.5, 0.3), { size: 44, col: CD.jellyD });
    return out;
  },
});

// 5. まわりつづけると、えきも おいついて、けは まっすぐ
SCENES.push({
  id: 'catch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), k0 = c0 + 1.0, kd = Math.max(1.2, (cueE(0) - k0) / 3.2);
    let out = softBg() + topBadge();
    const hw = u => 1, rw = u => -0.62 * (u < k0 ? 1 : Math.exp(-(u - k0) / kd));
    const S = spinSim(t, hw, rw);
    out += spinStage(t, S);
    const hot = Math.abs(S.lean) > 7 ? 1 : 0;
    out += spinPanel(t, S, { msg: hot ? 'まわって いるよ！' : (t > c2 - 0.2 ? 'とまって いる' : '…'), hot });
    out += lab(RX, 782, 'えきも おなじ はやさに', win(t, cueF(0, 0.5), c1 + 0.1, 0.3), { size: 44, col: CD.fluidD });
    out += lab(RX, 782, 'けは まっすぐに もどる', prog(t, c1 + 0.4, 0.3), { size: 44, col: CD.jellyD });
    return out;
  },
});

// 6. きゅうに とまると、くだは とまっても えきは まわりつづける → ふたが はんたいに たおれる
SCENES.push({
  id: 'stop',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), s0 = c1 + 0.3;
    let out = softBg() + topBadge();
    const hw = u => 1 - clamp((u - s0) / 0.45), rw = u => u < s0 ? 0 : clamp((u - s0) / 0.45) * Math.exp(-(u - s0) / 16);
    const S = spinSim(t, hw, rw);
    out += spinStage(t, S);
    const hot = Math.abs(S.lean) > 7 ? 1 : 0, after = t > s0 + 0.5;
    out += spinPanel(t, S, { msg: hot ? (t > c3 ? 'まわって いるよ！' : '！') : 'とまって いる', sub: after && t > c4 ? '（ほんとうは とまって いる）' : '', hot });
    out += burst(270, 230, 'ぴたっ', t, s0, { col: C.red, size: 60, end: c2 });
    out += lab(RX, 782, 'きゅうに とまると…？', win(t, c0 + 0.4, c1 + 0.1, 0.3), { size: 44, col: C.ink });
    out += lab(RX, 782, 'えきは いきおいで まわりつづける', win(t, c1 + 1.0, c2 + 0.1, 0.3), { size: 42, col: CD.fluidD });
    out += lab(RX, 782, 'ふたは はんたいに たおれる', win(t, c2 + 0.4, c4 + 0.1, 0.3), { size: 44, col: CD.jellyD });
    out += lab(RX, 782, 'だから まわって いるように かんじる', prog(t, c4 + 0.5, 0.3), { size: 42, col: CD.head });
    out += kidShow('K', t, 1700, 1040, { s: 0.75, start: cue(5) - 0.3, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 7. コップの みずも、まぜて とめても しばらく まわる
function cupTop(t, ang, spoonO, spoonA) {
  let o = `<path d="M 200 -40 Q 330 -60 330 0 Q 330 60 200 40" fill="none" stroke="#fff" stroke-width="44"/><path d="M 200 -40 Q 330 -60 330 0 Q 330 60 200 40" fill="none" stroke="#d9d2c2" stroke-width="5"/>`;
  o += `<circle r="240" fill="#fff" stroke="#d9d2c2" stroke-width="6"/><circle r="208" fill="#cfe3a6"/>`;
  // うずの せん
  for (let i = 0; i < 3; i++) { const a = ang + i * 120; o += `<g transform="rotate(${f1(a)})"><path d="M 60 0 A 60 60 0 0 1 0 60 M 130 0 A 130 130 0 0 1 60 115" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/></g>`; }
  // おちゃの は
  for (let i = 0; i < 13; i++) { const rr = 50 + rnd(i, 3) * 130, a = (ang * (1.15 - rr / 600) + i * 97) * Math.PI / 180, x = Math.cos(a) * rr, y = Math.sin(a) * rr; o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="14" ry="6" fill="#4f7d3a" transform="rotate(${f1(a * 180 / Math.PI + 90 + i * 40)} ${f1(x)} ${f1(y)})"/>`; }
  if (spoonO > 0) { const a = spoonA * Math.PI / 180, x = Math.cos(a) * 110, y = Math.sin(a) * 110; o += g(`<ellipse cx="0" cy="0" rx="34" ry="46" fill="#cfd6da" stroke="#8d989e" stroke-width="5"/><rect x="-11" y="-330" width="22" height="300" rx="11" fill="#cfd6da" stroke="#8d989e" stroke-width="5"/>`, { x, y: y - (1 - spoonO) * 80, r: 16, o: spoonO }); }
  return o;
}
SCENES.push({
  id: 'cup',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), ts = cueF(0, 0.48), CX = 500, CY = 500;
    let out = paperBg() + topBadge();
    const hw = u => u < ts ? 1 : 0, rw = u => u < ts ? 0 : Math.exp(-(u - ts) / 9);
    const S = spinSim(t, hw, rw, 230);
    out += pop(g(cupTop(t, S.tf, 1 - prog(t, ts, 0.5), S.tf), { s: 1 }), t, 0.2, CX, CY, { d: 0.4 });
    out += lab(CX, 180, 'スプーンで ぐるぐる', win(t, c0 + 0.3, ts, 0.3), { size: 44, col: C.muted });
    out += burst(CX, 180, 'とめる', t, ts, { col: C.red, size: 50, end: ts + 2.0 });
    out += lab(CX, 180, 'みずは まだ まわって いる', prog(t, ts + 2.1, 0.3), { size: 44, col: C.blueUi });
    const eo2 = prog(t, c1 - 0.4, 0.4);
    if (eo2 > 0) {
      const S2 = spinSim(t, u => 0, u => Math.exp(-Math.max(0, u - c1 + 0.4) / 9));
      out += g(text(0, 0, '＝', { size: 120, w: 900, fill: C.ochre }), { x: 960, y: CY, o: eo2 });
      out += g(ringCanal(t, { th: 0, tf: S2.tf, lean: S2.lean, R: 180, W: 76, bg: C.paper }), { x: 1420, y: CY, o: eo2 });
      out += lab(1420, 180, 'みみの おくの えきも おなじ', prog(t, c1 + 0.2, 0.3), { size: 44, col: CD.fluidD });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['みみの おくに 3つの くだ', CD.tubeD], ['とまっても えきは まわる', CD.fluidD], ['のうに「まわって いるよ」', CD.head]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 190);
      const cupI = g(`<circle r="46" fill="#fff" stroke="#bdb5a3" stroke-width="5"/><circle r="38" fill="#cfe3a6"/><rect x="-5" y="-78" width="10" height="70" rx="5" fill="#aeb8bd" transform="rotate(24)"/>`, {});
      const leafI = g(`<circle r="46" fill="#cfe3a6" stroke="#bdb5a3" stroke-width="5"/><ellipse cx="-14" cy="-10" rx="15" ry="6" fill="#4f7d3a" transform="rotate(30 -14 -10)"/><ellipse cx="16" cy="6" rx="15" ry="6" fill="#4f7d3a" transform="rotate(-40 16 6)"/><ellipse cx="-6" cy="22" rx="13" ry="5" fill="#4f7d3a"/>` + arcArrow(30, 200, 330, '#fff', 5), {});
      const items = [
        [cupI, 'コップの みずを スプーンで まぜて とめる', C.ink, c1],
        [leafI, 'おちゃの はなどの つぶは まだ まわって いる？', C.ink, c2],
        [warnIcon(0.9), 'まわるのは ひろくて なにも ない ばしょで すうかいだけ', C.red, c3],
        [warnIcon(0.9), 'きもちが わるく なったら すぐ やめて すわる', C.red, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1240, 52, 900)));
      items.forEach(([ic, s, col, st], i) => { b += pop(ic + text(120, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 295 + i * 112); });
      const fo = prog(t, c5, 0.4);
      if (fo > 0) {
        const s = 'みみの おくの えきが、まわるのを かんじて いた';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 768, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += kidShow('K', t, 1760, 800, { s: 0.65, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「ぐるぐる まわると、どうして めが まわるの？」へ';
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
