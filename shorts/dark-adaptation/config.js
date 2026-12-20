// くらい へや ショート：縦の画面（1080×1920）用に描いた場面。道具（へや・かんたい・ロドプシン・ひかりの つぶ・あかり）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, RX = -420, RY = 290;   // かんたいの 絵（本編の 座標）を ずらす
const rd = i => [RDOT[i][0] + RX, RDOT[i][1] + RY];
const rodV = (t, broken, o) => `<clipPath id="rodclip"><rect x="0" y="380" width="${W}" height="870"/></clipPath><g clip-path="url(#rodclip)"><g transform="translate(${RX} ${RY})">${bigRod(t, broken, o)}</g></g>`;

window.SHORT = {
  words: ['電気', 'まっくら', 'だんだん', 'かんたい', 'ロドプシン', '明るい光', 'こわれて', '作り直され', '弱い光'],
  capMax: 11,
  override: {
    // 1. 夜、部屋の電気を消すとまっくら。でも、しばらくじっとしていると、たんすやドアの形が少しずつ見えてくる。どうしてだんだん見えてくる？
    hook(t) {
      const Toff = cueF(0, 0.5), lit = t < Toff ? 1 : 0;
      const see = eio(prog(t, cue(2) + 1.0, Math.max(1, cueE(2) - cue(2) - 2.0)));
      const b = lit ? 1 : lerp(0.07, 0.42, see), sat = lit ? 1 : lerp(0.25, 0.35, see), dark = !lit;
      const [bB, bubB] = kidParts('B', t, 850, 850, { s: 0.52, start: -1, n: 0, enter: 'pop', side: 'right', size: 36, eyes: dark ? 'wide' : 'open', mouth: dark && see < 0.3 ? 'o' : 'smile', look: see > 0.5 ? [8, -2] : [0, 0] });
      const [bS] = kidParts('S', t, 1080, 850, { s: 0.52, start: -1, n: 1, enter: 'pop', bubble: false, eyes: dark ? 'wide' : 'open', look: see > 0.5 ? [8, -2] : [0, 0] });
      let out = `<rect width="${W}" height="1920" fill="${mix(DA.night, C.paper, lit)}"/>`;
      out += g(roomView('rmhv', b, sat, { lit, inside: bS + bB }), { x: -560, y: 330 });
      out += g(bubB, { x: -560, y: 330 });
      out += burst(760, 560, 'パチッ', t, Toff, { col: C.ink, size: 60, end: Toff + 1.2, fill: '#fff8d6' });
      out += lab(990, 720, 'たんす', prog(see, 0.6, 0.2), { size: 44, col: DA.night });
      out += lab(540, 1190, 'だんだん みえて くる', prog(see, 0.75, 0.2), { size: 46, col: DA.night });
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: DA.light, extra: `stroke="${DA.dark}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cueF(2, 0.85), 540, 560);
      return out;
    },
    // 2. かんたいは光をつかまえる「ロドプシン」というつぶを持っている。ロドプシンは明るい光をあびるとこわれる。明るい所では、たえずこわされている
    rhodo(t) {
      const Ton = cue(1) + 0.9, L = eio(prog(t, Ton, 0.6));
      const broken = 0.86 * eio(prog(t, Ton + 0.8, Math.max(2, cueE(2) - Ton - 1.6)));
      let out = `<rect width="${W}" height="1920" fill="${mix(DA.night, '#fff3c9', L)}"/>`;
      out += ceilLamp(180, 380, 50, L, 0.8);
      if (L > 0.01) for (let i = 0; i < 6; i++) {
        const [tx, ty] = rd(i * 6 + 2), ph = (t * 1.1 + i * 0.23) % 1;
        out += `<line x1="200" y1="520" x2="${tx}" y2="${ty}" stroke="${DA.light}" stroke-width="6" opacity="${(0.4 * L).toFixed(2)}"/>` + photon(lerp(200, tx, ph), lerp(520, ty, ph), 10, L * Math.min(1, ph * 6, (1 - ph) * 6));
      }
      out += rodV(t, broken, { eyes: broken > 0.3 ? 'wide' : 'open', mouth: broken > 0.3 ? 'o' : 'smile' });
      out += gauge(900, 560, 400, 1 - broken);
      const J = 12, [jx, jy] = rd(J), p0 = cue(0) + 2.8, pk = prog(t, p0, 0.9);
      if (pk > 0 && pk < 1) out += photon(lerp(160, jx, eo(pk)), lerp(560, jy, eo(pk)), 13);
      const fk = prog(t, p0 + 0.9, 0.6);
      if (fk > 0 && fk < 1) out += `<circle cx="${jx}" cy="${jy}" r="${(17 + 40 * eo(fk)).toFixed(1)}" fill="none" stroke="${DA.light}" stroke-width="7" opacity="${(1 - fk).toFixed(2)}"/>`;
      out += burst(740, 1150, 'ひかりを つかまえた！', t, p0 + 1.4, { col: DA.rodDk, size: 40, end: Ton - 0.1, fill: '#f3ecff' });
      const [r8x, r8y] = rd(8);
      out += tag(r8x - 12, r8y, 220, 760, 'ロドプシン', prog(t, cue(0) + 1.2, 0.4) * (1 - prog(t, Ton + 1.4, 0.3)), { size: 44, col: DA.rodDk });
      out += tag(446, 1010, 220, 1150, 'かんたい', prog(t, 0.5, 0.4) * (1 - prog(t, cue(1) - 0.2, 0.3)), { size: 42, col: DA.rodDk });
      out += pop(badge('あかるい ひかり', { fill: DA.lightDk, size: 40, pad: 34 }), t, Ton + 0.2, 230, 690);
      const [wx, wy] = rd(RORD[0]);
      out += tag(wx + 14, wy, 780, 1150, 'こわれた ロドプシン', prog(t, Ton + 2.4, 0.4), { size: 40, col: '#7b6fae' });
      out += kidShow('S', t, 110, 1250, { s: 0.45, start: cue(3) - 0.9, n: 0, side: 'right', size: 34, eyes: 'wide', look: [8, -6] });
      return out;
    },
    // 3. 電気を消して暗くなると、こわれたロドプシンが少しずつ作り直される。もどるほど、弱い光でも感じられる。だから、だんだん見えてくる
    rebuild(t) {
      const T0 = cue(0) + 1.2, T1 = cue(1), T2 = cue(2);
      const bk = eio(prog(t, T0, Math.max(4, cueE(2) - T0 - 1.2))), broken = 0.86 * (1 - bk);
      let out = `<rect width="${W}" height="1920" fill="${DA.night}"/>`;
      out += pop(roomCard('rmbv', 900, lerp(0.07, 0.42, bk), 0.3), t, 0.3, 540, 650);
      out += lab(540, 450, 'くらい へや', prog(t, 0.5, 0.4) * (1 - prog(t, T2 - 0.2, 0.3)), { size: 40, col: DA.night });
      out += lab(540, 450, 'だんだん みえて くる', prog(t, T2 + 0.6, 0.4), { size: 46, col: DA.rodDk });
      // ロドプシンの つぶ（しろ＝こわれた → むらさき＝つくりなおした）
      for (let i = 0; i < 12; i++) {
        const x = 150 + (i % 6) * 156, y = 990 + Math.floor(i / 6) * 90, k = clamp((broken - RRANK[i * 3]) * 36 / 12);
        const kk = dotBroken(i * 3, broken);
        out += `<circle cx="${x}" cy="${y}" r="30" fill="${mix(DA.rod, DA.broke, kk)}" stroke="${mix(DA.rodDk, DA.brokeLn, kk)}" stroke-width="5"/>`;
        if (kk > 0.02 && kk < 0.98) out += `<circle cx="${x}" cy="${y}" r="${(30 + 18 * (1 - kk)).toFixed(1)}" fill="none" stroke="${DA.light}" stroke-width="5" opacity="${kk.toFixed(2)}"/>`;
      }
      out += pop(badge('ロドプシンを すこしずつ つくりなおす', { fill: DA.rodDk, size: 36, pad: 30 }), t, cueF(0, 0.45), 540, 1200);
      // よわい ひかり
      const wk = prog(t, T1 + 0.4, 0.4);
      if (wk > 0) for (let k = 0; k < 6; k++) { const ph = (t * 0.6 + k / 6) % 1, x = 150 + (k % 6) * 156; out += photon(x, lerp(880, 990, ph), 8, wk * Math.sin(ph * Math.PI) * 0.8); }
      out += lab(540, 880, 'よわい ひかりも つかまえる', prog(t, T1 + 1.2, 0.4) * (1 - prog(t, T2 - 0.2, 0.3)), { size: 38, col: '#8a6a12' });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${DA.night}"/>` + roomCard('rmov', 900, 0.42, 0.3).replace(/^/, '') ;
    out = `<rect width="${W}" height="1920" fill="${DA.night}"/>` + g(roomCard('rmov', 900, 0.42, 0.3), { x: 540, y: 860 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'めの なかで ひかりを', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'つかまえる つぶを', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 750, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(text(0, 0, 'つくりなおす！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 870, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(badge('くらい なかでは すわって じっと していてね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
