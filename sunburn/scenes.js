// みのまわり図鑑 動画「外で遊ぶと、どうして肌が黒く日焼けするの？」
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
const TOPIC = 'ひやけ';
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
  if (who === 'K') sx = Math.abs(sx) * (x > 960 ? -1 : 1);  // カメレオンは画面の内がわを向く（絵は右向き。右半分にいるときは左右を返す）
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
// みのまわり図鑑 動画「そとで あそぶと、どうして はだが くろく ひやけ するの？」（ひやけ）
// 出どころ：everyday-trivia trivia/sunburn-tan.md（絵の見本：assets/figures-sunburn.js、メモ：ideas/notes/sunburn.md）
// 色の約束：しがいせん＝むらさきの ギザギザ、メラニン＝こげちゃの つぶ、ひょうひ＝うすい はだいろ、しんぴ＝うすい もも、かく（せっけいず）＝あお、ちの くだ＝あか、あいず＝きいろの つぶ

// ---------- ひやけの道具 ----------
const HY = {
  skin: '#f6d6bd', skinLn: '#d9a888', tan: '#c48a5c', redSkin: '#ee9486',
  epi: '#f5d9c4', cell: '#fdeee0', flat: '#fbe6d0', cellLn: '#e0b08f', derm: '#f9d3cc', dermLn: '#e3a79c',
  nuc: '#6fa3d8', nucDk: '#3f6fa6', mel: '#6b432a', melDk: '#452a18', pouch: '#dcae80',
  mcyte: '#efc196', mcyteDk: '#b47f50', uv: '#8a5cf0', uvDk: '#6a43c8', sig: '#f6c21a', sigDk: '#b98a06',
  vessel: '#e0564a', vesselDk: '#b23a30', shirt: '#e0715f', shirtDk: '#b9523f', grass: '#8fcf82', grassDk: '#6fb868',
};
const HYDEFS = `<defs><linearGradient id="hyAir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd2f2"/><stop offset="1" stop-color="#e6f4fb"/></linearGradient></defs>`;
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="11" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="10" fill="${col}" stroke="#fff" stroke-width="3"/>` +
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
// ギザギザの ふちの ことば（キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// おれ線の道具
const polyLen = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
function polyAt(P, s) {
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= L || i === P.length - 2) { const k = clamp(s / (L || 1)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
    s -= L;
  }
  return P[P.length - 1];
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
// ぶつかった ところの ほし（k: 0〜1 で ひろがって きえる）
const impact = (x, y, k, col = C.yellow, r = 70) => (k <= 0 || k >= 1) ? '' : [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.3, r0 = r * (0.3 + 0.7 * eo(k)), r1 = r0 + r * 0.5 * (1 - k); return `<line x1="${(x + Math.cos(a) * r0).toFixed(1)}" y1="${(y + Math.sin(a) * r0).toFixed(1)}" x2="${(x + Math.cos(a) * r1).toFixed(1)}" y2="${(y + Math.sin(a) * r1).toFixed(1)}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('');
// おひさま（まわりに ひかりの すじ）
function sunRays(x, y, r, t, { n = 12, col = '#fff3b8', w = 12 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * 0.25; s += `<line x1="${(x + Math.cos(a) * r * 1.4).toFixed(1)}" y1="${(y + Math.sin(a) * r * 1.4).toFixed(1)}" x2="${(x + Math.cos(a) * r * 1.95).toFixed(1)}" y2="${(y + Math.sin(a) * r * 1.95).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="0.9"/>`; }
  return s + sunDisc(x, y, r, 0);
}
// しがいせん（むらさきの ギザギザの や）。(x1,y1) から (x2,y2) へ。k: のびぐあい 0〜1
function uvRay(x1, y1, x2, y2, { k = 1, o = 1, w = 9, amp = 13, seg = 30, col = HY.uv } = {}) {
  if (k <= 0.01 || o <= 0.01) return '';
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
  const len = L * clamp(k), h = w * 2.8, n = Math.max(0, Math.floor((len - h) / seg));
  let d = `M ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  for (let i = 1; i <= n; i++) { const s = i * seg - seg / 2, sd = i % 2 ? 1 : -1; d += ` L ${(x1 + ux * s + nx * amp * sd).toFixed(1)} ${(y1 + uy * s + ny * amp * sd).toFixed(1)}`; }
  const ex = x1 + ux * len, ey = y1 + uy * len;
  d += ` L ${(x1 + ux * n * seg).toFixed(1)} ${(y1 + uy * n * seg).toFixed(1)} L ${(ex - ux * h * 0.7).toFixed(1)} ${(ey - uy * h * 0.7).toFixed(1)}`;
  const a = Math.atan2(uy, ux);
  return `<g opacity="${clamp(o).toFixed(2)}"><path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 6}" stroke-linejoin="round" stroke-linecap="round" opacity="0.7"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M ${ex.toFixed(1)} ${ey.toFixed(1)} L ${(ex - Math.cos(a - 0.5) * h).toFixed(1)} ${(ey - Math.sin(a - 0.5) * h).toFixed(1)} L ${(ex - Math.cos(a + 0.5) * h).toFixed(1)} ${(ey - Math.sin(a + 0.5) * h).toFixed(1)} Z" fill="${col}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></g>`;
}
// くりかえし ふって くる しがいせん。ph: 0〜1 の くりかえし。さきが (x2,y2) で とまって きえる。hit: とまった ところの わ
function uvLoop(x1, y1, x2, y2, ph, { w = 9, ring = true, o = 1 } = {}) {
  const k = prog(ph, 0, 0.42), fo = 1 - prog(ph, 0.6, 0.25);
  let s = uvRay(x1, y1, x2, y2, { k, o: fo * o, w });
  const rk = prog(ph, 0.42, 0.4);
  if (ring && rk > 0 && rk < 1) s += `<circle cx="${x2}" cy="${y2}" r="${(10 + 34 * eo(rk)).toFixed(1)}" fill="none" stroke="${HY.uv}" stroke-width="5" opacity="${((1 - rk) * o).toFixed(2)}"/>`;
  return s;
}

// ひふの さいぼう（まん中が x,y）。mel: メラニンの つぶの かず（0〜1）、cap: ぼうしに あつまる（0〜1）、dmg: せっけいずの きず（0〜1）
const GRAINS = 14;
const nucY = (y, h) => y + h * 0.13;
function skinCell(x, y, w, h, { mel = 0, cap = 0, dmg = 0, seed = 0 } = {}) {
  const nr = Math.min(w, h) * 0.23, nx = x, ny = nucY(y, h);
  let s = `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.3}" fill="${HY.cell}" stroke="${HY.cellLn}" stroke-width="4"/>`;
  // かく（せっけいずが 入って いる）
  s += `<circle cx="${nx}" cy="${ny}" r="${nr}" fill="${mix(HY.nuc, '#a99cc4', dmg * 0.6)}" stroke="${HY.nucDk}" stroke-width="3.5"/>`;
  const a = nr * 0.3, b = nr * 0.42;
  s += `<path d="M ${nx - a * 2} ${ny} q ${a / 2} ${-b} ${a} 0 t ${a} 0 t ${a} 0 t ${a} 0 M ${nx - a * 2} ${ny} q ${a / 2} ${b} ${a} 0 t ${a} 0 t ${a} 0 t ${a} 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  if (dmg > 0.01) s += `<path d="M ${nx - nr * 0.45} ${ny - nr * 0.8} L ${nx + nr * 0.15} ${ny - nr * 0.2} L ${nx - nr * 0.25} ${ny + nr * 0.15} L ${nx + nr * 0.4} ${ny + nr * 0.8}" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" opacity="${dmg.toFixed(2)}"/>` +
    `<path d="M ${nx - nr * 0.45} ${ny - nr * 0.8} L ${nx + nr * 0.15} ${ny - nr * 0.2} L ${nx - nr * 0.25} ${ny + nr * 0.15} L ${nx + nr * 0.4} ${ny + nr * 0.8}" fill="none" stroke="${C.red}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity="${dmg.toFixed(2)}"/>`;
  // メラニンの つぶ（ちらばる → かくの うえに ぼうし）
  const n = Math.round(GRAINS * clamp(mel));
  for (let i = 0; i < n; i++) {
    let ax = x + (rnd(i + seed * 13, 51) - 0.5) * (w - 44), ay = y + (rnd(i + seed * 13, 52) - 0.5) * (h - 40);
    const dd = Math.hypot(ax - nx, ay - ny) || 1, mn = nr + 13;
    if (dd < mn) { ax = nx + (ax - nx) / dd * mn; ay = ny + (ay - ny) / dd * mn; ay = Math.max(y - h / 2 + 12, Math.min(y + h / 2 - 12, ay)); }
    const ring = i < 8 ? 0 : 1, m = ring ? i - 8 : i, cnt = ring ? GRAINS - 8 : 8;
    const ang = (ring ? -146 + (m + 0.5) / cnt * 112 : -168 + (m + 0.5) / cnt * 156) * Math.PI / 180, R = nr + 9 + ring * 13;
    const bx = nx + Math.cos(ang) * R * 1.06, by = ny + Math.sin(ang) * R;
    const kk = eio(clamp(cap * 1.4 - rnd(i + seed, 53) * 0.4));
    s += `<circle cx="${lerp(ax, bx, kk).toFixed(1)}" cy="${lerp(ay, by, kk).toFixed(1)}" r="6.5" fill="${HY.mel}" stroke="${HY.melDk}" stroke-width="1.5"/>`;
  }
  return s;
}

// ---------- ひふの だんめん（ひふの おもてが y=0。ひょうひ 0〜340、その したが しんぴ）----------
//   まん中の そうの さいぼう B(c)：x = 100 + 200c、いちばん したの そう C(c)：x = 200c。C(4) の ところに いろの さいぼうが いる
const SK = { rowB: 124, rowC: 268, epiH: 340, cw: 176, ch: 120, mc: [800, 268] };
const cellB = c => [100 + 200 * c, SK.rowB];
const nucB = c => [100 + 200 * c, nucY(SK.rowB, SK.ch)];
// いろの さいぼうの うで（まん中・ひだり・みぎ）
const ARMS = [
  [[800, 226], [800, 140], [800, 60]],
  [[760, 238], [702, 200], [612, 196], [600, 150], [600, 60]],
  [[840, 238], [898, 200], [988, 196], [1000, 150], [1000, 60]],
];
function melanocyte(t, { arms = 1, armGlow = 0, mel = 0, glow = 0, mouth = 'smile', eyes = 'open' } = {}) {
  const [mx, my] = SK.mc; let s = '';
  if (glow > 0.01) s += `<circle cx="${mx}" cy="${my}" r="96" fill="${HY.sig}" opacity="${(0.6 * glow).toFixed(2)}" filter="url(#glow)"/>`;
  if (arms > 0.01) {
    const D = ARMS.map(P => {
      const L = polyLen(P) * clamp(arms), pts = [P[0]]; let acc = 0;
      for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc + d <= L) { pts.push(P[i]); acc += d; } else { pts.push(polyAt(P, L)); break; } }
      return ['M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L '), pts[pts.length - 1]];
    });
    const st = (col, w, r, o = 1) => D.map(([d, e]) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/><circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="${r}" fill="${col}" opacity="${o}"/>`).join('');
    if (armGlow > 0.01) s += st(HY.sig, 34, 22, (0.6 * armGlow).toFixed(2));
    s += st(HY.mcyteDk, 20, 14) + st(HY.mcyte, 13, 10.5);
  }
  // からだ
  const n = 20, r = 60, P = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * (1 + 0.07 * Math.sin(3 * a + t * 1.6) + 0.05 * Math.sin(5 * a - t * 1.1)); P.push([mx + Math.cos(a) * rr * 1.08, my + Math.sin(a) * rr * 0.9]); }
  const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  let d = `M ${mid(P[n - 1], P[0])}`;
  for (let i = 0; i < n; i++) d += ` Q ${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${mid(P[i], P[(i + 1) % n])}`;
  s += `<path d="${d} Z" fill="${HY.mcyte}" stroke="${HY.mcyteDk}" stroke-width="4.5" stroke-linejoin="round"/>`;
  const ng = Math.round(13 * clamp(mel));
  for (let i = 0; i < ng; i++) {
    const a = (8 + (i * 67) % 164) * Math.PI / 180, rr = 26 + ((i * 37) % 3) * 9;
    s += `<circle cx="${(mx + Math.cos(a) * rr * 1.25).toFixed(1)}" cy="${(my + 6 + Math.sin(a) * rr * 0.86).toFixed(1)}" r="6" fill="${HY.mel}" stroke="${HY.melDk}" stroke-width="1.5"/>`;
  }
  s += `<g transform="translate(${mx} ${my - 20}) scale(0.5)">${chEyes(0, 0, 24, t, eyes, [0, 0], 2.2)}${chMouth(0, 30, t, mouth, 0)}</g>`;
  return s;
}
//   st(row, c)：その さいぼうの { mel, cap, dmg }。row は 'B' か 'C'
function skinCut(t, { st = () => null, arms = 1, armGlow = 0, mcMel = 0, mcGlow = 0, mcMouth = 'smile', mcEyes = 'open' } = {}) {
  const bp = []; for (let x = -600; x <= 2200; x += 50) bp.push(`${x} ${(SK.epiH + 9 * Math.sin(x / 90)).toFixed(1)}`);
  const vp = []; for (let x = -600; x <= 2200; x += 40) vp.push(`${x} ${(480 + 16 * Math.sin(x / 170 + 1)).toFixed(1)}`);
  let s = `<rect x="-600" y="0" width="2800" height="1200" fill="${HY.derm}"/>`;
  s += `<path d="M ${vp.join(' L ')}" fill="none" stroke="${HY.vesselDk}" stroke-width="34" stroke-linejoin="round"/><path d="M ${vp.join(' L ')}" fill="none" stroke="${HY.vessel}" stroke-width="24" stroke-linejoin="round"/>`;
  s += `<path d="M -600 0 L 2200 0 L ${[...bp].reverse().join(' L ')} Z" fill="${HY.epi}"/><path d="M ${bp.join(' L ')}" fill="none" stroke="${HY.dermLn}" stroke-width="4"/>`;
  for (let c = -3; c <= 11; c++) s += `<rect x="${200 * c - 88}" y="8" width="176" height="38" rx="15" fill="${HY.flat}" stroke="${HY.cellLn}" stroke-width="3"/>`;
  for (let c = -3; c <= 10; c++) s += skinCell(100 + 200 * c, SK.rowB, SK.cw, SK.ch, { seed: c + 20, ...(st('B', c) || {}) });
  for (let c = -3; c <= 11; c++) if (c !== 4) s += skinCell(200 * c, SK.rowC, SK.cw, SK.ch, { seed: c + 60, ...(st('C', c) || {}) });
  s += `<line x1="-600" y1="0" x2="2200" y2="0" stroke="${HY.skinLn}" stroke-width="7"/>`;
  s += melanocyte(t, { arms, armGlow, mel: mcMel, glow: mcGlow, mouth: mcMouth, eyes: mcEyes });
  return s;
}
// カメラ：だんめんの (cx, cy) を 画面の (sx, sy) に、s ばいで うつす。P は だんめんの 点 → 画面の 点
const camOf = (cx, cy, s, sx = 960, sy = 480) => ({ x: sx - s * cx, y: sy - s * cy, s, P: (lx, ly) => [sx + s * (lx - cx), sy + s * (ly - cy)] });
const airBg = () => `<rect width="1920" height="1080" fill="url(#hyAir)"/>`;
// メラニンを 入れた ちいさな ふくろ
const pouch = (x, y, s = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><ellipse rx="17" ry="13" fill="${HY.pouch}" stroke="${HY.melDk}" stroke-width="2.5"/><circle cx="-7" cy="-2" r="4.2" fill="${HY.mel}"/><circle cx="4" cy="-4" r="4.2" fill="${HY.mel}"/><circle cx="0" cy="5" r="4.2" fill="${HY.mel}"/><circle cx="9" cy="4" r="3.6" fill="${HY.mel}"/></g>`;

// うで（よこむき。かたが ひだり、てが みぎ。ひじの あたりが 0,0、はば やく 700）
//   tan: ひやけ（0〜1）、red: あかみ（0〜1）、lift: そでを めくる（0〜1）
const ARM_D = 'M -360 -72 L 150 -52 Q 200 -50 228 -60 Q 252 -92 280 -80 Q 292 -64 272 -42 Q 326 -46 354 -20 Q 368 2 352 24 Q 318 52 262 50 Q 200 56 150 52 L -360 72 Z';
function armFig({ tan = 0, red = 0, lift = 0, id = 'am', shirt = HY.shirt, shirtDk = HY.shirtDk } = {}) {
  const sx = lerp(-70, -205, lift);
  let s = `<path d="${ARM_D}" fill="${HY.skin}"/><clipPath id="${id}"><path d="${ARM_D}"/></clipPath><g clip-path="url(#${id})">`;
  if (tan > 0.01) s += `<rect x="-76" y="-120" width="8" height="240" fill="${HY.tan}" opacity="${(tan * 0.5).toFixed(2)}"/><rect x="-68" y="-120" width="460" height="240" fill="${HY.tan}" opacity="${tan.toFixed(2)}"/>`;
  if (red > 0.01) s += `<rect x="-76" y="-120" width="8" height="240" fill="${HY.redSkin}" opacity="${(red * 0.5).toFixed(2)}"/><rect x="-68" y="-120" width="460" height="240" fill="${HY.redSkin}" opacity="${red.toFixed(2)}"/>`;
  s += `</g><path d="${ARM_D}" fill="none" stroke="${mix(HY.skinLn, '#8a5a3a', Math.max(tan, red) * 0.5)}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M 250 -6 Q 290 -2 318 8 M 244 20 Q 280 26 306 34" fill="none" stroke="${mix(HY.skinLn, '#8a5a3a', Math.max(tan, red) * 0.5)}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`;
  // そで
  s += `<path d="M -420 -102 L ${sx} -88 Q ${sx + 12} 0 ${sx} 88 L -420 102 Z" fill="${shirt}" stroke="${shirtDk}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M ${sx - 20} -86 Q ${sx - 8} 0 ${sx - 20} 86" fill="none" stroke="${shirtDk}" stroke-width="4" opacity="0.7"/>`;
  if (lift > 0.05) s += `<path d="M ${sx - 44} -84 Q ${sx - 34} 0 ${sx - 44} 84 M ${sx - 66} -82 Q ${sx - 58} 0 ${sx - 66} 82" fill="none" stroke="${shirtDk}" stroke-width="4" opacity="${(0.6 * lift).toFixed(2)}"/>`;
  return s;
}
// あし（くつしたの あと）。あしの うらが 0,0。くつしたの せんは y=-96
const FOOT_D = 'M -44 -250 L -38 -46 Q -42 0 -8 0 L 116 0 Q 140 0 134 -22 Q 112 -44 62 -48 L 44 -66 L 46 -250 Z';
function sockLeg({ tan = 1, id = 'ft' } = {}) {
  let s = `<path d="${FOOT_D}" fill="${HY.skin}"/><clipPath id="${id}"><path d="${FOOT_D}"/></clipPath><g clip-path="url(#${id})"><rect x="-80" y="-260" width="260" height="164" fill="${HY.tan}" opacity="${tan.toFixed(2)}"/></g>`;
  s += `<path d="${FOOT_D}" fill="none" stroke="${mix(HY.skinLn, '#8a5a3a', 0.3)}" stroke-width="5" stroke-linejoin="round"/>`;
  return s;
}
// まわりを きりぬいた カード（まん中が 0,0）
const clipCard = (id, w, h, inner, { fill = '#fff' } = {}) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="${fill}" filter="url(#shadow)"/><clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
// ひまわり
const sunflower = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${(Math.sin(t * 1.3 + x) * 2).toFixed(1)})"><path d="M 0 0 Q -6 -90 0 -180" fill="none" stroke="#5e9a48" stroke-width="12" stroke-linecap="round"/><ellipse cx="-34" cy="-70" rx="34" ry="14" fill="#6fb058" transform="rotate(-24 -34 -70)"/><ellipse cx="34" cy="-106" rx="34" ry="14" fill="#6fb058" transform="rotate(24 34 -106)"/>` +
  Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-232" rx="13" ry="30" fill="#f6c21a" transform="rotate(${i * 30} 0 -190)"/>`).join('') + `<circle cx="0" cy="-190" r="30" fill="#8a5a2a"/></g>`;
// 3択（正解は 1番）
const OPTS = [['①', 'ひふの なかで、ちゃいろい つぶが ふえるから'], ['②', 'おひさまの ひかりで、ひふが こげるから'], ['③', 'そとの よごれが、ひふに つくから']];

// 1. つかみ：なつに そとで あそぶと、なんにちか して うでが くろっぽい。そでの なかは もとの いろ
SCENES.push({
  id: 'hook',
  draw(t) {
    const Td = cue(0) + 3.7, Tl = cue(1) + 1.0;
    let out = HYDEFS + skyRect('skh', 0) + sunRays(1590, 210, 84, t);
    out += cloud(1120 + t * 6, 150, 0.55, '#fff', 0.9) + cloud(180 + t * 4, 230, 0.5, '#fff', 0.8);
    out += `<path d="M 0 790 Q 480 720 960 780 T 1920 760 L 1920 1080 L 0 1080 Z" fill="${HY.grass}"/><path d="M 0 880 Q 620 820 1240 890 T 1920 870 L 1920 1080 L 0 1080 Z" fill="${HY.grassDk}"/>`;
    out += sunflower(1760, 850, 0.9, t) + sunflower(1850, 870, 0.7, t) + sunflower(1060, 830, 0.6, t);
    // ルーペで 大きく した うで
    const ZX = 560, ZY = 470, ZR = 330;
    const tan = eo(prog(t, Td, 1.8)), lift = eio(prog(t, Tl, 1.0));
    let z = `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#fffaf0"/>` + g(armFig({ tan, lift, id: 'amh' }), { x: ZX + 20, y: ZY + 40, s: 0.86 });
    out += `<clipPath id="zc"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath>`;
    out += pop(`<g transform="translate(${-ZX} ${-ZY})"><rect x="-16" y="0" width="32" height="130" rx="16" fill="${C.ochre}" transform="translate(${ZX + 233} ${ZY + 233}) rotate(-45)"/><g clip-path="url(#zc)">${z}</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><path d="M ${ZX - 250} ${ZY - 150} A 290 290 0 0 1 ${ZX - 130} ${ZY - 260}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.8"/></g>`, t, 0.3, ZX, ZY, { d: 0.5 });
    out += pop(badge('なんにちか あと', { fill: C.ochre, size: 50, pad: 44 }), t, Td - 0.2, 1190, 330);
    const lo = prog(t, Tl + 1.0, 0.4);
    out += tag(ZX + 20 - 0.86 * 138, ZY + 40, 400, 290, 'そでの なか', lo, { size: 40 }) + tag(ZX + 20 + 0.86 * 110, ZY + 40, 720, 290, 'そでの そと', lo, { size: 40, col: '#8a5a3a' });
    out += lab(560, 660, 'もとの いろの まま', prog(t, Tl + 2.0, 0.4) * (1 - prog(t, cue(3) - 0.2, 0.3)), { size: 40, col: C.accent });
    out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), t, cue(3) + 1.6, 1010, 560);
    // おねえちゃんと おとうと
    out += kidShow('S', t, 1250, 850, { s: 0.5, start: 0.2, n: 0, look: [-8, 2] });
    out += kidShow('B', t, 1450, 850, { s: 0.5, start: 0.4, n: 1, bubble: false, look: [-6, 2] });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">そとで あそぶと、どうして</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">はだが くろく <tspan fill="#a8683a">ひやけ</tspan> するの？</text>`, { x: 960, y: 520, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = clipCard('tic', 560, 200, g(armFig({ tan: 1, lift: 1, id: 'amt' }), { x: 30, y: 0, s: 0.62 }), { fill: '#fffdf6' });
      out += pop(ic, t, t0 + 1.8, 960, 780);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = HYDEFS + paperBg() + topBadge();
    out += pop(text(0, 0, 'ひやけ すると、どうして くろく なる？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 50)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(clipCard('gic', 300, 150, g(armFig({ tan: 1, lift: 1, id: 'amg' }), { x: 40, y: 0, s: 0.42 }), { fill: '#fffdf6' }) + text(150, -100, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1690, 330);
    out += kidShow('B', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. しがいせん：おひさまの ひかりに まざる、めに 見えない ひかり。ひふの さいぼうの なかの せっけいずに きずを つける
SCENES.push({
  id: 'uv',
  draw(t) {
    const z = eio(prog(t, cue(1) - 0.4, 1.3));
    const cam = camOf(800, lerp(-150, 110, z), lerp(1.0, 2.3, z), 960, 470);
    const T2 = cue(2), h1 = T2 + 1.5, h2 = T2 + 2.5;
    let out = HYDEFS + airBg();
    const st = (row, c) => row === 'B' && c === 3 ? { dmg: prog(t, h1, 0.3) } : row === 'B' && c === 4 ? { dmg: prog(t, h2, 0.3) } : null;
    out += g(skinCut(t, { st, mcEyes: t > h1 ? 'wide' : 'open', mcMouth: t > h1 ? 'o' : 'smile' }), cam);
    // A：おひさまの ひかりと、まざって いる しがいせん
    const aO = 1 - prog(t, cue(1) - 0.5, 0.5);
    if (aO > 0) {
      let a = `<path d="M 300 200 L 1560 620 L 640 620 Z" fill="#fff6c4" opacity="0.6"/>` + sunRays(280, 190, 92, t);
      a += lab(1010, 300, 'おひさまの ひかり', prog(t, 0.5, 0.4), { size: 44, col: '#a8791a' });
      const u0 = cue(0) + 1.9;
      [[430, 250, 850, 612], [470, 232, 1090, 612], [500, 220, 1330, 612]].forEach(([x1, y1, x2, y2], i) => { a += uvRay(x1, y1, x2, y2, { k: eo(prog(t, u0 + i * 0.35, 1.0)), w: 10, amp: 15, seg: 34 }); });
      a += tag(760, 500, 420, 520, 'しがいせん', prog(t, u0 + 1.2, 0.4), { size: 50, col: HY.uvDk });
      a += lab(420, 606, 'めには みえない', prog(t, u0 + 1.8, 0.4), { size: 36, col: HY.uvDk });
      a += lab(1560, 560, 'ひふ', prog(t, 0.9, 0.4), { size: 40, col: '#a8683a' });
      out += g(a, { o: aO });
    }
    // B：さいぼうと せっけいず
    const bO = prog(t, cue(1) + 0.8, 0.4);
    if (bO > 0) {
      const [c3x, c3y] = cam.P(...nucB(3)), [c4x, c4y] = cam.P(...nucB(4));
      const k1 = 1 - prog(t, T2 + 0.2, 0.3);
      out += tag(...cam.P(640, 104), 330, 150, 'ひふの さいぼう', bO * k1, { size: 44, col: '#a8683a' });
      out += tag(c4x + 30, c4y - 30, 1500, 150, 'だいじな せっけいず', prog(t, cue(1) + 2.2, 0.4) * k1, { size: 44, col: HY.nucDk });
      // しがいせんが さいぼうの なかへ
      out += uvRay(c3x - 250, -30, c3x - 12, c3y - 16, { k: prog(t, T2 + 0.7, 0.8), w: 13, amp: 18, seg: 40 }) + impact(c3x, c3y, prog(t, h1, 0.6), C.red, 90);
      out += uvRay(c4x - 250, -30, c4x - 12, c4y - 16, { k: prog(t, T2 + 1.7, 0.8), w: 13, amp: 18, seg: 40 }) + impact(c4x, c4y, prog(t, h2, 0.6), C.red, 90);
      out += lab(330, 150, 'しがいせん', prog(t, T2 + 0.9, 0.4), { size: 46, col: HY.uvDk });
      out += burst(1480, 190, 'きず！', t, h1 + 0.2, { col: C.red, size: 76, shake: 4 * (1 - prog(t, h1 + 0.2, 0.8)), fill: '#fff3df' });
    }
    // おとうと
    const kO = prog(t, cue(3) - 0.8, 0.3);
    if (kO > 0) out += `<circle cx="1730" cy="720" r="230" fill="${C.paper}" opacity="${(0.92 * kO).toFixed(2)}"/>` + kidShow('B', t, 1730, 850, { s: 0.5, start: cue(3) - 0.7, n: 0, eyes: 'wide', look: [-8, -4] });
    return out + topBadge();
  },
});

// 4. いろの さいぼう：ひょうひの いちばん した。きずの あいずで、メラニンを どんどん つくる
SCENES.push({
  id: 'melano',
  draw(t) {
    const cam = camOf(800, 200, 1.5, 960, 500);
    const T2 = cue(2), h1 = T2 + 1.1, h2 = T2 + 1.5, T3 = cue(3);
    const st = (row, c) => row === 'B' && c === 3 ? { dmg: prog(t, h1, 0.3) } : row === 'B' && c === 4 ? { dmg: prog(t, h2, 0.3) } : null;
    const mk = eo(prog(t, T3 + 1.0, 4.5)), sigOn = t > T2 + 2.2;
    let out = HYDEFS + airBg();
    let sk = skinCut(t, { st, mcMel: mk, mcGlow: Math.max(win(t, cue(0) + 0.6, cue(1) - 0.2, 0.4) * 0.7, sigOn ? 0.45 + 0.3 * Math.sin(t * 6) : 0), mcEyes: mk > 0.05 ? 'smile' : 'open', mcMouth: mk > 0.05 ? 'open' : 'smile' });
    // きずの ついた さいぼうから、きいろい あいずの つぶ
    if (sigOn) [3, 4].forEach((c, j) => {
      const [nx, ny] = nucB(c);
      for (let i = 0; i < 5; i++) {
        const ph = ((t - T2 - 2.2) * 0.55 + i / 5 + j * 0.1) % 1, x = lerp(nx, 800 + (c === 3 ? -30 : 30), eio(ph)), y = lerp(ny + 20, 236, eio(ph)) - Math.sin(ph * Math.PI) * 14;
        sk += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${HY.sig}" stroke="${HY.sigDk}" stroke-width="2.5" opacity="${Math.min(1, ph * 6, (1 - ph) * 6).toFixed(2)}"/>`;
      }
    });
    out += g(sk, cam);
    const [m0, m1] = cam.P(800, 268);
    // N11：いろの さいぼう
    const r0 = win(t, cue(0) + 0.6, cue(2) - 0.3, 0.3);
    if (r0 > 0) out += `<circle cx="${m0}" cy="${m1}" r="${118 + Math.sin(t * 5) * 6}" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="20 14" opacity="${r0}"/>`;
    out += tag(m0 - 84, m1 + 26, 330, 790, 'いろの さいぼう', prog(t, cue(0) + 1.0, 0.4), { size: 50, col: '#8a5a2a' });
    // N12：ひふの そとがわの そうの、いちばん した
    const b0 = win(t, cue(1) + 0.4, T2 - 0.2, 0.3);
    if (b0 > 0) {
      const [, y0] = cam.P(0, 0), [, y1] = cam.P(0, 340);
      out += g(`<path d="M 150 ${y0} H 120 V ${y1} H 150" fill="none" stroke="#fff" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/><path d="M 150 ${y0} H 120 V ${y1} H 150" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`, { o: b0 });
      out += lab(360, y0 + 60, 'ひふの そとがわの そう', b0, { size: 40 });
      const a2 = win(t, cue(1) + 2.6, T2 - 0.2, 0.3);
      out += g(arrow2(1640, m1 - 170, 1540, m1 - 30, C.redUi, 12), { o: a2 }) + lab(1640, m1 - 210, 'いちばん した', a2, { size: 44, col: C.redUi });
    }
    // N13：きず → あいず
    const [c3x, c3y] = cam.P(...nucB(3)), [c4x, c4y] = cam.P(...nucB(4));
    out += uvRay(c3x - 150, -30, c3x - 8, c3y - 10, { k: prog(t, T2 + 0.4, 0.7), o: 1 - prog(t, T2 + 2.4, 0.5), w: 11, amp: 15, seg: 34 }) + impact(c3x, c3y, prog(t, h1, 0.6), C.red, 60);
    out += uvRay(c4x - 150, -30, c4x - 8, c4y - 10, { k: prog(t, T2 + 0.8, 0.7), o: 1 - prog(t, T2 + 2.4, 0.5), w: 11, amp: 15, seg: 34 }) + impact(c4x, c4y, prog(t, h2, 0.6), C.red, 60);
    out += tag(c4x + 26, c4y + 24, 1560, 470, 'せっけいずに きず', win(t, h2 + 0.2, T2 + 4.0, 0.3), { size: 42, col: C.red });
    out += burst(1380, 108, 'メラニンを つくって！', t, T2 + 3.4, { col: HY.sigDk, size: 50, end: T3 + 1.2, fill: '#fff8d6' });
    out += tag(...cam.P(868, 196), 1560, 470, 'あいず', win(t, T2 + 4.2, T3 + 1.2, 0.3), { size: 46, col: HY.sigDk });
    // N14：メラニンを つくる
    out += tag(m0 + 60, m1 + 44, 1480, 790, 'メラニン（ちゃいろい つぶ）', prog(t, T3 + 2.6, 0.4), { size: 44, col: HY.melDk });
    return out + topBadge();
  },
});

// 5. くばる：ほそい うでを のばして、ふくろに 入れた メラニンを、となりの さいぼうへ
const ROUTES = [[0, 3], [1, 2], [2, 5], [0, 4], [1, 3], [2, 4]];   // [うで, わたす さいぼう B(c)]
const PK = { n: 18, gap: 0.36, run: 1.5, hop: 0.45 };
SCENES.push({
  id: 'transfer',
  draw(t) {
    const cam = camOf(800, 170, 2.0, 960, 520);
    const T1 = cue(1) + 2.0;
    // とどいた ふくろの かず
    const got = {}; let pk = '';
    for (let p = 0; p < PK.n; p++) {
      const [ai, c] = ROUTES[p % ROUTES.length], age = t - (T1 + p * PK.gap);
      if (age < 0) continue;
      if (age >= PK.run + PK.hop) { got[c] = (got[c] || 0) + 1; continue; }
      const P = ARMS[ai], tip = P[P.length - 1], [bx, by] = cellB(c), dest = [bx + (rnd(p, 61) - 0.5) * 70, by - 30 + (rnd(p, 62) - 0.5) * 20];
      const pos = age < PK.run ? polyAt(P, polyLen(P) * eio(age / PK.run)) : [lerp(tip[0], dest[0], eo((age - PK.run) / PK.hop)), lerp(tip[1], dest[1], eo((age - PK.run) / PK.hop))];
      pk += pouch(pos[0], pos[1], age < PK.run ? 1 : lerp(1, 0.6, (age - PK.run) / PK.hop));
    }
    const st = (row, c) => row === 'B' && got[c] ? { mel: clamp(got[c] / (c === 3 || c === 4 ? 6 : 3)) } : null;
    let out = HYDEFS + airBg();
    out += g(skinCut(t, { st, mcMel: 1, armGlow: win(t, cue(0) + 0.8, cue(1) - 0.2, 0.4) * (0.6 + 0.4 * Math.sin(t * 6)), mcEyes: 'smile', mcMouth: t > T1 ? 'open' : 'smile' }) + pk, cam);
    out += tag(...cam.P(1000, 120), 1560, 100, 'ほそい うで', prog(t, cue(0) + 1.4, 0.4), { size: 50, col: '#8a5a2a' });
    out += tag(...cam.P(770, 268), 300, 790, 'いろの さいぼう', prog(t, 0.6, 0.4), { size: 42, col: '#8a5a2a' });
    const l1 = prog(t, cue(1) + 1.0, 0.4);
    out += g(`<rect x="-330" y="-46" width="660" height="92" rx="46" fill="#fff" stroke="${HY.melDk}" stroke-width="4"/>` + pouch(-270, 0, 1.5) + text(-226, 2, 'ふくろに いれて わたす', { size: 44, w: 900, anchor: 'start', fill: HY.melDk }), { x: 960, y: 100, o: l1, s: lerp(0.9, 1, eo(l1)) });
    out += tag(...cam.P(700, 96), 300, 250, 'となりの さいぼう', prog(t, cue(1) + 5.2, 0.4), { size: 42, col: '#a8683a' });
    return out + topBadge();
  },
});

// 6. メラニンの ぼうし：せっけいずの うえに ぼうしの ように のせて、しがいせんを すいこむ。だから くろっぽく 見える
SCENES.push({
  id: 'cap',
  draw(t) {
    const T0 = cue(0), T1 = cue(1), T3 = cue(3);
    const z = eio(prog(t, T3 - 0.4, 1.6));
    const cam = camOf(800, lerp(110, 170, z), lerp(2.6, 1.15, z), 960, lerp(450, 600, z));
    const all = prog(t, T3 + 0.6, 1.6);
    const capOf = c => eio(prog(t, T0 + 2.6 + Math.abs(c - 3) * 0.35, 2.0));
    const st = (row, c) => row === 'B' && c >= 2 && c <= 5 ? { mel: 1, cap: capOf(c) } : { mel: all, cap: all > 0 ? 1 : 0 };
    let out = HYDEFS + airBg();
    out += g(skinCut(t, { st, mcMel: 1, mcEyes: 'smile' }), cam);
    const zo = 1 - prog(t, T3 - 0.5, 0.4);
    if (zo > 0) {
      let a = '';
      // しがいせんが ふって きて、ぼうしで とまる
      if (t > T1 + 0.3) [[670, 0], [730, 0.5], [870, 0.25], [930, 0.75]].forEach(([lx, off], i) => {
        const [x2, y2] = cam.P(lx, 78), raw = (t - T1 - 0.3) * 0.42 - off;
        if (raw >= 0) a += uvLoop(x2 - 120 + i * 10, -30, x2, y2, raw % 1, { w: 12 });
      });
      const [n3x, n3y] = cam.P(...nucB(3)), [n4x, n4y] = cam.P(...nucB(4));
      a += tag(...cam.P(735, 104), 960, 92, 'メラニンの ぼうし', win(t, T0 + 4.6, T1 + 0.4, 0.3), { size: 50, col: HY.melDk });
      a += tag(...cam.P(930, 78), 1210, 92, 'すいこむ', prog(t, T1 + 1.6, 0.4), { size: 50, col: HY.uvDk });
      const ok = prog(t, T1 + 3.4, 0.4);
      a += pop(g(okIcon(), { s: 1.7 }), t, T1 + 3.4, n3x + 84, n3y + 46) + pop(g(okIcon(), { s: 1.7 }), t, T1 + 3.7, n4x + 84, n4y + 46);
      a += lab(960, 770, 'せっけいずを まもる', ok, { size: 50, col: C.accent });
      // くらべ：ぼうしが ないと…
      const cO = prog(t, T1 + 0.5, 0.4);
      if (cO > 0) {
        const ph = ((t - T1 - 0.9) * 0.42) % 1, hit = t > T1 + 0.9 + 1.0;
        let c = `<rect x="-200" y="-150" width="400" height="232" fill="url(#hyAir)"/><rect x="-200" y="-60" width="400" height="250" fill="${HY.epi}"/><line x1="-200" y1="-60" x2="200" y2="-60" stroke="${HY.skinLn}" stroke-width="6"/>`;
        c += g(skinCell(0, 0, SK.cw, SK.ch, { dmg: hit ? 1 : 0, seed: 3 }), { x: 0, y: 44, s: 1.5 });
        if (t > T1 + 0.9) c += uvLoop(-110, -150, -6, 44 + 1.5 * 16 - 18, ph, { w: 10 });
        c = clipCard('ncp', 400, 380, c) + `<rect x="-200" y="104" width="400" height="86" fill="#fff"/>` + ctext(0, 148, 'ぼうしが ないと…', { size: 38, w: 900, fill: C.red });
        out += g(c, { x: 1690, y: 420, o: cO * zo, s: lerp(0.9, 1, eo(cO)) });
      }
      out += g(a, { o: zo });
    }
    // カメレオン
    const kO = win(t, cue(2) - 0.8, T3 - 0.1, 0.3);
    if (kO > 0) out += `<circle cx="250" cy="770" r="240" fill="${C.paper}" opacity="${(0.92 * kO).toFixed(2)}"/>` + kidShow('K', t, 200, 850, { s: 0.85, start: cue(2) - 0.7, n: 0, end: T3 - 0.2, bubble: false }) + talkBubble('K', 470, 585, 292, 702, 46);
    // N19：ひいて 見ると、メラニンが ふえて くろっぽい
    const eO = prog(t, T3 + 0.9, 0.5);
    if (eO > 0) {
      const tn = eo(prog(t, T3 + 1.0, 2.2));
      out += g(clipCard('cpa', 760, 230, g(armFig({ tan: tn, lift: 1, id: 'amc' }), { x: 30, y: 0, s: 0.72 }), { fill: '#fffdf6' }), { x: 960, y: 170, o: eO, s: lerp(0.94, 1, eo(eO)) });
      out += lab(960, 340, 'メラニンが ふえる → はだが くろっぽく みえる', prog(t, T3 + 2.2, 0.4), { size: 46, col: HY.melDk });
    }
    return out + topBadge();
  },
});

// 7. あかい → くろい：その ひには くろく ならない。すうじかん あとに あかく ひりひり、あかみが きえた すうにち あとから くろっぽく
SCENES.push({
  id: 'days',
  draw(t) {
    let out = HYDEFS + paperBg() + topBadge();
    const X = [330, 960, 1590], Y = 440, W = 540, H = 460;
    const heads = ['あそんだ ひ', 'すうじかん あと', 'すうにち あと'], cols = [C.blueUi, C.redUi, '#8a5a2a'];
    const starts = [0.3, cue(1) - 0.2, cue(2) - 0.2];
    const red = eo(prog(t, cue(1) + 1.0, 1.4)), tan = eo(prog(t, cue(2) + 1.0, 1.8));
    const arms = [armFig({ id: 'amd0' }), armFig({ red, id: 'amd1' }), armFig({ tan, id: 'amd2' })];
    const caps = [['まだ くろく ない', cue(0) + 2.6, C.blueUi], ['あかく ひりひり', cue(1) + 2.4, C.redUi], ['くろっぽく なる', cue(2) + 2.6, '#8a5a2a']];
    X.forEach((x, i) => {
      let inner = g(arms[i], { x: 30, y: -10, s: 0.66 });
      if (i === 0) {
        inner += g(sunRays(0, 0, 34, t, { w: 7 }), { x: 190, y: -170 });
        [[150, -120, 60, -62], [176, -112, 130, -58]].forEach(([x1, y1, x2, y2], j) => { inner += uvLoop(x1, y1, x2, y2, (t * 0.5 + j * 0.5) % 1, { w: 6, ring: false }); });
      }
      if (i === 1 && red > 0.3) [[40, -84], [120, -92], [190, -80]].forEach(([px, py], j) => { const k = 0.6 + 0.4 * Math.sin(t * 7 + j * 2); inner += `<path d="M ${px} ${py} l 8 -16 l 8 14 l 8 -16" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="${(k * red).toFixed(2)}"/>`; });
      let c = clipCard('dc' + i, W, H, inner);
      c += g(badge(heads[i], { fill: cols[i], size: 44, pad: 38 }), { y: -H / 2 });
      c += pop(ctext(0, 0, caps[i][0], { size: 50, w: 900, fill: caps[i][2] }), t, caps[i][1], 0, 150);
      if (i === 2) c += g(ctext(0, 204, 'すうしゅうかん〜すうかげつ つづく', { size: 28, w: 700, fill: C.muted }), { o: prog(t, cue(2) + 4.0, 0.4) });
      out += pop(c, t, starts[i], x, Y);
      if (i > 0) out += pop(arrow2(-34, 0, 34, 0, C.ochre, 14), t, starts[i] + 0.2, (X[i - 1] + x) / 2, Y);
    });
    // N23：あたらしい メラニンを つくるのに ひにちが かかる
    const mO = prog(t, cue(3) + 0.2, 0.4);
    if (mO > 0) {
      let m = `<rect x="-640" y="-50" width="1280" height="100" rx="50" fill="#fff" stroke="${HY.melDk}" stroke-width="4"/>`;
      for (let i = 0; i < 5; i++) m += pop(`<circle r="13" fill="${HY.mel}" stroke="${HY.melDk}" stroke-width="2.5"/>`, t, cue(3) + 0.8 + i * 0.7, -590 + i * 34, 0);
      m += text(-400, 2, 'あたらしい メラニンを つくるのに、ひにちが かかる', { size: 40, w: 900, anchor: 'start', fill: HY.melDk });
      out += g(m, { x: 960, y: 770, o: mO, s: lerp(0.94, 1, eo(mO)) });
    }
    return out;
  },
});

// 8. まもる しるし：げんきの しるしでは ない。くもりでも やく6わり、ひかげでも やく はんぶん。ぼうしと ふく
const hatIcon = (col = '#f3d27a', dk = '#b98f2e') => `<ellipse cx="0" cy="20" rx="150" ry="34" fill="${col}" stroke="${dk}" stroke-width="6"/><path d="M -84 18 Q -84 -86 0 -86 Q 84 -86 84 18 Q 0 40 -84 18 Z" fill="${col}" stroke="${dk}" stroke-width="6" stroke-linejoin="round"/><path d="M -84 6 Q 0 30 84 6" fill="none" stroke="${C.redUi}" stroke-width="14"/>`;
const shirtIcon = (col = '#7fb7d9', dk = '#3f7da6') => `<path d="M -62 -70 L -150 -40 L -176 92 L -128 100 L -104 -4 L -92 112 L 92 112 L 104 -4 L 128 100 L 176 92 L 150 -40 L 62 -70 Q 0 -40 -62 -70 Z" fill="${col}" stroke="${dk}" stroke-width="6" stroke-linejoin="round"/><path d="M -62 -70 L -22 -28 L 0 -52 L 22 -28 L 62 -70 Q 0 -44 -62 -70 Z" fill="#fff" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/><path d="M 0 -50 V 110" stroke="${dk}" stroke-width="4" opacity="0.6"/>`;
SCENES.push({
  id: 'protect',
  draw(t) {
    let out = HYDEFS + paperBg() + topBadge();
    // A：げんきの しるし？ → ひふが じぶんを まもる しるし
    const aO = 1 - prog(t, cue(1) - 0.7, 0.4);
    if (aO > 0) {
      let a = '';
      let l = clipCard('pa0', 700, 460, g(armFig({ tan: 1, id: 'amp' }), { x: 40, y: -60, s: 0.8 })) + ctext(0, 150, 'げんきの しるし？', { size: 58, w: 900 });
      l += g(cross(0, 0, 1.5), { x: 0, y: -40, o: prog(t, cue(0) + 2.4, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(0) + 2.4, 0.3))) });
      a += pop(l, t, 0.4, 500, 440);
      let r = `<rect x="-350" y="-230" width="700" height="140" fill="url(#hyAir)"/><rect x="-350" y="-150" width="700" height="250" fill="${HY.epi}"/><line x1="-350" y1="-150" x2="350" y2="-150" stroke="${HY.skinLn}" stroke-width="6"/>`;
      r += g(skinCell(0, 0, SK.cw, SK.ch, { mel: 1, cap: 1, seed: 3 }), { x: 0, y: -24, s: 1.9 });
      [[-44, 0], [48, 0.5]].forEach(([dx, off]) => { r += uvLoop(dx - 90, -230, dx, -24 + 1.9 * (16 - 56), (t * 0.42 + off) % 1, { w: 10 }); });
      r = clipCard('pa1', 700, 460, r) + `<rect x="-350" y="96" width="700" height="120" fill="#fff"/>` + ctext(0, 152, 'ひふが じぶんを まもる しるし', { size: 46, w: 900, fill: C.accent });
      a += pop(r, t, cue(0) + 3.8, 1420, 440);
      a += pop(arrow2(-44, 0, 44, 0, C.ochre, 16), t, cue(0) + 3.6, 960, 440);
      out += g(a, { o: aO });
    }
    // B：くもり・ひかげ・ぼうしと ふく
    const bO = prog(t, cue(1) - 0.4, 0.4);
    if (bO > 0) {
      const X = [330, 960, 1590], Y = 450, W = 560, H = 520;
      // くもり
      let c1 = `<rect x="-280" y="-260" width="560" height="330" fill="#c9d6de"/>` + sunDisc(120, -190, 50, 0, { glow: 0.5 });
      c1 += cloud(-110, -150, 0.9, '#f1f4f6', 1) + cloud(120, -130, 0.95, '#e6ebee', 1) + cloud(10, -200, 0.6, '#f6f8f9', 1);
      [[-150, 0], [-20, 0.33], [110, 0.66]].forEach(([dx, off]) => { c1 += uvLoop(dx + 60, -110, dx, 40, (t * 0.5 + off) % 1, { w: 8, ring: false }); });
      const b6 = prog(t, cue(1) + 3.4, 1.2);
      const bar = (y, n, lbl) => ctext(-190, y + 2, lbl, { size: 34, w: 900 }) + Array.from({ length: 10 }, (_, i) => `<rect x="${-110 + i * 36}" y="${y - 17}" width="30" height="34" rx="6" fill="${i < n ? HY.uv : '#e6e0f2'}"/>`).join('');
      c1 = clipCard('pb0', W, H, c1) + `<rect x="-280" y="70" width="560" height="190" rx="0" fill="#fff"/><rect x="-280" y="232" width="560" height="28" rx="14" fill="#fff"/>` + bar(108, 10, 'はれ') + bar(156, Math.round(6 * b6), 'くもり') + ctext(0, 214, 'くもりでも やく 6わり', { size: 40, w: 900, fill: HY.uvDk });
      out += pop(c1 + g(badge('くもりの ひ', { fill: '#6d7f8a', size: 42, pad: 36 }), { y: -H / 2 }), t, cue(1) - 0.2, X[0], Y);
      // ひかげ
      let c2 = `<rect x="-280" y="-260" width="560" height="420" fill="#cfe9f7"/><rect x="-280" y="60" width="560" height="110" fill="${HY.grass}"/><ellipse cx="-40" cy="100" rx="200" ry="40" fill="#5f9a5a" opacity="0.75"/>`;
      c2 += `<rect x="-140" y="-70" width="34" height="170" fill="#8a6440"/><circle cx="-120" cy="-120" r="92" fill="#4f9a55"/><circle cx="-190" cy="-80" r="62" fill="#4f9a55"/><circle cx="-50" cy="-84" r="66" fill="#4f9a55"/>`;
      c2 += g(sunRays(0, 0, 30, t, { w: 6 }), { x: 210, y: -200 });
      [[230, -60, 40, 70, 0], [250, 30, 70, 92, 0.4], [120, -180, 20, 40, 0.7]].forEach(([x1, y1, x2, y2, off]) => { c2 += uvLoop(x1, y1, x2, y2, (t * 0.5 + off) % 1, { w: 7, ring: false }); });
      c2 = clipCard('pb1', W, H, c2) + `<rect x="-280" y="170" width="560" height="62" fill="#fff"/><rect x="-280" y="200" width="560" height="60" rx="28" fill="#fff"/>` + ctext(0, 212, 'ひかげでも やく はんぶん', { size: 40, w: 900, fill: HY.uvDk });
      out += pop(c2 + g(badge('ひかげ', { fill: '#3f7f52', size: 42, pad: 36 }), { y: -H / 2 }), t, cue(2) - 0.2, X[1], Y);
      // ぼうしと ふく
      let c3 = card(W, H) + g(hatIcon(), { x: -135, y: -130, s: 0.66 }) + g(shirtIcon(), { x: 135, y: -140, s: 0.62 });
      c3 += ctext(-135, -40, 'つばの ある ぼうし', { size: 28, w: 900 }) + ctext(135, -40, 'えりつき・ながそで', { size: 28, w: 900 });
      c3 += g(`<rect x="-246" y="-50" width="492" height="100" rx="22" fill="${C.ochreSoft}"/>` + ctext(0, -20, 'つばが 7センチ あると', { size: 30, w: 900 }) + ctext(0, 22, 'しがいせんを やく 6わり カット', { size: 30, w: 900, fill: C.redUi }), { y: 74, o: prog(t, cue(3) + 2.4, 0.4) });
      c3 += ctext(0, 196, 'ぼうしと ふくで まもる', { size: 40, w: 900, fill: C.accent });
      out += pop(c3 + g(badge('まもる', { fill: C.accent, size: 42, pad: 36 }), { y: -H / 2 }), t, cue(3) - 0.2, X[2], Y);
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = HYDEFS + paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['しがいせんが せっけいずに きず', HY.uvDk], ['いろの さいぼうが メラニンを つくる', '#8a5a2a'], ['メラニンの ぼうしで まもる', C.accent]], t, 960, 660, { start: 2.4, step: 0.8, size: 34, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [okIcon(), 'なつの おわりに、Tシャツの そでを すこし めくる', C.ink, cue(1)],
        [okIcon(), 'そでの なかと そとの、うでの いろを くらべる', C.ink, cue(1) + 4.6],
        [okIcon(), 'くつしたの あとも みて みよう', C.ink, cue(2)],
        [warnIcon(0.5), 'おひさまは、ぜったいに ちょくせつ みない', C.red, cue(3)],
        [warnIcon(0.5), 'ひやけを ためす ために、ひなたに ながく いない', C.red, cue(4)],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1080, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 320 + i * 100); });
      // 絵
      const PX = 1600, PYc = 520;
      let p = card(520, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 460, 40, 900), w: 900, fill: col });
      // ① ② そでを めくって くらべる
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        const lift = eio(prog(t, cue(1) + 2.6, 1.2)), q2 = prog(t, cue(1) + 4.8, 0.4);
        let q = `<clipPath id="lkc"><rect x="-250" y="-270" width="500" height="440"/></clipPath><g clip-path="url(#lkc)">${g(armFig({ tan: 1, lift, id: 'aml' }), { x: 22, y: -40, s: 0.6 })}</g>`;
        q += g(`<line x1="-70" y1="-120" x2="-62" y2="-62" stroke="${C.ink}" stroke-width="4"/><line x1="110" y1="-120" x2="100" y2="-62" stroke="#8a5a3a" stroke-width="4"/>` + lab(-70, -150, 'なか', 1, { size: 36 }) + lab(110, -150, 'そと', 1, { size: 36, col: '#8a5a3a' }), { o: q2 });
        q += cap(q2 > 0.5 ? 'どっちが くろいかな？' : 'そでを すこし めくる');
        p += g(q, { o: p1 });
      }
      // ③ くつしたの あと
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        let q = g(sockLeg({ id: 'ftl' }), { x: -70, y: 150, s: 1.5 });
        q += g(`<path d="M -160 6 H 60" stroke="${C.ink}" stroke-width="4" stroke-dasharray="10 9"/>` + arrow2(150, 6, 76, 6, C.redUi, 9), { o: prog(t, cue(2) + 0.8, 0.3) });
        q += cap('くつしたの あと');
        p += g(q, { o: p2 });
      }
      // ④ おひさまを 見ない
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        let q = g(sunRays(0, 0, 78, t, { w: 14 }), { x: 0, y: -50 });
        q += g(cross(0, 0, 1.7), { x: 0, y: -50, o: prog(t, cue(3) + 1.0, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(3) + 1.0, 0.3))) });
        q += cap('ちょくせつ みない', C.red);
        p += g(q, { o: p3 });
      }
      // ⑤ ひなたに ながく いない
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        let q = g(sunRays(0, 0, 44, t, { w: 9 }), { x: -120, y: -150 });
        const a = (t - cue(4)) * 1.6;
        q += `<circle cx="60" cy="-20" r="110" fill="#fff" stroke="${C.ink}" stroke-width="10"/>` + Array.from({ length: 12 }, (_, i) => { const an = i / 12 * Math.PI * 2; return `<line x1="${60 + Math.cos(an) * 88}" y1="${-20 + Math.sin(an) * 88}" x2="${60 + Math.cos(an) * 98}" y2="${-20 + Math.sin(an) * 98}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`; }).join('');
        q += `<line x1="60" y1="-20" x2="${60 + Math.sin(a) * 76}" y2="${-20 - Math.cos(a) * 76}" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><line x1="60" y1="-20" x2="${60 + Math.sin(a / 12) * 50}" y2="${-20 - Math.cos(a / 12) * 50}" stroke="${C.redUi}" stroke-width="11" stroke-linecap="round"/><circle cx="60" cy="-20" r="10" fill="${C.ink}"/>`;
        q += g(cross(0, 0, 1.5), { x: 20, y: -40, o: prog(t, cue(4) + 2.6, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(4) + 2.6, 0.3))) });
        q += cap('ひなたに ながく いない', C.red);
        p += g(q, { o: p4 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして はだが くろく ひやけ するの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
