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
const TOPIC = 'き';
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
// みのまわり図鑑 動画「きが おおきく なると、ひくい えだも たかく なるの？」の場面
// 絵は cue(k)（その場面の k 番目の行が始まる秒）に合わせて動く。

const TR = { bark: '#8a5a34', barkD: '#5f3c20', inner: '#b98a5a', wood: '#ecd09a', ringC: '#c9a25e', leaf: '#4f9a52', leafD: '#3a7d40', leafL: '#79b96a', dead: '#9a8468', sky: '#e3f2f8', grass: '#b9d48f', grassD: '#9cc070', soil: '#8b6b4a', camb: '#8ccf3f', panel: '#f3ead6' };
// 木の形（k: 0=去年、1=今年。大きくなっても、枝の付け根の高さ bh は変わらない）
const BH = 235;
const tgeo = (k, fat = 1) => { const H = lerp(480, 720, k), R = lerp(80, 150, k); return { H, R, w: lerp(30, 62, k) * fat, bl: lerp(120, 170, k), cyo: H - 1.47 * R }; };
const trunkHalf = (k, h, fat = 1) => { const q = tgeo(k, fat); return lerp(q.w / 2, q.w * 0.28, h / q.cyo); };
function treeFig(x, gy, k, { fat = 1, dead = 0, leafFall = 0, noBranch = false, sway = 0 } = {}) {
  const { H, R, w, bl, cyo } = tgeo(k, fat), cy = gy - cyo;
  let s = '';
  if (!noBranch) {
    const bx = x + bl, by = gy - BH - bl * 0.42 + sway;
    s += `<path d="M ${x} ${gy - BH} Q ${x + bl * 0.5} ${gy - BH - 10} ${bx} ${by}" fill="none" stroke="${mix(TR.bark, TR.dead, dead * 0.6)}" stroke-width="${lerp(12, 18, k)}" stroke-linecap="round"/>`;
    if (leafFall < 1) s += `<g opacity="${1 - leafFall}"><circle cx="${bx - 30}" cy="${by + 4}" r="${lerp(28, 36, k)}" fill="${mix(TR.leafD, TR.dead, dead)}"/><circle cx="${bx + 6}" cy="${by - 14}" r="${lerp(40, 52, k)}" fill="${mix(TR.leaf, '#b39a6e', dead)}"/></g>`;
  }
  s += `<path d="M ${x - w / 2} ${gy} L ${x - w * 0.28} ${cy} L ${x + w * 0.28} ${cy} L ${x + w / 2} ${gy} Z" fill="${TR.bark}"/>`;
  [[-0.75, 0.2, 0.8, TR.leafD], [0.75, 0.2, 0.8, TR.leafD], [0, 0.35, 0.85, TR.leaf], [0, -0.25, 1, TR.leaf], [-0.35, -0.75, 0.72, TR.leafL], [0.4, -0.7, 0.7, TR.leaf]].forEach(([dx, dy, r, c]) => { s += `<circle cx="${x + dx * R}" cy="${cy + dy * R}" r="${R * r}" fill="${c}"/>`; });
  return s;
}
const park = (gy, soil = false) => `<rect width="1920" height="1080" fill="${TR.sky}"/>` + cloud(300, 210, 1.0) + cloud(1560, 150, 0.8) +
  `<rect y="${gy - 14}" width="1920" height="${1094 - gy}" fill="${soil ? TR.soil : TR.grass}"/>` + (soil ? `<rect y="${gy - 14}" width="1920" height="26" fill="${TR.grassD}"/>` : `<rect y="${gy - 14}" width="1920" height="10" fill="${TR.grassD}"/>`);
const dot = (x, y, r = 15) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.red}"/>`;
const dash = (x0, y0, x1, y1, col = C.red, w = 6) => `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="${w}" stroke-dasharray="18 12" stroke-linecap="round"/>`;
const arrowV = (x, y, len, up, col) => `<g transform="translate(${x} ${y}) scale(1 ${up ? -1 : 1})"><path d="M 0 0 L 0 ${len} M -22 ${len - 26} L 0 ${len} L 22 ${len - 26}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const arrowH = (x, y, len, right, col) => `<g transform="translate(${x} ${y}) rotate(${right ? -90 : 90})"><path d="M 0 0 L 0 ${len} M -20 ${len - 24} L 0 ${len} L 20 ${len - 24}" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const glow = (x, y, t, r = 13) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#ffd23a" opacity="${0.3 + 0.15 * Math.sin(t * 6)}"/><circle cx="${x}" cy="${y}" r="${r + Math.sin(t * 6) * 2}" fill="#ffd23a" stroke="#fff" stroke-width="4"/>`;
// 幹の輪切り
function discFig(cx, cy, R, { rings = [], hi = 0, t = 0 } = {}) {
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${TR.barkD}"/><circle cx="${cx}" cy="${cy}" r="${R - 14}" fill="${TR.inner}"/><circle cx="${cx}" cy="${cy}" r="${R - 24}" fill="${TR.camb}"/><circle cx="${cx}" cy="${cy}" r="${R - 31}" fill="${TR.wood}"/>`;
  rings.forEach(r => { if (r < R - 36) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${TR.ringC}" stroke-width="5"/>`; });
  s += `<circle cx="${cx}" cy="${cy}" r="14" fill="${TR.ringC}"/>`;
  if (hi > 0) s += `<circle cx="${cx}" cy="${cy}" r="${R - 27.5}" fill="none" stroke="#e6ff6a" stroke-width="${7 + hi * 7}" opacity="${hi * (0.65 + 0.35 * Math.sin(t * 7))}"/>`;
  return s;
}

// 1. つかみ：木は高くなったのに、枝は？
SCENES.push({
  id: 'hook',
  draw(t) {
    const GY = 820, X = 860;
    let out = park(GY);
    const tm = lerp(cue(1), cueE(1), 0.52);
    const k = t < cue(1) - 0.4 ? lerp(-0.4, 0, eio(prog(t, cue(0) + 1.0, 2.6))) : eio(prog(t, tm, 1.6));
    out += treeFig(X, GY, k);
    const q = tgeo(k);
    // きょねん／ことし
    out += pop(badge('きょねん', { fill: C.blueUi, size: 50, pad: 40 }), t, cue(1) - 0.1, 1520, 250, { end: tm });
    out += pop(badge('ことし', { fill: C.redUi, size: 50, pad: 40 }), t, tm + 0.3, 1520, 250);
    // 枝の付け根の しるし
    const mO = prog(t, cue(1) + 0.4, 0.4);
    const ks = lerp(0.5, 0.56, eio(prog(t, tm, 1.6)));
    out += kidShow('S', t, 1200, GY, { s: ks, start: cue(1) - 0.3, n: 0, side: 'right' });
    if (mO > 0) out += g(dash(X, GY - BH, 1290, GY - BH) + dot(X, GY - BH), { o: mO });
    out += pop(badge('あたまの すぐ うえ', { fill: C.ink, size: 38 }), t, cue(1) + 1.2, 1500, GY - BH - 60, { end: tm });
    out += pop(badge('おでこと おなじ', { fill: C.ink, size: 38 }), t, tm + 1.8, 1500, GY - BH - 60, { end: cue(2) - 0.2 });
    // てっぺんは 高くなった
    const aO = prog(t, tm + 1.0, 0.4);
    if (aO > 0) out += g(dash(X - 330, GY - 480, X - 60, GY - 480, C.blueUi) + arrowV(X - 300, GY - 480, 210, true, C.blueUi) + g(badge('てっぺんは たかく', { fill: C.blueUi, size: 36 }), { x: X - 400, y: GY - 590 }), { o: aO });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.accent}">き</tspan>が おおきく なると、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ひくい <tspan fill="${C.redUi}">えだ</tspan>も たかく なるの？</text>`, { x: 960, y: 610, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(treeFig(0, 0, 0.3), { s: 0.26 }) + dot(0, -BH * 0.26, 9), t, t0 + 1.8, 960, 880);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'えだは どう なると 思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'きと いっしょに、うえへ あがる'], ['②', 'だんだん したへ さがる'], ['③', 'たかさは、ほとんど かわらない']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.62)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1600, y: 210, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 長さを足すのは、先っぽ
SCENES.push({
  id: 'tip',
  draw(t) {
    const D = sceneDur(NOW.i), GY = 600, X = 600, SC = 0.62;
    let out = park(GY, true) + topBadge();
    const k = lerp(0.1, 0.9, prog(t, cue(0) + 0.8, D - 2.5)), q = tgeo(k), rk = 0.55 + 0.45 * k;
    // 根
    const roots = [[-200, 150], [30, 215], [215, 135]];
    roots.forEach(([dx, dy]) => { out += `<path d="M ${X} ${GY - 6} Q ${X + dx * rk * 0.3} ${GY + dy * rk * 0.75} ${X + dx * rk} ${GY + dy * rk}" fill="none" stroke="${TR.barkD}" stroke-width="13" stroke-linecap="round"/>`; });
    out += g(treeFig(0, 0, k), { x: X, y: GY, s: SC });
    // 先っぽの しるし
    const gO = prog(t, cue(0) + 1.2, 0.5);
    if (gO > 0) {
      let gl = glow(X, GY - q.H * SC, t) + glow(X - 1.2 * q.R * SC, GY - (q.cyo - 0.2 * q.R) * SC - 0.75 * q.R * SC, t + 1) + glow(X + 1.2 * q.R * SC, GY - (q.cyo - 0.2 * q.R) * SC - 0.75 * q.R * SC, t + 2) +
        glow(X + (q.bl + 44) * SC, GY - (BH + q.bl * 0.42 + 40) * SC, t + 3);
      roots.forEach(([dx, dy], i) => { gl += glow(X + dx * rk, GY + dy * rk, t + i, 11); });
      out += g(gl, { o: gO });
    }
    out += pop(badge('えだの さきっぽ', { fill: C.accent, size: 40 }), t, cue(0) + 1.6, 250, 250);
    out += pop(badge('ねの さきっぽ', { fill: C.ochre, size: 40 }), t, cue(0) + 2.8, 240, 700);
    out += pop(badge('さきっぽで のびる', { fill: C.redUi, size: 48, pad: 40 }), t, cue(0) + 3.6, 800, 110, { end: cue(2) + 1.8 });
    // 先っぽを 大きくして見る
    const iO = prog(t, cue(1) - 0.3, 0.5), CX = 1400, CY = 440, IR = 235;
    if (iO > 0) {
      const n = lerp(3, 7, prog(t, cue(1) + 0.4, cueE(2) - cue(1) - 1.0)), base = CY + 205;
      let c = `<circle cx="${CX}" cy="${CY}" r="${IR}" fill="#eef6e4"/>`;
      for (let i = 0; i < Math.ceil(n); i++) {
        const o = clamp(n - i), nw = i >= n - 2;
        for (let j = -1; j <= 1; j++) c += `<rect x="${CX + j * 60 - 27}" y="${base - (i + 1) * 46 + 3}" width="54" height="40" rx="11" fill="${nw ? '#ffe27a' : '#c5e6a6'}" stroke="${nw ? '#d9a520' : TR.leafD}" stroke-width="4" opacity="${o}"/>`;
      }
      const yT = base - n * 46;
      c += `<path d="M ${CX - 92} ${yT} Q ${CX - 92} ${yT - 86} ${CX} ${yT - 96} Q ${CX + 92} ${yT - 86} ${CX + 92} ${yT} Z" fill="${TR.leafL}" stroke="${TR.leafD}" stroke-width="5"/>`;
      c += glow(CX, yT - 44, t, 15);
      out += g(dash(X + 20, GY - q.H * SC, CX - IR + 6, CY - 60, C.ochre, 5), { o: iO });
      out += g(`<clipPath id="tipc"><circle cx="${CX}" cy="${CY}" r="${IR}"/></clipPath><g clip-path="url(#tipc)">${c}</g><circle cx="${CX}" cy="${CY}" r="${IR}" fill="none" stroke="${C.ochre}" stroke-width="10"/>`, { o: iO });
      out += pop(badge('あたらしい さいぼう', { fill: C.ochre, size: 40 }), t, cue(1) + 1.4, CX, CY + IR + 60);
      out += pop(badge('せいちょうてん', { fill: C.accent, size: 56, pad: 48 }), t, cue(2) + 2.2, CX, 110);
    }
    return out;
  },
});

// 4. 幹に打った釘は、上がらない
SCENES.push({
  id: 'nail',
  draw(t) {
    const GY = 820, X = 760, NH = 130;
    let out = park(GY) + topBadge();
    const k = lerp(0.1, 1, eio(prog(t, cue(1) + 0.3, 3.6)));
    const wrap = prog(t, cue(5) + 0.6, 4.0), fat = 1 + 0.22 * eio(wrap);
    // 釘（幹のうしろに描く。幹が太ると かくれていく）
    const nO = prog(t, cue(0) + 1.8, 0.15), sx0 = X - trunkHalf(0.1, NH), sx = X - trunkHalf(k, NH, fat);
    const nx = sx0 - 40 * (1 - eo(prog(t, cue(0) + 1.8, 0.2))) ;
    if (nO > 0) out += g(`<rect x="${nx - 52}" y="${GY - NH - 7}" width="80" height="14" rx="4" fill="#8c9096"/><rect x="${nx - 64}" y="${GY - NH - 24}" width="14" height="48" rx="5" fill="#6d7178"/>`, { o: nO });
    out += treeFig(X, GY, k, { fat });
    if (wrap > 0) out += `<ellipse cx="${sx + 4}" cy="${GY - NH}" rx="${6 + 62 * eio(wrap)}" ry="${10 + 32 * eio(wrap)}" fill="${TR.bark}"/><path d="M ${sx - 24 - 30 * eio(wrap)} ${GY - NH} q 14 -8 28 0" fill="none" stroke="${TR.barkD}" stroke-width="4" opacity="${eio(wrap)}"/>`;
    // 釘の高さ
    const lO = prog(t, cue(0) + 2.4, 0.4);
    if (lO > 0) out += g(dash(250, GY - NH, sx0 - 76, GY - NH) + g(badge('くぎの たかさ', { fill: C.redUi, size: 36 }), { x: 300, y: GY - NH - 52 }), { o: lO });
    out += pop(`<path d="M 0 -34 L 38 30 L -38 30 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 10, '!', { size: 40, w: 900 }) + text(56, 4, 'ほんものの きには うたないでね', { size: 34, w: 900, anchor: 'start', fill: C.red }), t, cue(0) + 2.2, 1200, 60);
    out += pop(badge('くぎは あがらない', { fill: C.redUi, size: 50, pad: 40 }), t, cue(1) + 2.8, 1330, 230, { end: cue(2) - 0.2 });
    // 下から 押し上げるのでは ない
    const pO = win(t, cue(2) + 1.0, cue(3) - 0.2, 0.3);
    if (pO > 0) out += g(arrowV(X - 130, GY - 20, 170, true, C.muted) + arrowV(X + 130, GY - 20, 170, true, C.muted) + g(cross(X - 130, GY - 110, 0.5) + cross(X + 130, GY - 110, 0.5), { o: prog(t, cue(2) + 2.6, 0.3) }) +
      g(badge('したから おしあげて のびるのでは ない', { fill: C.ink, size: 40 }), { x: 1440, y: 330 }), { o: pO });
    // 枝の付け根も 同じ高さ
    const bO = prog(t, cue(3) + 0.8, 0.4);
    if (bO > 0) out += g(dash(X, GY - BH, 1480, GY - BH) + dot(X, GY - BH) + g(badge('えだの つけねも おなじ たかさ', { fill: C.redUi, size: 38 }), { x: 1190, y: GY - BH + 50 }), { o: bO * (1 - prog(t, cue(5) - 0.2, 0.4) * 0.0) });
    out += kidShow('B', t, 1640, GY, { s: 0.52, start: cue(3) + 1.6, n: 0, side: 'left' });
    out += pop(badge('きが くぎを つつみこむ', { fill: C.accent, size: 50, pad: 40 }), t, cue(5) + 2.4, 1330, 230);
    return out;
  },
});

// 5. 太さを足すのは、樹皮のすぐ下の「形成層」
SCENES.push({
  id: 'cambium',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${TR.panel}"/>` + topBadge();
    const sh = eio(prog(t, cue(3) - 0.4, 0.8)), CX = lerp(960, 620, sh), CY = 470;
    const gr = eio(prog(t, cue(2) + 1.6, cueE(2) - cue(2) - 1.4)), R = lerp(205, 275, gr);
    const hi = win(t, cue(1) + 1.6, cue(3) - 0.3, 0.4);
    out += pop(text(0, 0, 'みきは どこで ふとく なる？', { size: 60, w: 900 }), t, cue(0) + 0.3, 960, 150, { end: cue(1) - 0.2 });
    out += g(discFig(0, 0, R, { rings: [58, 98, 136, 170, 204, 238], hi, t }), { x: CX, y: CY, o: prog(t, 0.3, 0.4) });
    out += pop(badge('みきの わぎり', { fill: C.ink, size: 36 }), t, cue(0) + 1.2, CX, CY + R + 54, { end: cue(2) + 1.0 });
    // 名前
    const lab = (str, col, ang, rr, lx, ly, st) => {
      const o = win(t, st, cue(3) - 0.5, 0.3); if (o <= 0) return '';
      const a = ang * Math.PI / 180, px = CX + Math.cos(a) * rr, py = CY + Math.sin(a) * rr;
      return g(`<line x1="${lx}" y1="${ly}" x2="${px}" y2="${py}" stroke="${C.ink}" stroke-width="5"/><circle cx="${px}" cy="${py}" r="8" fill="${C.ink}"/>` + g(badge(str, { fill: col, size: 42 }), { x: lx, y: ly }), { o });
    };
    out += lab('じゅひ（きの かわ）', TR.barkD, 205, R - 7, CX - 520, CY - 190, cue(1) + 0.3);
    out += lab('けいせいそう', '#4f8a1c', 160, R - 27, CX - 540, CY + 60, cue(1) + 1.8);
    // 内がわにも 外がわにも 新しい層
    const aO = win(t, cue(2) + 0.6, cue(3) - 0.5, 0.3);
    if (aO > 0) {
      let a = '';
      [-35, 40, 115].forEach(d => { const r0 = R - 27, c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180), p = 10 + 8 * Math.sin(t * 5);
        a += `<g transform="translate(${CX + c * r0} ${CY + s * r0}) rotate(${d})"><path d="M ${14 + p} -16 L ${40 + p} 0 L ${14 + p} 16 Z" fill="${C.redUi}"/><path d="M ${-14 - p} -16 L ${-40 - p} 0 L ${-14 - p} 16 Z" fill="${C.blueUi}"/></g>`; });
      out += g(a, { o: aO });
    }
    out += pop(badge('うちがわにも そとがわにも あたらしい そう', { fill: C.accent, size: 42 }), t, cue(2) + 1.2, 1060, 110, { end: cue(3) - 0.3 });
    out += pop(badge('ねんねん ふとく なる', { fill: C.redUi, size: 42 }), t, cue(2) + 5.0, 1500, 480, { end: cue(3) - 0.3 });
    // 上にのびるのは先っぽ、横に太るのは樹皮の下
    const rO = prog(t, cue(3) + 0.3, 0.5);
    if (rO > 0) {
      const TX = 1440, TG = 730, SC = 0.6, q = tgeo(0.8);
      let r = g(treeFig(0, 0, 0.8), { x: TX, y: TG, s: SC });
      r += g(glow(TX, TG - q.H * SC, t) + arrowV(TX, TG - q.H * SC - 14, 80, true, C.redUi), { o: prog(t, cue(3) + 0.8, 0.4) });
      r += pop(badge('うえに のびる ＝ さきっぽ', { fill: C.redUi, size: 38 }), t, cue(3) + 1.0, TX, TG - q.H * SC - 140);
      const ho = prog(t, cue(3) + 3.6, 0.4);
      r += g(arrowH(TX - 26, TG - 80, 70, false, C.blueUi) + arrowH(TX + 26, TG - 80, 70, true, C.blueUi), { o: ho });
      r += pop(badge('よこに ふとる ＝ かわの した', { fill: C.blueUi, size: 38 }), t, cue(3) + 3.8, TX, TG + 60);
      out += g(r, { o: rO });
    }
    return out;
  },
});

// 6. 太った跡が、年輪になる
SCENES.push({
  id: 'ring',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${TR.panel}"/>` + topBadge();
    const CX = 660, CY = 470;
    const a0 = cue(0) + 0.6, a1 = Math.min(cue(0) + 3.2, cueE(0) - 2.2), w0 = a1 + 0.5;
    const y1 = eio(prog(t, a0, a1 - a0)), y2 = eio(prog(t, cue(1) + 0.3, 1.0)), y3 = eio(prog(t, cue(1) + 1.9, 1.0));
    const R = 175 + 34 * (y1 + y2 + y3);
    const rings = [50, 84, 118, 144];
    if (t > w0) rings.push(175 + 34 - 31); if (t > cue(1) + 1.6) rings.push(175 + 68 - 31); 
    const work = (t > a0 && t < a1) || (t > cue(1) + 0.3 && t < cue(1) + 1.3) || (t > cue(1) + 1.9 && t < cue(1) + 2.9);
    out += discFig(CX, CY, R, { rings, hi: work ? 1 : 0, t });
    // きせつ
    const summer = t < w0 || (t > cue(1) + 0.2 && t < cue(1) + 1.4) || (t > cue(1) + 1.8 && t < cue(1) + 3.0);
    const sun = `<circle r="46" fill="#ffc93a"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(d => `<line x1="0" y1="-62" x2="0" y2="-84" stroke="#ffc93a" stroke-width="12" stroke-linecap="round" transform="rotate(${d + t * 20})"/>`).join('');
    const snow = [0, 60, 120].map(d => `<line x1="0" y1="-62" x2="0" y2="62" stroke="#6fb2d8" stroke-width="12" stroke-linecap="round" transform="rotate(${d})"/>`).join('') + `<circle r="14" fill="#6fb2d8"/>`;
    const so = prog(t, cue(0) + 0.2, 0.4);
    out += g(card(740, 250) + g(summer ? sun : snow, { x: -250, y: 0 }) + text(-130, -42, summer ? 'はる〜なつの おわり' : 'ふゆ', { size: 42, w: 900, anchor: 'start' }) + text(-130, 36, summer ? 'はたらく' : 'やすむ', { size: 58, w: 900, anchor: 'start', fill: summer ? C.redUi : C.blueUi }), { x: 1400, y: 400, o: so });
    out += pop(badge('けいせいそう', { fill: '#4f8a1c', size: 40 }), t, cue(0) + 0.5, CX, 130, { end: cue(1) + 0.4 });
    out += pop(badge('ねんりん', { fill: C.ochre, size: 60, pad: 50 }), t, cue(1) + 1.2, 1380, 660);
    return out;
  },
});

// 7. 下の枝は、日かげで枯れていく
SCENES.push({
  id: 'shade',
  draw(t) {
    const GY = 820, X = 900, K = 1.15, q = tgeo(K);
    let out = park(GY) + topBadge();
    const dead = eio(prog(t, cue(1) + 2.6, 2.4)), fall = prog(t, cue(1) + 4.6, 1.6), cut = t > cue(3) + 1.2;
    // 太陽と かげ
    const sO = prog(t, cue(1) - 0.2, 0.6);
    out += sunDisc(1640, 190, 70, 0);
    const cb = GY - q.cyo + 1.2 * q.R;
    out += `<path d="M ${X - 1.5 * q.R} ${cb - 60} L ${X + 1.5 * q.R} ${cb - 60} L ${X + 1.5 * q.R - 200} ${GY - 14} L ${X - 1.5 * q.R - 200} ${GY - 14} Z" fill="#20303a" opacity="${0.16 * sO}"/>`;
    for (let i = 0; i < 4; i++) { const a = prog(t, cue(1) + i * 0.15, 0.5); out += `<line x1="${1560 - i * 8}" y1="${230 + i * 34}" x2="${lerp(1560, X + q.R * (1.35 - i * 0.12), a)}" y2="${lerp(230 + i * 34, GY - q.cyo - q.R * 0.5 + i * 70, a)}" stroke="#ffc93a" stroke-width="9" stroke-linecap="round" opacity="${0.8 * sO}"/>`; }
    out += treeFig(X, GY, K, { dead, leafFall: fall, noBranch: cut });
    // 落ちる葉
    if (fall > 0 && fall < 1) for (let i = 0; i < 5; i++) { const f = clamp(fall * 1.4 - i * 0.08); out += `<ellipse cx="${X + q.bl - 40 + i * 22 + Math.sin(f * 8 + i) * 16}" cy="${lerp(GY - BH - 70, GY - 20, f * f)}" rx="15" ry="9" fill="#b39a6e" transform="rotate(${f * 300 + i * 40} ${X + q.bl - 40 + i * 22} ${lerp(GY - BH - 70, GY - 20, f * f)})"/>`; }
    if (cut) out += `<circle cx="${X + trunkHalf(K, BH) - 4}" cy="${GY - BH}" r="13" fill="${TR.wood}" stroke="${TR.barkD}" stroke-width="4"/>`;
    else out += g(dot(X, GY - BH), { o: 1 - prog(t, cue(3) + 0.9, 0.3) });
    out += pop(badge('ひくい えだ', { fill: C.ink, size: 38 }), t, cue(0) + 0.8, X + 400, GY - BH - 40, { end: cue(1) - 0.2 });
    out += pop(badge('ひが あたらない', { fill: C.blueUi, size: 44 }), t, cue(1) + 1.4, 330, 420, { end: cue(3) - 0.2 });
    out += pop(badge('やがて かれる', { fill: C.ochre, size: 44 }), t, cue(1) + 4.2, 330, 510, { end: cue(3) - 0.2 });
    out += kidShow('S', t, 1500, GY, { s: 0.5, start: cue(1) + 0.6, n: 0, side: 'left' });
    // 切り口は 樹皮におおわれる
    const iO = prog(t, cue(3) + 1.8, 0.5), CX = 360, CY = 480, IR = 205;
    if (iO > 0) {
      const cl = eio(prog(t, cue(3) + 4.4, Math.max(2, cueE(3) - cue(3) - 5.4)));
      let c = `<rect x="${CX - IR}" y="${CY - IR}" width="${IR * 2}" height="${IR * 2}" fill="${TR.bark}"/>`;
      for (let i = 0; i < 7; i++) c += `<path d="M ${CX - 180 + i * 60} ${CY - IR} q ${i % 2 ? 14 : -14} ${IR} 0 ${IR * 2}" fill="none" stroke="${TR.barkD}" stroke-width="5" opacity="0.5"/>`;
      c += `<circle cx="${CX}" cy="${CY}" r="96" fill="#a06c40" stroke="${TR.barkD}" stroke-width="6"/>`;
      const wr = lerp(78, 14, cl);
      c += `<circle cx="${CX}" cy="${CY}" r="${wr}" fill="${TR.wood}"/>` + (wr > 50 ? `<circle cx="${CX}" cy="${CY}" r="${wr - 28}" fill="none" stroke="${TR.ringC}" stroke-width="4"/>` : '') + (wr > 26 ? `<circle cx="${CX}" cy="${CY}" r="8" fill="${TR.ringC}"/>` : '');
      [0, 90, 180, 270].forEach(d => { c += `<g transform="translate(${CX} ${CY}) rotate(${d + 45})" opacity="${win(t, cue(3) + 4.2, cueE(3), 0.3)}"><path d="M 0 ${-wr - 46} L 0 ${-wr - 12} M -11 ${-wr - 26} L 0 ${-wr - 12} L 11 ${-wr - 26}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`; });
      out += g(dash(CX + IR - 10, CY + 80, X + trunkHalf(K, BH) - 20, GY - BH, C.ochre, 5) + `<clipPath id="cutc"><circle cx="${CX}" cy="${CY}" r="${IR}"/></clipPath><g clip-path="url(#cutc)">${c}</g><circle cx="${CX}" cy="${CY}" r="${IR}" fill="none" stroke="${C.ochre}" stroke-width="10"/>`, { o: iO });
      out += pop(badge('きりくち', { fill: C.ink, size: 38 }), t, cue(3) + 2.4, CX, CY - IR - 44, { end: cue(3) + 6 });
      out += pop(badge('1〜2ねんで じゅひに おおわれる', { fill: C.accent, size: 40 }), t, cue(3) + 6.2, CX + 40, CY + IR + 56);
    }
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
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-440, 2, 'えだの たかさは、ほとんど かわらない', { size: 54, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['のびるのは さきっぽ', C.redUi], ['ふとるのは かわの した', C.blueUi], ['つけねは そのまま', C.accent]], t, 960, 660, { start: 2.4, step: 0.8 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 330, 190);
      // 同じ場所からとった 2まいの写真
      const photo = (id, px, k, label, st) => {
        const W = 400, Hh = 500, gy = 200, sc = 0.52, q = tgeo(k);
        let p = `<rect x="${-W / 2}" y="${-Hh / 2}" width="${W}" height="${Hh}" fill="${TR.sky}"/>`;
        for (let i = 0; i < 6; i++) p += `<rect x="${-W / 2}" y="${gy - 60 - i * 62}" width="${W}" height="54" fill="${i % 2 ? '#e8d7b4' : '#dcc79d'}"/><line x1="${-W / 2}" y1="${gy - 60 - i * 62}" x2="${W / 2}" y2="${gy - 60 - i * 62}" stroke="#b79f73" stroke-width="3"/>`;
        p += `<rect x="${-W / 2}" y="${gy - 6}" width="${W}" height="${Hh / 2 - gy + 6}" fill="${TR.grass}"/>`;
        p += g(treeFig(0, 0, k, { sway: cue(3) < 1e8 && t > cue(3) ? Math.sin(t * 3) * 14 * win(t, cue(3), cueE(3) + 0.5, 0.4) : 0 }), { x: -30, y: gy, s: sc });
        const dy = gy - BH * sc, ty = gy - q.H * sc;
        p += g(dash(-W / 2, dy, W / 2, dy, C.red, 5), { o: prog(t, cue(2) + 2.0, 0.4) }) + g(dot(-30, dy, 11), { o: prog(t, cue(2) + 1.6, 0.3) });
        p += g(dash(-W / 2, ty, W / 2, ty, C.blueUi, 5) + `<path d="M -30 ${ty} l -14 -22 l 28 0 Z" fill="${C.blueUi}"/>`, { o: prog(t, cue(2) + 4.2, 0.4) });
        const pr = win(t, cue(3) + 2.6, cueE(3) + 0.6, 0.3);
        if (pr > 0) p += `<circle cx="-30" cy="${dy}" r="${26 + Math.sin(t * 6) * 5}" fill="none" stroke="${C.red}" stroke-width="6" opacity="${pr}"/>`;
        return pop(`<rect x="${-W / 2 - 12}" y="${-Hh / 2 - 12}" width="${W + 24}" height="${Hh + 24}" rx="10" fill="#fff" filter="url(#shadow)"/><clipPath id="${id}"><rect x="${-W / 2}" y="${-Hh / 2}" width="${W}" height="${Hh}"/></clipPath><g clip-path="url(#${id})">${p}</g>` + g(badge(label, { fill: k ? C.redUi : C.blueUi, size: 36 }), { x: 0, y: -Hh / 2 - 12 }), t, st, px, 520);
      };
      b += photo('ph0', 300, 0, 'まえ', cue(1) + 0.8) + photo('ph1', 780, 1, 'いま', cue(1) + 1.4);
      b += pop(badge('つけねは おなじ', { fill: C.red, size: 34 }), t, cue(2) + 2.6, 540, 566);
      b += pop(badge('てっぺんは ちがう', { fill: C.blueUi, size: 30 }), t, cue(2) + 4.8, 520, 312);
      const items = [
        [`<rect x="-44" y="-30" width="88" height="64" rx="12" fill="${C.blueUi}"/><rect x="-18" y="-44" width="36" height="18" rx="5" fill="${C.blueUi}"/><circle cy="2" r="19" fill="#fff"/>`, 'おなじ ばしょから とった しゃしん', C.ink, cue(1) + 0.6],
        [`<rect x="-44" y="-36" width="88" height="20" fill="#dcc79d" stroke="#b79f73" stroke-width="3"/><rect x="-44" y="-10" width="88" height="20" fill="#e8d7b4" stroke="#b79f73" stroke-width="3"/><rect x="-44" y="16" width="88" height="20" fill="#dcc79d" stroke="#b79f73" stroke-width="3"/>`, 'うしろの へいを めもりに', C.ink, cue(2) + 0.4],
        [dot(0, 0, 22), 'めじるしは えだの つけね', C.ink, cue(3) + 2.4],
        [`<circle r="42" fill="${TR.bark}"/><circle r="27" fill="#a06c40" stroke="${TR.barkD}" stroke-width="4"/><circle r="10" fill="${TR.wood}"/>`, 'えだを きった あとを さがそう', C.ink, cue(4) + 0.6],
        [`<path d="M 0 -44 L 50 40 L -50 40 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 50, w: 900 }), 'くぎや きずは ×。みるだけ', C.red, cue(5) + 0.3],
      ];
      items.forEach(([ic, s, col, st], i) => { b += pop(ic + text(76, 2, s, { size: 40, w: 900, anchor: 'start', fill: col }), t, st, 1130, 300 + i * 108); });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 1.8, 1740, 190, { s: 0.55 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「き」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
