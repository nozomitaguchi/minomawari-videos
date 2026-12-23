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
const TOPIC = 'ブランコ';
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
// ブランコは、こぐとどうして高くなるの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const SW = { chain: '#8b9199', seat: '#9a6a3a', frame: '#6f7f8c', skin: '#f6d6bd', hair: '#3a2a22', shirt: '#e0715f', shirt2: '#5f9e86', pants: '#35657f', shoe: '#6b4a3a',
  add: '#e8762c', mul: '#2f7de1', sky: '#e3f3fb', grass: '#a9d48f', grassDk: '#93c478', mark: '#f6b500' };
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${F1(len)} 0 M ${F1(len - w * 1.8)} ${-w * 1.6} L ${F1(len + 2)} 0 L ${F1(len - w * 1.8)} ${w * 1.6}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${F1(tx)}" y2="${F1(ty)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(tx)}" cy="${F1(ty)}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const note = (str, t, start, end, fill, x, y = 105, maxW = 700) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });

// ---------- 公園 ----------
function park(gy, { clouds = true } = {}) {
  return `<rect width="1920" height="1080" fill="${SW.sky}"/>` + (clouds ? cloud(1560, 250, 0.8) + cloud(250, 330, 0.6) : '') +
    `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="${SW.grass}"/><rect x="0" y="${gy}" width="1920" height="14" fill="${SW.grassDk}"/>`;
}
// ブランコの わく（よこから見た形）
const frameG = (cx, top, gy, sp = 250) => `<line x1="${cx}" y1="${top}" x2="${cx - sp}" y2="${gy}" stroke="${SW.frame}" stroke-width="20" stroke-linecap="round"/><line x1="${cx}" y1="${top}" x2="${cx + sp}" y2="${gy}" stroke="${SW.frame}" stroke-width="20" stroke-linecap="round"/><circle cx="${cx}" cy="${top}" r="20" fill="${mix(SW.frame, '#000000', 0.25)}"/>`;
// 顔（右向き）
const headR = (col = SW.hair) => `<circle r="32" fill="${SW.skin}"/><path d="M -33 4 Q -38 -36 0 -34 Q 28 -34 31 -12 Q 6 -20 -16 -8 Q -22 6 -33 4 Z" fill="${col}"/><circle cx="15" cy="2" r="4.5" fill="${SW.hair}"/><path d="M 12 16 q 8 5 14 -2" fill="none" stroke="${SW.hair}" stroke-width="3.5" stroke-linecap="round"/>`;
// すわっている子（座面のまん中が 0,0。右が前）。lean：うしろへ たおす角度、leg：足ののび 0〜1
function sitRider(lean, leg, col = SW.shirt) {
  const tr = -lean * RAD, s = Math.sin(tr), c = Math.cos(tr), P = d => [F1(s * d), F1(-8 - c * d)];
  const lr = lerp(100, 12, leg) * RAD, kx = 62, ky = -10, fx = F1(kx + Math.cos(lr) * 64), fy = F1(ky + Math.sin(lr) * 64);
  const [nx, ny] = P(104), [hx, hy] = P(150), [ax, ay] = P(86);
  return `<path d="M 0 -10 L ${kx} ${ky} L ${fx} ${fy}" fill="none" stroke="${SW.pants}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<ellipse cx="${F1(fx + Math.cos(lr - 1.3) * 14)}" cy="${F1(fy + Math.sin(lr - 1.3) * 14)}" rx="20" ry="12" fill="${SW.shoe}" transform="rotate(${F1(lr / RAD - 90)} ${fx} ${fy})"/>` +
    `<line x1="0" y1="-12" x2="${nx}" y2="${ny}" stroke="${col}" stroke-width="46" stroke-linecap="round"/>` +
    `<line x1="${ax}" y1="${ay}" x2="4" y2="-112" stroke="${SW.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="4" cy="-112" r="11" fill="${SW.skin}"/>` +
    `<g transform="translate(${hx} ${hy}) rotate(${F1(-lean * 0.8)})">${headR()}</g>`;
}
// 立っている子（st：1 まっすぐ立つ 〜 0 しゃがむ）
function standRider(st, col = SW.shirt2) {
  const hip = [-30 * (1 - st), -(54 + 62 * st)], knee = [36 * (1 - st), -(36 + 22 * st)], tr = 30 * (1 - st) * RAD, s = Math.sin(tr), c = Math.cos(tr);
  const sh = [hip[0] + s * 86, hip[1] - c * 86], hd = [hip[0] + s * 136, hip[1] - c * 136];
  return `<path d="M 2 -12 L ${F1(knee[0])} ${F1(knee[1])} L ${F1(hip[0])} ${F1(hip[1])}" fill="none" stroke="${SW.pants}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="10" cy="-14" rx="22" ry="11" fill="${SW.shoe}"/>` +
    `<line x1="${F1(hip[0])}" y1="${F1(hip[1])}" x2="${F1(sh[0])}" y2="${F1(sh[1])}" stroke="${col}" stroke-width="46" stroke-linecap="round"/>` +
    `<line x1="${F1(sh[0])}" y1="${F1(sh[1] + 10)}" x2="2" y2="${F1(sh[1] - 16)}" stroke="${SW.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="2" cy="${F1(sh[1] - 16)}" r="11" fill="${SW.skin}"/>` +
    `<g transform="translate(${F1(hd[0])} ${F1(hd[1])}) rotate(${F1(tr / RAD * 0.6)})">${headR('#5a4136')}</g>`;
}
// ブランコ（a：くさりの角度。プラスが前＝右）
function swingG(cx, top, len, a, rider = '', { seatOnly = false } = {}) {
  const sx = F1(cx + Math.sin(a * RAD) * len), sy = F1(top + Math.cos(a * RAD) * len);
  return `<line x1="${cx}" y1="${top}" x2="${sx}" y2="${sy}" stroke="${SW.chain}" stroke-width="8" stroke-linecap="round"/>` +
    g(`<rect x="-40" y="-8" width="80" height="16" rx="6" fill="${SW.seat}"/>` + rider, { x: sx, y: sy, r: -a, s: RS });
}
const swPt = (cx, top, len, a, up = 0, fw = 0) => { const r = a * RAD; return [cx + Math.sin(r) * (len - up) + Math.cos(r) * fw, top + Math.cos(r) * (len - up) - Math.sin(r) * fw]; };
// ゆれの道すじ（点線）
function arcPath(cx, top, len, a1, a2, col = C.muted, w = 6, dash = '4 18') {
  if (col === '#fff') col = '#8fb9d6';
  const [x1, y1] = swPt(cx, top, len, a1), [x2, y2] = swPt(cx, top, len, a2);
  return `<path d="M ${F1(x1)} ${F1(y1)} A ${len} ${len} 0 0 ${a1 < a2 ? 0 : 1} ${F1(x2)} ${F1(y2)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
}
// こぐ動き：ph からくさりの向き（-1〜1）・体のたおれ・足ののび。後ろのはしで たおし、前のはしで 起こす
function pump(ph, k = 1) { const s = Math.tanh(3 * Math.cos(ph)); return { u: Math.sin(ph), lean: (10 + 26 * s) * k, leg: 0.5 + 0.5 * s * k }; }
// 立っている子（横向き。足もとが 0,0。右向き）。arm：うでを前へ 0〜1
function sideKid(arm = 0, col = SW.shirt2, hair = '#5a4136') {
  return `<line x1="-10" y1="-6" x2="-8" y2="-86" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/><line x1="12" y1="-6" x2="6" y2="-86" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/>` +
    `<ellipse cx="-2" cy="-6" rx="22" ry="10" fill="${SW.shoe}"/><ellipse cx="20" cy="-6" rx="22" ry="10" fill="${SW.shoe}"/>` +
    `<line x1="0" y1="-96" x2="0" y2="-176" stroke="${col}" stroke-width="46" stroke-linecap="round"/>` +
    `<line x1="2" y1="-168" x2="${F1(lerp(8, 70, arm))}" y2="${F1(lerp(-100, -160, arm))}" stroke="${SW.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="${F1(lerp(8, 70, arm))}" cy="${F1(lerp(-100, -160, arm))}" r="11" fill="${SW.skin}"/>` +
    `<g transform="translate(2 -228)">${headR(hair)}</g>`;
}
// ぼうグラフ（下のまん中が 0,0）。hs：高さ、adds：色を変える上の部分
function bars(hs, t, start, step, { adds = null, col = SW.mul, w = 70, gap = 34 } = {}) {
  let o = `<line x1="${-(hs.length * (w + gap)) / 2 - 10}" y1="0" x2="${(hs.length * (w + gap)) / 2 + 10}" y2="0" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
  hs.forEach((h, i) => {
    const k = eo(prog(t, start + i * step, 0.5)), x = (i - (hs.length - 1) / 2) * (w + gap), hh = h * k;
    if (k <= 0) return;
    o += `<rect x="${x - w / 2}" y="${F1(-hh)}" width="${w}" height="${F1(hh)}" rx="8" fill="${col}"/>`;
    if (adds && adds[i] > 0) o += `<rect x="${x - w / 2}" y="${F1(-hh)}" width="${w}" height="${F1(Math.min(hh, adds[i]))}" rx="8" fill="${SW.add}"/>`;
  });
  return o;
}
const RS = 1.3;
const CX = 760, TOP = 150, LEN = 500, GY = 770, WS = 2.4;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const cx = 640, A = lerp(7, 36, eio(clamp((t - cue(0)) / (cueE(3) + 1.5 - cue(0))))), p = pump(WS * t, clamp(A / 22, 0.35, 1));
    let out = park(GY) + tree(1820, GY + 10, 1.4) + frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 60, -A, A, '#fff', 8);
    out += swingG(cx, TOP, LEN, A * p.u, sitRider(p.lean, p.leg)) + topBadge();
    out += note('だれも おして いない', t, cue(1) + 0.3, cue(2) - 0.2, C.blueUi, 1380, 190, 760);
    out += note('じめんも けって いない', t, cue(3) + 0.3, cueE(3) + 0.4, C.blueUi, 1380, 190, 760);
    out += g(text(0, 0, '？', { size: 220, w: 900, fill: C.ochre, extra: 'stroke="#fffaf0" stroke-width="18" paint-order="stroke" stroke-linejoin="round"' }), { x: 1250, y: 420 + Math.sin(t * 3) * 8, o: prog(t, cue(3) + 0.45 * (cueE(3) - cue(3)), 0.3) });
    out += kidShow('S', t, 1560, 845, { s: 0.55, start: cue(2) - 1.2, n: 0 });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${SW.add}">ブランコ</tspan>は こぐと</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして たかく なるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const p2 = pump(WS * t);
      out += g(frameG(0, 0, 250, 110) + swingG(0, 0, 200, 30 * p2.u, g(sitRider(p2.lean, p2.leg), { s: 0.5 })), { x: 960, y: 650, o: prog(t, t0 + 1.6, 0.4), s: 0.95 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'すわって こぐとき、だいじなのは？', { size: 64, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'うえの からだ'], ['②', 'あし'], ['③', 'くさりを ひっぱる うで']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += kidShow('B', t, 1700, 850, { s: 0.66, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 300, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ブランコは ふりこ
SCENES.push({
  id: 'pendulum',
  draw(t) {
    let out = park(GY, { clouds: false }) + topBadge();
    const o1 = 1 - prog(t, cue(1) - 0.5, 0.4), o2 = win(t, cue(1) - 0.15, cue(3) - 0.2, 0.35), o3 = prog(t, cue(3) - 0.15, 0.4);
    if (o1 > 0) {
      const cx = 960, a = 24 * Math.sin(WS * t), d0 = cueE(0) - cue(0);
      let s = frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 50, -24, 24, '#fff', 8) + swingG(cx, TOP, LEN, a);
      const [mx, my] = swPt(cx, TOP, LEN, a, 250);
      s += tag(cx + 330, TOP + 10, 'うえの ぼう', cx + 22, TOP, win(t, cue(0) + 0.2 * d0, cue(1) - 0.6, 0.3), { col: SW.frame });
      s += tag(cx - 400, 420, 'くさり', mx, my, win(t, cue(0) + 0.4 * d0, cue(1) - 0.6, 0.3), { col: C.muted });
      out += g(s, { o: o1 }) + note('ブランコは、1つの「ふりこ」', t, cue(0) + 0.65 * d0, cue(1) - 0.5, C.accent, 1300, 110, 760);
    }
    if (o2 > 0) {
      const L1 = 270, L2 = 520, w2 = 2.3, w1 = w2 * Math.sqrt(L2 / L1), lo = prog(t, cue(2) + 0.2, 0.4);
      let s = frameG(620, TOP, GY, 200) + swingG(620, TOP, L1, 24 * Math.sin(w1 * t)) + frameG(1300, TOP, GY, 250) + swingG(1300, TOP, L2, 24 * Math.sin(w2 * t));
      const lb = (x, a1, a2, col) => `<rect x="${x - 135}" y="400" width="270" height="160" rx="20" fill="#fff" opacity="0.94"/>` + ctext(x, 444, a1, { size: 52, w: 900, fill: C.ink }) + ctext(x, 516, a2, { size: 52, w: 900, fill: col });
      s += g(lb(250, 'みじかい', 'はやい', SW.add) + lb(1730, 'ながい', 'ゆっくり', SW.mul), { o: lo });
      out += g(s, { o: o2 }) + note('いって かえる リズムは きまって いる', t, cue(1) + 0.3, cue(2) - 0.2, C.accent, 1250, 110, 900) + note('くさりが ながいほど、ゆっくり', t, cue(2), cue(3) - 0.2, C.accent, 1250, 110, 900);
    }
    if (o3 > 0) {
      const cx = 1060, d2 = cueE(3) - cue(3), A = lerp(9, 34, eio(clamp((t - cue(3)) / (d2 + 1)))), ph = WS * (t - cue(3)), a = A * Math.sin(ph);
      const near = clamp((-Math.sin(ph) - 0.72) / 0.28), [bx, by] = swPt(cx, TOP, LEN, -A);
      let s = frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 50, -A, A, '#fff', 8) + swingG(cx, TOP, LEN, a);
      s += g(sideKid(near), { x: bx - 112, y: GY + 4, s: 1.25 });
      if (near > 0.3) s += g(text(0, 0, 'ポン', { size: 60, w: 900, fill: SW.add, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x: bx + 60, y: by - 250, o: near, r: -8 });
      out += g(s, { o: o3 }) + note('リズムに ぴったり あわせて おす', t, cue(3) + 0.3, cue(3) + 0.55 * d2, C.accent, 1250, 110, 900) + note('ちいさな ちからでも、おおきく ゆれる', t, cue(3) + 0.57 * d2, 1e9, SW.add, 1250, 110, 900);
    }
    return out;
  },
});

// 4. すわりこぎ
SCENES.push({
  id: 'seated',
  draw(t) {
    let out = park(GY) + frameG(CX, TOP, GY) + topBadge();
    const d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), ts = cue(3) - 0.2, AE = 28;
    let a, lean, leg, A = 22;
    const p0 = pump(WS * t);
    if (t < cue(1) - 0.4) { a = A * p0.u; lean = p0.lean; leg = p0.leg; }
    else if (t < ts) {
      const k1 = eio(prog(t, cue(1) - 0.4, 0.8)), kb = eio(prog(t, cue(1) + 0.3 * d1, 0.7)), kl = eio(prog(t, cue(1) + 0.62 * d1, 0.6));
      const mv = eio(prog(t, cue(2) - 0.3, 1.1)), kf = eio(prog(t, cue(2) + 0.3 * d2, 0.7)), kg = eio(prog(t, cue(2) + 0.65 * d2, 0.6));
      a = lerp(lerp(A * p0.u, -AE, k1), AE, mv);
      lean = lerp(lerp(lerp(p0.lean, 0, k1), 36, kb), -16, kf); leg = lerp(lerp(lerp(p0.leg, 0.4, k1), 1, kl), 0, kg);
    } else {
      const tau = t - ts, n = tau * WS / (2 * Math.PI), p = pump(Math.PI / 2 + WS * tau), kk = prog(t, ts, 0.5);
      A = AE + 2.6 * Math.min(4.2, n); a = A * p.u; lean = lerp(-16, p.lean, kk); leg = lerp(0, p.leg, kk);
    }
    out += arcPath(CX, TOP, LEN + 60, -Math.max(A, AE), Math.max(A, AE), '#fff', 8) + swingG(CX, TOP, LEN, a, sitRider(lean, leg));
    // 上の体の印
    const [ux, uy] = swPt(CX, TOP, LEN, a, 120, -Math.sin(lean * RAD) * 80), rO = win(t, cue(0) + 0.45 * (cueE(0) - cue(0)), cue(1) - 0.3, 0.3);
    if (rO > 0) out += g(`<circle cx="${F1(ux)}" cy="${F1(uy)}" r="135" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="20 14"/>`, { o: rO });
    out += note('あしよりも、うえの からだ', t, cue(0) + 0.45 * (cueE(0) - cue(0)), cue(1) - 0.3, C.red, 1380, 190, 760);
    // はしでの うごき
    const lab = (str, col, x, y, o) => g(`<rect x="${-tw(str, 48, 900) / 2 - 22}" y="-40" width="${tw(str, 48, 900) + 44}" height="80" rx="18" fill="#fff" opacity="0.94"/>` + ctext(0, 2, str, { size: 48, w: 900, fill: col }), { x, y, o });
    out += lab('うしろへ たおす', SW.add, 250, 250, win(t, cue(1) + 0.3 * d1, cue(2) - 0.3, 0.3)) + lab('あしを のばす', SW.mul, 250, 350, win(t, cue(1) + 0.62 * d1, cue(2) - 0.3, 0.3));
    out += lab('まえへ おこす', SW.add, 1380, 250, win(t, cue(2) + 0.3 * d2, ts, 0.3)) + lab('あしを まげる', SW.mul, 1380, 350, win(t, cue(2) + 0.65 * d2, ts, 0.3));
    if (t > cue(1) + 0.3 * d1 && t < cue(2) - 0.3) { const [hx, hy] = swPt(CX, TOP, LEN, -AE, 250); out += g(`<g transform="translate(${F1(hx - 60)} ${F1(hy - 70)}) rotate(205)">${arrowR(90, SW.add, 14)}</g>`, { o: win(t, cue(1) + 0.3 * d1, cue(1) + 0.3 * d1 + 1.6, 0.25) }); }
    if (t > cue(2) + 0.3 * d2 && t < ts) { const [hx, hy] = swPt(CX, TOP, LEN, AE, 250); out += g(`<g transform="translate(${F1(hx - 10)} ${F1(hy - 90)}) rotate(-20)">${arrowR(90, SW.add, 14)}</g>`, { o: win(t, cue(2) + 0.3 * d2, cue(2) + 0.3 * d2 + 1.6, 0.25) }); }
    // たされる ぶん
    const bO = prog(t, cue(4) + 0.2, 0.4);
    if (bO > 0) {
      const d4 = cueE(4) - cue(4), st = cue(4) + 0.35 * d4;
      out += g(card(560, 520) + ctext(0, -205, 'ゆれの おおきさ', { size: 40, w: 900, fill: C.muted }) + g(bars([80, 150, 220, 290], t, st, 0.75, { adds: [0, 70, 70, 70] }), { y: 150 }) +
        g(ctext(0, 208, 'まいかい おなじ ぶん たす', { size: 38, w: 900, fill: SW.add }), { o: prog(t, st + 1.2, 0.4) }), { x: 1540, y: 440, o: bO });
    }
    out += kidShow('B', t, 1560, 845, { s: 0.6, start: cue(3) - 1.0, n: 0, end: cue(4) + 0.1 });
    return out;
  },
});

// 5. 立ちこぎ
function skater(arm, sq) {
  const ax = lerp(26, 120, arm), ay = lerp(-150, -190, arm);
  return `<ellipse cx="0" cy="6" rx="${F1(lerp(60, 130, arm))}" ry="14" fill="none" stroke="${C.muted}" stroke-width="5" stroke-dasharray="14 12"/>` +
    g(`<line x1="-12" y1="-4" x2="-10" y2="-100" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/><line x1="12" y1="-4" x2="10" y2="-100" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/><rect x="-30" y="-6" width="60" height="10" rx="4" fill="${SW.chain}"/>` +
      `<line x1="-20" y1="-190" x2="${F1(-ax)}" y2="${F1(ay)}" stroke="${SW.skin}" stroke-width="15" stroke-linecap="round"/><line x1="20" y1="-190" x2="${F1(ax)}" y2="${F1(ay)}" stroke="${SW.skin}" stroke-width="15" stroke-linecap="round"/>` +
      `<path d="M -30 -200 L 30 -200 L 46 -92 L -46 -92 Z" fill="#c96a9a" stroke="#c96a9a" stroke-width="14" stroke-linejoin="round"/>`, { s: 1 }).replace('scale(1)', `scale(${F1(sq * 100) / 100} 1)`) +
    `<circle cx="0" cy="-244" r="32" fill="${SW.skin}"/><path d="M -33 -240 Q -36 -280 0 -278 Q 36 -280 33 -240 Q 20 -262 0 -262 Q -20 -262 -33 -240 Z" fill="${SW.hair}"/>`;
}
SCENES.push({
  id: 'standing',
  draw(t) {
    let out = park(GY) + frameG(CX, TOP, GY) + topBadge();
    const A = 27, ph = WS * t, a = A * Math.sin(ph), st = Math.pow(Math.cos(ph), 2), d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    out += arcPath(CX, TOP, LEN + 60, -A, A, '#fff', 8) + swingG(CX, TOP, LEN, a, standRider(st));
    const lO = win(t, cue(0) + 0.45 * d0, cue(1) - 0.3, 0.3);
    out += g(`<rect x="-150" y="-40" width="300" height="80" rx="18" fill="#fff" opacity="${F1(0.5 + 0.44 * st)}"/>` + ctext(0, 2, 'したで たつ', { size: 48, w: 900, fill: mix('#8a877d', SW.add, clamp(st * 1.4)) }), { x: CX, y: 722, o: lO });
    const eo2 = clamp((1 - st) * 1.4), lb = (x, o) => g(`<rect x="-175" y="-40" width="350" height="80" rx="18" fill="#fff" opacity="${F1(0.5 + 0.44 * eo2)}"/>` + ctext(0, 2, 'はしで しゃがむ', { size: 46, w: 900, fill: mix('#8a877d', SW.mul, eo2) }), { x, y: 330, o });
    out += lb(CX - 440, prog(t, cue(0) + 0.7 * d0, 0.3) * (1 - prog(t, cue(1) - 0.6, 0.3))) + lb(CX + 440, prog(t, cue(0) + 0.7 * d0, 0.3) * (1 - prog(t, cue(1) - 0.6, 0.3)));
    // ふりこの長さ
    const pO = win(t, cue(1) + 0.2, cue(2) - 0.3, 0.3);
    if (pO > 0) {
      const [gx, gy] = swPt(CX, TOP, LEN, a, (70 + 62 * st) * RS, 0);
      out += g(`<line x1="${CX}" y1="${TOP}" x2="${F1(gx)}" y2="${F1(gy)}" stroke="${SW.mark}" stroke-width="14" stroke-linecap="round" opacity="0.9"/><circle cx="${F1(gx)}" cy="${F1(gy)}" r="20" fill="${SW.mark}" stroke="${C.ink}" stroke-width="5"/>`, { o: pO });
      out += g(card(560, 360) + ctext(0, -110, 'ふりこの ながさ', { size: 42, w: 900, fill: C.muted }) +
        `<line x1="-180" y1="-30" x2="${F1(-180 + 360 * (1 - 0.14 * st))}" y2="-30" stroke="${SW.mark}" stroke-width="22" stroke-linecap="round"/><circle cx="${F1(-180 + 360 * (1 - 0.14 * st))}" cy="-30" r="18" fill="${SW.mark}" stroke="${C.ink}" stroke-width="5"/>` +
        ctext(0, 50, st > 0.5 ? 'たつと みじかく なる' : 'しゃがむと ながい', { size: 40, w: 900, fill: st > 0.5 ? SW.add : C.muted }) +
        g(ctext(0, 118, 'みじかく なると、はやく まわる', { size: 34, w: 900, fill: C.ink }), { o: prog(t, cue(1) + 0.5 * d1, 0.4) }), { x: 1540, y: 400, o: pO });
    }
    // スケート
    const sO = win(t, cue(2) + 0.1, cue(3) - 0.2, 0.3);
    if (sO > 0) {
      const tau = (t - cue(2)) % 4, fast = tau >= 2, th = fast ? 2 * Math.PI + 3 * Math.PI * (tau - 2) : Math.PI * tau, arm = fast ? 1 - eo(clamp((tau - 2) / 0.35)) : eo(clamp(tau / 0.35));
      out += g(card(560, 560) + ctext(0, -225, 'スケートの スピン', { size: 42, w: 900, fill: C.muted }) + g(skater(arm, Math.max(0.5, Math.abs(Math.cos(th)))), { y: 150, s: 1.05 }) +
        ctext(0, 232, fast ? 'うでを ちぢめる：はやい' : 'うでを ひろげる：ゆっくり', { size: 38, w: 900, fill: fast ? SW.add : SW.mul }), { x: 1540, y: 440, o: sO });
    }
    // なんばいか
    const bO = prog(t, cue(3) + 0.2, 0.4);
    if (bO > 0) {
      const d3 = cueE(3) - cue(3), s0 = cue(3) + 0.35 * d3;
      out += g(card(560, 520) + ctext(0, -205, 'ゆれの おおきさ', { size: 40, w: 900, fill: C.muted }) + g(bars([36, 68, 130, 250], t, s0, 0.75), { y: 150 }) +
        g(ctext(0, 208, 'まいかい なんばいかに', { size: 38, w: 900, fill: SW.mul }), { o: prog(t, s0 + 1.2, 0.4) }), { x: 1540, y: 440, o: bO });
    }
    out += note('たって こぐ ときは、しくみが ちがう', t, 0.5, cue(1) - 0.3, C.accent, 1380, 110, 800);
    out += g(`<rect x="-330" y="-34" width="660" height="68" rx="34" fill="#fff" stroke="${C.red}" stroke-width="5"/><path d="M -292 -18 L -272 16 L -312 16 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>` + text(-292, 6, '!', { size: 24, w: 900 }) +
      text(-256, 2, 'たちこぎが だめな こうえんも ある', { size: 32, w: 900, fill: C.red, anchor: 'start' }), { x: 1540, y: 800, o: prog(t, cue(1) - 0.2, 0.4) });
    return out;
  },
});

// 6. くらべる
SCENES.push({
  id: 'compare',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const d0 = cueE(0) - cue(0), d2 = cueE(2) - cue(2), cO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (cO > 0) {
      const p = pump(WS * t), ph = WS * t;
      const mk = (ttl, col, sw, hs, adds, sub, st) => pop(card(640, 560) + ctext(0, -225, ttl, { size: 50, w: 900, fill: col }) + g(frameG(0, 0, 250, 110) + sw, { x: -150, y: -150, s: 0.9 }) +
        g(bars(hs, t, st + 0.4, 0.4, { adds, w: 44, gap: 20 }), { x: 150, y: 110 }) + ctext(0, 210, sub, { size: 44, w: 900, fill: col }), t, st, 0, 0);
      out += g(g(mk('すわりこぎ', SW.add, swingG(0, 0, 200, 28 * p.u, g(sitRider(p.lean, p.leg), { s: 0.5 })), [50, 90, 130, 170], [0, 40, 40, 40], 'きまった ぶんを たす', cue(0) + 0.1), { x: 560, y: 480 }) +
        g(mk('たちこぎ', SW.mul, swingG(0, 0, 200, 28 * Math.sin(ph), g(standRider(Math.pow(Math.cos(ph), 2)), { s: 0.5 })), [22, 44, 88, 176], null, 'なんばいかに する', cue(0) + 0.3 * d0), { x: 1360, y: 480 }), { o: cO });
      out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 960, y: 470 + Math.sin(t * 3) * 8, o: win(t, cue(0) + 0.6 * d0, cue(1) - 0.2, 0.3) });
      out += note('どちらが よく きく？', t, cue(0) + 0.6 * d0, cue(1) - 0.2, C.ochre, 1250, 110, 800);
      out += note('1998ねん、アメリカの だいがくで、しきで くらべた', t, cue(1) + 0.3, cue(2) - 0.5, C.accent, 1250, 110, 1100);
    }
    const gO = prog(t, cue(2) - 0.2, 0.5);
    if (gO > 0) {
      const X0 = 620, X1 = 1720, Y0 = 760, Y1 = 250, XM = 1030, k1 = eo(prog(t, cue(2) + 0.2, 0.9)), k2 = eo(prog(t, cue(2) + 0.9, 0.9));
      const ySit = 520, yEnd = 280, xs = X0, ys = 730, yCross = ySit;  // たち：(X0,730) → (X1,yEnd)。すわり：よこ線
      const xm = xs + (X1 - xs) * (ys - yCross) / (ys - yEnd);
      const lO = prog(t, cue(2) + 0.3 * d2, 0.4), rO = prog(t, cue(2) + 0.62 * d2, 0.4);
      let s = `<rect x="${X0}" y="${Y1}" width="${F1(xm - X0)}" height="${Y0 - Y1}" fill="${SW.add}" opacity="${F1(0.13 * lO * 100) / 100}"/><rect x="${F1(xm)}" y="${Y1}" width="${F1(X1 - xm)}" height="${Y0 - Y1}" fill="${SW.mul}" opacity="${F1(0.13 * rO * 100) / 100}"/>`;
      s += `<path d="M ${X0} ${Y1 - 20} L ${X0} ${Y0} L ${X1 + 30} ${Y0}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<line x1="${X0}" y1="${ySit}" x2="${F1(lerp(X0, X1, k1))}" y2="${ySit}" stroke="${SW.add}" stroke-width="14" stroke-linecap="round"/>`;
      s += `<line x1="${xs}" y1="${ys}" x2="${F1(lerp(xs, X1, k2))}" y2="${F1(lerp(ys, yEnd, k2))}" stroke="${SW.mul}" stroke-width="14" stroke-linecap="round"/>`;
      s += ctext((X0 + X1) / 2, Y0 + 50, 'ゆれの おおきさ →', { size: 40, w: 900, fill: C.muted });
      s += `<g transform="translate(${X0 - 60} ${(Y0 + Y1) / 2}) rotate(-90)">${ctext(0, 0, '1かいで ふえる ぶん →', { size: 36, w: 900, fill: C.muted })}</g>`;
      s += g(badge('すわりこぎ', { fill: SW.add, size: 38 }), { x: X1 - 150, y: ySit + 56, o: k1 }) + g(badge('たちこぎ', { fill: SW.mul, size: 38 }), { x: X1 - 330, y: yEnd + 20, o: k2 });
      s += g(`<line x1="${F1(xm)}" y1="${Y1}" x2="${F1(xm)}" y2="${Y0}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12"/><circle cx="${F1(xm)}" cy="${yCross}" r="16" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`, { o: prog(t, cue(2) + 1.6, 0.4) });
      s += g(ctext((X0 + xm) / 2, Y1 + 60, 'ちいさい うちは', { size: 40, w: 900, fill: C.ink }) + ctext((X0 + xm) / 2, Y1 + 120, 'すわりこぎ', { size: 50, w: 900, fill: SW.add }), { o: lO });
      s += g(ctext((xm + X1) / 2 + 60, Y0 - 104, 'おおきく なると', { size: 40, w: 900, fill: C.ink }) + ctext((xm + X1) / 2 + 60, Y0 - 48, 'たちこぎ', { size: 50, w: 900, fill: SW.mul }), { o: rO });
      out += g(s, { o: gO }) + note('どちらが きくかは、ゆれの おおきさで かわる', t, cue(2) + 0.3, 1e9, C.accent, 1220, 110, 1000);
    }
    out += kidShow('S', t, 170, 850, { s: 0.55, start: cue(3) - 1.2, n: 0, bubble: false });
    out += talkBubble('S', 280, 440, 185, 850 - 452 * 0.55 - 8);
    return out;
  },
});

// 7. タイミング
SCENES.push({
  id: 'timing',
  draw(t) {
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4), bO = prog(t, cue(3) - 0.2, 0.4);
    let out = '';
    if (aO > 0) {
      const cx = 660, d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), kb = eio(prog(t, cue(2) + 0.2, 2.4)), A = lerp(13, 36, kb), ph = WS * t, sh = lerp(0, 1.25, kb);
      const lean = 4 + 32 * Math.pow(Math.max(0, Math.cos(ph + sh)), 2), leg = 0.25 + 0.75 * Math.pow(Math.max(0, Math.cos(ph + sh)), 2), a = A * Math.sin(ph);
      let s = park(GY) + frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 70, -Math.max(A, 14), Math.max(A, 14), '#fff', 8) + swingG(cx, TOP, LEN, a, sitRider(lean, leg));
      const mO = prog(t, cue(1) + 0.3 * d1, 0.3);
      if (mO > 0) {
        const am = -A * Math.sin(sh), [mx, my] = swPt(cx, TOP, LEN + 70, am), hit = Math.pow(Math.max(0, Math.cos(ph + sh)), 6);
        if (kb > 0) { const [zx, zy] = swPt(cx, TOP, LEN + 70, 0); s += `<circle cx="${F1(zx)}" cy="${F1(zy)}" r="16" fill="#fff" stroke="${C.muted}" stroke-width="5" opacity="${mO}"/>` + arcPath(cx, TOP, LEN + 70, 0, am, SW.add, 12, '1 0'); }
        s += g(`<circle r="${F1(26 + hit * 14)}" fill="${SW.mark}" stroke="${C.ink}" stroke-width="6"/>`, { x: mx, y: my, o: mO });
        s += tag(kb > 0.5 ? 240 : 1130, kb > 0.5 ? 770 : 780, kb > 0.5 ? 'はやめる' : 'ここで いちばん うしろへ', mx, my, mO * (kb > 0.05 && kb < 0.5 ? 0 : 1), { col: C.ink, size: 40 });
      }
      s += topBadge();
      const row = (y, a1, a2, col, o) => g(`<rect x="-300" y="-95" width="600" height="190" rx="26" fill="#fff" opacity="0.95"/>` + ctext(0, -40, a1, { size: 44, w: 900, fill: C.ink }) + ctext(0, 36, a2, { size: fit(a2, 550, 44, 900), w: 900, fill: col }), { x: 1500, y, o });
      s += row(330, 'ちいさい ゆれ', 'ましたを まえへ とおる とき', SW.add, prog(t, cue(1) + 0.3 * d1, 0.4));
      s += row(560, 'おおきい ゆれ', 'うしろの はしの ほうへ はやめる', SW.mul, prog(t, cue(2) + 0.35 * d2, 0.4));
      out += g(s, { o: aO });
      out += note('2023ねん、にほんの だいがくの けいさん', t, cue(0) + 0.3, cue(3) - 0.5, C.accent, 1380, 110, 940);
    }
    if (bO > 0) {
      const d3 = cueE(3) - cue(3), d4 = cueE(4) - cue(4);
      let s = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      [[360, 322, '1.61メートル'], [960, 362, '1.81メートル'], [1560, 402, '2.01メートル']].forEach(([x, L, lb], i) => {
        const w = 2.9 * Math.sqrt(322 / L), ph = w * t + i * 1.3, p = pump(ph);
        s += pop(frameG(0, 0, 500, 150) + swingG(0, 0, L, 26 * p.u, g(sitRider(p.lean, p.leg, [SW.shirt, SW.shirt2, '#c9a03a'][i]), { s: 0.62 })) + g(badge(lb, { fill: C.blueUi, size: 34 }), { y: 548 }), t, cue(3) + 0.2 + i * 0.3, x, 190);
      });
      const pO = prog(t, cue(3) + 0.3 * d3, 0.4);
      for (let i = 0; i < 10; i++) s += pop(`<circle r="24" fill="${SW.skin}"/><path d="M -25 2 Q -28 -28 0 -27 Q 28 -28 25 2 Q 14 -14 0 -14 Q -14 -14 -25 2 Z" fill="${['#3a2a22', '#5a4136', '#2b2f33'][i % 3]}"/><circle cx="-8" cy="4" r="3" fill="${SW.hair}"/><circle cx="8" cy="4" r="3" fill="${SW.hair}"/>`, t, cue(3) + 0.3 * d3 + i * 0.08, 690 + i * 68, 812);
      s += g(ctext(560, 814, '10にん', { size: 46, w: 900, fill: C.ink }), { o: pO });
      out += g(s, { o: bO });
      out += note('くさりの ながさが ちがう ブランコで、10にんを はかった', t, cue(3) + 0.2, cue(3) + 0.5 * d3, C.accent, 1220, 110, 1080);
      out += note('ぜんいんが、タイミングを はやめて いた', t, cue(3) + 0.52 * d3, cue(4) - 0.2, SW.mul, 1220, 110, 1080);
      out += note('おそわって いないのに、けいさんどおり！', t, cue(4) + 0.3, 1e9, SW.add, 1220, 110, 1080);
    }
    return out;
  },
});

// 8. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const X = 800, Y = 300, NX = -420, L1 = 'うえの からだ';
      let a = pop(card(1020, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: 68, w: 900, anchor: 'start' }), t, 0.4, X, Y);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: X + NX, y: Y, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(badge('はしで うしろへ たおす', { fill: SW.add, size: 46 }), t, 2.0, 560, 540) + pop(badge('はんたいの はしで まえへ おこす', { fill: SW.add, size: 46 }), t, 2.5, 760, 680);
      const p = pump(WS * t);
      a += pop(frameG(0, 0, 420, 170) + swingG(0, 0, 330, 30 * p.u, g(sitRider(p.lean, p.leg), { s: 0.7 })), t, 0.8, 1580, 330);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const items = [
        [dot(C.blueUi), 'こいで いる ひとを、はなれて みる', C.ink, cue(1) + 0.3],
        [dot(C.accent), 'はしで、からだは どっちに たおれる？', C.ink, cue(2) + 0.2],
        [warn, 'すわって、くさりを しっかり にぎる', C.red, cue(3) + 0.2],
        [warn, 'まえや うしろに ひとが いないか みる', C.red, cue(4) + 0.2],
        [warn, 'たちこぎ・ふたりのりは、きまりを まもる', C.red, cue(5) + 0.2],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520;
      const pane = (inner, lab, col, id) => card(W, H) + `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})"><rect x="-280" y="-270" width="560" height="540" fill="${SW.sky}"/><rect x="-280" y="190" width="560" height="80" fill="${SW.grass}"/>${inner}</g>` +
        `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="84" rx="28" fill="#fff"/>` + ctext(0, -216, lab, { size: fit(lab, 490, 40, 900), w: 900, fill: col });
      const mini = (a, rider, x = 0, len = 250) => g(frameG(0, 0, 330, 130) + swingG(0, 0, len, a, g(rider, { s: 0.55 })), { x, y: -140 });
      const p = pump(WS * t);
      const p1 = win(t, cue(1) + 0.2, cue(3) + 0.1, 0.3);
      if (p1 > 0) {
        const q = prog(t, cue(2) + 0.2, 0.4);
        b += g(pane(mini(30 * p.u, sitRider(p.lean, p.leg), -70) + `<g transform="translate(215 190) scale(-0.62 0.62)">${sideKid(0)}</g>` +
          `<line x1="188" y1="46" x2="96" y2="30" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="12 10" stroke-linecap="round"/>` +
          g(text(0, 0, '？', { size: 80, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke"' }), { x: 200, y: -70, o: q }), q > 0.5 ? 'はしで どっちに たおれる？' : 'はなれた ところから みる', C.ink, 'lk1'), { x: PX, y: PY, o: p1 });
      }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) {
        const [hx, hy] = swPt(0, -140, 250, 18 * p.u, 80);
        b += g(pane(mini(18 * p.u, sitRider(p.lean * 0.6, p.leg)) + `<circle cx="${F1(hx)}" cy="${F1(hy)}" r="34" fill="none" stroke="${C.red}" stroke-width="7"/>`, 'すわって、しっかり にぎる', C.red, 'lk3'), { x: PX, y: PY, o: p3 });
      }
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) {
        const wk = (t - cue(4)) * 46, wx = Math.min(150, -330 + wk * 1.6);
        b += g(pane(mini(0, sitRider(4, 0.2), -90) + g(sideKid(0), { x: wx + 120, y: 192 - Math.abs(Math.sin(t * 8)) * (wx < 150 ? 5 : 0), s: 0.62 }) +
          g(badge('とおる まで まつ', { fill: C.red, size: 30 }), { x: 95, y: -150 }), 'ひとが いないか みてから', C.red, 'lk4'), { x: PX, y: PY, o: p4 });
      }
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) {
        const ng = (x, y) => `<circle cx="${x}" cy="${y}" r="40" fill="#fff" stroke="${C.red}" stroke-width="10"/><line x1="${x - 26}" y1="${y - 26}" x2="${x + 26}" y2="${y + 26}" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/>`;
        b += g(pane(mini(0, standRider(1), -130, 230) + mini(0, `<g transform="translate(-22 0)">${sitRider(0, 0.2, SW.shirt2)}</g><g transform="translate(14 0)">${sitRider(2, 0.2)}</g>`, 130, 230) +
          ng(-130, 150) + ng(130, 150) + ctext(-130, 222, 'たちこぎ', { size: 30, w: 900, fill: C.ink }) + ctext(130, 222, 'ふたりのり', { size: 30, w: 900, fill: C.ink }), 'きまりを まもって あそぼう', C.red, 'lk5'), { x: PX, y: PY, o: p5 });
      }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「ブランコ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
