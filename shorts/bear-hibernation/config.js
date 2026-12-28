// クマの冬眠 ショート：縦の画面（1080×1920）用に描いた場面。道具（ねているクマ・カレンダー・トイレ・魚・コップ・たんぱく質・尿素）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const at = (k, sec) => cue(k) + sec;  // 行の頭から sec 秒（息つぎの位置に合わせる）
// ふゆの やまと あな（たて）
const SURF = 600, CX = 540, CY = 930, RX = 440, RY = 250;
const denV = t => {
  let s = `<rect width="${W}" height="1920" fill="${BR.sky}"/>`;
  [[110, 0.8], [960, 0.9]].forEach(([x, k]) => { s += `<g transform="translate(${x} ${SURF + 6}) scale(${k})"><rect x="-8" y="-40" width="16" height="40" fill="#7a5a3a"/><path d="M 0 -170 L 58 -40 L -58 -40 Z" fill="#5d8f6e"/><path d="M 0 -170 L 30 -104 L -30 -104 Z" fill="#fff"/></g>`; });
  s += `<rect y="${SURF + 40}" width="${W}" height="${1920 - SURF - 40}" fill="${BR.earth}"/>`;
  s += `<path d="M 0 ${SURF + 10} Q 270 ${SURF - 30} 540 ${SURF + 6} T ${W} ${SURF} V ${SURF + 62} Q 800 ${SURF + 44} 540 ${SURF + 60} T 0 ${SURF + 56} Z" fill="${BR.snow}"/>`;
  for (let i = 0; i < 8; i++) s += `<ellipse cx="${F1(rnd(i, 5) * W)}" cy="${F1(SURF + 120 + rnd(i, 6) * 1100)}" rx="${F1(20 + rnd(i, 7) * 30)}" ry="12" fill="${BR.earthDk}" opacity="0.5"/>`;
  // いりぐちの トンネル（みぎうえへ）
  s += `<path d="M ${CX + RX - 140} ${CY - RY * 0.55} Q ${CX + RX + 10} ${CY - RY - 10} ${CX + RX + 40} ${SURF + 40}" fill="none" stroke="${BR.cave}" stroke-width="100" stroke-linecap="round"/>`;
  s += `<ellipse cx="${CX + RX + 40}" cy="${SURF + 36}" rx="70" ry="20" fill="${BR.cave}"/>`;
  s += `<ellipse cx="${CX}" cy="${CY}" rx="${RX}" ry="${RY}" fill="${BR.cave}"/><ellipse cx="${CX}" cy="${CY + RY - 26}" rx="${RX * 0.8}" ry="34" fill="#6a5340" opacity="0.8"/>`;
  for (let i = 0; i < 18; i++) { const x = rnd(i, 1) * W + Math.sin(t * 0.8 + i) * 18, y = ((rnd(i, 2) * (SURF + 20) + t * (26 + rnd(i, 3) * 22)) % (SURF + 20)); s += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(4 + rnd(i, 4) * 4)}" fill="#fff" opacity="0.9"/>`; }
  return s;
};
const BX = 560, BY = 1110, BS = 0.95;  // ねている クマ
const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['冬の山', '冬眠', '何か月も', 'トイレ', 'アラスカ', '10月から11月', '食べません', '飲みません', 'おしっこも、うんちも', 'たんぱく質', '尿素', '毒', '作り直す', '材料'],
  capMax: 11,
  override: {
    // 1. 冬の山。クマは穴の中でじっと。これを冬眠 → 冬眠は何か月もつづく → そのあいだトイレは？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = denV(t);
      out += g(bearSleep(t), { x: BX, y: BY, s: BS, o: prog(t, at(0, 1.0), 0.6) });
      out += head('ふゆの やま', t, c0 + 0.2, at(0, 1.2), C.blueUi, 50);
      out += head('クマは あなの なかで じっと', t, at(0, 1.3), at(0, 4.8), BR.furDk, 46);
      out += head('これを「とうみん」と いう', t, at(0, 4.9), c1 - 0.1, C.accent, 48);
      out += g(badge('とうみん', { fill: C.accent, size: 60, pad: 46 }), { x: 540, y: 790, o: win(t, at(0, 5.2), c1 + 0.1, 0.3) });
      // なんかげつも
      const m = win(t, c1 - 0.1, c2 - 0.1, 0.3);
      if (m > 0) { let a = '';
        for (let i = 0; i < 4; i++) a += pop(calendar(), t, c1 + 0.2 + i * 0.25, 345 + i * 130, 780);
        out += g(a, { o: m }); }
      out += head('とうみんは なんかげつも つづく', t, c1 + 0.2, c2 - 0.1, C.ochre, 44);
      // トイレは？
      const q = prog(t, c2 + 0.2, 0.4);
      if (q > 0) {
        const qx = 760, qy = 760;
        out += g(`<circle cx="${qx - 150}" cy="${qy + 110}" r="14" fill="#fff"/><circle cx="${qx - 110}" cy="${qy + 80}" r="22" fill="#fff"/><ellipse cx="${qx}" cy="${qy}" rx="150" ry="100" fill="#fff"/>` + g(toilet(), { x: qx - 40, y: qy + 40, s: 0.9 }), { o: q });
        out += qmark(qx + 80, qy - 10 + Math.sin(t * 3) * 6, 110, 8, prog(t, cue(2) + 1.4, 0.3));
      }
      out += head('そのあいだ トイレは どうする？', t, c2 + 0.2, 1e9, C.redUi, 44);
      return out;
    },
    // 2. アラスカのクマは10〜11月に穴へ → 何か月も食べない・飲まない → 穴の中で、おしっこもうんちもしない
    den(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = denV(t);
      out += g(bearSleep(t), { x: BX, y: BY, s: BS });
      // 10〜11がつ
      const mO = win(t, cueF(0, 0.3), c1 - 0.1, 0.3);
      if (mO > 0) out += g(g(calendar('10'), { x: 300, y: 780 }) + lab(400, 790, '〜', '#fff', 44) + g(calendar('11'), { x: 500, y: 780 }) + lab(700, 790, 'がつに あなへ', '#fff', 42), { o: mO });
      out += head('アラスカの クマ', t, c0 + 0.2, at(0, 1.3), C.accent, 50);
      out += head('10〜11がつに あなへ', t, at(0, 1.4), c1 - 0.1, C.accent, 48);
      // たべない・のまない・トイレも なし
      const items = [[fish(), 'たべない', at(1, 1.6)], [g(cup(), { s: 0.9 }), 'のまない', at(1, 3.1)], [g(toilet(), { x: 0, y: 44, s: 0.9 }), 'トイレも なし', c2 + 0.8]];
      items.forEach(([ic, s, st], i) => {
        const x = 260 + i * 280;
        out += pop(g(noCircle(ic, prog(t, st + 0.5, 0.25)), { s: 0.8 }), t, st, x, 760) + pop(lab(0, 0, s, '#fff', 38), t, st + 0.5, x, 860);
      });
      out += head('なんかげつも たべない のまない', t, c1 + 0.2, c2 - 0.1, C.ochre, 44);
      out += head('おしっこも うんちも しない', t, c2 + 0.2, 1e9, C.red, 46);
      return out;
    },
    // 3. たんぱく質がこわれると尿素 → ふつうはおしっこで出さないと毒 → クマは尿素で新しいたんぱく質を作り直す → おしっこのもとを体の材料に
    recycle(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), PX = 540, PY = 620, UX = 540, UY = 880, TX = 860, TY = 1130;
      let out = `<rect width="${W}" height="1920" fill="#fdf3e3"/>`;
      const brk = eo(prog(t, at(0, 1.4), 1.2)), re = eo(prog(t, at(2, 4.1), 1.6));
      out += g(protein(5, brk * (1 - re), 3), { x: PX, y: PY, s: 1.25 });
      out += pop(lab(0, 0, 'たんぱくしつ', C.ink, 42), t, c0 + 0.3, PX, PY - 85);
      out += g(lab(PX + 300, PY + 10, 'こわれる', C.redUi, 40), { o: win(t, at(0, 1.4), at(2, 4.0), 0.3) });
      out += g(lab(PX, PY + 100, 'あたらしく つくる！', C.accent, 42), { o: prog(t, at(2, 4.1) + 1.0, 0.3) });
      // にょうそ
      const uO = prog(t, at(0, 3.0), 0.4);
      out += g(arrow2(UX, PY + 90, UX, UY - 70, C.ochre, 10), { o: uO * (1 - prog(t, at(2, 4.0), 0.3)) });
      out += pop(ureaDot(1.3), t, at(0, 3.1), UX, UY) + pop(lab(0, 0, 'にょうそ', '#8a6508', 46), t, at(0, 3.3), UX + 170, UY);
      // ふつうは おしっこで そとへ
      const pO = prog(t, c1 + 0.2, 0.4), dim = 1 - 0.6 * prog(t, c2 + 0.3, 0.4);
      out += g(arrow2(UX + 50, UY + 60, TX - 70, TY - 110, C.ochre, 10) + g(toilet(), { x: TX, y: TY, s: 1.1 }) + lab(TX - 30, TY + 90, 'ふつうは おしっこで', C.blueUi, 34), { o: pO * dim });
      out += pop(badge('たまると どく', { fill: '#7a4fa8', size: 40, pad: 30 }), t, at(1, 2.7), 260, UY + 110, { end: c2 + 0.2 });
      out += g(cross(TX - 10, TY - 40, 0.8), { o: prog(t, c2 + 0.5, 0.3) });
      // クマ：にょうそ → あたらしい たんぱくしつ
      const lk = prog(t, at(2, 2.4), 1.4);
      if (lk > 0) {
        const d = `M ${UX - 60} ${UY + 20} C ${UX - 420} ${UY + 40} ${PX - 420} ${PY + 40} ${PX - 200} ${PY + 20}`;
        out += `<path d="${d}" pathLength="1" stroke-dasharray="${lk.toFixed(3)} 1" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round"/><path d="${d}" pathLength="1" stroke-dasharray="${lk.toFixed(3)} 1" fill="none" stroke="${C.accent}" stroke-width="14" stroke-linecap="round"/>`;
        if (lk >= 1) out += `<path d="M ${PX - 170} ${PY + 18} L ${PX - 222} ${PY - 12} L ${PX - 216} ${PY + 48} Z" fill="${C.accent}"/>`;
      }
      out += pop(`<circle r="130" fill="${BR.cave}"/>` + g(bearSleep(t), { x: 8, y: 52, s: 0.42 }), t, at(2, 1.0), 300, 1130);
      out += head('たんぱくしつが こわれると…', t, c0 + 0.2, at(0, 3.0), C.ink, 46);
      out += head('「にょうそ」が できる', t, at(0, 3.1), c1 - 0.1, '#8a6508', 48);
      out += head('ださないと たまって どく', t, c1 + 0.2, c2 - 0.1, '#7a4fa8', 46);
      out += head('クマは にょうそで つくりなおす', t, c2 + 0.2, c3 - 0.1, C.accent, 44);
      out += head('からだを つくる ざいりょうに！', t, c3 + 0.2, 1e9, C.accent, 46);
      return out;
    },
  },
  outro(t) {
    let out = denV(t);
    out += `<rect width="${W}" height="${SURF + 40}" fill="${BR.sky}" opacity="0.6"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 450);
    out += g(big('はるまで ずっと', 80, C.ink), { x: 540, y: 570, o: prog(t, 0.3, 0.3) });
    out += g(big('トイレを しない！', 84, C.red), { x: 540, y: 700, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1240);
    out += g(bearSleep(t), { x: BX, y: BY, s: BS, o: prog(t, 0.8, 0.3) });
    return out;
  },
};
})();
