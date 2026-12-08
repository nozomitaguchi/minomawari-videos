// みのまわり図鑑 動画「かき氷を食べると、どうして頭がキーンとするの？」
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
const TOPIC = 'あたまが キーン';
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
  if (who === 'K') sx = Math.abs(sx) * (x > 960 ? -1 : 1);  // カメレオンは画面の内がわを向く（右がわにいるときは左むき）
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
// ---------- この動画（あたまが キーン）の道具 ----------
// 色の約束：つめたさ＝あお、いたみ＝あかい ギザギザ、さんさしんけい＝きいろ（うえ）・だいだい（まんなか）・むらさき（した）
const IC = {
  cold: '#2f86d9', coldD: '#1f4f9e', coldL: '#d3e9f8', pain: '#e8412c',
  n1: '#f0b400', n2: '#ee8a3c', n3: '#8a6fd0',
  brain: '#f7d3da', brainL: '#e59aa9', skin: '#f6d6bd', skinD: '#e6b99b', hair: '#4b3226',
  tongue: '#ee9aa5', air: '#fff6ee', mouth: '#c96a72', blood: '#e0483a', glass: '#dcecf3', syrup: '#e8546a',
};
// k 番目の行の、はじめから f（0〜1）のところの秒
const frac = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
// つめたさの しるし（ゆきの けっしょう）
const snow = (x, y, r = 24, col = IC.cold, w = 7) => `<g transform="translate(${x} ${y})">` + [0, 60, 120].map(a =>
  `<path transform="rotate(${a})" d="M 0 ${-r} V ${r} M ${-r * 0.3} ${-r * 0.74} L 0 ${-r * 0.5} L ${r * 0.3} ${-r * 0.74} M ${-r * 0.3} ${r * 0.74} L 0 ${r * 0.5} L ${r * 0.3} ${r * 0.74}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + `</g>`;
// いたみの しるし（ギザギザ）
const zap = (x, y, s = 1, rot = 0, col = IC.pain) =>
  `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M -30 8 l 15 -22 l 15 22 l 15 -22 l 15 22" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
// ふるえる ギザギザ（t でゆれる）
const zapB = (x, y, s, rot, t, ph = 0, o = 1) => o <= 0 ? '' : `<g opacity="${clamp(o)}">${zap(x, y, s * (1 + 0.12 * Math.sin(t * 13 + ph)), rot + Math.sin(t * 17 + ph) * 4)}</g>`;
// かきごおり。x,y：うつわの 下の まんなか
const kakigori = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M -30 -27 Q -33 -52 -13 -58 Q 0 -69 13 -58 Q 33 -52 30 -27 Z" fill="#ffffff" stroke="#c6dbe6" stroke-width="1.4"/>
  <path d="M -22 -44 Q -10 -57 4 -59 Q 18 -57 24 -42 Q 12 -49 0 -47 Q -12 -47 -22 -44 Z" fill="${IC.syrup}" opacity="0.9"/>
  <path d="M -15 -35 l 2 2 M 2 -38 l 2 2 M 15 -33 l 2 2 M -5 -31 l 2 2" stroke="#a9c6d4" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M -29 -28 H 29 L 21 -8 H -21 Z" fill="${IC.glass}" stroke="#a9c6d4" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M -22 -24 L -17 -11" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>
  <path d="M -7 -8 H 7 L 11 0 H -11 Z" fill="#c5dbe6"/></g>`;
// スプーン。x,y：さき。ang：え の むき（0 で 右へ のびる）
const spoon = (x, y, ang = 0, s = 1, load = 1, flip = false) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${flip ? -s : s} ${s})">
  <path d="M 6 0 L 46 0" stroke="#aeb4b8" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="9" ry="5.5" fill="#d9dde0" stroke="#aeb4b8" stroke-width="1"/>
  ${load > 0 ? `<g opacity="${clamp(load)}"><ellipse cx="0" cy="-3.4" rx="7" ry="4.8" fill="#fff" stroke="#c6dbe6" stroke-width="0.8"/><ellipse cx="0" cy="-5.2" rx="4.4" ry="2.2" fill="${IC.syrup}" opacity="0.85"/></g>` : ''}</g>`;

// あたまの だんめん（よこ・右むき）。まんなかが (0,0)、たかさ 174 くらい。g() で大きくして使う。
//   palate：くちの てんじょうの こい あお（0〜1）、cold：ひえた ひかり（0〜1）、throat：のどの おくの あお、ice：くちの 中の こおり
const HEAD = 'M-40 80L-44 40Q-72 8 -66 -40Q-60 -92 0 -94Q48 -94 54 -52L56 -36Q68 -24 66 -17Q62 -12 54 -12Q61 -9 56 -5L50 -4L50 3Q60 4 56 10Q58 18 53 22Q48 34 34 37L16 40L16 80Z';
function headCut({ palate = 0, cold = 0, throat = 0, ice = 0, brainHot = 0, cut = 1, t = 0 } = {}) {
  let o = `<path d="${HEAD}" fill="${IC.skin}" stroke="${IC.skinD}" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (cut) {
    o += `<path d="M58 -17L55 -30L-6 -32Q-20 -30 -20 -16L-20 80L0 80L0 20L4 0L4 -12L52 -12Z" fill="${IC.air}"/>`;
    o += `<path d="M50 -10L8 -10Q4 -6 4 2L50 3Z" fill="${IC.mouth}" opacity="0.42"/>`;
  }
  o += `<path d="M-58 -42Q-58 -84 -6 -86Q36 -86 44 -56Q46 -44 36 -42Q10 -40 -20 -40Q-44 -38 -58 -42Z" fill="${mix(IC.brain, '#ffb9a8', brainHot)}" stroke="${IC.brainL}" stroke-width="0.8"/>`;
  o += `<path d="M-40 -66q8 -6 16 0M-14 -74q8 -6 16 0M8 -62q8 -6 14 0M-30 -52q8 -5 16 0M14 -50q7 -5 14 0" fill="none" stroke="${IC.brainL}" stroke-width="1.6" stroke-linecap="round"/>`;
  o += `<path d="M-66 -40Q-60 -92 0 -94Q48 -94 54 -52Q40 -84 0 -88Q-46 -86 -66 -40Z" fill="${IC.hair}"/>`;
  o += `<ellipse cx="40" cy="-44" rx="2.4" ry="3" fill="${C.ink}"/><path d="M 34 -52 Q 40 -55 46 -52" fill="none" stroke="${IC.hair}" stroke-width="1.4" stroke-linecap="round"/>`;
  if (cut) {
    o += `<path d="M48 3Q30 -5 12 -4Q2 0 2 20Q2 50 6 80L16 80L16 40Q32 36 42 24Q50 14 48 3Z" fill="${IC.tongue}" stroke="#d97f8c" stroke-width="0.8"/>`;
    if (cold > 0) o += `<path d="M50 -11H6" stroke="#7cc4ff" stroke-width="${11 + Math.sin(t * 6) * 1.5}" stroke-linecap="round" opacity="${0.55 * cold}"/>`;
    o += `<path d="M50 -11H6" stroke="${mix('#e7a3a0', IC.coldD, Math.max(palate, cold))}" stroke-width="4.4" stroke-linecap="round"/>`;
    o += `<rect x="46.6" y="-9.4" width="3" height="5.2" rx="1" fill="#fff" stroke="#d8d2c6" stroke-width="0.4"/>`;
    if (throat > 0) o += `<path d="M-19 -14V30" stroke="#7cc4ff" stroke-width="10" stroke-linecap="round" opacity="${0.5 * throat}"/><path d="M-19 -14V30" stroke="${IC.coldD}" stroke-width="4.4" stroke-linecap="round" opacity="${throat}"/>`;
    if (ice > 0) o += `<g opacity="${clamp(ice)}"><rect x="24" y="-9.2" width="14" height="9" rx="2.6" fill="#fff" stroke="${IC.cold}" stroke-width="1"/><path d="M 27 -6.5 h 8" stroke="${IC.syrup}" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/></g>`;
    o += `<path d="M-20 -16V80" stroke="${IC.skinD}" stroke-width="1" fill="none"/>`;
  }
  return o;
}
// まえむきの かお（r：はんけい）。mood：'ok' | 'ouch'
function frontFace(r, { mood = 'ok', t = 0 } = {}) {
  const k = v => (v * r).toFixed(1);
  let o = `<circle cx="${k(-0.98)}" cy="${k(0.08)}" r="${k(0.17)}" fill="${IC.skin}"/><circle cx="${k(0.98)}" cy="${k(0.08)}" r="${k(0.17)}" fill="${IC.skin}"/>`;
  o += `<circle r="${r}" fill="${IC.skin}"/>`;
  o += `<path d="M ${k(-1.02)} ${k(-0.02)} Q ${k(-1.12)} ${k(-1.1)} 0 ${k(-1.08)} Q ${k(1.12)} ${k(-1.1)} ${k(1.02)} ${k(-0.02)} Q ${k(0.92)} ${k(-0.5)} ${k(0.55)} ${k(-0.64)} Q 0 ${k(-0.74)} ${k(-0.55)} ${k(-0.64)} Q ${k(-0.92)} ${k(-0.5)} ${k(-1.02)} ${k(-0.02)} Z" fill="${IC.hair}"/>`;
  o += `<circle cx="${k(-0.56)}" cy="${k(0.34)}" r="${k(0.13)}" fill="#f2a99a" opacity="0.7"/><circle cx="${k(0.56)}" cy="${k(0.34)}" r="${k(0.13)}" fill="#f2a99a" opacity="0.7"/>`;
  const lw = Math.max(5, r * 0.045);
  if (mood === 'ouch') {
    [-1, 1].forEach(sd => {
      const x = sd * 0.36 * r, y = 0.06 * r, a = 0.1 * r;
      o += `<path d="M ${x - sd * a} ${y - a * 0.8} L ${x + sd * a * 0.7} ${y} L ${x - sd * a} ${y + a * 0.8}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
      o += `<path d="M ${x - sd * a * 1.3} ${y - a * 2.3} L ${x + sd * a * 1.1} ${y - a * 1.6}" stroke="${IC.hair}" stroke-width="${lw}" stroke-linecap="round"/>`;
    });
    o += `<ellipse cx="0" cy="${k(0.52)}" rx="${k(0.15)}" ry="${(0.1 * r + Math.sin(t * 9) * r * 0.012).toFixed(1)}" fill="#8e3b33"/>`;
  } else {
    [-1, 1].forEach(sd => { o += `<ellipse cx="${k(sd * 0.36)}" cy="${k(0.06)}" rx="${k(0.075)}" ry="${k(0.1)}" fill="${C.ink}"/><circle cx="${(sd * 0.36 * r + r * 0.025).toFixed(1)}" cy="${k(0.025)}" r="${k(0.028)}" fill="#fff"/>`; });
    o += `<path d="M ${k(-0.16)} ${k(0.48)} Q 0 ${k(0.6)} ${k(0.16)} ${k(0.48)}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linecap="round"/>`;
  }
  return o;
}
// ひとの かたち（あたま＋からだ）。足もとが (0,0)、h：せの たかさ
const person = (h, fill, headK = 0.19) => { const r = h * headK; return `<path d="M ${-h * 0.2} 0 V ${-h + r * 2 + h * 0.14} Q ${-h * 0.2} ${-h + r * 2 + h * 0.03} ${-h * 0.09} ${-h + r * 2 + h * 0.03} H ${h * 0.09} Q ${h * 0.2} ${-h + r * 2 + h * 0.03} ${h * 0.2} ${-h + r * 2 + h * 0.14} V 0 Z" fill="${fill}"/><circle cx="0" cy="${-h + r}" r="${r}" fill="${fill}"/>`; };
// ストップウォッチ（sec びょうぶん ぬる）
const stopwatch = (sec, col) => {
  const a = sec / 60 * Math.PI * 2, r = 34, x = Math.sin(a) * r, y = -Math.cos(a) * r;
  return `<rect x="-7" y="-56" width="14" height="14" rx="3" fill="${C.ink}"/><circle r="44" fill="#fff" stroke="${C.ink}" stroke-width="7"/>
    <path d="M 0 0 L 0 ${-r} A ${r} ${r} 0 ${sec > 30 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z" fill="${col}"/><circle r="5" fill="${C.ink}"/>`;
};
// てんの ならび（ひとの かず）。n：ぜんぶ、red：あかく なる じゅんばん（番号の ならび）、k：いま あかい かず
function dotGrid(n, order, k, { cols = 15, gap = 46, r = 16 } = {}) {
  let o = ''; const w = (cols - 1) * gap, rows = Math.ceil(n / cols), h = (rows - 1) * gap;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i % cols) * gap, y = -h / 2 + Math.floor(i / cols) * gap;
    const j = order.indexOf(i), on = j >= 0 ? clamp(k - j) : 0;
    o += `<circle cx="${x}" cy="${y}" r="${r * (1 + 0.25 * Math.sin(on * Math.PI))}" fill="${mix('#cfcabd', IC.pain, on)}"/>`;
  }
  return o;
}
const pickOrder = (n, m, seed) => { const a = Array.from({ length: n }, (_, i) => i).sort((p, q) => rnd(p, seed) - rnd(q, seed)); return a.slice(0, m); };
const FAST_RED = pickOrder(73, 20, 21), SLOW_RED = pickOrder(72, 9, 37);
// しるしと ことばを つなぐ せん
const lead = (x1, y1, x2, y2, o = 1, col = C.ink) => o <= 0 ? '' : `<g opacity="${clamp(o)}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="9" fill="${col}"/></g>`;

// 1. つかみ：かきごおりを いそいで たべると、あたまが キーン
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<linearGradient id="hksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ec3f0"/><stop offset="1" stop-color="#e3f3fb"/></linearGradient><rect width="1920" height="1080" fill="url(#hksky)"/>`;
    out += sunDisc(1700, 150, 70, 0) + cloud(420 + t * 8, 190, 0.9) + cloud(1180 + t * 5, 260, 0.6, '#fff', 0.85);
    // 「氷」の はた
    out += `<g transform="translate(150 150) rotate(${Math.sin(t * 1.6) * 2})"><rect x="-6" y="-70" width="12" height="20" fill="#8a6a4a"/><rect x="-80" y="-50" width="160" height="230" rx="8" fill="#fff" stroke="#d9e6ee" stroke-width="4"/>
      <path d="M -80 130 q 20 -22 40 0 t 40 0 t 40 0 t 40 0 V 172 Q 80 180 72 180 H -72 Q -80 180 -80 172 Z" fill="${IC.cold}"/>
      <text x="0" y="48" font-size="130" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${C.red}">氷</text></g>`;
    out += `<rect x="0" y="760" width="1920" height="320" fill="#a8d59a"/>`;
    // 子どもたち（おとうとは よこで 見ている）
    const kn = t > cue(1) - 0.1;
    out += kidShow('B', t, 215, 842, { s: 0.6, start: 0.2, n: 1, bubble: false, eyes: kn ? 'wide' : null, look: [6, -2] });
    out += kidShow('S', t, 520, 985, { s: 0.85, start: 0.0, n: 0, eyes: kn ? 'closed' : null, pose: kn ? 'think' : null, mouth: kn && !talking('S') ? 'o' : null });
    // つくえと かきごおり
    out += `<rect x="330" y="800" width="1010" height="300" rx="26" fill="#e9c896"/><rect x="330" y="800" width="1010" height="26" rx="13" fill="#f6dfb8"/>`;
    out += kakigori(800, 800, 3.6);
    // スプーン：いそいで 3かい はこぶ
    const eatEnd = cue(1) - 0.3;
    if (t > 0.9 && t < eatEnd) {
      const ph = ((t - 0.9) / 1.15) % 1, go = ph < 0.5 ? eio(ph / 0.5) : 1 - eio((ph - 0.5) / 0.5);
      const sx = lerp(760, 575, go), sy = lerp(606, 700, go) - Math.sin(go * Math.PI) * 60;
      out += spoon(sx, sy, lerp(-30, 8, go), 3.4, ph < 0.5 ? 1 : 0);
      out += g(text(0, 0, 'いそいで', { size: 46, w: 900, fill: C.redUi }) + `<path d="M -150 -8 h 34 M -170 14 h 46 M 116 -8 h 34 M 124 14 h 46" stroke="${C.redUi}" stroke-width="7" stroke-linecap="round"/>`, { x: 800, y: 500 + Math.sin(t * 12) * 4, o: win(t, 1.2, eatEnd, 0.3) });
    } else if (t >= eatEnd) out += spoon(880, 792, -12, 3.4, 0);
    // キーン：あたまの まわりの ギザギザ
    const zo = prog(t, cue(1) - 0.1, 0.25) * (1 - prog(t, cue(2) + 1.2, 0.6));
    if (zo > 0) {
      const hx = 520, hy = 985 - 360 * 0.85;
      [[-128, -80, -40], [0, -150, 0], [128, -80, 40]].forEach(([dx, dy, r], i) => { out += zapB(hx + dx, hy + dy, 1.1, r, t, i * 2, zo); });
    }
    // つめたいのは くち、いたいのは おでこ・こめかみ
    const cO = win(t, cue(2) - 0.1, cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      const R = 150;
      let c = card(720, 640);
      c += g(frontFace(R, { mood: 'ouch', t }), { y: -10 });
      const k1 = prog(t, cue(2) + 0.3, 0.4), k2 = prog(t, frac(2, 0.52), 0.4);
      c += g(snow(-52, 68, 20) + snow(52, 68, 20) + snow(0, 118, 16), { o: k1 });
      c += g(text(0, 236, 'つめたいのは くち', { size: 46, w: 900, fill: IC.cold }), { o: k1 });
      c += zapB(0, -64, 0.95, 0, t, 0, k2) + zapB(-138, -40, 0.8, -70, t, 2, k2) + zapB(138, -40, 0.8, 70, t, 4, k2);
      c += g(text(0, -250, 'いたいのは おでこ・こめかみ', { size: 44, w: 900, fill: IC.pain }), { o: k2 });
      out += g(c, { x: 1480, y: 440 - (1 - eo(prog(t, cue(2) - 0.1, 0.5))) * 40, o: cO });
      out += pop(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre }), t, cue(3) + 1.0, 1010, 380);
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 270);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${IC.cold}">かき氷</tspan>を 食べると、</text>`, { x: 960, y: 450, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして 頭が <tspan fill="${IC.pain}">キーン</tspan>と するの？</text>`, { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(kakigori(-150, 78, 2.6) + snow(20, 0, 34, IC.cold, 9) + zap(180, 0, 1.3), t, t0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想（正解は2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'あたまの なかまで こおるから'], ['②', 'のうが いたい ばしょを まちがえるから'], ['③', 'はが つめたく なりすぎるから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 50, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('B', t, 1710, 840, { s: 0.62, start: 0.1, n: 0, bubble: false, pose: 'think', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. くちの てんじょうと のどの おくが きゅうに ひえる ／ すぐ はじまって すぐ きえる
SCENES.push({
  id: 'where',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const HX = 640, HY = 500, HS = 4.0, P = (x, y) => [HX + x * HS, HY + y * HS];
    // A あたまの だんめん
    const aO = Math.min(prog(t, 0.2, 0.4), 1 - prog(t, cue(3) - 0.6, 0.5));
    if (aO > 0) {
      const pal = prog(t, cue(0) + 1.4, 0.5), in1 = eo(prog(t, cue(1) + 0.2, 0.8)), out1 = eo(prog(t, cue(1) + 1.6, 0.7));
      const cold = prog(t, cue(1) + 0.9, 0.8), thr = prog(t, frac(1, 0.3), 0.6);
      let a = g(headCut({ palate: pal, cold, throat: thr, ice: prog(t, cue(1) + 0.9, 0.15), t }), { x: HX, y: HY, s: HS });
      // スプーンが こおりを はこぶ → ぬく
      const [mx, my] = P(31, -3);
      if (in1 > 0 && out1 < 1) a += spoon(mx + (1 - in1) * 420 + out1 * 460, my - (1 - in1) * 40, 2, HS * 0.95, in1 < 1 ? 1 : 0);
      // なまえ
      const [px, py] = P(34, -11);
      a += lead(px, py - 4, 1110, 322, pal) + pop(badge('くちの てんじょう', { fill: IC.coldD, size: 46 }), t, cue(0) + 1.4, 1310, 300);
      const [tx, ty] = P(-19, 12);
      a += lead(tx, ty, 330, 660, thr) + pop(badge('のどの おく', { fill: IC.coldD, size: 44 }), t, frac(1, 0.3), 210, 700);
      // ひえる しるし
      [[16, -22, 26, 0], [44, -24, 20, 0.25], [28, 8, 18, 0.5]].forEach(([x, y, r, d]) => { const [sx, sy] = P(x, y); a += pop(snow(0, 0, r, IC.cold, 6), t, cue(1) + 1.1 + d, sx, sy); });
      const [s2x, s2y] = P(-32, 4); a += pop(snow(0, 0, 20, IC.cold, 6), t, frac(1, 0.3) + 0.2, s2x, s2y);
      a += pop(badge('きゅうに ひえる', { fill: IC.cold, size: 48, pad: 40 }), t, frac(1, 0.5), 1340, 402);
      // キーン
      const kO = prog(t, frac(1, 0.78), 0.25);
      const [fx, fy] = P(70, -62);
      a += zapB(fx + 10, fy - 30, 1.2, -35, t, 0, kO) + zapB(fx + 40, fy + 40, 1.0, 10, t, 2, kO);
      a += pop(text(0, 0, 'キーン！', { size: 76, w: 900, fill: IC.pain }), t, frac(1, 0.78), 1130, 170);
      out += g(a, { o: aO });
      out += kidShow('K', t, 1560, 835, { s: 0.85, start: cue(1) + 2.0, n: 0, end: cue(3) - 0.5 });
    }
    // B じかんの せん
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const X0 = 300, PX = 33, Y = 480, X = s => X0 + s * PX;
      let b = pop(badge('すぐ はじまって、すぐ きえる', { fill: C.accent, size: 54, pad: 46 }), t, cue(3), 960, 210);
      const ax = prog(t, cue(3) + 0.8, 0.6);
      const fl = win(t, frac(3, 0.3), frac(3, 0.8), 0.25);
      if (fl > 0) b += g(text(0, 0, 'キーン！', { size: 110, w: 900, fill: IC.pain }) + zapB(-330, 0, 1.6, -10, t, 0, 1) + zapB(330, 0, 1.6, 10, t, 2, 1), { x: 960, y: 700, o: fl, s: lerp(0.8, 1, eo(prog(t, frac(3, 0.3), 0.3))) });
      b += g(`<line x1="${X0}" y1="${Y}" x2="${X(40) + 30}" y2="${Y}" stroke="${C.muted}" stroke-width="8" stroke-linecap="round"/>` +
        [0, 10, 20, 30, 40].map(s => `<line x1="${X(s)}" y1="${Y - 16}" x2="${X(s)}" y2="${Y + 16}" stroke="${C.muted}" stroke-width="6" stroke-linecap="round"/>` + text(X(s), Y + 58, s, { size: 42, w: 700, fill: C.muted })).join('') +
        text(X(40) + 110, Y + 58, 'びょう', { size: 36, w: 700, fill: C.muted }), { o: ax });
      // のみはじめ
      b += pop(`<path d="M -34 -52 L 34 -52 L 26 30 Q 25 40 15 40 L -15 40 Q -25 40 -26 30 Z" fill="#eaf4fa" stroke="#8fb3c6" stroke-width="6" stroke-linejoin="round"/><path d="M -29 -24 L 29 -24 L 25 30 Q 24 36 16 36 L -16 36 Q -24 36 -25 30 Z" fill="#bfe0f5"/><rect x="-18" y="-22" width="20" height="18" rx="4" fill="#fff" stroke="${IC.cold}" stroke-width="3"/><rect x="2" y="-10" width="18" height="16" rx="4" fill="#fff" stroke="${IC.cold}" stroke-width="3"/>` +
        text(0, -92, 'のみはじめ', { size: 40, w: 900, fill: IC.cold }), t, cue(4) + 0.2, X(0), Y - 90);
      // すすむ はり
      const run = prog(t, cue(4) + 0.6, Math.max(1, cueE(4) - cue(4) - 1.2)), sec = run * 34;
      if (run > 0) {
        const s0 = Math.min(sec, 15), s1 = clamp(sec, 15, 25);
        b += `<rect x="${X(0)}" y="${Y - 13}" width="${(X(s0) - X(0)).toFixed(1)}" height="26" rx="13" fill="${IC.coldL}"/>`;
        if (sec > 15) b += `<rect x="${X(15)}" y="${Y - 30}" width="${Math.max(0, X(s1) - X(15)).toFixed(1)}" height="60" rx="16" fill="${IC.pain}"/>`;
        if (sec > 15 && sec < 25) b += zapB(X(20) + 200, Y - 112, 1.3, 0, t, 0, 1) + g(text(0, 0, 'キーン！', { size: 60, w: 900, fill: IC.pain }), { x: X(20), y: Y - 108 });
        if (run < 1) b += `<line x1="${X(sec)}" y1="${Y - 60}" x2="${X(sec)}" y2="${Y + 30}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="${X(sec)}" cy="${Y - 66}" r="12" fill="${C.ink}"/>`;
      }
      // せつめい
      const br = (xa, xb, col) => `<path d="M ${xa + 6} ${Y + 104} v 18 H ${xb - 6} v -18" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += g(br(X(0), X(15), IC.cold) + text((X(0) + X(15)) / 2, Y + 172, '15びょう くらいで', { size: 40, w: 900, fill: IC.coldD }) + text((X(0) + X(15)) / 2, Y + 224, 'いたく なる', { size: 40, w: 900, fill: IC.coldD }), { o: prog(t, frac(4, 0.42), 0.4) });
      b += g(br(X(15), X(25), IC.pain) + text(X(20) + 40, Y + 172, '10びょう くらいで', { size: 40, w: 900, fill: IC.pain }) + text(X(20) + 40, Y + 224, 'きえる', { size: 40, w: 900, fill: IC.pain }), { o: prog(t, frac(4, 0.72), 0.4) });
      b += g(text(0, 0, 'こおりみずを いそいで のむ じっけん（77にんの まんなかの あたい）', { size: 32, w: 700, fill: C.muted }), { x: 960, y: 296, o: prog(t, cue(4) + 0.4, 0.4) });
      b += pop(badge('ながくても 10ぷん いないに きえる', { fill: C.ochre, size: 46, pad: 40 }), t, cue(5) + 0.2, 960, 796);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. かおの かんじを つたえる「さんさしんけい」の 3ぼんの えだ
SCENES.push({
  id: 'nerve',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const FX = 560, FY = 460, R = 235;
    const q = 1 - prog(t, cue(1) - 0.3, 0.4);  // はじめの「？」のあいだ
    out += g(frontFace(R, { mood: q > 0.5 ? 'ouch' : 'ok', t }), { x: FX, y: FY, o: prog(t, 0.2, 0.4) });
    if (q > 0) {
      const k1 = prog(t, cue(0) + 0.5, 0.3) * q, k2 = prog(t, frac(0, 0.55), 0.3) * q;
      out += g(snow(FX - 86, FY + 122, 26) + snow(FX + 86, FY + 122, 26) + snow(FX, FY + 196, 20), { o: k1 }) + g(badge('ひえたのは くち', { fill: IC.cold, size: 44 }), { x: FX + 520, y: FY + 130, o: k1 });
      out += lead(FX + 120, FY + 130, FX + 330, FY + 130, k1, IC.cold);
      out += zapB(FX, FY - 96, 1.5, 0, t, 0, k2) + g(badge('いたいのは おでこ', { fill: IC.pain, size: 44 }), { x: FX + 520, y: FY - 96, o: k2 }) + lead(FX + 70, FY - 96, FX + 320, FY - 96, k2, IC.pain);
      out += pop(text(0, 0, '？', { size: 220, w: 900, fill: C.ochre }), t, frac(0, 0.62), 1450, 470, { end: cue(1) - 0.2 });
    }
    // しんけい
    const TX = FX - 0.74 * R, TY = FY + 0.06 * R;
    const k = (x, y) => `${(FX + x * R).toFixed(1)} ${(FY + y * R).toFixed(1)}`;
    const BR = [
      [IC.n1, `M ${k(-0.74, 0.06)} Q ${k(-0.72, -0.34)} ${k(-0.3, -0.42)} Q ${k(0.02, -0.5)} ${k(0.4, -0.38)}`, 'うえの えだ', 'おでこ'],
      [IC.n2, `M ${k(-0.74, 0.06)} Q ${k(-0.42, 0.12)} ${k(-0.12, 0.24)} Q ${k(0.1, 0.32)} ${k(0.3, 0.3)}`, 'まんなかの えだ', 'ほお・うわあご'],
      [IC.n3, `M ${k(-0.74, 0.06)} Q ${k(-0.62, 0.6)} ${k(-0.24, 0.76)} Q ${k(0, 0.84)} ${k(0.24, 0.78)}`, 'したの えだ', 'したあご'],
    ];
    const tr = prog(t, cue(1) + 0.4, 0.4);
    BR.forEach(([col, d, a, b], i) => {
      const gk = eo(prog(t, cue(2) + 0.3 + i * 0.5, 0.9));
      if (gk > 0) out += `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" stroke-dasharray="${gk} 1" opacity="0.85"/><path d="${d}" pathLength="1" fill="none" stroke="${col}" stroke-width="15" stroke-linecap="round" stroke-dasharray="${gk} 1"/>`;
      // 右の ならび
      const st = frac(3, [0.02, 0.3, 0.7][i]), on = prog(t, st, 0.35), y = 330 + i * 130;
      const lO = prog(t, cue(2) + 0.6 + i * 0.5, 0.4) * (1 - prog(t, cue(4) - 0.4, 0.4));
      if (lO > 0) {
        out += g(`<rect x="0" y="-9" width="70" height="18" rx="9" fill="${col}"/>` + text(96, 2, a, { size: 44, w: 900, anchor: 'start' }) +
          g(`<path d="M 0 0 h 50 m -18 -16 l 18 16 l -18 16" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + text(84, 2, b, { size: 48, w: 900, anchor: 'start', fill: mix(col, '#000', 0.25) }), { x: 450, o: on, s: lerp(0.9, 1, eo(on)) }), { x: 930, y, o: lO });
      }
    });
    if (tr > 0) out += g(`<circle r="34" fill="#fff" opacity="0.85"/><circle r="22" fill="${IC.n1}" stroke="${C.ink}" stroke-width="5"/>`, { x: TX, y: TY, s: Math.max(back(tr), 0.001) });
    out += pop(badge('さんさしんけい', { fill: C.ochre, size: 58, pad: 46 }), t, frac(1, 0.5), 1380, 180, { end: cue(4) - 0.3 });
    out += g(text(0, 0, 'かおの かんじを のうに つたえる', { size: 38, w: 700, fill: C.muted }), { x: 1380, y: 258, o: win(t, frac(1, 0.5) + 0.4, cue(2) + 0.3, 0.3) });
    // おなじ なかま
    const eO = prog(t, cue(4) - 0.1, 0.4);
    if (eO > 0) {
      // くちの てんじょうの しるし（くちの おく）
      const m1 = prog(t, cue(4) + 0.3, 0.4), m2 = prog(t, frac(4, 0.22), 0.4), m3 = prog(t, frac(4, 0.4), 0.5);
      out += g(`<circle cx="${FX}" cy="${FY + 0.5 * R}" r="${46 + Math.sin(t * 5) * 4}" fill="none" stroke="${IC.coldD}" stroke-width="9"/>`, { o: m1 }) + lead(FX + 50, FY + 0.5 * R + 10, 1060, 640, m1, IC.coldD);
      out += pop(badge('くちの てんじょう', { fill: IC.coldD, size: 48 }), t, cue(4) + 0.3, 1300, 640);
      out += g(`<circle cx="${FX}" cy="${FY - 0.4 * R}" r="${56 + Math.sin(t * 5 + 1) * 4}" fill="none" stroke="${IC.pain}" stroke-width="9"/>`, { o: m2 }) + lead(FX + 60, FY - 0.4 * R - 6, 1195, 302, m2, IC.pain);
      out += pop(badge('おでこ', { fill: IC.pain, size: 48 }), t, frac(4, 0.22), 1300, 300);
      out += g(`<path d="M 1300 350 V 590 M 1276 380 L 1300 350 L 1324 380 M 1276 560 L 1300 590 L 1324 560" fill="none" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: m3 });
      out += pop(badge('おなじ さんさしんけいの なかま', { fill: C.ochre, size: 42, pad: 34 }), t, frac(4, 0.4), 1480, 470);
    }
    return out;
  },
});

// 5. のうが ばしょを まちがえる
SCENES.push({
  id: 'referred',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const HX = 960, HY = 505, HS = 4.0, P = (x, y) => [HX + x * HS, HY + y * HS];
    const in1 = eo(prog(t, cue(0) + 0.2, 0.7)), out1 = eo(prog(t, cue(0) + 1.4, 0.6)), cold = prog(t, cue(0) + 0.8, 0.7);
    const hot = prog(t, cue(1) + 0.2, 0.5) * (0.6 + 0.4 * Math.sin(t * 6) ** 2);
    out += g(headCut({ palate: 1, cold, ice: prog(t, cue(0) + 0.8, 0.15), brainHot: hot, t }), { x: HX, y: HY, s: HS, o: prog(t, 0.2, 0.4) });
    const [mx, my] = P(31, -3);
    if (in1 > 0 && out1 < 1) out += spoon(mx + (1 - in1) * 420 + out1 * 460, my - (1 - in1) * 40, 2, HS * 0.95, in1 < 1 ? 1 : 0);
    const snows = [[14, -1, 20, 0], [43, -24, 18, 0.25]].map(([x, y, r, d]) => { const [sx, sy] = P(x, y); return pop(snow(0, 0, r, IC.cold, 6), t, cue(0) + 1.0 + d, sx, sy); }).join('');
    out += pop(badge('きゅうに ひえた！', { fill: IC.cold, size: 44 }), t, cue(0) + 1.2, 1500, 600, { end: cue(1) + 1.6 });
    // あいずが しんけいを とおって のうへ
    const sp = cue(0) + 2.6 < frac(0, 0.35) ? frac(0, 0.35) : cue(0) + 2.6;
    const gk = eo(prog(t, sp, 2.2));
    const pt = (x, y) => P(x, y).map(v => v.toFixed(1)).join(' ');
    const d = `M ${pt(28, -13)} Q ${pt(12, -24)} ${pt(-4, -24)} Q ${pt(-24, -26)} ${pt(-24, -44)} Q ${pt(-22, -60)} ${pt(-6, -62)}`;
    if (gk > 0) {
      out += `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-dasharray="${gk} 1" opacity="0.9"/>`;
      out += `<path d="${d}" pathLength="1" fill="none" stroke="${IC.n1}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${gk} 1"/>`;
      // はしる あいず
      for (let i = 0; i < 3; i++) {
        const f = ((t - sp) * 0.55 + i / 3) % 1;
        if (f < gk) out += `<path d="${d}" pathLength="1" fill="none" stroke="${IC.pain}" stroke-width="22" stroke-linecap="round" stroke-dasharray="0.001 1" stroke-dashoffset="${-f}"/>`;
      }
      const [lx, ly] = P(-24, -34);
      out += lead(lx, ly, 560, 560, prog(t, sp + 0.6, 0.3), '#a67c00') + pop(badge('さんさしんけい', { fill: '#b58900', size: 46 }), t, sp + 0.6, 390, 600);
      out += pop(badge('いたみの あいず', { fill: IC.pain, size: 40 }), t, sp + 1.2, 390, 700, { end: cue(1) + 0.4 });
    }
    out += snows;
    // のうの かんちがい
    const [bx, by] = P(-8, -64);
    const bk = prog(t, frac(1, 0.12), 0.4);
    if (bk > 0) {
      const w = 590, h = 150, cx = 372, cy = 270;
      out += g(`<g filter="url(#shadow)"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="60" fill="#fff"/><path d="M ${w / 2 - 6} -22 L ${bx - 130 - cx} ${by - cy} L ${w / 2 - 6} 22 Z" fill="#fff"/></g>` +
        text(0, -34, 'のう', { size: 34, w: 900, fill: mix(IC.brainL, '#000', 0.3) }) + text(0, 24, '「おでこが いたい！」', { size: 50, w: 900, fill: IC.pain }), { x: cx, y: cy, s: Math.max(back(bk), 0.001), o: bk });
    }
    const zk = prog(t, frac(1, 0.3), 0.25);
    const [fx, fy] = P(58, -62);
    out += zapB(fx + 56, fy - 46, 1.25, -35, t, 0, zk) + zapB(fx + 118, fy - 104, 1.0, -15, t, 2, zk) + zapB(fx + 6, fy - 110, 1.0, -62, t, 4, zk);
    out += pop(badge('ばしょを まちがえる', { fill: C.accent, size: 54, pad: 44 }), t, frac(1, 0.5), 1600, 300);
    out += g(text(0, 0, '…と かんがえられて いる', { size: 40, w: 900, fill: C.muted }), { x: 1600, y: 384, o: prog(t, frac(1, 0.76), 0.4) });
    out += kidShow('B', t, 1700, 835, { s: 0.6, start: cueE(1) - 0.6, n: 0 });
    return out;
  },
});

// 6. あたまの なかの けっかんも ひろがる ／ まだ ぜんぶは わかって いない
SCENES.push({
  id: 'blood',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const HX = 640, HY = 505, HS = 4.0, P = (x, y) => [HX + x * HS, HY + y * HS];
    out += g(headCut({ cut: 0, t }), { x: HX, y: HY, s: HS, o: prog(t, 0.2, 0.4) });
    const pt = (x, y) => P(x, y).map(v => v.toFixed(1)).join(' ');
    const d = `M ${pt(-10, 78)} Q ${pt(-12, 20)} ${pt(-6, -20)} Q ${pt(-2, -52)} ${pt(14, -62)} Q ${pt(26, -68)} ${pt(34, -58)}`;
    const wide = eio(prog(t, frac(0, 0.3), 1.2)), pulse = wide * (0.5 + 0.5 * Math.sin(t * 7));
    const vo = prog(t, cue(0) + 0.2, 0.5), w = lerp(14, 32, wide) + pulse * 3;
    out += `<path d="${d}" fill="none" stroke="#b5332a" stroke-width="${w + 8}" stroke-linecap="round" opacity="${vo}"/><path d="${d}" fill="none" stroke="${IC.blood}" stroke-width="${w}" stroke-linecap="round" opacity="${vo}"/>`;
    // ながれる ち
    const n = Math.round(lerp(4, 10, wide));
    for (let i = 0; i < n; i++) {
      const f = ((t * lerp(0.22, 0.42, wide) + i / n) % 1);
      out += `<path d="${d}" pathLength="1" fill="none" stroke="#ffd9d2" stroke-width="${lerp(7, 12, wide)}" stroke-linecap="round" stroke-dasharray="0.001 1" stroke-dashoffset="${-f}" opacity="${vo * 0.95}"/>`;
    }
    const [vx, vy] = P(-8, 0);
    out += lead(vx, vy, 1030, 420, prog(t, cue(0) + 0.8, 0.3), IC.blood) + pop(badge('けっかん', { fill: IC.blood, size: 50 }), t, cue(0) + 0.8, 1160, 420);
    out += pop(badge('キーンの とき、ひろがった', { fill: C.redUi, size: 50, pad: 40 }), t, frac(0, 0.4), 1370, 250, { end: cue(1) - 0.2 });
    out += g(text(0, 0, 'おとな 13にんの じっけん', { size: 36, w: 700, fill: C.muted }), { x: 1370, y: 330, o: win(t, frac(0, 0.62), cue(1) - 0.2, 0.3) });
    const [fx, fy] = P(60, -66);
    out += zapB(fx + 50, fy - 40, 1.2, -35, t, 0, win(t, frac(0, 0.3), cue(1) + 0.2, 0.3));
    // まだ わかって いない
    out += pop(text(0, 0, '？', { size: 230, w: 900, fill: C.ochre }), t, cue(1) + 0.6, 1400, 250);
    out += pop(badge('くわしい しくみは', { fill: C.ochre, size: 48, pad: 40 }), t, cue(1) + 1.0, 1400, 590);
    out += pop(badge('まだ ぜんぶは わかって いない', { fill: C.ochre, size: 48, pad: 40 }), t, cue(1) + 1.3, 1400, 690);
    return out;
  },
});

// 7. いそいで たべるほど キーンと しやすい ／ こどもは なりやすい
SCENES.push({
  id: 'fast',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(4) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('カナダの ちゅうがくせい　アイスの たべくらべ', { fill: C.blueUi, size: 42, pad: 40 }), t, 0.4, 1100, 150);
      [[500, 'いそいで', '5びょうより みじかく', 5, 73, FAST_RED, 20, 1, IC.pain], [1420, 'ゆっくり', '30びょうより ながく', 30, 72, SLOW_RED, 9, 2, C.accent]].forEach(([x, ttl, sub, sec, n, order, m, li, col], i) => {
        const st = cue(0) + 0.9 + i * 0.5;
        let c = card(830, 500);
        c += g(stopwatch(sec, col), { x: -300, y: -166, s: 0.95 });
        c += text(-230, -186, ttl, { size: 60, w: 900, anchor: 'start', fill: mix(col, '#000', 0.15) }) + text(-230, -126, sub, { size: 36, w: 700, anchor: 'start', fill: C.muted });
        const cnt = clamp((t - cue(li) - 1.0) / Math.max(1, cueE(li) - cue(li) - 1.6)) * m;
        c += g(dotGrid(n, order, cnt), { y: 18 });
        const no = prog(t, cue(li) + 0.6, 0.4);
        c += g(text(-30, 184, `${n}にんの うち`, { size: 44, w: 700, anchor: 'end' }) + text(-6, 180, `${Math.round(Math.min(cnt, m))}にん`, { size: 76, w: 900, anchor: 'start', fill: IC.pain }) + zap(300, 176, 0.9, 0), { o: no });
        a += pop(c, t, st, x, 480);
      });
      a += pop(badge('いそいで たべるほど キーンと しやすい', { fill: C.accent, size: 46, pad: 40 }), t, cue(3) + 0.2, 960, 794);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(4) - 0.2, 0.5);
    if (bO > 0) {
      let b = '';
      b += pop(card(560, 560) + g(person(260, '#f0a35e', 0.24), { y: 160 }) + text(0, 232, 'こども', { size: 54, w: 900 }), t, cue(4), 600, 440);
      b += pop(card(560, 560) + g(person(370, '#8fa9bd', 0.15), { y: 160 }) + text(0, 232, 'おとな', { size: 54, w: 900 }), t, cue(4) + 0.3, 1320, 440);
      const zk = prog(t, frac(4, 0.3), 0.3);
      b += zapB(480, 300, 1.1, -30, t, 0, zk) + zapB(600, 262, 1.2, 0, t, 2, zk) + zapB(720, 300, 1.1, 30, t, 4, zk);
      b += zapB(1320, 196, 0.8, 0, t, 1, zk * 0.9);
      b += pop(text(0, 0, '＞', { size: 150, w: 900, fill: C.ochre }), t, frac(4, 0.3), 960, 440);
      b += pop(badge('こどもは おとなより キーンと なりやすい', { fill: C.ochre, size: 46, pad: 40 }), t, frac(4, 0.45), 960, 792);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. こわい びょうきでは ない。ゆっくり たべる
SCENES.push({
  id: 'safe',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eef7ee"/>` + topBadge();
    // まる（だいじょうぶ）
    const ok = prog(t, cue(0) + 0.5, 0.5);
    out += g(`<circle r="92" fill="${C.green}"/><path d="M -42 2 L -12 34 L 46 -32" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 300, y: 250, s: Math.max(back(ok), 0.001), o: ok });
    out += pop(text(0, 0, 'だいじょうぶ', { size: 84, w: 900, fill: C.accent, anchor: 'start' }), t, cue(0) + 0.7, 430, 215);
    out += g(text(0, 0, 'こわい びょうきの しるしでは ない', { size: 50, w: 900, anchor: 'start' }), { x: 432, y: 310, o: prog(t, frac(0, 0.4), 0.4) });
    // ゆっくり たべる（おねえちゃんが つくえで すこしずつ）
    out += kidShow('S', t, 760, 985, { s: 0.85, start: 0.2, n: 0, bubble: false, eyes: 'smile' });
    out += `<rect x="150" y="800" width="900" height="300" rx="26" fill="#e9c896"/><rect x="150" y="800" width="900" height="26" rx="13" fill="#f6dfb8"/>`;
    out += kakigori(400, 800, 4.0);
    const ph = ((t - 0.9) / 3.6) % 1, go = t < 0.9 ? 0 : ph < 0.45 ? eio(ph / 0.45) : ph < 0.6 ? 1 : 1 - eio((ph - 0.6) / 0.4);
    out += spoon(lerp(470, 738, go), lerp(566, 712, go) - Math.sin(go * Math.PI) * 30, lerp(24, -8, go), 3.2, t > 0.9 && ph < 0.5 ? 0.6 : 0, true);
    out += g(text(0, 0, 'すこしずつ…', { size: 46, w: 900, fill: C.muted }), { x: 600, y: 470 + Math.sin(t * 2) * 6, o: prog(t, cue(1) + 0.6, 0.5) });
    out += pop(badge('いちばんの よぼう', { fill: C.blueUi, size: 46, pad: 38 }), t, cue(1) + 0.2, 1460, 420);
    out += pop(text(0, 0, 'ゆっくり たべる', { size: 96, w: 900, fill: C.blueUi }), t, frac(1, 0.5), 1460, 540);
    out += kidShow('B', t, 1170, 842, { s: 0.6, start: 0.5, n: 1, bubble: false, eyes: 'smile' });
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'のうが いたい ばしょを まちがえる', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['くちの てんじょうが ひえる', IC.cold], ['おなじ しんけいの なかま', '#b58900'], ['のうが かんちがい', IC.pain]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      a += g(text(0, 0, '（…と かんがえられて いる）', { size: 36, w: 700, fill: C.muted }), { x: 960, y: 760, o: prog(t, 5.2, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [`<g transform="translate(-6 34)">${kakigori(0, 0, 1.5)}</g>`, 'すこしずつ、くちの まえの ほうで とかす', C.ink],
        [`<circle r="48" fill="${IC.skin}"/>` + zap(0, -18, 0.55, 0) + `<path d="M 62 50 L 26 4" stroke="${IC.skinD}" stroke-width="16" stroke-linecap="round"/><circle cx="22" cy="0" r="10" fill="${IC.skinD}"/>`, 'キーンと したら、いたい ところを ゆびで さす', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'わざと いっきに たべたり のんだり しない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 48, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, [350, 490, 670][i]);
      });
      b += g(text(0, 0, 'おでこ？ こめかみ？', { size: 40, w: 900, fill: IC.pain, anchor: 'start' }), { x: 340, y: 562, o: prog(t, frac(2, 0.6), 0.4) });
      b += pop(`<g transform="scale(-1 1)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1660, 830, { s: 0.85 });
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
    out += g(text(0, 0, 'くわしくは サイトの「あたまが キーン」のページへ ／ 出典は 概要欄に', { size: 33, w: 700, fill: '#d9e6dc' }), { x: 980, y: 799, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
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
