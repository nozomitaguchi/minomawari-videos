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
const TOPIC = 'バナナと れいぞうこ';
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
// バナナと れいぞうこ：バナナを冷蔵庫に入れると、どうして皮がまっ黒になるの？
// 出どころ：everyday-trivia trivia/banana-fridge-black.md（メモ：ideas/notes/banana-fridge.md）
const BF = { yel: '#f7d23e', yelD: '#d9ae1f', grn: '#9cc34f', blk: '#33261c', brn: '#7a5330', flesh: '#fff6dc', fleshD: '#eadfb8',
  fr: '#eef2f5', frD: '#b8c4cc', frIn: '#dff1fb', cold: '#7fc4ee', wall: '#fdf1d8', floor: '#e3c9a0', sea: '#4c9fd6', sky: '#cfeafa' };
const peelCol = (k, green = 0) => mix(mix(BF.yel, BF.grn, green), BF.blk, clamp(k));
// バナナ（まん中が 0,0、はば 380 くらい）。k=黒さ 0〜1、green=緑 0〜1、spots=茶色い点の数、face='ok'|'cold'|'weak'
function banana(k = 0, { green = 0, spots = 0, face = null, t = 0, blackDots = 0 } = {}) {
  const col = peelCol(k, green), edge = mix(col, '#000000', 0.18);
  let o = `<path d="M -176 -66 Q -150 62 0 84 Q 132 92 188 -18 L 172 -32 Q 112 30 0 24 Q -100 18 -150 -74 Z" fill="${col}" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<path d="M -150 -30 Q -110 50 0 62 Q 100 66 160 -4" fill="none" stroke="${mix(col, '#ffffff', 0.35 * (1 - k))}" stroke-width="7" stroke-linecap="round" opacity="0.7"/>`;
  o += `<rect x="-186" y="-98" width="26" height="42" rx="8" fill="${mix(mix('#8a7a3a', '#6f9a3a', green), BF.blk, k * 0.7)}" transform="rotate(-12 -173 -77)"/><circle cx="182" cy="-26" r="9" fill="${BF.blk}"/>`;
  for (let i = 0; i < spots; i++) o += `<circle cx="${-120 + rnd(i, 31) * 250}" cy="${38 + Math.sin(i * 1.9) * 16 - Math.abs(-120 + rnd(i, 31) * 250 - 10) * 0.16}" r="${4 + rnd(i, 32) * 4}" fill="${BF.brn}"/>`;
  for (let i = 0; i < blackDots; i++) o += `<ellipse cx="${-110 + rnd(i, 41) * 230}" cy="${42 + Math.sin(i * 2.3) * 14 - Math.abs(-110 + rnd(i, 41) * 230 - 10) * 0.16}" rx="${9 + rnd(i, 42) * 7}" ry="${6 + rnd(i, 43) * 4}" fill="${BF.blk}" opacity="0.85"/>`;
  if (face) {
    const sh = face === 'cold' ? Math.sin(t * 40) * 2 : 0, ey = 46;
    o += `<g transform="translate(${sh} 0)">` + [-34, 34].map(dx => face === 'weak' ? `<path d="M ${dx - 10} ${ey - 4} l 20 8 m 0 -8 l -20 8" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="${dx}" cy="${ey}" r="8" fill="${C.ink}"/>`).join('') +
      (face === 'ok' ? `<path d="M -14 62 Q 0 74 14 62" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` : `<path d="M -14 70 q 7 -8 14 0 t 14 0" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`) + '</g>';
  }
  return o;
}
// むいたバナナ（まん中 0,0）。k=皮の黒さ
function bananaPeeled(k = 1) {
  const col = peelCol(k), inn = '#f3e6b5';
  let o = `<path d="M -58 40 L -58 150 Q -58 210 0 214 Q 58 210 58 150 L 58 40 Z" fill="${col}"/>`;
  o += `<rect x="-48" y="-270" width="96" height="340" rx="48" fill="${BF.flesh}" stroke="${BF.fleshD}" stroke-width="5"/><path d="M -22 -230 L -22 20 M 16 -240 L 16 20" stroke="${BF.fleshD}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  o += `<path d="M -58 44 Q -200 20 -236 160 Q -130 120 -40 150 Z" fill="${col}"/><path d="M -58 56 Q -170 46 -206 136 Q -124 108 -46 128 Z" fill="${inn}"/>`;
  o += `<path d="M 58 44 Q 200 20 236 160 Q 130 120 40 150 Z" fill="${col}"/><path d="M 58 56 Q 170 46 206 136 Q 124 108 46 128 Z" fill="${inn}"/>`;
  o += `<path d="M -44 60 Q -30 230 20 262 Q 60 160 44 60 Z" fill="${col}"/>`;
  return o;
}
// 冷蔵庫（下のまん中が 0,0。はば 420・高さ 680）。open 0〜1 で上のとびらがあく。inner は中に描くもの（たなは y=-420）
function fridge(open = 0, inner = '', { veg = 0, t = 0 } = {}) {
  const W = 420, H = 680, k = clamp(open);
  let o = `<rect x="${-W / 2}" y="${-H}" width="${W}" height="${H}" rx="26" fill="${BF.fr}" stroke="${BF.frD}" stroke-width="8"/>`;
  o += `<rect x="${-W / 2 + 22}" y="${-H + 22}" width="${W - 44}" height="400" rx="12" fill="${BF.frIn}"/><path d="M ${-W / 2 + 22} -420 h ${W - 44} M ${-W / 2 + 22} -540 h ${W - 44}" stroke="#a9d3ea" stroke-width="8"/>`;
  o += inner;
  const dx = lerp(-W / 2 + 8, W / 2 - 8, eio(k));
  if (k < 1) o += `<rect x="${dx}" y="${-H + 8}" width="${W / 2 - 8 - dx}" height="428" rx="18" fill="${BF.fr}" stroke="${BF.frD}" stroke-width="6"/>` + (k < 0.6 ? `<rect x="${dx + 26}" y="${-H + 150}" width="16" height="130" rx="8" fill="${BF.frD}"/>` : '');
  if (k > 0.5) o += `<rect x="${W / 2 - 6}" y="${-H + 8}" width="${40 * (k - 0.5) * 2}" height="428" rx="10" fill="#dde4e9" stroke="${BF.frD}" stroke-width="6"/>`;
  o += `<rect x="${-W / 2 + 8}" y="-236" width="${W - 16}" height="226" rx="18" fill="${mix(BF.fr, '#cfeccf', veg)}" stroke="${veg > 0 ? C.accent : BF.frD}" stroke-width="${6 + veg * 4}"/><rect x="-70" y="-212" width="140" height="16" rx="8" fill="${BF.frD}"/>`;
  return o;
}
// 温度計（玉のまん中が 0,0、上へ h）。T は度（-5〜30）
const TF = T => clamp((T + 5) / 35);
function thermo(T, { h = 440, marks = [], band = null } = {}) {
  const y = T2 => -40 - (h - 60) * TF(T2);
  let o = `<rect x="-26" y="${-h}" width="52" height="${h}" rx="26" fill="#fff" stroke="#9aa7b0" stroke-width="7"/>`;
  if (band) o += `<rect x="-22" y="${y(band[1])}" width="44" height="${y(band[0]) - y(band[1])}" fill="${C.yellow}" opacity="0.55"/>`;
  o += `<rect x="-11" y="${y(T)}" width="22" height="${-y(T)}" rx="6" fill="${T < 13 ? '#3b8fd9' : C.red}"/><circle r="42" fill="${T < 13 ? '#3b8fd9' : C.red}" stroke="#9aa7b0" stroke-width="7"/>`;
  for (let d = 0; d <= 30; d += 5) o += `<line x1="26" y1="${y(d)}" x2="${d % 10 ? 40 : 50}" y2="${y(d)}" stroke="#9aa7b0" stroke-width="5" stroke-linecap="round"/>`;
  marks.forEach(([T2, s, col]) => { o += `<line x1="-44" y1="${y(T2)}" x2="64" y2="${y(T2)}" stroke="${col}" stroke-width="7" stroke-dasharray="12 8"/>` + text(78, y(T2) + 2, s, { size: 38, w: 900, anchor: 'start', fill: col }); });
  return o;
}
const snow = (x, y, r, o = 1, rot = 0) => o <= 0.01 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${clamp(o)}">` + [0, 60, 120].map(a => `<path d="M 0 ${-r} L 0 ${r} M ${-r * 0.3} ${-r * 0.7} L 0 ${-r * 0.45} L ${r * 0.3} ${-r * 0.7} M ${-r * 0.3} ${r * 0.7} L 0 ${r * 0.45} L ${r * 0.3} ${r * 0.7}" transform="rotate(${a})" stroke="${BF.cold}" stroke-width="${Math.max(4, r * 0.16)}" stroke-linecap="round" fill="none"/>`).join('') + '</g>';
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const elAt = (inner, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const kitchen = () => `<rect width="1920" height="1080" fill="${BF.wall}"/><rect y="850" width="1920" height="230" fill="${BF.floor}"/><rect y="842" width="1920" height="14" fill="#cfae7e"/>`;
const tableShape = (x, y, w = 420) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="26" rx="10" fill="#b98a55"/><rect x="${x - w / 2 + 30}" y="${y + 26}" width="24" height="${850 - y - 26}" fill="#a2743f"/><rect x="${x + w / 2 - 54}" y="${y + 26}" width="24" height="${850 - y - 26}" fill="#a2743f"/>`;
// 新聞紙でつつんだバナナ
const wrapped = () => `<path d="M -150 -50 L 150 -64 L 166 44 L -140 62 Z" fill="#f1efe8" stroke="#b9b4a6" stroke-width="5" stroke-linejoin="round"/>` +
  [0, 1, 2, 3].map(i => `<path d="M ${-120 + (i % 2) * 20} ${-28 + i * 22} l ${200 - (i % 2) * 60} ${-9}" stroke="#a9a498" stroke-width="6" stroke-linecap="round"/>`).join('') + `<rect x="60" y="-40" width="60" height="44" fill="#c9c4b6" transform="rotate(-3)"/>`;

// 1. つかみ：冷蔵庫に入れたら、まっ黒
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = kitchen() + topBadge();
    const a = cue(1), D = cueE(1) - cue(1), at = k => a + D * k;
    // 窓（昼 → 夜 → 朝）
    const night = win(t, at(0.34), at(0.62), D * 0.1);
    out += `<rect x="560" y="170" width="330" height="250" rx="16" fill="${mix('#bfe3f7', '#1f2b4a', night)}" stroke="#c9a876" stroke-width="14"/>`;
    out += sunDisc(lerp(640, 800, prog(t, at(0.6), D * 0.2)), 250 + night * 220, 34, 0, { glow: 0.4 * (1 - night) }).replace(/<circle/g, `<circle opacity="${1 - night}"`).replace(/opacity="[^"]*" opacity=/g, 'opacity=');
    out += g(`<path d="M 14 -34 A 36 36 0 1 0 14 34 A 27 27 0 1 1 14 -34 Z" fill="${C.yellow}"/>`, { x: 730, y: 290, o: night });
    out += `<path d="M 725 170 v 250 M 560 295 h 330" stroke="#c9a876" stroke-width="10"/>`;
    out += pop(badge('つぎのひ', { fill: C.ochre, size: 46 }), t, at(0.62), 330, 470, { end: cueE(1) + 0.3 });
    // 冷蔵庫とバナナ
    const FX = 1330, FY = 850;
    const open = Math.max(win(t, at(0.02), at(0.3), D * 0.07), prog(t, at(0.74), D * 0.08));
    const mv = eio(prog(t, at(0.1), D * 0.12));
    const inFr = mv >= 1, blk = t > at(0.5) ? 1 : 0;
    const bx = lerp(330, FX - 10, mv), by = lerp(600, FY - 470, mv) - Math.sin(mv * Math.PI) * 120;
    const ban = g(banana(blk), { x: 0, y: 0, s: lerp(0.9, 0.72, mv) });
    out += elAt(fridge(open, inFr ? g(ban, { x: -10, y: -470 }) : ''), FX, FY, 1);
    out += tableShape(330, 660, 460);
    if (!inFr) out += g(ban, { x: bx, y: by });
    if (inFr && open > 0.6 && blk) out += [0, 1, 2].map(i => snow(FX - 150 + i * 110, FY - 600 + Math.sin(t * 2 + i) * 10, 16, 0.8, t * 30)).join('');
    // 子どもたち
    out += kidShow('S', t, 760, 850, { s: 0.5, start: 0.3, n: 0, side: 'right', look: [7, -2], enter: 'pop', eyes: t > at(0.8) ? 'wide' : 'open' });
    out += kidShow('B', t, 600, 850, { s: 0.5, start: 0.5, n: 1, bubble: false, look: [7, -2], enter: 'pop', eyes: t > at(0.8) ? 'wide' : 'open' });
    // ふしぎ
    const qO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (qO > 0) {
      const c = card(760, 350) + g(banana(0), { x: -220, y: -40, s: 0.62 }) + g(banana(1), { x: 220, y: -40, s: 0.62 }) +
        `<path d="M -60 -30 h 100 m -30 -26 l 30 26 l -30 26" stroke="${C.ochre}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + text(0, -100, '？', { size: 90, w: 900, fill: C.ochre }) + text(0, 96, 'ひやした だけなのに、どうして？', { size: 38, w: 900 });
      out += g(c, { x: 560, y: 330 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: qO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.ochre}">バナナ</tspan>を <tspan fill="${C.blueUi}">れいぞうこ</tspan>に いれると、</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして かわが まっくろに なるの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(banana(0), { x: -260, s: 0.7 }) + `<path d="M -50 0 h 90 m -30 -26 l 30 26 l -30 26" stroke="${C.ochre}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + g(banana(1), { x: 260, s: 0.7 }), t, t0 + 1.8, 960, 750);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'れいぞうこの なかで、じゅくしすぎるから'], ['②', 'ほかの たべものの いろが、うつるから'], ['③', 'さむすぎて、かわが いたむから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 46, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('S', t, 1710, 900, { s: 0.72, start: 0, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7], enter: 'pop' });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1620, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. バナナは暖かい国のくだもの。船でも 13〜14度
const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -14 0 Q -30 -160 6 -300 L 30 -296 Q 6 -160 16 0 Z" fill="#9a7a4a"/>` +
  [-150, -100, -40, 30, 80].map(a => `<path d="M 16 -300 Q ${Math.cos(a * Math.PI / 180) * 150} ${-300 + Math.sin(a * Math.PI / 180) * 110 - 60} ${16 + Math.cos(a * Math.PI / 180) * 230} ${-300 + Math.sin(a * Math.PI / 180) * 150} Q ${Math.cos(a * Math.PI / 180) * 130} ${-300 + Math.sin(a * Math.PI / 180) * 60} 16 -300 Z" fill="#4c9a41"/>`).join('') +
  `<g transform="translate(40 -250) rotate(70) scale(0.28)">${banana(0, { green: 1 })}</g><g transform="translate(64 -240) rotate(84) scale(0.28)">${banana(0, { green: 1 })}</g></g>`;
SCENES.push({
  id: 'warm',
  draw(t) {
    const sh = eio(prog(t, cue(2) - 0.5, 1.0));   // 島 → 海の上
    let out = `<rect width="1920" height="1080" fill="${BF.sky}"/>` + topBadge();
    out += sunDisc(1560 + sh * 500, 210, 80, 0);
    out += cloud(500 - sh * 300, 230, 0.8) + cloud(1150 - sh * 300, 160, 0.6, '#fff', 0.85);
    out += `<rect y="700" width="1920" height="380" fill="${BF.sea}"/>` + [0, 1, 2, 3, 4, 5].map(i => `<path d="M ${((i * 380 + t * 40) % 2280) - 200} ${740 + (i % 3) * 60} q 40 -22 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`).join('');
    // 島
    const isl = g(`<ellipse cx="0" cy="40" rx="560" ry="130" fill="#ecd9a0"/><ellipse cx="-40" cy="10" rx="430" ry="86" fill="#8fcf7c"/>` + palm(-250, 0, 1.25) + palm(60, 10, 1.0) + palm(280, 20, 0.8), { x: 560 - sh * 1400, y: 700 });
    out += isl;
    out += pop(badge('あたたかい くに', { fill: '#d4612a', size: 50 }), t, cue(0) + 0.6, 560, 190, { end: cue(2) - 0.4 });
    // バナナ（寒いのが苦手）
    const cold = win(t, cue(1) + 0.2, cue(2) - 0.5, 0.3);
    const bO = 1 - prog(t, cue(2) - 0.6, 0.4);
    if (bO > 0) {
      out += g(g(banana(0, { face: cold > 0.5 ? 'cold' : 'ok', t }), { s: 1.25 }) + [0, 1, 2].map(i => snow(-180 + i * 180, -170 + Math.sin(t * 3 + i * 2) * 14, 34, cold, t * 40 + i * 20)).join(''), { x: 1330, y: 440, o: bO * prog(t, cue(0) + 1.0, 0.4) });
      out += pop(badge('さむいのが にがて', { fill: C.blueUi, size: 48 }), t, cue(1) + 0.4, 1330, 640, { end: cue(2) - 0.5 });
    }
    // 船（右へ進む。へさきが右）
    if (sh > 0) {
      const sx = lerp(-300, 760, eo(prog(t, cue(2) - 0.4, 2.4))) + (t - cue(2)) * 12, bob = Math.sin(t * 1.8) * 6;
      const dots = Math.round(8 * prog(t, cue(3) + 1.6, 1.6)), warm = t < cue(3) + 0.6;
      let s = `<path d="M -330 0 L 300 0 L 400 -90 L -360 -90 Z" fill="#3d5a73"/><rect x="-360" y="-104" width="770" height="18" rx="6" fill="#e9eef2"/><rect x="-330" y="-250" width="150" height="150" rx="10" fill="#f4f6f8"/><rect x="-306" y="-226" width="100" height="40" rx="6" fill="#9fd0ea"/><rect x="-290" y="-310" width="40" height="64" fill="#c4553f"/>`;
      s += `<rect x="-150" y="-290" width="500" height="186" rx="14" fill="#fff" stroke="#9aa7b0" stroke-width="7"/>`;
      [[-60, -230], [100, -230], [260, -230], [20, -150], [180, -150]].forEach(([x, y], i) => { s += g(banana(0, { green: 1, blackDots: warm ? 0 : Math.max(0, dots - i) > 0 ? 3 : 0 }), { x, y, s: 0.36 }); });
      out += g(s, { x: sx, y: 770 + bob });
      // 温度計
      const T = lerp(13.5, 6, eio(prog(t, cue(3) + 0.4, 1.4)));
      out += g(card(520, 620) + g(thermo(T, { h: 420, band: [13, 14], marks: [[13.5, '13〜14ど', '#c8602c']] }), { x: -130, y: 250 }) + text(0, -262, 'ふねの なかの おんど', { size: 38, w: 900 }), { x: 1560, y: 440, o: prog(t, cue(2) + 0.3, 0.5) });
      out += pop(badge('それより さむいと…', { fill: C.blueUi, size: 40 }), t, cue(3) + 0.3, 1560, 800);
      out += pop(badge('くろい てんが できる', { fill: BF.blk, size: 46 }), t, cue(3) + 2.2, 700, 330);
    }
    return out;
  },
});

// 4. 13度より寒いと、皮の細胞がこわれて黒くなる
function cellGrid(t, br, dk) {
  // br 0〜1：こわれぐあい、dk 0〜1：黒さ
  let o = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c, x = -270 + c * 180 + (r % 2) * 40 - 20, y = -240 + r * 160;
    const bk = clamp(br * 1.6 - rnd(i, 51) * 0.6), d = clamp(dk * 1.7 - rnd(i, 52) * 0.7);
    const fill = mix('#fbeea8', '#4a3626', d), jx = Math.sin(i * 3.1) * 10 * bk, jy = Math.cos(i * 2.3) * 8 * bk;
    o += `<g transform="translate(${x + jx} ${y + jy}) rotate(${Math.sin(i * 1.7) * 7 * bk})"><rect x="-80" y="-68" width="160" height="136" rx="30" fill="${fill}" stroke="${mix('#c9a83a', '#2a1e16', d)}" stroke-width="8" ${bk > 0.3 ? 'stroke-dasharray="46 22"' : ''}/>`;
    o += `<circle cx="${-24}" cy="-10" r="20" fill="${mix('#e6c85a', '#2a1e16', d)}"/>`;
    if (bk > 0.3) o += `<path d="M 20 -68 l -14 34 l 22 20 l -16 38 l 18 44" fill="none" stroke="${mix('#8a6a20', '#1a120c', d)}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp((bk - 0.3) * 3)}"/>`;
    o += '</g>';
  }
  return o;
}
SCENES.push({
  id: 'cells',
  draw(t) {
    let out = kitchen() + topBadge();
    const FX = 330, FY = 850;
    const br = prog(t, cue(2) + 2.0, 2.6), dk = prog(t, cue(3) + 2.2, 3.2);
    const open = prog(t, 0.3, 0.6) * (1 - prog(t, cue(0) + 2.6, 0.6));
    const mv = eio(prog(t, cue(0) + 1.0, 1.2));
    const ban = g(banana(dk), { s: lerp(0.9, 0.7, mv) });
    out += elAt(fridge(open, mv >= 1 ? g(ban, { x: -10, y: -470 }) : ''), FX, FY, 1);
    if (mv < 1) out += g(ban, { x: lerp(820, FX - 10, mv), y: lerp(520, FY - 470, mv) - Math.sin(mv * Math.PI) * 100 });
    // 温度くらべ
    const tO = win(t, cue(1) - 0.2, cue(2) + 1.4, 0.4);
    if (tO > 0) {
      const T = lerp(13.5, 4, eio(prog(t, cue(1) + 1.6, 1.8)));
      let c = card(760, 620) + g(thermo(T, { h: 420, marks: [[13, '13ど', '#c8602c']] }), { x: -240, y: 250 });
      c += text(150, -230, 'ふねの なか', { size: 40, w: 900, fill: '#c8602c' }) + text(150, -170, '13〜14ど', { size: 56, w: 900, fill: '#c8602c' });
      c += g(text(150, 40, 'れいぞうこの なか', { size: 40, w: 900, fill: C.blueUi }) + text(150, 104, 'ずっと さむい', { size: 56, w: 900, fill: C.blueUi }) + snow(10, 210, 30, 1, t * 30) + snow(150, 210, 30, 1, -t * 30) + snow(290, 210, 30, 1, t * 30), { o: prog(t, cue(1) + 1.8, 0.5) });
      out += g(c, { x: 1260, y: 440, o: tO });
    }
    // ルーペ：皮の細胞
    const lO = prog(t, cue(2) + 0.6, 0.6);
    if (lO > 0) {
      const LX = 1250, LY = 440, R = 330;
      let v = `<clipPath id="cellc"><circle r="${R}"/></clipPath><g clip-path="url(#cellc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="${mix('#f6dc70', '#3a2a1e', dk * 0.8)}"/>${cellGrid(t, br, dk)}`;
      // 酵素のはたらきでできた黒いもの
      const ez = prog(t, cue(3) + 0.3, 1.2);
      if (ez > 0) for (let i = 0; i < 14; i++) { const x = -250 + rnd(i, 61) * 500, y = -250 + rnd(i, 62) * 500, k = clamp(ez * 1.5 - rnd(i, 63) * 0.5); v += `<circle cx="${x + Math.sin(t * 2 + i) * 14}" cy="${y + Math.cos(t * 1.7 + i) * 14}" r="${14 * k}" fill="#e8892e" stroke="#fff" stroke-width="4"/>`; }
      v += [0, 1, 2, 3].map(i => snow(-210 + i * 140, -260 + ((t * 70 + i * 90) % 560), 26, win(t, cue(2) + 1.4, cue(3) + 0.5, 0.4), t * 40)).join('');
      v += `</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/>`;
      out += g(v, { x: LX, y: LY, s: lerp(0.6, 1, eo(lO)), o: lO });
      out += g(`<path d="M ${FX + 150} ${FY - 470} L ${LX - R + 30} ${LY - 60}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: lO * (1 - open) });
      out += pop(badge('かわの さいぼう', { fill: C.blueUi, size: 42 }), t, cue(2) + 1.0, 730, 190, { end: cue(2) + 3.4 });
      out += pop(badge('さいぼうが こわれる', { fill: C.redUi, size: 46 }), t, cue(2) + 3.4, 730, 190, { end: cue(3) + 0.2 });
      out += pop(badge('こうその はたらき', { fill: '#d0761f', size: 44 }), t, cue(3) + 0.5, 730, 190, { end: cue(3) + 3.2 });
      out += pop(badge('かわが くろく かわる', { fill: BF.blk, size: 46 }), t, cue(3) + 3.2, 730, 190);
    }
    out += kidShow('B', t, 700, 850, { s: 0.5, start: cue(3) + 4.0, n: 0, side: 'left' });
    return out;
  },
});

// 5. 低温障害
SCENES.push({
  id: 'teion',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('ていおん しょうがい', { fill: C.blueUi, size: 64, pad: 50 }), t, cue(0) + 0.3, 960, 200);
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      // 温度計：こおる / 寒すぎる / ちょうどいい
      const tk = prog(t, cue(0) + 1.2, 0.5);
      const T = lerp(18, 5, eio(prog(t, cue(1) + 0.6, 2.0)));
      a += g(g(thermo(T, { h: 440, marks: [[0, '', '#3b8fd9']] }), { x: 0, y: 250 }) +
        g(`<rect x="90" y="150" width="330" height="76" rx="20" fill="#dcecf7"/>` + text(255, 190, 'こおる', { size: 40, w: 900, fill: '#3b8fd9' }), { o: prog(t, cue(1) + 0.4, 0.4) }) +
        g(`<rect x="90" y="20" width="330" height="110" rx="20" fill="${C.blueUi}"/>` + text(255, 54, 'こおらないけど', { size: 34, w: 900, fill: '#fff' }) + text(255, 100, 'さむすぎる', { size: 42, w: 900, fill: '#fff' }), { o: prog(t, cue(1) + 2.2, 0.4) }), { x: 420, y: 480, o: tk });
      // バナナ（元気 → ぐったり）
      const weak = prog(t, cue(1) + 2.6, 1.0), dkk = prog(t, cue(1) + 3.0, 3.0) * 0.8;
      a += g(g(banana(dkk, { face: weak > 0.6 ? 'weak' : weak > 0.1 ? 'cold' : 'ok', t }), { s: 1.3, r: weak * 8 }), { x: 1330, y: 440, o: tk });
      a += pop(chipsRow([['やさい', C.accent], ['くだもの', '#d4612a']], t, 0, 0, { start: cue(1) + 4.4, step: 0.5, size: 40 }) + '', t, cue(1) + 4.2, 1330, 640, { end: cue(2) - 0.2 });
      a += pop(badge('さむすぎて いたむ', { fill: C.redUi, size: 46 }), t, cue(1) + 5.6, 1330, 740, { end: cue(2) - 0.2 });
      a += pop(card(820, 130, { fill: C.ochreSoft }) + text(0, 2, 'いきた はたらきが できなくなる', { size: 46, w: 900 }), t, cue(2) + 0.3, 1330, 700);
      out += g(a, { o: aO });
    }
    // 香川県の資料：10度以下で皮が茶色く
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const T = lerp(16, 9, eio(prog(t, cue(3) + 1.8, 1.6))), bk = prog(t, cue(3) + 3.6, 2.4);
      let b = pop(badge('かがわけんの しりょう', { fill: C.ochre, size: 40 }), t, cue(3) + 0.2, 960, 330);
      b += g(thermo(T, { h: 380, marks: [[10, '10ど', C.blueUi]] }), { x: 500, y: 790 });
      b += g(banana(0, {}), { x: 1250, y: 560, s: 1.2 }) + g(g(banana(0, {}).replace(new RegExp(BF.yel, 'g'), '#8a5a2c').replace(/stroke="#[0-9a-f]{6}" stroke-width="5"/, 'stroke="#6e4520" stroke-width="5"'), { x: 1250, y: 560, s: 1.2 }), { o: bk });
      b += pop(badge('10ど いかで、かわが ちゃいろに', { fill: BF.brn, size: 44 }), t, cue(3) + 3.8, 1250, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 皮が黒くても、中身はだいじょうぶ
SCENES.push({
  id: 'inside',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const pk = prog(t, cue(0) + 1.4, 0.5);
    out += g(g(banana(1), { s: 1.5 }), { x: 1050, y: 470, o: 1 - pk, s: lerp(1, 0.9, pk) });
    if (pk > 0) {
      out += g(bananaPeeled(1), { x: 1050, y: 500, o: pk, s: Math.max(back(pk), 0.001) * 1.15 });
      const sp = prog(t, cue(0) + 2.2, 0.5);
      out += sparkleB(930, 250, 30, sp) + sparkleB(1180, 330, 22, sp) + sparkleB(1160, 200, 16, sp);
    }
    out += pop(badge('かわは まっくろ', { fill: BF.blk, size: 46 }), t, 0.5, 480, 330, { end: cue(0) + 1.4 });
    out += pop(badge('なかみは しろい まま', { fill: C.accent, size: 50 }), t, cue(0) + 2.4, 470, 330);
    out += pop(badge('なかみに えいきょう なし', { fill: C.blueUi, size: 44 }), t, cue(1) + 0.5, 470, 450);
    out += pop(card(560, 130, { fill: C.ochreSoft }) + text(0, 2, 'きれいなら おいしい', { size: 46, w: 900 }), t, cue(2) + 0.4, 450, 600);
    out += pop(`<g transform="scale(-0.62 0.62)">${chameleon(NOW.t, { holdLens: true, mouth: lineOf('K') ? 'open' : 'smile' })}</g>`, t, cue(2) + 0.2, 1640, 850);
    out += talkBubble('K', 1560, 600, 1570, 742);
    return out;
  },
});
const sparkleB = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;

// 7. 緑のバナナは、冷蔵庫では熟さない
SCENES.push({
  id: 'green',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 左：緑のまま
    const k1 = prog(t, 0.2, 0.5);
    let a = card(820, 640) + text(0, -260, 'みどりの バナナ', { size: 46, w: 900, fill: '#5c8a2a' });
    a += g(fridge(1, g(banana(0, { green: 1 }), { x: -10, y: -470, s: 0.7 })), { x: -150, y: 250, s: 0.62 });
    a += g(cross(-150, -40, 0.9), { o: prog(t, cue(0) + 3.4, 0.25), s: 1 });
    a += pop(badge('じゅくさない', { fill: C.redUi, size: 46 }), t, cue(0) + 3.8, 190, 0);
    a += g(text(190, 90, 'みどりの まま', { size: 38, w: 900, fill: C.muted }), { o: prog(t, cue(0) + 4.4, 0.4) });
    out += g(a, { x: 500, y: 480, o: k1, s: lerp(0.95, 1, eo(k1)) });
    // 右：熟してから
    const k2 = prog(t, cue(1) - 0.2, 0.5);
    if (k2 > 0) {
      const sp = Math.round(12 * prog(t, cue(1) + 2.6, 1.6));
      let b = card(900, 640) + text(0, -260, 'じゅくしてから いれる', { size: 46, w: 900, fill: C.ochre });
      b += g(banana(0, { spots: sp }), { x: 0, y: -60, s: 1.35 });
      b += pop(badge('ちゃいろい てん', { fill: BF.brn, size: 42 }), t, cue(1) + 3.2, -190, 130);
      b += pop(badge('シュガースポット', { fill: BF.brn, size: 42 }), t, cue(1) + 4.2, 210, 130);
      b += pop(card(520, 110, { fill: C.accentSoft }) + text(0, 2, 'たべごろ！', { size: 54, w: 900, fill: C.accent }), t, cue(1) + 5.8, 0, 240);
      out += g(b, { x: 1400, y: 480, o: k2, s: lerp(0.95, 1, eo(k2)) });
    }
    return out;
  },
});

// 8. 入れるときは、1本ずつ新聞紙でつつんで野菜室へ
SCENES.push({
  id: 'wrap',
  draw(t) {
    let out = kitchen() + topBadge();
    const D0 = cueE(0) - cue(0);
    const sep = eio(prog(t, cue(0) + D0 * 0.25, 0.9)), wr = prog(t, cue(0) + D0 * 0.62, 0.7);
    const go = eio(prog(t, cue(1) + D0 * 0.0 + 3.6, 1.2));
    out += tableShape(600, 640, 900);
    // 3本 → 1本ずつ
    [0, 1, 2].forEach(i => {
      const x0 = 560 + i * 26, y0 = 520 + i * 8, x1 = 300 + i * 300, y1 = 560;
      let x = lerp(x0, x1, sep), y = lerp(y0, y1, sep);
      const w = clamp(wr * 1.4 - i * 0.2);
      if (i === 1 && go > 0) { x = lerp(x1, 1500, go); y = lerp(y1, 730, go) - Math.sin(go * Math.PI) * 60; }
      const sc = i === 1 ? lerp(0.62, 0.5, go) : 0.62;
      if (!(i === 1 && go >= 1)) out += g(g(banana(0, { spots: 5 }), { o: 1 - w }) + g(wrapped(), { o: w, s: 1.25 }), { x, y, s: sc, r: lerp(-16 + i * 8, 0, sep) });
    });
    out += pop(badge('1ぽんずつ きりはなす', { fill: C.accent, size: 44 }), t, cue(0) + D0 * 0.25, 600, 270, { end: cue(0) + D0 * 0.62 });
    out += pop(badge('しんぶんし などで つつむ', { fill: C.ochre, size: 44 }), t, cue(0) + D0 * 0.62, 600, 270, { end: cue(1) + 3.4 });
    // 冷蔵庫（野菜室）
    const FX = 1500, FY = 850, veg = prog(t, cue(1) + 3.0, 0.5);
    out += elAt(fridge(0, '', { veg }) + (go >= 1 ? g(wrapped(), { x: 0, y: -120, s: 0.62 }) : ''), FX, FY, 1);
    // 冷たい空気があたらない
    const cO = win(t, cue(1) + 0.2, cue(1) + 3.4, 0.4);
    if (cO > 0) [0, 1, 2].forEach(i => {
      const f = ((t * 0.5 + i / 3) % 1), x = 600 + (i - 1) * 150, y = lerp(320, 470, f);
      out += snow(x, y, 22, cO * (1 - prog(f, 0.75, 0.25)), t * 60);
      out += `<path d="M ${x - 60} 492 q 60 -40 120 0" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-linecap="round" opacity="${cO * prog(f, 0.7, 0.2) * (1 - prog(f, 0.9, 0.1))}"/>`;
    });
    out += pop(badge('つめたい くうきが ちょくせつ あたらない', { fill: C.blueUi, size: 38 }), t, cue(1) + 0.6, 600, 160, { end: cue(1) + 3.4 });
    out += pop(badge('やさいしつへ', { fill: C.accent, size: 50 }), t, cue(1) + 3.4, 1010, 400);
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'さむすぎて、かわが いたむから', { size: 58, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['バナナは さむいのが にがて', '#d4612a'], ['かわの さいぼうが こわれる', C.blueUi], ['なかみは だいじょうぶ', C.accent]], t, 960, 660, { size: 32, start: 2.6, step: 1.2, gap: 48 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [g(banana(0), { s: 0.2, y: -18 }) + g(banana(0), { s: 0.2, y: 22 }), 'おなじ ふさの 2ほんを、れいぞうこと へやに おく', C.ink],
        [g(banana(0), { s: 0.2, y: -18 }) + g(banana(1), { s: 0.2, y: 22 }), 'つぎのひ、かわの いろを くらべる', C.ink],
        [g(bananaPeeled(1), { s: 0.16, y: 6 }), 'おとなに むいて もらって、なかみも くらべる', C.ink],
        [warnIcon(0.8), 'なかみが いたんで いたら、たべない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 220, 340 + i * 130);
      });
      b += pop(`<g transform="scale(-0.8 0.8)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1680, 830, { s: 1 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「バナナ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
