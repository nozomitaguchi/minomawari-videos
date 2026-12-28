// こえは どこから ショート：縦の画面（1080×1920）用に描いた場面。道具（むねから上の人・声帯と息の通り道・声のなみ・ぶるぶる・口の形）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = c => `<rect width="${W}" height="1920" fill="${c}"/>`;

window.SHORT = {
  words: ['のど', 'ぶるぶる', '声帯', '肺からの息', '声が生まれます', 'かくれています', '声は出ません', '通り道', '口と舌の形', 'ことば'],
  capMax: 11,
  override: {
    // 1. のどに手を当てて「あー」。のどが ぶるぶる。声は どこで 生まれる？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 540, BY = 960, sing = cueF(0, 0.5);
      let out = bgV('#eef3ea');
      const on = t > sing ? 1 : 0;
      out += g(bust(t, { mouth: on ? 'あ' : '-', hand: prog(t, c0 + 0.3, 0.8), shake: on, shirt: '#e98f6f' }), { x: BX, y: BY, s: 1.0, o: prog(t, 0.2, 0.3) });
      out += `<rect y="1215" width="${W}" height="705" fill="#d3c29c"/><rect y="1215" width="${W}" height="8" fill="#bfae86"/>`;
      out += vwaves(BX + 60, BY - 150, t, { o: on * prog(t, sing, 0.3), s: 1.2, dir: -10 });
      out += burst(880, 640, 'あー', t, sing, { col: VC.voice, size: 70, end: c2 + 0.2 });
      out += buzz(BX, BY + 20, t, prog(t, c1 + 0.2, 0.3) * on, 1.3);
      out += head('のどに てを あてて「あー」', t, c0 + 0.5, c1 - 0.1, C.accent, 46);
      out += head('のどが ぶるぶる ふるえる', t, c1 + 0.3, c2 - 0.1, C.redUi, 46);
      out += head('こえは どこで うまれるの？', t, c2 + 0.4, 1e9, C.redUi, 46);
      out += pop(bigQ(150), t, cueF(2, 0.4), 170, 660);
      return out;
    },
    // 2. のどの中の「声帯」。肺からの息が声帯をふるわせると声が生まれる。だから のどが ぶるぶる
    breath(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), PX = 270, PY = 770, K = 0.7, ZX = 740, ZY = 930, ZR = 270;
      let out = bgV('#f3efe6');
      const voice = prog(t, c1 + 0.8, 0.4), ao = prog(t, c1 + 0.2, 0.4);
      let a = g(bust(t, { mouth: voice > 0.5 ? 'あ' : '-', shirt: '#f1e4d2', box: 1, boxS: 1.1 }), { s: 0.9 });
      a += `<path d="M 0 60 L 0 200" stroke="${VC.tubeD}" stroke-width="30" stroke-linecap="round"/><path d="M 0 60 L 0 200" stroke="${VC.tube}" stroke-width="18" stroke-linecap="round"/>`;
      [-1, 1].forEach(sd => { a += `<path d="M ${sd * 20} 190 Q ${sd * 150} 150 ${sd * 170} 290 Q ${sd * 170} 330 ${sd * 30} 330 Z" fill="${VC.lung}" stroke="${VC.lungD}" stroke-width="6" stroke-linejoin="round"/>`; });
      for (let i = 0; i < 5; i++) { const ph = (t * 0.6 + i / 5) % 1; a += `<circle cx="0" cy="${f1(200 - ph * 150)}" r="9" fill="${VC.air}" opacity="${f2(ao * Math.min(1, ph * 5, (1 - ph) * 5))}"/>`; }
      a += vwaves(40, -136, t, { o: voice, s: 1.0 });
      out += g(a, { x: PX, y: PY, s: K });
      out += buzz(PX, PY + 14, t, prog(t, c2 + 0.3, 0.3), 0.85);
      out += tag(PX + 70, PY + 215, PX, 1110, 'はい', prog(t, c1 + 0.2, 0.3), { size: 42, col: '#c06a78' });
      // おおきく みる
      const zo = prog(t, c0 + 0.5, 0.5);
      out += g(`<path d="M ${PX + 30} ${PY - 5} L ${ZX - 130} ${ZY - ZR + 40} M ${PX + 30} ${PY + 45} L ${ZX - ZR + 20} ${ZY + 60}" stroke="${C.red}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round" fill="none"/>`, { o: zo });
      out += g(`<circle r="${ZR}" fill="#fffaf0" stroke="${C.ink}" stroke-width="10"/>` + g(foldPic(t, { out: 1, vib: voice, air: ao, id: 'vbr' }), { s: 0.95 }), { x: ZX, y: ZY, o: zo, s: lerp(0.9, 1, eo(zo)) });
      out += buzz(ZX, ZY, t, voice, 1.5);
      out += tag(ZX - 60, ZY, ZX + 60, 590, 'せいたい', prog(t, cueF(0, 0.4), 0.3), { size: 50, col: VC.foldD });
      out += lab(ZX, ZY + ZR - 10, 'はいからの いき', prog(t, c1 + 0.4, 0.3), { size: 38, col: '#3f86b0' });
      out += head('のどの なかの「せいたい」', t, c0 + 0.5, c1 - 0.1, VC.foldD, 46);
      out += head('いきが せいたいを ふるわせる', t, c1 + 0.2, cueF(1, 0.62), '#3f86b0', 42);
      out += head('こえが うまれる', t, cueF(1, 0.62) + 0.1, c2 - 0.1, VC.voice, 52);
      out += head('だから のどが ぶるぶる ふるえる', t, c2 + 0.3, 1e9, C.redUi, 40);
      return out;
    },
    // 3. 声帯は、ふだんは通り道からかくれている → 息だけでは声は出ない → 声を出すときだけ出てくる
    hide(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), K = 0.78, Y = 830;
      let out = bgV(C.paper);
      const pn = (title, col, pic, extra = '') => g(card(680, 580) + g(badge(title, { fill: col, size: 46 }), { y: -232 }) + g(pic, { y: 30, s: 0.95 }) + extra, { s: K });
      const x1 = lerp(540, 272, eio(prog(t, c2 - 0.7, 0.5)));
      out += pop(pn('いきを する とき', C.blueUi, foldPic(t, { out: 0, id: 'vh1' })), t, c0 + 0.2, x1, Y);
      out += pop(badge('こえは でない', { fill: '#69685f', size: 44 }), t, c1 + 0.6, x1, 1130);
      const k = eio(prog(t, c2 + 0.4, 1.2));
      out += pop(pn('こえを だす とき', C.redUi, foldPic(t, { out: k, vib: prog(t, c2 + 1.6, 0.3), id: 'vh2' }), vwaves(150, -30, t, { o: prog(t, c2 + 1.6, 0.3), s: 0.75 })), t, c2 - 0.2, 808, Y);
      out += pop(badge('こえが でる', { fill: VC.voice, size: 44 }), t, c2 + 1.8, 808, 1130);
      out += head('ふだん せいたいは かくれて いる', t, c0 + 0.5, c1 - 0.1, VC.foldD, 40);
      out += head('いきだけでは こえは でない', t, c1 + 0.2, c2 - 0.1, C.blueUi, 44);
      out += head('こえを だす ときだけ でて くる', t, c2 + 0.3, 1e9, C.redUi, 42);
      return out;
    },
    // 4. 声帯の音だけでは ことばにならない → 口と舌の形を変えて「あいうえお」→ ことばになる
    aiueo(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV('#fdeee0');
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        let a = g(foldPic(t, { out: 1, vib: 1, id: 'va1' }), { x: 540, y: 790, s: 0.8 }) + buzz(540, 790, t, 1, 1.3);
        a += lab(540, 580, 'せいたいの おと', prog(t, c0 + 0.3, 0.3), { size: 40, col: VC.foldD });
        let wv = ''; for (let i = 0; i <= 60; i++) wv += (i ? ' L ' : 'M ') + (i * 9) + ' ' + f1(Math.sin(i * 0.7 - t * 8) * 28);
        a += g(`<path d="${wv}" fill="none" stroke="${VC.voice}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 270, y: 1040, o: prog(t, c0 + 0.6, 0.3) });
        a += pop(text(0, 0, 'ブー', { size: 84, w: 900, fill: VC.voice }), t, c0 + 0.9, 540, 1170);
        out += g(a, { o: aO });
        out += head('せいたいの おとだけでは…', t, c0 + 0.3, cueF(0, 0.5), VC.foldD, 44);
        out += head('ことばに ならない', t, cueF(0, 0.5) + 0.1, c1 - 0.3, '#69685f', 50);
      }
      const bO = prog(t, c1 - 0.2, 0.4);
      if (bO > 0) {
        const VS = ['あ', 'い', 'う', 'え', 'お'], P = [[220, 700], [540, 700], [860, 700], [380, 1070], [700, 1070]];
        const T0 = cueF(1, 0.42), cur = t >= c2 ? -1 : Math.floor(clamp((t - T0) / ((cueE(1) - T0) * 0.78)) * 5);
        let b = '';
        VS.forEach((v, i) => {
          const st = cueF(1, 0.08 + i * 0.06), on = cur === i && t > T0;
          b += pop(g(card(280, 400) + (on ? `<rect x="-146" y="-206" width="292" height="412" rx="30" fill="none" stroke="${C.ochre}" stroke-width="9"/>` : '') +
            `<ellipse cx="0" cy="-60" rx="104" ry="96" fill="${VC.skin}" stroke="${VC.skinD}" stroke-width="5"/>` + g(mouthPic(v, 1.25), { y: -50 }) + ctext(0, 118, v, { size: 96, w: 900, fill: on ? C.red : C.ink }), { s: 0.88 }), t, st, P[i][0], P[i][1]);
        });
        out += g(b, { o: bO });
        out += head('くちと したの かたちを かえる', t, c1 + 0.2, c2 - 0.1, C.accent, 42);
        out += head('これで ことばに なる', t, c2 + 0.2, 1e9, C.accent, 50);
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fdeee0');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('のどの なかの せいたいが', 66, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('いきで ふるえて いた！', 74, VC.foldD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(foldPic(t, { out: 1, vib: 1, id: 'vot' }), { s: 0.6 }) + vwaves(100, 0, t, { s: 0.9 }), t, 0.9, 500, 1100);
    return out;
  },
};
})();
