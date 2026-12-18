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
const TOPIC = 'みみの キーン';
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

// ---------- この動画の絵の道具（耳・脳・音の線） ----------
const SKIN = '#f6d6bd', SKIN2 = '#ecc0a2', HAIRK = '#4b3226', HAIRC = '#3a2a22', NIGHT = '#1b2536', RING = '#f0b429', CALM = '#3f9a63', WARN = '#d8563f';
const bgRect = (col = C.paper) => `<rect width="1920" height="1080" fill="${col}"/>`;
const titleBar = (str, t, start = 0.3, y = 150, size = 64) => pop(text(0, 0, str, { size, w: 900 }), t, start, 960, y);
const person = (col) => `<circle cy="-16" r="15" fill="${col}"/><path d="M -22 30 Q -22 4 0 4 Q 22 4 22 30 Z" fill="${col}"/>`;
// 耳（横から見たところ。まん中が原点）
const earShape = () => `<path d="M 6 -128 C 92 -138 132 -62 122 12 C 114 72 74 92 54 132 C 34 164 -22 152 -26 110 C -42 60 -74 0 -44 -72 C -30 -106 -14 -124 6 -128 Z" fill="${SKIN}" stroke="${SKIN2}" stroke-width="9"/>
  <path d="M 14 -86 C 68 -92 94 -44 86 0 C 80 38 52 52 42 84" fill="none" stroke="#d99f84" stroke-width="11" stroke-linecap="round"/>
  <path d="M 6 -34 C 40 -44 58 -12 42 14 C 32 28 16 30 14 52" fill="none" stroke="#d99f84" stroke-width="11" stroke-linecap="round"/>`;
// 脳（まん中が原点）
const brain = (glow = 0) => (glow > 0 ? `<ellipse cx="0" cy="-10" rx="190" ry="150" fill="${RING}" opacity="${0.5 * glow}" filter="url(#glow)"/>` : '') +
  `<path d="M -118 24 C -160 -40 -116 -112 -44 -112 C -12 -146 62 -136 84 -102 C 146 -102 168 -30 136 12 C 158 64 94 104 42 84 C 0 114 -74 104 -86 62 C -116 62 -128 44 -118 24 Z" fill="#f5b8bd" stroke="#dd8f97" stroke-width="9" stroke-linejoin="round"/>
  <path d="M -70 -50 C -40 -80 -10 -40 20 -66 M 30 -20 C 60 -50 90 -20 110 -40 M -80 20 C -50 0 -30 40 0 14 M 20 44 C 44 24 70 50 96 30" fill="none" stroke="#dd8f97" stroke-width="8" stroke-linecap="round"/>`;
// 音の線：なめらかな波 / ざわざわした線
function wave(x0, x1, y, amp, wl, ph, col, sw = 8) {
  let d = ''; for (let x = x0; x <= x1; x += 6) d += `${x === x0 ? 'M' : 'L'} ${x} ${(y + Math.sin((x - x0) / wl * Math.PI * 2 + ph) * amp).toFixed(1)} `;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function noiseLine(x0, x1, y, amp, seed, col, sw = 7) {
  let d = '', i = 0; for (let x = x0; x <= x1; x += 14) { d += `${i ? 'L' : 'M'} ${x} ${(y + (rnd(i + seed * 13.1, 2) - 0.5) * 2 * amp).toFixed(1)} `; i++; }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// 耳に入ってくる音（弧）
const arcs = (n, o = 1, col = C.blueUi) => [0, 1, 2].slice(0, n).map(i => `<path d="M ${-40 - i * 44} ${-50 - i * 22} Q ${-70 - i * 50} 0 ${-40 - i * 44} ${50 + i * 22}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${o}"/>`).join('');
// 「キーン」の文字と細い波
const kiin = (t, { size = 70, col = RING, w = 260 } = {}) => text(0, 0, 'キーン', { size, w: 900, fill: col }) + wave(-w / 2, w / 2, size * 0.85, 9, 26, -t * 14, col, 6);

// 1. つかみ：夜、しーんと静かなとき
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    let out = bgRect(NIGHT) + stars(5, 40);
    // まど
    out += `<rect x="1280" y="150" width="380" height="330" rx="18" fill="#2c3d5e" stroke="#46587c" stroke-width="14"/><line x1="1470" y1="150" x2="1470" y2="480" stroke="#46587c" stroke-width="10"/><line x1="1280" y1="315" x2="1660" y2="315" stroke="#46587c" stroke-width="10"/>`;
    out += `<path d="M 1590 200 A 54 54 0 1 0 1590 300 A 42 42 0 1 1 1590 200 Z" fill="#f6dc8a"/>`;
    // ふとん
    out += `<rect x="250" y="640" width="1120" height="150" rx="40" fill="#3b4c70"/>`;
    out += `<rect x="270" y="520" width="300" height="150" rx="60" fill="#e9eef7"/>`;
    const br = Math.sin(t * 1.4) * 6;
    out += `<circle cx="430" cy="545" r="96" fill="${SKIN}"/><path d="M 334 545 Q 330 440 430 440 Q 530 440 526 545 Q 500 480 430 486 Q 360 480 334 545 Z" fill="${HAIRK}"/>`;
    const awake = t > cue(1) - 0.3;
    out += awake ? `<ellipse cx="400" cy="560" rx="10" ry="14" fill="${HAIRC}"/><ellipse cx="462" cy="560" rx="10" ry="14" fill="${HAIRC}"/><ellipse cx="431" cy="598" rx="9" ry="7" fill="#8e3b33"/>`
      : `<path d="M 388 562 Q 400 570 412 562 M 450 562 Q 462 570 474 562" fill="none" stroke="${HAIRC}" stroke-width="5" stroke-linecap="round"/><path d="M 420 596 Q 431 604 442 596" fill="none" stroke="${HAIRC}" stroke-width="5" stroke-linecap="round"/>`;
    out += `<circle cx="524" cy="556" r="20" fill="${SKIN}" stroke="${SKIN2}" stroke-width="5"/>`;
    out += `<path d="M 500 ${640 + br} Q 900 ${560 + br} 1370 ${640} L 1370 800 Q 1370 830 1340 830 L 290 830 Q 250 830 250 790 L 250 700 Q 380 ${690 + br} 500 ${640 + br} Z" fill="#6f8fc4"/>`;
    out += `<path d="M 560 720 q 30 -30 60 0 M 800 700 q 30 -30 60 0 M 1040 730 q 30 -30 60 0" fill="none" stroke="#8fabd8" stroke-width="8" stroke-linecap="round"/>`;
    // しーん
    const s1 = win(t, cue(0) + 1.6, cue(1) + 0.2, 0.5);
    out += g(text(0, 0, 'しーん…', { size: 96, w: 900, fill: '#93a4c4' }), { x: 900, y: 300 + Math.sin(t) * 6, o: s1 });
    // キーン
    const kk = prog(t, cue(1) + 0.4, 0.5);
    if (kk > 0) {
      out += g(arcs(3, 0.9, RING), { x: 590, y: 556, s: -0.7 - 0.06 * Math.sin(t * 8), o: kk });
      out += g(kiin(t, { size: 84 }), { x: 880, y: 470 + Math.sin(t * 3) * 5, o: kk, s: Math.max(back(kk), 0.001) });
    }
    out += kidShow('S', t, 1790, 1010, { s: 0.55, start: cue(2) - 0.9, n: 0, side: 'left' });
    const qk = prog(t, cue(3) + 1.0, 0.4);
    out += g(text(0, 0, '？', { size: 180, w: 900, fill: RING }), { x: 1130, y: 420, o: qk, s: Math.max(back(qk), 0.001), r: 8 });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">しーん</tspan>と しずかな とき、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">「<tspan fill="#d9960c">キーン</tspan>」は なぜ きこえる？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(earShape(), { s: 0.7 }) + g(arcs(2, 1, RING), { x: -70, s: 0.8 }), t, t0 + 1.8, 980, 830);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = bgRect() + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'みみの なかに くうきが たまるから'], ['②', 'とおくの おとが とどくから'], ['③', 'のうが ボリュームを あげるから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('B', t, 1700, 900, { s: 0.74, start: 0.1, n: 0, bubble: false, enter: 'pop', pose: 'think', mouth: 'flat', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 音のない部屋（無響室）で、多くの人が聞く
SCENES.push({
  id: 'room',
  draw(t) {
    let out = bgRect() + topBadge();
    const dark = eio(prog(t, cue(3) + (cueE(3) - cue(3)) * 0.35, 1.0));
    // 左：無響室
    let r = `<rect x="-360" y="-280" width="720" height="560" rx="26" fill="#efe9da" stroke="#b9ad92" stroke-width="12"/>`;
    for (let i = 0; i < 9; i++) {
      const x = -340 + i * 85;
      r += `<path d="M ${x - 30} -268 L ${x} -200 L ${x + 30} -268 Z" fill="#cdbf9f"/>`;
      if (i < 7) { const y = -230 + i * 76; r += `<path d="M -348 ${y - 30} L -280 ${y} L -348 ${y + 30} Z" fill="#cdbf9f"/><path d="M 348 ${y - 30} L 280 ${y} L 348 ${y + 30} Z" fill="#cdbf9f"/>`; }
    }
    r += `<rect x="-360" y="210" width="720" height="70" fill="#d9cfb8"/>`;
    r += `<rect x="-58" y="120" width="116" height="20" rx="8" fill="#8a7a5c"/><rect x="-50" y="140" width="14" height="80" fill="#8a7a5c"/><rect x="36" y="140" width="14" height="80" fill="#8a7a5c"/>`;
    r += g(person(C.blueUi), { y: 40, s: 3.4 });
    r += `<rect x="-360" y="-280" width="720" height="560" rx="26" fill="${NIGHT}" opacity="${0.6 * dark}"/>`;
    const hear = prog(t, cue(2) + (cueE(2) - cue(2)) * 0.45, 0.4) * (1 - prog(t, cue(3) - 0.3, 0.3)) + prog(t, cue(4) + (cueE(4) - cue(4)) * 0.5, 0.4);
    if (hear > 0) r += g(kiin(t, { size: 50, w: 180 }), { x: 170, y: -80, o: clamp(hear), r: -6 });
    out += pop(r, t, 0.3, 480, 440);
    out += pop(badge('むきょうしつ（おとを はねかえさない へや）', { fill: C.blueUi, size: 34, pad: 28 }), t, cue(0) + 1.6, 480, 768);
    // 右：1953年
    const A = win(t, cue(1) - 0.2, cue(3) - 0.1, 0.4);
    if (A > 0) {
      let a = pop(badge('1953ねん アメリカの じっけん', { fill: C.ochre, size: 42 }), t, cue(1), 1380, 250);
      const st = cue(2) + 0.6;
      for (let i = 0; i < 10; i++) {
        const on = i < 9 ? prog(t, st + i * 0.12, 0.25) : 0;
        a += pop(g(person(mix('#b9c2c9', '#d9960c', on)), { s: 1.6 }) + (i === 8 ? '' : ''), t, cue(1) + 0.5 + i * 0.06, 1047 + i * 74, 420, { d: 0.3 });
      }
      a += pop(text(0, 0, '9わり いじょうの ひとが', { size: 58, w: 900 }), t, st + 0.8, 1380, 580);
      a += pop(text(0, 0, '「キーン」などを きいた', { size: 58, w: 900, fill: '#d9960c' }), t, st + 1.2, 1380, 670);
      out += g(a, { o: A });
    }
    // 右：2022年
    const B = prog(t, cue(3) - 0.1, 0.4);
    if (B > 0) {
      let b = pop(badge('2022ねん ベルギーの けんきゅう', { fill: C.blueUi, size: 42 }), t, cue(3), 1380, 250);
      // 4分のタイマー
      const tk = eio(prog(t, cue(3) + (cueE(3) - cue(3)) * 0.6, Math.max(1.5, cue(4) - cue(3) - (cueE(3) - cue(3)) * 0.6 + 1.0)));
      const ang = tk * Math.PI * 2, R = 78;
      let cl = `<circle r="${R + 14}" fill="#fff" stroke="${C.ink}" stroke-width="10"/>`;
      if (tk > 0.001) cl += `<path d="M 0 0 L 0 ${-R} A ${R} ${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${(Math.sin(ang) * R).toFixed(1)} ${(-Math.cos(ang) * R).toFixed(1)} Z" fill="${C.blueSoft}"/>`;
      if (tk > 0.999) cl += `<circle r="${R}" fill="${C.blueSoft}"/>`;
      cl += `<line x1="0" y1="0" x2="${(Math.sin(ang) * (R - 10)).toFixed(1)}" y2="${(-Math.cos(ang) * (R - 10)).toFixed(1)}" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><circle r="9" fill="${C.ink}"/><rect x="-16" y="${-R - 36}" width="32" height="22" rx="6" fill="${C.ink}"/>`;
      b += pop(cl, t, cue(3) + 0.6, 1130, 430);
      b += pop(text(0, -30, 'くらい へやに ひとりで', { size: 44, w: 900, anchor: 'start' }) + text(0, 40, Math.min(4, Math.floor(tk * 4 + 0.02)) + 'ふん すわる', { size: 56, w: 900, fill: C.blueUi, anchor: 'start' }), t, cue(3) + 0.9, 1270, 430);
      // 74%
      const pk = eo(prog(t, cue(4) + (cueE(4) - cue(4)) * 0.3, 1.6));
      const pO = prog(t, cue(4) - 0.1, 0.4);
      b += g(text(1040, 570, '77にんの うち', { size: 46, w: 900, anchor: 'start' }) + text(1720, 570, Math.round(74 * pk) + '%', { size: 92, w: 900, fill: '#d9960c', anchor: 'end' }) +
        `<rect x="1040" y="620" width="680" height="54" rx="14" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/><rect x="1040" y="620" width="${Math.max(0.001, 680 * 0.74 * pk)}" height="54" rx="14" fill="#e0a21a"/>`, { o: pO });
      out += g(b, { o: B });
    }
    out += kidShow('B', t, 1790, 1050, { s: 0.5, start: cue(5) - 0.9, n: 0, side: 'left' });
    return out;
  },
});

// 4. 聞こえた音はいろいろ
SCENES.push({
  id: 'sounds',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('きこえた おとは いろいろ', t, 0.4, 170, 68);
    const mid = cue(2) + (cueE(2) - cue(2)) * 0.45;
    const cards = [
      ['ジー', '#7c8a96', cue(1) - 0.1, 'ざわざわ した おと', (o) => noiseLine(-170, 170, 60, 44, Math.floor(t * 12), '#7c8a96')],
      ['キーン', '#d9960c', cue(2) - 0.1, 'ひとつの たかさの おと', () => wave(-170, 170, 60, 30, 26, -t * 16, '#d9960c', 7)],
      ['ブーン', C.blueUi, mid, 'ひとつの たかさの おと', () => wave(-170, 170, 60, 44, 120, -t * 7, C.blueUi, 9)],
    ];
    cards.forEach(([name, col, st, sub, draw], i) => {
      const body = card(480, 470) + text(0, -120, '「' + name + '」', { size: 100, w: 900, fill: col }) + draw() + text(0, 176, sub, { size: 40, w: 700, fill: C.muted });
      out += pop(body, t, st, 400 + i * 560, 480, { d: 0.5 });
    });
    out += pop(badge('いちばん おおい', { fill: C.redUi, size: 36, pad: 26 }), t, cue(1) + 1.0, 400, 240);
    out += chipsRow([['ちいさな おと', C.blueUi], ['いやな かんじは すくない', CALM]], t, 960, 790, { size: 42, gap: 40, start: cue(3) + 0.6, step: 1.6 });
    return out;
  },
});

// 5. 脳が「ボリューム」を上げる？（有力な考え。まだ研究中）
SCENES.push({
  id: 'gain',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('どうして きこえるの？', t, 0.4, 150, 68);
    const quiet = prog(t, cue(1) + (cueE(1) - cue(1)) * 0.55, 1.0);       // まわりの音がとだえる
    const strong = eio(prog(t, cue(2) + (cueE(2) - cue(2)) * 0.5, 1.6));   // はたらきが強まる
    const vol = eio(prog(t, cue(3) + 0.4, 2.4));                            // ボリュームが上がる
    const hear = prog(t, cue(3) + (cueE(3) - cue(3)) * 0.45, 0.5);
    const EX = 330, EY = 520, BX = 1560, BY = 500;
    // 道すじ
    const pO = prog(t, cue(0) + 1.2, 0.5);
    out += `<path d="M ${EX + 150} ${EY} C 760 ${EY + 110} 1040 ${EY - 130} ${BX - 210} ${BY}" fill="none" stroke="${mix('#ddd2b8', '#f2c75a', strong)}" stroke-width="${26 + 16 * strong}" stroke-linecap="round" opacity="${pO}"/>`;
    const P = k => { const a = [EX + 150, EY], b = [760, EY + 110], c = [1040, EY - 130], d = [BX - 210, BY], u = 1 - k; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * k * b[i] + 3 * u * k * k * c[i] + k * k * k * d[i]); };
    const nDot = 3 + Math.round(5 * strong);
    for (let i = 0; i < nDot; i++) {
      const k = ((t * (0.22 + 0.12 * strong)) + i / nDot) % 1, [x, y] = P(k);
      out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${9 + 7 * strong}" fill="${mix('#b9a878', '#e39b00', strong)}" opacity="${pO * Math.sin(k * Math.PI)}"/>`;
    }
    out += pop(g(earShape(), { s: 1.35 }), t, cue(0) + 0.8, EX, EY);
    out += pop(text(0, 0, 'みみ', { size: 46, w: 900 }), t, cue(0) + 0.9, EX, EY + 230, { end: cue(4) + 0.5 });
    out += pop(g(brain(Math.max(strong * 0.5, hear)), { s: 1.3 }), t, cue(0) + 1.0, BX, BY);
    out += pop(text(0, 0, 'のう', { size: 46, w: 900 }), t, cue(0) + 1.1, BX, BY + 230, { end: cue(4) + 0.5 });
    // まわりの音
    const so = prog(t, cue(0) + 1.6, 0.4) * (1 - quiet);
    if (so > 0) out += g(arcs(3, 1, C.blueUi), { x: EX - 150, y: EY, s: 1 + 0.06 * Math.sin(t * 7), o: so }) + g(text(0, 0, 'まわりの おと', { size: 36, w: 900, fill: C.blueUi }), { x: 170, y: EY - 150, o: so });
    out += g(text(0, 0, 'しーん…', { size: 54, w: 900, fill: '#93a4c4' }), { x: 150, y: EY - 150, o: quiet * (1 - prog(t, cue(4) - 0.3, 0.3)) });
    // ボリューム
    const vO = prog(t, cue(2) + (cueE(2) - cue(2)) * 0.5 - 0.2, 0.5);
    if (vO > 0) {
      const lv = 0.2 + 0.3 * strong + 0.45 * vol;
      let v = `<rect x="-190" y="-70" width="380" height="140" rx="30" fill="#fff" filter="url(#shadow)"/>` + text(0, -32, 'ボリューム', { size: 34, w: 900, fill: C.muted });
      for (let i = 0; i < 8; i++) v += `<rect x="${-150 + i * 38}" y="${36 - (10 + i * 6)}" width="26" height="${10 + i * 6}" rx="5" fill="${i / 8 < lv ? '#e0a21a' : C.line}"/>`;
      out += g(v, { x: 900, y: 320, o: vO, s: lerp(0.9, 1, eo(vO)) });
      out += pop(badge('はたらきが つよまる', { fill: '#c98a00', size: 38, pad: 28 }), t, cue(2) + (cueE(2) - cue(2)) * 0.5 + 0.6, 900, 690, { end: cue(4) + 0.3 });
    }
    if (hear > 0) out += g(kiin(t, { size: 76 }), { x: BX, y: BY - 250, o: hear * (1 - prog(t, cue(4) + 0.2, 0.4) * 0.0), s: Math.max(back(hear), 0.001) });
    // まだ研究中
    const rk = prog(t, cue(4) + 0.5, 0.5);
    if (rk > 0) out += g(`<rect x="-570" y="-60" width="1140" height="120" rx="60" fill="${C.ochre}" filter="url(#shadow)"/>` + text(-490, 4, '？', { size: 84, w: 900, fill: '#fff' }) + text(40, 3, 'くわしい しくみは まだ けんきゅうちゅう', { size: 46, w: 900, fill: '#fff' }), { x: 960, y: 770, o: rk, s: Math.max(back(rk), 0.001) });
    return out;
  },
});

// 6. 耳の毛の細胞も小さな音を出す。でも、おもな理由とはいえない
SCENES.push({
  id: 'haircell',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('みみの おくの「けの さいぼう」', t, 0.4, 150, 64);
    // 左：毛の細胞
    let c = card(760, 540);
    const emit = prog(t, cue(0) + (cueE(0) - cue(0)) * 0.55, 0.5);
    for (let i = 0; i < 5; i++) {
      const x = -260 + i * 130, wig = Math.sin(t * 9 + i * 1.3) * (5 + 9 * emit);
      c += `<rect x="${x - 40}" y="-20" width="80" height="190" rx="36" fill="#bfe3d6" stroke="#7fbfa8" stroke-width="7"/><circle cx="${x}" cy="100" r="22" fill="#7fbfa8" opacity="0.7"/>`;
      [-20, 0, 20].forEach((dx, k) => { c += `<path d="M ${x + dx} -20 Q ${x + dx + wig * 0.5} ${-50 - k * 6} ${x + dx + wig} ${-80 - (k === 1 ? 22 : 8)}" fill="none" stroke="#4f9f86" stroke-width="9" stroke-linecap="round"/>`; });
      if (emit > 0) { const k = (t * 0.9 + i * 0.21) % 1; c += `<path d="M ${x - 24} ${-120 - k * 60} Q ${x} ${-140 - k * 60} ${x + 24} ${-120 - k * 60}" fill="none" stroke="${RING}" stroke-width="7" stroke-linecap="round" opacity="${emit * Math.sin(k * Math.PI)}"/>`; }
    }
    c += `<rect x="-340" y="160" width="680" height="60" rx="20" fill="#e6f3ee"/>`;
    // マイク
    const mk = eo(prog(t, cue(1) + 0.3, 0.8));
    if (mk > 0) c += g(`<rect x="-22" y="-60" width="44" height="84" rx="22" fill="${C.housing}"/><path d="M -34 0 Q -34 44 0 44 Q 34 44 34 0" fill="none" stroke="${C.housing}" stroke-width="8"/><rect x="-5" y="44" width="10" height="30" fill="${C.housing}"/>`, { x: lerp(460, 290, mk), y: -170, o: mk, r: -24 });
    out += pop(c, t, 0.5, 470, 500);
    out += pop(badge('ちいさな おとを だす ことが ある', { fill: '#4f9f86', size: 36, pad: 28 }), t, cue(0) + (cueE(0) - cue(0)) * 0.55 + 0.4, 470, 806);
    // 右：ほとんどの人は気づかない
    const A = prog(t, cue(3) - 0.2, 0.4);
    if (A > 0) {
      let a = '';
      for (let i = 0; i < 10; i++) a += pop(g(person(i === 6 ? mix('#b9c2c9', '#d9960c', prog(t, cue(3) + 2.2, 0.4)) : '#b9c2c9'), { s: 1.5 }), t, cue(3) + 0.2 + i * 0.05, 1050 + i * 72, 330, { d: 0.3 });
      a += pop(text(0, 0, 'ほとんどの ひとは きづかない', { size: 50, w: 900 }), t, cue(3) + 1.0, 1374, 470);
      const nk = prog(t, cue(4) + (cueE(4) - cue(4)) * 0.3, 0.5);
      a += g(card(660, 210) + text(-20, -44, '「キーン」の おもな りゆう', { size: 42, w: 900 }) + text(0, 40, 'とは いえない', { size: 54, w: 900, fill: WARN }) +
        g(`<path d="M -34 -34 L 34 34 M 34 -34 L -34 34" stroke="${WARN}" stroke-width="16" stroke-linecap="round"/>`, { x: 322, y: -100, s: Math.max(back(prog(t, cue(4) + (cueE(4) - cue(4)) * 0.3 + 0.5, 0.4)), 0.001) }), { x: 1374, y: 660, o: nk, s: lerp(0.9, 1, eo(nk)) });
      out += g(a, { o: A });
    }
    out += kidShow('K', t, 1650, 980, { s: 0.78, start: cue(2) - 0.8, n: 0, side: 'left', end: cue(3) + 0.3 });
    return out;
  },
});

// 7. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = bgRect() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'のうが ボリュームを あげるから', { size: 60, w: 900, anchor: 'start' }), t, 0.4, 960, 420);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 420, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(text(0, 0, '…と かんがえられて いる', { size: 46, w: 900, fill: C.muted }), t, cue(0) + (cueE(0) - cue(0)) * 0.6, 1230, 560);
      a += chipsRow([['おおくの ひとが きく', C.blueUi], ['しずかだと のうが つよく はたらく', '#c98a00'], ['まだ けんきゅうちゅう', C.ochre]], t, 960, 700, { size: 36, gap: 30, start: 2.6, step: 1.5 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const moon = `<circle r="54" fill="${NIGHT}"/><path d="M 22 -30 A 34 34 0 1 0 22 30 A 26 26 0 1 1 22 -30 Z" fill="#f6dc8a"/>`;
      const tv = `<rect x="-58" y="-42" width="116" height="78" rx="12" fill="${C.housing}"/><rect x="-46" y="-32" width="92" height="58" rx="6" fill="#8fc7ea"/><rect x="-26" y="40" width="52" height="10" rx="5" fill="${C.housing}"/>`;
      const warn = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
      const items = [
        [moon, 'よる、しずかな へやで みみを すませる', C.ink, cue(1)],
        [tv, 'テレビが ついている ときと くらべる', C.ink, cue(2) + (cueE(2) - cue(2)) * 0.4],
        [warn, 'なりやまない・いたい・きこえにくい ときは おとなに いう', C.red, cue(3)],
        [warn, 'おおきな おとを、みみの ちかくで ながく きかない', C.red, cue(4)],
      ];
      items.forEach(([ic, s, col, st], i) => { b += pop(g(ic, { s: 0.9 }) + text(100, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, st, 230, 335 + i * 140); });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.9, 1670, 300, { s: 0.6 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「しずかな ときの キーン」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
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
