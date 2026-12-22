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
const TOPIC = 'とうもろこし';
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
// みのまわり図鑑 動画「とうもろこしのヒゲは、何のためにあるの？」

// ---------- とうもろこしの道具 ----------
const CN = { k: '#f7cc3e', kd: '#dfa21c', moto: '#f6efcc', motoD: '#cfc38c', cob: '#f1e2a4', husk: '#86bf5a', huskD: '#5f9b45', huskL: '#b9dc92', silk: '#c2913f', silkNew: '#e3cf7e', silkOld: '#8a5a2c', stalk: '#6aa84f', pollen: '#ffd21f', sky: '#bfe3f5', soil: '#b98a5a' };
const EN = 12, EM = 5;
const etap = x => 1 - 0.5 * Math.pow(clamp((x + 330) / 638), 2.2);
const ekx = i => -330 + i * 58;
const eky = (i, j) => (j - (EM - 1) / 2) * 50 * etap(ekx(i));
// ヒゲの道すじ（つぶ → 列のあいだ → 先 → 外）
function silkPts(i, j, outLen = 380) {
  const f = (j - (EM - 1) / 2) + (j < (EM - 1) / 2 ? -0.5 : 0.5) + (i / EN - 0.5) * 0.24;
  const pts = [[ekx(i), eky(i, j)], [ekx(i) + 20, f * 50 * etap(ekx(i) + 20)]];
  for (let x = ekx(i) + 58; x < 372; x += 58) pts.push([x, f * 50 * etap(x)]);
  pts.push([380, f * 24], [440, f * 9], [500, f * 10 + 4]);
  const n = 5;
  for (let q = 1; q <= n; q++) { const u = q / n; pts.push([500 + outLen * u, f * 10 + 4 + f * 26 * u + 90 * u * u + Math.sin(i * 1.7 + j) * 14 * u]); }
  return pts;
}
const ptsD = pts => 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
// 横向きの実（根元が左、先が右）。grow(i,j) 0..1：つぶのもと → つぶ。silk(i,j) 0..1：ヒゲののび。
function earH({ grow = () => 1, silk = () => 1, silkCol = () => CN.silk, husk = 0, outLen = 380, sw = 4 } = {}) {
  let o = '';
  if (husk) o += `<path d="M -440 0 Q -410 -200 -100 -180 Q 320 -160 500 0 Q 320 160 -100 180 Q -410 200 -440 0 Z" fill="${CN.huskL}" stroke="${CN.huskD}" stroke-width="8" opacity="${husk}"/>`;
  o += `<rect x="-480" y="-26" width="100" height="52" rx="16" fill="${CN.huskD}"/>`;
  o += `<path d="M -384 0 Q -388 -152 -200 -142 Q 150 -136 380 -30 Q 402 0 380 30 Q 150 136 -200 142 Q -388 152 -384 0 Z" fill="${CN.cob}" stroke="#d8c47a" stroke-width="6"/>`;
  let ks = '', ss = '';
  for (let i = 0; i < EN; i++) for (let j = 0; j < EM; j++) {
    const gk = clamp(grow(i, j)), tp = etap(ekx(i)), x = ekx(i), y = eky(i, j);
    const w = lerp(22, 52, gk), h = lerp(22, 46 * tp, gk);
    ks += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.42}" fill="${mix(CN.moto, CN.k, gk)}" stroke="${mix(CN.motoD, CN.kd, gk)}" stroke-width="3"/>`;
    if (gk > 0.6) ks += `<ellipse cx="${x - w * 0.16}" cy="${y - h * 0.2}" rx="${w * 0.16}" ry="${h * 0.12}" fill="#fff" opacity="${0.55 * (gk - 0.6) / 0.4}"/>`;
    const sk = clamp(silk(i, j));
    if (sk > 0) ss += `<path d="${ptsD(silkPts(i, j, outLen))}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - sk}" fill="none" stroke="${silkCol(i, j)}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return o + ks + ss;
}
// 皮（上と下の2枚）。open 0..1 でひらく
const huskLeaves = (open = 0) => {
  const up = `<path d="M -440 0 Q -400 -210 -80 -185 Q 330 -160 560 -6 Q 200 26 -440 0 Z" fill="${CN.husk}" stroke="${CN.huskD}" stroke-width="8" stroke-linejoin="round"/><path d="M -380 -40 Q -80 -140 420 -30" fill="none" stroke="${CN.huskD}" stroke-width="5" opacity="0.5"/><path d="M -330 -90 Q -60 -165 300 -80" fill="none" stroke="${CN.huskD}" stroke-width="5" opacity="0.4"/>`;
  return `<g transform="rotate(${-30 * open} -440 0)">${up}</g><g transform="rotate(${30 * open} -440 0) scale(1 -1)">${up}</g>`;
};
// とうもろこしの株（足もとが原点。高さ 560＋おばな）
function cornPlant(t = 0, { s = 1, silk = 1, seed = 0 } = {}) {
  const sw = Math.sin(t * 1.3 + seed) * 1.6;
  let o = `<rect x="-11" y="-560" width="22" height="560" rx="9" fill="${CN.stalk}"/>`;
  [[-90, 1], [-200, -1], [-320, 1], [-430, -1], [-500, 1]].forEach(([y, d], k) => {
    const L = 230 - k * 22;
    o += `<path d="M 0 ${y} Q ${d * L * 0.5} ${y - 110} ${d * L} ${y - 10} Q ${d * L * 0.5} ${y - 62} 0 ${y + 26} Z" fill="${k % 2 ? CN.husk : CN.huskD}"/>`;
  });
  // おばな（てっぺんのふさ）
  for (let k = -3; k <= 3; k++) {
    const a = (-90 + k * 17) * Math.PI / 180, L = 105 - Math.abs(k) * 8, x2 = Math.cos(a) * L, y2 = -560 + Math.sin(a) * L;
    o += `<line x1="0" y1="-556" x2="${x2}" y2="${y2}" stroke="#c9b25a" stroke-width="7" stroke-linecap="round"/>`;
    for (let q = 2; q <= 5; q++) o += `<circle cx="${x2 * q / 5 + (q % 2 ? 5 : -5)}" cy="${-556 + (y2 + 556) * q / 5}" r="6" fill="#e6cf6a"/>`;
  }
  // めばな（皮につつまれた ほ）とヒゲ
  let ear = `<path d="M 0 0 Q 20 -34 80 -30 Q 130 -22 150 0 Q 130 22 80 30 Q 20 34 0 0 Z" fill="${CN.husk}" stroke="${CN.huskD}" stroke-width="5"/><path d="M 16 0 Q 80 -14 138 0" fill="none" stroke="${CN.huskD}" stroke-width="4" opacity="0.6"/>`;
  if (silk > 0) for (let k = -3; k <= 3; k++) ear += `<path d="M 146 0 Q ${176} ${k * 9} ${146 + 62 * silk} ${k * 15 * silk + 6}" fill="none" stroke="${CN.silkNew}" stroke-width="4" stroke-linecap="round"/>`;
  o += `<g transform="translate(10 -235) rotate(-66)">${ear}</g>`;
  return `<g transform="scale(${s}) rotate(${sw})">${o}</g>`;
}
// 株のおばなの先・ヒゲの先（株の足もと x,y と大きさ s から）
const tasselAt = (x, y, s) => [x, y - 620 * s];
const silkAt = (x, y, s) => [x + 92 * s, y - 418 * s];
const field = (sky = CN.sky) => `<rect width="1920" height="1080" fill="${sky}"/>` + cloud(300, 210, 0.8) + cloud(1500, 160, 0.9) + `<path d="M 0 820 Q 480 780 960 815 T 1920 800 L 1920 1080 L 0 1080 Z" fill="#9ccf7c"/><path d="M 0 900 Q 600 860 1200 905 T 1920 890 L 1920 1080 L 0 1080 Z" fill="${CN.soil}"/>`;
const pollenDot = (x, y, r = 9, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CN.pollen}" stroke="#d9a400" stroke-width="${r * 0.22}" opacity="${o}"/>`;

// 1. つかみ：ふさふさのヒゲ、皮をむくと中までつながっている
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = field();
    const open = eio(prog(t, cue(1) + 0.3, 2.0));
    const ear = earH({ outLen: 300 }) + huskLeaves(open);
    out += g(ear, { x: 1090, y: 400 + Math.sin(t * 1.2) * 6, s: 0.9, r: -6 });
    out += pop(badge('ふさふさの ヒゲ', { fill: CN.silkOld, size: 44 }), t, cue(0) + 1.2, 1560, 250, { end: cue(1) + 0.2 });
    out += pop(badge('なかまで つながっている', { fill: C.accent, size: 44 }), t, cue(1) + 2.4, 1500, 180, { end: cue(3) - 0.2 });
    out += kidShow('S', t, 250, 850, { s: 0.6, start: cue(1) + 1.0, n: 0, look: [8, -4] });
    // 問い
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) out += g(card(900, 170) + text(0, 2, 'ヒゲは なんの ため？', { size: 76, w: 900 }), { x: 1100, y: 760 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">とうもろこしの <tspan fill="${CN.silkOld}">ヒゲ</tspan>は、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">何の ために あるの？</text>`, { x: 960, y: 610, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(earH({ outLen: 300 }) + huskLeaves(0.25), { s: 0.36 }), t, t0 + 1.8, 900, 830);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, '何の ためだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'あまい においで、虫を よぶため'], ['②', '花粉を 受けとって、つぶを 育てるため'], ['③', '雨から、つぶを まもるため']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('B', t, 1720, 850, { s: 0.66, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ヒゲ1本が、つぶ1つにつながる
const ONE_HI = [5, 1];
SCENES.push({
  id: 'one',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 800, EY = 470, ES = 1.12;
    const W = p => [EX + p[0] * ES, EY + p[1] * ES];
    // はじめはうすいヒゲ。2行目で、つぶ1つずつから順にのびなおす
    const re = cue(1) + 0.3;
    const sk = (i, j) => t < re ? 1 : prog(t, re + 0.3 + (i * EM + j) * 0.055, 1.2);
    const fadeOld = 1 - prog(t, re - 0.3, 0.5);
    if (fadeOld > 0) out += g(earH({ silkCol: () => CN.silkNew }), { x: EX, y: EY, s: ES, o: 1 });
    if (t >= re - 0.3) out += g(earH({ silk: sk }), { x: EX, y: EY, s: ES, o: prog(t, re - 0.3, 0.5) });
    // 1本だけたどる（外の先 → つぶ）
    const pts = silkPts(ONE_HI[0], ONE_HI[1]);
    const tr = eio(prog(t, cue(0) + 0.8, 3.6)), hiO = 1 - prog(t, re - 0.3, 0.5);
    if (hiO > 0) {
      out += g(`<path d="${ptsD(pts)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${-(1 - tr)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { x: EX, y: EY, s: ES, o: hiO });
      const kp = W(pts[0]), kk = prog(t, cue(0) + 4.4, 0.4);
      out += g(`<circle r="46" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: kp[0], y: kp[1], o: kk * hiO, s: Math.max(back(kk), 0.001) });
      out += pop(badge('この つぶ 1つ', { fill: C.red, size: 40 }), t, cue(0) + 4.6, kp[0] - 40, kp[1] - 110 - 90, { end: re - 0.3 });
      const ep = W(pts[pts.length - 1]);
      out += pop(badge('ヒゲ 1ぽん', { fill: CN.silkOld, size: 40 }), t, cue(0) + 0.6, ep[0] - 60, ep[1] + 80, { end: re - 0.3 });
    }
    out += pop(badge('つぶの もとから 1ぽんずつ', { fill: C.accent, size: 46 }), t, cue(1) + 1.2, 800, 200, { end: cue(2) - 0.1 });
    out += pop(badge('ヒゲの かず ＝ つぶの もとの かず', { fill: C.blueUi, size: 50, pad: 44 }), t, cue(2) + 0.3, 800, 200);
    out += kidShow('B', t, 1790, 850, { s: 0.5, start: cue(2) + 1.0, n: 0, side: 'left' });
    return out;
  },
});

// 4. おばなとめばな、ヒゲはめしべ
SCENES.push({
  id: 'plant',
  draw(t) {
    let out = field() + topBadge();
    const PX = 420, PY = 880, PS = 1.12;
    out += g(cornPlant(t, { s: PS }), { x: PX, y: PY });
    const ta = tasselAt(PX, PY, PS), si = silkAt(PX, PY, PS);
    const lab = (str, col, t0, x, y, tx, ty) => {
      const k = prog(t, t0, 0.4);
      return k <= 0 ? '' : g(`<line x1="${tx}" y1="${ty}" x2="${x - 60}" y2="${y}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="10" fill="${C.ink}"/>`, { o: k }) + pop(badge(str, { fill: col, size: 50, pad: 40 }), t, t0, x + 90, y);
    };
    out += lab('おばな', '#b08a1e', cue(1) + 0.2, 720, 230, ta[0] + 40, ta[1] + 40);
    out += lab('めばな', CN.huskD, cue(1) + 2.6, 760, 560, si[0] - 34, si[1] + 66);
    out += pop(badge('1ぽんの くきに 2しゅるいの はな', { fill: C.accent, size: 44 }), t, cue(0) + 0.8, 1280, 200, { end: cue(1) - 0.1 });
    // ヒゲの大写し
    const zk = prog(t, cue(2) - 0.1, 0.5);
    if (zk > 0) {
      let z = `<circle r="300" fill="#f6fbef" stroke="${C.blueUi}" stroke-width="14"/>`;
      z += `<clipPath id="zc"><circle r="292"/></clipPath><g clip-path="url(#zc)"><g transform="translate(-330 60) scale(0.9)">${earH({ outLen: 330, sw: 5, silkCol: () => CN.silk })}${huskLeaves(0.16)}</g></g>`;
      out += g(`<line x1="${si[0]}" y1="${si[1]}" x2="1130" y2="470" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: zk });
      out += g(z, { x: 1400, y: 500, o: zk, s: lerp(0.9, 1, eo(zk)) });
      out += pop(badge('ヒゲ ＝ めしべ', { fill: CN.silkOld, size: 54, pad: 44 }), t, cue(2) + 0.6, 1400, 170);
      out += pop(badge('かふんを うけとる ところ', { fill: C.blueUi, size: 42 }), t, cue(2) + 2.8, 1400, 775);
    }
    return out;
  },
});

// 5. 花粉が風でとんでくる
SCENES.push({
  id: 'wind',
  draw(t) {
    let out = field() + topBadge();
    const PL = [[330, 870, 0.95], [940, 880, 1.0], [1550, 870, 0.95]];
    const W0 = cue(2) + 0.2;
    // 風の線
    const wk = prog(t, W0, 0.5);
    if (wk > 0) for (let i = 0; i < 7; i++) {
      const f = ((t * 0.5 + i * 0.37) % 1), y = 250 + i * 62 + Math.sin(i * 2.3) * 20, x = -200 + f * 2300;
      out += `<path d="M ${x} ${y} q 60 -16 120 0 t 120 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${0.75 * wk * Math.sin(f * Math.PI)}"/>`;
    }
    PL.forEach(([x, y, s], k) => { out += g(cornPlant(t, { s, seed: k }), { x, y }); });
    // 花粉
    for (let i = 0; i < 66; i++) {
      const p = i % 3, [x, y, s] = PL[p], ta = tasselAt(x, y, s);
      const born = cue(0) + 0.4 + rnd(i, 21) * 3.0;
      if (t < born) continue;
      const jx = (rnd(i, 22) - 0.5) * 150, jy = (rnd(i, 23) - 0.5) * 70;
      const go = W0 + rnd(i, 24) * 3.2;
      if (t < go) {
        const age = t - born;
        out += pollenDot(ta[0] + jx + Math.sin(age * 1.4 + i) * 10, ta[1] + 20 + jy + Math.min(age, 5) * 9, 8, prog(t, born, 0.3));
      } else {
        const f = clamp((t - go) / 2.4), e = eio(f);
        const x0 = ta[0] + jx, y0 = ta[1] + 20 + jy + 30;
        let x1, y1;
        if (p < 2) { const sp = silkAt(...PL[p + 1]); x1 = sp[0] - 6 + (rnd(i, 25) - 0.5) * 44; y1 = sp[1] + (rnd(i, 26) - 0.5) * 40; }
        else { x1 = 2050; y1 = y0 + 160; }
        out += pollenDot(lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(f * Math.PI) * 50 + Math.sin(t * 5 + i) * 5 * (1 - f), 8);
      }
    }
    out += pop(badge('かふん', { fill: '#b08a1e', size: 46 }), t, cue(0) + 1.2, 560, 250, { end: cue(1) - 0.1 });
    out += pop(badge('1かぶで 200まん〜500まん つぶ', { fill: '#b08a1e', size: 52, pad: 44 }), t, cue(1) + 0.2, 960, 200, { end: cue(2) - 0.1 });
    out += pop(badge('かぜに のって、ほかの かぶの ヒゲへ', { fill: C.blueUi, size: 48, pad: 40 }), t, cue(2) + 1.4, 1060, 200);
    return out;
  },
});

// 6. 花粉のくだが、ヒゲの中を通る
const TB = { p0: [470, 560], p1: [1000, 330], p2: [1660, 500], u0: 0.74 };
const tbez = u => { const a = 1 - u; return [a * a * TB.p0[0] + 2 * a * u * TB.p1[0] + u * u * TB.p2[0], a * a * TB.p0[1] + 2 * a * u * TB.p1[1] + u * u * TB.p2[1]]; };
SCENES.push({
  id: 'tube',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#f3f7e9"/>` + topBadge();
    // 実のはし（左）とつぶのもと
    out += `<path d="M 0 250 L 300 250 Q 420 300 420 560 Q 420 800 300 850 L 0 850 Z" fill="${CN.cob}" stroke="#d8c47a" stroke-width="8"/>`;
    [[250, 360], [250, 760], [120, 460], [120, 660]].forEach(([x, y]) => { out += `<circle cx="${x}" cy="${y}" r="54" fill="${CN.moto}" stroke="${CN.motoD}" stroke-width="6"/>`; });
    const gk = eo(prog(t, cue(3) + 0.3, 2.0));
    const R = lerp(70, 112, gk);
    // ヒゲ（太い管として大写し）
    const d = `M ${TB.p0.join(' ')} Q ${TB.p1.join(' ')} ${TB.p2.join(' ')}`;
    out += `<path d="${d} L 2000 560" fill="none" stroke="${CN.silk}" stroke-width="86" stroke-linecap="round"/><path d="${d} L 2000 560" fill="none" stroke="#f4e6ae" stroke-width="66" stroke-linecap="round"/>`;
    out += pop(badge('ヒゲ（おおきく した ところ）', { fill: CN.silkOld, size: 40 }), t, 0.3, 660, 330, { end: cue(1) - 0.2 });
    // 花粉がつく
    const land = tbez(TB.u0), lp = [land[0], land[1] - 62];
    const fk = eo(prog(t, cue(0) + 0.2, 1.3));
    const px = lerp(1640, lp[0], fk), py = lerp(130, lp[1], fk) - Math.sin(fk * Math.PI) * 40;
    // くだ
    const sprout = prog(t, cue(0) + 2.2, 0.8);
    const k1 = eio(prog(t, cue(1) + 0.3, cueE(1) - cue(1))) * 0.55, k2 = eio(prog(t, cue(2) + 0.2, cueE(2) - cue(2) - 0.6)) * 0.45;
    const reach = k1 + k2;
    if (sprout > 0) {
      const pts = [[lp[0], lp[1] + 20], [lerp(lp[0], land[0], sprout), lerp(lp[1] + 20, land[1], sprout)]];
      if (reach > 0) for (let q = 1; q <= 40; q++) { const u = TB.u0 * (1 - reach * q / 40); pts.push(tbez(u)); }
      out += `<path d="${ptsD(pts)}" fill="none" stroke="#e8792a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
      const tip = pts[pts.length - 1];
      out += `<circle cx="${tip[0]}" cy="${tip[1]}" r="13" fill="#ffb060" stroke="#e8792a" stroke-width="5"/>`;
    }
    // つぶのもと（くだがとどくと育つ）
    out += `<circle cx="${TB.p0[0] - 40}" cy="${TB.p0[1]}" r="${R}" fill="${mix(CN.moto, CN.k, gk)}" stroke="${mix(CN.motoD, CN.kd, gk)}" stroke-width="8"/>`;
    if (gk > 0.3) out += `<ellipse cx="${TB.p0[0] - 70}" cy="${TB.p0[1] - 40}" rx="${R * 0.22}" ry="${R * 0.14}" fill="#fff" opacity="${0.6 * gk}"/>`;
    out += g(text(0, 0, gk > 0.5 ? 'つぶ' : 'つぶの もと', { size: 44, w: 900 }), { x: 250, y: 200, o: prog(t, 0.5, 0.4) });
    out += pollenDot(px, py, 44, prog(t, cue(0), 0.3));
    out += g(text(0, 2, 'かふん', { size: 40, w: 900, fill: '#8a6a00' }), { x: px, y: py - 84, o: prog(t, cue(0) + 0.4, 0.3) * (1 - prog(t, cue(1) - 0.4, 0.3)) });
    out += pop(badge('すうふんで めを だす', { fill: '#c8602c', size: 46 }), t, cue(0) + 2.4, 1280, 720, { end: cue(1) - 0.2 });
    out += pop(badge('ほそい くだが のびる', { fill: '#c8602c', size: 46 }), t, cue(1) + 0.6, 1000, 720, { end: cue(2) - 0.2 });
    out += pop(badge('24じかん いないに とどく', { fill: C.blueUi, size: 50, pad: 44 }), t, cue(2) + 0.6, 1040, 720, { end: cue(3) - 0.2 });
    out += pop(badge('つぶが そだちはじめる', { fill: C.accent, size: 50, pad: 44 }), t, cue(3) + 0.4, 900, 720);
    if (gk > 0) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t, rr = R + 40 + Math.sin(t * 4 + i) * 10; out += `<circle cx="${TB.p0[0] - 40 + Math.cos(a) * rr}" cy="${TB.p0[1] + Math.sin(a) * rr}" r="9" fill="${C.yellow}" opacity="${gk * 0.9}"/>`; }
    out += kidShow('K', t, 1660, 850, { s: 0.75, start: cue(3) + 0.8, n: 0, side: 'left' });
    return out;
  },
});

// 7. 1日に4センチ近く、根元のヒゲから順に出る
SCENES.push({
  id: 'order',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 760, EY = 480, ES = 1.05;
    const st = i => i < 3 ? cue(0) + 0.4 + i * 0.5 : cue(1) + 0.4 + (i - 3) * 0.5;
    out += g(earH({ husk: 0.75, grow: () => 0, silk: (i, j) => eo(prog(t, st(i) + j * 0.05, 2.6)), silkCol: () => CN.silk }), { x: EX, y: EY, s: ES });
    // ものさし（のびる長さ）
    const rk = win(t, cue(0) + 1.6, cue(1) - 0.2, 0.4);
    if (rk > 0) {
      const x0 = EX + 500 * ES, L = 330 * eo(prog(t, cue(0) + 1.8, 2.4));
      let r = `<line x1="${x0}" y1="760" x2="${x0 + L}" y2="760" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/><path d="M ${x0 + L - 24} 738 L ${x0 + L} 760 L ${x0 + L - 24} 782" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><line x1="${x0}" y1="735" x2="${x0}" y2="785" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/>`;
      out += g(r, { o: rk });
    }
    out += pop(badge('1にちに 4センチ ちかく', { fill: C.red, size: 52, pad: 44 }), t, cue(0) + 2.6, 1320, 200, { end: cue(1) - 0.2 });
    out += pop(badge('かわ', { fill: CN.huskD, size: 38 }), t, 0.4, 360, 250, { end: cue(1) - 0.2 });
    // 順番
    const a1 = prog(t, cue(1) + 0.2, 0.4);
    if (a1 > 0) {
      out += pop(badge('ねもとの ヒゲが さき', { fill: C.accent, size: 46 }), t, cue(1) + 0.2, 480, 200);
      out += g(`<path d="M 440 250 L 440 300" stroke="${C.accent}" stroke-width="9" stroke-linecap="round"/><path d="M 422 284 L 440 306 L 458 284" fill="none" stroke="${C.accent}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: a1 });
    }
    const a2 = prog(t, cue(1) + 3.2, 0.4);
    if (a2 > 0) {
      out += pop(badge('さきっぽの ヒゲは さいご', { fill: C.blueUi, size: 46 }), t, cue(1) + 3.2, 1180, 200);
      out += g(`<path d="M 1110 250 L 1110 360" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round"/><path d="M 1092 344 L 1110 366 L 1128 344" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: a2 });
    }
    // 順番の矢印（根元 → 先）
    const ak = prog(t, cue(1) + 1.0, 1.6);
    if (ak > 0) out += `<line x1="430" y1="750" x2="${lerp(430, 1060, eo(ak))}" y2="750" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round"/><path d="M ${lerp(430, 1060, eo(ak)) - 26} 726 L ${lerp(430, 1060, eo(ak))} 750 L ${lerp(430, 1060, eo(ak)) - 26} 774" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += pop(badge('ぜんぶ でそろうまで 4〜8か', { fill: C.ochre, size: 52, pad: 44 }), t, cue(2) + 0.3, 1500, 750);
    return out;
  },
});

// 8. 花粉がつかないと、つぶにならない
const MISS = (i, j) => i === 11 || (i === 10 && (j === 0 || j === 4));
SCENES.push({
  id: 'stop',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 760, EY = 500, ES = 1.05;
    const W = p => [EX + p[0] * ES, EY + p[1] * ES];
    const got = (i, j) => MISS(i, j) ? 0 : prog(t, cue(0) + 0.5 + rnd(i * 7 + j, 31) * 1.6, 0.5);
    out += g(earH({ husk: 0.5,
      grow: (i, j) => MISS(i, j) ? 0 : eo(prog(t, cue(0) + 2.6 + rnd(i * 7 + j, 32) * 1.5, 3.0)),
      silkCol: (i, j) => mix(CN.silkNew, CN.silkOld, got(i, j)) }), { x: EX, y: EY, s: ES });
    // 花粉がヒゲにつく
    for (let i = 0; i < EN; i++) for (let j = 0; j < EM; j++) {
      if (MISS(i, j)) continue;
      const st = cue(0) + 0.2 + rnd(i * 7 + j, 31) * 1.6, f = eo(prog(t, st, 0.6));
      if (f <= 0) continue;
      const pts = silkPts(i, j), q = pts.length - 1 - Math.floor(rnd(i * 7 + j, 33) * 4), u = rnd(i * 7 + j, 34), e = W([lerp(pts[q - 1][0], pts[q][0], u), lerp(pts[q - 1][1], pts[q][1], u)]);
      out += pollenDot(e[0], lerp(e[1] - 260, e[1], f), 9, Math.min(1, f * 3));
    }
    out += pop(badge('かふんが ついた ヒゲ：のびるのを やめる', { fill: CN.silkOld, size: 44 }), t, cue(0) + 1.6, 1000, 190, { end: cue(1) - 0.2 });
    // つかなかったヒゲのつぶ
    const mk = prog(t, cue(1) + 0.3, 0.5);
    if (mk > 0) {
      const c = W([ekx(11) - 14, 0]);
      out += g(`<ellipse rx="66" ry="112" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="20 14"/>`, { x: c[0], y: c[1], o: mk });
      out += pop(badge('かふんが つかなかった', { fill: C.red, size: 46 }), t, cue(1) + 0.3, 1180, 190, { end: cue(2) - 0.2 });
      out += g(`<line x1="${c[0] + 20}" y1="${c[1] - 124}" x2="1160" y2="232" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`, { o: mk * (1 - prog(t, cue(2) - 0.5, 0.3)) });
      out += pop(badge('つぶが そだたない', { fill: C.redUi, size: 46 }), t, cue(1) + 2.2, 1320, 790, { end: cue(2) - 0.2 });
    }
    out += pop(badge('ヒゲ 1ぽんずつに かふんが いる', { fill: C.blueUi, size: 54, pad: 46 }), t, cue(2) + 0.4, 960, 190);
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1340, 170) + `<circle cx="-580" cy="0" r="50" fill="${C.accent}"/>` + text(-580, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-490, 2, '花粉を 受けとって、つぶを 育てるため', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 380, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ヒゲは めしべ', CN.silkOld], ['かふんが かぜで とんでくる', C.blueUi], ['くだが つぶの もとへ', '#c8602c']], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const mini = o => `<g transform="translate(-40 0) scale(0.13)">${earH({ outLen: 260, sw: 8 })}${huskLeaves(o)}</g>`;
      const items = [
        [mini(0.5), 'かわを 1まいずつ むいてみる', C.ink],
        [`<path d="M -60 20 Q -20 -40 20 10 T 66 -20" fill="none" stroke="${CN.silkOld}" stroke-width="9" stroke-linecap="round"/><circle cx="-60" cy="20" r="14" fill="${CN.k}" stroke="${CN.kd}" stroke-width="4"/>`, 'ヒゲが どの つぶへ いくか たどる', C.ink],
        [`<rect x="-62" y="-22" width="44" height="44" rx="14" fill="${CN.k}" stroke="${CN.kd}" stroke-width="4"/><rect x="22" y="-12" width="24" height="24" rx="9" fill="${CN.k}" stroke="${CN.kd}" stroke-width="4"/>`, 'さきっぽと ねもとの つぶを くらべる', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'たべものだから、おうちの ひとと いっしょに', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 48, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 340 + i * 135);
      });
      b += kidShow('K', t, 1700, 850, { s: 0.8, start: cue(1) + 0.8, n: 0, bubble: false });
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
    out += g(text(0, 0, 'くわしくは サイトの「とうもろこしの ヒゲは なんの ため？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 800, o: prog(t, 2.0, 0.5) });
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
