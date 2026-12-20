// こどもの歯 ショート：縦の画面（1080×1920）用に描いた場面。道具（口・ぬけた歯・あごのたて断面・舌）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const QX = 540, QY = 620, QS = 1.0, jq = (x, y) => [QX + x * QS, QY + y * QS];
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });

window.SHORT = {
  words: ['ぐらぐら', 'ぽろっと', '根っこ', 'おとなの歯', 'とけて', '短く', '歯ぐき', 'ぬける'],
  capMax: 11,
  override: {
    // 1. ぐらぐらの歯がぽろっとぬけた。よく見ると根っこがほとんどない。根っこはどこへ？
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="#fdebd3"/><circle cx="160" cy="560" r="200" fill="#fbdfc0"/><circle cx="960" cy="1150" r="260" fill="#fbdfc0"/>`;
      const tPop = c0 + 2.0, MX = 540, MY = 700, MS = 1.0;
      const outK = prog(t, tPop, 0.15), wob = (1 - outK) * Math.sin(t * 9) * (6 + 8 * prog(t, c0, 1.6));
      const zoom = eio(prog(t, c2 - 0.3, 0.8)), LNX = 540, LNY = 900, ZY = 842;
      out += g(mouthPic({ wob, out: outK, id: 'mph' }), { x: MX, y: lerp(MY, 560, zoom), s: lerp(MS, 0.55, zoom), o: 1 - 0.3 * zoom });
      out += g(text(0, 0, 'ぐらぐら', { size: 58, w: 900, fill: C.ochre }), { x: 540 + Math.sin(t * 9) * 5, y: 470, r: -4, o: win(t, 0.5, tPop, 0.25) });
      const fk = prog(t, tPop, 0.9);
      if (fk > 0) {
        const x0 = MX + LOWX[2] * MS, y0 = MY + 80, x1 = 700, y1 = 1100;
        const fx = lerp(lerp(x0, x1, eo(fk)), LNX, zoom), fy = lerp(lerp(y0, y1, fk) - Math.sin(fk * Math.PI) * 260, ZY, zoom);
        const sc = lerp(lerp(0.36, 0.6, fk), 1.6, zoom), rot = lerp(-360, 14, eo(fk)) * (1 - zoom);
        const lens = prog(t, c2 - 0.1, 0.5);
        out += g(`<circle r="250" fill="#fffaf0" stroke="${C.blueUi}" stroke-width="16"/>`, { x: LNX, y: LNY, o: lens, s: lerp(0.8, 1, eo(lens)) });
        const gh = prog(t, c3 + 0.2, 0.5);
        if (gh > 0) out += g(`<path d="M ${-BW * 0.43} 0 L ${-BW * 0.16} ${BR0} Q 0 ${BR0 + 17} ${BW * 0.16} ${BR0} L ${BW * 0.43} 0" fill="none" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 10" stroke-linecap="round"/>` +
          text(0, BR0 * 0.5, '？', { size: 76, w: 900, fill: C.ochre }), { x: LNX, y: ZY + BH * 0.45 * 1.6 + 10, s: 0.75, o: gh * (0.75 + 0.25 * Math.sin(t * 5)) });
        out += g(lostTooth(1), { x: fx, y: fy, s: sc, r: rot });
        if (fk < 1) for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; out += sparkle(x0 + Math.cos(a) * 150 * fk, y0 - 30 + Math.sin(a) * 110 * fk, 20 * (1 - fk), 1 - fk); }
        out += tag(LNX + 100, ZY + BH * 0.45 * 1.6 + 14, 790, 1210, 'ねっこが ほとんど ない', win(t, c2 + 1.6, cueE(3) + 0.6, 0.3), { col: C.redUi, size: 40 });
        out += at('ねっこは どこへ？', t, c3 + 0.4, 1e9, C.ochre, 450, 46);
      }
      out += g(text(0, 0, 'ぽろっ', { size: 64, w: 900, fill: C.redUi }), { x: 760, y: 500, r: 6, o: win(t, tPop, tPop + 1.8, 0.2) });
      out += kidShow('S', t, 940, 1250, { s: 0.42, start: 0.3, n: 0, side: 'left', size: 40, end: c2 - 0.5 });
      return out;
    },
    // 2. 子どもの歯にも根っこ。そのすぐ下、あごの骨の中で、もうおとなの歯が育っている
    under(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const sO = prog(t, 0.1, 0.5), aO = prog(t, c1 - 0.1, 0.8), glow = win(t, c1, c1 + 3.2, 0.6);
      out += g(jawSec(t, { rl: BR0, ay: 250, adultO: aO, glow }), { x: QX, y: QY + (1 - eo(sO)) * 40, s: QS, o: sO });
      const [bx, by] = jq(-40, -90), [rx, ry] = jq(26, 120), [ax, ay] = jq(70, 320);
      out += tag(bx, by, 260, 470, 'こどもの は', prog(t, 0.6, 0.3));
      out += tag(rx, ry, 860, 560, 'ねっこ', prog(t, c0 + 1.6, 0.3), { col: C.redUi, size: 46 });
      out += tag(ax, ay, 820, 1170, 'おとなの は', prog(t, c1 + 1.0, 0.3), { col: TC.adultDk, size: 46 });
      if (t > c0 + 1.4 && t < c1) { const k = 0.5 + 0.5 * Math.sin((t - c0) * 6), [px, py] = jq(0, 100); out += `<ellipse cx="${px}" cy="${py}" rx="${108}" ry="${139}" fill="none" stroke="${C.redUi}" stroke-width="6" stroke-dasharray="14 10" opacity="${0.4 + 0.5 * k}"/>`; }
      out += kidShow('B', t, 130, 1250, { s: 0.38, start: c2 - 0.9, n: 0, side: 'right', size: 38 });
      return out;
    },
    // 3. おとなの歯が上へ動いてくると、子どもの歯の根っこが少しずつとけて短くなる
    melt(t) {
      const c0 = cue(0);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const k = eio(prog(t, c0 + 1.0, 5.8)), rl = lerp(BR0, 72, k), ay = rl + 60;
      out += g(jawSec(t, { rl, ay, arl: 50 * k, cells: 0 }), { x: QX, y: QY, s: QS });
      const up = win(t, c0 + 0.6, cueE(0) + 0.6, 0.4);
      if (up > 0) { const [ux, uy] = jq(-300, ay + 130), bob = Math.sin(t * 5) * 8; out += g(arrow2(ux, uy + 70 + bob, ux, uy - 50 + bob, TC.adultDk, 14) + text(ux, uy - 92 + bob, 'うえへ', { size: 42, w: 900, fill: TC.adultDk }), { o: up }); }
      const [tx, ty] = jq(0, rl + 12);
      if (k > 0.02 && k < 0.99) for (let i = 0; i < 12; i++) { const f = ((t * 0.55 + i / 12) % 1), a = i * 2.4; out += `<circle cx="${tx + Math.cos(a) * (20 + f * 70)}" cy="${ty + 8 + Math.abs(Math.sin(a)) * f * 50}" r="${6 * (1 - f)}" fill="${TC.root}" stroke="${C.ochre}" stroke-width="2" opacity="${1 - f}"/>`; }
      out += tag(tx + 14, ty - 20, 820, 620, 'ねっこが とけて みじかく', win(t, c0 + 2.6, 99, 0.3), { col: C.redUi, size: 40 });
      out += tag(...jq(-40, -90), 260, 470, 'こどもの は', 1);
      out += tag(...jq(-80, ay + 90), 300, 1170, 'おとなの は', 1, { col: TC.adultDk });
      return out;
    },
    // 4. 根っこがなくなると歯ぐきだけで止まっている → ぐらぐら → ぬけて、おとなの歯が出てくる
    wobble(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const tPop = c2 + 1.3;
      const k = eio(prog(t, 0.2, 3.6)), rl = lerp(72, 6, k);
      const wAmp = 3 * prog(t, c0 + 4.0, 1.0) + 8 * prog(t, c1 - 0.2, 0.6) + 5 * prog(t, c2, 1.0);
      const push = prog(t, c1 + 0.2, 0.5) * (1 - prog(t, c2 - 0.3, 0.4));
      const ph = (t - c1) * 6.5, brot = Math.sin(ph) * wAmp;
      const outK = prog(t, tPop, 0.12);
      const rise = eo(prog(t, tPop + 0.5, 2.6));
      const ay = lerp(rl + 60, -AH + 12, rise), arl = lerp(50, 60, k) + 160 * rise;
      out += g(jawSec(t, { rl, ay, arl, baby: 1 - outK, brot, gap: outK * (1 - prog(t, tPop + 1.2, 0.8)) }), { x: QX, y: QY, s: QS });
      if (push > 0) {
        const [qx, qy] = jq(-BW / 2 - 14 + Math.sin(ph) * 16, -78);
        out += g(`<path d="M -420 -46 L -60 -46 Q 0 -44 0 0 Q 0 44 -60 46 L -420 46 Z" fill="${TC.tongue}" stroke="${TC.tongueDk}" stroke-width="5"/><path d="M -400 0 L -90 0" stroke="${TC.tongueDk}" stroke-width="5" stroke-linecap="round"/>`, { x: lerp(qx - 300, qx, eo(push)), y: qy, o: Math.min(1, push * 2) });
        out += g(text(0, 0, 'した', { size: 40, w: 900, fill: TC.tongueDk }), { x: 180, y: qy - 86, o: push });
      }
      const gO = win(t, c1 + 0.3, tPop, 0.3);
      if (gO > 0) {
        const [wx, wy] = jq(0, -80);
        out += g(`<path d="M ${wx + 96} ${wy - 50} q 26 46 0 92 M ${wx + 128} ${wy - 66} q 34 62 0 124" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round"/>`, { o: gO * (0.5 + 0.5 * Math.abs(Math.sin(ph))) });
        out += g(text(0, 0, 'ぐらぐら', { size: 70, w: 900, fill: C.ochre }), { x: 800 + Math.sin(ph) * 8, y: 470, r: Math.sin(ph) * 4, o: gO });
      }
      out += tag(...jq(-BW / 2 - 4, 30), 300, 470, 'はぐきだけで とまっている', win(t, c0 + 2.6, c1 + 0.2, 0.3), { col: TC.gumDk, size: 38 });
      out += tag(...jq(30, rl + 4), 800, 1170, 'ねっこが ほとんど ない', win(t, c0 + 1.6, c1 - 0.2, 0.3), { col: C.redUi, size: 38 });
      const fk = prog(t, tPop, 1.0);
      if (fk > 0) {
        const [x0, y0] = jq(0, -70), x1 = 260, y1 = 1130;
        const fx = lerp(x0, x1, eo(fk)), fy = lerp(y0, y1, fk * fk) - Math.sin(fk * Math.PI) * 240;
        out += g(lostTooth(1, 6), { x: fx, y: fy, s: QS * lerp(1, 0.7, fk), r: lerp(0, 380, eo(fk)) });
        out += g(text(0, 0, 'ぬけた は', { size: 38, w: 900, fill: C.muted }), { x: 260, y: 1240, o: prog(t, tPop + 1.1, 0.3) });
        out += g(text(0, 0, 'ぽろっ', { size: 70, w: 900, fill: C.redUi }), { x: 760, y: 480, r: 6, o: win(t, tPop, tPop + 1.6, 0.2) });
      }
      if (rise > 0.9) { const [sx, sy] = jq(0, -70); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t; out += sparkle(sx + Math.cos(a) * 190, sy + Math.sin(a) * 130, 16 + 8 * Math.sin(t * 6 + i), 0.9 * prog(t, tPop + 2.9, 0.4)); } }
      out += at('おとなの はが でてくる', t, tPop + 2.6, 1e9, TC.adultDk, 450, 44);
      out += kidShow('K', t, 930, 1250, { s: 0.5, start: c3 - 0.9, n: 0, side: 'left' });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(jawSec(t, { rl: 6, ay: -AH + 12, arl: 220, baby: 0 }), { x: QX, y: QY + 100, s: QS }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'したの おとなの はが くると', { size: 56, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ねっこが とける！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ぐらぐらの はは むりに ひっぱらないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
