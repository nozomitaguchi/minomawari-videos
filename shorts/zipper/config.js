// ファスナー ショート：縦の画面（1080×1920）用。道具（zipFront・cutView・sideStack・sideBar・cupStack・coatShape）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
// スライダーの中の絵（縦の画面用の位置と大きさ）
const VX = 540, VY = 630, VK = 2.0;
const vp = (x, y) => [VX + x * VK, VY + y * VK];
const vAt = inner => `<clipPath id="vclip"><rect x="0" y="410" width="${W}" height="900"/></clipPath><g clip-path="url(#vclip)"><g transform="translate(${VX} ${VY}) scale(${VK})">${inner}</g></g>`;
const flowDownV = (t, t0, v = 15) => -(((Math.max(0, t - t0) * v) % CUT.p2 + CUT.p2) % CUT.p2);

window.SHORT = {
  words: ['ジーッ', 'ぴったり', 'でっぱり', 'へこみ', 'すっぽり', 'コップを重ねた', 'スライダー', '「ワイ」の字', '2つの口', 'せまく', 'ななめのかべ', 'まん中へ', '1本の列'],
  override: {
    // 1. 上着のファスナーを ジーッと しめる
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      const CX = 540, YB = 1250, K = 3.5;
      let out = `<rect width="${W}" height="1920" fill="#eef4ef"/>` + g(coatShape(CX), { y: 380 });
      const up = eio(prog(t, cueF(0, 0.45), Math.max(2, (cueE(0) - c0) * 0.6)));
      const sTop = lerp(70, 196, up);
      out += g(zipFront(0, 0, 32, sTop, { inner: ZP.inner }), { x: CX, y: YB, s: K });
      const sy = YB - sTop * K;
      out += g(arrow2(CX + 170, sy + 150, CX + 170, sy + 10, C.redUi, 12), { o: win(t, cueF(0, 0.3), cueE(0) + 0.2, 0.25) });
      out += kidShow('S', t, 150, 1262, { s: 0.42, start: 0.2, n: 0, look: [7, -3], side: 'right', size: 42 });
      out += tag(CX + 6, YB - 150, 820, 1180, 'ぴったり くっついた', prog(t, cueF(2, 0.55), 0.3), { col: C.accent, size: 44 });
      out += pop(bigQ(160), t, c3 + 0.6, 860, 560);
      return out;
    },
    // 2. かみ合うと、でっぱりが となりの へこみに すっぽり。コップを重ねたみたい
    nest(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = BG('#fff9ee', '#fbefd6');
      out += pop(badge('よこから きると', { fill: C.muted, size: 46, pad: 36 }), t, 0.2, 540, 470);
      const close = eio(prog(t, cueF(0, 0.25), 1.4)), pitch = lerp(23, 14, close);
      out += g(sideStack(0, 0, 5, pitch), { x: 540, y: 570, s: 4.2 });
      out += lab(540, 920, 'でっぱりが へこみに すっぽり', prog(t, cueF(0, 0.62), 0.3), { col: C.ink, size: 46 });
      out += pop(g(cupStack(3, 2.2), { x: -260, y: 30 }) + text(-160, 2, 'コップを かさねた みたい', { size: 46, w: 900, anchor: 'start' }), t, c1 + 0.3, 520, 1170);
      return out;
    },
    // 3. スライダーの中は「ワイ」の字の道。上の2つの口から1列ずつ
    inside(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = BG('#fff9ee', '#fbefd6');
      const pk = cueF(0, 0.3), off = eio(prog(t, pk, 1.0));
      out += vAt(cutView(flowDownV(t, pk + 1.3, 13), { lid: 1 - prog(t, pk + 0.6, 0.6), lidOff: off, yhi: win(t, cueF(0, 0.6), c1 + 0.2, 0.4) * (0.75 + 0.25 * Math.sin(t * 5)), t }));
      out += pop(badge('スライダー', { fill: C.ink, size: 50, pad: 40 }), t, 0.3, 540, 1190, { end: cueF(0, 0.55) });
      out += pop(burst(0, 0, 'パカッ', t, pk, { col: C.ochre, size: 64, end: pk + 1.6 }), t, pk, 860, 520);
      const yk = prog(t, cueF(0, 0.6), 0.4) * (1 - prog(t, c1 - 0.3, 0.4));
      out += g(card(300, 230) + `<path d="M -52 -66 L 0 -4 L 52 -66 M 0 -4 L 0 70" fill="none" stroke="#f6b500" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>` , { x: 880, y: 860, o: yk });
      out += lab(540, 1190, '「ワイ」の じの みち', yk, { col: '#b88400', size: 48 });
      const mk = prog(t, c1 + 0.2, 0.4);
      if (mk > 0) {
        const [lx, ly] = vp(-34, -6), [rx, ry] = vp(34, -6), bob = Math.sin(t * 5) * 8;
        out += g(arrow2(lx - 30, ly - 90 + bob, lx - 6, ly + 6 + bob, C.ink, 12) + arrow2(rx + 30, ry - 90 + bob, rx + 6, ry + 6 + bob, C.ink, 12), { o: mk });
        out += lab(540, 1190, 'うえの 2つの くちから 1れつずつ', mk, { col: C.accent, size: 44 });
      }
      return out;
    },
    // 4. 道がせまくなり、ななめのかべが まん中へよせる → すっぽり → 通ったところだけ1本の列
    merge(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#fff9ee', '#fbefd6');
      const aO = 1 - prog(t, c2 - 0.3, 0.4), cO = win(t, c2 - 0.1, c3 - 0.2, 0.4), bO = prog(t, c3 - 0.3, 0.5);
      if (aO > 0) {
        let a = vAt(cutView(flowDownV(t, -3, 13), { wallHi: win(t, c1 + 0.2, c2 + 0.3, 0.3), t }));
        const wk = win(t, c0 + 0.5, c1 + 0.4, 0.3);
        const [wl, wy] = vp(-(CUT.dT + CUT.out), 6), [wr] = vp(CUT.dT + CUT.out, 6), [nl, ny] = vp(-CUT.out, CUT.h - 8), [nr] = vp(CUT.out, CUT.h - 8);
        const dbl = (x1, x2, y, col) => arrow2((x1 + x2) / 2, y, x1, y, col, 9) + arrow2((x1 + x2) / 2, y, x2, y, col, 9);
        a += g(dbl(wl, wr, wy - 40, C.blueUi) + `<line x1="${wr + 10}" y1="${wy - 40}" x2="880" y2="${wy - 40}" stroke="${C.blueUi}" stroke-width="5"/>` + lab(960, wy - 40, 'ひろい', 1, { col: C.blueUi, size: 46 }), { o: wk });
        a += g(dbl(nl, nr, ny + 40, C.redUi) + `<line x1="${nr + 10}" y1="${ny + 40}" x2="880" y2="${ny + 40}" stroke="${C.redUi}" stroke-width="5"/>` + lab(960, ny + 40, 'せまい', 1, { col: C.redUi, size: 46 }), { o: prog(t, cueF(0, 0.5), 0.3) * (1 - prog(t, c1 + 0.1, 0.3)) });
        const pk = win(t, c1 + 0.3, c2 + 0.3, 0.3);
        if (pk > 0) {
          const push = 8 + Math.sin(t * 6) * 6;
          [[-1, 46], [-1, 84], [1, 46], [1, 84]].forEach(([sg, y]) => {
            const d = cutD(CUT.sT - y) + CUT.out, [x0, y0] = vp(sg * (d + 16), y);
            a += g(arrow2(x0 + sg * 60 - sg * push, y0 - 14, x0 - sg * 30 - sg * push, y0 + 8, ZP.tab, 11), { o: pk });
          });
          const [kx, ky] = vp(CUT.dT + CUT.out - 8, 40);
          a += tag(kx, ky, 880, 560, 'ななめの かべ', pk, { col: ZP.tabD, size: 44 });
          a += lab(540, 1190, 'はを まんなかへ よせる', prog(t, cueF(1, 0.5), 0.3) * pk, { col: C.ink, size: 46 });
        }
        out += g(a, { o: aO });
      }
      if (cO > 0) {
        const u = ((t - c2 - 0.4) % 3.4 + 3.4) % 3.4, sl = eio(clamp(u / 1.5)), hold = u > 1.5;
        let c = card(900, 680) + ctext(0, -280, 'よこから みると', { size: 44, w: 900, fill: C.muted });
        let st = sideStack(0, 0, 3, 14, 1);
        st += `<g transform="translate(${f1(lerp(40, 0, sl))} ${f1(lerp(-46, -14, sl))}) rotate(${f1(lerp(-16, 0, sl))} 20 0)">${sideBar(0, 0, true)}</g>`;
        c += g(st, { x: 0, y: -40, s: 3.8 });
        c += g(arrow2(290, -230, 200, -160, C.ink, 10), { o: hold ? 0 : 1 });
        c += ctext(0, 180, hold ? 'すっぽり！' : 'ななめの さきが すべる', { size: 54, w: 900, fill: hold ? C.accent : C.ink });
        c += g(okIcon(), { x: -200, y: 180, s: 1.5, o: hold ? 1 : 0 });
        c += ctext(0, 262, 'でっぱりが へこみに はいる', { size: 40, w: 700, fill: C.muted });
        out += g(c, { x: 540, y: 820, o: cO, s: lerp(0.94, 1, eo(prog(t, c2 - 0.1, 0.4))) });
      }
      if (bO > 0) {
        const ZX = 540, ZY = 1120, K = 3.2, sTop = lerp(84, 168, eio(prog(t, c3 + 0.2, Math.max(3, cueE(3) - c3))));
        let b = g(zipFront(0, 0, 32, sTop), { x: ZX, y: ZY, s: K });
        const sy = ZY - sTop * K;
        b += g(arrow2(ZX - 180, sy + 140, ZX - 180, sy + 10, C.redUi, 12), {});
        b += tag(ZX + 70, 470, 860, 520, 'まだ わかれて いる', prog(t, c3 + 0.6, 0.3), { col: C.muted, size: 40 });
        b += lab(540, 1200, 'とおった ところは 1ぽんの れつ', prog(t, cueF(3, 0.4), 0.3), { col: C.accent, size: 46 });
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#eef4ef', '#dfeee4');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('せまく なる みちが', 72), { x: 540, y: 600, o: prog(t, 0.3, 0.3) });
    out += g(BIG('みぎと ひだりを よせて', 80, ZP.LD), { x: 540, y: 725, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('はめる！', 100, ZP.tab), { x: 540, y: 855, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(g(zipFront(0, 0, 14, lerp(50, 80, eio(prog(t, 1.2, 1.4)))), { s: 2.4, y: 150 }), t, 1.0, 140, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1200);
    return out;
  },
};
})();
