// ハチの巣 ショート：縦の画面（1080×1920）用に描いた場面。道具（部屋・ミツバチ・しきつめ・五角形）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff', ol = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="${ol}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const PAPERV = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const shapeD = (n, a, cx, cy, s = 1) => n === 3 ? polyD(polyPts(cx, cy + a * s * SQ3 / 12, a * s / SQ3, 3, -90)) : n === 4 ? polyD(polyPts(cx, cy, a * s / Math.SQRT2, 4, -45)) : hexD(cx, cy, a * s);

window.SHORT = {
  words: ['びっしり', '六角形', 'すき間', '三角', '四角', '六角', '3つだけ', '五角形', '壁の長さ', 'いちばん短く'],
  capMax: 11,
  override: {
    // 1. びっしり並んだ部屋。どれも六角形。丸でも四角でもなく？
    hook(t) {
      const c1 = cue(1), c3 = cue(3);
      const R = 92, X0 = -40, Y0 = -30;
      let out = `<rect width="${W}" height="1920" fill="${HC.waxDk}"/>` + comb(X0, Y0, R, 8, 15, HOOK_KIND);
      out += `<rect width="${W}" height="1920" fill="#000" opacity="0.12"/>`;
      out += beeAt(-160 + t * 70, 880 + Math.sin(t * 3) * 6, 1.1, t, 1, 0);
      out += beeAt(1200 - t * 60, 660 + Math.sin(t * 2.6 + 1) * 6, 1.0, t + 2, -1, 0);
      const [hx, hy] = cellAt(X0, Y0, R, 3, 9);
      const hk = prog(t, c1 + 0.2, 0.5);
      if (hk > 0) {
        out += `<path d="${hexD(hx, hy, R * 0.98)}" fill="none" stroke="#fff" stroke-width="16" stroke-linejoin="round" opacity="${hk}"/>`;
        polyPts(hx, hy, R * 1.0, 6).forEach(([x, y], i) => { out += pop(numDot(0, 0, i + 1, C.redUi, 32), t, c1 + 0.9 + i * 0.36, x, y); });
        out += pop(badge('ろっかくけい', { fill: C.redUi, size: 54, pad: 46 }), t, c1 + 3.0, 540, 450, { end: c3 + 0.2 });
      }
      const qk = prog(t, c3 + 0.2, 0.5);
      if (qk > 0) {
        let c = card(660, 300);
        c += `<circle cx="-220" cy="-14" r="78" fill="${HC.waxLt}" stroke="${HC.waxDk}" stroke-width="10"/><rect x="-78" y="-92" width="156" height="156" rx="6" fill="${HC.waxLt}" stroke="${HC.waxDk}" stroke-width="10"/>`;
        c += g(cross(-220, -14, 0.72), { o: prog(t, c3 + 1.0, 0.25) }) + g(cross(0, -14, 0.72), { o: prog(t, c3 + 1.8, 0.25) });
        c += text(225, -8, '？', { size: 180, w: 900, fill: C.ochre });
        c += text(-220, 112, 'まる', { size: 38, w: 900, fill: C.muted }) + text(0, 112, 'しかく', { size: 38, w: 900, fill: C.muted });
        out += g(c, { x: 540, y: 520, o: qk, s: lerp(0.9, 1, eo(qk)) });
      }
      out += kidShow('S', t, 190, 1250, { s: 0.5, start: cue(2) - 0.9, n: 0, look: [8, -6] });
      return out;
    },
    // 2. 丸は すき間。すき間なく並ぶのは 三角・四角・六角の3つだけ。五角形は すき間
    tile(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = PAPERV;
      const aO = 1 - prog(t, c1 - 0.6, 0.4);
      if (aO > 0) {
        const R = 80, X0 = 220, Y0 = 640, C7 = [], gk = prog(t, c0 + 3.6, 0.5);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) C7.push([X0 + (c + (r % 2) / 2) * 2 * R, Y0 + r * SQ3 * R]);
        let a = '';
        if (gk > 0) for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
          const A = [X0 + (c + (r % 2) / 2) * 2 * R, Y0 + r * SQ3 * R], Bn = [A[0] + 2 * R, A[1]], Dn = [A[0] - R, A[1] + SQ3 * R], En = [A[0] + R, A[1] + SQ3 * R];
          const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], tri = (p, q, w) => `<path d="${polyD([mid(p, q), mid(q, w), mid(p, w)])}" fill="${HC.gap}" opacity="${gk * (0.75 + 0.25 * Math.sin(t * 6))}"/>`;
          if (c < 4) a += tri(A, Bn, En);
          if (r % 2 ? c < 4 : c > 0) a += tri(A, Dn, En);
        }
        C7.forEach(([x, y], i) => { a += pop(`<circle r="${R - 3}" fill="${HC.wax}" stroke="${HC.waxDk}" stroke-width="7"/><circle r="${R * 0.62}" fill="${HC.hollow}" opacity="0.85"/>`, t, c0 + 0.3 + i * 0.13, x, y, { d: 0.4 }); });
        a += g(badge('まるい へやを ならべると…', { fill: HC.waxDk, size: 44, pad: 40 }), { x: 540, y: 450, o: prog(t, c0 + 0.6, 0.4) });
        a += pop(badge('すきま が できる', { fill: HC.gapDk, size: 52, pad: 44 }), t, c0 + 3.8, 540, 1150);
        out += g(a, { o: aO });
      }
      const bO = prog(t, c1 - 0.3, 0.5);
      if (bO > 0) {
        const up = eio(prog(t, c2 - 0.5, 0.7)), names = ['さんかく', 'しかく', 'ろっかく'], st = [c1 + 2.6, c1 + 4.2, c1 + 5.6];
        let b = '';
        [3, 4, 6].forEach((n, i) => {
          const x = lerp(540, 200 + i * 340, up), y = lerp(600 + i * 250, 520, up), s = lerp(0.58, 0.36, up);
          b += pop(g(tilePanel(n, 'tpv' + n) + okMark(190, -130, 1.1) + text(0, 222, names[i], { size: 60, w: 900, fill: HC.waxDk }), { s }), t, st[i] - 1.6 + i * 0.1, x, y);
        });
        b += g(pop(badge('すきまなく ならぶ かたちは 3つだけ', { fill: C.accent, size: 44, pad: 40 }), t, c1 + 6.4, 540, 440), { o: 1 - up });
        const pk = prog(t, c2 - 0.1, 0.5);
        if (pk > 0) {
          let p = `<rect x="-260" y="-170" width="520" height="340" rx="30" fill="#fff" filter="url(#shadow)"/>` + g(pentaGap(96, prog(t, c2 + 0.9, 0.4)), { y: 14 });
          p += ngMark(210, -118, 1.1) + text(-160, 118, 'ごかく', { size: 52, w: 900, fill: HC.gapDk });
          b += g(p, { x: 540, y: 900, o: pk, s: lerp(0.9, 1, eo(pk)) });
          b += tag(540, 856, 820, 1170, 'すきま', prog(t, c2 + 1.2, 0.4), { col: HC.gapDk, size: 50 });
        }
        out += g(b, { o: bO });
      }
      out += kidShow('K', t, 170, 1250, { s: 0.56, start: cue(3) - 0.9, n: 0 });
      return out;
    },
    // 3. 広さをそろえて 壁の長さくらべ：三角 約4.56／四角 4／六角 約3.72
    wall(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = PAPERV;
      const U = 150, SH = [[3, U * 1.5197, 4.56, 'やく 4.56'], [4, U, 4, '4'], [6, U * 0.6204, 3.72, 'やく 3.72']], COL = [C.blueUi, C.accent, C.redUi];
      const lit = i => t > c1 + [0.2, 2.6, 4.2][i];
      SH.forEach(([n, sd], i) => {
        out += pop(`<path d="${shapeD(n, sd, 0, 0)}" fill="${HC.honeyLt}" stroke="${lit(i) ? COL[i] : HC.waxDk}" stroke-width="${lit(i) ? 13 : 9}" stroke-linejoin="round"/>`, t, c0 + 0.3 + i * 0.35, 200 + i * 340, 620);
      });
      out += pop(badge('ひろさは おなじ', { fill: C.ochre, size: 48, pad: 44 }), t, c0 + 1.8, 540, 440, { end: c2 + 0.3 });
      const bO = prog(t, c1 - 0.3, 0.4);
      if (bO > 0) {
        let b = text(60, 800, 'かべの ながさ', { size: 42, w: 900, fill: C.muted, anchor: 'start' });
        const best = prog(t, c2 + 0.2, 0.5);
        SH.forEach(([n, sd, per, lab], i) => {
          const y = 880 + i * 110, k = eo(prog(t, c1 + [0.2, 2.6, 4.2][i], 1.3)), L = per * 130;
          b += `<path d="${shapeD(n, sd, 110, y, 0.3)}" fill="${HC.honeyLt}" stroke="${COL[i]}" stroke-width="6" stroke-linejoin="round"/>`;
          b += `<rect x="180" y="${y - 26}" width="${L * k}" height="52" rx="14" fill="${COL[i]}" opacity="${i < 2 ? 1 - best * 0.45 : 1}"/>`;
          b += g(text(180 + L + 22, y + 2, lab, { size: 50, w: 900, fill: COL[i], anchor: 'start' }), { o: prog(t, c1 + [0.2, 2.6, 4.2][i] + 1.0, 0.3) });
        });
        if (best > 0) {
          const L = 3.72 * 130, y = 880 + 2 * 110;
          b += `<rect x="172" y="${y - 34}" width="${L + 16}" height="68" rx="20" fill="none" stroke="${C.red}" stroke-width="7" opacity="${best}"/>`;
          b += pop(badge('いちばん みじかい！', { fill: C.red, size: 52, pad: 46 }), t, c2 + 0.6, 540, 440);
          b += pop(waxFlake(0, 0, 1.2, -8), t, c2 + 1.8, 105, 1215) + pop(honeyDrop(0, -6, 0.85), t, c2 + 1.9, 975, 1215);
          b += g(badge('ろうも はちみつも すくなくて すむ', { fill: C.accent, size: 40, pad: 36 }), { x: 540, y: 1215, o: prog(t, c2 + 2.0, 0.4) });
        }
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${HC.waxDk}"/>` + comb(-40, -30, 92, 8, 15, HOOK_KIND) + `<rect width="${W}" height="1920" fill="#000" opacity="0.35"/>`;
    out += beeAt(-160 + t * 160, 1080 + Math.sin(t * 3) * 10, 1.1, t, 1, -8, { fly: 1 });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('すきまなく ならんで', 76), { x: 540, y: 700, o: prog(t, 0.3, 0.3) });
    out += g(big('かべが すくなくて すむ！', 76, '#ffd21f'), { x: 540, y: 850, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
