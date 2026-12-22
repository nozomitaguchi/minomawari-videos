// みのまわり図鑑 動画「ひまわりは、ずっとお日さまのほうを向いているの？」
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
const TOPIC = 'ひまわりの むき';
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
// みのまわり図鑑 動画「ひまわりは、ずっとお日さまのほうを向いているの？」
// 絵のきまり：画面の左が ひがし、右が にし（お日さまは左から出て右へしずむ）。ぜんぶの場面でそろえる。

const SF = { petal: '#f9c930', petalD: '#e3a31c', disc: '#7a5530', discD: '#5b3d20', stem: '#62a64d', stemD: '#3f7a33', leaf: '#6cb356', east: '#d9642a', west: '#35657f', warm: '#ff7e3a' };

// ---------- 小さな絵 ----------
// はな（まんなかが 0,0）。bloom：0＝つぼみに ちかい わかい はな、1＝さききった はな
function headG(bloom = 1, eyes = true) {
  const R = lerp(44, 62, bloom), PL = lerp(26, 64, bloom), n = 18; let o = '';
  for (let i = 0; i < n; i++) o += `<ellipse cx="0" cy="${f1(-(R + PL * 0.42))}" rx="${f1(11 + 4 * bloom)}" ry="${f1(PL * 0.62)}" fill="${bloom < 0.5 ? mix('#cfd65a', SF.petal, bloom * 2) : SF.petal}" stroke="${SF.petalD}" stroke-width="3" transform="rotate(${i * 20})"/>`;
  o += `<circle r="${f1(R)}" fill="${bloom < 0.5 ? mix('#7f9a45', SF.disc, bloom * 2) : SF.disc}" stroke="${SF.discD}" stroke-width="4"/>`;
  if (eyes) o += `<circle cx="${f1(-R * 0.32)}" cy="${f1(-R * 0.1)}" r="${f1(R * 0.11)}" fill="#fff8e6"/><circle cx="${f1(R * 0.32)}" cy="${f1(-R * 0.1)}" r="${f1(R * 0.11)}" fill="#fff8e6"/><path d="M ${f1(-R * 0.3)} ${f1(R * 0.26)} Q 0 ${f1(R * 0.56)} ${f1(R * 0.3)} ${f1(R * 0.26)}" fill="none" stroke="#fff8e6" stroke-width="${f1(R * 0.09)}" stroke-linecap="round"/>`;
  return o;
}
// よこを むいた はな。face：-1＝ひだり（ひがし）… 0＝しょうめん … 1＝みぎ（にし）
function headSide(face, bloom = 1, eyes = true) {
  const a = Math.abs(face), sg = Math.sign(face), R = lerp(44, 62, bloom);
  let o = a > 0.15 ? `<ellipse cx="${f1(-sg * R * 0.5 * a)}" cy="0" rx="${f1(R * 0.62)}" ry="${f1(R * 1.02)}" fill="${SF.stemD}"/>` : '';
  return o + `<g transform="translate(${f1(sg * R * 0.22 * a)} 0) scale(${f1(lerp(1, 0.46, a))} 1)">${headG(bloom, eyes)}</g>`;
}
const leafG = (dir = 1, s = 1) => `<path d="M 0 0 C ${30 * dir * s} ${-52 * s} ${104 * dir * s} ${-50 * s} ${134 * dir * s} ${-8 * s} C ${100 * dir * s} ${24 * s} ${40 * dir * s} ${26 * s} 0 0 Z" fill="${SF.leaf}" stroke="${SF.stemD}" stroke-width="4" stroke-linejoin="round"/>`;
// ひまわり 1ぽん（ねもとが 0,0）
function sunflower({ face = 0, H = 330, bloom = 1, eyes = true } = {}) {
  const tx = face * 34, ty = -H;
  let o = `<path d="M 0 0 Q ${f1(-face * 26)} ${f1(-H * 0.5)} ${f1(tx)} ${f1(ty)}" fill="none" stroke="${SF.stemD}" stroke-width="24" stroke-linecap="round"/><path d="M 0 0 Q ${f1(-face * 26)} ${f1(-H * 0.5)} ${f1(tx)} ${f1(ty)}" fill="none" stroke="${SF.stem}" stroke-width="15" stroke-linecap="round"/>`;
  o += g(leafG(-1), { x: -face * 10, y: -H * 0.3 }) + g(leafG(1), { x: -face * 12, y: -H * 0.52 });
  return o + g(headSide(face, bloom, eyes), { x: tx, y: ty, r: face * 9 });
}
const skyBg = (id, nk = 0, dawn = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#7fc4ef', '#141d33', nk)}"/><stop offset="1" stop-color="${mix('#e3f4fc', '#33426c', nk)}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>` +
  (nk > 0.05 ? g(stars(5, 50), { o: nk }) : '') + (dawn > 0 ? `<ellipse cx="0" cy="800" rx="900" ry="430" fill="#ffb37a" opacity="${f1(0.6 * dawn)}" filter="url(#glow)"/>` : '');
const ground = (nk = 0) => `<path d="M 0 800 Q 480 760 960 800 T 1920 790 L 1920 1080 L 0 1080 Z" fill="${mix('#8fcf7e', '#3c5a4a', nk)}"/><path d="M 0 846 Q 600 822 1200 852 T 1920 842 L 1920 1080 L 0 1080 Z" fill="${mix('#b98a55', '#55473a', nk)}"/>`;
const moonG = (r = 52) => `<circle r="${r * 2}" fill="#fdf3c4" opacity="0.25" filter="url(#glow)"/><circle r="${r}" fill="#fdf3c4"/><circle cx="${-r * 0.3}" cy="${-r * 0.2}" r="${r * 0.16}" fill="#eadf9f"/><circle cx="${r * 0.3}" cy="${r * 0.3}" r="${r * 0.22}" fill="#eadf9f"/>`;
const sign = (x, y, str, col) => `<rect x="${x - 8}" y="${y - 80}" width="16" height="90" fill="#8a6a45"/>` + g(`<rect x="-100" y="-38" width="200" height="76" rx="14" fill="#fff8e6" stroke="#8a6a45" stroke-width="6"/>` + ctext(0, 2, str, { size: 42, w: 900, fill: col }), { x, y: y - 110 });
const signs = y => sign(130, y, 'ひがし', SF.east) + sign(1790, y, 'にし', SF.west);
const sunPos = sp => [lerp(150, 1770, sp), 740 - Math.sin(clamp(sp) * Math.PI) * 560];
// みぎを むいた ハチ
const beeG = (t, i = 0) => { const fl = 0.5 + 0.5 * Math.sin(t * 40 + i); return `<ellipse cx="-4" cy="-22" rx="14" ry="${f1(8 + 10 * fl)}" fill="#e6f4fb" opacity="0.9" stroke="#9cc4dc" stroke-width="2"/><ellipse cx="0" cy="0" rx="26" ry="18" fill="#f6c21c" stroke="#3a2a22" stroke-width="4"/><path d="M -8 -16 L -8 16 M 4 -17 L 4 17" stroke="#3a2a22" stroke-width="7"/><circle cx="17" cy="-4" r="4" fill="#3a2a22"/><path d="M -26 0 L -37 0" stroke="#3a2a22" stroke-width="4" stroke-linecap="round"/>`; };
// とんで きて、はなの そばで とまる ハチ（すすむ ほうに あたまを むける）
function beeFly(t, st, from, to, i) {
  const k = eo(prog(t, st, 1.7)); if (t < st) return '';
  const x = lerp(from[0], to[0], k) + Math.sin(t * 3 + i) * 8 * k, y = lerp(from[1], to[1], k) + Math.sin(t * 4.3 + i * 2) * 10, dir = to[0] >= from[0] ? 1 : -1;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${dir} 1)">${beeG(t, i)}</g>`;
}
const droneG = t => `<path d="M 0 30 L -150 330 L 150 330 Z" fill="#fff6c9" opacity="0.35"/><line x1="-74" y1="-14" x2="74" y2="-14" stroke="#4a5158" stroke-width="9" stroke-linecap="round"/>` + [-74, 74].map(x => `<rect x="${x - 4}" y="-30" width="8" height="16" fill="#4a5158"/><ellipse cx="${x}" cy="-32" rx="${f1(14 + 34 * Math.abs(Math.sin(t * 31 + x)))}" ry="5" fill="#8f9aa3"/>`).join('') + `<rect x="-42" y="-18" width="84" height="36" rx="13" fill="#eef3f6" stroke="#4a5158" stroke-width="5"/><circle cx="0" cy="27" r="14" fill="#33383d"/><circle cx="0" cy="29" r="6" fill="#7fc4ee"/>`;
const cloudG = (s = 1, col = '#fff') => `<g transform="scale(${s})"><ellipse cx="0" cy="0" rx="120" ry="44" fill="${col}"/><circle cx="-46" cy="-24" r="46" fill="${col}"/><circle cx="20" cy="-40" r="58" fill="${col}"/><circle cx="72" cy="-14" r="38" fill="${col}"/></g>`;
const timeBadge = (str, nk) => g(badge(str, { fill: nk > 0.5 ? '#fdf3c4' : C.ochre, color: nk > 0.5 ? C.ink : '#fff', size: 46, pad: 40 }), { x: 1700, y: 80 });
// むきを しめす やじるし（dir：-1 ひだり＝ひがしへ、1 みぎ＝にしへ）
const turnBadge = (str, dir, col) => badge(str, { fill: col, size: 44 }) + g(arrowR(90, col), { x: dir * (tw(str, 44, 700) / 2 + 100), s: 1, r: dir < 0 ? 180 : 0 });

const OPTS = [['①', 'みんな、ひがしを むいて いる'], ['②', 'みんな、にしを むいて いる'], ['③', 'ずっと、おひさまを おいかけて いる']];

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = skyBg('skh') + g(cloudG(0.9), { x: 420 + t * 8, y: 250, o: 0.9 }) + g(cloudG(0.6), { x: 1500 - t * 6, y: 330, o: 0.8 });
    const sp = lerp(0.14, 0.88, eio(prog(t, c1 + 0.2, cueE(1) - c1 + 1.5))), [sx, sy] = sunPos(sp);
    if (t > c1) { let d = ''; for (let i = 0; i <= 24; i++) { const [x, y] = sunPos(0.14 + 0.74 * i / 24); d += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#fff" opacity="${0.75 * prog(t, c1 + i * 0.05, 0.3)}"/>`; } out += d; }
    out += sunDisc(sx, sy, 62, 0) + ground();
    [900, 1140, 1380].forEach((x, i) => { out += pop(g(sunflower({ face: 0, H: 350 }), { r: Math.sin(t * 1.3 + i) * 1.5, s: 0.85 }), t, 0.2 + i * 0.15, x, 842); });
    out += pop(lab(0, 0, 'おひさまを おいかけて まわる？', 1, { size: 46, col: SF.east }), t, cueF(1, 0.4), 1140, 360, { end: cueE(3) + 0.3 });
    out += kidShow('S', t, 200, 862, { s: 0.62, start: 0.3, n: 0, look: [8, -6] });
    out += kidShow('B', t, 1760, 862, { s: 0.58, start: 0.5, n: 1, look: [-8, -6], bubble: false });
    const icon = g(sunDisc(0, 0, 50, 0), { x: -150, y: -10 }) + g(arrowR(90), { x: -20, r: 180 }) + g(headG(1), { x: 130, s: 0.62 });
    out += titleCard(t, cueE(3) + 0.6, ['ひまわりは、ずっと', 120], [`<tspan fill="${SF.east}">お日さま</tspan>を 向いているの？`, 110], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'さいた ひまわりの むきは？', OPTS, 'S'); } });

// 3. そだって いる あいだは、おひさまを おう。よるの うちに もどる
SCENES.push({
  id: 'track',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c2 = cue(2), e2 = cueE(2), c3 = cue(3);
    const nk = eio(prog(t, c2 - 0.6, 1.4)) * (1 - 0.35 * prog(t, c3 + 0.3, 2.5)), dawn = prog(t, c3 + 0.3, 2.5);
    const sp = t < c2 - 0.8 ? lerp(0.1, 0.9, eio(prog(t, c1 + 0.3, e1 - c1 - 0.3))) : lerp(0.9, 1.12, prog(t, c2 - 0.8, 1.2)), [sx, sy] = sunPos(sp);
    const face = t < c2 ? lerp(-1, 1, eio(prog(t, c1 + 0.3, e1 - c1 - 0.3))) : lerp(1, -1, eio(prog(t, c2 + 0.8, e2 - c2 - 0.6)));
    let out = skyBg('skt', nk, dawn);
    if (sp <= 1.0) out += `<circle cx="${f1(sx)}" cy="${f1(sy + (sp > 1 ? (sp - 1) * 900 : 0))}" r="62" fill="#fff3b8" opacity="0.4" filter="url(#glow)"/>` + sunDisc(sx, sy, 62, sp > 0.75 ? (sp - 0.75) * 3 : 0);
    out += g(moonG(), { x: 1380, y: 210, o: prog(t, c2 + 0.2, 0.8) * (1 - dawn * 0.5) });
    out += ground(nk) + signs(842);
    [[520, 0.78], [1400, 0.78], [960, 1.15]].forEach(([x, s], i) => { out += g(sunflower({ face, H: 330, bloom: 0.25, eyes: false }), { x, y: 842, s, o: prog(t, 0.1 + i * 0.1, 0.3) }); });
    out += tag(1010, 500, 1380, 590, 'まだ そだって いる', win(t, 0.6, c1 - 0.1, 0.3), { col: SF.stemD, size: 42 });
    out += pop(g(turnBadge('ひがしを むいて いる', -1, SF.east), {}), t, cueF(0, 0.45), 1010, 300, { end: c1 + 0.2 });
    out += pop(g(turnBadge('おひさまを おって、にしへ', 1, SF.west), {}), t, cueF(1, 0.25), 900, 300, { end: c2 - 0.6 });
    out += pop(g(turnBadge('よるの うちに、ひがしへ もどる', -1, SF.east), {}), t, c2 + 0.8, 1040, 330, { end: c3 });
    out += pop(lab(0, 0, 'もう ひがしを むいて いる', 1, { size: 46, col: SF.east }), t, cueF(3, 0.25), 960, 300);
    out += timeBadge(t < c1 + 0.3 ? 'あさ' : t < c2 - 0.6 ? (sp < 0.66 ? 'ひる' : 'ゆうがた') : t < c3 + 0.3 ? 'よる' : 'よあけまえ', nk);
    out += kidShow('B', t, 1560, 860, { s: 0.5, start: cueE(3) - 1.4, n: 0, side: 'right' });
    return out;
  },
});

// 4. くきの ひがしがわと にしがわが、かわりばんこに のびる
function stemBend(k, L = 430, w = 92, bx = 760, by = 846) {
  const N = 30, Cn = [], Lf = [], Rt = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, th = k * s, x = Math.abs(k) < 1e-3 ? 0 : L * (1 - Math.cos(th)) / k, y = Math.abs(k) < 1e-3 ? -L * s : -L * Math.sin(th) / k, nx = Math.cos(th), ny = Math.sin(th);
    Cn.push([bx + x, by + y]); Lf.push([bx + x - nx * w / 2, by + y - ny * w / 2]); Rt.push([bx + x + nx * w / 2, by + y + ny * w / 2]);
  }
  return { Cn, Lf, Rt, N };
}
const poly = (pts, fill) => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}Z" fill="${fill}"/>`;
SCENES.push({
  id: 'stem',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c2 = cue(2), e2 = cueE(2), c3 = cue(3), c4 = cue(4);
    const ph = Math.max(0, (t - c3 - 0.6) * 0.8);
    const k = t < c2 ? 0.55 * eio(prog(t, c1 + 0.6, e1 - c1 - 1.0)) : t < c3 ? lerp(0.55, -0.5, eio(prog(t, c2 + 0.6, e2 - c2 - 1.0))) : -0.5 * Math.cos(ph);
    const nk = t < c3 ? eio(prog(t, c2 - 0.3, 0.8)) : lerp(1, clamp(0.5 - 0.9 * Math.sin(ph)), prog(t, c3 + 0.6, 0.8));
    const day = t < c3 ? (t > c1 + 0.5 && t < e1 + 0.2 ? 1 : 0) : (Math.sin(ph) > 0.15 ? 1 : 0), night = t < c3 ? (t > c2 + 0.5 && t < e2 + 0.2 ? 1 : 0) : (Math.sin(ph) < -0.15 ? 1 : 0);
    let out = `<rect width="1920" height="1080" fill="${mix('#eaf5fb', '#1f2a44', nk)}"/>` + (nk > 0.05 ? g(stars(9, 40), { o: nk }) : '') + topBadge(nk > 0.5);
    out += `<rect y="846" width="1920" height="234" fill="${mix('#b98a55', '#55473a', nk)}"/>` + signs(846);
    out += nk < 0.5 ? g(sunDisc(0, 0, 56, 0), { x: 1700, y: 230, o: 1 - nk * 2 }) : g(moonG(50), { x: 1700, y: 230, o: nk * 2 - 1 });
    out += timeBadge(nk < 0.5 ? 'ひる' : 'よる', nk);
    const { Cn, Lf, Rt, N } = stemBend(k);
    const eC = day ? '#9be07a' : '#74b85e', wC = night ? '#9be07a' : '#74b85e';
    out += poly(Lf.concat(Cn.slice().reverse()), eC) + poly(Cn.concat(Rt.slice().reverse()), wC) + pline(Lf, 6, SF.stemD) + pline(Rt, 6, SF.stemD) + pline(Cn, 3, SF.stemD, 'stroke-dasharray="10 10"');
    for (let j = 1; j < 8; j++) { const i = Math.round(j * N / 8); out += pline([Lf[i], Cn[i]], 5, SF.stemD) + pline([Cn[i], Rt[i]], 5, SF.stemD); }
    // よく のびる がわの やじるし
    const grow = (edge, sd, on) => { let o = ''; if (on <= 0) return o; for (let j = 0; j < 4; j++) { const f = (t * 0.35 + j / 4) % 1, i = Math.min(N - 1, Math.floor(f * N)), p = edge[i], q = edge[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, nx = Math.cos(k * i / N) * sd * 44, ny = Math.sin(k * i / N) * sd * 44; o += g(`<path d="M -16 -16 L 6 0 L -16 16" fill="none" stroke="${SF.warm}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x: p[0] + nx, y: p[1] + ny, r: a, o: on * Math.min(1, f * 5, (1 - f) * 5) }); } return o; };
    out += grow(Lf, -1, day) + grow(Rt, 1, night);
    const tip = Cn[N], th = k, fc = clamp(k / 0.5, -1, 1);
    out += g(headSide(fc, 0.25, false), { x: tip[0] + Math.sin(th) * 46, y: tip[1] - Math.cos(th) * 46, r: th * 180 / Math.PI * 0.6, s: 1.5 });
    out += pop(g(bigQ(150), {}), t, c0 + 0.5, 1150, 480, { end: c1 });
    out += tag(Lf[12][0] - 6, Lf[12][1], 340, 560, 'ひがしがわ', win(t, c0 + 0.8, c3, 0.3) * (t < c1 || t > e1 + 0.3 ? 1 : 0), { col: SF.east, size: 40 });
    out += tag(Rt[12][0] + 6, Rt[12][1], 1230, 640, 'にしがわ', win(t, c0 + 1.1, c3, 0.3) * (t < c2 ? 1 : 0), { col: SF.west, size: 40 });
    out += pop(lab(0, 0, 'ひがしがわが はやく のびる', 1, { size: 42, col: SF.warm }), t, c1 + 0.5, 340, 560, { end: e1 + 0.3 });
    out += pop(g(turnBadge('にしへ まがる', 1, SF.west), {}), t, cueF(1, 0.62), 1250, 360, { end: c2 - 0.2 });
    out += pop(lab(0, 0, 'にしがわが はやく のびる', 1, { size: 42, col: SF.warm }), t, c2 + 0.5, 1330, 640, { end: c3 });
    out += pop(g(turnBadge('ひがしへ もどる', -1, SF.east), {}), t, cueF(2, 0.6), 420, 360, { end: c3 });
    // からだの なかの とけい
    if (t > c3 - 0.1) {
      const CX = 1330, CY = 500, a = (t - c3) * 60;
      let ck = `<circle r="132" fill="#fff" stroke="${C.ochre}" stroke-width="12" filter="url(#shadow)"/>`;
      for (let i = 0; i < 12; i++) ck += `<line x1="0" y1="-112" x2="0" y2="${i % 3 ? -100 : -90}" stroke="${C.muted}" stroke-width="${i % 3 ? 4 : 7}" transform="rotate(${i * 30})"/>`;
      ck += g(sunDisc(0, 0, 18, 0, { glow: 0.3 }), { x: 0, y: -58 }) + g(moonG(15), { x: 0, y: 60 });
      ck += `<line x1="0" y1="0" x2="0" y2="-84" stroke="${C.ink}" stroke-width="9" stroke-linecap="round" transform="rotate(${f1(a)})"/><circle r="11" fill="${C.ink}"/>`;
      out += pop(ck, t, c3 + 0.3, CX, CY) + pop(lab(0, 0, 'からだの なかの とけい', 1, { size: 44, col: C.ochre }), t, cueF(3, 0.4), CX, 700);
      if (t > c4) {
        for (let i = 0; i < 6; i++) { const f = (t * 0.5 + i / 6) % 1; out += `<circle cx="${f1(lerp(CX - 150, 840, f))}" cy="${f1(lerp(CY + 20, 600, f) + Math.sin(f * 8 + i) * 14)}" r="11" fill="${SF.warm}" opacity="${f1(prog(t, c4 + 0.2, 0.4) * Math.min(1, f * 5, (1 - f) * 5))}"/>`; }
        out += pop(lab(0, 0, 'のびる ための ホルモンに はたらきかける', 1, { size: 38, col: SF.warm }), t, cueF(4, 0.3), 1400, 326);
      }
    }
    return out;
  },
});

// 5. さききると、ひがしを むいて とまる
const FIELD = [].concat(Array.from({ length: 7 }, (_, i) => [340 + i * 140, 770, 0.42]), Array.from({ length: 6 }, (_, i) => [370 + i * 158, 806, 0.56]), Array.from({ length: 5 }, (_, i) => [410 + i * 178, 846, 0.74]));
SCENES.push({
  id: 'stop',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c2 = cue(2), e2 = cueE(2), c3 = cue(3);
    let out = skyBg('sks') + g(cloudG(0.7), { x: 1500 - t * 5, y: 300, o: 0.8 });
    // A 1ぽん：さいて、うごかなく なる
    const aO = 1 - prog(t, c2 - 0.5, 0.4), bO = prog(t, c2 - 0.2, 0.4);
    if (aO > 0) {
      const sp = lerp(0.1, 0.9, prog(t, c0 + 1.2, e1 - c0 - 0.6)), [sx, sy] = sunPos(sp), bl = lerp(0.25, 1, eio(prog(t, 0.4, 2.6)));
      let a = sunDisc(sx, sy, 62, 0) + ground() + signs(842);
      a += g(sunflower({ face: -1, H: lerp(330, 370, bl), bloom: bl, eyes: bl > 0.9 }), { x: 960, y: 842, s: 0.95 });
      a += pop(lab(0, 0, 'さききった ひまわり', 1, { size: 44, col: SF.stemD }), t, cueF(0, 0.2), 1330, 600, { end: c1 });
      a += pop(badge('ひるも うごかない', { fill: C.ochre, size: 46 }), t, cueF(0, 0.62), 1100, 300, { end: c1 });
      a += pop(g(turnBadge('ひがしを むいた まま、とまる', -1, SF.east), {}), t, c1 + 0.3, 900, 300);
      a += timeBadge(sp < 0.33 ? 'あさ' : sp < 0.68 ? 'ひる' : 'ゆうがた', 0);
      out += g(a, { o: aO });
    }
    // B はたけを ドローンで しらべる
    if (bO > 0) {
      let b = ground() + sign(130, 842, 'ひがし', SF.east);
      FIELD.forEach(([x, y, s]) => { b += g(sunflower({ face: -1, H: 340, eyes: s > 0.6 }), { x, y, s }); });
      const dx = lerp(360, 900, eio(prog(t, c2 + 0.4, e2 - c2 - 0.4)));
      b += g(droneG(t), { x: dx, y: 250 + Math.sin(t * 2.2) * 10, o: prog(t, c2, 0.4) });
      b += pop(badge('ハンガリー 2022ねん', { fill: C.ochre, size: 42 }), t, c2 + 0.3, 1480, 190);
      b += pop(lab(0, 0, '2800ぼんの むきを しらべた', 1, { size: 44 }), t, cueF(2, 0.5), 1480, 290);
      b += pop(g(`<path d="M 250 0 L -210 0 M -150 -56 L -230 0 L -150 56" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="M 250 0 L -210 0 M -150 -56 L -230 0 L -150 56" fill="none" stroke="${SF.east}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`, {}), t, c3 + 0.3, 540, 420);
      b += pop(badge('へいきんは、ほぼ まひがし', { fill: SF.east, size: 54, pad: 44 }), t, c3 + 0.5, 1430, 400);
      b += kidShow('K', t, 1390, 860, { s: 0.55, start: cueE(3) - 1.2, n: 0, side: 'right' });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. ひがしむきだと、むしが たくさん くる
SCENES.push({
  id: 'bees',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), EX = 600, WX = 1300, HY = 842 - 350 * 1.05;
    let out = skyBg('skb', 0, 0.8) + sunDisc(170, 470, 66, 0.25) + ground() + signs(842);
    out += timeBadge('あさ', 0);
    // あさの ひかり
    const rk = prog(t, c1 + 0.2, 0.8);
    if (rk > 0) [-40, 0, 40].forEach((d, i) => { out += `<line x1="250" y1="${470 + d * 0.3}" x2="${f1(lerp(250, EX - 130, rk))}" y2="${f1(lerp(470 + d * 0.3, HY + d, rk))}" stroke="#fff3b0" stroke-width="12" stroke-linecap="round" stroke-dasharray="30 18" stroke-dashoffset="${f1(-t * 60)}" opacity="0.9"/>`; });
    const warmE = prog(t, c1 + 0.9, 1.2), warmW = prog(t, cueF(3, 0.45), 1.2);
    [[EX, -1, warmE], [WX, 1, warmW]].forEach(([x, f, wm]) => {
      if (wm > 0) out += `<circle cx="${x + f * 36}" cy="${f1(HY)}" r="${f1(150 + Math.sin(t * 4) * 8)}" fill="${SF.warm}" opacity="${f1(0.42 * wm)}" filter="url(#glow)"/>`;
      out += g(sunflower({ face: f, H: 350 }), { x, y: 842, s: 1.05, o: prog(t, 0.1, 0.3) });
    });
    out += pop(badge('ひがしむき', { fill: SF.east, size: 46 }), t, c0 + 0.3, EX, 190) + pop(badge('にしむき', { fill: SF.west, size: 46 }), t, c1 + 0.2, WX, 190);
    out += pop(bigQ(140), t, c0 + 0.8, 960, 420, { end: c1 });
    out += pop(lab(0, 0, 'あさ はやくから あたたまる', 1, { size: 42, col: SF.warm }), t, c1 + 1.0, EX + 60, 760, { end: c4 - 0.3 });
    // むし
    const EB = [[330, 380], [300, 520], [390, 610], [410, 300], [250, 440]], WB0 = [[1500, 440]], WB = [[1500, 330], [1540, 560], [1470, 650], [1560, 250]];
    EB.forEach((p, i) => { out += beeFly(t, c2 + 0.3 + i * 0.3, [-80 - i * 40, 120 + i * 90], p, i); });
    WB0.forEach((p, i) => { out += beeFly(t, c2 + 0.9, [2000, 180], p, 7); });
    WB.forEach((p, i) => { out += beeFly(t, cueF(3, 0.62) + i * 0.3, [2000 + i * 40, 100 + i * 110], p, 10 + i); });
    out += pop(badge('むしが 5ばい', { fill: SF.east, size: 56, pad: 44 }), t, cueF(2, 0.6), 960, 330, { end: c3 });
    // ヒーター
    if (t > c3 - 0.1) {
      const HX = 1710, HYY = 520;
      let h = `<rect x="-70" y="-90" width="140" height="180" rx="18" fill="#f1ede4" stroke="#8d8577" stroke-width="7"/>` + [-50, -16, 18, 52].map(y => `<rect x="-48" y="${y - 9}" width="96" height="18" rx="9" fill="${SF.warm}"/>`).join('') + `<rect x="-52" y="90" width="20" height="26" fill="#8d8577"/><rect x="32" y="90" width="20" height="26" fill="#8d8577"/>`;
      out += pop(h, t, c3 + 0.3, HX, HYY);
      const hw = prog(t, c3 + 0.8, 0.5);
      for (let i = 0; i < 3; i++) { const f = (t * 0.6 + i / 3) % 1; out += `<path d="M ${f1(HX - 100 - f * 240)} ${HYY - 60 - f * 100} q -24 30 0 60 q 24 30 0 60" fill="none" stroke="${SF.warm}" stroke-width="9" stroke-linecap="round" opacity="${f1(hw * Math.min(1, f * 4, (1 - f) * 4))}"/>`; }
      out += pop(lab(0, 0, 'ヒーターで あたためると…', 1, { size: 40, col: SF.warm }), t, c3 + 0.5, 1390, 770, { end: cueF(3, 0.6) });
      out += pop(lab(0, 0, 'むしが また きた', 1, { size: 44, col: SF.east }), t, cueF(3, 0.7), 1450, 770, { end: c4 - 0.3 });
    }
    // ひかりの けいさん
    const pk = prog(t, c4 - 0.1, 0.5);
    if (pk > 0) {
      let p = `<rect x="-960" y="-470" width="1920" height="1080" fill="${C.paper}" opacity="0.6"/>` + card(1580, 620);
      p += pop(badge('ごごより あさの ほうが はれやすい ところでは…', { fill: C.ochre, size: 40 }), t, c4 + 0.3, 0, -250);
      const mini = (x, am) => {
        let m = `<rect x="-330" y="-150" width="660" height="290" rx="22" fill="${am ? '#bfe3f7' : '#cfd6dc'}"/><rect x="-330" y="96" width="660" height="44" rx="0" fill="#8fcf7e"/>`;
        m += am ? sunDisc(-250, -70, 40, 0, { glow: 0.6 }) + [-26, 0, 26].map(d => `<line x1="-200" y1="${-62 + d * 0.3}" x2="-20" y2="${-10 + d}" stroke="#fff3b0" stroke-width="9" stroke-linecap="round"/>`).join('')
          : sunDisc(250, -70, 40, 0, { glow: 0.2 }) + g(cloudG(0.7, '#f4f6f7'), { x: 230, y: -56 }) + g(cloudG(0.55, '#e3e8eb'), { x: 110, y: -90 });
        m += g(sunflower({ face: -1, H: 300, eyes: false }), { x: 40, y: 120, s: 0.62 });
        m += text(am ? -200 : 200, 180, am ? 'あさ' : 'ごご', { size: 44, w: 900, fill: am ? SF.east : SF.west });
        return g(m, { x });
      };
      p += g(mini(-380, true), { y: -40, o: prog(t, cueF(4, 0.12), 0.4) }) + g(mini(380, false), { y: -40, o: prog(t, cueF(4, 0.25), 0.4) });
      p += g(ctext(0, 222, 'ひがしを むくと、ひかりを いちばん おおく うけられる', { size: 42, w: 900, fill: SF.east }) + ctext(0, 274, '…と いう けいさんも ある', { size: 34, w: 900, fill: C.muted }), { o: prog(t, cueF(4, 0.5), 0.4) });
      out += g(p, { x: 960, y: 470, o: pk });
    }
    return out;
  },
});

// 7. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 0, [['さいた はなは ひがしむき', C.accent], ['おいかけるのは そだつ あいだだけ', C.ochre]], { chipSize: 42 }), { o: aO });
    const bO = prog(t, c2 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c2 - 0.2, 400, 180);
      const items = [
        [`<circle r="58" fill="#e4f3fb"/>` + g(headSide(-1, 1, false), { s: 0.42 }), 'ひまわりばたけで、さいて いる はなが', C.ink, c2, 'どっちを むいて いるか みる'],
        [`<circle r="58" fill="#fdeccf"/>` + sunDisc(0, 0, 26, 0.2, { glow: 0.3 }), 'あさ、おひさまが でて くる ほうと おなじかな', C.ink, c3, ''],
        [warnIcon(0.95), 'おひさまは ちょくせつ みない', C.red, c4, ''],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1230, 54, 900), sub ? fit(sub, 1230, 54, 900) : 99)));
      const ys = [340, 510, 680];
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -34 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 36, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, ys[i]);
      });
      b += kidShow('K', t, 1730, 560, { s: 0.6, start: c2 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'ひまわりは、ずっと おひさまの ほうを むいて いるの？'); } });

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
