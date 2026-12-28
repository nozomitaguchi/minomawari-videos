// とうもろこしの ヒゲ ショート：縦の画面（1080×1920）用に描いた場面。道具（実・ヒゲの道すじ・皮・株・花粉）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const fieldV = () => `<rect width="${W}" height="1920" fill="${CN.sky}"/>` + cloud(200, 580, 0.7) + cloud(860, 640, 0.6) + `<path d="M 0 1150 Q 270 1110 540 1145 T 1080 1130 L 1080 1920 L 0 1920 Z" fill="#9ccf7c"/><path d="M 0 1230 Q 340 1200 680 1235 T 1080 1225 L 1080 1920 L 0 1920 Z" fill="${CN.soil}"/>`;
// ヒゲの中（大きくしたところ）の道すじ
const VT = { p0: [330, 900], p1: [640, 600], p2: [980, 780], u0: 0.74 };
const vbez = u => { const a = 1 - u; return [a * a * VT.p0[0] + 2 * a * u * VT.p1[0] + u * u * VT.p2[0], a * a * VT.p0[1] + 2 * a * u * VT.p1[1] + u * u * VT.p2[1]]; };

window.SHORT = {
  words: ['ヒゲ', '何のため', 'つぶ1つ', '1本ずつ', 'おばな', 'めばな', 'めしべ', '花粉', '細いくだ', '24時間以内', 'つぶが育ち'],
  capMax: 11,
  override: {
    // 1. とうもろこしの先から出ている、ふさふさのヒゲ → 何のため？
    hook(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = fieldV();
      out += g(earH({ outLen: 300 }) + huskLeaves(0.12), { x: 420, y: 850 + Math.sin(t * 1.2) * 6, s: 0.72, r: -6 });
      out += tag(880, 900, 800, 1090, 'ふさふさの ヒゲ', win(t, c0 + 0.8, c1 + 0.3, 0.3), CN.silkOld);
      out += head('さきから でている ヒゲ', t, c0 + 0.3, c1 - 0.1, CN.silkOld, 46);
      out += head('ヒゲは なんの ため？', t, c1 + 0.2, 1e9, C.redUi, 50);
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` }), t, cueF(1, 0.4), 250, 620);
      return out;
    },
    // 2. ヒゲを1本だけ根元までたどると、つぶ1つにつながっている → つぶになるもとから1本ずつのびている
    one(t) {
      const c0 = cue(0), c1 = cue(1), EX = 420, EY = 830, ES = 0.72;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const P = p => [EX + p[0] * ES, EY + p[1] * ES];
      const re = c1 + 0.3, sk = (i, j) => t < re ? 1 : prog(t, re + 0.3 + (i * EM + j) * 0.055, 1.2);
      if (t < re + 0.2) out += g(earH({ silkCol: () => CN.silkNew, outLen: 300 }), { x: EX, y: EY, s: ES });
      if (t >= re - 0.3) out += g(earH({ silk: sk, outLen: 300 }), { x: EX, y: EY, s: ES, o: prog(t, re - 0.3, 0.5) });
      const pts = silkPts(ONE_HI[0], ONE_HI[1], 300), tr = eio(prog(t, c0 + 0.8, 3.4)), hiO = 1 - prog(t, re - 0.3, 0.5);
      if (hiO > 0) {
        out += g(`<path d="${ptsD(pts)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${-(1 - tr)}" fill="none" stroke="${C.red}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`, { x: EX, y: EY, s: ES, o: hiO });
        const kp = P(pts[0]), kk = prog(t, c0 + 4.2, 0.4);
        out += g(`<circle r="38" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: kp[0], y: kp[1], o: kk * hiO, s: Math.max(back(kk), 0.001) });
        out += pop(badge('この つぶ 1つ', { fill: C.red, size: 42 }), t, c0 + 4.4, kp[0] - 20, EY - 220, { end: re - 0.3 });
        const ep = P(pts[pts.length - 1]);
        out += pop(badge('ヒゲ 1ぽん', { fill: CN.silkOld, size: 42 }), t, c0 + 0.6, ep[0] - 110, ep[1] + 130, { end: re - 0.3 });
      }
      out += head('ヒゲを 1ぽん たどると…', t, c0 + 0.3, c0 + 4.2, CN.silkOld, 46);
      out += head('つぶ 1つに つながっている', t, c0 + 4.3, c1 - 0.1, C.red, 46);
      out += head('つぶの もとから 1ぽんずつ のびる', t, c1 + 0.4, 1e9, C.accent, 42);
      return out;
    },
    // 3. てっぺんのふさが おばな、茎の中ほどの ほが めばな → ヒゲは めばなの「めしべ」。花粉を受けとるところ
    plant(t) {
      const c0 = cue(0), c1 = cue(1), PX = 290, PY = 1230, PS = 1.05;
      let out = fieldV();
      out += g(cornPlant(t, { s: PS }), { x: PX, y: PY });
      const ta = tasselAt(PX, PY, PS), si = silkAt(PX, PY, PS);
      out += tag(ta[0] + 40, ta[1] + 40, 700, 590, 'おばな', win(t, c0 + 0.3, c1 - 0.1, 0.3), '#b08a1e', 50);
      out += tag(si[0] - 34, si[1] + 66, 760, 900, 'めばな', win(t, cueF(0, 0.45), c1 - 0.1, 0.3), CN.huskD, 50);
      const zk = prog(t, c1 + 0.1, 0.5);
      if (zk > 0) {
        const ZX = 770, ZY = 850, ZR = 250;
        let z = `<circle r="${ZR}" fill="#f6fbef" stroke="${C.blueUi}" stroke-width="14"/><clipPath id="vzc"><circle r="${ZR - 8}"/></clipPath><g clip-path="url(#vzc)"><g transform="translate(-270 50) scale(0.74)">${earH({ outLen: 330, sw: 5, silkCol: () => CN.silk })}${huskLeaves(0.16)}</g></g>`;
        out += g(`<line x1="${si[0]}" y1="${si[1]}" x2="${ZX - ZR + 20}" y2="${ZY}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: zk });
        out += g(z, { x: ZX, y: ZY, o: zk, s: lerp(0.9, 1, eo(zk)) });
        out += pop(badge('かふんを うけとる ところ', { fill: C.blueUi, size: 42 }), t, cueF(1, 0.5), 720, 1170);
      }
      out += head('てっぺんが おばな、なかほどが めばな', t, c0 + 0.3, c1 - 0.1, C.accent, 40);
      out += head('ヒゲ ＝ めばなの「めしべ」', t, c1 + 0.3, 1e9, CN.silkOld, 46);
      return out;
    },
    // 4. ヒゲに花粉がつくと数分で芽を出す → ヒゲの中に細いくだ → 24時間以内に つぶのもとに とどく → つぶが育ちはじめる
    tube(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="#f3f7e9"/>`;
      out += `<path d="M 0 620 L 180 620 Q 290 660 290 900 Q 290 1140 180 1180 L 0 1180 Z" fill="${CN.cob}" stroke="#d8c47a" stroke-width="8"/>`;
      [[130, 720], [130, 1080]].forEach(([x, y]) => { out += `<circle cx="${x}" cy="${y}" r="50" fill="${CN.moto}" stroke="${CN.motoD}" stroke-width="6"/>`; });
      const gk = eo(prog(t, c3 + 0.3, 2.0)), R = lerp(66, 104, gk);
      const d = `M ${VT.p0.join(' ')} Q ${VT.p1.join(' ')} ${VT.p2.join(' ')}`;
      out += `<path d="${d} L 1200 900" fill="none" stroke="${CN.silk}" stroke-width="86" stroke-linecap="round"/><path d="${d} L 1200 900" fill="none" stroke="#f4e6ae" stroke-width="66" stroke-linecap="round"/>`;
      out += pop(badge('ヒゲ（おおきく した ところ）', { fill: CN.silkOld, size: 38 }), t, 0.3, 720, 1000);
      const land = vbez(VT.u0), lp = [land[0], land[1] - 62];
      const fk = eo(prog(t, c0 + 0.2, 1.2));
      const px = lerp(980, lp[0], fk), py = lerp(520, lp[1], fk) - Math.sin(fk * Math.PI) * 30;
      const sprout = prog(t, cueF(0, 0.55), 0.8);
      const k1 = eio(prog(t, c1 + 0.3, cueE(1) - c1)) * 0.55, k2 = eio(prog(t, c2 + 0.2, cueE(2) - c2 - 0.6)) * 0.45, reach = k1 + k2;
      if (sprout > 0) {
        const pts = [[lp[0], lp[1] + 20], [lerp(lp[0], land[0], sprout), lerp(lp[1] + 20, land[1], sprout)]];
        if (reach > 0) for (let q = 1; q <= 40; q++) pts.push(vbez(VT.u0 * (1 - reach * q / 40)));
        out += `<path d="${ptsD(pts)}" fill="none" stroke="#e8792a" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
        const tip = pts[pts.length - 1];
        out += `<circle cx="${tip[0]}" cy="${tip[1]}" r="13" fill="#ffb060" stroke="#e8792a" stroke-width="5"/>`;
      }
      const KX = VT.p0[0] - 40, KY = VT.p0[1];
      out += `<circle cx="${KX}" cy="${KY}" r="${R}" fill="${mix(CN.moto, CN.k, gk)}" stroke="${mix(CN.motoD, CN.kd, gk)}" stroke-width="8"/>`;
      if (gk > 0.3) out += `<ellipse cx="${KX - 30}" cy="${KY - 38}" rx="${R * 0.22}" ry="${R * 0.14}" fill="#fff" opacity="${0.6 * gk}"/>`;
      out += g(text(0, 0, gk > 0.5 ? 'つぶ' : 'つぶの もと', { size: 44, w: 900 }), { x: 300, y: 1222, o: prog(t, 0.4, 0.4) });
      out += pollenDot(px, py, 44, prog(t, c0, 0.3));
      out += g(text(0, 2, 'かふん', { size: 42, w: 900, fill: '#8a6a00' }), { x: px, y: py - 84, o: prog(t, c0 + 0.4, 0.3) * (1 - prog(t, c1 - 0.4, 0.3)) });
      if (gk > 0) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t, rr = R + 40 + Math.sin(t * 4 + i) * 10; out += `<circle cx="${KX + Math.cos(a) * rr}" cy="${KY + Math.sin(a) * rr}" r="9" fill="${C.yellow}" opacity="${gk * 0.9}"/>`; }
      out += head('かふんが つくと、すうふんで めを だす', t, c0 + 0.3, c1 - 0.1, '#c8602c', 40);
      out += head('ヒゲの なかに ほそい くだが のびる', t, c1 + 0.3, c2 - 0.1, '#c8602c', 40);
      out += head('24じかん いないに とどく', t, c2 + 0.3, c3 - 0.1, C.blueUi, 46);
      out += head('つぶが そだちはじめる', t, c3 + 0.3, 1e9, C.accent, 48);
      return out;
    },
  },
  outro(t) {
    let out = fieldV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('かふんを うけとって', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('つぶを そだてる ため！', 80, CN.silkOld), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(earH({ outLen: 300 }) + huskLeaves(0.25), { s: 0.36 }), t, 0.9, 480, 1080);
    return out;
  },
};
// 指し線つきの名前（バッジのまん中が bx, by）
function tag(x, y, bx, by, str, o, col, size = 44) { return o <= 0 ? '' : g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="10" fill="${C.ink}"/>` + g(badge(str, { fill: col, size }), { x: bx, y: by }), { o }); }
})();
