// みのまわり図鑑 動画「生のパイナップルを入れると、どうしてゼリーが固まらないの？」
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
const TOPIC = 'ゼリー';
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

// ---------- ゼリー の道具 ----------
const JL = {
  wall: '#fdf1dc', table: '#e2c79c', tableDk: '#c4a373', jelly: '#ffd65c', jellyDk: '#e0a92a', liquid: '#ffe38a', glass: '#9bb7c4',
  pine: '#e9a820', pineDk: '#b97c12', chunk: '#ffe04f', chunkDk: '#d6a312', leaf: '#3f9a4a', leafDk: '#2c7436',
  str: '#f08a2c', strDk: '#c8671a', water: '#5fb6ea', sc: '#2f9e58', scDk: '#1f7340', off: '#9aa3a8', agar: '#8e6ad0', hi: '#e8412c', can: '#c9d2d8', canDk: '#8c98a1',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const room = () => `<rect width="1920" height="1080" fill="${JL.wall}"/><rect y="800" width="1920" height="280" fill="${JL.table}"/><rect y="800" width="1920" height="12" fill="${JL.tableDk}" opacity="0.5"/>`;
// パイナップルの ひときれ
const chunk = (col = JL.chunk, dk = JL.chunkDk) => `<path d="M -40 18 Q -30 -34 0 -36 Q 30 -34 40 18 Q 0 32 -40 18 Z" fill="${col}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/><path d="M -14 -22 L -18 12 M 2 -26 L 2 14 M 18 -20 L 22 10" stroke="${dk}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`;
// なまの パイナップル（げんてん＝そこ）
function pineapple() {
  let s = '';
  [[-56, -30], [-28, -14], [0, 0], [28, 14], [56, 30]].forEach(([x, r]) => { s += `<path d="M ${x * 0.5} -280 Q ${x - 20} -370 ${x * 1.5} -440 Q ${x + 24} -360 ${x * 0.5 + 16} -280 Z" fill="${JL.leaf}" stroke="${JL.leafDk}" stroke-width="5" stroke-linejoin="round" transform="rotate(${r * 0.3} 0 -280)"/>`; });
  s += `<clipPath id="pinec"><ellipse cx="0" cy="-150" rx="112" ry="150"/></clipPath><ellipse cx="0" cy="-150" rx="112" ry="150" fill="${JL.pine}"/><g clip-path="url(#pinec)" stroke="${JL.pineDk}" stroke-width="5" opacity="0.8">`;
  for (let i = -8; i <= 8; i++) s += `<line x1="${i * 46 - 160}" y1="0" x2="${i * 46 + 160}" y2="-300"/><line x1="${i * 46 + 160}" y1="0" x2="${i * 46 - 160}" y2="-300"/>`;
  s += `</g><ellipse cx="0" cy="-150" rx="112" ry="150" fill="none" stroke="${JL.pineDk}" stroke-width="7"/>`;
  return s;
}
// かんづめ（げんてん＝そこ）
const canTin = () => `<rect x="-90" y="-210" width="180" height="210" fill="${JL.can}" stroke="${JL.canDk}" stroke-width="6"/><ellipse cx="0" cy="0" rx="90" ry="20" fill="${JL.can}" stroke="${JL.canDk}" stroke-width="6"/><rect x="-87" y="-170" width="174" height="130" fill="#fff2a8"/>` +
  `<ellipse cx="0" cy="-105" rx="50" ry="40" fill="${JL.chunk}" stroke="${JL.chunkDk}" stroke-width="6"/><ellipse cx="0" cy="-105" rx="16" ry="13" fill="#fff2a8" stroke="${JL.chunkDk}" stroke-width="5"/>` +
  `<ellipse cx="0" cy="-210" rx="90" ry="20" fill="#e6ecef" stroke="${JL.canDk}" stroke-width="6"/><ellipse cx="0" cy="-210" rx="66" ry="12" fill="none" stroke="${JL.canDk}" stroke-width="4"/>`;
const kiwi = () => `<circle r="86" fill="#8a6a3a"/><circle r="74" fill="#8fd04e"/><circle r="26" fill="#f4f6dc"/>` + Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<ellipse cx="${F1(Math.cos(a) * 44)}" cy="${F1(Math.sin(a) * 44)}" rx="4" ry="8" fill="#22301a" transform="rotate(${F1(a * 180 / Math.PI + 90)} ${F1(Math.cos(a) * 44)} ${F1(Math.sin(a) * 44)})"/>`; }).join('');
const snow = (col = '#4aa3df') => [0, 60, 120].map(a => `<g transform="rotate(${a})"><line x1="-56" y1="0" x2="56" y2="0" stroke="${col}" stroke-width="10" stroke-linecap="round"/><path d="M 36 -16 L 46 0 L 36 16 M -36 -16 L -46 0 L -36 16" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"/></g>`).join('');
const flame = (t, s = 1) => `<g transform="scale(${s} ${F1(s * (1 + 0.1 * Math.sin(t * 13)))})"><path d="M 0 -80 Q 40 -30 30 0 Q 0 16 -30 0 Q -40 -30 0 -80 Z" fill="#f47a1f"/><path d="M 0 -46 Q 20 -16 14 0 Q 0 8 -14 0 Q -20 -16 0 -46 Z" fill="#ffd23a"/></g>`;
// コップ（げんてん＝そこの まんなか）。set: かたまりぐあい 0〜1、tilt: かたむき（ど）、level: なかみの たかさ 0〜1
let CUPN = 0;
function cup({ set = 0, tilt = 0, level = 0.72, fruit = 'raw', nf = 3, t = 0, melt = 0, col = JL.jelly, topFruit = 0 } = {}) {
  const id = 'cupc' + (CUPN++), Lv = 240 * level, fc = fruit === 'can' ? ['#fff0a0', '#d9b84a'] : [JL.chunk, JL.chunkDk];
  let inner = '';
  if (level > 0.01) {
    const wob = set * Math.sin(t * 7) * 3;
    const solid = `<path d="M -160 ${-Lv} Q 0 ${F1(-Lv - 8 + wob)} 160 ${-Lv} L 160 10 L -160 10 Z" fill="${col}"/><path d="M -160 ${-Lv} Q 0 ${F1(-Lv - 8 + wob)} 160 ${-Lv}" fill="none" stroke="#fff" stroke-width="8" opacity="0.6"/>`;
    const liq = `<g transform="rotate(${F1(-tilt)} 0 ${-Lv})"><rect x="-400" y="${F1(-Lv + Math.sin(t * 3) * 3)}" width="800" height="600" fill="${mix(col, '#fff8d0', 0.45)}"/></g>`;
    inner += set >= 1 ? solid : set <= 0 ? liq : liq + g(solid, { o: set });
    for (let i = 0; i < nf; i++) {
      const fx = [-50, 34, -4][i], fy = -Lv * [0.3, 0.55, 0.8][i] + (1 - set) * Math.sin(t * 2 + i * 2) * 6;
      if (fruit) inner += `<g transform="translate(${fx} ${F1(fy)}) rotate(${[-14, 20, 6][i]}) scale(0.72)">${chunk(fc[0], fc[1])}</g>`;
    }
    if (melt > 0) inner += `<ellipse cx="10" cy="${-Lv + 6}" rx="${F1(40 + 70 * melt)}" ry="${F1(10 + 40 * melt)}" fill="#fff3bd"/>`;
  }
  let s = `<g transform="rotate(${F1(tilt)})"><clipPath id="${id}"><path d="M -128 -244 L 128 -244 L 100 0 L -100 0 Z"/></clipPath><path d="M -130 -246 L 130 -246 L 102 0 L -102 0 Z" fill="rgba(255,255,255,0.55)"/><g clip-path="url(#${id})">${inner}</g>`;
  if (topFruit > 0) s += `<g transform="translate(10 ${F1(-Lv - 30 + melt * 34)})" opacity="${topFruit}">${chunk()}</g>`;
  s += `<path d="M -130 -246 L 130 -246 L 102 0 L -102 0 Z" fill="none" stroke="${JL.glass}" stroke-width="9" stroke-linejoin="round"/><path d="M -104 -220 L -86 -40" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.7"/></g>`;
  return s;
}
// はさみ（こうその たとえ）。げんてん＝かなめ、はは みぎむき。open 0〜1
function scissors(open = 0.5, col = JL.sc, dk = JL.scDk) {
  const a = 6 + open * 22;
  const half = sg => `<g transform="rotate(${F1(sg * a)})"><path d="M -8 ${-6 * sg} L 84 ${-2 * sg} L 84 ${2 * sg} L -8 ${6 * sg} Z" fill="#dfe6ea" stroke="${dk}" stroke-width="4" stroke-linejoin="round"/><line x1="-8" y1="0" x2="-30" y2="${-10 * sg}" stroke="${col}" stroke-width="10" stroke-linecap="round"/><circle cx="-46" cy="${-18 * sg}" r="18" fill="none" stroke="${col}" stroke-width="10"/></g>`;
  return half(1) + half(-1) + `<circle r="6" fill="${dk}"/>`;
}
// あみ（W×H の はこ。げんてん＝ひだりうえ）。link: ひもが つながる 0〜1、cut: きれる 0〜1
function net(t, W, H, { link = 1, cut = 0, col = JL.str, dk = JL.strDk, drops = 1, nx = 7, ny = 4, seed = 1 } = {}) {
  const P = (i, j) => [W * (i + 0.5) / nx + (rnd(i * 7 + j, seed) - 0.5) * W / nx * 0.3, H * (j + 0.5) / ny + (rnd(i * 5 + j * 3, seed + 2) - 0.5) * H / ny * 0.3];
  let s = '', n = 0;
  // みずの つぶ
  for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) {
    const [x0, y0] = P(i, j), [x1, y1] = P(i + 1, j + 1), th = 0.1 + ((x0 + x1) / 2 / W) * 0.75 + rnd(i * 3 + j * 11, seed + 5) * 0.06, f = clamp((cut - th) / 0.3);
    const o = drops * link * (1 - f * 0.85);
    if (o > 0.01) s += `<circle cx="${F1((x0 + x1) / 2 + Math.sin(t * 2 + i + j) * 4)}" cy="${F1((y0 + y1) / 2 + f * 90 + Math.cos(t * 2.3 + i) * 4)}" r="17" fill="${JL.water}" opacity="${F1(o * 0.85)}"/>`;
  }
  const seg = (a, b) => {
    n++;
    const [x0, y0] = a, [x1, y1] = b, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    const lk = eio(clamp((link - rnd(n, seed + 9) * 0.5) / 0.5)), fr = 1 - lk;
    const dx = (rnd(n, seed + 3) - 0.5) * 150 * fr + Math.sin(t * 1.3 + n) * 10 * fr, dy = (rnd(n, seed + 4) - 0.5) * 120 * fr + Math.cos(t * 1.1 + n * 2) * 10 * fr, rot = (rnd(n, seed + 6) - 0.5) * 140 * fr;
    const th = 0.04 + (mx / W) * 0.78 + rnd(n, seed + 7) * 0.06, c = clamp((cut - th) / 0.08), bend = (rnd(n, seed + 8) - 0.5) * 30;
    const sw = 11;
    if (c <= 0) return `<g transform="translate(${F1(mx + dx)} ${F1(my + dy)}) rotate(${F1(ang + rot)})"><path d="M ${F1(-L / 2)} 0 Q 0 ${F1(bend)} ${F1(L / 2)} 0" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/></g>`;
    const dr = c * 12 + clamp((cut - th) / 0.6) * 10, rr = c * 22 * (rnd(n, 3) > 0.5 ? 1 : -1);
    return `<g transform="translate(${F1(mx)} ${F1(my + dr * 0.6)}) rotate(${F1(ang)})"><g transform="translate(${F1(-dr)} 0) rotate(${F1(rr)} ${F1(-L / 2)} 0)"><path d="M ${F1(-L / 2)} 0 Q ${F1(-L / 4)} ${F1(bend * 0.6)} -4 ${F1(bend * 0.5)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/></g>` +
      `<g transform="translate(${F1(dr)} 0) rotate(${F1(-rr)} ${F1(L / 2)} 0)"><path d="M 4 ${F1(bend * 0.5)} Q ${F1(L / 4)} ${F1(bend * 0.6)} ${F1(L / 2)} 0" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/></g></g>`;
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx - 1; i++) s += seg(P(i, j), P(i + 1, j));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny - 1; j++) s += seg(P(i, j), P(i, j + 1));
  if (link > 0.6 && cut < 0.05) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const [x, y] = P(i, j); s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="10" fill="${dk}" opacity="${F1((link - 0.6) / 0.4)}"/>`; }
  return s;
}
let PANN = 0;
const panel = (x, y, W, H, inner, { fill = '#fffbe8', stroke = JL.jellyDk, o = 1 } = {}) => { const id = 'pan' + (PANN++); return g(`<clipPath id="${id}"><rect width="${W}" height="${H}" rx="30"/></clipPath><rect width="${W}" height="${H}" rx="30" fill="${fill}"/><g clip-path="url(#${id})">${inner}</g><rect width="${W}" height="${H}" rx="30" fill="none" stroke="${stroke}" stroke-width="8"/>`, { x, y, o }); };
const PNX = 120, PNY = 210, PNW = 1020, PNH = 540;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    const XA = 470, XB = 1080, CY = 800, CS = 1.1;
    let out = room();
    const lv = 0.72 * eo(prog(t, c0 + 1.2, 2.2));
    const fA = prog(t, mid(1, 0.22), 0.6), fB = prog(t, mid(1, 0.58), 0.6);
    const setA = eio(prog(t, c2 + 0.6, 1.6));
    const tl = t > mid(2, 0.25) ? Math.sin((t - mid(2, 0.25)) * 2.4) * 11 * (1 - prog(t, cueE(2) + 2.2, 0.8)) * prog(t, mid(2, 0.25), 0.6) : 0;
    out += g(cup({ level: lv, set: setA, tilt: tl, fruit: fA > 0 ? 'can' : null, t }), { x: XA, y: CY, s: CS });
    out += g(cup({ level: lv, set: 0, tilt: tl, fruit: fB > 0 ? 'raw' : null, t }), { x: XB, y: CY, s: CS });
    // うえの しるし
    out += pop(g(canTin(), { s: 0.62 }) + ctext(0, -190, 'かんづめ', { size: 52, w: 900, fill: C.blueUi }), t, mid(1, 0.12), XA, 480);
    out += pop(g(pineapple(), { s: 0.4 }) + ctext(0, -226, 'なま', { size: 52, w: 900, fill: JL.hi }), t, mid(1, 0.48), XB, 500);
    out += pop(snow() + ctext(0, 104, 'ひやす', { size: 44, w: 900, fill: '#2f7fc0' }), t, mid(1, 0.8), (XA + XB) / 2, 560, { end: c2 + 0.6 });
    out += g(text(0, 0, 'ぷるん', { size: 76, w: 900, fill: C.blueUi, extra: `stroke="${JL.wall}" stroke-width="14" paint-order="stroke"` }), { x: XA - 300, y: 560, r: -10, o: win(t, c2 + 2.0, c4 - 0.2, 0.3) });
    out += g(text(0, 0, 'とろ〜', { size: 76, w: 900, fill: JL.hi, extra: `stroke="${JL.wall}" stroke-width="14" paint-order="stroke"` }), { x: XB + 270, y: 650, r: 8, o: win(t, mid(2, 0.55), c4 - 0.2, 0.3) });
    out += kidShow('B', t, 1700, 840, { s: 0.56, start: cue(3) - 1.2, n: 0, side: 'left' });
    [[760, 300, 130, 10], [1420, 330, 110, -8], [200, 360, 110, -12]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${JL.wall}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c4 + 0.4 + i * 0.5, cueE(4) + 0.6, 0.3) });
    });
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 150);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${JL.pineDk}">なまの パイナップル</tspan>を いれると、</text>`, { x: 960, y: 300, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして ゼリーが <tspan fill="${C.red}">かたまらない</tspan>の？</text>`, { x: 960, y: 450, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(cup({ set: 0, fruit: 'raw', t, tilt: Math.sin(t * 2.4) * 8 }), { s: 0.9 }), t, t0 + 1.8, 860, 860);
      out += pop(g(pineapple(), { s: 0.62 }), t, t0 + 2.0, 1130, 860);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして かたまらないのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['なまの パイナップルが、', 'ゼリーの あみを きって しまうから']], ['②', ['なまの パイナップルは、', 'つめたく なりにくいから']], ['③', ['なまの パイナップルから、', 'みずが たくさん でるから']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 44))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(pineapple(), { s: 0.42 }), t, cue(0) + 0.6, 1690, 400);
    out += kidShow('S', t, 1720, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. みずを かかえる あみ
SCENES.push({
  id: 'net',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const link = eio(prog(t, c2 + 0.4, Math.max(1.5, cueE(2) - c2 - 1.2)));
    out += panel(PNX, PNY, PNW, PNH, net(t, PNW, PNH, { link }), { o: prog(t, 0.2, 0.4) });
    out += pop(badge('ゼラチン：ほねや かわから つくる たんぱくしつ', { fill: JL.strDk, size: 36 }), t, c0 + 0.6, 1060, 150);
    out += tag(PNX + 330, PNY + 190, 1540, 330, 'ほそながい ひも', win(t, c1 + 0.3, c2 - 0.1, 0.3), { col: JL.strDk, size: 48 });
    out += pop(g(snow(), { s: 0.8 }) + text(70, 2, 'ひえると', { size: 50, w: 900, fill: '#2f7fc0', anchor: 'start' }), t, c2 + 0.2, 1400, 300);
    out += pop(badge('みずを かかえる あみ', { fill: C.blueUi, size: 46 }), t, mid(2, 0.6), 1540, 440);
    out += tag(PNX + PNW - 215, PNY + PNH / 2 + 5, 1540, 560, 'みず', win(t, mid(2, 0.75), c3 - 0.1, 0.3), { col: '#2f7fc0', size: 44 });
    const jO = prog(t, c3 + 0.2, 0.4);
    if (jO > 0) {
      out += g(cup({ set: 1, fruit: null, t, tilt: Math.sin(t * 5) * 2.5 }), { x: 1540, y: 810, s: 0.82, o: jO });
      out += g(text(0, 0, 'ぷるぷる', { size: 56, w: 900, fill: JL.jellyDk }), { x: 1760, y: 650, r: 10, o: prog(t, c3 + 0.8, 0.3) });
    }
    return out;
  },
});

// 4. ブロメライン
SCENES.push({
  id: 'enzyme',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = room() + topBadge();
    const LX = 1010, LY = 470, LR = 262;
    out += pop(g(pineapple(), { s: 1.3 }), t, 0.3, 320, 810);
    const zO = prog(t, c0 + 1.0, 0.5);
    out += g(`<path d="M 400 520 L ${LX - 60} ${LY - LR + 6} M 400 640 L ${LX - 60} ${LY + LR - 6}" stroke="${JL.pineDk}" stroke-width="5" stroke-dasharray="14 12" fill="none"/><circle cx="400" cy="580" r="62" fill="none" stroke="${JL.pineDk}" stroke-width="7"/>`, { o: zO });
    let inn = '';
    [[-130, -110, 20], [110, -130, 160], [-110, 110, -30], [130, 110, 200], [0, -6, 100]].forEach(([x, y, r], i) => {
      const big = i === 4 ? lerp(1.25, 2.0, eo(prog(t, c2 + 0.2, 0.6))) : 1.25;
      inn += g(scissors(Math.abs(Math.sin(t * (i === 4 && t > c2 ? 7 : 3.4) + i * 1.3))), { x: x + Math.sin(t * 1.2 + i) * 12, y: y + Math.cos(t * 1.5 + i * 2) * 12, r: i === 4 ? lerp(r, 0, eo(prog(t, c2 + 0.2, 0.6))) : r + Math.sin(t + i) * 10, s: big, o: i === 4 ? 1 : 1 - 0.6 * prog(t, c2 + 0.2, 0.5) });
    });
    out += g(`<circle r="${LR}" fill="#fff6c8" stroke="${JL.pineDk}" stroke-width="10"/>` + inn, { x: LX, y: LY, o: zO });
    out += pop(badge('ブロメライン', { fill: JL.scDk, size: 58, pad: 44 }), t, mid(0, 0.55), LX, 150);
    out += pop(badge('たんぱくしつを きる「こうそ」', { fill: C.accent, size: 44 }), t, c1 + 0.5, LX, 792);
    out += tag(LX + 150, LY - 30, 1600, 330, 'はさみの よう', prog(t, c2 + 0.8, 0.3), { col: JL.scDk, size: 48 });
    out += kidShow('K', t, 1710, 840, { s: 0.66, start: cue(3) - 1.2, n: 0 });
    return out;
  },
});

// 5. あみが きれる
SCENES.push({
  id: 'cut',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const T0 = c0 + 0.8, T1 = cueE(0) + 1.2, k = prog(t, T0, T1 - T0), cutv = clamp(k * 1.15 - 0.1);
    let inn = net(t, PNW, PNH, { link: 1, cut: cutv });
    [0, 1, 2, 3].forEach(j => { const x = lerp(-120, PNW + 140, clamp(k * 1.1 - j * 0.03)), y = PNH * (j + 0.5) / 4 + Math.sin(t * 3 + j) * 10; inn += g(scissors(Math.abs(Math.sin(t * 9 + j))), { x, y, s: 1.1 }); });
    out += panel(PNX, PNY, PNW, PNH, inn);
    out += pop(badge('ゼリーの なか', { fill: JL.strDk, size: 38 }), t, 0.4, 900, 150);
    out += pop(badge('あみが つながらない', { fill: JL.hi, size: 46 }), t, c1 + 0.5, PNX + PNW / 2, 794);
    const RX = 1540;
    const a = win(t, c2 + 0.2, c3 - 0.1, 0.3), b = win(t, c3 + 0.1, c4 - 0.1, 0.3), d = prog(t, c4 + 0.2, 0.3);
    if (a > 0) out += g(g(snow(), { x: RX, y: 300, s: 0.9 }) + g(badge('ひやしても かたまらない', { fill: C.blueUi, size: 38 }), { x: RX, y: 440 }) + g(cup({ set: 0, fruit: 'raw', t, tilt: Math.sin(t * 2.4) * 9 }), { x: RX, y: 810, s: 0.82 }), { o: a });
    if (b > 0) { const mk = eio(prog(t, c3 + 1.6, 3.2)); out += g(g(badge('のせた ところから とける', { fill: JL.hi, size: 38 }), { x: RX, y: 300 }) + g(cup({ set: 1, fruit: null, t: 0, melt: mk, topFruit: prog(t, c3 + 0.6, 0.4) }), { x: RX, y: 810, s: 0.82 }) + tag(RX + 14, 578, RX + 130, 440, 'なまの パイナップル', prog(t, c3 + 0.8, 0.3), { col: JL.pineDk, size: 36 }), { o: b }); }
    if (d > 0) out += g(g(kiwi(), { x: RX - 110, y: 380, s: 0.9 }) + g(scissors(Math.abs(Math.sin(t * 7))), { x: RX + 90, y: 380, s: 1.2 }) + g(badge('なまの キウイも おなじ', { fill: '#5d9a2a', size: 40 }), { x: RX, y: 560 }) + g(cup({ set: 0, fruit: null, t, tilt: Math.sin(t * 2.4) * 6 }), { x: RX, y: 830, s: 0.62 }), { o: d });
    return out;
  },
});

// 6. かんづめは へいき
SCENES.push({
  id: 'can',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = room() + topBadge();
    const LX = 470, LY = 470, LR = 250;
    const heat = prog(t, c1 + 0.6, 1.2), stop = eio(prog(t, c2 + 0.3, 1.4));
    // かんづめ
    out += pop(g(canTin(), { s: 1.0 }), t, 0.3, 1050, 440);
    out += g(text(0, 0, '？', { size: 120, w: 900, fill: C.ochre }), { x: 1230, y: 300 + Math.sin(t * 3) * 6, r: 10, o: win(t, c0 + 0.6, c1 - 0.1, 0.3) });
    // なかみを おおきく
    const zO = prog(t, c1 + 0.1, 0.5);
    let inn = `<circle r="${LR}" fill="${mix('#fff6c8', '#ffc9a0', heat * (1 - stop * 0.6))}" stroke="${JL.pineDk}" stroke-width="10"/>`;
    [[-120, -100, 20], [105, -120, 160], [-100, 105, -30], [120, 100, 200], [0, -6, 100]].forEach(([x, y, r], i) => {
      const mv = 1 - stop, col = mix(JL.sc, JL.off, stop), dk = mix(JL.scDk, '#6c757a', stop);
      inn += g(scissors(lerp(0.15, Math.abs(Math.sin(t * 3.4 + i * 1.3)), mv), col, dk), { x: x + Math.sin(t * 1.2 + i) * 12 * mv, y: y + Math.cos(t * 1.5 + i * 2) * 12 * mv + stop * 26, r: r + Math.sin(t + i) * 10 * mv, s: 1.2 });
    });
    for (let i = 0; i < 5; i++) { const ph = (t * 0.6 + i * 0.2) % 1; inn += `<path d="M ${-160 + i * 80} ${F1(200 - ph * 380)} q 16 -26 0 -52 q -16 -26 0 -52" fill="none" stroke="#f47a1f" stroke-width="7" stroke-linecap="round" opacity="${F1(heat * (1 - stop) * Math.sin(ph * Math.PI) * 0.7)}"/>`; }
    out += g(`<path d="M 960 330 L ${LX + 50} ${LY - LR + 8} M 985 440 L ${LX + 60} ${LY + LR - 10}" stroke="${JL.pineDk}" stroke-width="5" stroke-dasharray="14 12" fill="none"/>`, { o: zO });
    out += g(inn, { x: LX, y: LY, o: zO });
    [-130, -45, 45, 130].forEach((dx, i) => { out += g(flame(t + i, 0.8), { x: LX + dx, y: 808, o: heat * (1 - prog(t, c2 + 0.2, 0.8)) }); });
    out += pop(badge('つくる ときに ねっする', { fill: '#d2601a', size: 42 }), t, c1 + 0.8, LX + 40, 160, { end: c2 + 0.3 });
    out += pop(badge('こうそが はたらかなく なる', { fill: '#6c757a', size: 42 }), t, c2 + 0.5, LX + 40, 160);
    // かたまる
    const sO = prog(t, mid(2, 0.55), 0.4);
    if (sO > 0) {
      out += g(arrow2(1050, 470, 1050, 560, C.accent, 12), { o: sO });
      out += g(cup({ set: 1, fruit: 'can', t, tilt: Math.sin(t * 5) * 2.5 }), { x: 1050, y: 808, s: 0.8, o: sO });
      out += g(text(0, 0, 'かたまる', { size: 54, w: 900, fill: C.accent }), { x: 1290, y: 770, o: prog(t, mid(2, 0.7), 0.3) });
    }
    out += kidShow('S', t, 1700, 840, { s: 0.5, start: cue(3) - 1.2, n: 0, side: 'left' });
    // ひとにたち
    const pO = prog(t, c4 + 0.3, 0.4);
    if (pO > 0) {
      let p = '';
      for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i * 0.33) % 1; p += `<path d="M ${-60 + i * 60} ${F1(-150 - ph * 90)} q 14 -20 0 -40 q -14 -20 0 -40" fill="none" stroke="#b9c6cf" stroke-width="8" stroke-linecap="round" opacity="${F1(Math.sin(ph * Math.PI) * 0.9)}"/>`; }
      p += `<rect x="-130" y="-120" width="260" height="120" rx="16" fill="#8fa3b0" stroke="#5f7482" stroke-width="6"/><rect x="-150" y="-134" width="300" height="24" rx="10" fill="#aebdc7" stroke="#5f7482" stroke-width="6"/><rect x="130" y="-100" width="110" height="20" rx="10" fill="#5f7482"/>`;
      [-70, 0, 70].forEach((x, i) => { p += g(chunk(), { x, y: -150 + Math.sin(t * 6 + i * 2) * 6, s: 0.6 }); });
      [-70, 0, 70].forEach((x, i) => { p += g(flame(t + i, 0.5), { x, y: 44 }); });
      out += g(p, { x: 1520, y: 330, o: pO });
      out += pop(badge('なまは さきに ひとにたち', { fill: '#d2601a', size: 38 }), t, c4 + 0.8, 1530, 450);
    }
    return out;
  },
});

// 7. かんてん
SCENES.push({
  id: 'agar',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    let inn = net(t, PNW, PNH, { link: 1, cut: 0, col: JL.agar, dk: '#6a48ae', seed: 4 });
    const k = prog(t, c1 + 0.8, Math.max(3, cueE(1) - c1 - 0.6));
    [0, 1, 2].forEach(j => { const x = lerp(-140, PNW + 160, clamp(k * 1.1 - j * 0.05)), y = PNH * (j + 0.7) / 3.4 + Math.sin(t * 3 + j) * 10; inn += g(scissors(Math.abs(Math.sin(t * 9 + j))), { x, y, s: 1.1 }); });
    out += panel(PNX, PNY, PNW, PNH, inn, { fill: '#f6f1ff', stroke: '#6a48ae', o: prog(t, 0.2, 0.4) });
    out += pop(badge('かんてんの あみ', { fill: '#6a48ae', size: 44 }), t, c0 + 0.6, 900, 150);
    out += pop(badge('きれない！', { fill: '#6a48ae', size: 52, pad: 42 }), t, mid(1, 0.6), PNX + PNW / 2, 794);
    const RX = 1540;
    out += tag(PNX + PNW - 120, PNY + 150, RX, 300, 'たんぱくしつ では ない', win(t, c1 + 0.4, 1e9, 0.3), { col: '#6a48ae', size: 38 });
    const sO = prog(t, c2 + 0.2, 0.4);
    if (sO > 0) {
      out += g(cup({ set: 1, fruit: 'raw', t, tilt: Math.sin(t * 5) * 2.5, col: '#ffe9a8' }), { x: RX, y: 810, s: 0.82, o: sO });
      out += pop(badge('なまでも かたまる', { fill: C.accent, size: 44 }), t, c2 + 0.7, RX, 440);
      out += g(g(pineapple(), { s: 0.24 }), { x: RX + 190, y: 800, o: sO });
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
      const CX = 960, CY = 300, NX = -590, L1 = 'なまの パイナップルが、', L2 = 'ゼリーの あみを きって しまうから', sz = 50;
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, -30, L1, { size: sz, w: 900, anchor: 'start' }) + text(NX + 96, 34, L2, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const k = prog(t, 2.4, 3.6), W = 760, H = 340;
      let inn = net(t, W, H, { link: 1, cut: clamp(k * 1.15 - 0.1), nx: 6, ny: 3, seed: 2 });
      [0, 1, 2].forEach(j => { inn += g(scissors(Math.abs(Math.sin(t * 9 + j))), { x: lerp(-120, W + 140, clamp(k * 1.1 - j * 0.03)), y: H * (j + 0.5) / 3, s: 1.0 }); });
      a += panel(CX - W / 2, 450, W, H, inn, { o: prog(t, 1.8, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'パイナップルや キウイの ゼリーを さがす', C.ink, cue(1)],
        [dot(C.accent), 'げんざいりょうの なまえを みる', C.ink, mid(1, 0.6)],
        [dot(C.ochre), 'かんづめの くだもの？ かんてん？', C.ink, cue(2)],
        [dot(C.redUi), 'ためす ときは かならず おとなと', C.red, cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 120, 330 + i * 110); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: '#fff' });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) {
        const lb = prog(t, mid(1, 0.6), 0.4);
        let c = cd() + g(cup({ set: 1, fruit: 'raw', t: 0 }), { x: -110, y: 170, s: 0.8 });
        c += g(`<rect x="-110" y="-150" width="220" height="300" rx="14" fill="#fffdf4" stroke="${C.muted}" stroke-width="5"/>` + ctext(0, -112, 'げんざいりょう', { size: 26, w: 900, fill: C.muted }) + [0, 1, 2, 3, 4].map(i => `<rect x="-84" y="${-74 + i * 40}" width="${[168, 130, 168, 100, 150][i]}" height="16" rx="8" fill="${i === 1 ? JL.hi : '#cfc9ba'}"/>`).join(''), { x: 130, y: 20, o: lb });
        b += g(c + ctext(0, -212, 'ふくろや カップの ひょうじ', { size: 34, w: 900, fill: C.muted }), { x: PX, y: PY, o: p1 });
      }
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + g(canTin(), { x: -130, y: 130, s: 0.9 }) + ctext(-130, 190, 'かんづめ', { size: 40, w: 900, fill: C.blueUi }) + `<rect x="50" y="-40" width="170" height="170" rx="14" fill="#efe9ff" stroke="#6a48ae" stroke-width="6"/><rect x="64" y="-26" width="60" height="16" rx="8" fill="#fff" opacity="0.8"/>` + ctext(135, 190, 'かんてん', { size: 40, w: 900, fill: '#6a48ae' }) + ctext(0, -200, 'どっち かな？', { size: 42, w: 900, fill: C.ink }), { x: PX, y: PY, o: p2 });
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) b += g(cd() + g(flame(t, 1.5), { x: -110, y: 90 }) + `<g transform="translate(110 20) rotate(-30)"><path d="M -20 -130 L 20 -130 L 26 20 L -26 20 Z" fill="#dfe6ea" stroke="#8c98a1" stroke-width="6" stroke-linejoin="round"/><rect x="-18" y="20" width="36" height="110" rx="12" fill="#7a5a3a"/></g>` + ctext(0, -200, 'ひ・ほうちょうに ちゅうい', { size: 36, w: 900, fill: C.red }) + ctext(0, 208, 'おとなと いっしょに', { size: 42, w: 900, fill: C.red }), { x: PX, y: PY, o: p3 });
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
    const pg = 'くわしくは サイトの「パイナップルを いれると ゼリーが かたまらないの？」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, pg, { size: fit(pg, 1160, 30), w: 700, fill: '#d9e6dc' }), { x: 1040, y: 778, o: prog(t, 2.0, 0.5) });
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
  CUPN = 0; PANN = 0;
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
