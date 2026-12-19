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
const TOPIC = 'ポスト';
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
// みのまわり図鑑 動画「ポストに いれた てがみは、どうやって とどくの？」
// 出どころ：everyday-trivia trivia/post-letter-journey.md・post-basics.md（メモ：ideas/notes/post-letter.md）
// 向きの約束：てがみも ひとも、ひだりから みぎへ すすむ（うけつけた ゆうびんきょく → おばあちゃんの まち）。
// 色の約束：みえない しるし（バーコード）＝みずいろ。ほんとうは めに みえないので、うすく かく。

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
const f1 = v => (Math.round(v * 10) / 10).toString();
const wrapX = (x, W) => ((x % W) + W) % W;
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
const wipe = (id, cx, cy, r, inner, bg = '#fdf3d8') => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`;
// ふちどりの ある もじ（えの うえに のせる）
const otext = (x, y, str, { size = 48, fill = C.ink, sw = 12 } = {}) => ctext(x, y, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` });

// ---------- この動画の絵 ----------
const PL = {
  red: '#e0392b', redD: '#b02a1f', redL: '#ee6a5c', ink: '#2a2924', env: '#fffdf7', envL: '#d3cab4',
  zip: '#e2574a', bar: '#19a9d0', barL: '#bfeaf5', steel: '#e3eaee', steelD: '#bcc9d1', steelDD: '#7d8b94', belt: '#4a5258',
  uni: '#2f6f62', uniD: '#215347', skin: '#f0d9bd', skinD: '#d9b48f', bag: '#7a4f2e', hi: '#f6b500',
};
// いきさきの いろ（まち・いえを みわける ための いろ）
const DEST = ['#3f86d9', '#f0932b', '#3aa868', '#b565c9', '#e2574a'];

// ポスト。足もとの まんなかが (x, y)。door: したの とびらの ひらきぐあい 0〜1。plateHi: じこくの ふだを ひからせる
function postBox(x, y, s, { door = 0, plateHi = 0, slotHi = 0 } = {}) {
  let o = `<rect x="-34" y="-150" width="68" height="150" fill="${PL.redD}"/><rect x="-66" y="-18" width="132" height="18" rx="7" fill="${PL.redD}"/>`;
  o += `<rect x="-120" y="-480" width="240" height="340" rx="20" fill="${PL.red}"/>`;
  o += `<rect x="-120" y="-480" width="26" height="340" rx="13" fill="${PL.redL}" opacity="0.55"/>`;
  o += `<rect x="-132" y="-500" width="264" height="46" rx="18" fill="${PL.redL}"/>`;
  [-58, 58].forEach(cx => { o += `<rect x="${cx - 48}" y="-438" width="96" height="42" rx="9" fill="${PL.redD}"/><rect x="${cx - 39}" y="-424" width="78" height="14" rx="5" fill="#2b1512"/>`; });
  if (slotHi > 0) o += `<rect x="-112" y="-444" width="108" height="54" rx="14" fill="none" stroke="${PL.hi}" stroke-width="8" opacity="${f1(slotHi)}"/>`;
  // あつめに くる じこくの ふだ
  o += `<rect x="-86" y="-378" width="172" height="84" rx="8" fill="#fffdf7" stroke="${plateHi > 0 ? PL.hi : PL.redD}" stroke-width="${plateHi > 0 ? 9 : 4}"/>`;
  [0, 1, 2].forEach(i => { o += `<circle cx="-62" cy="${-358 + i * 22}" r="7" fill="none" stroke="${PL.ink}" stroke-width="2.5"/><path d="M-62 ${-362 + i * 22}v4h4" fill="none" stroke="${PL.ink}" stroke-width="2.5" stroke-linecap="round"/><rect x="-44" y="${-362 + i * 22}" width="${[104, 84, 96][i]}" height="8" rx="4" fill="#8d8a80"/>`; });
  // とびら
  if (door > 0) {
    o += `<rect x="-98" y="-278" width="196" height="124" rx="10" fill="#3a1410"/>`;
    for (let i = 0; i < 9; i++) o += `<g transform="translate(${-60 + (i % 5) * 30} ${-178 - Math.floor(i / 5) * 26 - (i % 2) * 6}) rotate(${(rnd(i, 31) - 0.5) * 50})"><rect x="-26" y="-16" width="52" height="32" rx="3" fill="${PL.env}" stroke="${PL.envL}" stroke-width="2"/><rect x="-20" y="-10" width="18" height="5" fill="${PL.zip}"/></g>`;
  }
  const dk = 1 - 0.82 * door;
  o += `<g transform="translate(-98 0) scale(${f1(dk * 100) / 100} 1)"><rect x="0" y="-278" width="196" height="124" rx="10" fill="${PL.red}" stroke="${PL.redD}" stroke-width="5"/>${text(98, -214, '〒', { size: 78, w: 900, fill: '#fff' })}<circle cx="176" cy="-216" r="7" fill="${PL.redD}"/></g>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${o}</g>`;
}
// てがみ（よこ 440 × たて 270、まんなかが 0,0）。bars: しるしの こさ 0〜1。barsFrom: この x より みぎだけ しるしを かく
const BARS = Array.from({ length: 35 }, (_, i) => Math.floor(rnd(i, 21) * 4));
const barsSvg = (x0, y, pitch, bw, hh, col, from = -1e9, n = 35) => BARS.slice(0, n).map((k, i) => {
  const x = x0 + i * pitch; if (x < from) return '';
  const top = k === 0 || k === 1 ? -hh : -hh * 0.3, bot = k === 0 || k === 2 ? hh : hh * 0.3;
  return `<rect x="${f1(x)}" y="${f1(y + top)}" width="${bw}" height="${f1(bot - top)}" rx="${bw / 2}" fill="${col}"/>`;
}).join('');
const ZIPD = '1234567';
// ゆうびんばんごうの わく（7つ）。n: すうじを いくつ かいたか
function zipBoxes(x, y, bw, { n = 7, gap = 4, col = PL.zip, size = null, count = 7, dash = 3 } = {}) {
  let o = '', cx = x;
  for (let i = 0; i < count; i++) {
    if (i === dash) { o += `<rect x="${f1(cx)}" y="${f1(y + bw * 0.52)}" width="${f1(bw * 0.4)}" height="${f1(bw * 0.1)}" fill="${col}"/>`; cx += bw * 0.4 + gap; }
    o += `<rect x="${f1(cx)}" y="${f1(y)}" width="${bw}" height="${f1(bw * 1.18)}" rx="${f1(bw * 0.12)}" fill="#fff" stroke="${col}" stroke-width="${f1(bw * 0.1)}"/>`;
    if (i < n) o += text(cx + bw / 2, y + bw * 0.64, ZIPD[i], { size: size || bw * 0.86, w: 700, fill: PL.ink, ls: 0 });
    cx += bw + gap;
  }
  return o;
}
function envelope({ bars = 0, barsFrom = -1e9, barCol = PL.bar, zipHi = 0, addrHi = 0, plain = false, stampCol = '#7fb7d9' } = {}) {
  let o = `<rect x="-220" y="-135" width="440" height="270" rx="12" fill="${PL.env}" stroke="${PL.envL}" stroke-width="5"/>`;
  if (zipHi > 0) o += `<rect x="-208" y="-124" width="258" height="48" rx="12" fill="${PL.hi}" opacity="${f1(0.55 * zipHi)}"/>`;
  if (addrHi > 0) o += `<rect x="-208" y="-70" width="300" height="74" rx="12" fill="${PL.hi}" opacity="${f1(0.55 * addrHi)}"/>`;
  o += text(-190, -100, '〒', { size: 26, w: 900, fill: PL.zip, ls: 0 }) + zipBoxes(-170, -116, 24, { n: plain ? 0 : 7 });
  if (plain) {
    o += `<rect x="-190" y="-58" width="230" height="9" rx="4.5" fill="#8d8a80"/><rect x="-190" y="-28" width="170" height="9" rx="4.5" fill="#8d8a80"/><rect x="-80" y="22" width="200" height="14" rx="7" fill="#5d5a52"/>`;
  } else {
    o += text(-192, -52, 'みどりけん はなまちし', { size: 24, w: 500, fill: '#4a4840', anchor: 'start', ls: 0.02 }) + text(-192, -20, 'もりの 1-2-3', { size: 24, w: 500, fill: '#4a4840', anchor: 'start', ls: 0.02 });
    o += ctext(10, 38, 'おばあちゃんへ', { size: 44, w: 900, fill: PL.ink });
  }
  // きって
  o += `<rect x="146" y="-120" width="56" height="66" rx="3" fill="#fff" stroke="${PL.envL}" stroke-width="3" stroke-dasharray="5 4"/><rect x="153" y="-113" width="42" height="52" fill="${stampCol}"/><circle cx="174" cy="-90" r="11" fill="#fff8d6"/><path d="M158 -66q16 -22 32 0Z" fill="#5fae5f"/>`;
  if (bars > 0) o += `<g opacity="${f1(bars * 100) / 100}">${barsSvg(-188, 100, 10.9, 5, 17, barCol, barsFrom)}</g>`;
  return o;
}
// ちいさい てがみ（150 × 92）。dot: いきさきの いろ（よみとった あとに つく）
function miniEnv(ci, { dot = 1, bars = 1, barCol = PL.bar } = {}) {
  let o = `<rect x="-75" y="-46" width="150" height="92" rx="6" fill="${PL.env}" stroke="${PL.envL}" stroke-width="3"/>`;
  for (let i = 0; i < 7; i++) o += `<rect x="${-66 + i * 9 + (i > 2 ? 4 : 0)}" y="-38" width="7" height="9" fill="none" stroke="${PL.zip}" stroke-width="1.6"/>`;
  o += `<rect x="-62" y="-18" width="66" height="5" rx="2.5" fill="#8d8a80"/><rect x="-62" y="-6" width="48" height="5" rx="2.5" fill="#8d8a80"/><rect x="46" y="-38" width="20" height="24" fill="${['#7fb7d9', '#f2b6a0', '#b9d98a'][ci % 3]}"/>`;
  if (bars > 0) o += `<g opacity="${f1(bars * 100) / 100}">${barsSvg(-62, 30, 5.2, 2.6, 8, barCol, -1e9, 24)}</g>`;
  if (dot > 0) o += `<circle cx="34" cy="6" r="${f1(15 * Math.max(back(dot), 0.001))}" fill="${DEST[ci % 5]}" stroke="#fff" stroke-width="3"/>`;
  return o;
}
// ゆうびんの ひと（みぎむきに かく。dir = -1 で ひだりむき）。足もとが (x, y)、せの たかさは 88 × s くらい
function postie(x, y, s, { dir = 1, walk = 0, arm = 25, bag = true } = {}) {
  const lg = Math.sin(walk) * 8, hx = 1 + Math.sin(rad(arm)) * 24, hy = -64 + Math.cos(rad(arm)) * 24;
  let o = pline([[0, -40], [-4 - lg, -20], [-3 - lg * 1.4, 0]], 7.5, PL.uniD) + pline([[0, -40], [3 + lg, -20], [4 + lg * 1.4, 0]], 7.5, PL.uni);
  o += `<ellipse cx="${f1(-3 - lg * 1.4 + 3)}" cy="-1.5" rx="6" ry="3" fill="${PL.ink}"/><ellipse cx="${f1(4 + lg * 1.4 + 3)}" cy="-1.5" rx="6" ry="3" fill="${PL.ink}"/>`;
  if (bag) o += pline([[5, -69], [-9, -46]], 2.2, PL.bag) + `<rect x="-21" y="-60" width="11" height="12" fill="${PL.env}" stroke="${PL.envL}" stroke-width="0.8" transform="rotate(-12 -15 -54)"/><rect x="-15" y="-61" width="11" height="12" fill="${PL.env}" stroke="${PL.envL}" stroke-width="0.8" transform="rotate(8 -10 -55)"/><rect x="-23" y="-53" width="21" height="19" rx="3.5" fill="${PL.bag}"/>` + text(-12.5, -43, '〒', { size: 11, w: 900, fill: '#fff', ls: 0 });
  o += pline([[0, -40], [1, -64]], 15, PL.uni);
  o += `<circle cx="2" cy="-77" r="8.4" fill="${PL.skin}" stroke="${PL.ink}" stroke-width="0.4"/>`;
  o += `<path d="M-6.6 -79a8.6 8.6 0 0 1 17.2 0Z" fill="${PL.uniD}"/><rect x="6" y="-80.6" width="10.5" height="2.8" rx="1.4" fill="${PL.uniD}"/>`;
  o += `<circle cx="6.2" cy="-75.6" r="1.15" fill="${PL.ink}"/><path d="M4.4 -72.2q2 1.4 4 0" fill="none" stroke="${PL.ink}" stroke-width="0.6" stroke-linecap="round"/>`;
  o += pline([[1, -64], [hx, hy]], 5.6, PL.uni) + `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="3.6" fill="#fff" stroke="${PL.ink}" stroke-width="0.4"/>`;
  return { svg: `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(dir * s)} ${s})">${o}</g>`, hand: [x + dir * hx * s, y + hy * s] };
}
// ゆうびんきょく。足もとの まんなかが (x, y)
function pOffice(x, y, s) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><rect x="-190" y="-200" width="380" height="200" fill="#f6efdc"/><rect x="-190" y="-22" width="380" height="22" fill="#e3d8bd"/>
    <rect x="-204" y="-236" width="408" height="48" rx="8" fill="${PL.red}"/><circle cx="0" cy="-214" r="44" fill="#fff" stroke="${PL.red}" stroke-width="7"/>${text(0, -211, '〒', { size: 54, w: 900, fill: PL.red, ls: 0 })}
    <rect x="-40" y="-104" width="80" height="104" rx="5" fill="#bfe0f2" stroke="#8a6442" stroke-width="7"/><path d="M0 -104V0" stroke="#8a6442" stroke-width="5"/>
    <rect x="-162" y="-140" width="86" height="62" rx="5" fill="#bfe0f2" stroke="#fff" stroke-width="6"/><rect x="76" y="-140" width="86" height="62" rx="5" fill="#bfe0f2" stroke="#fff" stroke-width="6"/></g>`;
}
// いえと ゆうびんうけ。足もとの まんなかが (x, y)。got: てがみが とどいた 0〜1
function mhouse(x, y, s, roof, { got = 0, num = null, numO = 1, granny = 0, t = 0 } = {}) {
  let o = `<rect x="-60" y="-80" width="120" height="80" fill="#f4ead8"/><path d="M -78 -76 L 0 -140 L 78 -76 Z" fill="${roof}"/><rect x="-44" y="-44" width="30" height="44" fill="#8a6442"/><rect x="10" y="-62" width="36" height="30" fill="#bfe0f2" stroke="#fff" stroke-width="4"/>`;
  if (granny > 0) o += `<g opacity="${f1(granny)}"><circle cx="28" cy="-44" r="12" fill="${PL.skin}"/><path d="M16 -46a12 12 0 0 1 24 0q-12 -8 -24 0Z" fill="#c9c9c9"/><circle cx="28" cy="-60" r="6" fill="#c9c9c9"/><path d="M22 -40q6 6 12 0" fill="none" stroke="${PL.ink}" stroke-width="1.6" stroke-linecap="round"/><circle cx="23" cy="-45" r="1.4" fill="${PL.ink}"/><circle cx="33" cy="-45" r="1.4" fill="${PL.ink}"/></g>`;
  // ゆうびんうけ
  o += `<rect x="66" y="-34" width="6" height="34" fill="#7a6a58"/><rect x="52" y="-56" width="34" height="24" rx="5" fill="#5f7f95"/><rect x="57" y="-49" width="24" height="4" rx="2" fill="#24323b"/>`;
  if (got > 0) o += `<g transform="translate(69 ${f1(-64 - 6 * Math.max(back(got), 0))}) rotate(-10) scale(${f1(Math.max(back(got), 0.001))})"><rect x="-13" y="-9" width="26" height="18" rx="2" fill="${PL.env}" stroke="${PL.envL}" stroke-width="1.5"/><rect x="-9" y="-5" width="9" height="3" fill="${PL.zip}"/></g>`;
  let out = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${o}</g>`;
  if (num !== null && numO > 0) out += g(`<circle r="30" fill="${roof}" stroke="#fff" stroke-width="5"/>` + text(0, 3, String(num), { size: 40, w: 900, fill: '#fff', ls: 0 }), { x, y: y - 140 * s - 44, o: numO, s: Math.max(back(numO), 0.001) });
  return out;
}
// まちの けしき
function townBg(gy = 800) {
  let o = `<linearGradient id="plsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="1920" height="1080" fill="url(#plsky)"/>`;
  o += cloud(330, 170, 1.0, '#fff', 0.92) + cloud(1180, 150, 0.7, '#fff', 0.92);
  [[150, 0, 1.6], [420, 1, 1.4], [1250, 2, 1.5], [1530, 3, 1.7], [1800, 1, 1.4]].forEach(([x, i, s]) => { o += i === 2 ? tree(x, gy, 1.6, '#8cc48a') : house(x, gy, s, '#f4ead8', ['#c98a78', '#d9a25f', '#b98f6a', '#9fb3c4'][i]); });
  o += `<rect x="0" y="${gy - 10}" width="1920" height="20" fill="#cfc6b0"/><rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="#d9d2c0"/><rect x="0" y="${gy}" width="1920" height="8" fill="#bfb69e"/>`;
  return o;
}

const OPTS = [['①', 'ゆうびんきょくの ひとが ぜんぶ よんで わける'], ['②', 'きっての えを みて いきさきを わける'], ['③', 'きかいが みえない しるしを つけて わける']];

// 1. つかみ：ポストに ことん。なかは てがみが いっぱい
const HK = { gy: 800, px: 990, ps: 0.72, sx: 820, bx: 640, ks: 0.64 };
const HKPILE = Array.from({ length: 15 }, (_, i) => [-170 + (i % 5) * 85 + (rnd(i, 41) - 0.5) * 40, 150 - Math.floor(i / 5) * 62 - rnd(i, 42) * 20, (rnd(i, 43) - 0.5) * 70, i]);
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), { gy, px, ps, sx, bx, ks } = HK;
    let out = townBg(gy);
    const slot = [px - 58 * ps, gy - 417 * ps];
    // てがみ：おねえちゃんの てから、ポストの くちへ
    const tIn = cueF(0, 0.6), k = eio(prog(t, tIn, 0.9)), gone = prog(t, tIn + 0.75, 0.2);
    out += postBox(px, gy, ps, { slotHi: win(t, tIn + 0.6, tIn + 1.5, 0.2) });
    out += kidShow('B', t, bx, gy, { s: ks, start: 0.2, n: 1, side: 'left', look: [8, -4] });
    out += kidShow('S', t, sx, gy, { s: ks, start: 0, n: 0, bubble: false, pose: t < tIn + 1.0 ? 'point' : 'stand', eyes: 'open', mouth: 'smile', look: [8, -4], enter: 'pop' });
    const hand = [sx + 165 * ks, gy - 310 * ks];
    if (gone < 1 && t > 0.5) {
      const lx = lerp(hand[0], slot[0], k), ly = lerp(hand[1], slot[1], k) - Math.sin(k * Math.PI) * 30;
      out += g(envelope(), { x: lx, y: ly, s: lerp(0.26, 0.17, k) * Math.max(back(prog(t, 0.5, 0.4)), 0.001), r: lerp(-14, 0, k), o: 1 - gone });
    }
    out += burst(slot[0] + 150, slot[1] - 120, 'ことん', t, tIn + 0.85, { col: PL.redD, size: 54, end: cue(1) + 0.2 });
    // ポストの なか（まるい まど）
    const wk = prog(t, c2 + 0.2, 0.5);
    if (wk > 0) {
      const cx = 1470, cy = 470, r = 250;
      let inner = `<rect x="${cx - r}" y="${cy + 170}" width="${r * 2}" height="100" fill="#e9dcc0"/>`;
      HKPILE.forEach(([dx, dy, rot, i]) => {
        const a = prog(t, c2 + 0.5 + i * 0.07, 0.35); if (a <= 0) return;
        inner += `<g transform="translate(${f1(cx + dx)} ${f1(cy + dy - (1 - eo(a)) * 260)}) rotate(${f1(rot)})">${miniEnv(i, { dot: 0, bars: 0 })}</g>`;
      });
      out += g(`<line x1="${px + 90}" y1="${gy - 250}" x2="${cx - r + 30}" y2="${cy + 60}" stroke="${C.accent}" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 18"/>` + wipe('hkw', cx, cy, r, inner) + otext(cx, cy - r + 62, 'ポストの なか', { size: 40, fill: C.accent }), { o: wk });
      // いきさきは ばらばら
      const tB = cueF(2, 0.55);
      [['やまの まち', 1160, 230, 0], ['うみの まち', 1780, 230, 1], ['とおくの しま', 1225, 762, 3], ['おばあちゃんの いえ', 1690, 762, 4]].forEach(([s, x, y, ci], i) => {
        const a = prog(t, tB + i * 0.45, 0.3); if (a <= 0) return;
        const ex = cx + (x < cx ? -1 : 1) * 120, ey = cy + (y < cy ? -30 : 130);
        out += g(`<line x1="${ex}" y1="${ey}" x2="${x}" y2="${y}" stroke="${DEST[ci]}" stroke-width="6" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="10" fill="${DEST[ci]}"/>`, { o: a * (1 - prog(t, c3 + 0.6, 0.3)) });
        out += lab(x, y, s, a * (1 - prog(t, c3 + 0.6, 0.3)), { col: DEST[ci], size: 36 });
      });
      out += pop(bigQ(190), t, c3 + 0.8, cx, cy + 20);
      out += lab(cx, cy + 190, 'どうやって とどくの？', prog(t, c3 + 1.2, 0.3), { col: PL.redD, size: 46 });
    }
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 210);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${PL.red}">ポスト</tspan>に いれた てがみは、</text>`, { x: 960, y: 380, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうやって とどくの？</text>`, { x: 960, y: 540, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      // ポストから いえへ、てがみが すすむ
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) {
        const u = prog(t, tt0 + 1.7, 3.6), ex = lerp(560, 1340, eio(u));
        out += g(`<path d="M 520 800 H 1400" stroke="${PL.envL}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 22"/>` + postBox(440, 850, 0.36) + house(1480, 850, 1.3, '#f4ead8', '#c98a78') +
          g(envelope(), { x: ex, y: 760 - Math.abs(Math.sin(u * Math.PI * 4)) * 22, s: 0.22, r: Math.sin(u * 20) * 5 }), { o: bo });
      }
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'たくさんの てがみ、どうやって わける？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // てがみの やま と ？
    let pile = '';
    [[-70, 30, -16, 0], [60, 40, 12, 1], [-10, -10, 4, 2], [40, -50, -8, 3]].forEach(([x, y, r, ci]) => { pile += `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.15)">${miniEnv(ci, { dot: 0, bars: 0 })}</g>`; });
    out += pop(pile + text(10, -150, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1690, 330);
    out += kidShow('S', t, 1770, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 600, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. あつめる：じこくの ふだ → ゆうびんの ひとが あけて、ゆうびんきょくへ
const CL = { gy: 800, px: 520, ps: 0.86, ox: 1560 };
SCENES.push({
  id: 'collect',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), { gy, px, ps, ox } = CL;
    let out = `<linearGradient id="clsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="1920" height="1080" fill="url(#clsky)"/>`;
    out += cloud(980, 170, 0.9, '#fff', 0.92) + tree(1120, gy, 1.5, '#8cc48a') + tree(180, gy, 1.7, '#8cc48a');
    out += pOffice(ox, gy, 1.45);
    out += `<rect x="0" y="${gy - 10}" width="1920" height="20" fill="#cfc6b0"/><rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="#d9d2c0"/><rect x="0" y="${gy}" width="1920" height="8" fill="#bfb69e"/>`;
    out += lab(ox, gy - 400, 'ゆうびんきょく', prog(t, c1 + 0.2, 0.3), { col: PL.redD, size: 44 });
    // ひとの うごき：みぎから きて（ひだりむき）→ あける → あつめる → みぎへ（みぎむき）
    const tArr = c1 - 1.0, tOpen = c1 + 0.5, tTake = cueF(1, 0.3), tClose = cueF(1, 0.58), tGo = cueF(1, 0.68), stopX = px + 190;
    const ka = eo(prog(t, tArr, 1.3)), kg = eio(prog(t, tGo, e1 + 1.6 - tGo));
    const door = Math.min(eio(prog(t, tOpen, 0.5)), 1 - eio(prog(t, tClose, 0.45)));
    out += postBox(px, gy, ps, { door, plateHi: win(t, c0 + 0.6, c1 - 0.6, 0.3) * (0.6 + 0.4 * Math.sin(t * 7)) });
    // じこくの ふだ（おおきく）
    const pk = win(t, c0 + 0.6, c1 - 0.5, 0.35);
    if (pk > 0) {
      let p = `<rect x="-250" y="-150" width="500" height="300" rx="22" fill="#fffdf7" stroke="${PL.hi}" stroke-width="10" filter="url(#shadow)"/>` + ctext(0, -100, 'あつめに くる じこく', { size: 40, w: 900, fill: PL.redD });
      [0, 1, 2].forEach(i => {
        const a = prog(t, c0 + 1.3 + i * 0.5, 0.3);
        p += g(`<circle cx="-170" cy="0" r="24" fill="#fff" stroke="${PL.ink}" stroke-width="6"/><path d="M-170 -14v14h${[10, -9, 12][i]}" fill="none" stroke="${PL.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="-120" y="-12" width="${[300, 250, 280][i]}" height="24" rx="12" fill="#b9b5a8"/>`, { y: -30 + i * 62, o: a });
      });
      out += g(`<line x1="${px + 74 * ps}" y1="${gy - 336 * ps}" x2="900" y2="400" stroke="${PL.hi}" stroke-width="8" stroke-linecap="round"/>`, { o: pk }) + g(p, { x: 1000, y: 400, o: pk, s: lerp(0.9, 1, eo(pk)) });
    }
    if (t > tArr) {
      const going = t >= tGo, x = going ? lerp(stopX, ox - 20, kg) : lerp(2000, stopX, ka);
      const moving = going ? kg > 0 && kg < 1 : ka < 1;
      const reach = Math.min(prog(t, tOpen - 0.3, 0.3), 1 - prog(t, tClose + 0.3, 0.3));
      const fo = 1 - prog(t, e1 + 1.3, 0.3);
      const P = postie(x, gy, 3.3, { dir: going ? 1 : -1, walk: moving ? t * 9 : 0, arm: lerp(20, 80, reach) });
      // ポストから ふくろへ うつる てがみ
      for (let i = 0; i < 5; i++) {
        const a = prog(t, tTake + i * 0.28, 0.45); if (a <= 0 || a >= 1) continue;
        const sx0 = px + (-30 + i * 14) * ps, sy0 = gy - 200 * ps, ex = x + 40, ey = gy - 160;
        out += `<g transform="translate(${f1(lerp(sx0, ex, eio(a)))} ${f1(lerp(sy0, ey, eio(a)) - Math.sin(a * Math.PI) * 70)}) rotate(${f1(lerp(-20, 10, a))}) scale(0.5)">${miniEnv(i, { dot: 0, bars: 0 })}</g>`;
      }
      out += g(P.svg, { o: fo });
    }
    out += otext(px + 20, gy - 500 * ps - 50, 'ポスト', { size: 44, fill: PL.redD });
    out += lab(960, 190, 'てがみを あつめて、ゆうびんきょくへ', prog(t, tTake, 0.3), { col: C.accent, size: 46 });
    return out + topBadge();
  },
});

// 4. くぶんき：よみとって、みえない しるし（バーコード）を つける
const RD = { belt: 706, s: 1.25, ly: 537, rx: 640, nx: 1080, ex: 1356 };
function machineBg(t) {
  let o = `<rect width="1920" height="1080" fill="#eef4f7"/>`;
  // きかいの はこ（うえ）
  o += `<rect x="90" y="130" width="1740" height="170" rx="26" fill="${PL.steel}" stroke="${PL.steelD}" stroke-width="6"/><rect x="93" y="262" width="1734" height="36" rx="12" fill="${PL.steelD}"/>`;
  for (let i = 0; i < 6; i++) o += `<circle cx="${130 + i * 20}" cy="162" r="6" fill="${[C.green, C.yellow, C.red][i % 3]}" opacity="${f1(0.5 + 0.5 * Math.sin(t * 4 + i * 1.7))}"/>`;
  // ベルト
  o += `<rect x="-20" y="${RD.belt}" width="1960" height="34" rx="17" fill="${PL.belt}"/>`;
  for (let i = 0; i < 9; i++) o += `<circle cx="${120 + i * 210}" cy="${RD.belt + 54}" r="20" fill="${PL.steelDD}"/><circle cx="${120 + i * 210}" cy="${RD.belt + 54}" r="7" fill="${PL.steel}"/>`;
  o += `<rect x="-20" y="${RD.belt + 74}" width="1960" height="340" fill="#dfe7ec"/>`;
  return o;
}
SCENES.push({
  id: 'read',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), e1 = cueE(1), e2 = cueE(2);
    const { belt, s, ly, rx, nx, ex } = RD;
    // わたしたちの てがみの うごき：ひだりから きて、よみとる ところで とまる → しるしを つけながら みぎへ
    const tP0 = cueF(2, 0.66), tP1 = e2 + 0.1;
    const inK = eo(prog(t, c1 - 1.1, 1.3)), mvK = eio(prog(t, tP0, tP1 - tP0));
    const lx = t < tP0 ? lerp(-380, rx, inK) : lerp(rx, ex, mvK);
    let out = machineBg(t);
    // ベルトの もよう（てがみと いっしょに うごく）
    const flow = t < c1 - 1.1 ? t * 760 : 760 * (c1 - 1.1) + (lx + 380);
    for (let i = 0; i < 30; i++) { const x = wrapX(i * 70 + flow, 2100) - 80; out += `<rect x="${f1(x)}" y="${belt + 8}" width="26" height="6" rx="3" fill="#6d777d"/>`; }
    // よみとる ところ（ひだり）
    const scanOn = win(t, c1 + 0.2, e1 + 0.3, 0.25);
    out += `<rect x="${rx - 130}" y="280" width="260" height="62" rx="14" fill="${PL.steelDD}"/><rect x="${rx - 70}" y="336" width="140" height="24" rx="10" fill="#2b3338"/><circle cx="${rx}" cy="348" r="8" fill="${scanOn > 0 ? '#fff36b' : '#8fa0a8'}"/>`;
    if (scanOn > 0) out += `<circle cx="${rx}" cy="348" r="40" fill="#fff36b" opacity="${f1(0.5 * scanOn)}" filter="url(#soft)"/>`;
    out += lab(rx, 205, 'よみとる', prog(t, c1 - 0.3, 0.3), { col: C.blueUi, size: 44 });
    out += lab(nx, 205, 'しるしを つける', prog(t, c2 + 0.1, 0.3), { col: '#0f86a8', size: 40 });
    out += pop(badge('くぶんき', { fill: C.blueUi, size: 60, pad: 48 }), t, cueF(0, 0.35), 1500, 212, { end: c1 - 0.2 });
    // まえを ながれる ほかの てがみ
    for (let i = 0; i < 3; i++) {
      const x = -380 + 760 * (t - 0.1 - i * 0.95);
      if (x > -380 && x < 2300) out += g(envelope({ plain: true, stampCol: ['#f2b6a0', '#b9d98a', '#d9c2ee'][i] }), { x, y: ly, s });
    }
    // わたしたちの てがみ
    const printed = t >= tP0, ghost = eio(prog(t, c3 + 0.5, 1.6));
    const pulse = t > c3 + 2.1 ? 0.10 + 0.05 * Math.sin(t * 5) : 1;
    out += g(envelope({
      zipHi: win(t, c1 + 0.9, cueF(1, 0.5), 0.25), addrHi: win(t, cueF(1, 0.45), e1 + 0.3, 0.25),
      bars: printed ? (ghost > 0 ? lerp(1, pulse, ghost) : 1) : 0, barsFrom: (nx - lx) / s,
    }), { x: lx, y: ly, s });
    if (scanOn > 0) {
      const u = (t - c1) * 0.9 % 1, sxx = lx + (-215 + 430 * (u < 0.5 ? u * 2 : 2 - u * 2)) * s;
      out += `<rect x="${f1(sxx - 5)}" y="${f1(ly - 135 * s)}" width="10" height="${f1(270 * s)}" fill="#ffd400" opacity="${f1(0.8 * scanOn)}"/>`;
    }
    // しるしを つける ところ（みぎ）。てがみの まえに かく
    const by = ly + 100 * s;
    out += `<rect x="${nx - 70}" y="280" width="140" height="62" rx="14" fill="${PL.steelDD}"/><path d="M${nx - 26} 342h52l-16 22h-20Z" fill="#2b3338"/><rect x="${nx - 6}" y="360" width="12" height="${f1(by - 360 - 40)}" rx="6" fill="#59656c"/><path d="M${nx - 14} ${f1(by - 44)}h28l-8 22h-12Z" fill="#2b3338"/>`;
    if (printed && mvK < 1) {
      const sp = 0.5 + 0.5 * Math.sin(t * 60);
      out += `<path d="M${nx - 4} ${f1(by - 22)}l-12 ${f1(30 + sp * 8)}h32l-12 ${f1(-30 - sp * 8)}Z" fill="${PL.bar}" opacity="0.5"/>`;
    }
    // がめん（みぎうえ）：よんだ もの → しましまへ
    const scr = prog(t, c1 + 0.4, 0.4) * (1 - prog(t, c3 - 0.2, 0.3));
    if (scr > 0) {
      let m = `<rect x="-220" y="-78" width="440" height="156" rx="18" fill="#22303a" stroke="#0f171c" stroke-width="8"/>`;
      const nd = Math.floor(clamp((t - (c1 + 0.9)) / (cueF(1, 0.5) - c1 - 0.9)) * 7.01);
      m += text(-186, -40, '〒', { size: 36, w: 900, fill: '#ffd98a', ls: 0 }) + text(-150, -38, ZIPD.slice(0, Math.min(3, nd)) + (nd > 3 ? '-' + ZIPD.slice(3, nd) : ''), { size: 46, w: 900, fill: '#fff', anchor: 'start', ls: 0.08 });
      m += g(text(-196, 2, 'じゅうしょ', { size: 30, w: 900, fill: '#ffd98a', anchor: 'start' }) + `<path d="M0 0l11 11l22 -25" fill="none" stroke="#7be08f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { y: 4, o: prog(t, cueF(1, 0.62), 0.3) });
      const bk = prog(t, cueF(2, 0.18), 0.4);
      if (bk > 0) {
        const nb = Math.floor(clamp((t - cueF(2, 0.2)) / (cueF(2, 0.55) - cueF(2, 0.2))) * 35);
        m += g(barsSvg(-190, 0, 10.9, 5, 14, PL.bar, -1e9, nb), { y: 46, o: bk });
      }
      out += g(m, { x: 1600, y: 212, o: scr });
    }
    // なまえの ふだ（てがみの ひだりに）
    out += tag(lx - 196 * s, ly - 102 * s, 190, 400, 'ゆうびんばんごう', win(t, c1 + 0.9, cueF(1, 0.5), 0.25), { col: PL.zip, size: 30 });
    out += tag(lx - 196 * s, ly - 36 * s, 186, 520, 'あてなの じゅうしょ', win(t, cueF(1, 0.5), e1 + 0.2, 0.25), { col: C.ochre, size: 27 });
    out += burst(1700, 600, 'シュッ', t, tP0 + 0.1, { col: '#0f86a8', size: 46, end: c3 + 0.1 });
    out += tag(ex - 196 * s, by, 800, 600, 'バーコード', win(t, tP1 - 0.2, c3 + 0.3, 0.25), { col: '#0f86a8', size: 44 });
    // とうめいな インク → めには みえない
    out += tag(ex - 196 * s, by, 810, 480, 'とうめいな インク', win(t, c3 + 0.3, 1e9, 0.3), { col: '#0f86a8', size: 42 });
    const gh = prog(t, c3 + 2.0, 0.4);
    if (gh > 0) out += g(`<rect x="${f1(ex - 200 * s)}" y="${f1(by - 26)}" width="${f1(400 * s)}" height="52" rx="12" fill="none" stroke="#0f86a8" stroke-width="5" stroke-dasharray="12 10"/>`, { o: gh });
    out += burst(810, 650, 'めには みえない', t, c3 + 2.0, { col: C.redUi, size: 40 });
    out += kidShow('S', t, 120, 846, { s: 0.5, start: c3 + 1.4, n: 0 });
    return out + topBadge();
  },
});

// 5. じを よむのは 1かいだけ。あとは バーコードだけで わける
const ON = { belt: 450, x0: 600, sx: 800, bins: [1080, 1350, 1640], v: 290 };
const ONDEST = ['やまの まち', 'うみの まち', 'おばあちゃんの まち'];
SCENES.push({
  id: 'once',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), e2 = cueE(2);
    let out = `<rect width="1920" height="1080" fill="#eef4f7"/>`;
    // A おおきな てがみ と「どうして？」
    const mv = eio(prog(t, c1 - 0.4, 0.8)), blink = 0.14 + 0.5 * Math.max(0, Math.sin(t * 3.2));
    const ex = lerp(960, 270, mv), ey = lerp(480, 440, mv), es = lerp(1.25, 0.68, mv);
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    out += g(text(0, 0, 'どうして しるしを つけるの？', { size: 70, w: 900 }), { x: 960, y: 200, o: win(t, 0.3, c1 - 0.5, 0.3) });
    if (aO > 0) {
      out += g(g(envelope({ bars: t < c1 ? blink : lerp(blink, 0.9, prog(t, c2, 0.4)), addrHi: win(t, c1, c2 - 0.1, 0.25), zipHi: win(t, c1, c2 - 0.1, 0.25) }), { x: ex, y: ey, s: es }), { o: aO });
      out += g(pop(bigQ(150), t, c0 + 1.2, 1400, 470, { end: c1 - 0.3 }), {});
      // 1かいだけ
      out += g(lab(200, 215, 'じを よむのは', prog(t, c1 + 0.1, 0.3), { col: C.ochre, size: 44 }) + burst(300, 640, '1かいだけ', t, c1 + 0.7, { col: C.redUi, size: 52 }), { o: aO });
    }
    // B ながれる てがみ：ピッと よんで、いきさきの はこへ
    const bO = prog(t, c2 - 0.2, 0.4) * (1 - prog(t, c3 - 0.5, 0.4));
    if (bO > 0) {
      const { belt, x0, sx, bins, v } = ON;
      let b = '';
      // はこ（いきさき）
      bins.forEach((bx, k) => {
        b += `<path d="M${bx - 112} ${belt + 70}h224l-16 200h-192Z" fill="#fff" stroke="${DEST[[0, 1, 4][k]]}" stroke-width="8" stroke-linejoin="round"/>`;
        b += ctext(bx, belt + 312, ONDEST[k], { size: 30, w: 900, fill: DEST[[0, 1, 4][k]] });
      });
      // ベルト
      b += `<rect x="${x0 - 40}" y="${belt}" width="${1780 - x0 + 40}" height="26" rx="13" fill="${PL.belt}"/>`;
      for (let i = 0; i < 18; i++) { const x = x0 - 30 + wrapX(i * 70 + t * v, 1230); b += `<rect x="${f1(x)}" y="${belt + 7}" width="24" height="5" rx="2.5" fill="#6d777d"/>`; }
      // バーコードを よむ ところ
      let flash = 0;
      const lets = [];
      for (let j = 0; j < 12; j++) {
        const ts = c2 + 0.1 + j * 0.95, x = x0 - 80 + v * (t - ts); if (t < ts) continue;
        const k = [2, 0, 1][j % 3], bx = bins[k], ci = [0, 1, 4][k];
        if (Math.abs(x - sx) < 34) flash = 1;
        let y = belt - 48, o = 1, rot = 0, xx = x;
        if (x > bx) { const f = (x - bx) / v; xx = bx + Math.min(30, (x - bx) * 0.5); y = belt - 48 + Math.min(230, 900 * f * f + 60 * f); rot = Math.min(1, f * 4) * 78; o = 1 - prog(f, 0.55, 0.2); }
        if (o > 0) lets.push(`<g transform="translate(${f1(xx)} ${f1(y)}) rotate(${f1(rot)})" opacity="${f1(o)}">${miniEnv(ci, { dot: prog(x, sx, 40), bars: 0.9 })}</g>`);
      }
      b += lets.join('');
      // はこの まえの かべ（おちた てがみが かくれる）
      bins.forEach((bx, k) => { b += `<path d="M${bx - 104} ${belt + 150}h208l-10 114h-188Z" fill="#fff" opacity="0.92"/>` + g(`<circle r="26" fill="${DEST[[0, 1, 4][k]]}"/>`, { x: bx, y: belt + 210 }); });
      b += `<rect x="${sx - 46}" y="${belt - 190}" width="92" height="64" rx="12" fill="${PL.steelDD}"/><rect x="${sx - 20}" y="${belt - 130}" width="40" height="18" rx="6" fill="#2b3338"/>`;
      b += `<path d="M${sx - 12} ${belt - 112}L${sx - 50} ${belt - 4}H${sx + 50}L${sx + 12} ${belt - 112}Z" fill="${PL.bar}" opacity="${flash ? 0.5 : 0.16}"/>`;
      if (flash) b += otext(sx + 96, belt - 200, 'ピッ', { size: 46, fill: '#0f86a8' });
      out += g(b, { o: bO });
      out += lab(1080, 170, 'あとは バーコードだけ よむ', bO * prog(t, c2 + 0.3, 0.3), { col: '#0f86a8', size: 46 });
      out += lab(1420, 280, 'いきさきごとに わける', bO * prog(t, cueF(2, 0.6), 0.3), { col: C.accent, size: 42 });
    }
    // C よめなかった ときは、ひとが うちこむ
    const cO = prog(t, c3 - 0.2, 0.4);
    if (cO > 0) {
      let c = '';
      // がめん
      c += `<rect x="-330" y="-250" width="660" height="400" rx="22" fill="#22303a" stroke="#0f171c" stroke-width="10"/><rect x="-40" y="150" width="80" height="44" fill="#59656c"/><rect x="-150" y="190" width="300" height="20" rx="10" fill="#59656c"/>`;
      c += g(envelope({ plain: false }), { x: 0, y: -60, s: 1.15 });
      // にじんだ すうじ（4つめと 5つめ）
      const typed = Math.floor(clamp((t - cueF(3, 0.62)) / 0.9) * 2.01);
      const zx = i => (-170 + i * 28 + (i > 2 ? 13.6 : 0)) * 1.15, zy = (-116 * 1.15) - 60;
      [3, 4].forEach((i, n) => {
        if (n < typed) c += `<rect x="${f1(zx(i) - 3)}" y="${f1(zy - 3)}" width="${f1(24 * 1.15 + 6)}" height="${f1(28.3 * 1.15 + 6)}" rx="5" fill="none" stroke="#7be08f" stroke-width="5"/>`;
        else c += `<rect x="${f1(zx(i) - 2)}" y="${f1(zy - 2)}" width="${f1(24 * 1.15 + 4)}" height="${f1(28.3 * 1.15 + 4)}" rx="5" fill="#cfd4d6"/><ellipse cx="${f1(zx(i) + 14)}" cy="${f1(zy + 17)}" rx="13" ry="10" fill="#7b8a93" opacity="0.8"/>` + text(zx(i) + 14, zy + 18, '？', { size: 24, w: 900, fill: '#fff', ls: 0 });
      });
      c += tag(zx(3) + 30, zy - 4, 120, -300, 'よめない すうじ', win(t, c3 + 0.5, cueF(3, 0.62), 0.25), { col: C.redUi, size: 36 });
      // キーボードと て
      c += `<rect x="-260" y="232" width="520" height="96" rx="14" fill="#cfd8dd" stroke="#8fa0a8" stroke-width="5"/>`;
      for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const on = t > cueF(3, 0.62) && Math.floor(t * 5) % 10 === i && r === 0 && typed < 2; c += `<rect x="${-240 + i * 49}" y="${246 + r * 38}" width="40" height="30" rx="6" fill="${on ? PL.hi : '#fff'}" stroke="#8fa0a8" stroke-width="2"/>`; }
      const hb = t > cueF(3, 0.55) && typed < 2 ? Math.abs(Math.sin(t * 15)) * 10 : 0;
      c += `<path d="M-150 ${350 - hb}q-10 -70 20 -80q30 -6 40 30l6 50Z" fill="${PL.skin}" stroke="${PL.skinD}" stroke-width="4"/><path d="M90 ${350 - (10 - hb)}q-6 -70 26 -78q30 -4 36 34l2 44Z" fill="${PL.skin}" stroke="${PL.skinD}" stroke-width="4"/>`;
      out += g(c, { x: 640, y: 440, o: cO, s: 0.9 });
      out += lab(1420, 300, 'きかいが よめなかった ときは…', cO, { col: C.redUi, size: 42 });
      out += lab(1420, 440, 'てがみの がぞうを みて', prog(t, cueF(3, 0.4), 0.3), { col: C.blueUi, size: 42 });
      out += lab(1420, 560, 'ひとが すうじを うちこむ', prog(t, cueF(3, 0.62), 0.3), { col: C.accent, size: 42 });
    }
    return out + topBadge();
  },
});

// 6. おばあちゃんの まちの ゆうびんきょく：まわる みちの じゅんばんに ならべる → とどく
const OD = { gy: 440, xs: [420, 700, 980, 1260, 1540], ty: 680, ord: [3, 0, 4, 1, 2], roof: ['#3f86d9', '#f0932b', '#3aa868', '#b565c9', '#e2574a'] };
SCENES.push({
  id: 'order',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4), e0 = cueE(0), e4 = cueE(4);
    const { gy, xs, ty, ord, roof } = OD;
    let out = `<rect width="1920" height="1080" fill="#eef4f7"/>`;
    // B まちの みち（うえ）と、てがみの れつ（した）
    const bO = prog(t, c1 - 0.5, 0.5);
    if (bO > 0) {
      let b = `<rect x="0" y="0" width="1920" height="${gy + 60}" fill="#dff1fb"/><rect x="0" y="${gy}" width="1920" height="60" fill="#d9d2c0"/><rect x="0" y="${gy}" width="1920" height="7" fill="#bfb69e"/>`;
      b += `<rect x="322" y="${ty + 66}" width="1320" height="26" rx="13" fill="${PL.belt}"/>`;
      // みちの じゅんばんの やじるし
      const rk = eo(prog(t, c2 + 0.2, 1.4));
      if (rk > 0) b += `<path d="M ${xs[0] - 120} ${gy + 32} H ${f1(lerp(xs[0] - 120, xs[4] + 150, rk))}" stroke="${C.accent}" stroke-width="10" stroke-linecap="round" stroke-dasharray="26 16"/>` + (rk > 0.98 ? `<path d="M${xs[4] + 176} ${gy + 32}l-30 -18v36Z" fill="${C.accent}"/>` : '');
      // はいたつの ひと
      const tW0 = c4 + 0.2, tW1 = cueF(4, 0.72), wk = prog(t, tW0, tW1 - tW0), wx = lerp(180, xs[4] + 50, wk);
      xs.forEach((x, i) => {
        const got = prog(wx, x + 30, 40) * (t > tW0 ? 1 : 0);
        b += mhouse(x, gy, 1.55, roof[i], { got, num: i + 1, numO: prog(t, c2 + 0.3 + i * 0.22, 0.3), granny: i === 4 ? prog(t, cueF(4, 0.74), 0.3) : 0 });
      });
      b += otext(xs[4], gy - 310, 'おばあちゃんの いえ', { size: 34, fill: roof[4] });
      // てがみ：ならぶ まえ（ばらばら）→ みちの じゅんばん
      const sortK = i => eio(prog(t, c2 + 1.3 + i * 0.18, 0.9));
      const scanX = lerp(260, 1720, prog(t, c1 + 0.5, cueE(1) - c1 - 0.3));
      const scanOn = win(t, c1 + 0.3, cueE(1) + 0.3, 0.2);
      ord.forEach((hi, slot) => {
        const k = sortK(hi), x = lerp(xs[slot], xs[hi], k), y = ty - Math.sin(k * Math.PI) * (70 + (hi % 2) * 50);
        const read = prog(scanX, xs[slot] - 40, 60) * (t > c1 + 0.3 ? 1 : 0);
        // とどける：ひとが いえの まえに きたら、いえの ゆうびんうけへ
        const dk = t > tW0 ? eio(prog(wx, x - 150, 180)) : 0;
        if (dk >= 1) return;
        const fx = lerp(x, x + 69 * 1.55, dk), fy = lerp(y, gy - 64 * 1.55, dk) - Math.sin(dk * Math.PI) * 60, fs = lerp(1.25, 0.25, dk);
        b += `<g transform="translate(${f1(fx)} ${f1(fy)}) scale(${f1(fs * 100) / 100})">${miniEnv(hi, { dot: read, bars: 0.85 })}</g>`;
        if (read > 0 && dk <= 0) b += g(text(34 * 1.25, 6 * 1.25 + 2, String(hi + 1), { size: 24, w: 900, fill: '#fff', ls: 0 }), { x, y, o: read });
      });
      if (scanOn > 0) b += g(`<rect x="${f1(scanX - 60)}" y="${ty - 150}" width="120" height="52" rx="12" fill="${PL.steelDD}"/><path d="M${f1(scanX - 10)} ${ty - 98}L${f1(scanX - 60)} ${ty + 62}H${f1(scanX + 60)}L${f1(scanX + 10)} ${ty - 98}Z" fill="${PL.bar}" opacity="0.35"/>` + otext(scanX + 110, ty - 150, 'ピッ', { size: 40, fill: '#0f86a8' }), { o: scanOn });
      if (t > tW0 - 0.4) {
        const P = postie(wx, gy + 44, 2.2, { dir: 1, walk: wk > 0 && wk < 1 ? t * 9 : 0, arm: 35 });
        b += g(P.svg, { o: prog(t, tW0 - 0.4, 0.3) });
      }
      b += burst(1480, 660, 'とどいた！', t, cueF(4, 0.8), { col: C.redUi, size: 60 });
      out += g(b, { o: bO });
      out += lab(980, ty + 132, 'まわる みちの じゅんばんに ならべる', prog(t, c2 + 0.6, 0.3) * (1 - prog(t, c4 - 0.2, 0.3)), { col: C.accent, size: 40 });
      // カメレオン（みぎむき＝てがみの ほうを むく）。吹き出しは あたまの うえ
      const kO = Math.min(prog(t, c2 + 2.4, 0.3), 1 - prog(t, c4 + 0.1, 0.3));
      if (kO > 0) out += g(chameleon(NOW.t, { holdLens: true, mouth: talking('K') ? 'open' : 'smile' }), { x: 150, y: 846, s: 0.56 * Math.max(back(prog(t, c2 + 2.4, 0.5)), 0.001), o: kO }) + talkBubble('K', 430, 556, 208, 752, 46);
    }
    // A うけつけた ゆうびんきょく → おばあちゃんの まちの ゆうびんきょく
    const aO = 1 - prog(t, c1 - 0.5, 0.5);
    if (aO > 0) {
      let a = `<rect width="1920" height="1080" fill="#eaf5ea"/><path d="M0 720Q480 660 960 720T1920 700V1080H0Z" fill="#cfe6c8"/>`;
      a += pOffice(380, 700, 1.2) + pOffice(1540, 700, 1.2);
      a += ctext(380, 770, 'うけつけた ゆうびんきょく', { size: 36, w: 900, fill: C.muted });
      a += ctext(1540, 770, 'おばあちゃんの まちの ゆうびんきょく', { size: 36, w: 900, fill: PL.redD });
      const P0 = [380, 520], P1 = [960, 150], P2 = [1540, 520];
      a += `<path d="M${P0[0]} ${P0[1]}Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}" fill="none" stroke="${PL.zip}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 22"/>`;
      const u = eio(prog(t, c0 + 0.3, e0 - c0 - 0.4)), q = (a0, a1, a2) => (1 - u) * (1 - u) * a0 + 2 * u * (1 - u) * a1 + u * u * a2;
      const bx = q(P0[0], P1[0], P2[0]), by = q(P0[1], P1[1], P2[1]);
      let bundle = '';
      [[-16, 10, -10, 1], [14, 4, 8, 3], [0, -8, 0, 4]].forEach(([dx, dy, r, ci]) => { bundle += `<g transform="translate(${dx} ${dy}) rotate(${r})">${miniEnv(ci, { dot: 0, bars: 0.5 })}</g>`; });
      a += g(bundle, { x: bx, y: by, s: 1.2 * (1 - 0.5 * prog(u, 0.9, 0.1)), o: 1 - prog(u, 0.96, 0.04) });
      a += burst(1540, 300, 'ついた！', t, e0 - 0.3, { col: C.accent, size: 50 });
      out += g(a, { o: aO });
    }
    return out + topBadge();
  },
});

// 7. ゆうびんばんごうの ひみつ：1968ねんに はじまる → 1998ねんに 7けた
SCENES.push({
  id: 'zip',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    // 1968ねん：はじまる。きかいで わける ため
    const up = eio(prog(t, c2 - 0.5, 0.7));
    let a = pop(badge('1968ねん', { fill: C.ochre, size: 64, pad: 46 }), t, c0 + 0.3, -420, 0);
    a += g(ctext(210, 2, 'ゆうびんばんごうが はじまる', { size: 52, w: 900 }), { o: prog(t, c0 + 0.9, 0.3) });
    out += g(a, { x: 960, y: lerp(330, 180, up), s: lerp(1, 0.8, up) });
    const rO = prog(t, c1 + 0.1, 0.4) * (1 - prog(t, c2 - 0.5, 0.4));
    if (rO > 0) {
      // ちいさな くぶんき
      let m = `<rect x="-330" y="-90" width="420" height="110" rx="18" fill="${PL.steel}" stroke="${PL.steelD}" stroke-width="6"/><rect x="-360" y="40" width="760" height="20" rx="10" fill="${PL.belt}"/>`;
      for (let j = 0; j < 4; j++) { const x = -420 + wrapX(j * 190 + t * 190, 760); m += `<g transform="translate(${f1(x)} 6) scale(0.62)">${miniEnv(j, { dot: x > -120 ? 1 : 0, bars: 0 })}</g>`; }
      m += `<rect x="-330" y="-90" width="420" height="110" rx="18" fill="${PL.steel}" stroke="${PL.steelD}" stroke-width="6"/>` + ctext(-120, -34, 'すうじを よむ きかい', { size: 34, w: 900, fill: C.blueUi });
      out += g(m, { x: 930, y: 540, o: rO, s: 1.5 }) + lab(960, 740, 'きかいで わけられるように', rO * prog(t, c1 + 0.6, 0.3), { col: C.accent, size: 46 });
    }
    // 3けたか 5けた → 1998ねんに 7けた
    const dO = prog(t, c2 - 0.1, 0.4);
    if (dO > 0) {
      const dn = eio(prog(t, c3 - 0.5, 0.7));
      let d = '';
      d += g(ctext(-600, 0, 'はじめは', { size: 44, w: 900, fill: C.muted }) + g(zipBoxes(-460, -34, 52, { n: 3, count: 3, dash: 9 }), { o: prog(t, c2 + 0.5, 0.3) }) + g(ctext(-225, 2, 'か', { size: 44, w: 900, fill: C.muted }), { o: prog(t, cueF(2, 0.22), 0.3) }) + g(zipBoxes(-170, -34, 52, { n: 5, count: 5, dash: 3 }), { o: prog(t, cueF(2, 0.22), 0.3) }) +
        g(ctext(-380, 62, '3けた', { size: 34, w: 900, fill: PL.zip }), { o: prog(t, c2 + 0.5, 0.3) }) + g(ctext(-20, 62, '5けた', { size: 34, w: 900, fill: PL.zip }), { o: prog(t, cueF(2, 0.22), 0.3) }), { x: 276, y: 0 });
      const s7 = prog(t, cueF(2, 0.45), 0.3);
      d += g(g(badge('1998ねん', { fill: C.ochre, size: 46, pad: 30 }), { x: -560, y: 0 }) + zipBoxes(-400, -40, 64, { n: Math.floor(clamp((t - cueF(2, 0.55)) / 1.2) * 7.01), gap: 6 }) + burst(420, -4, 'いまの 7けた', t, cueF(2, 0.8), { col: C.redUi, size: 46 }), { x: 14, y: 175, o: s7 });
      out += g(d, { x: 960, y: lerp(400, 300, dn), s: 1, o: dO });
    }
    // 7けた → じゅうしょ まるごと バーコード → くばる じゅんばん
    const fO = prog(t, c3 - 0.1, 0.4);
    if (fO > 0) {
      let f = '';
      const k1 = prog(t, c3 + 0.3, 0.4), k2 = prog(t, cueF(3, 0.3), 0.4), k3 = prog(t, cueF(3, 0.58), 0.4);
      // ゆうびんばんごう ＋ じゅうしょ
      f += g(card(400, 190) + g(zipBoxes(-146, -70, 34, { gap: 4 }), {}) + ctext(0, 20, 'みどりけん はなまちし', { size: 26, w: 700, fill: '#4a4840' }) + ctext(0, 56, 'もりの 1-2-3', { size: 26, w: 700, fill: '#4a4840' }), { x: -560, y: 0, o: k1 });
      f += g(arrow2(-330, 0, -250, 0, C.ink, 10), { o: k2 });
      f += g(card(440, 190) + barsSvg(-186, -14, 10.9, 5, 30, PL.bar) + ctext(0, 60, 'じゅうしょ まるごと', { size: 30, w: 900, fill: '#0f86a8' }), { x: 0, y: 0, o: k2 });
      f += g(arrow2(250, 0, 330, 0, C.ink, 10), { o: k3 });
      let h = card(400, 190);
      [0, 1, 2].forEach(i => { h += house(-110 + i * 110, 26, 0.5, '#f4ead8', DEST[i]) + g(`<circle r="17" fill="${DEST[i]}"/>` + text(0, 2, String(i + 1), { size: 22, w: 900, fill: '#fff', ls: 0 }), { x: -110 + i * 110, y: -64, o: prog(t, cueF(3, 0.62) + i * 0.25, 0.25) }); });
      h += ctext(0, 62, 'くばる じゅんばん', { size: 30, w: 900, fill: C.accent });
      f += g(h, { x: 560, y: 0, o: k3 });
      out += g(f, { x: 960, y: 655, o: fO });
    }
    // まとめ
    const m = 'ゆうびんばんごうは、きかいが じゅうしょを よむ てがかり';
    out += pop(badge(m, { fill: C.accent, size: fit(m, 1500, 50, 700), pad: 44 }), t, c4 + 0.6, 960, 806);
    return out;
  },
});

// 8. 答え と みてみよう
// はがき（たて）。n: わくに かいた すうじの かず
function hagaki(n = 7, { hi = 0, addrHi = 0 } = {}) {
  let o = `<rect x="-150" y="-215" width="300" height="430" rx="10" fill="${PL.env}" stroke="${PL.envL}" stroke-width="5"/>`;
  if (hi > 0) o += `<rect x="-36" y="-204" width="180" height="50" rx="10" fill="${PL.hi}" opacity="${f1(0.6 * hi)}"/>`;
  if (addrHi > 0) o += `<rect x="78" y="-140" width="60" height="260" rx="10" fill="${PL.hi}" opacity="${f1(0.6 * addrHi)}"/>`;
  o += zipBoxes(-28, -194, 20, { n, gap: 3 });
  o += `<rect x="-136" y="-200" width="50" height="60" rx="3" fill="#f2b6a0" stroke="${PL.envL}" stroke-width="3"/>`;
  // たてがきの じゅうしょ と なまえ
  o += `<rect x="112" y="-128" width="9" height="200" rx="4.5" fill="#8d8a80"/><rect x="92" y="-128" width="9" height="150" rx="4.5" fill="#8d8a80"/><rect x="-10" y="-100" width="18" height="230" rx="9" fill="#5d5a52"/>`;
  return o;
}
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
      a += chipsRow([['きかいが 1かい よむ', C.blueUi], ['みえない しましまを つける', '#0f86a8'], ['しましまで わけて ならべる', C.accent]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'とどいた はがきの 7けたと じゅうしょを くらべる', C.ink, c1],
        [okIcon(), 'ねんがじょうの わくに 7けたを かく（おとなと）', C.ink, c2],
        [warnIcon(0.5), 'ポストの くちに てを いれない', C.red, c3],
        [warnIcon(0.5), 'ポストに のぼらない', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 124); });
      // みぎの え
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#eef6f1') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const sw = (Math.sin((t - c1) * 2.2) + 1) / 2;
        let q = g(envelope({ zipHi: 1 - sw, addrHi: sw }), { x: 0, y: -56, s: 1.12 });
        p += g(clip('lk1', q) + ctext(0, 212, '7けたと じゅうしょ', { size: 42, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const nk = clamp((t - c2 - 0.8) / 4.2) * 7, n = Math.floor(nk + 0.001);
        // わくを おおきく
        let q = `<rect x="-250" y="-190" width="500" height="250" rx="14" fill="${PL.env}" stroke="${PL.envL}" stroke-width="5"/>` + zipBoxes(-214, -120, 52, { n, gap: 7 });
        const px = -214 + Math.min(n, 6) * 59 + (Math.min(n, 6) > 2 ? 28 : 0) + 30, py = -90 + Math.sin(nk * Math.PI * 2) * 12;
        if (n < 7) q += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(28)"><rect x="-9" y="-150" width="18" height="120" fill="${C.yellow}"/><path d="M-9 -30h18l-9 26Z" fill="#f1d7b0"/><path d="M-3 -12h6l-3 8Z" fill="${C.ink}"/><rect x="-9" y="-164" width="18" height="16" rx="4" fill="#e79aa0"/></g>`;
        q += ctext(0, 110, 'わくの なかに ひとつずつ', { size: 32, w: 900, fill: C.accent });
        p += g(clip('lk2', q) + ctext(0, 212, 'おとなと いっしょに', { size: 42, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = postBox(0, 520, 1.5);
        const rr = Math.sin(t * 3) * 8;
        q += `<g transform="translate(${f1(-232 - rr)} ${f1(17 + rr * 0.8)}) rotate(50)"><rect x="-22" y="-190" width="44" height="420" rx="22" fill="${CH.skin}" stroke="${PL.skinD}" stroke-width="5"/></g>`;
        q += g(batsu(56), { x: 150, y: -160, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) });
        p += g(clip('lk3', q) + ctext(0, 212, 'くちに てを いれない', { size: 42, w: 900, fill: C.red }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-270" y="110" width="540" height="50" fill="#d9d2c0"/>` + postBox(60, 112, 0.6);
        // のぼろうと する あし
        q += `<g transform="translate(-60 ${f1(60 - Math.abs(Math.sin(t * 3)) * 16)})"><rect x="-16" y="-110" width="30" height="100" rx="14" fill="${CH.skin}" transform="rotate(-24 0 -10)"/><path d="M-22 -10q0 16 18 16h30q2 -14 -8 -20Z" fill="${CH.shoe}" transform="rotate(-24 0 -10)"/></g>`;
        q += arrow2(-150, 40, -150, -120, C.red, 12);
        q += g(batsu(56), { x: -150, y: -190, o: prog(t, c4 + 0.5, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.5, 0.3))) });
        p += g(clip('lk4', q) + ctext(0, 212, 'のぼらない', { size: 42, w: 900, fill: C.red }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「ポストに いれた てがみは、どうやって あいてに とどくの？」へ';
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
