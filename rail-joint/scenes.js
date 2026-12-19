// みのまわり図鑑 動画「でんしゃの ガタンゴトンは、どこから なって いるの？」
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
const TOPIC = 'ガタンゴトン';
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
// みのまわり図鑑 動画「でんしゃの「ガタンゴトン」は、どこから なって いるの？」
// 出どころ：everyday-trivia trivia/train-rail-joint.md（メモ：ideas/notes/rail-joint.md）
// 色の約束：レール＝はいいろ、まくらぎ＝ちゃいろ、おと＝あか、あつい＝オレンジ、さむい＝あお。
// 絵の約束：でんしゃは みぎへ すすむ（せんとうは みぎ）。しゃりんは みぎへ ころがる むきに まわる。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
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
const f1 = v => (Math.round(v * 10) / 10).toString();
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
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// まるい まど（おおきく みる）
const lensWin = (id, x, y, r, inner, o = 1, bg = '#fff') => o <= 0 ? '' : g(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 12}" fill="#fff" filter="url(#shadow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r + 6}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>`, { o });

// ---------- この動画の絵 ----------
const R = {
  rail: '#8a97a3', railD: '#5c6873', railL: '#c9d3db', tie: '#8a6444', tieD: '#6c4c32', stone: '#bdb8ae', stoneD: '#a19b90',
  body: '#f4f2ea', band: '#2f9e6e', bandD: '#1f7a52', glass: '#bfe0f2', under: '#4f565e', wheel: '#7b858e', wheelD: '#444c54',
  hot: '#ff7a45', cold: '#4aa3e8', snd: '#e8412c', sky: '#dff1f7', hill: '#a8d79c', hill2: '#8fcf88',
};
const OPTS = [['①', 'レールの つなぎめに、しゃりんが あたる おと'], ['②', 'でんしゃの モーターが、まわる おと'], ['③', 'せんろの したの いしが、こすれる おと']];
const chamL = (t, x, y, o = {}) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${kidShow('K', t, x, y, { enter: 'rise', ...o, bubble: false })}</g>`;
const mod = (a, n) => ((a % n) + n) % n;

// せんろ（よこから・ちいさめ）。y：レールの うえ。off：ながれた きょり。pitch：つなぎめの あいだ（0 なら つなぎめ なし）
function trackSide(y, { off = 0, pitch = 480, gap = 8, h = 22, x0 = 60 } = {}) {
  let o = `<path d="M -20 ${y + h + 20} L 1940 ${y + h + 20} L 1940 ${y + h + 96} L -20 ${y + h + 96} Z" fill="${R.stone}"/>`;
  for (let i = 0; i < 40; i++) { const x = mod(i * 53 + rnd(i, 61) * 30 - off, 2040) - 60; o += `<ellipse cx="${f1(x)}" cy="${f1(y + h + 40 + rnd(i, 62) * 44)}" rx="15" ry="9" fill="${R.stoneD}" opacity="0.6"/>`; }
  for (let x = -mod(off, 80) - 80; x < 2000; x += 80) o += `<rect x="${f1(x)}" y="${y + h}" width="44" height="26" rx="4" fill="${R.tie}"/>`;
  if (!pitch) return o + `<rect x="-20" y="${y}" width="1960" height="${h}" fill="${R.rail}"/><rect x="-20" y="${y}" width="1960" height="5" fill="${R.railL}"/>`;
  for (let x = -mod(off - x0, pitch) - pitch; x < 2000; x += pitch) o += `<rect x="${f1(x + gap / 2)}" y="${y}" width="${pitch - gap}" height="${h}" rx="3" fill="${R.rail}"/><rect x="${f1(x + gap / 2)}" y="${y}" width="${pitch - gap}" height="5" rx="2" fill="${R.railL}"/>`;
  return o;
}
// レール（よこから・おおきい）。x1〜x2、y：うえ
const railBig = (x1, x2, y, h = 56, col = R.rail) => `<rect x="${f1(x1)}" y="${y}" width="${f1(x2 - x1)}" height="${h}" rx="5" fill="${col}"/><rect x="${f1(x1)}" y="${y}" width="${f1(x2 - x1)}" height="${f1(h * 0.3)}" rx="5" fill="${mix(col, '#ffffff', 0.45)}"/><rect x="${f1(x1)}" y="${f1(y + h * 0.78)}" width="${f1(x2 - x1)}" height="${f1(h * 0.22)}" rx="4" fill="${mix(col, '#000000', 0.25)}"/>`;
// おおきい せんろの した（まくらぎ と いし）
function bedBig(y, h = 56) {
  let o = `<rect x="-20" y="${y + h + 34}" width="1960" height="${90}" fill="${R.stone}"/>`;
  for (let i = 0; i < 34; i++) o += `<ellipse cx="${f1(i * 60 + rnd(i, 63) * 40)}" cy="${f1(y + h + 62 + rnd(i, 64) * 50)}" rx="22" ry="12" fill="${R.stoneD}" opacity="0.6"/>`;
  for (let x = 60; x < 1920; x += 300) o += `<rect x="${x}" y="${y + h}" width="130" height="58" rx="8" fill="${R.tie}"/><rect x="${x}" y="${y + h + 40}" width="130" height="18" rx="6" fill="${R.tieD}"/>`;
  return o;
}
// しゃりん。rot：まわった かく（ど）
function wheel(r, rot = 0) {
  let o = `<circle r="${r}" fill="${R.wheel}" stroke="${R.wheelD}" stroke-width="${f1(r * 0.12)}"/><circle r="${f1(r * 0.62)}" fill="none" stroke="${R.wheelD}" stroke-width="${f1(r * 0.05)}" opacity="0.6"/>`;
  for (let i = 0; i < 6; i++) { const a = (rot + i * 60) * Math.PI / 180; o += `<circle cx="${f1(Math.cos(a) * r * 0.4)}" cy="${f1(Math.sin(a) * r * 0.4)}" r="${f1(r * 0.1)}" fill="${R.wheelD}"/>`; }
  return o + `<circle r="${f1(r * 0.17)}" fill="${R.wheelD}"/><circle r="${f1(r * 0.07)}" fill="${R.railL}"/>`;
}
// でんしゃ 1りょう（よこから・みぎへ すすむ）。(0,0) は ひだりはしの レールの うえ。front：みぎが せんとう
function car(rot = 0, { w = 720, front = false } = {}) {
  let o = '';
  [140, w - 140].forEach(bx => { o += `<rect x="${bx - 96}" y="-58" width="192" height="26" rx="10" fill="${R.under}"/>`; [-52, 52].forEach(dx => { o += `<g transform="translate(${bx + dx} -30)">${wheel(30, rot)}</g>`; }); });
  o += `<rect x="250" y="-78" width="${w - 500}" height="36" rx="8" fill="${R.under}"/>`;
  o += front ? `<path d="M 0 -82 L 0 -274 Q 0 -300 26 -300 L ${w - 130} -300 Q ${w - 40} -296 ${w - 8} -190 L ${w} -110 Q ${w} -82 ${w - 28} -82 Z" fill="${R.body}" stroke="${R.railD}" stroke-width="4"/>` : `<rect x="0" y="-300" width="${w}" height="218" rx="26" fill="${R.body}" stroke="${R.railD}" stroke-width="4"/>`;
  o += `<rect x="2" y="-150" width="${w - (front ? 30 : 4)}" height="30" fill="${R.band}"/><rect x="2" y="-120" width="${w - (front ? 20 : 4)}" height="8" fill="${R.bandD}"/>`;
  const nwin = front ? 4 : 5;
  for (let i = 0; i < nwin; i++) o += `<rect x="${50 + i * 126}" y="-262" width="96" height="84" rx="10" fill="${R.glass}"/>`;
  if (front) o += `<path d="M ${w - 150} -262 L ${w - 96} -262 Q ${w - 60} -250 ${w - 40} -178 L ${w - 150} -178 Z" fill="${R.glass}"/><circle cx="${w - 22}" cy="-108" r="9" fill="#ffe27a"/>`;
  return o;
}
const CW = 720, TRAINW = CW * 2 + 16;
const train = rot => car(rot) + `<rect x="${CW}" y="-200" width="16" height="90" fill="${R.under}"/><g transform="translate(${CW + 16} 0)">${car(rot, { front: true })}</g>`;
// おとの もじ
function gatan(x, y, age, str = 'ガタン', { size = 64, life = 0.7, col = R.snd } = {}) {
  if (age < 0 || age > life) return '';
  const k = age / life;
  return g(ctext(0, 0, str, { size, w: 900, fill: col, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), { x, y: y - 40 * eo(k), s: Math.max(back(clamp(age / 0.18)), 0.001), o: 1 - prog(age, life - 0.2, 0.2), r: -6 });
}
// けしき（そら・やま・でんちゅう）
function scenery(off, y) {
  let o = `<rect width="1920" height="1080" fill="${R.sky}"/>` + cloud(mod(400 - off * 0.05, 2300) - 200, 170, 0.9, '#fff', 0.85) + cloud(mod(1500 - off * 0.05, 2300) - 200, 250, 0.6, '#fff', 0.8);
  for (let i = 0; i < 5; i++) { const x = mod(i * 520 - off * 0.2, 2600) - 340; o += `<ellipse cx="${f1(x)}" cy="${y + 40}" rx="330" ry="${150 + (i % 2) * 50}" fill="${i % 2 ? R.hill : R.hill2}"/>`; }
  o += `<rect x="0" y="${y + 20}" width="1920" height="${1080 - y}" fill="#9fd08f"/>`;
  for (let i = 0; i < 4; i++) { const x = mod(i * 640 - off * 0.7, 2560) - 320; o += `<rect x="${f1(x)}" y="${y - 330}" width="12" height="360" fill="#8d949b"/><rect x="${f1(x - 6)}" y="${y - 300}" width="70" height="8" fill="#8d949b"/>`; }
  return o;
}
const sunIcon = (s = 1) => `<g transform="scale(${s})">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="-6" y="-92" width="12" height="30" rx="6" fill="#ffb21e" transform="rotate(${a})"/>`).join('')}<circle r="50" fill="#ffc93a"/><circle r="50" fill="url(#lampshine)" opacity="0.6"/></g>`;
const snowIcon = (s = 1) => `<g transform="scale(${s})">${[0, 60, 120].map(a => `<g transform="rotate(${a})"><rect x="-5" y="-70" width="10" height="140" rx="5" fill="#6db7ee"/><path d="M -22 -46 L 0 -30 L 22 -46 M -22 46 L 0 30 L 22 46" fill="none" stroke="#6db7ee" stroke-width="9" stroke-linecap="round"/></g>`).join('')}<circle r="12" fill="#eaf6ff"/></g>`;
const thermo = (k, s = 1) => `<g transform="scale(${s})"><rect x="-20" y="-150" width="40" height="230" rx="20" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="0" cy="96" r="40" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="0" cy="96" r="28" fill="${mix(R.cold, R.hot, k)}"/><rect x="-9" y="${f1(70 - 200 * k)}" width="18" height="${f1(200 * k + 20)}" rx="9" fill="${mix(R.cold, R.hot, k)}"/>${[0, 1, 2, 3, 4].map(i => `<line x1="24" y1="${-120 + i * 44}" x2="40" y2="${-120 + i * 44}" stroke="${C.ink}" stroke-width="4"/>`).join('')}</g>`;
// つなぎめの おおきい え。gapW：すきま、tint：-1 さむい 〜 1 あつい
function jointBig(cx, y, gapW, { tint = 0, h = 56, x1 = -40, x2 = 1960 } = {}) {
  const col = tint >= 0 ? mix(R.rail, R.hot, 0.4 * tint) : mix(R.rail, R.cold, -0.4 * tint);
  return railBig(x1, cx - gapW / 2, y, h, col) + railBig(cx + gapW / 2, x2, y, h, col);
}

// 1. つかみ：でんしゃの ガタンゴトン。どこから？
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), Y = 520;
    const off = 520 * t;
    let out = scenery(off, Y) + trackSide(Y, { off, pitch: 520 });
    const bob = Math.abs(Math.sin(t * Math.PI * 2)) < 0.25 ? 2 : 0;
    out += g(train(off / 30 * 180 / Math.PI), { x: 600, y: Y - bob, s: 0.86 });
    // さく（こどもは さくの そとから みる）
    out += `<rect x="0" y="${Y + 150}" width="1920" height="10" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/><rect x="0" y="${Y + 186}" width="1920" height="10" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/>`;
    for (let x = 30; x < 1920; x += 110) out += `<rect x="${x}" y="${Y + 128}" width="16" height="96" rx="4" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/>`;
    // おと
    const ph = mod(t - c0 - 0.2, 1.0), on = t > c0 + 0.2 && t < c2 - 0.3 ? 1 : 0;
    if (on) { out += gatan(900, 200, ph, 'ガタン', { size: 76, life: 0.5 }) + gatan(1300, 190, ph - 0.5, 'ゴトン', { size: 76, life: 0.5 }); }
    out += kidShow('S', t, 130, 846, { s: 0.5, start: 0.1, n: 0, look: [8, -4], bubble: false });
    out += kidShow('B', t, 290, 846, { s: 0.5, start: 0.3, n: 1, look: [8, -4] });
    // モーター？ しゃりん？
    const gear = `<g>${[0, 45, 90, 135].map(a => `<rect x="-9" y="-44" width="18" height="88" rx="5" fill="${C.ochre}" transform="rotate(${a + t * 40})"/>`).join('')}<circle r="30" fill="${C.ochre}"/><circle r="12" fill="#fff"/></g>`;
    out += pop(card(330, 150) + g(gear, { x: -100 }) + text(-40, 2, 'モーター？', { size: 38, w: 900, anchor: 'start' }), t, c2 + 0.4, 760, 170, { end: c3 - 0.1 });
    out += pop(card(330, 150) + g(wheel(40, t * 90), { x: -100 }) + text(-40, 2, 'しゃりん？', { size: 38, w: 900, anchor: 'start' }), t, cueF(2, 0.55), 1140, 170, { end: c3 - 0.1 });
    out += pop(bigQ(150), t, cueF(3, 0.4), 680, 170);
    out += lab(1110, 170, 'どこから なって いる？', win(t, c3 + 0.3, 1e9, 0.3), { size: 54, col: C.redUi });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">でんしゃの「<tspan fill="${R.snd}">ガタンゴトン</tspan>」は、</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">どこから</tspan> なって いるの？</text>`, { x: 960, y: 480, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(railBig(-330, -8, 60, 44) + railBig(8, 330, 60, 44) + g(wheel(70, t * 120), { x: -120 + Math.min(1, prog(t, tt0 + 1.6, 1.4)) * 120, y: -10 }), t, tt0 + 1.6, 960, 660);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どこから なって いると おもう？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const XX = 1690, YY = 330, ph = mod(t, 1.0);
    let ab = `<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/>`;
    ab += ctext(0, -50, 'ガタン', { size: 50, w: 900, fill: ph < 0.5 ? R.snd : '#e9b9b0' }) + ctext(0, 20, 'ゴトン', { size: 50, w: 900, fill: ph >= 0.5 ? R.snd : '#e9b9b0' }) + ctext(0, 88, '？', { size: 60, w: 900, fill: C.ochre });
    out += pop(ab, t, cue(0) + 0.6, XX, YY);
    out += kidShow('B', t, 1770, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1580, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. レールの つなぎめ と すきま。しゃりんが あたって ガタン
SCENES.push({
  id: 'joint',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), Y = 520, JX = 1100;
    let out = `<rect width="1920" height="1080" fill="${R.sky}"/>`;
    // A：ひきの え。1ぽんに みえる → なんぼんも つないで ある
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      const sp = prog(t, cueF(0, 0.5), 0.5), P = 420, X0 = 120;
      let a = `<rect x="0" y="${Y + 40}" width="1920" height="600" fill="#9fd08f"/>` + trackSide(Y, { pitch: P, gap: 8 * sp, h: 30, x0: X0 });
      for (let k = 0; k < 5; k++) {
        const x = X0 + k * P, kk = prog(t, cueF(0, 0.55) + k * 0.18, 0.3);
        if (k < 4) a += g(`<path d="M ${x + 16} ${Y - 36} v -18 h ${P - 32} v 18" fill="none" stroke="${C.accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + ctext(x + P / 2, Y - 92, '1ぽん', { size: 42, w: 900, fill: C.accent }), { o: kk });
        a += g(`<path d="M ${x} ${Y - 8} l -14 -26 h 28 Z" fill="${R.snd}"/>`, { o: kk });
      }
      a += lab(960, 250, 'ながい 1ぽんの てつ？', win(t, c0 + 0.4, cueF(0, 0.48), 0.3), { size: 52 });
      a += lab(960, 250, 'なんぼんも つないで ある', prog(t, cueF(0, 0.6), 0.3), { size: 52, col: C.accent });
      out += g(a, { o: aO });
    }
    // B：よりの え
    const bO = prog(t, c1 - 0.3, 0.4);
    if (bO > 0) {
      let b = `<rect x="0" y="${Y + 60}" width="1920" height="600" fill="#9fd08f"/>` + bedBig(Y) + jointBig(JX, Y, 24);
      b += `<rect x="${JX - 50}" y="${Y - 20}" width="100" height="${96}" rx="16" fill="none" stroke="${R.snd}" stroke-width="${f1(8 + 3 * Math.sin(t * 6))}" opacity="${f1(win(t, c1 + 0.3, c3 - 0.2, 0.3))}"/>`;
      b += tag(JX - 60, Y + 28, 760, 330, 'つなぎめ', prog(t, c1 + 0.3, 0.3) * (1 - prog(t, c3 + 0.2, 0.3)), { size: 50 });
      b += tag(JX, Y + 10, 1380, 330, 'すきま', prog(t, cueF(1, 0.55), 0.3) * (1 - prog(t, c3 + 0.2, 0.3)), { size: 50, col: R.snd });
      // しゃりんが とおる
      const tHit = cueF(3, 0.62), wx = JX + (t - tHit) * 560, rr = 150;
      if (t > c3 - 0.2 && wx < 2300) {
        const dip = Math.max(0, 1 - Math.abs(wx - JX) / 34) * 7;
        b += `<rect x="${f1(wx - 270)}" y="${Y - rr - 40 + dip}" width="540" height="70" rx="26" fill="${R.under}"/>`;
        b += g(wheel(rr, (wx / rr) * 180 / Math.PI), { x: wx, y: Y - rr + dip });
      }
      const age = t - tHit;
      if (age > 0 && age < 2.2) {
        for (let i = 0; i < 3; i++) { const k = mod(age * 1.6 + i / 3, 1); b += `<path d="M ${JX - 70 - k * 90} ${Y - 30 - k * 70} Q ${JX} ${Y - 80 - k * 120} ${JX + 70 + k * 90} ${Y - 30 - k * 70}" fill="none" stroke="${R.snd}" stroke-width="8" stroke-linecap="round" opacity="${f1((1 - k) * (1 - prog(age, 1.6, 0.6)))}"/>`; }
      }
      b += burst(JX, 200, 'ガタン！', t, tHit, { col: R.snd, size: 84, shake: age < 0.4 ? 5 : 0 });
      out += g(b, { o: bO });
      out += chamL(t, 300, 846, { s: 0.72, start: cueE(1) - 0.3, n: 0, end: c3 + 0.4 });
      out += talkBubble('K', 640, 760, 400, 740);
    }
    return out + topBadge();
  },
});

// 4. 25メートルごと。1びょうに 1かいなら じそく およそ 90キロ
SCENES.push({
  id: 'count',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), Y = 690, P = 480, X0 = 240;
    const ts = c1 + 1.2, dt = Math.max(0, t - ts), off = dt < 1 ? 240 * dt * dt : 480 * dt - 240;
    let out = scenery(off, Y) + trackSide(Y, { off, pitch: P, x0: X0 });
    // 25メートル
    const dO = win(t, c0 + 0.3, c1 + 0.6, 0.3);
    if (dO > 0) {
      const xa = X0 + P, xb = X0 + 2 * P;
      out += g(`<path d="M ${xa} ${Y - 30} v -60 M ${xb} ${Y - 30} v -60" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` + arrow2(xa + 120, Y - 70, xa + 6, Y - 70, C.ink, 7) + arrow2(xb - 120, Y - 70, xb - 6, Y - 70, C.ink, 7) + `<line x1="${xa + 100}" y1="${Y - 70}" x2="${xb - 100}" y2="${Y - 70}" stroke="${C.ink}" stroke-width="7"/>`, { o: dO });
      out += lab((xa + xb) / 2, Y - 150, '25メートル', dO * prog(t, cueF(0, 0.5), 0.3), { size: 60, col: C.accent });
      out += lab((xa + xb) / 2, Y - 260, 'レール 1ぽん', dO, { size: 46 });
      [xa, xb, X0, X0 + 3 * P].forEach(x => { out += g(`<path d="M ${x} ${Y - 6} l -14 -22 h 28 Z" fill="${R.snd}"/>`, { o: dO }); });
    }
    // でんしゃ
    const TX = lerp(-TRAINW - 100, 150, eo(prog(t, c1, 1.2)));
    out += g(train((off + (TX + 1700)) / 30 * 180 / Math.PI), { x: TX, y: Y });
    // せんとうの しゃりんが つなぎめを こえる たびに
    const xw = 150 + TRAINW - 140 + 52, phs = (off + xw - X0) / P, fr = phs - Math.floor(phs), n0 = Math.floor((xw - X0) / P), nPass = Math.floor(phs) - n0;
    if (dt > 0 && nPass > 0) { const ageS = dt < 1 ? fr * 0.6 : fr; out += gatan(1770, Y - 150, ageS, 'ガタン', { size: 56, life: 0.6 }); out += `<circle cx="${xw}" cy="${Y}" r="${f1(20 + ageS * 60)}" fill="none" stroke="${R.snd}" stroke-width="7" opacity="${f1(Math.max(0, 1 - ageS * 2.2))}"/>`; }
    // 1びょうに 1かい
    const sO = prog(t, c2 - 0.1, 0.4);
    if (sO > 0) {
      let s = card(430, 220) + `<circle cx="-120" cy="0" r="74" fill="#fff" stroke="${C.ink}" stroke-width="8"/><rect x="-130" y="-98" width="20" height="22" rx="5" fill="${C.ink}"/>` + [0, 90, 180, 270].map(a => `<line x1="-120" y1="-62" x2="-120" y2="-50" stroke="${C.ink}" stroke-width="5" transform="rotate(${a} -120 0)"/>`).join('');
      s += `<line x1="-120" y1="0" x2="-120" y2="-56" stroke="${R.snd}" stroke-width="8" stroke-linecap="round" transform="rotate(${f1(fr * 360)} -120 0)"/><circle cx="-120" cy="0" r="9" fill="${C.ink}"/>`;
      s += text(-20, -34, '1びょうに', { size: 44, w: 900, anchor: 'start' }) + text(-20, 34, '1かい', { size: 56, w: 900, anchor: 'start', fill: R.snd });
      out += g(s, { x: 290, y: 250, o: sO });
      out += pop(badge('1びょうで 25メートル', { fill: C.blueUi, size: 46 }), t, cueF(2, 0.36), 860, 190);
      out += pop(badge('じそく およそ 90キロ', { fill: C.accent, size: 52 }), t, cueF(2, 0.66), 860, 300);
    }
    out += burst(1500, 245, 'おとで はやさが わかる！', t, cueF(3, 0.35), { col: C.redUi, size: 40 });
    return out + topBadge();
  },
});

// 5. すきまの わけ：あついと のびる（みせば）
SCENES.push({
  id: 'gap',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5), Y = 560, JX = 960;
    let out = `<rect width="1920" height="1080" fill="${R.sky}"/>`;
    // A：つなぎめの おおきい え と おんど
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    if (aO > 0) {
      const hot = win(t, cueF(1, 0.12), cueF(1, 0.5), 0.9), cold = win(t, cueF(1, 0.56), cueE(1) + 0.6, 0.9), T = hot - cold;
      const gw = 26 - 18 * hot + 20 * cold;
      let a = `<rect x="0" y="${Y + 60}" width="1920" height="600" fill="#9fd08f"/>` + bedBig(Y) + jointBig(JX, Y, gw, { tint: T });
      a += pop(bigQ(150), t, cueF(0, 0.4), JX, 300, { end: c1 - 0.1 }) + lab(JX, 440, 'どうして すきまを あける？', win(t, cueF(0, 0.5), c1 - 0.2, 0.3), { size: 50, col: C.redUi });
      const th = prog(t, c1 - 0.1, 0.4) * (1 - prog(t, c2 - 0.3, 0.3));
      if (th > 0) {
        a += g(thermo(0.5 + 0.45 * T, 1.1), { x: 190, y: 300, o: th });
        a += g(sunIcon(1.1), { x: 1640, y: 240, o: hot * th, s: 0.8 + 0.2 * hot }) + g(snowIcon(1.1), { x: 1640, y: 240, o: cold * th, s: 0.8 + 0.2 * cold });
        if (hot > 0.05) a += g(arrow2(JX - 330, Y - 60, JX - 90, Y - 60, R.hot, 16) + arrow2(JX + 330, Y - 60, JX + 90, Y - 60, R.hot, 16), { o: hot * th });
        if (cold > 0.05) a += g(arrow2(JX - 90, Y - 60, JX - 330, Y - 60, R.cold, 16) + arrow2(JX + 90, Y - 60, JX + 330, Y - 60, R.cold, 16), { o: cold * th });
        a += lab(JX, 300, 'あつい → のびる', hot * th, { size: 60, col: '#d4551f' }) + lab(JX, 300, 'さむい → ちぢむ', cold * th, { size: 60, col: '#2a7cc0' });
        a += lab(JX, Y + 190, hot > cold ? 'すきまが せまく なる' : 'すきまが ひろく なる', Math.max(hot, cold) * th * prog(Math.max(hot, cold), 0.7, 0.3), { size: 44 });
      }
      // 25メートルの レールが 10ど あがると およそ 2.5ミリ
      const mO = win(t, c2 - 0.1, c3 - 0.5, 0.4);
      if (mO > 0) {
        const ex = eo(prog(t, cueF(2, 0.5), 1.2)), BX1 = 250, BX2 = 1500;
        let m = card(1700, 330);
        m += g(railBig(BX1 - 960, BX2 - 960, -30, 46, mix(R.rail, R.hot, 0.3 * ex)) + `<rect x="${BX2 - 960 - 4}" y="-30" width="${f1(6 + 54 * ex)}" height="46" rx="5" fill="${R.hot}"/>`, {});
        m += `<path d="M ${BX1 - 960} -56 v -34 M ${BX2 - 960} -56 v -34" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><line x1="${BX1 - 960}" y1="-73" x2="${BX2 - 960}" y2="-73" stroke="${C.ink}" stroke-width="5"/>` + `<rect x="-170" y="-108" width="340" height="68" rx="34" fill="#fff"/>` + ctext(0, -72, '25メートル', { size: 50, w: 900 });
        m += g(thermo(0.5 + 0.3 * ex, 0.5), { x: -760, y: -20 }) + g(ctext(-760, 110, '＋10ど', { size: 40, w: 900, fill: '#d4551f' }), { o: prog(t, cueF(2, 0.35), 0.3) });
        m += g(ctext(BX2 - 960 + 40, 76, 'およそ 2.5ミリ のびる', { size: 48, w: 900, fill: '#d4551f', anchor: 'end' }) + arrow2(BX2 - 960 + 30, 46, BX2 - 960 + 30, 22, '#d4551f', 7), { o: prog(t, cueF(2, 0.62), 0.3) });
        m += g(ctext(-300, 120, '（のびる ながさは、おおげさに かいて います）', { size: 28, w: 700, fill: C.muted }), { o: prog(t, cueF(2, 0.7), 0.3) });
        out += g(a, { o: aO }); a = '';
        out += g(m, { x: 960, y: 270, o: mO, s: lerp(0.96, 1, eo(mO)) });
      }
      if (a) out += g(a, { o: aO });
    }
    // B：なつの ひる と ふゆの あさ
    const bO = prog(t, c3 - 0.2, 0.4);
    if (bO > 0) {
      const mk = (hotSide, k) => {
        const gw = hotSide ? lerp(26, 8, k) : lerp(26, 46, k), bg = hotSide ? '#ffe9cf' : '#dcecfa';
        let c = `<rect x="-380" y="-200" width="760" height="400" rx="28" fill="${bg}" filter="url(#shadow)"/>`;
        c += `<rect x="-380" y="96" width="760" height="104" fill="${R.stone}" opacity="0.9"/><rect x="-380" y="170" width="760" height="30" rx="0" fill="${bg}" opacity="0"/>`;
        c += `<rect x="-250" y="56" width="120" height="50" rx="8" fill="${R.tie}"/><rect x="130" y="56" width="120" height="50" rx="8" fill="${R.tie}"/>`;
        c += jointBig(0, 0, gw, { tint: hotSide ? 0.9 * k : -0.9 * k, x1: -372, x2: 372 });
        c += g(hotSide ? sunIcon(0.62) : snowIcon(0.62), { x: 300, y: -130 });
        c += text(-340, -140, hotSide ? 'なつの ひる' : 'ふゆの あさ', { size: 50, w: 900, anchor: 'start', fill: hotSide ? '#d4551f' : '#2a7cc0' });
        c += `<path d="M ${-gw / 2} -12 v -34 M ${gw / 2} -12 v -34" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
        c += g(ctext(0, -78, hotSide ? 'すきまが せまい' : 'すきまが ひろい', { size: 42, w: 900 }), { o: prog(k, 0.6, 0.4) });
        return `<clipPath id="gp${hotSide ? 1 : 0}"><rect x="-380" y="-200" width="760" height="400" rx="28"/></clipPath><g clip-path="url(#gp${hotSide ? 1 : 0})">${c}</g>`;
      };
      out += pop(mk(true, eio(prog(t, cueF(3, 0.12), 1.4))), t, c3 - 0.1, 500, 420) + pop(mk(false, eio(prog(t, cueF(3, 0.55), 1.4))), t, cueF(3, 0.45), 1420, 420);
      out += kidShow('S', t, 960, 846, { s: 0.46, start: cueE(3) - 0.4, n: 0, bubble: false });
      out += talkBubble('S', 1230, 730, 1006, 716);
      out += burst(1080, 136, 'すきま＝のびる ぶんの ゆとり', t, cueF(5, 0.45), { col: C.accent, size: 46 });
    }
    return out + topBadge();
  },
});

// 6. ロングレールは しずか
SCENES.push({
  id: 'long',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), Y = 640;
    let out = '';
    // A：つなぎめの ない せんろを はしる
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      const off = 480 * t;
      let a = scenery(off, Y) + trackSide(Y, { off, pitch: 0 }) + g(train(off / 30 * 180 / Math.PI), { x: 300, y: Y });
      a += lab(960, 200, 'あれ？ ガタンゴトンが きこえない', win(t, c0 + 0.5, c1 - 0.3, 0.3), { size: 52, col: C.blueUi });
      for (let i = 0; i < 3; i++) { const k = mod(t * 0.7 + i / 3, 1); a += g(ctext(0, 0, 'スーッ', { size: 46, w: 900, fill: '#7fa3bd' }), { x: 190 - k * 80, y: 420 + i * 70, o: (1 - k) * prog(t, c0 + 0.8, 0.3) }); }
      out += g(a, { o: aO });
    } else out += paperBg();
    // B：ようせつして ながく つなぐ ／ くらべる
    const bO = win(t, c1 - 0.3, c3 - 0.1, 0.4);
    if (bO > 0) {
      const N = 8, W = 190, X1 = 200, YB = 560, YA = 330, cmp = prog(t, c2 - 0.2, 0.5);
      let b = '';
      // した：ロングレール（ようせつ）
      for (let i = 0; i < N; i++) {
        const wk = i === 0 ? 1 : prog(t, cueF(1, 0.12) + (i - 1) * 0.32, 0.3), gp = 14 * (1 - wk);
        b += railBig(X1 + i * W + gp / 2, X1 + (i + 1) * W - (i === N - 1 ? 0 : 14 * (1 - prog(t, cueF(1, 0.12) + i * 0.32, 0.3))) / 2, YB, 44);
        if (i > 0) { const sa = t - (cueF(1, 0.12) + (i - 1) * 0.32); if (sa > 0 && sa < 0.5) for (let j = 0; j < 6; j++) { const an = j * 60 + i * 20, d = 20 + sa * 110; b += `<circle cx="${f1(X1 + i * W + Math.cos(an * Math.PI / 180) * d)}" cy="${f1(YB + 10 + Math.sin(an * Math.PI / 180) * d * 0.8)}" r="${f1(7 * (1 - sa * 2))}" fill="#ffb21e"/>`; } }
      }
      b += lab(X1 + 250, YB - 70, 'ようせつ（とかして つなぐ）', win(t, cueF(1, 0.1), c2 - 0.3, 0.3), { size: 40, col: '#c77a00' });
      const lk = prog(t, cueF(1, 0.62), 0.4);
      b += g(`<path d="M ${X1} ${YB + 70} v 26 h ${N * W} v -26" fill="none" stroke="${C.accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, { o: lk }) + lab(X1 + N * W / 2, YB + 150, 'ロングレール：200メートル いじょう', lk, { size: 50, col: C.accent });
      // うえ：ふつうの レール
      if (cmp > 0) {
        let u = '';
        for (let i = 0; i < N; i++) u += railBig(X1 + i * W + 7, X1 + (i + 1) * W - 7, YA, 44);
        for (let i = 1; i < N; i++) { const ph = mod(t * 1.2 - i * 0.18, 1.6); u += `<path d="M ${X1 + i * W} ${YA - 8} l -12 -22 h 24 Z" fill="${R.snd}"/>` + (ph < 0.5 ? g(ctext(X1 + i * W, YA - 62 - ph * 30, '♪', { size: 40, w: 900, fill: R.snd }), { o: 1 - ph * 2 }) : ''); }
        u += text(X1, YA - 110, 'ふつうの レール（つなぎめが たくさん）', { size: 42, w: 900, anchor: 'start' });
        b += g(u, { o: cmp });
        b += pop(badge('つなぎめが すくない → しずか', { fill: C.blueUi, size: 46 }), t, cueF(2, 0.45), 960, 850 - 60, { end: c3 - 0.2 });
      }
      out += paperBg() + g(b, { o: bO });
    }
    // C：まくらぎに とめて おさえこむ
    const cO = win(t, c3 - 0.5, c4 - 0.1, 0.4);
    if (cO > 0) {
      const YY = 480, push = (Math.sin(t * 4) + 1) / 2;
      let c = `<rect width="1920" height="1080" fill="${R.sky}"/><rect x="0" y="${YY + 60}" width="1920" height="600" fill="#9fd08f"/>` + bedBig(YY) + railBig(-40, 1960, YY, 56, mix(R.rail, R.hot, 0.35));
      for (let x = 60; x < 1920; x += 300) { const k = back(prog(t, cueF(3, 0.42) + x / 3000, 0.35)); c += g(`<path d="M -46 18 Q -46 -14 -16 -14 L 16 -14 Q 46 -14 46 18 L 30 18 Q 30 2 14 2 L -14 2 Q -30 2 -30 18 Z" fill="#2f9e6e" stroke="#1f7a52" stroke-width="5"/><circle cx="-38" cy="20" r="9" fill="#1f7a52"/><circle cx="38" cy="20" r="9" fill="#1f7a52"/>`, { x: x + 65, y: YY + 44, s: Math.max(k, 0.001) }); }
      const ar = prog(t, c3 + 0.3, 0.4);
      [[700, -1], [1220, 1]].forEach(([x, d]) => { c += g(arrow2(x, YY + 26, x + d * (150 + push * 26), YY + 26, '#c93a1a', 16), { o: ar }); });
      c += g(sunIcon(0.9), { x: 1700, y: 210, o: ar });
      c += lab(960, 330, 'のびようと する ちから', ar, { size: 50, col: '#c93a1a' });
      c += tag(425, YY + 60, 500, 760, 'まくらぎに しっかり とめる', prog(t, cueF(3, 0.45), 0.3), { size: 46, col: '#1f7a52' });
      c += burst(1320, 760, 'おさえこむ！', t, cueF(3, 0.75), { col: '#1f7a52', size: 50 });
      out += g(c, { o: cO });
    }
    // D：はしの ななめの つなぎめ（うえから）
    const dO = prog(t, c4 - 0.5, 0.4);
    if (dO > 0) {
      const sl = Math.sin((t - c4) * 1.6) * 26 * prog(t, cueF(4, 0.5), 0.5), YT = 470, H = 70;
      let d = paperBg();
      for (let x = 120; x < 1900; x += 200) d += `<rect x="${x}" y="${YT - 90}" width="70" height="${H + 180}" rx="8" fill="${R.tie}"/>`;
      d += `<path d="M ${-40 + sl} ${YT} L ${900 + sl} ${YT} L ${1320 + sl} ${YT + H} L ${-40 + sl} ${YT + H} Z" fill="${R.rail}" stroke="${R.railD}" stroke-width="5" stroke-linejoin="round"/>`;
      d += `<path d="M ${940 - sl} ${YT - 6} L ${1960} ${YT - 6} L 1960 ${YT + H - 6} L ${1360 - sl} ${YT + H - 6} Z" fill="${R.railL}" stroke="${R.railD}" stroke-width="5" stroke-linejoin="round"/>`;
      d += lab(1120, 250, 'ななめに すれちがう つなぎめ', prog(t, cueF(4, 0.45), 0.3), { size: 54, col: C.accent });
      d += g(ctext(960, 150, 'ロングレールの はし（うえから みた ところ）', { size: 40, w: 900 }), { o: prog(t, c4 + 0.3, 0.3) });
      d += g(arrow2(520, YT + 190, 380, YT + 190, C.blueUi, 12) + arrow2(600, YT + 190, 740, YT + 190, C.blueUi, 12) + arrow2(1420, YT + 190, 1280, YT + 190, C.blueUi, 12) + arrow2(1500, YT + 190, 1640, YT + 190, C.blueUi, 12), { o: prog(t, cueF(4, 0.6), 0.3) });
      d += lab(960, YT + 290, 'のびちぢみを うけとめる', prog(t, cueF(4, 0.7), 0.3), { size: 46, col: C.blueUi });
      out += g(d, { o: dO });
    }
    return out + topBadge();
  },
});

// 7. こたえ と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['つなぎめの すきま', R.railD], ['あついと のびる ぶん', '#d4551f'], ['ロングレールは しずか', C.blueUi]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c4b = cueF(4, 0.55), c5 = cue(5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), '1びょうに なんかい きこえるか かぞえる', C.ink, c1],
        [okIcon(), 'えきに ちかづくと、おとの あいだは？', C.ink, c2],
        [okIcon(), 'しんかんせんや あたらしい せんろと くらべる', C.ink, c3],
        [warnIcon(0.5), 'せんろには ぜったいに はいらない', C.red, c4],
        [warnIcon(0.5), 'レールに さわらない', C.red, c4b],
        [okIcon(), 'ホームでは きいろい せんの うちがわで', C.accent, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 292 + i * 94); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = R.sky) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const miniTrack = (y, off = 0, pitch = 180) => `<rect x="-270" y="${y + 14}" width="540" height="200" fill="${R.stone}"/>` + (() => { let o = ''; for (let x = -270 - mod(off, pitch) - pitch; x < 300; x += pitch) o += `<rect x="${f1(x + 4)}" y="${y}" width="${pitch - 8}" height="16" rx="3" fill="${R.rail}"/>`; return o; })();
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const n = Math.floor(mod(t - c1, 3)) + 1, ph = mod(t - c1, 1);
        let q = miniTrack(60, (t - c1) * 180) + g(car((t - c1) * 340), { x: -300, y: 60, s: 0.8 });
        q += gatan(120, -150, ph, 'ガタン', { size: 46, life: 0.6 }) + g(`<circle r="46" fill="${C.accent}"/>` + ctext(0, 3, String(n), { size: 54, w: 900, fill: '#fff' }), { x: -190, y: -200 });
        p += g(clip('lk1', q) + cap('1びょうに なんかい？'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const row = (y, gapx, lbl, col) => ctext(-180, y, lbl, { size: 32, w: 900, fill: col }) + (() => { let o = ''; for (let x = -80; x < 250; x += gapx) o += `<rect x="${x}" y="${y - 26}" width="12" height="52" rx="6" fill="${R.snd}"/>`; return o; })();
        let q = row(-190, 46, 'はやい', C.accent) + g(row(-80, 130, 'ゆっくり', C.blueUi), { o: prog(t, cueF(2, 0.4), 0.3) });
        q += `<rect x="-270" y="60" width="540" height="100" fill="#d9d5cc"/><rect x="-270" y="48" width="540" height="14" fill="#f7c61e"/>` + ctext(0, 104, 'えき', { size: 40, w: 900, fill: C.muted });
        p += g(clip('lk2', q, '#fffdf5') + cap('あいだが のびる？'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = `<rect x="-270" y="74" width="540" height="100" fill="${R.stone}"/><rect x="-270" y="60" width="540" height="16" fill="${R.rail}"/>`;
        q += `<path d="M -330 60 L -330 -40 Q -330 -70 -300 -70 L 60 -70 Q 170 -66 240 20 Q 256 44 230 60 Z" fill="#f7f9fb" stroke="${R.railD}" stroke-width="4"/><path d="M -330 6 L 236 6 Q 246 24 240 34 L -330 34 Z" fill="#2c6fb5"/>` + [-250, -170, -90, -10].map(x => `<rect x="${x}" y="-46" width="54" height="34" rx="8" fill="${R.glass}"/>`).join('') + `<path d="M 80 -50 Q 150 -44 190 -4 L 80 -4 Z" fill="${R.glass}"/>`;
        q += ctext(0, -170, 'しずかかな？', { size: 44, w: 900, fill: C.blueUi });
        p += g(clip('lk3', q) + cap('ききくらべて みよう'), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-270" y="-60" width="540" height="230" fill="${R.stone}"/>` + [-200, -100, 0, 100, 200].map(x => `<rect x="${x - 22}" y="-40" width="44" height="190" rx="5" fill="${R.tie}"/>`).join('') + `<rect x="-270" y="-10" width="540" height="18" fill="${R.rail}"/><rect x="-270" y="100" width="540" height="18" fill="${R.rail}"/>`;
        q += `<rect x="-270" y="-270" width="540" height="210" fill="${R.sky}"/>`;
        q += g(batsu(70), { x: 0, y: -150, o: prog(t, c4 + 0.5, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.5, 0.3))) });
        p += g(clip('lk4', q) + cap(t < c4b - 0.1 ? 'せんろに はいらない' : 'レールに さわらない', C.red), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        let q = `<rect x="-270" y="40" width="540" height="130" fill="#d9d5cc"/><rect x="-270" y="110" width="540" height="20" fill="#f7c61e"/>` + [...Array(9)].map((_, i) => `<circle cx="${-240 + i * 60}" cy="120" r="5" fill="#d39c00"/>`).join('');
        q += `<rect x="-270" y="130" width="540" height="40" fill="#bdb8ae"/>`;
        q += `<g transform="translate(0 100) scale(0.34)">${sister(t, { pose: 'stand', eyes: 'open', mouth: 'smile' })}</g>`;
        q += g(okIcon(), { x: 170, y: -180, s: 1.8, o: prog(t, c5 + 0.6, 0.3) });
        p += g(clip('lk5', q) + cap('きいろい せんの うちがわ', C.accent), { o: p5 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = '「でんしゃの「ガタンゴトン」は、どこから なって いるの？」へ';
    out += g(text(0, -10, 'くわしくは サイトの', { size: 30, w: 700, fill: '#d9e6dc' }) + text(0, 36, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 82, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
