// みのまわり図鑑 動画「人は、どうして何回もまばたきをするの？」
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
const TOPIC = 'まばたき';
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
// みのまわり図鑑 動画「人は、どうして 何回も まばたきを するの？」（まばたき）
// 出どころ：everyday-trivia trivia/eye-blink-why.md（絵の見本：assets/figures-blink.js、メモ：ideas/notes/blinking.md）
// 色の約束：なみだ＝みずいろ・あお、かわいた ところ＝ちゃいろの てんせん、のう＝もも、あぶら＝きいろの つぶ

// ---------- まばたきの道具 ----------
const BL = {
  skin: '#f6d6bd', skinD: '#ecc0a2', lid: '#f1c8aa', lidLn: '#c98f6c', white: '#fffdf8', iris: '#8a6440', irisD: '#6b4a2f', pupil: '#2a2622',
  tear: '#5fb0f0', tearDk: '#2f86d0', tearLt: '#cfeaff', dry: '#efe3cc', dryLn: '#a9743f', lash: '#3a2a22', brow: '#4b3226', eyeLn: '#5a4136',
  oil: '#f6c21a', oilDk: '#b8860b', brain: '#f4b3c0', brainDk: '#d77a90', hairDad: '#3a2a22', hairMom: '#4b3226',
  wall: '#f6eedd', floor: '#e8d6b8', glass: '#cfe6f2', car: '#e0715f',
};
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// ギザギザの ふちの ことば（「ぱちっ」など。キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, fill = '#fff', r = 0 } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * rr).toFixed(1) + ' ' + (Math.sin(a) * h * rr).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x, y, s: Math.max(k, 0.001), o, r });
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
// きらきら（4つの とがりの ほし）
const sparkle = (x, y, r, o = 1, col = '#fff') => o <= 0.01 ? '' : `<path transform="translate(${x} ${y})" d="M 0 ${-r} Q ${r * 0.18} ${-r * 0.18} ${r} 0 Q ${r * 0.18} ${r * 0.18} 0 ${r} Q ${-r * 0.18} ${r * 0.18} ${-r} 0 Q ${-r * 0.18} ${-r * 0.18} 0 ${-r} Z" fill="${col}" stroke="${BL.tearDk}" stroke-width="${Math.max(2, r * 0.1)}" stroke-linejoin="round" opacity="${clamp(o)}"/>`;

// まばたきの とじぐあい（0=あいて いる 〜 1=とじて いる）。times: とじはじめる 秒。dn・hold・up は 秒
const blinkK = (t, times, dn = 0.1, hold = 0.05, up = 0.2) => {
  let k = 0;
  for (const b of times) { const u = t - b; if (u <= 0 || u >= dn + hold + up) continue; k = Math.max(k, u < dn ? u / dn : u < dn + hold ? 1 : 1 - (u - dn - hold) / up); }
  return k;
};
// from から step 秒ごとの 時刻
const every = (from, step, n = 30) => Array.from({ length: n }, (_, i) => from + i * step);

// ---------- め（まえから）----------
// close: 0=あいて いる 〜 1=とじて いる。film: なみだの まくの こさ 0〜1。dry: かわいた てん それぞれの 出ぐあい 0〜1。
// wet: まぶたの ふちの なみだの おび 0〜1。oil: ふちの あぶらの つぶの 出ぐあい 0〜1。
let EUID = 0;
const DRY = [[-0.55, 0.15, 0.2, 0.32], [0.5, -0.1, 0.17, 0.36], [0.05, 0.55, 0.2, 0.24], [-0.2, -0.5, 0.14, 0.24], [0.76, 0.2, 0.1, 0.2], [-0.8, -0.1, 0.09, 0.2]];
function eyeFront(cx, cy, w, h, close = 0, { film = 1, dry = [], wet = 0, oil = 0, look = [0, 0], crease = true } = {}) {
  const id = 'ey' + (++EUID), k = clamp(close);
  const tc = cy - 2 * h, bc = cy + 1.6 * h, lc = lerp(tc, bc, k), ir = h * 0.95, st = Math.max(2.5, h * 0.045);
  const almond = `M ${cx - w} ${cy} Q ${cx} ${tc} ${cx + w} ${cy} Q ${cx} ${bc} ${cx - w} ${cy} Z`;
  const ix = cx + look[0], iy = cy + look[1];
  let s = `<clipPath id="${id}"><path d="${almond}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${almond}" fill="${BL.white}"/>`;
  if (film > 0.01) s += `<path d="${almond}" fill="${BL.tear}" opacity="${0.32 * film}"/>`;
  s += `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="${BL.iris}"/><circle cx="${ix}" cy="${iy}" r="${ir * 0.93}" fill="none" stroke="${BL.irisD}" stroke-width="${ir * 0.13}"/><circle cx="${ix}" cy="${iy}" r="${h * 0.45}" fill="${BL.pupil}"/>`;
  if (film > 0.01) {
    s += `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="${BL.tearLt}" opacity="${0.16 * film}"/>`;
    s += `<path d="M ${cx - w * 0.6} ${cy - h * 0.42} Q ${cx - w * 0.28} ${cy - h * 0.86} ${cx + w * 0.06} ${cy - h * 0.8}" fill="none" stroke="#fff" stroke-width="${h * 0.13}" stroke-linecap="round" opacity="${0.9 * film}"/>`;
    s += `<circle cx="${ix + ir * 0.38}" cy="${iy - ir * 0.4}" r="${ir * 0.2}" fill="#fff" opacity="${0.35 + 0.65 * film}"/><circle cx="${ix - ir * 0.3}" cy="${iy + ir * 0.34}" r="${ir * 0.09}" fill="#fff" opacity="${0.8 * film}"/>`;
  } else s += `<circle cx="${ix + ir * 0.38}" cy="${iy - ir * 0.4}" r="${ir * 0.2}" fill="#fff" opacity="0.35"/>`;
  DRY.forEach(([dx, dy, rx, ry], i) => {
    const p = dry[i] || 0; if (p <= 0.01) return;
    const z = Math.max(back(clamp(p)), 0.001);
    s += `<ellipse cx="${cx + dx * w}" cy="${cy + dy * h}" rx="${rx * w * z}" ry="${ry * h * z}" fill="${BL.dry}" stroke="${BL.dryLn}" stroke-width="${Math.max(3, h * 0.035)}" stroke-dasharray="${h * 0.09} ${h * 0.07}" opacity="${clamp(p * 2)}"/>`;
  });
  s += `</g>`;
  // うえの まぶた（ひふの いろで かぶさる）
  if (crease) s += `<path d="M ${cx - w * 0.92} ${cy - h * 0.34} Q ${cx} ${tc - h * 0.62 + k * h * 0.5} ${cx + w * 0.92} ${cy - h * 0.34}" fill="none" stroke="${BL.lidLn}" stroke-width="${st}" stroke-linecap="round" opacity="0.6"/>`;
  s += `<path d="M ${cx - w} ${cy} Q ${cx} ${tc} ${cx + w} ${cy} Q ${cx} ${lc} ${cx - w} ${cy} Z" fill="${BL.lid}"/>`;
  if (wet > 0.01 && k > 0.03 && k < 0.985) {
    const e = (lc - cy), off = h * 0.11;
    s += `<g clip-path="url(#${id})"><path d="M ${cx - w * 0.82} ${cy + 0.164 * e + off} Q ${cx} ${cy + 0.8362 * e + off} ${cx + w * 0.82} ${cy + 0.164 * e + off}" fill="none" stroke="${BL.tear}" stroke-width="${h * 0.2}" stroke-linecap="round" opacity="${0.9 * wet}"/></g>`;
  }
  s += `<path d="${almond}" fill="none" stroke="${BL.eyeLn}" stroke-width="${st}" stroke-linejoin="round"/>`;
  s += `<path d="M ${cx - w} ${cy} Q ${cx} ${lc} ${cx + w} ${cy}" fill="none" stroke="${BL.eyeLn}" stroke-width="${st * (k > 0.9 ? 1.5 : 1.25)}" stroke-linecap="round"/>`;
  // まつげ
  const dir = lerp(-1, 1, eio(k));
  for (let i = 0; i < 9; i++) {
    const u = 0.14 + i * 0.09, px = cx - w + 2 * w * u, py = cy + 2 * u * (1 - u) * (lc - cy);
    const dx = (u - 0.5) * w * 0.26, dy = dir * h * 0.4 - (1 - Math.abs(dir)) * h * 0.05;
    s += `<path d="M ${px} ${py} q ${dx * 0.3} ${dy * 0.7} ${dx} ${dy}" fill="none" stroke="${BL.lash}" stroke-width="${Math.max(2, h * 0.055)}" stroke-linecap="round"/>`;
  }
  // ふちの あぶら（きいろの つぶ）
  if (oil > 0.01) {
    const N = 9;
    for (let i = 0; i < N; i++) {
      const z = clamp(oil * N - i); if (z <= 0) continue;
      const u = 0.16 + i * 0.085, px = cx - w + 2 * w * u, zz = Math.max(back(z), 0.001), r = h * 0.07 * zz;
      s += `<circle cx="${px}" cy="${cy + 2 * u * (1 - u) * (lc - cy) - h * 0.1}" r="${r}" fill="${BL.oil}" stroke="${BL.oilDk}" stroke-width="${Math.max(1.5, h * 0.018)}"/>`;
      s += `<circle cx="${px}" cy="${cy + 2 * u * (1 - u) * (bc - cy) + h * 0.1}" r="${r}" fill="${BL.oil}" stroke="${BL.oilDk}" stroke-width="${Math.max(1.5, h * 0.018)}"/>`;
    }
  }
  return s;
}
// め の まわりの ひふ の カード（まん中が cx, cy。め は ex, ey）
function eyeCard(cx, cy, W, H, ex, ey, w, h, close, o = {}) {
  const k = clamp(close);
  let s = `<rect x="${cx - W / 2}" y="${cy - H / 2}" width="${W}" height="${H}" rx="44" fill="${BL.skin}" filter="url(#shadow)"/>`;
  s += `<ellipse cx="${ex}" cy="${ey + h * 0.1}" rx="${w * 1.22}" ry="${h * 1.5}" fill="${BL.skinD}" opacity="0.28"/>`;
  s += `<path d="M ${ex - w * 0.86} ${ey - h * 1.52 + k * h * 0.06} Q ${ex - w * 0.1} ${ey - h * 2.16 + k * h * 0.08} ${ex + w * 0.9} ${ey - h * 1.62 + k * h * 0.06}" fill="none" stroke="${BL.brow}" stroke-width="${h * 0.2}" stroke-linecap="round"/>`;
  return s + eyeFront(ex, ey, w, h, close, o);
}

// ---------- かんたんな 人の かお（まん中が 0,0、半径 r）。close で め を とじる ----------
// hair: 'short' | 'bob' | 'baby'。wide: め を 大きく ひらく 0〜1
function bface(t, { r = 88, close = 0, hair = 'short', hairCol = BL.hairDad, look = [0, 0], mouth = 'smile', wide = 0, glasses = false } = {}) {
  const k = r / 88, c = clamp(close);
  let s = `<g transform="scale(${k})"><circle cx="-88" cy="8" r="15" fill="${BL.skin}"/><circle cx="88" cy="8" r="15" fill="${BL.skin}"/><circle r="88" fill="${BL.skin}"/>`;
  if (hair === 'short') s += `<path d="M -92 6 Q -100 -70 -46 -94 Q 0 -112 50 -94 Q 100 -68 92 6 Q 84 -30 60 -46 Q 0 -66 -60 -46 Q -84 -30 -92 6 Z" fill="${hairCol}"/>`;
  else if (hair === 'bob') s += `<path d="M -98 56 Q -110 -82 -40 -98 Q 0 -110 44 -98 Q 110 -82 98 56 Q 92 -10 64 -44 Q 0 -70 -64 -44 Q -92 -10 -98 56 Z" fill="${hairCol}"/>`;
  else if (hair === 'baby') s += `<path d="M -16 -84 Q 0 -116 24 -94 Q 6 -96 4 -80 Z" fill="${hairCol}"/>`;
  s += `<circle cx="-52" cy="32" r="13" fill="${CH.cheek}" opacity="0.75"/><circle cx="52" cy="32" r="13" fill="${CH.cheek}" opacity="0.75"/>`;
  [-1, 1].forEach(sd => {
    const x = sd * 32 + look[0], y = 6 + look[1];
    if (c > 0.72) s += `<path d="M ${x - 13} ${y + 3} Q ${x} ${y + 11} ${x + 13} ${y + 3}" fill="none" stroke="${CH.line}" stroke-width="5.5" stroke-linecap="round"/>`;
    else {
      const ry = 13 * (1 + 0.3 * wide) * (1 - c * 0.85);
      s += `<ellipse cx="${x}" cy="${y + c * 6}" rx="${10 * (1 + 0.15 * wide)}" ry="${ry}" fill="${CH.line}"/>`;
      if (c < 0.4) s += `<circle cx="${x + 3.5}" cy="${y - 5}" r="3.6" fill="#fff"/>`;
      if (wide > 0.5) s += `<path d="M ${x - 15} ${y - 26} Q ${x} ${y - 32} ${x + 15} ${y - 26}" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/>`;
    }
  });
  s += mouth === 'wavy' ? `<path d="M -18 44 q 6 -9 12 0 t 12 0 t 12 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>` : chMouth(0, 42, t, mouth, 0);
  if (glasses) s += `<circle cx="-32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><circle cx="32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><path d="M -7 4 L 7 4" stroke="${CH.line}" stroke-width="5"/>`;
  return s + `</g>`;
}
// かお＋かた（かおの まん中が 0,0）
const shoulders = (r, shirt, dep = 2.6) => `<path d="M ${-r * 1.25} ${r * dep} Q ${-r * 1.25} ${r * 0.95} 0 ${r * 0.95} Q ${r * 1.25} ${r * 0.95} ${r * 1.25} ${r * dep} Z" fill="${shirt}"/><rect x="${-r * 0.22}" y="${r * 0.7}" width="${r * 0.44}" height="${r * 0.45}" fill="${BL.skinD}"/>`;
// よこを むいた かお（右むき。まん中が 0,0、半径 r）
function sideFace(t, { r = 100, close = 0, hairCol = BL.hairMom } = {}) {
  const k = r / 100, c = clamp(close);
  let s = `<g transform="scale(${k})">`;
  s += `<path d="M -70 60 Q -120 -10 -84 -70 Q -40 -118 30 -104 Q 78 -92 92 -44 Q 96 -30 94 -18 Q 112 6 118 20 Q 120 30 100 32 Q 102 46 96 52 Q 100 62 94 68 Q 92 96 56 100 Q 20 104 -6 96 L -10 140 L -70 140 Z" fill="${BL.skin}"/>`;
  s += `<path d="M -74 66 Q -128 -12 -88 -76 Q -42 -126 32 -110 Q 80 -98 94 -48 Q 60 -62 26 -52 Q 18 -20 -6 -6 Q -16 30 -40 44 Q -52 60 -74 66 Z" fill="${hairCol}"/>`;
  s += `<path d="M -6 -2 Q -22 -6 -22 14 Q -20 34 -4 30" fill="${BL.skin}" stroke="${BL.lidLn}" stroke-width="4" stroke-linecap="round"/>`;
  // め（よこから）
  const ex = 62, ey = -18;
  s += `<path d="M ${ex - 22} ${ey} Q ${ex + 2} ${ey - 26} ${ex + 24} ${ey - 4} Q ${ex + 4} ${ey + 14} ${ex - 22} ${ey} Z" fill="#fff" stroke="${CH.line}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<ellipse cx="${ex + 12}" cy="${ey - 4}" rx="7" ry="10" fill="${CH.line}"/>`;
  // うえの まぶた（close で おりる）
  s += `<path d="M ${ex - 22} ${ey} Q ${ex + 2} ${ey - 26} ${ex + 24} ${ey - 4} Q ${ex + 4} ${lerp(ey - 24, ey + 14, c)} ${ex - 22} ${ey} Z" fill="${BL.lid}" stroke="${CH.line}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const ly = lerp(ey - 10, ey + 6, c);
  s += `<path d="M ${ex + 12} ${ly} l 16 ${lerp(-8, 6, c)} M ${ex + 4} ${ly + 1} l 14 ${lerp(-12, 8, c)}" fill="none" stroke="${CH.line}" stroke-width="3.5" stroke-linecap="round"/>`;
  s += `<path d="M ${ex - 14} ${ey - 40} Q ${ex + 8} ${ey - 50} ${ex + 28} ${ey - 40}" fill="none" stroke="${hairCol}" stroke-width="7" stroke-linecap="round"/>`;
  s += `<path d="M 84 60 Q 72 64 62 58" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="34" r="13" fill="${CH.cheek}" opacity="0.7"/>`;
  return s + `</g>`;
}

// ルーペを もった カメレオン（左むき＝画面の 内がわを 見る。足もとが x, y）
const cham = (t, x, y, s, start, { end = 1e9, flip = true } = {}) => { const k = back(prog(t, start, 0.5)), o = Math.min(prog(t, start, 0.2), 1 - prog(t, end - 0.3, 0.3)); return o <= 0.001 ? '' : `<g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * Math.max(k, 0.001)} ${s * Math.max(k, 0.001)})" opacity="${o}">${chameleon(NOW.t, { holdLens: true })}</g>`; };

// 予想の 3つ（正解は 3番）
const OPTS = [['①', 'めを やすませる ため'], ['②', 'まつげを うごかす ため'], ['③', 'なみだを ぬりなおす ため']];

const room = () => `<rect width="1920" height="1080" fill="${BL.wall}"/><rect x="0" y="800" width="1920" height="280" fill="${BL.floor}"/><rect x="0" y="800" width="1920" height="10" fill="#d9c4a0"/>` +
  `<rect x="1180" y="130" width="330" height="250" rx="12" fill="#dff1fa" stroke="#c9a76a" stroke-width="14"/><line x1="1345" y1="130" x2="1345" y2="380" stroke="#c9a76a" stroke-width="8"/>` + cloud(1270, 250, 0.38) + cloud(1440, 300, 0.28);

// 1. つかみ：お父さんの かお。ぱちっ、ぱちっ。気づかない うちに 何回も
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = room() + topBadge();
    const times = [cue(0) + 0.25, cue(0) + 1.05].concat(every(cue(0) + 3.6, 2.7));
    const cl = blinkK(t, times, 0.1, 0.07, 0.22);
    const FX = 600, FY = 430, R = 250;
    out += g(shoulders(R, '#7fa3c9') + bface(t, { r: R, close: cl, hair: 'short', look: [2, 0] }), { x: FX, y: FY });
    // ぱちっ（まばたきの たびに）
    times.forEach((b, i) => {
      const o = win(t, b, b + 0.8, 0.12); if (o <= 0) return;
      const sd = i % 2 ? 1 : -1, k = eo(prog(t, b, 0.3));
      out += g(ctext(0, 0, 'ぱちっ', { size: 64, w: 900, fill: BL.tearDk }), { x: FX + sd * 330, y: FY - 150 - k * 30, o, r: sd * 10, s: lerp(0.7, 1, k) });
      [[-1, -0.3], [0, -1], [1, -0.3]].forEach(([ax, ay]) => { out += `<line x1="${FX + sd * 92 + ax * 78}" y1="${FY + 18 + ay * 62}" x2="${FX + sd * 92 + ax * (78 + 26 * k)}" y2="${FY + 18 + ay * (62 + 26 * k)}" stroke="${BL.tearDk}" stroke-width="7" stroke-linecap="round" opacity="${o * 0.8}"/>`; });
    });
    // 1分に 15〜20回・数秒に 1回
    out += pop(badge('おとなは 1ぷんに 15〜20かい', { fill: C.blueUi, size: 44 }), t, cue(1) + 0.4, 1400, 440, { end: cueE(3) + 0.9 });
    out += pop(badge('すうびょうに 1かい', { fill: C.accent, size: 44 }), t, cue(1) + 3.4, 1400, 540, { end: cue(2) - 0.1 });
    out += kidShow('S', t, 1710, 842, { s: 0.48, start: cue(0) + 2.0, n: 1, bubble: false, look: [-8, -2] });
    out += kidShow('B', t, 1520, 842, { s: 0.48, start: cue(0) + 1.4, n: 0, look: [-8, -2], side: 'left' });
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 2.6, 1290, 610, { end: cueE(3) + 0.9 });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ひとは、どうして なんかいも</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${BL.tearDk}">まばたき</tspan>を するの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const c2 = blinkK(t, every(t0 + 2.6, 1.3), 0.12, 0.08, 0.26);
      let ic = '';
      [-250, 250].forEach(x => { ic += `<ellipse cx="${x}" cy="-6" rx="150" ry="96" fill="${BL.skin}"/>` + eyeFront(x, 0, 112, 48, c2, { film: 1 }); });
      out += pop(ic, t, t0 + 1.8, 960, 770);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうして なんかいも まばたきを するの？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const cl = blinkK(t, every(cue(0) + 1.2, 2.1), 0.1, 0.06, 0.22);
    out += pop(`<ellipse cx="0" cy="-6" rx="150" ry="100" fill="${BL.skin}"/>` + eyeFront(0, 0, 110, 48, cl, { film: 1 }) + text(150, -120, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1680, 330);
    out += kidShow('B', t, 1740, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// め の 大うつしの 場所（film・wiper の 場面で おなじ）
const EC = { x: 760, y: 480, W: 1180, H: 640, ex: 760, ey: 520, w: 390, h: 160 };
const ecPt = (dx, dy) => [EC.ex + dx * EC.w, EC.ey + dy * EC.h];
// ストップウォッチ（はりが まわる）
const stopwatch = (r, ang, col = C.ink) => `<rect x="${-r * 0.12}" y="${-r * 1.3}" width="${r * 0.24}" height="${r * 0.3}" rx="${r * 0.06}" fill="${col}"/><circle r="${r}" fill="#fff" stroke="${col}" stroke-width="${r * 0.12}"/>` +
  [0, 90, 180, 270].map(a => `<line x1="0" y1="${-r * 0.82}" x2="0" y2="${-r * 0.66}" stroke="${col}" stroke-width="${r * 0.07}" stroke-linecap="round" transform="rotate(${a})"/>`).join('') +
  `<line x1="0" y1="0" x2="0" y2="${-r * 0.68}" stroke="${C.red}" stroke-width="${r * 0.09}" stroke-linecap="round" transform="rotate(${ang})"/><circle r="${r * 0.1}" fill="${col}"/>`;

// 3. なみだの まく：あけた ままだと、うすく なって、ところどころ 切れて、かわいた 点が できる
SCENES.push({
  id: 'film',
  draw(t) {
    let out = paperBg() + topBadge();
    const thin = eio(prog(t, cue(1) + 0.6, Math.max(2.5, cueE(1) - cue(1) - 0.6))), brk = prog(t, cue(2) + 0.4, 1.6);
    const film = lerp(lerp(1, 0.38, thin), 0.1, brk);
    const dry = DRY.map((_, i) => prog(t, cue(2) + 0.8 + i * 0.5, 0.45));
    const look = [Math.sin(t * 0.7) * 10, Math.sin(t * 0.5 + 1) * 3];
    out += eyeCard(EC.x, EC.y, EC.W, EC.H, EC.ex, EC.ey, EC.w, EC.h, 0, { film, dry, look });
    // ラベル
    const [fx, fy] = ecPt(-0.52, 0.3);
    out += tag(fx, fy, EC.ex - 250, 738, 'なみだの まく', win(t, cue(0) + 1.2, cue(1) + 1.2, 0.3), { col: BL.tearDk, size: 46 });
    out += lab(EC.ex, 738, 'だんだん うすく なる', win(t, cue(1) + 1.8, cue(2) + 0.4, 0.3), { col: C.blueUi, size: 46 });
    const [dx, dy] = ecPt(DRY[2][0], DRY[2][1] + 0.1);
    out += tag(dx, dy, EC.ex + 40, 738, 'かわいた てん', prog(t, cue(2) + 2.4, 0.3), { col: BL.dryLn, size: 46 });
    // 右：めを あけた まま…
    const RX = 1640;
    const sw = prog(t, cue(1) + 0.2, 0.4);
    if (sw > 0) {
      out += g(stopwatch(74, (t - cue(1) - 0.2) * 50) , { x: RX, y: 330, o: sw, s: lerp(0.8, 1, eo(sw)) });
      out += g(ctext(0, 0, 'めを あけた まま…', { size: 40, w: 900, fill: C.ink }), { x: RX, y: 190, o: sw });
    }
    const chips = [['なみだの まく', BL.tearDk, cue(0) + 1.2], ['うすく なる', C.blueUi, cue(1) + 1.8], ['きれて かわく', BL.dryLn, cue(2) + 1.0]];
    chips.forEach(([s, col, st], i) => {
      out += pop(badge(s, { fill: col, size: 38 }), t, st, RX, 480 + i * 88);
      if (i) out += g(`<path d="M 0 -12 L 0 10 M -9 2 L 0 12 L 9 2" fill="none" stroke="${C.muted}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, { x: RX, y: 480 + i * 88 - 44, o: prog(t, st, 0.3) });
    });
    out += cham(t, 1690, 846, 0.52, cue(2) + 1.6);
    out += pop(lab(0, 0, 'けんこうな めでは 10びょう いじょう もつ', 1, { col: C.accent, size: 34 }), t, cue(2) + 3.6, 1010, 108);
    return out;
  },
});

// くるまの まどと ワイパー（まん中が 0,0）。ワイパーが 通った ところの 雨つぶが 消えて、また 少しずつ つく
const WDROPS = Array.from({ length: 34 }, (_, i) => [-66 + rnd(i, 21) * 132, 0.3 + rnd(i, 22) * 0.68, 5 + rnd(i, 23) * 5]);
function windshield(t, W, H) {
  const gx = W / 2, top = -H / 2, bot = H / 2, L = H * 1.04, py = bot + 14;
  const glass = `M ${-gx * 0.8} ${top} L ${gx * 0.8} ${top} L ${gx} ${bot} L ${-gx} ${bot} Z`;
  const p = ((t % 2) + 2) % 2, fwd = p < 1, pos = fwd ? -62 + 124 * p : 62 - 124 * (p - 1), v = 124;
  let s = `<rect x="${-gx - 26}" y="${bot - 6}" width="${W + 52}" height="70" rx="22" fill="${BL.car}"/><path d="M ${-gx * 0.86} ${top - 16} L ${gx * 0.86} ${top - 16} L ${gx * 0.8} ${top + 6} L ${-gx * 0.8} ${top + 6} Z" fill="${BL.car}"/>`;
  s += `<clipPath id="wsc"><path d="${glass}"/></clipPath><path d="${glass}" fill="${BL.glass}" stroke="#4f6b85" stroke-width="10" stroke-linejoin="round"/><g clip-path="url(#wsc)">`;
  WDROPS.forEach(([th, rr, r]) => {
    const since = fwd ? (th <= pos ? (pos - th) / v : ((pos + 62) + (th + 62)) / v) : (th >= pos ? (th - pos) / v : ((62 - pos) + (62 - th)) / v);
    const o = clamp((since - 0.15) / 1.3); if (o <= 0.01) return;
    const a = th * Math.PI / 180, x = Math.sin(a) * L * rr, y = py - Math.cos(a) * L * rr;
    s += `<path d="M ${x} ${y - r * 1.6} Q ${x + r} ${y - r * 0.1} ${x} ${y + r} Q ${x - r} ${y - r * 0.1} ${x} ${y - r * 1.6} Z" fill="${BL.tear}" opacity="${o * 0.9}"/>`;
  });
  s += `</g>`;
  s += `<g transform="translate(0 ${py}) rotate(${pos})"><line x1="0" y1="0" x2="0" y2="${-L}" stroke="#3a3f44" stroke-width="9" stroke-linecap="round"/><line x1="0" y1="${-L * 0.3}" x2="0" y2="${-L}" stroke="#1e1d19" stroke-width="17" stroke-linecap="round"/></g><circle cx="0" cy="${py}" r="13" fill="#3a3f44"/>`;
  return s;
}

// 4. ぱちっ → ぬりなおし：まぶたが なみだを もう一度 広げる。ワイパー。ふちの あぶら
SCENES.push({
  id: 'wiper',
  draw(t) {
    let out = paperBg() + topBadge();
    const tC = cue(0) + 0.5, dn = 0.3, tO = cue(1) + 1.0, upD = 1.5;   // とじはじめ・あけはじめ
    let close = t < tO ? prog(t, tC, dn) : 1 - eio(prog(t, tO, upD));
    const later = every(cue(3) + 0.9, 2.4).filter(b => b < cue(5) - 0.6).concat(every(cue(5) + 4.2, 3.0));
    close = Math.max(close, blinkK(t, later, 0.12, 0.06, 0.28));
    // かわいた 点は、まぶたに かくれて いる あいだに 消える（とじる とき・あける ときの どちらで 広がるかは 言わない）
    const fresh = t >= tC + dn;
    const oil = prog(t, cue(5) + 0.8, 1.8);
    const look = [Math.sin(t * 0.7) * 10, Math.sin(t * 0.5 + 1) * 3];
    out += eyeCard(EC.x, EC.y, EC.W, EC.H, EC.ex, EC.ey, EC.w, EC.h, close, { film: fresh ? 1 : 0.1, dry: DRY.map(() => (fresh ? 0 : 1)), wet: close > 0.03 ? 1 : 0, oil, look });
    out += burst(EC.ex + 400, 262, 'ぱちっ', t, tC + 0.05, { col: BL.tearDk, size: 64, end: cue(1) + 0.7, fill: '#eef7ff', r: 6 });
    // ラベル
    out += tag(EC.ex - 130, EC.ey + 10, EC.ex - 250, 738, 'まぶた', win(t, tC + 0.7, tO + 0.4, 0.3), { col: BL.eyeLn, size: 46 });
    out += lab(EC.ex, 738, 'なみだが もういちど ひろがる', win(t, tO + 0.6, cue(2) + 0.6, 0.3), { col: BL.tearDk, size: 46 });
    // ぴかぴか
    const sp0 = cue(2) + 0.6, spO = win(t, sp0, cue(3) + 0.4, 0.3);
    if (spO > 0) {
      [[-1.12, -0.5, 44], [1.1, -0.62, 54], [1.16, 0.5, 36], [-1.0, 0.78, 40], [0.2, -1.3, 34], [-0.42, 1.16, 30]].forEach(([dx, dy, r], i) => {
        const [x, y] = ecPt(dx, dy), k = back(prog(t, sp0 + i * 0.16, 0.4)), tw2 = 0.75 + 0.25 * Math.sin(t * 7 + i * 1.7);
        out += sparkle(x, y, r * Math.max(k, 0.001) * tw2, spO);
      });
      out += lab(EC.ex, 738, 'めは また ぴかぴか', win(t, cue(2) + 1.6, cue(3) + 0.4, 0.3), { col: BL.tearDk, size: 46 });
    }
    out += lab(EC.ex, 738, 'まぶた ＝ なみだを ぬりなおす ワイパー', win(t, cue(3) + 1.6, cue(5) - 0.1, 0.3), { col: BL.tearDk, size: 44 });
    // 右：くるまの ワイパー
    const RX = 1640, wO = win(t, cue(3) + 0.2, cue(5) - 0.1, 0.35);
    if (wO > 0) {
      out += g(card(470, 330) + g(windshield(t - cue(3), 330, 170), { y: -52 }) + ctext(0, 130, 'くるまの ワイパー', { size: 36, w: 900, fill: C.ink }), { x: RX, y: 330, o: wO, s: lerp(0.9, 1, eo(prog(t, cue(3) + 0.2, 0.4))) });
    }
    out += kidShow('S', t, 1700, 846, { s: 0.45, start: cue(3) + 1.8, n: 0, bubble: false, look: [-6, -4] });
    out += talkBubble('S', 1560, 574, 1690, 636, 42);
    // 右：なみだの 上の あぶら（かわきにくい）
    const oO = prog(t, cue(5) + 0.3, 0.4);
    if (oO > 0) {
      const ok = eo(prog(t, cue(5) + 1.4, 1.8)), SW = 340;
      let c = card(470, 330);
      c += `<rect x="${-SW / 2}" y="-26" width="${SW}" height="120" rx="16" fill="${BL.tear}"/>` + ctext(0, 36, 'なみだ', { size: 44, w: 900, fill: '#fff' });
      [-110, 0, 110].forEach((x, i) => {
        const o = 1 - clamp((SW * ok - (x + SW / 2) + 24) / 40); if (o <= 0.01) return;
        const dy = -((t * 26 + i * 9) % 22);
        c += `<g transform="translate(${x} ${-44 + dy})" opacity="${o * (1 + dy / 30)}"><path d="M 0 0 q 12 -12 0 -24 q -12 -12 0 -24" fill="none" stroke="${BL.tearDk}" stroke-width="7" stroke-linecap="round"/><path d="M -11 -42 L 0 -56 L 11 -42" fill="none" stroke="${BL.tearDk}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      });
      if (ok > 0.01) c += `<rect x="${-SW / 2}" y="-50" width="${SW * ok}" height="28" rx="12" fill="${BL.oil}" stroke="${BL.oilDk}" stroke-width="4"/>`;
      c += g(ctext(0, -112, 'あぶら', { size: 40, w: 900, fill: BL.oilDk }) + `<path d="M 0 -90 L 0 -62" stroke="${BL.oilDk}" stroke-width="5" stroke-linecap="round"/>`, { o: prog(t, cue(5) + 1.6, 0.4) });
      c += g(ctext(0, 130, 'かわきにくい', { size: 38, w: 900, fill: C.accent }), { o: prog(t, cue(5) + 3.4, 0.4) });
      out += g(c, { x: RX, y: 330, o: oO, s: lerp(0.9, 1, eo(oO)) });
      const [ox, oy] = [EC.ex - EC.w + 2 * EC.w * 0.33, EC.ey + 2 * 0.33 * 0.67 * 1.6 * EC.h + EC.h * 0.1];
      out += tag(ox, oy, EC.ex - 290, 738, 'ふちから あぶら', prog(t, cue(5) + 1.8, 0.3), { col: BL.oilDk, size: 44 });
      out += lab(EC.ex + 200, 738, 'なみだが かわきにくい', prog(t, cue(5) + 3.4, 0.3), { col: C.accent, size: 44 });
    }
    return out;
  },
});

// 5. まぶたの うごき：とじるのは はやく、あけるのは ゆっくり。大きく うごくのは 上の まぶた
const MV = { x: 640, y: 480, W: 1000, H: 640, ex: 640, ey: 520, w: 340, h: 140, P: 3.4, c0: 0.6, cd: 0.45, hd: 0.12, od: 0.9 };
const UPC = '#d4612a', LOC = '#4f6f5f';
SCENES.push({
  id: 'move',
  draw(t) {
    let out = paperBg() + topBadge();
    // スローモーションの くりかえし（とじる 0.45 秒・あける 0.9 秒 ＝ 1：2）
    const t0 = cue(0) + 0.3, M = MV, ph = t < t0 ? 0 : (t - t0) % M.P;
    const c1 = M.c0 + M.cd, o0 = c1 + M.hd, o1 = o0 + M.od;
    const close = ph < M.c0 ? 0 : ph < c1 ? (ph - M.c0) / M.cd : ph < o0 ? 1 : ph < o1 ? 1 - (ph - o0) / M.od : 0;
    const closing = ph >= M.c0 && ph < c1, opening = ph >= o0 && ph < o1;
    out += eyeCard(M.x, M.y, M.W, M.H, M.ex, M.ey, M.w, M.h, close, { film: 1, wet: 0 });
    out += pop(badge('ゆっくり みると…', { fill: C.ochre, size: 40 }), t, cue(0) + 0.5, 900, 112);
    // 上の まぶた・下の まぶたの 色（さいごの 行）
    const ul = prog(t, cue(3) + 0.2, 0.4), ll = prog(t, cue(3) + 0.2 + (cueE(3) - cue(3)) * 0.42, 0.4);
    const tc = M.ey - 2 * M.h, bc = M.ey + 1.6 * M.h, lc = lerp(tc, bc, close);
    if (ul > 0) out += `<path d="M ${M.ex - M.w} ${M.ey} Q ${M.ex} ${lc} ${M.ex + M.w} ${M.ey}" fill="none" stroke="${UPC}" stroke-width="14" stroke-linecap="round" opacity="${ul * 0.9}"/>`;
    if (ll > 0) out += `<path d="M ${M.ex - M.w} ${M.ey} Q ${M.ex} ${bc} ${M.ex + M.w} ${M.ey}" fill="none" stroke="${LOC}" stroke-width="14" stroke-linecap="round" opacity="${ll * 0.9}"/>`;
    // やじるし（とじる・あける）
    const ax = M.ex + M.w + 70, aD = prog(t, cue(1) - 0.1, 0.3), aU = prog(t, cue(2) - 0.1, 0.3);
    out += g(arrow2(ax, M.ey - 130, ax, M.ey + 70, UPC, 16), { o: aD * (closing ? 1 : 0.22) });
    out += g(arrow2(ax + 62, M.ey + 70, ax + 62, M.ey - 130, C.blueUi, 16), { o: aU * (opening ? 1 : 0.22) });
    // ラベル
    out += lab(M.ex, 738, 'とじる：さっと（0.1びょう くらい）', win(t, cue(1) + 0.2, cue(2) - 0.1, 0.3), { col: UPC, size: 44 });
    out += lab(M.ex, 738, 'あける：はんぶんくらいの はやさで ゆっくり', win(t, cue(2) + 0.2, cue(3) - 0.1, 0.3), { col: C.blueUi, size: 42 });
    // 右：かかる じかんの ぼう
    const PX = 1530, pA = win(t, cue(1) - 0.3, cue(3) - 0.1, 0.35);
    if (pA > 0) {
      const BW = 150, x0 = -240;
      let c = card(620, 430) + ctext(0, -160, 'かかる じかん', { size: 44, w: 900 });
      const row = (y, name, col, len, fill, o) => g(ctext(x0 + 60, y - 56, name, { size: 40, w: 900, fill: col }) + `<rect x="${x0}" y="${y - 24}" width="${len}" height="48" rx="14" fill="${mix(col, '#ffffff', 0.78)}"/><rect x="${x0}" y="${y - 24}" width="${Math.max(0, len * fill)}" height="48" rx="14" fill="${col}"/>`, { o });
      const fD = closing ? (ph - M.c0) / M.cd : ph >= c1 ? 1 : 0, fU = opening ? (ph - o0) / M.od : ph >= o1 ? 1 : 0;
      c += row(-30, 'とじる', UPC, BW, fD, 1) + g(text(x0 + BW + 24, -30, 'さっと', { size: 38, w: 900, fill: UPC, anchor: 'start' }), { o: 1 });
      c += row(120, 'あける', C.blueUi, BW * 2, fU, aU) + g(text(x0 + BW * 2 + 24, 120, 'ゆっくり', { size: 38, w: 900, fill: C.blueUi, anchor: 'start' }), { o: aU });
      out += g(c, { x: PX, y: 420, o: pA, s: lerp(0.92, 1, eo(prog(t, cue(1) - 0.3, 0.4))) });
    }
    // 右：上の まぶた・下の まぶた
    const pB = prog(t, cue(3), 0.4);
    if (pB > 0) {
      let c = card(620, 430);
      c += g(`<path d="M -60 12 Q 0 -44 60 12" fill="none" stroke="${UPC}" stroke-width="12" stroke-linecap="round"/>` + ctext(0, 62, 'うえの まぶた', { size: 40, w: 900, fill: UPC }) + ctext(0, 116, 'おおきく うごく', { size: 44, w: 900, fill: C.ink }), { x: -10, y: -150, o: ul });
      c += g(arrow2(0, -34, 0, 34, UPC, 12) + arrow2(0, 34, 0, -34, UPC, 12), { x: 220, y: -116 + Math.sin(t * 5) * 8, o: ul });
      c += `<line x1="-250" y1="8" x2="250" y2="8" stroke="${C.line}" stroke-width="4" opacity="${ll}"/>`;
      c += g(`<path d="M -60 -6 Q 0 38 60 -6" fill="none" stroke="${LOC}" stroke-width="12" stroke-linecap="round"/>` + ctext(0, 70, 'したの まぶた', { size: 40, w: 900, fill: LOC }) + ctext(0, 124, 'じょうげには ほとんど うごかない', { size: fit('じょうげには ほとんど うごかない', 540, 40, 900), w: 900, fill: C.ink }), { x: 0, y: 48, o: ll });
      out += g(c, { x: PX, y: 420, o: pB, s: lerp(0.92, 1, eo(pB)) });
    }
    return out;
  },
});

// 6. まっ暗に ならない ふしぎ：合わせると 1日に 約 1時間。脳が まばたきの 少し 前から 見る 力を 弱める
function povCard(t, W, H) {
  let s = `<clipPath id="povc"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30"/></clipPath><g clip-path="url(#povc)">`;
  s += skyRect('povsky', 0, { x: -W / 2, y: -H / 2, w: W, h: H });
  s += cloud(-200 + t * 6, -120, 0.5) + cloud(170 + t * 4, -150, 0.38);
  s += `<path d="M ${-W / 2} 80 Q 0 30 ${W / 2} 90 L ${W / 2} ${H / 2} L ${-W / 2} ${H / 2} Z" fill="#7fc47a"/>`;
  s += house(90, 110, 0.95) + tree(-230, 120, 0.9) + tree(270, 130, 0.7);
  const bx = -70 + Math.sin(t * 1.1) * 110, by = 168 - Math.abs(Math.sin(t * 2.6)) * 70;
  s += `<ellipse cx="${bx}" cy="176" rx="24" ry="7" fill="#3d6b3a" opacity="0.35"/><circle cx="${bx}" cy="${by - 22}" r="24" fill="${C.red}"/><circle cx="${bx - 8}" cy="${by - 30}" r="7" fill="#fff" opacity="0.6"/>`;
  return s + `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="none" stroke="#fff" stroke-width="12" filter="url(#shadow)"/><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="none" stroke="#fff" stroke-width="12"/>`;
}
function brainIcon(dim = 0) {
  const col = mix(BL.brain, '#d9cfd2', dim * 0.75), dk = mix(BL.brainDk, '#a99aa0', dim * 0.75);
  let s = `<path d="M 30 80 Q 44 140 24 176 L 76 176 Q 98 130 96 76 Z" fill="${dk}"/>`;
  s += `<ellipse cx="112" cy="96" rx="62" ry="40" fill="${dk}"/><path d="M 70 100 q 40 -18 84 0 M 74 116 q 40 -14 78 0" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<path d="M -176 18 Q -196 -64 -124 -104 Q -92 -154 -22 -144 Q 40 -176 102 -134 Q 172 -114 178 -42 Q 204 18 152 60 Q 120 100 60 90 Q 18 110 -32 96 Q -102 112 -142 70 Q -180 56 -176 18 Z" fill="${col}" stroke="${dk}" stroke-width="8" stroke-linejoin="round"/>`;
  s += `<path d="M -120 -40 q 30 -40 70 -20 q 30 16 20 50 M -30 -110 q 40 20 30 60 q 40 -30 80 -6 M 60 -20 q 50 -10 80 30 M -130 30 q 40 -20 70 10 q 20 24 60 14 M 20 20 q 10 34 50 30" fill="none" stroke="${dk}" stroke-width="8" stroke-linecap="round"/>`;
  return s;
}
SCENES.push({
  id: 'dark',
  draw(t) {
    let out = paperBg() + topBadge();
    const A = 1 - prog(t, cue(3) - 0.5, 0.4), B = prog(t, cue(3) - 0.2, 0.4);
    if (A > 0) {
      let a = '';
      const cl = blinkK(t, every(cue(0) + 0.9, 2.0), 0.12, 0.1, 0.26);
      a += eyeCard(430, 360, 520, 300, 430, 378, 170, 70, cl, { film: 1 });
      a += g(lab(0, 0, 'まばたき', 1, { col: BL.tearDk, size: 40 }), { x: 430, y: 158, o: prog(t, 0.4, 0.3) });
      a += g(arrow2(712, 370, 968, 380, C.muted, 12), { o: prog(t, 0.6, 0.4) });
      a += g(povCard(t, 720, 420), { x: 1360, y: 390, o: prog(t, 0.3, 0.4) });
      a += g(lab(0, 0, 'みえて いる けしき', 1, { col: C.blueUi, size: 40 }), { x: 1360, y: 132, o: prog(t, 0.6, 0.3) });
      // まっくら？ → ならない
      const dk = win(t, cue(0) + 3.4, cue(2) - 0.2, 0.3);
      if (dk > 0) a += g(`<rect x="-110" y="-66" width="220" height="132" rx="20" fill="#141a28" stroke="#fff" stroke-width="8" filter="url(#shadow)"/>` + g(cross(0, 0, 0.8), { o: prog(t, cue(0) + 4.4, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(0) + 4.4, 0.3))) }) + lab(330, 0, 'まっくらには ならない', prog(t, cue(0) + 4.6, 0.3), { col: C.red, size: 40 }), { x: 1130, y: 700, o: dk, s: lerp(0.8, 1, eo(prog(t, cue(0) + 3.4, 0.3))) });
      // 16じかんの うち、あわせて やく 1じかん
      const bO = prog(t, cue(2) - 0.1, 0.4);
      if (bO > 0) {
        const BW = 64, GAP = 8, X0 = 1010 - (16 * (BW + GAP) - GAP) / 2, BY = 674;
        let b = ctext(1010, BY - 44, 'おきて いる 16じかん', { size: 38, w: 900, fill: C.ink });
        for (let i = 0; i < 16; i++) {
          const k = prog(t, cue(2) + 0.2 + i * 0.06, 0.3), on = i === 15 ? prog(t, cue(2) + 2.2, 0.4) : 0;
          b += `<rect x="${X0 + i * (BW + GAP)}" y="${BY}" width="${BW}" height="${BW * Math.max(back(k), 0.001)}" rx="12" fill="${mix('#ffe9a8', '#27344f', on)}" stroke="${mix('#d9b24a', '#141a28', on)}" stroke-width="4" opacity="${k}"/>`;
          if (on > 0) b += `<path d="M ${X0 + i * (BW + GAP) + 14} ${BY + 30} Q ${X0 + i * (BW + GAP) + 32} ${BY + 46} ${X0 + i * (BW + GAP) + 50} ${BY + 30}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${on}"/>`;
        }
        b += lab(1250, BY + 116, 'まばたきを あわせると やく 1じかん', prog(t, cue(2) + 2.6, 0.3), { col: '#27344f', size: 40 });
        b += g(`<path d="M ${X0 + 15 * (BW + GAP) + 32} ${BY + 70} L ${X0 + 15 * (BW + GAP) + 32} ${BY + 80}" stroke="#27344f" stroke-width="5" stroke-linecap="round"/>`, { o: prog(t, cue(2) + 2.6, 0.3) });
        a += g(b, { o: bO });
      }
      out += g(a, { o: A });
    }
    out += kidShow('B', t, 190, 850, { s: 0.46, start: cue(0) + 2.2, n: 0, size: 42, look: [6, -4] });
    if (B > 0) {
      // め → のう。まばたきの 少し 前から、のうが 見る 力を 弱める
      const P = 3.6, t0 = cue(3) + 0.4, ph = t < t0 ? 0 : (t - t0) % P;
      const dim = ph < 0.9 ? 0 : ph < 1.15 ? (ph - 0.9) / 0.25 : ph < 2.3 ? 1 : ph < 2.6 ? 1 - (ph - 2.3) / 0.3 : 0;
      const close = ph < 1.45 ? 0 : ph < 1.65 ? (ph - 1.45) / 0.2 : ph < 1.85 ? 1 : ph < 2.25 ? 1 - (ph - 1.85) / 0.4 : 0;
      let b = eyeCard(440, 380, 520, 300, 440, 398, 170, 70, close, { film: 1 });
      b += lab(440, 178, 'め', 1, { col: BL.tearDk, size: 40 });
      b += g(brainIcon(dim), { x: 1500, y: 370, s: 0.95 }) + lab(1500, 178, 'のう', 1, { col: BL.brainDk, size: 40 });
      // め から のうへ とどく しらせ
      const x1 = 740, x2 = 1290, see = 1 - 0.85 * dim;
      b += `<line x1="${x1}" y1="380" x2="${x2}" y2="380" stroke="${C.line}" stroke-width="10" stroke-linecap="round"/>`;
      for (let i = 0; i < 7; i++) { const f = ((t * 0.45 + i / 7) % 1); b += `<circle cx="${lerp(x1, x2, f)}" cy="380" r="15" fill="${C.yellow}" stroke="${BL.oilDk}" stroke-width="4" opacity="${see}"/>`; }
      // みる ちからの メーター
      const mW = 360, mk = 1 - 0.8 * dim;
      b += ctext(1500, 596, 'みる ちから', { size: 40, w: 900, fill: C.ink }) + `<rect x="${1500 - mW / 2}" y="630" width="${mW}" height="44" rx="16" fill="${C.blueSoft}" stroke="${C.blueUi}" stroke-width="4"/><rect x="${1500 - mW / 2}" y="630" width="${mW * mk}" height="44" rx="16" fill="${C.blueUi}"/>`;
      b += lab(1015, 300, 'まばたきの すこし まえから', prog(t, cue(3) + 2.2, 0.3) * (0.35 + 0.65 * dim), { col: BL.brainDk, size: 38 });
      b += lab(1015, 470, 'みる ちからを よわめる', prog(t, cue(3) + 3.0, 0.3) * (0.35 + 0.65 * dim), { col: BL.brainDk, size: 38 });
      b += lab(440, 596, close > 0.5 ? 'とじて いる' : 'あいて いる', 1, { col: close > 0.5 ? UPC : C.accent, size: 38 });
      b += pop(badge('くらく なる いっしゅんに きづかない', { fill: C.accent, size: 48, pad: 40 }), t, cue(4) + 1.2, 1010, 770);
      out += g(b, { o: B });
    }
    return out;
  },
});

// 7. 赤ちゃんは 少ない：1分に 2〜3回。わけは まだ よく わかって いない
SCENES.push({
  id: 'baby',
  draw(t) {
    let out = paperBg() + topBadge();
    const A = 1 - prog(t, cue(3) - 0.5, 0.4), B = prog(t, cue(3) - 0.2, 0.4);
    if (A > 0) {
      const tS = cue(0) + 0.8, D = Math.max(6, cueE(1) + 1.0 - tS), k = prog(t, tS, D);
      const NA = 17, NB = 2, tA = Array.from({ length: NA }, (_, i) => tS + (i + 0.5) * D / NA), tB = [tS + D * 0.34, tS + D * 0.8];
      const BX = 470, AX = 1450, FY = 390, R = 150;
      let a = '';
      a += g(shoulders(R, '#ffe9a8', 1.55) + bface(t, { r: R, close: blinkK(t, tB, 0.12, 0.1, 0.26), hair: 'baby', look: [3, 2] }), { x: BX, y: FY });
      a += g(shoulders(R, '#7fb8a4', 1.55) + bface(t, { r: R, close: blinkK(t, tA, 0.1, 0.05, 0.2), hair: 'bob', hairCol: BL.hairMom, look: [-3, 0] }), { x: AX, y: FY });
      a += lab(BX, 176, 'あかちゃん', prog(t, 0.3, 0.3), { col: C.redUi, size: 44 }) + lab(AX, 176, 'おとな', prog(t, 0.5, 0.3), { col: C.blueUi, size: 44 });
      // 1ぷんの とけい
      a += g(stopwatch(100, 360 * k) + ctext(0, 168, '1ぷん', { size: 50, w: 900 }), { x: 960, y: 370, o: prog(t, 0.5, 0.4) });
      // まばたきの かず（1かいで 1つ）
      tB.forEach((b, i) => { a += pop(`<circle r="22" fill="${C.redUi}"/><path d="M -11 -1 Q 0 9 11 -1" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, t, b + 0.05, BX - 30 + i * 60, 688); });
      tA.forEach((b, i) => { a += pop(`<circle r="16" fill="${C.blueUi}"/><path d="M -8 -1 Q 0 6 8 -1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, t, b + 0.05, AX - 160 + (i % 9) * 40, 674 + Math.floor(i / 9) * 42); });
      a += pop(badge('1ぷんに 2〜3かい', { fill: C.redUi, size: 46 }), t, cue(1) + 0.2, BX, 792);
      a += pop(badge('1ぷんに 15〜20かい', { fill: C.blueUi, size: 46 }), t, tS + D + 0.3, AX, 792);
      a += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(2) + 0.6, BX + 230, 250);
      a += lab(960, 640, 'わけは まだ', prog(t, cue(2) + 1.4, 0.3), { col: C.ochre, size: 40 }) + lab(960, 716, 'よく わかって いない', prog(t, cue(2) + 1.8, 0.3), { col: C.ochre, size: 40 });
      out += g(a, { o: A });
    }
    if (B > 0) {
      const cl = blinkK(t, every(cue(3) + 0.8, 2.2), 0.12, 0.08, 0.26);
      let b = `<ellipse cx="960" cy="322" rx="330" ry="200" fill="${BL.skin}"/>` + eyeFront(960, 340, 240, 100, cl, { film: 1 });
      [[520, 250, 130, -12], [1400, 230, 150, 10], [1300, 480, 100, 16]].forEach(([x, y, sz, r], i) => { b += pop(g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre }), { r }), t, cue(3) + 0.8 + i * 0.5, x, y); });
      b += g(ctext(960, 620, 'すうびょうごとに まばたきを する わけ', { size: 56, w: 900 }), { o: prog(t, cue(3) + 0.4, 0.4) });
      b += pop(badge('ぜんぶ わかって いる わけでは ない', { fill: C.ochre, size: 50, pad: 40 }), t, cue(3) + 3.0, 960, 740);
      out += g(b, { o: B }) + cham(t, 1700, 846, 0.56, cue(3) + 1.6);
    }
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-440, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['あけた ままだと かわく', BL.dryLn], ['まぶたが なみだを ぬりなおす', BL.tearDk], ['めは また ぴかぴか', C.accent]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const h29 = (cueE(1) - cue(1)) * 0.5, h31 = (cueE(3) - cue(3)) * 0.42;
      const items = [
        [okIcon(), 'おうちの ひとの まばたきを、まえから みる', C.ink, cue(1)],
        [okIcon(), 'うえと した、どっちの まぶたが おおきく うごく？', C.ink, cue(1) + h29],
        [okIcon(), 'よこから：とじるのと あけるの、どっちが はやい？', C.ink, cue(2)],
        [warnIcon(0.5), 'めには さわらない', C.red, cue(3)],
        [warnIcon(0.5), 'ゆびや ものを めに ちかづけない', C.red, cue(3) + h31],
        [warnIcon(0.5), 'まばたきを がまんして、あけた ままに しない', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 92); });
      // 絵
      const PX = 1590, PYc = 490;
      let p = card(540, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      const cl = blinkK(t, every(cue(1) + 0.8, 1.9, 60), 0.12, 0.08, 0.26);
      // ① 前から：上と 下、どっちが 大きく うごく？
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = g(shoulders(120, '#7fb8a4', 1.5) + bface(t, { r: 120, close: cl, hair: 'bob', hairCol: BL.hairMom }), { y: -60 });
        q += g(text(0, 0, '？', { size: 90, w: 900, fill: C.ochre }), { x: 196, y: -200, o: prog(t, cue(1) + h29, 0.3) });
        q += cap('まえから みる');
        p += g(q, { o: p1 });
      }
      // ② 横から：とじるのと あけるの、どっちが はやい？
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        let q = g(sideFace(t, { r: 130, close: cl }), { x: -20, y: -50 });
        q += g(text(0, 0, '？', { size: 90, w: 900, fill: C.ochre }), { x: 200, y: -200, o: prog(t, cue(2) + 1.6, 0.3) });
        q += cap('よこから みる');
        p += g(q, { o: p2 });
      }
      // ③ 目に さわらない・指や 物を 近づけない
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        let q = g(bface(t, { r: 120, close: 0, hair: 'bob', hairCol: BL.hairMom, mouth: 'flat' }), { x: 90, y: -50 });
        const fx = -120 + Math.sin(t * 3) * 8;
        q += `<g transform="translate(${fx} -42)"><rect x="-130" y="-26" width="130" height="52" rx="26" fill="#7fa3c9"/><rect x="-40" y="-40" width="92" height="80" rx="30" fill="${BL.skin}" stroke="${BL.lidLn}" stroke-width="5"/><rect x="30" y="-34" width="96" height="26" rx="13" fill="${BL.skin}" stroke="${BL.lidLn}" stroke-width="5"/></g>`;
        q += g(cross(0, 0, 0.8), { x: 196, y: -206, o: prog(t, cue(3) + 0.9, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(3) + 0.9, 0.3))) });
        q += cap('さわらない・ちかづけない', C.red);
        p += g(q, { o: p3 });
      }
      // ④ まばたきを がまんして 開けた ままに しない
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        let q = g(bface(t, { r: 130, close: 0, hair: 'short', wide: 1, mouth: 'wavy' }), { x: -20, y: -40 });
        q += [[-176, -150, -20], [-200, -60, -8], [136, -30, 8]].map(([x, y, r]) => `<path transform="translate(${x} ${y + Math.sin(t * 9 + x) * 3}) rotate(${r})" d="M 0 -16 L 0 16" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round"/>`).join('');
        q += g(cross(0, 0, 0.8), { x: 196, y: -206, o: prog(t, cue(4) + 1.2, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(4) + 1.2, 0.3))) });
        q += cap('がまん しない', C.red);
        p += g(q, { o: p4 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして なんかいも まばたきを するの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
