// みのまわり図鑑 動画「あさ おきると、どうして ねぐせが つくの？」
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
const TOPIC = 'ねぐせ';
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
// みのまわり図鑑 動画「あさ おきると、どうして ねぐせが つくの？」（ねぐせ）
// 出どころ：everyday-trivia trivia/nails-hair-bedhead.md（絵の見本：assets/figures-bedhead.js、メモ：ideas/notes/bed-hair.md）
// 色の約束：かみ＝ちゃいろ、みず＝あおい しずく、よわい て（水素結合）＝みどりの うで（はなれると 先が あかい）、
// あたたかい＝オレンジ、つめたい＝みずいろ、まくらに あたる ところ＝オレンジの しるし

const BH = {
  hair: '#3a2a22', chain: '#a5754d', chainD: '#7a5233', chainL: '#c99a6e', bond: '#2e9a63', bondD: '#1f7448', broken: '#d9534a',
  water: '#3b8fe0', waterD: '#2a6fb8', waterL: '#bfe0fa', warm: '#f08a3c', cool: '#5aaee0', coolL: '#d5ecf8',
  skin: '#f6d6bd', skinD: '#ecc0a2', cheek: '#f2a99a', line: '#3a2a22', pj: '#8f83bf', pjD: '#6d62a0', pjL: '#b9b0dd',
  pillow: '#ffffff', pillowD: '#cfc6b0', sheet: '#f4efe4', wood: '#c79a63', woodD: '#9a7040', blanket: '#9cc3dd', blanketD: '#6f9fc0', blanketL: '#c3dded',
  wall: '#f6eedd', wallD: '#e6d9bd', glass: '#dff0f5', mark: '#f08a3c',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const TAU = Math.PI * 2;
const f1 = v => (+v).toFixed(1);

// ---------- 道具 ----------
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - Math.cos(a) * h * 0.6)}" y2="${f1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(x2)} ${f1(y2)} L ${f1(x2 - Math.cos(a - 0.5) * h)} ${f1(y2 - Math.sin(a - 0.5) * h)} L ${f1(x2 - Math.cos(a + 0.5) * h)} ${f1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const big = (x, y, str, size, fill, { o = 1, r = 0, s = 1, stroke = '#fff', sw = 16 } = {}) => g(text(0, 0, str, { size, w: 900, fill, extra: `stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` }), { x, y, o, r, s });

// 水の しずく（あお）。(x, y) は しずくの まん中
const wdrop = (x, y, r = 14, o = 1) => o <= 0.01 ? '' : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(r / 10)})" opacity="${f1(clamp(o) * 100) / 100}"><path d="M 0 -15 C 7 -5 10 0 10 4 A 10 10 0 0 1 -10 4 C -10 0 -7 -5 0 -15 Z" fill="${BH.water}" stroke="#fff" stroke-width="2"/><circle cx="-3.5" cy="3" r="2.8" fill="${BH.waterL}"/></g>`;
// かわいて いく ゆげ（うえへ のぼる なみ線）
function vapor(x, y, t, o = 1, { h = 90, col = BH.water, seed = 0 } = {}) {
  if (o <= 0.01) return '';
  let out = '';
  for (let i = 0; i < 2; i++) {
    const f = ((t * 0.5 + i * 0.5 + seed * 0.37) % 1), yy = y - f * h, xx = x + (i - 0.5) * 26;
    out += `<path d="M ${f1(xx)} ${f1(yy)} q 9 -11 0 -22 q -9 -11 0 -22" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity="${f1(Math.sin(f * Math.PI) * 0.8)}"/>`;
  }
  return g(out, { o });
}

// ---------- かみの 中の くさりと「よわい て」 ----------
// 2ほんの くさり（ちゃいろ）を、みどりの て が つないで いる。
//   bend：まがりぐあい（0＝まっすぐ、＋で 両はしが 下がる）、bond：て の つながりぐあい（0＝はなれて いる 〜 1＝つないで いる）
function chains(cx, cy, L, { bend = 0, bond = 1, n = 7, gap = 150, w = 40, t = 0, stagger = 0.6, show = 1 } = {}) {
  const phi = bend * 0.9, H = L / 2, sc = w / 40;
  const yOff = Math.abs(phi) < 1e-3 ? 0 : H * (1 - Math.cos(phi)) / phi * 0.5;
  const P = u => { const th = phi * u; return Math.abs(phi) < 1e-3 ? [cx + H * u, cy, 0] : [cx + H * Math.sin(th) / phi, cy + H * (1 - Math.cos(th)) / phi - yOff, th]; };
  const line = d => { let s = ''; for (let j = 0; j <= 24; j++) { const [x, y, th] = P(-1 + j / 12); s += (j ? ' L ' : 'M ') + f1(x - Math.sin(th) * d) + ' ' + f1(y + Math.cos(th) * d); } return s; };
  let o = '';
  // て（うで＋まるい 手）
  const armL = gap / 2 - w / 2 + 6 * sc;
  for (let i = 0; i < n; i++) {
    const k = clamp(show * (n + 1) - i); if (k <= 0) continue;
    const u = n === 1 ? 0 : -0.86 + 1.72 * i / (n - 1), [x, y, th] = P(u);
    const bi = clamp(bond * (1 + stagger) - stagger * i / Math.max(1, n - 1)), col = mix(BH.broken, BH.bond, bi);
    const tilt = ((1 - bi) * 34 * (i % 2 ? 1 : -1) + Math.sin(t * 3.1 + i * 1.7) * 7 * (1 - bi)) * Math.PI / 180, len = armL * lerp(0.6, 1, bi) * k;
    [-1, 1].forEach(sd => {
      const a = th + tilt * sd, nx = -Math.sin(a) * -sd, ny = Math.cos(a) * -sd;   // くさりから まん中へ むかう むき
      const bx = x - Math.sin(th) * sd * (gap / 2 - w / 2 + 4 * sc), by = y + Math.cos(th) * sd * (gap / 2 - w / 2 + 4 * sc);
      const tx = bx + nx * len, ty = by + ny * len;
      o += `<line x1="${f1(bx)}" y1="${f1(by)}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="${mix(BH.broken, BH.bond, 0.4 + 0.6 * bi)}" stroke-width="${f1(14 * sc)}" stroke-linecap="round"/>` +
        `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(13 * sc)}" fill="${col}" stroke="#fff" stroke-width="${f1(3 * sc)}"/>`;
    });
  }
  // くさり
  [-1, 1].forEach(sd => {
    const d = line(sd * gap / 2);
    o += `<path d="${d}" fill="none" stroke="${BH.chainD}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${BH.chain}" stroke-width="${f1(w - 8 * sc)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${BH.chainL}" stroke-width="${f1(w * 0.28)}" stroke-linecap="round" stroke-dasharray="${f1(2 * sc)} ${f1(30 * sc)}"/>`;
  });
  return o;
}

// ---------- 子どもの 絵 ----------
// はねた かみ（ねぐせ）の たば。(bx, by) は 根元、L は 長さ、a は 向き（0＝ま上、＋で 右へ たおれる）、curl は 先の まがり
function lock(bx, by, L, a, curl, w, col) {
  if (L < 3) return '';
  const r = a * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r), px = -dy, py = dx, c = curl * L * 0.5;
  const tx = bx + dx * L + px * c, ty = by + dy * L + py * c, mx = bx + dx * L * 0.6 - px * c * 0.3, my = by + dy * L * 0.6 - py * c * 0.3;
  return `<path d="M ${f1(bx - px * w)} ${f1(by - py * w)} Q ${f1(mx - px * w * 0.9)} ${f1(my - py * w * 0.9)} ${f1(tx)} ${f1(ty)} Q ${f1(mx + px * w * 0.7)} ${f1(my + py * w * 0.7)} ${f1(bx + px * w)} ${f1(by + py * w)} Z" fill="${col}"/>`;
}
// むねから 上の 子ども（パジャマ）。顔の まん中が (0,0)、顔の 半径は 88。
//   k：ねぐせの 大きさ（0＝なし 〜 1）、a：ねぐせの 向き、wet：かみの ぬれぐあい
function bust(t, { k = 0, a = 38, curl = 0.5, eyes = 'open', mouth = 'smile', wet = 0, body = true, look = [0, 0] } = {}) {
  const hc = mix(BH.hair, '#120c08', wet * 0.4);
  let o = '';
  if (body) o += `<rect x="-24" y="66" width="48" height="50" fill="${BH.skinD}"/><path d="M -150 250 Q -152 132 -58 104 Q 0 128 58 104 Q 152 132 150 250 Z" fill="${BH.pj}"/>` +
    `<path d="M -40 102 L 0 150 L 40 102" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="186" r="8" fill="#fff"/><circle cx="0" cy="226" r="8" fill="#fff"/>`;
  o += lock(54, -78, 128 * k, a, curl, 24, hc) + lock(22, -96, 86 * k, a - 26, curl * 0.8, 18, hc);
  o += `<circle cx="-88" cy="8" r="16" fill="${BH.skin}"/><circle cx="88" cy="8" r="16" fill="${BH.skin}"/><circle cx="0" cy="0" r="88" fill="${BH.skin}"/>`;
  o += `<path d="M -92 10 Q -100 -62 -50 -92 Q 0 -114 52 -92 Q 100 -66 92 10 Q 88 -16 76 -30 Q 54 -10 28 -38 Q 2 -16 -24 -42 Q -48 -24 -70 -34 Q -86 -20 -92 10 Z" fill="${hc}"/>`;
  o += `<path d="M -54 -78 Q -30 -94 -6 -92" fill="none" stroke="${wet > 0.3 ? '#9fc4e8' : '#5a4136'}" stroke-width="5" stroke-linecap="round"/>`;
  if (wet > 0.05) o += `<path d="M 24 -90 Q 50 -82 66 -62" fill="none" stroke="#9fc4e8" stroke-width="5" stroke-linecap="round" opacity="${f1(wet)}"/>`;
  o += `<circle cx="-52" cy="30" r="14" fill="${BH.cheek}" opacity="0.75"/><circle cx="52" cy="30" r="14" fill="${BH.cheek}" opacity="0.75"/>`;
  o += chEyes(0, 6, 32, t, eyes, look, 4.2) + chMouth(0, 40, t, mouth, 0);
  return o;
}
// 手（まるい こぶし）。(0,0) が 手の まん中、うでは 下へ のびる
const handK = (s = 1, sleeve = BH.pj, len = 260) => `<g transform="scale(${s})"><rect x="-26" y="10" width="52" height="${len}" rx="24" fill="${sleeve}"/><rect x="-40" y="-30" width="80" height="64" rx="28" fill="${BH.skin}" stroke="${BH.skinD}" stroke-width="5"/>` +
  `<path d="M -14 -26 L -14 4 M 8 -28 L 8 4" stroke="${BH.skinD}" stroke-width="4" stroke-linecap="round"/><ellipse cx="-40" cy="12" rx="13" ry="19" fill="${BH.skin}" stroke="${BH.skinD}" stroke-width="5"/></g>`;
// ドライヤー（ふきだし口が (0,0)、左むき）。wind：かぜの つよさ 0〜1、cool：0＝あたたかい かぜ 〜 1＝つめたい かぜ、hand：大人の 手
function dryer(t, { wind = 0, cool = 0, hand = true } = {}) {
  let o = '';
  if (wind > 0.01) for (let i = 0; i < 3; i++) {
    let d = '';
    for (let j = 0; j <= 12; j++) d += (j ? ' L ' : 'M ') + f1(-24 - j * 20) + ' ' + f1((i - 1) * 32 + Math.sin(j * 0.9 - t * 9 + i) * 9 + (i - 1) * j * 1.8);
    o += `<path d="${d}" fill="none" stroke="${mix(BH.warm, BH.cool, cool)}" stroke-width="11" stroke-linecap="round" stroke-dasharray="46 26" stroke-dashoffset="${f1(-t * 170)}" opacity="${f1(wind * 0.9)}"/>`;
  }
  let h = `<rect x="132" y="40" width="60" height="176" rx="22" fill="#d9d4cc" stroke="#8a8f94" stroke-width="6"/>`;
  if (hand) h += `<rect x="124" y="170" width="84" height="330" rx="34" fill="#6f8fb0"/><rect x="108" y="96" width="110" height="88" rx="36" fill="${BH.skin}" stroke="${BH.skinD}" stroke-width="5"/>` +
    `<path d="M 116 124 L 208 124 M 116 150 L 208 150" stroke="${BH.skinD}" stroke-width="4" stroke-linecap="round"/>`;
  o += `<g transform="rotate(-8 162 40)">${h}</g>`;
  o += `<path d="M 0 -46 L 70 -62 Q 215 -84 238 -4 Q 244 58 180 64 L 70 62 L 0 46 Z" fill="#efeae0" stroke="#8a8f94" stroke-width="6" stroke-linejoin="round"/><rect x="-6" y="-50" width="22" height="100" rx="8" fill="#8a8f94"/><circle cx="170" cy="-2" r="30" fill="#d9d4cc" stroke="#8a8f94" stroke-width="5"/>`;
  return o;
}
// かがみ（わく つき）。中の 絵は inner（クリップ される）。(x, y) は 左上
function mirror(id, x, y, w, h, inner) {
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30"/></clipPath><rect x="${x - 22}" y="${y - 22}" width="${w + 44}" height="${h + 44}" rx="46" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="6"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="${BH.glass}"/><g clip-path="url(#${id})">${inner}<path d="M ${x + w * 0.08} ${y + h * 0.5} L ${x + w * 0.34} ${y} L ${x + w * 0.46} ${y} L ${x + w * 0.08} ${y + h * 0.74} Z" fill="#fff" opacity="0.28"/></g>`;
}
// 上から 見た ベッドと、ねて いる 子ども。まくらの 上の 頭の まん中が (0,0)。
//   q：からだの 向き（0＝あおむけ、＋1＝右むき、−1＝左むき）、pose：頭の 絵（0＝あおむけ、1＝右むき、2＝左むき）、sx：頭の よこの つぶれ（ごろんの 途中）
function topBed(t, q, pose, sx = 1) {
  let o = `<rect x="-282" y="-150" width="564" height="770" rx="36" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="6"/><rect x="-258" y="-126" width="516" height="722" rx="24" fill="${BH.sheet}"/>`;
  o += `<rect x="-190" y="-92" width="380" height="170" rx="50" fill="${BH.pillow}" stroke="${BH.pillowD}" stroke-width="6"/>`;
  // ふとん（からだの ふくらみ）
  o += `<rect x="-258" y="96" width="516" height="500" rx="24" fill="${BH.blanket}"/><rect x="-258" y="96" width="516" height="70" rx="24" fill="${BH.blanketL}"/>`;
  o += `<g transform="rotate(${f1(-q * 8)} 0 120)"><ellipse cx="${f1(q * 30)}" cy="360" rx="112" ry="220" fill="${BH.blanketL}" opacity="0.75"/><circle cx="${f1(q * 108)}" cy="350" r="${f1(74 * Math.abs(q))}" fill="${BH.blanketL}" opacity="0.75"/></g>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o += sparkle(-186 + c * 124 + (r % 2) * 40, 210 + r * 100, 13, 0.7, '#fff');
  o += `<ellipse cx="${f1(q * 14)}" cy="92" rx="92" ry="34" fill="${BH.pj}"/>`;
  // 頭
  let h = '';
  if (pose === 0) {
    h = `<circle cx="-70" cy="6" r="13" fill="${BH.skin}"/><circle cx="70" cy="6" r="13" fill="${BH.skin}"/><circle r="70" fill="${BH.skin}"/>` +
      `<path d="M -73 8 Q -80 -49 -40 -73 Q 0 -91 41 -73 Q 80 -52 73 8 Q 70 -13 60 -24 Q 43 -8 22 -30 Q 2 -13 -19 -33 Q -38 -19 -56 -27 Q -68 -16 -73 8 Z" fill="${BH.hair}"/>` +
      `<circle cx="-41" cy="24" r="11" fill="${BH.cheek}" opacity="0.75"/><circle cx="41" cy="24" r="11" fill="${BH.cheek}" opacity="0.75"/>` +
      `<path d="M -35 6 Q -26 12 -17 6 M 17 6 Q 26 12 35 6" fill="none" stroke="${BH.line}" stroke-width="4.5" stroke-linecap="round"/><path d="M -9 32 Q 0 40 9 32" fill="none" stroke="${BH.line}" stroke-width="4.5" stroke-linecap="round"/>`;
  } else {
    // よこむき（右むきで かいて、左むきは うらがえす）
    h = `<circle r="70" fill="${BH.skin}"/><circle cx="70" cy="10" r="9" fill="${BH.skin}"/>` +
      `<path d="M 44 -55 Q 10 -80 -30 -66 Q -74 -44 -72 6 Q -70 44 -46 56 Q -40 26 -18 12 Q -6 -22 24 -32 Q 40 -38 44 -55 Z" fill="${BH.hair}"/><ellipse cx="-10" cy="14" rx="9" ry="12" fill="${BH.skinD}"/>` +
      `<circle cx="30" cy="26" r="11" fill="${BH.cheek}" opacity="0.75"/><path d="M 28 2 Q 37 9 46 2" fill="none" stroke="${BH.line}" stroke-width="4.5" stroke-linecap="round"/><path d="M 44 36 Q 52 42 60 34" fill="none" stroke="${BH.line}" stroke-width="4.5" stroke-linecap="round"/>`;
    if (pose === 2) h = `<g transform="scale(-1 1)">${h}</g>`;
  }
  o += `<g transform="translate(${f1(q * 10)} 0) scale(${f1(Math.max(0.05, sx))} 1)">${h}</g>`;
  return o;
}
const OPTS = [['①', 'よるの あいだに、かみが のびるから'], ['②', 'まくらの あぶらが、かみに つくから'], ['③', 'しめった かみが、まがった まま かわくから']];
// ばねの ように ゆれる（s から 始まって おさまる）
const boing = (t, s, amp = 16, f = 14, dec = 3) => t < s ? 0 : Math.sin((t - s) * f) * amp * Math.exp(-(t - s) * dec);

// 1. つかみ：あさ、かがみを 見ると かみが ぴょん。きのうの よるは まっすぐ だったのに
SCENES.push({
  id: 'hook',
  draw(t) {
    const d0 = cueE(0) - cue(0), d3 = cueE(3) - cue(3);
    let out = `<rect width="1920" height="1080" fill="${BH.wall}"/><rect y="842" width="1920" height="238" fill="${BH.wallD}"/>`;
    // まど（あさ）
    out += `<rect x="1470" y="130" width="330" height="330" rx="18" fill="#bfe3f7"/>` + sunDisc(1700, 230, 46, 0.15) + cloud(1570, 380, 0.6) +
      `<rect x="1470" y="130" width="330" height="330" rx="18" fill="none" stroke="#fff" stroke-width="18"/><line x1="1635" y1="130" x2="1635" y2="460" stroke="#fff" stroke-width="12"/><line x1="1470" y1="295" x2="1800" y2="295" stroke="#fff" stroke-width="12"/>`;
    out += lab(1635, 520, 'あさ', prog(t, 0.5, 0.3), { col: C.ochre, size: 44 });
    // かがみの 中の 子（ねぐせ）
    const rise = eo(prog(t, 0.3, 0.9)), notice = cue(0) + d0 * 0.5, awake = t > notice;
    const wob = boing(t, 0.9, 14) + boing(t, notice, 22) + boing(t, cue(2), 14) + boing(t, cue(3) + d3 * 0.6, 12);
    const kid = g(bust(t, { k: 1, a: 38 + wob, eyes: awake ? 'wide' : 'closed', mouth: awake ? 'o' : 'flat', look: [6, -8] }), { x: 960, y: lerp(900, 500, rise), s: 1.75 });
    out += mirror('hkm', 640, 120, 640, 640, kid);
    out += `<rect x="560" y="800" width="800" height="46" rx="16" fill="#fff" stroke="${BH.pillowD}" stroke-width="5"/>`;
    out += `<g transform="translate(1250 800)"><path d="M -34 -74 L 34 -74 L 28 0 L -28 0 Z" fill="${BH.coolL}" stroke="${BH.cool}" stroke-width="5"/><rect x="-4" y="-150" width="10" height="110" rx="5" fill="${C.redUi}" transform="rotate(14 0 -40)"/><rect x="14" y="-164" width="26" height="14" rx="6" fill="#fff" stroke="${C.redUi}" stroke-width="3" transform="rotate(14 0 -40)"/></g>`;
    // ぴょん
    const py = prog(t, notice, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3));
    out += big(810, 240, 'ぴょん', 84, C.redUi, { o: py, r: -8, s: lerp(0.7, 1, back(prog(t, notice, 0.4))) });
    if (py > 0) out += g(`<path d="M 1196 150 q 16 -22 32 0 M 1232 122 q 16 -22 32 0" fill="none" stroke="${C.redUi}" stroke-width="8" stroke-linecap="round"/>`, { o: py });
    // きのうの よる：まっすぐ
    const nO = prog(t, cue(1) - 0.1, 0.4);
    if (nO > 0) {
      let c = `<rect x="-200" y="-230" width="400" height="460" rx="30" fill="${C.night2}" filter="url(#shadow)"/><clipPath id="hkn"><rect x="-200" y="-230" width="400" height="460" rx="30"/></clipPath>`;
      c += `<g clip-path="url(#hkn)"><circle cx="-120" cy="-150" r="3" fill="#fff"/><circle cx="130" cy="-110" r="4" fill="#fff"/><circle cx="60" cy="-190" r="3" fill="#fff"/><path d="M 120 -196 a 34 34 0 1 0 24 58 a 27 27 0 1 1 -24 -58 Z" fill="${C.yellow}"/>` + g(bust(t, { k: 0, eyes: 'smile' }), { x: 0, y: 70, s: 1.05 }) + `</g>`;
      c += `<rect x="-150" y="-286" width="300" height="72" rx="36" fill="#fff" stroke="${C.blueUi}" stroke-width="4"/>` + ctext(0, -248, 'きのうの よる', { size: 40, w: 900, fill: C.blueUi });
      out += pop(c, t, cue(1) - 0.1, 310, 470);
      out += lab(310, 760, 'まっすぐ', prog(t, cue(1) + 0.6, 0.3), { col: C.blueUi, size: 46 });
    }
    out += pop(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + d3 * 0.55, 800, 270);
    out += kidShow('S', t, 1790, 1000, { s: 0.62, start: 0.5, n: 0, look: [-8, -6], side: 'left' });
    // 題名
    const t0 = cueE(3) + 0.6, tk2 = prog(t, t0, 0.6);
    if (tk2 > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk2)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">あさ おきると、</text>`, { x: 960, y: 340, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${C.redUi}">ねぐせ</tspan>が つくの？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(bust(t, { k: 1, a: 38 + boing(t, t0 + 1.9, 20), body: false, eyes: 'wide', mouth: 'o' }), { s: 1.15 }) + text(190, -40, '？', { size: 130, w: 900, fill: C.ochre }), t, t0 + 1.8, 930, 780);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    const q = 'ねぐせは、どうして つくと おもう？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(bust(t, { k: 1, a: 38 + Math.sin(t * 3) * 5, body: false, eyes: 'wide', mouth: 'o' }), { s: 0.8 }) + text(150, -60, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 250);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. かみの 中の「よわい て」：ぬれると はなれて、かわくと また つながる
SCENES.push({
  id: 'bond',
  draw(t) {
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    let out = PAPER + topBadge();
    // 左：かみを ルーペで のぞく
    const HX = 250, HY = 400;
    out += pop(g(bust(t, { k: 0, eyes: 'smile' }), { s: 1.15 }), t, 0.2, HX, HY);
    const zO = prog(t, 0.7, 0.4);
    out += g(`<path d="M ${HX + 44} ${HY - 108} L 560 196 L 560 724 Z" fill="${C.ochreSoft}" opacity="0.7"/><circle cx="${HX + 30}" cy="${HY - 100}" r="26" fill="none" stroke="${C.ochre}" stroke-width="8"/>`, { o: zO });
    // 右：かみの けの 中（大きく した 絵）
    const PX = 560, PY = 190, PW = 1250, PH = 540, CX = PX + PW / 2, CY = 520;
    let p = `<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="36" fill="#fff" stroke="${C.ochre}" stroke-width="8"/>`;
    const wetT = cue(1) + d1 * 0.3, apart = eio(prog(t, cue(1) + d1 * 0.5, 0.9)), dryT = cue(2) + 0.2, join = eio(prog(t, cue(2) + d2 * 0.45, 1.0));
    const bond = 1 - apart + join;
    p += chains(CX, CY, 1040, { bond, n: 7, gap: 230, w: 48, t, show: prog(t, cue(0) + 0.2, d0 * 0.5) });
    // 水の しずく：上から 入って きて、くさりの あいだに とどまり、かわくと のぼって きえる
    for (let i = 0; i < 6; i++) {
      const x = CX - 420 + i * 168, fall = eo(prog(t, wetT + i * 0.1, 0.6)), up = prog(t, dryT + i * 0.08, 1.1);
      if (fall <= 0 || up >= 1) continue;
      p += wdrop(x + Math.sin(t * 2 + i) * 5, lerp(PY - 40, CY + 6 + (i % 2 ? 16 : -16), fall) - up * 170, 28, Math.min(prog(t, wetT + i * 0.1, 0.2), 1 - up));
      if (up > 0) p += vapor(x, CY - 80, t, Math.sin(up * Math.PI), { seed: i });
    }
    out += g(`<clipPath id="bdp"><rect x="${PX + 4}" y="${PY + 4}" width="${PW - 8}" height="${PH - 8}" rx="32"/></clipPath><g clip-path="url(#bdp)">${p}</g><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="36" fill="none" stroke="${C.ochre}" stroke-width="8"/>`, { o: prog(t, 0.8, 0.3) });
    out += lab(CX, PY, 'かみの けの なか（おおきく した え）', prog(t, 1.0, 0.3), { col: C.ochre, size: 40 });
    // ことば
    const a0 = cue(0) + d0 * 0.45;
    out += tag(CX - 149, CY, CX - 60, 300, 'よわい て', prog(t, a0, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), { col: BH.bondD, size: 50 });
    out += tag(CX + 320, CY - 115, CX + 330, 300, 'かみの くさり', prog(t, a0 + 0.8, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), { col: BH.chainD, size: 40 });
    out += lab(CX, 300, 'ぬれると、て が はなれる', prog(t, cue(1) + d1 * 0.5, 0.3) * (1 - prog(t, cue(2) - 0.2, 0.3)), { col: BH.waterD, size: 50 });
    out += lab(CX, 300, 'かわくと、また つながる', prog(t, cue(2) + d2 * 0.45, 0.3), { col: BH.bondD, size: 50 });
    if (join > 0.9) for (let i = 0; i < 4; i++) out += sparkle(CX - 400 + i * 270, CY + (i % 2 ? -30 : 30), 26 * Math.abs(Math.sin(t * 4 + i)), 0.9);
    out += kidShow('K', t, 250, 850, { s: 0.8, start: 1.0, n: 0, bubble: false });
    return out;
  },
});

// かみの たば（1ぽんの 太い せん）。(x0, y0) は 根元。shape(u)：u＝0〜1 の ところの 上下の ずれ
function strand(x0, y0, L, shape, { w = 34, col = BH.hair, wet = 0 } = {}) {
  let d = '';
  for (let j = 0; j <= 30; j++) { const u = j / 30; d += (j ? ' L ' : 'M ') + f1(x0 + u * L) + ' ' + f1(y0 + shape(u)); }
  return `<path d="${d}" fill="none" stroke="${mix(col, '#120c08', wet * 0.3)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${wet > 0.5 ? '#9fc4e8' : '#6a5044'}" stroke-width="${w * 0.2}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 ${-w * 0.2})" opacity="0.8"/>`;
}
// 4. ぬれた かみは ふにゃふにゃ（どんな 形にも なる）、かわくと かちっと かたく なる
SCENES.push({
  id: 'soft',
  draw(t) {
    const d0 = cueE(0) - cue(0), d2 = cueE(2) - cue(2);
    let out = PAPER + topBadge();
    const Y0 = 150, H = 470, W = 740, XL = 190, XR = 990;
    // 左：ぬれた かみ
    let a = card(W, H);
    const S = [u => 150 * u * u, u => Math.sin(u * TAU * 1.1) * 70 * u, u => -170 * u * u * u + 30 * Math.sin(u * 9) * u, u => Math.sin(u * TAU * 1.6 + 1) * 46 * u + 60 * u];
    const ph = (t - cue(0)) / 1.25, i0 = ((Math.floor(ph) % 4) + 4) % 4, kk = eio(clamp((ph - Math.floor(ph)) * 1.6));
    const shp = u => lerp(S[i0](u), S[(i0 + 1) % 4](u), kk) + Math.sin(t * 5 + u * 6) * 6 * u;
    a += `<rect x="-330" y="-90" width="60" height="150" rx="16" fill="${BH.skin}" stroke="${BH.skinD}" stroke-width="5"/>` + strand(-280, -14, 540, shp, { wet: 1 });
    [[-150, -60], [10, -74], [170, -56]].forEach(([x, y], i) => { a += wdrop(x, y + Math.sin(t * 2 + i) * 5 + shp((x + 280) / 540) * 0.5, 17); });
    a += g(chains(0, 0, 330, { bond: 0, n: 4, gap: 84, w: 22, t }), { x: 0, y: 176 });
    out += pop(a, t, 0.2, XL + W / 2, Y0 + H / 2);
    out += lab(XL + W / 2, Y0, 'ぬれた かみ', prog(t, 0.4, 0.3), { col: BH.waterD, size: 46 });
    out += big(XL + W / 2, Y0 + H + 62, 'ふにゃふにゃ', 76, BH.waterD, { o: prog(t, cue(0) + d0 * 0.3, 0.3), r: Math.sin(t * 4) * 3 });
    // 右：かわいた かみ
    const rO = cue(2) - 0.2, snap = cue(2) + d2 * 0.55;
    let b = card(W, H);
    const stiff = u => -60 * u * u + boing(t, snap, 16, 30, 6) * u;
    b += `<rect x="-330" y="-90" width="60" height="150" rx="16" fill="${BH.skin}" stroke="${BH.skinD}" stroke-width="5"/>` + strand(-280, -14, 540, stiff);
    b += g(chains(0, 0, 330, { bond: prog(t, cue(2) + d2 * 0.2, 0.8), n: 4, gap: 84, w: 22, t, stagger: 0.3 }), { x: 0, y: 176 });
    const sn = win(t, snap, snap + 1.6, 0.25);
    b += sparkle(290, -130, 34 * sn, sn) + sparkle(210, -30, 22 * sn, sn) + sparkle(-120, -120, 22 * sn, sn);
    out += pop(b, t, rO, XR + W / 2, Y0 + H / 2);
    out += lab(XR + W / 2, Y0, 'かわいた かみ', prog(t, rO + 0.2, 0.3), { col: BH.chainD, size: 46 });
    out += big(XR + W / 2, Y0 + H + 62, 'かちっ', 76, BH.chainD, { o: prog(t, snap, 0.25), s: lerp(1.3, 1, eo(prog(t, snap, 0.3))) });
    out += kidShow('B', t, 1790, 1000, { s: 0.62, start: cue(1) - 0.9, n: 0, side: 'left' });
    return out;
  },
});

// あおむけに ねた 頭（右むきに 立った 形で かく。rotate(-90) して 顔を 上に むける）。まん中が (0,0)、半径 95
const lyingHead = hc => `<circle cx="0" cy="0" r="95" fill="${BH.skin}"/><circle cx="93" cy="6" r="10" fill="${BH.skin}"/>` +
  `<path d="M 66 -68 Q 30 -104 -20 -94 Q -92 -72 -96 -4 Q -96 48 -62 72 Q -52 30 -24 14 Q -8 -30 30 -44 Q 56 -50 66 -68 Z" fill="${hc}"/><ellipse cx="-12" cy="16" rx="11" ry="15" fill="${BH.skinD}"/>` +
  `<circle cx="34" cy="26" r="14" fill="${BH.cheek}" opacity="0.75"/><path d="M 34 -16 Q 44 -6 56 -14" fill="none" stroke="${BH.line}" stroke-width="5.5" stroke-linecap="round"/><path d="M 52 36 Q 62 42 68 32" fill="none" stroke="${BH.line}" stroke-width="5.5" stroke-linecap="round"/>`;
// 5. しめった まま ねると、あたまの おもさで まくらに おされ、まがった まま かわく → その 形で て が つながる → ねぐせ
SCENES.push({
  id: 'pillow',
  draw(t) {
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3), d4 = cueE(4) - cue(4);
    const morn = eio(prog(t, cue(4) - 0.2, 1.4));
    let out = `<rect width="1920" height="1080" fill="${mix('#d5d6ea', BH.wall, morn)}"/><rect y="800" width="1920" height="280" fill="${mix('#b7b3c4', BH.wallD, morn)}"/>`;
    // まど（よる → あさ）
    const WX = 790, WY = 110, WW = 320, WH = 270, mk = prog(t, cue(2), d2 + 1.0);
    out += `<clipPath id="plw"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="14"/></clipPath><g clip-path="url(#plw)"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="${mix('#2a3a5e', '#bfe3f7', morn)}"/>`;
    [[40, 50, 4], [120, 30, 3], [250, 60, 3], [200, 150, 4], [70, 190, 3], [290, 210, 3]].forEach(([x, y, r]) => { out += `<circle cx="${WX + x}" cy="${WY + y}" r="${r}" fill="#fff" opacity="${0.8 * (1 - morn)}"/>`; });
    const mx = WX + lerp(70, 250, mk), my = WY + 110 - Math.sin(mk * Math.PI) * 50 + morn * 260;
    out += `<path d="M ${f1(mx)} ${f1(my - 40)} a 40 40 0 1 0 28 68 a 31 31 0 1 1 -28 -68 Z" fill="${C.yellow}"/>`;
    if (morn > 0) out += sunDisc(WX + 90, WY + WH + 60 - morn * 190, 40, 0.15);
    out += `</g><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="14" fill="none" stroke="#fff" stroke-width="16"/><line x1="${WX + WW / 2}" y1="${WY}" x2="${WX + WW / 2}" y2="${WY + WH}" stroke="#fff" stroke-width="10"/>`;
    // ベッド（よこから）
    out += `<rect x="150" y="500" width="46" height="290" rx="14" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="5"/><rect x="180" y="740" width="1100" height="40" rx="10" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="5"/>` +
      `<rect x="190" y="664" width="1080" height="80" rx="22" fill="${BH.sheet}" stroke="${BH.pillowD}" stroke-width="5"/><rect x="1240" y="610" width="40" height="180" rx="12" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="5"/>`;
    // 頭の おもさで しずむ
    const press = eio(prog(t, cue(1) + d1 * 0.3, 0.8)), HX = 430, HY = 522 + press * 10;
    const sq = 1 - press * 0.18;
    out += `<path d="M 206 668 Q 200 608 256 608 Q ${HX} ${f1(608 + press * 26)} 604 608 Q 656 608 650 668 Z" fill="${BH.pillow}" stroke="${BH.pillowD}" stroke-width="5"/>`;
    // かみの たば：まくらに おされて まがる
    const kb = press, A = [HX - 76, HY + 52], Cc = [lerp(300, 258, kb), lerp(590, 628, kb)], T = [lerp(236, 290, kb), lerp(594, 516, kb)];
    const dry = prog(t, cue(2) + 0.3, d2 + 0.4), wet = 1 - dry, hc = mix(BH.hair, '#120c08', wet * 0.4);
    const lockD = `M ${A[0]} ${f1(A[1])} Q ${f1(Cc[0])} ${f1(Cc[1])} ${f1(T[0])} ${f1(T[1])}`;
    out += `<path d="${lockD}" fill="none" stroke="${hc}" stroke-width="30" stroke-linecap="round"/><path d="M ${A[0] + 16} ${f1(A[1] - 22)} Q ${f1(Cc[0] + 8)} ${f1(Cc[1] - 34)} ${f1(T[0] + 26)} ${f1(T[1] + 4)}" fill="none" stroke="${hc}" stroke-width="18" stroke-linecap="round"/>`;
    // ふとん と からだ
    out += `<ellipse cx="572" cy="612" rx="70" ry="52" fill="${BH.pj}"/><path d="M 540 668 Q 548 520 700 512 L 1100 528 Q 1236 536 1246 668 Z" fill="${BH.blanket}" stroke="${BH.blanketD}" stroke-width="5" stroke-linejoin="round"/>`;
    for (let i = 0; i < 6; i++) out += sparkle(660 + i * 96, 590 + (i % 2) * 34, 13, 0.75, '#fff');
    out += `<path d="M 546 640 Q 560 560 700 548" fill="none" stroke="${BH.blanketL}" stroke-width="16" stroke-linecap="round"/>`;
    // 頭（あおむけ。よこから 見た ところ）
    out += `<g transform="translate(${HX} ${f1(HY)}) rotate(-90)">${lyingHead(hc)}</g>`;
    // しめった しずく → かわく
    [[262, 540], [316, 478], [376, 430]].forEach(([x, y], i) => {
      const u = clamp(dry * 1.4 - i * 0.2);
      out += wdrop(x, y + Math.sin(t * 2 + i) * 4 + press * 8 - u * 70, 20, prog(t, 0.5 + i * 0.2, 0.3) * (1 - u));
      if (u > 0 && u < 1) out += vapor(x, y - 30, t, Math.sin(u * Math.PI), { seed: i });
    });
    out += `<text x="930" y="560" font-size="40" font-weight="900" fill="#fff" opacity="${0.7 + 0.3 * Math.sin(t * 2)}" letter-spacing="0.2em">z z z</text>`;
    // ことば
    const LX = 1500, LY = 250;
    out += lab(1500, 470, 'かみが しめった まま ねる', prog(t, cue(0) + d0 * 0.25, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), { col: BH.waterD, size: 44 });
    const wO = prog(t, cue(1) + 0.1, 0.3) * (1 - prog(t, cue(2) - 0.2, 0.3));
    out += g(arrow2(HX, 300, HX, 404 + press * 10, C.redUi, 18), { o: wO }) + lab(HX, 250, 'あたまの おもさ', wO, { col: C.redUi, size: 44 });
    out += big(196, 430, 'ぎゅっ', 64, C.redUi, { o: win(t, cue(1) + d1 * 0.55, cue(2) - 0.1, 0.25), r: -10 });
    out += lab(1500, 470, 'まがった まま かわく', prog(t, cue(2) + 0.2, 0.3) * (1 - prog(t, cue(3) - 0.2, 0.3)), { col: BH.chainD, size: 44 });
    // のぞいて みると：まがった 形で て が つながる
    const zO = prog(t, cue(3) - 0.1, 0.4);
    if (zO > 0) {
      const ZX = 262, ZY = 262, ZR = 172, bond = eio(prog(t, cue(3) + d3 * 0.4, 1.2));
      let z = `<line x1="274" y1="526" x2="268" y2="${ZY + ZR}" stroke="${C.ochre}" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round"/><circle cx="274" cy="566" r="40" fill="none" stroke="${C.ochre}" stroke-width="7"/>`;
      z += `<clipPath id="plz"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="#fff"/><g clip-path="url(#plz)">` + chains(ZX, ZY + 6, 306, { bend: 1.25, bond, n: 5, gap: 90, w: 24, t, stagger: 0.4 }) + `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ochre}" stroke-width="9"/>`;
      if (bond > 0.9) z += sparkle(ZX + 130, ZY - 120, 26 * Math.abs(Math.sin(t * 4)), 0.9) + sparkle(ZX - 140, ZY + 90, 20 * Math.abs(Math.cos(t * 4)), 0.9);
      out += g(z, { o: zO });
      out += lab(1500, 470, 'まがった かたちで つながる', prog(t, cue(3) + d3 * 0.4, 0.3) * (1 - prog(t, cue(4) - 0.2, 0.3)), { col: BH.bondD, size: 44 });
    }
    // あさ：かたちが のこる ＝ ねぐせ
    const nO = cue(4) + d4 * 0.5;
    let c = card(430, 440) + `<clipPath id="plc"><rect x="-215" y="-220" width="430" height="440" rx="28"/></clipPath><g clip-path="url(#plc)">` + g(bust(t, { k: 1, a: 38 + boing(t, nO + 0.2, 18), eyes: 'wide', mouth: 'o' }), { x: -20, y: 60, s: 1.15 }) + `</g>`;
    out += pop(c, t, nO, 1500, 390) + lab(1500, 150, 'ねぐせ', prog(t, nO + 0.3, 0.3), { col: C.redUi, size: 54 });
    out += lab(1500, 668, 'かたちが のこる', prog(t, cue(4) + 0.3, 0.3), { col: BH.chainD, size: 44 });
    return out;
  },
});

// 6. ねて いる あいだ、ごろん ごろんと 向きを かえる（1じかんに 4かいくらい）→ まくらに あたる 場所も かわる
SCENES.push({
  id: 'turns',
  draw(t) {
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    let out = `<rect width="1920" height="1080" fill="#dcdcef"/>` + topBadge();
    // ごろんの 時刻と、そのあとの 向き
    const T = [cue(0) + d0 * 0.55, cue(1) + d1 * 0.14, cue(1) + d1 * 0.38, cue(1) + d1 * 0.62, cue(1) + d1 * 0.86, cue(2) + d2 * 0.3, cue(2) + d2 * 0.85 + 0.5];
    const QS = [0, 1, 0, -1, 1, 0, -1, 1], PZ = q => q === 0 ? 0 : q > 0 ? 1 : 2;
    let n = 0; while (n < T.length && t >= T[n]) n++;
    const k = n ? prog(t, T[n - 1], 0.55) : 1, q0 = QS[Math.max(0, n - 1)], q1 = QS[n], q = n ? lerp(q0, q1, eio(k)) : 0;
    const pose = k < 0.5 ? PZ(q0) : PZ(q1), sx = n ? Math.abs(Math.cos(k * Math.PI)) : 1;
    const BX = 680, BY = 296, BS = 0.86;
    out += g(topBed(t, q, n ? pose : 0, sx), { x: BX, y: BY, s: BS });
    out += `<text x="${BX + 150}" y="${BY - 30}" font-size="38" font-weight="900" fill="${BH.pjD}" opacity="${0.6 + 0.3 * Math.sin(t * 2)}" letter-spacing="0.2em">z z</text>`;
    // ごろん
    T.forEach((tt, i) => {
      const o = win(t, tt, tt + 1.0, 0.2); if (o <= 0) return;
      const dir = Math.sign(QS[i + 1] - QS[i]) || 1, x = BX + dir * 360;
      out += big(x, BY + 110, 'ごろん', 62, BH.pjD, { o, r: dir * 8, s: lerp(0.7, 1, back(prog(t, tt, 0.35))) });
      out += g(`<path d="M ${-dir * 60} -46 Q 0 -92 ${dir * 60} -46" fill="none" stroke="${BH.pjD}" stroke-width="9" stroke-linecap="round"/><path d="M ${dir * 60} -46 l ${-dir * 26} -8 M ${dir * 60} -46 l ${-dir * 6} -28" stroke="${BH.pjD}" stroke-width="9" stroke-linecap="round"/>`, { x, y: BY + 100, o });
    });
    // 右：とけい と かぞえる 丸（1じかんに 4かいくらい）
    const RX = 1450, aO = prog(t, cue(1) - 0.3, 0.4) * (1 - prog(t, cue(2) - 0.5, 0.4)), bO = prog(t, cue(2) - 0.2, 0.4);
    if (aO > 0) {
      const ang = 360 * prog(t, cue(1) + 0.2, T[4] + 0.6 - cue(1) - 0.2), rad = ang * Math.PI / 180, R = 120;
      let a = `<circle cx="${RX}" cy="340" r="${R + 14}" fill="#fff" stroke="${BH.pjD}" stroke-width="10"/>`;
      if (ang > 0.5) a += ang >= 359.5 ? `<circle cx="${RX}" cy="340" r="${R - 8}" fill="${BH.pjL}"/>` : `<path d="M ${RX} 340 L ${RX} ${340 - R + 8} A ${R - 8} ${R - 8} 0 ${ang > 180 ? 1 : 0} 1 ${f1(RX + Math.sin(rad) * (R - 8))} ${f1(340 - Math.cos(rad) * (R - 8))} Z" fill="${BH.pjL}"/>`;
      for (let i = 0; i < 12; i++) { const b = i * Math.PI / 6; a += `<line x1="${f1(RX + Math.sin(b) * (R - 16))}" y1="${f1(340 - Math.cos(b) * (R - 16))}" x2="${f1(RX + Math.sin(b) * (R - 2))}" y2="${f1(340 - Math.cos(b) * (R - 2))}" stroke="${BH.pjD}" stroke-width="${i % 3 ? 4 : 8}" stroke-linecap="round"/>`; }
      a += `<line x1="${RX}" y1="340" x2="${f1(RX + Math.sin(rad) * (R - 30))}" y2="${f1(340 - Math.cos(rad) * (R - 30))}" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/><circle cx="${RX}" cy="340" r="12" fill="${C.ink}"/>`;
      a += lab(RX, 150, '1じかん', 1, { col: BH.pjD, size: 46 });
      for (let i = 0; i < 4; i++) {
        const x = RX - 165 + i * 110, kk = back(prog(t, T[i + 1] + 0.1, 0.4));
        a += `<circle cx="${x}" cy="560" r="42" fill="#fff" stroke="${BH.pjL}" stroke-width="6"/>` + g(`<circle r="42" fill="${BH.pjD}"/>` + text(0, 3, i + 1, { size: 50, w: 900, fill: '#fff' }), { x, y: 560, s: Math.max(kk, 0.001), o: prog(t, T[i + 1] + 0.1, 0.15) });
      }
      a += pop(text(0, 0, '4かい くらい ごろん', { size: 58, w: 900, fill: BH.pjD }), t, T[4] + 0.5, RX, 680);
      a += g(ctext(RX, 760, '（3〜5さいの こどもの へいきん）', { size: 32, w: 700, fill: C.muted }), { o: prog(t, T[4] + 0.8, 0.3) });
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      // 頭を、頭の てっぺんの ほうから 見た 絵。ごろんと すると、まくらに あたる ところが かわる
      const CX = RX, CY = 440, R = 130, rot = -80 * q;
      let b = `<ellipse cx="${CX}" cy="${CY + 60}" rx="270" ry="120" fill="${BH.blanket}" stroke="${BH.blanketD}" stroke-width="5"/>` +
        `<rect x="${CX - 250}" y="${CY + R - 16}" width="500" height="84" rx="40" fill="${BH.pillow}" stroke="${BH.pillowD}" stroke-width="6"/><rect x="${CX - 330}" y="${CY + R + 64}" width="660" height="34" rx="12" fill="${BH.sheet}" stroke="${BH.pillowD}" stroke-width="5"/>`;
      let h = `<circle cx="-128" cy="0" r="20" fill="${BH.skin}"/><circle cx="128" cy="0" r="20" fill="${BH.skin}"/><circle cx="0" cy="-128" r="15" fill="${BH.skin}"/><circle r="${R}" fill="${BH.hair}"/>` +
        `<path d="M -92 -92 A 130 130 0 0 1 92 -92 Q 0 -64 -92 -92 Z" fill="${BH.skin}"/><path d="M 0 -10 q 22 -6 20 16 q -4 26 -32 18 q -30 -12 -18 -44" fill="none" stroke="#6a5044" stroke-width="6" stroke-linecap="round"/>`;
      // あたった しるし（頭に のこる）
      const seen = new Set(QS.slice(0, n + (k >= 1 ? 1 : 0)));
      [0, 1, -1].forEach(qq => {
        if (!seen.has(qq)) return;
        const c0 = (90 + 80 * qq) * Math.PI / 180, cur = k >= 1 && QS[n] === qq, a0 = c0 - 0.5, a1 = c0 + 0.5, rr = R - 4;
        h += `<path d="M ${f1(Math.cos(a0) * rr)} ${f1(Math.sin(a0) * rr)} A ${rr} ${rr} 0 0 1 ${f1(Math.cos(a1) * rr)} ${f1(Math.sin(a1) * rr)}" fill="none" stroke="${BH.mark}" stroke-width="${cur ? 22 : 16}" stroke-linecap="round" opacity="${cur ? 0.8 + 0.2 * Math.sin(t * 6) : 0.75}"/>`;
      });
      b += `<g transform="translate(${CX} ${CY}) rotate(${f1(rot)})">${h}</g>`;
      b += lab(CX, 160, 'まくらに あたる ところ', 1, { col: BH.mark, size: 46 }) + ctext(CX, 232, '（あたまの うえの ほうから みた え）', { size: 30, w: 700, fill: C.muted });
      b += lab(CX, 740, 'ごろんの たびに かわる', prog(t, cue(2) + d2 * 0.5, 0.3), { col: BH.mark, size: 46 });
      out += g(b, { o: bO });
    }
    out += lab(BX, 150, 'ねて いる あいだ', prog(t, 0.4, 0.3), { col: BH.pjD, size: 44 });
    return out;
  },
});

// 洗面所の かべと 台
const washBg = () => `<rect width="1920" height="1080" fill="#e7f1f1"/><rect y="842" width="1920" height="238" fill="#cfe0e0"/>`;
const counter = (x0, x1) => `<rect x="${x0}" y="806" width="${x1 - x0}" height="46" rx="16" fill="#fff" stroke="${BH.pillowD}" stroke-width="5"/>`;

// 7. ねる 前に しっかり かわかす。ドライヤーの あとも、しめった ところが のこって いる ことが ある。ドライヤーは 大人が つかう
SCENES.push({
  id: 'dry',
  draw(t) {
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    let out = washBg() + topBadge();
    const KX = 620, KY = 490, KS = 1.8, W = (x, y) => [KX + x * KS, KY + y * KS];
    const DR = [[70, -66], [30, -98], [-20, -104], [84, -28], [-66, -74], [-90, -22]];
    const dryK = i => i < 4 ? prog(t, cue(0) + d0 * (0.3 + 0.14 * i), 0.8) : 0;
    const wet = 1 - 0.75 * prog(t, cue(0) + d0 * 0.3, d0 * 0.6);
    out += `<clipPath id="dyc"><rect x="0" y="0" width="1920" height="808"/></clipPath><g clip-path="url(#dyc)">` + g(bust(t, { k: 0, wet, eyes: t > cue(1) && t < cue(2) ? 'open' : 'smile', look: [-6, -8] }), { x: KX, y: KY, s: KS }) + `</g>` + counter(250, 1000);
    DR.forEach(([x, y], i) => { const [sx, sy] = W(x, y), u = dryK(i); out += wdrop(sx, sy + Math.sin(t * 2 + i) * 4 - u * 50, 22, prog(t, 0.3 + i * 0.1, 0.3) * (1 - u)); if (u > 0 && u < 1) out += vapor(sx, sy - 30, t, Math.sin(u * Math.PI), { seed: i }); });
    // ドライヤー（大人の 手）
    const dIn = eo(prog(t, cue(0) + 0.2, 0.7)), dOut = eio(prog(t, cue(1) - 0.5, 0.8));
    if (dIn > 0 && dOut < 1) out += g(dryer(t, { wind: prog(t, cue(0) + 0.8, 0.4) * (1 - prog(t, cue(1) - 0.7, 0.3)) }), { x: lerp(1500, 1010, dIn) + dOut * 1100, y: 330 + Math.sin(t * 1.6) * 46, r: -8 + Math.sin(t * 1.6) * 6, o: dIn });
    out += lab(1380, 150, 'ねる まえに、しっかり かわかす', prog(t, cue(0) + d0 * 0.3, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), { col: C.redUi, size: 46 });
    // しめった ところが のこって いる
    const sO = prog(t, cue(1) + d1 * 0.3, 0.4);
    if (sO > 0) {
      [4, 5].forEach(i => { const [sx, sy] = W(...DR[i]); out += `<circle cx="${sx}" cy="${sy}" r="${44 + Math.sin(t * 5) * 3}" fill="none" stroke="${BH.waterD}" stroke-width="7" stroke-dasharray="14 10" opacity="${sO}"/>`; });
      const [sx, sy] = W(...DR[4]);
      out += tag(sx - 30, sy - 36, 320, 190, 'しめった ところ', sO * (1 - prog(t, cue(2) + d2 + 1.2, 0.3)), { col: BH.waterD, size: 44 });
    }
    // さわって みる（子どもの 手）
    const hk = Math.min(eo(prog(t, cue(1) + d1 * 0.12, 0.7)), 1 - eio(prog(t, cue(2) - 0.6, 0.6)));
    if (hk > 0) { const [sx, sy] = W(...DR[5]); out += g(handK(1.15), { x: lerp(300, sx - 52, hk), y: lerp(900, sy + 36, hk) + Math.abs(Math.sin(t * 5)) * 10 * hk, r: 22 }); }
    out += lab(1380, 300, 'さわると、しめって いる ことも', prog(t, cue(1) + d1 * 0.45, 0.3) * (1 - prog(t, cue(2) - 0.2, 0.3)), { col: BH.waterD, size: 44 });
    // ドライヤーは 大人に つかって もらう
    const l1 = 'ドライヤーは', l2 = 'おとなに つかって もらおう', wsz = fit(l2, 590, 58, 900);
    let c = card(920, 400) + `<clipPath id="dyw"><rect x="-460" y="-200" width="920" height="400" rx="28"/></clipPath><g clip-path="url(#dyw)">` + g(dryer(t, {}), { x: -410, y: -104, s: 0.7, r: -6 }) + `</g>`;
    c += g(warnIcon(0.85), { x: -120, y: -74 }) + text(-56, -68, l1, { size: wsz, w: 900, fill: C.red, anchor: 'start' }) + text(-170, 50, l2, { size: wsz, w: 900, fill: C.red, anchor: 'start' });
    out += pop(c, t, cue(2) - 0.1, 1390, 440);
    return out;
  },
});

// 8. なおしかた：水で ぬらす（て が はなれる）→ 根元から 毛先へ 手で のばす → あたためて のばし、ひやす（形が きまる）
SCENES.push({
  id: 'fix',
  draw(t) {
    const d0 = cueE(0) - cue(0), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3), d4 = cueE(4) - cue(4);
    let out = washBg() + topBadge();
    const KX = 790, KY = 500, KS = 1.7, W = (x, y) => [KX + x * KS, KY + y * KS];
    // ねぐせの ようす
    const wetK = prog(t, cue(2) + d2 * 0.15, 1.0) * (1 - prog(t, cue(4) + d4 * 0.15, d4 * 0.35));
    const st = eio(prog(t, cue(3) + d3 * 0.2, d3 * 0.7)), fin = eio(prog(t, cue(4) + d4 * 0.1, d4 * 0.4));
    const a = 38 + boing(t, cue(0) + 0.4, 18) + boing(t, cue(1), 12) + wetK * (14 + Math.sin(t * 5) * 5) * (1 - st) + st * 58 + fin * 12;
    const k = 1 - st * 0.45 - fin * 0.55, curl = lerp(0.5, 0.08, Math.max(st, wetK * 0.4));
    const done = prog(t, cue(4) + d4 * 0.62, 0.4);
    out += `<clipPath id="fxc"><rect x="0" y="0" width="1920" height="808"/></clipPath><g clip-path="url(#fxc)">` + g(bust(t, { k: Math.max(0, k), a, curl, wet: wetK, eyes: done > 0.5 ? 'smile' : t < cue(2) ? 'wide' : 'open', mouth: t < cue(2) ? 'o' : 'smile', look: [8, -10] }), { x: KX, y: KY, s: KS }) + `</g>` + counter(430, 1100);
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, cue(0) + d0 * 0.5, 560, 250, { end: cue(2) - 0.1 });
    // ① 水で ぬらす
    const [bx, by] = W(54, -78), [tx, ty] = W(130, -160);
    const w1 = prog(t, cue(2) + 0.1, 0.3) * (1 - prog(t, cue(2) + d2 * 0.55, 0.4));
    if (w1 > 0) for (let i = 0; i < 6; i++) { const f = ((t * 0.9 + i / 6) % 1); out += wdrop(lerp(bx - 10, tx + 20, (i * 0.37) % 1) + Math.sin(i * 2.1) * 20, lerp(ty - 190, lerp(by, ty, (i * 0.37) % 1) - 10, f * f), 18, w1 * Math.sin(Math.min(1, f * 1.2) * Math.PI)); }
    if (wetK > 0.05) [[36, -112], [96, -100], [118, -150]].forEach(([x, y], i) => { const [sx, sy] = W(x + st * 10, y + st * 46); out += wdrop(sx, sy + Math.sin(t * 2 + i) * 3, 15, wetK); });
    // ② 根元から 毛先へ、手で のばす（大人の 手）
    const hO = Math.min(prog(t, cue(3) + 0.1, 0.4), 1 - prog(t, cue(4) - 0.5, 0.4));
    if (hO > 0) {
      const aR = a * Math.PI / 180, [ex, ey] = W(54 + Math.sin(aR) * 128 * k, -78 - Math.cos(aR) * 128 * k);
      const f = ((t - cue(3) - 0.3) / (d3 * 0.42) % 1 + 1) % 1, pass = eio(clamp(f * 1.25));
      out += g(arrow2(bx - 50, by - 76, ex - 50, ey - 76, C.accent, 12), { o: hO * 0.9 });
      out += g(handK(1.15, '#6f8fb0', 330), { x: lerp(bx + 6, ex, pass), y: lerp(by - 10, ey, pass), r: -140, o: hO * (f > 0.9 ? (1 - f) * 10 : 1) });
    }
    // ③ あたためて のばし、ひやす（大人の ドライヤー）
    const dIn = eo(prog(t, cue(4) - 0.2, 0.6)), cool = eio(prog(t, cue(4) + d4 * 0.52, 0.6));
    if (dIn > 0) {
      out += `<g transform="translate(${f1(lerp(-200, 575, dIn))} ${f1(340 + Math.sin(t * 1.5) * 20)}) scale(-1 1) rotate(-6)" opacity="${dIn}">${dryer(t, { wind: prog(t, cue(4) + 0.3, 0.4), cool })}</g>`;
      out += lab(440, 170, 'あたためる', prog(t, cue(4) + 0.3, 0.3) * (1 - cool), { col: BH.warm, size: 48 }) + lab(440, 170, 'ひやす', cool, { col: BH.cool, size: 48 });
      if (done > 0) { const [sx, sy] = W(40, -120); out += sparkle(sx + 80, sy - 10, 34 * done * (0.7 + 0.3 * Math.sin(t * 5)), done) + sparkle(sx - 60, sy - 34, 24 * done * (0.7 + 0.3 * Math.cos(t * 5)), done) + lab(KX + 30, 200, 'かたちが きまる', done, { col: BH.bondD, size: 46 }); }
    }
    // 右：3つの 手じゅん
    const STEPS = [['①', ['みずで ぬらす'], cue(2), BH.waterD], ['②', ['ねもとから けさきへ、', 'てで のばす'], cue(3), C.accent], ['③', ['あたためて のばし、', 'ひやす'], cue(4), BH.warm]];
    const ssz = Math.min(44, ...STEPS.flatMap(([, ls]) => ls.map(l => fit(l, 480, 44, 900))));
    STEPS.forEach(([n, ls, c0, col], i) => {
      const on = t >= c0 - 0.1 && (i === 2 || t < STEPS[i + 1][2] - 0.2);
      let c = (on ? `<rect x="-392" y="-88" width="784" height="176" rx="36" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(760, 152) + `<circle cx="-318" cy="0" r="44" fill="${col}"/>` + text(-318, 3, n, { size: 50, w: 900, fill: '#fff' });
      ls.forEach((l, j) => { c += text(-256, 2 + (j - (ls.length - 1) / 2) * 56, l, { size: ssz, w: 900, anchor: 'start' }); });
      // 小さな 絵：て が はなれる ／ のばす むき ／ て が つながる
      if (i === 0) c += g(chains(0, 0, 120, { bond: 1 - prog(t, c0 + d2 * 0.4, 0.6), n: 3, gap: 60, w: 16, t, stagger: 0.2 }), { x: 300, y: 0 });
      if (i === 1) c += `<path d="M 246 30 Q 300 -30 356 22" fill="none" stroke="${BH.hair}" stroke-width="16" stroke-linecap="round"/>` + arrow2(250, -36, 356, -36, C.accent, 9);
      if (i === 2) c += g(chains(0, 0, 120, { bond: prog(t, c0 + d4 * 0.6, 0.6), n: 3, gap: 60, w: 16, t, stagger: 0.2 }), { x: 300, y: 0 });
      out += pop(c, t, c0 - 0.2, 1470, 290 + i * 190);
    });
    out += kidShow('S', t, 110, 1000, { s: 0.62, start: 0.4, n: 0, side: 'right', size: 38, look: [8, -6] });
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NXc = -620, as = OPTS[2][1];
      let a = pop(card(1420, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.redUi}"/>` + text(NXc, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1180, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const CH3 = [['ぬれると て が はなれる', BH.waterD], ['まがった まま かわく', BH.chainD], ['その かたちで つながる', BH.bondD]];
      a += chipsRow(CH3, t, 960, 540, { start: 2.6, step: 1.5, size: 38, gap: 30 });
      const cws = CH3.map(([s]) => tw(s, 38, 700, 0.04) + 68); let cx0 = 960 - (cws.reduce((p, c) => p + c, 0) + 60) / 2;
      const ccx = cws.map(w => { const c = cx0 + w / 2; cx0 += w + 30; return c; });
      a += pop(chains(0, 0, 250, { bond: 0, n: 4, gap: 76, w: 20, t }) + wdrop(-70, -4, 15) + wdrop(40, 4, 15), t, 2.6, ccx[0], 700);
      a += pop(`<path d="M -160 84 Q -166 40 -120 40 L 120 40 Q 166 40 160 84 Z" fill="${BH.pillow}" stroke="${BH.pillowD}" stroke-width="5"/><path d="M -34 26 Q -112 56 -92 -34" fill="none" stroke="${BH.hair}" stroke-width="19" stroke-linecap="round"/>` +
        `<g transform="translate(16 -12) scale(0.62) rotate(-90)">${lyingHead(BH.hair)}</g>`, t, 4.1, ccx[1], 690);
      a += pop(chains(0, 0, 250, { bend: 1.1, bond: 1, n: 4, gap: 76, w: 20, t }) + sparkle(120, -70, 22, 0.9), t, 5.6, ccx[2], 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 172);
      const mirIc = `<rect x="-30" y="-40" width="60" height="76" rx="14" fill="${BH.glass}" stroke="${BH.wood}" stroke-width="8"/><path d="M -14 10 L 6 -26" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
      const bedIc = `<rect x="-44" y="-4" width="88" height="34" rx="10" fill="${BH.blanket}" stroke="${BH.blanketD}" stroke-width="5"/><rect x="-48" y="-22" width="36" height="24" rx="10" fill="#fff" stroke="${BH.pillowD}" stroke-width="5"/><circle cx="-26" cy="-22" r="14" fill="${BH.skin}" stroke="${BH.hair}" stroke-width="5"/>`;
      const items = [
        [mirIc, [['あさ、かがみで ねぐせが', cue(1)], ['どこに あるか みて みよう', cue(1)]], C.ink],
        [bedIc, [['まえの よる、どっちむきで ねたか', cue(2)], ['おもいだして、くらべて みよう', cue(2)]], C.ink],
        [wdrop(0, 4, 26), [['なおす ときは、みずで ぬらして てで ととのえ、', cue(3)], ['かわくまで すこし おさえる', cue(3)]], C.ink],
        [warnIcon(0.5), [['ドライヤーは おとなが つかう。', cue(4)], ['こどもだけで つかわない', cue(4)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 930, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 306 + i * 132;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - (ls.length > 1 ? 26 : 0) + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① かがみで ねぐせの 場所を 見る
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${BH.wall}"/>` + mirror('lkm', -250, -160, 300, 320, g(bust(t, { k: 1, a: 38 + Math.sin(t * 3) * 4, eyes: 'wide', mouth: 'o', look: [8, -10] }), { x: -110, y: 40, s: 0.95 }));
        q += arrow2(190, -60, 60, -120, C.redUi, 12) + ctext(190, -20, 'ここ！', { size: 46, w: 900, fill: C.redUi });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② 前の 夜、どっち向きで ねたか
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        const fl = Math.floor((t - cue(2)) / 1.6) % 2 === 0, kq = eio(prog((t - cue(2)) % 1.6, 0, 0.5));
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${C.night2}"/>` + g(topBed(t, fl ? 1 : -1, fl ? 1 : 2, kq), { x: -110, y: -76, s: 0.46 });
        q += ctext(150, -70, 'みぎむき？', { size: 40, w: 900, fill: fl ? C.yellow : '#8f97ab' }) + ctext(150, 10, 'ひだりむき？', { size: 40, w: 900, fill: fl ? '#8f97ab' : C.yellow });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ ぬらして、手で ととのえ、かわくまで おさえる
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        const pr = eio(prog(t, cue(3) + 1.2, 1.2));
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#e7f1f1"/>` + g(bust(t, { k: 1 - pr * 0.75, a: 38 + pr * 50, curl: lerp(0.5, 0.1, pr), wet: 0.8, eyes: 'smile' }), { x: -60, y: 60, s: 0.95 });
        q += wdrop(40, -150, 14, 1 - pr) + wdrop(80, -120, 12, 1 - pr) + wdrop(-10, -130, 12, 1 - pr);
        q += g(handK(0.95, BH.pj, 200), { x: lerp(160, 44, pr), y: lerp(-150, -40, pr), r: 200 });
        q += ctext(170, 120, 'おさえる', { size: 40, w: 900, fill: C.accent });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p3 });
      }
      // ④ ドライヤーは 大人が つかう
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf3dc"/>` + g(dryer(t, { wind: 1 }), { x: 70, y: -90, s: 0.66, r: -4 });
        q += g(warnIcon(0.6), { x: -250, y: 120 }) + text(-204, 124, 'おとなが つかう', { size: 38, w: 900, fill: C.red, anchor: 'start' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 826, { s: 0.62, start: cue(1) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「あさ おきると、どうして ねぐせが つくの？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
