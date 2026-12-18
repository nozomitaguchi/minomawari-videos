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
const TOPIC = 'ごみしゅうしゅうしゃ';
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
// みのまわり図鑑 動画「ごみしゅうしゅうしゃは、どうして ごみを たくさん つめるの？」
// 出どころ：everyday-trivia trivia/garbage-truck-packing.md（メモ：ideas/notes/garbage-truck.md）
// 向きの約束：くるまは ひだりむき（うんてんせきが ひだり、ごみを いれる くちが みぎ）。すすむ ときは ひだりへ。
// 色の約束：うしろの かきこむ いた＝あか、おしこむ いた＝むらさき、おくの いた（はいしゅつばん）＝オレンジ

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
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const f1 = v => (Math.round(v * 10) / 10).toString();
const pol = (cx, cy, r, a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
const wrapX = (x, W) => ((x % W) + W) % W;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const eioInv = y => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);

function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
function arcArrow(cx, cy, r, a0, a1, col, w = 12, dir = 1) {
  const h = w * 2.6, back2 = deg(h * 0.7 / r) * dir;
  const s = pol(cx, cy, r, a0), e = pol(cx, cy, r, a1), e2 = pol(cx, cy, r, a1 - back2);
  const large = Math.abs(a1 - back2 - a0) > 180 ? 1 : 0, ta = rad(a1 + 90 * dir - 8 * dir);
  return `<path d="M${f1(s[0])} ${f1(s[1])}A${r} ${r} 0 ${large} ${dir > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(e[0])} ${f1(e[1])} L ${f1(e[0] - Math.cos(ta - 0.5) * h)} ${f1(e[1] - Math.sin(ta - 0.5) * h)} L ${f1(e[0] - Math.cos(ta + 0.5) * h)} ${f1(e[1] - Math.sin(ta + 0.5) * h)} Z" fill="${col}"/>`;
}
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const wipe = (id, cx, cy, r, inner) => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fdf3d8"/><g clip-path="url(#${id})">${inner}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`;

// ---------- ごみしゅうしゅうしゃの道具 ----------
const GT = {
  cab: '#f6efdc', cabD: '#d8ccac', body: '#3f7cc9', bodyD: '#2b5c9e', inside: '#fbfcfd', hop: '#b4bcc1', hopD: '#727b80',
  plate: '#f0a030', plateD: '#b87412', press: '#d6503c', pressD: '#a23426', push: '#8a6bbf', pushD: '#5f4691',
  ink: '#2a2924', tire: '#3a3d40', steel: '#9aa3a8', gnd: '#e6dcc4', gndD: '#cfc3a4', glass: '#bfe0f2', hi: '#f6b500',
  uni: '#5b86a8', uniD: '#3e6686', skin: '#f0d9bd', skinD: '#d9b48f', wood: '#a67c52', woodD: '#7a5a3a',
};
const BAGC = ['#f1f5f6', '#cfe8d2', '#f7d3d9', '#f8e7a8', '#d3e3f5'];
const BAGS = '#8b979c';
// ふくろ（まるい・むすびめ つき）。x, y：まんなか。r：はんけい
function bagBlob(x, y, r, ci = 0, sx = 1, sy = 1, o = 1) {
  const c = BAGC[((ci % 5) + 5) % 5];
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(sx * r / 10)} ${f1(sy * r / 10)})" opacity="${f1(o)}"><path d="M-9 10Q-12.5 -2 -3.5 -7.5L-5.5 -12H5.5L3.5 -7.5Q12.5 -2 9 10Z" fill="${c}" stroke="${BAGS}" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3.5 -7.5H3.5" stroke="${BAGS}" stroke-width="1"/></g>`;
}
// つぶれた ふくろ（しかく）
function bagCell(x, y, w, h, ci = 0, o = 1) {
  const c = BAGC[((ci % 5) + 5) % 5];
  return `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(w, h) * 0.28)}" fill="${c}" stroke="${BAGS}" stroke-width="0.6" opacity="${f1(o)}"/>`;
}
const BX0 = 70, BX1 = 200, BTOP = -111, BBOT = -34, WC = 10, ROWS = 6, RH = (BBOT - BTOP) / ROWS;
const colCi = (j, i) => Math.floor(rnd(j * 6 + i, 4) * 5);
// はこの なかの つまった ごみ（ncol れつ。みぎはしが xr）
function stackSvg(ncol, xr = BX1, from = 0) {
  let o = '';
  for (let j = from; j < ncol; j++) for (let i = 0; i < ROWS; i++) o += bagCell(xr - (ncol - j) * WC + WC / 2, BTOP + RH * (i + 0.5), WC - 1, RH - 1, colCi(j, i));
  return o;
}
const platePx = ncol => BX1 - ncol * WC - 6;
// くるま（タイヤ）
function gwheel(cx, cy, r, rot = 0) {
  let b = '';
  for (let i = 0; i < 5; i++) { const [x, y] = pol(cx, cy, r * 0.36, rot + i * 72); b += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.09)}" fill="${GT.ink}"/>`; }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${GT.tire}"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.56)}" fill="#d9dee1" stroke="${GT.ink}" stroke-width="0.6"/>${b}<circle cx="${cx}" cy="${cy}" r="${f1(r * 0.14)}" fill="${GT.steel}"/>`;
}
// うしろの ホッパ（ごみを いれる くちの はこ）の かたち。くるまの ざひょう
const HOPPATH = 'M200 -114H222L258 -56V-32H200Z';
const HOPOPEN = 'M236 -34V-60L247 -74L258 -56V-34Z';
// ごみしゅうしゅうしゃ（よこから。ひだりむき）。x, y：まえの はしの じめん。s：おおきさ（ながさ 258s、たかさ 114s）
//   o.cut：なかを みせる  o.ncol：つまった ごみの れつ  o.px：はいしゅつばんの いち（なければ ncol から）
//   o.stack：はこの なかの え（じぶんで かく とき） o.mech：ホッパの なかの え  o.tail：ホッパを あげる かくど（ど）
//   o.rot：タイヤの かいてん  o.hiPlate / o.hiHop / o.hiBody：ひかり 0〜1  o.tilt：はこを かたむける（ど）
function gtruck(x, y, s, o = {}) {
  const cut = !!o.cut, ncol = o.ncol ?? 0, px = o.px ?? platePx(ncol), rot = o.rot || 0, tail = o.tail || 0, sw = 0.8;
  let out = '';
  // シャシ
  out += `<rect x="4" y="-34" width="204" height="8" rx="2" fill="${GT.steel}" stroke="${GT.ink}" stroke-width="${sw}"/>`;
  // うんてんせき
  out += `<path d="M2 -26V-80q0 -12 10 -16l22 -8h28v78Z" fill="${o.cab || GT.cab}" stroke="${GT.ink}" stroke-width="${sw}" stroke-linejoin="round"/>` +
    `<path d="M10 -74l6 -20h24v20Z" fill="${GT.glass}" stroke="${GT.ink}" stroke-width="${sw}" stroke-linejoin="round"/>` +
    `<path d="M44 -94V-30" stroke="${GT.cabD}" stroke-width="1"/><rect x="46" y="-66" width="7" height="2.4" rx="1.2" fill="${GT.cabD}"/>` +
    `<rect x="1" y="-52" width="5" height="8" rx="2" fill="#f8e08a" stroke="${GT.ink}" stroke-width="0.5"/><rect x="0" y="-32" width="14" height="6" rx="2" fill="${GT.steel}" stroke="${GT.ink}" stroke-width="0.6"/>`;
  // はこ（にばこ）
  let body = '';
  if (cut) {
    body += `<rect x="66" y="-114" width="134" height="82" rx="4" fill="${GT.inside}"/>`;
    if (o.hiBody > 0) body += `<rect x="66" y="-114" width="134" height="82" rx="4" fill="${GT.hi}" opacity="${f1(0.3 * clamp(o.hiBody))}"/>`;
    body += o.stack ?? stackSvg(ncol);
    // はいしゅつばん と それを うごかす つつ（シリンダ）
    body += `<rect x="70" y="-76" width="${f1(Math.max(2, px - 70))}" height="7" rx="2" fill="${GT.steel}" stroke="${GT.ink}" stroke-width="0.5"/>`;
    if (o.hiPlate > 0) body += `<rect x="${f1(px - 3)}" y="${BTOP - 2}" width="12" height="${BBOT - BTOP + 4}" rx="4" fill="${GT.hi}" opacity="${f1(0.85 * clamp(o.hiPlate))}"/>`;
    body += `<rect x="${f1(px)}" y="${BTOP}" width="6" height="${BBOT - BTOP}" rx="1.6" fill="${GT.plate}" stroke="${GT.plateD}" stroke-width="0.8"/>`;
    body += `<rect x="66" y="-114" width="134" height="82" rx="4" fill="none" stroke="${GT.bodyD}" stroke-width="2.2"/>`;
  } else {
    body += `<rect x="66" y="-114" width="134" height="82" rx="4" fill="${o.body || GT.body}" stroke="${GT.ink}" stroke-width="${sw}"/>` +
      `<path d="M74 -102H192M74 -44H192" stroke="${o.bodyD || GT.bodyD}" stroke-width="1.6" stroke-linecap="round"/>`;
    if (o.hiBody > 0) body += `<rect x="62" y="-118" width="142" height="90" rx="7" fill="none" stroke="${GT.hi}" stroke-width="4" opacity="${f1(clamp(o.hiBody))}"/>`;
  }
  // ホッパ
  let hop = '';
  if (cut) {
    hop += `<path d="${HOPPATH}" fill="${GT.inside}"/>`;
    if (o.hiHop > 0) hop += `<path d="${HOPPATH}" fill="${GT.hi}" opacity="${f1(0.35 * clamp(o.hiHop))}"/>`;
    hop += (o.mech || '');
    hop += `<path d="M200 -114H222L258 -56M258 -34V-32H200" fill="none" stroke="${GT.hopD}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  } else {
    hop += `<path d="${HOPPATH}" fill="${GT.hop}" stroke="${GT.ink}" stroke-width="${sw}" stroke-linejoin="round"/><path d="${HOPOPEN}" fill="#3b4246"/>` +
      `<rect x="250" y="-34" width="9" height="5" rx="1.5" fill="${C.red}" stroke="${GT.ink}" stroke-width="0.5"/>`;
    if (o.hiHop > 0) hop += `<path d="${HOPPATH}" fill="none" stroke="${GT.hi}" stroke-width="4" stroke-linejoin="round" opacity="${f1(clamp(o.hiHop))}"/>`;
  }
  if (tail) hop = `<g transform="rotate(${f1(-tail)} 202 -114)">${hop}</g>`;
  let top = body + hop;
  if (o.tilt) top = `<g transform="rotate(${f1(-o.tilt)} 196 -32)">${top}</g>`;
  out += top;
  out += gwheel(42, -15, 15, rot) + gwheel(176, -15, 15, rot + 30);
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${out}</g>`;
}
// くるまの ざひょう → がめん
const TP = (x, y, s, lx, ly) => [x + lx * s, y + ly * s];

// ---- プレスしき：うえから おりて くる いた（プレスばん）----
// u（0〜1）で 1かい：おりながら うしろへ ひらく → まえへ おして つぶす → あがって おくへ おしこむ
const PR = { S0: [212, -104], S1: [222, -73], L: 40 };
function pressState(u) {
  const dn = eio(prog(u, 0.12, 0.28)), sw = eio(prog(u, 0.42, 0.24)), up = eio(prog(u, 0.68, 0.24));
  const f = dn - up, hx = lerp(PR.S0[0], PR.S1[0], f), hy = lerp(PR.S0[1], PR.S1[1], f);
  const ang = u < 0.41 ? lerp(120, 35, eio(clamp((dn - 0.3) / 0.7))) : lerp(35, 120, sw);
  return { hx, hy, ang, dn, sw, up, tip: pol(hx, hy, PR.L, ang) };
}
function pressMech(u, { hi = 0 } = {}) {
  const st = pressState(u), [tx, ty] = st.tip;
  let o = `<path d="M209 -112L225 -68" stroke="${GT.steel}" stroke-width="3.4" stroke-linecap="round"/>`;
  if (hi > 0) o += pline([[st.hx, st.hy], [tx, ty]], 8.5, GT.hi, `opacity="${f1(0.85 * clamp(hi))}"`);
  o += pline([[st.hx, st.hy], [tx, ty]], 5.2, GT.pressD) + pline([[st.hx, st.hy], [tx, ty]], 3.4, GT.press);
  o += `<circle cx="${f1(st.hx)}" cy="${f1(st.hy)}" r="3.6" fill="${GT.steel}" stroke="${GT.ink}" stroke-width="0.7"/>`;
  return o;
}
// プレスしきの ふくろ（n こ）。u に あわせて：なげこまれる → つぶされる → おくへ。fin(j)：さいごの いち [x, y, w, h]（なければ きえる）
const PILE = [[233, -38.5], [245.5, -38.5], [251, -50], [239, -50], [226, -39], [246, -61]];
function pressBags(u, n, seed, fin = null, { toss = true } = {}) {
  let o = '';
  const st = pressState(u);
  for (let j = 0; j < n; j++) {
    const [lx, ly] = PILE[j % PILE.length], ci = Math.floor(rnd(seed * 7 + j, 2) * 5);
    // なげこむ（まえの しゅうきの おわり〜この しゅうきの はじめ）
    const k0 = toss ? prog(u, 0.0 + j * 0.015, 0.1) : 1;
    if (k0 <= 0) continue;
    let x = lerp(300, lx, eo(k0)), y = lerp(-74, ly, k0) - Math.sin(k0 * Math.PI) * 26, r = 6, sx = 1, sy = 1, cell = 0;
    // つぶす：いたの まえ（ひだり）へ よせられて ぺちゃんこ
    const cx = 206 + (j % 3) * 4.2, cy = -37 - Math.floor(j / 3) * 6.5 - (j % 2);
    if (st.sw > 0) { x = lerp(x, cx, st.sw); y = lerp(y, cy, st.sw); sx = lerp(1, 0.62, st.sw); sy = lerp(1, 0.62, st.sw); }
    if (st.up > 0) {
      if (fin) { const [fx, fy] = fin(j); x = lerp(cx, fx, st.up); y = lerp(cy, fy, st.up); cell = st.up; }
      else { x = lerp(cx, 188 - (j % 3) * 5, st.up); y = lerp(cy, -62 - Math.floor(j / 3) * 9, st.up); }
    }
    if (cell > 0 && fin) { const [, , fw, fh] = fin(j); o += bagBlob(x, y, r, ci, sx, sy, 1 - prog(cell, 0.55, 0.4)) + bagCell(x, y, fw, fh, fin(j)[4] ?? ci, prog(cell, 0.45, 0.4)); }
    else o += bagBlob(x, y, r, ci, sx, sy, fin ? 1 : 1 - prog(st.up, 0.75, 0.25));
  }
  return o;
}

// ---- かいてんばんしき：くるっと まわる いた ＋ おしこむ いた ----
const RO = { c: [238, -54], r: 19, H: [226, -110], L: 40 };
function rotaryState(u) {
  const th = 20 + 360 * u;                                  // かいてんばんの むき（とけいまわり）
  const ps = eio(prog(u, 0.56, 0.16)) - eio(prog(u, 0.8, 0.16));
  return { th, ps, pang: lerp(88, 128, ps) };
}
function rotaryMech(u, { hi = 0, hi2 = 0 } = {}) {
  const st = rotaryState(u), [cx, cy] = RO.c, tip = pol(cx, cy, RO.r, st.th), ptip = pol(RO.H[0], RO.H[1], RO.L, st.pang);
  let o = `<circle cx="${cx}" cy="${cy}" r="${RO.r}" fill="none" stroke="${GT.steel}" stroke-width="0.8" stroke-dasharray="2.4 2.4"/>`;
  if (hi2 > 0) o += pline([RO.H, ptip], 8.5, GT.hi, `opacity="${f1(0.85 * clamp(hi2))}"`);
  o += pline([RO.H, ptip], 5, GT.pushD) + pline([RO.H, ptip], 3.2, GT.push) + `<circle cx="${RO.H[0]}" cy="${RO.H[1]}" r="3.2" fill="${GT.steel}" stroke="${GT.ink}" stroke-width="0.7"/>`;
  if (hi > 0) o += pline([RO.c, tip], 8.5, GT.hi, `opacity="${f1(0.85 * clamp(hi))}"`);
  o += pline([RO.c, tip], 5.2, GT.pressD) + pline([RO.c, tip], 3.4, GT.press) + `<circle cx="${cx}" cy="${cy}" r="4.2" fill="${GT.steel}" stroke="${GT.ink}" stroke-width="0.7"/>`;
  return o;
}
function rotaryBags(u, n, seed) {
  let o = '';
  const st = rotaryState(u), [cx, cy] = RO.c;
  for (let j = 0; j < n; j++) {
    const ci = Math.floor(rnd(seed * 5 + j, 3) * 5), a0 = 64 + j * 30, rr = 15.5;      // ゆかの うえで まつ ところ（かくど）
    const k0 = prog(u, j * 0.02, 0.1);
    if (k0 <= 0) continue;
    const [wx, wy] = pol(cx, cy, rr, a0);
    let x = lerp(300, wx, eo(k0)), y = lerp(-70, wy, k0) - Math.sin(k0 * Math.PI) * 22, sc = 1, op = 1;
    const lead = 14, aEnd = 208 - j * 14;
    if (st.th + lead > a0) { const a = Math.min(st.th + lead, aEnd); [x, y] = pol(cx, cy, rr, a); }
    if (st.th + lead >= aEnd) {
      const [ex, ey] = pol(cx, cy, rr, aEnd), pk = eio(prog(u, 0.56, 0.16));
      x = lerp(ex, 190 - j * 5, pk); y = lerp(ey, -66 - j * 7, pk); sc = lerp(1, 0.7, pk); op = 1 - prog(u, 0.86, 0.1);
    }
    o += bagBlob(x, y, 5.5, ci, sc, sc, op);
  }
  return o;
}

// さぎょうする ひと（ひだりむき）。x, y：あしもと。s：おおきさ（せの たかさ 84s）。arm：うでの かくど（ど。0＝まえ〈ひだり〉へ すいへい、マイナスで うえ）
function worker(x, y, s, { arm = 30, walk = 0, hat = GT.uniD } = {}) {
  const P = (px, py) => [x + px * s, y + py * s];
  const hip = P(0, -40), sh = P(-1, -66), hd = P(-2, -76), hand = [sh[0] - Math.cos(rad(arm)) * 24 * s, sh[1] + Math.sin(rad(arm)) * 24 * s];
  const lg = Math.sin(walk) * 8;
  let o = pline([hip, P(-4 - lg, -20), P(-3 - lg * 1.4, 0)], 7.5 * s, GT.uniD) + pline([hip, P(3 + lg, -20), P(4 + lg * 1.4, 0)], 7.5 * s, GT.uni);
  o += `<ellipse cx="${f1(x + (-6 - lg * 1.4) * s)}" cy="${f1(y - 1.5 * s)}" rx="${f1(6 * s)}" ry="${f1(3 * s)}" fill="${GT.ink}"/><ellipse cx="${f1(x + (1 + lg * 1.4) * s)}" cy="${f1(y - 1.5 * s)}" rx="${f1(6 * s)}" ry="${f1(3 * s)}" fill="${GT.ink}"/>`;
  o += pline([hip, sh], 15 * s, GT.uni);
  o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(8 * s)}" fill="${GT.skin}" stroke="${GT.ink}" stroke-width="${f1(0.4 * s)}"/>`;
  o += `<path d="M${f1(hd[0] - 8.4 * s)} ${f1(hd[1] - 2 * s)}a${f1(8.4 * s)} ${f1(8.4 * s)} 0 0 1 ${f1(16.8 * s)} 0Z" fill="${hat}"/><rect x="${f1(hd[0] - 14 * s)}" y="${f1(hd[1] - 3.4 * s)}" width="${f1(10 * s)}" height="${f1(2.6 * s)}" rx="${f1(1.3 * s)}" fill="${hat}"/>`;
  o += `<circle cx="${f1(hd[0] - 4 * s)}" cy="${f1(hd[1] + 1.2 * s)}" r="${f1(1.1 * s)}" fill="${GT.ink}"/><path d="M${f1(hd[0] - 6 * s)} ${f1(hd[1] + 4.6 * s)}q${f1(2 * s)} ${f1(1.4 * s)} ${f1(4 * s)} 0" fill="none" stroke="${GT.ink}" stroke-width="${f1(0.6 * s)}" stroke-linecap="round"/>`;
  o += pline([sh, hand], 5.6 * s, GT.uni) + `<circle cx="${f1(hand[0])}" cy="${f1(hand[1])}" r="${f1(3.6 * s)}" fill="#fff" stroke="${GT.ink}" stroke-width="${f1(0.4 * s)}"/>`;
  return { svg: o, hand };
}
// まちの けしき
const ghouse = (x, y, s, roof, wall = '#f4ead8') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})"><rect x="-60" y="-80" width="120" height="80" fill="${wall}"/><path d="M -78 -76 L 0 -140 L 78 -76 Z" fill="${roof}"/><rect x="-16" y="-44" width="32" height="44" fill="#8a6442"/><rect x="26" y="-64" width="22" height="20" fill="#bfe0f2"/></g>`;
function townBg(gy = 770, scroll = 0) {
  let o = `<linearGradient id="gtsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="1920" height="1080" fill="url(#gtsky)"/>`;
  o += cloud(wrapX(300 + scroll * 0.04, 2400) - 240, 170, 1.0, '#fff', 0.92) + cloud(wrapX(1380 + scroll * 0.04, 2400) - 240, 230, 0.8, '#fff', 0.92);
  for (let i = 0; i < 8; i++) {
    const x = wrapX(i * 300 + 60 + scroll * 0.5, 2400) - 240;
    o += i % 4 === 2 ? tree(x, gy, 1.5, '#8cc48a') : ghouse(x, gy, 1.5 + rnd(i, 5) * 0.25, ['#c98a78', '#d9a25f', '#b98f6a', '#9fb3c4'][i % 4]);
  }
  o += `<rect x="0" y="${gy - 10}" width="1920" height="20" fill="#cfc6b0"/><rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="#d9d2c0"/><rect x="0" y="${gy}" width="1920" height="8" fill="#bfb69e"/>`;
  for (let i = 0; i < 9; i++) { const x = wrapX(i * 250 + scroll, 2250) - 260; o += `<rect x="${f1(x)}" y="${gy + 66}" width="130" height="14" rx="7" fill="#fff" opacity="0.85"/>`; }
  return o;
}

const OPTS = [['①', 'はこの なかで ごみを もやして ちいさく'], ['②', 'はこが なかで ふくらんで おおきく なる'], ['③', 'いたで ごみを つぶして ぎゅっと つめる']];

// 1. つかみ：ふくろを ポイッ、ポイッ。なんじっけんぶん いれても、くちは すぐ からっぽ
const HK = { x: 420, y: 770, s: 4.0 };
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    const { y, s } = HK, arr = eo(prog(t, 0.1, 1.5));
    const x = lerp(2000, HK.x, arr), rot = -deg((2000 - x) / (15 * s));
    let out = townBg(y);
    // ごみおきば（みぎ）。なげる たびに へる
    const tT = Math.max(c0 + 0.3, 1.8), per = 0.66, tEnd = c3 - 0.2, nMax = Math.floor((tEnd - tT) / per);
    const kNow = Math.min(nMax, Math.floor((t - tT) / per)), fr = t < tT ? 0 : kNow >= nMax ? 1 : (t - tT) / per - kNow;
    const [ox, oy] = TP(x, y, s, 254, -46);
    const left = 13 - Math.floor(11 * clamp((kNow + 1) / Math.max(1, nMax)));
    for (let i = 12; i >= 0; i--) {
      if (i >= left) continue;
      const row = i % 3 === 2 ? 1 : 0, bx = 1742 + ((i * 53) % 160), by = y - 26 - row * 40;
      out += bagBlob(bx, by, 30, i * 3 + 1);
    }
    out += gtruck(x, y, s, { rot, hiHop: win(t, cueF(2, 0.5), c3 - 0.2, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)), hiBody: 0 });
    // さぎょうする ひと（くるまの あとから あるいて くる。くちから はなれて なげる）
    const wx = lerp(2440, 1640, arr), throwing = t > tT && kNow < nMax, REL = 0.32;
    const arm = throwing ? (fr < REL ? lerp(70, -35, eo(fr / REL)) : lerp(-35, 70, eio(clamp((fr - REL) / 0.6)))) : 62;
    const W = worker(wx, y, s, { arm, walk: arr < 1 ? t * 9 : 0 });
    out += W.svg;
    // てに もった ふくろ → とんで いく ふくろ
    if (throwing && fr < REL) out += bagBlob(W.hand[0] - 8, W.hand[1] + 26, 28, kNow * 2);
    if (t > tT) for (let k = Math.max(0, kNow - 1); k <= Math.min(kNow, nMax - 1); k++) {
      const u = (t - (tT + (k + REL) * per)) / 0.5;
      if (u < 0 || u > 1) continue;
      const hx = wx - 86, hy = y - 300, bx = lerp(hx, ox, u), by = lerp(hy, oy, u) - Math.sin(u * Math.PI) * 60;
      out += bagBlob(bx, by, 28 * (1 - 0.25 * prog(u, 0.8, 0.2)), k * 2, 1, 1, 1 - prog(u, 0.88, 0.12));
    }
    // ポイッ
    if (throwing && t < c2 && fr >= REL && fr < 0.9) out += g(text(0, 0, 'ポイッ', { size: 54, w: 900, fill: C.redUi, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), { x: 1590 + (kNow % 2) * 70, y: 330 - (kNow % 3) * 30, o: 1 - prog(fr, 0.65, 0.25), s: lerp(0.8, 1.1, eo(clamp((fr - REL) / 0.2))) });
    // なんじっけんぶんも ／ くちは すぐ からっぽ
    out += lab(900, 196, 'なんじっけんぶんも！', win(t, c2 + 0.2, c3 - 0.2, 0.3), { col: C.ink, size: 50 });
    out += tag(ox - 30, oy - 10, 1500, 250, 'くちは すぐ からっぽ', win(t, cueF(2, 0.5), c3 - 0.2, 0.3), { col: C.redUi, size: 46 });
    const [qx, qy] = TP(x, y, s, 133, -73);
    out += pop(bigQ(190), t, c3 + 0.8, qx, qy);
    out += lab(qx, qy - 190, 'この はこに ぜんぶ？', prog(t, c3 + 1.2, 0.3), { col: GT.bodyD, size: 46 });
    // こどもたち（おうちの まどから みて いる）
    out += wipe('hkw', 200, 560, 150, kidShow('S', t, 142, 686, { s: 0.44, start: 0.5, n: 0, bubble: false, look: [8, -2] }) + kidShow('B', t, 266, 686, { s: 0.44, start: 0.7, n: 1, bubble: false, look: [8, -2] }));
    out += lab(200, 742, 'おうちの まどから', prog(t, 1.0, 0.3), { col: C.accent, size: 30 });
    out += talkBubble('B', 330, 330, 270, 686 - (KID_HEAD.B[0] + 10) * 0.44, 46);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 210);
      const l1 = 'ごみしゅうしゅうしゃは、どうして', sz = fit(l1, 1640, 104, 900);
      out += g(`<text x="0" y="0" font-size="${sz}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${GT.bodyD}">ごみしゅうしゅうしゃ</tspan>は、どうして</text>`, { x: 960, y: 370, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="${sz}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ごみを たくさん つめるの？</text>`, { x: 960, y: 520, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      // ちいさな くるまが ひだりへ
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) {
        const bs = 2.1, by = 930, bx = lerp(1420, 300, prog(t, tt0 + 1.5, 4.4));
        out += g(`<rect x="160" y="${by}" width="1600" height="10" rx="5" fill="${GT.gndD}"/>` + gtruck(bx, by, bs, { rot: -deg((1420 - bx) / (15 * bs)) }), { o: bo });
      }
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして たくさん つめるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(gtruck(-170, 60, 1.3, {}) + text(0, -150, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1690, 330);
    out += kidShow('B', t, 1770, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 600, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. くるまの つくり：くちは ちいさく、はこは おおきい
const PT = { x: 330, y: 760, s: 5.0 };
SCENES.push({
  id: 'parts',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const { x, y, s } = PT;
    let out = paperBg() + `<rect x="0" y="${y}" width="1920" height="${1080 - y}" fill="${GT.gnd}"/><rect x="0" y="${y}" width="1920" height="6" fill="${GT.gndD}"/>`;
    const cutK = prog(t, c2 - 0.3, 0.6), pulse = 0.7 + 0.3 * Math.sin(t * 6);
    // なかを みせる（N10）
    const Tc = 2.6, t0 = c2 + 0.5, k = Math.max(0, Math.floor((t - t0) / Tc)), u = t < t0 ? 0 : (t - t0) / Tc - k, kk = Math.min(k, 4), uu = k > 4 ? 0.999 : u;
    const base = 3, sh = eio(prog(uu, 0.68, 0.24));
    const fin = j => [BX1 - WC / 2 - WC * (1 - 1) , BTOP + RH * (j + 0.5), WC - 1, RH - 1, colCi(base + kk, j)];
    const stack = `<g transform="translate(${f1(-WC * sh)} 0)">${stackSvg(base + kk)}</g>`;
    const exterior = gtruck(x, y, s, { hiHop: win(t, c1 + 0.1, cueF(1, 0.45), 0.3) * pulse, hiBody: win(t, cueF(1, 0.4), c2 - 0.4, 0.3) * pulse });
    const cutaway = gtruck(x, y, s, { cut: true, px: platePx(base + kk) - WC * sh, stack, mech: pressMech(uu) + (t >= t0 && k <= 4 ? pressBags(uu, 6, kk, fin) : '') });
    out += g(exterior, { o: 1 - cutK }) + g(cutaway, { o: cutK });
    // なまえ
    const P = (lx, ly) => TP(x, y, s, lx, ly);
    const [ax, ay] = P(32, -100), [bx, by] = P(133, -114), [hx, hy] = P(246, -76);
    out += tag(ax, ay, 400, 150, 'うんてんせき', win(t, cueF(0, 0.1), c1 - 0.2, 0.3), { col: C.ink, size: 46 });
    out += tag(bx, by + 6, 1000, 110, 'ごみを ためる はこ', win(t, cueF(0, 0.3), c1 - 0.2, 0.3), { col: GT.bodyD, size: 46 });
    out += tag(hx, hy, 1640, 190, 'ごみを いれる くち', win(t, cueF(0, 0.72), c1 - 0.2, 0.3), { col: GT.hopD, size: 46 });
    // くちは ちいさい ／ はこは おおきい
    const k1 = win(t, c1 + 0.1, c2 - 0.4, 0.3), k2 = win(t, cueF(1, 0.4), c2 - 0.4, 0.3);
    out += tag(hx + 6, hy + 60, 1660, 250, 'ちいさい', k1, { col: C.redUi, size: 56 });
    out += tag(bx, by + 60, 990, 130, 'ずっと おおきい', k2, { col: GT.bodyD, size: 56 });
    const eg = 'ある くるまでは、くち 0.6、はこ 4.3 りっぽうメートル';
    out += g(text(0, 0, eg, { size: 38, w: 700, fill: C.muted }), { x: 960, y: 806, o: k2 });
    // おくへ おくりこむ
    const k3 = prog(t, c2 + 0.4, 0.4);
    const [m1x, m1y] = P(250, -70), [m2x, m2y] = P(150, -70);
    out += g(arrow2(m1x + 150, m1y - 240, m2x + 60, m2y - 240, C.accent, 18), { o: k3 });
    out += lab((m1x + m2x) / 2 + 105, m1y - 310, 'おくへ おくりこむ', k3, { col: C.accent, size: 48 });
    return out + topBadge();
  },
});

// ホッパの アップ（まるかどの まどの なかに、くるまの ざひょうで かく）。まんなかは くるまの (225, -73)
function hopperCard(id, cx, cy, s, inner, { w = 500, h = 600, ncol = 3, shift = 0, stroke = C.line } = {}) {
  let a = `<rect x="140" y="-114" width="60" height="82" fill="${GT.inside}"/>` + `<g transform="translate(${f1(-shift)} 0)">${stackSvg(ncol + 3, BX1, 0)}</g>`;
  a += `<path d="${HOPPATH}" fill="${GT.inside}"/>` + inner;
  a += `<path d="M120 -114H222L258 -56M258 -34V-32H120" fill="none" stroke="${GT.hopD}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M120 -114H200M120 -32H200" stroke="${GT.bodyD}" stroke-width="2.4"/>`;
  return `<clipPath id="${id}"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="28"/></clipPath><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="28" fill="#eef3f5" filter="url(#shadow)"/>` +
    `<g clip-path="url(#${id})"><g transform="translate(${f1(cx - 229 * s)} ${f1(cy + 73 * s)}) scale(${s})">${a}</g></g><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="28" fill="none" stroke="${stroke}" stroke-width="6"/>` +
    g(`<rect x="0" y="-24" width="206" height="48" rx="24" fill="#fff" stroke="${GT.bodyD}" stroke-width="3"/>` + text(103, 2, '← はこの おく', { size: 28, w: 900, fill: GT.bodyD }), { x: cx - w / 2 + 14, y: cy + h / 2 - 38 });
}
const HC = (cx, cy, s, lx, ly) => [cx + (lx - 229) * s, cy + (ly + 73) * s];

// 4. くちの なかの いた：くるっと まわる ／ うえから おりて くる
const PS = { lx: 400, rx: 1520, cy: 500, s: 6.3, Tr: 3.6, Tp: 3.8 };
SCENES.push({
  id: 'press',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const tC = cueF(0, 0.55), aO = 1 - prog(t, tC - 0.3, 0.5), bO = prog(t, tC - 0.1, 0.5);
    if (aO > 0) {
      // くるまの くちを さす
      const x = 330, y = 760, s = 5.0, u = (t / 3.4) % 1;
      let a = `<rect x="0" y="${y}" width="1920" height="${1080 - y}" fill="${GT.gnd}"/><rect x="0" y="${y}" width="1920" height="6" fill="${GT.gndD}"/>`;
      a += gtruck(x, y, s, { cut: true, ncol: 7, mech: pressMech(u, { hi: 0.6 + 0.4 * Math.sin(t * 6) }) + pressBags(u, 5, 3) });
      const [hx, hy] = TP(x, y, s, 229, -73);
      a += `<circle cx="${hx}" cy="${hy}" r="${250 + Math.sin(t * 5) * 8}" fill="none" stroke="${C.red}" stroke-width="10" opacity="${prog(t, 0.5, 0.3)}"/>`;
      a += tag(hx - 150, hy - 200, 900, 150, 'くちの なかの いた', prog(t, c0 + 0.5, 0.3), { col: C.red, size: 54 });
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      const { lx, rx, cy, s, Tr, Tp } = PS;
      const focus = t < c1 - 0.2 ? 0 : t < c2 - 0.2 ? 1 : t < cueE(2) + 0.3 ? 2 : 0;
      const dimL = focus === 2 ? 0.4 : 1, dimR = focus === 1 ? 0.4 : 1;
      const ur = ((t - c1) / Tr % 1 + 1) % 1, up = ((t - c2) / Tp % 1 + 1) % 1, kr = Math.floor((t - c1) / Tr), kp = Math.floor((t - c2) / Tp);
      const pulse = 0.6 + 0.4 * Math.sin(t * 6);
      let b = '';
      // ひだり：かいてんばん
      const rs = rotaryState(ur);
      let L = hopperCard('psl', lx, cy, s, rotaryMech(ur, { hi: focus === 1 && t < cueF(1, 0.5) ? pulse : 0, hi2: focus === 1 && t >= cueF(1, 0.5) ? pulse : 0 }) + rotaryBags(ur, 3, kr + 20), { stroke: focus === 1 ? C.ochre : C.line });
      const [rcx, rcy] = HC(lx, cy, s, RO.c[0], RO.c[1]);
      L += arcArrow(rcx, rcy, RO.r * s + 22, 30, 150, GT.pressD, 12);
      L += pop(badge('① くるっと まわる いた', { fill: GT.pressD, size: 44, pad: 34 }), t, tC + 0.2, lx, 152);
      if (focus === 1) {
        const [ax, ay] = HC(lx, cy, s, ...pol(RO.c[0], RO.c[1], RO.r * 0.8, rs.th)), [px2, py2] = HC(lx, cy, s, ...pol(RO.H[0], RO.H[1], RO.L * 0.5, rs.pang));
        L += tag(ax, ay, 960, cy + 150, 'かきこむ', prog(t, cueF(1, 0.2), 0.3), { col: GT.pressD, size: 46 });
        L += tag(px2, py2, 960, cy - 170, 'おくへ おしこむ', prog(t, cueF(1, 0.55), 0.3), { col: GT.pushD, size: 44 });
      }
      b += g(L, { o: dimL });
      // みぎ：プレス
      const ps = pressState(up);
      let R = hopperCard('psr', rx, cy, s, pressMech(up, { hi: focus === 2 ? pulse : 0 }) + pressBags(up, 5, kp + 40), { stroke: focus === 2 ? C.ochre : C.line });
      R += pop(badge('② うえから おりて くる いた', { fill: GT.pressD, size: 40, pad: 30 }), t, tC + 0.5, rx, 152);
      if (focus === 2) {
        R += lab(960, cy - 110, 'そこに おしつける', prog(t, cueF(2, 0.3), 0.3), { col: GT.pressD, size: 42 });
        R += lab(960, cy + 20, 'つぶす', prog(t, cueF(2, 0.5), 0.3), { col: C.red, size: 50 });
        R += lab(960, cy + 150, 'おくへ おしこむ', prog(t, cueF(2, 0.68), 0.3), { col: C.accent, size: 42 });
        R += g(arrow2(960, cy - 62, 960, cy - 30, C.muted, 9), { o: prog(t, cueF(2, 0.5), 0.3) }) + g(arrow2(960, cy + 68, 960, cy + 100, C.muted, 9), { o: prog(t, cueF(2, 0.68), 0.3) });
        // つぶす しゅんかん
        if (ps.sw > 0.5 && ps.up < 0.3) { const [bx, by] = HC(rx, cy, s, 236, -100); R += g(text(0, 0, 'ぎゅっ', { size: 60, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), { x: bx + 60, y: by, s: lerp(0.8, 1.1, ps.sw) }); }
      }
      b += g(R, { o: dimR });
      out += g(b, { o: bO });
      out += kidShow('K', t, 1030, 850, { s: 0.85, start: c3 - 0.5, n: 0, side: 'left' });
    }
    return out + topBadge();
  },
});

// 5. おくの いた（はいしゅつばん）が ふんばる → 2まいの いたに はさまれて ぎゅっ
const SQ = { x: 130, y: 800, s: 5.2, Tc: 3.4, t0: 0.6, base: 1, max: 9 };
function sqState(t) {
  const { Tc, t0, base, max } = SQ;
  let k = Math.floor((t - t0) / Tc), u = (t - t0) / Tc - k;
  if (t < t0) { k = 0; u = 0; }
  if (k >= max) { k = max; u = 0; }
  return { k, u, ncol: base + k, st: pressState(u), sh: eio(prog(u, 0.68, 0.24)) };
}
SCENES.push({
  id: 'squeeze',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
    const { x, y, s } = SQ, q = sqState(t), pulse = 0.65 + 0.35 * Math.sin(t * 6);
    let out = paperBg() + `<rect x="0" y="${y}" width="1920" height="${1080 - y}" fill="${GT.gnd}"/><rect x="0" y="${y}" width="1920" height="6" fill="${GT.gndD}"/>`;
    const pxl = platePx(q.ncol) - WC * q.sh;
    const fin = j => [BX1 - WC / 2, BTOP + RH * (j + 0.5), WC - 1, RH - 1, colCi(q.ncol, j)];
    const stack = `<g transform="translate(${f1(-WC * q.sh)} 0)">${stackSvg(q.ncol)}</g>`;
    const active = q.k < SQ.max && t >= SQ.t0;
    const hiP = Math.max(win(t, c1 + 0.2, c2 - 0.2, 0.3), win(t, c4 + 0.3, c5, 0.3)) * pulse, hiR = win(t, c4 + 0.3, c5, 0.3) * pulse;
    out += gtruck(x, y, s, { cut: true, px: pxl, stack, hiPlate: hiP, mech: pressMech(q.u, { hi: hiR }) + (active ? pressBags(q.u, 6, q.k + 60, fin) : '') });
    const P = (lx, ly) => TP(x, y, s, lx, ly);
    const [ppx, ppy] = P(pxl + 3, BTOP), [pmx, pmy] = P(pxl, -72);
    // なまえ
    out += tag(ppx, ppy + 6, clamp(ppx - 40, 760, 1500), 150, 'はいしゅつばん', win(t, cueF(1, 0.55), c3 - 0.2, 0.3), { col: GT.plateD, size: 50 });
    out += lab(clamp(ppx - 300, 560, 1500), 150, 'おくの いた', win(t, c1 + 0.3, cueF(1, 0.5), 0.3), { col: GT.plateD, size: 50 });
    // おす ⇔ ふんばる（つぶして いる あいだ）
    const pressing = q.st.sw > 0.05 && q.st.up < 0.95 ? Math.min(1, q.st.sw * 2) * (1 - q.st.up) : 0;
    const fO = win(t, c2 + 0.2, c4 - 0.1, 0.3);
    if (fO > 0) {
      const [sx, sy] = P(262, -62);
      out += g(arrow2(sx + 190, sy, sx + 40, sy, GT.pressD, 18) + ctext(sx + 120, sy - 50, 'おす', { size: 48, w: 900, fill: GT.pressD }), { o: fO * (0.35 + 0.65 * pressing) });
      out += g(arrow2(pmx - 190, pmy + 120, pmx - 30, pmy + 120, GT.plateD, 16), { x: Math.sin(t * 40) * 3 * pressing, o: fO * (0.35 + 0.65 * pressing) });
      out += lab(pmx - 150, pmy + 190, 'ふんばる', fO * prog(t, cueF(2, 0.45), 0.3), { col: GT.plateD, size: 46 });
    }
    // まけないぞ！ → すこしずつ さがる
    const mO = win(t, c3 + 0.1, c4 - 0.1, 0.3);
    if (mO > 0) {
      out += g(burst(0, 0, 'まけないぞ！', t, c3 + 0.1, { col: GT.plateD, size: 40, shake: 3 * pressing }), { x: pmx - 190, y: pmy - 130, o: mO });
      const k2 = prog(t, cueF(3, 0.5), 0.3);
      out += g(arrow2(ppx + 10, 150, ppx - 150, 150, C.accent, 16), { o: mO * k2 });
      out += lab(ppx + 250, 150, 'すこしずつ さがる', mO * k2, { col: C.accent, size: 44 });
    }
    // はさまれて ぎゅっ
    const gO = prog(t, c4 + 0.3, 0.3);
    if (gO > 0 && t < c5 + 3) {
      const [tx2, ty2] = P(PR.S0[0], PR.S0[1]);
      out += tag(ppx, ppy + 6, ppx - 60, 150, 'まえの いた', gO, { col: GT.plateD, size: 46 });
      out += tag(tx2 + 4, ty2 + 30, 1650, 300, 'うしろの いた', gO, { col: GT.pressD, size: 46 });
      const [mx, my] = P((pxl + 6 + BX1) / 2, -72);
      out += burst(mx, my, 'ぎゅっ', t, cueF(4, 0.72), { col: C.red, size: 76 });
      out += lab(ppx + 310, 150, 'すきまが つぶれる', win(t, cueF(4, 0.5), 1e9, 0.3), { col: C.ink, size: 44 });
    }
    out += kidShow('S', t, 1740, 850, { s: 0.56, start: c5 - 0.8, n: 0, bubble: false, look: [-7, -3] });
    out += talkBubble('S', 1670, 470, 1736, 850 - (KID_HEAD.S[0] + 12) * 0.56, 42);
    return out + topBadge();
  },
});

// 6. せいそうこうじょうで：うしろの くちを あげて、はいしゅつばんが おしだす
const PL = { x: 480, y: 640, s: 3.6, ncol: 12 };
SCENES.push({
  id: 'plant',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), D = sceneDur(NOW.i);
    let out = '';
    const aO = 1 - prog(t, c1 - 0.7, 0.5), bO = prog(t, c1 - 0.5, 0.5);
    if (aO > 0) {
      // こうじょうへ むかう
      const gy = 770, s = 2.6, x = lerp(1500, 620, eo(prog(t, 0, c1 - 0.6)));
      let a = `<linearGradient id="plsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="1920" height="1080" fill="url(#plsky)"/>` + cloud(1300, 200, 1, '#fff', 0.9) + cloud(700, 150, 0.7, '#fff', 0.9);
      // こうじょう（ひだり）
      a += `<rect x="330" y="150" width="70" height="620" fill="#e9e4d8" stroke="#bdb6a4" stroke-width="4"/><rect x="330" y="150" width="70" height="26" fill="${C.redUi}"/><rect x="330" y="200" width="70" height="26" fill="${C.redUi}"/>`;
      a += `<rect x="-20" y="380" width="620" height="390" fill="#dfe6ea" stroke="#aab4ba" stroke-width="4"/><rect x="-20" y="380" width="620" height="40" fill="#aab4ba"/>`;
      a += `<rect x="360" y="560" width="200" height="210" rx="8" fill="#5d666b"/><rect x="60" y="470" width="90" height="70" fill="#bfe0f2"/><rect x="190" y="470" width="90" height="70" fill="#bfe0f2"/>`;
      a += lab(270, 320, 'せいそうこうじょう', prog(t, cueF(0, 0.45), 0.3), { col: C.ink, size: 50 });
      a += `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="#d9d2c0"/><rect x="0" y="${gy}" width="1920" height="8" fill="#bfb69e"/>`;
      a += gtruck(x, gy, s, { rot: -deg((1500 - x) / (15 * s)) });
      a += lab(x + 133 * s, gy - 114 * s - 60, 'いっぱい！', prog(t, c0 + 0.3, 0.3), { col: GT.bodyD, size: 46 });
      a += lab(1340, 330, 'ごみを もやす こうじょう', win(t, cueF(0, 0.4), c1 - 0.6, 0.3), { col: C.redUi, size: 44 });
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      const { x, y, s, ncol } = PL, ex = 1180;
      let b = `<rect width="1920" height="1080" fill="#e7ebee"/>`;
      for (let i = 0; i < 6; i++) b += `<rect x="${80 + i * 340}" y="0" width="26" height="${y}" fill="#d5dbdf"/>`;
      b += `<rect x="0" y="96" width="1920" height="30" fill="#c9d0d5"/>`;
      // ごみバンカ（みぎの ふかい あな）と プラットホーム（ゆか）
      const tP = c2 + 2.0, dur = 5.0, S = ncol * WC + 2, p = prog(t, tP, dur), shift = S * eio(p);
      const nOut = clamp((shift - WC * 0.5) / WC, 0, ncol);
      b += `<rect x="${ex}" y="${y}" width="${1920 - ex}" height="${1080 - y}" fill="#59636a"/>`;
      // たまった ごみ
      const hh = 150 + nOut * 9;
      let heap = `<path d="M${ex} 1080V${y + 250 - hh * 0.3}Q${ex + 240} ${y + 250 - hh} ${ex + 520} ${y + 250 - hh * 0.6}T1920 ${y + 250 - hh * 0.5}V1080Z" fill="#c9cfc6"/>`;
      for (let i = 0; i < 40; i++) { const hx = ex + 20 + rnd(i, 1) * 700, hy = y + 250 - hh * (0.25 + 0.6 * Math.sin((hx - ex) / 740 * Math.PI)) + rnd(i, 2) * 200; heap += bagCell(hx, hy + 30, 44, 34, Math.floor(rnd(i, 3) * 5), 0.95); }
      b += heap;
      b += `<rect x="0" y="${y}" width="${ex}" height="${1080 - y}" fill="#cfd4d6"/><rect x="0" y="${y}" width="${ex}" height="8" fill="#aeb5b9"/><rect x="${ex - 14}" y="${y - 22}" width="14" height="30" rx="3" fill="${C.yellow}" stroke="${GT.ink}" stroke-width="3"/>`;
      // くるま：うしろを あけて、はいしゅつばんで おしだす
      const tail = 62 * eio(prog(t, c1 + 0.5, 2.4));
      const pxl = platePx(ncol) + shift;
      let stack = '';
      for (let j = 0; j < ncol; j++) {
        const d = (ncol - j - 0.5) * WC, pj = eioInv(clamp(d / S, 0, 1)), tc = tP + pj * dur, dt = t - tc;
        for (let i = 0; i < ROWS; i++) {
          let cx = BX1 - (ncol - j) * WC + WC / 2 + shift, cy = BTOP + RH * (i + 0.5), op = 1;
          if (dt > 0) { const d2 = Math.max(0, dt - (ROWS - 1 - i) * 0.03); cx = BX1 + WC * 0.5 + 16 * dt + rnd(j * 6 + i, 8) * 8 * dt; cy += 150 * d2 * d2 + 4 * d2; op = 1 - prog(cy, 30, 20); }
          if (op > 0) stack += bagCell(cx, cy, WC - 1, RH - 1, colCi(j, i), op);
        }
      }
      b += gtruck(x, y, s, { cut: true, px: pxl, stack, tail, hiPlate: win(t, c2 + 0.4, tP + dur, 0.3) * (0.6 + 0.4 * Math.sin(t * 6)) });
      const P = (lx, ly) => TP(x, y, s, lx, ly);
      const lO = win(t, c1 + 0.4, c2 - 0.2, 0.3);
      b += g(arrow2(1620, 410, 1670, 280, C.accent, 18), { o: lO });
      b += lab(1670, 480, 'うしろの くちが あがる', lO, { col: C.accent, size: 36 });
      b += lab(1670, 570, 'はこの うしろが ひらく', win(t, cueF(1, 0.6), c2 - 0.2, 0.3), { col: GT.bodyD, size: 36 });
      const [ppx, ppy] = P(pxl + 3, BTOP);
      b += tag(ppx, ppy + 6, 246, 190, 'ふんばって いた いた', win(t, c2 + 0.4, 1e9, 0.3), { col: GT.plateD, size: 38 });
      const [ax, ay] = P(pxl - 44, -72);
      b += g(arrow2(ax, ay + 70, ax + 140, ay + 70, GT.plateD, 18), { o: win(t, tP - 0.2, tP + dur + 0.6, 0.3) });
      b += burst(1730, 470, 'ぐいーっ', t, tP + 0.2, { col: GT.plateD, size: 54, end: tP + dur + 0.3 });
      b += lab(246, 300, 'こんどは おしだす', win(t, tP + 0.6, 1e9, 0.3), { col: GT.plateD, size: 40 });
      b += lab(1560, y + 60, 'ごみを ためる ところ', prog(t, c1 + 0.2, 0.3), { col: C.ink, size: 36 });
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 7. むかしは だいはちぐるま
// だいはちぐるま（ひだりへ ひく）。x, y：くるまの した。s：おおきさ。rot：くるまの かいてん、walk：あるく
function daihachi(x, y, s, { rot = 0, walk = 0, person = true } = {}) {
  const P = (px, py) => [x + px * s, y + py * s];
  let o = '';
  // つみに（ごみの やま）
  o += `<path d="M${f1(x - 32 * s)} ${f1(y - 36 * s)}Q${f1(x - 26 * s)} ${f1(y - 62 * s)} ${f1(x - 6 * s)} ${f1(y - 60 * s)}Q${f1(x + 6 * s)} ${f1(y - 72 * s)} ${f1(x + 18 * s)} ${f1(y - 58 * s)}Q${f1(x + 30 * s)} ${f1(y - 54 * s)} ${f1(x + 30 * s)} ${f1(y - 36 * s)}Z" fill="#b9b39c" stroke="${GT.ink}" stroke-width="${f1(0.5 * s)}" stroke-linejoin="round"/>`;
  [[-20, -44, '#d9cfa8'], [-6, -52, '#a9b79a'], [8, -46, '#c9a98a'], [18, -42, '#d9cfa8'], [-12, -40, '#c9a98a'], [2, -60, '#d9cfa8']].forEach(([px, py, c]) => { o += `<rect x="${f1(x + (px - 4) * s)}" y="${f1(y + (py - 3) * s)}" width="${f1(8 * s)}" height="${f1(6 * s)}" rx="${f1(1.5 * s)}" fill="${c}" stroke="${GT.ink}" stroke-width="${f1(0.3 * s)}"/>`; });
  // だい と ひく ぼう
  o += `<rect x="${f1(x - 36 * s)}" y="${f1(y - 37 * s)}" width="${f1(68 * s)}" height="${f1(6 * s)}" rx="${f1(1.5 * s)}" fill="${GT.wood}" stroke="${GT.ink}" stroke-width="${f1(0.5 * s)}"/>`;
  o += pline([P(-36, -34), P(-86, -40)], 3.4 * s, GT.woodD) + pline([P(-86, -44), P(-86, -36)], 3 * s, GT.woodD);
  // くるま
  const [cx, cy] = P(0, -20), r = 20 * s; let sp = '';
  for (let i = 0; i < 10; i++) { const [ax, ay] = pol(cx, cy, r * 0.92, rot + i * 36); sp += `M${f1(cx)} ${f1(cy)}L${f1(ax)} ${f1(ay)}`; }
  o += `<path d="${sp}" stroke="${GT.woodD}" stroke-width="${f1(1.6 * s)}"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.93)}" fill="none" stroke="${GT.woodD}" stroke-width="${f1(3.4 * s)}"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.2)}" fill="${GT.wood}" stroke="${GT.ink}" stroke-width="${f1(0.5 * s)}"/>`;
  // ひく ひと（ひだりむき、まえかがみ）
  if (person) {
    const hip = P(-64, -34), sh = P(-74, -56), hd = P(-79, -65), lg = Math.sin(walk) * 9;
    o += pline([hip, P(-60 - lg, -17), P(-58 - lg * 1.5, 0)], 6.4 * s, '#4f565b') + pline([hip, P(-68 + lg, -17), P(-70 + lg * 1.5, 0)], 6.4 * s, '#6a7379');
    o += pline([hip, sh], 12 * s, '#8b8f8a') + pline([sh, P(-80, -44), P(-86, -40)], 4.6 * s, GT.skin);
    o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(7 * s)}" fill="${GT.skin}" stroke="${GT.ink}" stroke-width="${f1(0.4 * s)}"/><path d="M${f1(hd[0] - 9 * s)} ${f1(hd[1] - 2.6 * s)}L${f1(hd[0])} ${f1(hd[1] - 10 * s)}L${f1(hd[0] + 9 * s)} ${f1(hd[1] - 2.6 * s)}Z" fill="#d9c58f" stroke="${GT.ink}" stroke-width="${f1(0.4 * s)}" stroke-linejoin="round"/>`;
    o += `<circle cx="${f1(hd[0] - 3.4 * s)}" cy="${f1(hd[1] + 1 * s)}" r="${f1(1 * s)}" fill="${GT.ink}"/>`;
  }
  return o;
}
// むかしの じどうしゃ（はいいろの ちいさな トラック。ひだりむき）
function oldTruck(x, y, s, rot = 0) {
  let o = `<rect x="2" y="-30" width="150" height="7" rx="2" fill="#6f777c" stroke="${GT.ink}" stroke-width="0.8"/>`;
  o += `<path d="M2 -24V-52q0 -6 6 -8l14 -3l6 -19h30v58Z" fill="#aab0b3" stroke="${GT.ink}" stroke-width="0.8" stroke-linejoin="round"/><path d="M30 -64l4 -14h20v14Z" fill="${GT.glass}" stroke="${GT.ink}" stroke-width="0.8" stroke-linejoin="round"/><rect x="1" y="-48" width="5" height="7" rx="2" fill="#f8e08a" stroke="${GT.ink}" stroke-width="0.5"/>`;
  o += `<path d="M66 -72Q84 -94 104 -84Q124 -96 146 -72Z" fill="#b9b39c" stroke="${GT.ink}" stroke-width="0.6"/>`;
  o += `<rect x="62" y="-74" width="90" height="44" rx="2" fill="#8f979b" stroke="${GT.ink}" stroke-width="0.8"/><path d="M84 -74V-30M106 -74V-30M128 -74V-30" stroke="#737b80" stroke-width="1.2"/>`;
  o += gwheel(30, -13, 13, rot) + gwheel(122, -13, 13, rot + 30);
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${o}</g>`;
}
const binCan = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -58h44l-4 58h-36Z" fill="#8fb7c9" stroke="${GT.ink}" stroke-width="2.4" stroke-linejoin="round"/><rect x="-27" y="-68" width="54" height="12" rx="5" fill="#6f9fb4" stroke="${GT.ink}" stroke-width="2.4"/><rect x="-8" y="-76" width="16" height="9" rx="3" fill="#6f9fb4" stroke="${GT.ink}" stroke-width="2.4"/></g>`;
SCENES.push({
  id: 'old',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = '';
    const aO = 1 - prog(t, c1 - 0.6, 0.5), bO = prog(t, c1 - 0.4, 0.5);
    if (aO > 0) {
      const gy = 760, s = 5.0, v = 150, scroll = v * t, cx = 1080;
      let a = `<rect width="1920" height="1080" fill="#f3ead6"/>`;
      for (let i = 0; i < 7; i++) { const hx = wrapX(i * 380 + scroll * 0.5, 2660) - 300; a += ghouse(hx, gy, 1.7, ['#8a7a66', '#9a8468', '#7f7462'][i % 3], ['#e9dcc0', '#e3d3b4', '#eadfc8'][i % 3]); }
      a += `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="#d8caa8"/><rect x="0" y="${gy}" width="1920" height="8" fill="#bfae86"/>`;
      for (let i = 0; i < 12; i++) { const px = wrapX(i * 190 + scroll, 2280) - 200; a += `<ellipse cx="${f1(px)}" cy="${gy + 40 + (i % 3) * 22}" rx="26" ry="5" fill="#c4b48c"/>`; }
      a += daihachi(cx, gy, s, { rot: -deg(scroll / (20 * s)), walk: t * 7 });
      a += pop(badge('1960ねんの とうきょう', { fill: C.ochre, size: 46, pad: 40 }), t, c0 + 0.2, 1380, 150);
      a += tag(cx + 20, gy - 40 * s, 1500, 320, 'だいはちぐるま', prog(t, cueF(0, 0.3), 0.3), { col: GT.woodD, size: 50 });
      a += tag(cx - 76 * s, gy - 70 * s, 400, 300, 'ひとが ひく', prog(t, cueF(0, 0.5), 0.3), { col: C.ink, size: 48 });
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      let b = paperBg();
      const k2 = prog(t, cueF(1, 0.35), 0.4);
      // ひだり：だいはちぐるま
      b += g(card(720, 520) + `<rect x="-330" y="130" width="660" height="10" rx="5" fill="${GT.gndD}"/>` + daihachi(90, 130, 3.0, { rot: 20, walk: 0.6 }) + g(badge('1960ねん', { fill: C.ochre, size: 46, pad: 36 }), { x: 0, y: -200 }) + ctext(0, 200, 'だいはちぐるま', { size: 46, w: 900, fill: GT.woodD }), { x: 470, y: 480, o: 1 - 0.45 * k2 });
      b += g(arrow2(860, 480, 1020, 480, C.muted, 22), { o: k2 });
      // みぎ：じどうしゃ
      const tx = lerp(260, -250, eo(prog(t, cueF(1, 0.35), 1.2)));
      b += g(card(720, 520) + `<clipPath id="oldc"><rect x="-350" y="-250" width="700" height="500" rx="24"/></clipPath><g clip-path="url(#oldc)"><rect x="-330" y="130" width="660" height="10" rx="5" fill="${GT.gndD}"/>` + oldTruck(tx, 130, 2.6, -deg((260 - tx) / (13 * 2.6))) + binCan(250, 130, 1.3) + `</g>` + g(badge('1961ねん〜', { fill: C.accent, size: 46, pad: 36 }), { x: 0, y: -200 }) + ctext(0, 200, 'じどうしゃに', { size: 46, w: 900, fill: C.ink }), { x: 1450, y: 480, o: k2, s: lerp(0.94, 1, eo(k2)) });
      b += lab(960, 130, 'とうきょうでは', prog(t, c1 + 0.1, 0.3), { col: C.ink, size: 44 });
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 8. つぶすから：でんちや スプレーかんは まぜない
const battery = (x, y, s = 1, r = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})"><rect x="-9" y="-4" width="18" height="8" rx="1.6" fill="#3a3d40" stroke="${GT.ink}" stroke-width="0.6"/><rect x="-9" y="-4" width="6" height="8" rx="1.6" fill="#e0a52e" stroke="${GT.ink}" stroke-width="0.6"/><rect x="9" y="-1.6" width="1.8" height="3.2" fill="#9aa3a8" stroke="${GT.ink}" stroke-width="0.4"/></g>`;
const sprayCan = (x, y, s = 1, r = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})"><rect x="-4.5" y="-9" width="9" height="18" rx="1.6" fill="#7fb7d9" stroke="${GT.ink}" stroke-width="0.6"/><rect x="-4.5" y="-3" width="9" height="6" fill="#fff" opacity="0.8"/><path d="M-3.5 -9q3.5 -3.6 7 0Z" fill="#c9ced1" stroke="${GT.ink}" stroke-width="0.5"/><rect x="-1.6" y="-13.4" width="3.2" height="2.6" rx="0.6" fill="${C.red}" stroke="${GT.ink}" stroke-width="0.4"/></g>`;
const flame = (x, y, s = 1, t = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * (1 + 0.06 * Math.sin(t * 17)))} ${f1(s * (1 + 0.1 * Math.sin(t * 13 + 1)))})"><path d="M0 0c-14 0 -18 -14 -10 -24c2 8 6 8 6 2c0 -8 6 -14 12 -20c-2 10 10 14 8 26c-2 10 -8 16 -16 16Z" fill="#f08a2e" stroke="#c9541c" stroke-width="1.2" stroke-linejoin="round"/><path d="M2 -2c-6 0 -8 -6 -4 -12c2 4 6 2 6 -2c4 4 6 14 -2 14Z" fill="#f8d64a"/></g>`;
const spark = (x, y, r, o = 1) => { let d = ''; for (let i = 0; i < 16; i++) { const [px, py] = pol(x, y, i % 2 ? r * 0.45 : r, i * 22.5); d += `${i ? 'L' : 'M'}${f1(px)} ${f1(py)}`; } return `<path d="${d}Z" fill="#fff36b" stroke="#f08a2e" stroke-width="${f1(r * 0.08)}" stroke-linejoin="round" opacity="${f1(o)}"/>`; };
const adultHand = (x, y, r = 0, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})"><rect x="-34" y="-190" width="68" height="120" rx="10" fill="${GT.uni}"/><path d="M-30 -80Q-36 -20 -18 0Q0 14 18 0Q36 -20 30 -80Z" fill="${GT.skin}" stroke="${GT.skinD}" stroke-width="5" stroke-linejoin="round"/></g>`;
SCENES.push({
  id: 'fire',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const cx = 400, cy = 500, s = 6.3, Tp = 3.4;
    // c1 までは ふつうに うごく。c1 から：でんちと スプレーかんが まざった ふくろを つぶす → ひが でる
    const sp = t >= c1 - 0.2;
    const u = sp ? Math.min((t - (c1 - 0.2)) / 4.2, 0.66) : (t / Tp) % 1, k = Math.floor(t / Tp);
    const st = pressState(u);
    let inner = pressMech(u, { hi: sp ? 0 : 0.5 + 0.5 * Math.sin(t * 6) }) + pressBags(u, 5, sp ? 99 : k + 80);
    let bat = null, can = null, fl = 0;
    if (sp) {
      const k0 = prog(u, 0.02, 0.1), k1 = prog(u, 0.05, 0.1);
      const bx = lerp(lerp(300, 240, eo(k0)), 213, st.sw), by = lerp(lerp(-70, -38, k0) - Math.sin(k0 * Math.PI) * 24, -44, st.sw);
      const sx2 = lerp(lerp(300, 251, eo(k1)), 209, st.sw), sy2 = lerp(lerp(-70, -47, k1) - Math.sin(k1 * Math.PI) * 24, -56, st.sw);
      if (k0 > 0) inner += battery(bx, by, 1, lerp(10, -30, st.sw));
      if (k1 > 0) inner += sprayCan(sx2, sy2, 1, lerp(80, 30, st.sw));
      bat = HC(cx, cy, s, bx, by); can = HC(cx, cy, s, sx2, sy2);
      fl = prog(t, cueF(1, 0.62), 0.6);
      if (st.sw > 0.85 && fl < 1) inner += spark(211, -50, 9 + 3 * Math.sin(t * 40), 1 - fl * 0.5);
      if (fl > 0) inner += flame(210, -52, 0.5 + 0.5 * fl, t) + flame(218, -46, 0.3 + 0.3 * fl, t + 1);
    }
    out += hopperCard('frc', cx, cy, s, inner, { stroke: sp && fl > 0 ? C.red : C.line });
    out += pop(badge('つよい ちからで つぶす', { fill: GT.pressD, size: 44, pad: 34 }), t, c0 + 0.2, cx, 152);
    if (sp && bat && st.sw < 0.4) {
      out += tag(bat[0], bat[1], 900, 660, 'でんち', prog(t, cueF(1, 0.05), 0.3) * (1 - prog(st.sw, 0.2, 0.2)), { col: C.ink, size: 48 });
      out += tag(can[0], can[1], 960, 520, 'スプレーかん', prog(t, cueF(1, 0.25), 0.3) * (1 - prog(st.sw, 0.2, 0.2)), { col: C.blueUi, size: 48 });
    }
    // みぎ
    const aO = win(t, c0 + 0.4, c1 - 0.3, 0.3);
    out += g(g(warnIcon(1.5), { x: 0, y: -90 }) + ctext(0, 50, 'きを つける ことも', { size: 56, w: 900, fill: C.ink }), { x: 1360, y: 470, o: aO });
    const bO = win(t, cueF(1, 0.6), c2 - 0.2, 0.3);
    out += g(burst(0, 0, 'ひが でる ことが ある', t, cueF(1, 0.62), { col: C.red, size: 50 }), { x: 1370, y: 330, o: bO });
    out += g(battery(-170, 0, 7, -12) + sprayCan(130, -10, 7, 8) + ctext(-170, 110, 'でんち', { size: 44, w: 900 }) + ctext(130, 110, 'スプレーかん', { size: 44, w: 900 }), { x: 1380, y: 560, o: bO });
    const dO = prog(t, c2 - 0.1, 0.4);
    if (dO > 0) {
      // まぜない ／ おとなが きまりどおりに
      let d = card(820, 300) + bagBlob(-250, 10, 92, 1) + battery(-268, 30, 4.2, -20) + sprayCan(-226, 24, 4.2, 14) + g(batsu(52), { x: -160, y: -66, o: prog(t, c2 + 0.9, 0.25), s: lerp(1.5, 1, eo(prog(t, c2 + 0.9, 0.3))) });
      d += text(-110, -30, 'ふつうの ごみに', { size: 50, w: 900, anchor: 'start' }) + text(-110, 44, 'まぜない', { size: 60, w: 900, fill: C.red, anchor: 'start' });
      out += g(d, { x: 1390, y: 300, o: dO, s: lerp(0.94, 1, eo(dO)) });
      const eO = prog(t, cueF(2, 0.45), 0.4), hy = lerp(-150, -60, eo(prog(t, cueF(2, 0.5), 0.8)));
      let e = card(820, 330);
      e += `<clipPath id="frd"><rect x="-400" y="-160" width="800" height="320" rx="24"/></clipPath><g clip-path="url(#frd)">` + adultHand(-250, hy + 40, 0, 0.95) + battery(-250, hy + 62, 4, 0) +
        `<path d="M-372 50h244l-16 100h-212Z" fill="#dfe9dc" stroke="${C.accent}" stroke-width="6" stroke-linejoin="round"/>` + ctext(-250, 104, 'きまった ところ', { size: 28, w: 900, fill: C.accent }) + `</g>`;
      e += text(-110, -50, 'おとなが', { size: 50, w: 900, anchor: 'start' }) + text(-110, 28, 'まちの きまりどおりに', { size: 46, w: 900, fill: C.accent, anchor: 'start' }) + g(okIcon(), { x: 320, y: 104, s: 1.5 });
      out += g(e, { x: 1390, y: 640, o: eO, s: lerp(0.94, 1, eo(eO)) });
    }
    return out + topBadge();
  },
});

// 9. 正解 と みてみよう
const kidFace = (s = 1, hair = CH.hairB) => `<g transform="scale(${s})"><circle cx="0" cy="-70" r="62" fill="${CH.skin}"/><path d="M -62 -74 A 62 62 0 0 1 62 -74 Q 30 -108 0 -100 Q -34 -108 -62 -74 Z" fill="${hair}"/><circle cx="-22" cy="-66" r="7" fill="${CH.hairB}"/><circle cx="22" cy="-66" r="7" fill="${CH.hairB}"/><path d="M -14 -40 Q 0 -30 14 -40" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['うしろの いたが つぶして おしこむ', GT.pressD], ['おくの いたが ふんばる', GT.plateD], ['ぎゅっと つまる', C.accent]], t, 960, 660, { start: 2.6, step: 0.9, size: 34, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'はなれた ところから、おとなと いっしょに みる', C.ink, c1],
        [okIcon(), 'いたは くるっと まわる？ うえから おりる？', C.ink, c2],
        [warnIcon(0.5), 'さぎょうちゅうの くるまの うしろに ちかづかない', C.red, c3],
        [warnIcon(0.5), 'くちに てや ものを いれない', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 124); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#eef6f1') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/><rect x="-270" y="96" width="540" height="64" fill="${GT.gnd}"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        // おうちの まどから（ひだり）、くるまは とおく（みぎ）
        let q = `<rect x="-270" y="-200" width="230" height="296" fill="#f4ead8"/><path d="M-270 -200H-20L-270 -270Z" fill="#c98a78"/><rect x="-236" y="-150" width="170" height="150" rx="8" fill="#bfe0f2" stroke="#8a6442" stroke-width="10"/>`;
        q += `<clipPath id="lkw"><rect x="-231" y="-145" width="160" height="140" rx="4"/></clipPath><g clip-path="url(#lkw)">` + g(kidFace(0.9, '#5a4636'), { x: -186, y: 28 }) + g(kidFace(0.7), { x: -110, y: 30 }) + `</g>`;
        q += gtruck(20, 96, 0.92, {});
        q += g(arrow2(-20, -200, 120, -200, C.accent, 9) + arrow2(-20, -200, -30, -200, C.accent, 9), {}) + ctext(60, -238, 'はなれて', { size: 34, w: 900, fill: C.accent });
        p += g(clip('lk1', q) + ctext(0, 212, 'おとなと いっしょに', { size: 42, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const ur = (t / 3.2) % 1, up = (t / 3.4) % 1, hs = 2.9;
        const mini = (id, ox, inner) => `<clipPath id="${id}"><rect x="${ox - 118}" y="-250" width="236" height="290" rx="18"/></clipPath><rect x="${ox - 118}" y="-250" width="236" height="290" rx="18" fill="#fff" stroke="${C.line}" stroke-width="5"/><g clip-path="url(#${id})"><g transform="translate(${ox - 226 * hs} ${-105 + 73 * hs}) scale(${hs})"><path d="${HOPPATH}" fill="${GT.inside}"/>${inner}<path d="M180 -114H222L258 -56M258 -34V-32H180" fill="none" stroke="${GT.hopD}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g></g>`;
        let q = mini('lk2a', -134, rotaryMech(ur) + rotaryBags(ur, 2, 5)) + mini('lk2b', 134, pressMech(up) + pressBags(up, 3, 7));
        q += ctext(-134, 82, 'くるっと？', { size: 36, w: 900, fill: GT.pressD }) + ctext(134, 82, 'うえから？', { size: 36, w: 900, fill: GT.pressD });
        p += g(`<rect x="-270" y="-270" width="540" height="430" rx="20" fill="#eef6f1"/>` + q + ctext(0, 212, 'くる まえに よそう', { size: 42, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const u = (t / 3.4) % 1;
        let q = gtruck(-520, 96, 2.3, { cut: false });
        q += `<rect x="70" y="-200" width="200" height="296" fill="${C.red}" opacity="${0.16 + 0.08 * Math.sin(t * 5)}"/><path d="M70 -200V96" stroke="${C.red}" stroke-width="6" stroke-dasharray="16 12"/>`;
        q += g(batsu(54), { x: 170, y: -60, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) });
        p += g(clip('lk3', q) + ctext(0, 212, 'うしろに ちかづかない', { size: 42, w: 900, fill: C.red }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        let q = gtruck(-1110, 250, 4.6, { cut: false });
        q += `<g transform="translate(${190 - Math.sin(t * 3) * 10} ${-80}) rotate(-62)">` + `<rect x="-22" y="-160" width="44" height="180" rx="22" fill="${CH.skin}" stroke="${GT.skinD}" stroke-width="5"/>` + `</g>`;
        q += g(batsu(56), { x: 150, y: -170, o: prog(t, c4 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.6, 0.3))) });
        p += g(clip('lk4', q) + ctext(0, 212, 'てや ものを いれない', { size: 42, w: 900, fill: C.red }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「ごみしゅうしゅうしゃは、どうして ごみを たくさん つめるの？」へ';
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
