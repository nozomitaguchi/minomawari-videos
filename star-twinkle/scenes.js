// みのまわり図鑑 動画「星は、どうして キラキラ またたくの？」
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
const TOPIC = 'ほし';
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
// みのまわり図鑑「星は、どうして キラキラ またたくの？」
// 色の約束：夜空＝こい藍、星の光＝黄色の線、あたたかい空気＝オレンジのかたまり、つめたい空気＝水色のかたまり、空気の層＝うすい青の帯
const TW = {
  sky1: '#0c1330', sky2: '#18265a', sky3: '#2c3d7c', space: '#080c20',
  star: '#ffd84a', starLt: '#fff7cf', gold: '#d99a00',
  warm: '#f29a4b', warmDk: '#c96a1e', warmLt: '#ffc58a', cool: '#79c6ee', coolDk: '#2f86b8', coolLt: '#c4e9ff',
  air: '#7fb6e6', ground: '#2f5a45', groundDk: '#234536', hill: '#141f3d', hill2: '#0e1730',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;

// ---------- 絵の道具 ----------
const nightSky = (id, { a = TW.sky1, b = TW.sky2, c = TW.sky3 } = {}) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
// またたきの明るさ（0〜1）。amt=0 でじっと光る、1 でよくまたたく
const twinkle = (t, i, amt = 1) => { const v = Math.sin(t * (5.5 + rnd(i, 1) * 4.5) + i * 2.1) * Math.sin(t * (2.3 + rnd(i, 2) * 2) + i * 0.7); return 1 - amt * clamp(0.42 - 0.55 * v, 0, 0.9); };
// キラキラの星（4つのとがり）
const star4 = (x, y, r, { col = TW.star, o = 1, glow = 1 } = {}) => {
  const k = r * 0.27;
  return `<g opacity="${clamp(o)}">` + (glow > 0 ? `<circle cx="${x}" cy="${y}" r="${r * 1.25}" fill="${col}" opacity="${0.3 * glow}" filter="url(#soft)"/>` : '') +
    `<path d="M ${x} ${y - r} L ${x + k} ${y - k} L ${x + r} ${y} L ${x + k} ${y + k} L ${x} ${y + r} L ${x - k} ${y + k} L ${x - r} ${y} L ${x - k} ${y - k} Z" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="${TW.starLt}"/></g>`;
};
// またたく星
const twStar = (x, y, r, t, i, amt = 1, opt = {}) => { const b = twinkle(t, i, amt); return star4(x, y, r * (0.68 + 0.32 * b), { ...opt, o: 0.3 + 0.7 * b }); };
// 小さな点の星たち
const skyStars = (t, seed, n, { ymax = 620, amt = 0.8, x0 = 0, x1 = 1920, y0 = 0 } = {}) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const b = amt > 0 ? twinkle(t, i + seed * 13, amt) : 1;
    o += `<circle cx="${(x0 + rnd(i, seed) * (x1 - x0)).toFixed(1)}" cy="${(y0 + rnd(i, seed + 1) * (ymax - y0)).toFixed(1)}" r="${(1.5 + rnd(i, seed + 2) * 2.6).toFixed(1)}" fill="#fff" opacity="${((0.3 + rnd(i, seed + 3) * 0.55) * b).toFixed(2)}"/>`;
  }
  return o;
};
// 空気のかたまり（あたたかい＝オレンジ、つめたい＝水色）
const blob = (x, y, rx, ry, warm, { o = 1 } = {}) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${warm ? TW.warm : TW.cool}" fill-opacity="${0.5 * o}" stroke="${warm ? TW.warmLt : TW.coolLt}" stroke-width="3" stroke-dasharray="10 8" stroke-opacity="${0.85 * o}"/>`;
// 折れ線の、はじめから k（0〜1）のところまで
function polyPart(P, k) {
  const L = []; let tot = 0;
  for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); L.push(d); tot += d; }
  let rem = tot * clamp(k); const out = [P[0]];
  for (let i = 0; i < L.length; i++) {
    if (rem >= L[i]) { out.push(P[i + 1]); rem -= L[i]; }
    else { const f = rem / L[i]; out.push([lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]); break; }
  }
  return out;
}
// 星の光（黄色の線）
const rayLine = (pts, { w = 9, o = 1, col = TW.star } = {}) => {
  if (pts.length < 2 || o <= 0) return '';
  const p = pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  return `<polyline points="${p}" fill="none" stroke="#fff3b0" stroke-width="${w * 2.6}" opacity="${0.2 * o}" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${p}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round" stroke-linecap="round"/>`;
};
const ncard = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="#101a3d" stroke="#4a5c9c" stroke-width="4"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const bump = (t, t0, d) => { const k = (t - t0) / d; return k <= 0 || k >= 1 ? 0 : Math.pow(Math.sin(Math.PI * k), 2); };
const upDown = (x, y, t, o) => g(`<path d="M 0 -34 L 0 34 M -14 -18 L 0 -34 L 14 -18 M -14 18 L 0 34 L 14 18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { x, y: y + Math.sin(t * 3) * 6, o });

// 1. つかみ：夜空の星がキラキラ
const HOOK_BIG = [[300, 190, 20], [620, 310, 15], [930, 150, 22], [1560, 150, 18], [1730, 400, 15], [150, 420, 13], [1090, 480, 13], [1420, 520, 12], [760, 520, 11]];
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    const MS = [1250, 290];
    let out = nightSky('hk') + skyStars(t, 3, 100, { ymax: 720 });
    HOOK_BIG.forEach(([x, y, r], i) => { out += twStar(x, y, r, t, i + 40, 0.9); });
    out += twStar(MS[0], MS[1], 46, t, 77, 1, { glow: 1.4 });
    // 丘と家
    out += `<path d="M 0 800 Q 380 700 800 790 T 1500 750 T 1920 780 L 1920 1080 L 0 1080 Z" fill="${TW.hill}"/>`;
    out += `<g transform="translate(1520 772)"><rect x="-70" y="-84" width="140" height="90" fill="${TW.hill2}"/><path d="M -90 -80 L 0 -150 L 90 -80 Z" fill="${TW.hill2}"/><rect x="-40" y="-56" width="34" height="34" fill="#ffd98a"/><rect x="14" y="-56" width="34" height="34" fill="#ffd98a" opacity="0.75"/></g>`;
    out += tree(1700, 790, 0.9, TW.hill2).replace('#7a5a3a', TW.hill2);
    out += `<path d="M 0 884 Q 500 800 1000 872 T 1920 850 L 1920 1080 L 0 1080 Z" fill="${TW.hill2}"/>`;
    // 子どもたち（空を見上げる）
    out += kidShow('S', t, 300, 852, { s: 0.5, start: 0.2, n: 0, bubble: false, look: [5, -9] });
    out += kidShow('B', t, 480, 846, { s: 0.5, start: 0.5, n: 1, look: [5, -9] });
    // キラキラの印
    const a1 = win(t, cue(1) + 0.3, cueE(3) + 0.4, 0.3);
    if (a1 > 0) out += `<circle cx="${MS[0]}" cy="${MS[1]}" r="92" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="20 16" stroke-dashoffset="${-t * 40}" opacity="${a1 * 0.85}"/>`;
    out += pop(badge('キラキラ', { fill: '#b98a1e', size: 46 }), t, cue(1) + 1.2, MS[0], MS[1] + 160, { end: cue(3) + 0.3 });
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: '#fff' }), t, cue(3) + 0.6, MS[0] + 210, MS[1] + 10);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${TW.gold}">星</tspan>は、どうして</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${TW.gold}">キラキラ</tspan> またたくの？</text>`, { x: 960, y: 590, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      [[-190, 26, 40], [0, -8, 62], [190, 26, 40]].forEach(([dx, dy, r], i) => { out += pop(twStar(0, 0, r, t, i + 5, 0.9, { col: '#f0b400', glow: 0 }), t, t0 + 1.7 + i * 0.15, 960 + dx, 800 + dy); });
    }
    return out + (tk > 0 ? '' : topBadge(true));
  },
});

// 2. 予想（正解は2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    out += pop(text(0, 0, 'ほしが キラキラ するのは、どうして？', { size: 64, w: 900 }), t, 0.3, 860, 215);
    const opts = [['①', 'ほしが、ついたり きえたり して いる'], ['②', 'ちきゅうの くうきが、ひかりを ゆらして いる'], ['③', 'ほしが、くるくる まわって いる']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 46, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 400 + i * 164);
    });
    out += kidShow('S', t, 1730, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const cd = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = cd + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1730, y: 360, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 星の光は空気の層を通る。あたたかい・つめたい空気で少しずつ曲がる
const BD = { S: [960, 120], eye: [960, 716], top: 262, gnd: 800 };
const BD_PATH = [[960, 120], [960, 335], [1015, 450], [1048, 560], [985, 668], [960, 716]];
const BD_BLOB = [[960, 335, 150, 56, 0], [1015, 450, 132, 50, 1], [1048, 560, 150, 56, 0], [985, 660, 118, 42, 1]];
const BD_DECO = [[705, 405, 100, 42, 1], [740, 610, 105, 44, 0], [1245, 385, 100, 42, 0], [1235, 650, 96, 40, 1]];
// 横から見た空（上が宇宙、まん中が空気の層、下が地面）
function airSection(id, t, { labels = 1, lx = 690 } = {}) {
  let o = nightSky(id, { a: TW.space, b: '#101a44', c: '#1a2a5e' }) + skyStars(t, 9, 46, { ymax: BD.top - 10, amt: 0 });
  o += `<rect x="0" y="${BD.top}" width="1920" height="${BD.gnd - BD.top}" fill="${TW.air}" opacity="0.3"/>`;
  o += `<line x1="0" y1="${BD.top}" x2="1920" y2="${BD.top}" stroke="#dcebff" stroke-width="4" stroke-dasharray="16 12" opacity="0.7"/>`;
  o += `<rect x="0" y="${BD.gnd}" width="1920" height="${1080 - BD.gnd}" fill="${TW.ground}"/><rect x="0" y="${BD.gnd}" width="1920" height="10" fill="${TW.groundDk}"/>`;
  if (labels > 0) {
    o += g(text(lx, 196, 'うちゅう', { size: 40, w: 900, fill: '#cfd8f5' }) + text(lx, 304, 'くうきの そう', { size: 40, w: 900, fill: '#e3f1ff' }) + text(lx, 827, 'ちきゅう', { size: 34, w: 900, fill: '#dff2e2' }), { o: labels });
  }
  return o;
}
function bendPanel(t, warm, t0, tRay) {
  const col = warm ? TW.warmLt : TW.coolLt, dx = warm ? 12 : 78;
  let c = ncard(440, 430);
  c += text(0, -168, warm ? 'あたたかい くうき' : 'つめたい くうき', { size: 42, w: 900, fill: col });
  c += blob(0, 0, 160, 66, warm);
  const k = prog(t, tRay, 1.0);
  if (k > 0) {
    c += `<line x1="0" y1="0" x2="0" y2="120" stroke="#fff" stroke-width="4" stroke-dasharray="8 10" opacity="${0.45 * prog(t, tRay + 0.5, 0.3)}"/>`;
    c += rayLine(polyPart([[0, -118], [0, 0], [dx, 120]], eo(k)), { w: 8 });
    c += pop(badge(warm ? 'あまり まがらない' : 'よく まがる', { fill: warm ? TW.warmDk : TW.coolDk, size: 36 }), t, tRay + 1.0, 0, 168);
  }
  return pop(c, t, t0, 0, 0);
}
SCENES.push({
  id: 'bend', night: true,
  draw(t) {
    let out = airSection('bd', t, { labels: prog(t, 0.3, 0.5) }) + topBadge(true);
    out += pop(star4(0, 0, 36, { glow: 1.2 }), t, 0.2, BD.S[0], BD.S[1] - 18) + g(text(BD.S[0] + 70, BD.S[1] - 18, 'ほし', { size: 44, w: 900, fill: TW.star, anchor: 'start' }), { o: prog(t, 0.5, 0.4) });
    // 空気のかたまり
    const bT = cue(1) + 0.2;
    BD_DECO.forEach(([x, y, rx, ry, w], i) => { const k = back(prog(t, bT + 1.4 + i * 0.2, 0.5)); if (k > 0) out += g(blob(0, 0, rx, ry, w, { o: 0.75 }), { x, y: y + Math.sin(t * 1.3 + i) * 5, s: Math.max(k, 0.001) }); });
    BD_BLOB.forEach(([x, y, rx, ry, w], i) => { const k = back(prog(t, bT + i * 0.3, 0.5)); if (k > 0) out += g(blob(0, 0, rx, ry, w), { x, y, s: Math.max(k, 0.001) }); });
    // 光：はじめはまっすぐ、cue(3) から少しずつ曲がる道に
    const bk = prog(t, cue(3) + 0.2, 2.2);
    const sk = eo(prog(t, cue(0) + 0.4, 1.6));
    if (bk <= 0) out += rayLine(polyPart([BD.S, BD.eye], sk), { w: 9 });
    else {
      out += `<line x1="${BD.S[0]}" y1="${BD.S[1]}" x2="${BD.eye[0]}" y2="${BD.eye[1]}" stroke="#fff" stroke-width="4" stroke-dasharray="8 12" opacity="0.4"/>`;
      const pts = polyPart(BD_PATH, eio(bk));
      out += rayLine(pts, { w: 10 });
      const tip = pts[pts.length - 1];
      if (bk < 1) out += `<circle cx="${tip[0]}" cy="${tip[1]}" r="15" fill="${TW.starLt}"/>`;
    }
    out += kidShow('S', t, 960, BD.gnd, { s: 0.2, start: 0.1, n: 0, enter: 'pop', bubble: false, look: [0, -9] });
    // あたたかい・つめたい の くらべ
    const half = (cueE(2) - cue(2)) * 0.5;
    out += g(bendPanel(t, 1, cue(1) + 0.4, cue(2) + 0.3), { x: 300, y: 520 });
    out += g(bendPanel(t, 0, cue(1) + 1.9, cue(2) + half + 0.2), { x: 1620, y: 520 });
    out += pop(badge('すこしずつ まがる', { fill: '#b98a1e', size: 44 }), t, cue(3) + 1.6, 1330, 190);
    return out;
  },
});

// 4. 空気のかたまりは上がったり下がったり → 光の道が変わる → 一瞬消えて、また見える
const MV = { x: 1040, sy: 120, ey: 716 };
const MV_BLOB = [[1040, 340, 150, 56, 0], [1092, 450, 132, 50, 1], [1008, 556, 150, 56, 0], [1068, 652, 118, 42, 1]];
const MV_DECO = [[800, 420, 92, 38, 1], [830, 620, 96, 40, 0], [1300, 400, 92, 38, 0], [1290, 630, 90, 38, 1]];
const mvOff = t => 13 * Math.sin(t * 3.1) + 7 * Math.sin(t * 5.3 + 1) + 135 * bump(t, cue(3) + 1.2, 2.2) - 115 * bump(t, cue(4) + 0.3, 0.75) + 120 * bump(t, cue(4) + 1.5, 0.75) - 105 * bump(t, cue(4) + 2.7, 0.75);
SCENES.push({
  id: 'move', night: true,
  draw(t) {
    let out = airSection('mv', t, { lx: 1420, labels: 0 }) + topBadge(true);
    out += star4(MV.x, MV.sy - 18, 36, { glow: 1.2 });
    MV_DECO.forEach(([x, y, rx, ry, w], i) => { out += blob(x + Math.sin(t * 0.8 + i * 2) * 10, y + Math.sin(t * 1.3 + i * 1.7) * 24, rx, ry, w, { o: 0.75 }); });
    const B = MV_BLOB.map(([x, y, rx, ry, w], i) => [x + Math.sin(t * 0.9 + i * 2.3) * 14, y + Math.sin(t * 1.5 + i * 1.9) * 26, rx, ry, w]);
    B.forEach(b => { out += blob(...b); });
    // 光の道（かたまりが動くと変わる）
    const off = mvOff(t), miss = clamp(Math.abs(off) / 100);
    const pts = [[MV.x, MV.sy], [MV.x, B[0][1]]];
    for (let i = 1; i < B.length; i++) pts.push([B[i][0] + 20 * Math.sin(t * 1.9 + i * 1.7), B[i][1]]);
    pts.push([MV.x + off, lerp(MV.ey, 796, miss)]);
    out += rayLine(pts, { w: 10 });
    out += kidShow('S', t, MV.x, 800, { s: 0.2, start: 0, n: 0, enter: 'pop', bubble: false, look: [0, -9], mouth: miss > 0.7 ? 'o' : 'smile' });
    // 上がったり下がったり
    const ud = win(t, cue(0) + 0.6, cueE(0) + 0.6, 0.3);
    if (ud > 0) { out += upDown(B[1][0] + 176, B[1][1], t, ud) + upDown(B[2][0] - 194, B[2][1], t + 1, ud); }
    out += pop(badge('あがったり さがったり', { fill: '#3d4f8f', size: 40 }), t, cue(0) + 1.4, 1420, 250, { end: cue(1) - 0.1 });
    out += pop(badge('ひかりの みちが かわる', { fill: '#b98a1e', size: 44 }), t, cue(1) + 0.6, 430, 300, { end: cue(3) - 0.1 });
    // 目に見える星
    const iO = prog(t, cue(1) + 0.2, 0.5);
    if (iO > 0) {
      const IX = 1640, IY = 470, vis = clamp(1.15 - Math.abs(off) / 85, 0.04, 1);
      let c = `<path d="M ${MV.x + 34} 724 Q 1330 770 ${IX - 120} ${IY + 112}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="6 12" opacity="0.6"/>`;
      c += `<circle cx="${IX}" cy="${IY}" r="158" fill="${TW.space}" stroke="#aebbe6" stroke-width="8"/>`;
      c += star4(IX + off * 0.3, IY + Math.sin(t * 4.3) * 5, 58 * (0.55 + 0.45 * vis), { o: vis, glow: 1.2 });
      c += text(IX, IY - 206, 'めに みえる ほし', { size: 40, w: 900, fill: '#fff' });
      out += g(c, { o: iO });
      const gone = clamp((Math.abs(off) - 70) / 25) * win(t, cue(3), cue(4), 0.2);
      if (gone > 0) out += g(badge('きえた！', { fill: '#5b6aa8', size: 44 }), { x: IX, y: IY + 222, o: gone });
      out += pop(badge('また みえた！', { fill: '#b98a1e', size: 44 }), t, cue(3) + 3.2, IX, IY + 222, { end: cue(4) - 0.1 });
    }
    out += pop(badge('ほしの またたき', { fill: '#b98a1e', size: 56, pad: 44 }), t, cue(4) + 0.2, 420, 300);
    // カメレオン（右を向いて、空気のかたまりをのぞく）
    const KX = 250, KY = 812;
    out += `<g transform="translate(${2 * KX} 0) scale(-1 1)">${kidShow('K', t, KX, KY, { s: 0.7, start: cue(1) + 0.4, n: 1, enter: 'pop', bubble: false })}</g>`;
    out += talkBubble('K', 440, 566, 330, 694, 42);
    return out;
  },
});

// 5. 身近な同じしくみ：暑い日の道路で、遠くの車がゆらゆら
const carL = () => `<rect x="-150" y="-80" width="300" height="64" rx="26" fill="#e2574c"/>
  <path d="M -92 -78 Q -74 -138 -22 -138 L 58 -138 Q 100 -138 114 -78 Z" fill="#e2574c"/>
  <path d="M -70 -82 Q -56 -124 -20 -124 L 6 -124 L 6 -82 Z" fill="#cfe8f7"/><path d="M 22 -124 L 56 -124 Q 86 -124 96 -82 L 22 -82 Z" fill="#cfe8f7"/>
  <rect x="-152" y="-64" width="18" height="22" rx="7" fill="#ffe27a"/><rect x="134" y="-64" width="16" height="22" rx="7" fill="#b9342c"/>
  <circle cx="-88" cy="-16" r="30" fill="#2b2f33"/><circle cx="-88" cy="-16" r="13" fill="#c9ced6"/><circle cx="88" cy="-16" r="30" fill="#2b2f33"/><circle cx="88" cy="-16" r="13" fill="#c9ced6"/>`;
function wobblyCar(x, y, s, t, amp) {
  const N = 14, y0 = -142, h = 158 / N; let o = '';
  for (let i = 0; i < N; i++) {
    const dx = Math.sin(t * 5.2 + i * 0.85) * amp * (0.45 + 0.55 * i / N);
    o += `<clipPath id="wc${i}"><rect x="-190" y="${y0 + i * h - 0.4}" width="380" height="${h + 0.8}"/></clipPath><g transform="translate(${dx.toFixed(2)} 0)" clip-path="url(#wc${i})">${carL()}</g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})">${o}</g>`;
}
SCENES.push({
  id: 'road',
  draw(t) {
    const RY = 760;
    let out = skyRect('rd', 0) + sunDisc(1690, 170, 72, 0) + cloud(800, 170, 0.8) + cloud(1250, 230, 0.55, '#fff', 0.85) + topBadge();
    out += `<path d="M 0 ${RY - 60} Q 480 ${RY - 120} 960 ${RY - 70} T 1920 ${RY - 90} L 1920 1080 L 0 1080 Z" fill="#9fd08f"/>`;
    out += `<rect x="0" y="${RY - 14}" width="1920" height="130" fill="#6b6f77"/><rect x="0" y="${RY - 14}" width="1920" height="8" fill="#8a8e96"/>`;
    for (let i = 0; i < 12; i++) out += `<rect x="${40 + i * 170}" y="${RY + 44}" width="90" height="10" rx="4" fill="#f4efe2" opacity="0.85"/>`;
    out += `<rect x="0" y="${RY + 116}" width="1920" height="${1080 - RY - 116}" fill="#86bf78"/>`;
    // 熱くなった道路から上がる あたたかい空気
    out += `<linearGradient id="heat" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${TW.warm}" stop-opacity="0.55"/><stop offset="1" stop-color="${TW.warm}" stop-opacity="0"/></linearGradient><rect x="0" y="${RY - 150}" width="1920" height="140" fill="url(#heat)"/>`;
    for (let i = 0; i < 9; i++) {
      const f = ((t * 0.16 + rnd(i, 21)) % 1), x = 520 + i * 118 + Math.sin(t * 1.4 + i) * 14, y = RY - 30 - f * 210;
      out += blob(x, y, 62 + rnd(i, 22) * 22, 24 + rnd(i, 23) * 8, 1, { o: Math.sin(f * Math.PI) });
    }
    // 遠くの車（ゆらゆら）
    out += wobblyCar(1560, RY + 6, 0.62, t, 9);
    out += kidShow('B', t, 240, RY + 60, { s: 0.52, start: 0.2, n: 0, bubble: false, look: [8, 0] });
    out += pop(badge('あつい ひの どうろ', { fill: '#d4612a', size: 42 }), t, cue(0) + 0.4, 400, 250);
    out += pop(text(0, 0, 'あたたかい くうき', { size: 40, w: 900, fill: TW.warmDk }), t, cue(0) + 2.2, 960, 480);
    out += pop(badge('とおくの くるまが ゆらゆら', { fill: C.redUi, size: 40 }), t, cue(0) + 3.6, 1500, 560);
    // 光の道（車 → 目）
    const rk = eo(prog(t, cue(1) + 0.3, 1.6));
    if (rk > 0) {
      const A = [1462, RY - 62], E = [290, RY + 60 - 282 * 0.52 + 4], pts = [];
      for (let i = 0; i <= 60; i++) { const f = i / 60, w = Math.sin(f * Math.PI); pts.push([lerp(A[0], E[0], f), lerp(A[1], E[1], f) + Math.sin(f * 30 + t * 4) * 13 * w]); }
      out += rayLine(polyPart(pts, rk), { w: 8 });
      out += pop(badge('ひかりが まがる', { fill: '#b98a1e', size: 42 }), t, cue(1) + 1.6, 900, 330);
      out += pop(badge('ほしと おなじ しくみ', { fill: C.blueUi, size: 42 }), t, cue(1) + 3.0, 1400, 330);
    }
    return out;
  },
});

// 6. 星は「点」、惑星は「小さな丸」
const scope = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${TW.space}" stroke="#aebbe6" stroke-width="9"/>`;
SCENES.push({
  id: 'point', night: true,
  draw(t) {
    const LX = 500, RX = 1420, Y = 425, R = 200;
    let out = nightSky('pt') + skyStars(t, 31, 60, { ymax: 1080, amt: 0.4 }) + topBadge(true);
    // 星＝点
    const amt = lerp(0.35, 1, prog(t, cue(1), 0.4)), jit = lerp(3, 13, prog(t, cue(1), 0.4));
    const b = twinkle(t, 3, amt), jx = Math.sin(t * 9.1) * jit * 0.7 + Math.sin(t * 5.7 + 1) * jit * 0.5, jy = Math.sin(t * 7.3 + 2) * jit * 0.6;
    let l = scope(0, 0, R) + star4(jx, jy, 30 * (0.5 + 0.5 * b), { o: 0.25 + 0.75 * b, glow: 1.2 }) + `<circle cx="${jx}" cy="${jy}" r="7" fill="#fff" opacity="${0.4 + 0.6 * b}"/>`;
    l += text(0, -R - 60, 'ほし', { size: 68, w: 900, fill: TW.star });
    out += pop(l, t, 0.3, LX, Y);
    out += pop(badge('とても とおい → 「てん」', { fill: '#3d4f8f', size: 40 }), t, cue(0) + 1.8, LX, Y + R + 64);
    out += pop(badge('ゆれが めだつ', { fill: '#b98a1e', size: 46 }), t, cue(1) + 0.5, LX, Y + R + 146);
    // 惑星＝小さな丸
    const pk = prog(t, cue(2) - 0.1, 0.4);
    if (pk > 0) {
      const pb = twinkle(t, 8, 0.08);
      let pts = '';
      for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, rr = 60 + Math.sin(a * 5 + t * 6) * 1.6 + Math.sin(a * 3 - t * 4) * 1.2; pts += `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)} `; }
      let r = scope(0, 0, R) + `<circle r="76" fill="#f6dfae" opacity="0.18" filter="url(#soft)"/><polygon points="${pts}" fill="#f6dfae" opacity="${0.9 + 0.1 * pb}"/><path d="M -52 -18 Q 0 -8 52 -18 M -56 12 Q 0 24 56 12" fill="none" stroke="#e2bd7c" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
      r += text(0, -R - 60, 'わくせい', { size: 68, w: 900, fill: '#f6dfae' });
      // 望遠鏡
      r += `<g transform="translate(${-R - 96} ${R - 40})"><path d="M 0 -30 L -44 70 M 0 -30 L 44 70 M 0 -30 L 0 70" stroke="#aebbe6" stroke-width="9" stroke-linecap="round"/><g transform="rotate(-32 0 -40)"><rect x="-80" y="-62" width="150" height="44" rx="10" fill="#dfe6f7"/><rect x="62" y="-68" width="26" height="56" rx="8" fill="#aebbe6"/><rect x="-100" y="-52" width="24" height="24" rx="6" fill="#aebbe6"/></g></g>`;
      out += pop(r, t, cue(2) - 0.1, RX, Y);
      out += pop(badge('ちかい → 「ちいさな まる」', { fill: '#3d4f8f', size: 40 }), t, cue(2) + 2.2, RX, Y + R + 64);
      out += pop(badge('あまり またたかない', { fill: C.blueUi, size: 46 }), t, cue(3) + 0.8, RX, Y + R + 146);
    }
    return out;
  },
});

// 7. 低い星ほど、空気の中を長く通る
const HZ = { cx: 820, cy: 2700, R: 1950, H: 170 };
const HZ_O = [820, 688];
function hzPoint(deg, extra = 0) {
  const a = deg * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a);
  const px = HZ_O[0] - HZ.cx, py = HZ_O[1] - HZ.cy, RR = HZ.R + HZ.H, b = px * ux + py * uy, c = px * px + py * py - RR * RR;
  const d = -b + Math.sqrt(b * b - c) + extra;
  return [HZ_O[0] + ux * d, HZ_O[1] + uy * d];
}
SCENES.push({
  id: 'horizon', night: true,
  draw(t) {
    let out = nightSky('hz', { a: TW.space, b: '#101a44', c: '#1a2a5e' }) + skyStars(t, 17, 60, { ymax: 500, amt: 0.3 }) + topBadge(true);
    out += `<circle cx="${HZ.cx}" cy="${HZ.cy}" r="${HZ.R + HZ.H}" fill="${TW.air}" fill-opacity="0.3" stroke="#dcebff" stroke-opacity="0.7" stroke-width="4" stroke-dasharray="16 12"/>`;
    out += `<circle cx="${HZ.cx}" cy="${HZ.cy}" r="${HZ.R}" fill="${TW.ground}"/>`;
    out += g(text(430, 706, 'くうきの そう', { size: 40, w: 900, fill: '#e3f1ff' }), { o: prog(t, 0.3, 0.5) });
    const HI = [820, 150], hiIn = hzPoint(90), LO = hzPoint(7, 250), loIn = hzPoint(7);
    // 真上の星
    const lowAmt = lerp(0.25, 1, prog(t, cue(3), 0.5));
    out += pop(twStar(0, 0, 34, t, 2, 0.22, { glow: 1.2 }), t, 0.3, HI[0], HI[1]);
    out += g(text(HI[0] + 64, HI[1], 'まうえの ほし', { size: 42, w: 900, fill: TW.star, anchor: 'start' }), { o: prog(t, 0.6, 0.4) });
    // 低い星
    out += pop(twStar(0, 0, 34, t, 6, lowAmt, { glow: 1.2 }), t, 0.7, LO[0], LO[1]);
    out += g(text(LO[0], LO[1] - 76, 'ひくい ほし', { size: 42, w: 900, fill: TW.star }), { o: prog(t, 1.0, 0.4) });
    // 真上からの光（短い）
    const k1 = eo(prog(t, cue(1) + 0.3, 1.2));
    if (k1 > 0) {
      out += rayLine(polyPart([HI, HZ_O], k1), { w: 7, o: 0.8 });
      const kk = prog(t, cue(1) + 1.3, 0.4);
      if (kk > 0) {
        out += blob(820 + Math.sin(t * 1.2) * 6, 634 + Math.sin(t * 1.6) * 5, 58, 24, 1, { o: kk });
        out += `<line x1="${hiIn[0]}" y1="${hiIn[1]}" x2="${HZ_O[0]}" y2="${HZ_O[1]}" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity="${0.95 * kk}"/>`;
        out += pop(badge('みじかい', { fill: C.blueUi, size: 40 }), t, cue(1) + 1.6, 640, 640);
      }
    }
    // 低い星からの光（長い）
    const k2 = eo(prog(t, cue(2) + 0.3, 1.4));
    if (k2 > 0) {
      out += rayLine(polyPart([LO, HZ_O], k2), { w: 7, o: 0.8 });
      const kk = prog(t, cue(2) + 1.5, 0.4);
      if (kk > 0) {
        for (let i = 0; i < 5; i++) { const f = 0.12 + i * 0.19; out += blob(lerp(loIn[0], HZ_O[0], f) + Math.sin(t * 1.1 + i * 2) * 6, lerp(loIn[1], HZ_O[1], f) + Math.sin(t * 1.6 + i * 1.3) * 6, 46, 21, i % 2, { o: kk }); }
        out += `<line x1="${loIn[0]}" y1="${loIn[1]}" x2="${HZ_O[0]}" y2="${HZ_O[1]}" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity="${0.95 * kk}"/>`;
        out += pop(badge('ながい', { fill: '#d4612a', size: 44 }), t, cue(2) + 1.8, (loIn[0] + HZ_O[0]) / 2 + 10, (loIn[1] + HZ_O[1]) / 2 - 78);
      }
    }
    out += pop(badge('よく またたく！', { fill: '#b98a1e', size: 44 }), t, cue(3) + 0.8, LO[0], LO[1] - 160);
    // 見ている子（小さく）と、おねえちゃん
    out += kidShow('B', t, 820, 752, { s: 0.2, start: 0.1, n: 0, enter: 'pop', bubble: false, look: [4, -8] });
    out += kidShow('S', t, 150, 884, { s: 0.5, start: cue(3) + 0.4, n: 1, bubble: false, look: [6, -6] });
    out += talkBubble('S', 400, 512, 168, 648, 42);
    return out;
  },
});

// 8. 空気のないところ：月ではまたたかない。ハッブル宇宙望遠鏡は空気の上
const SP_ST = [[150, 250, 18], [330, 420, 14], [560, 300, 20], [760, 470, 13], [820, 230, 15], [250, 560, 12], [620, 600, 12]];
const hubble = () => `<rect x="-118" y="-34" width="76" height="68" rx="6" fill="#3d6fb8"/><rect x="42" y="-34" width="76" height="68" rx="6" fill="#3d6fb8"/>
  <path d="M -118 -12 L -42 -12 M -118 12 L -42 12 M -93 -34 L -93 34 M -67 -34 L -67 34 M 42 -12 L 118 -12 M 42 12 L 118 12 M 67 -34 L 67 34 M 93 -34 L 93 34" stroke="#9cc0f0" stroke-width="3"/>
  <rect x="-46" y="-6" width="92" height="12" fill="#8d97a8"/>
  <rect x="-30" y="-78" width="60" height="150" rx="12" fill="#d5dbe6"/><rect x="-30" y="10" width="60" height="62" rx="12" fill="#b9c1cf"/>
  <rect x="-34" y="-84" width="68" height="18" rx="6" fill="#8d97a8"/><path d="M 30 -84 L 62 -122 L 70 -114 L 34 -70 Z" fill="#b9c1cf"/>
  <rect x="-30" y="-22" width="60" height="8" fill="#f0c95a"/>`;
SCENES.push({
  id: 'space', night: true,
  draw(t) {
    let out = '';
    const bk = prog(t, cue(2) - 0.5, 0.6);
    if (bk < 1) {
      // 左：地球（空気がある）
      let a = nightSky('spa');
      a += skyStars(t, 41, 40, { ymax: 700, x1: 960, amt: 0.9 });
      SP_ST.forEach(([x, y, r], i) => { a += twStar(x, y, r + 4, t, i + 11, 1); });
      a += `<path d="M 0 800 Q 300 720 620 790 T 960 770 L 960 1080 L 0 1080 Z" fill="${TW.hill2}"/>` + tree(170, 800, 0.8, TW.hill).replace('#7a5a3a', TW.hill);
      // 右：月（空気がない）
      const mk = prog(t, cue(1) - 0.2, 0.5);
      let m = `<rect x="960" y="0" width="960" height="1080" fill="#04060e"/>`;
      if (mk > 0) {
        let mm = skyStars(t, 43, 40, { ymax: 700, x0: 960, amt: 0 });
        SP_ST.forEach(([x, y, r]) => { mm += star4(1920 - x, y, r + 4); });
        mm += `<path d="M 960 800 Q 1300 740 1600 780 T 1920 760 L 1920 1080 L 960 1080 Z" fill="#9a9ca6"/>`;
        [[1150, 840, 70, 20], [1500, 830, 100, 26], [1780, 846, 60, 16], [1330, 800, 40, 10]].forEach(([x, y, rx, ry]) => { mm += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7c7e88"/><path d="M ${x - rx} ${y} A ${rx} ${ry} 0 0 1 ${x + rx} ${y}" fill="none" stroke="#b9bbc4" stroke-width="5"/>`; });
        m += g(mm, { o: mk });
      }
      m += g(text(1440, 430, '？', { size: 200, w: 900, fill: '#fff' }), { o: (1 - mk) * prog(t, cue(0) + 0.8, 0.4) });
      a += m + `<line x1="960" y1="0" x2="960" y2="1080" stroke="#fffaf0" stroke-width="10"/>`;
      a += pop(badge('ちきゅう（くうきが ある）', { fill: '#3d4f8f', size: 40 }), t, 0.4, 500, 190);
      a += pop(badge('キラキラ またたく', { fill: '#b98a1e', size: 42 }), t, cue(0) + 1.4, 480, 700);
      a += pop(badge(mk > 0 ? 'おつきさま（くうきが ない）' : 'くうきの ない ところ', { fill: '#5a5c68', size: 40 }), t, cue(0) + 0.6, 1440, 190);
      a += pop(badge('またたかない', { fill: C.blueUi, size: 46 }), t, cue(1) + 2.6, 1440, 700);
      out += a;
    }
    if (bk > 0) {
      // 地球のふちと、空気の上を回るハッブル宇宙望遠鏡
      const EC = [960, 2500], ER = 1750, OR = 2050;
      let b = `<rect width="1920" height="1080" fill="${TW.space}"/>` + skyStars(t, 51, 90, { ymax: 760, amt: 0 });
      [[260, 200, 16], [520, 330, 12], [1500, 180, 18], [1720, 380, 13], [1180, 300, 11]].forEach(([x, y, r]) => { b += star4(x, y, r); });
      b += `<circle cx="${EC[0]}" cy="${EC[1]}" r="${ER + 62}" fill="${TW.air}" opacity="0.5"/><circle cx="${EC[0]}" cy="${EC[1]}" r="${ER}" fill="#3d8fe0"/>`;
      b += `<clipPath id="ecl"><circle cx="${EC[0]}" cy="${EC[1]}" r="${ER}"/></clipPath><g clip-path="url(#ecl)"><ellipse cx="620" cy="900" rx="330" ry="120" fill="#58b368"/><ellipse cx="1400" cy="960" rx="300" ry="130" fill="#58b368"/></g>`;
      const pos = (deg, r) => { const a = deg * Math.PI / 180; return [EC[0] + r * Math.sin(a), EC[1] - r * Math.cos(a)]; };
      const ha = lerp(-10, 2.5, prog(t, cue(2) - 0.5, sceneDur(NOW.i) - cue(2) + 0.5)), H = pos(ha, OR);
      b += `<circle cx="${EC[0]}" cy="${EC[1]}" r="${OR}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 16" opacity="0.4"/>`;
      b += g(hubble(), { x: H[0], y: H[1], r: ha, s: 1.05 });
      b += pop(text(0, 0, 'ハッブル うちゅう ぼうえんきょう', { size: 58, w: 900, fill: '#fff' }), t, cue(2) + 0.6, 960, 240);
      b += pop(badge('1990ねん うちあげ', { fill: C.ochre, size: 36 }), t, cue(2) + 2.4, 960, 330);
      b += g(text(300, 690, 'くうきの そう', { size: 40, w: 900, fill: '#e3f1ff' }) + `<line x1="345" y1="718" x2="${pos(-17, ER + 32)[0]}" y2="${pos(-17, ER + 32)[1]}" stroke="#e3f1ff" stroke-width="4" stroke-linecap="round"/>`, { o: prog(t, cue(2) + 1.2, 0.4) });
      b += g(text(960, 812, 'ちきゅう', { size: 40, w: 900, fill: '#fff' }), { o: prog(t, cue(2) + 1.0, 0.4) });
      // 高さ
      const hk = eo(prog(t, cue(3) + 0.3, 0.8));
      if (hk > 0) {
        const G = pos(9, ER), T = pos(9, OR), E = [lerp(G[0], T[0], hk), lerp(G[1], T[1], hk)];
        b += `<line x1="${G[0]}" y1="${G[1]}" x2="${E[0]}" y2="${E[1]}" stroke="${TW.star}" stroke-width="8" stroke-linecap="round"/>`;
        b += g(`<path d="M -20 0 L 20 0" stroke="${TW.star}" stroke-width="8" stroke-linecap="round"/>`, { x: G[0], y: G[1], r: 9 }) + g(`<path d="M -20 0 L 20 0" stroke="${TW.star}" stroke-width="8" stroke-linecap="round"/>`, { x: E[0], y: E[1], r: 9 });
        b += g(text(0, 0, 'やく 483キロメートル', { size: 50, w: 900, fill: TW.star, anchor: 'start' }), { x: 1322, y: 624, o: prog(t, cue(3) + 0.9, 0.4) });
      }
      out += g(b, { o: bk });
    }
    return out + topBadge(true);
  },
});

// 9. 正解と、みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-440, 2, 'ちきゅうの くうきが、ひかりを ゆらして いる', { size: 46, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['くうきの かたまりが うごく', TW.warmDk], ['ひかりの みちが ゆれる', '#b98a1e'], ['ほしが キラキラ みえる', C.blueUi]], t, 960, 660, { start: 2.4, step: 1.1, size: 34, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dk = `<circle r="46" fill="#18265a"/>`;
      const cmpIc = dk + star4(-6, -22, 13, { glow: 0 }) + star4(18, 14, 13, { glow: 0 }) + `<path d="M -36 30 Q 0 20 36 30" fill="none" stroke="#7fb6e6" stroke-width="5" stroke-linecap="round"/>`;
      const qIc = `<circle r="44" fill="${C.ochre}"/>` + text(0, 3, '？', { size: 58, w: 900, fill: '#fff', ls: 0 });
      const plIc = dk + `<circle r="19" fill="#f6dfae"/>`;
      const half = (cueE(4) - cue(4)) * 0.5;
      const items = [
        [cmpIc, 'たかい ほしと ひくい ほしを みくらべる', C.ink, cue(1)],
        [qIc, 'どっちが よく またたくかな？', C.ink, cue(2)],
        [plIc, 'あかるくて あまり またたかないのは わくせいかも', C.ink, cue(3)],
        [warnIcon(0.82), 'くるまの とおる みちでは みない', C.red, cue(4)],
        [warnIcon(0.82), 'ベランダの てすりの ちかくでは みない', C.red, cue(4) + half],
      ];
      items.forEach(([ic, s, col, st], i) => {
        b += pop(ic + text(100, 2, s, { size: 42, w: 900, anchor: 'start', fill: col }), t, st, 200, 320 + i * 110);
      });
      b += pop(badge('よるは おとなと いっしょに', { fill: C.accent, size: 38 }), t, cue(1) + 1.6, 1540, 190);
      // 高い星と低い星の小さな夜空
      let pn = `<clipPath id="lkc"><rect x="-220" y="-130" width="440" height="260" rx="26"/></clipPath><g clip-path="url(#lkc)"><rect x="-220" y="-130" width="440" height="260" fill="${TW.sky2}"/>`;
      for (let i = 0; i < 16; i++) pn += `<circle cx="${-210 + rnd(i, 61) * 420}" cy="${-125 + rnd(i, 62) * 190}" r="${1.5 + rnd(i, 63) * 2}" fill="#fff" opacity="0.55"/>`;
      pn += twStar(-70, -72, 22, t, 21, 0.2) + twStar(120, 52, 22, t, 23, 1);
      pn += `<path d="M -220 96 Q -80 66 40 92 T 220 80 L 220 130 L -220 130 Z" fill="${TW.hill2}"/></g>`;
      pn += text(-70, -22, 'たかい ほし', { size: 26, w: 900, fill: TW.star }) + text(120, 8, 'ひくい ほし', { size: 26, w: 900, fill: TW.star });
      b += pop(pn, t, cue(1) + 0.4, 1540, 385);
      b += kidShow('K', t, 1730, 800, { s: 0.7, start: cue(1) + 0.8, n: 0, enter: 'pop', bubble: false });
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
    out += g(text(0, 0, 'くわしくは サイトの「ほしは、どうして キラキラ またたくの？」へ', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 778, o: prog(t, 2.0, 0.5) });
    out += g(text(0, 0, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 826, o: prog(t, 2.0, 0.5) });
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
