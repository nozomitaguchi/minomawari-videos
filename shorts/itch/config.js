// かゆみ ショート：縦の画面（1080×1920）用に描いた場面。道具（うで・ふくらみ・手・かゆいギザギザ・脳・ばくはつの文字）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const lab2 = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
const spark = (x, y, r, o, col) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const zz = (x, y, s, r, col, o = 1) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})" d="M -30 0 l 10 -14 l 10 14 l 10 -14 l 10 14 l 10 -14 l 10 14" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(o)}"/>`;
// かゆい ギザギザ（k が 大きいほど 大きく 多く）
function itchV(x, y, t, k = 1, o = 1, R = 90) {
  if (o <= 0.01 || k <= 0.01) return '';
  const n = k > 1.3 ? 7 : 5; let s = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.12 + 0.76 * i / (n - 1)), rr = (R + (i % 2) * R * 0.3) * (0.8 + 0.25 * k) + Math.sin(t * 9 + i * 2) * 6;
    s += zz(x + Math.cos(a) * rr * 1.3, y + Math.sin(a) * rr, 0.6 + 0.3 * k, a * 180 / Math.PI + 90 + Math.sin(t * 11 + i) * 8, IT.itch, o);
  }
  return s;
}
// ばくはつの 文字
function boom(x, y, str, t, st, { col = IT.itchDk, size = 60, end = 1e9, shake = 0 } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="#fff" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}

// ---------- たての からだの 図（ひふ → せきずい → 脳） ----------
const CX = 540, BRY = 520, JY = 1010;           // せきずいの x、脳の y、神経が せきずいに 入る y
const BUMP = [215, 1086];                        // さされた ところ（ひふの 上）
const NPV = [[215, 1096], [330, 1080], [440, 1050], [CX, JY], [CX, 820], [CX, 640]];
const SEG = NPV.slice(1).map((p, i) => Math.hypot(p[0] - NPV[i][0], p[1] - NPV[i][1]));
const TOT = SEG.reduce((a, b) => a + b, 0), UJ = (SEG[0] + SEG[1] + SEG[2]) / TOT;
function ptAt(s) {
  s = Math.max(0, Math.min(TOT, s));
  for (let i = 0; i < SEG.length; i++) {
    if (s <= SEG[i] || i === SEG.length - 1) { const a = NPV[i], b = NPV[i + 1], u = SEG[i] ? s / SEG[i] : 0; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    s -= SEG[i];
  }
}
// 合図の なみ（u: 0〜1 で 道の どこ）
function waveV(u, { len = 140, amp = 13, col = IT.itch, w = 10, o = 1, cyc = 2.5, stopAt = 2 } = {}) {
  if (o <= 0.01 || u <= 0 || u >= 1) return '';
  const c = u * TOT, n = 26; let d = '';
  for (let i = 0; i <= n; i++) {
    const s = c - len / 2 + len * i / n; if (s < 0 || s > TOT || s > stopAt * TOT) continue;
    const [x, y, a] = ptAt(s), off = Math.sin(i / n * Math.PI * 2 * cyc) * amp * Math.sin(Math.PI * i / n);
    d += (d ? ' L ' : 'M ') + (x - Math.sin(a) * off).toFixed(1) + ' ' + (y + Math.cos(a) * off).toFixed(1);
  }
  return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(o)}"/>` : '';
}
// 体の 図（せぼね・せきずい・神経・ひふ・脳）。glow: 脳の 光、gcol: 光の 色
function bodyV(t, { glow = 0, gcol = IT.itch, red = 0, itchK = 1 } = {}) {
  let s = '';
  // せぼねと せきずい
  for (let y = 660; y < 1180; y += 50) s += `<rect x="${CX - 50}" y="${y}" width="100" height="38" rx="13" fill="${IT.bone}" stroke="${IT.boneDk}" stroke-width="4"/>`;
  s += `<line x1="${CX}" y1="600" x2="${CX}" y2="1190" stroke="${IT.cordDk}" stroke-width="28" stroke-linecap="round"/><line x1="${CX}" y1="600" x2="${CX}" y2="1190" stroke="${IT.cord}" stroke-width="19" stroke-linecap="round"/>`;
  // ひふ（左下）
  s += `<rect x="30" y="1090" width="400" height="140" rx="40" fill="${IT.skin}" stroke="${IT.skinLn}" stroke-width="5"/>`;
  // 神経
  s += `<path d="M ${NPV.map(p => p.join(' ')).join(' L ')}" fill="none" stroke="${IT.nerve}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += bump(BUMP[0], 1092, 56, 1, red) + itchV(BUMP[0], 1070, t, itchK, itchK > 0.05 ? 1 : 0, 60);
  // 脳
  if (glow > 0.01) s += `<circle cx="${CX}" cy="${BRY}" r="${150 + glow * 30 + Math.sin(t * 8) * 6 * glow}" fill="${gcol}" opacity="${0.22 * Math.min(glow, 1.4)}"/>`;
  s += g(BRAIN, { x: CX, y: BRY, s: 0.95 });
  return s;
}
const tagsV = (t, st) => lab2(820, 470, 'のう', prog(t, st, 0.3), { col: IT.brainDk, size: 40 }) + lab2(790, 860, 'せきずい', prog(t, st + 0.2, 0.3), { col: IT.cordDk, size: 40 }) + lab2(200, 860, 'かゆい ところ', prog(t, st + 0.4, 0.3), { col: IT.itchDk, size: 34 });
// かゆみの なみを 流しつづける
function itchStreamV(t, start, { dt = 0.8, T = 2.4, gate = () => 0, strong = () => 0 } = {}) {
  let s = '';
  for (let i = 0; i < 40; i++) {
    const t0 = start + i * dt; if (t0 > t) break;
    const u = (t - t0) / T; if (u >= 1) continue;
    const gk = gate(t0 + UJ * T), sk = strong(t0);
    s += waveV(u, { stopAt: gk > 0.5 ? UJ : 2, amp: 13 + sk * 9, w: 10 + sk * 6, len: 140 + sk * 40, o: gk > 0.5 && u > UJ ? 0 : 1 });
  }
  return s;
}
// かく 手（小さく。ゆびさきが ふくらみ）
const scratchHand = (t, x, y, on, s = 0.5) => on <= 0.01 ? '' : g(HAND_S, { x: x + Math.sin(t * 16) * 26 * on, y: y - (1 - on) * 200, s, r: -14, o: on });

window.SHORT = {
  words: ['かゆく', 'すっと', '痛く', '痛み', 'しずめます', 'セロトニン', '元気', '強く', '傷', 'かゆみのもと', '輪'],
  capMax: 11,
  override: {
    // 1. かくと すっとして気持ちがいい。でも少したつと、前よりもっとかゆくなる。どうして？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const PX = 80, PY = 420, PW = 920, PH = 640;
      out += `<clipPath id="ihk"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="44"/></clipPath><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="44" fill="#fff" filter="url(#shadow)"/>`;
      let p = `<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" fill="#eaf4ec"/>`;
      p += `<rect x="40" y="740" width="1000" height="200" rx="100" fill="${IT.skin}"/><path d="M 140 920 L 940 920" stroke="${IT.skinSh}" stroke-width="12" stroke-linecap="round" opacity="0.6"/>`;
      const s0 = cue(0) + 0.2, s1 = cueE(0) - 0.6;               // かいている あいだ
      const sc = Math.min(prog(t, s0, 0.3), 1 - prog(t, s1, 0.4));
      const k1 = prog(t, at(1, 0.45), 1.6);                     // もっと かゆく
      const itK = lerp(1, 0.25, prog(t, s1 - 0.4, 0.6)) + k1 * 1.4;
      const red = prog(t, s0 + 0.6, 1.0) * 0.6 + k1 * 0.4;
      p += bump(540, 746, 80, 1 + k1 * 0.25, red);
      p += itchV(540, 712, t, itK, 1, 110);
      p += g(HAND, { x: 560 + Math.sin(t * 16) * 34 * sc, y: 730 - (1 - sc) * 420, s: 0.8, r: -8, o: sc > 0.01 ? 1 : 0 });
      out += `<g clip-path="url(#ihk)">${p}</g>`;
      // すっ
      const rO = Math.min(prog(t, s1 - 0.3, 0.3), 1 - prog(t, at(1, 0.3), 0.4));
      for (let i = 0; i < 5; i++) out += spark(540 + Math.cos(i * 1.3) * 230, 640 + Math.sin(i * 2.1) * 90, 22 + (i % 2) * 10, rO * (0.6 + 0.4 * Math.sin(t * 5 + i)), IT.cold);
      out += boom(800, 520, 'すっ', t, s1 - 0.3, { col: IT.coldDk, size: 64, end: at(1, 0.3) });
      out += lab2(540, 500, 'すこし たつと…', prog(t, cue(1) + 0.3, 0.3) * (1 - prog(t, cue(3), 0.3)), { col: C.muted, size: 40 });
      out += boom(540, 1000, 'もっと かゆい！', t, at(1, 0.6), { size: 58, shake: 3, end: cue(2) + 0.2 });
      out += kidShow('S', t, 900, 1250, { s: 0.55, start: cue(2) - 0.6, n: 0, side: 'left', size: 36 });
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke"' }), t, cue(3) + 0.4, 860, 540);
      return out;
    },
    // 2. かくと ちょっぴり痛くなる。その痛みの合図が、せきずいで かゆみの合図をしずめる。だから すっとする
    relief(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const gT = at(1, 0.45);                                   // しずめる
      const pS = cue(0) + 1.2;
      const gate = tt => tt > gT ? 1 : 0;
      const calm = prog(t, cue(2), 0.8);
      out += bodyV(t, { glow: lerp(0.9, 0, calm) + 0.3 * Math.sin(t * 6) ** 2 * (1 - calm), itchK: lerp(1, 0.35, calm) });
      out += tagsV(t, 0.2);
      out += itchStreamV(t, 0.3, { gate });
      // 痛みの なみ（赤）
      for (let i = 0; i < 30; i++) { const t0 = pS + i * 0.7; if (t0 > t) break; const u = (t - t0) / 1.6 * UJ; if (u < UJ) out += waveV(u, { col: IT.pain, amp: 8, cyc: 4, len: 110, w: 9 }); }
      out += scratchHand(t, BUMP[0] + 20, 1080, Math.min(prog(t, cue(0) + 0.3, 0.3), 1 - prog(t, cueE(2), 0.3)), 0.5);
      out += lab2(390, 960, 'いたっ', prog(t, cue(0) + 1.4, 0.3) * (1 - prog(t, cue(1), 0.3)), { col: IT.pain, size: 38 });
      // せきずいの とびら
      const gk = back(prog(t, gT, 0.4));
      if (gk > 0.01) out += g(`<circle r="46" fill="#fff" stroke="${IT.pain}" stroke-width="8"/><path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke="${IT.pain}" stroke-width="10" stroke-linecap="round"/>`, { x: CX, y: JY - 70, s: gk });
      out += lab2(800, 1080, 'かゆみを しずめる', prog(t, gT + 0.3, 0.3), { col: IT.painDk, size: 38 });
      // すっ
      for (let i = 0; i < 6; i++) out += spark(CX + Math.cos(i * 1.05) * 200, BRY + Math.sin(i * 1.05) * 140, 20 + (i % 2) * 10, calm * (0.6 + 0.4 * Math.sin(t * 5 + i)), IT.cold);
      out += boom(860, 620, 'すっ', t, cue(2) + 0.4, { col: IT.coldDk, size: 64 });
      return out;
    },
    // 3. でも 脳は 痛みをおさえようとして「セロトニン」を出す。かゆみの神経まで 元気にしてしまう。かゆみが前より強くなる
    sero(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const sT = cue(0) + 1.4, oT = at(1, 0.35), strongT = cue(1) + 0.2;
      const gate = tt => tt < oT ? 1 : 0;
      const strong = tt => prog(tt, strongT, 1.2);
      const glow = lerp(0.1, 1.4, prog(t, oT + 0.6, 1.2));
      out += bodyV(t, { glow, red: 0.4, itchK: lerp(0.35, 1.7, prog(t, cue(2), 1.0)) });
      out += lab2(820, 470, 'のう', 1, { col: IT.brainDk, size: 40 }) + lab2(790, 860, 'せきずい', 1, { col: IT.cordDk, size: 40 });
      out += itchStreamV(t, -1.5, { gate, strong });
      out += scratchHand(t, BUMP[0] + 20, 1080, 1 - prog(t, cue(1), 0.4), 0.5);
      // とびら（ひらく）
      const gO = 1 - prog(t, oT, 0.4);
      if (gO > 0.01) out += g(`<circle r="46" fill="#fff" stroke="${IT.pain}" stroke-width="8"/><path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke="${IT.pain}" stroke-width="10" stroke-linecap="round"/>`, { x: CX, y: JY - 70, o: gO, s: lerp(0.6, 1, gO) });
      // セロトニン（むらさきの つぶ）が 脳から せきずいへ
      for (let i = 0; i < 26; i++) {
        const t0 = sT + i * 0.22; if (t0 > t) break;
        const age = t - t0, side = (i % 3 - 1) * 30;
        const y = BRY + 90 + Math.min(age * 220, JY - 70 - BRY - 90 + (i % 4) * 30), x = CX + side + Math.sin(age * 3 + i) * 14;
        const o = Math.min(1, age * 4) * (1 - prog(age, 3.6, 0.6));
        if (o > 0.01) out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${IT.sero}" stroke="${IT.seroDk}" stroke-width="3" opacity="${o}"/>`;
      }
      out += lab2(250, 600, 'セロトニン', prog(t, sT + 0.2, 0.3), { col: IT.seroDk, size: 42 });
      out += lab2(822, 1080, 'かゆみの しんけいが げんきに', prog(t, oT + 0.2, 0.3) * (1 - prog(t, cue(2), 0.3)), { col: IT.seroDk, size: 30 });
      out += boom(730, 700, 'もっと かゆい！', t, cue(2) + 0.3, { size: 54, shake: 3 });
      return out;
    },
    // 4. かゆい→かく→もっとかゆい。ぐるぐる回る 輪
    loop(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const rT = cue(0) + 0.1, rk = eio(prog(t, rT, 0.7));
      const cS = lerp(1, 0.62, rk), CY = lerp(800, 740, rk);
      // まん中：かいて 赤くなった ところ
      let c = `<rect x="-300" y="0" width="600" height="190" rx="60" fill="${IT.skin}" stroke="${IT.skinLn}" stroke-width="5"/>`;
      c += bump(0, 6, 100, 1.1, 0.9);
      for (let i = 0; i < 0; i++) {
        const t0 = cue(0) + 1.2 + i * 0.35; if (t0 > t) break;
        const age = (t - t0) % 3.2, x = (i % 3 - 1) * 60 + Math.sin(age * 2 + i) * 12, y = -40 - age * 70;
        c += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="${IT.hist}" stroke="${IT.histDk}" stroke-width="3" opacity="${Math.min(1, age * 4) * (1 - prog(age, 2.4, 0.8))}"/>`;
      }
      out += g(c, { x: 540, y: CY, s: cS });
      // 輪
      if (rk > 0.01) {
        const R = 250, rot = (t - rT) * 50;
        let r = `<circle cx="540" cy="${CY}" r="${R}" fill="none" stroke="${IT.itchLt}" stroke-width="22" opacity="${rk}"/>`;
        for (let i = 0; i < 3; i++) {
          const a = (rot + i * 120 + 60) * Math.PI / 180, x = 540 + Math.cos(a) * R, y = CY + Math.sin(a) * R;
          r += `<path d="M -22 -24 L 22 0 L -22 24 Z" fill="${IT.itch}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(1)})" opacity="${rk}"/>`;
        }
        out += r;
        const nodes = [['かゆい', -90, IT.itch], ['かく', 30, IT.pain], ['もっと かゆい', 150, IT.itchDk]];
        nodes.forEach(([str, deg, col], i) => {
          const a = deg * Math.PI / 180;
          out += pop(badge(str, { fill: col, size: 48, pad: 34 }), t, at(0, 0.05 + i * 0.18), 540 + Math.cos(a) * R, CY + Math.sin(a) * R);
        });
      }
      out += kidShow('K', t, 860, 1250, { s: 0.6, start: cue(1) - 0.6, n: 0, side: 'left', size: 36 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(bump(0, 0, 100, 1.1, 0.6) + itchV(0, -30, t, 1.2, 1, 120), { x: 540, y: 1000 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'のうの いたみどめが', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'かゆみも つよく した！', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('つめで かきむしらないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
