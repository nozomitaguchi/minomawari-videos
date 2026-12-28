// ふたごの しもん ショート：縦の画面（1080×1920）用に描いた場面。道具（ふたご・ゆびさき・すじの え・あかちゃん）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;

window.SHORT = {
  words: ['そっくりな双子', '指紋', '行き止まり', '二また', 'おなかの中', 'すき間', 'ずれてしまいます', '同じになりません'],
  capMax: 11,
  override: {
    // 1. そっくりな双子 → 指の先の細いすじ＝指紋 → 双子は指紋も同じ？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV('#eaf4f0') + `<rect y="1150" width="${W}" height="770" fill="#d5e7df"/>`;
      const a0 = 1 - prog(t, c1 - 0.3, 0.4);
      if (a0 > 0) {
        let a = pop(twin(t), t, 0.3, 300, 820 + Math.sin(t * 2) * 6, { s: 1.45 }) + pop(twin(t + 0.4), t, 0.6, 780, 820 + Math.sin(t * 2 + 1) * 6, { s: 1.45 });
        a += g(arrow2(470, 690, 610, 690, C.ochre, 10) + arrow2(610, 690, 470, 690, C.ochre, 10), { o: prog(t, cueF(0, 0.45), 0.4) });
        a += pop(text(0, 0, 'そっくり', { size: 56, w: 900, fill: C.ochre }), t, cueF(0, 0.45), 540, 600);
        a += head('そっくりな ふたご', t, c0 + 0.6, c1 - 0.3, C.accent, 50);
        out += g(a, { o: a0 });
      }
      const f1 = win(t, c1 - 0.1, c2 - 0.1, 0.35);
      if (f1 > 0) {
        out += g(finger('whorl', { hl: true, hk: prog(t, c1 + 0.8, 2.2) }), { x: 540, y: 820, s: 1.3, o: f1 });
        out += tag(590, 690, 860, 600, 'ほそい すじ', f1 * prog(t, c1 + 1.0, 0.3), { col: C.red });
        out += head('ゆびさきに ほそい すじ', t, c1 + 0.2, cueF(1, 0.55), C.ochre);
        out += head('これが「しもん」', t, cueF(1, 0.55) + 0.1, c2 - 0.1, C.accent, 50);
      }
      const f2 = prog(t, c2 - 0.1, 0.4);
      if (f2 > 0) {
        let b = '';
        [290, 790].forEach((x, i) => { b += pop(avatar(t + i), t, c2 + 0.1 + i * 0.3, x, 590) + pop(finger('whorl'), t, c2 + 0.2 + i * 0.3, x, 915, { s: 0.85 }); });
        b += qmark(540, 900 + Math.sin(t * 3) * 6, 160, 0, prog(t, c2 + 1.0, 0.3));
        b += pop(text(0, 0, 'おなじ？', { size: 64, w: 900, fill: C.ink }), t, c2 + 1.4, 540, 1190);
        out += g(b, { o: f2 });
        out += head('ふたごは しもんも おなじ？', t, c2 + 0.2, 1e9, C.redUi, 48);
      }
      return out;
    },
    // 2. ちかくで見ると、すじがとちゅうで終わる「行き止まり」、1本が2本に分かれる「二また」
    near(t) {
      const c0 = cue(0), c1 = cue(1), WX = 540, WY = 820, PW = 900, PH = 560, o8 = { n: 8, gap: 60 };
      let out = bgV();
      const z = eo(prog(t, 0.2, 0.6));
      let w = patch(NEAR_EV, { W: PW, H: PH });
      const d1 = Math.max(1.4, (cueE(0) - c0) * 0.55), k1 = prog(t, c0 + 0.3, d1);
      w += trace(NEAR_EV, 2, 0, -PW / 2 + 14, lerp(-PW / 2 + 14, 120, k1), C.red, o8);
      const k2 = prog(t, c1 + 0.3, Math.max(1.5, (cueE(1) - c1) * 0.75)), xs = lerp(-PW / 2 + 14, PW / 2 - 14, k2);
      w += trace(NEAR_EV, 5, -1, -PW / 2 + 14, xs, FP.blue, o8) + trace(NEAR_EV, 5, 1, -PW / 2 + 14, xs, FP.blue, o8);
      out += g(w, { x: WX, y: WY, s: lerp(0.3, 1, z), o: z });
      out += tag(WX + 120, WY + pY(NEAR_EV, 2, 120, 0, o8), 800, 1180, 'いきどまり', prog(t, c0 + 0.3 + d1, 0.3), { col: C.red });
      out += tag(WX - 90, WY + pY(NEAR_EV, 5, -90, 0, o8), 290, 1180, 'ふたまた', prog(t, cueF(1, 0.5), 0.3), { col: FP.blue });
      out += head('すじが とちゅうで おわる', t, c0 + 0.3, c1 - 0.1, C.red);
      out += head('1ぽんが 2ほんに わかれる', t, c1 + 0.3, 1e9, FP.blue);
      return out;
    },
    // 3. 指紋は おなかの中でできる → すき間を新しいすじがうめると二また → はさまれたすじは行き止まり
    womb(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV(FP.pink);
      const aO = 1 - prog(t, c1 - 0.4, 0.4);
      if (aO > 0) out += g(pop(baby(t), t, 0.3, 540, 820, { s: 1.05 }), { o: aO }) + head('あかちゃんが おなかの なかに いるとき', t, c0 + 0.4, c1 - 0.3, C.redUi, 40);
      const RS = `fill="none" stroke="${FP.ridge}" stroke-width="24" stroke-linecap="round"`, CW = 820, CH = 560;
      const cardB = inner => card(CW, CH) + `<rect x="${-CW / 2 + 30}" y="-150" width="${CW - 60}" height="400" rx="26" fill="${FP.skin}"/>` + inner;
      const bO = win(t, c1 - 0.2, c2 - 0.2, 0.35);
      if (bO > 0) {
        const k1 = prog(t, cueF(1, 0.3), Math.max(1.5, (cueE(1) - c1) * 0.5));
        const A = `<g transform="translate(0 50) scale(1.2)"><path d="M -280 -34 Q 0 -44 280 -128" ${RS}/><path d="M -280 34 Q 0 44 280 128" ${RS}/>` +
          g(ctext(190, 0, 'すきま', { size: 40, w: 900, fill: C.ochre }), { o: 1 - prog(t, cueF(1, 0.3), 0.4) }) +
          (k1 > 0.01 ? `<path d="M -60 -50 Q 80 -4 280 0" pathLength="1" stroke-dasharray="${k1.toFixed(3)} 1" fill="none" stroke="${FP.blue}" stroke-width="24" stroke-linecap="round"/>` : '') +
          `<circle cx="-60" cy="-50" r="34" fill="none" stroke="${FP.blue}" stroke-width="8" opacity="${prog(t, cueE(1) - 0.6, 0.3)}"/></g>`;
        out += g(pop(cardB(A) + ctext(0, -212, 'ふたまたが できる', { size: 52, w: 900, fill: FP.blue }), t, c1 - 0.1, 540, 830), { o: bO });
        out += head('すきまに あたらしい すじが はいる', t, c1 + 0.2, c2 - 0.2, FP.blue, 42);
      }
      const cO = prog(t, c2 - 0.2, 0.35);
      if (cO > 0) {
        const k2 = prog(t, cueF(2, 0.2), Math.max(1.5, (cueE(2) - c2) * 0.5));
        const B = `<g transform="translate(0 50) scale(1.2)"><path d="M -280 -128 Q 0 -118 280 -36" ${RS}/><path d="M -280 128 Q 0 118 280 36" ${RS}/>` +
          (k2 > 0.01 ? `<path d="M -280 0 L 70 0" pathLength="1" stroke-dasharray="${k2.toFixed(3)} 1" fill="none" stroke="${C.red}" stroke-width="24" stroke-linecap="round"/>` : '') +
          `<circle cx="70" cy="0" r="34" fill="none" stroke="${C.red}" stroke-width="8" opacity="${prog(t, cueE(2) - 0.4, 0.3)}"/></g>`;
        out += g(pop(cardB(B) + ctext(0, -212, 'いきどまりで おわる', { size: 52, w: 900, fill: C.red }), t, c2 - 0.1, 540, 830), { o: cO });
        out += head('2ほんに はさまれた すじは…', t, c2 + 0.2, 1e9, C.red, 44);
      }
      return out;
    },
    // 4. 押す力やタイミングが少しちがうだけで、場所がずれる → 双子でも、ならびは同じにならない
    chance(t) {
      const c0 = cue(0), c1 = cue(1), po = { W: 720, H: 340, n: 5, gap: 60 }, AY = 680, BY = 1060, PX = 590;
      let out = bgV();
      const k = eio(prog(t, cueF(0, 0.35), Math.max(2.0, (cueE(0) - c0) * 0.45)));
      const evB = [{ k: 'end', m: 1, x: lerp(-60, 190, k) }, { k: 'fork', m: 3, x: lerp(120, -200, k) }];
      const evA = [{ k: 'end', m: 1, x: -60 }, { k: 'fork', m: 3, x: 120 }];
      const mk = prog(t, c1 + 0.3, 0.4);
      out += pop(patch(evA, { ...po, marks: mk }), t, 0.3, PX, AY) + pop(patch(evB, { ...po, marks: mk, ghost: evA }), t, 0.5, PX, BY);
      out += pop(avatar(t), t, 0.6, 115, AY, { s: 0.85 }) + pop(avatar(t + 1), t, 0.8, 115, BY, { s: 0.85 });
      if (k > 0 && k < 1) out += g(arrow2(PX, BY - 110, PX + 120, BY - 110, C.red, 9) + arrow2(PX + 20, BY + 125, PX - 100, BY + 125, FP.blue, 9), { o: Math.sin(k * Math.PI) });
      out += head('ほんの すこしの ちがいで ずれる', t, c0 + 0.3, c1 - 0.1, C.ochre, 44);
      out += head('ならびは おなじに ならない', t, c1 + 0.3, 1e9, C.redUi, 48);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('こまかい すじの', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ならびが ちがう！', 84, FP.blue), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(finger('whorl'), t, 0.9, 420, 1120, { s: 0.42 }) + pop(finger('whorl'), t, 1.0, 660, 1120, { s: 0.42 });
    return out;
  },
};
})();
