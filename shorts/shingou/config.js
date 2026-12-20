// 青信号 ショート：縦の画面（1080×1920）用に描いた場面。道具（横型・縦型の信号、ランプ、色見本、当時の新聞、青菜・青虫・青りんご）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
// 本編は古い作り方（cue() がなく、show() が TL.scenes[].anchors を使う）なので、ここで足しておく。
(() => {
const W = 1080;
TL.scenes.forEach(s => { if (!s.anchors) s.anchors = [[0, 0], [s.dur, s.dur]]; });
window.cue = k => TL.scenes[NOW.i].lines[k].start;
window.cueE = k => TL.scenes[NOW.i].lines[k].end;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const lbl = (x, y, str, o, { size = 40, fill = C.ink } = {}) => g(ctext(0, 0, str, { size, w: 900, fill }), { x, y, o });
// 当時の新聞（たて書きで あお・き・あか）
function paper(t) {
  let lines = '';
  for (let i = 0; i < 9; i++) lines += `<rect x="${200 - i * 50}" y="-230" width="18" height="${i === 4 ? 0 : 400 - (i % 3) * 60}" rx="9" fill="#cdbf9f"/>`;
  return `<rect x="-280" y="-300" width="560" height="600" rx="16" fill="#efe3c6" filter="url(#shadow)"/>` + lines +
    `<rect x="-66" y="-262" width="132" height="470" rx="18" fill="#fff8e6" stroke="${C.ochre}" stroke-width="6"/>` +
    `<text x="0" y="-55" font-size="64" font-weight="900" fill="${C.ink}" text-anchor="middle" style="writing-mode: vertical-rl" letter-spacing="0.08em">あお・き・あか</text>`;
}
const rule = (word, col, t, st) => card(620, 440) + text(0, -150, 'しんごうの きまり', { size: 44, w: 900, fill: C.muted }) +
  [0, 1, 2].map(i => `<rect x="-240" y="${-80 + i * 50}" width="${480 - i * 80}" height="16" rx="8" fill="${C.line}"/>`).join('') +
  g(`<rect x="-230" y="-66" width="460" height="132" rx="20" fill="#fff" stroke="${col}" stroke-width="10"/>` + text(0, 4, word, { size: 70, w: 900, fill: col }),
    { y: 130, s: Math.max(back(prog(t, st, 0.5)), 0.001), r: -6, o: prog(t, st, 0.2) });

window.SHORT = {
  words: ['青・黄・赤', '赤・黄・緑', '「あお」', '「青信号」', '緑までふくむ', '青に近い', '日本で初めて', '青信号', '緑'],
  capMax: 11,
  override: {
    // 1. 青信号だ。……でも、よーく見て。この光、ほんとうに「青」？
    hook(t) {
      const zk = eio(prog(t, cue(0) + 1.6, 1.4));
      let out = `<rect width="${W}" height="1920" fill="#eef3ee"/>`;
      out += [[40, 220, 300], [300, 200, 380], [560, 240, 260], [830, 210, 340]].map(([x, w, h]) => `<rect x="${x}" y="${1060 - h}" width="${w}" height="${h}" rx="10" fill="#dfe6df"/>`).join('');
      out += `<rect x="0" y="1060" width="${W}" height="860" fill="#d9d4c7"/><rect x="0" y="1120" width="${W}" height="200" fill="#8e9295"/>` + Array.from({ length: 7 }, (_, i) => `<rect x="${40 + i * 150}" y="1136" width="80" height="168" fill="#f3f1ea"/>`).join('');
      // 信号（だんだん大きく）
      const s = lerp(1.3, 2.0, zk), sx = 540 - 210 * s, sy = lerp(640, 560, zk);
      out += `<rect x="${540 + 160 * s}" y="${sy + 68 * s}" width="26" height="${1130 - sy}" fill="#8a9196"/>`;
      out += g(signalH(0, 0, { g: 1 }, {}), { x: sx, y: sy, s });
      out += g(`<circle r="${80 * s * 0.5}" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="18 12"/>`, { x: sx + 70 * s, y: sy + 68 * s, o: win(t, cue(0) + 2.4, cue(1) + 0.4, 0.3), s: lerp(1.6, 1.25, prog(t, cue(0) + 2.4, 0.5)) });
      out += g(`<g transform="scale(0.55)">${brother(NOW.t + 1, { pose: 'point', eyes: 'wide', mouth: 'open', look: [-6, -6] })}</g>`, { x: 880, y: 1250, o: win(t, 0.2, cue(1), 0.3) });
      out += pop(badge('あおしんごうだ！', { fill: C.sig, size: 48 }), t, cue(0) + 0.3, 540, 470, { end: cue(0) + 2.2 });
      // 色見本
      const cO = prog(t, cue(1) + 0.2, 0.4);
      if (cO > 0) {
        out += g(card(1000, 300) +
          g(chip(C.green, 'みどり', null, { r: 60 }), { x: -330, y: -50 }) +
          g(chip(C.sig, 'しんごう', null, { r: 60 }), { x: 0, y: -50 }) +
          g(chip(C.blue, 'あお', null, { r: 60 }), { x: 330, y: -50 }), { x: 540, y: 1010 - (1 - eo(cO)) * 40, o: cO });
        out += pop(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="14" paint-order="stroke"` }), t, cue(1) + 1.0, 980, 470);
      }
      return out;
    },
    // 2. 1930年、日比谷に日本で初めての電気の信号機 → 新聞は「青・黄・赤」 → じっさいは赤・黄・緑
    road(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, cue(1) - 0.3, 0.4);
      if (aO > 0) {
        let a = pop(badge('1930ねん', { fill: C.accent, size: 54, pad: 40 }), t, cue(0) + 0.3, 540, 470);
        a += pop(badge('とうきょう・ひびや', { fill: C.blueUi, size: 44 }), t, cue(0) + 1.6, 540, 580);
        const k = prog(t, cue(0) + 2.6, 0.5);
        a += g(`<rect x="-14" y="200" width="28" height="200" fill="#8a9196"/>` + signalV(0, 0, { g: 1 }, { r: 58 }), { x: 540, y: 860, o: k, s: lerp(0.9, 1, eo(k)) });
        a += lbl(540, 1200, 'にほんで はじめての でんきの しんごうき', prog(t, cue(0) + 4.0, 0.4), { size: 46 });
        out += g(a, { o: aO });
      }
      const bO = prog(t, cue(1) - 0.2, 0.4);
      if (bO > 0) {
        let b = g(paper(t), { x: 290, y: 800, s: 0.72, o: bO });
        b += lbl(290, 1060, 'とうじの しんぶん', bO, { size: 40, fill: C.ochre });
        b += head('しんぶんは「あお・き・あか」', t, cue(1) + 0.4, cue(2) - 0.1, C.ochre);
        const k = prog(t, cue(2) - 0.1, 0.5);
        if (k > 0) {
          const SX = 790, SY = 800, sc = 0.9;
          b += g(g(signalH(-210, -68, { g: 1, y: 1, r: 1 }), { s: sc }) + ctext(-140 * sc, -120, 'みどり', { size: 40, w: 900, fill: C.sig }) + ctext(0, -120, 'き', { size: 40, w: 900, fill: C.ochre }) + ctext(140 * sc, -120, 'あか', { size: 40, w: 900, fill: C.red }) +
            ctext(0, 130, 'じっさいの ひかり', { size: 40, w: 900, fill: C.accent }), { x: SX, y: SY, o: k, s: lerp(0.9, 1, eo(k)) });
          b += head('ほんとうは みどり！', t, cue(2) + 0.2, 1e9, C.sig, 48);
          b += g(`<circle r="${52}" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: SX - 140 * sc, y: SY, o: prog(t, cue(2) + 1.4, 0.3), s: Math.max(back(prog(t, cue(2) + 1.4, 0.5)), 0.001) });
        }
        out += b;
      }
      return out;
    },
    // 3. 日本語の「あお」は緑までふくむ → 青菜・青虫・青りんご → 1947年、決まりでも「青信号」
    ao(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, cue(2) - 0.3, 0.4);
      if (aO > 0) {
        let a = pop(text(0, 0, '「あお」', { size: 120, w: 900, fill: C.sig }), t, cue(0) + 0.3, 540, 520);
        const arc = prog(t, cue(0) + 2.4, 0.8);
        a += g(`<rect x="-420" y="-34" width="840" height="68" rx="34" fill="url(#greenblue)"/>` + ctext(-370, 92, 'みどり', { size: 38, w: 700, fill: C.muted }) + ctext(370, 92, 'あお', { size: 38, w: 700, fill: C.muted }) +
          `<rect x="-440" y="-58" width="880" height="116" rx="58" fill="none" stroke="${C.ink}" stroke-width="6" stroke-dasharray="20 14"/>` + ctext(0, -100, 'ぜんぶ「あお」', { size: 42, w: 900 }),
          { x: 540, y: 760, o: arc, s: lerp(0.95, 1, eo(arc)) });
        const things = [
          ['あおな', `<path d="M 0 60 C -80 20 -90 -60 -20 -90 C 0 -40 0 0 0 60 Z" fill="#4c9a3a"/><path d="M 0 60 C 80 20 90 -60 20 -90 C 0 -40 0 0 0 60 Z" fill="#62b04a"/><path d="M 0 60 L 0 -40" stroke="#d9efc6" stroke-width="8"/>`],
          ['あおむし', [0, 1, 2, 3, 4].map(i => `<circle cx="${-80 + i * 40}" cy="${10 + (i % 2) * -10}" r="${i === 4 ? 36 : 30}" fill="${i === 4 ? '#79c04f' : '#66b043'}"/>`).join('') + `<circle cx="92" cy="-6" r="6" fill="${C.ink}"/>`],
          ['あおりんご', `<circle cx="-26" cy="10" r="64" fill="#9ccc3c"/><circle cx="26" cy="10" r="64" fill="#9ccc3c"/><path d="M 0 -50 Q 6 -80 0 -100" stroke="#6b4a2a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M 4 -80 Q 40 -110 66 -80 Q 36 -66 4 -80 Z" fill="#4c9a3a"/>`],
        ];
        things.forEach(([name, art], i) => { a += pop(g(art, { y: -40, s: 0.85 }) + ctext(0, 85, name, { size: 42, w: 900 }), t, cue(1) + 0.2 + i * 0.9, 190 + i * 350, 1050); });
        out += g(a, { o: aO });
      }
      const bO = prog(t, cue(2) - 0.1, 0.5);
      if (bO > 0) {
        out += pop(badge('1947ねん', { fill: C.blueUi, size: 54, pad: 40 }), t, cue(2) + 0.2, 540, 480);
        out += g(rule('あおしんごう', C.blue, t, cue(2) + 3.0), { x: 540, y: 800, o: bO });
        out += lbl(540, 1110, 'きまりの うえでも「あおしんごう」に', prog(t, cue(2) + 3.6, 0.4), { size: 42, fill: C.blueUi });
      }
      return out;
    },
    // 4. 1973年からの信号は、国際的な「緑」の範囲の中で、できるだけ青に近い色に
    moved(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += head('1973ねんから', t, cue(0) + 0.3, 1e9, C.blueUi, 50);
      const by = 960, x0 = 90, x1 = 990, barK = eo(prog(t, 0.2, 1.0));
      out += `<rect x="${x0}" y="${by - 45}" width="${(x1 - x0) * barK}" height="90" rx="45" fill="url(#greenblue)"/>`;
      out += g(ctext(x0 + 70, by + 100, 'みどり', { size: 40, w: 700, fill: C.muted }) + ctext(x1 - 50, by + 100, 'あお', { size: 40, w: 700, fill: C.muted }), { o: barK });
      const rk = prog(t, cue(0) + 2.0, 0.6), rx1 = x0 + 620;
      if (rk > 0) out += g(`<rect x="${x0 - 12}" y="${by - 66}" width="${(rx1 - x0 + 12) * eo(rk)}" height="132" rx="30" fill="none" stroke="${C.ink}" stroke-width="6" stroke-dasharray="20 14"/>` +
        ctext((x0 + rx1) / 2, by + 170, 'せかいで きめた「みどり」の はんい', { size: 40, w: 900 }), { o: rk });
      const mv = eio(prog(t, cue(0) + 4.4, 2.6)), lx = lerp(x0 + 140, rx1 - 60, mv), lc = mix(C.green, '#00a9a8', mv);
      const lo = prog(t, 0.6, 0.4);
      out += g(`<path d="M 0 -70 L 0 -26" stroke="${C.ink}" stroke-width="6"/>` + lamp(0, -150, 70, lc, 1) + ctext(0, -270, 'しんごうの ひかり', { size: 38, w: 900 }), { x: lx, y: by - 50, o: lo });
      out += g(`<path d="M 0 0 L 80 0 M 60 -20 L 80 0 L 60 20" stroke="${C.ochre}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, { x: lx + 100, y: by - 200, o: win(t, cue(0) + 4.0, cue(0) + 7.4, 0.3) });
      out += pop(badge('できるだけ あおに ちかく', { fill: C.sig, size: 46 }), t, cue(0) + 6.2, 540, 1235);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('みどりも「あお」と', 80, C.ink), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(big('よんでいたから！', 86, C.sig), { x: 540, y: 780, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 920);
    out += pop(signalH(0, 0, { g: 1 }, {}), t, 0.9, 540 - 210 * 0.9, 1040, { s: 0.9 });
    return out;
  },
};
})();
