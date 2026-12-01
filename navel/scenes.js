// みのまわり図鑑 動画「おへそは、なんの ために あるの？」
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
const TOPIC = 'おへそ';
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
// みのまわり図鑑 動画「おへそは、なんの ために あるの？」（おへそ）
// 出どころ：everyday-trivia trivia/navel-umbilical-cord.md（絵の見本：assets/figures-navel.js、メモ：ideas/notes/navel.md）
// 色の約束：さんその多い血＝あか、さんその減った血＝むらさき、さんそ・えいよう＝きいろの つぶ、いらなくなったもの＝ちゃいろの つぶ、
//           へその緒＝うすい水色（中に赤とむらさきの線）、羊水＝水色

// ---------- おへその道具 ----------
const NV = {
  red: '#e25a4b', redDk: '#b53a2c', redLt: '#fbd5cf',
  pur: '#8d7fd6', purDk: '#5f4fb0', purLt: '#e2ddf7',
  yel: '#f6c52f', yelDk: '#a97a08',
  brn: '#a9794c', brnDk: '#74502e',
  cord: '#e3eff5', cordLn: '#7fa3b5', jelly: '#f7fbfd',
  water: '#c6e7f3', waterDk: '#9fd0e2', womb: '#f4bcc5', wombDk: '#dd8e9c',
  skin: '#f6d6bd', skinSh: '#ecc0a2', skinLn: '#c99576', cheek: '#f2a99a', line: '#3a2a22',
  navel: '#e3b193', navelDk: '#b87f5f',
  plac: '#d9685c', placDk: '#a8433a', placLt: '#eba79d',
  air: '#7cc3ee', airDk: '#2f86c8', lung: '#f59aa8', lungDk: '#d76a7c',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
// 白いラベル（まん中が x, y）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// つぶ（きいろ＝さんそ・えいよう、ちゃいろ＝いらなくなったもの）
const dot = (x, y, r = 10, o = 1, col = NV.yel, ln = NV.yelDk) => o <= 0.01 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${col}" stroke="${ln}" stroke-width="${Math.max(2, r * 0.24)}" opacity="${clamp(o)}"/>`;
// ベジェ曲線の道（[[p0, p1, p2, p3], ...]）
const bz = (p, k) => { const m = 1 - k; return [0, 1].map(i => m * m * m * p[0][i] + 3 * m * m * k * p[1][i] + 3 * m * k * k * p[2][i] + k * k * k * p[3][i]); };
const segD = segs => `M ${segs[0][0][0].toFixed(1)} ${segs[0][0][1].toFixed(1)} ` + segs.map(s => `C ${s[1][0]} ${s[1][1]} ${s[2][0]} ${s[2][1]} ${s[3][0]} ${s[3][1]}`).join(' ');
const segPt = (segs, k) => { const f = clamp(k) * segs.length, i = Math.min(segs.length - 1, Math.floor(f)); return bz(segs[i], f - i); };
// へその緒：水色の くだの 中に、赤と むらさきの 血の道が ねじれて 見える。
//   道は「赤ちゃんの へそ → 胎盤」の向きに書く。赤（さんその多い血）は 赤ちゃんへ、むらさきは 胎盤へ 流れる。
//   flow: 流れの速さ（0 で止まる）。gray: 0〜1（いらなくなって 色が ぬける）
const cordTube = (d, w, t, { flow = 1, gray = 0, o = 1 } = {}) => {
  const c1 = mix(NV.red, '#b9b6b0', gray), c2 = mix(NV.pur, '#a9a8b0', gray), body = mix(NV.cord, '#e9e6de', gray), ln = mix(NV.cordLn, '#9c9a92', gray);
  const off = t * 46 * flow, da = `${(w * 0.9).toFixed(1)} ${(w * 1.1).toFixed(1)}`;
  return `<g opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${ln}" stroke-width="${w + 9}"/><path d="${d}" stroke="${body}" stroke-width="${w}"/>` +
    `<path d="${d}" stroke="${c1}" stroke-width="${w * 0.26}" stroke-dasharray="${da}" stroke-dashoffset="${off.toFixed(1)}"/>` +
    `<path d="${d}" stroke="${c2}" stroke-width="${w * 0.2}" stroke-dasharray="${da}" stroke-dashoffset="${(-off + w).toFixed(1)}"/></g>`;
};
// おへそ（アップ）。kind: 'in' くぼみ / 'out' でっぱり / 'round' まるい / 'tall' たてなが
const navelMark = (x, y, r, kind = 'in', { fresh = 0 } = {}) => {
  const sw = Math.max(3, r * 0.14), ln = `stroke="${NV.skinLn}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`;
  if (kind === 'out') return `<circle cx="${x}" cy="${y}" r="${r}" fill="${NV.skin}" ${ln}/><path d="M ${x - r * 0.5} ${y + r * 0.05} Q ${x} ${y - r * 0.7} ${x + r * 0.5} ${y + r * 0.05}" fill="none" ${ln}/><ellipse cx="${x - r * 0.34}" cy="${y - r * 0.42}" rx="${r * 0.22}" ry="${r * 0.13}" fill="#fff" opacity="0.75"/>`;
  const [rx, ry] = kind === 'tall' ? [r * 0.42, r * 1.2] : kind === 'round' ? [r * 0.95, r * 0.95] : [r, r * 0.74];
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${mix(NV.navel, '#f0a79b', fresh)}" ${ln}/><path d="M ${x - rx * 0.6} ${y - ry * 0.12} Q ${x} ${y + ry * 0.8} ${x + rx * 0.6} ${y - ry * 0.12}" fill="none" stroke="${NV.navelDk}" stroke-width="${sw}" stroke-linecap="round"/>`;
};
// まるく切りとった おなか（まん中に おへそ）。id は clipPath の名前
const tummy = (id, r, { navel = 'in', nr = null, fresh = 0, hide = false } = {}) =>
  `<clipPath id="${id}"><circle r="${r}"/></clipPath><g clip-path="url(#${id})"><rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" fill="${NV.skin}"/>` +
  `<ellipse cx="${-r * 1.18}" cy="0" rx="${r * 0.5}" ry="${r * 1.3}" fill="${NV.skinSh}" opacity="0.55"/><ellipse cx="${r * 1.18}" cy="0" rx="${r * 0.5}" ry="${r * 1.3}" fill="${NV.skinSh}" opacity="0.55"/>` +
  `<ellipse cx="${-r * 0.2}" cy="${-r * 0.5}" rx="${r * 0.42}" ry="${r * 0.2}" fill="#fff" opacity="0.28"/></g>` + (hide ? '' : navelMark(0, 0, nr || r * 0.13, navel, { fresh }));

// おなかの中の赤ちゃん（右を向いて まるくなる）。まん中が (0,0)。へそは FN
const FN = [66, 24];
function fetus(t) {
  const sw = 5, L = `stroke="${NV.skinLn}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
  const limb = (d, w) => `<path d="${d}" fill="none" stroke="${NV.skinLn}" stroke-width="${w + sw * 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${NV.skin}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let o = `<ellipse cx="-6" cy="30" rx="74" ry="98" transform="rotate(-16 -6 30)" fill="${NV.skin}" ${L}/>`;
  o += limb('M -10 110 C 44 142 100 130 104 96 C 112 126 96 150 62 152', 38);
  o += `<circle cx="36" cy="-92" r="72" fill="${NV.skin}" ${L}/>`;
  o += limb('M 2 -14 Q 38 8 64 -26', 27);
  o += `<path d="M 54 -100 Q 66 -90 78 -100" fill="none" stroke="${NV.line}" stroke-width="5" stroke-linecap="round"/>`;
  o += `<circle cx="72" cy="-72" r="12" fill="${NV.cheek}" opacity="0.8"/>`;
  o += `<path d="M 88 -66 Q 94 -60 100 -66" fill="none" stroke="${NV.line}" stroke-width="4.5" stroke-linecap="round"/>`;
  o += `<path d="M 14 -158 Q 30 -182 42 -162" fill="none" stroke="#7a5236" stroke-width="6" stroke-linecap="round"/>`;
  o += `<circle cx="${FN[0]}" cy="${FN[1]}" r="7" fill="${NV.navelDk}"/>`;
  return o;
}
// 胎盤（こぶのある まるい 板）。まん中が (0,0)、長いほうが 横
const placentaDisc = (rx = 150, ry = 52) => {
  let o = `<ellipse rx="${rx}" ry="${ry}" fill="${NV.plac}" stroke="${NV.placDk}" stroke-width="6"/>`;
  for (let i = 0; i < 7; i++) o += `<ellipse cx="${(-0.78 + i * 0.26) * rx}" cy="${(i % 2 ? 0.2 : -0.22) * ry}" rx="${rx * 0.13}" ry="${ry * 0.3}" fill="${NV.placLt}" opacity="0.6"/>`;
  return o;
};
// お母さんの おなかの中（まん中が WB.cx, WB.cy）。赤ちゃん・へその緒・胎盤
const WB = { cx: 760, cy: 480, rx: 500, ry: 350, fx: 800, fy: 500, fs: 1.5, px: 452, py: 292 };
function wombCord(t) {
  const by = Math.sin(t * 1.2) * 7, n = [WB.fx + FN[0] * WB.fs, WB.fy + FN[1] * WB.fs + by];
  return [[n, [1040, 530], [1110, 690], [980, 745]], [[980, 745], [880, 778], [700, 760], [610, 640]], [[610, 640], [540, 545], [550, 420], [505, 335]]];
}
function wombView(t, { cordGlow = 0 } = {}) {
  const by = Math.sin(t * 1.2) * 7, segs = wombCord(t), d = segD(segs);
  let o = `<ellipse cx="${WB.cx}" cy="${WB.cy}" rx="${WB.rx}" ry="${WB.ry}" fill="${NV.womb}" stroke="${NV.wombDk}" stroke-width="8"/>`;
  o += `<ellipse cx="${WB.cx}" cy="${WB.cy}" rx="${WB.rx - 40}" ry="${WB.ry - 40}" fill="${NV.water}" stroke="${NV.waterDk}" stroke-width="5"/>`;
  o += `<ellipse cx="${WB.cx + 150}" cy="${WB.cy - 190}" rx="170" ry="34" fill="#fff" opacity="0.3"/>`;
  for (let i = 0; i < 12; i++) {
    const x = 400 + rnd(i, 21) * 720, y = 760 - ((t * 16 + rnd(i, 22) * 560) % 560), r = 5 + rnd(i, 23) * 7;
    if (Math.pow((x - WB.cx) / (WB.rx - 70), 2) + Math.pow((y - WB.cy) / (WB.ry - 70), 2) < 1) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" opacity="0.55"/>`;
  }
  o += `<g transform="translate(${WB.px} ${WB.py}) rotate(-36)">${placentaDisc()}</g>`;
  if (cordGlow > 0) o += `<path d="${d}" fill="none" stroke="#fff3a8" stroke-width="70" stroke-linecap="round" opacity="${0.8 * cordGlow}" filter="url(#soft)"/>`;
  o += cordTube(d, 28, t);
  o += g(fetus(t), { x: WB.fx, y: WB.fy + by, s: WB.fs });
  o += `<circle cx="${segs[0][0][0].toFixed(1)}" cy="${segs[0][0][1].toFixed(1)}" r="17" fill="${NV.cord}" stroke="${NV.cordLn}" stroke-width="5"/>`;
  return o;
}
// 生まれた赤ちゃん（前向き）。まん中が (0,0)、へそは (0, NBN)。
//   cry: 泣いている（口をあける）、lung: 0〜1（肺の ふくらみ）、showLung: 0〜1（肺を 見せる）、stump: へその緒の ねもとを かく
const NBN = 78;
function newborn(t, { cry = 0, lung = 0, showLung = 0, o2 = 0 } = {}) {
  const sw = 5, L = `stroke="${NV.skinLn}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
  const limb = (d, w) => `<path d="${d}" fill="none" stroke="${NV.skinLn}" stroke-width="${w + sw * 2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${NV.skin}" stroke-width="${w}" stroke-linecap="round"/>`;
  const wg = cry ? Math.sin(t * 13) * 5 * cry : Math.sin(t * 2) * 1.5;
  let o = limb(`M -52 150 Q -112 186 -98 ${232 + wg}`, 46) + limb(`M 52 150 Q 112 186 98 ${232 - wg}`, 46);
  o += limb(`M -84 -28 Q -150 -44 -150 ${-108 + wg}`, 40) + limb(`M 84 -28 Q 150 -44 150 ${-108 - wg}`, 40);
  o += `<rect x="-104" y="-74" width="208" height="256" rx="96" fill="${NV.skin}" ${L}/>`;
  o += `<path d="M -101 110 Q 0 134 101 110 L 93 150 Q 62 196 0 198 Q -62 196 -93 150 Z" fill="#fff" stroke="#c3ced4" stroke-width="5" stroke-linejoin="round"/>`;
  if (showLung > 0) {
    const k = lerp(0.56, 1, lung), col = mix('#e48a98', NV.lung, lung);
    let lg = '';
    [-1, 1].forEach(sd => {
      lg += `<g transform="translate(${sd * 42} -4) scale(${k})"><path d="M ${-sd * 14} -52 Q ${sd * 34} -58 ${sd * 38} 0 Q ${sd * 40} 46 ${sd * 6} 50 Q ${-sd * 16} 50 ${-sd * 14} 24 Z" fill="${col}" stroke="${NV.lungDk}" stroke-width="${5 / k}" stroke-linejoin="round"/></g>`;
    });
    lg += `<path d="M 0 -74 L 0 -44 M 0 -44 Q -14 -36 -26 -30 M 0 -44 Q 14 -36 26 -30" fill="none" stroke="${NV.lungDk}" stroke-width="7" stroke-linecap="round"/>`;
    if (o2 > 0) for (let i = 0; i < 8; i++) {
      const sd = i % 2 ? 1 : -1, f = (t * 0.5 + i / 8) % 1, a = rnd(i, 41) * Math.PI * 2;
      lg += dot(sd * 42 + Math.cos(a) * 14 + sd * f * 34, -6 + Math.sin(a) * 22 + f * (i % 3 - 1) * 46, 7, o2 * Math.sin(f * Math.PI));
    }
    o += `<g opacity="${showLung}">${lg}</g>`;
  }
  // 頭
  o += `<circle cx="0" cy="-160" r="104" fill="${NV.skin}" ${L}/>`;
  o += `<path d="M -16 -262 Q 4 -292 22 -264 Q 30 -284 44 -258" fill="none" stroke="#7a5236" stroke-width="8" stroke-linecap="round"/>`;
  o += `<circle cx="-62" cy="-128" r="16" fill="${NV.cheek}" opacity="0.8"/><circle cx="62" cy="-128" r="16" fill="${NV.cheek}" opacity="0.8"/>`;
  if (cry > 0.5) {
    o += `<path d="M -52 -176 L -30 -164 L -52 -152 M 52 -176 L 30 -164 L 52 -152" fill="none" stroke="${NV.line}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += `<ellipse cx="0" cy="-116" rx="${24 + wg * 0.6}" ry="${28 - wg * 0.6}" fill="#8e3b33"/><ellipse cx="0" cy="-102" rx="13" ry="9" fill="#e88a7c"/>`;
  } else {
    o += `<path d="M -52 -164 Q -40 -152 -28 -164 M 28 -164 Q 40 -152 52 -164" fill="none" stroke="${NV.line}" stroke-width="7" stroke-linecap="round"/>`;
    o += `<path d="M -16 -118 Q 0 -104 16 -118" fill="none" stroke="${NV.line}" stroke-width="7" stroke-linecap="round"/>`;
  }
  return o;
}
// はさみ（刃が下。かなめが (0,0)）。open: 0 とじる 〜 1 ひらく
const scissors = open => [-1, 1].map(sd => `<g transform="rotate(${sd * (5 + open * 17)})"><path d="M -9 -6 L 0 132 L 11 -6 Z" fill="#d5dde1" stroke="#7b8a92" stroke-width="4" stroke-linejoin="round"/><path d="M 0 0 L ${sd * 10} -58" stroke="#7b8a92" stroke-width="11" stroke-linecap="round"/><ellipse cx="${sd * 22}" cy="-92" rx="25" ry="33" fill="none" stroke="${C.redUi}" stroke-width="12"/></g>`).join('') + `<circle r="8" fill="#5f6d74"/>`;
// クランプ（へその緒を はさむ 道具）。まん中が (0,0)
const clampPin = () => `<rect x="-20" y="-66" width="40" height="132" rx="13" fill="${C.yellow}" stroke="#a97a08" stroke-width="5"/><rect x="-27" y="-13" width="54" height="26" rx="9" fill="#ffe59a" stroke="#a97a08" stroke-width="4"/>`;

// 1. つかみ：おふろで 見ると、おなかの まん中に 小さな くぼみ
const FOAM = Array.from({ length: 34 }, (_, i) => [140 + (i % 17) * 53 + rnd(i, 31) * 22, (i < 17 ? 596 : 640) + rnd(i, 32) * 22, 32 + rnd(i, 33) * 22]);
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eaf6f8"/>`;
    for (let x = 80; x <= 1920; x += 160) out += `<line x1="${x}" y1="0" x2="${x}" y2="826" stroke="#d5e9ee" stroke-width="5"/>`;
    for (let y = 26; y <= 826; y += 160) out += `<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="#d5e9ee" stroke-width="5"/>`;
    out += `<rect x="0" y="826" width="1920" height="254" fill="#cfe4ea"/>` + topBadge();
    // ゆげ
    for (let i = 0; i < 5; i++) {
      const f = (t * 0.16 + i / 5) % 1, x = 190 + i * 185 + Math.sin(t * 0.9 + i * 2) * 26;
      out += `<path d="M ${x} ${560 - f * 330} q 26 -34 0 -68 t 0 -68" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity="${0.6 * Math.sin(f * Math.PI)}"/>`;
    }
    out += `<rect x="130" y="596" width="880" height="80" fill="#bfe3ee"/>`;
    // 子どもたち（おふろの中。かたから下は あわで かくれる）
    out += kidShow('B', t, 690, 752, { s: 0.8, start: 0.5, n: 1, enter: 'rise', bubble: false, look: [-4, 6] });
    out += kidShow('S', t, 410, 790, { s: 0.8, start: 0.2, n: 0, enter: 'rise', look: [4, 6] });
    // あひる
    const dy = Math.sin(t * 2.1) * 5;
    out += `<g transform="translate(900 ${590 + dy}) rotate(${Math.sin(t * 1.6) * 5})"><ellipse cx="0" cy="0" rx="46" ry="30" fill="#ffd84a" stroke="#d9a514" stroke-width="5"/><circle cx="30" cy="-36" r="26" fill="#ffd84a" stroke="#d9a514" stroke-width="5"/><path d="M 52 -38 L 76 -32 L 52 -24 Z" fill="#f08a24"/><circle cx="36" cy="-42" r="5" fill="${NV.line}"/><path d="M -30 -4 Q -8 -22 12 -2" fill="none" stroke="#d9a514" stroke-width="5" stroke-linecap="round"/></g>`;
    // あわ と ゆぶね
    out += FOAM.map(([x, y, r], i) => `<circle cx="${x.toFixed(1)}" cy="${(y + Math.sin(t * 1.4 + i) * 2.5).toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" stroke="#d7e9ef" stroke-width="4"/>`).join('');
    out += `<path d="M 104 652 L 1036 652 L 1004 902 Q 1000 934 964 934 L 176 934 Q 140 934 136 902 Z" fill="#fff" stroke="#b9d3dc" stroke-width="8" stroke-linejoin="round"/>`;
    out += `<rect x="80" y="632" width="980" height="44" rx="22" fill="#fff" stroke="#b9d3dc" stroke-width="8"/>`;
    out += FOAM.slice(17).filter((_, i) => i % 3 === 0).map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${(y - 4).toFixed(1)}" r="${(r * 0.7).toFixed(1)}" fill="#fff" stroke="#d7e9ef" stroke-width="4"/>`).join('');
    // ルーペで 見た おなか
    const ZX = 1450, ZY = 430, ZR = 250, zk = prog(t, cue(0) + 0.9, 0.5);
    if (zk > 0) {
      let z = `<rect x="-22" y="${ZR + 2}" width="44" height="170" rx="22" fill="${C.ochre}" transform="rotate(-42)"/>`;
      z += tummy('hkz', ZR) + `<circle r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><path d="M ${-ZR * 0.6} ${-ZR * 0.62} A ${ZR * 0.86} ${ZR * 0.86} 0 0 1 ${-ZR * 0.1} ${-ZR * 0.86}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.85"/>`;
      const pk = prog(t, cue(0) + 3.4, 0.4) * (1 - prog(t, cue(2) - 0.3, 0.3));
      if (pk > 0) z += g(`<circle r="${62 + Math.sin(t * 5) * 5}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: pk });
      out += g(z, { x: ZX, y: ZY, s: Math.max(back(zk), 0.001), o: zk });
      out += lab(ZX, 118, 'おなかの まんなか', win(t, cue(0) + 1.8, cue(3) + 0.2, 0.3), { size: 44 });
      out += tag(ZX + 44, ZY + 44, ZX + 30, ZY + 160, 'ちいさな くぼみ', win(t, cue(0) + 3.6, cue(2) - 0.1, 0.3), { size: 44 });
      out += pop(badge('おへそ', { fill: C.accent, size: 64, pad: 44 }), t, cue(2), ZX, ZY + 150);
    }
    // なんの ため？
    out += pop(text(0, 0, '？', { size: 210, w: 900, fill: '#fff', extra: `stroke="${C.blueUi}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.5, 1100, 250);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="136" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.redUi}">おへそ</tspan>は、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なんの ために あるの？</text>`, { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(tummy('hkt', 90) + `<circle r="90" fill="none" stroke="${NV.skinLn}" stroke-width="6"/>`), t, t0 + 1.8, 960, 820);
    }
    return out;
  },
});

// 2. 予想（正解は 3番）
const OPTS = [['①', 'おなかの くうきを ぬいて いる'], ['②', 'おなかを あたためて いる'], ['③', 'いまは、ほとんど なにも して いない']];
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'いまの おへそは、なにを して いる？', { size: 64, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(tummy('gsz', 96) + `<circle r="96" fill="none" stroke="${NV.skinLn}" stroke-width="6"/>`) + text(128, -76, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1650, 290);
    out += kidShow('B', t, 1730, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 510, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 生まれる前：おなかの中で 水に うかぶ。口で 食べたり 空気を すったりは できない → へその緒
SCENES.push({
  id: 'womb',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const glow = prog(t, cue(2) + 0.3, 0.5) * (0.6 + 0.4 * Math.sin(t * 4));
    out += g(wombView(t, { cordGlow: glow }), { o: prog(t, 0.1, 0.5) });
    const RX = 1590;
    // ① 水に うかぶ
    const a = win(t, cue(0) + 0.5, cue(1) - 0.2, 0.3);
    out += lab(RX, 250, 'おかあさんの おなかの なか', a, { col: '#b04a62', size: fit('おかあさんの おなかの なか', 500, 40, 900) });
    out += tag(1130, 400, RX, 400, 'みずに ういて いる', win(t, cue(0) + 2.8, cue(1) - 0.2, 0.3), { col: NV.airDk, size: 42 });
    // ② 口で 食べる・空気を すう は できない
    const b = win(t, cue(1) - 0.1, cue(2) - 0.2, 0.3);
    if (b > 0) {
      const oni = `<path d="M 0 -46 Q 12 -46 20 -32 L 48 20 Q 56 40 34 42 L -34 42 Q -56 40 -48 20 L -20 -32 Q -12 -46 0 -46 Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="-22" y="8" width="44" height="34" rx="4" fill="#2f3a35"/>`;
      const wind = `<path d="M -50 -22 H 18 q 22 0 22 -18 t -22 -14 M -50 4 H 40 M -50 30 H 14 q 20 0 20 16 t -20 12" fill="none" stroke="${NV.airDk}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
      [[oni, 'くちで たべる', 470, cue(1) + 0.4], [wind, 'くうきを すう', 660, cue(1) + 2.6]].forEach(([ic, s, y, st]) => {
        out += g(pop(card(520, 150) + g(ic, { x: -180 }) + text(-100, 2, s, { size: 46, w: 900, anchor: 'start' }) + pop(cross(0, 0, 0.62), t, st + 0.8, -180, 0), t, st, RX, y), { o: b });
      });
      out += lab(RX, 290, 'みずの なか だから…', b * prog(t, cue(1), 0.3), { col: NV.airDk, size: 42 });
    }
    // ③ へその緒
    const c = prog(t, cue(2) + 0.5, 0.4);
    if (c > 0) {
      const p = segPt(wombCord(t), 0.3);
      out += tag(p[0], p[1], RX - 30, 470, 'へそのお', c, { col: C.redUi, size: 64 });
      out += lab(RX - 30, 600, 'おなかから のびる ひも', prog(t, cue(2) + 2.4, 0.4), { size: 40 });
    }
    return out;
  },
});

// 4. へその緒の先は 胎盤。お母さんの 血から さんそと えいようを もらう。血は まざらない（うすい まくごし）
const VILLI = [-300, 0, 300];
SCENES.push({
  id: 'placenta',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 左：おなかの中（小さく）
    const S = 0.6, OX = 430 - WB.cx * S, OY = 480 - WB.cy * S, W2 = (x, y) => [OX + x * S, OY + y * S];
    const segs = wombCord(t), trav = prog(t, cue(0) + 0.3, 2.2);
    let w = wombView(t);
    if (trav > 0 && trav < 1) { const p = segPt(segs, eio(trav)); w += `<circle cx="${p[0]}" cy="${p[1]}" r="44" fill="#fff3a8" opacity="0.85" filter="url(#soft)"/><circle cx="${p[0]}" cy="${p[1]}" r="16" fill="#fff"/>`; }
    const [px, py] = W2(WB.px, WB.py), pk = prog(t, cue(0) + 2.3, 0.4);
    const PX = 1310, PY = 460, PW = 1040, PH = 620, zk = prog(t, cue(1) - 0.4, 0.5);
    if (zk > 0) out += `<g opacity="${zk * 0.8}" stroke="${NV.placDk}" stroke-width="5" stroke-dasharray="14 12"><line x1="${px + 60}" y1="${py - 50}" x2="${PX - PW / 2}" y2="${PY - PH / 2 + 20}"/><line x1="${px + 70}" y1="${py + 60}" x2="${PX - PW / 2}" y2="${PY + PH / 2 - 20}"/></g>`;
    out += `<g transform="translate(${OX} ${OY}) scale(${S})">${w}</g>`;
    if (pk > 0) {
      out += `<ellipse cx="${px}" cy="${py}" rx="${120 + Math.sin(t * 5) * 6}" ry="${78 + Math.sin(t * 5) * 4}" transform="rotate(-36 ${px} ${py})" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="18 12" opacity="${pk}"/>`;
      out += tag(px - 30, py - 40, 360, 190, 'たいばん', pk, { col: NV.placDk, size: 56 });
    }
    // 右：胎盤の アップ
    if (zk > 0) {
      const flow = prog(t, cue(1) + 0.6, 0.6), mem = prog(t, cue(2) + 0.2, 0.5);
      let p = `<clipPath id="plc"><rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" rx="28"/></clipPath><g clip-path="url(#plc)">`;
      p += `<rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" fill="${NV.redLt}"/><rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="60" fill="${NV.womb}"/><rect x="${-PW / 2}" y="150" width="${PW}" height="${PH / 2 - 150}" fill="${NV.placLt}"/>`;
      // お母さんの 血（まくの 外がわだけを ただよう）
      const GAPS = [-448, -150, 150, 448];
      for (let i = 0; i < 14; i++) {
        const gx = GAPS[i % 4], x = gx + Math.sin(t * 0.7 + i * 1.9) * 22, y = -90 + ((i * 97) % 200) - 60 + Math.sin(t * 0.9 + i) * 34;
        p += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="${NV.red}" stroke="${NV.redDk}" stroke-width="4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${NV.redDk}" opacity="0.35"/>`;
      }
      // 赤ちゃんの がわ：ゆびの ような でっぱり（じゅうもう）と、その中の 血の道
      VILLI.forEach(x => {
        p += `<path d="M ${x - 74} 320 L ${x - 74} -92 Q ${x - 74} -166 ${x} -166 Q ${x + 74} -166 ${x + 74} -92 L ${x + 74} 320" fill="#fff4ee" stroke="${mix('#c2566b', '#8a2440', mem)}" stroke-width="${8 + mem * (4 + Math.sin(t * 5) * 2)}" stroke-linejoin="round"/>`;
        p += `<path d="M ${x - 30} 320 L ${x - 30} -84 Q ${x - 30} -122 ${x} -122" fill="none" stroke="${NV.pur}" stroke-width="24" stroke-linecap="round"/>`;
        p += `<path d="M ${x} -122 Q ${x + 30} -122 ${x + 30} -84 L ${x + 30} 320" fill="none" stroke="${NV.red}" stroke-width="24" stroke-linecap="round"/>`;
        p += `<path d="M ${x - 30} 320 L ${x - 30} -84 Q ${x - 30} -122 ${x} -122 Q ${x + 30} -122 ${x + 30} -84 L ${x + 30} 320" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="6 34" stroke-dashoffset="${(-t * 60).toFixed(1)}" stroke-linecap="round" opacity="0.7"/>`;
      });
      // さんそ・えいようの つぶ（きいろ）：まくを 通って、赤ちゃんの 血の道へ
      if (flow > 0) VILLI.forEach((x, v) => {
        for (let j = 0; j < 4; j++) {
          const f = (t * 0.22 + j / 4 + v * 0.13) % 1, y0 = -70 + j * 46;
          const xx = f < 0.45 ? lerp(x + 150, x + 30, eio(f / 0.45)) : x + 30, yy = f < 0.45 ? y0 + Math.sin(f * 20 + j) * 5 : lerp(y0, 330, (f - 0.45) / 0.55);
          p += dot(xx, yy, 13, flow * clamp(f * 12));
        }
      });
      p += '</g>';
      p += `<rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" rx="28" fill="none" stroke="${NV.placDk}" stroke-width="7"/>`;
      p += g(badge('おかあさんの ち', { fill: NV.redDk, size: 36, pad: 26 }), { x: -330, y: -208 });
      p += g(dot(-140, 0, 15) + text(-112, 2, 'さんそ・えいよう', { size: 36, w: 900, anchor: 'start', fill: NV.yelDk }), { x: 330, y: -208, o: flow });
      p += lab(160, 262, 'あかちゃんの ち', prog(t, cue(1) + 2.6, 0.4), { col: NV.purDk, size: 38 });
      if (mem > 0) {
        p += tag(VILLI[1] - 74, 30, -150, 96, 'うすい まく', mem, { col: '#8a2440', size: 40 });
      }
      out += g(p, { x: PX, y: PY, s: lerp(0.9, 1, eo(zk)), o: zk });
      out += pop(badge('ちは まざらない', { fill: '#8a2440', size: 50, pad: 40 }), t, cue(2) + 1.2, PX, 96);
    }
    return out;
  },
});

// 5. へその緒の中：血の通り道が 3本。行き 1本（さんその多い血 → 赤ちゃん）、帰り 2本（いらなくなったもの → 胎盤）。長さ 50〜60センチ
SCENES.push({
  id: 'cord',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const TY = 270, X0 = 300, X1 = 1570, CUTX = 430;
    const rk = prog(t, cue(1) + 0.2, 0.5), pk = prog(t, cue(2) + 0.2, 0.5);
    // 上：へその緒を よこから 見た ところ（左が 赤ちゃん、右が 胎盤）
    let tb = `<rect x="${X0}" y="${TY - 56}" width="${X1 - X0}" height="112" rx="56" fill="${NV.jelly}" stroke="${NV.cordLn}" stroke-width="7"/>`;
    const lane = (y, th, col, o) => `<line x1="${X0 + 40}" y1="${y}" x2="${X1 - 40}" y2="${y}" stroke="${col}" stroke-width="${th}" stroke-linecap="round" opacity="${o}"/>`;
    tb += lane(TY - 26, 30, NV.red, lerp(0.4, 1, rk)) + lane(TY + 14, 17, NV.pur, lerp(0.4, 1, pk)) + lane(TY + 38, 17, NV.pur, lerp(0.4, 1, pk));
    if (rk > 0) {
      tb += `<line x1="${X0 + 40}" y1="${TY - 26}" x2="${X1 - 40}" y2="${TY - 26}" stroke="#fff" stroke-width="8" stroke-dasharray="8 46" stroke-dashoffset="${(t * 90).toFixed(1)}" stroke-linecap="round" opacity="${0.6 * rk}"/>`;
      for (let i = 0; i < 6; i++) { const f = (t * 0.16 + i / 6) % 1; tb += dot(lerp(X1 - 60, X0 + 130, f), TY - 26, 11, rk * Math.sin(f * Math.PI) * 1.6); }
    }
    if (pk > 0) [14, 38].forEach((dy, j) => {
      tb += `<line x1="${X0 + 40}" y1="${TY + dy}" x2="${X1 - 40}" y2="${TY + dy}" stroke="#fff" stroke-width="5" stroke-dasharray="8 46" stroke-dashoffset="${(-t * 90 + j * 20).toFixed(1)}" stroke-linecap="round" opacity="${0.6 * pk}"/>`;
      for (let i = 0; i < 5; i++) { const f = (t * 0.16 + i / 5 + j * 0.1) % 1; tb += dot(lerp(X0 + 130, X1 - 60, f), TY + dy, 7.5, pk * Math.sin(f * Math.PI) * 1.6, NV.brn, NV.brnDk); }
    });
    out += g(tb, { o: prog(t, 0.2, 0.4) });
    out += g(g(fetus(t), { x: 220, y: TY, s: 0.56 }) + ctext(220, 404, 'あかちゃん', { size: 36, w: 900 }), { o: prog(t, 0.2, 0.4) });
    out += g(`<g transform="translate(1670 ${TY}) rotate(90)">${placentaDisc(132, 60)}</g>` + ctext(1670, 440, 'たいばん', { size: 36, w: 900, fill: NV.placDk }), { o: prog(t, 0.2, 0.4) });
    // 流れの向き
    if (rk > 0) out += g(arrow2(1250, TY - 86, 1090, TY - 86, NV.redDk, 9) + text(1270, TY - 84, 'あかちゃんへ', { size: 34, w: 900, anchor: 'start', fill: NV.redDk }), { o: rk * (1 - prog(t, cue(4) - 0.3, 0.3)) });
    if (pk > 0) out += g(arrow2(820, TY + 88, 980, TY + 88, NV.purDk, 9) + text(800, TY + 90, 'たいばんへ', { size: 34, w: 900, anchor: 'end', fill: NV.purDk }), { o: pk * (1 - prog(t, cue(4) - 0.3, 0.3)) });
    // 下：切り口の アップ
    const CX = 430, CY = 630, CR = 160, ck = prog(t, cue(0) + 0.4, 0.5);
    if (ck > 0) {
      out += g(`<ellipse cx="${CUTX}" cy="${TY}" rx="13" ry="62" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="10 8"/><path d="M ${CUTX - 13} ${TY + 40} L ${CX - CR * 0.8} ${CY - CR * 0.6} M ${CUTX + 13} ${TY + 40} L ${CX + CR * 0.8} ${CY - CR * 0.6}" stroke="${C.ink}" stroke-width="4" stroke-dasharray="10 10" opacity="0.6"/>`, { o: ck });
      let c = `<circle r="${CR}" fill="${NV.jelly}" stroke="${NV.cordLn}" stroke-width="12"/>`;
      const ves = [[0, -62, 60, NV.red, NV.redDk, rk], [-68, 62, 36, NV.pur, NV.purDk, pk], [68, 62, 36, NV.pur, NV.purDk, pk]];
      ves.forEach(([x, y, r, col, dk, hl], i) => {
        const k = back(prog(t, cue(0) + 1.0 + i * 0.45, 0.4));
        if (k <= 0) return;
        const pulse = hl > 0 ? 1 + 0.06 * Math.sin(t * 6) * hl : 1;
        if (hl > 0) c += `<circle cx="${x}" cy="${y}" r="${(r + 16) * pulse}" fill="none" stroke="${C.yellow}" stroke-width="9" opacity="${hl * (1 - prog(t, cue(4) - 0.3, 0.3))}"/>`;
        c += `<g transform="translate(${x} ${y}) scale(${k * pulse})"><circle r="${r}" fill="${dk}"/><circle r="${r * 0.7}" fill="${col}"/><ellipse cx="${-r * 0.24}" cy="${-r * 0.26}" rx="${r * 0.2}" ry="${r * 0.12}" fill="#fff" opacity="0.6"/></g>`;
        const no = win(t, cue(0) + 1.4 + i * 0.45, cue(1) - 0.1, 0.25);
        if (no > 0) c += g(text(0, 3, String(i + 1), { size: r * 0.9, w: 900, fill: '#fff' }), { x, y, o: no });
      });
      out += g(c, { x: CX, y: CY, s: Math.max(back(ck), 0.001), o: ck });
      out += g(text(690, 470, 'ちの とおりみち 3ぼん', { size: 50, w: 900, anchor: 'start' }), { o: prog(t, cue(0) + 1.2, 0.4) });
    }
    // 行き 1本・帰り 2本
    const row = (y, o, cols, title, sub, col) => o <= 0 ? '' : g(cols.map((c, i) => `<circle cx="${718 + i * 50}" cy="${y}" r="21" fill="${c}" stroke="${col}" stroke-width="5"/>`).join('') +
      text(718 + cols.length * 50 + 4, y + 2, title, { size: 56, w: 900, anchor: 'start', fill: col }) + text(700, y + 58, sub, { size: 38, w: 700, anchor: 'start' }), { o, x: (1 - eo(o)) * 30 });
    out += row(578, rk, [NV.red], 'いき 1ぽん', 'さんその おおい ちが、あかちゃんへ', NV.redDk);
    out += row(712, pk, [NV.pur, NV.pur], 'かえり 2ほん', 'いらなく なった ものを、たいばんへ', NV.purDk);
    // 長さ
    const lk = prog(t, cue(4) + 0.2, 0.5);
    if (lk > 0) {
      const xa = lerp(935, X0 + 10, eo(lk)), xb = lerp(935, X1 - 10, eo(lk));
      out += g(arrow2(935, 366, xa, 366, C.ink, 8) + arrow2(935, 366, xb, 366, C.ink, 8), { o: lk });
      out += pop(badge('ながさ 50〜60センチ', { fill: C.ochre, size: 46, pad: 36 }), t, cue(4) + 0.9, 935, 366);
    }
    // カメレオン（ルーペで 切り口を のぞく）と おとうと
    out += kidShow('K', t, 128, 800, { s: 0.6, start: cue(0) + 0.9, n: 0, bubble: false });
    out += kidShow('B', t, 1770, 830, { s: 0.56, start: cue(2) + 0.6, n: 1 });
    return out;
  },
});

// 6. 生まれて はじめて 息を すうと、肺が 空気で ふくらむ → 自分の 肺で さんそを もらう → へその緒は もう いらない
SCENES.push({
  id: 'birth',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    out += `<ellipse cx="640" cy="530" rx="470" ry="320" fill="#fdefd3"/><ellipse cx="640" cy="530" rx="470" ry="320" fill="none" stroke="#f3dcae" stroke-width="8" stroke-dasharray="4 26" stroke-linecap="round"/>` + topBadge();
    const BX = 640, BY = 480, BS = 1.25, NY = BY + NBN * BS;
    const BIRTH_CORD = [[[BX, NY], [760, 700], [900, 760], [1110, 732]], [[1110, 732], [1320, 704], [1480, 690], [1680, 750]], [[1680, 750], [1800, 786], [1900, 790], [1990, 790]]];
    const breath = eio(prog(t, cue(0) + 2.3, 1.6)), calm = prog(t, cue(1) - 0.4, 0.3), gray = eo(prog(t, cue(2) + 0.4, 1.4));
    const br2 = calm > 0 ? 0.9 + 0.1 * Math.sin(t * 2.2) : breath;
    out += g(newborn(t, { cry: calm > 0.5 ? 0 : 1, lung: br2, showLung: prog(t, cue(0) + 1.6, 0.5), o2: prog(t, cue(1) + 0.4, 0.5) }), { x: BX, y: BY, s: BS });
    out += `<ellipse cx="${BX}" cy="${NY}" rx="30" ry="24" fill="${NV.skinSh}"/>` + cordTube(segD(BIRTH_CORD), 36, t, { flow: 1 - gray, gray });
    // 空気を すう
    const MY = BY - 116 * BS, ak = win(t, cue(0) + 1.9, cue(1) - 0.3, 0.3);
    if (ak > 0) {
      for (let i = 0; i < 3; i++) {
        const f = (t * 0.7 + i / 3) % 1, x = lerp(1010, BX + 46, eo(f)), y = MY - 60 + i * 60 - (i - 1) * 50 * eo(f);
        out += `<path d="M ${x + 90} ${y} Q ${x + 45} ${y - 14} ${x} ${y}" fill="none" stroke="${NV.air}" stroke-width="14" stroke-linecap="round" opacity="${ak * Math.sin(f * Math.PI)}"/>`;
      }
      out += g(text(0, 0, 'すーっ', { size: 64, w: 900, fill: NV.airDk }), { x: 1010, y: MY - 130, o: ak });
    }
    out += pop(badge('はじめての いき', { fill: NV.airDk, size: 50, pad: 40 }), t, cue(0) + 1.5, 1390, 200, { end: cue(2) - 0.2 });
    out += tag(BX + 50 * BS, BY - 4 * BS, 1010, 540, 'はい', win(t, cue(0) + 3.0, cue(2) - 0.2, 0.3), { col: NV.lungDk, size: 54 });
    out += lab(1390, 330, 'くうきで ふくらむ', win(t, cue(0) + 3.6, cue(1) - 0.2, 0.3), { col: NV.airDk, size: 44 });
    const o2 = win(t, cue(1) + 0.5, cue(2) - 0.2, 0.3);
    if (o2 > 0) out += g(lab(1400, 340, 'じぶんの はいで さんそを もらう', 1, { col: NV.yelDk, size: fit('じぶんの はいで さんそを もらう', 700, 46, 900) }) + dot(1400, 430, 16) + dot(1350, 440, 12) + dot(1452, 444, 12), { o: o2 });
    // へその緒は もう いらない
    const nk = prog(t, cue(2) + 1.0, 0.4);
    if (nk > 0) {
      const p = segPt(BIRTH_CORD, 0.36);
      out += tag(p[0], p[1], 1380, 560, 'もう いらない', nk, { col: C.muted, size: 56 });
      out += lab(1380, 420, 'へそのお', nk, { size: 46 });
    }
    return out;
  },
});

// 7. 2か所を はさんで、そのあいだを 切る。へその緒には 痛みを 伝える 神経が ないので、切っても 痛くない
SCENES.push({
  id: 'clamp',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    out += `<ellipse cx="400" cy="540" rx="400" ry="300" fill="#fdefd3"/>` + topBadge();
    const BX = 400, BY = 480, BS = 1.15, NY = BY + NBN * BS, CY = 640, CUT = 1130, XA = 985, XB = 1275;
    const tc = cue(0) + 3.3, cut = prog(t, tc, 0.25), away = eo(prog(t, tc + 0.2, 1.4));
    out += g(newborn(t, {}), { x: BX, y: BY, s: BS }) + `<ellipse cx="${BX}" cy="${NY}" rx="32" ry="26" fill="${NV.skinSh}"/>`;
    const dL = `M ${BX} ${NY} C ${BX + 130} ${NY + 120} 640 ${CY + 10} 780 ${CY} L `;
    if (cut <= 0) out += cordTube(dL + `2000 ${CY}`, 44, t) + pop(clampPin(), t, cue(0) + 1.4, XB, CY);
    else {
      // 胎盤がわ（右）：切ったあと、はなれていく
      if (away < 1) out += g(cordTube(`M ${CUT + 16} ${CY} L 2000 ${CY}`, 44, t, { flow: 0, gray: cut * 0.6 }) + g(clampPin(), { x: XB, y: CY }), { x: away * 240, y: away * 60, o: 1 - away });
      // 赤ちゃんがわ（左）
      out += cordTube(dL + `${CUT - 16} ${CY}`, 44, t, { flow: 0, gray: cut * 0.5 });
    }
    out += pop(clampPin(), t, cue(0) + 0.8, XA, CY);
    // はさみ
    const sk = prog(t, tc - 1.1, 0.7), so = 1 - prog(t, tc + 0.9, 0.4);
    if (sk > 0 && so > 0) {
      const open = t < tc ? 0.5 + 0.5 * Math.abs(Math.sin((t - tc) * 7)) * (t > tc - 0.5 ? 1 : 0.6) : 1 - cut;
      out += g(scissors(clamp(open)), { x: CUT, y: lerp(260, CY - 104, eo(sk)), s: 1.5, o: Math.min(sk * 3, so) });
    }
    if (cut > 0) {
      const ck = prog(t, tc, 0.5);
      for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.15 + i * 0.14); out += `<line x1="${CUT + Math.cos(a) * 60}" y1="${CY + Math.sin(a) * 60}" x2="${CUT + Math.cos(a) * (60 + 50 * ck)}" y2="${CY + Math.sin(a) * (60 + 50 * ck)}" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" opacity="${(1 - ck) * 0.9}"/>`; }
      out += pop(text(0, 0, 'チョキン', { size: 76, w: 900, fill: C.redUi }), t, tc, CUT + 290, 440, { end: cue(1) - 0.2 });
    }
    out += lab(CUT, 778, '2かしょを はさんで、あいだを きる', win(t, cue(0) + 1.8, cue(1) - 0.2, 0.3), { size: 42 });
    [XA, XB].forEach((x, i) => { out += g(`<circle r="30" fill="${C.ochre}"/>` + text(0, 3, String(i + 1), { size: 40, w: 900, fill: '#fff' }), { x, y: CY - 112, o: win(t, cue(0) + 1.0 + i * 0.6, tc - 0.9, 0.25) }); });
    // 痛くない
    const nk = prog(t, cue(1) + 0.4, 0.4);
    if (nk > 0) {
      const s1 = 'いたみを つたえる しんけいが ない';
      out += tag(CUT - 70, CY - 14, 1090, 366, s1, nk, { col: NV.purDk, size: fit(s1, 640, 42, 900) });
      out += pop(badge('きっても いたく ない', { fill: C.accent, size: 58, pad: 44 }), t, cue(1) + 3.4, 1180, 236);
      for (let i = 0; i < 3; i++) out += sparkle(BX + 190 + i * 46, BY - 250 - i * 40 + Math.sin(t * 3 + i) * 6, 14 + i * 5, nk * (0.6 + 0.4 * Math.sin(t * 4 + i * 2)));
    }
    out += kidShow('S', t, 1730, 840, { s: 0.58, start: cue(1) + 3.0, n: 0 });
    return out;
  },
});

// 8. 残ったところは かわいて、1〜2週間で ぽろっと 取れる → あとに 残った きずあとが おへそ（体の さいしょの きずあと）
SCENES.push({
  id: 'stump',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const CX = 640, CY = 480, R = 320;
    const T0 = cue(0) + 0.8, TD = cueE(0) - 1.1, dry = prog(t, T0, TD - T0 - 0.4), fall = prog(t, TD, 0.9), gone = fall >= 1;
    const stages = [['#dfe9ea', '#7fa3b5'], ['#c3cf63', '#8a962c'], ['#8a5d38', '#5c3b20'], ['#3d302a', '#1f1814']];
    const sf = dry * 3, si = Math.min(2, Math.floor(sf)), sc = mix(stages[si][0], stages[si + 1][0], clamp(sf - si)), sl = mix(stages[si][1], stages[si + 1][1], clamp(sf - si));
    let c = tummy('stz', R, { hide: !gone && fall < 0.25, fresh: 1 - prog(t, cue(1) + 0.5, 3), nr: 46 });
    c += `<circle r="${R}" fill="none" stroke="${NV.skinLn}" stroke-width="8"/>`;
    if (!gone) {
      const len = lerp(150, 96, dry), wd = lerp(56, 32, dry), fy = eio(fall) * 300, fr = fall * 70;
      let s = `<line x1="0" y1="0" x2="0" y2="${len}" stroke="${sl}" stroke-width="${wd + 10}" stroke-linecap="round"/><line x1="0" y1="0" x2="0" y2="${len}" stroke="${sc}" stroke-width="${wd}" stroke-linecap="round"/>`;
      for (let i = 1; i <= 3; i++) s += `<path d="M ${-wd * 0.3} ${len * i / 4} q ${wd * 0.3} ${6 * dry} ${wd * 0.6} 0" fill="none" stroke="${sl}" stroke-width="4" stroke-linecap="round" opacity="${dry}"/>`;
      s += `<g transform="translate(0 ${len - 18}) rotate(90) scale(${lerp(0.9, 0.7, dry)})">${clampPin()}</g>`;
      c += g(`<g transform="rotate(-24)">${s}</g>`, { x: fall * 40, y: fy, r: fr, o: 1 - prog(t, TD + 0.5, 0.35) });
      if (fall <= 0) c += `<ellipse cx="0" cy="0" rx="${wd * 0.62}" ry="${wd * 0.4}" fill="none" stroke="${NV.skinLn}" stroke-width="5"/>`;
    }
    out += g(c, { x: CX, y: CY, o: prog(t, 0.1, 0.4) });
    if (fall > 0 && fall < 1) out += pop(text(0, 0, 'ぽろっ', { size: 84, w: 900, fill: C.redUi }), t, TD, CX + 250, CY + 120, { end: TD + 1.6 });
    else if (t < TD + 1.6 && gone) out += g(text(0, 0, 'ぽろっ', { size: 84, w: 900, fill: C.redUi }), { x: CX + 250, y: CY + 120, o: 1 - prog(t, TD + 1.3, 0.3) });
    // 右：色の うつりかわり と 日にち
    const RX = 1420, names = [['きみどり', stages[1][0], stages[1][1]], ['ちゃいろ', stages[2][0], stages[2][1]], ['くろ', stages[3][0], stages[3][1]]];
    out += g(text(RX, 190, 'かわいて いくと…', { size: 46, w: 900 }), { o: prog(t, cue(0) + 0.4, 0.4) });
    names.forEach(([s, col, ln], i) => {
      const st = T0 + (TD - T0 - 0.4) * (i + 0.5) / 3, k = prog(t, st, 0.4), y = 290 + i * 112, on = si === i || (i === 2 && dry >= 1 && !gone);
      if (k <= 0) return;
      out += g(`<rect x="-200" y="-44" width="400" height="88" rx="44" fill="#fff" stroke="${on && !gone ? ln : C.line}" stroke-width="${on && !gone ? 8 : 4}"/><circle cx="-148" cy="0" r="28" fill="${col}" stroke="${ln}" stroke-width="5"/>` + text(-100, 2, s, { size: 46, w: 900, anchor: 'start' }), { x: RX, y, o: k, s: lerp(0.9, 1, eo(k)) });
      if (i < 2) out += g(`<path d="M 0 -10 L 0 10 M -9 2 L 0 12 L 9 2" fill="none" stroke="${C.muted}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, { x: RX, y: y + 56, o: prog(t, st + 0.5, 0.3) });
    });
    // 1〜2週間
    const dk = prog(t, cue(0) + 1.6, 0.4);
    if (dk > 0) {
      const nDay = Math.floor(lerp(0, 10.99, prog(t, T0, TD - T0)));
      let d = '';
      for (let i = 0; i < 14; i++) {
        const x = -182 + (i % 7) * 60, y = (i < 7 ? -32 : 32), on = i < nDay;
        d += `<rect x="${x - 25}" y="${y - 25}" width="50" height="50" rx="10" fill="${on ? C.ochre : '#fff'}" stroke="${i >= 7 ? C.redUi : C.ochre}" stroke-width="${i >= 7 ? 5 : 4}"/>`;
      }
      d += text(-232, -32, '1', { size: 32, w: 900, fill: C.ochre }) + text(-232, 32, '2', { size: 32, w: 900, fill: C.redUi });
      out += g(d + ctext(0, -104, '1〜2しゅうかんで とれる', { size: 40, w: 900 }), { x: RX + 16, y: 742, o: dk });
    }
    // おへそ
    const nk = prog(t, cue(1) + 0.2, 0.4);
    if (nk > 0) {
      out += g(`<circle r="${86 + Math.sin(t * 5) * 6}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 12"/>`, { x: CX, y: CY, o: nk * (1 - prog(t, cue(2) - 0.3, 0.3)) });
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + t * 0.5; out += sparkle(CX + Math.cos(a) * 150, CY + Math.sin(a) * 130, 20 + (i % 2) * 10, nk * (0.6 + 0.4 * Math.sin(t * 4 + i * 1.7))); }
      out += pop(badge('おへそ', { fill: C.accent, size: 68, pad: 46 }), t, cue(1) + 1.6, CX, CY - 190);
    }
    out += pop(badge('からだの さいしょの きずあと', { fill: C.redUi, size: 46, pad: 38 }), t, cue(2) + 0.6, CX, CY + 210);
    return out;
  },
});

// 9. おまけ：イヌや ネコにも 毛に かくれた おへそ。たまごから 生まれる ひよこにも おへその 穴
function petSit(kind, t) {
  const cat = kind === 'cat', col = cat ? '#f4bb72' : '#c0906a', dk = cat ? '#cf8a3a' : '#8a5f3c', lt = cat ? '#fff4e2' : '#f4e2cc';
  const L = `stroke="${dk}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  let o = `<path d="M 78 -30 Q ${176 + Math.sin(t * 3) * 14} -44 ${150 + Math.sin(t * 3) * 26} -140" fill="none" stroke="${dk}" stroke-width="30" stroke-linecap="round"/><path d="M 78 -30 Q ${176 + Math.sin(t * 3) * 14} -44 ${150 + Math.sin(t * 3) * 26} -140" fill="none" stroke="${col}" stroke-width="20" stroke-linecap="round"/>`;
  o += `<path d="M -92 0 Q -116 -196 0 -206 Q 116 -196 92 0 Z" fill="${col}" ${L}/><ellipse cx="0" cy="-84" rx="60" ry="78" fill="${lt}"/>`;
  o += `<ellipse cx="-46" cy="-8" rx="32" ry="19" fill="${col}" ${L}/><ellipse cx="46" cy="-8" rx="32" ry="19" fill="${col}" ${L}/>`;
  if (cat) o += `<path d="M -80 -300 L -72 -384 L -22 -340 Z" fill="${col}" ${L}/><path d="M 80 -300 L 72 -384 L 22 -340 Z" fill="${col}" ${L}/>`;
  else o += `<ellipse cx="-88" cy="-262" rx="30" ry="62" transform="rotate(14 -88 -262)" fill="${dk}"/><ellipse cx="88" cy="-262" rx="30" ry="62" transform="rotate(-14 88 -262)" fill="${dk}"/>`;
  o += `<circle cx="0" cy="-276" r="86" fill="${col}" ${L}/><ellipse cx="0" cy="-250" rx="42" ry="30" fill="${lt}"/>`;
  o += `<circle cx="-34" cy="-292" r="10" fill="${NV.line}"/><circle cx="34" cy="-292" r="10" fill="${NV.line}"/><circle cx="-31" cy="-296" r="3.5" fill="#fff"/><circle cx="37" cy="-296" r="3.5" fill="#fff"/>`;
  o += `<path d="M -10 -264 L 10 -264 L 0 -252 Z" fill="${cat ? '#e88a7c' : NV.line}"/><path d="M 0 -252 Q -4 -236 -18 -238 M 0 -252 Q 4 -236 18 -238" fill="none" stroke="${NV.line}" stroke-width="4.5" stroke-linecap="round"/>`;
  if (cat) o += `<path d="M -50 -256 L -104 -264 M -50 -246 L -102 -238 M 50 -256 L 104 -264 M 50 -246 L 102 -238" stroke="${dk}" stroke-width="3.5" stroke-linecap="round"/>`;
  return o;
}
const PETN = [0, -72];  // petSit の おへその 位置
function petNavel(open, kind) {
  // open: 0 毛に かくれている 〜 1 毛を かき分けて 見えている
  const dk = kind === 'cat' ? '#e6cfa8' : '#d9bf9c';
  let o = `<ellipse cx="0" cy="0" rx="${9 * open}" ry="${6 * open}" fill="#e8a493" stroke="#b9705e" stroke-width="2.5" opacity="${open}"/>`;
  for (let i = 0; i < 7; i++) { const x = -27 + i * 9, sp = (i - 3) * 4 * open; o += `<path d="M ${x} -20 Q ${x + sp * 0.4} -2 ${x + sp} 18" fill="none" stroke="${dk}" stroke-width="3.5" stroke-linecap="round" opacity="${1 - open * (Math.abs(i - 3) < 2 ? 0.85 : 0.2)}"/>`; }
  return o;
}
function chick(t, hole) {
  const L = `stroke="#d9a514" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  let o = `<path d="M -26 -6 L -30 26 M -30 26 L -48 34 M -30 26 L -28 40 M -30 26 L -12 34 M 26 -6 L 30 26 M 30 26 L 48 34 M 30 26 L 28 40 M 30 26 L 12 34" fill="none" stroke="#f08a24" stroke-width="7" stroke-linecap="round"/>`;
  o += `<ellipse cx="0" cy="-88" rx="92" ry="88" fill="#ffd84a" ${L}/>`;
  o += `<path d="M -88 -110 Q -128 -84 -92 -46" fill="#ffd84a" ${L}/><path d="M 88 -110 Q 128 -84 92 -46" fill="#ffd84a" ${L}/>`;
  o += `<circle cx="0" cy="-206" r="64" fill="#ffd84a" ${L}/><path d="M -10 -268 Q 0 -296 8 -270 Q 18 -290 22 -264" fill="none" ${L}/>`;
  o += `<path d="M -16 -200 L 0 -186 L 16 -200 L 0 -210 Z" fill="#f08a24" stroke="#c4640a" stroke-width="4" stroke-linejoin="round"/>`;
  const bl = (t % 3.4) > 3.25;
  o += bl ? `<path d="M -34 -222 h 16 M 18 -222 h 16" stroke="${NV.line}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="-26" cy="-222" r="9" fill="${NV.line}"/><circle cx="26" cy="-222" r="9" fill="${NV.line}"/><circle cx="-23" cy="-225" r="3" fill="#fff"/><circle cx="29" cy="-225" r="3" fill="#fff"/>`;
  o += `<circle cx="-48" cy="-198" r="11" fill="#ffb347" opacity="0.7"/><circle cx="48" cy="-198" r="11" fill="#ffb347" opacity="0.7"/>`;
  if (hole > 0.02) o += `<ellipse cx="0" cy="-48" rx="${11 * hole}" ry="${9 * hole}" fill="#7a4a1c"/>`;
  else o += `<path d="M -7 -48 h 14" stroke="#d9a514" stroke-width="4" stroke-linecap="round"/>`;
  return o;
}
const shellHalf = (flip = 1) => `<path d="M -70 0 L -52 -30 L -34 -6 L -14 -34 L 4 -8 L 26 -32 L 44 -8 L 62 -28 L 70 0 Q 66 ${flip * 88} 0 ${flip * 92} Q -66 ${flip * 88} -70 0 Z" fill="#fffdf6" stroke="#cdbf9f" stroke-width="5" stroke-linejoin="round"/>`;
SCENES.push({
  id: 'animals',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 左：ネコと イヌ
    const AY = 736, CATX = 275, DOGX = 770, PS = 0.85, NYp = AY + PETN[1] * PS;
    let a = card(860, 620) + g(badge('イヌや ネコにも', { fill: C.ochre, size: 44, pad: 36 }), { y: -250 });
    out += pop(a, t, 0.2, 520, 470);
    const ak = prog(t, 0.5, 0.4), open = eio(prog(t, cue(0) + 2.6, 1.2));
    if (ak > 0) {
      [['cat', CATX, 'ネコ', -1], ['dog', DOGX, 'イヌ', 1]].forEach(([k, x, nm, fl]) => {
        out += `<g opacity="${ak}" transform="translate(${x} ${AY}) scale(${PS * fl} ${PS})"><ellipse cx="0" cy="6" rx="150" ry="20" fill="#3d311f" opacity="0.12"/>${petSit(k, t + (k === 'dog' ? 1 : 0))}${g(petNavel(open, k), { x: PETN[0], y: PETN[1] })}</g>`;
        out += g(ctext(x, AY - 372, nm, { size: 40, w: 900 }), { o: ak });
        if (open > 0.5) out += `<circle cx="${x}" cy="${NYp}" r="${30 + Math.sin(t * 5) * 4}" fill="none" stroke="${C.red}" stroke-width="7" stroke-dasharray="12 9" opacity="${(open - 0.5) * 2}"/>`;
      });
      const lo = prog(t, cue(0) + 3.4, 0.4);
      if (lo > 0) {
        const lx = (CATX + DOGX) / 2, ly = NYp - 6, bw = 264, bh = 124;
        out += g(`<line x1="${lx - bw / 2}" y1="${ly}" x2="${CATX + 34}" y2="${NYp}" stroke="${C.redUi}" stroke-width="5" stroke-linecap="round"/><line x1="${lx + bw / 2}" y1="${ly}" x2="${DOGX - 34}" y2="${NYp}" stroke="${C.redUi}" stroke-width="5" stroke-linecap="round"/>` +
          `<rect x="${lx - bw / 2}" y="${ly - bh / 2}" width="${bw}" height="${bh}" rx="30" fill="#fff" stroke="${C.redUi}" stroke-width="4"/>` + ctext(lx, ly - 26, 'けに かくれた', { size: 36, w: 900, fill: C.redUi }) + ctext(lx, ly + 28, 'おへそ', { size: 44, w: 900, fill: C.redUi }), { o: lo });
      }
    }
    // 右：ひよこ
    const bk = prog(t, cue(1) - 0.3, 0.4);
    if (bk > 0) {
      out += pop(card(820, 620) + g(badge('たまごから うまれる ひよこにも', { fill: C.ochre, size: fit('たまごから うまれる ひよこにも', 640, 44, 700), pad: 36 }), { y: -250 }), t, cue(1) - 0.3, 1430, 470);
      const CKX = 1320, CKS = 1.2, close = eio(prog(t, cue(1) + 4.4, 1.4)), hy = AY - 48 * CKS;
      out += g(`<ellipse cx="0" cy="8" rx="130" ry="18" fill="#3d311f" opacity="0.12"/>` + chick(t, 1 - close), { x: CKX, y: AY - 4 + Math.abs(Math.sin(t * 2.4)) * -6, s: CKS, o: prog(t, cue(1), 0.4) });
      out += g(g(shellHalf(1), { x: 1640, y: AY - 70, r: 14 }) + g(shellHalf(1), { x: 1716, y: AY - 44, r: 152, s: 0.9 }), { o: prog(t, cue(1), 0.4) });
      const hk = prog(t, cue(1) + 2.2, 0.4);
      if (hk > 0) {
        out += `<circle cx="${CKX}" cy="${hy}" r="${30 + Math.sin(t * 5) * 4}" fill="none" stroke="${C.red}" stroke-width="7" stroke-dasharray="12 9" opacity="${hk * (1 - close)}"/>`;
        out += tag(CKX + 16, hy - 4, 1640, 470, 'おへその あな', hk, { col: C.redUi, size: 42 });
        out += lab(1430, 310, 'うまれた あと、ふさがる', prog(t, cue(1) + 5.0, 0.4), { size: 40 });
      }
    }
    return out;
  },
});

// 10. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 310, NX = -570, as = OPTS[2][1];
      let a = pop(card(1320, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, as, { size: fit(as, 1080, 64, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      // おなかの中では 命づな → 生まれると いらなくなる → その あとが おへそ
      const T1 = cue(1) - 0.2, xs = [350, 960, 1570], PYc = 590;
      const pics = [
        g(`<circle r="104" fill="${NV.water}" stroke="${NV.wombDk}" stroke-width="12"/>` + cordTube('M 20 14 C 60 70 -30 84 -60 40 C -76 16 -70 -30 -84 -56', 13, t) + g(fetus(t), { x: -4, y: 4, s: 0.46 })),
        g(cordTube('M -130 20 L -22 20', 30, t, { flow: 0, gray: 0.5 }) + cordTube('M 22 20 L 130 20', 30, t, { flow: 0, gray: 0.5 }) + g(scissors(0.5), { x: 0, y: -66, s: 0.62 })),
        g(tummy('lka', 104) + `<circle r="104" fill="none" stroke="${NV.skinLn}" stroke-width="6"/>`),
      ];
      const caps = [['おなかの なかでは いのちづな', NV.redDk], ['うまれると いらなく なる', C.muted], ['その あとが おへそ', C.accent]];
      const csz = Math.min(...caps.map(([s]) => fit(s, 540, 40, 700)));
      caps.forEach(([s, col], i) => {
        a += pop(pics[i], t, T1 + i * 1.5, xs[i], PYc) + pop(badge(s, { fill: col, size: csz, pad: 26 }), t, T1 + 0.3 + i * 1.5, xs[i], PYc + 164);
        if (i < 2) a += g(arrow2(-46, 0, 46, 0, C.ochre, 12), { x: (xs[i] + xs[i + 1]) / 2, y: PYc, o: prog(t, T1 + 1.0 + i * 1.5, 0.3) });
      });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(2) - 0.2, 400, 180);
      const shapeIc = g(navelMark(-20, 0, 15, 'in') + navelMark(22, 0, 14, 'tall'));
      const items = [
        [g(eyeIcon(0.3)), 'おふろで、かぞくと おへそを みくらべる', C.ink, cue(2)],
        [shapeIc, 'くぼみ？ でっぱり？ まるい？ たてなが？', C.ink, cue(3)],
        [warnIcon(0.5), 'ゆびや つめ、とがった もので ほじらない', C.red, cue(4)],
        [warnIcon(0.5), 'あらう ときは、おとなと ゆびさきで やさしく', C.red, cue(5)],
        [warnIcon(0.5), 'あかちゃんの へそのおの のこりに さわらない', C.red, cue(6)],
      ];
      const isz = Math.min(46, ...items.map(([, s]) => fit(s, 1010, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 112); });
      // 絵
      const PX = 1560, PYc = 400, ph = (s, e) => win(t, s, e, 0.3);
      let p = card(600, 440, { fill: '#fff' });
      // ① 自分と 家族の おへそを 見くらべる
      const p0 = ph(cue(2) - 0.2, cue(3) - 0.1);
      if (p0 > 0) {
        let q = pop(g(tummy('lkm', 84, { nr: 17 }) + `<circle r="84" fill="none" stroke="${NV.skinLn}" stroke-width="5"/>`) + ctext(0, 128, 'じぶん', { size: 38, w: 900 }), t, cue(2) + 0.7, -150, -40);
        q += pop(g(tummy('lkf', 108, { navel: 'tall', nr: 20 }) + `<circle r="108" fill="none" stroke="${NV.skinLn}" stroke-width="5"/>`) + ctext(0, 152, 'かぞく', { size: 38, w: 900 }), t, cue(2) + 1.5, 140, -64);
        q += pop(arrow2(-12, 0, -44, 0, C.ochre, 9) + arrow2(-12, 0, 20, 0, C.ochre, 9), t, cue(2) + 2.3, -18, -40);
        p += g(q, { o: p0 });
      }
      // ② おへその 形 4つ
      const p1 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p1 > 0) {
        const kinds = [['in', 'くぼみ'], ['out', 'でっぱり'], ['round', 'まるい'], ['tall', 'たてなが']];
        let q = '';
        kinds.forEach(([k, nm], i) => {
          const x = -140 + (i % 2) * 280, y = -112 + Math.floor(i / 2) * 206, st = cue(3) + [0.1, 1.4, 2.7, 3.7][i];
          q += pop(g(tummy('lkn' + i, 70, { navel: k, nr: 17 }) + `<circle r="70" fill="none" stroke="${NV.skinLn}" stroke-width="5"/>`) + ctext(0, 100, nm, { size: 36, w: 900 }), t, st, x, y);
        });
        p += g(q, { o: p1 });
      }
      // ③ ほじらない
      const p3 = ph(cue(4) - 0.1, cue(5) - 0.1);
      if (p3 > 0) {
        const fk = 0.5 + 0.5 * Math.sin(t * 3);
        let q = g(tummy('lkh', 150, { nr: 28 }) + `<circle r="150" fill="none" stroke="${NV.skinLn}" stroke-width="6"/>`, { x: -60, y: -10 });
        q += `<g transform="translate(${110 - fk * 26} ${-110 + fk * 26}) rotate(-135)"><rect x="-26" y="-150" width="52" height="170" rx="26" fill="${NV.skin}" stroke="${NV.skinLn}" stroke-width="6"/><path d="M -16 -150 Q 0 -168 16 -150 L 16 -122 Q 0 -112 -16 -122 Z" fill="#fff5ee" stroke="${NV.skinLn}" stroke-width="4"/></g>`;
        q += cross(-60, -10, 1.1) + ctext(0, 186, 'ほじらない', { size: 42, w: 900, fill: C.red });
        p += g(q, { y: -26, s: 0.92, o: p3 });
      }
      // ④ 大人と、指先で やさしく
      const p4 = ph(cue(5) - 0.1, cue(6) - 0.1);
      if (p4 > 0) {
        let q = g(tummy('lkw', 150, { nr: 28 }) + `<circle r="150" fill="none" stroke="${NV.skinLn}" stroke-width="6"/>`, { x: 0, y: -10 });
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + t * 0.6, r = 62 + (i % 2) * 34; q += `<circle cx="${Math.cos(a) * r}" cy="${-10 + Math.sin(a) * r * 0.8}" r="${14 + (i % 3) * 6}" fill="#fff" stroke="#bfdce8" stroke-width="4" opacity="0.92"/>`; }
        q += ctext(0, 186, 'ゆびさきで やさしく', { size: 42, w: 900, fill: C.red });
        p += g(q, { y: -26, s: 0.92, o: p4 });
      }
      // ⑤ 赤ちゃんの へその緒の 残りには さわらない
      const p5 = prog(t, cue(6) - 0.1, 0.3);
      if (p5 > 0) {
        let q = g(tummy('lkb', 150, { hide: true }) + `<circle r="150" fill="none" stroke="${NV.skinLn}" stroke-width="6"/>`, { x: 0, y: -10 });
        q += `<g transform="translate(0 -10) rotate(-24)"><line x1="0" y1="0" x2="0" y2="70" stroke="#8a962c" stroke-width="40" stroke-linecap="round"/><line x1="0" y1="0" x2="0" y2="70" stroke="#c3cf63" stroke-width="30" stroke-linecap="round"/><g transform="translate(0 62) rotate(90) scale(0.62)">${clampPin()}</g></g>`;
        q += g(warnIcon(0.62), { x: -196, y: -150 }) + ctext(0, 186, 'さわらない', { size: 42, w: 900, fill: C.red });
        p += g(q, { y: -26, s: 0.92, o: p5 });
      }
      b += pop(p, t, cue(2) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 846, { s: 0.6, start: cue(2) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「おへそは、なんの ために あるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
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
