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
const TOPIC = 'ゾウの はな';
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
// ゾウの はな：ゾウの鼻には、骨が入っているの？
// ---------- ゾウの道具 ----------
const EL = { body: '#a7afb8', dark: '#8b949e', deep: '#77808a', ear: '#98a1ab', tusk: '#fff8e6', nail: '#e6e1d6',
  muscle: '#e98477', muscleD: '#c95c50', muscleL: '#f6b3a8', bone: '#fffdf2', boneL: '#bfb39a', nose: '#6fa3d8', lip: '#ee93a8',
  sky: '#d5ecf8', sand: '#e6d3a4', sandD: '#d6c08c', wood: '#b07a45', woodD: '#8c5d30', grass: '#5fae4f' };
// 鼻：つけ根 (x0,y0) から長さ len。af(u) は u（0〜1）の場所での向き（度。0=前、90=下、-90=上）
function trunkGeo(af, { x0 = 400, y0 = -400, len = 430, w0 = 112, w1 = 46, N = 30 } = {}) {
  const pts = []; let x = x0, y = y0; const ds = len / N;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = af(u) * Math.PI / 180;
    pts.push({ x, y, a, w: lerp(w0, w1, u), u });
    x += Math.cos(a) * ds; y += Math.sin(a) * ds;
  }
  return pts;
}
const tSide = (p, sd, k = 0.5) => `${(p.x + sd * Math.sin(p.a) * p.w * k).toFixed(1)} ${(p.y - sd * Math.cos(p.a) * p.w * k).toFixed(1)}`;
function trunkDraw(pts, { fill = EL.body, wr = EL.dark, wrinkles = true } = {}) {
  const e = pts[pts.length - 1], b = pts[0];
  let out = `<circle cx="${b.x}" cy="${b.y}" r="${b.w / 2}" fill="${fill}"/><circle cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" r="${e.w / 2}" fill="${fill}"/>`;
  out += `<path d="M ${pts.map(p => tSide(p, 1)).join(' L ')} L ${pts.slice().reverse().map(p => tSide(p, -1)).join(' L ')} Z" fill="${fill}"/>`;
  if (wrinkles) for (let i = 4; i < pts.length - 1; i += 3) out += `<path d="M ${tSide(pts[i], 1, 0.46)} L ${tSide(pts[i], -1, 0.1)}" stroke="${wr}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`;
  return out;
}
// 鼻の半分（sd=1 前がわ、sd=-1 うしろがわ）
const trunkHalf = (pts, sd, fill) => `<path d="M ${pts.map(p => tSide(p, sd)).join(' L ')} L ${pts.slice().reverse().map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')} Z" fill="${fill}"/>`;
// 鼻の形
const TP = {
  rest: (t = 0) => u => 62 + 38 * Math.sin(u * 2.6) - 70 * u * u * u + Math.sin(t * 1.8) * 9 * u,
  down: u => 48 + 50 * u - 40 * u * u * u,
  up: u => 35 - 170 * u,
  curl: u => 70 + 400 * Math.pow(u, 1.4),
  mouth: u => 75 + 250 * Math.pow(u, 1.2),
  grip: u => 52 + 14 * u + 265 * Math.pow(clamp((u - 0.55) / 0.45), 1.3),
  carry: u => 5 - 25 * u + 265 * Math.pow(clamp((u - 0.55) / 0.45), 1.3),
  wave: t => u => 20 + Math.sin(u * 5 - t * 3) * 55 * u,
  side: u => 10 + 60 * Math.sin(u * 3.1),
};
const tmix = (f1, f2, k) => u => lerp(f1(u), f2(u), k);
function poseAt(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return tmix(keys[i - 1][1], keys[i][1], eio(prog(t, keys[i - 1][0], keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
}
const curlC = pts => { const q = pts.filter(p => p.u >= 0.66); return [q.reduce((a, p) => a + p.x, 0) / q.length, q.reduce((a, p) => a + p.y, 0) / q.length]; };
// ゾウ（右向き、足もとが 0,0）。af は鼻の形。hold(pts) は { behind, front }（鼻のうしろ・前に描くもの）
function elephant(t, af, { tr = {}, hold = null, eye = 'open', trunkFn = null } = {}) {
  const pts = trunkGeo(af, tr), h = hold ? hold(pts) : {};
  const ear = Math.sin(t * 1.7) * 5, tail = Math.sin(t * 2.3) * 8;
  const leg = (x, col, y1 = 0) => `<rect x="${x - 50}" y="-250" width="100" height="${250 + y1}" rx="38" fill="${col}"/>` +
    [-28, 0, 28].map(d => `<path d="M ${x + d - 12} ${y1} a 12 13 0 0 1 24 0 Z" fill="${EL.nail}" opacity="0.9"/>`).join('');
  let o = `<path d="M -285 -420 Q ${-350 + tail} -360 ${-332 + tail * 1.6} -240" stroke="${EL.dark}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="${-332 + tail * 1.6}" cy="-236" r="15" fill="${EL.deep}"/>`;
  o += leg(-110, EL.dark, -10) + leg(230, EL.dark, -10);
  o += `<ellipse cx="0" cy="-350" rx="300" ry="195" fill="${EL.body}"/>`;
  o += leg(-200, EL.body) + leg(140, EL.body);
  o += `<circle cx="300" cy="-450" r="150" fill="${EL.body}"/>`;
  o += `<path d="M 330 -335 Q 372 -300 410 -330 L 380 -372 Z" fill="${EL.dark}"/>`;  // 下あご
  o += (h.behind || '') + (trunkFn ? trunkFn(pts) : trunkDraw(pts));
  o += `<path d="M 372 -352 Q 420 -318 474 -322 Q 430 -342 400 -376 Z" fill="${EL.tusk}"/>`;
  o += `<g transform="rotate(${ear} 250 -500)"><ellipse cx="205" cy="-425" rx="92" ry="128" fill="${EL.ear}"/><path d="M 262 -520 Q 300 -430 250 -330" fill="none" stroke="${EL.dark}" stroke-width="6" stroke-linecap="round" opacity="0.6"/></g>`;
  if (eye === 'happy') o += `<path d="M 346 -488 Q 360 -504 374 -488" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  else o += `<circle cx="360" cy="-492" r="13" fill="${C.ink}"/><circle cx="364" cy="-497" r="4.5" fill="#fff"/>`;
  o += `<circle cx="340" cy="-440" r="16" fill="#e9a9a0" opacity="0.5"/>`;
  return o + (h.front || '');
}
const elAt = (inner, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
// 丸太（横むき）・草
const logShape = (len = 300, r = 34) => `<rect x="${-len / 2}" y="${-r}" width="${len}" height="${r * 2}" rx="${r}" fill="${EL.wood}"/><ellipse cx="${len / 2 - 10}" cy="0" rx="12" ry="${r - 6}" fill="#d9b98a"/><path d="M ${-len / 2 + 40} -10 h 90 M ${-len / 2 + 70} 12 h 120" stroke="${EL.woodD}" stroke-width="5" stroke-linecap="round"/>`;
const grassTuft = (s = 1) => `<g transform="scale(${s})">` + [-40, -24, -8, 8, 24, 40].map((d, i) => `<path d="M ${d * 0.5} 26 Q ${d * 0.8} -10 ${d * 1.3} ${-44 - (i % 2) * 14}" stroke="${i % 2 ? '#4c9a41' : EL.grass}" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('') + '</g>';
const boneIcon = (len = 200, r = 16, fill = EL.bone, st = EL.boneL) => `<g stroke="${st}" stroke-width="5" fill="${fill}"><rect x="${-len / 2}" y="${-r * 0.6}" width="${len}" height="${r * 1.2}" rx="${r * 0.6}"/>` +
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => `<circle cx="${a * len / 2}" cy="${b * r * 0.75}" r="${r}"/>`).join('') + `</g><rect x="${-len / 2 - 4}" y="${-r * 0.6 + 2.5}" width="${len + 8}" height="${r * 1.2 - 5}" fill="${fill}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// うで（肩が 0,0。a1 上うで・a2 ひじ・a3 手首の曲がり、度）。bones 0〜1 で骨が見える
function armDraw(a1, a2, a3, { bones = 0, rings = 0, t = 0 } = {}) {
  const r = d => d * Math.PI / 180, U = 330, F = 290, H = 96;
  const E = [Math.cos(r(a1)) * U, Math.sin(r(a1)) * U], b2 = a1 + a2, W = [E[0] + Math.cos(r(b2)) * F, E[1] + Math.sin(r(b2)) * F], b3 = b2 + a3;
  const Hd = [W[0] + Math.cos(r(b3)) * H, W[1] + Math.sin(r(b3)) * H];
  const ln = (p, q, w, col, o = 1) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const sk = mix(CH.skin, '#fbe9dc', bones * 0.6);
  let o = ln([0, 0], E, 128, sk) + ln(E, W, 108, sk) + ln(W, Hd, 92, sk);
  o += `<g transform="translate(${Hd[0]} ${Hd[1]}) rotate(${b3})"><ellipse cx="34" cy="0" rx="56" ry="50" fill="${sk}"/><ellipse cx="6" cy="-50" rx="34" ry="17" fill="${sk}" transform="rotate(-28 6 -50)"/></g>`;
  o += `<g transform="rotate(${a1})"><rect x="-90" y="-78" width="170" height="156" rx="40" fill="${C.blueUi}"/></g>`;
  if (bones > 0) {
    const off = (p, q, d) => { const n = [-(q[1] - p[1]), q[0] - p[0]], L = Math.hypot(...n); return [[p[0] + n[0] / L * d, p[1] + n[1] / L * d], [q[0] + n[0] / L * d, q[1] + n[1] / L * d]]; };
    const sh = (p, q, k1, k2) => [[lerp(p[0], q[0], k1), lerp(p[1], q[1], k1)], [lerp(p[0], q[0], k2), lerp(p[1], q[1], k2)]];
    const bone = (p, q, w) => ln(p, q, w + 8, EL.boneL) + ln(p, q, w, EL.bone);
    let b = bone(...sh([0, 0], E, 0.3, 0.9), 34);
    const fa = sh(E, W, 0.1, 0.93); b += bone(...off(...fa, -17), 20) + bone(...off(...fa, 17), 20);
    b += bone(...sh(W, Hd, 0.25, 1.25), 30);
    o += g(b, { o: bones });
  }
  if (rings > 0) [E, W].forEach((p, i) => { o += `<circle cx="${p[0]}" cy="${p[1]}" r="${(i ? 64 : 76) + Math.sin(t * 5) * 4}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="20 12" opacity="${rings}"/>`; });
  return { svg: o, E, W, Hd };
}

// 1. つかみ：力もちの長い鼻
const zooBg = () => `<rect width="1920" height="1080" fill="${EL.sky}"/>` + cloud(300, 210, 0.8) + cloud(1500, 170, 0.6, '#fff', 0.85) +
  tree(120, 720, 1.5, '#5aa85a') + tree(1830, 720, 1.3, '#4f9a55') + tree(1500, 700, 0.9, '#62b062') +
  `<path d="M 0 700 Q 480 660 960 700 T 1920 690 L 1920 1080 L 0 1080 Z" fill="${EL.sand}"/><ellipse cx="500" cy="930" rx="260" ry="30" fill="${EL.sandD}" opacity="0.6"/><ellipse cx="1400" cy="990" rx="320" ry="34" fill="${EL.sandD}" opacity="0.6"/>`;
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = zooBg() + topBadge();
    const EX = 640, EY = 820, ES = 0.95;
    const a = cue(1), D = cueE(1) - cue(1), at = k => a + D * k;
    const rest = TP.rest(t);
    const af = poseAt(t, [[at(0), rest], [at(0.11), TP.down], [at(0.15), TP.down], [at(0.3), TP.mouth], [at(0.36), TP.mouth], [at(0.47), TP.grip], [at(0.51), TP.grip], [at(0.64), TP.carry], [at(0.74), TP.carry], [at(0.84), TP.grip], [at(0.88), TP.grip], [at(1.0), TP.curl], [cueE(1) + 0.9, TP.curl], [cueE(1) + 1.6, rest]]);
    // 草（地面）と丸太おき
    const dTip = trunkGeo(TP.down).pop(), gp = curlC(trunkGeo(TP.grip));
    const gx = EX + dTip.x * ES + 30, gy = EY + dTip.y * ES;
    const grassOn = t < at(0.13), carried = t >= at(0.13) && t < at(0.33);
    out += elAt(grassTuft(1.1), gx + 70, gy + 10, 1) + (grassOn ? elAt(grassTuft(1), gx, gy, 1) : '');
    const lx = EX + gp[0] * ES, ly = EY + gp[1] * ES;
    out += `<rect x="${lx - 120}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/><rect x="${lx + 94}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/>`;
    const holding = t >= at(0.5) && t < at(0.85);
    if (!holding) out += elAt(logShape(), lx, ly, ES);
    out += elAt(elephant(t, af, {
      eye: t > at(0.3) && t < cueE(1) ? 'happy' : 'open',
      hold: pts => {
        const e = pts[pts.length - 1], c = curlC(pts);
        return { behind: holding ? elAt(logShape(), c[0], c[1], 1) : '', front: carried ? g(grassTuft(0.9), { x: e.x, y: e.y, o: 1 - prog(t, at(0.3), D * 0.03) }) : '' };
      },
    }), EX, EY, ES);
    // ことば
    const tags = [['くさを つかむ', 0.02, 0.36], ['おもい ものを もちあげる', 0.46, 0.86], ['くるっと まるめる', 0.9, 1.25]];
    tags.forEach(([s, k0, k1]) => { out += pop(badge(s, { fill: C.accent, size: 44 }), t, at(k0), 640, 180, { end: at(k1) }); });
    // 子どもたち
    out += kidShow('S', t, 1610, 850, { s: 0.5, start: 0.3, n: 0, side: 'left', look: [-7, -3], enter: 'pop' });
    out += kidShow('B', t, 1770, 850, { s: 0.5, start: 0.5, n: 1, bubble: false, look: [-7, -3], enter: 'pop', eyes: t > cue(1) ? 'wide' : 'open' });
    // ふしぎ：鼻の中に骨は？
    const qO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (qO > 0) {
      const c = card(560, 250) + g(boneIcon(220, 20), { x: -90, y: -30 }) + text(150, -30, '？', { size: 130, w: 900, fill: C.ochre }) + text(0, 76, 'はなの なかに ほねは ある？', { size: 36, w: 900 });
      out += g(c, { x: 1380, y: 300 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: qO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ゾウの <tspan fill="${C.blueUi}">はな</tspan>には、</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.redUi}">ほね</tspan>が はいって いるの？</text>`, { x: 960, y: 590, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(elAt(elephant(t, TP.rest(t)), -40, 150, 0.36) + g(boneIcon(150, 15), { x: 250, y: 60 }) + text(380, 56, '？', { size: 90, w: 900, fill: C.ochre }), t, t0 + 1.8, 860, 760);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうなっていると思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'ほねは なくて、きんにくが つまっている'], ['②', 'ちいさな ほねが、たくさん つながっている'], ['③', 'ながい ほねが、1ぽんだけ とおっている']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 46, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('B', t, 1710, 900, { s: 0.8, start: 0, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7], enter: 'pop' });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1620, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うでは、関節で曲がる
SCENES.push({
  id: 'arm',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'じぶんの うで', { size: 60, w: 900 }), t, 0.3, 960, 190);
    // 曲げのばし（ひじ → 手首）
    const stop = eio(prog(t, cue(1) - 0.4, 0.6)) * (1 - eio(prog(t, cue(2) + 2.2, 0.8)));
    const w1 = 0.5 - 0.5 * Math.cos((t - 0.8) * 2.0), w2 = Math.sin((t - 0.8) * 4.0);
    const a2 = -lerp(lerp(12, 100, t > 0.8 ? w1 : 0), 55, stop), a3 = lerp(t > 0.8 ? w2 * 32 : 0, 0, stop);
    const bones = prog(t, cue(2) + 0.3, 0.8);
    const A = armDraw(4, a2, a3, { bones, rings: Math.max(win(t, cue(0) + 2.2, cue(1) - 0.2, 0.3), prog(t, cue(2) + 2.6, 0.4)), t });
    const SX = 330, SY = 640;
    out += `<g transform="translate(${SX} ${SY})">${A.svg}</g>`;
    const P = p => [SX + p[0], SY + p[1]];
    const [ex, ey] = P(A.E), [wx, wy] = P(A.W);
    out += g(badge('ひじ', { fill: C.redUi, size: 42 }), { x: ex + 10, y: ey + 130, o: win(t, cue(0) + 2.4, cue(1) - 0.2, 0.3) });
    out += g(badge('てくび', { fill: C.redUi, size: 42 }), { x: wx + 190, y: wy, o: win(t, cue(0) + 3.2, cue(1) - 0.2, 0.3) });
    // あいだは曲がらない
    const mO = win(t, cue(1) + 0.2, cue(2) - 0.1, 0.3);
    if (mO > 0) {
      const mx = (ex + wx) / 2, my = (ey + wy) / 2;
      out += `<line x1="${ex + 150}" y1="${ey - 20}" x2="${wx + 150}" y2="${wy + 30}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round" opacity="${mO}"/>`;
      out += g(badge('ここは まがらない', { fill: C.blueUi, size: 44 }), { x: mx + 420, y: my, o: mO });
    }
    // 骨と関節
    out += pop(badge('ほね', { fill: '#8d8168', size: 40 }), t, cue(2) + 0.9, SX + 170, SY - 130, { end: cue(3) + 30 });
    out += pop(badge('かんせつ（ほねと ほねの つなぎめ）', { fill: C.redUi, size: 44 }), t, cue(2) + 2.8, 1280, 420);
    const jO = prog(t, cue(2) + 3.0, 0.4);
    if (jO > 0) out += `<path d="M 960 450 L ${ex + 70} ${ey - 40} M 1080 462 L ${wx + 60} ${wy + 30}" stroke="${C.redUi}" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 14" opacity="${jO}"/>`;
    out += pop(card(820, 130, { fill: C.ochreSoft }) + text(0, 2, 'まがる ところが きまっている', { size: 50, w: 900 }), t, cue(3) + 0.3, 1330, 640);
    return out;
  },
});

// 4. ゾウの鼻には、骨がない
SCENES.push({
  id: 'nobone',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 390, EY = 840;
    out += `<ellipse cx="${EX + 30}" cy="${EY}" rx="420" ry="26" fill="${C.line}"/>`;
    const af = TP.rest(t * 0.6), pts = trunkGeo(af), mp = pts[17];
    out += elAt(elephant(t, af), EX, EY, 1);
    // ルーペの中
    const LX = 1150, LY = 420, R = 200;
    const lk = eo(prog(t, cue(0) + 0.5, 0.8));
    if (lk > 0) {
      const sx = EX + mp.x, sy = EY + mp.y;
      out += g(`<circle cx="${sx}" cy="${sy}" r="46" fill="none" stroke="${C.blueUi}" stroke-width="8"/><path d="M ${sx + 44} ${sy - 16} L ${LX - R + 8} ${LY + 60}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: lk });
      const open = eo(prog(t, cue(1) - 0.2, 0.8));   // 中が見える
      const mus = prog(t, cue(2) - 0.1, 1.6);        // 筋肉がうまる
      let v = `<clipPath id="lensc"><circle cx="0" cy="0" r="${R}"/></clipPath><g clip-path="url(#lensc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="#f1f7fa"/>`;
      v += `<rect x="-170" y="${-R}" width="340" height="${R * 2}" fill="${EL.body}"/>`;
      [-150, -60, 40, 130].forEach(y => { v += `<path d="M -170 ${y} q 60 16 120 4" stroke="${EL.dark}" stroke-width="6" fill="none" opacity="0.5"/>`; });
      v += `<rect x="-128" y="${-R}" width="256" height="${R * 2}" fill="${mix(EL.body, '#fbe3dc', open)}"/>`;
      if (mus > 0) {
        v += `<rect x="-128" y="${-R}" width="256" height="${R * 2 * eo(mus)}" fill="${EL.muscle}"/>`;
        for (let i = 0; i < 9; i++) { const x = -112 + i * 28; v += `<line x1="${x}" y1="${-R}" x2="${x}" y2="${-R + R * 2 * eo(mus)}" stroke="${i % 2 ? EL.muscleD : EL.muscleL}" stroke-width="7" opacity="0.8"/>`; }
      }
      v += '</g>';
      v += `<circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><rect x="${R * 0.66}" y="${R * 0.74}" width="34" height="112" rx="17" fill="${C.ochre}" transform="rotate(-42 ${R * 0.7} ${R * 0.7})"/>`;
      v += g(text(0, 0, '？', { size: 190, w: 900, fill: '#fff' }), { o: 1 - open });
      // 骨のかげ → ばつ
      const bo = win(t, cue(1) + 0.4, cue(2) - 0.1, 0.35);
      if (bo > 0) {
        v += g(`<g transform="rotate(90)" opacity="0.75">${boneIcon(250, 26, '#ffffff', '#b9ad95')}</g>`, { o: bo });
        v += g(cross(0, 0, 1.25), { o: bo * prog(t, cue(1) + 1.9, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(1) + 1.9, 0.3))) });
      }
      out += g(v, { x: LX, y: LY, s: lerp(0.5, 1, lk), o: lk });
      out += pop(badge('ほねは 1ぽんも ない', { fill: C.redUi, size: 48 }), t, cue(1) + 2.2, LX, 760, { end: cue(2) - 0.1 });
      out += pop(badge('きんにくが ぎっしり', { fill: EL.muscleD, size: 48 }), t, cue(2) + 1.0, LX, 760);
    }
    // カメレオン（ルーペのほうを向く）。吹き出しのしっぽは頭へ
    out += pop(`<g transform="scale(-0.62 0.62)">${chameleon(NOW.t, { holdLens: true, mouth: lineOf('K') ? 'open' : 'smile' })}</g>`, t, cue(2) + 1.4, 1720, 850);
    out += talkBubble('K', 1560, 610, 1640, 742);
    return out;
  },
});

// 5. 鼻と上くちびるが合わさって、のびたもの
SCENES.push({
  id: 'lip',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 480, EY = 840;
    out += `<ellipse cx="${EX + 30}" cy="${EY}" rx="420" ry="26" fill="${C.line}"/>`;
    const grow = eio(prog(t, cue(0) + 2.6, 3.0));
    const colK = 1 - prog(t, cue(1) - 0.2, 0.9);
    const mv = t - cue(1);
    const rest = TP.rest(t);
    const af = poseAt(t, [[cue(1) + 0.3, rest], [cue(1) + 1.4, TP.up], [cue(1) + 2.2, TP.up], [cue(1) + 3.3, TP.curl], [cue(1) + 4.0, TP.curl], [cue(1) + 5.0, TP.wave(t)], [cue(1) + 60, TP.wave(t)]]);
    const tr = { len: lerp(90, 430, grow), w1: lerp(84, 46, grow) };
    out += elAt(elephant(t, af, {
      tr, eye: mv > 0.3 ? 'happy' : 'open',
      trunkFn: pts => trunkDraw(pts, { wrinkles: colK < 0.5 }) + g(trunkHalf(pts, 1, EL.nose) + trunkHalf(pts, -1, EL.lip) +
        `<circle cx="${pts[pts.length - 1].x}" cy="${pts[pts.length - 1].y}" r="${pts[pts.length - 1].w / 2 - 4}" fill="${EL.nose}"/>`, { o: colK * prog(t, cue(0) + 0.5, 0.5) }),
    }), EX, EY, 1);
    // 色の見出し
    const lg = (col, s, x, y, st) => pop(`<rect x="-200" y="-44" width="400" height="88" rx="44" fill="#fff" filter="url(#shadow)"/><circle cx="-150" cy="0" r="26" fill="${col}"/>` + text(-106, 2, s, { size: 42, w: 900, anchor: 'start' }), t, st, x, y, { end: cue(1) - 0.1 });
    out += lg(EL.nose, 'はな', 1560, 330, cue(0) + 0.9) + lg(EL.lip, 'うえの くちびる', 1560, 480, cue(0) + 1.7);
    out += pop(text(0, 0, '＋', { size: 64, w: 900, fill: C.muted }), t, cue(0) + 1.7, 1560, 405, { end: cue(1) - 0.1 });
    out += pop(badge('あわさって ながく のびた', { fill: C.accent, size: 44 }), t, cue(0) + 4.2, 1560, 640, { end: cue(1) - 0.1 });
    out += pop(badge('じゆうに うごかせる', { fill: C.blueUi, size: 48 }), t, cue(1) + 0.6, 1590, 380);
    out += pop(badge('きんにくが はったつ', { fill: EL.muscleD, size: 48 }), t, cue(1) + 3.2, 1590, 520);
    return out;
  },
});

// 6. 筋肉の数
const personIcon = () => `<circle cx="0" cy="-92" r="34" fill="#f1c7a8"/><rect x="-40" y="-52" width="80" height="104" rx="30" fill="${C.blueUi}"/><rect x="-36" y="40" width="30" height="78" rx="14" fill="#5a6772"/><rect x="6" y="40" width="30" height="78" rx="14" fill="#5a6772"/><rect x="-74" y="-46" width="28" height="84" rx="14" fill="#f1c7a8" transform="rotate(12 -60 -46)"/><rect x="46" y="-46" width="28" height="84" rx="14" fill="#f1c7a8" transform="rotate(-12 60 -46)"/>`;
SCENES.push({
  id: 'muscles',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4);
    if (aO > 0) {
      const n1 = Math.round(650 * eo(prog(t, cue(0) + 1.6, 1.2))), n2 = Math.round(40000 * eo(prog(t, cue(1) + 1.9, 1.6)) / 100) * 100;
      let a = pop(card(700, 320) + g(personIcon(), { x: -230, y: -10, s: 1.05 }) + text(90, -100, 'ひとの からだ ぜんぶ', { size: 38, w: 900 }) +
        text(-70, 30, 'やく', { size: 40, w: 900, fill: C.muted }) + text(140, 30, String(n1), { size: 130, w: 900, fill: C.blueUi }), t, cue(0) + 0.1, 540, 300);
      const tp = trunkGeo(TP.rest(t), { x0: 0, y0: 0, len: 250, w0: 66, w1: 28 });
      a += pop(card(820, 320) + g(trunkDraw(tp), { x: -340, y: -120 }) + text(110, -100, 'ゾウの はな だけ', { size: 38, w: 900 }) +
        text(-170, 30, 'やく', { size: 40, w: 900, fill: C.muted }) + text(120, 30, n2 > 0 ? String(n2) : '？', { size: 130, w: 900, fill: EL.muscleD }), t, cue(1) + 0.1, 1340, 300);
      a += g(text(0, 0, '（きんにくの かず。ゾウの ほうは「…と いわれる」かず）', { size: 30, w: 700, fill: C.muted }), { x: 960, y: 510, o: prog(t, cue(1) + 3.6, 0.4) * (1 - prog(t, cue(2) - 0.2, 0.2)) });
      out += g(a, { o: aO });
      out += kidShow('B', t, 960, 860, { s: 0.6, start: cue(1) + 2.6, n: 0, end: cue(3) - 0.4, side: 'right' });
    }
    // たてと輪
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const X0 = 330, X1 = 1590, CY = 430, RY = 150, MID = 960;
      let b = `<rect x="${X0}" y="${CY - RY}" width="${X1 - X0}" height="${RY * 2}" fill="${EL.muscle}"/><ellipse cx="${X0}" cy="${CY}" rx="46" ry="${RY}" fill="${EL.muscle}"/><ellipse cx="${X1}" cy="${CY}" rx="46" ry="${RY}" fill="${EL.muscleL}" stroke="${EL.muscleD}" stroke-width="6"/>`;
      const k1 = eo(prog(t, cue(3) + 1.2, 1.2)), k2 = eo(prog(t, cue(3) + 3.6, 1.2));
      for (let i = 0; i < 7; i++) { const y = CY - 120 + i * 40; b += `<line x1="${X0}" y1="${y}" x2="${lerp(X0, MID - 20, k1)}" y2="${y}" stroke="${EL.muscleD}" stroke-width="9" stroke-linecap="round"/>`; }
      for (let i = 0; i < 9; i++) { const x = MID + 40 + i * 62; if (i / 9 < k2) b += `<path d="M ${x} ${CY - RY} A 46 ${RY} 0 0 1 ${x} ${CY + RY}" fill="none" stroke="#fff3ef" stroke-width="10" stroke-linecap="round"/>`; }
      b += `<line x1="${MID}" y1="${CY - RY - 26}" x2="${MID}" y2="${CY + RY + 26}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="10 12"/>`;
      b += text(960, 200, 'はなの きんにく', { size: 54, w: 900 });
      b += pop(badge('たてに ならぶ', { fill: EL.muscleD, size: 46 }), t, cue(3) + 1.2, 640, 680);
      b += pop(badge('わのように ならぶ', { fill: C.blueUi, size: 46 }), t, cue(3) + 3.6, 1280, 680);
      b += g(text(960, 780, 'この ふたつが かさなっている', { size: 40, w: 900, fill: C.muted }), { o: prog(t, cue(3) + 5.0, 0.4) });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. 筋肉の力で、重いものも持てる
SCENES.push({
  id: 'power',
  draw(t) {
    let out = zooBg() + topBadge();
    const EX = 470, EY = 820, ES = 0.95;
    const rest = TP.rest(t);
    const af = poseAt(t, [[cue(1) - 0.2, rest], [cue(1) + 0.9, TP.grip], [cue(1) + 1.4, TP.grip], [cue(1) + 2.8, TP.carry], [cue(1) + 60, TP.carry]]);
    const gp = curlC(trunkGeo(TP.grip)), lx = EX + gp[0] * ES, ly = EY + gp[1] * ES;
    out += `<rect x="${lx - 120}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/><rect x="${lx + 94}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/>`;
    const holding = t >= cue(1) + 1.3;
    if (!holding) out += elAt(logShape(), lx, ly, ES);
    const lift = Math.sin(Math.max(0, t - cue(1) - 2.8) * 2.4) * 2;
    out += elAt(elephant(t, u => af(u) + (holding ? lift * u : 0), { eye: holding ? 'happy' : 'open', hold: pts => { const c = curlC(pts); return { behind: holding ? elAt(logShape(), c[0], c[1], 1) : '' }; } }), EX, EY, ES);
    // 筋肉がちぢむ・ゆるむ
    const cO = win(t, cue(0) + 0.2, cue(1) - 0.2, 0.4);
    if (cO > 0) {
      const ph = t - cue(0) - 0.8, k = ph > 0 ? 0.5 - 0.5 * Math.cos(ph * 2.2) : 0;   // 0 ゆるむ 〜 1 ちぢむ
      const half = lerp(210, 130, k), fat = lerp(40, 68, k);
      let c = card(720, 400) + text(0, -140, 'きんにく', { size: 46, w: 900 });
      c += `<rect x="${-half - 60}" y="-20" width="60" height="40" rx="8" fill="${EL.boneL}"/><rect x="${half}" y="-20" width="60" height="40" rx="8" fill="${EL.boneL}"/>`;
      c += `<path d="M ${-half} 0 Q 0 ${-fat * 2} ${half} 0 Q 0 ${fat * 2} ${-half} 0 Z" fill="${EL.muscle}"/>` + [-0.5, 0, 0.5].map(d => `<path d="M ${-half + 20} 0 Q 0 ${d * fat * 2} ${half - 20} 0" fill="none" stroke="${EL.muscleD}" stroke-width="5" opacity="0.7"/>`).join('');
      const sh = k > 0.5;
      c += `<path d="${sh ? 'M -260 110 h 70 m -22 -18 l 22 18 l -22 18 M 260 110 h -70 m 22 -18 l -22 18 l 22 18' : 'M -120 110 h -80 m 22 -18 l -22 18 l 22 18 M 120 110 h 80 m -22 -18 l 22 18 l -22 18'}" stroke="${sh ? EL.muscleD : C.blueUi}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      c += text(0, 110, sh ? 'ちぢむ' : 'ゆるむ', { size: 50, w: 900, fill: sh ? EL.muscleD : C.blueUi });
      out += g(c, { x: 1420, y: 400, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    out += pop(badge('きんにくの ちからで もちあげる', { fill: EL.muscleD, size: 46 }), t, cue(1) + 3.0, 1300, 250);
    out += pop(text(0, 0, 'よいしょ！', { size: 60, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"' }), t, cue(1) + 1.6, 1250, 500, { end: cue(1) + 3.4 });
    return out;
  },
});

// 8. 骨がないから、どの向きにも曲がる
SCENES.push({
  id: 'bend',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 左：うで（決まった所で曲がる）
    const w1 = 0.5 - 0.5 * Math.cos(t * 2.0);
    const A = armDraw(4, -lerp(15, 95, w1), Math.sin(t * 4) * 25, { bones: 1, rings: 1, t });
    out += pop(card(600, 470) + `<g transform="translate(-230 110) scale(0.5)">${A.svg}</g>` + text(0, -180, 'うで', { size: 46, w: 900 }) + text(0, 190, 'きまった ところで まがる', { size: 36, w: 900, fill: C.redUi }), t, 0.3, 370, 440);
    // 右：ゾウの鼻
    const EX = 1060, EY = 840;
    out += `<ellipse cx="${EX + 30}" cy="${EY}" rx="420" ry="26" fill="${C.line}"/>`;
    const c1 = cue(1), rest = TP.rest(t);
    const af = poseAt(t, [[cue(0) + 1.0, rest], [cue(0) + 2.4, TP.side], [cue(0) + 3.6, TP.down], [c1 - 0.3, TP.down], [c1 + 0.8, TP.up], [c1 + 1.5, TP.up], [c1 + 2.6, TP.curl], [c1 + 3.3, TP.curl], [c1 + 4.4, TP.wave(t)], [c1 + 60, TP.wave(t)]]);
    out += elAt(elephant(t, af, { eye: t > c1 ? 'happy' : 'open' }), EX, EY, 1);
    out += pop(badge('ほねも かんせつも ない', { fill: C.redUi, size: 44 }), t, cue(0) + 0.8, 1180, 170, { end: c1 + 0.8 });
    out += pop(badge('どの むきにも じゆうに まがる', { fill: C.blueUi, size: 46 }), t, c1 + 1.0, 1180, 170);
    return out;
  },
});

// 9. 鼻の大きさ（京都市動物園のトモ）
SCENES.push({
  id: 'size',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('きょうとし どうぶつえんに いた ゾウ「トモ」の はな', { fill: C.accent, size: 40 }), t, 0.3, 960, 180);
      const X0 = 420, Y0 = 470, LEN = 1080;
      const pts = trunkGeo(u => Math.sin(u * 6) * 5, { x0: X0, y0: Y0, len: LEN, w0: 190, w1: 64, N: 36 });
      a += g(trunkDraw(pts), { o: prog(t, 0.5, 0.5) });
      // 長さ
      const lk = eo(prog(t, cue(0) + 3.4, 1.2)), ty = 310;
      a += `<line x1="${X0 - 60}" y1="${ty}" x2="${lerp(X0 - 60, X0 + LEN + 30, lk)}" y2="${ty}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" opacity="${prog(t, cue(0) + 3.3, 0.2)}"/>`;
      if (lk > 0) for (let i = 0; i <= 18; i++) { const x = X0 - 60 + (LEN + 90) * i / 18; if (i / 18 <= lk) a += `<line x1="${x}" y1="${ty - (i % 9 ? 12 : 22)}" x2="${x}" y2="${ty + (i % 9 ? 12 : 22)}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`; }
      a += pop(card(520, 110) + text(-220, 2, 'ながさ', { size: 40, w: 900, anchor: 'start', fill: C.muted }) + text(230, 2, '182センチ', { size: 60, w: 900, anchor: 'end', fill: C.blueUi }), t, cue(0) + 4.4, 960, 310);
      a += pop(card(560, 110) + text(-240, 2, 'おもさ', { size: 40, w: 900, anchor: 'start', fill: C.muted }) + text(250, 2, '34.2キロ', { size: 60, w: 900, anchor: 'end', fill: EL.muscleD }), t, cue(0) + 6.9, 1490, 700);
      // 太い所のまわり
      const rk = prog(t, cue(1) + 0.3, 0.6);
      if (rk > 0) {
        a += g(`<ellipse cx="${X0 + 20}" cy="${Y0}" rx="40" ry="112" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="${rk * 520} 600"/>`, {});
        a += pop(card(960, 110) + text(-450, 2, 'いちばん ふとい ところの まわり', { size: 34, w: 900, anchor: 'start', fill: C.muted }) + text(450, 2, '78.4センチ', { size: 50, w: 900, anchor: 'end', fill: C.red }), t, cue(1) + 1.0, 580, 700);
      }
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.5);
    if (bO > 0) {
      let b = `<ellipse cx="960" cy="800" rx="800" ry="26" fill="${C.line}"/>`;
      [[330, 0.42, 0.8], [840, 0.62, 1.0], [1420, 0.78, 1.1]].forEach(([x, s, tl], i) => {
        b += pop(elAt(elephant(t + i * 1.3, TP.rest(t + i * 1.3), { tr: { len: 430 * tl } }), 0, 0, s), t, cue(2) + i * 0.5, x, 800);
      });
      b += pop(badge('ながさや おもさは 1とうごとに ちがう', { fill: C.accent, size: 46 }), t, cue(2) + 1.6, 960, 190);
      b += chipsRow([['ねんれい', C.blueUi], ['オスか メスか', C.redUi], ['しゅるい', C.ochre]], t, 620, 300, { start: cue(2) + 2.2, step: 0.5, size: 36 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'ほねは なくて、きんにくが つまっている', { size: 52, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ほねも かんせつも ない', C.redUi], ['きんにくが ぎっしり', EL.muscleD], ['どの むきにも まがる', C.blueUi]], t, 960, 660, { size: 38, start: 2.6, step: 1.2 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const armIc = `<g transform="translate(-40 26) scale(0.2)">${armDraw(0, -80, 0, {}).svg}</g>`;
      const elIc = `<g transform="translate(-22 50) scale(0.17)">${elephant(t, TP.rest(t))}</g>`;
      const items = [
        [armIc, 'じぶんの うでを まげて、どこで まがるか みる', C.ink],
        [elIc, 'ゾウの はなが、どこで どの むきに まがるか みる', C.ink],
        [warnIcon(0.8), 'どうぶつえんでは、さくから みを のりださない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 220, 370 + i * 150);
      });
      b += pop(`<g transform="scale(0.8)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1640, 830, { s: 1 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 11. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「ゾウ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
