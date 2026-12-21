// みのまわり図鑑 動画「みかんの中は、どうして房に分かれているの？」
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
const TOPIC = 'みかんの ふさ';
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
// みのまわり図鑑 動画「みかんの なかは、どうして ふさに わかれて いるの？」
// 出どころ：everyday-trivia trivia/mikan-segments.md（メモ：ideas/notes/mikan-segments.md）
// 色の約束：かわ＝だいだい、しぼう・わかい み＝みどり、ふくろの まく（へやの かべ）＝しろい ふちどり、つぶつぶ＝うすい だいだい、たね＝クリームに ちゃいろの ふち、かふん＝きいろ。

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
const mod = (a, n) => ((a % n) + n) % n;
// カメレオンを はんたいむきに（えの ほうを みる）
const chamL = (t, x, y, o = {}) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${kidShow('K', t, x, y, { enter: 'rise', ...o, bubble: false })}</g>`;

// ---------- この動画の絵 ----------
const MK = {
  peel: '#f08c28', peelD: '#cf6c16', albedo: '#fbf1dc', albedoD: '#e9d7b0', seg: '#f9b955', segD: '#dc9230', sac: '#fcd68c', sacD: '#d99a3c',
  mem: '#fffdf8', memL: '#bfa672', leaf: '#3b9a55', leafD: '#2b7a42', leafL: '#8fc46a', wood: '#8a6a4a',
  ovary: '#a9cf9a', green: '#7fb48f', greenD: '#2e8a63', room: '#f1f8e8', seed: '#f6eed6', seedD: '#a8814f',
  petal: '#ffffff', petalL: '#c9c2b0', pollen: '#e9b93c', pollenD: '#a8862a', heta: '#efe0b4', bump: '#d9b878', bumpD: '#a8814f',
  natsu: '#f4cf58', natsuD: '#c9a233', natsuF: '#f8e39a', water: '#3f8fd6', food: '#2f9a5f', table: '#ecd6ae', tableD: '#d9bd8c',
};
const NSEG = 10;  // えに かく ふさの かず（れい）
const OPTS = [['①', 'おおきく なる ときに、なかが われたから'], ['②', 'はなの ときから、へやに わかれて いたから'], ['③', 'たべやすいように、じぶんで わかれたから']];
const PA = (cx, cy, rr, a) => `${f1(cx + rr * Math.cos(a))} ${f1(cy + rr * Math.sin(a))}`;
const segA = (i, n) => ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;  // i ばんめの ふさ（へや）の まんなかの むき

// まるごとの みかん（よこから）。green：1 で みどり
function mikanWhole(cx, cy, r, { green = 0, heta = true } = {}) {
  const two = (a, m, b) => green > 0.5 ? mix(m, b, (green - 0.5) * 2) : mix(a, m, green * 2);
  const col = two(MK.peel, '#ecd04e', MK.leafL), dk = two(MK.peelD, '#b99a2e', '#5d9a48');
  let s = `<ellipse cx="${cx}" cy="${f1(cy)}" rx="${f1(r)}" ry="${f1(r * 0.88)}" fill="${col}" stroke="${dk}" stroke-width="${f1(Math.max(3, r * 0.035))}"/>`;
  [[-0.4, -0.2], [0.3, -0.35], [0.45, 0.2], [-0.2, 0.4], [0.05, 0.05], [-0.55, 0.25], [0.1, 0.5], [0.62, -0.1]].forEach(([a, b]) => { s += `<circle cx="${f1(cx + a * r)}" cy="${f1(cy + b * r)}" r="${f1(r * 0.03 + 0.8)}" fill="${dk}" opacity="0.55"/>`; });
  s += `<path d="M ${f1(cx - r * 0.62)} ${f1(cy - r * 0.2)} Q ${f1(cx - r * 0.52)} ${f1(cy - r * 0.6)} ${f1(cx - r * 0.16)} ${f1(cy - r * 0.68)}" fill="none" stroke="#fff" stroke-width="${f1(r * 0.07)}" stroke-linecap="round" opacity="0.5"/>`;
  if (heta) s += `<path d="M ${f1(cx - r * 0.14)} ${f1(cy - r * 0.84)} Q ${cx} ${f1(cy - r * 0.99)} ${f1(cx + r * 0.14)} ${f1(cy - r * 0.84)} Q ${cx} ${f1(cy - r * 0.78)} ${f1(cx - r * 0.14)} ${f1(cy - r * 0.84)} Z" fill="${MK.leafD}"/>`;
  return s;
}
// むいた みかん（よこから）。ふさの さかいめが みえる
function mikanPeeled(cx, cy, rx, ry) {
  let s = `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${MK.seg}"/>`;
  [-0.82, -0.5, -0.17, 0.17, 0.5, 0.82].forEach(k => { const d = `M ${cx} ${f1(cy - ry)} Q ${f1(cx + k * rx * 1.28)} ${cy} ${cx} ${f1(cy + ry)}`; s += `<path d="${d}" fill="none" stroke="${MK.mem}" stroke-width="${f1(Math.max(4, rx * 0.04))}"/><path d="${d}" fill="none" stroke="${MK.segD}" stroke-width="${f1(Math.max(2, rx * 0.014))}"/>`; });
  return s + `<ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${MK.segD}" stroke-width="${f1(Math.max(3, rx * 0.025))}"/>`;
}
// ふさ 1つ（よこから みた みかづきがた）。せなかが みぎ。(x, y) は はらがわの まんなか
function segSide(x, y, h) {
  const w = h * 0.6, d = `M ${x} ${f1(y - h / 2)} Q ${f1(x + w * 1.9)} ${y} ${x} ${f1(y + h / 2)} Q ${f1(x + w * 0.3)} ${y} ${x} ${f1(y - h / 2)} Z`;
  let s = `<path d="${d}" fill="${MK.seg}"/>`;
  [[0.5, -0.2], [0.62, 0], [0.5, 0.2], [0.36, -0.1], [0.36, 0.12], [0.72, -0.12], [0.72, 0.14]].forEach(([a, b]) => { s += `<ellipse cx="${f1(x + a * w)}" cy="${f1(y + b * h)}" rx="${f1(h * 0.02)}" ry="${f1(h * 0.055)}" fill="${MK.sac}" opacity="0.9"/>`; });
  return s + `<path d="${d}" fill="none" stroke="${MK.memL}" stroke-width="${f1(Math.max(5, h * 0.03))}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${MK.mem}" stroke-width="${f1(Math.max(3, h * 0.016))}" stroke-linejoin="round"/>`;
}
// かわの かけら（うちがわの しろい ふわふわが みえる）
function peelPiece(x, y, w, h) {
  const d = `M ${x} ${f1(y + h * 0.15)} Q ${f1(x + w / 2)} ${f1(y - h * 0.15)} ${x + w} ${f1(y + h * 0.15)} L ${f1(x + w * 0.92)} ${y + h} Q ${f1(x + w / 2)} ${f1(y + h * 0.82)} ${f1(x + w * 0.08)} ${y + h} Z`;
  return `<path d="${d}" fill="${MK.albedo}"/>` +
    `<path d="${d}" fill="none" stroke="${MK.albedoD}" stroke-width="${f1(Math.max(3, w * 0.012))}" stroke-linejoin="round"/>` +
    `<path d="M ${x} ${f1(y + h * 0.15)} Q ${f1(x + w / 2)} ${f1(y - h * 0.15)} ${x + w} ${f1(y + h * 0.15)}" fill="none" stroke="${MK.peel}" stroke-width="${f1(Math.max(6, w * 0.045))}" stroke-linecap="round"/>`;
}
const leafShape = (x, y, a = 0, s = 1, col = MK.leaf) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M 0 0 Q 42 -30 90 0 Q 42 30 0 0 Z" fill="${col}"/><path d="M 6 0 L 80 0" stroke="${MK.leafD}" stroke-width="3" stroke-linecap="round"/></g>`;
// よこに きった みかん（だんめん）。n：ふさの かず、hollow：まんなかが あいて いる、seeds：たね、hi：めだたせる ふさ（番号 か 配列）、lit：いろを つける ふさの かず
function section(cx, cy, r, o = {}) {
  const n = o.n || NSEG, peel = o.peel || MK.peel, peelD = o.peelD || MK.peelD, flesh = o.flesh || MK.seg, sacC = o.sac || MK.sac;
  const rin = r * 0.84, r0 = r * (o.hollow ? 0.15 : 0.1), his = o.hi == null ? [] : [].concat(o.hi), memW = o.memW || Math.max(2, r * 0.014);
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${peel}"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.92)}" fill="${MK.albedo}"/>`;
  for (let i = 0; i < n; i++) {
    const gp = Math.min(0.035, 0.6 / n), a0 = (i / n) * Math.PI * 2 - Math.PI / 2 + gp, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - gp, hi = his.includes(i);
    s += `<path d="M ${PA(cx, cy, r0, a0)} L ${PA(cx, cy, rin, a0)} A ${f1(rin)} ${f1(rin)} 0 0 1 ${PA(cx, cy, rin, a1)} L ${PA(cx, cy, r0, a1)} Z" fill="${hi ? '#ffd985' : flesh}" stroke="${hi ? C.red : MK.mem}" stroke-width="${f1(hi ? memW * 2 : memW)}" stroke-linejoin="round"/>`;
    for (let j = 0; j < 3; j++) {
      const am = a0 + (a1 - a0) * ((j + 0.5) / 3);
      for (const rr of [0.5, 0.74]) {
        const x = cx + (r0 + (rin - r0) * rr) * Math.cos(am), y = cy + (r0 + (rin - r0) * rr) * Math.sin(am);
        s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1((rin - r0) * 0.12)}" ry="${f1(Math.max(1, (rin - r0) * 0.04))}" transform="rotate(${f1(am * 180 / Math.PI)} ${f1(x)} ${f1(y)})" fill="${sacC}" opacity="0.9"/>`;
      }
    }
    if (o.seeds) {
      const am = (a0 + a1) / 2, rr = r0 + (rin - r0) * 0.2, x = cx + rr * Math.cos(am), y = cy + rr * Math.sin(am);
      s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1((rin - r0) * 0.16)}" ry="${f1((rin - r0) * 0.085 + 0.6)}" transform="rotate(${f1(am * 180 / Math.PI)} ${f1(x)} ${f1(y)})" fill="${MK.seed}" stroke="${MK.seedD}" stroke-width="${f1(Math.max(2, r * 0.01))}"/>`;
    }
  }
  if (o.hollow) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; pts.push(PA(cx, cy, r0 * 0.95, a)); pts.push(PA(cx, cy, r0 * 0.55, a + Math.PI / n)); }
    s += `<circle cx="${cx}" cy="${cy}" r="${f1(r0)}" fill="${MK.albedo}"/><path d="M ${pts.join(' L ')} Z" fill="${C.paper}" stroke="${MK.memL}" stroke-width="${f1(Math.max(1.5, r * 0.008))}"/>`;
  } else s += `<circle cx="${cx}" cy="${cy}" r="${f1(r0)}" fill="${MK.albedo}"/>`;
  return s + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${peelD}" stroke-width="${f1(Math.max(3, r * 0.02))}"/>`;
}
// しぼうの だんめん（みどり）。n：へやの かず。lit：あかるく する へやの かず、hi：めだたせる へや
function ovarySec(cx, cy, r, { n = NSEG, lit = 0, hi = -1 } = {}) {
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${MK.ovary}" stroke="${MK.greenD}" stroke-width="${f1(Math.max(3, r * 0.02))}"/>`;
  for (let i = 0; i < n; i++) {
    const a = segA(i, n), x = cx + r * 0.56 * Math.cos(a), y = cy + r * 0.56 * Math.sin(a), on = i < lit, h = hi === i;
    s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 0.25)}" ry="${f1(r * 0.13)}" transform="rotate(${f1(a * 180 / Math.PI)} ${f1(x)} ${f1(y)})" fill="${on || h ? '#fff3c9' : MK.room}" stroke="${h ? C.red : on ? MK.peelD : MK.greenD}" stroke-width="${f1(Math.max(2, r * (h ? 0.024 : 0.012)))}"/>`;
    const ox = cx + r * 0.4 * Math.cos(a), oy = cy + r * 0.4 * Math.sin(a);
    s += `<circle cx="${f1(ox)}" cy="${f1(oy)}" r="${f1(r * 0.045 + 0.6)}" fill="#fff" stroke="${MK.greenD}" stroke-width="${f1(Math.max(1.5, r * 0.008))}"/>`;
  }
  return s + `<circle cx="${cx}" cy="${cy}" r="${f1(r * 0.1)}" fill="${MK.green}"/>`;
}
// はな（よこから）。(0,0) は はなの つけね。fall[i]：はなびらが おちる ぐあい 0〜1、st：おしべの こさ、style：めしべの うえの こさ、hi：しぼうを めだたせる
const PET_A = [0, -36, 36, -82, 82];
function flowerSide(t, { fall = [0, 0, 0, 0, 0], st = 1, style = 1, hi = 0, ovary = 1 } = {}) {
  let o = '';
  const petal = i => {
    const k = fall[i], a = PET_A[i];
    if (k >= 1) return '';
    const dx = Math.sin(k * 7 + i) * 60 * k + Math.sign(a || 0.5) * 120 * k, dy = 330 * k * k, sp = a + k * (a >= 0 ? 150 : -150);
    return `<g transform="translate(${f1(dx)} ${f1(dy)}) rotate(${f1(sp)})" opacity="${f1(1 - prog(k, 0.6, 0.4))}"><path d="M 0 0 C -76 -60 -86 -236 0 -300 C 86 -236 76 -60 0 0 Z" fill="${MK.petal}" stroke="${MK.petalL}" stroke-width="5" stroke-linejoin="round"/><path d="M 0 -30 Q -6 -150 0 -250" fill="none" stroke="${MK.petalL}" stroke-width="3" opacity="0.6"/></g>`;
  };
  o += petal(0) + petal(1) + petal(2);
  // おしべ
  if (st > 0) [-62, -34, -14, 14, 34, 62].forEach((dx, i) => { const x2 = dx * 2.1, y2 = -250 + Math.abs(dx) * 0.9; o += `<g opacity="${st}"><path d="M ${dx * 0.3} -10 Q ${dx} -120 ${x2} ${y2}" fill="none" stroke="#e4dcae" stroke-width="6" stroke-linecap="round"/><ellipse cx="${x2}" cy="${y2 - 8}" rx="13" ry="20" fill="${MK.pollen}" stroke="${MK.pollenD}" stroke-width="3" transform="rotate(${dx * 0.3} ${x2} ${y2})"/></g>`; });
  // めしべ：しぼう（ねもとの ふくらみ）、はしら、さき
  if (style > 0) o += `<g opacity="${style}"><path d="M 0 -110 L 0 -262" stroke="${MK.greenD}" stroke-width="14" stroke-linecap="round"/><ellipse cx="0" cy="-272" rx="28" ry="19" fill="#f0d264" stroke="${MK.pollenD}" stroke-width="4"/></g>`;
  if (ovary > 0) o += `<g opacity="${ovary}">${hi > 0 ? `<ellipse cx="0" cy="-62" rx="${f1(84 + Math.sin(t * 6) * 6)}" ry="${f1(78 + Math.sin(t * 6) * 6)}" fill="none" stroke="${C.red}" stroke-width="9" opacity="${hi}"/>` : ''}<ellipse cx="0" cy="-62" rx="62" ry="56" fill="${MK.ovary}" stroke="${MK.greenD}" stroke-width="6"/><path d="M -36 -78 Q -30 -104 -8 -108" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/></g>`;
  o += petal(3) + petal(4);
  // がく（はなの だい）
  o += `<path d="M -74 -22 Q 0 26 74 -22 Q 40 18 0 20 Q -40 18 -74 -22 Z" fill="${MK.leafD}"/><path d="M -70 -20 Q 0 20 70 -20" fill="none" stroke="${MK.leafD}" stroke-width="16" stroke-linecap="round"/>`;
  return o;
}
// えだ と は
const stemLeaves = h => `<path d="M 0 0 Q 16 ${h * 0.5} -10 ${h}" fill="none" stroke="${MK.leafD}" stroke-width="18" stroke-linecap="round"/>` + leafShape(4, h * 0.42, -24, 2.4) + leafShape(2, h * 0.62, 200, 2.2, MK.leaf) + leafShape(-4, h * 0.86, -8, 2.0, MK.leafL);
// まるごとの みかん（うえから）。dots：へたを とった あとの ぼつぼつの かず（0 なら へたつき）、lit：ひかる ぼつぼつの かず
function wholeTop(cx, cy, r, { dots = 0, disc = 0.3, lit = 0 } = {}) {
  let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${MK.peel}" stroke="${MK.peelD}" stroke-width="${f1(Math.max(3, r * 0.025))}"/>`;
  [[-0.5, -0.3], [0.45, -0.45], [0.55, 0.3], [-0.35, 0.55], [0.1, 0.62], [-0.62, 0.15], [0.2, -0.65], [0.7, -0.05], [-0.1, -0.5]].forEach(([a, b]) => { s += `<circle cx="${f1(cx + a * r)}" cy="${f1(cy + b * r)}" r="${f1(r * 0.03 + 0.6)}" fill="${MK.peelD}" opacity="0.55"/>`; });
  s += `<path d="M ${f1(cx - r * 0.72)} ${f1(cy - r * 0.2)} Q ${f1(cx - r * 0.62)} ${f1(cy - r * 0.62)} ${f1(cx - r * 0.2)} ${f1(cy - r * 0.74)}" fill="none" stroke="#fff" stroke-width="${f1(r * 0.06)}" stroke-linecap="round" opacity="0.45"/>`;
  if (dots) s += scar(cx, cy, r * disc, dots, lit);
  else s += hetaTop(cx, cy, r * 0.2);
  return s;
}
// へた（うえから。ほしがた）
const hetaTop = (cx, cy, r) => [0, 72, 144, 216, 288].map(a => `<ellipse transform="translate(${cx} ${cy}) rotate(${a}) translate(0 ${f1(-r)})" rx="${f1(r * 0.42)}" ry="${f1(r * 0.7)}" fill="${MK.leafD}"/>`).join('') + `<circle cx="${cx}" cy="${cy}" r="${f1(r)}" fill="${MK.leafD}"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.3)}" fill="${MK.wood}"/>`;
// へたを とった あと（ぼつぼつが わに ならぶ）。lit：ひかる かず
function scar(cx, cy, rd, n, lit = 0) {
  let s = `<circle cx="${cx}" cy="${cy}" r="${f1(rd)}" fill="${MK.heta}" stroke="${MK.peelD}" stroke-width="${f1(Math.max(2, rd * 0.05))}"/>`;
  for (let i = 0; i < n; i++) { const a = segA(i, n), on = i < lit; s += `<circle cx="${f1(cx + rd * 0.64 * Math.cos(a))}" cy="${f1(cy + rd * 0.64 * Math.sin(a))}" r="${f1(rd * 0.13 + 0.5)}" fill="${on ? '#ff8a4a' : MK.bump}" stroke="${on ? C.red : MK.bumpD}" stroke-width="${f1(Math.max(1.5, rd * 0.035))}"/>`; }
  return s + `<circle cx="${cx}" cy="${cy}" r="${f1(rd * 0.16)}" fill="${MK.bump}"/>`;
}
// つぶつぶ 1つ（え つき）。(x, y) は えの ねもと、うえむき
function sacShape(x, y, h, fill = MK.sac) {
  const st = h * 0.3, bw = h * 0.2, hw = Math.max(3, h * 0.022), lw = Math.max(3, h * 0.012);
  const body = `M ${f1(x - hw)} ${f1(y - st)} C ${f1(x - bw)} ${f1(y - st - h * 0.15)} ${f1(x - bw)} ${f1(y - h)} ${x} ${f1(y - h)} C ${f1(x + bw)} ${f1(y - h)} ${f1(x + bw)} ${f1(y - st - h * 0.15)} ${f1(x + hw)} ${f1(y - st)} Z`;
  return `<rect x="${f1(x - hw)}" y="${f1(y - st - 2)}" width="${f1(hw * 2)}" height="${f1(st + 2)}" fill="${fill}" stroke="${MK.sacD}" stroke-width="${f1(lw)}"/>` +
    `<path d="${body}" fill="${fill}" stroke="${MK.sacD}" stroke-width="${f1(lw)}" stroke-linejoin="round"/>` +
    `<path d="M ${f1(x - bw * 0.42)} ${f1(y - h * 0.62)} Q ${f1(x - bw * 0.46)} ${f1(y - h * 0.84)} ${f1(x - bw * 0.14)} ${f1(y - h * 0.92)}" fill="none" stroke="#fff" stroke-width="${f1(h * 0.02)}" stroke-linecap="round" opacity="0.75"/>`;
}
// へや 1つ（くさびがた。うえが せなか＝かわの ほう、したが みかんの まんなか）。L：つぶつぶの のびぐあい 0〜1、ripe：いろづき、wall：かべを めだたせる
function roomBig(id, cx, top, h, L, { ripe = 0, wall = 0 } = {}) {
  const half = h * 0.42, bot = top + h, A = [cx - half, top + h * 0.12], Q = [cx, top - h * 0.1], B = [cx + half, top + h * 0.12];
  const d = `M ${cx} ${bot} L ${f1(A[0])} ${f1(A[1])} Q ${Q[0]} ${f1(Q[1])} ${f1(B[0])} ${f1(B[1])} Z`;
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix(MK.room, '#ffe9c0', ripe)}"/>`, inner = '';
  const sacC = mix('#fbe6b4', MK.seg, ripe);
  const put = (x0, y0, len, tx, ty, slim) => { const th = Math.atan2(tx - x0, -(ty - y0)) * 180 / Math.PI; inner += `<g transform="rotate(${f1(th)} ${f1(x0)} ${f1(y0)}) translate(${f1(x0)} ${f1(y0)}) scale(${slim} 1) translate(${f1(-x0)} ${f1(-y0)})">${sacShape(x0, y0, len, sacC)}</g>`; };
  if (L > 0) {
    // わきの かべから（すこし おくれて）
    const Ls = clamp((L - 0.35) / 0.65);
    if (Ls > 0) [0.34, 0.58].forEach((f, j) => [-1, 1].forEach(sd => { const E = sd < 0 ? A : B, x0 = lerp(E[0], cx, f), y0 = lerp(E[1], bot, f); put(x0, y0, lerp(14, half * (1 - f) * 1.9, eo(Ls)), cx + sd * half * 0.05, y0 + h * 0.2, 1.0); }));
    // せなかの かべから
    [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8].forEach((k, i) => {
      const u = (k + 1) / 2, x0 = (1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * Q[0] + u * u * B[0], y0 = (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * Q[1] + u * u * B[1] + 4;
      const ty = bot - h * 0.06, av = Math.hypot(cx - x0, ty - y0) * (1.0 - 0.2 * Math.abs(k));
      put(x0, y0, lerp(16, av, eo(clamp(L * (1 + 0.12 * ((i * 7) % 3)) ))), cx + k * half * 0.12, ty, 0.74);
    });
  }
  s += `<g clip-path="url(#${id})">${inner}</g>`;
  s += `<path d="${d}" fill="none" stroke="${wall > 0 ? mix(MK.memL, C.red, wall * 0.6) : MK.memL}" stroke-width="${f1(16 + 8 * wall)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${MK.mem}" stroke-width="${f1(9 + 4 * wall)}" stroke-linejoin="round"/>`;
  return s;
}
// ちゃぶだい（まるい つくえ）
const tableTop = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy + 26}" rx="${rx}" ry="${ry}" fill="${MK.tableD}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${MK.table}"/>`;
// かふんの つぶ
const pollenDot = (x, y, r, ok = true) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ok ? MK.pollen : '#cfc8b4'}" stroke="${ok ? MK.pollenD : '#9d9684'}" stroke-width="${f1(r * 0.18)}"/>` + (ok ? `<circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.25)}" fill="#fff" opacity="0.7"/>` : `<path d="M ${f1(x - r * 0.5)} ${f1(y - r * 0.1)} Q ${x} ${f1(y + r * 0.4)} ${f1(x + r * 0.5)} ${f1(y - r * 0.1)}" fill="none" stroke="#9d9684" stroke-width="${f1(r * 0.14)}" stroke-linecap="round"/>`);
// ほうちょう
const knife = (s = 1) => `<g transform="scale(${s})"><path d="M -110 0 L 60 0 Q 96 -6 104 -40 L -110 -40 Z" fill="#c9d0d6" stroke="#7d868e" stroke-width="5" stroke-linejoin="round"/><rect x="-200" y="-36" width="96" height="30" rx="10" fill="${MK.wood}"/></g>`;

// 1. つかみ：みかんを むくと、なかは ふさに わかれて いる
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), MX = 760, MY = 470;
    let out = paperBg() + tableTop(860, 690, 700, 110);
    // かわを むく
    const pk = eio(prog(t, c0 + 0.9, 1.6)), sep = eio(prog(t, c1 + 0.3, 1.4)), sep2 = eio(prog(t, cueF(1, 0.55), 1.2));
    const PX = lerp(MX, 560, sep);
    [[-1, -250, 80, -18], [1, 170, 110, 14], [-1, -330, 150, 8], [1, 280, 60, -10]].forEach(([sd, dx, dy, r], i) => {
      const k = eo(prog(t, c0 + 1.0 + i * 0.25, 1.1));
      if (k > 0) out += `<g transform="translate(${f1(MX + dx * k * 1.7 - 80)} ${f1(lerp(MY - 60, 650 + dy * 0.4, k))}) rotate(${f1(r * k * 3)})" opacity="${f1(Math.min(1, k * 3))}">${peelPiece(0, 0, 170, 96)}</g>`;
    });
    if (pk < 1) out += g(mikanWhole(MX, MY, 210), { o: 1 - pk });
    if (pk > 0) out += g(mikanPeeled(PX, MY, 196 - 14 * sep, 180), { o: pk });
    // ふさを はずす
    if (sep > 0) out += g(segSide(lerp(PX + 60, 900, sep), MY - 60 * Math.sin(sep * Math.PI), 300), { o: Math.min(1, sep * 4) });
    if (sep2 > 0) out += g(`<g transform="rotate(${f1(-14 * sep2)} ${f1(lerp(PX + 60, 1050, sep2))} ${MY + 40})">${segSide(lerp(PX + 60, 1050, sep2), MY + 40 - 50 * Math.sin(sep2 * Math.PI), 270)}</g>`, { o: Math.min(1, sep2 * 4) });
    out += tag(985, 392, 1160, 230, 'ふさ', prog(t, c1 + 1.6, 0.3) * (1 - prog(t, c3 - 0.2, 0.3)), { size: 54, col: MK.peelD });
    out += tag(916, 604, 760, 800, 'うすい ふくろ', prog(t, cueF(1, 0.3), 0.3) * (1 - prog(t, c3 - 0.2, 0.3)), { size: 46, col: MK.memL });
    out += lab(MX, 170, 'かわを むくと…', win(t, c0 + 0.3, c1 - 0.2, 0.3), { size: 52, col: MK.peelD });
    // こどもたち
    out += kidShow('B', t, 1560, 846, { s: 0.5, start: 0.2, n: 0, look: [-8, -2], bubble: false });
    out += kidShow('S', t, 1740, 846, { s: 0.5, start: 0.4, n: 1, look: [-8, -2], bubble: false });
    out += talkBubble('B', 1545, 470, 1560, 650, 42);
    out += pop(bigQ(170), t, cueF(3, 0.3), 1440, 300);
    out += lab(960, 170, 'どうして ふさに わかれて いる？', prog(t, cueF(3, 0.45), 0.3), { size: 56, col: C.redUi });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${MK.peelD}">みかん</tspan>の なかは、どうして</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">ふさ</tspan>に わかれて いるの？</text>`, { x: 960, y: 480, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(section(0, 0, 110, { hollow: true }), t, tt0 + 1.6, 960, 700);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして ふさに わかれて いると おもう？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    let ab = `<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/>` + mikanPeeled(0, -20, 92, 84) + ctext(0, 96, '？', { size: 54, w: 900, fill: C.ochre });
    out += pop(ab, t, cue(0) + 0.6, 1690, 330);
    out += kidShow('B', t, 1770, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 700, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. はなの まんなかの めしべ。ねもとが しぼう。はなびらが おちて、しぼうが ふくらんで みかんに
SCENES.push({
  id: 'flower',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), FX = 720, FY = 650;
    let out = `<rect width="1920" height="1080" fill="#eef6ee"/>`;
    out += `<circle cx="300" cy="260" r="210" fill="#e0efdd"/><circle cx="1650" cy="700" r="260" fill="#e0efdd"/>`;
    out += g(stemLeaves(330), { x: FX, y: FY + 8 });
    const fall = PET_A.map((_, i) => prog(t, c2 + 0.3 + i * 0.4, 1.7));
    const gone = prog(t, c2 + 1.4, 1.2), grow = eio(prog(t, c3 + 0.3, 3.4));
    const fo = prog(t, 0.2, 0.5);
    // ふくらむ み
    if (grow > 0) {
      const r = lerp(58, 235, grow), cy = FY - 8 - r * 0.86;
      out += mikanWhole(FX, cy, r, { green: 1 - eio(clamp((grow - 0.45) / 0.55)), heta: false });
    }
    out += g(flowerSide(t, { fall, st: 1 - gone, style: 1 - prog(t, c3 + 0.2, 0.6), hi: win(t, c1 + 0.2, c2 - 0.2, 0.3), ovary: grow > 0 ? 0 : 1 }), { x: FX, y: FY, o: fo, s: lerp(0.9, 1, eo(fo)) });
    out += lab(FX, 150, 'みかんの はな', win(t, c0 + 0.2, c2 + 0.3, 0.3), { size: 52, col: MK.leafD });
    out += tag(FX + 6, FY - 200, 1230, 330, 'めしべ', prog(t, cueF(0, 0.5), 0.3) * (1 - prog(t, c2 + 0.6, 0.4)), { size: 54, col: MK.greenD });
    out += tag(FX + 58, FY - 62, 1230, 560, 'しぼう', prog(t, cueF(1, 0.45), 0.3) * (1 - prog(t, c3 + 0.2, 0.4)), { size: 60, col: C.redUi });
    out += g(ctext(1360, 650, '（めしべの ねもとの ふくらみ）', { size: 36, w: 900, fill: C.muted }), { o: prog(t, cueF(1, 0.6), 0.3) * (1 - prog(t, c2 - 0.2, 0.3)) });
    out += lab(1300, 330, 'はなびらが おちる', win(t, c2 + 0.5, c3 - 0.1, 0.3), { size: 50, col: MK.leafD });
    out += lab(1300, 330, 'しぼうが ふくらむ', win(t, c3 + 0.4, cueF(3, 0.7), 0.3), { size: 50, col: MK.greenD });
    out += burst(1330, 330, 'みかんに なった！', t, cueF(3, 0.72), { col: MK.peelD, size: 56 });
    out += pop(badge('はなが さいて から 5〜6かげつ', { fill: C.ochre, size: 40 }) + ctext(0, 70, '（うんしゅうみかん）', { size: 32, w: 900, fill: C.muted }), t, cueE(3) + 0.2, 1330, 520);
    return out + topBadge();
  },
});

// 4. しぼうを よこに きると、もう へやに わかれて いる。へやの かず＝ふさの かず（みせば）
SCENES.push({
  id: 'rooms',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4), SX = 1120, SY = 470, R = 280;
    let out = paperBg();
    // ひだり：はなの しぼう（よこから）と きる せん
    const lo = prog(t, 0.2, 0.4);
    let l = g(flowerSide(t, { fall: [1, 1, 1, 1, 1], st: 0, style: 1 }), { x: 0, y: 110, s: 0.9 }) + g(stemLeaves(200), { x: 0, y: 116, s: 0.8 });
    const ck = eo(prog(t, cueF(0, 0.4), 0.6));
    l += `<line x1="${-150}" y1="54" x2="${f1(-150 + 300 * ck)}" y2="54" stroke="${C.red}" stroke-width="8" stroke-dasharray="18 12" stroke-linecap="round"/>`;
    l += g(knife(0.5), { x: -150 + 300 * ck + 70, y: 40, o: win(t, cueF(0, 0.35), cueF(0, 0.9), 0.2) });
    out += g(l, { x: 330, y: 400, o: lo });
    out += lab(330, 140, 'はなの しぼう', lo, { size: 46, col: MK.greenD });
    out += g(arrow2(540, 450, 720, 458, C.ink, 14), { o: prog(t, cueF(0, 0.6), 0.3) });
    // みぎ：だんめん。しぼう → みかん
    const so = prog(t, cueF(0, 0.62), 0.4), mk = eio(prog(t, cueF(3, 0.15), 2.2));
    if (so > 0) {
      const lit = clamp(Math.floor((t - c1 - 0.2) / 0.24) + 1, 0, NSEG), rr = R * lerp(0.92, 1.06, mk);
      let s = '';
      if (mk < 1) s += g(ovarySec(SX, SY, rr, { lit, hi: mk > 0 ? 1 : -1 }), { o: 1 });
      if (mk > 0) s += g(section(SX, SY, rr, { hi: mk < 0.999 || t < c4 ? 1 : null }), { o: mk });
      out += g(s, { o: so, x: SX * (1 - lerp(0.9, 1, eo(so))), y: SY * (1 - lerp(0.9, 1, eo(so))), s: lerp(0.9, 1, eo(so)) });
      const a1 = segA(1, NSEG);
      out += tag(SX + R * 0.6 * Math.cos(a1), SY + R * 0.6 * Math.sin(a1), 1650, 200, 'へや', prog(t, cueF(1, 0.4), 0.3) * (1 - prog(t, cueF(3, 0.3), 0.4)), { size: 60, col: MK.greenD });
      out += tag(SX + R * 0.66 * Math.cos(a1), SY + R * 0.66 * Math.sin(a1), 1650, 200, 'ふさ', prog(t, cueF(3, 0.55), 0.3) * (1 - prog(t, c4 - 0.1, 0.3)), { size: 60, col: MK.peelD });
      out += lab(SX, 110, 'しぼうの だんめん', win(t, cueF(0, 0.7), cueF(3, 0.3), 0.3), { size: 46, col: MK.greenD });
      out += lab(SX, 110, 'みかんの だんめん', win(t, cueF(3, 0.5), c4 - 0.1, 0.3), { size: 46, col: MK.peelD });
      // かぞえる
      if (t > c4 - 0.1) for (let i = 0; i < NSEG; i++) {
        const a = segA(i, NSEG), k = prog(t, c4 + 0.2 + i * 0.16, 0.25);
        out += g(`<circle r="30" fill="${MK.peelD}"/>` + ctext(0, 3, String(i + 1), { size: 34, w: 900, fill: '#fff' }), { x: SX + (R + 52) * Math.cos(a), y: SY + (R + 52) * Math.sin(a), o: k, s: Math.max(back(k), 0.001) });
      }
    }
    out += burst(400, 775, 'へやの かず ＝ ふさの かず', t, cueF(4, 0.5), { col: C.redUi, size: 40 });
    out += chamL(t, 250, 846, { s: 0.8, start: cueE(1) - 0.5, n: 0, end: c4 - 0.2 });
    out += talkBubble('K', 430, 590, 330, 672);
    return out + topBadge();
  },
});

// 5. つぶつぶは へやの かべから はえて、へやを うめる。かべが うすい ふくろに
SCENES.push({
  id: 'sacs',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), CX = 1040, TOP = 170, H = 600;
    let out = paperBg();
    const aO = 1 - prog(t, c4 - 0.5, 0.5);
    if (aO > 0) {
      const L = 0.22 * eo(prog(t, c1 + 0.4, cueE(1) - c1)) + 0.78 * eio(prog(t, c2 + 0.2, cueE(2) - c2 + 0.6));
      const ripe = eio(prog(t, c2 + 1.0, 4.0)), wall = win(t, c3 + 0.2, c4 - 0.3, 0.5) * (0.7 + 0.3 * Math.sin(t * 5));
      let a = '';
      // ひだり：どの へやを みて いるか
      a += g(ovarySec(0, 0, 150, { hi: 0 }), { x: 290, y: 400, o: 1 - ripe }) + g(section(0, 0, 150, { hi: 0 }), { x: 290, y: 400, o: ripe });
      const a0 = segA(0, NSEG);
      a += `<path d="M ${f1(290 + 100 * Math.cos(a0))} ${f1(400 + 100 * Math.sin(a0))} L ${CX - H * 0.42 - 30} ${TOP + 40}" stroke="${C.red}" stroke-width="5" stroke-dasharray="12 10" fill="none"/>`;
      a += ctext(290, 610, 'へや 1つを おおきく', { size: 38, w: 900, fill: C.muted });
      a += roomBig('rm1', CX, TOP, H, L, { ripe, wall });
      a += ctext(CX, TOP - 62, 'かわの ほう', { size: 34, w: 900, fill: C.muted }) + ctext(CX + 200, TOP + H - 6, 'みかんの まんなか', { size: 34, w: 900, fill: C.muted });
      a += pop(bigQ(170), t, cueF(0, 0.35), CX, TOP + 250, { end: c1 - 0.1 });
      a += lab(CX, 96, 'つぶつぶは どこから？', win(t, cueF(0, 0.45), c1 - 0.1, 0.3), { size: 50, col: C.redUi });
      a += tag(CX + 150, TOP + 26, 1560, 150, 'へやの かべ', prog(t, c1 + 0.3, 0.3) * (1 - prog(t, c3 - 0.2, 0.3)), { size: 52, col: MK.memL });
      a += tag(CX - 60, TOP + 96, 620, 180, 'つぶつぶ', prog(t, cueF(1, 0.5), 0.3) * (1 - prog(t, c3 - 0.2, 0.3)), { size: 52, col: MK.sacD });
      a += lab(1610, 420, 'のびて、へやを うめる', win(t, cueF(2, 0.35), c3 - 0.2, 0.3), { size: 44, col: MK.sacD });
      a += g(arrow2(1500, 480, 1500, 640, MK.sacD, 14), { o: win(t, cueF(2, 0.35), c3 - 0.2, 0.3) });
      a += tag(CX + H * 0.265, TOP + H * 0.45, 1600, 330, 'かべ → うすい ふくろ', prog(t, cueF(3, 0.3), 0.3), { size: 46, col: C.redUi });
      out += g(a, { o: aO });
    }
    // だから ふさは わかれた まま
    const bO = prog(t, c4 - 0.3, 0.5);
    if (bO > 0) {
      const gr = eio(prog(t, c4 + 0.2, 2.6));
      let b = g(section(0, 0, 100, {}), { x: 960, y: 480, s: lerp(1.3, 2.8, gr) });
      b += lab(960, 110, 'おおきく なっても…', win(t, c4 + 0.2, cueF(4, 0.55), 0.3), { size: 48, col: MK.peelD });
      b += burst(960, 110, 'ふさは わかれた まま！', t, cueF(4, 0.6), { col: C.redUi, size: 50 });
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 6. たねは へやの うちがわの かど。うんしゅうみかんに たねが ない わけ
SCENES.push({
  id: 'seeds',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(section(0, 0, 250, { peel: MK.natsu, peelD: MK.natsuD, flesh: MK.natsuF, sac: '#fbeebd', seeds: true }), t, 0.3, 500, 470);
      a += lab(500, 170, 'たねの ある みかんの なかま', prog(t, 0.5, 0.3), { size: 44, col: MK.natsuD });
      const as = segA(2, NSEG), sx = 500 + 250 * 0.24 * Math.cos(as), sy = 470 + 250 * 0.24 * Math.sin(as);
      const ro = win(t, cueF(0, 0.5), 1e9, 0.3);
      a += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(44 + Math.sin(t * 6) * 4)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${ro}"/>`;
      a += tag(sx + 34, sy + 30, 600, 780, 'たねは うちがわの かど', prog(t, cueF(0, 0.55), 0.3), { size: 44, col: C.redUi });
      a += pop(section(0, 0, 250, { hollow: true }), t, c1 - 0.2, 1400, 470);
      a += lab(1400, 170, 'うんしゅうみかん', prog(t, c1, 0.3), { size: 46, col: MK.peelD });
      a += burst(1400, 782, 'ふつう、たねが ない', t, cueF(1, 0.5), { col: MK.peelD, size: 44 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      let b = lab(960, 150, 'うんしゅうみかんに たねが ない わけ', 1, { size: 48, col: MK.peelD });
      // ひだり：かふんが うまく そだたない
      let p = card(760, 560);
      p += g(flowerSide(t, { st: 1 }), { x: -160, y: 150, s: 0.62 });
      [[120, -120, 30], [210, -60, 26], [150, 10, 28], [250, 40, 24], [90, -30, 22]].forEach(([x, y, r]) => { p += pollenDot(x, y, r, false); });
      p += ctext(170, -196, 'かふん', { size: 40, w: 900, fill: C.muted });
      p += g(batsu(46), { x: 290, y: -150, o: prog(t, cueF(2, 0.2), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(2, 0.2), 0.3))) });
      p += ctext(0, 226, 'かふんが うまく そだたない', { size: 42, w: 900, fill: C.redUi });
      b += pop(p, t, c2 - 0.1, 470, 520);
      // みぎ：それでも みは ふとる
      const gk = eio(prog(t, cueF(2, 0.5), 2.6));
      let q = card(760, 560);
      const r = lerp(40, 150, gk);
      q += g(stemLeaves(120), { x: 0, y: 70, s: 0.7 }) + mikanWhole(0, 64 - r * 0.86, r, { green: 1 - eio(clamp((gk - 0.4) / 0.6)), heta: false }) + `<path d="M -50 52 Q 0 86 50 52" fill="none" stroke="${MK.leafD}" stroke-width="14" stroke-linecap="round"/>`;
      q += g(okIcon(), { x: 290, y: -200, s: 1.8, o: prog(t, cueF(2, 0.75), 0.3) });
      q += ctext(0, 226, 'でも、みは ふとる', { size: 44, w: 900, fill: MK.greenD });
      b += pop(q, t, cueF(2, 0.45), 1450, 520);
      b += pop(ctext(0, 0, 'でも', { size: 56, w: 900, fill: C.ink }) + arrow2(-50, 60, 50, 60, C.ink, 14), t, cueF(2, 0.42), 960, 480);
      out += g(b, { o: bO });
    }
    return out + topBadge();
  },
});

// 7. へたの うらの ぼつぼつ ＝ ふさの かず
SCENES.push({
  id: 'heta',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    // A：へたを とると、ぼつぼつ
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      const off = eio(prog(t, c0 + 1.2, 1.2)), MX = 600, MY = 500, MR = 270;
      let a = wholeTop(MX, MY, MR, { dots: off > 0.05 ? NSEG : 0, disc: 0.26 });
      if (off > 0.05 && off < 1) a += g(hetaTop(0, 0, MR * 0.2), { x: lerp(MX, 1000, off), y: lerp(MY, 250, off) - 120 * Math.sin(off * Math.PI), r: off * 160, o: 1 });
      if (off >= 1) a += g(hetaTop(0, 0, MR * 0.2), { x: 1000, y: 250, r: 160 }) + ctext(1000, 392, 'へた', { size: 40, w: 900, fill: MK.leafD });
      a += lab(MX, 150, 'へたを とると…', win(t, c0 + 0.3, cueF(0, 0.6), 0.3), { size: 50, col: MK.leafD });
      const lo = prog(t, cueF(0, 0.55), 0.4);
      if (lo > 0) {
        a += g(`<circle cx="${MX}" cy="${MY}" r="${MR * 0.3}" fill="none" stroke="${C.blueUi}" stroke-width="8"/><line x1="${MX + MR * 0.3}" y1="${MY}" x2="1160" y2="560" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="10 10"/>`, { o: lo });
        a += lensWin('hl', 1400, 560, 240, `<rect x="1100" y="260" width="600" height="600" fill="${MK.peel}"/>` + scar(1400, 560, 190, NSEG), lo, MK.peel);
        a += tag(1400 + 190 * 0.64 * Math.cos(segA(1, NSEG)), 560 + 190 * 0.64 * Math.sin(segA(1, NSEG)), 1690, 230, 'ぼつぼつ', prog(t, cueF(0, 0.7), 0.3), { size: 54, col: MK.bumpD });
      }
      out += g(a, { o: aO });
    }
    // B：へたを とおして、きから えいようや みず
    const bO = win(t, c1 - 0.3, c2 - 0.4, 0.4);
    if (bO > 0) {
      const BX = 760, BY = 540, RX = 300, RY = 270;
      let b = `<path d="M ${BX - 560} 170 Q ${BX - 200} 180 ${BX} 150 Q ${BX + 300} 150 ${BX + 620} 60" fill="none" stroke="${MK.wood}" stroke-width="34" stroke-linecap="round"/>` + leafShape(BX - 330, 186, 24, 2.4) + leafShape(BX + 280, 140, 20, 2.4, MK.leafL);
      b += `<line x1="${BX}" y1="150" x2="${BX}" y2="${BY - RY - 10}" stroke="${MK.leafD}" stroke-width="22" stroke-linecap="round"/>`;
      b += `<ellipse cx="${BX}" cy="${BY}" rx="${RX + 34}" ry="${RY + 30}" fill="${MK.peel}" stroke="${MK.peelD}" stroke-width="8"/><ellipse cx="${BX}" cy="${BY}" rx="${RX + 14}" ry="${RY + 12}" fill="${MK.albedo}"/>` + mikanPeeled(BX, BY, RX, RY);
      b += `<path d="M ${BX - 70} ${BY - RY - 26} Q ${BX} ${BY - RY - 62} ${BX + 70} ${BY - RY - 26} Q ${BX} ${BY - RY - 4} ${BX - 70} ${BY - RY - 26} Z" fill="${MK.leafD}"/>`;
      // とおりみち（へたから ふさ へ）
      const ks = [-0.9, -0.62, -0.33, 0, 0.33, 0.62, 0.9];
      ks.forEach((k, i) => {
        const pts = [[BX, 150], [BX, BY - RY - 20], [BX + k * 46, BY - RY + 10], [BX + k * RX * 0.86, BY - RY * 0.45], [BX + k * RX * 0.98, BY + 20]];
        b += pline(pts.slice(1), 9, '#fff', 'opacity="0.9"') + pline(pts.slice(1), 4, MK.memL);
        const tot = 620, sp = 170;
        for (let d = mod((t - c1) * sp + i * 60, 150); d < tot; d += 150) {
          let acc = 0, pos = null;
          for (let j = 1; j < pts.length; j++) { const l = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); if (d <= acc + l) { const f = (d - acc) / l; pos = [lerp(pts[j - 1][0], pts[j][0], f), lerp(pts[j - 1][1], pts[j][1], f)]; break; } acc += l; }
          if (pos && t > c1 + 0.4) b += `<circle cx="${f1(pos[0])}" cy="${f1(pos[1])}" r="11" fill="${(Math.floor((d + i * 60) / 150) + i) % 2 ? MK.water : MK.food}" stroke="#fff" stroke-width="3"/>`;
        }
      });
      b += tag(BX + 40, BY - RY - 30, 1330, 250, 'へた', prog(t, c1 + 0.3, 0.3), { size: 50, col: MK.leafD });
      b += tag(BX + 200, 132, 1380, 110, 'き', prog(t, c1 + 0.1, 0.3), { size: 50, col: MK.wood });
      let lg = card(560, 300) + `<circle cx="-210" cy="-70" r="16" fill="${MK.food}"/>` + text(-176, -68, 'えいよう', { size: 44, w: 900, anchor: 'start', fill: MK.food }) + `<circle cx="-210" cy="10" r="16" fill="${MK.water}"/>` + text(-176, 12, 'みず', { size: 44, w: 900, anchor: 'start', fill: MK.water });
      lg += ctext(0, 96, 'とおりみちは ふさの かずだけ', { size: 34, w: 900, fill: C.redUi });
      b += pop(lg, t, cueF(1, 0.4), 1500, 560);
      out += g(b, { o: bO });
    }
    // C：ぼつぼつ と ふさ は おなじ かず
    const cO = prog(t, c2 - 0.2, 0.4);
    if (cO > 0) {
      const LX = 440, RX2 = 1480, CY = 470, RR = 215;
      const lit = clamp(Math.floor((t - cueF(2, 0.35)) / 0.2) + 1, 0, NSEG);
      let c = `<circle cx="${LX}" cy="${CY}" r="${RR}" fill="${MK.peel}" stroke="${MK.peelD}" stroke-width="8"/>` + scar(LX, CY, RR * 0.78, NSEG, lit);
      c += section(RX2, CY, RR, { hi: Array.from({ length: lit }, (_, i) => i) });
      c += lab(LX, 160, 'へたの うらの ぼつぼつ', 1, { size: 44, col: MK.bumpD }) + lab(RX2, 160, 'ふさ', 1, { size: 50, col: MK.peelD });
      if (lit > 0) c += g(`<circle r="64" fill="${MK.bumpD}"/>` + ctext(0, 4, String(lit), { size: 76, w: 900, fill: '#fff' }), { x: LX, y: CY + RR + 92 }) + g(`<circle r="64" fill="${MK.peelD}"/>` + ctext(0, 4, String(lit), { size: 76, w: 900, fill: '#fff' }), { x: RX2, y: CY + RR + 92 });
      c += burst(960, 240, 'おなじ かず！', t, cueF(2, 0.35) + NSEG * 0.2 + 0.2, { col: C.redUi, size: 56 });
      out += g(c, { o: cO });
      out += kidShow('S', t, 960, 846, { s: 0.46, start: cueE(2) - 0.7, n: 0, bubble: false });
      out += talkBubble('S', 960, 520, 960, 626);
    }
    return out + topBadge();
  },
});

// 8. こたえ と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const AX = 960, AY = 440, NX = -530, s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 78, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, AX, AY);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: AX + NX, y: AY, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['しぼうは はじめから へや', MK.greenD], ['へやの かず＝ふさの かず', MK.peelD], ['かべが うすい ふくろに', C.blueUi]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c3b = cueF(3, 0.5), c4 = cue(4), c5 = cue(5), c5b = cueF(5, 0.5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 170);
      const items = [
        [okIcon(), 'へたを とって、うらの ぼつぼつを かぞえる', C.ink, c1],
        [okIcon(), 'かわを むいて、ふさの かずと くらべる', C.ink, c2],
        [warnIcon(0.5), 'むく まえに、てを あらう', C.red, c3],
        [warnIcon(0.5), 'たべるのは、おとなに きいてから', C.red, c3b],
        [okIcon(), 'よこに きって もらい、まんなかを みる', C.ink, c4],
        [warnIcon(0.5), 'ほうちょうは おとなが つかう', C.red, c5],
        [warnIcon(0.5), 'たねは くちに いれない', C.red, c5b],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 270 + i * 84); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#fff6e4') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const lit = clamp(Math.floor((t - c1 - 1.0) / 0.3) + 1, 0, NSEG);
        let q = `<rect x="-270" y="-270" width="540" height="430" fill="${MK.peel}"/>` + scar(0, -56, 180, NSEG, lit);
        if (lit > 0) q += g(`<circle r="46" fill="${MK.bumpD}" stroke="#fff" stroke-width="6"/>` + ctext(0, 3, String(lit), { size: 54, w: 900, fill: '#fff' }), { x: 200, y: 90 });
        p += g(clip('lk1', q) + cap('ぼつぼつは いくつ？'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        let q = g(peelPiece(-250, 70, 150, 80), { r: -8 }) + g(peelPiece(110, 80, 140, 74), { r: 10 }) + mikanPeeled(-60, -70, 150, 136);
        q += g(segSide(150, -90, 170), {});
        q += ctext(160, 60, 'ふさは？', { size: 40, w: 900, fill: MK.peelD });
        p += g(clip('lk2', q) + cap('おなじ かずかな？'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        // じゃぐち と て
        let q = `<rect x="-40" y="-270" width="80" height="120" fill="#9aa6b0"/><path d="M -40 -160 L 40 -160 L 40 -110 Q 40 -90 20 -90 L -20 -90 Q -40 -90 -40 -110 Z" fill="#7d8994"/>`;
        for (let i = 0; i < 5; i++) { const k = mod(t * 1.4 + i / 5, 1); q += `<ellipse cx="${f1(Math.sin(i * 2.3) * 12)}" cy="${f1(-80 + k * 130)}" rx="9" ry="15" fill="${MK.water}" opacity="${f1(1 - k * 0.5)}"/>`; }
        q += `<ellipse cx="-56" cy="84" rx="92" ry="44" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5" transform="rotate(-16 -56 84)"/><ellipse cx="56" cy="84" rx="92" ry="44" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5" transform="rotate(16 56 84)"/>`;
        [[-120, 30], [130, 20], [-20, 40], [60, 10], [-90, 110], [100, 120]].forEach(([x, y], i) => { q += `<circle cx="${x}" cy="${y}" r="${f1(10 + Math.sin(t * 5 + i) * 3)}" fill="#fff" stroke="#bcd9ee" stroke-width="4" opacity="0.9"/>`; });
        p += g(clip('lk3', q, '#e6f3fa') + cap(t < c3b - 0.1 ? 'てを あらおう' : 'おとなに きいてから', C.red), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        let q = section(0, -56, 190, { hollow: true });
        q += `<circle cx="0" cy="-56" r="${f1(46 + Math.sin(t * 6) * 4)}" fill="none" stroke="${C.red}" stroke-width="8"/>`;
        p += g(clip('lk4', q) + cap('まんなかは あいて いる？'), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        let q = g(knife(1.1), { x: 20, y: -110, r: -12 }) + lab(0, -210, 'おとなが つかう', 1, { size: 40, col: C.red });
        const so = prog(t, c5b - 0.1, 0.3);
        q += g(`<ellipse cx="-70" cy="70" rx="46" ry="26" fill="${MK.seed}" stroke="${MK.seedD}" stroke-width="6" transform="rotate(-20 -70 70)"/><ellipse cx="10" cy="90" rx="42" ry="24" fill="${MK.seed}" stroke="${MK.seedD}" stroke-width="6" transform="rotate(14 10 90)"/>` + g(batsu(44), { x: 130, y: 70 }), { o: so });
        p += g(clip('lk5', q) + cap(t < c5b - 0.1 ? 'ほうちょうは おとな' : 'たねは くちに いれない', C.red), { o: p5 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 520);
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
    const pg = '「みかんの なかは、どうして ふくろに わかれて いるの？」へ';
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
