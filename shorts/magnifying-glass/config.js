// 虫めがね ショート：縦の画面（1080×1920）用。道具（てんとうむし・はな・むしめがね・め・とつレンズ・ひかりの線）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const LEAF = s => `<g transform="translate(-463 447) scale(0.85)">${s}</g>`, BUGV = [540, 872];

window.SHORT = {
  words: ['大きく', 'くっきり', '小さく', '近いほど', '近すぎる', 'ぼやけて', '広がりすぎて', 'とつレンズ', '内がわへ', 'ピントが合います'],
  capMax: 11,
  override: {
    // 1. 虫めがねでのぞくと、小さなてんとう虫が大きく、くっきり
    hook(t) {
      const c0 = cue(0), c2 = cue(2);
      let out = BG('#eef7e6', '#ddeed0');
      out += LEAF(leafBits(t));
      const k = eio(prog(t, c0 - 0.2, 1.1)) - eio(prog(t, c2 - 0.1, 1.0)), lx = lerp(1340, BUGV[0], k), ly = lerp(620, BUGV[1] - 6, k), R = 220, m = 3.8;
      out += lensView('hkv', lx, ly, R, `<rect width="1080" height="1920" fill="#eef7e6"/><g transform="translate(${lx} ${ly}) scale(${m}) translate(${-lx} ${-ly})">${LEAF(leafBits(t))}</g>`, { handle: 38 });
      out += pop(BIG('おおきい！', 84, M.bug), t, frac(0, 0.55), 540, 470, { end: c2 - 0.1 });
      out += pop(badge('ほんとうは こんなに ちいさい', { fill: C.ink, size: 40, pad: 30 }), t, c2 + 0.2, 540, 470);
      out += g(`<circle cx="${BUGV[0]}" cy="${BUGV[1]}" r="46" fill="none" stroke="${C.ink}" stroke-width="5" stroke-dasharray="10 8"/>`, { o: prog(t, c2 + 0.6, 0.3) });
      out += pop(BIG('？', 150, C.ochre), t, frac(2, 0.5), 900, 560);
      out += kidShow('S', t, 120, 1250, { s: 0.42, start: 0.3, n: 0, bubble: false, look: [7, -3], eyes: 'wide' });
      out += kidShow('B', t, 260, 1250, { s: 0.42, start: 0.5, n: 1, side: 'right', size: 42, look: [7, -4] });
      return out;
    },
    // 2. 遠いと小さく、近いと大きい。でも近すぎるとぼやける
    near(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#fff6ec', '#ffe8d0') + `<rect y="1250" width="1080" height="670" fill="#efe6d2"/>`;
      const EYE = [180, 1067], FY = 1008, GY = 1250;
      const k1 = eio(prog(t, c1 - 0.2, 1.4)), k2 = eio(prog(t, c2 - 0.1, 1.2));
      const fx = 844 - 330 * k1 - 176 * k2, dist = fx - EYE[0], sc = 300 / dist, blur = 30 * clamp((404 - fx) / 66);
      const VX = 540, VY = 640, VR = 190;
      out += pop(badge('めに みえる ようす', { fill: C.blueUi, size: 40, pad: 30 }), t, 0.4, VX, 425);
      out += blurDef('nb', blur) + `<clipPath id="nv"><circle cx="${VX}" cy="${VY}" r="${VR}"/></clipPath><circle cx="${VX}" cy="${VY}" r="${VR}" fill="#fff"/>`;
      out += `<g clip-path="url(#nv)"><g filter="url(#nb)"><path d="M ${VX} ${VY} L ${VX} ${VY + 400}" stroke="${M.leafD}" stroke-width="${16 * sc}" stroke-linecap="round"/>${g(flowerHead(sc), { x: VX, y: VY })}</g></g>`;
      out += `<circle cx="${VX}" cy="${VY}" r="${VR}" fill="none" stroke="${C.blueUi}" stroke-width="12"/>`;
      out += pop(badge('ちいさい', { fill: C.muted, size: 44, pad: 34 }), t, c0 + 0.8, 860, 560, { end: c1 + 0.3 });
      out += pop(badge('おおきい！', { fill: M.petalD, size: 48, pad: 36 }), t, c1 + 1.3, 860, 560, { end: c2 + 0.6 });
      out += pop(badge('ぼやぼや…', { fill: C.ink, size: 48, pad: 36 }), t, c2 + 0.9, 860, 560);
      out += `<path d="M ${fx} ${FY + 30} L ${fx} ${GY - 72}" stroke="${M.leafD}" stroke-width="12" stroke-linecap="round"/><path d="M ${fx} ${GY - 142} q 46 -34 70 -4 q -40 20 -70 4 M ${fx} ${GY - 112} q -46 -34 -70 -4 q 40 20 70 4" fill="${M.leaf}"/>`;
      out += `<path d="M ${fx - 56} ${GY - 74} L ${fx + 56} ${GY - 74} L ${fx + 42} ${GY} L ${fx - 42} ${GY} Z" fill="#c98a5a" stroke="#a36a3e" stroke-width="5" stroke-linejoin="round"/>`;
      out += g(flowerHead(1), { x: fx, y: FY });
      const so = prog(t, c0 + 0.5, 0.4);
      out += ray(EYE[0], EYE[1], fx - 8, FY - 76, 1, { w: 5, o: so * 0.9, dash: '14 10' }) + ray(EYE[0], EYE[1], fx - 8, FY + 76, 1, { w: 5, o: so * 0.9, dash: '14 10' });
      out += kidShow('S', t, 150, 1250, { s: 0.5, start: 0.1, n: 0, side: 'right', look: [8, -1], eyes: t > c2 + 0.9 ? 'closed' : 'open', size: 42 });
      out += pop(badge('とおい', { fill: C.muted, size: 38 }), t, c0 + 0.3, 860, 890, { end: c1 }) + pop(badge('ちかい', { fill: M.petalD, size: 38 }), t, c1 + 1.2, 860, 890, { end: c2 - 0.1 });
      out += pop(badge('ちかすぎ！', { fill: C.red, size: 42 }), t, c2 + 0.9, 860, 890, { end: c3 - 0.1 });
      return out;
    },
    // 3. 目の近くの物はピントが合わない → とつレンズが光を内がわへ曲げる → 近くてもくっきり
    focus(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = BG('#eef6ff', '#dbeaff');
      const V = s => `<g transform="translate(-479 127) scale(0.88)">${s}</g>`, Y1 = 560, Y2 = 900;
      out += V(eyeRow(t, Y1, false, c0 + 0.2, { uid: 'a', rayK: prog(t, c0 + 1.2, 2.2), viewK: prog(t, frac(0, 0.72), 0.5) }));
      out += pop(badge('むしめがね なし', { fill: C.muted, size: 38, pad: 30 }), t, c0, 200, 470);
      out += pop(BIG('ちかい！', 44, C.red), t, c0 + 0.9, 90, 545);
      const st2 = c1 - 0.2;
      if (t > st2) {
        out += V(eyeRow(t, Y2, true, st2, { uid: 'b', rayK: prog(t, cue(2) + 0.2, 2.6), viewK: prog(t, cue(3) + 0.2, 0.5) }));
        out += pop(badge('むしめがね あり', { fill: C.blueUi, size: 38, pad: 30 }), t, st2, 200, 770);
        out += pop(badge('とつレンズ', { fill: M.lensD, size: 36 }), t, st2 + 0.9, 339, 1125);
      }
      out += pop(BIG('ちかくでも くっきり！', 64, M.bug), t, frac(3, 0.45), 540, 1210);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('レンズが ひかりを まげて', 66), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('ちかくでも みえる！', 96, C.blueUi), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'むしめがねで たいようを のぞかないでね', { size: 38, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 110, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
