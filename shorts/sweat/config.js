// あせ ショート：縦の画面（1080×1920）用に描いた場面。道具（子どもの顔のあせ・肌の断面・あせのしずく・熱の波・ゆげ・温度計）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });
// 肌の上のあせ（パネル）。dryOn: かわく
function panelV(id, CX, CY, PW, PH, t, dryOn, st) {
  const k = dryOn ? eio(prog(t, st + 0.6, 3.6)) : 0, SY = CY + 50;
  let p = `<clipPath id="${id}"><rect x="${CX - PW / 2}" y="${CY - PH / 2}" width="${PW}" height="${PH}" rx="36"/></clipPath><rect x="${CX - PW / 2}" y="${CY - PH / 2}" width="${PW}" height="${PH}" rx="36" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#${id})"><rect x="${CX - PW / 2}" y="${CY - PH / 2}" width="${PW}" height="${PH}" fill="#eef7fc"/>`;
  p += skinBlock(CX - PW / 2, CX + PW / 2, SY, 300);
  [-250, -60, 130].forEach((dx, i) => {
    const x = CX + dx, r = lerp(50, 15, clamp(k * 1.05 - i * 0.03));
    p += heatIn(x, SY + 90 + (i % 2) * 24, t + i, 0.95 * (1 - 0.7 * k), 70);
    if (dryOn) p += heatUp(x, SY + 60, SY - 150 - (i % 2) * 20, t + i * 0.7, prog(t, st + 0.6, 0.5) * (0.55 + 0.45 * Math.sin(t * 2 + i) ** 2)) + steam(x, SY - r * 0.8 - 8, t + i, prog(t, st + 0.6, 0.5) * 0.95, { h: 110, n: 2, sp: 50 });
    p += bead(x, SY, r);
  });
  p += '</g>' + thermo(CX + 330, SY + 70, 220, lerp(0.9, 0.42, k));
  return p;
}

window.SHORT = {
  words: ['汗', '熱くなりすぎない', 'かわく', '熱', 'ひんやり', '冷やせません', 'だいじ'],
  capMax: 11,
  override: {
    // 1. 暑い日に外で遊ぶと、おでこや背中に汗。シャツまでぬれる。汗はどうして出る？
    hook(t) {
      let out = skyRect('skh', 0, { w: W, h: 1920 });
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * 0.25, r0 = 110 + Math.sin(t * 3 + i) * 8, r1 = r0 + 40; out += `<line x1="${880 + Math.cos(a) * r0}" y1="${560 + Math.sin(a) * r0}" x2="${880 + Math.cos(a) * r1}" y2="${560 + Math.sin(a) * r1}" stroke="#fff3b8" stroke-width="12" stroke-linecap="round" opacity="0.9"/>`; }
      out += sunDisc(880, 560, 80, 0.12) + cloud(200 + t * 5, 520, 0.6);
      out += `<path d="M 0 1000 Q 300 960 540 990 T 1080 980 L 1080 1920 L 0 1920 Z" fill="#9ed694"/>` + tree(960, 1010, 1.1) + `<path d="M 0 1100 Q 360 1060 720 1100 T 1080 1090 L 1080 1920 L 0 1920 Z" fill="#7fc276"/>`;
      const BXk = 330, SXk = 720, KY = 1250, KS = 0.8;
      const sw = prog(t, cue(0) + 2.6, 1.2), wet = prog(t, cue(2) + 0.2, 1.0);
      out += kidShow('S', t, SXk, KY, { s: KS, start: 0.1, n: 1, bubble: false, eyes: sw > 0.5 ? 'closed' : null, mouth: sw > 0.5 ? 'open' : null });
      out += kidShow('B', t, BXk, KY, { s: KS, start: 0.3, n: 0, side: 'right', size: 40 });
      if (wet > 0) {
        out += `<g opacity="${0.42 * wet}"><ellipse cx="${BXk}" cy="${KY - 158 * KS}" rx="${34 * KS}" ry="${30 * KS}" fill="#8a2f24"/><ellipse cx="${BXk - 30 * KS}" cy="${KY - 128 * KS}" rx="${14 * KS}" ry="${12 * KS}" fill="#8a2f24"/><ellipse cx="${SXk}" cy="${KY - 214 * KS}" rx="${30 * KS}" ry="${34 * KS}" fill="#2c5a49"/><ellipse cx="${SXk + 34 * KS}" cy="${KY - 150 * KS}" rx="${14 * KS}" ry="${16 * KS}" fill="#2c5a49"/></g>`;
        out += tag(BXk - 20, KY - 150 * KS, 200, 760, 'シャツも びっしょり', prog(t, cue(2) + 0.9, 0.3), { col: SW.sweatDk, size: 40 });
      }
      out += kidSweat('B', BXk, KY, KS, t, sw) + kidSweat('S', SXk, KY, KS, t + 1.3, sw);
      out += lab(540, 470, 'おでこや せなかに あせ', win(t, cue(0) + 3.2, cue(2) + 0.4, 0.3), { col: SW.sweatDk, size: 44 });
      out += pop(text(0, 0, '？', { size: 200, w: 900, fill: '#fff', extra: `stroke="${SW.sweatDk}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.3, 540, 640);
      return out;
    },
    // 2. 汗は体が熱くなりすぎないように出る。肌の上の汗は、かわくときに体の熱を持っていく。プールから上がるとひんやり
    evap(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const BXk = 250, KY = 1250, KS = 0.85;
      const tE = cue(1) + 1.0, dry = prog(t, tE, 4.5), cool = eio(prog(t, tE + 0.8, 4.0));
      const hot = eo(prog(t, 0.2, 1.6)) * (1 - 0.75 * cool);
      const aO = 1 - prog(t, cue(2) - 0.3, 0.4);
      if (aO > 0) {
        let a = `<circle cx="${BXk}" cy="${KY - 220}" r="${240 + Math.sin(t * 3) * 10}" fill="${SW.heat}" opacity="${0.42 * hot}" filter="url(#glow)"/>`;
        a += kidShow('B', t, BXk, KY, { s: KS, start: 0, n: 0, bubble: false, eyes: cool > 0.6 ? 'smile' : (hot > 0.5 ? 'closed' : null), mouth: cool > 0.6 ? 'smile' : 'open' });
        a += kidSweat('B', BXk, KY, KS, t, prog(t, cue(0) + 1.2, 1.0) * (1 - 0.6 * dry));
        const thO = 1 - prog(t, cue(1) - 0.2, 0.4);
        a += g(thermo(520, 1200, 260, lerp(lerp(0.5, 0.92, eo(prog(t, 0.2, 2.2))), 0.45, cool)) + lab(520, 870, 'あつい！', prog(t, 1.2, 0.3), { col: SW.heatDk, size: 38 }), { o: thO });
        a += lab(540, 470, 'あつく なりすぎない ように', win(t, cue(0) + 1.4, cue(1) - 0.2, 0.3), { col: SW.sweatDk, size: 44 });
        a += pop(drop(0, 0, 60), t, cue(0) + 1.6, 800, 660, { end: cue(1) - 0.2 }) + g(ctext(800, 780, 'あせが でる', { size: 46, w: 900, fill: SW.sweatDk }), { o: win(t, cue(0) + 2.0, cue(1) - 0.2, 0.3) });
        const zO = prog(t, cue(1) - 0.2, 0.4);
        if (zO > 0) {
          const ZX = 760, ZY = 760, ZR = 280, SY = ZY + 90;
          let z = `<clipPath id="evz2"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="#eef7fc" filter="url(#shadow)"/><g clip-path="url(#evz2)">`;
          z += skinBlock(ZX - ZR, ZX + ZR, SY, 400);
          const hk = prog(t, tE, 0.6);
          [-160, 0, 160].forEach((dx, i) => {
            const x = ZX + dx, r = lerp(54, 18, eio(clamp(dry * 1.05 - i * 0.03)));
            z += heatIn(x, SY + 140 + (i % 2) * 36, t + i, 0.9 * (1 - 0.6 * cool), 72);
            z += heatUp(x, SY + 90, SY - 220 - (i % 2) * 30, t + i * 0.7, hk * (0.55 + 0.45 * Math.sin(t * 2 + i) ** 2));
            z += steam(x, SY - r * 0.8 - 8, t + i, hk * 0.95, { h: 150, n: 2, sp: 54 });
            z += bead(x, SY, r);
          });
          z += `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ink}" stroke-width="10"/>`;
          z += tag(ZX - 200, SY - 30, 330, 560, 'あせ', prog(t, cue(1) + 0.3, 0.3), { col: SW.sweatDk, size: 42 });
          z += tag(ZX + 34, SY + 120, 860, 1100, 'からだの ねつ', prog(t, tE + 0.5, 0.3), { col: SW.heatDk, size: 42 });
          out += g(a, { o: aO }) + g(z, { o: zO * aO });
          out += lab(540, 1180, 'かわく ときに、ねつを もって いく', prog(t, tE + 2.0, 0.4) * aO, { col: SW.heatDk, size: 40 });
        } else out += g(a, { o: aO });
      }
      const pO = prog(t, cue(2) - 0.1, 0.4);
      if (pO > 0) {
        const PX = 540, PY = 800, PW = 900, PH = 680;
        let p = `<clipPath id="evp2"><rect x="${PX - PW / 2}" y="${PY - PH / 2}" width="${PW}" height="${PH}" rx="36"/></clipPath><rect x="${PX - PW / 2}" y="${PY - PH / 2}" width="${PW}" height="${PH}" rx="36" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#evp2)">`;
        p += `<rect x="${PX - PW / 2}" y="${PY - PH / 2}" width="${PW}" height="${PH}" fill="#cfeaf8"/>` + sunDisc(PX - 320, PY - 250, 44, 0.1, { glow: 0.6 });
        p += `<rect x="${PX - PW / 2}" y="${PY + 180}" width="${PW}" height="200" fill="#e9dcc3"/><rect x="${PX - PW / 2}" y="${PY + 90}" width="${PW * 0.45}" height="300" fill="#4fb0e4"/>`;
        for (let j = 0; j < 3; j++) p += `<path d="M ${PX - PW / 2 + 20 + j * 120} ${PY + 146 + j * 44} q 30 ${-18 + Math.sin(t * 2 + j) * 5} 60 0 t 60 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
        p += `<path d="M ${PX - 80} ${PY + 230} L ${PX - 80} ${PY + 10} Q ${PX - 80} ${PY - 30} ${PX - 44} ${PY - 30} M ${PX - 10} ${PY + 230} L ${PX - 10} ${PY + 10} Q ${PX - 10} ${PY - 30} ${PX + 26} ${PY - 30} M ${PX - 80} ${PY + 80} L ${PX - 10} ${PY + 80} M ${PX - 80} ${PY + 150} L ${PX - 10} ${PY + 150}" fill="none" stroke="#9aa7b3" stroke-width="12" stroke-linecap="round"/>`;
        p += '</g>';
        out += g(p, { o: pO });
        const SXk = PX + 230, SYk = PY + 290, SS = 0.74;
        out += kidShow('S', t, SXk, SYk, { s: SS, start: cue(2) + 0.1, n: 1, enter: 'pop', bubble: false, eyes: 'smile', mouth: 'open' });
        const wk = prog(t, cue(2) + 0.6, 0.5);
        out += kidSweat('S', SXk, SYk, SS, t, wk) + [[-70, -150, 0], [72, -120, 0.4], [-52, -60, 0.7]].map(([dx, dy, ph]) => { const f = (t * 0.45 + ph) % 1; return drop(SXk + dx, SYk + dy + f * 60, 11, wk * (1 - f)); }).join('');
        out += coolMarks(SXk, SYk - 250, t, prog(t, cue(2) + 1.4, 0.4), 0.9);
        out += lab(PX - 200, PY - 120, 'ひんやり', prog(t, cue(2) + 1.6, 0.3), { col: SW.coldDk, size: 50 });
        out += lab(PX, PY - PH / 2 + 2, 'プールから あがると…', prog(t, cue(2) + 0.2, 0.3), { col: SW.coldDk, size: 42 });
      }
      return out;
    },
    // 3. 汗は出るだけでは体を冷やせない。かわくことが だいじ
    only(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const PW = 860, PH = 330, emph = prog(t, cue(1) + 0.2, 0.5);
      let L = panelV('onl2', 520, 690, PW, PH, t, false, 0);
      L += lab(520, 690 - PH / 2 + 2, 'あせが でた だけ', 1, { col: SW.sweatDk, size: 40 }) + lab(190, 610, 'ひえない', prog(t, cue(0) + 2.2, 0.3), { col: SW.heatDk, size: 40 });
      out += g(L, { o: prog(t, 0.2, 0.4) * (1 - 0.5 * emph) });
      const st = cue(0) + 1.2;
      let R = panelV('onr2', 520, 1080, PW, PH, t, true, st);
      R += lab(520, 1080 - PH / 2 + 2, 'あせが かわく', 1, { col: SW.coldDk, size: 40 }) + lab(190, 1000, 'ひんやり', prog(t, st + 3.0, 0.3), { col: SW.coldDk, size: 40 });
      R += coolMarks(400, 1020, t, prog(t, st + 3.2, 0.4) * 0.9, 0.6);
      if (emph > 0) R += `<rect x="${520 - PW / 2 - 12}" y="${1080 - PH / 2 - 12}" width="${PW + 24}" height="${PH + 24}" rx="46" fill="none" stroke="${C.ochre}" stroke-width="10" opacity="${emph}"/>`;
      out += g(R, { o: prog(t, 0.5, 0.4) });
      out += at('かわく ことが だいじ', t, cue(1) + 0.3, 1e9, SW.coldDk, 440, 46);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + panelV('ono', 520, 900, 860, 360, t, true, -10) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'あせは かわく ときに', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'からだを ひやす！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('あつい ひは みずを こまめに のもう', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
