// みのまわり図鑑 動画「おならは、どうして出るの？ どうしてくさいの？」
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
const TOPIC = 'おなら';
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
// みのまわり図鑑 動画「おならは、どうして出るの？ どうしてくさいの？」
// show(sceneIndex, t) で、その場面の t 秒目の絵を描く。秒は cue() に合わせる（決め打ちにしない）。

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
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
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


// ---------- この動画の色と絵 ----------
// 色の約束：のみこんだ くうき＝みずいろ、さいきんの ガス＝きみどり、くさい ガス＝むらさき、だいちょう＝ピンク、さいきん＝オレンジ
const FA = { air: '#9fd4ee', airD: '#3f8fb8', gas: '#bfe58a', gasD: '#5a9a2e', smell: '#9a7fd0', smellD: '#6a4fb0', gut: '#f9cdd5', gutD: '#e58fa0', bug: '#f3a653', bugD: '#c9742a', food: '#b0835a', si: '#fbdcc8', siD: '#e8a98c', blood: '#e0605a' };
const bub = (x, y, r, col = FA.gas, o = 1) => o <= 0 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}" stroke="#fff" stroke-width="${f1(Math.max(2, r * 0.16))}" opacity="${f2(o)}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.32)}" r="${f1(r * 0.24)}" fill="#fff" opacity="${f2(0.8 * o)}"/>`;
const puff = (x, y, r, col = FA.gas, o = 1) => o <= 0 || r <= 0 ? '' : `<g opacity="${f2(o)}" fill="${col}">${[[0, 0, 1], [-0.95, 0.2, 0.7], [0.95, 0.2, 0.72], [-0.3, -0.62, 0.72], [0.45, -0.5, 0.6]].map(([a, b, k]) => `<circle cx="${f1(x + a * r)}" cy="${f1(y + b * r)}" r="${f1(k * r)}"/>`).join('')}</g>`;
// さいきん（原点が まんなか）
function bug(t, i = 0, s = 1, munch = 0) {
  const w = Math.sin(t * 7 + i * 1.9) * (4 + munch * 5), m = munch ? Math.abs(Math.sin(t * 9 + i)) : 0;
  return `<g transform="rotate(${f1(w)}) scale(${s})"><path d="M -34 4 Q -52 ${f1(-8 + w)} -62 4 M 34 4 Q 52 ${f1(-8 - w)} 62 4" stroke="${FA.bugD}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse rx="38" ry="27" fill="${FA.bug}" stroke="${FA.bugD}" stroke-width="5"/><circle cx="-13" cy="-7" r="5.5" fill="${C.ink}"/><circle cx="13" cy="-7" r="5.5" fill="${C.ink}"/>` +
    (munch ? `<ellipse cx="0" cy="9" rx="9" ry="${f1(2 + m * 7)}" fill="#8e3b33"/>` : `<path d="M -9 7 Q 0 15 9 7" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`) + `</g>`;
}
// からだの なかの みち（くち → い → しょうちょう → だいちょう → おしり）。原点は おなかの まんなか
const TR = [[0, -305], [0, -200], [35, -135], [-10, -92], [-70, -5], [70, -5], [70, 38], [-70, 38], [-70, 80], [70, 80], [70, 120], [-80, 120], [-120, 150], [-120, -50], [120, -50], [120, 150], [0, 238], [0, 300]];
const TRL = (() => { const L = [0]; for (let i = 1; i < TR.length; i++) L.push(L[i - 1] + Math.hypot(TR[i][0] - TR[i - 1][0], TR[i][1] - TR[i - 1][1])); return L; })();
const uAt = i => TRL[i] / TRL[TRL.length - 1];
function along(u) {
  const d = clamp(u) * TRL[TRL.length - 1]; let i = 1; while (i < TR.length - 1 && TRL[i] < d) i++;
  const k = (d - TRL[i - 1]) / (TRL[i] - TRL[i - 1] || 1);
  return [lerp(TR[i - 1][0], TR[i][0], k), lerp(TR[i - 1][1], TR[i][1], k)];
}
const U_ST = uAt(2), U_SI = uAt(4), U_CO = uAt(12), U_CE = uAt(16);
// からだ（まえむき）。hl: 'st' | 'si' | 'co' を こく
function bodyPic(t, { hl = '', mouth = 'smile' } = {}) {
  let o = `<rect x="-120" y="230" width="90" height="110" rx="40" fill="#f6d6bd"/><rect x="30" y="230" width="90" height="110" rx="40" fill="#f6d6bd"/>`;
  o += `<rect x="-180" y="-250" width="360" height="510" rx="100" fill="#fff6ea" stroke="#e3c8a8" stroke-width="8"/>`;
  o += `<circle cx="0" cy="-345" r="96" fill="#f6d6bd"/><path d="M -96 -350 Q -98 -446 0 -446 Q 98 -446 96 -350 Q 60 -410 0 -404 Q -60 -410 -96 -350 Z" fill="#4b3226"/>`;
  o += `<circle cx="-36" cy="-352" r="9" fill="#3a2a22"/><circle cx="36" cy="-352" r="9" fill="#3a2a22"/><circle cx="-58" cy="-322" r="13" fill="#f2a99a" opacity="0.7"/><circle cx="58" cy="-322" r="13" fill="#f2a99a" opacity="0.7"/>`;
  o += mouth === 'open' ? `<ellipse cx="0" cy="-306" rx="17" ry="14" fill="#8e3b33"/>` : `<path d="M -14 -310 Q 0 -298 14 -310" stroke="#3a2a22" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  o += pline(TR.slice(0, 3), 16, '#e9b9a4');
  o += `<ellipse cx="35" cy="-135" rx="62" ry="44" transform="rotate(-25 35 -135)" fill="${hl === 'st' ? '#f09a80' : '#f6c3b0'}" stroke="#e39a82" stroke-width="5"/>`;
  o += pline(TR.slice(11, 17), 40, hl === 'co' ? '#d9637a' : FA.gutD) + pline(TR.slice(11, 17), 28, FA.gut);
  o += pline(TR.slice(3, 12), 24, hl === 'si' ? '#d98a62' : FA.siD) + pline(TR.slice(3, 12), 15, FA.si);
  o += pline(TR.slice(16, 18), 14, FA.gutD);
  return o;
}
const OPTS = [['①', 'ぜんぶが くさい ガス', 1], ['②', 'はんぶんくらいが くさい ガス', 0.5], ['③', 'ほんの すこしだけが くさい ガス', 0.03]];
const stink = (x, y, t, s = 1, col = FA.smellD) => { let o = ''; for (let i = -1; i <= 1; i++) { const w = Math.sin(t * 4 + i) * 6; o += `<path d="M ${f1(x + i * 26 * s)} ${f1(y)} q ${f1(-12 * s + w)} ${f1(-18 * s)} 0 ${f1(-36 * s)} q ${f1(12 * s - w)} ${f1(-18 * s)} 0 ${f1(-36 * s)}" stroke="${col}" stroke-width="${f1(6 * s)}" fill="none" stroke-linecap="round"/>`; } return o; };
const person = (col = '#69685f') => `<circle cx="0" cy="-34" r="15" fill="${col}"/><path d="M -19 30 L -19 4 Q -19 -14 0 -14 Q 19 -14 19 4 L 19 30 Z" fill="${col}"/>`;
const FOOD = {
  bean: () => `<path d="M -84 -6 Q -84 62 0 62 Q 84 62 84 -6 Z" fill="#f4ead8" stroke="#c9b9a6" stroke-width="6"/><ellipse cx="0" cy="-6" rx="84" ry="24" fill="#fff" stroke="#c9b9a6" stroke-width="6"/>` + [[-44, -10, 20], [-8, -18, -15], [30, -8, 30], [-24, 0, -30], [12, 2, 10], [50, -2, -20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="19" ry="12" fill="#a8683c" stroke="#7e4a26" stroke-width="3" transform="rotate(${r} ${x} ${y})"/>`).join(''),
  cabbage: () => `<circle r="78" fill="#a8d672" stroke="#6fa843" stroke-width="6"/><path d="M -70 -30 Q -20 -64 0 -10 Q 30 -70 72 -26" fill="#c4e695" stroke="#6fa843" stroke-width="5"/><path d="M 0 -10 L 0 74 M 0 20 Q -40 10 -60 34 M 0 34 Q 36 22 58 44 M 0 -10 Q -30 -40 -50 -40 M 0 -10 Q 26 -44 48 -42" fill="none" stroke="#6fa843" stroke-width="5" stroke-linecap="round"/>`,
  fruit: () => `<path d="M 0 -52 Q -78 -84 -80 0 Q -78 78 -20 78 Q 0 70 20 78 Q 78 78 80 0 Q 78 -84 0 -52 Z" fill="#e8553f"/><path d="M 0 -52 Q 2 -84 18 -96" stroke="#7a5a3a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M 14 -82 Q 50 -110 70 -80 Q 40 -62 14 -82 Z" fill="#6fa843"/><ellipse cx="-40" cy="-14" rx="12" ry="24" fill="#fff" opacity="0.45" transform="rotate(20 -40 -14)"/>`,
  milk: () => `<path d="M -50 -52 L -26 -92 L 26 -92 L 50 -52 Z" fill="#e9f1f5" stroke="#9db4c2" stroke-width="5" stroke-linejoin="round"/><rect x="-26" y="-104" width="52" height="14" fill="#cfdde6" stroke="#9db4c2" stroke-width="4"/><rect x="-50" y="-52" width="100" height="132" rx="6" fill="#fff" stroke="#9db4c2" stroke-width="5"/><rect x="-50" y="-16" width="100" height="50" fill="#4f93c8"/>` + ctext(0, 11, 'ミルク', { size: 26, w: 900, fill: '#fff' }),
};
const bottle = (fill = FA.gas) => `<rect x="-17" y="-98" width="34" height="18" rx="5" fill="#fff" stroke="#8fb3c6" stroke-width="4"/><path d="M -15 -80 L 15 -80 Q 38 -56 38 -30 L 38 62 Q 38 76 24 76 L -24 76 Q -38 76 -38 62 L -38 -30 Q -38 -56 -15 -80 Z" fill="${fill}" stroke="#8fb3c6" stroke-width="5"/><rect x="-38" y="-10" width="76" height="40" fill="#fff" opacity="0.85"/>` + ctext(0, 12, '0.5L', { size: 26, w: 900, fill: C.blueUi });
const roomBg = () => `<rect width="1920" height="1080" fill="#fdf0d8"/><rect y="770" width="1920" height="310" fill="#e9d3ae"/><rect y="770" width="1920" height="10" fill="#d9bf92"/><rect x="1380" y="170" width="330" height="300" rx="14" fill="#bfe0f2" stroke="#fffaf0" stroke-width="16"/><path d="M 1545 170 L 1545 470 M 1380 320 L 1710 320" stroke="#fffaf0" stroke-width="10"/>`;

// 1. つかみ：ぷう！ だれでも でる
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), BX = 760, SX = 1140, KX = 1560, GY = 838;
    let out = roomBg();
    // おとうとの おなら（ひだりへ ただよう）
    const p1 = prog(t, c0 + 0.5, 0.5), dr = (t - c0 - 0.5) * 22;
    if (p1 > 0) out += puff(BX - 120 - Math.min(dr, 190), 720 - Math.min(dr, 190) * 0.25, 62 * back(p1), FA.gas, 0.95) + puff(BX - 230 - Math.min(dr, 190), 655 - Math.min(dr, 190) * 0.3, 36 * back(prog(t, c0 + 0.8, 0.5)), FA.gas, 0.9);
    out += burst(430, 480, 'ぷう', t, c0 + 0.6, { col: FA.gasD, size: 76, end: c2 + 0.2 });
    // だれでも でる：おねえちゃんと カメレオンにも
    const p2 = prog(t, c2 + 0.5, 0.5), p3 = prog(t, cueF(2, 0.5), 0.5);
    out += puff(SX + 120, 730, 44 * back(p2), FA.gas, 0.92) + puff(KX + 150, 760, 36 * back(p3), FA.gas, 0.92);
    out += kidShow('B', t, BX, GY, { s: 0.6, start: 0.1, n: 0, eyes: t > c0 + 0.5 && t < c2 ? 'smile' : 'open' });
    out += kidShow('S', t, SX, GY, { s: 0.6, start: 0.3, n: 1, bubble: false, eyes: 'smile', look: [-6, 0] });
    out += kidShow('K', t, KX, GY, { s: 0.7, start: 0.5, n: 2, bubble: false });
    out += lab(960, 215, 'だれでも でる', win(t, c2 + 0.3, c3 + 0.1, 0.3), { col: C.accent, size: 50 });
    out += lab(700, 215, 'どうして でるの？', prog(t, c3 + 0.5, 0.3), { col: C.blueUi, size: 46 });
    out += lab(1010, 330, 'どうして くさいの？', prog(t, cueF(3, 0.5), 0.3), { col: FA.smellD, size: 46 });
    out += pop(bigQ(150), t, cueF(3, 0.5) + 0.4, 1290, 250);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(`<rect width="1920" height="1080" fill="#eef6dd"/>`, { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      const T1 = (s, y, st) => g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${s}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T1(`<tspan fill="${FA.gasD}">おなら</tspan>は、どうして でるの？`, 350, tt0 + 0.6);
      out += T1(`どうして <tspan fill="${FA.smellD}">くさい</tspan>の？`, 510, tt0 + 1.1);
      out += pop(puff(0, 0, 90) + puff(-170, 30, 50) + ctext(0, 6, 'ぷう', { size: 64, w: 900, fill: FA.gasD }), t, tt0 + 1.6, 990, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'くさい ガスは、ぜんたいの どれくらい？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 720, 54)));
    OPTS.forEach(([n, s, k], i) => {
      const on = cur === i + 1;
      // みぎはしの ぼう：むらさきが くさい ぶん
      const bar = `<rect x="330" y="-26" width="240" height="52" rx="12" fill="${FA.gas}" stroke="${FA.gasD}" stroke-width="4"/><rect x="332" y="-24" width="${f1(236 * k)}" height="48" rx="10" fill="${FA.smell}"/>`;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }) + bar, t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const kx = 1680, ky = 380;
    out += pop(`<circle r="150" fill="#eef6dd"/>` + puff(0, 14, 78) + stink(0, -50, t, 1) , t, cue(0) + 0.6, kx, ky);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('S', t, 1790, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. もとは 2つ：のみこんだ くうき と さいきんの ガス
const BD = { x: 440, y: 520, s: 0.9 };
const bl = (x, y) => [BD.x + x * BD.s, BD.y + y * BD.s];
SCENES.push({
  id: 'sources',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    let b = bodyPic(t, { mouth: t > c2 && t < c3 ? 'open' : 'smile' });
    // たまった ガスが だいちょうを すすんで おしりから でる
    const k0 = clamp((t - c0 - 0.4) / Math.max(1, cueE(0) - c0 - 1.0));
    let outN = 0;
    for (let i = 0; i < 9; i++) {
      const u = lerp(U_CO + 0.02 + i * 0.035, 1.0 + i * 0.03, eio(k0));
      if (u >= 1) { outN++; continue; }
      if (t > c0 + 0.2 && t < c1 + 0.5) { const [x, y] = along(u); b += bub(x + Math.sin(i * 2.1 + t * 3) * 4, y + Math.cos(i * 1.7 + t * 3) * 4, 12, i % 3 ? FA.gas : FA.air, prog(t, c0 + 0.2 + i * 0.05, 0.3) * (1 - prog(t, c1, 0.4))); }
    }
    // のみこんだ くうき：くち → い
    if (t > c2) for (let i = 0; i < 5; i++) { const ph = ((t - c2) * 0.45 + i * 0.2) % 1, [x, y] = along(ph * U_ST); b += bub(x, y, 10, FA.air, Math.min(1, ph * 6, (1 - ph) * 6) * (t < c3 ? 1 : 0.75)); }
    // さいきんと ガス
    if (t > c3) [[U_CO + 0.06, 0], [U_CO + 0.17, 1], [U_CO + 0.3, 2], [U_CE - 0.08, 3]].forEach(([u, i]) => {
      const [x, y] = along(u), a = prog(t, c3 + 0.3 + i * 0.25, 0.4), ph = ((t - c3) * 0.7 + i * 0.27) % 1;
      b += g(bug(t, i, 0.36), { x, y, s: Math.max(back(a), 0.001), o: a });
      if (a > 0.9) b += bub(x + (i % 2 ? 22 : -22), y - 8 - ph * 26, 5 + ph * 5, FA.gas, 1 - ph);
    });
    out += g(b, { x: BD.x, y: BD.y, s: BD.s });
    // おなら（あしの あいだから ひだりへ）
    const pf = outN / 9, [ex, ey] = bl(-40, 300), fo = 1 - prog(t, c1 + 0.2, 0.5);
    out += puff(ex - 110 * pf, ey - 20 * pf, 56 * pf, FA.gas, 0.95 * fo);
    out += burst(170, 660, 'ぷう', t, c0 + 0.4 + (cueE(0) - c0 - 1.0) * 0.8, { col: FA.gasD, size: 48, end: c1 + 0.4 });
    const [gx, gy] = bl(120, 50);
    out += tag(gx, gy, 870, 300, 'おなかに たまった ガス', win(t, c0 + 0.8, c1 + 0.2, 0.3), { size: 42, col: FA.gasD });
    out += lab(870, 700, 'おしりから でる', win(t, cueF(0, 0.6), c1 + 0.2, 0.3), { size: 42 });
    // みぎ：もとは 2つ
    out += pop(badge('ガスの もとは 2つ', { fill: C.accent, size: 50, pad: 44 }), t, c1 + 0.2, 1330, 200);
    const cardA = card(940, 210) + `<circle cx="-340" cy="0" r="80" fill="#e6f4fb"/>` + bub(-360, 14, 22, FA.air) + bub(-322, -22, 15, FA.air) + bub(-312, 26, 11, FA.air) +
      text(-230, -34, '① のみこんだ くうき', { size: 54, w: 900, anchor: 'start', fill: FA.airD }) + text(-230, 40, 'たべたり はなしたり する とき', { size: 36, w: 700, anchor: 'start', fill: C.muted });
    const cardB = card(940, 210) + `<circle cx="-340" cy="0" r="80" fill="#fdeedd"/>` + g(bug(t, 1, 0.9), { x: -346, y: 16 }) + bub(-306, -44, 13, FA.gas) + bub(-372, -46, 9, FA.gas) +
      text(-230, -34, '② さいきんが つくる ガス', { size: 54, w: 900, anchor: 'start', fill: FA.gasD }) + text(-230, 40, 'おなかの なかで', { size: 36, w: 700, anchor: 'start', fill: C.muted });
    out += pop(cardA, t, c2 + 0.2, 1330, 400) + pop(cardB, t, c3 + 0.2, 1330, 650);
    return out;
  },
});

// 4. のみこんだ くうきの おおくは げっぷ。ちょうへ いっても ちに すいこまれる
SCENES.push({
  id: 'burp',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e0 = cueE(0), e1 = cueE(1);
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    const up = t > c0 + 1.0 && t < c1 - 0.2;
    let b = bodyPic(t, { mouth: up ? 'open' : 'smile', hl: t < c1 ? 'st' : 'si' });
    let burpN = 0;
    // 8この くうき：6こは げっぷ、2こは ちょうへ
    for (let i = 0; i < 8; i++) {
      const [sx, sy] = [35 + Math.cos(i * 2.4) * 30, -135 + Math.sin(i * 2.4) * 20], st = c0 + 1.0 + i * 0.45;
      if (i < 6) {
        const k = prog(t, st, 1.1);
        if (k >= 1) { burpN++; continue; }
        const [x, y] = along(U_ST * (1 - eio(k)));
        b += bub(k > 0 ? x : sx, k > 0 ? y : sy, 13, FA.air, prog(t, 0.3 + i * 0.05, 0.3));
      } else {
        const k = prog(t, c1 + 0.2 + (i - 6) * 0.5, 2.4), [x, y] = along(lerp(U_ST, U_SI + 0.16 + (i - 6) * 0.06, eio(k)));
        b += bub(k > 0 ? x : sx, k > 0 ? y : sy, 13, FA.air, prog(t, 0.3 + i * 0.05, 0.3));
      }
    }
    out += g(b, { x: BD.x, y: BD.y, s: BD.s });
    // くちから でた げっぷ（うえへ）
    const [mx, my] = bl(0, -305);
    for (let i = 0; i < burpN; i++) { const st = c0 + 2.1 + i * 0.45, age = t - st; out += bub(mx + 70 + i * 16 + Math.sin(age * 3 + i) * 10, my - 30 - Math.min(age * 34, 70 + i * 6), 15, FA.air, Math.min(1, age * 4) * (1 - prog(t, c1 + 0.2, 0.6))); }
    out += burst(770, 150, 'げっぷ', t, c0 + 2.2, { col: FA.airD, size: 56, end: c1 + 0.3 });
    out += lab(1330, 330, 'おおくは くちから でる', win(t, cueF(0, 0.5), c1 + 0.2, 0.3), { col: FA.airD, size: 50 });
    out += g(arrow2(1010, 330, 880, 300, FA.airD, 10), { o: win(t, cueF(0, 0.5), c1 + 0.2, 0.3) });
    // ちょうの なかを おおきく
    const zo = prog(t, c1 + 0.6, 0.5);
    if (zo > 0) {
      const ZX = 1300, ZY = 470, D1 = e1 - c1;
      let z = `<clipPath id="zc"><circle r="300"/></clipPath><circle r="300" fill="#fff8ef"/><g clip-path="url(#zc)">`;
      z += `<rect x="-320" y="-120" width="640" height="150" fill="${FA.si}"/><rect x="-320" y="-132" width="640" height="14" fill="${FA.siD}"/><rect x="-320" y="30" width="640" height="16" fill="${FA.siD}"/>`;
      z += `<rect x="-320" y="100" width="640" height="76" fill="${FA.blood}"/>` + ctext(-170, 140, 'ち', { size: 46, w: 900, fill: '#fff' });
      for (let i = 0; i < 9; i++) z += `<circle cx="${f1(-300 + ((i * 90 + t * 60) % 640))}" cy="${138 + (i % 3 - 1) * 16}" r="11" fill="#f4a09a"/>`;
      // 5この くうき：4こは ちへ、1こは すすむ
      for (let i = 0; i < 5; i++) {
        const st = c1 + 1.2 + i * 0.5, k = clamp((t - st) / 3.2), x0 = -250 + k * 300 + i * 12;
        if (i === 2) { z += bub(-250 + clamp((t - st) / 4.5) * 520, -44 + Math.sin(t * 3) * 6, 26, FA.air, Math.min(1, (t - st) * 3)); continue; }
        const sink = prog(k, 0.45, 0.5);
        z += bub(x0, -44 + (i % 2 ? 26 : -8) + eio(sink) * 150, 26 * (1 - sink * 0.6), FA.air, Math.min(1, (t - st) * 3) * (1 - prog(sink, 0.6, 0.4)));
      }
      z += `</g><circle r="300" fill="none" stroke="${FA.siD}" stroke-width="12"/>`;
      out += g(z, { x: ZX, y: ZY, s: Math.max(back(zo), 0.001), o: zo });
      const [ix, iy] = bl(70, 38);
      out += g(`<path d="M ${f1(ix + 20)} ${f1(iy)} L ${ZX - 310} ${ZY - 40}" stroke="${FA.siD}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>`, { o: zo });
      out += lab(ZX, 130, 'ちょうの なか', zo, { size: 40, col: C.muted });
      out += lab(1640, 700, 'ちに すいこまれる', prog(t, c1 + D1 * 0.4, 0.3), { col: FA.blood, size: 44 });
      out += lab(1300, 806, 'おならに なるのは ほんの すこし', prog(t, c1 + D1 * 0.68, 0.3), { col: FA.airD, size: 40 });
    }
    return out;
  },
});

// 5. たべものの のこりが だいちょうへ → さいきんが ぶんかいして ガスを つくる
const BUGS = [[380, 560, 0], [640, 470, 1], [900, 580, 2], [1160, 480, 3], [1420, 570, 4], [1600, 460, 5]];
SCENES.push({
  id: 'bacteria',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), e0 = cueE(0), e1 = cueE(1);
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      // たべもの：くち → い → しょうちょう（ちいさく なる）→ だいちょう
      const k0 = clamp((t - c0 - 0.3) / (e0 - c0 - 0.3)), k1 = clamp((t - c1 - 0.2) / (e1 - c1 - 0.6));
      const u = t < c1 ? lerp(0, U_CO - 0.03, eio(k0)) : lerp(U_CO - 0.03, U_CO + 0.22, eio(k1));
      const shrink = clamp((u - U_SI) / (U_CO - U_SI));
      let b = bodyPic(t, { hl: u < U_ST + 0.03 ? 'st' : u < U_CO ? 'si' : 'co' });
      const [fx, fy] = along(u);
      // とりこまれる つぶ
      if (u > U_SI && u < U_CO) for (let i = 0; i < 5; i++) { const ph = (t * 1.2 + i * 0.2) % 1, a = i * 1.26; b += `<circle cx="${f1(fx + Math.cos(a) * ph * 46)}" cy="${f1(fy + Math.sin(a) * ph * 46)}" r="5" fill="${C.ochre}" opacity="${f2(1 - ph)}"/>`; }
      if (t > c0 + 0.1) b += `<circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(lerp(19, 10, shrink))}" fill="${FA.food}" stroke="#7e5a3a" stroke-width="4"/>`;
      out += g(b, { x: BD.x, y: BD.y, s: BD.s });
      const [sx, sy] = bl(80, -150), [ix, iy] = bl(76, 60), [cx, cy] = bl(120, 70);
      out += tag(sx, sy, 960, 300, 'い', prog(t, cueF(0, 0.3), 0.3), { size: 50, col: '#c9634e' });
      out += tag(ix, iy, 1060, 500, 'しょうちょう', prog(t, cueF(0, 0.5), 0.3), { size: 50, col: '#c9774a' });
      out += g(ctext(1500, 400, 'しょうかして', { size: 42, w: 900, fill: C.ochre }) + ctext(1500, 460, 'からだに とりこむ', { size: 42, w: 900, fill: C.ochre }), { o: win(t, cueF(0, 0.6), c1 + 0.1, 0.3) });
      out += tag(cx + 14, cy, 1010, 660, 'だいちょう', prog(t, c1 + 0.8, 0.3), { size: 50, col: '#d9637a' });
      out += lab(1440, 410, 'しょうかしきれなかった のこり', prog(t, c1 + 0.4, 0.3), { size: 42, col: '#7e5a3a' });
      out = g(out, { o: 1 }) ;
      if (aO < 1) out += `<rect width="1920" height="1080" fill="#f3efe6" opacity="${f2(1 - aO)}"/>` + topBadge();
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const D3 = cueE(3) - c3;
      let b = `<rect x="110" y="300" width="1700" height="460" rx="200" fill="${FA.gutD}"/><rect x="150" y="340" width="1620" height="380" rx="170" fill="#fdeef0"/>`;
      b += pop(badge('だいちょうの なか', { fill: '#d9637a', size: 46 }), t, c2, 960, 210);
      const mk = prog(t, c3 + 0.2, 0.4), eat = clamp((t - c3 - 0.3) / (D3 + 2));
      BUGS.forEach(([x, y, i]) => {
        // のこり（だんだん へる）
        const r = lerp(1, 0.45, eat);
        b += g(`<rect x="-36" y="-17" width="72" height="34" rx="14" fill="${FA.food}" stroke="#7e5a3a" stroke-width="4"/>`, { x: x + 78, y: y + 34, s: r, o: prog(t, c2 - 0.1, 0.3) });
        b += pop(bug(t, i, 1.15, mk > 0.5 ? 1 : 0), t, c2 + 0.3 + i * 0.22, x, y);
        // ガスの あわ（うえへ）
        if (mk > 0) for (let j = 0; j < 2; j++) {
          const ph = ((t - c3) * 0.42 + i * 0.31 + j * 0.5) % 1;
          if (t - c3 - 0.2 < ph / 0.42) continue;
          const big = t > c4 && j === 0 && (i === 1 || i === 4);
          b += bub(x + 30 - j * 56 + Math.sin(t * 2 + i + j) * 8, y - 40 - ph * (y - 400), (big ? 20 : 12) + ph * 12, FA.gas, Math.min(1, ph * 5, (1 - ph) * 4));
        }
      });
      b += lab(960, 800, 'のこりを ぶんかいして ガスを つくる', win(t, cueF(3, 0.3), c4 + 0.1, 0.3), { col: FA.gasD, size: 44 });
      // すいそ・メタンは さいきんだけ
      const hx = 520, mx2 = 1300;
      b += pop(bub(0, 0, 62, FA.gas) + ctext(0, 4, 'すいそ', { size: 36, w: 900, fill: '#3f7a1e' }), t, c4 + 0.4, hx, 420);
      b += pop(bub(0, 0, 62, FA.gas) + ctext(0, 4, 'メタン', { size: 36, w: 900, fill: '#3f7a1e' }), t, c4 + 0.9, mx2, 420);
      b += pop(badge('さいきんだけが つくる', { fill: FA.gasD, size: 46 }), t, cueF(4, 0.35), 640, 800);
      b += lab(1300, 800, 'ひとの からだは つくらない', prog(t, cueF(4, 0.66), 0.3), { col: C.muted, size: 40 });
      out += g(b, { o: bO });
      out += kidShow('K', t, 1730, 1000, { s: 0.75, start: c5 - 0.2, n: 0, bubble: false });
      out += talkBubble('K', 1440, 900, 1672, 836, 42);
    }
    return out;
  },
});

// 6. 1にちに 13〜21かい、あわせて 0.5〜1.5リットル
SCENES.push({
  id: 'count',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), D0 = cueE(0) - c0;
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'おならは 1にちに なんかい？', { size: 56, w: 900 }), t, 0.3, 1060, 190);
    for (let i = 0; i < 21; i++) {
      const x = 200 + (i % 7) * 122, y = 340 + Math.floor(i / 7) * 112, st = c0 + 0.4 + (D0 - 0.6) * i / 21, k = prog(t, st, 0.3);
      if (k <= 0) continue;
      out += g(puff(0, 0, 34, i < 13 ? FA.gas : '#dcefc2') + ctext(0, 4, String(i + 1), { size: 28, w: 900, fill: i < 13 ? '#3f7a1e' : '#86a868' }), { x, y, s: Math.max(back(k), 0.001), o: k });
    }
    out += pop(text(0, 0, '13〜21かい', { size: 120, w: 900, fill: FA.gasD }) + text(250, 100, 'くらい', { size: 50, w: 900, fill: C.muted }), t, cueF(0, 0.45), 1450, 325);
    // りょう：0.5〜1.5リットル
    const bo = prog(t, c1 + 0.3, 0.3);
    out += g(text(0, 0, 'あわせて', { size: 44, w: 900, fill: C.muted }), { x: 170, y: 745, o: bo });
    out += pop(bottle(), t, c1 + 0.5, 320, 748, { s: 0.85 });
    out += g(text(0, 0, '〜', { size: 60, w: 900, fill: C.muted }), { x: 420, y: 748, o: prog(t, cueF(1, 0.45), 0.3) });
    [0, 1, 2].forEach(i => { out += pop(bottle(), t, cueF(1, 0.5) + i * 0.2, 520 + i * 90, 748, { s: 0.85 }); });
    out += pop(text(0, 0, '0.5〜1.5リットル', { size: 64, w: 900, fill: C.blueUi, anchor: 'start' }), t, cueF(1, 0.3), 790, 750);
    out += pop(badge('ひとに よって ちがう', { fill: C.ochre, size: 46 }), t, c2 + 0.4, 1400, 540, { end: c3 });
    out += g(ctext(1400, 612, 'もっと おおい ひとも、すくない ひとも', { size: 34, w: 700, fill: C.muted }), { o: win(t, cueF(2, 0.45), c3, 0.3) });
    out += kidShow('S', t, 1770, 848, { s: 0.45, start: c3 - 0.3, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 7. 99% いじょうは におわない 5つの ガス。くさいのは ほんの すこしの いおうの ガス
const DOT = { x0: 130, y0: 290, p: 46, nx: 20, ny: 10, sx: 12, sy: 5 };
const GAS5 = [['ちっそ', '#9fd0ea'], ['さんそ', '#c5e6f4'], ['にさんかたんそ', '#d7ecb4'], ['すいそ', '#b7e07a'], ['メタン', '#9ed48a']];
SCENES.push({
  id: 'smell',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), D0 = cueE(0) - c0;
    let out = paperBg() + topBadge();
    const { x0, y0, p, nx, ny, sx, sy } = DOT, px = x0 + sx * p, py = y0 + sy * p;
    const sm = prog(t, c2 + 0.5, 0.5);
    out += `<rect x="${x0 - 46}" y="${y0 - 46}" width="${(nx - 1) * p + 92}" height="${(ny - 1) * p + 92}" rx="40" fill="#fff" filter="url(#shadow)"/>`;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const n = j * nx + i, k = prog(t, 0.3 + rnd(n, 2) * 0.9, 0.3);
      if (k <= 0 || (i === sx && j === sy && sm > 0.5)) continue;
      const r5 = rnd(n, 5), gi = r5 < 0.45 ? 0 : r5 < 0.58 ? 1 : r5 < 0.74 ? 2 : r5 < 0.9 ? 3 : 4;
      out += `<circle cx="${x0 + i * p}" cy="${y0 + j * p}" r="${f1(16 * k)}" fill="${GAS5[gi][1]}" stroke="#8fb98a" stroke-width="2"/>`;
    }
    out += pop(badge('おならの 99パーセント いじょう', { fill: C.accent, size: 44 }), t, c0 + 0.3, 566, 190);
    // 5つの ガス
    const lo = 1 - prog(t, c3 - 0.3, 0.4);
    GAS5.forEach(([nm, col], i) => {
      const st = c0 + 0.6 + (D0 - 0.8) * (0.45 + i * 0.11);
      out += g(pop(`<rect x="-250" y="-34" width="500" height="68" rx="34" fill="#fff" stroke="#d9d2c0" stroke-width="4"/><circle cx="-206" cy="0" r="20" fill="${col}" stroke="#8fb98a" stroke-width="3"/>` + text(-166, 2, nm, { size: 40, w: 900, anchor: 'start' }), t, st, 1440, 270 + i * 82), { o: lo });
    });
    out += g(pop(badge('どれも においが ない', { fill: C.blueUi, size: 46 }), t, c1 + 0.3, 1440, 700), { o: 1 - prog(t, c2 - 0.1, 0.3) });
    // くさい ガス：ひとつぶだけ むらさき
    if (sm > 0) {
      const pu = 1 + Math.sin(t * 5) * 0.12;
      out += `<circle cx="${px}" cy="${py}" r="${f1(34 * pu)}" fill="none" stroke="${FA.smell}" stroke-width="6" opacity="${f2(sm * 0.8)}"/><circle cx="${px}" cy="${py}" r="${f1(19 * back(sm))}" fill="${FA.smell}" stroke="${FA.smellD}" stroke-width="3"/>`;
      out += g(stink(px, py - 40, t, 0.7), { o: sm });
      out += tag(px + 24, py + 16, 1440, 700, 'いおうを ふくむ ガス', prog(t, cueF(2, 0.5), 0.3), { size: 46, col: FA.smellD });
      out += g(ctext(1440, 772, 'ほんの すこしだけ', { size: 40, w: 900, fill: FA.smellD }), { o: prog(t, cueF(2, 0.3), 0.3) });
    }
    // 16にんの けんきゅう
    const ro = prog(t, c3 + 0.2, 0.4);
    if (ro > 0) {
      let r = card(620, 330) + ctext(0, -116, 'アメリカの けんきゅう', { size: 40, w: 900, fill: C.blueUi });
      for (let i = 0; i < 16; i++) { const k = prog(t, c3 + 0.5 + i * 0.08, 0.25); r += g(person(i % 2 ? '#7d94a8' : '#a8927d'), { x: -245 + (i % 8) * 70, y: -30 + Math.floor(i / 8) * 80, s: Math.max(back(k), 0.001) * 0.9, o: k }); }
      r += ctext(0, 128, '16にんの おならを しらべた', { size: 38, w: 900 });
      out += g(r, { x: 1440, y: 410, o: ro, s: lerp(0.94, 1, eo(ro)) });
    }
    return out;
  },
});

// 8. まめ・キャベツ・くだもの・ぎゅうにゅうで ふえやすい
SCENES.push({
  id: 'foods',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), D0 = cueE(0) - c0, D1 = cueE(1) - c1;
    let out = paperBg() + topBadge();
    [['bean', 'まめ', 0.02], ['cabbage', 'キャベツ', 0.16], ['fruit', 'くだもの', 0.3], ['milk', 'ぎゅうにゅう', 0.46]].forEach(([k, nm, f], i) => {
      out += pop(card(300, 300) + g(FOOD[k](), { y: -24, s: 0.95 }) + ctext(0, 112, nm, { size: 40, w: 900 }), t, c0 + 0.2 + D0 * f, 240 + i * 310, 310, { s: 0.92 });
    });
    out += pop(badge('おならが ふえやすい', { fill: FA.gasD, size: 44 }), t, cueF(0, 0.7), 1610, 310);
    // しょうちょう → だいちょう
    const so = prog(t, c1 + 0.1, 0.4);
    if (so > 0) {
      const Y = 650, XJ = 800;
      let s = `<rect x="170" y="${Y - 62}" width="${XJ - 150}" height="124" rx="62" fill="${FA.siD}"/><rect x="190" y="${Y - 44}" width="${XJ - 170}" height="88" rx="44" fill="${FA.si}"/>`;
      s += `<rect x="${XJ - 30}" y="${Y - 100}" width="${1320 - XJ}" height="200" rx="90" fill="${FA.gutD}"/><rect x="${XJ - 6}" y="${Y - 78}" width="${1320 - XJ - 48}" height="156" rx="72" fill="#fdeef0"/>`;
      s += lab(450, Y - 104, 'しょうちょう', 1, { size: 38, col: '#c9774a' }) + lab(960, Y - 142, 'だいちょう', 1, { size: 38, col: '#d9637a' });
      // まめが そのまま すすむ
      const k = clamp((t - c1 - 0.4) / (D1 * 0.55)), bx = lerp(240, 1010, eio(k)), arrived = k >= 1;
      const eat = arrived ? clamp((t - c1 - 0.4 - D1 * 0.55) / 4) : 0;
      [[1100, Y - 16, 0], [1210, Y + 18, 1], [960, Y + 24, 2]].forEach(([x, y, i]) => { s += g(bug(t, i, 0.62, arrived ? 1 : 0), { x: arrived ? lerp(x, 1010 + (i - 1) * 84, eo(prog(t, c1 + 0.4 + D1 * 0.55, 0.8)) * 0.72) : x, y: arrived ? lerp(y, Y + (i === 1 ? 26 : -8), eo(prog(t, c1 + 0.4 + D1 * 0.55, 0.8)) * 0.6) : y }); });
      s += g(`<ellipse rx="30" ry="19" fill="#a8683c" stroke="#7e4a26" stroke-width="4" transform="rotate(-15)"/>`, { x: bx, y: Y + (arrived ? 4 : Math.sin(t * 5) * 5), s: lerp(1, 0.6, eat) });
      s += lab(450, Y + 108, 'しょうかされない', win(t, c1 + 0.6, c1 + 0.4 + D1 * 0.55 + 0.3, 0.3), { size: 38, col: C.muted });
      if (arrived) for (let j = 0; j < 5; j++) { const ph = ((t - c1) * 0.5 + j * 0.2) % 1; s += bub(1010 + (j - 2) * 62 + Math.sin(t * 2 + j) * 6, Y - 20 - ph * 50, 9 + ph * 9, FA.gas, Math.min(1, ph * 5, (1 - ph) * 4)); }
      s += lab(1050, Y + 144, 'さいきんの ごはんに なる', prog(t, cueF(1, 0.62), 0.3), { size: 40, col: FA.bugD });
      out += g(s, { o: so });
    }
    out += kidShow('B', t, 1790, 848, { s: 0.5, start: c2 - 0.3, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 9. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[2][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['99パーセント いじょうは におわない', FA.gasD], ['くさいのは いおうの ガス', FA.smellD]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const cmp = g(FOOD.bean(), { x: -30, y: -4, s: 0.42 }) + g(FOOD.cabbage(), { x: 34, y: 8, s: 0.4 });
      const clock = `<circle r="46" fill="#fff" stroke="${C.ink}" stroke-width="7"/><path d="M 0 -28 L 0 0 L 20 12" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
      const items = [
        [cmp, 'まめや キャベツを たくさん たべた ひと', C.ink, c1, 'そうで ない ひで、かいすうを くらべる'],
        [clock, 'すぐでは なく、あとで でるか どうかも みる', C.ink, c2, ''],
        [warnIcon(0.9), 'おなかが つよく いたい ときは、おとなに はなす', C.red, c3, ''],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1180, 50, 900)));
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -26 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 34, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, 345 + i * 150);
      });
      const fo = prog(t, c4, 0.4);
      if (fo > 0) {
        const s = 'おならは、さいきんが はたらいて いる しるし';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 792, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += kidShow('K', t, 1720, 800, { s: 0.7, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});
// おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「おならは、どうして でるの？ どうして くさいの？」へ';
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
