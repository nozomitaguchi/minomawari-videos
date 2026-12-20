// やかんの笛 ショート：縦の画面（1080×1920）用。道具（やかん・こんろ・ゆげ・ふえを よこから きった え xsec・うず）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const P = { x: 480, y: 920 };   // ふえの きりくちの まんなか

window.SHORT = {
  words: ['ピー', '板が2枚', '穴があいています', 'せまい', 'しぼられて', '細い流れ', 'ゆらゆら', '2枚めの板', 'ぐっとおす', 'うず', '音になります'],
  capMax: 11,
  override: {
    // 1. おゆが わくと「ピー！」
    hook(t) {
      const c0 = cue(0), c2 = cue(2), x = 470, y = 900, S = 1.3;
      const tP = cueF(0, 0.42), boil = prog(t, 0.2, 1.4), pi = prog(t, tP, 0.3);
      let out = BG('#fdf3d8', '#f7e6b8');
      out += `<rect x="0" y="${y + 120}" width="${W}" height="900" fill="#e6d6b4"/><rect x="0" y="${y + 120}" width="${W}" height="14" fill="#cdb98f"/>`;
      out += g(stove(t, 1), { x, y, s: S });
      const tipX = x + KTIP[0] * S, tipY = y + KTIP[1] * S;
      out += puffs(t, tipX, tipY, 0.36, -0.93, { k: boil * (0.5 + 0.5 * pi), speed: lerp(110, 200, pi), n: 9 });
      out += g(kettle(t, { shake: boil }), { x, y: y + 4, s: S });
      out += tag(tipX + 10, tipY + 30, 950, 720, 'ふえ', prog(t, 0.6, 0.3), { col: KW.capD, size: 48 });
      out += sndArcs(tipX + 10, tipY - 12, -0.25, t, { o: pi, n: 4, gap: 38, r0: 44 });
      out += burst(840, 470, 'ピー！', t, tP, { col: KW.sound, size: 80, shake: 2.5 * (1 - prog(t, tP + 1.2, 0.5)) });
      out += kidShow('S', t, 150, 1262, { s: 0.42, start: 0.1, n: 0, side: 'right', look: [8, -6], eyes: t > tP ? 'wide' : 'open' });
      out += kidShow('B', t, 950, 1262, { s: 0.42, start: 0.3, n: 1, bubble: false, look: [-8, -6], eyes: t > tP ? 'wide' : 'open' });
      out += pop(bigQ(140), t, c2 + 0.8, 200, 560);
      return out;
    },
    // 2. ふえの なか：いたが 2まい、どちらにも あな
    parts(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), { x, y } = P;
      let out = BG('#fff9ee', '#fbefd6');
      const mv = eio(prog(t, cueF(0, 0.5), 0.9));
      const kx = lerp(430, 175, mv), ky = lerp(1000, 650, mv), ks = lerp(1.2, 0.45, mv);
      out += g(kettle(t), { x: kx, y: ky, s: ks });
      const wx = kx + 254 * ks, wy = ky - 250 * ks;
      out += `<circle cx="${f1(wx)}" cy="${f1(wy)}" r="${f1(62 * ks + 10)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${f2(prog(t, 0.4, 0.3) * (0.75 + 0.25 * Math.sin(t * 6)))}"/>`;
      out += lab(wx + 10, wy - 62 * ks - 60, 'ふえ', win(t, 0.5, cueF(0, 0.5) + 0.2, 0.25), { col: KW.capD, size: 50 });
      const xo = prog(t, cueF(0, 0.5) + 0.5, 0.6);
      if (xo > 0) {
        out += g(`<path d="M ${f1(wx + 20)} ${f1(wy + 20)} L ${x - 174} ${y - 176} M ${f1(wx + 30)} ${f1(wy + 10)} L ${x + 174} ${y - 176}" stroke="${C.red}" stroke-width="5" stroke-dasharray="14 12" fill="none" opacity="0.7"/>`, { o: xo * (1 - prog(t, c1 - 0.2, 0.4)) });
        const hi = { p1: win(t, c1 + 0.3, c2 - 0.2, 0.3), p2: win(t, cueF(1, 0.5), c2 - 0.2, 0.3), h1: prog(t, cueF(2, 0.35), 0.3), h2: prog(t, cueF(2, 0.35) + 0.5, 0.3) };
        out += g(xsec(t, { hi, cut: false }), { x, y: y + (1 - eo(xo)) * 30, o: xo });
        out += lab(640, 470, 'ふえを よこから きった え', win(t, cueF(0, 0.5) + 0.8, 99, 0.3), { col: KW.capD, size: 40 });
        out += lab(150, 1110, 'やかんの くち', xo, { col: KW.metalD, size: 34 });
        out += tag(x - 162, y - 100, x - 170, 700, 'いた ①', prog(t, c1 + 0.3, 0.3), { col: KW.capD, size: 44 });
        out += tag(x + 162, y - 100, x + 250, 700, 'いた ②', prog(t, cueF(1, 0.5), 0.3), { col: KW.capD, size: 44 });
        out += tag(x - 162, y + 8, x - 60, 1180, 'あな', prog(t, cueF(2, 0.35), 0.3), { col: C.red, size: 44 });
        out += tag(x + 162, y + 8, x + 330, 1180, 'あな', prog(t, cueF(2, 0.35) + 0.5, 0.3), { col: C.red, size: 44 });
      }
      return out;
    },
    // 3. せまい あなで しぼられて ほそい ながれ → ゆらゆら ゆれて くる
    jet(t) {
      const c0 = cue(0), c1 = cue(1), { x, y } = P;
      let out = BG('#fff9ee', '#fbefd6');
      const flow = eo(prog(t, 0.2, 1.2)), jet = eo(prog(t, cueF(0, 0.5), 0.9));
      const wob = lerp(0, 17, eio(prog(t, c1 + 0.6, 2.4)));
      out += g(xsec(t, { flow, jet, wob, hi: { h1: win(t, cueF(0, 0.1), cueF(0, 0.5) + 0.8, 0.3) }, cut: false }), { x, y });
      out += g(arrow2(30, y, 230, y, KW.steamD, 14), { o: win(t, 0.4, cueF(0, 0.4), 0.3) }) + lab(130, 1110, 'ゆげ', win(t, 0.4, cueF(0, 0.4), 0.3), { col: KW.steamD, size: 40 });
      out += tag(x - 162, y + 30, x - 200, 1180, 'せまい あな', win(t, cueF(0, 0.15), c1 - 0.2, 0.3), { col: C.red, size: 44 });
      out += tag(x + 10, y - 16, x + 120, 700, 'ほそい ながれ', prog(t, cueF(0, 0.62), 0.3) * (1 - prog(t, c1 + 0.5, 0.3)), { col: KW.steamD, size: 44 });
      out += tag(x + 60, y - 22, x + 120, 700, 'ゆらゆら ゆれる', prog(t, c1 + 1.6, 0.3), { col: KW.steamD, size: 44 });
      const hk = prog(t, cueF(1, 0.12), 0.5);
      if (hk > 0) {
        let c = card(500, 250);
        c += `<rect x="-232" y="-52" width="74" height="44" rx="10" fill="#4f9a62"/><rect x="-166" y="-44" width="34" height="28" rx="6" fill="#e5b844"/>`;
        const wp = []; for (let i = 0; i <= 14; i++) { const u = i / 14, xx = -132 + u * 170; wp.push([xx, -30 + u * u * 20 + Math.sin(u * 9 - t * 8) * 12 * u * u]); }
        c += pline(wp, 16, '#4aa3f0');
        for (let i = 0; i < 5; i++) { const s = ((t * 0.9 + i / 5) % 1 + 1) % 1, u = 1 + s * 0.9, xx = -132 + u * 170; c += `<circle cx="${f1(xx)}" cy="${f1(-30 + u * u * 20 + Math.sin(i * 2.4) * 10)}" r="${f1(10 - s * 3)}" fill="#4aa3f0" opacity="${f2(1 - s * 0.7)}"/>`; }
        c += ctext(0, 80, 'ホースの みずと おなじ', { size: 36, w: 900 });
        out += g(c, { x: 540, y: 520, o: hk, s: lerp(0.94, 1, eo(hk)) });
      }
      out += kidShow('B', t, 950, 1262, { s: 0.42, start: c1 + 1.0, n: 0, side: 'left' });
      return out;
    },
    // 4. いた ②に ぶつかる → ぐっと おす なみ → でて いく ときに うず → おと
    vortex(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), x = 400, y = 880, s = 1.15;
      let out = BG('#fff9ee', '#fbefd6');
      const vort = eo(prog(t, c2 + 0.5, 1.2));
      const px = x + 150 * s, ex = x + 174 * s;
      let inner = xsec(t, { flow: 1, jet: 1, wob: 30, vort, hi: { p2: win(t, c0 + 0.2, c1 + 0.2, 0.3) }, exit: 1, dots: 40, cut: false });
      const w2 = xsWob(150, t, 30), hit = clamp((Math.abs(w2) - 14) / 12), hitO = prog(t, c0 + 0.3, 0.4);
      if (hit > 0 && hitO > 0) {
        const sy = Math.sign(w2) * 30; let st = '';
        for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + (i - 2.5) * 0.42 + (w2 > 0 ? 0 : Math.PI); st += `<line x1="${f1(140 + Math.cos(a) * 14)}" y1="${f1(sy + Math.sin(a) * 14 * Math.sign(w2))}" x2="${f1(140 + Math.cos(a) * 36)}" y2="${f1(sy + Math.sin(a) * 36 * Math.sign(w2))}" stroke="${C.yellow}" stroke-width="7" stroke-linecap="round"/>`; }
        inner += g(st + `<circle cx="146" cy="${sy}" r="13" fill="${C.yellow}"/>`, { o: hit * hitO });
      }
      const pO = win(t, c1 + 0.3, c3 + 0.4, 0.4);
      if (pO > 0) for (let i = 0; i < 2; i++) {
        const ph = (((t / 0.8) + i / 2) % 1 + 1) % 1;
        inner += `<circle cx="150" cy="0" r="${f1(26 + ph * 96)}" fill="none" stroke="${KW.spring}" stroke-width="${f1(11 - ph * 6)}" opacity="${f2(pO * (1 - ph) * 0.9)}"/>`;
      }
      out += g(inner, { x, y, s });
      out += tag(px + 14, y - 46, px - 60, 600, 'いた ②に ぶつかる', win(t, c0 + 0.5, c1 + 0.2, 0.3), { col: KW.capD, size: 44 });
      out += tag(px + 30, y - 110, px + 40, 600, 'ぐっと おす なみ', win(t, c1 + 0.6, c2 + 0.2, 0.3), { col: '#c96a12', size: 44 });
      out += tag(ex + 120, y - 80, ex + 140, 600, 'ちいさな うず', prog(t, c2 + 1.4, 0.3) * (1 - prog(t, c3 + 0.2, 0.3)), { col: KW.steamD, size: 44 });
      const sO = prog(t, c3 + 0.6, 0.6);
      out += sndArcs(ex + 200, y, -0.85, t, { n: 4, gap: 34, r0: 110, o: sO, w: 10, half: 0.45 }) + sndArcs(ex + 200, y, 0.85, t, { n: 4, gap: 34, r0: 110, o: sO, w: 10, half: 0.45 }) + sndArcs(ex + 260, y, 0, t, { n: 4, gap: 36, r0: 130, o: sO, w: 10, half: 0.5 });
      out += burst(800, 520, 'ピー！', t, cueF(3, 0.7), { col: KW.sound, size: 76, shake: 2 });
      out += lab(540, 1180, 'うずが おとを だす', prog(t, cueF(3, 0.9), 0.3), { col: KW.sound, size: 52 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('ゆげの ながれに できる', 72), { x: 540, y: 610, o: prog(t, 0.3, 0.3) });
    out += g(BIG('うずが おとを だす！', 92, KW.sound), { x: 540, y: 750, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    const kx = 470, ky = 1050, s = 0.5;
    out += g(puffs(t, kx + KTIP[0] * s, ky + KTIP[1] * s, 0.36, -0.93, { k: 1, speed: 46, r: 15, n: 5, life: 1.4 }) + sndArcs(kx + KTIP[0] * s + 8, ky + KTIP[1] * s - 8, 0.1, t, { n: 3, gap: 30, r0: 34 }), { o: prog(t, 0.9, 0.4) });
    out += pop(kettle(t, { shake: 1 }), t, 0.8, kx, ky, { s });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1170);
    return out;
  },
};
})();
