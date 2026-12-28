// あしが つる ショート：縦の画面（1080×1920）用に描いた場面。道具（よこから みた あし・すわる ひと・ひばな など）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = '#f3efe6') => `<rect width="${W}" height="1920" fill="${col}"/>`;

window.SHORT = {
  words: ['足', 'つる', '筋肉', '骨', '勝手に', '痛く', 'こむら返り', 'ふくらはぎ', 'のばす', 'ひざ', '足先'],
  capMax: 11,
  override: {
    // 1. 急に足がぎゅーっ、いたたたた！ → 寝ているとき、どうして足がつる？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), tc = cueF(0, 0.22), ck = prog(t, tc, 0.25), pain = prog(t, tc + 0.15, 0.3), HX = 700, HY = 560;
      let out = `<rect width="${W}" height="1920" fill="${C.night}"/><rect y="1082" width="${W}" height="838" fill="#2b3650"/>`;
      out += g(moonP(60, C.night), { x: 900, y: 610, o: prog(t, 0.2, 0.3) });
      [[120, 560], [330, 620], [560, 570], [720, 660], [200, 700], [980, 760]].forEach(([x, y], i) => { out += `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity="${f2(0.5 + 0.4 * Math.sin(t * 2 + i * 1.7))}"/>`; });
      // ベッド（本編と おなじ かたちを ちいさく）
      let b = `<rect x="490" y="570" width="44" height="200" rx="14" fill="#8a6a4a"/><rect x="510" y="700" width="1240" height="52" rx="12" fill="#8a6a4a"/><rect x="540" y="752" width="30" height="40" fill="#6d5238"/><rect x="1690" y="752" width="30" height="40" fill="#6d5238"/>`;
      b += `<rect x="534" y="640" width="1196" height="72" rx="20" fill="#e9e2d0"/><ellipse cx="${HX - 10}" cy="628" rx="128" ry="40" fill="#fff"/>`;
      b += g(legSide(t, { c: ck, shake: pain * (t < c1 ? 1 : 0.4) }), { x: 1330, y: 588, s: 0.62 });
      b += `<circle cx="${HX}" cy="${HY}" r="76" fill="${LC.skin}"/><path d="M ${HX - 76} ${HY + 6} Q ${HX - 84} ${HY - 80} ${HX} ${HY - 80} Q ${HX + 78} ${HY - 80} ${HX + 74} ${HY - 14} Q ${HX + 30} ${HY - 50} ${HX - 30} ${HY - 40} Q ${HX - 60} ${HY - 30} ${HX - 76} ${HY + 6} Z" fill="${LC.hair}"/>`;
      b += pain > 0.5 ? painEyes(HX + 4, HY + 4, 28) + chMouth(HX + 4, HY + 34, t, 'open') : [-1, 1].map(s => `<path d="M ${HX + 4 + s * 28 - 12} ${HY + 4} Q ${HX + 4 + s * 28} ${HY + 12} ${HX + 4 + s * 28 + 12} ${HY + 4}" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`).join('') + chMouth(HX + 4, HY + 32, t, 'smile');
      b += `<circle cx="${HX - 44}" cy="${HY + 28}" r="12" fill="${CH.cheek}" opacity="0.8"/><circle cx="${HX + 52}" cy="${HY + 28}" r="12" fill="${CH.cheek}" opacity="0.8"/>`;
      const br = Math.sin(t * 1.6) * 5 * (1 - pain);
      b += `<path d="M 770 652 L 770 ${f1(575 - br)} Q 800 ${f1(528 - br)} 950 ${f1(536 - br)} Q 1140 ${f1(520 - br)} 1215 552 Q 1240 600 1240 652 Z" fill="${LC.pj}"/><path d="M 770 ${f1(598 - br)} Q 1000 ${f1(566 - br)} 1228 588" fill="none" stroke="${LC.pjD}" stroke-width="8" stroke-linecap="round"/>`;
      ['Z', 'z', 'z'].forEach((s, i) => { const ph = (t * 0.5 + i * 0.33) % 1; b += g(text(0, 0, s, { size: 70 - i * 14, w: 900, fill: '#cfd8ea' }), { x: 800 + i * 50 + ph * 20, y: 450 - i * 46 - ph * 30, o: (1 - pain) * (0.4 + 0.6 * Math.sin(ph * Math.PI)) }); });
      out += `<g transform="translate(-352 450) scale(0.8)">${b}</g>`;
      const LX = -352 + (1330 + 165 * 0.62) * 0.8, LY = 450 + 610 * 0.8;
      out += spark(LX, LY, 140 * eo(prog(t, tc, 0.3)), win(t, tc, tc + 0.7, 0.12), C.yellow);
      out += burst(790, 780, 'ぎゅーっ', t, tc + 0.1, { col: C.red, size: 62, end: c1 + 0.1, shake: 3 });
      out += burst(280, 740, 'いたたた！', t, cueF(0, 0.62), { col: C.redUi, size: 56, end: c1 + 0.1 });
      out += head('きゅうに あしが ぎゅーっ', t, tc + 0.1, c1 - 0.1, C.redUi, 48);
      out += head('どうして きゅうに つるの？', t, c1 + 0.2, 1e9, C.redUi, 48);
      out += pop(bigQ(170), t, cueF(1, 0.4), 420, 720);
      return out;
    },
    // 2. 筋肉はちぢんで骨を引っぱる → 動かそうと思ったときちぢむ → つるときは勝手に急にちぢむ → 止まらなくて痛い
    muscle(t) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), X = 420, Y = 830, S = 0.9;
      let out = bgV();
      const pulse = (a, b) => (t > a && t < b ? (0.5 - 0.5 * Math.cos((t - a) * 2.9)) * win(t, a, b, 0.3) : 0);
      const tA = cueF(0, 0.3), tB = cueF(1, 0.5), tC = cueF(2, 0.62), cr = prog(t, tC, 0.2);
      const c = Math.max(pulse(tA, c1 - 0.2), pulse(tB, c2 - 0.2), cr), hot = prog(t, tC + 0.1, 0.5);
      out += pop(legSide(t, { c, xr: prog(t, 0.5, 0.5), hot, shake: cr * (0.5 + 0.5 * prog(t, c3, 0.3)) }), t, 0.2, X, Y, { d: 0.5, s: S });
      out += g(arrow2(X + 400 * S, Y + 124 * S, X + 270 * S, Y + 124 * S, mix(C.ochre, C.red, hot), 14), { o: clamp(c * 1.6) * prog(t, tA, 0.2) });
      out += tag(X + 150 * S, Y + 52 * S, 300, 1090, 'きんにく', prog(t, 0.9, 0.3), { size: 46, col: LC.musD });
      out += tag(X + 300 * S, Y - 18 * S, 880, 650, 'ほね', prog(t, 1.2, 0.3), { size: 46, col: '#8a7440' });
      const co = prog(t, tB - 0.7, 0.3);
      if (co > 0) {
        const sleep = t >= c2 - 0.1, bang = t > tC;
        let cl = `<ellipse rx="230" ry="84" fill="#fff" stroke="${C.muted}" stroke-width="5"/><circle cx="110" cy="104" r="18" fill="#fff" stroke="${C.muted}" stroke-width="5"/><circle cx="80" cy="140" r="10" fill="#fff" stroke="${C.muted}" stroke-width="5"/>`;
        cl += !sleep ? ctext(0, 3, 'うごかそう！', { size: 54, w: 900, fill: C.blueUi }) : bang ? ctext(0, 3, 'えっ！？', { size: 58, w: 900, fill: C.red }) : ctext(0, 3, 'Zzz…', { size: 58, w: 900, fill: C.muted });
        out += g(cl, { x: 300, y: 600, o: co });
      }
      out += spark(X + 150 * S, Y + 50 * S, 230 * eo(prog(t, tC, 0.3)), win(t, tC, tC + 0.7, 0.12), C.yellow);
      out += burst(780, 1110, 'ぎゅっ！', t, tC + 0.1, { col: C.red, size: 64, end: c3 + 0.1, shake: 3 });
      out += burst(780, 1110, 'いたい！', t, c3 + 0.4, { col: C.red, size: 64, shake: 2 });
      out += head('ちぢんで ほねを ひっぱる', t, tA, c1 - 0.1, C.accent, 48);
      out += head('うごかそうと おもうと ちぢむ', t, c1 + 0.3, c2 - 0.1, C.blueUi);
      out += head('ちぢめようと して いないのに…', t, c2 + 0.3, tC - 0.05, C.muted, 44);
      out += head('かってに きゅうに ちぢむ', t, tC, c3 - 0.1, C.redUi, 48);
      out += head('とまらなくて とても いたい', t, c3 + 0.3, 1e9, C.redUi, 48);
      return out;
    },
    // 3. これを「こむら返り」という → 「こむら」は、ふくらはぎのこと
    name(t) {
      const c0 = cue(0), c1 = cue(1), X = 420, Y = 900, S = 0.9;
      let out = bgV();
      out += pop(legSide(t, { glow: prog(t, c1 + 0.3, 0.3) }), t, 0.2, X, Y, { d: 0.5, s: S });
      const nm = 'こむらがえり', nw = tw(nm, 120, 900, 0.04);
      out += pop(ctext(0, 0, nm, { size: 120, w: 900, fill: C.red }), t, cueF(0, 0.3), 540, 620);
      out += g(`<rect x="${f1(540 - nw / 2)}" y="690" width="${f1(nw / 2)}" height="12" rx="6" fill="${C.ochre}"/>`, { o: prog(t, c1 + 0.2, 0.3) });
      out += tag(X + 165 * S, Y + 78 * S, 560, 1160, 'ふくらはぎ', prog(t, c1 + 0.5, 0.3), { size: 54, col: C.red });
      out += head('あしが つる ＝「こむらがえり」', t, c0 + 0.3, c1 - 0.1, C.redUi, 44);
      out += head('「こむら」＝ ふくらはぎ', t, c1 + 0.3, 1e9, C.ochre, 50);
      return out;
    },
    // 4. つった筋肉をのばすと楽になることが多い → ふくらはぎなら、ひざをのばして足先を手で体のほうへ引く
    stretch(t) {
      const c0 = cue(0), c1 = cue(1), X = 440, Y = 1030, S = 0.8;
      let out = bgV() + `<rect y="${Y + 84 * S}" width="${W}" height="${1920 - Y - 84 * S}" fill="#e6dcc6"/>`;
      const rk = eio(prog(t, cueF(1, 0.3), 1.2)), sk = eio(prog(t, cueF(1, 0.55), 1.6));
      const c = 1 - sk, hot = 1 - prog(sk, 0.3, 0.6);
      out += g(sitter(t, { c, st: sk, reach: rk, lean: lerp(12, 47, rk), face: sk > 0.8 ? 'smile' : 'pain', xr: 1, hot, shake: (1 - rk) * 0.8 }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
      out += spark(X + 150 * S, Y + 40 * S, 170, win(t, 0.4, cueF(0, 0.4), 0.2) * (0.6 + 0.4 * Math.sin(t * 12)), C.yellow);
      out += tag(X + 4, Y + 58 * S, 300, 1210, 'ひざを のばす', win(t, c1 + 0.4, 1e9, 0.3), { size: 44, col: C.blueUi });
      const tp = footPt(c, sk, 170), ao = prog(t, cueF(1, 0.5), 0.3), ph = (t * 0.9) % 1;
      out += g(arrow2(X + tp[0] * S + 190 - ph * 30, Y + tp[1] * S - 20, X + tp[0] * S + 60 - ph * 30, Y + tp[1] * S - 20, C.ochre, 14), { o: ao });
      out += pop(lab(0, 0, 'あしさきを てで ひく', 1, { size: 42, col: C.ochre }), t, cueF(1, 0.5), 800, 640);
      out += pop(badge('らく〜', { fill: C.accent, size: 46 }), t, cueF(1, 0.55) + 1.7, 800, 1210);
      out += head('つった きんにくを のばす', t, c0 + 0.3, cueF(0, 0.5), C.accent, 48);
      out += head('らくに なる ことが おおい', t, cueF(0, 0.5) + 0.1, c1 - 0.1, C.accent, 48);
      out += head('ひざを のばして あしさきを ひく', t, c1 + 0.3, 1e9, C.blueUi, 42);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fbeee6');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('きんにくが かってに', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ぎゅっと ちぢむから！', 84, C.red), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(legSide(t, { c: 0.5 + 0.5 * Math.sin(t * 3), xr: 1, hot: 0.5 + 0.5 * Math.sin(t * 3), thigh: 0 }), t, 0.9, 380, 1080, { s: 0.7 });
    return out;
  },
};
})();
