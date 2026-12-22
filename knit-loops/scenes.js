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
const TOPIC = 'セーター';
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
// みのまわり図鑑 動画「セーターは、どうしてよくのびるの？」

// ---------- 編みものの道具 ----------
const KN = { a: '#efc35a', b: '#e3ad3c', line: '#9a6a14', dark: '#c98f2b', pill: '#f8e6ae', warp: '#a9cdea', weft: '#6fa3d6', wline: '#3f6f9f', skin: '#f6d6bd', skinD: '#e0b190', room: '#fbeedd', floor: '#ecd9bd' };
const ptsD = pts => 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
// 編み目1列の道すじ（輪の上が u=0、輪と輪のあいだの下が u=π）
function knitRowPts(cols, w, H, a) {
  const pts = [], n = cols * 24;
  for (let q = 0; q <= n; q++) { const u = -Math.PI + q * Math.PI / 12; pts.push([w / (2 * Math.PI) * (u + a * Math.sin(2 * u)) - w * (cols - 1) / 2, -H / 2 * Math.cos(u)]); }
  return pts;
}
const ptsLen = pts => pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
// 編み地。draw(r) 0..1：その列がどこまで描かれたか。hi：赤くする列（hiK 0..1 でなぞる）
function knit({ rows = 4, cols = 6, w = 170, H = 180, a = 0.95, P = 100, sw = 20, draw = () => 1, hi = -1, hiK = 1 } = {}) {
  let o = '';
  const d = ptsD(knitRowPts(cols, w, H, a));
  for (let r = 0; r < rows; r++) {
    const k = clamp(draw(r)); if (k <= 0) continue;
    const y = (r - (rows - 1) / 2) * P, dash = `pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - k}"`;
    o += `<g transform="translate(0 ${y})"><path d="${d}" ${dash} fill="none" stroke="${KN.line}" stroke-width="${sw + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" ${dash} fill="none" stroke="${r % 2 ? KN.a : KN.b}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (r === hi && hiK > 0) o += `<path d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - clamp(hiK)}" fill="none" stroke="${C.red}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += `</g>`;
  }
  return o;
}
// 引っぱりぐあい k（横）, v（たて）から編み目の形を決める
const knitShape = (k = 0, v = 0, base = { w: 150, H: 180, a: 0.95, P: 100 }) => ({ w: base.w * (1 + 0.6 * k - 0.18 * v), H: base.H * (1 - 0.3 * k + 0.28 * v), a: base.a - 0.5 * k + 0.12 * v, P: base.P * (1 - 0.18 * k + 0.32 * v) });
// 矢印（x1,y1 → x2,y2）
const arrow = (x1, y1, x2, y2, col = C.ochre, sw = 12) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 28, p = q => `${(x2 - Math.cos(a + q) * h).toFixed(1)} ${(y2 - Math.sin(a + q) * h).toFixed(1)}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/><path d="M ${p(0.6)} L ${x2} ${y2} L ${p(-0.6)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
// セーター（まん中が原点）。sag 0..1：形がくずれる。pills 0..1：毛玉
function sweater({ sag = 0, pills = 0 } = {}) {
  const hx = 165 + sag * 70, hy = 210 + sag * 55, cx = 300 + sag * 26, cy = 120 + sag * 60, nk = 62 + sag * 26;
  const slv = d => `<path d="M ${d * 150} -190 L ${d * cx} ${cy} L ${d * (cx - 70)} ${cy + 36} L ${d * 150} -30 Z" fill="${KN.b}" stroke="${KN.line}" stroke-width="7" stroke-linejoin="round"/><path d="M ${d * cx} ${cy} L ${d * (cx - 70)} ${cy + 36} L ${d * (cx - 84)} ${cy + 6} L ${d * (cx - 14)} ${cy - 30} Z" fill="${KN.dark}" stroke="${KN.line}" stroke-width="7" stroke-linejoin="round"/>`;
  let o = slv(-1) + slv(1);
  o += `<path d="M ${-nk} -205 L -165 -180 L -160 -30 Q ${-(hx + 160) / 2 - sag * 18} 90 ${-hx} ${hy} Q 0 ${hy + sag * 46} ${hx} ${hy} Q ${(hx + 160) / 2 + sag * 18} 90 160 -30 L 165 -180 L ${nk} -205 Q 0 ${-160 + sag * 40} ${-nk} -205 Z" fill="${KN.a}" stroke="${KN.line}" stroke-width="7" stroke-linejoin="round"/>`;
  o += `<path d="M ${-nk} -205 Q 0 ${-160 + sag * 40} ${nk} -205" fill="none" stroke="${KN.dark}" stroke-width="20" stroke-linecap="round"/>`;
  o += `<path d="M ${-hx + 6} ${hy - 26} Q 0 ${hy - 26 + sag * 46} ${hx - 6} ${hy - 26}" fill="none" stroke="${KN.dark}" stroke-width="8" opacity="0.8"/>`;
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) o += `<path d="M ${i * 52 - 12} ${-110 + j * 66} l 12 18 l 12 -18" fill="none" stroke="${KN.dark}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>`;
  if (pills > 0) for (let i = 0; i < 16; i++) {
    const k = clamp(pills * 16 - i); if (k <= 0) continue;
    o += `<circle cx="${(rnd(i, 41) - 0.5) * 250}" cy="${-130 + rnd(i, 42) * 300}" r="${(9 + rnd(i, 43) * 7) * back(k)}" fill="${KN.pill}" stroke="${KN.line}" stroke-width="3"/>`;
  }
  return o;
}
// シャツ（まん中が原点）
const shirt = () => `<path d="M -70 -200 L -200 -150 L -250 -20 L -170 10 L -150 -50 L -150 210 L 150 210 L 150 -50 L 170 10 L 250 -20 L 200 -150 L 70 -200 L 0 -150 Z" fill="${KN.warp}" stroke="${KN.wline}" stroke-width="7" stroke-linejoin="round"/><path d="M -70 -200 L 0 -150 L -40 -100 Z M 70 -200 L 0 -150 L 40 -100 Z" fill="#fff" stroke="${KN.wline}" stroke-width="6" stroke-linejoin="round"/><line x1="0" y1="-140" x2="0" y2="205" stroke="${KN.wline}" stroke-width="5"/>` + [-80, -10, 60, 130].map(y => `<circle cx="0" cy="${y}" r="9" fill="#fff" stroke="${KN.wline}" stroke-width="4"/>`).join('');
// 織物（平織り）。n本×n本。dw, df 0..1：たて糸・よこ糸がどこまで出たか
function woven({ n = 8, p = 64, tw = 46, dw = 1, df = 1 } = {}) {
  const L = n * p / 2 + 26, pos = i => (i - (n - 1) / 2) * p;
  let o = '';
  const bar = (x, y, w, h, col) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${col}" stroke="${KN.wline}" stroke-width="4"/>`;
  for (let j = 0; j < n; j++) { const k = clamp(df * n - j); if (k > 0) o += bar(-L, pos(j) - tw / 2, 2 * L * k, tw, KN.weft); }
  for (let i = 0; i < n; i++) { const k = clamp(dw * n - i); if (k > 0) o += bar(pos(i) - tw / 2, -L, tw, 2 * L * k, KN.warp); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i + j) % 2 === 0 && clamp(df * n - j) >= 1 && clamp(dw * n - i) >= 1)
    o += `<rect x="${pos(i) - p / 2 + 2}" y="${pos(j) - tw / 2}" width="${p - 4}" height="${tw}" fill="${KN.weft}"/><line x1="${pos(i) - p / 2 + 2}" y1="${pos(j) - tw / 2}" x2="${pos(i) + p / 2 - 2}" y2="${pos(j) - tw / 2}" stroke="${KN.wline}" stroke-width="4"/><line x1="${pos(i) - p / 2 + 2}" y1="${pos(j) + tw / 2}" x2="${pos(i) + p / 2 - 2}" y2="${pos(j) + tw / 2}" stroke="${KN.wline}" stroke-width="4"/>`;
  return o;
}
// 目のならび（表の目 V・裏の目 ⌒）。kinds：列ごとに 1=表, 0=裏
function stitchStrip(kinds, cw, { rh = 70, rows = 3, hi = -1 } = {}) {
  const n = kinds.length;
  let o = '';
  kinds.forEach((kd, c) => {
    const x = (c - (n - 1) / 2) * cw;
    o += `<rect x="${x - cw / 2}" y="${-rows * rh / 2}" width="${cw}" height="${rows * rh}" fill="${kd ? KN.a : KN.dark}" stroke="${KN.line}" stroke-width="4"/>`;
    for (let r = 0; r < rows; r++) {
      const y = (r - (rows - 1) / 2) * rh;
      o += kd ? `<path d="M ${x - cw * 0.3} ${y - rh * 0.3} L ${x} ${y + rh * 0.3} L ${x + cw * 0.3} ${y - rh * 0.3}" fill="none" stroke="${KN.line}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="M ${x - cw * 0.32} ${y + rh * 0.16} Q ${x} ${y - rh * 0.5} ${x + cw * 0.32} ${y + rh * 0.16}" fill="none" stroke="${KN.pill}" stroke-width="9" stroke-linecap="round"/>`;
    }
    if (c === hi) o += `<rect x="${x - cw / 2}" y="${-rows * rh / 2}" width="${cw}" height="${rows * rh}" fill="none" stroke="${C.red}" stroke-width="9"/>`;
  });
  return o;
}
// そでと手。hx：指先の x。AY：そでのまん中の高さ
const HP = [[0, 0], [22, 44], [70, 84], [170, 122], [290, 112], [370, 66], [520, 62], [2400, 74]];
function handProf(d) {
  if (d <= 0) return 0;
  for (let i = 1; i < HP.length; i++) if (d <= HP[i][0]) { const u = (d - HP[i - 1][0]) / (HP[i][0] - HP[i - 1][0]); return lerp(HP[i - 1][1], HP[i][1], u * u * (3 - 2 * u)); }
  return HP[HP.length - 1][1];
}
const CUF = [960, 1090];
function cuffHalf(hx) { let m = 66; for (let x = CUF[0]; x <= CUF[1]; x += 10) m = Math.max(m, handProf(hx - x) + 5); return m; }
function sleeveHand(hx, AY) {
  const up = [], dn = [];
  for (let d = 0; d <= hx + 200; d += 10) { const h = handProf(d); up.push([hx - d, AY - h]); dn.unshift([hx - d, AY + h]); }
  let o = `<path d="${ptsD(up.concat(dn))} Z" fill="${KN.skin}" stroke="${KN.skinD}" stroke-width="7" stroke-linejoin="round"/>`;
  [-34, 0, 34].forEach(dy => { o += `<line x1="${hx - 26}" y1="${AY + dy * 0.8}" x2="${hx - 120}" y2="${AY + dy * 1.2}" stroke="${KN.skinD}" stroke-width="6" stroke-linecap="round"/>`; });
  const ch = cuffHalf(hx), sh = Math.max(ch + 34, handProf(hx - CUF[0]) + 22, handProf(hx - CUF[0] + 90) + 14);
  o += `<path d="M -100 ${AY - 230} Q 500 ${AY - 200} ${CUF[0]} ${AY - sh} L ${CUF[0]} ${AY + sh} Q 500 ${AY + 200} -100 ${AY + 230} Z" fill="${KN.a}" stroke="${KN.line}" stroke-width="8" stroke-linejoin="round"/>`;
  for (let i = 0; i < 9; i++) for (let j = -2; j <= 2; j++) { const x = 60 + i * 100, y = AY + j * 62 * (1 - i * 0.045); o += `<path d="M ${x - 14} ${y - 10} l 14 20 l 14 -20" fill="none" stroke="${KN.dark}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>`; }
  o += `<rect x="${CUF[0]}" y="${AY - ch}" width="${CUF[1] - CUF[0]}" height="${2 * ch}" rx="14" fill="${KN.b}" stroke="${KN.line}" stroke-width="8"/>`;
  for (let i = -3; i <= 3; i++) o += `<line x1="${CUF[0] + 12}" y1="${AY + i * ch / 4}" x2="${CUF[1] - 12}" y2="${AY + i * ch / 4}" stroke="${KN.dark}" stroke-width="7" stroke-linecap="round"/>`;
  return o;
}
const room = () => `<rect width="1920" height="1080" fill="${KN.room}"/><rect y="880" width="1920" height="200" fill="${KN.floor}"/>`;

// 1. つかみ：手首にぴったりのそで口を、幅の広い手が通る
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = room();
    const AY = 330, sw = cue(1) + 0.2;
    const hx = t < sw ? 1500 : lerp(850, 1500, eio(prog(t, cue(1) + 0.9, 2.8)));
    out += sleeveHand(hx, AY);
    const fl = win(t, cue(1) - 0.1, cue(1) + 0.5, 0.3);
    if (fl > 0) out += `<rect width="1920" height="1080" fill="${KN.room}" opacity="${fl}"/>`;
    out += pop(badge('てくびに ぴったり', { fill: C.accent, size: 46 }), t, cue(0) + 1.2, 1025, 585, { end: cue(1) - 0.2 });
    out += pop(badge('はばの ひろい てが とおる', { fill: C.blueUi, size: 46 }), t, cue(1) + 1.2, 1025, 585, { end: cue(3) - 0.2 });
    out += kidShow('S', t, 1740, 860, { s: 0.52, start: cue(1) + 1.6, n: 0, look: [-8, -4] });
    // 問い
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) out += g(card(1000, 170) + text(0, 2, 'けいとも のびている？', { size: 76, w: 900 }), { x: 760, y: 740 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${KN.dark}">セーター</tspan>は、</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして よく のびるの？</text>`, { x: 960, y: 580, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(sweater(), { s: 0.42 }), t, t0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして よく のびるの？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'けいとが、ゴムのように のびるから'], ['②', 'けいとの わの かたちが、かわるから'], ['③', 'あたたまって、けいとが やわらかく なるから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-660" y="-76" width="1320" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1300, 132) +
        `<circle cx="-570" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-570, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-500, 2, s, { size: 50, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 390 + i * 168);
    });
    out += kidShow('B', t, 1740, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1700, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 一本の糸の遠回り
const LP = { rows: 4, cols: 6, w: 170, H: 180, a: 0.95, P: 100, sw: 20 };
const LP_RATIO = ptsLen(knitRowPts(LP.cols, LP.w, LP.H, LP.a)) / (LP.cols * LP.w);
SCENES.push({
  id: 'loop',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const mv = eio(prog(t, cue(3) - 0.2, 0.9));
    const d0 = cue(0) + 0.5, per = (cueE(0) - cue(0) - 1.0) / LP.rows;
    const hiK = eio(prog(t, cue(2) + 0.3, cueE(2) - cue(2) + 0.2));
    const P = knit({ ...LP, draw: r => prog(t, d0 + (LP.rows - 1 - r) * per, per * 0.95), hi: 1, hiK });
    const ps = lerp(1, 0.6, mv), px = 960, py = lerp(500, 380, mv);
    out += g(P, { x: px, y: py, s: ps });
    out += pop(badge('わを つくる', { fill: C.accent, size: 46 }), t, cue(0) + 0.9, 560, 160, { end: cue(1) - 0.2 });
    out += pop(badge('したの れつの わに くぐらせる', { fill: C.blueUi, size: 46 }), t, cue(0) + 3.6, 1220, 160, { end: cue(1) - 0.2 });
    out += pop(badge('あみもの', { fill: KN.dark, size: 58, pad: 48 }), t, cue(1) + 0.2, 960, 160, { end: cue(2) - 0.2 });
    out += pop(badge('わの うえまで いって、もどる', { fill: C.red, size: 48, pad: 40 }), t, cue(2) + 0.6, 960, 160, { end: cue(3) - 0.3 });
    // 長さくらべ
    const bk = prog(t, cue(3) + 0.5, 0.4);
    if (bk > 0) {
      const X0 = 300, L1 = 400, L2 = L1 * LP_RATIO;
      const g1 = eo(prog(t, cue(3) + 0.6, 0.8)), g2 = eo(prog(t, cue(3) + 2.4, 2.2));
      out += g(text(X0, 600, 'はしから はしまで', { size: 40, w: 900, anchor: 'start' }) + `<line x1="${X0}" y1="650" x2="${X0 + L1 * g1}" y2="650" stroke="${C.blueUi}" stroke-width="22" stroke-linecap="round"/>`, { o: bk });
      const b2 = prog(t, cue(3) + 2.2, 0.4);
      out += g(text(X0, 710, 'いとを まっすぐに すると', { size: 40, w: 900, anchor: 'start', fill: C.red }) + `<line x1="${X0}" y1="760" x2="${X0 + L2 * g2}" y2="760" stroke="${C.red}" stroke-width="22" stroke-linecap="round"/>`, { o: b2 });
    }
    out += kidShow('B', t, 1790, 700, { s: 0.48, start: cueE(3) - 0.4, n: 0, side: 'left' });
    return out;
  },
});

// 4. 輪の形が変わるから伸びる
SCENES.push({
  id: 'shape',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const CX = 960, CY = 490, S = 0.85, cols = 5, rows = 4;
    const aO = 1 - prog(t, cue(4) - 0.5, 0.4);
    if (aO > 0) {
      // 横にのばす（0行目）→ ゆるめてもう一度（1行目）→ ゆっくりくり返す（2行目）→ よこ・たて（3行目）
      let k = eio(prog(t, cue(0) + 0.5, 2.4)), v = 0;
      if (t > cue(1) - 0.5) k = Math.max(0, 1 - eio(prog(t, cue(1) - 0.5, 0.6))) + eio(prog(t, cue(1) + 0.4, 2.2)) * (t > cue(1) + 0.1 ? 1 : 0);
      if (t > cue(2) - 0.3) k = 0.5 + 0.5 * Math.cos((t - (cue(2) - 0.3)) * 1.5);
      if (t > cue(3) - 0.5) {
        const k3 = 0.5 + 0.5 * Math.cos((cue(3) - 0.5 - (cue(2) - 0.3)) * 1.5), T3 = cue(3) - 0.5;
        k = k3 * (1 - eio(prog(t, T3, 0.6))) + win(t, T3 + 0.9, T3 + 3.2, 0.9);
        v = win(t, T3 + 3.6, T3 + 6.6, 0.9);
      }
      const sh = knitShape(k, v);
      const hi = t > cue(2) - 0.3 && t < cue(3) - 0.5 ? 1 : -1;
      let a = g(knit({ rows, cols, ...sh, sw: 18, hi, hiK: prog(t, cue(2) - 0.3, 0.6) }), { x: CX, y: CY, s: S });
      const hw = (cols * sh.w / 2 + 40) * S, hh = ((rows - 1) * sh.P / 2 + sh.H / 2 + 20) * S;
      // 横の矢印
      const hA = Math.max(win(t, cue(0) + 0.3, cue(2) - 0.4, 0.3), win(t, cue(3) + 0.2, cue(3) + 2.9, 0.3));
      if (hA > 0) a += g(arrow(CX + hw + 30, CY, CX + hw + 130, CY) + arrow(CX - hw - 30, CY, CX - hw - 130, CY), { o: hA });
      const vA = win(t, cue(3) + 3.0, cue(3) + 6.2, 0.3);
      if (vA > 0) a += g(arrow(CX - hw - 70, CY - 60, CX - hw - 70, CY - 170) + arrow(CX - hw - 70, CY + 60, CX - hw - 70, CY + 170) + arrow(CX + hw + 70, CY - 60, CX + hw + 70, CY - 170) + arrow(CX + hw + 70, CY + 60, CX + hw + 70, CY + 170), { o: vA });
      // 幅のしるし（1行目）
      const wO = win(t, cue(1) + 0.2, cue(2) - 0.4, 0.3);
      if (wO > 0) { const y = 790, x1 = CX - hw + 30, x2 = CX + hw - 30; a += g(`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/><line x1="${x1}" y1="${y - 24}" x2="${x1}" y2="${y + 24}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/><line x1="${x2}" y1="${y - 24}" x2="${x2}" y2="${y + 24}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/>`, { o: wO }); }
      a += pop(badge('まるい わが よこながに つぶれる', { fill: C.accent, size: 46 }), t, cue(0) + 1.4, 960, 150, { end: cue(1) - 0.2 });
      a += pop(badge('ぬのの はばが ひろがる', { fill: C.blueUi, size: 48, pad: 40 }), t, cue(1) + 0.4, 960, 150, { end: cue(2) - 0.3 });
      a += pop(badge('いとは ほとんど のびていない', { fill: C.red, size: 46 }), t, cue(2) + 0.3, 620, 150, { end: cue(3) - 0.3 });
      a += pop(badge('かわったのは わの かたち', { fill: C.accent, size: 46 }), t, cue(2) + 3.2, 1330, 150, { end: cue(3) - 0.3 });
      a += pop(badge('たてにも よこにも おおきく のびる', { fill: KN.dark, size: 48, pad: 40 }), t, cue(3) + 0.6, 960, 130, { end: cue(4) - 0.5 });
      out += g(a, { o: aO });
    }
    // 5行目：きつく編む・ゆるく編む
    const bO = prog(t, cue(4) - 0.2, 0.5);
    if (bO > 0) {
      const kk = 0.5 - 0.5 * Math.cos(Math.max(0, t - cue(4) - 1.0) * 1.7);
      const tight = knitShape(kk * 0.25, 0, { w: 96, H: 112, a: 0.85, P: 62 }), loose = knitShape(kk * 0.95, 0, { w: 150, H: 190, a: 1.05, P: 104 });
      let b = g(knit({ rows: 5, cols: 5, ...tight, sw: 15 }), { x: 520, y: 520 }) + g(knit({ rows: 3, cols: 3, ...loose, sw: 17 }), { x: 1340, y: 520 });
      b += pop(badge('きつく あむ', { fill: C.blueUi, size: 46 }), t, cue(4) + 0.2, 520, 250) + pop(badge('ゆるく あむ', { fill: KN.dark, size: 46 }), t, cue(4) + 0.6, 1340, 250);
      b += pop(badge('ゆるいほど、かたちを かえやすい', { fill: C.accent, size: 50, pad: 44 }), t, cue(4) + 3.0, 960, 130);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. シャツとどこが違う？
SCENES.push({
  id: 'woven',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(g(shirt(), { s: 0.95 }), t, cue(0) + 0.3, 360, 500);
    out += pop(badge('シャツ', { fill: KN.wline, size: 46 }), t, cue(0) + 0.8, 360, 200);
    const WX = 980, WY = 510;
    const zk = prog(t, cue(1) - 0.2, 0.5);
    if (zk > 0) {
      out += g(`<line x1="470" y1="470" x2="${WX - 250}" y2="${WY}" stroke="${KN.wline}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: zk });
      const dw = prog(t, cue(1) + 0.3, 2.0), df = prog(t, cue(1) + 2.5, 2.0);
      // のびにくい（2行目）：ほんの少しだけゆれる。ななめ（3行目）：少しのびる
      const pull = win(t, cue(2) + 0.3, cue(3) - 0.5, 0.5) * (0.5 + 0.5 * Math.sin((t - cue(2)) * 4));
      const dg = eio(prog(t, cue(3) + 0.3, 1.4));
      const tf = `translate(${WX} ${WY}) rotate(-45) scale(${1 + 0.15 * dg} ${1 - 0.11 * dg}) rotate(45) scale(${1 + 0.012 * pull})`;
      out += `<g transform="${tf}" opacity="${zk}">${woven({ dw, df, p: 52, tw: 37 })}</g>`;
      out += pop(badge('たての いと', { fill: '#6f9fc9', size: 42 }), t, cue(1) + 0.6, WX - 150, 150, { end: cue(2) - 0.2 });
      out += pop(badge('よこの いと', { fill: KN.wline, size: 42 }), t, cue(1) + 2.8, WX + 170, 150, { end: cue(2) - 0.2 });
      const hA = win(t, cue(2) + 0.2, cue(3) - 0.4, 0.3);
      if (hA > 0) out += g(arrow(WX + 255, WY, WX + 335, WY) + arrow(WX - 255, WY, WX - 335, WY) + arrow(WX, WY - 252, WX, WY - 318) + arrow(WX, WY + 252, WX, WY + 318), { o: hA });
      out += pop(badge('たてにも よこにも のびにくい', { fill: C.blueUi, size: 46 }), t, cue(2) + 0.6, WX, 115, { end: cue(3) - 0.3 });
      const dA = prog(t, cue(3) + 0.2, 0.3);
      if (dA > 0) out += g(arrow(WX + 232, WY - 232, WX + 295, WY - 295) + arrow(WX - 232, WY + 232, WX - 295, WY + 295), { o: dA });
      out += pop(badge('ななめに すこし のびる', { fill: C.accent, size: 46 }), t, cue(3) + 0.8, WX - 80, 115);
    }
    out += kidShow('K', t, 1730, 850, { s: 0.72, start: cueE(3) - 0.6, n: 0, side: 'left' });
    return out;
  },
});

// 6. ゴム編みは、さらに横に伸びる
SCENES.push({
  id: 'rib',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const RIB = [1, 0, 1, 0, 1, 0, 1, 0], PLAIN = [1, 1, 1, 1, 1, 1, 1, 1];
    const pk = eio(prog(t, cue(2) + 1.2, 2.6));
    const up = eio(prog(t, cue(2) - 0.4, 0.7));
    const RY = lerp(520, 640, up), cwR = lerp(90, 168, pk), cwP = lerp(90, 118, pk);
    const blink = t > cue(1) && t < cue(2) - 0.4 ? (t < cue(1) + (cueE(1) - cue(1)) * 0.5 ? 2 : 3) : -1;
    out += pop(g(stitchStrip(RIB, cwR, { hi: blink }), {}), t, cue(0) + 0.4, 960, RY);
    out += pop(badge('ゴムあみ', { fill: KN.dark, size: 54, pad: 46 }), t, cue(0) + 0.8, lerp(960, 420, up), lerp(170, RY - 170, up));
    // 表の目・裏の目
    const lab = (str, col, c, x, t0) => {
      const k = win(t, t0, cue(2) - 0.5, 0.3), cx = 960 + (c - 3.5) * 90;
      return k <= 0 ? '' : g(`<line x1="${cx}" y1="${RY - 112}" x2="${x}" y2="${RY - 172}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`, { o: k }) + pop(badge(str, { fill: col, size: 46 }), t, t0, x, RY - 205, { end: cue(2) - 0.5 });
    };
    out += lab('おもての め', C.accent, 2, 700, cue(1) + 0.3) + lab('うらの め', C.blueUi, 3, 1230, cue(1) + (cueE(1) - cue(1)) * 0.5);
    // ふつうの編み方とくらべる
    if (up > 0) {
      out += g(stitchStrip(PLAIN, cwP), { x: 960, y: 300, o: up });
      out += pop(badge('ふつうの あみかた', { fill: C.blueUi, size: 46 }), t, cue(2) - 0.1, 420, 150);
      const aO = prog(t, cue(2) + 1.0, 0.3);
      const ar = (y, hw) => arrow(960 + hw + 24, y, 960 + hw + 104, y) + arrow(960 - hw - 24, y, 960 - hw - 104, y);
      out += g(ar(300, cwP * 4) + ar(RY, cwR * 4), { o: aO });
      out += pop(badge('よこに、さらに おおきく のびる', { fill: C.accent, size: 50, pad: 44 }), t, cue(2) + 3.4, 1180, RY - 170);
    }
    return out;
  },
});

// 7. 伸びるかわりの弱み
SCENES.push({
  id: 'weak',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const half = (cueE(1) - cue(1)) * 0.5;
    const sag = eio(prog(t, cue(1) + 0.3, 1.6)), shr = eio(prog(t, cue(1) + half + 0.2, 1.6)), pil = prog(t, cue(2) + 0.4, 2.6);
    const Y = 500, S = 0.74;
    out += pop(g(sweater({ sag }), { s: S }), t, cue(0) + 0.3, 380, Y);
    out += pop(g(sweater(), { s: S * lerp(1, 0.66, shr) }), t, cue(0) + 0.6, 960, Y);
    if (shr > 0) out += g(`<path d="M -255 -160 L -255 190 M 255 -160 L 255 190" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12" fill="none"/>`, { x: 960, y: Y, o: shr * 0.8 });
    out += pop(g(sweater({ pills: pil }), { s: S }), t, cue(0) + 0.9, 1540, Y);
    out += pop(badge('にがてな ことも ある', { fill: C.accent, size: 50, pad: 44 }), t, cue(0) + 1.4, 960, 150);
    out += pop(badge('かたちが くずれる', { fill: C.redUi, size: 44 }), t, cue(1) + 0.5, 380, 790);
    out += pop(badge('ちぢむ', { fill: C.blueUi, size: 44 }), t, cue(1) + half + 0.4, 960, 790);
    out += pop(badge('けだまが できる', { fill: KN.dark, size: 44 }), t, cue(2) + 0.6, 1540, 790);
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1340, 170) + `<circle cx="-580" cy="0" r="50" fill="${C.accent}"/>` + text(-580, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-490, 2, 'けいとの わの かたちが、かわるから', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 380, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['いとは ほとんど のびない', C.red], ['わの かたちが かわる', C.accent], ['ぬのの はばが ひろがる', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const loopIc = `<path d="M -66 26 Q -40 26 -44 0 Q -52 -34 -30 -34 Q -8 -34 -16 0 Q -20 26 6 26" fill="none" stroke="${KN.dark}" stroke-width="9" stroke-linecap="round"/><path d="M 44 -30 L 44 30 M 14 0 L 74 0" stroke="${KN.wline}" stroke-width="9" stroke-linecap="round"/>`;
      const items = [
        [`<g transform="translate(-48 0) scale(0.15)">${sweater()}</g><g transform="translate(40 0) scale(0.14)">${shirt()}</g>`, 'そでぐちと シャツを みくらべる', C.ink],
        [loopIc, 'おりかえす ところと じゅうじの ところを さがす', C.ink],
        [`<g transform="translate(-10 0)">${stitchStrip([1, 0, 1], 34, { rh: 30, rows: 2 })}</g>`, 'そでぐちと むねの あみめを くらべる', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'つよく ひっぱらないで、やさしく さわろう', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(120, 2, s, { size: 48, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 340 + i * 135);
      });
      b += kidShow('K', t, 1720, 850, { s: 0.8, start: cue(1) + 0.8, n: 0, bubble: false });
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
    out += g(text(0, 0, 'くわしくは サイトの「セーターは どうして よく のびるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 800, o: prog(t, 2.0, 0.5) });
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
