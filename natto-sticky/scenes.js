// みのまわり図鑑 動画「納豆は、どうしてあんなにネバネバするの？」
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
const TOPIC = 'なっとうの ネバネバ';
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
    if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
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
// みのまわり図鑑 動画「納豆は、どうしてあんなにネバネバするの？」
// 色の約束：まめ＝ちゃいろ、ネバネバ（いと・くさり）＝クリームいろ、なっとうきん＝きいろ、まくの どうぐ＝みどり

const NT = { bean: '#b9813f', beanD: '#8c5c26', beanL: '#dbab66', neba: '#fff8dc', nebaD: '#c9a050', kin: '#ffd772', kinD: '#d59a1e', tool: '#3fa56b', toolD: '#2a7a4c', bead: '#f1e0a8', sig: '#ff7e3a' };

// ---------- 小さな絵 ----------
const beanG = (s = 1, r = 0) => `<g transform="rotate(${f1(r)}) scale(${s})"><path d="M -56 0 C -56 -34 -24 -44 6 -40 C 40 -36 58 -18 56 6 C 54 30 26 42 -4 40 C -36 38 -56 28 -56 0 Z" fill="${NT.bean}" stroke="${NT.beanD}" stroke-width="5"/><ellipse cx="-14" cy="-16" rx="22" ry="9" fill="${NT.beanL}" opacity="0.85" transform="rotate(-14 -14 -16)"/></g>`;
// なっとうきん（ぼうの かたち。まんなかが 0,0）
function kinG(t, { w = 130, h = 60, face = true, seed = 0, mouth = 'smile' } = {}) {
  const r = h / 2, blink = ((t + seed * 1.7) % 4.3) > 4.15;
  let o = `<rect x="${f1(-w / 2)}" y="${f1(-r)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${NT.kin}" stroke="${NT.kinD}" stroke-width="${f1(Math.max(3, h * 0.09))}"/>`;
  o += `<ellipse cx="${f1(-w * 0.2)}" cy="${f1(-r * 0.5)}" rx="${f1(w * 0.18)}" ry="${f1(r * 0.14)}" fill="#fff" opacity="0.6"/>`;
  if (face) {
    const ex = Math.min(w * 0.14, h * 0.42), ey = -r * 0.08, er = h * 0.085;
    o += blink ? [-1, 1].map(s => `<line x1="${f1(s * ex - er)}" y1="${f1(ey)}" x2="${f1(s * ex + er)}" y2="${f1(ey)}" stroke="${CH.line}" stroke-width="${f1(er * 0.7)}" stroke-linecap="round"/>`).join('')
      : [-1, 1].map(s => `<circle cx="${f1(s * ex)}" cy="${f1(ey)}" r="${f1(er)}" fill="${CH.line}"/>`).join('');
    o += mouth === 'open' ? `<ellipse cx="0" cy="${f1(r * 0.36)}" rx="${f1(er * 1.3)}" ry="${f1(er * 1.1)}" fill="#8e3b33"/>`
      : `<path d="M ${f1(-er * 1.6)} ${f1(r * 0.26)} Q 0 ${f1(r * 0.62)} ${f1(er * 1.6)} ${f1(r * 0.26)}" fill="none" stroke="${CH.line}" stroke-width="${f1(er * 0.6)}" stroke-linecap="round"/>`;
    o += [-1, 1].map(s => `<circle cx="${f1(s * ex * 1.9)}" cy="${f1(r * 0.3)}" r="${f1(er * 1.1)}" fill="#f2a08a" opacity="0.6"/>`).join('');
  }
  return o;
}
// なみうつ いと。env：'pin' りょうはしが とまる ／ 'free' さきが ゆれる
const wavePts = (x1, y1, x2, y2, amp, n, ph = 0, env = 'pin', N = 44) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return Array.from({ length: N + 1 }, (_, i) => { const f = i / N, a = Math.sin(f * Math.PI * 2 * n + ph) * amp * (env === 'pin' ? Math.sin(f * Math.PI) : Math.min(1, f * 3)); return [x1 + dx * f + nx * a, y1 + dy * f + ny * a]; });
};
const nthread = (pts, w = 10, k = 1) => { if (k <= 0) return ''; const p = pts.slice(0, Math.max(2, Math.round(pts.length * k))); return pline(p, w + 6, NT.nebaD) + pline(p, w, NT.neba); };
const qthread = (x1, y1, cx, cy, x2, y2, w = 5, o = 1) => `<path d="M ${f1(x1)} ${f1(y1)} Q ${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)}" fill="none" stroke="${NT.nebaD}" stroke-width="${w + 4}" stroke-linecap="round" opacity="${f1(o)}"/><path d="M ${f1(x1)} ${f1(y1)} Q ${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)}" fill="none" stroke="${NT.neba}" stroke-width="${w}" stroke-linecap="round" opacity="${f1(o)}"/>`;
const bowlG = () => `<path d="M -340 0 C -330 170 -200 250 -110 250 L 110 250 C 200 250 330 170 340 0 Z" fill="#f7f4ec" stroke="#cfc6b2" stroke-width="8" stroke-linejoin="round"/><path d="M -318 84 C -240 190 240 190 318 84" fill="none" stroke="#6f9cc4" stroke-width="12" stroke-linecap="round"/><rect x="-110" y="246" width="220" height="22" rx="8" fill="#ddd5c2"/>
  <ellipse cx="0" cy="0" rx="340" ry="92" fill="#fff" stroke="#cfc6b2" stroke-width="8"/><ellipse cx="0" cy="8" rx="300" ry="70" fill="#e9dcc0"/>`;
const chopsticks = (x, y) => [[0, 0, 430, -480], [26, 10, 480, -450]].map(([a, b, c, d]) => `<line x1="${f1(x + a)}" y1="${f1(y + b)}" x2="${f1(x + c)}" y2="${f1(y + d)}" stroke="#8a5a2c" stroke-width="20" stroke-linecap="round"/><line x1="${f1(x + a)}" y1="${f1(y + b)}" x2="${f1(x + c)}" y2="${f1(y + d)}" stroke="#c99a62" stroke-width="12" stroke-linecap="round"/>`).join('');
const toolG = (s = 1) => `<g transform="scale(${s})"><rect x="-22" y="-22" width="44" height="44" rx="11" fill="${NT.tool}" stroke="${NT.toolD}" stroke-width="5"/><circle r="7" fill="#eaf7ef"/></g>`;
const beadG = (r = 34) => `<circle r="${r}" fill="${NT.bead}" stroke="${NT.nebaD}" stroke-width="5"/><circle cx="${f1(-r * 0.3)}" cy="${f1(-r * 0.3)}" r="${f1(r * 0.26)}" fill="#fff" opacity="0.7"/>`;
const nutri = (x, y, i, o = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${['#f39b4b', '#f2c14e', '#e98a8a'][i % 3]}" opacity="${f1(o)}"/>`;
const packG = () => { let o = `<rect x="-150" y="-100" width="300" height="200" rx="20" fill="#fff" stroke="#cfc6b2" stroke-width="7"/><rect x="-128" y="-80" width="256" height="160" rx="12" fill="#efe4c9"/>`; for (let i = 0; i < 15; i++) o += g(beanG(0.42, rnd(i, 31) * 180), { x: -100 + (i % 5) * 50, y: -48 + Math.floor(i / 5) * 48 }); return o; };
const fridgeG = () => `<rect x="-160" y="-270" width="320" height="540" rx="26" fill="#eaf3f7" stroke="#9db3bf" stroke-width="8"/><line x1="-160" y1="-80" x2="160" y2="-80" stroke="#9db3bf" stroke-width="8"/><rect x="104" y="-210" width="18" height="90" rx="9" fill="#9db3bf"/><rect x="104" y="-40" width="18" height="140" rx="9" fill="#9db3bf"/>`;
const snowG = (r = 40, col = '#5f9fca') => [0, 60, 120].map(a => `<g transform="rotate(${a})"><line x1="${-r}" y1="0" x2="${r}" y2="0" stroke="${col}" stroke-width="8" stroke-linecap="round"/><path d="M ${r - 14} -10 L ${r - 4} 0 L ${r - 14} 10 M ${-r + 14} -10 L ${-r + 4} 0 L ${-r + 14} 10" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round"/></g>`).join('');

const OPTS = [['①', 'まめに ついて いる、ちいさな いきもの'], ['②', 'だいずの なかから、しみでた しる'], ['③', 'あとから かける、たれ']];

// 1. つかみ：なっとうを まぜると、いとが のびる
const HB = Array.from({ length: 30 }, (_, i) => { const a = rnd(i, 1) * Math.PI * 2, r = Math.sqrt(rnd(i, 2)); return [Math.cos(a) * 250 * r, Math.sin(a) * 46 * r - 6 - (1 - r) * 34, rnd(i, 3) * 180]; }).sort((a, b) => a[1] - b[1]);
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), BX = 960, BY = 560;
    let out = paperBg('#f8e7c6') + `<rect y="770" width="1920" height="310" fill="#d6ad74"/><rect y="770" width="1920" height="10" fill="#c2975c"/>`;
    const stir = win(t, c0 + 0.4, c1 + 0.3, 0.4), lift = eio(prog(t, c1 + 0.3, 2.4));
    out += g(bowlG(), { x: BX, y: BY, o: prog(t, 0.1, 0.3) });
    HB.forEach(([x, y, r], i) => { out += g(beanG(0.8, r + Math.sin(t * 5 + i) * 14 * stir), { x: BX + x + Math.sin(t * 6 + i * 1.3) * 14 * stir, y: BY + y + Math.cos(t * 6 + i) * 5 * stir, o: prog(t, 0.1, 0.3) }); });
    // はしの さき：まぜる → もちあげる
    const a = t * 6, hold = eio(prog(t, c1, 0.3)), inK = eo(prog(t, c0 + 0.1, 0.5));
    const tx = lerp(BX + Math.cos(a) * 150 * stir, BX + 30, hold), ty = lerp(lerp(BY - 300, BY - 14 + Math.sin(a) * 34 * stir, inK), BY - 14, hold) - lift * 290;
    if (lift > 0) {
      for (let j = 0; j < 9; j++) { const bx = BX - 180 + j * 44 + Math.sin(j * 2.1) * 14, by = BY - 8 + Math.cos(j * 1.7) * 14; out += qthread(tx + (j - 4) * 7, ty + 26, lerp(tx, bx, 0.5) + Math.sin(t * 2 + j) * 10, lerp(ty, by, 0.86), bx, by, 4 + (j % 3), Math.min(1, lift * 3)); }
      [[-34, 18, 20], [22, 30, 70], [-6, 46, 130]].forEach(([dx, dy, r]) => { out += g(beanG(0.8, r), { x: tx + dx, y: ty + dy }); });
    }
    if (t > c0 + 0.1) out += chopsticks(tx - 6, ty + 6);
    out += pop(text(0, 0, 'ぐるぐる', { size: 64, w: 900, fill: C.ochre }), t, c0 + 0.9, 640, 380, { end: c1 + 0.2 });
    out += pop(text(0, 0, 'ネバ〜', { size: 72, w: 900, fill: NT.nebaD, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c1 + 1.3, 1270, 470, { end: cueE(3) });
    out += kidShow('S', t, 250, 850, { s: 0.8, start: 0.3, n: 0, enter: 'slideL', eyes: 'wide', look: [9, -2] });
    out += kidShow('B', t, 1690, 850, { s: 0.75, start: 0.5, n: 1, enter: 'slideR', eyes: 'wide', look: [-9, -2], bubble: false });
    const icon = g(beanG(1.1, -10), { x: -150 }) + nthread(wavePts(-90, 0, 150, 0, 22, 2, t * 2), 8) + g(beanG(1.1, 160), { x: 200 });
    out += titleCard(t, cueE(3) + 0.6, ['納豆は、どうして', 120], [`あんなに <tspan fill="${NT.nebaD}">ネバネバ</tspan> するの？`, 116], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'ネバネバを つくるのは？', OPTS, 'B'); } });

// 3. なっとうきんが つくって、そとに だす
const KP = Array.from({ length: 40 }, (_, i) => { const a = rnd(i, 11) * Math.PI * 2, r = Math.sqrt(0.06 + rnd(i, 12) * 0.94); return [Math.cos(a) * 205 * r, Math.sin(a) * 138 * r, rnd(i, 13) * 180]; });
SCENES.push({
  id: 'kin',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e1 = cueE(1);
    let out = paperBg() + topBadge();
    // A まめの うえの なっとうきん
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const BX = 540, BY = 500, RX = 1340;
      let a = pop(g(beanG(4.6, -6), {}), t, 0.2, BX, BY);
      a += pop(lab(0, 0, 'なっとうの つぶ', 1, { size: 42, col: NT.beanD }), t, 0.5, BX, 760);
      KP.forEach(([x, y, r], i) => { const st = i < 8 ? c0 + 0.8 + i * 0.16 : c1 + 0.4 + (i - 8) / 32 * (e1 - c1 - 0.8); a += pop(g(kinG(t, { w: 46, h: 21, face: false }), { r }), t, st, BX + x, BY + y); });
      const zk = prog(t, cueF(0, 0.28), 0.4);
      a += g(`<path d="M ${BX + KP[0][0] + 20} ${BY + KP[0][1]} L ${RX - 170} 470 M ${BX + KP[0][0] + 20} ${BY + KP[0][1]} L ${RX - 170} 600" stroke="${C.muted}" stroke-width="5" stroke-dasharray="12 10" fill="none"/>`, { o: zk * 0.7 });
      const d = eio(prog(t, c1 + 0.8, 1.6)), kw = lerp(300, 230, d);
      [-1, 1].forEach(sd => { if (sd === 1 && d <= 0) return; a += pop(kinG(t, { w: kw, h: 124, seed: sd + 2 }), t, cueF(0, 0.28), RX + sd * d * 135, 535); });
      a += pop(lab(0, 0, 'なっとうきん', 1, { size: 56, col: NT.kinD }), t, cueF(0, 0.3), RX, 300);
      a += g(text(RX, 384, 'めに みえない ちいさな いきもの', { size: 38, w: 900 }), { o: prog(t, cueF(0, 0.5), 0.4) });
      const nO = win(t, c1 + 0.2, e1 + 0.3, 0.3);
      if (nO > 0) for (let i = 0; i < 7; i++) { const f = (t * 0.45 + i / 7) % 1; a += nutri(lerp(BX + 250, RX - 200, f), lerp(BY - 10, 535, f) + Math.sin(f * 9 + i) * 26, i, nO * Math.min(1, f * 5, (1 - f) * 5)); }
      a += pop(badge('にた だいずの えいようで、どんどん ふえる', { fill: C.ochre, size: 40 }), t, c1 + 0.5, RX - 60, 720);
      out += g(a, { o: aO });
    }
    // B まくの どうぐで ネバネバを つくって そとに だす
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const KX = 640, KY = 480;
      let b = '';
      const TP = [[920, 480, 1, 0, 250], [540, 340, 0, -1, 96], [760, 340, 0, -1, 96], [540, 620, 0, 1, 130], [760, 620, 0, 1, 130]];
      TP.forEach(([x, y, ux, uy, len], i) => { const k = prog(t, cueF(2, 0.62) + i * 0.18, 1.8); if (k > 0) b += nthread(wavePts(x + ux * 20, y + uy * 20, x + ux * len, y + uy * len, 16, len / 110, t * 3 + i, 'free'), 12, eo(k)); });
      b += g(kinG(t, { w: 560, h: 280, mouth: t > cueF(2, 0.62) ? 'open' : 'smile' }), { x: KX, y: KY });
      const mp = win(t, cueF(2, 0.14), cueF(2, 0.5), 0.3) * (0.55 + 0.45 * Math.sin(t * 7));
      if (mp > 0) b += `<rect x="${KX - 280}" y="${KY - 140}" width="560" height="280" rx="140" fill="none" stroke="${NT.sig}" stroke-width="14" opacity="${f1(mp)}"/>`;
      TP.forEach(([x, y], i) => { b += pop(toolG(1.15), t, cueF(2, 0.4) + i * 0.12, x, y); });
      b += tag(402, 380, 270, 240, 'まく', prog(t, cueF(2, 0.16), 0.3), { col: NT.kinD, size: 48 });
      b += tag(778, 322, 1010, 290, 'どうぐ', prog(t, cueF(2, 0.44), 0.3), { col: NT.toolD, size: 48 });
      b += pop(badge('ネバネバを つくって、そとに だす', { fill: C.accent, size: 42 }), t, cueF(2, 0.66), 1380, 175);
      b += kidShow('B', t, 1700, 850, { s: 0.55, start: cueE(2) - 1.2, n: 0 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. ネバネバは、つながった ながい くさり
const CB = Array.from({ length: 20 }, (_, i) => [152 + i * 85, 470 + Math.sin(i * 0.75) * 74]);
const TG = Array.from({ length: 9 }, (_, j) => wavePts(250 + rnd(j, 21) * 160, 245 + j * 50, 1670 - rnd(j, 22) * 160, 245 + ((j * 4) % 9) * 50, 46 + rnd(j, 23) * 30, 2.5 + (j % 3), j * 1.3, 'pin', 70));
SCENES.push({
  id: 'chain',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    // A ネバネバを おおきく
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      [[380, 0], [480, 1.4], [575, 2.6]].forEach(([y, ph], i) => { a += nthread(wavePts(200, y, 1720, y + (i - 1) * 40, 30, 3, ph + t * 0.8), 22, eo(prog(t, 0.2 + i * 0.2, 0.9))); });
      const lz = eio(prog(t, c0 + 0.6, 1.8));
      a += pop(g(lensIcon(), { s: lerp(1.3, 2.3, lz) }), t, c0 + 0.5, lerp(700, 960, lz), 470);
      a += pop(badge('もっと おおきく して みると…', { fill: C.ochre, size: 44 }), t, c0 + 0.8, 960, 180);
      out += g(a, { o: aO });
    }
    // B つぶが つながる
    const bO = Math.min(prog(t, c1 - 0.1, 0.4), 1 - prog(t, c3 - 0.5, 0.4));
    if (bO > 0) {
      let b = '';
      const st = i => lerp(cueF(1, 0.08), cueF(1, 0.72), i / 19), n = CB.filter((_, i) => t > st(i)).length;
      if (n > 1) b += pline(CB.slice(0, n), 14, NT.nebaD);
      CB.forEach(([x, y], i) => { b += pop(beadG(34), t, st(i), x, y + Math.sin(t * 2 + i * 0.6) * 5); });
      b += tag(CB[2][0], CB[2][1] - 36, 520, 250, 'グルタミンさん（アミノさんの ひとつ）', prog(t, cueF(1, 0.12), 0.3), { col: NT.nebaD, size: 40 });
      b += pop(lab(0, 0, 'たくさん つながって、ながい くさりに', 1, { size: 42, col: C.accent }), t, cueF(1, 0.55), 1280, 700, { end: c2 });
      if (t > c2) {
        const br = eo(prog(t, c2 + 0.2, 0.6));
        b += g(`<path d="M ${960 - 800 * br} 600 L ${960 - 800 * br} 630 L ${960 + 800 * br} 630 L ${960 + 800 * br} 600" fill="none" stroke="${C.accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: br });
        b += pop(badge('ポリグルタミンさん', { fill: C.accent, size: 60, pad: 48 }), t, c2 + 0.5, 960, 730);
      }
      out += g(b, { o: bO });
    }
    // C からみあって ネバネバ
    const cO = prog(t, c3 - 0.2, 0.4);
    if (cO > 0) {
      let c = `<rect x="200" y="185" width="1520" height="510" rx="60" fill="#f6ecd2" opacity="0.7"/>`;
      TG.forEach((pts, j) => { c += nthread(pts.map(([x, y], i) => [x, y + Math.sin(t * 1.6 + j + i * 0.2) * 4]), 12, eo(prog(t, c3 + 0.1 + j * 0.28, 1.5))); });
      c += pop(badge('ながい くさりが からみあって、ネバネバに', { fill: NT.beanD, size: 46 }), t, cueF(3, 0.5), 960, 748);
      out += g(c, { o: cO });
    }
    return out;
  },
});

// 5. きんどうしを つなぎとめる（バイオフィルム）
const BP = Array.from({ length: 12 }, (_, i) => [330 + (i % 4) * 235 + (rnd(i, 41) - 0.5) * 70, 310 + Math.floor(i / 4) * 165 + (rnd(i, 42) - 0.5) * 50, (rnd(i, 43) - 0.5) * 50]);
const BL = []; for (let i = 0; i < 12; i++) { if (i % 4 < 3) BL.push([i, i + 1]); if (i < 8) BL.push([i, i + 4]); }
const ND = Array.from({ length: 34 }, (_, i) => [220 + rnd(i, 44) * 1000, 240 + rnd(i, 45) * 480]);
SCENES.push({
  id: 'biofilm',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), RX = 1545;
    let out = paperBg() + topBadge();
    // えいよう
    const nO = prog(t, c1 + 0.1, 0.5);
    if (nO > 0) { out += `<rect x="190" y="205" width="1070" height="550" rx="70" fill="#fbf0d4" opacity="${f1(nO)}"/>`; ND.forEach(([x, y], i) => { out += nutri(x, y + Math.sin(t * 1.4 + i) * 5, i, nO * 0.55); }); }
    // バイオフィルムの まとまり
    const fO = prog(t, c3 + 0.2, 0.6);
    if (fO > 0) out += `<rect x="225" y="232" width="1000" height="496" rx="110" fill="${NT.neba}" stroke="${NT.nebaD}" stroke-width="8" stroke-dasharray="26 16" stroke-dashoffset="${f1(-t * 14)}" opacity="${f1(fO)}"/>`;
    // つなぐ いと
    BL.forEach(([i, j], k) => {
      const lk = eo(prog(t, c2 + 0.3 + k * 0.14, 0.9)); if (lk <= 0) return;
      const pts = wavePts(BP[i][0], BP[i][1], BP[j][0], BP[j][1], 14, 1.5, k);
      out += nthread(pts, 9, lk);
      if (t > c4) { const f = 0.5 - 0.5 * Math.cos(t * 2.4 + k * 0.9), p = pts[Math.round(f * (pts.length - 1))]; out += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${NT.sig}" stroke="#fff" stroke-width="3" opacity="${f1(prog(t, c4 + 0.2, 0.4))}"/>`; }
    });
    // きん
    const mv = eio(prog(t, c1 - 0.2, 0.9)), H = 5;
    BP.forEach(([x, y, r], i) => {
      if (i === H) return;
      const st = c1 + 0.5 + (i > H ? i - 1 : i) * 0.22;
      const sk = eo(prog(t, st + 0.5, 0.8)) * (1 - prog(t, c2 + 0.2, 0.8));
      if (sk > 0) out += nthread(wavePts(x, y, x + Math.cos(i * 2.3) * 82, y + Math.sin(i * 2.3) * 62, 9, 1.2, t * 3 + i, 'free', 20), 7, sk);
      out += pop(g(kinG(t, { w: 130, h: 60, seed: i }), { r }), t, st, x, y);
    });
    const hx = lerp(700, BP[H][0], mv), hy = lerp(480, BP[H][1], mv), hs = lerp(2.6, 1, mv);
    const s0 = eo(prog(t, c0 + 0.8, 1.2)) * (1 - prog(t, c2 + 0.2, 0.8));
    if (s0 > 0) out += nthread(wavePts(hx + 60 * hs, hy, hx + 60 * hs + 150 * hs, hy - 20 * hs, 10 * hs, 1.5, t * 3, 'free', 24), 7 * hs, s0);
    out += g(kinG(t, { w: 130, h: 60, seed: 9 }), { x: hx, y: hy, s: hs, r: BP[H][2] * mv, o: prog(t, 0.2, 0.3) });
    out += pop(bigQ(170), t, c0 + 1.2, 1170, 400, { end: c1 - 0.1 });
    out += pop(lab(0, 0, 'どうして ネバネバを だすの？', 1, { size: 46 }), t, c0 + 0.5, 800, 740, { end: c1 - 0.1 });
    // 右の ことば
    out += pop(badge('えいようの おおい ところ', { fill: C.ochre, size: 40 }), t, c1 + 0.3, RX, 250, { end: c3 });
    out += pop(lab(0, 0, 'ふえると ネバネバを だす', 1, { size: 40, col: NT.nebaD }), t, cueF(1, 0.5), RX, 350, { end: c3 });
    out += pop(lab(0, 0, 'なかまを つなぎとめる', 1, { size: 42, col: C.accent }), t, cueF(2, 0.4), RX, 450, { end: c3 });
    out += pop(badge('バイオフィルム', { fill: C.accent, size: 58, pad: 44 }), t, c3 + 0.4, RX, 240);
    out += g(text(RX, 335, 'なっとうの ネバネバも', { size: 38, w: 900 }) + text(RX, 387, 'その なかま', { size: 38, w: 900 }), { o: prog(t, cueF(3, 0.5), 0.4) });
    out += pop(badge('きんどうしで あいずを おくりあう', { fill: NT.sig, size: 42 }), t, c4 + 0.4, 725, 790);
    out += kidShow('S', t, 1700, 850, { s: 0.55, start: cueE(4) - 1.2, n: 0, enter: 'pop' });
    return out;
  },
});

// 6. つくる りょうは かわる。ぶんかいも する
SCENES.push({
  id: 'amount',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // A りょうは かわる（どちらに かわるかは 記事に ないので、ふえたり へったりを 見せる）
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      const v1 = 0.5 + 0.5 * Math.sin(t * 1.1), v2 = 0.5 + 0.5 * Math.sin(t * 0.8 + 2), lv = clamp(0.5 + 0.45 * Math.sin(t * 1.25 + 0.6));
      let k1 = card(560, 260), k2 = card(560, 260);
      for (let i = 0; i < 2 + Math.round(v1 * 6); i++) k1 += g(kinG(t, { w: 96, h: 44, seed: i }), { x: -180 + (i % 4) * 120, y: -50 + Math.floor(i / 4) * 64 });
      for (let i = 0; i < 3 + Math.round(v2 * 13); i++) k2 += nutri(-210 + (i % 8) * 60, -56 + Math.floor(i / 8) * 56, i);
      k1 += ctext(0, 92, 'まわりの なかまの かず', { size: 36, w: 900 }); k2 += ctext(0, 92, 'えいようの ようす', { size: 36, w: 900 });
      a += pop(k1, t, cueF(0, 0.3), 560, 330) + pop(k2, t, cueF(0, 0.5), 1360, 330);
      a += pop(g(arrowR(80), { r: 60 }), t, cueF(0, 0.55), 700, 530) + pop(g(arrowR(80), { r: 120 }), t, cueF(0, 0.6), 1220, 530);
      const mO = prog(t, c0 + 0.3, 0.4);
      a += g(text(250, 690, 'ネバネバの りょう', { size: 44, w: 900, anchor: 'start' }) + `<rect x="700" y="655" width="960" height="70" rx="35" fill="#efe8d8"/><rect x="700" y="655" width="${f1(90 + 870 * lv)}" height="70" rx="35" fill="${NT.nebaD}"/>` +
        text(700, 770, 'すくない', { size: 34, w: 900, fill: C.muted, anchor: 'start' }) + text(1660, 770, 'おおい', { size: 34, w: 900, fill: C.muted, anchor: 'end' }), { o: mO });
      a += pop(badge('おおきく かわる', { fill: C.ochre, size: 46 }), t, cueF(0, 0.72), 960, 180);
      out += g(a, { o: aO });
    }
    // B じぶんで ぶんかいも できる
    const bO = prog(t, c1 - 0.1, 0.4);
    if (bO > 0) {
      let b = pop(badge('じぶんで つくった ネバネバを、ぶんかいも できる', { fill: C.accent, size: 42 }), t, c1 + 0.3, 1060, 180);
      b += pop(kinG(t, { w: 280, h: 124, mouth: 'open' }), t, c1 + 0.2, 360, 400);
      const cut = prog(t, cueF(1, 0.45), 2.2);
      for (let i = 0; i < 10; i++) {
        const ck = clamp(cut * 10 - i), x = 620 + i * 66 + ck * (i - 2) * 9, y = 400 + ck * Math.sin(i * 2.4) * 46;
        if (i < 9 && ck <= 0) b += g(`<line x1="${x}" y1="400" x2="${x + 66}" y2="400" stroke="${NT.nebaD}" stroke-width="14"/>`, { o: prog(t, c1 + 0.5 + i * 0.08, 0.2) });
        b += pop(beadG(27), t, c1 + 0.5 + i * 0.08, x, y);
      }
      b += pop(text(0, 0, 'バラバラ', { size: 50, w: 900, fill: C.redUi }), t, cueF(1, 0.62), 1570, 400);
      // C 10ばい
      if (t > c2 - 0.1) {
        const k1 = eo(prog(t, c2 + 0.5, 0.6)), k2 = eo(prog(t, cueF(2, 0.45), 1.6));
        b += g(text(790, 600, 'ふつうの きん', { size: 40, w: 900, anchor: 'end' }) + `<rect x="820" y="570" width="${f1(86 * k1)}" height="60" rx="18" fill="${NT.nebaD}"/>`, { o: prog(t, c2 + 0.3, 0.3) });
        b += g(text(790, 720, 'ぶんかいの どうぐを こわした きん', { size: 40, w: 900, anchor: 'end' }) + `<rect x="820" y="690" width="${f1(Math.max(36, 860 * k2))}" height="60" rx="18" fill="${NT.nebaD}"/>`, { o: prog(t, cueF(2, 0.15), 0.3) });
        b += pop(badge('およそ 10ばい たまった', { fill: C.redUi, size: 50, pad: 40 }), t, cueF(2, 0.72), 1400, 600);
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. こつぶほど ネバネバが おおい
const SB = Array.from({ length: 12 }, (_, i) => [(i % 4 - 1.5) * 118, (Math.floor(i / 4) - 1) * 104, rnd(i, 51) * 180]);
const LB = [[-120, -40, 10], [110, -56, 150], [0, 80, 80]];
SCENES.push({
  id: 'small',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), LX = 500, RX = 1400, Y = 480;
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('おおつぶ', { fill: NT.beanD, size: 50 }), t, c0 + 0.3, LX, 215) + pop(badge('こつぶ', { fill: NT.beanD, size: 50 }), t, c0 + 0.7, RX, 215);
      const hl = win(t, c1 + 1.2, c2 + 0.3, 0.4), nb = prog(t, c2 + 0.4, 0.1);
      const draw = (list, cx, s, n) => {
        let o = '';
        list.forEach(([x, y, r], i) => {
          if (nb > 0) for (let j = 0; j < n; j++) { const an = j / n * Math.PI * 2 + i, k = eo(prog(t, c2 + 0.5 + i * 0.07 + j * 0.1, 0.9)); o += nthread(wavePts(cx + x + Math.cos(an) * 30 * s, Y + y + Math.sin(an) * 24 * s, cx + x + Math.cos(an) * 84 * s, Y + y + Math.sin(an) * 66 * s, 8, 1, t * 3 + j + i, 'free', 14), 5, k); }
        });
        list.forEach(([x, y, r], i) => {
          o += pop(beanG(s, r), t, c0 + 0.3 + (cx > 960 ? 0.4 : 0) + i * 0.06, cx + x, Y + y);
          if (hl > 0) o += g(`<ellipse rx="${f1(60 * s)}" ry="${f1(46 * s)}" fill="none" stroke="${NT.sig}" stroke-width="7" stroke-dasharray="14 9" stroke-dashoffset="${f1(-t * 30)}"/>`, { x: cx + x, y: Y + y, r, o: hl });
        });
        return o;
      };
      a += draw(LB, LX, 2.0, 3) + draw(SB, RX, 0.86, 5);
      a += pop(g(`<circle r="66" fill="#fff" filter="url(#shadow)"/>` + text(0, -2, '＝', { size: 76, w: 900, fill: C.ochre }), {}), t, c1 + 0.2, 950, Y) + pop(lab(0, 0, 'おなじ おもさ', 1, { size: 42, col: C.ochre }), t, c1 + 0.4, 950, Y + 110);
      a += pop(lab(0, 0, 'まめの ひょうめんが ひろい', 1, { size: 42, col: NT.sig }), t, cueF(1, 0.55), RX, 760, { end: c2 + 0.3 });
      a += pop(badge('ネバネバが おおい', { fill: C.accent, size: 50, pad: 40 }), t, cueF(2, 0.4), RX, 765);
      out += g(a, { o: aO });
    }
    // れいぞうこで ほぞん
    const bO = prog(t, c3 - 0.1, 0.4);
    if (bO > 0) {
      let b = `<rect x="240" y="600" width="660" height="26" rx="10" fill="#c9a877"/><rect x="270" y="626" width="20" height="120" fill="#b8955f"/><rect x="850" y="626" width="20" height="120" fill="#b8955f"/>`;
      const mvk = eio(prog(t, cueF(3, 0.62), 1.4)), px = lerp(570, 1370, mvk), py = lerp(498, 560, mvk), ps = lerp(1, 0.62, mvk);
      b += pop(lab(0, 0, 'おみせに ならんでからも…', 1, { size: 42, col: C.ochre }), t, c3 + 0.3, 570, 250);
      b += g(fridgeG() + g(snowG(46), { x: -20, y: -175 }), { x: 1370, y: 500 });
      b += g(packG(), { x: px, y: py, s: ps });
      [[-70, -150, 0], [60, -170, 1], [150, -110, 2]].forEach(([dx, dy, i]) => { b += pop(g(kinG(t, { w: 104, h: 48, seed: i }), { r: -12 + i * 12, y: Math.sin(t * 5 + i * 2) * 6 }), t, c3 + 0.6 + i * 0.2, 570 + dx, 498 + dy, { end: cueF(3, 0.62) + 0.3 }); });
      b += pop(lab(0, 0, 'まだ はたらいて いる', 1, { size: 42, col: NT.kinD }), t, cueF(3, 0.3), 570, 695, { end: cueF(3, 0.62) + 0.3 });
      b += pop(g(arrowR(150), {}), t, cueF(3, 0.55), 1010, 500);
      b += pop(badge('れいぞうこで ほぞん', { fill: C.blueUi, size: 50, pad: 40 }), t, cueF(3, 0.7), 1370, 165);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 0, [['なっとうきんが ネバネバを つくる', C.accent], ['ながい くさりが からみあう', NT.beanD]], { chipSize: 42 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [`<circle r="58" fill="#f8ecd0"/>` + g(beanG(0.5, 20), { x: -14, y: 22 }) + nthread(wavePts(-10, 6, 30, -44, 6, 1, 0), 5), 'なっとうを はしで かきまぜて、', C.ink, c1, 'いとが どれくらい のびるか みる'],
        [`<circle r="58" fill="#f8ecd0"/>` + g(beanG(0.62, 10), { x: -18, y: -4 }) + g(beanG(0.3, 60), { x: 28, y: -14 }) + g(beanG(0.3, 130), { x: 30, y: 20 }), 'おおつぶと こつぶの なっとうが あれば、', C.ink, c2, 'ネバネバの ちがいを くらべる'],
        [warnIcon(0.95), 'だいずアレルギーの ある ひとは たべない', C.red, c3, ''],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1230, 54, 900), sub ? fit(sub, 1230, 54, 900) : 99)));
      const ys = [340, 510, 680];
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -34 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 36, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, ys[i]);
      });
      b += kidShow('K', t, 1730, 560, { s: 0.6, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'なっとうは、どうして ネバネバ するの？'); } });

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
