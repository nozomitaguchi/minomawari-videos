// みのまわり図鑑 動画「くるまや バスに のると、どうして のりものよいに なるの？」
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
const TOPIC = 'のりものよい';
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
// みのまわり図鑑 動画「くるまや バスに のると、どうして のりものよいに なるの？」（のりものよい）
// 出どころ：everyday-trivia trivia/motion-sickness-car.md（絵の見本：assets/figures-motionsick.js、メモ：ideas/notes/motion-sickness.md）
// 色の約束：みみの おく（わっか）＝みずいろと あお、いしの つぶ＝きいろ、め＝あお、のう＝うすむらさき、きもちわるい かお＝うすみどり、くるま＝あお、やま＝みどり

// ---------- のりものよいの道具 ----------
const MS = {
  canal: '#9ad8f0', canalDk: '#2f86c4', fluid: '#2f7de1', canalLt: '#e3f4fb',
  stone: '#f6c544', stoneDk: '#b98a10', jelly: '#fff1b8',
  coch: '#ead6e4', cochDk: '#b890ae',
  eyeC: '#2f5fd0',
  brain: '#ddd0f6', brainDk: '#7a5fc0', brainLn: '#a88fe0',
  sick: '#cfe3b0', sickDk: '#6f9248', sickCheek: '#b9d6a0',
  car: '#3f86d8', carDk: '#2a62a8', glass: '#e4f3fb', tire: '#2b2f33', seat: '#6d7f93',
  hill: '#a6d99c', hill2: '#6fba68', road: '#9a9ca3', roadLn: '#f4f1e6', sky: '#d6edfa',
  sea: '#5aa7ea', seaDk: '#3f86d8',
  skin: '#f6d6bd', hair: '#3a2a22', cheek: '#f2a99a',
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
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// ギザギザの ふちの ことば（「ゆれてる！」など。キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
// 知らせの つぶ（(x1,y1) から (x2,y2) へ ながれる）。ch を わたすと 文字が ながれる
function pulses(x1, y1, x2, y2, t, t0, { col = C.ink, n = 3, sp = 0.6, ch = null, o = 1, size = 46 } = {}) {
  if (t < t0 || o <= 0.01) return '';
  let s = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" opacity="0.55"/>`;
  for (let i = 0; i < n; i++) {
    const u = ((t - t0) * sp + i / n) % 1, x = lerp(x1, x2, u), y = lerp(y1, y2, u), a = Math.sin(Math.PI * u).toFixed(2);
    s += ch ? `<g opacity="${a}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size * 0.62}" fill="#fff" stroke="${col}" stroke-width="5"/>${ctext(x, y + 2, ch, { size, w: 900, fill: col, ls: 0 })}</g>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${col}" opacity="${a}"/>`;
  }
  return g(s, { o });
}
// うずまき（もやもや・とまどった 目）
function spiralD(cx, cy, r, turns = 2, rot = 0) {
  let d = '';
  for (let i = 0; i <= 40; i++) { const k = i / 40, a = rot + k * turns * Math.PI * 2, rr = r * k; d += (i ? ' L ' : 'M ') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
  return d;
}
const moya = (x, y, t, o = 1, s = 1, col = MS.sickDk) => o <= 0.01 ? '' : `<path d="${spiralD(x, y, 34 * s, 2.4, t * 2.5)}" fill="none" stroke="${col}" stroke-width="${6 * s}" stroke-linecap="round" opacity="${clamp(o)}"/>`;

// ---------- かんたんな 人の かお（まん中が 0,0、半径 r）----------
// hair: 'short' | 'bob' | 'baby'。sick: 0〜1（うすみどりに なる）。mouth: chMouth の しゅるい か 'wavy'
function pface(t, { r = 50, sick = 0, hair = 'short', eyes = null, mouth = null, look = [0, 0], glasses = false, hairCol = MS.hair, seed = 0 } = {}) {
  const k = r / 88, skin = mix(MS.skin, MS.sick, clamp(sick) * 0.9), ck = mix(MS.cheek, MS.sickCheek, clamp(sick));
  const ey = eyes || (sick > 0.6 ? 'closed' : 'open'), mo = mouth || (sick > 0.4 ? 'wavy' : 'smile');
  let s = `<g transform="scale(${k})"><circle cx="-88" cy="8" r="15" fill="${skin}"/><circle cx="88" cy="8" r="15" fill="${skin}"/><circle r="88" fill="${skin}"/>`;
  if (hair === 'short') s += `<path d="M -92 6 Q -100 -70 -46 -94 Q 0 -112 50 -94 Q 100 -68 92 6 Q 84 -30 60 -46 Q 0 -66 -60 -46 Q -84 -30 -92 6 Z" fill="${hairCol}"/>`;
  else if (hair === 'bob') s += `<path d="M -98 56 Q -110 -82 -40 -98 Q 0 -110 44 -98 Q 110 -82 98 56 Q 92 -10 64 -44 Q 0 -70 -64 -44 Q -92 -10 -98 56 Z" fill="${hairCol}"/>`;
  else if (hair === 'baby') s += `<path d="M -16 -84 Q 0 -116 24 -94 Q 6 -96 4 -80 Z" fill="${hairCol}"/>`;
  s += `<circle cx="-52" cy="30" r="13" fill="${ck}" opacity="0.75"/><circle cx="52" cy="30" r="13" fill="${ck}" opacity="0.75"/>`;
  s += chEyes(0, 6, 32, t, ey, look, seed);
  s += mo === 'wavy' ? `<path d="M -18 44 q 6 -9 12 0 t 12 0 t 12 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>` : chMouth(0, 40, t, mo, 0);
  if (glasses) s += `<circle cx="-32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><circle cx="32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><path d="M -7 4 L 7 4" stroke="${CH.line}" stroke-width="5"/>`;
  return s + `</g>`;
}
// かお＋からだ（かおの まん中が 0,0）
function person(t, o = {}) {
  const r = o.r || 40, shirt = o.shirt || '#7fa3c9';
  return `<rect x="${-r * 0.85}" y="${r * 0.8}" width="${r * 1.7}" height="${r * 1.7}" rx="${r * 0.6}" fill="${shirt}"/>` + pface(t, o);
}
// 車の 中の おねえちゃん（かおの 色だけ 変える）
function sisIn(t, { sick = 0, eyes = null, mouth = null, look = [0, 8] } = {}) {
  const a = CH.skin, b = CH.cheek;
  CH.skin = mix(a, MS.sick, clamp(sick) * 0.9); CH.cheek = mix(b, MS.sickCheek, clamp(sick));
  const s = sister(t, { pose: 'stand', eyes: eyes || (sick > 0.6 ? 'closed' : 'open'), mouth: mouth || (sick > 0.4 ? 'flat' : 'smile'), look });
  CH.skin = a; CH.cheek = b;
  return s;
}
const bookIcon = (s = 1) => `<g transform="scale(${s})"><path d="M -64 -24 L 0 -12 L 64 -24 L 64 26 L 0 38 L -64 26 Z" fill="#c0624c"/><path d="M -56 -30 L 0 -18 L 0 30 L -56 18 Z" fill="#fff"/><path d="M 56 -30 L 0 -18 L 0 30 L 56 18 Z" fill="#fffdf2"/>
  <path d="M -46 -14 L -10 -6 M -46 0 L -10 8 M 12 -6 L 46 -14 M 12 8 L 46 0" stroke="#c9c2ae" stroke-width="4" stroke-linecap="round"/><circle cx="-30" cy="-8" r="7" fill="${C.yellow}"/></g>`;

// ---------- 車（右むき。タイヤの 下が y=0、まん中が x=0。はば 900、たかさ 420 くらい）----------
// sick: うしろの 席の おねえちゃんの きもちわるさ（0〜1）。spin: タイヤの 回り（度）。id: clipPath の なまえ（場面ごとに 変える）
function car(t, { sick = 0, book = true, kid = true, kidEyes = null, kidMouth = null, kidLook = [0, 8], dadEyes = 'open', dadMouth = 'smile', spin = 0, id = 'c' } = {}) {
  const body = `M -440 -70 L -440 -250 Q -440 -420 -290 -420 L 170 -420 Q 240 -420 280 -340 L 330 -240 L 410 -222 Q 450 -212 450 -170 L 450 -70 Z`;
  const wR = `M -400 -240 L -400 -330 Q -400 -388 -340 -388 L -90 -388 L -90 -240 Z`, wF = `M -60 -240 L -60 -388 L 150 -388 Q 200 -388 226 -338 L 272 -240 Z`;
  let s = `<ellipse cx="0" cy="2" rx="430" ry="14" fill="#000" opacity="0.12"/>`;
  s += `<path d="${body}" fill="${MS.car}"/><path d="M -440 -150 L 450 -150 L 450 -70 L -440 -70 Z" fill="${MS.carDk}" opacity="0.4"/>`;
  s += `<clipPath id="${id}wr"><path d="${wR}"/></clipPath><clipPath id="${id}wf"><path d="${wF}"/></clipPath>`;
  s += `<path d="${wR}" fill="${MS.glass}"/><path d="${wF}" fill="${MS.glass}"/>`;
  // うしろの 席
  s += `<g clip-path="url(#${id}wr)"><rect x="-352" y="-372" width="56" height="150" rx="18" fill="${MS.seat}"/>`;
  if (kid) {
    s += `<g transform="translate(-235 -92) scale(0.62)">${sisIn(t, { sick, eyes: kidEyes, mouth: kidMouth, look: kidLook })}</g>`;
    if (book) s += `<g transform="translate(-225 -258)">${bookIcon(0.8)}</g>`;
  }
  s += `</g>`;
  // 運転席
  s += `<g clip-path="url(#${id}wf)"><rect x="-44" y="-372" width="56" height="150" rx="18" fill="${MS.seat}"/>`;
  s += `<rect x="6" y="-274" width="122" height="90" rx="32" fill="#f4f1e6"/>`;
  s += `<g transform="translate(66 -324)">${pface(t, { r: 50, hair: 'short', glasses: true, eyes: dadEyes, mouth: dadMouth, look: [5, 0], seed: 2.3 })}</g>`;
  s += `<path d="M 104 -246 Q 150 -238 188 -266" stroke="#f4f1e6" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="192" cy="-268" r="13" fill="${MS.skin}"/>`;
  s += `<ellipse cx="204" cy="-268" rx="12" ry="42" transform="rotate(-18 204 -268)" fill="none" stroke="${MS.tire}" stroke-width="9"/>`;
  s += `</g>`;
  // まどの ふち・ドア・ライト
  s += `<path d="${wR}" fill="none" stroke="${MS.carDk}" stroke-width="7"/><path d="${wF}" fill="none" stroke="${MS.carDk}" stroke-width="7"/>`;
  s += `<path d="M -75 -236 L -75 -90 M -404 -236 L 300 -236" stroke="${MS.carDk}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  s += `<rect x="-150" y="-212" width="46" height="13" rx="6" fill="${MS.carDk}"/><rect x="170" y="-212" width="46" height="13" rx="6" fill="${MS.carDk}"/>`;
  s += `<ellipse cx="432" cy="-178" rx="16" ry="22" fill="#ffe36a"/><rect x="-446" y="-214" width="14" height="44" rx="6" fill="#e8412c"/>`;
  s += `<rect x="-452" y="-100" width="908" height="26" rx="13" fill="#dfe5ea"/>`;
  // タイヤ
  [-268, 272].forEach(x => {
    s += `<circle cx="${x}" cy="-62" r="62" fill="${MS.tire}"/><circle cx="${x}" cy="-62" r="34" fill="#cfd6dc"/><g transform="rotate(${spin.toFixed(1)} ${x} -62)">` +
      [0, 60, 120].map(a => `<line x1="${x - 30}" y1="-62" x2="${x + 30}" y2="-62" stroke="#8d97a0" stroke-width="7" transform="rotate(${a} ${x} -62)"/>`).join('') + `</g><circle cx="${x}" cy="-62" r="9" fill="#8d97a0"/>`;
  });
  return s;
}
// 道と けしき（車は 右へ すすむ → けしきは 左へ ながれる）。GY: タイヤの 下
const ROADV = 300;
function roadBg(t, GY, k = 1) {
  let s = `<rect width="1920" height="1080" fill="${MS.sky}"/>`;
  s += cloud(420 - t * 6 * k, 210, 0.8) + cloud(1500 - t * 6 * k, 150, 0.6, '#fff', 0.85);
  const hill = (base, A, L, sh, col) => {
    let d = `M 0 1080 L 0 ${base}`;
    for (let x = 0; x <= 1920; x += 40) d += ` L ${x} ${(base - A * (0.5 + 0.5 * Math.sin((x + sh) / L)) - A * 0.35 * (0.5 + 0.5 * Math.sin((x + sh) / L * 2.3 + 1))).toFixed(1)}`;
    return `<path d="${d} L 1920 1080 Z" fill="${col}"/>`;
  };
  s += hill(GY - 170, 170, 310, t * 26 * k, MS.hill) + hill(GY - 90, 70, 190, t * 70 * k, MS.hill2);
  const v = ROADV * k, P = 640, n = Math.floor(t * v / P);
  for (let i = -1; i < 5; i++) {
    const j = i + n, x = j * P - t * v + 200;
    s += (((j % 2) + 2) % 2) ? tree(x, GY - 56, 0.9) : house(x, GY - 56, 0.9, '#f4ead8', ['#c0624c', '#5d7fa8', '#c79a3a'][((j % 3) + 3) % 3]);
  }
  s += `<rect x="0" y="${GY - 60}" width="1920" height="${1080 - GY + 60}" fill="${MS.road}"/><rect x="0" y="${GY - 60}" width="1920" height="8" fill="#7f8188"/>`;
  for (let i = -1; i < 9; i++) { const x = i * 260 - ((t * v) % 260); s += `<rect x="${x.toFixed(1)}" y="${GY + 60}" width="130" height="14" rx="7" fill="${MS.roadLn}"/>`; }
  return s;
}
const wheelSpin = (t, s = 1, k = 1) => t * ROADV * k / (62 * s) * 57.3;

// ---------- のう（まん中が 0,0、はば 240・たかさ 200 くらい）。conf: とまどい（0〜1）----------
function brain(t, { conf = 0 } = {}) {
  const wob = Math.sin(t * 9) * 5 * conf;
  let s = `<g transform="rotate(${wob.toFixed(2)})">`;
  s += `<path d="M -100 10 C -134 -30 -100 -82 -60 -78 C -50 -112 10 -118 30 -92 C 70 -112 118 -80 108 -40 C 138 -10 122 52 80 58 C 60 88 0 92 -20 68 C -60 88 -112 60 -100 10 Z" fill="${MS.brain}" stroke="${MS.brainDk}" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<path d="M -60 -78 C -42 -66 -46 -50 -64 -42 M 30 -92 C 22 -74 34 -62 52 -64 M -20 68 C -12 52 -28 42 -44 46 M 80 58 C 70 44 78 30 96 28 M -92 -6 C -76 -10 -70 2 -76 14 M 104 -30 C 90 -32 84 -22 88 -12" fill="none" stroke="${MS.brainLn}" stroke-width="6" stroke-linecap="round"/>`;
  if (conf > 0.5) {
    s += `<path d="${spiralD(-34, -6, 19, 2, t * 5)}" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><path d="${spiralD(34, -6, 19, 2, -t * 5 + 1)}" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M -20 36 q 7 -9 14 0 t 14 0 t 14 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`;
  } else s += chEyes(0, -6, 34, t, 'open', [0, 0], 7) + chMouth(0, 28, t, 'smile', 0);
  s += `</g>`;
  if (conf > 0.01) [[-176, -40, -14], [176, -48, 12]].forEach(([x, y, r], i) => { s += g(text(0, 0, '？', { size: 86, w: 900, fill: C.ochre }), { x, y: y + Math.sin(t * 5 + i * 2) * 8, r: r + Math.sin(t * 4 + i) * 8, o: conf }); });
  return s;
}

// ---------- 耳の おく（まん中が 0,0、はば 440・たかさ 460 くらい）----------
// flow: わっかの 中の 水の うごき（ラジアン）。on: 動きを 感じる 係が はたらいて いるか（0〜1）。sac: 石の つぶの ふくろを 光らせる（0〜1）
const EAR_RINGS = [[-78, -128, 80, 108, -18], [78, -118, 74, 98, 26], [-128, 16, 118, 40, 8]];
function ringPt([cx, cy, rx, ry, rot], a) {
  const r = rot * Math.PI / 180, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
  return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)];
}
function innerEar(t, { flow = 0, on = 1, sac = 0, ringsHi = 0 } = {}) {
  const cF = mix('#d9d5ca', MS.canal, on), cD = mix('#9a968c', MS.canalDk, on);
  let s = '';
  // のうへ いく 線
  s += `<path d="M 10 100 Q 20 170 -30 214" fill="none" stroke="${mix('#c9c2ae', '#f4c430', on)}" stroke-width="16" stroke-linecap="round"/>`;
  // かたつむり（音を 聞く ところ）
  let d = '';
  for (let i = 0; i <= 60; i++) { const k = i / 60, a = Math.PI + k * Math.PI * 2 * 2.3, r = 86 - 68 * k; d += (i ? ' L ' : 'M ') + (170 + Math.cos(a) * r).toFixed(1) + ' ' + (104 + Math.sin(a) * r).toFixed(1); }
  s += `<path d="${d}" fill="none" stroke="${MS.cochDk}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${MS.coch}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>`;
  // 3つの わっか
  EAR_RINGS.forEach((R, i) => {
    const [cx, cy, rx, ry, rot] = R, tr = `transform="rotate(${rot} ${cx} ${cy})"`;
    if (ringsHi > 0) s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${tr} fill="none" stroke="${C.yellow}" stroke-width="54" opacity="${0.5 * ringsHi}"/>`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${tr} fill="none" stroke="${cD}" stroke-width="36"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${tr} fill="none" stroke="${cF}" stroke-width="24"/>`;
    if (on > 0.5) for (let j = 0; j < 7; j++) { const [x, y] = ringPt(R, flow * (i === 1 ? -1 : 1) + j / 7 * Math.PI * 2 + i); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="${MS.fluid}" opacity="0.85"/>`; }
  });
  // ふくろ（石の つぶが のって いる）
  if (sac > 0) s += `<ellipse cx="0" cy="44" rx="132" ry="104" fill="${C.yellow}" opacity="${0.45 * sac}"/>`;
  s += `<ellipse cx="0" cy="44" rx="108" ry="82" fill="${cF}" stroke="${cD}" stroke-width="7"/>`;
  s += `<path d="M -62 70 Q 0 98 62 70 L 58 84 Q 0 110 -58 84 Z" fill="${mix('#e6e2d6', '#f3c9c0', on)}"/>`;
  for (let i = 0; i < 7; i++) s += `<circle cx="${-48 + i * 16}" cy="${62 + Math.abs(i - 3) * -3 + 12}" r="8" fill="${mix('#bdb8aa', MS.stone, on)}" stroke="${mix('#9a968c', MS.stoneDk, on)}" stroke-width="2"/>`;
  return s;
}
// 石の つぶの ふくろ（大きく）。まん中が 0,0、はば 520。tilt: かたむき（度）、shift: つぶの ずれ（-1〜1）
function otolith(t, { tilt = 0, shift = 0 } = {}) {
  const sx = shift * 44;
  let s = `<g transform="rotate(${tilt.toFixed(2)})">`;
  s += `<rect x="-250" y="46" width="500" height="64" rx="20" fill="#f3c9c0" stroke="#c98a80" stroke-width="5"/>`;
  for (let i = 0; i < 12; i++) { const x = -220 + i * 40; s += `<path d="M ${x} 48 Q ${x + sx * 0.25} 22 ${x + sx * 0.8} -2" fill="none" stroke="#c98a80" stroke-width="6" stroke-linecap="round"/>`; }
  s += `<path d="M -246 46 L ${-246 + sx} -22 Q ${-246 + sx} -40 ${-226 + sx} -40 L ${226 + sx} -40 Q ${246 + sx} -40 ${246 + sx} -22 L 246 46 Z" fill="${MS.jelly}" opacity="0.8"/>`;
  for (let i = 0; i < 14; i++) { const x = -214 + i * 33 + sx * 1.1, y = -54 - (i % 2) * 20 + Math.sin(i * 2.3) * 3; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="${MS.stone}" stroke="${MS.stoneDk}" stroke-width="4"/><circle cx="${(x - 5).toFixed(1)}" cy="${(y - 5).toFixed(1)}" r="4" fill="#fff" opacity="0.7"/>`; }
  return s + `</g>`;
}
// ひこうき（右むき。まん中が 0,0）
const plane = () => `<path d="M -150 0 Q -150 -30 -90 -32 L 90 -32 Q 160 -28 176 0 Q 160 26 90 30 L -90 30 Q -150 28 -150 0 Z" fill="#fff" stroke="#8fa3b5" stroke-width="5"/>
  <path d="M -150 -6 L -196 -74 L -150 -74 L -100 -30 Z" fill="${C.blueUi}"/><path d="M -20 10 L -80 92 L -30 92 L 50 10 Z" fill="#cfd9e2" stroke="#8fa3b5" stroke-width="5" stroke-linejoin="round"/>
  ${[-70, -30, 10, 50, 90].map(x => `<circle cx="${x}" cy="-8" r="10" fill="#bfe0f2"/>`).join('')}<path d="M 128 -14 Q 156 -12 162 -2 L 128 -2 Z" fill="#bfe0f2"/>`;

// 予想の 3つ（正解は 1番）
const OPTS = [['①', 'めと みみの おくの しらせが、くいちがうから'], ['②', 'おなかが ゆれて、たべものが まざるから'], ['③', 'くるまの においを、かぐから']];

// 1. つかみ：車の うしろの 席で 絵本 → おなかが もやもや → うっぷ。運転して いる お父さんは へいき
SCENES.push({
  id: 'hook',
  draw(t) {
    const GY = 790, CX = 960;
    let out = roadBg(t, GY) + topBadge();
    const sick = eo(prog(t, cue(1) + 1.0, 4.0)), sT = lineOf('S');
    const bob = Math.sin(t * 5.3) * 3 + Math.sin(t * 2.1) * 3;
    out += g(car(t, { sick, id: 'h', spin: wheelSpin(t), kidEyes: sT ? 'closed' : null, kidMouth: sT ? 'o' : null, dadEyes: t > cue(1) + 3.4 ? 'smile' : 'open' }), { x: CX, y: GY + bob });
    out += lab(CX - 225, GY - 172 + bob, 'えほん', win(t, cue(0) + 1.6, cue(1) - 0.2, 0.3), { size: 38 });
    // もやもや
    const mO = win(t, cue(1) + 2.0, cue(3) + 0.3, 0.4);
    out += moya(CX - 290, GY - 452 + bob, t, mO, 1.1) + moya(CX - 196, GY - 478 + bob, t + 1, mO, 0.8);
    out += burst(310, 430, 'もやもや…', t, cue(1) + 2.6, { col: MS.sickDk, size: 54, end: cue(3) + 0.3 });
    // 運転する お父さんは へいき（♪）
    const nO = win(t, cue(1) + 3.4, cue(3) + 0.3, 0.4);
    if (nO > 0) [0, 1].forEach(i => { const u = (t * 0.5 + i * 0.5) % 1; out += g(text(0, 0, '♪', { size: 64, w: 900, fill: C.accent }), { x: CX + 120 + i * 70 + Math.sin(u * 6) * 10, y: GY - 450 - u * 70 + bob, o: nO * Math.sin(Math.PI * u) }); });
    out += talkBubble('S', 590, 235, CX - 235, GY - 380 + bob);
    out += pop(text(0, 0, '？', { size: 220, w: 900, fill: C.ochre }), t, cue(3) + 1.2, 1600, 300);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 210);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">くるまや バスに のると、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${MS.sickDk}">のりものよい</tspan>に なるの？</text>`, { x: 960, y: 540, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = `<rect x="-330" y="-4" width="660" height="12" rx="6" fill="#c9c2ae"/>` + g(car(t, { sick: 1, id: 'ht', spin: wheelSpin(t, 0.6) }), { s: 0.6 }) + moya(-176, -276, t, 1, 0.7) + moya(-120, -292, t + 1, 1, 0.5);
      out += pop(ic, t, t0 + 1.8, 960, 940);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'のりものよいに なるのは、どうして？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<rect x="-180" y="-4" width="360" height="10" rx="5" fill="#c9c2ae"/>` + g(car(t, { sick: 1, id: 'g' }), { s: 0.36 }) + moya(-104, -170, t, 1, 0.5) + text(150, -190, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1660, 420);
    out += kidShow('B', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 640, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 耳の おくの ひみつ：目と 耳の おくで 動きを 感じる → 3つの わっか → 石の つぶの ふくろ
SCENES.push({
  id: 'ear',
  draw(t) {
    let out = paperBg() + topBadge();
    const KX = 330, KY = 850, KS = 0.95, HX = KX, HY = KY - 282 * KS;   // おとうとの かおの まん中
    const B = eio(prog(t, cue(5) - 0.5, 0.7));                           // ふくろの 説明へ
    const LX = lerp(1090, 950, B), LY = 490, LR = 292, ES = 1.12;
    // 頭を くるっと 回す（cue3）／かたむける・うごかす（cue6）
    const spinK = win(t, cue(3) + 0.2, cueE(3) - 0.2, 0.4), ph = (t - cue(3) - 0.2) * 2.4;
    const sx = lerp(1, Math.cos(ph), spinK);
    const tiltK = win(t, cue(6) + 0.3, cue(6) + 2.9, 0.4), tilt = Math.sin((t - cue(6) - 0.3) * 2.4) * 13 * tiltK;
    const moveK = win(t, cue(6) + 3.0, cueE(6) + 0.8, 0.4), mvx = Math.sin((t - cue(6) - 3.0) * 3.2) * 46 * moveK;
    // ルーペへの ひろがり
    const lk = prog(t, cue(1) - 0.2, 0.5);
    if (lk > 0) out += `<path d="M ${HX + 84 * KS} ${HY + 8} L ${LX - LR * 0.42} ${LY - LR * 0.9} L ${LX - LR * 0.42} ${LY + LR * 0.9} Z" fill="${MS.canalLt}" opacity="${0.8 * lk * (1 - 0.6 * Math.max(tiltK, moveK, spinK))}"/>`;
    out += `<g transform="translate(${(KX + mvx).toFixed(1)} ${KY}) rotate(${tilt.toFixed(2)}) scale(${(Math.abs(sx) < 0.04 ? 0.04 : sx).toFixed(3)} 1) translate(${-KX} ${-KY})">` + kidShow('B', t, KX, KY, { s: KS, start: 0.2, n: 0, bubble: false }) + `</g>`;
    out += tag(HX + 30, HY + 4, 640, 380, 'め', win(t, cue(0) + 0.9, cue(1) - 0.3, 0.3), { col: MS.eyeC, size: 48 });
    out += tag(HX + 84 * KS, HY + 8, 740, 640, 'みみの おく', win(t, cue(0) + 2.8, cue(1) - 0.3, 0.3), { col: MS.canalDk, size: 48 });
    out += burst(KX + 20, 300, 'くるっ', t, cue(3) + 0.4, { end: cueE(3) - 0.1, col: MS.canalDk, size: 50 });
    out += burst(KX + 20, 300, 'かたむく', t, cue(6) + 0.4, { end: cue(6) + 2.9, col: C.ochre, size: 46 });
    out += burst(KX + 20, 300, 'うごく', t, cue(6) + 3.1, { col: C.ochre, size: 46 });
    out += talkBubble('B', 440, 330, KX + 6, KY - 370 * KS - 12);
    // ルーペの 中：耳の おく
    if (lk > 0) {
      const flow = spinK * (t - cue(3)) * 3.4;
      const rHi = win(t, cue(2) + 0.2, cue(3) - 0.2, 0.3), sac = prog(t, cue(5), 0.4);
      let L = `<circle r="${LR}" fill="#fff" stroke="${C.blueUi}" stroke-width="14"/>` + g(innerEar(t, { flow, sac, ringsHi: rHi }), { x: -14, y: 30, s: ES });
      EAR_RINGS.forEach(([cx, cy], i) => { L += pop(`<circle r="24" fill="${C.ochre}"/>` + text(0, 2, String(i + 1), { size: 34, w: 900, fill: '#fff', ls: 0 }), t, cue(2) + 0.9 + i * 0.45, -14 + cx * ES, 30 + cy * ES, { end: cue(5) - 0.3 }); });
      out += g(L, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: lk });
      out += tag(LX + 176, LY + 146, 1590, 730, 'おとを きく ところ', win(t, cue(1) + 1.0, cue(2) - 0.1, 0.3), { col: MS.cochDk });
      out += tag(LX + 140, LY - 138, 1570, 240, 'うごきを かんじる かかり', win(t, cue(1) + 3.2, cue(2) - 0.1, 0.3), { col: MS.canalDk });
      out += lab(1600, 230, '3つの わっか', win(t, cue(2) + 0.4, cue(5) - 0.5, 0.3), { col: MS.canalDk, size: 50 });
      out += lab(1610, 322, 'なかは みずの ような もの', win(t, cue(2) + 2.2, cue(5) - 0.5, 0.3), { col: MS.fluid, size: 36 });
      // 脳へ「回ったよ」
      const bO = win(t, cue(3) - 0.2, cue(5) - 0.5, 0.4);
      if (bO > 0) {
        out += pulses(LX + LR + 16, 640, 1514, 640, t, cue(3) + 1.2, { col: MS.canalDk, n: 2, sp: 0.9, o: bO });
        out += g(brain(t), { x: 1650, y: 640, o: bO, s: Math.max(back(prog(t, cue(3) - 0.2, 0.5)), 0.001) });
        out += lab(1650, 782, 'のう', bO, { col: MS.brainDk, size: 40 });
        out += burst(1650, 450, 'まわったよ', t, cue(3) + 2.4, { col: MS.brainDk, size: 52, end: cue(5) - 0.5 });
      }
      // 石の つぶの ふくろ（大きく）
      const cO = prog(t, cue(5) + 0.3, 0.4);
      if (cO > 0) {
        out += `<line x1="${LX - 14 + 96 * ES}" y1="${LY + 30 + 60 * ES}" x2="1262" y2="470" stroke="${MS.stoneDk}" stroke-width="5" stroke-dasharray="6 12" stroke-linecap="round" opacity="${cO}"/>`;
        const shift = clamp(tilt / 13, -1, 1) * 0.9 * tiltK - Math.sin((t - cue(6) - 3.0) * 3.2 + 0.9) * 0.8 * moveK;
        out += pop(card(600, 400) + g(otolith(t, { tilt: tilt * 0.9, shift }), { y: 40 }), t, cue(5) + 0.3, 1564, 450);
        out += lab(1564, 196, 'いしの つぶが のった ふくろ', prog(t, cue(5) + 0.9, 0.4), { col: MS.stoneDk, size: 40 });
        out += burst(1564, 740, 'かたむいたよ', t, cue(6) + 1.3, { col: MS.stoneDk, size: 48, end: cue(6) + 3.0 });
        out += burst(1564, 740, 'うごいたよ', t, cue(6) + 3.7, { col: MS.stoneDk, size: 48 });
      }
    }
    return out;
  },
});

// 4. けんか する 知らせ：耳の おく「ゆれてる！」× 目「とまってる！」→ 脳が とまどう
SCENES.push({
  id: 'conflict',
  draw(t) {
    let out = paperBg() + topBadge();
    const mv = eio(prog(t, cue(1) - 0.6, 0.7));
    const cs = lerp(0.9, 0.5, mv), cx = 960, cy = lerp(720, 350, mv);
    const shake = prog(t, cue(1), 0.5), bob = Math.sin(t * 6) * 7 * (0.35 + 0.65 * shake);
    const sick = eo(prog(t, cue(3) + 2.4, 2.4));
    out += `<rect x="${cx - 560 * cs}" y="${cy - 3}" width="${1120 * cs}" height="${12 * cs + 4}" rx="6" fill="#c9c2ae"/>`;
    out += g(car(t, { sick, id: 'q', spin: wheelSpin(t, cs) }), { x: cx, y: cy + bob * cs * 1.6, s: cs });
    out += lab(cx - 225 * cs, cy - 160 * cs, 'えほんを よむ', win(t, cue(0) + 1.0, cue(1) - 0.7, 0.3), { size: 40 });
    // ゆれの しるし
    const sO = prog(t, cue(1) + 0.2, 0.4);
    if (sO > 0) [-1, 1].forEach(sd => { const x = cx + sd * (470 * cs + 40), a = Math.sin(t * 6) * 10; out += g(arrow2(0, 26 + a, 0, -34 + a, MS.canalDk, 9) + arrow2(0, -6 + a, 0, 54 + a, MS.canalDk, 9), { x, y: cy - 130, o: sO * 0.9 }); });
    const EX = 400, EY = 612, BX = 960, BY = 630, IX = 1520, IY = 612;
    // 脳
    const conf = prog(t, cue(3) + 0.4, 0.6);
    out += pop(brain(t, { conf }), t, cue(1) - 0.1, BX, BY, { s: 1.15 });
    out += lab(BX, BY + 150, 'のう', prog(t, cue(1) + 0.3, 0.4), { col: MS.brainDk, size: 40 });
    // 耳の おく
    out += pulses(EX + 150, EY, BX - 150, BY, t, cue(1) + 2.0, { col: MS.canalDk, ch: '〜', n: 2, sp: 0.5 });
    out += pop(`<circle r="132" fill="#fff" stroke="${MS.canalDk}" stroke-width="9"/>` + g(innerEar(t, { flow: t * 4 * shake }), { y: 6, s: 0.46 }), t, cue(1) + 0.3, EX, EY);
    out += lab(EX, EY + 172, 'みみの おく', prog(t, cue(1) + 0.6, 0.4), { col: MS.canalDk, size: 40 });
    out += burst(EX, EY - 200, 'ゆれてる！', t, cue(1) + 2.2, { col: MS.canalDk, size: 56, shake: 3 });
    // 目
    out += pulses(IX - 150, IY, BX + 150, BY, t, cue(2) + 2.2, { col: MS.eyeC, ch: 'ー', n: 2, sp: 0.5 });
    out += pop(`<circle r="132" fill="#fff" stroke="${MS.eyeC}" stroke-width="9"/>` + g(eyeIcon(0.62), { x: -16, y: -30 }) + `<line x1="-6" y1="14" x2="40" y2="48" stroke="${MS.eyeC}" stroke-width="5" stroke-dasharray="5 9" stroke-linecap="round"/>` + g(bookIcon(0.62), { x: 48, y: 72 }), t, cue(2) + 0.3, IX, IY);
    out += lab(IX, IY + 172, 'め', prog(t, cue(2) + 0.6, 0.4), { col: MS.eyeC, size: 40 });
    out += burst(IX, IY - 200, 'とまってる！', t, cue(2) + 2.4, { col: MS.eyeC, size: 56 });
    // くいちがい
    out += burst(BX, BY - 190, 'どっち？', t, cue(3) + 1.2, { col: MS.brainDk, size: 46 });
    out += moya(cx - 300 * cs, cy - 452 * cs, t, sick, 0.8) + moya(cx - 196 * cs, cy - 470 * cs, t + 1, sick, 0.6);
    out += tag(cx - 300 * cs, cy - 330 * cs, 430, 230, 'きもちが わるい…', prog(t, cue(3) + 3.6, 0.4), { col: MS.sickDk, size: 44 });
    return out;
  },
});

// 5. ゆっくり ふわーん：5びょうに 1かい くらいの ゆれが いちばん よいやすい。歩く・走るの はやい ゆれでは よわない
SCENES.push({
  id: 'sway',
  draw(t) {
    let out = paperBg() + topBadge();
    const mv = eio(prog(t, cue(2) - 0.7, 0.7)), AX = lerp(960, 520, mv), AY = 480;
    // ふね（5びょうで 1かい ゆれる）
    const ph = (t - 0.6) / 5 * Math.PI * 2, Y = x => 96 + 52 * Math.sin(x / 170 + ph);
    let a = card(820, 560, { fill: '#eaf6fd' }) + `<clipPath id="swc"><rect x="-410" y="-280" width="820" height="560" rx="28"/></clipPath><g clip-path="url(#swc)">`;
    a += cloud(-250, -170, 0.5) + cloud(230, -200, 0.4);
    const sick = eo(prog(t, cue(1) + 1.2, 3.5));
    const sy = Y(0), sl = Math.atan(52 / 170 * Math.cos(ph)) * 180 / Math.PI;
    let ship = `<path d="M -190 -40 L 200 -40 L 150 34 L -160 34 Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M -178 -14 L 184 -14 L 166 10 L -168 10 Z" fill="${C.redUi}"/>`;
    ship += `<rect x="-120" y="-120" width="150" height="80" rx="10" fill="#f4ead8" stroke="${C.ink}" stroke-width="6"/><rect x="-60" y="-176" width="44" height="58" fill="${C.redUi}" stroke="${C.ink}" stroke-width="6"/>`;
    ship += `<circle cx="-84" cy="-80" r="16" fill="#bfe0f2" stroke="${C.ink}" stroke-width="5"/><circle cx="-12" cy="-80" r="16" fill="#bfe0f2" stroke="${C.ink}" stroke-width="5"/>`;
    ship += g(person(t, { r: 36, sick, hair: 'bob', shirt: '#e0715f', seed: 1 }), { x: 104, y: -98 }) + `<path d="M 40 -40 L 40 -64 L 180 -64 L 180 -40" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
    a += g(ship, { x: 0, y: sy - 20, r: sl });
    let d = `M -420 300 L -420 ${Y(-420).toFixed(1)}`;
    for (let x = -400; x <= 420; x += 20) d += ` L ${x} ${Y(x).toFixed(1)}`;
    a += `<path d="${d} L 420 300 Z" fill="${MS.sea}" opacity="0.92"/>`;
    a += `</g>`;
    // 5びょうの とけい
    const u = (((t - 0.6) / 5) % 1 + 1) % 1, cr = 54, ca = u * Math.PI * 2;
    const clk = `<circle r="${cr}" fill="#fff" stroke="${C.blueUi}" stroke-width="8"/>` + (u > 0.001 ? `<path d="M 0 0 L 0 ${-cr + 8} A ${cr - 8} ${cr - 8} 0 ${u > 0.5 ? 1 : 0} 1 ${(Math.sin(ca) * (cr - 8)).toFixed(1)} ${(-Math.cos(ca) * (cr - 8)).toFixed(1)} Z" fill="${C.blueSoft}"/>` : '') +
      `<line x1="0" y1="0" x2="${(Math.sin(ca) * (cr - 12)).toFixed(1)}" y2="${(-Math.cos(ca) * (cr - 12)).toFixed(1)}" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/><circle r="6" fill="${C.ink}"/>`;
    a += pop(clk + text(72, 2, '5びょうに 1かい', { size: 40, w: 900, anchor: 'start', fill: C.blueUi }), t, cue(1) + 0.3, -330, -200);
    out += g(a, { x: AX, y: AY, o: prog(t, 0.2, 0.4) });
    out += lab(AX, 150, 'ゆっくり おおきな ゆれ', prog(t, cue(0) + 0.8, 0.4), { col: C.blueUi, size: 46 });
    out += burst(AX + 230, AY - 150, 'ふわーん', t, cue(1) + 2.0, { col: C.blueUi, size: 46 });
    out += lab(AX, 796, 'いちばん よいやすい', prog(t, cue(1) + 3.6, 0.4), { col: MS.sickDk, size: 44 });
    // はやい ゆれ（歩く・走る）
    const bO = prog(t, cue(2) - 0.3, 0.4);
    if (bO > 0) {
      const BX = 1430, hop = Math.abs(Math.sin(t * 9)) * 38;
      let b = card(700, 560, { fill: '#fff' }) + `<rect x="-300" y="210" width="600" height="14" rx="7" fill="#c9c2ae"/>`;
      b += [0, 1, 2].map(i => `<path d="M ${-210 + i * 26} ${40 + i * 40} l -50 0" stroke="${C.muted}" stroke-width="7" stroke-linecap="round" opacity="${0.35 + 0.3 * Math.sin(t * 9 + i)}"/><path d="M ${210 - i * 26} ${40 + i * 40} l 50 0" stroke="${C.muted}" stroke-width="7" stroke-linecap="round" opacity="${0.35 + 0.3 * Math.sin(t * 9 + i + 1)}"/>`).join('');
      out += g(b, { x: BX, y: AY, o: bO });
      out += `<g transform="translate(0 ${(-hop).toFixed(1)})" opacity="${bO}">` + kidShow('B', t, BX, AY + 212, { s: 0.78, start: cue(2) - 0.3, n: 1, enter: 'pop', pose: 'jump', eyes: 'smile', mouth: 'open', bubble: false }) + `</g>`;
      out += lab(BX, 150, 'はやい ゆれ（あるく・はしる）', prog(t, cue(2) + 0.3, 0.4), { col: C.accent, size: 44 });
      out += lab(BX, 796, 'よわない', prog(t, cue(2) + 3.0, 0.4), { col: C.accent, size: 44 });
    }
    return out;
  },
});

// 6. 運転する 人は よいにくい（自分で 動かす 人の ほうが よいにくい）
SCENES.push({
  id: 'driver',
  draw(t) {
    const GY = 800, CX = 610, cs = 0.9;
    let out = roadBg(t, GY) + topBadge();
    const sT = lineOf('S'), bob = Math.sin(t * 5.3) * 3 + Math.sin(t * 2.1) * 3;
    out += g(car(t, { sick: 0.8, book: false, id: 'd', spin: wheelSpin(t, cs), kidEyes: sT ? 'open' : 'closed', kidMouth: sT ? 'o' : 'flat', kidLook: [8, 0], dadEyes: t > cue(1) ? 'smile' : 'open' }), { x: CX, y: GY + bob, s: cs });
    out += talkBubble('S', 430, 250, CX - 235 * cs, GY - 380 * cs + bob);
    // 運転する 人
    const dx = CX + 66 * cs, dy = GY - 324 * cs;
    const rO = prog(t, cue(1) + 0.6, 0.4);
    out += g(`<circle r="${78 * cs}" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="14 10" stroke-dashoffset="${-t * 30}"/>`, { x: dx, y: dy + bob, o: rO });
    out += tag(dx + 40, dy - 62, 830, 250, 'うんてんする ひと', prog(t, cue(1) + 0.9, 0.4), { col: C.ochre, size: 44 });
    out += pop(badge('あまり よわない', { fill: C.accent, size: 42 }), t, cue(1) + 3.2, 830, 336);
    // 実験
    const eO = prog(t, cue(2) - 0.2, 0.4);
    if (eO > 0) {
      let e = card(740, 520) + g(badge('じっけん', { fill: C.blueUi, size: 38 }), { x: -250, y: -206 });
      e += text(110, -206, '22くみで くらべた', { size: 34, w: 900, fill: C.muted });
      const rot = t * 2.2;
      [[-170, 0, 'じぶんで うごかす'], [170, 0.85, 'うごかされる']].forEach(([x, sk, s], i) => {
        // 回る いす
        e += `<ellipse cx="${x}" cy="116" rx="120" ry="30" fill="#e6dcc6" stroke="#b9a988" stroke-width="5"/>` + [0, 1, 2, 3].map(j => { const a = rot + j * Math.PI / 2; return `<circle cx="${(x + Math.cos(a) * 100).toFixed(1)}" cy="${(116 + Math.sin(a) * 24).toFixed(1)}" r="7" fill="#b9a988"/>`; }).join('');
        e += `<rect x="${x - 50}" y="44" width="100" height="66" rx="14" fill="${MS.seat}"/>`;
        e += g(person(t, { r: 46, sick: sk * eo(prog(t, cue(2) + 1.6, 2.5)), hair: i ? 'bob' : 'short', shirt: i ? '#e0715f' : '#5f9e86', seed: i * 3 }), { x: x + Math.sin(rot) * 8, y: -44 });
        if (!i) e += `<line x1="${x + 70}" y1="70" x2="${x + 70 + Math.sin(rot) * 16}" y2="14" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><circle cx="${x + 70 + Math.sin(rot) * 16}" cy="10" r="13" fill="${C.red}"/>`;
        const sz = fit(s, 300, 36, 900);
        e += text(x, 180, s, { size: sz, w: 900, fill: i ? C.muted : C.ink });
      });
      e += pop(g(okIcon(), { s: 1.4 }), t, cue(2) + 3.2, -62, -96);
      e += g(text(-170, 226, 'よいが すくない', { size: 34, w: 900, fill: C.accent }), { o: prog(t, cue(2) + 3.4, 0.4) });
      out += g(e, { x: 1474, y: 410, o: eO, s: lerp(0.95, 1, eo(eO)) });
    }
    return out;
  },
});

// 7. よわない 人たち：耳の おくの 係が はたらかない 人は よわない（ギャローデットの 11にん）
SCENES.push({
  id: 'immune',
  draw(t) {
    const B = prog(t, cue(1) - 0.4, 0.5);
    let out = paperBg();
    // A：同じ ゆれでも
    if (B < 1) {
      const ph = t / 5 * Math.PI * 2, Y = x => 660 + 34 * Math.sin(x / 300 + ph);
      const by = Y(960), sl = Math.atan(34 / 300 * Math.cos(960 / 300 + ph)) * 180 / Math.PI;
      const sick = eo(prog(t, cue(0) + 2.0, 3.0));
      let a = '';
      let boat = `<path d="M -470 -30 L 470 -30 L 400 50 L -400 50 Z" fill="#f4ead8" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M -456 -8 L 456 -8 L 436 14 L -436 14 Z" fill="${C.redUi}"/>`;
      [[-250, 1, 'short', '#5f9e86'], [250, 0, 'short', '#e0a23c']].forEach(([x, on, hair, shirt], i) => {
        boat += g(person(t, { r: 62, sick: on ? sick : 0, hair, shirt, seed: i * 5, eyes: on ? null : 'smile' }), { x, y: -196 });
        // 耳の おくの しるし
        boat += `<line x1="${x + 56}" y1="-206" x2="${x + 110}" y2="-262" stroke="${on ? MS.canalDk : '#9a968c'}" stroke-width="5" stroke-linecap="round"/>`;
        boat += g(`<circle r="70" fill="#fff" stroke="${on ? MS.canalDk : '#9a968c'}" stroke-width="7"/>` + g(innerEar(t, { on, flow: t * 3 }), { y: 4, s: 0.25 }), { x: x + 150, y: -300 });
      });
      a += g(boat, { x: 960, y: by - 60, r: sl });
      let d = `M 0 1080 L 0 ${Y(0).toFixed(1)}`;
      for (let x = 40; x <= 1920; x += 40) d += ` L ${x} ${Y(x).toFixed(1)}`;
      a += `<path d="${d} L 1920 1080 Z" fill="${MS.sea}"/>`;
      a += lab(600, 140, 'みみの おくの かかりが はたらく', prog(t, cue(0) + 0.4, 0.4), { col: MS.canalDk, size: 36 });
      a += lab(1370, 140, 'かかりが はたらかない', prog(t, cue(0) + 1.4, 0.4), { col: '#7b776d', size: 38 });
      a += lab(700, 800, 'よう', prog(t, cue(0) + 3.4, 0.4), { col: MS.sickDk, size: 46 });
      a += lab(1210, 800, 'よわない', prog(t, cue(0) + 4.4, 0.4), { col: C.accent, size: 46 });
      out += g(a, { o: 1 - B });
    }
    // B：ギャローデットの 11にんと、ふわりと うく ひこうき
    if (B > 0) {
      let b = `<rect width="1920" height="1080" fill="#eaf4fb"/>` + cloud(300, 330, 0.6) + cloud(1640, 260, 0.5);
      b += pop(badge('アメリカ・ギャローデットの 11にん', { fill: C.blueUi, size: 42 }), t, cue(1) + 0.3, 960, 170);
      const fl = prog(t, cue(2) + 0.6, 1.0);
      // ひこうき（山なりに 2かい とぶ。きしゅは すすむ 向き）
      const u = prog(t, cue(2) - 0.2, 8.5), PH = 150, px = lerp(-220, 2140, u), py = 440 - PH * (0.5 - 0.5 * Math.cos(u * Math.PI * 4));
      const dpx = 2360, dpy = -PH * 0.5 * Math.PI * 4 * Math.sin(u * Math.PI * 4), pa = Math.atan2(dpy, dpx) * 180 / Math.PI;
      if (u > 0 && u < 1) {
        for (let k = 1; k < 22; k++) { const uu = u - k * 0.012; if (uu < 0) break; b += `<circle cx="${lerp(-220, 2140, uu).toFixed(1)}" cy="${(440 - PH * (0.5 - 0.5 * Math.cos(uu * Math.PI * 4))).toFixed(1)}" r="5" fill="#8fa3b5" opacity="${(0.6 * (1 - k / 22)).toFixed(2)}"/>`; }
        b += g(plane(), { x: px, y: py, r: pa, s: 0.9 });
      }
      for (let i = 0; i < 11; i++) {
        const x = 310 + i * 130, k = fl * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.9)), y = 650 - fl * 36 - k * 34, r = Math.sin(t * 0.9 + i * 2.4) * 14 * fl;
        b += pop(g(person(t, { r: 32, hair: 'short', hairCol: ['#3a2a22', '#6b4a2f', '#8a6a44', '#2b2b2b'][i % 4], shirt: ['#5f9e86', '#e0a23c', '#7fa3c9', '#c98a80'][i % 4], seed: i * 1.7, eyes: fl > 0.5 ? 'smile' : 'open' }), { r }), t, cue(1) + 1.0 + i * 0.14, x, y);
      }
      b += lab(960, 800, 'うちゅうの けんきゅうに きょうりょく', win(t, cue(1) + 3.0, cue(2) + 2.4, 0.4), { col: C.blueUi, size: 42 });
      b += burst(200, 468, 'ふわり', t, cue(2) + 1.2, { col: C.blueUi, size: 50, end: cueE(2) + 0.2 });
      b += lab(960, 800, 'ふわりと うく ひこうきでも よわなかった', prog(t, cue(2) + 2.8, 0.4), { col: C.accent, size: 42 });
      out += g(b, { o: B });
    }
    out += topBadge();
    return out;
  },
});

// 8. 年れい：2さいより 小さい 子は ふつう よわない。小学生の ころが いちばん。大きく なると へる
const AGE_PTS = [[0, 0.02], [2, 0.04], [4, 0.3], [7, 0.84], [9.5, 1], [12, 0.88], [15, 0.64], [18, 0.5], [22, 0.42], [26, 0.38]];
function ageV(a) {
  for (let i = 0; i < AGE_PTS.length - 1; i++) { const [a0, v0] = AGE_PTS[i], [a1, v1] = AGE_PTS[i + 1]; if (a <= a1) { const k = clamp((a - a0) / (a1 - a0)), e = 0.5 - 0.5 * Math.cos(Math.PI * k); return lerp(v0, v1, e); } }
  return AGE_PTS[AGE_PTS.length - 1][1];
}
SCENES.push({
  id: 'age',
  draw(t) {
    let out = paperBg() + topBadge();
    const X0 = 330, Y0 = 760, W = 1300, H = 330, ax = a => X0 + a / 26 * W, ay = a => Y0 - ageV(a) * H;
    out += lab(1010, 150, 'のりものよいの しやすさ', prog(t, 0.3, 0.4), { col: MS.sickDk, size: 46 });
    // じく
    out += `<rect x="${ax(0)}" y="${Y0 - H - 40}" width="${ax(2) - ax(0)}" height="${H + 40}" fill="${C.accentSoft}" opacity="${0.9 * prog(t, cue(0) + 0.3, 0.4)}"/>`;
    out += `<rect x="${ax(7)}" y="${Y0 - H - 40}" width="${ax(12) - ax(7)}" height="${H + 40}" fill="#f3ecc8" opacity="${0.9 * prog(t, cue(1) + 0.3, 0.4)}"/>`;
    out += arrow2(X0, Y0, X0 + W + 60, Y0, C.ink, 7) + arrow2(X0, Y0, X0, Y0 - H - 70, C.ink, 7);
    out += text(X0 - 30, Y0 - H - 20, 'しやすい', { size: 32, w: 900, fill: C.muted, anchor: 'end' }) + text(X0 + W + 60, Y0 + 50, 'とし', { size: 34, w: 900, fill: C.muted });
    [[0, '0さい', 0], [2, '2さい', 0], [9.5, '7〜12さい', 1], [24, 'おとな', 1]].forEach(([a, s, k]) => { out += g(`<line x1="${ax(a)}" y1="${Y0 - 10}" x2="${ax(a)}" y2="${Y0 + 10}" stroke="${C.ink}" stroke-width="5"/>` + text(ax(a) + (a === 0 ? -14 : a === 2 ? 22 : 0), Y0 + 50, s, { size: 36, w: 900 }), { o: k ? prog(t, cue(1) + 0.4, 0.4) : prog(t, cue(0) + 0.3, 0.4) }); });
    // 線
    const A = t < cue(1) ? lerp(0, 2.6, eo(prog(t, cue(0) + 0.6, 1.6))) : lerp(2.6, 26, eio(prog(t, cue(1) + 0.3, 4.6)));
    let d = '';
    for (let a = 0; a <= A + 0.001; a += 0.25) d += (d ? ' L ' : 'M ') + ax(a).toFixed(1) + ' ' + ay(a).toFixed(1);
    if (d) out += `<path d="${d}" fill="none" stroke="${MS.sickDk}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${ax(A).toFixed(1)}" cy="${ay(A).toFixed(1)}" r="14" fill="${MS.sickDk}"/>`;
    // あかちゃん
    out += pop(pface(t, { r: 56, hair: 'baby', eyes: 'smile', mouth: 'open' }), t, cue(0) + 0.5, ax(1) + 6, 620);
    out += tag(ax(1) + 40, 578, 560, 232, '2さいより ちいさい こは、ふつう よわない', prog(t, cue(0) + 1.6, 0.4), { col: C.accent, size: 36 });
    // 小学生
    out += pop(person(t, { r: 46, hair: 'bob', sick: 0.9, shirt: '#e0715f', seed: 2 }), t, cue(1) + 1.6, ax(9.5), 312);
    out += lab(1250, 304, 'しょうがくせいの ころが いちばん', prog(t, cue(1) + 2.0, 0.4), { col: MS.sickDk, size: 38 });
    // おとな
    out += pop(person(t, { r: 50, hair: 'short', shirt: '#7fa3c9', seed: 4 }), t, cue(1) + 4.4, ax(23), 486);
    out += lab(1500, 390, 'おおきく なると へる', prog(t, cue(1) + 4.8, 0.4), { col: C.blueUi, size: 40 });
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['みみの おく「ゆれてる」', MS.canalDk], ['め「とまってる」', MS.eyeC], ['のうが とまどう', MS.brainDk]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const qIcon = `<circle r="24" fill="${C.ochre}"/>` + text(0, 2, '？', { size: 30, w: 900, fill: '#fff', ls: 0 });
      const items = [
        [okIcon(), 'まえの まどから、とおくの やまや たてものを さがす', C.ink, cue(1)],
        [qIcon, 'まがる とき・とまる とき、けしきは どう うごく？', C.ink, cue(2)],
        [warnIcon(0.5), 'シートベルトは しめた まま', C.red, cue(3)],
        [warnIcon(0.5), 'まどから かおや てを ださない', C.red, cue(3) + 2.6],
        [warnIcon(0.5), 'わざと ほんや がめんを みて、ためさない', C.red, cue(4)],
        [warnIcon(0.5), 'きもちが わるく なったら、はやめに おとなに いう', C.red, cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 296 + i * 88); });
      // 絵
      const PX = 1590, PYc = 490;
      let p = card(540, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      // ① 前の まどから とおくの 山や 建物を さがす
      const p1 = ph(cue(1) - 0.2, cue(3) - 0.1);
      if (p1 > 0) {
        let q = `<clipPath id="lkw"><rect x="-230" y="-240" width="460" height="330" rx="40"/></clipPath><g clip-path="url(#lkw)"><rect x="-230" y="-240" width="460" height="330" fill="${MS.sky}"/>`;
        q += cloud(-120, -170, 0.3) + `<path d="M -230 -10 L -150 -100 L -70 -20 L 20 -140 L 130 -30 L 230 -80 L 230 10 L -230 10 Z" fill="${MS.hill}"/>`;
        q += `<rect x="128" y="-62" width="34" height="70" fill="#d9d2c2"/><rect x="166" y="-38" width="30" height="46" fill="#c9c2b0"/><rect x="136" y="-52" width="8" height="8" fill="#fff"/><rect x="148" y="-52" width="8" height="8" fill="#fff"/><rect x="136" y="-36" width="8" height="8" fill="#fff"/><rect x="148" y="-36" width="8" height="8" fill="#fff"/>`;
        q += `<rect x="-230" y="4" width="460" height="90" fill="${MS.hill2}"/><path d="M -24 4 L 16 4 L 170 94 L -200 94 Z" fill="${MS.road}"/><path d="M -4 14 L -6 30 M -10 44 L -16 70" stroke="${MS.roadLn}" stroke-width="6" stroke-linecap="round"/></g>`;
        q += `<rect x="-230" y="-240" width="460" height="330" rx="40" fill="none" stroke="${MS.carDk}" stroke-width="16"/><path d="M -252 96 Q 0 56 252 96 L 252 150 Q 0 130 -252 150 Z" fill="#4a5560"/>`;
        const rk = prog(t, cue(1) + 2.2, 0.4);
        q += g(`<circle r="${58 + Math.sin(t * 4) * 4}" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="14 10"/>`, { x: 20, y: -110, o: rk });
        q += g(`<circle r="${46 + Math.sin(t * 4 + 1) * 4}" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="14 10"/>`, { x: 160, y: -30, o: prog(t, cue(1) + 3.6, 0.4) });
        const q2 = prog(t, cue(2) + 0.2, 0.3);
        q += g(cap('とおくの やまや たてもの'), { o: 1 - q2 }) + g(cap('どう うごいて みえるかな？', C.ochre), { o: q2 });
        q += pop(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, cue(2) + 0.5, -130, -150);
        p += g(q, { o: p1 });
      }
      // ② シートベルトは しめた まま
      const p2 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p2 > 0) {
        let q = `<rect x="-120" y="-190" width="240" height="370" rx="40" fill="${MS.seat}"/><rect x="-70" y="-236" width="140" height="80" rx="26" fill="${MS.seat}"/>`;
        q += g(person(t, { r: 74, hair: 'bob', shirt: '#e0715f', eyes: 'smile', seed: 1 }), { x: 0, y: -70 });
        q += `<path d="M -66 -12 L 70 130" stroke="#3a3f44" stroke-width="20" stroke-linecap="round"/><path d="M -70 124 L 70 124" stroke="#3a3f44" stroke-width="20" stroke-linecap="round"/><rect x="50" y="108" width="38" height="34" rx="7" fill="#c9ced3" stroke="#3a3f44" stroke-width="5"/>`;
        q += pop(g(okIcon(), { s: 1.8 }), t, cue(3) + 0.8, 170, -180);
        q += cap('シートベルトは しめた まま', C.red);
        p += g(q, { o: p2 });
      }
      // ③ わざと ためさない
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        let q = g(bookIcon(1.5), { x: -110, y: -60, r: -8 });
        q += g(`<rect x="-74" y="-100" width="148" height="200" rx="18" fill="#3a3f44"/><rect x="-62" y="-84" width="124" height="160" rx="6" fill="#bfe0f2"/><circle cx="0" cy="88" r="6" fill="#8d97a0"/><path d="M -30 -20 L 20 0 L -30 20 Z" fill="#fff"/>`, { x: 130, y: -50, r: 8, s: 0.9 });
        q += g(cross(0, 0, 1.7), { x: 0, y: -50, o: prog(t, cue(4) + 1.2, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(4) + 1.2, 0.3))) });
        q += cap('わざと ためさない', C.red);
        p += g(q, { o: p3 });
      }
      // ④ はやめに 大人に 言う
      const p4 = prog(t, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        let q = g(person(t, { r: 58, hair: 'bob', sick: 0.9, shirt: '#e0715f', eyes: 'open', mouth: 'o', look: [8, -6], seed: 1 }), { x: -130, y: -20 });
        q += g(person(t, { r: 70, hair: 'short', glasses: true, shirt: '#7fa3c9', eyes: 'open', mouth: 'smile', look: [-8, 6], seed: 2.3 }), { x: 120, y: -80 });
        q += [-18, 0, 18].map((a, i) => `<line x1="-62" y1="${-6 + a * 0.4}" x2="${-30 + Math.sin(t * 6 + i) * 4}" y2="${-22 + a * 1.4}" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round" transform="rotate(-8 -62 -6)"/>`).join('');
        q += pop(g(okIcon(), { s: 1.8 }), t, cue(5) + 2.2, 190, -210);
        q += cap('はやめに おとなに いう', C.accent);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして のりものよいに なるの？」へ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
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
