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
const TOPIC = 'いぬの め';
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
// みのまわり図鑑 動画「いぬには、どんな いろが みえて いるの？」
// 出どころ：everyday-trivia trivia/dog-basics.md「目：白黒ではなく、2種類の錐体で色を見る」（絵の見本：assets/figures-dog2.js の db-cones・db-redgreen・db-acuity・db-look-toys、メモ：ideas/notes/dog-colors.md）
// 色の約束：いぬ＝ちゃいろ、むらさきの すいたい＝むらさき、きみどりの すいたい＝きみどり、ひとの みえかた＝そのままの いろ、いぬの みえかた＝あかと みどりを まぜた いろ（そうぞうの え）
const DG = {
  dog: '#dba66c', dogD: '#a8743f', muzzle: '#eccba3', line: '#6b4a2f', tongue: '#ee8f9c', tongueD: '#c25a6a', mouth: '#7a3b3b', nose: '#3a2a22', blood: '#d9483b', collar: '#3f78c4',
};
const DC = { sky: '#dff1fb', grass: '#5aaa3c', grassD: '#3f7a36', ball: '#d9443a', blue: '#3f78c4', vio: '#8f6fd6', vioD: '#5d43a0', yg: '#9bbf3a', ygD: '#6c8a1e', cell: '#e8d9c0', cellD: '#b59f7c',
  hr: '#e8412c', hg: '#36b24a', hb: '#2f7de1', dusk: '#1b2536' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1), F2 = v => v.toFixed(2);
const note = (str, t, start, end, fill, x, y = 150, maxW = 650) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
const warnIcon = () => `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
const qMark = (x, y, t, o = 1, size = 150, col = C.ochre) => g(text(0, 0, '？', { size, w: 900, fill: col, extra: 'stroke="#fffaf0" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), { x, y: y + Math.sin(t * 3) * 8, o });
const titleLine = (inner, y, t, st, size = 108) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
const outl = 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"';
// いぬの みえかた（あかと みどりを まぜる。そうぞうの え）と、しろくろ
const FILT = `<filter id="dogvis" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="matrix" values="0.5 0.5 0 0 0  0.5 0.5 0 0 0  0 0 1 0 0  0 0 0 1 0"/></filter>` +
  `<filter id="gray" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="saturate" values="0"/></filter>`;
const asDog = inner => `<g filter="url(#dogvis)">${inner}</g>`;
const asGray = (inner, o = 1) => o <= 0.001 ? '' : `<g filter="url(#gray)" opacity="${F2(clamp(o))}">${inner}</g>`;
// しばふ（gy から 下）
const lawn = (gy, x0 = 0, w = 1920, h = 1080) => `<rect x="${x0}" y="${gy}" width="${w}" height="${h - gy}" fill="${DC.grass}"/>` +
  Array.from({ length: Math.ceil(w / 84) }, (_, i) => `<path d="M ${x0 + i * 84 + 20} ${gy + 4} q 6 -34 16 -44 q -2 24 6 44 Z" fill="${DC.grassD}"/>`).join('') +
  Array.from({ length: Math.ceil(w / 120) }, (_, i) => `<path d="M ${x0 + i * 120 + 60} ${gy + 90 + (i % 3) * 60} q 5 -26 12 -34 q -1 18 6 34 Z" fill="${DC.grassD}" opacity="0.7"/>`).join('');
const skyBg = () => `<rect width="1920" height="1080" fill="${DC.sky}"/>` + cloud(1560, 170, 0.9) + cloud(360, 230, 0.6);
// ボール（rot: ころがる かいてん）
const ball = (r, col, rot = 0) => `<ellipse cx="0" cy="${r * 0.96}" rx="${r * 0.9}" ry="${r * 0.16}" fill="#000" opacity="0.12"/><circle r="${r}" fill="${col}"/><g transform="rotate(${F1(rot)})"><path d="M ${-r * 0.7} ${-r * 0.2} Q 0 ${-r * 0.55} ${r * 0.7} ${-r * 0.2}" fill="none" stroke="#fff" stroke-width="${r * 0.12}" opacity="0.55" stroke-linecap="round"/><path d="M ${-r * 0.6} ${r * 0.4} Q 0 ${r * 0.1} ${r * 0.6} ${r * 0.4}" fill="none" stroke="#000" stroke-width="${r * 0.1}" opacity="0.14" stroke-linecap="round"/></g><circle cx="${-r * 0.35}" cy="${-r * 0.4}" r="${r * 0.18}" fill="#fff" opacity="0.5"/>`;
// いぬの かお（まえから。まん中が 0,0、よこ ±190、たて -150〜140）
function dogFace(t, { eye = 'open', tongue = 0 } = {}) {
  const bl = (t % 3.7) < 0.14;
  let s = `<path d="M -118 -96 Q -206 -112 -196 10 Q -186 86 -140 60 Q -104 0 -118 -96 Z" fill="${DG.dogD}" stroke="${DG.line}" stroke-width="6" stroke-linejoin="round"/><path d="M 118 -96 Q 206 -112 196 10 Q 186 86 140 60 Q 104 0 118 -96 Z" fill="${DG.dogD}" stroke="${DG.line}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<ellipse cx="0" cy="-10" rx="146" ry="136" fill="${DG.dog}" stroke="${DG.line}" stroke-width="6"/><ellipse cx="0" cy="56" rx="80" ry="62" fill="${DG.muzzle}"/>`;
  if (tongue > 0) s += `<path d="M -22 84 Q -24 ${F1(84 + 50 * tongue)} 0 ${F1(88 + 54 * tongue)} Q 24 ${F1(84 + 50 * tongue)} 22 84 Z" fill="${DG.tongue}" stroke="${DG.tongueD}" stroke-width="4"/>`;
  s += `<ellipse cx="0" cy="26" rx="28" ry="20" fill="${DG.nose}"/><ellipse cx="-8" cy="20" rx="8" ry="5" fill="#fff" opacity="0.5"/><path d="M 0 46 L 0 66 M -34 76 Q -16 92 0 66 Q 16 92 34 76" fill="none" stroke="${DG.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  [-1, 1].forEach(sd => { s += (bl || eye === 'closed') ? `<path d="M ${sd * 62 - 18} -34 q 18 12 36 0" fill="none" stroke="${DG.nose}" stroke-width="7" stroke-linecap="round"/>` : `<circle cx="${sd * 62}" cy="-36" r="19" fill="${DG.nose}"/><circle cx="${sd * 62 + 6}" cy="-42" r="6" fill="#fff"/>`; });
  return s;
}
// すいたい（いろを かんじる さいぼう。上が とがった ほう。たて -80〜90）
function coneCell(col, lit = 0, t = 0) {
  const dk = mix(col, '#000000', 0.3), lt = mix(col, '#ffffff', 0.4);
  return (lit > 0 ? `<ellipse cx="0" cy="-10" rx="60" ry="96" fill="${col}" opacity="${F2(0.4 * lit)}" filter="url(#soft)"/>` : '') +
    `<rect x="-5" y="44" width="10" height="34" fill="${dk}"/><ellipse cx="0" cy="82" rx="18" ry="8" fill="${dk}"/>` +
    `<path d="M -9 -78 Q 0 -86 9 -78 L 24 -12 L -24 -12 Z" fill="${col}" stroke="${dk}" stroke-width="4" stroke-linejoin="round"/>` +
    `<ellipse cx="0" cy="18" rx="27" ry="34" fill="${lt}" stroke="${dk}" stroke-width="4"/><circle cx="0" cy="24" r="10" fill="${dk}"/>` +
    `<path d="M -12 -56 L -4 -24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>`;
}
// おとなと こども（みてみようの 小さな 絵）
const adultPic = `<rect x="-30" y="-150" width="60" height="110" rx="24" fill="${C.blueUi}"/><rect x="-22" y="-50" width="18" height="52" rx="8" fill="#3b4a5c"/><rect x="4" y="-50" width="18" height="52" rx="8" fill="#3b4a5c"/><circle cx="0" cy="-184" r="34" fill="#f6d6bd"/><path d="M -35 -186 Q -36 -224 0 -222 Q 36 -224 35 -186 Q 20 -206 0 -206 Q -20 -206 -35 -186 Z" fill="#3a2a22"/>`;
const kidPic = `<rect x="-22" y="-96" width="44" height="66" rx="18" fill="#e0715f"/><rect x="-16" y="-36" width="13" height="38" rx="6" fill="#35657f"/><rect x="3" y="-36" width="13" height="38" rx="6" fill="#35657f"/><circle cx="0" cy="-122" r="28" fill="#f6d6bd"/><path d="M -29 -124 Q -30 -154 0 -152 Q 30 -154 29 -124 Q 16 -140 0 -140 Q -16 -140 -29 -124 Z" fill="#3a2a22"/>`;
//   pant: ハアハアの つよさ 0〜1（口があいて 舌が出る。1びょうに 5かいの 速さで うごく）
//   walk: 足の うごき 0〜1（run で 大きく）、red: 舌の 赤さ 0〜1、hl: むねを 目立たせる 0〜1
function dogPic(t, { pant = 0, walk = 0, run = 0, red = 0, hl = 0, wag = 1, eye = 'open' } = {}) {
  const ph = t * Math.PI * 10, br = pant * Math.sin(ph), col = DG.dog, dk = DG.dogD, ln = DG.line, sp = run ? 13 : 7, am = (run ? 34 : 20) * walk;
  const leg = (x, back, off) => { const a = Math.sin(t * sp + off) * am; return `<g transform="rotate(${F1(a)} ${x} -104)"><rect x="${x - 16}" y="-118" width="32" height="112" rx="15" fill="${back ? dk : col}" stroke="${ln}" stroke-width="5"/><ellipse cx="${x + 7}" cy="-8" rx="23" ry="12" fill="${back ? dk : col}" stroke="${ln}" stroke-width="5"/></g>`; };
  let o = `<ellipse cx="10" cy="4" rx="170" ry="14" fill="#000" opacity="0.08"/>`;
  o += `<g transform="translate(0 ${F1(-Math.abs(Math.sin(t * sp)) * (run ? 14 : 4) * walk)})">`;
  o += `<path d="M -112 -132 Q -168 -150 -160 -222" fill="none" stroke="${ln}" stroke-width="30" stroke-linecap="round" transform="rotate(${F1(Math.sin(t * 9) * 9 * wag)} -112 -132)"/><path d="M -112 -132 Q -168 -150 -160 -222" fill="none" stroke="${dk}" stroke-width="21" stroke-linecap="round" transform="rotate(${F1(Math.sin(t * 9) * 9 * wag)} -112 -132)"/>`;
  o += leg(-92, true, Math.PI) + leg(84, true, 0);
  o += `<ellipse cx="0" cy="-116" rx="124" ry="${F1(60 + 3.5 * br)}" fill="${col}" stroke="${ln}" stroke-width="5"/><ellipse cx="14" cy="-84" rx="78" ry="${F1(24 + 2 * br)}" fill="${DG.muzzle}" opacity="0.7"/>`;
  if (hl > 0.01) o += `<ellipse cx="44" cy="-112" rx="${F1(66 + 5 * br)}" ry="${F1(52 + 5 * br)}" fill="none" stroke="${C.yellow}" stroke-width="9" opacity="${F2(hl)}"/>`;
  o += leg(-62, false, 0) + leg(56, false, Math.PI);
  // くび・あたま
  o += `<path d="M 62 -160 Q 92 -206 112 -244 L 176 -196 Q 150 -140 104 -92 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/><path d="M 86 -178 L 150 -150" stroke="${DG.collar}" stroke-width="17" stroke-linecap="round"/><circle cx="124" cy="-150" r="9" fill="${C.yellow}" stroke="#b98a00" stroke-width="3"/>`;
  let h = '';
  const ja = pant * (18 + 3 * Math.sin(ph)), wv = 6 * Math.sin(ph) * pant, jr = ja * Math.PI / 180;
  if (pant > 0.05) {
    // 下あご・口の中・舌
    h += `<g transform="rotate(${F1(ja)} 30 12)"><path d="M 26 8 L 88 4 Q 102 10 92 20 L 30 28 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/></g>`;
    h += `<path d="M 30 10 L 104 4 L ${F1(30 + 66 * Math.cos(jr) - 2 * Math.sin(jr))} ${F1(12 + 66 * Math.sin(jr) + 2 * Math.cos(jr))} Z" fill="${DG.mouth}"/>`;
    const tc = mix(DG.tongue, DG.blood, clamp(red) * 0.75), ty = 46 * clamp(pant * 1.3) + wv;
    h += `<path d="M 44 12 Q 80 4 94 16 Q 110 ${F1(14 + ty)} 94 ${F1(26 + ty)} Q 76 ${F1(30 + ty)} 74 ${F1(10 + ty * 0.55)} Q 68 22 44 24 Z" fill="${tc}" stroke="${DG.tongueD}" stroke-width="4" stroke-linejoin="round"/><path d="M 86 18 Q 92 ${F1(14 + ty * 0.6)} 88 ${F1(18 + ty * 0.8)}" fill="none" stroke="${DG.tongueD}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // あたま と はなづら（ひとつづきの形）
  h += `<path d="M -52 -20 Q -50 -62 -2 -60 Q 38 -58 60 -38 L 102 -34 Q 124 -30 120 -10 Q 116 6 94 8 L 32 14 Q 40 42 12 54 Q -34 64 -50 30 Q -58 6 -52 -20 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>`;
  h += `<path d="M 60 -14 Q 96 -22 114 -10 Q 112 4 94 5 L 44 10 Q 46 -8 60 -14 Z" fill="${DG.muzzle}"/>`;
  if (pant <= 0.05) h += `<path d="M 34 14 Q 62 22 92 9" fill="none" stroke="${ln}" stroke-width="5" stroke-linecap="round"/>`;
  h += `<ellipse cx="112" cy="-24" rx="15" ry="12" fill="${DG.nose}"/><circle cx="108" cy="-28" r="3.5" fill="#fff" opacity="0.6"/>`;
  h += eye === 'closed' ? `<path d="M 12 -24 q 9 7 18 0" fill="none" stroke="${DG.nose}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="22" cy="-24" r="9" fill="${DG.nose}"/><circle cx="25" cy="-27" r="3" fill="#fff"/>`;
  h += `<path d="M -30 -52 Q -72 -54 -68 12 Q -58 42 -34 22 Q -12 -10 -30 -52 Z" fill="${dk}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<g transform="translate(134 ${F1(-216 + 2 * br)})">${h}</g></g>`;
  return o;
}


// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const GY = 520, T = 5.2, q = ((t - 0.2) % T + T) % T / T;
    const bx = lerp(-80, 2400, q), dx = bx - 330;
    const park = lawn(GY) + g(ball(34, DC.ball, bx * 1.7), { x: bx, y: 580 }) + g(dogPic(t, { walk: 1, run: 1, pant: 0.6 }), { x: dx, y: 618, s: 0.72 });
    let out = FILT + skyBg() + park;
    const gO = win(t, mid(1, 0.25), cue(3) + 0.5, 0.6);
    out += asGray(skyBg() + park, gO) + topBadge();
    out += g(text(0, 0, 'しろくろ？', { size: 120, w: 900, fill: C.ink, extra: outl }), { x: 960, y: 250, o: win(t, mid(1, 0.45), cue(3) + 0.3, 0.3), s: lerp(0.9, 1, eo(prog(t, mid(1, 0.45), 0.4))) });
    out += kidShow('S', t, 1690, 900, { s: 0.5, start: cue(2) - 1.0, n: 0, bubble: false });
    out += talkBubble('S', 1390, 770, 1632, 752);   // 走りぬける犬にかぶらないよう、吹き出しは犬の通り道より下・左に置く
    out += qMark(960, 250, t, win(t, cue(3) + 0.5, cueE(3) + 0.6, 0.3), 200);
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 210);
      out += titleLine('いぬには', 360, t, t0 + 0.6);
      out += titleLine(`どんな <tspan fill="${DC.vioD}">いろ</tspan>が みえて いるの？`, 530, t, t0 + 1.1, 96);
      out += pop(g(dogFace(t), { s: 0.62 }), t, t0 + 1.7, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'いぬには せかいが どう みえる？', { size: 62, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'しろと くろだけ'], ['②', 'いろは あるけど あかと みどりが にがて'], ['③', 'ひとと まったく おなじ いろ']];
    const cur = curLine(), osz = Math.min(...opts.map(o => fit(o[1], 900, 54)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += pop(g(dogFace(t), { s: 0.5 }), t, 0.8, 1690, 220);
    out += kidShow('S', t, 1700, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 目の おくの すいたい：人は 3しゅるい、いぬは 2しゅるい
SCENES.push({
  id: 'cones',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.4);
    if (aO > 0) {
      const EX = 470, EY = 480, ZX = 1330, ZY = 500, ZR = 270;
      let a = g(eyeIcon(2.3), { x: EX, y: EY }) + ctext(EX, EY + 290, 'め', { size: 60, w: 900, fill: C.muted });
      const zO = prog(t, mid(0, 0.3), 0.5);
      if (zO > 0) {
        let cells = `<rect x="-300" y="-300" width="600" height="600" fill="#fbe9dc"/><rect x="-300" y="150" width="600" height="150" fill="#e9b9a0"/>`;
        for (let i = 0; i < 7; i++) { const x = -240 + i * 80, lit = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3); cells += g(coneCell(DC.cell, lit * 0.8, t), { x, y: 60 + Math.sin(t * 2 + i) * 4, s: 1.25 }); }
        a += g(`<line x1="${EX + 110}" y1="${EY - 10}" x2="${ZX - ZR}" y2="${ZY}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/><circle cx="${EX + 60}" cy="${EY}" r="60" fill="none" stroke="${C.blueUi}" stroke-width="7"/>` +
          g(`<clipPath id="cnz"><circle r="${ZR - 6}"/></clipPath><circle r="${ZR}" fill="#fff" stroke="${C.blueUi}" stroke-width="12" filter="url(#shadow)"/><g clip-path="url(#cnz)">${cells}</g>`, { x: ZX, y: ZY, s: lerp(0.85, 1, eo(zO)) }), { o: zO });
        a += g(ctext(ZX, ZY + 200, 'めの おく', { size: 40, w: 900, fill: C.redUi }), { o: zO });
      }
      a += note('いろを かんじる ちいさな さいぼう', t, mid(0, 0.5), cue(1) - 0.2, C.ink, ZX, 130, 760);
      a += pop(badge('すいたい', { fill: C.blueUi, size: 68, pad: 54 }), t, cue(1) + 0.3, ZX, 130);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.4);
    if (bO > 0) {
      const HX = 440, DX = 1120, CY = 500, st2 = mid(2, 0.25), st4 = mid(4, 0.45);
      let b = note('いろを かんじる さいぼう「すいたい」', t, cue(2) - 0.1, 1e9, C.blueUi, 1180, 118, 800);
      b += pop(card(600, 600) + ctext(0, -246, 'ひと', { size: 52, w: 900, fill: C.blueUi }) + g(eyeIcon(0.72), { y: -120 }), t, cue(2), HX, CY);
      [[DC.hr, 'あか'], [DC.hg, 'みどり'], [DC.hb, 'あお']].forEach(([c, lab], i) => {
        b += pop(coneCell(c, 0.5 + 0.5 * Math.sin(t * 4 + i * 2)) + ctext(0, 122, lab, { size: 34, w: 900, fill: c }), t, st2 + i * 0.75, HX - 150 + i * 150, CY + 70);
      });
      b += pop(ctext(0, 0, '3しゅるい', { size: 60, w: 900, fill: C.blueUi }), t, mid(2, 0.8), HX, CY + 252);
      b += pop(card(600, 600) + ctext(0, -246, 'いぬ', { size: 52, w: 900, fill: DG.dogD }) + g(dogFace(t), { y: -116, s: 0.52 }), t, cue(3) + 0.2, DX, CY);
      b += pop(card(430, 200) + ctext(0, -56, '1989ねん', { size: 40, w: 900, fill: C.ink }) + ctext(0, 0, 'アメリカの だいがくの', { size: 32, w: 700, fill: C.muted }) + ctext(0, 48, 'けんきゅう', { size: 32, w: 700, fill: C.muted }), t, mid(3, 0.15), 1670, 330);
      const qO = win(t, mid(3, 0.5), st4, 0.3);
      b += qMark(DX, CY + 90, t, qO, 150);
      [DC.vio, DC.yg].forEach((c, i) => { b += pop(coneCell(c, 0.5 + 0.5 * Math.sin(t * 4 + i * 2)), t, st4 + i * 0.5, DX - 80 + i * 160, CY + 70); });
      b += pop(ctext(0, 0, '2しゅるい', { size: 60, w: 900, fill: DG.dogD }), t, st4 + 1.0, DX, CY + 252);
      out += g(b, { o: bO });
    }
    out += kidShow('K', t, 1700, 850, { s: 0.8, start: cue(5) - 1.0, n: 0, bubble: false });
    out += talkBubble('K', 1660, 560, 1780, 716);
    return out;
  },
});

// 4. むらさきと きみどりの 2しゅるい。しろくろでは ない
SCENES.push({
  id: 'two',
  draw(t) {
    let out = FILT + `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      const X0 = 260, X1 = 1660, BY = 690, xV = 420, xY = 1010;
      let a = `<linearGradient id="spec" x1="0" x2="1"><stop offset="0" stop-color="#7a4fd0"/><stop offset="0.18" stop-color="#3f6fe0"/><stop offset="0.36" stop-color="#2fb6c4"/><stop offset="0.5" stop-color="#3cc35a"/><stop offset="0.62" stop-color="#d7dc3a"/><stop offset="0.76" stop-color="#ffb02e"/><stop offset="1" stop-color="#e8412c"/></linearGradient>`;
      a += g(`<rect x="${X0}" y="${BY}" width="${X1 - X0}" height="70" rx="20" fill="url(#spec)"/>` + ctext(960, BY + 108, 'ひかりの いろ', { size: 36, w: 900, fill: C.muted }), { o: prog(t, 0.4, 0.5) });
      const bell = (cx, col, k) => { let d = ''; for (let i = -30; i <= 30; i++) { const x = cx + i * 9, y = BY - 4 - 250 * k * Math.exp(-i * i / 130); d += `${i === -30 ? 'M' : ' L'} ${F1(x)} ${F1(y)}`; } return `<path d="${d} L ${cx + 270} ${BY - 4} L ${cx - 270} ${BY - 4} Z" fill="${col}" opacity="0.28"/><path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`; };
      const d0 = cueE(0) - cue(0), sV = mid(0, 0.38), sY = mid(0, 0.62);
      [[xV, DC.vio, DC.vioD, 'むらさきの ひかり', sV], [xY, DC.yg, DC.ygD, 'きみどりの ひかり', sY]].forEach(([x, c, dk, lab, st], i) => {
        const k = eo(prog(t, st, 0.7));
        if (k > 0) a += bell(x, c, k);
        a += pop(coneCell(c, prog(t, st + 0.4, 0.4) * (0.7 + 0.3 * Math.sin(t * 6 + i))), t, cue(0) + 0.3 + i * 0.3, x, 300, { s: 1.5 });
        a += pop(badge(lab, { fill: dk, size: 38 }), t, st + 0.3, x + 280, 240);
      });
      a += g(ctext(1500, 530, 'いちばん よく はんのう', { size: 40, w: 900, fill: C.ink }), { o: prog(t, mid(0, 0.8), 0.4) });
      a += note('すいたいの かずも、ひとより ずっと すくない', t, cue(1) + 0.3, 1e9, C.ink, 1300, 120, 860);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      const LX = 500, RX = 1400, CY = 500;
      const park = `<clipPath id="twc"><rect x="-330" y="-190" width="660" height="400" rx="24"/></clipPath><g clip-path="url(#twc)"><rect x="-330" y="-190" width="660" height="400" fill="${DC.sky}"/>${lawn(60, -330, 660, 210)}` + g(ball(30, DC.ball), { x: 210, y: 150 }) + g(dogPic(t, { wag: 1 }), { x: -70, y: 180, s: 0.85 }) + `</g>`;
      let b = '';
      const xO = prog(t, mid(2, 0.42), 0.3), lx = eo(prog(t, cue(2) - 0.2, 0.5));
      const cardL = (inner, lab, col) => card(740, 600) + ctext(0, -240, lab, { size: fit(lab, 660, 46, 900), w: 900, fill: col }) + inner;
      b += g(cardL(asGray(park), 'しろくろの せかい', C.muted) + g(cross(0, 10, 2.4), { o: xO, s: lerp(1.3, 1, eo(xO)) }) + g(ctext(0, 262, 'これは まちがい', { size: 44, w: 900, fill: C.red }), { o: xO }), { x: LX, y: CY, o: lx, s: lerp(0.92, 1, lx) });
      b += pop(badge('いぬも いろを みて いる', { fill: DC.vioD, size: 56, pad: 44 }), t, mid(2, 0.7), 1380, 300, { end: cue(3) - 0.2 });
      b += pop(g(dogFace(t, { tongue: 0.6 }), { s: 0.9 }), t, mid(2, 0.7) + 0.3, 1380, 560, { end: cue(3) - 0.2 });
      const rO = prog(t, cue(3), 0.4);
      if (rO > 0) {
        let r = card(820, 600) + ctext(0, -240, 'どうぶつの めの おいしゃさんに よると', { size: fit('どうぶつの めの おいしゃさんに よると', 740, 40, 900), w: 900, fill: C.muted });
        const s3 = mid(3, 0.2);
        r += pop(`<circle r="84" fill="${DC.hr}"/>` + ctext(0, 130, 'あか', { size: 44, w: 900, fill: DC.hr }), t, s3, -200, -50) + pop(`<circle r="84" fill="${DC.hg}"/>` + ctext(0, 130, 'みどり', { size: 44, w: 900, fill: DC.hg }), t, s3 + 0.3, 200, -50);
        r += pop(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), t, s3 + 0.7, 0, -50);
        r += pop(ctext(0, 0, 'くべつが つきにくい ひとに にて いる', { size: fit('くべつが つきにくい ひとに にて いる', 740, 44, 900), w: 900, fill: C.ink }), t, mid(3, 0.55), 0, 200);
        b += g(r, { x: RX - 10, y: CY, o: rO, s: lerp(0.92, 1, eo(rO)) });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. あかい ボールが めだたない（みせば）
SCENES.push({
  id: 'redgreen',
  draw(t) {
    const GY = 430, BX = 1090, BY = 640;
    const ground = lawn(GY) + g(ball(52, DC.ball), { x: BX, y: BY });
    let out = FILT + skyBg() + ground;
    const w0 = mid(1, 0.35), wk = eio(prog(t, w0, 1.8)), wx = wk * 1960 - 20;
    if (wk > 0) {
      out += `<clipPath id="rgw"><rect x="0" y="${GY - 60}" width="${F1(wx)}" height="${1080 - GY + 60}"/></clipPath><g clip-path="url(#rgw)">${asDog(ground)}</g>`;
      if (wk < 1) out += `<rect x="${F1(wx - 5)}" y="${GY - 60}" width="10" height="${1080 - GY + 60}" fill="#fff" opacity="0.9"/>`;
    }
    out += topBadge();
    // めだつ（ひとの みえかた）
    const hi = win(t, mid(0, 0.55), w0 - 0.1, 0.3);
    if (hi > 0) {
      const p = 1 + 0.06 * Math.sin(t * 7);
      out += g(`<circle r="${F1(84 * p)}" fill="none" stroke="${C.yellow}" stroke-width="9"/>` + Array.from({ length: 8 }, (_, i) => `<line x1="${F1(Math.cos(i * 0.785) * 104)}" y1="${F1(Math.sin(i * 0.785) * 104)}" x2="${F1(Math.cos(i * 0.785) * 132)}" y2="${F1(Math.sin(i * 0.785) * 132)}" stroke="${C.yellow}" stroke-width="9" stroke-linecap="round"/>`).join(''), { x: BX, y: BY, o: hi });
      out += g(text(0, 0, 'めだつ！', { size: 64, w: 900, fill: C.red, extra: outl }), { x: BX + 250, y: BY - 110, o: hi });
    }
    out += g(text(0, 0, 'めだたない…', { size: 60, w: 900, fill: C.ink, extra: outl }), { x: BX + 280, y: BY - 110, o: win(t, mid(2, 0.5), cue(3) - 0.2, 0.3) });
    // みて いる いぬ（右むきで ボールを みる）
    out += g(dogPic(t, { wag: wk < 1 ? 1 : 0.3 }), { x: 430, y: 760, s: 1.15 });
    out += qMark(700, 400, t, win(t, mid(2, 0.3), cue(4) - 0.2, 0.3), 130);
    out += note('ひとの みえかた', t, 0.5, w0 + 0.6, C.blueUi, 960, 190, 700);
    out += note('いぬの みえかた（そうぞうの え）', t, w0 + 0.9, cue(4) - 0.2, DG.dogD, 960, 190, 900);
    out += kidShow('B', t, 1640, 860, { s: 0.6, start: cue(3) - 1.0, n: 0, end: cue(4) + 0.4 });
    // あか・オレンジ・きいろ・みどり
    const cO = prog(t, cue(4), 0.4);
    if (cO > 0) {
      const cols = [['#e8412c', 'あか'], ['#ff8a2e', 'オレンジ'], ['#ffd23a', 'きいろ'], ['#36b24a', 'みどり']], d4 = cueE(4) - cue(4);
      let c = card(1160, 330) + ctext(-470, -66, 'ひと', { size: 44, w: 900, fill: C.blueUi }) + ctext(-470, 60, 'いぬ', { size: 44, w: 900, fill: DG.dogD }) + ctext(-470, 108, '（そうぞう）', { size: 26, w: 700, fill: C.muted }) + `<line x1="-540" y1="0" x2="540" y2="0" stroke="${C.line}" stroke-width="4"/>`;
      cols.forEach(([col, lab], i) => {
        const x = -250 + i * 230, st = cue(4) + 0.3 + i * 0.12 * d4;
        c += pop(`<circle r="44" fill="${col}"/>` + ctext(0, -70, lab, { size: 32, w: 900, fill: C.ink }), t, st, x, -50);
        c += pop(asDog(`<circle r="44" fill="${col}"/>`), t, mid(4, 0.5) + i * 0.15, x, 78);
      });
      out += g(c, { x: 1190, y: 215, o: cO, s: lerp(0.92, 1, eo(cO)) });
      out += note('いろだけで みわけるのは むずかしいかも', t, mid(4, 0.62), 1e9, C.ink, 1300, 470, 900);
    }
    return out;
  },
});

// 6. こまかい かたちは ひと、うすぐらい ところは いぬ
SCENES.push({
  id: 'acuity',
  draw(t) {
    const GY = 700, SX = 1720, KX = 200, DX = 1150, d1 = cueE(1) - cue(1);
    let out = skyBg() + `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="#b9dba6"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.5);
    if (aO > 0) {
      // かんばん（こまかい もよう）
      let a = `<rect x="${SX - 8}" y="${GY - 250}" width="16" height="250" fill="#7a5a3a"/>` + g(`<rect x="-80" y="-110" width="160" height="220" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` +
        [[-56, 38, 0], [30, 24, 90], [84, 13, 180]].map(([y, r, a2]) => `<g transform="translate(0 ${y}) rotate(${a2})"><circle r="${r}" fill="none" stroke="${C.ink}" stroke-width="${r * 0.4}"/><rect x="${r * 0.5}" y="${-r * 0.2}" width="${r}" height="${r * 0.4}" fill="#fff"/></g>`).join(''), { x: SX, y: GY - 330 });
      a += kidShow('S', t, KX, GY + 40, { s: 0.42, start: 0, n: 0, bubble: false, enter: 'pop', pose: 'point', look: [8, -2] });
      a += g(dogPic(t, { wag: 1 }), { x: DX, y: GY + 40, s: 0.72 });
      const ar = (x0, x1, y, col, lab, o) => g(`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${col}" stroke-width="8" stroke-linecap="round"/><path d="M ${x0 + 22} ${y - 16} L ${x0} ${y} L ${x0 + 22} ${y + 16} M ${x1 - 22} ${y - 16} L ${x1} ${y} L ${x1 - 22} ${y + 16}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<rect x="${(x0 + x1) / 2 - tw(lab, 44, 900) / 2 - 20}" y="${y - 36}" width="${tw(lab, 44, 900) + 40}" height="72" rx="16" fill="#fff"/>` + ctext((x0 + x1) / 2, y + 2, lab, { size: 44, w: 900, fill: col }), { o });
      const hO = prog(t, mid(1, 0.12), 0.4), gO = prog(t, mid(1, 0.55), 0.4);
      // みる せん
      a += g(`<line x1="${KX + 30}" y1="${GY - 120}" x2="${SX - 90}" y2="${GY - 330}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: hO * 0.8 });
      a += g(`<line x1="${DX + 180}" y1="${GY - 120}" x2="${SX - 90}" y2="${GY - 300}" stroke="${DG.dogD}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: gO * 0.8 });
      a += ar(KX, SX, GY + 96, C.blueUi, 'ひと やく 23メートル', hO) + ar(DX + 176, SX, GY + 14, DG.dogD, 'やく 6メートル', gO);
      a += note('こまかい かたちは ひとが とくい', t, cue(0) + 0.3, cue(1) - 0.2, C.blueUi, 900, 190, 800);
      a += note('おなじ ものを みわけられる きょり', t, cue(1) + 0.3, 1e9, C.ink, 900, 190, 800);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.6);
    if (bO > 0) {
      let b = `<rect width="1920" height="1080" fill="${DC.dusk}"/>` + g(stars(11, 40), { o: 0.6 }) + `<circle cx="1620" cy="170" r="60" fill="#f4efd0" opacity="0.9"/><circle cx="1596" cy="156" r="56" fill="${DC.dusk}"/>` +
        `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="#2c4238"/>` + topBadge(true);
      // ひとは くらくて みえにくい
      b += g(kidShow('S', t, 300, GY + 40, { s: 0.42, start: 0, n: 1, bubble: false, enter: 'pop', pose: 'think', mouth: 'flat' }), { o: 0.4 }) + qMark(300, GY - 290, t, prog(t, cue(2) + 0.6, 0.3), 100, '#cfd8e6');
      // いぬ（めが ひかる）
      const DX2 = 800, DY2 = GY + 50, S2 = 1.0;
      b += g(`<ellipse cx="30" cy="-150" rx="330" ry="220" fill="#f4efd0" opacity="0.10" filter="url(#glow)"/>` + dogPic(t, { wag: 1 }), { x: DX2, y: DY2, s: S2 });
      b += `<circle cx="${DX2 + 156}" cy="${DY2 - 240}" r="13" fill="#d8ff9a"/><circle cx="${DX2 + 156}" cy="${DY2 - 240}" r="28" fill="#d8ff9a" opacity="0.35" filter="url(#soft)"/>`;
      b += note('うすぐらい ところは いぬが ずっと とくい', t, cue(2) + 0.5, cue(3) - 0.2, DG.dogD, 960, 190, 900);
      // うごく もの（ボールが 左へ ころがって くる）
      const mv = prog(t, cue(3) - 0.2, 3.2);
      if (mv > 0) {
        const mx = lerp(1980, 1250, eo(mv));
        b += g(ball(30, '#8fa3b8', -mx * 1.9), { x: mx, y: GY + 16 });
        b += g(text(0, 0, '！', { size: 110, w: 900, fill: C.yellow }), { x: DX2 + 190, y: DY2 - 380 + Math.sin(t * 9) * 5, o: prog(t, cue(3) + 0.3, 0.2) });
        b += note('うごく ものにも よく きづく', t, cue(3) + 0.2, 1e9, DG.dogD, 960, 190, 900);
      }
      out += g(b, { o: bO });
    }
    return out;
  },
  night: false,
});

// 7. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = FILT + `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -540, L1 = 'いろは あるけど あかと みどりが にがて';
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: fit(L1, 960, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(g(dogFace(t, { tongue: 0.6 }), { s: 0.7 }), t, 1.8, 560, 640);
      a += pop(coneCell(DC.vio, 0.8), t, 2.2, 860, 630, { s: 1.2 }) + pop(coneCell(DC.yg, 0.8), t, 2.4, 990, 630, { s: 1.2 });
      a += pop(badge('すいたいが 2しゅるい', { fill: DC.vioD, size: 44 }), t, 2.8, 1400, 630);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'しばふの あかい ボールと あおい ボールを おもいうかべる', C.ink, mid(1, 0.12)],
        [dot(C.accent), 'ひとには あかが めだつ。いぬには？', C.ink, cue(2) + 0.2],
        [dot(C.ochre), 'みせで、いぬの おもちゃの いろを みる', C.ink, cue(3) + 0.2],
        [warnIcon(), 'しらない いぬには ちかづかない', C.red, cue(4)],
        [warnIcon(), 'さわる ときは、かいぬしさんに きいてから', C.red, cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1080, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1590, PY = 510, W = 520, H = 540, clip = (s, id) => `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2 + 80}" width="${W}" height="${H - 80}" rx="28"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
      const panel = (inner, lab, col) => card(W, H) + inner + ctext(0, -222, lab, { size: fit(lab, 470, 40, 900), w: 900, fill: col });
      const p1 = win(t, mid(1, 0.1), cue(3) - 0.1, 0.3);
      if (p1 > 0) {
        const sc = `<rect x="-260" y="-190" width="520" height="460" fill="${DC.sky}"/>` + lawn(0, -260, 520, 270) + g(ball(44, DC.ball), { x: -110, y: 110 }) + g(ball(44, DC.blue), { x: 110, y: 110 });
        const lab = t < cue(2) ? 'あかい ボールと あおい ボール' : 'いぬには どう みえる？';
        b += g(panel(clip(sc, 'lk1') + ctext(-110, 30, 'あか', { size: 36, w: 900, fill: '#fff' }) + ctext(110, 30, 'あお', { size: 36, w: 900, fill: '#fff' }) + qMark(0, -90, t, prog(t, cue(2) + 0.3, 0.3), 110), lab, C.blueUi), { x: PX, y: PY, o: p1 });
      }
      const p3 = win(t, cue(3) - 0.1, cue(4) - 0.1, 0.3);
      if (p3 > 0) {
        const bone = col => `<g fill="${col}"><rect x="-34" y="-9" width="68" height="18" rx="6"/><circle cx="-36" cy="-10" r="13"/><circle cx="-36" cy="10" r="13"/><circle cx="36" cy="-10" r="13"/><circle cx="36" cy="10" r="13"/></g>`;
        const ringT = col => `<circle r="26" fill="none" stroke="${col}" stroke-width="16"/>`;
        let sh = `<rect x="-260" y="-190" width="520" height="460" fill="#f6efe0"/>`;
        [-40, 100, 240].forEach(y => { sh += `<rect x="-230" y="${y}" width="460" height="16" rx="6" fill="#b08a5a"/>`; });
        const toys = [[ball(30, '#e8412c'), -150, -74], [bone('#3f78c4'), 0, -64], [ringT('#ffd23a'), 150, -74], [bone('#36b24a'), -150, 76], [ball(30, '#ff8a2e'), 0, 66], [ringT('#8f6fd6'), 150, 66], [ball(30, '#3f78c4'), -150, 206], [ringT('#e8412c'), 0, 206], [bone('#ffd23a'), 150, 216]];
        toys.forEach(([s, x, y], i) => { sh += pop(s, t, cue(3) + 0.2 + i * 0.12, x, y); });
        b += g(panel(clip(sh, 'lk3'), 'おもちゃは どんな いろ？', C.ochre), { x: PX, y: PY, o: p3 });
      }
      const yard = `<rect x="-260" y="-190" width="520" height="460" fill="${DC.sky}"/><rect x="-260" y="150" width="520" height="120" fill="#b9dba6"/>`;
      const p4 = win(t, cue(4) - 0.1, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        b += g(panel(clip(yard + g(kidPic, { x: -180, y: 220, s: 1.25 }) + g(adultPic, { x: 200, y: 226, s: 1.0 }) + `<path d="M 176 100 Q 150 150 140 96" fill="none" stroke="${C.ink}" stroke-width="4"/>` + g(dogPic(t, { wag: 1 }), { x: 60, y: 226, s: 0.42 }) +
          `<path d="M -130 60 L -60 60 M -84 40 L -58 60 L -84 80" fill="none" stroke="${C.muted}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>` + g(cross(0, 0, 0.42), { x: -96, y: 60 }), 'lk4'), 'ちかづかない', C.red), { x: PX, y: PY, o: p4 });
      }
      const p5 = prog(t, cue(5) - 0.1, 0.3);
      if (p5 > 0) {
        b += g(panel(clip(yard + g(kidPic, { x: -150, y: 220, s: 1.25 }) + g(adultPic, { x: 200, y: 226, s: 1.0 }) + `<path d="M 176 100 Q 150 150 140 96" fill="none" stroke="${C.ink}" stroke-width="4"/>` + g(dogPic(t, { wag: 1 }), { x: 60, y: 226, s: 0.42 }) +
`<line x1="-128" y1="118" x2="-96" y2="92" stroke="#f6d6bd" stroke-width="14" stroke-linecap="round"/>` + qMark(-90, 20, t, 1, 70), 'lk5'), 'かいぬしさんに きく', C.red), { x: PX, y: PY, o: p5 });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「いぬ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
