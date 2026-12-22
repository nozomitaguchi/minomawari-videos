// みのまわり図鑑 動画「どうして右ききの人が多いの？」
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
const TOPIC = 'みぎきき';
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
// ---------- この動画の道具 ----------
const HD = { R: '#3a8fd6', L: '#f08a3c', gray: '#b9bec6', skin: '#f6d6bd', skinL: '#e2b596', brain: '#f4b4bf', brainL: '#d98a98', cheek: '#f2a99a' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okMark = (r = 40) => `<circle r="${r}" fill="#3aa856" stroke="#fff" stroke-width="${r * 0.14}"/><path d="M ${-r * 0.42} ${r * 0.02} l ${r * 0.3} ${r * 0.32} l ${r * 0.56} ${-r * 0.62}" fill="none" stroke="#fff" stroke-width="${r * 0.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 手（手のこうを上から見たところ。中心 0,0、高さ およそ300）。dir = 1 で右手（親指が左）、-1 で左手（親指が右）
function handI(dir = 1, col = HD.skin, line = HD.skinL) {
  let o = `<g transform="scale(${dir} 1)">`;
  o += `<rect x="-108" y="-20" width="50" height="120" rx="25" fill="${col}" stroke="${line}" stroke-width="7" transform="rotate(-38 -83 80)"/>`;
  [[-62, -150, 150], [-18, -172, 170], [26, -160, 160], [68, -124, 126]].forEach(([x, y, h]) => { o += `<rect x="${x - 20}" y="${y}" width="40" height="${h}" rx="20" fill="${col}" stroke="${line}" stroke-width="7"/>`; });
  o += `<rect x="-84" y="-40" width="174" height="180" rx="54" fill="${col}" stroke="${line}" stroke-width="7"/><rect x="-78" y="-34" width="162" height="60" fill="${col}"/>`;
  return o + `</g>`;
}
// えんぴつ（中心 0,0、長さ 240、先が下）
const pencilI = () => `<g transform="rotate(20)"><rect x="-16" y="-120" width="32" height="170" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/><rect x="-16" y="-140" width="32" height="24" rx="6" fill="#e79aa0" stroke="${C.ink}" stroke-width="5"/><path d="M -16 50 L 0 96 L 16 50 Z" fill="#f1d7b0" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M -6 80 L 0 96 L 6 80 Z" fill="${C.ink}"/></g>`;
const spoonI = () => `<g transform="rotate(-20)"><rect x="-9" y="-20" width="18" height="140" rx="9" fill="#c9ced6" stroke="${C.ink}" stroke-width="5"/><ellipse cx="0" cy="-70" rx="38" ry="54" fill="#dfe3e9" stroke="${C.ink}" stroke-width="5"/></g>`;
// 人のしるし（足もと 0,0、高さ およそ200）
const personI = (col = HD.gray) => `<path d="M -46 0 Q -50 -104 0 -104 Q 50 -104 46 0 Z" fill="${col}"/><circle cx="0" cy="-150" r="44" fill="${col}"/><circle cx="-15" cy="-154" r="5" fill="#fff"/><circle cx="15" cy="-154" r="5" fill="#fff"/><path d="M -12 -136 Q 0 -126 12 -136" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
// かんたんな顔（中心 0,0）
const faceI = (r = 90, hair = '#4b3226', baby = false) => `<circle r="${r}" fill="${HD.skin}"/>` + (baby ? `<path d="M ${-r * 0.1} ${-r * 0.98} Q ${r * 0.1} ${-r * 1.3} ${r * 0.34} ${-r * 1.12} Q ${r * 0.14} ${-r * 1.1} ${r * 0.16} ${-r * 0.96} Z" fill="${hair}"/>` : `<path d="M ${-r * 0.98} ${-r * 0.1} Q ${-r} ${-r * 1.05} 0 ${-r * 1.06} Q ${r} ${-r * 1.05} ${r * 0.98} ${-r * 0.1} Q ${r * 0.5} ${-r * 0.62} 0 ${-r * 0.6} Q ${-r * 0.5} ${-r * 0.62} ${-r * 0.98} ${-r * 0.1} Z" fill="${hair}"/>`) +
  `<circle cx="${-r * 0.55}" cy="${r * 0.35}" r="${r * 0.15}" fill="${HD.cheek}" opacity="0.7"/><circle cx="${r * 0.55}" cy="${r * 0.35}" r="${r * 0.15}" fill="${HD.cheek}" opacity="0.7"/>` +
  [-1, 1].map(sd => `<ellipse cx="${sd * r * 0.36}" cy="${r * 0.08}" rx="${r * 0.1}" ry="${r * 0.13}" fill="#3a2a22"/>`).join('') +
  `<path d="M ${-r * 0.16} ${r * 0.44} Q 0 ${r * 0.58} ${r * 0.16} ${r * 0.44}" fill="none" stroke="#3a2a22" stroke-width="${r * 0.06}" stroke-linecap="round"/>`;
// サルの仲間の顔（中心 0,0、半径 およそ60）
const apeI = (fur = '#8a5a3a', skin = '#e8c9a8') => `<circle cx="-58" cy="-6" r="20" fill="${fur}"/><circle cx="58" cy="-6" r="20" fill="${fur}"/><circle cx="-58" cy="-6" r="10" fill="${skin}"/><circle cx="58" cy="-6" r="10" fill="${skin}"/><circle r="58" fill="${fur}"/><path d="M -40 -8 Q -40 -36 -16 -34 Q 0 -30 16 -34 Q 40 -36 40 -8 Q 46 44 0 46 Q -46 44 -40 -8 Z" fill="${skin}"/><circle cx="-17" cy="-10" r="7" fill="#3a2a22"/><circle cx="17" cy="-10" r="7" fill="#3a2a22"/><ellipse cx="-5" cy="10" rx="3" ry="4" fill="#3a2a22"/><ellipse cx="5" cy="10" rx="3" ry="4" fill="#3a2a22"/><path d="M -14 26 Q 0 36 14 26" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>`;
// 脳を上から見たところ（中心 0,0、前が上）。左右の色を変えられる
function brainTop(colL, colR, s = 1) {
  const half = (sd, col) => { let b = `<path d="M ${sd * 5} -112 C ${sd * 70} -122 ${sd * 108} -70 ${sd * 106} 0 C ${sd * 108} 70 ${sd * 70} 120 ${sd * 5} 112 Z" fill="${col}" stroke="${mix(col, '#000000', 0.22)}" stroke-width="6" stroke-linejoin="round"/>`;
    [[30, -70, 40, 10], [22, -20, 56, -8], [28, 30, 50, 14], [24, 76, 36, -6]].forEach(([x, y, dx, dy]) => { b += `<path d="M ${sd * x} ${y} q ${sd * dx * 0.5} ${dy - 18} ${sd * dx} ${dy}" fill="none" stroke="${mix(col, '#000000', 0.22)}" stroke-width="5" stroke-linecap="round"/>`; }); return b; };
  return `<g transform="scale(${s})">${half(-1, colL)}${half(1, colR)}</g>`;
}
// 10このつぶ（n こが右ききの色）
const dots10 = (n, r = 12, gap = 30) => Array.from({ length: 10 }, (_, i) => `<circle cx="${(i - 4.5) * gap}" cy="0" r="${r}" fill="${i < n ? HD.R : HD.L}"/>`).join('');
// 横に歩く人（右向き。足もと 0,0）
function walkerI(t) {
  const a = Math.sin(t * 6) * 28;
  return `<line x1="0" y1="-96" x2="${Math.sin(-a * Math.PI / 180) * 80}" y2="${-96 + Math.cos(a * Math.PI / 180) * 96 - 8}" stroke="${C.blueUi}" stroke-width="20" stroke-linecap="round"/><line x1="0" y1="-96" x2="${Math.sin(a * Math.PI / 180) * 80}" y2="${-96 + Math.cos(a * Math.PI / 180) * 96 - 8}" stroke="${mix(C.blueUi, '#000000', 0.2)}" stroke-width="20" stroke-linecap="round"/>` +
    `<rect x="-24" y="-200" width="48" height="116" rx="24" fill="${C.redUi}"/><line x1="0" y1="-180" x2="${Math.sin(a * Math.PI / 180) * 56}" y2="${-180 + Math.cos(a * Math.PI / 180) * 70}" stroke="${HD.skin}" stroke-width="16" stroke-linecap="round"/>` +
    `<circle cx="4" cy="-240" r="40" fill="${HD.skin}"/><path d="M -36 -244 Q -38 -284 4 -282 Q 40 -282 42 -256 Q 10 -262 -10 -246 Q -22 -236 -36 -244 Z" fill="#4b3226"/><circle cx="44" cy="-236" r="8" fill="${HD.skin}"/><circle cx="22" cy="-244" r="5" fill="#3a2a22"/><path d="M 16 -222 Q 26 -216 34 -222" fill="none" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>`;
}

// 1. つかみ：えんぴつやスプーンを持つ手
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = paperBg();
    const L0 = cueE(0) - cue(0), L1 = cueE(1) - cue(1);
    const LX = 400, RX = 1520, HY = 480;
    const hl = prog(t, cue(1) + L1 * 0.15, 0.5), hs = prog(t, cue(1) + L1 * 0.68, 0.5);
    out += pop(handI(-1, HD.skin, mix(HD.skinL, HD.L, hs)), t, 0.2, LX, HY, { d: 0.5, s: 1.05 });
    out += pop(handI(1, HD.skin, mix(HD.skinL, HD.R, hl)), t, 0.4, RX, HY, { d: 0.5, s: 1.05 + 0.08 * hl });
    out += pop(text(0, 0, 'ひだりて', { size: 56, w: 900, fill: HD.L }), t, 0.5, LX, HY + 250);
    out += pop(text(0, 0, 'みぎて', { size: 56, w: 900, fill: HD.R }), t, 0.7, RX, HY + 250);
    // えんぴつとスプーン：まん中に出て、右手のほうへ
    const mv = eio(prog(t, cue(1) + L1 * 0.1, 0.9));
    out += pop(pencilI(), t, cue(0) + 0.1, lerp(860, RX - 60, mv), lerp(430, HY - 150, mv), { s: lerp(1.2, 0.9, mv) });
    out += pop(spoonI(), t, cue(0) + L0 * 0.25, lerp(1060, RX + 80, mv), lerp(440, HY - 150, mv), { s: lerp(1.2, 0.9, mv) });
    out += pop(text(0, 0, 'どっちの てで もつ？', { size: 60, w: 900 }), t, cue(0) + L0 * 0.5, 960, 210, { end: cue(1) + 0.2 });
    out += pop(badge('みぎての ひとが ほとんど', { fill: HD.R, size: 50, pad: 44 }), t, cue(1) + L1 * 0.2, 1340, 150);
    out += pop(badge('ひだりての ひとは すこし', { fill: HD.L, size: 44 }), t, cue(1) + L1 * 0.7, 440, 160);
    out += kidShow('B', t, 900, 840, { s: 0.5, start: cue(2) - 0.6, n: 0, side: 'right' });
    out += pop(text(0, 0, '？', { size: 240, w: 900, fill: C.ochre }), t, cue(3) + 0.4, 960, 400);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      const T = (y, inner, st2) => g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st2, 0.4), s: lerp(0.94, 1, eo(prog(t, st2, 0.6))) });
      out += T(400, `どうして <tspan fill="${HD.R}">みぎきき</tspan>の ひとが`, t0 + 0.6);
      out += T(570, `こんなに おおいの？`, t0 + 1.1);
      out += pop(g(handI(-1), { x: -120, s: 0.42 }) + g(handI(1, HD.skin, HD.R), { x: 120, s: 0.5 }), t, t0 + 1.8, 960, 790);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'みぎききの ひとは どれくらい？', { size: 64, w: 900 }), t, 0.3, 820, 215);
    const opts = [['①', '10にんの うち 9にん', 9], ['②', '10にんの うち 5にん', 5], ['③', '10にん みんな', 10]];
    const cur = curLine();
    opts.forEach(([n, s, k], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }) + g(dots10(k), { x: 390 }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(g(`<circle r="14" fill="${HD.R}"/>` + text(26, 2, 'みぎきき', { size: 36, w: 900, anchor: 'start', fill: HD.R }) + `<circle cx="230" r="14" fill="${HD.L}"/>` + text(256, 2, 'ひだりきき', { size: 36, w: 900, anchor: 'start', fill: HD.L })), t, cue(1) - 0.2, 1080, 284);
    out += pop(`<g transform="scale(0.8)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1710, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1640, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 10人に9人が右きき
SCENES.push({
  id: 'ratio',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    const X0 = 285, GAP = 150, PY = 420;
    for (let i = 0; i < 10; i++) {
      const ck = prog(t, cue(1) + L(1) * 0.12 + (i < 9 ? i * 0.12 : L(1) * 0.45), 0.3);
      out += pop(personI(mix(HD.gray, i < 9 ? HD.R : HD.L, ck)), t, cue(0) + 0.1 + i * 0.1, X0 + i * GAP, PY, { s: 0.9, d: 0.4 });
    }
    out += pop(text(0, 0, 'せかいの ひとの およそ 9わりが みぎきき', { size: 54, w: 900 }), t, cue(0) + L(0) * 0.4, 960, 180);
    const b1 = prog(t, cue(1) + L(1) * 0.3, 0.4), b2 = prog(t, cue(1) + L(1) * 0.6, 0.4);
    out += g(`<path d="M ${X0 - 50} ${PY + 24} v 16 H ${X0 + 8 * GAP + 50} v -16" fill="none" stroke="${HD.R}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + text(X0 + 4 * GAP, PY + 84, 'みぎきき 9にん', { size: 50, w: 900, fill: HD.R }), { o: b1 });
    out += g(`<path d="M ${X0 + 9 * GAP - 50} ${PY + 24} v 16 h 100 v -16" fill="none" stroke="${HD.L}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + text(X0 + 9 * GAP - 10, PY + 84, 'ひだりきき 1にん', { size: 44, w: 900, fill: HD.L }), { o: b2 });
    // 200万人以上の調査
    const cO = prog(t, cue(2) - 0.1, 0.4);
    if (cO > 0) {
      const bw = 1300, bk = eo(prog(t, cue(2) + L(2) * 0.55, 1.0));
      let c = text(0, -70, '200まんにんより おおくの ひとの ちょうさ（2020ねん）', { size: 42, w: 900 });
      c += `<rect x="${-bw / 2}" y="-30" width="${bw}" height="60" rx="18" fill="${HD.R}"/><rect x="${bw / 2 - bw * 0.106 * bk}" y="-30" width="${bw * 0.106 * bk}" height="60" rx="18" fill="${HD.L}"/>`;
      c += g(text(bw / 2, 78, 'ひだりきき やく 10.6パーセント', { size: 48, w: 900, fill: HD.L, anchor: 'end' }), { o: prog(t, cue(2) + L(2) * 0.6, 0.4) });
      out += g(c, { x: 960, y: 690, o: cO });
    }
    return out;
  },
});

// 4. 右手は、脳の左がわが動かす（上から見た図。前が上）
SCENES.push({
  id: 'brain',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    const X = 800, Y = 470;
    const cL = prog(t, cue(2) + L(2) * 0.02, 0.5), cR = prog(t, cue(2) + L(2) * 0.5, 0.5);
    const crossK = eo(prog(t, cue(1) + L(1) * 0.3, 1.2));
    let f = '';
    // うで・手・かた
    [-1, 1].forEach(sd => {
      const col = sd === 1 ? mix(HD.skinL, HD.R, cL) : mix(HD.skinL, HD.L, cR);
      f += `<path d="M ${sd * 250} 60 Q ${sd * 390} 40 ${sd * 400} -150" fill="none" stroke="${HD.skinL}" stroke-width="74" stroke-linecap="round"/><path d="M ${sd * 250} 60 Q ${sd * 390} 40 ${sd * 400} -150" fill="none" stroke="${HD.skin}" stroke-width="60" stroke-linecap="round"/>`;
      f += g(handI(sd, HD.skin, col), { x: sd * 400, y: -250, s: 0.5 });
    });
    f += `<ellipse cx="0" cy="70" rx="300" ry="100" fill="${C.redUi}"/>`;
    f += `<circle cx="-158" cy="0" r="26" fill="${HD.skin}"/><circle cx="158" cy="0" r="26" fill="${HD.skin}"/><path d="M -22 -150 Q 0 -196 22 -150 Z" fill="${HD.skin}"/><circle r="160" fill="${HD.skin}" filter="url(#shadow)"/>`;
    f += g(brainTop(mix(HD.brain, HD.R, cL * 0.85), mix(HD.brain, HD.L, cR * 0.85), 1.15), { o: prog(t, cue(0) + L(0) * 0.4, 0.5) });
    // 入れかわってつながる線
    if (crossK > 0) {
      const P = sd => `M ${-sd * 60} 20 C ${-sd * 60} 150 ${sd * 40} 90 ${sd * 250} 70 Q ${sd * 396} 44 ${sd * 400} -170`;
      [[1, HD.R, cL], [-1, HD.L, cR]].forEach(([sd, col, hi]) => {
        f += `<path d="${P(sd)}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="${100 * crossK} 100" opacity="0.9"/><path d="${P(sd)}" fill="none" stroke="${col}" stroke-width="${8 + 4 * hi}" stroke-linecap="round" pathLength="100" stroke-dasharray="${100 * crossK} 100"/>`;
        if (hi > 0.5) f += `<path d="${P(sd)}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="6 94" stroke-dashoffset="${-((t * 60) % 100)}" opacity="0.95"/>`;
      });
    }
    out += pop(f, t, 0.2, X, Y, { d: 0.5 });
    out += pop(text(0, 0, 'うえから みた ところ', { size: 38, w: 700, fill: C.muted }), t, 0.6, X, Y + 220);
    out += pop(badge('ひだりて', { fill: HD.L, size: 44 }), t, 0.7, X - 590, Y - 250);
    out += pop(badge('みぎて', { fill: HD.R, size: 44 }), t, 0.8, X + 400, Y - 400);
    out += pop(text(0, 0, 'どこが うごかす？', { size: 56, w: 900 }), t, cue(0) + L(0) * 0.3, 1580, 370, { end: cue(1) + 0.2 });
    out += pop(badge('さゆうが いれかわって つながる', { fill: C.accent, size: 40 }), t, cue(1) + L(1) * 0.5, 1540, 610, { end: cue(2) + 0.2 });
    out += pop(`<circle cx="-250" r="22" fill="${HD.R}"/>` + text(-210, 2, 'のうの ひだりがわ → みぎて', { size: 42, w: 900, anchor: 'start', fill: HD.R }), t, cue(2) + L(2) * 0.1, 1520, 350);
    out += pop(`<circle cx="-250" r="22" fill="${HD.L}"/>` + text(-210, 2, 'のうの みぎがわ → ひだりて', { size: 42, w: 900, anchor: 'start', fill: HD.L }), t, cue(2) + L(2) * 0.55, 1520, 440);
    out += kidShow('S', t, 1720, 840, { s: 0.5, start: cue(3) - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 5. 遺伝で決まるのは、およそ4分の1
SCENES.push({
  id: 'genes',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    // 親と子
    const aO = win(t, cue(0), cue(1) - 0.1, 0.4);
    if (aO > 0) {
      let a = pop(personI(HD.R), t, cue(0) + 0.1, 760, 600, { s: 1.5 }) + pop(personI(HD.L), t, cue(0) + 0.3, 1000, 600, { s: 1.5 });
      a += pop(personI(HD.gray), t, cue(0) + L(0) * 0.35, 1250, 600, { s: 0.95 });
      a += pop(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), t, cue(0) + L(0) * 0.55, 1250, 330);
      a += pop(text(0, 0, 'おやから うけつぐ？', { size: 56, w: 900 }), t, cue(0) + L(0) * 0.3, 960, 190);
      out += g(a, { o: aO });
    }
    // ふたご
    const bO = prog(t, cue(1) - 0.1, 0.4);
    if (bO > 0) {
      let b = '';
      for (let i = 0; i < 12; i++) { const x = 180 + (i % 4) * 190, y = 330 + Math.floor(i / 4) * 170, c = ['#7fb7a3', '#c59bd6', '#e3a35a', '#7aa8d8'][i % 4]; b += pop(g(personI(c), { x: -30, s: 0.62 }) + g(personI(c), { x: 30, s: 0.62 }), t, cue(1) + 0.1 + i * 0.07, x, y, { d: 0.35 }); }
      b += pop(text(0, 0, 'ふたごの かぞく', { size: 50, w: 900 }), t, cue(1) + L(1) * 0.15, 465, 170);
      b += pop(badge('2まん5せんくみより おおく しらべた', { fill: C.blueUi, size: 40 }), t, cue(1) + L(1) * 0.45, 465, 740);
      // 円グラフ
      const PX = 1380, PY = 440, R = 230, pk = eo(prog(t, cue(2) + 0.2, 0.9)), a1 = -Math.PI / 2 + Math.PI / 2 * pk;
      let p = `<circle r="${R + 14}" fill="#fff" filter="url(#shadow)"/><circle r="${R}" fill="${mix('#e9e2d2', '#8fc7a6', prog(t, cue(3) + 0.2, 0.5))}"/>`;
      if (pk > 0) p += `<path d="M 0 0 L 0 ${-R} A ${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z" fill="${C.ochre}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`;
      p += g(text(R * 0.42, -R * 0.42, 'いでん', { size: 44, w: 900, fill: '#fff' }), { o: prog(t, cue(2) + 0.9, 0.3) });
      p += g(text(-30, 60, 'そだちや', { size: 46, w: 900 }) + text(-30, 122, 'たいけんなど', { size: 46, w: 900 }), { o: prog(t, cue(3) + 0.3, 0.4) });
      b += pop(p, t, cue(2) - 0.1, PX, PY, { d: 0.5 });
      b += pop(badge('いでんは やく 4ぶんの1', { fill: C.ochre, size: 46 }), t, cue(2) + L(2) * 0.45, PX, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 小さいころに、好きな手が決まってくる
SCENES.push({
  id: 'age',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    out += pop(text(0, 0, 'すきな てが ある こ', { size: 60, w: 900 }), t, cue(0) + 0.2, 640, 190);
    out += pop(badge('おなじ こども 38にんを おいかけた', { fill: C.blueUi, size: 38 }), t, cue(1) + L(1) * 0.05, 1460, 190);
    const BX = 620, BW = 900;
    const row = (y, face, lab, pct, st, col) => {
      const k = eo(prog(t, st, 1.2));
      let r = pop(face, t, cue(0) + 0.4 + (y > 500 ? 0.3 : 0), 240, y) + pop(text(0, 0, lab, { size: 44, w: 900 }), t, cue(0) + 0.6 + (y > 500 ? 0.3 : 0), 240, y + 146);
      const bo = prog(t, st - 0.3, 0.3);
      r += g(`<rect x="${BX}" y="${y - 40}" width="${BW}" height="80" rx="22" fill="#ebe4d4"/><rect x="${BX}" y="${y - 40}" width="${Math.max(BW * pct / 100 * k, 1)}" height="80" rx="22" fill="${col}"/>` + text(BX + BW * pct / 100 * k + (pct > 80 ? -30 : 30), y + 2, Math.round(pct * k) + 'パーセント', { size: 54, w: 900, anchor: pct > 80 ? 'end' : 'start', fill: pct > 80 ? '#fff' : C.ink }), { o: bo });
      return r;
    };
    out += row(340, g(faceI(84, '#4b3226', true)) + g(handI(1), { x: 96, y: 50, s: 0.22, r: 20 }), '6〜14かげつ', 39, cue(1) + L(1) * 0.7, '#e3a35a');
    out += row(640, g(faceI(96)) + g(handI(1, HD.skin, HD.R), { x: 108, y: 56, s: 0.26, r: 20 }), '1さいはん〜2さい', 97, cue(2) + L(2) * 0.45, '#5fae7a');
    return out;
  },
});

// 7. サルの仲間41種とくらべる
SCENES.push({
  id: 'primates',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    // A 41種
    const aO = win(t, cue(0), cue(2) - 0.2, 0.4);
    if (aO > 0) {
      const furs = [['#8a5a3a', '#e8c9a8'], ['#4a4a4f', '#8d8d94'], ['#c98a3c', '#f3dcb8'], ['#6b4a3a', '#e2b596'], ['#9a9a9a', '#f0e2d0'], ['#b5651d', '#f3d2a8'], ['#5a3a2a', '#d9b08a']];
      let a = '';
      furs.forEach(([f, s], i) => { a += pop(apeI(f, s), t, cue(0) + L(0) * 0.3 + i * 0.12, 300 + i * 170, 260, { s: 0.95, d: 0.4 }); });
      a += pop(g(faceI(58)), t, cue(0) + L(0) * 0.3 + 0.9, 300 + 7 * 170, 260);
      a += pop(text(0, 0, '…', { size: 80, w: 900, fill: C.muted }), t, cue(0) + L(0) * 0.3 + 1.0, 1640, 250);
      a += pop(badge('ヒトを ふくむ サルの なかま 41しゅ', { fill: C.accent, size: 46 }), t, cue(0) + L(0) * 0.65, 960, 400);
      // つつのテスト
      const tO = prog(t, cue(1) - 0.1, 0.4);
      if (tO > 0) {
        let c = card(1100, 310);
        c += `<rect x="-330" y="-90" width="420" height="110" rx="55" fill="#dfeef5" stroke="#8fb3c6" stroke-width="8"/><ellipse cx="90" cy="-35" rx="20" ry="55" fill="#c5dfea" stroke="#8fb3c6" stroke-width="8"/>`;
        [[-250, -30], [-200, -44], [-170, -18]].forEach(([x, y]) => { c += `<circle cx="${x}" cy="${y}" r="20" fill="#e9a03c" stroke="#b9741c" stroke-width="4"/>`; });
        const rk = 0.5 + 0.5 * Math.sin((t - cue(1)) * 2.4);
        c += `<g transform="translate(${lerp(330, 130, rk)} -35)"><rect x="-20" y="-28" width="240" height="56" rx="28" fill="#8a5a3a"/><rect x="-110" y="-12" width="120" height="24" rx="12" fill="#8a5a3a"/></g>`;
        c += text(0, 92, 'つつの たべものを どっちの てで かきだす？', { size: 42, w: 900 });
        a += g(c, { x: 960, y: 650, o: tO });
      }
      out += g(a, { o: aO });
    }
    // B ひだりより ←→ みぎより
    const bO = prog(t, cue(2) - 0.1, 0.4);
    if (bO > 0) {
      const AY = 450, X1 = 260, X2 = 1660;
      let b = `<line x1="${X1}" y1="${AY}" x2="${X2}" y2="${AY}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path d="M ${X1 + 26} ${AY - 20} L ${X1} ${AY} L ${X1 + 26} ${AY + 20} M ${X2 - 26} ${AY - 20} L ${X2} ${AY} L ${X2 - 26} ${AY + 20}" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += `<line x1="960" y1="${AY - 26}" x2="960" y2="${AY + 26}" stroke="${C.ink}" stroke-width="6"/>` + text(960, AY + 64, 'まんなか', { size: 36, w: 700, fill: C.muted });
      b += text(X1 + 20, AY + 64, 'ひだりより', { size: 44, w: 900, fill: HD.L, anchor: 'start' }) + text(X2 - 20, AY + 64, 'みぎより', { size: 44, w: 900, fill: HD.R, anchor: 'end' });
      const mark = (x, icon, lab, st, big) => { const k = eo(prog(t, st, 0.9)), xx = lerp(960, x, k); return pop(`<line x1="0" y1="${big ? 86 : 70}" x2="0" y2="${AY - (AY - 150)}" stroke="${C.ink}" stroke-width="0"/>` + icon + text(0, big ? -110 : -88, lab, { size: big ? 48 : 38, w: 900, fill: big ? HD.R : C.ink }) + `<path d="M -14 ${big ? 92 : 72} L 0 ${big ? 112 : 92} L 14 ${big ? 92 : 72} Z" fill="${big ? HD.R : C.ink}"/>`, t, st - 0.1, xx, AY - (big ? 130 : 110), { d: 0.4 }); };
      b += mark(1050, g(apeI('#5a3a2a', '#d9b08a'), { s: 0.9 }), 'チンパンジー', cue(2) + L(2) * 0.05, false);
      b += mark(1290, g(apeI('#4a4a4f', '#8d8d94'), { s: 0.9 }), 'ゴリラ', cue(2) + L(2) * 0.18, false);
      b += mark(1560, g(faceI(78)), 'ヒト', cue(2) + L(2) * 0.55, true);
      b += pop(badge('ヒトほど みぎに かたよった なかまは いない', { fill: HD.R, size: 44 }), t, cue(2) + L(2) * 0.7, 700, 165);
      out += g(b, { o: bO });
    }
    out += kidShow('K', t, 1500, 960, { s: 0.75, start: cue(3) - 0.1, n: 0, side: 'left' });
    return out;
  },
});

// 8. 2本の足と大きな脳。でも、まだ全部はわかっていない
SCENES.push({
  id: 'why',
  draw(t) {
    let out = paperBg() + topBadge();
    const L = k => cueE(k) - cue(k);
    out += pop(badge('けんきゅうチームの かんがえ', { fill: C.blueUi, size: 48, pad: 44 }), t, cue(0) + 0.2, 820, 170);
    out += pop(text(0, 0, 'どうして みぎききが おおい？', { size: 64, w: 900 }), t, cue(0) + L(0) * 0.35, 960, 460, { end: cue(1) - 0.1 });
    const CY = 480, c1 = prog(t, cue(1) + L(1) * 0.03, 0.4), c2 = prog(t, cue(1) + L(1) * 0.42, 0.4);
    if (c1 > 0) {
      let c = `<clipPath id="wc"><rect x="-280" y="-210" width="560" height="330" rx="24"/></clipPath>` + card(600, 500) + `<g clip-path="url(#wc)"><rect x="-280" y="-210" width="560" height="330" fill="#dff0e6"/><rect x="-280" y="80" width="560" height="40" fill="#8fc78a"/>`;
      c += g(walkerI(t), { x: -310 + ((t - cue(1) + 6) * 34) % 620, y: 84, s: 0.95 }) + `</g>` + text(0, 180, '2ほんの あしで あるく', { size: 46, w: 900 });
      out += g(c, { x: 480, y: CY, o: c1, s: lerp(0.95, 1, eo(c1)) });
    }
    if (c2 > 0) {
      const gk = eo(prog(t, cue(1) + L(1) * 0.5, 1.4));
      let c = card(600, 500) + `<rect x="-280" y="-210" width="560" height="330" rx="24" fill="#fdeef0"/>`;
      c += g(brainTop(HD.brain, HD.brain, lerp(0.55, 1.2, gk)), { y: -45 }) + text(0, 180, 'のうが おおきく なった', { size: 46, w: 900 });
      out += g(c, { x: 1160, y: CY, o: c2, s: lerp(0.95, 1, eo(c2)) });
    }
    out += pop(text(0, 0, '＋', { size: 110, w: 900, fill: C.ochre }), t, cue(1) + L(1) * 0.42, 820, CY - 20);
    const rk = prog(t, cue(1) + L(1) * 0.7, 0.4);
    if (rk > 0) {
      out += g(`<path d="M 1480 ${CY} H 1560 M 1534 ${CY - 28} L 1562 ${CY} L 1534 ${CY + 28}" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + g(handI(1, HD.skin, HD.R), { x: 1720, y: CY - 60, s: 0.6 }) + text(1720, CY + 140, 'みぎききが', { size: 44, w: 900, fill: HD.R }) + text(1720, CY + 196, 'おおい？', { size: 44, w: 900, fill: HD.R }), { o: rk });
    }
    out += pop(badge('でも、まだ ぜんぶは わかっていない', { fill: C.redUi, size: 50, pad: 44 }), t, cue(2) + L(2) * 0.3, 820, 790);
    return out;
  },
});

// 9. 正解と、みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, '10にんの うち 9にん', { size: 60, w: 900, anchor: 'start' }) + g(dots10(9, 14, 34), { x: 400 }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['のうと ては はんたいに つながる', C.accent], ['いでんは やく 4ぶんの1', C.ochre], ['りゆうは まだ ぜんぶは わからない', C.redUi]], t, 960, 660, { start: 2.6, step: 0.9, size: 34, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const ball = `<circle r="42" fill="${C.red}" stroke="#fff" stroke-width="6"/><path d="M -30 -6 Q 0 -30 30 -6" fill="none" stroke="#fff" stroke-width="5"/>`;
      const tbl = `<rect x="-42" y="-36" width="84" height="72" rx="8" fill="#fff" stroke="${C.ink}" stroke-width="5"/><path d="M -42 -12 H 42 M -42 12 H 42 M -14 -36 V 36 M 14 -36 V 36" stroke="${C.ink}" stroke-width="4"/>`;
      const items = [
        [ball, 'ボール・スプーン・はさみ・はみがき', C.ink],
        [tbl, 'かぞくで どっちの てか ひょうに しよう', C.ink],
        [okMark(42), 'みぎてでも ひだりてでも どっちでも いい', C.ink],
        [okMark(42), 'ひだりききは まちがいじゃ ない', C.accent],
        [warnIcon(0.9), 'はさみは おとなと いっしょに', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(80, 2, s, { size: 42, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 220, 320 + i * 110);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1640, 270, { s: 0.6 });
      // 家族の表
      const TX = 1500, TY = 580, st = cue(2) + 0.2;
      let tb = `<rect x="-250" y="-200" width="500" height="400" rx="24" fill="#fff" filter="url(#shadow)"/>`;
      ['#4b3226', '#7a5a3a', '#2f2f35'].forEach((h, j) => { tb += g(faceI(30, h), { x: -40 + j * 100, y: -150 }); });
      ['ボール', 'スプーン', 'はさみ', 'はブラシ'].forEach((s, i) => {
        const y = -80 + i * 68;
        tb += `<line x1="-230" y1="${y - 34}" x2="230" y2="${y - 34}" stroke="${C.line}" stroke-width="4"/>` + text(-225, y + 2, s, { size: 32, w: 900, anchor: 'start' });
        [0, 1, 2].forEach(j => { const k = prog(t, st + 0.5 + (i * 3 + j) * 0.3, 0.3), left = j === 1 || (j === 2 && i === 0); if (k > 0) tb += g(`<circle r="20" fill="${left ? HD.L : HD.R}"/>` + text(0, 2, left ? 'ひ' : 'み', { size: 24, w: 900, fill: '#fff' }), { x: -40 + j * 100, y, s: Math.max(back(k), 0.001) }); });
      });
      b += pop(tb, t, st, TX, TY);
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「みぎきき」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
