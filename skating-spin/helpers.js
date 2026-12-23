
// この動画の題（左上のバッジと、キャラクターの出かたを決める乱数のもとになる）
const TOPIC = 'スケート';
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


// ---------- スケートのスピンの道具 ----------
const TAU = Math.PI * 2;
const F1 = v => Math.round(v * 10) / 10;
const fit = (str, maxw, size, w = 900) => Math.min(size, Math.floor(size * maxw / Math.max(1, tw(str, size, w, 0.04))));
// うでの広げぐあい armFn(時刻)（1=広げる 0=よせる）から、回った角度を出す。広げて wOut 回/秒、よせると ratio 倍
function spinPhi(t, armFn, wOut, ratio = 6, t0 = 0) {
  let a = 0; const dt = 1 / 60;
  for (let x = t0; x < t; x += dt) a += dt * wOut * ratio / (1 + (ratio - 1) * armFn(x));
  return a * TAU;
}
const SK = { dress: '#d9457a', dressDark: '#a92e5c', hair: '#5a3b2a', skin: '#f6d2b8', boot: '#ffffff', ice: '#e6f3fa', ice2: '#cfe6f3' };
// 正面から見た、回る人。phi=回った角度、arm=うで（1 広げる〜0 よせる）。足もとが (0,0)
function skater(phi, arm, { dress = SK.dress, dark = SK.dressDark, hair = SK.hair, seat = false, bottles = false, spd = 0, pony = false } = {}) {
  const c = Math.cos(phi), s = Math.sin(phi);
  const P = (x, z) => x * c + z * s, Dp = (x, z) => -x * s + z * c;
  let back = '', front = '';
  // うで
  [1, -1].forEach(sg => {
    const H = [sg * lerp(10, 185, arm), lerp(44, 0, arm), lerp(-258, -300, arm)];
    const E = [sg * lerp(64, 110, arm), lerp(18, 0, arm), lerp(-232, -298, arm)];
    const S = [sg * 34, 0, -294];
    const hx = P(H[0], H[1]);
    let a = `<path d="M ${F1(P(S[0], S[1]))} ${S[2]} L ${F1(P(E[0], E[1]))} ${F1(E[2])} L ${F1(hx)} ${F1(H[2])}" fill="none" stroke="${dark}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (bottles) a += `<g transform="translate(${F1(hx)} ${F1(H[2] - 30)})"><rect x="-13" y="-34" width="26" height="62" rx="8" fill="#bfe3f5" stroke="#6aa6c8" stroke-width="3"/><rect x="-13" y="-8" width="26" height="36" rx="6" fill="#5fb2e6" opacity="0.8"/><rect x="-8" y="-44" width="16" height="12" rx="3" fill="#3f79a8"/></g>`;
    a += `<circle cx="${F1(hx)}" cy="${F1(H[2])}" r="13" fill="${SK.skin}"/>`;
    if (Dp(H[0], H[1]) >= 0) front += a; else back += a;
  });
  let out = '';
  // 足
  let legsB = '', legsF = '';
  if (seat) {
    [1, -1].forEach(sg => {
      const hx = P(sg * 14, 0), kx = P(sg * 17, 60), d = Dp(sg * 17, 60);
      const l = `<path d="M ${F1(hx)} -152 L ${F1(kx)} -148" stroke="${dark}" stroke-width="26" stroke-linecap="round"/><path d="M ${F1(kx)} -146 L ${F1(kx)} -78" stroke="${SK.skin}" stroke-width="18" stroke-linecap="round"/><ellipse cx="${F1(kx + 6 * s)}" cy="-66" rx="${F1(13 + 8 * Math.abs(s))}" ry="11" fill="#e86a5c"/>`;
      if (d >= 0) legsF += l; else legsB += l;
    });
    const bx = -52 * s, bw = 84 * Math.abs(c) + 16;
    const backrest = `<rect x="${F1(bx - 5)}" y="-190" width="10" height="46" fill="#58677a"/><rect x="${F1(bx - bw / 2)}" y="-296" width="${F1(bw)}" height="118" rx="14" fill="#6f8196" stroke="#58677a" stroke-width="4"/>`;
    // いすの足
    out += `<ellipse cx="0" cy="-6" rx="96" ry="16" fill="#000" opacity="0.08"/>`;
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; out += `<path d="M 0 -30 L ${F1(84 * Math.cos(a))} ${F1(-14 + 12 * Math.sin(a))}" stroke="#58677a" stroke-width="9" stroke-linecap="round"/><circle cx="${F1(84 * Math.cos(a))}" cy="${F1(-8 + 12 * Math.sin(a))}" r="8" fill="#3d4856"/>`; }
    out += `<rect x="-8" y="-136" width="16" height="108" rx="4" fill="#8794a3"/>`;
    if (c >= 0) out += backrest;
    out += back + legsB + `<ellipse cx="0" cy="-138" rx="70" ry="16" fill="#6f8196" stroke="#58677a" stroke-width="4"/>`;
    front += c < 0 ? '@@BACKREST@@' + backrest : '';
  } else {
    out += back;
    [1, -1].forEach(sg => {
      const x = P(sg * 11, 0);
      out += `<rect x="${F1(x - 9)}" y="-160" width="18" height="124" rx="8" fill="#f0c4ae"/><path d="M ${F1(x - 11)} -46 L ${F1(x + 11)} -46 L ${F1(x + 11 + 12 * Math.abs(s) * Math.sign(s || 1))} -8 L ${F1(x - 11 - 2)} -8 Z" fill="${SK.boot}" stroke="#b9c7d2" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M ${F1(x - 10 - 20 * Math.abs(s))} -2 L ${F1(x + 10 + 26 * Math.abs(s))} -2" stroke="#8d9aa6" stroke-width="6" stroke-linecap="round"/>`;
    });
  }
  // 体
  const fl = 66 + 26 * clamp(spd);
  out += `<path d="M -36 -302 Q 0 -312 36 -302 L 24 -214 L ${fl} ${-150 - 14 * clamp(spd)} Q 0 ${-134 - 4 * clamp(spd)} ${-fl} ${-150 - 14 * clamp(spd)} L -24 -214 Z" fill="${dress}"/>`;
  [0, 2.1, 4.2].forEach(a => { const k = Math.cos(phi + a); if (k > 0.1) out += `<ellipse cx="${F1(46 * Math.sin(phi + a))}" cy="-170" rx="${F1(8 * k)}" ry="8" fill="#ffe27a"/>`; });
  if (c > 0.1) out += `<ellipse cx="${F1(26 * s)}" cy="-276" rx="${F1(9 * c)}" ry="9" fill="#ffe27a"/>`;
  out += legsF;
  // 頭
  let head = `<rect x="-9" y="-316" width="18" height="18" fill="${SK.skin}"/>`;
  if (pony) { const px = -50 * s; if (c >= 0) head += `<ellipse cx="${F1(px)}" cy="-336" rx="${F1(14 + 10 * Math.abs(s))}" ry="34" fill="${hair}"/>`; }
  head += `<circle cx="0" cy="-352" r="48" fill="${hair}"/>`;
  if (c > 0.05) {
    head += `<ellipse cx="${F1(24 * s)}" cy="-346" rx="${F1(43 * c)}" ry="40" fill="${SK.skin}"/>`;
    [0.45, -0.45].forEach(a => { const k = Math.cos(phi + a); if (k > 0.15) head += `<ellipse cx="${F1(40 * Math.sin(phi + a))}" cy="-348" rx="${F1(5.5 * k)}" ry="7.5" fill="#2b2420"/>`; });
    [0.85, -0.85].forEach(a => { const k = Math.cos(phi + a); if (k > 0.2) head += `<ellipse cx="${F1(38 * Math.sin(phi + a))}" cy="-330" rx="${F1(9 * k)}" ry="7" fill="#f2a6a0" opacity="0.8"/>`; });
    head += `<path d="M ${F1(40 * s - 9 * c)} -328 Q ${F1(40 * s)} ${-328 + 9} ${F1(40 * s + 9 * c)} -328" fill="none" stroke="#2b2420" stroke-width="4" stroke-linecap="round"/>`;
  }
  head += `<path d="M -48 -356 Q -44 -402 0 -400 Q 44 -402 48 -356 Q 22 -380 0 -376 Q -22 -380 -48 -356 Z" fill="${hair}"/>`;
  if (pony) { const px = -50 * s; if (c < 0) head += `<ellipse cx="${F1(px)}" cy="-336" rx="${F1(14 + 10 * Math.abs(s))}" ry="34" fill="${mix(hair, '#000000', 0.12)}"/>`; }
  else head += `<circle cx="0" cy="-408" r="17" fill="${hair}"/><rect x="-14" y="-398" width="28" height="7" rx="3" fill="#ffe27a"/>`;
  const fr = front.split('@@BACKREST@@');
  out += fr[0] + head + (fr[1] || '');
  // 速いときの線
  const sp = clamp(spd);
  if (sp > 0.05) [[-250, 150, 20], [-120, 120, 16]].forEach(([y, rx, ry], i) => {
    out += `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#8fc3e6" stroke-width="5" stroke-linecap="round" stroke-dasharray="90 150" stroke-dashoffset="${F1(-phi * 60 + i * 80)}" opacity="${0.75 * sp}"/>`;
  });
  return out;
}
// 上から見た、回る人。R=うでを広げたときの手までの長さ
function skaterTop(phi, arm, { R = 240, glow = 0, dress = SK.dress, dark = SK.dressDark } = {}) {
  const r = lerp(R * 0.2, R, arm), deg = phi * 180 / Math.PI;
  let o = `<g transform="rotate(${F1(deg)})">`;
  [1, -1].forEach(sg => {
    if (glow > 0) o += `<circle cx="${F1(sg * r)}" cy="0" r="34" fill="#ffb020" opacity="${0.55 * glow}"/>`;
    o += `<path d="M ${sg * 34} 0 L ${F1(sg * r)} 0" stroke="${dark}" stroke-width="24" stroke-linecap="round"/><circle cx="${F1(sg * r)}" cy="0" r="17" fill="${SK.skin}"/>`;
  });
  o += `<ellipse cx="0" cy="0" rx="58" ry="30" fill="${dress}"/><circle cx="0" cy="-30" r="9" fill="${SK.skin}"/><circle cx="0" cy="0" r="34" fill="${SK.hair}"/><circle cx="0" cy="26" r="13" fill="${mix(SK.hair, '#000000', 0.15)}"/></g>`;
  return o;
}
// スケートリンク
function rink(t) {
  let o = `<rect width="1920" height="1080" fill="#d5e7f2"/>`;
  for (let i = 0; i < 16; i++) o += `<circle cx="${60 + i * 122}" cy="${250 + (i % 2) * 34}" r="26" fill="${['#f2b8a6', '#f6d28c', '#b8d8b0', '#c3b8e6'][i % 4]}" opacity="0.55"/>`;
  o += `<rect x="0" y="330" width="1920" height="110" fill="#ffffff"/><rect x="0" y="330" width="1920" height="16" fill="#d9614f"/><rect x="0" y="428" width="1920" height="12" fill="#b9cbd8"/>`;
  o += `<linearGradient id="iceg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK.ice2}"/><stop offset="1" stop-color="${SK.ice}"/></linearGradient><rect x="0" y="440" width="1920" height="640" fill="url(#iceg)"/>`;
  [[300, 560, 260], [1300, 520, 320], [900, 980, 420], [1650, 760, 200], [160, 860, 180]].forEach(([x, y, w]) => { o += `<path d="M ${x} ${y} q ${w / 2} -14 ${w} 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`; });
  return o;
}
const iceShadow = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${110 * s}" ry="${20 * s}" fill="#7fa9c4" opacity="0.35"/>`;
// まるい矢印（回るしるし）
const circArrow = (r, col, sw = 10, a0 = -60, a1 = 240) => {
  const p = a => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)], [x0, y0] = p(a0), [x1, y1] = p(a1);
  const tx = -Math.sin(a1 * Math.PI / 180), ty = Math.cos(a1 * Math.PI / 180), nx = Math.cos(a1 * Math.PI / 180), ny = Math.sin(a1 * Math.PI / 180), h = sw * 2.2;
  return `<path d="M ${F1(x0)} ${F1(y0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${F1(x1)} ${F1(y1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x1 + nx * h)} ${F1(y1 + ny * h)} L ${F1(x1 + tx * h * 1.5)} ${F1(y1 + ty * h * 1.5)} L ${F1(x1 - nx * h)} ${F1(y1 - ny * h)} Z" fill="${col}"/>`;
};
// 飛びこみの選手（tuck 0=のばす 1=丸める）。頭が上（-y）
function diverFig(tuck) {
  const ext = `<path d="M -10 -66 L -7 -150 M 10 -66 L 7 -150" stroke="${SK.skin}" stroke-width="14" stroke-linecap="round"/><rect x="-16" y="0" width="32" height="112" rx="15" fill="${SK.skin}"/><rect x="-21" y="-74" width="42" height="92" rx="18" fill="#2f6fb5"/><circle cx="0" cy="-96" r="25" fill="${SK.skin}"/><path d="M -25 -98 A 25 25 0 0 1 25 -98 Z" fill="#e8543a"/>`;
  const tk = `<circle cx="0" cy="4" r="46" fill="#2f6fb5"/><ellipse cx="24" cy="6" rx="24" ry="42" fill="${SK.skin}"/><path d="M -8 -22 Q 40 -10 44 22" fill="none" stroke="${SK.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="14" cy="-48" r="25" fill="${SK.skin}"/><path d="M -11 -50 A 25 25 0 0 1 39 -50 Z" fill="#e8543a"/>`;
  return g(ext, { o: 1 - clamp(tuck * 1.6 - 0.3) }) + g(tk, { o: clamp(tuck * 1.6 - 0.3) });
}
const onigiri = `<path d="M 0 -52 Q 16 -52 48 18 Q 60 46 30 48 L -30 48 Q -60 46 -48 18 Q -16 -52 0 -52 Z" fill="#fff" stroke="#d9d2c2" stroke-width="5"/><rect x="-24" y="8" width="48" height="42" rx="6" fill="#2d3a2f"/>`;
const muscle = `<path d="M -56 34 Q -60 4 -30 -4 L 6 -40 Q 0 -62 18 -66 Q 40 -68 44 -46 L 40 -20 Q 62 0 50 30 Q 20 50 -56 34 Z" fill="${SK.skin}" stroke="#c99a7e" stroke-width="5" stroke-linejoin="round"/><path d="M -10 6 Q 14 -18 36 4" fill="none" stroke="#c99a7e" stroke-width="5" stroke-linecap="round"/>`;
const warnIcon = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });

// ---------- 場面 ----------
const SCENES = [];
