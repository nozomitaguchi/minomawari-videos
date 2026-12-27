// みのまわり図鑑 動画「テントウムシの大きなはねは、どこにしまうの？」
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
const TOPIC = 'テントウムシ';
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
// テントウムシの大きなはねは、どこにしまうの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const LB = { red: '#e23a2e', redDk: '#b3281f', black: '#22201e', belly: '#3d3835', wing: '#bcd9ee', wingDk: '#9cc0dc', wingLn: '#5f7f9b', leaf: '#6dbb63', leafDk: '#4c9a4a', bg: '#eef7e2', vein: '#d08a1e' };

// ---------- テントウムシ（上から見た絵。頭は上＝-y） ----------
// うすい後ろばね（左がわ。つけ根が原点、先は +y）。fold: 0 のびている → 1 先を折り返した。crease: 折り線の見えぐあい
function hindWingL(ang, fold, crease = 0, veinHi = 0) {
  const k = lerp(1, -0.78, eio(clamp(fold)));
  let o = `<path d="M 0 0 C -40 40 -52 120 -47 170 L 28 170 C 30 90 18 30 0 0 Z" fill="${LB.wing}" fill-opacity="0.78" stroke="${LB.wingLn}" stroke-width="3" stroke-linejoin="round"/>`;
  o += `<path d="M -2 6 C -34 44 -44 120 -41 166" fill="none" stroke="${LB.wingLn}" stroke-width="5" stroke-linecap="round"/>`;
  o += `<path d="M 4 24 Q 30 100 -22 166" fill="none" stroke="${veinHi > 0 ? mix(LB.wingLn, LB.vein, veinHi) : LB.wingLn}" stroke-width="${4 + 5 * veinHi}" stroke-linecap="round"/>`;
  o += `<g transform="translate(0 170) scale(1 ${F1(k * 100) / 100 || 0.01}) translate(0 -170)"><path d="M -47 170 C -42 250 -24 290 -6 300 C 14 280 26 230 28 170 Z" fill="${k < 0 ? LB.wingDk : LB.wing}" fill-opacity="0.82" stroke="${LB.wingLn}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M -41 172 C -38 240 -22 280 -8 294" fill="none" stroke="${LB.wingLn}" stroke-width="4" stroke-linecap="round"/>` +
    (crease > 0 ? `<path d="M -44 176 L 18 252" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="12 9" opacity="${crease}"/>` : '') + `</g>`;
  if (crease > 0) o += `<path d="M -54 170 L 36 170" stroke="${C.red}" stroke-width="6" stroke-dasharray="12 9" opacity="${crease}"/>`;
  return `<g transform="translate(-30 -80) rotate(${F1(ang)})">${o}</g>`;
}
// かたい前ばね（左がわ）
function elytronL(ea, clear, edge = 0) {
  const d = 'M 0 -92 L 0 142 C -70 140 -116 90 -118 20 C -120 -40 -100 -80 -66 -96 Z';
  let o = clear ? `<path d="${d}" fill="#dff1fa" fill-opacity="0.34" stroke="#7fb0c9" stroke-width="5" stroke-linejoin="round"/>`
    : `<path d="${d}" fill="${LB.red}" stroke="${LB.redDk}" stroke-width="4" stroke-linejoin="round"/>` +
      `<path d="M 0 -86 A 20 20 0 0 0 0 -46 Z" fill="${LB.black}"/><circle cx="-66" cy="-20" r="15" fill="${LB.black}"/><circle cx="-36" cy="38" r="19" fill="${LB.black}"/><circle cx="-72" cy="80" r="14" fill="${LB.black}"/>`;
  o += `<path d="M -98 -40 Q -108 6 -100 50" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${clear ? 0.8 : 0.35}"/>`;
  if (edge > 0) o += `<path d="M 0 142 C -70 140 -116 90 -118 20" fill="none" stroke="${C.yellow}" stroke-width="12" stroke-linecap="round" opacity="${edge}"/>`;
  return `<g transform="translate(-20 -92) rotate(${F1(ea)}) translate(20 92)">${o}</g>`;
}
// open: 前ばねの開きぐあい 0〜1。wa: 後ろばねの角度（null なら見えない）。walk: 足の動き（秒）
function bug({ open = 0, wa = null, fold = 0, crease = 0, clear = false, edge = 0, walk = null, veinHi = 0 } = {}) {
  const ea = open * 62, mir = s => `<g transform="scale(-1 1)">${s}</g>`;
  let o = '';
  [[-72, -98], [0, 4], [70, 104]].forEach(([y0, y1], i) => {
    const w = walk === null ? 0 : Math.sin(walk * 14 + i * 2.1) * 9;
    o += `<path d="M -70 ${y0} L -132 ${y1 + w}" stroke="${LB.black}" stroke-width="9" stroke-linecap="round"/><path d="M 70 ${y0} L 132 ${y1 - w}" stroke="${LB.black}" stroke-width="9" stroke-linecap="round"/>`;
  });
  o += `<ellipse cx="0" cy="22" rx="100" ry="120" fill="${LB.belly}"/>` + [-30, 10, 50, 88].map(y => `<path d="M ${-92 + Math.abs(y - 20) * 0.35} ${y} Q 0 ${y + 16} ${92 - Math.abs(y - 20) * 0.35} ${y}" fill="none" stroke="#5a534e" stroke-width="4"/>`).join('');
  if (wa !== null) o += hindWingL(wa, fold, crease, veinHi) + mir(hindWingL(wa, fold, crease, veinHi));
  o += elytronL(ea, clear, edge) + mir(elytronL(ea, clear, edge));
  o += `<path d="M -22 -166 Q -40 -196 -58 -190 M 22 -166 Q 40 -196 58 -190" fill="none" stroke="${LB.black}" stroke-width="6" stroke-linecap="round"/>`;
  o += `<ellipse cx="0" cy="-148" rx="44" ry="27" fill="${LB.black}"/><circle cx="-19" cy="-157" r="6.5" fill="#fff"/><circle cx="19" cy="-157" r="6.5" fill="#fff"/>`;
  o += `<ellipse cx="0" cy="-112" rx="82" ry="40" fill="${LB.black}"/><ellipse cx="-52" cy="-120" rx="17" ry="12" fill="#fff"/><ellipse cx="52" cy="-120" rx="17" ry="12" fill="#fff"/>`;
  return o;
}
const flapA = t => 92 + Math.sin(t * 26) * 16;
// 葉っぱの背景
const leafBg = () => `<rect width="1920" height="1080" fill="${LB.bg}"/>` +
  [[200, 300, 150], [1700, 220, 190], [1500, 860, 170], [330, 820, 120]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dcefc9" opacity="0.8"/>`).join('');
// 線つきの名札（文字の左右どちらかから相手へ線をのばす）
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46, sub = '' } = {}) {
  if (o <= 0) return '';
  const w = Math.max(tw(str, size, 900), sub ? tw(sub, size * 0.72, 700) : 0), sx = tx < x ? x - w / 2 - 18 : x + w / 2 + 18;
  return g(`<line x1="${sx}" y1="${y}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * (sub ? 2.5 : 1.6)}" rx="16" fill="#fff" opacity="0.9"/>` +
    ctext(x, y + 2, str, { size, w: 900, fill: col }) + (sub ? ctext(x, y + size * 1.05, sub, { size: size * 0.72, w: 700, fill: C.ink }) : ''), { o });
}
// 巻き尺。ext: 引き出した長さ、bend: 折れ角（度）、bx: 折れる位置
function tapeMeasure(ext, bend = 0, bx = 0.5) {
  const L = ext, b = L * bx;
  let o = `<rect x="0" y="-13" width="${F1(Math.max(b, 0))}" height="26" fill="#f3e9b4" stroke="#b9a85a" stroke-width="3"/>`;
  for (let x = 30; x < b; x += 30) o += `<line x1="${x}" y1="-13" x2="${x}" y2="${x % 90 === 0 ? 3 : -3}" stroke="#6b6240" stroke-width="3"/>`;
  let tip = `<rect x="0" y="-13" width="${F1(Math.max(L - b, 0))}" height="26" fill="#f3e9b4" stroke="#b9a85a" stroke-width="3"/>`;
  for (let x = 30 - (b % 30); x < L - b; x += 30) tip += `<line x1="${F1(x)}" y1="-13" x2="${F1(x)}" y2="-3" stroke="#6b6240" stroke-width="3"/>`;
  tip += `<rect x="${F1(L - b - 6)}" y="-20" width="12" height="40" rx="3" fill="#8b8f94"/>`;
  o += `<g transform="translate(${F1(b)} 0) rotate(${F1(bend)})">${tip}</g>`;
  o += `<rect x="-170" y="-90" width="180" height="170" rx="30" fill="${C.yellow}" stroke="#c48f00" stroke-width="5"/><circle cx="-80" cy="-5" r="50" fill="#fff3c4" stroke="#c48f00" stroke-width="5"/><circle cx="-80" cy="-5" r="12" fill="#c48f00"/><rect x="-6" y="-24" width="18" height="48" rx="5" fill="${C.housing}"/>`;
  return o;
}
// まがった断面（テープ・スプリング）の丸い図
const arcIcon = (col) => `<circle r="74" fill="#fff" stroke="${col}" stroke-width="6"/><path d="M -44 16 Q 0 -44 44 16" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round"/>`;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = leafBg() + topBadge();
    const BX = 760;
    out += `<path d="M ${BX - 120} 1080 Q ${BX - 70} 640 ${BX} 330 Q ${BX + 70} 640 ${BX + 120} 1080 Z" fill="${LB.leaf}"/><path d="M ${BX} 350 L ${BX} 1080" stroke="${LB.leafDk}" stroke-width="8"/>`;
    const cl = eio(prog(t, cue(0), cueE(0) - cue(0)));
    const op = eo(prog(t, cue(1) + 0.4, 0.5)), un = eio(prog(t, cue(1) + 1.1, 1.0));
    const T0 = cueE(1) + 0.3, fl = prog(t, T0, 2.6), up = fl * fl;
    const y = lerp(900, 470, cl) - up * 1100, x = BX + up * 120;
    const flapping = t > cue(1) + 2.3;
    if (y > -300) out += g(bug({ open: op, wa: op > 0.9 ? (flapping ? flapA(t) : lerp(0, 92, un)) : null, fold: 1 - un, walk: cl > 0 && cl < 1 ? t : null }), { x, y, s: 0.9, r: up * 8 });
    out += kidShow('B', t, 1500, 850, { s: 0.6, start: cue(1) + 0.6, n: 0, enter: 'slideR', side: 'left', look: [-7, -7], end: cue(3) - 0.2 });
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      let c = card(980, 470);
      c += g(bug({ open: 1, wa: 92 }), { x: -220, y: 10, s: 0.56 });
      c += `<path d="M 10 -20 L 110 -20 M 84 -46 L 112 -20 L 84 6" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
      c += g(bug({}), { x: 290, y: 10, s: 0.56 }) + g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: 430, y: -130 + Math.sin(t * 3) * 6 });
      c += ctext(0, 186, 'おおきな はねは どこへ？', { size: 46, w: 900 });
      out += g(c, { x: 1060, y: 420 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">テントウムシの <tspan fill="${LB.red}">大きな はね</tspan>は</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どこに しまうの？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(bug({ open: 1, wa: 92 }), { s: 0.62 }), t, t0 + 1.8, 960, 860);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうやって しまうのかな？', { size: 70, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'さきに あかい ふたを とじて、あとから ひきこむ'], ['②', 'さきに うすい はねを たたんで、ふたを とじる'], ['③', 'あしを つかって、ちいさく まるめる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(bug({ open: 1, wa: 92 }), { s: 0.42 }), t, 0.8, 1680, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 赤いふたと、うすいはね
SCENES.push({
  id: 'two',
  draw(t) {
    let out = leafBg() + topBadge();
    const X = 700, Y = 500, S = 1.45;
    const op = eo(prog(t, cue(1) - 0.2, 0.6)), un = eio(prog(t, cue(1) + 0.5, 1.0));
    const flapping = t > cue(1) + 1.8 && t < cue(2) - 0.3;
    out += g(bug({ open: op, wa: op > 0.9 ? (flapping ? 92 + Math.sin(t * 26) * 10 : lerp(0, 92, un)) : null, fold: 1 - un }), { x: X, y: Y, s: S });
    // さやばねの名札：開く前は背中、開いたあとは右の前ばね
    const etx = lerp(X + 80 * S, X + 150 * S, op), ety = lerp(Y + 30 * S, Y + 10 * S, op);
    out += tag(1500, 600, 'さやばね', etx, ety, prog(t, cue(0) + 1.6, 0.4), { col: LB.redDk, size: 60, sub: 'かたい おおい' });
    out += tag(1500, 300, 'うしろばね', X + 250 * S, Y - 90 * S, prog(t, cue(1) + 2.0, 0.4), { col: C.blueUi, size: 60, sub: 'うすい・はばたく' });
    out += pop(badge('うすい はねを まもる ふた', { fill: LB.redDk, size: 44 }), t, cue(2) + 0.8, 1440, 800);
    return out;
  },
});

// 4. 先にふたを閉める
SCENES.push({
  id: 'close',
  draw(t) {
    let out = leafBg() + topBadge();
    out += `<path d="M 180 1080 Q 120 520 760 170 Q 1400 520 1340 1080 Z" fill="${LB.leaf}"/><path d="M 760 190 L 760 1080" stroke="${LB.leafDk}" stroke-width="10"/>` +
      [0, 1, 2, 3].map(i => `<path d="M 760 ${380 + i * 170} L ${470 - i * 40} ${300 + i * 170} M 760 ${380 + i * 170} L ${1050 + i * 40} ${300 + i * 170}" stroke="${LB.leafDk}" stroke-width="6" opacity="0.7"/>`).join('');
    const X = 760, Y = 450, S = 1.3;
    const land = eo(prog(t, cue(0) + 0.2, 2.0)), y = lerp(1420, Y, land);
    const back2 = eio(prog(t, cue(0) + 2.5, 0.7));           // 後ろばねを後ろへ向ける
    const cls = eio(prog(t, cue(1) + 0.6, 0.6));             // 前ばねを閉じる
    const cr = prog(t, cue(2) + 3.2, 0.6), fd = eio(prog(t, cue(2) + 5.0, 2.0)) * 0.3;
    const edge = win(t, cue(2) + 0.6, cue(3) + 0.4, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
    const wa = land < 1 ? flapA(t) : lerp(92, 0, back2);
    out += g(bug({ open: 1 - cls, wa, fold: fd, crease: cr, edge: Math.max(0, edge) }), { x: X, y, s: S });
    out += pop(badge('さきに ふたを とじる', { fill: LB.redDk, size: 46 }), t, cue(1) + 1.4, 1440, 250);
    out += tag(1420, 400, 'まだ はみだして いる', X + 40, Y + 190 * S, win(t, cue(1) + 2.2, cue(2) + 0.2, 0.3), { col: C.blueUi, size: 42 });
    out += tag(1420, 400, 'ふたの ふちに あてる', X + 104 * S, Y + 70 * S, win(t, cue(2) + 0.8, cue(2) + 3.2, 0.3), { col: C.ochre, size: 42 });
    out += tag(1420, 400, 'きまった せんで おりめ', X + 30, Y + 174 * S, win(t, cue(2) + 3.4, 1e9, 0.3), { col: C.red, size: 42 });
    out += kidShow('K', t, 1600, 840, { s: 0.7, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 5. おなかで引きこむ（横から見た図）
function sideBug(A, pull) {
  const P = 135 * (1 - pull);
  let o = `<rect x="-430" y="0" width="900" height="44" rx="22" fill="${LB.leaf}"/>`;
  [[-150, 0], [-40, 0], [80, 0]].forEach(([x]) => { o += `<path d="M ${x} -40 L ${x - 14} -2" stroke="${LB.black}" stroke-width="10" stroke-linecap="round"/>`; });
  o += `<path d="M -190 -120 C -120 -290 190 -290 290 -40 L 250 -40 C 160 -60 -100 -60 -190 -120 Z" fill="${LB.red}" opacity="0.14"/>`;
  // おなか（後ろがわが持ち上がる）
  o += `<g transform="translate(-150 -62) rotate(${F1(-A)}) translate(150 62)"><ellipse cx="40" cy="-62" rx="196" ry="54" fill="${LB.belly}"/>` +
    [-40, 30, 100, 170].map(x => `<path d="M ${x} -112 Q ${x + 12} -62 ${x} -12" fill="none" stroke="#5a534e" stroke-width="4"/>`).join('') + `</g>`;
  o += `<ellipse cx="-205" cy="-78" rx="62" ry="50" fill="${LB.black}"/><circle cx="-262" cy="-52" r="38" fill="${LB.black}"/><circle cx="-278" cy="-60" r="7" fill="#fff"/>`;
  // うすいはね（ふたとおなかのあいだ → 後ろへはみ出す）
  const ex = 262 + P, ey = -52 + P * 0.32;
  const wp = `M -150 -150 C -60 -232 170 -232 250 -84 L ${F1(ex)} ${F1(ey)}`;
  if (pull > 0.02) o += `<path d="M 236 -96 C 180 -176 60 -200 -40 -176" fill="none" stroke="${LB.wingLn}" stroke-width="5" stroke-linecap="round" opacity="${clamp(pull * 1.4)}"/>`;
  o += `<path d="${wp}" fill="none" stroke="${LB.wing}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="${wp}" fill="none" stroke="${LB.wingLn}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  // ふた（さやばね）
  o += `<path d="M -190 -120 C -120 -290 190 -290 290 -40" fill="none" stroke="${LB.red}" stroke-width="32" stroke-linecap="round"/><path d="M -190 -120 C -120 -290 190 -290 290 -40" fill="none" stroke="${LB.redDk}" stroke-width="4" stroke-linecap="round" transform="translate(0 -16)" opacity="0.5"/>`;
  o += `<circle cx="-60" cy="-229" r="13" fill="${LB.black}"/><circle cx="90" cy="-226" r="13" fill="${LB.black}"/><circle cx="212" cy="-150" r="12" fill="${LB.black}"/>`;
  return o;
}
SCENES.push({
  id: 'pull',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const X = 900, Y = 720, S = 1.5;
    const b0 = cue(0) + 1.2, per = 1.15;
    const ph = t > b0 ? ((t - b0) % per) / per : 0, bob = t > b0 ? Math.pow(Math.sin(ph * Math.PI), 2) : 0;
    const p0 = cue(1) + 0.2, p1 = cueE(1) + 0.8, n = 5;
    const u = clamp((t - p0) / (p1 - p0)) * n, pull = t < p0 ? 0 : Math.min(1, (Math.floor(u) + eio(clamp((u % 1) * 2))) / n);
    const still = t > p1 + 0.4;
    out += g(sideBug(still ? 0 : bob * 9, pull), { x: X, y: Y, s: S });
    out += pop(badge('よこから みた ず', { fill: C.muted, size: 34 }), t, 0.3, 1640, 165);
    if (!still && t > b0) out += g(`<path d="M 0 30 L 0 -30 M -22 -6 L 0 -32 L 22 -6" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: X + 150 * S, y: Y - 62 * S - bob * 30, o: 0.4 + 0.6 * bob });
    out += pop(badge('おなかを もちあげる', { fill: C.ink, size: 46 }), t, cue(0) + 1.0, 520, 250, { end: cue(1) + 0.2 });
    out += tag(1420, 330, 'うすい はね', X + (262 + 135 * (1 - pull) * 0.6) * S, Y - 40 * S, win(t, cue(0) + 2.6, cue(2) + 0.2, 0.3), { col: C.blueUi, size: 46 });
    out += pop(badge('すこしずつ ふたの したへ', { fill: C.blueUi, size: 46 }), t, cue(1) + 0.4, 520, 250, { end: cue(2) + 0.2 });
    out += tag(560, 230, 'あかい ふた（さやばね）', X - 40 * S, Y - 262 * S, prog(t, cue(2) + 0.3, 0.4), { col: LB.redDk, size: 46 });
    out += pop(badge('しまう ための どうぐにも なる', { fill: LB.redDk, size: 46 }), t, cue(2) + 1.6, 1380, 264);
    return out;
  },
});

// 6. 見えないところを、どう調べたか
const camera = () => `<rect x="-120" y="-70" width="240" height="140" rx="22" fill="${C.housing}"/><rect x="-80" y="-98" width="90" height="34" rx="10" fill="${C.housing}"/><circle cx="-124" cy="0" r="56" fill="#55606a" stroke="${C.housing}" stroke-width="10"/><circle cx="-130" cy="0" r="30" fill="#9fd0ea"/><circle cx="-140" cy="-10" r="9" fill="#fff" opacity="0.9"/><circle cx="84" cy="-40" r="10" fill="${C.red}"/>`;
SCENES.push({
  id: 'clear',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const X = 560, Y = 500, S = 1.3;
    const sw = cue(3) + 0.6, isClear = t > sw;
    let fold = 1, wa = null;
    if (isClear) { const c = ((t - sw - 0.8) % 4.2); wa = 0; fold = t < sw + 0.8 ? 0 : c < 2.2 ? eio(c / 2.2) : c < 3.4 ? 1 : 1 - eio((c - 3.4) / 0.8); }
    out += g(bug({ clear: isClear, wa, fold }), { x: X, y: Y, s: S });
    if (isClear) { const k = prog(t, sw, 0.6); if (k < 1) out += `<circle cx="${X}" cy="${Y + 20}" r="${F1(120 + 200 * k)}" fill="none" stroke="${C.yellow}" stroke-width="10" opacity="${1 - k}"/>`; }
    out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: X + 250, y: 300 + Math.sin(t * 3) * 6, o: win(t, cue(0) + 0.6, cue(1) + 0.2, 0.3) });
    out += pop(badge('ふたの したは みえない', { fill: C.muted, size: 44 }), t, cue(0) + 1.0, X, 840 - 60, { end: cue(1) + 0.2 });
    // にせものの さやばね
    const aO = win(t, cue(1) + 0.2, cue(3) + 0.3, 0.4);
    if (aO > 0) {
      let a = pop(badge('とうきょうだいがく などの けんきゅうチーム', { fill: C.accent, size: 36 }), t, cue(1) + 0.3, 1340, 200);
      const el = (clear) => `<g transform="translate(60 0)">${elytronL(0, clear)}</g>`;
      a += pop(g(el(false), { s: 1.1 }) + ctext(0, 200, 'ほんもの', { size: 40, w: 900, fill: LB.redDk }), t, cue(1) + 1.0, 1130, 440);
      a += g(`<path d="M -40 0 L 40 0 M 14 -26 L 42 0 L 14 26" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 1340, y: 440, o: prog(t, cue(1) + 2.4, 0.4) });
      a += pop(g(el(true), { s: 1.1 }) + ctext(0, 200, 'とうめいな にせもの', { size: 40, w: 900, fill: C.blueUi }), t, cue(1) + 3.0, 1560, 440);
      a += pop(`<rect x="-22" y="-70" width="44" height="50" rx="8" fill="${C.housing}"/><rect x="-36" y="-24" width="72" height="86" rx="16" fill="#f3a9c0" stroke="#d9799b" stroke-width="4"/>` + text(60, 22, 'ネイルアートの ざいりょう', { size: 40, w: 900, anchor: 'start' }), t, cue(2) + 0.3, 1060, 730);
      out += g(a, { o: aO });
    }
    // 高速度カメラ
    const bO = prog(t, cue(3) + 0.4, 0.4);
    if (bO > 0) {
      let b = tag(1340, 230, 'とうめいな ふたに つけかえた', X + 96 * S, Y - 20 * S, prog(t, cue(3) + 0.9, 0.4), { col: C.blueUi, size: 42 });
      b += `<path d="M 1130 520 L ${X + 150} ${Y - 60} M 1130 560 L ${X + 150} ${Y + 110}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="16 12" opacity="${prog(t, cue(3) + 3.2, 0.4)}"/>`;
      b += pop(camera() + ctext(0, 130, 'こうそくど カメラで さつえい', { size: 42, w: 900 }), t, cue(3) + 2.8, 1380, 540);
      b += pop(badge('2017ねんに はっぴょう', { fill: C.ochre, size: 46 }), t, cueE(3) - 1.6, 1380, 780);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. 巻き尺と同じ「すじ」
SCENES.push({
  id: 'tape',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 大きなはね（横向き）
    const hi = prog(t, cue(0) + 1.6, 0.5) * (0.75 + 0.25 * Math.sin(t * 5));
    out += pop(`<g transform="rotate(-90) scale(2.1)"><g transform="translate(30 80)">${hindWingL(0, 0, 0, hi)}</g></g>`, t, 0.3, 200, 330);
    out += tag(560, 180, 'みかづきの かたちの すじ', 420, 318, prog(t, cue(0) + 2.0, 0.4), { col: LB.vein, size: 44 });
    // 巻き尺
    const a = cue(2), d = cueE(2) - cue(2);
    const ext = 560 * eo(prog(t, cue(1) + 0.3, 1.0));
    const bt = (t - a) / d;
    let bend = 0;
    if (bt > 0.36 && bt <= 0.72) bend = 62 * eio(clamp((bt - 0.36) / 0.14));
    else if (bt > 0.72) { const r = (t - (a + 0.72 * d)); bend = 62 * Math.exp(-r * 7) * Math.cos(r * 16); }
    const TX = 330, TY = 590;
    if (t > cue(1) - 0.1) {
      out += g(tapeMeasure(ext, bend, 0.55), { x: TX, y: TY, o: prog(t, cue(1) - 0.1, 0.4) });
      out += g(ctext(TX - 80, TY + 130, 'まきじゃく', { size: 42, w: 900 }), { o: prog(t, cue(1) + 0.4, 0.4) });
      // 折るところを押す矢印
      const push = win(t, a + 0.3 * d, a + 0.72 * d, 0.25);
      if (push > 0) out += g(`<path d="M 0 -80 L 0 -22 M -20 -44 L 0 -20 L 20 -44" fill="none" stroke="${C.red}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: TX + 560 * 0.55, y: TY - 20, o: push });
    }
    // 断面の丸い図（おなじ つくり）
    const sO = win(t, cue(1) + 1.6, cue(2) + 0.1, 0.4);
    if (sO > 0) {
      let s = `<line x1="1180" y1="330" x2="780" y2="330" stroke="${LB.vein}" stroke-width="5" stroke-dasharray="12 10"/><line x1="1180" y1="640" x2="${TX + 480}" y2="${TY}" stroke="#b9a85a" stroke-width="5" stroke-dasharray="12 10"/>`;
      s += g(arcIcon(LB.vein), { x: 1250, y: 330 }) + g(arcIcon('#a8963f'), { x: 1250, y: 640 });
      s += ctext(1250, 485, '＝', { size: 80, w: 900, fill: C.ochre });
      s += text(1360, 440, 'きりくちが', { size: 44, w: 900, anchor: 'start' }) + text(1360, 500, 'まがって いる', { size: 44, w: 900, anchor: 'start' }) + text(1360, 570, 'おなじ つくり', { size: 48, w: 900, anchor: 'start', fill: C.accent });
      out += g(s, { o: sO });
    }
    const lab = (s, col, st, en) => g(badge(s, { fill: col, size: 48 }), { x: 1250, y: 250, o: win(t, st, en, 0.3) });
    out += lab('ひろげると まっすぐで かたい', C.blueUi, a + 0.2, a + 0.34 * d);
    out += lab('ある ばしょで おれまがる', C.redUi, a + 0.36 * d, a + 0.7 * d);
    out += lab('はなすと もとに もどる', C.accent, a + 0.72 * d, cue(3) - 0.1);
    out += kidShow('S', t, 1640, 850, { s: 0.55, start: cue(3) - 1.3, n: 0, side: 'left', end: cue(4) + 0.3 });
    // まとめ
    const m = prog(t, cue(4) + 0.2, 0.4);
    if (m > 0) {
      const dd = cueE(4) - cue(4);
      out += pop(card(560, 330) + g(bug({ open: 1, wa: 92 }), { y: -30, s: 0.5 }) + ctext(0, 118, 'とぶ とき：じょうぶ', { size: 42, w: 900, fill: C.blueUi }), t, cue(4) + 0.3, 1180, 330);
      out += pop(card(420, 330) + g(bug({}), { y: -30, s: 0.5 }) + ctext(0, 118, 'しまう とき：ちいさい', { size: 36, w: 900, fill: LB.redDk }), t, cue(4) + 0.3 + dd * 0.28, 1690, 330);
      out += pop(badge('りょうほう できる', { fill: C.accent, size: 50, pad: 44 }), t, cue(4) + dd * 0.6, 1400, 600);
    }
    return out;
  },
});

// 8. 人の道具にも
const useIcons = {
  sat: `<rect x="-36" y="-30" width="72" height="60" rx="8" fill="#8b98a8"/><rect x="-150" y="-22" width="104" height="44" fill="${C.blueUi}"/><rect x="46" y="-22" width="104" height="44" fill="${C.blueUi}"/><path d="M -98 -22 L -98 22 M 98 -22 L 98 22" stroke="#fff" stroke-width="3"/><path d="M -34 -64 Q 0 -30 34 -64 Z" fill="#dfe6ee" stroke="#8b98a8" stroke-width="5"/><line x1="0" y1="-46" x2="0" y2="-88" stroke="#8b98a8" stroke-width="5"/><circle cx="0" cy="-90" r="7" fill="${C.red}"/>`,
  med: `<rect x="-90" y="-50" width="180" height="100" rx="20" fill="#fff" stroke="${C.blueUi}" stroke-width="6"/><path d="M -46 0 L -14 0 M -30 -16 L -30 16" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/><circle cx="40" cy="0" r="22" fill="${C.blueSoft}" stroke="${C.blueUi}" stroke-width="5"/>`,
  kasa: `<path d="M -110 10 A 110 100 0 0 1 110 10 Q 82 -14 55 10 Q 28 -14 0 10 Q -28 -14 -55 10 Q -82 -14 -110 10 Z" fill="${C.redUi}"/><path d="M 0 -92 L 0 78 Q 0 100 22 100 Q 40 100 40 82" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`,
  sensu: `<path d="M 0 70 L -118 -30 A 155 155 0 0 1 118 -30 Z" fill="#f6dfa8" stroke="${C.ochre}" stroke-width="5" stroke-linejoin="round"/>` + [-0.62, -0.31, 0, 0.31, 0.62].map(a => `<line x1="0" y1="70" x2="${F1(Math.sin(a) * 160)}" y2="${F1(70 - Math.cos(a) * 160)}" stroke="${C.ochre}" stroke-width="4"/>`).join('') + `<circle cx="0" cy="70" r="9" fill="${C.ink}"/>`,
};
SCENES.push({
  id: 'use',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // たたむ ⇔ 広げる
    const c = (t % 3.6), fold = c < 1.2 ? 1 - eio(c / 1.2) : c < 2.2 ? 0 : c < 3.2 ? eio((c - 2.2) / 1.0) : 1;
    out += pop(`<g transform="rotate(-90) scale(2.2)"><g transform="translate(30 80)">${hindWingL(0, fold)}</g></g>`, t, -1, 140, 290);   // 場面の頭で背景だけにならないよう、はねは最初から出しておく
    out += pop(badge('おりたためる', { fill: LB.redDk, size: 44 }), t, cue(0) + 0.6, 1030, 250);
    out += pop(badge('ひろげると かたい', { fill: C.blueUi, size: 44 }), t, cue(0) + 2.2, 1440, 250);
    out += g(ctext(1235, 360, 'ひとの どうぐにも やくだつと きたい されて いる', { size: 38, w: 900, fill: C.accent }), { o: prog(t, cue(0) + 4.2, 0.4) });
    const d = cueE(1) - cue(1);
    const items = [['sat', 'じんこうえいせいの', 'アンテナ', 0.05], ['med', 'ちいさな', 'いりょうの きかい', 0.42], ['kasa', 'かさ', '', 0.7], ['sensu', 'せんす', '', 0.82]];
    items.forEach(([k, s1, s2, f], i) => {
      out += pop(card(400, 330) + g(useIcons[k], { y: -50 }) + ctext(0, s2 ? 84 : 104, s1, { size: 36, w: 900 }) + (s2 ? ctext(0, 128, s2, { size: 36, w: 900 }) : ''), t, cue(1) + d * f, 300 + i * 440, 620);
    });
    return out;
  },
});

// 9. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -590, L1 = 'さきに あかい ふたを とじて、あとから ひきこむ', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      // とじる → 引きこむ
      const cls = eio(prog(t, 2.4, 0.6)), fd = eio(prog(t, 3.6, 2.2));
      a += pop(g(bug({ open: 1 - cls, wa: 0, fold: fd, clear: false }), { s: 0.95 }), t, 1.8, 760, 600);
      a += pop(g(bug({ wa: 0, fold: fd, clear: true }), { s: 0.95 }) + ctext(270, 10, 'ふたの した', { size: 36, w: 900, fill: C.blueUi }), t, 2.2, 1220, 600);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const items = [
        [dot(C.blueUi), 'テントウムシを、さわらずに みる', C.ink],
        [dot(C.accent), 'とまった すぐあと、うすい はねが みえる？', C.ink],
        [dot(C.ochre), 'まきじゃくを よこから そっと おして みる', C.ink],
        [warn, 'おとなと いっしょに。ゆっくり もどす', C.red],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 960, 44, 900)));
      items.forEach(([icn, s, col], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 130, 350 + i * 120); });
      const PX = 1540, PY = 500, W = 560, H = 540, cd = (f = LB.bg) => card(W, H, { fill: f });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + `<path d="M -200 270 Q -160 -40 0 -200 Q 160 -40 200 270 Z" fill="${LB.leaf}"/>` + g(bug({ walk: t * 0.3 }), { y: 20, s: 0.7 }) + ctext(0, 222, 'さわらない', { size: 42, w: 900, fill: '#fff' }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { const pu = 6 * Math.sin(t * 4);
        b += g(cd() + g(bug({ wa: 0, fold: 0 }), { y: -50, s: 0.8 }) + `<circle cx="0" cy="96" r="${F1(62 + pu)}" fill="none" stroke="${C.red}" stroke-width="8"/>` + ctext(0, 216, 'おしりの さきを みる', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const c = (t % 3), bd = c < 1 ? 55 * eio(c) : c < 1.6 ? 55 : 55 * Math.exp(-(c - 1.6) * 7) * Math.cos((c - 1.6) * 16);
        b += g(cd('#fff') + g(tapeMeasure(300, bd, 0.5), { x: -70, y: 0, s: 0.9 }) + `<path d="M 65 -110 L 65 -40 M 45 -62 L 65 -38 L 85 -62" fill="none" stroke="${C.red}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${c < 1.6 ? 1 : 0.2}"/>` + ctext(0, 210, 'よこから そっと', { size: 40, w: 900 }), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(cd('#fff') + g(tapeMeasure(lerp(300, 120, eio(clamp((t - cue(4) - 1.5) / 4))), 0, 0.5), { x: -70, y: -10, s: 0.9 }) + ctext(0, -190, 'ゆびを はさまない', { size: 42, w: 900, fill: C.red }) + ctext(0, 200, 'ゆっくり もどす', { size: 42, w: 900 }), { x: PX, y: PY, o: p4 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「テントウムシ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
