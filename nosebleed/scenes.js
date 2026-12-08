// みのまわり図鑑 動画「こどもは、どうして よく はなぢが でるの？」（はなぢ）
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
const TOPIC = 'はなぢ';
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
// みのまわり図鑑 動画「こどもは、どうして よく はなぢが でるの？」（はなぢ）
// 出どころ：everyday-trivia trivia/nosebleed-kids.md（絵の見本：assets/figures-nosebleed.js、メモ：ideas/notes/nosebleed.md）
// 色の約束：ち＝あか、はなの なかの かわ（ねんまく）＝うすいピンク、つめたい くうき＝あお、あたたかい くうき＝だいだい、ほね＝クリーム、ひふ＝はだいろ、かさぶた＝ちゃいろ

// ---------- はなぢの道具 ----------
const NB = {
  skin: '#f6d6bd', skinLn: '#d9a888', skinD: '#ecc0a2', cheek: '#f2a99a',
  muc: '#f9d3cc', mucD: '#e39a90', mucDry: '#ecd8c8', mucTx: '#b0625a', soft: '#f7b9ac',
  blood: '#d9453a', bloodDk: '#a8322a', lumen: '#f9c3b8',
  cold: '#4f9bdc', coldDk: '#2f6fae', warm: '#f2a23c', warmDk: '#b8741c',
  bone: '#f8f0d6', boneDk: '#c9b48a', boneTx: '#8a7440', crust: '#a8703f', crustDk: '#7a4f2a',
  hair: '#3a2a22', shirt: '#e0715f', shorts: '#35657f', chair: '#b0835a', chairDk: '#8a6440',
  wall: '#fdf3e0', floor: '#ead4b0', floorDk: '#d5b98c', air: '#eef6fb',
};
const NBDEFS = `<defs><filter id="nb2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.5"/></filter>
  <filter id="nb4" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>`;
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
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// まる（よい）と ばつ（だめ）の 大きな しるし
const maru = (r = 46, col = C.accent) => `<circle r="${r}" fill="#fff"/><circle r="${r}" fill="none" stroke="${col}" stroke-width="${r * 0.26}"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
// ギザギザの ふちの ことば（「ぷちっ」など。キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
// おれ線の道具
const polyLen = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
function polyAt(P, s) {
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= L || i === P.length - 2) { const k = clamp(s / (L || 1)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
    s -= L;
  }
  return P[P.length - 1];
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const impact = (x, y, k, col = C.yellow, r = 70) => (k <= 0 || k >= 1) ? '' : [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.3, r0 = r * (0.3 + 0.7 * eo(k)), r1 = r0 + r * 0.5 * (1 - k); return `<line x1="${(x + Math.cos(a) * r0).toFixed(1)}" y1="${(y + Math.sin(a) * r0).toFixed(1)}" x2="${(x + Math.cos(a) * r1).toFixed(1)}" y2="${(y + Math.sin(a) * r1).toFixed(1)}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('');
// あかい ちの つぶ
const rbc = (x, y, r = 10, rot = 0, o = 1) => o <= 0.01 ? '' : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})" opacity="${clamp(o).toFixed(2)}"><ellipse rx="${r}" ry="${(r * 0.68).toFixed(1)}" fill="${NB.blood}" stroke="${NB.bloodDk}" stroke-width="${Math.max(1.5, r * 0.13).toFixed(1)}"/><ellipse rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.26).toFixed(1)}" fill="${NB.bloodDk}" opacity="0.4"/></g>`;
// ちの しずく（先が 上。まん中が 0,0）
const bdrop = (s = 1, col = NB.blood) => `<path d="M 0 ${-15 * s} Q ${10 * s} ${-1 * s} ${8.5 * s} ${5 * s} A ${8.5 * s} ${8.5 * s} 0 0 1 ${-8.5 * s} ${5 * s} Q ${-10 * s} ${-1 * s} 0 ${-15 * s} Z" fill="${col}"/>`;

// ---------- あたまを よこから（みぎむき。200×200 の ます。はなの あたまは 174,110）----------
const HD = {
  out: 'M64 196L64 158Q24 146 22 96Q22 34 88 26Q144 22 152 62L154 84Q168 100 174 110Q176 117 164 119L158 121Q162 128 157 133Q161 140 153 147Q144 158 124 156L122 196Z',
  hair: 'M22 96Q22 34 88 26Q144 22 152 62Q132 44 98 46Q60 50 50 92Q44 116 54 140Q24 128 22 96Z',
  cav: 'M161 117Q157 98 141 88L104 86Q94 92 96 110L150 120Z',
  thr: 'M96 108Q90 140 98 196L111 196Q105 142 112 117Z',
};
const HD_VES = ['M104 96 Q120 90 136 95 T158 110', 'M99 106 Q118 100 134 106 T153 117', 'M111 89 Q117 99 111 109', 'M126 89 Q133 100 126 112', 'M141 91 Q148 102 142 116', 'M117 93 l6 -5', 'M134 96 l7 -4', 'M121 104 l-6 6', 'M139 108 l6 6', 'M150 100 l5 7'];
const HD_THP = [[149, 112], [128, 104], [108, 106], [101, 116], [98, 140], [100, 168], [104, 196]];
const HD_AIR = [[340, 131], [250, 131], [200, 130], [176, 127], [165, 122], [159, 116], [150, 110], [130, 100], [110, 98], [101, 110], [98, 140], [100, 170], [104, 200]];
// ほそい けっかんの あみ（キーゼルバッハぶい）
const meshNet = (cx, cy, s = 1, col = NB.blood, w = 1.8) => [
  `M${cx - 12 * s} ${cy - 4 * s}q${6 * s} ${-6 * s} ${12 * s} 0t${12 * s} 0`, `M${cx - 12 * s} ${cy + 4 * s}q${6 * s} ${6 * s} ${12 * s} 0t${12 * s} 0`,
  `M${cx - 6 * s} ${cy - 9 * s}q${-4 * s} ${9 * s} 0 ${18 * s}`, `M${cx + 6 * s} ${cy - 9 * s}q${4 * s} ${9 * s} 0 ${18 * s}`,
  `M${cx - 13 * s} ${cy}q${7 * s} ${3 * s} ${13 * s} 0t${13 * s} 0`, `M${cx} ${cy - 10 * s}q${3 * s} ${10 * s} 0 ${20 * s}`,
].map(d => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w * s}" stroke-linecap="round"/>`).join('');
//   cut: なかを 見せる（0/1）。vessels: はなの なかの けっかん（0〜1）。mesh: あみ（0〜1）。glow: あみの ひかり（0〜1）
//   drip: はなの あなから 出る ち（0〜1）。throat: のどへ ながれる ち（0〜1）。bone / soft: はなの ほねと やわらかい ところ（0〜1）
function headSide(t, { id = 'hd', cut = 1, vessels = 0, mesh = 0, glow = 0, drip = 0, throat = 0, eye = 'open', mouth = 'flat', bone = 0, soft = 0, wall = 0 } = {}) {
  let s = `<path d="${HD.out}" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="1.4" stroke-linejoin="round"/>`;
  if (!cut) s += `<ellipse cx="76" cy="106" rx="9" ry="13" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="1.4"/><path d="M73 100 Q80 105 74 113" fill="none" stroke="${NB.skinLn}" stroke-width="1.3" stroke-linecap="round"/><circle cx="130" cy="116" r="9" fill="${NB.cheek}" opacity="0.55"/>`;
  s += `<path d="${HD.hair}" fill="${NB.hair}"/><path d="M84 27 Q90 12 108 16 Q98 20 100 30 Z" fill="${NB.hair}"/>`;
  s += `<path d="M130 66 Q138 61 146 66" fill="none" stroke="${NB.hair}" stroke-width="1.8" stroke-linecap="round"/>`;
  if (eye === 'closed') s += `<path d="M132 76 Q138 80 144 76" fill="none" stroke="${NB.hair}" stroke-width="2" stroke-linecap="round"/>`;
  else s += `<ellipse cx="138" cy="77" rx="3.4" ry="${eye === 'wide' ? 5.2 : 4.4}" fill="${NB.hair}"/><circle cx="139.3" cy="75.2" r="1.2" fill="#fff"/>`;
  if (cut) {
    s += `<path d="${HD.cav}" fill="${NB.muc}" stroke="${NB.mucD}" stroke-width="1.3" stroke-linejoin="round"/><path d="${HD.thr}" fill="${NB.muc}" stroke="${NB.mucD}" stroke-width="1.3" stroke-linejoin="round"/>`;
    s += `<path d="M97 108 L111 116" stroke="${NB.muc}" stroke-width="3"/><path d="M156 129Q136 131 114 123" fill="none" stroke="${NB.mucD}" stroke-width="1.4" stroke-linecap="round"/>`;
    if (wall > 0.01) s += `<path d="${HD.cav}" fill="${NB.mucD}" opacity="${(0.55 * wall).toFixed(2)}"/>`;
    if (vessels > 0.01) s += `<clipPath id="${id}c"><path d="${HD.cav}"/></clipPath><g clip-path="url(#${id}c)">` + HD_VES.map((d, i) => { const k = clamp(vessels * HD_VES.length - i); return k <= 0 ? '' : `<path d="${d}" fill="none" stroke="${NB.blood}" stroke-width="1.5" stroke-linecap="round" opacity="${k.toFixed(2)}"/>`; }).join('') + `</g>`;
    if (glow > 0.01) s += `<circle cx="148.5" cy="109.5" r="${11 + 2 * Math.sin(t * 5)}" fill="${NB.blood}" opacity="${(0.45 * glow).toFixed(2)}" filter="url(#nb4)"/>`;
    if (mesh > 0.01) s += g(meshNet(148.5, 109.5, 0.56, NB.blood, 2), { o: mesh });
    if (throat > 0.01) {
      const L = polyLen(HD_THP), a = []; for (let d = 0; d <= L * throat; d += 3) a.push(polyAt(HD_THP, d).map(v => v.toFixed(1)).join(' '));
      if (a.length > 1) s += `<path d="M ${a.join(' L ')}" fill="none" stroke="${NB.blood}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>`;
      for (let i = 0; i < 8; i++) { const u = (t * 0.32 + i / 8) % 1; if (u > throat) continue; const [x, y] = polyAt(HD_THP, u * L); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="${NB.blood}"/>`; }
    }
  } else {
    s += mouth === 'open' ? `<ellipse cx="153.5" cy="128" rx="4.2" ry="3.4" fill="#8e3b33"/>` : mouth === 'smile' ? `<path d="M157.5 126 Q151 131.5 145.5 126.5" fill="none" stroke="#b36a5e" stroke-width="1.6" stroke-linecap="round"/>` : `<path d="M157.5 127 Q151 129 146 127" fill="none" stroke="#b36a5e" stroke-width="1.6" stroke-linecap="round"/>`;
    if (bone > 0.01) s += `<path d="M151 77 L154 84 Q160 91 165.5 97 L157 103 Q151 94 146.5 84 Z" fill="${NB.bone}" stroke="${NB.boneDk}" stroke-width="1.3" stroke-linejoin="round" opacity="${clamp(bone).toFixed(2)}"/>`;
    if (soft > 0.01) s += `<path d="M165.5 97 Q171 104 174 110 Q176 117 164 119 L158.5 119 Q154 110 157 103 Z" fill="${NB.soft}" stroke="${NB.mucD}" stroke-width="1.3" stroke-linejoin="round" opacity="${clamp(soft).toFixed(2)}"/>`;
  }
  if (drip > 0.01) {
    s += `<path d="M163 119.6 L163 ${(119.6 + 9 * clamp(drip)).toFixed(1)}" stroke="${NB.blood}" stroke-width="3" stroke-linecap="round"/>`;
    if (drip >= 1) { const u = (t * 0.7) % 1; s += g(bdrop(0.42), { x: 163, y: 134 + u * u * 46, o: 1 - u * u }); }
  }
  return s;
}
// あたまを おく：左上が x0, y0、大きさ s、rot は くびの あたり（100,150）を じくに かたむける（上を むく＝マイナス）
const headAt = (x0, y0, s, rot, inner, o = 1) => o <= 0.001 ? '' : `<g transform="translate(${x0} ${y0}) scale(${s}) rotate(${rot} 100 150)" opacity="${clamp(o)}">${inner}</g>`;
// はなを つまむ て。back: はなの むこうがわの おやゆび（あたまより 先に かく）／ front: てまえの ゆびと て
const pinchBack = () => `<path d="M206 144 L171 123" stroke="${NB.skinLn}" stroke-width="12.6" stroke-linecap="round"/><path d="M206 144 L171 123" stroke="${NB.skin}" stroke-width="10" stroke-linecap="round"/>`;
const pinchFront = () => `<path d="M228 143 L290 156" stroke="${NB.shirt}" stroke-width="25" stroke-linecap="round"/><ellipse cx="214" cy="140" rx="16" ry="13" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="1.3" transform="rotate(30 214 140)"/>` +
  `<path d="M208 132 L167 110" stroke="${NB.skinLn}" stroke-width="12.6" stroke-linecap="round"/><path d="M208 132 L167 110" stroke="${NB.skin}" stroke-width="10" stroke-linecap="round"/><path d="M172 109 L166 106" stroke="#fbe9df" stroke-width="5" stroke-linecap="round"/>`;

// ---------- おとうとの かお（しょうめん・はな つき）。かおの まん中が 0,0、S は 大きさ ----------
//   bleed: かたほうの はなの あなから 出る ち（0〜1）。tissue: 'blow' はなを かむ ／ 'plug' ティッシュを つめる。finger: はなの あなに むかう ゆび（0〜1）
function kidFace(t, { S = 3.2, bleed = 0, eyes = 'open', mouth = 'smile', look = [0, 0], tissue = null, finger = 0 } = {}) {
  const bob = Math.sin((t + 1) * 2.6 + 1) * 3, ny = -263;
  let n = `<path d="M-3 ${ny - 6} Q0 ${ny - 8.5} 3 ${ny - 6} Q7 ${ny - 1} 7 ${ny + 3.5} Q4 ${ny + 8} 0 ${ny + 7} Q-4 ${ny + 8} -7 ${ny + 3.5} Q-7 ${ny - 1} -3 ${ny - 6}Z" fill="${NB.skinD}"/><ellipse cx="-1.6" cy="${ny - 1.5}" rx="1.6" ry="2.4" fill="#fff" opacity="0.35"/><ellipse cx="-2.9" cy="${ny + 4.6}" rx="1.8" ry="1.2" fill="#7a5a48"/><ellipse cx="2.9" cy="${ny + 4.6}" rx="1.8" ry="1.2" fill="#7a5a48"/>`;
  if (bleed > 0.01) {
    const P = [[-2.9, ny + 5.4], [-4.2, ny + 9.5], [-8, ny + 13.5], [-11.6, ny + 17.5], [-12.4, ny + 24]], L = polyLen(P), a = [];
    for (let d = 0; d <= L * clamp(bleed); d += 0.8) a.push(polyAt(P, d).map(v => v.toFixed(2)).join(' '));
    if (a.length > 1) n += `<path d="M ${a.join(' L ')}" fill="none" stroke="${NB.blood}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const [ex, ey] = polyAt(P, L * clamp(bleed)); n += g(bdrop(0.26), { x: ex, y: ey + 1.5 });
  }
  if (tissue === 'blow') n += `<path d="M-24 ${ny - 2} Q0 ${ny - 12} 24 ${ny - 2} L21 ${ny + 34} Q0 ${ny + 42} -21 ${ny + 34} Z" fill="#fff" stroke="#cfc8b8" stroke-width="1.4" stroke-linejoin="round"/><path d="M-10 ${ny + 6} Q0 ${ny + 14} 10 ${ny + 6} M-12 ${ny + 20} Q0 ${ny + 26} 12 ${ny + 20}" fill="none" stroke="#cfc8b8" stroke-width="1.2" stroke-linecap="round"/>` +
    `<circle cx="-27" cy="${ny + 18}" r="10" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="1.2"/><circle cx="27" cy="${ny + 18}" r="10" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="1.2"/>`;
  if (tissue === 'plug') n += `<path d="M-6.2 ${ny + 3.2} L-0.2 ${ny + 3.2} L1.2 ${ny + 16} Q-3 ${ny + 19.5} -7.6 ${ny + 16} Z" fill="#fff" stroke="#a89f8c" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.6 ${ny + 7} L-3 ${ny + 14} M-1.6 ${ny + 8} L-1.2 ${ny + 12}" stroke="#cfc8b8" stroke-width="0.8" stroke-linecap="round"/>`;
  if (finger > 0.01) { const fx = lerp(40, 5.5, eo(finger)), fy = lerp(ny + 40, ny + 8.5, eo(finger)); n += `<g transform="translate(${fx} ${fy}) rotate(-48)"><rect x="-5" y="-1" width="10" height="46" rx="5" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="1.2"/><path d="M-3 3 Q0 0 3 3 L3 9 Q0 11 -3 9 Z" fill="#fbe9df"/></g>`; }
  return `<g transform="scale(${S}) translate(0 282)">${brother(t + 1, { pose: 'stand', eyes, mouth, look })}<g transform="translate(0 ${bob.toFixed(2)})">${n}</g></g>`;
}

// ---------- いすに すわった こ（みぎむき）。あしもとが 0,0、たかさ 440 くらい ----------
//   lean: からだの かたむき（1＝すこし まえ、0＝まっすぐ、マイナス＝うしろに そる）。pinch: はなを つまむ
function sitKid(t, { id = 'sk', lean = 1, pinch = 1, eye = 'open', mouth = 'flat' } = {}) {
  const ang = 11 * lean, hd = 7 * lean;
  let s = `<rect x="-130" y="-340" width="14" height="340" rx="6" fill="${NB.chairDk}"/><rect x="28" y="-150" width="14" height="150" rx="6" fill="${NB.chairDk}"/>`;
  s += `<rect x="-136" y="-338" width="26" height="150" rx="10" fill="${NB.chair}" stroke="${NB.chairDk}" stroke-width="3"/><rect x="-134" y="-164" width="184" height="20" rx="8" fill="${NB.chair}" stroke="${NB.chairDk}" stroke-width="3"/>`;
  // あし
  s += `<rect x="50" y="-196" width="34" height="180" rx="16" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="2.5"/><rect x="48" y="-72" width="38" height="52" rx="10" fill="#fffaf0" stroke="#e4dccb" stroke-width="2"/>`;
  s += `<path d="M44 -26 Q42 0 64 0 H116 Q126 0 122 -11 Q110 -23 86 -27 Z" fill="#6b4a3a"/>`;
  s += `<rect x="-98" y="-208" width="186" height="48" rx="24" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="2.5"/><rect x="-100" y="-210" width="146" height="52" rx="24" fill="${NB.shorts}"/>`;
  // からだ・あたま・うで
  let b = `<rect x="-106" y="-338" width="90" height="172" rx="36" fill="${NB.shirt}"/>`;
  b += `<g transform="rotate(${hd} -60 -334)"><g transform="translate(-118 -444) scale(0.62)">${headSide(t, { id, cut: 0, eye, mouth })}</g></g>`;
  if (pinch > 0.01) b += g(`<path d="M-52 -312 L14 -262 L-4 -356" fill="none" stroke="${NB.skinLn}" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path d="M-52 -312 L14 -262 L-4 -356" fill="none" stroke="${NB.skin}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M-56 -316 L-28 -294" stroke="${NB.shirt}" stroke-width="32" stroke-linecap="round"/><circle cx="-5" cy="-362" r="14" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="2.5"/>`, { o: pinch });
  else b += `<path d="M-56 -312 L-40 -220" stroke="${NB.skinLn}" stroke-width="27" stroke-linecap="round"/><path d="M-56 -312 L-40 -220" stroke="${NB.skin}" stroke-width="22" stroke-linecap="round"/><path d="M-56 -316 L-50 -280" stroke="${NB.shirt}" stroke-width="32" stroke-linecap="round"/>`;
  return s + `<g transform="rotate(${ang} -62 -186)">${b}</g>`;
}
// ねころんだ こ（あおむけ。まん中が 0,0）
function lyingKid(t) {
  let s = `<rect x="-340" y="86" width="680" height="46" rx="14" fill="#f4ead8" stroke="#c9b48a" stroke-width="4"/><ellipse cx="-236" cy="86" rx="100" ry="24" fill="#fff" stroke="#cfc8b8" stroke-width="4"/>`;
  s += `<g transform="translate(-342 112) rotate(-90) scale(1.05)">${headSide(t, { id: 'lyk', cut: 0, eye: 'open', mouth: 'flat' })}</g>`;
  s += `<path d="M-150 -18 Q-40 -44 310 -20 Q332 -16 332 20 L332 88 L-150 88 Z" fill="#9cc3dc" stroke="#6a98bd" stroke-width="4" stroke-linejoin="round"/><path d="M-150 -18 L-150 88" stroke="#6a98bd" stroke-width="4"/><path d="M-100 0 Q60 -16 280 6" fill="none" stroke="#6a98bd" stroke-width="3" opacity="0.6"/>`;
  return s;
}
// ゆび（先が 0,0。上に のびる）
const fingerTip = () => `<rect x="-26" y="-230" width="52" height="236" rx="26" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="5"/><path d="M -15 -8 Q 0 4 15 -8 L 15 -34 Q 0 -44 -15 -34 Z" fill="#fbe9df" stroke="${NB.skinLn}" stroke-width="3" stroke-linejoin="round"/>`;

// ---------- はなの なかの かわ（ねんまく）の ズーム。左上が 0,0、はば w ----------
//   air: くうきの たかさ、th: かわの あつさ、base: かべの しん。dry: かわき（0〜1）、crust: かさぶた（0〜1）、cut: けっかんの きれ（0〜1）
//   bleed: ちが 出る（0〜1）、clot: ちの かたまり（0〜1）、off: かたまりが とれる（0〜1）
function mucosa(t, { id = 'mz', w = 900, air = 200, th = 90, base = 70, dry = 0, crust = 0, cut = 0, bleed = 0, clot = 0, off = 0, flow = 1, rx = 24 } = {}) {
  const H = air + th + base, vy = air + th * 0.6, m = w / 2, gp = 20 * cut, vw = Math.max(16, Math.min(30, th * 0.3));
  let s = `<rect width="${w}" height="${air + 4}" fill="${NB.air}"/><rect y="${air + th}" width="${w}" height="${base}" fill="${NB.bone}"/><rect y="${air}" width="${w}" height="${th}" fill="${mix(NB.muc, NB.mucDry, dry)}"/>`;
  s += `<line x1="0" y1="${air + th}" x2="${w}" y2="${air + th}" stroke="${NB.boneDk}" stroke-width="3"/>`;
  // けっかん
  const tube = (x1, x2) => x2 - x1 < 4 ? '' : `<line x1="${x1}" y1="${vy}" x2="${x2}" y2="${vy}" stroke="${NB.bloodDk}" stroke-width="${vw}" stroke-linecap="round"/><line x1="${x1}" y1="${vy}" x2="${x2}" y2="${vy}" stroke="${NB.lumen}" stroke-width="${vw - 8}" stroke-linecap="round"/>`;
  if (cut <= 0.01) s += tube(-30, w + 30); else s += tube(-30, m - gp) + tube(m + gp, w + 30);
  for (let i = 0; i < Math.round(w / 90); i++) {
    const u = (t * 0.07 * flow + i / Math.round(w / 90)) % 1, x = u * (w + 40) - 20; let o = 1;
    if (cut > 0.01) { if (x > m - gp - 12 && x < m + gp + 12) continue; if (x >= m + gp + 12) o = 1 - 0.8 * cut; }
    s += rbc(x, vy, vw * 0.3, Math.sin(i * 2.3) * 20, o);
  }
  // ちが 出る
  if (bleed > 0.01) {
    const top = lerp(vy, air - 4, clamp(bleed * 2.2));
    s += `<path d="M ${m} ${vy} L ${m} ${top}" stroke="${NB.blood}" stroke-width="${vw * 0.6}" stroke-linecap="round"/>`;
    if (bleed > 0.45) { const k = eo((bleed - 0.45) / 0.55); s += `<ellipse cx="${m}" cy="${air - 10 * k}" rx="${64 * k}" ry="${20 * k}" fill="${NB.blood}"/><ellipse cx="${m - 18 * k}" cy="${air - 16 * k}" rx="${14 * k}" ry="${5 * k}" fill="#fff" opacity="0.35"/>`; }
  }
  // おもての 線と かさかさ
  s += `<line x1="0" y1="${air}" x2="${w}" y2="${air}" stroke="${mix(NB.mucD, '#b08a70', dry)}" stroke-width="5"/>`;
  if (dry > 0.05) for (let i = 0; i < Math.floor(w / 64); i++) {
    const x = 26 + i * 64 + rnd(i, 61) * 26, o = clamp(dry * 1.5 - rnd(i, 62) * 0.5); if (o <= 0 || Math.abs(x - m) < 70 * Math.max(crust, bleed > 0 ? 1 : 0)) continue;
    s += `<path d="M ${x} ${air - 2} l 6 10 l -7 9" fill="none" stroke="#a8846a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity="${o.toFixed(2)}"/><path d="M ${x + 20} ${air - 3} q 9 -9 20 -2" fill="none" stroke="#c9a68c" stroke-width="3.5" stroke-linecap="round" opacity="${(o * 0.9).toFixed(2)}"/>`;
  }
  if (crust > 0.01) s += `<path d="M ${m - 62 * crust} ${air + 3} Q ${m - 30 * crust} ${air - 24 * crust} ${m} ${air - 20 * crust} Q ${m + 34 * crust} ${air - 26 * crust} ${m + 62 * crust} ${air + 3} Z" fill="${NB.crust}" stroke="${NB.crustDk}" stroke-width="3" stroke-linejoin="round"/>`;
  // ちの かたまり（ふた）
  if (clot > 0.01) {
    const c = `<path d="M ${-vw * 0.9} ${vy - air + 8} Q ${-vw} ${6} ${-34} ${0} Q 0 ${-30} 34 0 Q ${vw} 6 ${vw * 0.9} ${vy - air + 8} Z" fill="${NB.bloodDk}" stroke="#7a2019" stroke-width="3" stroke-linejoin="round"/><ellipse cx="-8" cy="-8" rx="10" ry="4" fill="#fff" opacity="0.25"/>`;
    s += g(c, { x: m + 150 * eo(off), y: air - 190 * Math.sin(Math.PI * Math.min(1, off) * 0.62) + (off > 0.62 ? 0 : 0), s: Math.max(0.001, eo(clamp(clot))), r: 150 * off, o: 1 });
  }
  return `<clipPath id="${id}"><rect width="${w}" height="${H}" rx="${rx}"/></clipPath><g clip-path="url(#${id})">${s}</g><rect width="${w}" height="${H}" rx="${rx}" fill="none" stroke="${NB.mucD}" stroke-width="6"/>`;
}
// とけい（まん中が 0,0）。min ぶんだけ はりが すすむ
function clockFace(r, min, col = NB.blood) {
  const a = min / 60 * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * (r - 14), y = Math.sin(a) * (r - 14);
  let s = `<circle r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="8"/>`;
  if (min > 0.01) s += `<path d="M 0 0 L 0 ${-(r - 14)} A ${r - 14} ${r - 14} 0 ${min > 30 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z" fill="${col}" opacity="0.45"/>`;
  for (let i = 0; i < 12; i++) { const b = i / 12 * Math.PI * 2; s += `<line x1="${Math.cos(b) * (r - 20)}" y1="${Math.sin(b) * (r - 20)}" x2="${Math.cos(b) * (r - 8)}" y2="${Math.sin(b) * (r - 8)}" stroke="${C.ink}" stroke-width="${i % 3 ? 3 : 6}" stroke-linecap="round"/>`; }
  s += `<line x1="0" y1="0" x2="0" y2="${-(r - 14)}" stroke="${C.muted}" stroke-width="5" stroke-linecap="round" opacity="0.5"/><line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><circle r="9" fill="${C.ink}"/>`;
  return s;
}

// 予想の 3つ（正解は 2番）
const OPTS = [['①', 'はなの、いちばん おく'], ['②', 'はなの あなの、すぐ ちかく'], ['③', 'あたまの なか']];

// へや（ゆかは y=800 から。こどもは y=850 に 立つ）
function playRoom(t) {
  let s = `<rect width="1920" height="1080" fill="${NB.wall}"/><rect x="0" y="800" width="1920" height="280" fill="${NB.floor}"/><rect x="0" y="800" width="1920" height="10" fill="${NB.floorDk}"/>`;
  s += `<rect x="1020" y="150" width="270" height="210" rx="12" fill="#bfe3f7" stroke="#c9a877" stroke-width="14"/>` + cloud(1110, 262, 0.42) + `<line x1="1155" y1="150" x2="1155" y2="360" stroke="#c9a877" stroke-width="8"/>`;
  // つみき
  s += `<rect x="1500" y="742" width="72" height="72" rx="9" fill="${C.blueUi}"/><rect x="1578" y="742" width="72" height="72" rx="9" fill="${C.yellow}"/><rect x="1538" y="668" width="72" height="72" rx="9" fill="${C.redUi}"/><path d="M 1664 812 L 1704 748 L 1744 812 Z" fill="${C.accent}"/>`;
  return s;
}

// 1. つかみ：あそんで いたら、はなから ちが たらり。はなぢは こどもに よく ある こと。でも どうして？
SCENES.push({
  id: 'hook',
  draw(t) {
    const Td = cueE(0) - 1.1, shock = t > Td + 0.5, c2 = cue(2), c3 = cue(3);
    let out = NBDEFS + playRoom(t) + topBadge();
    // おとうとの かおを 大きく
    const ZX = 560, ZY = 470, ZR = 320, BX = 1330, HY = 850 - 141;
    const bleed = prog(t, Td, 1.5);
    const lo = prog(t, cue(0) + 0.5, 0.3);
    out += g(`<line x1="${ZX + 250}" y1="${ZY - 200}" x2="${BX - 8}" y2="${HY - 62}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><line x1="${ZX + 250}" y1="${ZY + 200}" x2="${BX - 8}" y2="${HY + 62}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><circle cx="${BX}" cy="${HY}" r="62" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`, { o: lo * 0.75 });
    out += kidShow('B', t, BX, 850, { s: 0.5, start: 0.2, n: 0, enter: 'pop', act: 'look', side: 'right', pose: shock ? 'shrug' : 'stand', eyes: shock ? 'wide' : 'open', mouth: shock ? 'o' : 'smile', look: shock ? [0, 6] : [5, 3] });
    if (bleed > 0.3) { const bob = Math.sin((t + 1) * 2.6 + 1) * 1.5; out += `<path d="M ${BX - 1.5} ${HY + 12 + bob} q -2 4 -5 7" fill="none" stroke="${NB.blood}" stroke-width="3" stroke-linecap="round"/>`; }
    out += `<clipPath id="zc"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath>`;
    const z = `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#fffaf0"/>` + g(kidFace(t, { S: 3.25, bleed, eyes: shock ? 'wide' : 'open', mouth: shock ? 'o' : 'smile', look: shock ? [0, 7] : [0, 0] }), { x: ZX, y: ZY + 14 });
    out += pop(`<g transform="translate(${-ZX} ${-ZY})"><g clip-path="url(#zc)">${z}</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><path d="M ${ZX - 250} ${ZY - 150} A 290 290 0 0 1 ${ZX - 130} ${ZY - 260}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.8"/></g>`, t, cue(0) + 0.4, ZX, ZY, { d: 0.5 });
    out += burst(1050, 650, 'たらり', t, Td + 0.2, { col: NB.bloodDk, size: 64, end: c2 + 0.2, fill: '#ffe9e4' });
    // はなぢは こどもに よく ある こと
    const ok = prog(t, c2 + 0.9, 0.3);
    if (ok > 0) { const str = 'こどもに よく ある こと', w = tw(str, 48, 900) + 52; out += g(g(okIcon(), { x: -w / 2 - 6, s: 1.2 }) + lab(32, 0, str, 1, { col: C.accent, size: 48 }), { x: 1500, y: 470, o: ok, s: lerp(0.9, 1, eo(ok)) }); }
    out += kidShow('S', t, 1790, 850, { s: 0.5, start: c3 - 0.6, n: 1, bubble: false, pose: 'think', mouth: 'flat', look: [-8, 2] });
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, c3 + 1.8, 1600, 300);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">こどもは、どうして</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">よく <tspan fill="${NB.blood}">はなぢ</tspan>が でるの？</text>`, { x: 960, y: 520, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = `<clipPath id="tic"><circle r="150"/></clipPath><circle r="150" fill="#fff"/><g clip-path="url(#tic)">${g(kidFace(t, { S: 1.55, bleed: 1, eyes: 'wide', mouth: 'o', look: [0, 6] }), { y: 8 })}</g><circle r="150" fill="none" stroke="${C.blueUi}" stroke-width="10"/>` + g(text(0, 0, '？', { size: 120, w: 900, fill: C.ochre }), { x: 220, y: -70 });
      out += pop(ic, t, t0 + 1.8, 930, 800);
    }
    return out;
  },
});

// 2. 予想（正解は 2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const q = 'はなぢは、はなの どこから でる ことが おおい？';
    out += pop(text(0, 0, q, { size: fit(q, 1300, 60, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(headSide(t, { id: 'hdg', cut: 0, eye: 'wide' }), { x: -150, y: -150, s: 1.5 }) + text(190, -40, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 420);
    out += kidShow('S', t, 1760, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 700, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// はなを まえから（すこし したから）。はなの あたまが 0,0。wall: まんなかの かべを めだたせる（0〜1）
function noseFront(wall = 0, t = 0) {
  let s = `<path d="M -40 -230 Q -46 -90 -78 -30 Q -150 -10 -150 50 Q -150 104 -96 108 Q -60 110 -40 96 Q 0 116 40 96 Q 60 110 96 108 Q 150 104 150 50 Q 150 -10 78 -30 Q 46 -90 40 -230 Z" fill="${NB.skin}" stroke="${NB.skinLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M -78 -30 Q -50 -4 -56 34 M 78 -30 Q 50 -4 56 34" fill="none" stroke="${NB.skinLn}" stroke-width="5" stroke-linecap="round"/><ellipse cx="-20" cy="-10" rx="14" ry="30" fill="#fff" opacity="0.35" transform="rotate(14 -20 -10)"/>`;
  s += `<ellipse cx="-52" cy="72" rx="33" ry="19" fill="#6b4234" transform="rotate(-12 -52 72)"/><ellipse cx="52" cy="72" rx="33" ry="19" fill="#6b4234" transform="rotate(12 52 72)"/>`;
  if (wall > 0.01) s += g(`<line x1="0" y1="-214" x2="0" y2="44" stroke="${NB.mucD}" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round"/><rect x="-14" y="46" width="28" height="56" rx="12" fill="${NB.muc}" stroke="${NB.mucD}" stroke-width="5"/>`, { o: wall });
  return s;
}

// 3. どこから：はなの なかは まんなかの かべで みぎと ひだりに。かべの、あなに ちかい ところに ほそい けっかんの あみ
SCENES.push({
  id: 'where',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    // まえから 見た はな
    let n = card(540, 640) + text(0, -268, 'はなを まえから', { size: 42, w: 900 }) + g(noseFront(prog(t, c0 + 1.2, 0.5), t), { y: 60, s: 0.98 });
    [-1, 1].forEach((sd, i) => { const o = win(t, c0 + 3.0 + i * 0.7, c1 - 0.2, 0.3); if (o > 0) n += g(`<ellipse cx="${sd * 51}" cy="131" rx="46" ry="30" fill="none" stroke="${C.blueUi}" stroke-width="6"/>` + text(sd * 206, 196, 'あな', { size: 38, w: 900, fill: C.blueUi }) + `<line x1="${sd * 172}" y1="180" x2="${sd * 98}" y2="144" stroke="${C.blueUi}" stroke-width="5" stroke-linecap="round"/>`, { o }); });
    n += tag(0, 134, 0, 268, 'まんなかの かべ', prog(t, c0 + 1.6, 0.3), { col: NB.mucTx, size: 40 });
    out += pop(n, t, 0.3, lerp(960, 340, eio(prog(t, c1 - 1.1, 0.7))), 480);
    // よこから 切って 見た あたま
    const X0 = 600, Y0 = 150, S = 3.3, P = (x, y) => [X0 + x * S, Y0 + y * S];
    const mesh = prog(t, c1 + 3.4, 0.8), glow = prog(t, c1 + 3.4, 0.6) * (0.6 + 0.4 * Math.sin(t * 4));
    out += pop(`<g transform="translate(${-X0 - 100 * S} ${-Y0 - 110 * S})">` + headAt(X0, Y0, S, 0, headSide(t, { id: 'hdw', cut: 1, mesh, glow, wall: win(t, c1 + 0.2, c1 + 3.2, 0.4) })) + `</g>`, t, c1 - 0.5, X0 + 100 * S, Y0 + 110 * S, { d: 0.5 });
    out += pop(lab(0, 0, 'よこから', 1, { col: C.muted, size: 36 }), t, c1 - 0.2, 790, 190);
    const [wx, wy] = P(124, 98), [mx, my] = P(148.5, 109.5), [nx, ny] = P(163, 121);
    out += tag(wx, wy, 1060, 190, 'まんなかの かべ', win(t, c1 + 0.3, 1e9, 0.3), { col: NB.mucTx, size: 40 });
    const ro = win(t, c1 + 1.4, c1 + 3.6, 0.3);
    if (ro > 0) out += g(`<circle cx="${nx}" cy="${ny - 6}" r="${42 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.blueUi}" stroke-width="7"/>`, { o: ro }) + tag(nx + 30, ny + 22, 1330, 720, 'はなの あな', ro, { col: C.blueUi, size: 40 });
    // あみを 大きく
    const ZX = 1580, ZY = 340, ZR = 168, zo = prog(t, c1 + 4.4, 0.4);
    if (zo > 0) {
      out += g(`<line x1="${mx}" y1="${my - 20}" x2="${ZX - 140}" y2="${ZY - 96}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><line x1="${mx}" y1="${my + 20}" x2="${ZX - 110}" y2="${ZY + 128}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="26" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`, { o: zo * 0.8 });
      out += pop(`<circle r="${ZR}" fill="${NB.muc}"/>` + meshNet(0, 0, 8.4, NB.bloodDk, 1.1) + g(meshNet(0, 0, 8.4, NB.blood, 0.8), { r: 62, s: 0.82 }) + [0, 1, 2, 3, 4, 5].map(i => { const u = (t * 0.25 + i / 6) % 1; return rbc(-100 + u * 200, (i % 2 ? 1 : -1) * (33 - 50 * Math.sin(u * Math.PI) * 0.0) + Math.sin(u * Math.PI * 2) * (i % 2 ? 12 : -12), 9, i * 40, Math.sin(u * Math.PI)); }).join('') + `<circle r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>`, t, c1 + 4.4, ZX, ZY);
      out += pop(lab(0, 0, 'ほそい けっかんの あみ', 1, { col: NB.bloodDk, size: 42 }), t, c1 + 5.2, ZX, ZY + 226);
    }
    // はなぢの おおくは ここから
    const ho = prog(t, c2 + 0.5, 0.3);
    if (ho > 0) {
      out += g(`<circle cx="${mx}" cy="${my}" r="${34 + 26 * ((t * 0.9) % 1)}" fill="none" stroke="${NB.blood}" stroke-width="7" opacity="${1 - (t * 0.9) % 1}"/>`, { o: ho });
      out += pop(badge('はなぢの おおくは ここから', { fill: NB.bloodDk, size: 44, pad: 38 }), t, c2 + 0.6, 1540, 680);
      out += pop(text(0, 0, '「キーゼルバッハぶい」と いう', { size: 32, w: 700, fill: C.muted }), t, c2 + 1.6, 1540, 760);
    }
    return out;
  },
});

// 4. けっかんが いっぱいの わけ：すった くうきを あたためて、しめらせる
SCENES.push({
  id: 'aircon',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const X0 = 130, Y0 = 112, S = 3.7, P = (x, y) => [X0 + x * S, Y0 + y * S];
    out += headAt(X0, Y0, S, 0, headSide(t, { id: 'hda', cut: 1, vessels: eo(prog(t, c0 + 0.4, 2.4)), mesh: 1 }), prog(t, 0.2, 0.4));
    const [vx, vy] = P(127, 96);
    out += tag(vx, vy, 1130, 200, 'けっかんが いっぱい', prog(t, c0 + 1.6, 0.3), { col: NB.bloodDk, size: 44 });
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, c0 + 3.4, 1560, 220, { end: c1 + 0.2 });
    // くうきの つぶ（あお → だいだい）
    const ao = prog(t, c1 + 0.3, 0.5);
    if (ao > 0) {
      const L = polyLen(HD_AIR), n = 26;
      for (let i = 0; i < n; i++) {
        const u = (t * 0.13 + i / n) % 1, [lx, ly] = polyAt(HD_AIR, u * L), k = clamp((u - 0.6) / 0.18);
        const [x, y] = P(lx + Math.sin(i * 7.1 + t * 2) * 1.6, ly + Math.cos(i * 5.3 + t * 2.4) * 1.6), fo = Math.min(1, u * 14, (1 - u) * 14);
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(9 + 2.5 * k).toFixed(1)}" fill="${mix(NB.cold, NB.warm, k)}" stroke="${mix(NB.coldDk, NB.warmDk, k)}" stroke-width="2.5" opacity="${(ao * fo).toFixed(2)}"/>`;
      }
      out += pop(badge('あたためる', { fill: NB.warmDk, size: 48, pad: 40 }), t, c1 + 2.6, 1190, 340);
      out += pop(badge('しめらせる', { fill: C.blueUi, size: 48, pad: 40 }), t, c1 + 4.1, 1560, 340);
    }
    // つめたくて かわいた くうき → あたたかく しめった くうき
    out += pop(lab(0, 0, 'つめたくて かわいた くうき', 1, { col: NB.coldDk, size: 42 }), t, c2 + 0.4, 1150, 676);
    const [tx, ty] = P(100, 172);
    out += tag(tx + 14, ty, 960, 792, 'あたたかく しめった くうき', prog(t, c2 + 4.0, 0.3), { col: NB.warmDk, size: 42 });
    out += kidShow('S', t, 1720, 840, { s: 0.5, start: c3 - 0.9, n: 0 });
    return out;
  },
});

// 5. かさかさ → ぷちっ：いりぐちは くうきが さきに あたって かわく。いじったり、なんども かんだり すると けっかんが きれる。こどもの かわは うすい
SCENES.push({
  id: 'dry',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      // どこを 見て いるか（はなの いりぐち）
      const hx = 70, hy = 170, hs = 1.55, zx = hx + 152 * hs, zy = hy + 110 * hs;
      a += headAt(hx, hy, hs, 0, headSide(t, { id: 'hdd', cut: 1, mesh: 1 }), prog(t, 0.2, 0.4));
      a += g(`<circle cx="${zx}" cy="${zy}" r="30" fill="none" stroke="${C.blueUi}" stroke-width="6"/><line x1="${zx + 20}" y1="${zy - 24}" x2="470" y2="206" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><line x1="${zx + 20}" y1="${zy + 24}" x2="470" y2="700" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/>`, { o: prog(t, 0.6, 0.4) * 0.8 });
      a += g(text(0, 0, 'はなの いりぐち', { size: 36, w: 900, fill: C.blueUi }), { x: 230, y: 540, o: prog(t, 0.6, 0.4) });
      // かわの ズーム
      const MX = 470, MY = 180, MW = 940, AIR = 300, TH = 130, BS = 110;
      const Tr = c2 + 0.3, Tb = c2 + 3.0, Tp = cueE(2) - 1.9;
      const dry = eo(prog(t, c0 + 2.6, 3.4)), crust = eo(prog(t, c0 + 4.6, 1.4)) * (1 - prog(t, Tr + 0.6, 1.6));
      const cut = prog(t, Tp, 0.25), bleed = prog(t, Tp + 0.1, 1.5);
      a += pop(`<g transform="translate(${-MW / 2} ${-(AIR + TH + BS) / 2})">` + mucosa(t, { id: 'mzd', w: MW, air: AIR, th: TH, base: BS, dry, crust, cut, bleed }) + `</g>`, t, 0.5, MX + MW / 2, MY + (AIR + TH + BS) / 2, { d: 0.5 });
      const so = prog(t, 1.0, 0.4);
      a += g(text(0, 0, 'くうき', { size: 40, w: 900, fill: NB.coldDk, anchor: 'start' }), { x: MX + 30, y: MY + 46, o: so });
      a += g(text(0, 0, 'はなの なかの かわ', { size: 34, w: 900, fill: NB.mucTx, anchor: 'start' }), { x: MX + 30, y: MY + AIR + 34, o: so });
      a += tag(MX + 250, MY + AIR + TH * 0.6, MX + 250, MY + AIR + TH + 54, 'ほそい けっかん', so * (1 - prog(t, c2 - 0.3, 0.3)), { col: NB.bloodDk, size: 38 });
      // くうきが あたる
      const wo = win(t, c0 + 0.5, c2 - 0.2, 0.4);
      if (wo > 0) for (let i = 0; i < 5; i++) {
        const u = (t * 0.45 + i / 5) % 1, x = MX + MW - 60 - u * (MW - 260), y = MY + 110 + (i % 3) * 52 + Math.sin(u * 6 + i) * 6;
        a += g(arrow2(120, 0, 0, 0, NB.cold, 12), { x, y, o: wo * Math.min(1, u * 6, (1 - u) * 6) });
      }
      a += pop(lab(0, 0, 'くうきが いちばん さきに あたる', 1, { col: NB.coldDk, size: 40 }), t, c0 + 1.6, MX + MW / 2 + 40, MY - 46, { end: c2 - 0.2 });
      a += pop(lab(0, 0, 'かさかさ', 1, { col: NB.crustDk, size: 46 }), t, c0 + 5.0, MX + MW - 190, MY + AIR - 60, { end: Tp + 0.2 });
      // ゆびで いじる
      const fo = win(t, Tr, Tb + 0.2, 0.35);
      if (fo > 0) {
        const fx = MX + MW / 2 + Math.sin((t - Tr) * 5.2) * 78 * prog(t, Tr + 0.5, 0.3), fy = MY + AIR - 6 + (1 - eo(prog(t, Tr, 0.5))) * -150;
        a += `<clipPath id="fgc"><rect x="${MX}" y="${MY}" width="${MW}" height="${AIR + 20}"/></clipPath><g clip-path="url(#fgc)" opacity="${fo}">${g(fingerTip(), { x: fx, y: fy })}</g>`;
        a += pop(lab(0, 0, 'ゆびで いじる', 1, { col: C.ink, size: 40 }), t, Tr + 0.4, MX + 230, MY + 170, { end: Tb + 0.2 });
      }
      // なんども はなを かむ
      const bo = win(t, Tb, Tp + 0.1, 0.35);
      if (bo > 0) {
        const sh = Math.sin(t * 16) * 3;
        a += g(`<clipPath id="blc"><circle r="104"/></clipPath><circle r="104" fill="#fff"/><g clip-path="url(#blc)">${g(kidFace(t, { S: 1.1, eyes: 'closed', mouth: 'flat', tissue: 'blow' }), { x: sh, y: 4 })}</g><circle r="104" fill="none" stroke="${C.blueUi}" stroke-width="9"/>` +
          text(178, -50, 'チーン', { size: 42, w: 900, fill: C.blueUi }) + lab(0, 140, 'なんども はなを かむ', 1, { col: C.ink, size: 38 }), { x: MX + MW / 2 - 60, y: MY + 116, o: bo, s: lerp(0.9, 1, eo(prog(t, Tb, 0.4))) });
      }
      a += impact(MX + MW / 2, MY + AIR + TH * 0.6, prog(t, Tp, 0.45), NB.blood, 70);
      a += burst(MX + MW / 2 + 250, MY + 130, 'ぷちっ', t, Tp, { col: NB.bloodDk, size: 76, fill: '#ffe9e4' });
      a += tag(MX + MW / 2 - 44, MY + AIR - 14, MX + 250, MY + 150, 'ちが でる', prog(t, Tp + 1.5, 0.3), { col: NB.bloodDk, size: 44 });
      out += g(a, { o: aO });
      // カメレオン（ひだりを むいて、ズームを のぞく）
      const KX = 1670, kEnd = c3 - 0.5;
      out += `<g transform="translate(${KX * 2} 0) scale(-1 1)">` + kidShow('K', t, KX, 840, { s: 0.76, start: c1 - 1.2, n: 0, end: kEnd, bubble: false }) + `</g>`;
      if (t < kEnd) out += talkBubble('K', 1640, 548, 1590, 652, 46);
    }
    // おとなと こどもの かわを くらべる
    const bO = prog(t, c3 - 0.2, 0.4);
    if (bO > 0) {
      const W = 640, AIR = 130, BASE = 60, col = [[330, 'おとな', 190, C.blueUi], [1090, 'こども', 78, NB.bloodDk]];
      let b = '';
      col.forEach(([x, nm, th, cc], i) => {
        const st = c3 + 0.2 + i * 1.6, yb = 700, y0 = yb - (AIR + th + BASE);
        let p = g(mucosa(t, { id: 'mzc' + i, w: W, air: AIR, th, base: BASE, cut: i ? prog(t, c3 + 3.8, 0.25) : 0, bleed: i ? prog(t, c3 + 3.9, 1.2) : 0 }), { x: -W / 2, y: y0 - 470 });
        p += badge(nm, { fill: cc, size: 50, pad: 44 }).replace('<rect', `<rect transform="translate(0 ${-270})"`).replace('<text', `<text transform="translate(0 ${-270})"`);
        // あつさの しるし
        const bx = W / 2 + 34, ya = y0 - 470 + AIR, yc = ya + th;
        p += g(`<path d="M ${bx} ${ya} V ${yc} M ${bx - 14} ${ya} H ${bx + 14} M ${bx - 14} ${yc} H ${bx + 14}" fill="none" stroke="${cc}" stroke-width="6" stroke-linecap="round"/>`, { o: prog(t, st + 0.8, 0.3) });
        p += g(text(0, 0, i ? 'うすい' : 'あつい', { size: 50, w: 900, fill: cc }), { x: 0, y: 292, o: prog(t, st + 0.8, 0.3) });
        b += pop(p, t, st, x + W / 2, 470);
      });
      b += tag(1090 + W / 2 + 40, 700 - 60 - 78 - 20, 1090 + W / 2, 360, 'ちが でやすい', prog(t, c3 + 4.7, 0.3), { col: NB.bloodDk, size: 44 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 3〜10さいに おおい・10さいまでに はんぶんより おおく・だんぼうで くうきが かわく ふゆ
SCENES.push({
  id: 'age',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    // とし
    let a = card(840, 640) + text(0, -264, 'はなぢが おおい とし', { size: 44, w: 900 });
    const X = v => -340 + v / 15 * 680, RY = -116;
    a += `<line x1="${X(0)}" y1="${RY}" x2="${X(15)}" y2="${RY}" stroke="${C.line}" stroke-width="30" stroke-linecap="round"/>`;
    const bk = eo(prog(t, c0 + 1.0, 1.4));
    if (bk > 0) a += `<line x1="${X(3)}" y1="${RY}" x2="${lerp(X(3), X(10), bk)}" y2="${RY}" stroke="${NB.blood}" stroke-width="30" stroke-linecap="round"/>`;
    [0, 3, 10, 15].forEach(v => { const hot = v === 3 || v === 10; a += `<line x1="${X(v)}" y1="${RY + 24}" x2="${X(v)}" y2="${RY + 40}" stroke="${C.muted}" stroke-width="4" stroke-linecap="round"/>` + text(X(v), RY + 72, v + 'さい', { size: hot ? 40 : 30, w: hot ? 900 : 700, fill: hot ? NB.bloodDk : C.muted }); });
    a += pop(lab(0, 0, '3さい〜10さい くらい', 1, { col: NB.bloodDk, size: 40 }), t, c0 + 2.0, X(6.5), RY - 70);
    // 10さいまでに はんぶんより おおく
    const hO = prog(t, c1 + 0.2, 0.4);
    if (hO > 0) {
      let h = text(0, 44, '10さいまでに、いちどは はなぢを だす こ', { size: 34, w: 900 });
      const n = 10, k = prog(t, c1 + 1.6, 2.2) * 5.6;
      for (let i = 0; i < n; i++) {
        const x = -306 + i * 68, on = clamp(k - i), full = i < 5 ? on : i === 5 ? on * 0.6 : 0;
        h += `<g transform="translate(${x} 146)"><circle r="27" fill="${mix('#e9e2d2', NB.blood, i < 5 ? on : 0)}"/><rect x="-22" y="32" width="44" height="46" rx="18" fill="${mix('#e9e2d2', NB.blood, i < 5 ? on : 0)}"/>` +
          (i === 5 && on > 0 ? `<clipPath id="hf${i}"><rect x="-30" y="-30" width="${60 * 0.55 * on}" height="120"/></clipPath><g clip-path="url(#hf${i})"><circle r="27" fill="${NB.blood}"/><rect x="-22" y="32" width="44" height="46" rx="18" fill="${NB.blood}"/></g>` : '') + `</g>`;
      }
      h += g(`<line x1="${-306 + 4.5 * 68}" y1="106" x2="${-306 + 4.5 * 68}" y2="238" stroke="${C.ink}" stroke-width="4" stroke-dasharray="7 9" stroke-linecap="round"/>` + text(-306 + 4.5 * 68, 90, 'はんぶん', { size: 28, w: 900, fill: C.muted }), { o: prog(t, c1 + 2.2, 0.3) });
      h += pop(lab(0, 0, 'はんぶんより おおい', 1, { col: NB.bloodDk, size: 40 }), t, c1 + 3.8, 0, 278);
      a += g(h, { o: hO });
    }
    out += pop(a, t, 0.3, lerp(960, 500, eio(prog(t, c2 - 1.2, 0.8))), 470);
    // ふゆ：だんぼうで くうきが かわく
    const wO = prog(t, c2 - 0.3, 0.4);
    if (wO > 0) {
      let w = card(840, 640) + text(0, -264, 'ふゆの へや', { size: 44, w: 900 });
      w += `<clipPath id="wwc"><rect x="-350" y="-200" width="270" height="230" rx="10"/></clipPath><rect x="-350" y="-200" width="270" height="230" rx="10" fill="#b9d6e6"/><g clip-path="url(#wwc)">`;
      for (let i = 0; i < 22; i++) { const u = (t * (0.12 + rnd(i, 71) * 0.08) + rnd(i, 72)) % 1; w += `<circle cx="${-350 + rnd(i, 73) * 270 + Math.sin(t * 1.5 + i) * 8}" cy="${-210 + u * 250}" r="${5 + rnd(i, 74) * 4}" fill="#fff"/>`; }
      w += `<path d="M -350 30 Q -280 -4 -215 14 Q -150 -8 -80 30 Z" fill="#fff"/></g><rect x="-350" y="-200" width="270" height="230" rx="10" fill="none" stroke="#c9a877" stroke-width="12"/><line x1="-215" y1="-200" x2="-215" y2="30" stroke="#c9a877" stroke-width="7"/>`;
      w += text(-215, 70, 'そとは ゆき', { size: 32, w: 900, fill: C.muted });
      // だんぼう
      w += `<rect x="-330" y="120" width="230" height="130" rx="18" fill="${NB.warm}" stroke="${NB.warmDk}" stroke-width="6"/>` + [0, 1, 2].map(i => `<line x1="-300" y1="${156 + i * 30}" x2="-130" y2="${156 + i * 30}" stroke="${NB.warmDk}" stroke-width="6" stroke-linecap="round"/>`).join('');
      for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; w += g(`<path d="M 0 0 q 24 -14 48 0 t 48 0" fill="none" stroke="${NB.warm}" stroke-width="9" stroke-linecap="round"/>`, { x: -70 + u * 150, y: 150 + (i % 2) * 44, o: Math.sin(u * Math.PI) * 0.9 }); }
      w += text(-215, 286, 'だんぼう', { size: 32, w: 900, fill: NB.warmDk });
      // かお と かさかさ
      w += `<clipPath id="wfc"><circle cx="210" cy="60" r="170"/></clipPath><circle cx="210" cy="60" r="170" fill="#fff8ee"/><g clip-path="url(#wfc)">${g(kidFace(t, { S: 1.75, eyes: 'open', mouth: 'flat' }), { x: 210, y: 76 })}</g><circle cx="210" cy="60" r="170" fill="none" stroke="${C.line}" stroke-width="8"/>`;
      w += pop(lab(0, 0, 'くうきが かわく', 1, { col: NB.warmDk, size: 42 }), t, c2 + 1.0, 160, -176);
      w += g(`<path d="M 236 96 q 9 -8 18 0 t 18 0 M 240 114 q 9 -8 18 0 t 18 0" fill="none" stroke="${NB.crust}" stroke-width="5" stroke-linecap="round"/>` + lab(210, 268, 'はなの なかも かさかさ', 1, { col: NB.crustDk, size: 36 }), { o: prog(t, c2 + 2.4, 0.3) });
      out += g(g(w, { x: 1420, y: 470, s: lerp(0.94, 1, eo(wO)) }), { o: wO });
    }
    return out;
  },
});

// 7. とめかた：すわって すこし まえ → はなの したの ほうの やわらかい ところを そとから つまむ → 10ぷん くらい・くちで いき → とちゅうで はなさない
SCENES.push({
  id: 'stop',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    out += pop(badge('はなぢが でたら', { fill: NB.bloodDk, size: 54, pad: 46 }), t, c0 + 0.3, 960, 150);
    // はなぢが 出た かお と「？」
    const iO = win(t, c0 + 0.7, c1 - 0.4, 0.3);
    if (iO > 0) out += g(`<clipPath id="sic"><circle r="210"/></clipPath><circle r="210" fill="#fff8ee"/><g clip-path="url(#sic)">${g(kidFace(t, { S: 2.2, bleed: 1, eyes: 'wide', mouth: 'o', look: [0, 6] }), { y: 10 })}</g><circle r="210" fill="none" stroke="${C.blueUi}" stroke-width="12"/>` + g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 310, y: -110, o: prog(t, c0 + 2.0, 0.3) }), { x: 960, y: 520, o: iO, s: lerp(0.9, 1, eo(prog(t, c0 + 0.7, 0.4))) });
    const aO = 1 - prog(t, c4 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      // ① すわって、あたまを すこし まえに
      const lean = eo(prog(t, c1 + 1.6, 1.0)), pin = prog(t, c2 + 2.4, 0.5);
      let k1 = card(520, 560) + g(sitKid(t, { id: 'sk1', lean, pinch: pin }), { x: 10, y: 250, s: 0.98 });
      k1 += g(`<path d="M 96 -196 A 150 150 0 0 1 150 -120" fill="none" stroke="${C.accent}" stroke-width="9" stroke-linecap="round"/>` + arrow2(146, -128, 152, -112, C.accent, 9), { o: win(t, c1 + 1.4, c2 - 0.2, 0.3) });
      a += pop(k1, t, c1 - 0.3, 330, 532);
      a += pop(lab(0, 0, '① すわって、すこし まえに', 1, { col: C.accent, size: 38 }), t, c1 + 0.2, 330, 222);
      // ② はなの したの ほうの やわらかい ところを つまむ
      const X0 = 610, Y0 = 280, S = 2.5, P = (x, y) => [X0 + x * S, Y0 + y * S];
      const hin = prog(t, c2 + 2.4, 0.6), hk = eo(hin), hdx = (1 - hk) * 70, hdy = (1 - hk) * 50, sq = hin >= 1 ? 1 + 0.03 * Math.sin(t * 7) : 1;
      if (t > c2 - 0.4) {
        let h = headAt(X0, Y0, S, 0, g(pinchBack(), { x: hdx, y: hdy, o: hin }), 1);
        h += headAt(X0, Y0, S, 0, headSide(t, { id: 'hds', cut: 0, bone: prog(t, c2 + 0.5, 0.4), soft: prog(t, c2 + 1.3, 0.4), mouth: t > c3 + 2.0 ? 'open' : 'flat' }));
        h += headAt(X0, Y0, S, 0, g(pinchFront(), { x: hdx, y: hdy, o: hin, s: sq }), 1);
        a += g(h, { o: prog(t, c2 - 0.4, 0.4) });
        const [bx, by] = P(156, 90), [sx, sy] = P(167, 111);
        a += g(tag(bx, by, 1130, 360, 'かたい ほね', 1, { col: NB.boneTx, size: 36 }) + g(batsu(22), { x: 1130 + (tw('かたい ほね', 36, 900) + 52) / 2 + 28, y: 360 }), { o: win(t, c2 + 0.6, c3 - 0.2, 0.3) });
        a += g(tag(sx + 4, sy - 2, 1210, 640, 'やわらかい ところ', 1, { col: NB.bloodDk, size: 36 }) + g(maru(22), { x: 1210 + (tw('やわらかい ところ', 36, 900) + 52) / 2 + 28, y: 640 }), { o: win(t, c2 + 1.4, c2 + 2.7, 0.3) });
        a += burst(1400, 500, 'ぎゅっ', t, c2 + 3.0, { col: C.accent, size: 50, end: c3 - 0.2, fill: '#eef5ee' });
        a += pop(lab(0, 0, '② やわらかい ところを そとから つまむ', 1, { col: C.accent, size: 36 }), t, c2 + 0.2, 975, 786);
        // くちで いき
        const mo = prog(t, c3 + 2.2, 0.4);
        if (mo > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1, [px, py] = P(160, 130); a += g(`<path d="M 0 0 q 10 -8 20 0 t 20 0" fill="none" stroke="${C.blueUi}" stroke-width="6" stroke-linecap="round"/>`, { x: px + 6 + u * 70, y: py + 8 + i * 16 - 12, o: mo * Math.sin(u * Math.PI) }); }
      }
      // ③ 10ぷん くらい
      if (t > c3 - 0.2) {
        const mn = 10 * eio(prog(t, c3 + 0.4, 2.0));
        let k3 = card(500, 560) + g(clockFace(118, mn), { y: -96 }) + text(0, 76, '10ぷん くらい', { size: 54, w: 900, fill: NB.bloodDk }) + text(0, 126, '（しりょうに よって 5〜15ふん）', { size: 26, w: 700, fill: C.muted, ls: 0.02 });
        k3 += g(lab(0, 184, 'くちで いきを する', 1, { col: C.blueUi, size: 34 }), { o: prog(t, c3 + 2.4, 0.3) }) + g(lab(0, 246, 'くちに きた ちは はきだす', 1, { col: NB.bloodDk, size: 30 }), { o: prog(t, c3 + 4.6, 0.3) });
        a += pop(k3, t, c3 - 0.1, 1580, 520);
        a += pop(lab(0, 0, '③ そのまま じっと', 1, { col: C.accent, size: 38 }), t, c3 + 0.3, 1580, 226);
      }
      out += g(a, { o: aO });
    }
    // とちゅうで はなさない：できかけた ちの かたまりが とれて、また 出る
    const bO = prog(t, c4 - 0.2, 0.4);
    if (bO > 0) {
      const W = 700, AIR = 170, TH = 90, BASE = 60, T2 = c4 + 3.0;
      let b = '';
      // おさえて いると
      const clot1 = eo(prog(t, c4 + 0.8, 1.6));
      let p1 = g(mucosa(t, { id: 'mzs1', w: W, air: AIR, th: TH, base: BASE, cut: 1, clot: clot1, flow: 0.5 }), { x: -W / 2, y: -150 });
      [-110, 0, 110].forEach((dx, i) => { const u = (t * 1.2 + i * 0.3) % 1; p1 += g(arrow2(0, 0, 0, 46, C.accent, 10), { x: dx, y: -140 + u * 22 + (dx ? 0 : -6), o: 0.9 * (1 - u * 0.5) }); });
      p1 += text(0, -206, 'おさえて いると', { size: 44, w: 900 }) + text(0, 230, 'ちの かたまりで ふた', { size: 42, w: 900, fill: C.accent }) + g(maru(40), { x: 320, y: -206 });
      b += pop(card(800, 600) + p1, t, c4 - 0.1, 500, 500);
      // とちゅうで はなすと
      if (t > T2 - 0.4) {
        const off = prog(t, T2 + 0.9, 0.9), bl = prog(t, T2 + 1.2, 1.4);
        let p2 = g(mucosa(t, { id: 'mzs2', w: W, air: AIR, th: TH, base: BASE, cut: 1, clot: off < 1 ? 1 : 0, off, bleed: bl }), { x: -W / 2, y: -150 });
        const up = eo(prog(t, T2 + 0.3, 0.7));
        [-110, 0, 110].forEach(dx => { p2 += g(arrow2(0, 46, 0, 0, C.muted, 10), { x: dx, y: -150 - up * 20 + (dx ? 6 : 0), o: 0.9 * (1 - prog(t, T2 + 1.6, 0.5)) * prog(t, T2 + 0.2, 0.3) }); });
        p2 += text(0, -206, 'とちゅうで はなすと', { size: 44, w: 900 }) + g(text(0, 230, 'かたまりが とれて、また でる', { size: 42, w: 900, fill: C.red }), { o: prog(t, T2 + 1.4, 0.3) }) + g(batsu(40), { x: 320, y: -206, o: prog(t, T2 + 1.4, 0.3) });
        b += pop(card(800, 600) + p2, t, T2 - 0.3, 1420, 500);
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. うえを むくのは まちがい：ちが のどへ ながれる。ねころぶ・ティッシュを おくまで つめるのも やめる
SCENES.push({
  id: 'back',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const S = 2.0, clip = (id, inner) => `<clipPath id="${id}"><rect x="-400" y="-300" width="800" height="506"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
      // うえを むく
      const tilt = -30 * eo(prog(t, c0 + 0.5, 0.9)), th = prog(t, c1 + 0.3, 2.6);
      let p1 = text(0, -238, 'うえを むく', { size: 50, w: 900 }) + clip('bkc1', headAt(-190, -190, S, tilt, headSide(t, { id: 'hdb1', cut: 1, mesh: 1, throat: th, eye: 'closed' })));
      p1 += g(batsu(48), { x: 300, y: -226, o: prog(t, c0 + 1.5, 0.25), s: lerp(1.5, 1, eo(prog(t, c0 + 1.5, 0.3))) });
      p1 += g(text(0, 248, 'ちが のどへ ながれる', { size: 44, w: 900, fill: C.red }), { o: prog(t, c1 + 1.2, 0.3) });
      const T2 = c1 + 3.0;
      let a = pop(card(820, 620) + p1, t, 0.3, lerp(960, 500, eio(prog(t, T2 - 1.1, 0.7))), 480);
      // すこし まえに
      if (t > T2 - 0.4) {
        const fw = 15 * eo(prog(t, T2 + 0.2, 0.8));
        let p2 = text(0, -238, 'すこし まえに', { size: 50, w: 900 }) + clip('bkc2', headAt(-230, -190, S, fw, headSide(t, { id: 'hdb2', cut: 1, mesh: 1, drip: prog(t, T2 + 0.8, 0.6) })));
        p2 += g(maru(48), { x: 300, y: -226, o: prog(t, T2 + 1.0, 0.25) });
        p2 += g(text(0, 248, 'ちは そとへ でる', { size: 44, w: 900, fill: C.accent }), { o: prog(t, T2 + 1.2, 0.3) });
        a += pop(card(820, 620) + p2, t, T2 - 0.3, 1420, 480);
      }
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      // ねころぶ
      let p1 = text(0, -238, 'ねころぶ', { size: 50, w: 900 }) + g(lyingKid(t), { x: 20, y: 20, s: 0.98 }) + g(batsu(48), { x: 300, y: -226, o: prog(t, c2 + 1.2, 0.25), s: lerp(1.5, 1, eo(prog(t, c2 + 1.2, 0.3))) });
      let b = pop(card(820, 620) + p1, t, c2 - 0.1, 500, 480);
      // ティッシュを おくまで つめる
      const T2 = c2 + 2.0;
      let p2 = text(-40, -238, 'ティッシュを おくまで つめる', { size: 42, w: 900 }) + `<clipPath id="tpc"><circle cx="0" cy="30" r="196"/></clipPath><circle cx="0" cy="30" r="196" fill="#fff8ee"/><g clip-path="url(#tpc)">${g(kidFace(t, { S: 2.9, eyes: 'open', mouth: 'flat', tissue: 'plug' }), { x: 0, y: -10 })}</g><circle cx="0" cy="30" r="196" fill="none" stroke="${C.line}" stroke-width="8"/>`;
      p2 += g(batsu(48), { x: 330, y: -226, o: prog(t, T2 + 1.2, 0.25), s: lerp(1.5, 1, eo(prog(t, T2 + 1.2, 0.3))) });
      b += pop(card(820, 620) + p2, t, T2 - 0.1, 1420, 480);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = NBDEFS + paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ほそい けっかんの あみ', NB.bloodDk], ['いりぐちは かわきやすい', NB.crustDk], ['こどもの かわは うすい', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'かがみの まえで、はなの まんなかを そっと なぞる', C.ink, c1],
        [okIcon(), 'うえは かたい ほね。したは やわらかい', C.ink, c2],
        [okIcon(), 'はなぢの ときに つまむのは、したの やわらかい ところ', C.accent, c2 + 3.4],
        [warnIcon(0.5), 'はなの あなには、ゆびを いれない', C.red, c3],
        [warnIcon(0.5), 'はなぢが でたら、うえを むかない', C.red, c4],
        [okIcon(), 'すわって したを むいて、おとなと いっしょに つまむ', C.accent, c4 + 3.2],
        [warnIcon(0.5), 'なかなか とまらない ときは、おとなが おいしゃさんへ', C.red, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1090, 42, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 290 + i * 80); });
      // 絵
      const PX = 1600, PYc = 500;
      let p = card(520, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 460, 40, 900), w: 900, fill: col });
      // ① ② ③ はなを うえから したへ なぞる → うえは かたい・したは やわらかい → つまむのは した
      const p1 = ph(c1 - 0.2, c3 - 0.1);
      if (p1 > 0) {
        const HS = 2.1, hx = -250, hy = -250, tr = eio(prog(t, c1 + 3.2, 2.6));
        const fx = lerp(154, 173, tr), fy = lerp(82, 108, tr), pin = prog(t, c2 + 3.6, 0.5);
        let q = `<clipPath id="lkc"><rect x="-250" y="-270" width="500" height="460" rx="20"/></clipPath><g clip-path="url(#lkc)">`;
        q += headAt(hx, hy, HS, 0, g(pinchBack(), { o: pin }));
        q += headAt(hx, hy, HS, 0, headSide(t, { id: 'hdl', cut: 0, bone: prog(t, c2 + 0.3, 0.4), soft: prog(t, c2 + 1.6, 0.4), eye: 'open', mouth: 'smile' }));
        q += headAt(hx, hy, HS, 0, g(pinchFront(), { o: pin }));
        // なぞる ゆび
        const fo = win(t, c1 + 2.4, c2 + 0.2, 0.3);
        q += headAt(hx, hy, HS, 0, g(`<path d="M 3 -2 L 34 -12" stroke="${NB.skinLn}" stroke-width="12.6" stroke-linecap="round"/><path d="M 3 -2 L 60 -20" stroke="${NB.skin}" stroke-width="10" stroke-linecap="round"/><path d="M 2 -1.5 L 7 -3" stroke="#fbe9df" stroke-width="5" stroke-linecap="round"/>`, { x: fx + 3, y: fy, o: fo }));
        q += `</g>`;
        q += g(arrow2(hx + 178 * HS, hy + 78 * HS, hx + 196 * HS, hy + 104 * HS, C.accent, 9), { o: win(t, c1 + 2.8, c2 + 0.2, 0.3) });
        q += g(tag(hx + 157 * HS, hy + 90 * HS, 130, -230, 'かたい', 1, { col: NB.boneTx, size: 36 }), { o: win(t, c2 + 0.4, c3 - 0.1, 0.3) });
        q += g(tag(hx + 168 * HS, hy + 112 * HS, 120, 130, 'やわらかい', 1, { col: NB.bloodDk, size: 36 }), { o: win(t, c2 + 1.7, c2 + 3.6, 0.3) });
        q += cap(t < c2 ? 'うえから したへ そっと' : t < c2 + 3.4 ? 'うえは かたい・したは やわらかい' : 'つまむのは、したの やわらかい ところ', t < c2 + 3.4 ? C.ink : C.accent);
        p += g(q, { o: p1 });
      }
      // ④ はなの あなには ゆびを いれない
      const p2 = ph(c3 - 0.1, c4 - 0.1);
      if (p2 > 0) {
        let q = `<clipPath id="lk2"><circle cx="0" cy="-40" r="200"/></clipPath><circle cx="0" cy="-40" r="200" fill="#fff8ee"/><g clip-path="url(#lk2)">${g(kidFace(t, { S: 2.7, eyes: 'open', mouth: 'flat', finger: prog(t, c3 + 0.3, 0.9) * 0.82 }), { x: 0, y: -70 })}</g><circle cx="0" cy="-40" r="200" fill="none" stroke="${C.line}" stroke-width="8"/>`;
        q += g(batsu(46), { x: 190, y: -200, o: prog(t, c3 + 1.3, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 1.3, 0.3))) });
        q += cap('ゆびを いれない', C.red);
        p += g(q, { o: p2 });
      }
      // ⑤ うえを むかない → すわって したを むいて つまむ
      const p3 = ph(c4 - 0.1, c5 - 0.1);
      if (p3 > 0) {
        const good = prog(t, c4 + 3.0, 0.5);
        let q = g(g(sitKid(t, { id: 'sk2', lean: lerp(-2.2, 1, eo(good)), pinch: good >= 1 ? 1 : 0, eye: good < 0.5 ? 'closed' : 'open' }), { x: 10, y: 190, s: 0.84 }), {});
        q += g(batsu(40), { x: 180, y: -200, o: (1 - good) * prog(t, c4 + 0.8, 0.25) }) + g(maru(40), { x: 180, y: -200, o: good });
        q += cap(good < 0.5 ? 'うえを むかない' : 'すわって、したを むいて つまむ', good < 0.5 ? C.red : C.accent);
        p += g(q, { o: p3 });
      }
      // ⑥ おいしゃさんへ
      const p4 = prog(t, c5 - 0.1, 0.3);
      if (p4 > 0) {
        let q = g(`<rect x="-120" y="-60" width="240" height="170" rx="12" fill="#fff" stroke="${C.ink}" stroke-width="7"/><path d="M -148 -54 L 0 -160 L 148 -54 Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M 0 -20 L 0 70 M -45 25 L 45 25" stroke="${C.accent}" stroke-width="28"/>`, { y: -20 });
        q += cap('おとなが おいしゃさんに そうだん', C.red);
        p += g(q, { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして よく はなぢが でるの？」へ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
