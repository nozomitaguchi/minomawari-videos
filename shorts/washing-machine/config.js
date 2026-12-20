// 洗濯機 ショート：縦の画面（1080×1920）用に描いた場面。道具（洗濯機・上から見た洗濯槽・おぼんの玉・かべを大きく見た絵）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, FLOOR = 1200;
const roomV = () => `<rect width="${W}" height="1920" fill="${WM.wall}"/><rect y="${FLOOR}" width="${W}" height="${1920 - FLOOR}" fill="${WM.floor}"/><rect y="${FLOOR - 8}" width="${W}" height="12" fill="#cdb48c"/>`;

window.SHORT = {
  words: ['グルグル', 'すごい速さ', 'しぼれて', '外へ向かって押す力', '遠心力', 'かべ', 'ぎゅっと', '小さな穴', 'ピュッと', '穴より大きい', '分かれる'],
  capMax: 11,
  override: {
    // 1. グルグル回ると、びしょびしょの服が しぼれている。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = roomV();
      const MX = 280, MY = FLOOR, MS = 0.62;
      const s0 = c0 + 0.2, s1 = c1 - 0.9, sp = spun(t, s0, s1), going = clamp((t - s0) / 0.8) * (1 - clamp((t - s1) / 0.8));
      const lidK = eo(prog(t, c1 + 0.2, 0.7));
      out += g(washer(t, { xray: 0, lid: lidK, id: 'wh' }), { x: MX + Math.sin(t * 38) * 3 * going, y: MY, s: MS });
      if (going > 0.01) {
        let v = '';
        [[-290, -560, 1], [290, -440, -1], [-296, -250, 1], [292, -180, -1]].forEach(([x, y, d], i) => { const w = Math.sin(t * 12 + i * 1.7) * 6; v += `<path d="M ${x} ${y + w} q ${d * -22} 26 0 52" fill="none" stroke="${WM.spin}" stroke-width="9" stroke-linecap="round"/>`; });
        out += g(v, { x: MX, y: MY, s: MS, o: going });
      }
      // 上から のぞいた ようす
      const CX = 770, CY = 700, cO = win(t, c0 + 0.5, c1 - 0.1, 0.35);
      if (cO > 0) {
        let c = `<circle r="200" fill="#fff" stroke="${WM.line}" stroke-width="8" filter="url(#shadow)"/>` + g(tubTop(t, { a: SPIN_W * sp, press: prog(t, s0 + 0.5, 1.6) }), { s: 0.55 });
        c += g(arcArrow(232, -150, -100) + arcArrow(232, 30, 80), { o: going });
        out += g(c, { x: CX, y: CY, o: cO, s: lerp(0.9, 1, eo(prog(t, c0 + 0.5, 0.4))) });
        out += pop(badge('すごい はやさで グルグル', { fill: WM.spin, size: 44 }), t, c0 + 1.3, 540, 450, { end: c1 - 0.2 });
      }
      // まわす前 と まわしたあと
      const kO = win(t, c1 + 0.4, cueE(3) + 0.7, 0.35);
      if (kO > 0) {
        let c = card(840, 340);
        c += text(-210, -128, 'まわす まえ', { size: 34, w: 900, fill: C.muted }) + g(shirt(CLO[3], 1.2), { x: -210, y: -22 }) + drips(-210, 76, t, { n: 4, gap: 30, len: 46, r: 8 }) + text(-210, 132, 'びしょびしょ', { size: 40, w: 900, fill: WM.waterD });
        const rk = prog(t, mid(1, 0.5), 0.4);
        c += g(arrow2(-64, -22, 64, -22, C.ochre, 13), { o: rk });
        c += g(text(210, -128, 'まわした あと', { size: 34, w: 900, fill: C.muted }) + g(shirt(CLO[3], 1.2), { x: 210, y: -22 }) + sparkle(120, -90, 18) + sparkle(306, -50, 14) + sparkle(300, 46, 12) +
          text(210, 132, 'もう しぼれてる！', { size: 40, w: 900, fill: C.accent }), { o: rk });
        out += g(c, { x: 540, y: 590, o: kO, s: lerp(0.95, 1, eo(prog(t, c1 + 0.4, 0.4))) });
      }
      out += kidShow('B', t, 900, 1250, { s: 0.42, start: c1 + 0.8, n: 0, side: 'left', size: 40, look: [-7, -2] });
      out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: `stroke="${WM.wall}" stroke-width="18" paint-order="stroke"` }), { x: 720, y: 960, o: win(t, c3 + 0.6, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 回るものの中では、外へ押す力（遠心力）。洗濯槽の中でも、服と水がかべへ ぎゅっ
    force(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const CX = 540, CY = 800;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, c2 - 0.5, 0.35);
      if (aO > 0) {
        out += g(trayPic(t, 2.6 * spun(t, c0 + 0.3), c0 + 1.0), { x: CX, y: CY, o: aO });
        let ar = ''; for (let k = 0; k < 6; k++) { const th = (k * 60 + 30) * Math.PI / 180; ar += arrow2(96 * Math.cos(th), 96 * Math.sin(th), 190 * Math.cos(th), 190 * Math.sin(th), WM.force, 13); }
        out += g(ar, { x: CX, y: CY, o: aO * prog(t, mid(0, 0.5), 0.4) });
        out += g(arcArrow(306, -150, -100) + arcArrow(306, 30, 80), { x: CX, y: CY, o: aO * prog(t, c0 + 0.5, 0.4) });
        out += pop(badge('まわると そとへ おす ちから', { fill: WM.force, size: 44 }), t, mid(0, 0.4), 540, 450, { end: c2 - 0.4 });
        out += pop(badge('えんしんりょく', { fill: WM.force, size: 60, pad: 46 }), t, c1, 540, 1225, { end: c2 - 0.3 });
      }
      const cO = prog(t, c2 - 0.3, 0.4);
      if (cO > 0) {
        const pr = prog(t, c2 + 0.8, 2.2);
        out += g(tubTop(t, { a: SPIN_W * spun(t, c2 - 0.1), press: pr, arrows: prog(t, c2 + 0.6, 0.4) }), { x: CX, y: CY, s: 0.86, o: cO });
        out += g(arcArrow(306, -150, -100) + arcArrow(306, 30, 80), { x: CX, y: CY, o: cO * prog(t, c2 + 0.2, 0.4) });
        out += pop(badge('せんたくそうの なかでも', { fill: C.blueUi, size: 44 }), t, c2, 540, 450);
        out += pop(badge('ふくも みずも、かべへ ぎゅっ', { fill: WM.force, size: 46 }), t, mid(2, 0.45), 540, 1225);
      }
      return out;
    },
    // 3. 水は小さな穴を通りぬけて外へ。服は穴より大きいので通れない → 回すだけで分かれる
    holes(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += g(wallZoom(t, { flow: prog(t, c0 + 0.6, 0.6), bump: 1, labC: prog(t, c1 + 0.3, 0.4), labW: prog(t, mid(0, 0.55), 0.4), hl: win(t, c0 + 0.3, c1 + 0.2, 0.3) }), { x: 540, y: 770, s: 0.98 });
      out += pop(badge('みずは あなから そとへ ピュッ', { fill: WM.waterD, size: 44 }), t, c0 + 0.4, 540, 450, { end: c2 - 0.2 });
      out += pop(badge('ふくは あなより おおきい', { fill: '#b07d12', size: 44 }), t, c1 + 0.3, 540, 1180, { end: c2 - 0.2 });
      out += pop(badge('まわす だけで ふくと みずが わかれる', { fill: C.accent, size: 42 }), t, c2 + 0.4, 540, 450);
      out += kidShow('S', t, 900, 1250, { s: 0.36, start: c3 - 0.8, n: 0, side: 'left', size: 40, look: [-6, -4] });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(tubTop(t, { a: SPIN_W * spun(t, 0), press: 1, out: 1 }), { x: 540, y: 800, s: 0.86 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'みずが かべの あなから', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'そとへ とびだす！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('まわっている あいだは ふたを あけない・てを いれない', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
