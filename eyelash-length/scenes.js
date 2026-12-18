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
// みのまわり図鑑 動画「かみは ずっと のびるのに、まつげは どうして みじかいの？」（まつげ）
// 出どころ：everyday-trivia trivia/nails-hair-eyelash.md（メモ：ideas/notes/eyelash-length.md）
// 色の約束：のびる じき＝みどり、とまる＝きいろ（おうど）、やすむ＝はいいろ、かみ・まつげ＝こげちゃ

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
const maru = (r = 46, col = C.accent) => `<circle r="${r}" fill="#fff"/><circle r="${r}" fill="none" stroke="${col}" stroke-width="${r * 0.26}"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const impact = (x, y, k, col = C.yellow, r = 70) => (k <= 0 || k >= 1) ? '' : [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.3, r0 = r * (0.3 + 0.7 * eo(k)), r1 = r0 + r * 0.5 * (1 - k); return `<line x1="${(x + Math.cos(a) * r0).toFixed(1)}" y1="${(y + Math.sin(a) * r0).toFixed(1)}" x2="${(x + Math.cos(a) * r1).toFixed(1)}" y2="${(y + Math.sin(a) * r1).toFixed(1)}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('');
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}

// ---------- まつげの道具 ----------
const EL = {
  skin: '#f6d6bd', skinLn: '#d9a888', cheek: '#f2a99a', hair: '#4b3226', hairHi: '#6a4a38', lash: '#2e211a',
  grow: '#4fa35a', growSoft: '#dcefd5', stop: '#d49a2e', stopSoft: '#f6e6c4', rest: '#8f969c', restSoft: '#e4e6e8',
  epi: '#efb79f', derm: '#f8d6c8', dermLn: '#e0a891', air: '#eef6fb', bulb: '#c9785f', papilla: '#d9453a',
  wall: '#fdf3e0', frame: '#c9a877', glass: '#e8f3f8', shirt: '#5f9e86', iris: '#6b4a2f',
};
// 2次ベジェの点と向き
const qpt = (P0, P1, P2, u) => [(1 - u) * (1 - u) * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * P2[1]];
const qtan = (P0, P1, P2, u) => [2 * (1 - u) * (P1[0] - P0[0]) + 2 * u * (P2[0] - P1[0]), 2 * (1 - u) * (P1[1] - P0[1]) + 2 * u * (P2[1] - P1[1])];
// 大きな目（まん中が 0,0、はば 400）。lens：上まつげの長さ（数 または {l, col, o, dx, dy}）
function eyeBig(lens, { look = 0, lid = 1, w = 9, col = EL.lash } = {}) {
  const P0 = [-200, 0], P1 = [0, -150 * lid], P2 = [200, 0];
  let s = `<clipPath id="eyc${Math.round(lid * 100)}"><path d="M -200 0 Q 0 ${-150 * lid} 200 0 Q 0 ${120 * lid} -200 0 Z"/></clipPath>`;
  s += `<path d="M -200 0 Q 0 ${-150 * lid} 200 0 Q 0 ${120 * lid} -200 0 Z" fill="#fff"/>`;
  s += `<g clip-path="url(#eyc${Math.round(lid * 100)})"><circle cx="${look * 40}" cy="-6" r="70" fill="${EL.iris}"/><circle cx="${look * 40}" cy="-6" r="34" fill="#1e1d19"/><circle cx="${look * 40 - 22}" cy="-28" r="13" fill="#fff"/></g>`;
  s += `<path d="M -200 0 Q 0 ${-150 * lid} 200 0" fill="none" stroke="${EL.lash}" stroke-width="10" stroke-linecap="round"/><path d="M -200 0 Q 0 ${120 * lid} 200 0" fill="none" stroke="${EL.skinLn}" stroke-width="5"/>`;
  const n = lens.length;
  lens.forEach((v, i) => {
    const L = typeof v === 'number' ? { l: v } : v; if (!L || L.l <= 0.5 || (L.o ?? 1) <= 0.01) return;
    const u = 0.06 + 0.88 * i / (n - 1), [x, y] = qpt(P0, P1, P2, u), [tx, ty] = qtan(P0, P1, P2, u);
    const m = Math.hypot(tx, ty), nx = ty / m, ny = -tx / m; // 上むきの法線
    const sx = Math.sign(x) || 0, len = L.l;
    const bx = x + nx * len * 0.55 + sx * len * 0.12, by = y + ny * len * 0.55;
    const ex = x + nx * len + sx * len * 0.32, ey = y + ny * len - len * 0.18;
    s += g(`<path d="M ${x.toFixed(1)} ${y.toFixed(1)} Q ${bx.toFixed(1)} ${by.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${L.col || col}" stroke-width="${w}" stroke-linecap="round"/>`, { x: L.dx || 0, y: L.dy || 0, o: L.o ?? 1 });
  });
  return s;
}
// しょうめんの かお（かみが のびる）。あたまの まん中が 0,0
//   hair: かみの さきの y。lash: まつげの ながさ（eyeBig の 単位）
function faceFront(t, { hair = 120, lash = 34, mouth = 'smile', eyes = 'open' } = {}) {
  const bob = Math.sin(t * 2.2) * 3;
  let s = `<g transform="translate(0 ${bob.toFixed(1)})">`;
  // うしろの かみ
  s += `<path d="M -150 -10 Q -168 -176 0 -180 Q 168 -176 150 -10 L ${150 + Math.min(40, (hair - 120) * 0.1)} ${hair} Q 0 ${hair + 26} ${-150 - Math.min(40, (hair - 120) * 0.1)} ${hair} Z" fill="${EL.hair}"/>`;
  // からだ
  s += `<rect x="-26" y="100" width="52" height="70" fill="${EL.skin}"/><path d="M -200 600 L -200 260 Q -200 170 -100 160 L 100 160 Q 200 170 200 260 L 200 600 Z" fill="${EL.shirt}"/><path d="M -46 160 Q 0 210 46 160 Z" fill="#fffaf0"/>`;
  // まえの かみ（かたの まえに たれる）
  if (hair > 170) s += `<path d="M -150 0 Q -156 ${hair * 0.5} -140 ${hair} L -104 ${hair + 10} Q -118 ${hair * 0.5} -110 30 Z" fill="${EL.hair}"/><path d="M 150 0 Q 156 ${hair * 0.5} 140 ${hair} L 104 ${hair + 10} Q 118 ${hair * 0.5} 110 30 Z" fill="${EL.hair}"/>`;
  // かお
  s += `<ellipse cx="-122" cy="16" rx="18" ry="26" fill="${EL.skin}"/><ellipse cx="122" cy="16" rx="18" ry="26" fill="${EL.skin}"/><ellipse cx="0" cy="0" rx="120" ry="132" fill="${EL.skin}"/>`;
  s += `<path d="M -124 -20 Q -130 -150 0 -146 Q 130 -150 124 -20 Q 100 -84 40 -92 Q 8 -60 -30 -88 Q -96 -84 -124 -20 Z" fill="${EL.hair}"/><path d="M -60 -120 Q -20 -136 30 -126" fill="none" stroke="${EL.hairHi}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`;
  s += `<circle cx="-70" cy="52" r="20" fill="${EL.cheek}" opacity="0.55"/><circle cx="70" cy="52" r="20" fill="${EL.cheek}" opacity="0.55"/>`;
  const lens = [0.7, 0.85, 1, 1, 0.95, 0.85, 0.7].map(k => k * lash);
  [-48, 48].forEach((x, i) => {
    if (eyes === 'closed') s += `<path d="M ${x - 20} 10 Q ${x} 22 ${x + 20} 10" fill="none" stroke="${EL.lash}" stroke-width="5" stroke-linecap="round"/>`;
    else s += `<g transform="translate(${x} 10) scale(${i ? 0.105 : -0.105} 0.105)">${eyeBig(lens, { w: 18 })}</g>`;
  });
  s += mouth === 'o' ? `<ellipse cx="0" cy="76" rx="11" ry="14" fill="#8e3b33"/>` : mouth === 'flat' ? `<path d="M -16 76 Q 0 80 16 76" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/>` : `<path d="M -22 70 Q 0 92 22 70" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/>`;
  return s + `</g>`;
}
// けあな の だんめん（ひふの おもてが y=0。け の ねもと は y=depth）
//   len: ひふから 出た けの ながさ。depth: ねもとの ふかさ。phase: 'grow' | 'stop' | 'rest'。old: ぬける ふるい け {len, k}。nw: あたらしい け の ながさ
function follicle(t, { w = 640, h = 560, top = 200, len = 120, depth = 330, phase = 'grow', old = null, nw = 0, label = true } = {}) {
  const x0 = -w / 2, base = top, col = phase === 'grow' ? EL.grow : phase === 'stop' ? EL.stop : EL.rest;
  let s = `<clipPath id="flc"><rect x="${x0}" y="0" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#flc)">`;
  s += `<rect x="${x0}" y="0" width="${w}" height="${base}" fill="${EL.air}"/><rect x="${x0}" y="${base}" width="${w}" height="${h - base}" fill="${EL.derm}"/><rect x="${x0}" y="${base}" width="${w}" height="34" fill="${EL.epi}"/>`;
  s += `<line x1="${x0}" y1="${base}" x2="${x0 + w}" y2="${base}" stroke="${EL.dermLn}" stroke-width="4"/>`;
  // けあな（つつ）
  const by = base + depth;
  s += `<path d="M -30 ${base} L -30 ${by - 20} Q -54 ${by + 6} -40 ${by + 36} Q 0 ${by + 66} 40 ${by + 36} Q 54 ${by + 6} 30 ${by - 20} L 30 ${base} Z" fill="#f3c2b0" stroke="${EL.dermLn}" stroke-width="4" stroke-linejoin="round"/>`;
  // ねもとの ひかり（いまの じき の いろ）
  const gl = 0.5 + 0.2 * Math.sin(t * 4);
  s += `<circle cx="0" cy="${by + 22}" r="70" fill="${col}" opacity="${(0.35 * gl).toFixed(2)}" filter="url(#soft)"/>`;
  s += `<ellipse cx="0" cy="${by + 22}" rx="34" ry="30" fill="${EL.bulb}"/>`;
  if (phase === 'grow') s += `<ellipse cx="0" cy="${by + 36}" rx="14" ry="12" fill="${EL.papilla}"/>`;
  // ふるい け（ぬけて いく）
  if (old && old.k < 1) {
    const k = old.k, up = eio(k) * (old.len + 260), o = 1 - prog(k, 0.7, 0.3);
    s += g(`<rect x="-9" y="${-old.len}" width="18" height="${old.len + depth - 10}" rx="9" fill="${EL.hair}"/><ellipse cx="0" cy="${depth - 8}" rx="14" ry="16" fill="${EL.hair}"/>`, { x: k * 120, y: base - up, r: k * 40, o });
  }
  // いまの け
  if (len + depth > 0 && !(old && old.k < 1 && nw <= 0)) {
    const L = old ? nw : len;
    if (old) { if (nw > 0) s += `<rect x="-9" y="${by - 10 - (nw + 40)}" width="18" height="${nw + 40}" rx="9" fill="${EL.hair}"/>`; }
    else s += `<rect x="-9" y="${base - L}" width="18" height="${L + depth - 6}" rx="9" fill="${EL.hair}"/><rect x="-4" y="${base - L + 8}" width="5" height="${L + depth - 30}" rx="2" fill="${EL.hairHi}" opacity="0.6"/>`;
  }
  if (phase === 'grow' && !old) for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; s += `<path d="M ${-56} ${by - u * 120} l 0 -26 m -9 11 l 9 -11 l 9 11" fill="none" stroke="${EL.grow}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="${(Math.sin(u * Math.PI)).toFixed(2)}"/>`; }
  s += `</g><rect x="${x0}" y="0" width="${w}" height="${h}" rx="26" fill="none" stroke="${C.line}" stroke-width="6"/>`;
  if (label) s += text(x0 + 24, base + 60, 'ひふ', { size: 30, w: 900, fill: EL.dermLn, anchor: 'start' }) + text(x0 + 24, 44, 'そと', { size: 30, w: 900, fill: C.muted, anchor: 'start' });
  return s;
}
// じきの チップ
const PH = [['のびる', EL.grow], ['とまる', EL.stop], ['やすむ', EL.rest]];
// まつげが のびて、とまって、ぬけて、はえかわる（ループ）。i ばんめの まつげの いま
function lashLife(t, i, { speed = 0.16, max = 56 } = {}) {
  const u = (t * speed + rnd(i, 4) ) % 1;
  // 0〜0.38 のびる、0.38〜0.9 とまって やすむ、0.9〜1 ぬける
  if (u < 0.38) return { l: max * (0.15 + 0.85 * u / 0.38) * (0.75 + 0.35 * rnd(i, 5)), col: EL.lash };
  if (u < 0.9) return { l: max * (0.75 + 0.35 * rnd(i, 5)), col: u > 0.6 ? '#6b5a50' : EL.lash };
  const k = (u - 0.9) / 0.1;
  return { l: max * (0.75 + 0.35 * rnd(i, 5)), col: '#6b5a50', o: 1 - k, dy: k * 160, dx: (rnd(i, 6) - 0.5) * 60 * k };
}
const OPTS = [['①', 'のびる きかんが、みじかいから'], ['②', 'まつげは、のびないから'], ['③', 'まばたきで、すりへるから']];
const wallBg = () => `<rect width="1920" height="1080" fill="${EL.wall}"/><rect x="0" y="830" width="1920" height="250" fill="#ead4b0"/><rect x="0" y="830" width="1920" height="10" fill="#d5b98c"/>`;
// 虫めがねの まる（中身は inner。まん中が 0,0）
const zoomCircle = (id, R, inner, { col = C.blueUi, bg = '#fffaf0' } = {}) =>
  `<clipPath id="${id}"><circle r="${R}"/></clipPath><circle r="${R}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle r="${R}" fill="none" stroke="${col}" stroke-width="16"/><path d="M ${-R * 0.78} ${-R * 0.46} A ${R * 0.9} ${R * 0.9} 0 0 1 ${-R * 0.4} ${-R * 0.8}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity="0.8"/>`;
const calIcon = (str, { col = C.redUi, size = 38 } = {}) => `<rect x="-62" y="-56" width="124" height="118" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="-62" y="-56" width="124" height="34" rx="14" fill="${col}"/><rect x="-62" y="-36" width="124" height="14" fill="${col}"/><circle cx="-30" cy="-58" r="7" fill="${C.ink}"/><circle cx="30" cy="-58" r="7" fill="${C.ink}"/>` + ctext(0, 22, str, { size: fit(str, 108, size, 900), w: 900 });

// 1. つかみ：かみは どんどん のびる。でも まつげは みじかい まま
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = wallBg() + topBadge();
    // かがみ（なかに おねえちゃんの かお）
    const FX = 560, FY = 330, grow = eio(prog(t, c0 + 0.6, Math.max(2, cueE(0) - c0 - 0.6)));
    const hair = lerp(118, 560, grow);
    let m = `<clipPath id="mrc"><rect x="-260" y="-300" width="520" height="680" rx="40"/></clipPath><rect x="-260" y="-300" width="520" height="680" rx="40" fill="${EL.glass}"/>`;
    m += `<g clip-path="url(#mrc)">${g(faceFront(t, { hair, lash: 34, mouth: t > c1 ? 'flat' : 'smile' }), { y: -30 })}</g><rect x="-260" y="-300" width="520" height="680" rx="40" fill="none" stroke="${EL.frame}" stroke-width="22"/>`;
    out += pop(m, t, 0.3, FX, FY + 60, { d: 0.6 });
    // かみ：どんどん のびる
    const aO = win(t, c0 + 1.0, c1 + 0.4, 0.3);
    if (aO > 0) {
      out += g(arrow2(FX + 210, FY + 70, FX + 210, Math.min(FY + 370, FY + 60 + lerp(40, 520, grow) - 30), EL.grow, 12), { o: aO });
      out += g(lab(FX + 520, FY + 260, 'かみ：どんどん のびる', 1, { col: EL.grow, size: 44 }), { o: aO });
      // はさみに ばつ（きらずに）
      out += g(`<g transform="rotate(-30)"><circle cx="-26" cy="40" r="20" fill="none" stroke="${C.ink}" stroke-width="8"/><circle cx="26" cy="40" r="20" fill="none" stroke="${C.ink}" stroke-width="8"/><path d="M -14 24 L 22 -60 M 14 24 L -22 -60" stroke="${C.muted}" stroke-width="10" stroke-linecap="round"/></g>` + g(batsu(30), { x: 44, y: -40 }), { x: FX + 420, y: FY - 40, o: aO * prog(t, c0 + 1.4, 0.3) });
    }
    // まつげを 大きく
    const ZX = 1300, ZY = 330, ZR = 220, eo1 = prog(t, c1 - 0.1, 0.4);
    if (eo1 > 0) {
      out += g(`<line x1="${FX - 30}" y1="${FY - 20}" x2="${ZX - ZR + 20}" y2="${ZY - 120}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><line x1="${FX - 30}" y1="${FY + 20}" x2="${ZX - ZR + 20}" y2="${ZY + 120}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/><circle cx="${FX - 48}" cy="${FY + 10}" r="34" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`, { o: eo1 * 0.8 });
      const lens = [26, 34, 40, 44, 42, 36, 30, 24, 20].map(v => v * 1.3);
      out += pop(zoomCircle('zel', ZR, g(eyeBig(lens, { look: Math.sin(t * 0.8) * 0.3 }), { y: 40, s: 1.05 }) + `<rect x="${-ZR}" y="140" width="${2 * ZR}" height="200" fill="${EL.skin}" opacity="0"/>`, { bg: EL.skin }), t, c1 - 0.1, ZX, ZY);
      out += pop(lab(0, 0, 'まつげ：みじかい まま', 1, { col: EL.lash, size: 44 }), t, c1 + 0.9, ZX, ZY + ZR + 56);
    }
    out += kidShow('B', t, 1760, 850, { s: 0.5, start: c1 + 0.6, n: 0, look: [-6, -2], bubble: false }) + talkBubble('B', 1430, 770, 1712, 712);
    out += kidShow('S', t, 1000, 850, { s: 0.48, start: c3 - 0.6, n: 1, bubble: false, pose: 'think', mouth: 'flat', look: [6, -4] });
    out += pop(text(0, 0, '？', { size: 140, w: 900, fill: C.ochre }), t, c3 + 1.6, 960, 300);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">かみは ずっと のびるのに</text>`, { x: 960, y: 350, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${EL.grow}">まつげ</tspan>は どうして みじかいの？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(zoomCircle('zti', 150, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 30, s: 0.62 }), { bg: EL.skin }), t, t0 + 1.6, 960, 740);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'まつげが みじかい わけは？';
    out += pop(text(0, 0, q, { size: 64, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(zoomCircle('zgu', 150, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2), { look: Math.sin(t) * 0.5 }), { y: 30, s: 0.62 }), { bg: EL.skin }) + text(190, -110, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 380);
    out += kidShow('S', t, 1760, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. のびる はやさ：まつげも まいにち のびる。はやさは そんなに ちがわない
SCENES.push({
  id: 'speed',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = paperBg() + topBadge();
    // A：まつげも まいにち のびる（ひにちが すすむ と すこし ずつ のびる）
    const aO = 1 - prog(t, c1 - 0.4, 0.5);
    if (aO > 0) {
      const day = Math.min(5, Math.floor(prog(t, c0 + 0.6, 3.4) * 5) + 1), gk = prog(t, c0 + 0.6, 3.4);
      const lens = [22, 28, 32, 34, 33, 30, 26, 22, 18].map(v => v * (1.1 + gk * 0.35));
      let a = zoomCircle('zsp', 300, g(eyeBig(lens), { y: 40, s: 1.1 }), { bg: EL.skin });
      out += g(pop(a, t, 0.2, 0, 0), { x: 760, y: 450, o: aO });
      out += g(pop(calIcon(day + 'にちめ', { size: 32 }), t, c0 + 0.5, 0, 0), { x: 1320, y: 330, o: aO });
      out += g(pop(lab(0, 0, 'まいにち すこしずつ のびる', 1, { col: EL.grow, size: 44 }), t, c0 + 1.4, 0, 0), { x: 1380, y: 520, o: aO });
      out += g(arrow2(1080, 420, 1080, 300, EL.grow, 12), { o: aO * win(t, c0 + 1.0, c1, 0.3) * (0.6 + 0.4 * Math.sin(t * 5)) });
    }
    // B：いちにちに のびる ながさ（ぼう）と、けの ながさ
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = card(820, 560) + text(0, -235, 'いちにちに のびる ながさ', { size: 42, w: 900 }) + text(0, -190, '（とても おおきく して います）', { size: 28, w: 700, fill: C.muted });
      const S = 950, B0 = 220; // 1ミリ = 1500px（とても 大きく）
      const k1 = eo(prog(t, c1 + 0.8, 0.9)), k2 = eo(prog(t, c1 + 3.4, 0.9));
      b += `<line x1="-300" y1="${B0}" x2="300" y2="${B0}" stroke="${C.ink}" stroke-width="5"/>`;
      b += `<rect x="-200" y="${B0 - 0.12 * S * k1}" width="70" height="${0.12 * S * k1}" rx="12" fill="${EL.lash}"/>` + text(-165, B0 + 40, 'まつげ', { size: 38, w: 900 });
      b += g(text(-165, B0 - 0.12 * S - 40, 'やく 0.12ミリ', { size: 36, w: 900, fill: EL.lash }), { o: prog(t, c1 + 1.4, 0.3) });
      b += `<rect x="130" y="${B0 - 0.3 * S * k2}" width="70" height="${0.3 * S * k2}" rx="12" fill="${EL.hair}"/>` + text(165, B0 + 40, 'かみ', { size: 38, w: 900 });
      b += g(text(165, B0 - 0.3 * S - 40, 'やく 0.3ミリ', { size: 36, w: 900, fill: EL.hair }), { o: prog(t, c1 + 4.0, 0.3) });
      const bx = lerp(960, 520, eio(prog(t, c2 - 0.2, 0.8)));
      out += g(pop(b, t, c1 - 0.3, 0, 0), { x: bx, y: 480, o: bO });
      // けの ながさ は とても ちがう
      const rO = prog(t, c2 + 0.4, 0.5);
      if (rO > 0) {
        let r = card(780, 560) + text(0, -235, 'のびた けの ながさ', { size: 42, w: 900 });
        const hk = eo(prog(t, c2 + 1.0, 1.4));
        r += `<line x1="-300" y1="190" x2="300" y2="190" stroke="${C.ink}" stroke-width="5"/>`;
        r += `<rect x="-200" y="${190 - 14}" width="70" height="14" rx="6" fill="${EL.lash}"/>` + text(-165, 234, 'まつげ', { size: 38, w: 900 });
        r += `<rect x="130" y="${190 - 360 * hk}" width="70" height="${360 * hk}" rx="12" fill="${EL.hair}"/>` + text(165, 234, 'かみ', { size: 38, w: 900 });
        r += pop(lab(0, 0, 'とても ちがう！', 1, { col: C.red, size: 40 }), t, c2 + 2.6, -40, -120);
        out += g(pop(r, t, c2 + 0.4, 0, 0), { x: 1400, y: 480, o: rO });
        out += pop(lab(0, 0, 'はやさは そんなに ちがわない', 1, { col: C.accent, size: 38 }), t, c2 + 0.8, 520, 800);
      }
      out += kidShow('K', t, 1060, 860, { s: 0.6, start: cue(3) - 0.6, n: 0, end: c4 + 0.5, bubble: false }) + talkBubble('K', 1400, 800, 1112, 752);
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, c4 + 0.4, 1100, 520);
    }
    return out;
  },
});

// 4. けの いっしょう：のびる → とまる → やすむ → ぬけて あたらしい け
SCENES.push({
  id: 'cycle',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const cStop = c1 + (cueE(1) - c1) * 0.52;
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'けの いっしょう', { size: 64, w: 900 }), t, c0 + 0.2, 560, 170);
    // じき
    const ph = t < cStop ? 0 : t < c2 ? 1 : 2;
    const phase = ['grow', 'stop', 'rest'][ph];
    // のびる：け が のびる、とまる：そのまま、やすむ：ねもとが あがる、ぬける：ふるい けが ぬけて あたらしい けが のびる
    const gl = eo(prog(t, c1 + 0.3, cStop - c1 - 0.3));
    const rise = eio(prog(t, c2 + 0.4, 1.6));
    const len = lerp(60, 260, gl), depth = lerp(300, 170, rise);
    const shed = prog(t, c3 + 0.8, 2.4), nwk = prog(t, c3 + 2.2, 3.0);
    const isShed = t > c3 + 0.6;
    let f = follicle(t, { len, depth: isShed ? lerp(170, 300, eio(prog(t, c3 + 1.6, 1.4))) : depth, phase: isShed ? (nwk > 0 ? 'grow' : 'rest') : phase, old: isShed ? { len, k: shed } : null, nw: lerp(-40, 160, eo(nwk)) });
    out += pop(f, t, c0 + 0.4, 560, 230);
    out += g(tag(560, 230 + 200 + (isShed ? 300 : depth) + 22, 1000, 640, 'ねもと', 1, { col: EL.bulb, size: 36 }), { o: prog(t, c1 + 0.6, 0.3) * (1 - prog(t, c3 - 0.2, 0.3)) });
    // じきの チップ（いまの じきに わく）
    const chipY = [340, 500, 660];
    PH.forEach(([s, col], i) => {
      const st = i === 0 ? c1 : i === 1 ? cStop : c2;
      const on = (!isShed && i === ph) || (isShed && i === 0 && nwk > 0);
      const w = 360;
      let ch = `<rect x="${-w / 2}" y="-56" width="${w}" height="112" rx="56" fill="${on ? col : '#fff'}" stroke="${col}" stroke-width="8"/>` + ctext(0, 3, s, { size: 52, w: 900, fill: on ? '#fff' : col });
      out += pop(ch, t, st, 1340, chipY[i]);
      if (i < 2) out += g(arrow2(1340, chipY[i] + 62, 1340, chipY[i + 1] - 62, C.muted, 8), { o: prog(t, i === 0 ? cStop : c2, 0.3) });
    });
    // やすむ → ぬけて あたらしい け（もどる やじるし）
    const bO = prog(t, c3 - 0.2, 0.4);
    if (bO > 0) {
      out += g(`<path d="M 1530 660 Q 1680 500 1530 340" fill="none" stroke="${EL.grow}" stroke-width="10" stroke-linecap="round"/>` + arrow2(1560, 380, 1530, 340, EL.grow, 10), { o: bO });
      out += pop(lab(0, 0, 'ぬけて、あたらしい けが はえる', 1, { col: EL.grow, size: 38 }), t, c3 + 0.6, 1340, 800);
    }
    out += pop(lab(0, 0, 'ねもとに のこった まま', 1, { col: EL.rest, size: 34 }), t, c2 + 1.6, 1340, 800, { end: c3 + 0.4 });
    return out;
  },
});

// 5. のびる じき：かみは 2〜6ねん、まつげは やく 34にち（ひとまわり やく 90にち）
SCENES.push({
  id: 'period',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const X0 = 380, YR = 240; // 1ねん
    // かみの れつ
    const hO = prog(t, c0 - 0.2, 0.4) * (1 - prog(t, c3 - 0.6, 0.5));
    if (hO > 0) {
      let h = '';
      h += g(faceFront(t, { hair: lerp(118, 360, eo(prog(t, c0 + 0.6, 3))), lash: 30 }), { x: 170, y: 270, s: 0.42 });
      h += lab(170, 470, 'かみ', 1, { size: 40 });
      h += `<line x1="${X0}" y1="300" x2="${X0 + YR * 6}" y2="300" stroke="${C.line}" stroke-width="44" stroke-linecap="round"/>`;
      const gk = eo(prog(t, c0 + 0.6, 2.6));
      // 2〜6ねん（はんい）
      h += `<line x1="${X0}" y1="300" x2="${X0 + YR * 2 * gk}" y2="300" stroke="${EL.grow}" stroke-width="44" stroke-linecap="round"/>`;
      const rk = eo(prog(t, c0 + 2.4, 1.6));
      if (rk > 0) h += `<line x1="${X0 + YR * 2}" y1="300" x2="${X0 + YR * (2 + 4 * rk)}" y2="300" stroke="${EL.grow}" stroke-width="44" stroke-linecap="round" stroke-dasharray="2 22" opacity="0.9"/><line x1="${X0 + YR * 2}" y1="300" x2="${X0 + YR * (2 + 4 * rk)}" y2="300" stroke="${EL.grow}" stroke-width="44" stroke-linecap="round" opacity="0.45"/>`;
      for (let y = 0; y <= 6; y++) h += `<line x1="${X0 + YR * y}" y1="336" x2="${X0 + YR * y}" y2="354" stroke="${C.muted}" stroke-width="4"/>` + text(X0 + YR * y, 384, y ? y + 'ねん' : '0', { size: 30, w: 700, fill: C.muted });
      h += pop(lab(0, 0, 'のびる じき：2〜6ねん', 1, { col: EL.grow, size: 42 }), t, c0 + 2.6, X0 + YR * 4, 220);
      h += pop(lab(0, 0, 'なんねんも のびる → ながく なる', 1, { col: C.ink, size: 36 }), t, c1 + 0.4, X0 + YR * 3, 470);
      out += g(h, { o: hO });
      // まつげの れつ（おなじ ものさし）
      const lO = prog(t, c2 - 0.3, 0.4);
      if (lO > 0) {
        let l = zoomCircle('zpl', 80, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 24, s: 0.34 }), { bg: EL.skin, col: EL.lash }) ;
        l = g(l, { x: 170, y: 640 }) + text(170, 760, 'まつげ', { size: 42, w: 900 });
        l += `<line x1="${X0}" y1="640" x2="${X0 + YR * 6}" y2="640" stroke="${C.line}" stroke-width="44" stroke-linecap="round"/>`;
        const lk = eo(prog(t, c2 + 0.6, 0.8));
        l += `<rect x="${X0 - 22}" y="618" width="${22 + YR * 34 / 365 * lk}" height="44" rx="22" fill="${EL.grow}"/>`;
        l += g(`<circle cx="${X0 + 8}" cy="640" r="46" fill="none" stroke="${C.red}" stroke-width="7"/>` + tag(X0 + 8, 594, X0 + 260, 540, 'やく 34にち', 1, { col: EL.grow, size: 40 }), { o: prog(t, c2 + 1.4, 0.3) });
        l += pop(lab(0, 0, 'ひとつき くらいで とまる', 1, { col: C.red, size: 40 }), t, c2 + 3.4, X0 + YR * 3.6, 560);
        out += g(l, { o: lO });
      }
    }
    // まつげの ひとまわり（やく 90にち）
    const rO = prog(t, c3 - 0.05, 0.5);
    if (rO > 0) {
      const CX = 700, CY = 520, R = 250, A = 34 / 90;
      const arc = (a0, a1, col, w = 70) => { const p0 = [CX + R * Math.sin(a0 * 2 * Math.PI), CY - R * Math.cos(a0 * 2 * Math.PI)], p1 = [CX + R * Math.sin(a1 * 2 * Math.PI), CY - R * Math.cos(a1 * 2 * Math.PI)]; return `<path d="M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A ${R} ${R} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}"/>`; };
      let r = `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${C.line}" stroke-width="70"/>`;
      const k = prog(t, c3 + 0.3, 5.0);
      r += arc(0, Math.max(0.001, Math.min(A, k)), EL.grow);
      if (k > A) r += arc(A, Math.min(0.999, k), EL.rest);
      // いまの いち
      const a = Math.min(0.999, k) * 2 * Math.PI;
      r += `<circle cx="${CX + R * Math.sin(a)}" cy="${CY - R * Math.cos(a)}" r="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`;
      r += text(CX, CY - 40, 'ひとまわり', { size: 44, w: 900 }) + text(CX, CY + 30, 'やく 90にち', { size: 64, w: 900, fill: C.accent }) + text(CX, CY + 96, '（3かげつ くらい）', { size: 32, w: 700, fill: C.muted });
      r += g(lab(CX + 330, CY - 210, 'のびる 34にち', 1, { col: EL.grow, size: 38 }), { o: prog(t, c3 + 0.6, 0.3) });
      r += g(lab(CX - 340, CY + 220, 'やめて、やすむ', 1, { col: EL.rest, size: 38 }), { o: prog(t, c3 + 2.4, 0.3) });
      r += g(lab(CX - 300, CY - 230, 'はえかわる', 1, { col: C.accent, size: 38 }), { o: prog(t, c3 + 5.2, 0.3) });
      out += g(r, { o: rO });
      // まつげが はえかわる 目
      const lens = Array.from({ length: 11 }, (_, i) => lashLife(t, i, { speed: 0.2, max: 60 }));
      out += pop(zoomCircle('zpr', 230, g(eyeBig(lens), { y: 40, s: 0.9 }), { bg: EL.skin }), t, c3 + 0.8, 1440, 500);
    }
    return out;
  },
});

// 6. のびる じきで ながさが きまる：まつげ やく 4ミリ、かみ 40センチ いじょう
SCENES.push({
  id: 'length',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c4 - 0.5, 0.5);
    if (aO > 0) {
      let a = '';
      // しき
      a += pop(`<rect x="-640" y="-56" width="1280" height="112" rx="56" fill="${C.ochreSoft}"/>` + ctext(0, 3, 'のびる ながさ ＝ いちにちの ぶん × のびる ひにち', { size: 44, w: 900, fill: C.ochre }), t, c0 + 0.4, 960, 200);
      // まつげ
      const r1 = prog(t, c1 - 0.2, 0.4);
      if (r1 > 0) {
        let p = text(-560, 0, 'まつげ', { size: 44, w: 900, anchor: 'start' }) + text(-380, 0, '0.12ミリ × 34にち', { size: 44, w: 700, anchor: 'start' });
        p += g(text(60, 0, '＝ やく 4ミリ', { size: 52, w: 900, fill: EL.grow, anchor: 'start' }), { o: prog(t, c1 + 2.6, 0.3) });
        p += g(lab(520, 0, 'けいさん', 1, { col: C.muted, size: 28 }), { o: prog(t, c1 + 3.0, 0.3) });
        a += g(p, { x: 960, y: 340, o: r1 });
      }
      const r2 = prog(t, c2 - 0.2, 0.4);
      if (r2 > 0) {
        let p = text(-560, 0, 'かみ', { size: 44, w: 900, anchor: 'start' }) + text(-380, 0, '0.3ミリ × 4ねん', { size: 44, w: 700, anchor: 'start' });
        p += g(text(60, 0, '＝ 40センチ いじょう', { size: 52, w: 900, fill: EL.hair, anchor: 'start' }), { o: prog(t, c2 + 2.8, 0.3) });
        p += g(lab(720, 0, 'けいさん', 1, { col: C.muted, size: 28 }), { o: prog(t, c2 + 3.2, 0.3) });
        a += g(p, { x: 960, y: 450, o: r2 });
      }
      // ものさし（おなじ わりあい）
      const sO = prog(t, c1 + 2.8, 0.4);
      if (sO > 0) {
        const X0 = 260, PX = 1400 / 42; // 1センチ
        let s = `<rect x="${X0 - 20}" y="560" width="${PX * 42 + 40}" height="60" rx="10" fill="#f6e9c8" stroke="${C.ochre}" stroke-width="4"/>`;
        for (let c = 0; c <= 42; c++) s += `<line x1="${X0 + c * PX}" y1="560" x2="${X0 + c * PX}" y2="${c % 10 ? 580 : 600}" stroke="${C.ochre}" stroke-width="${c % 10 ? 2 : 4}"/>` + (c % 10 ? '' : text(X0 + c * PX, 640 - 2, c + 'センチ', { size: 24, w: 700, fill: C.ochre }));
        // まつげ 4ミリ
        s += `<rect x="${X0}" y="700" width="${0.4 * PX}" height="16" rx="8" fill="${EL.lash}"/>` + text(X0 + 50, 712, 'まつげ', { size: 30, w: 900, anchor: 'start' });
        s += g(`<circle cx="${X0 + 7}" cy="708" r="40" fill="none" stroke="${C.red}" stroke-width="6"/>`, { o: prog(t, c1 + 3.6, 0.3) });
        // かみ
        const hk = eo(prog(t, c2 + 3.0, 1.8));
        if (hk > 0) s += `<path d="M ${X0} 800 Q ${X0 + 42 * PX * hk * 0.5} ${800 - 16 * Math.sin(t * 2)} ${X0 + 42 * PX * hk} 800" fill="none" stroke="${EL.hair}" stroke-width="16" stroke-linecap="round"/>` + g(text(X0 - 10, 750 + 100, 'かみ', { size: 30, w: 900, anchor: 'start' }), { o: hk });
        a += g(s, { o: sO });
      }
      out += g(a, { o: aO });
      out += kidShow('S', t, 1780, 860, { s: 0.46, start: cue(3) - 0.7, n: 0, end: c4, bubble: false }) + talkBubble('S', 1420, 700, 1748, 694);
    }
    // まつげは、ながく なる まえに ぬけて、つぎの まつげに
    const bO = prog(t, c4 - 0.3, 0.5);
    if (bO > 0) {
      const lens = Array.from({ length: 11 }, (_, i) => lashLife(t, i, { speed: 0.24, max: 64 }));
      out += g(pop(zoomCircle('zle', 320, g(eyeBig(lens), { y: 50, s: 1.2 }), { bg: EL.skin }), t, c4 - 0.3, 0, 0), { x: 760, y: 450, o: bO });
      out += pop(lab(0, 0, 'ながく なる まえに', 1, { col: EL.stop, size: 42 }), t, c4 + 1.2, 1460, 300);
      out += pop(lab(0, 0, 'ぬけて', 1, { col: EL.rest, size: 42 }), t, c4 + 3.0, 1460, 430);
      out += pop(lab(0, 0, 'つぎの まつげに かわる', 1, { col: EL.grow, size: 42 }), t, c4 + 4.4, 1460, 560);
      out += g(arrow2(1460, 335, 1460, 395, C.muted, 7) + arrow2(1460, 465, 1460, 525, C.muted, 7), { o: prog(t, c4 + 3.0, 0.3) });
    }
    return out;
  },
});

// 7. しらべた けんきゅう：おとなの おんなの ひと 29にん、4にんは 9かげつ まいしゅう
SCENES.push({
  id: 'study',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    // カメラで まつげを うつす
    const cam = `<rect x="-120" y="-80" width="240" height="160" rx="22" fill="#4a4f55"/><rect x="-70" y="-108" width="80" height="34" rx="8" fill="#4a4f55"/><circle cx="0" cy="0" r="58" fill="#2b2f33" stroke="#8f969c" stroke-width="10"/><circle cx="0" cy="0" r="30" fill="#3c6a8a"/><circle cx="-12" cy="-12" r="10" fill="#fff" opacity="0.6"/>`;
    const flash = win(t, c0 + 4.0, c0 + 4.4, 0.1);
    let a = g(cam, { x: 0, y: 0 }) + `<circle cx="-90" cy="-60" r="16" fill="#fff6b0" opacity="${flash}"/>`;
    out += pop(a, t, c0 + 0.4, 420, 380);
    out += pop(zoomCircle('zst', 200, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 30, s: 0.8 }), { bg: EL.skin }), t, c0 + 0.8, 900, 380);
    out += g(arrow2(560, 380, 680, 380, C.muted, 8), { o: prog(t, c0 + 1.0, 0.3) });
    out += `<rect width="1920" height="1080" fill="#fff" opacity="${0.5 * flash}"/>`;
    // 29にん
    const pO = prog(t, c0 + 1.2, 0.4);
    if (pO > 0) {
      let p = text(0, -150, 'おとなの おんなの ひと 29にん', { size: 40, w: 900 });
      for (let i = 0; i < 29; i++) {
        const x = -280 + (i % 10) * 62, y = -70 + Math.floor(i / 10) * 92, on = prog(t, c0 + 1.6 + i * 0.06, 0.2), hi = i < 4 ? prog(t, c1 + 0.4, 0.3) : 0;
        p += g(`<circle cx="0" cy="-16" r="18" fill="${mix('#c9b48a', C.red, hi)}"/><rect x="-18" y="6" width="36" height="40" rx="14" fill="${mix('#c9b48a', C.red, hi)}"/>`, { x, y, o: on });
      }
      out += g(p, { x: 1460, y: 330, o: pO });
    }
    // 4にんは 9かげつ まいしゅう
    const cO = prog(t, c1 - 0.2, 0.4);
    if (cO > 0) {
      const wk = Math.min(39, Math.floor(prog(t, c1 + 0.6, 5.0) * 39) + 1);
      let c = g(calIcon(wk + 'しゅうめ', { col: C.accent, size: 28 }), { x: -260, s: 1.1 });
      c += text(-120, -20, '4にんは、9かげつ', { size: 42, w: 900, fill: C.red, anchor: 'start' }) + text(-120, 40, 'まいしゅう しゃしんを とった', { size: 42, w: 900, anchor: 'start' });
      out += g(pop(c, t, c1 - 0.2, 0, 0), { x: 1250, y: 720, o: cO });
    }
    return out;
  },
});

// 8. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['まつげも まいにち のびる', EL.grow], ['かみは 2〜6ねん', EL.hair], ['まつげは やく 34にち', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'かがみで、じぶんの まつげを みる', C.ink, c1],
        [okIcon(), 'ながい まつげと みじかい まつげを さがす', C.ink, c2],
        [okIcon(), 'みじかいのは、のびている とちゅう かも', C.accent, c3],
        [warnIcon(0.5), 'まつげは ぬかない', C.red, c4],
        [warnIcon(0.5), 'めを こすらない', C.red, c4 + 1.8],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1000, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 96); });
      // 絵：かがみ と まつげ
      let p = card(560, 600, { fill: '#fff' });
      const p1 = win(t, c1 - 0.2, c2 + 0.2, 0.3);
      if (p1 > 0) {
        let q = `<clipPath id="lkm"><rect x="-200" y="-250" width="400" height="460" rx="30"/></clipPath><rect x="-200" y="-250" width="400" height="460" rx="30" fill="${EL.glass}"/><g clip-path="url(#lkm)">${g(faceFront(t, { hair: 200, lash: 34 }), { y: -40, s: 0.95 })}</g><rect x="-200" y="-250" width="400" height="460" rx="30" fill="none" stroke="${EL.frame}" stroke-width="16"/>`;
        q += ctext(0, 260, 'かがみで みる', { size: 38, w: 900 });
        p += g(q, { o: p1 });
      }
      const p2 = prog(t, c2 - 0.1, 0.3) * (1 - prog(t, c4 - 0.3, 0.3));
      if (p2 > 0) {
        const lens = [44, 18, 50, 54, 26, 52, 12, 46, 40];
        let q = g(zoomCircle('zlk', 230, g(eyeBig(lens), { y: 50, s: 0.95 }), { bg: EL.skin }), { y: -30 });
        q += g(`<circle cx="-125" cy="-40" r="30" fill="none" stroke="${C.red}" stroke-width="6"/><circle cx="84" cy="-56" r="30" fill="none" stroke="${C.red}" stroke-width="6"/>`, { o: prog(t, c3 + 0.2, 0.3) });
        q += ctext(0, 260, t < c3 ? 'ながい・みじかい' : 'のびている とちゅう？', { size: 38, w: 900, fill: t < c3 ? C.ink : C.accent });
        p += g(q, { o: p2 });
      }
      const p3 = prog(t, c4 - 0.3, 0.3);
      if (p3 > 0) {
        let q = g(zoomCircle('zlk2', 200, g(eyeBig([30, 38, 44, 48, 46, 40, 34, 28, 22].map(v => v * 1.2)), { y: 30, s: 0.8 }), { bg: EL.skin }), { y: -40 });
        q += g(batsu(46), { x: 170, y: -200, o: prog(t, c4 + 0.4, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.4, 0.3))) });
        q += ctext(0, 260, t < c4 + 1.8 ? 'ぬかない' : 'こすらない', { size: 40, w: 900, fill: C.red });
        p += g(q, { o: p3 });
      }
      b += pop(p, t, c1 + 0.3, 1580, 520);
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
    out += g(text(0, 0, 'くわしくは サイトの「まつげは どうして みじかいまま とまるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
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
