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
const TOPIC = 'はなび';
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
// ---------- よく使う道具 ----------
const f1 = v => Math.round(v * 10) / 10;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const paperBg = (c = C.paper) => `<rect width="1920" height="1080" fill="${c}"/>`;
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
// 白い下じきつきの文字
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return ''; const w = tw(str, size, 900) + 40;
  return g(`<rect x="${-w / 2}" y="${-size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.5}" fill="${fill}" opacity="0.94"/>` + ctext(0, 2, str, { size, w: 900, fill: col }), { x, y, o });
};
// 絵の (x, y) を指す線と、(bx, by) に置く名前
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => o <= 0 ? '' :
  g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="12" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="4"/>`, { o }) + lab(bx, by, str, o, { col, size });
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const arrowR = (len = 90, col = C.ochre) => `<path d="M ${-len / 2} 0 L ${len / 2 - 6} 0 M ${len / 2 - 30} -24 L ${len / 2} 0 L ${len / 2 - 30} 24" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
// 0→1 に d 秒かけて上がる坂を a から t まで足しあわせたもの（進んだ道のりに使う）
const rampI = (t, a, d) => t <= a ? 0 : t < a + d ? (t - a) * (t - a) / (2 * d) : t - a - d / 2;
// 予想の3択
function guessScene(t, title, OPTS, kid) {
  let out = paperBg() + topBadge();
  out += pop(text(0, 0, title, { size: fit(title, 1300, 84, 900), w: 900 }), t, 0.3, 900, 210);
  const cur = curLine(), sz = Math.min(...OPTS.map(o => fit(o[1], 1010, 54)));
  OPTS.forEach(([n, s], i) => {
    const on = cur === i + 1;
    out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
      `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
      text(-430, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
  });
  out += pop(`<g transform="scale(0.72)">${kid === 'B' ? brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] }) : sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
  const c0 = cueE(3) + 0.3;
  [3, 2, 1].forEach((n, i) => {
    const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
    if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
  });
  return out;
}
// 正解のカード（n: 0〜2 が正解の番号）。丸は番号の丸の中心に合わせる
function answerCard(t, OPTS, n, chips, { chipSize = 42 } = {}) {
  const s = OPTS[n][1], CX = 960, CY = 420, NX = -540;
  let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${[C.blueUi, C.accent, C.redUi][n]}"/>` + text(NX, 3, OPTS[n][0], { size: 56, w: 900, fill: '#fff' }) +
    text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
  const ring = prog(t, 1.2, 0.5);
  a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
  a += chipsRow(chips, t, 960, 660, { start: 2.4, step: 0.9, size: chipSize });
  return a;
}
// おわりの場面
function endScene(t, pg) {
  const D = sceneDur(NOW.i);
  let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
  out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
  out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
  out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
  const p2 = 'くわしくは サイトの「' + pg + '」へ';
  out += g(text(0, 0, p2, { size: fit(p2, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
  const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
  out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
  out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
  out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
  const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
  out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
  out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
  return out;
}
// 題名の場面（つかみの終わりにかぶせる）
function titleCard(t, t0, line1, line2, icon = '') {
  const tk = prog(t, t0, 0.6); if (tk <= 0) return '';
  let out = `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
  out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
  const T = (inner, size) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`;
  out += g(T(line1[0], line1[1]), { x: 960, y: 440, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
  out += g(T(line2[0], line2[1]), { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
  if (icon) out += pop(icon, t, t0 + 1.8, 960, 830);
  return out;
}
// みのまわり図鑑 動画「花火は、どうしていろんな色になるの？」
const FW = { red: '#ff4a3d', yellow: '#ffd633', green: '#3ddc6a', orange: '#ff9a2e', gold: '#f2c14e', silver: '#eef3f8', purple: '#b377ff', blue: '#2f6bff', teal: '#2fd0c0', night: '#0e1730', night2: '#1c2c52', star: '#39404f' };
const OPTS = [['①', 'えのぐで、いろを ぬって いる'], ['②', 'いろの ついた ライトで、てらして いる'], ['③', 'なかの きんぞくが、ひかって いる']];

// ---------- 小さな絵 ----------
const nightBg = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FW.night}"/><stop offset="1" stop-color="${FW.night2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>` + stars(11, 60);
// 花火（k: 0→1 でひらく。hold でひらいたまま またたく。hold でなければ 1→1.6 で消える）
function burst(x, y, R, col, k, { hold = false, n = 16, seed = 0, o = 1 } = {}) {
  if (k <= 0) return '';
  const e = eo(clamp(k)), fade = (hold ? 1 : 1 - clamp((k - 1) / 0.6)) * o;
  if (fade <= 0) return '';
  const droop = hold ? 0 : R * 0.10 * k * k, T = NOW.t;
  let s = `<circle cx="${x}" cy="${y}" r="${f1(R * 0.55 * e)}" fill="${col}" opacity="${f1(0.22 * fade * 10) / 10}" filter="url(#glow)"/>`;
  [[1, n, 0], [0.66, Math.round(n * 0.7), 0.3], [0.36, Math.round(n * 0.45), 0.1]].forEach(([fr, cnt, off], j) => {
    for (let i = 0; i < cnt; i++) {
      const a = (i + off) / cnt * Math.PI * 2 + seed, r = R * e * fr, ca = Math.cos(a), sa = Math.sin(a);
      const px = x + ca * r, py = y + sa * r + droop * fr, tw2 = hold ? 0.72 + 0.28 * Math.sin(T * 5 + i * 1.7 + j) : 1;
      s += `<line x1="${f1(x + ca * r * 0.7)}" y1="${f1(y + sa * r * 0.7 + droop * fr * 0.6)}" x2="${f1(px)}" y2="${f1(py)}" stroke="${col}" stroke-width="${f1(R * 0.035 + 2)}" stroke-linecap="round" opacity="${f1(0.55 * tw2 * 10) / 10}"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(R * 0.045 + 2.5)}" fill="${mix(col, '#ffffff', 0.35)}" opacity="${f1(tw2 * 10) / 10}"/>`;
    }
  });
  return g(s, { o: fade });
}
// 下から上がって、ひらいて、消える花火
function shot(t, t0, x, y, R, col, seed = 0) {
  const up = prog(t, t0, 0.6);
  if (up <= 0 || t > t0 + 2.6) return '';
  if (up < 1) { const yy = lerp(800, y, eo(up)); return `<line x1="${x}" y1="${f1(yy + 60)}" x2="${x}" y2="${f1(yy)}" stroke="#ffe9b0" stroke-width="5" stroke-linecap="round" opacity="0.8"/><circle cx="${x}" cy="${f1(yy)}" r="6" fill="#fff6d8"/>`; }
  return burst(x, y, R, col, (t - t0 - 0.6) / 1.1, { seed });
}
// 夜の町と土手
function nightGround() {
  let o = '';
  [[120, 150], [330, 100], [520, 180], [760, 120], [1010, 160], [1260, 96], [1470, 170], [1700, 120], [1880, 150]].forEach(([x, h], i) => {
    o += `<rect x="${x - 110}" y="${790 - h}" width="220" height="${h + 10}" fill="#0a1124"/>`;
    for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) o += `<rect x="${x - 70 + k * 56}" y="${790 - h + 26}" width="26" height="30" rx="4" fill="#ffd98a" opacity="0.55"/>`;
  });
  return o + `<path d="M 0 800 Q 480 770 960 792 T 1920 786 L 1920 1080 L 0 1080 Z" fill="#17263f"/><path d="M 0 800 Q 480 770 960 792 T 1920 786" fill="none" stroke="#22365a" stroke-width="8"/>`;
}
// 夜の画面に出す文字（ふちどり）
const ntext = (x, y, str, size, col = '#fff') => ctext(x, y, str, { size, w: 900, fill: col, extra: `stroke="${FW.night}" stroke-width="${Math.round(size * 0.22)}" paint-order="stroke" stroke-linejoin="round"` });
// 夜空のカード（紙の画面の中に花火を出す）
const nightCard = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="30" fill="${FW.night}" filter="url(#shadow)"/>`;
// 花火玉の切り口（中心が原点、半径 R）。hl 0〜1 で「星」が光る
function shell(R, hl = 0) {
  let o = `<path d="M 0 ${-R} q 30 -50 70 -40" fill="none" stroke="#8a6a3c" stroke-width="10" stroke-linecap="round"/><circle r="${R}" fill="#c9a36b" stroke="#8a6a3c" stroke-width="8"/><circle r="${f1(R * 0.88)}" fill="#f3ead6"/>`;
  for (let i = 0; i < 46; i++) { const a = rnd(i, 1) * 6.283, r = Math.sqrt(rnd(i, 2)) * R * 0.5; o += `<circle cx="${f1(Math.cos(a) * r)}" cy="${f1(Math.sin(a) * r)}" r="${f1(R * 0.035)}" fill="#a9a294"/>`; }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, cx = Math.cos(a) * R * 0.71, cy = Math.sin(a) * R * 0.71;
    o += (hl > 0 ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R * 0.17)}" fill="${C.yellow}" opacity="${f1(hl * (0.6 + 0.3 * Math.sin(NOW.t * 5 + i)))}"/>` : '') + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R * 0.125)}" fill="${FW.star}"/><circle cx="${f1(cx - R * 0.04)}" cy="${f1(cy - R * 0.04)}" r="${f1(R * 0.03)}" fill="#7d8798"/>`; }
  return o;
}
// ふで
const brush = () => `<g transform="rotate(35)"><rect x="-13" y="-230" width="26" height="170" rx="10" fill="#c98a4a"/><rect x="-17" y="-70" width="34" height="34" fill="#b9c0c6"/><path d="M -17 -36 Q -22 10 0 44 Q 22 10 17 -36 Z" fill="#e8412c"/></g>`;
// ガスバーナーと ほのお（足もとが原点。col がほのおの色）
function burner(col, t = 0, ph = 0) {
  const w = Math.sin(t * 7 + ph) * 7, w2 = Math.sin(t * 11 + ph) * 4;
  let o = `<path d="M 0 -172 Q -66 -212 -52 -290 Q -44 -262 -28 -272 Q -40 -330 ${f1(4 + w)} -378 Q 10 -322 40 -296 Q 46 -316 42 -332 Q 78 -262 54 -208 Q 40 -176 0 -172 Z" fill="${col}"/><path d="M 0 -176 Q -34 -200 -24 -246 Q -14 -230 -4 -240 Q -6 -276 ${f1(12 + w2)} -300 Q 14 -262 30 -244 Q 38 -204 0 -176 Z" fill="${mix(col, '#ffffff', 0.6)}"/>`;
  o += `<rect x="-20" y="-170" width="40" height="130" rx="6" fill="#aab3bb"/><rect x="-26" y="-176" width="52" height="16" rx="6" fill="#8b959e"/><rect x="-30" y="-92" width="60" height="18" rx="6" fill="#8b959e"/><path d="M -74 0 L -56 -44 L 56 -44 L 74 0 Z" fill="#5c6670"/><rect x="-84" y="-6" width="168" height="16" rx="8" fill="#454d55"/>`;
  return o;
}
// 金属をのせた さじ（先が原点、左上へ柄がのびる）
const spoon = () => `<line x1="-8" y1="-4" x2="-170" y2="-70" stroke="#7d8790" stroke-width="10" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="26" ry="10" fill="#8b959e"/><circle cx="-8" cy="-7" r="7" fill="#dfe5ea"/><circle cx="6" cy="-8" r="8" fill="#c7cfd6"/><circle cx="0" cy="-14" r="6" fill="#eef2f5"/>`;
// 塩のびん
const saltShaker = () => `<rect x="-70" y="-190" width="140" height="190" rx="26" fill="#ffffff" stroke="#b9c0c6" stroke-width="6"/><rect x="-58" y="-90" width="116" height="78" rx="14" fill="#f1f3f5"/><rect x="-62" y="-236" width="124" height="54" rx="14" fill="${C.redUi}"/>${[-30, 0, 30].map(x => `<circle cx="${x}" cy="-216" r="6" fill="#6e2f26"/>`).join('')}` + ctext(0, -128, 'しお', { size: 50, w: 900, fill: C.ink });
// 研究者（足もとが原点、高さ 約250）
const researcher = () => `<rect x="-34" y="-70" width="26" height="70" rx="8" fill="#4a5568"/><rect x="8" y="-70" width="26" height="70" rx="8" fill="#4a5568"/><path d="M -58 -60 L -50 -176 Q 0 -196 50 -176 L 58 -60 Z" fill="#ffffff" stroke="#c7cfd6" stroke-width="5"/><path d="M 0 -186 L 0 -64" stroke="#c7cfd6" stroke-width="5"/><circle cx="0" cy="-212" r="42" fill="#f6d2b0"/><path d="M -42 -220 Q -40 -264 0 -262 Q 40 -264 42 -220 Q 20 -240 0 -238 Q -20 -240 -42 -220 Z" fill="#3b3028"/><circle cx="-15" cy="-208" r="11" fill="none" stroke="${C.ink}" stroke-width="4"/><circle cx="15" cy="-208" r="11" fill="none" stroke="${C.ink}" stroke-width="4"/><path d="M -4 -208 h 8" stroke="${C.ink}" stroke-width="4"/><path d="M -10 -190 Q 0 -182 10 -190" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><path d="M 50 -150 L 92 -120" stroke="#ffffff" stroke-width="20" stroke-linecap="round"/><path d="M 92 -150 L 84 -128 L 74 -92 Q 92 -80 110 -92 L 100 -128 L 100 -150 Z" fill="#dff1f6" stroke="#7fa3b8" stroke-width="4"/><path d="M 78 -104 Q 92 -96 106 -104 L 110 -92 Q 92 -80 74 -92 Z" fill="${FW.blue}"/>`;
// バケツ
const bucket = () => `<path d="M -46 -60 L 46 -60 L 36 14 L -36 14 Z" fill="#7ea6c9"/><path d="M -42 -52 L 42 -52" stroke="#cfe6f5" stroke-width="10"/><path d="M -46 -60 Q 0 -110 46 -60" fill="none" stroke="#5c6670" stroke-width="6"/>`;

// 1. つかみ：夜空の花火
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c3 = cue(3), e3 = cueE(3);
    let out = nightBg('nh') + topBadge(true);
    out += shot(t, c0 - 0.5, 960, 330, 250, FW.gold, 0.2);
    out += shot(t, c0 + 1.5, 520, 400, 170, FW.orange, 0.5) + shot(t, c0 + 2.3, 1420, 360, 190, FW.purple, 0.1);
    const tri = [[c1 - 0.5, 600, 330, FW.red, 'あか'], [cueF(1, 0.3) - 0.5, 1000, 290, FW.green, 'みどり'], [cueF(1, 0.62) - 0.5, 1400, 330, FW.yellow, 'きいろ']];
    tri.forEach(([t0, x, y, col, nm], i) => { out += shot(t, t0, x, y, 190, col, i * 0.4); out += g(ntext(x, y + 228, nm, 54, col), { o: win(t, t0 + 0.8, t0 + 2.9, 0.3) }); });
    const P = [[520, 360], [1380, 320], [960, 280], [700, 400], [1250, 380]], CL = [FW.red, FW.green, FW.yellow, FW.orange, FW.purple];
    for (let i = 0; i < 16; i++) { const t0 = c0 + 2.9 + i * 1.05; if (t0 < e3 + 0.2 && !(t0 > c1 - 2.0 && t0 < e1 + 0.4)) out += shot(t, t0, P[i % 5][0], P[i % 5][1], 170 + (i % 3) * 25, CL[i % 5], i * 0.7); }
    out += nightGround();
    out += pop(bigQ(190), t, c3 + 0.8, 960, 600);
    out += kidShow('B', t, 330, 852, { s: 0.48, start: 0.4, n: 1, bubble: false, look: [5, -8] });
    out += kidShow('S', t, 160, 852, { s: 0.5, start: 0.2, n: 0, look: [5, -8] });
    const icon = nightCard(620, 210) + [[-190, FW.red], [0, FW.green], [190, FW.yellow]].map(([x, c], i) => burst(x, 0, 78, c, 1, { hold: true, n: 12, seed: i })).join('');
    out += titleCard(t, e3 + 0.6, [`はなびは どうして`, 122], [`<tspan fill="#e23d28">い</tspan><tspan fill="#f08a1c">ろ</tspan><tspan fill="#2a9d4a">ん</tspan><tspan fill="#2f7de1">な</tspan> いろに なるの？`, 116], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'はなびの いろの もとは？', OPTS, 'B'); } });

// 3. 玉の中の「星」に金属
SCENES.push({
  id: 'star',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    // 絵の具ではない
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(nightCard(620, 440) + burst(0, 0, 170, FW.red, 1, { hold: true }), t, c0 + 0.2, 660, 470);
      a += pop(brush(), t, c0 + 0.8, 1240, 560, { s: 1.5 });
      a += pop(cross(0, 0, 1.3), t, cueF(0, 0.55), 1200, 440);
      a += pop(lab(0, 0, 'えのぐで ぬって いるのでは ない', 1, { size: 50 }), t, cueF(0, 0.6), 960, 780);
      out += g(a, { o: aO });
    }
    // 花火玉
    const bO = prog(t, c1 - 0.1, 0.5);
    if (bO > 0) {
      const hl = prog(t, c2 + 0.5, 0.5);
      let b = pop(shell(250, hl), t, c1 + 0.2, 620, 480);
      b += pop(lab(0, 0, 'はなびだま', 1, { size: 50, col: '#7a5a2c' }), t, c1 + 0.9, 620, 800, { end: c2 + 0.3 });
      b += tag(620 + 178, 480 - 178 * 0.0 - 0, 620 + 60, 800, 'ほし（ひかる つぶ）', prog(t, c2 + 0.8, 0.4), { col: '#8a6a00', size: 46 });
      // 空の上でわれる
      const sO = win(t, c1 + 0.5, c3 - 0.3, 0.4);
      if (sO > 0) {
        const ph = ((t - c1 - 0.9) % 3.0 + 3.0) % 3.0;
        let s = nightCard(600, 500);
        s += ph < 0.8 ? `<circle cx="0" cy="${f1(lerp(210, -40, eo(ph / 0.8)))}" r="16" fill="#c9a36b" stroke="#8a6a3c" stroke-width="4"/>` : burst(0, -40, 170, FW.gold, (ph - 0.8) / 1.2, { seed: 0.3 });
        s += ntext(0, 205, 'そらの うえで われる', 40);
        b += g(s, { x: 1380, y: 440, o: sO });
      }
      // 星を大きく
      const zO = prog(t, c3 - 0.1, 0.5);
      if (zO > 0) {
        let z = `<path d="M ${620 + 178 + 30} 462 L 1210 330 M ${620 + 178 + 30} 498 L 1210 600" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12" fill="none"/>`;
        let sp = '';
        for (let i = 0; i < 26; i++) { const a = rnd(i, 5) * 6.283, r = Math.sqrt(rnd(i, 6)) * 140, tw2 = 0.55 + 0.45 * Math.sin(t * 4 + i * 2.1); sp += `<path d="M 0 -11 L 8 0 L 0 11 L -8 0 Z" transform="translate(${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}) rotate(${Math.round(rnd(i, 7) * 90)})" fill="#dfe6ec" opacity="${f1(tw2)}"/>`; }
        z += pop(`<circle r="180" fill="${FW.star}" stroke="#fff" stroke-width="10" filter="url(#shadow)"/><circle cx="-60" cy="-70" r="40" fill="#5a6474" opacity="0.6"/>` + sp, t, c3 + 0.1, 1390, 465);
        z += pop(lab(0, 0, 'きんぞくが まぜて ある', 1, { size: 50, col: C.blueUi }), t, cueF(3, 0.45), 1390, 720);
        b += g(z, { o: zO });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. 金属は熱すると決まった色で光る（炎色反応）
SCENES.push({
  id: 'flame',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const M = [[300, FW.red, '#d63324', 'あか', 'ストロンチウム'], [720, '#ffcf1f', '#a87c00', 'きいろ', 'ナトリウム'], [1140, '#35c95f', '#1f8a3d', 'みどり', 'バリウム']];
    out += `<rect x="90" y="738" width="1270" height="14" rx="7" fill="${C.line}"/>`;
    M.forEach(([x, col, dk, nm, metal], i) => {
      const tin = c0 + 0.9 + i * 0.5, k = eo(prog(t, tin, 0.6)), lit = prog(t, tin + 0.5, 0.5);
      const fc = mix('#bcd6f5', col, lit);
      if (lit > 0.3) out += g(spark(x, 468, 150 + Math.sin(t * 6 + i) * 8, 1, col), { o: 0.5 * lit });
      out += g(burner(fc, t, i * 2), { x, y: 740 });
      out += g(spoon(), { x: lerp(x - 260, x - 6, k), y: lerp(398, 488, k), o: prog(t, tin, 0.2) });
      out += pop(lab(0, 0, nm, 1, { size: 42, col: dk }), t, c1 + 0.3 + i * 0.5, x, 792);
      out += pop(lab(0, 0, metal, 1, { size: 42, col: C.ink }), t, c1 + 1.0 + i * 0.5, x, 300);
    });
    out += pop(badge('きんぞくの しゅるいごとに、きまった いろ', { fill: C.accent, size: 44, pad: 40 }), t, cueF(1, 0.5), 1060, 180, { end: c2 - 0.1 });
    out += pop(badge('えんしょくはんのう', { fill: C.redUi, size: 64, pad: 50 }), t, c2 + 0.4, 1060, 180, { end: c3 - 0.1 });
    if (t > c3 - 0.2) {
      out += chipsRow([['ねつの エネルギーを もらう', C.ochre], ['ひかりに して だす', C.redUi]], t, 1060, 130, { start: c3 + 0.3, step: cueF(3, 0.5) - c3, size: 40 });
      out += pop(lab(0, 0, 'エネルギーの おおきさが ちがう → いろが ちがう', 1, { size: 40, col: C.blueUi }), t, cueF(4, 0.4), 1060, 214);
    }
    out += kidShow('B', t, 1760, 852, { s: 0.45, start: c0 + 0.3, n: 0, look: [-7, -4] });
    return out;
  },
});

// 5. 色ごとに、使う金属がちがう
SCENES.push({
  id: 'palette', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = nightBg('np') + topBadge(true);
    const IT = [
      [400, 245, 115, FW.red, 'あか', 'ストロンチウム', c0 + 0.3], [960, 245, 115, FW.yellow, 'きいろ', 'ナトリウム', c1 + 0.2], [1520, 245, 115, FW.green, 'みどり', 'バリウム', cueF(1, 0.55)],
      [300, 632, 95, FW.orange, 'だいだい', 'カルシウム', cueF(2, 0.05)], [740, 632, 95, FW.gold, 'きんいろ', 'チタン', cueF(2, 0.3)], [1180, 632, 95, FW.silver, 'ぎんいろっぽい しろ', 'アルミニウム', cueF(2, 0.5)], [1620, 632, 95, FW.purple, 'むらさき', 'ストロンチウム＋どう', c3 + 0.3],
    ];
    IT.forEach(([x, y, R, col, nm, metal, t0], i) => {
      out += burst(x, y, R, col, (t - t0) / 0.9, { hold: true, seed: i * 0.5, n: 14 });
      const top = i < 3, ly = y + R + (top ? 44 : 40);
      out += g(ntext(x, ly, nm, top ? 50 : 40, col), { o: prog(t, t0 + 0.5, 0.3) });
      out += g(ntext(x, ly + (top ? 58 : 50), metal, top ? 40 : 34), { o: prog(t, t0 + 0.9, 0.3) });
    });
    out += pop(badge('いろごとに、つかう きんぞくが ちがう', { fill: C.ochre, size: 40, pad: 36 }), t, c4 + 0.2, 1230, 70);
    return out;
  },
});

// 6. 青はむずかしい
SCENES.push({
  id: 'blue', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = nightBg('nb') + topBadge(true);
    const aO = 1 - prog(t, c4 - 0.5, 0.4);
    if (aO > 0) {
      let a = g(ntext(960, 150, 'あおい はなびは？', 66), { o: win(t, c0 + 0.2, c2 - 0.2, 0.3) });
      // あざやかな青（なかなか出せない）
      const gh = prog(t, c0 + 0.8, 0.6);
      a += g(`<circle cx="470" cy="420" r="190" fill="none" stroke="#8fb0ff" stroke-width="5" stroke-dasharray="16 14"/>`, { o: gh * 0.8 });
      a += burst(470, 420, 165, FW.blue, (t - c0 - 0.8) / 0.9, { hold: true, o: 0.45 + 0.12 * Math.sin(t * 3) });
      a += g(ntext(470, 668, 'あざやかな あお', 46, '#8fb0ff'), { o: gh });
      a += pop(badge('つくるのが むずかしい', { fill: C.redUi, size: 42, pad: 34 }), t, cueF(1, 0.35), 470, 750);
      // 銅 → 青緑
      a += pop(badge('どう（きんぞく）を つかう', { fill: '#b06a3a', size: 42, pad: 34 }), t, c2 + 0.2, 1480, 150);
      a += burst(1480, 420, 165, FW.teal, (t - cueF(2, 0.4)) / 0.9, { hold: true, seed: 0.4 });
      a += g(ntext(1480, 668, 'あおみどりに なる ことが おおい', 44, FW.teal), { o: prog(t, cueF(2, 0.5), 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c4 - 0.2, 0.5);
    if (bO > 0) {
      let b = pop(badge('けんきゅうが つづいて いる', { fill: C.blueUi, size: 46, pad: 40 }), t, c4 + 0.2, 1100, 150);
      b += burst(760, 430, 110, mix(FW.teal, FW.blue, 0.35), (t - c4 - 0.3) / 0.8, { hold: true, n: 12, o: 0.75 });
      b += g(arrowR(150, '#ffe9b0'), { x: 1020, y: 430, o: prog(t, cueF(4, 0.3), 0.3) });
      b += burst(1400, 430, 190, FW.blue, (t - cueF(4, 0.4)) / 0.9, { hold: true, seed: 0.2 });
      b += g(ntext(1400, 690, 'もっと こく、あかるい あおへ', 46, '#9db8ff'), { o: prog(t, cueF(4, 0.5), 0.4) });
      b += pop(researcher(), t, c4 + 0.1, 330, 850, { s: 1.15 });
      b += g(ntext(330, 520, 'はなびの けんきゅうしゃ', 38), { o: prog(t, c4 + 0.6, 0.3) });
      out += g(b, { o: bO });
    }
    const kx = 890, ky = 852, ks = 0.42, top = ky - KID_HEAD.S[0] * ks;
    out += kidShow('S', t, kx, ky, { s: ks, start: cueF(2, 0.5), n: 0, bubble: false, end: c4 - 0.3 });
    out += talkBubble('S', kx, top - 72, kx, top - 6);
    return out;
  },
});

// 7. 黄色のナトリウムは、塩の中にも
SCENES.push({
  id: 'salt',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += pop(nightCard(600, 460) + burst(0, -10, 180, FW.yellow, (t - c0 - 0.5) / 0.9, { hold: true }), t, c0 + 0.2, 450, 460);
    out += pop(lab(0, 0, 'きいろ ＝ ナトリウム', 1, { size: 50, col: '#8a6a00' }), t, cueF(0, 0.5), 450, 770);
    out += pop(saltShaker(), t, c1 + 0.3, 1340, 700, { s: 1.25 });
    for (let i = 0; i < 9; i++) { const f = ((t * 0.9 + i / 9) % 1), on = t > c1 + 1.0 && t < c2 ? 1 : 0; if (on) out += `<circle cx="${f1(1150 + rnd(i, 3) * 60 - f * 30)}" cy="${f1(640 + f * 120)}" r="5" fill="#c9c3b3" opacity="${f1(1 - f)}"/>`; }
    out += pop(lab(0, 0, 'りょうりに つかう しお', 1, { size: 46 }), t, cueF(1, 0.4), 1340, 780);
    // 塩 ＝ ナトリウム ＋ 塩素
    if (t > c2 - 0.2) {
      const ball = (col, nm, tc) => `<circle r="72" fill="${col}"/><circle r="72" fill="url(#lampshine)" opacity="0.7"/>` + ctext(0, 112, nm, { size: 42, w: 900, fill: tc });
      const pulse = 1 + 0.05 * Math.sin(t * 6) * prog(t, cueF(2, 0.5), 0.3);
      out += pop(g(ball('#ffcf1f', 'ナトリウム', '#8a6a00'), { s: pulse }), t, cueF(2, 0.15), 1160, 230);
      out += pop(ctext(0, 0, '＋', { size: 80, w: 900, fill: C.muted }), t, cueF(2, 0.3), 1340, 230);
      out += pop(ball('#9fd6a8', 'えんそ', '#2f7a45'), t, cueF(2, 0.4), 1520, 230);
      out += g(`<path d="M 1075 250 Q 900 300 770 360" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="16 12" stroke-linecap="round"/><path d="M 800 328 L 766 362 L 812 370" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, cueF(2, 0.75), 0.4) });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 2, [['きんぞくが ひかる', C.accent], ['しゅるいごとに きまった いろ', C.ochre], ['あおは むずかしい', C.blueUi]], { chipSize: 42 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const ic = (inner, bg = FW.night) => `<circle r="58" fill="${bg}"/>` + inner;
      const items = [
        [ic(spark(0, 0, 44, 1, FW.yellow) + spark(0, 0, 22, 1, FW.red)), 'はなびで、いくつの いろが でたか かぞえる', C.ink, c1],
        [ic(spark(0, 0, 44, 1, '#6f9bff') + text(0, 2, '？', { size: 44, w: 900, fill: '#fff' })), 'あおい はなびは、みつかるかな', C.ink, c2],
        [warnIcon(0.95), 'てもち はなびは、かならず おとなと いっしょに', C.red, c3],
        [ic(g(bucket(), { y: 18, s: 0.8 }), '#e9f1f5'), 'みずの バケツを よういして、ひとや いえに むけない', C.red, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1300, 52, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(110, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 320 + i * 138); });
      b += kidShow('K', t, 1760, 440, { s: 0.5, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'はなびは、どうして いろんな いろに なるの？'); } });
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
