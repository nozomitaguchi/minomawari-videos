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
const TOPIC = 'べつばら';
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
// みのまわり図鑑 動画「おなかいっぱいなのに、どうしてデザートは食べられるの？」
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
const sparkle = (x, y, r, t, col = '#fff') => { const k = 0.7 + 0.3 * Math.sin(t * 9); return `<path d="M ${x} ${f1(y - r * k)} L ${f1(x + r * 0.22)} ${f1(y - r * 0.22)} L ${f1(x + r * k)} ${y} L ${f1(x + r * 0.22)} ${f1(y + r * 0.22)} L ${x} ${f1(y + r * k)} L ${f1(x - r * 0.22)} ${f1(y + r * 0.22)} L ${f1(x - r * k)} ${y} L ${f1(x - r * 0.22)} ${f1(y - r * 0.22)} Z" fill="${col}"/>`; };

// ---------- この動画の色と絵 ----------
// 色の約束：い＝ピンク、のう＝うすむらさき、「もう いっぱい」の あいず＝あおい てん、ごほうび＝きいろい ほし、さとう＝しろ、マウス＝はいいろ
const DS = { st: '#f9cdd5', stD: '#c9566a', food: '#f2dc9a', brain: '#dcd4f2', brainD: '#8f83bf', cell: '#b9a8e8', full: '#3f8fd6', joy: '#ffc928', joyD: '#c98a00', mouse: '#b9c2c6', mouseD: '#8b979d', pink: '#f1b0bb', wall: '#fbe9cf', table: '#d9a066', tableD: '#b47a45', lab: '#e6f0f3', labD: '#cfdfe5' };
// い（まえから みた かたち）。k: うえの ほう（みぎうえ）の ひろがり 0〜1、lv: なかみの りょう 0〜1
function stPath(k = 0) {
  const X = 130 + 55 * k, T = -135 - 30 * k, B = 100 + 14 * k;
  return `M -22 -215 L -22 -120 Q -40 -55 -72 0 Q -96 38 -150 38 L -150 92 Q -60 ${f1(B + 34)} 30 ${f1(B)} Q ${f1(X)} ${f1(B - 40)} ${f1(X)} -30 Q ${f1(X)} ${f1(T)} 45 ${f1(T)} Q 22 ${f1(T)} 22 -215 Z`;
}
function stomach(k = 0, lv = 0.5, id = 'st', { ghost = false } = {}) {
  const d = stPath(k);
  if (ghost) return `<path d="${d}" fill="#fff" fill-opacity="0.55" stroke="#9aa5a9" stroke-width="7" stroke-dasharray="18 14" stroke-linejoin="round"/>`;
  const yT = lerp(130, -112 - 30 * k, lv);
  let o = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${DS.st}"/>`;
  o += `<g clip-path="url(#${id})"><rect x="-220" y="${f1(yT)}" width="480" height="420" fill="${DS.food}"/>`;
  [[-90, 70, '#e8412c'], [-20, 96, '#36b24a'], [40, 60, '#fff'], [90, 20, '#e79a3c'], [10, 20, '#fff'], [70, -40, '#36b24a'], [120, -70, '#fff'], [60, -100, '#e8412c'], [140, 10, '#e79a3c']].forEach(([x, y, c]) => { if (y > yT + 14) o += `<circle cx="${x}" cy="${y}" r="11" fill="${c}" opacity="0.85"/>`; });
  o += `</g><path d="${d}" fill="none" stroke="${DS.stD}" stroke-width="9" stroke-linejoin="round"/>`;
  return o + `<path d="M ${f1(96 + 50 * k)} ${f1(-84 - 20 * k)} Q ${f1(112 + 52 * k)} -50 ${f1(108 + 52 * k)} -16" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.8"/>`;
}
// のう（よこから。おおきさ 100×90 くらい）
const brain = () => `<path d="M-50 10Q-56 -30 -20 -40Q0 -56 24 -42Q56 -36 52 0Q56 26 30 30Q0 40 -24 30Q-50 30 -50 10Z" fill="${DS.brain}" stroke="${DS.brainD}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-30 -20Q-10 -6 -26 10M6 -36Q-2 -14 14 0M30 -20Q20 0 34 14M-8 12Q2 20 -6 30" fill="none" stroke="${DS.brainD}" stroke-width="2" stroke-linecap="round"/>`;
// 「おなか いっぱい」の さいぼうが ある ばしょ（のうの 絵の なかの 座標）
const SPOT = [2, 14];
const star = (x, y, r, rot = 0) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + rot, rr = i % 2 ? r * 0.46 : r; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * rr) + ' ' + f1(y + Math.sin(a) * rr); } return `<path d="${d}Z" fill="${DS.joy}" stroke="${DS.joyD}" stroke-width="${f1(Math.max(2, r * 0.13))}" stroke-linejoin="round"/>`; };
const dot = (x, y, r = 12) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${DS.full}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.3)}" fill="#fff" opacity="0.7"/>`;
// マウス（みぎむき。あしもとが 原点。はなの さきは (162, -74)）
function mouse(t, { eat = 0, full = 1 } = {}) {
  const ch = eat ? Math.sin(t * 18) * 3 : 0, ry = 54 + 8 * full;
  let o = `<path d="M -98 -40 Q -172 -26 -178 -84 Q -180 -106 -160 -102" fill="none" stroke="${DS.pink}" stroke-width="9" stroke-linecap="round"/>`;
  o += `<ellipse cx="-56" cy="-7" rx="22" ry="9" fill="${DS.mouseD}"/><ellipse cx="42" cy="-7" rx="20" ry="9" fill="${DS.mouseD}"/>`;
  o += `<ellipse cx="-10" cy="${-ry - 4}" rx="98" ry="${ry}" fill="${DS.mouse}"/><ellipse cx="-6" cy="${f1(-ry * 0.62)}" rx="64" ry="${f1(ry * 0.5)}" fill="#e9eef0"/>`;
  o += `<g transform="translate(78 ${f1(-80 + ch)})"><circle cx="-20" cy="-42" r="31" fill="${DS.mouseD}"/><circle cx="-20" cy="-42" r="19" fill="${DS.pink}"/>`;
  o += `<path d="M -48 -18 Q -34 -62 18 -42 L 76 -6 Q 86 10 68 18 L -18 30 Q -54 22 -48 -18 Z" fill="${DS.mouse}"/>`;
  o += `<circle cx="18" cy="-14" r="8" fill="${C.ink}"/><circle cx="20.5" cy="-17" r="2.8" fill="#fff"/><circle cx="78" cy="5" r="9" fill="${DS.pink}"/>`;
  o += `<path d="M 54 6 L 100 -14 M 54 10 L 104 8 M 54 14 L 98 30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.9"/>`;
  o += eat ? `<ellipse cx="60" cy="${f1(19 + Math.abs(ch))}" rx="9" ry="${f1(3 + Math.abs(ch) * 1.4)}" fill="#7a2f28"/>` : `<path d="M 50 20 Q 60 24 70 18" fill="none" stroke="${DS.mouseD}" stroke-width="3" stroke-linecap="round"/>`;
  return o + `</g>`;
}
// たべもの
const plate = (w = 110) => `<ellipse cx="0" cy="34" rx="${w}" ry="16" fill="#fff" stroke="#d9d2c0" stroke-width="4"/>`;
const cake = () => `<rect x="-72" y="-26" width="144" height="58" fill="#f6dfa6"/><rect x="-72" y="-2" width="144" height="11" fill="#fff"/><circle cx="-38" cy="4" r="7" fill="${C.red}"/><circle cx="26" cy="4" r="7" fill="${C.red}"/>` +
  `<path d="M -72 -26 L 72 -26 L 72 -42 Q 54 -56 36 -42 Q 18 -56 0 -42 Q -18 -56 -36 -42 Q -54 -56 -72 -42 Z" fill="#fff" stroke="#eadfc8" stroke-width="3" stroke-linejoin="round"/>` +
  `<path d="M -22 -46 Q -26 -80 0 -94 Q 26 -80 22 -46 Q 0 -38 -22 -46 Z" fill="${C.red}"/><path d="M -10 -90 L 0 -100 L 10 -90 L 0 -84 Z" fill="${C.green}"/><circle cx="-8" cy="-66" r="2.5" fill="#ffe9a8"/><circle cx="8" cy="-60" r="2.5" fill="#ffe9a8"/><circle cx="0" cy="-76" r="2.5" fill="#ffe9a8"/>`;
const bowl = (full = 0) => (full ? `<path d="M -60 -6 Q -50 -58 0 -60 Q 50 -58 60 -6 Z" fill="#fff" stroke="#e3dccb" stroke-width="3"/>` : '') +
  `<path d="M -66 -8 L 66 -8 Q 62 44 0 46 Q -62 44 -66 -8 Z" fill="#6a98bd"/><rect x="-66" y="-12" width="132" height="10" rx="5" fill="#8fb5d3"/><rect x="-24" y="42" width="48" height="10" rx="4" fill="#557f9f"/>`;
const sugarCube = (s = 1) => `<g transform="scale(${s})"><rect x="-22" y="-22" width="44" height="44" rx="7" fill="#fff" stroke="#a9b4b8" stroke-width="4"/><path d="M -12 -8 L -4 -8 M 2 6 L 12 6 M -10 10 L -6 10" stroke="#d5dcde" stroke-width="3" stroke-linecap="round"/></g>`;
const pellets = () => [[-34, 6], [-6, 10], [24, 6], [-20, -12], [10, -10]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="11" fill="#a9764a" stroke="#86592f" stroke-width="3"/>`).join('');
const oily = () => `<path d="M -40 14 L 40 14 L 28 -22 Q 0 -34 -28 -22 Z" fill="#f2c14a" stroke="#c9952a" stroke-width="4" stroke-linejoin="round"/><circle cx="-10" cy="-2" r="6" fill="#fff4c4"/><circle cx="14" cy="4" r="4" fill="#fff4c4"/>`;
const dish = (w = 80) => `<path d="M ${-w} 0 L ${w} 0 L ${w - 14} 26 L ${-w + 14} 26 Z" fill="#fff" stroke="#a9b4b8" stroke-width="5" stroke-linejoin="round"/>`;
const cross2 = (s = 1, col = C.red, w = 18) => `<path d="M ${-50 * s} ${-50 * s} L ${50 * s} ${50 * s} M ${50 * s} ${-50 * s} L ${-50 * s} ${50 * s}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const OPTS = [['①', 'あたまが あまい ものに「ごほうび」を だす'], ['②', 'デザートようの「い」が もう ひとつ ある'], ['③', 'あまい ものは おなかに たまらない']];

// 1. つかみ：ごはんで おなか いっぱい。でも ケーキが でて くると…
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), TY = 745;
    let out = `<rect width="1920" height="1080" fill="${DS.wall}"/>`;
    out += `<rect x="1380" y="150" width="380" height="300" rx="16" fill="#cfe8f5" stroke="#fff" stroke-width="16"/><path d="M 1570 150 L 1570 450 M 1380 300 L 1760 300" stroke="#fff" stroke-width="10"/>`;
    out += `<rect x="150" y="190" width="250" height="190" rx="10" fill="#fff" stroke="${DS.tableD}" stroke-width="10"/><circle cx="230" cy="270" r="34" fill="#f6b500"/><path d="M 170 370 L 270 290 L 330 340 L 390 300 L 390 370 Z" fill="#7cc49a"/>`;
    const cakeIn = prog(t, c1 + 0.6, 0.5), see = t > c1 + 0.9;
    out += kidShow('S', t, 1330, 905, { s: 0.9, start: 0.1, n: 0, bubble: false, eyes: see ? 'wide' : 'smile', mouth: see ? 'o' : 'smile', look: see ? [-9, 5] : [0, 0] });
    out += kidShow('B', t, 600, 865, { s: 0.95, start: 0.2, n: 1, eyes: see ? 'wide' : 'smile', mouth: see ? (talking('B') ? 'open' : 'o') : 'smile', look: see ? [9, 6] : [0, 0] });
    // テーブル
    out += `<rect x="160" y="${TY}" width="1600" height="62" rx="14" fill="${DS.table}"/><rect x="200" y="${TY + 56}" width="1520" height="300" fill="${DS.tableD}"/>`;
    out += g(bowl(0), { x: 470, y: TY + 6, s: 0.95 }) + g(plate(80), { x: 730, y: TY - 14, s: 0.9 });
    out += g(bowl(0), { x: 1460, y: TY + 6, s: 0.95 }) + g(plate(80), { x: 1200, y: TY - 14, s: 0.9 });
    out += lab(960, 210, 'おなか いっぱい〜', win(t, c0 + 1.6, c1 + 0.3, 0.3), { col: C.accent, size: 50 });
    if (cakeIn > 0) {
      out += g(plate(120) + cake(), { x: 960, y: TY - 30 - (1 - eo(cakeIn)) * 260, s: 1.5, o: cakeIn });
      if (cakeIn >= 1) out += sparkle(800, 610, 30, t, '#fff7c2') + sparkle(1120, 560, 24, t + 0.4, '#fff7c2') + sparkle(1090, 720, 18, t + 0.8, '#fff7c2');
    }
    out += burst(960, 250, 'ケーキ！', t, c1 + 1.0, { col: C.redUi, size: 58, end: cue(2) - 0.1 });
    out += pop(bigQ(150), t, c3 + 1.0, 960, 420);
    out += lab(960, 210, 'どうして たべられるの？', prog(t, c3 + 1.4, 0.3), { col: C.redUi, size: 50 });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">おなか いっぱいなのに、</text>`, { x: 960, y: 350, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${C.red}">デザート</tspan>は たべられるの？</text>`, { x: 960, y: 510, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(plate(120) + cake(), t, tt0 + 1.6, 960, 750, { s: 1.5 });
    }
    return out;
  },
});

// 2. よそう
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'おなか いっぱいでも デザートが はいるのは なぜ？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const kx = 1670, ky = 380, inn = prog(t, cue(4) + 0.6, 0.4);
    let ic = `<circle r="150" fill="${DS.wall}" stroke="${DS.table}" stroke-width="8"/>`;
    ic += inn < 0.5 ? g(plate(110) + cake(), { y: 30, s: 1.1 }) : g(stomach(0, 0.85, 'stg'), { x: 6, y: 26, s: 0.62 });
    out += pop(ic, t, cue(0) + 0.6, kx, ky);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    out += burst(1680, 590, 'おなかの なかへ…', t, cue(4) + 0.3, { col: DS.stD, size: 27 });
    out += kidShow('S', t, 1790, 845, { s: 0.48, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. デザートようの 2つめの いは ない
SCENES.push({
  id: 'nosecond',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += pop(`<rect x="-400" y="-320" width="800" height="640" rx="130" fill="#fbe3d0" stroke="#e9bfa0" stroke-width="8"/>`, t, 0.2, 960, 490, { d: 0.4 });
    out += lab(960, 170, 'おなかの なか', prog(t, 0.5, 0.3), { col: C.ochre, size: 44 });
    out += pop(stomach(0, 0.85, 'stn'), t, 0.5, 1130, 520);
    // 「べつばら」の ふくろ（ほんとうは ない）
    const no = prog(t, c2 + 0.7, 0.3);
    out += g(pop(stomach(0, 0, '', { ghost: true }), t, c0 + 1.0, 780, 520), { o: 1 - 0.55 * no });
    out += lab(780, 300, '「べつばら」？', win(t, c0 + 1.4, 99, 0.3), { col: C.muted, size: 42 });
    out += g(text(0, 0, '？', { size: 120, w: 900, fill: C.ochre }), { x: 790, y: 520, o: prog(t, c0 + 1.6, 0.3) * (1 - prog(t, c2 + 0.5, 0.3)) });
    out += tag(1236, 470, 1610, 380, '「い」は ひとつだけ', prog(t, c1 + 1.0, 0.3), { col: DS.stD, size: 44 });
    if (no > 0) out += g(cross2(1.7, C.red, 13), { x: 780, y: 520, o: no, s: lerp(1.4, 1, eo(no)) });
    out += lab(960, 800, 'デザートようの「い」は ない', prog(t, c2 + 1.4, 0.3), { col: C.redUi, size: 48 });
    // カメレオンは その場で ぽんと出して（よこに すべらせると うしろむきに すすんで しまう）、うらがえして カードの ほうを むかせる
    out += `<g transform="translate(500 0) scale(-1 1)">${kidShow('K', t, 250, 800, { s: 0.7, start: c0 + 0.3, n: 0, bubble: false, enter: 'pop' })}</g>`;
    return out;
  },
});

// 4. いの うえの ほうは、ゆるんで ひろがる
SCENES.push({
  id: 'relax',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), SX = 700, SY = 530, S = 1.4;
    let out = paperBg() + topBadge();
    const g0 = c1 + 1.2, gd = Math.max(2, cueF(1, 0.6) - g0), grow = eio(prog(t, g0, gd));
    const lv = lerp(0.22, 0.9, eio(prog(t, c1 + 0.9, gd + 0.6)));
    let st = '';
    if (grow > 0.02) st += g(stomach(0, 0, '', { ghost: true }), { o: 0.8 });
    st += stomach(grow, lv, 'str');
    out += pop(st, t, 0.3, SX, SY, { s: S });
    // おちて くる たべもの
    ['#fff', '#36b24a', '#e79a3c', '#fff', '#e8412c', '#fff', '#36b24a'].forEach((c, i) => {
      const ts = c1 + 0.3 + i * (gd + 0.6) / 7, k = prog(t, ts, 0.9);
      if (k > 0 && k < 1) out += `<circle cx="${SX}" cy="${f1(lerp(SY - 215 * S - 110, SY - 20, k * k))}" r="15" fill="${c}" stroke="#c9b48a" stroke-width="3" opacity="${f2(Math.min(1, (1 - k) * 4))}"/>`;
    });
    out += tag(SX - 60, SY + 40, 330, 760, '「い」', prog(t, 0.9, 0.3), { col: DS.stD, size: 46 });
    out += lab(1400, 210, 'おおきさは きまって いない', win(t, c0 + 1.6, c2 - 0.2, 0.3), { col: C.blueUi, size: 44 });
    // うえの ほうが ひろがる
    const ao = prog(t, g0 + 0.4, 0.4) * (1 - prog(t, c2 - 0.3, 0.3));
    if (ao > 0) {
      const fx = SX + (130 + 55 * grow) * S, fy = SY + (-135 - 30 * grow) * S, pu = Math.sin(t * 5) * 6;
      out += g(arrow2(fx + 14, SY - 60 * S, fx + 84 + pu, SY - 60 * S, C.blueUi, 12) + arrow2(fx - 30, fy + 40, fx + 20 + pu * 0.7, fy - 10 - pu * 0.7, C.blueUi, 12) + arrow2(SX + 70 * S, fy - 12, SX + 70 * S, fy - 80 - pu, C.blueUi, 12), { o: ao });
    }
    out += tag(SX + 150 * S, SY - 120 * S, 1420, 400, 'うえの ほうが ゆるんで ひろがる', win(t, g0 + 1.2, c2 - 0.2, 0.3), { col: C.blueUi, size: 42 });
    out += lab(1420, 520, 'たべものを うけいれる', win(t, cueF(1, 0.72), c2 - 0.2, 0.3), { col: C.accent, size: 42 });
    // でも、ひみつは おなかだけでは ない
    out += pop(`<g transform="scale(2.6)">${brain()}</g>`, t, c2 + 0.5, 1380, 440);
    out += pop(bigQ(130), t, c2 + 1.0, 1600, 360);
    out += lab(1400, 690, 'ひみつは おなかだけじゃ ない', prog(t, c2 + 1.4, 0.3), { col: DS.brainD, size: 44 });
    return out;
  },
});

// 5. 2025ねん ドイツの けんきゅう：おなか いっぱいの マウスでも、あまい えさは たべつづけた
SCENES.push({
  id: 'mice',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), FY = 740, MS = 1.6;
    let out = `<rect width="1920" height="1080" fill="${DS.lab}"/><rect y="${FY}" width="1920" height="${1080 - FY}" fill="${DS.labD}"/>` + topBadge();
    out += pop(badge('2025ねん ドイツの けんきゅう', { fill: C.ochre, size: 42 }), t, c0 + 0.3, 960, 190, { end: c2 - 0.1 });
    // ふつうの えさ（ひだり）と あまい えさ（みぎ）
    out += pop(dish(90) + g(pellets(), { y: -22 }), t, c0 + 1.0, 400, FY - 26);
    out += lab(400, 590, 'ふつうの えさ', prog(t, c0 + 1.3, 0.3), { col: '#86592f', size: 40 });
    const eatT = c1 + 3.4, left = 6 - Math.floor(clamp((t - eatT) / Math.max(1, cueE(1) - eatT)) * 4.99);
    let sw = '';
    [[-44, -22], [-6, -22], [34, -22], [-26, -62], [14, -62], [-6, -102]].forEach(([x, y], i) => { if (i < left) sw += g(sugarCube(0.9), { x, y }); });
    out += pop(dish(90) + sw, t, c1 + 0.3, 1520, FY - 26);
    out += lab(1580, 500, 'あまい えさ', prog(t, c1 + 0.6, 0.3), { col: C.redUi, size: 40 });
    // マウス：はじめは ふつうの えさの ほうを むいて いる → くるっと むきを かえて、あまい えさへ あるく
    const flip = prog(t, c1 + 1.2, 0.5), wk = prog(t, c1 + 1.8, 1.5), mx = lerp(880, 1160, eio(wk));
    const sx = flip <= 0 ? -1 : flip >= 1 ? 1 : Math.cos((1 - flip) * Math.PI), walking = wk > 0 && wk < 1, eat = t > eatT && t < c2 + 0.3;
    if (t > c0 + 0.5) out += `<g transform="translate(${f1(mx)} ${f1(FY - (walking ? Math.abs(Math.sin(t * 12)) * 8 : 0))}) scale(${f2(MS * (Math.abs(sx) < 0.05 ? 0.05 : sx))} ${MS})" opacity="${f2(prog(t, c0 + 0.5, 0.3))}">${mouse(t, { eat })}</g>`;
    out += tag(880, 550, 880, 380, 'おなか いっぱい', win(t, c0 + 2.2, c1 + 1.2, 0.3), { col: C.accent, size: 44 });
    out += burst(1580, 350, 'ぱくぱく', t, eatT + 0.3, { col: C.redUi, size: 50, end: c2 - 0.1, shake: 2 });
    // あたまの なかでは？
    const zo = prog(t, c2 + 0.5, 0.4);
    if (zo > 0) {
      const hx = mx + 86 * MS, hy = FY - 96 * MS;
      out += g(`<line x1="${hx}" y1="${hy}" x2="900" y2="470" stroke="${DS.brainD}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="12" fill="${DS.brainD}"/>`, { o: zo });
      out += pop(`<circle r="170" fill="#fff" stroke="${DS.brainD}" stroke-width="9"/><g transform="scale(2.5)">${brain()}</g>`, t, c2 + 0.5, 800, 360);
      out += pop(bigQ(130), t, c2 + 1.4, 1040, 330);
      out += lab(800, 150, 'あたまの なかの「のう」', prog(t, c2 + 1.0, 0.3), { col: DS.brainD, size: 42 });
    }
    return out;
  },
});

// 6. のうの「おなか いっぱい」の さいぼうが、さとうでは「ごほうび」の ぶっしつも だす
const cellBody = t => {
  let o = '';
  [[-150, 12, -8], [-32, 16, 6], [28, 14, -6], [88, 12, 8], [150, 16, -4], [205, 12, 6]].forEach(([a, w, bend]) => {
    const r = a * Math.PI / 180, x1 = Math.cos(r) * 70, y1 = Math.sin(r) * 70, x2 = Math.cos(r) * 150, y2 = Math.sin(r) * 150;
    o += `<path d="M ${f1(x1)} ${f1(y1)} Q ${f1((x1 + x2) / 2 + bend * 3)} ${f1((y1 + y2) / 2 - bend * 3)} ${f1(x2)} ${f1(y2)}" fill="none" stroke="${DS.cell}" stroke-width="${w * 1.6}" stroke-linecap="round"/>`;
  });
  const p = 1 + Math.sin(t * 3) * 0.02;
  return o + `<g transform="scale(${f2(p)})"><path d="M -86 -10 Q -80 -78 -6 -84 Q 70 -86 88 -18 Q 96 56 22 82 Q -64 92 -86 -10 Z" fill="${DS.cell}" stroke="${DS.brainD}" stroke-width="7" stroke-linejoin="round"/><circle cx="4" cy="2" r="34" fill="${DS.brainD}" opacity="0.55"/><circle cx="-8" cy="-10" r="10" fill="#fff" opacity="0.5"/></g>`;
};
// さいぼうから でて いく つぶ。kind: 'dot'（あお・ひだりへ）| 'star'（きいろ・みぎへ）
function emit(kind, t, t0, { rate = 0.42, life = 2.2, R = 215 } = {}) {
  let o = '';
  const n = Math.floor((t - t0) / rate);
  for (let i = Math.max(0, n - 8); i <= n; i++) {
    const age = t - (t0 + i * rate); if (age < 0 || age > life) continue;
    const k = age / life, sp = (rnd(i, kind === 'dot' ? 21 : 22) - 0.5) * 1.5, a = (kind === 'dot' ? Math.PI : 0) + sp;
    const r = 70 + (R - 70) * eo(k), x = Math.cos(a) * r, y = Math.sin(a) * r, op = Math.min(1, k * 6, (1 - k) * 3);
    o += `<g opacity="${f2(op)}">${kind === 'dot' ? dot(x, y, 15) : star(x, y, 24, age * 1.2)}</g>`;
  }
  return o;
}
SCENES.push({
  id: 'pomc',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 500, BY = 340, BS = 3.6, ZX = 1180, ZY = 450, ZR = 260;
    let out = paperBg() + topBadge();
    out += pop(`<g transform="scale(${BS})">${brain()}</g>`, t, 0.3, BX, BY);
    out += tag(BX + 110, BY - 150, 830, 150, 'マウスの のう', prog(t, 0.8, 0.3), { col: DS.brainD, size: 42 });
    const px = BX + SPOT[0] * BS, py = BY + SPOT[1] * BS, zo = prog(t, c0 + 0.8, 0.5);
    if (zo > 0) {
      const a = 40 * Math.PI / 180, lx = ZX - Math.cos(a) * ZR;
      out += g(`<path d="M ${px} ${py} L ${f1(lx)} ${f1(ZY - Math.sin(a) * ZR)} M ${px} ${py} L ${f1(lx)} ${f1(ZY + Math.sin(a) * ZR)}" stroke="${DS.brainD}" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round" fill="none"/>`, { o: zo });
      out += `<circle cx="${px}" cy="${py}" r="${f1(20 + Math.sin(t * 4) * 3)}" fill="#fff" stroke="${C.red}" stroke-width="7" opacity="${f2(zo)}"/>`;
      let z = `<circle r="${ZR}" fill="#fff" stroke="${DS.brainD}" stroke-width="10"/><clipPath id="zc"><circle r="${ZR - 6}"/></clipPath><g clip-path="url(#zc)">`;
      z += emit('dot', t, c0 + 2.4);
      const sugarT = cueF(1, 0.3), starT = cueF(1, 0.62);
      z += emit('star', t, starT);
      z += cellBody(t) + `</g>`;
      // さとうが くる
      const sg = prog(t, sugarT, 0.6);
      if (sg > 0) z += g(sugarCube(1.5), { x: lerp(-40, -40, sg), y: lerp(-330, -180, eo(sg)), o: Math.min(1, sg * 3) }) + g(lab(-40, -238, 'さとう', 1, { col: C.muted, size: 34 }), { o: prog(t, sugarT + 0.5, 0.3) });
      out += pop(z, t, c0 + 0.8, ZX, ZY);
      out += lab(ZX, 760, '「おなか いっぱい」の さいぼう', prog(t, c0 + 1.6, 0.3), { col: DS.brainD, size: 42 });
      // はんれい
      const l1 = prog(t, c0 + 3.0, 0.3), l2 = prog(t, c2 + 0.2, 0.3), LX = 1690;
      out += g(dot(LX, 215, 22) + ctext(LX, 280, '「もう いっぱい」', { size: 38, w: 900, fill: C.blueUi }) + ctext(LX, 328, 'の あいず', { size: 38, w: 900, fill: C.blueUi }), { o: l1 });
      out += g(star(LX, 415, 34) + ctext(LX, 487, '「ごほうび」', { size: 40, w: 900, fill: DS.joyD }) + ctext(LX, 535, 'の ぶっしつ', { size: 40, w: 900, fill: DS.joyD }) + ctext(LX, 581, '（βエンドルフィン）', { size: 26, w: 700, fill: C.muted }), { o: l2 });
      if (l2 <= 0) out += g(star(LX, 415, 34) + ctext(LX, 487, '？', { size: 60, w: 900, fill: DS.joyD }), { o: prog(t, starT + 0.4, 0.3) });
    }
    // だから、おなか いっぱいでも たべつづけた
    const mo = prog(t, c3 + 0.3, 0.4);
    if (mo > 0) {
      out += g(`<g transform="translate(1790 800) scale(-0.62 0.62)">${mouse(t, { eat: 1 })}</g>` + g(dish(46) + g(sugarCube(0.6), { x: -14, y: -15 }) + g(sugarCube(0.6), { x: 16, y: -15 }), { x: 1630, y: 780 }), { o: mo });
      out += g(ctext(1720, 672, 'ぱくぱく', { size: 36, w: 900, fill: C.redUi }), { o: prog(t, c3 + 0.8, 0.3) });
    }
    out += kidShow('S', t, 170, 850, { s: 0.45, start: cue(4) - 0.7, n: 0, size: 40 });
    return out;
  },
});

// 7. つよく なったのは さとうの ときだけ。くちに はいった とたんに
SCENES.push({
  id: 'sugar',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.4, 0.4);
    if (aO > 0) {
      let a = '';
      const items = [['ふつうの えさ', g(pellets(), { s: 1.2 }), false, c1 + 0.5], ['あぶらっこい えさ', g(oily(), { s: 1.3 }), false, cueF(1, 0.42)], ['さとう', g(sugarCube(1.5), { x: -30, y: 6 }) + g(sugarCube(1.5), { x: 34, y: -6 }), true, c0 + 2.0]];
      items.forEach(([name, ic, on, rt], i) => {
        const x = 370 + i * 590, y = 478, hot = on && t > rt;
        let c = `<rect x="-225" y="-250" width="450" height="500" rx="30" fill="${hot ? '#fff6d6' : '#fff'}" stroke="${hot ? DS.joy : '#e4dccb'}" stroke-width="${hot ? 10 : 5}" filter="url(#shadow)"/>`;
        c += ctext(0, -195, name, { size: 42, w: 900 }) + g(ic, { y: -105 });
        c += arrow2(0, -45, 0, 10, C.muted, 8);
        c += g(`<g transform="scale(1.5)">${brain()}</g>`, { y: 110 });
        const r = prog(t, rt, 0.4);
        if (r > 0) c += on ? g(star(-56, 60, 30, Math.sin(t * 3) * 0.2) + star(64, 84, 24, -Math.sin(t * 3) * 0.2) + star(-70, 150, 18), { o: r, s: lerp(0.6, 1, back(r)) }) + '' : g(`<circle cx="0" cy="110" r="90" fill="none" stroke="#9aa5a9" stroke-width="6" stroke-dasharray="12 12"/>` + lab(0, 215, 'おきない', 1, { col: C.muted, size: 34 }), { o: r });
        if (on && r > 0) c += g(lab(0, 215, 'つよく なった！', 1, { col: DS.joyD, size: 34, fill: '#fffbe8' }), { o: r });
        a += pop(c, t, 0.3 + i * 0.2, x, y, { s: 1.25 });
      });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const dropT = cueF(2, 0.38), hitT = cueF(2, 0.5), MX = 560, MY = 700, MS = 1.5;
      let b = `<g transform="translate(${MX} ${MY}) scale(${MS})">${mouse(t, { eat: t > dropT + 0.3 ? 1 : 0, full: 0.4 })}</g>`;
      // みずのみの ボトル（さきは マウスの くちの うえ）
      const tx = MX + 150 * MS, ty = MY - 96 * MS;
      b += `<g transform="translate(${tx} ${ty}) rotate(-38)"><rect x="-10" y="-150" width="20" height="150" rx="8" fill="#cfd8dc" stroke="#9aa5a9" stroke-width="4"/><rect x="-62" y="-400" width="124" height="260" rx="24" fill="#eaf6fb" stroke="#9aa5a9" stroke-width="6"/><rect x="-56" y="-330" width="112" height="184" rx="18" fill="#bfe3f3"/></g>`;
      const dk = prog(t, dropT, 0.3);
      if (dk > 0 && dk < 1) b += `<path d="M ${tx} ${f1(ty + 4 + dk * 26)} q 9 14 0 22 q -9 -8 0 -22 Z" fill="#7cc4e6"/>`;
      b += lab(560, 190, 'はじめての さとうみず', prog(t, c2 + 0.4, 0.3), { col: C.blueUi, size: 44 });
      const BX = 1400, BY = 470, hk = prog(t, hitT, 0.4);
      b += g(arrow2(1010, 470, 1140, 470, C.muted, 12), { o: prog(t, dropT, 0.3) });
      b += pop(`<g transform="scale(3.2)">${brain()}</g>`, t, c2 + 0.2, BX, BY);
      if (hk > 0) {
        const sxp = BX + SPOT[0] * 3.2, syp = BY + SPOT[1] * 3.2;
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * 0.5, r = 60 + 90 * eo(hk) + Math.sin(t * 4 + i) * 8; b += g(star(sxp + Math.cos(a) * r, syp + Math.sin(a) * r, 26, t), { o: hk }); }
        b += `<circle cx="${sxp}" cy="${syp}" r="22" fill="${DS.joy}" stroke="${DS.joyD}" stroke-width="6"/>`;
      }
      b += burst(1400, 200, 'とたんに！', t, hitT + 0.2, { col: DS.joyD, size: 54, fill: '#fffbe8' });
      b += lab(1400, 760, '「ごほうび」の ぶっしつが でた', prog(t, hitT + 0.8, 0.3), { col: DS.joyD, size: 42 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. ひとの のうでも おなじ ばしょが はんのう。でも まだ けんきゅうの とちゅう ／ しぜんの なかでは さとうは めずらしい
const grownup = (mouth = 'smile') => `<circle r="84" fill="#f1cfb3"/><path d="M -84 -6 Q -90 -92 0 -92 Q 90 -92 84 -6 Q 60 -52 0 -56 Q -60 -52 -84 -6 Z" fill="#5a4a40"/><path d="M -42 -2 q 12 -10 24 0 M 18 -2 q 12 -10 24 0" fill="none" stroke="#3a2a22" stroke-width="5" stroke-linecap="round"/>` +
  (mouth === 'sip' ? `<ellipse cx="0" cy="40" rx="9" ry="8" fill="#8e3b33"/>` : `<path d="M -14 34 Q 0 46 14 34" fill="none" stroke="#3a2a22" stroke-width="5" stroke-linecap="round"/>`);
const bush = (x, y, s, berries = 0, t = 0) => {
  let o = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-50" rx="120" ry="70" fill="#5fae6f"/><circle cx="-70" cy="-80" r="56" fill="#6fba7c"/><circle cx="10" cy="-110" r="66" fill="#6fba7c"/><circle cx="80" cy="-76" r="52" fill="#5fae6f"/>`;
  [[-30, -70], [36, -96], [60, -40]].slice(0, berries).forEach(([bx, by]) => { o += `<circle cx="${bx}" cy="${by}" r="17" fill="${C.red}"/><circle cx="${bx - 5}" cy="${by - 6}" r="5" fill="#fff" opacity="0.7"/>`; });
  return o + `</g>`;
};
SCENES.push({
  id: 'human',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg();
    const aO = 1 - prog(t, c3 - 0.5, 0.5);
    if (aO > 0) {
      const sip = t > c1 + 0.6 && t < c2, hitT = cueF(1, 0.55), hk = prog(t, hitT, 0.4), pulse = 0.75 + 0.25 * Math.sin(t * 6);
      let a = '';
      // のうを うつす きかい
      let m = `<rect x="-330" y="-240" width="660" height="480" rx="90" fill="#e3ebee" stroke="#aab8be" stroke-width="8"/><circle r="170" fill="#c5d2d8"/><circle r="150" fill="#f7fafb"/>`;
      m += g(grownup(sip ? 'sip' : 'smile'), { y: 6, s: 1.2 });
      m += `<path d="M 0 ${6 + 40 * 1.2} Q -40 200 -250 330" fill="none" stroke="#7cc4e6" stroke-width="12" stroke-linecap="round"/>`;
      m += `<path d="M -330 300 L -210 300 L -224 400 L -316 400 Z" fill="#eaf6fb" stroke="#9aa5a9" stroke-width="6" stroke-linejoin="round"/><path d="M -322 330 L -218 330 L -226 394 L -314 394 Z" fill="#bfe3f3"/>`;
      a += pop(m, t, c0 + 0.3, 560, 430);
      a += lab(560, 150, 'のうを うつす きかい', prog(t, c0 + 0.9, 0.3), { col: C.blueUi, size: 42 });
      a += tag(320, 790, 560, 800, 'さとうみず', prog(t, c1 + 0.6, 0.3), { col: C.blueUi, size: 38 });
      // がめん：ひとの のうと マウスの のう
      let s = `<rect x="-330" y="-230" width="660" height="430" rx="26" fill="#22304a" stroke="#4a5568" stroke-width="12"/><rect x="-60" y="200" width="120" height="50" fill="#4a5568"/><rect x="-150" y="246" width="300" height="20" rx="10" fill="#4a5568"/>`;
      const spot = (bx, by, bs, on) => on <= 0 ? '' : `<circle cx="${f1(bx + SPOT[0] * bs)}" cy="${f1(by + SPOT[1] * bs)}" r="${f1(bs * 9 * pulse)}" fill="${DS.joy}" opacity="${f2(0.9 * on)}"/><circle cx="${f1(bx + SPOT[0] * bs)}" cy="${f1(by + SPOT[1] * bs)}" r="${f1(bs * 16)}" fill="${DS.joy}" opacity="${f2(0.3 * on * pulse)}" filter="url(#soft)"/>`;
      s += g(`<g transform="scale(2.7)">${brain()}</g>`, { x: -140, y: -40 }) + spot(-140, -40, 2.7, hk);
      s += ctext(-140, 140, 'ひと', { size: 40, w: 900, fill: '#fff' });
      const mk = prog(t, hitT + 1.0, 0.4);
      s += g(g(`<g transform="scale(1.6)">${brain()}</g>`, { x: 180, y: -20 }) + spot(180, -20, 1.6, 1) + ctext(180, 140, 'マウス', { size: 40, w: 900, fill: '#fff' }), { o: mk });
      a += pop(s, t, c1 + 0.2, 1380, 420);
      a += lab(1380, 760, 'おなじ ばしょが はんのう', win(t, hitT + 1.6, c2 + 0.2, 0.3), { col: DS.joyD, size: 44 });
      a += lab(1380, 760, 'ひとでは まだ けんきゅうの とちゅう', prog(t, c2 + 0.6, 0.3), { col: C.redUi, size: 42 });
      a += pop(bigQ(130), t, c2 + 1.0, 1750, 150);
      out += g(a, { o: aO });
      out += topBadge();
    }
    const bO = prog(t, c3 - 0.4, 0.5);
    if (bO > 0) {
      let b = `<linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f5"/><stop offset="1" stop-color="#eef8f2"/></linearGradient><rect width="1920" height="1080" fill="url(#hsky)"/>`;
      b += `<path d="M 0 640 Q 480 560 960 630 T 1920 600 L 1920 1080 L 0 1080 Z" fill="#a9d8a0"/><path d="M 0 760 Q 600 690 1200 770 T 1920 740 L 1920 1080 L 0 1080 Z" fill="#8cc98a"/>`;
      b += bush(1010, 640, 0.8) + bush(1620, 640, 0.9) + bush(700, 780, 0.7) + bush(1700, 800, 1.0) + bush(1050, 810, 0.9) + bush(1350, 730, 1.15, 3, t);
      b += sparkle(1470, 560, 26, t, '#fff') + sparkle(1290, 590, 18, t + 0.5, '#fff');
      b += lab(960, 190, 'しぜんの なかでは さとうは めずらしい', win(t, c3 + 0.5, c4 - 0.1, 0.3), { col: C.accent, size: 46 });
      const ek = prog(t, cueF(3, 0.6), 0.4);
      b += g(`<path d="M 8 -44 L -22 6 L -2 6 L -10 44 L 24 -10 L 4 -10 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`, { x: 1100, y: 400, o: ek, s: lerp(0.5, 1.2, back(ek)) });
      b += lab(1400, 400, 'すぐに エネルギーに なる', win(t, cueF(3, 0.6) + 0.2, 99, 0.3), { col: C.ochre, size: 42 });
      const sk = prog(t, c4 + 0.4, 0.4);
      b += g(`<circle r="92" fill="#fff" stroke="${DS.brainD}" stroke-width="7"/><g transform="scale(1.3)">${brain()}</g>` + star(SPOT[0] * 1.3 + 34, SPOT[1] * 1.3 - 30, 26, Math.sin(t * 3) * 0.2), { x: 300, y: 370, o: sk, s: lerp(0.6, 1, back(sk)) });
      b += lab(960, 190, 'だから「ごほうび」の しくみが ある…と かんがえられて いる', prog(t, c4 + 0.9, 0.3), { col: DS.brainD, size: 40 });
      b += topBadge();
      b += kidShow('B', t, 300, 845, { s: 0.5, start: cue(5) - 0.7, n: 0 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 9. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['「い」は ひとつ', DS.stD], ['あまい ものに ごほうび', DS.joyD], ['ひとは まだ けんきゅうちゅう', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const think = g(bowl(1), { x: -40, y: -2, s: 0.62 }) + g(cake(), { x: 46, y: 16, s: 0.52 });
      const which = text(0, 4, '？', { size: 84, w: 900, fill: C.ochre });
      const tummy = `<circle r="46" fill="${DS.st}" stroke="${DS.stD}" stroke-width="6"/><path d="M -20 -6 q 8 -8 16 0 M 6 -6 q 8 -8 16 0" fill="none" stroke="${DS.stD}" stroke-width="5" stroke-linecap="round"/><path d="M -14 22 Q 0 10 14 22" fill="none" stroke="${DS.stD}" stroke-width="5" stroke-linecap="round"/>`;
      const items = [
        [think, 'おなか いっぱいの とき、', C.ink, c1, '「おかわり」と「デザート」を おもいうかべる', 330],
        [which, 'どっちなら たべたい きもち？ くらべる', C.ink, c2, '', 470],
        [warnIcon(0.9), 'おもいうかべるだけ。むりに たべない', C.red, c3, '', 580],
        [tummy, 'たべすぎると おなかが くるしく なる', C.red, c4, '', 690],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1180, 48, 900), sub ? fit(sub, 1180, 48, 900) : 99)));
      items.forEach(([ic, s, col, st, sub, y]) => {
        b += pop(ic + text(110, sub ? -28 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 32, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, y);
      });
      const fo = prog(t, c5, 0.4);
      if (fo > 0) {
        const s = '「べつばら」の ひみつは、あたまの なかにも';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 800, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += `<g transform="translate(3440 0) scale(-1 1)">${kidShow('K', t, 1720, 800, { s: 0.7, start: c1 + 0.8, n: 0, bubble: false, enter: 'rise' })}</g>`;  // 下から のぼって、リストの ほうを むく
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
    const pg = 'くわしくは サイトの「おなか いっぱいなのに、どうして デザートは たべられるの？」へ';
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
