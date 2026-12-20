// アメンボ ショート：縦の画面（1080×1920）用に描いた場面。道具（池・アメンボ・水の表面・1円玉・葉っぱ・矢印）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const SW_ = 1080;
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });
const PADSV = [[150, 520, 60, 20], [930, 1180, 70, 200], [960, 560, 46, 110], [120, 1150, 50, 300]];
const HP = k => { const a = [1180, 420], b = [900, 380], c = [760, 760], d = [540, 700], u = 1 - k; return [u * u * u * a[0] + 3 * u * u * k * b[0] + 3 * u * k * k * c[0] + k * k * k * d[0], u * u * u * a[1] + 3 * u * u * k * b[1] + 3 * u * k * k * c[1] + k * k * k * d[1]]; };

window.SHORT = {
  words: ['アメンボ', 'へこんで', '表面張力', 'まく', '1円玉', '葉っぱ', 'ぽこっと', 'やぶれません', '押し返す', '小さくて軽い'],
  capMax: 11,
  override: {
    // 1. 池の水の上をすいすい。よく見ると脚の先の水がへこんでいる。どうして水の上を歩ける？
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${SW_}" height="1920" fill="${W.water}"/>`;
      for (let i = 0; i < 8; i++) { const x = rnd(i, 51) * 1080, y = 400 + rnd(i, 52) * 1500, w = 160 + rnd(i, 53) * 200; out += `<path d="M ${f1(x)} ${f1(y)} q ${f1(w / 4)} ${-14 + Math.sin(t * 1.2 + i) * 5} ${f1(w / 2)} 0 t ${f1(w / 2)} 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.45"/>`; }
      out += PADSV.map(([x, y, r, a]) => lilyPad(x, y, r, a)).join('');
      const zoom = eio(prog(t, c2 - 0.2, 0.8));
      const k = eio(prog(t, c0 + 0.2, 4.4)), kk = Math.min(k, 0.995), p = HP(kk), q = HP(kk + 0.005), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
      for (let i = 0; i < 7; i++) { const ki = (i + 1) / 8; if (k > ki && k < 1) { const pi = HP(ki), age = (k - ki) * 6; out += ripple(pi[0], pi[1], age); } }
      const stroke = k < 1 ? Math.sin(t * 7) : 0.4;
      out += g(striderTop({ mid: stroke * 0.8 }), { x: p[0], y: p[1], r: ang, s: 1.3, o: 1 - zoom });
      out += lab(540, 900, 'アメンボ', prog(t, cueF(0, 0.7), 0.3) * (1 - prog(t, c2 - 0.2, 0.3)), { size: 46 });
      const wO = prog(t, c2 - 0.1, 0.5);
      if (wO > 0) {
        const WX = 540, WY = 920, WR = 250, y0 = WY + 80, s = 1.0, dips = SIDE_FEET.map(x => [WX - 20 + x * s, 90, 20]);
        const pulse = 0.6 + 0.4 * Math.sin(t * 6), mk = prog(t, cueF(2, 0.45), 0.4);
        let w = waterSide(WX - WR - 10, WX + WR + 10, y0, dips, WY + WR + 10, { fill: W.deep });
        w += g(striderSide({ sink: 20 / s }), { x: WX - 20, y: y0, s });
        w += [0, 1, 2].map(i => `<ellipse cx="${f1(WX - 20 + SIDE_FEET[i] * s)}" cy="${y0 + 18}" rx="46" ry="26" fill="none" stroke="${W.hi}" stroke-width="9" opacity="${mk * pulse}"/>`).join('');
        out += g(`<clipPath id="hkw2"><circle cx="${WX}" cy="${WY}" r="${WR}"/></clipPath><circle cx="${WX}" cy="${WY}" r="${WR + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${WX}" cy="${WY}" r="${WR}" fill="${W.air}"/><g clip-path="url(#hkw2)">${w}</g><circle cx="${WX}" cy="${WY}" r="${WR}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o: wO });
        out += lab(WX, WY - WR - 40, 'よこから みると', wO * (1 - prog(t, c3 + 0.6, 0.3)), { size: 38 });
        out += lab(WX, 1220, 'みずが へこんで いる', mk * (1 - prog(t, c3 + 0.6, 0.3)), { size: 42, col: C.redUi });
        out += lab(WX, 1220, 'どうして しずまないの？', prog(t, c3 + 0.9, 0.3), { size: 42, col: C.redUi });
        out += pop(bigQ(130), t, c3 + 0.6, WX + 260, WY - 230);
      }
      out += kidShow('S', t, 110, 1250, { s: 0.36, start: 0.1, n: 0, side: 'right', size: 38, look: [8, -2] });
      return out;
    },
    // 2. 水の表面には、ぴんと張ったまくのようにはたらく力＝表面張力。1円玉や葉っぱも、そっとのせればうかぶ
    film(t) {
      const c0 = cue(0), c1 = cue(1), Y0 = 860;
      let out = `<rect width="${SW_}" height="1920" fill="${W.air}"/>`;
      const items = [[200, c1 + 0.3, 26, 300, coinSide(220), '1えんだま', -10], [540, cueF(1, 0.35), 10, 300, leafSide(), 'はっぱ', -2], [860, cueF(1, 0.65), 0, 0, '', 'アメンボ', 0]];
      const dips = [];
      items.forEach(([x, st, d, w]) => { const k = eo(prog(t, st + 0.5, 0.5)), wob = k >= 1 ? 0 : Math.sin(k * Math.PI * 3) * 4 * (1 - k); if (d) dips.push([x, w, (d + wob) * k]); });
      const sk = eo(prog(t, cueF(1, 0.65) + 0.5, 0.5)), sD = 16 * sk;
      SIDE_FEET.forEach(x => dips.push([860 + x * 0.75, 70, sD]));
      const glow = prog(t, 0.3, 0.6), pu = 0.6 + 0.4 * Math.sin(t * 5);
      out += waterSide(0, SW_, Y0, dips, 1920, { fill: W.deep, lw: 8 });
      out += `<rect x="0" y="${Y0 + 150}" width="${SW_}" height="${1920 - Y0 - 150}" fill="${W.deep2}" opacity="0.35"/>`;
      let d = ''; for (let x = 0; x <= SW_; x += 8) d += (d ? 'L' : 'M') + x + ' ' + f1(surfY(x, Y0, dips));
      out += `<path d="${d}" fill="none" stroke="${W.hi}" stroke-width="${f1(10 + 8 * pu)}" stroke-linecap="round" opacity="${0.55 * glow * (1 - prog(t, c1 - 0.2, 0.5) * 0.6)}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" opacity="${0.9 * glow}"/>`;
      const tn = win(t, c0 + 0.6, c1 + 0.2, 0.4);
      if (tn > 0) for (let i = 0; i < 3; i++) { const x = 180 + i * 360, sw = 8 * Math.sin(t * 5); out += g(arrow2(x - 30, Y0 - 44, x - 130 - sw, Y0 - 44, C.blueUi, 10) + arrow2(x + 30, Y0 - 44, x + 130 + sw, Y0 - 44, C.blueUi, 10), { o: tn }); }
      out += at('ひょうめんちょうりょく', t, cueF(0, 0.55), 1e9, C.blueUi, 450, 52);
      out += lab(540, 560, 'ぴんと はった まくの ように はたらく', prog(t, c0 + 0.6, 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { size: 36, col: C.blueUi });
      out += lab(540, Y0 + 110, 'みずの おもて', glow * (1 - prog(t, c1 - 0.2, 0.3)), { size: 42, col: C.blueUi });
      items.forEach(([x, st, dd, w, pic, name, off], i) => {
        const a = prog(t, st, 1.0); if (a <= 0) return;
        const k = eo(a), drop = (1 - k) * -150, o = Math.min(1, a * 4);
        if (i < 2) out += g(pic, { x, y: Y0 + (dips[i] ? dips[i][2] : 0) + off + drop - 6, o, s: 0.8 });
        else out += g(striderSide({ sink: sD / 0.75 }), { x, y: Y0 + drop, s: 0.75, o });
        out += lab(x, 700, name, prog(t, st + 0.8, 0.3), { size: 38 });
      });
      return out;
    },
    // 3. 脚がのると水は ぽこっとへこむ。でもやぶれない。もとの平らな形にもどろうとして、脚を押し返す。小さくて軽いので、この力だけでささえられる
    dimple(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), Y0 = 820, FX = 600;
      let out = `<rect width="${SW_}" height="1920" fill="${W.air}"/>`;
      const come = eo(prog(t, c0 + 0.3, 1.0)), push = eo(prog(t, c0 + 1.3, 1.2)), wob = Math.sin(t * 2.2) * 3 * push;
      const D = 78 * push + wob, lift = (1 - come) * -260;
      out += waterSide(0, SW_, Y0, [[FX, 560, D]], 1920, { fill: W.deep, lw: 10 });
      out += `<rect x="0" y="${Y0 + 170}" width="${SW_}" height="${1920 - Y0 - 170}" fill="${W.deep2}" opacity="0.35"/>`;
      const fl = prog(t, cueF(1, 0.4), 0.4);
      out += `<line x1="${FX - 420}" y1="${Y0}" x2="${FX + 420}" y2="${Y0}" stroke="#fff" stroke-width="7" stroke-dasharray="20 16" opacity="${0.95 * fl}"/>`;
      out += lab(200, Y0 - 60, 'もとの かたち', fl * (1 - prog(t, c3 - 0.2, 0.3)), { size: 36, col: C.blueUi });
      const fy = Y0 + D - 20 + lift;
      out += pline([[FX - 360, fy - 440], [FX - 220, fy - 130], [FX - 150, fy - 6], [FX + 150, fy]], 38, W.leg);
      out += pline([[FX - 354, fy - 444], [FX - 216, fy - 140], [FX - 146, fy - 16], [FX + 146, fy - 10]], 9, W.bodyL, 'opacity="0.6"');
      out += tag(FX - 280, fy - 260, 300, 470, 'アメンボの あし', prog(t, c0 + 0.6, 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { size: 40 });
      const pd = win(t, c0 + 1.2, c2 - 0.2, 0.3);
      if (pd > 0) out += g(downArrow(FX + 40, Y0 - 200 + Math.sin(t * 5) * 6, 100) + otext(FX + 140, Y0 - 140, 'おす', { size: 44, fill: C.red }), { o: pd });
      out += lab(800, Y0 + 210, 'ぽこっと へこむ', win(t, cueF(0, 0.7), c1 - 0.1, 0.3), { size: 42, col: C.blueUi });
      out += burst(780, 500, 'やぶれない！', t, c1 + 0.3, { col: C.accent, size: 52, end: c2 - 0.2 });
      const pu = prog(t, c2 + 0.2, 0.4);
      if (pu > 0) {
        const bob = Math.sin(t * 5) * 8;
        out += g([-150, 0, 150].map(dx => upArrow(FX + dx, Y0 + D + 160 - Math.abs(dx) * 0.22 + bob, 100 - Math.abs(dx) * 0.12, W.push, 18)).join(''), { o: pu });
        out += lab(540, 1180, 'おしかえす', pu, { size: 48, col: W.push });
      }
      const cO = prog(t, c3 + 0.2, 0.5);
      if (cO > 0) {
        let c = card(640, 400) + `<clipPath id="dmc2"><rect x="-290" y="-170" width="580" height="250" rx="20"/></clipPath><g clip-path="url(#dmc2)"><rect x="-290" y="-170" width="580" height="250" fill="${W.air}"/>` +
          waterSide(-300, 300, 10, SIDE_FEET.map(x => [x, 80, 13]), 90, { fill: W.deep, lw: 6, step: 4 }) + g(striderSide({ sink: 13 }), { x: 0, y: 10 }) +
          [0, 1, 2].map(i => upArrow(SIDE_FEET[i], 78 + Math.sin(t * 5 + i) * 4, 34, W.push, 9)).join('') + `</g>`;
        c += `<path d="M -84 -120 h 190 M -84 -134 v 28 M 106 -134 v 28" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" fill="none"/>` + text(10, -150, '1センチ ほど', { size: 30, w: 900 });
        c += text(0, 136, 'ちいさくて かるい', { size: 44, w: 900, fill: C.blueUi });
        out += g(c, { x: 540, y: 640, o: cO, s: lerp(0.94, 1, eo(cO)) });
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${SW_}" height="1920" fill="${W.air}"/>` + waterSide(0, SW_, 900, SIDE_FEET.map(x => [540 + x * 1.3, 100, 24]), 1920, { fill: W.deep }) + g(striderSide({ sink: 24 / 1.3 }), { x: 540, y: 900, s: 1.3 }) + `<rect width="${SW_}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'みずの おもてが あしを', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'おしかえす！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('みずべは おとなと いっしょに、きしから はなれて みてね', { fill: C.red, size: 26 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
