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
const TOPIC = 'はーっと ふーっ';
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
// みのまわり図鑑 動画「おなじ いきなのに、『はーっ』は あったかくて『ふーっ』は つめたいのは どうして？」
// 出どころ：everyday-trivia trivia/breath-warm-cool.md（メモ：ideas/notes/breath-warm-cool.md）
// 色の約束：あたたかい いき＝あか・オレンジ、へやの くうき（ひんやり）＝あお
// 向きの約束：かおは ひだり（みぎむき）、ては みぎ。いきは ひだりから みぎへ すすむ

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

// ---------- いきの道具 ----------
const BW = {
  warm: '#ee6a3a', warmD: '#c2441c', warmSoft: '#f7b79a', cool: '#4f9fd8', coolD: '#2c6fa6', coolSoft: '#bcdcf2',
  skin: '#f6d6bd', skinD: '#e2b596', hair: '#4b3226', lip: '#b1574c', shirt: '#5f9e86', shirtD: '#4f8873', sleeve: '#e0715f', ink: '#2a2924', room: '#eaf3f8',
};
// よこがお（みぎむき）。x, y：あたまの まんなか。s：おおきさ（あたまの はんけい 100s）。mouth：'ha'（おおきく あける）| 'fu'（すぼめる）| 'smile' | 'o'
function face(x, y, s, mouth = 'smile', { eye = 'open', blush = 1, shirt = BW.shirt } = {}) {
  let o = '';
  o += `<path d="M-74 86Q-96 110 -100 250H86Q84 130 52 92Z" fill="${shirt}"/>`;
  o += `<rect x="-36" y="70" width="62" height="50" rx="20" fill="${BW.skinD}"/>`;
  o += `<circle cx="-10" cy="-6" r="106" fill="${BW.hair}"/>`;
  o += `<circle cx="0" cy="0" r="100" fill="${BW.skin}"/>`;
  o += `<circle cx="100" cy="6" r="13" fill="${BW.skin}"/>`;
  o += `<path d="M44 -98A106 106 0 0 0 -112 22Q-104 60 -78 74Q-52 30 -40 -40Q0 -62 44 -98Z" fill="${BW.hair}"/>`;
  o += `<ellipse cx="-26" cy="14" rx="15" ry="20" fill="${BW.skinD}"/>`;
  o += `<circle cx="-112" cy="-40" r="12" fill="#f6b500"/><path d="M-116 -34Q-170 -10 -150 70Q-124 40 -108 -20Z" fill="${BW.hair}"/>`;
  if (eye === 'smile') o += `<path d="M38 -12Q50 -26 62 -12" fill="none" stroke="${BW.ink}" stroke-width="6" stroke-linecap="round"/>`;
  else o += `<ellipse cx="50" cy="-14" rx="9" ry="${eye === 'wide' ? 14 : 12}" fill="${BW.ink}"/><circle cx="53" cy="-18" r="3.4" fill="#fff"/>`;
  o += `<circle cx="34" cy="34" r="17" fill="#f2a99a" opacity="${0.75 * blush}"/>`;
  if (mouth === 'ha') o += `<ellipse cx="80" cy="50" rx="15" ry="22" fill="${BW.lip}" transform="rotate(-12 80 50)"/><ellipse cx="78" cy="58" rx="8" ry="9" fill="#e8928a" transform="rotate(-12 80 50)"/>`;
  else if (mouth === 'fu') o += `<ellipse cx="96" cy="50" rx="13" ry="11" fill="${BW.skin}"/><ellipse cx="103" cy="50" rx="5.5" ry="6.5" fill="${BW.lip}"/>`;
  else if (mouth === 'o') o += `<ellipse cx="86" cy="50" rx="8" ry="10" fill="${BW.lip}"/>`;
  else o += `<path d="M66 44Q80 58 92 42" fill="none" stroke="${BW.lip}" stroke-width="6" stroke-linecap="round"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${o}</g>`;
}
const mouthPt = (x, y, s, mouth) => [x + (mouth === 'fu' ? 110 : 98) * s, y + 50 * s];
// て（てのひらが ひだりを むく）。x, y：てのひらの まんなか。s：おおきさ。glow：-1（ひんやり あお）〜 1（ぽかぽか あか）
function palm(x, y, s, { glow = 0, wave = 0 } = {}) {
  let o = '';
  if (glow !== 0) o += `<ellipse cx="30" cy="0" rx="120" ry="200" fill="${glow > 0 ? BW.warm : BW.cool}" opacity="${f1(0.42 * Math.abs(glow))}" filter="url(#glow)"/>`;
  o += `<rect x="6" y="150" width="96" height="150" rx="16" fill="${BW.sleeve}"/>`;
  o += `<path d="M6 150V-40Q4 -150 30 -170Q54 -176 60 -150Q82 -160 90 -130Q102 -40 100 150Z" fill="${BW.skin}" stroke="${BW.skinD}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<path d="M10 90Q-36 70 -26 10Q-16 -14 6 0" fill="${BW.skin}" stroke="${BW.skinD}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<path d="M60 -150V-70M34 -40V30" stroke="${BW.skinD}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  if (glow !== 0) o += `<path d="M6 150V-40Q4 -150 30 -170Q54 -176 60 -150Q82 -160 90 -130Q102 -40 100 150Z" fill="${glow > 0 ? '#f08a6a' : '#8fc3ea'}" opacity="${f1(0.4 * Math.abs(glow))}"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(wave)}) scale(${s})">${o}</g>`;
}
const dot = (x, y, r, col, o = 1) => (o <= 0.01 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}" opacity="${f1(o)}"/>`);
// へやの くうき（うすい あおの つぶが ふわふわ）
function roomAir(t, n = 46, o = 0.5, box = [80, 150, 1840, 830]) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = box[0] + rnd(i, 1) * (box[2] - box[0]) + Math.sin(t * 0.6 + i) * 14, y = box[1] + rnd(i, 2) * (box[3] - box[1]) + Math.cos(t * 0.5 + i * 1.7) * 12; s += dot(x, y, 9 + rnd(i, 3) * 6, BW.coolSoft, o); }
  return s;
}
// 「はーっ」：あたたかい いきが ゆっくり ひろがりながら てに とどく。k：つよさ 0〜1
function haFlow(t, mx, my, hx, k = 1, n = 22) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = ((t * 0.2 + i / n + rnd(i, 5) * 0.05) % 1), x = lerp(mx + 16, hx - 20, p), sp = lerp(18, 150, Math.pow(p, 0.8));
    const y = my + (rnd(i, 6) - 0.5) * 2 * sp + Math.sin(t * 1.3 + i) * 6;
    s += dot(x, y, lerp(16, 46, p), i % 3 ? BW.warm : BW.warmSoft, 0.55 * k * Math.min(1, p * 8) * Math.min(1, (1 - p) * 6));
  }
  return s;
}
// 「ふーっ」：ほそくて はやい いき。すすむ うちに へやの くうき（あお）が まざる。mixOn：まきこみを みせる
function fuFlow(t, mx, my, hx, k = 1, { mixOn = true, n = 34, plain = false } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = ((t * 1.25 + i / n + rnd(i, 7) * 0.07) % 1), x = lerp(mx + 10, hx - 16, p), sp = lerp(7, mixOn ? 92 : 40, Math.pow(p, 1.1));
    const y = my + (rnd(i, 8) - 0.5) * 2 * sp;
    const col = plain ? '#c9d3d9' : mixOn ? mix(BW.warm, BW.cool, clamp(p * 1.25 + (rnd(i, 9) - 0.5) * 0.25)) : BW.warm;
    s += dot(x, y, lerp(9, mixOn ? 30 : 16, p), col, 0.75 * k * Math.min(1, p * 10) * Math.min(1, (1 - p) * 8));
    s += k > 0.2 ? `<line x1="${f1(x - 46)}" y1="${f1(y)}" x2="${f1(x - 12)}" y2="${f1(y)}" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity="${f1(0.35 * k * Math.min(1, p * 10) * Math.min(1, (1 - p) * 8))}"/>` : '';
  }
  return s;
}
// まわりの へやの くうき（あお）が、はやい いきに すいこまれて いく
function entrain(t, mx, my, hx, k = 1, n = 26) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const q = ((t * 0.55 + i / n) % 1), side = i % 2 ? 1 : -1, x0 = lerp(mx + 60, hx - 330, rnd(i, 11));
    const x = x0 + eo(q) * 250 * (0.6 + q), y = my + side * lerp(250 + rnd(i, 12) * 60, 14, Math.pow(q, 0.7));
    s += dot(x, y, 15, BW.cool, 0.8 * k * Math.min(1, q * 6) * Math.min(1, (1 - q) * 5));
  }
  return s;
}
// おんどけい（すうじは ださない）。x, y：まんなか。h：たかさ。lv：0〜1
function thermo(x, y, h, lv, col = BW.warm) {
  const w = 34, top = y - h / 2, bot = y + h / 2, ly = lerp(bot - 6, top + 14, clamp(lv));
  return `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}" rx="${w / 2}" fill="#fff" stroke="${BW.ink}" stroke-width="5"/>` +
    `<rect x="${x - 7}" y="${f1(ly)}" width="14" height="${f1(bot - ly + 10)}" fill="${col}"/>` +
    `<circle cx="${x}" cy="${bot + 20}" r="30" fill="${col}" stroke="${BW.ink}" stroke-width="5"/>` +
    [0.2, 0.4, 0.6, 0.8].map(k => `<line x1="${x + 6}" y1="${f1(lerp(bot, top, k))}" x2="${x + w / 2 - 2}" y2="${f1(lerp(bot, top, k))}" stroke="${BW.ink}" stroke-width="3"/>`).join('');
}
const roomBg = () => `<rect width="1920" height="1080" fill="${BW.room}"/><rect x="0" y="880" width="1920" height="200" fill="#e3ebe6"/>`;
const snowWindow = (x, y, t) => {
  let s = `<rect x="${x - 170}" y="${y - 130}" width="340" height="260" rx="14" fill="#cfe4f2" stroke="#b9a58a" stroke-width="14"/><path d="M${x} ${y - 130}V${y + 130}M${x - 170} ${y}H${x + 170}" stroke="#b9a58a" stroke-width="8"/>`;
  for (let i = 0; i < 14; i++) { const px = x - 150 + rnd(i, 21) * 300, py = y - 120 + ((rnd(i, 22) * 240 + t * (26 + rnd(i, 23) * 20)) % 240); s += dot(px, py, 5 + rnd(i, 24) * 3, '#fff', 0.95); }
  return s;
};
const word = (x, y, str, o = 1, { col = BW.warmD, size = 64, s = 1 } = {}) => g(text(0, 0, str, { size, w: 900, fill: col, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x, y, o, s });

const OPTS = [['①', '「ふーっ」は へやの くうきを まきこむ'], ['②', '「はーっ」の ほうが おんどが たかい'], ['③', '「ふーっ」は くちの なかで ひやされる']];
const RIG = { fx: 400, fy: 480, fs: 1.5, hx: 1420, hy: 520, hs: 1.15 };

// 1. つかみ：はーっは ぽかぽか、ふーっは ひんやり
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const { fx, fy, fs, hx, hy, hs } = RIG;
    let out = roomBg() + snowWindow(960, 250, t);
    const fuOn = t >= c2 + 0.9, haK = win(t, cueF(0, 0.45), c2 + 0.3, 0.5), fuK = win(t, cueF(2, 0.5), c4 - 0.3, 0.4);
    const md = haK > 0.2 ? 'ha' : fuK > 0.2 ? 'fu' : t > c3 ? 'o' : 'smile';
    const [mx, my] = mouthPt(fx, fy, fs, md === 'fu' ? 'fu' : 'ha');
    const warmG = clamp(prog(t, cueF(0, 0.6), 1.2) - prog(t, c2 + 0.2, 0.8)), coolG = clamp(prog(t, cueF(2, 0.62), 0.8) - prog(t, c4 - 0.3, 0.6));
    out += haFlow(t, mx, my, hx, haK) + fuFlow(t, mx, my, hx, fuK, { plain: true, mixOn: false });
    out += palm(hx, hy, hs, { glow: warmG - coolG });
    out += face(fx, fy, fs, md, { eye: warmG > 0.5 ? 'smile' : coolG > 0.5 ? 'wide' : 'open' });
    out += word(mx + 150, my - 150, 'はーっ', haK, { col: BW.warmD, size: 84 });
    out += word(mx + 170, my - 130, 'ふーっ', fuK, { col: BW.coolD, size: 84 });
    out += lab(hx + 40, 190, 'ぽかぽか', warmG, { col: BW.warmD, size: 60 });
    out += lab(hx + 40, 190, 'ひんやり', coolG, { col: BW.coolD, size: 60 });
    out += word(hx + 300, hy - 130, 'あれ？', win(t, cueF(2, 0.62), c3 - 0.2, 0.25), { col: BW.ink, size: 64 });
    // おなじ くち・おなじ いき
    const sO = win(t, c3 + 0.1, c4 + 1.2, 0.3);
    out += tag(mx - 14, my, 760, 820, 'おなじ くち・おなじ いき', sO, { col: C.ink, size: 50 });
    out += pop(bigQ(190), t, c4 + 1.0, 960, 560);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: c0 + 1.5, n: 0, bubble: false });
    out += talkBubble('S', 1722, 500, 1768, 850 - (KID_HEAD.S[0] + 12) * 0.5, 40);
    out += topBadge();
    // 題名
    const tt0 = cueE(4) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      const T2 = (inner, y, st) => g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T2(`<tspan fill="${BW.warmD}">「はーっ」</tspan>は あったかいのに`, 330, tt0 + 0.6);
      out += T2(`<tspan fill="${BW.coolD}">「ふーっ」</tspan>は どうして つめたいの？`, 480, tt0 + 1.1);
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) {
        const f2 = 0.8, yy = 780, [ax, ay] = mouthPt(520, yy, f2, 'ha'), [bx, by] = mouthPt(1180, yy, f2, 'fu');
        out += g(haFlow(t, ax, ay, 880, 1, 12) + face(520, yy, f2, 'ha', { eye: 'smile' }) + fuFlow(t, bx, by, 1560, 1, { n: 16, plain: true, mixOn: false }) + face(1180, yy, f2, 'fu'), { o: bo });
      }
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = '「ふーっ」は、どうして つめたいの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(face(-40, 0, 0.62, 'fu') + text(120, -80, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1690, 300);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 620, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. いきの おんどは ほとんど おなじ。ちがうのは はやさ
SCENES.push({
  id: 'same',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const rows = [['ha', 310, '「はーっ」', BW.warmD], ['fu', 640, '「ふーっ」', BW.coolD]];
    const spd = prog(t, c3 - 0.2, 0.4), palmO = prog(t, c2 - 0.2, 0.4);
    rows.forEach(([md, y, name, col], i) => {
      const fs = 0.82, fx = 330, [mx, my] = mouthPt(fx, y, fs, md), hx = 1560;
      out += `<rect x="90" y="${y - 150}" width="1740" height="300" rx="36" fill="#fff" opacity="0.7"/><clipPath id="sm${i}"><rect x="90" y="${y - 150}" width="1740" height="300" rx="36"/></clipPath><g clip-path="url(#sm${i})">`;
      // いき
      if (md === 'ha') out += haFlow(t, mx, my, hx, 1, 14); else out += fuFlow(t, mx, my, hx, 1, { n: 22, mixOn: palmO > 0 });
      out += face(fx, y, fs, md, { eye: 'open' }) + `</g>`;
      out += g(badge(name, { fill: col, size: 44, pad: 30 }), { x: 180, y: y - 112, o: prog(t, c0 + 0.2 + i * 0.5, 0.3) });
      // くちの すぐ まえの おんどけい：おなじ たかさ
      const tO = prog(t, c1 - 0.3 + i * 0.3, 0.4);
      out += g(thermo(mx + 150, y - 14, 190, 0.82 * eo(prog(t, c1 + i * 0.3, 0.9)), BW.warm), { o: tO * (1 - 0.0) });
      // てのひら と その おんどけい
      if (palmO > 0) {
        out += g(palm(hx, y + 14, 0.62, { glow: md === 'ha' ? eo(prog(t, cueF(2, 0.45), 0.8)) : 0 }), { o: palmO });
        out += g(thermo(hx - 120, y - 14, 190, md === 'ha' ? lerp(0.3, 0.8, eo(prog(t, cueF(2, 0.45), 0.9))) : 0.3, md === 'ha' ? BW.warm : BW.cool), { o: palmO });
      }
      // はやさ
      if (spd > 0) {
        const len = md === 'ha' ? 150 : 430, ax = mx + 330;
        out += g(arrow2(ax, y + 96, ax + len * eo(prog(t, c3 + (md === 'ha' ? 0.3 : cueF(3, 0.62) - c3), 0.6)) + 30, y + 96, col, md === 'ha' ? 26 : 14), { o: prog(t, md === 'ha' ? c3 + 0.3 : cueF(3, 0.62), 0.2) });
        out += lab(ax + (md === 'ha' ? 330 : 620), y + 96, md === 'ha' ? 'ゆっくり' : 'はやい', prog(t, md === 'ha' ? cueF(3, 0.4) : cueF(3, 0.72), 0.3), { col, size: 46 });
      }
    });
    // おなじ
    const eqO = win(t, c1 + 0.9, c2 - 0.3, 0.3);
    const [emx] = mouthPt(330, 0, 0.82, 'ha');
    out += g(`<line x1="${emx + 100}" y1="${310 - 14 - 95 + 190 * 0.18}" x2="${emx + 200}" y2="${310 - 14 - 95 + 190 * 0.18}" stroke="${C.ink}" stroke-width="0"/>`, {});
    out += lab(emx + 440, 478, 'ほとんど おなじ', eqO, { col: C.ink, size: 46 });
    out += lab(960, 475, 'おなじ いき', win(t, cueF(0, 0.55), c1 - 0.3, 0.3), { col: C.ink, size: 50 });
    out += lab(1500, 475, 'あたたかく なるのは「はーっ」だけ', win(t, cueF(2, 0.55), c3 - 0.3, 0.3), { col: BW.warmD, size: 40 });
    out += lab(790, 478, 'ちがうのは はやさ', prog(t, c3 + 0.1, 0.3), { col: C.ink, size: 44 });
    return out + topBadge();
  },
});

// 4. はーっ：あたたかい いきが ゆっくり、そのまま とどく
SCENES.push({
  id: 'ha',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const { fx, fy, fs, hx, hy, hs } = RIG, [mx, my] = mouthPt(fx, fy, fs, 'ha');
    let out = roomBg() + roomAir(t, 40, 0.4);
    const gl = clamp(0.25 + 0.75 * prog(t, c0 + 1.0, c2 - c0));
    out += haFlow(t, mx, my, hx, 1, 26);
    out += palm(hx, hy, hs, { glow: gl });
    out += face(fx, fy, fs, 'ha', { eye: 'smile' });
    out += pop(badge('「はーっ」', { fill: BW.warmD, size: 56, pad: 40 }), t, 0.3, 330, 190);
    out += lab(760, 250, 'ゆっくり', prog(t, cueF(0, 0.5), 0.3), { col: BW.warmD, size: 56 });
    out += g(arrow2(720, 716, 1240, 716, BW.warmD, 26), { o: prog(t, cueF(0, 0.62), 0.3) });
    out += lab(980, 784, 'そのまま とどく', prog(t, cueF(0, 0.7), 0.3), { col: BW.warmD, size: 50 });
    out += lab(1190, 250, 'あたたかさが うつる', win(t, cueF(1, 0.4), c2 - 0.2, 0.3), { col: C.ink, size: 46 });
    out += burst(hx + 40, 190, 'ぽかぽか', t, c2 + 0.4, { col: BW.warmD, size: 60 });
    out += kidShow('K', t, 1690, 850, { s: 0.85, start: c3 - 0.6, n: 0, bubble: false });
    out += talkBubble('K', 1716, 540, 1744, 850 - 215 * 0.85, 44);
    return out + topBadge();
  },
});

// 5. ふーっ：はやい いきが へやの くうきを まきこむ
SCENES.push({
  id: 'fu',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const { fx, fy, fs, hx, hy, hs } = RIG, [mx, my] = mouthPt(fx, fy, fs, 'fu');
    let out = roomBg() + roomAir(t, 56, 0.6);
    const eK = prog(t, cueF(0, 0.42), 0.6);
    out += entrain(t, mx, my, hx, eK);
    out += fuFlow(t, mx, my, hx, prog(t, c0 + 0.3, 0.4), { mixOn: eK > 0.3, n: 40 });
    out += palm(hx, hy, hs, { glow: -prog(t, c2 + 0.3, 1.2) * 0.9 });
    out += face(fx, fy, fs, 'fu');
    out += pop(badge('「ふーっ」', { fill: BW.coolD, size: 56, pad: 40 }), t, 0.3, 330, 190);
    out += tag(mx + 150, my - 12, 640, 300, 'はやい いき', win(t, cueF(0, 0.28), c1 - 0.2, 0.3), { col: BW.warmD, size: 50 });
    // まきこむ やじるし
    const aO = prog(t, cueF(0, 0.5), 0.3);
    [[900, -1], [1120, -1], [900, 1], [1120, 1]].forEach(([x, sd], i) => {
      out += g(`<path d="M${x - 70} ${my + sd * 220}Q${x - 20} ${my + sd * 140} ${x + 50} ${my + sd * 84}" fill="none" stroke="${BW.coolD}" stroke-width="12" stroke-linecap="round"/><path d="M${x + 66} ${my + sd * 70}L${x + 20} ${my + sd * 76}L${x + 44} ${my + sd * 116}Z" fill="${BW.coolD}"/>`, { o: aO });
    });
    out += lab(1130, 190, 'へやの くうきを まきこむ', prog(t, cueF(0, 0.6), 0.3), { col: BW.coolD, size: 48 });
    out += lab(600, 800, 'へやの くうきは ひんやり', win(t, c1 + 0.2, c2 - 0.2, 0.3), { col: BW.coolD, size: 46 });
    // いろの うつりかわり
    const bO = prog(t, c2 + 0.2, 0.4);
    out += g(`<linearGradient id="fugr" x1="0" x2="1"><stop offset="0" stop-color="${BW.warm}"/><stop offset="0.75" stop-color="${BW.cool}"/></linearGradient><rect x="${mx + 60}" y="772" width="${hx - mx - 120}" height="22" rx="11" fill="url(#fugr)"/>` +
      ctext(mx + 150, 826, 'あたたかい いき', { size: 34, w: 900, fill: BW.warmD }) + ctext(hx - 250, 826, 'へやの くうきに ちかい', { size: 34, w: 900, fill: BW.coolD }), { o: bO });
    out += burst(1680, 270, 'ひんやり', t, cueF(2, 0.55), { col: BW.coolD, size: 56 });
    out += kidShow('B', t, 1760, 850, { s: 0.56, start: c3 - 0.6, n: 0, bubble: false, look: [-7, -3] });
    out += talkBubble('B', 1650, 500, 1754, 850 - (KID_HEAD.B[0] + 10) * 0.56, 42);
    return out + topBadge();
  },
});

// 6. ての まわりの あたたかい くうきの そうも ふきとばす
SCENES.push({
  id: 'layer',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + roomAir(t, 40, 0.45);
    const hx = 1060, hy = 520, hs = 1.5;
    const blow = prog(t, c2 + 0.5, 0.5), off = eo(prog(t, c2 + 0.9, 1.6));
    // あたたかい くうきの そう（てのひらの すぐ そば）
    const lO = prog(t, c1 + 0.2, 0.6);
    for (let i = 0; i < 34; i++) {
      const by = hy - 250 + rnd(i, 31) * 480, bx = hx - 26 - rnd(i, 32) * 70 + Math.sin(t * 1.4 + i) * 5;
      const dir = by < hy ? -1 : 1, fly = off * (0.5 + rnd(i, 33) * 0.9);
      out += dot(bx + fly * 60, by + dir * fly * 420, 20 + rnd(i, 34) * 10, i % 3 ? BW.warm : BW.warmSoft, 0.6 * lO * (1 - clamp(fly * 1.1)));
    }
    out += g(`<path d="M${hx - 110} ${hy - 270}Q${hx - 150} ${hy} ${hx - 110} ${hy + 240}" fill="none" stroke="${BW.warmD}" stroke-width="6" stroke-dasharray="16 14" stroke-linecap="round"/>`, { o: lO * (1 - off) });
    // はやい いき（ひだりから）
    if (blow > 0) {
      out += fuFlow(t, 351, hy, hx, blow, { mixOn: true, n: 36 });
      out += g(face(230, hy - 55, 1.1, 'fu'), { o: blow });
    }
    out += palm(hx, hy, hs, { glow: 0.5 * lO * (1 - off) - 0.8 * prog(t, c3 - 0.2, 1.0) });
    out += burst(560, 420, 'もう ひとつ！', t, 0.5, { col: C.ink, size: 60, end: c1 + 0.2 });
    out += tag(hx - 100, hy - 200, 520, 190, 'あたたかい くうきの うすい そう', win(t, cueF(1, 0.45), c2 + 0.6, 0.3), { col: BW.warmD, size: 46 });
    out += lab(1560, 300, 'ての ねつで あたたまる', win(t, cueF(1, 0.2), c2 - 0.2, 0.3), { col: C.ink, size: 44 });
    out += burst(1500, 300, 'ふきとばす', t, cueF(2, 0.5), { col: BW.coolD, size: 60, end: c3 - 0.1 });
    out += g(arrow2(hx - 60, hy - 300, hx + 10, hy - 420, BW.warmD, 14) + arrow2(hx - 60, hy + 290, hx + 10, hy + 390, BW.warmD, 14), { o: win(t, c2 + 0.9, c3 + 0.5, 0.3) });
    out += burst(1520, 300, 'よけいに つめたい', t, cueF(3, 0.3), { col: BW.coolD, size: 52 });
    return out + topBadge();
  },
});

// 7. うちわも おなじ ／ ふとんは はんたい
function uchiwa(x, y, r, s = 1) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${s})"><rect x="-8" y="60" width="16" height="150" rx="8" fill="#b98f6a"/><ellipse cx="0" cy="-20" rx="110" ry="100" fill="#f8f3e6" stroke="#b98f6a" stroke-width="8"/><path d="M0 70L-70 -80M0 70L-36 -104M0 70L0 -114M0 70L36 -104M0 70L70 -80" stroke="#d9c9a8" stroke-width="4"/><circle cx="0" cy="-24" r="34" fill="${BW.cool}" opacity="0.5"/></g>`;
}
SCENES.push({
  id: 'fan',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const aO = 1 - 0.0, bO = prog(t, c2 - 0.3, 0.5);
    // ひだり：うちわ
    {
      const cx = lerp(960, 520, eio(prog(t, c2 - 0.9, 0.7))), cy = 500;
      let a = card(820, 640) + `<clipPath id="fanc"><rect x="-390" y="-300" width="780" height="600" rx="24"/></clipPath><g clip-path="url(#fanc)"><rect x="-390" y="-300" width="780" height="600" fill="#fdf1d6"/>`;
      const sw = Math.sin(t * 7) * 22, thin = prog(t, c1 + 0.3, 1.5);
      // はだの まわりの あたたかい くうきの そう
      for (let i = 0; i < 26; i++) {
        const an = -150 + rnd(i, 41) * 300, rr = 150 + rnd(i, 42) * lerp(60, 14, thin), ph = ((t * 0.5 + rnd(i, 43)) % 1);
        const [px, py] = pol(-170, 20, rr + thin * ph * 0, an * 0.62);
        a += dot(px - thin * ph * 160, py, 20, i % 2 ? BW.warm : BW.warmSoft, 0.55 * (1 - thin * 0.75 * ph - thin * 0.2));
      }
      for (let i = 0; i < 5; i++) { const ph = ((t * 1.6 + i / 5) % 1); a += `<line x1="${f1(150 - ph * 220)}" y1="${-110 + i * 55}" x2="${f1(90 - ph * 220)}" y2="${-110 + i * 55}" stroke="${BW.cool}" stroke-width="9" stroke-linecap="round" opacity="${f1(0.8 * Math.sin(ph * Math.PI))}"/>`; }
      a += face(-170, 20, 1.25, 'smile', { eye: 'smile' });
      a += uchiwa(250, 40, sw + 24, 1.1) + `</g>`;
      a += g(badge('うちわ', { fill: BW.coolD, size: 46, pad: 36 }), { x: -260, y: -250 });
      a += g(lab(150, 230, 'そうが うすく なる', 1, { col: BW.coolD, size: 42 }), { o: prog(t, cueF(1, 0.5), 0.3) });
      a += g(word(200, -210, 'すずしい', 1, { col: BW.coolD, size: 60 }), { o: prog(t, cueF(0, 0.5), 0.3) });
      out += pop(a, t, 0.2, cx, cy);
    }
    // みぎ：ふとん
    if (bO > 0) {
      const cx = 1400, cy = 500;
      let b = card(820, 640) + `<clipPath id="futc"><rect x="-390" y="-300" width="780" height="600" rx="24"/></clipPath><g clip-path="url(#futc)"><rect x="-390" y="-300" width="780" height="600" fill="#e9eef6"/><rect x="-390" y="150" width="780" height="150" fill="#d9c9a8"/>`;
      // しきぶとん・まくら・かお・かけぶとん
      b += `<rect x="-330" y="110" width="660" height="50" rx="20" fill="#f3f0e8" stroke="#cfc6b4" stroke-width="5"/><rect x="-320" y="56" width="150" height="60" rx="26" fill="#fff" stroke="#cfc6b4" stroke-width="5"/>`;
      b += `<circle cx="-236" cy="28" r="56" fill="${BW.skin}"/><path d="M-292 24A56 56 0 0 1 -180 20Q-210 -10 -240 -4Q-270 -12 -292 24Z" fill="${BW.hair}"/><path d="M-262 30q8 8 16 0M-226 30q8 8 16 0" fill="none" stroke="${BW.ink}" stroke-width="5" stroke-linecap="round"/><path d="M-246 52q8 6 16 0" fill="none" stroke="${BW.lip}" stroke-width="5" stroke-linecap="round"/>`;
      // ふとんの なかの あたたかい くうき（うごかない）
      b += `<ellipse cx="70" cy="60" rx="250" ry="76" fill="${BW.warm}" opacity="${0.3 + 0.06 * Math.sin(t * 2)}"/>`;
      for (let i = 0; i < 16; i++) b += dot(-130 + rnd(i, 51) * 400, 30 + rnd(i, 52) * 70 + Math.sin(t * 1.2 + i) * 3, 16, BW.warmSoft, 0.7);
      b += `<path d="M-190 110Q-200 -20 -60 -30Q120 -50 300 -10Q340 40 330 110Z" fill="#8fb7d9" stroke="#6f9fc4" stroke-width="6" stroke-linejoin="round" opacity="0.82"/><path d="M-120 -10Q-110 50 -116 108M40 -30Q50 40 44 108M200 -24Q212 40 206 108" stroke="#6f9fc4" stroke-width="5" opacity="0.7"/>`;
      b += [0, 1, 2].map(i => text(-150 + i * 40, -90 - i * 44, 'z', { size: 44 + i * 14, w: 900, fill: C.muted })).join('') + `</g>`;
      b += g(badge('ふとん', { fill: BW.warmD, size: 46, pad: 36 }), { x: -260, y: -250 });
      b += g(lab(60, 230, 'くうきを うごかさない', 1, { col: BW.warmD, size: 42 }), { o: prog(t, cueF(2, 0.4), 0.3) });
      b += g(word(200, -210, 'あったかい', 1, { col: BW.warmD, size: 60 }), { o: prog(t, cueF(2, 0.7), 0.3) });
      out += g(b, { x: cx, y: cy, o: bO, s: lerp(0.94, 1, eo(bO)) });
    }
    return out + topBadge();
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['いきの おんどは ほとんど おなじ', C.ink], ['はーっは そのまま とどく', BW.warmD], ['ふーっは へやの くうきが まざる', BW.coolD]], t, 960, 660, { start: 2.6, step: 0.9, size: 34, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'てのひらに「はーっ」と「ふーっ」を して くらべる', C.ink, c1],
        [okIcon(), 'くちの すぐ まえに てを だして「ふーっ」', C.ink, c2],
        [okIcon(), 'はなした ときと くらべて どうかな？ よそうしてから', C.ink, c3],
        [warnIcon(0.5), 'つよく ふきつづけない。なんかいかで やめる', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 124); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = BW.room) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const ha = Math.floor((t - c1) / 2.4) % 2 === 0, md = ha ? 'ha' : 'fu', [mx, my] = mouthPt(-170, -60, 0.72, md);
        let q = (ha ? haFlow(t, mx, my, 170, 1, 10) : fuFlow(t, mx, my, 170, 1, { n: 14, mixOn: true })) + palm(170, -40, 0.62, { glow: ha ? 0.8 : -0.7 }) + face(-170, -60, 0.72, md, { eye: ha ? 'smile' : 'open' });
        q += word(-20, -210, ha ? 'はーっ' : 'ふーっ', 1, { col: ha ? BW.warmD : BW.coolD, size: 50 });
        p += g(clip('lk1', q) + ctext(0, 212, 'あたたかさを くらべる', { size: 42, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const [mx, my] = mouthPt(-150, -60, 0.72, 'fu');
        let q = fuFlow(t, mx, my, mx + 96, 1, { n: 8, mixOn: false }) + palm(mx + 90, -40, 0.62, {}) + face(-150, -60, 0.72, 'fu');
        q += g(arrow2(mx + 4, 120, mx + 86, 120, C.accent, 9) + arrow2(mx + 86, 120, mx + 4, 120, C.accent, 9), {}) + ctext(mx + 40, 84, 'すぐ まえ', { size: 34, w: 900, fill: C.accent });
        p += g(clip('lk2', q) + ctext(0, 212, 'くちの すぐ まえで', { size: 42, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const mk = (ox, oy, d, lbl) => { const [mx, my] = mouthPt(ox, oy, 0.42, 'fu'); return fuFlow(t, mx, my, mx + d, 1, { n: 8, mixOn: d > 120 }) + palm(mx + d - 4, oy + 10, 0.36, {}) + face(ox, oy, 0.42, 'fu') + ctext(ox + 190, oy + 96, lbl, { size: 30, w: 900, fill: C.ink }); };
        let q = mk(-200, -170, 60, 'すぐ まえ') + mk(-200, 30, 330, 'すこし はなす') + g(bigQ(110), { x: 190, y: -170 });
        p += g(clip('lk3', q) + ctext(0, 212, 'よそうしてから ためす', { size: 42, w: 900, fill: C.ink }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<g transform="translate(-40 -40) rotate(${f1(Math.sin(t * 2.4) * 5)})">${face(0, 0, 1.0, 'o', { eye: 'wide', blush: 0.4 }).replace(/^<g transform="[^"]*">/, '<g>')}</g>`;
        for (let i = 0; i < 3; i++) { const [sx, sy] = pol(-30, -170, 90, t * 150 + i * 120); q += `<g transform="translate(${f1(sx)} ${f1(sy * 0.35 - 110)})">` + spark5(16) + `</g>`; }
        q += g(batsu(46), { x: 190, y: -180, o: prog(t, c4 + 0.8, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.8, 0.3))) });
        p += g(clip('lk4', q, '#fdf1d6') + ctext(0, 212, 'なんかいかで やめる', { size: 42, w: 900, fill: C.red }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
      out += g(b, { o: bO });
    }
    return out;
  },
});
const spark5 = r => { let d = ''; for (let i = 0; i < 10; i++) { const [px, py] = pol(0, 0, i % 2 ? r * 0.45 : r, i * 36 - 90); d += `${i ? 'L' : 'M'}${f1(px)} ${f1(py)}`; } return `<path d="${d}Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`; };

// 9. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「おなじ いきなのに、「はーっ」は あったかくて「ふーっ」は つめたいのは どうして？」へ';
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
