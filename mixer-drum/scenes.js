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
const TOPIC = 'ミキサーしゃ';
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
// ---------- ミキサーしゃ の道具 ----------
const MX = {
  sky: '#cfe9f7', road: '#8d939c', roadDk: '#6f757e', walk: '#d9d4c8', room: '#fbefd9', site: '#e9dcc0', dirt: '#c9a46c', dirtDk: '#a07c48',
  drum: '#fbf6ea', stripe: '#3f8fd0', stripeDk: '#2a6aa5', line: '#4a4f57', shell: '#5d6873', inside: '#e3e9ee',
  cab: '#f2b84b', cabDk: '#c98d1f', win: '#bfe3f4', frame: '#7c8791', frameDk: '#56606a', tire: '#33363b', hub: '#b9c2c9',
  con: '#a9adb1', conDk: '#8b9096', gravel: '#666c75', sand: '#d9bd84', water: '#8fd0f0', waterDk: '#3d97cc', cement: '#c9cdd0',
  blade: '#e8873a', blade2: '#c9541f', wood: '#c79a5e', woodDk: '#8a6534',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// まわる むきの やじるし（まる い 矢印）。dir = 1 とけいまわり、-1 はんたい
function spinArrow(r, dir = 1, col = C.accent, w = 12, a0 = -150, a1 = -30) {
  const P = a => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)];
  const [x0, y0] = P(dir > 0 ? a0 : a1), [x1, y1] = P(dir > 0 ? a1 : a0);
  const ta = (dir > 0 ? a1 + 90 : a0 - 90) * Math.PI / 180, h = w * 2.6;
  return `<path d="M ${F1(x0)} ${F1(y0)} A ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${F1(x1)} ${F1(y1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x1 + Math.cos(ta) * h * 0.7)} ${F1(y1 + Math.sin(ta) * h * 0.7)} L ${F1(x1 - Math.cos(ta - 1.2) * h * 0.8)} ${F1(y1 - Math.sin(ta - 1.2) * h * 0.8)} L ${F1(x1 - Math.cos(ta + 1.2) * h * 0.8)} ${F1(y1 - Math.sin(ta + 1.2) * h * 0.8)} Z" fill="${col}"/>`;
}

// ドラムの かたち（じくに そった u、はんけい r）。うしろの くちが u=-210、まえ（うんてんせき がわ）が u=210
const DRT = [[-210, 48], [-150, 80], [-80, 104], [0, 112], [90, 110], [165, 92], [210, 62]];
function drR(u) {
  if (u <= -210) return 48; if (u >= 210) return 62;
  for (let i = 1; i < DRT.length; i++) if (u <= DRT[i][0]) { const [u0, r0] = DRT[i - 1], [u1, r1] = DRT[i], k = (u - u0) / (u1 - u0); return lerp(r0, r1, (1 - Math.cos(k * Math.PI)) / 2); }
  return 62;
}
const drPath = (() => { const us = []; for (let u = -210; u <= 210; u += 14) us.push(u); return 'M ' + us.map(u => `${u} ${F1(-drR(u))}`).join(' L ') + ' L ' + us.reverse().map(u => `${u} ${F1(drR(u))}`).join(' L ') + ' Z'; })();
// そとから みた ドラム。ph が ふえると しまが まえへ うごく
function drumOut(ph, id) {
  const P = 140, off = (((ph % 1) + 1) % 1) * P;
  let s = `<clipPath id="${id}"><path d="${drPath}"/></clipPath><path d="${drPath}" fill="${MX.drum}"/><g clip-path="url(#${id})">`;
  for (let i = -3; i < 4; i++) { const u = i * P + off; s += `<path d="M ${F1(u)} -130 L ${F1(u + 44)} -130 L ${F1(u + 104)} 130 L ${F1(u + 60)} 130 Z" fill="${MX.stripe}"/>`; }
  s += `<rect x="-220" y="46" width="440" height="90" fill="#000" opacity="0.09"/><rect x="-220" y="-96" width="440" height="22" fill="#fff" opacity="0.35"/></g>`;
  s += `<path d="${drPath}" fill="none" stroke="${MX.line}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<ellipse cx="-210" cy="0" rx="12" ry="48" fill="${MX.frameDk}" stroke="${MX.line}" stroke-width="5"/>`;
  return s;
}
// きって なかを みた ドラム
//   ph: はねの いち（ふえると まえへ）、fillv: なかみの おもての たかさ（大きいほど すくない。200 で から）
//   mixT: まざる うごき、sep: 0〜1 わかれぐあい、blades: はねを かくか、tilt: ドラムの かたむき（ど）
const PEB = Array.from({ length: 90 }, (_, i) => [lerp(-200, 205, rnd(i, 21)), lerp(-105, 108, rnd(i, 22)), 6 + rnd(i, 23) * 5]);
const SND = Array.from({ length: 80 }, (_, i) => [lerp(-200, 205, rnd(i, 31)), lerp(-105, 108, rnd(i, 32))]);
function drumCut(ph, id, { fillv = 20, mixT = 0, sep = 0, blades = 1, tilt = 12, extra = '', u0 = 60 } = {}) {
  const a = tilt * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
  let s = `<clipPath id="${id}"><path d="${drPath}"/></clipPath><path d="${drPath}" fill="${MX.inside}"/><g clip-path="url(#${id})">`;
  if (fillv < 190) {
    const band = (d0, d1, col, o = 1) => { const q = (k, d) => `${F1(u0 + k * 500 * c + d * sn)} ${F1(fillv - k * 500 * sn + d * c)}`; return `<path d="M ${q(-1, d0)} L ${q(1, d0)} L ${q(1, d1)} L ${q(-1, d1)} Z" fill="${col}" opacity="${F1(o)}"/>`; };
    s += band(0, 500, MX.con);
    const dep = (u, v) => (u - u0) * sn + (v - fillv) * c;
    SND.forEach(([u, v], i) => { const uu = u + Math.sin(mixT * 2.1 + i) * 10, vv = v + Math.cos(mixT * 2.4 + i * 1.7) * 7, d = dep(uu, vv); if (d < 8) return; const sh = Math.max(0, 38 + d * 0.6 - d) * sep; s += `<circle cx="${F1(uu + sh * sn)}" cy="${F1(vv + sh * c)}" r="3.2" fill="${MX.sand}"/>`; });
    PEB.forEach(([u, v, r], i) => { const uu = u + Math.sin(mixT * 1.8 + i * 1.3) * 12, vv = v + Math.cos(mixT * 2.2 + i * 0.9) * 8, d = dep(uu, vv); if (d < r + 4) return; const sh = Math.max(0, 46 + d * 0.5 - d) * sep; s += `<circle cx="${F1(uu + sh * sn)}" cy="${F1(vv + sh * c + sh * 0.0)}" r="${F1(r)}" fill="${MX.gravel}"/>`; });
    if (sep > 0.01) s += band(0, 34, MX.water, sep * 0.95);
    s += band(-3, 3, '#fff', 0.5);
  }
  if (blades) {
    const P = 150;
    [0, 1].forEach(j => {
      let d = '';
      for (let u = -210; u <= 210; u += 8) d += `${u === -210 ? 'M' : ' L'} ${u} ${F1(drR(u) * 0.95 * Math.sin(2 * Math.PI * (u / P - ph) + j * Math.PI))}`;
      s += `<path d="${d}" fill="none" stroke="${j ? MX.blade2 : MX.blade}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${blades}"/>`;
    });
  }
  s += extra + `</g><path d="${drPath}" fill="none" stroke="${MX.shell}" stroke-width="12" stroke-linejoin="round"/>`;
  return s;
}
// タイヤ
const wheel = (r, ang = 0) => `<circle r="${r}" fill="${MX.tire}"/><g transform="rotate(${F1(ang)})"><circle r="${r * 0.56}" fill="${MX.hub}" stroke="${MX.frameDk}" stroke-width="${Math.max(3, r * 0.06)}"/>` +
  [0, 72, 144, 216, 288].map(a => `<circle cx="${F1(Math.cos(a * Math.PI / 180) * r * 0.34)}" cy="${F1(Math.sin(a * Math.PI / 180) * r * 0.34)}" r="${r * 0.08}" fill="${MX.frameDk}"/>`).join('') + `</g>`;
// ミキサーしゃ（みぎむき。あしもとの まんなかが 0,0）。ドラムの まんなかは (-70,-238)、12ど かたむく
const TRK = { dx: -70, dy: -238, tilt: 12 };
function truck(x, y, s = 1, { ph = 0, spin = 0, cut = 0, id = 'dr', cutOpts = {}, o = 1, chute = [190, -35], stream = 0, t = 0 } = {}) {
  let b = '';
  b += `<path d="M -326 -110 L -306 -306 L -270 -306 L -258 -110 Z" fill="${MX.frame}" stroke="${MX.frameDk}" stroke-width="5" stroke-linejoin="round"/>`;
  const drum = `<g transform="translate(${TRK.dx} ${TRK.dy}) rotate(${TRK.tilt})">` + (cut >= 1 ? drumCut(ph, id + 'c', cutOpts) : cut <= 0 ? drumOut(ph, id + 'o') : drumOut(ph, id + 'o') + g(drumCut(ph, id + 'c', cutOpts), { o: cut })) + `</g>`;
  b += drum;
  // ホッパ（いれぐち）と シュート（すべりだい）
  b += `<path d="M -356 -398 L -268 -398 L -290 -338 L -330 -338 Z" fill="${MX.frame}" stroke="${MX.frameDk}" stroke-width="5" stroke-linejoin="round"/>`;
  const [cl, ca] = chute;
  let ch = `<rect x="${-cl}" y="-4" width="${cl + 14}" height="24" rx="8" fill="${MX.frameDk}"/><rect x="${-cl}" y="-10" width="${cl + 14}" height="10" rx="5" fill="${MX.frame}"/>`;
  if (stream > 0) {
    const L = cl * clamp(stream * 1.6);
    ch += `<rect x="${F1(-L)}" y="-16" width="${F1(L + 10)}" height="16" rx="8" fill="${MX.con}"/>`;
    for (let i = 0; i < 7; i++) { const f = ((t * 0.9 + i / 7) % 1); if (f * cl < L) ch += `<circle cx="${F1(-f * cl)}" cy="-9" r="5" fill="${MX.gravel}"/>`; }
  }
  b += `<g transform="translate(-314 -258) rotate(${ca})">${ch}</g>`;
  // しゃたい
  b += `<rect x="-336" y="-116" width="700" height="32" rx="8" fill="${MX.frameDk}"/>`;
  b += `<path d="M 168 -100 L 168 -282 Q 168 -302 188 -302 L 300 -302 Q 330 -302 344 -272 L 366 -200 L 366 -100 Z" fill="${MX.cab}" stroke="${MX.cabDk}" stroke-width="6" stroke-linejoin="round"/>`;
  b += `<path d="M 236 -280 L 296 -280 Q 316 -280 326 -260 L 342 -206 L 236 -206 Z" fill="${MX.win}" stroke="${MX.cabDk}" stroke-width="5" stroke-linejoin="round"/>`;
  b += `<rect x="186" y="-280" width="34" height="74" rx="6" fill="${MX.win}" stroke="${MX.cabDk}" stroke-width="5"/>`;
  b += `<rect x="350" y="-150" width="18" height="26" rx="5" fill="#fff3b8" stroke="${MX.cabDk}" stroke-width="4"/><rect x="330" y="-104" width="48" height="22" rx="8" fill="${MX.frame}"/>`;
  b += `<path d="M -320 -84 Q -250 -128 -180 -84 Z M -210 -84 Q -140 -128 -70 -84 Z M 200 -84 Q 270 -128 340 -84 Z" fill="${MX.frame}"/>`;
  [-250, -140, 270].forEach(wx => { b += g(wheel(52, spin), { x: wx, y: -52 }); });
  return g(b, { x, y, s, o });
}
// まち（scroll で うしろへ ながれる）
function street(t, scroll = 0) {
  let b = `<rect width="1920" height="1080" fill="${MX.sky}"/>` + cloud(300 + t * 6, 190, 0.9) + cloud(1150 + t * 4, 130, 0.6, '#fff', 0.85);
  const ox = -(scroll % 640);
  for (let i = -1; i < 5; i++) { const x = ox + i * 640; b += house(x + 140, 770, 1.9) + tree(x + 420, 770, 1.6) + house(x + 560, 770, 1.5, '#e8dcc0', '#5f84a8'); }
  b += `<rect y="762" width="1920" height="50" fill="${MX.walk}"/><rect y="806" width="1920" height="274" fill="${MX.road}"/><rect y="806" width="1920" height="8" fill="${MX.roadDk}"/>`;
  for (let i = -1; i < 9; i++) b += `<rect x="${F1(-(scroll % 260) + i * 260)}" y="960" width="130" height="12" fill="#e9e6dc" opacity="0.8"/>`;
  return b;
}
const roomBg = () => `<rect width="1920" height="1080" fill="${MX.room}"/>`;
// うしろから みた ドラム（ang: はんとけいまわりが せいてん）
function dial(r, ang) {
  let b = `<circle r="${r}" fill="${MX.drum}" stroke="${MX.line}" stroke-width="10"/><g transform="rotate(${F1(ang)})">`;
  [60, 180, 300].forEach(a => { b += `<path d="M 0 0 L ${F1(r * 0.94 * Math.cos((a - 14) * Math.PI / 180))} ${F1(r * 0.94 * Math.sin((a - 14) * Math.PI / 180))} A ${r * 0.94} ${r * 0.94} 0 0 1 ${F1(r * 0.94 * Math.cos((a + 14) * Math.PI / 180))} ${F1(r * 0.94 * Math.sin((a + 14) * Math.PI / 180))} Z" fill="${MX.stripe}" opacity="0.55"/>`; });
  b += `<line x1="0" y1="0" x2="0" y2="${-r + 8}" stroke="${C.red}" stroke-width="16" stroke-linecap="round"/><circle cx="0" cy="${-r + 30}" r="20" fill="${C.red}"/></g><circle r="${r * 0.14}" fill="${MX.frameDk}"/>`;
  return b;
}
// ざいりょうの え
const ingr = {
  cement: `<path d="M -62 40 Q -30 -40 0 -44 Q 30 -40 62 40 Z" fill="${MX.cement}" stroke="${MX.conDk}" stroke-width="5" stroke-linejoin="round"/>`,
  sand: `<path d="M -62 40 Q -30 -34 0 -38 Q 30 -34 62 40 Z" fill="${MX.sand}" stroke="#b3955a" stroke-width="5" stroke-linejoin="round"/>` + [[-20, 10], [8, -8], [24, 18], [-6, 26], [-34, 28], [36, 30], [2, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#b3955a"/>`).join(''),
  gravel: [[-34, 22, 24], [8, 26, 22], [40, 18, 18], [-10, -10, 22], [24, -14, 17], [-40, -12, 14]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${MX.gravel}" stroke="#4d525a" stroke-width="4"/>`).join(''),
  water: `<path d="M 0 -56 Q 46 4 46 22 A 46 46 0 0 1 -46 22 Q -46 4 0 -56 Z" fill="${MX.water}" stroke="${MX.waterDk}" stroke-width="5" stroke-linejoin="round"/><path d="M -24 20 Q -22 40 -4 46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`,
};
// なまコンの やま（stones: じゃりの かず、wet: みずっぽさ）
function heap(w, stones, wet = 0, seed = 1) {
  let b = `<path d="M ${-w} 40 Q ${-w * 0.5} ${-40 + wet * 50} 0 ${-46 + wet * 56} Q ${w * 0.5} ${-40 + wet * 50} ${w} 40 Z" fill="${mix(MX.con, MX.water, wet * 0.6)}" stroke="${MX.conDk}" stroke-width="5" stroke-linejoin="round"/>`;
  for (let i = 0; i < stones; i++) { const x = lerp(-w * 0.7, w * 0.7, rnd(i, seed)), top = -30 + wet * 40 + Math.abs(x) / w * 50; b += `<circle cx="${F1(x)}" cy="${F1(lerp(top + 8, 32, rnd(i, seed + 1)))}" r="${F1(7 + rnd(i, seed + 2) * 5)}" fill="${MX.gravel}"/>`; }
  return b;
}

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    const GY = 846, TX = 720;
    const arr = eo(prog(t, c0 - 0.6, cueE(0) - c0 + 0.2));
    const bx = lerp(-520, TX, arr);
    let out = street(t);
    // しんごう（あか）
    out += `<rect x="1516" y="170" width="18" height="610" fill="${MX.frameDk}"/><rect x="1470" y="226" width="60" height="12" fill="${MX.frameDk}"/>` + g(signalH(0, 0, { r: 1 }), { x: 1224, y: 190, s: 0.6 });
    out += kidShow('S', t, 1740, 800, { s: 0.5, start: c1 + 0.6, n: 0, look: [-6, -2], side: 'left' });
    out += truck(bx, GY, 1.0, { ph: t / 7, spin: bx * 1.1, id: 'h' });
    // とまった しるし
    out += tag(TX + 300, GY - 80, TX + 590, GY - 150, 'タイヤは とまってる', win(t, c1 + 0.4, cue(2) - 0.2, 0.3), { col: C.blueUi, size: 36 });
    const dO = win(t, mid(1, 0.45), c3 - 0.2, 0.3);
    out += g(spinArrow(150, 1, C.red, 14, -160, -40), { x: TX - 70, y: GY - 238, o: dO });
    out += tag(TX - 20, GY - 390, TX + 120, GY - 470, 'つつは まわってる', dO, { col: C.red, size: 40 });
    [[330, 300, 120, -12], [960, 330, 130, 10], [1420, 420, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${MX.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${MX.stripeDk}">ミキサーしゃ</tspan>は、</text>`, { x: 960, y: 340, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして ずっと <tspan fill="${C.red}">まわってる</tspan>の？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(truck(0, 150, 0.5, { ph: t / 7, id: 'ht' }) + g(spinArrow(150, 1, C.red, 16, -160, -40), { x: -35, y: 31, s: 0.5 }), t, t0 + 1.8, 960, 690);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして まわって いるのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['なかみが わかれないように、まぜて いるから']], ['②', ['かぜを あてて、なかみを ひやして いるから']], ['③', ['まわる ちからで、くるまを まえへ すすめて いるから']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 46))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(truck(0, 60, 0.32, { ph: t / 7, id: 'g' }), t, cue(0) + 0.6, 1670, 300);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. つつの なかは なまコン
SCENES.push({
  id: 'namakon',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const mv = eio(prog(t, c2 - 0.5, 0.9)), cut = prog(t, c1 + 0.2, 0.8);
    const X = lerp(900, 440, mv), Y = lerp(800, 720, mv), S = lerp(1.3, 0.78, mv);
    out += `<ellipse cx="${F1(X)}" cy="${F1(Y + 4)}" rx="${F1(460 * S)}" ry="${F1(18 * S)}" fill="#000" opacity="0.08"/>`;
    out += truck(X, Y, S, { ph: t / 7, cut, id: 'n', cutOpts: { mixT: t, blades: 0 } });
    const P = (lx, ly) => [X + lx * S, Y + ly * S];
    const [dx1, dy1] = P(-150, -350);
    out += tag(dx1, dy1, dx1 - 80, dy1 - 150, 'ドラム', win(t, c0 + 0.9, c2 - 0.6, 0.3), { col: MX.stripeDk, size: 56 });
    const [nx, ny] = P(30, -190);
    out += tag(nx, ny, 1200, 236, 'なまコン', win(t, c1 + 2.4, c2 - 0.6, 0.3), { col: MX.shell, size: 60 });
    out += g(ctext(1620, 210, 'まだ かたまって いない', { size: 40, w: 900, fill: MX.shell }) + ctext(1620, 264, 'コンクリート', { size: 40, w: 900, fill: MX.shell }), { o: win(t, c1 + 2.8, c2 - 0.6, 0.3) });
    // ざいりょう
    const rO = prog(t, c2 - 0.1, 0.4);
    if (rO > 0) {
      const L2 = TL.scenes[NOW.i].lines[2], dd = (L2.end - L2.start);
      const items = [['cement', 'セメント'], ['sand', 'すな'], ['gravel', 'じゃり'], ['water', 'みず']];
      items.forEach(([k, name], i) => {
        const x = 1000 + i * 250, st = c2 + 0.5 + dd * 0.16 * i;
        out += pop(`<circle r="92" fill="#fff" filter="url(#shadow)"/>` + ingr[k] + ctext(0, 142, name, { size: 44, w: 900 }), t, st, x, 300);
        if (i) out += g(text(0, 0, '＋', { size: 60, w: 900, fill: C.ochre }), { x: x - 125, y: 300, o: prog(t, st, 0.3) });
      });
      const st2 = c2 + 0.5 + dd * 0.72;
      out += g(arrow2(1375, 490, 1375, 570, C.ochre, 16), { o: prog(t, st2, 0.4) });
      out += g(ctext(1560, 530, 'まぜる', { size: 44, w: 900, fill: C.ochre }), { o: prog(t, st2, 0.4) });
      out += pop(heap(170, 12, 0, 5) + ctext(0, 96, 'なまコン', { size: 52, w: 900, fill: MX.shell }), t, st2 + 0.4, 1375, 660);
    }
    return out;
  },
});

// 4. とめると わかれる
SCENES.push({
  id: 'separate',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const aO = 1 - prog(t, c3 - 0.5, 0.5);
    let out = roomBg() + topBadge();
    if (aO > 0) {
      const stop = c0 + 2.2;                                   // ここで とめる
      const ph = (Math.min(t, stop) - 0.5 * Math.pow(clamp((t - stop + 1) / 1), 2) * (t > stop - 1 ? 1 : 0)) / 5;
      const sep = eio(prog(t, c1 + 0.3, 3.2)), mv = eio(prog(t, c2 - 0.5, 0.9));
      const X = lerp(960, 560, mv), Y = 470, S = lerp(2.5, 1.9, mv);
      let a = g(drumCut(0, 'sp', { mixT: Math.min(t, stop), sep, blades: 0 }), { x: X, y: Y, s: S, r: 12 });
      a += g(spinArrow(150, 1, C.accent, 14, -160, -40), { x: X, y: Y, s: S * 0.95, o: 1 - prog(t, stop - 0.3, 0.4) });
      a += pop(badge('まわす', { fill: C.accent, size: 50 }), t, 0.5, 330, 210, { end: stop });
      a += pop(badge('とめる', { fill: C.red, size: 50 }), t, stop, 330, 210, { end: c2 - 0.4 });
      // わかれた しるし
      const lO = win(t, c1 + 2.6, c2 - 0.5, 0.3);
      a += tag(X + 190 * S / 2.5, Y - 62, 1560, 300, 'うえに みず', lO, { col: MX.waterDk, size: 50 });
      a += tag(X + 300 * S / 2.5, Y + 190, 1600, 640, 'したに じゃり', lO, { col: MX.gravel, size: 50 });
      // さいしょと さいごで ちがう
      const hO = prog(t, c2 + 0.2, 0.4);
      if (hO > 0) {
        a += pop(`<rect x="-150" y="20" width="300" height="24" rx="8" fill="${MX.wood}"/>` + heap(130, 2, 0.55, 7), t, c2 + 0.6, 1200, 440, { s: 1.2 });
        a += pop(`<rect x="-150" y="20" width="300" height="24" rx="8" fill="${MX.wood}"/>` + heap(130, 16, 0, 9), t, mid(2, 0.42), 1690, 440, { s: 1.2 });
        a += pop(text(0, 0, '≠', { size: 120, w: 900, fill: C.red }), t, mid(2, 0.62), 1445, 430);
        a += g(ctext(1445, 620, 'でて くる なかみが ちがって しまう', { size: 44, w: 900, fill: C.red }), { o: prog(t, mid(2, 0.68), 0.4) });
        a += g(ctext(560, 790, 'わかれた なかみ', { size: 40, w: 900, fill: MX.shell }), { o: hO });
      }
      out += g(a, { o: aO });
    }
    const bO = prog(t, c3 - 0.3, 0.5);
    if (bO > 0) {
      let b = street(t, (t - c3) * 260);
      b += truck(820, 846, 1.05, { ph: t / 5, spin: (t - c3) * 300, cut: 1, id: 'sd', cutOpts: { mixT: t, blades: 0 } });
      b += g(spinArrow(150, 1, C.red, 14, -160, -40), { x: 820 - 70 * 1.05, y: 846 - 238 * 1.05, s: 1.05 });
      b += pop(badge('はこぶ あいだ、ずっと まわす', { fill: C.accent, size: 50, pad: 40 }), t, c3 + 0.8, 1180, 250);
      b += kidShow('B', t, 1680, 800, { s: 0.56, start: cue(4) - 1.4, n: 0, side: 'left' });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. ゆっくり まわす
SCENES.push({
  id: 'slow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e1 = cueE(1), e2 = cueE(2);
    let out = roomBg() + topBadge();
    out += `<ellipse cx="520" cy="784" rx="420" ry="16" fill="#000" opacity="0.08"/>` + truck(520, 780, 0.95, { ph: t / 40, id: 's' });
    out += pop(badge('とても ゆっくり', { fill: C.accent, size: 50, pad: 40 }), t, c0 + 0.5, 520, 240);
    // うしろから みた ドラム
    const DX = 1380, DY = 440, R = 210;
    const k1 = prog(t, c1 + 0.3, e1 - c1 + 0.2), k2 = prog(t, c2 + 0.3, e2 - c2 + 0.9);
    const second = t > c2 - 0.3;
    const ang = second ? -90 * k2 : -540 * eio(k1);
    const dO = prog(t, c1 - 0.3, 0.4);
    if (dO > 0) {
      let d = '';
      if (second) d += `<path d="M ${DX} ${DY} L ${DX} ${DY - R - 26} A ${R + 26} ${R + 26} 0 0 0 ${F1(DX + (R + 26) * Math.sin(-90 * k2 * Math.PI / 180))} ${F1(DY - (R + 26) * Math.cos(90 * k2 * Math.PI / 180))} Z" fill="${C.yellow}" opacity="0.7"/>`;
      d += g(dial(R, ang), { x: DX, y: DY });
      d += g(spinArrow(R + 60, -1, C.accent, 14, -150, -100), { x: DX, y: DY });
      d += ctext(DX, 120, 'うしろから みた ドラム', { size: 36, w: 900, fill: C.muted });
      if (!second) {
        // 1ぷんの とけい
        const TX = 960, TY = 330, tr = 70;
        d += `<circle cx="${TX}" cy="${TY}" r="${tr}" fill="#fff" stroke="${C.ink}" stroke-width="8"/>`;
        if (k1 > 0) d += `<path d="M ${TX} ${TY} L ${TX} ${TY - tr + 8} A ${tr - 8} ${tr - 8} 0 ${k1 > 0.5 ? 1 : 0} 1 ${F1(TX + (tr - 8) * Math.sin(k1 * 2 * Math.PI * 0.9999))} ${F1(TY - (tr - 8) * Math.cos(k1 * 2 * Math.PI * 0.9999))} Z" fill="${C.blueUi}" opacity="0.6"/>`;
        d += `<line x1="${TX}" y1="${TY}" x2="${F1(TX + (tr - 14) * Math.sin(k1 * 2 * Math.PI))}" y2="${F1(TY - (tr - 14) * Math.cos(k1 * 2 * Math.PI))}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><rect x="${TX - 14}" y="${TY - tr - 24}" width="28" height="20" rx="5" fill="${C.ink}"/>`;
        d += ctext(TX, TY + 116, '1ぷん', { size: 48, w: 900 });
        d += g(ctext(DX, 740, '1かいと はんぶん', { size: 60, w: 900, fill: C.red }), { o: prog(t, mid(1, 0.55), 0.4) });
      } else {
        const n = Math.min(10, Math.floor(k2 * 10) + (k2 > 0 ? 1 : 0));
        d += g(`<circle r="84" fill="#fff" stroke="${C.ochre}" stroke-width="10"/>` + ctext(0, 4, String(Math.max(1, n)), { size: 90, w: 900, fill: C.ochre }), { x: 960, y: 330 });
        d += ctext(960, 452, 'かぞえる', { size: 40, w: 900 });
        d += g(ctext(DX, 740, '10 かぞえて 4ぶんの1かい', { size: 54, w: 900, fill: C.red }), { o: prog(t, mid(2, 0.5), 0.4) });
      }
      out += g(d, { o: dO });
    }
    return out;
  },
});

// 6. らせんの はね
SCENES.push({
  id: 'blades',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e2 = cueE(2);
    let out = roomBg() + topBadge();
    const X = 760, Y = 490, S = 2.2;
    const cut = prog(t, c1 - 0.2, 0.9);
    // はねの うごき：まえへ → うしろへ
    const h = (e2 - c2) / 2, k = t - c2;
    const ph = k <= 0 ? 0 : k < h ? k * 0.32 : h * 0.32 - (Math.min(k, 2 * h + 1.5) - h) * 0.32;
    const dir = k <= 0.2 ? 0 : k < h ? 1 : -1;
    let extra = '';
    if (k > 0) for (let i = 0; i < 5; i++) {
      const u = ((((i * 84 + ph * 150) % 420) + 420) % 420) - 210;
      extra += `<circle cx="${F1(u)}" cy="${F1(drR(u) * 0.66)}" r="15" fill="${MX.con}" stroke="${MX.conDk}" stroke-width="4"/>`;
    }
    if (dir) extra += g(arrow2(-110 * dir, -8, 110 * dir, -8, dir > 0 ? C.accent : C.red, 14), { o: 0.95 });
    out += g(cut < 1 ? drumOut(t / 7, 'bo') : '', { x: X, y: Y, s: S, r: 12 }) + g(drumCut(ph, 'bc', { fillv: 200, extra }), { x: X, y: Y, s: S, r: 12, o: cut });
    out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="18" paint-order="stroke"` }), { x: X, y: Y, o: win(t, c0 + 0.8, c1 - 0.3, 0.3) });
    const lO = win(t, c1 + 1.6, c2 - 0.3, 0.3);
    out += tag(X - 250, Y - 130, 420, 170, 'らせんの はね', lO, { col: MX.blade2, size: 52 });
    out += g(badge('2ほん', { fill: MX.blade2, size: 46 }), { x: 800, y: 170, o: lO });
    // ねじ
    const sO = win(t, c1 + 0.5, cue(3) - 0.4, 0.3);
    let sc = `<rect x="-26" y="-150" width="52" height="290" fill="#d5d9dd" stroke="${MX.frameDk}" stroke-width="6"/><path d="M -26 140 L 0 190 L 26 140 Z" fill="#d5d9dd" stroke="${MX.frameDk}" stroke-width="6" stroke-linejoin="round"/>`;
    for (let i = 0; i < 7; i++) sc += `<path d="M -38 ${-140 + i * 40} L 38 ${-112 + i * 40}" stroke="${MX.frameDk}" stroke-width="10" stroke-linecap="round"/>`;
    sc += `<rect x="-62" y="-196" width="124" height="48" rx="10" fill="#bcc3c9" stroke="${MX.frameDk}" stroke-width="6"/>` + ctext(0, 250, 'ねじ', { size: 50, w: 900 });
    out += g(sc, { x: 1640, y: 400, o: sO });
    out += g(ctext(X, 160, dir > 0 ? 'まえへ おくる' : 'うしろへ おくる', { size: 56, w: 900, fill: dir > 0 ? C.accent : C.red }), { o: dir ? 1 : 0 });
    out += kidShow('K', t, 1690, 800, { s: 0.7, start: cue(3) - 1.2, n: 0 });
    return out;
  },
});

// 7. はこぶ あいだは おくへ
SCENES.push({
  id: 'forward',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<rect width="1920" height="1080" fill="${MX.sky}"/><rect y="800" width="1920" height="280" fill="${MX.road}"/><rect y="800" width="1920" height="8" fill="${MX.roadDk}"/>` + topBadge();
    for (let i = -1; i < 9; i++) out += `<rect x="${F1(-((t * 240) % 260) + i * 260)}" y="960" width="130" height="12" fill="#e9e6dc" opacity="0.8"/>`;
    const X = 900, Y = 806, S = 1.45;
    const aO = prog(t, c0 + 1.0, 0.4);
    const extra = g(arrow2(-110, -62, 120, -62, C.accent, 14), { o: aO });
    out += truck(X, Y, S, { ph: t * 0.3, spin: t * 300, cut: 1, id: 'f', cutOpts: { mixT: t * 1.4, extra } });
    out += pop(badge('はこぶ とき', { fill: C.accent, size: 52, pad: 40 }), t, 0.4, 1660, 190);
    out += g(spinArrow(60, -1, C.accent, 12, -200, 20), { x: X + (-275) * S - 40, y: Y + (-282) * S, o: aO });
    out += tag(X + 60 * S, Y - 300 * S, 900, 190, 'おくへ（うんてんせきの ほう）', win(t, mid(0, 0.4), c1 - 0.2, 0.3), { col: C.accent, size: 46 });
    out += tag(X + 40 * S, Y - 170 * S, 940, 190, 'おくで かきまぜる', prog(t, c1 + 0.4, 0.3), { col: MX.blade2, size: 50 });
    return out;
  },
});

// 8. ぎゃくに まわして だす
SCENES.push({
  id: 'reverse',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${MX.sky}"/>` + cloud(1500, 170, 0.8) + `<rect y="800" width="1920" height="280" fill="${MX.dirt}"/><rect y="800" width="1920" height="8" fill="${MX.dirtDk}"/>` + topBadge();
    const X = 1080, Y = 806, S = 1.3;
    const rev = mid(1, 0.55);                                  // ここから ぎゃくまわし
    const ph = t < rev ? t * 0.25 : rev * 0.25 - (t - rev) * 0.3;
    const outK = prog(t, c2 + 0.8, D - c2 - 1.5);               // でて いく ぐあい
    const dirR = t > rev;
    let extra = '';
    if (t > c2) {
      for (let i = 0; i < 6; i++) { const u = ((((i * 70 + ph * 150) % 420) + 420) % 420) - 210; extra += `<circle cx="${F1(u)}" cy="${F1(drR(u) * 0.62)}" r="14" fill="${MX.con}" stroke="${MX.conDk}" stroke-width="4" opacity="${F1(1 - outK * 0.5)}"/>`; }
      extra += g(arrow2(110, -62, -120, -62, C.red, 14), { o: prog(t, c2 + 0.3, 0.4) });
    }
    const stream = prog(t, c3 - 0.6, 1.6);
    // かたわく
    const FX = 300, fill = eo(prog(t, c3 + 0.6, D - c3 - 1.6));
    out += `<rect x="${FX - 150}" y="${F1(800 - 84 * fill)}" width="300" height="${F1(84 * fill)}" fill="${MX.con}"/>`;
    out += `<rect x="${FX - 164}" y="690" width="16" height="116" fill="${MX.wood}" stroke="${MX.woodDk}" stroke-width="4"/><rect x="${FX + 148}" y="690" width="16" height="116" fill="${MX.wood}" stroke="${MX.woodDk}" stroke-width="4"/>`;
    // シュートの さきから おちる
    const CL = 300, CA = -38, ex = X + (-314 - CL * Math.cos(38 * Math.PI / 180)) * S, ey = Y + (-258 + CL * Math.sin(38 * Math.PI / 180)) * S;
    if (stream > 0.62) out += `<rect x="${F1(ex - 4)}" y="${F1(ey - 14)}" width="22" height="${F1((800 - 84 * fill - ey + 14) * clamp((stream - 0.62) / 0.3))}" rx="10" fill="${MX.con}"/>`;
    out += truck(X, Y, S, { ph, cut: 1, id: 'r', chute: [CL, CA], stream, t, cutOpts: { mixT: t, fillv: lerp(20, 96, outK), extra } });
    out += g(spinArrow(60, dirR ? 1 : -1, dirR ? C.red : C.accent, 12, -200, 20), { x: X + (-275) * S - 40, y: Y + (-282) * S });
    out += pop(badge('げんばに ついたら', { fill: C.blueUi, size: 50, pad: 40 }), t, 0.4, 1500, 190, { end: c1 - 0.2 });
    out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre, extra: `stroke="${MX.sky}" stroke-width="16" paint-order="stroke"` }), { x: 420, y: 420, o: win(t, c0 + 1.6, c1 - 0.2, 0.3) });
    // かたむけない
    const tO = win(t, c1 + 0.2, rev + 0.2, 0.3);
    if (tO > 0) out += g(card(430, 300) + g(drumOut(0, 'rt'), { x: 0, y: -30, s: 0.62, r: 12 - 34 * eio(prog(t, c1 + 0.5, 0.9)) }) + cross(0, -30, 1.1) + ctext(0, 110, 'かたむけない', { size: 40, w: 900, fill: C.red }), { x: 1620, y: 290, o: tO });
    out += pop(badge('ぎゃくに まわす', { fill: C.red, size: 54, pad: 44 }), t, rev, 1500, 190, { end: c3 - 0.3 });
    out += tag(X + (-314 - 150 * 0.79) * S, Y + (-258 + 150 * 0.62) * S, 760, 300, 'シュート', prog(t, c3 + 1.6, 0.3), { col: MX.frameDk, size: 52 });
    out += g(ctext(FX, 650, 'かたわく', { size: 40, w: 900, fill: MX.woodDk }), { o: prog(t, c3 + 2.4, 0.3) });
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
      const CX = 960, CY = 330, NX = -590, L1 = 'なかみが わかれないように、まぜて いるから', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const Y = 620;
      a += pop(g(drumCut(0, 'l1', { sep: 1, blades: 0 }), { s: 0.9, r: 12 }) + ctext(0, 170, 'とめると わかれる', { size: 38, w: 900, fill: C.red }), t, 1.8, 560, Y);
      a += g(arrow2(850, Y, 990, Y, C.ochre, 16), { o: prog(t, 2.3, 0.4) });
      a += pop(g(drumCut(0, 'l2', { mixT: t, blades: 0 }), { s: 0.9, r: 12 }) + g(spinArrow(150, 1, C.accent, 14, -160, -40), { s: 0.9 }) + ctext(0, 170, 'まわすと まざった まま', { size: 38, w: 900, fill: C.accent }), t, 2.6, 1290, Y);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`, wr = g(warnIcon, { s: 0.62 });
      const items = [
        [dot(C.blueUi), 'ドラムの じや もようを めじるしに する', C.ink, cue(1)],
        [dot(C.accent), '10 かぞえる あいだに どれだけ まわる？', C.ink, cue(2)],
        [dot(C.ochre), 'ドレッシングは うえと したに わかれて いる？', C.ink, cue(3)],
        [wr, 'どうろに でないで、ほどうから みる', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 120, 320 + i * 110); });
      const PX = 1580, PY = 500, W = 500;
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(card(W, 500, { fill: MX.room }) + truck(30, 170, 0.56, { ph: t / 40, id: 'k1' }) + `<circle cx="-10" cy="30" r="74" fill="none" stroke="${C.red}" stroke-width="9"/>` + ctext(0, -180, 'もようを めじるしに', { size: 36, w: 900, fill: C.blueUi }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { const k = prog(t, cue(2) + 0.4, cueE(2) - cue(2) + 0.4); b += g(card(W, 500, { fill: MX.room }) + g(dial(130, -90 * k), { x: 0, y: 40 }) + ctext(0, -180, ['1、2、3…', '4、5、6…', '7、8、9…', '10！'][Math.min(3, Math.floor(k * 4))], { size: 50, w: 900, fill: C.ochre }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(card(W, 500, { fill: MX.room }) + `<rect x="-36" y="-196" width="72" height="50" rx="8" fill="${C.redUi}"/><path d="M -40 -150 L 40 -150 L 86 -70 L 86 150 Q 86 180 56 180 L -56 180 Q -86 180 -86 150 L -86 -70 Z" fill="#fff" stroke="${MX.frameDk}" stroke-width="7" stroke-linejoin="round"/><rect x="-80" y="-50" width="160" height="96" fill="${C.yellow}" opacity="0.85"/><path d="M -80 46 L 80 46 L 80 150 Q 80 174 56 174 L -56 174 Q -80 174 -80 150 Z" fill="#e7d7b6"/>` +
        tag(60, -6, 170, -110, 'うえ', 1, { col: C.ochre, size: 34 }) + tag(60, 110, 170, 110, 'した', 1, { col: MX.woodDk, size: 34 }), { x: PX - 40, y: PY + 10, o: p3 });
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(card(W, 500, { fill: MX.room }) + `<rect x="-250" y="150" width="500" height="60" fill="${MX.road}"/><rect x="60" y="130" width="190" height="24" fill="${MX.walk}" stroke="${MX.roadDk}" stroke-width="4"/>` + truck(-110, 152, 0.36, { ph: t / 40, id: 'k4' }) + `<line x1="60" y1="-70" x2="60" y2="150" stroke="${C.red}" stroke-width="8" stroke-dasharray="16 12"/>` +
        `<g transform="translate(160 132) scale(0.32)">${sister(NOW.t, { pose: 'pointL', eyes: 'open', mouth: 'smile', look: [-6, -2] })}</g>` + ctext(0, -190, 'ほどうから みる', { size: 38, w: 900, fill: C.red }), { x: PX, y: PY, o: p4 });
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
    const pg = 'くわしくは サイトの「ミキサーしゃは なぜ まわって いるの？」へ ／ 出典は 概要欄に';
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
