// みのまわり図鑑 動画「目が悪いと、どんなふうに見えるの？」（道具は sora/ と同じ）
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
const TOPIC = 'めの みえかた';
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
// みのまわり図鑑 動画「目が 悪いと、どんなふうに 見えるの？」（めの みえかた・近視）
// 出どころ：everyday-trivia trivia/myopia.md（目の しくみは trivia/eye-basics.md）
// 色の約束：ひかり＝きいろ、スクリーン（もうまく）＝だいだい、ひかりが あつまる ところ＝あか、メガネの レンズ＝みずいろ

// ---------- 目の道具 ----------
const EY = {
  ball: '#fffaf2', ballLn: '#b9a48a', cornea: '#bfe4f5', corneaLn: '#5aa7d0', lens: '#d6eefa', iris: '#8a5a3a',
  retina: '#f08a24', retinaDk: '#c8641a', ray: '#f6b500', rayDk: '#d99a00', focus: '#e8412c',
  glass: '#cdeaf7', glassLn: '#35657f', skin: '#f6d6bd', skinLn: '#d9a888', hair: '#3a2a22', knit: '#5d7fa8', knitDk: '#4b698f',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきの ラベル（指す点が px, py。ラベルの まん中が bx, by）
function callout(px, py, bx, by, str, { fill = C.ink, size = 36, o = 1 } = {}) {
  if (o <= 0.001) return '';
  return g(`<line x1="${px}" y1="${py}" x2="${bx}" y2="${by}" stroke="${fill}" stroke-width="5" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="9" fill="${fill}"/>` + g(badge(str, { fill, size }), { x: bx, y: by }), { o });
}
// きらっ（ぴったりの しるし）
function spark(x, y, t, st, col = EY.focus) {
  const k = prog(t, st, 0.7); if (k <= 0 || k >= 1) return '';
  let o = '';
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r0 = 22 + 30 * eo(k), r1 = r0 + 22 * (1 - k); o += `<line x1="${x + Math.cos(a) * r0}" y1="${y + Math.sin(a) * r0}" x2="${x + Math.cos(a) * r1}" y2="${y + Math.sin(a) * r1}" stroke="${col}" stroke-width="7" stroke-linecap="round" opacity="${1 - k}"/>`; }
  return o;
}

// 目玉を 横から 見た ところ。前（左）が x0 = cx - R。e だけ 後ろ（右）へ のびる。
function eyeGeo(cx, cy, R, e = 0) {
  const x0 = cx - R, rx = R + e / 2, ecx = cx + e / 2;
  const retX = y => ecx + (rx - 9) * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / (R - 9), 2)));
  return { cx, cy, R, e, x0, rx, ecx, back: cx + R + e, retX, lensX: x0 + 82, fxN: cx + R - 9 };
}
function eyeDraw(G, { ghost = 0, glow = 0 } = {}) {
  const { cx, cy, R, x0, rx, ecx } = G;
  let o = `<path d="M ${ecx + rx * 0.86} ${cy + R * 0.34} L ${ecx + rx + 96} ${cy + R * 0.34 + 62}" stroke="#d9c39a" stroke-width="62" stroke-linecap="round"/><path d="M ${ecx + rx * 0.86} ${cy + R * 0.34} L ${ecx + rx + 96} ${cy + R * 0.34 + 62}" stroke="#f1dfb8" stroke-width="46" stroke-linecap="round"/>`;
  o += `<ellipse cx="${ecx}" cy="${cy}" rx="${rx}" ry="${R}" fill="${EY.ball}" stroke="${EY.ballLn}" stroke-width="10"/>`;
  if (ghost > 0) o += `<path d="M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx} ${cy + R}" fill="none" stroke="${C.muted}" stroke-width="6" stroke-dasharray="14 12" opacity="${ghost}"/>`;
  // スクリーン（もうまく）
  const pts = []; for (let i = 0; i <= 28; i++) { const a = (-68 + i * 136 / 28) * Math.PI / 180; pts.push(`${(ecx + (rx - 11) * Math.cos(a)).toFixed(1)} ${(cy + (R - 11) * Math.sin(a)).toFixed(1)}`); }
  if (glow > 0) o += `<path d="M ${pts.join(' L ')}" fill="none" stroke="${EY.retina}" stroke-width="40" stroke-linecap="round" opacity="${0.45 * glow}" filter="url(#soft)"/>`;
  o += `<path d="M ${pts.join(' L ')}" fill="none" stroke="${EY.retina}" stroke-width="14" stroke-linecap="round"/>`;
  // 前の まど（かくまく）・ひとみの まわり・レンズ
  const a = 24, ya = R * Math.sqrt(1 - Math.pow((rx - a) / rx, 2));
  o += `<path d="M ${x0 + a} ${cy - ya} Q ${x0 - 74} ${cy} ${x0 + a} ${cy + ya} Q ${x0 + 4} ${cy} ${x0 + a} ${cy - ya} Z" fill="${EY.cornea}" stroke="${EY.corneaLn}" stroke-width="8" stroke-linejoin="round"/>`;
  o += `<rect x="${x0 + 38}" y="${cy - 118}" width="14" height="74" rx="7" fill="${EY.iris}"/><rect x="${x0 + 38}" y="${cy + 44}" width="14" height="74" rx="7" fill="${EY.iris}"/>`;
  o += `<ellipse cx="${G.lensX}" cy="${cy}" rx="30" ry="82" fill="${EY.lens}" stroke="${EY.corneaLn}" stroke-width="6"/>`;
  return o;
}
// 光の 道。src: 'far'（遠く＝平行に 来る）| 'near'（近くの 1点 px から 広がって 来る）。fx: 光が 集まる 場所。gx: メガネの レンズの 位置。
function rayPts(G, { src = 'far', xs = 260, px = 0, hs = [-84, -42, 0, 42, 84], fx = null, gx = null, spread = 1 } = {}) {
  const { cy, x0 } = G, F = fx ?? G.fxN, xr0 = G.retX(cy);
  return hs.map(h => {
    const pts = []; let hc = h;
    if (src === 'near') pts.push([px, cy]);
    else { pts.push([xs, cy + h]); if (gx != null) { pts.push([gx, cy + h]); hc = h * spread; } }
    pts.push([x0 - 22 + Math.pow(hc / 105, 2) * 44, cy + hc]);
    const yl = hc * 0.84; pts.push([G.lensX, cy + yl]);
    if (F >= xr0 - 1) pts.push([xr0, cy]);
    else {
      pts.push([F, cy]);
      const m = -yl / (F - G.lensX); let x = xr0;
      for (let i = 0; i < 5; i++) x = G.retX(cy + m * (x - F));
      pts.push([x, cy + m * (x - F)]);
    }
    return pts;
  });
}
function cutPoly(pts, xmax) {
  if (pts[0][0] > xmax) return [];
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [xa, ya] = pts[i - 1], [xb, yb] = pts[i];
    if (xb <= xmax) { out.push(pts[i]); continue; }
    if (xa < xmax) { const k = (xmax - xa) / (xb - xa); out.push([lerp(xa, xb, k), lerp(ya, yb, k)]); }
    break;
  }
  return out;
}
function rayDraw(list, p = 1, { col = EY.ray, w = 7, o = 1 } = {}) {
  if (p <= 0 || o <= 0.001) return '';
  const xa = Math.min(...list.map(q => q[0][0])), xb = Math.max(...list.map(q => q[q.length - 1][0])), xm = lerp(xa, xb, p);
  return `<g opacity="${o}">` + list.map(q => { const c = cutPoly(q, xm); return c.length < 2 ? '' : `<path d="M ${c.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join(' L ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('') + '</g>';
}
// 光が 集まる 点（あか）と、スクリーンの 上の ぼやけた 丸
const focusDot = (x, y, o = 1) => o <= 0.001 ? '' : `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="22" fill="${EY.focus}" opacity="0.3" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="12" fill="${EY.focus}"/><circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff" opacity="0.8"/></g>`;
const blurSpot = (x, y, r, o = 1) => o <= 0.001 ? '' : `<ellipse cx="${x - 6}" cy="${y}" rx="${r * 0.55}" ry="${r}" fill="${EY.focus}" opacity="${0.55 * o}" filter="url(#soft)"/>`;

// 小さな けしき（みえかたの 絵）。blur で ぼやける。
function miniPark(w, h) {
  return `<rect x="${-w / 2 - 60}" y="${-h / 2 - 60}" width="${w + 120}" height="${h + 120}" fill="#a9d6f5"/>` + cloud(w * 0.2, -h * 0.26, 0.42) +
    `<rect x="${-w / 2 - 60}" y="${h * 0.2}" width="${w + 120}" height="${h}" fill="#7cc276"/>` + tree(-w * 0.14, h * 0.3, 1.25) + house(w * 0.28, h * 0.26, 0.62);
}
function viewPic(x, y, blur, { w = 360, h = 250, id = 'v0' } = {}) {
  return `<g transform="translate(${x} ${y})"><clipPath id="cp${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="18"/></clipPath>` +
    (blur > 0.05 ? `<filter id="bf${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${blur.toFixed(2)}"/></filter>` : '') +
    `<g clip-path="url(#cp${id})"><g ${blur > 0.05 ? `filter="url(#bf${id})"` : ''}>${miniPark(w, h)}</g></g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="18" fill="none" stroke="${C.line}" stroke-width="5"/></g>`;
}
// 「みえかた」の カード（k: 0 くっきり → 1 ぼんやり）
function viewCard(x, y, k, { id = 'vc', o = 1, s = 1 } = {}) {
  if (o <= 0.001) return '';
  const lab = k < 0.5 ? 'くっきり' : 'ぼんやり', col = k < 0.5 ? C.accent : C.redUi;
  return g(card(420, 430) + ctext(0, -168, 'みえかた', { size: 40, w: 900, fill: C.muted }) + viewPic(0, -10, 9 * k, { id }) + g(badge(lab, { fill: col, size: 40 }), { y: 166 }), { x, y, o, s });
}
// 遠くの 木（光の 出どころ）
const farTree = (x, y, o = 1) => g(tree(0, 118, 1.6) + ctext(0, 168, 'とおくの き', { size: 34, w: 900, fill: C.muted }), { x, y, o });

// ---------- 公園の けしき（見え方の 再現）----------
function slide(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M 70 0 L 60 -190 M 130 0 L 120 -190" stroke="#c8552f" stroke-width="12" stroke-linecap="round"/>` +
    [-40, -80, -120, -160].map(v => `<line x1="${68 - v * 0.05 - 8}" y1="${v}" x2="${128 - v * 0.05 - 8}" y2="${v}" stroke="#c8552f" stroke-width="9" stroke-linecap="round"/>`).join('') +
    `<path d="M -20 0 L -10 -180 M 40 0 L 44 -180" stroke="#8a8f96" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M 52 -196 Q -40 -180 -120 -70 Q -170 -6 -250 -10" fill="none" stroke="#f6b500" stroke-width="44" stroke-linecap="round"/><path d="M 52 -196 Q -40 -180 -120 -70 Q -170 -6 -250 -10" fill="none" stroke="#ffd95a" stroke-width="22" stroke-linecap="round"/>` +
    `<rect x="-26" y="-212" width="160" height="26" rx="8" fill="#e8412c"/><path d="M -20 -212 L -20 -270 L 128 -270 L 128 -212" fill="none" stroke="#e8412c" stroke-width="10" stroke-linejoin="round"/></g>`;
}
function signBoard(x, y) {
  return `<g transform="translate(${x} ${y})"><rect x="-120" y="-60" width="18" height="230" fill="#8a6a45"/><rect x="102" y="-60" width="18" height="230" fill="#8a6a45"/>` +
    `<rect x="-170" y="-150" width="340" height="150" rx="16" fill="#fffdf5" stroke="#8a6a45" stroke-width="12"/>${ctext(0, -72, 'こうえん', { size: 74, w: 900, fill: '#3d5f8a' })}</g>`;
}
function parkFar(t, id) {
  let o = skyRect('sk' + id, 0, { x: -140, y: -140, w: 2200, h: 820 });
  o += cloud(420 + t * 6, 150, 1.0) + cloud(1320 - t * 4, 110, 0.8);
  o += `<path d="M -140 540 Q 300 420 760 520 T 1500 480 T 2060 520 L 2060 720 L -140 720 Z" fill="#9bd494"/>`;
  o += `<rect x="-140" y="590" width="2200" height="640" fill="#7cc276"/>`;
  o += `<path d="M 640 1240 Q 880 820 1010 590 L 1100 590 Q 1150 820 1460 1240 Z" fill="#ead9aa"/>`;
  o += tree(940, 600, 1.2, '#4d9a4a') + tree(250, 640, 2.4) + signBoard(640, 470) + slide(1420, 640, 1.25) + tree(1750, 630, 2.0, '#3a8a55');
  o += [[120, 700], [520, 760], [1250, 720], [1640, 770], [860, 700]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="${['#fff', '#ffd95a', '#f2a3b3'][i % 3]}"/>`).join('');
  return o;
}
// けしきを ぼかして 描く（sd: ぼかしの 強さ）
function parkBlur(t, sd, id) {
  if (sd < 0.05) return parkFar(t, id);
  return `<filter id="pf${id}" filterUnits="userSpaceOnUse" x="-140" y="-140" width="2200" height="1360"><feGaussianBlur stdDeviation="${sd.toFixed(2)}"/></filter><g filter="url(#pf${id})">${parkFar(t, id)}</g>`;
}
// 手に 持った 絵本（近くの もの）。まん中が 0,0
function bookHands() {
  let o = `<rect x="-372" y="60" width="92" height="520" rx="40" fill="${EY.skin}"/><rect x="280" y="60" width="92" height="520" rx="40" fill="${EY.skin}"/>`;
  o += `<rect x="-330" y="-166" width="660" height="332" rx="18" fill="#c0624c"/><rect x="-314" y="-152" width="308" height="304" rx="8" fill="#fffdf5"/><rect x="6" y="-152" width="308" height="304" rx="8" fill="#fffdf5"/><rect x="-6" y="-152" width="12" height="304" fill="#e4dccb"/>`;
  o += `<circle cx="-160" cy="10" r="78" fill="#e8412c"/><circle cx="-186" cy="-18" r="18" fill="#fff" opacity="0.5"/><path d="M -160 -66 Q -156 -96 -140 -104" fill="none" stroke="#7a5a3a" stroke-width="9" stroke-linecap="round"/><path d="M -140 -100 Q -96 -122 -84 -84 Q -124 -70 -140 -100 Z" fill="#4d9a4a"/>`;
  o += ctext(160, -56, 'りんご', { size: 72, w: 900 }) + ctext(160, 30, 'あかくて', { size: 38, w: 700, fill: C.muted }) + ctext(160, 84, 'まるいよ', { size: 38, w: 700, fill: C.muted });
  o += `<ellipse cx="-316" cy="96" rx="34" ry="52" fill="${EY.skin}" stroke="${EY.skinLn}" stroke-width="5" transform="rotate(24 -316 96)"/><ellipse cx="316" cy="96" rx="34" ry="52" fill="${EY.skin}" stroke="${EY.skinLn}" stroke-width="5" transform="rotate(-24 316 96)"/>`;
  return o;
}

// ---------- メガネと お父さん ----------
// 正面から 見た メガネ（まん中が 0,0、はば 約 300）
function glassesFront({ col = '#2b2f33', tint = 0.4 } = {}) {
  return [-66, 66].map(x => `<rect x="${x - 56}" y="-42" width="112" height="84" rx="30" fill="${EY.glass}" fill-opacity="${tint}" stroke="${col}" stroke-width="10"/><path d="M ${x - 34} -20 L ${x - 14} -30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`).join('') +
    `<path d="M -12 -8 Q 0 -22 12 -8" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/><path d="M -122 -14 L -152 -22 M 122 -14 L 152 -22" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`;
}
// お父さん（頭の まん中が 0,0、頭の 半径 150）。off: 0 メガネを かけている → 1 はずして 手に 持つ
function dadFig(t, off = 0, { arm = true } = {}) {
  const k = clamp(off), blink = !k && [1.6, 4.4].some(b => t > b && t < b + 0.13);
  let o = `<path d="M -250 560 Q -250 250 -96 196 L 96 196 Q 250 250 250 560 Z" fill="${EY.knit}"/><path d="M -62 196 Q 0 262 62 196 L 46 180 Q 0 224 -46 180 Z" fill="#fffaf0"/>`;
  o += `<rect x="-44" y="112" width="88" height="100" rx="30" fill="${EY.skinLn}"/>`;
  o += `<circle cx="-150" cy="12" r="26" fill="${EY.skin}"/><circle cx="150" cy="12" r="26" fill="${EY.skin}"/><circle r="150" fill="${EY.skin}"/>`;
  o += `<path d="M -153 -6 Q -168 -166 0 -168 Q 168 -166 153 -6 Q 140 -74 96 -96 Q 30 -116 -30 -100 Q -110 -96 -153 -6 Z" fill="${EY.hair}"/>`;
  const by = -66 - 10 * k;
  o += `<path d="M -84 ${by} Q -58 ${by - 12} -32 ${by + 2 + 8 * k} M 84 ${by} Q 58 ${by - 12} 32 ${by + 2 + 8 * k}" fill="none" stroke="${EY.hair}" stroke-width="9" stroke-linecap="round"/>`;
  const ry = blink ? 2 : lerp(17, 4, k);
  o += [-62, 62].map(x => `<ellipse cx="${x}" cy="-4" rx="${lerp(12, 15, k)}" ry="${ry}" fill="${EY.hair}"/>` + (k > 0.6 ? `<path d="M ${x - 22} -16 Q ${x} -24 ${x + 22} -16 M ${x - 22} 8 Q ${x} 14 ${x + 22} 8" fill="none" stroke="${EY.skinLn}" stroke-width="5" stroke-linecap="round" opacity="${(k - 0.6) / 0.4}"/>` : '')).join('');
  o += `<path d="M -6 22 Q -16 48 6 50" fill="none" stroke="${EY.skinLn}" stroke-width="7" stroke-linecap="round"/>`;
  o += `<path d="M -30 86 Q 0 ${lerp(108, 80, k)} 30 86" fill="none" stroke="#8e3b33" stroke-width="8" stroke-linecap="round"/>`;
  o += `<circle cx="-92" cy="46" r="20" fill="#f2a99a" opacity="0.55"/><circle cx="92" cy="46" r="20" fill="#f2a99a" opacity="0.55"/>`;
  // メガネ：顔 → 手もと
  const e = eio(k), gx = lerp(0, 262, e), gy = lerp(-4, 318, e) - Math.sin(e * Math.PI) * 60, gr = lerp(0, 16, e);
  const hx = gx + 150 * Math.cos(gr * Math.PI / 180) + 8, hy = gy + 150 * Math.sin(gr * Math.PI / 180) - 8;
  const gl = `<g transform="translate(${gx} ${gy}) rotate(${gr})">${glassesFront()}</g>`;
  if (!arm) return o + gl;
  const ex = 330, ey = 500;
  o += `<path d="M 214 300 Q 300 380 ${ex} ${ey}" fill="none" stroke="${EY.knit}" stroke-width="84" stroke-linecap="round"/>`;
  const show = prog(t, cue(1) - 0.7, 0.4);   // 手が 上がって メガネを つまむ
  const px = lerp(300, hx, eo(show)), py = lerp(600, hy, eo(show));
  o += gl + `<path d="M ${ex} ${ey} L ${px} ${py}" stroke="${EY.knitDk}" stroke-width="70" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="36" fill="${EY.skin}" stroke="${EY.skinLn}" stroke-width="5"/>`;
  return o;
}
function roomDay() {
  let s = `<rect width="1920" height="1080" fill="#f6ecd9"/><rect y="770" width="1920" height="310" fill="#dcc29a"/><rect y="760" width="1920" height="16" fill="#c9ab7e"/>`;
  s += `<rect x="1300" y="140" width="420" height="340" rx="14" fill="#bfe0f2" stroke="#fff" stroke-width="20"/><path d="M 1510 140 L 1510 480 M 1300 310 L 1720 310" stroke="#fff" stroke-width="12"/>` + cloud(1420, 250, 0.4) +
    `<path d="M 1270 120 L 1750 120" stroke="#b08a5a" stroke-width="12" stroke-linecap="round"/><path d="M 1280 124 Q 1340 300 1284 500 L 1340 500 Q 1380 300 1350 124 Z M 1740 124 Q 1680 300 1736 500 L 1680 500 Q 1640 300 1670 124 Z" fill="#f2c9a0"/>`;
  s += `<rect x="150" y="470" width="940" height="330" rx="70" fill="#8fbb9c"/><rect x="110" y="600" width="130" height="230" rx="56" fill="#7aa98a"/><rect x="1000" y="600" width="130" height="230" rx="56" fill="#7aa98a"/><rect x="210" y="700" width="820" height="130" rx="40" fill="#a4cbb0"/>`;
  return s;
}

const OPTS = [['①', 'ぜんぶが、くらく みえる'], ['②', 'ちかくの ものだけが、ぼやけて みえる'], ['③', 'とおくの ものだけが、ぼやけて みえる']];

// 1. つかみ：お父さんが メガネを はずすと「よく みえないなあ」
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = roomDay() + topBadge();
    const off = prog(t, cue(1) - 0.2, 1.0);
    out += g(dadFig(t, off), { x: 620, y: 400 });
    // 「うーん…」の しるし（キャラクターの 吹き出しでは ない）
    const mk = win(t, cue(1) + 1.2, cue(3) + 0.2, 0.3);
    if (mk > 0) out += g(ctext(0, 0, 'ぼや〜', { size: 64, w: 900, fill: C.muted }), { x: 610 + Math.sin(t * 2.2) * 10, y: 150, o: mk, r: Math.sin(t * 1.7) * 3 }) +
      [0, 1, 2].map(i => `<path d="M ${436 + i * 0} ${330 + i * 34} q 12 -10 24 0 t 24 0" fill="none" stroke="${C.muted}" stroke-width="6" stroke-linecap="round" opacity="${mk * 0.7}" transform="translate(${Math.sin(t * 3 + i) * 5 - 60} 0)"/>`).join('');
    out += kidShow('S', t, 1700, 840, { s: 0.5, start: cue(1) + 1.6, n: 1, bubble: false, look: [-8, -3] });
    out += kidShow('B', t, 1500, 840, { s: 0.5, start: cue(1) + 1.2, n: 0, look: [-8, -4] });
    // メガネ あり・なしの くらべ
    const cO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      let c = card(880, 360);
      c += viewPic(-210, -30, 0, { w: 360, h: 220, id: 'h0' }) + `<rect x="30" y="-140" width="360" height="220" rx="18" fill="#e9e3d6"/>` + ctext(210, -26, '？', { size: 120, w: 900, fill: C.ochre });
      c += g(glassesFront(), { x: -270, y: 128, s: 0.34 }) + ctext(-160, 130, 'あり', { size: 40, w: 900 }) + g(glassesFront({ col: '#b9b2a3', tint: 0.1 }), { x: 150, y: 128, s: 0.34 }) + ctext(260, 130, 'なし', { size: 40, w: 900 });
      out += g(c, { x: 1240, y: 330 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: cO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">め</tspan>が わるいと、</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どんなふうに <tspan fill="${EY.retinaDk}">みえる</tspan>の？</text>`, { x: 960, y: 580, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(glassesFront(), { s: 1.1 }), t, t0 + 1.8, 960, 770);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'おとうさんには、どう みえて いる？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<clipPath id="gcl"><circle r="180"/></clipPath><circle r="186" fill="#f6ecd9" stroke="${C.line}" stroke-width="8"/><g clip-path="url(#gcl)"><g transform="translate(0 30) scale(0.78)">${dadFig(t, 1, { arm: false })}</g></g>` + text(150, -150, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1680, 300);
    out += kidShow('S', t, 1760, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1580, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 目の 図の 置き場所（eye・long・glasses で 同じ）
const EP = { cx: 960, cy: 400, R: 240, TX: 150, E: 80, CX: 1630, CY: 400 };

// 3. 目の しくみ：目の 奥の スクリーン。光は 前の ほうで 曲げられ、スクリーンの 上で ぴったり 集まる
SCENES.push({
  id: 'eye',
  draw(t) {
    let out = paperBg() + topBadge();
    const G = eyeGeo(EP.cx, EP.cy, EP.R, 0);
    out += g(eyeDraw(G, { glow: win(t, cue(0) + 1.6, cue(1), 0.4) }), { o: prog(t, 0.2, 0.5) });
    out += g(ctext(960, 700, 'めだまを よこから みた ところ', { size: 36, w: 700, fill: C.muted }), { o: win(t, 0.6, cue(1) - 0.2, 0.4) });
    out += callout(G.ecx + (G.rx - 11) * Math.cos(-0.7), G.cy + (G.R - 11) * Math.sin(-0.7), 1330, 150, 'スクリーン（もうまく）', { fill: EY.retinaDk, size: 38, o: prog(t, cue(0) + 1.8, 0.4) });
    // 遠くの 木から 光が 来る
    out += farTree(EP.TX, EP.cy, prog(t, cue(1) - 0.2, 0.4));
    const rp = eo(prog(t, cue(1) + 0.4, 2.6));
    out += rayDraw(rayPts(G), rp);
    out += callout(G.x0 + 10, G.cy - 112, 560, 170, 'ここで ひかりが まがる', { fill: C.blueUi, size: 36, o: prog(t, cue(1) + 2.2, 0.4) });
    const ft = cueE(1) - 2.6;
    out += focusDot(G.retX(G.cy), G.cy, prog(t, ft, 0.3)) + spark(G.retX(G.cy), G.cy, t, ft);
    out += callout(G.retX(G.cy) + 6, G.cy + 14, 1300, 650, 'ぴったり あつまる', { fill: EY.focus, size: 36, o: prog(t, ft + 0.3, 0.4) });
    out += kidShow('K', t, 400, 832, { s: 0.7, start: cue(1) + 3.2, n: 0, bubble: false });
    out += talkBubble('K', 500, 600, 340, 712);   // しっぽは カメレオンの 頭へ（左を 向いている）
    out += viewCard(EP.CX, EP.CY, 0, { id: 'e1', o: prog(t, cue(3) - 0.2, 0.4), s: lerp(0.9, 1, back(prog(t, cue(3) - 0.2, 0.5))) });
    return out;
  },
});

// 4. 目玉が のびると：スクリーンが 後ろへ → 光は 手前で 集まる → ぼやけた 丸 ＝ 近視
SCENES.push({
  id: 'long',
  draw(t) {
    let out = paperBg() + topBadge();
    const sk = eio(prog(t, cue(0) + 1.2, 2.6)), e = EP.E * sk;
    const G = eyeGeo(EP.cx, EP.cy, EP.R, e);
    out += farTree(EP.TX, EP.cy);
    out += eyeDraw(G, { ghost: prog(t, cue(0) + 1.2, 0.5), glow: win(t, cue(1) + 0.2, cue(2), 0.4) });
    // 前の 場面の「ぴったり」が 消えて、のびる
    const r0 = 1 - prog(t, cue(0) + 0.4, 0.5);
    out += rayDraw(rayPts(eyeGeo(EP.cx, EP.cy, EP.R, 0)), 1, { o: r0 }) + focusDot(G.fxN, G.cy, r0);
    const ak = win(t, cue(0) + 1.4, cue(2) - 0.2, 0.4);
    if (ak > 0) out += g(arrow2(G.cx - 60, 110, G.x0 - 20, 110, C.ink, 9) + arrow2(G.cx + 100, 110, G.back + 30, 110, C.ink, 9) + ctext(G.cx + 20, 64, 'まえと うしろに のびる', { size: 40, w: 900 }), { o: ak });
    // スクリーンが 後ろへ
    const bk = win(t, cue(1) + 0.3, cue(2) - 0.2, 0.4);
    if (bk > 0) out += g(arrow2(EP.cx + EP.R + 4, EP.cy - 60, EP.cx + EP.R + EP.E - 22, EP.cy - 60, EY.retinaDk, 9) + g(badge('スクリーンが うしろへ', { fill: EY.retinaDk, size: 40 }), { x: 1180, y: 705 }), { o: bk });
    // 遠くの 光は スクリーンの 手前で 集まる
    const rp = eo(prog(t, cue(2) + 0.3, 2.4)), R2 = rayPts(G);
    out += rayDraw(R2, rp);
    const f1 = cue(2) + 2.6;
    out += focusDot(G.fxN, G.cy, prog(t, f1, 0.3)) + spark(G.fxN, G.cy, t, f1);
    out += callout(G.fxN, G.cy + 16, 1010, 690, 'スクリーンの てまえで あつまる', { fill: EY.focus, size: 36, o: win(t, f1 + 0.2, cue(3) - 0.1, 0.4) });
    const b1 = cueE(2) - 2.6, sp = Math.abs(R2[0][R2[0].length - 1][1] - G.cy);
    out += blurSpot(G.retX(G.cy), G.cy, sp + 16, prog(t, b1, 0.5));
    out += callout(G.retX(G.cy) + 8, G.cy - 30, 1370, 150, 'ぼやけた まる', { fill: C.redUi, size: 38, o: win(t, b1 + 0.2, cue(3) - 0.1, 0.4) });
    out += viewCard(EP.CX, EP.CY, eio(prog(t, b1 + 0.4, 1.6)), { id: 'l1' });
    out += pop(badge('これが「きんし」', { fill: C.blueUi, size: 64, pad: 52 }), t, cue(3) + 0.2, 960, 740);
    return out;
  },
});

// 5. 近視の 目で 公園を 見る（見え方の 再現）：遠くは ぼんやり、手に 持った 絵本は くっきり
const BLUR = 13;
SCENES.push({
  id: 'view',
  draw(t) {
    const bk = eio(prog(t, cue(0) + 2.4, 1.8));
    let out = parkBlur(t, BLUR * bk, 'va') + topBadge();
    // どの 目で 見ているか
    out += g(badge('ふつうの め', { fill: C.accent, size: 46, pad: 40 }), { x: 960, y: 150, o: win(t, 0.3, cue(0) + 2.4, 0.3) });
    out += g(badge('きんしの め', { fill: C.blueUi, size: 46, pad: 40 }), { x: 960, y: 150, o: win(t, cue(0) + 2.6, cue(4) - 0.2, 0.3) });
    // ぼんやり・よめない
    const l1 = (st) => win(t, st, cue(2) - 0.1, 0.3);
    out += callout(250, 400, 250, 210, 'ぼんやり', { fill: 'rgba(30,29,25,0.82)', size: 40, o: l1(cue(1) + 0.3) });
    out += callout(1290, 500, 1420, 250, 'ぼんやり', { fill: 'rgba(30,29,25,0.82)', size: 40, o: l1(cue(1) + 1.3) });
    out += callout(640, 320, 640, 250, 'よめない…', { fill: C.redUi, size: 40, o: l1(cue(1) + 3.6) });
    // 絵本（近く）は くっきり
    const rise = eo(prog(t, cue(2) - 0.3, 0.9));
    if (rise > 0) out += g(bookHands(), { x: 900, y: 690 + (1 - rise) * 560 });
    out += pop(badge('くっきり！', { fill: C.accent, size: 46, pad: 40 }), t, cue(2) + 1.6, 900, 470, { end: cue(4) + 0.4 });
    out += kidShow('S', t, 1700, 846, { s: 0.5, start: cue(2) + 1.2, n: 0 });
    // わけ：近くの 光は、もっと 後ろで 集まろうと する
    const cO = prog(t, cue(4) - 0.1, 0.5);
    if (cO > 0) {
      const G = eyeGeo(260, 0, 240, 80), px = -520;
      let d = `<g transform="translate(${px - 105} 0) scale(0.28)">${bookHands().replace(/<rect x="-372"[^>]*\/><rect x="280"[^>]*\/>/, '')}</g>`;
      d += ctext(px - 105, 96, 'ちかくの えほん', { size: 44, w: 900, fill: C.muted });
      d += eyeDraw(G, { ghost: 1 });
      const rp = eo(prog(t, cue(4) + 0.5, 2.4));
      d += rayDraw(rayPts(G, { src: 'near', px, fx: 9999 }), rp, { w: 9 });
      // 遠くの 光なら ここで 集まる（うすい しるし）
      d += `<circle cx="${G.fxN}" cy="0" r="12" fill="none" stroke="${C.muted}" stroke-width="5" stroke-dasharray="6 6"/>`;
      const ft = cue(5) + 1.6;
      d += focusDot(G.retX(0), 0, prog(t, ft, 0.3)) + spark(G.retX(0), 0, t, ft);
      let c = card(980, 470) + g(d, { x: 40, y: -40, s: 0.62 });
      const s1 = 'ひろがりながら はいる → もっと うしろで あつまる', s2 = 'のびた めでも スクリーンに あいやすい';
      c += g(ctext(0, 150, s1, { size: fit(s1, 860, 38, 900), w: 900, fill: C.blueUi }), { o: prog(t, cue(4) + 2.4, 0.4) });
      c += g(ctext(0, 200, s2, { size: fit(s2, 860, 38, 900), w: 900, fill: EY.focus }), { o: prog(t, ft + 0.2, 0.4) });
      out += g(c, { x: 1410, y: 280, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    return out;
  },
});

// メガネの レンズ（まん中が うすく、ふちが 厚い）。まん中が 0,0、高さ 2h
const concave = (h = 170, o = 1) => `<path d="M -34 ${-h} L 34 ${-h} Q 4 0 34 ${h} L -34 ${h} Q -4 0 -34 ${-h} Z" fill="${EY.glass}" fill-opacity="0.85" stroke="${EY.glassLn}" stroke-width="8" stroke-linejoin="round" opacity="${o}"/>`;
// メガネを かけて 見た 公園（レンズの 中だけ くっきり）
function parkGlasses(t, up) {
  const dy = (1 - up) * 900, L = [[620, 440], [1300, 440]], W = 560, H = 420, RX = 150;
  const lens = L.map(([x, y]) => `<rect x="${x - W / 2}" y="${y - H / 2 + dy}" width="${W}" height="${H}" rx="${RX}"/>`).join('');
  let o = parkBlur(t, BLUR, 'ga');
  o += `<clipPath id="gl2">${lens}</clipPath><g clip-path="url(#gl2)">${parkFar(t, 'gb')}<rect width="1920" height="1080" fill="#cfeaf7" opacity="0.08"/></g>`;
  o += `<g transform="translate(0 ${dy})" fill="none" stroke="#2b2f33" stroke-linecap="round">` + L.map(([x, y]) => `<rect x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="${RX}" stroke-width="26"/><path d="M ${x - 190} ${y - 120} L ${x - 110} ${y - 160}" stroke="#fff" stroke-width="14" opacity="0.8"/>`).join('') +
    `<path d="M 900 420 Q 960 360 1020 420" stroke-width="26"/><path d="M 340 400 L -60 330 M 1580 400 L 1980 330" stroke-width="30"/></g>`;
  return o;
}

// 6. メガネ：光を 少し 広げて、集まる 場所を 後ろへ ずらす。目玉は 元に もどらない
SCENES.push({
  id: 'glasses',
  draw(t) {
    let out = paperBg() + topBadge();
    const G = eyeGeo(EP.cx, EP.cy, EP.R, EP.E), GX = 500;
    const last = prog(t, cue(4) - 0.2, 0.5);
    out += farTree(EP.TX, EP.cy);
    out += eyeDraw(G, { ghost: last });
    // レンズが 入る
    const lk = eo(prog(t, cue(0) + 0.3, 0.9));
    out += g(concave(), { x: GX, y: EP.cy - (1 - lk) * 520 });
    const cl = (st) => win(t, st, cue(1) - 0.1, 0.3);
    out += callout(GX + 26, EP.cy - 150, 380, 150, 'ふちが あつい', { fill: EY.glassLn, size: 38, o: cl(cue(0) + 2.2) });
    out += callout(GX, EP.cy, 330, 660, 'まんなかが うすい', { fill: EY.glassLn, size: 38, o: cl(cue(0) + 1.4) });
    // 光を 広げて → 集まる 場所が 後ろへ
    const rp = eo(prog(t, cue(1) + 0.2, 2.0)), fk = eio(prog(t, cue(2) + 0.3, 1.6));
    const xr = G.retX(G.cy), fx = lerp(G.fxN, xr, fk), R2 = rayPts(G, { gx: GX, spread: 1.22, fx });
    out += rayDraw(R2, rp);
    out += g(badge('ひかりを すこし ひろげる', { fill: EY.glassLn, size: 38 }), { x: GX + 40, y: 660, o: win(t, cue(1) + 0.8, cue(3) - 0.5, 0.4) });
    const sp = Math.abs(R2[0][R2[0].length - 1][1] - G.cy);
    out += blurSpot(xr, G.cy, sp + 14, prog(t, cue(1) + 2.0, 0.4) * (1 - fk));
    out += focusDot(fx, G.cy, prog(t, cue(1) + 2.0, 0.3)) + spark(xr, G.cy, t, cue(2) + 1.9);
    out += callout(xr + 6, G.cy + 14, 1330, 660, 'スクリーンに ぴったり', { fill: EY.focus, size: 36, o: win(t, cue(2) + 2.0, cue(4) - 0.3, 0.4) });
    out += viewCard(EP.CX, EP.CY, 1 - eio(prog(t, cue(2) + 1.7, 1.2)), { id: 'g1' });
    // 目玉は のびた まま
    if (last > 0) {
      out += g(callout(EP.cx + EP.R * Math.cos(-0.9), EP.cy + EP.R * Math.sin(-0.9), 1290, 120, 'もとの おおきさ', { fill: C.muted, size: 36 }) +
        g(badge('めだまは のびた まま', { fill: C.redUi, size: 46, pad: 40 }), { x: 960, y: 745, s: Math.max(back(prog(t, cue(4) + 1.2, 0.5)), 0.001), o: prog(t, cue(4) + 1.2, 0.2) }), { o: last });
    }
    // メガネを かけて 公園を 見る
    const pO = win(t, cue(3) - 0.5, cue(4) - 0.3, 0.5);
    if (pO > 0) {
      const up = eo(prog(t, cue(3) + 0.1, 0.9));
      out += g(parkGlasses(t, up) + topBadge() + pop(badge('メガネを かけると くっきり！', { fill: C.accent, size: 46, pad: 40 }), t, cue(3) + 1.3, 960, 760), { o: pO });
    }
    return out;
  },
});

// よこから 見た 子どもの 顔（右を 向く。まん中が 0,0、半径 r）
function sideKid(r = 80) {
  return `<circle r="${r}" fill="${EY.skin}"/><path d="M ${-r * 1.03} ${r * 0.1} Q ${-r * 1.15} ${-r * 1.1} 0 ${-r * 1.06} Q ${r * 0.9} ${-r * 1.0} ${r * 0.92} ${-r * 0.4} Q ${r * 0.3} ${-r * 0.5} ${-r * 0.2} ${-r * 0.2} Q ${-r * 0.5} ${r * 0.2} ${-r * 1.03} ${r * 0.1} Z" fill="${EY.hair}"/>` +
    `<ellipse cx="${r * 0.5}" cy="${-r * 0.02}" rx="${r * 0.1}" ry="${r * 0.15}" fill="${EY.hair}"/><circle cx="${r * 0.3}" cy="${r * 0.42}" r="${r * 0.17}" fill="#f2a99a" opacity="0.7"/><path d="M ${r * 0.5} ${r * 0.52} q ${r * 0.14} ${r * 0.1} ${r * 0.28} ${-r * 0.02}" fill="none" stroke="#8e3b33" stroke-width="5" stroke-linecap="round"/><circle cx="${r * 0.98}" cy="${r * 0.14}" r="${r * 0.1}" fill="${EY.skin}"/>`;
}
const clockIcon = (r = 40, col = C.blueUi) => `<circle r="${r}" fill="#fff" stroke="${col}" stroke-width="8"/><path d="M 0 0 L 0 ${-r * 0.62} M 0 0 L ${r * 0.44} ${r * 0.2}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;

// 7. のびすぎない ように：外で 1日 2時間・本や 画面は 30センチ以上・30分 続けない
SCENES.push({
  id: 'outdoor',
  draw(t) {
    let out = paperBg() + topBadge();
    // A 一度 のびた 目玉は ちぢまない
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      const G = eyeGeo(0, 0, 240, 80);
      let a = eyeDraw(G, { ghost: 1 });
      const ar = win(t, cue(0) + 1.0, 99, 0.4), push = Math.sin(t * 5) * 8;
      a += g(arrow2(G.back + 190 + push, 0, G.back + 40 + push, 0, C.redUi, 16) + arrow2(G.x0 - 220 - push, 0, G.x0 - 80 - push, 0, C.redUi, 16), { o: ar });
      a += g(cross(0, 0, 0.9), { x: G.ecx, y: 0, o: prog(t, cue(0) + 2.2, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(0) + 2.2, 0.3))) });
      out += g(a, { x: 600, y: 420, s: 0.8, o: aO * prog(t, 0.2, 0.4) });
      out += g(pop(badge('ちぢまない', { fill: C.redUi, size: 54, pad: 44 }), t, cue(0) + 2.4, 640, 720), { o: aO });
      const s1 = 'のびすぎない ように！';
      out += g(pop(card(620, 300) + ctext(0, -70, 'だから…', { size: 44, w: 900, fill: C.muted }) + ctext(0, 30, s1, { size: fit(s1, 540, 60, 900), w: 900, fill: C.accent }), t, cue(1) + 0.2, 1400, 420), { o: aO });
    }
    // B 外で 1日 2時間
    const bO = prog(t, cue(2) - 0.2, 0.5);
    if (bO > 0) {
      let b = g(badge('のびすぎない ために', { fill: C.accent, size: 46, pad: 40 }), { x: 960, y: 110 });
      const X1 = 490, Y = 470;
      let c = card(860, 580) + ctext(0, -222, 'そとで 1にち 2じかん', { size: 58, w: 900, fill: C.accent });
      c += `<clipPath id="oc1"><rect x="-390" y="-170" width="780" height="330" rx="20"/></clipPath><g clip-path="url(#oc1)"><rect x="-390" y="-170" width="780" height="330" fill="#a9d6f5"/>${sunDisc(290, -100, 40, 0, { glow: 0.6 })}${cloud(40, -100, 0.5)}<rect x="-390" y="60" width="780" height="120" fill="#7cc276"/>${tree(-270, 110, 1.7)}<ellipse cx="-230" cy="118" rx="150" ry="22" fill="#4f9a55" opacity="0.6"/><circle cx="330" cy="110" r="24" fill="#e8412c"/><path d="M 312 96 Q 330 110 348 96" fill="none" stroke="#fff" stroke-width="5"/></g>`;
      b += pop(c, t, cue(2) - 0.1, X1, Y);
      b += kidShow('S', t, X1 + 10, Y + 150, { s: 0.3, start: cue(2) + 0.5, n: 0, bubble: false, enter: 'pop', pose: 'cheer', eyes: 'smile', mouth: 'open' });
      b += kidShow('B', t, X1 + 170, Y + 152, { s: 0.3, start: cue(2) + 0.8, n: 1, bubble: false, enter: 'pop', pose: 'jump', eyes: 'smile', mouth: 'open' });
      b += chipsRow([['ひかげでも OK', C.blueUi], ['くもりの ひでも OK', '#7f95a6']], t, X1, Y + 220, { start: cue(2) + 4.2, step: 1.3, size: 38 });
      // 本や 画面は はなして
      const X2 = 1430;
      let d = card(860, 580);
      const s2 = 'ほんや がめんは はなして みる';
      d += ctext(0, -232, s2, { size: fit(s2, 780, 54, 900), w: 900, fill: C.blueUi });
      d += `<path d="M -330 200 Q -330 84 -250 64 L -170 64 Q -100 84 -100 200 Z" fill="${CH.shirtB}"/>` + g(sideKid(84), { x: -220, y: -10 });
      d += `<path d="M -150 140 Q -20 176 116 116" fill="none" stroke="${EY.skin}" stroke-width="30" stroke-linecap="round"/>`;
      d += `<g transform="translate(160 56) rotate(-14)"><rect x="-14" y="-110" width="150" height="200" rx="10" fill="#c0624c"/><rect x="-2" y="-98" width="126" height="176" rx="6" fill="#fffdf5"/></g>`;
      const mk = prog(t, cue(3) + 1.6, 0.5);
      d += g(`<path d="M -176 -116 L -176 -80 M 136 -116 L 136 -80" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" fill="none"/>` + arrow2(-30, -98, -172, -98, C.ink, 7) + arrow2(-10, -98, 132, -98, C.ink, 7) +
        `<path d="M -176 -74 L -176 -34 M 136 -74 L 136 -52" stroke="${C.muted}" stroke-width="4" stroke-dasharray="8 8"/>`, { o: mk });
      d += pop(badge('30センチ いじょう', { fill: C.blueUi, size: 40 }), t, cue(3) + 2.0, -20, -154);
      d += pop(g(clockIcon(30, C.redUi), { x: -246 }) + text(-200, 2, '30ぷん つづけて みない', { size: 42, w: 900, anchor: 'start', fill: C.redUi }), t, cueE(3) - 3.2, 40, 246);
      b += pop(d, t, cue(3) - 0.2, X2, Y);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['とおくは ぼんやり', C.redUi], ['ちかくは くっきり', C.accent], ['メガネで ひかりを ずらす', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const items = [
        [okIcon(), 'テーブルに おいた メガネを、よこから みる', C.ink, cue(1)],
        [okIcon(), 'レンズの まんなかと ふち、どっちが あつい？', C.ink, cue(2)],
        [warnIcon(0.5), 'レンズに さわらない・ひとの メガネを かけない', C.red, cue(3)],
        [warnIcon(0.5), 'めを こすらない・まぶしい ひかりを みない', C.red, cue(4)],
        [okIcon(), 'みえにくい ときは おとなに いって、めの おいしゃさんへ', C.accent, cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 100); });
      // 絵
      const PX = 1590, PYc = 490;
      let p = card(540, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      // ①② テーブルの メガネを 横から 見る
      const p1 = ph(cue(1) - 0.2, cue(3) - 0.1);
      if (p1 > 0) {
        let q = `<rect x="-250" y="60" width="500" height="26" rx="10" fill="#c9ab7e"/><rect x="-220" y="86" width="22" height="90" fill="#b08a5a"/><rect x="198" y="86" width="22" height="90" fill="#b08a5a"/>`;
        // 横から 見た メガネ：レンズの 切り口（ふちが 厚い）と つる
        q += `<path d="M 20 12 L 170 4 Q 196 2 204 30 L 210 56" fill="none" stroke="#2b2f33" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
        q += g(concave(80), { x: 0, y: -24, s: 1 });
        q += `<path d="M -30 -108 L 30 -108 M -30 60 L 30 60" stroke="#2b2f33" stroke-width="10" stroke-linecap="round"/>`;
        q += g(eyeIcon(0.42), { x: -190, y: -24 }) + arrow2(-128, -24, -56, -24, C.ochre, 8);
        const qk = prog(t, cue(2) + 0.4, 0.4);
        q += g(callout(8, -96, 130, -170, 'ふち', { fill: EY.glassLn, size: 34 }) + callout(0, -24, 150, -60, 'まんなか', { fill: EY.glassLn, size: 34 }) + ctext(-150, -150, '？', { size: 90, w: 900, fill: C.ochre }), { o: qk });
        q += cap('よこから みて くらべる');
        p += g(q, { o: p1 });
      }
      // ③ さわらない・かけない
      const p2 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        let q = `<rect x="-250" y="90" width="500" height="26" rx="10" fill="#c9ab7e"/>` + g(glassesFront(), { x: -20, y: 40, s: 1.15 });
        const hx = 150 + Math.sin(t * 3) * 8;
        q += `<g transform="translate(${hx} -80) rotate(28)"><rect x="-26" y="-150" width="52" height="100" rx="24" fill="${CH.dress}"/>` + [-33, -11, 11, 33].map((x, i) => `<rect x="${x - 10}" y="${i === 0 || i === 3 ? 16 : 24}" width="20" height="52" rx="10" fill="${EY.skin}" stroke="${EY.skinLn}" stroke-width="4"/>`).join('') + `<rect x="-46" y="-60" width="92" height="90" rx="30" fill="${EY.skin}" stroke="${EY.skinLn}" stroke-width="5"/></g>`;
        q += g(cross(0, 0, 1.3), { x: 40, y: -30, o: prog(t, cue(3) + 1.2, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(3) + 1.2, 0.3))) });
        q += cap('さわらない・かけない', C.red);
        p += g(q, { o: p2 });
      }
      // ④ 目を こすらない・まぶしい 光を 見ない
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = g(`<circle r="120" fill="${EY.skin}"/><path d="M -122 -6 Q -134 -132 0 -134 Q 134 -132 122 -6 Q 100 -70 40 -82 Q -40 -92 -122 -6 Z" fill="${EY.hair}"/><path d="M -62 -2 Q -46 10 -30 -2" fill="none" stroke="${EY.hair}" stroke-width="7" stroke-linecap="round"/><path d="M -22 62 Q 0 54 22 62" fill="none" stroke="#8e3b33" stroke-width="7" stroke-linecap="round"/><circle cx="-70" cy="40" r="16" fill="#f2a99a" opacity="0.6"/>`, { x: -20, y: -40 });
        const rb = Math.sin(t * 9) * 8;
        q += `<g transform="translate(${30 + rb} -44)"><circle r="40" fill="${EY.skin}" stroke="${EY.skinLn}" stroke-width="5"/><path d="M 24 30 L 110 150" stroke="${EY.skin}" stroke-width="50" stroke-linecap="round"/><path d="M -20 -12 L 16 -12 M -22 6 L 14 6" stroke="${EY.skinLn}" stroke-width="5" stroke-linecap="round"/></g>`;
        q += g(cross(0, 0, 1.3), { x: 10, y: -44, o: prog(t, cue(4) + 1.0, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(4) + 1.0, 0.3))) });
        q += cap('めを こすらない', C.red);
        p += g(q, { o: p3 });
      }
      // ⑤ 見えにくい ときは 大人に 言って、目の お医者さんへ
      const p4 = prog(t, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        let q = g(`<rect x="-120" y="-60" width="240" height="170" rx="12" fill="#fff" stroke="${C.ink}" stroke-width="7"/><path d="M -148 -54 L 0 -160 L 148 -54 Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`, { y: -20 }) + g(eyeIcon(0.5), { y: 4 });
        q += cap('めの おいしゃさんに みて もらう', C.accent);
        p += g(q, { o: p4 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「めが わるく なるって どういう こと？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1060, y: 790, o: prog(t, 2.0, 0.5) });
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
