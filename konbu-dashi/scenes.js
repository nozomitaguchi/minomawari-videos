// みのまわり図鑑 動画「こんぶは、どうして うみの なかで だしを ださないの？」（こんぶの だし）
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
const TOPIC = 'こんぶの だし';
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
// みのまわり図鑑 動画「こんぶは、どうして うみの なかで だしを ださないの？」（こんぶの だし）
// 出どころ：everyday-trivia trivia/konbu-dashi.md（絵の見本：assets/figures-konbu.js）
// 色の約束：いきた こんぶ＝こげちゃみどり、ほした こんぶ＝くろっぽい、うまみの つぶ＝オレンジ、まく（さいぼうまく）＝みどり、かべ（さいぼうへき）＝ちゃいろ、だし＝うすい きいろ、うみ＝みずいろ

// ---------- こんぶの道具 ----------
const KD = {
  kelp: '#7a6a35', kelpL: '#93834a', kelpD: '#4f431c', dry: '#45443a', dryL: '#6e6c58', dryD: '#2a2922',
  um: '#f29a3c', umD: '#c06a1a', mem: '#2e9a6a', memD: '#1f7550', memIn: '#eaf6ee', wall: '#b0835a', wallIn: '#f6efe0',
  sea0: '#8fd0ea', sea1: '#4a9fd0', sea2: '#2a6ca3', sand: '#ead9b0', sandD: '#d6c08f',
  dashi: '#f4e3a1', dashiD: '#dcc264', water: '#e4f3f8', glass: '#8fb3c6',
  beet: '#9c2f66', beetL: '#ecc6d8', stone: '#cfccc2', stoneD: '#9a988f', sun: '#f6b93a', gray: '#6b6a62',
};
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -30 L 32 26 L -32 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 34, w: 900 }) + `</g>`;
// ギザギザの ふちの ことば（キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x, y, s: Math.max(k, 0.001), o });
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;

// ゆれる こんぶ（ねもと x, y から 上へ のびる。ph を 時間で うごかすと ゆれる。ねもとは うごかない）
function blade(x, y, len, w = 90, sway = 50, ph = 0, col = KD.kelp) {
  const n = 14, L = [], R = [], M = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, yy = y - len * k, cx = x + sway * k * Math.sin(k * 3.2 + ph);
    let ww = w * (0.5 + 0.5 * Math.sin(Math.PI * Math.min(1, k * 1.2))) / 2;
    if (i === 0) ww = w * 0.12; if (i === n) ww *= 0.45;
    L.push([cx - ww, yy]); R.push([cx + ww, yy]); M.push([cx, yy]);
  }
  const P = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
  return `<path d="M ${P(L.concat(R.reverse()))} Z" fill="${col}" stroke="${KD.kelpD}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="M ${P(M.slice(1, n))}" fill="none" stroke="${KD.kelpD}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`;
}
// ほした こんぶ（よこながの いた。まん中が 0,0）
const driedK = (w, h, col = KD.dry, ln = KD.dryD, hi = KD.dryL) =>
  `<path d="M ${-w / 2} ${-h / 2 + 6} q ${w * 0.25} -12 ${w * 0.5} 0 t ${w * 0.5} 0 v ${h - 12} q ${-w * 0.25} 12 ${-w * 0.5} 0 t ${-w * 0.5} 0 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="M ${-w / 2 + 16} ${-h * 0.06} q ${w * 0.3} -9 ${w - 32} 0" fill="none" stroke="${hi}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`;
// うまみの つぶ
const udot = (x, y, r = 14, o = 1) => `<g opacity="${o}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${KD.um}" stroke="${KD.umD}" stroke-width="${(r * 0.22).toFixed(1)}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="#fff" opacity="0.65"/></g>`;
// さいぼう（まん中が 0,0）。そとがわの ちゃいろ＝かべ、うちがわの みどり＝まく。brk: 0=まくが つながって いる → 1=とぎれて いる
function cellK(w, h, { brk = 0, glow = 0, inFill = KD.memIn } = {}) {
  const m = Math.min(w, h) * 0.075, mw = w - 2 * m, mh = h - 2 * m, sw = Math.max(5, Math.min(w, h) * 0.028);
  const R = `x="${-mw / 2}" y="${-mh / 2}" width="${mw}" height="${mh}" rx="${m * 1.2}"`;
  let o = `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${m * 1.7}" fill="${KD.wallIn}" stroke="${KD.wall}" stroke-width="${sw * 1.3}"/>`;
  o += `<rect ${R} fill="${inFill}" opacity="${1 - brk * 0.65}"/>`;
  if (glow > 0) o += `<rect ${R} fill="none" stroke="${KD.mem}" stroke-width="${sw * 3.4}" opacity="${0.4 * glow}" filter="url(#soft)"/>`;
  if (brk < 1) o += `<rect ${R} fill="none" stroke="${KD.mem}" stroke-width="${sw}" opacity="${1 - brk}"/>`;
  if (brk > 0) o += `<rect ${R} fill="none" stroke="${KD.mem}" stroke-width="${sw}" stroke-dasharray="${sw * 3.6} ${sw * 4.4}" stroke-linecap="round" opacity="${brk}"/>`;
  return o;
}
// はねかえる うごき（-L/2 〜 L/2 を いったりきたり）
const tri = (p, L) => { const q = ((p + L / 2) % (2 * L) + 2 * L) % (2 * L); return (q < L ? q : 2 * L - q) - L / 2; };
// さいぼうの 中の うまみの つぶ。bounce: まくに あたって はねかえる。leak: 0=ぜんぶ 中 → 1=そとへ とけだす
function cellDots(w, h, t, { n = 8, r = 14, leak = 0, seed = 0, reach = 240, bounce = 0, o = 1 } = {}) {
  const m = Math.min(w, h) * 0.075, iw = w - 2 * m - r * 3.4, ih = h - 2 * m - r * 3.4;
  const cols = Math.ceil(Math.sqrt(n * iw / ih)), rows = Math.ceil(n / cols);
  let out = '';
  for (let i = 0; i < n; i++) {
    const hx = -iw / 2 + (i % cols + 0.5) * iw / cols + (rnd(i, seed + 1) - 0.5) * iw / cols * 0.4;
    const hy = -ih / 2 + (Math.floor(i / cols) + 0.5) * ih / rows + (rnd(i, seed + 2) - 0.5) * ih / rows * 0.4;
    let x, y;
    if (bounce) {
      x = tri(hx + (rnd(i, seed + 7) - 0.5) * 300 * bounce * t + (rnd(i, seed + 7) < 0.5 ? -60 : 60) * bounce * t, iw);
      y = tri(hy + (rnd(i, seed + 8) - 0.5) * 240 * bounce * t + (rnd(i, seed + 8) < 0.5 ? -50 : 50) * bounce * t, ih);
    } else {
      x = hx + Math.sin(t * (1.1 + rnd(i, seed + 3)) + i * 2.3) * 8; y = hy + Math.cos(t * (0.9 + rnd(i, seed + 4)) + i * 1.7) * 8;
    }
    if (leak > 0) {
      // 左右の かべを ぬけて、よこへ ひろがる（上下の ラベルに かさならない ように）
      const k = eio(clamp((leak - (i / n) * 0.55) / 0.45)), a = (i % 2 ? Math.PI : 0) + (rnd(i, seed + 5) - 0.5) * 1.7;
      const tx = Math.cos(a) * (w / 2 + 60 + rnd(i, seed + 6) * reach), ty = Math.sin(a) * (h / 2 - 10 + rnd(i, seed + 9) * 50);
      x = lerp(x, tx + Math.sin(t * 0.8 + i) * 10, k); y = lerp(y, ty + Math.cos(t * 0.7 + i * 2) * 8, k);
    }
    out += udot(x, y, r, o);
  }
  return out;
}
// コップ（そこの まん中が 0,0）。[なかみ（うしろ）, ガラス（まえ）]
function cupK(w, h, liq, lv = 0.8) {
  const ins = w * 0.09, hw = y => w / 2 - ins * (y + h) / h, ly = -h * lv;
  const back = `<path d="M ${-w / 2} ${-h} L ${-hw(0)} 0 L ${hw(0)} 0 L ${w / 2} ${-h} Z" fill="#f2f9fc" opacity="0.7"/>` +
    `<path d="M ${-hw(ly)} ${ly} L ${hw(ly)} ${ly} L ${hw(0)} 0 L ${-hw(0)} 0 Z" fill="${liq}"/>`;
  const front = `<path d="M ${-hw(ly) + 6} ${ly} L ${hw(ly) - 6} ${ly}" stroke="#fff" stroke-width="${Math.max(3, w * 0.014)}" opacity="0.8"/>` +
    `<path d="M ${-w / 2} ${-h} L ${-hw(0)} 0 L ${hw(0)} 0 L ${w / 2} ${-h}" fill="none" stroke="${KD.glass}" stroke-width="${Math.max(6, w * 0.032)}" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M ${-w / 2 + w * 0.1} ${-h * 0.88} L ${-hw(0) + w * 0.075} ${-h * 0.2}" stroke="#fff" stroke-width="${Math.max(5, w * 0.03)}" stroke-linecap="round" opacity="0.75"/>`;
  return [back, front];
}
// さかな（dir=1 で 右むき。あたまが すすむ ほうを むく）
const fishK = (x, y, s = 1, col = '#f6a94a', dir = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s * dir} ${s})"><path d="M -30 0 L -62 -20 L -62 20 Z" fill="${col}"/><ellipse rx="40" ry="20" fill="${col}"/><path d="M -8 -17 Q 4 -36 18 -16 Z" fill="${col}"/><circle cx="20" cy="-5" r="5" fill="${C.ink}"/></g>`;
// うみの なか（1920×1080 ぜんたい）
const KELPS = [[170, 560, 92, 46, 0.0], [410, 700, 104, 60, 1.3], [670, 600, 96, 50, 2.4], [940, 740, 108, 64, 0.7], [1210, 620, 96, 52, 3.1], [1470, 720, 104, 60, 1.9], [1730, 580, 92, 48, 4.0]];
function seaScene(t, id, { kelps = KELPS, floor = 880, fish = [[0, 300, 1, '#f6a94a'], [900, 500, 0.8, '#f4d35e'], [1500, 220, 0.7, '#f28f7c']] } = {}) {
  let o = `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${KD.sea0}"/><stop offset="1" stop-color="${KD.sea1}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id}g)"/>`;
  for (let i = 0; i < 5; i++) { const x = 260 + i * 400 + Math.sin(t * 0.5 + i) * 40; o += `<path d="M ${x} 0 L ${x + 150} 0 L ${x - 250} 1080 L ${x - 480} 1080 Z" fill="#fff" opacity="${0.08 + 0.03 * Math.sin(t * 0.9 + i * 2)}"/>`; }
  fish.forEach(([x0, y, s, col], i) => { o += fishK((x0 + t * (60 + i * 14)) % 2300 - 190, y + Math.sin(t * 1.4 + i * 2) * 14, s, col, 1); });
  for (let i = 0; i < 14; i++) { const y = 900 - ((t * (46 + (i % 4) * 9) + i * 131) % 900); o += `<circle cx="${(120 + i * 133 + Math.sin(t * 1.3 + i) * 12).toFixed(1)}" cy="${y.toFixed(1)}" r="${5 + (i % 3) * 3}" fill="none" stroke="#fff" stroke-width="3" opacity="0.5"/>`; }
  kelps.forEach(([x, len, w, sway, ph]) => { o += blade(x, floor - 8, len, w, sway, t * 1.5 + ph); });
  o += `<path d="M 0 ${floor} Q 480 ${floor - 46} 960 ${floor - 8} T 1920 ${floor - 20} L 1920 1080 L 0 1080 Z" fill="${KD.sand}"/>`;
  for (let i = 0; i < 10; i++) o += `<ellipse cx="${100 + i * 190 + rnd(i, 31) * 60}" cy="${floor + 40 + rnd(i, 32) * 120}" rx="${16 + rnd(i, 33) * 14}" ry="8" fill="${KD.sandD}" opacity="0.7"/>`;
  return o;
}
// とけい（まん中が 0,0）。frac: 1しゅうの うち すすんだ わりあい
function clockK(r, frac) {
  const a = frac * Math.PI * 2, x = Math.sin(a) * r * 0.86, y = -Math.cos(a) * r * 0.86;
  let o = `<circle r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="${r * 0.09}"/>`;
  if (frac > 0.002) o += `<path d="M 0 0 L 0 ${-r * 0.86} A ${r * 0.86} ${r * 0.86} 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)} Z" fill="${KD.um}" opacity="0.55"/>`;
  for (let i = 0; i < 12; i++) { const b = i / 12 * Math.PI * 2; o += `<line x1="${(Math.sin(b) * r * 0.74).toFixed(1)}" y1="${(-Math.cos(b) * r * 0.74).toFixed(1)}" x2="${(Math.sin(b) * r * 0.88).toFixed(1)}" y2="${(-Math.cos(b) * r * 0.88).toFixed(1)}" stroke="${C.ink}" stroke-width="${r * 0.05}" stroke-linecap="round"/>`; }
  o += `<line x1="0" y1="0" x2="${(x * 0.9).toFixed(1)}" y2="${(y * 0.9).toFixed(1)}" stroke="${C.redUi}" stroke-width="${r * 0.08}" stroke-linecap="round"/><circle r="${r * 0.08}" fill="${C.ink}"/>`;
  return o;
}
// はさみ
const scissorsK = (s = 1) => {
  const half = a => `<g transform="rotate(${a})"><rect x="-9" y="-130" width="18" height="150" rx="9" fill="#c3ccd3" stroke="#6f7a83" stroke-width="4"/><circle cx="0" cy="52" r="30" fill="none" stroke="${C.redUi}" stroke-width="15"/></g>`;
  return `<g transform="scale(${s})">${half(-20)}${half(20)}<circle r="8" fill="#6f7a83"/></g>`;
};
// ビーツ（あかい ねの やさい）
const beetK = (s = 1) => `<g transform="scale(${s})"><path d="M -8 -70 Q -56 -150 -34 -196 Q -4 -150 0 -72 Z" fill="#4f9a55"/><path d="M 4 -72 Q 8 -176 44 -206 Q 56 -150 12 -70 Z" fill="#5fae5f"/>
  <path d="M -4 -70 L -16 -150 M 6 -70 L 30 -164" stroke="${KD.beet}" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M 0 -78 C 70 -84 96 -30 80 20 C 64 64 24 84 0 128 C -24 84 -64 64 -80 20 C -96 -30 -70 -84 0 -78 Z" fill="${KD.beet}"/>
  <path d="M -52 -24 Q -34 -54 -4 -58" fill="none" stroke="#fff" stroke-width="9" opacity="0.35" stroke-linecap="round"/></g>`;
// ゆげ・ねつの なみせん
const wavy = (x, y, len, t, col, w = 7, o = 1) => { let d = `M ${x} ${y}`; for (let i = 1; i <= 6; i++) d += ` L ${(x + Math.sin(i * 1.3 + t * 3) * 12).toFixed(1)} ${(y - len * i / 6).toFixed(1)}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`; };

const OPTS = [['①', 'うみの みずが、つめたすぎるから'], ['②', 'こんぶが いきて いて、うまみを しまって いるから'], ['③', 'うみの しおが、だしを けして しまうから']];

// 1. つかみ：うみの なかの こんぶ と、コップの ほした こんぶ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = paperBg();
    const sp = eio(prog(t, cue(1) - 0.7, 1.0)), sc = lerp(1, 870 / 1920, sp);
    // うみ（はじめは 画面いっぱい → 左の わくへ）
    out += `<clipPath id="hkc"><rect width="1920" height="1080" rx="${lerp(0, 70, sp)}"/></clipPath>`;
    out += `<g transform="translate(${lerp(0, 60, sp)} ${lerp(0, 130, sp)}) scale(${sc})"><g clip-path="url(#hkc)">${seaScene(t, 'hk')}</g></g>`;
    out += g(topBadge(), { o: sp });
    if (sp > 0) {
      out += lab(495, 190, 'うみの なか', prog(t, cue(1) + 0.1, 0.3), { col: KD.sea2, size: 40 });
      // コップの みずに ほした こんぶ
      const hz = eo(prog(t, cue(1) + 1.6, 3.2)), dk = eo(prog(t, cue(1) + 0.4, 0.7));
      let c = `<rect x="990" y="130" width="870" height="489" rx="32" fill="#fff3dc"/><path d="M 990 566 H 1860 V 587 Q 1860 619 1828 619 H 1022 Q 990 619 990 587 Z" fill="#e2c08f"/>`;
      const [cb, cf] = cupK(290, 320, mix(KD.water, KD.dashi, hz), 0.8);
      let cup = cb + `<ellipse cx="0" cy="-112" rx="${80 + 40 * hz}" ry="${50 + 34 * hz}" fill="${KD.dashiD}" opacity="${0.5 * hz * (0.85 + 0.15 * Math.sin(t * 2))}" filter="url(#soft)"/>`;
      cup += g(driedK(170, 54), { x: 0, y: lerp(-400, -112, dk), r: -8, o: prog(t, cue(1) + 0.4, 0.15) }) + cf;
      c += g(cup, { x: 1330, y: 585 });
      out += g(c, { o: prog(t, cue(1) - 0.2, 0.4) });
      out += lab(1425, 190, 'ほした こんぶ ＋ みず', prog(t, cue(1) + 0.3, 0.3), { col: C.ochre, size: 40 });
      out += pop(badge('だしが でる', { fill: C.accent, size: 42 }), t, cue(1) + 3.4, 1660, 400);
      out += pop(badge('だしは でない', { fill: KD.gray, size: 42 }), t, cue(3) + 1.6, 495, 560);
    }
    // こどもたち
    out += kidShow('B', t, 740, 850, { s: 0.48, start: cue(2) - 0.6, n: 1, bubble: false, look: [-6, -8] });
    out += kidShow('S', t, 880, 850, { s: 0.48, start: cue(2) - 0.8, n: 0, bubble: false, look: [-6, -8] });
    out += talkBubble('S', 1310, 700, 880 + 46, 850 - 360 * 0.48 + 6, 44);
    out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), t, cue(4) + 0.6, 1180, 735);
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${KD.kelp}">こんぶ</tspan>は、どうして うみの なかで</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.ochre}">だし</tspan>を ださないの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const [ib, ifr] = cupK(150, 170, KD.dashi, 0.8);
      const ic = g(blade(0, 90, 200, 50, 22, t * 1.5) + blade(-70, 90, 150, 42, 18, t * 1.5 + 1.5), { x: -150 }) + text(0, 10, '？', { size: 90, w: 900, fill: C.ochre }) + g(ib + g(driedK(90, 30), { y: -60, r: -8 }) + ifr, { x: 160, y: 90 });
      out += pop(ic, t, t0 + 1.8, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうしてだと おもう？', { size: 72, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // 小さな え：うみの こんぶと「？」
    const ic = `<rect x="-110" y="-130" width="220" height="250" rx="28" fill="${KD.sea0}"/>` + blade(-40, 110, 190, 46, 20, t * 1.5) + blade(40, 110, 150, 40, 16, t * 1.5 + 2) + `<path d="M -110 96 H 110 V 92 Q 110 120 82 120 H -82 Q -110 120 -110 92 Z" fill="${KD.sand}"/>` + text(150, -110, '？', { size: 100, w: 900, fill: C.ochre });
    out += pop(ic, t, cue(0) + 0.6, 1650, 310);
    out += kidShow('B', t, 1740, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 600, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うまみの しょうたいは「グルタミンさん」（1908ねん、いけだ きくなえ）
const potK = t => {
  let o = '';
  for (let i = 0; i < 3; i++) o += wavy(-60 + i * 60, -84, 90, t + i, '#b9c2c9', 8, 0.5 + 0.3 * Math.sin(t * 2 + i));
  o += `<path d="M -150 -30 H -122 M 122 -30 H 150" stroke="#6f7a83" stroke-width="16" stroke-linecap="round"/>`;
  o += `<path d="M -124 -66 H 124 L 110 74 Q 106 94 86 94 H -86 Q -106 94 -110 74 Z" fill="#c9d1d7" stroke="#6f7a83" stroke-width="7" stroke-linejoin="round"/>`;
  o += `<path d="M -112 -50 H 112 L 108 -14 H -108 Z" fill="${KD.dashi}"/>` + g(driedK(120, 22), { x: 10, y: -34, r: 4 });
  for (let i = 0; i < 4; i++) o += `<path d="M ${-66 + i * 44} 134 q -16 -22 0 -40 q 16 18 0 40 Z" fill="${i % 2 ? '#f6b93a' : '#f08a24'}" transform="translate(0 ${Math.sin(t * 9 + i) * 3})"/>`;
  return o;
};
SCENES.push({
  id: 'ikeda',
  draw(t) {
    let out = paperBg() + topBadge();
    const d2 = cueE(2) - cue(2), mv = eio(prog(t, cue(2) - 0.5, 0.9));
    // ほした こんぶ（はじめは まん中に 大きく → 左へ よって たば に なる）
    const kx = lerp(960, 330, mv), ky = lerp(450, 420, mv), ks = lerp(2.3, 1.2, mv);
    let k = '';
    [3, 2, 1].forEach(i => { k += g(driedK(360, 84), { x: (i % 2 ? 12 : -10) * mv, y: -i * 40 * mv + 60 * mv, o: mv }); });
    k += g(driedK(360, 84), { y: 60 * mv });
    // うまみの きらきら
    const gl = win(t, cue(0) + 0.6, cue(2) - 0.6, 0.4);
    for (let i = 0; i < 6; i++) k += g(udot(0, 0, 9), { x: -130 + i * 52, y: (i % 2 ? 14 : -12), o: gl * (0.55 + 0.45 * Math.sin(t * 4 + i * 1.7)) });
    out += pop(g(k, { s: ks }), t, 0.3, kx, ky);
    out += burst(960, 250, 'うまみ', t, cue(0) + 1.5, { col: KD.umD, size: 72, end: cue(1) - 0.1 });
    out += g(text(0, 0, 'こんぶの おいしさの もと', { size: 50, w: 900 }), { x: 960, y: 690, o: win(t, cue(0) + 0.5, cue(1) - 0.1, 0.3) });
    // 1908ねん いけだ きくなえさん
    out += pop(badge('1908ねん', { fill: C.ochre, size: 44 }), t, cue(1) + 0.2, 640, 190);
    out += g(text(0, 0, 'いけだ きくなえさん', { size: 60, w: 900, anchor: 'start' }), { x: 800, y: 192, o: prog(t, cue(1) + 1.0, 0.4) });
    out += g(text(0, 0, 'こんぶから、うまみの しょうたいを みつけた', { size: 48, w: 900 }), { x: 960, y: 690, o: win(t, cue(1) + 2.6, cue(2) - 0.4, 0.3) });
    // 12キロ → にだす → 30グラム
    out += lab(330, 620, 'ほした こんぶ 12キロ', prog(t, cue(2) + 0.3, 0.3), { size: 40 });
    const pS = cue(2) + d2 * 0.34, dS = cue(2) + d2 * 0.62;
    out += g(arrow2(580, 430, 720, 430, C.ochre, 14), { o: prog(t, pS - 0.3, 0.3) });
    out += pop(potK(t), t, pS, 960, 420, { s: 1.25 });
    out += lab(960, 620, 'みずで にだす', prog(t, pS + 0.4, 0.3), { size: 40 });
    out += g(arrow2(1200, 430, 1340, 430, C.ochre, 14), { o: prog(t, dS - 0.3, 0.3) });
    let dish = `<ellipse cx="0" cy="40" rx="150" ry="40" fill="#fff" stroke="#9aa3ab" stroke-width="6"/><ellipse cx="0" cy="34" rx="104" ry="24" fill="#eef1f3"/>`;
    [[-50, 20], [-10, 6], [34, 18], [10, 30], [-30, 36], [56, 34], [-66, 38]].forEach(([x, y], i) => { dish += pop(`<path d="M 0 -20 L 14 0 L 0 20 L -14 0 Z" fill="#fff" stroke="#8d969d" stroke-width="4" stroke-linejoin="round"/>`, t, dS + 0.3 + i * 0.12, x, y); });
    out += pop(dish, t, dS, 1590, 420, { s: 1.25 });
    out += lab(1590, 620, 'うまみの もと 30グラム', prog(t, dS + 0.6, 0.3), { size: 40, col: KD.umD });
    // グルタミンさん
    out += burst(960, 760, '「グルタミンさん」', t, cue(3) + 0.3, { col: KD.umD, size: 64 });
    out += pop(udot(0, 0, 26), t, cue(3) + 0.7, 560, 760) + pop(udot(0, 0, 26), t, cue(3) + 0.85, 1360, 760);
    return out;
  },
});

// 4. こんぶを 大きく して みる：さいぼう（ちいさな へや）と うすい まく
SCENES.push({
  id: 'cell',
  draw(t) {
    let out = paperBg() + topBadge();
    // こんぶ（ひだり）
    out += pop(driedK(520, 150, KD.kelp, KD.kelpD, KD.kelpL), t, 0.2, 350, 470);
    out += lab(250, 330, 'こんぶ', prog(t, 0.5, 0.3), { col: KD.kelpD });
    // ルーペ
    const lk = eio(prog(t, cue(0) + 0.5, 1.0));
    const zk = prog(t, cue(1) - 0.3, 0.5);
    out += g(`<path d="M 448 398 L 780 290 M 448 542 L 780 600" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 12" fill="none"/>`, { o: zk });
    out += g(lensIcon(), { x: lerp(150, 400, lk), y: lerp(760, 470, lk), s: 0.9, o: prog(t, cue(0) + 0.4, 0.3) });
    // 大きく した ところ
    if (zk > 0) {
      let p = `<rect x="780" y="180" width="1020" height="620" rx="36" fill="#fbf6ea" stroke="${C.ink}" stroke-width="5"/>`;
      const gl = t > cue(2) + 2.2 ? 0.6 + 0.4 * Math.sin(t * 5) : 0, dO = prog(t, cue(2) + 0.3, 0.5);
      for (let i = 0; i < 6; i++) {
        const cx = 970 + (i % 3) * 320, cy = 345 + Math.floor(i / 3) * 290, k = back(prog(t, cue(1) + 0.2 + i * 0.22, 0.45));
        p += g(cellK(300, 270, { glow: gl }) + (dO > 0 ? cellDots(300, 270, t, { n: 5, r: 15, seed: i * 3, o: dO }) : ''), { x: cx, y: cy, s: Math.max(k, 0.001), o: prog(t, cue(1) + 0.2 + i * 0.22, 0.2) });
      }
      out += g(p, { o: zk });
      out += pop(badge('さいぼう（ちいさな へや）', { fill: C.blueUi, size: 40 }), t, cue(1) + 1.6, 1290, 140);
      out += tag(840, 640, 590, 700, 'うすい まく', prog(t, cue(2) + 2.0, 0.3), { col: KD.memD });
      out += tag(928, 700, 480, 778, 'グルタミンさん', prog(t, cue(2) + 0.7, 0.3), { col: KD.umD });
    }
    return out;
  },
});

// 5. まくは「とじこめやく」。ビーツの いろも、まくが こわれると そとへ
SCENES.push({
  id: 'beet',
  draw(t) {
    let out = paperBg() + topBadge();
    // A：まくが つぶを とじこめる
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(cellK(680, 470, { glow: 0.6 + 0.4 * Math.sin(t * 4) }) + cellDots(680, 470, t, { n: 10, r: 19, bounce: 1, seed: 4 }), t, 0.2, 960, 500);
      a += pop(badge('まく ＝ とじこめやく', { fill: KD.memD, size: 50, pad: 40 }), t, cue(0) + 1.4, 960, 180);
      a += g(text(0, 0, 'そと', { size: 44, w: 900, fill: C.muted }), { x: 1420, y: 330, o: prog(t, cue(0) + 0.6, 0.3) });
      a += g(text(0, 0, 'そと', { size: 44, w: 900, fill: C.muted }), { x: 500, y: 330, o: prog(t, cue(0) + 0.6, 0.3) });
      out += g(a, { o: aO });
    }
    // B：ビーツ
    const bO = prog(t, cue(1) - 0.3, 0.4);
    if (bO > 0) {
      const d1 = cueE(1) - cue(1);
      let b = pop(beetK(1.25), t, cue(1) - 0.1, 200, 470) + lab(200, 690, 'ビーツ', prog(t, cue(1) + 0.3, 0.3), { col: KD.beet });
      // いきて いる とき
      let A = `<rect x="-290" y="-250" width="580" height="500" rx="30" fill="${KD.water}"/>` + cellK(380, 320, { inFill: KD.beetL, glow: t > cue(1) + d1 * 0.55 ? 0.5 + 0.5 * Math.sin(t * 5) : 0 });
      A += `<ellipse cx="${Math.sin(t * 1.2) * 8}" cy="${Math.cos(t * 1.5) * 6}" rx="${112 + Math.sin(t * 2) * 6}" ry="${86 + Math.cos(t * 2.3) * 5}" fill="${KD.beet}"/>`;
      b += pop(A, t, cue(1) + 0.4, 700, 470);
      b += lab(700, 180, 'まくが はたらく', prog(t, cue(1) + d1 * 0.45, 0.3), { col: KD.memD });
      b += g(text(0, 0, 'いろは なかに いる', { size: 46, w: 900, fill: KD.beet }), { x: 700, y: 772, o: prog(t, cue(1) + d1 * 0.7, 0.3) });
      // ねつで まくが こわれた とき
      const bk = prog(t, cue(2) + 1.0, 1.2), lk = eo(prog(t, cue(2) + 2.0, 3.2));
      let B = `<rect x="-290" y="-250" width="580" height="500" rx="30" fill="${mix(KD.water, KD.beetL, lk)}"/>`;
      for (let i = 0; i < 3; i++) B += wavy(-230 + i * 34, 210, 110, t + i, C.red, 8, bk * (0.5 + 0.4 * Math.sin(t * 3 + i)));
      B += cellK(380, 320, { inFill: KD.beetL, brk: bk });
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.3, f = (lk * 1.4 + i * 0.13) % 1, r = 60 + f * 190; B += `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r * 0.82).toFixed(1)}" r="${20 + f * 16}" fill="${KD.beet}" opacity="${lk > 0 ? 0.5 * (1 - f) * Math.min(1, lk * 4) : 0}"/>`; }
      B += `<ellipse cx="0" cy="0" rx="${lerp(112, 62, lk)}" ry="${lerp(86, 48, lk)}" fill="${KD.beet}" opacity="${lerp(1, 0.75, lk)}"/>`;
      b += g(arrow2(1010, 470, 1100, 470, C.ochre, 14), { o: prog(t, cue(2) - 0.3, 0.3) });
      b += pop(B, t, cue(2) - 0.2, 1450, 470);
      b += lab(1450, 180, 'ねつで まくが こわれる', prog(t, cue(2) + 1.0, 0.3), { col: C.redUi });
      b += g(text(0, 0, 'いろが そとへ でる', { size: 46, w: 900, fill: KD.beet }), { x: 1450, y: 772, o: prog(t, cue(2) + 2.6, 0.3) });
      b += tag(1450, 312, 1450, 264, 'かべは いろを とめない', prog(t, cue(2) + 3.6, 0.3), { col: KD.wall, size: 32 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. うみの なかの こんぶは いきて いる：まくが つぶを とじこめる
SCENES.push({
  id: 'alive',
  draw(t) {
    const KL = [[130, 600, 96, 50, 0], [330, 720, 108, 60, 1.4], [540, 620, 96, 52, 2.6]];
    let out = seaScene(t, 'al', { kelps: KL, fish: [[300, 130, 0.7, '#f4d35e']] }) + topBadge();
    out += pop(badge('いきて いる', { fill: C.accent, size: 52, pad: 40 }), t, cue(0) + 0.9, 330, 180);
    // 大きく して みる
    const zk = prog(t, cue(1) - 0.3, 0.5);
    if (zk > 0) {
      const bx = 330 + 60 * 0.42 * Math.sin(0.42 * 3.2 + t * 1.5 + 1.4), by = 872 - 720 * 0.42;
      out += g(`<path d="M ${bx + 30} ${by - 36} L 710 215 M ${bx + 30} ${by + 36} L 710 685" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" fill="none"/><circle cx="${bx}" cy="${by}" r="46" fill="none" stroke="#fff" stroke-width="8"/>`, { o: zk });
      out += g(cellK(600, 470, { glow: 0.6 + 0.4 * Math.sin(t * 4) }) + cellDots(600, 470, t, { n: 10, r: 18, bounce: 1, seed: 2 }), { x: 1010, y: 450, s: Math.max(back(zk), 0.001), o: zk });
      out += lab(1060, 160, 'こんぶを けんきゅうする だいがくの せんせいの せつめい', prog(t, cue(1) + 0.4, 0.4), { size: 34, col: C.blueUi });
      out += tag(1288, 300, 1570, 250, 'まく（とじこめやく）', prog(t, cue(1) + 3.0, 0.3), { col: KD.memD, size: 38 });
    }
    // おとうと（まるい まどから のぞく）
    const pS = cue(2) - 1.1, px = 1690, py = 650, pr = 150, pk = prog(t, pS, 0.4);
    if (pk > 0) {
      let p = `<clipPath id="alp"><circle cx="${px}" cy="${py}" r="${pr}"/></clipPath><circle cx="${px}" cy="${py}" r="${pr}" fill="${C.paper}"/>`;
      p += `<g clip-path="url(#alp)">${kidShow('B', t, px, py + 165, { s: 0.5, start: cue(2) - 0.8, n: 0, bubble: false, enter: 'rise', look: [-8, -4] })}</g>`;
      p += `<circle cx="${px}" cy="${py}" r="${pr}" fill="none" stroke="#f2c94c" stroke-width="18"/><circle cx="${px}" cy="${py}" r="${pr + 9}" fill="none" stroke="#b8902a" stroke-width="4"/>`;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39; p += `<circle cx="${(px + Math.cos(a) * pr).toFixed(1)}" cy="${(py + Math.sin(a) * pr).toFixed(1)}" r="5" fill="#b8902a"/>`; }
      out += g(p, { o: pk });
      out += talkBubble('B', 1600, 400, px - 6, py + 165 - 370 * 0.5 - 4, 46);
    }
    out += pop(badge('うまみは そとへ でない', { fill: C.accent, size: 46, pad: 40 }), t, cue(3) + 1.6, 1010, 772);
    return out;
  },
});

// 7. とった ひの うちに ほす。ほした こんぶは もう いきて いない
const STONES = Array.from({ length: 150 }, (_, i) => [(i % 25) * 80 + 20 + rnd(i, 41) * 40, 452 + Math.floor(i / 25) * 78 + rnd(i, 42) * 40, 26 + rnd(i, 43) * 16]);
SCENES.push({
  id: 'dry',
  draw(t) {
    const d0 = cueE(0) - cue(0);
    let out = `<rect width="1920" height="1080" fill="#cfeaf8"/><rect y="330" width="1920" height="110" fill="${KD.sea1}"/><rect y="330" width="1920" height="12" fill="${KD.sea0}"/><rect y="430" width="1920" height="650" fill="${KD.sand}"/>`;
    STONES.forEach(([x, y, r]) => { out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="${KD.stone}" stroke="${KD.stoneD}" stroke-width="3"/>`; });
    // おひさま
    let sun = `<circle r="70" fill="${KD.sun}"/>`;
    for (let i = 0; i < 12; i++) sun += `<line x1="0" y1="-92" x2="0" y2="-124" stroke="${KD.sun}" stroke-width="12" stroke-linecap="round" transform="rotate(${i * 30 + t * 8})"/>`;
    out += g(sun, { x: 1640, y: 190 }) + topBadge();
    // こんぶ（とった ときの いろ → かわいた いろ）
    const dk = eo(prog(t, cue(0) + d0 * 0.5, d0 * 0.5 + 1.0));
    const col = mix(KD.kelp, KD.dry, dk), ln = mix(KD.kelpD, KD.dryD, dk), hi = mix(KD.kelpL, KD.dryL, dk);
    [[900, 520, -1.5], [1040, 610, 1.2], [880, 700, -0.8], [1020, 790, 1.5]].forEach(([x, y, r], i) => {
      const k = eo(prog(t, cue(0) + 0.2 + i * 0.35, 0.8));
      out += g(driedK(1280, 66, col, ln, hi), { x: lerp(-800, x, k), y, r });
      for (let j = 0; j < 4; j++) out += wavy(x - 480 + j * 320 + i * 40, y - 40, 60, t + j + i, '#fff', 6, dk < 1 ? prog(t, cue(0) + d0 * 0.5, 0.5) * (1 - dk) * (0.5 + 0.3 * Math.sin(t * 3 + j)) : 0);
    });
    out += lab(360, 180, '7〜9がつに とる', prog(t, cue(0) + d0 * 0.14, 0.3), { size: 44, col: KD.sea2 });
    out += lab(430, 262, 'その ひの うちに ほす', prog(t, cue(0) + d0 * 0.42, 0.3), { size: 44, col: C.ochre });
    out += lab(470, 344, 'いしを しきつめた ほしば', prog(t, cue(0) + d0 * 0.7, 0.3), { size: 44, col: KD.stoneD });
    out += pop(g(`<rect x="-330" y="-56" width="660" height="112" rx="56" fill="#fff" stroke="${KD.gray}" stroke-width="6"/>` + ctext(0, 3, 'もう いきて いない', { size: 56, w: 900, fill: KD.gray })), t, cue(1) + 0.9, 1180, 250);
    return out;
  },
});

// 8. いきて いないと まくが こわれる → みずに いれると うまみが とけだす
SCENES.push({
  id: 'dead',
  draw(t) {
    let out = paperBg() + topBadge();
    const dash = eo(prog(t, cue(3) + 1.0, 4.5));
    out += `<rect x="60" y="130" width="1800" height="690" rx="40" fill="${mix(KD.water, KD.dashi, dash)}" stroke="${KD.glass}" stroke-width="8"/>`;
    out += lab(210, 182, 'みずの なか', prog(t, 0.4, 0.3), { size: 34, col: C.blueUi });
    // ほした こんぶ と 大きく した さいぼう
    out += pop(driedK(400, 120), t, 0.2, 330, 350);
    out += lab(330, 250, 'ほした こんぶ', prog(t, 0.6, 0.3), { size: 36, col: KD.dry });
    out += g(`<path d="M 438 318 L 880 230 M 438 382 L 880 690" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 12" fill="none"/><circle cx="400" cy="350" r="44" fill="none" stroke="${C.ink}" stroke-width="7"/>`, { o: prog(t, 0.5, 0.4) });
    const brk = eio(prog(t, cue(0) + 1.0, 1.8));
    const lk = 0.3 * eo(prog(t, cue(1) + 0.6, 3.0)) + 0.62 * eo(prog(t, cue(3) + 0.3, 4.6));
    out += pop(cellK(600, 460, { brk }), t, 0.5, 1180, 460);
    if (t > 0.9) out += g(cellDots(600, 460, t, { n: 12, r: 18, leak: lk, seed: 1, reach: 230 }), { x: 1180, y: 460, o: prog(t, 0.9, 0.3) });
    // こわれる ところの きらっ
    const ck = prog(t, cue(0) + 1.2, 1.2);
    if (ck > 0 && ck < 1) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 250 + 60 * ck; out += `<path d="M 0 -14 L 5 0 L 0 14 L -5 0 Z" fill="${KD.mem}" opacity="${1 - ck}" transform="translate(${(1180 + Math.cos(a) * r * 1.15).toFixed(1)} ${(460 + Math.sin(a) * r * 0.85).toFixed(1)}) rotate(${i * 45})"/>`; }
    out += pop(badge('まくが こわれる', { fill: C.redUi, size: 46, pad: 38 }), t, cue(0) + 2.2, 1180, 180);
    out += tag(1458, 330, 1660, 250, 'とぎれた まく', prog(t, cue(1) + 0.8, 0.3), { col: KD.memD, size: 36 });
    // カメレオン（ルーペで のぞく）
    // kidShow は 画面の左がわの カメレオンを 左むきに する（helpers.js）。ここでは さいぼう（右）を のぞかせたいので、左右を うらがえして 置き、吹き出しは べつに 出す
    out += `<g transform="translate(600 0) scale(-1 1)">${kidShow('K', t, 300, 800, { s: 0.8, start: cue(2) - 0.9, n: 0, enter: 'pop', bubble: false })}</g>`;
    out += talkBubble('K', 640, 556, 386, 678, 46);
    out += pop(badge('うまみが みずへ とけだす', { fill: KD.umD, size: 46, pad: 38 }), t, cue(3) + 2.6, 1180, 776);
    return out;
  },
});

// 9. みずに つけて おくと、うまみが どんどん とけだす（30ぷんで 4ばい いじょう）
SCENES.push({
  id: 'soak',
  draw(t) {
    let out = paperBg() + topBadge();
    const d0 = cueE(0) - cue(0), k = prog(t, cue(0) + 0.5, d0 + 1.0), ke = eo(k);
    // コップ
    const [cb, cf] = cupK(440, 500, mix(KD.water, KD.dashi, ke), 0.82);
    let cup = cb + `<ellipse cx="0" cy="-170" rx="${130 + 60 * ke}" ry="${70 + 60 * ke}" fill="${KD.dashiD}" opacity="${0.5 * ke}" filter="url(#soft)"/>`;
    for (let i = 0; i < 26; i++) {
      const f = i / 26 * 0.85, a = clamp((k - f) / 0.3);
      if (a <= 0) continue;
      const ang = rnd(i, 51) * Math.PI * 2, r = eo(a) * (60 + rnd(i, 52) * 90);
      const x = (rnd(i, 53) - 0.5) * 180 + Math.cos(ang) * r, y = -170 + Math.sin(ang) * r * 1.2 + Math.sin(t * 1.2 + i) * 5;
      cup += udot(clamp(x, -165, 165), clamp(y, -385, -26), 10, Math.min(1, a * 3));
    }
    cup += g(driedK(230, 70), { y: -170, r: -6 }) + cf;
    out += pop(cup, t, 0.2, 470, 800);
    out += lab(470, 210, 'みずに つけて おく', prog(t, 0.5, 0.3), { size: 42, col: C.blueUi });
    out += pop(clockK(100, k * 0.5), t, cue(0) + 0.2, 850, 330);
    out += g(ctext(0, 0, Math.round(30 * k) + 'ぷん', { size: 64, w: 900, fill: C.redUi }), { x: 850, y: 490, o: prog(t, cue(0) + 0.3, 0.3) });
    // じっけんの けっか
    const cS = cue(1) - 0.2, W = 600;
    let c = card(840, 600);
    c += ctext(0, -236, 'だしの なかの グルタミンさん', { size: 46, w: 900 }) + ctext(0, -178, '（ある じっけんの けっか）', { size: 30, w: 700, fill: C.muted });
    c += text(-360, -104, 'つけずに とった だし', { size: 38, w: 900, anchor: 'start' });
    c += `<rect x="-360" y="-74" width="${W * 646 / 2898 * eo(prog(t, cue(1) + 0.8, 0.8))}" height="56" rx="12" fill="${KD.um}"/>`;
    c += text(-360, 36, '30ぷん つけてから とった だし', { size: 38, w: 900, anchor: 'start' });
    c += `<rect x="-360" y="66" width="${W * eo(prog(t, cue(1) + 2.2, 1.6))}" height="56" rx="12" fill="${KD.umD}"/>`;
    out += pop(c, t, cS, 1400, 480);
    out += burst(1400, 700, '4ばい いじょう！', t, cue(1) + 4.2, { col: C.redUi, size: 56 });
    return out;
  },
});

// 10. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 300);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -112, 'せいかい！', { size: 54, w: 900, fill: C.red }), { x: 430, y: 300, o: ring, s: Math.max(back(ring), 0.001) });
      // くらべ：いきて いる さいぼう と ほした こんぶの さいぼう
      const c1 = 'いきて いる：まくが とじこめる', c2 = 'ほした こんぶ：うまみが とけだす';
      let L = `<rect x="-310" y="-185" width="620" height="370" rx="30" fill="${KD.sea0}"/>` + g(cellK(290, 220) + cellDots(290, 220, t, { n: 6, r: 13, bounce: 0.6, seed: 5 }), { y: -40 }) + lab(0, 130, c1, 1, { size: fit(c1, 540, 36, 900), col: C.accent });
      const lk2 = eo(prog(t, 3.9, 2.2));
      let R = `<rect x="-310" y="-185" width="620" height="370" rx="30" fill="${KD.dashi}"/>` + g(cellK(290, 220, { brk: 1 }) + cellDots(290, 220, t, { n: 6, r: 13, leak: lk2 * 0.9, seed: 3, reach: 70 }), { y: -40 }) + lab(0, 130, c2, 1, { size: fit(c2, 540, 36, 900), col: KD.umD });
      a += pop(L, t, 2.4, 620, 630) + pop(R, t, 3.4, 1300, 630);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const d1 = cueE(1) - cue(1);
      const items = [
        [okIcon(), 'コップを 2つ。こんぶ＋みず と、みずだけ', '（こんぶは おとなが ちいさく きる）', C.ink, cue(1)],
        [okIcon(), '20ぷん おいて、みずの いろを くらべる', '（こんぶの まわりの みずを よく みる）', C.ink, cue(2)],
        [warnIcon(1), 'はさみは おとなが つかう', 'ちいさい こは、かわいた こんぶを くちに いれない', C.red, cue(3)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 46, 900)));
      items.forEach(([icn, s, s2, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }) + (s2 ? text(64, 62, s2, { size: 36, w: 700, anchor: 'start', fill: i === 2 ? C.red : C.muted }) : ''), t, st, 124, 350 + i * 150); });
      // 絵
      let p = card(540, 560, { fill: '#fff' });
      const cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      const cupsO = win(t, cue(1) - 0.2, cue(3) - 0.1, 0.3);
      if (cupsO > 0) {
        const yl = eo(prog(t, cue(2) + 0.6, 4.0));
        const [b1, f1] = cupK(170, 220, KD.water, 0.8), [b2, f2] = cupK(170, 220, mix(KD.water, KD.dashi, yl), 0.8);
        let q = `<line x1="-240" y1="150" x2="240" y2="150" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
        q += g(b1 + f1, { x: -125, y: 148 });
        let rc = b2 + `<ellipse cx="0" cy="-60" rx="62" ry="46" fill="${KD.dashiD}" opacity="${0.5 * yl}" filter="url(#soft)"/>`;
        [[-26, -44, -12], [22, -70, 14], [8, -30, 4]].forEach(([x, y, r], i) => { const kk = eo(prog(t, cue(1) + d1 * 0.42 + i * 0.25, 0.6)); rc += g(driedK(56, 22), { x, y: lerp(-330, y, kk), r, o: prog(t, cue(1) + d1 * 0.42 + i * 0.25, 0.15) }); });
        q += g(rc + f2, { x: 125, y: 148 });
        q += ctext(-125, -112, 'みずだけ', { size: 34, w: 900, fill: C.blueUi }) + ctext(125, -112, 'こんぶ＋みず', { size: 34, w: 900, fill: KD.umD });
        const clO = prog(t, cue(2) - 0.1, 0.3);
        if (clO > 0) q += g(clockK(46, prog(t, cue(2) + 0.6, 4.0) / 3), { x: -60, y: -205, o: clO }) + g(text(0, -203, '20ぷん', { size: 42, w: 900, anchor: 'start', fill: C.redUi }), { o: clO });
        q += t < cue(2) - 0.1 ? cap('コップを 2つ ならべる') : cap('みずの いろを くらべる');
        p += g(q, { o: cupsO });
      }
      const p3 = prog(t, cue(3) - 0.1, 0.3);
      if (p3 > 0) {
        let q = g(scissorsK(1.0), { x: -128, y: -50 }) + ctext(-128, 100, 'おとなが つかう', { size: 28, w: 900, fill: C.red });
        q += g(driedK(150, 50), { x: 130, y: -70, r: -8 }) + cross(130, -70, 0.9, C.red) + ctext(130, 100, 'くちに いれない', { size: 28, w: 900, fill: C.red });
        q += cap('おとなと いっしょに', C.red);
        p += g(q, { o: p3 });
      }
      b += pop(p, t, cue(1) + 0.3, 1590, 500);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 11. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const es = 'くわしくは サイトの「こんぶは、どうして うみの なかで だしを ださないの？」へ';
    out += g(text(0, 0, es, { size: fit(es, 1180, 34), w: 700, fill: '#d9e6dc' }), { x: 1020, y: 772, o: prog(t, 2.0, 0.5) });
    out += g(text(0, 0, '出典は 概要欄に', { size: 28, w: 700, fill: '#d9e6dc' }), { x: 1020, y: 820, o: prog(t, 2.0, 0.5) });
    const es2 = 'はさみは おとなが つかう ／ ちいさい こは、かわいた こんぶを くちに いれない';
    out += g(text(0, 0, es2, { size: fit(es2, 1000, 28), w: 700, fill: '#fff3c4' }), { x: 1040, y: 868, o: prog(t, 2.4, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
