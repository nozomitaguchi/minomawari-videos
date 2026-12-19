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
const TOPIC = 'アメンボ';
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
// みのまわり図鑑 動画「アメンボは、どうして みずの うえを あるけるの？」
// 出どころ：everyday-trivia trivia/water-strider-walk.md（メモ：ideas/notes/water-strider.md）
// 色の約束：アメンボ＝ちゃいろ、みず＝みずいろ、まえあし＝あか・なかあし＝あお・うしろあし＝みどり、おしかえす ちから＝みどりの やじるし、おす ちから＝あかの やじるし。
// 絵の約束：あしの さきは みずの おもてを やぶらずに へこませる（へこみは わかりやすく 大きめに かいた）。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const maru = (r = 46) => `<circle r="${r}" fill="${C.accent}"/><circle r="${r * 0.5}" fill="none" stroke="#fff" stroke-width="${r * 0.2}"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const rad = d => d * Math.PI / 180;
const f1 = v => (Math.round(v * 10) / 10).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}

const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const otext = (x, y, str, { size = 48, fill = C.ink, sw = 12 } = {}) => ctext(x, y, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` });
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};

// ---------- この動画の絵 ----------
const W = { air: '#eef7fb', water: '#a9dcf0', deep: '#7cc4e2', deep2: '#57a9d2', line: '#4d9cc8', bank: '#93cc82', bankD: '#74b267', body: '#6b4a2f', bodyL: '#8a6a4a', leg: '#4a3220', hi: '#f6b500', push: '#2fa84f' };
const LEGC = { f: C.red, m: C.blue, h: '#2fa84f' };
// みずの おもて（よこから）。dips = [[x, はば, ふかさ], ...]
const surfY = (x, y0, dips) => y0 + dips.reduce((a, [dx, w, h]) => a + h * Math.exp(-Math.pow((x - dx) / (w * 0.42), 2)), 0);
function waterSide(x1, x2, y0, dips, bottom, { fill = W.water, line = W.line, lw = 8, step = 8 } = {}) {
  let d = '';
  for (let x = x1; x <= x2; x += step) d += (d ? 'L' : 'M') + x + ' ' + f1(surfY(x, y0, dips));
  d += 'L' + x2 + ' ' + f1(surfY(x2, y0, dips));
  return `<path d="${d} L ${x2} ${bottom} L ${x1} ${bottom} Z" fill="${fill}"/><path d="${d}" fill="none" stroke="${line}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// アメンボ（よこから。みぎむき）。(0,0) は みずの おもての たかさ・からだの まんなか。あしの さきは みずに のる
const SIDE_FEET = [132, 39, -196, 163, -165];  // まえ・なか・うしろ・おくの まえ・おくの うしろ
function striderSide({ sink = 0, col = null } = {}) {
  const c = col || { f: W.leg, m: W.leg, h: W.leg }, s = sink;
  let o = `<g opacity="0.45">${pline([[50, -58], [84, -92], [150, -6 + s], [176, -3 + s]], 7, W.leg)}${pline([[-30, -58], [-70, -98], [-150, -6 + s], [-180, -3 + s]], 7, W.leg)}</g>`;
  o += pline([[62, -58], [96, -90], [118, -6 + s], [146, -3 + s]], 8, c.f) + pline([[-40, -58], [-98, -100], [-180, -6 + s], [-212, -3 + s]], 8, c.h);
  o += `<ellipse cx="0" cy="-62" rx="88" ry="15" fill="${W.body}"/><ellipse cx="-12" cy="-67" rx="60" ry="6" fill="${W.bodyL}" opacity="0.7"/>`;
  o += `<circle cx="96" cy="-64" r="15" fill="${W.body}"/><circle cx="103" cy="-68" r="5.5" fill="#fff"/><circle cx="104.5" cy="-68" r="2.8" fill="${C.ink}"/><path d="M 106 -76 l 28 -16" stroke="${W.leg}" stroke-width="4" stroke-linecap="round"/>`;
  o += pline([[12, -56], [28, -114], [22, -6 + s], [56, -3 + s]], 8, c.m);
  return o;
}
// アメンボ（うえから。みぎむき）。mid：なかあしの むき（+1 まえ 〜 -1 うしろ）
function striderTop({ mid = 0.4, col = null, dimple = true, hiK = null, hiO = 0 } = {}) {
  const c = col || { f: W.leg, m: W.leg, h: W.leg }, legs = [];
  [-1, 1].forEach(sd => {
    legs.push(['f', [[56, 9 * sd], [86, 34 * sd], [114, 28 * sd]]]);
    legs.push(['m', [[14, 12 * sd], [24 + mid * 26, 96 * sd], [34 + mid * 84, 178 * sd]]]);
    legs.push(['h', [[-36, 12 * sd], [-88, 62 * sd], [-182, 100 * sd]]]);
  });
  let o = '';
  if (dimple) legs.forEach(([k, p]) => { const [x, y] = p[2], r = k === 'f' ? 17 : 27; o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${r}" ry="${r * 0.72}" fill="${W.deep2}" opacity="0.5"/><path d="M ${f1(x - r * 0.6)} ${f1(y - r * 0.3)} q ${r * 0.5} ${-r * 0.5} ${r * 1.0} ${-r * 0.2}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.9"/>`; });
  if (hiK && hiO > 0) legs.forEach(([k, p]) => { if (k === hiK) o += pline(p, 22, W.hi, `opacity="${0.55 * hiO}"`); });
  legs.forEach(([k, p]) => { o += pline(p, 7, c[k]); });
  o += `<ellipse cx="0" cy="0" rx="76" ry="15" fill="${W.body}"/><ellipse cx="-10" cy="-3" rx="54" ry="6" fill="${W.bodyL}" opacity="0.7"/>`;
  o += `<circle cx="86" cy="0" r="14" fill="${W.body}"/><circle cx="92" cy="-8" r="5" fill="#fff"/><circle cx="92" cy="8" r="5" fill="#fff"/><circle cx="93.5" cy="-8" r="2.5" fill="${C.ink}"/><circle cx="93.5" cy="8" r="2.5" fill="${C.ink}"/>`;
  o += `<path d="M 96 -6 l 26 -14 M 96 6 l 26 14" stroke="${W.leg}" stroke-width="4" stroke-linecap="round"/>`;
  return o;
}
const TOP_MIDTIP = mid => [34 + mid * 84, 178];
// いけ（うえから）
const PADS = [[700, 250, 60, 20], [1560, 880, 70, 200], [1700, 240, 46, 110], [620, 930, 50, 300], [1180, 150, 40, 60]];
const lilyPad = (x, y, r, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M 0 0 L ${r} ${-r * 0.22} A ${r} ${r} 0 1 0 ${r} ${r * 0.22} Z" fill="#6fb86a"/><path d="M 0 0 L ${-r * 0.8} 0 M 0 0 L ${-r * 0.4} ${r * 0.7} M 0 0 L ${-r * 0.4} ${-r * 0.7}" stroke="#58a055" stroke-width="4" stroke-linecap="round"/></g>`;
const pondBg = (t, { pads = true } = {}) => {
  let o = `<rect width="1920" height="1080" fill="${W.water}"/>`;
  for (let i = 0; i < 9; i++) { const x = rnd(i, 51) * 1920, y = rnd(i, 52) * 1080, w = 160 + rnd(i, 53) * 260; o += `<path d="M ${f1(x)} ${f1(y)} q ${f1(w / 4)} ${-14 + Math.sin(t * 1.2 + i) * 5} ${f1(w / 2)} 0 t ${f1(w / 2)} 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.45"/>`; }
  if (pads) o += PADS.map(([x, y, r, a]) => lilyPad(x, y, r, a)).join('');
  return o;
};
// きし（ひだり）
const bankLeft = (w = 470) => `<path d="M 0 0 L ${w - 60} 0 Q ${w + 30} 200 ${w - 30} 420 Q ${w - 90} 640 ${w + 10} 860 Q ${w + 40} 980 ${w - 40} 1080 L 0 1080 Z" fill="${W.bank}"/><path d="M ${w - 60} 0 Q ${w + 30} 200 ${w - 30} 420 Q ${w - 90} 640 ${w + 10} 860 Q ${w + 40} 980 ${w - 40} 1080" fill="none" stroke="${W.bankD}" stroke-width="14"/>` +
  [[60, 300], [240, 140], [120, 620], [300, 480], [70, 940]].map(([x, y]) => `<path d="M ${x} ${y} q -8 -30 -18 -40 M ${x} ${y} q 0 -34 4 -48 M ${x} ${y} q 10 -28 22 -36" fill="none" stroke="${W.bankD}" stroke-width="6" stroke-linecap="round"/>`).join('');
const ripple = (x, y, age, o = 1) => age <= 0 || age > 2 ? '' : [0, 0.35].map(d => { const a = age - d; return a <= 0 ? '' : `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(20 + a * 70)}" ry="${f1(14 + a * 48)}" fill="none" stroke="#fff" stroke-width="5" opacity="${f1(0.7 * o * (1 - a / 2))}"/>`; }).join('');
// 1えんだま（よこから・うえから）
const coinSide = (w = 190) => `<rect x="${-w / 2}" y="-13" width="${w}" height="26" rx="12" fill="#dfe4e1" stroke="#8f9a96" stroke-width="6"/><rect x="${-w / 2 + 16}" y="-7" width="${w - 32}" height="6" rx="3" fill="#fff" opacity="0.9"/>`;
const leafSide = () => `<path d="M -120 0 Q -40 -34 60 -22 Q 110 -14 140 -2 Q 60 14 -40 10 Q -100 8 -120 0 Z" fill="#6fb86a" stroke="#58a055" stroke-width="5" stroke-linejoin="round"/><path d="M -110 0 Q 0 -10 130 -3" fill="none" stroke="#58a055" stroke-width="4"/>`;
const upArrow = (x, y, len, col = W.push, w = 16) => `<path d="M ${x} ${y} L ${x} ${y - len + w * 1.2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${x} ${y - len - w * 0.6} l ${-w * 1.5} ${w * 2.2} h ${w * 3} Z" fill="${col}"/>`;
const downArrow = (x, y, len, col = C.red, w = 16) => `<path d="M ${x} ${y} L ${x} ${y + len - w * 1.2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${x} ${y + len + w * 0.6} l ${-w * 1.5} ${-w * 2.2} h ${w * 3} Z" fill="${col}"/>`;
const OPTS = [['①', 'からだの なかに、くうきの ふくろが あるから'], ['②', 'とても はやく、あしを うごかして いるから'], ['③', 'みずの おもてが、あしを おしかえして くれるから']];

// 1. つかみ：いけの みずの うえを すいすい。あしの さきの みずが へこんで いる
const HOOK_P = k => { const a = [1860, 250], b = [1500, 180], c = [1250, 640], d = [1010, 600], u = 1 - k; return [u * u * u * a[0] + 3 * u * u * k * b[0] + 3 * u * k * k * c[0] + k * k * k * d[0], u * u * u * a[1] + 3 * u * u * k * b[1] + 3 * u * k * k * c[1] + k * k * k * d[1]]; };
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    let out = pondBg(t) + bankLeft();
    // アメンボ：みぎうえから すべって きて とまる（あたまは すすむ むき）
    const k = eio(prog(t, c0 + 0.2, 4.6)), kk = Math.min(k, 0.995), p = HOOK_P(kk), q = HOOK_P(kk + 0.005), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
    for (let i = 0; i < 7; i++) { const ki = (i + 1) / 8; if (k > ki && k < 1) { const pi = HOOK_P(ki), age = (k - ki) * 6; out += ripple(pi[0], pi[1], age); } }
    const stroke = k < 1 ? Math.sin(t * 7) : 0.4;
    out += g(striderTop({ mid: stroke * 0.8 }), { x: p[0], y: p[1], r: ang, s: 1.25 });
    // こどもたち（きしの うえ。みずから はなれて）
    out += kidShow('S', t, 170, 830, { s: 0.5, start: 0.1, n: 0, look: [8, -2] });
    out += kidShow('B', t, 330, 850, { s: 0.5, start: 0.3, n: 1, bubble: false, look: [8, -2] });
    out += lab(1010, 800, 'アメンボ', prog(t, cueF(0, 0.7), 0.3) * (1 - prog(t, c2 - 0.2, 0.3)), { size: 46 });
    // まるい まど：よこから みると、あしの さきの みずが へこんで いる
    const wO = prog(t, c2 - 0.1, 0.5);
    if (wO > 0) {
      const WX = 1470, WY = 400, WR = 270, y0 = WY + 90, s = 1.12, dips = SIDE_FEET.map(x => [WX - 20 + x * s, 96, 20]);
      const pulse = 0.6 + 0.4 * Math.sin(t * 6), mk = prog(t, cueF(2, 0.45), 0.4);
      let w = waterSide(WX - WR - 10, WX + WR + 10, y0, dips, WY + WR + 10, { fill: W.deep });
      w += g(striderSide({ sink: 20 / s }), { x: WX - 20, y: y0, s });
      w += [0, 1, 2].map(i => `<ellipse cx="${f1(WX - 20 + SIDE_FEET[i] * s)}" cy="${y0 + 18}" rx="50" ry="28" fill="none" stroke="${W.hi}" stroke-width="9" opacity="${mk * pulse}"/>`).join('');
      out += `<line x1="${f1(p[0] + 60)}" y1="${f1(p[1] - 60)}" x2="${WX - 200}" y2="${WY + 170}" stroke="${C.accent}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round" opacity="${wO}"/>`;
      out += g(`<clipPath id="hkw"><circle cx="${WX}" cy="${WY}" r="${WR}"/></clipPath><circle cx="${WX}" cy="${WY}" r="${WR + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${WX}" cy="${WY}" r="${WR}" fill="${W.air}"/><g clip-path="url(#hkw)">${w}</g><circle cx="${WX}" cy="${WY}" r="${WR}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o: wO });
      out += lab(WX, WY - WR - 44, 'よこから みると', wO * (1 - prog(t, c3 + 0.6, 0.3)), { size: 40 });
      out += lab(WX, WY + WR + 60, 'みずが へこんで いる', mk * (1 - prog(t, c3 + 0.6, 0.3)), { size: 44, col: C.redUi });
      out += lab(WX, WY + WR + 60, 'どうして しずまないの？', prog(t, c3 + 0.9, 0.3), { size: 44, col: C.redUi });
      out += pop(bigQ(150), t, c3 + 0.6, WX + 250, WY - 250);
    }
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${W.body}">アメンボ</tspan>は、どうして</text>`, { x: 960, y: 360, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blue}">みずの うえ</tspan>を あるけるの？</text>`, { x: 960, y: 530, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      // みずの うえを みぎへ すべる アメンボ（あたまは みぎ）
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) {
        const xx = lerp(300, 1100, eo(prog(t, tt0 + 1.5, 2.6)));
        out += g(waterSide(260, 1660, 780, SIDE_FEET.map(x => [xx + x, 80, 12]), 840, { fill: W.water, lw: 6 }) + g(striderSide({ sink: 12 }), { x: xx, y: 780 }), { o: bo });
      }
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして しずまないの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // みずの うえの アメンボ。さいごに みずの おもてが ひかる
    const gl = prog(t, cue(4) + 0.8, 0.5), XX = 1690, YY = 330;
    let ic = `<clipPath id="gsc"><rect x="-170" y="-150" width="340" height="250" rx="26"/></clipPath><rect x="-170" y="-150" width="340" height="250" rx="26" fill="${W.air}" filter="url(#shadow)"/><g clip-path="url(#gsc)">` +
      waterSide(-180, 180, 30, SIDE_FEET.map(x => [x * 0.62, 50, 9]), 110, { fill: W.deep, lw: 6 + 6 * gl * (0.6 + 0.4 * Math.sin(t * 7)), line: mix(W.line, '#f6b500', gl), step: 4 }) + g(striderSide({ sink: 9 / 0.62 }), { x: 0, y: 30, s: 0.62 }) + `</g>`;
    out += pop(ic, t, cue(0) + 0.6, XX, YY);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: XX, y: 122, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.5, 0.3)) });
    out += burst(XX + 10, 496, 'みずの おもて', t, cue(4) + 1.2, { col: C.blueUi, size: 32 });
    out += kidShow('B', t, 1770, 880, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 640, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. みずの おもては、ぴんと はった まくの ように はたらく（ひょうめんちょうりょく）。1えんだまも はっぱも のる
SCENES.push({
  id: 'film',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), Y0 = 600;
    let out = `<rect width="1920" height="1080" fill="${W.air}"/>`;
    // のせる もの
    const items = [[430, c2 + 0.3, 26, 330, coinSide(250), '1えんだま', -10], [960, cueF(2, 0.32), 10, 330, leafSide(), 'はっぱ', -2], [1500, cueF(2, 0.62), 0, 0, '', 'アメンボ', 0]];
    const dips = [];
    items.forEach(([x, st, d, w]) => { const k = eo(prog(t, st + 0.5, 0.5)), wob = k >= 1 ? 0 : Math.sin(k * Math.PI * 3) * 4 * (1 - k); if (d) dips.push([x, w, (d + wob) * k]); });
    const sk = eo(prog(t, cueF(2, 0.62) + 0.5, 0.5)), sD = 16 * sk;
    SIDE_FEET.forEach(x => dips.push([1500 + x * 1.15, 86, sD]));
    const glow = prog(t, c0 + 0.8, 0.6), pu = 0.6 + 0.4 * Math.sin(t * 5);
    out += waterSide(0, 1920, Y0, dips, 1080, { fill: W.deep, lw: 8 });
    out += `<rect x="0" y="${Y0 + 150}" width="1920" height="${1080 - Y0 - 150}" fill="${W.deep2}" opacity="0.35"/>`;
    // ひかる おもて
    let d = ''; for (let x = 0; x <= 1920; x += 8) d += (d ? 'L' : 'M') + x + ' ' + f1(surfY(x, Y0, dips));
    out += `<path d="${d}" fill="none" stroke="${W.hi}" stroke-width="${f1(10 + 8 * pu)}" stroke-linecap="round" opacity="${0.55 * glow * (1 - prog(t, c2 - 0.2, 0.5) * 0.6)}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" opacity="${0.9 * glow}"/>`;
    out += lab(960, Y0 + 110, 'みずの おもて', glow * (1 - prog(t, c2 - 0.2, 0.3)), { size: 46, col: C.blueUi });
    out += g(text(250, Y0 - 150, 'くうき', { size: 44, w: 900, fill: C.muted }) + text(250, Y0 + 230, 'みず', { size: 44, w: 900, fill: '#fff' }), { o: prog(t, 0.5, 0.4) * (1 - prog(t, c2 - 0.2, 0.3)) });
    // ぴんと はる やじるし
    const tn = win(t, c1 + 0.3, c2 + 0.2, 0.4);
    if (tn > 0) for (let i = 0; i < 5; i++) {
      const x = 240 + i * 360, sw = 8 * Math.sin(t * 5);
      out += g(arrow2(x - 30, Y0 - 44, x - 130 - sw, Y0 - 44, C.blueUi, 10) + arrow2(x + 30, Y0 - 44, x + 130 + sw, Y0 - 44, C.blueUi, 10), { o: tn });
    }
    out += pop(badge('ひょうめんちょうりょく', { fill: C.blueUi, size: 60, pad: 48 }), t, cueF(1, 0.55), 960, 230);
    out += lab(960, 350, 'ぴんと はった まくの ように はたらく ちから', prog(t, c1 + 0.3, 0.3), { size: 42, col: C.blueUi });
    // 1えんだま・はっぱ・アメンボ
    items.forEach(([x, st, dd, w, pic, name, off], i) => {
      const a = prog(t, st, 1.0); if (a <= 0) return;
      const k = eo(a), drop = (1 - k) * -150, o = Math.min(1, a * 4);
      if (i < 2) out += g(pic, { x, y: Y0 + (dips[i] ? dips[i][2] : 0) + off + drop - 6, o });
      else out += g(striderSide({ sink: sD / 1.15 }), { x, y: Y0 + drop, s: 1.15, o });
      out += lab(x, 470 + (i === 2 ? -40 : 0), name, prog(t, st + 0.8, 0.3), { size: 42 });
    });
    out += topBadge();
    return out;
  },
});

// 4. あしが のると みずは へこむ。でも やぶれない。もとに もどろうと して、あしを おしかえす
SCENES.push({
  id: 'dimple',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), Y0 = 560, FX = 1000;
    let out = `<rect width="1920" height="1080" fill="${W.air}"/>`;
    const come = eo(prog(t, c0 + 0.3, 1.0)), push = eo(prog(t, c0 + 1.3, 1.2)), wob = Math.sin(t * 2.2) * 3 * push;
    const D = 78 * push + wob, lift = (1 - come) * -260;
    out += waterSide(0, 1920, Y0, [[FX, 640, D]], 1080, { fill: W.deep, lw: 10 });
    out += `<rect x="0" y="${Y0 + 170}" width="1920" height="${1080 - Y0 - 170}" fill="${W.deep2}" opacity="0.35"/>`;
    // もとの たいらな かたち（てんせん）
    const fl = prog(t, cueF(1, 0.4), 0.4);
    out += `<line x1="${FX - 470}" y1="${Y0}" x2="${FX + 470}" y2="${Y0}" stroke="#fff" stroke-width="7" stroke-dasharray="20 16" opacity="${0.95 * fl}"/>`;
    out += lab(FX - 560, Y0 - 60, 'もとの かたち', fl * (1 - prog(t, c3 - 0.2, 0.3)), { size: 38, col: C.blueUi });
    // あし（ふとい ぼう）：ひだりうえから きて、さきは みずの おもてに ねる
    const fy = Y0 + D - 20 + lift;
    out += pline([[FX - 420, fy - 640], [FX - 240, fy - 150], [FX - 160, fy - 6], [FX + 170, fy]], 40, W.leg);
    out += pline([[FX - 414, fy - 644], [FX - 236, fy - 160], [FX - 156, fy - 16], [FX + 166, fy - 10]], 9, W.bodyL, 'opacity="0.6"');
    out += tag(FX - 290, fy - 290, FX - 20, fy - 400, 'アメンボの あし', prog(t, c0 + 0.6, 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { size: 42 });
    // おす（あか）
    const pd = win(t, c0 + 1.2, c2 - 0.2, 0.3);
    if (pd > 0) out += g(downArrow(FX + 10, Y0 - 210 + Math.sin(t * 5) * 6, 110) + otext(FX + 110, Y0 - 150, 'おす', { size: 46, fill: C.red }), { o: pd });
    out += lab(FX + 500, Y0 + 40, 'ぽこっと へこむ', win(t, cueF(0, 0.7), c1 - 0.1, 0.3), { size: 44, col: C.blueUi });
    out += burst(FX + 520, Y0 - 150, 'やぶれない！', t, c1 + 0.3, { col: C.accent, size: 54, end: c2 - 0.2 });
    // おしかえす（みどり）
    const pu = prog(t, c2 + 0.2, 0.4);
    if (pu > 0) {
      const bob = Math.sin(t * 5) * 8;
      out += g([-170, 0, 170].map((dx, i) => upArrow(FX + dx, Y0 + D + 160 - Math.abs(dx) * 0.22 + bob, 110 - Math.abs(dx) * 0.12, W.push, 18)).join(''), { o: pu });
      out += lab(FX + 400, Y0 + 170, 'おしかえす', pu, { size: 50, col: W.push });
    }
    // ちいさくて かるいので、この ちからだけで のって いられる
    const cO = prog(t, c3 + 0.2, 0.5);
    if (cO > 0) {
      let c = card(640, 400) + `<clipPath id="dmc"><rect x="-290" y="-170" width="580" height="250" rx="20"/></clipPath><g clip-path="url(#dmc)"><rect x="-290" y="-170" width="580" height="250" fill="${W.air}"/>` +
        waterSide(-300, 300, 10, SIDE_FEET.map(x => [x, 80, 13]), 90, { fill: W.deep, lw: 6, step: 4 }) + g(striderSide({ sink: 13 }), { x: 0, y: 10 }) +
        [0, 1, 2].map(i => upArrow(SIDE_FEET[i], 78 + Math.sin(t * 5 + i) * 4, 34, W.push, 9)).join('') + `</g>`;
      c += `<path d="M -84 -120 h 190 M -84 -134 v 28 M 106 -134 v 28" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" fill="none"/>` + text(10, -150, '1センチ ほど', { size: 30, w: 900 });
      c += text(0, 136, 'ちいさくて かるい', { size: 44, w: 900, fill: C.blueUi });
      out += g(c, { x: 1570, y: 290, o: cO, s: lerp(0.94, 1, eo(cO)) });
    }
    out += topBadge();
    return out;
  },
});

// 5. あし 1ぽんで、からだの おもさの やく 15ばい。くぼみが 4.38ミリに なるまで やぶれなかった
const miniBug = () => `<rect x="-40" y="-22" width="80" height="44" rx="10" fill="#f3e2a6" stroke="#b98a12" stroke-width="4"/><ellipse cx="0" cy="0" rx="22" ry="6" fill="${W.body}"/><circle cx="24" cy="0" r="5" fill="${W.body}"/><path d="M -8 0 l -16 -12 M -8 0 l -16 12 M 6 0 l 14 -14 M 6 0 l 14 14" stroke="${W.leg}" stroke-width="3" stroke-linecap="round"/>`;
SCENES.push({
  id: 'fifteen',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), Y0 = 560, FX = 720;
    let out = `<rect width="1920" height="1080" fill="${W.air}"/>`;
    const t0 = c0 + 1.4, t1 = Math.max(t0 + 3, cueE(0) - 1.2), nf = clamp((t - t0) / (t1 - t0)) * 15, n = Math.min(15, Math.floor(nf + 0.001));
    const D = lerp(14, 150, eo(nf / 15)) + Math.sin(t * 2) * 2;
    out += waterSide(0, 1920, Y0, [[FX, 600, D]], 1080, { fill: W.deep, lw: 10 });
    out += `<rect x="0" y="${Y0 + 200}" width="1920" height="${1080 - Y0 - 200}" fill="${W.deep2}" opacity="0.35"/>`;
    const fy = Y0 + D - 18;
    // おす ぼう と だい
    out += `<rect x="${FX - 12}" y="${fy - 330}" width="24" height="316" rx="8" fill="#8d949a"/><rect x="${FX - 190}" y="${fy - 350}" width="380" height="24" rx="10" fill="#6d747a"/>`;
    for (let i = 0; i < n; i++) {
      const col = i % 4, row = Math.floor(i / 4), last = i === n - 1 ? back(clamp((nf - i) * 2.5)) : 1;
      out += g(miniBug(), { x: FX - 132 + col * 88, y: fy - 376 - row * 50, s: Math.max(last, 0.001) });
    }
    // あし（さきだけ）
    out += pline([[FX - 150, fy], [FX + 150, fy]], 38, W.leg) + pline([[FX - 146, fy - 9], [FX + 146, fy - 9]], 8, W.bodyL, 'opacity="0.6"');
    out += tag(FX - 110, fy + 4, FX - 420, Y0 - 80, 'あし 1ぽん', prog(t, c0 + 0.4, 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { size: 42 });
    // かず
    const cn = prog(t, t0 - 0.2, 0.3);
    out += g(card(560, 330) + text(0, -86, 'からだの おもさの', { size: 42, w: 900 }) + `<text x="0" y="40" font-size="150" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${n >= 15 ? C.red : C.ink}">${n >= 15 ? 'やく' : ''}<tspan font-size="${n >= 15 ? 170 : 150}">${Math.max(1, n)}</tspan><tspan font-size="70">ばい</tspan></text>`, { x: 1440, y: 300, o: cn, s: n >= 15 ? 1 + 0.03 * Math.sin(t * 6) : 1 });
    // くぼみの ふかさ
    const rl = prog(t, c1 + 0.3, 0.4);
    if (rl > 0) {
      const rx = FX + 250;
      out += g(`<line x1="${FX - 330}" y1="${Y0}" x2="${rx + 40}" y2="${Y0}" stroke="#fff" stroke-width="6" stroke-dasharray="18 14"/><path d="M ${rx} ${Y0} V ${Y0 + D} M ${rx - 18} ${Y0} h 36 M ${rx - 18} ${Y0 + D} h 36" stroke="${C.red}" stroke-width="8" stroke-linecap="round" fill="none"/>`, { o: rl });
      out += lab(rx + 250, Y0 + D / 2, 'ふかさ 4.38ミリ', rl, { size: 46, col: C.red });
    }
    out += burst(1480, 750, 'やぶれない！', t, cueF(1, 0.55), { col: C.accent, size: 50 });
    out += lab(1440, 88, '2004ねんの けんきゅう', prog(t, c0 + 0.6, 0.3), { size: 34, col: C.muted });
    out += topBadge();
    return out;
  },
});

// 6. あしには、かみのけより ずっと ほそい けが びっしり。みずを はじいて、けの あいだに くうきを ためる
SCENES.push({
  id: 'hairs',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), c4 = cue(4), Y0 = 600, SX = 780, WX = 1400, WY = 400, WR = 290;
    let out = `<rect width="1920" height="1080" fill="${W.air}"/>`;
    const s = 1.5, dips = SIDE_FEET.map(x => [SX + x * s, 110, 20]);
    out += waterSide(0, 1920, Y0, dips, 1080, { fill: W.deep, lw: 8 });
    out += `<rect x="0" y="${Y0 + 160}" width="1920" height="${1080 - Y0 - 160}" fill="${W.deep2}" opacity="0.35"/>`;
    out += g(striderSide({ sink: 20 / s }), { x: SX, y: Y0, s });
    // なかあしに しるし
    const mk = prog(t, c0 + 0.5, 0.4), TX = SX + 39 * s, TY = Y0 + 8;
    out += `<circle cx="${TX}" cy="${TY - 20}" r="${52 + 6 * Math.sin(t * 6)}" fill="none" stroke="${W.hi}" stroke-width="10" opacity="${mk}"/>`;
    // きし（カメレオンが のる）
    out += `<path d="M 0 520 Q 210 500 330 570 Q 430 630 470 800 Q 500 950 480 1080 L 0 1080 Z" fill="${W.bank}"/><path d="M 0 520 Q 210 500 330 570 Q 430 630 470 800 Q 500 950 480 1080" fill="none" stroke="${W.bankD}" stroke-width="12"/>`;
    out += kidShow('K', t, 180, 528, { s: 0.62, start: cue(1) - 0.5, n: 0, bubble: false });
    out += talkBubble('K', 400, 300, 250, 420, 46);
    const wO = prog(t, c2 - 0.2, 0.5);
    if (wO > 0) {
      const sw = eio(prog(t, c4 - 0.4, 0.8));   // けの アップ → みずの うえの あし
      out += `<line x1="${TX + 50}" y1="${TY - 40}" x2="${WX - WR + 30}" y2="${WY + 120}" stroke="${C.accent}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round" opacity="${wO}"/>`;
      let w = '';
      const LY = WY + 30, LH = 150, hairs = (side, o = 1) => { let h = ''; for (let i = 0; i < 56; i++) { const x = WX - WR - 40 + i * 13, y = LY + side * LH / 2, ln = 78 + rnd(i, 61) * 14, a = rad(22 + rnd(i, 62) * 6); h += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + Math.cos(a) * ln)}" y2="${f1(y + side * Math.sin(a) * ln)}" stroke="${W.leg}" stroke-width="3.2" stroke-linecap="round"/>`; } return g(h, { o }); };
      // A：けの アップ と かみのけ
      const aO = 1 - sw;
      if (aO > 0) {
        let a = `<rect x="${WX - WR - 20}" y="${LY - LH / 2}" width="${2 * WR + 40}" height="${LH}" fill="${W.body}"/><rect x="${WX - WR - 20}" y="${LY - LH / 2 + 18}" width="${2 * WR + 40}" height="16" fill="${W.bodyL}" opacity="0.6"/>` + hairs(-1) + hairs(1);
        // くうき（けの あいだ）
        const air = prog(t, cueF(3, 0.5), 0.5);
        a += `<rect x="${WX - WR - 20}" y="${LY - LH / 2 - 30}" width="${2 * WR + 40}" height="30" fill="#fff" opacity="${0.7 * air * (0.7 + 0.3 * Math.sin(t * 5))}"/>`;
        // みずの つぶ（はじかれて まるい）
        const dr = prog(t, c3 + 0.3, 0.6);
        if (dr > 0) { const dy = LY - LH / 2 - 34 - 62 + (1 - eo(dr)) * -180, dx = WX - 70 + Math.sin(t * 1.4) * 26 * (dr >= 1 ? 1 : 0); a += `<circle cx="${f1(dx)}" cy="${f1(dy)}" r="62" fill="${W.deep}" stroke="${W.line}" stroke-width="6"/><ellipse cx="${f1(dx - 22)}" cy="${f1(dy - 24)}" rx="16" ry="10" fill="#fff" opacity="0.85"/>`; }
        // かみのけ（ふとい）
        const hk = prog(t, cueF(2, 0.3), 0.5);
        a += g(`<rect x="${WX - WR - 40}" y="${WY + 196}" width="${2 * WR + 80}" height="74" fill="#2a2420"/><rect x="${WX - WR - 40}" y="${WY + 206}" width="${2 * WR + 80}" height="10" fill="#5a4a40"/>`, { o: hk });
        w += g(a, { o: aO });
      }
      // B：みずの おもてに のった あし。けの あいだの くうきで、あしは ぬれない
      if (sw > 0) {
        const LY2 = WY - 40, SY = LY2 + LH / 2 + 46;
        let b = `<rect x="${WX - WR - 20}" y="${SY}" width="${2 * WR + 40}" height="${WR}" fill="${W.deep}"/><rect x="${WX - WR - 20}" y="${LY2 + LH / 2}" width="${2 * WR + 40}" height="46" fill="#fff" opacity="${0.75 + 0.2 * Math.sin(t * 5)}"/>`;
        b += `<rect x="${WX - WR - 20}" y="${LY2 - LH / 2}" width="${2 * WR + 40}" height="${LH}" fill="${W.body}"/><rect x="${WX - WR - 20}" y="${LY2 - LH / 2 + 18}" width="${2 * WR + 40}" height="16" fill="${W.bodyL}" opacity="0.6"/>`;
        let h = ''; for (let i = 0; i < 56; i++) { const x = WX - WR - 40 + i * 13, y = LY2 + LH / 2, a = rad(34 + rnd(i, 62) * 5), ln = 46 / Math.sin(a); h += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + Math.cos(a) * ln)}" y2="${f1(y + 46)}" stroke="${W.leg}" stroke-width="3.2" stroke-linecap="round"/>`; }
        b += h + `<line x1="${WX - WR - 20}" y1="${SY}" x2="${WX + WR + 20}" y2="${SY}" stroke="${W.line}" stroke-width="8"/>`;
        w += g(b, { o: sw });
      }
      out += g(`<clipPath id="hrw"><circle cx="${WX}" cy="${WY}" r="${WR}"/></clipPath><circle cx="${WX}" cy="${WY}" r="${WR + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${WX}" cy="${WY}" r="${WR}" fill="#fdf3d8"/><g clip-path="url(#hrw)">${w}</g><circle cx="${WX}" cy="${WY}" r="${WR}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o: wO });
      // ふだ
      const A = (1 - sw);
      out += tag(WX - 150, WY - 110, WX - 330, WY - 330, 'ほそい け', prog(t, c2 + 0.6, 0.3) * A, { size: 42 });
      out += tag(WX + 150, WY + 232, WX + 300, WY + 330, 'かみのけ', prog(t, cueF(2, 0.3) + 0.4, 0.3) * A, { size: 42 });
      out += tag(WX + 20, WY - 150, WX + 330, WY - 310, 'みずを はじく', prog(t, c3 + 0.9, 0.3) * A, { size: 42, col: C.blueUi });
      out += tag(WX + 200, WY - 62, WX + 360, WY + 60, 'くうき', prog(t, cueF(3, 0.5) + 0.3, 0.3) * A, { size: 42, col: C.accent });
      out += tag(WX - 190, WY - 40, WX - 330, WY - 300, 'あし', sw, { size: 42 });
      out += tag(WX + 120, WY + 58, WX + 350, WY - 60, 'くうき', sw, { size: 42, col: C.accent });
      out += tag(WX + 60, WY + 190, WX + 330, WY + 250, 'みず', sw, { size: 42, col: C.blueUi });
      out += burst(WX, WY + WR + 56, 'ぬれない！', t, c4 + 1.0, { col: C.accent, size: 50 });
    }
    out += topBadge();
    return out;
  },
});

// 7. なかあしを オールの ように うしろへ こぐ。みずの なかに うずが できて、まえへ すすむ
const swirl = (x, y, age, dir) => {
  if (age <= 0 || age > 2.4) return '';
  let d = ''; for (let i = 0; i <= 30; i++) { const k = i / 30, a = k * Math.PI * 3.2 * dir + age * 2.4 * dir, r = 6 + 34 * k; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r * 0.8); }
  return `<path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${f1(0.9 * Math.min(1, age * 4) * (1 - age / 2.4))}"/>`;
};
SCENES.push({
  id: 'row',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), P = 2.0, D = 84, T0 = c0 + 1.0, S = 1.3, Y = 540;
    let out = pondBg(t, { pads: false }) + [[700, 150, 46, 20], [1500, 930, 56, 200], [1750, 300, 44, 110], [1080, 960, 40, 300]].map(([x, y, r, a]) => lilyPad(x, y, r, a)).join('');
    out += `<path d="M 0 560 Q 260 600 330 800 Q 380 960 300 1080 L 0 1080 Z" fill="${W.bank}"/><path d="M 0 560 Q 260 600 330 800 Q 380 960 300 1080" fill="none" stroke="${W.bankD}" stroke-width="14"/>`;
    // こぐ：1かいごとに D だけ まえ（みぎ）へ。こぐ あいだは はやく、あとは すーっと すべる
    const tt = Math.max(0, t - T0), n = Math.floor(tt / P), ph = (tt / P) % 1, X0 = 520;
    const adv = 1 - Math.pow(1 - clamp(ph / 0.9), 3), x = X0 + (t < T0 ? 0 : (n + adv) * D);
    const mid = t < T0 ? 0.9 : ph < 0.16 ? lerp(0.9, -0.9, eio(ph / 0.16)) : lerp(-0.9, 0.9, eio((ph - 0.16) / 0.84));
    // うず（こいだ ところに のこる）
    for (let i = Math.max(0, n - 2); i <= n; i++) {
      const ts = T0 + i * P + 0.16 * P, age = t - ts; if (age <= 0) continue;
      const bx = X0 + i * D + (1 - Math.pow(1 - 0.16 / 0.9, 3)) * D + TOP_MIDTIP(-0.9)[0] * S - age * 26;
      out += swirl(bx, Y - TOP_MIDTIP(0)[1] * S, age, -1) + swirl(bx, Y + TOP_MIDTIP(0)[1] * S, age, 1);
      if (i === n && t > c1 + 0.6) out += tag(bx, Y - TOP_MIDTIP(0)[1] * S, bx - 170, Y - 250, 'うず', Math.min(1, age * 3) * (1 - prog(age, 1.3, 0.4)), { size: 40, col: C.blueUi });
    }
    const colK = prog(t, c3 - 0.1, 0.4), hi = prog(t, c0 + 0.3, 0.4) * (1 - prog(t, c3 - 0.2, 0.4));
    const col = { f: colK > 0.5 ? LEGC.f : W.leg, m: (hi > 0.5 || colK > 0.5) ? LEGC.m : W.leg, h: colK > 0.5 ? LEGC.h : W.leg };
    out += g(striderTop({ mid, col, hiK: 'm', hiO: hi * (0.7 + 0.3 * Math.sin(t * 6)) }), { x, y: Y, s: S });
    // すすむ むき
    out += g(arrow2(x + 190, Y, x + 300 + Math.sin(t * 6) * 8, Y, C.accent, 14), { o: win(t, c1 + 0.4, c3 - 0.2, 0.3) * 0.9 });
    // ふだ
    out += lab(960, 170, 'なかあし ＝ オール', win(t, c0 + 0.6, c3 - 0.2, 0.3), { size: 48, col: C.blue });
    const chips = [['まえあし：えさを つかまえる', LEGC.f, cueF(3, 0.05)], ['なかあし：こぐ', LEGC.m, c3 - 0.1], ['うしろあし：かじを とる', LEGC.h, cueF(3, 0.52)]];
    const ws = chips.map(([s]) => tw(s, 38, 700, 0.04) + 68), tot = ws.reduce((a, b) => a + b, 0) + 30 * 2; let cx = 960 - tot / 2;
    chips.forEach(([s, c, st], i) => { out += pop(badge(s, { fill: c, size: 38 }), t, st, cx + ws[i] / 2, 170); cx += ws[i] + 30; });
    out += kidShow('B', t, 150, 850, { s: 0.5, start: 0.2, n: 0, look: [8, -4] });
    out += topBadge();
    return out;
  },
});

// 8. 答え と みてみよう
const kidFace = (s = 1) => `<g transform="scale(${s})"><circle cx="0" cy="0" r="92" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/><circle cx="-34" cy="4" r="10" fill="${CH.line}"/><circle cx="34" cy="4" r="10" fill="${CH.line}"/><circle cx="-54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><circle cx="54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><path d="M -14 44 Q 0 58 14 44" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`;
const cupPic = (t, { coinY = 0, drop = 0, weak = 0 } = {}) => {
  // コップ（よこから）。みずの おもて y=-60、そこ y=120
  const sy = -60, dip = coinY < 4 ? 12 : 0;
  let o = `<path d="M -150 -150 L -130 120 Q -128 136 -112 136 L 112 136 Q 128 136 130 120 L 150 -150" fill="#fff" fill-opacity="0.5" stroke="#8fb3c6" stroke-width="9" stroke-linejoin="round"/>`;
  o += `<clipPath id="cupc"><path d="M -141 -60 L -128 120 Q -126 128 -112 128 L 112 128 Q 126 128 128 120 L 141 -60 Z"/></clipPath><g clip-path="url(#cupc)">` + waterSide(-150, 150, sy, [[0, 150, dip]], 140, { fill: mix(W.deep, '#c9e6c0', weak * 0.5), lw: 6, step: 4 }) + `</g>`;
  o += g(coinSide(110), { x: 0, y: sy + dip - 4 + coinY, r: coinY > 4 ? Math.sin(coinY / 20) * 12 : 0 });
  if (drop > 0 && drop < 1) o += `<path d="M 90 ${f1(-230 + drop * 160)} q -12 20 0 28 q 12 -8 0 -28 Z" fill="#7bc47f" stroke="#4f9a55" stroke-width="3"/>`;
  return o;
};
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['みずの おもては まくの よう', C.blueUi], ['へこんで おしかえす', W.push], ['ほそい けで ぬれない', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c6 = cue(6), c7 = cue(7);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'いけの アメンボを、きしから はなれて みる（おとなと）', C.ink, c1],
        [okIcon(), 'どの あしで こぐ？ あしの さきは へこんでる？', C.ink, c2],
        [warnIcon(0.5), 'みを のりださない・いけに てを いれない', C.red, c3],
        [okIcon(), 'コップの みずに 1えんだまを そっと うかべる', C.ink, c4],
        [okIcon(), 'おとなが せんざいを 1てき → 1えんだまは しずむ', C.ink, c5],
        [warnIcon(0.5), 'せんざいは くちや めに いれない・いけや かわに いれない', C.red, c7],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 292 + i * 94); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#eef6f1') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="${W.water}"/><path d="M -270 -270 H -40 Q 10 -120 -50 0 Q -90 90 -30 160 H -270 Z" fill="${W.bank}"/><path d="M -40 -270 Q 10 -120 -50 0 Q -90 90 -30 160" fill="none" stroke="${W.bankD}" stroke-width="10"/>`;
        q += g(striderTop({ mid: Math.sin(t * 2) * 0.6 }), { x: 150 + Math.sin(t * 0.9) * 20, y: -70, s: 0.62, r: -20 });
        q += g(kidFace(0.5), { x: -210, y: -20 }) + `<g transform="translate(-200 -150) scale(0.6)"><circle r="92" fill="${CH.skin}"/><path d="M -94 0 Q -100 -100 0 -102 Q 100 -100 94 0 Q 70 -50 0 -54 Q -70 -50 -94 0 Z" fill="${CH.hairG}"/><circle cx="-32" cy="6" r="9" fill="${CH.line}"/><circle cx="32" cy="6" r="9" fill="${CH.line}"/><path d="M -16 44 Q 0 58 16 44" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`;
        q += `<path d="M -150 -20 H -60 M -150 -34 v 28 M -60 -34 v 28" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
        p += g(clip('lk1', q) + cap('きしから はなれて みる'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const mid = Math.sin((t - c2) * 3) * 0.8;
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="${W.water}"/>` + g(striderTop({ mid, col: { f: W.leg, m: LEGC.m, h: W.leg } }), { x: -10, y: -60, s: 1.05 });
        q += g(lensIcon(), { x: 150, y: 60, s: 0.6 });
        p += g(clip('lk2', q) + cap('こぐのは どの あし？'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="${W.air}"/><rect x="-270" y="40" width="250" height="120" fill="${W.bank}"/><rect x="-20" y="70" width="290" height="90" fill="${W.water}"/><rect x="-20" y="64" width="290" height="10" fill="${W.line}"/>`;
        q += `<g transform="translate(-60 50) rotate(${f1(38 + Math.sin(t * 3) * 5)})"><rect x="-30" y="-150" width="60" height="150" rx="26" fill="${CH.shirtB}"/><g transform="translate(0 -200)">${kidFace(0.62)}</g><rect x="20" y="-140" width="20" height="96" rx="10" fill="${CH.skin}" transform="rotate(-50 30 -140)"/></g>`;
        q += g(batsu(60), { x: 170, y: -180, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) });
        p += g(clip('lk3', q) + cap('みを のりださない', C.red), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c7 - 0.1, 0.3);
      if (p4 > 0) {
        const put = eo(prog(t, c4 + 1.2, 1.0)), dr = prog(t, cueF(5, 0.35), 0.7), sink = eio(prog(t, cueF(5, 0.35) + 0.9, 1.4)), weak = prog(t, cueF(5, 0.35) + 0.6, 0.6);
        let q = g(cupPic(t, { coinY: (1 - put) * -150 + sink * 172, drop: dr, weak }), { x: 0, y: -10, s: 1.05 });
        if (t > c5 - 0.2) q += `<g transform="translate(150 -210) rotate(150)" opacity="${prog(t, c5 - 0.2, 0.3)}"><rect x="-26" y="-60" width="52" height="96" rx="12" fill="#7bc47f" stroke="#4f9a55" stroke-width="5"/><rect x="-10" y="-84" width="20" height="26" fill="#4f9a55"/></g>`;
        const cp = t < c5 - 0.1 ? cap('1えんだまを そっと') : t < c6 - 0.1 ? cap('せんざい 1てき → しずむ') : cap('みずの おもての ちからが よわく なる', C.blueUi);
        p += g(clip('lk4', q, '#fdf3d8') + cp, { o: p4 });
      }
      const p6 = prog(t, c7 - 0.1, 0.3);
      if (p6 > 0) {
        let q = `<g transform="translate(-120 -40)"><rect x="-50" y="-90" width="100" height="190" rx="22" fill="#7bc47f" stroke="#4f9a55" stroke-width="6"/><rect x="-18" y="-130" width="36" height="44" fill="#4f9a55"/><rect x="-34" y="-30" width="68" height="70" rx="10" fill="#fff" opacity="0.8"/></g>`;
        q += g(kidFace(0.7), { x: 130, y: -120 }) + `<rect x="30" y="20" width="230" height="110" rx="16" fill="${W.water}"/><path d="M 50 60 q 30 -16 60 0 t 60 0 t 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
        q += g(batsu(54), { x: 20, y: -150, o: prog(t, c7 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c7 + 0.6, 0.3))) }) + g(batsu(46), { x: 40, y: 76, o: prog(t, cueF(7, 0.6), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(7, 0.6), 0.3))) });
        p += g(clip('lk6', q) + cap('くち・め・いけ・かわに いれない', C.red), { o: p6 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「アメンボは どうして みずの うえを あるけるの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 34), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
