
// この動画の題（左上のバッジと、キャラクターの出かたを決める乱数のもとになる）
const TOPIC = 'ピアノ';
const topBadge = (night = false) => {
  const str = 'みのまわり図鑑 ｜ ' + TOPIC, size = 30, ls = 0.06, w = tw(str, size, 700, ls) + 64;
  return `<g transform="translate(70 70)"><rect x="0" y="-34" width="${w}" height="68" rx="34" fill="${night ? 'rgba(255,250,240,0.14)' : 'rgba(255,250,240,0.82)'}"/>
   ${ctext(w / 2, 2, str, { size, w: 700, fill: night ? '#f4efe2' : C.accent, ls })}</g>`;
};

// ---------- ピアノの道具 ----------
const PN = { wood: '#d2a56c', woodD: '#9a6b3a', rail: '#6b4a2f', key: '#fffdf6', keyEdge: '#bdb39e', felt: '#f8f3e6', feltD: '#cfc4aa', str: '#b8922a', dampTop: '#3a2f2a', body: '#2b2320', skin: '#f6c9a8', skinD: '#e0a882', panel: '#f6ecd8', gold: '#d9b24a' };
const MECH = { x: 760, y: 590, s: 1.2 };
const mechXY = (lx, ly) => [MECH.x + lx * MECH.s, MECH.y + ly * MECH.s];
// 鍵盤を押す・はなす時刻から、部品の位置を決める。presses = [[押す秒, はなす秒], ...]、pedals = [[ふむ秒, はなす秒], ...]
function pianoSim(t, presses, { slow = 1, pedals = [] } = {}) {
  const kd = 0.14 * slow, fl = 0.07 * slow, fb = 0.14 * slow, ku = 0.12;
  let key = 0, ham = 0, vib = 0, hit = 0;
  const ped = pedals.reduce((m, [a, b]) => Math.max(m, Math.min(prog(t, a, 0.2), 1 - prog(t, b, 0.15))), 0);
  for (const [a, b] of presses) {
    const k = Math.min(eio(prog(t, a, kd)), 1 - prog(t, b, ku));
    key = Math.max(key, k);
    let h = 0.7 * k;
    const th = a + kd + fl;
    if (t > a + kd && t < b) { const u = t - a - kd; h = u < fl ? 0.7 + 0.3 * (u / fl) : 0.7 + 0.3 * (1 - eo(clamp((u - fl) / fb))); }
    ham = Math.max(ham, h);
    if (t >= th) {
      let td = b + 0.08;
      for (const [pa, pb] of pedals) if (td > pa && td < pb) td = pb + 0.1;
      const v = Math.exp(-(Math.min(t, td) - th) * 0.3) * (t > td ? Math.exp(-(t - td) * 14) : 1);
      vib = Math.max(vib, v);
      hit = Math.max(hit, 1 - clamp((t - th) / 0.3));
    }
  }
  return { key, ham, damp: Math.max(key, ped), vib, hit };
}
// ゆび（先が下を向く。先っぽが 0,0）
const fingerDown = () => `<rect x="-24" y="-190" width="48" height="190" rx="24" fill="${PN.skin}" stroke="${PN.skinD}" stroke-width="4"/><rect x="-14" y="-40" width="28" height="26" rx="10" fill="#fde4d2"/>`;
// ふるえる弦（x0〜x1、ふるえの大きさ amp）
function vibString(x0, x1, y, amp, t, { w = 6, col = PN.str } = {}) {
  const mx = (x0 + x1) / 2, a = amp * Math.sin(t * 46);
  let o = '';
  if (amp > 0.6) o += `<path d="M ${x0} ${y} Q ${mx} ${y + amp * 2} ${x1} ${y} Q ${mx} ${y - amp * 2} ${x0} ${y} Z" fill="${col}" opacity="0.28"/>`;
  o += `<path d="M ${x0} ${y} Q ${mx} ${y + a * 2} ${x1} ${y}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  return o;
}
// ハンマー（軸が 0,0、柄は左へ。フェルトの先は (-300,-95)）
const hammerShape = (glow = 0) => `<rect x="-300" y="-9" width="300" height="18" rx="6" fill="${PN.wood}" stroke="${PN.woodD}" stroke-width="3"/>
  <rect x="-318" y="-52" width="36" height="74" rx="6" fill="${PN.woodD}"/>
  <path d="M -338 -30 Q -338 -95 -300 -95 Q -262 -95 -262 -30 Q -300 -8 -338 -30 Z" fill="${PN.felt}" stroke="${glow > 0 ? C.red : PN.feltD}" stroke-width="${4 + 4 * glow}"/>
  <circle r="11" fill="${PN.rail}"/>`;
// 横から見たアクション（わかりやすくした絵）。st = { key, ham, damp, vib, hit }（どれも 0〜1）
//   po: 鍵盤いがいの部品のこさ。finger: ゆびのこさ。labels: { key, ham, str, damp } 名前のこさ。hi: 赤くふちどる部品
function pianoAction(st, t, { po = 1, finger = 0, labels = {}, hi = null } = {}) {
  const { key = 0, ham = 0, damp = 0, vib = 0, hit = 0 } = st;
  const rad = Math.PI / 180, ka = 3.6 * key;
  const hAng = h => lerp(-17.6, 10.7, h);
  let o = '';
  // 台
  o += `<rect x="-580" y="172" width="1260" height="30" rx="8" fill="${PN.rail}"/>`;
  o += `<path d="M -26 172 L 0 130 L 26 172 Z" fill="${PN.rail}"/>`;
  let p = '';
  // 弦
  p += `<rect x="-92" y="-322" width="34" height="44" rx="8" fill="${PN.rail}"/><rect x="738" y="-322" width="34" height="44" rx="8" fill="${PN.rail}"/>`;
  p += vibString(-60, 740, -300, 13 * vib, t);
  // ダンパー
  const dl = 600 * Math.sin(3.6 * damp * rad);
  p += `<line x1="600" y1="${-300 - dl}" x2="600" y2="${78 - dl}" stroke="#8d8676" stroke-width="6"/>`;
  p += `<g transform="translate(600 ${-dl})"><rect x="-42" y="-352" width="84" height="30" rx="8" fill="${PN.dampTop}"/><rect x="-38" y="-324" width="76" height="22" rx="5" fill="${PN.felt}" stroke="${hi === 'damp' ? C.red : PN.feltD}" stroke-width="${hi === 'damp' ? 7 : 3}"/></g>`;
  // ウイペン（中つぎの部品）
  const rise = 330 * Math.sin(ka * rad), wa = Math.atan2(rise, 190) / rad;
  p += `<rect x="512" y="62" width="16" height="112" fill="${PN.rail}"/>`;
  p += `<g transform="translate(520 62) rotate(${wa})"><rect x="-236" y="-12" width="250" height="24" rx="8" fill="${PN.wood}" stroke="${PN.woodD}" stroke-width="3"/><circle r="9" fill="${PN.rail}"/></g>`;
  // つき上げ棒：ウイペンの上から、ハンマーの柄の下まで
  const hj = hAng(0.7 * key) * rad, jx = 470 + (-110 * Math.cos(hj) - 8 * Math.sin(hj)), jy = -150 + (-110 * Math.sin(hj) + 8 * Math.cos(hj));
  const bx = 520 - 150 * Math.cos(wa * rad), by = 62 - 150 * Math.sin(wa * rad) - 12;
  p += `<line x1="${bx}" y1="${by}" x2="${jx}" y2="${jy + 6}" stroke="${PN.woodD}" stroke-width="20" stroke-linecap="round"/>`;
  // ハンマー
  p += `<rect x="448" y="-176" width="84" height="52" rx="8" fill="${PN.rail}"/>`;
  p += `<g transform="translate(470 -150) rotate(${hAng(ham)})">${hammerShape(hi === 'ham' ? 1 : 0)}</g>`;
  if (hit > 0) for (let i = 0; i < 5; i++) { const a = (-150 + i * 30) * rad, r0 = 26 + (1 - hit) * 30; p += `<line x1="${193 + Math.cos(a) * r0}" y1="${-312 + Math.sin(a) * r0}" x2="${193 + Math.cos(a) * (r0 + 26)}" y2="${-312 + Math.sin(a) * (r0 + 26)}" stroke="${C.yellow}" stroke-width="8" stroke-linecap="round" opacity="${hit}"/>`; }
  o += `<g opacity="${po}">${p}</g>`;
  // 鍵盤
  o += `<g transform="translate(0 112) rotate(${-ka})"><rect x="-540" y="-20" width="1180" height="40" rx="8" fill="${PN.wood}" stroke="${hi === 'key' ? C.red : PN.woodD}" stroke-width="${hi === 'key' ? 7 : 3}"/>
    <rect x="-540" y="-34" width="300" height="54" rx="8" fill="${PN.key}" stroke="${hi === 'key' ? C.red : PN.keyEdge}" stroke-width="${hi === 'key' ? 7 : 4}"/>
    <g opacity="${po}"><rect x="318" y="-36" width="24" height="18" rx="5" fill="${PN.woodD}"/><rect x="588" y="-36" width="24" height="18" rx="5" fill="${PN.woodD}"/></g>
    ${finger > 0 ? `<g transform="translate(-440 ${-34 - (1 - key) * 46}) rotate(${ka})" opacity="${finger}">${fingerDown()}</g>` : ''}</g>`;
  // 名前
  const lb = (k, x, y, s, lx, ly) => (labels[k] > 0 ? `<g opacity="${labels[k]}"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>${g(badge(s, { fill: C.ink, size: 32, pad: 24 }), { x, y })}</g>` : '');
  o += lb('key', -160, 30, 'けんばん', -260, 80) + lb('str', -200, -300, 'げん', -96, -300) + lb('ham', 20, -160, 'ハンマー', 130, -180 + (-60 * ham)) + lb('damp', 600, -440 - dl * 0.3, 'ダンパー', 600, -356 - dl);
  return o;
}
const mech = (st, t, opt) => `<g transform="translate(${MECH.x} ${MECH.y}) scale(${MECH.s})">${pianoAction(st, t, opt)}</g>`;
// 上から見た白と黒の鍵盤（n 本の白い鍵盤）。down = { 番号: おしこみ 0〜1 }
function keysRow(x, y, w, h, n, down = {}) {
  const kw = w / n; let o = `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="10" fill="${PN.body}"/>`;
  for (let i = 0; i < n; i++) { const d = down[i] || 0; o += `<rect x="${x + i * kw + 2}" y="${y}" width="${kw - 4}" height="${h}" rx="6" fill="${mix(PN.key, '#ffe08a', d)}" stroke="${PN.keyEdge}" stroke-width="2"/>`; }
  for (let i = 0; i < n - 1; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) o += `<rect x="${x + (i + 1) * kw - kw * 0.3}" y="${y}" width="${kw * 0.6}" height="${h * 0.6}" rx="5" fill="#26211e"/>`;
  return o;
}
const noteMark = (x, y, s, col, o = 1) => g(text(0, 0, '♪', { size: 90, w: 900, fill: col }), { x, y, s, o });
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
