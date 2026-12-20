// みずの なかの こえ ショート：縦の画面（1080×1920）用に描いた場面。道具（およぐ こ・よこがお・あわ・こえの なみ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
// プールの かべ と みず（縦の画面いっぱい）
function poolV(t, top, id) {
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UV.water}"/><stop offset="1" stop-color="${UV.water2}"/></linearGradient>`;
  s += `<rect width="${W}" height="${top + 30}" fill="${UV.wall}"/>`;
  for (let x = 60; x < W; x += 160) s += `<line x1="${x}" y1="0" x2="${x}" y2="${top + 30}" stroke="${UV.wallLn}" stroke-width="4"/>`;
  for (let y = top - 130; y > 0; y -= 140) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${UV.wallLn}" stroke-width="4"/>`;
  s += `<path d="M ${surfPts(t, top, 0, W)} L ${W} 1920 L 0 1920 Z" fill="url(#${id})"/>`;
  for (let i = 0; i < 4; i++) { const x = 120 + i * 300 + Math.sin(t * 0.5 + i) * 30; s += `<path d="M ${x} ${top} L ${x + 90} ${top} L ${x - 110} 1920 L ${x - 270} 1920 Z" fill="#fff" opacity="0.08"/>`; }
  return s;
}
const surfLine = (t, top) => `<path d="M ${surfPts(t, top, 0, W)} L ${W} 1920 L 0 1920 Z" fill="${UV.water2}" opacity="0.2"/><path d="M ${surfPts(t, top, 0, W)}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.95"/>`;
const waterFull = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UV.water}"/><stop offset="1" stop-color="${UV.water2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
// たてに すすむ なみ（よこに のびた こ）。y0 → y1 へ
function frontsV(y0, y1, x, h, { col = UV.voice, w = 14, gap = 90, dist = 1e9, o = 1, fadeTo = 1 } = {}) {
  const dir = Math.sign(y1 - y0), len = Math.abs(y1 - y0); let s = '';
  if (dist <= 0) return '';
  for (let d = ((dist % gap) + gap) % gap; d <= Math.min(len, dist); d += gap) {
    const y = y0 + dir * d, u = d / len, op = o * Math.min(1, d / 60 + 0.1) * lerp(1, fadeTo, u) * Math.min(1, (len - d) / 40 + 0.25);
    s += `<path d="M ${x - h} ${y.toFixed(1)} Q ${x} ${(y + dir * h * 0.4).toFixed(1)} ${x + h} ${y.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`;
  }
  return s;
}

window.SHORT = {
  words: ['おーい', 'ぶくぶく', 'あわ', 'お話', '空気', '水', 'さかいめ', 'はね返って', '1000', '1くらい', '軽い', '重い', 'ほとんど動きません'],
  capMax: 11,
  override: {
    // 1. プールで もぐって「おーい」。でも あわが でるだけ。どうして おはなし できない？
    hook(t) {
      const TOP = 640, c0 = cue(0), c1 = cue(1), cb = cue(2), c3 = cue(3);
      const To = cueE(0) - 1.3;
      const d = eio(prog(t, c0 + 0.3, 1.3)) * (1 - eio(prog(t, cb - 1.2, 0.9)));
      const SX = 290, BX = 800, SCL = 0.8, sy = lerp(570, 940, d) + Math.sin(t * 1.7) * 6 * d, by = lerp(578, 960, d) + Math.sin(t * 1.5 + 1) * 6 * d;
      const isUp = t > cb - 0.6, calling = t > To && t < c1 + 0.3, puzzled = t > c1 + 1.3;
      let out = poolV(t, TOP, 'whv');
      out += g(swimmer('S', t, 'hsv', { arm: calling ? 'cup' : isUp ? 'wave' : 'down', talk: calling ? 1 : 0, mouth: !isUp && t > c1 ? 'o' : 'smile', look: [8, 0], kick: d }), { x: SX, y: sy, s: SCL, r: 5 * d });
      out += g(swimmer('B', t, 'hbv', { arm: puzzled && !isUp ? 'shrug' : 'down', eyes: puzzled && !isUp ? 'wide' : 'open', mouth: isUp ? (talking('B') ? 'open' : 'smile') : puzzled ? 'flat' : 'smile', look: [-8, 0], kick: d }), { x: BX, y: by, s: SCL, r: -4 * d });
      out += surfLine(t, TOP);
      // こえの なみ（すぐ きえる）と「おーい」
      out += waves(SX + 30, sy + 28, 0, { rmin: 60, rmax: 60 + 220 * eo(prog(t, To, 0.9)), gap: 46, span: 50, off: t * 150, o: win(t, To, c1 + 0.4, 0.3), fade: 1 });
      const oi = win(t, To, c1 + 0.5, 0.3);
      if (oi > 0) out += big(SX + 250 + Math.sin(t * 7) * 6, 780 + Math.cos(t * 5) * 5, 'おーい', 100, UV.voice, { o: oi, r: -6, s: lerp(0.6, 1, back(prog(t, To, 0.4))) });
      // あわ
      out += bubbles(t, To + 0.3, cb - 1.3, SX + 24, sy + 40, TOP, { dt: 0.13, dx: 110, seed: 3 });
      out += pop(big(0, 0, 'ぶくぶく', 80, UV.waterDk), t, c1 + 0.7, 330, 700, { end: cb - 1.1 });
      out += pop(big(0, 0, '？', 130, C.ochre), t, c1 + 1.5, BX + 10, 760, { end: cb - 1.1 });
      // おとうとの 吹き出し（かおを 出してから）
      out += talkBubble('B', BX - 190, 450, BX - 40, by - 70, 40);
      out += pop(big(0, 0, '？', 200, C.ochre), t, c3 + 1.2, 545, 930);
      return out;
    },
    // 2. みずの なかで こえを だすと、くうきは あわに なって にげる。でも わけは それだけでは ない
    bubbles(t) {
      const c0 = cue(0), c1 = cue(1), TOPL = 470;
      const HX = 330, HY = 800, HS = 1.15, MX = HX + 156 * HS, MY = HY + 86 * HS;
      const PM = [[-10, 264], [-10, 122], [26, 92], [150, 86], [560, 86]];
      let b = `<rect width="${W}" height="1920" fill="${UV.wall}"/>` + `<path d="M ${surfPts(t, TOPL, 0, W)} L ${W} 1920 L 0 1920 Z" fill="${UV.water}"/>` + `<rect x="0" y="${TOPL + 200}" width="${W}" height="1300" fill="${UV.water2}" opacity="0.35"/>`;
      b += g(profile(t, { m: 0.85, body: true, air: '#fff', fold: 0.2 + 0.3 * Math.sin(t * 31) ** 2 }) + airDots(t, PM, 4, 0.3, { s1: 420 }), { x: HX, y: HY, s: HS });
      b += surfLine(t, TOPL);
      b += bubbles(t, c0 + 0.6, 1e9, MX + 6, MY + 36, TOPL + 6, { dt: 0.15, dx: 160, seed: 11, rmax: 30 });
      b += pop(big(0, 0, 'ぶくぶく', 80, UV.waterDk), t, c0 + 1.6, 820, 640, { end: c1 + 0.2 });
      b += pop(lab(0, 0, 'あわに なって にげる', 1, { col: UV.waterDk, size: 46 }), t, lerp(c0, cueE(0), 0.6), 700, 1200);
      b += pop(lab(0, 0, 'でも、わけは それだけじゃ ない', 1, { col: C.redUi, size: 44 }), t, c1 + 0.4, 540, 560);
      return b;
    },
    // 3. こえの ふるえは くちの なかの くうきで うまれる → まわりの みずへ うつれず、さかいめで ほとんど はねかえる（1000の うち 1くらい）→ かるい くうきでは おもい みずは うごかない
    boundary(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let out = '';
      // A：みずの なかの よこがお。くちの なかは くうき、まわりは みず
      const aO = 1 - prog(t, c2 - 0.5, 0.4);
      if (aO > 0) {
        let a = waterFull('wbav');
        const HX = 390, HY = 760, HS = 1.3, LX = HX + 152 * HS, LY = HY + 86 * HS;
        const shrug = t > c1 + 3.4;
        a += g(swimmer('B', t, 'bfrv', { look: [-9, 0], arm: shrug ? 'shrug' : 'down', mouth: shrug ? 'flat' : 'smile', eyes: shrug ? 'wide' : 'open' }), { x: 900, y: 650 + Math.sin(t * 1.5) * 8, s: 0.5 });
        const vib = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 5);
        let h = profile(t, { m: 0.85, air: '#fff', fold: 0.1 + 0.4 * vib });
        h += waves(-24, 92, 0, { rmin: 44, rmax: 168, gap: 30, span: 22, w: 7, off: t * 90, o: prog(t, c0 + 0.3, 0.4), fade: 0.2 });
        a += g(h, { x: HX, y: HY, s: HS });
        a += tag(HX + 84 * HS, HY + 96 * HS, 330, 1180, 'くちの なかは「くうき」', prog(t, c0 + 1.4, 0.3) * (1 - prog(t, c1 + 3.0, 0.3)), { col: UV.voiceDk, size: 44 });
        a += pop(lab(0, 0, 'まわりは「みず」', 1, { col: UV.waterDk, size: 50 }), t, c1 + 1.6, 540, 450);
        const k = eo(prog(t, c1 + 0.5, 1.4));
        if (k > 0) {
          const x2 = lerp(LX + 30, 860, k), y2 = lerp(LY, 720, k);
          a += `<line x1="${LX + 30}" y1="${LY}" x2="${x2 - 14}" y2="${y2 + 10}" stroke="${UV.voice}" stroke-width="10" stroke-dasharray="6 22" stroke-linecap="round"/>` + arrow2(x2 - 24, y2 + 16, x2, y2, UV.voice, 10);
          a += g(lab(0, 0, 'ともだちへ', 1, { col: UV.voiceDk, size: 40 }), { x: 870, y: 1000, o: prog(t, c1 + 1.2, 0.3) });
        }
        const ro = prog(t, c1 + 3.2, 0.3);
        if (ro > 0) a += g(`<circle cx="${LX}" cy="${LY}" r="${58 + Math.sin(t * 6) * 6}" fill="none" stroke="${C.yellow}" stroke-width="10"/>`, { o: ro }) + tag(LX + 20, LY + 54, 540, 1180, 'ここで くうきから みずへ', ro, { col: C.ink, size: 44 });
        out += g(a, { o: aO });
      }
      // B：さかいめで はねかえる（うえが くうき、したが みず）
      const BY = 820, bO = win(t, c2 - 0.4, c5 - 0.3, 0.4);
      if (bO > 0) {
        let b = `<rect width="${W}" height="1920" fill="#fffdf6"/><linearGradient id="wbbv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UV.water}"/><stop offset="1" stop-color="${UV.water2}"/></linearGradient><rect y="${BY}" width="${W}" height="${1920 - BY}" fill="url(#wbbv)"/>`;
        b += `<line x1="0" y1="${BY}" x2="${W}" y2="${BY}" stroke="${UV.waterDk}" stroke-width="10"/>`;
        const T0 = c2 + 0.5, v = 200, dist = (t - T0) * v, L = BY - 440;
        b += frontsV(440, BY, 380, 68, { dist, gap: 70 });
        b += frontsV(BY, 440, 700, 68, { col: UV.back, dist: dist - L, gap: 70 });
        b += frontsV(BY, 1220, 380, 52, { w: 5, o: 0.6, dist: dist - L, fadeTo: 0, gap: 70 });
        for (let i = 0; i < 3; i++) { const u = ((dist - L) / 70 + 0.02) % 1; if (dist > L) b += impact(380 + (i - 1) * 54, BY, clamp(u * 1.6), C.yellow, 26); }
        b += lab(150, 470, 'くうき', 1, { col: C.ink, size: 48 }) + lab(150, 900, 'みず', 1 - prog(t, c3 - 0.2, 0.3), { col: UV.waterDk, size: 48 });
        b += pop(badge('さかいめ', { fill: UV.waterDk, size: 44 }), t, c2 + 1.6, 170, BY - 60);
        b += pop(lab(0, 0, 'ほとんど はねかえる', 1, { col: UV.backDk, size: 46 }), t, c2 + 3.4, 760, 470, { end: c4 - 0.3 });
        b += pop(lab(0, 0, 'とおるのは ほんの すこし', 1, { col: UV.voiceDk, size: 40 }), t, c2 + 4.4, 540, 1160, { end: c3 - 0.1 });
        // 1000の うち 1くらい
        if (t > c3 - 0.1) {
          let cd = card(820, 430) + text(0, -164, '1000の うち、とおりぬけるのは…', { size: 40, w: 900 });
          const sweep = prog(t, c3 + 0.6, 1.6), one = prog(t, c3 + 2.4, 0.3);
          for (let r = 0; r < 20; r++) for (let q = 0; q < 50; q++) {
            const i = r * 50 + q, x = -355 + q * 14.5, y = -116 + r * 13.6;
            if (i === GRID_ONE) continue;
            cd += `<circle cx="${x}" cy="${y.toFixed(1)}" r="5" fill="${q / 50 < sweep ? UV.back : '#cfd6da'}"/>`;
          }
          const ox = -355 + 31 * 14.5, oy = -116 + 9 * 13.6;
          cd += `<circle cx="${ox}" cy="${oy}" r="${5 + 5 * one}" fill="${one > 0 ? UV.voice : '#cfd6da'}"/>` + g(`<circle cx="${ox}" cy="${oy}" r="24" fill="none" stroke="${UV.voiceDk}" stroke-width="6"/>`, { o: one });
          cd += text(-190, 180, 'あお：はねかえる', { size: 34, w: 900, fill: UV.backDk }) + g(text(190, 180, 'オレンジ：1くらい', { size: 34, w: 900, fill: UV.voiceDk }), { o: one });
          b += pop(cd, t, c3, 540, 1055);
        }
        out += g(b, { o: bO });
        out += kidShow('K', t, 900, 800, { s: 0.75, start: c4 - 0.8, n: 0, bubble: false, end: c5 - 0.4 });
        out += talkBubble('K', 600, 560, 815, 680, 40);
      }
      // C：かるい くうきが、おもい みずに ぶつかっても、みずは ほとんど うごかない
      const cO = prog(t, c5 - 0.3, 0.4);
      if (cO > 0) {
        let c = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
        c += `<rect x="40" y="1006" width="${W - 80}" height="10" rx="5" fill="${C.line}"/>`;
        const T = 2.4, u = ((t - c5 - 0.4) / T % 1 + 1) % 1, hitK = u < 0.45 ? 0 : (u - 0.45) / 0.55;
        const bx = u < 0.45 ? lerp(150, 520, Math.pow(u / 0.45, 1.6)) : lerp(520, 150, eo(hitK));
        const jig = Math.sin(t * 40) * 3;
        const boxdx = u >= 0.45 ? 5 * Math.exp(-hitK * 9) * Math.cos(hitK * 40) + 5 * Math.exp(-hitK * 9) : 0;
        c += g(`<rect x="600" y="606" width="400" height="400" rx="34" fill="${UV.water2}" stroke="${UV.waterDk}" stroke-width="9"/><path d="M 630 690 q 34 -22 68 0 t 68 0 t 68 0 t 68 0 t 68 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.7"/>` + big(800, 820, 'みず', 100, UV.waterDk), { x: boxdx });
        c += g(lab(800, 1090, 'ずっと おもい', 1, { col: UV.waterDk, size: 44 }), { o: prog(t, c5 + 1.4, 0.3) });
        c += g(`<circle r="70" fill="#fff" stroke="${UV.airLn}" stroke-width="8"/>` + text(0, 3, 'くうき', { size: 38, w: 900, fill: C.blueUi }), { x: bx + jig, y: 936 });
        c += g(lab(bx, 820, 'かるい', 1, { col: C.blueUi, size: 42 }), { o: prog(t, c5 + 0.4, 0.3) });
        if (u < 0.45) { if (bx < 440) c += arrow2(bx + 86, 936, bx + 150, 936, UV.voice, 10); } else if (hitK < 0.8) c += arrow2(bx - 86, 936, bx - 150, 936, UV.back, 10);
        c += impact(600, 936, u >= 0.45 ? clamp(hitK * 2.2) : 0, C.yellow, 60);
        c += pop(lab(0, 0, 'おもい みずは、ほとんど うごかない', 1, { col: C.red, size: 44 }), t, c5 + 2.2, 540, 500);
        out += g(c, { o: cO });
      }
      return out;
    },
  },
  outro(t) {
    let out = waterFull('wov') + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'こえの ふるえが さかいめで', { size: 56, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'はねかえる！', { size: 100, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('みずの なかで いきを とめつづけないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1130);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
