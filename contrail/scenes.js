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
const TOPIC = 'ひこうきぐも';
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
// みのまわり図鑑 動画「ひこうきが とんだ あと、どうして そらに しろい せんが のこるの？」
// 出どころ：everyday-trivia trivia/airplane-contrail.md（メモ：ideas/notes/contrail.md）
// 色の約束：そら＝みずいろ、ひこうきぐも＝しろ（うすい はいいろの ふち）、こおりの つぶ＝あおい ふちの ろっかっけい、
//           すいじょうき＝あおい てん、こまかい つぶ（すす）＝こい はいいろの てん、あつい＝あか、つめたい＝あお
// ひこうきは いつも みぎむき（あたまが みぎ）で、みぎへ すすむ。ガスと ひこうきぐもは ひだり（うしろ）へ のこる。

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
// 行の中の とちゅう（f = 0〜1）の秒
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });

// ---------- ひこうきぐもの道具 ----------
const CT = {
  ice: '#3f86c9', iceSoft: '#cfe3f5', vapor: '#4f9be0', hot: '#e04a36', hotSoft: '#fbe0db', cold: '#2f6fd0', coldSoft: '#dbe7fa',
  soot: '#4a4a46', edge: '#aebfcc', drop: '#a9d3f0', line: '#8fa3b3', wing: '#dfe8ee', tail: '#35657f', win: '#8fc3e6', eng: '#9fb0bd',
  skin: '#f6d6bd', skinLn: '#d9a888', hair: '#4b3226', snow: '#f4f7f9',
};
// ひこうき（みぎむき。あたまが みぎ）。どうたいの まん中が 0,0。ながさ 570 くらい。
// エンジンの うしろの はし（ガスの 出口）は ENG = [-6, 52]
const ENG = [-6, 52];
function jet(s = 1, { flame = 0 } = {}) {
  let b = '';
  b += `<path d="M -262 -8 L -306 -128 L -252 -128 L -176 -36 Z" fill="${CT.tail}"/>`;
  b += `<path d="M -236 -6 L -304 -24 L -274 4 L -200 6 Z" fill="${CT.wing}" stroke="${CT.line}" stroke-width="3" stroke-linejoin="round"/>`;
  b += `<path d="M -262 -8 L -190 -36 L 170 -36 Q 240 -34 264 2 Q 240 34 170 36 L -170 36 Q -236 28 -262 -8 Z" fill="#fff" stroke="${CT.line}" stroke-width="5" stroke-linejoin="round"/>`;
  b += `<path d="M -226 12 L 256 12 Q 232 34 170 36 L -170 36 Q -210 32 -226 12 Z" fill="${CT.wing}"/>`;
  for (let wx = -150; wx <= 160; wx += 24) b += `<rect x="${wx}" y="-20" width="12" height="14" rx="4" fill="${CT.win}"/>`;
  b += `<path d="M 200 -25 L 232 -19 L 244 -7 L 204 -9 Z" fill="#3d5a73"/>`;
  b += `<path d="M -30 8 L 90 8 L -50 86 L -104 86 Z" fill="${CT.wing}" stroke="${CT.line}" stroke-width="4" stroke-linejoin="round"/>`;
  b += `<rect x="-6" y="34" width="84" height="36" rx="18" fill="${CT.eng}"/><ellipse cx="76" cy="52" rx="7" ry="18" fill="#3d4a55"/>`;
  if (flame > 0) b += `<g opacity="${clamp(flame)}"><path d="M 16 64 Q 2 52 20 38 Q 22 48 32 40 Q 52 52 38 65 Z" fill="#ff8a2a"/><path d="M 22 63 Q 14 55 24 47 Q 27 53 32 50 Q 40 56 32 63 Z" fill="#ffd84a"/></g>`;
  return `<g transform="scale(${s})">${b}</g>`;
}
// ひこうきぐも（まっすぐな しろい せん）。x1（うしろ）から x2（ひこうきの すぐ うしろ）まで
function trail(x1, x2, y, w = 12, { o = 1 } = {}) {
  if (x2 - x1 < 2 || o <= 0.01) return '';
  return `<g opacity="${clamp(o).toFixed(2)}"><line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" stroke="${CT.edge}" stroke-width="${w + 5}" stroke-linecap="round" opacity="0.55"/>` +
    `<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" stroke="#fff" stroke-width="${w}" stroke-linecap="round"/></g>`;
}
// うしろへ いくほど うすく なって きえる ひこうきぐも（かわいた ひ）
function trailFade(xHead, len, y, w = 12, o = 1) {
  let s = ''; const n = 14;
  for (let i = 0; i < n; i++) {
    const a = i / n, b2 = (i + 1) / n, k = Math.pow(1 - a, 1.3);
    s += `<line x1="${(xHead - len * b2).toFixed(1)}" y1="${y}" x2="${(xHead - len * a).toFixed(1)}" y2="${y}" stroke="#fff" stroke-width="${(w * (0.75 + 0.25 * k)).toFixed(1)}" stroke-linecap="round" opacity="${(o * k).toFixed(2)}"/>`;
  }
  return s;
}
// よこに ひろがった ひこうきぐも（ふわふわ）。h は たての はば
function fluffTrail(x1, x2, y, h, { o = 1, seed = 1 } = {}) {
  if (x2 - x1 < 2 || o <= 0.01) return '';
  const step = 44; let under = '', top = '';
  for (let x = x1, i = 0; x <= x2; x += step, i++) {
    const ry = h * (0.62 + 0.38 * rnd(i, seed)), dy = (rnd(i, seed + 3) - 0.5) * h * 0.25;
    under += `<ellipse cx="${x.toFixed(1)}" cy="${(y + dy).toFixed(1)}" rx="38" ry="${(ry + 3).toFixed(1)}"/>`;
    top += `<ellipse cx="${x.toFixed(1)}" cy="${(y + dy).toFixed(1)}" rx="36" ry="${ry.toFixed(1)}"/>`;
  }
  return `<g opacity="${clamp(o).toFixed(2)}"><g fill="${CT.edge}" opacity="0.5">${under}</g><g fill="#fff">${top}</g></g>`;
}
// こおりの つぶ（ろっかっけい）
function hexIce(x, y, r, { rot = 0, o = 1 } = {}) {
  if (o <= 0.01 || r < 0.6) return '';
  const pt = (a, k = 1) => `${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`;
  const p = Array.from({ length: 6 }, (_, i) => pt(rot + Math.PI / 6 + i * Math.PI / 3));
  const w = Math.max(2, r * 0.17);
  let s = `<path d="M ${p.join(' L ')} Z" fill="#fff" stroke="${CT.ice}" stroke-width="${w.toFixed(1)}" stroke-linejoin="round"/>`;
  if (r >= 11) for (let i = 0; i < 3; i++) { const a = rot + Math.PI / 6 + i * Math.PI / 3; s += `<path d="M ${pt(a, 0.62)} L ${pt(a + Math.PI, 0.62)}" stroke="${CT.iceSoft}" stroke-width="${(w * 0.7).toFixed(1)}" stroke-linecap="round"/>`; }
  return `<g opacity="${clamp(o).toFixed(2)}">${s}</g>`;
}
// キラッ（4つの とがりの ほし）
const spark = (x, y, r, o = 1, col = '#fff') => o <= 0.02 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q ${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q ${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q ${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r} Z" fill="${col}" stroke="${CT.ice}" stroke-width="${Math.max(1.5, r * 0.08)}" opacity="${clamp(o).toFixed(2)}"/>`;
// すいじょうき（ほんとうは 見えない。あおい てんで かく）
const vdot = (x, y, r = 8, o = 1) => o <= 0.02 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${CT.vapor}" opacity="${clamp(o).toFixed(2)}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.32).toFixed(1)}" fill="#fff" opacity="${(clamp(o) * 0.8).toFixed(2)}"/>`;
// こまかい つぶ（すす など）
const sootDot = (x, y, r = 5, o = 1) => o <= 0.02 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${CT.soot}" opacity="${clamp(o).toFixed(2)}"/>`;
// みずの つぶ
const waterDrop = (x, y, r, o = 1) => o <= 0.02 ? '' : `<g opacity="${clamp(o).toFixed(2)}"><circle cx="${x}" cy="${y}" r="${r}" fill="${CT.drop}" stroke="${CT.ice}" stroke-width="${Math.max(2, r * 0.09).toFixed(1)}"/><path d="M ${x - r * 0.55} ${y - r * 0.2} A ${r * 0.6} ${r * 0.6} 0 0 1 ${x - r * 0.15} ${y - r * 0.58}" fill="none" stroke="#fff" stroke-width="${Math.max(2, r * 0.1).toFixed(1)}" stroke-linecap="round"/></g>`;
// しずくの かたち（しめりけの しるし）
const dropIcon = (x, y, s = 1, col = CT.vapor) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M 0 -34 C 14 -12 24 0 24 12 A 24 24 0 0 1 -24 12 C -24 0 -14 -12 0 -34 Z" fill="${col}"/><path d="M -12 10 A 13 13 0 0 0 -2 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.85"/></g>`;
// むしめがねで のぞいた まる（まん中が x,y。inner は まん中を 0,0 と して かく）
const lensView = (id, x, y, r, inner, { bg = '#e4f1fa', handle = true } = {}) =>
  (handle ? `<path d="M ${x + r * 0.72} ${y + r * 0.72} l ${r * 0.48} ${r * 0.48}" stroke="${C.ochre}" stroke-width="${r * 0.17}" stroke-linecap="round"/>` : '') +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x} ${y})">${inner}</g></g>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.blueUi}" stroke-width="${Math.max(8, r * 0.07)}"/>` +
  `<path d="M ${x - r * 0.66} ${y - r * 0.4} A ${r * 0.78} ${r * 0.78} 0 0 1 ${x - r * 0.22} ${y - r * 0.74}" fill="none" stroke="#fff" stroke-width="${r * 0.05}" stroke-linecap="round" opacity="0.9"/>`;
// そらの まど（かどの まるい しかく）。inner は まん中を 0,0 と して かく
function skyPanel(id, cx, cy, w, h, inner, { rx = 26 } = {}) {
  return `<clipPath id="${id}c"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${rx}"/></clipPath><g clip-path="url(#${id}c)">${skyRect(id + 'g', 0, { x: cx - w / 2, y: cy - h / 2, w, h })}<g transform="translate(${cx} ${cy})">${inner}</g></g>` +
    `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#fff" stroke-width="8"/><rect x="${cx - w / 2 - 4}" y="${cy - h / 2 - 4}" width="${w + 8}" height="${h + 8}" rx="${rx + 4}" fill="none" stroke="${C.line}" stroke-width="3"/>`;
}
// おんどけい（したの たまの まん中が 0,0。h: たかさ、k: めもり 0〜1）
const thermo = (h, k, col) => `<rect x="-13" y="${-h}" width="26" height="${h + 6}" rx="13" fill="#fff" stroke="#7f8c95" stroke-width="5"/><rect x="-5" y="${-(h - 12) * k - 8}" width="10" height="${(h - 12) * k + 12}" rx="5" fill="${col}"/><circle r="24" fill="${col}" stroke="#7f8c95" stroke-width="5"/>` +
  [0.25, 0.5, 0.75].map(f => `<line x1="13" y1="${-h * f - 6}" x2="26" y2="${-h * f - 6}" stroke="#7f8c95" stroke-width="4" stroke-linecap="round"/>`).join('');
// しろい もや（まるを かさねた くも。はいいろの ふち）
function puff(x, y, r = 40, o = 1) {
  if (o <= 0.01 || r <= 0.5) return '';
  const cs = [[0, 0, 1], [-0.8, 0.25, 0.7], [0.8, 0.2, 0.75], [-0.3, -0.45, 0.7], [0.4, -0.4, 0.65]];
  const circ = cs.map(([dx, dy, k]) => `<circle cx="${(x + dx * r).toFixed(1)}" cy="${(y + dy * r).toFixed(1)}" r="${(k * r).toFixed(1)}"/>`).join('');
  return `<g opacity="${clamp(o).toFixed(2)}"><g fill="none" stroke="${CT.edge}" stroke-width="${Math.max(3, r * 0.09).toFixed(1)}">${circ}</g><g fill="#fff">${circ}</g></g>`;
}
// はく いき（くちから みぎへ ながれる しろい もや）
function breathPuffs(x, y, t, { o = 1, n = 6, len = 300, dir = -10, r0 = 12, r1 = 60, sp = 0.42 } = {}) {
  if (o <= 0) return '';
  const cx = Math.cos(rad(dir)), cy = Math.sin(rad(dir));
  let s = '';
  for (let i = 0; i < n; i++) { const f = ((t * sp + i / n) % 1 + 1) % 1, d = 16 + f * len, wob = Math.sin(t * 1.4 + i * 2.3) * f * 14; s += puff(x + cx * d - cy * wob, y + cy * d + cx * wob, lerp(r0, r1, f), Math.min(1, f * 8) * Math.pow(1 - f, 0.8)); }
  return `<g opacity="${clamp(o)}">${s}</g>`;
}
const hills = (y = 800) => `<path d="M 0 ${y} Q 420 ${y - 70} 860 ${y - 10} T 1920 ${y - 40} L 1920 1080 L 0 1080 Z" fill="#93cf8c"/><path d="M 0 ${y + 70} Q 620 ${y - 10} 1240 ${y + 80} T 1920 ${y + 50} L 1920 1080 L 0 1080 Z" fill="#5fae5f"/>`;
// おひさま（ちいさな え）
const sunIcon = (x, y, r = 30) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc83a"/>` + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<line x1="${(x + Math.cos(a) * (r + 9)).toFixed(1)}" y1="${(y + Math.sin(a) * (r + 9)).toFixed(1)}" x2="${(x + Math.cos(a) * (r + 22)).toFixed(1)}" y2="${(y + Math.sin(a) * (r + 22)).toFixed(1)}" stroke="#ffc83a" stroke-width="7" stroke-linecap="round"/>`; }).join('');
// かさ
const umbrella = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -46 0 A 46 44 0 0 1 46 0 Q 34 -10 23 0 Q 11 -10 0 0 Q -11 -10 -23 0 Q -34 -10 -46 0 Z" fill="${C.redUi}"/><path d="M 0 -2 L 0 42 Q 0 54 -11 52" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><path d="M 0 -50 L 0 -44" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></g>`;
// かんたんな ひと（あしもとが 0,0、たかさ 120 くらい）
const person = (s = 1, { shirt = '#e0715f', pants = '#35657f' } = {}) => `<g transform="scale(${s})"><rect x="-13" y="-28" width="10" height="28" rx="5" fill="${pants}"/><rect x="3" y="-28" width="10" height="28" rx="5" fill="${pants}"/><rect x="-18" y="-76" width="36" height="54" rx="12" fill="${shirt}"/><circle cx="0" cy="-98" r="24" fill="${CT.skin}"/><path d="M -24 -100 A 24 24 0 0 1 24 -100 Q 0 -114 -24 -100 Z" fill="${CT.hair}"/></g>`;
const OPTS = [['①', 'エンジンから でた けむり'], ['②', 'こおりの つぶで できた くも'], ['③', 'ひこうきが まいた しろい こな']];

// 1. つかみ：ひこうきの うしろに、しろい せんが のびて いく
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    const PY = 236, ps = 0.36, v = 1720 / Math.max(6, cueE(3) - c0), px = -220 + v * (t - c0 - 0.3);
    let out = skyRect('skh', 0) + cloud(1560 - t * 4, 560, 0.7, '#fff', 0.8) + cloud(900 + t * 3, 650, 0.5, '#fff', 0.7);
    out += hills(790) + house(1500, 800, 0.9) + tree(1690, 812, 0.9) + tree(1330, 796, 0.7);
    // ひこうき（ひだりから みぎへ。あたまが みぎ）と、うしろに のこる しろい せん
    const ex = px + ENG[0] * ps - 6, ey = PY + ENG[1] * ps;
    out += trail(-40, ex, ey, 13) + g(jet(ps), { x: px, y: PY });
    // こどもたち（そらを 見あげて、目で おいかける）
    const look = [clamp((px - 420) / 500, -1, 1) * 7, -8];
    out += kidShow('B', t, 500, 850, { s: 0.42, start: 0.4, n: 1, bubble: false, look });
    out += kidShow('S', t, 330, 850, { s: 0.42, start: 0.2, n: 0, look });
    const lx = clamp(px - 330, 170, 1500);
    out += tag(lx, ey, lx, ey + 124, 'しろい せん', win(t, c2 + 0.7, c3 + 0.5, 0.3), { col: C.blueUi, size: 46 });
    out += pop(bigQ(170), t, c3 + 0.9, 960, 440);
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ひこうきが とんだ あと、</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${CT.ice}">しろい せん</tspan>が のこるの？</text>`, { x: 960, y: 470, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(skyPanel('tp', 0, 0, 1100, 250, trail(-600, 250 + ENG[0] * 0.5 - 8, 10 + ENG[1] * 0.5, 16) + g(jet(0.5), { x: 250, y: 10 }), { rx: 125 }), t, tt0 + 1.6, 960, 760);
    }
    return out;
  },
});

// 2. 予想（正解は 2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'ひこうきの うしろの しろい せんは なに？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const pic = skyPanel('gp', 0, 0, 330, 230, trail(-220, 50 + ENG[0] * 0.3 - 5, -4 + ENG[1] * 0.3, 10) + g(jet(0.3), { x: 50, y: -4 }));
    out += pop(pic + text(140, -150, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1668, 400);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 640, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. しろい せんは、けむりでは なく、こおりの つぶの くも
const ICE_PTS = Array.from({ length: 34 }, (_, i) => { const a = rnd(i, 21) * Math.PI * 2, d = Math.sqrt(rnd(i, 22)) * 0.92; return [Math.cos(a) * d, Math.sin(a) * d, 0.55 + rnd(i, 23) * 0.6, rnd(i, 24) * 1.05]; });
SCENES.push({
  id: 'ice',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = skyRect('ski', 0) + topBadge();
    const PY = 196, ps = 0.36, px = 1420 + t * 7, ey = PY + ENG[1] * ps;
    out += trail(-40, px + ENG[0] * ps - 6, ey, 13) + g(jet(ps), { x: px, y: PY });
    const LX = 700, LY = 520, R = 225;
    // のぞく ところ
    const rk = prog(t, c0 + 0.2, 0.4);
    out += g(`<circle r="30" fill="none" stroke="${C.ink}" stroke-width="6"/>`, { x: LX, y: ey, o: rk, s: Math.max(back(rk), 0.001) });
    const lk = prog(t, c0 + 0.7, 0.5);
    if (lk > 0) {
      out += g(`<line x1="${LX - 27}" y1="${ey + 14}" x2="${LX - R * 0.84}" y2="${LY - R * 0.56}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/><line x1="${LX + 27}" y1="${ey + 14}" x2="${LX + R * 0.84}" y2="${LY - R * 0.56}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/>`, { o: lk * 0.7 });
      let inner = '';
      ICE_PTS.forEach(([ux, uy, k, r0], i) => {
        const x = ux * R + Math.sin(t * 0.5 + i * 1.3) * 12, y = uy * R * 0.9 + Math.cos(t * 0.4 + i * 2.1) * 9, r = 15 + k * 17;
        inner += hexIce(x, y, r, { rot: r0 + t * 0.12 * (i % 2 ? 1 : -1), o: prog(t, c0 + 0.9 + i * 0.03, 0.3) });
        const tw2 = Math.pow(Math.max(0, Math.sin(t * 2.6 + i * 1.9)), 6);
        if (i % 3 === 0) inner += spark(x + r * 0.7, y - r * 0.7, 20, tw2 * prog(t, c0 + 1.6, 0.3));
      });
      out += pop(lensView('lni', 0, 0, R, inner), t, c0 + 0.7, LX, LY);
    }
    out += tag(LX + 168, LY - 60, 1330, 420, 'こおりの つぶ', prog(t, cueF(0, 0.6), 0.3), { col: CT.ice, size: 50 });
    // けむりでは ない
    const s1 = cueF(1, 0.2);
    const smoke = [[-30, 6, 26], [4, -10, 32], [36, 8, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8e979f"/>`).join('');
    out += pop(g(smoke, { x: -150, s: 1.25 }) + text(-46, 2, 'けむり', { size: 50, w: 900, anchor: 'start', fill: C.muted }), t, s1, 1330, 574);
    out += pop(batsu(36), t, s1 + 0.6, 1500, 574, { d: 0.35 });
    const s2 = cueF(1, 0.62);
    out += g(ctext(0, 0, 'こおりの つぶで できた くも', { size: 38, w: 900, fill: C.ink }), { x: 1330, y: 690, o: prog(t, cueF(1, 0.42), 0.4) });
    out += pop(badge('ひこうきぐも', { fill: CT.ice, size: 58, pad: 46 }), t, s2, 1330, 778);
    // どこから きたの？
    out += pop(bigQ(230), t, c2 + 0.7, LX, LY);
    // カメレオン（みぎむきで、ルーペを しろい せんの ほうへ）
    out += pop(chameleon(NOW.t, { holdLens: true, eyeL: -30, eyeR: -30 }), t, 0.4, 150, 838, { s: 0.74 });
    return out;
  },
});

// 4. エンジンで ねんりょうが もえると、すいじょうき（みずの ガス）が でる
SCENES.push({
  id: 'exhaust',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = skyRect('ske', 0) + topBadge();
    const S = 1.25, PX = 1190, PY0 = 300, PY = PY0 + Math.sin(t * 1.4) * 4, EX = PX + ENG[0] * S, EY = PY + ENG[1] * S, EY0 = PY0 + ENG[1] * S;
    const b0 = cueF(1, 0.62);
    // はじめは 大きく まん中に。ガスの なかみの ひょうが 出る ときに、うえへ ちいさく うつる
    const zk = eio(prog(t, b0 - 0.7, 0.8)), z = lerp(1.5, 1, zk), AX = lerp(1100, EX, zk), AY = lerp(520, EY0, zk);
    const P = (x, y) => [AX + z * (x - EX), AY + z * (y - EY0)];
    let v = g(jet(S, { flame: prog(t, c1 + 0.2, 0.4) * (0.8 + 0.2 * Math.sin(t * 17)) }), { x: PX, y: PY });
    // ガスの ながれ（うしろ＝ひだりへ）
    const gk = prog(t, c0 + 0.6, 0.6);
    if (gk > 0) {
      v += `<linearGradient id="exh" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${CT.hot}" stop-opacity="0.55"/><stop offset="1" stop-color="${CT.hot}" stop-opacity="0"/></linearGradient>`;
      v += `<path d="M ${EX} ${EY - 20} L ${EX - 460} ${EY - 52} L ${EX - 460} ${EY + 60} L ${EX} ${EY + 20} Z" fill="url(#exh)" opacity="${gk}"/>`;
      for (let i = 0; i < 46; i++) {
        const u = ((t * 0.26 + rnd(i, 1)) % 1), d = u * 1160, sp = 12 + u * 80;
        const x = EX - d, y = EY + (rnd(i, 2) - 0.5) * 2 * sp + Math.sin(t * 2 + i) * 4, o = gk * Math.min(1, u * 12) * Math.pow(1 - u, 0.7);
        v += i % 9 === 4 ? sootDot(x, y, 6, o) : vdot(x, y, 10, o);
      }
    }
    out += `<g transform="translate(${AX.toFixed(1)} ${AY.toFixed(1)}) scale(${z.toFixed(3)}) translate(${-EX} ${-EY0})">${v}</g>`;
    // エンジン
    const [ecx, ecy] = P(PX + 36 * S, EY0), [etx, ety] = P(PX + 36 * S + 30, EY0 + 34);
    const rk = win(t, c0 + 0.3, c1 + 2.6, 0.3);
    out += g(`<circle r="${(74 + Math.sin(t * 5) * 4) * z}" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { x: ecx, y: ecy, o: rk });
    out += tag(etx, ety, 1500, 730, 'エンジン', win(t, c0 + 0.4, c1 + 0.1, 0.25), { col: C.ochre, size: 52 });
    out += tag(etx, ety, lerp(1500, 1480, zk), lerp(730, 520, zk), 'ねんりょうが もえる', prog(t, c1 + 0.3, 0.3), { col: C.ochre, size: lerp(50, 44, zk) });
    // すいじょうき
    const [vx, vy] = P(EX - 380, EY0 + 8);
    out += tag(vx, vy, lerp(600, 600, zk), lerp(720, 498, zk), 'すいじょうき ＝ みえない みずの ガス', prog(t, cueF(1, 0.42), 0.3), { col: CT.vapor, size: lerp(44, 38, zk) });
    // ガスの なかみ
    const bk = prog(t, b0, 0.5);
    if (bk > 0) {
      let c = card(1560, 218);
      c += text(-730, -68, 'エンジンから でる ガスの なかみ', { size: 36, w: 900, anchor: 'start' });
      const W = 1420, x0 = -710, w1 = W * 0.71, w2 = W * 0.28, w3 = W * 0.01;
      const g1 = eo(prog(t, b0 + 0.3, 0.8)), g2 = eo(prog(t, b0 + 1.0, 0.7)), g3 = prog(t, b0 + 1.6, 0.3);
      c += `<rect x="${x0}" y="-34" width="${W}" height="76" rx="14" fill="#eef1f3"/>`;
      c += `<rect x="${x0}" y="-34" width="${w1 * g1}" height="76" fill="#b9c2ca"/>`;
      c += `<rect x="${x0 + w1}" y="-34" width="${w2 * g2}" height="76" fill="${CT.vapor}"/>`;
      c += `<rect x="${x0 + w1 + w2}" y="-34" width="${w3}" height="76" fill="${CT.soot}" opacity="${g3}"/>`;
      c += g(ctext(x0 + w1 / 2, 6, 'にさんかたんそ 71%', { size: 38, w: 900, fill: C.ink }), { o: prog(t, b0 + 0.8, 0.3) });
      const s2 = 'すいじょうき 28%';
      c += g(ctext(x0 + w1 + w2 / 2, 6, s2, { size: fit(s2, w2 - 36, 38, 900), w: 900, fill: '#fff' }), { o: prog(t, b0 + 1.4, 0.3) });
      c += g(`<path d="M ${x0 + W - 7} 46 L ${x0 + W - 7} 62" stroke="${CT.soot}" stroke-width="4" stroke-linecap="round"/>` + text(x0 + W - 22, 84, 'のこり 1%たらず（すす など）', { size: 30, w: 700, anchor: 'end', fill: C.muted }), { o: g3 });
      out += g(c, { x: 960, y: 702, o: bk, s: lerp(0.96, 1, eo(bk)) });
    }
    // あつくて しめって いる
    out += pop(lab(0, 0, 'あつい', 1, { col: CT.hot, size: 48, fill: CT.hotSoft }), t, cueF(2, 0.3), 240, 236);
    out += pop(lab(0, 0, 'しめって いる', 1, { col: CT.cold, size: 48, fill: CT.coldSoft }) + dropIcon(-224, 0, 0.9), t, cueF(2, 0.58), 606, 236);
    return out;
  },
});

// 5. たかい そらは とても つめたい → すいじょうきが みずの つぶ → こおりの つぶ
SCENES.push({
  id: 'cold',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const aO = 1 - prog(t, c1 - 0.7, 0.5), bO = prog(t, c1 - 0.5, 0.5);
    let out = paperBg();
    if (aO > 0) {
      // A たかさ：ひこうきぐもが できるのは、とても たかくて つめたい そらだけ
      let a = skyRect('skc', 0);
      a += `<path d="M 1180 800 L 1420 560 L 1500 640 L 1580 590 L 1790 800 Z" fill="#8fa9a0"/><path d="M 1420 560 L 1468 608 L 1436 622 L 1410 604 L 1384 620 L 1378 602 Z" fill="#fff"/>`;
      a += `<rect x="0" y="800" width="1920" height="280" fill="#93cf8c"/>` + house(360, 806, 0.8) + tree(540, 806, 0.8) + tree(200, 806, 0.6) + house(980, 806, 0.6, '#e9eef2', '#5d7fa8');
      const HY = 450;
      a += `<line x1="0" y1="${HY}" x2="1920" y2="${HY}" stroke="#fff" stroke-width="6" stroke-dasharray="26 20" opacity="${0.9 * prog(t, cueF(0, 0.5), 0.4)}"/>`;
      // うえの ひこうき：ひこうきぐもが できる
      const hx = 1020 + t * 12, hy = 262;
      a += trail(-40, hx + ENG[0] * 0.4 - 6, hy + ENG[1] * 0.4, 14) + g(jet(0.4), { x: hx, y: hy });
      a += pop(thermo(170, 0.1, CT.cold), t, cueF(0, 0.36), 1790, 420, { s: 1.3 });
      a += lab(1390, 132, 'マイナス40ど より つめたい', prog(t, cueF(0, 0.42), 0.3), { col: CT.cold, size: 46 });
      a += lab(420, HY, 'ふつうは 8キロメートルより うえ', prog(t, cueF(0, 0.62), 0.3), { col: C.blueUi, size: 40 });
      a += g(arrow2(150, HY - 46, 150, HY - 150, C.blueUi, 10), { o: prog(t, cueF(0, 0.66), 0.3) });
      // したの ひこうき：できない
      const lx = 430 + t * 18, ly = 620;
      a += g(jet(0.4), { x: lx, y: ly });
      a += lab(lx - 10, ly - 84, 'ひくい そらでは できない', prog(t, cueF(0, 0.82), 0.3), { col: C.muted, size: 40 });
      out += g(a + topBadge(), { o: aO });
    }
    if (bO > 0) {
      // B まざって ひえて こおる
      let b = skyRect('skc2', 0) + topBadge();
      const S = 0.7, PX = 1570, PY = 236 + Math.sin(t * 1.4) * 3, EX = PX + ENG[0] * S, EY = PY + ENG[1] * S, EY0 = 236 + ENG[1] * S;
      // はじめは 大きく（まざる ところ）。3だんかいの カードが 出る ときに、うえへ ちいさく うつる
      const zk = eio(prog(t, c2 - 0.9, 0.8)), z = lerp(1.7, 1, zk), AX = lerp(1250, EX, zk), AY = lerp(440, EY0, zk);
      const P = (x, y) => [AX + z * (x - EX), AY + z * (y - EY0)];
      let v = '';
      const tk = lerp(0.6, 1, prog(t, c4 - 0.1, 0.6));
      v += trail(-1400, EX - 350, EY, 26, { o: tk });
      v += `<linearGradient id="exc" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${CT.hot}" stop-opacity="0.6"/><stop offset="1" stop-color="${CT.hot}" stop-opacity="0"/></linearGradient>`;
      v += g(jet(S), { x: PX, y: PY });
      v += `<path d="M ${EX} ${EY - 12} L ${EX - 210} ${EY - 24} L ${EX - 210} ${EY + 26} L ${EX} ${EY + 12} Z" fill="url(#exc)"/>`;
      for (let i = 0; i < 30; i++) {
        const u = ((t * 0.3 + i / 30 + rnd(i, 5) * 0.03) % 1), x = EX - 8 - u * 360, y = EY + (rnd(i, 3) - 0.5) * 2 * (7 + u * 12), o = Math.min(1, u * 10) * Math.min(1, (1 - u) * 6);
        v += u < 0.42 ? vdot(x, y, 6, o) : u < 0.68 ? waterDrop(x, y, 7, o) : hexIce(x, y, 9, { o, rot: i });
      }
      b += `<g transform="translate(${AX.toFixed(1)} ${AY.toFixed(1)}) scale(${z.toFixed(3)}) translate(${-EX} ${-EY0})">${v}</g>`;
      const [hx, hy] = P(EX - 96, EY + 6);
      b += tag(hx, hy, lerp(1010, 1330, zk), lerp(640, 396, zk), 'あつくて しめった ガス', prog(t, c1 + 0.3, 0.3), { col: CT.hot, size: lerp(48, 40, zk) });
      const ck = prog(t, cueF(1, 0.42), 0.3), clx = lerp(600, 1000, zk), cly = lerp(236, 150, zk);
      b += lab(clx, cly, 'つめたい くうき', ck, { col: CT.cold, size: lerp(50, 42, zk), fill: CT.coldSoft });
      const [e1x, e1y] = P(EX - 244, EY0 - 24), [e2x, e2y] = P(EX - 330, EY0 - 24);
      b += g(arrow2(clx + 205, cly + 26, e1x, e1y, CT.cold, 9) + arrow2(clx + 120, cly + 52, e2x, e2y, CT.cold, 9), { o: ck * (0.75 + 0.25 * Math.sin(t * 4)) });
      // つめたい そらの しるし（大きく 見せて いる あいだ）
      b += g(g(thermo(150, 0.1, CT.cold), { x: 250, y: 720 }) + text(300, 640, 'マイナス40ど より', { size: 40, w: 900, fill: CT.cold, anchor: 'start' }) + text(300, 700, 'つめたい そら', { size: 40, w: 900, fill: CT.cold, anchor: 'start' }), { o: ck * (1 - zk) });
      // 3だんかい
      const st = [c2, cueF(2, 0.56), c3], CX = [340, 960, 1580], CY = 628;
      const caps = ['すいじょうきが つぶに くっつく', 'みずの つぶに なる', 'すぐ こおる'];
      st.forEach((s0, i) => {
        const k = prog(t, s0, 0.45); if (k <= 0) return;
        let c = card(520, 316) + `<circle cx="-208" cy="-106" r="30" fill="${CT.ice}"/>` + text(-208, -103, String(i + 1), { size: 40, w: 900, fill: '#fff' });
        const oy = -34;
        if (i === 0) {
          for (let j = 0; j < 9; j++) {
            const e = ((t * 0.45 + j / 9) % 1), a = j * 0.7 + 0.4, d = lerp(128, 20, eo(e));
            c += vdot(Math.cos(a) * d * 1.25, oy + Math.sin(a) * d * 0.72, 9, Math.min(1, e * 6) * Math.min(1, (1 - e) * 5));
          }
          c += sootDot(0, oy, 15) + [[9, -11], [-12, 5], [6, 13]].map(([x, y]) => vdot(x * 1.6, oy + y * 1.6, 8, 1)).join('');
          c += text(-150, -112, 'すいじょうき', { size: 30, w: 900, fill: CT.vapor, anchor: 'start' }) + text(58, 46, 'こまかい つぶ', { size: 28, w: 900, fill: CT.soot, anchor: 'start' }) + `<line x1="16" y1="${oy + 14}" x2="52" y2="34" stroke="${CT.soot}" stroke-width="3" stroke-linecap="round"/>`;
        } else if (i === 1) {
          const wob = 1 + Math.sin(t * 3) * 0.03;
          c += g(waterDrop(0, 0, 76) + sootDot(0, 4, 10), { y: oy, s: wob * Math.max(back(prog(t, s0 + 0.2, 0.5)), 0.001) });
        } else {
          const f = prog(t, s0 + 0.5, 0.6);
          c += g(waterDrop(0, 0, 76, 1 - f) + sootDot(0, 4, 10, 1 - f), { y: oy });
          c += hexIce(0, oy, 82 * lerp(0.9, 1, eo(f)), { o: f, rot: 0 });
          [[-120, -40, 0], [124, -66, 1.3], [112, 34, 2.6], [-108, 38, 3.9]].forEach(([x, y, ph]) => { c += spark(x, oy + y, 22, f * Math.pow(Math.max(0, Math.sin(t * 3 + ph)), 4)); });
        }
        c += ctext(0, 112, caps[i], { size: fit(caps[i], 460, 40, 900), w: 900, fill: i === 2 ? CT.ice : C.ink });
        b += g(c, { x: CX[i], y: CY + (1 - eo(k)) * 30, o: k });
      });
      [1, 2].forEach(i => { const o = prog(t, c2 + 0.2, 0.4) * (1 - prog(t, st[i] - 0.1, 0.3)); if (o > 0) b += g(`<rect x="-260" y="-158" width="520" height="316" rx="28" fill="#fff" fill-opacity="0.28" stroke="#fff" stroke-width="5" stroke-dasharray="18 14"/><circle cx="-208" cy="-106" r="30" fill="#fff" opacity="0.8"/>` + text(-208, -103, String(i + 1), { size: 40, w: 900, fill: CT.ice }), { x: CX[i], y: CY, o }); });
      b += g(arrow2(610, CY, 690, CY, C.ink, 12), { o: prog(t, st[1] - 0.1, 0.3) }) + g(arrow2(1230, CY, 1310, CY, C.ink, 12), { o: prog(t, st[2] - 0.1, 0.3) });
      // こうして くもの せんが できる
      b += tag(420, EY - 8, 420, 172, 'くもの せん ＝ ひこうきぐも', prog(t, c4 + 0.4, 0.3), { col: CT.ice, size: 44 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. さむい ひの しろい いきと おなじ なかま
const bareTree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#8a6f57" stroke-linecap="round"><path d="M 0 0 V -150" stroke-width="18"/><path d="M 0 -90 L -50 -150 M 0 -110 L 46 -170 M 0 -140 L -24 -200 M 0 -150 L 22 -214 M -50 -150 L -76 -166 M 46 -170 L 74 -176" stroke-width="9"/></g>`;
SCENES.push({
  id: 'breath',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<linearGradient id="skb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fa5e0"/><stop offset="1" stop-color="#e6f1f9"/></linearGradient><rect width="1920" height="1080" fill="url(#skb)"/>` + topBadge();
    out += `<path d="M 0 800 Q 500 750 1000 800 T 1920 780 L 1920 1080 L 0 1080 Z" fill="${CT.snow}"/>` + bareTree(150, 806, 1.1);
    out += pop(badge('さむい ひ', { fill: CT.cold, size: 44 }), t, 0.4, 250, 190);
    // そらの ひこうきぐも
    const ps = 0.4, px = 1300 + t * 9, PY = 214, ey = PY + ENG[1] * ps;
    out += trail(-40, px + ENG[0] * ps - 6, ey, 14) + g(jet(ps), { x: px, y: PY });
    // おとうとの しろい いき
    const BX = 400, BY = 846, bs = 0.6, mx = BX + 22, my = BY - 240 * bs;
    out += breathPuffs(mx, my, t, { o: prog(t, c0 + 0.5, 0.5), len: 330, dir: -6 });
    out += kidShow('B', t, BX, BY, { s: bs, start: 0.2, n: 0, mouth: 'o', bubble: false });
    // 吹き出しは 頭の ま上（いきや「おなじ なかま」に かぶらない ように）。しっぽは 頭の てっぺんへ
    out += talkBubble('B', 470, 470, BX + 10, BY - (KID_HEAD.B[0] + 14) * bs, 46);
    // おなじ なかま
    const sk = prog(t, cueF(0, 0.55), 0.4);
    out += g(arrow2(1150, 392, 1150, ey + 26, C.accent, 11) + arrow2(1010, 480, 830, 600, C.accent, 11), { o: sk });
    out += pop(badge('おなじ なかま', { fill: C.accent, size: 54, pad: 44 }), t, cueF(0, 0.55), 1150, 438);
    // あたたかくて しめった いき ＋ つめたい くうき → しろい くも
    const fk = prog(t, c1 + 0.2, 0.5);
    if (fk > 0) {
      let c = card(900, 236);
      c += lab(0, -56, 'あたたかくて しめった いき', prog(t, c1 + 0.3, 0.3), { col: CT.hot, size: 38, fill: CT.hotSoft });
      const k2 = prog(t, cueF(1, 0.45), 0.3), k3 = prog(t, cueF(1, 0.72), 0.3);
      c += g(text(-398, 50, '＋', { size: 50, w: 900, anchor: 'start' }), { o: k2 }) + lab(-178, 50, 'つめたい くうき', k2, { col: CT.cold, size: 38, fill: CT.coldSoft });
      c += g(arrow2(28, 50, 108, 50, C.ink, 10), { o: k3 }) + lab(268, 50, 'しろい くも', k3, { col: C.ink, size: 40 });
      out += g(c, { x: 1390, y: 690, o: fk, s: lerp(0.96, 1, eo(fk)) });
    }
    return out;
  },
});

// 7・8. すぐ きえる ひ と、ながく のこる ひ（2つの そらの まど。おなじ ひこうきが おなじように とぶ）
const PAN = { w: 860, h: 360, y: 302, xL: 490, xR: 1430 };
const VAN_D = () => (window.TL && TL.scenes.find(s => s.id === 'vanish') || { dur: 23.5 }).dur;
const HUM = Array.from({ length: 46 }, (_, i) => [(rnd(i, 31) - 0.5) * 840, (rnd(i, 32) - 0.5) * 300 - 20, rnd(i, 33)]);
// T: vanish の はじめからの 秒（stay は つづき）。head1/head2: みだし、why: したの ことば、hum: しめりけの てん、grow: よこに ひろがる 0〜1
function dayPanels(t, T, { head1 = 1, head2 = 1, why = 0, hum = 0, grow = 0, dimL = 0, dimR = 0 } = {}) {
  const X = -520 + 38 * T, ps = 0.3, yP = -56, ex = X + ENG[0] * ps - 5, ey = yP + ENG[1] * ps;
  // かわいた ひ
  let L = '';
  for (let i = 0; i < 4; i++) { const [x, y] = HUM[i]; L += vdot(x + Math.sin(t * 0.6 + i) * 10, y + 30, 7, 0.45 * hum); }
  L += trailFade(ex, 230, ey, 10) + g(jet(ps), { x: X, y: yP });
  // しめった ひ
  let R = '';
  HUM.forEach(([x, y, k], i) => { R += vdot(x + Math.sin(t * 0.5 + i) * 12, y + 30 + Math.cos(t * 0.4 + i * 1.7) * 8, 7, (0.3 + 0.3 * k) * hum); });
  if (grow > 0.02) R += fluffTrail(-470, Math.min(ex - 20, 470), ey, 8 + grow * 30, { seed: 7 });
  else R += trail(-470, ex, ey, 10);
  R += g(jet(ps), { x: X, y: yP });
  let out = skyPanel('pnl', PAN.xL, PAN.y, PAN.w, PAN.h, L) + skyPanel('pnr', PAN.xR, PAN.y, PAN.w, PAN.h, R);
  out += head1 > 0 ? g(badge('すぐ きえる ひ', { fill: C.ochre, size: 42 }), { x: PAN.xL - 250, y: PAN.y - 128, s: Math.max(back(head1), 0.001) }) : '';
  out += head2 > 0 ? g(badge('ながく のこる ひ', { fill: CT.cold, size: 42 }), { x: PAN.xR - 228, y: PAN.y - 128, s: Math.max(back(head2), 0.001) }) : '';
  out += lab(PAN.xL, PAN.y + 126, 'そらの うえが かわいて いる', why, { col: C.ochre, size: 38 });
  out += lab(PAN.xR, PAN.y + 126, 'そらの うえが しめって いる', why, { col: CT.cold, size: 38, fill: CT.coldSoft });
  if (dimL > 0) out += `<rect x="${PAN.xL - PAN.w / 2 - 8}" y="${PAN.y - PAN.h / 2 - 8}" width="${PAN.w + 16}" height="${PAN.h + 16}" rx="30" fill="${C.paper}" opacity="${0.5 * dimL}"/>`;
  if (dimR > 0) out += `<rect x="${PAN.xR - PAN.w / 2 - 8}" y="${PAN.y - PAN.h / 2 - 8}" width="${PAN.w + 16}" height="${PAN.h + 16}" rx="30" fill="${C.paper}" opacity="${0.5 * dimR}"/>`;
  return out;
}
// かわいた ひの むしめがね：こおりが すいじょうきに もどって きえる
function dryLens(t, x, y, r) {
  let inner = '';
  const PTS = [[-0.42, -0.36], [0.38, -0.3], [0.02, 0.1], [-0.4, 0.44], [0.44, 0.42]];
  PTS.forEach(([ux, uy], i) => {
    const p = ((t * 0.26 + i / 5) % 1), cx = ux * r, cy = uy * r, hr = 34 * (1 - eo(p));
    for (let j = 0; j < 6; j++) { const a = j * 1.05 + i, d = 20 + p * 60; inner += vdot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 8, Math.min(1, p * 4) * (1 - p)); }
    inner += hexIce(cx, cy, hr, { rot: i, o: Math.min(1, p * 10) });
  });
  return lensView('lnd', x, y, r, inner);
}
// しめった ひの むしめがね：まわりの すいじょうきを もらって おおきく なる
function wetLens(t, x, y, r) {
  let inner = '';
  for (let i = 0; i < 16; i++) inner += vdot((rnd(i, 51) - 0.5) * r * 1.9 + Math.sin(t * 0.7 + i) * 8, (rnd(i, 52) - 0.5) * r * 1.9, 5, 0.45);
  for (let i = 0; i < 5; i++) {
    const p = ((t * 0.22 + i / 5) % 1), cx = (rnd(i, 43) - 0.5) * r * 1.4, cy = (rnd(i, 44) - 0.5) * r * 1.2, hr = lerp(13, 34, eo(p)), o = Math.min(1, p * 8) * Math.min(1, (1 - p) * 6);
    for (let j = 0; j < 6; j++) { const a = j * 1.05 + i, e = ((p * 3 + j / 6) % 1), d = lerp(74, hr, e); inner += vdot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 6, o * Math.min(1, e * 5) * (1 - e * 0.6)); }
    inner += hexIce(cx, cy, hr, { rot: i * 0.4, o });
  }
  return lensView('lnw', x, y, r, inner);
}
SCENES.push({
  id: 'vanish',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const why = prog(t, cueF(2, 0.5), 0.3);
    out += dayPanels(t, t, { head1: prog(t, cueF(0, 0.42), 0.4), head2: prog(t, cueF(0, 0.7), 0.4), why, hum: why, dimR: prog(t, c3 + 0.2, 0.4) });
    out += kidShow('S', t, 1010, 842, { s: 0.36, start: 0.3, n: 0 });
    // どうして ちがうの？ → ひこうきの せいでは なく、そらの うえの しめりけ
    out += g(ctext(0, 0, 'どうして ちがうの？', { size: 64, w: 900, fill: C.ink }) + g(bigQ(120), { x: -400, y: -6 }), { x: 520, y: 690, o: win(t, cueF(0, 0.8), c2 + 0.2, 0.3) });
    const w1 = win(t, c2 + 0.3, c3 + 0.1, 0.3), w2 = win(t, cueF(2, 0.45), c3 + 0.1, 0.3);
    out += g(card(640, 210) + g(jet(0.3), { x: -200, y: -34 }) + g(batsu(34), { x: -200, y: -30 }) + text(-100, -34, 'ひこうきの', { size: 44, w: 900, anchor: 'start' }) + text(-100, 30, 'せいでは ない', { size: 44, w: 900, anchor: 'start', fill: C.redUi }), { x: 420, y: 690 + (1 - eo(w1)) * 20, o: w1 });
    out += g(card(640, 210) + dropIcon(-236, 0, 1.0) + dropIcon(-180, -14, 1.4) + dropIcon(-122, 4, 1.0) + g(okIcon(), { x: -180, y: 58 }) + text(-70, -34, 'そらの うえの', { size: 44, w: 900, anchor: 'start' }) + text(-70, 30, 'しめりけ', { size: 50, w: 900, anchor: 'start', fill: CT.cold }), { x: 1520, y: 690 + (1 - eo(w2)) * 20, o: w2 });
    // かわいた ひ：こおりが すいじょうきに もどる
    out += pop(dryLens(t, 0, 0, 114), t, c3 + 0.4, 300, 664);
    out += pop(lab(0, 0, 'すいじょうきに もどる', 1, { col: CT.vapor, size: 40 }), t, cueF(3, 0.5), 690, 636);
    out += pop(badge('すぐ きえる', { fill: C.ochre, size: 50, pad: 40 }), t, cueF(3, 0.8), 690, 742);
    return out;
  },
});
SCENES.push({
  id: 'stay',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const grow = eo(prog(t, c1 - 0.3, Math.max(3, cueE(1) - c1 + 1.5)));
    out += dayPanels(t, VAN_D() + t, { why: 1, hum: 1, grow, dimL: 1 - prog(t, c2 - 0.4, 0.4) });
    out += lab(PAN.xR + 150, PAN.y + 46, 'よこに ひろがる', prog(t, cueF(1, 0.55), 0.3), { col: C.ink, size: 38 });
    // したの だん（てんきの はなしに なったら きえる）
    const low = 1 - prog(t, c2 - 0.5, 0.4);
    if (low > 0) {
      let b = g(dryLens(t, 300, 664, 114) + lab(690, 636, 'すいじょうきに もどる', 1, { col: CT.vapor, size: 40 }) + g(badge('すぐ きえる', { fill: C.ochre, size: 50, pad: 40 }), { x: 690, y: 742 }), { o: 0.32 });
      b += pop(wetLens(t, 0, 0, 114), t, c0 + 0.6, 1150, 664);
      const s1 = 'みずを もらって おおきく なる';
      b += pop(lab(0, 0, s1, 1, { col: CT.cold, size: fit(s1, 500, 40, 900), fill: CT.coldSoft }), t, cueF(0, 0.55), 1590, 636);
      b += pop(badge('なんじかんも のこる', { fill: CT.cold, size: 46, pad: 36 }), t, c1 + 0.4, 1590, 742);
      out += g(b, { o: low });
    }
    // ながく のこるのは、そらの うえが しめって いる しるし
    const wk = prog(t, c2 - 0.2, 0.5);
    if (wk > 0) {
      let c = card(1740, 300);
      const kA = prog(t, c2 + 0.1, 0.4), kB = prog(t, cueF(2, 0.24), 0.4), kC = prog(t, cueF(2, 0.56), 0.4);
      c += g(skyPanel('wp', -610, -72, 330, 124, fluffTrail(-200, 200, 0, 24, { seed: 7 }), { rx: 20 }) + ctext(-610, 32, 'ながく のこる', { size: 40, w: 900 }), { o: kA });
      c += g(arrow2(-420, -60, -340, -60, C.ink, 12), { o: kB });
      c += g(dropIcon(-110, -66, 1.25) + dropIcon(-30, -78, 1.6) + dropIcon(56, -64, 1.2) + ctext(-30, 32, 'そらの うえが しめって いる', { size: 40, w: 900, fill: CT.cold }), { o: kB });
      c += g(arrow2(268, -60, 348, -60, C.ink, 12), { o: kC });
      c += g(sunIcon(470, -70, 30) + arrow2(540, -70, 600, -70, C.muted, 8) + cloud(690, -52, 0.5, '#aab4bd', 1) + ctext(590, 32, 'てんきが かわる ことも', { size: 40, w: 900 }), { o: kC });
      const kD = prog(t, c3 + 0.3, 0.4);
      const s2 = 'でも、あめが ふると きまった わけでは ない';
      c += g(`<line x1="-800" y1="64" x2="800" y2="64" stroke="${C.line}" stroke-width="3"/>` + umbrella(-470, 108, 0.6) + lab(40, 108, s2, 1, { col: C.redUi, size: 38 }), { o: kD, y: (1 - eo(kD)) * 10 });
      out += g(c, { x: 960, y: 684, o: wk, s: lerp(0.96, 1, eo(wk)) });
    }
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['エンジンから すいじょうき', CT.vapor], ['たかい そらで こおる', CT.ice], ['しめった ひは ながく のこる', CT.cold]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'しろい せんが すぐ きえるか、のこるか みる', C.ink, c1],
        [okIcon(), 'のこったら、ゆび 1ぽんと ふとさを くらべる', C.ink, c2],
        [warnIcon(0.5), 'あんぜんな ばしょで とまる。たいようは みない', C.red, c3],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1020, 46, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 330 + i * 130); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const u = ((t - c1) % 9 + 9) % 9 / 9, x = lerp(-380, 420, u), ex = x + ENG[0] * 0.26 - 5, ey = -150 + ENG[1] * 0.26;
        let q = trail(-300, ex, ey, 9) + g(jet(0.26), { x, y: -150 });
        q += `<path d="M -270 150 Q -100 110 60 150 T 270 140 L 270 220 L -270 220 Z" fill="#93cf8c"/>`;
        q += g(person(1.3, { shirt: '#5f9e86', pants: '#35657f' }), { x: -70, y: 170 }) + g(person(1.0, { shirt: '#e0715f', pants: '#35657f' }), { x: 20, y: 172 });
        p += g(skyPanel('lk1', 0, -55, 540, 430, q, { rx: 20 }) + ctext(0, 212, 'すぐ きえる？ のこる？', { size: 38, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const up = eo(prog(t, c2 + 0.5, 0.8));
        let q = trail(-300, 300, -150, 9) + fluffTrail(-300, 300, 10, 46, { seed: 7 });
        // うでを のばして、ゆび 1ぽん（ゆびは ほそい せんより ふとく、ひろがった くもより ほそい）
        // ひとさしゆび：にぎった てのいちばん はしから 1ぽん だけ のびる。となりに まげた ゆびが 3ぼん、まえに おやゆび
        const sk = `fill="${CT.skin}" stroke="${CT.skinLn}" stroke-width="5"`;
        q += `<g transform="translate(-118 ${(1 - up) * 300})"><rect x="-30" y="100" width="156" height="170" rx="38" ${sk}/>` +
          [30, 62, 94].map(x => `<rect x="${x}" y="72" width="30" height="64" rx="15" ${sk}/>`).join('') +
          `<rect x="-23" y="-200" width="46" height="330" rx="23" ${sk}/><rect x="-20" y="104" width="144" height="60" rx="20" fill="${CT.skin}"/>` +
          `<path d="M -13 -184 Q 0 -196 13 -184 L 13 -164 Q 0 -156 -13 -164 Z" fill="#fbe9dc" stroke="${CT.skinLn}" stroke-width="3"/>` +
          `<path d="M 28 128 L 28 150 M 60 128 L 60 150 M 92 128 L 92 150" stroke="${CT.skinLn}" stroke-width="4" stroke-linecap="round"/>` +
          `<rect x="-14" y="150" width="122" height="42" rx="21" ${sk} transform="rotate(-8 40 170)"/></g>`;
        q += lab(128, -150 + 52, 'ゆびより ほそい', prog(t, c2 + 1.4, 0.3), { col: C.ink, size: 28 }) + lab(128, 10 + 96, 'ゆびより ふとい', prog(t, c2 + 2.4, 0.3), { col: C.ink, size: 28 });
        p += g(skyPanel('lk2', 0, -55, 540, 430, q, { rx: 20 }) + ctext(0, 212, 'ゆび 1ぽんと くらべる', { size: 38, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = prog(t, c3 - 0.1, 0.3);
      if (p3 > 0) {
        let q = `<path d="M -270 120 Q -100 90 60 124 T 270 112 L 270 220 L -270 220 Z" fill="#93cf8c"/>`;
        q += trail(-300, -40, -100, 9) + g(jet(0.22), { x: 20, y: -112 });
        q += sunIcon(170, -160, 40);
        const xk = cueF(3, 0.6);
        q += g(batsu(46), { x: 170, y: -160, o: prog(t, xk, 0.25), s: lerp(1.5, 1, eo(prog(t, xk, 0.3))) });
        q += g(person(1.5, { shirt: '#5f9e86', pants: '#35657f' }), { x: -130, y: 150 });
        q += `<g transform="translate(-130 176)"><ellipse rx="70" ry="14" fill="none" stroke="${C.accent}" stroke-width="6" stroke-dasharray="12 10"/></g>`;
        p += g(skyPanel('lk3', 0, -75, 540, 390, q, { rx: 20 }) + ctext(0, 168, 'たちどまって みる', { size: 40, w: 900, fill: C.accent }) + ctext(0, 228, 'たいようは みない', { size: 42, w: 900, fill: C.red }), { o: p3 });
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
    const pg = 'くわしくは サイトの「ひこうきが とんだ あと、どうして そらに しろい せんが のこるの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 30), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
