// くちびる ショート：縦の画面（1080×1920）用に描いた場面。道具（くちびる・口もとのアップ・皮ふを横から見た絵・空気の箱・しずく）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const note = (str, t, st, en, col, y = 1150, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });
const PS = 0.85, PL = 275, PR = 805, PY = 850, TY = 600;

window.SHORT = {
  words: ['カサカサ', '皮がむけたり', '角質層', 'ふたの役目', 'うすい', '汗', 'あぶら', '少ない', '水分がにげやすい', 'ふくめる水'],
  capMax: 11,
  override: {
    // 1. 冬のつめたい風の日 → くちびるがカサカサ、皮がむける → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${LP.sky}"/>` + cloud(200, 560, 0.8, '#fff', 0.9) + cloud(900, 620, 0.6, '#fff', 0.8);
      out += `<path d="M 0 1190 Q 270 1140 540 1190 T 1080 1180 L 1080 1920 L 0 1920 Z" fill="#fbfdff"/><path d="M 0 1190 Q 270 1140 540 1190 T 1080 1180" fill="none" stroke="#cfe0ec" stroke-width="5"/>`;
      for (let i = 0; i < 6; i++) { const a = ((t * 0.45 + i / 6) % 1), y = 540 + i * 110, x = -260 + a * 1500; out += `<path d="M ${f1(x)} ${y} q 60 -26 120 0 t 120 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${f1(Math.sin(a * Math.PI) * 0.9)}"/>`; }
      out += g(snow(t, 44), { y: 400 });
      const dry = eio(prog(t, c1 + 0.2, 2.6));
      out += pop(mouthZoom('vhz', 290, lips(dry * 0.95)), t, 0.2, 540, 850);
      out += head('ふゆの つめたい かぜの ひ', t, c0 + 0.2, c1 - 0.1, C.blueUi, 46);
      out += head('くちびるが カサカサ', t, c1 + 0.3, c2 - 0.1, C.redUi, 48);
      out += pop(badge('かわが むける', { fill: C.ochre, size: 42 }), t, cueF(1, 0.55), 800, 1190, { end: c2 - 0.1 });
      out += head('どうして カサカサに なりやすい？', t, c2 + 0.2, 1e9, C.redUi, 42);
      out += pop(ctext(0, 0, '？', { size: 170, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` }), t, cueF(2, 0.4), 900, 600);
      return out;
    },
    // 2. いちばん外がわに「角質層」→ 水分がにげないようにする ふた → くちびるの角質層は うすい
    thin(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const mv = eio(prog(t, c2 - 0.3, 0.8)), cx = lerp(540, PL, mv), cs = lerp(1.2, PS, mv), cy = lerp(880, PY, mv);
      out += g(skinSec('vts1', t, 4, LP.cheekT, { hi: win(t, c0 + 1.4, c1 - 0.2, 0.3) }), { x: cx, y: cy, s: cs });
      out += g(panelTitle(cheekIcon(), 'ほっぺ', C.accent), { x: cx, y: lerp(560, TY, mv), s: lerp(1, 0.85, mv) });
      // ふた：水は外へ出られない
      const lid = win(t, c1 + 0.2, c2 - 0.3, 0.3);
      if (lid > 0) for (let i = 0; i < 3; i++) { const a = ((t * 0.7 + i / 3) % 1), x = 540 - 180 + i * 180, y = 880 + 130 - Math.sin(a * Math.PI) * 100; out += g(arrowR(x, 880 + 150, x, y, C.blueUi, 9), { o: lid * 0.9 }); }
      const k2 = prog(t, c2 + 0.1, 0.5);
      if (k2 > 0) {
        out += g(g(skinSec('vts2', t, 1, LP.lipT, { hi: win(t, cueF(2, 0.4), 99, 0.3), esc: prog(t, cueF(2, 0.6), 1.0) * 0.45 }), { x: PR, y: PY, s: PS }) + g(panelTitle(lipIcon(), 'くちびる', C.redUi), { x: PR, y: TY, s: 0.85 }), { o: k2 });
        out += note('くちびるは ふたが うすい！', t, cueF(2, 0.4), 1e9, C.redUi, 1150, 48);
      }
      out += head('いちばん そとの「かくしつそう」', t, c0 + 0.6, c1 - 0.1, C.ochre, 42);
      out += head('みずを にがさない ふた', t, c1 + 0.3, c2 - 0.1, C.blueUi, 46);
      out += head('くちびるの かくしつそうは うすい', t, c2 + 0.3, 1e9, C.redUi, 42);
      return out;
    },
    // 3. ほっぺには汗やあぶらを出すところ → くちびるには汗を出すところがなく、あぶらを出すところも少ない → 水分がにげやすい
    glands(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const gl = prog(t, c0 + 0.6, 0.6), esc = prog(t, c2 + 0.3, 1.0);
      out += g(skinSec('vgs1', t, 4, LP.cheekT, { glands: gl, esc: esc * 0.15 }), { x: PL, y: PY, s: PS }) + g(panelTitle(cheekIcon(), 'ほっぺ', C.accent), { x: PL, y: TY, s: 0.85 });
      out += g(skinSec('vgs2', t, 1, LP.lipT, { esc: 0.3 + esc * 0.7 }), { x: PR, y: PY, s: PS }) + g(panelTitle(lipIcon(), 'くちびる', C.redUi), { x: PR, y: TY, s: 0.85 });
      const n1 = prog(t, c0 + 1.2, 0.3);
      out += g(g(badge('あせ', { fill: LP.sweat, size: 36 }), { x: PL - 140, y: PY + 250 }) + g(badge('あぶら', { fill: '#c9921a', size: 36 }), { x: PL + 120, y: PY + 250 }), { o: n1 });
      out += g(`<path d="M ${PL - 144} ${PY + 222} L ${PL - 144} ${PY + 180} M ${PL + 126} ${PY + 222} L ${PL + 126} ${PY + 150}" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`, { o: n1 });
      // くちびる：汗の出口は ない、あぶらの出口は すくない
      const x1 = prog(t, c1 + 1.0, 0.3), x2 = prog(t, cueF(1, 0.55), 0.3);
      out += g(g(batsu(30), { x: PR - 120, y: PY + 90 }) + g(badge('あせ：ない', { fill: C.redUi, size: 34 }), { x: PR - 110, y: PY + 250 }), { o: x1 });
      out += g(g(`<ellipse rx="22" ry="28" fill="${LP.oil}" stroke="#e0a92a" stroke-width="5" opacity="0.6"/>`, { x: PR + 130, y: PY + 90 }) + g(badge('あぶら：すこし', { fill: '#c9921a', size: 34 }), { x: PR + 70, y: PY + 320 }), { o: x2 });
      out += head('ほっぺ：あせや あぶらを だす', t, c0 + 0.4, c1 - 0.1, C.accent, 44);
      out += head('くちびる：あせ なし・あぶら すこし', t, c1 + 0.4, c2 - 0.1, C.redUi, 40);
      out += head('くちびるは みずが にげやすい', t, c2 + 0.3, 1e9, C.blueUi, 44);
      return out;
    },
    // 4. 冬のつめたい空気は、ふくめる水が もともと少ない
    winter(t) {
      const c0 = cue(0);
      let out = `<rect width="${W}" height="1920" fill="${LP.sky}"/>` + g(snow(t, 44, 0.8), { y: 400 });
      out += g(airBox('あたたかい くうき', LP.warm, LP.warmL, 18, t, 0.2, { sub: 'みずを たくさん', subCol: '#b5661a' }), { x: 275, y: 820, s: 0.85, o: 0.9 });
      out += g(airBox('つめたい くうき', LP.cold, LP.coldL, 5, t, c0 + 0.8, { few: true, slots: prog(t, c0 + 0.4, 0.4), sub: 'みずが すこし', subCol: C.blueUi }), { x: 805, y: 820, s: 0.85 });
      out += pop(g(lips(0.9), { s: 0.5 }), t, cueF(0, 0.5), 540, 1160);
      out += head('ふゆの くうきは みずが すくない', t, c0 + 0.3, 1e9, C.blueUi, 42);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${LP.sky}"/>` + g(snow(t, 40, 0.8), { y: 400 });
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ふたが うすくて', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('みずが にげやすい！', 84, C.redUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(lips(0.9), { s: 0.7 }), t, 0.9, 540, 1090);
    return out;
  },
};
})();
