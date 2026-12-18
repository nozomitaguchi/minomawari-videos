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
const TOPIC = 'まつげ';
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

// ---------- この動画の絵の道具（まつ毛・毛の根もと・髪がのびる子） ----------
const HAIRC = '#3a2a22', HAIRK = '#4b3226', SKIN = '#f6d6bd', SKIN2 = '#ecc0a2', GROW = '#3f9a63', STOPC = '#d8563f';
const bgRect = (col = C.paper) => `<rect width="1920" height="1080" fill="${col}"/>`;

// まつ毛：目のふちに LASH_N 本。根もとの位置と向きは lashRoot(i)
const LASH_N = 11;
const LASH_BASE = [0.62, 0.8, 0.9, 0.97, 1, 1, 1, 0.97, 0.9, 0.8, 0.62];
const LASH_MIX = [0.62, 0.3, 0.9, 0.97, 0.45, 1, 1, 0.2, 0.9, 0.5, 0.62];
const lashRoot = i => { const u = 0.07 + 0.86 * i / (LASH_N - 1); return [200 * (2 * u - 1), -300 * u * (1 - u), (u - 0.5) * 1.9]; };
function lashPath(i, len, col = HAIRC, sw = 8) {
  if (len < 2) return '';
  const [x, y, a] = lashRoot(i);
  const ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len;
  const cx = x + Math.sin(a * 0.35) * len * 0.55, cy = y - Math.cos(a * 0.35) * len * 0.55;
  return `<path d="M ${x.toFixed(1)} ${y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
}
// 目（正面）。lens = まつ毛ごとの長さ（0〜1）。cols = 色を変えたいまつ毛 {番号: 色}
function lashEye(id, lens, { max = 80, cols = {}, skin = true, brow = true } = {}) {
  const shape = 'M -200 0 Q 0 -150 200 0 Q 0 110 -200 0 Z';
  let o = '';
  if (skin) o += `<ellipse cx="0" cy="-30" rx="330" ry="240" fill="${SKIN}"/>`;
  if (brow) o += `<path d="M -190 -212 Q 0 -262 200 -196" fill="none" stroke="${HAIRK}" stroke-width="20" stroke-linecap="round" opacity="0.85"/>`;
  o += `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#fff"/>`;
  o += `<g clip-path="url(#${id})"><circle cx="0" cy="-18" r="84" fill="#7a5232"/><circle cx="0" cy="-18" r="40" fill="${C.ink}"/><circle cx="-26" cy="-46" r="16" fill="#fff"/></g>`;
  lens.forEach((L, i) => { o += lashPath(i, L * max, cols[i] || HAIRC, cols[i] ? 11 : 8); });
  o += `<path d="M -200 0 Q 0 110 200 0" fill="none" stroke="#c99a80" stroke-width="5" stroke-linecap="round"/>`;
  o += `<path d="M -200 0 Q 0 -150 200 0" fill="none" stroke="${HAIRC}" stroke-width="11" stroke-linecap="round"/>`;
  return o;
}

// 毛の根もとの断面。原点は、毛がはだから出るところ。
//   len: はだの上に出ている長さ / glow: 根もとが毛をつくっている光 / rest: 0〜1 休むと根もとが上がって細くなる
//   fall: 0〜1 古い毛がぬけていく / newLen: 新しい毛の長さ（根もとから。負なら出さない）
function follicle(len, { depth = 140, w = 300, glow = 0, rest = 0, fall = 0, newLen = -1, col = HAIRC, newCol = GROW, sw = 14 } = {}) {
  let o = `<rect x="${-w / 2}" y="0" width="${w}" height="${depth + 50}" fill="${SKIN}"/>`;
  o += `<rect x="${-w / 2}" y="0" width="${w}" height="10" fill="${SKIN2}"/>`;
  o += `<path d="M -20 0 L -24 ${depth - 40} Q -40 ${depth + 22} 0 ${depth + 26} Q 40 ${depth + 22} 24 ${depth - 40} L 20 0 Z" fill="#e2a98f"/>`;
  if (glow > 0) o += `<circle cx="0" cy="${depth}" r="44" fill="#ffd23a" opacity="${0.8 * glow}" filter="url(#soft)"/>`;
  if (newLen >= 0) o += `<line x1="0" y1="${depth}" x2="0" y2="${depth - newLen}" stroke="${newCol}" stroke-width="${sw * 0.85}" stroke-linecap="round"/><circle cx="0" cy="${depth}" r="15" fill="${newCol}"/>`;
  const root = depth - rest * 62, fo = 1 - clamp((fall - 0.55) / 0.45);
  if (fo > 0) o += `<g transform="translate(${fall * 70} ${-fall * 230}) rotate(${fall * 38} 0 ${-len})" opacity="${fo}">
    <line x1="0" y1="${root}" x2="0" y2="${-len}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>
    <circle cx="0" cy="${root}" r="${lerp(16, 10, rest)}" fill="${col}"/></g>`;
  return o;
}

// 髪がのびる子（顔のまん中が原点）。len = 髪の先までの長さ
function hairKid(len, t) {
  const blink = [1.6, 4.8, 8.1, 11.9].some(b => t > b && t < b + 0.13);
  let o = `<rect x="-180" y="-70" width="360" height="${len + 70}" rx="70" fill="${HAIRK}"/>`;
  o += `<rect x="-34" y="120" width="68" height="80" fill="${SKIN2}"/>`;
  o += `<path d="M -146 196 Q 0 164 146 196 L 176 640 L -176 640 Z" fill="${CH.dress}"/>`;
  o += `<path d="M -40 186 Q 0 214 40 186 Q 0 172 -40 186 Z" fill="${CH.collar}"/>`;
  o += `<circle r="150" fill="${SKIN}"/>`;
  [-1, 1].forEach(sd => { o += `<rect x="${sd > 0 ? 112 : -184}" y="-40" width="72" height="${len + 40}" rx="36" fill="${HAIRK}"/>`; });
  o += `<path d="M -158 14 Q -174 -166 0 -168 Q 174 -166 158 14 Q 140 -70 62 -92 Q 0 -66 -62 -96 Q -140 -70 -158 14 Z" fill="${HAIRK}"/>`;
  [-1, 1].forEach(sd => {
    const x = sd * 58, y = 22;
    if (blink) o += `<path d="M ${x - 16} ${y} Q ${x} ${y + 8} ${x + 16} ${y}" fill="none" stroke="${HAIRC}" stroke-width="6" stroke-linecap="round"/>`;
    else o += `<ellipse cx="${x}" cy="${y}" rx="15" ry="20" fill="${HAIRC}"/><circle cx="${x + 5}" cy="${y - 8}" r="6" fill="#fff"/>`;
    [-12, 0, 12].forEach(k => { o += `<line x1="${x + k}" y1="${y - 22}" x2="${x + k * 1.5}" y2="${y - 34}" stroke="${HAIRC}" stroke-width="4" stroke-linecap="round"/>`; });
  });
  o += `<circle cx="-92" cy="62" r="22" fill="${CH.cheek}" opacity="0.7"/><circle cx="92" cy="62" r="22" fill="${CH.cheek}" opacity="0.7"/>`;
  o += `<path d="M -22 78 Q 0 98 22 78" fill="none" stroke="${HAIRC}" stroke-width="7" stroke-linecap="round"/>`;
  return o;
}
// 髪がのびる子を、わくの中に入れる（x, y はわくのまん中）
function portrait(id, len, t, x, y, { w = 560, h = 640, s = 0.86, fill = '#eaf3ea' } = {}) {
  return `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="36" fill="${fill}" filter="url(#shadow)"/>
    <clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="36"/></clipPath>
    <g clip-path="url(#${id})"><g transform="translate(0 ${-h / 2 + 200}) scale(${s})">${hairKid(len, t)}</g></g></g>`;
}
// 日めくり
const cal = (big, small, { col = C.redUi, w = 300, size = 96 } = {}) =>
  `<g filter="url(#shadow)"><rect x="${-w / 2}" y="-120" width="${w}" height="240" rx="26" fill="#fff"/></g>
   <path d="M ${-w / 2} -56 L ${-w / 2} -94 Q ${-w / 2} -120 ${-w / 2 + 26} -120 L ${w / 2 - 26} -120 Q ${w / 2} -120 ${w / 2} -94 L ${w / 2} -56 Z" fill="${col}"/>` +
  text(0, -86, small, { size: 34, w: 900, fill: '#fff' }) + text(0, 36, big, { size, w: 900 });
const arrowR = (len, col = C.ink, sw = 12) => `<path d="M 0 0 L ${len} 0 M ${len - 26} -22 L ${len} 0 L ${len - 26} 22" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const camera = (flash = 0) => `<rect x="-70" y="-44" width="140" height="92" rx="16" fill="${C.housing}"/><rect x="-46" y="-62" width="44" height="24" rx="6" fill="${C.housing}"/>
  <circle r="32" fill="#cfe3ee" stroke="#15181b" stroke-width="8"/><circle cx="-9" cy="-9" r="8" fill="#fff" opacity="0.9"/><rect x="34" y="-34" width="24" height="14" rx="4" fill="${C.yellow}"/>` +
  (flash > 0 ? `<circle cx="46" cy="-27" r="${60 * flash + 20}" fill="#fff6c2" opacity="${0.85 * (1 - flash)}" filter="url(#soft)"/>` : '');
const person = (col) => `<circle cy="-16" r="15" fill="${col}"/><path d="M -22 30 Q -22 4 0 4 Q 22 4 22 30 Z" fill="${col}"/>`;
const titleBar = (str, t, start = 0.3, y = 150, size = 64) => pop(text(0, 0, str, { size, w: 900 }), t, start, 960, y);

// 1. つかみ：髪はのびるのに、まつ毛は短いまま
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = bgRect();
    const hk = eio(prog(t, cue(0) + 1.0, Math.max(2, cueE(0) - cue(0) - 1.6)));
    out += portrait('hkp', lerp(150, 520, hk), t, 480, 440);
    out += pop(badge('きらないで いると…', { fill: C.accent, size: 40 }), t, cue(0) + 0.3, 480, 70, { end: cue(1) - 0.2 });
    out += pop(badge('かみは どんどん のびる', { fill: C.accent, size: 40 }), t, cue(1) - 0.1, 480, 70);
    // 右：目を大きく
    const eO = prog(t, cue(1) - 0.2, 0.5);
    if (eO > 0) {
      out += `<line x1="555" y1="290" x2="${lerp(555, 950, eo(eO))}" y2="${lerp(290, 330, eo(eO))}" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="4 20" stroke-linecap="round"/>`;
      out += `<circle cx="530" cy="289" r="34" fill="none" stroke="${C.ochre}" stroke-width="8" opacity="${eO}"/>`;
      let c = card(780, 500) + g(lashEye('hke', LASH_BASE), { x: 0, y: 40, s: 0.92 });
      out += g(c, { x: 1340, y: 390 - (1 - eo(eO)) * 40, o: eO });
      out += pop(badge('まつげは みじかいまま', { fill: C.redUi, size: 40 }), t, cue(1) + 0.9, 1340, 70);
    }
    out += kidShow('B', t, 1750, 1010, { s: 0.55, start: cue(2) - 0.9, n: 0, side: 'left' });
    const qk = prog(t, cue(3) + 1.2, 0.4);
    out += g(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre }), { x: 940, y: 720, o: qk, s: Math.max(back(qk), 0.001), r: -8 });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">かみは <tspan fill="${GROW}">のびる</tspan>のに、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="110" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">まつげは なぜ <tspan fill="${STOPC}">みじかいまま</tspan>？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(lashEye('hkt', LASH_BASE, { skin: false, brow: false }), { s: 0.5 }), t, t0 + 1.8, 960, 830);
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
    const opts = [['①', 'はじめから のびないから'], ['②', 'まばたきで さきが すりへるから'], ['③', 'のびる ひにちが みじかいから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('S', t, 1700, 900, { s: 0.7, start: 0.1, n: 0, bubble: false, enter: 'pop', pose: 'think', mouth: 'flat', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. のびる速さは、そんなにちがわない
SCENES.push({
  id: 'speed',
  draw(t) {
    let out = bgRect() + topBadge();
    const aO = 1 - prog(t, cue(3) - 0.5, 0.5);
    if (aO > 0) {
      // 左：まつ毛が毎日のびる
      const grow = 0.7 + 0.3 * eio(prog(t, cue(0) + 0.6, 3.6));
      let a = g(card(760, 560) + g(lashEye('spe', LASH_BASE.map(v => v * grow)), { x: 0, y: 70, s: 0.9 }), { x: 470, y: 480 });
      [0, 1, 2].forEach(i => {
        const k = (t * 0.7 + i / 3) % 1, x = 280 + i * 190, o = Math.sin(k * Math.PI) * prog(t, cue(0) + 0.5, 0.4) * (1 - prog(t, cue(1) - 0.4, 0.4));
        a += g(`<path d="M 0 22 L 0 -22 M -16 -6 L 0 -24 L 16 -6" fill="none" stroke="${GROW}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x, y: 260 - k * 40 - Math.abs(i - 1) * -34, o });
      });
      a += pop(badge('まつげも まいにち のびる', { fill: GROW, size: 40 }), t, cue(0) + 1.2, 470, 798);
      // 右：1日にのびる長さ
      const pO = prog(t, cue(1) - 0.3, 0.5);
      if (pO > 0) {
        const X0 = 1010, MM = 1700, row = (y, name, mm, st, col) => {
          const k = eo(prog(t, st, 1.4));
          return text(X0 - 60, y, name, { size: 50, w: 900, anchor: 'start' }) +
            `<rect x="${X0}" y="${y + 44}" width="${MM * 0.4}" height="46" rx="10" fill="${C.paperSoft}"/>` +
            `<rect x="${X0}" y="${y + 44}" width="${Math.max(0.001, MM * mm * k)}" height="46" rx="10" fill="${col}"/>` +
            g(text(1750, y, 'やく ' + mm + 'ミリ', { size: 56, w: 900, fill: col, anchor: 'end' }), { o: prog(t, st + 0.9, 0.4) });
        };
        let p = g(card(900, 600), { x: 1340, y: 480 });
        p += text(1340, 250, '1にちに のびる ながさ', { size: 48, w: 900, fill: C.muted });
        p += row(350, 'まつげ', 0.12, cue(1) + 1.6, STOPC) + row(520, 'かみ', 0.3, cue(2) + 0.6, C.blueUi);
        for (let i = 0; i <= 4; i++) {
          const x = X0 + i * MM * 0.1;
          p += `<line x1="${x}" y1="668" x2="${x}" y2="690" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>` + (i === 4 ? '' : text(x, 722, i === 0 ? '0' : '0.' + i, { size: 32, w: 700, fill: C.muted }));
        }
        p += `<line x1="${X0}" y1="668" x2="${X0 + MM * 0.4}" y2="668" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>` + text(1750, 722, 'ミリ', { size: 32, w: 700, fill: C.muted, anchor: 'end' });
        a += g(p, { o: pO, y: (1 - eo(pO)) * 30 });
        a += pop(text(0, 0, '（ひとに よって ちがうよ）', { size: 34, w: 700, fill: C.muted }), t, cue(1) + 0.3, 1340, 808, { end: cue(2) - 0.2 });
      }
      out += g(a, { o: aO });
    }
    // 長さは こんなにちがう
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      let b = titleBar('でも、ながさは こんなに ちがう', t, cue(3), 210);
      b += pop(text(0, 0, 'まつげ', { size: 56, w: 900, anchor: 'start' }), t, cue(3) + 0.5, 200, 380);
      b += pop(`<path d="M 0 30 Q 30 -14 92 -32" fill="none" stroke="${HAIRC}" stroke-width="14" stroke-linecap="round"/>`, t, cue(3) + 0.8, 470, 380);
      b += pop(text(0, 0, 'かみ', { size: 56, w: 900, anchor: 'start' }), t, cue(3) + 1.3, 200, 560);
      const hk = eo(prog(t, cue(3) + 1.6, 2.6)), L = lerp(0, 1500, hk);
      let d = 'M 470 560';
      for (let x = 0; x <= L; x += 20) d += ` L ${470 + x} ${(560 + Math.sin(x / 70) * 16).toFixed(1)}`;
      if (L > 1) b += `<path d="${d}" fill="none" stroke="${HAIRK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += pop(badge('はやさの ちがいだけでは、こう ならない', { fill: C.ochre, size: 42 }), t, cue(3) + 4.6, 1210, 760);
      out += g(b, { o: bO });
      out += kidShow('S', t, 200, 1010, { s: 0.55, start: cue(4) - 0.9, n: 0, side: 'right' });
    }
    return out;
  },
});

// 4. 毛の一生：のびる → やめる → 休む → ぬけて生えかわる
SCENES.push({
  id: 'cycle',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('けの いっしょう', t, 0.4, 150, 76);
    const XS = [300, 740, 1180, 1620], Y = 560;
    const names = ['のびる', 'やめる', 'おやすみ', 'はえかわる'], cols = [GROW, C.ochre, C.blueUi, STOPC];
    const st = [cue(1) - 0.2, cue(2) - 0.2, cue(2) + (cueE(2) - cue(2)) * 0.6, cue(3) - 0.2];
    const now = st.filter(s => t >= s).length - 1;
    XS.forEach((x, i) => {
      if (t < st[i]) return;
      const lt = t - st[i];
      let f = '', extra = '';
      if (i === 0) {
        const k = eio(prog(lt, 0.8, 4.0));
        f = follicle(lerp(20, 190, k), { glow: now === 0 ? 0.6 + 0.4 * Math.sin(t * 6) : 0.5 });
        if (k < 1) extra = `<path d="M 70 -60 L 70 -130 M 50 -108 L 70 -132 L 90 -108" fill="none" stroke="${GROW}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${0.5 + 0.5 * Math.sin(t * 6)}"/>`;
      } else if (i === 1) {
        f = follicle(190, { rest: 0.35 * eo(prog(lt, 0.8, 1.2)) });
        extra = pop(`<rect x="-52" y="-52" width="104" height="104" rx="26" fill="${STOPC}"/><rect x="-30" y="-9" width="60" height="18" rx="6" fill="#fff"/>`, lt, 1.0, 84, -120, { s: 0.62 });
      } else if (i === 2) {
        f = follicle(190, { rest: lerp(0.35, 1, eo(prog(lt, 0.4, 1.2))) });
        [0, 1, 2].forEach(z => { const k = (t * 0.5 + z / 3) % 1; extra += g(text(0, 0, 'z', { size: 40 + z * 10, w: 900, fill: C.blueUi }), { x: 64 + k * 40 + z * 14, y: -80 - k * 70 - z * 26, o: Math.sin(k * Math.PI) }); });
      } else {
        const fk = eio(prog(lt, 1.6, 1.8)), nk = eo(prog(lt, 4.0, 3.0));
        f = follicle(190, { rest: 1, fall: fk, newLen: lt > 3.6 ? lerp(0, 230, nk) : -1 });
      }
      const body = card(380, 520) + g(badge(names[i], { fill: cols[i], size: 38, pad: 30 }), { y: -206 }) +
        `<circle cx="-150" cy="-206" r="0" fill="none"/>` + g(f + extra, { y: 60 });
      out += pop(body, t, st[i], x, 500, { d: 0.5 });
      if (i > 0) out += pop(g(arrowR(60, C.muted, 10), { x: -30 }), t, st[i] + 0.2, x - 220, 500);
    });
    // くりかえす
    const rk = prog(t, cue(3) + (cueE(3) - cue(3)) * 0.75, 0.9);
    if (rk > 0) {
      out += `<path d="M 1620 772 L 1620 800 L 300 800 L 300 776" fill="none" stroke="${C.muted}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2760" stroke-dashoffset="${2760 * (1 - eo(rk))}"/>`;
      if (rk >= 1) out += `<path d="M 280 792 L 300 772 L 320 792" fill="none" stroke="${C.muted}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
      out += pop(badge('また のびる', { fill: C.muted, size: 34, pad: 28 }), t, cue(3) + (cueE(3) - cue(3)) * 0.75 + 0.6, 960, 800);
    }
    return out;
  },
});

// 5. 髪の「のびる時期」は 2〜6年
SCENES.push({
  id: 'hair',
  draw(t) {
    let out = bgRect() + topBadge();
    const T0 = cue(0) + 1.6, STEP = Math.max(0.45, (cueE(0) - T0 - 0.2) / 6);
    const yr = clamp((t - T0) / STEP, 0, 6), n = Math.min(6, Math.floor(yr) + 1);
    out += portrait('hrp', lerp(150, 540, eio(yr / 6)), t, 480, 470);
    out += titleBar('かみの「のびる じき」', t, 0.4, 170, 64).replace('translate(960', 'translate(1300');
    out += pop(cal(t < T0 ? '…' : n + 'ねんめ', 'のびる じき', { col: GROW, w: 380 }), t, 0.8, 1300, 380);
    for (let i = 0; i < 6; i++) {
      const x = 1300 - 400 + i * 136 + 60, k = clamp(yr - i);
      out += pop(`<rect x="-60" y="-40" width="120" height="80" rx="16" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/>` +
        `<rect x="-60" y="-40" width="${Math.max(0.001, 120 * k)}" height="80" rx="16" fill="${GROW}"/>` + text(0, 3, i + 1, { size: 44, w: 900, fill: k > 0.5 ? '#fff' : C.muted }), t, 1.0 + i * 0.08, x, 590);
    }
    const bk = prog(t, T0 + STEP * 6 - 0.3, 0.5);
    out += g(`<path d="M ${1300 - 400 + 136} 650 L ${1300 - 400 + 136} 668 L 1700 668 L 1700 650" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
      text(1300 + 68, 716, '2ねん 〜 6ねん', { size: 56, w: 900, fill: GROW }), { o: bk });
    out += pop(badge('なんねんも のびる から ながく なる', { fill: C.accent, size: 42 }), t, cue(1) + 0.8, 1300, 800);
    return out;
  },
});

// 6. まつ毛の「のびる時期」は 約34日、一回りで 約90日
SCENES.push({
  id: 'lash',
  draw(t) {
    let out = bgRect() + topBadge();
    const HI = 6;
    const T0 = cue(0) + 1.4, D1 = Math.max(2, cueE(0) - T0 - 2.6);     // 1〜34日
    const T1 = cue(2) + 0.6, D2 = Math.max(2, cueE(2) - T1 - 1.6);     // 34〜90日
    const day = t < T1 ? lerp(1, 34, eio(prog(t, T0, D1))) : lerp(34, 90, eio(prog(t, T1, D2)));
    const gk = eio(prog(t, T0, D1));
    const fallK = eio(prog(t, cue(3) + 0.2, 1.4)), newK = eo(prog(t, cue(3) + 1.8, 2.2));
    // 左：目。赤いまつ毛が1本のびる
    const lens = LASH_BASE.slice(); lens[HI] = 0;
    let eye = lashEye('lse', lens, { max: 80 });
    const [rx, ry, ra] = lashRoot(HI);
    if (fallK < 1) eye += g(lashPath(HI, 80 * gk, STOPC, 12), { x: fallK * 60, y: fallK * 330, r: fallK * 50, o: 1 - clamp((fallK - 0.6) / 0.4) });
    if (newK > 0) eye += lashPath(HI, 26 * newK, GROW, 12);
    out += g(card(760, 560) + g(eye, { x: 0, y: 80, s: 0.9 }), { x: 470, y: 480 });
    const stop = prog(t, T0 + D1, 0.3) * (1 - prog(t, cue(3), 0.3));
    // 右：日めくり
    out += titleBar('まつげの「のびる じき」', t, 0.4, 170, 64).replace('translate(960', 'translate(1300').replace('のびる じき', t >= T1 - 0.2 ? 'ひとまわり' : 'のびる じき');
    const phase = day < 34 || t < T0 + D1 ? ['のびる じき', GROW] : t < T1 ? ['ストップ', STOPC] : day < 89.5 ? ['やめる・おやすみ', C.blueUi] : ['ぬける', STOPC];
    out += pop(cal(Math.round(day) + 'にちめ', phase[0], { col: phase[1], w: 400 }), t, 0.8, 1220, 380);
    out += g(`<rect x="-70" y="-70" width="140" height="140" rx="34" fill="${STOPC}"/><rect x="-40" y="-12" width="80" height="24" rx="8" fill="#fff"/>`, { x: 1590, y: 380, o: stop, s: Math.max(back(stop), 0.001) * 0.9, r: 8 });
    out += pop(text(0, 0, 'やく 34にち ＝ 1かげつ くらい', { size: 52, w: 900, fill: STOPC }), t, T0 + D1 + 0.3, 1300, 590, { end: cue(2) - 0.1 });
    // 90日のバー
    const bO = prog(t, cue(2) - 0.1, 0.5);
    if (bO > 0) {
      const X0 = 900, W = 800, w34 = W * 34 / 90, mx = X0 + W * day / 90;
      let b = `<rect x="${X0}" y="560" width="${W}" height="64" rx="16" fill="${C.blueSoft}"/><rect x="${X0}" y="560" width="${w34}" height="64" rx="16" fill="${GROW}"/>`;
      b += text(X0 + w34 / 2, 594, 'のびる', { size: 36, w: 900, fill: '#fff' }) + text(X0 + w34 + (W - w34) / 2, 594, 'やめる・おやすみ', { size: 36, w: 900, fill: C.blueUi });
      b += `<path d="M ${mx} 548 L ${mx - 16} 520 L ${mx + 16} 520 Z" fill="${C.ink}"/>`;
      b += text(X0, 660, '0', { size: 34, w: 700, fill: C.muted }) + text(X0 + w34, 660, '34にち', { size: 34, w: 700, fill: C.muted }) + text(X0 + W, 660, '90にち', { size: 34, w: 700, fill: C.muted });
      out += g(b, { o: bO });
      out += pop(text(0, 0, 'ぜんぶで やく 90にち', { size: 54, w: 900, fill: C.ink }), t, T1 + D2 - 0.2, 1300, 730, { end: cue(3) + 0.4 });
      out += pop(badge('やく 3かげつで はえかわる', { fill: STOPC, size: 46 }), t, cue(3) + 0.6, 1300, 740);
    }
    out += pop(badge(newK > 0 ? 'あたらしい まつげ' : 'のびる', { fill: GROW, size: 36, pad: 28 }), t, T0, 470, 798, { end: T0 + D1 });
    out += pop(badge('あたらしい まつげが はえる', { fill: GROW, size: 38, pad: 28 }), t, cue(3) + 1.8, 470, 798);
    out += kidShow('B', t, 1760, 1010, { s: 0.55, start: cue(1) - 0.7, n: 0, side: 'left', end: cue(2) + 0.2 });
    return out;
  },
});

// 7. のびる期間で、毛の長さが決まる（計算）
SCENES.push({
  id: 'length',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('のびる じきが ながいほど、けは ながい', t, 0.4, 180, 60);
    const chipC = (str, col, w) => `<rect x="${-w / 2}" y="-52" width="${w}" height="104" rx="24" fill="#fff" stroke="${col}" stroke-width="6"/>` + text(0, 3, str, { size: 46, w: 900 });
    const sym = s => text(0, 2, s, { size: 64, w: 900, fill: C.muted });
    const rowF = (y, name, col, speed, days, res, tBar, [tA, tB, tC], barW, hl) => {
      let r = pop(badge(name, { fill: col, size: 46, pad: 36 }), t, tBar, 220, y);
      // のびる時期のバー
      const bk = eo(prog(t, tBar + 0.4, 1.4));
      r += g(text(400, y + 96, 'のびる じき', { size: 32, w: 700, fill: C.muted, anchor: 'start' }), { o: prog(t, tBar + 0.3, 0.3) });
      r += `<rect x="610" y="${y + 80}" width="${Math.max(0.001, barW * bk)}" height="32" rx="${Math.min(12, barW / 2)}" fill="${col}" opacity="${prog(t, tBar + 0.3, 0.2)}"/>`;
      r += g(text(610 + barW + 20, y + 97, days, { size: 34, w: 900, fill: col, anchor: 'start' }), { o: prog(t, tBar + 1.6, 0.3) });
      // 計算
      const ring = hl > 0 ? `<rect x="-140" y="-66" width="280" height="132" rx="34" fill="none" stroke="${C.red}" stroke-width="8" opacity="${hl * (0.6 + 0.4 * Math.sin(t * 7))}"/>` : '';
      r += pop(chipC(speed, col, 380), t, tA, 570, y);
      r += pop(sym('×'), t, tB - 0.2, 795, y);
      r += pop(chipC(days, col, 250) + ring, t, tB, 955, y);
      r += pop(sym('＝'), t, tC - 0.3, 1120, y);
      r += pop(text(0, 2, res, { size: 68, w: 900, fill: col, anchor: 'start' }), t, tC, 1170, y);
      return r;
    };
    const hl = prog(t, cue(3) + 1.6, 0.4);
    const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
    const c1 = [at(1, 0.32), at(1, 0.58), at(1, 0.8)], c2 = [at(2, 0.03), at(2, 0.36), at(2, 0.66)];
    out += rowF(360, 'まつげ', STOPC, '1にち 0.12ミリ', '34にち', 'やく 4ミリ', cue(0) + 0.8, c1, 26, hl);
    out += rowF(600, 'かみ', C.blueUi, '1にち 0.3ミリ', '4ねん', '40センチ いじょう', cue(0) + 1.6, c2, 1120, hl);
    out += pop(badge('ちがいは「なんにち のびつづけるか」', { fill: C.accent, size: 48, pad: 40 }), t, cue(3) + 0.8, 960, 790);
    return out;
  },
});

// 8. どうやって調べたの？（フランスの研究）
SCENES.push({
  id: 'study',
  draw(t) {
    let out = bgRect() + topBadge();
    out += titleBar('フランスの けんきゅう', t, 0.4, 170, 64);
    // 左：目をカメラでうつす
    const f1 = t - (cue(1) + 2.2), fl = f1 > 0 && f1 < 0.5 ? f1 / 0.5 : 0;
    const wk = t > cue(2) + 1 ? ((t - cue(2) - 1) % 1.1) / 0.5 : 9, fl2 = wk < 1 ? wk : 0;
    let L = card(700, 520) + g(lashEye('ste', LASH_MIX, { brow: false }), { x: -60, y: 90, s: 0.72 });
    L += pop(g(camera(Math.max(fl, fl2)), { s: 1.25, r: -8 }), t, cue(0) + 1.4, 230, 130);
    // ものさし
    const mk = prog(t, cue(1) + 3.0, 0.5);
    L += g(`<rect x="-14" y="-74" width="28" height="92" rx="6" fill="#fff" stroke="${C.ink}" stroke-width="4"/>` + [0, 1, 2, 3, 4].map(i => `<line x1="-14" y1="${-62 + i * 17}" x2="${i % 2 ? -4 : 2}" y2="${-62 + i * 17}" stroke="${C.ink}" stroke-width="3"/>`).join(''), { x: -10, y: -28, o: mk, r: 4 });
    out += pop(L, t, cue(0) + 0.6, 470, 500);
    // 右：29人
    const pO = prog(t, cue(1) - 0.2, 0.4);
    if (pO > 0) {
      const sel = [3, 11, 17, 26], on = prog(t, cue(2) + 0.2, 0.5);
      let p = pop(text(0, 0, 'おとなの おんなのひと 29にん', { size: 50, w: 900 }), t, cue(1), 1360, 290);
      for (let i = 0; i < 29; i++) {
        const x = 1027 + (i % 10) * 74, y = 390 + Math.floor(i / 10) * 86, s = sel.includes(i);
        p += pop(person(s ? mix('#9aa9b5', C.ochre, on) : mix('#9aa9b5', '#cfd5d9', on)), t, cue(1) + 0.3 + i * 0.05, x, y, { s: s ? 1 + 0.25 * on : 1, d: 0.3 });
      }
      p += pop(text(0, 0, '4にんは 9かげつ、まいしゅう しゃしん', { size: 46, w: 900, fill: C.ochre }), t, cue(2) + 0.6, 1360, 660);
      const mT = cue(2) + 1.2, mD = Math.max(2, cueE(2) - mT - 0.4);
      for (let i = 0; i < 9; i++) {
        const k = clamp((t - mT) / mD * 9 - i);
        p += pop(`<rect x="-34" y="-30" width="68" height="60" rx="12" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/><rect x="-34" y="-30" width="${Math.max(0.001, 68 * k)}" height="60" rx="12" fill="${C.ochre}"/>` + text(0, 3, i + 1, { size: 34, w: 900, fill: k > 0.5 ? '#fff' : C.muted }), t, cue(2) + 0.8 + i * 0.05, 1040 + i * 80, 750, { d: 0.3 });
      }
      out += g(p, { o: pO });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = bgRect() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'のびる ひにちが みじかいから', { size: 60, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['まつげも まいにち のびる', C.blueUi], ['のびるのは やく 1かげつ', GROW], ['ながく なる まえに はえかわる', STOPC]], t, 960, 660, { size: 36, gap: 30, start: 2.6, step: 1.6 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const mirror = `<ellipse cx="0" cy="-8" rx="46" ry="54" fill="#dff0f7" stroke="${C.ochre}" stroke-width="10"/><rect x="-8" y="48" width="16" height="34" rx="6" fill="${C.ochre}"/><path d="M -20 -30 Q -6 -46 12 -44" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
      const lashes = `<path d="M -50 40 Q 0 -6 50 40" fill="none" stroke="${HAIRC}" stroke-width="8" stroke-linecap="round"/>` +
        [[-34, 22, -54, -30, HAIRC], [-12, 10, -16, -10, GROW], [12, 10, 18, -44, HAIRC], [34, 22, 46, 0, GROW]].map(([x1, y1, x2, y2, c]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`).join('');
      const warn = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
      const items = [
        [mirror, 'かがみで じぶんの まつげを みる', C.ink, cue(1)],
        [lashes, 'ながい まつげと みじかい まつげを さがす', C.ink, cue(2)],
        [warn, 'まつげは ぬかない・めは こすらない', C.red, cue(4)],
      ];
      items.forEach(([ic, s, col, st], i) => { b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, st, 230, 360 + i * 150); });
      // 右：長いのと短いのがまざった目
      const hl = prog(t, cue(3) + 0.3, 0.5), cols = {};
      if (hl > 0) [1, 4, 7, 9].forEach(i => { cols[i] = GROW; });
      b += pop(card(520, 400) + g(lashEye('lke', LASH_MIX, { cols }), { x: 0, y: 60, s: 0.62 }), t, cue(1) + 0.5, 1580, 400);
      b += pop(badge('のびている とちゅう かも', { fill: GROW, size: 34, pad: 26 }), t, cue(3) + 0.5, 1580, 640);
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.9, 1560, 850, { s: 0.62 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「かみと まつげ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
