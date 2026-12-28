// ハトの くびふり ショート：縦の画面（1080×1920）用に描いた場面。道具（ハト・歩き方・柵・目にうつる景色）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bigQ = (size = 150) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
// 公園（縦）。gy は地面の線、cam だけ左へずらす
const parkV = (gy, cam = 0, fenceTop = null) => {
  let o = `<rect width="${W}" height="1920" fill="${PB.sky}"/>`;
  for (let k = Math.floor(cam * 0.5 / 520) - 1; k < Math.floor(cam * 0.5 / 520) + 4; k++) { const x = k * 520 - cam * 0.5 + 200; o += tree(x, gy - 40, 2.2 + (((k % 3) + 3) % 3) * 0.25, ((k % 2) + 2) % 2 ? '#8fc98a' : '#a3d49b'); }
  o += `<rect x="0" y="${gy - 70}" width="${W}" height="80" fill="${PB.grass}"/>`;
  if (fenceTop !== null) o += fence(fenceTop, gy, cam);
  o += `<rect x="0" y="${gy}" width="${W}" height="${1920 - gy}" fill="${PB.ground}"/><rect x="0" y="${gy}" width="${W}" height="10" fill="${PB.groundD}"/>`;
  return o;
};

window.SHORT = {
  words: ['首', '柵', '目じるし', 'もどっていません', 'ピタッ', '空中', '追いつきます', 'ぶれずに', '動いているもの', '見つけやすく'],
  capMax: 11,
  override: {
    // 1. 公園を歩くハト。首を「ククッ、ククッ」とふっている → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), GY = 1130, S = 1.5, P = 0.66, u = t / P, cam = STEP * S * u, y = GY - 92 * S, bx = 440, G = gait(u);
      let out = parkV(GY, cam, 800) + cloud(260 - t * 6, 560, 0.7) + cloud(900 - t * 6, 620, 0.55, '#fff', 0.85);
      out += hato(bx, y, S, G);
      const hc = bx + S * 133, HY = y - 64 * S;
      out += g(arrowR(hc + 20, hc + 130, HY - 90, PB.headC, 12) + arrowR(hc - 40, hc - 150, HY - 90, PB.headC, 12), { o: win(t, cueF(0, 0.4), c1 + 0.2, 0.3) });
      out += head('くびを ククッ、ククッ', t, cueF(0, 0.4), c1 - 0.1, PB.headC, 48);
      out += head('どうして くびを ふるの？', t, c1 + 0.2, 1e9, C.redUi, 48);
      out += pop(bigQ(150), t, cueF(1, 0.4), 250, 640);
      return out;
    },
    // 2. うしろの柵を目じるしに、頭だけを見る → 頭はうしろへはもどっていない → 前へ出たらピタッ
    illusion(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), GY = 1030, S = 0.9, P = 1.7, X0 = 70, y = GY - 92 * S, HY = y - 64 * S, RY = GY + 90;
      let out = parkV(GY, 0, 720);
      const u = Math.max(0, (t - c0 - 0.8) / P), G = gait(u), hx = headWX(X0, S, u);
      const tM = cueE(0) - 1.6, mO = prog(t, tM, 0.4), n0 = Math.ceil(Math.max(0, (tM - c0 - 0.8) / P));
      if (mO > 0) {
        out += g(text(0, 0, 'あたまの ばしょ', { size: 38, w: 900, fill: PB.headC, anchor: 'start' }), { x: 50, y: RY + 70, o: mO });
        for (let n = n0; n <= G.n; n++) {
          const mx = headWX(X0, S, n), cur = n === G.n && G.hold;
          if (n > n0) out += arrowR(mx - STEP * S + 20, mx - 22, RY, PB.headC, 7);
          out += `<line x1="${mx}" y1="${HY}" x2="${mx}" y2="${RY}" stroke="${PB.headC}" stroke-width="5" stroke-dasharray="12 12" opacity="${cur ? 0.95 : 0.3}"/><circle cx="${mx}" cy="${RY}" r="${cur ? 16 : 12}" fill="${PB.headC}"/>`;
        }
      }
      out += hatoWalk(X0, y, S, u);
      if (mO > 0) {
        out += g(`<circle cx="${hx}" cy="${HY}" r="46" fill="none" stroke="${PB.headC}" stroke-width="8"/>`, { o: mO });
        if (u >= n0) out += pita(hx, HY - 90, clamp(G.f / 0.08) * (1 - prog(G.f, 0.45, 0.2)) * prog(t, c1 - 0.3, 0.3), 56);
      }
      out += head('めじるしは うしろの さく', t, c0 + 0.6, c1 - 0.1, PB.fenceD, 46);
      out += head('あたまは うしろへ もどらない', t, c1 + 0.3, c2 - 0.1, PB.headC, 44);
      out += head('まえへ → ピタッ → まえへ → ピタッ', t, c2 + 0.3, 1e9, C.ink, 40);
      return out;
    },
    // 3. 頭を前へつき出したら、空中でピタッと止める → そのあいだに体が歩いて頭に追いつく（ゆっくり見る）
    hold(t) {
      const c0 = cue(0), c1 = cue(1), GY = 1080, S = 1.3, X0 = 130, y = GY - 92 * S, HY = y - 64 * S, PA = 2.4;
      const u = HOLD + Math.max(0, t - c0 - 0.2) / PA, bodyX = X0 + STEP * S * u, G = gait(u), hx = headWX(X0, S, u);
      let out = parkV(GY, 0, 760);
      const hO = G.hold ? clamp(G.f / 0.06) * (1 - prog(G.f, HOLD - 0.06, 0.06)) : 0, thO = G.hold ? 0 : clamp((G.f - HOLD) / 0.04) * (1 - prog(G.f, 0.96, 0.04));
      out += g(`<line x1="${hx}" y1="${HY - 60}" x2="${hx}" y2="${GY}" stroke="${PB.headC}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: hO });
      const bO = hO * prog(t, c1 - 0.3, 0.4);
      out += g(arrowR(-150, -20, 0, PB.bodyC, 12), { x: bodyX - 150, y: y + 10, o: bO });
      out += g(badge('からだが おいつく', { fill: PB.bodyC, size: 40 }), { x: Math.max(230, bodyX - 60), y: GY + 80, o: bO });
      out += hato(bodyX, y, S, G);
      out += pita(hx, HY - 100, hO, 60);
      out += g(`<text x="0" y="0" font-size="56" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${PB.headC}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke">まえへ！</text>` + arrowR(-60, 80, 60, PB.headC, 12), { x: hx, y: HY - 150, o: thO });
      out += pop(badge('ゆっくり みると…', { fill: C.ink, size: 36 }), t, 0.2, 220, 560, { end: c1 - 0.2 });
      out += head('あたまを まえへ → くうちゅうで ピタッ', t, c0 + 0.5, c1 - 0.1, PB.headC, 40);
      out += head('からだが あたまに おいつく', t, c1 + 0.2, 1e9, PB.bodyC, 46);
      return out;
    },
    // 4. 頭が止まっているあいだは、景色がぶれずに止まって見える → 動いているものを見つけやすい（と考えられている）
    still(t) {
      const c0 = cue(0), c1 = cue(1), P = 2.2, u = t / P, G = gait(u), S = 0.85, GY = 1220, bx = 250, y = GY - 92 * S, VX = 110, VY = 590, VS = 1;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += `<rect x="40" y="${GY}" width="480" height="12" rx="6" fill="${PB.groundD}"/>`;
      for (let k = 0; k < 5; k++) { const x = 40 + ((((k * 120 - STEP * S * u) % 440) + 440) % 440); out += `<rect x="${x}" y="${GY + 22}" width="40" height="8" rx="4" fill="${PB.groundD}" opacity="0.7"/>`; }
      const hx = bx + S * (104 + G.hd), HY = y - 64 * S;
      out += `<path d="M ${hx + 10} ${HY - 20} L ${VX + 10} ${VY + 450} M ${hx + 24} ${HY - 10} L ${VX + 850} ${VY + 450}" stroke="${C.ochre}" stroke-width="4" stroke-dasharray="10 12" opacity="0.7"/>`;
      out += hato(bx, y, S, G);
      const sp = G.hold ? 0 : Math.sin(clamp((G.f - HOLD) / (1 - HOLD)) * Math.PI), off = (G.n + thrustF(G.f)) * 180;
      const showBug = t > c1 - 0.3, bugX = 180 + (((t - c1) * 46) % 520 + 520) % 520;
      let v = `<clipPath id="vwc"><rect x="0" y="0" width="860" height="440" rx="28"/></clipPath><filter id="mblur" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${(sp * 34).toFixed(1)} 0"/></filter>`;
      v += `<rect x="-14" y="-14" width="888" height="468" rx="38" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#vwc)"><g ${sp > 0.02 ? 'filter="url(#mblur)"' : ''}>${viewScene(off, bugX, showBug)}</g></g>`;
      if (showBug && G.hold) v += g(`<circle r="62" fill="none" stroke="${C.red}" stroke-width="8"/>` + text(86, -50, '！', { size: 70, w: 900, fill: C.red }), { x: bugX + 4, y: 390, o: clamp(G.f / 0.1) });
      v += text(430, -50, 'ハトの めに うつる けしき', { size: 40, w: 900 });
      out += g(v, { x: VX, y: VY, s: VS, o: prog(t, 0.2, 0.4) });
      out += g(badge(G.hold ? 'あたまが ピタッ' : 'あたまが うごく', { fill: G.hold ? PB.headC : '#8a9296', size: 38 }), { x: 780, y: 1110 });
      out += g(badge(G.hold ? 'とまって くっきり' : 'ながれて ぼやける', { fill: G.hold ? C.accent : '#8a9296', size: 40 }), { x: 780, y: 1195 });
      out += head('とまると けしきが ぶれない', t, c0 + 0.4, c1 - 0.1, C.accent, 46);
      out += head('うごく ものを みつけやすい', t, c1 + 0.3, 1e9, C.blueUi, 46);
      return out;
    },
  },
  outro(t) {
    let out = parkV(1200, 0, 970);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('あたまを とめて', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ぶれずに みる ため！', 84, PB.headC), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(hato(-20, 0, 1.0, gait(t / 0.7)), t, 0.9, 540, 1108);
    return out;
  },
};
})();
