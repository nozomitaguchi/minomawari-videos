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
const TOPIC = 'はなの あな';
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
// ---------- この動画の道具 ----------
const NC = { skin: '#f6d6bd', skinD: '#e0ac8c', nose: '#efc3a4', hole: '#5b4636', hair: '#4b3226', cheek: '#f2a99a',
  fold: '#f9c3cc', foldD: '#ea5a72', foldL: '#d9607a', blood: '#c8283c', air: '#3fa7e6', airBg: '#e6f5fc', wall: '#f2c7ce',
  a: '#2f86d8', b: '#f08a24', ok: '#3aa856' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const zzz = (x, y, t, o = 1, col = '#9db4d6', s = 1) => o <= 0.01 ? '' : [0, 1, 2].map(i => { const u = (t * 0.4 + i / 3) % 1; return `<text x="${(x + u * 60 * s + Math.sin(u * 6 + i) * 8).toFixed(1)}" y="${(y - u * 90 * s).toFixed(1)}" font-size="${((30 + u * 34) * s).toFixed(1)}" font-weight="900" fill="${col}" opacity="${(o * Math.sin(Math.PI * u)).toFixed(2)}">Z</text>`; }).join('');
// かわりばんこ：0〜1 を行ったり来たり（なめらかに切りかわる）
const altK = (t, sp = 1.3) => 0.5 + 0.5 * Math.tanh(2.6 * Math.sin(t * sp));
// 鼻から出る息（下向き）。k = いきおい 0〜1
function puff(x, y, k, t) {
  if (k <= 0.02) return '';
  const n = 4 + Math.round(k * 7), L = 50 + 190 * k; let o = '';
  for (let i = 0; i < n; i++) {
    const u = (t * (0.7 + 0.6 * k) + i / n + rnd(i, 4) * 0.2) % 1, dir = (rnd(i, 9) - 0.5) * (0.5 + 0.9 * k);
    const yy = y + u * L, xx = x + dir * (14 + u * L * 0.9), h = 30 + 50 * k, w = 6 + 4 * k, op = (Math.sin(Math.PI * u) * Math.min(1, k * 4)).toFixed(2);
    const xy = `x1="${xx.toFixed(1)}" y1="${yy.toFixed(1)}" x2="${(xx + dir * h * 0.9).toFixed(1)}" y2="${(yy + h).toFixed(1)}" stroke-linecap="round" opacity="${op}"`;
    o += `<line ${xy} stroke="#62b9ec" stroke-width="${w + 7}"/><line ${xy} stroke="#f2faff" stroke-width="${w}"/>`;
  }
  return o;
}
// 風のしるし（k が大きいほど 長く 3本）
const windIcon = (k, col) => [-22, 0, 22].map((y, i) => { const w = 34 + 76 * k; return `<path d="M -50 ${y} q ${w / 4} -12 ${w / 2} 0 t ${w / 2} 0" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="${i === 1 || k > 0.5 ? 1 : 0}"/>`; }).join('');
// 指（先が 0,0。ang で向きを変える）
const fingerG = ang => `<g transform="rotate(${ang})"><rect x="-30" y="-6" width="60" height="340" rx="30" fill="${NC.skin}" stroke="${NC.skinD}" stroke-width="5"/><rect x="-17" y="4" width="34" height="40" rx="14" fill="#fdeee6" stroke="${NC.skinD}" stroke-width="3"/></g>`;
// 鼻だけ（正面。中心 0,0、幅100くらい）。lk, rk = 左右の穴の通りやすさ 0〜1。tags で下に色のしるし
const NOSE_D = 'M -15 -60 Q -20 -10 -48 12 Q -66 40 -38 52 Q -18 60 0 54 Q 18 60 38 52 Q 66 40 48 12 Q 20 -10 15 -60 Q 0 -72 -15 -60 Z';
function nosePair(lk, rk, { tags = false, fill = NC.nose } = {}) {
  let o = `<path d="${NOSE_D}" fill="${fill}" stroke="${NC.skinD}" stroke-width="4" stroke-linejoin="round"/>`;
  [[-25, lk, NC.a], [25, rk, NC.b]].forEach(([x, k, col]) => {
    o += `<ellipse cx="${x}" cy="34" rx="${5 + 8 * k}" ry="${3.5 + 5.5 * k}" fill="${NC.hole}"/>`;
    if (tags) o += `<circle cx="${x * 3.1}" cy="34" r="${7 + 4 * k}" fill="${col}" opacity="${0.3 + 0.7 * k}"/>`;
  });
  return o;
}
// 大きな顔（正面。中心 0,0、半径300）。pl, pr = 左右の穴から出る息、fl, fr = 左右を指でおさえるぐあい
function faceBig(t, { lk = 0.7, rk = 0.7, eyes = 'open', pl = 0, pr = 0, fl = 0, fr = 0 } = {}) {
  const blink = eyes === 'open' && [1.3, 4.1, 7.4, 10.2, 13.7, 17.5, 21.3, 26.0, 30.5].some(b => t > b && t < b + 0.13);
  let o = `<circle cx="0" cy="-24" r="322" fill="${NC.hair}"/><circle cx="-296" cy="24" r="46" fill="${NC.skin}"/><circle cx="296" cy="24" r="46" fill="${NC.skin}"/><circle r="300" fill="${NC.skin}"/>`;
  o += `<path d="M -294 -60 Q -270 -300 0 -306 Q 270 -300 294 -60 Q 160 -200 0 -180 Q -160 -200 -294 -60 Z" fill="${NC.hair}"/>`;
  [-1, 1].forEach(sd => {
    const x = sd * 118, y = -40;
    if (eyes === 'closed' || blink) o += `<path d="M ${x - 26} ${y} Q ${x} ${y + 16} ${x + 26} ${y}" fill="none" stroke="${NC.hole}" stroke-width="9" stroke-linecap="round"/>`;
    else o += `<ellipse cx="${x}" cy="${y}" rx="21" ry="28" fill="${NC.hole}"/><circle cx="${x + 7}" cy="${y - 11}" r="8" fill="#fff"/>`;
    o += `<ellipse cx="${sd * 196}" cy="96" rx="50" ry="32" fill="${NC.cheek}" opacity="0.6"/>`;
  });
  o += `<path d="M -44 200 Q 0 232 44 200" fill="none" stroke="${NC.hole}" stroke-width="9" stroke-linecap="round"/>`;
  o += `<g transform="translate(0 58) scale(1.3)">${nosePair(lk * (1 - fl * 0.9), rk * (1 - fr * 0.9), { fill: '#f1c9ab' })}</g>`;
  o += puff(-32, 122, pl, t) + puff(32, 122, pr, t);
  [[-1, fl], [1, fr]].forEach(([sd, k]) => {
    if (k > 0.01) o += g(fingerG(sd * -42), { x: sd * (74 + (1 - k) * 250), y: 110 + (1 - k) * 280, o: Math.min(1, k * 2.5) });
  });
  return o;
}
// 鼻の奥のようす（中心 0,0、620×480）。左右の通り道と、外がわのかべから ふくらむ ひだ。kl, kr = ひだの ふくらみ 0〜1
const foldRx = k => 60 + 165 * k;
function noseInside(id, kl, kr, t, { label = true, rot = 0 } = {}) {
  const W = 620, H = 480;
  let o = `<rect x="${-W / 2 - 22}" y="${-H / 2 - 22}" width="${W + 44}" height="${H + 44}" rx="56" fill="${NC.skin}" stroke="${NC.skinD}" stroke-width="8" filter="url(#shadow)"/>`;
  o += `<rect x="-20" y="${-H / 2}" width="40" height="${H}" fill="${NC.wall}"/>`;
  [[-1, kl], [1, kr]].forEach(([sd, k], n) => {
    const x0 = sd < 0 ? -295 : 20, rx = foldRx(k), ry = 150 + 50 * k, ex = sd * 295;
    o += `<clipPath id="${id}${n}"><rect x="${x0}" y="${-H / 2}" width="275" height="${H}" rx="26"/></clipPath><g clip-path="url(#${id}${n})"><rect x="${x0}" y="${-H / 2}" width="275" height="${H}" fill="${NC.airBg}"/>`;
    // 空気（下から上へ）
    const gap = 275 - rx, na = 2 + Math.round(9 * (1 - k)), gx = sd * (20 + gap / 2);
    for (let i = 0; i < na; i++) {
      const u = (t * (0.22 + 0.5 * (1 - k)) + i / na + rnd(i + n * 20, 2) * 0.3) % 1, x = gx + (rnd(i + n * 20, 6) - 0.5) * Math.max(gap - 44, 4), y = lerp(250, -250, u);
      o += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - 30).toFixed(1)}" stroke="${NC.air}" stroke-width="10" stroke-linecap="round" opacity="${Math.pow(Math.sin(Math.PI * u), 0.5).toFixed(2)}"/>`;
    }
    // ひだ（血がたまると 赤く ふくらむ）
    o += `<ellipse cx="${ex}" cy="0" rx="${rx}" ry="${ry}" fill="${mix(NC.fold, NC.foldD, clamp(k * 1.05))}" stroke="${NC.foldL}" stroke-width="7"/>`;
    for (let j = 0; j < 8; j++) {
      const a = clamp(k * 9 - j);
      if (a > 0) { const bx = ex - sd * rx * (0.16 + 0.56 * rnd(j, 12 + n)), by = (j % 2 ? 1 : -1) * (52 + 70 * rnd(j, 15 + n)); o += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${13 * a}" fill="${NC.blood}"/><circle cx="${(bx - 4).toFixed(1)}" cy="${(by - 4).toFixed(1)}" r="${4 * a}" fill="#fff" opacity="0.5"/>`; }
    }
    o += `</g><rect x="${x0}" y="${-H / 2}" width="275" height="${H}" rx="26" fill="none" stroke="${NC.skinD}" stroke-width="6"/>`;
    o += `<g transform="translate(${ex - sd * Math.max(rx * 0.5, 48)} 0) rotate(${-rot})">${text(0, 2, 'ひだ', { size: 38, w: 900, fill: '#fff', extra: `stroke="${NC.foldL}" stroke-width="8" stroke-linejoin="round" paint-order="stroke"` })}</g>`;
  });
  if (label) o += text(-58, 272, 'くうき', { size: 30, w: 900, fill: NC.a, anchor: 'end' }) + `<path d="M -40 284 V 262 M -50 271 L -40 259 L -30 271" fill="none" stroke="${NC.a}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  return o;
}
// 時計（中心 0,0、半径 r）。p が進むと針が回る
const clockG = (r, p) => `<circle r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="${r * 0.12}"/>` + [0, 1, 2, 3].map(i => `<line x1="0" y1="${-r * 0.82}" x2="0" y2="${-r * 0.7}" stroke="${C.muted}" stroke-width="${r * 0.07}" transform="rotate(${i * 90})"/>`).join('') +
  `<line x1="0" y1="0" x2="0" y2="${-r * 0.42}" stroke="${C.ink}" stroke-width="${r * 0.12}" stroke-linecap="round" transform="rotate(${p * 60})"/><line x1="0" y1="0" x2="0" y2="${-r * 0.66}" stroke="${C.redUi}" stroke-width="${r * 0.08}" stroke-linecap="round" transform="rotate(${p * 720})"/><circle r="${r * 0.09}" fill="${C.ink}"/>`;
const sunG = (r = 30) => Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${-r * 1.35}" x2="0" y2="${-r * 1.75}" stroke="${C.yellow}" stroke-width="${r * 0.22}" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('') + `<circle r="${r}" fill="${C.yellow}"/>`;
const moonG = (s = 1) => `<g transform="scale(${s})"><path d="M 12 -30 A 31 31 0 1 0 12 30 A 24 24 0 1 1 12 -30 Z" fill="#f2c94c"/></g>`;
// 鏡（中心 0,0）
const mirrorG = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="34" fill="#dcecf4" stroke="${C.ochre}" stroke-width="16" filter="url(#shadow)"/><path d="M ${-w / 2 + 44} ${-h / 2 + 96} L ${-w / 2 + 110} ${-h / 2 + 38} M ${-w / 2 + 44} ${-h / 2 + 150} L ${-w / 2 + 160} ${-h / 2 + 40}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`;
const fogG = k => k <= 0.02 ? '' : `<ellipse rx="${70 * k}" ry="${50 * k}" fill="#fff" opacity="0.92" filter="url(#soft)"/><ellipse rx="${58 * k}" ry="${40 * k}" fill="#fff" opacity="0.9"/>`;
// 通りやすいほう・つまるほうのラベル（k = その側の ひだの ふくらみ）
const passLabel = (k, x, y, size = 40) => g(badge('よく とおる', { fill: NC.a, size }), { x, y, o: clamp((0.5 - k) * 5) }) + g(badge('すこし つまる', { fill: C.ochre, size }), { x, y, o: clamp((k - 0.6) * 5) });

// 1. つかみ：片方ずつ息を出すと、通りやすさがちがう
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = paperBg();
    const X = 520, Y = 480, S = 0.95, L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2);
    const p1 = cue(1) + L1 * 0.12, sw = cue(2) + 0.1, off = cue(4) - 0.2;
    const fr = eo(prog(t, p1, 0.6)) * (1 - eo(prog(t, sw, 0.35))), fl = eo(prog(t, sw + 0.35, 0.45)) * (1 - eo(prog(t, off, 0.5)));
    const pl = 0.95 * win(t, cue(1) + L1 * 0.55, sw - 0.1, 0.3), pr = 0.28 * win(t, sw + 0.9, off, 0.3);
    const alt = prog(t, cue(5) - 0.2, 0.5), ak = altK(NOW.t, 1.5);
    out += pop(faceBig(NOW.t, { lk: lerp(0.9, lerp(0.2, 0.95, ak), alt), rk: lerp(0.35, lerp(0.95, 0.2, ak), alt), pl, pr, fl, fr }), t, 0.2, X, Y, { d: 0.5, s: S });
    // 2つの穴
    const rO = win(t, cue(0) + L0 * 0.4, cue(1) + 0.3, 0.3);
    if (rO > 0) {
      const pu = 1 + 0.08 * Math.sin(NOW.t * 6);
      [[-1, NC.a], [1, NC.b]].forEach(([sd, col]) => { out += g(`<circle r="${27 * pu}" fill="none" stroke="${col}" stroke-width="8"/>`, { x: X + sd * 33 * S, y: Y + 102 * S, o: rO }); });
      out += g(text(0, 0, 'はなの あなは ふたつ', { size: 68, w: 900 }), { x: 1330, y: 440, o: rO, s: lerp(0.9, 1, eo(prog(t, cue(0) + L0 * 0.4, 0.4))) });
    }
    // くらべる
    const cO = 1 - prog(t, cue(5) - 0.6, 0.4);
    if (cO > 0) {
      const row = (k, col, s) => card(700, 170) + g(windIcon(k, col), { x: -250 }) + text(-110, 2, s, { size: 58, w: 900, anchor: 'start' });
      let c = pop(row(1, NC.a, 'よく とおる'), t, cue(1) + L1 * 0.72, 1330, 300);
      c += pop(row(0.15, NC.b, 'とおりにくい'), t, cue(2) + L2 * 0.5, 1330, 510);
      c += pop(text(0, 0, 'かぜの せいとは かぎらない', { size: 52, w: 900, fill: C.redUi }), t, cue(4) + 0.4, 1290, 690);
      out += g(c, { o: cO });
    }
    out += kidShow('B', t, 1740, 1040, { s: 0.5, start: cue(3) - 0.5, n: 0, side: 'left', end: cue(5) - 0.4 });
    // かわりばんこ？
    if (alt > 0) {
      out += pop(nosePair(lerp(0.2, 0.95, ak), lerp(0.95, 0.2, ak), { tags: true }), t, cue(5) + 0.1, 1330, 360, { s: 3.2 });
      out += pop(text(0, 0, 'かわりばんこ？', { size: 92, w: 900 }), t, cue(5) + (cueE(5) - cue(5)) * 0.45, 1330, 690);
    }
    // 題名
    const t0 = cueE(5) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      const T = (y, inner, st2) => g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st2, 0.4), s: lerp(0.94, 1, eo(prog(t, st2, 0.6))) });
      out += T(400, `はなの あなって、`, t0 + 0.6);
      out += T(560, `<tspan fill="${NC.a}">かわり</tspan><tspan fill="${NC.b}">ばんこ</tspan>に つまって いるの？`, t0 + 1.1);
      out += pop(nosePair(lerp(0.2, 0.95, ak), lerp(0.95, 0.2, ak), { tags: true }), t, t0 + 1.8, 960, 770, { s: 1.9 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'はなの あなの とおりやすさは？', { size: 64, w: 900 }), t, 0.3, 820, 215);
    const opts = [['①', 'かわりばんこに かわる'], ['②', 'いつも おなじ'], ['③', 'みぎが いつも よく とおる']];
    const ak = altK(NOW.t, 2.2);
    const Z = [nosePair(lerp(0.15, 1, ak), lerp(1, 0.15, ak)), nosePair(0.75, 0.75), nosePair(0.15, 1)];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }) + g(Z[i], { x: 490, y: 4, s: 1.05 }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.8)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1710, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 鼻の奥のひだが、血をためてふくらむ
SCENES.push({
  id: 'swell',
  draw(t) {
    let out = paperBg() + topBadge();
    const DX = 930, DY = 460, FX = 290, FY = 450, FS = 0.5, L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2);
    const kr = lerp(0.25, 0.9, eio(prog(t, cue(1) + 0.6, L1 * 0.75))), kl = 0.25;
    const pf = prog(t, cue(3) + 0.2, 0.6);
    out += pop(faceBig(NOW.t, { lk: 0.9, rk: lerp(0.9, 0.25, (kr - 0.25) / 0.65), pl: 0.8 * pf, pr: 0.2 * pf }), t, 0.2, FX, FY, { d: 0.5, s: FS });
    // のぞく
    const zk = prog(t, cue(0) + 0.3, 0.5);
    if (zk > 0) {
      const nx = FX, ny = FY + 82 * FS;
      out += g(`<path d="M ${nx + 30} ${ny - 50} L ${DX - 332} ${DY - 250} L ${DX - 332} ${DY + 250} L ${nx + 30} ${ny + 50} Z" fill="${C.blueUi}" opacity="0.1"/><circle cx="${nx}" cy="${ny}" r="62" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: zk });
    }
    out += pop(noseInside('ns', kl, kr, NOW.t), t, cue(0) + 0.5, DX, DY, { d: 0.5 });
    out += pop(badge('はなの おく', { fill: C.blueUi, size: 44 }), t, cue(0) + 0.9, DX, 150);
    // ひだを 目立たせる
    const hO = win(t, cue(0) + (cueE(0) - cue(0)) * 0.5, cue(1) + 0.2, 0.3);
    if (hO > 0) [-1, 1].forEach(sd => { out += g(`<ellipse rx="${86 + 6 * Math.sin(NOW.t * 6)}" ry="210" fill="none" stroke="${C.yellow}" stroke-width="10"/>`, { x: DX + sd * 262, y: DY, o: hO }); });
    // 右の説明
    const arrowD = `<path d="M 0 -22 V 18 M -18 2 L 0 22 L 18 2" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += pop(badge('ちを ためて ふくらむ', { fill: NC.blood, size: 42 }), t, cue(1) + L1 * 0.4, 1590, 300);
    out += pop(arrowD, t, cue(2) + 0.1, 1590, 392);
    out += pop(badge('とおりみちが せまく なる', { fill: C.blueUi, size: 42 }), t, cue(2) + L2 * 0.3, 1590, 484);
    // せまい通り道のしるし
    const gO = win(t, cue(2) + L2 * 0.3, cue(3) - 0.2, 0.3);
    if (gO > 0) {
      const x1 = DX + 20, x2 = DX + 295 - foldRx(kr), pu = 0.65 + 0.35 * Math.sin(NOW.t * 7);
      out += g(`<rect x="${x1 + 3}" y="${DY - 232}" width="${x2 - x1 - 6}" height="464" rx="18" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="22 14" opacity="${pu}"/>`, { o: gO });
    }
    // 通りやすいほう・つまるほう
    out += pop(badge('よく とおる', { fill: NC.a, size: 36 }), t, cue(3) + 0.3, DX - 165, DY + 330);
    out += pop(badge('すこし つまる', { fill: C.ochre, size: 36 }), t, cue(3) + 0.9, DX + 165, DY + 330);
    out += kidShow('S', t, 1770, 1040, { s: 0.44, start: cue(4) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 4. 右と左で、かわりばんこ
SCENES.push({
  id: 'swap',
  draw(t) {
    let out = paperBg() + topBadge();
    const DX = 560, DY = 460, L3 = cueE(3) - cue(3);
    const E = [eio(prog(t, cue(2) + 0.5, 1.8)), eio(prog(t, cue(3) + 0.2, 1.4)), eio(prog(t, cue(3) + L3 * 0.5, 1.4))];
    const p = E[0] - E[1] + E[2], P = E[0] + E[1] + E[2];
    const kl = lerp(0.2, 0.9, p), kr = lerp(0.9, 0.2, p);
    out += pop(noseInside('nw', kl, kr, NOW.t), t, 0.2, DX, DY, { d: 0.5 });
    // 上：しぼむ／ふくらむ
    const up = (k, x) => g(badge('しぼむ', { fill: C.accent, size: 42 }), { x, y: 148, o: clamp((0.5 - k) * 5) }) + g(badge('ふくらむ', { fill: NC.blood, size: 42 }), { x, y: 148, o: clamp((k - 0.6) * 5) });
    out += g(up(kl, DX - 157) + up(kr, DX + 157), { o: prog(t, cue(0) + 0.5, 0.4) });
    out += g(passLabel(kl, DX - 165, DY + 330, 36) + passLabel(kr, DX + 165, DY + 330, 36), { o: prog(t, cue(1) + (cueE(1) - cue(1)) * 0.45, 0.4) });
    // 右：鼻の穴
    const NX = 1470, NY = 350;
    out += pop(nosePair(1 - kl, 1 - kr, { tags: true }), t, cue(0) + 0.3, NX, NY, { s: 2.9 });
    out += g(puff(NX - 72, NY + 136, (1 - kl) * 0.62, NOW.t) + puff(NX + 72, NY + 136, (1 - kr) * 0.62, NOW.t), { o: prog(t, cue(1), 0.4) });
    // 時間がたつと
    out += pop(clockG(64, P * 2), t, cue(2) + 0.1, 1090, 250);
    out += pop(text(0, 0, 'じかんが たつと…', { size: 36, w: 900, fill: C.muted }), t, cue(2) + 0.5, 1090, 352, { end: cue(3) });
    out += pop(text(0, 0, 'かわりばんこ', { size: 88, w: 900 }), t, cue(3) + L3 * 0.5, NX, 780);
    return out;
  },
});

// 5. ひとまわりは およそ2時間、ねむっているあいだは およそ4時間半
SCENES.push({
  id: 'graph',
  draw(t) {
    let out = paperBg() + topBadge();
    const L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1), L2 = cueE(2) - cue(2), L3 = cueE(3) - cue(3);
    // 33人
    const pO = 1 - prog(t, cue(2) - 0.7, 0.5);
    if (pO > 0) {
      let a = pop(badge('33にんを まる 1にち しらべた', { fill: C.ochre, size: 48, pad: 40 }), t, cue(0) + 0.3, 960, 180);
      for (let i = 0; i < 33; i++) {
        const x = 310 + (i % 11) * 130, y = 330 + Math.floor(i / 11) * 150, st = cue(0) + 0.7 + (i / 33) * L0 * 0.55;
        const al = prog(t, cue(1) + 0.3 + rnd(i, 3) * L1 * 0.35, 0.3), s = altK(NOW.t + rnd(i, 5) * 9, 1.7);
        const hc = ['#4b3226', '#3a2a22', '#6b4a2f'][i % 3];
        let f = `<circle r="38" fill="${NC.skin}" stroke="${NC.skinD}" stroke-width="3"/><path d="M -38 -2 A 38 38 0 0 1 38 -2 Q 0 -24 -38 -2 Z" fill="${hc}"/><circle cx="-13" cy="2" r="4.5" fill="${NC.hole}"/><circle cx="13" cy="2" r="4.5" fill="${NC.hole}"/><rect x="-13" y="12" width="26" height="12" rx="5" fill="#8d97a3"/><circle cx="0" cy="18" r="3" fill="#bff0c9"/>`;
        f += `<g opacity="${al}"><circle cx="-15" cy="60" r="${8 + 5 * s}" fill="${NC.a}" opacity="${0.25 + 0.75 * s}"/><circle cx="15" cy="60" r="${8 + 5 * (1 - s)}" fill="${NC.b}" opacity="${0.25 + 0.75 * (1 - s)}"/></g>`;
        a += pop(f, t, st, x, y, { d: 0.35 });
      }
      a += pop(text(0, 0, 'ぜんいんが かわりばんこ', { size: 66, w: 900 }), t, cue(1) + L1 * 0.5, 960, 780);
      out += g(a, { o: pO });
    }
    // グラフ
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      const GX0 = 240, XS = 990, GX1 = 1665, CY = 490, A = 105;
      const phi = x => x <= XS ? 2 * Math.PI * (x - GX0) / 300 : 5 * Math.PI + 2 * Math.PI * (x - XS) / 675;
      const head = lerp(lerp(GX0, XS, prog(t, cue(2) + 0.2, L2 - 0.6)), GX1, prog(t, cue(3) + 0.2, L3 - 0.8));
      let b = `<rect x="${GX0}" y="270" width="${XS - GX0}" height="390" fill="#fff3c9"/><rect x="${XS}" y="270" width="${GX1 - XS}" height="390" fill="#dfe5f6"/>`;
      b += g(sunG(22), { x: GX0 + 56, y: 310 }) + text(GX0 + 112, 312, 'おきて いる あいだ', { size: 36, w: 900, anchor: 'start', fill: C.ochre });
      b += g(moonG(0.95), { x: XS + 50, y: 310 }) + text(XS + 96, 312, 'ねむって いる あいだ', { size: 36, w: 900, anchor: 'start', fill: '#4a5d8f' });
      b += `<path d="M ${GX0} 262 V 660 H ${GX1 + 26}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><line x1="${GX0}" y1="${CY}" x2="${GX1}" y2="${CY}" stroke="${C.muted}" stroke-width="3" stroke-dasharray="8 10" opacity="0.5"/>`;
      b += text(GX0 - 18, CY - A, 'よく とおる', { size: 32, w: 900, anchor: 'end', fill: C.muted }) + text(GX0 - 18, CY + A, 'つまる', { size: 32, w: 900, anchor: 'end', fill: C.muted });
      const path = sg => { let d = ''; for (let x = GX0; x <= head; x += 6) d += (d ? ' L ' : 'M ') + x + ' ' + (CY - sg * A * Math.sin(phi(x))).toFixed(1); return d; };
      if (head > GX0 + 6) {
        b += `<path d="${path(1)}" fill="none" stroke="${NC.a}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="${path(-1)}" fill="none" stroke="${NC.b}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
        const sv = Math.sin(phi(head));
        b += `<circle cx="${head}" cy="${CY - A * sv}" r="13" fill="${NC.a}" stroke="#fff" stroke-width="5"/><circle cx="${head}" cy="${CY + A * sv}" r="13" fill="${NC.b}" stroke="#fff" stroke-width="5"/>`;
        b += g(nosePair(0.5 + 0.45 * sv, 0.5 - 0.45 * sv, { tags: true }), { x: clamp(head, GX0 + 40, GX1 - 40), y: 196, s: 0.95 });
      }
      const brk = (x1, x2, s, st, col) => g(`<path d="M ${x1} 676 V 694 H ${x2} V 676" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, st, 0.3) }) + pop(text(0, 0, s, { size: 50, w: 900, fill: col }), t, st + 0.2, (x1 + x2) / 2, 736);
      b += brk(GX0, GX0 + 300, 'やく 2じかん', cue(2) + L2 * 0.62, C.ochre);
      b += brk(XS, GX1, 'やく 4じかんはん', cue(3) + L3 * 0.62, '#4a5d8f');
      out += g(b, { o: bO });
    }
    out += kidShow('K', t, 1760, 1050, { s: 0.5, start: cue(4) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 6. 横向きにねると、下になった側がつまりやすい
SCENES.push({
  id: 'lying',
  draw(t) {
    let out = paperBg() + topBadge();
    const HX = 450, HY = 500, HS = 0.72, DX = 1440, DY = 470, DS = 0.78;
    const kl = lerp(0.45, 0.9, eio(prog(t, cue(2) + 0.3, 1.6))), kr = lerp(0.45, 0.15, eio(prog(t, cue(1) + 0.3, 1.4)));
    // ベッド
    let bed = `<rect x="80" y="742" width="1000" height="46" rx="18" fill="#c9a877"/><rect x="100" y="700" width="960" height="56" rx="24" fill="#f4ead8" stroke="${C.line}" stroke-width="5"/>`;
    bed += `<ellipse cx="420" cy="704" rx="300" ry="44" fill="#fff" stroke="#d9d2c0" stroke-width="5"/>`;
    bed += `<path d="M 630 716 V 600 Q 630 540 700 540 H 970 Q 1040 540 1040 610 V 716 Z" fill="#8fb7d9" stroke="#6f9cc2" stroke-width="6" stroke-linejoin="round"/><path d="M 670 600 H 1000 M 670 656 H 1000" stroke="#b9d4ea" stroke-width="8" stroke-linecap="round"/>`;
    out += pop(bed, t, 0.2, 0, 0, { d: 0.4 });
    out += g(faceBig(NOW.t, { eyes: 'closed', lk: 1 - kl, rk: 1 - kr, pl: (1 - kl) * 0.7, pr: (1 - kr) * 0.7 }), { x: HX, y: HY, s: HS, r: -90, o: prog(t, 0.3, 0.4) });
    out += zzz(HX - 150, HY - 220, NOW.t, prog(t, 0.8, 0.4), '#7f97bd', 1.2);
    out += pop(text(0, 0, 'よこむきに ねると…', { size: 56, w: 900 }), t, cue(0) + 0.3, 1440, 470, { end: cue(1) + 0.1 });
    // 鼻の奥（横になっているので、上の通り道と下の通り道）
    const zk = prog(t, cue(1) + 0.1, 0.5);
    if (zk > 0) {
      const nx = HX + 100 * HS, ny = HY;
      out += g(`<path d="M ${nx + 20} ${ny - 44} L ${DX - 205} ${DY - 255} L ${DX - 205} ${DY + 255} L ${nx + 20} ${ny + 44} Z" fill="${C.blueUi}" opacity="0.1"/><circle cx="${nx}" cy="${ny}" r="60" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: zk });
      out += g(noseInside('nl', kl, kr, NOW.t, { label: false, rot: -90 }), { x: DX, y: DY, s: DS * lerp(0.9, 1, eo(zk)), r: -90, o: zk });
      out += pop(badge('うえ：よく とおる', { fill: NC.a, size: 46 }), t, cue(1) + (cueE(1) - cue(1)) * 0.45, DX, 150);
      out += pop(badge('した：つまりやすい', { fill: C.ochre, size: 46 }), t, cue(2) + (cueE(2) - cue(2)) * 0.45, DX, 790);
    }
    return out;
  },
});

// 7. 何のためかは、まだ決まっていない
SCENES.push({
  id: 'why',
  draw(t) {
    let out = paperBg() + topBadge();
    const NX = 400, NY = 430, L1 = cueE(1) - cue(1), fz = prog(t, cue(3) - 0.2, 0.6);
    const ak = lerp(altK(NOW.t, 1.3), 0, fz), lk = lerp(0.15, 0.95, ak), rk = lerp(0.95, 0.15, ak);
    out += pop(nosePair(lk, rk, { tags: true }), t, 0.2, NX, NY, { s: 3.1 });
    out += puff(NX - 78, NY + 148, lk * 0.55, NOW.t) + puff(NX + 78, NY + 148, rk * 0.55, NOW.t);
    out += pop(g(text(0, 0, '？', { size: 180, w: 900, fill: C.ochre }), { r: 12 }), t, cue(0) + 0.4, NX + 250, 250, { end: cue(3) - 0.3 });
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4);
    if (aO > 0) {
      const drop = `<path d="M 0 -40 C 30 2 36 20 0 38 C -36 20 -30 2 0 -40 Z" fill="${NC.air}" stroke="#fff" stroke-width="5"/>`;
      const dust = [[-20, -14, 13], [16, -22, 9], [22, 14, 14], [-12, 20, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9a8f80"/>`).join('');
      const row = (icon, s) => card(940, 150) + g(icon, { x: -390 }) + text(-320, 2, s, { size: 46, w: 900, anchor: 'start' });
      let a = pop(text(0, 0, 'どうして かわりばんこ？', { size: 64, w: 900 }), t, cue(0) + 0.5, 1290, 200);
      a += pop(row(drop, 'くうきを しめらせて あたためる？'), t, cue(1) + L1 * 0.1, 1290, 370);
      a += pop(row(dust, 'よごれを とりのぞく？'), t, cue(1) + L1 * 0.5, 1290, 550);
      a += pop(badge('ほんとうの りゆうは まだ きまって いない', { fill: C.ochre, size: 44, pad: 38 }), t, cue(2) + 0.8, 1290, 730);
      out += g(a, { o: aO });
    }
    if (fz > 0) {
      out += zzz(NX - 270, NY + 70, NOW.t, fz, '#7f97bd', 1.5);
      let b = pop(text(0, 0, '「かたほうが やすんで いる」', { size: 62, w: 900 }), t, cue(3) + 0.3, 1290, 330);
      b += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 1.2, 1290, 500);
      b += pop(badge('まだ たしかめられて いない', { fill: C.ochre, size: 52, pad: 42 }), t, cue(3) + (cueE(3) - cue(3)) * 0.5, 1290, 690);
      out += b;
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const ak = altK(NOW.t, 2.0);
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'かわりばんこに かわる', { size: 60, w: 900, anchor: 'start' }) + g(nosePair(lerp(0.15, 1, ak), lerp(1, 0.15, ak)), { x: 500, y: 4, s: 1.3 }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ひだが ふくらむと つまる', NC.blood], ['ひとまわり やく 2じかん', NC.a], ['わけは まだ きまって いない', C.ochre]], t, 960, 660, { size: 38, gap: 30, start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const mini = g(mirrorG(150, 180), { s: 0.42 }), fogs = `<g transform="translate(-16 0)">${fogG(0.5)}</g><g transform="translate(30 6)">${fogG(0.26)}</g>`;
      const items = [
        [sunG(20), 'あさ、かたほうを そっと おさえる', C.ink],
        [mini, 'つめたい かがみに ふーっと いき', C.ink],
        [`<circle r="44" fill="#cfe3ee"/>` + fogs, 'くもりの おおきさを くらべる', C.ink],
        [clockG(38, 2), '2〜3じかん たったら もう いちど', C.ink],
        [warnIcon(0.9), 'かぜで はなづまりの ときは やらない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(90, 2, s, { size: 42, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 320 + i * 110);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1740, 262, { s: 0.42 });
      // ためしているところ
      const FX = 1290, FY = 580, FS = 0.42, MX = 1660, MY = 560, L2 = cueE(2) - cue(2), L3 = cueE(3) - cue(3), L4 = cueE(4) - cue(4);
      const sw = cue(3) + 0.2, off = cue(5) - 0.2;
      const fr = eo(prog(t, cue(1) + 0.5, 0.6)) * (1 - eo(prog(t, sw, 0.35))), fl = eo(prog(t, sw + 0.35, 0.45)) * (1 - eo(prog(t, off, 0.5)));
      const b1 = cue(2) + L2 * 0.55, b2 = cue(3) + L3 * 0.45, sx = eio(prog(t, cue(4) + L4 * 0.55, 1.2));
      const pl = 0.9 * win(t, b1 - 0.2, sw - 0.1, 0.3), pr = 0.3 * win(t, b2 - 0.2, cue(4) - 0.2, 0.3);
      b += pop(faceBig(NOW.t, { lk: lerp(0.9, 0.35, sx), rk: lerp(0.35, 0.9, sx), pl, pr, fl, fr }), t, cue(1) + 0.2, FX, FY, { s: FS });
      b += pop(mirrorG(330, 400), t, cue(2) - 0.3, MX, MY);
      b += g(windIcon(1, NC.air), { x: 1452, y: 640, o: Math.max(pl, pr) });
      const k1 = eo(prog(t, b1, 1.0)), k2 = eo(prog(t, b2, 1.0));
      b += g(fogG(k1 * lerp(1, 0.42, sx)), { x: MX - 72, y: MY + 10 }) + g(fogG(k2 * lerp(0.42, 1, sx)), { x: MX + 78, y: MY + 10 });
      b += g(`<circle cx="${MX - 72}" cy="${MY + 150}" r="13" fill="${NC.a}"/><circle cx="${MX + 78}" cy="${MY + 150}" r="13" fill="${NC.b}"/>`, { o: k1 });
      b += pop(clockG(54, sx * 14), t, cue(4) + 0.2, FX, 330);
      b += pop(`<path d="M -40 -12 H 40 m -16 -14 l 16 14 M 40 14 H -40 m 16 14 l -16 -14" fill="none" stroke="${C.ochre}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, t, cue(4) + L4 * 0.55, MX + 3, MY - 120, { end: cue(5) + 0.4 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「はなの あな」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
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
