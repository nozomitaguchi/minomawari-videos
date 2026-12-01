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
const TOPIC = 'スーパーの たまご';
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
// みのまわり図鑑 動画「スーパーの たまごを あたためたら、ひよこは うまれる？」（スーパーの たまご）
// 出どころ：everyday-trivia trivia/egg-supermarket-chick.md（絵の見本：assets/figures-egg.js、メモ：ideas/notes/supermarket-egg-chick.md）
// 色の約束：きみ＝きいろ、はい（しろい てん）＝しろ、めんどり＝しろい からだと ちいさな あかい とさか、
// おんどり＝おおきな あかい とさかと みどり・ちゃいろの しっぽ、じゅせいの ばしょ＝あかい てんせんの まる、あたためる＝オレンジ

const EG = {
  shell: '#f7e8cf', shellD: '#c9a77e', white: '#f8f5ec', whiteD: '#cfc8b4',
  yolk: '#f7b72e', yolkD: '#d8922a', yolkL: '#fcd76e', germ: '#fffdf6',
  hen: '#fffaf0', henD: '#a9a08e', henS: '#ece2cc', comb: '#d94f3c', beak: '#eaa23c', leg: '#e09a3a',
  tail: '#8a5a3a', tail2: '#2e7a62', hackle: '#e8b45a',
  chick: '#f9d95c', chickD: '#d6a92e',
  barn: '#dfae84', barnD: '#9a6f45', roof: '#b5533f', roof2: '#4f8a6c',
  grass: '#8ccd7c', grass2: '#6fb868', straw: '#e2bf6a', strawD: '#b8923f',
  warm: '#f08a3c', warmL: '#fde3c0', tubeD: '#d58f84', male: '#3f78b8',
  z: ['#f8cfc4', '#fbe2cf', '#f6d3dc', '#ecc1ae'],
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;

// ---------- 道具 ----------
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
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// だめ の しるし（赤い まると ななめの 線）
const noSign = (r = 70) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.14}"/><line x1="${-r * 0.7}" y1="${-r * 0.7}" x2="${r * 0.7}" y2="${r * 0.7}" stroke="${C.red}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;
// なめらかな とじた 線
function smoothClosed(pts) {
  const n = pts.length; let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
}

// ---------- たまごの道具 ----------
// たまごの 形（まん中が (0,0)、とがった ほうが 上、たかさは 2r）
const eggPath = r => `M 0 ${-r} C ${r * 0.5} ${-r} ${r * 0.78} ${-r * 0.2} ${r * 0.78} ${r * 0.25} C ${r * 0.78} ${r * 0.7} ${r * 0.42} ${r} 0 ${r} C ${-r * 0.42} ${r} ${-r * 0.78} ${r * 0.7} ${-r * 0.78} ${r * 0.25} C ${-r * 0.78} ${-r * 0.2} ${-r * 0.5} ${-r} 0 ${-r} Z`;
const egg = (x, y, r, { rot = 0, fill = EG.shell, ln = EG.shellD, o = 1, shine = true } = {}) => o <= 0.001 ? '' :
  `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${clamp(o)}"><path d="${eggPath(r)}" fill="${fill}" stroke="${ln}" stroke-width="${Math.max(3, r * 0.07)}"/>` +
  (shine ? `<ellipse cx="${-r * 0.3}" cy="${-r * 0.4}" rx="${r * 0.13}" ry="${r * 0.24}" fill="#fff" opacity="0.85" transform="rotate(22 ${-r * 0.3} ${-r * 0.4})"/>` : '') + `</g>`;
// 10こ入りの パック（まん中が (0,0)、はば 356）
function pack(x, y, s = 1, o = 1) {
  let p = `<rect x="-178" y="-66" width="356" height="136" rx="24" fill="#f3f7f8" stroke="#b5c6cd" stroke-width="5"/>`;
  for (let c = 0; c < 5; c++) p += egg(-128 + c * 64, -30, 30);
  for (let c = 0; c < 5; c++) p += egg(-128 + c * 64, 16, 30);
  p += `<path d="M -178 24 L 178 24 L 178 46 Q 178 70 154 70 L -154 70 Q -178 70 -178 46 Z" fill="#dbe7ec" fill-opacity="0.78" stroke="#b5c6cd" stroke-width="4"/>`;
  for (let c = 1; c < 5; c++) p += `<line x1="${-160 + c * 64}" y1="28" x2="${-160 + c * 64}" y2="66" stroke="#b5c6cd" stroke-width="3"/>`;
  return g(p, { x, y, s, o });
}
// あたたかい なみ（オレンジ）
const warmWaves = (x, y, t, s = 1, o = 1) => g([-1, 0, 1].map(i => `<path d="M ${i * 44} ${-((t * 30 + i * 9) % 26)} q -14 -18 0 -36 q 14 -18 0 -36" fill="none" stroke="${EG.warm}" stroke-width="9" stroke-linecap="round" opacity="${0.55 + 0.35 * Math.sin(t * 3 + i)}"/>`).join(''), { x, y, s, o });
// ぎざぎざの しろい てん（むせいらん）と、うすい わっか（じゅせいした たまご）
function spotPath(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, k = (i % 2 ? 0.8 : 1.0) + 0.07 * Math.sin(i * 1.9); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r * k).toFixed(1) + ' ' + (cy + Math.sin(a) * r * k).toFixed(1); }
  return d + 'Z';
}
const germSpot = (cx, cy, r) => `<path d="${spotPath(cx, cy, r)}" fill="${EG.germ}" stroke="#fff" stroke-width="${r * 0.06}" stroke-linejoin="round"/>`;
const germRing = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" fill-opacity="0.2" stroke="${EG.germ}" stroke-width="${r * 0.2}" stroke-opacity="0.82"/><circle cx="${cx}" cy="${cy}" r="${r * 0.17}" fill="${EG.germ}" opacity="0.92"/>`;
// わった たまご（上から。きみの まん中が (0,0)、きみの 半径 r）。kind: 'spot' | 'ring' | ''
const WHITE_PTS = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, k = 1 + 0.12 * Math.sin(i * 2.3) + 0.08 * Math.cos(i * 1.7); return [Math.cos(a) * 1.95 * k, Math.sin(a) * 1.5 * k]; });
const GERM_AT = [0.12, -0.24];
function cracked(x, y, r, { kind = 'spot', chalaza = true, o = 1, hiCh = 0 } = {}) {
  let s = `<path d="${smoothClosed(WHITE_PTS.map(([px, py]) => [px * r, py * r]))}" fill="${EG.white}" stroke="${EG.whiteD}" stroke-width="5"/>`;
  s += `<ellipse cx="0" cy="0" rx="${r * 1.3}" ry="${r * 1.12}" fill="#fdfbf4" stroke="${EG.whiteD}" stroke-width="3" stroke-opacity="0.6"/>`;
  if (chalaza) {
    const cw = r * 0.1, cc = hiCh > 0 ? mix('#e6dcc0', '#ffffff', hiCh) : '#e6dcc0', q = r * 0.11;
    s += `<path d="M ${-r + 2} 0 q ${-q} ${-q} ${-q * 2} 0 t ${-q * 2} 0" fill="none" stroke="${EG.whiteD}" stroke-width="${cw + 5}" stroke-linecap="round"/><path d="M ${-r + 2} 0 q ${-q} ${-q} ${-q * 2} 0 t ${-q * 2} 0" fill="none" stroke="${cc}" stroke-width="${cw}" stroke-linecap="round"/>`;
    s += `<path d="M ${r - 2} 0 q ${q} ${q} ${q * 2} 0 t ${q * 2} 0" fill="none" stroke="${EG.whiteD}" stroke-width="${cw + 5}" stroke-linecap="round"/><path d="M ${r - 2} 0 q ${q} ${q} ${q * 2} 0 t ${q * 2} 0" fill="none" stroke="${cc}" stroke-width="${cw}" stroke-linecap="round"/>`;
  }
  s += `<circle r="${r}" fill="${EG.yolk}" stroke="${EG.yolkD}" stroke-width="5"/><path d="M ${-r * 0.62} ${-r * 0.36} A ${r * 0.72} ${r * 0.72} 0 0 1 ${-r * 0.2} ${-r * 0.68}" fill="none" stroke="${EG.yolkL}" stroke-width="${r * 0.09}" stroke-linecap="round"/>`;
  const gx = GERM_AT[0] * r, gy = GERM_AT[1] * r;
  if (kind === 'spot') s += germSpot(gx, gy, r * 0.085);
  if (kind === 'ring') s += germRing(gx, gy, r * 0.13);
  return g(s, { x, y, o });
}
// きみを 大きく うつした まる（まわりは ルーペの わく）
function closeup(x, y, R, kind, o = 1, s = 1) {
  let c = `<circle r="${R}" fill="${EG.yolk}"/><circle r="${R}" fill="url(#lampshine)" opacity="0.35"/>`;
  c += kind === 'spot' ? germSpot(0, 0, R * 0.42) : germRing(0, 0, R * 0.56);
  c += `<circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`;
  return g(c, { x, y, o, s });
}

// ---------- ニワトリの道具 ----------
// ニワトリ（よこむき、右むき。足もとが (0,0)、s=1 で たかさ 340 くらい）
function hen(x, y, s, { dir = 1, rooster = false, t = 0, peck = 0, o = 1, dip = 0 } = {}) {
  const ln = EG.henD, hb = Math.sin(t * 2.2 + x * 0.013) * 3, hr = peck * 46;
  const body = (st) => `<ellipse cx="0" cy="-132" rx="122" ry="86" ${st}/><ellipse cx="66" cy="-146" rx="62" ry="70" ${st}/>`;
  const head = (st) => `<path d="M 34 -186 Q 62 -236 70 -280 L 142 -262 Q 136 -204 106 -150 Z" ${st}/><circle cx="106" cy="-270" r="44" ${st}/>`;
  const stroke = `fill="${EG.hen}" stroke="${ln}" stroke-width="12" stroke-linejoin="round"`, fill = `fill="${EG.hen}"`;
  let o1 = `<path d="M -22 -64 L -26 -8 M 22 -64 L 26 -8 M -48 -3 L -26 -8 L -4 -2 M -26 -8 L -32 6 M 4 -3 L 26 -8 L 48 -2 M 26 -8 L 20 6" fill="none" stroke="${EG.leg}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (rooster) {
    o1 += `<path d="M -92 -160 C -170 -350 -310 -300 -292 -150 C -270 -230 -200 -240 -112 -124 Z" fill="${EG.tail2}"/>`;
    o1 += `<path d="M -96 -150 C -220 -290 -340 -190 -282 -66 C -280 -150 -206 -176 -114 -108 Z" fill="${EG.tail}"/>`;
    o1 += `<path d="M -92 -166 C -140 -330 -236 -330 -250 -236 C -224 -276 -176 -256 -108 -136 Z" fill="${mix(EG.tail2, '#103a2e', 0.45)}"/>`;
  } else {
    o1 += `<path d="M -92 -178 L -170 -266 L -152 -194 L -186 -200 L -112 -112 Z" fill="${EG.hen}" stroke="${ln}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  const hg = inner => `<g transform="rotate(${hr} 60 -170) translate(0 ${hb})">${inner}</g>`;
  o1 += body(stroke) + hg(head(stroke)) + body(fill) + hg(head(fill));
  o1 += `<path d="M -66 -150 Q 6 -196 56 -128 Q -4 -78 -66 -150 Z" fill="${EG.henS}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>`;
  let h2 = '';
  if (rooster) {
    h2 += `<path d="M 40 -180 Q 66 -224 74 -262 Q 104 -236 132 -238 Q 128 -196 104 -154 Q 70 -150 40 -180 Z" fill="${EG.hackle}"/>`;
    h2 += `<path d="M 70 -306 Q 66 -358 92 -330 Q 96 -374 116 -332 Q 132 -366 138 -322 Q 156 -340 150 -296 Z" fill="${EG.comb}"/>`;
    h2 += `<path d="M 134 -246 Q 150 -214 132 -200 Q 118 -216 124 -246 Z" fill="${EG.comb}"/>`;
  } else {
    h2 += `<path d="M 84 -308 Q 88 -332 102 -316 Q 110 -338 122 -314 Q 136 -326 136 -302 Z" fill="${EG.comb}"/>`;
    h2 += `<path d="M 136 -246 Q 146 -228 134 -220 Q 126 -232 130 -246 Z" fill="${EG.comb}"/>`;
  }
  h2 += `<path d="M 146 -280 L 182 -266 L 146 -254 Z" fill="${EG.beak}" stroke="${mix(EG.beak, '#000', 0.2)}" stroke-width="3" stroke-linejoin="round"/>`;
  const blink = ((t + x * 0.01) % 4.3) < 0.13;
  h2 += blink ? `<path d="M 110 -278 l 14 0" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="118" cy="-278" r="7" fill="${C.ink}"/><circle cx="120" cy="-281" r="2.4" fill="#fff"/>`;
  o1 += hg(h2);
  return `<g transform="translate(${x} ${y + dip}) scale(${s * dir} ${s})" opacity="${clamp(o)}">${o1}</g>`;
}
// ひよこ（右むき、足もとが (0,0)、s=1 で たかさ 110 くらい）
function chick(x, y, s, { dir = 1, t = 0, hop = 0, o = 1 } = {}) {
  const b = Math.abs(Math.sin(t * 5 + x * 0.02)) * hop;
  return `<g transform="translate(${x} ${y - b}) scale(${s * dir} ${s})" opacity="${clamp(o)}"><path d="M -10 -16 L -12 0 M 10 -16 L 12 0 M -22 0 L -4 0 M 4 0 L 22 0" stroke="${EG.leg}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <ellipse cx="0" cy="-44" rx="42" ry="34" fill="${EG.chick}" stroke="${EG.chickD}" stroke-width="4"/><circle cx="26" cy="-82" r="27" fill="${EG.chick}" stroke="${EG.chickD}" stroke-width="4"/><ellipse cx="14" cy="-58" rx="25" ry="16" fill="${EG.chick}"/>
    <path d="M -24 -50 Q -4 -64 12 -44 Q -6 -28 -24 -50 Z" fill="${EG.chickD}" opacity="0.55"/>
    <path d="M 50 -87 L 70 -80 L 50 -73 Z" fill="${EG.beak}"/><circle cx="34" cy="-88" r="4.5" fill="${C.ink}"/></g>`;
}
const barn = (x, y, s, roof = EG.roof) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-150" width="300" height="150" fill="${EG.barn}" stroke="${EG.barnD}" stroke-width="5"/><path d="M -172 -146 L 0 -240 L 172 -146 Z" fill="${roof}" stroke="${mix(roof, '#000000', 0.25)}" stroke-width="5" stroke-linejoin="round"/><rect x="-44" y="-96" width="88" height="96" rx="6" fill="${EG.barnD}"/><path d="M -44 -96 L 44 0 M 44 -96 L -44 0" stroke="${EG.barn}" stroke-width="5"/><rect x="-126" y="-116" width="52" height="40" fill="#fff3d6" stroke="${EG.barnD}" stroke-width="4"/><rect x="74" y="-116" width="52" height="40" fill="#fff3d6" stroke="${EG.barnD}" stroke-width="4"/></g>`;
const store = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-170" width="300" height="170" fill="#f4ead8" stroke="#b9a988" stroke-width="5"/><rect x="-164" y="-232" width="328" height="64" rx="10" fill="${C.blueUi}"/>${ctext(0, -198, 'スーパー', { size: 40, w: 900, fill: '#fff' })}<path d="M -150 -168 L 150 -168 L 166 -130 L -166 -130 Z" fill="${C.redUi}"/><rect x="-120" y="-108" width="100" height="108" fill="#cfe7ef" stroke="#8fb3c6" stroke-width="4"/><rect x="20" y="-108" width="100" height="70" fill="#cfe7ef" stroke="#8fb3c6" stroke-width="4"/></g>`;
// ふかじょうの あたためる きかい（まん中が (0,0)）
function incubator(t, k = 1) {
  let s = `<rect x="-170" y="-120" width="340" height="240" rx="22" fill="#e6ebee" stroke="#9aa9b2" stroke-width="6"/>`;
  s += `<rect x="-140" y="-92" width="220" height="184" rx="12" fill="${mix('#f4f1e8', EG.warmL, k)}" stroke="#9aa9b2" stroke-width="5"/>`;
  s += `<circle cx="-30" cy="0" r="120" fill="${EG.warm}" opacity="${0.16 * k}" filter="url(#soft)"/>`;
  [-44, 44].forEach((yy, r) => { s += `<line x1="-134" y1="${yy + 34}" x2="74" y2="${yy + 34}" stroke="#9aa9b2" stroke-width="5"/>`; for (let c = 0; c < 4; c++) s += egg(-104 + c * 50, yy + 4, 26, { rot: Math.sin(t * 0.9 + r) * 16 * k }); });
  // おんどけい
  s += `<rect x="108" y="-86" width="26" height="130" rx="13" fill="#fff" stroke="#9aa9b2" stroke-width="4"/><rect x="116" y="${44 - 96 * k - 8}" width="10" height="${96 * k + 8}" rx="5" fill="${C.red}"/><circle cx="121" cy="62" r="20" fill="${C.red}" stroke="#9aa9b2" stroke-width="4"/>`;
  return s;
}

// ---------- はいけい ----------
const kitchen = () => `<rect width="1920" height="1080" fill="#fdf1dc"/>` +
  `<rect x="150" y="150" width="340" height="230" rx="12" fill="#d6edfa" stroke="#c9a877" stroke-width="14"/><path d="M 320 150 L 320 380 M 150 265 L 490 265" stroke="#c9a877" stroke-width="10"/>${cloud(250, 230, 0.36)}` +
  `<rect x="0" y="800" width="1920" height="280" fill="#e9d2a8"/><rect x="0" y="792" width="1920" height="14" fill="#d2b684"/>`;
const tableK = (x, y, w) => `<rect x="${x - w / 2 + 40}" y="${y + 20}" width="26" height="${830 - y - 20}" fill="#a97a4c"/><rect x="${x + w / 2 - 66}" y="${y + 20}" width="26" height="${830 - y - 20}" fill="#a97a4c"/><rect x="${x - w / 2}" y="${y}" width="${w}" height="34" rx="10" fill="#c9965f" stroke="#a97a4c" stroke-width="4"/>`;
const farmBg = (t, id = 'fb') => skyRect(id, 0) + cloud(1180 + t * 5, 170, 0.7) + cloud(420 + t * 4, 230, 0.5, '#fff', 0.85) +
  `<path d="M 0 640 Q 480 560 960 630 T 1920 600 L 1920 1080 L 0 1080 Z" fill="${EG.grass}"/><path d="M 0 760 Q 620 690 1240 770 T 1920 750 L 1920 1080 L 0 1080 Z" fill="${EG.grass2}"/>`;
const strawNest = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="150" ry="30" fill="${EG.straw}" stroke="${EG.strawD}" stroke-width="5"/>${[-110, -70, -30, 10, 50, 90].map((dx, i) => `<path d="M ${dx} ${-6 + (i % 2) * 8} l 34 ${i % 2 ? -10 : 10}" stroke="${EG.strawD}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`;

// 1. つかみ：スーパーで かった たまご。あたためたら ひよこ？
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = kitchen() + tableK(1210, 664, 720);
    // かいものぶくろ と パック
    out += `<g transform="translate(1450 664)"><path d="M -86 0 L -74 -150 L 74 -150 L 86 0 Z" fill="#fff" stroke="#b9c6cc" stroke-width="5" stroke-linejoin="round"/><path d="M -34 -150 Q -34 -200 0 -200 Q 34 -200 34 -150" fill="none" stroke="#b9c6cc" stroke-width="7"/><rect x="-48" y="-104" width="96" height="44" rx="8" fill="${C.blueUi}"/>${ctext(0, -80, 'スーパー', { size: 22, w: 900, fill: '#fff' })}</g>`;
    out += pop(pack(0, 0, 1.2), t, cue(0) + 0.3, 1120, 578);
    out += lab(1120, 436, 'スーパーの たまご', win(t, cue(0) + 0.9, cue(1) - 0.1, 0.3), { col: EG.barnD, size: 46 });
    out += kidShow('B', t, 380, 842, { s: 0.56, start: 0.3, n: 1, bubble: false, look: [7, -2] });
    out += kidShow('S', t, 210, 842, { s: 0.56, start: 0.1, n: 0, look: [7, -2], size: 42 });
    // おもいうかべる：あたためたら ひよこ？
    const th = win(t, cue(1) + 0.3, cue(3) + 0.3, 0.35);
    if (th > 0) {
      const TX = 1440, TY = 256;
      let b = `<circle cx="${TX - 330}" cy="${TY + 200}" r="15" fill="#fff"/><circle cx="${TX - 285}" cy="${TY + 158}" r="25" fill="#fff"/>`;
      b += `<g filter="url(#shadow)"><ellipse cx="${TX}" cy="${TY}" rx="320" ry="180" fill="#fff"/></g>`;
      b += warmWaves(TX - 160, TY - 62, t, 0.8) + egg(TX - 160, TY + 20, 62);
      b += arrow2(TX - 80, TY + 20, TX + 10, TY + 20, C.ochre, 10);
      b += `<g opacity="0.55">${chick(TX + 130, TY + 84, 1.25, { t })}</g><ellipse cx="${TX + 140}" cy="${TY + 22}" rx="92" ry="84" fill="none" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/>`;
      b += text(TX + 250, TY - 76, '？', { size: 100, w: 900, fill: C.ochre });
      b += ctext(TX - 30, TY + 132, 'あたためたら…', { size: 34, w: 900, fill: EG.warm });
      out += g(b, { o: th });
    }
    out += pop(text(0, 0, '？', { size: 240, w: 900, fill: '#fff', extra: `stroke="${EG.barnD}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.6, 1440, 290);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="98" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">スーパーの <tspan fill="${EG.yolkD}">たまご</tspan>を あたためたら、</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="136" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#d99a00">ひよこ</tspan>は うまれる？</text>`, { x: 960, y: 570, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(warmWaves(-190, -74, t, 0.8) + egg(-190, 0, 60) + arrow2(-90, 0, 20, 0, C.ochre, 12) + chick(150, 62, 1.25, { t, hop: 8 }) + text(270, -50, '？', { size: 90, w: 900, fill: C.ochre }), t, t0 + 1.8, 940, 770);
    }
    return out;
  },
});

// 2. 予想（正解は 2番）
const OPTS = [['①', 'あたためつづけると、ひよこが うまれる'], ['②', 'ほとんど うまれない'], ['③', 'れいぞうこから だせば、すぐに うまれる']];
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    out += pop(text(0, 0, 'あたためたら、どう なる？', { size: 68, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(warmWaves(0, -70, t, 0.7) + egg(0, 0, 56) + text(110, -60, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 260);
    out += kidShow('B', t, 1720, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 470, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. めんどりは、おんどりが いなくても たまごを うむ。1にちに だいたい 1こ、1ねんで 300こ ほど
SCENES.push({
  id: 'hen',
  draw(t) {
    let out = farmBg(t) + topBadge();
    const HX = 480, HY = 770, layT = cue(1) + 1.8;
    out += strawNest(HX - 40, HY + 6, 1.5);
    // うんだ たまご（しっぽの 下に ぽこっ）
    const lay = prog(t, layT, 0.45);
    if (lay > 0) out += g(egg(0, 0, 46, { rot: -24 }), { x: HX - 236, y: HY - 40 - Math.sin(lay * Math.PI) * 26, s: Math.max(back(lay), 0.001) });
    out += lab(HX - 330, HY - 124, 'ぽこっ', win(t, layT + 0.1, layT + 1.6, 0.25), { col: EG.yolkD, size: 40 });
    const dip = Math.sin(prog(t, layT - 0.5, 0.7) * Math.PI) * 16;
    out += pop(hen(0, 0, 1.25, { t, dip }), t, cue(0) + 0.2, HX, HY);
    out += lab(HX - 20, 290, 'めんどり（めすの ニワトリ）', prog(t, cue(0) + 1.4, 0.3), { col: C.redUi, size: 44 });
    // おんどりは いなくても
    const rg = win(t, cue(1) + 0.3, cue(2) - 0.1, 0.3);
    if (rg > 0) {
      let r = `<ellipse cx="10" cy="-190" rx="290" ry="230" fill="#fff" opacity="0.45"/><g opacity="0.6">${hen(0, 0, 1.15, { rooster: true, dir: -1, t })}</g>`;
      r += `<ellipse cx="10" cy="-190" rx="290" ry="230" fill="none" stroke="${C.muted}" stroke-width="6" stroke-dasharray="16 14"/>`;
      r += lab(10, -470, 'おんどり（おす）', 1, { col: EG.male, size: 42 });
      r += g(cross(10, -190, 1.5), { o: prog(t, cue(1) + 1.1, 0.25), s: lerp(1.3, 1, eo(prog(t, cue(1) + 1.1, 0.3))) });
      r += lab(10, 62, 'いなくても うむ', prog(t, cue(1) + 1.5, 0.3), { col: C.red, size: 44 });
      out += g(r, { x: 1220, y: 730, o: rg });
    }
    out += kidShow('B', t, 1740, 846, { s: 0.56, start: cue(2) - 0.5, n: 0 });
    // 1しゅうかんの カレンダー
    const ck = prog(t, cue(3) - 0.2, 0.4);
    if (ck > 0) {
      const days = ['げつ', 'か', 'すい', 'もく', 'きん', 'ど', 'にち'], rest = 4, CW = 122;
      let c = card(920, 330) + ctext(0, -116, '1にちに だいたい 1こ', { size: 46, w: 900 });
      days.forEach((dname, i) => {
        const x = -3 * CW + i * CW;
        c += `<rect x="${x - CW / 2 + 6}" y="-76" width="${CW - 12}" height="200" rx="16" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/>` + ctext(x, -46, dname, { size: 30, w: 900, fill: C.muted });
        const st = cue(3) + 0.3 + i * 0.32;
        if (i === rest) c += g(ctext(x, 30, 'おやすみ', { size: 24, w: 900, fill: C.muted }) + ctext(x, 66, 'の ひも', { size: 22, w: 700, fill: C.muted }), { o: prog(t, st, 0.3) });
        else c += pop(egg(0, 0, 44), t, st, x, 44);
      });
      out += g(c, { x: 1310, y: 340, o: ck, s: lerp(0.95, 1, eo(ck)) });
      const mid = (cue(3) + cueE(3)) / 2;
      out += pop(badge('1ねんで 300こ ほど', { fill: EG.yolkD, size: 50, pad: 40 }), t, mid, 1180, 590);
    }
    return out;
  },
});

// 4. たまごが できるまで：きみ → しろみ → まく → から。じゅせいは いちばん はじめの いりぐちで
const TX0 = 330, TX1 = 1640;
const tubeY = x => 584 + 26 * Math.sin((x - TX0) / (TX1 - TX0) * Math.PI * 2.5);
const tubeSeg = (a, b) => { let d = ''; for (let x = a; x <= b + 0.1; x += 10) d += (d ? ' L ' : 'M ') + x + ' ' + tubeY(x).toFixed(1); return d; };
const ZONES = [[TX0, 560, 'いりぐち'], [560, 930, 'しろみが つく'], [930, 1170, 'まくが つく'], [1170, TX1, 'からが つく']];
// くだの 中の たまご（ねかせた 向き）。x の ばしょで しろみ・まく・からが つく
function tubeEgg(x, y, o = 1, done = 0) {
  const w = Math.max(done, clamp((x - 590) / 150)), m = Math.max(done, clamp((x - 960) / 90)), sh = Math.max(done, clamp((x - 1220) / 180));
  let s = '';
  if (w > 0) s += `<g transform="rotate(90) scale(${lerp(0.72, 1, w)})" opacity="${w}"><path d="${eggPath(64)}" fill="${EG.white}" stroke="${EG.whiteD}" stroke-width="4"/></g>`;
  s += `<circle r="38" fill="${EG.yolk}" stroke="${EG.yolkD}" stroke-width="4"/>` + germSpot(8, -14, 6);
  if (m > 0) s += `<g transform="rotate(90)" opacity="${m}"><path d="${eggPath(66)}" fill="none" stroke="#bfa772" stroke-width="5" stroke-dasharray="${sh > 0.5 ? '' : '10 7'}"/></g>`;
  if (sh > 0) s += `<g transform="rotate(90)">${egg(0, 0, 68, { o: sh })}</g>`;
  return g(s, { x, y, o });
}
SCENES.push({
  id: 'tube',
  draw(t) {
    let out = PAPER + topBadge();
    const pk = prog(t, cue(0) + 0.2, 0.5);
    // めんどりと、からだの 中を 大きく した わく
    out += `<path d="M 330 268 L 210 388 L 560 388 Z" fill="#fbe9df" opacity="${pk}"/>`;
    out += g(`<rect x="170" y="386" width="1620" height="412" rx="36" fill="#fff6ef" stroke="${EG.tubeD}" stroke-width="5" stroke-dasharray="18 14"/>`, { o: pk });
    out += pop(hen(0, 0, 0.62, { t }), t, 0.2, 300, 344);
    out += g(text(0, 0, 'たまごが できるまで', { size: 62, w: 900 }), { x: 980, y: 196, o: prog(t, 0.5, 0.4) });
    out += g(ctext(0, 0, 'めんどりの からだの なかの、ながい くだ', { size: 36, w: 900, fill: EG.tubeD }), { x: 980, y: 300, o: win(t, cue(0) + 1.0, cue(2) - 0.2, 0.3) });
    // くだ
    const dr = eo(prog(t, cue(0) + 0.4, 1.4)), xe = lerp(TX0, TX1, dr);
    if (dr > 0) {
      const y0 = tubeY(TX0);
      out += `<path d="M ${TX0 - 96} ${y0 - 118} L ${TX0 + 8} ${y0 - 70} L ${TX0 + 8} ${y0 + 70} L ${TX0 - 96} ${y0 + 118} Z" fill="${EG.z[0]}" stroke="${EG.tubeD}" stroke-width="8" stroke-linejoin="round"/>`;
      out += `<path d="${tubeSeg(TX0, xe)}" fill="none" stroke="${EG.tubeD}" stroke-width="156" stroke-linejoin="round"/>`;
      ZONES.forEach(([a, b], i) => { if (xe > a) out += `<path d="${tubeSeg(a, Math.min(b, xe))}" fill="none" stroke="${EG.z[i]}" stroke-width="140" stroke-linejoin="round"/>`; });
      ZONES.forEach(([a], i) => { if (i && xe > a) out += `<line x1="${a}" y1="${tubeY(a) - 70}" x2="${a}" y2="${tubeY(a) + 70}" stroke="${EG.tubeD}" stroke-width="4" stroke-dasharray="10 9"/>`; });
    }
    // たまごの うごき
    const c1 = cue(1), D1 = cueE(1) - c1;
    const KF = [[0, TX0 - 40], [0.26, TX0 - 30], [0.44, 745], [0.5, 745], [0.64, 1050], [0.7, 1050], [0.88, 1410], [1, 1410]];
    let ex = null, done = 0;
    if (t >= c1 + 0.1) {
      const u = clamp((t - c1) / D1);
      for (let i = 0; i < KF.length - 1; i++) if (u >= KF[i][0] && u <= KF[i + 1][0]) ex = lerp(KF[i][1], KF[i + 1][1], eio((u - KF[i][0]) / (KF[i + 1][0] - KF[i][0])));
      const outK = eio(prog(t, cue(2) + 0.8, 0.9));
      if (outK > 0) { ex = lerp(1410, 1730, outK); done = 1; }
    }
    // ばしょの なまえ（たまごが いる ところは こく）
    ZONES.forEach(([a, b, name], i) => {
      const on = ex !== null && !done && ex >= a - 60 && ex < b;
      out += lab((a + b) / 2 + (i === 0 ? -30 : 0), 744, name, prog(t, cue(0) + 1.4 + i * 0.3, 0.3), { col: on ? C.redUi : C.muted, size: on ? 40 : 36 });
    });
    const fert = prog(t, cue(3) - 0.2, 0.4);
    if (ex !== null) {
      const yy = ex > TX1 ? lerp(tubeY(TX1), 600, clamp((ex - TX1) / 90)) : tubeY(Math.max(ex, TX0));
      out += tubeEgg(ex, yy, Math.min(prog(t, c1 + 0.1, 0.3), 1 - 0.0 * fert), done);
      out += lab(TX0 + 110, 436, 'はじめは きみだけ', win(t, c1 + 0.4, c1 + D1 * 0.3, 0.25), { col: EG.yolkD, size: 38 });
      out += lab(1690, 470, 'ぽこっ', win(t, cue(2) + 1.5, cue(3) - 0.3, 0.25), { col: EG.yolkD, size: 40 });
    }
    // ぜんぶで 25〜26じかん ほど
    out += pop(`<circle cx="-350" cy="0" r="40" fill="#fff" stroke="${C.ochre}" stroke-width="8"/><path d="M -350 -22 L -350 0 L -334 10" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + g(badge('ぜんぶで 25〜26じかん ほど', { fill: C.ochre, size: 42 }), { x: 60, y: 0 }), t, cue(2) + 0.1, 960, 300, { end: cue(3) - 0.1 });
    // じゅせい：いりぐちで、おとうさんの もとと おかあさんの もとが くっつく
    if (fert > 0) {
      const FX = TX0 - 34, FY = tubeY(TX0), c3 = cue(3), D3 = cueE(3) - c3, meet = c3 + D3 * 0.72;
      let f = `<circle cx="${FX}" cy="${FY}" r="118" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="18 14" stroke-dashoffset="${-t * 20}"/>`;
      f += pop(`<circle r="38" fill="${EG.yolk}" stroke="${EG.yolkD}" stroke-width="4"/>` + germSpot(8, -14, 7), t, c3 + 0.3, FX, FY);
      // おとうさんの もと（くだの おくから いりぐちへ）
      const mk = eio(prog(t, c3 + D3 * 0.3, D3 * 0.42)), gone = prog(t, meet, 0.3);
      if (prog(t, c3 + D3 * 0.3, 0.2) > 0 && gone < 1) for (let i = 0; i < 6; i++) {
        const sx = 760 + i * 46, x = lerp(sx, FX + 46 + (i % 3) * 14, mk), y = lerp(tubeY(sx) + (i % 2 ? 26 : -26), FY - 14 + (i - 2.5) * 9, mk) + Math.sin(t * 9 + i) * 5 * (1 - mk);
        f += `<g opacity="${(1 - gone) * prog(t, c3 + D3 * 0.3, 0.3)}"><path d="M ${x + 8} ${y} q 10 ${Math.sin(t * 12 + i) * 7} 22 0" fill="none" stroke="${EG.male}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="${EG.male}"/></g>`;
      }
      f += tag(900, tubeY(900) - 20, 1040, 440, 'おとうさんの もと', win(t, c3 + D3 * 0.3 + 0.2, meet, 0.25), { col: EG.male, size: 38 });
      f += tag(FX + 8, FY - 14, FX + 300, 440, 'おかあさんの もと', win(t, c3 + 0.8, meet + 0.3, 0.25), { col: C.redUi, size: 38 });
      const sp = prog(t, meet, 0.4);
      f += sparkle(FX + 8, FY - 14, 60 * back(sp), sp > 0 ? 1 - prog(t, meet + 0.5, 0.5) : 0) + sparkle(FX + 60, FY - 66, 30 * back(sp), sp > 0 ? 1 - prog(t, meet + 0.6, 0.5) : 0);
      f += pop(badge('じゅせい', { fill: C.red, size: 60, pad: 48 }), t, cue(4) + 0.3, 660, 300);
      // しろみ・まく・からは その あと
      const af = prog(t, (cue(4) + cueE(4)) / 2 - 0.2, 0.4);
      if (af > 0) f += g(arrow2(870, 300, 1700, 300, C.ink, 9) + lab(1270, 300, 'しろみ・まく・からは その あと', 1, { col: C.ink, size: 40 }), { o: af });
      out += g(f, { o: fert });
    }
    return out;
  },
});

// 5. スーパーの たまごは、めんどりだけの のうじょう。ひよこに なる たまごは、おんどりも いる べつの のうじょう → ふかじょう
SCENES.push({
  id: 'farm',
  draw(t) {
    let out = PAPER + topBadge();
    // うえ：めんどりだけの のうじょう → パック → スーパー
    const a0 = prog(t, cue(0) - 0.1, 0.4);
    let a = `<rect x="110" y="150" width="1700" height="300" rx="34" fill="#eef6e8"/><rect x="110" y="404" width="1700" height="46" rx="0" fill="${EG.grass}" opacity="0.55"/>`;
    a += barn(310, 430, 0.82);
    [[520, 1, 0], [640, -1, 1.3], [750, 1, 2.1]].forEach(([x, dir, ph], i) => { a += pop(hen(0, 0, 0.36, { dir, t: t + ph, peck: Math.max(0, Math.sin(t * 1.7 + ph * 2)) * (i === 1 ? 1 : 0) }), t, cue(0) + 0.3 + i * 0.2, x, 436); });
    a += lab(500, 200, 'めんどりだけの のうじょう', prog(t, cue(0) + 0.9, 0.3), { col: C.redUi, size: 40 });
    const a1 = prog(t, cue(0) + 1.8, 0.3), a2 = prog(t, cue(0) + 2.8, 0.3);
    a += g(arrow2(850, 330, 960, 330, C.ink, 11), { o: a1 }) + pop(pack(0, 0, 0.82), t, cue(0) + 2.0, 1140, 330);
    a += g(arrow2(1318, 330, 1420, 330, C.ink, 11), { o: a2 }) + pop(store(0, 0, 0.84), t, cue(0) + 3.0, 1610, 436);
    a += lab(750, 262, 'おんどりは いない', prog(t, cue(1) + 0.2, 0.3), { col: EG.male, size: 34 });
    a += pop(badge('むせいらん', { fill: C.redUi, size: 42 }), t, cue(1) + 1.6, 1140, 212);
    a += g(ctext(1140, 420, 'じゅせい して いない', { size: 30, w: 900, fill: C.redUi }), { o: prog(t, cue(1) + 1.9, 0.3) });
    // はじめは まん中に 大きく。下の だんが 出る ときに 上へ よる
    const up = eio(prog(t, cue(2) - 0.6, 0.7));
    out += g(`<g transform="translate(960 ${lerp(460, 300, up)}) scale(${lerp(1.08, 1, up)}) translate(-960 -300)">${a}</g>`, { o: a0 });
    // した：おんどりも いる のうじょう → ふかじょう → ひよこ
    const b0 = prog(t, cue(2) - 0.1, 0.4);
    if (b0 > 0) {
      let b = `<rect x="110" y="480" width="1700" height="340" rx="34" fill="#fdf0df"/><rect x="110" y="774" width="1700" height="46" fill="${EG.grass}" opacity="0.55"/>`;
      b += barn(310, 800, 0.82, EG.roof2);
      b += pop(hen(0, 0, 0.44, { rooster: true, t }), t, cue(2) + 0.5, 530, 806);
      [[660, -1, 0.7], [760, 1, 1.9]].forEach(([x, dir, ph], i) => { b += pop(hen(0, 0, 0.36, { dir, t: t + ph }), t, cue(2) + 0.8 + i * 0.2, x, 806); });
      b += lab(500, 532, 'おんどりも いる のうじょう', prog(t, cue(2) + 1.0, 0.3), { col: EG.male, size: 40 });
      const eg = prog(t, cue(2) + 2.2, 0.3);
      b += g(arrow2(850, 690, 940, 690, C.ink, 11), { o: prog(t, cue(3) - 0.1, 0.3) });
      b += pop(egg(0, 0, 40) + g(ctext(0, 0, 'ひよこに なる たまご', { size: 28, w: 900, fill: EG.yolkD }), { y: 58 }), t, cue(2) + 2.2, 880 + 0 * eg, 566, { end: cue(3) + 0.1 });
      // ふかじょう
      const hk = prog(t, cue(3) + 0.6, 1.2);
      b += pop(incubator(t, hk), t, cue(3) + 0.1, 1130, 662, { s: 0.92 });
      b += lab(1130, 520, 'ふかじょう', prog(t, cue(3) + 0.3, 0.3), { col: EG.warm, size: 40 });
      const D3 = cueE(3) - cue(3);
      b += pop(badge('21にち', { fill: C.ochre, size: 40, pad: 26 }), t, cue(3) + D3 * 0.3, 1020, 800) + pop(badge('やく 37ど', { fill: C.red, size: 40, pad: 26 }), t, cue(3) + D3 * 0.5, 1250, 800);
      const ck = cue(3) + D3 * 0.82;
      b += g(arrow2(1318, 690, 1410, 690, C.ink, 11), { o: prog(t, ck - 0.2, 0.3) });
      [[1500, 0.9], [1610, 1.05], [1716, 0.9]].forEach(([x, s], i) => { b += pop(chick(0, 0, s, { t: t + i, hop: 10, dir: i === 2 ? -1 : 1 }), t, ck + i * 0.2, x, 760); });
      b += lab(1610, 600, 'ひよこ', prog(t, ck + 0.5, 0.3), { col: EG.chickD, size: 40 });
      out += g(b, { o: b0 });
    }
    return out;
  },
});

// 6. きみの うえの しろい てん「はい」。むせいらんは ぎざぎざの てん、じゅせいした たまごは うすい わっか。カラザは はい では ない
SCENES.push({
  id: 'germ',
  draw(t) {
    let out = PAPER + topBadge();
    const cmp = eio(prog(t, cue(2) - 0.2, 0.7)) * (1 - eio(prog(t, cue(5) - 0.5, 0.7)));
    const ch = prog(t, cue(5) - 0.1, 0.4);
    const EX = lerp(960, 420, cmp), EY = lerp(500, 500, cmp), R = lerp(150, 104, cmp);
    // さら
    out += `<ellipse cx="${EX}" cy="${EY + 10}" rx="${R * 2.5}" ry="${R * 2.0}" fill="#fff" stroke="${C.line}" stroke-width="6" filter="url(#shadow)"/><ellipse cx="${EX}" cy="${EY + 10}" rx="${R * 2.1}" ry="${R * 1.66}" fill="none" stroke="${C.line}" stroke-width="4"/>`;
    out += pop(cracked(0, 0, R, { kind: 'spot', hiCh: ch }), t, cue(0) + 0.2, EX, EY);
    const gx = EX + GERM_AT[0] * R, gy = EY + GERM_AT[1] * R;
    // しろい てん → はい
    const ring = win(t, cue(0) + 1.6, cue(2) - 0.3, 0.3);
    out += g(`<circle cx="${gx}" cy="${gy}" r="${30 + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="7"/>`, { o: ring });
    out += tag(gx + 24, gy - 20, 1420, 330, 'ちいさな しろい てん', win(t, cue(0) + 1.8, cue(1) - 0.1, 0.25), { col: C.red, size: 44 });
    out += tag(gx + 24, gy - 20, 1420, 330, '「はい」', win(t, cue(1) + 0.1, cue(2) - 0.3, 0.25), { col: C.red, size: 52 });
    const hy = (cue(1) + cueE(1)) / 2;
    const hO = win(t, hy, cue(2) - 0.3, 0.3);
    if (hO > 0) out += g(`<rect x="-250" y="-125" width="500" height="250" rx="30" fill="#fff" stroke="${EG.chickD}" stroke-width="5"/>` + ctext(0, -78, 'じゅせい すると、', { size: 38, w: 900, fill: C.ink }) + ctext(0, -26, 'ここから ひよこが そだつ', { size: 38, w: 900, fill: C.ink }) + chick(-10, 104, 0.9, { t, hop: 8 }), { x: 1620, y: 540, o: hO });
    out += kidShow('K', t, 1730, 846, { s: 0.62, start: cue(0) + 1.0, n: 0, bubble: false, end: cue(5) - 0.4 });
    // くらべる
    if (cmp > 0.01) {
      const CY = 430, RR = 170, k3 = prog(t, cue(3) - 0.1, 0.4), k4 = prog(t, cue(4) - 0.1, 0.4);
      let c = g(lab(0, 0, 'むせいらんにも ある。でも かたちが ちがう', 1, { col: C.ink, size: 40 }), { x: 1270, y: 180, o: win(t, cue(2) + 0.3, cue(5) - 0.6, 0.3) });
      c += closeup(1040, CY, RR, 'spot', k3, lerp(0.9, 1, eo(k3))) + closeup(1500, CY, RR, 'ring', k4, lerp(0.9, 1, eo(k4)));
      c += g(badge('むせいらん', { fill: C.redUi, size: 38, pad: 26 }), { x: 1040, y: CY + RR + 56, o: k3 }) + g(ctext(1040, CY + RR + 120, 'ふちが ぎざぎざの', { size: 34, w: 900 }) + ctext(1040, CY + RR + 164, 'まっしろな てん', { size: 34, w: 900 }), { o: prog(t, cue(3) + 0.6, 0.3) });
      c += g(badge('じゅせいした たまご', { fill: EG.male, size: 38, pad: 26 }), { x: 1500, y: CY + RR + 56, o: k4 }) + g(ctext(1500, CY + RR + 120, 'うすい しろい', { size: 34, w: 900 }) + ctext(1500, CY + RR + 164, 'わっか', { size: 34, w: 900 }), { o: prog(t, cue(4) + 0.6, 0.3) });
      const note = prog(t, (cue(4) + cueE(4)) / 2, 0.3);
      c += g(`<rect x="-330" y="-34" width="660" height="68" rx="34" fill="${C.ochreSoft}"/>` + ctext(0, 2, 'みえかたは、たまごごとに ちがうよ', { size: 34, w: 900, fill: C.ochre }), { x: 500, y: 790, o: note });
      out += g(c, { o: clamp(cmp * 1.3) });
    }
    // カラザ
    if (ch > 0) {
      const lx = EX - R * 1.36, rx = EX + R * 1.36;
      let k = `<ellipse cx="${lx}" cy="${EY}" rx="${R * 0.42}" ry="${R * 0.26}" fill="none" stroke="${C.blueUi}" stroke-width="6"/><ellipse cx="${rx}" cy="${EY}" rx="${R * 0.42}" ry="${R * 0.26}" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`;
      k += tag(lx, EY - R * 0.26, 520, 250, 'カラザ（しろい ひも）', 1, { col: C.blueUi, size: 42 }) + tag(rx, EY - R * 0.26, 1420, 250, 'カラザ（しろい ひも）', 1, { col: C.blueUi, size: 42 });
      const no = prog(t, (cue(5) + cueE(5)) / 2 + 0.2, 0.3);
      k += g(lab(1500, 520, 'はい では ない', 1, { col: C.red, size: 44 }) + lab(420, 520, 'はい では ない', 1, { col: C.red, size: 44 }), { o: no });
      k += tag(gx + 8, gy - 10, 960, 166, '「はい」は こっち', no, { col: C.red, size: 42 });
      out += g(k, { o: ch });
    }
    return out;
  },
});

// 7. あたためて 10か ほど：ひかりを あてると、そだって いる たまごは くらく、むせいらんは あかるく すける
function candleEgg(x, y, r, lit, grow, t) {
  let s = `<defs><radialGradient id="ce${grow ? 1 : 0}" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stop-color="${grow ? '#c8642e' : '#fff6c0'}"/><stop offset="1" stop-color="${grow ? '#8a3a1c' : '#ffb347'}"/></radialGradient></defs>`;
  // かいちゅうでんとう（下から）
  s += `<rect x="${-r * 0.42}" y="${r * 1.05}" width="${r * 0.84}" height="${r * 0.98}" rx="14" fill="#5b6770" stroke="#39434b" stroke-width="5"/><rect x="${-r * 0.56}" y="${r * 0.92}" width="${r * 1.12}" height="${r * 0.3}" rx="10" fill="#7b8791" stroke="#39434b" stroke-width="5"/>`;
  if (lit > 0) s += `<ellipse cx="0" cy="0" rx="${r * 1.5}" ry="${r * 1.7}" fill="${grow ? '#d2602a' : '#ffd66b'}" opacity="${(grow ? 0.3 : 0.6) * lit}" filter="url(#glow)"/>`;
  s += `<path d="${eggPath(r)}" fill="${mix('#6f675a', EG.shell, 0.25)}" stroke="#4d463c" stroke-width="5"/>`;
  if (lit > 0) {
    s += `<g opacity="${lit}"><path d="${eggPath(r)}" fill="url(#ce${grow ? 1 : 0})" stroke="${grow ? '#6e2c14' : '#e79a2e'}" stroke-width="5"/>`;
    if (grow) {
      s += `<path d="M ${-r * 0.5} ${-r * 0.78} Q 0 ${-r * 0.58} ${r * 0.5} ${-r * 0.78} Q ${r * 0.3} ${-r} 0 ${-r} Q ${-r * 0.3} ${-r} ${-r * 0.5} ${-r * 0.78} Z" fill="#f0a35c" opacity="0.75"/>`;
      s += `<ellipse cx="${r * 0.04}" cy="${r * 0.22}" rx="${r * 0.44}" ry="${r * 0.5}" fill="#3d160b" opacity="0.9"/>`;
      s += `<path d="M ${-r * 0.3} ${r * 0.1} Q ${-r * 0.6} ${-r * 0.1} ${-r * 0.58} ${-r * 0.4} M ${r * 0.34} ${r * 0.0} Q ${r * 0.62} ${-r * 0.2} ${r * 0.5} ${-r * 0.5} M ${-r * 0.2} ${r * 0.6} Q ${-r * 0.5} ${r * 0.7} ${-r * 0.56} ${r * 0.4}" fill="none" stroke="#5a1c0e" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`;
    } else {
      s += `<ellipse cx="0" cy="${r * 0.2}" rx="${r * 0.4}" ry="${r * 0.42}" fill="#ffc94f" opacity="0.5"/><ellipse cx="${-r * 0.3}" cy="${-r * 0.4}" rx="${r * 0.13}" ry="${r * 0.24}" fill="#fff" opacity="0.8" transform="rotate(22 ${-r * 0.3} ${-r * 0.4})"/>`;
    }
    s += `</g>`;
  }
  return g(s, { x, y });
}
SCENES.push({
  id: 'warm', night: true,
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.night}"/>` + topBadge(true);
    const c0 = cue(0), D0 = cueE(0) - c0, litT = c0 + D0 * 0.55, lit = eo(prog(t, litT, 0.6));
    const LX = 620, RX = 1300, EY = 400, R = 140;
    const dimL = 1 - 0.55 * prog(t, cue(2) - 0.1, 0.5);
    out += `<rect x="0" y="${EY + R * 2.03}" width="1920" height="500" fill="${C.night2}"/>`;
    out += g(candleEgg(LX, EY, R, lit, true, t), { o: dimL }) + candleEgg(RX, EY, R, lit, false, t);
    out += pop(badge('あたためて 10か ほど', { fill: EG.warm, size: 46, pad: 36 }), t, c0 + 0.5, 960, 156, { end: cue(2) + 0.6 });
    out += g(ctext(960, 770, 'くらい ところで、ひかりを あてると…', { size: 44, w: 900, fill: '#fff3c4' }), { o: win(t, litT - 0.6, cue(1) - 0.2, 0.3) });
    const c1 = cue(1), D1 = cueE(1) - c1;
    out += g(lab(LX, 732, 'そだって いる たまご', 1, { col: C.redUi, size: 42 }) + ctext(LX, 796, 'なかが くらい', { size: 40, w: 900, fill: '#f4efe2' }), { o: prog(t, c1 + 0.2, 0.3) * dimL });
    out += g(lab(RX, 732, 'むせいらん', 1, { col: C.ochre, size: 42 }) + ctext(RX, 796, 'あかるく すける', { size: 40, w: 900, fill: '#fff3c4' }), { o: prog(t, c1 + D1 * 0.55, 0.3) });
    // むせいらんは、あたためても そだつ ものが ない
    const n2 = prog(t, cue(2) + 0.2, 0.4);
    if (n2 > 0) {
      out += g(`<ellipse cx="${RX}" cy="${EY}" rx="${R * 1.16}" ry="${R * 1.26}" fill="none" stroke="#fff3c4" stroke-width="7" stroke-dasharray="16 14" stroke-dashoffset="${-t * 18}"/>`, { o: n2 });
      out += warmWaves(RX + 250, EY + 60, t, 1.2, n2) + warmWaves(RX - 250, EY + 60, t, 1.2, n2);
      out += pop(badge('あたためても、そだつ ものが ない', { fill: C.ochre, size: 44, pad: 34 }), t, cue(2) + 1.0, 960, 156);
    }
    return out;
  },
});

// 8. 正解と みてみよう
const grownHand = (x, y, s = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><path d="M -30 40 L -30 -10 Q -30 -30 -12 -30 L 30 -30 Q 52 -30 52 -12 Q 52 4 34 6 L 20 8 L 20 40 Z" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5" stroke-linejoin="round"/><rect x="-40" y="34" width="70" height="60" rx="10" fill="${C.blueUi}"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NXc = -480, as = OPTS[1][1];
      let a = pop(card(1140, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.accent}"/>` + text(NXc, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 900, 64, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const D0 = cueE(0) - cue(0), s0 = cue(0) + D0 * 0.42;
      a += chipsRow([['めんどりだけの のうじょう', C.redUi], ['じゅせい して いない', EG.male], ['あたためても そだたない', EG.warm]], t, 960, 560, { start: s0, step: 1.1, size: 40, gap: 24 });
      a += pop(hen(0, 0, 0.42, { t }), t, s0, 420, 760) + pop(cracked(0, 0, 54, { kind: 'spot' }), t, s0 + 1.1, 975, 700) + pop(warmWaves(0, -66, t, 0.7) + egg(0, 0, 54) + g(cross(0, 0, 0.5), { x: 150, y: -10 }) + `<g opacity="0.5">${chick(150, 44, 0.9, { t })}</g>`, t, s0 + 2.2, 1470, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const spotIc = `<circle r="34" fill="${EG.yolk}" stroke="${EG.yolkD}" stroke-width="4"/>` + germSpot(4, -6, 12);
      const items = [
        [g(eyeIcon(0.3)), [['おとなが たまごを わったら、', cue(1)], ['きみの てっぺんを みて みよう', cue(1)]], C.ink],
        [spotIc, [['しろい てんは、ぎざぎざ？ わっか？', cue(2)], ['カラザとも みくらべよう', cue(2)]], C.ink],
        [warnIcon(0.5), [['わるのは おとな。なまの たまごを', cue(4)], ['さわったら、てを あらおう', cue(4)]], C.red],
        [warnIcon(0.5), [['たまごを あたためて ためさない', cue(5)], ['ひよこは、ほんや どうが、どうぶつえんで', cue(6)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 940, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 322 + i * 136;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - 26 + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: i === 3 && j === 1 ? C.accent : col }), { o: prog(t, st, 0.35) }); });
      });
      // 絵
      const PX = 1540, PYc = 392, ph = (s, e) => win(t, s, e, 0.3);
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① おとなが わった たまごの、きみの てっぺんを 見る
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf1dc"/><ellipse cx="0" cy="20" rx="240" ry="150" fill="#fff" stroke="${C.line}" stroke-width="6"/>`;
        q += cracked(0, 14, 66, { kind: 'spot' });
        q += `<circle cx="${GERM_AT[0] * 66}" cy="${14 + GERM_AT[1] * 66}" r="${22 + Math.sin(t * 5) * 2}" fill="none" stroke="${C.red}" stroke-width="6"/>`;
        q += lab(150, -140, 'きみの てっぺん', 1, { col: C.red, size: 32 }) + `<line x1="110" y1="-112" x2="${GERM_AT[0] * 66 + 16}" y2="${14 + GERM_AT[1] * 66 - 18}" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>`;
        q += ctext(-160, -150, 'わるのは おとな', { size: 30, w: 900, fill: C.accent });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② ぎざぎざ？ わっか？ カラザとも くらべる
      const p2 = ph(cue(2) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf1dc"/>`;
        q += closeup(-150, -50, 96, 'spot') + closeup(150, -50, 96, 'ring');
        q += ctext(-150, 82, 'ぎざぎざ？', { size: 34, w: 900, fill: C.redUi }) + ctext(150, 82, 'わっか？', { size: 34, w: 900, fill: EG.male });
        q += `<path d="M -70 142 q -14 -12 -28 0 t -28 0 t -28 0" fill="none" stroke="${EG.whiteD}" stroke-width="15" stroke-linecap="round"/><path d="M -70 142 q -14 -12 -28 0 t -28 0 t -28 0" fill="none" stroke="#f1e9d2" stroke-width="9" stroke-linecap="round"/>` + text(-40, 144, 'カラザは しろい ひも', { size: 30, w: 900, fill: C.blueUi, anchor: 'start' });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ てを あらう
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#e6f1f6"/>`;
        q += `<path d="M -40 -190 L -40 -120 Q -40 -92 -12 -92 L 30 -92 L 30 -66" fill="none" stroke="#9aa9b2" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
        for (let i = 0; i < 4; i++) { const yy = -50 + ((t * 160 + i * 34) % 120); q += `<path d="M 30 ${yy} q -9 14 0 22 q 9 -8 0 -22 Z" fill="${C.blue}" opacity="0.8"/>`; }
        const hand = (flip, rot) => `<g transform="translate(${30 + flip * 52} ${96 + Math.sin(t * 6) * 4 * flip}) scale(${flip} 1) rotate(${rot})"><rect x="-90" y="-30" width="150" height="60" rx="30" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><rect x="-10" y="-56" width="34" height="50" rx="17" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><rect x="40" y="-34" width="80" height="68" rx="10" fill="${C.blueUi}"/></g>`;
        q += hand(1, 24) + hand(-1, 24);
        [[-90, 60, 16], [130, 50, 12], [-30, 30, 10], [90, 110, 9], [-120, 120, 11]].forEach(([x, y, r], i) => { q += `<circle cx="${x}" cy="${y + Math.sin(t * 3 + i) * 5}" r="${r}" fill="#fff" stroke="#b9d6e4" stroke-width="3" opacity="0.9"/>`; });
        q += ctext(0, -150, '', { size: 30 }) + lab(150, -130, 'てを あらおう', 1, { col: C.blueUi, size: 34 });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p3 });
      }
      // ④ あたためて ためさない → ほんや どうが、どうぶつえんで
      const p4 = ph(cue(5) - 0.1, cue(6) - 0.1);
      if (p4 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf1dc"/>`;
        q += g(pack(0, 20, 0.86) + warmWaves(-80, -60, t, 1) + warmWaves(80, -60, t, 1), { x: 0, y: -10 }) + g(noSign(128), { x: 0, y: -22 });
        q += ctext(0, 164, 'あたためて ためさない', { size: 34, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      const p5 = prog(t, cue(6) - 0.1, 0.3);
      if (p5 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#eef6e8"/>`;
        // ほん
        q += `<g transform="translate(-20 -6)"><path d="M -230 -110 Q -120 -140 0 -100 Q 120 -140 230 -110 L 230 110 Q 120 80 0 120 Q -120 80 -230 110 Z" fill="#fff" stroke="${C.blueUi}" stroke-width="8" stroke-linejoin="round"/><line x1="0" y1="-100" x2="0" y2="120" stroke="${C.blueUi}" stroke-width="6"/>`;
        q += `<path d="${eggPath(46)}" transform="translate(-120 0)" fill="${EG.shell}" stroke="${EG.shellD}" stroke-width="5"/><path d="M -150 -6 l 14 12 l 12 -14 l 14 14 l 12 -12 l 10 8" transform="translate(0 0)" fill="none" stroke="${EG.shellD}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
        q += chick(104, 56, 1.1, { t, hop: 8 }) + `</g>`;
        q += ctext(0, 160, 'ほんや どうが、どうぶつえんで', { size: 32, w: 900, fill: C.accent });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p5 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      // おねえちゃん：「ぎざぎざ だった！」
      const SX = 1740, SY = 846, SS = 0.46, faceY = SY - KID_HEAD.S[2] * SS;
      out += g(kidShow('S', t, SX, SY, { s: SS, start: cue(1) + 0.8, n: 0, bubble: false }), { o: bO });
      out += talkBubble('S', 1370, faceY + 30, SX - 60, faceY + 6);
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
    out += g(text(0, 0, 'くわしくは サイトの「スーパーの たまごを あたためたら、ひよこは うまれる？」へ', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 786, o: prog(t, 2.0, 0.5) });
    out += g(text(0, 0, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 834, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
