// さかなと うみの みず ショート：縦の画面（1080×1920）用に描いた場面。道具（さかな・しお・しずく・うみ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const seaV = (t, id) => {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FD.sea}"/><stop offset="1" stop-color="${FD.sea2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 3; i++) o += `<path d="M ${120 + i * 400} 0 L ${250 + i * 400} 0 L ${150 + i * 400 + Math.sin(t * 0.5 + i) * 30} 1920 L ${-40 + i * 400 + Math.sin(t * 0.5 + i) * 30} 1920 Z" fill="#fff" opacity="0.07"/>`;
  return o;
};

window.SHORT = {
  words: ['魚', '海の水', 'しょっぱい', '塩', 'うすい', 'こい', 'にげて', 'たりなく', 'ごくごく', '水だけ', 'えら', '捨てます'],
  capMax: 11,
  override: {
    // 1. 魚はいつも水の中。まわりは水だらけ。海の魚は、あのしょっぱい海の水を飲んでいる？
    hook(t) {
      const x = 40, y = 420, w = 1000, h = 700;
      let out = `<rect width="${W}" height="1920" fill="${FD.wall}"/><rect y="1140" width="${W}" height="780" fill="${FD.floor}"/>`;
      let tk = `<clipPath id="tkcv"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#tkcv)">` + seaV(t, 'hksea');
      tk += `<path d="M ${x} ${y + h - 60} Q ${x + w * 0.3} ${y + h - 96} ${x + w * 0.6} ${y + h - 62} T ${x + w} ${y + h - 70} L ${x + w} ${y + h} L ${x} ${y + h} Z" fill="${FD.sand}"/>`;
      tk += weed(x + 90, y + h - 60, 190, t, FD.weed, 1) + weed(x + 150, y + h - 56, 130, t, '#3f8f5a', 2) + weed(x + w - 110, y + h - 62, 210, t, FD.weed, 3);
      tk += bubbles(t, 7, 5, x + 60, w - 120, y + h - 40, h - 60);
      for (let i = 0; i < 3; i++) { const fx = x + w + 200 - ((t * 60 + i * 380) % (w + 500)), fy = y + 90 + i * 70 + Math.sin(t * 1.4 + i) * 12; tk += g(fish('salmon', { wag: Math.sin(t * 7 + i) * 12 }), { x: fx, y: fy, s: 0.6, o: 0.55 }).replace('scale(0.6)', 'scale(-0.6 0.6)'); }
      const sw = eo(prog(t, 0.2, 3.2)), FX = lerp(x - 260, 560, sw), FY = 800 + Math.sin(t * 1.6) * 10;
      const drinkO = prog(t, cue(3) + 0.3, 0.4);
      tk += g(fish('sea', { wag: Math.sin(t * (sw < 1 ? 9 : 4)) * 12, m: drinkO > 0 ? paku(t - cue(3)) : 0 }), { x: FX, y: FY, s: 3.0 });
      const sO = prog(t, cueF(3, 0.25), 0.5);
      if (sO > 0) tk += g(saltField(18, 11, x + 40, y + 40, w - 80, h - 150, t, { r: 12, skip: (sx, sy) => Math.hypot((sx - FX) / 300, (sy - FY) / 140) < 1 }), { o: sO });
      tk += `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="none" stroke="#22303f" stroke-width="16"/>`;
      out += tk;
      out += lab(540, 1200, 'まわりは みずだらけ', prog(t, cue(1) + 0.3, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: FD.seaD, size: 48 });
      out += lab(540, 1200, 'しょっぱい うみの みずを、のむ？', prog(t, cueF(3, 0.3), 0.3), { col: FD.seaD, size: 44 });
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: '#fff', extra: `stroke="${FD.seaD}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, cueF(3, 0.55), 860, 600);
      out += kidShow('S', t, 960, 1250, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'left', size: 36, look: [-8, -6] });
      return out;
    },
    // 2. 水は塩のうすいほうからこいほうへ動く。だから海の魚は、体の中の水がまわりの海へにげていく。そのままでは体の水がたりなくなる
    pull(t) {
      const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d3 = cueE(3) - cue(3);
      const aO = 1 - prog(t, cue(1) - 0.5, 0.4), bO = prog(t, cue(1) - 0.2, 0.4);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      if (aO > 0) {
        const X0 = 60, X1 = 1020, MX = 540, Y0 = 560, Y1 = 1080;
        const mv = eio(prog(t, cue(0) + d0 * 0.3, d0 * 0.6)), lvL = lerp(640, 720, mv), lvR = lerp(640, 570, mv);
        let a = `<rect x="${X0}" y="${lvL}" width="${MX - X0}" height="${Y1 - lvL}" fill="#d4eef8"/><rect x="${MX}" y="${lvR}" width="${X1 - MX}" height="${Y1 - lvR}" fill="#6db5e2"/>`;
        a += saltField(2, 31, X0 + 60, 820, MX - X0 - 120, 200, t, { r: 18 }) + saltField(9, 37, MX + 50, 720, X1 - MX - 100, 300, t, { r: 18 });
        for (let i = 0; i < 6; i++) { const f = ((t * 0.45 + i / 6) % 1), yy = 780 + (i * 97 % 220); a += waterDrop(lerp(MX - 220, MX + 220, f), yy + Math.sin(f * 6 + i) * 8, 17, prog(t, cue(0) + d0 * 0.25, 0.4) * Math.sin(f * Math.PI)); }
        a += `<line x1="${MX}" y1="${Y0 + 20}" x2="${MX}" y2="${Y1}" stroke="${C.ochre}" stroke-width="10" stroke-dasharray="22 16" stroke-linecap="round"/>`;
        a += `<path d="M ${X0} ${Y0} L ${X0} ${Y1} L ${X1} ${Y1} L ${X1} ${Y0}" fill="none" stroke="${FD.glassD}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
        a += lab(300, 470, 'しおが うすい', prog(t, 0.4, 0.3), { col: FD.riverT, size: 44 }) + lab(780, 470, 'しおが こい', prog(t, 0.6, 0.3), { col: FD.seaD, size: 44 });
        a += g(arrow2(360, 760, 720, 760, FD.arrow, 16), { o: prog(t, cue(0) + d0 * 0.3, 0.4) });
        a += lab(540, 1180, 'みずは、こい ほうへ うごく', prog(t, cue(0) + d0 * 0.5, 0.3), { col: FD.arrow, size: 46 });
        out += g(a, { o: aO });
      }
      if (bO > 0) {
        const FX = 620, FY = 760, S = 5.8, Wp = (x, y) => [FX + x * S, FY + y * S];
        const dry = eio(prog(t, cue(3) + 0.3, d3 * 0.7));
        let b = seaV(t, 'plsea');
        b += saltField(22, 51, 40, 420, 1000, 780, t, { r: 13, skip: (x, y) => Math.hypot((x - FX + 80) / 560, (y - FY) / 260) < 1 });
        b += g(fish('sea', { cut: 0.92, wag: Math.sin(t * 3) * 6, eye: dry > 0.4 ? 'closed' : 'open' }), { x: FX, y: FY + Math.sin(t * 1.4) * 6, s: S });
        [[-20, -14], [14, 14], [-34, 8]].forEach(([x, y], i) => { const [wx, wy] = Wp(x, y); b += saltSq(wx, wy, 13, 1, i * 25); });
        const esc = prog(t, cue(1) + d1 * 0.35, 0.5);
        [[-30, -16, -42, -44], [4, -18, 8, -46], [-34, 16, -46, 44], [2, 18, 6, 46], [29, -10, 40, -42], [29, 10, 40, 42]].forEach(([x1, y1, x2, y2], i) => {
          const [ax, ay] = Wp(x1, y1), [bx, by] = Wp(x2, y2); b += dotArrow(ax, ay, bx, by, t, esc * clamp((t - cue(1) - d1 * 0.35) * 2 - i * 0.3));
          const f = ((t * 0.6 + i * 0.23) % 1); b += waterDrop(lerp(ax, bx, f), lerp(ay, by, f), 14, esc * Math.sin(f * Math.PI));
        });
        b += lab(540, 450, 'からだの なか：しおが うすい', prog(t, cue(1) + 0.2, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: FD.taiD, size: 42 });
        b += lab(540, 1110, 'うみ：しおが こい', prog(t, cue(1) + 0.5, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: FD.seaD, size: 42 });
        b += lab(540, 1190, 'みずが うみへ にげる', esc * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: FD.arrow, size: 46 });
        const mO = prog(t, cue(3) + 0.1, 0.4);
        if (mO > 0) {
          const lv = lerp(0.92, 0.42, dry), BX = 290, BW = 500, BY = 450;
          let m = `<rect x="${BX}" y="${BY - 30}" width="${BW}" height="60" rx="20" fill="#fff" stroke="${dry > 0.75 && Math.sin(t * 9) > 0 ? C.red : FD.seaD}" stroke-width="7"/><rect x="${BX + 10}" y="${BY - 20}" width="${f1((BW - 20) * lv)}" height="40" rx="12" fill="${FD.drop}"/>`;
          m += lab(540, 1150, 'からだの みず', 1, { col: FD.seaD, size: 42 }) + lab(540, 1225, 'たりない！', prog(t, cue(3) + d3 * 0.7, 0.3), { col: C.red, size: 44 });
          b += g(m, { o: mO });
        }
        out += g(b, { o: bO });
        out += g(kidShow('K', t, 940, 1250, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'left', size: 36, end: cue(3) + 0.2 }), { o: bO });
      }
      return out;
    },
    // 3. 海の魚は海の水をごくごく飲む。おなかで水だけ取りこむ。よけいな塩は、えらから外へぽいっと捨てる
    drink(t) {
      const FX = 620, FY = 760, S = 5.8, Wp = (x, y) => [FX + x * S, FY + y * S];
      let out = seaV(t, 'drsea');
      out += saltField(22, 71, 40, 420, 1000, 780, t, { r: 13, skip: (x, y) => Math.hypot((x - FX + 80) / 560, (y - FY) / 270) < 1 });
      const drinking = prog(t, cue(0) + 0.3, 0.4), gillK = prog(t, cue(2) + 0.2, 0.4);
      out += g(fish('sea', { cut: 0.95, wag: Math.sin(t * 3) * 6, m: drinking > 0 ? 0.25 + 0.75 * paku(t, 0.9) : 0, gillHi: gillK * (0.5 + 0.3 * Math.sin(t * 6)) }), { x: FX, y: FY, s: S });
      const absorb = prog(t, cue(1) + 0.2, 0.5);
      for (let i = 0; i < 9; i++) {
        const f = ((t * 0.3 + i / 9) % 1), isSalt = i % 3 === 2;
        let x, y, o = drinking;
        if (f < 0.3) { const k = f / 0.3; [x, y] = Wp(lerp(118, 60, k), lerp((i % 3 - 1) * 14, 1, k)); o *= clamp(k * 3); }
        else {
          const u = (f - 0.3) / 0.7 * 0.92; [x, y] = Wp(...gutPt(u));
          if (!isSalt && absorb > 0 && u > 0.3) { const k = clamp((u - 0.3) / 0.45), dir = i % 2 ? -1 : 1; y += dir * k * 13 * S; o *= 1 - clamp((k - 0.6) / 0.4); }
          else if (isSalt && gillK > 0 && u > 0.12) {
            const k = clamp((u - 0.12) / 0.3), [gx, gy] = Wp(27, (i % 2 ? -1 : 1) * 14), [ex, ey] = Wp(-6, (i % 2 ? -1 : 1) * 62), [sx, sy] = Wp(...gutPt(0.12));
            if (k < 0.5) { x = lerp(sx, gx, k * 2); y = lerp(sy, gy, k * 2); } else { x = lerp(gx, ex, k * 2 - 1); y = lerp(gy, ey, k * 2 - 1); o *= 1 - clamp((k - 0.8) / 0.2); }
          } else if (u > 0.86) o *= 1 - (u - 0.86) / 0.06;
        }
        out += isSalt ? saltSq(x, y, 12, o, f * 200) : waterDrop(x, y, 13, o);
      }
      out += lab(540, 450, 'ごくごく', drinking * (1 - prog(t, cue(1) - 0.1, 0.3)), { col: FD.arrow, size: 54 });
      const [g1x, g1y] = Wp(...gutPt(0.55));
      out += tag(g1x, g1y, 540, 1180, 'おなかで みずだけ とりこむ', absorb * (1 - prog(t, cue(2) - 0.1, 0.3)), { col: FD.arrow, size: 44 });
      if (absorb > 0) [[0.42, -1], [0.6, 1], [0.76, -1]].forEach(([u, dir]) => { const [qx, qy] = Wp(...gutPt(u)); out += dotArrow(qx, qy + dir * 26, qx, qy + dir * 92, t, absorb * (1 - prog(t, cue(2) - 0.2, 0.4)), { w: 9 }); });
      if (gillK > 0) {
        [-1, 1].forEach(sd => {
          const [ax, ay] = Wp(27, sd * 20), [bx, by] = Wp(6, sd * 58);
          out += g(arrow2(ax, ay, bx, by, FD.saltD, 9), { o: gillK * 0.8 });
          for (let i = 0; i < 3; i++) { const f = ((t * 0.8 + i / 3 + (sd > 0 ? 0.17 : 0)) % 1); out += saltSq(lerp(ax, bx - 40, f), lerp(ay, by + sd * 40, f), 15, gillK * Math.sin(f * Math.PI), f * 300); }
        });
      }
      const [gx, gy] = Wp(27, -22);
      out += tag(gx + 4, gy + 40, 540, 450, 'しおは えらから そとへ', gillK, { col: FD.saltD, size: 44 });
      out += kidShow('B', t, 110, 1250, { s: 0.5, start: cue(3) - 0.9, n: 0, side: 'right', size: 36 });
      return out;
    },
  },
  outro(t) {
    let out = seaV(t, 'otsea') + g(fish('sea', { m: paku(t, 0.9) }), { x: 620, y: 860, s: 4.6 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'うみの さかなは', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ごくごく のむ！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ひとは うみの みずを のんでは いけません', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
