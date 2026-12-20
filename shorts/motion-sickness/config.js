// のりものよい ショート：縦の画面（1080×1920）用に描いた場面。道具（車・道と けしき・のう・耳の おく・もやもや）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const lab2 = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
// 目（まん中が 0,0）。look: 黒目の ずれ
const eyeG = (look = [0, 0]) => `<path d="M -110 0 Q 0 -86 110 0 Q 0 86 -110 0 Z" fill="#fff" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>` +
  `<circle cx="${look[0]}" cy="${look[1]}" r="40" fill="${MS.eyeC}"/><circle cx="${look[0]}" cy="${look[1]}" r="20" fill="${C.ink}"/><circle cx="${look[0] - 12}" cy="${look[1] - 14}" r="9" fill="#fff"/>`;
// 耳（右を むいた 顔の 耳。まん中が 0,0）
const earG = () => `<path d="M -40 -90 C 40 -120 100 -50 80 10 C 66 52 30 50 26 86 C 22 116 -16 124 -34 100" fill="${MS.skin}" stroke="#d9a888" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="M -10 -50 C 40 -66 62 -20 42 14 C 30 34 10 30 6 52" fill="none" stroke="#d9a888" stroke-width="8" stroke-linecap="round"/><circle cx="-8" cy="10" r="14" fill="#c98a70"/>`;
const panel = (x, y, w, h, col) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="36" fill="#fff" stroke="${col}" stroke-width="6" filter="url(#shadow)"/>`;

window.SHORT = {
  words: ['気持ちが悪く', '乗り物酔い', '目', '耳のおく', '体の動き', 'ゆれてる', '止まってる', 'くいちがう', 'とまどって'],
  capMax: 11,
  override: {
    // 1. 車の うしろの席で 絵本を読んでいると、だんだん 気持ちが悪くなる。どうして 乗り物酔いをする？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="${MS.sky}"/>` + g(roadBg(t, 900), { x: -420, y: 250 }) + `<rect x="0" y="1330" width="${W}" height="600" fill="${MS.road}"/>`;
      const sick = prog(t, cue(1) + 0.4, 2.4), cs = 1.1, CX = 540, GY = 1150;
      const bob = Math.sin(t * 1.3) * 7 + Math.sin(t * 3.1) * 2;
      out += g(car(t, { sick, spin: wheelSpin(t, 1), id: 'hk' }), { x: CX, y: GY + bob, s: cs });
      const hx = CX - 235 * cs, hy = GY - 380 * cs + bob;
      const mo = prog(t, cue(1) + 1.2, 0.5);
      out += moya(hx - 60, hy - 70, t, mo, 0.9) + moya(hx + 70, hy - 90, t + 1, mo, 0.7);
      out += lab2(hx + 40, 600, 'えほんを よんで いる', prog(t, cue(0) + 0.8, 0.3) * (1 - prog(t, cue(1) + 0.6, 0.3)), { col: MS.carDk, size: 38 });
      if (t > cue(2) - 0.2 && t < cueE(2) + 0.8) out += g(talkBubble('S', 600, 560, hx + 30, hy - 40), { o: Math.min(prog(t, cue(2) - 0.2, 0.2), 1 - prog(t, cueE(2) + 0.5, 0.3)) });
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke"' }), t, cue(3) + 0.4, 880, 560);
      return out;
    },
    // 2. 体が動いたことは、目だけでなく、耳のおくでも感じている。耳のおくには、音を聞くところのとなりに、体の動きを感じる係
    ear(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const z = prog(t, cue(1) - 0.1, 0.4), o1 = 1 - z;
      if (o1 > 0.01) {
        let s = g(brain(t), { x: 540, y: 540, s: 1.1 });
        s += pulses(300, 860, 470, 640, t, cue(0) + 0.6, { col: MS.eyeC, n: 3, sp: 0.7 });
        s += pulses(790, 860, 610, 640, t, at(0, 0.45), { col: MS.canalDk, n: 3, sp: 0.7 });
        s += pop(eyeG([16, -6]), t, cue(0) + 0.3, 260, 960) + lab2(260, 1110, 'め', prog(t, cue(0) + 0.5, 0.3), { col: MS.eyeC, size: 44 });
        s += pop(earG(), t, at(0, 0.4), 820, 960) + lab2(820, 1110, 'みみの おく', prog(t, at(0, 0.45), 0.3), { col: MS.canalDk, size: 44 });
        out += g(s, { o: o1 });
      }
      if (z > 0.01) {
        const S = 1.3, X = 540, Y = 820, flow = t * 2.2;
        out += g(innerEar(t, { flow, on: 1, ringsHi: prog(t, at(1, 0.55), 0.4) * (0.6 + 0.4 * Math.sin(t * 5)) }), { x: X, y: Y, s: S * lerp(0.6, 1, eo(z)), o: z });
        out += tag(X + 170 * S, Y + 104 * S, 800, 1200, 'おとを きく ところ', prog(t, at(1, 0.3), 0.3), { col: MS.cochDk, size: 38 });
        out += tag(X - 128 * S, Y - 150 * S, 330, 470, 'からだの うごきを かんじる', prog(t, at(1, 0.6), 0.3), { col: MS.canalDk, size: 38 });
      }
      return out;
    },
    // 3. 車がゆれると 耳のおくは「ゆれてる！」、絵本を見ている目は「止まってる！」。くいちがうと 脳が とまどって 気持ちが悪くなる
    clash(t) {
      const sw = prog(t, cue(1) - 0.2, 0.4);
      let out = '';
      if (sw < 1) {
        const bob = Math.sin(t * 1.3) * 7;
        out += `<rect width="${W}" height="1920" fill="${MS.sky}"/>` + g(roadBg(t, 900), { x: -420, y: 250 }) + `<rect x="0" y="1330" width="${W}" height="600" fill="${MS.road}"/>`;
        out += g(car(t, { sick: 0, spin: wheelSpin(t, 1), id: 'cl' }), { x: 540, y: 1150 + bob, s: 1.1 });
        out += lab2(540 - 235 * 1.1, 560, 'えほん', prog(t, cue(0) + 0.6, 0.3), { col: MS.carDk, size: 40 });
        out = g(out, { o: 1 - sw });
      }
      if (sw > 0.01) {
        let s = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
        const conf = prog(t, at(3, 0.3), 0.5);
        const eO = prog(t, cue(2), 0.3);
        // みみの おく（右）
        const ear = g(innerEar(t, { flow: t * 5, on: 1 }), { x: 0, y: -20, s: 0.48 });
        s += panel(800, 960, 400, 330, MS.canalDk) + g(ear, { x: 800, y: 975, r: Math.sin(t * 3) * 10 });
        s += lab2(800, 1172, 'みみの おく', 1, { col: MS.canalDk, size: 36 });
        s += pulses(780, 790, 620, 650, t, cue(1) + 0.2, { col: MS.canalDk, n: 2, sp: 0.6 });
        s += pop(badge('ゆれてる！', { fill: MS.canalDk, size: 46 }), t, at(1, 0.45), 800, 740);
        // め（左）
        if (eO > 0.01) {
          let e = panel(280, 960, 400, 330, MS.eyeC) + g(eyeG([6, 30]), { x: 280, y: 900, s: 0.8 }) + g(bookIcon(1.2), { x: 280, y: 1040 });
          e += lab2(280, 1172, 'め', 1, { col: MS.eyeC, size: 36 });
          e += pulses(300, 790, 460, 650, t, cue(2) + 0.2, { col: MS.eyeC, n: 2, sp: 0.6 });
          s += g(e, { o: eO });
          s += pop(badge('とまってる！', { fill: MS.eyeC, size: 46 }), t, at(2, 0.5), 280, 740);
        }
        s += g(brain(t, { conf }), { x: 540, y: 540, s: 1.05 });
        if (conf > 0.01) {
          s += pop(`<path d="M -26 -60 L 18 -8 L -10 -2 L 26 60 L -24 4 L 4 -2 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`, t, at(3, 0.3), 540, 760);
          s += moya(380, 450, t, conf, 0.9) + moya(700, 440, t + 1, conf, 0.8);
          s += lab2(540, 1250, 'きもちが わるく…', prog(t, at(3, 0.6), 0.3), { col: MS.sickDk, size: 40 });
        }
        out += g(s, { o: sw });
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${MS.sky}"/>` + g(roadBg(t, 900), { x: -420, y: 250 }) + `<rect x="0" y="1330" width="${W}" height="600" fill="${MS.road}"/>`;
    out += g(car(t, { sick: 0, book: false, spin: wheelSpin(t, 1), id: 'ot' }), { x: 540, y: 1150, s: 1.1 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'めと みみの おくの', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'しらせが くいちがう！', { size: 78, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('きもちが わるく なったら はやめに おとなに いおう', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
