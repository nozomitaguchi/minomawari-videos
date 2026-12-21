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
const TOPIC = 'くちびる';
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
// くちびる：冬になると、どうしてカサカサになるの？
// ---------- この動画の道具 ----------
const LP = { lip: '#e9717f', lipDry: '#d39a92', skin: '#f6d6bd', skinD: '#ecc0a2', horn: '#f3dcb9', hornL: '#d9b98a', cheekT: '#f7c9b4', lipT: '#ee9aa0',
  water: '#6fb4d8', waterL: '#bfe3f5', oil: '#f2c94c', sweat: '#5aa7d8', warm: '#ffe3c2', warmL: '#f0a35e', cold: '#dcecf7', coldL: '#7fb0d8', sky: '#dfeef7', red: '#e2504a' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / Math.max(1, tw(str, size, w, 0.04))));
const f1 = v => Math.round(v * 10) / 10;
const drop = (x, y, s = 1, col = LP.water, o = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})" opacity="${f1(o)}"><path d="M 0 -34 Q 26 6 26 22 A 26 26 0 1 1 -26 22 Q -26 6 0 -34 Z" fill="${col}"/><ellipse cx="-9" cy="18" rx="6" ry="10" fill="#fff" opacity="0.7"/></g>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 L -3 9 L 12 -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const batsu = (s = 40) => `<path d="M ${-s} ${-s} L ${s} ${s} M ${s} ${-s} L ${-s} ${s}" stroke="${C.red}" stroke-width="${f1(s * 0.36)}" stroke-linecap="round"/>`;
const arrowR = (x1, y1, x2, y2, col = C.ink, w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6; return `<path d="M ${x1} ${y1} L ${x2} ${y2} M ${f1(x2 - h * Math.cos(a - 0.5))} ${f1(y2 - h * Math.sin(a - 0.5))} L ${x2} ${y2} L ${f1(x2 - h * Math.cos(a + 0.5))} ${f1(y2 - h * Math.sin(a + 0.5))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };

// くちびる（中心 0,0、はば 400）。dry=かわきぐあい 0〜1、wet=ぬれたつや 0〜1
const CRACKS = [[-120, 20, 62], [-60, 30, 88], [10, 34, 96], [70, 30, 84], [130, 18, 56], [-90, -52, -18], [-10, -40, -12], [84, -54, -18]];
const FLAKES = [[-84, 60, 14], [36, 76, -10], [118, 44, 20], [-30, -36, 8]];
function lips(dry = 0, { wet = 0, coat = 0 } = {}) {
  const col = mix(LP.lip, LP.lipDry, clamp(dry)), up = mix(col, '#7a2f38', 0.14);
  const U = 'M -200 0 Q -120 -70 -40 -62 Q 0 -40 40 -62 Q 120 -70 200 0 Q 0 30 -200 0 Z', D = 'M -200 0 Q 0 30 200 0 Q 110 110 0 112 Q -110 110 -200 0 Z';
  let o = (coat > 0 ? `<path d="${U}" fill="none" stroke="#fff3b0" stroke-width="26" stroke-linejoin="round" opacity="${f1(coat * 0.85)}"/><path d="${D}" fill="none" stroke="#fff3b0" stroke-width="26" stroke-linejoin="round" opacity="${f1(coat * 0.85)}"/>` : '');
  o += `<path d="${D}" fill="${col}"/><path d="${U}" fill="${up}"/><path d="M -200 0 Q 0 30 200 0" fill="none" stroke="#8a3a44" stroke-width="6" stroke-linecap="round"/>`;
  o += `<path d="M -90 58 Q 0 82 90 58" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="${f1(0.38 * (1 - clamp(dry)) + 0.5 * wet)}"/>`;
  if (wet > 0) o += `<path d="M -120 -40 Q -80 -54 -50 -48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${f1(0.7 * wet)}"/><ellipse cx="110" cy="40" rx="26" ry="9" fill="#fff" opacity="${f1(0.6 * wet)}"/>`;
  CRACKS.forEach(([x, y1, y2], i) => { const k = clamp(dry * 1.6 - 0.25 - i * 0.07); if (k > 0) o += `<path d="M ${x} ${y1} l ${i % 2 ? 5 : -5} ${f1((y2 - y1) * 0.5)} L ${x + (i % 2 ? -3 : 4)} ${y2}" fill="none" stroke="#8a3a44" stroke-width="5" stroke-linecap="round" opacity="${f1(k * 0.9)}"/>`; });
  FLAKES.forEach(([x, y, r], i) => { const k = clamp(dry * 2 - 1 - i * 0.1); if (k > 0) o += `<path d="M ${x - 16} ${y} L ${x + 14} ${y - 8} L ${x + 8} ${y + 10} Z" fill="#fbeee6" stroke="#d8b9ad" stroke-width="3" transform="rotate(${r} ${x} ${y})" opacity="${f1(k)}"/>`; });
  return o;
}
// 口もとのアップ（丸い窓。中心 0,0、半径 r）
function mouthZoom(id, r, lipsInner, { red = 0, extra = '' } = {}) {
  let o = `<clipPath id="${id}"><circle r="${r}"/></clipPath><circle r="${r}" fill="${LP.skin}" filter="url(#shadow)"/><g clip-path="url(#${id})">`;
  o += `<ellipse cx="${-r * 0.72}" cy="${-r * 0.2}" rx="${r * 0.3}" ry="${r * 0.24}" fill="${CH.cheek}" opacity="0.6"/><ellipse cx="${r * 0.72}" cy="${-r * 0.2}" rx="${r * 0.3}" ry="${r * 0.24}" fill="${CH.cheek}" opacity="0.6"/>`;
  o += `<path d="M ${-r * 0.12} ${-r * 0.62} Q 0 ${-r * 0.5} ${r * 0.12} ${-r * 0.62}" fill="none" stroke="${LP.skinD}" stroke-width="${r * 0.04}" stroke-linecap="round"/>`;
  o += `<path d="M ${-r * 0.5} ${r * 0.86} Q 0 ${r * 1.02} ${r * 0.5} ${r * 0.86}" fill="none" stroke="${LP.skinD}" stroke-width="${r * 0.03}" stroke-linecap="round" opacity="0.7"/>`;
  if (red > 0) o += `<ellipse cx="0" cy="${r * 0.2}" rx="${r * 0.8}" ry="${r * 0.5}" fill="${LP.red}" opacity="${f1(red * 0.4)}" filter="url(#soft)"/>`;
  o += g(lipsInner, { y: r * 0.18, s: r / 300 }) + extra;
  return o + `</g><circle r="${r}" fill="none" stroke="#fff" stroke-width="12"/><circle r="${r + 6}" fill="none" stroke="${C.line}" stroke-width="4"/>`;
}
// 皮ふを横から見た絵（中心 0,0、600×460）。rows=外の層（角質層）の段の数
const SK = { W: 600, H: 460, top: -110 };
function skinSec(id, t, rows, base, { glands = 0, film = 0, esc = 0, hi = 0, drops = 7 } = {}) {
  const { W, H, top } = SK, T = rows * 30;
  let o = `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="26"/></clipPath><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="26" fill="#f4f9fc" filter="url(#shadow)"/><g clip-path="url(#${id})">`;
  o += `<rect x="${-W / 2}" y="${top + T}" width="${W}" height="${H}" fill="${base}"/>`;
  for (let i = 0; i < drops; i++) { const x = -250 + (i + 0.5) * (500 / drops) + (rnd(i, 31) - 0.5) * 30, y = top + T + 70 + rnd(i, 32) * (H / 2 - top - T - 110); o += drop(x, y + Math.sin(t * 2 + i * 1.7) * 8, 0.55); }
  // 汗・あぶらを出すところ（ほっぺ）
  if (glands > 0) {
    o += g(`<path d="M -170 200 q 34 -12 0 -34 q -34 -12 0 -34 q 34 -12 0 -34 L -170 ${top}" fill="none" stroke="${LP.sweat}" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M 150 ${top} L 150 60" stroke="#e0a92a" stroke-width="11" stroke-linecap="round"/><ellipse cx="150" cy="96" rx="44" ry="54" fill="${LP.oil}" stroke="#e0a92a" stroke-width="6"/><circle cx="136" cy="84" r="12" fill="#fff6c9"/><circle cx="162" cy="112" r="10" fill="#fff6c9"/>`, { o: glands });
  }
  for (let r = 0; r < rows; r++) for (let k = -5; k <= 5; k++) o += `<rect x="${k * 74 + (r % 2 ? 37 : 0) - 35}" y="${top + r * 30 + 2}" width="70" height="26" rx="8" fill="${LP.horn}" stroke="${LP.hornL}" stroke-width="3"/>`;
  if (hi > 0) o += `<rect x="${-W / 2 + 8}" y="${top - 4}" width="${W - 16}" height="${T + 8}" rx="12" fill="none" stroke="${C.ochre}" stroke-width="8" opacity="${hi}"/>`;
  if (film > 0) o += `<rect x="${-W / 2}" y="${top - 12}" width="${f1(W * film)}" height="14" fill="${LP.oil}" opacity="0.95"/>`;
  if (glands > 0) o += drop(-170, top - 26 - Math.abs(Math.sin(t * 1.6)) * 6, 0.42, LP.sweat, glands);
  // にげていく水
  const n = Math.round(esc * 7);
  for (let i = 0; i < n; i++) { const a = ((t * 0.32 + i / 7 + rnd(i, 35)) % 1), x = -240 + (i + 0.5) * (480 / 7); o += drop(x + Math.sin(a * 6 + i) * 10, lerp(top + T + 40, -H / 2 - 10, a), 0.5, LP.water, Math.sin(a * Math.PI)); }
  return o + `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="26" fill="none" stroke="${C.line}" stroke-width="6"/>`;
}
const lipIcon = (s = 0.22) => g(lips(0), { s });
const cheekIcon = () => `<circle r="34" fill="${LP.skin}" stroke="${LP.skinD}" stroke-width="5"/><circle cx="8" cy="6" r="15" fill="${CH.cheek}"/>`;
const panelTitle = (icon, s, col) => { const w = tw(s, 44, 900) + 130; return `<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="#fff" stroke="${col}" stroke-width="6"/>` + g(icon, { x: -w / 2 + 52 }) + text(-w / 2 + 100, 3, s, { size: 44, w: 900, anchor: 'start', fill: col }); };
const OPTS = [['①', 'もっと、かわいて しまう'], ['②', 'しっとりして、なおる'], ['③', 'なにも、かわらない']];
const snow = (t, n = 26, o = 1) => { let s = ''; for (let i = 0; i < n; i++) { const x = rnd(i, 41) * 1920 + Math.sin(t * 0.8 + i) * 30, y = ((rnd(i, 42) + t * (0.05 + rnd(i, 43) * 0.05)) % 1) * 860; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(4 + rnd(i, 44) * 5)}" fill="#fff" opacity="${f1(0.9 * o)}"/>`; } return s; };

// 1. つかみ：つめたい風の日、くちびるがカサカサ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${LP.sky}"/>` + cloud(300, 210, 0.9, '#fff', 0.9) + cloud(1650, 160, 0.7, '#fff', 0.8);
    out += `<path d="M 0 800 Q 480 740 960 800 T 1920 790 L 1920 1080 L 0 1080 Z" fill="#fbfdff"/><path d="M 0 800 Q 480 740 960 800 T 1920 790" fill="none" stroke="#cfe0ec" stroke-width="5"/>`;
    out += `<g transform="translate(760 800)"><rect x="-10" y="-170" width="20" height="170" fill="#8a6a4a"/><path d="M 0 -120 L -60 -200 M 0 -150 L 50 -230 M 0 -170 L -20 -260 M -34 -166 L -80 -170 M 28 -194 L 70 -190" stroke="#8a6a4a" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
    // 風
    for (let i = 0; i < 6; i++) { const a = ((t * 0.45 + i / 6) % 1), y = 250 + i * 90, x = -200 + a * 2300; out += `<path d="M ${f1(x)} ${y} q 60 -26 120 0 t 120 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${f1(Math.sin(a * Math.PI) * 0.9)}"/>`; }
    out += snow(t, 22) + topBadge();
    out += kidShow('S', t, 330, 846, { s: 0.55, start: 0.3, n: 0, look: [6, -2] });
    out += kidShow('B', t, 120, 846, { s: 0.55, start: 0.5, n: 1, look: [6, -2], bubble: false });
    // 口もとのアップ
    const dry = eio(prog(t, c1 + 0.2, 2.6));
    out += pop(mouthZoom('hz', 300, lips(dry * 0.95)), t, c0 + 1.2, 1290, 450);
    out += pop(badge('カサカサ', { fill: C.redUi, size: 48 }), t, c1 + 0.8, 1700, 230);
    out += pop(badge('かわが むける', { fill: C.ochre, size: 42 }), t, c1 + 2.8, 1690, 700);
    out += pop(ctext(0, 0, '？', { size: 180, w: 900, fill: C.ochre }), t, c3 + 1.4, 860, 330);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">冬</tspan>に なると、どうして</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">くちびるが <tspan fill="${C.redUi}">カサカサ</tspan>に？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(lips(0.95), { s: 0.55 }), t, t0 + 1.8, 960, 820);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'カサカサの くちびるを なめると？';
    out += pop(text(0, 0, q, { size: fit(q, 1200, 76, 900), w: 900 }), t, 0.3, 860, 210);
    const cur = curLine();
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) + text(-430, 2, s, { size: 56, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('S', t, 1770, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    out += pop(g(lips(0.9), { s: 0.5 }) + `<ellipse cx="20" cy="34" rx="44" ry="30" fill="#f08a9a" stroke="#d96a7e" stroke-width="5"/>`, t, cue(0) + 0.6, 1690, 300);
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1590, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

const P1 = 420, P2 = 1100, PY = 500;
const sideNote = (t, lines, st, en, col = C.ink, y = 420) => { const o = win(t, st, en, 0.3); if (o <= 0) return ''; const sz = Math.min(...lines.map(s => fit(s, 400, 46, 900))); return g(card(460, 110 + lines.length * 64) + lines.map((s, j) => ctext(0, 2 + (j - (lines.length - 1) / 2) * 64, s, { size: sz, w: 900, fill: col })).join(''), { x: 1670, y, o, s: lerp(0.94, 1, eo(prog(t, st, 0.4))) }); };

// 3. 水分をとじこめる層が、うすい
SCENES.push({
  id: 'thin',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += pop(skinSec('ts1', t, 4, LP.cheekT, { hi: win(t, c0 + 1.6, c1 - 0.2, 0.3) }), t, 0.2, P1, PY) + pop(panelTitle(cheekIcon(), 'ほっぺ', C.accent), t, 0.4, P1, 200);
    // ふた：水は外へ出られない
    const lid = win(t, c1 + 0.2, c2 - 0.2, 0.3);
    if (lid > 0) for (let i = 0; i < 3; i++) { const a = ((t * 0.7 + i / 3) % 1), x = P1 - 150 + i * 150, y = PY + 110 - Math.sin(a * Math.PI) * 90; out += g(arrowR(x, PY + 120, x, y, C.blueUi, 8), { o: lid * 0.9 }); }
    const k2 = prog(t, c2 - 0.1, 0.5);
    if (k2 > 0) out += g(g(skinSec('ts2', t, 1, LP.lipT, { hi: win(t, c2 + 2.2, 99, 0.3), esc: prog(t, c2 + 3.4, 1.0) * 0.45 }), { x: P2, y: PY }) + g(panelTitle(lipIcon(), 'くちびる', C.redUi), { x: P2, y: 200 }), { o: k2 });
    out += sideNote(t, ['いちばん そとの', '「かくしつそう」'], c0 + 1.6, c1 - 0.1, C.ochre);
    out += sideNote(t, ['みずを にがさない', 'ふた'], c1 + 0.2, c2 - 0.2, C.blueUi);
    out += sideNote(t, ['くちびるは', 'ふたが うすい！'], c2 + 2.2, 99, C.redUi);
    return out;
  },
});

// 4. 汗腺がなく、皮脂腺も少ない → 水がにげやすい
SCENES.push({
  id: 'glands',
  draw(t) {
    const c = [0, 1, 2, 3, 4, 5].map(cue);
    let out = paperBg() + topBadge();
    const gl = prog(t, c[1] + 0.3, 0.6), film = eo(prog(t, c[2] + 0.6, 2.0)), esc = prog(t, c[4] + 0.3, 1.0);
    out += g(skinSec('gs1', t, 4, LP.cheekT, { glands: gl, film, esc: esc * 0.15 }), { x: P1, y: PY }) + g(panelTitle(cheekIcon(), 'ほっぺ', C.accent), { x: P1, y: 200 });
    out += g(skinSec('gs2', t, 1, LP.lipT, { esc: 0.3 + esc * 0.7 }), { x: P2, y: PY }) + g(panelTitle(lipIcon(), 'くちびる', C.redUi), { x: P2, y: 200 });
    // なまえ
    const n1 = win(t, c[1] + 1.0, c[3] - 0.2, 0.3);
    if (n1 > 0) out += g(g(badge('あせ', { fill: LP.sweat, size: 34 }), { x: P1 - 90, y: PY + 192 }) + g(badge('あぶら', { fill: '#c9921a', size: 34 }), { x: P1 + 150, y: PY + 192 }), { o: n1 });
    const n2 = win(t, c[2] + 1.6, c[3] - 0.2, 0.3);
    if (n2 > 0) out += g(`<path d="M ${P1 + 60} ${PY - 190} L ${P1 + 20} ${PY - 126}" stroke="#c9921a" stroke-width="5"/>` + g(badge('あぶらの まく', { fill: '#c9921a', size: 34 }), { x: P1 + 90, y: PY - 196 }), { o: n2 });
    out += sideNote(t, ['あぶらの まくが', 'かわきから まもる'], c[2] + 0.6, c[3] - 0.2, '#b57f10', 400);
    out += sideNote(t, ['あせの でぐち', 'ない'], c[3] + 0.4, c[4] - 0.2, C.redUi, 330);
    out += sideNote(t, ['あぶらの でぐち', 'すくない'], c[3] + 3.2, c[4] - 0.2, C.redUi, 600);
    out += sideNote(t, ['くちびるは', 'みずが にげやすい'], c[4] + 0.4, 99, C.blueUi, 400);
    const x3 = win(t, c[3] + 0.4, c[4] - 0.2, 0.3);
    if (x3 > 0) out += g(g(batsu(36), { x: P2 - 120, y: PY + 110 }) + g(`<ellipse rx="24" ry="30" fill="${LP.oil}" stroke="#e0a92a" stroke-width="5" opacity="0.5"/>`, { x: P2 + 130, y: PY + 110, o: prog(t, c[3] + 3.2, 0.4) }), { o: x3 });
    out += kidShow('B', t, 1690, 846, { s: 0.5, start: c[4] + 2.4, n: 0, bubble: false, look: [-8, -4] });
    out += talkBubble('B', 1680, 596, 1690, 652, 38);
    return out;
  },
});

// 5. 冬の空気は、かわいている
const SLOT = Array.from({ length: 18 }, (_, i) => [-210 + (i % 6) * 84, -110 + Math.floor(i / 6) * 110]);
const FEW = [1, 8, 10, 15, 5];
function airBox(title, fill, line, nShow, t, st, { few = false, slots = 0, sub = '', subCol = C.ink } = {}) {
  let o = `<rect x="-280" y="-200" width="560" height="400" rx="30" fill="${fill}" stroke="${line}" stroke-width="8" filter="url(#shadow)"/>`;
  SLOT.forEach(([x, y], i) => {
    const has = few ? FEW.indexOf(i) : i, on = has >= 0 && has < nShow;
    if (slots > 0 && !on) o += `<circle cx="${x}" cy="${y + 8}" r="24" fill="none" stroke="${line}" stroke-width="4" stroke-dasharray="8 8" opacity="${slots}"/>`;
    if (on) o += pop(drop(0, Math.sin(t * 2 + i) * 5, 0.8), t, st + has * (few ? 0.3 : 0.1), x, y);
  });
  o += g(badge(title, { fill: line, size: 40 }), { y: -250 });
  if (sub) o += ctext(0, 262, sub, { size: fit(sub, 560, 42, 900), w: 900, fill: subCol });
  return o;
}
SCENES.push({
  id: 'winter',
  draw(t) {
    const c = [0, 1, 2, 3].map(cue);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/><rect width="1920" height="1080" fill="${LP.sky}" opacity="${1 - prog(t, c[1] - 0.6, 0.6)}"/>` + snow(t, 26, 1 - prog(t, c[1] - 0.6, 0.6)) + topBadge();
    out += pop(ctext(0, 0, 'ふゆが きた', { size: 110, w: 900, fill: C.blueUi }), t, c[0] + 0.2, 960, 460, { end: c[1] - 0.5 });
    const wk = prog(t, c[1] - 0.2, 0.4), heat = eio(prog(t, c[3] + 0.4, 2.2));
    if (wk > 0) out += g(airBox('あたたかい くうき', LP.warm, LP.warmL, 18, t, c[1] + 0.6, { sub: prog(t, c[1] + 2.6, 0.1) > 0 ? 'みずを たくさん ふくめる' : '', subCol: '#b5661a' }), { x: 500, y: 480, o: wk * (1 - 0.6 * heat) });
    const ck = prog(t, c[2] - 0.2, 0.4);
    if (ck > 0) {
      const sub = heat > 0.6 ? 'みずは ふえない → カラカラ' : (t > c[2] + 2.4 ? 'みずは すこしだけ' : '');
      out += g(airBox(heat > 0.5 ? 'あたためた へやの くうき' : 'つめたい くうき', mix(LP.cold, LP.warm, heat), mix(LP.coldL, LP.warmL, heat), 5, t, c[2] + 0.6, { few: true, slots: heat, sub, subCol: heat > 0.6 ? C.redUi : C.blueUi }), { x: 1400, y: 480, o: ck });
      // だんぼう
      const hO = prog(t, c[3] + 0.2, 0.4);
      if (hO > 0) {
        let h = `<rect x="-90" y="-36" width="180" height="72" rx="14" fill="#fff" stroke="#b9b2a2" stroke-width="6"/><path d="M -60 -8 h 120 M -60 12 h 120" stroke="#b9b2a2" stroke-width="5" stroke-linecap="round"/>`;
        for (let i = 0; i < 3; i++) { const a = ((t * 0.8 + i / 3) % 1); h += `<path d="M ${-50 + i * 50} ${f1(60 + a * 40)} q 12 12 0 24" fill="none" stroke="#f08a3c" stroke-width="7" stroke-linecap="round" opacity="${f1(Math.sin(a * Math.PI))}"/>`; }
        out += g(h + ctext(0, -66, 'だんぼう', { size: 30, w: 900, fill: '#b5661a' }), { x: 960, y: 250, o: hO });
        out += g(arrowR(1030, 300, 1110, 350, '#f08a3c', 10), { o: hO });
      }
    }
    return out;
  },
});

// 6. なめると、かえってかわく
SCENES.push({
  id: 'lick',
  draw(t) {
    const c = [0, 1, 2, 3, 4].map(cue);
    let out = paperBg() + topBadge();
    const lk = c[0] + 3.2;                               // ぺろっ
    const sweep = prog(t, lk, 1.4), wetUp = prog(t, lk + 0.2, 1.2), evap = eio(prog(t, c[2] + 0.4, 3.4));
    const wet = wetUp * (1 - evap), dry = lerp(0.55, 0.25, wetUp) + evap * 0.75;
    let tongue = '';
    if (sweep > 0 && sweep < 1) { const x = lerp(-150, 150, eio(sweep)); tongue = g(`<path d="M -56 -30 Q -60 60 0 66 Q 60 60 56 -30 Z" fill="#f08a9a" stroke="#d96a7e" stroke-width="6"/><path d="M 0 -20 L 0 40" stroke="#d96a7e" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`, { x, y: 300 * 0.18 + 26 - Math.sin(sweep * Math.PI) * 6, o: Math.min(1, Math.sin(sweep * Math.PI) * 4) }); }
    out += g(mouthZoom('lz', 300, lips(clamp(dry), { wet }), { extra: tongue }), { x: 960, y: 510 });
    // ゆげ（じょうはつ）
    const ev = win(t, c[2] + 0.3, c[3] + 1.2, 0.5);
    if (ev > 0) for (let i = 0; i < 6; i++) { const a = ((t * 0.5 + i / 6) % 1); out += `<path d="M ${800 + i * 64} ${f1(530 - a * 200)} q 18 -20 0 -40 t 0 -40" fill="none" stroke="${LP.water}" stroke-width="8" stroke-linecap="round" opacity="${f1(ev * Math.sin(a * Math.PI) * 0.9)}"/>`; }
    // うるおいメーター
    const lvl = lerp(0.3, 0.85, eo(wetUp)) * (1 - evap) + 0.08 * evap;
    let m = card(260, 560) + ctext(0, -230, 'うるおい', { size: 40, w: 900, fill: C.blueUi }) + `<rect x="-50" y="-180" width="100" height="380" rx="50" fill="#eef3f6" stroke="#c6d3dd" stroke-width="6"/>`;
    m += `<clipPath id="lm"><rect x="-44" y="-174" width="88" height="368" rx="44"/></clipPath><g clip-path="url(#lm)"><rect x="-50" y="${f1(194 - 368 * lvl)}" width="100" height="400" fill="${lvl < 0.2 ? '#e58a7a' : LP.water}"/></g>` + drop(0, 236, 0.6);
    out += pop(m, t, 0.3, 330, 480);
    out += pop(badge('ぺろっ', { fill: '#d96a7e', size: 50 }), t, lk, 960, 120, { end: c[1] - 0.2 });
    out += pop(badge('うるおった…？', { fill: C.blueUi, size: 48 }), t, c[1] + 0.2, 960, 120, { end: c[2] - 0.1 });
    out += pop(badge('つばが じょうはつ', { fill: C.ochre, size: 48 }), t, c[2] + 0.3, 960, 120, { end: c[3] - 0.1 });
    out += pop(badge('もっと カサカサ', { fill: C.redUi, size: 52 }), t, c[3] + 0.6, 960, 120);
    out += kidShow('S', t, 1790, 846, { s: 0.5, start: c[3] + 1.0, n: 0, look: [-8, -4] });
    return out;
  },
});

// 7. なめるくせで、口のまわりまで赤く。なめないで、ふたをする
function kidFace(r, red = 0) {
  let o = `<circle r="${r}" fill="${LP.skin}" stroke="${LP.skinD}" stroke-width="6"/><path d="M ${-r} ${-r * 0.2} A ${r} ${r} 0 0 1 ${r} ${-r * 0.2} Q ${r * 0.4} ${-r * 0.62} 0 ${-r * 0.56} Q ${-r * 0.5} ${-r * 0.5} ${-r} ${-r * 0.2} Z" fill="${CH.hairB}"/>`;
  o += `<circle cx="${-r * 0.36}" cy="${-r * 0.08}" r="${r * 0.075}" fill="${CH.line}"/><circle cx="${r * 0.36}" cy="${-r * 0.08}" r="${r * 0.075}" fill="${CH.line}"/>`;
  o += `<ellipse cx="${-r * 0.62}" cy="${r * 0.2}" rx="${r * 0.16}" ry="${r * 0.11}" fill="${CH.cheek}" opacity="0.7"/><ellipse cx="${r * 0.62}" cy="${r * 0.2}" rx="${r * 0.16}" ry="${r * 0.11}" fill="${CH.cheek}" opacity="0.7"/>`;
  if (red > 0) o += `<ellipse cx="0" cy="${r * 0.5}" rx="${r * 0.46}" ry="${r * 0.3}" fill="${LP.red}" opacity="${f1(red * 0.55)}"/><ellipse cx="0" cy="${r * 0.5}" rx="${r * 0.46}" ry="${r * 0.3}" fill="none" stroke="${LP.red}" stroke-width="5" stroke-dasharray="12 10" opacity="${f1(red)}"/>`;
  return o + g(lips(0.5 + red * 0.4), { y: r * 0.5, s: r * 0.24 / 100 });
}
SCENES.push({
  id: 'care',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const red = eio(prog(t, c0 + 2.0, 2.6));
    out += pop(kidFace(250, red), t, 0.2, 520, 490);
    out += pop(badge('くちの まわりまで あかく', { fill: C.redUi, size: 42 }), t, c0 + 3.0, 520, 800);
    out += pop(badge('しょうがくせいくらいの こに おおい', { fill: C.ochre, size: 36 }), t, c1 + 0.4, 520, 150);
    // くり返し
    const cy = win(t, c0 + 0.6, c2 - 0.3, 0.4);
    if (cy > 0) {
      const steps = ['なめる', 'かわく', 'むずむず'], R = 190, hl = Math.floor(((t - c0) * 0.7) % 3);
      let q = `<circle r="${R}" fill="none" stroke="${C.line}" stroke-width="10" stroke-dasharray="26 18" stroke-dashoffset="${f1(-t * 40)}"/>`;
      steps.forEach((s, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; q += g(badge(s, { fill: i === hl ? C.redUi : '#9aa3a0', size: 40 }), { x: Math.cos(a) * R, y: Math.sin(a) * R, s: i === hl ? 1.12 : 1 }); });
      q += ctext(0, -14, 'また', { size: 44, w: 900, fill: C.muted }) + ctext(0, 40, 'なめたく なる', { size: 40, w: 900, fill: C.muted });
      out += g(q, { x: 1380, y: 480, o: cy });
    }
    // リップでふた
    const k = prog(t, c2 - 0.1, 0.5);
    if (k > 0) {
      const coat = eo(prog(t, c2 + 3.0, 2.2)), sx = lerp(-170, 170, eio(prog(t, c2 + 3.0, 2.2)));
      let q = g(lips(lerp(0.6, 0.05, coat), { coat, wet: coat * 0.5 }), { s: 1.0 });
      q += g(`<rect x="-34" y="-10" width="68" height="150" rx="12" fill="#6fb7a8" stroke="#4f8f82" stroke-width="6"/><rect x="-26" y="-64" width="52" height="60" rx="14" fill="#fdf1d0" stroke="#e3cf9a" stroke-width="5"/>`, { x: sx, y: -120, r: 180, o: 1 - prog(t, c2 + 5.4, 0.4) });
      q += g(g(batsu(34), { x: 110, y: 0 }) + `<ellipse cx="0" cy="0" rx="56" ry="38" fill="#f08a9a" stroke="#d96a7e" stroke-width="6"/>` + ctext(0, 84, 'なめない', { size: 40, w: 900, fill: C.red }), { x: -400, y: -250, o: prog(t, c2 + 0.6, 0.4) });
      q += pop(badge('リップで ふた', { fill: C.accent, size: 50 }), t, c2 + 3.2, 60, 230);
      out += g(q, { x: 1380, y: 520, o: k });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const AX = 960, AY = 440, NX = -530;
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 84, 2, OPTS[0][1], { size: 62, w: 900, anchor: 'start' }), t, 0.15, AX, AY);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: AX + NX, y: AY, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['ふたの そうが うすい', C.ochre], ['あせ・あぶらが すくない', '#b57f10'], ['ふゆの くうきは カラカラ', C.blueUi]], t, 960, 680, { start: 2.2, step: 0.8, size: 36, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'かがみで、くちびると ほっぺを くらべる', C.ink, c1],
        [okIcon(), 'カサカサは、くちびるの うえだけ？', C.ink, c2],
        [warnIcon(0.5), 'むけた かわは、ひっぱらない・かまない', C.red, c3],
        [warnIcon(0.5), 'よく ならない ときは、おいしゃさんへ', C.red, c4],
      ];
      const isz = Math.min(...items.map(it => fit(it[1], 1040, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 320 + i * 120); });
      let p = card(560, 580);
      const cap = (s, col = C.ink) => ctext(0, 232, s, { size: fit(s, 500, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c3 - 0.1, 0.3);
      if (p1 > 0) {
        const z = prog(t, c2 - 0.1, 0.4);
        let q = `<ellipse cx="0" cy="-40" rx="200" ry="220" fill="#dff0f7" stroke="#b08a52" stroke-width="16"/>` + g(kidFace(150, 0), { y: -30 });
        q += g(`<circle cx="0" cy="45" r="74" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="16 12" stroke-dashoffset="${f1(-t * 30)}"/>`, { o: z });
        q += g(`<circle cx="-94" cy="0" r="34" fill="none" stroke="${C.accent}" stroke-width="7" stroke-dasharray="12 10"/>`, { o: 1 - z });
        p += g(q + cap(z > 0.5 ? 'くちびるの うえだけ？' : 'かがみで くらべる'), { o: p1 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) p += g(g(lips(1), { y: -40, s: 1.0 }) + g(batsu(70), { x: 150, y: -190 }) + cap('ひっぱらない・かまない', C.red), { o: p3 });
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) p += g(`<rect x="-150" y="-200" width="300" height="280" rx="24" fill="#fff" stroke="${C.accent}" stroke-width="10"/><path d="M 0 -150 v 180 M -90 -60 h 180" stroke="${C.accent}" stroke-width="44" stroke-linecap="round"/>` + cap('おうちの ひとと いっしょに', C.red), { o: p4 });
      b += pop(p, t, c1 + 0.3, 1590, 500);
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
    const pg = '「ふゆに なると、どうして くちびるが カサカサに なるの？」へ';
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
