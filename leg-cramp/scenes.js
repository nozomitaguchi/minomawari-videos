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
const TOPIC = 'あしが つる';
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
// みのまわり図鑑 動画「寝ているとき、どうして足が急に『つる』の？」
// show(sceneIndex, t) で、その場面の t 秒目の絵を描く。秒は cue() に合わせる（決め打ちにしない）。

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
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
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


const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
const boneP = (len, w, col = BB.bone, ed = BB.boneD) => {
  const r = w * 0.6, sw = Math.max(1.5, w * 0.13);
  const sh = st => [-1, 1].map(a => [-1, 1].map(b => `<circle cx="${f1(a * len / 2)}" cy="${f1(b * w * 0.4)}" r="${f1(r)}" ${st}/>`).join('')).join('') + `<rect x="${f1(-len / 2)}" y="${f1(-w / 2)}" width="${f1(len)}" height="${f1(w)}" ${st}/>`;
  return sh(`fill="${ed}" stroke="${ed}" stroke-width="${f1(sw * 2)}"`) + sh(`fill="${col}"`);
};

// ---------- この動画の色と絵 ----------
// 色の約束：きんにく＝ピンク（つって いる ときは あか）、ほね＝クリームいろ
const BB = { bone: '#fbf3e2', boneD: '#bfa878' };
const LC = { skin: '#f7d6c0', skinD: '#e3b79b', mus: '#ee9c8e', musD: '#c9584a', hot: '#e8412c', hotD: '#a8281a', sol: '#d3b0e0', solD: '#9a6fb0', ten: '#fffaf0', pj: '#7fa3c7', pjD: '#5f86ad', hair: '#4b3226' };
const softBg = () => `<rect width="1920" height="1080" fill="#f3efe6"/>`;
const AK = 430;  // ひざ から あしくび まで
// あしの さきの むき（ど）。c: つって ちぢむ 0→1、st: てで ひいて のばす 0→1
const footDeg = (c, st) => -72 + 34 * c - 40 * st;
function footPt(c, st, d) { const a = footDeg(c, st) * Math.PI / 180; return [AK + Math.cos(a) * d, Math.sin(a) * d]; }
const painEyes = (cx, cy, gap) => [-1, 1].map(s => `<path d="M ${cx + s * gap + s * 9} ${cy - 9} L ${cx + s * gap - s * 7} ${cy} L ${cx + s * gap + s * 9} ${cy + 9}" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
// よこから みた あし（ねて いる むき。原点は ひざ、みぎが あしさき、ふくらはぎは した）
//   c: ちぢむ、st: のばす、xr: なかの きんにくと ほねを みせる、hot: あかく なる、two: ひらめきんも みせる
function legSide(t, { c = 0, st = 0, xr = 0, hot = 0, two = 0, shake = 0, glow = 0, thigh = 1 } = {}) {
  const fd = footDeg(c, st), jx = shake ? Math.sin(t * 43) * 3 * shake : 0, jy = shake ? Math.cos(t * 37) * 2 * shake : 0;
  const bul = 54 + 10 * c - 6 * st;
  let o = '';
  if (thigh) o += `<line x1="-330" y1="0" x2="0" y2="4" stroke="${LC.skin}" stroke-width="134" stroke-linecap="round"/><line x1="-330" y1="0" x2="-170" y2="2" stroke="${LC.pj}" stroke-width="146" stroke-linecap="round"/>`;
  o += `<line x1="0" y1="0" x2="${AK}" y2="0" stroke="${LC.skin}" stroke-width="92" stroke-linecap="round"/>`;
  o += `<ellipse cx="165" cy="30" rx="165" ry="${f1(bul)}" fill="${LC.skin}"/><circle cx="0" cy="2" r="64" fill="${LC.skin}"/>`;
  o += `<g transform="translate(${AK} 0) rotate(${f1(fd)})"><rect x="-52" y="-36" width="212" height="72" rx="36" fill="${LC.skin}"/></g>`;
  if (xr > 0) {
    const mc = mix(LC.mus, LC.hot, hot), md = mix(LC.musD, LC.hotD, hot);
    const hl = footPt(c, st, -40), x0 = 22, x1 = lerp(335, 232, c) + 14 * st, cy = 36, th = lerp(50, 70, c) - 8 * st, xm = (x0 + x1) / 2;
    let b = '';
    if (thigh) b += `<g transform="translate(-170 0)">${boneP(230, 30)}</g>`;
    b += `<g transform="translate(${AK / 2 + 4} -18)">${boneP(AK - 110, 24)}</g>`;
    b += `<g transform="translate(${AK} 0) rotate(${f1(fd)})"><g transform="translate(62 0)">${boneP(110, 18)}</g><circle cx="-30" cy="0" r="17" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="3"/></g>`;
    const ten = (w, col) => `<line x1="${f1(x1 - 8)}" y1="${cy}" x2="${f1(hl[0])}" y2="${f1(hl[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    b += ten(14, BB.boneD) + ten(8, LC.ten);
    if (two > 0) b += g(`<path d="M 70 ${cy - 8} Q 230 ${cy - 46} ${AK - 30} ${cy - 12} Q 250 ${cy + 44} 70 ${cy - 8} Z" fill="${LC.sol}" stroke="${LC.solD}" stroke-width="5" stroke-linejoin="round"/>`, { o: two });
    b += `<path d="M ${x0} ${cy} Q ${f1(xm)} ${f1(cy - th * 0.55)} ${f1(x1)} ${cy} Q ${f1(xm)} ${f1(cy + th * 1.5)} ${x0} ${cy} Z" fill="${mc}" stroke="${md}" stroke-width="6" stroke-linejoin="round"/>`;
    b += `<path d="M ${x0 + 34} ${cy + 4} Q ${f1(xm)} ${f1(cy + th * 0.5)} ${f1(x1 - 34)} ${cy + 4}" fill="none" stroke="${md}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>`;
    o += g(b, { o: xr });
  }
  if (glow > 0) o += g(`<ellipse cx="165" cy="36" rx="200" ry="92" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="6 20" stroke-linecap="round"/>`, { o: glow });
  return `<g transform="translate(${f1(jx)} ${f1(jy)})">${o}</g>`;
}
// ゆかに すわって あしを のばす ひと（原点は ひざ）。lean: まえに かたむく ど、reach: てを あしさきへ 0→1
function sitter(t, { c = 0, st = 0, reach = 0, lean = 14, face = 'smile', xr = 0, hot = 0, shake = 0 } = {}) {
  const a = lean * Math.PI / 180, hip = [-318, -8], sh = [hip[0] + Math.sin(a) * 370, hip[1] - Math.cos(a) * 370], hd = [sh[0] + Math.sin(a) * 96 + 8, sh[1] - Math.cos(a) * 96];
  const toe = footPt(c, st, 150), hand = [lerp(-70, toe[0] - 6, reach), lerp(-74, toe[1] - 4, reach)], el = [(sh[0] + hand[0]) / 2, (sh[1] + hand[1]) / 2 - 34 + 20 * reach];
  let o = `<circle cx="${hip[0] - 6}" cy="${hip[1] + 14}" r="78" fill="${LC.pj}"/>`;
  o += legSide(t, { c, st, xr, hot, shake });
  o += pline([hip, sh], 124, '#f0b45a');
  o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="72" fill="${LC.skin}"/>`;
  o += `<path d="M ${f1(hd[0] - 70)} ${f1(hd[1] + 10)} Q ${f1(hd[0] - 82)} ${f1(hd[1] - 74)} ${f1(hd[0])} ${f1(hd[1] - 76)} Q ${f1(hd[0] + 56)} ${f1(hd[1] - 74)} ${f1(hd[0] + 66)} ${f1(hd[1] - 30)} Q ${f1(hd[0] + 10)} ${f1(hd[1] - 52)} ${f1(hd[0] - 34)} ${f1(hd[1] - 20)} Q ${f1(hd[0] - 50)} ${f1(hd[1] - 6)} ${f1(hd[0] - 70)} ${f1(hd[1] + 10)} Z" fill="${LC.hair}"/>`;
  const ex = hd[0] + 22, ey = hd[1] + 4;
  o += face === 'pain' ? painEyes(ex, ey, 20) + chMouth(ex, ey + 30, t, 'open') : chEyes(ex, ey, 20, t, face === 'smile' ? 'smile' : 'open', [3, 0], 5) + chMouth(ex, ey + 30, t, 'smile');
  o += `<circle cx="${f1(hd[0] - 12)}" cy="${f1(hd[1] + 32)}" r="12" fill="${CH.cheek}" opacity="0.8"/>`;
  o += pline([sh, el, hand], 40, '#f0b45a') + `<circle cx="${f1(hand[0])}" cy="${f1(hand[1])}" r="26" fill="${LC.skin}" stroke="${LC.skinD}" stroke-width="4"/>`;
  return o;
}
const moonP = (r, bg) => `<circle r="${r}" fill="#ffe9a3"/><circle cx="${f1(r * 0.42)}" cy="${f1(-r * 0.3)}" r="${f1(r * 0.86)}" fill="${bg}"/>`;
const person = (col, hair = LC.hair) => `<path d="M -50 96 Q -50 10 0 10 Q 50 10 50 96 Z" fill="${col}"/><circle cy="-30" r="44" fill="${LC.skin}"/><path d="M -44 -34 Q -44 -78 0 -78 Q 44 -78 44 -34 Q 20 -56 0 -56 Q -20 -56 -44 -34 Z" fill="${hair}"/><circle cx="-15" cy="-26" r="5" fill="${CH.line}"/><circle cx="15" cy="-26" r="5" fill="${CH.line}"/><path d="M -10 -10 Q 0 -2 10 -10" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/>`;
// はしる ひと（みぎむき）
function runner(t) {
  const sw = Math.sin(t * 9) * 16;
  return pline([[-8, -40], [-44 - sw, 4], [-78 - sw, -8]], 18, '#4a5a6e') + pline([[-8, -40], [36 + sw, -6], [22 + sw, 50]], 18, '#4a5a6e') + pline([[4, -108], [-36 + sw, -84], [-54 + sw, -52]], 14, LC.skinD) +
    pline([[8, -118], [-8, -40]], 40, '#f0b45a') + pline([[4, -108], [42 - sw, -80], [66 - sw, -106]], 14, LC.skinD) + `<circle cx="20" cy="-158" r="32" fill="${LC.skin}"/><path d="M -12 -160 Q -10 -194 22 -192 Q 46 -190 50 -170 Q 24 -180 -12 -160 Z" fill="${LC.hair}"/><circle cx="32" cy="-156" r="4.5" fill="${CH.line}"/>`;
}
// うんどうの あと、ひとやすみ
function rester(t) {
  return pline([[-10, 30], [60, 30], [70, 84]], 18, '#4a5a6e') + pline([[-6, -56], [-10, 30]], 40, '#f0b45a') + pline([[-4, -46], [34, -8], [60, -30]], 14, LC.skinD) +
    `<circle cx="0" cy="-98" r="32" fill="${LC.skin}"/><path d="M -32 -100 Q -30 -134 2 -132 Q 30 -130 32 -106 Q 6 -118 -32 -100 Z" fill="${LC.hair}"/><circle cx="12" cy="-96" r="4.5" fill="${CH.line}"/>` +
    `<path d="M 48 -130 q 12 18 0 26 q -12 -8 0 -26 Z" fill="#8fc7e8" opacity="${f2(0.5 + 0.5 * Math.sin(t * 4))}"/><rect x="-70" y="84" width="170" height="12" rx="6" fill="#cfc6b2"/>`;
}
const cup = (lv, s = 1) => `<g transform="scale(${s})"><clipPath id="cupc${Math.round(lv * 100)}"><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z"/></clipPath><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="#fff"/><rect x="-60" y="${f1(72 - 142 * lv)}" width="120" height="150" fill="#8fc7e8" clip-path="url(#cupc${Math.round(lv * 100)})"/><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/></g>`;
const drop = (s = 1, col = '#8fc7e8') => `<path d="M 0 ${-34 * s} Q ${26 * s} ${4 * s} ${20 * s} ${18 * s} A ${20 * s} ${20 * s} 0 1 1 ${-20 * s} ${18 * s} Q ${-26 * s} ${4 * s} 0 ${-34 * s} Z" fill="${col}"/>`;
const tightMuscle = t => { const k = 1 + Math.sin(t * 14) * 0.02; return `<g transform="scale(${f2(k)} ${f2(2 - k)})"><path d="M -150 0 Q 0 -70 150 0 Q 0 70 -150 0 Z" fill="${LC.hot}" stroke="${LC.hotD}" stroke-width="6" stroke-linejoin="round"/><path d="M -100 6 Q 0 34 100 6" fill="none" stroke="${LC.hotD}" stroke-width="4" opacity="0.5"/></g>` + [-1, 1].map(s => [-1, 0, 1].map(i => `<line x1="${s * 172}" y1="${i * 26}" x2="${s * 204}" y2="${i * 40}" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`).join('')).join(''); };
const seesaw = t => { const a = -13 + Math.sin(t * 2.2) * 3; return `<path d="M 0 30 L 34 84 L -34 84 Z" fill="${C.ochre}"/><g transform="translate(0 28) rotate(${f1(a)})"><rect x="-170" y="-9" width="340" height="18" rx="9" fill="${C.ink}"/><circle cx="-118" cy="-48" r="40" fill="#f0b45a"/><circle cx="124" cy="-36" r="27" fill="#7fb7d9"/></g>`; };
const warmIcon = t => `<circle r="78" fill="#fde3d2" stroke="#e8805a" stroke-width="6"/>` + [-1, 0, 1].map(i => `<path d="M ${i * 34} 40 q -16 -20 0 -40 q 16 -20 0 -40" fill="none" stroke="#e8805a" stroke-width="9" stroke-linecap="round" transform="translate(0 ${f1(Math.sin(t * 3 + i) * 4)})"/>`).join('');
const coldIcon = () => { let s = `<circle r="78" fill="#dcecf7" stroke="#5a9fd0" stroke-width="6"/>`; for (let i = 0; i < 3; i++) s += `<g transform="rotate(${i * 60})"><line x1="-50" y1="0" x2="50" y2="0" stroke="#5a9fd0" stroke-width="9" stroke-linecap="round"/><path d="M 30 -14 L 42 0 L 30 14 M -30 -14 L -42 0 L -30 14" fill="none" stroke="#5a9fd0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`; return s; };
const crossIcon = () => `<circle r="46" fill="#fff" stroke="${C.redUi}" stroke-width="6"/><rect x="-9" y="-28" width="18" height="56" rx="4" fill="${C.redUi}"/><rect x="-28" y="-9" width="56" height="18" rx="4" fill="${C.redUi}"/>`;
const OPTS = [['①', 'だらんと のびきって いる'], ['②', 'ぐっすり ねむって いる'], ['③', 'かってに ぎゅっと ちぢんで いる']];

// 1. つかみ：よる、ねて いると あしが ぎゅーっ
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    const c1 = cue(1), c3 = cue(3), tc = cueF(1, 0.22), ck = prog(t, tc, 0.25), pain = prog(t, tc + 0.15, 0.3), FY = 790, HX = 700, HY = 560;
    let out = `<rect width="1920" height="1080" fill="${C.night}"/><rect y="${FY}" width="1920" height="${1080 - FY}" fill="#2b3650"/>`;
    // まど
    let w = `<rect x="-150" y="-130" width="300" height="260" rx="14" fill="#31456b" stroke="#5b6885" stroke-width="12"/>` + g(moonP(44, '#31456b'), { x: 62, y: -44 });
    [[-100, -80], [-60, 40], [-110, 90], [80, 70], [20, 100], [-20, -90]].forEach(([x, y], i) => { w += `<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity="${f2(0.5 + 0.4 * Math.sin(t * 2 + i * 1.7))}"/>`; });
    w += `<line x1="0" y1="-130" x2="0" y2="130" stroke="#5b6885" stroke-width="8"/><line x1="-150" y1="0" x2="150" y2="0" stroke="#5b6885" stroke-width="8"/>`;
    out += g(w, { x: 1590, y: 250, o: prog(t, 0.2, 0.3) });
    // ベッド
    let b = `<rect x="490" y="570" width="44" height="200" rx="14" fill="#8a6a4a"/><rect x="510" y="700" width="1240" height="52" rx="12" fill="#8a6a4a"/><rect x="540" y="752" width="30" height="40" fill="#6d5238"/><rect x="1690" y="752" width="30" height="40" fill="#6d5238"/>`;
    b += `<rect x="534" y="640" width="1196" height="72" rx="20" fill="#e9e2d0"/><ellipse cx="${HX - 10}" cy="628" rx="128" ry="40" fill="#fff"/>`;
    b += g(legSide(t, { c: ck, shake: pain * (t < c3 ? 1 : 0.4) }), { x: 1330, y: 588, s: 0.62 });
    // あたま
    b += `<circle cx="${HX}" cy="${HY}" r="76" fill="${LC.skin}"/><path d="M ${HX - 76} ${HY + 6} Q ${HX - 84} ${HY - 80} ${HX} ${HY - 80} Q ${HX + 78} ${HY - 80} ${HX + 74} ${HY - 14} Q ${HX + 30} ${HY - 50} ${HX - 30} ${HY - 40} Q ${HX - 60} ${HY - 30} ${HX - 76} ${HY + 6} Z" fill="${LC.hair}"/>`;
    b += pain > 0.5 ? painEyes(HX + 4, HY + 4, 28) + chMouth(HX + 4, HY + 34, t, 'open') : [-1, 1].map(s => `<path d="M ${HX + 4 + s * 28 - 12} ${HY + 4} Q ${HX + 4 + s * 28} ${HY + 12} ${HX + 4 + s * 28 + 12} ${HY + 4}" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`).join('') + chMouth(HX + 4, HY + 32, t, 'smile');
    b += `<circle cx="${HX - 44}" cy="${HY + 28}" r="12" fill="${CH.cheek}" opacity="0.8"/><circle cx="${HX + 52}" cy="${HY + 28}" r="12" fill="${CH.cheek}" opacity="0.8"/>`;
    // ふとん
    const br = Math.sin(t * 1.6) * 5 * (1 - pain);
    b += `<path d="M 770 652 L 770 ${f1(575 - br)} Q 800 ${f1(528 - br)} 950 ${f1(536 - br)} Q 1140 ${f1(520 - br)} 1215 552 Q 1240 600 1240 652 Z" fill="${LC.pj}"/><path d="M 770 ${f1(598 - br)} Q 1000 ${f1(566 - br)} 1228 588" fill="none" stroke="${LC.pjD}" stroke-width="8" stroke-linecap="round"/>`;
    out += g(b, { o: prog(t, 0.2, 0.4) });
    // Zzz
    ['Z', 'z', 'z'].forEach((s, i) => { const ph = (t * 0.5 + i * 0.33) % 1; out += g(text(0, 0, s, { size: 70 - i * 14, w: 900, fill: '#cfd8ea' }), { x: 800 + i * 50 + ph * 20, y: 450 - i * 46 - ph * 30, o: (1 - pain) * prog(t, 0.6, 0.4) * (0.4 + 0.6 * Math.sin(ph * Math.PI)) }); });
    out += spark(1330 + 165 * 0.62, 610, 150 * eo(prog(t, tc, 0.3)), win(t, tc, tc + 0.7, 0.12), C.yellow);
    out += burst(1440, 420, 'ぎゅーっ', t, tc + 0.1, { col: C.red, size: 58, end: c3 + 0.1, shake: 3 });
    out += burst(HX + 10, 380, 'いたたた！', t, cueF(1, 0.62), { col: C.redUi, size: 54, end: c3 + 0.1 });
    out += kidShow('S', t, 150, 845, { s: 0.55, start: cue(2) - 0.6, n: 0, look: [6, -2] });
    out += lab(900, 170, 'どうして きゅうに つるの？', prog(t, c3 + 0.4, 0.3), { col: C.redUi, size: 52 });
    out += pop(bigQ(130), t, cueF(3, 0.4), 1190, 420);
    out += topBadge(true);
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(`<rect width="1920" height="1080" fill="#fbeee6"/>`, { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      const T1 = (s, y, st) => g(`<text x="0" y="0" font-size="102" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${s}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T1(`ねて いる とき、どうして`, 350, tt0 + 0.6);
      out += T1(`あしが きゅうに <tspan fill="${C.red}">つる</tspan>の？`, 510, tt0 + 1.1);
      out += pop(legSide(t, { c: 0.5 + 0.5 * Math.sin(t * 3), xr: 1, hot: 0.5 + 0.5 * Math.sin(t * 3), thigh: 0 }), t, tt0 + 1.6, 790, 760, { s: 0.8 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'あしが つる とき、きんにくは？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 68, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<circle r="150" fill="#fff" stroke="#eadfce" stroke-width="6"/>` + g(legSide(t, { thigh: 0 }), { x: -92, y: 16, s: 0.4 }), t, cue(0) + 0.5, 1680, 380);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('B', t, 1790, 845, { s: 0.55, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. きんにくは ちぢんで ほねを ひっぱる。つる ときは かってに ちぢむ
SCENES.push({
  id: 'muscle',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), X = 700, Y = 470, S = 1.35;
    let out = softBg() + topBadge();
    const pulse = (a, b) => (t > a && t < b ? (0.5 - 0.5 * Math.cos((t - a) * 2.9)) * win(t, a, b, 0.3) : 0);
    const tA = cueF(0, 0.3), tB = cueF(1, 0.5), tC = cueF(2, 0.62), cr = prog(t, tC, 0.2);
    const c = Math.max(pulse(tA, c1 - 0.2), pulse(tB, c2 - 0.2), cr), hot = prog(t, tC + 0.1, 0.5);
    out += pop(legSide(t, { c, xr: prog(t, 0.7, 0.6), hot, shake: cr * (0.5 + 0.5 * prog(t, c3, 0.3)) }), t, 0.3, X, Y, { d: 0.5, s: S });
    // ひっぱる むき
    out += g(arrow2(X + 400 * S, Y + 118 * S, X + 270 * S, Y + 118 * S, mix(C.ochre, C.red, hot), 14), { o: clamp(c * 1.6) * prog(t, tA, 0.2) });
    out += tag(X + 150 * S, Y + 52 * S, X - 40, 700, 'きんにく', prog(t, 1.2, 0.3), { size: 46, col: LC.musD });
    out += tag(X + 300 * S, Y - 18 * S, 1040, 240, 'ほね', prog(t, 1.5, 0.3), { size: 46, col: '#8a7440' });
    // あたまの なか
    const co = prog(t, tB - 0.7, 0.3);
    if (co > 0) {
      const sleep = t >= c2 - 0.1, bang = t > tC;
      let cl = `<ellipse rx="230" ry="88" fill="#fff" stroke="${C.muted}" stroke-width="5"/><circle cx="150" cy="112" r="20" fill="#fff" stroke="${C.muted}" stroke-width="5"/><circle cx="196" cy="156" r="11" fill="#fff" stroke="${C.muted}" stroke-width="5"/>`;
      cl += !sleep ? ctext(0, 3, 'うごかそう！', { size: 54, w: 900, fill: C.blueUi }) : bang ? ctext(0, 3, 'えっ！？', { size: 58, w: 900, fill: C.red }) : ctext(0, 3, 'Zzz…', { size: 58, w: 900, fill: C.muted });
      out += g(cl, { x: 380, y: 230, o: co });
    }
    out += spark(X + 150 * S, Y + 50 * S, 250 * eo(prog(t, tC, 0.3)), win(t, tC, tC + 0.7, 0.12), C.yellow);
    out += burst(1630, 215, 'ぎゅっ！', t, tC + 0.1, { col: C.red, size: 60, end: c3 + 0.1, shake: 3 });
    out += burst(1630, 215, 'いたい！', t, c3 + 0.4, { col: C.red, size: 60, end: c4 - 0.2, shake: 2 });
    out += pop(badge('ちぢんで、ほねを ひっぱる', { fill: C.accent, size: 46 }), t, tA, 900, 800, { end: c1 + 0.1 });
    out += pop(badge('うごかそうと おもった とき、ちぢむ', { fill: C.blueUi, size: 46 }), t, c1 + 0.4, 900, 800, { end: c2 + 0.1 });
    out += pop(badge('ちぢめようと して いないのに…', { fill: C.muted, size: 46 }), t, c2 + 0.4, 900, 800, { end: tC });
    out += pop(badge('かってに、きゅうに ちぢむ', { fill: C.redUi, size: 46 }), t, tC, 900, 800, { end: c3 + 0.1 });
    out += pop(badge('ちぢみが とまらない → とても いたい', { fill: C.redUi, size: 46 }), t, c3 + 0.4, 900, 800);
    out += kidShow('B', t, 1800, 835, { s: 0.6, start: c4 - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 4. こむらがえり。こむら ＝ ふくらはぎ
SCENES.push({
  id: 'name',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), X = 640, Y = 540, S = 1.25;
    let out = softBg() + topBadge();
    const xr = prog(t, c2 + 0.2, 0.6);
    out += pop(legSide(t, { xr, two: xr, glow: win(t, c1 + 0.3, c2 + 0.2, 0.3) }), t, 0.3, X, Y, { d: 0.5, s: S });
    const nm = 'こむらがえり', nw = tw(nm, 120, 900, 0.04);
    out += pop(ctext(0, 0, nm, { size: 120, w: 900, fill: C.red }), t, cueF(0, 0.35), 960, 235);
    out += g(`<rect x="${f1(960 - nw / 2)}" y="304" width="${f1(nw / 2)}" height="12" rx="6" fill="${C.ochre}"/>`, { o: prog(t, c1 + 0.2, 0.3) });
    out += tag(X + 165 * S, Y + 78 * S, X + 120, 790, 'ふくらはぎ', prog(t, c1 + 0.5, 0.3) * (1 - prog(t, c2, 0.3)), { size: 52, col: C.red });
    out += pop(lab(0, 0, '「こむら」＝ ふくらはぎ', 1, { col: C.ochre, size: 48 }), t, cueF(1, 0.3), 1590, 400, { end: c2 + 0.1 });
    out += tag(X + 150 * S, Y + 62 * S, 660, 790, 'ひふくきん', prog(t, cueF(2, 0.25), 0.3), { size: 48, col: LC.musD });
    out += tag(X + 372 * S, Y + 24 * S, 1190, 790, 'ひらめきん', prog(t, cueF(2, 0.5), 0.3), { size: 48, col: LC.solD });
    out += pop(text(0, -34, 'ふくらはぎの', { size: 50, w: 900, fill: C.accent }) + text(0, 34, 'おおきな きんにく', { size: 50, w: 900, fill: C.accent }), t, cueF(2, 0.7), 1600, 450);
    out += g(ctext(1600, 580, '※ えは イメージです', { size: 30, w: 700, fill: C.muted }), { o: xr });
    return out;
  },
});

// 5. うんどうちゅう・うんどうの あと・よるに おこりやすい。おおくは ふくらはぎや あし
SCENES.push({
  id: 'night',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = softBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.3, 0.4);
    if (aO > 0) {
      let a = '';
      const CW = 500, CH2 = 330, CY = 330, lb = (s, col) => ctext(0, 120, s, { size: 40, w: 900, fill: col });
      a += pop(card(CW, CH2) + g(runner(t), { x: 0, y: 10, s: 0.9 }) + lb('うんどう して いる とき', C.ink), t, cueF(0, 0.15), 370, CY);
      a += pop(card(CW, CH2) + g(rester(t), { x: -10, y: 0, s: 0.9 }) + lb('うんどうの あと', C.ink), t, cueF(0, 0.42), 960, CY);
      let n = `<rect x="${-CW / 2}" y="${-CH2 / 2}" width="${CW}" height="${CH2}" rx="28" fill="${C.night2}"/>` + g(moonP(56, C.night2), { x: 0, y: -40 });
      [[-170, -100], [-120, 10], [150, -110], [180, 0], [90, 40], [-60, -120]].forEach(([x, y], i) => { n += `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity="${f2(0.5 + 0.4 * Math.sin(t * 2 + i * 1.7))}"/>`; });
      const hlO = prog(t, cueF(0, 0.75), 0.3);
      n += lb('よる', '#fff') + (hlO > 0 ? `<rect x="${-CW / 2 - 12}" y="${-CH2 / 2 - 12}" width="${CW + 24}" height="${CH2 + 24}" rx="38" fill="none" stroke="${C.yellow}" stroke-width="9" opacity="${f2(hlO * (0.7 + 0.3 * Math.sin(t * 5)))}"/>` : '');
      a += pop(n, t, cueF(0, 0.62), 1550, CY);
      // ふくらはぎや あし
      const LX = 640, LY = 680, LS = 0.75, fp = footPt(0, 0, 60), gl = prog(t, c1 + 0.5, 0.3);
      a += pop(legSide(t, { glow: gl }), t, c1 - 0.1, LX, LY, { s: LS });
      a += g(`<circle cx="${f1(LX + fp[0] * LS)}" cy="${f1(LY + fp[1] * LS)}" r="92" fill="none" stroke="${C.red}" stroke-width="7" stroke-dasharray="5 15" stroke-linecap="round"/>`, { o: gl * prog(t, cueF(1, 0.55), 0.3) });
      a += pop(badge('おおくは ふくらはぎや あし', { fill: C.redUi, size: 46 }), t, cueF(1, 0.3), 1440, 660);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      let b = pop(badge('すこしの あいだで おわる ことが おおい', { fill: C.blueUi, size: 48 }), t, c2 + 0.3, 960, 230);
      const cols = ['#f0b45a', '#7fa3c7', '#e98a7c', '#8fbf8a', '#b79ad0', '#6f9fbc'], hairs = [LC.hair, '#2e2a27', '#8a8a8a', LC.hair, '#6b4a3a', '#cfcfcf'];
      cols.forEach((col, i) => {
        const x = 385 + i * 230;
        b += pop(person(col, hairs[i]), t, c2 + 0.5 + i * 0.2, x, 500, { s: 1.15 });
        b += pop(okIcon(), t, cueF(2, 0.55) + i * 0.18, x + 56, 410, { s: 1.2 });
      });
      b += pop(badge('ほぼ だれでも、いちどは けいけんする', { fill: C.accent, size: 48 }), t, cueF(2, 0.5), 960, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. おこりやすい とき
SCENES.push({
  id: 'causes',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    out += pop(lab(0, 0, 'どんな とき、おこりやすい？', 1, { col: C.redUi, size: 54 }), t, c0 + 0.3, 960, 150);
    const items = [
      [tightMuscle(t), 'ふくらはぎの きんにくが', 'はって いる', c1],
      [g(cup(0.14), { x: -60 }) + g(drop(1.5, '#cfe3ef'), { x: 80, y: 0 }) + `<path d="M 54 -26 L 106 30 M 106 -26 L 54 30" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, 'からだの すいぶんが', 'たりない', c2],
      [seesaw(t) + ctext(0, 122, 'カリウム・マグネシウム など', { size: 26, w: 700, fill: C.muted }), 'ミネラルの バランスが', 'くずれて いる', c3],
    ];
    items.forEach(([ic, s1, s2, st], i) => {
      out += pop(card(560, 470) + g(ic, { y: -100, s: i === 0 ? 1.0 : 1.15 }) + ctext(0, 110 + (i === 2 ? 14 : 0), s1, { size: 42, w: 900 }) + ctext(0, 168 + (i === 2 ? 10 : 0), s2, { size: 42, w: 900, fill: C.red }), t, st + 0.2, 360 + i * 600, 480);
    });
    out += kidShow('K', t, 230, 900, { s: 0.6, start: c4 - 0.4, n: 0, enter: 'pop', bubble: false }) + talkBubble('K', 560, 800, 335, 800);
    return out;
  },
});

// 7. つったら、のばす
SCENES.push({
  id: 'stretch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 860, Y = 610, S = 0.95;
    let out = softBg() + `<rect y="${Y + 84 * S}" width="1920" height="${1080 - Y - 84 * S}" fill="#e6dcc6"/>` + topBadge();
    const rk = eio(prog(t, cueF(1, 0.3), 1.2)), sk = eio(prog(t, cueF(1, 0.55), 1.6));
    const c = 1 - sk, hot = 1 - prog(sk, 0.3, 0.6);
    out += g(sitter(t, { c, st: sk, reach: rk, lean: lerp(12, 47, rk), face: sk > 0.8 ? 'smile' : 'pain', xr: 1, hot, shake: (1 - rk) * 0.8 }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += spark(X + 150 * S, Y + 40 * S, 190, win(t, 0.4, cueF(0, 0.4), 0.2) * (0.6 + 0.4 * Math.sin(t * 12)), C.yellow);
    out += pop(badge('つった きんにくを のばすと、らくに なる ことが おおい', { fill: C.accent, size: 44 }), t, cueF(0, 0.3), 960, 800, { end: c1 + 0.1 });
    out += tag(X + 4, Y + 58 * S, 700, 790, 'ひざを のばす', win(t, c1 + 0.4, c2 + 0.2, 0.3), { size: 46, col: C.blueUi });
    const tp = footPt(c, sk, 170), ao = win(t, cueF(1, 0.5), c2 + 0.2, 0.3), ph = (t * 0.9) % 1;
    out += g(arrow2(X + tp[0] * S + 210 - ph * 30, Y + tp[1] * S - 20, X + tp[0] * S + 60 - ph * 30, Y + tp[1] * S - 20, C.ochre, 14), { o: ao });
    out += pop(text(0, -32, 'あしさきを てで', { size: 46, w: 900, fill: C.ochre }) + text(0, 32, 'からだの ほうへ ひく', { size: 46, w: 900, fill: C.ochre }), t, cueF(1, 0.5), 1590, 300, { end: c2 + 0.2 });
    out += pop(badge('らく〜', { fill: C.accent, size: 46 }), t, cueF(1, 0.55) + 1.7, 1330, 790, { end: c2 + 0.2 });
    // あたためる・ひやす
    out += pop(warmIcon(t) + lab(0, 124, 'あたためる', 1, { size: 40, col: '#c9634e' }), t, cueF(2, 0.1), 1480, 330);
    out += pop(coldIcon() + lab(0, 124, 'ひやす', 1, { size: 40, col: '#3f7fae' }), t, cueF(2, 0.3), 1730, 330);
    out += pop(badge('いたみを やわらげるのに、やくだつ ことも', { fill: C.blueUi, size: 44 }), t, cueF(2, 0.5), 960, 800);
    return out;
  },
});

// 8. ふせぐには
SCENES.push({
  id: 'prevent',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    out += pop(badge('すすめられて いる こと', { fill: C.accent, size: 50, pad: 40 }), t, c0 + 0.2, 960, 160);
    const sk = 0.5 - 0.5 * Math.cos(Math.max(0, t - c0 - 1) * 1.8);
    out += pop(card(800, 400) + g(sitter(t, { st: sk, reach: 1, lean: lerp(38, 47, sk), face: 'smile' }), { x: 0, y: 10, s: 0.42 }) + g(moonP(30, '#fff'), { x: -320, y: -140 }) +
      ctext(0, 112, 'うんどうの まえや ねる まえに', { size: 38, w: 900 }) + ctext(0, 160, 'おだやかに のばす', { size: 40, w: 900, fill: C.accent }), t, cueF(0, 0.08), 500, 440);
    const lv = lerp(0.85, 0.3, 0.5 - 0.5 * Math.cos(Math.max(0, t - cueF(0, 0.5) - 0.6) * 1.2));
    out += pop(card(800, 400) + g(cup(lv), { x: -90, y: -60, s: 1.0 }) + g(drop(1.3), { x: 60, y: -90 }) + g(drop(0.9), { x: 120, y: -30 }) +
      ctext(0, 112, 'うんどうの あとに', { size: 38, w: 900 }) + ctext(0, 160, 'すいぶんを とる', { size: 40, w: 900, fill: C.blueUi }), t, cueF(0, 0.5), 1420, 440);
    const s = 'なんども くりかえす ときは、おいしゃさんに そうだん';
    out += pop(card(1500, 130, { fill: '#fbeee6' }) + g(crossIcon(), { x: -660, s: 0.95 }) + text(-590, 2, s, { size: fit(s, 1260, 46, 900), w: 900, anchor: 'start', fill: C.redUi }), t, c1 + 0.2, 960, 760);
    return out;
  },
});

// 9. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[2][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['きんにくが かってに ちぢむ', C.redUi], ['のばすと らくに', C.accent]], t, 960, 660, { start: 2.4, step: 0.8, size: 44 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const mini = st => `<circle r="52" fill="#fbeee6"/>` + g(sitter(t, { st, reach: 1, lean: 44, face: 'smile' }), { x: -2, y: 22, s: 0.13 });
      const items = [
        [mini(1), 'ねる まえに、ゆかに すわって ひざを のばし、', C.ink, c1, 'あしさきを てで からだの ほうへ やさしく ひく'],
        [`<circle r="52" fill="#fbeee6"/>` + g(legSide(t, { xr: 1, thigh: 0, st: 1 }), { x: -26, y: -2, s: 0.17 }), 'ふくらはぎが のびるのを かんじる', C.ink, c2, ''],
        [warnIcon(0.9), 'いたいほど ひっぱらない', C.red, c3, ''],
        [g(person('#6f9fbc'), { y: -6, s: 0.62 }), 'あしが つったら、おとなを よんで', C.ink, c4, 'いっしょに のばして もらう'],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1180, 48, 900), sub ? fit(sub, 1180, 48, 900) : 99)));
      const ys = [320, 458, 572, 706];
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -30 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 32, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, ys[i]);
      });
      b += kidShow('K', t, 1740, 800, { s: 0.7, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});
// おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「ねて いる とき、どうして あしが きゅうに つるの？」へ';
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
