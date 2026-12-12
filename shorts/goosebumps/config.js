// とりはだ ショート：縦の画面（1080×1920）用。道具（はだの大うつし・ひふのだんめん・けがわ・ねこ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');

window.SHORT = {
  words: ['ぶるっ', 'ぶつぶつ', '鳥肌', '筋肉', '神経', '合図', '勝手に', 'ちぢむ', '起き上がります', '正体', '空気の層', 'にげにくく'],
  capMax: 11,
  override: {
    // 1. 冬の朝、パジャマをぬぐと、ぶるっ。うでがぶつぶつ
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3);
      const tOff = c0 + d0 * 0.3, tSh = c0 + d0 * 0.7;
      let out = BG('#eaf4ff', '#d7e9ff') + `<rect y="1180" width="1080" height="740" fill="${GB.floor}"/><rect y="1172" width="1080" height="14" fill="#c4b08c"/>`;
      out += snowfall(t, 0, 380, 1080, 700, 22, 3, '#fff');
      const pf = eo(prog(t, tOff, 0.8));
      if (pf > 0) out += g(pajama(1.0), { x: lerp(330, 545, pf), y: lerp(900, 1190, pf) - Math.sin(pf * Math.PI) * 300, r: lerp(0, 200, pf), o: prog(t, tOff, 0.15) });
      const sh = win(t, tSh, tSh + 1.5, 0.15), jit = Math.sin(t * 46) * 7 * sh;
      const eyes = sh > 0.3 ? 'closed' : (t > c1 && t < c3) ? 'wide' : 'open';
      out += g(kidShow('S', t, 300, 1250, { s: 0.9, start: 0, n: 0, eyes, mouth: sh > 0.3 ? 'o' : null, pose: sh > 0.3 ? 'shrug' : null, side: 'right' }), { x: jit });
      out += g(kidShow('B', t, 780, 1250, { s: 0.9, start: 0, n: 1, eyes, mouth: sh > 0.3 ? 'o' : null, bubble: false, pose: sh > 0.3 ? 'shrug' : null }), { x: -jit });
      out += pop(BIG('ぶるっ', 140, GB.coldDk), t, tSh, 540, 600, { end: c1 - 0.1 });
      const zo = win(t, c1 + 0.2, c3 - 0.1, 0.3);
      if (zo > 0) {
        out += pop(`<g filter="url(#shadow)"><circle r="258" fill="#fff"/></g>` + skinZoom(250, prog(t, c1 + 0.7, 2.2), 'hz1') + g(badge('うで', { fill: C.blueUi, size: 46, pad: 40 }), { x: -170, y: -230 }), t, c1 + 0.2, 540, 680, { end: c3 - 0.1 });
        out += pop(BIG('ぶつぶつ', 90, C.redUi), t, c1 + d1 * 0.55, 800, 900, { end: c3 - 0.1 });
      }
      out += pop(card(900, 230) + g(flake(0, 0, 40, GB.coldDk), { x: -370, y: 0, r: t * 20 }) + text(-190, 4, 'さむいと', { size: 62, w: 900, fill: C.blueUi }) + arrow2(-50, 2, 20, 2, C.muted, 12) +
        text(160, 4, 'とりはだ', { size: 62, w: 900, fill: C.redUi }) + text(370, 4, '？', { size: 100, w: 900, fill: C.ochre }), t, c3 + 0.2, 540, 680);
      return out;
    },
    // 2. ひふの中：けの根もとの小さな筋肉。神経の合図で勝手にちぢむ → 毛が起き上がる → まわりがもり上がる
    skin(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3);
      let out = BG('#fff3ea', '#ffe5d2');
      const tC = c2 + d2 * 0.3, k = eio(prog(t, tC, 1.8));
      const nerve = prog(t, c1 + 0.2, 0.5), pulses = t > c1 + 0.5 && t < tC + 0.6 ? [0, 1, 2].map(i => ((t - c1 - 0.5) * 0.7 + i / 3) % 1) : [];
      const mg = Math.max(win(t, c0 + d0 * 0.6, c1 - 0.2, 0.3) * (0.6 + 0.4 * Math.sin(t * 6)), win(t, tC, tC + 2.2, 0.3));
      const S = 1.3, X = 46, Y = 760;
      const sc = skinCut(X, Y, S, k, 'cl1', { mglow: mg, nerve, pulses });
      out += `<rect x="${X}" y="${Y - 330}" width="${760 * S}" height="330" fill="${GB.cold}" opacity="0.4"/>` + sc.svg;
      out += g(text(0, 0, 'そと', { size: 40, w: 900, fill: GB.coldDk }), { x: 110, y: Y - 40 }) + g(text(0, 0, 'ひふの なか', { size: 40, w: 900, fill: '#b98a6a' }), { x: 160, y: Y + 400 });
      const hx = lerp(sc.E[0], sc.T[0], 0.75), hy = lerp(sc.E[1], sc.T[1], 0.75);
      out += tag(hx, hy, 860, 470, 'け', win(t, c0 + 0.4, 1e9, 0.3), { col: GB.hair, size: 50 });
      out += tag(sc.M[0] + 10, sc.M[1] + 8, 760, 1210, 'ちいさな きんにく', win(t, c0 + d0 * 0.55, 1e9, 0.3), { col: GB.muscleDk, size: 46 });
      out += pop(badge('さむい！', { fill: GB.coldDk, size: 46, pad: 34 }), t, c1 + 0.2, 300, 470, { end: c2 });
      out += tag(sc.NV[0], sc.NV[1], 320, 1210, 'しんけい', win(t, c1 + 0.6, c3, 0.3), { col: GB.nerveDk, size: 46 });
      out += g(BIG('きゅっ', 80, GB.muscleDk), { x: sc.M[0] + 120, y: sc.M[1] + 200, o: win(t, tC + 0.1, c3 + 0.2, 0.25), s: 1 + 0.06 * Math.sin(t * 7) });
      out += pop(badge('けが おきあがる', { fill: GB.hair, size: 46, pad: 34 }), t, tC + 1.4, 330, 470, { end: c3 });
      const ro = win(t, c3 + 0.3, 1e9, 0.3);
      if (ro > 0) out += `<ellipse cx="${sc.E[0]}" cy="${sc.E[1] + 30}" rx="${190 + 6 * Math.sin(t * 5)}" ry="${100 + 4 * Math.sin(t * 5)}" fill="none" stroke="${C.redUi}" stroke-width="9" stroke-dasharray="18 12" opacity="${ro}"/>`;
      out += pop(badge('これが ぶつぶつ！', { fill: C.redUi, size: 52, pad: 40 }), t, c3 + 0.4, 330, 470);
      return out;
    },
    // 3. けがわの動物は、毛が立つと空気の層があつくなって、熱がにげにくい
    fur(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1;
      let out = BG('#eef8ff', '#dcefff');
      const tU = c0 + d0 * 0.3, k = eio(prog(t, tU, 1.6)), heat = prog(t, c1 + d1 * 0.3, 0.5);
      out += g(cat(0, 0, 1.5, k * 0.6), { x: 420, y: 815, o: prog(t, 0.1, 0.4) });
      out += pop(badge('けがわの ある どうぶつ', { fill: GB.furD, size: 46, pad: 34 }), t, 0.2, 540, 430, { end: cue(2) - 0.9 });
      out += `<rect x="60" y="850" width="960" height="400" rx="30" fill="#fff" filter="url(#shadow)"/><clipPath id="fpv"><rect x="60" y="850" width="960" height="400" rx="30"/></clipPath>`;
      out += `<g clip-path="url(#fpv)"><rect x="60" y="850" width="960" height="350" fill="${GB.cold}" opacity="0.4"/>${furPanel(60, 1200, 960, k, t, { heat })}</g>`;
      out += pop(badge('くうきの そうが あつく なる', { fill: GB.airDk, size: 42, pad: 30 }), t, tU + 1.6, 540, 880, { end: c1 + d1 * 0.3 });
      out += pop(badge('ねつが にげにくい！', { fill: GB.heatDk, size: 46, pad: 34 }), t, c1 + d1 * 0.45, 540, 880);
      out += kidShow('B', t, 930, 810, { s: 0.6, start: cue(2) - 0.8, n: 0, side: 'left', size: 44 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('けの ねもとの', 72), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('きんにくが ちぢむ！', 100, GB.muscleDk), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'わざと つめたい みずを かけないでね', { size: 40, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 120, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
