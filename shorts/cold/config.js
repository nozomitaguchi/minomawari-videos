// かぜ ショート：縦の画面（1080×1920）用に描いた場面。道具（毛布の子・体温計・横から見た頭・ウイルス・体の形・ふるえの線）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const BLUE = '#4f86c0';
// 縦の部屋（かべ・まど・ゆか）
function roomV(win = true) {
  let o = `<rect width="${W}" height="1920" fill="#f6ecdc"/>`;
  if (win) o += `<rect x="640" y="430" width="340" height="300" rx="16" fill="#cfe8f6" stroke="#d8c3a2" stroke-width="18"/><line x1="810" y1="430" x2="810" y2="730" stroke="#d8c3a2" stroke-width="12"/><line x1="640" y1="580" x2="980" y2="580" stroke="#d8c3a2" stroke-width="12"/>`;
  if (win) o += cloud(740, 520, 0.3, '#fff') + cloud(900, 670, 0.22, '#fff');
  o += `<rect x="0" y="1120" width="${W}" height="800" fill="#e2c9a3"/><rect x="0" y="1120" width="${W}" height="10" fill="#cfb38a"/>`;
  return o;
}
// 合図の物質（黄色いきらきら）
const spark = (x, y, o, r = 12) => `<path d="M ${x} ${y - r} L ${x + r / 3} ${y - r / 3} L ${x + r} ${y} L ${x + r / 3} ${y + r / 3} L ${x} ${y + r} L ${x - r / 3} ${y + r / 3} L ${x - r} ${y} L ${x - r / 3} ${y - r / 3} Z" fill="${C.yellow}" stroke="${C.ochre}" stroke-width="2" opacity="${o}"/>`;
const bigQ = (x, y, size = 200) => text(x, y, '？', { size, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['あつい', 'ぶるぶる', '熱', '合図の物質', '目もり', '自分で', '冷たい', '寒く'],
  capMax: 11,
  override: {
    // 1. おでこはあついのに、毛布でぶるぶる。どうして熱を出す？
    hook(t) {
      let out = roomV();
      // 体温計のカード（左上）
      const cO = prog(t, cue(0) + 0.3, 0.5);
      if (cO > 0) {
        const lv = lerp(0.3, 0.8, eio(prog(t, cue(0) + 0.6, 2.4)));
        let c = card(260, 380) + text(0, -150, 'ねつ', { size: 46, w: 900, fill: C.red });
        c += thermo(0, 20, lv, { s: 0.5 });
        out += g(c, { x: 190, y: 600, o: cO, s: lerp(0.94, 1, eo(cO)) });
      }
      // おとうと（毛布にくるまって、ふるえる）
      const BX = 640, BY = 1240, BS = 0.9, sc = BS / 0.74;
      const shk = prog(t, cue(1) + 0.6, 0.3) * (1 - prog(t, cueE(3) + 0.3, 0.3));
      let bro = kidShow('B', t, BX, BY, { s: BS, start: 0, n: 1, enter: 'pop', bubble: false, mouth: 'flat', look: [-4, -2] });
      bro += blanket(BX, BY, BS, back(clamp(t / 0.6)));
      out += g(bro, { x: shk * Math.sin(t * 38) * 4 });
      out += heatLines(BX + 4, BY - 370 * BS - 40, t, win(t, cue(0) + 0.8, cue(1) + 0.4, 0.3));
      out += pop(badge('あつい', { fill: C.red, size: 46 }), t, cue(0) + 1.4, 900, 860, { end: cue(1) + 0.4 });
      out += shakeLines(BX, BY - 110 * sc, 190 * sc, t, shk, '#5b8fd0', 165 * sc);
      out += pop(badge('さむい…', { fill: BLUE, size: 46 }), t, cue(1) + 1.8, 900, 860, { end: cueE(3) + 0.4 });
      // おねえちゃん（吹き出し）
      out += kidShow('S', t, 170, 1240, { s: 0.62, start: 0.3, n: 0, look: [6, -4], side: 'right' });
      out += pop(bigQ(0, 0), t, cue(3) + 0.4, 480, 600);
      return out;
    },
    // 2. 体はウイルスに気づくと、「たいへん！」という合図の物質を出す
    signal(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const HX = 440, HY = 820, HS = 0.82;
      out += headSide(HX, HY, HS, t, { airway: prog(t, 0.2, 0.5) });
      // 鼻のまわりのウイルス
      const NX = HX + 214 * HS, NY = HY + 60 * HS;
      [[NX + 110, NY - 90, 0, 40], [NX + 200, NY + 20, 1, 34], [NX + 90, NY + 110, 2, 30], [NX + 260, NY - 150, 3, 28]].forEach(([x, y, i, r]) => {
        out += pop(virus(0, 0, r, { col: VCOL[i], rot: t * 30 + i * 20 }), t, 0.2 + i * 0.15, x + Math.sin(t * 2 + i) * 8, y + Math.cos(t * 1.7 + i) * 8);
      });
      // 気づく → 合図の物質が広がる
      const aT = cue(0) + 1.4, aO = prog(t, aT, 0.4);
      if (aO > 0) {
        for (let i = 0; i < 18; i++) {
          const ph = ((t - aT) * 0.5 + i / 18) % 1, a = i * 2.39;
          const d = 40 + ph * 380;
          out += spark(NX - 120 + Math.cos(a) * d, NY - 40 + Math.sin(a) * d * 0.9, aO * Math.min(1, (1 - ph) * 2.5), 14);
        }
      }
      out += pop(badge('たいへん！', { fill: C.red, size: 56, pad: 40 }), t, aT - 0.2, 540, 470);
      out += pop(badge('あいずの ぶっしつ', { fill: C.ochre, size: 48, pad: 36 }), t, cue(0) + 3.2, 540, 1210);
      return out;
    },
    // 3. 脳の奥に体温を決める「目もり」。合図の物質で目もりが上がる。体は自分で体温を上げる
    fever(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const HX = 330, HY = 930, HS = 0.68;
      const br = prog(t, cue(0) + 0.6, 0.6);
      const mk = eio(prog(t, cue(1) + 2.6, 1.2));    // 目もりが上がる
      const body = eio(prog(t, cue(2) + 1.2, 3.2));  // 体温が上がる
      out += headSide(HX, HY, HS, t, { brain: br, spot: prog(t, cue(0) + 1.4, 0.4), flush: body });
      // 目もり（体温計の形で）
      const gO = prog(t, cue(0) + 1.8, 0.5);
      const CX = 820, CY = 850;
      if (gO > 0) {
        const SX = HX + 30 * HS, SY = HY - 10 * HS;
        out += `<path d="M ${SX} ${SY} Q ${(SX + CX) / 2} ${SY - 260} ${CX - 150} ${CY - 250}" fill="none" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 10" opacity="${gO}"/>`;
        let c = card(400, 640);
        c += thermo(70, 30, lerp(0.35, 0.72, body), { s: 0.88, mark: lerp(0.35, 0.78, mk), markO: 1, label: 'めもり' });
        out += g(c, { x: CX, y: CY, o: gO, s: lerp(0.94, 1, eo(gO)) });
        out += g(text(0, 0, 'からだの おんど', { size: 38, w: 900, fill: C.red }), { x: CX, y: CY + 360, o: prog(t, cue(2) + 0.6, 0.4) });
      }
      out += pop(badge('たいおんを きめる「めもり」', { fill: C.ochre, size: 44 }), t, cue(0) + 2.2, 540, 450, { end: cue(1) + 0.2 });
      // 合図の物質が脳へ
      const aO = win(t, cue(1) + 0.2, cue(2) + 0.4, 0.4);
      if (aO > 0) {
        for (let i = 0; i < 10; i++) {
          const ph = ((t * 0.5 + i / 10) % 1);
          const x = HX + (-20 + 30 * Math.sin(i * 2.3)) * HS, y = lerp(HY + 420 * HS, HY - 10 * HS, ph);
          out += spark(x, y, aO * Math.min(1, (1 - ph) * 3), 12);
        }
        out += pop(badge('あいずの ぶっしつ', { fill: C.ochre, size: 44 }), t, cue(1) + 0.6, 540, 450, { end: cue(1) + 3.2 });
      }
      out += pop(badge('めもりが あがる', { fill: C.red, size: 48 }), t, cue(1) + 3.4, 540, 450, { end: cue(2) + 0.6 });
      out += pop(badge('じぶんで たいおんを あげる', { fill: C.red, size: 46 }), t, cue(2) + 1.6, 540, 450);
      out += heatLines(HX + 10, HY - 230 * HS, t, prog(t, cue(2) + 2.4, 0.5));
      return out;
    },
    // 4. 上がったばかりは目もりより冷たい → ぶるぶるふるえて熱を作る → 手足が冷たく寒い
    shiver(t) {
      let out = `<rect width="${W}" height="1920" fill="#f2f6fa"/>`;
      const lv = lerp(0.35, 0.72, eio(prog(t, cue(1) + 0.8, 6.5)));
      // 左：目もりと体温
      const KX = 260, KY = 860;
      let c = card(380, 640) + thermo(60, 30, lv, { s: 0.85, mark: 0.78, label: 'めもり' });
      const gap = win(t, cue(0) + 1.4, cue(1) + 0.2, 0.3);
      if (gap > 0) {
        const y1 = 30 + lerp(110, -250, 0.78) * 0.85, y2 = 30 + lerp(110, -250, lv) * 0.85;
        c += g(`<path d="M 120 ${y1} L 140 ${y1} L 140 ${y2} L 120 ${y2}" fill="none" stroke="${BLUE}" stroke-width="7"/>`, { o: gap });
      }
      out += g(c, { x: KX, y: KY });
      out += pop(badge('まだ ひくい', { fill: BLUE, size: 44 }), t, cue(0) + 1.8, 540, 450, { end: cue(1) + 0.2 });
      // 右：体
      const shk = prog(t, cue(1) + 0.2, 0.3);
      const cold = eio(prog(t, cue(2) + 0.4, 1.2));
      const BX = 790 + shk * Math.sin(t * 38) * 5, BY = 960;
      out += bodyFig(BX, BY, 0.9, t, { vas: lerp(1, 0.3, cold), cold, warm: prog(t, cue(1) + 1.0, 0.8) });
      // ふるえて熱を作る
      out += shakeLines(BX, BY - 130, 280, t, shk * (1 - prog(t, cue(2) - 0.2, 0.3)), BLUE, 120);
      out += pop(badge('ぶるぶる', { fill: BLUE, size: 48 }), t, cue(1) + 0.4, 330, 450, { end: cue(2) });
      out += pop(badge('ねつを つくる', { fill: C.red, size: 48 }), t, cue(1) + 1.6, 760, 450, { end: cue(2) });
      // 手足が冷たい・寒い
      if (prog(t, cue(2), 0.3) > 0) {
        out += pop(badge('てあしが つめたい', { fill: BLUE, size: 46 }), t, cue(2) + 0.4, 540, 450);
        out += pop(badge('さむく かんじる', { fill: BLUE, size: 46 }), t, cue(2) + 2.0, 540, 1220);
        [[-153, -36], [153, -36], [-63, 193], [63, 193]].forEach(([dx, dy], i) => {
          out += g(`<path d="M 0 -24 L 0 24 M -20 -12 L 20 12 M -20 12 L 20 -12" stroke="#7fb0e0" stroke-width="7" stroke-linecap="round"/>`, { x: BX + dx + (i % 2 ? 56 : -56), y: BY + dy - 40, o: prog(t, cue(2) + 0.8 + i * 0.15, 0.3), r: t * 20 });
        });
      }
      return out;
    },
  },
  outro(t) {
    let out = roomV(false);
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += g(big('からだが じぶんで', 84, C.ink), { x: 540, y: 660, o: prog(t, 0.3, 0.3) });
    out += g(big('ねつを つくっていた！', 84, C.red), { x: 540, y: 800, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 950);
    const BX = 540, BY = 1300, BS = 0.6;
    let bro = kidShow('B', t, BX, BY, { s: BS, start: 0.4, n: 0, enter: 'pop', bubble: false, mouth: 'flat', look: [0, -2] });
    bro += blanket(BX, BY, BS, back(clamp((t - 0.4) / 0.6)));
    out += g(bro, { x: Math.sin(t * 38) * 3 }) + shakeLines(BX, BY - 90, 140, t, prog(t, 0.8, 0.3), '#5b8fd0', 120);
    return out;
  },
};
})();
