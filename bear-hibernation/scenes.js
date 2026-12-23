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
const TOPIC = 'クマ';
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
// ---------- クマ の道具 ----------
const BR = { fur: '#b07a48', furDk: '#8f5f35', snout: '#e6c79c', nose: '#3a2a20', black: '#4a403c', blackDk: '#322a27', earth: '#8d6e52', earthDk: '#77593f', cave: '#4b392d', snow: '#ffffff', sky: '#cfe3f2', org: '#f08a24', urea: '#f2c53d', pee: '#f5d94e', kid: '#c0685f' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const qmark = (x, y, sz, r, o, col = C.ochre) => g(text(0, 0, '？', { size: sz, w: 900, fill: col, extra: `stroke="#fff" stroke-width="16" paint-order="stroke"` }), { x, y, r, o });
const lab = (x, y, s, col = C.ink, size = 36) => ctext(x, y, s, { size, w: 900, fill: col });
// ---- ねている クマ（げんてん＝じめんの まんなか。はば 550、たかさ 215。あたまは ひだり）----
function bearSleep(t, { col = BR.fur, dk = BR.furDk, crescent = false, zzz = true } = {}) {
  const br = 1 + Math.sin(t * 1.3) * 0.025;
  let s = `<circle cx="236" cy="-112" r="22" fill="${dk}"/>`;
  s += `<ellipse cx="30" cy="-104" rx="212" ry="${F1(104 * br)}" fill="${col}"/>`;
  s += `<ellipse cx="172" cy="-58" rx="92" ry="58" fill="${dk}"/><ellipse cx="238" cy="-18" rx="44" ry="18" fill="${dk}"/>`;
  if (crescent) s += `<path d="M -92 -60 Q -60 -10 -10 -22" fill="none" stroke="#f4efe6" stroke-width="16" stroke-linecap="round"/>`;
  s += `<ellipse cx="-118" cy="-18" rx="74" ry="22" fill="${dk}"/>`;
  s += `<circle cx="-228" cy="-128" r="30" fill="${col}"/><circle cx="-228" cy="-128" r="15" fill="${dk}"/><circle cx="-128" cy="-140" r="30" fill="${col}"/><circle cx="-128" cy="-140" r="15" fill="${dk}"/>`;
  s += `<ellipse cx="-172" cy="-74" rx="96" ry="74" fill="${col}"/>`;
  s += `<ellipse cx="-236" cy="-48" rx="50" ry="36" fill="${BR.snout}"/><ellipse cx="-272" cy="-58" rx="16" ry="12" fill="${BR.nose}"/>`;
  s += `<path d="M -206 -84 q 15 13 30 0" fill="none" stroke="${BR.nose}" stroke-width="7" stroke-linecap="round"/><path d="M -252 -34 q 12 8 24 0" fill="none" stroke="${BR.nose}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<circle cx="-150" cy="-52" r="15" fill="#f1a48f" opacity="0.6"/>`;
  if (zzz) for (let i = 0; i < 3; i++) { const ph = ((t * 0.45 + i / 3) % 1); s += g(text(0, 0, 'Z', { size: 34 + i * 12, w: 900, fill: '#fff' }), { x: -250 - ph * 30 + i * 40, y: -170 - ph * 90 - i * 30, o: Math.sin(ph * Math.PI) * 0.9 }); }
  return s;
}
// クマの かお（げんてん＝かおの まんなか）
const bearFace = (col = BR.fur, dk = BR.furDk, sleep = false) => `<circle cx="-70" cy="-66" r="34" fill="${col}"/><circle cx="-70" cy="-66" r="17" fill="${dk}"/><circle cx="70" cy="-66" r="34" fill="${col}"/><circle cx="70" cy="-66" r="17" fill="${dk}"/><circle r="92" fill="${col}"/>` +
  `<ellipse cx="0" cy="30" rx="44" ry="34" fill="${BR.snout}"/><ellipse cx="0" cy="14" rx="17" ry="12" fill="${BR.nose}"/><path d="M -14 40 q 14 12 28 0" fill="none" stroke="${BR.nose}" stroke-width="6" stroke-linecap="round"/>` +
  (sleep ? `<path d="M -50 -14 q 14 12 28 0 M 22 -14 q 14 12 28 0" fill="none" stroke="${BR.nose}" stroke-width="7" stroke-linecap="round"/>` : `<circle cx="-36" cy="-14" r="10" fill="${BR.nose}"/><circle cx="36" cy="-14" r="10" fill="${BR.nose}"/>`);
// ---- ふゆの やまと あな（surf: ゆきの たかさ、cav: あなの だえん）----
function denBg(t, { surf = 250, cx = 900, cy = 566, rx = 520, ry = 250, snow = true } = {}) {
  let s = `<rect width="1920" height="1080" fill="${BR.sky}"/>`;
  [[250, 0.8], [1250, 0.7], [1700, 0.9]].forEach(([x, k]) => { s += `<g transform="translate(${x} ${surf + 6}) scale(${k})"><rect x="-8" y="-40" width="16" height="40" fill="#7a5a3a"/><path d="M 0 -170 L 58 -40 L -58 -40 Z" fill="#5d8f6e"/><path d="M 0 -170 L 30 -104 L -30 -104 Z" fill="#fff"/></g>`; });
  s += `<rect y="${surf + 40}" width="1920" height="${1080 - surf - 40}" fill="${BR.earth}"/>`;
  s += `<path d="M 0 ${surf + 10} Q 240 ${surf - 30} 480 ${surf + 6} T 960 ${surf} T 1440 ${surf + 8} T 1920 ${surf - 6} V ${surf + 62} Q 1500 ${surf + 44} 960 ${surf + 60} T 0 ${surf + 56} Z" fill="${BR.snow}"/>`;
  for (let i = 0; i < 9; i++) s += `<ellipse cx="${F1(rnd(i, 5) * 1920)}" cy="${F1(surf + 120 + rnd(i, 6) * (1080 - surf - 160))}" rx="${F1(20 + rnd(i, 7) * 30)}" ry="12" fill="${BR.earthDk}" opacity="0.5"/>`;
  // いりぐちの トンネル
  s += `<path d="M ${cx + rx - 150} ${cy - ry * 0.55} Q ${cx + rx + 40} ${cy - ry - 20} ${cx + rx + 130} ${surf + 40}" fill="none" stroke="${BR.cave}" stroke-width="110" stroke-linecap="round"/>`;
  s += `<ellipse cx="${cx + rx + 136}" cy="${surf + 36}" rx="80" ry="22" fill="${BR.cave}"/>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${BR.cave}"/><ellipse cx="${cx}" cy="${cy + ry - 26}" rx="${rx * 0.8}" ry="34" fill="#6a5340" opacity="0.8"/>`;
  if (snow) for (let i = 0; i < 26; i++) { const x = rnd(i, 1) * 1920 + Math.sin(t * 0.8 + i) * 18, y = ((rnd(i, 2) * (surf + 20) + t * (26 + rnd(i, 3) * 22)) % (surf + 20)); s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(4 + rnd(i, 4) * 4)}" fill="#fff" opacity="0.9"/>`; }
  return s;
}
// ---- こものの え ----
const toilet = () => `<g stroke="#8fa3b3" stroke-width="6" stroke-linejoin="round"><rect x="16" y="-128" width="56" height="86" rx="10" fill="#fff"/><rect x="-28" y="0" width="46" height="34" fill="#fff"/><path d="M -70 -48 H 30 Q 30 6 -20 6 Q -70 6 -70 -48 Z" fill="#fff"/><rect x="-76" y="-60" width="112" height="16" rx="8" fill="#e8eef3"/></g><circle cx="44" cy="-100" r="7" fill="#8fa3b3"/>`;
const fish = () => `<path d="M 40 0 L 84 -30 L 84 30 Z" fill="#5a9fd4"/><ellipse cx="-6" cy="0" rx="62" ry="32" fill="#6db3e6"/><circle cx="-38" cy="-8" r="7" fill="#1e1d19"/><path d="M -14 -20 Q 2 0 -14 20" fill="none" stroke="#3f7fb3" stroke-width="5"/>`;
const cup = () => `<path d="M -42 -52 H 42 L 32 56 H -32 Z" fill="#eaf6fd" stroke="#8fb9d6" stroke-width="6" stroke-linejoin="round"/><path d="M -38 -14 H 38 L 30 50 H -30 Z" fill="#6db8ec"/>`;
const drop = (col = '#4aa3e8') => `<path d="M 0 -34 C 22 -6 26 6 26 14 A 26 26 0 0 1 -26 14 C -26 6 -22 -6 0 -34 Z" fill="${col}"/><circle cx="-9" cy="10" r="6" fill="#fff" opacity="0.6"/>`;
const noCircle = (inner, crossO = 1) => `<circle r="84" fill="#fff"/>${inner}` + g(`<circle r="84" fill="none" stroke="${C.red}" stroke-width="12"/><line x1="-58" y1="-58" x2="58" y2="58" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/>`, { o: crossO });
const calendar = (str = '') => `<rect x="-46" y="-48" width="92" height="96" rx="12" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M -46 -22 V -36 A 12 12 0 0 1 -34 -48 H 34 A 12 12 0 0 1 46 -36 V -22 Z" fill="${C.red}"/><rect x="-26" y="-60" width="8" height="22" rx="4" fill="${C.ink}"/><rect x="18" y="-60" width="8" height="22" rx="4" fill="${C.ink}"/>` + (str ? ctext(0, 16, str, { size: 34, w: 900, fill: C.ink }) : `<g fill="${C.line}"><rect x="-30" y="-8" width="16" height="12" rx="3"/><rect x="-8" y="-8" width="16" height="12" rx="3"/><rect x="14" y="-8" width="16" height="12" rx="3"/><rect x="-30" y="14" width="16" height="12" rx="3"/><rect x="-8" y="14" width="16" height="12" rx="3"/><rect x="14" y="14" width="16" height="12" rx="3"/></g>`);
const heart = (col = C.red) => `<path d="M 0 34 C -60 -6 -44 -52 -18 -44 C -8 -41 -2 -34 0 -26 C 2 -34 8 -41 18 -44 C 44 -52 60 -6 0 34 Z" fill="${col}"/>`;
const kidney = () => `<path d="M 0 -62 C 52 -62 62 -10 42 32 C 26 62 -16 62 -22 30 C -24 16 -6 10 -6 0 C -6 -16 -26 -20 -26 -42 C -26 -56 -16 -62 0 -62 Z" fill="${BR.kid}" stroke="#8a3f38" stroke-width="6"/><path d="M -6 0 q -34 6 -40 60" fill="none" stroke="#e2b04a" stroke-width="9" stroke-linecap="round"/>`;
// たんぱくしつ（つながった ブロック）。n こ、k: 0 つながる … 1 ばらばら
const PCOL = ['#e8674f', '#f0a23a', '#58b368', '#4f9fd8', '#9a6fd0'];
function protein(n = 5, k = 0, seed = 0) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 62, dx = (rnd(i, seed + 1) - 0.5) * 90 * k, dy = (rnd(i, seed + 2) - 0.5) * 90 * k, r = (rnd(i, seed + 3) - 0.5) * 80 * k;
    if (i < n - 1 && k < 0.15) s += `<rect x="${F1(x + 20)}" y="-7" width="24" height="14" fill="${C.ink}" opacity="0.5"/>`;
    s += `<g transform="translate(${F1(x + dx)} ${F1(dy)}) rotate(${F1(r)})"><rect x="-25" y="-25" width="50" height="50" rx="12" fill="${PCOL[i % 5]}" stroke="#fff" stroke-width="4"/></g>`; }
  return s;
}
const ureaDot = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -40 L 35 -20 L 35 20 L 0 40 L -35 20 L -35 -20 Z" fill="${BR.urea}" stroke="#b98a12" stroke-width="6" stroke-linejoin="round"/><circle cx="-10" cy="-10" r="7" fill="#fff" opacity="0.7"/></g>`;
// ひと（げんてん＝あしもと）
const person = (t, sad = false) => `<rect x="-44" y="-170" width="88" height="120" rx="30" fill="#5aa7d8"/><rect x="-34" y="-60" width="28" height="60" rx="12" fill="#3f6f95"/><rect x="6" y="-60" width="28" height="60" rx="12" fill="#3f6f95"/>` +
  `<circle cx="0" cy="-222" r="58" fill="${sad ? '#ffcdb0' : '#ffd9b8'}"/><path d="M -60 -226 A 60 62 0 0 1 60 -226 Q 40 -262 0 -256 Q -40 -262 -60 -226 Z" fill="#5a3d2b"/>` +
  `<circle cx="-20" cy="-216" r="7" fill="#2b2118"/><circle cx="20" cy="-216" r="7" fill="#2b2118"/>` +
  (sad ? `<path d="M -16 -190 q 16 -12 32 0" fill="none" stroke="#2b2118" stroke-width="6" stroke-linecap="round"/><g transform="translate(${F1(72 + Math.sin(t * 6) * 4)} -250)">${g(drop('#7cc3f0'), { s: 0.5 })}</g><g transform="translate(${F1(-74 - Math.sin(t * 6) * 4)} -230)">${g(drop('#7cc3f0'), { s: 0.4 })}</g>` : `<path d="M -16 -196 q 16 12 32 0" fill="none" stroke="#2b2118" stroke-width="6" stroke-linecap="round"/>`);
const gauge = (x, y, str, k, col) => `<g transform="translate(${x} ${y})">` + text(-170, 2, str, { size: 38, w: 900, anchor: 'end', fill: C.ink }) + `<rect x="-150" y="-22" width="330" height="44" rx="22" fill="#fff" stroke="${C.line}" stroke-width="5"/><rect x="-146" y="-18" width="${F1(322 * k)}" height="36" rx="18" fill="${col}"/></g>`;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c2 = cue(2), c3 = cue(3);
    let out = denBg(t) + topBadge();
    out += g(bearSleep(t), { x: 880, y: 794, s: 1.05 });
    out += pop(badge('とうみん', { fill: C.accent, size: 60, pad: 46 }), t, mid(0, 0.72), 960, 130, { end: c2 - 0.2 });
    out += kidShow('B', t, 150, 840, { s: 0.6, start: cue(1) - 1.2, n: 0, look: [6, -2], side: 'right', end: c3 - 0.3 });
    // なんかげつも
    const m = win(t, c2 - 0.1, c3 - 0.1, 0.3);
    if (m > 0) { let a = '';
      for (let i = 0; i < 5; i++) a += pop(calendar(), t, c2 + 0.2 + i * 0.28, 700 + i * 130, 130);
      a += pop(lab(0, 0, 'なんかげつも…', '#fff', 56), t, c2 + 0.5, 900, 430);
      out += g(a, { o: m }); }
    // トイレは？
    const q = prog(t, c3 + 0.2, 0.4);
    if (q > 0) {
      const bx = 1180, by = 446;
      out += g(`<circle cx="${bx - 190}" cy="${by + 150}" r="16" fill="#fff"/><circle cx="${bx - 140}" cy="${by + 110}" r="26" fill="#fff"/><ellipse cx="${bx}" cy="${by}" rx="190" ry="130" fill="#fff"/>` + g(toilet(), { x: bx - 50, y: by + 46, s: 1.1 }), { o: q });
      out += qmark(bx + 90, by + Math.sin(t * 3) * 6, 130, 8, prog(t, mid(3, 0.5), 0.3));
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.accent}">とうみん</tspan>ちゅうの クマは、</text>`, { x: 960, y: 330, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="122" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.red}">トイレ</tspan>に いかないの？</text>`, { x: 960, y: 510, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(bearSleep(t, { zzz: false }), t, t0 + 1.8, 960, 830, { s: 0.7 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'とうみんちゅう、トイレは どうする？', { size: 60, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'ときどき あなの そとに でて、する'], ['②', 'はるまで、ずっと しない'], ['③', 'あなの なかで、する']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(`<circle r="130" fill="${BR.cave}"/>` + g(bearSleep(t, { zzz: false }), { x: 8, y: 50, s: 0.4 }), t, cue(0) + 0.6, 1680, 290);
    out += kidShow('S', t, 1720, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. たべない・のまない・トイレなし
SCENES.push({
  id: 'den',
  draw(t) {
    let out = denBg(t) + topBadge();
    out += g(bearSleep(t, { zzz: t < cue(1) }), { x: 880, y: 800, s: 0.92 });
    out += pop(badge('アラスカの クマ', { fill: C.accent, size: 46, pad: 38 }), t, cue(0) + 0.3, 760, 110, { end: cue(1) - 0.2 });
    out += pop(calendar('10'), t, mid(0, 0.35), 1050, 124, { end: cue(1) - 0.2 }) + pop(lab(0, 0, '〜', C.ink, 44), t, mid(0, 0.45), 1125, 130, { end: cue(1) - 0.2 }) + pop(calendar('11'), t, mid(0, 0.5), 1200, 124, { end: cue(1) - 0.2 }) + pop(lab(0, 0, 'がつに あなへ', C.ink, 42), t, mid(0, 0.6), 1420, 130, { end: cue(1) - 0.2 });
    out += pop(badge('なんかげつも', { fill: C.accent, size: 50, pad: 40 }), t, cue(1) + 0.3, 960, 120);
    const items = [[fish(), 'たべない', cue(1) + 0.9], [g(cup(), { s: 0.9 }), 'のまない', mid(1, 0.62)], [g(toilet(), { x: 0, y: 44, s: 0.9 }), 'トイレも なし', cue(2) + 0.6]];
    items.forEach(([ic, s, st], i) => {
      const x = 500 + i * 300;
      out += pop(noCircle(ic, prog(t, st + 0.5, 0.25)), t, st, x, 440) + pop(lab(0, 0, s, '#fff', 40), t, st + 0.5, x, 556);
    });
    out += kidShow('K', t, 1770, 850, { s: 0.62, start: cue(3) - 1.2, n: 0, side: 'left' });
    return out;
  },
});

// 4. おしっこの もとを つくりかえる
SCENES.push({
  id: 'recycle',
  draw(t) {
    const PX = 640, UX = 1100, TX = 1560, Y = 295;
    let out = `<rect width="1920" height="1080" fill="#fdf3e3"/>` + topBadge();
    // ひとが がまんしたら
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(person(t, t > mid(0, 0.5)), t, 0.4, 760, 760, { s: 1.6 });
      a += pop(noCircle(g(toilet(), { x: 0, y: 44, s: 0.9 })), t, cue(0) + 0.8, 1160, 380, { s: 1.2 });
      a += pop(badge('なんかげつも がまん…', { fill: C.ochre, size: 46, pad: 38 }), t, cue(0) + 1.2, 1160, 560);
      a += pop(badge('からだを こわす', { fill: C.red, size: 54, pad: 42 }), t, mid(0, 0.6), 1160, 680);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.2, 0.4);
    if (bO > 0) {
      const brk = eo(prog(t, mid(1, 0.25), 1.2)), re = eo(prog(t, mid(3, 0.55), 1.6));
      let b = '';
      // たんぱくしつ（こわれる → クマでは つくりなおす）
      b += g(protein(5, brk * (1 - re), 3), { x: PX, y: Y, s: 1.25 });
      b += pop(lab(0, 0, 'たんぱくしつ', C.ink, 44), t, cue(1) + 0.3, PX, Y - 130);
      b += g(lab(PX, Y + 110, 'こわれる', C.redUi, 40), { o: win(t, mid(1, 0.25), mid(3, 0.5), 0.3) });
      b += g(lab(PX, Y + 100, 'あたらしく つくる！', C.accent, 42), { o: prog(t, mid(3, 0.55) + 1.0, 0.3) });
      // にょうそ
      const uO = prog(t, mid(1, 0.5), 0.4);
      b += g(arrow2(PX + 200, Y, UX - 80, Y, C.ochre, 10), { o: uO });
      b += pop(ureaDot(1.3), t, mid(1, 0.55), UX, Y) + pop(lab(0, 0, 'にょうそ', '#8a6508', 46), t, mid(1, 0.65), UX, Y - 110);
      // ふつうは おしっこで そとへ
      const pO = prog(t, cue(2) + 0.2, 0.4), dim = 1 - 0.65 * prog(t, cue(3) + 0.3, 0.4);
      let pth = arrow2(UX + 80, Y, TX - 130, Y, C.ochre, 10) + g(toilet(), { x: TX, y: Y + 50, s: 1.2 }) + lab(TX, Y - 130, 'ふつうは おしっこで そとへ', C.blueUi, 34);
      b += g(pth, { o: pO * dim });
      b += pop(badge('たまると どく', { fill: '#7a4fa8', size: 40, pad: 30 }), t, mid(2, 0.6), UX, Y + 120, { end: cue(3) + 0.2 });
      b += g(cross(TX - 10, Y, 0.9), { o: prog(t, cue(3) + 0.5, 0.3) });
      // クマ：にょうそ → あたらしい たんぱくしつ
      const lk = prog(t, mid(3, 0.3), 1.4);
      if (lk > 0) {
        const d = `M ${UX} ${Y + 70} C ${UX} ${Y + 500} ${PX} ${Y + 500} ${PX} ${Y + 196}`;
        b += `<path d="${d}" pathLength="1" stroke-dasharray="${lk.toFixed(3)} 1" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round"/><path d="${d}" pathLength="1" stroke-dasharray="${lk.toFixed(3)} 1" fill="none" stroke="${C.accent}" stroke-width="14" stroke-linecap="round"/>`;
        if (lk >= 1) b += `<path d="M ${PX} ${Y + 150} L ${PX - 32} ${Y + 200} L ${PX + 32} ${Y + 200} Z" fill="${C.accent}"/>`;
        b += pop(`<circle r="135" fill="${BR.cave}"/>` + g(bearSleep(t), { x: 8, y: 52, s: 0.42 }), t, mid(3, 0.2), (PX + UX) / 2, Y + 305);
        b += pop(badge('クマは つくりかえる', { fill: C.accent, size: 44, pad: 34 }), t, mid(3, 0.6), (PX + UX) / 2, Y + 478);
      }
      // じんぞうは おやすみ
      const kO = prog(t, cue(6) - 0.2, 0.4);
      if (kO > 0) { let k = g(kidney(), { x: 0, y: 0, s: 1.5 }) + lab(0, 130, 'じんぞうは おやすみ', BR.kid, 40);
        for (let i = 0; i < 3; i++) { const ph = ((t * 0.5 + i / 3) % 1); k += g(text(0, 0, 'Z', { size: 36 + i * 10, w: 900, fill: C.blueUi }), { x: 80 + ph * 30 + i * 22, y: -70 - ph * 70 - i * 24, o: Math.sin(ph * Math.PI) }); }
        b += g(k, { x: TX - 40, y: Y + 330, o: kO }); }
      out += g(b, { o: bO });
    }
    out += kidShow('S', t, 150, 850, { s: 0.55, start: cue(5) - 1.2, n: 0, side: 'right', size: 40 });
    return out;
  },
});

// 5. みずを のまないのに つりあう
SCENES.push({
  id: 'water',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eaf4f0"/><rect y="800" width="1920" height="280" fill="#d5e7df"/>` + topBadge();
    out += pop(badge('1973ねん アメリカの けんきゅう', { fill: C.accent, size: 44, pad: 38 }), t, cue(0) + 0.3, 1060, 110);
    const up = eo(prog(t, cue(1) - 0.5, 0.6));
    [0, 1, 2].forEach(i => { out += pop(`<ellipse cx="0" cy="-10" rx="190" ry="34" fill="${BR.cave}" opacity="0.25"/>` + bearSleep(t + i, { zzz: up < 0.5 }), t, mid(0, 0.3) + i * 0.4, lerp(480 + i * 480, 420 + i * 250, up), lerp(560, 330, up), { s: lerp(0.62, 0.36, up) }); });
    out += pop(lab(0, 0, '3とうの クマ', C.ink, 50), t, mid(0, 0.45), lerp(960, 670, up), lerp(650, 400, up), { s: lerp(1, 0.8, up) });
    out += pop(calendar() + text(70, 4, 'やく 100にち', { size: 54, w: 900, fill: C.red, anchor: 'start' }), t, mid(0, 0.65), lerp(760, 1200, up), lerp(740, 300, up));
    if (up > 0) {
      const tilt = Math.sin(t * 1.6) * 1.6 * (1 - prog(t, mid(1, 0.75), 1.0) * 0.8);
      let b = pop(noCircle(g(cup(), { s: 0.9 })) + lab(0, 124, 'みずは のまない', C.red, 40), t, cue(1) + 0.4, 330, 600);
      // てんびん
      let sc = `<path d="M -40 170 L 0 0 L 40 170 Z" fill="${C.ochre}"/><rect x="-110" y="160" width="220" height="24" rx="12" fill="${C.ochre}"/>`;
      sc += `<g transform="rotate(${F1(tilt)})"><rect x="-360" y="-10" width="720" height="20" rx="10" fill="${C.ink}"/>` +
        [-1, 1].map(d => `<g transform="translate(${d * 330} 0)"><line x1="0" y1="0" x2="-70" y2="96" stroke="${C.ink}" stroke-width="5"/><line x1="0" y1="0" x2="70" y2="96" stroke="${C.ink}" stroke-width="5"/><path d="M -96 96 H 96 Q 80 140 0 140 Q -80 140 -96 96 Z" fill="#fff" stroke="${C.ink}" stroke-width="5"/>` +
          [-40, 0, 40].map(x => g(drop(), { x, y: 80, s: 0.8 })).join('') + `</g>`).join('') + `</g><circle r="16" fill="${C.ink}"/>`;
      b += pop(sc, t, cue(1) + 1.0, 1080, 560);
      b += pop(lab(0, 0, 'からだに はいる みず', C.blueUi, 36), t, mid(1, 0.45), 750, 760) + pop(lab(0, 0, 'からだから でる みず', C.blueUi, 36), t, mid(1, 0.55), 1410, 760);
      b += pop(badge('ほぼ ぴったり つりあう', { fill: C.accent, size: 46, pad: 38 }), t, mid(1, 0.72), 1080, 470);
      out += g(b, { o: up });
    }
    return out;
  },
});

// 6. からだは あったかい まま、しんぞうは ゆっくり
SCENES.push({
  id: 'heart',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${BR.cave}"/><ellipse cx="520" cy="770" rx="470" ry="60" fill="#6a5340"/>` + g(topBadge(true), {});
    // しんぞうの はやさ：55かい → 9かい（とうみんちゅう）
    const slow = prog(t, cue(1) + 1.0, 2.0), bps = lerp(55, 9, slow) / 60;
    const beat = Math.pow(Math.max(0, Math.sin(t * bps * Math.PI * 2)), 6);
    const slim = eo(prog(t, mid(3, 0.5), 2.0));
    out += g(bearSleep(t), { x: 540, y: 770, s: lerp(1.25, 1.08, slim) });
    out += g(heart(), { x: 600, y: 640, s: 1.1 + beat * 0.35, o: prog(t, cue(1) - 0.2, 0.4) });
    const cardAt = (i, st, inner, on) => pop((on ? `<rect x="-205" y="-135" width="410" height="270" rx="34" fill="none" stroke="${C.yellow}" stroke-width="8"/>` : '') + card(390, 250) + inner, t, st, 1240 + (i % 2) * 430, 300 + Math.floor(i / 2) * 290);
    const cur = curLine();
    // たいおん
    out += cardAt(0, cue(0) + 0.5, `<rect x="-146" y="-80" width="30" height="120" rx="15" fill="#fff" stroke="${C.ink}" stroke-width="5"/><rect x="-138" y="-40" width="14" height="80" fill="${C.red}"/><circle cx="-131" cy="56" r="28" fill="${C.red}" stroke="${C.ink}" stroke-width="5"/>` + lab(40, -62, 'たいおん', C.ink, 36) + lab(40, 2, '30〜36ど', C.red, 50) + lab(40, 66, 'あったかい', C.ochre, 38), cur === 0);
    // しんぞう
    out += cardAt(1, cue(1) + 0.3, g(heart(), { x: -125, y: -6, s: 1 + beat * 0.3 }) + lab(40, -74, 'しんぞう 1ぷんに', C.ink, 30) + lab(40, -22, '55かい', C.muted, 40) + g(arrow2(40, 4, 40, 34, C.ochre, 7), {}) + lab(40, 72, '9かいほど', C.red, 50), cur === 1);
    // いき
    out += cardAt(2, cue(2) + 0.2, g(`<path d="M -40 0 q 30 -26 60 0 q 30 26 60 0 M -40 34 q 30 -26 60 0 q 30 26 60 0" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round"/>`, { x: -140, y: -16, s: 0.75 }) + lab(40, -62, 'いき', C.ink, 36) + lab(40, 2, '1ぷんに', C.blueUi, 40) + lab(40, 62, '1かいほど', C.blueUi, 50), cur === 2);
    // たいじゅう
    out += cardAt(3, cue(3) + 0.3, g(bearFace(), { x: -122, y: 0, s: 0.52 }) + lab(40, -62, 'はるまでに', C.ink, 36) + lab(40, -4, 'たいじゅうが', C.ink, 36) + lab(40, 60, '3ぶんの1 へる', C.red, 42), cur === 3);
    return out;
  },
  night: true,
});

// 7. きんにくや ほねが あまり おとろえない
SCENES.push({
  id: 'muscle',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/><rect x="956" y="160" width="8" height="640" rx="4" fill="${C.line}"/>` + topBadge();
    out += pop(badge('なんかげつも ねて いると…', { fill: C.accent, size: 46, pad: 38 }), t, 0.4, 1060, 100);
    // ひと
    const hk = eo(prog(t, mid(0, 0.4), 2.4));
    let h = pop(lab(0, 0, 'ひと', C.blueUi, 60), t, cue(0) + 0.2, 480, 210);
    h += pop(`<rect x="-250" y="-30" width="500" height="50" rx="14" fill="#c9a77c"/><rect x="-250" y="-90" width="26" height="120" rx="10" fill="#a8845a"/><rect x="224" y="-60" width="26" height="90" rx="10" fill="#a8845a"/><rect x="-216" y="-62" width="110" height="40" rx="18" fill="#fff"/><circle cx="-160" cy="-78" r="42" fill="#ffd9b8"/><path d="M -202 -82 A 42 44 0 0 1 -118 -82 Q -134 -108 -160 -104 Q -186 -108 -202 -82 Z" fill="#5a3d2b"/><path d="M -176 -74 q 8 6 16 0 M -152 -74 q 8 6 16 0" fill="none" stroke="#2b2118" stroke-width="4" stroke-linecap="round"/><rect x="-120" y="-84" width="330" height="62" rx="26" fill="#8fc0e6"/>`, t, cue(0) + 0.5, 480, 400);
    h += pop(gauge(120, 0, 'きんにく', lerp(1, 0.45, hk), C.redUi), t, cue(0) + 1.0, 480, 520) + pop(gauge(120, 0, 'ほね', lerp(1, 0.55, hk), C.ochre), t, cue(0) + 1.3, 480, 600);
    h += pop(badge('やせて しまう', { fill: C.redUi, size: 46, pad: 38 }), t, mid(0, 0.7), 480, 720);
    out += h;
    // クマ
    const bO = lerp(0.3, 1, prog(t, cue(1) - 0.3, 0.4));
    let b = pop(lab(0, 0, 'クマ', BR.furDk, 60), t, 0.6, 1440, 210);
    b += pop(`<ellipse cx="0" cy="-6" rx="230" ry="30" fill="${BR.cave}" opacity="0.22"/>` + bearSleep(t), t, 0.8, 1450, 450, { s: 0.72 });
    b += pop(gauge(120, 0, 'きんにく', 0.9, C.redUi), t, cue(1) + 0.5, 1440, 520) + pop(gauge(120, 0, 'ほね', 0.92, C.ochre), t, cue(1) + 0.8, 1440, 600);
    b += pop(badge('かなり たもつ', { fill: C.accent, size: 46, pad: 38 }), t, mid(1, 0.5), 1440, 720, { end: cue(2) + 0.3 });
    b += pop(badge('こわすのも つくるのも おさえる「しょうエネ」', { fill: C.accent, size: 36, pad: 28 }), t, cue(2) + 0.6, 1440, 720);
    out += g(b, { o: bO });
    return out;
  },
});

// 8. あなの なかで あかちゃんを うむ
SCENES.push({
  id: 'cub',
  draw(t) {
    let out = denBg(t) + topBadge();
    out += g(bearSleep(t, { col: BR.black, dk: BR.blackDk, crescent: true, zzz: false }), { x: 820, y: 822, s: 1.0 });
    const ck = prog(t, mid(0, 0.55), 0.6);
    out += g(`<circle cx="-34" cy="-66" r="13" fill="${BR.black}"/><circle cx="22" cy="-70" r="13" fill="${BR.black}"/><ellipse cx="40" cy="-30" rx="62" ry="34" fill="${BR.black}"/><circle cx="-10" cy="-40" r="36" fill="${BR.black}"/><ellipse cx="-28" cy="-30" rx="17" ry="13" fill="${BR.snout}"/><circle cx="-38" cy="-34" r="6" fill="${BR.nose}"/><path d="M -16 -46 q 7 6 14 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, { x: 1160, y: 822 - Math.abs(Math.sin(t * 2.4)) * 5, o: ck, s: Math.max(back(ck), 0.001) * 1.3 });
    out += pop(heart('#ff8fa3'), t, mid(0, 0.7), 1090, 640 + Math.sin(t * 3) * 6, { s: 0.9 });
    out += pop(badge('ツキノワグマの おかあさん', { fill: C.accent, size: 48, pad: 40 }), t, cue(0) + 0.4, 960, 120);
    out += pop(lab(0, 0, 'あなの なかで あかちゃんを うむ', '#fff', 50), t, mid(0, 0.6), 900, 430);
    return out;
  },
});

// 9. せいかいと、みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -420, L1 = 'はるまで、ずっと しない';
      let a = pop(card(1040, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: 60, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      let row = `<rect x="330" y="430" width="1260" height="380" rx="34" fill="#f4e8d6"/>`;
      row += pop(`<ellipse cx="0" cy="-70" rx="210" ry="120" fill="${BR.cave}"/>` + g(bearSleep(t), { y: 20, s: 0.6 }), t, 2.0, 600, 660);
      row += pop(noCircle(g(toilet(), { x: 0, y: 44, s: 0.9 })), t, 2.5, 960, 600, { s: 0.95 }) + g(lab(960, 740, 'トイレ なし', C.red, 40), { o: prog(t, 2.8, 0.3) });
      row += pop(ureaDot(1.2), t, 3.1, 1200, 600) + g(arrow2(1265, 600, 1345, 600, C.accent, 10), { o: prog(t, 3.3, 0.3) }) + pop(protein(3, 0), t, 3.5, 1450, 600, { s: 1 }) + g(lab(1350, 740, 'からだで つかいなおす', C.accent, 38), { o: prog(t, 3.7, 0.3) });
      a += g(row, { o: prog(t, 1.8, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'どうぶつえんで、クマの あんないの いたを みる', cue(1)],
        [dot(C.accent), 'ふゆは クマが みられる？ どこで ねて いる？', cue(2)],
        [dot(C.redUi), 'クマの あなや、ふゆの やまの クマには ちかづかない', cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 350 + i * 130); });
      const PX = 1570, PY = 500, W = 560, H = 560, cd = (fill = '#eaf4f0') => card(W, H, { fill });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + `<rect x="-14" y="60" width="28" height="190" fill="#a8845a"/><rect x="-200" y="-190" width="400" height="270" rx="22" fill="#fff" stroke="#a8845a" stroke-width="12"/>` + g(bearFace(), { x: -90, y: -50, s: 0.7 }) + lab(90, -110, 'クマ', BR.furDk, 50) +
        `<g fill="${C.line}"><rect x="20" y="-66" width="150" height="14" rx="7"/><rect x="20" y="-34" width="150" height="14" rx="7"/><rect x="20" y="-2" width="110" height="14" rx="7"/></g>` + g(lensIcon(), { x: 110 + Math.sin(t * 1.5) * 24, y: 10, s: 0.6 }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + `<rect x="-220" y="-110" width="440" height="300" rx="24" fill="#d9cdbb"/><rect x="-220" y="120" width="440" height="70" rx="0" fill="#c2b29a"/>` + g(bearSleep(t), { x: 10, y: 150, s: 0.62 }) + qmark(140, -30 + Math.sin(t * 3) * 6, 110, 8, 1) + lab(0, -215, 'ふゆは どこに いる？', C.ochre, 42), { x: PX, y: PY, o: p2 });
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) b += g(cd('#cfe3f2') + `<clipPath id="lk3"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#lk3)"><path d="M -280 280 L -280 60 L -90 -150 L 60 20 L 150 -60 L 280 100 L 280 280 Z" fill="#fff"/><path d="M -90 -150 L -40 -92 L -90 -70 L -140 -94 Z" fill="#e3eef6"/><ellipse cx="40" cy="150" rx="130" ry="78" fill="${BR.cave}"/></g>` + g(bearFace(BR.fur, BR.furDk, true), { x: 40, y: 156, s: 0.6 }) + cross(-150, 60, 0.9) + ctext(0, -220, 'ちかづかない！', { size: 54, w: 900, fill: C.red }), { x: PX, y: PY, o: p3 });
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
    const pg = 'くわしくは サイトの「とうみんちゅうの クマは、トイレに いかないの？」へ ／ 出典は 概要欄に';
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
