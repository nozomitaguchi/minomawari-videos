
// この動画の題（左上のバッジと、キャラクターの出かたを決める乱数のもとになる）
const TOPIC = 'ポップコーン';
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


// ---------- ポップコーンの道具 ----------
const TAU = Math.PI * 2;
const F1 = v => Math.round(v * 10) / 10;
const fit = (str, maxw, size, w = 900) => Math.min(size, Math.floor(size * maxw / Math.max(1, tw(str, size, w, 0.04))));
const PC = { skin: '#e29a22', skinDark: '#a85e10', in: '#fbe7a8', white: '#fffdf2', edge: '#e0d2b0', water: '#3f8fd8', pot: '#6f8196', potDark: '#4a5560' };
const K_PATH = 'M 0 -58 C 42 -58 56 -22 50 10 C 44 42 20 62 0 66 C -20 62 -44 42 -50 10 C -56 -22 -42 -58 0 -58 Z';
// つぶ（外から見たところ）。とがったほうが下
const kernel = ({ scar = false } = {}) => `<path d="${K_PATH}" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="4"/><path d="M -12 40 Q 0 30 12 40 Q 8 60 0 64 Q -8 60 -12 40 Z" fill="#f7e2b0"/><path d="M -30 -34 Q -18 -48 2 -48" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>` +
  (scar ? `<path d="M 16 -40 l 8 12 l -8 8 l 10 12" fill="none" stroke="#5a3208" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : '');
const DROPS = [[-18, -26], [14, -30], [-26, 2], [2, -6], [26, 0], [-12, 26], [14, 24], [0, 44], [-2, -40]];
const PUSH = [[0, -1], [0.75, -0.6], [1, 0.1], [0.7, 0.75], [0, 1.1], [-0.7, 0.75], [-1, 0.1], [-0.75, -0.6]];
// つぶを切ったところ。heat 0〜1：水（青）→ 湯気（白）で動きがはげしくなる。push：内がわからおす矢印。scar：皮のきず。leak：きずから湯気がもれる
function kernelCut(t, { heat = 0, push = 0, scar = false, crack = 0, hi = 0, drops = 1, leak = 0 } = {}) {
  let o = (hi > 0 ? `<path d="${K_PATH}" fill="none" stroke="#ff7a1a" stroke-width="16" opacity="${0.7 * hi}"/>` : '') + `<path d="${K_PATH}" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="3"/>`;
  o += `<g transform="scale(0.82) translate(0 1)"><path d="${K_PATH}" fill="${PC.in}"/></g><ellipse cx="0" cy="40" rx="12" ry="9" fill="#f3d488"/>`;
  if (scar) o += `<path d="M 30 -50 L 46 -30" stroke="${PC.in}" stroke-width="9" stroke-linecap="butt"/>`;
  const amp = 1 + 6 * heat, sp = 2.5 + heat * 9, col = mix(PC.water, '#ffffff', heat * 0.9);
  DROPS.forEach(([x, y], i) => {
    const k = clamp(drops * DROPS.length - i); if (k <= 0) return;
    const dx = Math.sin(t * sp + i * 2.3) * amp, dy = Math.cos(t * sp * 0.9 + i * 1.7) * amp, r = (5.5 + 2.5 * heat) * k;
    o += heat < 0.5 ? `<path d="M ${F1(x + dx)} ${F1(y + dy - r * 1.5)} Q ${F1(x + dx + r * 1.2)} ${F1(y + dy + r * 0.4)} ${F1(x + dx)} ${F1(y + dy + r)} Q ${F1(x + dx - r * 1.2)} ${F1(y + dy + r * 0.4)} ${F1(x + dx)} ${F1(y + dy - r * 1.5)} Z" fill="${col}"/>`
      : `<circle cx="${F1(x + dx)}" cy="${F1(y + dy)}" r="${F1(r)}" fill="${col}" stroke="#b9d3e6" stroke-width="1.5"/>`;
  });
  if (push > 0) PUSH.forEach(([ux, uy], i) => {
    const m = 0.5 + 0.5 * Math.sin(t * 7 + i), r0 = 20 + 5 * m, r1 = 36 + 5 * m, n = Math.hypot(ux, uy), ax = ux / n, ay = uy / n, sy = 1.12;
    const x0 = ax * r0, y0 = ay * r0 * sy + 4, x1 = ax * r1, y1 = ay * r1 * sy + 4;
    o += `<path d="M ${F1(x0)} ${F1(y0)} L ${F1(x1)} ${F1(y1)} M ${F1(x1 - ax * 7 - ay * 5)} ${F1(y1 - ay * 7 + ax * 5)} L ${F1(x1)} ${F1(y1)} L ${F1(x1 - ax * 7 + ay * 5)} ${F1(y1 - ay * 7 - ax * 5)}" fill="none" stroke="#e8412c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${F1(push * (0.55 + 0.45 * m))}"/>`;
  });
  if (leak > 0) for (let i = 0; i < 5; i++) { const f = (t * 0.7 + i / 5) % 1; o += `<circle cx="${F1(40 + f * 40 + Math.sin(t * 3 + i) * 6)}" cy="${F1(-42 - f * 40)}" r="${F1(6 + f * 10)}" fill="#fff" stroke="#c9dbe6" stroke-width="1.5" opacity="${F1(leak * (1 - f) * 0.95)}"/>`; }
  if (crack > 0) o += `<path d="M -6 -60 l 10 18 l -12 14 l 12 16 l -8 14" fill="none" stroke="#fff" stroke-width="${F1(3 + 7 * crack)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return o;
}
// はじけたあと（白くふくらんだでんぷん）。大きさは つぶの およそ2倍（半径 110 くらい）
const POPC = [[0, 0, 62], [-58, -28, 44], [54, -34, 48], [-46, 40, 44], [52, 40, 42], [2, -66, 42], [0, 62, 38], [-84, 8, 26], [86, 4, 26]];
function popped({ hull = true, k = 1 } = {}) {
  let o = POPC.map(([x, y, r]) => `<circle cx="${x * k}" cy="${y * k}" r="${r * k + 4}" fill="${PC.edge}"/>`).join('') + POPC.map(([x, y, r]) => `<circle cx="${x * k}" cy="${y * k}" r="${r * k}" fill="${PC.white}"/>`).join('');
  o += `<path d="M -40 -20 q 10 -16 26 -12 M 30 -40 q 14 4 18 18 M -30 44 q 12 10 26 4 M 34 34 q 10 -4 12 -14" fill="none" stroke="${PC.edge}" stroke-width="5" stroke-linecap="round"/>`;
  if (hull) o += `<path d="M -22 -6 Q -4 -26 20 -8 Q 2 -12 -22 -6 Z" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="3" stroke-linejoin="round"/><path d="M -18 12 Q 4 30 24 10 Q 2 16 -18 12 Z" fill="${PC.skin}" stroke="${PC.skinDark}" stroke-width="3" stroke-linejoin="round"/>`;
  return o;
}
const flame = (x, y, s, t, i = 0) => { const k = 1 + 0.14 * Math.sin(t * 11 + i * 2.1); return `<g transform="translate(${x} ${y}) scale(${s} ${F1(s * k * 100) / 100})"><path d="M 0 -60 C 26 -30 34 -10 22 8 Q 12 22 0 22 Q -12 22 -22 8 C -34 -10 -14 -24 0 -60 Z" fill="#ff8a1e"/><path d="M 0 -26 C 12 -12 16 0 10 10 Q 4 18 0 18 Q -6 18 -10 10 C -16 0 -6 -10 0 -26 Z" fill="#ffd84a"/></g>`; };
const flames = (x0, x1, y, t, n = 6, s = 0.7) => Array.from({ length: n }, (_, i) => flame(lerp(x0, x1, n === 1 ? 0.5 : i / (n - 1)), y, s, t, i)).join('');
const warnIcon = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
// 「ポンッ」の文字
const ponText = (x, y, k, size = 70) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="#e8541e" stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round">ポンッ</text>`, { x, y: y - 30 * eo(k), s: 0.6 + 0.5 * back(clamp(k * 2.5)), o: Math.min(1, (1 - k) * 3), r: -8 });

// ---------- 場面 ----------
const SCENES = [];
