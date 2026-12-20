// ひやけ ショート：縦の画面（1080×1920）用に描いた場面。道具（うで・ひふの だんめん・いろの さいぼう・メラニン・しがいせん）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const air = () => HYDEFS + `<rect width="${W}" height="1920" fill="url(#hyAir)"/>`;

window.SHORT = {
  words: ['日焼け', '黒く', 'そで', '設計図', 'メラニン', '茶色いつぶ', '帽子', '紫外線', '守ります', '黒っぽく'],
  capMax: 11,
  override: {
    // 1. 夏、外でたくさん遊ぶと、何日かして、うでや顔が黒っぽくなる。でも、Tシャツのそでの中は、もとの色のまま。どうして黒く日焼けする？
    hook(t) {
      const Td = cue(0) + 3.6, Tl = cue(1) + 0.8;
      let out = HYDEFS + `<rect width="${W}" height="1920" fill="url(#hyAir)"/>` + sunRays(920, 500, 70, t);
      out += cloud(240 + t * 6, 480, 0.5, '#fff', 0.9);
      out += `<path d="M 0 1080 Q 300 1030 600 1070 T ${W} 1060 L ${W} 1920 L 0 1920 Z" fill="${HY.grass}"/><path d="M 0 1160 Q 400 1120 800 1170 T ${W} 1160 L ${W} 1920 L 0 1920 Z" fill="${HY.grassDk}"/>`;
      out += sunflower(960, 1180, 0.8, t);
      const ZX = 540, ZY = 760, ZR = 300;
      const tan = eo(prog(t, Td, 1.8)), lift = eio(prog(t, Tl, 1.0));
      let z = `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#fffaf0"/>` + g(armFig({ tan, lift, id: 'amhv' }), { x: ZX + 20, y: ZY + 30, s: 0.78 });
      out += `<clipPath id="zcv"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath>`;
      out += pop(`<g transform="translate(${-ZX} ${-ZY})"><g clip-path="url(#zcv)">${z}</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/></g>`, t, 0.3, ZX, ZY, { d: 0.5 });
      out += pop(badge('なんにちか あと', { fill: C.ochre, size: 46, pad: 40 }), t, Td - 0.2, 540, 450, { end: Tl + 0.8 });
      const lo = prog(t, Tl + 1.0, 0.4);
      out += tag(ZX + 20 - 0.78 * 138, ZY + 30, 300, 450, 'そでの なか', lo, { size: 40 }) + tag(ZX + 20 + 0.78 * 110, ZY + 30, 790, 450, 'そでの そと', lo, { size: 40, col: '#8a5a3a' });
      out += lab(540, 1150, 'もとの いろの まま', prog(t, Tl + 2.0, 0.4) * (1 - prog(t, cue(3) - 0.2, 0.3)), { size: 42, col: C.accent });
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), t, cue(3) + 1.2, 900, 1000);
      out += kidShow('S', t, 110, 1250, { s: 0.5, start: 0.2, n: 0, side: 'right', size: 36, look: [8, -4] });
      return out;
    },
    // 2. 設計図にきずがつくと、皮ふの細胞が「メラニンを作って」と合図。すると色の細胞は「メラニン」という茶色いつぶを、どんどん作りはじめる
    melano(t) {
      const cam = camOf(800, 200, 1.05, 540, 780);
      const T2 = cue(0), h1 = T2 + 1.1, h2 = T2 + 1.5, T3 = cue(1);
      const st = (row, c) => row === 'B' && c === 3 ? { dmg: prog(t, h1, 0.3) } : row === 'B' && c === 4 ? { dmg: prog(t, h2, 0.3) } : null;
      const mk = eo(prog(t, T3 + 0.8, 4.5)), sigOn = t > T2 + 2.2;
      let sk = skinCut(t, { st, mcMel: mk, mcGlow: sigOn ? 0.45 + 0.3 * Math.sin(t * 6) : 0, mcEyes: mk > 0.05 ? 'smile' : 'open', mcMouth: mk > 0.05 ? 'open' : 'smile' });
      if (sigOn) [3, 4].forEach((c, j) => {
        const [nx, ny] = nucB(c);
        for (let i = 0; i < 5; i++) { const ph = ((t - T2 - 2.2) * 0.55 + i / 5 + j * 0.1) % 1, x = lerp(nx, 800 + (c === 3 ? -30 : 30), eio(ph)), y = lerp(ny + 20, 236, eio(ph)) - Math.sin(ph * Math.PI) * 14; sk += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${HY.sig}" stroke="${HY.sigDk}" stroke-width="2.5" opacity="${Math.min(1, ph * 6, (1 - ph) * 6).toFixed(2)}"/>`; }
      });
      let out = air() + g(sk, cam);
      const [m0, m1] = cam.P(800, 268);
      const [c3x, c3y] = cam.P(...nucB(3)), [c4x, c4y] = cam.P(...nucB(4));
      out += uvRay(c3x - 120, 440, c3x - 8, c3y - 10, { k: prog(t, T2 + 0.4, 0.7), o: 1 - prog(t, T2 + 2.4, 0.5), w: 11, amp: 15, seg: 34 }) + impact(c3x, c3y, prog(t, h1, 0.6), C.red, 60);
      out += uvRay(c4x - 120, 440, c4x - 8, c4y - 10, { k: prog(t, T2 + 0.8, 0.7), o: 1 - prog(t, T2 + 2.4, 0.5), w: 11, amp: 15, seg: 34 }) + impact(c4x, c4y, prog(t, h2, 0.6), C.red, 60);
      out += tag(c4x + 26, c4y + 24, 800, 1180, 'せっけいずに きず', win(t, h2 + 0.2, T2 + 3.6, 0.3), { size: 42, col: C.red });
      out += burst(540, 470, 'メラニンを つくって！', t, T2 + 3.0, { col: HY.sigDk, size: 46, end: T3 + 1.2, fill: '#fff8d6' });
      out += tag(m0 - 84, m1 + 26, 280, 1180, 'いろの さいぼう', prog(t, 0.5, 0.4) * (1 - prog(t, T3 + 1.4, 0.3)), { size: 42, col: '#8a5a2a' });
      out += tag(m0 + 60, m1 + 44, 540, 1180, 'メラニン（ちゃいろい つぶ）', prog(t, T3 + 2.2, 0.4), { size: 42, col: HY.melDk });
      return out;
    },
    // 3. メラニンをもらった細胞は、つぶを設計図の上に帽子のようにのせる。メラニンの帽子は紫外線をすいこんで設計図を守る。茶色いメラニンがふえるから、はだが黒っぽく見える
    cap(t) {
      const T0 = cue(0), T1 = cue(1), T3 = cue(3);
      const z = eio(prog(t, T3 - 0.4, 1.6));
      const cam = camOf(800, lerp(110, 170, z), lerp(2.2, 0.95, z), 540, lerp(800, 980, z));
      const all = prog(t, T3 + 0.6, 1.6);
      const capOf = c => eio(prog(t, T0 + 2.4 + Math.abs(c - 3) * 0.35, 2.0));
      const st = (row, c) => row === 'B' && c >= 2 && c <= 5 ? { mel: 1, cap: capOf(c) } : { mel: all, cap: all > 0 ? 1 : 0 };
      let out = air() + g(skinCut(t, { st, mcMel: 1, mcEyes: 'smile' }), cam);
      const zo = 1 - prog(t, T3 - 0.5, 0.4);
      if (zo > 0) {
        let a = '';
        if (t > T1 + 0.3) [[670, 0], [730, 0.5], [870, 0.25], [930, 0.75]].forEach(([lx, off], i) => { const [x2, y2] = cam.P(lx, 78), raw = (t - T1 - 0.3) * 0.42 - off; if (raw >= 0) a += uvLoop(x2 - 100 + i * 10, 420, x2, y2, raw % 1, { w: 12 }); });
        const [n3x, n3y] = cam.P(...nucB(3)), [n4x, n4y] = cam.P(...nucB(4));
        a += tag(...cam.P(735, 104), 300, 470, 'メラニンの ぼうし', win(t, T0 + 4.0, T1 + 0.4, 0.3), { size: 46, col: HY.melDk });
        a += tag(...cam.P(930, 78), 820, 470, 'すいこむ', prog(t, T1 + 1.4, 0.4), { size: 46, col: HY.uvDk });
        const ok = prog(t, T1 + 3.0, 0.4);
        a += pop(g(okIcon(), { s: 1.6 }), t, T1 + 3.0, n3x + 70, n3y + 40) + pop(g(okIcon(), { s: 1.6 }), t, T1 + 3.3, n4x + 70, n4y + 40);
        a += lab(540, 1190, 'せっけいずを まもる', ok, { size: 48, col: C.accent });
        out += g(a, { o: zo });
      }
      out += kidShow('K', t, 950, 1250, { s: 0.5, start: cue(2) - 0.8, n: 0, side: 'left', size: 36, end: T3 - 0.1 });
      const eO = prog(t, T3 + 0.9, 0.5);
      if (eO > 0) {
        const tn = eo(prog(t, T3 + 1.0, 2.2));
        out += g(clipCard('cpav', 760, 230, g(armFig({ tan: tn, lift: 1, id: 'amcv' }), { x: 30, y: 0, s: 0.72 }), { fill: '#fffdf6' }), { x: 540, y: 560, o: eO, s: lerp(0.94, 1, eo(eO)) });
        out += lab(540, 1190, 'メラニンが ふえて くろっぽく みえる', prog(t, T3 + 2.0, 0.4), { size: 40, col: HY.melDk });
      }
      return out;
    },
  },
  outro(t) {
    let out = air() + g(clipCard('cpov', 800, 250, g(armFig({ tan: 1, lift: 1, id: 'amov' }), { x: 30, y: 0, s: 0.76 }), { fill: '#fffdf6' }), { x: 540, y: 980 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ちゃいろい つぶ（メラニン）が', { size: 56, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ふえて ひふを まもる！', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('おひさまは ぜったいに ちょくせつ みないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
