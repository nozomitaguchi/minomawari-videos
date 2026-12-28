// うめぼしと つば ショート：縦の画面（1080×1920）用に描いた場面。道具（うめぼし・さら・レモン・つばの しずく・いぬ・メトロノーム・えさの うつわ・かんがえの ふきだし・ひと）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });

window.SHORT = {
  words: ['つば', 'メトロノームの音', '音を聞いただけ', 'よだれ', '条件反射', '食べた経験', '食べたことのない人', 'すっぱい思い出'],
  capMax: 11,
  override: {
    // 1. 梅干しをじーっと見る → 食べていないのに、つばがじわっ → 見ただけで、どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="#fbeed8"/><rect y="880" width="${W}" height="1040" fill="#e9cfa4"/><rect y="880" width="${W}" height="10" fill="#d6b987"/>`;
      const zoom = lerp(1.9, 2.3, eio(prog(t, c0 + 0.5, 3)));
      out += g(plateG(120) + umeG(), { x: 540, y: 760, s: zoom, o: prog(t, 0.2, 0.3) });
      out += pop(text(0, 0, 'じーっ', { size: 76, w: 900, fill: C.ochre }), t, cueF(0, 0.4), 540, 540, { end: c1 });
      out += kidShow('B', t, 150, 1245, { s: 0.75, start: 0.3, n: 0, enter: 'pop', eyes: 'wide', look: [9, -6], bubble: false });
      out += kidShow('S', t, 930, 1245, { s: 0.7, start: 0.5, n: 1, enter: 'pop', eyes: 'wide', look: [-9, -6], bubble: false });
      out += saliva(t, c1 + 1.2, [[70, 1066], [232, 1070]], 1.0) + saliva(t, c1 + 2.0, [[852, 1030], [1010, 1034]], 0.95);
      out += pop(text(0, 0, 'じわっ', { size: 70, w: 900, fill: SV.dropD, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c1 + 1.4, 540, 1130, { end: c2 });
      out += pop(g(lemonG(), { s: 1.5, r: -12 }), t, cueF(2, 0.15), 880, 600);
      out += head('たべて いないのに つばが じわっ', t, c1 + 0.5, c2 - 0.1, SV.dropD, 44);
      out += head('みた だけで、どうして？', t, c2 + 0.2, 1e9, C.redUi, 50);
      out += pop(bigQ(160), t, cueF(2, 0.5), 540, 1120);
      return out;
    },
    // 2. えさのときにメトロノームの音をくり返す → 音だけで、よだれ → 経験と学習で身につく「条件反射」
    metro(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), G = 1150, DX = 290, MXX = 830, BX = 590;
      let out = `<rect width="${W}" height="1920" fill="#f3efe6"/><rect y="${G}" width="${W}" height="${1920 - G}" fill="#e3d9c3"/>`;
      const reps = [0.36, 0.56, 0.76].map(f => cueF(0, f)), repLen = (cueE(0) - c0) * 0.16;
      let food = 0, repN = 0; reps.forEach((r, i) => { const w = win(t, r, r + repLen, 0.2); if (w > food) food = w; if (t > r) repN = i + 1; });
      const tick = t < c1 - 0.3 ? (food > 0 ? 1 : 0) : 1;
      const drool = t < c1 ? food * 0.8 : prog(t, c1 + 0.8, 0.8);
      out += g(dog(t, { drool, wag: 0.5 + 0.5 * Math.min(1, drool + food), happy: food }), { x: DX, y: G, s: 1.35, o: prog(t, 0.2, 0.3) });
      out += `<rect x="${MXX - 110}" y="${G - 150}" width="220" height="16" rx="8" fill="#8a6a45"/><rect x="${MXX - 90}" y="${G - 136}" width="16" height="136" fill="#8a6a45"/><rect x="${MXX + 74}" y="${G - 136}" width="16" height="136" fill="#8a6a45"/>`;
      out += g(metronome(t, tick), { x: MXX, y: G - 150, s: 1.15, o: prog(t, 0.3, 0.3) });
      if (tick > 0) out += g(text(0, 0, Math.sin(t * 5) > 0 ? 'カチ' : 'コチ', { size: 48, w: 900, fill: C.ochre }), { x: MXX + (Math.sin(t * 5) > 0 ? 150 : -150), y: G - 440, o: tick * Math.abs(Math.sin(t * 5)) });
      if (food > 0) out += g(bowlG(1), { x: BX, y: G - 12, s: 1.2 * Math.max(back(food), 0.001), o: food });
      if (repN > 0 && t < c1 - 0.2) out += pop(g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 2, repN + 'かいめ', { size: 32, w: 900, fill: '#fff' }), {}), t, reps[repN - 1], 300, 660, { end: reps[repN - 1] + repLen });
      out += head('えさの とき、いつも おとを きかせる', t, c0 + 0.3, c1 - 0.2, C.ochre, 42);
      out += head('おとを きいた だけで よだれ', t, c1 + 0.5, c2 - 0.1, SV.dropD, 46);
      out += pop(lab(0, 0, 'えさは ない', 1, { size: 40, col: C.redUi }), t, c1 + 0.3, BX, G - 50, { end: c2 });
      out += head('けいけんと がくしゅうで みに つく', t, c2 + 0.2, cueF(2, 0.5), C.accent, 44);
      out += pop(badge('じょうけんはんしゃ', { fill: C.accent, size: 64, pad: 48 }), t, cueF(2, 0.5), 540, 470);
      return out;
    },
    // 3. 食べた経験があるから、見たり聞いたりするだけで、つばがわく → 食べたことのない人では起きない → すっぱい思い出がないから
    ume(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), SX = 290, SY = 1240, SS = 0.72;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, c1 - 0.3, 0.4);
      if (aO > 0) {
        let a = pop(g(plateG(120) + umeG(), { s: 1.3 }), t, 0.3, 780, 1090);
        a += kidShow('S', t, SX, SY, { s: SS, start: 0.3, n: 0, enter: 'pop', look: [9, 2], eyes: 'wide', bubble: false });
        a += saliva(t, cueF(0, 0.75), [[SX - 78, SY - 222], [SX + 78, SY - 218]], 1.0);
        const mem = thought(460, 220, g(umeG(), { x: -150, y: -4, s: 0.62 }) + text(50, -26, 'まえに たべた', { size: 32, w: 900, fill: C.muted }) + text(50, 26, 'すっぱかった！', { size: 34, w: 900, fill: C.red }), -1);
        a += pop(mem, t, c0 + 0.4, 480, 680);
        a += pop(g(`<rect x="-150" y="-48" width="300" height="96" rx="40" fill="#fff" filter="url(#shadow)"/>` + ctext(0, 2, '「うめぼし」', { size: 46, w: 900, fill: SV.umeD }) + `<path d="M 170 -30 q 18 30 0 60 M 198 -46 q 28 46 0 92" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round"/>`, {}), t, cueF(0, 0.5), 760, 880);
        out += g(a, { o: aO });
        out += head('たべた けいけんが あるから', t, c0 + 0.3, cueF(0, 0.42), C.accent, 46);
        out += head('みたり きいたり するだけで つば', t, cueF(0, 0.42) + 0.1, c1 - 0.2, SV.dropD, 42);
      }
      if (t > c1 - 0.1) {
        const PX = 500;
        out += pop(g(person('#6f9fbc', '#5a4136'), { s: 2.1 }), t, c1 + 0.1, PX, 1040);
        out += pop(g(plateG(120) + umeG(), { s: 0.9 }), t, c1 + 0.2, 880, 1140);
        const ring = win(t, c2, 99, 0.3) * (0.5 + 0.5 * Math.sin(t * 6));
        out += pop(g(thought(260, 150, g(umeG(), { x: -50, s: 0.5, o: 0.25 }) + g(bigQ(84), { x: 40, y: 2 }) + (ring > 0 ? `<ellipse rx="138" ry="83" fill="none" stroke="${C.redUi}" stroke-width="6" opacity="${f1(ring)}"/>` : ''), -1), { s: 1.3 }), t, c1 + 0.6, PX + 190, 690);
        out += head('たべた ことが ない ひとは…', t, c1 + 0.2, cueF(1, 0.55), C.blueUi, 46);
        out += head('つばは でない', t, cueF(1, 0.55) + 0.1, c2 - 0.1, C.redUi, 52);
        out += head('すっぱい おもいでが ないから', t, c2 + 0.1, 1e9, C.redUi, 46);
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#fbeed8"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('すっぱかったのを', 88, SV.umeD), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('おぼえて いるから！', 84, C.ink), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(plateG(120) + umeG(), { s: 1.2 }) + g(sdrop(1.3), { x: 230, y: 0 }) + g(sdrop(1.0), { x: -220, y: 20 }), t, 0.9, 540, 1090);
    return out;
  },
};
})();
