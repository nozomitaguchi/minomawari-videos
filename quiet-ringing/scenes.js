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
const TOPIC = 'しずかな ときの キーン';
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
// みのまわり図鑑 動画「しーんと しずかな とき、みみの なかで キーンと きこえるのは なぜ？」
// 出どころ：everyday-trivia trivia/ears-quiet-ringing.md（メモ：ideas/notes/quiet-ringing.md）
// 色の約束：おと＝むらさき、みちすじ・ボリューム＝だいだい、のう＝うすむらさき、さいぼう＝うすい ピンク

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
const maru = (r = 46, col = C.accent) => `<circle r="${r}" fill="#fff"/><circle r="${r}" fill="none" stroke="${col}" stroke-width="${r * 0.26}"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const impact = (x, y, k, col = C.yellow, r = 70) => (k <= 0 || k >= 1) ? '' : [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2 + 0.3, r0 = r * (0.3 + 0.7 * eo(k)), r1 = r0 + r * 0.5 * (1 - k); return `<line x1="${(x + Math.cos(a) * r0).toFixed(1)}" y1="${(y + Math.sin(a) * r0).toFixed(1)}" x2="${(x + Math.cos(a) * r1).toFixed(1)}" y2="${(y + Math.sin(a) * r1).toFixed(1)}" stroke="${col}" stroke-width="10" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}"/>`; }).join('');
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}

// ---------- しずかな ときの キーンの道具 ----------
const QR = {
  snd: '#7a5cc0', sndSoft: '#e6defa', brain: '#e3dbf5', brainLn: '#9a86cf', nerve: '#e9a23b',
  skin: '#f6d6bd', skinLn: '#d9a888', cheek: '#f2a99a', hair: '#4b3226',
  night: '#1b2536', night2: '#25324a', moon: '#fff3b8', futon: '#f4ead8', futonLn: '#d8c7a6', quilt: '#9cc3dc', quiltLn: '#6a98bd',
  foam: '#8fa3b8', foamDk: '#6f839a', floorQ: '#d9dde3', cell: '#f9d3cc', cellLn: '#e39a90', hairc: '#c9785f',
};
// おとの なみ（キーン：こまかい なみ）。x, y から みぎへ。k: 0〜1 の でかた
function ringWave(x, y, { len = 160, amp = 10, per = 18, col = QR.snd, w = 6, k = 1, t = 0, o = 1 } = {}) {
  if (k <= 0 || o <= 0) return '';
  let d = '';
  for (let i = 0; i <= len * k; i += 3) d += (i ? ' L ' : 'M ') + (x + i).toFixed(1) + ' ' + (y + Math.sin((i / per) * Math.PI * 2 - t * 10) * amp).toFixed(1);
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
}
// ざわざわ の なみ（ジー）
function noiseWave(x, y, { len = 160, amp = 12, col = QR.snd, w = 5, t = 0, o = 1 } = {}) {
  let d = '';
  for (let i = 0; i <= len; i += 6) d += (i ? ' L ' : 'M ') + (x + i).toFixed(1) + ' ' + (y + (rnd(i, Math.floor(t * 12)) - 0.5) * 2 * amp).toFixed(1);
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
}
// みみの まわりに ひろがる わ（3まい）
const ringArcs = (x, y, t, { s = 1, col = QR.snd, o = 1, dir = 1 } = {}) => o <= 0 ? '' : [0, 1, 2].map(i => { const u = (t * 0.9 + i / 3) % 1, r = (24 + u * 70) * s; return `<path d="M ${x + dir * r * 0.5} ${y - r * 0.86} A ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * r * 0.5} ${y + r * 0.86}" fill="none" stroke="${col}" stroke-width="${6 * s}" stroke-linecap="round" opacity="${(o * (1 - u)).toFixed(2)}"/>`; }).join('');
// よこむきの みみ（大きな みみ。まん中が 0,0、はば 200 くらい）
const earBig = (s = 1) => `<g transform="scale(${s})"><path d="M -10 -110 Q 80 -120 86 -20 Q 90 40 40 70 Q 20 84 18 110 Q 10 132 -14 124 Q -34 114 -24 86 Q -10 60 10 44 Q 40 20 36 -20 Q 30 -64 -12 -62 Q -44 -58 -46 -24" fill="${QR.skin}" stroke="${QR.skinLn}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M -6 -36 Q 14 -38 14 -12 Q 12 6 -4 10" fill="none" stroke="${QR.skinLn}" stroke-width="6" stroke-linecap="round"/><ellipse cx="-14" cy="18" rx="12" ry="16" fill="#c98a74"/></g>`;
// のう
const brainIcon = (s = 1, glow = 0, t = 0) => `<g transform="scale(${s})">${glow > 0.01 ? `<ellipse cx="0" cy="0" rx="${150 + 8 * Math.sin(t * 5)}" ry="${110 + 6 * Math.sin(t * 5)}" fill="${QR.nerve}" opacity="${(0.35 * glow).toFixed(2)}" filter="url(#glow)"/>` : ''}<path d="M -120 20 Q -134 -60 -60 -84 Q -10 -118 50 -90 Q 126 -76 122 -6 Q 132 60 64 74 Q 0 96 -56 74 Q -122 70 -120 20 Z" fill="${QR.brain}" stroke="${QR.brainLn}" stroke-width="7"/><path d="M -70 -40 Q -40 -64 -10 -40 Q 20 -66 50 -40 M -80 10 Q -50 -8 -20 12 Q 10 -8 40 14 Q 70 -4 90 16 M -50 50 Q -20 34 10 52 Q 40 36 70 50" fill="none" stroke="${QR.brainLn}" stroke-width="6" stroke-linecap="round"/></g>`;
// ひとの アイコン
const person = (col = '#c9b48a', s = 1) => `<g transform="scale(${s})"><circle cx="0" cy="-16" r="18" fill="${col}"/><rect x="-18" y="6" width="36" height="40" rx="14" fill="${col}"/></g>`;
// ねている おねえちゃん（あおむけ。かおの まん中が 0,0）
function sleepKid(t, { eyes = 'closed', look = 0 } = {}) {
  let s = `<rect x="-200" y="-40" width="900" height="200" rx="40" fill="${QR.futon}" stroke="${QR.futonLn}" stroke-width="6"/>`;
  s += `<ellipse cx="0" cy="-10" rx="150" ry="70" fill="#fff" stroke="${QR.futonLn}" stroke-width="5"/>`;
  s += `<path d="M -130 -40 Q -160 -120 -40 -140 Q 60 -150 110 -90 Q 160 -40 120 20 Q 60 -40 -10 -30 Q -80 -20 -130 -40 Z" fill="${QR.hair}"/>`;
  s += `<circle cx="0" cy="-30" r="104" fill="${QR.skin}"/><path d="M -100 -60 Q -96 -140 0 -136 Q 96 -140 100 -60 Q 70 -100 20 -104 Q -10 -80 -40 -102 Q -84 -96 -100 -60 Z" fill="${QR.hair}"/>`;
  s += `<path d="M 78 -14 Q 112 -20 110 12 Q 108 34 84 30" fill="${QR.skin}" stroke="${QR.skinLn}" stroke-width="4"/>`;
  s += `<circle cx="-56" cy="10" r="16" fill="${QR.cheek}" opacity="0.5"/><circle cx="46" cy="10" r="16" fill="${QR.cheek}" opacity="0.5"/>`;
  if (eyes === 'closed') s += `<path d="M -54 -24 Q -38 -14 -22 -24 M 14 -24 Q 30 -14 46 -24" fill="none" stroke="${QR.hair}" stroke-width="6" stroke-linecap="round"/>`;
  else s += `<ellipse cx="${-38 + look * 6}" cy="-24" rx="9" ry="12" fill="${QR.hair}"/><ellipse cx="${30 + look * 6}" cy="-24" rx="9" ry="12" fill="${QR.hair}"/><circle cx="${-35 + look * 6}" cy="-28" r="3" fill="#fff"/><circle cx="${33 + look * 6}" cy="-28" r="3" fill="#fff"/>`;
  s += `<path d="M -14 30 Q -4 36 6 30" fill="none" stroke="#b36a5e" stroke-width="5" stroke-linecap="round"/>`;
  // かけぶとん
  s += `<path d="M 90 30 Q 300 -20 700 10 L 700 160 L 90 160 Z" fill="${QR.quilt}" stroke="${QR.quiltLn}" stroke-width="6" stroke-linejoin="round"/><path d="M 140 40 Q 340 10 690 40" fill="none" stroke="${QR.quiltLn}" stroke-width="4" opacity="0.6"/>`;
  return s;
}
// よるの へや
function nightRoom(t, dark = 1) {
  let s = `<rect width="1920" height="1080" fill="${mix('#fdf3e0', QR.night, dark)}"/>`;
  s += `<rect x="1180" y="120" width="420" height="320" rx="16" fill="${mix('#bfe3f7', '#101a2b', dark)}" stroke="${mix('#c9a877', '#4a5670', dark)}" stroke-width="16"/><line x1="1390" y1="120" x2="1390" y2="440" stroke="${mix('#c9a877', '#4a5670', dark)}" stroke-width="10"/>`;
  if (dark > 0.3) { s += `<path d="M 1300 210 A 46 46 0 1 0 1300 302 A 34 34 0 1 1 1300 210 Z" fill="${QR.moon}" opacity="${dark}"/>`; [[1460, 190], [1530, 260], [1470, 360], [1240, 380], [1550, 170]].forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="${4 + 2 * Math.sin(t * 2 + i)}" fill="#fff8d8" opacity="${dark * 0.8}"/>`; }); }
  s += `<rect x="0" y="760" width="1920" height="320" fill="${mix('#ead4b0', QR.night2, dark)}"/>`;
  return s;
}
const OPTS = [['①', 'ほとんど、いない'], ['②', 'こどもだけ'], ['③', 'おとなでも、おおくの ひと']];
// むきょうしつ（とくべつな へや）。まん中が 0,0、はば 900
function quietRoom(t, { dark = 0, sit = 1, w = 900, h = 560 } = {}) {
  let s = `<clipPath id="qrm"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="24"/></clipPath><g clip-path="url(#qrm)">`;
  s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${QR.foam}"/>`;
  // とがった スポンジの かべ
  for (let x = -w / 2; x < w / 2; x += 60) for (let y = -h / 2; y < h / 2 - 90; y += 60) s += `<path d="M ${x} ${y + 60} L ${x + 30} ${y} L ${x + 60} ${y + 60} Z" fill="${(Math.floor((x + y) / 60) % 2) ? QR.foam : QR.foamDk}"/>`;
  s += `<rect x="${-w / 2}" y="${h / 2 - 90}" width="${w}" height="90" fill="${QR.floorQ}"/>`;
  for (let x = -w / 2; x < w / 2; x += 40) s += `<line x1="${x}" y1="${h / 2 - 90}" x2="${x}" y2="${h / 2}" stroke="#b9bfc8" stroke-width="3"/>`;
  // いすと ひと
  if (sit > 0) s += g(`<rect x="-60" y="60" width="120" height="16" rx="6" fill="#8a6440"/><rect x="-54" y="76" width="12" height="110" fill="#8a6440"/><rect x="42" y="76" width="12" height="110" fill="#8a6440"/><rect x="40" y="-60" width="14" height="130" rx="6" fill="#8a6440"/>` +
    `<rect x="-40" y="-60" width="80" height="120" rx="30" fill="#e0715f"/><rect x="-50" y="50" width="100" height="30" rx="14" fill="#35657f"/><rect x="-50" y="76" width="26" height="100" rx="12" fill="#35657f"/><circle cx="0" cy="-100" r="44" fill="${QR.skin}"/><path d="M -44 -106 Q -40 -152 0 -150 Q 40 -152 44 -106 Q 20 -126 -10 -122 Q -30 -120 -44 -106 Z" fill="${QR.hair}"/><path d="M -18 -98 Q -12 -94 -6 -98 M 6 -98 Q 12 -94 18 -98" fill="none" stroke="${QR.hair}" stroke-width="4" stroke-linecap="round"/>`, { y: h / 2 - 270, o: sit });
  s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#000" opacity="${(0.62 * dark).toFixed(2)}"/></g>`;
  s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="24" fill="none" stroke="${C.ink}" stroke-width="8"/>`;
  return s;
}

// 1. つかみ：よる、しーんと しずかに なると、みみの なかで キーン
SCENES.push({
  id: 'hook',
  night: true,
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const dark = 1 - prog(t, c4 - 0.6, 0.6) * 0.35;
    let out = nightRoom(t, 1) + topBadge(true);
    const KX = 420, KY = 640;
    out += g(sleepKid(t, { eyes: t > cue(1) - 0.2 && t < c3 ? 'open' : 'closed', look: 1 }), { x: KX, y: KY });
    // しーん
    out += g(text(0, 0, 'しーん…', { size: 90, w: 900, fill: '#c9d4ea' }), { x: 900, y: 300, o: win(t, c0 + 1.0, c2, 0.5) });
    // みみの そばで キーン
    const kO = prog(t, cue(1) - 0.4, 0.4);
    out += ringArcs(KX + 115, KY - 20, t, { s: 1.3, col: '#c7b6f2', o: kO * 0.9 });
    out += g(text(0, 0, 'キーン', { size: 64, w: 900, fill: '#c7b6f2' }), { x: KX + 330, y: KY - 170, o: kO * (0.75 + 0.25 * Math.sin(t * 7)) });
    out += g(text(0, 0, 'ジー', { size: 52, w: 900, fill: '#a9c4f0' }), { x: KX + 300, y: KY - 60, o: prog(t, c2 + 2.2, 0.4) * (0.75 + 0.25 * Math.sin(t * 5 + 1)) });
    out += talkBubble('S', KX - 120, KY - 260, KX - 40, KY - 150);
    // おとを だす ものは ない
    const nO = prog(t, c3 - 0.2, 0.4) * (1 - prog(t, c4 + 0.6, 0.4));
    if (nO > 0) {
      const tv = `<rect x="-90" y="-60" width="180" height="120" rx="12" fill="#2b2f33" stroke="#555c64" stroke-width="6"/><rect x="-30" y="60" width="60" height="16" fill="#555c64"/>`;
      const radio = `<rect x="-80" y="-50" width="160" height="100" rx="18" fill="#c0624c"/><circle cx="-30" cy="0" r="30" fill="#7a3e30"/><rect x="16" y="-20" width="44" height="12" rx="5" fill="#f4ead8"/><rect x="16" y="6" width="44" height="12" rx="5" fill="#f4ead8"/>`;
      out += g(pop(g(tv, { s: 0.9 }) + g(batsu(30), { x: 80, y: -60 }), t, c3, 0, 0), { x: 1080, y: 600, o: nO });
      out += g(pop(g(radio, { s: 0.9 }) + g(batsu(30), { x: 80, y: -60 }), t, c3 + 0.4, 0, 0), { x: 1360, y: 610, o: nO });
      out += g(pop(lab(0, 0, 'おとを だす ものは ない', 1, { col: C.ink, size: 40 }), t, c3 + 0.8, 0, 0), { x: 1220, y: 740, o: nO });
    }
    out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.yellow }), t, c4 + 0.6, 1640, 620);
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">しーんと しずかな とき</text>`, { x: 960, y: 350, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">みみで「<tspan fill="${QR.snd}">キーン</tspan>」は なぜ？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(earBig(1.1) + ringArcs(110, -10, t, { s: 1.2, o: 1 }), t, t0 + 1.6, 900, 740);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'おとの ない へやで、キーンが きこえる ひとは？';
    out += pop(text(0, 0, q, { size: fit(q, 1300, 60, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(earBig(0.9) + ringArcs(90, -10, t, { o: 1 }) + text(170, -120, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1620, 400);
    out += kidShow('B', t, 1770, 850, { s: 0.55, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. おとの ない へや：1953ねん 9わり いじょう、2022ねん 74%（やく 4にんに 3にん）
SCENES.push({
  id: 'room',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c1b = cue(2), c2 = cue(3), c3 = cue(4), c4 = cue(5);
    let out = paperBg() + topBadge();
    const RX = lerp(960, 560, eio(prog(t, c1 - 0.4, 0.8))), dark = prog(t, c2 + 1.6, 1.0);
    let r = quietRoom(t, { dark, sit: prog(t, c1 + 1.0, 0.5) });
    // おとが かべに すいこまれる（はねかえらない）
    const wO = win(t, c0 + 0.8, c1 + 0.2, 0.3);
    if (wO > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; r += g(`<path d="M -40 -30 A 40 40 0 0 1 -40 30" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`, { x: -200 + u * 600, y: -40, o: wO * (1 - u) * (u < 0.85 ? 1 : 0) }); }
    out += pop(r, t, c0 + 0.2, RX, 470);
    out += g(lab(0, 0, 'おとを はねかえさない へや', 1, { col: C.blueUi, size: 40 }), { x: RX, y: 140, o: prog(t, c0 + 1.2, 0.3) });
    out += g(lab(0, 0, 'むきょうしつ', 1, { col: C.muted, size: 32 }), { x: RX + 330, y: 800, o: prog(t, c0 + 2.2, 0.3) });
    // 1953ねん
    const aO = win(t, c1 + 0.2, c2 + 0.2, 0.35);
    if (aO > 0) {
      let a = pop(badge('1953ねん アメリカ', { fill: C.blueUi, size: 40 }), t, c1 + 0.4, 0, -220);
      const k = prog(t, c1b + 1.0, 2.0) * 9.4;
      for (let i = 0; i < 10; i++) { const x = -270 + i * 60, on = clamp(k - i); a += g(person(mix('#d8d0c0', QR.snd, Math.min(1, on)), 1.3), { x, y: -60 }); if (i === 9) a += `<clipPath id="pc9"><rect x="${x - 30}" y="-120" width="${60 * 0.4 * prog(t, c1b + 2.8, 0.4)}" height="140"/></clipPath><g clip-path="url(#pc9)">${g(person(QR.snd, 1.3), { x, y: -60 })}</g>`; }
      a += pop(lab(0, 0, '9わりより おおくの ひとが きいた', 1, { col: QR.snd, size: 38 }), t, c1b + 3.2, 0, 90);
      out += g(a, { x: 1400, y: 470, o: aO });
    }
    // 2022ねん：くらい へやに 4ふん → 74%
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      let b = pop(badge('2022ねん', { fill: C.accent, size: 40 }), t, c2 + 0.1, 0, -260);
      b += pop(g(clockIcon(t, prog(t, c2 + 2.0, 3.0)), { s: 0.9 }) + text(110, 0, '4ふん', { size: 48, w: 900, anchor: 'start' }) + g(text(110, 56, 'ひとりで、くらい なか', { size: 30, w: 700, fill: C.muted, anchor: 'start' }), {}), t, c2 + 1.2, -110, -120);
      const sO = prog(t, c3 - 0.1, 0.4);
      if (sO > 0) {
        let p = text(0, -10, '77にんの うち', { size: 34, w: 900, fill: C.muted });
        p += g(text(0, 70, '74%', { size: 110, w: 900, fill: QR.snd }), { s: lerp(0.8, 1, back(prog(t, c3 + 1.6, 0.5))), o: prog(t, c3 + 1.6, 0.3) });
        for (let i = 0; i < 4; i++) { const on = i < 3 ? prog(t, c3 + 3.2 + i * 0.3, 0.3) : 0; p += g(person(mix('#d8d0c0', QR.snd, on), 1.3), { x: -135 + i * 90, y: 180 }); }
        p += g(text(0, 262, 'やく 4にんに 3にん', { size: 40, w: 900 }), { o: prog(t, c3 + 4.0, 0.3) });
        b += g(p, { y: 30, o: sO });
      }
      out += g(b, { x: 1420, y: 440, o: bO });
    }
    out += kidShow('B', t, 1760, 860, { s: 0.42, start: c4 - 0.6, n: 0, bubble: false }) + talkBubble('B', 1430, 870, 1722, 752);
    return out;
  },
});
// とけい（4ふんで ひとまわり の いろ）
function clockIcon(t, k) {
  const a = k * Math.PI * 2 - Math.PI / 2, r = 60;
  let s = `<circle r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="8"/>`;
  if (k > 0.01) s += `<path d="M 0 0 L 0 ${-r + 10} A ${r - 10} ${r - 10} 0 ${k > 0.5 ? 1 : 0} 1 ${(Math.cos(a) * (r - 10)).toFixed(1)} ${(Math.sin(a) * (r - 10)).toFixed(1)} Z" fill="${C.accent}" opacity="0.45"/>`;
  return s + `<line x1="0" y1="0" x2="${(Math.cos(a) * (r - 14)).toFixed(1)}" y2="${(Math.sin(a) * (r - 14)).toFixed(1)}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><circle r="8" fill="${C.ink}"/>`;
}

// 4. きこえた おと：ジー・キーン・ブーン、トントン・リーン。おおくは ちいさく、いやな かんじは すくない
SCENES.push({
  id: 'sounds',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'きこえた おと', { size: 60, w: 900 }), t, 0.3, 960, 170);
    const cards = [
      ['ジー', 'ざわざわ', (x, y) => noiseWave(x - 140, y, { len: 280, t })],
      ['キーン', 'たかい おと', (x, y) => ringWave(x - 140, y, { len: 280, amp: 16, per: 16, t })],
      ['ブーン', 'ひくい おと', (x, y) => ringWave(x - 140, y, { len: 280, amp: 22, per: 70, t })],
    ];
    const st = [c0 + 2.6, c0 + 5.0, c0 + 6.4];
    cards.forEach(([s, sub, wave], i) => {
      const x = [-560, 0, 560][i];
      let c = card(460, 340) + ctext(0, -96, s, { size: 72, w: 900, fill: QR.snd }) + wave(0, 30) + ctext(0, 126, sub, { size: 34, w: 700, fill: C.muted });
      if (i === 0) c += g(lab(0, -190, 'いちばん おおい', 1, { col: C.red, size: 32 }), { o: prog(t, c0 + 3.2, 0.3) });
      out += pop(c, t, st[i], 960 + x, 430);
    });
    out += pop(lab(0, 0, '「トントン」', 1, { col: C.blueUi, size: 44 }), t, c1 + 0.6, 760, 660);
    out += pop(lab(0, 0, '「リーン」', 1, { col: C.blueUi, size: 44 }), t, c1 + 1.6, 1160, 660);
    const sO = prog(t, c2 - 0.1, 0.4);
    if (sO > 0) {
      out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="${C.accentSoft}"/>` + g(okIcon(), { x: -500, s: 1.3 }) + text(-450, 2, 'おおくは ちいさな おと。いやな かんじも すくない', { size: 42, w: 900, anchor: 'start', fill: C.accent }), { x: 960, y: 770, o: sO });
    }
    return out;
  },
});

// 5. のうが ボリュームを あげる？（まだ けんきゅうちゅう）
SCENES.push({
  id: 'gain',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const EX = 420, EY = 470, BX = 1360, BY = 440;
    out += pop(earBig(1.4), t, c0 + 0.3, EX, EY);
    out += pop(brainIcon(1.5, prog(t, c2 + 2.0, 1.0), t), t, c0 + 0.6, BX, BY);
    out += g(text(EX, EY + 220, 'みみ', { size: 40, w: 900 }) + text(BX, BY + 200, 'のう', { size: 40, w: 900 }), { o: prog(t, c0 + 0.8, 0.3) });
    // みちすじ
    const P = [[EX + 40, EY + 10], [EX + 260, EY + 80], [EX + 520, EY - 30], [EX + 760, EY + 40], [BX - 180, BY + 10]];
    const pd = `M ${P[0][0]} ${P[0][1]} C ${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]} ${P[3][0]} ${P[3][1]} S ${P[4][0] - 40} ${P[4][1]} ${P[4][0]} ${P[4][1]}`;
    const pO = prog(t, c1 + 0.2, 0.6), boost = prog(t, c2 + 2.0, 1.0);
    if (pO > 0) {
      out += `<path d="${pd}" fill="none" stroke="${mix('#e8d9b8', QR.nerve, boost)}" stroke-width="${18 + 10 * boost}" stroke-linecap="round" opacity="${pO}"/>`;
      out += g(lab(0, 0, 'おとが つたわる みちすじ', 1, { col: QR.nerve, size: 36 }), { x: EX + 470, y: EY - 150, o: prog(t, c1 + 1.2, 0.3) });
      // しんごうの つぶ（まわりの おとが ある あいだ）
      const flowO = 1 - prog(t, c2 + 0.6, 0.5);
      const L = 1000;
      for (let i = 0; i < 6; i++) { const u = (t * 0.35 + i / 6) % 1; const x = lerp(P[0][0], P[4][0], u), y = lerp(P[0][1], P[4][1], u) + Math.sin(u * Math.PI * 2) * 40; out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${C.blueUi}" opacity="${(pO * flowO).toFixed(2)}"/>`; }
    }
    // そとの おと → とだえる
    const spk = `<rect x="-40" y="-36" width="40" height="72" rx="8" fill="${C.ink}"/><path d="M 0 -36 L 50 -70 L 50 70 L 0 36 Z" fill="${C.ink}"/>`;
    const sO = prog(t, c1 - 0.2, 0.4);
    if (sO > 0) {
      out += g(g(spk, { s: 0.8 }) + g(ringArcs(50, 0, t, { s: 0.9, col: C.blueUi, o: 1 - prog(t, c2 + 0.6, 0.4) }), {}) + g(batsu(26), { x: 50, y: -60, o: prog(t, c2 + 0.6, 0.3) }), { x: 200, y: 240, o: sO });
      out += g(lab(0, 0, 'まわりの おとが とだえる', 1, { col: C.red, size: 34 }), { x: 330, y: 345, o: prog(t, c2 + 0.8, 0.3) });
    }
    // ボリュームの つまみ
    const vO = prog(t, c2 + 2.0, 0.4);
    if (vO > 0) {
      const ang = lerp(-120, 100, eio(prog(t, c2 + 2.4, 1.8)));
      let v = `<circle r="70" fill="#fff" stroke="${C.ink}" stroke-width="8"/><g transform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="-52" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/></g>`;
      for (let i = 0; i < 9; i++) { const a = (-120 + i * 27.5) * Math.PI / 180; v += `<line x1="${Math.sin(a) * 84}" y1="${-Math.cos(a) * 84}" x2="${Math.sin(a) * 98}" y2="${-Math.cos(a) * 98}" stroke="${i < (ang + 120) / 27.5 ? QR.nerve : C.line}" stroke-width="8" stroke-linecap="round"/>`; }
      v += ctext(0, 140, 'ボリューム アップ？', { size: 36, w: 900, fill: QR.nerve });
      out += g(v, { x: 920, y: 650, o: vO });
    }
    // のうで キーン
    const kO = prog(t, c3 + 0.4, 0.4);
    out += ringArcs(BX + 150, BY - 30, t, { s: 1.4, col: QR.snd, o: kO });
    out += g(text(0, 0, 'キーン', { size: 60, w: 900, fill: QR.snd }), { x: BX + 260, y: BY - 190, o: kO });
    // まだ けんきゅうちゅう
    const rO = prog(t, c4 - 0.1, 0.4);
    if (rO > 0) out += g(`<rect x="-470" y="-62" width="940" height="124" rx="62" fill="${C.ochreSoft}" stroke="${C.ochre}" stroke-width="6"/>` + text(-410, 2, '？', { size: 70, w: 900, fill: C.ochre }) + text(-350, 2, 'くわしい しくみは まだ けんきゅうちゅう', { size: 38, w: 900, fill: C.ochre, anchor: 'start' }), { x: 960, y: 170, o: rO, s: lerp(0.9, 1, back(rO)) });
    out += kidShow('K', t, 1700, 860, { s: 0.6, start: cue(5) - 0.6, n: 0, bubble: false }) + talkBubble('K', 1400, 780, 1650, 752);
    return out;
  },
});

// 6. みみの おくの けの はえた さいぼう も ちいさな おとを だす。でも きづかない
SCENES.push({
  id: 'haircell',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    // かたつむりの ような ところ（かぎゅう）を 大きく
    const aO = 1 - prog(t, c2 - 0.5, 0.5);
    if (aO > 0) {
      let a = '';
      a += g(earBig(0.8), { x: -560, y: 0 });
      a += `<path d="M -470 -10 Q -420 -40 -380 -20" fill="none" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="8 10"/>`;
      // かぎゅう
      let sp = '', R = 60; for (let a2 = 0; a2 < Math.PI * 5; a2 += 0.1) { const r = R * (1 - a2 / (Math.PI * 6)); sp += (a2 ? ' L ' : 'M ') + (Math.cos(a2) * r).toFixed(1) + ' ' + (Math.sin(a2) * r).toFixed(1); }
      a += g(`<path d="${sp}" fill="none" stroke="${QR.cellLn}" stroke-width="16" stroke-linecap="round"/>`, { x: -330, y: -20 });
      a += g(`<line x1="-280" y1="-20" x2="-120" y2="-140" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="8 10"/><line x1="-280" y1="-20" x2="-120" y2="200" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="8 10"/>`, { o: prog(t, c0 + 0.8, 0.3) });
      // さいぼうの ならび
      let cells = `<rect x="-120" y="-150" width="820" height="360" rx="26" fill="#fff6f2" stroke="${C.blueUi}" stroke-width="8"/>`;
      for (let i = 0; i < 4; i++) {
        const x = -10 + i * 200, emit = i === 1 ? prog(t, c1 + 0.6, 0.4) : 0;
        cells += `<path d="M ${x - 50} 160 L ${x - 50} 20 Q ${x - 50} -10 ${x - 20} -10 L ${x + 20} -10 Q ${x + 50} -10 ${x + 50} 20 L ${x + 50} 160 Z" fill="${QR.cell}" stroke="${QR.cellLn}" stroke-width="5"/><circle cx="${x}" cy="90" r="20" fill="${QR.cellLn}" opacity="0.6"/>`;
        for (let j = 0; j < 4; j++) { const hx = x - 24 + j * 16, hh = 34 + j * 12, sw = Math.sin(t * 6 + i) * 4 * (emit || 0.3); cells += `<line x1="${hx}" y1="-10" x2="${hx + sw}" y2="${-10 - hh}" stroke="${QR.hairc}" stroke-width="6" stroke-linecap="round"/>`; }
        if (emit > 0) cells += ringArcs(x + 30, -60, t, { s: 0.7, col: QR.snd, o: emit });
      }
      a += g(cells, { o: prog(t, c0 + 0.8, 0.4) });
      a += g(lab(290, -210, 'けの はえた さいぼう（ゆうもう さいぼう）', 1, { col: QR.cellLn, size: 34 }), { o: prog(t, c0 + 1.6, 0.3) });
      // マイク
      const mO = prog(t, c1 + 3.4, 0.4);
      if (mO > 0) a += g(`<rect x="-14" y="-60" width="28" height="70" rx="14" fill="${C.ink}"/><path d="M -26 -10 Q -26 26 0 26 Q 26 26 26 -10" fill="none" stroke="${C.ink}" stroke-width="6"/><line x1="0" y1="26" x2="0" y2="60" stroke="${C.ink}" stroke-width="6"/>` + ringWave(40, -20, { len: 120, amp: 8, per: 14, t, k: prog(t, c1 + 4.2, 0.6) }) + text(0, 100, 'マイクで はかれる', { size: 32, w: 900 }), { x: -560, y: 260, o: mO });
      out += g(a, { x: 860, y: 460, o: aO });
    }
    // でも ほとんどの ひとは きづかない → おもな りゆう とは いえない
    const bO = prog(t, c2 - 0.3, 0.5);
    if (bO > 0) {
      let b = '';
      for (let i = 0; i < 10; i++) b += g(person('#c9b48a', 1.4), { x: -405 + i * 90, y: 0 });
      b += g(text(0, 110, 'ほとんどの ひとは きづかない', { size: 46, w: 900 }), { o: prog(t, c2 + 0.8, 0.3) });
      b += g(text(0, -90, '？', { size: 60, w: 900, fill: C.muted }), { x: -400, o: prog(t, c2 + 1.0, 0.3) });
      out += g(b, { x: 960, y: 330, o: bO });
      const dO = prog(t, c3 + 0.2, 0.4);
      if (dO > 0) {
        let d = `<rect x="-560" y="-90" width="1120" height="180" rx="40" fill="#fff" filter="url(#shadow)"/>`;
        d += text(-380, -24, 'けの さいぼうの おと', { size: 40, w: 900, fill: QR.cellLn, anchor: 'start' }) + text(-380, 36, '→ しずかな ときの キーンの おもな りゆう？', { size: 40, w: 900, anchor: 'start' });
        d += g(batsu(46), { x: -460, y: 0, s: lerp(1.4, 1, eo(prog(t, c3 + 1.6, 0.3))), o: prog(t, c3 + 1.6, 0.25) });
        d += g(lab(0, 0, 'とは いえない', 1, { col: C.red, size: 36 }), { x: 400, y: 110, o: prog(t, c3 + 2.4, 0.3) });
        out += g(d, { x: 960, y: 640, o: dO });
      }
    }
    return out;
  },
});

// 7. みみなり：おおい げんいんの ひとつは おおきな おと。ずっと なる ときは おいしゃさんへ
SCENES.push({
  id: 'doctor',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += pop(badge('みみなり', { fill: QR.snd, size: 56, pad: 44 }), t, c0 + 0.3, 960, 180);
    out += pop(text(0, 0, 'おとが ないのに、おとを かんじる こと', { size: 44, w: 900 }), t, c0 + 1.0, 960, 280);
    // おおきな おと
    const aO = prog(t, c1 - 0.2, 0.4);
    if (aO > 0) {
      const hp = `<path d="M -90 20 Q -90 -100 0 -100 Q 90 -100 90 20" fill="none" stroke="${C.ink}" stroke-width="18" stroke-linecap="round"/><rect x="-112" y="0" width="44" height="80" rx="18" fill="${C.redUi}"/><rect x="68" y="0" width="44" height="80" rx="18" fill="${C.redUi}"/>`;
      let a = g(hp, { y: -20 }) + ringArcs(130, 20, t, { s: 1.2, col: C.red }) + g(ringArcs(-130, 20, t, { s: 1.2, col: C.red, dir: -1 }), {});
      a += ctext(0, 150, 'おおきな おと', { size: 44, w: 900, fill: C.red });
      a += g(lab(0, 230, 'おおい げんいんの ひとつ', 1, { col: C.ink, size: 32 }), { o: prog(t, c1 + 1.2, 0.3) });
      out += g(pop(a, t, c1 - 0.2, 0, 0), { x: 400, y: 560, o: aO });
    }
    // ずっと なる ときは
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const items = [['ずっと なりやまない', c2 + 0.2], ['みみが いたい', c2 + 1.8], ['きこえにくい', c2 + 2.8]];
      let b = '';
      items.forEach(([s, st], i) => { b += pop(warnIcon(0.6) + text(56, 2, s, { size: 44, w: 900, anchor: 'start', fill: C.red }), t, st, -300, -80 + i * 90); });
      b += g(arrow2(0, 195, 0, 245, C.muted, 9), { o: prog(t, c2 + 3.8, 0.3) });
      b += pop(lab(0, 0, 'おとなに いって、おいしゃさんへ', 1, { col: C.accent, size: 44 }), t, c2 + 4.2, 0, 305);
      const hosp = `<rect x="-90" y="-40" width="180" height="130" rx="12" fill="#fff" stroke="${C.ink}" stroke-width="6"/><path d="M -110 -36 L 0 -116 L 110 -36 Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M 0 0 L 0 70 M -34 35 L 34 35" stroke="${C.accent}" stroke-width="22"/>`;
      b += pop(hosp, t, c2 + 4.6, 470, 20);
      out += g(b, { x: 1180, y: 460, o: bO });
    }
    return out;
  },
});

// 8. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['やく 4にんに 3にん', QR.snd], ['のうの ボリューム？', QR.nerve], ['まだ けんきゅうちゅう', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'ねる まえ、しずかな へやで めを つぶる', C.ink, c1],
        [okIcon(), 'みみを すませて、どんな おとか きく', C.ink, c2],
        [okIcon(), 'テレビが ついている ときと くらべる', C.accent, c2 + 2.6],
        [warnIcon(0.5), 'おおきな おとを、みみの ちかくで ながく きかない', C.red, c3],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1000, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 100); });
      let p = card(560, 600, { fill: '#fff' });
      const p1 = win(t, c1 - 0.2, c3 - 0.1, 0.3);
      if (p1 > 0) {
        const tvOn = t > c2 + 2.6;
        let q = `<clipPath id="lkq"><rect x="-250" y="-270" width="500" height="460" rx="20"/></clipPath><g clip-path="url(#lkq)">${g(nightRoom(t, tvOn ? 0.2 : 1), { x: -1150, y: -400, s: 1 })}${g(sleepKid(t, { eyes: 'closed' }), { x: -40, y: 70, s: 0.7 })}`;
        if (tvOn) q += g(`<rect x="-90" y="-60" width="180" height="120" rx="12" fill="#2b2f33"/><rect x="-78" y="-48" width="156" height="96" rx="6" fill="#7fc4e8"/><rect x="-30" y="60" width="60" height="16" fill="#555c64"/>`, { x: 130, y: -140, s: 0.8 }) + ringArcs(220, -140, t, { s: 0.8, col: C.blueUi });
        else q += ringArcs(40, 50, t, { s: 0.8, col: '#c7b6f2' });
        q += `</g>`;
        q += ctext(0, 240, tvOn ? 'テレビが ついている とき' : 'しずかな へやで', { size: 38, w: 900, fill: tvOn ? C.accent : C.ink });
        p += g(q, { o: p1 });
      }
      const p2 = prog(t, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const hp = `<path d="M -90 20 Q -90 -100 0 -100 Q 90 -100 90 20" fill="none" stroke="${C.ink}" stroke-width="18" stroke-linecap="round"/><rect x="-112" y="0" width="44" height="80" rx="18" fill="${C.redUi}"/><rect x="68" y="0" width="44" height="80" rx="18" fill="${C.redUi}"/>`;
        let q = g(hp, { y: -60, s: 1.3 }) + g(batsu(50), { x: 170, y: -190, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) });
        q += ctext(0, 170, 'おおきな おとを', { size: 40, w: 900, fill: C.red }) + ctext(0, 226, 'ながく きかない', { size: 40, w: 900, fill: C.red });
        p += g(q, { o: p2 });
      }
      b += pop(p, t, c1 + 0.3, 1580, 520);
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
    out += g(text(0, 0, 'くわしくは サイトの「しずかな とき、みみで キーンと きこえるのは なぜ？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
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
