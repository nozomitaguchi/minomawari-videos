// バナナ ショート：縦の画面（1080×1920）用に描いた場面。道具（バナナ・わぎり・バナナの かぶ・土の 中の くき・芽）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const fr = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });
const ground = (GY, t) => {
  let s = `<rect width="${W}" height="${GY}" fill="${BN.sky}"/>` + cloud(820 + t * 5, 470, 0.5, '#fff', 0.8);
  s += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${BN.soil}"/>`;
  for (let i = 0; i < 16; i++) s += `<ellipse cx="${(rnd(i, 21) * W).toFixed(0)}" cy="${(GY + 40 + rnd(i, 22) * 300).toFixed(0)}" rx="${(8 + rnd(i, 23) * 12).toFixed(0)}" ry="${(5 + rnd(i, 24) * 6).toFixed(0)}" fill="${BN.soilD}" opacity="0.45"/>`;
  return s + `<rect x="0" y="${GY - 10}" width="${W}" height="20" rx="10" fill="${BN.grassD}"/>`;
};

window.SHORT = {
  words: ['黒いつぶ', 'かたい種', '種のもと', '花粉', '実だけ', 'ほとんどできない', '子ども', 'きゅうが', '次のバナナ'],
  capMax: 11,
  override: {
    // 1. 輪切りにすると、まんなかに小さな黒いつぶ。でも、かたい種は見当たらない。次のバナナはどうやって育つ？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="#fdf3dc"/><rect y="1000" width="${W}" height="920" fill="${BN.table}"/><rect y="1000" width="${W}" height="12" fill="${BN.tableD}" opacity="0.5"/>`;
      out += `<ellipse cx="560" cy="1090" rx="460" ry="92" fill="#fff" filter="url(#shadow)"/><ellipse cx="560" cy="1084" rx="370" ry="66" fill="none" stroke="#e6e2d8" stroke-width="6"/>`;
      const tc = cue(0) + 0.9, sl = prog(t, tc + 1.0, 0.4);
      if (sl < 1) {
        let b = fruit(560);
        for (let i = 0; i < 5; i++) { const k = prog(t, tc + i * 0.18, 0.12); if (k > 0) { const x = 110 + i * 85, yT = 560 * 0.24 * (-0.5 + 1.4 * (1 - Math.pow((x - 280) / 280, 2)) * 0.5), yB = yT + 150; b += `<line x1="${x}" y1="${yT - 14}" x2="${x}" y2="${lerp(yT - 14, yB, k)}" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`; } }
        out += g(b, { x: 290, y: 960 + Math.sin(t * 2) * 2, o: 1 - sl });
      }
      const tz = tc + 1.9, zk = eio(prog(t, tz, 0.9)), mv = eio(prog(t, cue(3) - 0.1, 0.7));
      const ZX = lerp(540, 300, mv), ZY = 720, ZR = lerp(230, 165, mv);
      if (sl > 0) {
        for (let i = 0; i < 5; i++) {
          const k = back(prog(t, tc + 1.0 + i * 0.1, 0.4)); if (k <= 0 || (i === 2 && zk > 0)) continue;
          out += `<g transform="translate(${320 + i * 120} 1076) scale(${k} ${k * 0.5})">${slice(0, 0, 56, { rot: i * 0.5 })}</g>`;
        }
        if (zk > 0) out += `<g transform="translate(${lerp(560, ZX, zk)} ${lerp(1076, ZY, zk)}) scale(1 ${lerp(0.5, 1, zk)})"><circle r="${lerp(56, ZR + 22, zk)}" fill="#fff" opacity="${0.85 * zk}" filter="url(#shadow)"/>${slice(0, 0, lerp(56, ZR, zk), { rot: 1.0 })}</g>`;
      }
      const dA = chamberA(1, 1.0), dx = ZX + Math.cos(dA) * ZR * 0.36 * 0.6, dy = ZY + Math.sin(dA) * ZR * 0.36 * 0.6;
      out += tag(dx, dy, 800, 440, 'くろい つぶ', prog(t, tz + 1.1, 0.3) * (1 - prog(t, cue(2) - 0.1, 0.3)), { col: BN.dot, size: 46 });
      const sO = win(t, cue(2), cue(3) - 0.1, 0.3);
      if (sO > 0) {
        const a = (t - cue(2)) * 2.1;
        out += g(lensIcon(), { x: ZX - 60 + Math.cos(a) * 110, y: ZY - 60 + Math.sin(a * 1.3) * 100, s: 0.92, o: sO });
        out += lab(620, 1190, 'かたい たねは？', sO * prog(t, cue(2) + 0.4, 0.3), { col: C.redUi, size: 50 });
      }
      const nO = prog(t, cue(3) + 0.3, 0.4);
      if (nO > 0) {
        out += pop(card(380, 440) + bplant(-50, 180, 200, { t }) + text(110, -110, '？', { size: 140, w: 900, fill: C.ochre }), t, cue(3) + 0.3, 790, 720);
        out += lab(620, 1190, 'つぎの バナナは？', prog(t, cue(3) + 0.8, 0.3), { col: BN.leafD, size: 50 });
      }
      out += kidShow('B', t, 100, 1250, { s: 0.5, start: 0.3, n: 0, side: 'right', size: 38, look: [8, -3] });
      return out;
    },
    // 2. 黒いつぶは、種になれなかった種のもとのあと。食べるバナナは、花粉がつかなくても実だけ太る。だから種がほとんどできない
    dots(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const k = eio(prog(t, fr(0, 0.35), 1.4)), sO = 1 - prog(t, cue(1) - 0.3, 0.4);
      if (sO > 0) {
        const CX = 540, CY = 760, R = 270;
        out += g(`<circle cx="${CX}" cy="${CY}" r="${R + 24}" fill="#fff" filter="url(#shadow)"/>` + slice(CX, CY, R, { seed: -k, rot: 0.3 }), { o: sO });
        const a1 = chamberA(1, 0.3), rd = R * lerp(0.5, 0.36, k) * 0.88;
        out += tag(CX + Math.cos(a1) * rd, CY + Math.sin(a1) * rd, 540, 1180, 'たねの もと', sO * win(t, cue(0) + 0.3, fr(0, 0.42), 0.3), { col: BN.ovaryD, size: 46 });
        out += tag(CX + Math.cos(a1) * rd, CY + Math.sin(a1) * rd, 540, 1180, 'たねに なれなかった あと', sO * prog(t, fr(0, 0.5), 0.3), { col: BN.dot, size: 44 });
      }
      // 食べる バナナ：花粉が つかなくても、みだけ 太る
      const fO = prog(t, cue(1) - 0.2, 0.4);
      if (fO > 0) {
        const gk = eio(prog(t, fr(1, 0.45), 2.2)), len = lerp(330, 520, gk), w = len * 0.24, FY = lerp(760, 560, eio(prog(t, cue(2) - 0.3, 0.7)));
        const FX = 540 - len * 0.5;
        out += g(fruit(len, { col: mix(BN.ovary, BN.peel, gk), colD: mix(BN.ovaryD, BN.peelD, gk), flower: 1 - gk * 1.4, tip: gk }), { x: FX, y: FY + Math.sin(t * 2) * 2, o: fO });
        const [sx, sy] = stigma(len), px = FX + sx, py = FY + sy, pO = fO * (1 - prog(t, cue(2) - 0.3, 0.3));
        if (pO > 0) {
          const pk = prog(t, cue(1) + 0.2, 1.0);
          out += g([[-70, -110], [-20, -150], [40, -120], [80, -170]].map(([ox, oy], i) => `<circle cx="${px + ox}" cy="${py + oy - 30 + Math.sin(t * 3 + i) * 8}" r="13" fill="${BN.pollen}" stroke="#b86a1e" stroke-width="3"/>`).join(''), { o: pO * pk });
          out += g(noSign(80), { x: px, y: py - 140, o: pO * prog(t, cue(1) + 1.0, 0.3) });
          out += lab(540, 470, 'かふんが つかなくても', pO * prog(t, cue(1) + 0.4, 0.3), { col: '#b86a1e', size: 46 });
          out += pop(badge('みだけ ふとる！', { fill: BN.peelD, size: 52 }), t, fr(1, 0.65), 540, 1180, { end: cue(2) - 0.3 });
        }
      }
      const cO = prog(t, cue(2) + 0.1, 0.4);
      if (cO > 0) {
        out += pop(`<circle r="176" fill="#fff" filter="url(#shadow)"/>` + slice(0, 0, 150, { rot: 0.3 }), t, cue(2) + 0.1, 540, 930);
        out += pop(badge('たねが ほとんど できない', { fill: C.redUi, size: 48 }), t, fr(2, 0.4), 540, 1185);
      }
      return out;
    },
    // 3. 次のバナナはどこから？ 土の中のくきのわきから新しい芽＝バナナの子ども「きゅうが」。大きくなると花がさいて次のバナナがなる
    sucker(t) {
      const GY = 980, PX = 380, H = 300, SX = 780;
      let out = ground(GY, t);
      const u1 = prog(t, fr(1, 0.3), 0.9), k1 = eo(prog(t, fr(1, 0.3) + 0.8, 1.1));
      const d4 = cueE(4) - cue(4), g1 = eio(prog(t, cue(4) + 0.2, d4 * 0.5)), st1 = eio(prog(t, cue(4) + d4 * 0.42, d4 * 0.2)), bn1 = eio(prog(t, cue(4) + d4 * 0.58, d4 * 0.4)), rp1 = eio(prog(t, cue(4) + d4 * 0.85, 1.4));
      out += shoot(PX + 80, GY + 62, SX, GY + 6, u1);
      out += corm(PX, GY, 96, { glow: 0.6 * prog(t, cue(1), 0.4) * (1 - g1), t });
      out += corm(SX, GY, 80 * g1, { t });
      out += bplant(PX, GY, H, { t, bunch: 1, ripe: 1 });
      out += bplant(SX, GY, 120 * k1 + g1 * (H * 0.9 - 120), { t, sword: 1 - g1, nLeaf: lerp(3, 6, g1), stalk: st1, stalkO: 1 - bn1, bunch: bn1, ripe: rp1 });
      if (k1 > 0 && k1 < 1) for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 4), r = 30 + 60 * k1; out += `<circle cx="${SX + Math.cos(a) * r}" cy="${GY + Math.sin(a) * r * 0.6}" r="${8 * (1 - k1)}" fill="${BN.soilD}"/>`; }
      out += lab(540, 450, 'つぎの バナナは どこから？', win(t, cue(0) + 0.3, cue(1) - 0.1, 0.3), { col: BN.leafD, size: 46 });
      const lO = 1 - prog(t, cue(4) - 0.1, 0.3);
      out += tag(PX + 40, GY + 70, 330, 1190, 'つちの なかの くき', prog(t, cue(1) + 0.3, 0.3) * lO, { col: BN.cormD, size: 40 });
      out += tag(SX + 8, GY - 70, 790, 450, 'バナナの こども', prog(t, cue(2) + 0.3, 0.3) * lO, { col: BN.leafD, size: 46 });
      out += lab(790, 550, '「きゅうが」', prog(t, fr(2, 0.55), 0.3) * lO, { col: BN.leafD, size: 46 });
      out += lab(540, 450, 'つぎの バナナが なった！', prog(t, cue(4) + d4 * 0.88, 0.3), { col: BN.peelD, size: 48 });
      out += kidShow('K', t, 940, 1240, { s: 0.6, start: cue(3) - 0.9, n: 0, side: 'left', size: 38, look: [-8, -3] });
      return out;
    },
  },
  outro(t) {
    const GY = 980;
    let out = ground(GY, 0) + corm(380, GY, 96, {}) + corm(780, GY, 70, {}) + bplant(380, GY, 300, { bunch: 1, ripe: 1 }) + bplant(780, GY, 200, { sword: 0.6, nLeaf: 4 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ねもとから でてくる', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'こどもから そだつ！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほうちょうは かならず おとなが つかってね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
