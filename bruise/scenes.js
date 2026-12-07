// みのまわり図鑑 動画「つよく ぶつけると、どうして あおあざが できるの？」（あおあざ）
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
const TOPIC = 'あおあざ';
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
// みのまわり図鑑 動画「つよく ぶつけると、どうして あおあざが できるの？」（あおあざ）
// 出どころ：everyday-trivia trivia/bruise-color.md（絵の見本：assets/figures-bruise.js、メモ：ideas/notes/bruise.md）
// 色の約束：ち＝あか、あざ＝あか→あおむらさき→みどり→きいろ、ひふ＝はだいろ、あぶら＝うすきいろ、ほね＝クリーム、マクロファージ＝うすむらさき、ひかり＝だいだい

// ---------- あおあざの道具 ----------
const BZ = {
  skin: '#f6d6bd', skinLn: '#d9a888', epi: '#fbe6d6', derm: '#f3c9ad', dermLn: '#dfa888', dermTx: '#b47a58', fat: '#f8ecc0', fatDk: '#e3cf8a', fatTx: '#a8913f',
  blood: '#d9453a', bloodDk: '#a8322a', lumen: '#f9c3b8',
  red: '#e07a7a', blue: '#6f62a8', blueDk: '#4f4488', green: '#8fae5e', greenDk: '#5f7f34', yellow: '#e5c35a', yellowDk: '#a8862a',
  macro: '#cfc6ea', macroDk: '#8f83bf', bone: '#f8f0d6', boneDk: '#c9b48a',
  wood: '#b0835a', woodDk: '#8a6440', wall: '#fdf3e0', floor: '#ead4b0', floorDk: '#d5b98c',
  light: '#f2a23c', pants: '#35657f', pool: '#f9d5cc',
};
const BZDEFS = `<defs><filter id="bz2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.5"/></filter>
  <filter id="bz4" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>`;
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
// ギザギザの ふちの ことば（「ゴツン！」など。キャラクターの 吹き出しでは ない）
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
// ぶつかった ところの ほし（k: 0〜1 で ひろがって きえる）
const impact = (x, y, k, col = C.yellow, r = 70) => (k <= 0 || k >= 1) ? '' : [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.3, r0 = r * (0.3 + 0.7 * eo(k)), r1 = r0 + r * 0.5 * (1 - k); return `<line x1="${(x + Math.cos(a) * r0).toFixed(1)}" y1="${(y + Math.sin(a) * r0).toFixed(1)}" x2="${(x + Math.cos(a) * r1).toFixed(1)}" y2="${(y + Math.sin(a) * r1).toFixed(1)}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('');

// あざの いろ：k = 0 あか（できたばかり）→ 1 あおむらさき → 2 みどり → 3 きいろ → 4 もとの はだいろ
const BSTEPS = [BZ.red, BZ.blue, BZ.green, BZ.yellow, BZ.skin];
const bzCol = k => { k = clamp(k, 0, 4); const i = Math.min(3, Math.floor(k)); return mix(BSTEPS[i], BSTEPS[i + 1], k - i); };
// あざ（ぼんやりした ふち）。f は ぼかしの フィルター
function bruiseBlob(x, y, rx, ry, col, o = 1, f = 'soft') {
  if (o <= 0.01) return '';
  return `<g opacity="${clamp(o).toFixed(2)}"><g filter="url(#${f})"><ellipse cx="${x}" cy="${y}" rx="${rx * 1.2}" ry="${ry * 1.2}" fill="${col}" opacity="0.4"/>
    <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}" opacity="0.9"/><ellipse cx="${x - rx * 0.36}" cy="${y + ry * 0.24}" rx="${rx * 0.6}" ry="${ry * 0.68}" fill="${col}" opacity="0.9"/><ellipse cx="${x + rx * 0.4}" cy="${y - ry * 0.18}" rx="${rx * 0.56}" ry="${ry * 0.6}" fill="${col}" opacity="0.9"/>
    <ellipse cx="${x + rx * 0.08}" cy="${y}" rx="${rx * 0.5}" ry="${ry * 0.46}" fill="${mix(col, '#3a2a55', 0.22)}" opacity="0.5"/></g></g>`;
}
// うえから 見た ひふ（まん中が 0,0）。k は あざの いろ
function patch(w, h, k, { br = 1, bo = 1 } = {}) {
  const fade = k >= 3 ? 1 - (k - 3) : 1;
  return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.16}" fill="${BZ.skin}" stroke="${BZ.skinLn}" stroke-width="5"/>` +
    bruiseBlob(0, 0, w * 0.26 * br, h * 0.25 * br, bzCol(k), fade * bo);
}
// すね（よこから・つまさきは みぎ）。あしの うらが 0,0、たかさ 178。bruise: あざの いろ（なければ かかない）
const LEG_D = 'M-16 -150Q-28 -104 -15 -42L-12 -14Q-14 0 -2 0H34Q42 0 40 -9Q32 -15 14 -18L10 -42Q13 -100 11 -150Z';
function legSide({ bruise = null, br = 1, bo = 1, id = 'lg' } = {}) {
  let s = `<path d="${LEG_D}" fill="${BZ.skin}" stroke="${BZ.skinLn}" stroke-width="2" stroke-linejoin="round"/>`;
  if (bruise && bo > 0.01) s += `<clipPath id="${id}"><path d="${LEG_D}"/></clipPath><g clip-path="url(#${id})">${bruiseBlob(7, -92, 5.5 * br, 10 * br, bruise, bo, 'bz2')}</g>`;
  s += `<path d="M-23 -178H19L17 -144H-21Z" fill="${BZ.pants}" stroke="${mix(BZ.pants, '#000', 0.25)}" stroke-width="2" stroke-linejoin="round"/>`;
  return s;
}
// ひざから したの あし ぜんぶ（よこから・つまさきは みぎ）。あしの うらが 0,0、たかさ 330。bone: ほねを 見せる（0〜1）
const LEGF_D = 'M -36 -330 Q -46 -262 -32 -208 Q -56 -150 -26 -64 L -22 -24 Q -24 0 -6 0 H 60 Q 74 0 70 -14 Q 56 -25 28 -29 L 21 -62 Q 27 -130 25 -182 Q 42 -208 31 -236 Q 26 -282 30 -330 Z';
function legFull({ bone = 0, knee = 0, shin = 0 } = {}) {
  let s = `<path d="${LEGF_D}" fill="${BZ.skin}" stroke="${BZ.skinLn}" stroke-width="3" stroke-linejoin="round"/><clipPath id="lgf"><path d="${LEGF_D}"/></clipPath>`;
  if (bone > 0.01) s += g(`<path d="M -2 -192 Q -8 -176 2 -166 L 0 -64 Q -6 -50 8 -44 Q 20 -46 18 -60 L 21 -168 Q 27 -182 21 -196 Q 10 -203 -2 -192 Z" fill="${BZ.bone}" stroke="${BZ.boneDk}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<ellipse cx="25" cy="-214" rx="7" ry="13" fill="${BZ.bone}" stroke="${BZ.boneDk}" stroke-width="2.5"/>` +
    `<path d="M -2 -330 L 2 -238 Q 2 -222 12 -218 Q 20 -224 18 -238 L 20 -330 Z" fill="${BZ.bone}" stroke="${BZ.boneDk}" stroke-width="2.5" stroke-linejoin="round" clip-path="url(#lgf)"/>`, { o: bone });
  s += `<g clip-path="url(#lgf)">${bruiseBlob(27, -212, 7, 11, BZ.blue, knee, 'bz2')}${bruiseBlob(21, -118, 6, 12, BZ.blue, shin, 'bz2')}</g>`;
  s += `<path d="M -42 -334 H 36 L 34 -262 H -44 Z" fill="${BZ.pants}" stroke="${mix(BZ.pants, '#000', 0.25)}" stroke-width="3" stroke-linejoin="round"/>`;
  return s;
}
// あかい ちの つぶ（赤血球）
const rbc = (x, y, r = 10, rot = 0, o = 1) => o <= 0.01 ? '' : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})" opacity="${clamp(o).toFixed(2)}"><ellipse rx="${r}" ry="${(r * 0.68).toFixed(1)}" fill="${BZ.blood}" stroke="${BZ.bloodDk}" stroke-width="${Math.max(1.5, r * 0.13).toFixed(1)}"/><ellipse rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.26).toFixed(1)}" fill="${BZ.bloodDk}" opacity="0.4"/></g>`;
// おそうじの さいぼう「マクロファージ」（まん中が 0,0、半径 r。かおは しょうめん）
function macrophage(t, r, { seed = 0, mouth = 'smile', dots = 0 } = {}) {
  const n = 22, P = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (1 + 0.1 * Math.sin(3 * a + t * 1.7 + seed) + 0.07 * Math.sin(5 * a - t * 1.2 + seed * 2)); P.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.92]); }
  const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  let d = `M ${mid(P[n - 1], P[0])}`;
  for (let i = 0; i < n; i++) d += ` Q ${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${mid(P[i], P[(i + 1) % n])}`;
  let s = `<path d="${d} Z" fill="${BZ.macro}" stroke="${BZ.macroDk}" stroke-width="${(r * 0.055).toFixed(1)}" stroke-linejoin="round"/>`;
  s += `<ellipse cx="${r * 0.36}" cy="${r * 0.4}" rx="${r * 0.3}" ry="${r * 0.22}" fill="${BZ.macroDk}" opacity="0.4"/>`;
  for (let i = 0; i < dots; i++) { const a = rnd(i + seed * 7, 41) * Math.PI * 2, rr = r * (0.42 + 0.3 * rnd(i + seed * 7, 42)); s += `<circle cx="${(Math.cos(a) * rr).toFixed(1)}" cy="${(Math.sin(a) * rr * 0.9 + r * 0.1).toFixed(1)}" r="${(r * 0.075).toFixed(1)}" fill="${i % 2 ? BZ.yellow : BZ.green}" stroke="${i % 2 ? BZ.yellowDk : BZ.greenDk}" stroke-width="2"/>`; }
  const k = r / 88;
  s += `<g transform="translate(0 ${-r * 0.16}) scale(${k})">${chEyes(0, 0, 26, t, 'open', [0, 0], seed)}${chMouth(0, 30, t, mouth, 0)}</g>`;
  return s;
}
// いろの もとの たま
const token = (col, dk, r = 84) => `<circle r="${r}" fill="${col}" stroke="${dk}" stroke-width="7"/><path d="M ${-r * 0.55} ${-r * 0.3} A ${r * 0.62} ${r * 0.62} 0 0 1 ${-r * 0.1} ${-r * 0.62}" fill="none" stroke="#fff" stroke-width="${r * 0.11}" stroke-linecap="round" opacity="0.7"/>`;

// ---------- ひふの だんめん（ひだりうえが 0,0、はば 1600、ひふの おもてが y=0、たかさ 440）----------
//   dip: おされた へこみ（px）。bk: けっかんの きれ（0〜1）。pool: たまった ち（0〜1）。leak: きれてからの 秒（もれた つぶ）
//   reveal: けっかんを 左から かく（0〜1）。tint: ひふごしの あおっぽさ（0〜1）。hi: おもての 線を めだたせる（0〜1）
const CUT = { W: 1600, epi: 30, derm: 210, fat: 200, vy: 150, gx: 800 };
const cutVy = x => CUT.vy + 14 * Math.sin(x / 150 + 0.6);
function cutaway(t, { id = 'ct', dip = 0, bk = 0, pool = 0, leak = 0, flow = 1, reveal = 1, tint = 0, hi = 0 } = {}) {
  const W = CUT.W, H = CUT.epi + CUT.derm + CUT.fat, gx = CUT.gx;
  const dp = x => dip * Math.exp(-Math.pow((x - gx) / 190, 2));
  const pts = (off, k) => { const a = []; for (let x = 0; x <= W; x += 20) a.push(`${x} ${(off + dp(x) * k).toFixed(1)}`); return a; };
  const region = (top, k1, bot, k2, fill) => `<path d="M ${pts(top, k1).join(' L ')} L ${pts(bot, k2).reverse().join(' L ')} Z" fill="${fill}"/>`;
  let s = region(CUT.epi + CUT.derm, 0.45, H, 0, BZ.fat);
  for (let i = 0; i < 30; i++) s += `<circle cx="${(30 + rnd(i, 21) * 1540).toFixed(0)}" cy="${(CUT.epi + CUT.derm + 44 + rnd(i, 22) * (CUT.fat - 80)).toFixed(0)}" r="${(20 + rnd(i, 23) * 14).toFixed(0)}" fill="#fcf5d8" stroke="${BZ.fatDk}" stroke-width="3" opacity="0.8"/>`;
  s += region(CUT.epi, 1, CUT.epi + CUT.derm, 0.45, BZ.derm) + region(0, 1, CUT.epi, 1, BZ.epi);
  s += `<path d="M ${pts(CUT.epi, 1).join(' L ')}" fill="none" stroke="${BZ.dermLn}" stroke-width="4"/>`;
  // たまった ち
  const py = CUT.vy + 40;
  if (pool > 0.01) {
    const rx = 330 * pool, ry = 18 + 68 * pool;
    s += `<g filter="url(#soft)" opacity="0.88"><ellipse cx="${gx}" cy="${py}" rx="${rx}" ry="${ry}" fill="${BZ.blood}"/><ellipse cx="${gx - rx * 0.46}" cy="${py - 8}" rx="${rx * 0.5}" ry="${ry * 0.7}" fill="${BZ.blood}"/><ellipse cx="${gx + rx * 0.5}" cy="${py + 12}" rx="${rx * 0.46}" ry="${ry * 0.66}" fill="${BZ.blood}"/></g>`;
  }
  // ほそい けっかん（えだ → 本線）
  const tube = (d, w) => `<path d="${d}" fill="none" stroke="${BZ.bloodDk}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${BZ.lumen}" stroke-width="${w - 10}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const vy = x => cutVy(x) + dp(x) * 0.8;
  const vpts = (xa, xb) => { const a = []; for (let x = xa; x < xb; x += 16) a.push(`${x.toFixed(0)} ${vy(x).toFixed(1)}`); a.push(`${xb.toFixed(0)} ${vy(xb).toFixed(1)}`); return a.join(' L '); };
  const xr = W * reveal + 20, gp = 30 * bk;
  if (xr > 450) s += tube(`M 450 ${vy(450).toFixed(1)} Q 420 250 350 300 T 270 460`, 22);
  if (xr > 1270) s += tube(`M 1270 ${vy(1270).toFixed(1)} Q 1330 90 1440 96 T 1620 70`, 22);
  if (reveal <= 0.01) s += '';
  else if (bk <= 0.01) s += tube(`M ${vpts(-20, Math.min(xr, W + 20))}`, 34);
  else {
    s += tube(`M ${vpts(-20, gx - gp)}`, 34) + tube(`M ${vpts(gx + gp, W + 20)}`, 34);
    s += `<circle cx="${gx - gp + 5}" cy="${vy(gx - gp).toFixed(1)}" r="12.5" fill="${BZ.lumen}"/><circle cx="${gx + gp - 5}" cy="${vy(gx + gp).toFixed(1)}" r="12.5" fill="${BZ.lumen}"/>`;
  }
  // けっかんの 中を ながれる あかい つぶ（左 → 右）
  for (let i = 0; i < 18; i++) {
    const u = (t * 0.085 * flow + i / 18) % 1, x = u * (W + 40) - 20;
    if (x > xr - 30) continue;
    let o = 1;
    if (bk > 0.01) { if (x > gx - gp - 14 && x < gx + gp + 14) continue; if (x >= gx + gp + 14) o = 1 - bk; }
    s += rbc(x, vy(x), 10, Math.sin(i * 2.3) * 20, o);
  }
  // もれた つぶ
  if (leak > 0) for (let j = 0; j < 40; j++) {
    const age = leak - j * 0.2; if (age <= 0) break;
    const a = rnd(j, 31) * Math.PI * 2, rr = Math.sqrt(rnd(j, 32)) * 0.86, k = eo(clamp(age / 1.8));
    const tx = gx + Math.cos(a) * rr * 330 * Math.max(pool, 0.12), ty = py + Math.sin(a) * rr * (18 + 68 * Math.max(pool, 0.12));
    s += rbc(lerp(gx, tx, k), lerp(vy(gx), ty, k), 10, j * 47, Math.min(1, age * 4));
  }
  if (tint > 0.01) s += `<ellipse cx="${gx}" cy="${CUT.epi * 0.5}" rx="330" ry="${CUT.epi * 0.62}" fill="${BZ.blue}" opacity="${(0.8 * tint).toFixed(2)}" filter="url(#soft)"/>`;
  const edge = `M ${pts(0, 1).join(' L ')} L ${W} ${H} L 0 ${H} Z`;
  let top = '';
  if (hi > 0.01) { const a = []; for (let x = gx - 440; x <= gx + 440; x += 20) a.push(`${x} ${(dp(x) - 3).toFixed(1)}`); top = `<path d="M ${a.join(' L ')}" fill="none" stroke="${C.green}" stroke-width="16" stroke-linecap="round" opacity="${clamp(hi)}"/>`; }
  return `<clipPath id="${id}"><path d="${edge}"/></clipPath><g clip-path="url(#${id})">${s}</g><path d="${edge}" fill="none" stroke="${BZ.skinLn}" stroke-width="6" stroke-linejoin="round"/>` + top;
}
// テーブルの かど（とがった 先が 0,0。上に のびる）
const tableCorner = () => `<g transform="rotate(45)"><rect x="-330" y="-330" width="330" height="330" rx="30" fill="${BZ.wood}" stroke="${BZ.woodDk}" stroke-width="7"/>` +
  [60, 120, 180, 240].map(d => `<path d="M ${-330 + 16} ${-d} H ${-d - 30} M ${-d} ${-330 + 16} V ${-d - 30}" stroke="${BZ.woodDk}" stroke-width="4" stroke-linecap="round" opacity="0.45" fill="none"/>`).join('') + `</g>`;

// 予想の 3つ（正解は 3番）
const OPTS = [['①', 'ひふが、あおく そまったから'], ['②', 'ほねが、あおく なったから'], ['③', 'ひふの したに、ちが たまって いるから']];

// へや（ゆかは y=800 から。こどもは y=850 に 立つ）。night: まどの そとの くらさ（0〜1）
function room(t, night = 0) {
  let s = `<rect width="1920" height="1080" fill="${BZ.wall}"/><rect x="0" y="800" width="1920" height="280" fill="${BZ.floor}"/><rect x="0" y="800" width="1920" height="10" fill="${BZ.floorDk}"/>`;
  const sky = mix('#bfe3f7', '#25324a', night);
  s += `<rect x="1470" y="170" width="300" height="230" rx="12" fill="${sky}" stroke="#c9a877" stroke-width="14"/><line x1="1620" y1="170" x2="1620" y2="400" stroke="#c9a877" stroke-width="8"/>`;
  s += g(`<circle r="26" fill="#fff3b8"/>`, { x: 1545, y: 250, o: 1 - night * 2 }) + g(`<path transform="scale(0.5)" d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="${C.yellow}"/><circle cx="-50" cy="40" r="3" fill="#fff"/><circle cx="60" cy="-30" r="3" fill="#fff"/>`, { x: 1700, y: 250, o: night * 2 - 1 });
  // ひくい テーブル
  s += `<rect x="1456" y="790" width="16" height="62" fill="${BZ.woodDk}"/><rect x="1770" y="790" width="16" height="62" fill="${BZ.woodDk}"/><rect x="1432" y="772" width="380" height="22" rx="6" fill="${BZ.wood}" stroke="${BZ.woodDk}" stroke-width="4"/>`;
  return s;
}

// 1. つかみ：すねを テーブルの かどに ゴツン。ちは 出て いないのに、つぎの ひ あおく なって いる
SCENES.push({
  id: 'hook',
  draw(t) {
    const T0 = cue(0) + 0.2, Th = cueE(0) - 0.8, Tn = cue(1) + 2.3;
    const night = win(t, Tn - 0.7, Tn + 0.9, 0.5);
    let out = BZDEFS + room(t, night) + topBadge();
    const walk = eio(prog(t, T0, Th - T0)), rec = eo(prog(t, Th, 0.3)), hit = t > Th && t < Tn - 0.4;
    // ルーペで 大きく した すね
    const ZX = 620, ZY = 470, ZR = 330;
    const next = eio(prog(t, Tn - 0.2, 0.8));
    const lx = lerp(lerp(470, 724, walk) - 44 * rec, 600, next);
    const sh = t > Th ? Math.sin((t - Th) * 60) * 10 * (1 - prog(t, Th, 0.4)) : 0;
    const bo = eo(prog(t, Tn + 0.2, 1.2)), mark = 0.5 * prog(t, Th + 0.5, 0.8);
    let z = `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#fffaf0"/><rect x="${ZX - ZR}" y="720" width="${ZR * 2}" height="120" fill="${BZ.floor}"/><rect x="${ZX - ZR}" y="720" width="${ZR * 2}" height="8" fill="${BZ.floorDk}"/>`;
    z += g(`<rect x="880" y="466" width="40" height="258" fill="${BZ.woodDk}"/><rect x="760" y="420" width="300" height="50" rx="10" fill="${BZ.wood}" stroke="${BZ.woodDk}" stroke-width="6"/><path d="M 790 436 H 960 M 800 452 H 960" stroke="${BZ.woodDk}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`, { x: sh * 0.4, o: 1 - prog(t, Tn - 0.3, 0.6) });
    z += g(legSide({ bruise: mix(BZ.red, BZ.blue, bo), br: 1.25, bo: Math.max(mark, bo), id: 'lgz' }), { x: lx + sh, y: 720, s: 3 });
    z += impact(762, 444, prog(t, Th, 0.5), C.yellow, 90);
    z += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 1.6, 800, 330);
    out += `<clipPath id="zc"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath>`;
    out += pop(`<g transform="translate(${-ZX} ${-ZY})"><rect x="-16" y="0" width="32" height="130" rx="16" fill="${C.ochre}" transform="translate(853 703) rotate(-45)"/><g clip-path="url(#zc)">${z}</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><path d="M ${ZX - 250} ${ZY - 150} A 290 290 0 0 1 ${ZX - 130} ${ZY - 260}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.8"/></g>`, t, 0.3, ZX, ZY, { d: 0.5 });
    out += tag(lx + 34, 444, 1150, 330, 'ちは でて いない', win(t, cue(1) + 0.3, Tn - 0.3, 0.3), { size: 46 });
    out += burst(1090, 250, 'ゴツン！', t, Th, { col: C.redUi, size: 84, end: cue(1) + 0.2, shake: 4 * (1 - prog(t, Th, 0.8)), fill: '#fff3df' });
    out += pop(badge('つぎの ひ', { fill: C.ochre, size: 50, pad: 44 }), t, Tn, 1230, 250);
    // おとうと（あるいて きて、ひくい テーブルに ぶつかる）と おねえちゃん
    const bx = lerp(lerp(1150, 1410, walk) - 24 * rec, 1386, next);
    out += kidShow('B', t, bx, 850, { s: 0.5, start: 0.2, n: 1, enter: 'pop', bubble: false, eyes: hit ? 'closed' : t > Tn ? 'wide' : 'open', mouth: hit ? 'o' : t > Tn ? 'flat' : 'smile', look: t > Tn ? [3, 9] : [5, 3] });
    out += `<ellipse cx="${bx + 9}" cy="826" rx="5" ry="7" fill="${BZ.blue}" opacity="${(0.85 * bo).toFixed(2)}"/>`;
    out += impact(bx + 24, 812, prog(t, Th, 0.5), C.yellow, 34);
    out += kidShow('S', t, 1185, 850, { s: 0.5, start: cue(2) - 0.7, n: 0, look: [8, 8] });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">つよく ぶつけると、</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${BZ.blue}">あおあざ</tspan>が できるの？</text>`, { x: 960, y: 520, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = g(legSide({ bruise: BZ.blue, br: 1.3, id: 'lgt' }), { s: 1.3 }) + g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: 130, y: -150 });
      out += pop(ic, t, t0 + 1.8, 930, 880);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = BZDEFS + paperBg() + topBadge();
    out += pop(text(0, 0, 'ぶつけた ところは、どうして あおく なる？', { size: 60, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 50)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(legSide({ bruise: BZ.blue, br: 1.3, id: 'lgg' }), { s: 1.35 }) + text(120, -170, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1660, 500);
    out += kidShow('S', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 680, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. プチッ → にじむ：ひふの だんめん。ほそい けっかんが きれて、ちが ひふの したに たまる。ひふは きれて いない
SCENES.push({
  id: 'vessel',
  draw(t) {
    let out = BZDEFS + paperBg() + topBadge();
    const X0 = 160, Y0 = 360, GX = X0 + CUT.gx;
    const Th = cue(1) + 1.5, Tb = cue(1) + 3.9, Tl = cue(1) + 5.2;
    // テーブルの かどが おりて きて、ひふを おす
    const down = eo(prog(t, cue(1) + 0.3, Th - cue(1) - 0.3)), up = eio(prog(t, Tl, 0.9));
    const press = Math.min(prog(t, Th, 0.12), 1 - up) * (1 + 0.12 * Math.sin((t - Th) * 26) * (1 - prog(t, Th, 0.6)));
    const dip = 46 * clamp(press, 0, 1.2);
    const bk = eo(prog(t, Tb, 0.35));
    const pool = 0.16 * eo(prog(t, Tb + 0.2, 1.6)) + 0.84 * eo(prog(t, cue(2) + 0.3, 4.6));
    const hi = prog(t, cue(3) + 0.4, 0.5);
    const rv = eo(prog(t, 0.7, 1.6));
    out += g(cutaway(t, { id: 'ctv', dip, bk, pool, leak: t - Tb - 0.1, reveal: rv, hi }), { x: X0, y: Y0, o: prog(t, 0.2, 0.4) });
    out += g(text(0, 0, 'ひふ', { size: 44, w: 900, fill: BZ.dermTx, anchor: 'start' }), { x: X0 + 28, y: Y0 + 86, o: prog(t, 0.8, 0.4) });
    out += g(text(0, 0, 'あぶら', { size: 40, w: 900, fill: BZ.fatTx, anchor: 'start' }), { x: X0 + 28, y: Y0 + 404, o: prog(t, 1.0, 0.4) });
    out += tag(X0 + 520, Y0 + cutVy(520) - 14, 600, 250, 'ほそい けっかん', win(t, cue(0) + 1.4, cue(1) + 0.4, 0.3), { col: BZ.bloodDk });
    // かど
    const cy = lerp(-80, Y0 + dip - 4, down) - up * 520;
    if (t > cue(1) + 0.2 && up < 1) {
      out += g(tableCorner() + g(lab(0, 0, 'テーブルの かど', 1, { col: BZ.woodDk, size: 38 }), { y: -250 }), { x: GX, y: cy, o: 1 - prog(t, Tl + 0.5, 0.4) });
      const fo = win(t, Th + 0.1, Tb + 0.3, 0.2);
      if (fo > 0) [-70, 0, 70].forEach((dx, i) => { const u = (t * 1.6 + i * 0.33) % 1; out += g(arrow2(0, 0, 0, 44, C.redUi, 9), { x: GX + dx, y: Y0 + 60 + Math.abs(dx) * 0.25 + u * 26, o: fo * (1 - u * 0.6) }); });
    }
    out += impact(GX, Y0 + 20, prog(t, Th, 0.5), C.yellow, 110);
    out += burst(1500, 230, 'ゴツン！', t, Th, { col: C.redUi, size: 80, end: Th + 1.9, shake: 4 * (1 - prog(t, Th, 0.8)), fill: '#fff3df' });
    out += impact(GX, Y0 + cutVy(CUT.gx) + dip * 0.8, prog(t, Tb, 0.45), BZ.blood, 60);
    out += burst(1290, 640, 'プチッ', t, Tb, { col: BZ.bloodDk, size: 72, end: cue(2) + 0.6, fill: '#ffe9e4' });
    // たまる
    out += tag(GX + 190, Y0 + 205, 1420, 250, 'ちが たまる', win(t, cue(2) + 3.0, cue(3) + 0.2, 0.3), { col: BZ.bloodDk });
    // ひふは きれて いない → そとに 出ない
    const ok = prog(t, cue(3) + 0.6, 0.3);
    if (ok > 0) out += g(g(okIcon(), { x: -(tw('ひふは きれて いない', 44, 900) + 52) / 2 - 2, s: 1.15 }) + lab(34, 0, 'ひふは きれて いない', 1, { col: C.accent, size: 44 }), { x: 640, y: 250, o: ok });
    const no = prog(t, cue(3) + 2.7, 0.3);
    if (no > 0) {
      [-150, 0, 150].forEach((dx, i) => {
        const u = (t * 0.9 + i * 0.37) % 1, y = lerp(Y0 + 140, Y0 + 58, eo(Math.min(1, u * 1.6)));
        out += g(arrow2(0, 30, 0, 0, BZ.bloodDk, 9), { x: GX + dx, y, o: no * (u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3) });
        out += g(cross(0, 0, 0.26, C.red), { x: GX + dx, y: Y0 + 16, o: no * clamp((u - 0.45) * 5) * (u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15) });
      });
      out += g(lab(0, 0, 'ちは そとに でない', 1, { col: C.red, size: 44 }), { x: 1330, y: 250, o: no });
    }
    out += tag(GX, Y0 + 262, GX, Y0 + 372, 'これが「あざ」', prog(t, cue(3) + 4.3, 0.3), { col: BZ.blueDk, size: 54 });
    return out;
  },
});

// 4. あかい ちなのに あおい：できたばかりは ピンクや あか → あおっぽく。ひふが ひかりを ちらしたり すいこんだり する
SCENES.push({
  id: 'blue',
  draw(t) {
    let out = BZDEFS + paperBg() + topBadge();
    // A なかは あかい、そとからは あおい
    const aO = win(t, 0.2, cue(1) - 0.2, 0.4);
    if (aO > 0) {
      let a = pop(card(760, 500) + text(0, -196, 'ひふの した', { size: 46, w: 900 }) + g(cutaway(t, { id: 'cta', bk: 1, pool: 1, leak: 20 }), { x: -340, y: -100, s: 0.425 }) + text(0, 190, 'あかい ち', { size: 50, w: 900, fill: BZ.bloodDk }), t, 0.3, 500, 470);
      a += pop(card(760, 500) + text(0, -196, 'そとから みると', { size: 46, w: 900 }) + g(patch(520, 260, 1), { y: -4 }) + text(0, 190, 'あおい あざ', { size: 50, w: 900, fill: BZ.blueDk }), t, cue(0) + 1.4, 1420, 470);
      a += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), t, cue(0) + 2.6, 960, 460);
      out += g(a, { o: aO });
    }
    // B できたばかりは ピンクや あか → すこし たつと あおっぽい
    const bO = win(t, cue(1) - 0.2, cue(3) - 0.2, 0.4);
    if (bO > 0) {
      const k = eio(prog(t, cue(2) + 1.0, 2.2));
      let b = g(card(880, 560) + g(patch(700, 400, k), { y: -40 }) + text(0, 222, k < 0.5 ? 'ピンクや あか' : 'あおっぽい いろ', { size: 50, w: 900, fill: k < 0.5 ? '#b8484e' : BZ.blueDk }), { x: 960, y: 500 });
      b += pop(badge('できたばかり', { fill: '#c8585e', size: 50, pad: 44 }), t, cue(1) + 0.1, 620, 170, { end: cue(2) + 0.3 });
      b += pop(badge('すこし たつと', { fill: BZ.blueDk, size: 50, pad: 44 }), t, cue(2) + 0.2, 1300, 170);
      out += g(b, { o: bO });
    }
    // C ひふが ひかりを ちらす・すいこむ → ひふごしだと あおっぽい
    const cO = prog(t, cue(3) - 0.2, 0.4);
    if (cO > 0) {
      const X0 = 80, Y0 = 450, S = 0.68, c3 = cue(3), c4 = cue(4);
      const tint = prog(t, c4 + 1.2, 1.0);
      let c = g(cutaway(t, { id: 'ctc', bk: 1, pool: 1, leak: 20, tint }), { x: X0, y: Y0, s: S });
      c += g(text(0, 0, 'ひふ', { size: 38, w: 900, fill: BZ.dermTx, anchor: 'start' }), { x: X0 + 20, y: Y0 + 56 });
      c += tag(760, 590, 900, 690, 'あかい ち', 1, { col: BZ.bloodDk, size: 40 });
      // ひかり
      c += sunDisc(200, 230, 54, 0) + g(text(0, 0, 'ひかり', { size: 42, w: 900, fill: '#b8741c' }), { x: 200, y: 146 });
      const E = [[370, Y0], [500, Y0], [640, Y0]];
      E.forEach(([ex, ey], i) => {
        const k = eo(prog(t, c3 + 0.3 + i * 0.25, 0.7));
        if (k > 0) c += `<line x1="250" y1="256" x2="${lerp(250, ex, k)}" y2="${lerp(256, ey, k)}" stroke="${BZ.light}" stroke-width="11" stroke-linecap="round"/>`;
      });
      // ひふの 中で ちる（ジグザグ）・すいこまれる（きえる）
      const Z = [
        [[370, Y0], [410, Y0 + 70], [345, Y0 + 105], [315, Y0 + 50], [285, Y0], [245, Y0 - 78]],
        [[500, Y0], [540, Y0 + 80], [490, Y0 + 125], [545, Y0 + 150]],
        [[640, Y0], [680, Y0 + 75], [625, Y0 + 110], [700, Y0 + 125], [745, Y0 + 55]],
      ];
      Z.forEach((P, i) => {
        const Ln = polyLen(P), k = eo(prog(t, c3 + 1.1 + i * 0.3, 1.5)), absorbed = i === 1;
        if (k <= 0) return;
        const a = []; for (let d = 0; d <= Ln * k; d += 8) a.push(polyAt(P, d).map(v => v.toFixed(1)).join(' '));
        if (a.length < 2) return;
        c += `<path d="M ${a.join(' L ')}" fill="none" stroke="${BZ.light}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${absorbed ? '10 12' : 'none'}" opacity="${absorbed ? 0.95 - 0.45 * k : 0.95}"/>`;
        const [hx, hy] = polyAt(P, Ln * k);
        if (absorbed) c += `<circle cx="${hx}" cy="${hy}" r="${16 * (1 - k) + 5}" fill="${BZ.light}" opacity="${0.85 * (1 - k * 0.6)}"/>`;
        else if (i === 0 && k >= 1) { const q = P[P.length - 2]; c += arrow2(q[0], q[1], hx, hy, BZ.light, 8); }
      });
      c += g(lab(0, 0, 'ちらす', 1, { col: '#b8741c', size: 40 }), { x: 150, y: 402, o: prog(t, c3 + 1.7, 0.3) });
      const ab = prog(t, c3 + 2.9, 0.3);
      c += g(`<line x1="440" y1="660" x2="536" y2="${Y0 + 152}" stroke="#b8741c" stroke-width="5" stroke-linecap="round"/><circle cx="536" cy="${Y0 + 152}" r="9" fill="#b8741c"/>` + lab(440, 690, 'すいこむ', 1, { col: '#b8741c', size: 40 }), { o: ab });
      // 目に とどく あおっぽい ひかり
      if (t > c4 + 0.2) {
        c += pop(eyeIcon(0.62), t, c4 + 0.3, 1120, 285);
        const k = eo(prog(t, c4 + 1.6, 0.9));
        if (k > 0) c += `<line x1="745" y1="${Y0 + 55}" x2="768" y2="${Y0 - 2}" stroke="${BZ.blue}" stroke-width="12" stroke-linecap="round"/>` + arrow2(768, Y0 - 2, lerp(768, 1040, k), lerp(Y0 - 2, 322, k), BZ.blue, 14);
        c += g(lab(0, 0, 'ひふごしだと あおっぽく みえる', 1, { col: BZ.blueDk, size: 42 }), { x: 800, y: 160, o: prog(t, c4 + 2.6, 0.4) });
      }
      out += g(c, { o: cO });
      out += kidShow('B', t, 1650, 840, { s: 0.5, start: c4 + 3.0, n: 0 });
      // てくびの あおっぽい 線も、あかい ちが ながれる けっかん
      if (t > cue(6) - 0.2) {
        let w = card(560, 500) + text(0, -200, 'てくびの うちがわ', { size: 42, w: 900 });
        // うで（てのひらが 上・ゆびは 右）
        w += g(`<path d="M -270 -150 L 40 -130 Q 90 -160 150 -150 Q 240 -140 250 -84 Q 256 -40 150 -30 Q 90 -22 40 -44 L -270 -20 Z" fill="${BZ.skin}" stroke="${BZ.skinLn}" stroke-width="5" stroke-linejoin="round"/><path d="M 60 -150 Q 110 -210 160 -196 Q 180 -180 150 -152" fill="${BZ.skin}" stroke="${BZ.skinLn}" stroke-width="5" stroke-linejoin="round"/><path d="M 44 -128 Q 56 -88 42 -46" fill="none" stroke="${BZ.skinLn}" stroke-width="4" stroke-linecap="round"/>` +
          `<g filter="url(#bz2)" opacity="0.8"><path d="M -260 -98 Q -120 -104 30 -84 M -90 -100 Q -30 -122 28 -112 M -200 -72 Q -100 -58 20 -64" fill="none" stroke="#6f86c4" stroke-width="8" stroke-linecap="round"/></g>`, { y: 40, s: 0.9 });
        w += g(lab(-128, 62, 'あおっぽい せん', 1, { col: '#4f68a8', size: 30 }), { o: prog(t, cue(6) + 0.8, 0.3) });
        // 大きく して 見ると
        const mk = prog(t, cue(6) + 2.6, 0.4);
        w += g(`<line x1="-36" y1="-30" x2="64" y2="62" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="8 8"/><circle cx="-50" cy="-46" r="20" fill="none" stroke="${C.blueUi}" stroke-width="6"/>` +
          `<clipPath id="wz"><circle cx="130" cy="130" r="95"/></clipPath><circle cx="130" cy="130" r="95" fill="${BZ.derm}"/><g clip-path="url(#wz)"><rect x="20" y="102" width="220" height="56" fill="${BZ.lumen}" stroke="${BZ.bloodDk}" stroke-width="9"/>` +
          [0, 1, 2, 3, 4].map(i => { const u = (t * 0.35 + i / 5) % 1; return rbc(20 + u * 220, 130 + Math.sin(i * 2) * 7, 15, i * 30); }).join('') + `</g><circle cx="130" cy="130" r="95" fill="none" stroke="${C.blueUi}" stroke-width="10"/>` +
          lab(-118, 168, 'なかは あかい ち', 1, { col: BZ.bloodDk, size: 30 }), { o: mk });
        out += pop(w, t, cue(6) - 0.1, 1600, 340);
      }
    }
    return out;
  },
});

// 5. おそうじの さいぼう：マクロファージが あつまって、たまった ちを こわして かたづける
const MCELLS = Array.from({ length: 44 }, (_, i) => { const a = rnd(i, 51) * Math.PI * 2, r = Math.sqrt(rnd(i, 52)); return [960 + Math.cos(a) * r * 640, 480 + Math.sin(a) * r * 270, rnd(i, 53) * 180, rnd(i, 54)]; });
const MACS = [[560, 500, -420, 500, 1.3], [1360, 440, 2340, 440, 2.6], [960, 590, 960, 1300, 4.1]];
SCENES.push({
  id: 'macro',
  draw(t) {
    let out = BZDEFS + paperBg();
    out += `<ellipse cx="960" cy="480" rx="820" ry="372" fill="${BZ.pool}"/><ellipse cx="960" cy="480" rx="820" ry="372" fill="none" stroke="#f0b4a8" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round"/>` + topBadge();
    const c1 = cue(1), c2 = cue(2);
    const mpos = MACS.map(([x, y, fx, fy], i) => { const k = eo(prog(t, c1 + 0.5 + i * 0.5, 1.8)); return [lerp(fx, x, k) + Math.sin(t * 0.9 + i * 2) * 10, lerp(fy, y, k) + Math.cos(t * 0.8 + i) * 8]; });
    // あかい ちの つぶ（マクロファージに とりこまれて いく）
    let eaten = [0, 0, 0];
    MCELLS.forEach(([x, y, rot, rv], i) => {
      let m = 0, best = 1e9; MACS.forEach(([mx, my], j) => { const d = Math.hypot(x - mx, y - my); if (d < best) { best = d; m = j; } });
      const willEat = i % 4 !== 3, te = c2 + 0.5 + rv * 4.8 + best * 0.002;
      const k = willEat ? eo(prog(t, te, 0.8)) : 0;
      if (k >= 1) { eaten[m]++; return; }
      const wob = Math.sin(t * 1.3 + i) * 5, ap = prog(t, 0.2 + rv * 0.5, 0.4);
      out += rbc(lerp(x + wob, mpos[m][0], k), lerp(y + Math.cos(t * 1.1 + i) * 5, mpos[m][1], k), 30 * (1 - 0.6 * k), rot + t * 6, ap * (1 - k * 0.5));
    });
    out += g(lab(0, 0, 'たまった ち（あかい つぶ）', 1, { col: BZ.bloodDk, size: 44 }), { x: 960, y: 170, o: win(t, cue(0) + 0.4, c1 + 0.3, 0.3) });
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(0) + 2.8, 1540, 260, { end: c1 + 0.3 });
    // マクロファージ
    MACS.forEach(([, , , , seed], i) => {
      if (t < c1 + 0.4 + i * 0.5) return;
      const eating = t > c2 + 0.5 && Math.sin(t * 5 + i * 2) > 0.2;
      out += g(macrophage(t, 150, { seed, mouth: eating ? 'open' : 'smile', dots: Math.min(10, Math.floor(eaten[i] * 0.9)) }), { x: mpos[i][0], y: mpos[i][1] });
    });
    out += pop(badge('マクロファージ', { fill: BZ.macroDk, size: 56, pad: 46 }), t, c1 + 2.2, 960, 170);
    out += pop(lab(0, 0, 'おそうじの さいぼう', 1, { col: '#6a5ea8', size: 44 }), t, c1 + 4.2, 960, 268);
    out += pop(lab(0, 0, 'ちを すこしずつ こわして かたづける', 1, { col: C.ink, size: 44 }), t, c2 + 3.2, 960, 776);
    return out;
  },
});

// 6. いろの バトン：あかい いろの もと → みどりの もの → きいろい もの。だから あざも あお → みどり → きいろ → もとの いろ
SCENES.push({
  id: 'colors',
  draw(t) {
    let out = BZDEFS + paperBg() + topBadge();
    const XS = [330, 750, 1170, 1590], TY = 240, PY = 574, c0 = cue(0), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const TK = [['あかい いろの もと', 'ヘム', BZ.blood, BZ.bloodDk, 0.2], ['みどりの もの', 'ビリベルジン', BZ.green, BZ.greenDk, c0 + 3.6], ['きいろい もの', 'ビリルビン', BZ.yellow, BZ.yellowDk, c2 + 1.3]];
    TK.forEach(([s, nm, col, dk, st], i) => {
      out += pop(token(col, dk, 80) + text(0, 126, s, { size: 42, w: 900, fill: mix(dk, '#000', 0.15) }) + text(0, 176, nm, { size: 30, w: 700, fill: C.muted }), t, st, XS[i], TY);
      if (i > 0) { const k = eo(prog(t, st - 0.8, 0.6)); if (k > 0) out += arrow2(XS[i - 1] + 120, TY, lerp(XS[i - 1] + 120, XS[i] - 120, k), TY, C.muted, 12) + g(text(0, 0, i === 1 ? 'こわされると' : 'つぎに', { size: 34, w: 900, fill: C.muted }), { x: (XS[i - 1] + XS[i]) / 2, y: TY + 46, o: prog(t, st - 0.5, 0.3) }); }
    });
    // マクロファージ（こわす やく）
    out += pop(g(macrophage(t, 56, { seed: 2.6, dots: 4 }), {}), t, c0 + 2.2, 540, TY - 76);
    // カメレオンが ルーペで のぞく あざ（あお → みどり → きいろ）
    const vO = win(t, c0 + 2.6, c3 - 0.2, 0.4);
    if (vO > 0) {
      const k = 1 + eio(prog(t, c0 + 3.8, 1.8)) + eio(prog(t, c2 + 1.5, 1.8));
      out += g(card(430, 330) + g(patch(370, 240, k), { y: -14 }), { x: 1590, y: 640, o: vO, s: lerp(0.9, 1, eo(prog(t, c0 + 2.6, 0.5))) });
    }
    out += kidShow('K', t, 1150, 840, { s: 0.78, start: cue(1) - 1.2, n: 0, end: c3 - 0.3, side: 'left' });
    // あざの いろ
    const PT = [['あお', 1, BZ.blueDk, c3 + 0.9], ['みどり', 2, BZ.greenDk, c3 + 2.4], ['きいろ', 3, BZ.yellowDk, c3 + 3.5], ['もとの いろ', 4, C.ink, c4 + 2.2]];
    PT.forEach(([s, k, col, st], i) => {
      out += pop(patch(290, 180, k) + text(0, 122, s, { size: 44, w: 900, fill: col }), t, st, XS[i], PY);
      if (i > 0) { const o = prog(t, st - 0.4, 0.3); if (o > 0) out += g(arrow2(XS[i - 1] + 160, PY, XS[i] - 160, PY, C.muted, 10), { o }); }
      if (i < 3) { const o = prog(t, st + 0.3, 0.4); if (o > 0) out += `<line x1="${XS[i]}" y1="${TY + 204}" x2="${XS[i]}" y2="${PY - 102}" stroke="${col}" stroke-width="5" stroke-dasharray="6 12" stroke-linecap="round" opacity="${o * 0.8}"/>`; }
    });
    // たいてい 2しゅうかん くらい
    const wk = eo(prog(t, c4 + 0.3, 1.4));
    if (wk > 0) {
      out += arrow2(190, 796, lerp(190, 1740, wk), 796, C.accent, 12);
      out += pop(lab(0, 0, 'たいてい 2しゅうかん くらい', 1, { col: C.accent, size: 42 }), t, c4 + 0.9, 960, 796);
    }
    return out;
  },
});

// 7. すねと ひざ：あるく ように なった こは すねと ひざ。ほとんどは ほねが ひふの すぐ したに ある ところ
SCENES.push({
  id: 'shin',
  draw(t) {
    let out = BZDEFS + paperBg() + topBadge();
    const c0 = cue(0), c1 = cue(1);
    out += `<rect x="60" y="800" width="500" height="8" rx="4" fill="${C.line}"/>`;
    out += kidShow('B', t, 300, 800, { s: 0.9, start: 0.3, n: 0, bubble: false });
    const dO = prog(t, c0 + 2.6, 0.5);
    out += `<g opacity="${dO}"><ellipse cx="282" cy="752" rx="8" ry="11" fill="${BZ.blue}" opacity="0.85"/><ellipse cx="319" cy="734" rx="8" ry="9" fill="${BZ.blue}" opacity="0.85"/><ellipse cx="317" cy="766" rx="7" ry="10" fill="${BZ.green}" opacity="0.85"/></g>`;
    // あざが あった こども（ぼうグラフ）
    const gO = win(t, c0 + 0.5, c1 - 0.2, 0.4);
    if (gO > 0) {
      let c = card(640, 560) + text(0, -226, 'あざが あった こども', { size: 42, w: 900 });
      const B = [['まだ', 'あるかない', 2.2, '#b9c4cc'], ['つたい', 'あるき', 17.8, '#8fb0c4'], ['じぶんで', 'あるく', 51.9, BZ.blue]];
      c += `<line x1="-270" y1="120" x2="270" y2="120" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
      B.forEach(([a, b, v, col], i) => {
        const x = -180 + i * 180, h = v * 4.6 * eo(prog(t, c0 + 1.0 + i * 0.5, 0.8));
        c += `<rect x="${x - 52}" y="${120 - h}" width="104" height="${h}" rx="8" fill="${col}"/>`;
        c += g(text(x, 120 - v * 4.6 - 32, v + '%', { size: i === 2 ? 46 : 36, w: 900, fill: i === 2 ? BZ.blueDk : C.muted }), { o: prog(t, c0 + 1.6 + i * 0.5, 0.3) });
        c += text(x, 160, a, { size: 32, w: 900 }) + text(x, 200, b, { size: 32, w: 900 });
      });
      c += text(0, 250, '3さいに なる まえの こども 973にん（アメリカ・1999ねん）', { size: 20, w: 700, fill: C.muted, ls: 0.02 });
      out += g(c, { x: 900, y: 450, o: gO, s: lerp(0.95, 1, eo(prog(t, c0 + 0.5, 0.4))) });
    }
    // 大きな あし
    const LX = 1500, LY = 800, LS = 1.8;
    const lO = prog(t, c0 + 2.8, 0.5), bone = prog(t, c1 + 0.8, 0.8);
    if (lO > 0) {
      let l = g(legFull({ bone, knee: prog(t, c0 + 3.4, 0.5), shin: prog(t, c0 + 4.0, 0.5) }), { x: LX, y: LY, s: LS });
      l += tag(LX + 31 * LS, LY - 214 * LS, 1750, 330, 'ひざ', prog(t, c0 + 3.4, 0.3), { size: 46 });
      l += tag(LX + 25 * LS, LY - 118 * LS, 1750, 600, 'すね', prog(t, c0 + 4.0, 0.3), { size: 46 });
      out += g(l, { o: lO });
      const bo = prog(t, c1 + 2.2, 0.4);
      if (bo > 0) {
        const col = '#8a7440';
        out += g(`<line x1="1010" y1="430" x2="${LX + 24 * LS}" y2="${LY - 213 * LS}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${LX + 24 * LS}" cy="${LY - 213 * LS}" r="9" fill="${col}"/>` +
          tag(LX + 12 * LS, LY - 130 * LS, 1010, 430, 'ほねが ひふの すぐ した', 1, { col, size: 46 }), { o: bo });
        out += pop(lab(0, 0, 'あざ 466この うち、434こが ここ', 1, { col: BZ.blueDk, size: 40 }), t, c1 + 3.6, 1000, 560);
      }
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = BZDEFS + paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ほそい けっかんが きれる', BZ.bloodDk], ['ちが ひふの したに たまる', BZ.blueDk], ['あお → みどり → きいろ', BZ.greenDk]], t, 960, 660, { start: 2.4, step: 0.8 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const items = [
        [okIcon(), 'まいにち おなじ あかるさの ところで、いろを みる', C.ink, cue(1)],
        [okIcon(), 'まんなかと ふち、どっちが さきに かわるかな？', C.ink, cue(2)],
        [warnIcon(0.5), 'みるだけ。おさない・たたかない・わざと ぶつけない', C.red, cue(3)],
        [okIcon(), 'ぶつけたら、おとなと タオルで つつんだ こおりで ひやす', C.accent, cue(4)],
        [okIcon(), 'ふつうの あざは、しばらく すると きえる', C.accent, cue(5)],
        [warnIcon(0.5), 'ぶつけて いないのに できた ときは、おいしゃさんへ', C.red, cue(6)],
        [warnIcon(0.5), '2しゅうかん たっても きえない ときも、おいしゃさんへ', C.red, cue(6) + 4.0],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1110, 42, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 290 + i * 80); });
      // 絵
      const PX = 1600, PYc = 500;
      let p = card(520, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 460, 40, 900), w: 900, fill: col });
      // ① ② あざを 見る（まんなかと ふち）
      const p1 = ph(cue(1) - 0.2, cue(3) - 0.1);
      if (p1 > 0) {
        const q2 = prog(t, cue(2) + 0.3, 0.4);
        let q = g(patch(440, 300, 1.15, { br: 1.1 }), { y: -50 });
        q += g(`<circle cx="0" cy="-50" r="9" fill="#fff"/><line x1="0" y1="-50" x2="-120" y2="130" stroke="#fff" stroke-width="5"/><line x1="0" y1="-50" x2="-120" y2="130" stroke="${C.ink}" stroke-width="3" stroke-dasharray="6 8"/>` + lab(-130, 146, 'まんなか', 1, { size: 34 }) +
          `<circle cx="118" cy="-8" r="9" fill="#fff"/><line x1="118" y1="-8" x2="140" y2="130" stroke="${C.ink}" stroke-width="3" stroke-dasharray="6 8"/>` + lab(140, 146, 'ふち', 1, { size: 34 }), { o: q2 });
        q += g(lensIcon(), { x: 150, y: -170, s: 0.7, o: 1 - q2 }) + cap(q2 > 0.5 ? 'どっちが さきかな？' : 'いろを みる');
        p += g(q, { o: p1 });
      }
      // ③ おさない・たたかない
      const p2 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        let q = g(patch(440, 300, 1.15, { br: 1.1 }), { y: -50 });
        const fy = -150 + Math.abs(Math.sin(t * 3)) * 30;
        q += `<g transform="translate(60 ${fy}) rotate(20)"><rect x="-26" y="-150" width="52" height="170" rx="26" fill="${BZ.skin}" stroke="${BZ.skinLn}" stroke-width="5"/><path d="M -14 6 Q 0 16 14 6" fill="none" stroke="${BZ.skinLn}" stroke-width="4" stroke-linecap="round"/></g>`;
        q += g(cross(0, 0, 1.4), { x: 20, y: -70, o: prog(t, cue(3) + 1.6, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(3) + 1.6, 0.3))) });
        q += cap('おさない・たたかない', C.red);
        p += g(q, { o: p2 });
      }
      // ④ タオルで つつんだ こおりで ひやす
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = g(legSide({ bruise: BZ.blue, br: 1.2, id: 'lgl' }), { x: -110, y: 180, s: 2.1 });
        const ix = lerp(150, 6, eo(prog(t, cue(4) + 1.0, 0.8)));
        q += `<g transform="translate(${ix} -20)"><path d="M -60 -70 Q 0 -96 66 -66 Q 96 0 62 70 Q 0 96 -62 68 Q -92 0 -60 -70 Z" fill="#f4e6b4" stroke="#c9b06a" stroke-width="5" stroke-linejoin="round"/><path d="M -40 -40 Q 0 -20 44 -44 M -50 20 Q 0 40 50 14" fill="none" stroke="#c9b06a" stroke-width="4" stroke-linecap="round" opacity="0.7"/>` +
          `<rect x="44" y="-110" width="50" height="50" rx="10" fill="#d6eef6" stroke="#6a98bd" stroke-width="4" transform="rotate(14 69 -85)"/><rect x="84" y="-70" width="44" height="44" rx="9" fill="#d6eef6" stroke="#6a98bd" stroke-width="4" transform="rotate(-10 106 -48)"/></g>`;
        q += g(lab(0, 0, 'タオルで つつむ', 1, { col: '#8a7440', size: 34 }), { x: 60, y: -200, o: prog(t, cue(4) + 2.2, 0.3) });
        q += cap('おとなと いっしょに ひやす', C.accent);
        p += g(q, { o: p3 });
      }
      // ⑤ しばらく すると きえる
      const p4 = ph(cue(5) - 0.1, cue(6) - 0.1);
      if (p4 > 0) {
        const k = lerp(1, 4, eio(prog(t, cue(5) + 0.4, 2.8)));
        let q = g(patch(440, 300, k, { br: 1.1 }), { y: -50 });
        q += pop(g(okIcon(), { s: 1.8 }), t, cue(5) + 2.8, 170, -190);
        q += cap('しばらく すると きえる', C.accent);
        p += g(q, { o: p4 });
      }
      // ⑥ おいしゃさんへ
      const p5 = prog(t, cue(6) - 0.1, 0.3);
      if (p5 > 0) {
        let q = g(`<rect x="-120" y="-60" width="240" height="170" rx="12" fill="#fff" stroke="${C.ink}" stroke-width="7"/><path d="M -148 -54 L 0 -160 L 148 -54 Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M 0 -20 L 0 70 M -45 25 L 45 25" stroke="${C.accent}" stroke-width="28"/>`, { y: -20 });
        q += cap('おいしゃさんに みて もらう', C.red);
        p += g(q, { o: p5 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして あおあざが できるの？」へ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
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
