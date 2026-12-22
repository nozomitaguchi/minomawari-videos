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
const TOPIC = 'びんの おと';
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
// みのまわり図鑑 動画「びんに みずを たすと、おとは どう かわる？」

// ---------- びんの道具 ----------
const BT = { glass: '#e3f4ee', line: '#3f7f73', water: '#6dbcf0', waterD: '#3d8fd0', air: '#ffe58a', wood: '#d3a06a', woodD: '#8f5e2e', table: '#ecd6b2', tableD: '#d6ba8c', wall: '#fbf1df', wt: '#f29a2e', wtD: '#b86a10', spring: '#7a5fd0', hi: '#e8412c', lo: '#2f7de1' };
const ptsD = pts => 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
const B_OUT = 'M -100 -14 Q -100 0 -86 0 L 86 0 Q 100 0 100 -14 L 100 -290 Q 100 -345 38 -372 L 38 -470 L -38 -470 L -38 -372 Q -100 -345 -100 -290 Z';
// びん（底のまん中が原点。高さ 486）。level 0..1：水の高さ（1 で 300）。
//   glassHi：ガラスを赤く。airHi：中の空気を黄色く。waterHi：水をこく。wob：ふるえ（よこにのびちぢみ）
function bottle(level, { glassHi = 0, airHi = 0, waterHi = 0, wob = 0 } = {}) {
  const h = level * 300;
  let o = `<path d="${B_OUT}" fill="${BT.glass}" opacity="0.9"/>`;
  if (airHi > 0) o += `<path d="${B_OUT}" fill="${BT.air}" opacity="${airHi}"/>`;
  if (h > 1) {
    o += `<path d="M -93 ${-h} L 93 ${-h} L 93 -18 Q 93 -7 82 -7 L -82 -7 Q -93 -7 -93 -18 Z" fill="${mix(BT.water, BT.waterD, waterHi)}"/>`;
    o += `<ellipse cx="0" cy="${-h}" rx="93" ry="7" fill="${mix('#a9dbfa', BT.water, waterHi)}"/>`;
  }
  o += `<path d="${B_OUT}" fill="none" stroke="${mix(BT.line, BT.hi, glassHi)}" stroke-width="${9 + 7 * glassHi}" stroke-linejoin="round"/>`;
  o += `<rect x="-47" y="-486" width="94" height="24" rx="11" fill="${BT.glass}" stroke="${mix(BT.line, BT.hi, glassHi)}" stroke-width="${8 + 5 * glassHi}"/>`;
  o += `<path d="M -74 -270 L -74 -60" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.75"/>`;
  return `<g transform="scale(${1 + wob} ${1 - wob * 0.4})">${o}</g>`;
}
// 矢印
const arrow = (x1, y1, x2, y2, col = C.ochre, sw = 12, h = 26) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = q => `${(x2 - Math.cos(a + q) * h).toFixed(1)} ${(y2 - Math.sin(a + q) * h).toFixed(1)}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/><path d="M ${p(0.6)} L ${x2} ${y2} L ${p(-0.6)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
// ふるえの波（幅 w に n 山。speed で流れる）
function wave(w, n, t, col, { amp = 24, speed = 6, sw = 9 } = {}) {
  const pts = [];
  for (let i = 0; i <= 140; i++) pts.push([-w / 2 + w * i / 140, Math.sin(i / 140 * n * 2 * Math.PI - t * speed) * amp]);
  return `<path d="${ptsD(pts)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const wavePanel = (n, t, col, speed) => card(340, 96) + wave(270, n, t, col, { speed });
// 音の輪
const rings = (t, t0, col, r0 = 40, n = 3) => {
  let o = '';
  for (let i = 0; i < n; i++) { const k = prog(t, t0 + i * 0.18, 0.9); if (k > 0 && k < 1) o += `<circle r="${r0 + k * 120}" fill="none" stroke="${col}" stroke-width="8" opacity="${(1 - k) * 0.8}"/>`; }
  return o;
};
// 木のスプーン（丸いところが原点。えは上へ）
const spoon = () => `<rect x="-10" y="-270" width="20" height="250" rx="10" fill="${BT.wood}" stroke="${BT.woodD}" stroke-width="6"/><ellipse cx="0" cy="0" rx="32" ry="44" fill="${BT.wood}" stroke="${BT.woodD}" stroke-width="6"/><ellipse cx="-6" cy="-8" rx="14" ry="22" fill="#e6bd8c" opacity="0.8"/>`;
// びんの口を横から吹く風（左から右へ）
function blowWind(t, o = 1) {
  let s = '';
  for (let j = 0; j < 5; j++) {
    const u = ((t * 0.9 + j / 5) % 1), x = -210 + u * 420, a = Math.sin(u * Math.PI);
    s += `<line x1="${x}" y1="${(j % 2) * 16 - 8}" x2="${x + 60}" y2="${(j % 2) * 16 - 8}" stroke="#8fb6d6" stroke-width="9" stroke-linecap="round" opacity="${a * o}"/>`;
  }
  return s;
}
// 空気のつぶ（びんの中、水面 -h から口まで）。f：ふるえの速さ
function airDots(level, t, f, o = 1, amp = 7) {
  const h = level * 300; let s = '';
  for (let i = 0; i < 16; i++) {
    const y = lerp(-h - 26, -455, rnd(i, 5)), hw = y < -372 ? 24 : y < -290 ? 50 : 78;
    const x = (rnd(i, 6) * 2 - 1) * hw;
    s += `<circle cx="${x}" cy="${y + Math.sin(t * f + i) * amp}" r="9" fill="#f0a81e" opacity="${0.85 * o}"/>`;
  }
  return s;
}
// 上から下へ順に出る、矢印つきのバッジ
function stack(items, t, t0, x, y0, { step = 0.9, dy = 140, end = 1e9, size = 44 } = {}) {
  let o = '';
  items.forEach(([s, col], i) => {
    const st = t0 + i * step;
    if (i) o += g(arrow(x, y0 + (i - 1) * dy + 46, x, y0 + i * dy - 52, C.muted, 9, 20), { o: Math.min(prog(t, st - 0.2, 0.3), 1 - prog(t, end - 0.3, 0.3)) });
    o += pop(badge(s, { fill: col, size }), t, st, x, y0 + i * dy, { end });
  });
  return o;
}
// ギター（胴のまん中あたりが原点）
function guitar(hi = 0) {
  const wood = '#d9a25c', woodD = '#8f5e2e';
  let o = `<rect x="-20" y="-520" width="40" height="320" fill="#6b4a2f"/><rect x="-32" y="-580" width="64" height="76" rx="12" fill="#4a3220"/>`;
  o += `<circle cx="0" cy="-150" r="98" fill="${wood}" stroke="${woodD}" stroke-width="8"/><circle cx="0" cy="0" r="128" fill="${wood}" stroke="${woodD}" stroke-width="8"/><ellipse cx="0" cy="-88" rx="78" ry="50" fill="${wood}"/>`;
  if (hi > 0) o += `<g opacity="${hi * 0.75}"><circle cx="0" cy="-150" r="90" fill="${BT.air}"/><circle cx="0" cy="0" r="120" fill="${BT.air}"/><ellipse cx="0" cy="-88" rx="78" ry="50" fill="${BT.air}"/></g>`;
  o += `<circle cx="0" cy="-96" r="38" fill="#3a2416"/><rect x="-46" y="52" width="92" height="18" rx="6" fill="#4a3220"/>`;
  [-15, -5, 5, 15].forEach(x => { o += `<line x1="${x}" y1="-560" x2="${x}" y2="60" stroke="#f4ead8" stroke-width="3"/>`; });
  if (hi > 0) o += `<circle cx="0" cy="-96" r="52" fill="none" stroke="${BT.hi}" stroke-width="10" opacity="${hi}"/>`;
  return o;
}
// やかん（底のまん中が原点。笛は右上の注ぎ口の先）
function kettle(t, { hi = 0, steam = 0 } = {}) {
  let o = `<path d="M -104 -222 Q 0 -372 104 -222" fill="none" stroke="#3a3f44" stroke-width="18" stroke-linecap="round"/>`;
  o += `<path d="M 128 -64 L 238 -178 L 268 -152 L 146 -14 Z" fill="#8fa9b9" stroke="#4f6a7a" stroke-width="8" stroke-linejoin="round"/>`;
  o += `<path d="M -150 0 L -132 -168 Q -122 -232 0 -236 Q 122 -232 132 -168 L 150 0 Z" fill="#a9c1cf" stroke="#4f6a7a" stroke-width="8" stroke-linejoin="round"/>`;
  o += `<path d="M -96 -150 L -104 -40" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.6"/><circle cx="0" cy="-250" r="18" fill="#3a3f44"/>`;
  if (steam > 0) for (let i = 0; i < 3; i++) {
    const u = (t * 0.6 + i / 3) % 1;
    o += `<path d="M ${272 + i * 14} ${-200 - u * 130} q 18 -18 0 -36 q -18 -18 0 -36" fill="none" stroke="#b9c7cf" stroke-width="9" stroke-linecap="round" opacity="${Math.sin(u * Math.PI) * steam}"/>`;
  }
  o += `<circle cx="258" cy="-170" r="28" fill="${hi > 0 ? mix('#d9534f', BT.air, hi * 0.6) : '#d9534f'}" stroke="#8e2f2b" stroke-width="7"/><circle cx="258" cy="-170" r="8" fill="#3a2416"/>`;
  if (hi > 0) o += `<circle cx="258" cy="-170" r="46" fill="none" stroke="${BT.hi}" stroke-width="10" opacity="${hi}"/>`;
  return o;
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const X2 = [420, 1500], BY2 = 680, S2 = 0.9, LV2 = [0.25, 0.75];

// 1. つかみ：同じびん2本、水が少しと たっぷり
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${BT.wall}"/><rect y="700" width="1920" height="380" fill="${BT.table}"/><rect y="700" width="1920" height="14" fill="${BT.tableD}"/>`;
    const XS = [560, 1160], BY = 730;
    const mid = cue(1) + (cueE(1) - cue(1)) * 0.5;
    const lv = [0.25 * eio(prog(t, cue(1) + 0.3, 1.6)), 0.75 * eio(prog(t, mid, 2.2))];
    XS.forEach((x, i) => { out += pop(bottle(lv[i]), t, cue(0) + 0.4 + i * 0.5, x, BY); });
    out += pop(badge('みずが すこし', { fill: C.blueUi, size: 46 }), t, cue(1) + 0.9, XS[0], 170, { end: cue(3) + 1.2 });
    out += pop(badge('みずが たっぷり', { fill: BT.waterD, size: 46 }), t, mid + 0.9, XS[1], 170, { end: cue(3) + 1.2 });
    // 問い
    const cO = win(t, cue(2) + 0.4, cueE(3) + 0.5, 0.4);
    if (cO > 0) out += g(card(900, 130) + text(0, 2, 'たかい おとは どっち？', { size: 68, w: 900 }), { x: 860, y: 800 - (1 - eo(prog(t, cue(2) + 0.4, 0.5))) * 40, o: cO });
    XS.forEach((x, i) => { out += pop(`<circle r="46" fill="${C.ochre}"/>` + text(0, 4, '？', { size: 60, w: 900, fill: '#fff' }), t, cue(2) + 1.2 + i * 0.5, x + 150, 330, { end: cueE(3) + 0.3 }); });
    out += kidShow('B', t, 1700, 860, { s: 0.6, start: cue(2) + 1.8, n: 0, side: 'left' });
    // 題名
    const t0 = cueE(3) + 0.5, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${BT.line}">びん</tspan>に <tspan fill="${BT.waterD}">みず</tspan>を たすと、</text>`, { x: 960, y: 370, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">おとは どう かわる？</text>`, { x: 960, y: 540, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(bottle(0.25), { s: 0.42 }), t, t0 + 1.8, 860, 830) + pop(g(bottle(0.75), { s: 0.42 }), t, t0 + 2.0, 1060, 830);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'たかい おとが でるのは？', { size: 84, w: 900 }), t, 0.3, 900, 210);
    const opts = [['①', 'みずが すくない びん'], ['②', 'みずが おおい びん'], ['③', 'ならしかたで、かわる']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      const ic = i === 0 ? g(bottle(0.25), { x: 520, y: 52, s: 0.21 }) : i === 1 ? g(bottle(0.75), { x: 520, y: 52, s: 0.21 }) : g(spoon(), { x: 490, y: 22, s: 0.3, r: 30 }) + g(blowWind(0.35), { x: 560, y: 0, s: 0.22 });
      out += pop((on ? `<rect x="-660" y="-76" width="1320" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1300, 132) +
        `<circle cx="-570" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-570, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-500, 2, s, { size: 54, w: 700, anchor: 'start' }) + ic, t, cue(i + 1) - 0.2, 820, 390 + i * 168);
    });
    out += kidShow('S', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1700, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. コツンとたたく：水が少ないほうが高い
function tapTimes() {
  return [[cue(0) + 2.0, 0], [cue(0) + 3.6, 1], [cue(1) + 0.5, 0], [cue(1) + 2.4, 1], [cue(2) + 0.6, 0], [cue(2) + 1.8, 1], [cue(3) + 0.6, 0], [cue(3) + 3.6, 0], [cue(4) + 0.6, 1], [cue(4) + 3.8, 1]];
}
SCENES.push({
  id: 'tap',
  draw(t) {
    let out = paperBg() + topBadge();
    const taps = tapTimes(), F = [58, 24];
    const gH = win(t, cue(2) + 0.2, cue(3) - 0.3, 0.3), wH = prog(t, cue(4) + 0.2, 0.4);
    X2.forEach((x, i) => {
      let w = 0, k = 0;
      taps.forEach(([tt, b]) => { if (b !== i) return; if (t >= tt) w += Math.exp(-(t - tt) * 1.5); k = Math.max(k, t < tt ? eo(prog(t, tt - 0.28, 0.28)) : 1 - eo(prog(t, tt, 0.4))); });
      w = Math.min(1, w);
      out += g(bottle(LV2[i], { glassHi: Math.max(gH, i === 0 ? 0 : 0), waterHi: i === 1 ? wH : 0, wob: 0.022 * w * Math.sin(t * F[i]) }), { x, y: BY2, s: S2 });
      // スプーン（外がわからたたく）
      const dir = i === 0 ? -1 : 1, hx = x + dir * (100 * S2 + 34);
      out += pop(g(spoon(), { x: dir * 70 * (1 - k), r: dir * 10 * (1 - k) }), t, cue(0) + 0.3 + i * 0.2, hx, BY2 - 190 * S2);
      // コツン
      taps.forEach(([tt, b]) => {
        if (b !== i) return;
        const o = win(t, tt, tt + 0.8, 0.15);
        if (o > 0) out += g(text(0, 0, 'コツン', { size: 52, w: 900, fill: i === 0 ? BT.hi : BT.lo }), { x: x + dir * 250, y: 650 - prog(t, tt, 0.8) * 20, o }) + g(rings(t, tt, i === 0 ? BT.hi : BT.lo, 30, 2), { x: hx - dir * 34, y: BY2 - 190 * S2 });
      });
    });
    out += pop(badge('みずが すこし', { fill: C.blueUi, size: 44 }), t, cue(0) + 0.5, X2[0], 150, { end: cue(1) + 0.9 });
    out += pop(badge('みずが たっぷり', { fill: BT.waterD, size: 44 }), t, cue(0) + 0.8, X2[1], 150, { end: cue(1) + 0.9 });
    out += pop(badge('♪ たかい おと', { fill: BT.hi, size: 46 }), t, cue(1) + 1.2, X2[0], 150);
    out += pop(badge('♪ ひくい おと', { fill: BT.lo, size: 46 }), t, cue(1) + 2.9, X2[1], 150);
    // まん中：ふるえているのはガラス
    const c2 = win(t, cue(2) + 0.3, cue(3) - 0.3, 0.35);
    if (c2 > 0) out += g(card(700, 300) + text(0, -62, 'ふるえているのは', { size: 54, w: 900 }) + text(0, 50, 'ガラス', { size: 110, w: 900, fill: BT.hi }), { x: 960, y: 450, o: c2, s: lerp(0.9, 1, eo(prog(t, cue(2) + 0.3, 0.5))) });
    // 波
    const wv = prog(t, cue(3) + 0.3, 0.4);
    if (wv > 0) out += g(wavePanel(9, t, BT.hi, 14), { x: X2[0], y: 775, o: wv }) + g(wavePanel(3.5, t, BT.lo, 6), { x: X2[1], y: 775, o: wv });
    const st3 = (cueE(3) - cue(3)) / 3.2, st4 = (cueE(4) - cue(4)) / 3.2;
    out += stack([['ガラスが ふるえやすい', C.accent], ['1びょうに たくさん ふるえる', C.blueUi], ['たかい おと', BT.hi]], t, cue(3) + 0.3, 960, 320, { step: st3, end: cue(4) - 0.3 });
    out += stack([['みずが おおい', BT.waterD], ['ガラスが ふるえにくい', C.accent], ['ひくい おと', BT.lo]], t, cue(4) + 0.3, 960, 320, { step: st4 });
    return out;
  },
});

// 4. 口を吹く：水が多いほうが高い
SCENES.push({
  id: 'blow',
  draw(t) {
    let out = paperBg() + topBadge();
    const b0 = [cue(0) + 2.0, cue(0) + 3.4], aH = prog(t, cue(3) + 0.2, 0.4), F = [16, 44];
    const TOP = BY2 - 486 * S2;
    X2.forEach((x, i) => {
      let inner = bottle(LV2[i], { airHi: aH * 0.8 });
      if (aH > 0) inner += airDots(LV2[i], t, F[i], aH);
      out += g(inner, { x, y: BY2, s: S2 });
      const wO = prog(t, b0[i], 0.3);
      if (wO > 0) out += g(blowWind(t, wO), { x, y: TOP - 16 }) + g(text(0, 0, 'フーッ', { size: 44, w: 900, fill: '#5f8fb5' }), { x: x - 262, y: TOP - 16, o: wO });
      [b0[i], i === 0 ? cue(1) + 2.6 : cue(1) + 0.4].forEach(tt => {
        const o = win(t, tt + 0.2, tt + 1.5, 0.2);
        if (o > 0) out += g(text(0, 0, 'ボー', { size: 56, w: 900, fill: i === 0 ? BT.lo : BT.hi }), { x: x + 200, y: TOP + 70 - prog(t, tt, 1.5) * 20, o }) + g(rings(t, tt + 0.2, i === 0 ? BT.lo : BT.hi, 30, 2), { x, y: TOP - 10 });
      });
    });
    out += pop(badge('♪ たかい おと', { fill: BT.hi, size: 46 }), t, cue(1) + 0.8, X2[1], 140);
    out += pop(badge('♪ ひくい おと', { fill: BT.lo, size: 46 }), t, cue(1) + 3.0, X2[0], 140);
    out += pop(badge('さっきと ぎゃく！', { fill: C.ochre, size: 54, pad: 44 }), t, cue(1) + (cueE(1) - cue(1)) * 0.6, 960, 330, { end: cue(3) - 0.3 });
    out += kidShow('S', t, 930, 845, { s: 0.5, start: cueE(1) - 0.5, n: 0, end: cue(3) - 0.1, side: 'right' });
    // まん中：ふるえているのは中の空気
    const c3 = win(t, cue(3) + 0.3, cue(4) - 0.3, 0.35);
    if (c3 > 0) out += g(card(700, 300) + text(0, -62, 'ふるえているのは', { size: 54, w: 900 }) + text(0, 50, 'なかの くうき', { size: 88, w: 900, fill: '#d98a00' }), { x: 960, y: 450, o: c3, s: lerp(0.9, 1, eo(prog(t, cue(3) + 0.3, 0.5))) });
    // 空気の高さのしるし
    const br = prog(t, cue(4) + 0.3, 0.4);
    if (br > 0) X2.forEach((x, i) => {
      const dir = i === 0 ? 1 : -1, bx = x + dir * (100 * S2 + 34), y1 = BY2 - 462 * S2, y2 = BY2 - LV2[i] * 300 * S2 - 6;
      out += g(`<path d="M ${bx - dir * 16} ${y1} L ${bx} ${y1} L ${bx} ${y2} L ${bx - dir * 16} ${y2}" fill="none" stroke="#d98a00" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: br });
      const str = i === 0 ? 'くうきが おおい' : 'くうきが すくない';
      out += pop(badge(str, { fill: '#d98a00', size: 38 }), t, cue(4) + 0.6 + i * 1.6, bx + dir * (26 + tw(str, 38, 700, 0.04) / 2 + 34), (y1 + y2) / 2, { end: cue(5) - 0.3 });
    });
    const wv = prog(t, cue(5) + 0.3, 0.4);
    if (wv > 0) out += g(wavePanel(3.5, t, BT.lo, 6), { x: X2[0], y: 775, o: wv }) + g(wavePanel(9, t, BT.hi, 14), { x: X2[1], y: 775, o: wv });
    out += stack([['くうきが すくない', '#d98a00'], ['はやく ふるえる', C.blueUi], ['たかい おと', BT.hi]], t, cue(5) + 0.3, 960, 320, { step: (cueE(5) - cue(5)) / 3.2 });
    return out;
  },
});

// 5. 空気のおもりと、空気のばね
SCENES.push({
  id: 'spring',
  draw(t) {
    let out = paperBg() + topBadge();
    const BX = 600, BY = 825, S = 1.35, T3 = cue(3) + 0.3, RISE = 2.6;
    const kR = eio(prog(t, T3, RISE)), lv = lerp(0.25, 0.68, kR), h = lv * 300;
    // ふるえ：水がふえるほど速い（速さを足しあわせて位相にする）
    let ph = 0; const T2 = cue(2) + 0.2;
    if (t > T2) { const n = 60, dt = (t - T2) / n; for (let i = 0; i < n; i++) ph += (5 + 8 * eio(prog(T2 + (i + 0.5) * dt, T3, RISE))) * dt; }
    const amp = 15 * prog(t, T2, 0.6) * lerp(1, 0.75, kR), wy = -421 + Math.sin(ph) * amp;
    const wK = prog(t, cue(1) + 0.3, 0.4), sK = prog(t, cue(1) + (cueE(1) - cue(1)) * 0.5, 0.4);
    let inner = bottle(lv, { airHi: 0.55 });
    if (wK < 1) inner += airDots(lv, t, 10, 1 - wK, 4);
    if (sK > 0) {
      const y1 = wy + 34, y2 = -h - 6, n = 12, pts = [[0, y1]];
      for (let i = 1; i < n; i++) pts.push([(i % 2 ? 1 : -1) * 34, lerp(y1, y2, i / n)]);
      pts.push([0, y2]);
      inner += `<path d="${ptsD(pts)}" fill="none" stroke="${BT.spring}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${sK}"/>`;
    }
    if (wK > 0) inner += `<rect x="-31" y="${wy - 34}" width="62" height="68" rx="12" fill="${BT.wt}" stroke="${BT.wtD}" stroke-width="6" opacity="${wK}"/>`;
    out += g(inner, { x: BX, y: BY, s: S });
    const TOP = BY - 486 * S;
    out += g(blowWind(t, prog(t, cue(0) + 0.6, 0.4)), { x: BX, y: TOP - 18 }) + g(text(0, 0, 'フーッ', { size: 44, w: 900, fill: '#5f8fb5' }), { x: BX - 270, y: TOP - 18, o: prog(t, cue(0) + 0.6, 0.4) });
    // 名前
    const lab = (str, col, ly, t0, x0) => {
      const o = win(t, t0, cue(3) - 0.3, 0.3);
      return o <= 0 ? '' : g(`<line x1="${x0}" y1="${ly}" x2="900" y2="${ly}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><circle cx="${x0}" cy="${ly}" r="10" fill="${col}"/>`, { o }) + pop(badge(str, { fill: col, size: 46 }), t, t0, 1180, ly, { end: cue(3) - 0.3 });
    };
    out += lab('くびの くうき ＝ おもり', BT.wtD, BY - 421 * S, cue(1) + 0.5, BX + 50);
    out += lab('したの くうき ＝ ばね', BT.spring, BY - 240 * S, cue(1) + (cueE(1) - cue(1)) * 0.5 + 0.2, BX + 60);
    out += pop(badge('いったり きたり ふるえる', { fill: C.accent, size: 46 }), t, cue(2) + 1.6, 1180, 700, { end: cue(3) - 0.3 });
    // 水を足す
    const uA = win(t, T3, T3 + RISE + 0.4, 0.3);
    if (uA > 0) out += g(arrow(BX - 190, BY - 40, BX - 190, BY - 200, BT.waterD, 12), { o: uA });
    out += stack([['みずを たす', BT.waterD], ['ばねの くうきが へる', BT.spring]], t, cue(3) + 0.4, 1150, 330, { step: 1.5, end: cue(4) - 0.3 });
    out += stack([['かたい ばね', BT.spring], ['つよく おしかえす', C.accent], ['はやく ふるえる', BT.hi]], t, cue(4) + 0.5, 1030, 300, { step: (cueE(4) - cue(4)) / 3.3, end: 1e9 });
    out += kidShow('B', t, 1710, 850, { s: 0.5, start: cueE(4) - 0.6, n: 0, side: 'left' });
    return out;
  },
});

// 6. 同じ「空気のばね」は、ほかにも
SCENES.push({
  id: 'others',
  draw(t) {
    let out = paperBg() + topBadge();
    const hi = prog(t, cue(3) + 0.4, 0.5);
    out += pop(badge('「くうきの ばね」は ほかにも', { fill: C.accent, size: 50, pad: 44 }), t, cue(0) + 0.3, 960, 175, { end: cue(3) - 0.2 });
    out += pop(g(guitar(hi), { s: 0.72 }), t, cue(1) + 0.2, 380, 630);
    out += pop(badge('ギター', { fill: '#8f5e2e', size: 44 }), t, cue(1) + 0.7, 380, 790);
    out += pop(kettle(t, { hi, steam: prog(t, cue(2) + 0.6, 0.5) }), t, cue(2) + 0.2, 1450, 700);
    out += pop(badge('やかんの ふえ', { fill: '#4f6a7a', size: 44 }), t, cue(2) + 0.7, 1450, 790);
    const pO = win(t, cue(2) + 1.2, cue(3) - 0.2, 0.2);
    if (pO > 0) out += g(text(0, 0, 'ピー', { size: 60, w: 900, fill: BT.hi }), { x: 1590, y: 380, o: pO });
    // まん中に空きびん
    const bK = prog(t, cue(0) + 0.7, 0.5);
    if (bK > 0) {
      let b = bottle(0, { airHi: 0.3 + 0.5 * hi });
      if (hi > 0) b += `<ellipse cx="0" cy="-425" rx="66" ry="76" fill="none" stroke="${BT.hi}" stroke-width="11" opacity="${hi}"/>`;
      out += g(b, { x: 930, y: 700, s: 0.9 * Math.max(back(bK), 0.001), o: bK });
      out += pop(badge('あきびん', { fill: BT.line, size: 44 }), t, cue(0) + 1.1, 930, 790);
    }
    if (hi > 0) {
      const lg = (x, col, str, ring) => g((ring ? `<circle cx="-150" cy="0" r="26" fill="none" stroke="${col}" stroke-width="10"/>` : `<circle cx="-170" cy="0" r="30" fill="${col}" stroke="#d98a00" stroke-width="5"/>`) + text(ring ? -105 : -122, 2, str, { size: 52, w: 900, anchor: 'start' }), { x, y: 160, o: hi });
      out += g(card(1000, 110), { x: 960, y: 160, o: hi }) + lg(700, BT.hi, 'せまい くち', true) + lg(1200, BT.air, 'くうきの へや', false);
    }
    return out;
  },
});

// 7. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1100, 170) + `<circle cx="-460" cy="0" r="50" fill="${C.redUi}"/>` + text(-460, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-370, 2, 'ならしかたで、かわる', { size: 64, w: 900, anchor: 'start' }), t, 0.4, 960, 400);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 500, y: 400, o: ring, s: Math.max(back(ring), 0.001) });
      const row = (y, ic, s1, lvl, t0) => pop(card(1240, 130) + ic + text(-470, 2, s1, { size: 46, w: 900, anchor: 'start' }) + g(bottle(lvl), { x: 550, y: 50, s: 0.2 }), t, t0, 960, y);
      const d = cueE(0) - cue(0);
      a += row(590, g(spoon(), { x: -545, y: 20, s: 0.3, r: 30 }), 'たたく → みずが すくない ほうが たかい', 0.25, cue(0) + d * 0.3);
      a += row(740, g(blowWind(0.35), { x: -540, y: 0, s: 0.24 }), 'ふく → みずが おおい ほうが たかい', 0.75, cue(0) + d * 0.62);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const warn = `<path d="M 0 -46 L 52 40 L -52 40 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 12, '!', { size: 52, w: 900 });
      const items = [
        [g(bottle(0.25), { x: -32, y: 44, s: 0.18 }) + g(bottle(0.75), { x: 32, y: 44, s: 0.18 }), 'おなじ びんを 2ほん。みずを すこしと たっぷり', C.ink],
        [`<circle r="40" fill="${C.ochre}"/>` + text(0, 4, '？', { size: 52, w: 900, fill: '#fff' }), 'どっちが たかいか、よそうしてから ならす', C.ink],
        [g(spoon(), { x: -14, y: 22, s: 0.3, r: 30 }), 'たたくときは、きの スプーンで かるく', C.ink],
        [warn, 'ガラスは われると あぶない。おうちの ひとと いっしょに', C.red],
        [g(bottle(0), { x: -30, y: 46, s: 0.2 }) + g(bottle(0), { x: 34, y: 46, s: 0.13 }), 'おおきい びんほど ひくい？ ふいて くらべる', C.ink],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 310 + i * 118);
      });
      b += kidShow('K', t, 1730, 850, { s: 0.74, start: cue(1) + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'くわしくは サイトの「びんに みずを たすと おとは どう かわる？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 800, o: prog(t, 2.0, 0.5) });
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
