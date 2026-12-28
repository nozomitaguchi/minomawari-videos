// ねむく なる わけ ショート：縦の画面（1080×1920）用に描いた場面。道具（頭と脳・松果体・メラトニンのつぶ・体内時計・月・太陽・顔）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
// 点から線をのばして、名前のバッジを出す
const tagV = (x, y, bx, by, str, o, col, size = 44) => o <= 0 ? '' : g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="5"/>` + g(badge(str, { fill: col, size }), { x: bx, y: by }), { o });
const nightSky = (k, id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#3f93dc', '#0f1833', k)}"/><stop offset="0.62" stop-color="${mix('#86c2ef', '#22305c', k)}"/><stop offset="1" stop-color="${mix('#d6edfa', '#3b4a7a', k)}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;

window.SHORT = {
  words: ['暗くなる', 'ねむく', '脳', '松果体', 'メラトニン', 'リズム', '体内時計', '24時間', '昼は少なく', '夜になると多く', '強い光', 'へって'],
  capMax: 11,
  override: {
    // 1. 夜になって、外が暗くなると、だんだん ねむくなる → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), k = eio(prog(t, c0 + 0.2, (cueE(0) - c0) * 0.7));
      let out = nightSky(k, 'vhs');
      out += g(stars(7, 70), { y: 380, o: prog(k, 0.6, 0.4) });
      out += g(sunDisc(800, lerp(600, 1150, k), 70, k * 0.8), { o: 1 - prog(k, 0.75, 0.25) });
      out += g(`<circle r="130" fill="${NT.moon}" opacity="0.25" filter="url(#glow)"/>` + moonI(74), { x: 830, y: lerp(900, 620, eo(prog(k, 0.45, 0.55))), o: prog(k, 0.45, 0.3) });
      const cc = mix('#ffffff', '#55648f', k);
      out += cloud(160 + t * 6, 600, 0.8, cc, 0.9) + cloud(560 + t * 4, 540, 0.55, cc, 0.8);
      out += `<path d="M 0 1040 Q 240 960 500 1020 T 1080 990 L 1080 1920 L 0 1920 Z" fill="${mix('#93cf8c', '#2c3f56', k)}"/>`;
      const wall = mix('#f4ead8', '#8d8aa6', k), roof = mix('#c0624c', '#5b3a4c', k), wn = mix('#bfe0f2', '#ffd86b', k);
      out += `<g transform="translate(740 1130) scale(0.8)">${k > 0.3 ? `<circle cx="0" cy="-120" r="150" fill="#ffd86b" opacity="${0.3 * prog(k, 0.3, 0.5)}" filter="url(#glow)"/>` : ''}<rect x="-190" y="-230" width="380" height="230" fill="${wall}"/><path d="M -236 -220 L 0 -390 L 236 -220 Z" fill="${roof}"/><rect x="-140" y="-120" width="80" height="120" rx="6" fill="${mix(roof, '#000000', 0.25)}"/>
        <rect x="10" y="-170" width="130" height="110" rx="8" fill="${wn}" stroke="#fff" stroke-width="10"/><path d="M 75 -170 V -60 M 10 -115 H 140" stroke="#fff" stroke-width="7"/></g>`;
      out += `<path d="M 0 1130 Q 340 1070 700 1140 T 1080 1120 L 1080 1920 L 0 1920 Z" fill="${mix('#5fae5f', '#22344a', k)}"/>`;
      out += kidShow('S', t, 250, 1240, { s: 0.5, start: 0.2, n: 0, bubble: false, eyes: k > 0.7 ? 'closed' : null, mouth: k > 0.7 ? 'o' : null, enter: 'pop' });
      out += zzz(330, 990, t, prog(t, cueF(0, 0.75), 0.5), '#e3e9ff', 1.1);
      out += head('そとが くらく なると…', t, c0 + 0.3, cueF(0, 0.55), C.blueUi, 46);
      out += head('だんだん ねむく なる', t, cueF(0, 0.55) + 0.1, c1 - 0.1, NT.mel, 48);
      out += head('どうして ねむく なるの？', t, c1 + 0.2, 1e9, C.redUi, 48);
      out += pop(text(0, 0, '？', { size: 190, w: 900, fill: NT.moon }), t, cueF(1, 0.4), 420, 700);
      return out;
    },
    // 2. 頭の中には脳 → 脳の中に「松果体」→ ここでメラトニンが作られる → ねむりと目ざめのリズムにかかわる
    pineal(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), X = 540, Y = 800;
      let out = bgV();
      out += pop(headBrain(t, { brainO: prog(t, c0 + 0.5, 0.6), pin: prog(t, cueF(1, 0.3), 0.5) }), t, 0.15, X, Y, { d: 0.5 });
      out += tagV(X - 150, Y - 180, 190, 560, 'のう', win(t, c0 + 1.0, c2 - 0.2, 0.3), '#d0667a', 48);
      out += tagV(X + PIN[0] + 20, Y + PIN[1] - 10, 800, 570, 'しょうかたい', prog(t, cueF(1, 0.4), 0.3), C.ochre, 46);
      for (let i = 0; i < 12; i++) {
        const st = c2 + 0.3 + i * (cueE(2) - c2) * 0.06, k = prog(t, st, 1.4);
        if (k <= 0) continue;
        const a = i * 2.4 + 0.5, R = 60 + 150 * eo(k) + Math.sin(t * 1.5 + i) * 6;
        out += mel(X + PIN[0] + Math.cos(a) * R * 1.1, Y + PIN[1] + Math.sin(a) * R * 0.75, 17, prog(t, st, 0.3));
      }
      out += pop(g(mel(-150, 0, 20) + text(-116, 2, 'メラトニン', { size: 46, w: 900, fill: NT.mel, anchor: 'start' })), t, cueF(2, 0.4), 540, 1180, { end: c3 - 0.1 });
      // ねむりと 目ざめの リズム
      const rO = prog(t, c3 + 0.3, 0.4);
      if (rO > 0) {
        let r = pop(`<circle r="62" fill="${NT.night}"/>` + g(moonI(32), { x: -4 }) + text(0, 96, 'ねむり', { size: 40, w: 900 }), t, c3 + 0.4, 280, 1140);
        r += pop(`<circle r="62" fill="${NT.day}"/>` + sunI(25) + text(0, 96, 'めざめ', { size: 40, w: 900 }), t, cueF(3, 0.3), 800, 1140);
        r += g(`<path d="M 380 1115 Q 540 1060 700 1115 M 676 1088 L 702 1116 L 664 1124" fill="none" stroke="${C.ochre}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M 700 1170 Q 540 1225 380 1170 M 404 1197 L 378 1169 L 416 1161" fill="none" stroke="${C.ochre}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` + text(540, 1144, 'リズム', { size: 44, w: 900, fill: C.ochre }), { o: prog(t, cueF(3, 0.45), 0.4) });
        out += g(r, { o: rO });
      }
      out += head('あたまの なかには「のう」', t, c0 + 0.2, c1 - 0.1, '#d0667a', 46);
      out += head('のうの なかに「しょうかたい」', t, c1 + 0.3, c2 - 0.1, C.ochre, 44);
      out += head('ここで メラトニンが つくられる', t, c2 + 0.3, c3 - 0.1, NT.mel, 44);
      out += head('ねむりと めざめの リズムに かかわる', t, c3 + 0.3, 1e9, NT.mel, 40);
      return out;
    },
    // 3. およそ24時間のリズムをきざむ「体内時計」→ 血の中のメラトニンは、昼は少なく、夜になると多い
    daynight(t) {
      const c0 = cue(0), c1 = cue(1), L1 = cueE(1) - c1;
      let out = bgV();
      const mv = eio(prog(t, c1 + 0.2, 0.8)), hand = 90 + (t - c0) * 40;
      out += g(bodyClock(200, hand), { x: lerp(540, 250, mv), y: lerp(840, 800, mv), s: lerp(1.25, 0.8, mv), o: prog(t, 0.15, 0.3) });
      out += pop(badge('たいない どけい', { fill: C.blueUi, size: 44 }), t, cueF(0, 0.6), 540, 1170, { end: c1 + 0.1 });
      out += g(ctext(250, 1020, 'たいない どけい', { size: 36, w: 900, fill: C.blueUi }), { o: mv });
      const cO = prog(t, c1 + 0.6, 0.4);
      if (cO > 0) {
        const hd = eo(prog(t, c1 + L1 * 0.5, 0.6)), hn = eo(prog(t, c1 + L1 * 0.72, 0.9)), BY = 1130;
        let c = ctext(760, 570, 'ちの なかの メラトニン', { size: 40, w: 900, fill: NT.mel });
        c += `<line x1="560" y1="${BY}" x2="960" y2="${BY}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
        c += `<rect x="590" y="${BY - 70 * hd}" width="140" height="${70 * hd}" rx="14" fill="${NT.melL}"/><rect x="790" y="${BY - 400 * hn}" width="140" height="${400 * hn}" rx="14" fill="${NT.mel}"/>`;
        c += g(sunI(26), { x: 660, y: BY - 140, o: hd }) + g(`<circle r="46" fill="${NT.night}"/>` + moonI(26), { x: 860, y: BY - 460, o: prog(t, c1 + L1 * 0.72 + 0.7, 0.3) });
        c += text(660, BY + 50, 'ひる', { size: 50, w: 900 }) + text(860, BY + 50, 'よる', { size: 50, w: 900 });
        c += g(text(660, BY + 100, 'すくない', { size: 38, w: 900, fill: C.muted }), { o: hd }) + g(text(860, BY + 100, 'おおい', { size: 38, w: 900, fill: NT.mel }), { o: hn });
        out += g(c, { o: cO });
      }
      out += head('やく 24じかんの リズムを きざむ', t, c0 + 0.3, c1 - 0.1, C.blueUi, 42);
      out += head('ひるは すくなく、よるは おおい', t, c1 + 0.5, 1e9, NT.mel, 44);
      return out;
    },
    // 4. メラトニンは、強い光をあびると へってしまう
    light(t) {
      const c0 = cue(0), L = cueE(0) - c0;
      let out = bgV();
      const sunK = prog(t, c0 + L * 0.3, 0.5), rl = eo(prog(t, c0 + L * 0.4, 0.8));
      const n1 = 12 - 10 * eio(prog(t, c0 + L * 0.5, L * 0.6));
      let a = `<rect x="-460" y="-360" width="920" height="720" rx="36" fill="${NT.day}" filter="url(#shadow)"/>`;
      if (sunK > 0) {
        a += `<path d="M -310 -230 L ${lerp(-310, -90, rl)} ${lerp(-230, 190, rl)} L ${lerp(-310, 260, rl)} ${lerp(-230, -50, rl)} Z" fill="#fff3a0" opacity="0.55"/>`;
        a += g(sunI(64), { x: -310, y: -230, s: Math.max(back(sunK), 0.001), r: t * 10 });
      }
      a += g(faceI(110) + melRing(t, n1, 12, 190), { x: 90, y: 60 });
      a += pop(g(mel(-150, 0, 18) + text(-120, 2, 'メラトニン', { size: 40, w: 900, fill: NT.mel, anchor: 'start' })), t, 0.3, 240, -300);
      out += g(a, { x: 540, y: 850, o: prog(t, 0.15, 0.3) });
      out += head('つよい ひかりを あびると…', t, c0 + 0.3, cueF(0, 0.6), '#e08a00', 46);
      out += head('メラトニンが へって しまう', t, cueF(0, 0.6) + 0.1, 1e9, C.red, 46);
      return out;
    },
  },
  outro(t) {
    let out = nightSky(1, 'vos') + g(stars(7, 70), { y: 380 });
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('よるに なると', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('メラトニンが ふえる！', 80, NT.mel), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(`<circle r="130" fill="${NT.moon}" opacity="0.25" filter="url(#glow)"/>` + moonI(74), t, 0.9, 540, 1090);
    return out;
  },
};
})();
