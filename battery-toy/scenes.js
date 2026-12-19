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
const TOPIC = 'でんちと おもちゃ';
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
// みのまわり図鑑 動画「でんちを いれると、おもちゃが うごくのは どうして？」
// 出どころ：everyday-trivia trivia/battery-toy.md（メモ：ideas/notes/battery-toy.md）
// 色の約束：あえん＝はいいろ、にさんかマンガン＝くろ、あいだの えき＝みずいろ、でんし＝あおい つぶ、
//           じしゃく＝あか（N）と あお（S）、どうせん＝こい はいいろ。
// 絵の約束：でんしは でんちの マイナス（ひだり）から でて、プラス（みぎ）へ もどる。くるまは みぎへ はしる（まえは みぎ）。
//           こどもは でんちを さわらない（でんちは てを かかずに はいる）。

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
const BT = {
  zinc: '#b3bcc5', zincD: '#7f8a94', mn: '#2f2f35', liq: '#9fd8ef', can: '#5a646e', brass: '#d9a441', el: '#2f86ff',
  wire: '#59656f', N: '#e8412c', S: '#2f7de1', car: '#f2913d', carD: '#c9691e', iron: '#bcc5cd', ironD: '#7f8a94', coil: '#cf7f3c',
  wall: '#eaf3f1', wallD: '#dcebe7', floor: '#e3c79d', floorD: '#cfae80', snd: '#e8412c',
};
// おとの もじ
function kachi(x, y, age, str = 'カチッ', { size = 64, life = 0.6, col = BT.snd } = {}) {
  if (age < 0 || age > life) return '';
  const k = age / life;
  return g(ctext(0, 0, str, { size, w: 900, fill: col, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), { x, y: y - 30 * eo(k), s: Math.max(back(clamp(age / 0.16)), 0.001), o: 1 - prog(age, life - 0.2, 0.2), r: -6 });
}
// せんの うえの てん（pts を つないだ みちの、u の ところ）
function alongPts(pts, u) {
  const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = ls.reduce((a, b) => a + b, 0);
  let d = mod(u, 1) * tot;
  for (let i = 0; i < ls.length; i++) { if (d <= ls[i]) { const k = d / ls[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= ls[i]; }
  return pts[pts.length - 1];
}
const wire = (pts, col = '#59656f', w = 7) => `<path d="M${pts.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const OPTS = [['①', 'でんきが、ぎゅうぎゅうに つまって いる'], ['②', 'でんきを おこす、2つの ざいりょう'], ['③', 'ちいさな ちいさな モーター']];
const chamL = (t, x, y, o = {}) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${kidShow('K', t, x, y, { ...o, bubble: false })}</g>`;
// かんでんち（そとがわ。みぎが ＋）
const battery = () => `<rect x="-100" y="-38" width="192" height="76" rx="12" fill="#3b4652"/><rect x="26" y="-38" width="66" height="76" rx="12" fill="#d9a441"/><rect x="26" y="-38" width="16" height="76" fill="#d9a441"/><rect x="92" y="-15" width="14" height="30" rx="4" fill="#aab7c4"/>` + ctext(-58, 2, '−', { size: 48, w: 900, fill: '#fff' }) + ctext(60, 2, '＋', { size: 40, w: 900, fill: '#3b4652' });
// かんでんちを きった え（open：0 そとがわ 〜 1 なかみ）。ながさ 900、みぎが ＋
function batteryCut(open = 1) {
  let o = `<rect x="450" y="-46" width="34" height="92" rx="10" fill="#aab7c4"/><rect x="-450" y="-140" width="900" height="280" rx="34" fill="${BT.can}"/>`;
  o += `<clipPath id="btc"><rect x="-414" y="-116" width="834" height="232" rx="18"/></clipPath><g clip-path="url(#btc)"><rect x="-414" y="-116" width="834" height="232" fill="${BT.mn}"/>`;
  for (let i = 0; i < 46; i++) o += `<circle cx="${f1(-400 + rnd(i, 11) * 810)}" cy="${f1((rnd(i, 12) < 0.5 ? -1 : 1) * (78 + rnd(i, 13) * 32))}" r="${f1(3 + rnd(i, 14) * 3)}" fill="#55555e"/>`;
  o += `<rect x="-420" y="-68" width="752" height="136" rx="16" fill="${BT.liq}"/><rect x="-420" y="-56" width="738" height="112" rx="12" fill="${BT.zinc}"/>`;
  for (let i = 0; i < 60; i++) o += `<circle cx="${f1(-400 + rnd(i, 15) * 700)}" cy="${f1(-46 + rnd(i, 16) * 92)}" r="${f1(4 + rnd(i, 17) * 4)}" fill="${BT.zincD}" opacity="0.45"/>`;
  o += `<rect x="-430" y="-8" width="640" height="16" rx="8" fill="${BT.brass}"/></g>`;
  o += `<rect x="-450" y="-140" width="26" height="280" rx="10" fill="#aab7c4"/>`;
  if (open < 1) o += g(`<rect x="-450" y="-140" width="900" height="280" rx="34" fill="#3b4652"/><path d="M 170 -140 L 416 -140 Q 450 -140 450 -106 L 450 106 Q 450 140 416 140 L 170 140 Z" fill="#d9a441"/>` + ctext(-250, 4, '−', { size: 150, w: 900, fill: '#fff' }) + ctext(310, 4, '＋', { size: 130, w: 900, fill: '#3b4652' }), { o: 1 - open });
  return o;
}
// でんし（あおい つぶ）
const electron = (x, y, r = 12, o = 1) => o <= 0 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${BT.el}" stroke="#fff" stroke-width="3" opacity="${f1(o)}"/><rect x="${f1(x - r * 0.5)}" y="${f1(y - r * 0.14)}" width="${r}" height="${f1(r * 0.28)}" fill="#fff" opacity="${f1(o)}"/>`;
// おもちゃの くるま（よこから・みぎが まえ）。(0,0) は じめん。rot：タイヤの かく、on：スイッチ、batt：でんちが はいって いるか
function toyCar(rot, { on = 0, batt = 1 } = {}) {
  const wh = x => `<g transform="translate(${x} -52)"><circle r="52" fill="#3a3f45"/><circle r="30" fill="#d9dde1"/>${[0, 60, 120].map(a => `<rect x="-4" y="-28" width="8" height="56" rx="3" fill="#8f979f" transform="rotate(${f1(a + rot)})"/>`).join('')}<circle r="9" fill="#3a3f45"/></g>`;
  let o = `<path d="M -150 -150 Q -120 -262 0 -262 L 70 -262 Q 150 -258 200 -150 Z" fill="${BT.carD}"/>`;
  o += `<path d="M -112 -156 Q -92 -236 0 -236 L 24 -236 L 24 -156 Z" fill="#cfeaf6"/><path d="M 44 -236 L 66 -236 Q 128 -232 164 -156 L 44 -156 Z" fill="#cfeaf6"/>`;
  o += `<rect x="-270" y="-162" width="540" height="112" rx="40" fill="${BT.car}"/><circle cx="256" cy="-116" r="14" fill="#ffe27a"/><rect x="-272" y="-120" width="16" height="30" rx="6" fill="#d24a3a"/>`;
  o += `<rect x="-234" y="-144" width="216" height="76" rx="12" fill="#fff7e6" stroke="${BT.carD}" stroke-width="5"/>` + (batt ? g(battery(), { x: -128, y: -106, s: 0.86 }) : '');
  o += `<circle cx="96" cy="-106" r="34" fill="#8f9aa5" stroke="#5f6b76" stroke-width="5"/><circle cx="96" cy="-106" r="20" fill="#c3ccd4"/>${[0, 120, 240].map(a => `<path d="M 0 0 Q 7 -12 0 -22 Q -6 -11 0 0 Z" fill="${BT.carD}" transform="translate(96 -106) rotate(${f1(a + rot * 2)})"/>`).join('')}<circle cx="96" cy="-106" r="4" fill="#3a3f45"/>`;
  o += `<rect x="-34" y="-284" width="88" height="24" rx="8" fill="#5f6b76"/><rect x="${f1(-26 + 44 * on)}" y="-298" width="28" height="32" rx="6" fill="${on > 0.5 ? '#36b24a' : '#c9ced3'}" stroke="#5f6b76" stroke-width="3"/>`;
  return o + wh(-160) + wh(160);
}
// おへや（かべ と ひろい ゆか）
function playroom() {
  let o = `<rect width="1920" height="1080" fill="${BT.wall}"/>` + [...Array(13)].map((_, i) => `<rect x="${i * 160 - 20}" y="0" width="60" height="520" fill="${BT.wallD}" opacity="0.7"/>`).join('');
  o += `<rect x="0" y="520" width="1920" height="560" fill="${BT.floor}"/><rect x="0" y="508" width="1920" height="14" fill="#b9d3cc"/>`;
  for (let i = 0; i < 5; i++) o += `<line x1="0" y1="${600 + i * 100}" x2="1920" y2="${600 + i * 100}" stroke="${BT.floorD}" stroke-width="3" opacity="0.6"/>`;
  return o;
}
// モーター（そとがわ）。rot：はねの かく
const motorIcon = (rot, r = 95) => `<circle r="${r}" fill="#8f9aa5" stroke="#5f6b76" stroke-width="8"/><circle r="${f1(r * 0.62)}" fill="#c3ccd4"/>` + [0, 120, 240].map(a => `<path d="M 0 0 Q ${f1(r * 0.3)} ${f1(-r * 0.5)} 0 ${f1(-r * 0.86)} Q ${f1(-r * 0.22)} ${f1(-r * 0.45)} 0 0 Z" fill="${BT.car}" stroke="${BT.carD}" stroke-width="3" transform="rotate(${f1(a + rot)})"/>`).join('') + `<circle r="${f1(r * 0.13)}" fill="#3a3f45"/>`;
// ブザー（そとがわ）
const buzzerIcon = (r = 80) => `<circle r="${r}" fill="#2f3338"/><circle r="${f1(r * 0.82)}" fill="none" stroke="#4a5058" stroke-width="5"/><circle r="${f1(r * 0.2)}" fill="#0f1114"/>`;
const sndArcs = (t, x, y, n = 3, col = BT.snd, dir = 1) => { let o = ''; for (let i = 0; i < n; i++) { const k = mod(t * 1.4 + i / n, 1); o += `<path d="M ${f1(x + dir * (30 + k * 90))} ${f1(y - 30 - k * 40)} Q ${f1(x + dir * (56 + k * 120))} ${y} ${f1(x + dir * (30 + k * 90))} ${f1(y + 30 + k * 40)}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" opacity="${f1(1 - k)}"/>`; } return o; };
// でんちボックス。withBatt：でんちが はいって いるか
function battBox(withBatt = false) {
  let o = `<rect x="-160" y="-66" width="320" height="132" rx="18" fill="#efe9dc" stroke="#b9b09c" stroke-width="5"/><rect x="-138" y="-46" width="276" height="92" rx="10" fill="#d6cfbf"/>`;
  o += `<path d="M -138 0 l 10 -22 l 10 44 l 10 -44 l 10 44 l 8 -22" fill="none" stroke="#8f979f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><rect x="126" y="-20" width="12" height="40" rx="4" fill="#8f979f"/>`;
  o += withBatt ? g(battery(), { x: 12, y: 0 }) : ctext(-40, 3, '−', { size: 54, w: 900, fill: '#a39a86' }) + ctext(70, 3, '＋', { size: 46, w: 900, fill: '#a39a86' });
  return o;
}
const bolt = (s = 1) => `<path d="M 10 -60 L -30 6 L -4 6 L -14 60 L 32 -12 L 6 -12 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" transform="scale(${s})"/>`;
// 時間のなかで「ながれて いる」ぶんだけ すすむ とけい（iv：[はじめ, おわり] の ならび）
const flowTime = (t, iv) => iv.reduce((a, [s, e]) => a + clamp(t - s, 0, e - s), 0);
const flowOn = (t, iv) => iv.some(([s, e]) => t >= s && t < e);
// でんちと モーターの わ。pts を ひとまわり。dots：でんしを かく（front まで）
const LOOP = [[590, 680], [300, 680], [300, 250], [1500, 250], [1500, 680], [944, 680]];
function loopDots(ph, front = 1, n = 26, o = 1, gap = false) {
  let out = '';
  for (let i = 0; i < n; i++) { const u = mod(i / n + ph, 1); if (u > front) continue; const p = alongPts(LOOP, u * 0.99999); if (gap && p[1] < 251 && p[0] > 838 && p[0] < 982) continue; out += electron(p[0], p[1], 12, o); }
  return out;
}

// 1. つかみ：でんちを いれて スイッチ オン。ブーン
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), GY = 800, X0 = 1100, CS = 0.9;
    const Tin = cueF(0, 0.26), Ton = cueF(0, 0.52), Toff = cueF(2, 0.5);
    let out = playroom();
    out += kidShow('S', t, 300, 612, { s: 0.5, start: 0.1, n: 0, look: [8, 6], bubble: false });
    out += kidShow('B', t, 470, 612, { s: 0.5, start: 0.3, n: 1, look: [8, 6] });
    // くるま
    const u = clamp((t - Ton) / (Toff - Ton)), dist = 5000 * (0.7 * u + 0.3 * eio(u)), run = t > Ton && t < Toff;
    const cx = mod(X0 + 300 + dist, 2500) - 300, sw = t < Toff ? prog(t, Ton - 0.25, 0.25) : 1 - prog(t, Toff - 0.05, 0.2);
    out += `<ellipse cx="${f1(cx)}" cy="${GY + 4}" rx="${250 * CS}" ry="16" fill="#000" opacity="0.12"/>`;
    out += g(toyCar(dist / 52 * 180 / Math.PI, { on: sw, batt: t >= Tin }), { x: cx, y: GY - (run ? Math.abs(Math.sin(t * 40)) * 2 : 0), s: CS });
    // でんちが はいる（てを かかない）
    const k = prog(t, Tin - 1.3, 1.3);
    if (t < Tin && k > 0) out += g(battery(), { x: X0 - 128 * CS, y: lerp(GY - 520, GY - 106 * CS, eio(k)), s: 0.86 * CS, o: prog(t, Tin - 1.3, 0.2) });
    if (t >= Tin && t < Tin + 0.5) out += kachi(X0 - 128 * CS, GY - 330, t - Tin, 'カチャッ', { size: 50, life: 0.5, col: C.blueUi });
    out += lab(X0 + 330, 400, 'でんちを いれる', win(t, Tin - 1.2, Tin + 0.5, 0.25), { size: 46, col: C.blueUi });
    out += lab(X0, 420, 'スイッチ オン', win(t, Ton - 0.3, Ton + 1.3, 0.25), { size: 50, col: '#2a8f3c' });
    if (run) { const sh = Math.sin(t * 30) * 4; out += g(ctext(0, 0, 'ブーン', { size: 110, w: 900, fill: BT.carD, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), { x: 1180 + sh, y: 300, o: Math.min(prog(t, Ton + 0.2, 0.3), 1 - prog(t, Toff - 0.3, 0.3)), r: -5 }); }
    out += lab(X0, 420, 'スイッチ オフ', win(t, Toff - 0.2, c3 - 0.2, 0.25), { size: 50, col: C.redUi });
    out += burst(X0 + 420, 560, 'ぴたっ', t, Toff, { col: C.redUi, size: 60, end: c3 - 0.2 });
    out += pop(bigQ(150), t, cueF(3, 0.4), 760, 250);
    out += lab(1200, 250, 'どうして うごくの？', win(t, c3 + 0.3, 1e9, 0.3), { size: 56, col: C.redUi });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">でんち</tspan>を いれると、</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">おもちゃが <tspan fill="${BT.carD}">うごく</tspan>のは どうして？</text>`, { x: 960, y: 470, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(g(battery(), { s: 1.5 }), t, tt0 + 1.6, 960, 690);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'でんちの なかには、なにが はいって いる？';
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
    ab += g(battery(), { x: -4, y: -20, s: 1.05, r: -12 }) + g(bigQ(70), { x: 84, y: 84 });
    out += pop(ab, t, cue(0) + 0.6, XX, YY);
    out += kidShow('B', t, 1770, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1580, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. でんちの なかに あるのは、でんきでは なく 2つの ざいりょう。あえんが でんしを だす
SCENES.push({
  id: 'inside',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 960, BY = 450;
    let out = paperBg();
    const open = eio(prog(t, c1 - 0.4, 0.9));
    out += pop(batteryCut(open), t, 0.2, BX, BY, { d: 0.5 });
    // でんきが つまって いる？ → ちがう
    const aO = win(t, c0 + 0.2, c1 - 0.5, 0.3);
    if (aO > 0) {
      let a = '';
      [-150, 0, 150].forEach((dx, i) => { a += g(bolt(1.1), { x: BX - 60 + dx, y: BY + Math.sin(t * 5 + i) * 8, o: 0.9 }); });
      a += g(batsu(86), { x: BX - 60, y: BY, o: prog(t, cueF(0, 0.5), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(0, 0.5), 0.3))) });
      a += lab(BX, 200, 'でんきが つまって いる？', 1 - prog(t, cueF(0, 0.5), 0.2), { size: 52 });
      a += lab(BX, 200, 'でんきが つまって いる わけでは ない', prog(t, cueF(0, 0.5), 0.3), { size: 52, col: C.redUi });
      out += g(a, { o: aO });
    }
    // 2つの ざいりょう
    out += lab(BX, 180, 'はいって いるのは、2つの ざいりょう', win(t, c1 + 0.2, c2 - 0.3, 0.3), { size: 52, col: C.accent });
    out += tag(BX - 240, BY + 30, 520, 720, 'あえん', prog(t, cueF(1, 0.3), 0.3), { size: 56, col: '#5f6b76' });
    out += tag(BX + 300, BY + 94, 1400, 720, 'にさんかマンガン', prog(t, cueF(1, 0.5), 0.3), { size: 56, col: BT.mn });
    out += g(ctext(BX, 790, '（あいだには、えきが はいって います）', { size: 32, w: 700, fill: C.muted }), { o: prog(t, cueF(1, 0.75), 0.3) });
    // あえんが でんしを だす
    const eO = prog(t, c2 + 0.2, 0.3);
    if (eO > 0) {
      let e = '';
      for (let i = 0; i < 14; i++) {
        const st = c2 + 0.6 + i * 0.32, a = t - st; if (a < 0) continue;
        const x0 = BX - 330 + rnd(i, 21) * 560, y0 = BY - 34 + rnd(i, 22) * 68, k = eio(clamp(a / 2.2));
        const x = lerp(x0, BX - 392 + rnd(i, 23) * 40, k), y = lerp(y0, BY - 44 + (i % 7) * 14.6, k) + Math.sin(a * 6 + i) * 3;
        e += `<circle cx="${f1(x0)}" cy="${f1(y0)}" r="${f1(12 + a * 60)}" fill="none" stroke="${BT.el}" stroke-width="4" opacity="${f1(Math.max(0, 0.8 - a * 2))}"/>` + electron(x, y, 13, clamp(a / 0.2));
      }
      out += g(e, { o: eO });
      out += lab(BX, 180, 'あえんが「でんし」を だす', prog(t, c2 + 0.3, 0.3), { size: 52, col: C.blueUi });
      out += tag(BX - 392, BY - 60, 330, 250, 'でんし', prog(t, cueF(2, 0.45), 0.3), { size: 52, col: C.blueUi });
      out += g(ctext(330, 190, '（とても ちいさな つぶ）', { size: 30, w: 700, fill: C.muted }), { o: prog(t, cueF(2, 0.6), 0.3) });
    }
    return out + topBadge();
  },
});

// わの え（でんち・どうせん・モーター）
function circuit(t, { ph = 0, front = 1, mrot = 0, dotsO = 1, sw = null, glow = 0 } = {}) {
  let pts = LOOP, o = '';
  if (glow > 0) o += `<path d="M${pts.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="${C.yellow}" stroke-width="${f1(30 + Math.sin(t * 5) * 6)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(0.45 * glow)}"/>`;
  if (sw === null) o += wire(pts, BT.wire, 9);
  else {
    // スイッチ：うえの せんの 820〜1000 が あく
    o += wire([[590, 680], [300, 680], [300, 250], [820, 250]], BT.wire, 9) + wire([[1000, 250], [1500, 250], [1500, 680], [944, 680]], BT.wire, 9);
    o += `<line x1="820" y1="250" x2="1000" y2="250" stroke="#8f979f" stroke-width="12" stroke-linecap="round" transform="rotate(${f1(-38 * (1 - sw))} 820 250)"/><circle cx="820" cy="250" r="15" fill="#fff" stroke="${BT.wire}" stroke-width="7"/><circle cx="1000" cy="250" r="15" fill="#fff" stroke="${BT.wire}" stroke-width="7"/>`;
  }
  o += loopDots(ph, front, 26, dotsO, sw !== null && sw < 0.9);
  o += g(battery(), { x: 760, y: 680, s: 1.7 });
  o += g(motorIcon(mrot), { x: 1500, y: 465 });
  return o;
}

// 4. でんしは マイナスから でて、どうせんと モーターを とおり、プラスへ もどる（わ）
SCENES.push({
  id: 'loop',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), UM = 0.71;
    let out = paperBg();
    const f0 = c0 + 0.9, f1_ = cueE(0) - 0.2, f2 = cueF(1, 0.85);
    const front = t < f1_ ? UM * prog(t, f0, f1_ - f0) : lerp(UM, 1, prog(t, c1, f2 - c1));
    const tm = f0 + (f1_ - f0) * 0.97, mrot = 290 * Math.max(0, t - tm);
    out += circuit(t, { ph: t * 0.085, front: t < f0 ? -1 : front, mrot, glow: prog(t, cueF(2, 0.2), 0.5) });
    out += tag(590, 700, 420, 790, 'マイナスの はし', prog(t, c0 + 0.5, 0.3), { size: 40, col: C.blueUi });
    out += tag(700, 250, 760, 150, 'どうせん', prog(t, cueF(0, 0.5), 0.3), { size: 42, col: BT.wire });
    out += g(text(1630, 468, 'モーター', { size: 46, w: 900, anchor: 'start', fill: '#5f6b76' }), { o: prog(t, cueF(0, 0.75), 0.3) });
    out += tag(944, 700, 1150, 790, 'プラスの はし', prog(t, cueF(1, 0.3), 0.3), { size: 40, col: BT.carD });
    // むきの やじるし
    const aO = prog(t, c0 + 1.2, 0.3);
    out += g(arrow2(470, 640, 350, 640, BT.el, 10), { o: aO }) + g(arrow2(820, 210, 1000, 210, BT.el, 10), { o: prog(t, cueF(0, 0.55), 0.3) }) + g(arrow2(1300, 640, 1120, 640, BT.el, 10), { o: prog(t, cueF(1, 0.3), 0.3) });
    out += lab(640, 400, 'ひとつながりの わ', prog(t, cueF(2, 0.25), 0.3), { size: 52, col: C.accent });
    out += lab(640, 510, 'わが できると ながれる', prog(t, cueF(2, 0.6), 0.3), { size: 44 });
    out += kidShow('S', t, 1180, 628, { s: 0.4, start: cueE(2) - 0.4, n: 0, side: 'left', size: 42 });
    return out + topBadge();
  },
});

// 5. スイッチは わを つないだり きったり
SCENES.push({
  id: 'switch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const IV = [[cueF(0, 0.42), cueF(0, 0.74)], [cueE(0) + 0.15, cueF(1, 0.28)]];
    const on = flowOn(t, IV), ft = flowTime(t, IV);
    const edges = IV.flat(), near = edges.map(e => t - e).filter(d => d >= 0).sort((a, b) => a - b)[0];
    const k = near === undefined ? 0 : clamp(near / 0.22), sw = on ? eo(k) : 1 - eo(near === undefined ? 1 : k);
    out += circuit(t, { ph: ft * 0.085, front: 1, mrot: 290 * ft, dotsO: on ? 1 : 0.45, sw });
    out += tag(830, 236, 700, 150, 'スイッチ', prog(t, c0 + 0.3, 0.3), { size: 48, col: C.accent });
    out += lab(640, 400, on ? 'つながる → ながれる' : 'きれる → とまる', prog(t, cueF(0, 0.42), 0.3), { size: 50, col: on ? '#2a8f3c' : C.redUi });
    // わが とぎれる
    const cut = !on && t > c1;
    if (cut) {
      out += `<circle cx="930" cy="215" r="${f1(96 + Math.sin(t * 6) * 5)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="6 18" stroke-linecap="round" opacity="${f1(prog(t, cueF(1, 0.3), 0.3))}"/>`;
      out += lab(1270, 150, 'わが とぎれる', prog(t, cueF(1, 0.45), 0.3), { size: 46, col: C.red });
    }
    // おもちゃの くるま（タイヤが まわる・とまる）
    out += pop(toyCar(ft * 420, { on: sw, batt: 1 }), t, c0 + 0.5, 1050, 590, { s: 0.52 });
    out += burst(1090, 400, 'とまる', t, cueF(2, 0.35), { col: C.redUi, size: 50 });
    out += g(text(1630, 468, 'モーター', { size: 46, w: 900, anchor: 'start', fill: '#5f6b76' }), {});
    return out + topBadge();
  },
});

// 6. モーターの なか：うごかない じしゃくと、まわる でんじしゃく（みせば）
SCENES.push({
  id: 'motor',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), CX = 960, CY = 450, HALF = 1.6;
    let out = paperBg();
    const th = 180 * Math.max(0, t - c0 - 0.6) / HALF + 20, a = th * Math.PI / 180;  // みぎまわり
    // うごかない じしゃく
    const mag = (x, col, ch) => `<path d="M ${x - 70} ${CY - 170} L ${x + 70} ${CY - 170} L ${x + 70} ${CY + 170} L ${x - 70} ${CY + 170} Z" fill="${col}" stroke="${mix(col, '#000000', 0.3)}" stroke-width="5" stroke-linejoin="round"/>` + ctext(x, CY + 4, ch, { size: 96, w: 900, fill: '#fff', ls: 0 });
    out += `<circle cx="${CX}" cy="${CY}" r="262" fill="#fff" stroke="${C.line}" stroke-width="5"/>`;
    out += mag(CX - 340, BT.N, 'N') + mag(CX + 340, BT.S, 'S');
    // でんちへ・でんちから の せん
    const W1 = [[CX, 880], [CX, CY + 66]], W2 = [[CX, CY - 66], [CX, 100]];
    out += wire(W1, BT.wire, 9) + wire(W2, BT.wire, 9);
    for (let i = 0; i < 4; i++) { const p = alongPts(W1, t * 0.5 + i / 4); out += electron(p[0], p[1], 11); }
    for (let i = 0; i < 4; i++) { const p = alongPts(W2, t * 0.5 + i / 4); if (p[1] < CY - 250 || p[1] > CY - 70) out += electron(p[0], p[1], 11); }
    out += g(text(CX - 36, 730, 'でんちから', { size: 34, w: 900, anchor: 'end', fill: C.muted }) + text(CX - 36, 132, 'でんちへ', { size: 34, w: 900, anchor: 'end', fill: C.muted }), { o: prog(t, c0 + 0.4, 0.3) });
    // まわる でんじしゃく（うえに ある はしが N、したに ある はしが S）
    const up = Math.sin(a) < 0;  // むき a の はしが うえに あるか
    const cA = up ? BT.N : BT.S, cB = up ? BT.S : BT.N, lA = up ? 'N' : 'S', lB = up ? 'S' : 'N';
    let r = `<rect x="-232" y="-46" width="464" height="92" rx="20" fill="${BT.iron}" stroke="${BT.ironD}" stroke-width="5"/>`;
    r += `<rect x="-168" y="-56" width="100" height="112" rx="14" fill="${BT.coil}"/><rect x="68" y="-56" width="100" height="112" rx="14" fill="${BT.coil}"/>` + [-150, -128, -106, -84, 86, 108, 130, 152].map(x => `<line x1="${x}" y1="-56" x2="${x - 6}" y2="56" stroke="#a45f25" stroke-width="5"/>`).join('');
    r += `<path d="M 170 -46 L 212 -46 Q 232 -46 232 -26 L 232 26 Q 232 46 212 46 L 170 46 Z" fill="${cA}"/><path d="M -170 -46 L -212 -46 Q -232 -46 -232 -26 L -232 26 Q -232 46 -212 46 L -170 46 Z" fill="${cB}"/>`;
    // まわる わ（せいりゅうし）：ぼうと ちょっかくの ところで 2つに われて いる
    r += `<path d="M 0 -52 A 52 52 0 0 1 0 52 Z" fill="#e2b04a" stroke="#9a7438" stroke-width="4"/><path d="M 0 -52 A 52 52 0 0 0 0 52 Z" fill="#f0cd7a" stroke="#9a7438" stroke-width="4"/><rect x="-5" y="-56" width="10" height="112" fill="#fff"/><circle r="14" fill="#5f6b76"/>`;
    out += `<g transform="translate(${CX} ${CY}) rotate(${f1(th)})">${r}</g>`;
    out += ctext(CX + Math.cos(a) * 201, CY + Math.sin(a) * 201 + 3, lA, { size: 44, w: 900, fill: '#fff', ls: 0 }) + ctext(CX - Math.cos(a) * 201, CY - Math.sin(a) * 201 + 3, lB, { size: 44, w: 900, fill: '#fff', ls: 0 });
    // ブラシ（うごかない）
    out += `<rect x="${CX - 20}" y="${CY - 84}" width="40" height="30" rx="6" fill="#3a3f45"/><rect x="${CX - 20}" y="${CY + 54}" width="40" height="30" rx="6" fill="#3a3f45"/>`;
    // まわる むき
    out += g(`<path d="M ${CX - 150} ${CY - 236} A 280 280 0 0 1 ${CX + 150} ${CY - 236}" fill="none" stroke="${C.ochre}" stroke-width="10" stroke-linecap="round"/><path d="M ${CX + 150} ${CY - 236} l -34 -8 l 12 32 Z" fill="${C.ochre}" stroke="${C.ochre}" stroke-width="6" stroke-linejoin="round"/>`, { o: prog(t, c1 + 0.2, 0.3) * 0 });
    // なまえ
    out += tag(CX - 400, CY - 120, 300, 250, 'うごかない じしゃく', prog(t, cueF(0, 0.2), 0.3), { size: 42 });
    out += tag(CX + 400, CY - 120, 1620, 250, 'うごかない じしゃく', prog(t, cueF(0, 0.28), 0.3), { size: 42 });
    out += tag(CX - 60, CY + 120, 640, 790, 'でんじしゃく', prog(t, cueF(0, 0.6), 0.3), { size: 42, col: BT.carD });
    // ひっぱる・おす
    const fO = win(t, c1 + 0.2, c2 - 0.2, 0.3);
    out += lab(CX + 300, 150, 'ひっぱる', fO * prog(t, cueF(1, 0.35), 0.3), { size: 46, col: BT.S }) + lab(CX - 300, 150, 'おす', fO * prog(t, cueF(1, 0.55), 0.3), { size: 46, col: BT.N });
    out += g(arrow2(CX + 120, 210, CX + 236, 262, BT.S, 12), { o: fO * prog(t, cueF(1, 0.35), 0.3) }) + g(arrow2(CX - 236, 262, CX - 120, 210, BT.N, 12), { o: fO * prog(t, cueF(1, 0.55), 0.3) });
    // はんかいてんごとに いれかわる
    const hk = mod(th, 180), since = hk / 180 * HALF;  // よこむきを とおった あと
    if (t > c2) {
      out += tag(CX + 40, CY + 30, 1420, 790, 'はんかいてんごとに いれかわる', prog(t, cueF(2, 0.3), 0.3), { size: 40, col: C.accent });
      if (since < 0.7 && th > 180) { out += `<circle cx="${CX}" cy="${CY}" r="${f1(60 + since * 90)}" fill="none" stroke="${C.yellow}" stroke-width="10" opacity="${f1(1 - since / 0.7)}"/>` + kachi(CX + 330, CY - 250, since, 'いれかわる！', { size: 48, life: 0.7, col: C.accent }); }
    }
    out += chamL(t, 150, 846, { s: 0.7, start: cueE(2) - 0.5, n: 0 });
    out += talkBubble('K', 400, 690, 250, 756, 42);
    return out + topBadge();
  },
});

// 7. おなじ でんちで、うごきにも おとにも（ブザーの いたが まがる）
SCENES.push({
  id: 'loads',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 300, BY = 480;
    let out = paperBg();
    const tb = cueF(0, 0.4), bz = prog(t, tb, 0.4), both = prog(t, c2 + 0.3, 0.4);
    const mOn = t < tb ? 1 : both, MY = 310, ZY = 650, DX = 860;
    // せん（2ほん ひとくみ）
    const pair = (y, on, ph) => {
      const A = [[BX - 180, BY], [BX - 180, y - 40], [DX - 110, y - 40]], B = [[DX - 110, y + 40], [BX + 190, y + 40], [BX + 190, BY]];
      let o = wire(A, BT.wire, 8) + wire(B, BT.wire, 8);
      if (on > 0) { for (let i = 0; i < 5; i++) { const p = alongPts(A, ph + i / 5); o += electron(p[0], p[1], 10, on); } for (let i = 0; i < 4; i++) { const p = alongPts(B, ph + i / 4); o += electron(p[0], p[1], 10, on); } }
      return o;
    };
    out += g(pair(MY, mOn, t * 0.3), { o: 0.35 + 0.65 * mOn }) + g(pair(ZY, bz, t * 0.3), { o: bz });
    out += g(battery(), { x: BX, y: BY, s: 1.7 });
    const mt = flowTime(t, [[0, tb], [c2 + 0.3, 1e6]]);
    out += g(card(300, 240) + g(motorIcon(mt * 290, 80), { y: -10 }), { x: DX + 40, y: MY, o: 0.45 + 0.55 * mOn }) + g(ctext(DX + 40, MY + 160, 'モーター', { size: 40, w: 900, fill: '#5f6b76' }), { o: 0.45 + 0.55 * mOn });
    out += pop(card(300, 240) + g(buzzerIcon(78), { y: -10 }) + (bz > 0.5 ? sndArcs(t, 60, -10, 3) : ''), t, tb - 0.2, DX + 40, ZY) + g(ctext(DX + 40, ZY + 160, 'ブザー', { size: 40, w: 900, fill: '#5f6b76' }), { o: bz });
    if (bz > 0.5 && t < c1) out += kachi(DX + 330, ZY - 60, mod(t - tb, 1.2), 'ピーッ', { size: 60, life: 0.9, col: BT.snd });
    out += pop(badge('うごき', { fill: BT.carD, size: 50 }), t, c0 + 0.5, DX + 330, MY, { end: c1 - 0.2 }) ;
    out += pop(badge('おと', { fill: BT.snd, size: 50 }), t, cueF(0, 0.75), DX + 330, ZY + 40, { end: c1 - 0.2 });
    // ブザーの なか：いたが まがる
    const lO = win(t, c1 - 0.2, c2 - 0.2, 0.4);
    if (lO > 0) {
      const LX = 1500, LY = 470, k = Math.sin((t - c1) * 5) * prog(t, cueF(1, 0.2), 0.5);
      let q = `<rect x="${LX - 230}" y="${LY + 90}" width="460" height="60" fill="#3a3f45"/><rect x="${LX - 230}" y="${LY - 20}" width="60" height="120" fill="#3a3f45"/><rect x="${LX + 170}" y="${LY - 20}" width="60" height="120" fill="#3a3f45"/>`;
      q += `<path d="M ${LX - 175} ${LY} Q ${LX} ${f1(LY - k * 84)} ${LX + 175} ${LY}" fill="none" stroke="${BT.brass}" stroke-width="20" stroke-linecap="round"/><path d="M ${LX - 120} ${f1(LY - 12 - k * 20)} Q ${LX} ${f1(LY - 12 - k * 74)} ${LX + 120} ${f1(LY - 12 - k * 20)}" fill="none" stroke="#f4f1ea" stroke-width="12" stroke-linecap="round"/>`;
      for (let i = 0; i < 3; i++) { const u = mod(t * 1.3 + i / 3, 1); q += `<path d="M ${LX - 70 - u * 50} ${f1(LY - 70 - u * 90)} Q ${LX} ${f1(LY - 104 - u * 100)} ${LX + 70 + u * 50} ${f1(LY - 70 - u * 90)}" fill="none" stroke="${BT.snd}" stroke-width="8" stroke-linecap="round" opacity="${f1(1 - u)}"/>`; }
      out += `<line x1="${DX + 110}" y1="${ZY - 20}" x2="${LX - 180}" y2="${LY + 80}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity="${f1(lO)}"/>`;
      out += lensWin('ld1', LX, LY, 230, q, lO, '#fffdf5');
      out += lab(LX, 770, k >= 0 ? 'まがる' : 'はんたいに まがる', lO * prog(t, cueF(1, 0.25), 0.3), { size: 46, col: BT.carD });
      out += g(ctext(LX, 190, 'ブザーの なかの うすい いた', { size: 38, w: 900 }), { o: lO });
    }
    // まとめ
    if (both > 0) {
      out += lab(1220, 96, 'おなじ でんちでも、つなぐ もの しだい', both, { size: 48, col: C.accent });
      out += pop(badge('うごき', { fill: BT.carD, size: 60, pad: 44 }), t, cueF(2, 0.5), DX + 400, MY) + pop(badge('おと', { fill: BT.snd, size: 60, pad: 44 }), t, cueF(2, 0.68), DX + 400, ZY);
      out += g(sndArcs(t, DX + 100, ZY - 10, 3), { o: both });
      out += kidShow('B', t, 1640, 846, { s: 0.5, start: cueF(2, 0.5), n: 0, bubble: false, pose: 'cheer' });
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
      a += chipsRow([['あえんと にさんかマンガン', BT.zincD], ['でんしが ぐるっと わに', C.blueUi], ['スイッチで つなぐ・きる', C.accent]], t, 960, 660, { start: 2.4, step: 0.8, size: 36, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c = k => cue(k), c1 = c(1);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 54, pad: 44 }), t, c1 - 0.2, 390, 176);
      const items = [
        [okIcon(), 'おとなに ふたを あけて もらい、＋と −の えを さがす', C.ink, c(1)],
        [okIcon(), 'でんちの ＋ −が、えと おなじ むきか みくらべる', C.ink, c(2)],
        [okIcon(), 'うごく？ なる？ よそうして から スイッチ', C.ink, c(3)],
        [warnIcon(0.5), 'でんちの だしいれは、かならず おとなが する', C.red, c(4)],
        [warnIcon(0.5), 'でんちは ぜったいに くちに いれない', C.red, c(5)],
        [warnIcon(0.5), 'かぎや こうかと いっしょに しない', C.red, c(6)],
        [warnIcon(0.5), '＋ −の むきを まちがえない・ふるい でんちと まぜない', C.red, c(7)],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(60, 2, s, { size: fit(s, 1040, 42, 900), w: 900, anchor: 'start', fill: col }), t, st, 116, 278 + i * 82); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#fffdf5') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const W = k => win(t, c(k) - 0.1, k < 7 ? c(k + 1) - 0.1 : 1e9, 0.3);
      if (W(1) > 0) {
        const lid = eio(prog(t, c1 + 0.6, 0.8));
        let q = g(battBox(false), { x: 0, y: -20, s: 1.25 });
        q += `<rect x="-200" y="-106" width="400" height="18" rx="8" fill="#b9b09c" transform="rotate(${f1(-58 * lid)} -200 -100)" opacity="0.95"/>`;
        q += `<circle cx="-50" cy="-17" r="${f1(44 + Math.sin(t * 6) * 4)}" fill="none" stroke="${C.ochre}" stroke-width="7" opacity="${f1(prog(t, cueF(1, 0.6), 0.3))}"/><circle cx="88" cy="-17" r="${f1(44 + Math.sin(t * 6 + 1) * 4)}" fill="none" stroke="${C.ochre}" stroke-width="7" opacity="${f1(prog(t, cueF(1, 0.7), 0.3))}"/>`;
        p += g(clip('lk1', q) + cap('＋と −の え'), { o: W(1) });
      }
      if (W(2) > 0) {
        let q = g(battBox(true), { x: 0, y: -20, s: 1.25 });
        q += g(arrow2(-110, -190, -110, -120, C.ochre, 9) + arrow2(110, -190, 110, -120, C.ochre, 9) + ctext(-110, -224, '−', { size: 54, w: 900, fill: C.ochre }) + ctext(110, -224, '＋', { size: 48, w: 900, fill: C.ochre }), { o: prog(t, cueF(2, 0.4), 0.3) });
        q += g(okIcon(), { x: 200, y: 96, s: 1.6, o: prog(t, cueF(2, 0.7), 0.3) });
        p += g(clip('lk2', q) + cap('おなじ むき？'), { o: W(2) });
      }
      if (W(3) > 0) {
        let q = `<rect x="-270" y="70" width="540" height="90" fill="${BT.floor}"/>` + g(toyCar(0, { on: 0, batt: 1 }), { x: -10, y: 86, s: 0.62 });
        q += g(`<circle r="46" fill="${C.ochre}"/>` + ctext(0, 3, '？', { size: 58, w: 900, fill: '#fff' }), { x: 170, y: -190, s: 1 + Math.sin(t * 5) * 0.06 });
        p += g(clip('lk3', q, BT.wall) + cap('うごく？ なる？'), { o: W(3) });
      }
      if (W(4) > 0) {
        let q = g(battBox(true), { x: 0, y: 0, s: 1.2 }) + g(warnIcon(1.5), { x: 0, y: -170, o: prog(t, c(4) + 0.4, 0.25), s: lerp(1.4, 1, eo(prog(t, c(4) + 0.4, 0.3))) });
        p += g(clip('lk4', q) + cap('だしいれは おとな', C.red), { o: W(4) });
      }
      if (W(5) > 0) {
        let q = g(battery(), { x: -20, y: -40, s: 1.5, r: -18 }) + g(`<circle cx="0" cy="0" r="50" fill="#b8bfc6" stroke="#7f8a94" stroke-width="6"/><circle cx="0" cy="0" r="34" fill="none" stroke="#7f8a94" stroke-width="3"/>`, { x: -150, y: 90 });
        q += g(batsu(74), { x: 160, y: -170, o: prog(t, c(5) + 0.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c(5) + 0.4, 0.3))) });
        p += g(clip('lk5', q) + cap('くちに いれない', C.red), { o: W(5) });
      }
      if (W(6) > 0) {
        let q = g(battery(), { x: -60, y: -110, s: 1.25, r: 8 });
        q += `<g transform="translate(70 40) rotate(-20)"><circle cx="-70" cy="0" r="44" fill="none" stroke="#c9a23a" stroke-width="18"/><rect x="-30" y="-10" width="150" height="20" rx="6" fill="#c9a23a"/><rect x="70" y="8" width="16" height="30" fill="#c9a23a"/><rect x="100" y="8" width="16" height="22" fill="#c9a23a"/></g>`;
        q += `<circle cx="-150" cy="60" r="46" fill="#d9a441" stroke="#a87a25" stroke-width="6"/>` + ctext(-150, 63, '10', { size: 40, w: 900, fill: '#a87a25', ls: 0 });
        q += g(batsu(70), { x: 170, y: -180, o: prog(t, c(6) + 0.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c(6) + 0.4, 0.3))) });
        p += g(clip('lk6', q) + cap('いっしょに しない', C.red), { o: W(6) });
      }
      if (W(7) > 0) {
        const k2 = prog(t, cueF(7, 0.5), 0.3);
        let q = g(g(battery(), { x: -150, y: -150, s: 0.95 }) + g(battery(), { x: 60, y: -150, s: 0.95, r: 180 }) + ctext(-46, -84, 'むきが ぎゃく', { size: 34, w: 900, fill: C.red }), { o: 1 });
        q += g(g(battery(), { x: -150, y: 30, s: 0.95 }) + g(`<g opacity="0.55">${battery()}</g>`, { x: 60, y: 30, s: 0.95 }) + ctext(-150, 96, 'あたらしい', { size: 30, w: 900 }) + ctext(60, 96, 'ふるい', { size: 30, w: 900 }), { o: k2 });
        q += g(batsu(40), { x: 218, y: -150, o: prog(t, c(7) + 0.5, 0.25) }) + g(batsu(40), { x: 218, y: 30, o: prog(t, cueF(7, 0.65), 0.25) });
        p += g(clip('lk7', q) + cap('むき・まぜない', C.red), { o: W(7) });
      }
      b += pop(p, t, c1 + 0.3, 1580, 500, { s: 0.94 });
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
    const pg = '「でんちを いれると、おもちゃが うごくのは どうして？」へ';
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
