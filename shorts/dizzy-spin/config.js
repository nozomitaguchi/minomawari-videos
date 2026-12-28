// めが まわる ショート：縦の画面（1080×1920）用に描いた場面。道具（へや・くだの わ・みみの おく・のう・ぐるぐるの め）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = CD.bg) => `<rect width="${W}" height="1920" fill="${col}"/>`;
// くだの わ（うえから みた ず）と、まわる むきの やじるし
const RXV = 540, RYV = 860, RSV = 1.15;
function stageV(t, S) {
  let o = g(ringCanal(t, { th: S.th, tf: S.tf, lean: S.lean, bg: CD.bg, glow: Math.min(1, Math.abs(S.lean) / 14) }), { x: RXV, y: RYV, s: RSV });
  if (S.h > 0.05) o += g(arcArrow(300, -62, -18, CD.head, 14), { x: RXV, y: RYV, s: RSV, o: clamp(S.h * 2) });
  if (S.f > 0.05) o += g(arcArrow(300, 118, 162, CD.fluidD, 14), { x: RXV, y: RYV, s: RSV, o: clamp(S.f * 2) });
  // いろの やくそく
  o += g(badge('くだ', { fill: CD.tubeD, size: 40 }), { x: 120, y: 560 }) + g(badge('えき', { fill: CD.fluidD, size: 40 }), { x: 120, y: 640 });
  o += g(badge('ふた', { fill: CD.jellyD, size: 40 }), { x: 960, y: 1130 });
  return o;
}
// ふたの おおきな ず：くだを まっすぐに ひらいて、ふたが ながれに おされて たおれる むきを くらべる
function lidPanel(x, lean, dir, label, dim) {
  const Y0 = 760, Y1 = 960;
  let p = g(card(440, 620, { fill: dim ? '#f3f0ea' : '#fff' }), { x, y: 880 });
  p += text(x, 640, label, { size: 42, w: 900, fill: dim ? C.muted : C.ink });
  p += `<rect x="${x - 190}" y="${Y0}" width="380" height="${Y1 - Y0}" fill="${CD.fluid}"/><rect x="${x - 190}" y="${Y0 - 14}" width="380" height="16" fill="${CD.tube}"/><rect x="${x - 190}" y="${Y1 - 2}" width="380" height="16" fill="${CD.tube}"/>`;
  let lid = `<rect x="-26" y="2" width="52" height="68" rx="24" fill="${CD.jelly}" stroke="${CD.jellyD}" stroke-width="4"/>`;
  [-15, -5, 5, 15].forEach(xx => { lid += `<line x1="${xx}" y1="4" x2="${f1(xx * 0.8)}" y2="44" stroke="${CD.hair}" stroke-width="4.5" stroke-linecap="round"/>`; });
  p += `<g transform="translate(${x} ${Y0 + 4}) scale(2.3)"><ellipse cx="0" cy="0" rx="40" ry="13" fill="${CD.tubeD}"/><g transform="rotate(${f1(lean)})">${lid}</g></g>`;
  const ay = 1060, ax0 = x - dir * 130, ax1 = x + dir * 130;
  p += `<line x1="${ax0}" y1="${ay}" x2="${ax1 - dir * 30}" y2="${ay}" stroke="${CD.fluidD}" stroke-width="16" stroke-linecap="round"/><path d="M ${ax1} ${ay} L ${ax1 - dir * 44} ${ay - 30} L ${ax1 - dir * 44} ${ay + 30} Z" fill="${CD.fluidD}"/>`;
  p += text(x, 1130, 'えきの ながれ', { size: 36, w: 900, fill: CD.fluidD });
  return p;
}
const lidCmp = (t, st) => lidPanel(290, 32, -1, 'まわって いるとき', 1) + g(lidPanel(790, -32 * eio(prog(t, st + 0.3, 0.6)), 1, 'とまった あと', 0), { o: prog(t, st, 0.3) });
const brainMsg = (t, st, en, msg, hot) => pop(g(card(720, 96, { fill: hot ? '#fff6d8' : '#fff' }) + g(brainIcon(0.52), { x: -300, y: 0 }) + text(-240, 3, msg, { size: 44, w: 900, anchor: 'start', fill: hot ? CD.head : C.muted }), {}), t, st, 540, 1226, { end: en });

window.SHORT = {
  words: ['景色', 'ふらふら', '目が回る', '半円の形をした管', '中の液', '少しおくれて', '毛がまがり', '回りつづけます', '反対の向き', '回っているように'],
  capMax: 11,
  override: {
    // 1. ぐるぐる回って ぴたっと止まる → 景色が回って見えて ふらふら → 体は止まっているのに どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 540, Y = 1215, S = 0.8;
      const sp0 = c0 + 0.4, spD = Math.max(1.5, cueE(0) - 0.7 - sp0), turns = Math.max(2, Math.round(spD * 1.3)), sp = prog(t, sp0, spD), ang = sp * turns * Math.PI * 2;
      const stopT = sp0 + spD, u = t - stopT, dz = u > 0 ? Math.exp(-u / 9) : 0;
      const br = u > 0 ? Math.sin(u * 1.9) * 7 * dz : 0, bx = u > 0 ? Math.sin(u * 1.3 + 1) * 90 * dz : 0;
      let out = bgV(CD.floor) + `<g transform="translate(${f1(bx)} 0) rotate(${f1(br)} 540 900)"><g transform="translate(-580 300)">${room()}</g></g>`;
      if (sp > 0 && sp < 1) out += `<ellipse cx="${X}" cy="${Y - 8}" rx="220" ry="42" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="90 60" stroke-dashoffset="${f1(-t * 700)}" opacity="0.9"/><ellipse cx="${X}" cy="${Y - 320}" rx="190" ry="36" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="70 80" stroke-dashoffset="${f1(-t * 700)}" opacity="0.7"/>`;
      const cs = sp > 0 && sp < 1 ? Math.cos(ang) : 1, sway = u > 0 ? Math.sin(u * 2.6) * 7 * dz : 0;
      let kid = kidShow('S', t, X, Y, { s: S, start: -1, n: 0, enter: 'pop', bubble: false, pose: sp > 0 && sp < 1 ? 'cheer' : (u > 0 ? 'shrug' : 'stand'), mouth: u > 0 ? 'o' : 'smile', eyes: u > 0 ? 'closed' : 'open' });
      const hx = X, hy = Y - 360 * S;
      if (cs < 0) kid += `<circle cx="${hx}" cy="${hy}" r="${92 * S}" fill="${CH.hairG}"/>`;
      if (u > 0) kid += `<circle cx="${hx - 34 * S}" cy="${hy + 4 * S}" r="${17 * S}" fill="#fff"/><circle cx="${hx + 34 * S}" cy="${hy + 4 * S}" r="${17 * S}" fill="#fff"/><g transform="translate(${hx - 34 * S} ${hy + 4 * S}) rotate(${f1(t * 240)})">${swirl(14 * S, C.ink, 3)}</g><g transform="translate(${hx + 34 * S} ${hy + 4 * S}) rotate(${f1(t * 240 + 80)})">${swirl(14 * S, C.ink, 3)}</g>`;
      out += `<g transform="translate(${X} ${Y}) rotate(${f1(sway)}) scale(${f2(Math.abs(cs) < 0.08 ? 0.08 : cs)} 1) translate(${-X} ${-Y})">${kid}</g>`;
      out += head('ぐるぐる ぐるぐる…', t, sp0 + 0.1, stopT, C.blueUi, 50);
      out += burst(540, 450, 'ぴたっ', t, stopT, { col: C.red, size: 64, end: c1 + 0.2 });
      out += head('けしきが まわって みえる', t, c1 + 0.4, c2 - 0.1, C.redUi, 50);
      out += head('とまって いるのに どうして？', t, c2 + 0.2, 1e9, C.redUi, 46);
      out += pop(bigQ(170), t, cueF(2, 0.5), 880, 800);
      return out;
    },
    // 2. 耳の奥には、半円の形をした管が3つ
    canals(t) {
      const c0 = cue(0), EX = 540, EY = 850, ER = 360;
      let out = bgV();
      out += `<circle cx="${EX}" cy="${EY}" r="${ER}" fill="#fff8ea" stroke="${C.red}" stroke-width="10"/>`;
      out += g(innerEar(0), { x: EX + 12, y: EY + 24, s: 1.32 });
      [[-160, -160], [120, -250], [250, 30]].forEach(([x, y], i) => { out += pop(`<circle r="40" fill="${C.ink}"/>` + text(0, 3, i + 1, { size: 52, w: 900, fill: '#fff' }), t, cueF(0, 0.5) + i * 0.45, EX + 12 + x * 1.18, EY + 24 + y * 1.18); });
      out += head('みみの おく', t, 0.2, cueF(0, 0.4), C.red, 50);
      out += head('はんえんの くだが 3つ', t, cueF(0, 0.4) + 0.1, 1e9, CD.tubeD, 50);
      return out;
    },
    // 3. 頭が回りはじめると 管もいっしょに回る → 中の液は少しおくれる → ふたがたおれて毛がまがり「回っているよ」
    lag(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), s0 = c0 + 0.5;
      let out = bgV();
      const hw = u => eio(clamp((u - s0) / 1.4)), rw = u => u < s0 ? 0 : -hw(u) * Math.exp(-(u - s0) / 22);
      const S = spinSim(t, hw, rw);
      out += stageV(t, S);
      out += head('くだを わに して うえから みた ず', t, 0.1, c0 + 0.4, C.muted, 40);
      out += head('あたまと いっしょに くだも まわる', t, c0 + 0.6, c1 - 0.1, CD.head, 42);
      out += head('えきは すこし おくれる', t, c1 + 0.2, c2 - 0.1, CD.fluidD, 48);
      out += head('ふたが たおれて けが まがる', t, c2 + 0.2, 1e9, CD.jellyD, 46);
      out += brainMsg(t, cueF(2, 0.5), 1e9, 'のうへ「まわって いるよ！」', 1);
      return out;
    },
    // 4. 管は止まっても 液はいきおいで回りつづける → ふたは反対にたおれる → 脳は「回っている」→ 動いていないのに回っているように感じる
    stop(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), s0 = c0 + 0.3;
      let out = bgV();
      const hw = u => 1 - clamp((u - s0) / 0.45), rw = u => u < s0 ? 0 : clamp((u - s0) / 0.45) * Math.exp(-(u - s0) / 16);
      const S = spinSim(t, hw, rw);
      // 「はんたいの むきに たおれる」の あいだは、ふたを おおきく ならべて くらべる
      const kc = prog(t, c1 - 0.1, 0.35) * (1 - prog(t, c2 + 0.1, 0.35));
      out += g(stageV(t, S), { o: 1 - kc });
      if (kc > 0) out += g(lidCmp(t, cueF(1, 0.3)), { o: kc });
      out += burst(860, 590, 'ぴたっ', t, s0, { col: C.red, size: 56, end: c1 });
      out += head('えきは いきおいで まわりつづける', t, c0 + 0.5, c1 - 0.1, CD.fluidD, 42);
      out += head('ふたは はんたいに たおれる', t, c1 + 0.2, c2 - 0.1, CD.jellyD, 46);
      out += head('のうに「まわって いる」の しらせ', t, c2 + 0.2, c3 - 0.1, CD.head, 42);
      out += head('だから まわって いるように かんじる', t, c3 + 0.2, 1e9, CD.head, 40);
      out += brainMsg(t, c2 + 0.5, c3 + 0.3, 'のうへ「まわって いるよ！」', 1);
      out += brainMsg(t, c3 + 0.5, 1e9, 'ほんとうは うごいて いない', 0);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fdf3dc');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('みみの おくの えきが', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('まだ まわって いるから！', 76, CD.fluidD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(dizzyFace(t), t, 0.9, 540, 1100, { s: 1.1 });
    return out;
  },
};
})();
