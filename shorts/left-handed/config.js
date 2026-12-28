// みぎきき ショート：縦の画面（1080×1920）用に描いた場面。道具（て・えんぴつ・スプーン・ひと・サルの なかま・のう・あるく ひと）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f), f1 = v => (Math.round(v * 10) / 10).toString();
const arrow2 = (x1, y1, x2, y2, col = C.ink, w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6; return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - Math.cos(a) * h * 0.6)}" y2="${f1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${f1(x2)} ${f1(y2)} L ${f1(x2 - Math.cos(a - 0.5) * h)} ${f1(y2 - Math.sin(a - 0.5) * h)} L ${f1(x2 - Math.cos(a + 0.5) * h)} ${f1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`; };
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => { if (o <= 0) return ''; const w = tw(str, size, 900) + 52; return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o }); };
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => { if (o <= 0) return ''; return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>`, { o }) + lab(bx, by, str, o, { col, size }); };
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
const bgV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;

window.SHORT = {
  words: ['右手', '左手', '右きき', '左きき', '9割', '9人', '1人', '41種', '少し右より', 'ヒトほど', '2本の足', '脳が大きく', 'わかっていません'],
  capMax: 11,
  override: {
    // 1. えんぴつやスプーン、どっちの手で持つ？ → 右手の人がほとんど、左手の人は少し → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), LX = 280, RX = 800, HY = 860;
      let out = bgV();
      const hl = prog(t, cueF(1, 0.15), 0.5), hs = prog(t, cueF(1, 0.68), 0.5);
      out += pop(handI(-1, HD.skin, mix(HD.skinL, HD.L, hs)), t, 0.2, LX, HY, { d: 0.5, s: 1.15 });
      out += pop(handI(1, HD.skin, mix(HD.skinL, HD.R, hl)), t, 0.4, RX, HY, { d: 0.5, s: 1.15 + 0.1 * hl });
      out += pop(text(0, 0, 'ひだりて', { size: 56, w: 900, fill: HD.L }), t, 0.5, LX, HY + 250);
      out += pop(text(0, 0, 'みぎて', { size: 56, w: 900, fill: HD.R }), t, 0.7, RX, HY + 250);
      const mv = eio(prog(t, cueF(1, 0.1), 0.9));
      out += pop(pencilI(), t, c0 + 0.1, lerp(470, RX - 70, mv), lerp(640, HY - 190, mv), { s: lerp(1.2, 0.95, mv) });
      out += pop(spoonI(), t, cueF(0, 0.25), lerp(620, RX + 90, mv), lerp(650, HY - 190, mv), { s: lerp(1.2, 0.95, mv) });
      out += lab(RX, HY + 340, 'ほとんど', hl, { col: HD.R, size: 44 }) + lab(LX, HY + 340, 'すこしだけ', hs, { col: HD.L, size: 44 });
      out += head('どっちの てで もつ？', t, c0 + 0.3, c1 - 0.1, C.ink, 48);
      out += head('みぎてで もつ ひとが ほとんど', t, c1 + 0.2, c2 - 0.1, HD.R, 44);
      out += head('どうして みぎききが おおい？', t, c2 + 0.3, 1e9, C.redUi, 44);
      out += pop(bigQ(170), t, cueF(2, 0.4), 540, 660);
      return out;
    },
    // 2. 世界の人のおよそ9割が右きき → 10人いたら、9人が右きき、1人が左きき
    ratio(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const px = i => 150 + (i % 5) * 195, py = i => i < 5 ? 850 : 1100;
      for (let i = 0; i < 10; i++) {
        const ck = prog(t, cueF(1, 0.12) + (i < 9 ? i * 0.12 : (cueE(1) - c1) * 0.5), 0.3);
        out += pop(personI(mix(HD.gray, i < 9 ? HD.R : HD.L, ck)), t, c0 + 0.1 + i * 0.1, px(i), py(i), { s: 1.12, d: 0.4 });
      }
      out += pop(big('およそ 9わり', 84, HD.R), t, cueF(0, 0.4), 540, 560, { end: c1 + 0.1 });
      const b1 = prog(t, cueF(1, 0.35), 0.4), b2 = prog(t, cueF(1, 0.65), 0.4);
      out += g(big('みぎきき 9にん', 64, HD.R), { x: 380, y: 560, o: b1 });
      out += lab(760, 1180, 'ひだりきき 1にん', b2, { col: HD.L, size: 40 });
      out += g(arrow2(940, 1150, 940, 1112, HD.L, 8), { o: b2 });
      out += head('せかいの ひとの 9わりが みぎきき', t, c0 + 0.3, c1 - 0.1, HD.R, 40);
      out += head('10にん いたら…', t, c1 + 0.2, 1e9, C.ink, 48);
      return out;
    },
    // 3. ヒトをふくむサルの仲間41種をくらべた → チンパンジーやゴリラも少し右より。でもヒトほど右にかたよった仲間はいない
    primates(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.4, 0.4);
      if (aO > 0) {
        const furs = [['#8a5a3a', '#e8c9a8'], ['#4a4a4f', '#8d8d94'], ['#c98a3c', '#f3dcb8'], ['#6b4a3a', '#e2b596'], ['#9a9a9a', '#f0e2d0'], ['#b5651d', '#f3d2a8'], ['#5a3a2a', '#d9b08a']];
        let a = '';
        const st0 = cueF(0, 0.1);
        furs.forEach(([f, s], i) => { a += pop(apeI(f, s), t, st0 + i * 0.12, 180 + (i % 4) * 240, i < 4 ? 680 : 900, { s: 1.25, d: 0.4 }); });
        a += pop(g(faceI(72)), t, st0 + 0.9, 180 + 3 * 240, 900);
        a += pop(text(0, 0, '…', { size: 90, w: 900, fill: C.muted }), t, st0 + 1.0, 540, 1030);
        a += pop(badge('ヒトを ふくむ 41しゅ', { fill: C.accent, size: 54, pad: 44 }), t, cueF(0, 0.7), 540, 1150);
        out += g(a, { o: aO });
        out += head('2026ねんの けんきゅう', t, c0 + 0.3, cueF(0, 0.45), C.blueUi, 46);
        out += head('サルの なかまを くらべた', t, cueF(0, 0.45) + 0.2, c1 - 0.3, C.accent, 46);
      }
      const bO = prog(t, c1 - 0.1, 0.4);
      if (bO > 0) {
        const AY = 820, X1 = 70, X2 = 1010;
        let b = `<line x1="${X1}" y1="${AY}" x2="${X2}" y2="${AY}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path d="M ${X1 + 26} ${AY - 20} L ${X1} ${AY} L ${X1 + 26} ${AY + 20} M ${X2 - 26} ${AY - 20} L ${X2} ${AY} L ${X2 - 26} ${AY + 20}" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
        b += `<line x1="540" y1="${AY - 26}" x2="540" y2="${AY + 26}" stroke="${C.ink}" stroke-width="6"/>` + text(540, AY + 64, 'まんなか', { size: 36, w: 700, fill: C.muted });
        b += text(X1 + 10, AY + 64, 'ひだりより', { size: 44, w: 900, fill: HD.L, anchor: 'start' }) + text(X2 - 10, AY + 64, 'みぎより', { size: 44, w: 900, fill: HD.R, anchor: 'end' });
        const mark = (x, icon, str, st, bigM) => { const k = eo(prog(t, st, 0.9)), xx = lerp(540, x, k); return pop(icon + text(0, bigM ? -112 : -84, str, { size: bigM ? 54 : 32, w: 900, fill: bigM ? HD.R : C.ink }) + `<path d="M -14 ${bigM ? 92 : 72} L 0 ${bigM ? 112 : 92} L 14 ${bigM ? 92 : 72} Z" fill="${bigM ? HD.R : C.ink}"/>`, t, st - 0.1, xx, AY - (bigM ? 130 : 110), { d: 0.4 }); };
        b += mark(605, g(apeI('#5a3a2a', '#d9b08a'), { s: 0.8 }), 'チンパンジー', cueF(1, 0.03), false);
        b += mark(775, g(apeI('#4a4a4f', '#8d8d94'), { s: 0.8 }), 'ゴリラ', cueF(1, 0.14), false);
        b += mark(945, g(faceI(72)), 'ヒト', cueF(1, 0.55), true);
        b += pop(badge('ヒトが いちばん みぎより', { fill: HD.R, size: 50, pad: 40 }), t, cueF(1, 0.7), 540, 1060);
        out += g(b, { o: bO });
        out += head('チンパンジーや ゴリラも すこし みぎ', t, c1 + 0.2, cueF(1, 0.42), C.ink, 38);
        out += head('ヒトほど かたよった なかまは いない', t, cueF(1, 0.42) + 0.2, 1e9, HD.R, 38);
      }
      return out;
    },
    // 4. 2本の足で歩くようになったことと、脳が大きくなったことが関係している、という考え → まだ全部はわかっていない
    why(t) {
      const c0 = cue(0), c1 = cue(1), CY = 760, S = 0.82;
      let out = bgV();
      const k1 = prog(t, cueF(0, 0.03), 0.4), k2 = prog(t, cueF(0, 0.42), 0.4);
      if (k1 > 0) {
        let c = `<clipPath id="vwc"><rect x="-280" y="-210" width="560" height="330" rx="24"/></clipPath>` + card(600, 500) + `<g clip-path="url(#vwc)"><rect x="-280" y="-210" width="560" height="330" fill="#dff0e6"/><rect x="-280" y="80" width="560" height="40" fill="#8fc78a"/>`;
        c += g(walkerI(t), { x: -310 + ((t - c0 + 6) * 34) % 620, y: 84, s: 0.95 }) + `</g>` + text(0, 180, '2ほんの あしで あるく', { size: 46, w: 900 });
        out += g(c, { x: 275, y: CY, o: k1, s: S * lerp(0.95, 1, eo(k1)) });
      }
      if (k2 > 0) {
        const gk = eo(prog(t, cueF(0, 0.5), 1.4));
        let c = card(600, 500) + `<rect x="-280" y="-210" width="560" height="330" rx="24" fill="#fdeef0"/>`;
        c += g(brainTop(HD.brain, HD.brain, lerp(0.55, 1.2, gk)), { y: -45 }) + text(0, 180, 'のうが おおきく なった', { size: 46, w: 900 });
        out += g(c, { x: 805, y: CY, o: k2, s: S * lerp(0.95, 1, eo(k2)) });
      }
      out += pop(text(0, 0, '＋', { size: 90, w: 900, fill: C.ochre, extra: `stroke="${C.paper}" stroke-width="14" paint-order="stroke"` }), t, cueF(0, 0.42), 540, CY - 30);
      const rk = prog(t, cueF(0, 0.7), 0.4);
      if (rk > 0) out += g(arrow2(540, 990, 540, 1050, C.ochre, 12) + g(handI(1, HD.skin, HD.R), { x: 300, y: 1150, s: 0.42 }) + text(620, 1150, 'みぎききが おおい？', { size: 54, w: 900, fill: HD.R }), { o: rk });
      out += head('けんきゅうチームの かんがえ', t, c0 + 0.2, c1 - 0.1, C.blueUi, 46);
      out += head('まだ ぜんぶは わかって いない', t, c1 + 0.3, 1e9, C.redUi, 44);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('2ほんの あしと おおきな のう？', 58, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('まだ ぜんぶは わからない！', 70, HD.R), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(handI(-1), { x: -130, s: 0.5 }) + g(handI(1, HD.skin, HD.R), { x: 130, s: 0.6 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
