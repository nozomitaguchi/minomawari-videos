// しびれ ショート：縦の画面（1080×1920）用に描いた場面。道具（横むきの おとうと・へや・ざぶとん・血の くだ・神経・ギザギザ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const lab2 = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
const floorV = fy => `<rect x="0" y="${fy}" width="${W}" height="16" rx="4" fill="${NB.floor}"/><rect x="0" y="${fy + 16}" width="${W}" height="${1920 - fy}" fill="${C.paper}"/>`;
const room = fy => `<rect width="${W}" height="1920" fill="${NB.wall}"/>` + g(roomBg(fy - 320), { x: -500, y: 320 }) + `<rect x="0" y="1400" width="${W}" height="520" fill="${NB.tatami}"/>`;

window.SHORT = {
  words: ['正座', 'しびれる', '重さ', '血の流れ', '細く', '神経', '酸素', '合図', 'ジンジン'],
  capMax: 11,
  override: {
    // 1. 長いあいだ正座をしていると、足の先がジーン。どうして しびれる？
    hook(t) {
      const FY = 1130, KX = 470, S = 1.75, SY = FY - 24;
      let out = room(FY) + zabuton(KX + 24, FY, 560);
      const numb = prog(t, cue(0) + 2.6, 0.6);
      const J = jointsAt(POSES.seiza, KX, SY, S);
      out += putKid(sideKid(t, POSES.seiza, { eyes: numb > 0.3 ? 'wide' : 'open', mouth: numb > 0.3 ? 'o' : 'smile', look: numb > 0.3 ? [-4, 5] : [6, 1] }), KX, SY, S);
      out += zaps((J.A[0] + J.T[0]) / 2 - 10, J.A[1] + 10, t, { o: numb, R: 110, n: 4, a0: -200, a1: -100 });
      out += burst(J.T[0] - 120, J.T[1] - 260, 'ジーン', t, cue(0) + 2.9, { size: 64, end: cue(2) + 0.2, shake: 2 });
      out += talkBubble('B', 790, 520, J.HD[0] + 70, J.HD[1] - 40);
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke"' }), t, cue(2) + 0.4, 880, 560);
      return out;
    },
    // 2. 正座をすると、すねや足の甲の上に、体の重さがずっしり。足の先へ行く血の流れが、細くなる
    flow(t) {
      const FY = 1150, KX = 470, S = 1.75;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + floorV(FY);
      const press = eo(prog(t, cue(1) + 0.6, 1.4));
      const J = jointsAt(POSES.seiza, KX, FY, S);
      out += putKid(sideKid(t, POSES.seiza, {
        inner: Jk => vessel(Jk, t, { flow: lerp(1, 0.15, press), o: prog(t, cue(1) - 0.2, 0.5), w: 10 }),
        look: [4, 0], mouth: press > 0.6 ? 'flat' : 'smile',
      }), KX, FY, S);
      // おもさ
      const wO = prog(t, cue(0) + 1.0, 0.4), sq = Math.sin(t * 4) * 6;
      out += g(`<path d="M -46 -150 L 46 -150 L 46 -10 L 90 -10 L 0 90 L -90 -10 L -46 -10 Z" fill="${C.blueUi}" opacity="0.55"/>`, { x: J.H[0] - 150, y: J.H[1] - 150 + sq, s: 0.8, o: wO * (1 - press * 0.6) });
      out += lab2(J.H[0] - 150, J.H[1] - 330, 'おもさ', wO * (1 - prog(t, at(1, 0.4), 0.3)), { col: C.blueUi, size: 40 });
      out += tag((J.K[0] + J.A[0]) / 2, (J.K[1] + J.A[1]) / 2 + 6, 820, 1230, 'すね・あしの こう', prog(t, cue(0) + 1.8, 0.3) * (1 - prog(t, cue(1), 0.3)), { col: C.ink, size: 36 });
      out += tag(J.A[0] + 40, J.A[1] - 4, 790, 1230, 'ちが ちょろちょろ', prog(t, at(1, 0.55), 0.3), { col: NB.bloodDk, size: 40 });
      out += tag(lerp(J.H[0], J.K[0], 0.5), lerp(J.H[1], J.K[1], 0.5) - 6, 840, 700, 'ちの くだ', win2(t, cue(1), at(1, 0.5)), { col: NB.bloodDk, size: 40 });
      return out;
    },
    // 3. 足の中には、さわった感じを頭に伝える「神経」。血の中の酸素をもらって はたらく。血が足りないと、合図を送れない
    nerve(t) {
      const FY = 1150, KX = 470, S = 1.75;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + floorV(FY);
      const press = eo(prog(t, cue(2) + 0.2, 1.4));
      const nO = prog(t, cue(0) + 0.5, 0.5), J = jointsAt(POSES.seiza, KX, FY, S);
      out += putKid(sideKid(t, POSES.seiza, {
        inner: Jk => vessel(Jk, t, { flow: lerp(1, 0.15, press), o: prog(t, cue(1) - 0.2, 0.5), w: 10 }),
        over: Jk => nerveLine(Jk, t, { o: nO, awake: 1 - 0.9 * press, pulse: 3, sp: 0.42, t0: cue(0) + 1.2, w: 8 }),
        look: [4, 0], mouth: press > 0.6 ? 'flat' : 'smile',
      }), KX, FY, S);
      out += tag(J.H[0] - 8, J.H[1] - 150, 230, 470, 'しんけい', nO, { col: NB.nerveDk, size: 46 });
      out += lab2(860, 470, 'あたまへ', win2(t, cue(0) + 1.4, cue(1) - 0.2), { col: NB.nerveDk, size: 42 });
      // さんそ（黄色の つぶが 血から 神経へ）
      const oO = win2(t, cue(1) + 0.3, cue(2) + 0.6);
      if (oO > 0.01) {
        for (let i = 0; i < 6; i++) {
          const u = (t * 0.8 + i / 6) % 1, P = [lerp(J.K[0], J.A[0], 0.2 + i * 0.13), lerp(J.K[1], J.A[1], 0.2 + i * 0.13)];
          out += `<circle cx="${(P[0] + 8).toFixed(1)}" cy="${(P[1] - 16 + u * 30).toFixed(1)}" r="10" fill="${NB.oxy}" stroke="${NB.nerveDk}" stroke-width="2" opacity="${(oO * Math.sin(Math.PI * u)).toFixed(2)}"/>`;
        }
        out += lab2(800, 1230, 'さんそを もらう', oO, { col: NB.nerveDk, size: 40 });
      }
      out += zzz(J.A[0] + 40, J.A[1] - 80, t, prog(t, cue(2) + 1.2, 0.4), C.blueUi, 1.2);
      out += lab2(780, 1230, 'あいずが おくれない', prog(t, at(2, 0.55), 0.3), { col: C.blueUi, size: 40 });
      return out;
    },
    // 4. 足をのばすと、血がどっと もどる。おやすみしていた神経が いっせいに合図を出す。これが「ジンジン」
    back(t) {
      const FY = 1120, S = 1.8, LX = 260;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + floorV(FY);
      const back2 = eo(prog(t, cue(0) + 0.6, 1.0)), rush = win2(t, cue(0) + 0.6, cue(1) + 1.0, 0.5);
      const wake = prog(t, cue(1) + 0.4, 0.8), zz = prog(t, cue(1) + 1.2, 0.5);
      const face = zz > 0.3 ? { eyes: 'wide', mouth: 'o', look: [8, 6] } : { look: [6, 4] };
      out += putKid(sideKid(t, POSES.long, {
        inner: J => vessel(J, t, { flow: lerp(0.15, 1, back2), rush, w: 10 }),
        over: J => nerveLine(J, t, { awake: lerp(0.1, 1, wake), pulse: 6, sp: 0.8, t0: cue(1) + 0.4, w: 8 }),
        ...face,
      }), LX, FY, S);
      const J = jointsAt(POSES.long, LX, FY, S);
      out += tag((J.K[0] + J.A[0]) / 2 - 30, J.K[1] - 8, 700, 520, 'ちが どっと もどる', win2(t, cue(0) + 1.0, cue(2) - 0.2, 0.4), { col: NB.bloodDk, size: 42 });
      out += zaps(J.A[0] - 10, J.A[1] - 20, t, { o: zz, R: 110, n: 7, a0: -175, a1: 40, k: 1.3 });
      out += zaps(J.K[0], J.K[1] - 10, t + 0.4, { o: zz, R: 84, n: 3, a0: -140, a1: -40 });
      out += burst(760, 720, 'ジンジン', t, cue(2) + 0.3, { size: 80, shake: 3 });
      return out;
    },
  },
  outro(t) {
    const FY = 1130, KX = 470, S = 1.75;
    let out = room(FY) + zabuton(KX + 24, FY, 560) + putKid(sideKid(t, POSES.seiza, {}), KX, FY - 24, S) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'あしの さきへ いく ちが', { size: 60, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ちょろちょろに！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('しびれたら すわったまま あしを のばして まとう', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
