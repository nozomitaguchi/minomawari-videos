// みのまわり図鑑 動画「消防車は、どうして赤いの？」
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
const TOPIC = 'しょうぼうしゃ';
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
// ---------- よく使う道具 ----------
const f1 = v => Math.round(v * 10) / 10;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const paperBg = (c = C.paper) => `<rect width="1920" height="1080" fill="${c}"/>`;
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
// 白い下じきつきの文字
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return ''; const w = tw(str, size, 900) + 40;
  return g(`<rect x="${-w / 2}" y="${-size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.5}" fill="${fill}" opacity="0.94"/>` + ctext(0, 2, str, { size, w: 900, fill: col }), { x, y, o });
};
// 絵の (x, y) を指す線と、(bx, by) に置く名前
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => o <= 0 ? '' :
  g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="12" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="4"/>`, { o }) + lab(bx, by, str, o, { col, size });
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const arrowR = (len = 90, col = C.ochre) => `<path d="M ${-len / 2} 0 L ${len / 2 - 6} 0 M ${len / 2 - 30} -24 L ${len / 2} 0 L ${len / 2 - 30} 24" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
// 0→1 に d 秒かけて上がる坂を a から t まで足しあわせたもの（進んだ道のりに使う）
const rampI = (t, a, d) => t <= a ? 0 : t < a + d ? (t - a) * (t - a) / (2 * d) : t - a - d / 2;
// 予想の3択
function guessScene(t, title, OPTS, kid) {
  let out = paperBg() + topBadge();
  out += pop(text(0, 0, title, { size: fit(title, 1300, 84, 900), w: 900 }), t, 0.3, 900, 210);
  const cur = curLine(), sz = Math.min(...OPTS.map(o => fit(o[1], 1010, 54)));
  OPTS.forEach(([n, s], i) => {
    const on = cur === i + 1;
    out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
      `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
      text(-430, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
  });
  out += pop(`<g transform="scale(0.72)">${kid === 'B' ? brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] }) : sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
  const c0 = cueE(3) + 0.3;
  [3, 2, 1].forEach((n, i) => {
    const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
    if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1700, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
  });
  return out;
}
// 正解のカード（n: 0〜2 が正解の番号）。丸は番号の丸の中心に合わせる
function answerCard(t, OPTS, n, chips, { chipSize = 42 } = {}) {
  const s = OPTS[n][1], CX = 960, CY = 420, NX = -540;
  let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${[C.blueUi, C.accent, C.redUi][n]}"/>` + text(NX, 3, OPTS[n][0], { size: 56, w: 900, fill: '#fff' }) +
    text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
  const ring = prog(t, 1.2, 0.5);
  a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
  a += chipsRow(chips, t, 960, 660, { start: 2.4, step: 0.9, size: chipSize });
  return a;
}
// おわりの場面
function endScene(t, pg) {
  const D = sceneDur(NOW.i);
  let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
  out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
  out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
  out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
  const p2 = 'くわしくは サイトの「' + pg + '」へ';
  out += g(text(0, 0, p2, { size: fit(p2, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
  const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
  out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
  out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
  out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
  const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
  out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
  out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
  return out;
}
// 題名の場面（つかみの終わりにかぶせる）
function titleCard(t, t0, line1, line2, icon = '') {
  const tk = prog(t, t0, 0.6); if (tk <= 0) return '';
  let out = `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
  out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
  const T = (inner, size) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`;
  out += g(T(line1[0], line1[1]), { x: 960, y: 440, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
  out += g(T(line2[0], line2[1]), { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
  if (icon) out += pop(icon, t, t0 + 1.8, 960, 830);
  return out;
}
// みのまわり図鑑 動画「消防車は、どうして赤いの？」
// 絵のきまり：車はみんな右向き（右へ走る）。
const FT = { red: '#e23d28', redD: '#b32a1b', lime: '#cfe23a', silver: '#d9dee3', silverD: '#a9b2ba', tire: '#2b2f33', glass: '#bfe0f2', brass: '#d9a441', sea: '#4f9fd6', seaD: '#3b83ba', road: '#8d9299' };
const OPTS = [['①', 'あかい ペンキが、いちばん やすかったから'], ['②', 'がいこくから きた しょうぼうしゃが あかかったから'], ['③', 'しょうぼうしさんが、あかを すきだったから']];

// ---------- 小さな絵 ----------
const skyBg = (id, top = '#8fcdf2', bot = '#e9f6fc') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
const cloudG = (s = 1, col = '#fff') => `<g transform="scale(${s})"><ellipse cx="0" cy="0" rx="120" ry="44" fill="${col}"/><circle cx="-46" cy="-24" r="46" fill="${col}"/><circle cx="20" cy="-40" r="58" fill="${col}"/><circle cx="72" cy="-14" r="38" fill="${col}"/></g>`;
const wheel = (x, y, r, t = 0, spin = 0) => `<g transform="translate(${x} ${y}) rotate(${f1(spin)})"><circle r="${r}" fill="${FT.tire}"/><circle r="${f1(r * 0.52)}" fill="${FT.silver}"/><circle r="${f1(r * 0.16)}" fill="${FT.silverD}"/>${[0, 1, 2, 3].map(i => `<circle cx="${f1(Math.cos(i * 1.571) * r * 0.34)}" cy="${f1(Math.sin(i * 1.571) * r * 0.34)}" r="${f1(r * 0.07)}" fill="${FT.silverD}"/>`).join('')}</g>`;
// 消防車（足もとのまん中が原点、右向き、幅 約530・高さ 約235）。lamp 0〜1 で赤いランプが光る
function fireTruck(col = FT.red, { lamp = 0, spin = 0, dim = 0 } = {}) {
  const c = dim ? mix(col, '#1a1f33', dim) : col, cd = mix(c, '#000000', 0.22), sv = dim ? mix(FT.silver, '#1a1f33', dim * 0.8) : FT.silver, svd = dim ? mix(FT.silverD, '#1a1f33', dim * 0.8) : FT.silverD, wh = dim ? mix('#ffffff', '#1a1f33', dim * 0.8) : '#ffffff';
  let o = `<rect x="-250" y="-218" width="400" height="18" rx="6" fill="${sv}"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="${-236 + i * 33}" y1="-218" x2="${-236 + i * 33}" y2="-200" stroke="${svd}" stroke-width="5"/>`).join('');
  o += `<rect x="-262" y="-196" width="376" height="150" rx="14" fill="${c}"/>`;
  o += `<path d="M 108 -46 L 108 -200 Q 108 -212 120 -212 L 200 -212 Q 222 -212 236 -182 L 258 -122 Q 264 -110 264 -96 L 264 -46 Z" fill="${c}"/>`;
  o += `<path d="M 150 -192 L 198 -192 Q 212 -192 220 -172 L 238 -128 L 150 -128 Z" fill="${dim ? mix(FT.glass, '#1a1f33', dim * 0.7) : FT.glass}"/>`;
  [-236, -138, -40].forEach(x => { o += `<rect x="${x}" y="-176" width="84" height="70" rx="6" fill="${sv}"/><path d="M ${x + 6} -158 h 72 M ${x + 6} -141 h 72 M ${x + 6} -124 h 72" stroke="${svd}" stroke-width="4"/>`; });
  o += `<rect x="-262" y="-96" width="526" height="13" fill="${wh}"/><rect x="-262" y="-60" width="526" height="14" fill="${cd}"/>`;
  o += `<rect x="252" y="-72" width="22" height="26" rx="5" fill="${svd}"/><circle cx="256" cy="-104" r="9" fill="#ffe27a"/><circle cx="128" cy="-112" r="13" fill="${FT.brass}" opacity="${dim ? 0.5 : 1}"/>`;
  o += `<rect x="150" y="-232" width="50" height="22" rx="8" fill="${mix('#8f1d12', '#ff3b2a', lamp)}"/>` + (lamp > 0.05 ? `<circle cx="175" cy="-222" r="60" fill="#ff5a3c" opacity="${f1(0.55 * lamp)}" filter="url(#soft)"/>` : '');
  o += wheel(-160, -40, 44, 0, spin) + wheel(172, -40, 44, 0, spin);
  return o;
}
// 救急車（白、横に赤い線、右向き）
function ambulance({ lamp = 0 } = {}) {
  let o = `<path d="M -212 -44 L -212 -192 Q -212 -208 -196 -208 L 106 -208 Q 136 -208 158 -178 L 194 -128 Q 214 -118 214 -96 L 214 -44 Z" fill="#fff" stroke="#b9c0c6" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<path d="M 60 -190 L 104 -190 Q 124 -190 140 -168 L 168 -128 L 60 -128 Z" fill="${FT.glass}"/><rect x="-180" y="-186" width="96" height="56" rx="8" fill="${FT.glass}"/>`;
  o += `<rect x="-210" y="-108" width="422" height="14" fill="${FT.red}"/><rect x="-40" y="-230" width="64" height="22" rx="8" fill="${mix('#8f1d12', '#ff3b2a', lamp)}"/>`;
  o += `<rect x="202" y="-70" width="20" height="24" rx="5" fill="${FT.silverD}"/><circle cx="206" cy="-100" r="8" fill="#ffe27a"/>`;
  return o + wheel(-130, -40, 40) + wheel(130, -40, 40);
}
// むかしの蒸気ポンプ（赤い車体に、金色のかま。右向き）
function steamPump(t = 0) {
  const sw = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${FT.redD}" stroke-width="12"/>` + Array.from({ length: 8 }, (_, i) => `<line x1="${x}" y1="${y}" x2="${f1(x + Math.cos(i * 0.785) * r)}" y2="${f1(y + Math.sin(i * 0.785) * r)}" stroke="${FT.redD}" stroke-width="6"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${f1(r * 0.2)}" fill="${FT.brass}"/>`;
  let o = '';
  [0, 1, 2].forEach(i => { const f = ((t * 0.45 + i / 3) % 1); o += `<circle cx="${f1(-72 - f * 40)}" cy="${f1(-380 - f * 120)}" r="${f1(18 + f * 26)}" fill="#fff" opacity="${f1(0.85 * (1 - f))}"/>`; });
  o += `<rect x="-88" y="-372" width="32" height="74" fill="#3a3f44"/><rect x="-96" y="-380" width="48" height="14" rx="5" fill="#2b2f33"/>`;
  o += `<rect x="-124" y="-304" width="104" height="204" rx="20" fill="${FT.brass}"/><rect x="-124" y="-270" width="104" height="12" fill="#b9832a"/><rect x="-124" y="-150" width="104" height="12" fill="#b9832a"/><rect x="-108" y="-292" width="16" height="170" rx="8" fill="#f3d58a" opacity="0.8"/>`;
  o += `<circle cx="52" cy="-176" r="38" fill="${FT.silver}" stroke="${FT.silverD}" stroke-width="6"/><rect x="40" y="-140" width="24" height="46" fill="${FT.silverD}"/><path d="M -20 -200 Q 20 -236 52 -214" fill="none" stroke="${FT.silverD}" stroke-width="10" stroke-linecap="round"/>`;
  o += `<rect x="-160" y="-110" width="330" height="34" rx="10" fill="${FT.red}"/><path d="M 120 -110 L 130 -170 L 182 -170 L 176 -110 Z" fill="${FT.red}"/><path d="M 170 -92 L 250 -70" stroke="${FT.redD}" stroke-width="10" stroke-linecap="round"/>`;
  return o + sw(-92, -74, 72) + sw(118, -58, 56);
}
// 船（右向き。甲板の上＝y -4 に荷物をのせられる）
function ship(t = 0) {
  let o = '';
  [0, 1, 2].forEach(i => { const f = ((t * 0.4 + i / 3) % 1); o += `<circle cx="${f1(-150 - f * 90)}" cy="${f1(-190 - f * 90)}" r="${f1(16 + f * 24)}" fill="#dfe5ea" opacity="${f1(0.9 * (1 - f))}"/>`; });
  o += `<rect x="-168" y="-176" width="40" height="92" fill="#2b2f33"/><rect x="-168" y="-150" width="40" height="18" fill="${FT.red}"/>`;
  o += `<rect x="-230" y="-88" width="180" height="88" rx="8" fill="#fff"/>` + [0, 1, 2].map(i => `<circle cx="${-196 + i * 54}" cy="-46" r="13" fill="${FT.glass}" stroke="#7fa3b8" stroke-width="4"/>`).join('');
  o += `<path d="M -300 -4 L 330 -4 L 280 96 L -250 96 Z" fill="#2f4764"/><path d="M -264 66 L 296 66 L 280 96 L -250 96 Z" fill="#b3432f"/>`;
  return o;
}
// ポスト
const postBox = () => `<rect x="-46" y="-44" width="92" height="44" fill="#8f1d12"/><rect x="-76" y="-236" width="152" height="194" rx="18" fill="${FT.red}"/><rect x="-84" y="-250" width="168" height="26" rx="10" fill="${FT.redD}"/><rect x="-50" y="-196" width="100" height="16" rx="6" fill="#3a1410"/><rect x="-44" y="-150" width="88" height="62" rx="6" fill="#fff"/><path d="M -20 -134 h 40 M -24 -120 h 48 M 0 -120 v 22" stroke="${FT.red}" stroke-width="7" stroke-linecap="round"/>`;
// ほのお
const flame = (t = 0) => { const w = Math.sin(t * 6) * 6; return `<path d="M 0 0 Q -96 -30 -66 -130 Q -52 -96 -30 -110 Q -46 -200 ${f1(14 + w)} -260 Q 10 -190 50 -160 Q 60 -190 52 -214 Q 112 -130 84 -50 Q 66 -4 0 0 Z" fill="#f2792b"/><path d="M 4 -4 Q -50 -24 -32 -90 Q -18 -66 -4 -82 Q -6 -130 ${f1(20 + w * 0.6)} -160 Q 22 -120 46 -96 Q 62 -40 4 -4 Z" fill="#ffd23a"/>`; };
// 灰色の車・家（目立たないもの）
const grayCar = (c = '#b3b8bd') => `<path d="M -90 -24 L -90 -60 L -50 -62 L -30 -96 L 40 -96 L 62 -62 L 92 -58 L 92 -24 Z" fill="${c}"/><circle cx="-52" cy="-22" r="20" fill="#7c8288"/><circle cx="54" cy="-22" r="20" fill="#7c8288"/>`;
const grayHouse = (c = '#c4c8cc') => `<rect x="-60" y="-90" width="120" height="90" fill="${c}"/><path d="M -76 -86 L 0 -146 L 76 -86 Z" fill="#a4a9ae"/><rect x="-16" y="-46" width="32" height="46" fill="#8d9298"/>`;
// きまりの本
const ruleBook = () => `<g filter="url(#shadow)"><rect x="-170" y="-220" width="340" height="440" rx="18" fill="#35657f"/><rect x="-150" y="-220" width="320" height="440" rx="14" fill="#f7f3e6"/></g><rect x="-150" y="-220" width="26" height="440" fill="#2a5068"/>` +
  ctext(20, -150, 'くにの きまり', { size: 40, w: 900, fill: C.blueUi }) + [0, 1, 2, 3].map(i => `<rect x="-100" y="${-84 + i * 46}" width="${[230, 200, 230, 150][i]}" height="12" rx="6" fill="#d5cdb8"/>`).join('') +
  `<circle cx="96" cy="140" r="40" fill="none" stroke="${C.redUi}" stroke-width="7"/><path d="M 78 140 l 14 14 l 26 -30" fill="none" stroke="${C.redUi}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
// 町の背景（むこうの歩道と建物、道、手前の歩道）
function townBg(id, t = 0) {
  let o = skyBg(id) + g(cloudG(0.8), { x: 420 + t * 7, y: 150, o: 0.9 }) + g(cloudG(0.55), { x: 1500 - t * 5, y: 220, o: 0.8 });
  [[90, 300, '#e9dcc3'], [330, 380, '#d6e0e8'], [650, 280, '#f0d9c8'], [900, 420, '#dfe6d2'], [1230, 320, '#e9dcc3'], [1500, 390, '#d9d6e6'], [1760, 300, '#f0e2c0']].forEach(([x, h, c], i) => {
    o += `<rect x="${x - 130}" y="${610 - h}" width="260" height="${h}" fill="${c}"/>`;
    for (let r = 0; r < Math.floor(h / 90); r++) for (let k = 0; k < 3; k++) o += `<rect x="${x - 96 + k * 72}" y="${610 - h + 30 + r * 86}" width="44" height="50" rx="5" fill="#bcd9ea" opacity="0.9"/>`;
  });
  o += `<rect x="0" y="606" width="1920" height="40" fill="#d8d3c6"/><rect x="0" y="640" width="1920" height="190" fill="${FT.road}"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${40 + i * 220}" y="728" width="120" height="10" rx="5" fill="#f4f1e6" opacity="0.8"/>`).join('') + `<rect x="0" y="824" width="1920" height="256" fill="#e4dfd2"/><rect x="0" y="824" width="1920" height="10" fill="#c9c3b3"/>`;
  return o;
}

// 1. つかみ：まっ赤な消防車が走ってくる
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), e3 = cueE(3);
    const mv = eo(prog(t, c0 + 0.1, cueF(1, 0.3) - c0 - 0.1)), x = lerp(-520, 1130, mv), moving = mv < 0.995;
    let out = townBg('skh', t);
    out += g(fireTruck(FT.red, { lamp: moving ? (Math.sin(t * 14) > 0 ? 1 : 0.15) : 0.4 + 0.4 * Math.sin(t * 5), spin: x * 0.9 }), { x, y: 800 + (moving ? Math.sin(t * 22) * 1.5 : 0), s: 1.45 });
    if (moving && mv > 0.05) [0, 1].forEach(i => { const f = ((t * 0.9 + i / 2) % 1); out += g(text(0, 0, 'ウー', { size: 56 + f * 20, w: 900, fill: C.red }), { x: x + 40 - i * 200, y: 400 - f * 70, o: Math.sin(f * Math.PI) }); });
    out += pop(lab(0, 0, 'まっかな しゃたい', 1, { size: 52, col: FT.redD }), t, c1 + 0.5, 1130, 330, { end: c3 + 0.2 });
    out += pop(bigQ(190), t, c3 + 0.6, 1130, 320);
    out += kidShow('B', t, 330, 852, { s: 0.48, start: 0.4, n: 1, bubble: false, look: [7, -3] });
    out += kidShow('S', t, 160, 852, { s: 0.5, start: 0.2, n: 0, look: [7, -3] });
    out += titleCard(t, e3 + 0.6, [`しょうぼうしゃは`, 122], [`どうして <tspan fill="${FT.red}">あかい</tspan>の？`, 132], g(fireTruck(FT.red, { lamp: 0.8 }), { y: 110, s: 0.9 }));
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'いちばん よく いわれる わけは？', OPTS, 'S'); } });

// 3. 国の決まりで「朱色」。救急車は白
SCENES.push({
  id: 'rule',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c3 - 0.4, 0.4);
    if (aO > 0) {
      let a = pop(ruleBook(), t, c0 + 0.3, 470, 480, { s: 1.15 });
      a += pop(g(fireTruck(FT.red), { s: 0.62 }), t, cueF(0, 0.4), 470, 640);
      a += g(arrowR(120), { x: 860, y: 470, o: prog(t, c1 - 0.1, 0.3) });
      a += pop(`<circle r="150" fill="${FT.red}"/><circle r="150" fill="url(#lampshine)" opacity="0.5"/>`, t, c1 + 0.2, 1240, 430);
      a += pop(lab(0, 0, 'しゅいろ', 1, { size: 76, col: FT.redD }), t, cueF(1, 0.5), 1240, 660);
      a += pop(lab(0, 0, 'ふだんは「あか」と よぶ', 1, { size: 50, col: C.ink }), t, c2 + 0.4, 1240, 780);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c3 - 0.1, 0.5);
    if (bO > 0) {
      let b = pop(g(ruleBook(), { s: 0.42 }) , t, c3, 960, 250);
      b += `<rect x="150" y="716" width="1620" height="16" rx="8" fill="#d8d3c6"/>`;
      b += pop(fireTruck(FT.red), t, c3 + 0.2, 520, 720, { s: 1.15 }) + pop(ambulance(), t, cueF(3, 0.45), 1400, 720, { s: 1.2 });
      b += pop(lab(0, 0, 'しょうぼうしゃ', 1, { size: 44, col: C.ink }), t, c3 + 0.5, 520, 330) + pop(badge('しゅいろ', { fill: FT.red, size: 52, pad: 40 }), t, c3 + 0.7, 520, 800);
      b += pop(lab(0, 0, 'きゅうきゅうしゃ', 1, { size: 44, col: C.ink }), t, cueF(3, 0.45) + 0.3, 1400, 330) + pop(g(`<rect x="-112" y="-46" width="224" height="92" rx="46" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` + ctext(0, 2, 'しろ', { size: 52, w: 900 }), {}), t, cueF(3, 0.45) + 0.5, 1400, 800);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. 外国から来た蒸気ポンプや消防車が赤かった
SCENES.push({
  id: 'import',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.4, 0.4);
    if (aO > 0) {
      let a = `<rect x="330" y="716" width="1000" height="16" rx="8" fill="#d8d3c6"/>` + g(fireTruck(FT.red), { x: 830, y: 720, s: 1.5 }) + pop(bigQ(210), t, c0 + 0.6, 1480, 380);
      a += pop(badge('いちばん よく いわれる わけ', { fill: C.accent, size: 54, pad: 46 }), t, c1 + 0.2, 960, 210);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.5);
    if (bO > 0) {
      const arr = cueF(2, 0.5), mv = eo(prog(t, c2 + 0.1, arr - c2 - 0.1)), sx = lerp(-380, 880, mv), bobv = Math.sin(t * 2) * 5;
      let b = skyBg('ski') + g(cloudG(0.7), { x: 500 + t * 6, y: 170, o: 0.9 });
      b += `<rect x="0" y="690" width="1920" height="390" fill="${FT.sea}"/>`;
      b += g(ship(t) + g(steamPump(t), { x: 170, y: -4, s: 0.42 }), { x: sx, y: 700 + bobv, s: 1.15 });
      b += `<rect x="0" y="770" width="1920" height="310" fill="${FT.seaD}"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M ${f1(i * 260 - 60 + Math.sin(t * 1.5 + i) * 20)} 800 q 40 -22 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`).join('');
      b += `<path d="M 1480 650 H 1920 V 1080 H 1480 Z" fill="#b9a27c"/><rect x="1480" y="640" width="440" height="26" fill="#9a8560"/>` + [0, 1, 2].map(i => `<rect x="${1500 + i * 60}" y="666" width="18" height="200" fill="#8a7550"/>`).join('');
      b += pop(lab(0, 0, 'にほん', 1, { size: 46, col: C.ink }), t, c2 + 0.3, 1700, 760) + pop(g(lab(0, 0, 'がいこくから', 1, { size: 46, col: C.blueUi }) + g(arrowR(110, C.blueUi), { x: 240 }), {}), t, c2 + 0.3, 240, 470, { end: arr + 0.4 });
      const pc = (x, inner, title, col, st) => pop(card(600, 350) + inner + g(badge(title, { fill: col, size: 40, pad: 30 }), { y: -175 }), t, st, x, 340);
      b += pc(460, g(steamPump(t), { y: 150, s: 0.62 }), 'むかしの じょうきポンプ', FT.redD, arr + 0.3);
      b += pop(lab(0, 0, 'あかかった', 1, { size: 50, col: FT.red }), t, arr + 1.0, 660, 250);
      b += g(arrowR(90), { x: 820, y: 340, o: prog(t, c3 + 0.2, 0.3) });
      b += pc(1180, g(fireTruck(FT.red), { y: 104, s: 0.82 }) + g(ctext(0, 142, '（と いわれて いる）', { size: 32, w: 900, fill: C.muted }), { o: prog(t, cueF(3, 0.6), 0.4) }), 'にほんの しょうぼうしゃも あか', FT.red, c3 + 0.5);
      out += g(b, { o: bO });
      out += kidShow('K', t, 1760, 646, { s: 0.5, start: cueE(3) - 1.2, n: 0, bubble: false });
      out += talkBubble('K', 1690, 470, 1700, 646 - KID_HEAD.K[0] * 0.9 * 0.5 + 6);
    }
    return out;
  },
});

// 5. ほかのわけ：目立つ色／火を思い出させる／ポストも赤
SCENES.push({
  id: 'notice',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    out += pop(badge('ほかの わけ', { fill: C.accent, size: 56, pad: 46 }), t, c0 + 0.3, 960, 160);
    const P = (x, title, col, inner, st, note) => pop(card(560, 470) + `<rect x="-280" y="-235" width="560" height="92" rx="28" fill="${col}"/><rect x="-280" y="-180" width="560" height="38" fill="${col}"/>` + ctext(0, -186, title, { size: fit(title, 500, 44, 900), w: 900, fill: '#fff' }) + inner + `<rect x="-262" y="158" width="524" height="60" rx="20" fill="#fff"/>` + ctext(0, 188, note, { size: fit(note, 510, 40, 900), w: 900, fill: col }), t, st, x, 450);
    // 1 目立つ
    let a = `<rect x="-250" y="96" width="500" height="10" rx="5" fill="#d8d3c6"/>` + g(grayHouse(), { x: -190, y: 98, s: 0.8 }) + g(grayHouse('#cfd2d5'), { x: 196, y: 98, s: 0.7 }) + g(grayCar(), { x: -180, y: 100, s: 0.5 }) + g(grayCar('#c2c6ca'), { x: 200, y: 100, s: 0.5 });
    a += g(fireTruck(FT.red, { lamp: 0.5 }), { x: 0, y: 100, s: 0.56 }) + spark(0, 34, 150 + Math.sin(t * 5) * 6, prog(t, c1 + 0.8, 0.3) * 0.9, C.ochre);
    out += P(350, 'ちゅういを ひく いろ', C.ochre, a, c1 + 0.1, 'あかは めだつ');
    // 2 ほのお
    let b = g(flame(t), { x: -110, y: 110, s: 0.78 }) + g(`<ellipse cx="0" cy="0" rx="130" ry="84" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="-104" cy="78" r="16" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="-130" cy="108" r="9" fill="#fff" stroke="${C.ink}" stroke-width="5"/>` + ctext(0, -18, 'ひに', { size: 38, w: 900 }) + ctext(0, 26, 'きを つけよう', { size: 34, w: 900 }), { x: 122, y: -40, o: prog(t, cueF(2, 0.5), 0.3), s: lerp(0.8, 1, eo(prog(t, cueF(2, 0.5), 0.4))) });
    out += P(960, 'ほのおを おもいだす', FT.red, b, c2 + 0.1, 'あか → ひ');
    // 3 ポスト
    let p = `<rect x="-250" y="96" width="500" height="10" rx="5" fill="#d8d3c6"/>` + g(grayHouse(), { x: -170, y: 98, s: 0.9 }) + g(grayHouse('#cfd2d5'), { x: 180, y: 98, s: 0.8 }) + g(postBox(), { x: 10, y: 100, s: 0.8 });
    p += g(`<path d="M 0 0 L -22 -40 A 26 26 0 1 1 22 -40 Z" fill="${C.blueUi}"/><circle cx="0" cy="-52" r="10" fill="#fff"/>`, { x: 86, y: -30 + Math.sin(t * 4) * 6, s: 0.75, o: prog(t, cueF(3, 0.5), 0.3) });
    out += P(1570, 'まちの ポストも あか', C.redUi, p, c3 + 0.1, 'ばしょが わかりやすい');
    const bx = 1810, by = 850, bs = 0.36;
    out += kidShow('B', t, bx, by, { s: bs, start: cueE(3) - 1.0, n: 0, bubble: false });
    out += talkBubble('B', 1500, 770, bx - 40, by - KID_HEAD.B[2] * bs);
    return out;
  },
});

// 6. 外国の消防車
SCENES.push({
  id: 'world',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg('#f3f8fb') + topBadge();
    const up = eio(prog(t, c1 - 0.3, 0.7));
    const globe = `<circle r="150" fill="#5fb0e6"/><path d="M -90 -80 Q -40 -120 10 -90 Q 30 -50 -10 -30 Q -50 0 -80 -30 Z M 30 0 Q 90 -20 110 30 Q 90 90 40 80 Q 10 50 30 0 Z M -100 40 Q -60 30 -50 70 Q -70 110 -100 90 Z" fill="#7cc77a"/><circle r="150" fill="url(#lampshine)" opacity="0.5"/>`;
    out += g(globe, { x: lerp(960, 960, up), y: lerp(470, 190, up), s: lerp(1.3, 0.5, up), o: prog(t, 0.2, 0.4) });
    out += pop(bigQ(170), t, c0 + 0.6, 1280, 330, { end: c1 - 0.2 });
    out += `<rect x="120" y="${716}" width="1680" height="14" rx="7" fill="#d8d3c6" opacity="${prog(t, c1, 0.4)}"/>`;
    const col = (x, name, st) => pop(badge(name, { fill: C.blueUi, size: 50, pad: 40 }), t, st, x, 330);
    out += col(360, 'フランス', c1 + 0.2) + pop(fireTruck(FT.red), t, c1 + 0.4, 360, 716, { s: 0.92 });
    out += col(920, 'イギリス', cueF(1, 0.3)) + pop(fireTruck(FT.red), t, cueF(1, 0.3) + 0.2, 920, 716, { s: 0.92 });
    out += pop(lab(0, 0, 'あかい しょうぼうしゃが おおい', 1, { size: 46, col: FT.redD }), t, cueF(1, 0.55), 640, 790);
    out += col(1520, 'アメリカ', c2 + 0.2);
    [[FT.red, 492], [FT.lime, 604], ['#f4f4f0', 716]].forEach(([c, y], i) => {
      out += pop(fireTruck(c), t, c2 + 0.5 + i * 0.3, 1520, y, { s: 0.45 });
      if (i > 0) out += g(`<rect x="-140" y="-110" width="280" height="118" rx="22" fill="none" stroke="${C.ochre}" stroke-width="8"/>`, { x: 1520, y, o: prog(t, c3 + 0.3 + i * 0.2, 0.3) });
    });
    out += pop(lab(0, 0, 'しょうぼうきょくごとに ちがう', 1, { size: 42, col: C.blueUi }), t, cueF(2, 0.5), 1500, 790);
    return out;
  },
});

// 7. 黄色い消防車のほうが見やすい？
SCENES.push({
  id: 'yellow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const nk = eio(prog(t, c1 - 0.3, 1.0)) * (1 - eio(prog(t, c3 - 0.4, 1.0)));
    let out = paperBg(mix('#f3f8fb', '#1a2238', nk)) + (nk < 0.5 ? topBadge() : topBadge(true));
    out += `<rect x="120" y="716" width="1680" height="14" rx="7" fill="${mix('#d8d3c6', '#39435e', nk)}"/>`;
    out += `<ellipse cx="1380" cy="600" rx="360" ry="190" fill="#e9f58a" opacity="${f1(win(t, c1 + 0.4, c2 - 0.1, 0.4) * (0.3 + 0.12 * Math.sin(t * 4)))}" filter="url(#glow)"/>`;
    // ライムイエローの車：はじめはまん中、あとで右へ
    const sp = eio(prog(t, c1 - 0.3, 0.9)), lx = lerp(960, 1380, sp), ls = lerp(1.5, 1.1, sp);
    out += g(fireTruck(FT.lime, { dim: nk * 0.22, lamp: t > c3 ? 0.5 + 0.5 * Math.sin(t * 9) : 0 }), { x: lx, y: 716, s: ls, o: prog(t, c0 + 0.3, 0.4) });
    out += g(fireTruck(FT.red, { dim: nk * 0.72, lamp: t > c3 ? 0.5 + 0.5 * Math.sin(t * 9 + 2) : 0 }), { x: 540, y: 716, s: 1.1, o: prog(t, c1 - 0.1, 0.5) });
    out += pop(badge('アメリカ・ダラスの しょうぼうきょく', { fill: C.blueUi, size: 46, pad: 40 }), t, c0 + 0.4, 960, 180, { end: c1 - 0.2 });
    out += pop(lab(0, 0, 'きみどりがかった きいろ（ライムイエロー）', 1, { size: 46, col: '#6f7d12' }), t, cueF(0, 0.5), 960, 790, { end: c1 - 0.2 });
    out += g(text(960, 262, '1970ねんだい〜80ねんだいの はじめ', { size: 36, w: 700, fill: C.muted }), { o: win(t, cueF(0, 0.5), c1 - 0.3, 0.3) });
    // くらいところ
    const eO = win(t, c1 + 0.2, c2 - 0.1, 0.4);
    if (eO > 0) {
      out += g(g(eyeIcon(0.7), { x: 960, y: 200 }) + lab(960, 330, 'くらい ところでは、きみどりを いちばん かんじやすい', 1, { size: 42, col: '#56620c' }), { o: eO });
      
    }
    out += lab(540, 790, 'あか', win(t, c1 + 0.4, c3 - 0.3, 0.3), { size: 44, col: FT.redD }) + lab(1380, 790, 'ライムイエロー', win(t, c1 + 0.4, c3 - 0.3, 0.3), { size: 44, col: '#6f7d12' });
    // そのころの研究
    const rO = win(t, c2 + 0.1, c3 - 0.2, 0.4);
    if (rO > 0) out += g(g(badge('その ころの けんきゅう', { fill: C.ochre, size: 42, pad: 36 }), { x: 960, y: 170 }) + lab(960, 290, 'あかの ほうが、みえにくさで おきる じこが おおい かも？', 1, { size: 44, col: C.ink }) + g(warnIcon(0.8), { x: 540, y: 400 }), { o: rO });
    // そのあとの研究
    const nO = prog(t, c3 + 0.2, 0.5);
    if (nO > 0) {
      out += g(g(badge('その あとの けんきゅう', { fill: C.accent, size: 42, pad: 36 }), { x: 960, y: 170 }), { o: nO });
      out += pop(lab(0, 0, 'いろ よりも「しょうぼうしゃだ！」と すぐ わかる ことが だいじ', 1, { size: 44, col: C.accent }), t, c4 + 0.3, 960, 290);
      out += g(text(960, 800, '（とも いわれて いる）', { size: 38, w: 700, fill: C.muted }), { o: prog(t, cueF(4, 0.7), 0.4) });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 1, [['くにの きまりは しゅいろ', C.accent], ['めだつ いろ', C.ochre], ['ひを おもいだす いろ', C.redUi]], { chipSize: 42 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const ic = (inner, bg = '#fdeee9') => `<circle r="58" fill="${bg}"/>` + inner;
      const items = [
        [ic(g(fireTruck(FT.red), { y: 26, s: 0.19 })), 'しょうぼうしょの まえで、ほどうから いろを みる', C.ink, c1],
        [ic(g(ambulance(), { y: 26, s: 0.22 }), '#e9f1f5'), 'きゅうきゅうしゃの しろと くらべる', C.ink, c2],
        [ic(g(postBox(), { y: 40, s: 0.34 })), 'ポストの あかとも、みつけやすさを くらべる', C.ink, c3],
        [warnIcon(0.95), 'しょうぼうしゃが でて くる ときは、みちを あけて ちかづかない', C.red, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1300, 52, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(110, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 320 + i * 138); });
      b += kidShow('K', t, 1760, 440, { s: 0.5, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'しょうぼうしゃは、どうして あかいの？'); } });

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
