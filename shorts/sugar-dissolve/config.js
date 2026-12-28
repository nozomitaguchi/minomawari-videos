// さとうと みず ショート：縦の画面（1080×1920）用に描いた場面。道具（コップ・スプーン・さとうの つぶつぶ・もっと小さな つぶ・水の つぶ・くっついた かたまり）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const roomV = (ty = 1150) => `<rect width="${W}" height="1920" fill="${SD.room}"/><rect y="${ty}" width="${W}" height="${1920 - ty}" fill="${SD.floor}"/><rect y="${ty - 8}" width="${W}" height="12" fill="#d9b98a"/>`;
const LX = 540, LY = 850, LR = 310;
const lensV = (inner, t, st) => { const k = prog(t, st, 0.6); if (k <= 0) return ''; return g(`<defs><clipPath id="vlensc"><circle r="${LR}"/></clipPath></defs><circle r="${LR}" fill="${SD.waterIn}"/><g clip-path="url(#vlensc)">${inner}</g><circle r="${LR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`, { x: LX, y: LY, s: Math.max(back(k), 0.001), o: Math.min(1, k * 3) }); };

window.SHORT = {
  words: ['お砂糖', '見えなく', 'どこへ', 'もっと小さなつぶ', 'ばらばら', 'まざって', 'とける', '水になじむところ', '水のつぶ', 'とても小さい', '目には見えません', '消えたように'],
  capMax: 12,
  override: {
    // 1. コップの水にお砂糖を入れてかきまぜる → 白いつぶつぶが見えなくなった → どこへ行った？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), GX = 540, GY = 1150, GW = 380, GH = 480;
      let out = roomV(GY);
      out += g(`<rect x="-90" y="-170" width="180" height="170" rx="22" fill="#fff" stroke="#d8cdb6" stroke-width="7"/><rect x="-100" y="-196" width="200" height="34" rx="14" fill="${C.redUi}"/>` + ctext(0, -78, 'さとう', { size: 40, w: 900, fill: C.redUi }), { x: 140, y: GY });
      const pour0 = c0 + 0.9, stir0 = mid(0, 0.62), stir1 = cueE(1) + 0.2, dis0 = c1 - 0.2, dis1 = cueE(1) - 0.3;
      let inner = '';
      HK.forEach((p, i) => {
        const st = pour0 + 0.3 + i * 0.03, a = prog(t, st, 0.8); if (a <= 0) return;
        const fx = GX + 40 + (rnd(i, 26) - 0.5) * 60, fy = GY - GH - 60;
        let x = lerp(fx, GX + p.px, eo(a)), y = lerp(fy, GY + p.py, a * a);
        const sw = eio(prog(t, stir0, 1.0));
        if (sw > 0) { const ang = t * 4.2 + i * 0.9, rr = 60 + rnd(i, 27) * 90; x = lerp(x, GX + Math.cos(ang) * rr, sw); y = lerp(y, GY - 70 - rnd(i, 28) * 210 + Math.sin(ang * 0.7) * 20, sw); }
        const dk = clamp((t - dis0 - rnd(i, 29) * (dis1 - dis0) * 0.6) / ((dis1 - dis0) * 0.4));
        inner += crys(x, y, p.s * 1.2 * (1 - dk), p.rot + t * 60 * sw, 1 - dk * 0.6);
      });
      out += cup(GX, GY, GW, GH, t, { inner });
      const spIn = prog(t, c0 + 0.2, 0.6), spOut = prog(t, pour0 + 0.9, 0.5);
      if (spIn > 0 && spOut < 1) out += g(spoon(1.0, prog(t, pour0, 0.5) < 1 ? '#fff' : null), { x: lerp(820, GX + 60, eo(spIn)), y: lerp(540, GY - GH - 60, eo(spIn)) - spOut * 60, r: lerp(0, -38, eio(prog(t, pour0, 0.4))), o: Math.min(spIn * 3, 1 - spOut) });
      const stO = win(t, stir0 - 0.3, stir1 + 0.4, 0.3);
      if (stO > 0) { const sx = GX + Math.cos(t * 4.2) * 80; out += g(`<line x1="${F1(sx)}" y1="${GY - 60}" x2="${F1(GX + 70 + Math.cos(t * 4.2) * 24)}" y2="${GY - GH - 130}" stroke="#b9c2c9" stroke-width="20" stroke-linecap="round"/><ellipse cx="${F1(sx)}" cy="${GY - 70}" rx="30" ry="46" fill="#d5dce1" stroke="#9aa6ae" stroke-width="6" opacity="0.9"/>`, { o: stO }); }
      [[200, 640, 120, -12], [900, 700, 140, 10], [880, 1000, 100, 8]].forEach(([x, y, sz, r], i) => {
        out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${SD.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c2 + 0.4 + i * 0.4, 0.3) });
      });
      out += head('おさとうを いれて かきまぜる', t, c0 + 0.3, c1 - 0.1, C.blueUi, 44);
      out += head('だんだん みえなく なった', t, c1 + 0.3, c2 - 0.1, C.ochre, 46);
      out += head('おさとうは どこへ いった？', t, c2 + 0.2, 1e9, C.redUi, 46);
      return out;
    },
    // 2. お砂糖のつぶつぶは、もっと小さなつぶに ばらばらになる → 水の中にまざる → これを「とける」という
    apart(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), e0 = cueE(0);
      let out = `<rect width="${W}" height="1920" fill="${SD.room}"/>`;
      const sp0 = c0 + 3.2, span = Math.max(1.5, e0 - sp0 - 1.6), all = prog(t, sp0, span + 1.4);
      let inner = bgWater(t, 46, 300, 13, 0.5);
      inner += `<rect x="-128" y="-128" width="256" height="256" rx="26" fill="#fff" stroke="${SD.crysDk}" stroke-width="8" opacity="${F1(1 - clamp(all * 1.6))}"/>`;
      AP.forEach((p, i) => {
        const a = eio(prog(t, sp0 + p.ord / AP_N * span, 1.6));
        const jx = Math.sin(t * 1.2 + i * 1.9) * 10 * a, jy = Math.cos(t * 1.0 + i * 2.3) * 10 * a;
        inner += smol(lerp(p.hx, p.tx, a) + jx, lerp(p.hy, p.ty, a) + jy, 23, a * (60 + i * 30) + Math.sin(t + i) * 8 * a);
      });
      out += lensV(inner, t, 0.2);
      out += tag(LX - 100, LY + 100, 300, 1210, 'さとうの つぶつぶ', win(t, c0 + 0.5, sp0 + 0.2, 0.3), { col: C.redUi, size: 42 });
      out += tag(LX + AP[12].tx, LY + AP[12].ty, 780, 1210, 'もっと ちいさな つぶ', win(t, e0 - 1.2, c2 - 0.1, 0.3), { col: SD.molDk, size: 40 });
      out += head('コップの なかを おおきく みると', t, 0.3, sp0, C.blueUi, 42);
      out += head('もっと ちいさな つぶに ばらばらに', t, sp0 + 0.2, c1 - 0.1, SD.molDk, 40);
      out += head('みずの なかに まざる', t, c1 + 0.2, c2 - 0.1, C.blueUi, 48);
      out += head('これが「とける」', t, c2 + 0.2, 1e9, C.accent, 50);
      out += pop(text(0, 0, 'とける', { size: 88, w: 900, fill: C.accent, extra: `stroke="${SD.room}" stroke-width="20" paint-order="stroke"` }), t, c2 + 0.5, 540, 1222);
      return out;
    },
    // 3. 小さなつぶには水になじむところ → 水のつぶとくっつく → かこまれて広がる → とても小さくて見えない → 消えたように見える
    stick(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), PX = 540, PY = 840, PW = 960, PH = 640;
      let out = `<rect width="${W}" height="1920" fill="${SD.room}"/>`;
      const pO = 1 - prog(t, c3 + 0.9, 0.5);
      if (pO > 0) {
        let p = `<defs><clipPath id="vpnlc"><rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" rx="40"/></clipPath></defs><rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" rx="40" fill="${SD.waterIn}"/>`;
        const zk = eio(prog(t, c2 + 0.2, 1.4)), tiny = eio(prog(t, c3 + 0.2, 1.0)), sc = lerp(1, 0.2, zk) * lerp(1, 0.08, tiny);
        const cx = i => CL[i].x * 0.6, cy = i => CL[i].y * 1.2;
        let inner = '';
        if (zk > 0) CL.forEach((c, i) => {
          if (i === 5) return;
          const sp = eio(prog(t, c2 + 0.6 + i * 0.08, 1.4)), jx = Math.sin(t * 0.9 + i * 1.7) * 14, jy = Math.cos(t * 0.8 + i * 2.1) * 12;
          inner += g(cluster(t, 130, 1, i * 3, 1), { x: lerp(cx(5) * zk, cx(i), sp) + jx, y: lerp(cy(5) * zk, cy(i), sp) + jy, s: sc, r: i * 47 + t * 6, o: sp * (1 - tiny * 0.85) });
        });
        const dock = prog(t, c1 + 0.3, 2.2);
        inner += g(cluster(t, 130, dock, 0, 0.7 + 0.5 * prog(t, c0 + 0.8, 0.4) + 0.25 * Math.sin(t * 6) * win(t, c0 + 0.8, c1, 0.3)), { x: cx(5) * zk + Math.sin(t * 0.9) * 14 * zk, y: cy(5) * zk + Math.cos(t * 0.8) * 12 * zk, s: sc, o: 1 - tiny * 0.85 });
        p += `<g clip-path="url(#vpnlc)">${inner}</g><rect x="${-PW / 2}" y="${-PH / 2}" width="${PW}" height="${PH}" rx="40" fill="none" stroke="#fff" stroke-width="10"/>`;
        out += g(p, { x: PX, y: PY, o: Math.min(pO, prog(t, 0.2, 0.4)) });
        const a0 = Math.PI / 6 - Math.PI / 3;
        out += tag(PX + Math.cos(a0) * 130, PY + Math.sin(a0) * 130, 780, 590, 'みずに なじむ ところ', win(t, c0 + 1.0, c1 + 0.2, 0.3), { col: SD.knobDk, size: 40 });
        out += tag(PX - 60, PY + 30, 290, 1210, 'さとうの ちいさな つぶ', win(t, c0 + 0.3, c2, 0.3), { col: SD.molDk, size: 38 });
        out += tag(PX + Math.cos(Math.PI / 6) * 178, PY + Math.sin(Math.PI / 6) * 178, 830, 1210, 'みずの つぶ', win(t, c1 + 1.2, c2, 0.3), { col: SD.wmolDk, size: 40 });
      }
      out += head('みずに なじむ ところが ある', t, c0 + 0.4, c1 - 0.1, SD.knobDk, 44);
      out += head('みずの つぶと くっつく', t, c1 + 0.3, c2 - 0.1, SD.wmolDk, 46);
      out += head('かこまれて、おなじように ひろがる', t, c2 + 0.4, c3 - 0.1, C.blueUi, 40);
      out += head('ひとつ ひとつは、とても ちいさい', t, c3 + 0.2, c4 - 0.1, C.blueUi, 42);
      // 小さすぎて見えない
      const qO = prog(t, c3 + 1.1, 0.5);
      if (qO > 0) {
        let q = '';
        const X0 = 170, Y = 720;
        [[110, 0], [62, 215], [32, 365], [14, 470], [5, 540]].forEach(([r, dx], i) => { q += pop(smol(0, 0, r, 0, 1, 0), t, c3 + 1.3 + i * 0.3, X0 + dx, Y); });
        q += g(text(0, 0, '…', { size: 70, w: 900, fill: SD.molDk }), { x: X0 + 640, y: Y - 10, o: prog(t, c3 + 2.9, 0.3) });
        q += g(arrow2(X0 - 60, Y + 150, X0 + 720, Y + 150, SD.molDk, 12), { o: prog(t, c3 + 1.6, 0.4) });
        q += pop(g(eyeIcon(0.9)) + g(cross(0, 0, 1.25), { o: prog(t, c3 + 3.3, 0.3) }), t, c3 + 2.6, 540, 1030);
        q += pop(badge('めには みえない', { fill: C.blueUi, size: 46 }), t, c3 + 3.0, 540, 1200);
        out += g(q, { o: qO * (1 - prog(t, c4 - 0.1, 0.4)) });
      }
      // 消えたように見える（ほんとうは水の中にある）
      const rO = prog(t, c4 + 0.2, 0.5);
      if (rO > 0) {
        let r = cup(250, 1120, 300, 400, t);
        r += g(arrow2(430, 900, 530, 900, C.ochre, 14), { o: prog(t, mid(4, 0.4), 0.3) });
        let dots = `<circle r="220" fill="${SD.waterIn}" stroke="${C.blueUi}" stroke-width="14"/>`;
        for (let i = 0; i < 22; i++) { const [px, py] = sunPt(i, 22, 182); dots += smol(px + Math.sin(t * 1.2 + i * 2) * 8, py + Math.cos(t + i) * 8, 15, i * 40); }
        r += pop(dots, t, mid(4, 0.45), 790, 880);
        r += pop(badge('ほんとうは みずの なかに ある', { fill: C.accent, size: 42 }), t, mid(4, 0.6), 540, 1210);
        out += g(r, { o: rO });
        out += head('きえたように みえる', t, c4 + 0.3, 1e9, C.redUi, 48);
      }
      return out;
    },
  },
  outro(t) {
    let out = roomV(1200);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ちいさな つぶに なって', 76, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('みずに まざっている！', 80, C.blueUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(cup(0, 110, 170, 220, t), t, 0.9, 540, 1090);
    return out;
  },
};
})();
