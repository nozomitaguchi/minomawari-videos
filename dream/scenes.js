// みのまわり図鑑 動画「ねているとき、どうして夢を見るの？」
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
const TOPIC = 'ゆめ';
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
const DR = { night: '#1b2536', night2: '#2a3757', wood: '#b98a5e', woodD: '#8f6a45', sheet: '#fdf6e6', sheetD: '#e6dcc4', blanket: '#7fa3c9', blanketD: '#5f86b0', blanketL: '#a9c4e0',
  rem: '#f08a4b', purple: '#7a68c8', purpleSoft: '#e6e1f7', brain: '#f3b5b0', brainD: '#d98c86', dog: '#c98a4b', dogD: '#8f5a2b', dogL: '#e8bd8a' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const nightBg = (id = 'ng') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${DR.night}"/><stop offset="1" stop-color="${DR.night2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
const HEADCLIP = `<clipPath id="hcS"><rect x="-120" y="-480" width="300" height="210"/></clipPath><clipPath id="hcB"><rect x="-120" y="-410" width="240" height="212"/></clipPath>`;
// 頭だけ（中心が 0,0）。ふとんから出ている顔に使う
function kidHead(who, t, o = {}) {
  const cy = who === 'S' ? 360 : 282, bob = who === 'S' ? Math.sin(t * 2.2) * 3 : Math.sin(t * 2.6 + 1) * 3;
  return `<g transform="translate(0 ${cy})"><g clip-path="url(#hc${who})"><g transform="translate(0 ${-bob})">${who === 'S' ? sister(t, o) : brother(t, o)}</g></g></g>`;
}
// 上から見たベッド（まくらが上）。頭の中心が 0,0
function bedTop(who, t, { eyes = 'closed', mouth = 'smile', look = [0, 0] } = {}) {
  const br = 1 + Math.sin(t * 1.6) * 0.025;
  let o = `<rect x="-240" y="-200" width="480" height="730" rx="34" fill="${DR.wood}"/><rect x="-240" y="-200" width="480" height="60" rx="30" fill="${DR.woodD}"/>`;
  o += `<rect x="-212" y="-150" width="424" height="660" rx="22" fill="${DR.sheet}" stroke="${DR.sheetD}" stroke-width="4"/>`;
  o += `<rect x="-176" y="-124" width="352" height="210" rx="56" fill="#fff" stroke="${DR.sheetD}" stroke-width="5"/>`;
  o += kidHead(who, t, { eyes, mouth, look });
  o += `<rect x="-212" y="72" width="424" height="438" rx="22" fill="${DR.blanket}"/>`;
  o += `<ellipse cx="0" cy="300" rx="${118 * br}" ry="${186 * br}" fill="${DR.blanketD}" opacity="0.35"/>`;
  o += `<rect x="-212" y="72" width="424" height="58" rx="22" fill="${DR.blanketL}"/>`;
  [[-130, 220], [120, 190], [-90, 400], [140, 380], [10, 460], [-160, 330]].forEach(([x, y], i) => { o += `<circle cx="${x}" cy="${y}" r="${i % 2 ? 9 : 12}" fill="#fff" opacity="0.5"/>`; });
  return o;
}
// ゆめの雲（中心 0,0）
function cloudShape(w, h, fill = '#fff', extra = '') {
  const P = [[0, 0, 0.40, 0.38], [-0.27, -0.10, 0.22, 0.30], [0.27, -0.08, 0.22, 0.32], [-0.08, -0.22, 0.24, 0.27], [0.12, -0.20, 0.20, 0.24], [0.12, 0.16, 0.28, 0.28], [-0.2, 0.16, 0.24, 0.27]];
  return `<g ${extra}>` + P.map(([x, y, rx, ry]) => `<ellipse cx="${x * w}" cy="${y * h}" rx="${rx * w}" ry="${ry * h}" fill="${fill}"/>`).join('') + '</g>';
}
const dreamCloud = (w, h, inner = '', fill = '#fff') => cloudShape(w, h, fill, 'filter="url(#shadow)"') + inner;
// 頭から雲へつづく小さな丸
function thinkDots(x1, y1, x2, y2, t, start, fill = '#fff') {
  let o = '';
  for (let i = 0; i < 3; i++) { const k = (i + 0.6) / 3.4; o += pop(`<circle r="${12 + i * 8}" fill="${fill}" filter="url(#shadow)"/>`, t, start + i * 0.15, lerp(x1, x2, k), lerp(y1, y2, k) - Math.sin(k * Math.PI) * 20, { d: 0.35 }); }
  return o;
}
// 雲の中の絵（角のまるい四角に切りぬく）
const pic = (id, w, h, inner) => `<clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h * 0.22}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const zzz = (x, y, t, o = 1, col = '#cfe0f5', s = 1) => o <= 0.01 ? '' : [0, 1, 2].map(i => { const u = (t * 0.4 + i / 3) % 1; return `<text x="${(x + u * 60 * s + Math.sin(u * 6 + i) * 8).toFixed(1)}" y="${(y - u * 90 * s).toFixed(1)}" font-size="${((30 + u * 34) * s).toFixed(1)}" font-weight="900" fill="${col}" opacity="${(o * Math.sin(Math.PI * u)).toFixed(2)}">Z</text>`; }).join('');
const moonIcon = (r, bg) => `<circle r="${r}" fill="#ffe08a"/><circle cx="${r * 0.42}" cy="${-r * 0.28}" r="${r * 0.86}" fill="${bg}"/>`;
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// 空を飛ぶ夢の絵（w×h の中）。おとうとは頭を進む向き（右）に向けて飛ぶ
function flyPic(id, w, h, t, who = 'B') {
  const x = -w * 0.32 + ((t * 0.12) % 1) * w * 0.5;
  let o = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#8cc8f2"/>`;
  o += cloud(-w * 0.2 - t * 14 % 60, -h * 0.22, w / 900, '#fff') + cloud(w * 0.3 - t * 9 % 60, h * 0.26, w / 1100, '#fff', 0.9);
  o += `<path d="M ${-w / 2} ${h * 0.42} Q 0 ${h * 0.3} ${w / 2} ${h * 0.44} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z" fill="#7fc07a"/>`;
  o += `<g transform="translate(${x} ${Math.sin(t * 2) * h * 0.04}) rotate(78) scale(${h / 760})">${(who === 'S' ? sister : brother)(t, { pose: 'cheer', eyes: 'smile', mouth: 'open' })}</g>`;
  return pic(id, w, h, o);
}
// 知らない場所の夢の絵
function landPic(id, w, h, t) {
  let o = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#f6d9ee"/>`;
  o += `<circle cx="${w * 0.3}" cy="${-h * 0.25}" r="${h * 0.12}" fill="#fff3b8"/>`;
  o += `<path d="M ${-w / 2} ${h * 0.2} Q ${-w * 0.2} ${-h * 0.2} ${w * 0.05} ${h * 0.2} T ${w / 2} ${h * 0.1} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z" fill="#b8a4e8"/>`;
  o += `<path d="M ${-w / 2} ${h * 0.34} Q 0 ${h * 0.2} ${w / 2} ${h * 0.36} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z" fill="#8fd6c4"/>`;
  [[-0.33, 0.2, 1], [0.34, 0.24, 0.8], [0.12, 0.12, 0.6]].forEach(([x, y, s]) => { o += `<g transform="translate(${x * w} ${y * h}) scale(${s * h / 300})"><rect x="-8" y="-50" width="16" height="50" rx="6" fill="#fff6e0"/><path d="M -44 -46 Q 0 -110 44 -46 Z" fill="#f08a8a"/><circle cx="-14" cy="-66" r="6" fill="#fff"/><circle cx="12" cy="-74" r="5" fill="#fff"/></g>`; });
  o += `<g transform="translate(${-w * 0.06} ${h * 0.44}) scale(${h / 700})">${brother(t, { pose: 'stand', eyes: 'wide', mouth: 'o', look: [Math.sin(t * 2.5) * 8, -3] })}</g>`;
  return pic(id, w, h, o);
}
// めざまし時計（中心 0,0）
function alarmClock(t, ring = 0) {
  const sh = ring ? Math.sin(t * 60) * 5 : 0;
  let o = `<g transform="rotate(${sh})">`;
  o += `<path d="M -60 84 L -84 118 M 60 84 L 84 118" stroke="${C.ink}" stroke-width="14" stroke-linecap="round"/>`;
  o += `<circle cx="-66" cy="-92" r="38" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6"/><circle cx="66" cy="-92" r="38" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6"/>`;
  o += `<path d="M 0 -104 L 0 -134" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="-138" r="12" fill="${C.ink}"/>`;
  o += `<circle r="106" fill="${C.red}" stroke="${C.ink}" stroke-width="6"/><circle r="82" fill="#fff"/>`;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; o += `<circle cx="${Math.sin(a) * 68}" cy="${-Math.cos(a) * 68}" r="${i % 3 ? 3 : 6}" fill="${C.ink}"/>`; }
  o += `<path d="M 0 0 L 0 -52 M 0 0 L -34 20" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><circle r="8" fill="${C.ink}"/></g>`;
  if (ring) [-1, 1].forEach(sd => [0, 1, 2].forEach(i => { const a = (-58 + i * 26) * Math.PI / 180, r1 = 150 + Math.sin(t * 20 + i) * 6, r2 = r1 + 34; o += `<line x1="${sd * Math.cos(a) * r1}" y1="${Math.sin(a) * r1 - 30}" x2="${sd * Math.cos(a) * r2}" y2="${Math.sin(a) * r2 - 30}" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round"/>`; }));
  return o;
}
// 脳（中心 0,0）。glow: 光る場所 [[x, y, r], ...]
function brain(t, glow = [], go = 1) {
  let o = `<path d="M -118 14 C -140 -52 -86 -104 -24 -94 C 22 -124 96 -102 110 -50 C 148 -28 136 44 94 58 C 62 92 -10 86 -32 64 C -74 82 -124 62 -118 14 Z" fill="${DR.brain}" stroke="${DR.brainD}" stroke-width="8" stroke-linejoin="round"/>`;
  o += `<path d="M -24 -94 C -40 -60 -10 -44 -30 -14 M 40 -98 C 30 -64 64 -52 50 -22 M -84 -40 C -60 -30 -66 -4 -90 6 M 100 -10 C 76 -4 80 24 56 30 M -40 30 C -20 18 0 34 20 22" fill="none" stroke="${DR.brainD}" stroke-width="7" stroke-linecap="round"/>`;
  glow.forEach(([x, y, r], i) => { const p = 0.65 + 0.35 * Math.sin(t * 5 + i * 1.7); o += `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${C.yellow}" opacity="${0.5 * p * go}" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#fff6c2" opacity="${0.95 * go}"/>`; });
  return o;
}
const GLOW = [[-62, -30, 24], [36, -52, 20], [70, 14, 22], [-20, 30, 18]];
// 小さな絵（記憶のカード用）
const icBall = () => `<circle r="44" fill="#e8574a" stroke="${C.ink}" stroke-width="5"/><path d="M -44 0 Q 0 -30 44 0 M -30 -32 Q 0 4 -18 40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
const icFish = () => `<path d="M -50 0 Q -10 -40 34 0 Q -10 40 -50 0 Z" fill="#4aa3df" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M 30 0 L 58 -26 L 58 26 Z" fill="#4aa3df" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><circle cx="-26" cy="-6" r="6" fill="${C.ink}"/>`;
const icApple = () => `<path d="M 0 -26 C -50 -50 -62 20 -28 44 Q 0 56 28 44 C 62 20 50 -50 0 -26 Z" fill="#7cc04f" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M 0 -26 Q 2 -46 14 -54" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
// 顔（きもち）
function moodFace(kind) {
  const col = { scared: '#bcd3f2', angry: '#f4a08f', sad: '#c9d4e6' }[kind];
  let o = `<circle r="74" fill="${col}" stroke="${C.ink}" stroke-width="6"/>`;
  if (kind === 'scared') o += `<circle cx="-26" cy="-12" r="15" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="26" cy="-12" r="15" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="-26" cy="-10" r="5" fill="${C.ink}"/><circle cx="26" cy="-10" r="5" fill="${C.ink}"/><path d="M -22 36 q 7 -12 14 0 q 7 12 14 0 q 7 -12 14 0" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M -46 -40 L -22 -44 M 46 -40 L 22 -44" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
  if (kind === 'angry') o += `<path d="M -48 -36 L -14 -20 M 48 -36 L 14 -20" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><circle cx="-26" cy="-4" r="8" fill="${C.ink}"/><circle cx="26" cy="-4" r="8" fill="${C.ink}"/><path d="M -24 42 Q 0 22 24 42" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  if (kind === 'sad') o += `<path d="M -40 -8 Q -26 4 -12 -8 M 12 -8 Q 26 4 40 -8" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M -20 44 Q 0 28 20 44" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><path d="M 34 6 C 44 22 46 30 34 34 C 22 30 24 22 34 6 Z" fill="#5aa7ea"/><path d="M -46 -30 L -20 -36 M 46 -30 L 20 -36" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
  return o;
}
// ねている犬（左向き、中心は体のまん中）
function dogSleep(t, { growl = 0 } = {}) {
  const br = 1 + Math.sin(t * 1.8) * 0.03, tw2 = growl ? Math.sin(t * 22) * 4 : 0;
  let o = `<ellipse cx="10" cy="78" rx="380" ry="74" fill="#c9d9ee" stroke="#9fb6d4" stroke-width="6"/>`;
  o += `<path d="M 232 -30 Q 330 -60 318 ${-130 + Math.sin(t * 2) * 6}" fill="none" stroke="${DR.dog}" stroke-width="34" stroke-linecap="round"/>`;
  o += `<g transform="translate(40 60) scale(1 ${br}) translate(-40 -60)"><ellipse cx="40" cy="-14" rx="236" ry="108" fill="${DR.dog}"/></g>`;
  o += `<ellipse cx="196" cy="42" rx="96" ry="52" fill="${DR.dogD}" opacity="0.55"/>`;
  o += `<ellipse cx="${-140 + tw2}" cy="74" rx="78" ry="26" fill="${DR.dogL}" stroke="${DR.dogD}" stroke-width="4"/><ellipse cx="${-60 - tw2}" cy="88" rx="70" ry="24" fill="${DR.dogL}" stroke="${DR.dogD}" stroke-width="4"/>`;
  o += `<g transform="translate(-210 ${-6 + tw2 * 0.4})"><ellipse rx="112" ry="90" fill="${DR.dog}"/><ellipse cx="-92" cy="32" rx="74" ry="50" fill="${DR.dogL}"/><ellipse cx="-154" cy="14" rx="18" ry="14" fill="${C.ink}"/>` +
    `<path d="M -150 44 Q -110 ${growl ? 66 : 56} -70 50" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M -64 -16 Q -46 -2 -28 -16" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M 10 -82 C 70 -96 112 -40 96 30 C 70 40 40 10 22 -30 Z" fill="${DR.dogD}"/></g>`;
  return o;
}

// 1. つかみ：ねむっていると、夢を見る
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    let out = nightBg('ngh') + stars(3, 40) + HEADCLIP;
    // まど
    out += `<g transform="translate(1640 250)"><rect x="-150" y="-150" width="300" height="300" rx="20" fill="#3a4c78" stroke="#8f6a45" stroke-width="16"/>${g(moonIcon(52, '#3a4c78'), { x: 20, y: -20 })}<path d="M 0 -150 L 0 150 M -150 0 L 150 0" stroke="#8f6a45" stroke-width="10"/></g>`;
    out += `<ellipse cx="420" cy="800" rx="420" ry="60" fill="#141c2b" opacity="0.5"/>`;
    out += g(bedTop('B', NOW.t), { x: 420, y: 330, s: 0.78 });
    out += zzz(530, 250, NOW.t, 1 - prog(t, cue(1) - 0.3, 0.4));
    // 夢の雲
    const c0 = cue(1) - 0.2, ck = prog(t, c0, 0.5);
    if (ck > 0) {
      out += thinkDots(520, 250, 760, 300, t, c0);
      const half = cue(1) + (cueE(1) - cue(1)) * 0.36, k2 = prog(t, half, 0.6), q = prog(t, cue(3) + 0.2, 0.5);
      let inner = g(flyPic('hp1', 520, 300, NOW.t), { o: 1 - k2 }) + g(landPic('hp2', 520, 300, NOW.t), { o: k2 * (1 - q) });
      inner += g(text(0, 10, '？', { size: 230, w: 900, fill: DR.purple }), { o: q, s: lerp(0.7, 1, eo(q)) });
      out += pop(dreamCloud(860, 560, inner), t, c0 + 0.3, 1120, 400);
      out += g(badge('そらを とぶ', { fill: C.blueUi, size: 40 }), { x: 1120, y: 690, o: win(t, cue(1) + 0.6, half, 0.3) });
      out += g(badge('しらない ばしょ', { fill: DR.purple, size: 40 }), { x: 1120, y: 690, o: win(t, half + 0.3, cueE(1) + 0.4, 0.3) });
    }
    out += kidShow('S', t, 1730, 1040, { s: 0.5, start: cue(2) - 0.5, n: 0, side: 'left' });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ねている とき、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${DR.purple}">夢</tspan>を 見るの？</text>`, { x: 960, y: 610, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = cloudShape(260, 170, DR.purpleSoft) + g(moonIcon(30, DR.purpleSoft), { x: -30, y: -6 }) + sparkle(50, -20, 22) + sparkle(84, 24, 12);
      out += pop(ic, t, t0 + 1.8, 960, 810);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'ゆめを おぼえて いるのは？', { size: 80, w: 900 }), t, 0.3, 860, 215);
    const opts = [['①', 'めざましで おきた とき'], ['②', 'しぜんに ゆっくり おきた とき'], ['③', 'おひるねから おきた とき']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.8)">${brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 夢ってなに：ねているあいだの考え。ほとんどは目で見る場面
SCENES.push({
  id: 'what',
  draw(t) {
    let out = paperBg() + topBadge() + HEADCLIP;
    out += g(bedTop('B', NOW.t), { x: 330, y: 330, s: 0.66 });
    out += thinkDots(420, 260, 640, 300, t, 0.5);
    const sw = Math.floor(Math.max(0, t - 0.8) / 4.2) % 2, sk = clamp(((Math.max(0, t - 0.8) % 4.2)) / 0.5);
    const inner = sw === 0 ? g(landPic('wp2', 500, 290, NOW.t), { o: 1 - sk }) + g(flyPic('wp1', 500, 290, NOW.t), { o: sk }) : g(flyPic('wp1', 500, 290, NOW.t), { o: 1 - sk }) + g(landPic('wp2', 500, 290, NOW.t), { o: sk });
    out += pop(dreamCloud(820, 540, inner, DR.purpleSoft), t, 0.7, 1060, 370);
    const half = cue(0) + (cueE(0) - cue(0)) * 0.45;
    const aO = 1 - prog(t, cue(1) - 0.4, 0.4);
    if (aO > 0) {
      out += g(pop(badge('ねて いる あいだの かんがえ', { fill: DR.purple, size: 46 }), t, cue(0) + 1.0, 1000, 670) +
        pop(text(0, 0, 'おきた ときに おもいだせる もの', { size: 50, w: 900 }), t, half, 1000, 752), { o: aO });
    }
    // 目で見る場面
    const bO = prog(t, cue(1) - 0.1, 0.4);
    if (bO > 0) {
      out += g(pop(eyeIcon(0.5), t, cue(1), 620, 680) + pop(text(0, 2, 'ほとんどは めで みる ばめん', { size: 56, w: 900, anchor: 'start' }), t, cue(1) + 0.3, 710, 680), { o: bO });
      const its = [['おと', `<ellipse cx="-6" cy="14" rx="12" ry="9" fill="${C.muted}"/><path d="M 5 14 L 5 -20 L 22 -12" fill="none" stroke="${C.muted}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`],
        ['あじ', `<path d="M -18 -14 Q 0 -2 18 -14" fill="none" stroke="${C.muted}" stroke-width="6" stroke-linecap="round"/><path d="M -10 -8 Q -12 20 0 20 Q 12 20 10 -8 Z" fill="#e59a9a"/>`],
        ['におい', `<path d="M 4 -20 Q -14 8 -8 14 Q 2 22 12 12" fill="none" stroke="${C.muted}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`]];
      its.forEach(([s, ic], i) => {
        out += pop(`<circle r="36" fill="#ebe5d6"/>` + ic + text(50, 2, s, { size: 44, w: 900, anchor: 'start', fill: C.muted }), t, cue(2) + 0.2 + i * 0.75, 560 + i * 250, 782);
      });
      out += pop(badge('めったに ない', { fill: C.muted, size: 40 }), t, cue(2) + 2.6, 1440, 782);
    }
    return out;
  },
});

// 4. レム睡眠：まぶたの下で目がすばやく動く。一晩に5回ほど
SCENES.push({
  id: 'rem', night: true,
  draw(t) {
    let out = nightBg('ngr') + stars(9, 50) + topBadge(true) + HEADCLIP;
    const aO = 1 - prog(t, cue(3) - 0.6, 0.5);
    if (aO > 0) {
      // 顔のアップ
      const mv = prog(t, cue(0) + 1.6, 0.5), dx = Math.sin(t * 10) * 54 * mv + Math.sin(t * 23) * 10 * mv;
      let f = `<clipPath id="fc"><circle r="310"/></clipPath><circle r="322" fill="#fff"/><g clip-path="url(#fc)"><rect x="-320" y="-320" width="640" height="640" fill="${CH.skin}"/>`;
      f += `<path d="M -330 -150 Q -200 -330 0 -300 Q 200 -330 330 -150 L 330 -330 L -330 -330 Z" fill="${CH.hairB}"/><path d="M -330 -150 Q -250 -180 -200 -230 Q -120 -170 -40 -240 Q 60 -170 150 -236 Q 220 -180 330 -150 L 330 -330 L -330 -330 Z" fill="${CH.hairB}"/>`;
      [-1, 1].forEach(sd => {
        const ex = sd * 150, ey = 0;
        f += `<path d="M ${ex - 70} ${ey - 96} Q ${ex} ${ey - 120} ${ex + 70} ${ey - 96}" fill="none" stroke="${CH.line}" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
        f += `<clipPath id="lid${sd}"><ellipse cx="${ex}" cy="${ey}" rx="108" ry="60"/></clipPath><ellipse cx="${ex}" cy="${ey}" rx="108" ry="60" fill="${CH.skinShade}"/>`;
        f += `<g clip-path="url(#lid${sd})"><circle cx="${ex + dx}" cy="${ey + 4}" r="46" fill="#dfa888"/><circle cx="${ex + dx - 12}" cy="${ey - 10}" r="16" fill="#f2cdb4" opacity="0.8"/></g>`;
        f += `<path d="M ${ex - 108} ${ey + 4} Q ${ex} ${ey + 74} ${ex + 108} ${ey + 4}" fill="none" stroke="${CH.line}" stroke-width="11" stroke-linecap="round"/>`;
        [-60, -20, 20, 60].forEach(lx => { f += `<line x1="${ex + lx}" y1="${ey + 46 - Math.abs(lx) * 0.22}" x2="${ex + lx * 1.12}" y2="${ey + 70 - Math.abs(lx) * 0.22}" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`; });
        f += `<circle cx="${ex + sd * 60}" cy="180" r="50" fill="${CH.cheek}" opacity="0.6"/>`;
        if (mv > 0) f += g(`<path d="M -66 0 L 66 0 M -46 -18 L -66 0 L -46 18 M 46 -18 L 66 0 L 46 18" fill="none" stroke="${DR.rem}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x: ex, y: -150, o: mv });
      });
      f += `<path d="M -12 110 Q 0 124 12 110" fill="none" stroke="${CH.skinShade}" stroke-width="9" stroke-linecap="round"/><path d="M -40 230 Q 0 256 40 230" fill="none" stroke="${CH.line}" stroke-width="10" stroke-linecap="round"/></g>`;
      let a = pop(f, t, 0.3, 880, 425);
      a += g(text(0, 0, 'まぶたの したで めが すばやく うごく', { size: 52, w: 900, fill: '#fff' }), { x: 880, y: 792, o: win(t, cue(0) + 1.8, cue(2) - 0.2, 0.3) });
      a += pop(badge('レムすいみん', { fill: DR.rem, size: 60, pad: 46 }), t, cue(1) + 0.3, 1160, 120);
      const cO = prog(t, cue(2) - 0.1, 0.4);
      if (cO > 0) {
        a += pop(card(520, 330) + g(cloudShape(210, 130, DR.purpleSoft) + sparkle(-20, -6, 22) + sparkle(30, 10, 14), { y: -76 }) + text(0, 44, 'ここで おきると', { size: 44, w: 900 }) + text(0, 108, 'ゆめを おもいだしやすい', { size: 40, w: 900, fill: DR.purple }), t, cue(2), 1560, 450);
        a += g(text(0, 0, 'レムすいみんの ときに おきると…', { size: 52, w: 900, fill: '#fff' }), { x: 880, y: 792, o: cO });
      }
      out += g(a, { o: aO });
    }
    // 一晩の帯
    const bO = prog(t, cue(3) - 0.3, 0.5);
    if (bO > 0) {
      const X0 = 300, W = 1320, Y = 410;
      let b = g(text(0, 0, 'ひとばんの ねむり', { size: 56, w: 900, fill: '#fff' }), { x: 960, y: 175 });
      b += `<rect x="${X0}" y="${Y - 44}" width="${W}" height="88" rx="44" fill="#40527c"/>`;
      b += g(moonIcon(46, DR.night), { x: 190, y: Y - 6 }) + text(190, Y + 86, 'よる', { size: 40, w: 900, fill: '#dfe7f7' });
      b += sunDisc(1740, Y, 40, 0.2, { glow: 0.6 }) + text(1740, Y + 86, 'あさ', { size: 40, w: 900, fill: '#dfe7f7' });
      const dr = prog(t, cue(5) + 0.4, 0.4);
      for (let i = 0; i < 5; i++) {
        const cx = X0 + W * (i + 0.62) / 5.1, st = cue(3) + 1.0 + i * 0.5;
        b += pop(`<rect x="-62" y="-44" width="124" height="88" rx="30" fill="${DR.rem}"/>` + [-1, 1].map(sd => `<path d="M ${sd * 26 - 16} -4 Q ${sd * 26} 12 ${sd * 26 + 16} -4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`).join(''), t, st, cx, Y);
        b += pop(`<circle r="34" fill="#fff"/>` + text(0, 3, i + 1, { size: 44, w: 900, fill: DR.rem }), t, st + 0.15, cx, Y + 100);
        if (dr > 0) b += pop(cloudShape(170, 112, '#fff') + sparkle(-14, -6, 18, 1, DR.purple) + sparkle(22, 8, 11, 1, DR.purple), t, cue(5) + 0.4 + i * 0.35, cx, Y - 130 + Math.sin(NOW.t * 2 + i) * 5);
      }
      b += g(`<rect x="-24" y="-18" width="48" height="36" rx="14" fill="${DR.rem}"/>` + text(40, 2, 'レムすいみん', { size: 40, w: 900, fill: '#fff', anchor: 'start' }), { x: 420, y: 610, o: prog(t, cue(3) + 0.8, 0.4) });
      b += g(text(0, 0, 'ひとばんに 5かい ほど', { size: 62, w: 900, fill: '#ffd9a8' }), { x: 1180, y: 610, o: win(t, cue(3) + 2.6, cue(5) + 0.3, 0.3) });
      b += g(text(0, 0, 'ゆめも 5かい くらい？', { size: 62, w: 900, fill: '#fff' }), { x: 1180, y: 610, o: prog(t, cue(5) + 2.4, 0.4) });
      out += g(b, { o: bO });
      out += kidShow('B', t, 170, 1050, { s: 0.5, start: cue(4) - 0.5, n: 0, side: 'right' });
    }
    return out;
  },
});

// 5. 目ざましで起きると覚えていやすい。1957年の実験
SCENES.push({
  id: 'alarm',
  draw(t) {
    let out = paperBg() + topBadge() + HEADCLIP;
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    const ringS = cue(0) + (cueE(0) - cue(0)) * 0.42, wake = ringS + 0.9;
    if (aO > 0) {
      const up = t > wake;
      let a = g(bedTop('S', NOW.t, { eyes: up ? 'wide' : 'closed', mouth: up ? 'o' : 'smile' }), { x: 420, y: 330, s: 0.7 });
      a += zzz(520, 250, NOW.t, 1 - prog(t, ringS, 0.3), '#9db4d6');
      a += pop(alarmClock(NOW.t, t > ringS && t < ringS + 2.6 ? 1 : 0), t, 0.4, 860, 420, { s: 0.9 });
      a += g(text(0, 0, 'ジリリリ！', { size: 54, w: 900, fill: C.red }), { x: 860, y: 190, o: win(t, ringS, ringS + 2.6, 0.2), r: Math.sin(t * 30) * 3 });
      a += thinkDots(520, 250, 1020, 240, t, 0.5, DR.purpleSoft);
      a += pop(dreamCloud(640, 420, flyPic('ap1', 380, 220, NOW.t, 'S'), DR.purpleSoft), t, 0.6, 1420, 360);
      a += pop(badge('ゆめを おぼえて いる！', { fill: DR.purple, size: 48 }), t, wake + 0.5, 1420, 660);
      a += pop(text(0, 0, 'めざましで おきると…', { size: 56, w: 900 }), t, ringS - 0.2, 760, 760);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('1957ねんの じっけん', { fill: C.ochre, size: 48, pad: 40 }), t, cue(1), 960, 180);
      b += g(text(0, 0, 'おこして、ゆめを はなした かいすうを かぞえた', { size: 40, w: 700, fill: C.muted }), { x: 960, y: 268, o: prog(t, cue(1) + 0.8, 0.4) });
      const X = 180, W = 820;
      const row = (y, label, col, frac, k, str, pct, lo) => {
        let r = `<rect x="-22" y="-22" width="44" height="44" rx="14" fill="${col}"/>` + text(40, 2, label, { size: 46, w: 900, anchor: 'start' });
        r += `<rect x="0" y="50" width="${W}" height="64" rx="32" fill="#ebe5d6"/><rect x="0" y="50" width="${Math.max(W * frac * k, 0.001)}" height="64" rx="${Math.min(32, W * frac * k / 2)}" fill="${col}"/>`;
        r += g(text(0, 84, str, { size: 50, w: 900, anchor: 'start', fill: col }) + text(0, 146, pct, { size: 38, w: 700, anchor: 'start', fill: C.muted }), { x: W + 36, o: lo });
        return g(r, { x: X, y });
      };
      const k1 = eo(prog(t, cue(1) + 4.4, 1.2)), k2 = eo(prog(t, cue(2) + 2.6, 1.0));
      b += g(row(390, 'レムすいみんの ときに おこす', DR.rem, 152 / 191, k1, '191かいの うち 152かい', '（80％）', prog(t, cue(1) + 5.0, 0.4)), { o: prog(t, cue(1) + 1.2, 0.4) });
      b += g(row(620, 'レムすいみんで ない ときに おこす', C.blueUi, 11 / 160, k2, '160かいの うち 11かい だけ', '（6.9％）', prog(t, cue(2) + 3.0, 0.4)), { o: prog(t, cue(2), 0.4) });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 脳のはたらきから夢を当てる研究。最近の記憶がまざる？
SCENES.push({
  id: 'mix',
  draw(t) {
    let out = paperBg() + topBadge() + HEADCLIP;
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      let a = '';
      // 左：ねているときの脳
      a += pop(card(640, 470) + g(brain(NOW.t, GLOW, prog(t, 1.4, 0.6)), { y: -40, s: 1.15 }) + text(0, 170, 'ねて いる ときの のう', { size: 44, w: 900 }), t, 0.4, 480, 440);
      a += g(g(kidHead('B', NOW.t, { eyes: 'closed' }), { s: 0.5 }) + zzz(40, -40, NOW.t, 1, '#9db4d6', 0.7), { x: 230, y: 270, o: prog(t, 0.8, 0.4) });
      // 右：写真を見たときの脳
      const rO = prog(t, cue(1) - 0.1, 0.4);
      if (rO > 0) {
        a += pop(card(640, 470) + g(brain(NOW.t, GLOW, 1), { y: -40, s: 1.15 }) + text(0, 170, 'しゃしんを みた ときの のう', { size: 44, w: 900 }), t, cue(1), 1440, 440);
        const ph = `<rect x="-70" y="-56" width="140" height="112" rx="10" fill="#fff" stroke="${C.ink}" stroke-width="5"/><rect x="-58" y="-44" width="116" height="76" fill="#bfe0f2"/>` + g(house(0, 30, 0.42), {});
        a += pop(ph, t, cue(1) + 0.5, 1690, 270, { s: 1 });
        const mO = prog(t, cue(1) + 2.6, 0.4);
        a += g(`<path d="M -110 0 L 110 0 M -86 -22 L -110 0 L -86 22 M 86 -22 L 110 0 L 86 22" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + text(0, -60, 'くらべる', { size: 46, w: 900, fill: C.ochre }), { x: 960, y: 440, o: mO });
        // 6割
        const six = cue(1) + (cueE(1) - cue(1)) * 0.5;
        for (let i = 0; i < 10; i++) a += pop(`<circle r="26" fill="${i < 6 ? DR.purple : '#e0dacb'}"/>` + (i < 6 ? `<path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : ''), t, six + i * 0.09, 420 + i * 66, 770);
        a += pop(text(0, 2, 'やく 6わりで あたった', { size: 56, w: 900, anchor: 'start', fill: DR.purple }), t, six + 0.9, 1080, 770);
      }
      out += g(a, { o: aO });
    }
    // まざる
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = g(text(0, 0, 'さいきんの きおく', { size: 46, w: 900 }), { x: 300, y: 170, o: prog(t, cue(2), 0.4) });
      const ICS = [icBall, icFish, icApple], CX = 1000, CY = 410;
      ICS.forEach((ic, i) => { b += pop(card(230, 150) + g(ic(), { s: 0.9, o: 0.25 }), t, cue(2) + 0.1 + i * 0.2, 300, 300 + i * 180); });
      b += pop(dreamCloud(900, 600, '', DR.purpleSoft), t, cue(2) + 0.5, CX, CY);
      ICS.forEach((ic, i) => {
        const st = cue(2) + 1.3 + i * 0.7, k = eio(prog(t, st, 1.0));
        if (prog(t, cue(2) + 0.1 + i * 0.2, 0.3) <= 0) return;
        const a = NOW.t * 1.6 + i * 2.09, rr = 110;
        const tx = CX + Math.cos(a) * rr * 1.5, ty = CY + Math.sin(a) * rr * 0.7;
        const x = lerp(300, tx, k), y = lerp(300 + i * 180, ty, k) - Math.sin(k * Math.PI) * 120;
        b += g(ic(), { x, y, s: lerp(0.9, 1.5, k), r: k * (Math.sin(NOW.t * 2 + i) * 25), o: prog(t, cue(2) + 0.3 + i * 0.2, 0.3) });
      });
      const sO = prog(t, cue(2) + 3.6, 0.4);
      b += sparkle(CX - 250, CY - 130, 26, sO * (0.6 + 0.4 * Math.sin(NOW.t * 6))) + sparkle(CX + 270, CY - 90, 20, sO * (0.6 + 0.4 * Math.sin(NOW.t * 5 + 1))) + sparkle(CX + 200, CY + 150, 16, sO);
      b += pop(badge('まざって ふしぎな ゆめに？', { fill: DR.purple, size: 46 }), t, cue(2) + 3.8, CX - 80, 748);
      out += g(b, { o: bO });
      out += kidShow('S', t, 1780, 1050, { s: 0.48, start: cue(3) - 0.5, n: 0, side: 'left' });
    }
    return out;
  },
});

// 7. なぜ見るのかは、まだ決まっていない
SCENES.push({
  id: 'why',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうして ゆめを みるの？', { size: 76, w: 900 }), t, cue(0), 960, 200);
    const up = eio(prog(t, cue(2) - 0.5, 0.7));
    const q0 = 1 - prog(t, cue(1) - 0.3, 0.4);
    if (q0 > 0) out += g(pop(dreamCloud(520, 340, text(0, 6, '？', { size: 170, w: 900, fill: DR.purple }), DR.purpleSoft), t, cue(0) + 0.6, 960, 500), { o: q0 });
    // こわい・おこる・かなしい
    const L1 = cueE(1) - cue(1), kinds = [['scared', 'こわい', 0.3], ['angry', 'おこる', 0.55], ['sad', 'かなしい', 0.75]];
    let fc = '';
    kinds.forEach(([kd, s, f], i) => {
      fc += pop(cloudShape(330, 240, DR.purpleSoft) + g(moodFace(kd), { y: -6, s: 0.95 }) + text(0, 150, s, { size: 50, w: 900 }), t, cue(1) + L1 * f - 0.3, (i - 1) * 420, 0);
    });
    fc += g(text(0, -190, 'ゆめの おおくは…', { size: 46, w: 900, fill: C.muted }), { o: prog(t, cue(1) + 0.4, 0.4) * (1 - up) });
    out += g(fc, { x: 960, y: lerp(520, 400, up), s: lerp(1, 0.7, up) });
    // 2つの考え
    const mk = (title, icon) => card(760, 190) + g(icon, { x: -290 }) + text(-222, 2, title, { size: 42, w: 900, anchor: 'start' });
    const heart = `<path d="M 0 30 C -60 -10 -44 -56 -16 -52 Q 0 -50 0 -32 Q 0 -50 16 -52 C 44 -56 60 -10 0 30 Z" fill="#ef7d8e" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`;
    const shield = `<path d="M 0 -50 L 44 -34 L 40 10 Q 30 40 0 52 Q -30 40 -40 10 L -44 -34 Z" fill="#7fb0e0" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M -16 0 l 12 12 l 22 -26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += pop(mk('きもちを せいりする？', heart), t, cue(2) + 0.6, 520, 660);
    out += pop(mk('こわい ことの れんしゅう？', shield), t, cue(3) + 0.6, 1400, 660);
    out += pop(badge('どれも まだ きまった こたえでは ない', { fill: C.ochre, size: 46, pad: 40 }), t, cue(4) + 0.8, 960, 812);
    return out;
  },
});

// 8. 犬も夢を見る？
SCENES.push({
  id: 'dog',
  draw(t) {
    let out = paperBg() + `<rect x="0" y="700" width="1920" height="380" fill="#efe4cf"/>` + topBadge();
    const gr = win(t, cue(0) + 3.0, cueE(0) + 0.4, 0.2) > 0.5;
    out += pop(dogSleep(NOW.t, { growl: gr ? 1 : 0 }), t, 0.2, 700, 560, { d: 0.4 });
    out += zzz(460, 420, NOW.t, 1, '#9db4d6');
    out += pop(badge('レムすいみん', { fill: DR.rem, size: 50, pad: 40 }), t, cue(0) + 1.2, 420, 220);
    const L0 = cueE(0) - cue(0);
    out += pop(text(0, 0, 'うぅ…', { size: 70, w: 900, fill: C.redUi }), t, cue(0) + L0 * 0.55, 220, 470, { end: cue(1) + 0.2 });
    out += pop(text(0, 0, 'わふっ', { size: 56, w: 900, fill: C.redUi }), t, cue(0) + L0 * 0.8, 200, 650, { end: cue(1) + 0.2 });
    const c0 = cue(1) - 0.2;
    out += thinkDots(600, 420, 1080, 330, t, c0, DR.purpleSoft);
    const bone = `<g transform="rotate(-20)"><rect x="-70" y="-16" width="140" height="32" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="5"/>${[[-72, -16], [-72, 16], [72, -16], [72, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`).join('')}<rect x="-68" y="-13" width="136" height="26" fill="#fff"/></g>`;
    out += pop(dreamCloud(600, 400, g(bone, { x: -70, y: 0 }) + text(150, 10, '？', { size: 150, w: 900, fill: DR.purple }), DR.purpleSoft), t, c0 + 0.3, 1400, 320);
    out += pop(text(0, 0, 'どうぶつも ゆめを みて いるのかも', { size: 44, w: 900 }), t, cue(1) + 1.6, 1490, 590);
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'めざましで おきた とき', { size: 60, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['めが うごく レムすいみん', DR.rem], ['おきると おもいだす', DR.purple], ['わけは まだ なぞ', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const note = `<rect x="-44" y="-54" width="88" height="108" rx="8" fill="#fff" stroke="${C.ink}" stroke-width="6"/>${[-26, -4, 18].map(y => `<line x1="-24" y1="${y}" x2="26" y2="${y}" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`).join('')}${[-36, -12, 12, 36].map(y => `<circle cx="-44" cy="${y}" r="7" fill="${C.ink}"/>`).join('')}`;
      const pen = `<g transform="rotate(40)"><rect x="-12" y="-56" width="24" height="84" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/><path d="M -12 28 L 0 58 L 12 28 Z" fill="#f2d2ae" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="-12" y="-70" width="24" height="16" fill="#e59a9a" stroke="${C.ink}" stroke-width="5"/></g>`;
      const items = [
        [note, 'まくらもとに ノートと えんぴつを おく', C.ink],
        [pen, 'おきて すぐ、ゆめを えか 1ぎょうで かく', C.ink],
        [g(alarmClock(0, 0), { s: 0.42 }), 'めざましの ひと、しぜんに おきた ひで くらべる', C.ink],
        [warnIcon(0.95), 'よふかしは しない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(100, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 330 + i * 130);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1600, 300, { s: 0.75 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「ゆめ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
