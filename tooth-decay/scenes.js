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
const TOPIC = 'むしば';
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
// みのまわり図鑑 動画「むし歯は、どうしてできるの？」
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
// 色の約束：は＝しろ、はの そとがわ＝うすい みずいろ、さいきん＝オレンジ、さとう＝しろい かく、さん＝むらさき、つば＝みずいろ、むしばの あな＝こげちゃ、はぐき＝ピンク
const CT = { tooth: '#ffffff', toothL: '#a9b6bb', enamel: '#cfe8f1', enamelD: '#7fb4c8', bug: '#f0a05a', bugD: '#c9742c', acid: '#8f6fd0', acidD: '#6a4bb0', spit: '#6fc0ea', spitD: '#2f8fc4', hole: '#6b4a30', gum: '#f0a9b4', gumD: '#d98895', sugar: '#ffffff', plaque: '#f3e3a0', bg: '#e9f4f1', fill: '#c9d2d6' };
const softBg = (c = CT.bg) => `<rect width="1920" height="1080" fill="${c}"/>`;
// おくば（よこから）。原点は はの まんなか、はばは ±44、うえは -56、ねっこの さきは 80。
const MOLAR_D = 'M -44 -30 Q -46 -58 -24 -54 Q -10 -50 0 -42 Q 10 -50 24 -54 Q 46 -58 44 -30 Q 44 0 36 18 L 30 70 Q 22 84 14 68 L 8 30 Q 0 22 -8 30 L -14 68 Q -22 84 -30 70 L -36 18 Q -44 0 -44 -30 Z';
// hole: あなの ふかさ 0〜1、filled: うめた あと（1 で ぜんぶ うまる）、face: 'smile' | 'sad' | null
function molar(id, { hole = 0, filled = 0, face = null, plaque = 0 } = {}) {
  let o = `<clipPath id="${id}"><path d="${MOLAR_D}"/></clipPath><path d="${MOLAR_D}" fill="${CT.tooth}"/>`;
  o += `<g clip-path="url(#${id})"><path d="${MOLAR_D}" fill="none" stroke="${CT.enamel}" stroke-width="12"/>`;
  if (hole > 0) o += `<ellipse cx="0" cy="-50" rx="${f1(5 + 15 * hole)}" ry="${f1(6 + 34 * hole)}" fill="${CT.hole}"/>`;
  if (filled > 0) o += `<ellipse cx="0" cy="-50" rx="${f1((5 + 15 * hole) * 1.02)}" ry="${f1((6 + 34 * hole) * 1.02)}" fill="${CT.fill}" opacity="${f2(filled)}"/>`;
  o += `</g><path d="${MOLAR_D}" fill="none" stroke="${CT.toothL}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (plaque > 0) o += `<path d="M -45 -22 Q -52 -6 -42 8" fill="none" stroke="${CT.plaque}" stroke-width="11" stroke-linecap="round" opacity="${f2(plaque)}"/>`;
  if (face) {
    o += `<circle cx="-14" cy="-10" r="4" fill="${C.ink}"/><circle cx="14" cy="-10" r="4" fill="${C.ink}"/>`;
    o += face === 'sad' ? `<path d="M -9 8 Q 0 0 9 8" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/><path d="M -21 -15 L -9 -20 M 21 -15 L 9 -20" stroke="${C.ink}" stroke-width="2.5" stroke-linecap="round"/>`
      : `<path d="M -9 2 Q 0 11 9 2" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return o;
}
// はぐき（はの ねっこを かくす）。w: はば（scale 1 の とき）
const gum = (w, h = 72) => `<rect x="${-w / 2}" y="16" width="${w}" height="${h}" rx="16" fill="${CT.gum}"/><path d="M ${-w / 2 + 14} 24 H ${w / 2 - 14}" stroke="#f7c6ce" stroke-width="5" stroke-linecap="round"/>`;
// まえば（まえから）
const frontTooth = () => `<path d="M -26 -50 Q 0 -58 26 -50 Q 30 0 20 40 Q 0 52 -20 40 Q -30 0 -26 -50 Z" fill="${CT.tooth}" stroke="${CT.toothL}" stroke-width="2.5"/>`;
// おくばを うえから みた ところ。dirt: みぞの よごれ 0〜1
const TOP_GROOVE = 'M -24 -2 Q 0 6 24 -2 M 0 -26 Q -4 0 0 26 M -20 -20 L -6 -4 M 20 18 L 6 4';
const topMolar = (dirt = 0) => `<rect x="-40" y="-36" width="80" height="72" rx="26" fill="${CT.tooth}" stroke="${CT.toothL}" stroke-width="2"/><rect x="-33" y="-29" width="66" height="58" rx="20" fill="none" stroke="${CT.enamel}" stroke-width="4"/>` +
  `<path d="${TOP_GROOVE}" fill="none" stroke="#8c979b" stroke-width="3.2" stroke-linecap="round"/>` + (dirt > 0 ? `<path d="${TOP_GROOVE}" fill="none" stroke="${CT.hole}" stroke-width="4.2" stroke-linecap="round" opacity="${f2(dirt)}"/>` : '');
// さいきん（原点は まんなか、はば ±44）。open: くちの あきぐあい 0〜1
function bug(t, { open = 0, seed = 0, mad = 0 } = {}) {
  const w = Math.sin(t * 7 + seed * 2.1) * 4;
  let o = `<path d="M -30 -24 Q -40 ${-44 + w} -48 ${-50 + w} M 0 -32 Q ${w} -52 4 ${-60 - w} M 30 -24 Q 42 ${-42 - w} 50 ${-46 + w}" fill="none" stroke="${CT.bugD}" stroke-width="5" stroke-linecap="round"/>`;
  o += `<ellipse rx="44" ry="33" fill="${CT.bug}" stroke="${CT.bugD}" stroke-width="4"/><ellipse cx="-12" cy="-14" rx="18" ry="8" fill="#fff" opacity="0.28"/>`;
  o += `<circle cx="-15" cy="-6" r="6.5" fill="${C.ink}"/><circle cx="15" cy="-6" r="6.5" fill="${C.ink}"/><circle cx="-13" cy="-8" r="2.2" fill="#fff"/><circle cx="17" cy="-8" r="2.2" fill="#fff"/>`;
  if (mad) o += `<path d="M -25 -18 L -8 -13 M 25 -18 L 8 -13" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  o += open > 0.05 ? `<ellipse cx="0" cy="13" rx="${f1(8 + 5 * open)}" ry="${f1(2 + 9 * open)}" fill="#7a3418"/>` : `<path d="M -9 11 Q 0 19 9 11" fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  return o;
}
const sugar = (r = 22) => `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${f1(r * 0.2)}" transform="rotate(18)" fill="${CT.sugar}" stroke="#9aa5a9" stroke-width="3.5"/><path d="M ${f1(-r * 0.5)} ${f1(-r * 0.2)} L ${f1(r * 0.3)} ${f1(-r * 0.5)}" stroke="#d5dde0" stroke-width="3" stroke-linecap="round"/>`;
const acidDrop = (r = 20, o = 1) => `<circle r="${r}" fill="${CT.acid}" stroke="${CT.acidD}" stroke-width="3" opacity="${f2(o)}"/><circle cx="${f1(-r * 0.3)}" cy="${f1(-r * 0.3)}" r="${f1(r * 0.28)}" fill="#fff" opacity="${f2(0.5 * o)}"/>`;
const spitDrop = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -30 Q 22 -2 18 12 A 18 18 0 0 1 -18 12 Q -22 -2 0 -30 Z" fill="${CT.spit}" stroke="${CT.spitD}" stroke-width="3"/><ellipse cx="-7" cy="6" rx="4" ry="7" fill="#fff" opacity="0.6"/></g>`;
// はブラシ（よこむき。けさきは した。原点は ヘッドの まんなか）
const brush = (col = '#4a9bd8') => `<rect x="-90" y="-22" width="330" height="26" rx="13" fill="${col}"/>` + [-70, -46, -22, 2, 26, 50, 74].map(x => `<rect x="${x - 9}" y="2" width="18" height="44" rx="6" fill="#fff" stroke="#9fb4c0" stroke-width="2.5"/>`).join('');
const mirrorIcon = () => `<rect x="-8" y="30" width="16" height="50" rx="8" fill="${C.ochre}"/><circle r="44" fill="#dff1f7" stroke="${C.blueUi}" stroke-width="9"/><path d="M -22 -16 A 30 30 0 0 1 0 -30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
const OPTS = [['①', 'はを かじる ちいさな むし'], ['②', 'はの よごれの なかに いる さいきん'], ['③', 'あまい おかし そのもの']];

// 1. つかみ：おくばに ちゃいろい あなが ぽっかり
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), GX = 1220, GY = 520, S = 3;
    let out = softBg() + topBadge();
    const hk = eo(prog(t, c0 + 0.9, 1.6)) * 0.8;
    out += g(gum(400, 72), { x: GX, y: GY, s: S });
    [-320, 0, 320].forEach((dx, i) => { out += g(molar('hk' + i, { hole: i === 1 ? hk : 0, face: i === 1 ? (hk > 0.3 ? 'sad' : 'smile') : null }), { x: GX + dx, y: GY, s: S }); });
    out += g(gum(400, 72), { x: GX, y: GY, s: S });
    out += tag(GX, GY - 150, GX + 10, 200, 'ちゃいろい あな', win(t, c0 + 1.8, c1 + 0.1, 0.3), { size: 46, col: CT.hole });
    out += lab(GX, 200, 'むしば', prog(t, c1 + 0.3, 0.3), { size: 64, col: CT.hole });
    out += kidShow('B', t, 400, 838, { s: 0.5, start: 0.3, n: 0, look: [8, -5], eyes: hk > 0.3 ? 'wide' : 'open' });
    out += kidShow('S', t, 190, 838, { s: 0.5, start: 0.1, n: 1, bubble: false, look: [8, -5], eyes: hk > 0.3 ? 'wide' : 'open' });
    out += pop(bigQ(150), t, c3 + 0.8, 1700, 220);
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(softBg('#dff0ea'), { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${CT.hole}">むしば</tspan>は、どうして</text>`, { x: 960, y: 340, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">できるの？</text>`, { x: 960, y: 500, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(molar('tt', { hole: 0.8, face: 'sad' }), t, tt0 + 1.6, 880, 720, { s: 2.2 });
      out += pop(bug(t, { seed: 1 }), t, tt0 + 1.9, 1100, 700, { s: 1.1 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'はに あなを あけるのは だれ？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // まるの なかの むしば
    const kx = 1680, ky = 370;
    out += pop(`<circle r="150" fill="${CT.bg}" stroke="#bcd9d1" stroke-width="6"/>` + g(molar('gq', { hole: 0.8, face: 'sad' }), { y: -6, s: 1.9 }), t, cue(0) + 0.6, kx, ky);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 220, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    out += burst(1480, 802, 'よごれを のぞくと…', t, cue(4) + 0.3, { col: C.blueUi, size: 28 });
    out += kidShow('S', t, 1800, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. はの よごれ「しこう」＝ さいきんの かたまり
SCENES.push({
  id: 'plaque',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), TX = 470, TY = 470, S = 4, LX = 1290, LY = 420, LR = 235;
    let out = softBg() + topBadge();
    const pk = prog(t, c0 + 0.6, 0.8);
    out += pop(g(molar('pq', { plaque: pk, face: 'smile' }), { s: S }) + g(gum(190, 70), { s: S }), t, 0.2, TX, TY, { d: 0.5 });
    const PX = TX - 48 * S, PY = TY - 8 * S;
    out += tag(PX - 6, PY, 250, 230, 'しろい よごれ', win(t, c0 + 1.2, c1 + 0.1, 0.3), { size: 44, col: C.ochre });
    out += tag(PX - 6, PY, 250, 230, 'しこう', prog(t, c1 + 0.3, 0.3), { size: 60, col: C.ochre });
    // はみがきで とりたい よごれ
    const bo = win(t, cueF(1, 0.4), c2 + 0.1, 0.3);
    if (bo > 0) out += g(g(brush(), { x: 0, y: 0, s: 0.6, r: -14 }) + lab(60, 86, 'はみがきで とりたい', 1, { size: 36, col: C.blueUi }), { x: 1160, y: 330, o: bo });
    // ルーペで おおきく
    const lo = prog(t, c2 + 0.2, 0.4);
    if (lo > 0) {
      let z = `<path d="M ${PX} ${PY - 26} L ${LX - LR + 30} ${LY - 130} M ${PX} ${PY + 26} L ${LX - LR + 40} ${LY + 140}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
      z += `<rect x="${LX + LR * 0.62}" y="${LY + LR * 0.62}" width="44" height="170" rx="22" fill="${C.ochre}" transform="rotate(-45 ${LX + LR * 0.7} ${LY + LR * 0.7})"/>`;
      z += `<circle cx="${LX}" cy="${LY}" r="${LR}" fill="#fff8df" stroke="${C.blueUi}" stroke-width="18"/>`;
      const B = [[-110, -90], [0, -130], [110, -80], [-150, 10], [-45, -20], [70, 10], [160, 30], [-100, 100], [10, 90], [110, 120], [-10, 170], [-60, -190 + 60], [60, -60], [-170, -70]];
      B.forEach(([bx, by], i) => {
        const st = c2 + 0.8 + i * 0.28, k = back(prog(t, st, 0.4));
        if (k > 0) z += g(bug(t, { seed: i }), { x: LX + bx + Math.sin(t * 2 + i) * 5, y: LY + by + Math.cos(t * 2.3 + i * 1.7) * 5, s: 0.82 * k, r: Math.sin(i * 3.3) * 18 });
      });
      out += g(z, { o: lo });
      out += lab(LX, LY - LR - 52, 'おおきく すると…', win(t, c2 + 0.4, c3 + 0.1, 0.3), { size: 40, col: C.blueUi });
    }
    out += pop(badge('しこう ＝ さいきんの かたまり', { fill: CT.bugD, size: 48 }), t, c3 + 0.5, 640, 778);
    out += kidShow('K', t, 1740, 990, { s: 0.75, start: cue(4) - 0.2, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 4・5 で つかう：はの そとがわを おおきく した かべ（ひだりが くちの なか）
const WALL = { x: 1230, y: 250, n: 6, m: 7, d: 72 };
const DENT = [[0, 3], [0, 4], [1, 3], [0, 2], [1, 4], [0, 5], [2, 3]];
const dentPos = i => [WALL.x + DENT[i][0] * WALL.d + WALL.d / 2, WALL.y + DENT[i][1] * WALL.d + WALL.d / 2];
// gone(i): DENT の i ばんめが どれだけ とけたか 0〜1
function wall(gone) {
  const { x, y, n, m, d } = WALL;
  let o = `<rect x="${x - 10}" y="${y - 10}" width="${n * d + 90}" height="${m * d + 20}" rx="18" fill="#f6efe2"/>`;
  for (let c = 0; c < n; c++) for (let r = 0; r < m; r++) {
    const i = DENT.findIndex(([a, b]) => a === c && b === r), k = i < 0 ? 0 : clamp(gone(i));
    if (k >= 1) continue;
    const s = (d - 8) * (1 - k * 0.7);
    o += `<rect x="${f1(x + c * d + d / 2 - s / 2 - k * 46)}" y="${f1(y + r * d + d / 2 - s / 2 - k * 20)}" width="${f1(s)}" height="${f1(s)}" rx="12" fill="${CT.enamel}" stroke="${CT.enamelD}" stroke-width="3.5" opacity="${f2(1 - k)}"/>`;
  }
  return o;
}

// 4. さいきんは さとうを たべて さんを だす → さんが はの そとがわを とかす
SCENES.push({
  id: 'acid',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 470, BY = 460;
    let out = paperBg() + topBadge();
    // さとう：ひだりから くちへ
    let eat = 0, sg = '';
    for (let i = 0; i < 5; i++) {
      const st = c0 + 0.5 + i * 0.75, k = prog(t, st, 0.9);
      if (k > 0 && k < 1) { sg += g(sugar(24), { x: lerp(90, BX - 40, eo(k)), y: BY + 20 + Math.sin(i * 2.4) * 60 * (1 - k), r: k * 200, s: 1 - 0.5 * prog(k, 0.8, 0.2) }); eat = Math.max(eat, prog(k, 0.5, 0.3) * (1 - prog(k, 0.9, 0.1))); }
      if (k >= 1 && t - st - 0.9 < 0.35) eat = Math.max(eat, 0.5 + 0.5 * Math.sin((t - st - 0.9) * 40));
    }
    // さん：くちから ぷっ
    const HV = i => [760 + (i % 3) * 78 + (i > 2 ? 30 : 0), 380 + Math.floor(i / 3) * 78 + (i % 2) * 16], STEP = Math.max(0.5, (cueE(3) - 1.6 - (c2 + 0.9)) / 7);
    let ac = '', puff = 0; const goneAt = [];
    for (let i = 0; i < 7; i++) {
      const st = c1 + 0.5 + i * 0.3, k = prog(t, st, 0.6), hs = c2 + 0.9 + i * STEP, hk = prog(t, hs, 0.7), [hx, hy] = HV(i), [dx, dy] = dentPos(i);
      goneAt.push(hs + 0.7);
      if (k <= 0) continue;
      if (k < 1) puff = Math.max(puff, 1 - k);
      const x = hk > 0 ? lerp(hx, dx - 30, eo(hk)) : lerp(BX + 60, hx, eo(k)), y = hk > 0 ? lerp(hy, dy, eo(hk)) : lerp(BY + 14, hy, eo(k)) + Math.sin(t * 2.2 + i) * 6;
      const o = 1 - prog(t, hs + 0.9, 0.8);
      if (o > 0) ac += g(acidDrop(22), { x, y, o, s: Math.max(back(k), 0.001) });
    }
    const wo = prog(t, c2 - 0.3, 0.5);
    if (wo > 0) {
      out += g(wall(i => prog(t, goneAt[i], 0.9)), { o: wo });
      out += tag(WALL.x + 250, WALL.y + 30, 1450, 175, 'はの いちばん そとがわ', wo, { size: 42, col: CT.enamelD });
    }
    out += sg;
    out += g(bug(t, { open: Math.max(eat, puff), seed: 0 }), { x: BX + Math.sin(t * 30) * eat * 3, y: BY, s: 3.1 * (1 + 0.03 * Math.sin(t * 5)) });
    out += ac;
    out += lab(BX, BY + 170, 'さいきん', prog(t, 0.4, 0.3), { size: 46, col: CT.bugD });
    out += lab(170, BY - 130, 'さとう', win(t, c0 + 0.6, c1 + 0.2, 0.3), { size: 46, col: C.muted });
    out += g(arrow2(120, BY - 60, 250, BY - 10, C.muted, 9), { o: win(t, c0 + 0.6, c1 + 0.2, 0.3) });
    out += lab(870, 280, 'すっぱい「さん」', prog(t, c1 + 0.9, 0.3) * (1 - prog(t, c2 + 0.6, 0.3)), { size: 46, col: CT.acidD });
    out += lab(900, 700, 'さんが すこしずつ とかす', win(t, c2 + 1.2, c3 + 0.2, 0.3), { size: 44, col: CT.acidD });
    out += lab(800, 220, 'いしの なかまで できて いる', prog(t, c3 + 0.4, 0.3), { size: 42, col: CT.enamelD });
    out += pop(badge('さんに とける', { fill: CT.acidD, size: 46 }), t, cueF(3, 0.6), 800, 320);
    return out;
  },
});

// 5. つばが さんを よわめて なおす。「とける」と「なおす」の つなひき
function puller(kind, t, lean, i) {
  // つなを ひく ひと。kind: 'acid' | 'spit'。lean: からだの かたむき（ど）
  const body = kind === 'acid' ? `<circle r="46" fill="${CT.acid}" stroke="${CT.acidD}" stroke-width="4"/>` : `<path d="M 0 -66 Q 48 -6 40 22 A 40 40 0 0 1 -40 22 Q -48 -6 0 -66 Z" fill="${CT.spit}" stroke="${CT.spitD}" stroke-width="4"/>`;
  const dir = kind === 'acid' ? 1 : -1, eb = kind === 'acid' ? `<path d="M -24 -20 L -8 -14 M 24 -20 L 8 -14" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>` : '';
  const face = `<circle cx="-14" cy="-4" r="6" fill="${C.ink}"/><circle cx="14" cy="-4" r="6" fill="${C.ink}"/>${eb}<path d="M -10 16 Q 0 ${kind === 'acid' ? 10 : 24} 10 16" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  const legs = `<path d="M -16 40 L ${-26 - dir * 10} 78 M 16 40 L ${10 - dir * 12} 78" stroke="${kind === 'acid' ? CT.acidD : CT.spitD}" stroke-width="9" stroke-linecap="round"/>`;
  const arms = `<path d="M ${dir * 30} 6 L ${dir * 62} 2" stroke="${kind === 'acid' ? CT.acidD : CT.spitD}" stroke-width="9" stroke-linecap="round"/>`;
  return `<g transform="rotate(${f1(-dir * lean + Math.sin(t * 9 + i) * 2)})">${legs}${body}${face}${arms}</g>`;
}
SCENES.push({
  id: 'saliva',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4), c5 = cue(5);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c4 - 0.6, 0.4);
    if (aO > 0) {
      // なおる：c2 から、あとで とけた ものから じゅんに もどる
      const FS = Math.max(0.35, (cueE(2) - 0.6 - (c2 + 1.0)) / 7), back1 = i => c2 + 1.0 + (6 - i) * FS;
      let a = wall(i => 1 - prog(t, back1(i), 0.7));
      a += tag(WALL.x + 250, WALL.y + 30, 1450, 175, 'はの いちばん そとがわ', 1, { size: 42, col: CT.enamelD });
      // のこって いる さん（つばで よわまる）
      const weak = prog(t, c1 + 0.6, 1.4);
      [[0, -10, 0], [1, 30, 1], [4, -8, 2], [3, 20, 3]].forEach(([di, oy, i]) => { const [dx, dy] = dentPos(di); if (weak < 1) a += g(acidDrop(22, 1 - weak), { x: dx - 34 + Math.sin(t * 2 + i) * 4, y: dy + oy * 0.3, s: 1 - 0.4 * weak }); });
      // つば：ひだりから ながれて くる
      const s0 = cueF(0, 0.6);
      for (let i = 0; i < 6; i++) {
        const st = s0 + i * 0.28, k = eo(prog(t, st, 1.3));
        if (k <= 0) continue;
        const tx = 1090 + (i % 2) * 70 - Math.floor(i / 2) * 20, ty = 400 + Math.floor(i / 2) * 82 + (i % 2) * 30;
        a += g(spitDrop(1.25), { x: lerp(260, tx, k), y: lerp(330 + i * 30, ty, k) + Math.sin(t * 2.4 + i) * 6, o: prog(t, st, 0.2) });
        // カルシウムなど：つばから あなへ
        if (i < 4) for (let j = 0; j < 2; j++) {
          const n = i * 2 + j, ms = c2 + 0.8 + (n % 7) * FS, mk = prog(t, ms, 0.8), [dx, dy] = dentPos(6 - (n % 7));
          if (mk > 0 && mk < 1) a += `<circle cx="${f1(lerp(tx, dx, eo(mk)))}" cy="${f1(lerp(ty, dy, eo(mk)))}" r="9" fill="#fff" stroke="${CT.spitD}" stroke-width="3"/>`;
        }
      }
      a += pop(spitDrop(3.2), t, s0 - 0.2, 330, 240) + lab(330, 372, 'つば', prog(t, s0, 0.3), { size: 60, col: CT.spitD });
      a += lab(760, 700, 'さんを よわめる', win(t, c1 + 0.4, c2 + 0.2, 0.3), { size: 46, col: CT.spitD });
      a += lab(760, 700, 'とけた ところを なおす', prog(t, c2 + 1.2, 0.3), { size: 46, col: CT.spitD });
      a += lab(760, 790, 'つばの なかの カルシウムなど', prog(t, c2 + 0.6, 0.3), { size: 36, col: C.muted });
      out += g(a, { o: aO });
      out += kidShow('S', t, 300, 838, { s: 0.5, start: cue(3) - 0.7, n: 0, end: c4 - 0.5, size: 42 });
    }
    const bO = prog(t, c4 - 0.2, 0.4);
    if (bO > 0) {
      // つなひき：ひだり＝さん（とかす）、みぎ＝つば（なおす）
      const lose = eio(prog(t, c5 + 0.4, 3.0)), sh = Math.sin((t - c4) * 2.1) * 70 * (1 - lose) - 200 * lose, RY = 620;
      let b = `<rect x="80" y="${RY + 84}" width="1760" height="16" rx="8" fill="#e4dccb"/><rect x="950" y="${RY + 60}" width="20" height="50" rx="6" fill="${C.redUi}"/>`;
      b += `<line x1="${200 + sh}" y1="${RY}" x2="${1720 + sh}" y2="${RY}" stroke="#b8935a" stroke-width="14" stroke-linecap="round"/><line x1="${200 + sh}" y1="${RY}" x2="${1720 + sh}" y2="${RY}" stroke="#8d6c3b" stroke-width="14" stroke-linecap="round" stroke-dasharray="4 22"/>`;
      b += `<path d="M ${960 + sh} ${RY - 4} v 70 l -26 -14 l -26 14 v -70 Z" fill="${C.red}" transform="translate(26 0)"/>`;
      [0, 1, 2].forEach(i => { b += g(puller('acid', t, 16 + lose * 8, i), { x: 340 + i * 150 + sh, y: RY - 6 }); b += g(puller('spit', t, 16 - lose * 22, i), { x: 1580 - i * 150 + sh, y: RY - 6 }); });
      b += lab(450, 430, 'とかす（さん）', 1, { size: 46, col: CT.acidD }) + lab(1470, 430, 'なおす（つば）', 1, { size: 46, col: CT.spitD });
      // まんなかの は
      const hk = prog(t, c5 + 2.2, 2.2) * 0.8;
      b += g(molar('tg', { hole: hk, face: lose > 0.5 ? 'sad' : 'smile' }) + gum(130, 72), { x: 960, y: 345, s: 2.3 });
      b += lab(960, 140, 'いつも つなひき', win(t, c4 + 0.6, c5 + 0.2, 0.3), { size: 46, col: C.ink });
      b += lab(960, 140, 'とける ほうが かちつづけると…', win(t, c5 + 0.3, c5 + 2.6, 0.3), { size: 46, col: CT.acidD });
      b += lab(960, 140, 'むしばに なる', prog(t, c5 + 2.8, 0.3), { size: 54, col: CT.hole });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. たべる たびに すっぱく なる。だらだら たべると なおす じかんが ない
const GR = { x: 430, w: 1300, h: 190, thr: 0.5 };
const sour = (x, meals) => { let m = 0; for (const a of meals) { const u = x - a; if (u >= 0) m = Math.max(m, u < 0.012 ? u / 0.012 : Math.exp(-(u - 0.012) / 0.08)); } return 0.16 + 0.7 * m; };
const MEAL_A = [0.08, 0.36, 0.58, 0.82], MEAL_B = [0.08, 0.2, 0.255, 0.31, 0.365, 0.42, 0.475, 0.53, 0.585, 0.64, 0.82];
function graph(id, gy, meals, rev, t, bars) {
  const { x, w, h, thr } = GR, N = 260, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N; pts.push([x + u * w, gy + h - sour(u, meals) * h]); }
  const ty = gy + h - thr * h, area = `M ${x} ${gy + h} L ${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L ')} L ${x + w} ${gy + h} Z`;
  let o = `<rect x="${x - 14}" y="${gy - 24}" width="${w + 28}" height="${h + 38}" rx="18" fill="#fff"/>`;
  o += `<clipPath id="${id}r"><rect x="${x}" y="${gy - 30}" width="${f1(w * rev)}" height="${h + 60}"/></clipPath><clipPath id="${id}u"><rect x="${x}" y="${gy - 30}" width="${w}" height="${f1(ty - gy + 30)}"/></clipPath>`;
  o += `<g clip-path="url(#${id}r)"><g clip-path="url(#${id}u)"><path d="${area}" fill="${CT.acid}" opacity="0.55"/></g>${pline(pts, 7, C.ink)}`;
  // たべた しるし
  meals.forEach(a => { o += `<circle cx="${f1(x + a * w)}" cy="${gy - 4}" r="13" fill="#e9a23f" stroke="#a96a1c" stroke-width="3"/><circle cx="${f1(x + a * w - 4)}" cy="${gy - 7}" r="2.5" fill="#7a4612"/><circle cx="${f1(x + a * w + 4)}" cy="${gy}" r="2.5" fill="#7a4612"/>`; });
  // した の おび：むらさき＝とける じかん、みずいろ＝なおす じかん
  if (bars > 0) {
    let runs = [], cur = null;
    for (let i = 0; i <= N; i++) { const up = sour(i / N, meals) > thr; if (!cur || cur[2] !== up) { cur = [i, i, up]; runs.push(cur); } cur[1] = i; }
    runs.forEach(([a, b, up]) => { o += `<rect x="${f1(x + a / N * w)}" y="${gy + h + 18}" width="${f1(Math.max(4, (b - a + 1) / N * w - 3))}" height="22" rx="8" fill="${up ? CT.acid : CT.spit}" opacity="${f2(bars)}"/>`; });
  }
  o += `</g><line x1="${x}" y1="${ty}" x2="${x + w}" y2="${ty}" stroke="${C.red}" stroke-width="5" stroke-dasharray="16 12"/>`;
  o += `<line x1="${x}" y1="${gy - 20}" x2="${x}" y2="${gy + h}" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/><line x1="${x}" y1="${gy + h}" x2="${x + w}" y2="${gy + h}" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`;
  return o;
}
SCENES.push({
  id: 'snack',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), GA = 250, GB = 530;
    let out = softBg('#f3efe6') + topBadge();
    // せんの せつめい
    out += g(`<line x1="-560" y1="0" x2="-470" y2="0" stroke="${C.red}" stroke-width="5" stroke-dasharray="16 12"/>` + text(-450, 2, 'この せんより すっぱいと はが とけはじめる', { size: 36, w: 900, anchor: 'start', fill: C.red }) + text(430, 4, '（めもり 5.5）', { size: 28, w: 700, anchor: 'start', fill: C.muted }), { x: 1180, y: 158, o: prog(t, c0 + 1.6, 0.4) });
    const bars = prog(t, c2 + 0.3, 0.5);
    out += g(graph('ga', GA, MEAL_A, prog(t, c0 + 0.5, Math.max(2, cueE(0) - c0 - 0.6)), t, bars), { o: prog(t, 0.2, 0.3) });
    out += g(ctext(210, GA + 60, 'じかんを きめて', { size: 38, w: 900 }) + ctext(210, GA + 112, 'たべる', { size: 38, w: 900 }), { o: prog(t, 0.4, 0.3) });
    out += g(arrow2(GR.x - 34, GA + GR.h - 10, GR.x - 34, GA - 14, C.muted, 7) + text(GR.x - 8, GA - 46, 'すっぱい', { size: 30, w: 900, fill: C.muted, anchor: 'start' }), { o: prog(t, 0.5, 0.3) });
    const bo = prog(t, c1 - 0.2, 0.4);
    if (bo > 0) {
      out += g(graph('gb', GB, MEAL_B, prog(t, c1 + 0.3, Math.max(2, cueE(1) - c1 - 0.8)), t, bars), { o: bo });
      out += g(ctext(210, GB + 60, 'だらだら', { size: 38, w: 900, fill: CT.acidD }) + ctext(210, GB + 112, 'たべる', { size: 38, w: 900, fill: CT.acidD }), { o: bo });
    }
    // おび の せつめい
    const lo = prog(t, c2 + 0.6, 0.3) * (1 - prog(t, c3 - 0.1, 0.3));
    if (lo > 0) {
      out += burst(1280, GB + 60, 'なおす じかんが ない！', t, cueF(2, 0.35), { col: CT.acidD, size: 40, end: c3 - 0.1 });
    }
    out += g(`<rect x="0" y="-11" width="40" height="22" rx="8" fill="${CT.spit}"/>` + text(52, 2, 'なおす じかん', { size: 32, w: 900, anchor: 'start', fill: CT.spitD }) + `<rect x="330" y="-11" width="40" height="22" rx="8" fill="${CT.acid}"/>` + text(382, 2, 'とける じかん', { size: 32, w: 900, anchor: 'start', fill: CT.acidD }), { x: 60, y: 792, o: bars });
    out += pop(badge('たべる じかんや かいすうを きめる', { fill: C.accent, size: 44 }), t, c3 + 0.5, 1240, 792);
    return out;
  },
});

// 7. こどもの むしばは おくばの みぞから。あなが あくと じぶんでは もどらない
SCENES.push({
  id: 'groove',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = softBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.6, 0.4);
    if (aO > 0) {
      const TX = 400, TY = 500, S = 4.4, dk = prog(t, c0 + 1.6, 1.2);
      let a = pop(g(topMolar(dk), { s: S }), t, 0.2, TX, TY, { d: 0.5 });
      a += lab(TX, 250, 'おくばを うえから みると', prog(t, 0.5, 0.3), { size: 38, col: C.muted });
      a += tag(TX + 60, TY - 6, TX + 40, 750, 'みぞ', prog(t, c0 + 1.2, 0.3), { size: 56, col: CT.hole });
      // 10この うち 8こ いじょう
      const r0 = cueF(0, 0.2);
      for (let i = 0; i < 10; i++) a += pop(g(topMolar(i < 8 ? prog(t, r0 + 0.5 + i * 0.16, 0.3) : 0), { s: 0.9 }), t, r0 + i * 0.05, 880 + i * 88, 290);
      a += g(`<path d="M 846 344 v 18 h 684 v -18" fill="none" stroke="${CT.hole}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, r0 + 2.2, 0.3) });
      a += lab(1276, 180, 'こどもの むしばの 8わり いじょうが みぞから', prog(t, r0 + 0.3, 0.3), { size: 40, col: CT.hole });
      a += g(text(1548, 360, '（という しらべ）', { size: 30, w: 700, fill: C.muted, anchor: 'start' }), { o: prog(t, cueF(0, 0.7), 0.3) });
      // みぞを よこから きった ところ：けさきが とどかない
      const xo = prog(t, c1 - 0.2, 0.4);
      if (xo > 0) {
        const GX = 1290, SY = 610;
        let x = `<path d="M 880 ${SY} H ${GX - 46} Q ${GX - 16} ${SY + 10} ${GX - 9} ${SY + 150} Q ${GX} ${SY + 168} ${GX + 9} ${SY + 150} Q ${GX + 16} ${SY + 10} ${GX + 46} ${SY} H 1760 V 800 H 880 Z" fill="${CT.tooth}" stroke="${CT.enamelD}" stroke-width="7" stroke-linejoin="round"/>`;
        x += g(bug(t, { seed: 2 }), { x: GX, y: SY + 128, s: 0.2 }) + g(bug(t, { seed: 5 }), { x: GX - 2, y: SY + 104, s: 0.2 }) + g(bug(t, { seed: 7 }), { x: GX + 1, y: SY + 80, s: 0.22 });
        const sw = Math.sin(t * 3.2) * 70;
        x += g(brush(), { x: GX - 60 + sw, y: 478, s: 2.2 });
        x += tag(GX, SY + 118, 1560, 730, 'みぞの そこ', prog(t, c1 + 0.8, 0.3), { size: 38, col: CT.hole });
        x += lab(1010, 730, 'けさきが とどきにくい', prog(t, cueF(1, 0.45), 0.3), { size: 40, col: C.blueUi });
        a += g(x, { o: xo });
      }
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.5, 0.4);
    if (bO > 0) {
      const XS = [380, 960, 1540], Y = 470, S = 2.9;
      // 1：はじめの うち（つばで もどる ことも）
      const heal = prog(t, cueF(2, 0.45), 1.6), h1 = 0.22 * (1 - eo(heal));
      let b = pop(g(molar('s1', { hole: h1, face: 'smile' }) + gum(130, 72), { s: S }), t, c2 - 0.4, XS[0], Y);
      b += lab(XS[0], 200, 'はじめの うち', prog(t, c2 - 0.3, 0.3), { size: 44, col: CT.spitD });
      for (let i = 0; i < 3; i++) { const k = prog(t, c2 + 0.9 + i * 0.3, 0.8); if (k > 0) b += g(spitDrop(0.9), { x: XS[0] - 150 + i * 150 - (i - 1) * 110 * eo(k), y: lerp(250, 300, eo(k)), o: 1 - prog(t, cueE(2) - 0.4, 0.4) }); }
      if (heal > 0.8) b += sparkle(XS[0] + 90, Y - 190, 30, t) + sparkle(XS[0] - 110, Y - 130, 22, t + 1);
      b += lab(XS[0], 730, 'つばで もどる ことも', prog(t, cueF(2, 0.5), 0.3), { size: 38, col: CT.spitD });
      // 2：あなが あくと もどらない
      const h2 = eo(prog(t, c3 + 0.5, 1.2)) * 0.85;
      b += pop(g(molar('s2', { hole: h2, face: h2 > 0.3 ? 'sad' : 'smile' }) + gum(130, 72), { s: S }), t, c3 - 0.1, XS[1], Y);
      b += lab(XS[1], 200, 'あなが あくと…', prog(t, c3, 0.3), { size: 44, col: CT.hole });
      b += lab(XS[1], 730, 'じぶんでは もどらない', prog(t, cueF(3, 0.45), 0.3), { size: 38, col: CT.hole });
      b += g(arrow2(XS[0] + 190, Y - 30, XS[1] - 190, Y - 30, C.muted, 11), { o: prog(t, c3 + 0.1, 0.3) });
      // 3：はいしゃさんで うめる
      const fk = eo(prog(t, c4 + 1.0, 1.2));
      b += pop(g(molar('s3', { hole: 0.85, filled: fk, face: fk > 0.6 ? 'smile' : 'sad' }) + gum(130, 72), { s: S }), t, c4 - 0.1, XS[2], Y);
      b += lab(XS[2], 200, 'はいしゃさん', prog(t, c4, 0.3), { size: 44, col: C.accent });
      b += lab(XS[2], 730, 'あなを うめて もらう', prog(t, c4 + 1.2, 0.3), { size: 38, col: C.accent });
      b += g(arrow2(XS[1] + 190, Y - 30, XS[2] - 190, Y - 30, C.muted, 11), { o: prog(t, c4 + 0.1, 0.3) });
      if (fk > 0.9) b += sparkle(XS[2] + 100, Y - 200, 30, t);
      out += g(b, { o: bO });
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
      const s = OPTS[1][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['さいきんが さんを だす', CT.bugD], ['さんで はが とける', CT.acidD], ['つばが なおす', CT.spitD]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 190);
      const cmp = g(frontTooth(), { x: -40, s: 0.95 }) + g(topMolar(0), { x: 40, s: 0.85 });
      const items = [
        [g(mirrorIcon(), { y: -18, s: 1.1 }), 'おとなと かがみで くちの なかを みる', C.ink, c1],
        [cmp, 'まえばと おくばを くらべる。みぞは なんぼん？', C.ink, c2],
        [warnIcon(0.9), 'とがった もので みぞを つつかない', C.red, c3],
        [g(brush(), { x: -40, y: -8, s: 0.5, r: -12 }), 'しあげみがきで けさきを みて もらう', C.ink, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1180, 54, 900)));
      items.forEach(([ic, s, col, st], i) => { b += pop(ic + text(120, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 240, 305 + i * 118); });
      const fo = prog(t, c5, 0.4);
      if (fo > 0) {
        const s = 'つばと はみがきで、だいじな はを まもろう';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 792, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += kidShow('K', t, 1740, 800, { s: 0.7, start: c1 + 0.8, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「むしばは、どうして できるの？」へ';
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
