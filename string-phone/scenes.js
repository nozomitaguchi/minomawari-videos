// みのまわり図鑑 動画「糸電話は、糸でつないだだけなのに、どうして声が届くの？」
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
const TOPIC = 'いとでんわ';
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
// みのまわり図鑑 動画「いとでんわは、どうして こえが とどくの？」
// 出どころ：everyday-trivia trivia/string-phone.md（メモ：ideas/notes/string-phone.md）
// 色の約束：いと＝あか、ふるえ＝きいろ（ひかる ところ・しろい つぶが すすむ むき）、こえ（くうきの なみ）＝オレンジ、くうきの つぶ＝みずいろ。
// 絵の約束：ふるえは ひだり（はなす ひと）から みぎ（きく ひと）へ すすむ。いとの ゆれは わかりやすく 大きめに かいた。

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
const maru = (r = 46) => `<circle r="${r}" fill="${C.accent}"/><circle r="${r * 0.5}" fill="none" stroke="#fff" stroke-width="${r * 0.2}"/>`;
const sankaku = (r = 46) => `<circle r="${r}" fill="${C.ochre}"/><path d="M 0 ${-r * 0.5} L ${r * 0.5} ${r * 0.36} L ${-r * 0.5} ${r * 0.36} Z" fill="none" stroke="#fff" stroke-width="${r * 0.18}" stroke-linejoin="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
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
const otext = (x, y, str, { size = 48, fill = C.ink, sw = 12 } = {}) => ctext(x, y, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` });
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};

// ---------- この動画の絵 ----------
const P = { cup: '#fbf3e2', cupD: '#cdb98f', inn: '#fff8e8', bot: '#8a6a3a', str: '#d6453a', wave: '#f6b500', voice: '#ff8a3c', air: '#6fb2dc', bandA: '#7fb8dc', bandB: '#8fcf9a', sky: '#e3f3fb', grass: '#c9e8b0', grassD: '#a9d490', floor: '#f1e6cf' };
const CUPL = 140;
// かみコップ（よこから）。(0,0) は そこの まんなか（いとを つける ところ）。dir：くちの ある むき（-1 ひだり / 1 みぎ）
//   shake：そこの ふるえの おおきさ。cut：なかが みえる え（くうきの つぶ つき。jig：つぶの ゆれ）
function cupH(dir, { L = CUPL, rb = 38, rm = 54, shake = 0, t = 0, band = P.bandA, cut = false, jig = 0 } = {}) {
  const mx = dir * L, hy = k => lerp(rb, rm, k);
  let o = `<path d="M 0 ${-rb} L ${mx} ${-rm} L ${mx} ${rm} L 0 ${rb} Z" fill="${cut ? P.inn : P.cup}"/>`;
  if (!cut) o += `<path d="M ${mx * 0.3} ${-hy(0.3)} L ${mx * 0.62} ${-hy(0.62)} L ${mx * 0.62} ${hy(0.62)} L ${mx * 0.3} ${hy(0.3)} Z" fill="${band}"/>`;
  if (cut) for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    const u = 0.1 + i * 0.16, v = (j - 2) / 2.6, dx = jig * Math.sin(t * 16 + u * 7 + j * 1.3);
    o += `<circle cx="${f1(mx * u + dx)}" cy="${f1(hy(u) * v * 0.86)}" r="${f1(L / 46)}" fill="${P.air}" opacity="0.85"/>`;
  }
  o += `<path d="M 0 ${-rb} L ${mx} ${-rm} M 0 ${rb} L ${mx} ${rm}" stroke="${P.cupD}" stroke-width="${cut ? L / 40 : 5}" stroke-linecap="round" fill="none"/>`;
  if (cut) o += `<circle cx="${mx}" cy="${-rm}" r="${L / 44}" fill="#fff" stroke="${P.cupD}" stroke-width="${L / 90}"/><circle cx="${mx}" cy="${rm}" r="${L / 44}" fill="#fff" stroke="${P.cupD}" stroke-width="${L / 90}"/>`;
  else o += `<rect x="${mx - 6}" y="${-rm - 4}" width="12" height="${rm * 2 + 8}" rx="6" fill="#fff" stroke="${P.cupD}" stroke-width="4"/>`;
  const bw = cut ? L / 36 : 7, b = shake * Math.sin(t * 38);
  if (shake > 0.3) o += [-1, 1].map(sg => `<path d="M 0 ${-rb} Q ${f1(sg * shake * 2.4)} 0 0 ${rb}" stroke="${P.wave}" stroke-width="${f1(bw * 0.8)}" fill="none" stroke-linecap="round" opacity="0.6"/>`).join('');
  o += `<path d="M 0 ${-rb} Q ${f1(b * 2)} 0 0 ${rb}" stroke="${shake > 0.3 ? P.bot : P.cupD}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  return o;
}
// いと：(x1,y1)→(x2,y2)。sag：たるみ。amp：ふるえ。k0〜k1：ふるえて いる はんい。decay：すすむと よわく なる
function strLine(x1, y1, x2, y2, t, { sag = 0, amp = 0, k0 = 0, k1 = 1, decay = 0, w = 7, col = P.str, waves = 10, hz = 2.2, glow = 1, dots = true } = {}) {
  const n = 140, pts = [];
  const A = k => (amp <= 0 || k < k0 || k > k1) ? 0 : amp * Math.exp(-decay * (k - k0)) * Math.min(1, (k - k0) * 20 + 0.3, (k1 - k) * 30, (1 - k) * 20 + 0.3);
  const at = k => [lerp(x1, x2, k), lerp(y1, y2, k) + sag * 4 * k * (1 - k) + A(k) * Math.sin((k * waves - t * hz) * Math.PI * 2)];
  for (let i = 0; i <= n; i++) pts.push(at(i / n));
  let o = '';
  if (amp > 0 && glow > 0) for (let j = 0; j < 20; j++) {
    const a = j / 20, b = (j + 1) / 20, m = A((a + b) / 2) / amp; if (m < 0.04) continue;
    o += pline(pts.slice(Math.floor(a * n), Math.floor(b * n) + 1), w + 20, P.wave, `opacity="${(0.5 * glow * m).toFixed(2)}"`);
  }
  o += pline(pts, w, col);
  if (amp > 0 && dots) for (let j = 0; j < 3; j++) {
    const k = (((t * 0.5 + j / 3) % 1) + 1) % 1, m = A(k) / amp; if (m < 0.06) continue;
    const p = at(k); o += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(w * 1.5)}" fill="#fff" stroke="${P.wave}" stroke-width="5" opacity="${Math.min(1, m * 1.5).toFixed(2)}"/>`;
  }
  return o;
}
// こえの なみ（おうぎ）。(x,y) から dir（1 みぎ / -1 ひだり）へ ひろがる
function arcs(x, y, dir, t, { n = 3, r0 = 20, span = 120, col = P.voice, w = 8, o = 1, ang = 0.6, fade = 1, speed = 1.1 } = {}) {
  if (o <= 0) return ''; let s = '';
  for (let i = 0; i < n; i++) {
    const ph = (((t * speed + i / n) % 1) + 1) % 1, r = r0 + ph * span, x1 = x + dir * Math.cos(ang) * r, dy = Math.sin(ang) * r;
    s += `<path d="M ${f1(x1)} ${f1(y - dy)} A ${f1(r)} ${f1(r)} 0 0 ${dir > 0 ? 1 : 0} ${f1(x1)} ${f1(y + dy)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${(o * Math.pow(1 - ph, fade) * Math.min(1, ph * 6)).toFixed(2)}"/>`;
  }
  return s;
}
// コップを もった こども。role：'say'（ひだりに たって、みぎへ はなす）/ 'hear'（みぎに たって、ひだりの みみに あてる）
// かえす もの：{ svg, bx, by }（bx, by は コップの そこ＝いとの はし）
const KBOB = (who, hop) => (who === 'S' ? Math.sin(NOW.t * 2.2) * 3 : Math.sin((NOW.t + 1) * 2.6 + 1) * 3) - hop;
function kidCup(who, t, x, y, role, { s = 0.62, shake = 0, band = P.bandA, n = 0, look = null, eyes = null, bubble = false } = {}) {
  const say = role === 'say', hop = talking(who) ? Math.abs(Math.sin(NOW.t * 9)) * 14 : 0, bob = KBOB(who, hop);
  const kid = kidShow(who, t, x, y, { s, start: -1, n, enter: 'pop', act: 'bounce', pose: say ? 'think' : 'pointL', look: look || [say ? 6 : -6, 0], eyes, mouth: say ? 'open' : null, bubble });
  const cy = y + ((say ? (who === 'S' ? -320 : -242) : (who === 'S' ? -338 : -274)) + bob) * s;
  const bx = say ? x + (18 + CUPL) * s : x - ((who === 'S' ? 84 : 80) + CUPL) * s;
  const hand = say ? (who === 'S' ? [100, -315] : [73, -247]) : (who === 'S' ? [-126, -283] : [-98, -223]);
  const cup = g(cupH(say ? -1 : 1, { shake, t: NOW.t, band }), { x: bx, y: cy, s }) + `<circle cx="${f1(x + hand[0] * s)}" cy="${f1(y + (hand[1] + bob) * s)}" r="${15 * s}" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="2"/>`;
  return { svg: kid + cup, bx, by: cy };
}
// ちいさな いとでんわ（コップ 2つ と いと）。(x1,y) と (x2,y) が そこ
const miniPhone = (x1, x2, y, t, { s = 0.7, amp = 0, sag = 0, k1 = 1, shakeL = 0, shakeR = 0, w = 6, decay = 0 } = {}) =>
  strLine(x1, y, x2, y, t, { amp, sag, k1, w, decay, waves: Math.max(3, (x2 - x1) / 90) }) + g(cupH(-1, { shake: shakeL, t, band: P.bandA }), { x: x1, y, s }) + g(cupH(1, { shake: shakeR, t, band: P.bandB }), { x: x2, y, s });
// つまむ て（うえから）。(0,0) が つまむ ところ。k：0 ひらく 〜 1 つまむ
const pinchHand = (k = 1) => {
  const op = (1 - k) * 30, sk = CH.skin, sd = CH.skinShade;
  const fin = (x0, y0, x1, y1) => `<path d="M ${x0} ${y0} L ${x1} ${y1}" stroke="${sd}" stroke-width="42" stroke-linecap="round"/><path d="M ${x0} ${y0} L ${x1} ${y1}" stroke="${sk}" stroke-width="35" stroke-linecap="round"/>`;
  return `<path d="M 8 -200 L 30 -900" stroke="#6fa8c9" stroke-width="104" stroke-linecap="round"/><path d="M 8 -214 L 9 -190" stroke="#5a93b5" stroke-width="112" stroke-linecap="butt"/>` +
    `<ellipse cx="6" cy="-150" rx="68" ry="62" fill="${sk}" stroke="${sd}" stroke-width="4"/>` + fin(-42, -118, -12 - op, -16) + fin(46, -116, 12 + op, -16);
};
const earIcon = () => `<path d="M -30 -70 C 40 -96 78 -30 56 26 C 44 62 20 84 -6 78 C -26 72 -22 48 -10 36 C -26 20 -44 -30 -30 -70 Z" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="6" stroke-linejoin="round"/><path d="M -6 -44 C 26 -52 40 -14 28 12 C 22 26 10 32 4 28" fill="none" stroke="${CH.skinShade}" stroke-width="8" stroke-linecap="round"/><path d="M 2 -14 Q 14 -4 4 10" fill="none" stroke="${CH.skinShade}" stroke-width="7" stroke-linecap="round"/>`;
// かお（ちいさな え用）
const faceOf = (who, s = 1, { mouth = 'smile' } = {}) => {
  const m = mouth === 'open' ? `<ellipse cx="0" cy="46" rx="13" ry="11" fill="#8e3b33"/>` : `<path d="M -14 44 Q 0 58 14 44" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/>`;
  const eyes = `<circle cx="-34" cy="4" r="10" fill="${CH.line}"/><circle cx="34" cy="4" r="10" fill="${CH.line}"/><circle cx="-54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><circle cx="54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/>`;
  if (who === 'S') return `<g transform="scale(${s})"><path d="M 50 -96 Q 120 -112 146 -50 Q 158 10 130 70 Q 136 10 112 -36 Q 96 -70 56 -66 Z" fill="${CH.hairG}"/><circle r="92" fill="${CH.skin}"/><path d="M -93 -2 Q -98 -98 0 -100 Q 98 -98 93 -2 Q 88 -40 64 -56 Q 30 -70 0 -68 Q -30 -70 -64 -56 Q -88 -40 -93 -2 Z" fill="${CH.hairG}"/><ellipse cx="74" cy="-84" rx="13" ry="19" fill="${CH.clip}" transform="rotate(40 74 -84)"/>${eyes}${m}</g>`;
  return `<g transform="scale(${s})"><circle cx="-88" cy="8" r="16" fill="${CH.skin}"/><circle cx="88" cy="8" r="16" fill="${CH.skin}"/><circle r="90" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/>${eyes}${m}</g>`;
};
const parkBg = () => `<rect width="1920" height="1080" fill="${P.sky}"/>` + cloud(520, 200, 1.0) + cloud(1380, 150, 0.8) + tree(1130, 720, 1.5, '#7cc082') + tree(820, 716, 1.1, '#8fcf8c') +
  `<path d="M 0 700 Q 480 670 960 696 Q 1440 720 1920 690 L 1920 1080 L 0 1080 Z" fill="${P.grass}"/><path d="M 0 700 Q 480 670 960 696 Q 1440 720 1920 690" fill="none" stroke="${P.grassD}" stroke-width="10"/>`;
const OPTS = [['①', 'いと そのものが、こえで ふるえて つたえるから'], ['②', 'こえの くうきが、いとの なかを とおるから'], ['③', 'いとの なかを、でんきが ながれるから']];

// 1. つかみ：かみコップ 2つを いとで つないだ いとでんわ。はなれて いても こえが きこえる
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = parkBg();
    // はなす（ひだり・おねえちゃん）→ きく（みぎ・おとうと）
    const go = prog(t, c1 + 0.4, 0.4), k1 = prog(t, c1 + 0.5, 1.6), got = prog(t, c1 + 2.0, 0.4);
    const A = kidCup('S', t, 320, 830, 'say', { shake: 4 * go, n: 0 });
    const B = kidCup('B', t, 1600, 830, 'hear', { shake: 4 * got, band: P.bandB, n: 1, eyes: got > 0.5 ? 'wide' : null, bubble: true });
    // いと
    const hi = win(t, cueF(0, 0.45), c1 - 0.1, 0.3);
    if (hi > 0) out += `<line x1="${A.bx}" y1="${A.by}" x2="${B.bx}" y2="${B.by}" stroke="${P.wave}" stroke-width="${24 + 6 * Math.sin(t * 6)}" stroke-linecap="round" opacity="${0.55 * hi}"/>`;
    out += strLine(A.bx, A.by, B.bx, B.by, t, { amp: 6 * go, k1 });
    out += A.svg + B.svg;
    // きこえた しるし
    if (got > 0) for (let i = 0; i < 3; i++) { const a = (-150 + i * 30) * Math.PI / 180, r0 = 70 + 6 * Math.sin(t * 8), r1 = r0 + 30; out += `<line x1="${f1(B.bx + 60 + Math.cos(a) * r0)}" y1="${f1(B.by + Math.sin(a) * r0)}" x2="${f1(B.bx + 60 + Math.cos(a) * r1)}" y2="${f1(B.by + Math.sin(a) * r1)}" stroke="${P.voice}" stroke-width="8" stroke-linecap="round" opacity="${got}"/>`; }
    const lo = 1 - prog(t, c1 - 0.2, 0.3);
    out += tag(A.bx - 50, A.by - 40, 560, 430, 'かみコップ', prog(t, c0 + 0.3, 0.3) * lo, { size: 44 });
    out += tag(960, (A.by + B.by) / 2 - 4, 960, 500, 'いと', prog(t, cueF(0, 0.45), 0.3) * lo, { size: 44, col: P.str });
    out += lab(960, 330, 'いとでんわ', prog(t, cueF(0, 0.75), 0.3) * lo, { size: 54 });
    out += lab(960, 480, 'いとで つないだ だけ', win(t, c3 + 0.2, cueE(3) + 0.8, 0.3), { size: 48, col: P.str });
    out += pop(bigQ(170), t, cueF(3, 0.45), 960, 310);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${P.str}">いとでんわ</tspan>は、どうして</text>`, { x: 960, y: 360, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blue}">こえ</tspan>が とどくの？</text>`, { x: 960, y: 530, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) out += g(miniPhone(620, 1300, 760, t, { s: 1.0, amp: 7, k1: prog(t, tt0 + 1.8, 1.6), shakeL: 4, shakeR: 4 * prog(t, tt0 + 3.3, 0.3), w: 7 }), { o: bo });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして こえが とどくの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // いとでんわの え。さいごに コップの そこが ひかる
    const gl = prog(t, cue(4) + 0.8, 0.5), XX = 1690, YY = 330, pu = 0.6 + 0.4 * Math.sin(t * 7);
    let ic = `<rect x="-170" y="-130" width="340" height="230" rx="26" fill="#fff" filter="url(#shadow)"/>` + miniPhone(-62, 62, -14, t, { s: 0.6, w: 5 });
    ic += [-62, 62].map(x => `<ellipse cx="${x}" cy="-14" rx="${16 + 4 * pu}" ry="${36 + 4 * pu}" fill="none" stroke="${P.wave}" stroke-width="9" opacity="${gl}"/>`).join('');
    out += pop(ic, t, cue(0) + 0.6, XX, YY);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: XX, y: 140, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.5, 0.3)) });
    out += burst(XX, 500, 'コップの そこ', t, cue(4) + 1.2, { col: C.blueUi, size: 32 });
    out += kidShow('S', t, 1760, 890, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 640, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. こえを だすと、コップの なかの くうきが ふるえ、そこも ぶるぶる ふるえる
SCENES.push({
  id: 'cup',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), MX = 440, BX = 1010, Y = 500;
    let out = paperBg() + `<rect x="0" y="760" width="1920" height="320" fill="${P.floor}"/>`;
    const jig = prog(t, cueF(0, 0.45), 0.6), sh = prog(t, c1 + 0.5, 0.8), k1 = prog(t, cueE(1) - 0.2, 1.6);
    // いと（みぎへ つづく）
    out += strLine(BX, Y, 1960, Y, t, { amp: 10 * prog(t, cueE(1) - 0.2, 0.4), k1, w: 10, waves: 7 });
    // おおきな コップ（なかが みえる え）
    out += g(cupH(-1, { L: BX - MX, rb: 150, rm: 214, shake: 13 * sh, t, cut: true, jig: 16 * jig }), { x: BX, y: Y });
    // こえ
    const vo = prog(t, c0 + 0.2, 0.4);
    out += kidShow('S', t, 200, 820, { s: 0.8, start: 0.1, n: 0, mouth: 'open', look: [7, 0], bubble: false });
    out += arcs(250, 820 - 320 * 0.8, 1, t, { n: 4, r0: 40, span: 440, ang: 0.4, w: 13, o: vo, fade: 0.6 });
    out += tag(520, Y - 150, 520, 190, 'こえ', prog(t, c0 + 0.5, 0.3), { size: 46, col: P.voice });
    out += tag(790, Y + 70, 760, 800, 'くうきが ふるえる', prog(t, cueF(0, 0.45) + 0.3, 0.3), { size: 46, col: C.blueUi });
    out += tag(BX, Y - 150, 1330, 250, 'そこも ふるえる', prog(t, cueF(1, 0.3), 0.3), { size: 46, col: P.bot });
    out += burst(1420, 720, 'ぶるぶる', t, cueF(1, 0.55), { col: P.bot, size: 56, shake: 3, fill: '#fff8dc' });
    out += tag(1560, Y, 1640, 380, 'いと', prog(t, c1 - 0.3, 0.3), { size: 42, col: P.str });
    out += topBadge();
    return out;
  },
});

// 4. ふるえの リレー：そこ → いと → あいての そこ → くうき → みみ
SCENES.push({
  id: 'relay',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), Y = 500, LB = 480, RB = 1340, L = 300;
    let out = paperBg();
    const k1 = prog(t, c0 + 0.5, Math.max(2.0, cueE(0) - c0 - 1.0)), shR = prog(t, c1 + 0.3, 0.6), jigR = prog(t, cueF(2, 0.25), 0.6), hear = prog(t, cueF(2, 0.6), 0.5);
    // こえ（ひだりから はいる）
    out += arcs(60, Y, 1, t, { n: 3, r0: 30, span: 150, ang: 0.5, w: 9 });
    out += strLine(LB, Y, RB, Y, t, { amp: 9, k1, w: 9, waves: 9 });
    out += g(cupH(-1, { L, rb: 88, rm: 126, shake: 9, t, cut: true, jig: 8 }), { x: LB, y: Y });
    out += g(cupH(1, { L, rb: 88, rm: 126, shake: 9 * shR, t, cut: true, jig: 8 * jigR }), { x: RB, y: Y });
    // みみ
    out += g(earIcon(), { x: 1800, y: Y, s: 1.25 });
    out += arcs(RB + L + 16, Y, 1, t, { n: 3, r0: 14, span: 100, ang: 0.6, w: 8, o: hear });
    // じゅんばんの ふだ（うえ）
    const steps = [['① そこ', P.bot, 0.3], ['② いと', P.str, c0 + 0.5], ['③ あいての そこ', P.bot, c1 + 0.3], ['④ くうき → みみ', C.blueUi, cueF(2, 0.25)]];
    const ws = steps.map(([s]) => tw(s, 40, 700, 0.04) + 68), gap = 70, tot = ws.reduce((a, b) => a + b, 0) + gap * 3; let cx = 960 - tot / 2;
    steps.forEach(([s, col, st], i) => {
      out += pop(badge(s, { fill: col, size: 40 }), t, st, cx + ws[i] / 2, 200);
      if (i < 3) out += g(arrow2(cx + ws[i] + 12, 200, cx + ws[i] + gap - 12, 200, C.muted, 8), { o: prog(t, steps[i + 1][2], 0.3) });
      cx += ws[i] + gap;
    });
    out += tag(LB, Y + 96, LB - 90, 720, 'そこが ふるえる', 1 - prog(t, c1 - 0.2, 0.3), { size: 42, col: P.bot });
    out += tag(910, Y + 14, 910, 720, 'いとを つたわる', win(t, c0 + 0.9, c2 - 0.2, 0.3), { size: 42, col: P.str });
    out += tag(RB, Y - 96, RB - 60, 330, 'あいての そこ', win(t, c1 + 0.5, cue(3) - 0.2, 0.3), { size: 42, col: P.bot });
    out += tag(RB + 170, Y + 60, RB + 150, 720, 'くうきが ふるえる', win(t, cueF(2, 0.25) + 0.3, cue(3) - 0.2, 0.3), { size: 42, col: C.blueUi });
    out += burst(1690, 320, 'きこえた！', t, cueF(2, 0.8), { col: C.accent, size: 44 });
    out += kidShow('K', t, 700, 850, { s: 0.6, start: cue(3) - 0.5, n: 0 });
    out += topBadge();
    return out;
  },
});

// 5. こえの くうきが いとの なかを とおるのでは ない。いと そのものが ふるえる。くうきの なかの こえは だんだん よわく、いとは よく つたえる
SCENES.push({
  id: 'myth',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const aO = 1 - prog(t, c2 - 0.7, 0.4);
    if (aO > 0) {
      // ✕：いとの なかを くうきが とおる
      const q1 = 'こえの くうきが いとの なかを とおる？';
      let a = card(820, 560) + ctext(0, -210, q1, { size: fit(q1, 740, 44, 900), w: 900 });
      a += `<rect x="-340" y="-66" width="680" height="92" rx="46" fill="#fdeeee" stroke="${P.str}" stroke-width="9"/>`;
      for (let i = 0; i < 5; i++) { const ph = (((t * 0.35 + i / 5) % 1) + 1) % 1, x = -300 + ph * 600; a += g(`<path d="M -8 -24 A 30 30 0 0 1 -8 24" fill="none" stroke="${P.voice}" stroke-width="8" stroke-linecap="round"/><path d="M 12 -16 A 20 20 0 0 1 12 16" fill="none" stroke="${P.voice}" stroke-width="7" stroke-linecap="round"/>`, { x, y: -20, o: Math.min(1, ph * 6, (1 - ph) * 6) }); }
      a += ctext(0, 70, '（いとを ふとい くだに した え）', { size: 30, w: 700, fill: C.muted });
      const bt = cueF(0, 0.7);
      a += g(batsu(72), { x: 300, y: 150, o: prog(t, bt, 0.25), s: lerp(1.5, 1, eo(prog(t, bt, 0.3))) });
      a += g(ctext(-60, 172, 'くうきは とおらない', { size: 46, w: 900, fill: C.red }), { o: prog(t, bt + 0.2, 0.3) });
      out += g(pop(a, t, 0.2, 490, 470), { o: aO });
      // ○：いと そのものが ふるえる
      const q2 = 'いと そのものが こまかく ふるえる';
      let b = card(820, 560) + ctext(0, -210, q2, { size: fit(q2, 740, 44, 900), w: 900 });
      b += strLine(-340, -20, 340, -20, t, { amp: 26, w: 16, waves: 6, hz: 2.6 });
      const mt = cueF(1, 0.6);
      b += g(maru(72), { x: 300, y: 150, o: prog(t, mt, 0.25), s: lerp(1.5, 1, eo(prog(t, mt, 0.3))) });
      b += g(ctext(-60, 172, 'いとが ふるえを はこぶ', { size: 46, w: 900, fill: C.accent }), { o: prog(t, mt + 0.2, 0.3) });
      out += g(pop(b, t, c1 - 0.3, 1430, 470), { o: aO });
    }
    const bO = prog(t, c2 - 0.4, 0.4);
    if (bO > 0) {
      const Y1 = 330, Y2 = 650, XS = 300, XL = 1620;
      // うえ：くうきの なかを すすむ こえ（だんだん よわく なる）
      let b = lab(XS, Y1 - 150, 'くうきの なか', 1, { size: 40, col: C.blueUi });
      b += g(faceOf('S', 0.72, { mouth: 'open' }), { x: XS, y: Y1 }) + g(faceOf('B', 0.72), { x: XL, y: Y1 });
      b += arcs(XS + 80, Y1, 1, t, { n: 6, r0: 20, span: 900, ang: 0.24, w: 13, fade: 1.9, speed: 0.4 });
      b += lab(1130, Y1 + 150, 'だんだん よわく なる', prog(t, cueF(2, 0.5), 0.3), { size: 46, col: C.blueUi });
      // した：いと（くうきより よく つたえる）
      const lo = prog(t, c3 - 0.3, 0.4);
      let l2 = lab(XS, Y2 - 150, 'いと', 1, { size: 40, col: P.str });
      l2 += g(faceOf('S', 0.72, { mouth: 'open' }), { x: XS, y: Y2 }) + g(faceOf('B', 0.72), { x: XL, y: Y2 });
      l2 += miniPhone(XS + 200, XL - 222, Y2 + 26, t, { s: 1.0, amp: 8, shakeL: 5, shakeR: 5, w: 8 });
      l2 += lab(960, Y2 + 150, 'くうきより おとを よく つたえる', prog(t, cueF(3, 0.45), 0.3), { size: 46, col: C.accent });
      l2 += burst(XL + 40, Y2 - 135, 'とどく！', t, cueF(3, 0.7), { col: C.accent, size: 38 });
      out += g(b + g(l2, { o: lo }), { o: bO });
    }
    out += topBadge();
    return out;
  },
});

// 6. ピンと はる・だらんと たるむ・ゆびで つまむ（見せ場）
SCENES.push({
  id: 'tight',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = parkBg();
    // だらん：ふたりが ちかづいて いとが たるむ（c2〜c3）
    const sl = eio(prog(t, c2 - 0.2, 1.0)) * (1 - eio(prog(t, c3 - 0.5, 0.9)));
    const pin = eo(prog(t, cueF(3, 0.45), 0.5)), come = eo(prog(t, c3 + 0.3, 0.9));
    const heard = 1 - Math.max(sl * 0.85, pin);
    const A = kidCup('B', t, 300 + 80 * sl, 830, 'say', { shake: 4, n: 0 });
    const B = kidCup('S', t, 1620 - 80 * sl, 830, 'hear', { shake: 4 * heard, band: P.bandB, n: 1, eyes: pin > 0.5 ? 'wide' : null, bubble: true });
    out += strLine(A.bx, A.by, B.bx, B.by, t, { amp: 6 + 2 * prog(t, c1, 0.4) * (1 - sl), sag: 170 * sl, k1: pin > 0.5 ? 0.5 : 1, decay: 7 * sl });
    // にげる ふるえ（だらんの とき）
    if (sl > 0.5) for (let i = 0; i < 7; i++) {
      const ph = (((t * 0.7 + i / 7) % 1) + 1) % 1, k = 0.06 + i * 0.045, x = lerp(A.bx, B.bx, k), y = lerp(A.by, B.by, k) + 170 * sl * 4 * k * (1 - k);
      out += `<circle cx="${f1(x + (rnd(i, 3) - 0.5) * 50 * ph)}" cy="${f1(y + (i % 2 ? 1 : -1) * (14 + ph * 60))}" r="${f1(7 * (1 - ph) + 2)}" fill="${P.wave}" opacity="${((1 - ph) * (sl - 0.5) * 2).toFixed(2)}"/>`;
    }
    out += A.svg + B.svg;
    // きこえる しるし
    if (heard > 0.5) for (let i = 0; i < 3; i++) { const a = (-150 + i * 30) * Math.PI / 180, r0 = 70 + 6 * Math.sin(t * 8), r1 = r0 + 30; out += `<line x1="${f1(B.bx + 60 + Math.cos(a) * r0)}" y1="${f1(B.by + Math.sin(a) * r0)}" x2="${f1(B.bx + 60 + Math.cos(a) * r1)}" y2="${f1(B.by + Math.sin(a) * r1)}" stroke="${P.voice}" stroke-width="8" stroke-linecap="round" opacity="${(heard - 0.5) * 2}"/>`; }
    // つまむ て
    const mx = (A.bx + B.bx) / 2, my = (A.by + B.by) / 2;
    if (come > 0) out += g(pinchHand(pin), { x: mx, y: my + 4 - (1 - come) * 700, s: 0.9 });
    // ふだ
    out += tag(700, lerp(A.by, B.by, 0.3) - 6, 700, 470, 'ピン！', win(t, c0 + 0.5, c2 - 0.3, 0.3), { size: 50, col: P.str });
    out += tag(1150, lerp(A.by, B.by, 0.7) - 6, 1150, 470, 'つよく つたわる', win(t, c1 + 0.3, c2 - 0.3, 0.3), { size: 44, col: C.accent });
    out += tag(620, lerp(A.by, B.by, 0.2) + 100, 640, 450, 'ふるえが にげる', win(t, cueF(2, 0.35), c3 - 0.4, 0.3), { size: 44, col: C.ochre });
    out += tag(mx - 150, my, 520, 470, 'ここまで', win(t, c4 + 0.2, 1e9, 0.3) * pin, { size: 42, col: P.str });
    out += tag(mx + 250, my + 4, 1160, 770, 'つたわらない', win(t, cueF(4, 0.5), 1e9, 0.3) * pin, { size: 44, col: C.red });
    out += pop(bigQ(130), t, c3 + 0.9, mx + 330, my - 190, { end: c4 });
    // じょうたい（ひだりうえ）と きこえかた（みぎうえ）
    const st = t < c2 - 0.3 ? 0 : t < c3 - 0.3 ? 1 : 2, T0 = [0.3, c2 - 0.3, c3 - 0.3][st];
    const names = ['ピンと はる', 'だらんと たるむ', 'ゆびで つまむ'], cols = [P.str, C.ochre, C.blueUi];
    out += pop(card(520, 130) + ctext(0, 2, names[st], { size: 54, w: 900, fill: cols[st] }), t, T0, 500, 200);
    const R0 = [c0 + 1.2, cueF(2, 0.6), c4 + 0.3][st];
    const res = [[maru(40), 'よく きこえる', C.accent], [sankaku(40), 'きこえにくい', C.ochre], [batsu(40), 'きこえない', C.red]][st];
    out += pop(card(560, 130) + g(res[0], { x: -200, y: 0 }) + text(-140, 2, res[1], { size: 50, w: 900, fill: res[2], anchor: 'start' }), t, R0, 1420, 200);
    out += topBadge();
    return out;
  },
});

// 7. おうちの でんわは でんきの しんごう。いとでんわは でんきを つかわず、ふるえの まま はこぶ
const telIcon = () => `<rect x="-78" y="-10" width="156" height="96" rx="18" fill="#6b7b8c"/><rect x="-46" y="14" width="92" height="56" rx="8" fill="#e9eef2"/>` +
  [0, 1, 2].map(i => [0, 1].map(j => `<circle cx="${-26 + i * 26}" cy="${32 + j * 22}" r="6" fill="#6b7b8c"/>`).join('')).join('') +
  `<path d="M -92 -22 Q 0 -78 92 -22" fill="none" stroke="#3c4854" stroke-width="26" stroke-linecap="round"/><rect x="-112" y="-40" width="44" height="40" rx="14" fill="#3c4854"/><rect x="68" y="-40" width="44" height="40" rx="14" fill="#3c4854"/>`;
const bolt = () => `<path d="M 6 -26 L -14 4 L 0 4 L -8 26 L 16 -6 L 2 -6 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`;
SCENES.push({
  id: 'electric',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    // おうちの でんわ
    let a = card(840, 540) + ctext(0, -205, 'おうちの でんわ', { size: 50, w: 900 });
    a += `<path d="M -190 20 C -90 70 90 -30 190 20" fill="none" stroke="#555d66" stroke-width="8" stroke-linecap="round"/>`;
    const wy = x => 20 + 37.5 * (x / 190) * (1 - (x / 190) ** 2) * -1.6;
    const el = prog(t, c0 + 1.0, 0.4);
    for (let i = 0; i < 3; i++) { const ph = (((t * 0.6 + i / 3) % 1) + 1) % 1, x = -170 + ph * 340; a += g(bolt(), { x, y: wy(x) - 4, o: el * Math.min(1, ph * 6, (1 - ph) * 6) }); }
    a += g(telIcon(), { x: -280, y: -20, s: 1.0 }) + g(telIcon(), { x: 280, y: -20, s: 1.0 });
    const cp1 = 'おとを でんきの しんごうに かえる';
    a += g(ctext(0, 180, cp1, { size: fit(cp1, 760, 44, 900), w: 900, fill: C.blueUi }), { o: prog(t, cueF(0, 0.45), 0.3) });
    out += pop(a, t, 0.2, 480, 440);
    // いとでんわ
    let b = card(840, 540) + ctext(0, -205, 'いとでんわ', { size: 50, w: 900 });
    const fast = prog(t, c2 + 0.2, 0.4);
    b += miniPhone(-200, 200, -20, t * (1 + fast * 1.5), { s: 0.85, amp: 7, shakeL: 4, shakeR: 4, w: 7 });
    b += g(g(bolt(), { s: 1.3 }) + `<path d="M -34 -34 L 34 34" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/><circle r="46" fill="none" stroke="${C.red}" stroke-width="8"/>`, { x: 320, y: -170, o: prog(t, cueF(1, 0.2), 0.3), s: 0.8 });
    b += g(ctext(0, 150, 'でんきは つかわない', { size: 44, w: 900, fill: C.red }), { o: prog(t, cueF(1, 0.2), 0.3) });
    b += g(ctext(0, 212, 'ふるえの まま こえを はこぶ', { size: 42, w: 900, fill: C.accent }), { o: prog(t, cueF(1, 0.55), 0.3) });
    out += pop(b, t, c1 - 0.3, 1440, 440);
    out += lab(960, 790, 'おとは とても はやい → おくれは わからない', prog(t, c2 + 0.4, 0.3), { size: 46, col: C.accent });
    out += topBadge();
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['そこが ふるえる', P.bot], ['いとが つたえる', P.str], ['つまむと とまる', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c6 = cue(6);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'かみコップ 2つと たこいとで つくる', C.ink, c1],
        [warnIcon(0.5), 'そこの あなは、おとなに あけて もらう', C.red, c2],
        [okIcon(), 'ピン・だらん・つまむ で きこえかたを くらべる', C.ink, c3],
        [okIcon(), 'ゆび 1ぽんで、こえを とめられる', C.ink, c4],
        [warnIcon(0.5), 'いとを つよく ひっぱりすぎない', C.red, c5],
        [warnIcon(0.5), 'いとを くびに まかない・ひっかけない', C.red, c6],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 292 + i * 94); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#eef6f1') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) p += g(clip('lk1', miniPhone(-110, 110, -110, t, { s: 0.85, sag: 120, w: 6 })) + cap('コップ 2つ と たこいと'), { o: p1 });
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        // さかさまの コップの そこに、おとなが つまようじで あなを あける
        const dn = 0.5 + 0.5 * Math.sin((t - c2) * 3);
        let q = `<path d="M -92 -20 L 92 -20 L 128 160 L -128 160 Z" fill="${P.cup}" stroke="${P.cupD}" stroke-width="5"/><ellipse cx="0" cy="-20" rx="92" ry="22" fill="#fff" stroke="${P.cupD}" stroke-width="5"/><circle cx="0" cy="-20" r="5" fill="${P.bot}"/>`;
        q += g(`<path d="M 0 0 L 22 -150" stroke="#c9a15a" stroke-width="7" stroke-linecap="round"/>` + g(pinchHand(1), { x: 16, y: -110, s: 0.5, r: 8 }), { x: 0, y: -22 - dn * 26 });
        q += lab(-170, -200, 'おとな', 1, { size: 34, col: C.accent });
        p += g(clip('lk2', q, '#fdf3d8') + cap('あなは おとなが あける', C.red), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const r1 = prog(t, c3 + 0.3, 0.3), r2 = prog(t, cueF(3, 0.3), 0.3), r3 = prog(t, cueF(3, 0.48), 0.3);
        let q = g(miniPhone(-170, 90, -200, t, { s: 0.42, amp: 4, w: 5 }) + g(maru(30), { x: 210, y: -200 }), { o: r1 });
        q += g(miniPhone(-150, 70, -80, t, { s: 0.42, sag: 46, amp: 4, decay: 9, w: 5 }) + g(sankaku(30), { x: 210, y: -60 }), { o: r2 });
        q += g(miniPhone(-170, 90, 80, t, { s: 0.42, amp: 4, k1: 0.5, w: 5 }) + `<circle cx="-40" cy="74" r="16" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="3"/>` + g(batsu(30), { x: 210, y: 80 }), { o: r3 });
        p += g(clip('lk3', q) + cap('3つで くらべよう'), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        const q = strLine(-290, 40, 290, 40, t, { amp: 9, k1: 0.5, w: 9, waves: 6 }) + g(pinchHand(1), { x: 0, y: 44, s: 0.8 });
        p += g(clip('lk4', q, '#fdf3d8') + cap('つまむと こえが とまる'), { o: p4 });
      }
      const p5 = win(t, c5 - 0.1, c6 - 0.1, 0.3);
      if (p5 > 0) {
        const pl = Math.sin(t * 9) * 5;
        let q = miniPhone(-70 - pl, 70 + pl, -60, t, { s: 0.7, w: 6 });
        q += arrow2(-190, 40, -250 - pl, 40, C.red, 12) + arrow2(190, 40, 250 + pl, 40, C.red, 12);
        q += g(batsu(54), { x: 0, y: -190, o: prog(t, c5 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c5 + 0.6, 0.3))) });
        p += g(clip('lk5', q) + cap('つよく ひっぱらない', C.red), { o: p5 });
      }
      const p6 = prog(t, c6 - 0.1, 0.3);
      if (p6 > 0) {
        let q = `<rect x="-44" y="-30" width="88" height="200" rx="30" fill="${CH.shirtB}"/>` + g(faceOf('B', 0.8), { x: 0, y: -100 });
        q += `<ellipse cx="0" cy="-22" rx="62" ry="16" fill="none" stroke="${P.str}" stroke-width="7"/><path d="M 58 -18 Q 130 40 200 -10" fill="none" stroke="${P.str}" stroke-width="7" stroke-linecap="round"/>` + g(cupH(1, { band: P.bandB }), { x: 200, y: -10, s: 0.5 });
        q += g(batsu(60), { x: -170, y: -170, o: prog(t, c6 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c6 + 0.6, 0.3))) });
        p += g(clip('lk6', q) + cap('くびに まかない', C.red), { o: p6 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = '「いとでんわは、いとで つないだ だけなのに、どうして こえが とどくの？」へ';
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
