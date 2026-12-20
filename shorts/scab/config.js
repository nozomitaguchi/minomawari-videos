// かさぶた ショート：縦の画面（1080×1920）用に描いた場面。道具（ひざ・皮ふのたて断面・血小板・赤血球・フィブリン）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
// 皮ふのたて断面（本編の 1920×1080 の絵）を、傷がまん中に来るように置く
const SG = s => `<rect width="${W}" height="1920" fill="${SK.derm}"/><rect width="${W}" height="300" fill="#fbeee4"/><g transform="translate(-420 300)">${s}</g>`;
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });

window.SHORT = {
  words: ['すりむいた', 'かさぶた', '血小板', 'くっつき合って', 'ふさぎます', 'フィブリン', '糸のあみ', '赤い血のつぶ', '乾いて', 'ふた', '茶色', '鉄', 'さびる'],
  capMax: 11,
  override: {
    // 1. ひざをすりむく → 何日かすると かさぶた。かさぶたって何？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const cr = eio(prog(t, cue(1) + 0.4, 2.0));
      out += pop(knee(0, { scrape: 1, crust: cr }), t, 0.3, 560, 820, { s: 1 });
      out += g(text(0, 0, 'いたっ', { size: 70, w: 900, fill: C.redUi }), { x: 820, y: 520, o: win(t, cue(0) + 0.4, cue(1) - 0.2, 0.3) });
      const days = Math.min(5, Math.floor(clamp((t - cue(1) - 0.2) / 0.4, 0, 5)));
      if (t > cue(1)) out += g(`<rect x="-80" y="-80" width="160" height="160" rx="18" fill="#fff" stroke="${C.line}" stroke-width="6"/><rect x="-80" y="-80" width="160" height="44" rx="18" fill="${C.redUi}"/>` + text(0, 22, days + 1, { size: 72, w: 900 }) + text(0, 96, 'にちめ', { size: 30, w: 900, fill: C.muted }), { x: 900, y: 500, o: prog(t, cue(1), 0.3) * (1 - prog(t, cue(3) - 0.3, 0.3)) });
      out += callout(560, 780, 660, 1130, 'かさぶた', prog(t, cue(1) + 2.4, 0.4), { col: SK.crust, size: 52 });
      const sT = talking('S');
      out += pop(`<g transform="scale(0.42)">${sister(NOW.t, { pose: sT ? 'point' : 'stand', eyes: 'wide', mouth: sT ? 'open' : 'smile', talk: sT, look: [7, 0] })}</g>`, t, cue(1) + 2.6, 150, 1250);
      out += sayBubble('S', 330, 980, { tail: 'left', size: 40 });
      out += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: 540, y: 500, o: win(t, cue(3), cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 血小板が集まって、くっつき合って傷の穴をふさぐ
    platelet(t) {
      const pl = eio(prog(t, cue(1) + 0.4, 2.4));
      let s = skin(t, { constrict: 1, bleed: 0.3 * (1 - pl), plug: Math.max(0.15 * prog(t, cue(0) + 1.0, 1), pl) });
      for (let i = 0; i < 10; i++) { const p = ((t * 0.25 + i / 10) % 1), x = lerp(380, NB0 + 40, p), y = VT + 50 + rnd(i, 14) * 40; if (t > cue(0) + 0.4) s += plt(x, y, 1.3, t * 60 + i * 30); }
      s += callout(700, VT + 70, 760, 880, 'けっしょうばん', prog(t, cue(0) + 1.0, 0.3), { col: '#c08a1a', size: 44 });
      let out = SG(s);
      out += at('けっしょうばんが あつまる', t, cue(0) + 0.6, cue(1) + 1.2, '#c08a1a');
      out += at('くっつきあって ふさぐ', t, cue(1) + 1.2, 1e9, '#c08a1a');
      const bT = talking('B');
      out += pop(`<g transform="scale(0.4)">${brother(NOW.t, { pose: bT ? 'cheer' : 'stand', eyes: 'smile', mouth: 'open', hop: bT ? Math.abs(Math.sin(NOW.t * 9)) * 14 : 0 })}</g>`, t, cue(2) - 0.8, 940, 1250);
      out += sayBubble('B', 780, 1010, { tail: 'right', size: 40 });
      return out;
    },
    // 3. フィブリンの糸のあみが広がって、かたまりをしばる。赤い血のつぶも引っかかる
    fibrin(t) {
      const fb = eio(prog(t, cue(0) + 1.2, 3.0));
      let s = skin(t, { constrict: 1, plug: 1, fibrin: fb });
      if (t > cue(1)) for (let i = 0; i < 12; i++) {
        const k = prog(t, cue(1) + 0.3 + i * 0.2, 0.4);
        const y = lerp(VT - 20, SURF + 20, rnd(i, 15)), w = lerp(NB1 - NB0, NX1 - NX0, (VT - y) / (VT - SURF)) - 40;
        s += g(rbc(960 + (rnd(i, 16) - 0.5) * w, y, 1.0), { o: k });
      }
      s += callout(1040, 420, 1110, 860, 'フィブリンの いと', prog(t, cue(0) + 2.0, 0.3), { col: '#b8a050', size: 42 });
      s += callout(930, 480, 880, 860, 'あかい ちの つぶ', win(t, cue(1) + 1.0, 99, 0.3), { col: SK.red, size: 42 });
      let out = SG(s);
      out += at('しっかり しばる', t, cue(0) + 3.6, 1e9, '#b8a050');
      return out;
    },
    // 4. 血のかたまりが乾いて、かたくなったものが かさぶた＝傷のふた
    dry(t) {
      const cl = eio(prog(t, cue(0) + 0.2, 1.4)), br = eio(prog(t, cue(0) + 1.6, 2.6));
      let s = skin(t, { constrict: lerp(1, 0.4, br), clot: cl, brown: br });
      s += callout(1000, SURF + 10, 1060, 880, 'かさぶた', prog(t, cue(0) + 3.0, 0.3), { col: SK.crust, size: 52 });
      const fO = prog(t, cue(1) + 0.3, 0.4);
      s += g(`<path d="M 780 ${SURF - 50} Q 960 ${SURF - 130} 1140 ${SURF - 50}" fill="none" stroke="${C.accent}" stroke-width="10" stroke-dasharray="20 14" stroke-linecap="round"/>`, { o: fO });
      let out = SG(s);
      out += at('かわいて かたく なる', t, cue(0) + 1.4, cue(1) + 0.1, SK.crust);
      out += at('きずの ふた', t, cue(1) + 0.3, 1e9, C.accent, 450, 52);
      return out;
    },
    // 5. 血は赤いのに茶色。赤い色のもとには鉄 → 空気にふれると、さびるように茶色に
    color(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, cue(1) - 0.3, 0.4);
      if (aO > 0) {
        let a = pop(`<path d="M 0 -120 Q 90 0 80 40 Q 70 110 0 110 Q -70 110 -80 40 Q -90 0 0 -120 Z" fill="#d8302a"/>` + text(0, 180, 'ち', { size: 52, w: 900 }), t, cue(0) + 0.3, 250, 760);
        a += pop(knee(0, { crust: 1 }), t, cue(0) + 1.2, 790, 760, { s: 0.5 });
        a += g(text(790, 960, 'かさぶた', { size: 52, w: 900 }), { o: prog(t, cue(0) + 1.4, 0.3) });
        a += g(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), { x: 500, y: 700, o: prog(t, cue(0) + 2.2, 0.3) });
        out += g(a, { o: aO });
      }
      const bO = prog(t, cue(1) - 0.3, 0.4);
      if (bO > 0) {
        let b = pop(rbc(0, 0, 8), t, cue(1) - 0.1, 540, 640);
        b += g(`<circle r="58" fill="#8a8f96" stroke="#5a5f66" stroke-width="8"/>` + text(0, 4, 'てつ', { size: 44, w: 900, fill: '#fff' }), { x: 540, y: 640, o: prog(t, cue(1) + 0.9, 0.3), s: lerp(1.4, 1, eo(prog(t, cue(1) + 0.9, 0.4))) });
        b += g(text(540, 800, 'あかい いろの もと', { size: 44, w: 900, fill: C.redUi }), { o: prog(t, cue(1) + 0.3, 0.3) });
        const air = prog(t, cue(2) + 0.5, 0.5), ch = eio(prog(t, cue(2) + 1.8, 3.0));
        b += g(text(0, 0, 'くうき', { size: 44, w: 900, fill: C.blueUi }) + [0, 1, 2].map(k => `<path d="M ${-120 + k * 80} ${50 + Math.sin(t * 3 + k) * 8} q 20 -16 40 0 t 40 0" fill="none" stroke="${C.blueUi}" stroke-width="6" stroke-linecap="round"/>`).join(''), { x: 840, y: 880, o: air });
        b += g(arrow2(540, 840, 540, 940, C.ink, 12), { o: air });
        b += g(`<rect x="-170" y="-90" width="340" height="180" rx="30" fill="${mix('#d8302a', '#7a4a2e', ch)}"/>` + text(0, 140, ch < 0.5 ? 'あか' : 'ちゃいろ', { size: 46, w: 900 }), { x: 540, y: 1040, o: prog(t, cue(2) + 1.0, 0.4) });
        out += g(b, { o: bO });
        out += at('てつが さびる ときと おなじ', t, cue(2) + 3.0, 1e9, '#8a5a3a');
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(knee(0, { crust: 1 }), { x: 560, y: 880 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ちが かたまって', { size: 66, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'かわいた もの！', { size: 90, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('かさぶたは はがさないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
