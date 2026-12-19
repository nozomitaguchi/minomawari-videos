// みのまわり図鑑 動画「クモは、どうして おしりから いとを だせるの？」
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
const TOPIC = 'クモの いと';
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
// みのまわり図鑑 動画「クモは、どうして おしりから いとを だせるの？」
// 出どころ：everyday-trivia trivia/spider-silk.md（メモ：ideas/notes/spider-silk.md）
// 色の約束：いとの もと（えきたい）＝みずいろ、かたまった いと＝はいいろ、ねばる つぶ＝きいろ、タンパクしつの くさり＝オレンジ。
// 絵の約束：クモは きいろと くろの しまの おなか。ぶらさがる ときは あたまが した、おなかの さき（いといぼ）が うえ。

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
const K = {
  liq: '#74c6ef', liqD: '#2f8cc4', liqL: '#d3ecfa', silk: '#9aa1a7', silkD: '#6d747a', silkL: '#eef2f4', glue: '#f6b500', glueD: '#b98300',
  abY: '#f4c531', abK: '#2b2622', ceph: '#5b4636', leg: '#3a2e28', nub: '#b9853a', nubD: '#8f6327', inside: '#fff1dc', chain: '#e8734a',
  bark: '#8a6444', barkD: '#6c4c32', leaf: '#5fae5f', leafD: '#3f8f4a', dark: '#22414a', dark2: '#2c525c',
};
const OPTS = [['①', 'ながい いとが、くるくる まいて ある'], ['②', 'わたのような かたまりが、つまっている'], ['③', 'いとでは なく、えきたいが はいっている']];

// クモ（まえから みた え・あたまが した）。(0,0) は おなかの さき＝いとの でる ところ。たかさは およそ 240（あしを いれて 370）
function spider(t, { id = 'sp', wig = 1, face = true } = {}) {
  let o = '';
  const legs = [[112, 100, 150, 8], [140, 168, 198, 112], [140, 236, 192, 306], [96, 286, 122, 372]];
  [-1, 1].forEach(sd => legs.forEach(([kx, ky, tx, ty], i) => {
    const w = Math.sin(t * 3.1 + i * 1.7 + sd) * 7 * wig;
    o += pline([[sd * 30, 180 + i * 11], [sd * kx, ky + w * 0.4], [sd * (tx + w), ty + w]], 11, K.leg);
  }));
  o += `<clipPath id="${id}c"><ellipse cx="0" cy="90" rx="60" ry="84"/></clipPath><ellipse cx="0" cy="90" rx="60" ry="84" fill="${K.abY}"/>`;
  o += `<g clip-path="url(#${id}c)">` + [40, 82, 124, 162].map(y => `<path d="M -70 ${y} Q 0 ${y + 20} 70 ${y}" fill="none" stroke="${K.abK}" stroke-width="15"/>`).join('') + `</g>`;
  o += `<ellipse cx="0" cy="90" rx="60" ry="84" fill="none" stroke="${K.abK}" stroke-width="5"/>`;
  o += `<ellipse cx="0" cy="7" rx="14" ry="10" fill="${K.nub}" stroke="${K.nubD}" stroke-width="3"/>`;
  o += `<ellipse cx="0" cy="198" rx="45" ry="41" fill="${K.ceph}"/>`;
  if (face) {
    const bl = [1.9, 5.3, 9.1, 13.4, 17.2, 21.5].some(b => (t % 24) > b && (t % 24) < b + 0.13);
    [-1, 1].forEach(sd => { o += bl ? `<path d="M ${sd * 16 - 9} 208 q 9 5 18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="${sd * 16}" cy="207" r="11" fill="#fff"/><circle cx="${sd * 16}" cy="210" r="5.5" fill="${K.abK}"/>`; });
    o += `<path d="M -8 227 Q 0 233 8 227" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  return o;
}
// いと（はいいろの せん）
const thread = (x1, y1, x2, y2, w = 5, col = K.silk) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
// えだ と はっぱ
function branch(x1, y, x2, { w = 34, leaves = 5, seed = 1 } = {}) {
  let o = `<path d="M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 30} ${x2} ${y + 6}" fill="none" stroke="${K.bark}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${x1} ${y + w * 0.28} Q ${(x1 + x2) / 2} ${y - 30 + w * 0.28} ${x2} ${y + 6 + w * 0.28}" fill="none" stroke="${K.barkD}" stroke-width="${w * 0.22}" stroke-linecap="round" opacity="0.6"/>`;
  for (let i = 0; i < leaves; i++) {
    const k = (i + 0.5) / leaves, x = lerp(x1, x2, k), yy = y - 30 * 4 * k * (1 - k) / 1 * 0.5 - w * 0.4, up = i % 2 === 0, a = (up ? -60 : 50) + rnd(i, seed) * 30;
    o += `<g transform="translate(${f1(x)} ${f1(up ? yy : yy + w * 0.9)}) rotate(${f1(a)})"><path d="M 0 0 Q 34 -30 84 0 Q 34 30 0 0 Z" fill="${i % 3 ? K.leaf : K.leafD}"/><path d="M 4 0 L 70 0" stroke="#fff" stroke-width="2.5" opacity="0.4"/></g>`;
  }
  return o;
}
// にわ（そら・しげみ・くさ）
function garden() {
  let o = `<linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfeaf7"/><stop offset="1" stop-color="#f2f9e9"/></linearGradient><rect width="1920" height="1080" fill="url(#gsky)"/>`;
  o += cloud(360, 300, 0.8, '#fff', 0.8) + cloud(1640, 420, 0.6, '#fff', 0.7);
  for (let i = 0; i < 12; i++) o += `<circle cx="${i * 180 + rnd(i, 21) * 60}" cy="${800 + rnd(i, 22) * 30}" r="${120 + rnd(i, 23) * 50}" fill="${i % 2 ? '#8fcf88' : '#7fc47c'}"/>`;
  o += `<path d="M 0 820 Q 480 780 960 820 T 1920 810 L 1920 1080 L 0 1080 Z" fill="#6fba68"/>`;
  return o;
}
// タンパクしつの くさり。k=0 くねくね → k=1 まっすぐ
function chain(x, y, ang, k, { len = 52, col = K.chain, w = 6, o = 1 } = {}) {
  const amp = (1 - k) * 11, n = 4, pts = [];
  for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2) - 0.5; pts.push([u * len * (0.72 + 0.28 * k), (i % 2 ? 1 : -1) * amp * (i === 0 || i === n * 2 ? 0.4 : 1)]); }
  let d = `M ${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; d += ` Q ${f1(p[0])} ${f1(q[1])} ${f1(q[0])} ${f1(q[1])}`; }
  return `<path d="${d}" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(o)}"/>`;
}
// しずく
const dropIcon = (s = 1, col = K.liq) => `<g transform="scale(${s})"><path d="M 0 -46 Q 34 0 34 18 A 34 34 0 1 1 -34 18 Q -34 0 0 -46 Z" fill="${col}" stroke="${K.liqD}" stroke-width="5"/><path d="M -16 14 Q -16 30 -2 36" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/></g>`;
// まるい あみ
const WEB = { cx: 760, cy: 452, R: 372, n: 16 };
const webPt = (i, r, W = WEB) => { const a = (i / W.n) * Math.PI * 2 - Math.PI / 2 + 0.2; return [W.cx + Math.cos(a) * r, W.cy + Math.sin(a) * r]; };
function webDraw({ rad = 1, spi = 1, beads = 0, W = WEB, turns = 8, r0 = 66, hiRad = 0, hiSpi = 0, lw = 1 } = {}) {
  let o = '';
  const tot = turns * W.n, sp = j => webPt(j % W.n, r0 + (W.R - 26 - r0) * j / tot, W);
  const m = Math.floor(spi * tot);
  if (m > 0) {
    const pts = []; for (let j = 0; j <= m; j++) pts.push(sp(j));
    if (hiSpi > 0) o += pline(pts, 12 * lw, K.glue, `opacity="${f1(0.55 * hiSpi)}"`);
    o += pline(pts, 3.2 * lw, '#cfd9de');
    if (beads > 0) { let b = ''; for (let j = 0; j < m; j++) { const p = sp(j), q = sp(j + 1), nb = j < W.n * 2 ? 1 : j < W.n * 5 ? 2 : 3; for (let e = 1; e <= nb; e++) { const u = e / (nb + 1); b += `<circle cx="${f1(lerp(p[0], q[0], u))}" cy="${f1(lerp(p[1], q[1], u))}" r="${f1(4.4 * lw)}"/>`; } } o += `<g fill="${K.glue}" opacity="${f1(beads)}">${b}</g>`; }
  }
  let rr = '';
  for (let i = 0; i < W.n; i++) {
    const k = clamp((rad * 1.7 - i / W.n) / 0.7); if (k <= 0) continue;
    const p = webPt(i, W.R * eo(k), W);
    rr += `M ${W.cx} ${W.cy} L ${f1(p[0])} ${f1(p[1])} `;
  }
  if (rr) {
    if (hiRad > 0) o += `<path d="${rr}" fill="none" stroke="#7fe0ff" stroke-width="${12 * lw}" stroke-linecap="round" opacity="${f1(0.5 * hiRad)}"/>`;
    o += `<path d="${rr}" fill="none" stroke="${K.silkL}" stroke-width="${4.4 * lw}" stroke-linecap="round"/>`;
  }
  const fr = prog(rad, 0.8, 0.2);
  if (fr > 0) { const pts = []; for (let i = 0; i <= W.n; i++) pts.push(webPt(i, W.R, W)); o += pline(pts, 4.4 * lw, K.silkL, `opacity="${f1(fr)}"`); }
  o += `<circle cx="${W.cx}" cy="${W.cy}" r="${22 * lw}" fill="none" stroke="${K.silkL}" stroke-width="${3 * lw}" opacity="${f1(prog(rad, 0.3, 0.3))}"/><circle cx="${W.cx}" cy="${W.cy}" r="${44 * lw}" fill="none" stroke="${K.silkL}" stroke-width="${3 * lw}" opacity="${f1(prog(rad, 0.5, 0.3))}"/>`;
  return o;
}
// くらい にわ（あみが よく みえる ように）
function darkBg() {
  let o = `<rect width="1920" height="1080" fill="${K.dark}"/>`;
  for (let i = 0; i < 16; i++) o += `<circle cx="${f1(rnd(i, 31) * 1920)}" cy="${f1(rnd(i, 32) * 1080)}" r="${f1(60 + rnd(i, 33) * 130)}" fill="${i % 2 ? '#2f5f5a' : '#2a5560'}" opacity="0.55"/>`;
  return o;
}
// ハエ（うえから みた え）。あたまは +x の むき
const fly = (t, buzz = 1) => `<ellipse cx="-4" cy="${f1(-13 - Math.abs(Math.sin(t * 40)) * 6 * buzz)}" rx="16" ry="9" fill="#dfeef5" opacity="0.85" transform="rotate(-24)"/><ellipse cx="-4" cy="${f1(13 + Math.abs(Math.sin(t * 40)) * 6 * buzz)}" rx="16" ry="9" fill="#dfeef5" opacity="0.85" transform="rotate(24)"/><ellipse cx="-4" cy="0" rx="17" ry="10" fill="#3b4347"/><circle cx="15" cy="0" r="8.5" fill="#2a3033"/><circle cx="19" cy="-5" r="3.4" fill="#c2473d"/><circle cx="19" cy="5" r="3.4" fill="#c2473d"/>`;

// 1. つかみ：えだから ぶらさがる クモ。いとは くちでは なく おなかの さきから
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = garden();
    out += branch(620, 130, 1960, { w: 40, leaves: 7, seed: 3 });
    const SX = 1190, drop = eio(prog(t, 0.2, 2.8)), sw = Math.sin(t * 1.1) * 7, sy = lerp(170, 292, drop) + Math.sin(t * 1.7) * 7, px = SX + sw;
    out += thread(SX, 128, px, sy + 4, 5, K.silkD);
    out += g(spider(t, { id: 'hk' }), { x: px, y: sy, s: 1.25 });
    out += kidShow('S', t, 170, 840, { s: 0.5, start: 0.1, n: 0, look: [8, -8], bubble: false });
    out += kidShow('B', t, 350, 840, { s: 0.5, start: 0.3, n: 1, look: [8, -8] });
    // いとは どこから？
    const a = win(t, c1 + 0.3, c3 - 0.2, 0.3), b = win(t, cueF(1, 0.3), c3 - 0.2, 0.3);
    out += g(`<circle cx="${f1(px)}" cy="${f1(sy + 6)}" r="${f1(34 + Math.sin(t * 6) * 4)}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o: win(t, cueF(1, 0.55), c3 - 0.2, 0.3) });
    out += tag(px, sy + 282, 1610, 640, 'くちでは ない', b, { col: C.redUi, size: 44 });
    out += tag(px, sy + 6, 1620, 300, 'おなかの さきから', win(t, cueF(1, 0.55), c3 - 0.2, 0.3), { col: C.accent, size: 44 });
    out += lab(640, 250, 'ぶらーん', win(t, c0 + 0.5, c1 - 0.2, 0.3), { size: 50, col: K.silkD });
    out += lab(660, 470, 'どうして おしりから？', win(t, c3 + 0.3, 1e9, 0.3), { size: 52, col: C.redUi });
    out += pop(bigQ(170), t, cueF(3, 0.4), 660, 300);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${K.glueD}">クモ</tspan>は、どうして</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">おしりから <tspan fill="${K.liqD}">いと</tspan>を だせるの？</text>`, { x: 960, y: 480, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const so = prog(t, tt0 + 1.6, 0.4), dy = lerp(-60, 0, eo(prog(t, tt0 + 1.6, 0.9)));
      out += g(thread(960, 560, 960, 640 + dy, 4, K.silkD) + g(spider(t, { id: 'tt' }), { x: 960, y: 636 + dy, s: 0.56 }), { o: so });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'おなかの なかで、いとは どう なっている？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const XX = 1690, YY = 330;
    let ab = `<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/>`;
    ab += `<clipPath id="gsc"><ellipse cx="0" cy="6" rx="78" ry="104"/></clipPath><ellipse cx="0" cy="6" rx="78" ry="104" fill="${K.abY}"/><g clip-path="url(#gsc)">` + [-52, -2, 48, 96].map(y => `<path d="M -90 ${y} Q 0 ${y + 24} 90 ${y}" fill="none" stroke="${K.abK}" stroke-width="18"/>`).join('') + `</g><ellipse cx="0" cy="6" rx="78" ry="104" fill="none" stroke="${K.abK}" stroke-width="6"/>`;
    ab += `<circle cx="0" cy="10" r="50" fill="#fff" opacity="0.92"/>` + text(0, 14, '？', { size: 76, w: 900, fill: C.ochre });
    out += pop(ab, t, cue(0) + 0.6, XX, YY);
    out += g(ctext(XX, 500, 'クモの おなか', { size: 34, w: 900 }), { o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1580, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. いとの でぐち「いといぼ」。うんちの あなとは べつ。おおくの クモで 6つ
SCENES.push({
  id: 'spinneret',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    out += branch(-40, 196, 700, { w: 34, leaves: 4, seed: 5 }) + topBadge();
    const PX = 430 + Math.sin(t * 1.1) * 5, PY = 276 + Math.sin(t * 1.7) * 5;
    out += thread(430, 190, PX, PY + 4, 5, K.silkD);
    out += g(spider(t, { id: 'sn' }), { x: PX, y: PY, s: 1.2 });
    const LX = 1330, LY = 440, LR = 290;
    const wO = prog(t, c0 + 0.5, 0.5);
    out += g(`<circle cx="${f1(PX)}" cy="${f1(PY + 8)}" r="${f1(36 + Math.sin(t * 6) * 4)}" fill="none" stroke="${C.accent}" stroke-width="8"/><line x1="${f1(PX + 40)}" y1="${f1(PY)}" x2="${LX - LR - 14}" y2="${LY - 60}" stroke="${C.accent}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round"/>`, { o: wO });
    // A：よこから みた おなかの さき
    const aO = wO * (1 - prog(t, c2 - 0.3, 0.4));
    if (aO > 0) {
      let w = `<clipPath id="snA"><ellipse cx="${LX - 40}" cy="${LY + 330}" rx="300" ry="470"/></clipPath><ellipse cx="${LX - 40}" cy="${LY + 330}" rx="300" ry="470" fill="${K.abY}"/><g clip-path="url(#snA)">` +
        [LY + 60, LY + 180, LY + 300].map(y => `<path d="M ${LX - 360} ${y} Q ${LX - 40} ${y + 70} ${LX + 280} ${y}" fill="none" stroke="${K.abK}" stroke-width="46"/>`).join('') + `</g><ellipse cx="${LX - 40}" cy="${LY + 330}" rx="300" ry="470" fill="none" stroke="${K.abK}" stroke-width="8"/>`;
      // うんちの あな（さきっぽ）
      w += `<ellipse cx="${LX - 46}" cy="${LY - 140}" rx="26" ry="14" fill="#d59a1c" stroke="${K.abK}" stroke-width="5"/><ellipse cx="${LX - 46}" cy="${LY - 142}" rx="9" ry="5" fill="${K.abK}"/>`;
      // いといぼ（3つ みえる）と いと
      const cones = [[LX + 70, LY - 96, 78, 34], [LX + 120, LY - 44, 62, 28], [LX + 152, LY + 20, 80, 34]];
      const MX = LX + 190, MY = LY - 190;
      cones.forEach(([x, y, l, wd], i) => {
        const a = -52 + i * 7, r = a * Math.PI / 180, tx = x + Math.cos(r) * l, ty = y + Math.sin(r) * l;
        w += thread(tx, ty, MX, MY, 4, K.silkD);
        w += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M -8 ${-wd} Q ${l * 0.7} ${-wd * 0.8} ${l} 0 Q ${l * 0.7} ${wd * 0.8} -8 ${wd} Z" fill="${K.nub}" stroke="${K.nubD}" stroke-width="5" stroke-linejoin="round"/><circle cx="${l - 6}" cy="0" r="6" fill="${K.nubD}"/></g>`;
      });
      w += thread(MX, MY, MX + 4, LY - LR - 20, 7, K.silkD);
      out += lensWin('snw', LX, LY, LR, w, aO, '#fffdf5');
      out += tag(LX + 176, LY - 30, 1730, 620, 'いといぼ', aO * prog(t, cueF(0, 0.55), 0.3), { col: K.nubD, size: 50 });
      out += tag(LX + 190, LY - 250, 1740, 150, 'いと', aO * prog(t, c0 + 1.2, 0.3), { col: K.silkD, size: 44 });
      out += tag(LX - 46, LY - 142, 960, 200, 'うんちの あな', aO * prog(t, c1 + 0.4, 0.3), { col: C.redUi, size: 44 });
      out += pop(badge('べつの ばしょ', { fill: C.redUi, size: 46 }), t, cueF(1, 0.55), LX, 790, { end: c2 - 0.2 });
    }
    // B：したから みた ところ。6つ
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      let w = `<rect x="${LX - 320}" y="${LY - 320}" width="640" height="640" fill="${K.abY}"/>` + [-230, -20, 190].map(y => `<path d="M ${LX - 340} ${LY + y} Q ${LX} ${LY + y + 60} ${LX + 340} ${LY + y}" fill="none" stroke="${K.abK}" stroke-width="54" opacity="0.9"/>`).join('');
      w += `<circle cx="${LX}" cy="${LY}" r="196" fill="#e9b12a" stroke="${K.abK}" stroke-width="6"/>`;
      const nubs = [[-104, -84, 54], [104, -84, 54], [-48, 4, 34], [48, 4, 34], [-112, 96, 58], [112, 96, 58]];
      nubs.forEach(([x, y, r], i) => {
        const k = prog(t, cueF(2, 0.3 + i * 0.1), 0.25);
        w += `<circle cx="${LX + x}" cy="${LY + y}" r="${r}" fill="${K.nub}" stroke="${K.nubD}" stroke-width="6"/><circle cx="${LX + x}" cy="${LY + y}" r="${r * 0.36}" fill="${K.nubD}" opacity="0.55"/>`;
        w += g(`<circle r="26" fill="${C.accent}"/>` + text(0, 2, String(i + 1), { size: 34, w: 900, fill: '#fff' }), { x: LX + x, y: LY + y, o: k, s: Math.max(back(k), 0.001) });
      });
      out += lensWin('snw2', LX, LY, LR, w, bO, K.abY);
      out += g(ctext(LX, 110, 'おなかの さきを したから みると', { size: 36, w: 900 }), { o: bO });
      out += burst(LX, 782, 'いといぼは 6つ', t, cueF(2, 0.8), { col: K.nubD, size: 50 });
      out += lab(1740, 620, 'おおくの クモ', bO * prog(t, cueF(2, 0.15), 0.3), { size: 38, col: C.muted });
    }
    return out;
  },
});

// おなかを よこから みた え（あたまが ひだり）。cut：なかを みせる
const AB = { x: 900, y: 480, rx: 500, ry: 270 }, SPN = [1283, 654];
function sideSpider(t, cut = 0) {
  let o = `<rect x="-40" y="772" width="700" height="30" rx="15" fill="${K.bark}"/>`;
  [0, 1, 2, 3].forEach(i => { const x0 = 150 + i * 70, w = Math.sin(t * 2 + i) * 4; o += pline([[x0, 520], [x0 - 70 + i * 36, 640 + w], [x0 - 96 + i * 52, 768]], 22, K.leg); });
  o += `<rect x="380" y="456" width="90" height="56" rx="26" fill="${K.ceph}"/>`;
  o += `<ellipse cx="262" cy="496" rx="172" ry="118" fill="${K.ceph}"/>`;
  o += `<circle cx="150" cy="470" r="24" fill="#fff"/><circle cx="144" cy="474" r="12" fill="${K.abK}"/><path d="M 108 528 Q 124 544 146 538" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
  o += `<clipPath id="ssc"><ellipse cx="${AB.x}" cy="${AB.y}" rx="${AB.rx}" ry="${AB.ry}"/></clipPath><ellipse cx="${AB.x}" cy="${AB.y}" rx="${AB.rx}" ry="${AB.ry}" fill="${K.abY}"/>`;
  o += `<g clip-path="url(#ssc)">` + [520, 730, 940, 1150, 1340].map(x => `<path d="M ${x} 180 Q ${x + 50} 480 ${x} 780" fill="none" stroke="${K.abK}" stroke-width="56"/>`).join('') + `</g>`;
  // いといぼ（おなかの うしろ・した）
  [[-26, 34], [6, 62], [36, 44]].forEach(([dx, a], i) => { o += `<g transform="translate(${SPN[0] + dx} ${SPN[1] - 8 + i * 4}) rotate(${a})"><path d="M -6 -22 Q 40 -18 56 0 Q 40 18 -6 22 Z" fill="${K.nub}" stroke="${K.nubD}" stroke-width="5" stroke-linejoin="round"/></g>`; });
  if (cut > 0) o += g(`<ellipse cx="${AB.x}" cy="${AB.y}" rx="${AB.rx - 30}" ry="${AB.ry - 28}" fill="${K.inside}" stroke="#e2c79c" stroke-width="6"/>`, { o: cut });
  o += `<ellipse cx="${AB.x}" cy="${AB.y}" rx="${AB.rx}" ry="${AB.ry}" fill="none" stroke="${K.abK}" stroke-width="8"/>`;
  return o;
}
// いとせん（ふくろ と くだ）。lv：みずいろの こさ
function glands(t, o = 1) {
  if (o <= 0) return '';
  const tube = (d, w, a = 1) => `<path d="${d}" fill="none" stroke="${K.liqD}" stroke-width="${w + 10}" stroke-linecap="round" opacity="${a}"/><path d="${d}" fill="none" stroke="${K.liq}" stroke-width="${w}" stroke-linecap="round" opacity="${a}"/>`;
  let s = '';
  // うしろの ちいさい 2つ
  s += tube(`M 1100 340 Q 1260 420 ${SPN[0] + 8} ${SPN[1] - 30}`, 10, 0.75) + `<ellipse cx="980" cy="322" rx="128" ry="50" fill="${K.liq}" stroke="${K.liqD}" stroke-width="6" opacity="0.75" transform="rotate(8 980 322)"/>`;
  s += tube(`M 860 632 Q 1080 690 ${SPN[0] - 26} ${SPN[1] - 4}`, 10, 0.75) + `<ellipse cx="750" cy="618" rx="118" ry="46" fill="${K.liq}" stroke="${K.liqD}" stroke-width="6" opacity="0.75" transform="rotate(6 750 618)"/>`;
  // おおきい ふくろ
  s += tube(`M 500 448 Q 560 400 640 436`, 12);
  s += tube(`M 950 470 Q 1090 500 1150 570 T ${SPN[0] - 6} ${SPN[1] - 14}`, 16);
  s += `<path d="M 624 440 Q 700 360 830 372 Q 960 384 968 468 Q 960 540 820 532 Q 690 524 624 440 Z" fill="${K.liq}" stroke="${K.liqD}" stroke-width="8" stroke-linejoin="round"/>`;
  s += `<clipPath id="glc"><path d="M 624 440 Q 700 360 830 372 Q 960 384 968 468 Q 960 540 820 532 Q 690 524 624 440 Z"/></clipPath><g clip-path="url(#glc)">`;
  for (let i = 0; i < 5; i++) s += `<ellipse cx="${f1(700 + i * 60 + Math.sin(t * 0.9 + i * 1.4) * 34)}" cy="${f1(440 + Math.cos(t * 0.7 + i * 2.1) * 30)}" rx="34" ry="16" fill="${K.liqL}" opacity="0.7"/>`;
  s += `</g>`;
  return g(s, { o });
}

// 4. おなかの なかの「いとせん」。いとの もとは えきたい
SCENES.push({
  id: 'gland',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const cut = eo(prog(t, c0 + 0.3, 0.9));
    out += sideSpider(t, cut) + glands(t, prog(t, c0 + 0.8, 0.6));
    out += lab(900, 142, 'クモの おなかの なか', win(t, c0 + 0.4, cueF(0, 0.38), 0.3), { size: 46 });
    out += tag(800, 400, 900, 142, 'いとせん＝いとの もとを つくる', prog(t, cueF(0, 0.4), 0.3), { col: K.liqD, size: 44 });
    out += tag(SPN[0] + 30, SPN[1] + 30, 1250, 800, 'いといぼ', prog(t, cueF(0, 0.75), 0.3) * (1 - prog(t, c2 - 0.2, 0.3)), { col: K.nubD, size: 40 });
    // まだ いとでは ない。えきたい
    out += lab(560, 250, 'まだ いとでは ない', win(t, c1 + 0.5, c2 - 0.2, 0.3), { size: 44, col: C.redUi });
    out += burst(820, 600, 'えきたい', t, cueF(1, 0.7), { col: K.liqD, size: 58, end: c2 + 0.2 });
    // みずに とけた タンパクしつ
    const LX = 1650, LY = 320, LR = 196, lO = prog(t, c2 - 0.1, 0.5);
    if (lO > 0) {
      out += g(`<line x1="930" y1="440" x2="${LX - LR - 10}" y2="${LY + 30}" stroke="${K.liqD}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round"/>`, { o: lO });
      let w = '';
      for (let i = 0; i < 6; i++) w += `<ellipse cx="${f1(LX - 150 + rnd(i, 41) * 300)}" cy="${f1(LY - 150 + rnd(i, 42) * 300)}" rx="44" ry="20" fill="#fff" opacity="0.35"/>`;
      for (let i = 0; i < 13; i++) {
        const k = prog(t, c2 + 0.5 + i * 0.07, 0.3); if (k <= 0) continue;
        const x = LX - 150 + rnd(i, 43) * 300 + Math.sin(t * 0.8 + i * 2.3) * 16, y = LY - 150 + rnd(i, 44) * 300 + Math.cos(t * 0.7 + i * 1.3) * 16;
        w += chain(x, y, rnd(i, 45) * 360 + t * 12 * (i % 2 ? 1 : -1), 0, { o: k, len: 58 });
      }
      out += lensWin('glw', LX, LY, LR, w, lO, K.liq);
      out += g(ctext(LX, 84, 'みずに とけた タンパクしつ', { size: 36, w: 900, fill: K.liqD }), { o: prog(t, cueF(2, 0.35), 0.3) });
    }
    // カメレオン
    // カメレオン（クモの ほうを むく ように、ひだりむきに する）
    const KX = 1700;
    out += `<g transform="translate(${2 * KX} 0) scale(-1 1)">${kidShow('K', t, KX, 846, { s: 0.7, start: cueE(2) - 0.4, n: 0, bubble: false })}</g>`;
    out += talkBubble('K', 1610, 584, 1600, 676);
    return out;
  },
});

// 5. でる ときに ひっぱられて かたまる（いちばんの みせば）
const PL = { y: 500, x0: 80, sac: 560, noz0: 1240, noz1: 1330, H: 150, th: 13 };
const plH = x => x < 200 ? PL.H * Math.sqrt(Math.max(0, 1 - Math.pow((200 - x) / 120, 2))) : x <= PL.sac ? PL.H : x <= PL.noz0 ? lerp(PL.H, 26, eio((x - PL.sac) / (PL.noz0 - PL.sac))) : x <= PL.noz1 ? lerp(26, PL.th, (x - PL.noz0) / (PL.noz1 - PL.noz0)) : PL.th;
const plPath = (xa, xb, step = 20) => { const up = [], dn = []; for (let x = xa; x <= xb + 0.01; x += step) { const h = plH(x); up.push(`${f1(x)} ${f1(PL.y - h)}`); dn.unshift(`${f1(x)} ${f1(PL.y + h)}`); } return `M ${up.join(' L ')} L ${dn.join(' L ')} Z`; };
SCENES.push({
  id: 'pull',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const flowT = Math.max(0, t - (c0 + 1.4)), tip = lerp(PL.noz1, 2000, eo(prog(t, c0 + 1.4, 2.2)));
    // いと（はいいろ）
    if (tip > PL.noz1 + 1) {
      out += `<line x1="${PL.noz1 - 4}" y1="${PL.y}" x2="${f1(tip)}" y2="${PL.y}" stroke="${K.silkD}" stroke-width="${PL.th * 2 + 8}" stroke-linecap="round"/><line x1="${PL.noz1 - 4}" y1="${PL.y}" x2="${f1(tip)}" y2="${PL.y}" stroke="${K.silk}" stroke-width="${PL.th * 2}" stroke-linecap="round"/>`;
      out += `<line x1="${PL.noz1}" y1="${PL.y - 5}" x2="${f1(tip - 6)}" y2="${PL.y - 5}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.5" stroke-dasharray="46 30" stroke-dashoffset="${f1(-flowT * 105)}"/>`;
    }
    // ふくろ と とおりみち（えきたい）
    out += `<path d="${plPath(PL.x0, PL.noz1)}" fill="${K.liq}" stroke="${K.liqD}" stroke-width="10" stroke-linejoin="round"/>`;
    // すこし すっぱく なる（とおりみちの いろ）
    const acid = win(t, c2 + 0.3, c3 - 0.2, 0.5);
    if (acid > 0) out += `<linearGradient id="plac" gradientUnits="userSpaceOnUse" x1="${PL.sac}" y1="0" x2="${PL.noz1}" y2="0"><stop offset="0" stop-color="#ffe066" stop-opacity="0"/><stop offset="1" stop-color="#ffe066" stop-opacity="0.85"/></linearGradient><path d="${plPath(PL.sac, PL.noz1)}" fill="url(#plac)" opacity="${f1(acid)}"/>`;
    // いといぼ
    out += `<path d="M ${PL.noz0 - 30} ${PL.y - 58} L ${PL.noz1 + 8} ${PL.y - 24} L ${PL.noz1 + 8} ${PL.y - PL.th - 3} L ${PL.noz0 - 30} ${PL.y - 30} Z M ${PL.noz0 - 30} ${PL.y + 58} L ${PL.noz1 + 8} ${PL.y + 24} L ${PL.noz1 + 8} ${PL.y + PL.th + 3} L ${PL.noz0 - 30} ${PL.y + 30} Z" fill="${K.nub}" stroke="${K.nubD}" stroke-width="5" stroke-linejoin="round"/>`;
    // タンパクしつの くさり：ふくろでは ばらばら、とおりみちで そろう
    const NP = 54;
    for (let i = 0; i < NP; i++) {
      const u = (rnd(i, 51) + flowT * 0.045) % 1, x = 110 + u * 1890;
      if (x > tip - 20 && x > PL.noz1 - 10) continue;
      const h = plH(x), v = rnd(i, 52) * 2 - 1, k = eio(clamp((x - PL.sac) / (PL.noz0 - PL.sac - 60)));
      const inThread = x > PL.noz1;
      const y = PL.y + v * Math.max(0, h - (inThread ? 5 : 16)) * 0.86 + (1 - k) * Math.sin(t * 0.9 + i * 2.2) * 8;
      const ang = (rnd(i, 53) * 360 + t * 16 * (i % 2 ? 1 : -1)) * (1 - k);
      out += chain(x, y, ang, k, { len: inThread ? 40 : 52, w: inThread ? 4 : 6, o: inThread ? 0.85 : 1 });
    }
    // なまえ
    out += lab(330, 270, 'いとせん', prog(t, 0.4, 0.3), { col: K.liqD, size: 46 });
    out += lab(900, 330, 'とおりみち', prog(t, 0.7, 0.3) * (1 - prog(t, c2 - 0.2, 0.3)), { col: K.liqD, size: 42 });
    out += tag(PL.noz0 + 30, PL.y + 50, 1150, 684, 'いといぼ', prog(t, cueF(0, 0.3), 0.3) * (1 - prog(t, c3 - 0.2, 0.3)), { col: K.nubD, size: 44 });
    // ひっぱる
    const pO = win(t, c0 + 1.4, c1 - 0.1, 0.3);
    if (pO > 0) { const ax = Math.min(tip, 1560) + (Math.sin(t * 5) + 1) * 14; out += g(arrow2(ax + 40, PL.y - 84, ax + 220, PL.y - 84, C.redUi, 16) + ctext(Math.min(tip, 1560) + 90, PL.y - 150, 'ぐーっと ひっぱる', { size: 46, w: 900, fill: C.redUi }), { o: pO }); }
    out += lab(1640, 610, 'いと', prog(t, c0 + 3.2, 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { col: K.silkD, size: 46 });
    // そろって ならぶ（おおきく みる）
    const LX = 1650, LY = 250, LR = 156, lO = prog(t, cueF(1, 0.42), 0.4);
    out += lab(330, 730, 'ばらばら', win(t, c1 + 0.4, c2 - 0.2, 0.3), { col: K.chain, size: 48 });
    if (lO > 0) {
      out += g(`<line x1="${LX}" y1="${LY + LR + 12}" x2="${LX}" y2="${PL.y - PL.th - 8}" stroke="${K.silkD}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round"/>`, { o: lO });
      let w = `<rect x="${LX - 200}" y="${LY - 92}" width="400" height="184" fill="${K.silk}"/><rect x="${LX - 200}" y="${LY - 92}" width="400" height="12" fill="${K.silkD}"/><rect x="${LX - 200}" y="${LY + 80}" width="400" height="12" fill="${K.silkD}"/>`;
      for (let r = 0; r < 5; r++) for (let j = -1; j < 6; j++) { const x = LX - 200 + ((j * 84 + r * 37 + flowT * 60) % 504 + 504) % 504 - 50; w += chain(x, LY - 60 + r * 30, 0, 1, { len: 70, w: 8 }); }
      out += lensWin('plw', LX, LY, LR, w, lO, '#fff');
      out += tag(LX - LR - 4, LY, 1250, 210, 'そろって ならぶ', prog(t, cueF(1, 0.5), 0.3) * (1 - prog(t, c3 - 0.2, 0.3)), { col: K.chain, size: 44 });
    }
    out += burst(1630, 700, 'かたい いとに！', t, cueF(1, 0.78), { col: K.silkD, size: 48, end: c2 - 0.1 });
    // とおりみちで おきて いる こと
    const iO = win(t, c2 + 0.2, c3 - 0.2, 0.4);
    if (iO > 0) {
      let s = '';
      const lemon = `<ellipse cx="0" cy="0" rx="34" ry="25" fill="#ffe14d" stroke="#c9a400" stroke-width="5"/><path d="M -34 0 l -12 -3 M 34 0 l 12 3" stroke="#c9a400" stroke-width="7" stroke-linecap="round"/>`;
      s += g(lemon, { x: 660, y: 300 }) + lab(930, 300, 'すこし すっぱく なる', 1, { col: '#a88400', size: 44 });
      const sw = prog(t, cueF(2, 0.5), 0.4);
      if (sw > 0) {
        for (let j = 0; j < 6; j++) {
          const x = 700 + j * 88, ph = ((t * 0.5 + j * 0.17) % 1), h = plH(x);
          s += `<circle cx="${x}" cy="${f1(PL.y - h * 0.3 - ph * (h * 0.7 + 90))}" r="13" fill="#4fae6a" opacity="${f1(sw * (1 - ph))}"/>`;
          s += `<circle cx="${x + 40}" cy="${f1(PL.y + h + 100 - ph * (h * 0.7 + 100))}" r="13" fill="#8a5cf0" opacity="${f1(sw * Math.min(1, ph * 3))}"/>`;
        }
        s += lab(940, 760, 'しおの なかまが いれかわる', sw, { col: '#6a43c8', size: 44 });
        s += g(`<circle cx="-36" cy="0" r="12" fill="#4fae6a"/>` + arrow2(-18, 0, 28, 0, C.ink, 6) + `<circle cx="48" cy="0" r="12" fill="#8a5cf0"/>`, { x: 554, y: 760, o: sw });
      }
      out += g(s, { o: iO });
    }
    // もう えきたいには もどらない
    const nO = prog(t, c3 + 0.2, 0.4);
    if (nO > 0) {
      const dk = eo(prog(t, c3 + 0.4, 1.0));
      out += g(`<path d="M 1430 430 Q 960 140 470 320" fill="none" stroke="${C.redUi}" stroke-width="12" stroke-linecap="round" stroke-dasharray="1200" stroke-dashoffset="${f1(1200 * (1 - dk))}"/>` + (dk > 0.95 ? `<path d="M 470 320 L 520 276 L 532 334 Z" fill="${C.redUi}" stroke="${C.redUi}" stroke-width="10" stroke-linejoin="round"/>` : ''), { o: nO });
      out += pop(batsu(58), t, cueF(3, 0.45), 950, 262);
      out += lab(960, 720, 'もう えきたいには もどらない', prog(t, cueF(3, 0.45), 0.3), { col: C.redUi, size: 50 });
      out += g(ctext(960, 800, '（と かんがえられて いる）', { size: 36, w: 700, fill: C.muted }), { o: prog(t, cueF(3, 0.7), 0.3) });
    }
    return out;
  },
});

// 6. なんしゅるいもの いと。いのちづなは つよい
const kindIcon = [
  // くっつける いと
  () => `<rect x="-110" y="-70" width="220" height="30" rx="15" fill="${K.bark}"/>` + pline([[0, 70], [0, -40]], 6, K.silkD) + pline([[-34, -44], [-20, -36], [-6, -46], [8, -36], [22, -46], [34, -38]], 6, K.silkD) + pline([[-28, -34], [-12, -26], [2, -34], [16, -26], [28, -32]], 5, K.silkD),
  // いのちづな
  t => thread(0, -84, 0, -24, 5, K.silkD) + g(spider(t, { id: 'ki1', wig: 0.6 }), { x: 0, y: -26, s: 0.36 }),
  // ねばる いと
  () => pline([[-110, -10], [110, 10]], 6, K.silkD) + [-80, -40, 0, 40, 80].map(x => `<circle cx="${x}" cy="${x * 0.09}" r="15" fill="${K.glue}" stroke="${K.glueD}" stroke-width="3"/><circle cx="${x - 4}" cy="${x * 0.09 - 5}" r="4" fill="#fff" opacity="0.8"/>`).join(''),
  // えものを まく いと
  () => `<ellipse cx="0" cy="0" rx="74" ry="46" fill="${K.silkL}" stroke="${K.silkD}" stroke-width="5"/>` + [-48, -24, 0, 24, 48].map(x => `<path d="M ${x - 12} -40 Q ${x + 8} 0 ${x - 12} 40" fill="none" stroke="${K.silk}" stroke-width="5" stroke-linecap="round"/>`).join('') + `<circle cx="84" cy="0" r="14" fill="#2a3033"/><circle cx="90" cy="-6" r="4" fill="#c2473d"/><circle cx="90" cy="6" r="4" fill="#c2473d"/>`,
  // たまごを まもる いと
  () => `<path d="M -90 -70 Q 0 -100 90 -64 Q 20 -40 -90 -70 Z" fill="${K.leaf}"/>` + pline([[0, -60], [0, -34]], 5, K.silkD) + `<circle cx="0" cy="14" r="52" fill="${K.silkL}" stroke="${K.silkD}" stroke-width="5"/>` + [[-18, 0], [14, -10], [4, 22], [-22, 28], [24, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y + 14}" r="10" fill="#f6e3a8" opacity="0.9"/>`).join(''),
];
const KINDS = [['くっつける', 'いと'], ['いのちづなの', 'いと'], ['ねばる', 'いと'], ['えものを', 'まく いと'], ['たまごを', 'まもる いと']];
// ぶらさがる ひと（クモの いとの ひも）
const hangPerson = t => {
  const sw = Math.sin(t * 1.6) * 3, L = 92;
  return `<g transform="rotate(${f1(sw)})"><line x1="0" y1="0" x2="0" y2="${L}" stroke="${K.silkD}" stroke-width="12" stroke-linecap="round"/><line x1="0" y1="0" x2="0" y2="${L}" stroke="${K.silkL}" stroke-width="5" stroke-dasharray="8 8"/>` +
    `<line x1="-64" y1="${L + 4}" x2="64" y2="${L + 4}" stroke="${K.bark}" stroke-width="14" stroke-linecap="round"/>` +
    `<path d="M -46 ${L + 6} L -32 ${L + 130} M 46 ${L + 6} L 32 ${L + 130}" stroke="#f0c8a8" stroke-width="18" stroke-linecap="round"/><circle cx="-46" cy="${L + 4}" r="13" fill="#f0c8a8"/><circle cx="46" cy="${L + 4}" r="13" fill="#f0c8a8"/>` +
    `<g transform="translate(0 ${L - 30})"><circle cx="0" cy="130" r="34" fill="#f0c8a8"/><path d="M -34 124 Q -30 90 0 92 Q 30 90 34 124 Q 16 108 0 110 Q -16 108 -34 124 Z" fill="#3a2a22"/><circle cx="-11" cy="134" r="4" fill="#3a2a22"/><circle cx="11" cy="134" r="4" fill="#3a2a22"/><path d="M -8 146 Q 0 153 8 146" fill="none" stroke="#3a2a22" stroke-width="3.5" stroke-linecap="round"/>` +
    `<rect x="-36" y="160" width="72" height="96" rx="26" fill="${C.blueUi}"/><path d="M -18 250 L -24 324 M 18 250 L 24 324" stroke="#4a5568" stroke-width="22" stroke-linecap="round"/><path d="M -36 328 h 24 M 12 328 h 24" stroke="#3a2a22" stroke-width="14" stroke-linecap="round"/></g></g>`;
};
SCENES.push({
  id: 'kinds',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = paperBg() + topBadge();
    // A：つくりわける
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('つかいみちで つくりわける', { fill: C.accent, size: 46 }), t, c0 + 0.4, 960, 200);
      KINDS.forEach(([l1, l2], i) => {
        const st = cueF(0, 0.3) + i * 0.42;
        a += pop(card(336, 400) + g(kindIcon[i](t), { y: -70 }) + ctext(0, 96, l1, { size: fit(l1, 290, 44, 900), w: 900 }) + ctext(0, 150, l2, { size: 44, w: 900 }), t, st, 200 + i * 380, 510);
      });
      out += g(a, { o: aO });
    }
    // B：いのちづな
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      let b = branch(-40, 214, 860, { w: 38, leaves: 5, seed: 8 });
      const SX = 430, dr = eo(prog(t, c1 + 0.9, 0.7)), sy = lerp(262, 450, dr) + Math.sin(t * 1.7) * 5 * dr;
      b += thread(SX, 208, SX, sy + 4, 6, K.silkD);
      b += g(spider(t, { id: 'kd', wig: 1 + (1 - dr) * 1.5 }), { x: SX, y: sy, s: 1.0 });
      b += burst(760, 390, 'あぶない！', t, c1 + 0.3, { col: C.red, size: 50, end: c1 + 2.4, shake: 3 });
      b += tag(SX, lerp(236, 330, dr), 800, 560, 'いのちづな', prog(t, cueF(1, 0.6), 0.3), { col: K.silkD, size: 50 });
      out += g(b, { o: bO });
    }
    // C：やわらかい てつより つよい
    const cO = win(t, c2 + 0.1, c4 - 0.2, 0.4);
    if (cO > 0) {
      const k1 = eo(prog(t, cueF(2, 0.35), 0.9)), k2 = eo(prog(t, cueF(2, 0.55), 0.7));
      let c = card(700, 270) + ctext(0, -88, 'ひっぱる ちからへの つよさ', { size: 38, w: 900 });
      c += text(-312, -18, 'いのちづな', { size: 36, w: 900, anchor: 'start', fill: K.silkD }) + `<rect x="-90" y="-38" width="${f1(390 * k1)}" height="40" rx="20" fill="${K.silk}"/>`;
      c += text(-312, 56, 'やわらかい てつ', { size: 32, w: 900, anchor: 'start', fill: '#55606b' }) + `<rect x="-20" y="36" width="${f1(200 * k2)}" height="40" rx="8" fill="#55606b"/>`;
      out += g(c, { x: 1360, y: 312, o: cO });
    }
    out += kidShow('S', t, 1780, 846, { s: 0.5, start: cueE(2) - 0.5, n: 0, end: c4 + 0.3 });
    // D：2006ねん、ひとが ぶらさがる じっけん
    const dO = prog(t, c4 + 0.2, 0.4);
    if (dO > 0) {
      let d = card(640, 600);
      d += `<rect x="-250" y="-262" width="500" height="26" rx="10" fill="#8f8a80"/><rect x="-250" y="-262" width="26" height="500" fill="#a8a398"/><rect x="224" y="-262" width="26" height="500" fill="#a8a398"/><rect x="-290" y="232" width="580" height="16" rx="8" fill="#c9c3b6"/>`;
      d += g(hangPerson(t), { x: 0, y: -238 });
      d += g(arrow2(130, 176, 130, 226, C.accent, 7) + arrow2(130, 206, 130, 160, C.accent, 7), { o: prog(t, cueF(4, 0.6), 0.3) });
      out += g(d, { x: 1330, y: 440, o: dO, s: lerp(0.95, 1, eo(dO)) });
      out += pop(badge('2006ねん', { fill: C.ochre, size: 44 }), t, c4 + 0.5, 1090, 180);
      out += tag(1330, 250, 1690, 250, 'クモの いとの ひも', prog(t, cueF(4, 0.35), 0.3), { col: K.silkD, size: 36 });
      out += lab(1330, 792, 'ひとが ぶらさがれた', prog(t, cueF(4, 0.6), 0.3), { col: C.accent, size: 44 });
    }
    return out;
  },
});

// 7. ねばるのは ぐるぐるの よこいとだけ
SCENES.push({
  id: 'web', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = darkBg() + topBadge(true);
    const rad = prog(t, 0.3, cueF(0, 0.3) - 0.3 + 0.6), spi = prog(t, cueF(0, 0.5), (cueE(0) - cueF(0, 0.5)) + 0.4);
    const hiR = Math.max(win(t, cueF(0, 0.3), cueF(0, 0.58), 0.3), win(t, c2, cueE(2) + 1.5, 0.3)), hiS = Math.max(win(t, cueF(0, 0.72), c1 - 0.3, 0.3), win(t, c1, c2 - 0.2, 0.3));
    out += webDraw({ rad, spi, beads: prog(t, c1 + 0.2, 0.6), hiRad: hiR, hiSpi: hiS });
    out += g(spider(t, { id: 'wb', wig: 0.5 }), { x: WEB.cx, y: WEB.cy - 54, s: 0.46, o: prog(t, 0.2, 0.4) });
    out += tag(...webPt(13, 250), 250, 150, 'たていと', prog(t, cueF(0, 0.34), 0.3), { col: '#1f6f8f', size: 46 });
    out += tag(...webPt(5, 262), 300, 800, 'よこいと', prog(t, cueF(0, 0.76), 0.3), { col: K.glueD, size: 46 });
    // ハエが よこいとに くっつく
    const FP = webPt(2.5, 250), fk = eo(prog(t, cueF(1, 0.5), 1.1)), fO = prog(t, cueF(1, 0.5), 0.2);
    if (fO > 0) { const fx = lerp(1960, FP[0], fk), fy = lerp(FP[1] - 260, FP[1], fk) + (1 - fk) * Math.sin(t * 9) * 16; out += g(fly(t, fk < 1 ? 1 : 0.25), { x: fx, y: fy, s: 1.5, r: 180 - 22 * (1 - fk) + (fk >= 1 ? Math.sin(t * 14) * 5 : 0), o: fO }); }
    // おおきく みる
    const L1 = [1400, 280, 172], L2 = [1400, 650, 172];
    const l1 = prog(t, c1 + 0.2, 0.4), l2 = prog(t, c2 - 0.1, 0.4);
    if (l1 > 0) {
      const [x, y, r] = L1;
      let w = pline([[x - 200, y + 24], [x + 200, y - 24]], 10, K.silkL);
      for (let j = 0; j < 5; j++) { const bx = x - 150 + j * 75, by = y + 18 - j * 9, k = back(prog(t, c1 + 0.5 + j * 0.12, 0.3)); w += g(`<ellipse rx="27" ry="23" fill="${K.glue}" stroke="${K.glueD}" stroke-width="4"/><circle cx="-8" cy="-8" r="6" fill="#fff" opacity="0.85"/>`, { x: bx, y: by, s: Math.max(k, 0.001) }); }
      out += g(`<line x1="${f1(webPt(1, 330)[0])}" y1="${f1(webPt(1, 330)[1])}" x2="${x - r - 10}" y2="${y + 20}" stroke="${K.glue}" stroke-width="7" stroke-dasharray="6 16" stroke-linecap="round"/>`, { o: l1 });
      out += lensWin('wb1', x, y, r, w, l1, K.dark2);
      out += g(ctext(1740, y - 62, 'よこいと', { size: 40, w: 900, fill: '#ffe08a' }), { o: l1 }) + lab(1740, y + 6, 'ねばる つぶ', prog(t, cueF(1, 0.25), 0.3), { col: K.glueD, size: 44 });
    }
    if (l2 > 0) {
      const [x, y, r] = L2;
      const w = pline([[x - 200, y - 30], [x + 200, y + 30]], 12, K.silkL);
      out += g(`<line x1="${f1(webPt(4, 372)[0])}" y1="${f1(webPt(4, 372)[1])}" x2="${x - r - 10}" y2="${y}" stroke="#7fe0ff" stroke-width="7" stroke-dasharray="6 16" stroke-linecap="round"/>`, { o: l2 });
      out += lensWin('wb2', x, y, r, w, l2, K.dark2);
      out += g(ctext(1740, y - 62, 'たていと', { size: 40, w: 900, fill: '#bfefff' }), { o: l2 }) + lab(1740, y + 6, 'つぶが ない', prog(t, cueF(2, 0.4), 0.3), { col: '#1f6f8f', size: 44 });
    }
    return out;
  },
});

// 8. じぶんの あみに くっつかない あし
SCENES.push({
  id: 'legs', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = darkBg() + topBadge(true);
    // おおきく した あみ（たていと 3ぼん と よこいと）
    const RX = [[150, 60], [470, 0], [800, -70]];
    RX.forEach(([x, dx]) => { out += thread(x + dx, -20, x - dx, 880, 6, K.silkL); });
    for (let j = 0; j < 7; j++) {
      const y = 150 + j * 112, pts = [];
      for (let x = -20; x <= 1000; x += 40) pts.push([x, y + Math.sin((x + j * 60) / 330 * Math.PI) * 10 + (x - 480) * 0.03 * (j - 3)]);
      out += pline(pts, 4, '#cfd9de');
      let b = ''; for (let x = 0; x <= 980; x += 30) { const p = pts[Math.min(pts.length - 1, Math.round((x + 20) / 40))]; b += `<circle cx="${x}" cy="${f1(p[1])}" r="5"/>`; }
      out += `<g fill="${K.glue}">${b}</g>`;
    }
    const sy = 190 + Math.min(t, 40) * 5;
    out += g(spider(t, { id: 'lg', wig: 1.3 }), { x: 470, y: sy, s: 1.0 });
    out += pop(bigQ(150), t, cueF(0, 0.35), 900, 240, { end: c1 - 0.1 });
    out += lab(900, 400, 'くっつかない？', win(t, cueF(0, 0.5), c1 - 0.2, 0.3), { size: 50, col: C.redUi });
    // あしの さきを おおきく みる
    const LX = 1400, LY = 450, LR = 300, lO = prog(t, c1 - 0.1, 0.5);
    if (lO > 0) {
      out += g(`<line x1="${f1(470 + 190)}" y1="${f1(sy + 300)}" x2="${LX - LR - 10}" y2="${LY + 80}" stroke="#fff" stroke-width="7" stroke-dasharray="6 16" stroke-linecap="round" opacity="0.8"/>`, { o: lO });
      const lift = t > c2 ? (0.5 - 0.5 * Math.cos((t - c2 - 0.3) * 2.0)) * prog(t, c2 + 0.3, 0.2) : 0, ldx = -16 * lift, ldy = -70 * lift;
      let w = pline([[LX - 330, LY + 196], [LX + 330, LY + 176]], 12, K.silkL);
      for (let j = 0; j < 5; j++) { const bx = LX - 250 + j * 125, by = LY + 194 - j * 7.5; w += `<ellipse cx="${bx}" cy="${f1(by)}" rx="30" ry="25" fill="${K.glue}" stroke="${K.glueD}" stroke-width="4"/><circle cx="${bx - 9}" cy="${f1(by - 9)}" r="7" fill="#fff" opacity="0.85"/>`; }
      // あし（うえの ひだりから、いとへ）
      const legP = `M ${LX - 250} ${LY - 300} L ${LX - 150} ${LY - 320} L ${LX + 52} ${LY + 96} Q ${LX + 40} ${LY + 132} ${LX + 6} ${LY + 120} Z`;
      const coat = prog(t, cueF(1, 0.5), 0.5);
      let leg = '';
      // えだわかれした け
      const hairs = [[LX - 172, LY - 180, 150], [LX - 128, LY - 96, 148], [LX - 86, LY - 14, 144], [LX - 40, LY + 62, 138], [LX + 10, LY + 118, 112], [LX + 40, LY + 108, 78], [LX - 6, LY - 110, 40], [LX + 28, LY - 30, 36], [LX + 54, LY + 50, 30]];
      const hk = prog(t, c1 + 0.5, 0.5);
      hairs.forEach(([x, y, a], i) => {
        const L = 86 * hk, r = a * Math.PI / 180, ex = x + Math.cos(r) * L, ey = y + Math.sin(r) * L, mx = x + Math.cos(r) * L * 0.55, my = y + Math.sin(r) * L * 0.55;
        leg += pline([[x, y], [ex, ey]], 7, K.leg);
        [-0.6, 0.6].forEach(da => { leg += pline([[mx, my], [mx + Math.cos(r + da) * L * 0.42, my + Math.sin(r + da) * L * 0.42]], 5, K.leg); });
      });
      leg += `<path d="${legP}" fill="${K.ceph}" stroke="${K.leg}" stroke-width="8" stroke-linejoin="round"/>`;
      if (coat > 0) leg += `<path d="${legP}" fill="none" stroke="#8fe3ff" stroke-width="10" stroke-linejoin="round" opacity="${f1(coat * (0.75 + 0.2 * Math.sin(t * 5)))}" stroke-dasharray="26 12" stroke-dashoffset="${f1(-t * 26)}"/>`;
      w += g(leg, { x: ldx, y: ldy });
      out += lensWin('lgw', LX, LY, LR, w, lO, K.dark2);
      out += tag(LX - 150 + ldx, LY - 30 + ldy, 800, 190, 'えだわかれした け', prog(t, cueF(1, 0.22), 0.3), { col: K.leg, size: 44 });
      out += tag(LX - 30 + ldx, LY - 120 + ldy, 760, 716, 'くっつきにくい ぬりもの', prog(t, cueF(1, 0.55), 0.3), { col: '#1f7fa8', size: 42 });
      out += lab(LX + 30, 790, 'あしの うごかしかたも くふう', prog(t, cueF(2, 0.45), 0.3), { col: C.accent, size: 44 });
      out += g(ctext(LX + 40, 108, 'ねったいの クモ 2しゅるいで しらべた', { size: 30, w: 700, fill: '#dfeee9' }), { o: prog(t, c1 + 1.4, 0.4) });
    }
    return out;
  },
});

// 9. こたえ と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[2][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['おなかの なかは えきたい', K.liqD], ['ひっぱられて かたまる', C.accent], ['いとに なる', K.silkD]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c3b = cueF(3, 0.34), c3c = cueF(3, 0.66);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'はなれて、たていとと よこいとを くらべる', C.ink, c1],
        [okIcon(), 'ぶらさがる クモの いとは、どこから？', C.ink, c2],
        [warnIcon(0.5), 'あみや クモには さわらない', C.red, c3],
        [warnIcon(0.5), 'かおを ちかづけすぎない', C.red, c3b],
        [okIcon(), 'おとなと いっしょに みる', C.accent, c3c],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 46, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 300 + i * 108); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = K.dark) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const W2 = { cx: 0, cy: -55, R: 190, n: 14 };
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const hr = win(t, cueF(1, 0.55), cueF(1, 0.78), 0.2), hs = win(t, cueF(1, 0.78), c2 - 0.2, 0.2);
        let q = webDraw({ W: W2, turns: 6, r0: 40, beads: 0, hiRad: hr, hiSpi: hs, lw: 0.8 }) + g(spider(t, { id: 'lk1', wig: 0.4 }), { x: 0, y: -82, s: 0.24 });
        p += g(clip('lkc1', q) + g(lensIcon(), { x: 190, y: 60, s: 0.55 }) + cap('たていと と よこいと'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="#dff1f7"/>` + branch(-300, -214, 300, { w: 30, leaves: 4, seed: 12 });
        const yy = -110 + Math.sin(t * 1.7) * 5;
        q += thread(0, -214, 0, yy + 3, 5, K.silkD) + g(spider(t, { id: 'lk2' }), { x: 0, y: yy, s: 0.6 });
        q += `<circle cx="0" cy="${f1(yy + 4)}" r="${f1(22 + Math.sin(t * 6) * 3)}" fill="none" stroke="${C.red}" stroke-width="7" opacity="${f1(prog(t, cueF(2, 0.45), 0.3))}"/>`;
        p += g(clip('lkc2', q, '#dff1f7') + cap('おなかの さきから うえへ'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c3c - 0.1, 0.3);
      if (p3 > 0) {
        const late = prog(t, c3b - 0.1, 0.3);
        let q = webDraw({ W: { cx: -60, cy: -55, R: 180, n: 14 }, turns: 6, r0: 40, lw: 0.8 }) + g(spider(t, { id: 'lk3', wig: 0.4 }), { x: -60, y: -80, s: 0.22 });
        // て（みぎから のびる）
        q += g(`<rect x="60" y="-28" width="240" height="56" rx="28" fill="${CH.skin}"/><rect x="-4" y="-16" width="90" height="30" rx="15" fill="${CH.skin}"/><rect x="180" y="-40" width="140" height="80" fill="${CH.shirtB}"/>`, { x: 150 - 20 * Math.abs(Math.sin(t * 2.5)), y: -30, o: 1 - late });
        // かお（みぎから ちかづく）
        q += g(`<circle r="92" fill="${CH.skin}"/><path d="M -60 -70 Q 0 -120 70 -76 Q 100 -40 94 10 Q 60 -44 -10 -50 Q -50 -50 -60 -70 Z" fill="${CH.hairB}"/><circle cx="-46" cy="0" r="11" fill="${CH.line}"/><path d="M -62 40 Q -50 50 -38 42" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><circle cx="-30" cy="30" r="13" fill="${CH.cheek}" opacity="0.7"/>`, { x: 190 - 16 * Math.abs(Math.sin(t * 2.2)), y: -40, o: late });
        q += g(batsu(56), { x: 190, y: -200, o: prog(t, c3 + 0.5, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.5, 0.3))) });
        p += g(clip('lkc3', q) + cap(late < 0.5 ? 'さわらない' : 'かおを ちかづけすぎない', C.red), { o: p3 });
      }
      const p4 = prog(t, c3c - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="#dff1f7"/><rect x="-270" y="110" width="540" height="60" fill="#8fcf88"/>`;
        q += webDraw({ W: { cx: -170, cy: -60, R: 96, n: 12 }, turns: 5, r0: 22, lw: 0.6 }).replace(new RegExp(K.silkL, 'g'), K.silkD).replace(/#cfd9de/g, K.silk);
        q += `<line x1="-60" y1="60" x2="20" y2="60" stroke="${C.accent}" stroke-width="6" stroke-dasharray="4 12" stroke-linecap="round"/>` + ctext(-20, 30, 'はなれて', { size: 26, w: 900, fill: C.accent });
        // おとな と こども（よこ・ひだりを みる）
        q += `<rect x="150" y="-90" width="70" height="150" rx="30" fill="${C.blueUi}"/><rect x="158" y="50" width="22" height="62" rx="10" fill="#4a5568"/><rect x="190" y="50" width="22" height="62" rx="10" fill="#4a5568"/><circle cx="185" cy="-136" r="46" fill="${CH.skin}"/><path d="M 150 -150 Q 160 -190 200 -184 Q 236 -176 232 -130 Q 210 -160 150 -150 Z" fill="${CH.hairB}"/><circle cx="164" cy="-134" r="6" fill="${CH.line}"/>`;
        q += `<rect x="56" y="-10" width="56" height="84" rx="24" fill="${CH.shirtB}"/><rect x="62" y="66" width="18" height="46" rx="8" fill="${CH.skin}"/><rect x="88" y="66" width="18" height="46" rx="8" fill="${CH.skin}"/><circle cx="84" cy="-44" r="40" fill="${CH.skin}"/><path d="M 52 -56 Q 62 -92 96 -86 Q 128 -78 124 -40 Q 104 -66 52 -56 Z" fill="${CH.hairB}"/><circle cx="64" cy="-42" r="6" fill="${CH.line}"/>`;
        p += g(clip('lkc4', q, '#dff1f7') + cap('おとなと いっしょに', C.accent), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = '「クモは、どうして おしりから いとを だせるの？」へ';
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
