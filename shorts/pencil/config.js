// えんぴつ ショート：縦の画面（1080×1920）用に描いた場面。道具（ノート・えんぴつ・消しゴム・消しかす・紙のせんい・黒鉛のつぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, Y = 900;   // 大きくした紙の表面の高さ
const deskV = () => `<rect width="${W}" height="1920" fill="${PC.desk}"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M 0 ${150 + i * 260} Q 540 ${120 + i * 260 + (i % 2 ? 40 : -30)} ${W} ${160 + i * 260}" fill="none" stroke="${PC.deskDk}" stroke-width="5" opacity="0.5"/>`).join('');
const at = (str, t, st, en, col, size = 42) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
// 消しゴムの絵（大きい・横から。下の面が y）
const EW = 340, EH = 250;
const eraserV = (x, y, o = 1) => o <= 0.01 ? '' : g(`<rect x="${-EW / 2}" y="${-EH}" width="${EW}" height="${EH}" rx="30" fill="#fff" stroke="${PC.erSh}" stroke-width="6"/><path d="M ${-EW / 2 - 4} ${-EH - 4} L ${EW / 2 + 4} ${-EH - 4} L ${EW / 2 + 4} ${-EH * 0.42} L ${-EW / 2 - 4} ${-EH * 0.42} Z" fill="${PC.sleeve}"/><rect x="${-EW / 2 - 4}" y="${-EH * 0.8}" width="${EW + 8}" height="${EH * 0.16}" fill="#fff"/><rect x="${-EW / 2 - 4}" y="${-EH * 0.5}" width="${EW + 8}" height="${EH * 0.08}" fill="${PC.sleeveDk}"/>`, { x, y, o });
const NP = 18, PX0 = 150, PDX = 44, CR = [980, 880, 780, 680, 580, 480];

window.SHORT = {
  words: ['ごしごし', 'きれいに', '消しゴム', 'くだけます', '黒鉛のつぶ', 'せんい', 'くっつきやすい', '表面', '消しかす', 'つつみこまれます', 'とりのぞかれる'],
  capMax: 11,
  override: {
    // 1. えんぴつの字を 消しゴムで ごしごし → きえた
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      let out = deskV() + notebook(80, 470, 920, 560);
      const LX = [285, 455, 625, 795], LYc = 700, S = [c0 + 0.9, c0 + 2.0, c2 + 0.3, c2 + 1.4];
      'えんぴつ'.split('').forEach((ch, i) => { out += g(text(0, 0, ch, { size: 170, w: 900, fill: PC.pencil, ls: 0 }), { x: LX[i], y: LYc, o: 1 - prog(t, S[i] + 0.1, 0.7) }); });
      LX.forEach((x, i) => { for (let k = 0; k < 3; k++) out += crumbPic(x - 50 + k * 50 + rnd(i, k) * 16, 830 + rnd(i, k + 5) * 30, 0.5, rnd(i, k + 9) * 80 - 40, 2, prog(t, S[i] + 0.3 + k * 0.16, 0.2)); });
      out += g(pencilPic(440), { x: 940, y: 960, r: -3 });
      let ex = LX[0]; for (let i = 1; i < 4; i++) ex += (LX[i] - LX[i - 1]) * eio(prog(t, S[i] - 0.4, 0.4));
      const rub = S.some(s => t > s && t < s + 0.9) ? 1 : 0, inK = eo(prog(t, c0 + 0.2, 0.6)), outK = eio(prog(t, S[3] + 1.0, 0.6));
      const ebx = lerp(lerp(1000, ex, inK), 860, outK) + rub * Math.sin(t * 16) * 46, eby = lerp(lerp(470, LYc, inK), 880, outK) + rub * Math.cos(t * 16) * 14;
      out += g(g(eraserPic(210, 104), { r: -24 }), { x: ebx, y: eby, o: prog(t, c0 + 0.2, 0.3) });
      out += g(text(0, 0, 'ごしごし', { size: 56, w: 900, fill: C.ochre }), { x: 540 + Math.sin(t * 16) * 5, y: 540, o: win(t, c0 + 1.0, c0 + 3.0, 0.2) + win(t, c2 + 0.4, c2 + 2.2, 0.2), r: -5 });
      out += kidShow('S', t, 150, 1250, { s: 0.42, start: 0.3, n: 0, side: 'right', size: 40, look: [6, -4] });
      out += g(text(0, 0, '？', { size: 180, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="18" paint-order="stroke"` }), { x: 540, y: 700, o: win(t, c3 + 0.6, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 紙に書くと芯がくだけ、黒鉛のつぶが紙のせんいにくっついて線になる
    write(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const tx = lerp(220, 820, prog(t, c0 + 0.3, cueE(1) - c0 - 0.3));
      out += fiberMat(30, 1050, Y, 170, 1);
      for (let i = 0; i < 30; i++) { const x = 230 + i * 20 + (rnd(i, 2) - 0.5) * 10; if (x < tx - 8) out += gp(x, Y + 2 + rnd(i, 3) * 18, 11 + rnd(i, 4) * 5, rnd(i, 5) * 180, clamp((tx - x) / 20)); }
      if (t > c0 + 0.3 && t < cueE(1)) for (let i = 0; i < 5; i++) { const p = (t * 1.7 + i / 5) % 1; out += gp(tx - 10 - p * 80, Y - 6 - Math.sin(p * Math.PI) * 46, 9, p * 300, 1 - p); }
      out += g(pencilPic(380), { x: tx, y: Y - 2 + Math.sin(t * 22) * 1.5, s: 1.6, r: 125 });
      out += tag(140, Y + 100, 260, 1180, 'かみの せんい', prog(t, c0 + 1.0, 0.3), { col: PC.woodDk, size: 38 });
      out += tag(330, Y + 8, 300, 640, 'こくえんの つぶ', prog(t, c0 + 2.0, 0.3), { col: PC.gra, size: 40 });
      out += at('しんが、すこしずつ くだける', t, c0 + 0.3, c1, PC.gra) + at('つぶが、かみの せんいに くっつく', t, c1 + 0.2, 1e9, PC.gra, 40);
      out += kidShow('B', t, 960, 1250, { s: 0.38, start: cue(2) - 0.9, n: 0, side: 'left', size: 40 });
      return out;
    },
    // 3. 黒鉛のつぶは消しゴムにくっつきやすい → 表面にくっつく → 消しかすに つつまれる → とりのぞかれる
    erase(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + fiberMat(30, 1050, Y, 170, 2);
      const sw1 = eio(prog(t, c1 + 0.4, cueE(1) + 0.5 - c1 - 0.4)), sw2 = eio(prog(t, c2 + 0.3, cueE(2) + 0.9 - c2 - 0.3));
      const rubbing = (t > c1 + 0.4 && sw1 < 1) || (t > c2 + 0.3 && sw2 < 1) ? 1 : 0;
      const sx = lerp(lerp(190, 900, sw1), 330, sw2), sxMax = t > c2 ? 900 : sx, ex = sx + rubbing * Math.sin(t * 11) * 28;
      const lift = eio(prog(t, c3 + 0.3, 1.0)), ey = lerp(560, Y - 6, eo(prog(t, c1 - 1.0, 1.0))) - lift * 700;
      const eO = prog(t, c1 - 1.0, 0.3) * (1 - prog(lift, 0.7, 0.3));
      let parts = '';
      for (let i = 0; i < NP; i++) {
        const x0 = PX0 + i * PDX, y0 = Y + 4 + rnd(i, 3) * 18, rel = ((i * 137) % 300) - 150, j = i % 6, cx = CR[j];
        const u1 = t > c1 ? clamp((sxMax - (x0 - 130)) / 70) : 0;
        const u2 = t > c2 + 0.3 ? clamp((cx + 70 - (sx + EW / 2)) / 60) : 0;
        if (u2 >= 1) continue;
        const px = lerp(lerp(x0, ex + rel, eo(u1)), cx + ((i * 53) % 60) - 30, u2), py = lerp(lerp(y0, ey - 12, eo(u1)), Y - 10, u2);
        parts += gp(px, py, 11 + rnd(i, 4) * 4, rnd(i, 5) * 180);
      }
      const sweepOff = eio(prog(t, c3 + 2.4, 1.6));
      let crumbs = '';
      CR.forEach((cx, j) => { const u = t > c2 + 0.3 ? clamp((cx + 70 - (sx + EW / 2)) / 60) : 0; if (u > 0) crumbs += crumbPic(cx + sweepOff * (1200 - cx + 200) * (1 + j * 0.08), Y - 10 - Math.sin(sweepOff * Math.PI) * 60, 1.0 * back(u), rnd(j, 7) * 40 - 20 + sweepOff * 300, u >= 1 ? 5 : 0, 1 - prog(sweepOff, 0.75, 0.25)); });
      out += crumbs + eraserV(ex, ey, eO) + g(parts, { o: 1 - prog(lift, 0.7, 0.3) * (t > c3 ? 1 : 0) });
      out += tag(480, Y + 12, 620, 1180, 'こくえんの つぶ', win(t, 0.3, c1 + 0.3, 0.3), { col: PC.gra, size: 40 });
      // くっつきやすさ くらべ
      const kO = win(t, c0 + 0.1, c1 - 0.8, 0.35);
      if (kO > 0) {
        let k = card(900, 400) + ctext(0, -140, 'どっちに くっつきやすい？', { size: 40, w: 900, fill: C.muted });
        k += `<rect x="-380" y="-70" width="250" height="150" rx="24" fill="${PC.paper}" stroke="${PC.fiberDk}" stroke-width="6"/>` + ctext(-255, 6, 'かみ', { size: 54, w: 900, fill: PC.woodDk });
        k += `<rect x="130" y="-70" width="250" height="150" rx="24" fill="#fff" stroke="${PC.sleeve}" stroke-width="8"/>` + ctext(255, 6, 'けしゴム', { size: 50, w: 900, fill: PC.sleeveDk });
        const pk = eio(prog(t, c0 + 1.6, 1.2)), px = lerp(0, 96, pk);
        k += arrow2(-36, 5, -100, 5, PC.fiberDk, 7) + arrow2(40, 5, 112, 5, PC.sleeve, 18) + gp(px, 5, 22, 20);
        k += pop(badge('けしゴムの ほうに くっつきやすい', { fill: PC.sleeveDk, size: 38 }), t, c0 + 2.6, 0, 150);
        out += g(k, { x: 540, y: 620, o: kO });
      }
      out += at('つぶが、けしゴムの ひょうめんに くっつく', t, c1 + 0.3, c2, PC.sleeveDk, 38) + at('けしかすに つつみこまれる', t, c2 + 0.2, c3, PC.crumbDk);
      out += tag(CR[1], Y - 30, CR[1] - 120, 700, 'けしかす', win(t, c2 + 2.0, c3 + 2.2, 0.3), { col: PC.crumbDk, size: 44 });
      out += at('かみからも けしゴムからも とりのぞかれる', t, c3 + 0.3, 1e9, C.accent, 36);
      return out;
    },
  },
  outro(t) {
    let out = deskV() + notebook(80, 470, 920, 560) + g(g(eraserPic(300, 150, { dirty: 1 }), { r: -18 }), { x: 540, y: 800 }) + crumbPic(380, 960, 1.0, -10, 5) + crumbPic(560, 990, 1.0, 20, 5) + crumbPic(730, 955, 1.0, 5, 5) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'くろい つぶが', { size: 66, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'けしゴムに くっつく！', { size: 82, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
