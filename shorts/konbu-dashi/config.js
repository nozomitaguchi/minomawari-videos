// こんぶ ショート：縦の画面（1080×1920）用に描いた場面。道具（うみ・こんぶ・ほした こんぶ・コップ・さいぼう・うまみの つぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const KV = [[150, 560, 92, 46, 0.0], [420, 700, 104, 60, 1.3], [700, 600, 96, 50, 2.4], [950, 740, 108, 64, 0.7]];
const FV = [[0, 300, 1, '#f6a94a'], [700, 500, 0.8, '#f4d35e']];
const seaV = (t, id, kelps = KV) => `<rect width="${W}" height="1920" fill="${KD.sea0}"/><rect y="1300" width="${W}" height="620" fill="${KD.sand}"/>` + g(seaScene(t, id, { kelps, fish: FV }), { x: 0, y: 300 });

window.SHORT = {
  words: ['昆布', 'だし', '海', '生きて', '膜', 'グルタミン酸', 'とじこめ', 'うま味', 'こわれて', 'とけ出して'],
  capMax: 11,
  override: {
    // 1. 昆布は海の水の中で育つ。干した昆布を水に入れておくと、だしが出てくる。でも海は、だしの味にはならない
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const sp = eio(prog(t, cue(1) - 0.7, 1.0));
      // うみ：はじめは 画面いっぱい → 上の わくへ
      const fx = lerp(0, 60, sp), fy = lerp(0, 420, sp), fw = lerp(W, 960, sp), fh = lerp(1920, 470, sp);
      out += `<clipPath id="hkcv"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="${lerp(0, 40, sp)}"/></clipPath><g clip-path="url(#hkcv)">${g(seaV(t, 'hkv'), { x: fx, y: fy - lerp(0, 560, sp) * 1, s: 1 })}</g>`;
      if (sp > 0) {
        out += lab(540, 470, 'うみの なか', prog(t, cue(1) + 0.1, 0.3), { col: KD.sea2, size: 40 });
        const hz = eo(prog(t, cue(1) + 1.6, 3.2)), dk = eo(prog(t, cue(1) + 0.4, 0.7));
        let c = `<rect x="60" y="920" width="960" height="330" rx="32" fill="#fff3dc"/><path d="M 60 1200 H 1020 V 1218 Q 1020 1250 988 1250 H 92 Q 60 1250 60 1218 Z" fill="#e2c08f"/>`;
        const [cb, cf] = cupK(240, 260, mix(KD.water, KD.dashi, hz), 0.8);
        let cup = cb + `<ellipse cx="0" cy="-92" rx="${66 + 34 * hz}" ry="${42 + 28 * hz}" fill="${KD.dashiD}" opacity="${0.5 * hz * (0.85 + 0.15 * Math.sin(t * 2))}" filter="url(#soft)"/>`;
        cup += g(driedK(140, 46), { x: 0, y: lerp(-340, -92, dk), r: -8, o: prog(t, cue(1) + 0.4, 0.15) }) + cf;
        c += g(cup, { x: 700, y: 1210 });
        out += g(c, { o: prog(t, cue(1) - 0.2, 0.4) });
        out += lab(330, 980, 'ほした こんぶ ＋ みず', prog(t, cue(1) + 0.3, 0.3) * (1 - prog(t, cue(2) - 0.5, 0.3)), { col: C.ochre, size: 36 });
        out += pop(badge('だしが でる', { fill: C.accent, size: 40 }), t, cue(1) + 3.4, 920, 1000);
        out += pop(badge('だしは でない', { fill: KD.gray, size: 44 }), t, cue(3) + 1.4, 540, 680);
      }
      out += kidShow('S', t, 150, 1250, { s: 0.42, start: cue(2) - 0.8, n: 0, side: 'right', size: 34, look: [8, -3] });
      return out;
    },
    // 2. 海の中の昆布は生きている。生きているあいだ、膜がグルタミン酸をとじこめている。だから、うま味を外に出さない
    alive(t) {
      let out = seaV(t, 'alv');
      out += pop(badge('いきて いる', { fill: C.accent, size: 50, pad: 40 }), t, cue(0) + 0.6, 300, 470);
      const zk = prog(t, cue(1) - 0.3, 0.5);
      if (zk > 0) {
        const bx = 420, by = 1180 - 300;
        out += g(`<path d="M ${bx + 30} ${by - 30} L 380 620 M ${bx + 30} ${by + 30} L 380 1000" stroke="#fff" stroke-width="5" stroke-dasharray="14 12" fill="none"/><circle cx="${bx}" cy="${by}" r="40" fill="none" stroke="#fff" stroke-width="8"/>`, { o: zk });
        out += g(cellK(560, 440, { glow: 0.6 + 0.4 * Math.sin(t * 4) }) + cellDots(560, 440, t, { n: 10, r: 18, bounce: 1, seed: 2 }), { x: 640, y: 810, s: Math.max(back(zk), 0.001), o: zk });
        out += lab(540, 560, 'だいがくの せんせいの せつめい', prog(t, cue(1) + 0.4, 0.4) * (1 - prog(t, cue(3) - 0.2, 0.3)), { size: 34, col: C.blueUi });
        out += tag(880, 640, 820, 470, 'まく（とじこめやく）', prog(t, cue(1) + 2.6, 0.3), { col: KD.memD, size: 38 });
        out += tag(640, 810, 640, 1110, 'グルタミン酸', prog(t, cue(1) + 1.4, 0.3) * (1 - prog(t, cue(3) + 1.2, 0.3)), { col: KD.umD, size: 38 });
      }
      out += pop(badge('うまみは そとへ でない', { fill: C.accent, size: 46, pad: 40 }), t, cue(3) + 1.4, 540, 1190);
      out += kidShow('B', t, 960, 1250, { s: 0.45, start: cue(2) - 0.8, n: 0, side: 'left', size: 36, end: cue(3) + 0.2 });
      return out;
    },
    // 3. とって干した昆布は、もう生きていない。生きていないと膜はこわれる。こわれた膜はグルタミン酸をとじこめておけない。だから水に入れると、うま味がじわーっととけ出す
    dead(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
      const dash = eo(prog(t, c4 + 0.6, 3.5));
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/><rect x="40" y="420" width="1000" height="840" rx="40" fill="${mix(KD.water, KD.dashi, dash)}" stroke="${KD.glass}" stroke-width="8"/>`;
      out += pop(driedK(300, 90), t, 0.2, 250, 560);
      out += lab(250, 470, 'ほした こんぶ', prog(t, 0.5, 0.3), { size: 36, col: KD.dry });
      out += g(`<path d="M 330 590 L 380 680 M 200 600 L 260 680" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 12" fill="none"/><circle cx="270" cy="560" r="36" fill="none" stroke="${C.ink}" stroke-width="6"/>`, { o: prog(t, 0.5, 0.4) });
      const brk = eio(prog(t, c1 + 0.6, 1.8)), lk = 0.3 * eo(prog(t, c2 + 0.6, 3.0)) + 0.62 * eo(prog(t, c4 + 0.3, 4.0));
      out += pop(cellK(540, 420, { brk }), t, 0.5, 540, 900);
      if (t > 0.9) out += g(cellDots(540, 420, t, { n: 12, r: 17, leak: lk, seed: 1, reach: 150 }), { x: 540, y: 900, o: prog(t, 0.9, 0.3) });
      const ck = prog(t, c1 + 0.8, 1.2);
      if (ck > 0 && ck < 1) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 230 + 50 * ck; out += `<path d="M 0 -14 L 5 0 L 0 14 L -5 0 Z" fill="${KD.mem}" opacity="${1 - ck}" transform="translate(${(540 + Math.cos(a) * r * 1.1).toFixed(1)} ${(900 + Math.sin(a) * r * 0.85).toFixed(1)}) rotate(${i * 45})"/>`; }
      out += pop(badge('もう いきて いない', { fill: KD.gray, size: 40 }), t, c0 + 0.8, 760, 560, { end: c1 + 0.4 });
      out += pop(badge('まくが こわれる', { fill: C.redUi, size: 42, pad: 34 }), t, c1 + 1.8, 760, 560);
      out += tag(810, 760, 860, 650, 'とぎれた まく', prog(t, c2 + 0.5, 0.3), { col: KD.memD, size: 34 });
      out += pop(badge('うまみが みずへ とけだす', { fill: KD.umD, size: 44, pad: 38 }), t, c4 + 1.6, 540, 1200);
      out += kidShow('K', t, 110, 1250, { s: 0.45, start: cue(3) - 0.9, n: 0, side: 'right', size: 36, end: c4 + 0.3 });
      return out;
    },
  },
  outro(t) {
    let out = seaV(t, 'otv') + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'こんぶが いきて いて', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'うまみを しまってる！', { size: 84, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('かわいた こんぶは くちに いれないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
