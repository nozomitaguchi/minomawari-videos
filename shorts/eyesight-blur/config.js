// きんし ショート：縦の画面（1080×1920）用に描いた場面。道具（お父さんと メガネ・目玉の 横から 見た 図・光の 道・みえかたの カード・公園・絵本）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
// 目の 図は 本編の 座標の まま描いて、縦の 画面に 0.75 倍で おく
const DG = { x: -15, y: 400, s: 0.75 };
const M = (x, y) => [(x - DG.x) / DG.s, (y - DG.y) / DG.s];   // 縦の 画面の 座標 → 図の 座標
const call = (px, py, vx, vy, str, o, fill, size = 50) => { const [bx, by] = M(vx, vy); return callout(px, py, bx, by, str, { fill, size, o }); };
// 公園は 0.75 倍で 左を すこし 切って おく
const PK = { x: -135, y: 400, s: 0.75 };
const parkV = (t, sd, id) => `<rect width="${W}" height="1920" fill="#a9d6f5"/>` + g(parkBlur(t, sd, id), PK);

window.SHORT = {
  words: ['メガネ', 'よく見えない', '目が悪い', '光', 'スクリーン', 'ぴったり', 'くっきり', 'のびる', 'ぼやけた丸', '近視', 'ぼんやり', '絵本'],
  capMax: 11,
  override: {
    // 1. お父さんが メガネを はずすと「うーん、よく見えないなあ」。目が悪いと、どんなふうに見えている？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="#f6ecd9"/><rect y="1120" width="${W}" height="800" fill="#dcc29a"/><rect y="1110" width="${W}" height="16" fill="#c9ab7e"/>`;
      out += `<rect x="660" y="430" width="340" height="280" rx="14" fill="#bfe0f2" stroke="#fff" stroke-width="18"/><path d="M 830 430 L 830 710 M 660 570 L 1000 570" stroke="#fff" stroke-width="10"/>` + cloud(760, 520, 0.35);
      const show = prog(t, cue(0) - 0.1, 0.4), off = eio(prog(t, cue(0) + 0.5, 1.0));
      // お父さん（手は ここで 描く）
      let d = dadFig(t, off, { arm: false });
      const e = off, gx = lerp(0, 170, e), gy = lerp(-4, 340, e) - Math.sin(e * Math.PI) * 60, gr = lerp(0, 16, e);
      const hx = gx + 150 * Math.cos(gr * Math.PI / 180) + 8, hy = gy + 150 * Math.sin(gr * Math.PI / 180) - 8;
      const ex = 330, ey = 500, px = lerp(300, hx, eo(show)), py = lerp(600, hy, eo(show));
      d += `<path d="M 214 300 Q 300 380 ${ex} ${ey}" fill="none" stroke="${EY.knit}" stroke-width="84" stroke-linecap="round"/><path d="M ${ex} ${ey} L ${px} ${py}" stroke="${EY.knitDk}" stroke-width="70" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="36" fill="${EY.skin}" stroke="${EY.skinLn}" stroke-width="5"/>`;
      out += g(d, { x: 350, y: 800, s: 0.85 });
      out += g(text(0, 0, 'うーん…', { size: 64, w: 900, fill: C.muted }), { x: 230, y: 500 + Math.sin(t * 2) * 4, o: win2(t, cue(0) + 1.4, cue(2), 0.3) });
      out += kidShow('B', t, 950, 1250, { s: 0.6, start: cue(1) - 0.6, n: 0, side: 'left', size: 30 });
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke"' }), t, cue(2) + 0.4, 860, 820);
      return out;
    },
    // 2. 物から来た光は、目の前のほうで曲げられて、スクリーンの上で ぴったり1つに集まる。だから くっきり見える
    eye(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const G = eyeGeo(EP.cx, EP.cy, EP.R, 0);
      let d = farTree(EP.TX, EP.cy, prog(t, 0.2, 0.4));
      d += eyeDraw(G, { glow: win2(t, 0.6, cue(0) + 1.6, 0.4) });
      d += call(G.ecx + (G.rx - 11) * Math.cos(-0.7), G.cy + (G.R - 11) * Math.sin(-0.7), 800, 450, 'スクリーン', win2(t, 0.6, cue(1), 0.3), EY.retinaDk);
      const rp = eo(prog(t, cue(0) + 0.4, 2.6));
      d += rayDraw(rayPts(G), rp, { w: 9 });
      d += call(G.x0 + 10, G.cy - 112, 330, 450, 'ここで まがる', prog(t, cue(0) + 1.6, 0.4), C.blueUi);
      const ft = at(0, 0.75);
      d += focusDot(G.retX(G.cy), G.cy, prog(t, ft, 0.3)) + spark(G.retX(G.cy), G.cy, t, ft);
      d += call(G.retX(G.cy) + 6, G.cy + 14, 330, 1010, 'ぴったり あつまる', prog(t, ft + 0.3, 0.4), EY.focus);
      out += g(d, DG);
      out += viewCard(820, 1080, 0, { id: 'e1', o: prog(t, cue(1) - 0.1, 0.4), s: 0.68 * lerp(0.9, 1, back(prog(t, cue(1) - 0.1, 0.5))) });
      return out;
    },
    // 3. 目玉が 前と後ろに のびる → スクリーンが 後ろへ → 遠くの光は スクリーンの手前で集まり、スクリーンの上では ぼやけた丸。これが「近視」
    long(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const sk = eio(prog(t, cue(0) + 1.0, 2.6)), e = EP.E * sk;
      const G = eyeGeo(EP.cx, EP.cy, EP.R, e);
      let d = farTree(EP.TX, EP.cy);
      d += eyeDraw(G, { ghost: prog(t, cue(0) + 1.0, 0.5), glow: win2(t, cue(1) + 0.2, cue(2), 0.4) });
      const r0 = 1 - prog(t, cue(0) + 0.4, 0.5);
      d += rayDraw(rayPts(eyeGeo(EP.cx, EP.cy, EP.R, 0)), 1, { o: r0, w: 9 }) + focusDot(G.fxN, G.cy, r0);
      const ak = win2(t, cue(0) + 1.2, cue(2) - 0.2, 0.4);
      if (ak > 0) d += g(arrow2(G.cx - 60, 110, G.x0 - 20, 110, C.ink, 12) + arrow2(G.cx + 100, 110, G.back + 30, 110, C.ink, 12) + ctext(G.cx + 20, 40, 'まえと うしろに のびる', { size: 56, w: 900 }), { o: ak });
      const bk = win2(t, cue(1) + 0.3, cue(2) - 0.2, 0.4);
      if (bk > 0) d += g(arrow2(EP.cx + EP.R + 4, EP.cy - 60, EP.cx + EP.R + EP.E - 22, EP.cy - 60, EY.retinaDk, 11), { o: bk });
      const rp = eo(prog(t, cue(2) + 0.3, 2.4)), R2 = rayPts(G);
      d += rayDraw(R2, rp, { w: 9 });
      const f1 = cue(2) + 2.4;
      d += focusDot(G.fxN, G.cy, prog(t, f1, 0.3)) + spark(G.fxN, G.cy, t, f1);
      d += call(G.fxN, G.cy + 16, 300, 1010, 'てまえで あつまる', win2(t, f1 + 0.2, cue(3) - 0.1, 0.4), EY.focus);
      const b1 = cueE(2) - 2.4, sp = Math.abs(R2[0][R2[0].length - 1][1] - G.cy);
      d += blurSpot(G.retX(G.cy), G.cy, sp + 16, prog(t, b1, 0.5));
      d += call(G.retX(G.cy) + 8, G.cy - 30, 820, 450, 'ぼやけた まる', win2(t, b1 + 0.2, cue(3) - 0.1, 0.4), C.redUi);
      out += g(d, DG);
      out += g(badge('スクリーンが うしろへ', { fill: EY.retinaDk, size: 40 }), { x: 540, y: 1010, o: bk });
      out += viewCard(820, 1100, eio(prog(t, b1 + 0.4, 1.6)), { id: 'l1', o: prog(t, b1 + 0.2, 0.4), s: 0.68 });
      out += pop(badge('これが「きんし」', { fill: C.blueUi, size: 60, pad: 48 }), t, cue(3) + 0.1, 540, 460);
      return out;
    },
    // 4. 近視の目で 公園を見ると、遠くの木や すべり台は ぼんやり。看板の字も 読めない。でも 手に持った絵本は くっきり
    park(t) {
      const bk = eio(prog(t, 0.2, 1.2));
      let out = parkV(t, 13 * bk, 'pv');
      out += pop(badge('きんしの めで みると', { fill: C.blueUi, size: 44, pad: 36 }), t, 0.2, 540, 450);
      const l1 = st => win2(t, st, cue(1) - 0.1, 0.3);
      out += callout(570, 760, 600, 560, 'ぼんやり', { fill: 'rgba(30,29,25,0.82)', size: 40, o: l1(cue(0) + 0.8) });
      out += callout(930, 780, 900, 600, 'ぼんやり', { fill: 'rgba(30,29,25,0.82)', size: 40, o: l1(cue(0) + 1.6) });
      out += callout(345, 640, 300, 560, 'よめない…', { fill: C.redUi, size: 40, o: l1(at(0, 0.7)) });
      const rise = eo(prog(t, cue(1) - 0.2, 0.9));
      if (rise > 0) out += g(bookHands(), { x: 350, y: 1030 + (1 - rise) * 800, s: 0.6 });
      out += pop(badge('くっきり！', { fill: C.accent, size: 48, pad: 40 }), t, at(1, 0.55), 350, 880);
      out += kidShow('S', t, 970, 1250, { s: 0.48, start: cue(2) - 0.6, n: 0, side: 'left', size: 30 });
      return out;
    },
  },
  outro(t) {
    let out = parkV(t, 13, 'po') + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'とおくの ものだけが', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ぼやけて みえる！', { size: 84, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('みえにくい ときは めの おいしゃさんに みてもらおう', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
