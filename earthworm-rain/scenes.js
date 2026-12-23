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
const TOPIC = 'ミミズ';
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
// 雨の日、どうしてミミズが道に出てくるの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const WM = { body: '#d98f88', dark: '#b3655f', band: '#eab7ad', b2: '#b98aa8', d2: '#8d5f80', soil: '#a07850', soilDk: '#7a5c3e', tunnel: '#6b4f36', grass: '#8fc06f', road: '#aeb4b8', roadDk: '#959ca1',
  rainSky: '#cddbe4', water: '#6fb1e4', waterL: '#cfe6f6', o2: '#2f7de1', mole: '#55525c', nose: '#f2a0a8', sun: '#f6b500', dry: '#b9a38f' };
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${F1(len)} 0 M ${F1(len - w * 1.8)} ${-w * 1.6} L ${F1(len + 2)} 0 L ${F1(len - w * 1.8)} ${w * 1.6}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${F1(tx)}" y2="${F1(ty)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(tx)}" cy="${F1(ty)}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const note = (str, t, start, end, fill, x, y = 105, maxW = 700) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
const qmark = (x, y, t, o, size = 170) => g(text(0, 0, '？', { size, w: 900, fill: C.ochre, extra: 'stroke="#fffaf0" stroke-width="16" paint-order="stroke" stroke-linejoin="round"' }), { x, y: y + Math.sin(t * 3) * 8, o });

// ---------- ミミズ（頭が右。まん中が 0,0）。ph：うねりの進み ----------
function worm(ph, { L = 240, w = 32, amp = 9, col = WM.body, dark = WM.dark, band = WM.band } = {}) {
  const n = 28, P = [];
  for (let i = 0; i <= n; i++) { const u = i / n; P.push([F1(-L / 2 + L * u), F1(Math.sin(u * Math.PI * 2.4 + ph) * amp * (0.35 + 0.65 * Math.sin(u * Math.PI)))]); }
  const d = a => a.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
  let o = `<path d="${d(P)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 2; i < n - 1; i += 2) o += `<line x1="${P[i][0]}" y1="${F1(P[i][1] - w * 0.38)}" x2="${P[i][0]}" y2="${F1(P[i][1] + w * 0.38)}" stroke="${dark}" stroke-width="${F1(w * 0.09)}" opacity="0.45"/>`;
  o += `<path d="${d(P.slice(18, 22))}" fill="none" stroke="${band}" stroke-width="${F1(w * 1.12)}" stroke-linecap="round"/>`;
  o += `<path d="${d(P.slice(3, 16).map(([x, y]) => [x, F1(y - w * 0.22)]))}" fill="none" stroke="#fff" stroke-width="${F1(w * 0.12)}" stroke-linecap="round" opacity="0.4"/>`;
  return o;
}
// 置く（dir：1 右向き、-1 左向き。r：かたむき）
const wormAt = (x, y, ph, { dir = 1, s = 1, r = 0, o = 1, ...opt } = {}) => o <= 0 ? '' : `<g transform="translate(${F1(x)} ${F1(y)}) rotate(${r}) scale(${dir * s} ${s})" opacity="${o}">${worm(ph, opt)}</g>`;
// 雨
function rain(t, n, { x0 = 0, x1 = 1920, y0 = 0, y1 = 600, o = 1, len = 34, sp = 900, seed = 0 } = {}) {
  if (o <= 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) { const x = x0 + rnd(i + seed, 1) * (x1 - x0), y = y0 + ((rnd(i + seed, 2) * (y1 - y0) + t * sp * (0.8 + rnd(i + seed, 3) * 0.4)) % (y1 - y0)); s += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(x - 5)}" y2="${F1(Math.min(y1, y + len))}" stroke="${WM.water}" stroke-width="5" stroke-linecap="round"/>`; }
  return `<g opacity="${F1(o * 100) / 100}">${s}</g>`;
}
// 土の断面（gy：地面の高さ）
function soil(gy, { x0 = 0, x1 = 1920, y1 = 1080, grass = true } = {}) {
  let s = `<rect x="${x0}" y="${gy}" width="${x1 - x0}" height="${y1 - gy}" fill="${WM.soil}"/>`;
  for (let i = 0; i < Math.round((x1 - x0) / 60); i++) s += `<circle cx="${F1(x0 + 20 + rnd(i, 5) * (x1 - x0 - 40))}" cy="${F1(gy + 40 + rnd(i, 6) * (y1 - gy - 60))}" r="${F1(5 + rnd(i, 7) * 6)}" fill="${WM.soilDk}" opacity="0.55"/>`;
  if (grass) s += `<rect x="${x0}" y="${gy - 6}" width="${x1 - x0}" height="20" rx="8" fill="${WM.grass}"/>`;
  return s;
}
const tunnel = (x0, x1, y, w = 46) => `<line x1="${F1(x0)}" y1="${y}" x2="${F1(x1)}" y2="${y}" stroke="${WM.tunnel}" stroke-width="${w}" stroke-linecap="round"/>`;
// ゆれの印（弧）
function waves(x, y, t, o, { col = C.ink, n = 3, r0 = 30, up = false } = {}) {
  if (o <= 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) { const k = ((t * 1.2 + i / n) % 1), r = r0 + k * 70; s += `<path d="M ${F1(-r)} 0 A ${F1(r)} ${F1(r)} 0 0 ${up ? 1 : 0} ${F1(r)} 0" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity="${F1((1 - k) * 100) / 100}"/>`; }
  return g(s, { x, y, o });
}
// モグラ（右向き。まん中が 0,0）
function mole(t) {
  const dg = Math.sin(t * 9) * 14;
  return `<ellipse cx="-10" cy="0" rx="110" ry="62" fill="${WM.mole}"/><ellipse cx="80" cy="6" rx="52" ry="40" fill="${WM.mole}"/><path d="M 118 -8 L 164 8 L 118 26 Z" fill="${WM.nose}"/><circle cx="162" cy="8" r="9" fill="#e0707c"/>` +
    `<circle cx="96" cy="-10" r="5" fill="#1e1d19"/><ellipse cx="-104" cy="30" rx="26" ry="9" fill="${WM.nose}"/>` +
    `<g transform="translate(70 44) rotate(${F1(dg)})"><path d="M 0 0 L 50 -6 L 62 10 L 48 6 L 56 24 L 40 14 L 40 30 L 24 16 Z" fill="${WM.nose}" stroke="#d98893" stroke-width="3" stroke-linejoin="round"/></g>` +
    `<g transform="translate(-30 54) rotate(${F1(-dg * 0.6)})"><path d="M 0 0 L 40 -2 L 50 12 L 36 8 L 40 24 L 24 12 L 18 24 Z" fill="${WM.nose}" stroke="#d98893" stroke-width="3" stroke-linejoin="round"/></g>`;
}
function flood(x, y, w, h, o = 1) {
  if (o <= 0 || h <= 0) return '';
  let s = `<rect x="${F1(x)}" y="${F1(y)}" width="${F1(w)}" height="${F1(h)}" fill="#4aa3f5" opacity="${F1(0.5 * o * 100) / 100}"/>`;
  for (let yy = y + 16; yy < y + h; yy += 96) for (let xx = x + 30 + ((yy - y) % 192 > 96 ? 70 : 0); xx < x + w - 60; xx += 150) s += `<path d="M ${F1(xx)} ${F1(yy)} q 15 -10 30 0 t 30 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${F1(0.5 * o * 100) / 100}"/>`;
  return s;
}
const xmark = (x, y, o, s = 1) => o <= 0 ? '' : g(`<path d="M -60 -60 L 60 60 M 60 -60 L -60 60" stroke="${C.red}" stroke-width="22" stroke-linecap="round"/>`, { x, y, o, s: s * Math.max(back(o), 0.001) });
const cloudG = (x, y, s, o = 1) => cloud(x, y, s, '#aebcc7', 0.95 * o);

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const RY = 600, rO = 1 - 0.75 * prog(t, cue(1) - 0.5, 2.5);
    let out = `<rect width="1920" height="1080" fill="${mix(WM.rainSky, '#e3f3fb', 1 - rO)}"/>` + cloudG(380, 190, 1.4) + cloudG(1250, 150, 1.6) + cloudG(1700, 260, 1.0);
    out += `<rect x="0" y="470" width="1920" height="140" fill="${WM.grass}"/><rect x="0" y="560" width="1920" height="46" fill="${WM.soil}"/>`;
    out += `<rect x="0" y="${RY}" width="1920" height="${1080 - RY}" fill="${WM.road}"/><rect x="0" y="${RY}" width="1920" height="12" fill="${WM.roadDk}"/>`;
    [[420, 700, 150], [1150, 790, 190], [760, 830, 110]].forEach(([x, y, r]) => { out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="${WM.waterL}" opacity="0.8"/>`; });
    out += rain(t, 46, { y1: 640, o: rO });
    const W = [[220, 670, 1, 22, 1.5], [1400, 690, -1, 14, 1.35], [330, 815, 1, 26, 1.6], [1010, 835, 1, 22, 1.4], [760, 745, -1, 10, 1.15]];
    W.forEach(([x, y, dir, v, s], i) => { out += wormAt(x + dir * v * t, y, -t * 5 - i, { dir, s, o: prog(t, cue(1) - 0.6 + i * 0.25, 0.5) }); });
    out += topBadge();
    out += note('あめの ひ・あめあがりの あさ', t, cue(0) + 0.2, cue(1) - 0.2, C.blueUi, 1300, 110, 800);
    out += note('みちに ミミズが たくさん', t, cue(1) + 0.4, cue(3) - 0.2, C.accent, 1300, 110, 800);
    out += note('ふだんは つちの なか', t, cue(3) + 0.3, cueE(3) + 0.4, WM.soilDk, 1300, 110, 800);
    out += qmark(960, 360, t, prog(t, cue(3) + 0.5 * (cueE(3) - cue(3)), 0.3), 200);
    out += kidShow('S', t, 1690, 850, { s: 0.55, start: cue(2) - 1.2, n: 0 });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">あめの ひ</tspan>、どうして</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${WM.dark}">ミミズ</tspan>が みちに でて くるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += wormAt(700 + (t - t0) * 40, 740, -t * 5, { s: 1.6, o: prog(t, t0 + 1.6, 0.4) });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'ミミズが みちに でて くるのは なぜ？', { size: 62, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'つちの なかで、おぼれそうだから'], ['②', 'おなかが すいたから'], ['③', 'ぬれた みちなら、とおくまで いけるから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: fit(s, 960, 54), w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += kidShow('S', t, 1700, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 300, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ひふで いきを する
SCENES.push({
  id: 'skin',
  draw(t) {
    const GY = 640, WX = 860, WY = 590, d1 = cueE(1) - cue(1);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + soil(GY) + topBadge();
    out += wormAt(WX, WY, -t * 1.6, { s: 3.6, amp: 5 });
    // はい
    const lO = win(t, cue(0) + 0.1, cue(1) - 0.3, 0.3);
    out += g(`<rect x="-150" y="-170" width="300" height="340" rx="28" fill="#fff" filter="url(#shadow)"/><path d="M -8 -120 L -8 -60 Q -70 -70 -90 10 Q -100 90 -40 90 Q -10 90 -8 40 Z M 8 -120 L 8 -60 Q 70 -70 90 10 Q 100 90 40 90 Q 10 90 8 40 Z" fill="#f3a9a0" stroke="#d9786c" stroke-width="6" stroke-linejoin="round"/><rect x="-10" y="-130" width="20" height="74" rx="8" fill="#d9786c"/>` +
      ctext(0, 132, 'はい', { size: 44, w: 900, fill: C.muted }), { x: 1560, y: 330, o: lO }) + xmark(1560, 310, lO * prog(t, cue(0) + 0.5 * (cueE(0) - cue(0)), 0.4), 1.5);
    out += note('ミミズには、はいが ない', t, cue(0) + 0.5 * (cueE(0) - cue(0)), cue(1) - 0.3, C.redUi, 1000, 200, 800);
    // さんそ
    const oO = win(t, cue(1) + 0.3, cue(2) - 0.2, 0.3);
    if (oO > 0) {
      for (let i = 0; i < 14; i++) { const u = ((t * 0.45 + rnd(i, 1)) % 1), x = WX - 380 + i * 58 + Math.sin(t * 2 + i) * 8, y = lerp(300, 560, eio(u)); out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="15" fill="${WM.o2}" opacity="${F1(oO * Math.min(1, u * 5, (1 - u) * 4) * 100) / 100}"/>`; }
      out += tag(430, 260, 'さんそ', 520, 330, oO * prog(t, cue(1) + 0.3 * d1, 0.3), { col: WM.o2, size: 50 });
      out += tag(1440, 470, 'ひふ', 1180, 566, oO * prog(t, cue(1) + 0.15 * d1, 0.3), { col: WM.dark, size: 50 });
    }
    out += note('からだの ひふから、さんそを とりこむ', t, cue(1) + 0.3, cue(2) - 0.2, WM.o2, 1100, 150, 900);
    // しめり
    const wO = prog(t, cue(2) + 0.2, 0.4);
    if (wO > 0) for (let i = 0; i < 9; i++) { const x = WX - 360 + i * 90, tw2 = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7); out += g(`<path d="M 0 -20 Q 14 0 0 10 Q -14 0 0 -20 Z" fill="${WM.water}"/><circle cx="-3" cy="0" r="3" fill="#fff"/>`, { x, y: 520 - (i % 2) * 26, o: wO * tw2, s: 1.5 }); }
    out += note('ひふは いつも しめって いる', t, cue(2) + 0.3, 1e9, C.blueUi, 1100, 150, 900);
    return out;
  },
});

// 4. おぼれる？
SCENES.push({
  id: 'water',
  draw(t) {
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4), bO = prog(t, cue(2) - 0.2, 0.4);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    if (aO > 0) {
      const GY = 470, d0 = cueE(0) - cue(0), fl = eo(prog(t, cue(0) + 0.15 * d0, 3.0)), wy = lerp(1080, GY + 4, fl);
      let s = `<rect width="1920" height="${GY}" fill="${WM.rainSky}"/>` + cloudG(500, 170, 1.4) + cloudG(1500, 200, 1.2) + rain(t, 40, { y1: GY }) + soil(GY) + tunnel(520, 1240, 660, 90);
      s += wormAt(880, 660, -t * 3, { s: 1.9 });
      s += flood(0, wy, 1920, 1080 - wy);
      s += g(`<rect x="-250" y="-52" width="500" height="104" rx="52" fill="#fff" filter="url(#shadow)"/>` + ctext(0, 2, 'おぼれそう？', { size: 56, w: 900, fill: C.blueUi }), { x: 1380, y: 600, o: prog(t, cue(0) + 0.5 * d0, 0.3) });
      s += xmark(1380, 600, prog(t, cue(1) + 0.5 * (cueE(1) - cue(1)), 0.4), 1.1);
      out += g(s, { o: aO }) + topBadge();
      out += note('「みずびたしで おぼれそうだから」と よく いわれる', t, cue(0) + 0.3, cue(1) - 0.2, C.blueUi, 1220, 110, 1080);
      out += note('でも、けんきゅうしゃの おおくは はんたい', t, cue(1) + 0.3, cue(2) - 0.5, C.redUi, 1220, 110, 1080);
    } else out += topBadge();
    if (bO > 0) {
      const d2 = cueE(2) - cue(2), TX = 450, BX = 1470, CY = 520;
      let s = `<rect x="${TX - 250}" y="${CY - 190}" width="500" height="390" rx="26" fill="${WM.waterL}" stroke="${WM.water}" stroke-width="10"/><rect x="${TX - 270}" y="${CY - 206}" width="540" height="26" rx="13" fill="${WM.water}"/>`;
      for (let i = 0; i < 6; i++) { const u = ((t * 0.3 + rnd(i, 2)) % 1); s += `<circle cx="${F1(TX - 190 + rnd(i, 1) * 380)}" cy="${F1(CY + 180 - u * 340)}" r="${F1(6 + rnd(i, 3) * 6)}" fill="#fff" opacity="${F1(0.7 * (1 - u))}"/>`; }
      s += wormAt(TX + Math.sin(t * 0.8) * 40, CY + 40 + Math.sin(t * 1.1) * 20, -t * 3, { s: 1.5, amp: 16 });
      ['1にち', '2にち', '3にち', '…'].forEach((d, i) => { s += pop(badge(d, { fill: i === 3 ? C.muted : C.blueUi, size: 36 }), t, cue(2) + 0.3 * d2 + i * 0.5, TX - 205 + i * 137, CY - 270); });
      s += g(ctext(TX, CY + 262, 'みずに いれた まま、なんにちも', { size: 40, w: 900, fill: C.ink }), { o: prog(t, cue(2) + 0.3, 0.4) });
      const kO = prog(t, cue(3) - 0.1, 0.4), d3 = cueE(3) - cue(3);
      let k = `<rect x="${BX - 250}" y="${CY - 150}" width="500" height="350" rx="20" fill="${WM.soil}" stroke="${WM.soilDk}" stroke-width="10"/>`;
      for (let i = 0; i < 14; i++) k += `<circle cx="${F1(BX - 220 + rnd(i, 8) * 440)}" cy="${F1(CY - 120 + rnd(i, 9) * 290)}" r="8" fill="${WM.soilDk}" opacity="0.5"/>`;
      k += tunnel(BX - 150, BX + 150, CY + 40, 64) + wormAt(BX + Math.sin(t * 0.7) * 20, CY + 40, -t * 3, { s: 1.2 }) + flood(BX - 245, CY - 120, 490, 315);
      k += g(text(0, 0, '31〜50しゅうかん', { size: 64, w: 900, fill: C.blueUi, extra: 'stroke="#fffaf0" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), { x: BX, y: CY - 230, o: prog(t, cue(3) + 0.45 * d3, 0.3), s: lerp(1.2, 1, eo(prog(t, cue(3) + 0.45 * d3, 0.4))) });
      k += ctext(BX, CY + 262, 'みずびたしの つちの なかで', { size: 40, w: 900, fill: C.ink });
      out += g(s + g(k, { o: kO }), { o: bO });
      out += note('みずの なかでも、しななかった', t, cue(2) + 0.55 * d2, cue(3) - 0.2, C.accent, 1220, 110, 900);
      out += note('ながい あいだ いきた、という けんきゅうも', t, cue(3) + 0.3, 1e9, C.accent, 1220, 110, 900);
      out += kidShow('B', t, 960, 850, { s: 0.52, start: cue(4) - 1.0, n: 0, bubble: false });
      out += talkBubble('B', 960, 500, 960, 850 - 370 * 0.52 - 8);
    }
    return out;
  },
});

// 5. せつ1：ぬれた じめんは はやい
SCENES.push({
  id: 'move',
  draw(t) {
    const iO = 1 - prog(t, cue(1) - 0.5, 0.4), GY = 500, ts = cue(1) + 0.2, x = Math.max(0, t - ts);
    const d2 = cueE(2) - cue(2), sunO = win(t, cue(2) + 0.1, cue(2) + 0.5 * d2, 0.4), rO = prog(t, cue(2) + 0.5 * d2 + 0.1, 0.5), dry = sunO;
    let out = `<rect width="1920" height="${GY}" fill="${mix('#e3f3fb', WM.rainSky, rO)}"/>`;
    out += g(sunDisc(1650, 220, 80, 0), { o: sunO }) + g(cloudG(1500, 200, 1.5) + cloudG(700, 240, 1.3), { o: rO }) + rain(t, 34, { y1: GY, o: rO });
    out += soil(GY);
    const sx = Math.min(1240, 260 + x * 56), ux = 300 + x * 9;
    out += tunnel(140, ux + 130, 700, 78) + wormAt(ux, 700, -t * 2.2, { s: 1.6, amp: 6 });
    out += wormAt(sx, GY - 30, -t * 6, { s: 1.6, col: mix(WM.body, WM.dry, dry * 0.8) });
    if (dry > 0.3) out += g(`<path d="M -40 -50 l 8 -22 M 0 -58 l 0 -24 M 40 -50 l -8 -22" stroke="${WM.sun}" stroke-width="7" stroke-linecap="round"/>`, { x: sx, y: GY - 50, o: dry });
    out += topBadge();
    const lO = prog(t, cue(1) + 0.5 * (cueE(1) - cue(1)), 0.4);
    out += g(`<rect x="-250" y="-44" width="500" height="88" rx="20" fill="#fff" opacity="0.94"/>` + ctext(0, 2, 'じめんの うえ：はやい', { size: 46, w: 900, fill: C.redUi }), { x: 420, y: 330, o: lO });
    out += g(`<rect x="-250" y="-44" width="500" height="88" rx="20" fill="#fff" opacity="0.94"/>` + ctext(0, 2, 'つちの なか：ゆっくり', { size: 46, w: 900, fill: WM.soilDk }), { x: 420, y: 800, o: lO });
    out += note('せつ①　ぬれた じめんなら、とおくまで いける', t, cue(1) + 0.2, cue(2) - 0.2, C.accent, 1200, 110, 1100);
    out += note('ふだんは、からだが かわいて しまう', t, cue(2) + 0.2, cue(2) + 0.5 * d2, WM.sun, 1200, 110, 1000);
    out += note('あめの ひなら、かわかない', t, cue(2) + 0.5 * d2 + 0.1, cue(3) - 0.2, C.blueUi, 1200, 110, 1000);
    const hO = prog(t, cue(3) + 0.3, 0.4), d3 = cueE(3) - cue(3);
    out += pop(badge('ひっこし', { fill: C.accent, size: 50 }), t, cue(3) + 0.35 * d3, 1080, 250) + pop(badge('なかまさがし', { fill: C.redUi, size: 50 }), t, cue(3) + 0.6 * d3, 1500, 250);
    out += wormAt(Math.max(1640, 1790 - Math.max(0, t - cue(3)) * 12), GY - 30, -t * 4, { dir: -1, s: 1.5, col: '#cf9d7e', dark: '#a06d52', band: '#e8c3a8', o: prog(t, cue(3) + 0.6 * d3, 0.5) });
    out += note('あめの ひに、とおくへ でかける', t, cue(3) + 0.2, 1e9, C.accent, 1200, 110, 1000);
    if (iO > 0) {
      let s = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge() + ctext(1100, 200, 'では、なぜ でて くる？', { size: 64, w: 900, fill: C.ink });
      ['せつ ①', 'せつ ②', 'せつ ③'].forEach((n, i) => { s += pop(card(420, 380) + ctext(0, -110, n, { size: 56, w: 900, fill: [C.accent, C.blueUi, C.redUi][i] }) + text(0, 50, '？', { size: 170, w: 900, fill: C.ochre }), t, cue(0) + 1.0 + i * 0.5, 480 + i * 480, 540); });
      out += g(s, { o: iO });
    }
    return out;
  },
});

// 6. せつ2：モグラと まちがえる？
const MW = [[330, 560, 1], [640, 640, -1], [930, 480, 1], [1200, 700, -1], [480, 800, 1], [800, 790, -1], [1040, 620, 1], [200, 700, -1], [520, 470, 1], [1130, 820, -1]];
SCENES.push({
  id: 'mole',
  draw(t) {
    const GY = 360, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4), bO = win(t, cue(1) - 0.2, cue(2) - 0.2, 0.4), cO = prog(t, cue(2) - 0.1, 0.4), rO = Math.max(aO, cO);
    let out = `<rect width="1920" height="${GY}" fill="${mix('#e3f3fb', WM.rainSky, rO)}"/>` + g(cloudG(450, 150, 1.4) + cloudG(1350, 170, 1.5), { o: rO }) + rain(t, cO > 0 ? 70 : 30, { y1: GY, o: rO }) + soil(GY);
    if (aO > 0) {
      let s = tunnel(520, 940, 620, 80) + wormAt(730, 620, -t * 3, { s: 1.6 });
      [300, 620, 940].forEach((x, i) => { s += waves(x, GY + 14, t + i * 0.3, 1, { col: C.blueUi }); });
      const mO = prog(t, cue(0) + 0.45 * d0, 0.4);
      s += g(tunnel(1380, 1700, 640, 150) + g(mole(t), { x: 1560, y: 640, s: -1 }).replace('scale(-1)', 'scale(-1 1)') + waves(1330, 640, t, 1, { col: WM.mole, up: true }).replace('rotate(0)', 'rotate(-90)'), { o: mO });
      s += tag(1560, 500, 'モグラ（ミミズを たべる）', 1560, 580, mO, { col: WM.mole, size: 40 });
      s += qmark(730, 500, t, prog(t, cue(0) + 0.7 * d0, 0.3), 120);
      out += g(s, { o: aO });
    }
    if (bO > 0) {
      const tb = Math.max(0, t - cue(1)), mx = 1720 - Math.min(tb * 22, 240);
      let s = tunnel(mx - 60, 1900, 640, 150) + `<g transform="translate(${F1(mx)} 640) scale(-1 1)">${mole(t)}</g>` + `<g transform="translate(${F1(mx - 190)} 640) rotate(-90)">${waves(0, 0, t, 1, { col: WM.mole, up: true })}</g>`;
      MW.forEach(([x, y, dir], i) => {
        if (i < 4) { const st = 0.25 * d1 + i * 0.5, k = eio(clamp((tb - st) / 1.4)), run = Math.max(0, tb - st - 1.4) * 26; s += wormAt(x - run, lerp(y, GY - 20, k), -t * (k > 0 ? 7 : 2), { dir: -1, s: 0.95, r: k > 0 && k < 1 ? 50 * Math.sin(k * Math.PI) : 0 }); }
        else s += wormAt(x, y, -t * 2 - i, { dir, s: 0.95, amp: 5 });
      });
      out += g(s, { o: bO });
    }
    if (cO > 0) {
      let s = '';
      MW.forEach(([x, y, dir], i) => { s += wormAt(x + 260, y, -t * 2 - i, { dir, s: 0.95, amp: 5 }); });
      for (let i = 0; i < 6; i++) s += waves(200 + i * 300, GY + 14, t + i * 0.2, 1, { col: C.blueUi });
      out += g(s, { o: cO });
    }
    out += topBadge();
    out += note('せつ②　あめの ゆれを、モグラと まちがえる？', t, cue(0) + 0.2, cue(1) - 0.5, C.blueUi, 1200, 110, 1100);
    out += note('じっけん：モグラが ほる ゆれ', t, cue(1) + 0.2, cue(1) + 0.5 * d1, WM.mole, 1200, 110, 1000);
    out += note('3〜5わりほどが、じめんに でて きた', t, cue(1) + 0.5 * d1 + 0.1, cue(2) - 0.2, C.redUi, 1200, 110, 1000);
    out += note('つよい あめ：ほとんど でて こない', t, cue(2) + 0.45 * d2, 1e9, C.blueUi, 1200, 110, 1000);
    return out;
  },
});

// 7. せつ3：さんそ
SCENES.push({
  id: 'oxygen',
  draw(t) {
    const GY = 480, d1 = cueE(1) - cue(1), rO = prog(t, cue(1) + 0.45 * d1, 0.6), up = eio(prog(t, cue(1) + 0.6 * d1, 1.6)), run = Math.max(0, t - cue(1) - 0.6 * d1 - 1.6);
    let out = `<rect width="1920" height="${GY}" fill="#2b3a55"/><circle cx="1800" cy="290" r="56" fill="#f4e9b8"/><circle cx="1778" cy="279" r="50" fill="#2b3a55"/>` + stars(5, 30) + g(cloudG(960, 330, 1.3), { o: rO }) + rain(t, 40, { y1: GY, o: rO }) + soil(GY);
    out += tunnel(260, 680, 680, 80) + tunnel(1220, 1640, 680, 80) + `<rect x="950" y="${GY - 6}" width="20" height="${1090 - GY}" fill="${C.paper}"/>`;
    out += flood(0, lerp(1080, GY + 6, rO), 1920, 1080 - lerp(1080, GY + 6, rO));
    out += wormAt(470 + run * 30, lerp(680, GY - 28, up), -t * (up > 0 ? 6 : 2.5), { s: 1.55, r: up > 0 && up < 1 ? -55 * Math.sin(up * Math.PI) : 0 });
    out += wormAt(1430 + Math.sin(t * 0.8) * 16, 680, -t * 2.5, { s: 1.55, col: WM.b2, dark: WM.d2, band: '#d9b7cd' });
    const gauge = (x, lab, k, col, o) => g(`<rect x="-200" y="-70" width="400" height="140" rx="24" fill="#fff" opacity="0.95"/>` + ctext(0, -30, 'つかう さんそ', { size: 32, w: 900, fill: C.muted }) +
      `<rect x="-170" y="2" width="340" height="30" rx="15" fill="#e4e8ec"/><rect x="-170" y="2" width="${F1(340 * k)}" height="30" rx="15" fill="${col}"/>` + ctext(0, 104, lab, { size: 44, w: 900, fill: '#fff' }), { x, y: 240, o });
    const gO = prog(t, cue(0) + 0.4 * (cueE(0) - cue(0)), 0.4);
    out += gauge(480, 'たくさん', 0.25 + 0.65 * eo(prog(t, cue(0) + 0.5 * (cueE(0) - cue(0)), 1)), WM.o2, gO) + gauge(1440, 'すこし', 0.25, WM.o2, gO);
    out += g(badge('でて きた', { fill: C.redUi, size: 46 }), { x: 480, y: 580, o: prog(t, cue(1) + 0.6 * d1 + 1.2, 0.4) }) + g(badge('でて こない', { fill: C.muted, size: 46 }), { x: 1440, y: 580, o: prog(t, cue(2) + 0.3, 0.4) });
    out += topBadge(true);
    out += note('せつ③　さんそを たくさん つかう しゅるいほど でる', t, cue(0) + 0.2, cue(3) - 0.5, C.blueUi, 1210, 110, 1100);
    const eO = prog(t, cue(3) - 0.3, 0.5);
    if (eO > 0) {
      let s = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      [['せつ ①', 'とおくまで', 'いける', C.accent], ['せつ ②', 'モグラと', 'まちがえる', C.blueUi], ['せつ ③', 'さんそを', 'たくさん つかう', C.redUi]].forEach(([n, a, b, col], i) => {
        s += pop(card(430, 330) + ctext(0, -100, n, { size: 50, w: 900, fill: col }) + ctext(0, -10, a, { size: 46, w: 900 }) + ctext(0, 56, b, { size: 46, w: 900 }) + text(150, -100, '？', { size: 70, w: 900, fill: C.ochre }), t, cue(3) - 0.1 + i * 0.3, 330 + i * 460, 390);
      });
      s += pop(badge('どれが ただしいかは、まだ はっきり きまって いない', { fill: C.ink, size: 40 }), t, cue(3) + 0.4 * (cueE(3) - cue(3)), 700, 720);
      out += g(s, { o: eO });
      out += kidShow('K', t, 1690, 850, { s: 0.7, start: cue(4) - 1.2, n: 0, bubble: false });
      out += talkBubble('K', 1570, 636, 1640, 850 - 250 * 0.7 * 0.9 + 6);
    }
    return out;
  },
});

// 8. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      const X = 960, Y = 290, NX = -600, L1 = 'ぬれた みちなら、とおくまで いけるから';
      let a = pop(card(1400, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: fit(L1, 1100, 60, 900), w: 900, anchor: 'start' }), t, 0.4, X, Y);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: X + NX, y: Y, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(badge('けんきゅうしゃが、いちばん ありそうだと かんがえる せつ', { fill: C.accent, size: 42 }), t, cue(0) + 0.45 * (cueE(0) - cue(0)), 960, 480);
      a += wormAt(500 + t * 40, 620, -t * 6, { s: 1.3 });
      a += pop(card(900, 130) + text(-400, 2, '「おぼれるから」は、ほぼ まちがい', { size: 46, w: 900, anchor: 'start', fill: C.ink }), t, cue(1) + 0.2, 880, 760) + xmark(1400, 760, prog(t, cue(1) + 0.9, 0.4), 0.7);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(2) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const d5 = cueE(5) - cue(5);
      const items = [
        [dot(C.blueUi), 'あめあがりの あさ、ミミズは どっちへ むかう？', C.ink, cue(2) + 0.3],
        [dot(C.accent), 'つちから、どれくらい はなれて いる？', C.ink, cue(3) + 0.2],
        [dot(C.ochre), 'おおくは、また つちに もどって いく', C.ink, cue(4) + 0.2],
        [warn, 'さわった あとは、てを あらう', C.red, cue(5) + 0.2],
        [warn, 'しゃどうには でない', C.red, cue(5) + 0.5 * d5],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520;
      const pane = (inner, lab, col, id) => card(W, H) + `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})">${inner}</g>` +
        `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="84" rx="28" fill="#fff"/>` + ctext(0, -216, lab, { size: fit(lab, 490, 40, 900), w: 900, fill: col });
      const roadBg = `<rect x="-280" y="-270" width="560" height="540" fill="${WM.road}"/><rect x="-280" y="-270" width="170" height="540" fill="${WM.soil}"/><rect x="-126" y="-270" width="22" height="540" fill="${WM.grass}"/>`;
      const p1 = win(t, cue(2) + 0.2, cue(3) + 0.1, 0.3);
      if (p1 > 0) { const u = ((t - cue(2)) % 5) / 5;
        b += g(pane(roadBg + wormAt(-40 + u * 180, 40, -t * 6, { s: 0.9 }) + g(arrowR(70, C.ochre, 12), { x: 110 + u * 180, y: 40, o: 0.9 }) + g(text(0, 0, '？', { size: 80, w: 900, fill: C.ochre }), { x: 120, y: -80 }), 'どっちへ むかって いる？', C.ink, 'lk1'), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p2 > 0) b += g(pane(roadBg + wormAt(130, 60, -t * 4, { s: 0.9 }) + `<path d="M -100 150 L 200 150 M -100 130 L -100 170 M 200 130 L 200 170" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>` + ctext(50, 200, 'どれくらい？', { size: 36, w: 900, fill: C.ink }) + ctext(-195, -130, 'つち', { size: 36, w: 900, fill: '#fff' }), 'つちから はなれて いる？', C.ink, 'lk2'), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p3 > 0) { const u = clamp(((t - cue(4)) % 5) / 3.6), wx = lerp(190, -190, u);
        b += g(pane(roadBg + wormAt(wx, 50, -t * 6, { dir: -1, s: 0.9, o: 1 - clamp((u - 0.8) / 0.2) }) + ctext(-195, -130, 'つち', { size: 36, w: 900, fill: '#fff' }), 'また つちに もどる', C.ink, 'lk3'), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(5) + 0.1, 0.3);
      if (p4 > 0) { const car = prog(t, cue(5) + 0.5 * d5, 0.3);
        const hands = `<rect x="-280" y="-270" width="560" height="540" fill="#e9f3f8"/><rect x="-30" y="-190" width="60" height="70" rx="10" fill="${C.muted}"/><rect x="-70" y="-200" width="140" height="30" rx="12" fill="${C.muted}"/>` +
          [0, 1, 2].map(i => { const u = ((t * 1.4 + i / 3) % 1); return `<path d="M 0 ${F1(-110 + u * 120)} q 12 20 0 30 q -12 -10 0 -30 Z" fill="${WM.water}"/>`; }).join('') +
          `<ellipse cx="-56" cy="80" rx="80" ry="46" fill="#f6d6bd" transform="rotate(${F1(20 + Math.sin(t * 6) * 6)} -56 80)"/><ellipse cx="56" cy="80" rx="80" ry="46" fill="#f2cbb0" transform="rotate(${F1(-20 - Math.sin(t * 6) * 6)} 56 80)"/>` +
          [[-120, 20], [110, 10], [0, 150], [-90, 150], [100, 140]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${F1(12 + 4 * Math.sin(t * 4 + i))}" fill="#fff" stroke="${WM.water}" stroke-width="4"/>`).join('');
        const road2 = `<rect x="-280" y="-270" width="560" height="540" fill="${WM.grass}"/><rect x="-280" y="-60" width="560" height="260" fill="#7f868c"/>` + [-220, -80, 60, 200].map(x => `<rect x="${x}" y="62" width="80" height="14" fill="#fff"/>`).join('') +
          g(`<rect x="-110" y="-50" width="220" height="70" rx="20" fill="${C.blueUi}"/><path d="M -70 -50 L -40 -100 L 50 -100 L 80 -50 Z" fill="${C.blueUi}"/><path d="M -52 -54 L -32 -90 L 2 -90 L 2 -54 Z M 12 -54 L 12 -90 L 44 -90 L 64 -54 Z" fill="#dce8ef"/><circle cx="-60" cy="22" r="26" fill="#2b2f33"/><circle cx="60" cy="22" r="26" fill="#2b2f33"/>`, { x: -400 + ((t * 260) % 900), y: 0 }) +
          `<circle cx="0" cy="130" r="54" fill="#fff" stroke="${C.red}" stroke-width="12"/><line x1="-36" y1="94" x2="36" y2="166" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/>`;
        b += g(car > 0.5 ? pane(road2, 'しゃどうには でない', C.red, 'lk5') : pane(hands, 'てを あらう', C.red, 'lk4'), { x: PX, y: PY, o: p4 }); }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「ミミズ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
