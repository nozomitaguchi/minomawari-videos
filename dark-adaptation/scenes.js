// みのまわり図鑑 動画「暗い部屋に入ると、どうしてだんだん見えてくるの？」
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
const TOPIC = 'くらやみ';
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
  if (who === 'K') sx = Math.abs(sx) * (x > 960 ? -1 : 1);  // カメレオンは画面の内がわを向く（絵は右向き。右半分にいるときは左右を返す）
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
// みのまわり図鑑 動画「くらい へやに はいると、どうして だんだん みえて くるの？」（くらやみ）
// 出どころ：everyday-trivia trivia/eye-dark-adaptation.md（絵の見本：assets/figures-darkadapt.js、メモ：ideas/notes/dark-adaptation.md）
// 色の約束：よる・くらい へや＝こい あお、かんたい・ロドプシン＝むらさき、すいたい＝きいろ、こわれた ロドプシン＝しろ、ひかり＝きいろ

// ---------- くらやみの道具 ----------
const DA = {
  dark: '#0b1124', night: '#141c33', night2: '#1f2a4d', wall: '#f6ead0', floor: '#cfa878', floorD: '#b98f60', wood: '#b98a5a', woodD: '#8f6740',
  door: '#dcbf92', doorD: '#b08f5e', blanket: '#8fc3d9', blanketD: '#6aa3bd', skinA: '#f1cdb0',
  rod: '#8e63d9', rodDk: '#5f3fa8', rodLt: '#e4d8fa', cone: '#f2c230', coneDk: '#b98a06', coneLt: '#fbecb4',
  broke: '#fbfaff', brokeLn: '#b9aede', light: '#ffe27a', lightDk: '#e0a81e', iris: '#8a5a32', irisDk: '#5e3b1e', red: '#e0483a', blue: '#3f7de0', ink2: '#f4efe2',
};
// 行の中の わりあい（0〜1）の時刻。ナレーションの長さが変わっても、ことばに合う
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="11" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="10" fill="${col}" stroke="#fff" stroke-width="3"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
// 2ぎょうの ラベル（なまえ ＋ せつめい）
const lab2 = (x, y, main, sub, o = 1, { col = C.ink } = {}) => {
  if (o <= 0) return '';
  const w = Math.max(tw(main, 46, 900), tw(sub, 30, 900)) + 60;
  return g(`<rect x="${x - w / 2}" y="${y - 56}" width="${w}" height="112" rx="30" fill="#fff" stroke="${col}" stroke-width="5"/>` + ctext(x, y - 18, main, { size: 46, w: 900, fill: col }) + ctext(x, y + 28, sub, { size: 30, w: 900, fill: C.ink }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// ギザギザの ふちの ことば（キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const nightBg = () => `<rect width="1920" height="1080" fill="${DA.night}"/>`;
// まわりを きりぬいた カード（まん中が 0,0）
const clipCard = (id, w, h, inner, { fill = '#fff', stroke = 'none' } = {}) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="${fill}" filter="url(#shadow)"/><clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28"/></clipPath><g clip-path="url(#${id})">${inner}</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="none" stroke="${stroke}" stroke-width="6"/>`;
// ひかりの つぶ
const photon = (x, y, r = 12, o = 1) => o <= 0.01 ? '' : `<g opacity="${clamp(o).toFixed(2)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r * 2.2}" fill="${DA.light}" opacity="0.35" filter="url(#soft)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${DA.light}" stroke="${DA.lightDk}" stroke-width="2.5"/></g>`;
// キャラクターの え と ふきだしを わける（くらい へやでは えだけ くらく する）
function kidParts(who, t, x, y, opt) {
  const body = kidShow(who, t, x, y, { ...opt, bubble: false }), full = kidShow(who, t, x, y, opt);
  return [body, full.startsWith(body) ? full.slice(body.length) : ''];
}

// ---------- くらく する フィルター ----------
//   b: あかるさ（1 = そのまま、0.07 = まっくら）、sat: いろの こさ（1 = そのまま、0 = はいいろ）。くらいほど あおっぽく なる
function dimDef(id, b, sat = 1) {
  const L = [0.3, 0.59, 0.11], T = [lerp(0.75, 1, b), lerp(0.85, 1, b), lerp(1.45, 1, b)], off = [0.03, 0.045, 0.1].map(v => (v * (1 - b)).toFixed(3));
  const row = i => [0, 1, 2].map(j => (b * T[i] * (sat * (i === j ? 1 : 0) + (1 - sat) * L[j])).toFixed(3)).join(' ') + ' 0 ' + off[i];
  return `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="${row(0)}  ${row(1)}  ${row(2)}  0 0 0 1 0"/></filter>`;
}

// ---------- しんしつ（1920×1080 の え）----------
const WIN = { x: 500, y: 180, w: 300, h: 270 }, SWITCH_AT = [1810, 480];
function ceilLamp(x, y0, len, on = 1, s = 1) {
  const y = y0 + len;
  let o = on > 0 ? `<circle cx="${x}" cy="${y + 50 * s}" r="${230 * s}" fill="#fff0a8" opacity="${0.5 * on}" filter="url(#glow)"/>` : '';
  o += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y}" stroke="#5b5a52" stroke-width="${7 * s}"/>`;
  o += `<circle cx="${x}" cy="${y + 62 * s}" r="${34 * s}" fill="${mix('#9aa0ac', '#fff8cc', on)}"/>`;
  o += `<path d="M ${x - 96 * s} ${y + 62 * s} Q ${x - 84 * s} ${y - 6 * s} ${x} ${y - 6 * s} Q ${x + 84 * s} ${y - 6 * s} ${x + 96 * s} ${y + 62 * s} Z" fill="${mix('#7f8796', '#f2c95a', on)}"/>`;
  o += `<rect x="${x - 16 * s}" y="${y - 16 * s}" width="${32 * s}" height="${16 * s}" rx="${5 * s}" fill="#5b5a52"/>`;
  return o;
}
// かべの スイッチ。on で うえが きいろ
function wallSwitch(x, y, on = true, s = 1) {
  return g(`<rect x="-44" y="-62" width="88" height="124" rx="12" fill="#fffdf6" stroke="#cfc4ab" stroke-width="4"/>
    <rect x="-24" y="-40" width="48" height="80" rx="8" fill="#efe8d6" stroke="#cfc4ab" stroke-width="3"/>
    <rect x="-24" y="${on ? -40 : 0}" width="48" height="40" rx="8" fill="${on ? '#f3c64a' : '#9aa3b2'}"/>
    <circle cx="0" cy="${on ? -20 : 20}" r="6" fill="${on ? '#fff7d0' : '#6f7786'}"/>`, { x, y, s });
}
// おとなの て（みぎから のびる。ゆびさきが (x, y)）
function adultHand(x, y, s = 1) {
  return g(`<rect x="214" y="-52" width="900" height="112" rx="40" fill="#5f7fa6"/>
    <rect x="198" y="-58" width="50" height="124" rx="18" fill="#4f6d92"/>
    <path d="M 74 -46 Q 40 -50 34 -18 L 34 30 Q 40 62 82 62 L 214 58 L 214 -48 Z" fill="${DA.skinA}"/>
    <rect x="0" y="-16" width="120" height="32" rx="16" fill="${DA.skinA}"/>
    <path d="M 62 22 Q 92 26 98 42 M 66 38 Q 90 44 94 58" fill="none" stroke="#dcb596" stroke-width="5" stroke-linecap="round"/>`, { x, y, s });
}
// おとなの てが スイッチを おす（tOff の しゅんかんに おす）
function pressHand(t, tOff, x, y, s = 1) {
  const hk = Math.min(eo(prog(t, tOff - 0.9, 0.75)), 1 - eio(prog(t, tOff + 0.45, 0.8)));
  const push = Math.sin(prog(t, tOff - 0.12, 0.3) * Math.PI) * 8;
  return adultHand(x + 26 * s - push + (1 - hk) * 460, y, s);
}
// あかい ボール と あおい つみき（たんすの うえ）
const toyBall = (x, y, r = 36, col = DA.red) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><path d="M ${x - r * 0.55} ${y - r * 0.3} A ${r * 0.62} ${r * 0.62} 0 0 1 ${x - r * 0.1} ${y - r * 0.62}" fill="none" stroke="#fff" stroke-width="${r * 0.16}" stroke-linecap="round" opacity="0.7"/>`;
const toyBlock = (x, y, w = 68, col = DA.blue) => `<rect x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" rx="${w * 0.14}" fill="${col}"/><rect x="${x - w / 2 + w * 0.16}" y="${y - w / 2 + w * 0.16}" width="${w * 0.68}" height="${w * 0.68}" rx="${w * 0.1}" fill="none" stroke="#fff" stroke-width="${w * 0.07}" opacity="0.55"/>`;
function bedroom(lit) {
  const { x, y, w, h } = WIN;
  let o = `<rect width="1920" height="760" fill="${DA.wall}"/><rect y="760" width="1920" height="320" fill="${DA.floor}"/><rect y="744" width="1920" height="20" fill="#e6d3aa"/>`;
  o += [860, 950, 1040].map(yy => `<line x1="0" y1="${yy}" x2="1920" y2="${yy}" stroke="${DA.floorD}" stroke-width="3" opacity="0.5"/>`).join('');
  // ドア
  o += `<rect x="116" y="236" width="268" height="524" rx="6" fill="${DA.doorD}"/><rect x="130" y="250" width="240" height="510" fill="${DA.door}"/>`;
  o += `<rect x="158" y="282" width="184" height="190" rx="8" fill="none" stroke="${DA.doorD}" stroke-width="7"/><rect x="158" y="504" width="184" height="216" rx="8" fill="none" stroke="${DA.doorD}" stroke-width="7"/><circle cx="340" cy="520" r="15" fill="#e9c75a" stroke="#b9952e" stroke-width="4"/>`;
  // まどの わく と カーテン
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fffdf6" stroke="#d5c8ad" stroke-width="6"/><rect x="${x - 16}" y="${y + h - 4}" width="${w + 32}" height="22" rx="8" fill="#fffdf6" stroke="#d5c8ad" stroke-width="4"/>`;
  o += `<rect x="${x - 40}" y="${y - 34}" width="${w + 80}" height="16" rx="8" fill="${DA.woodD}"/><path d="M ${x - 30} ${y - 20} Q ${x + 8} ${y + 140} ${x - 34} ${y + h + 30} L ${x + 34} ${y + h + 30} Q ${x + 56} ${y + 120} ${x + 44} ${y - 20} Z" fill="#e8a39a"/><path d="M ${x + w + 30} ${y - 20} Q ${x + w - 8} ${y + 140} ${x + w + 34} ${y + h + 30} L ${x + w - 34} ${y + h + 30} Q ${x + w - 56} ${y + 120} ${x + w - 44} ${y - 20} Z" fill="#e8a39a"/>`;
  // たんす と、その うえの あかい ボール・あおい つみき
  o += `<rect x="1400" y="440" width="310" height="320" rx="12" fill="${DA.wood}" stroke="${DA.woodD}" stroke-width="6"/>`;
  [0, 1, 2].forEach(i => { const dy = 462 + i * 98; o += `<rect x="1422" y="${dy}" width="266" height="80" rx="8" fill="#c79b6c" stroke="${DA.woodD}" stroke-width="5"/><circle cx="1500" cy="${dy + 40}" r="10" fill="${DA.woodD}"/><circle cx="1610" cy="${dy + 40}" r="10" fill="${DA.woodD}"/>`; });
  o += toyBall(1480, 404) + toyBlock(1600, 406);
  // スイッチ と あかり
  o += wallSwitch(SWITCH_AT[0], SWITCH_AT[1], lit > 0.5, 0.9) + ceilLamp(1060, 0, 90, lit);
  // ベッドの あたまの いた と まくら
  o += `<rect x="590" y="590" width="760" height="230" rx="34" fill="${DA.wood}" stroke="${DA.woodD}" stroke-width="7"/><rect x="640" y="700" width="290" height="110" rx="40" fill="#fffdf6" stroke="#d9cfb8" stroke-width="5"/><rect x="1010" y="700" width="290" height="110" rx="40" fill="#fffdf6" stroke="#d9cfb8" stroke-width="5"/>`;
  return o;
}
// ふとん（こどもの あしを かくす）
function blanket() {
  let o = `<path d="M 580 800 Q 700 762 820 790 Q 960 760 1100 790 Q 1230 764 1360 800 L 1372 978 L 568 978 Z" fill="${DA.blanket}" stroke="${DA.blanketD}" stroke-width="7" stroke-linejoin="round"/>`;
  for (let i = 0; i < 6; i++) o += `<circle cx="${660 + i * 125}" cy="${862 + (i % 2) * 52}" r="17" fill="#fff" opacity="0.55"/>`;
  o += `<rect x="560" y="972" width="820" height="44" rx="14" fill="#fffdf6" stroke="#d9cfb8" stroke-width="5"/>`;
  return o;
}
// まどの そと（よる）。フィルターの そとに かく（くらく しない）
function winGlass(b = 1) {
  const { x, y, w, h } = WIN;
  let s = `<rect x="${x + 16}" y="${y + 16}" width="${w - 32}" height="${h - 32}" fill="#1e2b4d"/>`;
  s += `<path d="M ${x + 196} ${y + 62} a 40 40 0 1 0 36 62 a 32 32 0 1 1 -36 -62 Z" fill="#ffe9a8"/>`;
  [[60, 70], [110, 150], [150, 60], [80, 220], [230, 210], [180, 180]].forEach(([dx, dy], i) => { s += `<circle cx="${x + dx}" cy="${y + dy}" r="${3 + (i % 3)}" fill="#fff" opacity="0.8"/>`; });
  s += `<path d="M ${x + w / 2} ${y + 16} V ${y + h - 16} M ${x + 16} ${y + h / 2} H ${x + w - 16}" stroke="${mix('#2a3555', '#fffdf6', clamp(b))}" stroke-width="10"/>`;
  return s;
}
//   inside: こどもや おとなの て（へやと いっしょに くらく する）
function roomView(id, b, sat = 1, { lit = 0, inside = '' } = {}) {
  return dimDef(id, clamp(b), sat) + `<g filter="url(#${id})">${bedroom(lit)}${inside}${blanket()}</g>` + winGlass(b);
}
// へやを うつした ちいさな カード（まん中が 0,0。w は はば）
const roomCard = (id, w, b, sat = 1) => { const s = w / 1920, h = w * 0.5; return clipCard(id + 'c', w, h, g(roomView(id, b, sat), { x: -w / 2, y: -h / 2 - 60 * s, s }), { stroke: '#6f7fb8' }); };

// ---------- め と さいぼう ----------
// しょうめんから 見た め（まん中が 0,0、はば 660）。p: ひとみの おおきさ 0（2ミリ）〜 1（8ミリ）
function eyeFront(p, { id = 'ef' } = {}) {
  const rI = 150, rP = lerp(25, 100, p), lid = 'M -330 0 Q 0 -250 330 0 Q 0 250 -330 0 Z';
  let s = `<clipPath id="${id}"><path d="${lid}"/></clipPath><path d="${lid}" fill="#fff"/><g clip-path="url(#${id})"><circle r="${rI}" fill="${DA.iris}"/>`;
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; s += `<line x1="${(Math.cos(a) * (rP + 8)).toFixed(1)}" y1="${(Math.sin(a) * (rP + 8)).toFixed(1)}" x2="${(Math.cos(a) * (rI - 12)).toFixed(1)}" y2="${(Math.sin(a) * (rI - 12)).toFixed(1)}" stroke="${i % 2 ? '#a9743f' : DA.irisDk}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`; }
  s += `<circle r="${rI}" fill="none" stroke="${DA.irisDk}" stroke-width="10"/><circle r="${rP.toFixed(1)}" fill="#17110d"/><circle cx="-58" cy="-64" r="24" fill="#fff" opacity="0.9"/><circle cx="44" cy="52" r="10" fill="#fff" opacity="0.6"/></g>`;
  s += `<path d="${lid}" fill="none" stroke="${C.ink}" stroke-width="11" stroke-linejoin="round"/>`;
  [-150, -75, 0, 75, 150].forEach(x => { const y = -125 * (1 - Math.pow(x / 330, 2) * 1.6); s += `<line x1="${x}" y1="${y.toFixed(1)}" x2="${(x * 1.12).toFixed(1)}" y2="${(y - 44).toFixed(1)}" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>`; });
  return s;
}
// よこから 見た め（まん中が 0,0、はんけい 230。ひかりは ひだりから 入る）。ray: ひかりの のびぐあい 0〜1
function eyeSide(ray = 0) {
  const R = 230, rr = R - 32, a = 72 * Math.PI / 180;
  let s = `<path d="M 196 -42 L 330 -70 L 330 34 L 200 52 Z" fill="#f1d9a8" stroke="#c9a86a" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<circle r="${R}" fill="#fdf8f0" stroke="#c9bfae" stroke-width="8"/><circle r="${R - 20}" fill="#fbe3da"/>`;
  s += `<path d="M ${(Math.cos(-a) * rr).toFixed(1)} ${(Math.sin(-a) * rr).toFixed(1)} A ${rr} ${rr} 0 0 1 ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}" fill="none" stroke="#e8884a" stroke-width="22" stroke-linecap="round"/>`;
  s += `<path d="M -196 -120 Q -300 0 -196 120" fill="#cfe8f7" fill-opacity="0.85" stroke="#8fbfe0" stroke-width="7"/>`;
  s += `<rect x="-200" y="-122" width="18" height="76" rx="9" fill="${DA.iris}"/><rect x="-200" y="46" width="18" height="76" rx="9" fill="${DA.iris}"/>`;
  s += `<ellipse cx="-148" cy="0" rx="30" ry="62" fill="#eaf6ff" stroke="#9cc7e6" stroke-width="6"/>`;
  if (ray > 0.01) [-30, 0, 30].forEach(dy => {
    const x = lerp(-470, 190, ray);
    s += `<line x1="-470" y1="${dy}" x2="${Math.min(x, -148)}" y2="${dy}" stroke="${DA.light}" stroke-width="10" stroke-linecap="round"/>`;
    if (x > -148) s += `<line x1="-148" y1="${dy}" x2="${x.toFixed(1)}" y2="${(dy * (1 - (x + 148) / 338)).toFixed(1)}" stroke="${DA.light}" stroke-width="10" stroke-linecap="round"/>`;
  });
  return s;
}
// かんたい（たって いる。あしもとが 0,0、たかさ 360）。k: ロドプシンの こさ、glow: ひかる、dim: くらく
function rodCell(t, { k = 1, glow = 0, seed = 0 } = {}) {
  const col = mix(DA.broke, DA.rod, k);
  let s = glow > 0.01 ? `<rect x="-36" y="-374" width="72" height="220" rx="34" fill="${DA.light}" opacity="${(0.55 * glow).toFixed(2)}" filter="url(#soft)"/>` : '';
  s += `<line x1="0" y1="-30" x2="0" y2="0" stroke="${DA.rodDk}" stroke-width="8" stroke-linecap="round"/><circle cx="0" cy="-2" r="9" fill="${DA.rodDk}"/>`;
  s += `<ellipse cx="0" cy="-58" rx="30" ry="30" fill="${DA.rodLt}" stroke="${DA.rodDk}" stroke-width="5"/><circle cx="0" cy="-58" r="13" fill="${DA.rodDk}" opacity="0.55"/>`;
  s += `<rect x="-24" y="-176" width="48" height="96" rx="20" fill="${DA.rodLt}" stroke="${DA.rodDk}" stroke-width="5"/>`;
  s += `<rect x="-22" y="-360" width="44" height="190" rx="20" fill="${col}" stroke="${DA.rodDk}" stroke-width="5"/>`;
  for (let i = 0; i < 6; i++) s += `<line x1="-14" y1="${-332 + i * 26}" x2="14" y2="${-332 + i * 26}" stroke="${DA.rodDk}" stroke-width="3" opacity="0.35"/>`;
  return s;
}
// すいたい（たって いる。あしもとが 0,0、たかさ 280）。on: はたらいて いる（0 で はいいろ）
function coneCell(t, { on = 1 } = {}) {
  const col = mix('#9aa0ac', DA.cone, on), lt = mix('#d5d8de', DA.coneLt, on), dk = mix('#6d7179', DA.coneDk, on);
  let s = `<line x1="0" y1="-30" x2="0" y2="0" stroke="${dk}" stroke-width="8" stroke-linecap="round"/><circle cx="0" cy="-2" r="9" fill="${dk}"/>`;
  s += `<ellipse cx="0" cy="-58" rx="32" ry="30" fill="${lt}" stroke="${dk}" stroke-width="5"/><circle cx="0" cy="-58" r="13" fill="${dk}" opacity="0.55"/>`;
  s += `<path d="M -30 -92 Q -38 -150 -20 -186 L 20 -186 Q 38 -150 30 -92 Q 0 -76 -30 -92 Z" fill="${lt}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M -19 -184 L -6 -270 Q 0 -282 6 -270 L 19 -184 Z" fill="${col}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/>`;
  return s;
}
// おおきな かんたい（ロドプシンの つぶが ならぶ）。まん中 x=960、うえ 130〜した 800
const RDOT = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) RDOT.push([885 + c * 50, 182 + r * 46]);
const RRANK = (() => { const ord = RDOT.map((_, i) => i).sort((a, b) => rnd(a, 71) - rnd(b, 71)), rk = []; ord.forEach((i, r) => { rk[i] = r / RDOT.length; }); return rk; })();
const RORD = RDOT.map((_, i) => i).sort((a, b) => RRANK[a] - RRANK[b]);   // こわれる じゅん（さいしょに こわれる ものが 0ばん）
const dotBroken = (i, broken) => clamp((broken - RRANK[i]) * RDOT.length);
//   broken: こわれた わりあい（0〜1）
function bigRod(t, broken, { mouth = 'smile', eyes = 'open' } = {}) {
  let s = `<rect x="938" y="780" width="44" height="320" fill="${DA.rodLt}" stroke="${DA.rodDk}" stroke-width="7"/>`;
  s += `<rect x="866" y="612" width="188" height="190" rx="64" fill="${DA.rodLt}" stroke="${DA.rodDk}" stroke-width="8"/>`;
  s += `<rect x="850" y="130" width="220" height="474" rx="70" fill="#efe6fc" stroke="${DA.rodDk}" stroke-width="8"/>`;
  RDOT.forEach(([x, y], i) => {
    const k = dotBroken(i, broken);
    s += `<circle cx="${x}" cy="${y}" r="17" fill="${mix(DA.rod, DA.broke, k)}" stroke="${mix(DA.rodDk, DA.brokeLn, k)}" stroke-width="3.5"/>`;
    if (k > 0.02 && k < 0.98) s += `<circle cx="${x}" cy="${y}" r="${(17 + 16 * k).toFixed(1)}" fill="none" stroke="${DA.light}" stroke-width="4" opacity="${(1 - k).toFixed(2)}"/>`;
  });
  s += `<g transform="translate(960 700) scale(0.9)">${chEyes(0, 0, 30, t, eyes, [0, 0], 1.7)}${chMouth(0, 34, t, mouth, 0)}</g>`;
  return s;
}
// ロドプシンの めもり（まん中が x、うえ y〜した y+h）
function gauge(x, y, h, frac) {
  const f = clamp(frac);
  return `<rect x="${x - 44}" y="${y}" width="88" height="${h}" rx="26" fill="#fff" stroke="${DA.rodDk}" stroke-width="7"/><clipPath id="gg"><rect x="${x - 36}" y="${y + 8}" width="72" height="${h - 16}" rx="20"/></clipPath><g clip-path="url(#gg)"><rect x="${x - 36}" y="${(y + 8 + (h - 16) * (1 - f)).toFixed(1)}" width="72" height="${((h - 16) * f).toFixed(1)}" fill="${DA.rod}"/></g>` +
    lab(x, y - 52, 'ロドプシン', 1, { size: 34, col: DA.rodDk });
}
// かいちゅうでんとう（さきが ひだり。さきの まん中が 0,0）
const flashlight = on => `<path d="M 0 -66 L 80 -44 L 80 44 L 0 66 Z" fill="#8d9199" stroke="#5b5a52" stroke-width="7" stroke-linejoin="round"/><rect x="80" y="-40" width="230" height="80" rx="16" fill="#e0715f" stroke="#a8483a" stroke-width="7"/><rect x="150" y="-16" width="70" height="32" rx="12" fill="${on ? '#f3c64a' : '#6f7786'}"/><ellipse cx="2" cy="0" rx="12" ry="58" fill="${on ? '#fff7c4' : '#c9ced6'}" stroke="#5b5a52" stroke-width="5"/>`;
// ほし（k: 目が なれた ぐあい 0〜1。なれるほど くらい ほしも 見える）
function starField(t, k, { n = 110, yMax = 620 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const tier = rnd(i, 81), x = rnd(i, 82) * 1920, y = 30 + rnd(i, 83) * yMax, r = 2 + (1 - tier) * 4.5;
    const o = clamp((k * 1.15 - tier * 0.9) * 5) * (0.6 + 0.4 * Math.sin(t * 2 + i));
    if (o > 0.01) s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(o * (0.45 + 0.55 * (1 - tier))).toFixed(2)}"/>`;
  }
  return s;
}
// 3択（正解は 3番）
const OPTS = [['①', 'へやが、だんだん あかるく なるから'], ['②', 'ひとみが、どんどん おおきく なるから'], ['③', 'めの なかで、ひかりを つかまえる つぶを つくりなおすから']];

// 1. つかみ：でんきを けすと まっくら → じっと して いると、たんすや ドアの かたちが みえて くる
SCENES.push({
  id: 'hook',
  draw(t) {
    const Toff = cueF(0, 0.5), lit = t < Toff ? 1 : 0;
    const see = eio(prog(t, cue(2) + 1.6, Math.max(1, cueE(2) - cue(2) - 1.2)));
    const b = lit ? 1 : lerp(0.07, 0.42, see), sat = lit ? 1 : lerp(0.25, 0.35, see);
    const dark = !lit;
    const [bB, bubB] = kidParts('B', t, 850, 850, { s: 0.52, start: -1, n: 0, enter: 'pop', eyes: dark ? 'wide' : 'open', mouth: dark && see < 0.3 ? 'o' : 'smile', look: see > 0.5 ? [8, -2] : [0, 0] });
    const [bS] = kidParts('S', t, 1080, 850, { s: 0.52, start: -1, n: 1, enter: 'pop', bubble: false, eyes: dark ? 'wide' : 'open', look: see > 0.5 ? [8, -2] : [0, 0] });
    let out = roomView('rmh', b, sat, { lit, inside: bS + bB + pressHand(t, Toff, SWITCH_AT[0], SWITCH_AT[1], 0.9) });
    out += burst(1560, 300, 'パチッ', t, Toff, { col: C.ink, size: 60, end: Toff + 1.2, fill: '#fff8d6' });
    out += bubB;
    // みえて きた もの
    out += lab(250, 190, 'ドア', prog(see, 0.55, 0.2), { size: 44, col: DA.night }) + lab(1556, 300, 'たんす', prog(see, 0.7, 0.2), { size: 44, col: DA.night });
    out += pop(text(0, 0, '？', { size: 190, w: 900, fill: DA.light, extra: `stroke="${DA.dark}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 1.6, 960, 400);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${DA.night2}">くらい へや</tspan>に はいると、</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="92" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${DA.rodDk}">だんだん</tspan> みえて くるの？</text>`, { x: 960, y: 520, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const kk = prog(t, t0 + 1.8, 2.6);
      out += pop(roomCard('rmt', 520, lerp(0.07, 0.42, eio(kk)), 0.3), t, t0 + 1.8, 960, 790);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうして、だんだん みえて くる？', { size: 62, w: 900 }), t, 0.3, 780, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1230, 50)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-720" y="-76" width="1440" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1420, 132) +
        `<circle cx="-630" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-630, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-562, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 380 + i * 160);
    });
    out += pop(roomCard('rmg', 280, 0.3, 0.3) + text(120, -110, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1720, 250);
    out += kidShow('S', t, 1760, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1600, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ひとみ：くらい ところでは おおきく なって、ひかりが たくさん 入る。でも、それだけでは たりない
SCENES.push({
  id: 'pupil',
  draw(t) {
    const Toff = cue(0) + 1.3, d = eio(prog(t, Toff, 0.8)), p = eio(prog(t, Toff + 0.5, 2.2));
    const sh = eio(prog(t, cue(1) - 0.3, 0.9));
    let out = `<rect width="1920" height="1080" fill="${mix(C.paper, DA.night, d)}"/>` + topBadge(d > 0.5);
    const ex = lerp(960, 500, sh), ey = lerp(420, 440, sh), es = lerp(1.1, 0.78, sh);
    out += g(ceilLamp(0, 0, 50, 1 - d, 0.9), { x: lerp(1500, 1700, sh), y: 0, o: 1 - sh });
    out += g(eyeFront(p), { x: ex, y: ey, s: es });
    out += pop(badge(d < 0.5 ? 'あかるい ところ' : 'くらい ところ', { fill: d < 0.5 ? C.ochre : '#3d4f8f', size: 46, pad: 40 }), t, 0.3, ex, lerp(150, 200, sh));
    const rP = lerp(25, 100, p) * es;
    out += tag(ex + rP * 0.7, ey - rP * 0.7, ex + 400 * es, ey - 250 * es, 'ひとみ', prog(t, cue(0) + 0.5, 0.4) * (1 - sh), { size: 50 });
    out += lab(ex, ey + 230 * es, p < 0.5 ? 'ひとみの はば：2ミリ' : 'ひとみの はば：8ミリ', prog(t, cue(0) + 0.9, 0.4), { size: lerp(42, 34, sh), col: DA.irisDk });
    // はいる ひかり（つぶの かず）
    const lo = prog(t, Toff + 0.3, 0.4) * (1 - sh);
    if (lo > 0) {
      const n = Math.round(lerp(1, 16, p));
      let l = `<rect x="-470" y="-46" width="940" height="92" rx="46" fill="#fff" stroke="${DA.lightDk}" stroke-width="4"/>` + text(-430, 2, 'はいる ひかり', { size: 38, w: 900, anchor: 'start', fill: '#8a6a12' });
      for (let i = 0; i < n; i++) l += `<circle cx="${-150 + i * 36}" cy="0" r="14" fill="${DA.light}" stroke="${DA.lightDk}" stroke-width="3"/>`;
      out += g(l, { x: 960, y: 770, o: lo });
      out += pop(badge('さいだい 16ばい', { fill: DA.lightDk, size: 44, pad: 38 }), t, Toff + 3.0, 1500, 640, { end: cue(1) - 0.2 });
    }
    // N9：でも、それだけでは たりない
    const rO = prog(t, cue(1) + 0.4, 0.5);
    if (rO > 0) {
      let r = ctext(0, -190, 'くらさに なれる ちから', { size: 50, w: 900, fill: DA.ink2 });
      const bk = eo(prog(t, cue(1) + 0.8, 1.0));
      r += `<rect x="-400" y="-130" width="800" height="90" rx="26" fill="#2c3963" stroke="#8fa0d8" stroke-width="5"/><rect x="-392" y="-122" width="${(62 * bk).toFixed(1)}" height="74" rx="20" fill="${DA.light}"/>`;
      const pk = eo(prog(t, cueF(1, 0.45), 1.2));
      r += `<rect x="${-322}" y="-122" width="${(714 * pk).toFixed(1)}" height="74" rx="20" fill="${DA.rod}"/>`;
      r += tag(-360, -40, -250, 60, 'ひとみ：ほんの いちぶ', prog(t, cue(1) + 1.4, 0.4), { size: 38, col: '#8a6a12' });
      r += tag(120, -40, 130, 170, 'めの おくの さいぼう：ほとんど', prog(t, cueF(1, 0.45) + 0.8, 0.4), { size: 38, col: DA.rodDk });
      out += g(r, { x: 1380, y: 440, o: rO });
    }
    return out;
  },
});

// 4. めの おくの 2しゅるいの さいぼう：いろを みわける すいたい と、くらい ところで はたらく かんたい。くらいと いろが わからない
const CELLS = ['R', 'R', 'C', 'R', 'R', 'C', 'R', 'R', 'R'];
SCENES.push({
  id: 'cells', night: true,
  draw(t) {
    let out = nightBg() + topBadge(true);
    const T2 = cue(2), T3 = cue(3), T4 = cue(4);
    const dk = eio(prog(t, T2 - 0.2, 1.0));           // くらい へや
    // みぎ：さいぼうの ならび
    const PX0 = 850, PD = 118, BY = 772, S = 1.2;
    out += pop(`<rect x="-545" y="-325" width="1090" height="650" rx="36" fill="${mix(DA.night2, '#10162b', dk)}" stroke="#6f7fb8" stroke-width="6"/>`, t, cue(0) + 1.6, 1315, 475, { d: 0.5 });
    CELLS.forEach((ty, i) => {
      const st = cue(0) + 2.0 + i * 0.12, x = PX0 + i * PD;
      const gl = ty === 'R' ? dk * (0.55 + 0.45 * Math.sin(t * 3 + i)) : 0;
      out += pop(g(ty === 'R' ? rodCell(t, { glow: gl }) : coneCell(t, { on: 1 - dk * 0.9 }), { s: S }), t, st, x, BY, { d: 0.4 });
    });
    // よわい ひかりの つぶが かんたいに とどく
    if (dk > 0.5) for (let i = 0; i < 6; i++) {
      const ph = ((t - T2) * 0.5 + i * 0.37) % 1, ci = [0, 3, 6, 1, 7, 4][i], x = PX0 + ci * PD;
      out += photon(x, lerp(180, BY - 360 * S + 30, eo(ph)), 9, Math.min(1, ph * 5, (1 - ph) * 4));
    }
    out += lab2(1010, 232, 'すいたい', 'いろを みわける', prog(t, cue(1) + 0.3, 0.4), { col: DA.coneDk }) + lab2(1560, 232, 'かんたい', 'くらい ところで はたらく', prog(t, cueF(1, 0.5), 0.4), { col: DA.rodDk });
    const lk1 = prog(t, cue(1) + 0.3, 0.4), lk2 = prog(t, cueF(1, 0.5), 0.4);
    if (lk1 > 0) out += g(`<line x1="1030" y1="288" x2="${PX0 + 2 * PD}" y2="${BY - 286 * S}" stroke="${DA.cone}" stroke-width="6" stroke-linecap="round"/>`, { o: lk1 });
    if (lk2 > 0) out += g(`<line x1="1560" y1="288" x2="${PX0 + 6 * PD}" y2="${BY - 362 * S}" stroke="${DA.rodLt}" stroke-width="6" stroke-linecap="round"/>`, { o: lk2 });
    out += pop(badge('くらい へや', { fill: '#3d4f8f', size: 40, pad: 34 }), t, T2 + 0.2, 1315, 116);
    // ひだり A：よこから 見た め
    const aO = 1 - prog(t, T3 - 0.6, 0.4);
    if (aO > 0) {
      let a = pop(eyeSide(eo(prog(t, 0.7, 1.4))), t, -0.2, 390, 470, { d: 0.5 });
      a += tag(390 + 196, 470, 470, 170, 'めの おく', prog(t, cue(0) + 1.2, 0.4), { size: 46, col: '#b4581f' });
      a += g(ctext(390, 760, 'よこから みた め', { size: 38, w: 900, fill: DA.ink2 }), { o: prog(t, 0.1, 0.4) });
      const zk = prog(t, cue(0) + 1.5, 0.5);
      if (zk > 0) a += g(`<rect x="${390 + 176}" y="${470 - 40}" width="40" height="80" rx="8" fill="none" stroke="#fff" stroke-width="5"/><path d="M ${390 + 216} ${470 - 40} L 770 150 M ${390 + 216} ${470 + 40} L 770 800" stroke="#fff" stroke-width="4" stroke-dasharray="12 10" opacity="0.8"/>`, { o: zk });
      out += g(a, { o: aO });
    }
    // ひだり B：かんたいは いろを みわけられない
    const bO = win(t, T3 - 0.3, T4 - 0.3, 0.4);
    if (bO > 0) {
      const gk = eio(prog(t, T3 + 2.6, 1.2));
      let c = card(600, 600, { fill: '#fffdf6' }) + toyBall(-120, -170, 70) + toyBlock(130, -170, 130);
      c += arrow2(-170, -74, -170, 24, C.ochre, 16) + g(rodCell(t, {}), { x: -230, y: 52, s: 0.36 }) + text(-130, -24, 'かんたいで みると…', { size: 36, w: 900, anchor: 'start', fill: DA.rodDk });
      c += g(toyBall(-120, 130, 70, mix(DA.red, '#8f8f8f', gk)) + toyBlock(130, 130, 130, mix(DA.blue, '#6f6f6f', gk)), {});
      c += ctext(0, 252, 'いろは みわけられない', { size: 42, w: 900, fill: DA.rodDk });
      out += g(c, { x: 390, y: 470, o: bO, s: lerp(0.95, 1, eo(bO)) });
    }
    // ひだり C：くらい へやでは、かたちは みえても いろは わからない
    const cO = prog(t, T4 - 0.2, 0.4);
    if (cO > 0) {
      let c = roomCard('rmc', 620, 0.42, 0.0);
      c += lab(0, 230, 'かたちは みえる。いろは わからない', prog(t, T4 + 1.6, 0.4), { size: 34, col: DA.night });
      c += tag(-310 + 1540 * 620 / 1920, -155 + (406 - 60) * 620 / 1920, 40, -230, 'あか？ あお？', prog(t, T4 + 3.2, 0.4), { size: 40, col: DA.night });
      out += g(c, { x: 390, y: 470, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    return out;
  },
});

// 5. ロドプシン：ひかりを つかまえる つぶ。あかるい ひかりを あびると こわれる
SCENES.push({
  id: 'rhodo',
  draw(t) {
    const Ton = cue(1) + 0.9, L = eio(prog(t, Ton, 0.6));
    const broken = 0.86 * eio(prog(t, Ton + 0.8, Math.max(2, cueE(2) - Ton - 1.6)));
    let out = `<rect width="1920" height="1080" fill="${mix(DA.night, '#fff3c9', L)}"/>` + topBadge(L < 0.5);
    out += ceilLamp(600, 0, 70, L, 1.0);
    // あかりから ひかりが たくさん
    if (L > 0.01) for (let i = 0; i < 7; i++) {
      const y2 = 190 + i * 60, a = Math.atan2(y2 - 150, 850 - 630), len = Math.hypot(850 - 630, y2 - 150), ph = (t * 1.1 + i * 0.23) % 1;
      out += `<line x1="630" y1="150" x2="850" y2="${y2}" stroke="${DA.light}" stroke-width="7" opacity="${(0.4 * L).toFixed(2)}"/>` + photon(630 + Math.cos(a) * len * ph, 150 + Math.sin(a) * len * ph, 10, L * Math.min(1, ph * 6, (1 - ph) * 6));
    }
    out += bigRod(t, broken, { eyes: broken > 0.3 ? 'wide' : 'open', mouth: broken > 0.3 ? 'o' : 'smile' });
    out += gauge(1500, 230, 400, 1 - broken);
    // N15：ひかりの つぶを 1つ つかまえる
    const J = 12, [jx, jy] = RDOT[J], p0 = cue(0) + 3.4, pk = prog(t, p0, 0.9);
    if (pk > 0 && pk < 1) out += photon(lerp(480, jx, eo(pk)), lerp(180, jy, eo(pk)), 13);
    const fk = prog(t, p0 + 0.9, 0.6);
    if (fk > 0 && fk < 1) out += `<circle cx="${jx}" cy="${jy}" r="${(17 + 40 * eo(fk)).toFixed(1)}" fill="none" stroke="${DA.light}" stroke-width="7" opacity="${(1 - fk).toFixed(2)}"/>`;
    const sk = prog(t, p0 + 1.0, 0.9);
    if (sk > 0 && sk < 1) out += photon(lerp(jx, 960, eio(sk)), lerp(jy, 650, eio(sk)), 9);
    out += burst(1330, 720, 'ひかりが きた！', t, p0 + 1.8, { col: DA.rodDk, size: 50, end: Ton - 0.1, fill: '#f3ecff' });
    out += tag(RDOT[8][0] - 12, RDOT[8][1], 420, 400, 'ロドプシン', prog(t, cue(0) + 1.4, 0.4) * (1 - prog(t, Ton + 1.4, 0.3)), { size: 50, col: DA.rodDk });
    out += tag(866, 700, 500, 720, 'かんたい', prog(t, 0.5, 0.4) * (1 - prog(t, cue(3) - 1.2, 0.3)), { size: 46, col: DA.rodDk });
    out += pop(badge('あかるい ひかり', { fill: DA.lightDk, size: 44, pad: 38 }), t, Ton + 0.2, 330, 230);
    const w0 = RORD[0];
    out += tag(RDOT[w0][0] + 14, RDOT[w0][1], 1300, 110, 'こわれた ロドプシン', prog(t, Ton + 2.6, 0.4), { size: 44, col: '#7b6fae' });
    // おねえちゃん
    out += kidShow('S', t, 300, 850, { s: 0.5, start: cue(3) - 0.9, n: 0, eyes: 'wide', look: [8, -6] });
    return out;
  },
});

// 6. つくりなおす：くらい ところで すこしずつ もどる。もどるほど よわい ひかりでも かんじる。だから だんだん みえて くる
SCENES.push({
  id: 'rebuild', night: true,
  draw(t) {
    const T0 = cue(0) + 1.6, T1 = cue(1), T2 = cue(2);
    const bk = eio(prog(t, T0, Math.max(4, cueE(2) - T0 - 1.5)));     // もどった わりあい
    const broken = 0.86 * (1 - bk);
    let out = nightBg() + topBadge(true);
    out += bigRod(t, broken, { eyes: bk > 0.6 ? 'smile' : 'open', mouth: bk > 0.6 ? 'open' : 'smile' });
    out += gauge(1500, 230, 400, 1 - broken);
    // よわい ひかりの つぶ：むらさきの つぶに あたると つかまる。しろい つぶだと すりぬける
    let caught = 0;
    for (let k = 0; k < 26; k++) {
      const ts = T0 + 0.4 + k * 0.62, age = t - ts; if (age < 0) break;
      const j = RORD[(k * 11 + 3) % RDOT.length], [jx, jy] = RDOT[j], hit = dotBroken(j, 0.86 * (1 - eio(prog(ts + 0.8, T0, Math.max(4, cueE(2) - T0 - 1.5))))) < 0.5;
      if (age < 0.8) out += photon(lerp(620, jx, age / 0.8), lerp(jy - 60, jy, age / 0.8), 10);
      else if (hit) { if (age < 1.4) out += `<circle cx="${jx}" cy="${jy}" r="${(17 + 36 * eo((age - 0.8) / 0.6)).toFixed(1)}" fill="none" stroke="${DA.light}" stroke-width="6" opacity="${(1 - (age - 0.8) / 0.6).toFixed(2)}"/>`; caught++; }
      else if (age < 1.5) out += photon(lerp(jx, jx + 220, (age - 0.8) / 0.7), lerp(jy, jy + 40, (age - 0.8) / 0.7), 10, 1 - (age - 0.8) / 0.7);
    }
    out += tag(866, 700, 620, 790, 'かんたい', prog(t, 0.5, 0.4), { size: 42, col: DA.rodDk });
    // ひだり：へやが だんだん みえて くる
    out += pop(roomCard('rmb', 620, lerp(0.07, 0.42, bk), 0.3), t, 0.4, 370, 450);
    out += lab(370, 230, 'くらい へや', prog(t, 0.6, 0.4), { size: 40, col: DA.night });
    out += lab(370, 670, 'だんだん みえて くる', prog(t, T2 + 1.4, 0.4), { size: 44, col: DA.rodDk });
    out += pop(badge('すこしずつ つくりなおす', { fill: DA.rodDk, size: 44, pad: 38 }), t, cueF(0, 0.55), 1420, 110);
    out += lab(1500, 740, 'よわい ひかりも つかまえる', prog(t, T1 + 2.2, 0.4), { size: 36, col: '#8a6a12' });
    return out;
  },
});

// 7. 2だんの かいだん：さきに すいたい → 10ぷんくらいで かんたいに こうたい → 30ぷんほどで いちばん よく みえる
const GX = m => 230 + m / 30 * 980, GY = v => 700 - v * 470;
const seeCone = m => 0.4 * (1 - Math.exp(-m / 1.5)), seeRod = m => 0.4 + 0.52 * (1 - Math.exp(-(m - 10) / 6.5));
const seeAt = m => (m <= 10 ? seeCone(m) : seeRod(m));
SCENES.push({
  id: 'steps', night: true,
  draw(t) {
    // いまの じかん（ぷん）
    const M = t < cue(1) ? lerp(0, 8, eio(prog(t, cue(0) + 0.6, Math.max(2, cueE(0) - cue(0) - 0.4)))) : t < cue(2) ? lerp(8, 17, eio(prog(t, cue(1) + 0.3, Math.max(2, cueE(1) - cue(1) - 1.0)))) : lerp(17, 30, eio(prog(t, cue(2) + 0.3, Math.max(2, cueE(2) - cue(2) - 1.2))));
    let out = nightBg() + topBadge(true);
    // じく
    out += `<path d="M ${GX(0)} 210 V 700 H ${GX(30) + 50}" fill="none" stroke="#c9d3f5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += `<path d="M ${GX(0) - 18} 238 L ${GX(0)} 206 L ${GX(0) + 18} 238" fill="none" stroke="#c9d3f5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += text(GX(0) + 30, 200, 'よわい ひかりも みえる', { size: 34, w: 900, fill: DA.ink2, anchor: 'start' });
    [[0, '0ぷん'], [10, '10ぷん'], [30, '30ぷん']].forEach(([m, s]) => { out += `<line x1="${GX(m)}" y1="700" x2="${GX(m)}" y2="720" stroke="#c9d3f5" stroke-width="7" stroke-linecap="round"/>` + ctext(GX(m), 762, s, { size: 42, w: 900, fill: M >= m - 0.3 ? '#fff' : '#7f8ab5' }); });
    out += g(`<line x1="${GX(10)}" y1="700" x2="${GX(10)}" y2="230" stroke="#c9d3f5" stroke-width="4" stroke-dasharray="10 12" opacity="0.6"/>`, { o: prog(M, 9.5, 0.8) });
    // せん（すいたい＝きいろ、かんたい＝むらさき）
    const pts = (m0, m1) => { const a = []; for (let m = m0; m <= m1 + 1e-6; m += 0.25) a.push(`${GX(m).toFixed(1)} ${GY(seeAt(m)).toFixed(1)}`); a.push(`${GX(m1).toFixed(1)} ${GY(seeAt(m1)).toFixed(1)}`); return a.join(' L '); };
    if (M > 0.05) out += `<path d="M ${pts(0, Math.min(M, 10))}" fill="none" stroke="${DA.cone}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (M > 10) out += `<path d="M ${pts(10, M)}" fill="none" stroke="${DA.rod}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += `<circle cx="${GX(M).toFixed(1)}" cy="${GY(seeAt(M)).toFixed(1)}" r="20" fill="#fff" stroke="${M <= 10 ? DA.coneDk : DA.rodDk}" stroke-width="8"/>`;
    // すいたい と かんたい
    out += pop(g(coneCell(t), { s: 0.62 }), t, cue(0) + 0.4, GX(4.6), GY(0.4) - 26);
    out += lab(GX(4.6) + 10, GY(0.4) + 70, 'さきに すいたい', prog(t, cue(0) + 1.2, 0.4), { size: 38, col: DA.coneDk });
    out += pop(g(rodCell(t, { glow: 0.6 + 0.4 * Math.sin(t * 3) }), { s: 0.62 }), t, cue(1) + 0.6, GX(17), GY(seeAt(17)) + 284);
    out += lab2(1090, 592, 'かんたいに こうたい', '10ぷんくらいで', prog(t, cue(1) + 2.4, 0.4), { col: DA.rodDk });
    out += pop(badge('30ぷんほどで いちばん よく みえる', { fill: DA.rodDk, size: 40, pad: 34 }), t, cueF(2, 0.6), 960, 132);
    // みぎ：へやの みえかた
    out += g(roomCard('rms', 500, lerp(0.07, 0.45, seeAt(M) / 0.9), 0.3), { x: 1610, y: 360 });
    out += g(badge(`${Math.round(M)}ぷん`, { fill: '#3d4f8f', size: 46, pad: 40 }), { x: 1610, y: 170 });
    // おとうと
    out += kidShow('B', t, 1760, 850, { s: 0.46, start: cue(3) - 0.8, n: 0, eyes: 'wide' });
    return out;
  },
});

// 8. もどるのは いっしゅん：あかるい ひかりを みると すうびょうで もとどおり。ほしを みる ときは あかりを つかわず 15ふんくらい
SCENES.push({
  id: 'back',
  draw(t) {
    const Ton = cueF(0, 0.3), fl = t > Ton ? 1 : 0, T1 = cue(1);
    const broken = 0.86 * eio(prog(t, Ton + 0.2, 1.6));
    let out = nightBg();
    const aO = 1 - prog(t, T1 - 0.6, 0.5);
    if (aO > 0) {
      let a = '';
      // かいちゅうでんとうの ひかり
      if (fl) a += `<path d="M 1330 400 L 1070 150 L 1070 600 Z" fill="${DA.light}" opacity="0.5" filter="url(#soft)"/><path d="M 1330 400 L 1070 170 L 1070 580 Z" fill="#fff6c4" opacity="0.85"/>`;
      a += bigRod(t, broken, { eyes: fl ? 'closed' : 'smile', mouth: fl ? 'o' : 'smile' });
      a += g(flashlight(fl), { x: 1330, y: 400 });
      a += pop(roomCard('rmk', 600, lerp(0.45, 0.07, eio(prog(t, Ton + 0.3, 1.6))), 0.3), t, 0.3, 370, 450);
      a += lab(370, 230, 'くらさに なれた', prog(t, 0.5, 0.3) * (1 - prog(t, Ton, 0.3)), { size: 40, col: DA.night });
      a += lab(370, 230, 'また まっくら', prog(t, Ton + 1.8, 0.4), { size: 40, col: C.red });
      a += pop(badge('あかるい ひかり', { fill: DA.lightDk, size: 42, pad: 36 }), t, Ton, 1520, 270);
      a += pop(badge('すうびょうで もとどおり', { fill: C.redUi, size: 50, pad: 42 }), t, cueF(0, 0.62), 1400, 700);
      out += g(a, { o: aO }) + g(topBadge(true), { o: aO });
    }
    // B：ほしを みる とき
    const bO = prog(t, T1 - 0.4, 0.5);
    if (bO > 0) {
      const k = eio(prog(t, T1 + 1.0, Math.max(3, cueE(1) - T1 - 0.6)));
      let b = `<linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1124"/><stop offset="1" stop-color="#27345f"/></linearGradient><rect width="1920" height="1080" fill="url(#nsky)"/>` + starField(t, k);
      b += `<path d="M 0 800 Q 480 700 960 770 T 1920 740 L 1920 1080 L 0 1080 Z" fill="#141d2e"/>`;
      b += dimDef('dmk', 0.42, 0.5) + `<g filter="url(#dmk)">${kidShow('S', t, 820, 800, { s: 0.46, start: -1, n: 0, enter: 'pop', bubble: false, look: [4, -10], eyes: 'wide' })}${kidShow('B', t, 980, 800, { s: 0.46, start: -1, n: 1, enter: 'pop', bubble: false, look: [-4, -10], eyes: 'wide' })}</g>`;
      b += pop(badge('15ふんくらい めを ならす', { fill: '#3d4f8f', size: 48, pad: 40 }), t, cueF(1, 0.62), 960, 150);
      let f = `<rect x="-240" y="-130" width="480" height="260" rx="28" fill="#fff"/>` + g(flashlight(0), { x: -130, y: -30, s: 0.8 }) + ctext(0, 86, 'あかりは あまり つかわない', { size: 34, w: 900, fill: C.red });
      f += g(cross(0, 0, 1.0), { x: 0, y: -30, o: prog(t, cueF(1, 0.3) + 0.5, 0.25), s: lerp(1.4, 1, eo(prog(t, cueF(1, 0.3) + 0.5, 0.3))) });
      b += pop(f, t, cueF(1, 0.3), 1560, 520);
      b += lab(380, 520, 'くらい ほしも みえて くる', prog(k, 0.6, 0.2), { size: 40, col: DA.night });
      out += g(b + topBadge(true), { o: bO });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1330, 56, 900);
      let a = pop(card(1560, 170) + `<circle cx="-690" cy="0" r="50" fill="${C.redUi}"/>` + text(-690, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-612, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 270, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['あかるい ひかりで つぶが こわれる', DA.lightDk], ['くらい ところで つくりなおす', DA.rodDk], ['だから だんだん みえる', C.accent]], t, 960, 660, { start: 2.4, step: 0.8, size: 36, gap: 30 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [okIcon(), 'おとなに でんきを けして もらう', C.ink, cue(1)],
        [okIcon(), 'すわった まま、みえて くるまで かずを かぞえる', C.ink, cueF(1, 0.45)],
        [okIcon(), 'あかい ものと あおい もの、いろは わかるかな？', C.ink, cue(2)],
        [warnIcon(0.5), 'くらい なかでは あるかない。すわって じっと', C.red, cue(3)],
        [warnIcon(0.5), 'でんきを つけたり けしたり するのは おとな', C.red, cue(4)],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1080, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 320 + i * 100); });
      // 絵
      const PX = 1600, PYc = 520;
      let p = card(520, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 460, 40, 900), w: 900, fill: col });
      // ① ② でんきを けして、かぞえる
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        const cT = cueF(1, 0.45), k = eio(prog(t, cT, Math.max(2, cueE(1) - cT)));
        let q = g(roomCard('rml', 470, t < cue(1) + 1.6 ? 1 : lerp(0.07, 0.42, k), t < cue(1) + 1.6 ? 1 : 0.3), { y: -60 });
        const n = Math.floor((t - cT) / 0.9) + 1;
        if (t > cT) q += g(`<circle r="46" fill="${C.ochre}"/>` + text(0, 3, Math.min(n, 9), { size: 56, w: 900, fill: '#fff' }), { x: 180, y: -190, s: 1 + 0.15 * Math.max(0, 1 - ((t - cT) % 0.9) / 0.25) });
        q += cap(t > cT ? 'かぞえて まつ' : 'でんきを けす');
        p += g(q, { o: p1 });
      }
      // ③ いろは わかるかな
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        const gk = eio(prog(t, cue(2) + 2.2, 1.4));
        let q = `<rect x="-215" y="-230" width="430" height="330" rx="20" fill="${mix('#fff6dc', DA.night, gk)}"/><rect x="-215" y="40" width="430" height="60" rx="0" fill="${mix(DA.wood, '#1a2238', gk)}"/>`;
        q += toyBall(-90, -28, 68, mix(DA.red, '#4a5068', gk)) + toyBlock(100, -30, 130, mix(DA.blue, '#3a4058', gk));
        q += pop(text(0, 0, '？', { size: 110, w: 900, fill: DA.light }), t, cue(2) + 3.4, 0, -160);
        q += cap('いろは わかるかな？');
        p += g(q, { o: p2 });
      }
      // ④ あるきまわらない
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        let q = `<rect x="-215" y="-230" width="430" height="330" rx="20" fill="${DA.night}"/>`;
        [[-130, 40, -12], [-60, -30, 8], [20, 30, -10], [100, -40, 10]].forEach(([x, y, r]) => { q += `<g transform="translate(${x} ${y - 60}) rotate(${r})"><ellipse rx="22" ry="38" fill="#c9d3f5"/><circle cx="-14" cy="-50" r="7" fill="#c9d3f5"/><circle cx="0" cy="-56" r="8" fill="#c9d3f5"/><circle cx="14" cy="-50" r="7" fill="#c9d3f5"/></g>`; });
        q += g(cross(0, 0, 1.6), { x: 0, y: -70, o: prog(t, cue(3) + 1.0, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(3) + 1.0, 0.3))) });
        q += cap('あるかない。すわって じっと', C.red);
        p += g(q, { o: p3 });
      }
      // ⑤ でんきは おとな
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        const on = Math.floor((t - cue(4)) / 1.6) % 2 === 0;
        let q = `<clipPath id="lkh"><rect x="-250" y="-270" width="500" height="430"/></clipPath><g clip-path="url(#lkh)">${wallSwitch(-70, -60, on, 1.9)}${adultHand(-20, on ? -98 : -22, 0.9)}</g>`;
        q += cap('でんきは おとなに まかせる', C.red);
        p += g(q, { o: p4 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして だんだん みえて くるの？」へ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
