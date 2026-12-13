// はなぢ ショート：縦の画面（1080×1920）用。道具（おとうとの かお・あたまの だんめん・はなの なかの かわ・すわった こ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');

window.SHORT = {
  words: ['たらり', '鼻血', '鼻の穴', 'すぐ近く', '血管', 'あみの目', 'ここから', '入り口', 'かわきやすい', 'いじったり', 'ぷちっ', '前にかたむけ', 'やわらかい', 'ぎゅっと', '上を向く', 'まちがい'],
  capMax: 11,
  override: {
    // 1. あそんで いたら、はなから ちが たらり
    hook(t) {
      const c0 = cue(0), Td = cueE(0) - 1.1, shock = t > Td + 0.5, c2 = cue(2);
      let out = NBDEFS + BG('#fff3ea', '#ffe5d2');
      const ZX = 540, ZY = 760, ZR = 330, bleed = prog(t, Td, 1.5);
      const z = `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#fffaf0"/>` + g(kidFace(t, { S: 3.4, bleed, eyes: shock ? 'wide' : 'open', mouth: shock ? 'o' : 'smile', look: shock ? [0, 7] : [0, 0] }), { x: ZX, y: ZY + 14 });
      out += pop(`<g transform="translate(${-ZX} ${-ZY})"><clipPath id="zcv"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><g clip-path="url(#zcv)">${z}</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/></g>`, t, 0.2, ZX, ZY);
      out += burst(250, 1060, 'たらり', t, Td + 0.2, { col: NB.bloodDk, size: 64, end: c2 + 0.2, fill: '#ffe9e4' });
      out += kidShow('B', t, 900, 1250, { s: 0.5, start: cue(1) - 0.6, n: 0, side: 'left', size: 42, eyes: 'wide', mouth: 'o', end: c2 + 0.2 });
      [[170, 500, 0, -10], [900, 520, 0.25, 12]].forEach(([x, y, dl, r]) => { out += pop(BIG('？', 140, C.ochre), t, c2 + 0.6 + dl, x, y + Math.sin(t * 3 + dl * 9) * 8); });
      out += pop(badge('こどもに よく ある！', { fill: C.accent, size: 46, pad: 36 }), t, c2 + 0.3, 540, 1180);
      return out;
    },
    // 2. まんなかの かべの、はなの あなに ちかい ところに、ほそい けっかんの あみ
    where(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1);
      let out = NBDEFS + BG('#eef6ff', '#ddeeff');
      const X0 = -40, Y0 = 250, S = 4.2, P = (x, y) => [X0 + x * S, Y0 + y * S];
      const mesh = prog(t, c0 + d0 * 0.55, 0.8), glow = prog(t, c0 + d0 * 0.55, 0.6) * (0.6 + 0.4 * Math.sin(t * 4));
      out += pop(`<g transform="translate(${-X0 - 100 * S} ${-Y0 - 110 * S})">` + headAt(X0, Y0, S, 0, headSide(t, { id: 'hdv', cut: 1, mesh, glow, wall: win(t, c0 + 0.2, c0 + d0 * 0.5, 0.4) })) + `</g>`, t, 0.1, X0 + 100 * S, Y0 + 110 * S, { d: 0.5 });
      const [wx, wy] = P(124, 98), [mx, my] = P(148.5, 109.5), [nx, ny] = P(163, 121);
      out += tag(wx, wy, 300, 450, 'まんなかの かべ', win(t, c0 + 0.3, 1e9, 0.3), { col: NB.mucTx, size: 40 });
      const ro = win(t, c0 + d0 * 0.3, 1e9, 0.3);
      if (ro > 0) out += g(`<circle cx="${nx}" cy="${ny - 6}" r="${42 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.blueUi}" stroke-width="7"/>`, { o: ro }) + tag(nx + 30, ny + 22, 880, 560, 'はなの あな', ro, { col: C.blueUi, size: 40 });
      const ZX = 800, ZY = 1040, ZR = 150, zo = prog(t, c0 + d0 * 0.7, 0.4);
      if (zo > 0) {
        out += g(`<line x1="${mx}" y1="${my}" x2="${ZX - 120}" y2="${ZY - 90}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="10 12" stroke-linecap="round"/>`, { o: zo });
        out += pop(`<circle r="${ZR}" fill="${NB.muc}"/>` + meshNet(0, 0, 7.5, NB.bloodDk, 1.1) + g(meshNet(0, 0, 7.5, NB.blood, 0.8), { r: 62, s: 0.82 }) + `<circle r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="10"/>`, t, c0 + d0 * 0.7, ZX, ZY);
        out += pop(lab(0, 0, 'ほそい けっかんの あみ', 1, { col: NB.bloodDk, size: 38 }), t, c0 + d0 * 0.85, 330, 1200, { end: c1 });
      }
      const ho = prog(t, c1 + 0.3, 0.3);
      if (ho > 0) {
        out += g(`<circle cx="${mx}" cy="${my}" r="${34 + 26 * ((t * 0.9) % 1)}" fill="none" stroke="${NB.blood}" stroke-width="7" opacity="${1 - (t * 0.9) % 1}"/>`, { o: ho });
        out += pop(badge('はなぢの おおくは ここから', { fill: NB.bloodDk, size: 44, pad: 36 }), t, c1 + 0.4, 400, 1200);
      }
      return out;
    },
    // 3. はなの いりぐちは かわきやすい → ゆびで いじる・なんども かむ → ぷちっ
    dry(t) {
      const c0 = cue(0), c2 = cue(2);
      let out = NBDEFS + BG('#fff8e6', '#ffefc4');
      const MX = 70, MY = 560, MW = 940, AIR = 300, TH = 130, BS = 110;
      const Tr = c2 + 0.3, Tb = c2 + (cueE(2) - c2) * 0.3, Tp = cueE(2) - 1.9;
      const dry = eo(prog(t, c0 + 2.6, 3.4)), crust = eo(prog(t, c0 + 4.6, 1.4)) * (1 - prog(t, Tr + 0.6, 1.6));
      const cut = prog(t, Tp, 0.25), bleed = prog(t, Tp + 0.1, 1.5);
      out += pop(`<g transform="translate(${-MW / 2} ${-(AIR + TH + BS) / 2})">` + mucosa(t, { id: 'mzv', w: MW, air: AIR, th: TH, base: BS, dry, crust, cut, bleed }) + `</g>`, t, 0.3, MX + MW / 2, MY + (AIR + TH + BS) / 2);
      const so = prog(t, 0.8, 0.4);
      out += g(text(0, 0, 'くうき', { size: 40, w: 900, fill: NB.coldDk, anchor: 'start' }), { x: MX + 30, y: MY + 46, o: so });
      out += g(text(0, 0, 'はなの いりぐちの かわ', { size: 34, w: 900, fill: NB.mucTx, anchor: 'start' }), { x: MX + 30, y: MY + AIR + 34, o: so });
      const wo = win(t, c0 + 0.5, c2 - 0.2, 0.4);
      if (wo > 0) for (let i = 0; i < 5; i++) {
        const u = (t * 0.45 + i / 5) % 1, x = MX + MW - 60 - u * (MW - 260), y = MY + 110 + (i % 3) * 52 + Math.sin(u * 6 + i) * 6;
        out += g(arrow2(120, 0, 0, 0, NB.cold, 12), { x, y, o: wo * Math.min(1, u * 6, (1 - u) * 6) });
      }
      out += pop(badge('くうきが いちばん さきに あたる', { fill: NB.coldDk, size: 40, pad: 30 }), t, c0 + 1.2, 540, 470, { end: c2 - 0.2 });
      out += pop(lab(0, 0, 'かさかさ', 1, { col: NB.crustDk, size: 46 }), t, c0 + 5.0, MX + MW - 190, MY + AIR - 60, { end: Tp + 0.2 });
      const fo = win(t, Tr, Tb + 0.2, 0.35);
      if (fo > 0) {
        const fx = MX + MW / 2 + Math.sin((t - Tr) * 5.2) * 78 * prog(t, Tr + 0.5, 0.3), fy = MY + AIR - 6 + (1 - eo(prog(t, Tr, 0.5))) * -150;
        out += `<clipPath id="fgv"><rect x="${MX}" y="${MY}" width="${MW}" height="${AIR + 20}"/></clipPath><g clip-path="url(#fgv)" opacity="${fo}">${g(fingerTip(), { x: fx, y: fy })}</g>`;
        out += pop(badge('ゆびで いじる', { fill: C.ink, size: 44, pad: 34 }), t, Tr + 0.4, 540, 470, { end: Tb + 0.2 });
      }
      const bo = win(t, Tb, Tp + 0.1, 0.35);
      if (bo > 0) {
        const sh = Math.sin(t * 16) * 3;
        out += g(`<clipPath id="blv"><circle r="104"/></clipPath><circle r="104" fill="#fff"/><g clip-path="url(#blv)">${g(kidFace(t, { S: 1.1, eyes: 'closed', mouth: 'flat', tissue: 'blow' }), { x: sh, y: 8 })}</g><circle r="104" fill="none" stroke="${C.blueUi}" stroke-width="8"/>` +
          text(170, -50, 'チーン', { size: 42, w: 900, fill: C.blueUi }), { x: MX + MW / 2 - 60, y: MY + 140, o: bo });
        out += pop(badge('なんども はなを かむ', { fill: C.blueUi, size: 44, pad: 34 }), t, Tb + 0.2, 540, 470, { end: Tp + 0.1 });
      }
      out += impact(MX + MW / 2, MY + AIR + TH * 0.6, prog(t, Tp, 0.45), NB.blood, 70);
      out += burst(MX + MW / 2 + 250, MY + 130, 'ぷちっ', t, Tp, { col: NB.bloodDk, size: 76, fill: '#ffe9e4' });
      out += pop(badge('けっかんが きれる', { fill: NB.bloodDk, size: 46, pad: 36 }), t, Tp + 0.6, 540, 470);
      out += kidShow('K', t, 860, 1250, { s: 0.85, start: cue(1) - 0.7, n: 0, end: c2 + 0.3, side: 'left', size: 42 });
      return out;
    },
    // 4. はなぢが でたら：すわって すこし まえに → やわらかい ところを つまむ → うえを むくのは まちがい
    stop(t) {
      const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2);
      let out = NBDEFS + BG('#e9f8f0', '#d4f1e2');
      const wrong = prog(t, c2 + 0.2, 0.6);
      const lean = lerp(eo(prog(t, c0 + 1.2, 1.0)), -1.2, eo(wrong)), pin = prog(t, c1 + d1 * 0.4, 0.5) * (1 - wrong);
      out += pop(card(560, 820) + g(sitKid(t, { id: 'skv', lean, pinch: pin, eye: wrong > 0.5 ? 'closed' : 'open' }), { x: 10, y: 380, s: 1.45 }), t, 0.2, 320, 830);
      out += pop(badge('すわって、すこし まえに', { fill: C.accent, size: 42, pad: 32 }), t, c0 + 0.5, 540, 460, { end: c1 });
      if (t > c1 - 0.3 && t < c2 + 0.2) {
        const X0 = 640, Y0 = 600, S = 1.6;
        const hin = prog(t, c1 + d1 * 0.4, 0.6), hk = eo(hin), hdx = (1 - hk) * 70, hdy = (1 - hk) * 50;
        let h = headAt(X0, Y0, S, 0, g(pinchBack(), { x: hdx, y: hdy, o: hin }), 1);
        h += headAt(X0, Y0, S, 0, headSide(t, { id: 'hdsv', cut: 0, bone: prog(t, c1 + 0.5, 0.4), soft: prog(t, c1 + 1.3, 0.4) }));
        h += headAt(X0, Y0, S, 0, g(pinchFront(), { x: hdx, y: hdy, o: hin }), 1);
        out += g(`<rect x="610" y="580" width="440" height="460" rx="30" fill="#fff" filter="url(#shadow)"/><clipPath id="pcv"><rect x="610" y="580" width="440" height="460" rx="30"/></clipPath><g clip-path="url(#pcv)">${h}</g>`, { o: win(t, c1 - 0.3, c2 + 0.2, 0.3) });
        out += pop(badge('やわらかい ところを ぎゅっ', { fill: NB.bloodDk, size: 42, pad: 32 }), t, c1 + d1 * 0.4, 540, 460, { end: c2 + 0.2 });
      }
      if (wrong > 0) {
        out += pop(batsu(80), t, c2 + 0.6, 800, 760);
        out += pop(badge('うえを むくのは まちがい', { fill: C.red, size: 46, pad: 36 }), t, c2 + 0.4, 540, 460);
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('はなの あなの ちかくに', 68), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('ほそい けっかんの あみ！', 84, NB.bloodDk), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'はなの あなに ゆびを いれないでね', { size: 40, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 130, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
