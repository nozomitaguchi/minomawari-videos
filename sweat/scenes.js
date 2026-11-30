// みのまわり図鑑 動画「あせは、どうして でるの？」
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
const TOPIC = 'あせ';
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
// みのまわり図鑑 動画「あせは、どうして でるの？」（あせ）
// 出どころ：everyday-trivia trivia/sweat-why.md（絵の見本：assets/figures-sweat.js、メモ：ideas/notes/sweat.md）
// 色の約束：あせ＝水色のしずく、熱＝オレンジの波の矢印、水蒸気＝灰色の点線のゆげ、血＝赤、塩＝白い四角、脳・神経の合図＝むらさき

// ---------- あせの道具 ----------
const SW = {
  sweat: '#7cc8f4', sweatDk: '#2f86c8', sweatLt: '#d9effc',
  heat: '#f08a24', heatDk: '#c4640a', heatLt: '#ffd9ae',
  vapor: '#8e9ba8', vaporLt: '#c9d3dc',
  blood: '#ea5a4e', bloodDk: '#b52a1a', bloodLt: '#f9c4bd',
  salt: '#ffffff', saltLn: '#6f7c88',
  nerve: '#9a6cf0', nerveDk: '#5e3bb8', nerveLt: '#e5daff',
  skin: '#f6d6bd', skinSh: '#ecc0a2', skinLn: '#d9a888',
  epi: '#f8dcc8', epiLn: '#e6ae98', der: '#f7cbc0', derDk: '#e39a8b',
  tube: '#fff6e2', tubeLn: '#c79a4e',
  brain: '#f7b9c4', brainDk: '#d77f93', body: '#fdeee2', bodyLn: '#e0b497',
  cold: '#4f9ee0', coldDk: '#2f6fb0', coldLt: '#d9ecfa',
};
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
// ひんやりの きらきら
const coolMarks = (x, y, t, o = 1, R = 1) => o <= 0.01 ? '' : [[-150, -70], [150, -90], [-120, 60], [170, 30], [0, -170]].map(([dx, dy], i) => sparkle(x + dx * R, y + dy * R + Math.sin(t * 3 + i) * 6, (20 + (i % 2) * 8) * R, o * (0.6 + 0.4 * Math.sin(t * 4 + i * 1.7)), SW.cold)).join('');

// あせの しずく（とがった方が 上。まるい ところの まん中あたりが x, y）
const drop = (x, y, r, o = 1, col = SW.sweat) => o <= 0.01 || r <= 0.5 ? '' :
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity="${clamp(o)}"><path d="M 0 ${-1.7 * r} Q ${0.95 * r} ${-0.45 * r} ${r} ${0.25 * r} A ${r} ${r} 0 1 1 ${-r} ${0.25 * r} Q ${-0.95 * r} ${-0.45 * r} 0 ${-1.7 * r} Z" fill="${col}" stroke="${SW.sweatDk}" stroke-width="${Math.max(2, r * 0.14)}" stroke-linejoin="round"/><ellipse cx="${-0.38 * r}" cy="${0.2 * r}" rx="${0.18 * r}" ry="${0.32 * r}" fill="#fff" opacity="0.8"/></g>`;
// 肌の 上に のった あせ（下の 線が y）
const bead = (x, y, r, o = 1) => o <= 0.01 || r <= 0.5 ? '' :
  `<g opacity="${clamp(o)}"><path d="M ${x - r} ${y} A ${r} ${r * 0.82} 0 0 1 ${x + r} ${y} Z" fill="${SW.sweat}" stroke="${SW.sweatDk}" stroke-width="${Math.max(2, r * 0.1)}" stroke-linejoin="round"/><ellipse cx="${x - r * 0.42}" cy="${y - r * 0.44}" rx="${r * 0.2}" ry="${r * 0.11}" fill="#fff" opacity="0.85" transform="rotate(-28 ${x - r * 0.42} ${y - r * 0.44})"/></g>`;
// 熱（オレンジの 波の 矢印。下 y0 → 上 y1）
function heatUp(x, y0, y1, t, o = 1, { w = 12, amp = 16, col = SW.heat } = {}) {
  if (o <= 0.01 || y0 - y1 < 40) return '';
  const n = 24, L = y0 - y1; let d = '';
  for (let i = 0; i <= n; i++) { const k = i / n, yy = y0 - (L - w * 2.2) * k, xx = x + Math.sin(k * L / 30 - t * 5) * amp * Math.min(1, (1 - k) * 4); d += (i ? ' L ' : 'M ') + xx.toFixed(1) + ' ' + yy.toFixed(1); }
  return g(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="M ${x} ${y1} L ${x - w * 1.8} ${y1 + w * 2.6} L ${x + w * 1.8} ${y1 + w * 2.6} Z" fill="${col}" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`, { o });
}
// 体の 中に こもった 熱（その場で ゆれる 小さな 波）
function heatIn(x, y, t, o = 1, len = 70) {
  if (o <= 0.01) return ''; let d = '';
  for (let i = 0; i <= 12; i++) { const k = i / 12; d += (i ? ' L ' : 'M ') + (x - len / 2 + len * k).toFixed(1) + ' ' + (y + Math.sin(k * 9 + t * 6) * 9).toFixed(1); }
  return `<path d="${d}" fill="none" stroke="${SW.heat}" stroke-width="9" stroke-linecap="round" opacity="${clamp(o)}"/>`;
}
// ゆげ（水蒸気。灰色の 点線が 上へ）。lean: 風で 横に ながれる
function steam(x, y, t, o = 1, { h = 150, n = 3, sp = 34, lean = 0 } = {}) {
  if (o <= 0.01) return ''; let s = '';
  for (let j = 0; j < n; j++) {
    const xx = x + (j - (n - 1) / 2) * sp; let d = '';
    for (let i = 0; i <= 12; i++) { const k = i / 12; d += (i ? ' L ' : 'M ') + (xx + Math.sin(k * 5 + j * 2 + t * 2) * 12 * k + lean * k * k).toFixed(1) + ' ' + (y - h * k).toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="${SW.vapor}" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 19" stroke-dashoffset="${(-t * 50 - j * 7).toFixed(1)}"/>`;
  }
  return g(s, { o });
}
// 温度計（まるい ところの まん中が x, y。lv: 0〜1）
function thermo(x, y, h, lv, o = 1) {
  const col = mix('#4f9ee0', '#e8412c', clamp(lv)), hh = 24 + (h - 44) * clamp(lv);
  let s = `<rect x="-19" y="${-h}" width="38" height="${h}" rx="19" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle r="36" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="-13" y="${-h + 12}" width="26" height="${h - 12}" fill="#fff"/>`;
  s += `<rect x="-9" y="${-hh}" width="18" height="${hh}" rx="9" fill="${col}"/><circle r="25" fill="${col}"/><circle cx="-9" cy="-8" r="7" fill="#fff" opacity="0.6"/>`;
  for (let i = 1; i <= 4; i++) s += `<line x1="19" y1="${-36 - (h - 60) * i / 4}" x2="34" y2="${-36 - (h - 60) * i / 4}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
  return g(s, { x, y, o });
}
// 肌を 切った ところ（上の 線が y）
function skinBlock(x0, x1, y, h, epi = 60) {
  return `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="${SW.der}"/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="${epi}" fill="${SW.epi}"/>` +
    `<line x1="${x0}" y1="${y + epi}" x2="${x1}" y2="${y + epi}" stroke="${SW.epiLn}" stroke-width="4" stroke-dasharray="26 14"/><line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${SW.skinLn}" stroke-width="8"/>`;
}
// 道（折れ線）の 道具
const _seg = P => P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1]));
const mkPath = P => { const L = _seg(P); return { P, L, T: L.reduce((a, b) => a + b, 0) }; };
function pathAt(G, s) {
  s = Math.max(0, Math.min(G.T - 0.01, s));
  for (let i = 0; i < G.L.length; i++) { if (s <= G.L[i]) { const k = s / G.L[i], a = G.P[i], b = G.P[i + 1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; } s -= G.L[i]; }
  return [...G.P[G.P.length - 1], 0];
}
const qb = (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, m = 1 - u; return [m * m * a[0] + 2 * m * u * c[0] + u * u * b[0], m * m * a[1] + 2 * m * u * c[1] + u * u * b[1]]; });
const poly = P => 'M ' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
// 汗腺（ぐるぐる巻いた 管 → 出口へ のびる 管）。exitDeg: うずの 終わりの 向き、rest: そのあとの 道
function mkGland(cx, cy, R, exitDeg, rest, turns = 2.6) {
  const P = [], N = 80, a1 = exitDeg * Math.PI / 180, a0 = a1 - turns * Math.PI * 2;
  for (let i = 0; i <= N; i++) { const k = i / N, a = lerp(a0, a1, k), r = R * (0.1 + 0.9 * k); P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  const G = mkPath([...P, ...rest]); G.coil = mkPath(P).T; return G;
}
// fill: 管の 中の あせ（0〜1。うずの まん中から）
function glandTube(G, { fill = 0, w = 30, o = 1 } = {}) {
  const d = poly(G.P);
  return g(`<path d="${d}" fill="none" stroke="${SW.tubeLn}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${SW.tube}" stroke-width="${w - 10}" stroke-linecap="round" stroke-linejoin="round"/>` +
    (fill > 0.001 ? `<path d="${d}" fill="none" stroke="${SW.sweat}" stroke-width="${w - 17}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${(G.T * clamp(fill)).toFixed(1)} ${(G.T + 20).toFixed(1)}"/>` : ''), { o });
}
// キャラクターの 顔の あせ（k: 0〜1。少しずつ たれる）
function kidSweat(who, x, y, s, t, k = 1) {
  if (k <= 0.01) return '';
  const [, r, hc] = KID_HEAD[who], cy = y - hc * s, R = r * s; let o = '';
  [[-0.86, -0.12, 0], [0.88, -0.02, 0.37], [-0.34, -0.56, 0.71], [0.46, -0.5, 0.18]].forEach(([dx, dy, ph]) => {
    const f = (t * 0.3 + ph) % 1;
    o += drop(x + dx * R, cy + dy * R + f * R * 0.3, R * 0.15 * (0.55 + 0.45 * Math.min(1, f * 4)), k * Math.min(1, (1 - f) * 3.5));
  });
  return o;
}
// 脳（まん中が 0,0）
const BRAIN = (() => {
  const B = [[-84, -30, 52], [-36, -62, 54], [28, -64, 56], [84, -34, 52], [104, 14, 44], [-104, 14, 44], [-56, 34, 52], [0, 40, 56], [58, 34, 52], [0, -10, 70]];
  let s = B.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${SW.brainDk}"/>`).join('') + B.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SW.brain}"/>`).join('');
  s += `<path d="M -96 -8 q 30 -24 54 0 t 54 0 M -30 -74 q -14 34 12 52 M 40 -80 q 22 30 -4 58 M -70 52 q 24 -24 52 -4 M 30 60 q 16 -30 52 -22 M 60 -16 q 26 -10 46 8" fill="none" stroke="${SW.brainDk}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
})();
// うちわ（もつ ところの 下が 0,0。上に ひろがる）
const fan = () => `<rect x="-10" y="-120" width="20" height="120" rx="10" fill="#b98a55" stroke="#8a6238" stroke-width="4"/><path d="M 0 -96 C -70 -96 -150 -130 -150 -200 C -150 -262 -80 -290 0 -290 C 80 -290 150 -262 150 -200 C 150 -130 70 -96 0 -96 Z" fill="#fff" stroke="${SW.coldDk}" stroke-width="8" stroke-linejoin="round"/>` +
  `<path d="M 0 -100 L 0 -284 M 0 -100 L -70 -274 M 0 -100 L 70 -274 M 0 -100 L -128 -236 M 0 -100 L 128 -236" stroke="${SW.coldLt}" stroke-width="5" stroke-linecap="round"/><path d="M -138 -190 q 34 -30 69 0 t 69 0 t 69 0 t 69 0" fill="none" stroke="${SW.cold}" stroke-width="12" stroke-linecap="round"/><path d="M -120 -150 q 30 -24 60 0 t 60 0 t 60 0 t 60 0" fill="none" stroke="${SW.sweat}" stroke-width="9" stroke-linecap="round"/>`;
// 風の 線（左 → 右へ ながれる）
function windLines(x0, x1, ys, t, o = 1, col = '#6fa3cc') {
  if (o <= 0.01) return ''; let s = '';
  ys.forEach((y, i) => {
    for (let j = 0; j < 2; j++) {
      const f = (t * 0.75 + i * 0.37 + j * 0.5) % 1, len = 200, xa = lerp(x0 - len, x1, f), xb = Math.min(x1, xa + len), xs = Math.max(x0, xa);
      if (xb - xs < 30) continue;
      s += `<path d="M ${xs.toFixed(1)} ${y} L ${xb.toFixed(1)} ${y} q 26 0 26 -18" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="${Math.min(1, f * 5, (1 - f) * 5).toFixed(2)}"/>`;
    }
  });
  return g(s, { o });
}
// うで（横から。上の 線が y）
const armSide = (x0, x1, y, h = 170) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="${h / 2}" fill="${SW.skin}"/><path d="M ${x0 + h / 2} ${y + h - 16} L ${x1 - h / 2} ${y + h - 16}" stroke="${SW.skinSh}" stroke-width="10" stroke-linecap="round" opacity="0.6"/>`;
// てのひら（まん中が 0,0。ゆびが 上）
const PALM = (() => {
  const ln = `fill="${SW.skin}" stroke="${SW.skinLn}" stroke-width="7" stroke-linejoin="round"`;
  let s = `<rect x="-150" y="-40" width="64" height="170" rx="32" transform="rotate(-38 -118 90)" ${ln}/>`;
  [[-84, -250, 190], [-28, -280, 220], [28, -268, 208], [84, -226, 170]].forEach(([x, y, h]) => { s += `<rect x="${x - 25}" y="${y}" width="50" height="${h}" rx="25" ${ln}/>`; });
  s += `<rect x="-116" y="-96" width="232" height="250" rx="70" ${ln}/><rect x="-106" y="-70" width="212" height="60" fill="${SW.skin}"/>`;
  s += `<path d="M -80 -10 Q -10 -40 78 -24 M -84 44 Q -6 14 80 34 M -40 124 Q -52 60 -6 22" fill="none" stroke="${SW.skinLn}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
})();
// 足の うら（まん中が 0,0。ゆびが 上）
const SOLE = (() => {
  const ln = `fill="${SW.skin}" stroke="${SW.skinLn}" stroke-width="7" stroke-linejoin="round"`;
  let s = `<path d="M -70 -120 C -100 -20 -84 60 -64 150 C -50 212 50 212 60 150 C 76 60 104 -30 84 -120 C 60 -180 -44 -184 -70 -120 Z" ${ln}/>`;
  [[-62, -200, 34], [-12, -216, 28], [28, -208, 25], [62, -190, 22], [90, -164, 19]].forEach(([x, y, r]) => { s += `<circle cx="${x}" cy="${y}" r="${r}" ${ln}/>`; });
  return s;
})();
// きまった 場所の あせ（pts: [dx, dy, 大きさ]。k: 0〜1 で 1つずつ 出る）
const dropsAt = (pts, k, t) => pts.map(([dx, dy, r], i) => { const a = clamp(k * pts.length - i); return drop(dx, dy + Math.sin(t * 2 + i) * 2, r * back(a), a); }).join('');

// 1. つかみ：暑い日に 外で 遊ぶと、あせ びっしょり
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = skyRect('skh', 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * 0.25, r0 = 138 + Math.sin(t * 3 + i) * 8, r1 = r0 + 46; out += `<line x1="${1560 + Math.cos(a) * r0}" y1="${220 + Math.sin(a) * r0}" x2="${1560 + Math.cos(a) * r1}" y2="${220 + Math.sin(a) * r1}" stroke="#fff3b8" stroke-width="13" stroke-linecap="round" opacity="0.9"/>`; }
    out += sunDisc(1560, 220, 96, 0.12);
    out += cloud(1010 + t * 5, 190, 0.7) + cloud(260 + t * 4, 300, 0.55, '#fff', 0.85);
    out += `<path d="M 0 720 Q 480 670 960 708 T 1920 696 L 1920 1080 L 0 1080 Z" fill="#9ed694"/>`;
    out += tree(1730, 742, 1.5) + tree(120, 740, 1.1, '#4a9a55');
    out += `<path d="M 0 800 Q 620 750 1240 806 T 1920 790 L 1920 1080 L 0 1080 Z" fill="#7fc276"/>`;
    // ボール（はずんで 止まる）
    const bk = prog(t, 0.2, 3.2), bx = lerp(1500, 1230, eo(bk)), by = 806 - Math.abs(Math.sin(bk * Math.PI * 3.5)) * 150 * (1 - bk);
    out += `<ellipse cx="${bx}" cy="${842}" rx="${46 - (806 - by) * 0.1}" ry="9" fill="#3d311f" opacity="0.16"/><g transform="translate(${bx} ${by}) rotate(${-bk * 500})"><circle r="42" fill="#fff" stroke="${C.redUi}" stroke-width="7"/><path d="M -42 0 Q 0 -26 42 0 M -42 0 Q 0 26 42 0" fill="none" stroke="${C.redUi}" stroke-width="7"/></g>`;
    // 子どもたち
    const BXk = 600, SXk = 930, KY = 842, KS = 0.84;
    const sw = prog(t, cue(0) + 2.6, 1.2), wet = prog(t, cue(2) + 0.2, 1.0);
    out += kidShow('S', t, SXk, KY, { s: KS, start: 0.1, n: 1, bubble: false, eyes: sw > 0.5 ? 'closed' : null, mouth: sw > 0.5 ? 'open' : null });
    out += kidShow('B', t, BXk, KY, { s: KS, start: 0.3, n: 0, side: 'left' });
    // シャツの ぬれた ところ
    if (wet > 0) {
      out += `<g opacity="${0.42 * wet}"><ellipse cx="${BXk}" cy="${KY - 158 * KS}" rx="${34 * KS}" ry="${30 * KS}" fill="#8a2f24"/><ellipse cx="${BXk - 30 * KS}" cy="${KY - 128 * KS}" rx="${14 * KS}" ry="${12 * KS}" fill="#8a2f24"/><ellipse cx="${SXk}" cy="${KY - 214 * KS}" rx="${30 * KS}" ry="${34 * KS}" fill="#2c5a49"/><ellipse cx="${SXk + 34 * KS}" cy="${KY - 150 * KS}" rx="${14 * KS}" ry="${16 * KS}" fill="#2c5a49"/></g>`;
      out += tag(BXk - 20, KY - 150 * KS, 250, 600, 'シャツも びっしょり', prog(t, cue(2) + 0.9, 0.3), { col: SW.sweatDk, size: 44 });
    }
    out += kidSweat('B', BXk, KY, KS, t, sw) + kidSweat('S', SXk, KY, KS, t + 1.3, sw);
    out += lab(1290, 430, 'おでこや せなかに あせ', win(t, cue(0) + 3.2, cue(2) + 0.4, 0.3), { col: SW.sweatDk, size: 44 });
    // どうして？
    out += pop(text(0, 0, '？', { size: 230, w: 900, fill: '#fff', extra: `stroke="${SW.sweatDk}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.5, 1290, 360);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="136" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${SW.sweatDk}">あせ</tspan>は、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="136" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして でるの？</text>`, { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(drop(-110, 10, 34) + drop(0, -6, 48) + drop(110, 10, 34), t, t0 + 1.8, 960, 810);
    }
    return out;
  },
});

// 2. 予想（正解は 2番）
const OPTS = [['①', 'あせが でた とき'], ['②', 'あせが かわく とき'], ['③', 'あせが ぽたっと おちた とき']];
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'あせが からだを ひやすのは、いつ？', { size: 64, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(drop(0, 20, 62) + text(140, -70, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. あせは、かわく ときに 体の 熱を 持っていく（プールから 上がると ひんやり、と 同じ）
SCENES.push({
  id: 'evap',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const BXk = 400, KY = 842, KS = 1.12, hc = KY - KID_HEAD.B[2] * KS;
    const tE = cue(1) + 1.2;                       // かわきはじめ
    const dry = prog(t, tE, 5.0), cool = eio(prog(t, tE + 0.8, 4.6));
    const hot = eo(prog(t, 0.2, 1.6)) * (1 - 0.75 * cool);
    // 体の 熱（オレンジの 光）
    out += `<circle cx="${BXk}" cy="${KY - 250}" r="${300 + Math.sin(t * 3) * 10}" fill="${SW.heat}" opacity="${0.42 * hot}" filter="url(#glow)"/>`;
    out += kidShow('B', t, BXk, KY, { s: KS, start: 0, n: 0, bubble: false, eyes: cool > 0.6 ? 'smile' : (hot > 0.5 ? 'closed' : null), mouth: cool > 0.6 ? 'smile' : 'open' });
    [[-190, 0], [190, 0.9], [-150, 1.7], [150, 2.4]].forEach(([dx, ph], i) => { out += heatIn(BXk + dx, KY - 380 + (i % 2) * 150 + Math.sin(t * 2 + ph) * 8, t + ph, hot * 0.9, 64); });
    out += kidSweat('B', BXk, KY, KS, t, prog(t, cue(0) + 1.6, 1.0) * (1 - 0.6 * dry));
    out += thermo(760, 780, 330, lerp(lerp(0.5, 0.92, eo(prog(t, 0.2, 2.2))), 0.45, cool));
    out += lab(760, 372, cool > 0.6 ? 'ひえて きた' : 'あつい！', prog(t, 1.4, 0.3), { col: cool > 0.6 ? SW.coldDk : SW.heatDk, size: 40 });
    out += lab(1330, 230, 'あつく なりすぎない ように', win(t, cue(0) + 1.8, cue(1) - 0.2, 0.3), { col: SW.sweatDk, size: 46 });
    out += pop(drop(0, 0, 70), t, cue(0) + 1.8, 1330, 460, { end: cue(1) - 0.2 }) + g(ctext(1330, 590, 'あせが でる', { size: 50, w: 900, fill: SW.sweatDk }), { o: win(t, cue(0) + 2.2, cue(1) - 0.2, 0.3) });
    // 肌の 上を 大きく
    const zO = win(t, cue(1) - 0.2, cue(2) - 0.1, 0.4);
    if (zO > 0) {
      const ZX = 1340, ZY = 462, ZR = 310, SY = ZY + 100;
      let z = `<line x1="${BXk + 70}" y1="${hc - 40}" x2="${ZX - ZR * 0.86}" y2="${ZY - ZR * 0.5}" stroke="${C.muted}" stroke-width="4" stroke-dasharray="10 10"/><line x1="${BXk + 76}" y1="${hc + 20}" x2="${ZX - ZR * 0.86}" y2="${ZY + ZR * 0.5}" stroke="${C.muted}" stroke-width="4" stroke-dasharray="10 10"/>`;
      z += `<clipPath id="evz"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="#eef7fc" filter="url(#shadow)"/><g clip-path="url(#evz)">`;
      z += skinBlock(ZX - ZR, ZX + ZR, SY, 400);
      const hk = prog(t, tE, 0.6);
      [-180, 0, 180].forEach((dx, i) => {
        const x = ZX + dx, r = lerp(60, 20, eio(clamp(dry * 1.05 - i * 0.03)));
        z += heatIn(x, SY + 150 + (i % 2) * 40, t + i, 0.9 * (1 - 0.6 * cool), 80);
        z += heatUp(x, SY + 96, SY - 250 - (i % 2) * 30, t + i * 0.7, hk * (0.55 + 0.45 * Math.sin(t * 2 + i) ** 2));
        z += steam(x, SY - r * 0.8 - 8, t + i, hk * 0.95, { h: 170, n: 2, sp: 60 });
        z += bead(x, SY, r);
      });
      z += `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ink}" stroke-width="10"/>`;
      z += tag(ZX - 180 - 40, SY - 30, ZX - 300, ZY - 362, 'あせ', prog(t, cue(1) + 0.3, 0.3), { col: SW.sweatDk, size: 46 });
      z += tag(ZX + 34, SY - 190, ZX + 60, ZY - 366, 'からだの ねつ', prog(t, tE + 0.5, 0.3), { col: SW.heatDk, size: 46 });
      z += lab(ZX + 380, ZY + 210, 'はだ', prog(t, cue(1) + 0.3, 0.3), { col: C.muted, size: 40 });
      z += lab(ZX, ZY + ZR + 2, 'かわく ときに、ねつを もって いく', prog(t, tE + 2.4, 0.4), { col: SW.heatDk, size: 44 });
      out += g(z, { o: zO });
    }
    // プールから 上がると ひんやり
    const pO = prog(t, cue(2) - 0.1, 0.4);
    if (pO > 0) {
      const PX = 1340, PY = 470, W = 760, H = 560;
      let p = `<clipPath id="evp"><rect x="${PX - W / 2}" y="${PY - H / 2}" width="${W}" height="${H}" rx="36"/></clipPath><rect x="${PX - W / 2}" y="${PY - H / 2}" width="${W}" height="${H}" rx="36" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#evp)">`;
      p += `<rect x="${PX - W / 2}" y="${PY - H / 2}" width="${W}" height="${H}" fill="#cfeaf8"/>` + sunDisc(PX - 280, PY - 190, 44, 0.1, { glow: 0.6 });
      p += `<rect x="${PX - W / 2}" y="${PY + 130}" width="${W}" height="200" fill="#e9dcc3"/><rect x="${PX - W / 2}" y="${PY + 40}" width="${W * 0.5}" height="300" fill="#4fb0e4"/>`;
      for (let j = 0; j < 3; j++) p += `<path d="M ${PX - W / 2 + 20 + j * 120} ${PY + 96 + j * 44} q 30 ${-18 + Math.sin(t * 2 + j) * 5} 60 0 t 60 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
      p += `<path d="M ${PX - 60} ${PY + 180} L ${PX - 60} ${PY - 40} Q ${PX - 60} ${PY - 80} ${PX - 24} ${PY - 80} M ${PX + 10} ${PY + 180} L ${PX + 10} ${PY - 40} Q ${PX + 10} ${PY - 80} ${PX + 46} ${PY - 80} M ${PX - 60} ${PY + 30} L ${PX + 10} ${PY + 30} M ${PX - 60} ${PY + 100} L ${PX + 10} ${PY + 100}" fill="none" stroke="#9aa7b3" stroke-width="12" stroke-linecap="round"/>`;
      p += '</g>';
      out += g(p, { o: pO });
      const SXk = PX + 190, SYk = PY + 232, SS = 0.74;
      out += kidShow('S', t, SXk, SYk, { s: SS, start: cue(2) + 0.1, n: 1, enter: 'pop', bubble: false, eyes: 'smile', mouth: 'open' });
      const wk = prog(t, cue(2) + 0.6, 0.5);
      out += kidSweat('S', SXk, SYk, SS, t, wk) + [[-70, -150, 0], [72, -120, 0.4], [-52, -60, 0.7]].map(([dx, dy, ph]) => { const f = (t * 0.45 + ph) % 1; return drop(SXk + dx, SYk + dy + f * 60, 11, wk * (1 - f)); }).join('');
      out += coolMarks(SXk, SYk - 250, t, prog(t, cue(2) + 1.6, 0.4), 0.9);
      out += lab(PX - 170, PY - 60, 'ひんやり', prog(t, cue(2) + 1.8, 0.3), { col: SW.coldDk, size: 52 });
      out += lab(PX, PY - H / 2 + 2, 'プールから あがると…', prog(t, cue(2) + 0.2, 0.3), { col: SW.coldDk, size: 44 });
    }
    return out;
  },
});

// 4. 出るだけでは 冷やせない。かわく ことが だいじ
SCENES.push({
  id: 'only',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const W = 800, H = 560, CY = 500, emph = prog(t, cue(1) + 0.2, 0.5);
    const panel = (id, CX, dryOn, st) => {
      const k = dryOn ? eio(prog(t, st + 0.8, 4.2)) : 0, SY = CY + 90;
      let p = `<clipPath id="${id}"><rect x="${CX - W / 2}" y="${CY - H / 2}" width="${W}" height="${H}" rx="36"/></clipPath><rect x="${CX - W / 2}" y="${CY - H / 2}" width="${W}" height="${H}" rx="36" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#${id})"><rect x="${CX - W / 2}" y="${CY - H / 2}" width="${W}" height="${H}" fill="#eef7fc"/>`;
      p += skinBlock(CX - W / 2, CX + W / 2, SY, 300);
      [-230, -70, 90].forEach((dx, i) => {
        const x = CX + dx, r = lerp(54, 16, clamp(k * 1.05 - i * 0.03));
        p += heatIn(x, SY + 118 + (i % 2) * 34, t + i, 0.95 * (1 - 0.7 * k), 76);
        if (dryOn) p += heatUp(x, SY + 80, SY - 210 - (i % 2) * 26, t + i * 0.7, prog(t, st + 0.8, 0.5) * (0.55 + 0.45 * Math.sin(t * 2 + i) ** 2)) + steam(x, SY - r * 0.8 - 8, t + i, prog(t, st + 0.8, 0.5) * 0.95, { h: 150, n: 2, sp: 56 });
        p += bead(x, SY, r);
      });
      p += '</g>';
      p += thermo(CX + 290, SY + 120, 300, lerp(0.9, 0.42, k));
      return p;
    };
    // 左：出た だけ
    let L = panel('onl', 500, false, 0);
    L += lab(500, CY - H / 2 + 2, 'あせが でた だけ', 1, { col: SW.sweatDk, size: 46 });
    L += lab(350, CY - 110, 'ねつは からだの なか', prog(t, cue(0) + 1.6, 0.3), { col: SW.heatDk, size: 38 });
    L += g(ctext(500, CY + H / 2 + 54, 'ひえない', { size: 56, w: 900, fill: SW.heatDk }), { o: prog(t, cue(0) + 2.6, 0.3) });
    out += g(L, { o: prog(t, 0.2, 0.4) * (1 - 0.5 * emph) });
    // 右：かわく
    const st = cue(0) + 1.4;
    let R = panel('onr', 1420, true, st);
    R += lab(1420, CY - H / 2 + 2, 'あせが かわく', 1, { col: SW.coldDk, size: 46 });
    R += g(ctext(1420, CY + H / 2 + 54, 'ひんやり', { size: 56, w: 900, fill: SW.coldDk }), { o: prog(t, st + 3.4, 0.3) });
    R += coolMarks(1330, CY - 60, t, prog(t, st + 3.6, 0.4) * 0.9, 0.7);
    if (emph > 0) R += `<rect x="${1420 - W / 2 - 12}" y="${CY - H / 2 - 12}" width="${W + 24}" height="${H + 24}" rx="46" fill="none" stroke="${C.ochre}" stroke-width="10" opacity="${emph}"/>`;
    out += g(R, { o: prog(t, 0.5, 0.4) });
    out += pop(badge('かわく ことが だいじ', { fill: SW.coldDk, size: 52, pad: 44 }), t, cue(1) + 0.3, 1060, 110);
    return out;
  },
});

// 5. 合図は 脳の「温度の係」から、神経を 通って 肌へ
const NV1 = mkPath([[430, 318], [430, 520], [470, 600], [560, 636], [900, 636]]);   // 脳 → くび → かた → うで
const ZB = { x: 1420, y: 500, r: 300 }, ZSY = 380;                                   // 大きく した 肌（まる）と、肌の 上の 線
const ZG = mkGland(1500, 620, 96, 180, [[1404, 560], [1410, 500], [1398, 440], [1404, ZSY]], 2.4);
const NV2 = mkPath(qb([1130, 640], [1260, 760], [1404 + 4, 640]));                   // まるの 中の 神経 → 汗腺
function bigFig(t, { hot = 0, brainO = 0 } = {}) {
  const shapes = [
    `<rect x="250" y="548" width="360" height="700" rx="110"`,
    `<rect x="540" y="590" width="470" height="92" rx="46"`,
    `<circle cx="1010" cy="636" r="56"`,
    `<rect x="388" y="480" width="84" height="100"`,
    `<circle cx="430" cy="330" r="186"`, `<circle cx="246" cy="350" r="26"`, `<circle cx="614" cy="350" r="26"`,
  ];
  let s = shapes.map(p => `${p} fill="${SW.bodyLn}" stroke="${SW.bodyLn}" stroke-width="12"/>`).join('') + shapes.map(p => `${p} fill="${SW.body}"/>`).join('');
  if (hot > 0.01) s += `<circle cx="430" cy="700" r="${190 + Math.sin(t * 3) * 10}" fill="${SW.heat}" opacity="${0.5 * hot}" filter="url(#glow)"/>` + [[340, 660, 0], [520, 720, 1], [400, 790, 2]].map(([x, y, ph]) => heatIn(x, y, t + ph, hot, 70)).join('');
  // かお
  const ln = `stroke="${CH.line}" stroke-width="7" stroke-linecap="round" fill="none"`;
  s += `<circle cx="330" cy="436" r="22" fill="${CH.cheek}" opacity="${0.5 + 0.4 * hot}"/><circle cx="530" cy="436" r="22" fill="${CH.cheek}" opacity="${0.5 + 0.4 * hot}"/>`;
  s += `<ellipse cx="374" cy="408" rx="11" ry="14" fill="${CH.line}"/><ellipse cx="486" cy="408" rx="11" ry="14" fill="${CH.line}"/><circle cx="378" cy="402" r="4" fill="#fff"/><circle cx="490" cy="402" r="4" fill="#fff"/>`;
  s += hot > 0.5 ? `<ellipse cx="430" cy="458" rx="14" ry="11" fill="#8e3b33"/>` : `<path d="M 410 452 Q 430 468 450 452" ${ln}/>`;
  if (brainO > 0.01) s += g(BRAIN, { x: 430, y: 262, s: 0.92, o: brainO });
  return s;
}
SCENES.push({
  id: 'brain',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const hot = eo(prog(t, cue(1) - 0.2, 1.4)), brO = prog(t, cue(1) + 0.6, 0.6);
    const tN = cue(2) + 0.5, T1 = 1.5, T2 = 0.8, tArr = tN + T1 + T2;   // 合図が 出る／汗腺に とどく
    out += bigFig(t, { hot, brainO: brO });
    // 温度の係（脳の おく）
    const notice = prog(t, cue(1) + 2.6, 0.4);
    if (brO > 0) {
      out += `<circle cx="430" cy="312" r="${30 + 8 * Math.sin(t * 7) * notice}" fill="${SW.nerve}" opacity="${0.35 * brO}"/><circle cx="430" cy="312" r="19" fill="${SW.nerve}" stroke="${SW.nerveDk}" stroke-width="5" opacity="${brO}"/>`;
      out += tag(540, 220, 800, 150, 'のう', prog(t, cue(1) + 0.9, 0.3), { col: SW.brainDk, size: 46 });
      out += tag(446, 306, 850, 290, '「おんどの かかり」', prog(t, cue(1) + 1.8, 0.3), { col: SW.nerveDk, size: 46 });
      out += pop(text(0, 0, '！', { size: 120, w: 900, fill: SW.heatDk }), t, cue(1) + 2.8, 216, 200, { end: cue(2) + 0.3 });
      out += lab(430, 800, 'からだが あつい', win(t, cue(1) + 0.3, cue(2) + 0.2, 0.3), { col: SW.heatDk, size: 42 });
    }
    // 神経（むらさきの 点線）と 合図
    const nO = prog(t, cue(2) - 0.1, 0.5);
    if (nO > 0) {
      out += `<path d="${poly(NV1.P)}" fill="none" stroke="${SW.nerve}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 18" opacity="${nO}"/>`;
      out += tag(700, 636, 730, 760, 'しんけい', prog(t, cue(2) + 0.9, 0.3), { col: SW.nerveDk, size: 44 });
    }
    // 大きく した 肌
    const zO = prog(t, 0.5, 0.5);
    let z = `<line x1="900" y1="600" x2="${ZB.x - ZB.r * 0.8}" y2="${ZB.y - ZB.r * 0.6}" stroke="${C.muted}" stroke-width="4" stroke-dasharray="10 10"/><line x1="900" y1="672" x2="${ZB.x - ZB.r * 0.86}" y2="${ZB.y + ZB.r * 0.5}" stroke="${C.muted}" stroke-width="4" stroke-dasharray="10 10"/><circle cx="900" cy="636" r="34" fill="none" stroke="${C.ink}" stroke-width="6"/>`;
    z += `<clipPath id="brz"><circle cx="${ZB.x}" cy="${ZB.y}" r="${ZB.r}"/></clipPath><circle cx="${ZB.x}" cy="${ZB.y}" r="${ZB.r}" fill="#eef7fc" filter="url(#shadow)"/><g clip-path="url(#brz)">` + skinBlock(ZB.x - ZB.r, ZB.x + ZB.r, ZSY, 500);
    if (nO > 0) z += `<path d="${poly(NV2.P)}" fill="none" stroke="${SW.nerve}" stroke-width="9" stroke-linecap="round" stroke-dasharray="4 18" opacity="${nO}"/>`;
    const fillK = prog(t, tArr, 1.6);
    z += glandTube(ZG, { fill: fillK, w: 28 });
    // 出てきた あせ
    const out1 = prog(t, tArr + 1.5, 1.2);
    z += bead(1404, ZSY, 44 * eo(out1)) + bead(1404 - 150, ZSY, 30 * eo(prog(t, tArr + 2.6, 1.2))) + bead(1404 + 160, ZSY, 34 * eo(prog(t, tArr + 3.2, 1.2)));
    z += `</g><circle cx="${ZB.x}" cy="${ZB.y}" r="${ZB.r}" fill="none" stroke="${C.ink}" stroke-width="10"/>`;
    z += lab(ZB.x - 130, ZB.y - ZB.r + 10, 'はだの なか', 1, { col: C.muted, size: 40 });
    z += pop(text(0, 0, '？', { size: 104, w: 900, fill: C.ochre }), t, cue(0) + 1.2, 1500, 306, { end: cue(1) - 0.1 });
    z += lab(ZB.x, ZB.y + ZB.r + 6, 'あいずは どこから？', win(t, cue(0) + 0.8, cue(1) - 0.1, 0.3), { col: C.ink, size: 44 });
    out += g(z, { o: zO });
    // 合図の つぶ（脳 → うで → 汗腺）
    if (t >= tN) for (let k = 0; k < 9; k++) {
      const t0 = tN + k * 0.75, a = t - t0; if (a < 0 || t0 > cue(3) + 1.5) continue;
      let p = null;
      if (a < T1) p = pathAt(NV1, NV1.T * a / T1); else if (a < T1 + T2) p = pathAt(NV2, NV2.T * (a - T1) / T2);
      if (p) out += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="22" fill="${SW.nerve}" opacity="0.35"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="13" fill="${SW.nerve}" stroke="${SW.nerveDk}" stroke-width="4"/>`;
    }
    out += lab(ZB.x - 30, ZB.y + ZB.r + 6, '「あせを だして」', win(t, tN + 0.8, cue(3) - 0.2, 0.3), { col: SW.nerveDk, size: 46 });
    // 自分で「出ろ」と 思って 出して いるのでは ない
    const cO = prog(t, cue(3) + 0.2, 0.4);
    if (cO > 0) {
      let c = `<g filter="url(#shadow)"><ellipse cx="0" cy="0" rx="170" ry="84" fill="#fff"/><circle cx="-120" cy="-46" r="52" fill="#fff"/><circle cx="-30" cy="-76" r="60" fill="#fff"/><circle cx="74" cy="-62" r="56" fill="#fff"/><circle cx="-150" cy="96" r="20" fill="#fff"/><circle cx="-196" cy="134" r="12" fill="#fff"/></g>`;
      c += ctext(-10, -12, 'でろ〜！', { size: 62, w: 900, fill: C.ink });
      c += g(cross(0, 0, 0.62), { x: 176, y: -52, o: prog(t, cue(3) + 1.6, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(3) + 1.6, 0.3))) });
      out += g(c, { x: 880, y: 440, o: cO, s: lerp(0.85, 1, eo(cO)) });
      out += lab(ZB.x - 30, ZB.y + ZB.r + 6, 'じぶんで だして いるのでは ない', prog(t, cue(3) + 2.2, 0.3), { col: SW.nerveDk, size: 42 });
    }
    return out;
  },
});

// 6. 汗腺：ぐるぐる 巻いた 小さな 管。体じゅうに およそ300万個
const GSY = 420;                                                                      // 肌の 上の 線
const GG = mkGland(1400, 660, 120, 180, [[1272, 590], [1288, 530], [1272, 470], [1280, GSY]], 2.6);
const PERSON = { head: [0, -250, 80], torso: [-85, -175, 170, 260], armL: [-80, -140, -215, 5], armR: [80, -140, 215, 5], legL: [-42, 70, -58, 290], legR: [42, 70, 58, 290] };
const BDOTS = Array.from({ length: 150 }, (_, i) => {
  const p = rnd(i, 41), a = rnd(i, 42), b = rnd(i, 43), sd = rnd(i, 44) < 0.5 ? -1 : 1;
  if (p < 0.13) { const an = a * Math.PI * 2, rr = Math.sqrt(b) * 66; return [Math.cos(an) * rr, -250 + Math.sin(an) * rr]; }
  if (p < 0.47) return [-68 + a * 136, -160 + b * 232];
  if (p < 0.66) return [sd * lerp(88, 208, a) + (b - 0.5) * 30, lerp(-128, 0, a) + (b - 0.5) * 30];
  if (p < 0.88) return [sd * lerp(42, 58, a) + (b - 0.5) * 40, lerp(84, 282, a)];
  if (p < 0.94) return [sd * 225 + (a - 0.5) * 40, 18 + (b - 0.5) * 40];
  return [sd * 70 + (a - 0.5) * 60, 305 + (b - 0.5) * 24];
});
function personFig() {
  const P = PERSON, ln = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round"`;
  const lay = (c, e) => `<line x1="${P.armL[0]}" y1="${P.armL[1]}" x2="${P.armL[2]}" y2="${P.armL[3]}" ${ln(c, 56 + e)}/><line x1="${P.armR[0]}" y1="${P.armR[1]}" x2="${P.armR[2]}" y2="${P.armR[3]}" ${ln(c, 56 + e)}/>` +
    `<line x1="${P.legL[0]}" y1="${P.legL[1]}" x2="${P.legL[2]}" y2="${P.legL[3]}" ${ln(c, 64 + e)}/><line x1="${P.legR[0]}" y1="${P.legR[1]}" x2="${P.legR[2]}" y2="${P.legR[3]}" ${ln(c, 64 + e)}/>` +
    `<circle cx="-225" cy="18" r="${36 + e / 2}" fill="${c}"/><circle cx="225" cy="18" r="${36 + e / 2}" fill="${c}"/><ellipse cx="-70" cy="305" rx="${50 + e / 2}" ry="${26 + e / 2}" fill="${c}"/><ellipse cx="70" cy="305" rx="${50 + e / 2}" ry="${26 + e / 2}" fill="${c}"/>` +
    `<rect x="${P.torso[0] - e / 2}" y="${P.torso[1] - e / 2}" width="${P.torso[2] + e}" height="${P.torso[3] + e}" rx="${60 + e / 2}" fill="${c}"/><circle cx="0" cy="-250" r="${80 + e / 2}" fill="${c}"/>`;
  return lay(SW.bodyLn, 14) + lay(SW.body, 0) +
    `<circle cx="-28" cy="-256" r="8" fill="${CH.line}"/><circle cx="28" cy="-256" r="8" fill="${CH.line}"/><path d="M -16 -226 Q 0 -212 16 -226" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`;
}
SCENES.push({
  id: 'gland',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    const aO = 1 - prog(t, cue(2) - 0.5, 0.5);
    if (aO > 0) {
      let a = skinBlock(0, 1920, GSY, 700, 86);
      // 毛（毛穴は あせの 出口とは べつ）
      a += `<path d="M 372 690 Q 330 560 304 ${GSY}" fill="none" stroke="${SW.epi}" stroke-width="46" stroke-linecap="round"/><ellipse cx="376" cy="700" rx="40" ry="46" fill="${SW.epi}" stroke="${SW.epiLn}" stroke-width="5"/>`;
      a += `<path d="M 374 696 Q 330 560 304 ${GSY} Q 280 300 230 190" fill="none" stroke="${CH.hairB}" stroke-width="13" stroke-linecap="round"/>`;
      const fl = prog(t, cue(0) + 2.2, 2.6);
      a += glandTube(GG, { fill: fl, w: 34 });
      const ok = prog(t, cue(0) + 4.4, 1.4);
      a += bead(1280, GSY, 50 * eo(ok));
      a += tag(1504, 612, 1730, 566, 'かんせん', prog(t, cue(0) + 1.0, 0.3), { col: SW.tubeLn, size: 50 });
      a += g(ctext(1724, 644, 'ぐるぐる まいた くだ', { size: 36, w: 900, fill: SW.tubeLn }), { o: prog(t, cue(0) + 3.0, 0.3) });
      a += tag(1276, GSY + 8, 1010, 600, 'あせの でぐち', prog(t, cue(0) + 4.2, 0.3), { col: SW.sweatDk, size: 44 });
      a += tag(346, 600, 560, 700, 'け', prog(t, cue(0) + 4.8, 0.3), { col: C.muted, size: 44 });
      a += lab(700, GSY + 44, 'はだ', prog(t, 0.6, 0.3), { col: C.muted, size: 38 });
      out += g(a, { o: aO });
      out += g(topBadge(), { o: aO });
      out += g(kidShow('K', t, 1010, GSY - 2, { s: 0.74, start: cue(0) + 2.4, n: 0 }), { o: aO });
    }
    // 体じゅうに およそ300万個
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      const FX = 560, FY = 470, FS = 1.06, k = prog(t, cue(2) + 0.6, 3.2), nk = prog(t, cue(2) + 0.6, 1.4);
      let b = topBadge() + `<g transform="translate(${FX} ${FY}) scale(${FS})">${personFig()}`;
      BDOTS.forEach(([x, y], i) => { const a = clamp(k * BDOTS.length - i); if (a > 0) b += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${5.5 * back(a)}" fill="${SW.sweat}" stroke="${SW.sweatDk}" stroke-width="2"/>`; });
      b += '</g>';
      const n = Math.round(300 * eo(nk) / 10) * 10;
      b += g(ctext(1330, 250, 'からだじゅうに', { size: 60, w: 900 }), { o: prog(t, cue(2) + 0.3, 0.3) });
      b += g(`<text x="1330" y="420" font-size="160" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${SW.sweatDk}"><tspan font-size="74" fill="${C.ink}">やく </tspan>${n}<tspan font-size="96">まん</tspan></text>`, { o: prog(t, cue(2) + 0.6, 0.3) });
      b += g(ctext(1330, 540, '（と かんがえられて いる）', { size: 38, w: 700, fill: C.muted }), { o: prog(t, cue(2) + 3.6, 0.3) });
      const tk = cue(2) + 4.0;
      b += pop(badge('とくに おおい ところ', { fill: SW.sweatDk, size: 40 }), t, tk, 1330, 650);
      b += g(ctext(1330, 740, 'てのひら・あしの うら・わき', { size: 46, w: 900, fill: SW.sweatDk }), { o: prog(t, tk + 0.3, 0.3) });
      [[FX - 225 * FS, FY + 18 * FS, 54], [FX + 225 * FS, FY + 18 * FS, 54], [FX - 70 * FS, FY + 305 * FS, 60], [FX + 70 * FS, FY + 305 * FS, 60], [FX - 92 * FS, FY - 118 * FS, 34], [FX + 92 * FS, FY - 118 * FS, 34]].forEach(([x, y, r], i) => {
        const o = prog(t, tk + 0.2 + i * 0.12, 0.3); if (o > 0) b += `<circle cx="${x}" cy="${y}" r="${r + Math.sin(t * 5 + i) * 3}" fill="none" stroke="${C.ochre}" stroke-width="7" opacity="${o}"/>`;
      });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. あせの 材料は 血。塩を 体に 取りもどしてから、うすい あせに して 出す
const BSY = 250, BCX = 430, BCY = 590, BR = 140;
const BG = mkGland(BCX, BCY, BR, -90, [...qb([BCX + 60, BCY - BR], [760, BCY - BR - 6], [900, 520]).slice(1), ...qb([900, 520], [1040, 590], [1200, 500]).slice(1), ...qb([1200, 500], [1500, 520], [1500, 380]).slice(1), [1500, BSY]], 2.6);
const SALT_U = [0.2, 0.45, 0.7].map(v => BG.coil / BG.T + (1 - BG.coil / BG.T) * v);   // 塩を 取りもどす ところ（管の どのあたりか）
const saltSq = (x, y, s = 16, o = 1, r = 0) => o <= 0.01 ? '' : `<rect x="${(x - s / 2).toFixed(1)}" y="${(y - s / 2).toFixed(1)}" width="${s}" height="${s}" rx="3" fill="${SW.salt}" stroke="${SW.saltLn}" stroke-width="3.5" opacity="${clamp(o)}" transform="rotate(${r} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
SCENES.push({
  id: 'blood',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + skinBlock(0, 1920, BSY, 900, 70) + topBadge();
    const RR = BR + 62;
    // 血管（汗腺の まわりを ながれる）
    const vD = `M -20 500 C 100 500 150 540 ${BCX - RR} ${BCY} M ${BCX} ${BCY + RR} C ${BCX} 900 330 990 250 1100`;
    const ves = (c, w) => `<path d="${vD}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><circle cx="${BCX}" cy="${BCY}" r="${RR}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
    out += ves(SW.bloodDk, 44) + ves(SW.blood, 32);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - t * 0.5; out += `<ellipse cx="${BCX + Math.cos(a) * RR}" cy="${BCY + Math.sin(a) * RR}" rx="11" ry="8" fill="${SW.bloodDk}" opacity="0.55" transform="rotate(${a * 180 / Math.PI + 90} ${BCX + Math.cos(a) * RR} ${BCY + Math.sin(a) * RR})"/>`; }
    for (let i = 0; i < 3; i++) { const f = (t * 0.25 + i / 3) % 1, x = lerp(-20, BCX - RR, f), y = 500 + (BCY - 500) * f * f; out += `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${SW.bloodDk}" opacity="0.55"/>`; }
    // 汗腺
    const fl = prog(t, cue(0) + 2.0, 2.4) * BG.coil / BG.T + prog(t, cue(1) + 0.2, 2.6) * (1 - BG.coil / BG.T);
    out += glandTube(BG, { fill: fl, w: 40 });
    // 血から 水が 入る
    const wk = win(t, cue(0) + 1.4, cue(1) + 3.0, 0.4);
    if (wk > 0) for (let i = 0; i < 12; i++) {
      const f = (t * 0.6 + i / 12) % 1, a = i / 12 * Math.PI * 2 + 0.3, r = lerp(RR - 10, BR * 0.55, eo(f));
      out += `<circle cx="${BCX + Math.cos(a) * r}" cy="${BCY + Math.sin(a) * r}" r="9" fill="${SW.sweat}" stroke="${SW.sweatDk}" stroke-width="3" opacity="${wk * Math.min(1, f * 5, (1 - f) * 3)}"/>`;
    }
    // もとの あせ（塩が 多い）が 管を 通る。途中で 塩を 取りもどす
    const tS = cue(1) + 0.4, TT = 5.2, u0 = BG.coil / BG.T;
    if (t >= tS) for (let k = 0; k < 12; k++) {
      const t0 = tS + k * 0.95, a = t - t0; if (a < 0) continue;
      const u = u0 + (1 - u0) * a / TT;
      if (u < 1) {
        const [x, y] = pathAt(BG, BG.T * u), ns = 4 - SALT_U.filter(v => u > v).length;
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="31" fill="${SW.sweat}" stroke="${SW.sweatDk}" stroke-width="5"/>`;
        [[-11, -11], [11, -9], [-9, 11], [11, 11]].slice(0, ns).forEach(([dx, dy]) => { out += saltSq(x + dx, y + dy, 15); });
      }
      // はなれて いく 塩
      SALT_U.forEach((v, j) => {
        const ta = t0 + (v - u0) / (1 - u0) * TT, b = (t - ta) / 1.1; if (b <= 0 || b >= 1) return;
        const [x, y] = pathAt(BG, BG.T * v);
        out += saltSq(x + (j - 1) * 14, y + 40 + eo(b) * 120, 28, Math.min(1, (1 - b) * 3), b * 120);
      });
    }
    // 出口に たまる あせ
    const ok = prog(t, tS + TT - 0.2, 2.6);
    out += bead(1500, BSY, 58 * eo(ok)) + (ok > 0.3 ? saltSq(1500, BSY - 22, 13, prog(t, tS + TT + 0.8, 0.4)) : '');
    // ラベル
    out += tag(BCX - RR * 0.72, BCY - RR * 0.7, 250, 320, 'ち（けっかん）', prog(t, cue(0) + 0.5, 0.3), { col: SW.bloodDk, size: 46 });
    out += tag(BCX + 76, BCY - 84, 760, 356, 'かんせん', prog(t, cue(0) + 1.2, 0.3), { col: SW.tubeLn, size: 44 });
    out += lab(BCX - 60, BCY + RR + 2, 'ちから あせの もとを つくる', win(t, cue(0) + 2.4, cue(1) + 0.2, 0.3), { col: SW.sweatDk, size: 40 });
    const sk = prog(t, tS + 1.6, 0.4);
    if (sk > 0) {
      SALT_U.forEach((v, j) => { const [x, y] = pathAt(BG, BG.T * v); out += g(arrow2(x + (j - 1) * 14 + 34, y + 44, x + (j - 1) * 14 + 34, y + 160, SW.saltLn, 8), { o: sk * 0.85 }); });
      const sw_ = tw('しおを からだに もどす', 44, 900) + 52;
      out += lab(1190, 770, 'しおを からだに もどす', sk, { col: SW.saltLn, size: 44 }) + saltSq(1190 - sw_ / 2 - 34, 770, 30, sk);
    }
    out += tag(1540, BSY - 30, 1560, 120, 'うすい あせ', prog(t, tS + TT + 0.6, 0.3), { col: SW.sweatDk, size: 48 });
    out += lab(1040, BSY + 34, 'はだ', prog(t, 0.6, 0.3), { col: C.muted, size: 38 });
    return out;
  },
});

// 8. むしむしの 日は、あせが かわきにくい → 体が 冷えにくい。風が 当たると よく かわく
const VAP = Array.from({ length: 70 }, (_, i) => [980 + rnd(i, 51) * 920, 250 + rnd(i, 52) * 330, rnd(i, 53)]);
SCENES.push({
  id: 'humid',
  draw(t) {
    const SY = 640;
    let out = `<rect x="0" y="0" width="960" height="1080" fill="#cfeaf8"/><rect x="960" y="0" width="960" height="1080" fill="#d5dadd"/>`;
    out += sunDisc(140, 330, 60, 0.05, { glow: 0.7 }) + sunDisc(1790, 200, 60, 0.3, { glow: 0.5 }) + cloud(1320, 150, 0.9, '#eceff1', 0.9) + cloud(1640, 300, 0.6, '#eceff1', 0.8);
    out += skinBlock(0, 1920, SY, 500, 70);
    const tD = 1.0, dk = eio(prog(t, tD, 5.5));
    // 左：からっと した 日（よく かわく）
    [200, 400, 600].forEach((x, i) => {
      const r = lerp(56, 15, clamp(dk * 1.05 - i * 0.03));
      out += heatIn(x, SY + 120 + (i % 2) * 34, t + i, 0.95 * (1 - 0.7 * dk), 76) + heatUp(x, SY + 80, SY - 230 - (i % 2) * 26, t + i * 0.7, prog(t, tD, 0.5) * (0.55 + 0.45 * Math.sin(t * 2 + i) ** 2)) + steam(x, SY - r * 0.8 - 8, t + i, prog(t, tD, 0.5) * 0.95, { h: 170, n: 2, sp: 56 }) + bead(x, SY, r);
    });
    // 右：むしむしの 日（空気が しめって いて、かわきにくい）
    const hl = win(t, cue(1) + 0.2, cue(2) - 0.2, 0.4);
    VAP.forEach(([x, y, p], i) => { out += `<circle cx="${(x + Math.sin(t * 0.8 + i) * 14).toFixed(1)}" cy="${(y + Math.cos(t * 0.6 + i * 1.3) * 12).toFixed(1)}" r="${(7 + p * 5 + hl * 2.5 * Math.sin(t * 5 + i) ** 2).toFixed(1)}" fill="${SW.vapor}" opacity="${0.5 + 0.3 * hl}"/>`; });
    [1160, 1360, 1560].forEach((x, i) => {
      const r = 56 + 6 * Math.sin(t * 1.3 + i);
      out += heatIn(x, SY + 120 + (i % 2) * 34, t + i, 0.95, 76) + steam(x, SY - 54, t + i, 0.6, { h: 46, n: 1 }) + bead(x, SY, r);
    });
    // しずくが たれる（かわかずに ながれる）
    out += `<line x1="960" y1="0" x2="960" y2="1080" stroke="${C.paper}" stroke-width="14"/>`;
    out += thermo(800, SY + 130, 300, lerp(0.9, 0.42, dk), 1 - prog(t, cue(3) - 0.3, 0.3)) + thermo(1800, SY + 130, 300, 0.9 + Math.sin(t * 2) * 0.02);
    out += topBadge();
    out += lab(480, 180, 'からっと した ひ', prog(t, 0.3, 0.3), { col: SW.coldDk, size: 50 }) + lab(1440, 180, 'むしむしの ひ', prog(t, 0.6, 0.3), { col: C.ink, size: 50 });
    out += tag(1250, 400, 1300, 262, 'くうきが しめって いる', prog(t, cue(1) + 0.3, 0.3) * (1 - prog(t, cue(3) - 0.3, 0.3)), { col: '#5f6c78', size: 42 });
    out += lab(1360, 470, 'あせが かわきにくい', prog(t, cue(1) + 2.2, 0.3) * (1 - prog(t, cue(3) - 0.3, 0.3)), { col: SW.sweatDk, size: 44 });
    out += lab(400, 470, 'よく かわく', prog(t, 3.0, 0.3) * (1 - prog(t, cue(3) - 0.3, 0.3)), { col: SW.coldDk, size: 44 });
    out += lab(690, SY - 240, 'ひんやり', prog(t, cue(2) + 0.4, 0.3) * (1 - prog(t, cue(3) - 0.3, 0.3)), { col: SW.coldDk, size: 44 });
    out += lab(1690, SY - 240, 'ひえにくい', prog(t, cue(2) + 1.2, 0.3) * (1 - prog(t, cue(3) - 0.3, 0.3)), { col: SW.heatDk, size: 44 });
    // 風が 当たると よく かわく
    const wO = prog(t, cue(3) - 0.2, 0.4);
    if (wO > 0) {
      const CX = 960, CY = 500, W = 900, H = 470, WSY = CY + 100, wk = eio(prog(t, cue(3) + 0.8, 3.4));
      let c = `<clipPath id="hmw"><rect x="${CX - W / 2}" y="${CY - H / 2}" width="${W}" height="${H}" rx="36"/></clipPath><rect x="${CX - W / 2}" y="${CY - H / 2}" width="${W}" height="${H}" rx="36" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#hmw)"><rect x="${CX - W / 2}" y="${CY - H / 2}" width="${W}" height="${H}" fill="#eef7fc"/>`;
      c += skinBlock(CX - W / 2, CX + W / 2, WSY, 300);
      c += windLines(CX - 240, CX + W / 2 - 10, [CY - 150, CY - 100, CY - 50, CY, CY + 50], t, 1);
      [-40, 150, 320].forEach((dx, i) => { const x = CX + dx, r = lerp(52, 14, clamp(wk * 1.05 - i * 0.03)); c += steam(x, WSY - r * 0.8 - 8, t + i, 0.95, { h: 160, n: 2, sp: 50, lean: 150 }) + bead(x, WSY, r); });
      c += '</g>';
      c += g(fan(), { x: CX - 400, y: WSY + 40, r: 58 + Math.sin(t * 9) * 16, s: 0.95 });
      c += lab(CX, CY - H / 2 + 2, 'かぜが あたると…', 1, { col: SW.coldDk, size: 46 });
      c += lab(CX + 130, WSY + 90, 'あせは よく かわく', prog(t, cue(3) + 1.4, 0.3), { col: SW.coldDk, size: 46 });
      out += g(c, { o: wO, y: (1 - eo(wO)) * 30 });
    }
    return out;
  },
});

// 9. おまけ：きんちょうして ドキドキすると、手のひらや 足の うらに あせ
SCENES.push({
  id: 'nervous',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // ぶたい
    out += `<path d="M 60 846 L 720 846 L 720 880 L 60 880 Z" fill="${C.ochreSoft}" stroke="${C.ochre}" stroke-width="6" stroke-linejoin="round"/><path d="M 200 160 L 110 846 L 660 846 L 570 160 Z" fill="#fff6c8" opacity="0.6"/>`;
    out += `<line x1="560" y1="846" x2="560" y2="600" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><rect x="536" y="548" width="48" height="70" rx="24" fill="${C.muted}" stroke="${C.ink}" stroke-width="6" transform="rotate(-24 560 600)"/>`;
    const BXk = 370, KY = 844, KS = 0.9;
    out += kidShow('B', t, BXk, KY, { s: KS, start: 0.2, n: 0, bubble: false, eyes: 'wide', mouth: 'flat' });
    // ドキドキ
    const dk = prog(t, cue(0) + 1.4, 0.4);
    if (dk > 0) {
      const bt = Math.max(0, Math.sin(t * 9)) ** 2;
      out += g(`<path d="M 0 22 C -44 -12 -30 -50 0 -26 C 30 -50 44 -12 0 22 Z" fill="${C.red}"/>`, { x: BXk - 4, y: KY - 158 * KS, s: 0.8 + 0.3 * bt, o: dk });
      out += g(ctext(0, 0, 'ドキ', { size: 54, w: 900, fill: C.red }), { x: 150, y: 470 + bt * -8, r: -12, o: dk }) + g(ctext(0, 0, 'ドキ', { size: 54, w: 900, fill: C.red }), { x: 600, y: 430 + (1 - bt) * -8, r: 10, o: dk });
      out += lab(390, 210, 'きんちょう', dk, { col: C.red, size: 46 });
    }
    // 手のひらと 足の うら
    const aO = 1 - prog(t, cue(1) - 0.5, 0.5);
    if (aO > 0) {
      let a = pop(PALM, t, cue(0) + 2.4, 1130, 520, { s: 1.05 }) + pop(SOLE, t, cue(0) + 2.9, 1600, 520, { s: 1.0 });
      const pk = prog(t, cue(0) + 4.4, 2.0), fk = prog(t, cue(0) + 5.4, 2.0);
      a += g(dropsAt([[-60, -20, 15], [40, -40, 17], [-10, 50, 16], [66, 60, 14], [-66, 96, 13], [0, -90, 12]], pk, t), { x: 1130, y: 520, s: 1.05 });
      a += g(dropsAt([[-20, -90, 15], [36, -30, 16], [-30, 30, 15], [10, 110, 16], [40, -120, 12]], fk, t + 1), { x: 1600, y: 520 });
      a += lab(1130, 790, 'てのひら', prog(t, cue(0) + 2.7, 0.3), { col: SW.sweatDk, size: 48 }) + lab(1600, 790, 'あしの うら', prog(t, cue(0) + 3.2, 0.3), { col: SW.sweatDk, size: 48 });
      out += g(a, { o: aO });
    }
    // すべりにくく なって、つかみやすい（と いわれて いる）
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      const HX = 1330, BY = 400, ln = `fill="${SW.skin}" stroke="${SW.skinLn}" stroke-width="7" stroke-linejoin="round"`;
      const gr = eo(prog(t, cue(1) + 0.6, 0.7));
      let b = `<rect x="${HX - 110}" y="${BY + 10}" width="220" height="250" rx="80" ${ln}/>`;                 // うで
      b += `<rect x="870" y="${BY - 24}" width="920" height="48" rx="24" fill="#9aa7b3" stroke="#6f7c88" stroke-width="6"/>`;  // てつぼう
      b += `<line x1="900" y1="${BY}" x2="900" y2="840" stroke="#6f7c88" stroke-width="30" stroke-linecap="round"/><line x1="1760" y1="${BY}" x2="1760" y2="840" stroke="#6f7c88" stroke-width="30" stroke-linecap="round"/>`;
      b += `<rect x="${HX - 130}" y="${BY - 20}" width="260" height="210" rx="70" ${ln}/>`;                    // 手の こう
      [-96, -32, 32, 96].forEach((dx, i) => { b += `<rect x="${HX + dx - 29}" y="${BY - 66 + (i === 0 || i === 3 ? 8 : 0)}" width="58" height="${lerp(60, 118, gr)}" rx="29" ${ln}/>`; });  // にぎる ゆび
      b += `<rect x="${HX - 168}" y="${BY + 30}" width="64" height="130" rx="32" ${ln} transform="rotate(24 ${HX - 136} ${BY + 100})"/>`;
      const gk = prog(t, cue(1) + 1.4, 0.4);
      b += sparkle(HX - 210, BY - 70, 26, gk, C.yellow) + sparkle(HX + 210, BY - 80, 30, gk, C.yellow) + sparkle(HX + 180, BY + 110, 20, gk, C.yellow);
      b += g(ctext(HX + 290, BY + 150, 'ぎゅっ', { size: 76, w: 900, fill: C.ochre }), { o: gk });
      b += lab(HX, 716, 'すべりにくい → つかみやすい', prog(t, cue(1) + 2.0, 0.3), { col: SW.sweatDk, size: 48 });
      b += g(ctext(HX, 800, '…と いわれて いる', { size: 42, w: 700, fill: C.muted }), { o: prog(t, cue(1) + 3.6, 0.3) });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -570, as = OPTS[1][1];
      let a = pop(card(1320, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, as, { size: fit(as, 1080, 64, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['あせが でる', SW.sweatDk], ['かわく ときに ねつを もって いく', SW.heatDk], ['からだが ひえる', SW.coldDk]], t, 960, 600, { start: 2.4, step: 1.2, size: 40, gap: 24 });
      a += pop(drop(0, 0, 40), t, 2.4, 420, 730) + pop(steam(0, 40, t, 1, { h: 110, n: 2, sp: 50 }) + heatUp(0, 50, -80, t, 1, { w: 9, amp: 10 }), t, 3.6, 960, 760) + pop(sparkle(0, 0, 44, 1, SW.cold) + sparkle(60, -40, 22, 1, SW.cold), t, 4.8, 1500, 730);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const eye = g(eyeIcon(0.3)), fanIc = g(fan(), { x: -8, y: 30, s: 0.21, r: 20 }), cupIc = `<path d="M -22 -26 L 22 -26 L 17 30 L -17 30 Z" fill="#fff" stroke="${SW.coldDk}" stroke-width="5" stroke-linejoin="round"/><path d="M -19 -4 L 19 -4 L 16 27 L -16 27 Z" fill="${SW.sweat}"/>`;
      const items = [
        [eye, ['あそんだ あと、どこが いちばん ぬれて いる？', 'おでこ・せなか・てのひら'], C.ink, cue(1)],
        [fanIc, ['あせを かいた うでを、うちわで そっと あおぐ', 'ひんやり するかな？'], SW.coldDk, cue(2)],
        [cupIc, ['あつい ひは、みずを こまめに のもう'], C.red, cue(4)],
        [warnIcon(0.5), ['あたまが いたい・きもちが わるい ときは、', 'すずしい ところで やすんで、おとなに いおう'], C.red, cue(5)],
      ];
      const isz = Math.min(46, ...items.flatMap(([, ls]) => ls.map(s => fit(s, 1050, 46, 900))));
      items.forEach(([icn, ls, col, st], i) => {
        const y = 320 + i * 136;
        b += pop(icn + (ls.length === 1 ? text(64, 2, ls[0], { size: isz, w: 900, anchor: 'start', fill: col }) : text(64, -26, ls[0], { size: isz, w: 900, anchor: 'start', fill: col }) + text(64, 30, ls[1], { size: isz, w: 900, anchor: 'start', fill: col })), t, st, 124, y);
      });
      // 絵
      const PX = 1560, PYc = 284, ph = (s, e) => win(t, s, e, 0.3);
      let p = card(600, 350, { fill: '#fff' });
      // ① どこが いちばん ぬれて いる？
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        const k = prog(t, cue(1) + 1.2, 3.5);
        let q = g(`<circle r="62" fill="${SW.skin}" stroke="${SW.skinLn}" stroke-width="6"/><path d="M -62 -8 Q -50 -70 0 -66 Q 50 -70 62 -8 Q 30 -34 0 -30 Q -30 -34 -62 -8 Z" fill="${CH.hairB}"/><circle cx="-20" cy="12" r="6" fill="${CH.line}"/><circle cx="20" cy="12" r="6" fill="${CH.line}"/>` + dropsAt([[-50, 0, 9], [52, 8, 10]], clamp(k * 3), t), { x: -190, y: -70 });
        q += g(`<rect x="-58" y="-62" width="116" height="130" rx="34" fill="${CH.shirtB}"/><circle cx="0" cy="-86" r="34" fill="${CH.hairB}"/>` + dropsAt([[-20, -10, 10], [22, 20, 11], [-8, 44, 9]], clamp(k * 3 - 1), t), { x: 0, y: -60 });
        q += g(g(PALM, { s: 0.36 }) + dropsAt([[-16, 4, 9], [18, 22, 10]], clamp(k * 3 - 2), t), { x: 190, y: -60 });
        q += ctext(-190, 52, 'おでこ', { size: 36, w: 900 }) + ctext(0, 52, 'せなか', { size: 36, w: 900 }) + ctext(190, 52, 'てのひら', { size: 36, w: 900 });
        q += pop(text(0, 0, 'どこが いちばん？', { size: 44, w: 900, fill: C.ochre }), t, cue(1) + 3.2, 0, 128);
        p += g(q, { o: p1 });
      }
      // ② うちわで あおぐ
      const p2 = ph(cue(2) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        const ck = prog(t, cue(2) + 2.6, 0.5);
        let q = `<clipPath id="lkc"><rect x="-300" y="-175" width="600" height="350" rx="28"/></clipPath><g clip-path="url(#lkc)">` + armSide(-420, 420, 30, 120) + windLines(-170, 280, [-110, -60, -10], t, 1) + '</g>';
        q += [[-40, 9], [70, 11], [170, 8]].map(([x, r], i) => bead(x, 30, r * 3 * lerp(1, 0.5, prog(t, cue(2) + 1.5 + i * 0.3, 3)))).join('');
        q += g(fan(), { x: -250, y: 50, r: 58 + Math.sin(t * 9) * 16, s: 0.78 });
        q += coolMarks(80, 0, t, ck, 0.55) + g(ctext(110, -134, 'ひんやり？', { size: 44, w: 900, fill: SW.coldDk }), { o: ck });
        p += g(q, { o: p2 });
      }
      // ③ 水を こまめに
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = `<path d="M -80 -110 L 80 -110 L 62 110 Q 60 126 44 126 L -44 126 Q -60 126 -62 110 Z" fill="#f4fbff" stroke="${SW.coldDk}" stroke-width="8" stroke-linejoin="round"/><path d="M -72 -30 L 72 -30 L 58 108 Q 57 118 46 118 L -46 118 Q -57 118 -58 108 Z" fill="${SW.sweat}"/>`;
        q += `<path d="M -66 -30 q 22 ${-12 + Math.sin(t * 3) * 4} 44 0 t 44 0 t 44 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
        q += drop(-170, -30, 22) + drop(170, 0, 26) + drop(140, -110, 16);
        q += ctext(0, 168, 'みずを こまめに', { size: 40, w: 900, fill: SW.coldDk });
        p += g(q, { y: -38, s: 0.92, o: p3 });
      }
      // ④ ぐあいが 悪い ときは、すずしい ところで 休んで 大人に 言う
      const p4 = prog(t, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-300" y="56" width="600" height="140" fill="#dfeedd"/><ellipse cx="-70" cy="92" rx="220" ry="24" fill="#3d311f" opacity="0.16"/>` + tree(-196, 88, 1.3, '#4a9a55');
        q += `<rect x="-60" y="36" width="200" height="20" rx="8" fill="#b98a55"/><rect x="-42" y="56" width="16" height="36" fill="#8a6238"/><rect x="106" y="56" width="16" height="36" fill="#8a6238"/>`;
        q += g(warnIcon(0.55), { x: -252, y: -128 });
        q += ctext(84, -112, 'すずしい ところで', { size: 38, w: 900, fill: C.red }) + ctext(84, -62, 'やすむ', { size: 38, w: 900, fill: C.red });
        q += ctext(0, 138, 'おとなに いおう', { size: 42, w: 900, fill: C.red });
        p += `<clipPath id="lk4"><rect x="-300" y="-175" width="600" height="350" rx="28"/></clipPath>` + g(`<g clip-path="url(#lk4)">${q}</g>`, { o: p4 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('S', t, 1760, 846, { s: 0.46, start: cue(1) + 0.6, n: 0, side: 'left' }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「あせは、どうして でるの？」へ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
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
