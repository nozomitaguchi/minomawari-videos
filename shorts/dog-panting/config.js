// いぬのハアハア ショート：縦の画面（1080×1920）用。道具（いぬ dogPic・頭を切った絵 headCut・肉球 pawPic・水のけむり vapor・ハッ puffs）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const PARK = id => skyRect(id, 0, { w: W, h: 1920 }) + `<path d="M 0 1010 Q 300 960 600 1000 T 1080 990 L 1080 1920 L 0 1920 Z" fill="${DG.grass}"/><path d="M 0 1110 Q 380 1060 720 1110 T 1080 1100 L 1080 1920 L 0 1920 Z" fill="${DG.grassD}"/>`;
const HAA = (x, y, size, o, r) => g(text(0, 0, 'ハア', { size, w: 900, fill: DG.outAir, extra: `stroke="#fff" stroke-width="12" paint-order="stroke"` }), { x, y, o, r });

window.SHORT = {
  words: ['舌をだらんと', 'ハアハア', '速い息', '体じゅうに汗', '肉球だけ', 'ぬれたところ', 'まわりの熱を持っていきます', 'ひんやり', '外へすてている'],
  override: {
    // 1. 走ってきた犬が、舌を出してハアハア
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = PARK('pkv') + sunDisc(880, 520, 64, 0) + cloud(250, 560, 0.6) + tree(110, 1020, 1.0);
      const DX = 470, DY = 1170, DS = 1.25, rk = eo(prog(t, 0.2, 3.0)), going = 1 - prog(t, 2.8, 0.5), pant = lerp(0.35, 1, prog(t, 3.0, 1.0));
      const x = lerp(-420, DX, rk);
      out += g(dogPic(t, { pant, walk: going, run: 1 }), { x, y: DY, s: DS });
      const MX = x + DOG_MOUTH[0] * DS, MY = DY + DOG_MOUTH[1] * DS;
      out += tag(x + (134 + 90) * DS, DY + (-216 + 56) * DS, 640, 640, 'したを だらーん', win(t, cueF(0, 0.62), c1 - 0.2, 0.3), { size: 46, col: DG.tongueD });
      const hO = prog(t, c1, 0.4) * (1 - prog(t, cueE(3) + 0.4, 0.3));
      out += puffs(MX + 10, MY + 20, t, hO, 1.25);
      out += HAA(900, 820 + Math.sin(t * 10) * 6, 60, hO, -6) + HAA(960, 700 + Math.sin(t * 10 + 1) * 6, 50, hO * prog(t, c1 + 0.4, 0.3), 8);
      out += kidShow('S', t, 150, 1250, { s: 0.45, start: c1 + 0.6, n: 0, side: 'right', size: 42, look: [8, 0] });
      out += pop(bigQ(170), t, c3 + 0.5, 700, 560);
      return out;
    },
    // 2. 人は体じゅうに汗、犬はほぼ肉球だけ
    sweat(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = BG('#fff9ee', '#fbefd6');
      out += g(sunDisc(110, 520, 44, 0, { glow: 0.6 }), { o: prog(t, 0.2, 0.5) });
      const HX = 250, HY = 890, HS = 0.62;
      out += kidShow('S', t, HX, HY, { s: HS, start: 0.1, n: 0, bubble: false, pose: 'stand', mouth: 'o', look: [6, 0] });
      const sw = prog(t, c0 + 0.9, 0.6);
      if (sw > 0) [[-128, -400, 0], [126, -372, 0.4], [-92, -236, 0.2], [92, -222, 0.7], [-8, -176, 0.5], [-30, -78, 0.1], [30, -64, 0.8], [-136, -300, 0.6], [134, -292, 0.3]].forEach(([x, y, p]) => { const f = frac(t * 0.45 + p); out += dropW(HX + x * HS, HY + y * HS + f * 30, 10, sw * Math.sin(f * Math.PI)); });
      out += pop(badge('ひとは からだじゅうに あせ', { fill: DG.waterD, size: 46, pad: 36 }), t, c0 + 1.0, 540, 470, { end: cueF(1, 0.45) });
      const DX = 640, DY = 890, DS = 0.85;
      out += g(dogPic(t, { pant: 0.7 }), { x: DX, y: DY, s: DS, o: prog(t, 0.3, 0.5) });
      // 肉球のアップ
      const zO = prog(t, c1 + 0.2, 0.4);
      if (zO > 0) {
        const ZX = 290, ZY = 1080, ZR = 140, px = DX + 64 * DS, py = DY - 8;
        let z = `<line x1="${px - ZX}" y1="${py - ZY}" x2="${ZR * 0.7}" y2="${-ZR * 0.72}" stroke="${DG.line}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/><circle cx="${px - ZX}" cy="${py - ZY}" r="24" fill="none" stroke="${C.ochre}" stroke-width="7"/>`;
        z += `<circle r="${ZR}" fill="#fff" filter="url(#shadow)"/><clipPath id="pzcv"><circle r="${ZR}"/></clipPath><g clip-path="url(#pzcv)">${g(pawPic(t, prog(t, cueF(1, 0.55), 0.6)), { s: 0.84, y: 6 })}</g><circle r="${ZR}" fill="none" stroke="${C.ochre}" stroke-width="10"/>`;
        out += g(z, { x: ZX, y: ZY, o: zO, s: lerp(0.9, 1, eo(zO)) });
        out += pop(badge('いぬは ほぼ にくきゅうだけ', { fill: DG.pad, size: 46, pad: 36 }), t, cueF(1, 0.5), 540, 470);
      }
      out += kidShow('B', t, 960, 1260, { s: 0.5, start: c1 + 1.0, n: 1, side: 'left', size: 40, look: [-8, -6] });
      return out;
    },
    // 3. 口と鼻の中のぬれたところ。水はかわくとき、まわりの熱を持っていく
    evap(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#fff9ee', '#fbefd6');
      const HX = 40, HY = 450, HS = 1.12, X = x => HX + x * HC * HS, Y = y => HY + y * HC * HS;
      const wet = prog(t, c0 + 0.6, 0.8), vp = prog(t, c3 + 0.3, 0.6);
      const hO = 1 - win(t, c1 - 0.1, c3 - 0.1, 0.35);
      if (hO > 0) {
        out += g(headCut(t, { wet, vap: vp, heat: vp }), { x: HX, y: HY, s: HS, o: hO });
        out += g(tag(X(214), Y(72), 780, 440, 'はなの おく', wet * prog(t, cueF(0, 0.45), 0.3) * (1 - vp), { size: 44, col: DG.waterD }) +
          tag(X(200), Y(116), 360, 1110, 'くちの なか・した', wet * prog(t, cueF(0, 0.6), 0.3), { size: 44, col: DG.waterD }), { o: hO });
        out += pop(badge('ぬれて いる ところ', { fill: DG.waterD, size: 48, pad: 38 }), t, cueF(0, 0.75), 700, 1200, { end: c1 - 0.2 });
      }
      // ぬれたものが かわくとき
      const CX = 540, CY = 800;
      const aO = win(t, c1 - 0.1, c2 - 0.2, 0.35);
      if (aO > 0) {
        let c = card(900, 600);
        c += `<rect x="-320" y="70" width="640" height="160" rx="24" fill="#f6c9a0" stroke="#d9a070" stroke-width="5"/>` + text(0, 186, 'あたたかい もの', { size: 38, w: 900, fill: '#a8642a' });
        c += `<path d="M -320 70 q 53 -34 107 0 t 107 0 t 107 0 t 107 0 t 107 0 t 107 0 L 320 94 L -320 94 Z" fill="${DG.water}" opacity="0.85"/>`;
        for (let i = 0; i < 6; i++) c += heatDot(-260 + i * 104, 132 + Math.sin(t * 3 + i) * 5, 13, 1 - prog(t, c1 + 1.2 + i * 0.5, 0.6) * 0.75);
        c += vapor(0, 40, t, { n: 5, gap: 120, h: 96, rise: 120, o: prog(t, c1 + 0.8, 0.6), heat: 1, w: 9 });
        c += text(0, -236, 'みずが かわく とき', { size: 50, w: 900, fill: DG.waterD }) + g(text(0, -170, 'まわりの ねつを もって いく', { size: 50, w: 900, fill: '#c9661a' }), { o: prog(t, cueF(1, 0.5), 0.4) });
        out += g(c, { x: CX, y: CY, o: aO, s: lerp(0.95, 1, eo(prog(t, c1 - 0.1, 0.4))) });
      }
      // プールから上がると ひんやり
      const bO = win(t, c2 - 0.1, c3 - 0.1, 0.35);
      if (bO > 0) {
        let c = card(900, 600) + `<clipPath id="plcv"><rect x="-450" y="-300" width="900" height="600" rx="28"/></clipPath><g clip-path="url(#plcv)"><rect x="-450" y="-300" width="900" height="600" fill="#eaf6fb"/>`;
        c += `<rect x="-450" y="170" width="900" height="130" fill="#e9dcc3"/><rect x="-450" y="110" width="380" height="190" fill="${DG.water}"/><path d="M -450 110 q 28 -18 55 0 t 55 0 t 55 0 t 55 0 t 55 0 t 55 0 t 55 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" transform="translate(${F1(Math.sin(t * 2) * 8)} 0)"/>`;
        c += `<path d="M -120 70 V 210 M -80 70 V 210 M -120 110 H -80 M -120 150 H -80" stroke="#9aa3a8" stroke-width="9" stroke-linecap="round" fill="none"/></g>`;
        c += text(0, -236, 'プールから あがると…', { size: 48, w: 900 });
        out += g(c, { x: CX, y: CY, o: bO });
        const KX = CX + 190, KY = CY + 220;
        out += g(kidShow('B', t, KX, KY, { s: 0.6, start: c2, n: 1, bubble: false, pose: 'shrug', mouth: 'o', eyes: 'wide' }), { o: bO });
        [[-44, -210, 0], [40, -190, 0.5], [-56, -120, 0.3], [56, -100, 0.8]].forEach(([x, y, p]) => { const f = frac(t * 0.6 + p); out += dropW(KX + x, KY + y + f * 40, 10, bO * Math.sin(f * Math.PI)); });
        out += vapor(KX, KY - 290, t, { n: 2, gap: 150, h: 70, rise: 60, o: bO * prog(t, c2 + 0.8, 0.5), heat: 1 });
        out += pop(badge('ひんやり！', { fill: DG.waterD, size: 54, pad: 40 }), t, cueF(2, 0.5), CX - 200, CY - 60, { end: c3 - 0.2 });
      }
      // 犬は 口と鼻の中の水を かわかして、熱を外へ
      out += pop(badge('みずが かわいて ねつを すてる', { fill: '#c9661a', size: 48, pad: 38 }), t, cueF(3, 0.5), 540, 1215);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f3fb', '#d3e9f6');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('くちと はなの なかの', 70), { x: 540, y: 600, o: prog(t, 0.3, 0.3) });
    out += g(BIG('みずを かわかして', 84, DG.waterD), { x: 540, y: 720, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('ねつを すてる！', 96, '#c9661a'), { x: 540, y: 850, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(g(dogPic(t, { pant: 1 }), { x: -60, y: 130, s: 0.7 }) + puffs(-60 + DOG_MOUTH[0] * 0.7 + 6, 130 + DOG_MOUTH[1] * 0.7 + 12, t, 1, 0.7), t, 1.0, 540, 950);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1200);
    return out;
  },
};
})();
