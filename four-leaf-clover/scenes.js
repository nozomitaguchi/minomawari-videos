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
const TOPIC = 'よつば';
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
// ---------- よつば の道具 ----------
const CL = { leaf: '#57b364', leafDk: '#2f7f3e', four: '#3f9a4f', mark: '#d3efc0', grass: '#bfe0a8', grassDk: '#a6d08c', sky: '#dff1fb', room: '#f4f8ea', dna: '#8a5cf0', dnaDk: '#5d3fb0', red: '#d9483b' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
const xIcon = (s = 1) => g(`<circle r="30" fill="#fff" stroke="${C.red}" stroke-width="7"/><path d="M -14 -14 L 14 14 M 14 -14 L -14 14" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, { s });
const oIcon = (s = 1) => g(`<circle r="30" fill="#fff" stroke="${C.accent}" stroke-width="7"/><circle r="15" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { s });
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 葉1枚（つけねが 0,0、上へのびるハート形）
const leaflet = (r, col = CL.leaf, { red = 0 } = {}) =>
  `<path d="M 0 0 C ${F1(-1.15 * r)} ${F1(-0.45 * r)} ${F1(-0.95 * r)} ${F1(-1.6 * r)} 0 ${F1(-1.18 * r)} C ${F1(0.95 * r)} ${F1(-1.6 * r)} ${F1(1.15 * r)} ${F1(-0.45 * r)} 0 0 Z" fill="${col}" stroke="${CL.leafDk}" stroke-width="${F1(Math.max(1.5, r * 0.06))}" stroke-linejoin="round"/>` +
  (red > 0 ? `<path d="M 0 ${F1(-0.12 * r)} L 0 ${F1(-1.0 * r)}" stroke="${CL.red}" stroke-width="${F1(r * 0.16)}" stroke-linecap="round" opacity="${red}"/>` : '') +
  `<path d="M ${F1(-0.42 * r)} ${F1(-0.78 * r)} Q 0 ${F1(-0.42 * r)} ${F1(0.42 * r)} ${F1(-0.78 * r)}" fill="none" stroke="${CL.mark}" stroke-width="${F1(Math.max(1.5, r * 0.09))}" stroke-linecap="round" opacity="${red > 0 ? 0.3 : 0.9}"/>`;
// クローバー（葉のまん中が 0,0。n 枚、r 葉の大きさ、stem 茎の長さ）
function clover(n, r, { col = null, stem = 0, rot = 0, red = 0, open = 1 } = {}) {
  const c = col || (n === 4 ? CL.four : CL.leaf);
  let b = stem > 0 ? `<path d="M 0 0 Q ${F1(stem * 0.12)} ${F1(stem * 0.5)} 0 ${F1(stem)}" fill="none" stroke="${CL.leafDk}" stroke-width="${F1(Math.max(2.5, r * 0.11))}" stroke-linecap="round"/>` : '';
  for (let i = 0; i < n; i++) b += `<g transform="rotate(${F1(rot + (i * 360 / n) * open + (n === 4 ? 45 : 0))}) scale(${(n > 4 ? 4.4 / n : 1) * (0.3 + 0.7 * open)} ${0.3 + 0.7 * open})">${leaflet(r, c, { red })}</g>`;
  return b + `<circle r="${F1(r * 0.09)}" fill="${CL.leafDk}"/>`;
}
// 葉がとても多いクローバー（63枚：9+15+18+21）
function manyClover(r, t = 0) {
  let b = '';
  [[21, 1.95, 0.6], [18, 1.35, 0.64], [15, 0.75, 0.7], [9, 0.12, 0.8]].forEach(([n, d, sc], ring) => {
    for (let i = 0; i < n; i++) { const a = i * 360 / n + ring * 9; b += `<g transform="rotate(${F1(a)}) translate(0 ${F1(-d * r)}) scale(${sc})">${leaflet(r, mix(CL.four, CL.leaf, ring / 3))}</g>`; }
  });
  return b;
}
// シロツメクサの花
const flowerPic = (s = 1) => { let b = `<path d="M 0 0 Q 8 60 0 130" fill="none" stroke="${CL.leafDk}" stroke-width="6" stroke-linecap="round"/>`; for (let i = 0; i < 22; i++) { const a = rnd(i, 3) * Math.PI * 2, d = Math.sqrt(rnd(i, 4)) * 34; b += `<ellipse cx="${F1(Math.cos(a) * d)}" cy="${F1(Math.sin(a) * d * 0.9 - 6)}" rx="9" ry="14" fill="#fff" stroke="#d8d2c0" stroke-width="2" transform="rotate(${F1(a * 57.3 + 90)} ${F1(Math.cos(a) * d)} ${F1(Math.sin(a) * d * 0.9 - 6)})"/>`; } return g(b, { s }); };
// 遺伝子（らせん。mark: 赤い目印）
function dnaPic(s = 1, mark = 1, t = 0) {
  let a = '', b = '', r = '';
  for (let i = 0; i <= 40; i++) { const y = -100 + i * 5, x = Math.sin(i * 0.42 + t) * 24; a += `${i ? 'L' : 'M'} ${F1(x)} ${y} `; b += `${i ? 'L' : 'M'} ${F1(-x)} ${y} `; if (i % 4 === 2) r += `<line x1="${F1(x)}" y1="${y}" x2="${F1(-x)}" y2="${y}" stroke="#b9a8e8" stroke-width="5"/>`; }
  return g(r + `<path d="${a}" fill="none" stroke="${CL.dna}" stroke-width="9" stroke-linecap="round"/><path d="${b}" fill="none" stroke="${CL.dnaDk}" stroke-width="9" stroke-linecap="round"/>` +
    (mark > 0 ? `<rect x="-40" y="-22" width="80" height="44" rx="12" fill="${CL.red}" fill-opacity="0.18" stroke="${CL.red}" stroke-width="7" opacity="${mark}"/>` : ''), { s });
}
const sunPic = (s = 1, t = 0) => { let b = ''; for (let i = 0; i < 10; i++) b += `<line x1="0" y1="-58" x2="0" y2="-78" stroke="#f6b500" stroke-width="9" stroke-linecap="round" transform="rotate(${F1(i * 36 + t * 12)})"/>`; return g(b + `<circle r="44" fill="#ffd23a" stroke="#f6b500" stroke-width="6"/>`, { s }); };
const thermoPic = (s = 1, k = 0.6) => g(`<rect x="-15" y="-80" width="30" height="130" rx="15" fill="#fff" stroke="#8d8a80" stroke-width="5"/><circle cx="0" cy="58" r="26" fill="#fff" stroke="#8d8a80" stroke-width="5"/><circle cx="0" cy="58" r="17" fill="${CL.red}"/><rect x="-7" y="${F1(50 - 118 * k)}" width="14" height="${F1(118 * k + 4)}" rx="7" fill="${CL.red}"/>`, { s });
// 原っぱ
const FIELD = Array.from({ length: 46 }, (_, i) => [90 + (i % 12) * 128 + rnd(i, 1) * 70 + (Math.floor(i / 12) % 2) * 60, 600 + Math.floor(i / 12) * 78 + rnd(i, 2) * 30, 20 + rnd(i, 3) * 8, rnd(i, 4) * 120]);
function fieldBg(t, show = 1, fourAt = -1) {
  let o = `<rect width="1920" height="1080" fill="${CL.sky}"/><ellipse cx="960" cy="1100" rx="1500" ry="600" fill="${CL.grass}"/><ellipse cx="400" cy="1160" rx="900" ry="520" fill="${CL.grassDk}" opacity="0.5"/>`;
  FIELD.forEach(([x, y, r, rot], i) => { const k = prog(t, show + i * 0.03, 0.4); if (k > 0) o += g(clover(i === fourAt ? 4 : 3, r, { stem: r * 1.6, rot: i === fourAt ? 0 : rot }), { x, y: y + Math.sin(t * 1.3 + i) * 2, s: Math.max(back(k), 0.001) }); });
  return o;
}
const numDot = (n, x, y, o = 1, col = C.ochre) => g(`<circle r="30" fill="${col}" stroke="#fff" stroke-width="5"/>` + text(0, 3, n, { size: 38, w: 900, fill: '#fff' }), { x, y, o, s: Math.max(back(o), 0.001) });
// n 枚のクローバーの i 枚目の葉のまん中あたり
const leafPos = (n, i, r, rot = 0) => { const a = (rot + i * 360 / n + (n === 4 ? 45 : 0) - 90) * Math.PI / 180; return [Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85]; };
const chipBox = (str, col, w = 0, size = 38) => { const W = w || tw(str, size, 900) + 60; return `<rect x="${-W / 2}" y="-44" width="${W}" height="88" rx="22" fill="#fff" stroke="${col}" stroke-width="6"/>` + ctext(0, 2, str, { size, w: 900, fill: col }); };

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5);
    let out = fieldBg(t, c0 - 0.3) + topBadge();
    const LX = 960, LY = 320, R = 215, lk = prog(t, c1 - 0.3, 0.6);
    if (lk > 0) {
      const four = prog(t, c2 + 0.2, 0.5), n = four > 0.5 ? 4 : 3, sw = four > 0 && four < 1 ? Math.abs(1 - four * 2) : 1;
      let b = `<circle r="${R}" fill="#f6fbef" stroke="${C.blueUi}" stroke-width="16"/>` + g(clover(n, 120, { stem: 200 }), { y: 10, s: Math.max(sw, 0.05) });
      for (let i = 0; i < n; i++) { const [px, py] = leafPos(n, i, 120); b += numDot(i + 1, px, py + 10, n === 3 ? win(t, c1 + 0.5 + i * 0.5, c2 + 0.3, 0.25) : prog(t, c2 + 1.0 + i * 0.45, 0.25), n === 4 ? C.red : C.ochre); }
      out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      out += pop(badge('ふつうは 3まい', { fill: C.accent, size: 46 }), t, c1 + 0.4, LX + 430, LY - 60, { end: c2 + 0.2 });
      out += pop(badge('よつば（4まい）', { fill: CL.red, size: 46 }), t, c2 + 0.8, LX + 440, LY - 60);
      out += pop(badge('みつけると しあわせに なれる', { fill: C.ochre, size: 36 }), t, c3 + 0.4, LX + 570, LY + 40);
      out += pop(text(0, 0, '…と いわれて いる', { size: 34, w: 900, fill: C.muted }), t, c3 + 0.9, LX + 570, LY + 106);
      for (let i = 0; i < 6; i++) { const a = i * 60 + t * 40, o = win(t, c3 + 0.3, cue(4), 0.3) * (0.5 + 0.5 * Math.sin(t * 5 + i)); out += g(`<path d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill="#ffd23a"/>`, { x: LX + Math.cos(a * Math.PI / 180) * (R + 50), y: LY + Math.sin(a * Math.PI / 180) * (R + 50), o }); }
    }
    out += kidShow('B', t, 1660, 850, { s: 0.6, start: c2, n: 0, side: 'left', look: [-6, 4] });
    [[520, 300, 120, -12], [1480, 180, 110, 10], [600, 520, 90, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c5 + 0.5 + i * 0.5, cueE(5) + 0.6, 0.3) });
    });
    const t0 = cueE(5) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${CL.four}">よつばの クローバー</tspan>は、</text>`, { x: 960, y: 370, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして みつからないの？</text>`, { x: 960, y: 540, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(clover(4, 70, { stem: 110 }), { x: -80, y: -30 }) + text(90, -20, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 760);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'よつばは、どうして みつからないと おもう？', { size: 56, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['とりや むしが、たべて しまうから']], ['②', ['うまれつきと、まわりの ようすの、', 'りょうほうが そろわないと でないから']], ['③', ['くさの したに、かくれて はえて いるから']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 44))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(clover(4, 60, { stem: 100 }), { y: -10 }) + text(120, -70, '？', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 三つ葉がふつう
const GRID = { nx: 24, ny: 7, x0: 150, y0: 250, dx: 60, dy: 60, four: 4 * 24 + 15 };
SCENES.push({
  id: 'count',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = `<ellipse cx="960" cy="800" rx="700" ry="60" fill="${CL.grass}"/>`;
      a += pop(g(flowerPic(1.5), { x: 250, y: -40 }) + g(clover(3, 150, { stem: 330 }), { x: -60, y: -30 }), t, 0.3, 900, 470);
      a += pop(badge('シロツメクサ', { fill: C.accent, size: 56, pad: 44 }), t, c0 + 1.6, 1420, 250);
      a += pop(text(0, 0, '（クローバー）', { size: 44, w: 900, fill: C.muted }), t, c0 + 2.0, 1420, 340);
      for (let i = 0; i < 3; i++) { const [px, py] = leafPos(3, i, 150); a += numDot(i + 1, 840 + px, 440 + py, prog(t, c1 + 0.5 + i * 0.5, 0.25)); }
      a += pop(badge('3まいで ひとくみ', { fill: C.ochre, size: 48 }), t, mid(1, 0.6), 440, 330);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      let b = '';
      const { nx, ny, x0, y0, dx, dy, four } = GRID;
      for (let i = 0; i < nx * ny; i++) {
        const k = prog(t, c2 + (i % nx) * 0.03 + Math.floor(i / nx) * 0.05, 0.3); if (k <= 0) continue;
        const x = x0 + (i % nx) * dx + (Math.floor(i / nx) % 2) * 26 + rnd(i, 7) * 10, y = y0 + Math.floor(i / nx) * dy + rnd(i, 8) * 10;
        b += g(clover(i === four ? 4 : 3, i === four ? 22 : 19, { rot: i === four ? 0 : rnd(i, 9) * 120 }), { x, y, s: Math.max(back(k), 0.001) });
      }
      const fx = x0 + (four % nx) * dx + (Math.floor(four / nx) % 2) * 26 + rnd(four, 7) * 10, fy = y0 + Math.floor(four / nx) * dy + rnd(four, 8) * 10;
      const rk = prog(t, mid(2, 0.35), 0.4);
      b += g(`<circle r="${46 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: fx, y: fy, o: rk, s: Math.max(back(rk), 0.001) });
      b += pop(badge('よつば', { fill: CL.red, size: 40 }), t, mid(2, 0.4), fx, fy - 84);
      b += pop(text(0, 0, 'みつば およそ 5000ぼんに 1ぽん', { size: 64, w: 900, fill: C.ink, extra: `stroke="${CL.room}" stroke-width="14" paint-order="stroke"` }), t, mid(2, 0.45), 760, 150);
      b += pop(badge('…という みつもりが ある', { fill: C.muted, size: 34 }), t, mid(2, 0.8), 1620, 150);
      b += kidShow('S', t, 1760, 850, { s: 0.5, start: c2 + 1.0, n: 0, bubble: false });
      b += talkBubble('S', 1380, 740, 1716, 850 - KID_HEAD.S[2] * 0.5, 44);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. 四つ葉に関わる遺伝子
SCENES.push({
  id: 'gene',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const q = win(t, 0.3, c1 - 0.1, 0.3);
    if (q > 0) out += g(g(clover(4, 150, { stem: 300 }), { x: -120, y: -60 }) + text(260, -60, '？', { size: 240, w: 900, fill: C.ochre }) + text(0, 330, 'どうして よつばに なるの？', { size: 60, w: 900 }), { x: 960, y: 430, o: q });
    const aO = prog(t, c1, 0.4);
    if (aO > 0) {
      let a = pop(badge('アメリカ・ジョージアだいがくの チーム', { fill: C.blueUi, size: 42 }), t, c1 + 0.3, 1010, 150);
      // 左：遺伝子の目印 → 四つ葉
      const mk = prog(t, mid(1, 0.6), 0.4);
      let p = card(860, 520) + g(dnaPic(1.7, mk, t * 0.6), { x: -250, y: -30 });
      p += g(arrow2(-140, -30, 20, -30, C.ochre, 16), { o: prog(t, mid(1, 0.75), 0.3) });
      p += g(clover(4, 100, { stem: 170 }), { x: 220, y: -60, o: prog(t, mid(1, 0.8), 0.4) });
      p += text(0, 206, 'よつばに かかわる「いでんしの めじるし」', { size: fit('よつばに かかわる「いでんしの めじるし」', 780, 40, 900), w: 900, fill: CL.dnaDk });
      a += pop(p, t, c1 + 0.8, 510, 500);
      if (mk > 0) a += g(`<path d="M 300 420 L 350 320" stroke="${CL.red}" stroke-width="6" stroke-linecap="round"/>` + g(badge('めじるし', { fill: CL.red, size: 36 }), { x: 370, y: 290 }), { o: mk });
      // 右上：遺伝子とは
      let d = card(880, 220) + g(dnaPic(0.62, 0, t * 0.6), { x: -370 }) + text(-310, -40, 'いでんし', { size: 46, w: 900, anchor: 'start', fill: CL.dnaDk }) + text(-310, 30, '＝ うまれつきの せいしつを きめる もの', { size: 36, w: 900, anchor: 'start' });
      a += pop(d, t, c2 + 0.3, 1420, 350);
      // 右下：赤い色をつける遺伝子
      let r = card(880, 280) + g(dnaPic(0.8, 1, t * 0.6), { x: -350 }) + g(arrow2(-290, 0, -210, 0, C.ochre, 12)) + g(clover(3, 70, { red: 1 }), { x: -110, y: 10 });
      r += text(0, -30, 'はに あかい いろを', { size: 38, w: 900, anchor: 'start' }) + text(0, 30, 'つける いでんしも', { size: 38, w: 900, anchor: 'start' });
      a += pop(r, t, c3 + 0.3, 1420, 630);
      out += g(a, { o: aO });
    }
    return out;
  },
});

// 5. 遺伝子があっても、まわりが合わないと出ない
function condCard(t, ok, grow) {
  // ok: 日の長さ・温度が合うか。grow: 0〜1 で芽がのびる
  let p = card(780, 560);
  p += g(sunPic(0.8, ok ? t : 0), { x: -230, y: -170, o: ok ? 1 : 0.45 }) + text(-230, -84, 'ひの ながさ', { size: 30, w: 900 });
  p += g(thermoPic(0.8, ok ? 0.62 : 0.25), { x: -60, y: -180 }) + text(-60, -84, 'おんど', { size: 30, w: 900 });
  p += g(ok ? oIcon(1.3) : xIcon(1.3), { x: 150, y: -170 }) + text(204, -168, ok ? 'あう' : 'あわない', { size: 40, w: 900, anchor: 'start', fill: ok ? C.accent : C.red });
  p += `<line x1="-330" y1="-50" x2="330" y2="-50" stroke="#e3dcc8" stroke-width="5" stroke-dasharray="10 10"/>`;
  p += `<ellipse cx="60" cy="236" rx="210" ry="22" fill="${CL.grass}"/>`;
  if (grow > 0) p += g(clover(ok ? 4 : 3, 78, { stem: 150, open: eo(grow) }), { x: 60, y: lerp(210, 84, eo(grow)), s: 0.4 + 0.6 * eo(grow) });
  p += g(dnaPic(0.5, 1), { x: -270, y: 110 }) + text(-270, 196, 'よつばの', { size: 26, w: 900, fill: CL.dnaDk }) + text(-270, 230, 'いでんし', { size: 26, w: 900, fill: CL.dnaDk });
  return p;
}
SCENES.push({
  id: 'weather',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(text(0, 0, 'よつばの いでんしを もって いても…', { size: 54, w: 900 }), t, c0 + 0.3, 1010, 140);
      a += pop(condCard(t, false, prog(t, mid(0, 0.45), 1.6)), t, c0 + 0.8, 520, 490);
      a += pop(badge('よつばが でない', { fill: C.redUi, size: 42 }), t, mid(1, 0.2), 520, 806);
      a += pop(condCard(t, true, prog(t, mid(1, 0.55), 1.6)), t, mid(1, 0.4), 1400, 490);
      a += pop(badge('よつばが でる', { fill: C.accent, size: 42 }), t, mid(1, 0.8), 1400, 806);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const Y = 440;
      let b = pop(card(460, 400) + g(dnaPic(1.1, 1, t * 0.6), { y: -40 }) + text(0, 146, 'うまれつきの せいしつ', { size: 34, w: 900, fill: CL.dnaDk }), t, c2 + 0.2, 360, Y);
      b += pop(text(0, 0, '＋', { size: 110, w: 900, fill: C.ochre }), t, mid(2, 0.3), 690, Y);
      b += pop(card(460, 400) + g(sunPic(0.9, t), { x: -80, y: -50 }) + g(thermoPic(0.9, 0.62), { x: 100, y: -56 }) + text(0, 146, 'まわりの ようす', { size: 36, w: 900, fill: C.ochre }), t, mid(2, 0.35), 1020, Y);
      b += g(arrow2(1290, Y, 1420, Y, C.ochre, 18), { o: prog(t, mid(2, 0.6), 0.3) });
      b += pop(g(clover(4, 110, { stem: 190 }), { y: -50 }), t, mid(2, 0.65), 1640, Y);
      b += pop(badge('りょうほうが そろう ひつようが あるらしい', { fill: C.accent, size: 46 }), t, mid(2, 0.7), 1010, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 組み合わせは、まだなぞ
SCENES.push({
  id: 'mystery',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const Y = 350;
    out += pop(g(dnaPic(0.9, 1, t * 0.6), { y: -20 }) + text(0, 130, 'うまれつき', { size: 34, w: 900, fill: CL.dnaDk }), t, 0.3, 330, Y);
    out += pop(text(0, 0, '＋', { size: 90, w: 900, fill: C.ochre }), t, 0.5, 520, Y);
    out += pop(g(sunPic(0.7, t), { x: -60, y: -30 }) + g(thermoPic(0.7, 0.62), { x: 70, y: -34 }) + text(0, 130, 'まわりの ようす', { size: 34, w: 900, fill: C.ochre }), t, 0.7, 740, Y);
    out += g(arrow2(900, Y, 1000, Y, C.ochre, 16) + arrow2(1340, Y, 1440, Y, C.ochre, 16), { o: prog(t, c0 + 0.4, 0.3) });
    const wob = Math.sin(t * 2.4) * 4;
    out += pop(`<rect x="-130" y="-130" width="260" height="260" rx="40" fill="#fff" stroke="${C.ochre}" stroke-width="10" stroke-dasharray="26 18"/>` + g(text(0, 8, '？', { size: 190, w: 900, fill: C.ochre }), { r: wob, s: 1 + 0.05 * Math.sin(t * 4) }), t, c0 + 0.6, 1170, Y);
    out += pop(g(clover(4, 90, { stem: 160 }), { y: -40 }), t, c0 + 1.0, 1600, Y);
    out += pop(text(0, 0, 'どう くみあわさるの？', { size: 50, w: 900 }), t, c0 + 1.2, 1170, 150);
    out += pop(badge('まだ わかって いない', { fill: C.redUi, size: 60, pad: 50 }), t, c1 + 0.6, 1100, 690);
    out += kidShow('B', t, 250, 850, { s: 0.52, start: c1, n: 0, size: 44 });
    return out;
  },
});

// 7. 5枚、6枚、8枚、63枚
SCENES.push({
  id: 'more',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(text(0, 0, 'もっと おおい ことも', { size: 58, w: 900 }), t, c0 + 0.2, 1010, 150);
      [[5, 'ごまい', 0.3], [6, 'ろくまい', 0.48], [8, 'はちまい', 0.75]].forEach(([n, s, f], i) => {
        a += pop(card(500, 520) + g(clover(n, n === 8 ? 96 : 108, { stem: 0, col: CL.four }), { y: -50 }) + text(0, 190, s, { size: 60, w: 900, fill: CL.leafDk }), t, mid(0, f) - 0.3, 400 + i * 560, 490);
      });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(card(820, 640) + g(manyClover(86, t), { y: -40, r: Math.sin(t * 0.8) * 3 }) + text(0, 266, '63まい', { size: 84, w: 900, fill: CL.red }), t, c1 - 0.1, 500, 480);
      b += pop(badge('ギネス せかいきろく（2024ねん）', { fill: C.ochre, size: 44 }), t, mid(1, 0.55), 1400, 210);
      b += pop(text(0, 0, 'とちぎけんの ひとが そだてた', { size: 40, w: 900, fill: C.muted }), t, mid(1, 0.2), 1400, 300);
      // 手で受粉
      const sw = Math.sin(t * 1.6);
      let p = card(860, 330) + g(flowerPic(0.9), { x: -340, y: -60 }) + g(flowerPic(0.9), { x: -120, y: -60 });
      p += g(`<rect x="-7" y="-10" width="14" height="110" rx="6" fill="#c99a5b" stroke="#8a6a3a" stroke-width="3"/><path d="M -9 -8 Q 0 -44 9 -8 Z" fill="#f6e3a0" stroke="#c9a94a" stroke-width="3"/>`, { x: -230 + sw * 100, y: -84 - Math.abs(Math.cos(t * 1.6)) * 26, r: 160 + sw * 12 });
      p += text(0, -50, 'はの おおい', { size: 36, w: 900, anchor: 'start' }) + text(0, 0, 'クローバーどうしを', { size: 36, w: 900, anchor: 'start' }) + text(0, 50, 'てで じゅふん', { size: 36, w: 900, anchor: 'start', fill: C.accent });
      p += text(0, 112, '2012ねんから', { size: 34, w: 900, anchor: 'start', fill: C.muted });
      b += pop(p, t, c2 + 0.3, 1400, 520);
      b += pop(badge('それまでの きろくは 56まい', { fill: C.blueUi, size: 42 }), t, c3 + 0.3, 1400, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -560, L1 = 'うまれつきと、まわりの ようすの、', L2 = 'りょうほうが そろわないと でないから', sz = Math.min(fit(L1, 1040, 46, 900), fit(L2, 1040, 46, 900));
      let a = pop(card(1300, 190) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, -30, L1, { size: sz, w: 900, anchor: 'start' }) + text(NX + 96, 34, L2, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const Y = 630;
      a += pop(g(dnaPic(0.8, 1, t * 0.6), { y: -20 }) + text(0, 104, 'うまれつき', { size: 36, w: 900, fill: CL.dnaDk }), t, 2.4, 480, Y);
      a += pop(text(0, 0, '＋', { size: 80, w: 900, fill: C.ochre }), t, 2.9, 660, Y);
      a += pop(g(sunPic(0.62, t), { x: -56, y: -28 }) + g(thermoPic(0.62, 0.62), { x: 60, y: -32 }) + text(0, 104, 'まわりの ようす', { size: 36, w: 900, fill: C.ochre }), t, 3.3, 880, Y);
      a += g(arrow2(1060, Y, 1220, Y, C.ochre, 16), { o: prog(t, 4.0, 0.4) });
      a += pop(g(clover(4, 80, { stem: 130 }), { y: -50 }) + text(0, 124, 'よつば', { size: 40, w: 900, fill: CL.leafDk }), t, 4.6, 1400, Y - 10);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const cam = `<rect x="-30" y="-18" width="60" height="42" rx="8" fill="${C.blueUi}"/><rect x="-12" y="-28" width="24" height="14" rx="4" fill="${C.blueUi}"/><circle cx="0" cy="3" r="12" fill="#fff"/><circle cx="0" cy="3" r="6" fill="${C.blueUi}"/>`;
      const items = [
        [g(clover(4, 22, {})), 'はらっぱで、よつばを さがして みよう', C.ink, cue(1)],
        [numDot('3', 0, 0, 1), 'はが なんまいか、ゆびで そっと さわって かぞえる', C.ink, cue(2)],
        [cam, 'みつけたら、しゃしんを とるのも いいね', C.ink, cue(3)],
        [g(warnIcon, { s: 0.62 }), 'こうえんの きまりを まもって、たくさん つまない', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1000, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 320 + i * 120); });
      const PX = 1590, PY = 500;
      // 原っぱでさがす
      const p1 = win(t, cue(1) + 0.3, cue(2) - 0.1, 0.3);
      if (p1 > 0) {
        let p = card(540, 500, { fill: CL.room }) + `<ellipse cx="0" cy="150" rx="230" ry="60" fill="${CL.grass}"/>`;
        for (let i = 0; i < 11; i++) p += g(clover(i === 7 ? 4 : 3, 30, { stem: 50, rot: i === 7 ? 0 : rnd(i, 5) * 120 }), { x: -180 + (i % 4) * 106 + (Math.floor(i / 4) % 2) * 44, y: -130 + Math.floor(i / 4) * 110 });
        const sx = -150 + ((t * 90) % 360), sy = -90 + Math.sin(t * 1.3) * 90;
        p += g(lensIcon(), { x: sx, y: sy, s: 0.62 });
        b += g(p, { x: PX, y: PY, o: p1 });
      }
      // かぞえる
      const p2 = win(t, cue(2) + 0.1, cue(3) - 0.1, 0.3);
      if (p2 > 0) {
        const k = Math.floor(((t - cue(2)) * 1.1) % 4 + 4) % 4, [fx, fy] = leafPos(4, k, 110);
        let p = card(540, 500, { fill: CL.room }) + g(clover(4, 110, { stem: 180 }), { y: -40 });
        for (let i = 0; i <= k; i++) { const [px, py] = leafPos(4, i, 110); p += numDot(i + 1, px, py - 40, 1, C.red); }
        p += `<g transform="translate(${F1(fx + 44)} ${F1(fy - 40 + 50)}) rotate(-40)"><rect x="-20" y="0" width="40" height="150" rx="20" fill="${CH.skin}" stroke="#d9a98a" stroke-width="5"/><rect x="-11" y="6" width="22" height="18" rx="8" fill="#fbeee6"/></g>`;
        b += g(p, { x: PX, y: PY, o: p2 });
      }
      // しゃしん／つまない
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) {
        const fl = win(t, cue(3) + 1.0, cue(3) + 1.5, 0.15);
        let p = card(540, 500, { fill: CL.room }) + g(clover(4, 100, { stem: 170 }), { y: -50 });
        p += `<path d="M -190 -170 L -190 -210 L -150 -210 M 150 -210 L 190 -210 L 190 -170 M 190 110 L 190 150 L 150 150 M -150 150 L -190 150 L -190 110" fill="none" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/>`;
        p += `<rect x="-270" y="-250" width="540" height="500" rx="28" fill="#fff" opacity="${fl * 0.8}"/>`;
        p += g(text(0, 0, 'カシャ', { size: 46, w: 900, fill: C.blueUi }), { x: 150, y: 200, o: win(t, cue(3) + 1.0, cue(4), 0.3) });
        b += g(p, { x: PX, y: PY, o: p3 });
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
    out += g(text(0, 0, 'サイトの「よつばの クローバーは、どうして なかなか みつからないの？」へ ／ 出典は 概要欄に', { size: 28, w: 700, fill: '#d9e6dc' }), { x: 1080, y: 778, o: prog(t, 2.0, 0.5) });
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
