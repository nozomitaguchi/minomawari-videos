// みのまわり図鑑 動画「どうして夏は暑くて、冬は寒いの？」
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
const TOPIC = 'きせつ';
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
// みのまわり図鑑 動画「どうして 夏は 暑くて、冬は 寒いの？」
// 出どころ：everyday-trivia trivia/seasons-summer-winter.md（メモ：ideas/notes/summer-winter.md）
// 色の約束：なつ＝あか・オレンジ、ふゆ＝あお、ひかり＝きいろ。ちきゅうは きたの さきに あかい てん、にっぽんは きいろの てん、オーストラリアは しろい てん。
// ちきゅうの じくは、どの ばめんでも みぎに かたむける（6がつは たいようの ひだり、12がつは みぎ）。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42, dot = 9 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${dot}" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const rad = d => d * Math.PI / 180;
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x, y, s: Math.max(k, 0.001), o });
}

// ---------- この動画の絵 ----------
const SW = { sum: '#e0562f', sumSoft: '#fde6d6', win: '#3f84c2', winSoft: '#deecf6', ly: '#ffd23a', lyD: '#d79a00', sea: '#4f97d6', land: '#57b06c', space: '#16213a' };
const SUN_ALT = 77.8, WIN_ALT = 30.9;  // とうきょうの おひるの たかさ（げし・とうじ、こくりつてんもんだい）
const OPTS = [['①', '夏は、お日さまが 高く のぼるから'], ['②', '夏は、地球が 太陽に 近づくから'], ['③', '夏は、太陽が 強く もえるから']];

// ひかりの すじが ついた おひさま
const sunR = (x, y, r, t = 0, { o = 1, rays = true, k = 0.3 } = {}) => {
  let s = '';
  if (rays) for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + t * 0.25, r1 = r * 1.28, r2 = r * (1.62 + 0.08 * Math.sin(t * 3 + i));
    s += `<line x1="${f1(x + Math.cos(a) * r1)}" y1="${f1(y + Math.sin(a) * r1)}" x2="${f1(x + Math.cos(a) * r2)}" y2="${f1(y + Math.sin(a) * r2)}" stroke="#ffc83a" stroke-width="${f1(r * 0.16)}" stroke-linecap="round"/>`;
  }
  return g(s + sunDisc(x, y, r, k, { glow: 0.8 }), { o });
};
const bareTree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -10 0 L -7 -70 L 7 -70 L 10 0 Z" fill="#7a5a3a"/><path d="M 0 -68 L -46 -126 M 0 -68 L 42 -132 M -24 -98 L -56 -102 M 22 -102 L 54 -98 M 0 -68 L 0 -156 M 0 -112 L -22 -142 M 0 -122 L 24 -150" stroke="#7a5a3a" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
// きせつの かっこうの おねえちゃん（あしもとが げんてん。おひさまは みない）
function seasonKid(season, t, s = 0.27) {
  const summer = season === 's';
  let k = sister(t, { pose: 'stand', eyes: summer ? 'open' : 'smile', mouth: summer ? 'open' : 'flat', look: [5, 4] });
  if (summer) {
    k += `<ellipse cx="0" cy="-440" rx="138" ry="26" fill="#e3bf68"/><path d="M -78 -442 Q -74 -528 0 -528 Q 74 -528 78 -442 Z" fill="#f1d58e"/><path d="M -78 -452 Q 0 -436 78 -452 L 78 -442 Q 0 -426 -78 -442 Z" fill="${SW.sum}"/>`;
    for (let i = 0; i < 2; i++) { const f = ((t * 0.7 + i * 0.5) % 1); k += `<path d="M 0 -14 Q 12 6 0 12 Q -12 6 0 -14 Z" fill="#7cc4f2" opacity="${1 - f}" transform="translate(${i ? 118 : -116} ${-350 + f * 90}) scale(1.6)"/>`; }
  } else {
    k += `<rect x="-58" y="-284" width="116" height="38" rx="19" fill="#d9534a"/><rect x="18" y="-262" width="34" height="92" rx="14" fill="#d9534a"/><rect x="18" y="-190" width="34" height="8" fill="#b53d36"/>`;
    const f = (t * 0.5) % 1;
    k += `<g opacity="${0.85 * (1 - f)}" transform="translate(${118 + f * 60} ${-322 - f * 30}) scale(${0.7 + f * 0.8})"><circle r="22" fill="#fff"/><circle cx="24" cy="-8" r="16" fill="#fff"/><circle cx="-20" cy="-10" r="14" fill="#fff"/></g>`;
  }
  return `<g transform="translate(${summer ? 0 : Math.sin(t * 38) * 1.6} 0) scale(${s})">${k}</g>`;
}
// こうえんの え（860×540）。season: 's' なつ / 'w' ふゆ
function park(season, t, id) {
  const summer = season === 's', W = 860, H = 540, GY = 440, KX = 540, KY = 472, KH = 0.27 * 452;
  const alt = summer ? SUN_ALT : WIN_ALT, len = KH / Math.tan(rad(alt));
  let p = `<clipPath id="${id}"><rect width="${W}" height="${H}" rx="34"/></clipPath><g clip-path="url(#${id})">`;
  p += `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${summer ? '#3f93dc' : '#a9c6dc'}"/><stop offset="1" stop-color="${summer ? '#cfe9fa' : '#eef4f8'}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#${id}s)"/>`;
  p += summer ? cloud(150, 150, 0.6) + cloud(760, 210, 0.45) : cloud(640, 120, 0.55, '#f4f7fa', 0.8);
  p += summer ? sunR(506, 92, 44, t) : sunR(170, 236, 40, t);
  p += `<path d="M 0 ${GY} Q 430 ${GY - 26} ${W} ${GY} L ${W} ${H} L 0 ${H} Z" fill="${summer ? '#6fba68' : '#cfd3b4'}"/>`;
  p += summer ? tree(752, 448, 1.3) : bareTree(752, 448, 1.3);
  p += `<ellipse cx="${KX + len / 2}" cy="${KY}" rx="${len / 2 + 15}" ry="9" fill="#2b3a2b" opacity="0.42"/>`;
  p += `<g transform="translate(${KX} ${KY})">${seasonKid(season, t)}</g>`;
  p += `</g><rect width="${W}" height="${H}" rx="34" fill="none" stroke="${summer ? SW.sum : SW.win}" stroke-width="8"/>`;
  p += g(badge(summer ? 'なつ' : 'ふゆ', { fill: summer ? SW.sum : SW.win, size: 50, pad: 40 }), { x: 120, y: 70 });
  const wob = Math.sin(t * (summer ? 2 : 9)) * (summer ? 5 : 2);
  p += `<text x="${330 + (summer ? 0 : wob)}" y="${318 + (summer ? wob : 0)}" font-size="58" font-weight="900" text-anchor="middle" fill="${summer ? SW.sum : SW.win}" stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round">${summer ? 'あつい〜' : 'さむい〜'}</text>`;
  return p;
}

// 1. つかみ：なつは あつい、ふゆは さむい。おなじ おひさまなのに？
SCENES.push({
  id: 'hook',
  draw(t) {
    const c1 = cue(1), c3 = cue(3);
    let out = paperBg() + topBadge();
    const sl = eio(prog(t, c1 - 0.7, 0.7));
    out += pop(g(park('s', t, 'pkS'), { x: -430, y: -270 }), t, 0.2, lerp(960, 490, sl), lerp(455, 390, sl), { s: lerp(1.25, 1, sl) });
    const wk = eo(prog(t, c1 - 0.5, 0.7));
    if (wk > 0) out += g(park('w', t, 'pkW'), { x: lerp(2000, 1000, wk), y: 120 });
    out += kidShow('B', t, 700, 842, { s: 0.42, start: cue(2) - 0.9, n: 0, bubble: false, look: [5, -6] });
    out += talkBubble('B', 1100, 752, 742, 726, 46);
    out += pop(bigQ(190), t, c3 + 0.6, 960, 400);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${SW.sum}">夏</tspan>は <tspan fill="${SW.sum}">暑</tspan>くて、</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="132" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${SW.win}">冬</tspan>は <tspan fill="${SW.win}">寒</tspan>いの？</text>`, { x: 960, y: 540, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(park('s', t, 'pkS2'), { x: -430, y: -270 }), t, t0 + 1.7, 800, 800, { s: 0.32 });
      out += pop(g(park('w', t, 'pkW2'), { x: -430, y: -270 }), t, t0 + 1.9, 1120, 800, { s: 0.32 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして 夏は 暑いの？';
    out += pop(text(0, 0, q, { size: 80, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(sunR(0, 0, 66, t), t, cue(0) + 0.5, 1660, 330);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1790, y: 210, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    out += lab(1680, 530, 'おひさまを くらべよう', prog(t, cue(4) + 0.8, 0.3), { col: C.accent, size: 34 });
    out += kidShow('S', t, 1780, 860, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 716, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. おひるの おひさまの たかさ（とうきょう）：なつ 77.8ど、ふゆ 30.9ど
const HG = { ox: 1150, oy: 790, R: 560 };
const hpos = (a, R = HG.R) => [HG.ox - R * Math.cos(rad(a)), HG.oy - R * Math.sin(rad(a))];
const harc = (r, a) => `M ${HG.ox - r} ${HG.oy} A ${r} ${r} 0 0 1 ${f1(HG.ox - r * Math.cos(rad(a)))} ${f1(HG.oy - r * Math.sin(rad(a)))}`;
SCENES.push({
  id: 'height',
  draw(t) {
    const c = [0, 1, 2, 3].map(k => cue(k)), { ox, oy } = HG;
    let out = skyRect('skH', 0);
    out += cloud(1640 + t * 4, 190, 0.8) + cloud(300 + t * 3, 150, 0.6, '#fff', 0.85);
    out += `<rect x="0" y="${oy}" width="1920" height="${1080 - oy}" fill="#7cc276"/><rect x="0" y="${oy}" width="1920" height="12" fill="#69b064"/>`;
    out += house(1780, oy + 4, 1.1) + tree(1610, oy + 4, 0.9);
    const rise = eo(prog(t, 0.2, 1.8)), fall = eio(prog(t, c[1] + 0.2, 2.6));
    const a = fall > 0 ? lerp(SUN_ALT, WIN_ALT, fall) : lerp(12, SUN_ALT, rise);
    const both = prog(t, c[2] - 0.2, 0.5);
    const [sx, sy] = hpos(SUN_ALT), [wx, wy] = hpos(WIN_ALT), [mx, my] = hpos(a);
    // そらの みち（うすい こ）
    out += `<path d="${harc(HG.R, 178)}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round" opacity="0.6"/>`;
    // なつの いち（ふゆへ うごいた あとに のこる）
    const ghost = fall > 0 ? lerp(0.8, 1, both) : 0;
    if (ghost > 0) out += `<line x1="${ox}" y1="${oy}" x2="${f1(sx)}" y2="${f1(sy)}" stroke="${SW.sum}" stroke-width="6" stroke-dasharray="18 14" opacity="${ghost}"/>` + sunR(sx, sy, 56, t, { o: ghost, rays: both > 0.5 });
    // いまの おひさまと、みる せん
    const mcol = fall > 0.5 ? SW.win : SW.sum;
    out += `<line x1="${ox}" y1="${oy}" x2="${f1(mx)}" y2="${f1(my)}" stroke="${mcol}" stroke-width="6" stroke-dasharray="18 14" opacity="${prog(t, 1.2, 0.5)}"/>`;
    out += sunR(mx, my, 56, t);
    // かげ（おひさまが ひくいほど ながい）
    const len = Math.min(136 / Math.tan(rad(a)), 640);
    out += `<ellipse cx="${f1(ox + len / 2)}" cy="${oy + 6}" rx="${f1(len / 2 + 18)}" ry="11" fill="#22402a" opacity="0.45"/>`;
    out += `<g transform="translate(${ox} ${oy + 4}) scale(0.3)">${sister(NOW.t, { pose: 'stand', eyes: 'open', mouth: 'smile', look: [6, 5] })}</g>`;
    // なまえ
    out += lab(sx + 190, sy - 20, 'なつ', prog(t, c[0] + 1.6, 0.3), { col: SW.sum, size: 50 });
    out += lab(wx - 210, wy - 30, 'ふゆ', prog(t, c[1] + 2.4, 0.3), { col: SW.win, size: 50 });
    out += lab(ox + 30, oy - 250, 'たかい', win(t, c[0] + 2.6, c[1] + 0.2, 0.3), { col: SW.sum, size: 40 });
    out += lab(wx + 40, wy + 120, 'ひくい', win(t, c[1] + 3.0, c[2] - 0.1, 0.3), { col: SW.win, size: 40 });
    out += lab(ox + 200, oy - 46, 'かげ みじかい', win(t, c[0] + 3.4, c[1] + 0.2, 0.3), { col: C.ink, size: 34 });
    out += lab(ox + 200, oy - 46, 'かげ ながい', win(t, c[1] + 3.2, c[2] - 0.1, 0.3), { col: C.ink, size: 34 });
    // かくど
    if (both > 0) {
      const ak = eo(prog(t, c[2] + 0.2, 0.9)), bk = eo(prog(t, cueF(2, 0.5), 0.9));
      out += `<path d="${harc(150, SUN_ALT * ak)}" fill="none" stroke="${SW.sum}" stroke-width="12" stroke-linecap="round" opacity="${prog(t, c[2] + 0.2, 0.2)}"/>`;
      out += `<path d="${harc(250, WIN_ALT * bk)}" fill="none" stroke="${SW.win}" stroke-width="12" stroke-linecap="round" opacity="${prog(t, cueF(2, 0.5), 0.2)}"/>`;
      out += pop(badge('77.8ど', { fill: SW.sum, size: 56, pad: 36 }), t, c[2] + 0.7, sx + 200, sy + 76);
      out += g(text(0, 0, 'げし（6がつ）', { size: 34, w: 900, fill: SW.sum }), { x: sx + 200, y: sy + 150, o: prog(t, c[2] + 1.0, 0.3) });
      out += pop(badge('30.9ど', { fill: SW.win, size: 56, pad: 36 }), t, cueF(2, 0.5) + 0.5, wx - 210, wy + 66);
      out += g(text(0, 0, 'とうじ（12がつ）', { size: 34, w: 900, fill: SW.win }), { x: wx - 210, y: wy + 140, o: prog(t, cueF(2, 0.5) + 0.8, 0.3) });
    }
    // なつの はんぶんの たかさ（ふゆは それより ひくい）
    const hk = prog(t, c[3] + 0.2, 0.5);
    if (hk > 0) {
      const [hx, hy] = hpos(SUN_ALT / 2, 640 * eo(hk));
      out += `<line x1="${ox}" y1="${oy}" x2="${f1(hx)}" y2="${f1(hy)}" stroke="#fff" stroke-width="7" stroke-dasharray="10 12" stroke-linecap="round"/>`;
      const [ex, ey] = hpos(SUN_ALT / 2, 640);
      out += lab(ex - 170, ey - 50, 'なつの はんぶんの たかさ', prog(t, c[3] + 0.6, 0.3), { col: C.ink, size: 36 });
    }
    out += g(arrow2(330, 742, 150, 742, C.ink, 8) + text(360, 744, 'みなみ', { size: 38, w: 900, anchor: 'start' }), { o: prog(t, 0.8, 0.4) });
    out += lab(1560, 110, 'とうきょうの おひる', prog(t, 0.5, 0.4), { col: C.accent, size: 38 });
    out += topBadge();
    return out;
  },
});

// 4. かいちゅうでんとう：まっすぐは せまくて つよい、ななめは ひろがって よわい
const TORCH = `<rect x="-30" y="-196" width="60" height="128" rx="14" fill="#5d6b75"/><rect x="-30" y="-150" width="60" height="16" fill="#44505a"/><rect x="-8" y="-120" width="16" height="30" rx="8" fill="${SW.sum}"/><path d="M -30 -72 L -52 -6 L 52 -6 L 30 -72 Z" fill="#8b99a3"/><rect x="-54" y="-10" width="108" height="14" rx="7" fill="#ffe9a0"/>`;
function torchBeam(gx, gy, th, D, { on = 1, half = 12 } = {}) {
  const a = rad(th), sx = gx - D * Math.sin(a), sy = gy - D * Math.cos(a), h = gy - sy;
  const x1 = sx + h * Math.tan(a - rad(half)), x2 = sx + h * Math.tan(a + rad(half));
  const px = Math.cos(a) * 26, py = -Math.sin(a) * 26, br = lerp(1, 0.42, clamp(th / 50));
  let s = '';
  if (on > 0) {
    s += `<path d="M ${f1(sx - px)} ${f1(sy - py)} L ${f1(sx + px)} ${f1(sy + py)} L ${f1(x2)} ${gy} L ${f1(x1)} ${gy} Z" fill="#ffe680" opacity="${0.42 * br * on}"/>`;
    s += `<ellipse cx="${f1((x1 + x2) / 2)}" cy="${gy}" rx="${f1((x2 - x1) / 2 + 14)}" ry="26" fill="#fff3a8" opacity="${0.5 * br * on}" filter="url(#soft)"/>`;
    s += `<ellipse cx="${f1((x1 + x2) / 2)}" cy="${gy}" rx="${f1((x2 - x1) / 2)}" ry="15" fill="${mix('#8f8a63', '#fffbe0', br)}" opacity="${on}"/>`;
  }
  s += g(TORCH, { x: sx, y: sy, r: -th });
  return { svg: s, x1, x2, sx, sy };
}
SCENES.push({
  id: 'light', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), GY = 716, D = 390;
    let out = `<rect width="1920" height="1080" fill="${C.night}"/>`;
    out += `<rect x="0" y="${GY + 14}" width="1920" height="${1080 - GY}" fill="#3a2f2a"/><rect x="0" y="${GY + 14}" width="1920" height="10" fill="#57463c"/>`;
    out += `<rect x="150" y="${GY - 6}" width="1620" height="22" rx="6" fill="#cfcabb"/>`;
    // 1ぽんめ：まっすぐ
    const mv = eio(prog(t, c1 - 0.7, 0.7)), on1 = prog(t, cueF(0, 0.6), 0.25);
    const b1 = torchBeam(lerp(960, 480, mv), GY, 0, D, { on: on1 });
    out += g(b1.svg, { o: prog(t, 0.3, 0.4) });
    out += lab(1330, 240, 'かいちゅうでんとう', win(t, 0.8, c1 - 0.8, 0.3), { col: C.ink, size: 44 });
    out += lab(250, 250, 'まっすぐ', prog(t, c1 + 0.2, 0.3), { col: C.ink, size: 48 });
    const bar = (x1, x2, o) => g(`<rect x="${f1(x1)}" y="${GY + 34}" width="${f1(x2 - x1)}" height="14" rx="7" fill="${SW.ly}"/><path d="M ${f1(x1)} ${GY + 26} v 30 M ${f1(x2)} ${GY + 26} v 30" stroke="${SW.ly}" stroke-width="5" stroke-linecap="round"/>`, { o });
    out += bar(b1.x1, b1.x2, prog(t, cueF(1, 0.45), 0.3));
    out += lab(480, 798, 'せまくて つよい', prog(t, cueF(1, 0.5), 0.3), { col: SW.sum, size: 42 });
    // 2ほんめ：ななめに かたむける
    const p2 = prog(t, c2 - 0.4, 0.4);
    if (p2 > 0) {
      const th = lerp(0, 50, eio(prog(t, c2 + 0.5, 2.0)));
      const b2 = torchBeam(1520, GY, th, D, { on: p2 });
      out += g(b2.svg, { o: p2 });
      out += lab(1500, 300, 'ななめ', prog(t, c2 + 2.4, 0.3), { col: C.ink, size: 48 });
      out += bar(b2.x1, b2.x2, prog(t, c2 + 0.6, 0.3));
      out += lab(1555, 798, 'ひろがって よわい', prog(t, cueF(2, 0.6), 0.3), { col: SW.win, size: 42 });
      out += g(text(0, 0, 'おなじ ひかり', { size: 36, w: 900, fill: '#fff3c4' }), { x: 1000, y: 640, o: win(t, cueF(2, 0.35), cue(3) - 0.9, 0.3) });
    }
    out += kidShow('K', t, 820, GY - 2, { s: 0.5, start: cue(3) - 0.8, n: 0, bubble: false });
    out += talkBubble('K', 790, 500, 772, 640, 46);
    out += topBadge(true);
    return out;
  },
});

// 5. おひさまの ひかりも おなじ：ふゆの ひかりは やく 1.9ばいに ひろがる
const SP = { gy: 600, W: 150, n: 10 };
function sunBand(x0, alt, len, k, col, t) {
  const { gy, W, n } = SP, L = W / Math.sin(rad(alt)), dx = -Math.cos(rad(alt)), dy = -Math.sin(rad(alt));
  const kk = clamp(k), fx = dx * len, fy = dy * len, tx = dx * len * (1 - kk), ty = dy * len * (1 - kk);
  let s = `<path d="M ${f1(x0 + tx)} ${f1(gy + ty)} L ${f1(x0 + L + tx)} ${f1(gy + ty)} L ${f1(x0 + L + fx)} ${f1(gy + fy)} L ${f1(x0 + fx)} ${f1(gy + fy)} Z" fill="${SW.ly}" opacity="0.3"/>`;
  for (let i = 0; i < n; i++) {
    const gx = x0 + L * i / (n - 1);
    s += `<line x1="${f1(gx + fx)}" y1="${f1(gy + fy)}" x2="${f1(gx + tx)}" y2="${f1(gy + ty)}" stroke="${SW.lyD}" stroke-width="5" stroke-linecap="round" stroke-dasharray="26 10" stroke-dashoffset="${f1(-t * 70)}"/>`;
    if (kk >= 1) s += `<circle cx="${f1(gx)}" cy="${gy}" r="7" fill="${SW.ly}" stroke="${SW.lyD}" stroke-width="3"/>`;
  }
  const cx = x0 + L / 2;
  return { svg: s, L, cx, sun: [cx + dx * (len + 56), gy + dy * (len + 56)], foot: `<rect x="${f1(x0)}" y="${gy + 8}" width="${f1(L)}" height="20" rx="6" fill="${col}"/>` };
}
SCENES.push({
  id: 'spread',
  draw(t) {
    const c = [0, 1, 2, 3].map(k => cue(k)), { gy } = SP;
    let out = paperBg() + topBadge();
    const panel = (x, col, soft, o) => g(`<rect x="${x}" y="110" width="860" height="540" rx="30" fill="${soft}"/><rect x="${x}" y="${gy}" width="860" height="50" fill="#8fca86"/><rect x="${x}" y="110" width="860" height="540" rx="30" fill="none" stroke="${col}" stroke-width="6"/>`, { o });
    out += panel(70, SW.sum, SW.sumSoft, prog(t, 0.2, 0.4)) + panel(990, SW.win, SW.winSoft, prog(t, 0.5, 0.4));
    // なつ
    const sS = cueF(0, 0.38), ks = eo(prog(t, sS, 1.5));
    const S = sunBand(420, SUN_ALT, 360, ks, SW.sum, t);
    out += pop(sunR(0, 0, 44, t), t, 0.5, S.sun[0], S.sun[1]);
    if (t > sS) out += S.svg;
    out += g(S.foot, { o: prog(t, sS + 1.5, 0.2) });
    out += g(badge('なつ', { fill: SW.sum, size: 46, pad: 36 }) + text(0, 74, '77.8ど', { size: 40, w: 900, fill: SW.sum }), { x: 180, y: 180, o: prog(t, 0.4, 0.4) });
    out += lab(735, 530, 'せまく あつまる', win(t, sS + 1.8, c[3] - 0.1, 0.3), { col: SW.sum, size: 38 });
    // ふゆ
    const sW = c[1] + 0.5, kw = eo(prog(t, sW, 1.7));
    const Wn = sunBand(1430, WIN_ALT, 520, kw, SW.win, t);
    out += pop(sunR(0, 0, 44, t), t, 0.8, Wn.sun[0], Wn.sun[1]);
    if (t > sW) out += Wn.svg;
    out += g(Wn.foot, { o: prog(t, sW + 1.7, 0.2) });
    out += g(badge('ふゆ', { fill: SW.win, size: 46, pad: 36 }) + text(0, 74, '30.9ど', { size: 40, w: 900, fill: SW.win }), { x: 1740, y: 180, o: prog(t, 0.7, 0.4) });
    out += lab(1210, 540, 'ななめで ひろがる', win(t, sW + 2.0, c[3] - 0.1, 0.3), { col: SW.win, size: 38 });
    // くらべる：ひろさは やく 1.9ばい
    const aO = win(t, c[2] - 0.2, c[3] - 0.2, 0.4), bO = prog(t, c[3] - 0.1, 0.4);
    if (aO > 0) {
      const g1 = eo(prog(t, c[2] + 0.3, 0.8)), g2 = eo(prog(t, c[2] + 0.9, 1.1));
      let a = card(1260, 156);
      a += text(-470, -34, 'なつ', { size: 40, w: 900, fill: SW.sum, anchor: 'end' }) + `<rect x="-450" y="-52" width="${f1(S.L * 2 * g1)}" height="36" rx="8" fill="${SW.sum}"/>`;
      a += text(-470, 34, 'ふゆ', { size: 40, w: 900, fill: SW.win, anchor: 'end' }) + `<rect x="-450" y="16" width="${f1(Wn.L * 2 * g2)}" height="36" rx="8" fill="${SW.win}"/>`;
      a += g(text(0, 0, 'やく 1.9ばい', { size: 66, w: 900, fill: SW.win }), { x: 390, y: 2, o: prog(t, cueF(2, 0.62), 0.3), s: lerp(1.2, 1, eo(prog(t, cueF(2, 0.62), 0.4))) });
      out += g(a, { x: 960, y: 748, o: aO });
    }
    if (bO > 0) {
      // おなじ ひろさの わく
      const bw = S.L + 12, wx0 = 1430 + Wn.L * 2 / (SP.n - 1) - 6;
      const box = (x, col) => `<rect x="${f1(x)}" y="${gy - 96}" width="${f1(bw)}" height="130" rx="12" fill="none" stroke="${col}" stroke-width="7" stroke-dasharray="16 10"/>`;
      out += g(box(420 - 6, C.ink) + box(wx0, C.ink), { o: prog(t, c[3] + 0.3, 0.4) });
      out += lab(420 + S.L / 2 + 250, gy - 60, 'おなじ ひろさ', prog(t, c[3] + 0.5, 0.4), { col: C.ink, size: 34 }) + lab(wx0 + bw / 2 - 270, gy - 30, 'おなじ ひろさ', prog(t, c[3] + 0.5, 0.4), { col: C.ink, size: 34 });
      let b = card(1260, 156);
      b += text(-560, 2, 'おなじ ひろさに あたる ひかりは', { size: 44, w: 900, anchor: 'start' });
      b += g(text(0, 0, 'やく はんぶん', { size: 62, w: 900, fill: SW.win }), { x: 370, y: 2, o: prog(t, cueF(3, 0.55), 0.3), s: lerp(1.2, 1, eo(prog(t, cueF(3, 0.55), 0.4))) });
      out += g(b, { x: 960, y: 748, o: bO });
    }
    return out;
  },
});

// 6. ひるの ながさ（とうきょう）：げし 14じかん35ふん、とうじ 9じかん45ふん
const DL = { x0: 300, x1: 1700, sum: [4 + 25 / 60, 19], win: [6 + 47 / 60, 16 + 32 / 60] };
const hx = h => DL.x0 + (DL.x1 - DL.x0) * h / 24;
SCENES.push({
  id: 'daylen',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    out += pop(badge('ひるの ながさ（とうきょう）', { fill: C.accent, size: 44, pad: 40 }), t, 0.3, 1000, 170);
    const row = (y, [h0, h1], col, name, sub, st, arcH, durStr, durAt, rise, set) => {
      let s = `<rect x="${DL.x0}" y="${y - 46}" width="${DL.x1 - DL.x0}" height="92" rx="18" fill="#27324d"/>`;
      [[40, 0.6], [150, 0.4], [1240, 0.5], [1330, 0.6]].forEach(([dx, o], i) => { s += `<circle cx="${DL.x0 + dx}" cy="${y - 14 + (i % 2) * 26}" r="4" fill="#fff" opacity="${o}"/>`; });
      const k = eio(prog(t, st, 2.6)), xa = hx(h0), xb = lerp(xa, hx(h1), k);
      if (k > 0) {
        s += `<rect x="${f1(xa)}" y="${y - 46}" width="${f1(Math.max(xb - xa, 1))}" height="92" fill="${SW.ly}"/>`;
        s += `<path d="M ${f1(xa)} ${y - 60} Q ${f1((xa + hx(h1)) / 2)} ${y - 60 - arcH * 2} ${f1(hx(h1))} ${y - 60}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round" opacity="0.7"/>`;
        s += sunR(xb, y - 60 - Math.sin(k * Math.PI) * arcH, 26, t);
      }
      s += g(badge(name, { fill: col, size: 46, pad: 34 }) + text(0, 70, sub, { size: 32, w: 900, fill: col }), { x: 165, y: y - 8 });
      s += g(text(xa, y + 82, rise, { size: 36, w: 900, fill: col }), { o: prog(t, st + 0.2, 0.3) });
      s += g(text(hx(h1), y + 82, set, { size: 36, w: 900, fill: col }), { o: prog(t, st + 2.6, 0.3) });
      s += g(text((xa + hx(h1)) / 2, y + 3, durStr, { size: 48, w: 900 }), { o: prog(t, durAt, 0.3), x: 0, y: 0 });
      return s;
    };
    // めもり
    let ax = '';
    [0, 6, 12, 18, 24].forEach(h => { ax += `<line x1="${hx(h)}" y1="236" x2="${hx(h)}" y2="640" stroke="${C.line}" stroke-width="4" stroke-dasharray="6 10"/>` + text(hx(h), 672, h === 12 ? '12じ（おひる）' : h + 'じ', { size: 32, w: 700, fill: C.muted }); });
    out += g(ax, { o: prog(t, 0.5, 0.4) });
    out += g(row(330, DL.sum, SW.sum, 'なつ', 'げし', c0 + 0.9, 64, 'ひる 14じかん 35ふん', cueF(1, 0.3), 'ひので 4:25', 'ひのいり 19:00'), { o: prog(t, 0.4, 0.4) });
    out += g(row(540, DL.win, SW.win, 'ふゆ', 'とうじ', c0 + 2.4, 30, 'ひる 9じかん 45ふん', cueF(1, 0.75), 'ひので 6:47', 'ひのいり 16:32'), { o: prog(t, 0.6, 0.4) });
    out += burst(1000, 772, 'なつは 4じかん 50ふん ながい', t, cueF(1, 0.9), { col: SW.sum, size: 40 });
    return out;
  },
});

// 7. ちきゅうは かたむいたまま まわる → きたが たいようを むくと なつ → みなみは はんたい
function spot(cx, cy, r, lat, side, tilt = 23.4) {
  const tr = rad(tilt), ux = Math.sin(tr), uy = -Math.cos(tr), ex = Math.cos(tr), ey = Math.sin(tr), a = rad(lat);
  const sx = Math.cos(a) * side * 0.86, sy = Math.sin(a);
  return [cx + r * (sx * ex + sy * ux), cy + r * (sx * ey + sy * uy)];
}
// ちきゅう。sun: たいようの ほう（がめんの うえでの むき [x, y]）。japan / aus: おひるの ばしょに てん（+1 みぎがわ、-1 ひだりがわ）
function earth(id, cx, cy, r, { tilt = 23.4, sun = null, japan = 0, aus = 0, axis = '#f4efe2' } = {}) {
  const tr = rad(tilt), ux = Math.sin(tr), uy = -Math.cos(tr), ex = Math.cos(tr), ey = Math.sin(tr);
  let s = `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
  s += `<line x1="${f1(cx + ux * r * 1.32)}" y1="${f1(cy + uy * r * 1.32)}" x2="${f1(cx - ux * r * 1.32)}" y2="${f1(cy - uy * r * 1.32)}" stroke="${axis}" stroke-width="${f1(Math.max(4, r * 0.05))}" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SW.sea}"/><g clip-path="url(#${id})"><g transform="rotate(${tilt} ${cx} ${cy})">`;
  s += `<ellipse cx="${f1(cx + r * 0.18)}" cy="${f1(cy - r * 0.34)}" rx="${f1(r * 0.42)}" ry="${f1(r * 0.24)}" fill="${SW.land}"/><ellipse cx="${f1(cx - r * 0.5)}" cy="${f1(cy - r * 0.1)}" rx="${f1(r * 0.2)}" ry="${f1(r * 0.3)}" fill="${SW.land}"/>`;
  s += `<ellipse cx="${f1(cx + r * 0.3)}" cy="${f1(cy + r * 0.42)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.15)}" fill="${SW.land}"/><ellipse cx="${f1(cx - r * 0.28)}" cy="${f1(cy + r * 0.5)}" rx="${f1(r * 0.14)}" ry="${f1(r * 0.22)}" fill="${SW.land}"/>`;
  s += `<ellipse cx="${cx}" cy="${f1(cy - r * 0.97)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.12)}" fill="#fff" opacity="0.9"/><ellipse cx="${cx}" cy="${f1(cy + r * 0.97)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.12)}" fill="#fff" opacity="0.9"/></g>`;
  if (sun) { const a = Math.atan2(sun[1], sun[0]) * 180 / Math.PI; s += `<g transform="rotate(${f1(a)} ${cx} ${cy})"><rect x="${cx - r}" y="${cy - r}" width="${r}" height="${2 * r}" fill="#0a1226" opacity="0.55"/></g>`; }
  s += `</g>`;
  s += `<line x1="${f1(cx - ex * r)}" y1="${f1(cy - ey * r)}" x2="${f1(cx + ex * r)}" y2="${f1(cy + ey * r)}" stroke="#fff" stroke-width="${f1(Math.max(2, r * 0.02))}" stroke-dasharray="${f1(r * 0.08)} ${f1(r * 0.08)}" opacity="0.8"/>`;
  s += `<circle cx="${f1(cx + ux * r * 1.32)}" cy="${f1(cy + uy * r * 1.32)}" r="${f1(Math.max(6, r * 0.08))}" fill="${SW.sum}" stroke="#fff" stroke-width="2"/>`;
  if (japan) { const [x, y] = spot(cx, cy, r, 35, japan, tilt); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(6, r * 0.085))}" fill="${SW.ly}" stroke="${C.ink}" stroke-width="3"/>`; }
  if (aus) { const [x, y] = spot(cx, cy, r, -25, aus, tilt); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(6, r * 0.085))}" fill="#fff" stroke="${C.ink}" stroke-width="3"/>`; }
  return s;
}
const spaceBg = () => `<rect width="1920" height="1080" fill="${SW.space}"/>` + stars(23, 80).replace(/cy="(\d+(\.\d+)?)"/g, (m, v) => `cy="${f1((+v) * 1.5)}"`);
const OR = { cx: 960, cy: 420, rx: 640, ry: 190 };
const orbPos = p => { const th = Math.PI - 2 * Math.PI * p; return [OR.cx + OR.rx * Math.cos(th), OR.cy + OR.ry * Math.sin(th)]; };
const sunDir = (x, y, sx, sy) => { const d = Math.hypot(sx - x, sy - y) || 1; return [(sx - x) / d, (sy - y) / d]; };
const flowRays = (x1, x2, cy, t, o, n = 5, gap = 64) => {
  let s = '';
  for (let j = 0; j < n; j++) { const y = cy + (j - (n - 1) / 2) * gap; s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${SW.ly}" stroke-width="7" stroke-linecap="round" stroke-dasharray="30 18" stroke-dashoffset="${f1((x2 > x1 ? -1 : 1) * t * 90)}" opacity="${0.85 * o}"/>`; }
  return s;
};
SCENES.push({
  id: 'tilt', night: true,
  draw(t) {
    const c = [0, 1, 2, 3, 4, 5, 6].map(k => cue(k));
    let out = spaceBg();
    // A：たいようの まわりを まわる（ななめ うえから）
    const aO = 1 - prog(t, c[3] - 0.7, 0.5);
    if (aO > 0) {
      let a = '';
      a += `<ellipse cx="${OR.cx}" cy="${OR.cy}" rx="${OR.rx}" ry="${OR.ry}" fill="none" stroke="#8fa3c8" stroke-width="5" stroke-dasharray="6 16" stroke-linecap="round" opacity="${prog(t, c[0] + 0.8, 0.6)}"/>`;
      const tL0 = cueF(1, 0.62), tL1 = cueE(2) + 0.2, p = eio(prog(t, tL0, tL1 - tL0));
      const zoom = win(t, c[1] - 0.3, tL0 + 0.1, 0.5);
      const [ex, ey] = orbPos(p), er = lerp(56, 120, eo(zoom));
      // とおった ところに のこる ちきゅう（じくは どこでも おなじ むき）
      const months = [[0, '6がつ', 0, 118], [0.25, '', 0, 0], [0.5, '12がつ', 0, 118], [0.75, '', 0, 0]];  // あいだの 2つは なまえを ださない（きじに ないので）
      let back2 = '', front = '';
      months.forEach(([mp, name, lx, ly], i) => {
        const [gx, gy2] = orbPos(mp), o = i === 0 ? prog(t, tL0 + 0.2, 0.4) : prog(p, mp + 0.02, 0.04);
        if (o <= 0) return;
        const e = g(earth('eg' + i, gx, gy2, 56, { sun: sunDir(gx, gy2, OR.cx, OR.cy) }), { o: 0.72 * o }) + (name ? g(text(gx + lx, gy2 + ly, name, { size: 38, w: 900, fill: '#f4efe2' }), { o }) : '');
        if (mp === 0.75) back2 += e; else front += e;
      });
      const mov = g(earth('em', ex, ey, er, { sun: sunDir(ex, ey, OR.cx, OR.cy) }), { o: prog(t, c[0] + 1.6, 0.4) });
      const behind = Math.sin(Math.PI - 2 * Math.PI * p) < -0.05;
      a += back2 + (behind ? mov : '') + sunR(OR.cx, OR.cy, 70, t) + front + (behind ? '' : mov);
      a += g(text(OR.cx, OR.cy + 128, 'たいよう', { size: 36, w: 900, fill: '#fff3c4' }), { o: win(t, c[0] + 0.6, tL0, 0.3) });
      // かたむきの しるし
      if (zoom > 0) {
        const r = er, tr = rad(23.4);
        let z = `<line x1="${ex}" y1="${ey - r * 1.5}" x2="${ex}" y2="${ey + r * 1.5}" stroke="#fff" stroke-width="4" stroke-dasharray="10 10" opacity="0.9"/>`;
        z += `<path d="M ${ex} ${f1(ey - r * 1.5)} A ${f1(r * 1.5)} ${f1(r * 1.5)} 0 0 1 ${f1(ex + Math.sin(tr) * r * 1.5)} ${f1(ey - Math.cos(tr) * r * 1.5)}" fill="none" stroke="${SW.ly}" stroke-width="8" stroke-linecap="round"/>`;
        a += g(z, { o: zoom });
        a += lab(ex + 330, ey - 214, 'やく 23.4ど かたむいて いる', zoom, { col: C.ink, size: 36 });
      }
      a += lab(1000, 120, 'どうして たかさが かわるの？', win(t, c[0] + 0.3, c[1] - 0.3, 0.3), { col: C.ink, size: 42 });
      a += lab(960, 764, 'かたむきは いつも おなじ むき', prog(t, c[2] + 0.4, 0.3), { col: C.ink, size: 44 });
      out += g(a, { o: aO });
    }
    // B：よこから みる。ひだりは 6がつごろ、みぎは 12がつごろ
    const bO = prog(t, c[3] - 0.3, 0.5);
    if (bO > 0) {
      const SX = 960, SY = 400, R = 170, E1 = [400, SY], E2 = [1520, SY];
      let b = '';
      const r1 = prog(t, c[3] + 0.2, 0.5), e2 = prog(t, c[4] - 0.3, 0.5), r2 = prog(t, c[4] + 0.1, 0.5);
      b += flowRays(SX - 110, E1[0], SY, t, r1) + flowRays(SX + 110, E2[0], SY, t, r2);
      b += sunR(SX, SY, 90, t);
      b += earth('e1', E1[0], E1[1], R, { sun: [1, 0], japan: 1, aus: prog(t, c[6] + 0.6, 0.1) > 0 ? 1 : 0 });
      b += lab(E1[0], 694, '6がつごろ', prog(t, c[3] + 0.3, 0.3), { col: C.ink, size: 42 });
      const j1 = spot(E1[0], E1[1], R, 35, 1), n1 = [E1[0] + Math.sin(rad(23.4)) * R * 1.32, E1[1] - Math.cos(rad(23.4)) * R * 1.32];
      b += g(text(n1[0] + 26, n1[1] - 8, 'きた', { size: 36, w: 900, fill: '#ffd9cc', anchor: 'start' }), { o: prog(t, c[3] + 0.6, 0.3) });
      b += tag(j1[0], j1[1], 640, 196, 'にっぽんは なつ', prog(t, cueF(3, 0.6), 0.3), { col: SW.sum, size: 44, dot: 0 });
      if (e2 > 0) {
        let e = earth('e2', E2[0], E2[1], R, { sun: [-1, 0], japan: -1, aus: prog(t, c[6] + 0.2, 0.1) > 0 ? -1 : 0 });
        b += g(e, { o: e2 });
        b += lab(E2[0], 694, '12がつごろ', e2, { col: C.ink, size: 42 });
        const j2 = spot(E2[0], E2[1], R, 35, -1);
        b += tag(j2[0], j2[1], 1250, 170, 'にっぽんは ふゆ', prog(t, cueF(4, 0.62), 0.3), { col: SW.win, size: 44, dot: 0 });
        const hf = win(t, c[4] - 0.2, cueE(4) - 0.4, 0.3);
        b += g(`<path d="M 520 610 Q 960 790 1392 618" fill="none" stroke="#f4efe2" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 18"/>` + arrow2(1380, 624, 1408, 606, '#f4efe2', 8) + text(960, 742, 'はんとし たつと', { size: 40, w: 900, fill: '#f4efe2' }), { o: hf });
        // みなみがわの オーストラリア
        const a2 = spot(E2[0], E2[1], R, -25, -1), a1 = spot(E1[0], E1[1], R, -25, 1);
        b += tag(a2[0], a2[1], 1215, 588, 'オーストラリアは なつ', prog(t, c[6] + 0.3, 0.3), { col: SW.sum, size: 40, dot: 0 });
        b += tag(a1[0], a1[1], 705, 604, 'オーストラリアは ふゆ', prog(t, cueF(6, 0.45), 0.3), { col: SW.win, size: 40, dot: 0 });
      }
      out += g(b, { o: bO });
      out += kidShow('S', t, 960, 842, { s: 0.42, start: c[5] - 0.6, n: 0, bubble: false, end: c[6] + 0.3 });
      out += talkBubble('S', 960, 592, 960, 652, 46);
      out += burst(960, 764, 'きせつが はんたい', t, cueF(6, 0.5), { col: C.ink, size: 46 });
    }
    out += topBadge(true);
    return out;
  },
});

// 8. 「ちかいから あつい」では ない：いちばん ちかいのは 1がつ、いちばん とおいのは 7がつ
SCENES.push({
  id: 'distance', night: true,
  draw(t) {
    const c = [0, 1, 2].map(k => cue(k)), SX = 960, SY = 460, R = 110, K = 3.6;
    const EJ = [SX + 147 * K, SY], EL = [SX - 152 * K, SY];  // 1がつ：やく 1おく4700まんkm、7がつ：やく 1おく5200まんkm
    let out = spaceBg();
    // よそうの ②
    const s = OPTS[1][1];
    let cd = card(980, 124) + `<circle cx="-420" cy="0" r="42" fill="${C.accent}"/>` + text(-420, 3, '②', { size: 48, w: 900, fill: '#fff' }) + text(-356, 2, s, { size: fit(s, 760, 50), w: 700, anchor: 'start' });
    const xk = prog(t, cueF(2, 0.55), 0.3);
    out += pop(cd, t, 0.3, 1040, 150);
    out += g(cross(0, 0, 0.62), { x: 1590, y: 150, o: xk, s: lerp(1.5, 1, eo(xk)) });
    out += g(bigQ(110), { x: 1590, y: 150, o: win(t, c[0] + 0.5, cueF(2, 0.55), 0.3) });
    out += sunR(SX, SY, 80, t);
    out += g(text(SX, SY + 140, 'たいよう', { size: 36, w: 900, fill: '#fff3c4' }), { o: win(t, 0.6, c[1] - 0.2, 0.3) });
    // 1がつ（みぎ）
    const k1 = prog(t, c[1] - 0.2, 0.5);
    if (k1 > 0) {
      let e = earth('dj', EJ[0], EJ[1], R, { sun: [-1, 0], japan: -1 });
      e += arrow2(SX + 110, SY, EJ[0] - R - 12, SY, SW.ly, 8) + arrow2(EJ[0] - R - 12, SY, SX + 110, SY, SW.ly, 8);
      out += g(e, { o: k1 });
      out += lab(EJ[0], 262, '1がつ：にっぽんは ふゆ', prog(t, cueF(1, 0.55), 0.3), { col: SW.win, size: 38 });
      out += g(text(1200, SY + 148, 'やく 1おく4700まんkm', { size: 36, w: 900, fill: '#fff3c4' }), { o: prog(t, c[1] + 0.6, 0.3) });
      out += burst(EJ[0], 684, 'いちばん ちかい', t, cueF(1, 0.3), { col: SW.sum, size: 42 });
    }
    // 7がつ（ひだり）
    const k2 = prog(t, c[2] - 0.2, 0.5);
    if (k2 > 0) {
      let e = earth('dl', EL[0], EL[1], R, { sun: [1, 0], japan: 1 });
      e += arrow2(SX - 110, SY, EL[0] + R + 12, SY, SW.ly, 8) + arrow2(EL[0] + R + 12, SY, SX - 110, SY, SW.ly, 8);
      out += g(e, { o: k2 });
      out += lab(EL[0], 262, '7がつ：にっぽんは なつ', prog(t, cueF(2, 0.28), 0.3), { col: SW.sum, size: 38 });
      out += g(text(720, SY + 148, 'やく 1おく5200まんkm', { size: 36, w: 900, fill: '#fff3c4' }), { o: prog(t, c[2] + 0.6, 0.3) });
      out += burst(EL[0], 684, 'いちばん とおい', t, cueF(2, 0.12), { col: SW.win, size: 42 });
    }
    out += lab(960, 800, 'ちかいから あつい、のでは ない', prog(t, cueF(2, 0.62), 0.3), { col: C.red, size: 46 });
    out += topBadge(true);
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const cs = [1, 2, 3, 4].map(k => cue(k));
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cs[0] - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -560;
      let a = pop(card(1340, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1060, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ひかりが あつまって つよい', SW.sum], ['ひるも ながい', C.ochre], ['ちきゅうの かたむき', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cs[0] - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 54, pad: 44 }), t, cs[0] - 0.2, 400, 196);
      const sh = `<ellipse cx="26" cy="42" rx="44" ry="8" fill="#2b3a2b" opacity="0.5"/><g transform="translate(-12 44) scale(0.2)">${sister(0, { pose: 'stand' })}</g>`;
      const tc = `<g transform="translate(-6 -2) rotate(-35) scale(0.4) translate(0 96)">${TORCH}</g><ellipse cx="20" cy="36" rx="26" ry="8" fill="${SW.ly}"/>`;
      const items = [
        [sh, 'はれた ひの おひる、かげの ながさを きせつで くらべる', C.ink],
        [tc, 'おとなと、かいちゅうでんとうで まっすぐと ななめを くらべる', C.ink],
        [warnIcon(0.85), 'たいようは じかに みない', C.red],
        [warnIcon(0.85), 'ひかりを ひとの めに むけない', C.red],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1440, 46, 900)));
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(108, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, cs[i], 230, 340 + i * 124);
      });
      b += kidShow('K', t, 1700, 800, { s: 0.66, start: cs[2] + 0.4, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「どうして なつは あつくて、ふゆは さむいの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
