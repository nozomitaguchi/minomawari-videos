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
const TOPIC = 'ファスナー';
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
// みのまわり図鑑 動画「ファスナーは、どうして ひっぱるだけで しまるの？」
// 出どころ：everyday-trivia trivia/zipper-slider.md（メモ：ideas/notes/zipper.md）。絵の形は サイトの図 assets/figures-zipper.js と そろえて ある
// 色の約束：ひだりの は＝あお、みぎの は＝だいだい、テープ＝うすき、スライダー＝はいいろ、まんなかの はしら＝むらさき、ひきて＝あか、つめ＝みどり、ばね＝きいろ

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
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const rad = d => d * Math.PI / 180;
// 行の中の とちゅう（f = 0〜1）の秒
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });

function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}


// ---------- ファスナーの道具 ----------
const ZP = {
  L: '#6a98bd', LD: '#3f6f96', R: '#e09d62', RD: '#b06f37', tape: '#f0e2b0', tapeD: '#d6c48c', sl: '#b9bcc0', slD: '#7d8287', slL: '#e4e6e8',
  pil: '#8f83bf', pilD: '#5f5591', tab: '#c9634e', tabD: '#9c4636', claw: '#2e8a63', clawD: '#1f6346', spring: '#e5b844',
  coat: '#8fb7a4', coatD: '#5f8f78', inner: '#fff3dc', skin: '#f6d6bd', skinLn: '#d9a888', hair: '#4b3226', way: '#f6f4ec',
};
const f1 = v => (Math.round(v * 10) / 10).toString();
// ひとつの は（まえから）。あたまが +x を むく。あたまの さきが x=4、ねもとが x=-17
const zEl = (side, s = 1) => {
  const c = side === 'L' ? ZP.L : ZP.R, d = side === 'L' ? ZP.LD : ZP.RD;
  return `<g transform="scale(${s})"><rect x="-17" y="-3" width="9" height="6" rx="1.2" fill="${d}"/><path d="M-9 -3H1.5A3 3 0 0 1 1.5 3H-9Z" fill="${c}"/><circle cx="0.6" cy="0" r="1.3" fill="${d}" opacity="0.7"/></g>`;
};
// ファスナーの くさり。P(s)={x,y,tx,ty}：まん中の せん（s は うえむきに ふえる）。D(s)：ひらき（かたがわ）。p：はの あいだ（かたがわは 2p ごと）。n：はの かず
function zChain(P, D, n, o = {}) {
  const p = o.p || 7, sc = o.s || 1, s0 = o.s0 || 0;
  // ひだりの は（sg=-1）は ひだりへ、みぎの は（sg=+1）は みぎへ ひらく（あたまは いつも まん中を むく）
  const side = (s, sg) => { const q = P(s), d = D(s); return [q.x - sg * q.ty * d, q.y + sg * q.tx * d]; };
  const axis = (s, sg) => {
    const a = side(s - 0.5, sg), b = side(s + 0.5, sg);
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    return sg < 0 ? [-ty, tx] : [ty, -tx];
  };
  let tapes = '', els = '';
  if (!o.noTape) for (const sg of [-1, 1]) {
    const pts = [];
    for (let s = s0 - p; s <= s0 + n * p + p; s += 2) {
      const q = side(s, sg), ax = axis(s, sg);
      pts.push(`${f1(q[0] - ax[0] * (o.tapeIn || 24) * sc)} ${f1(q[1] - ax[1] * (o.tapeIn || 24) * sc)}`);
    }
    tapes += `<path d="M${pts.join('L')}" fill="none" stroke="${ZP.tape}" stroke-width="${f1((o.tapeW || 18) * sc)}" stroke-linejoin="round"/>`;
  }
  for (let k = 0; k <= n; k++) {
    const s = s0 + k * p, sg = k % 2 ? 1 : -1;
    if (o.range && (s < o.range[0] || s > o.range[1])) continue;
    const q = side(s, sg), ax = axis(s, sg);
    const deg = (Math.atan2(ax[1], ax[0]) * 180) / Math.PI;
    els += `<g transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${f1(deg)})">${zEl(sg < 0 ? 'L' : 'R', sc)}</g>`;
  }
  return tapes + els;
}
const zVert = (cx, yb) => s => ({ x: cx, y: yb - s, tx: 0, ty: -1 });
// スライダー（まえから）。cx, yt：うえの はし（かたぐち）。たかさ 40
const zSlider = (cx, yt, s = 1, o = {}) => {
  const w1 = 30 * s, w2 = 23 * s, h = 40 * s;
  const body = `M${f1(cx - w1)} ${f1(yt)}L${f1(cx + w1)} ${f1(yt)}L${f1(cx + w2)} ${f1(yt + h)}L${f1(cx - w2)} ${f1(yt + h)}Z`;
  let out = `<path d="${body}" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.3" stroke-linejoin="round"/>`;
  out += `<path d="M${f1(cx - w1 + 4 * s)} ${f1(yt + 4 * s)}L${f1(cx + w1 - 4 * s)} ${f1(yt + 4 * s)}" stroke="${ZP.slL}" stroke-width="${f1(2 * s)}" stroke-linecap="round"/>`;
  if (o.tab !== false) {
    out += `<rect x="${f1(cx - 4 * s)}" y="${f1(yt + 6 * s)}" width="${f1(8 * s)}" height="${f1(10 * s)}" rx="${f1(2 * s)}" fill="${ZP.slD}"/>`;
    out += `<rect x="${f1(cx - 7 * s)}" y="${f1(yt + 12 * s)}" width="${f1(14 * s)}" height="${f1(40 * s)}" rx="${f1(5 * s)}" fill="${ZP.tab}" stroke="${ZP.tabD}" stroke-width="1"/>`;
    out += `<rect x="${f1(cx - 3 * s)}" y="${f1(yt + 38 * s)}" width="${f1(6 * s)}" height="${f1(9 * s)}" rx="${f1(3 * s)}" fill="#fff" opacity="0.8"/>`;
  }
  return out;
};
// まえから みた ファスナー全体。cx, yb：いちばん した。sTop：スライダーの うえの はし（かたぐち）の たかさ。した＝かみあう、うえ＝V の じに ひらく
function zipFront(cx, yb, n, sTop, o = {}) {
  const sc = o.s || 1, k = o.k || 0.32, h = 40 * sc, d0 = 9 * sc, sB = sTop - h, p = 7 * sc;
  const D = s => (s <= sB ? 0 : s <= sTop ? d0 * Math.pow((s - sB) / h, 1.6) : d0 + (s - sTop) * k);
  let inner = '';
  if (o.inner) {
    const l = [], r = [];
    for (let s = sB; s <= n * p + p; s += 3) { l.push(`${f1(cx - D(s))} ${f1(yb - s)}`); r.unshift(`${f1(cx + D(s))} ${f1(yb - s)}`); }
    inner = `<path d="M${l.join('L')}L${r.join('L')}Z" fill="${o.inner}"/>`;
  }
  return inner + zChain(zVert(cx, yb), D, n, { s: sc, p }) + (o.noSlider ? '' : zSlider(cx, yb - sTop, sc, o));
}
// スライダーの なか（うえの いたを とった ところ）。単位は u。まん中 x=0、かたぐち（うえの はし）y=0、でぐち（したの はし）y=CUT.h
const CUT = { sc: 1.6, h: 150, dT: 24, extra: 70, above: 60, k: 0.35, out: 29.5 };
CUT.sM = CUT.extra + CUT.h * 0.28; CUT.sT = CUT.extra + CUT.h; CUT.p2 = 14 * CUT.sc;
const cutD = s => (s <= CUT.sM ? 0 : s <= CUT.sT ? CUT.dT * Math.pow((s - CUT.sM) / (CUT.sT - CUT.sM), 1.5) : CUT.dT + (s - CUT.sT) * CUT.k);
const cutY = s => CUT.h + CUT.extra - s;
const CUT_BODY = (() => { const w1 = 38 * CUT.sc, w2 = 28 * CUT.sc; return `M${-w1} 0L${w1} 0L${w2} ${CUT.h}L${-w2} ${CUT.h}Z`; })();
// shift：はの ならびの ずれ（-CUT.p2〜0）。へらすと はが したへ すすむ（しめる）、ふやすと うえへ すすむ（あける）
//   lid：うえの いたの こさ、lidOff：いたを とった ぐあい 0〜1、yhi：ワイの じの しるし、wallHi：ななめの かべの しるし、pilHi：はしらの しるし
function cutView(shift, { lid = 0, lidOff = 0, yhi = 0, wallHi = 0, pilHi = 0, t = 0 } = {}) {
  const { sc, h, extra, sT, sM } = CUT, P = zVert(0, h + extra), p = 7 * sc;
  const nn = Math.ceil((sT + CUT.above + 4 * p) / p);
  let out = zChain(P, cutD, nn, { s: sc, p, s0: shift });
  out += `<path d="${CUT_BODY}" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const pl = [], pr = [];
  for (let s = extra; s <= sT + 0.01; s += 3) { const d = cutD(s) + CUT.out, y = cutY(s); pl.push(`${f1(-d)} ${f1(y)}`); pr.unshift(`${f1(d)} ${f1(y)}`); }
  out += `<path d="M${pl.join('L')}L${pr.join('L')}Z" fill="${ZP.way}"/>`;
  if (wallHi > 0) {
    const wl = [], wr = [];
    for (let s = sM - 6; s <= sT + 0.01; s += 3) { const d = cutD(s) + CUT.out, y = cutY(s); wl.push(`${f1(-d)} ${f1(y)}`); wr.push(`${f1(d)} ${f1(y)}`); }
    out += `<g fill="none" stroke="${ZP.tab}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(wallHi)}"><path d="M${wl.join('L')}"/><path d="M${wr.join('L')}"/></g>`;
  }
  out += zChain(P, cutD, nn, { s: sc, p, s0: shift, noTape: true, range: [extra + 2, sT - 2] });
  // まんなかの はしら
  if (pilHi > 0) out += `<circle cx="0" cy="26" r="${34 + Math.sin(t * 5) * 2}" fill="${ZP.pil}" opacity="${0.28 * clamp(pilHi)}"/>`;
  out += `<path d="M-13 2L13 2L2.5 50Q0 55 -2.5 50Z" fill="${ZP.pil}" stroke="${ZP.pilD}" stroke-width="1.2" stroke-linejoin="round"/>`;
  if (yhi > 0) {
    const yl = [], yr = [];
    for (let s = sT; s >= sM - 0.01; s -= 3) { const d = cutD(s) + 10 * Math.min(1, (s - sM) / 30 + 0.25), y = cutY(s); yl.push(`${f1(-d)} ${f1(y)}`); yr.push(`${f1(d)} ${f1(y)}`); }
    const ym = cutY(sM) + 10;
    out += `<g fill="none" stroke="#f6b500" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${0.8 * clamp(yhi)}"><path d="M${yl.join('L')}L0 ${f1(ym)}L0 ${h - 4}"/><path d="M${yr.join('L')}L0 ${f1(ym)}"/></g>`;
  }
  out += `<path d="${CUT_BODY}" fill="none" stroke="${ZP.slD}" stroke-width="1.8" stroke-linejoin="round"/>`;
  if (lid > 0) {
    const w1 = 38 * sc;
    out += `<g transform="translate(${f1(lidOff * 74)} ${f1(-lidOff * 50)}) rotate(${f1(lidOff * 16)})" opacity="${clamp(lid)}"><path d="${CUT_BODY}" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M${-w1 + 8} 8L${w1 - 8} 8" stroke="${ZP.slL}" stroke-width="4" stroke-linecap="round"/><rect x="-8" y="14" width="16" height="22" rx="4" fill="${ZP.slD}"/>` +
      `<rect x="-14" y="28" width="28" height="104" rx="11" fill="${ZP.tab}" stroke="${ZP.tabD}" stroke-width="1.6"/><rect x="-6" y="96" width="12" height="24" rx="6" fill="#fff" opacity="0.8"/></g>`;
  }
  return out;
}
const CUTX = 800, CUTY = 176, CK = 4.0;
const cp = (x, y) => [CUTX + x * CK, CUTY + y * CK];
const cutAt = inner => `<g transform="translate(${CUTX} ${CUTY}) scale(${CK})">${inner}</g>`;
// よこから きった は（うえに へこみ、したに でっぱり。まん中 ±14）。L：ひだりの は（あお）
const sideBar = (x, y, L) => {
  const c = L ? ZP.L : ZP.R, d = L ? ZP.LD : ZP.RD, x0 = L ? x - 96 : x - 22, x1 = L ? x + 22 : x + 96;
  return `<path d="M${x0} ${f1(y)}H${x - 14}Q${x} ${f1(y + 9)} ${x + 14} ${f1(y)}H${x1}V${f1(y + 9)}H${x + 14}Q${x} ${f1(y + 18)} ${x - 14} ${f1(y + 9)}H${x0}Z" fill="${c}" stroke="${d}" stroke-width="1.3" stroke-linejoin="round"/>`;
};
// かさなった は（よこから）。pitch 14 で すっぽり はまる
function sideStack(x, y, n, pitch = 14, first = 0) {
  let out = '';
  for (let i = n - 1; i >= 0; i--) out += sideBar(x, y + i * pitch, (i + first) % 2 === 0);
  return out;
}
// ひきてを はなすと とまる スライダー（よこから）。k：0＝ひきてを ひいて いる（つめが ぬけて うごく）、1＝はなした（つめが はの あいだ）。off：はの ならびの ずれ
function lockSide(x, y, k, off = 0) {
  let out = `<rect x="${x - 60}" y="${y + 6}" width="${12 * 11 + 120}" height="4" fill="${ZP.tapeD}"/>`;
  for (let i = -6; i < 18; i++) {
    const L = ((i % 2) + 2) % 2 === 0, tx = x + i * 11 + off;
    out += `<rect x="${f1(tx)}" y="${y}" width="7" height="16" rx="2" fill="${L ? ZP.L : ZP.R}" stroke="${L ? ZP.LD : ZP.RD}" stroke-width="1"/>`;
  }
  const bx = x + 26, bw = 80, gx = x + 5 * 11 + 7 + 2, cy = lerp(y - 6, y + 12, k), sy = lerp(y - 34, y - 24, k);
  out += `<rect x="${bx}" y="${y - 12}" width="${bw}" height="8" rx="2" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.2"/>`;
  out += `<rect x="${bx}" y="${y + 20}" width="${bw}" height="8" rx="2" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.2"/>`;
  out += `<rect x="${bx + bw - 6}" y="${y - 12}" width="6" height="40" fill="${ZP.sl}" stroke="${ZP.slD}" stroke-width="1.2"/>`;
  out += `<path d="M${gx - 3} ${f1(cy - 18)}H${gx + 3}V${f1(cy - 4)}L${gx} ${f1(cy)}L${gx - 3} ${f1(cy - 4)}Z" fill="${ZP.claw}" stroke="${ZP.clawD}" stroke-width="1"/>`;
  out += `<path d="M${bx + 8} ${y - 14}Q${gx} ${f1(sy - 6)} ${bx + bw - 10} ${y - 14}" fill="none" stroke="${ZP.spring}" stroke-width="3.2" stroke-linecap="round"/>`;
  out += `<path d="M${gx} ${f1(sy - 1)}V${f1(cy - 18)}" stroke="${ZP.claw}" stroke-width="2"/>`;
  out += `<g transform="rotate(${f1(lerp(-24, 0, k))} ${bx + 8} ${y - 32})"><rect x="${bx + 2}" y="${f1(lerp(y - 40, y - 34, k))}" width="${bw - 4}" height="8" rx="4" fill="${ZP.tab}" stroke="${ZP.tabD}" stroke-width="1"/></g>`;
  return out;
}
// ゆびさき
const fingertip = (x, y, r = 0, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})"><rect x="-20" y="-150" width="40" height="170" rx="20" fill="${ZP.skin}" stroke="${ZP.skinLn}" stroke-width="5"/><path d="M -11 2 Q 0 12 11 2 L 11 -14 Q 0 -22 -11 -14 Z" fill="#fbe9dc" stroke="${ZP.skinLn}" stroke-width="3"/></g>`;
// コップ（かさねる）
const cupStack = (n = 3, s = 1) => { let o = ''; for (let i = 0; i < n; i++) o += `<g transform="translate(0 ${-i * 16})"><path d="M -30 -40 L 30 -40 L 23 30 Q 22 36 16 36 L -16 36 Q -22 36 -23 30 Z" fill="${['#f4c9a0', '#bfe0f2', '#f1b8a8'][i % 3]}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/><path d="M -30 -40 L 30 -40" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></g>`; return `<g transform="scale(${s})">${o}</g>`; };
const OPTS = [['①', 'のりで くっつけて いる'], ['②', 'じしゃくで ひっぱりあって いる'], ['③', 'せまく なる みちが、よせて はめて いる']];

// 1. つかみ：うわぎの ファスナーを ジーッと しめる
const coatShape = (cx) => `<path d="M ${cx - 420} 1080 L ${cx - 420} 250 Q ${cx - 420} 140 ${cx - 300} 110 L ${cx - 110} 70 L ${cx} 150 L ${cx + 110} 70 L ${cx + 300} 110 Q ${cx + 420} 140 ${cx + 420} 250 L ${cx + 420} 1080 Z" fill="${ZP.coat}"/>` +
  `<path d="M ${cx - 110} 70 L ${cx} 150 L ${cx - 60} 250 L ${cx - 190} 130 Z" fill="${ZP.coatD}"/><path d="M ${cx + 110} 70 L ${cx} 150 L ${cx + 60} 250 L ${cx + 190} 130 Z" fill="${ZP.coatD}"/>` +
  `<rect x="${cx - 330}" y="620" width="170" height="26" rx="13" fill="${ZP.coatD}"/><rect x="${cx + 160}" y="620" width="170" height="26" rx="13" fill="${ZP.coatD}"/>`;
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    const CX = 1120, YB = 960, K = 3.5;
    let out = `<rect width="1920" height="1080" fill="#eef4ef"/>` + coatShape(CX);
    // スライダーが うえへ（ジーッ）
    const up = eio(prog(t, cueF(0, 0.45), Math.max(2, (cueE(0) - c0) * 0.6)));
    const sTop = lerp(70, 196, up);
    out += g(zipFront(0, 0, 32, sTop, { inner: ZP.inner }), { x: CX, y: YB, s: K });
    const sy = YB - sTop * K;
    // ひっぱる やじるし
    out += g(arrow2(CX + 170, sy + 150, CX + 170, sy + 10, C.redUi, 12), { o: win(t, cueF(0, 0.3), cueE(0) + 0.2, 0.25) });
    out += kidShow('B', t, 470, 850, { s: 0.42, start: 0.4, n: 1, bubble: false, look: [7, -3] });
    out += kidShow('S', t, 300, 850, { s: 0.42, start: 0.2, n: 0, look: [7, -3], side: 'right' });
    out += tag(CX + 6, YB - 150, CX + 500, YB - 240, 'ぴったり くっついた', prog(t, cueF(2, 0.55), 0.3), { col: C.accent, size: 46 });
    out += pop(bigQ(170), t, c3 + 0.9, 560, 330);
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 760, 250);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${ZP.LD}">ファスナー</tspan>は、どうして</text>`, { x: 760, y: 420, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ひっぱるだけで しまるの？</text>`, { x: 760, y: 580, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const zt = lerp(60, 150, eio(prog(t, tt0 + 1.8, 2.2)));
      out += pop(g(zipFront(0, 0, 26, zt), { s: 4.2 }), t, tt0 + 1.6, 1640, 960);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'スライダーの なかで、なにが おきて いる？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(zipFront(0, 0, 12, 56), { s: 3.0, y: 160 }) + text(126, -196, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1668, 380);
    out += kidShow('B', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. テープ・は・スライダー ／ はの かたち（かたほうは でっぱり、はんたいは へこみ）
SCENES.push({
  id: 'teeth',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const ZX = 700, ZY = 900, K = 3.7, sTop = 104;
    const mv = eio(prog(t, c2 - 0.5, 0.8));   // はの はなしに なったら ひだりへ よせる
    const zx = lerp(ZX, 470, mv);
    out += g(zipFront(0, 0, 30, sTop), { x: zx, y: ZY, s: K });
    const U = (ux, s) => [zx + ux * K, ZY - s * K];
    const aO = 1 - prog(t, c2 - 0.6, 0.4);
    if (aO > 0) {
      const [tx1, ty1] = U(58, 170), [ex, ey] = U(22, 150), [sx, sy] = U(24, 88), [hx, hy] = U(4, 62);
      let a = tag(tx1, ty1, 1320, 200, 'テープ（ぬの）', prog(t, cueF(0, 0.22), 0.3), { col: '#9a7b2e', size: 48 });
      a += tag(ex, ey, 1320, 350, 'は（ちいさな は）', prog(t, cueF(0, 0.66), 0.3), { col: ZP.RD, size: 48 });
      a += tag(hx, hy, 1320, 650, 'ひきて（とって）', prog(t, cueF(1, 0.14), 0.3), { col: ZP.tabD, size: 48 });
      a += tag(sx, sy, 1320, 500, 'スライダー', prog(t, cueF(1, 0.5), 0.3), { col: C.ink, size: 54 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.5);
    if (bO > 0) {
      // ひとつの はを おおきく
      const [px, py] = U(-30, 156);
      let b = `<circle cx="${px}" cy="${py}" r="34" fill="none" stroke="${C.ink}" stroke-width="6"/><line x1="${px + 34}" y1="${py - 6}" x2="930" y2="330" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.7"/>`;
      let c = card(940, 620);
      c += ctext(-235, -250, 'まえから', { size: 40, w: 900, fill: C.muted }) + ctext(215, -250, 'よこから きると', { size: 40, w: 900, fill: C.muted });
      c += `<line x1="-10" y1="-270" x2="-10" y2="190" stroke="${C.line}" stroke-width="4"/>`;
      c += `<rect x="-420" y="-160" width="120" height="250" fill="${ZP.tape}"/><rect x="-326" y="-160" width="34" height="250" rx="17" fill="${ZP.tapeD}"/>` + g(zEl('L', 13), { x: -130, y: -36 });
      c += ctext(-360, 138, 'テープ', { size: 34, w: 900, fill: '#9a7b2e' }) + ctext(-150, 138, 'は', { size: 40, w: 900, fill: ZP.LD });
      // よこから きった かたち（うえが へこみ、したが でっぱり）
      const k1 = prog(t, cueF(2, 0.3), 0.3), k2 = prog(t, cueF(2, 0.66), 0.3);
      c += g(sideBar(0, 0, true), { x: 280, y: -60, s: 3.3 });
      c += tag(280, 14, 280, 150, 'でっぱり', k1, { col: ZP.LD, size: 46 });
      c += tag(280, -44, 280, -168, 'へこみ', k2, { col: ZP.LD, size: 46 });
      c += ctext(0, 258, 'どの はも おなじ かたち', { size: 44, w: 900, fill: C.ink });
      b += g(c, { x: 1390, y: 470, s: lerp(0.94, 1, eo(bO)) });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. みぎと ひだりは たがいちがい。かみあうと、でっぱりが となりの へこみに はいる
SCENES.push({
  id: 'nest',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // ひだり：まえから（かみあった は）
    const FX = 470, FY = 800, K = 9, N = 9;
    out += g(zChain(zVert(0, 0), () => 0, N, { p: 7 }), { x: FX, y: FY, s: K });
    out += pop(badge('まえから', { fill: C.muted, size: 38 }), t, 0.3, FX, 150);
    for (let k = 0; k <= N; k++) {
      const L = k % 2 === 0, y = FY - k * 7 * K, st = c0 + 1.2 + (N - k) * 0.42, o = prog(t, st, 0.25);
      if (o <= 0) continue;
      const hi = win(t, st, st + 0.5, 0.15);
      out += g(`<circle r="${22 + hi * 8}" fill="${L ? ZP.LD : ZP.RD}"/>` + text(0, 2, L ? 'ひ' : 'み', { size: 30, w: 900, fill: '#fff' }), { x: FX + (L ? -330 : 330), y, o });
    }
    out += lab(FX - 330, 880 - 660, 'ひだり', prog(t, c0 + 1.0, 0.3), { col: ZP.LD, size: 36 }) + lab(FX + 330, 880 - 660, 'みぎ', prog(t, c0 + 1.0, 0.3), { col: ZP.RD, size: 36 });
    // みぎ：よこから（かさなる）
    const sO = prog(t, c1 - 0.2, 0.5);
    if (sO > 0) {
      const SX = 1280, SY = 236, SK = 4;
      const close = eio(prog(t, cueF(1, 0.25), 1.4)), pitch = lerp(23, 14, close);
      let s = pop(badge('よこから きると', { fill: C.muted, size: 38 }), t, c1 - 0.1, SX, 150);
      s += g(sideStack(0, 0, 5, pitch), { x: SX, y: SY, s: SK });
      s += lab(SX - 60, 606, 'でっぱりが へこみに すっぽり', prog(t, cueF(1, 0.62), 0.3), { col: C.ink, size: 40 });
      s += pop(g(cupStack(3, 1.1), { x: -250, y: 14 }) + text(-196, 2, 'コップを かさねた みたい', { size: 40, w: 900, anchor: 'start' }), t, c2 + 0.5, SX - 30, 744);
      out += g(s, { o: sO });
    }
    out += kidShow('B', t, 1770, 846, { s: 0.42, start: c2 + 0.2, n: 0, bubble: false });
    out += talkBubble('B', 1716, 612, 1768, 846 - (KID_HEAD.B[0] + 14) * 0.42, 40);
    return out;
  },
});

// 5. スライダーの なかは「ワイ」の じの みち
const flowDown = (t, t0, v = 15) => -(((Math.max(0, t - t0) * v) % CUT.p2 + CUT.p2) % CUT.p2);
SCENES.push({
  id: 'inside',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const off = eio(prog(t, c1 + 0.3, 1.0));                     // うえの いたを パカッ
    const fl0 = c1 + 1.6;
    out += cutAt(cutView(flowDown(t, fl0, 13), { lid: 1 - prog(t, c1 + 0.9, 0.6), lidOff: off, yhi: win(t, cueF(1, 0.5), c2 + 0.2, 0.4) * (0.75 + 0.25 * Math.sin(t * 5)), t })) + topBadge();
    const [sx, sy] = cp(46, 60);
    out += tag(sx, sy, 1400, 300, 'スライダー', win(t, c0 + 0.4, c1 + 0.2, 0.3), { col: C.ink, size: 54 });
    out += pop(burst(0, 0, 'パカッ', t, c1 + 0.3, { col: C.ochre, size: 64, end: c1 + 1.8 }), t, c1 + 0.3, 1250, 190);
    // ワイの じ
    const yk = prog(t, cueF(1, 0.5), 0.4);
    out += g(card(520, 300) + `<path d="M -70 -90 L 0 -6 L 70 -90 M 0 -6 L 0 96" fill="none" stroke="#f6b500" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>` + text(110, -40, 'ワイ', { size: 58, w: 900, anchor: 'start' }) + text(110, 40, 'の じ', { size: 48, w: 900, anchor: 'start' }), { x: 1480, y: 330, o: yk * (1 - prog(t, c2 - 0.3, 0.4)), s: lerp(0.9, 1, eo(yk)) });
    // うえの 2つの くち
    const mk = prog(t, c2 + 0.2, 0.4);
    if (mk > 0) {
      const [lx, ly] = cp(-34, -6), [rx, ry] = cp(34, -6), bob = Math.sin(t * 5) * 8;
      out += g(arrow2(lx - 40, ly - 104 + bob, lx - 8, ly + 6 + bob, C.ink, 14) + arrow2(rx + 40, ry - 104 + bob, rx + 8, ry + 6 + bob, C.ink, 14), { o: mk });
      out += tag(rx + 44, ry + 10, 1420, 250, 'うえの 2つの くち', mk, { col: C.ink, size: 48 });
      const [ex, ey] = cp(0, CUT.h);
      out += tag(ex + 60, ey - 14, 1420, 700, 'したの 1つの くち', prog(t, cueF(2, 0.62), 0.4), { col: C.ink, size: 48 });
      out += lab(1420, 470, 'みぎと ひだり、1れつずつ', prog(t, cueF(2, 0.4), 0.4), { col: C.accent, size: 42 });
    }
    out += pop(chameleon(NOW.t, { holdLens: true, eyeL: -20, eyeR: -20 }), t, 0.5, 130, 838, { s: 0.7 });
    return out;
  },
});

// 6. みちが せまく なって、まんなかへ よせる → すっぽり → とおった ところだけ 1ぽんの れつ
SCENES.push({
  id: 'merge',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const aO = 1 - prog(t, c3 - 0.6, 0.5), bO = prog(t, c3 - 0.4, 0.5);
    if (aO > 0) {
      let a = cutAt(cutView(flowDown(t, -3, 13), { wallHi: win(t, c1 + 0.2, c2 + 0.3, 0.3), t }));
      // ひろい → せまい
      const wk = win(t, c0 + 0.5, c1 + 0.4, 0.3);
      const [wl, wy] = cp(-(CUT.dT + CUT.out), 6), [wr] = cp(CUT.dT + CUT.out, 6), [nl, ny] = cp(-CUT.out, CUT.h - 8), [nr] = cp(CUT.out, CUT.h - 8);
      const dbl = (x1, x2, y, col) => arrow2((x1 + x2) / 2, y, x1, y, col, 10) + arrow2((x1 + x2) / 2, y, x2, y, col, 10);
      a += g(dbl(wl, wr, wy - 46, C.blueUi) + lab((wl + wr) / 2 + 420, wy - 46, 'ひろい', 1, { col: C.blueUi, size: 46 }) + `<line x1="${wr + 10}" y1="${wy - 46}" x2="${(wl + wr) / 2 + 340}" y2="${wy - 46}" stroke="${C.blueUi}" stroke-width="5"/>`, { o: wk });
      a += g(dbl(nl, nr, ny + 44, C.redUi) + lab((nl + nr) / 2 + 420, ny + 44, 'せまい', 1, { col: C.redUi, size: 46 }) + `<line x1="${nr + 10}" y1="${ny + 44}" x2="${(nl + nr) / 2 + 340}" y2="${ny + 44}" stroke="${C.redUi}" stroke-width="5"/>`, { o: prog(t, cueF(0, 0.5), 0.3) * (1 - prog(t, c1 + 0.1, 0.3)) });
      // ななめの かべが よせる
      const pk = win(t, c1 + 0.3, c2 + 0.3, 0.3);
      if (pk > 0) {
        const push = 10 + Math.sin(t * 6) * 8;
        [[-1, 46], [-1, 84], [1, 46], [1, 84]].forEach(([sg, y]) => {
          const d = cutD(CUT.sT - y) + CUT.out, [x0, y0] = cp(sg * (d + 16), y);
          a += g(arrow2(x0 + sg * 60 - sg * push, y0 - 14, x0 - sg * 34 - sg * push, y0 + 8, ZP.tab, 12), { o: pk });
        });
        const [kx, ky] = cp(CUT.dT + CUT.out - 8, 40);
        a += tag(kx, ky, 1440, 300, 'ななめの かべ', pk, { col: ZP.tabD, size: 48 });
        a += lab(1440, 430, 'はを まんなかへ よせる', prog(t, cueF(1, 0.5), 0.3) * pk, { col: C.ink, size: 42 });
      }
      // すべって、すっぽり（よこから）
      const rk = prog(t, c2 + 0.2, 0.5);
      if (rk > 0) {
        const u = ((t - c2 - 0.6) % 3.4 + 3.4) % 3.4, sl = eio(clamp(u / 1.5)), hold = u > 1.5;
        let c = card(760, 560) + ctext(0, -232, 'よこから みると', { size: 38, w: 900, fill: C.muted });
        let st = sideStack(0, 0, 3, 14, 1);
        st += `<g transform="translate(${f1(lerp(40, 0, sl))} ${f1(lerp(-46, -14, sl))}) rotate(${f1(lerp(-16, 0, sl))} 20 0)">${sideBar(0, 0, true)}</g>`;
        c += g(st, { x: 0, y: -30, s: 3.3 });
        c += g(arrow2(250, -200, 170, -140, C.ink, 10), { o: hold ? 0 : 1 });
        c += ctext(0, 150, hold ? 'すっぽり！' : 'ななめの さきが すべる', { size: 46, w: 900, fill: hold ? C.accent : C.ink });
        c += g(okIcon(), { x: -170, y: 150, s: 1.3, o: hold ? 1 : 0 });
        c += ctext(0, 222, 'でっぱりが へこみに はいる', { size: 34, w: 700, fill: C.muted });
        a += g(c, { x: 1480, y: 480, o: rk, s: lerp(0.94, 1, eo(rk)) });
      }
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      // とおった ところだけ 1ぽんの れつ
      const ZX = 760, ZY = 960, K = 3.7, sTop = lerp(84, 168, eio(prog(t, c3 + 0.2, Math.max(3, cueE(3) - c3))));
      let b = g(zipFront(0, 0, 32, sTop), { x: ZX, y: ZY, s: K });
      const sy = ZY - sTop * K;
      b += g(arrow2(ZX - 190, sy + 150, ZX - 190, sy + 10, C.redUi, 12), {});
      b += tag(ZX + 70, 190, 1380, 250, 'まだ わかれて いる', prog(t, c3 + 0.6, 0.3), { col: C.muted, size: 46 });
      b += tag(ZX + 12, 790, 1380, 640, 'とおった ところは 1ぽんの れつ', prog(t, cueF(3, 0.4), 0.3), { col: C.accent, size: 44 });
      b += tag(ZX + 70, sy + 80, 1380, 445, 'スライダー', prog(t, c3 + 0.3, 0.3), { col: C.ink, size: 46 });
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 7. あける とき：まんなかの はしらが わける
SCENES.push({
  id: 'open',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg();
    const shift = -CUT.p2 + ((Math.max(0, t - c0 - 0.4) * 13) % CUT.p2);   // はが うえへ（スライダーは したへ）
    out += cutAt(cutView(shift, { pilHi: prog(t, cueF(1, 0.2), 0.4), t })) + topBadge();
    // スライダーを したへ ひく
    const dk = prog(t, c0 + 0.5, 0.4), bob = ((t * 0.9) % 1) * 30;
    const [ax, ay] = cp(-92, 40);
    out += g(arrow2(ax, ay + bob, ax, ay + 170 + bob, C.redUi, 16), { o: dk * (1 - ((t * 0.9) % 1) * 0.5) });
    out += lab(ax - 60, ay + 300, 'したへ ひく', dk, { col: C.redUi, size: 44 });
    // はしら
    const [px, py] = cp(8, 26);
    out += tag(px, py, 1420, 230, 'まんなかの はしら', prog(t, cueF(1, 0.2), 0.3), { col: ZP.pilD, size: 50 });
    const sk = prog(t, cueF(1, 0.55), 0.4);
    if (sk > 0) {
      const [lx, ly] = cp(-30, 12), [rx, ry] = cp(30, 12);
      out += g(arrow2(lx + 10, ly + 60, lx - 110, ly - 110, ZP.LD, 14) + arrow2(rx - 10, ry + 60, rx + 110, ry - 110, ZP.RD, 14), { o: sk });
      out += lab(1420, 380, 'みぎと ひだりに わける', sk, { col: C.ink, size: 44 });
    }
    out += kidShow('S', t, 1500, 846, { s: 0.45, start: 0.3, n: 0, look: [-7, -3] });
    return out;
  },
});

// 8. ひきてを はなすと とまる スライダー（ばねと つめ）
SCENES.push({
  id: 'lock',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    const tL = cueF(0, 0.42), k = eio(prog(t, tL, 0.45));
    const off = t < tL ? -(((tL - t) * 16) % 22) : 0;
    const LX = 600, LY = 570, K = 5.6, X0 = -66, Y0 = 0;
    out += `<clipPath id="lkc"><rect x="90" y="150" width="1250" height="680" rx="30"/></clipPath><rect x="90" y="150" width="1250" height="680" rx="30" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#lkc)">${g(lockSide(X0, Y0, k, off), { x: LX + 110, y: LY, s: K })}</g>`;
    out += pop(badge('よこから みた スライダー', { fill: C.muted, size: 36 }), t, 0.3, 380, 210);
    const U = (x, y) => [LX + 110 + (X0 + x) * K, LY + (Y0 + y) * K];
    // ゆび（ひきてを つまんで いる → はなす）
    const [fx, fy] = U(98, lerp(-70, -40, k));
    out += g(fingertip(0, 0, 200, 0.9), { x: fx + k * 160, y: fy - k * 170, o: 1 - prog(t, tL + 0.2, 0.5) });
    out += pop(burst(0, 0, 'ぱっ', t, tL, { col: C.ochre, size: 56, end: tL + 1.2 }), t, tL, 1180, 300);
    // ことば
    const mvk = 1 - prog(t, tL - 0.1, 0.2);
    out += lab(1630, 330, 'ひきてを ひく', mvk, { col: ZP.tabD, size: 44 }) + lab(1630, 440, 'うごく', mvk, { col: C.accent, size: 50 });
    out += lab(1630, 330, 'ひきてを はなす', prog(t, tL + 0.1, 0.3), { col: ZP.tabD, size: 44 });
    out += pop(badge('とまる', { fill: C.redUi, size: 58, pad: 44 }), t, tL + 0.7, 1630, 450);
    const [gx, gy] = U(64, lerp(-23, -5, k)), [spx, spy] = U(38, lerp(-21, -19, k));
    out += tag(spx, spy, 300, 440, 'ばね', prog(t, cueF(1, 0.08), 0.3), { col: '#a8811f', size: 50 });
    out += tag(gx, gy, 300, 330, 'つめ', prog(t, cueF(1, 0.3), 0.3), { col: ZP.clawD, size: 50 });
    out += lab(715, 778, 'つめが はと はの あいだに はいる', prog(t, cueF(1, 0.5), 0.3), { col: ZP.clawD, size: 40 });
    return out;
  },
});

// 9. 正解 と みてみよう
const kidFace = (s = 1) => `<g transform="scale(${s})"><circle cx="0" cy="-70" r="62" fill="${ZP.skin}"/><path d="M -62 -74 A 62 62 0 0 1 62 -74 Q 30 -108 0 -100 Q -34 -108 -62 -74 Z" fill="${ZP.hair}"/><circle cx="-22" cy="-66" r="7" fill="${ZP.hair}"/><circle cx="22" cy="-66" r="7" fill="${ZP.hair}"/><path d="M -14 -40 Q 0 -30 14 -40" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['でっぱりと へこみの は', ZP.LD], ['ワイの じの みち', ZP.pilD], ['よせて、すっぽり はめる', ZP.RD]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'おとなと ゆっくり うごかして、くちを くらべる', C.ink, c1],
        [okIcon(), 'ゆびで なぞって「ひだり・みぎ」と かぞえる', C.ink, c2],
        [warnIcon(0.5), 'あご・ゆび・かみのけを はさまない', C.red, c3],
        [warnIcon(0.5), 'うごきにくい ときは、むりに ひっぱらない', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 46, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 316 + i * 118); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="#f4f1e6"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const st = 64, ZK = 4.4;
        let q = g(zipFront(0, 0, 24, st), { x: -80, y: 250, s: ZK });
        const sy = 250 - st * ZK;
        q += tag(-10, sy + 6, 150, sy - 40, 'うえは 2つ', prog(t, cueF(1, 0.55), 0.3), { col: C.ink, size: 30 }) + tag(-74, sy + 40 * ZK - 4, 150, sy + 40 * ZK - 40, 'したは 1つ', prog(t, cueF(1, 0.8), 0.3), { col: C.ink, size: 30 });
        p += g(clip('lk1', q) + ctext(0, 212, 'くちを くらべる', { size: 40, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        let q = g(zChain(zVert(0, 0), () => 0, 9, { p: 7 }), { x: -50, y: 190, s: 7 });
        const u = ((t - c2 - 0.8) % 3.2 + 3.2) % 3.2 / 3.2, idx = Math.min(7, Math.floor(u * 8));
        for (let k2 = 0; k2 <= idx; k2++) { const L = k2 % 2 === 0, y = 140 - k2 * 49; q += g(text(0, 0, L ? 'ひだり' : 'みぎ', { size: 30, w: 900, fill: L ? ZP.LD : ZP.RD, anchor: 'start' }), { x: 96, y }); }
        q += fingertip(-50 + 4, 150 - u * 8 * 49 + 34, 168, 0.95);
        p += g(clip('lk2', q) + ctext(0, 212, 'ひだり・みぎ・ひだり・みぎ', { size: 36, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = `<path d="M -270 160 L -270 20 Q -270 -40 -190 -50 L -70 -70 L 0 -20 L 70 -70 L 190 -50 Q 270 -40 270 20 L 270 160 Z" fill="${ZP.coat}"/>`;
        q += g(zipFront(0, 0, 12, 60, { inner: ZP.inner }), { x: 0, y: 170, s: 3 });
        q += g(kidFace(1.5), { x: 0, y: -34 });
        q += g(arrow2(-200, -120, -200, -220, C.accent, 12) + arrow2(200, -120, 200, -220, C.accent, 12), {});
        p += g(clip('lk3', q) + ctext(0, 190, 'かおを はなして', { size: 40, w: 900, fill: C.accent }) + ctext(0, 244, 'ゆっくり', { size: 44, w: 900, fill: C.red }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        const sh = Math.sin(t * 26) * 5 * (1 - prog(t, c4 + 2.2, 0.4));
        let q = g(zipFront(0, 0, 20, 70), { x: sh, y: 300, s: 5.6 });
        q += g(arrow2(170, -40, 170, -200, C.red, 16), {});
        q += g(batsu(52), { x: 170, y: -110, o: prog(t, c4 + 0.8, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.8, 0.3))) });
        p += g(clip('lk4', q) + ctext(0, 212, 'むりに ひっぱらない', { size: 42, w: 900, fill: C.red }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「ファスナーは、どうして ひっぱるだけで しまるの？」へ';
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
