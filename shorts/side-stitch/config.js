// よこっぱら ショート：縦の画面（1080×1920）用に描いた場面。道具（はしる子・からだの中の絵・おにぎり・コップ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (c = C.paper) => `<rect width="${W}" height="1920" fill="${c}"/>`;

window.SHORT = {
  words: ['横っ腹', 'きゅーっと', '片側', '休むとおさまります', 'まだいません', 'いくつも', '腹膜', 'こすれ合って', '食べたり飲んだり', '少なめ'],
  capMax: 11,
  override: {
    // 1. 走っていると、おなかの横が きゅーっと痛くなる → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), tp = cueF(0, 0.4), X = 470, Y = 1170, S = 2.0;
      const run = 1 - prog(t, tp, 1.0), pain = prog(t, tp + 0.4, 0.6), dist = 520 * (t - rampI(t, tp, 1.0));
      let out = `<rect width="${W}" height="1920" fill="#cfeaf7"/>`;
      out += `<path d="M 0 960 Q 270 900 540 950 T 1080 930 L 1080 1920 L 0 1920 Z" fill="#9bd08f"/><rect y="1030" width="${W}" height="890" fill="#7cc072"/><rect y="1070" width="${W}" height="150" fill="#e7cfa2"/><rect y="1070" width="${W}" height="8" fill="#d6b987"/>`;
      for (let i = 0; i < 6; i++) { const x = (((i * 260 - dist) % 1560) + 1560) % 1560 - 200; out += `<rect x="${f1(x)}" y="1140" width="110" height="8" rx="4" fill="#f6ead0"/>`; }
      out += g(runnerK(t, 'S', { run, pain }), { x: X, y: Y, s: S });
      const px = X + 26 * S, py = Y - 128 * S;
      if (pain > 0) {
        out += `<circle cx="${px}" cy="${py}" r="${f1(50 + Math.sin(t * 8) * 8)}" fill="${ST.pain}" opacity="${f1(0.45 * pain)}"/>` + spark(px, py, 110, pain * (0.6 + 0.4 * Math.sin(t * 12)), ST.pain);
        out += pop(text(0, 0, 'きゅーっ', { size: 80, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, tp + 0.6, 830, py - 40);
      }
      out += head('はしって いると…', t, c0 + 0.2, tp + 0.5, C.blueUi);
      out += head('おなかの よこが いたく なる', t, tp + 0.7, c1 - 0.1, C.redUi);
      out += head('どうして いたく なる？', t, c1 + 0.2, 1e9, C.redUi, 50);
      out += pop(bigQ(170), t, cueF(1, 0.3), 880, 640);
      return out;
    },
    // 2. おなかの右か左、片側に出る → 運動を始めると起こって、休むとおさまる
    where(t) {
      const c0 = cue(0), c1 = cue(1), X = 540, Y = 1210, S = 1.3;
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.2, 0.3);
      if (aO > 0) {
        const a0 = cueF(0, 0.45), a1 = cueF(0, 0.66), a2 = cueF(0, 0.86);
        const pA = Math.max(win(t, a0, a1, 0.2), prog(t, a2, 0.2)), pB = win(t, a1, a2, 0.2), hurt = Math.max(pA, pB);
        let a = g(sister(NOW.t, { pose: 'stand', eyes: hurt > 0.5 ? 'closed' : 'open', mouth: hurt > 0.5 ? 'flat' : 'smile' }), { x: X, y: Y, s: S });
        [[-1, pA, 'みぎ'], [1, pB, 'ひだり']].forEach(([sd, p]) => {
          if (p <= 0) return; const x = X + sd * 56 * S, y = Y - 166 * S;
          a += `<circle cx="${x}" cy="${y}" r="${f1(46 + Math.sin(t * 8) * 7)}" fill="${ST.pain}" opacity="${f1(0.5 * p)}"/>` + spark(x, y, 100, p * (0.6 + 0.4 * Math.sin(t * 12)), ST.pain);
        });
        out += g(a, { o: aO * prog(t, 0.1, 0.3) });
        out += head('おなかの かたがわが いたい', t, c0 + 0.4, c1 - 0.1, C.redUi);
      }
      if (t > c1 - 0.1) {
        const m = cueF(1, 0.5);
        out += pop(card(440, 400) + g(runnerK(t, 'B', { run: 0.7, pain: 1 }), { x: -20, y: 80, s: 0.95 }) + spark(4, -20, 54, 0.6 + 0.4 * Math.sin(t * 12), ST.pain) +
          ctext(0, 124, 'うんどうを はじめると', { size: 34, w: 900 }) + ctext(0, 166, 'いたく なる', { size: 36, w: 900, fill: C.red }), t, c1 + 0.2, 270, 850);
        out += pop(arrowR(80), t, m - 0.2, 540, 850);
        out += pop(card(440, 400) + g(runnerK(t, 'B', { run: 0 }), { x: -10, y: 80, s: 0.95 }) + `<rect x="-150" y="80" width="300" height="10" rx="5" fill="#cfc6b2"/>` + ctext(110, -70, 'ふう', { size: 40, w: 900, fill: C.blueUi }) +
          ctext(0, 124, 'やすむと', { size: 34, w: 900 }) + ctext(0, 166, 'おさまる', { size: 36, w: 900, fill: C.accent }), t, m, 810, 850);
        out += head('うんどうを はじめると おこる', t, c1 + 0.3, m - 0.1, C.redUi, 44);
        out += head('やすむと おさまる', t, m + 0.2, 1e9, C.accent, 50);
      }
      return out;
    },
    // 3. はっきり わかっている人は まだいない → 説は いくつもある
    unknown(t) {
      const c0 = cue(0), c1 = cue(1), X = 540, Y = 900, S = 0.62;
      let out = bgV('#f3efe6');
      out += g(torso(t, { pain: win(t, 0.3, c1, 0.4), face: 'pain', mem: 0.3 }), { x: X, y: Y, s: S, o: prog(t, 0.1, 0.3) });
      out += pop(g(bigQ(190), { r: -10 + Math.sin(t * 2) * 4 }), t, c0 + 0.5, 190, 760, { end: c1 });
      out += pop(g(bigQ(150), { r: 12 + Math.sin(t * 2 + 1) * 4 }), t, c0 + 1.0, 890, 700, { end: c1 });
      out += head('まだ はっきり わかっていない', t, c0 + 0.4, c1 - 0.1, C.redUi);
      out += head('せつは いくつも ある', t, c1 + 0.2, 1e9, C.blueUi, 50);
      const P = (lx, ly) => [X + lx * S, Y + ly * S];
      [[P(-60, -60), 210, 640, 'おうかくまく？', ST.dia], [P(-84, -34), 250, 1150, 'じんたい（ひも）？', '#b98412'], [P(-40, 200), 560, 1215, 'ちょう？', '#c57a45'],
        [P(150, 20), 890, 640, 'ふくまく？', ST.memI], [P(120, 130), 880, 1130, 'しんけい？', C.blueUi]].forEach(([[x, y], bx, by, s, col], i) => { out += tag(x, y, bx, by, s, prog(t, c1 + 0.1 + i * 0.3, 0.3), { col, size: 42 }); });
      return out;
    },
    // 4. いちばん有力なのは「腹膜」の説 → 膜の内がわと外がわが こすれ合って、刺激されて痛むのでは
    membrane(t) {
      const c0 = cue(0), c1 = cue(1), X = 540, Y = 900, S = 0.62, ZX = 540, ZY = 860, R = 225, ZS = 1.4;
      let out = bgV('#f3efe6');
      const aO = 1 - prog(t, c1 - 0.2, 0.4);
      if (aO > 0) {
        const mem = 0.75 + 0.25 * Math.sin(t * 4);
        let a = g(torso(t, { mem: prog(t, c0 + 0.3, 0.5) * mem }), { x: X, y: Y, s: S });
        a += tag(X + 166 * S, Y + 120 * S, 870, 700, 'ふくまく', prog(t, cueF(0, 0.5), 0.3), { col: ST.memI, size: 52 });
        a += g(ctext(540, 1170, 'おなかの ぞうきを つつむ まく', { size: 42, w: 900, fill: ST.memI }), { o: prog(t, cueF(0, 0.6), 0.3) });
        out += g(a, { o: aO * prog(t, 0.1, 0.3) });
        out += head('いま いちばん ゆうりょくな せつ', t, c0 + 0.3, c1 - 0.1, ST.memI, 44);
      }
      const zk = prog(t, c1 - 0.1, 0.5);
      if (zk > 0) {
        const rub = prog(t, cueF(1, 0.12), 0.5), sl = Math.sin(t * 7) * 30 * rub;
        let in2 = `<rect x="-300" y="-300" width="600" height="600" fill="#fff8ef"/><rect x="-300" y="-300" width="600" height="250" fill="${ST.skin}"/><rect x="-300" y="-80" width="600" height="46" fill="${ST.memO}"/>`;
        in2 += `<g transform="translate(${f1(sl)} 0)"><rect x="-360" y="34" width="720" height="300" fill="${ST.stom}"/><rect x="-360" y="-8" width="720" height="46" fill="${ST.memI}"/>${[-270, -150, -30, 90, 210].map(x => `<path d="M ${x} 110 q 30 -24 60 0" fill="none" stroke="#e58a82" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>`;
        for (let i = 0; i < 6; i++) { const x = -200 + i * 80 + Math.sin(t * 9 + i * 2) * 10, a = 0.5 + 0.5 * Math.sin(t * 14 + i * 1.9); in2 += `<path d="M ${f1(x)} -44 l 8 10 l -12 6 l 8 10" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(a * rub)}"/>`; }
        const z = `<clipPath id="vzc"><circle cx="0" cy="0" r="${R}"/></clipPath><g clip-path="url(#vzc)">${in2}</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>` +
          lab(0, -150, 'おなかの かべ', 1, { size: 30, col: C.muted }) + lab(-20, -100, 'そとがわの まく', 1, { size: 30, col: '#6b55b5' }) + lab(70, 62, 'うちがわの まく', 1, { size: 30, col: ST.memI }) + lab(0, 150, 'ぞうき', 1, { size: 30, col: '#c0564c' });
        out += g(z, { x: ZX, y: ZY, s: ZS * lerp(0.85, 1, eo(zk)), o: zk });
        const m = cueF(1, 0.55);
        out += head('まくと まくが こすれあう', t, c1 + 0.3, m - 0.1, C.redUi);
        out += head('しげきされて いたむのでは？', t, m + 0.1, 1e9, C.redUi);
      }
      return out;
    },
    // 5. 運動のすぐ前に食べたり飲んだりすると痛くなりやすい → 運動の前の食事は少なめに
    food(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const aE = c1 - 0.1, m = cueF(0, 0.5);
      out += pop(card(440, 400) + g(onigiri(), { x: -90, y: -50, s: 1.3 }) + g(cup(0.7, '#f5a742', 'vcA'), { x: 110, y: -50, s: 1.0 }) + ctext(0, 110, 'うんどうの すぐ まえに', { size: 34, w: 900 }) + ctext(0, 156, 'たべる・のむ', { size: 38, w: 900 }), t, c0 + 0.2, 270, 850, { end: aE });
      out += pop(arrowR(80), t, m - 0.2, 540, 850, { end: aE });
      out += pop(card(440, 400) + g(runnerK(t, 'S', { run: 0.5, pain: 1 }), { x: -20, y: 90, s: 0.88 }) + spark(6, -20, 56, 0.6 + 0.4 * Math.sin(t * 12), ST.pain) + ctext(0, 146, 'いたく なりやすい', { size: 38, w: 900, fill: C.red }), t, m, 810, 850, { end: aE });
      out += head('たべて すぐ・のんで すぐは…', t, c0 + 0.3, aE, C.redUi, 44);
      if (t > c1 - 0.1) {
        const plate = `<ellipse cx="0" cy="40" rx="230" ry="60" fill="#fff" stroke="#cfc6b2" stroke-width="8"/><ellipse cx="0" cy="36" rx="160" ry="38" fill="#f6f1e6"/>` + g(onigiri(), { x: 0, y: -10, s: 0.9 });
        out += pop(card(760, 420) + g(plate, { y: -20 }), t, c1 + 0.1, 540, 820);
        out += head('うんどうの まえの しょくじは', t, c1 + 0.3, 1e9, C.accent, 44);
        out += pop(badge('すくなめに', { fill: C.accent, size: 60, pad: 50 }), t, cueF(1, 0.5), 540, 1130);
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('じつは まだ はっきり', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('わかっていない！', 96, C.red), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(runnerK(0.25, 'S', { run: 0, pain: 1 }), { y: 150, s: 0.9 }) + spark(24, 34, 64, 1, ST.pain), t, 0.9, 540, 1080);
    return out;
  },
};
})();
