// おもち ショート：縦の画面（1080×1920）用に描いた場面。道具（トースター・きりもち・水と水蒸気の輪・あみの目・ふくらみの形）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const wallV = () => `<rect width="${W}" height="1920" fill="${MP.wall}"/>` + Array.from({ length: 5 }, (_, i) => `<line x1="${i * 240 + 60}" y1="0" x2="${i * 240 + 60}" y2="1060" stroke="#f3e6cd" stroke-width="5"/>`).join('') +
  `<rect x="0" y="1060" width="${W}" height="860" fill="${MP.counter}"/><rect x="0" y="1060" width="${W}" height="24" fill="${MP.counterDk}"/>`;
const SX = x => (x - 360) * 0.9 + 90, SY = y => (y - 300) * 0.95 + 470;

window.SHORT = {
  words: ['切り餅', 'かちかち', 'ふくらみます', '水', '水蒸気', '約1700倍', '網の目', '風船のゴム', 'ふくらむ'],
  capMax: 11,
  override: {
    // 1. かちかちの切り餅。トースターで焼くと、ぷくーっ。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3);
      let out = wallV();
      const TX = 540, TY = 810, TW = 860, TH = 490, G = toasterGeo(TX, TY, TW, TH);
      const on = prog(t, c1 + 0.2, 0.6), k = eio(prog(t, c1 + d1 * 0.4, d1 * 0.6 + 1.4));
      const wob = k > 0.02 && k < 1 ? Math.sin(t * 9) * 5 * (1 - k) : 0;
      out += toaster(TX, TY, TW, TH, t, on, puffMochi(G.cx - 20, G.rackY - 5, 260 + wob, 84, k), 'htv');
      out += tag(G.cx - 110, G.rackY - 50, G.cx - 150, G.wy + 80, 'かちかち', win(t, c0 + 0.7, c1 + 0.3, 0.3), { size: 46 });
      out += pop(badge('はやおくり ▶▶', { fill: C.ochre, size: 36 }), t, c1 + d1 * 0.4, 840, 520, { end: c3 + 0.2 });
      out += pop(big(0, 0, 'ぷくーっ', 110, MP.heatDk), t, c1 + d1 * 0.75, 420, 470, { end: c3 - 0.1, d: 0.4 });
      out += pop(big(0, 0, 'どうして？', 110, C.ochre), t, c3 + 0.6, 420, 470, { d: 0.4 });
      const wide = t > c1 + d1 * 0.7;
      out += kidShow('B', t, 860, 1250, { s: 0.5, start: 0, n: 1, bubble: false, look: [-8, -6], eyes: wide ? 'wide' : 'open', mouth: wide ? 'o' : null });
      out += kidShow('S', t, 200, 1250, { s: 0.5, start: 0, n: 0, look: [8, -6], eyes: wide ? 'wide' : 'open' });
      return out;
    },
    // 2. おもちの中の水が、焼くと水蒸気に。かさは約1700倍
    steam(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), d3 = cueE(3) - c3;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      // 前半：おもちを切ったところ
      const mo = 1 - prog(t, c2 - 0.3, 0.5);
      if (mo > 0) {
        let m = '';
        const hot = prog(t, c1 + 0.2, 0.6), K = prog(t, c1 + d1 * 0.3, d1 * 0.7 + 1.0);
        m += grillRack(540, 820, 1000) + heatWaves(540, 900, 860, t, { n: 7, o: hot, h: 62 });
        m += `<rect x="70" y="460" width="940" height="340" rx="140" fill="${mix(MP.mochi, '#fff3dc', hot * 0.6)}" stroke="${C.ink}" stroke-width="9"/>`;
        m += pop(badge('おもちを きった ところ', { fill: C.ochre, size: 38 }), t, 0.3, 540, 430);
        SDROP.forEach(([x0, y0, ord], i) => {
          const x = SX(x0), y = SY(y0), a = back(prog(t, c0 + 0.3 + i * 0.05, 0.4)), kk = clamp(K * 30 - ord);
          if (a <= 0) return;
          const jx = Math.sin(t * (2 + kk * 5) + i * 1.9) * (3 + kk * 9), jy = Math.cos(t * (1.7 + kk * 5) + i * 2.3) * (3 + kk * 9);
          if (kk < 1) m += g(drop(0, 0, 16, 1 - kk), { x: x + jx, y: y + jy, s: Math.max(a, 0.01) });
          if (kk > 0) m += vring(x + jx, y + jy, 16, kk);
        });
        m += tag(SX(SDROP[1][0]), SY(SDROP[1][1]) + 16, 300, 1000, 'みず', win(t, c0 + 0.9, c1 + d1 * 0.3 + 1.2, 0.3), { col: C.blueUi, size: 44 });
        m += pop(badge('やいて あたためる', { fill: MP.heatDk, size: 38 }), t, c1 + 0.2, 300, 1180);
        m += tag(SX(SDROP[16][0]), SY(SDROP[16][1]) + 16, 720, 1000, 'すいじょうき', prog(t, c1 + d1 * 0.62, 0.3), { col: MP.vapor, size: 44 });
        m += pop(badge('めに みえない', { fill: C.blueUi, size: 38 }), t, c1 + d1 * 0.7, 760, 1180);
        out += g(m, { o: mo });
      }
      // 後半：かさは やく1700ばい（箱の大きさは ほんとうの わりあい：1辺が 約12倍）
      const bo = prog(t, c2 - 0.2, 0.5);
      if (bo > 0) {
        const A0 = 35, A1 = 420, BX = 330, BY = 1150;
        const k0 = eo(prog(t, c2 + d2 * 0.5, d2 * 0.5 + 0.6)) * 0.14, k1 = eio(prog(t, c3 - 0.1, Math.min(d3, 2.7)));
        const kk = Math.max(k0, k1 > 0 ? lerp(0.14, 1, k1) : 0), a = lerp(A0, A1, kk), n = kk >= 0.999 ? 1700 : Math.max(1, Math.round(Math.pow(a / A0, 3)));
        let b = g(text(0, 0, 'みずが すいじょうきに なると…', { size: 54, w: 900 }), { x: 540, y: 470, o: win(t, c2, c3 - 0.4, 0.4) });
        const wc = { front: MP.drop, top: '#7fb8ea', side: '#2569b3', sw: 4 };
        b += cubeBox(110 - A0 / 2, BY, A0, wc) + text(110, BY + 44, 'みず', { size: 40, w: 900, fill: C.blueUi });
        b += g(arrow2(150, BY - 18, 300, BY - 18, MP.heatDk, 12), { o: prog(t, c2 + d2 * 0.35, 0.4) }) + pop(badge('あたためる', { fill: MP.heatDk, size: 32 }), t, c2 + d2 * 0.35, 210, BY - 84);
        const vo = prog(t, c2 + d2 * 0.45, 0.4);
        if (vo > 0) {
          let v = cubeBox(BX, BY, a, { front: MP.vaporBg, top: '#f2f9fd', side: '#cfe6f3', fo: 0.75, sw: lerp(4, 6, kk), col: mix(C.ink, MP.vapor, 0.25) });
          for (let i = 0; i < 24; i++) {
            const u = tri(rnd(i, 71) * 2 + t * (0.18 + rnd(i, 73) * 0.2)), w = tri(rnd(i, 72) * 2 + t * (0.16 + rnd(i, 74) * 0.2)), dz = rnd(i, 75);
            const r = lerp(3, 12, clamp(kk * 3));
            v += vring(BX + a * 0.3 * dz + r + u * Math.max(0, a - 2 * r), BY - a * 0.2 * dz - r - w * Math.max(0, a - 2 * r), r, 0.5 + 0.5 * (1 - dz));
          }
          v += g(cubeBox(BX, BY, A0, wc), { o: 1 - prog(kk, 0.01, 0.1) });
          b += g(v, { o: vo });
          b += g(text(BX + 210, BY + 44, 'すいじょうき（みえない）', { size: 38, w: 900, fill: MP.vapor }), { o: prog(t, c3 + d3 * 0.5, 0.4) });
        }
        const no = prog(t, c3 - 0.1, 0.3);
        if (no > 0) {
          const done = kk >= 0.999, ps = done ? 1 + 0.12 * Math.max(0, 1 - (t - (c3 + d3 + 0.4)) / 0.4) : 1;
          b += g(text(0, -110, 'かさが やく', { size: 52, w: 900 }) + g(text(150, 0, String(n), { size: 140, w: 900, fill: MP.heatDk, anchor: 'end', ls: 0 }) + text(164, 16, 'ばい', { size: 70, w: 900, fill: MP.heatDk, anchor: 'start' }), { s: ps }), { x: 480, y: 580, o: no });
        }
        out += g(b, { o: bo });
        out += kidShow('B', t, 960, 1250, { s: 0.45, start: cue(4) - 0.9, n: 0, look: [-8, -4], eyes: 'wide', enter: 'slideR', side: 'left' });
      }
      return out;
    },
    // 3. 水蒸気が内側からおし広げる。網の目は切れにくく、よくのびる。風船のゴムのように、閉じこめたまま ふくらむ
    balloon(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const MX = 540, YB = 1040, MW = 520;
      const g1 = eo(prog(t, c0 + 0.4, d0)), g2 = eio(prog(t, c2 + 0.2, d2 + 0.8));
      const H = 100 + 90 * g1 + 120 * g2, bb = 10 + 16 * g1 + 34 * g2;
      out += grillRack(MX, YB + 72, 660) + heatWaves(MX, YB + 150, 540, t, { n: 6, h: 56 });
      out += `<rect x="${MX - MW / 2}" y="${YB - 4}" width="${MW}" height="66" rx="12" fill="${MP.crust}" stroke="${C.ink}" stroke-width="7"/>`;
      out += `<path d="${domePath(MX, YB, MW - 16, H, bb)}" fill="${MP.mochi}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`;
      out += `<path d="${domePath(MX, YB, MW - 16, H, bb, 30)}" fill="${MP.vaporBg}" stroke="#d9cfba" stroke-width="4" stroke-linejoin="round"/>`;
      const nr = Math.round(lerp(7, 24, prog(t, c0 + 0.2, d0 * 0.8)));
      for (let i = 0; i < nr; i++) {
        const u = tri(rnd(i, 81) * 2 + t * (0.3 + rnd(i, 83) * 0.3)), v = tri(rnd(i, 82) * 2 + t * (0.27 + rnd(i, 84) * 0.3));
        const hh = (H - 30) * 0.92 - 34, yy = YB - 28 - v * hh, half = (MW / 2 - 62 + bb * 0.5) * Math.sqrt(Math.max(0.05, 1 - Math.pow(v, 1.6) * 0.9));
        out += vring(MX + (u - 0.5) * 2 * half, yy, 13, 1);
      }
      const po = win(t, c0 + d0 * 0.45, c1 + 0.6, 0.3);
      if (po > 0) {
        const cy = YB - H * 0.36, pl = 0.5 + 0.5 * Math.sin(t * 7);
        [-158, -124, -90, -56, -22].forEach(a => { const r1 = H * 0.2 + pl * 12, r2 = H * 0.2 + 70 + pl * 16, ex = a === -90 ? 1 : 1.5; out += g(arrow2(MX + Math.cos(rad(a)) * r1 * ex, cy + Math.sin(rad(a)) * r1, MX + Math.cos(rad(a)) * r2 * ex, cy + Math.sin(rad(a)) * r2, MP.heatDk, 12), { o: po }); });
      }
      out += pop(badge('なかから ぐいぐい おす', { fill: MP.heatDk, size: 44 }), t, c0 + d0 * 0.5, 540, 450, { end: c1 - 0.1 });
      // ルーペ：のびる あみの め
      const lo = prog(t, c1 - 0.1, 0.4);
      if (lo > 0) {
        const LX = 215, LY = 600, R = 135, wx = MX - (MW / 2 + bb * 0.4) * 0.6, wy = YB - H * 0.6;
        const sx = 1 + 0.55 * (0.5 - 0.5 * Math.cos((t - c1) * 2.6));
        let q = `<line x1="${wx}" y1="${wy}" x2="${LX + R * 0.6}" y2="${LY + R * 0.8}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round"/><circle cx="${wx}" cy="${wy}" r="20" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`;
        q += lens(LX, LY, R, `<rect x="${LX - R}" y="${LY - R}" width="${2 * R}" height="${2 * R}" fill="${MP.mochi}"/>` + meshNet(LX, LY, 2 * R, R, { cell: 46, sx }), { id: 'blv' });
        q += g(ctext(LX - 10, LY + R + 42, '← のびる →', { size: 38, w: 900, fill: MP.starchDk }), { o: prog(t, c1 + d1 * 0.5, 0.3) });
        out += g(q, { o: lo });
        out += pop(badge('あみの めは きれにくい', { fill: MP.starchDk, size: 40 }), t, c1 + d1 * 0.25, 540, 450, { end: c2 - 0.1 });
      }
      // ふうせん
      const fo = prog(t, c2 - 0.1, 0.4);
      if (fo > 0) {
        const FX = 870, FY = 560, r = lerp(55, 105, g2), by = FY + r * 1.14;
        let f = `<path d="M ${FX} ${by + 14} q -14 22 0 44" fill="none" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`;
        f += `<ellipse cx="${FX}" cy="${FY}" rx="${r}" ry="${r * 1.14}" fill="#e8604a" stroke="${C.ink}" stroke-width="7"/><path d="M ${FX - 14} ${by + 20} L ${FX} ${by - 2} L ${FX + 14} ${by + 20} Z" fill="#e8604a" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
        f += `<path d="M ${FX - r * 0.6} ${FY - r * 0.3} Q ${FX - r * 0.5} ${FY - r * 0.78} ${FX - r * 0.1} ${FY - r * 0.86}" fill="none" stroke="#fff" stroke-width="${r * 0.1}" stroke-linecap="round" opacity="0.7"/>`;
        out += g(f, { o: fo });
        out += pop(badge('ふうせんの ゴム', { fill: '#c44a36', size: 34 }), t, c2 + 0.4, FX, 760);
        out += pop(badge('とじこめたまま ふくらむ', { fill: C.accent, size: 42 }), t, c2 + d2 * 0.6, 540, 450);
      }
      out += kidShow('S', t, 960, 1250, { s: 0.45, start: cue(3) - 0.9, n: 0, enter: 'slideR', side: 'left' });
      return out;
    },
  },
  outro(t) {
    let out = wallV() + g(puffMochi(0, 0, 300, 90, 1), { x: 540, y: 1050 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.26"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(big(0, 0, 'なかの みずが', 66, C.ink, { sw: 14 }), { x: 540, y: 610, o: prog(t, 0.3, 0.3) });
    out += g(big(0, 0, 'すいじょうきに なって', 66, C.ink, { sw: 14 }), { x: 540, y: 700, o: prog(t, 0.5, 0.3) });
    out += g(big(0, 0, 'ふくらむ！', 92, MP.heatDk, { sw: 14 }), { x: 540, y: 810, o: prog(t, 0.7, 0.3), s: lerp(0.8, 1, back(prog(t, 0.7, 0.45))) });
    out += pop(badge('ちいさく きって、よく かんでね', { fill: C.red, size: 36 }), t, 1.1, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 46, pad: 38 }), t, 1.4, 540, 1230);
    return out;
  },
};
})();
