// ふみきり ショート：縦の画面（1080×1920）用に描いた場面。道具（けいほうき・せんろ・でんきの つぶ・しゃりんと しゃじく）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, YA = 760, YB = 940, SX = 130, EX = 960;
const loopV = () => [[SX, YA], [EX, YA], [EX, YB], [SX, YB]];

window.SHORT = {
  words: ['ふみきり', '電車', 'レール', '電気', '車輪', '車軸', '鉄', '近道', 'つながった', '電車が来た'],
  capMax: 11,
  override: {
    // 1. ふみきりがカンカンと鳴りはじめた。でも電車はまだ見えない。どうして電車が来るとわかる？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = `<linearGradient id="hskyv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fd"/></linearGradient><rect width="${W}" height="1920" fill="url(#hskyv)"/>`;
      out += cloud(260 + t * 6, 470, 0.6) + cloud(820 - t * 4, 540, 0.45, '#fff', 0.85);
      out += `<path d="M 0 900 Q 300 850 600 890 T ${W} 880 L ${W} 960 L 0 960 Z" fill="#b5dba3"/>` + house(120, 912, 0.55) + tree(980, 914, 0.6);
      out += `<rect x="0" y="940" width="${W}" height="${1920 - 940}" fill="#dfe8cf"/><path d="M 340 1010 L 740 1010 L 900 1920 L 180 1920 Z" fill="#cfc9bd"/>`;
      out += trackSide(-10, W + 10, 976);
      out += `<rect x="340" y="968" width="400" height="52" fill="#b9b3a6"/><rect x="-10" y="974" width="${W + 20}" height="10" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="3"/>`;
      const on = prog(t, c0 - 0.3, 0.3), arm = eio(prog(t, c0 + 0.6, 2.2));
      out += g(xing(t, { on }), { x: 300, y: 964, s: 0.36 });
      out += g(xing(t, { on, arm, armL: 468 }), { x: 820, y: 1240, s: 0.85 });
      out += kan(820, 470, t, on * (1 - prog(t, c3 + 0.3, 0.4)));
      out += sndArcs(820, 1040, 0, t, { o: on * 0.8, n: 3, gap: 30, r0: 110, half: 0.4 }) + sndArcs(820, 1040, Math.PI, t, { o: on * 0.8 * (1 - prog(t, c3 + 0.3, 0.4)), n: 3, gap: 30, r0: 110, half: 0.4 });
      const nO = win(t, c1 + 0.3, c3 + 0.1, 0.3);
      out += lab(170, 830, 'みえない…', nO * prog(t, c1 + 0.3, 0.3), { col: C.muted, size: 38 }) + lab(900, 830, 'みえない…', nO * prog(t, c1 + 1.0, 0.3), { col: C.muted, size: 38 });
      out += g(arrow2(170, 870, 60, 950, C.muted, 8), { o: nO * prog(t, c1 + 0.3, 0.3) }) + g(arrow2(900, 870, 1010, 950, C.muted, 8), { o: nO * prog(t, c1 + 1.0, 0.3) });
      const lk = t > c1 && t < c3 ? [Math.sin((t - c1) * 2.2) * 9, -3] : [7, -4];
      out += kidShow('S', t, 110, 1250, { s: 0.5, start: 0.1, n: 0, bubble: false, look: lk });
      out += kidShow('B', t, 260, 1250, { s: 0.5, start: 0.3, n: 1, side: 'right', size: 36, look: lk });
      out += pop(bigQ(150), t, c3 + 0.5, 560, 640);
      out += lab(540, 470, 'どうして わかるの？', prog(t, c3 + 0.8, 0.3), { col: C.redUi, size: 50 });
      return out;
    },
    // 2. 2本のレールには、電気が流れている
    rails(t) {
      const c0 = cue(0);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + trackTop(-20, W + 20, YA, YB);
      const eO = prog(t, c0 + 0.5, 0.5);
      out += g(srcBox(SX, YA, YB) + endWire(EX, YA, YB), { o: eO });
      out += flowDots(t - c0, loopV(), { o: eO });
      out += lab(540, 470, 'うえから みた せんろ', win(t, 0.2, c0 + 1.0, 0.3), { col: C.accent, size: 46 });
      out += tag(520, YA, 520, 600, 'レール', prog(t, 0.4, 0.3) * (1 - prog(t, c0 + 1.2, 0.3)), { col: RC.railD, size: 44 });
      out += tag(700, YB, 700, 1100, 'レール', prog(t, 0.6, 0.3) * (1 - prog(t, c0 + 1.2, 0.3)), { col: RC.railD, size: 44 });
      out += lab(540, 470, 'レールに でんきが ながれて いる', prog(t, c0 + 1.2, 0.3), { col: C.blueUi, size: 44 });
      return out;
    },
    // 3. 車輪の右と左は鉄の棒「車軸」でつながっている。車輪も車軸も鉄なので電気が通れる
    axle(t) {
      const c0 = cue(0), c1 = cue(1), CX = 540, GY = 1000, HW = 260;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += `<rect x="${CX - 520}" y="${GY + 60}" width="1040" height="36" rx="10" fill="${RC.gravel}" stroke="#d2c8b2" stroke-width="3"/><rect x="${CX - 470}" y="${GY + 44}" width="940" height="22" rx="6" fill="${RC.tie}" stroke="${RC.tieD}" stroke-width="3"/>`;
      [-HW, HW].forEach(x => { out += `<path d="M ${CX + x - 30} ${GY} h 60 v 20 h -20 v 14 h 30 v 12 h -80 v -12 h 30 v -14 h -20 Z" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="4" stroke-linejoin="round"/>`; });
      const bo = 1 - 0.72 * eio(prog(t, c0 + 1.2, 1.0));
      out += g(`<rect x="-310" y="-560" width="620" height="430" rx="46" fill="${RC.trainG}" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="6"/><rect x="-245" y="-510" width="490" height="170" rx="20" fill="#d7efff" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="5"/><rect x="-310" y="-300" width="620" height="20" fill="#fffaf0"/><circle cx="-215" cy="-220" r="22" fill="#fff3b0"/><circle cx="215" cy="-220" r="22" fill="#fff3b0"/><rect x="-250" y="-136" width="500" height="40" rx="10" fill="#4a5055"/>`, { x: CX, y: GY, o: bo });
      out += `<rect x="${CX - HW}" y="${GY - 146}" width="${2 * HW}" height="32" rx="8" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/>`;
      [-1, 1].forEach(sd => { const x = CX + sd * HW; out += `<rect x="${x - 26}" y="${GY - 260}" width="52" height="260" rx="14" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/><rect x="${sd < 0 ? x + 20 : x - 40}" y="${GY - 274}" width="20" height="292" rx="8" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/>`; });
      out += tag(CX - HW, GY - 200, 170, 1170, 'しゃりん', prog(t, cueF(0, 0.12), 0.3), { col: RC.wheelD, size: 44 });
      out += tag(CX + HW, GY - 200, 910, 1170, 'しゃりん', prog(t, cueF(0, 0.2), 0.3), { col: RC.wheelD, size: 44 });
      out += tag(CX, GY - 130, CX, 470, 'しゃじく（てつの ぼう）', prog(t, cueF(0, 0.62), 0.3) * (1 - prog(t, c1 + 1.6, 0.3)), { col: RC.wheelD, size: 46 });
      const eO = prog(t, cueF(1, 0.45), 0.5);
      if (eO > 0) {
        const pts = [[CX - HW, GY + 10], [CX - HW, GY - 130], [CX + HW, GY - 130], [CX + HW, GY + 10]];
        out += pline(pts, 16, RC.short, `opacity="${f2(0.9 * eO)}"`) + flowDots(t, [...pts, [CX + HW, GY + 10]], { o: eO, speed: 300, gap: 110 });
        out += lab(CX, 470, 'でんきが とおれる', prog(t, c1 + 1.8, 0.3), { col: C.blueUi, size: 50 });
      }
      out += pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.3, CX - HW - 120, GY - 120) + pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.6, CX, GY - 206) + pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.9, CX + HW + 120, GY - 120);
      return out;
    },
    // 4. 車輪がレールに乗ると、電気が車輪と車軸を通って近道。2本のレールが車輪でつながったから。電気の通り方が変わると、ふみきりは「電車が来た」とわかって鳴りはじめる
    short(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + trackTop(-20, W + 20, YA, YB) + srcBox(SX, YA, YB) + endWire(EX, YA, YB);
      const WX = 560 + 26 * Math.max(0, t - c4 - 0.2);
      const sh = eio(prog(t, c1, 0.6)), tOn = c1 - 0.5;
      out += flowDots(t, loopV(), { o: 1 - sh });
      out += flowDots(t, [[SX, YA], [WX, YA], [WX, YB], [SX, YB]], { o: sh });
      const trO = prog(t, c4 + 0.2, 0.8);
      if (trO > 0) {
        out += g(`<path d="M ${WX - 110} ${YA - 70} L ${WX + 700} ${YA - 70} Q ${WX + 800} ${YA - 70} ${WX + 800} ${(YA + YB) / 2} Q ${WX + 800} ${YB + 70} ${WX + 700} ${YB + 70} L ${WX - 110} ${YB + 70} Z" fill="${RC.trainG}" fill-opacity="0.3" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="6" stroke-linejoin="round"/>`, { o: trO });
        [150, 520].forEach(dx => { out += g(axleTop(YA, YB), { x: WX + dx, o: trO }); });
      }
      const dn = prog(t, c0 + 0.5, 0.5);
      if (dn > 0) {
        const k = eo(prog(t, tOn - 0.9, 0.9)), hl = win(t, c2 + 0.2, c3, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
        out += g(axleTop(YA, YB, hl), { x: WX, y: (1 - k) * -60, o: dn });
      }
      const ring = prog(t, cueF(3, 0.4), 0.3);
      out += g(xing(t, { on: ring }), { x: 900, y: 640, s: 0.42 });
      out += kan(700, 480, t, ring, 0.8);
      out += lab(540, 1150, 'でんきは ぐるっと まわる', win(t, 0.2, c1 - 0.2, 0.3), { col: C.blueUi, size: 46 });
      out += tag(WX, (YA + YB) / 2, 540, 1150, 'ちかみち', prog(t, c1 + 0.7, 0.3) * (1 - prog(t, c2 + 0.1, 0.3)), { col: '#b98a00', size: 50 });
      out += lab(540, 1150, 'レールが しゃりんで つながった', win(t, c2 + 0.3, c3 - 0.1, 0.3), { col: RC.wheelD, size: 46 });
      out += burst(400, 560, 'でんしゃが きた！', t, cueF(3, 0.4), { col: RC.sound, size: 50 });
      out += kidShow('S', t, 110, 1250, { s: 0.5, start: c4 - 0.9, n: 0, side: 'right', size: 38 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + trackTop(-20, W + 20, YA, YB) + g(axleTop(YA, YB), { x: 540 }) + g(xing(t, { on: 1 }), { x: 900, y: 1240, s: 0.6 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'でんしゃの しゃりんが', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'でんきで しらせる！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ふみきりが なったら ぜったいに わたらないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
