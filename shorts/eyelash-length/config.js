// まつげ ショート：縦の画面（1080×1920）用に描いた場面。道具（かみが のびる こ・まつげの め・ひめくり）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const bg = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const head = (str, t, st, { col = C.ink, size = 56, end = 1e9 } = {}) => pop(text(0, 0, str, { size, w: 900, fill: col }), t, st, 540, 450, { end });

window.SHORT = {
  words: ['髪の毛', 'まつ毛', '短いまま', 'のびる時期', '2年から6年', '何年も', '34日', '1か月', '3か月', '何日のびつづけるか'],
  capMax: 11,
  override: {
    // 1. かみは のびるのに、まつげは みじかいまま。どうして？
    hook(t) {
      let out = bg();
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      const hk = eio(prog(t, c0 + 1.0, Math.max(2, cueE(0) - c0 - 1.6)));
      out += g(portrait('hkpv', lerp(150, 520, hk), t, 0, 0), { x: 270, y: 690, s: 0.7 });
      out += pop(badge('かみは どんどん のびる', { fill: C.accent, size: 34 }), t, c0 + 0.6, 280, 440);
      const eO = prog(t, c1 - 0.2, 0.5);
      if (eO > 0) {
        out += g(card(780, 500) + g(lashEye('hkev', LASH_BASE), { x: 0, y: 40, s: 0.92 }), { x: 790, y: 700 - (1 - eo(eO)) * 30, o: eO, s: 0.52 });
        out += pop(badge('まつげは みじかいまま', { fill: C.redUi, size: 34 }), t, c1 + 0.9, 790, 530);
      }
      out += kidShow('B', t, 930, 1250, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'left', size: 36 });
      const qk = prog(t, c3 + 1.2, 0.4);
      out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), { x: 560, y: 1100, o: qk, s: Math.max(back(qk), 0.001), r: -8 });
      return out;
    },
    // 2. かみの のびる じきは 2ねん〜6ねん。なんねんも のびるから ながく なる
    hair(t) {
      let out = bg();
      const c0 = cue(0), c1 = cue(1);
      const T0 = c0 + 1.6, STEP = Math.max(0.45, (cueE(0) - T0 - 0.2) / 6);
      const yr = clamp((t - T0) / STEP, 0, 6), n = Math.min(6, Math.floor(yr) + 1);
      out += head('かみの「のびる じき」', t, 0.3);
      out += g(portrait('hrpv', lerp(150, 540, eio(yr / 6)), t, 0, 0), { x: 290, y: 730, s: 0.75 });
      out += pop(cal(t < T0 ? '…' : n + 'ねんめ', 'のびる じき', { col: GROW, w: 380, size: 84 }), t, 0.6, 790, 680);
      for (let i = 0; i < 6; i++) {
        const x = 540 - 340 + i * 136, k = clamp(yr - i);
        out += pop(`<rect x="-60" y="-40" width="120" height="80" rx="16" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/>` +
          `<rect x="-60" y="-40" width="${Math.max(0.001, 120 * k)}" height="80" rx="16" fill="${GROW}"/>` + text(0, 3, i + 1, { size: 44, w: 900, fill: k > 0.5 ? '#fff' : C.muted }), t, 0.8 + i * 0.08, x, 1040);
      }
      const bk = prog(t, T0 + STEP * 6 - 0.3, 0.5);
      out += g(`<path d="M ${540 - 340 + 136 - 60} 1092 L ${540 - 340 + 136 - 60} 1110 L ${540 + 340 + 60} 1110 L ${540 + 340 + 60} 1092" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
        text(540 + 68, 1156, '2ねん 〜 6ねん', { size: 52, w: 900, fill: GROW }), { o: bk });
      out += pop(badge('なんねんも のびる から ながく なる', { fill: C.accent, size: 38 }), t, c1 + 0.8, 540, 1232);
      return out;
    },
    // 3. まつげの のびる じきは やく 34にち。3かげつ くらいで はえかわる
    lash(t) {
      let out = bg();
      const c0 = cue(0), c2 = cue(2), HI = 6;
      const T0 = c0 + 1.4, D1 = Math.max(2, cueE(0) - T0 - 2.6);
      const day = lerp(1, 34, eio(prog(t, T0, D1))), gk = eio(prog(t, T0, D1));
      const fallK = eio(prog(t, c2 + 0.2, 1.4)), newK = eo(prog(t, c2 + 1.6, 1.8));
      const lens = LASH_BASE.slice(); lens[HI] = 0;
      let eye = lashEye('lsev', lens, { max: 80 });
      if (fallK < 1) eye += g(lashPath(HI, 80 * gk, STOPC, 12), { x: fallK * 60, y: fallK * 330, r: fallK * 50, o: 1 - clamp((fallK - 0.6) / 0.4) });
      if (newK > 0) eye += lashPath(HI, 26 * newK, GROW, 12);
      out += g(card(760, 560) + g(eye, { x: 0, y: 80, s: 0.9 }), { x: 540, y: 730, s: 0.85 });
      const stop = prog(t, T0 + D1, 0.3) * (1 - prog(t, c2, 0.3));
      out += head('まつげの「のびる じき」', t, 0.3, { end: T0 + D1 + 0.2 });
      out += head('やく 34にち ＝ 1かげつ くらい', t, T0 + D1 + 0.3, { col: STOPC, size: 52, end: c2 + 0.1 });
      out += pop(badge('やく 3かげつで はえかわる', { fill: STOPC, size: 44 }), t, c2 + 0.4, 540, 450);
      const phase = t < T0 + D1 ? ['のびる じき', GROW] : t < c2 ? ['ストップ', STOPC] : ['ぬけて はえかわる', C.blueUi];
      out += pop(cal(Math.round(day) + 'にちめ', phase[0], { col: phase[1], w: 400, size: 84 }), t, 0.6, 300, 1120, { s: 0.8 });
      out += g(`<rect x="-70" y="-70" width="140" height="140" rx="34" fill="${STOPC}"/><rect x="-40" y="-12" width="80" height="24" rx="8" fill="#fff"/>`, { x: 470, y: 1030, o: stop, s: Math.max(back(stop), 0.001) * 0.6, r: 8 });
      out += pop(badge('あたらしい まつげが はえる', { fill: GROW, size: 34, pad: 28 }), t, c2 + 1.6, 540, 1000);
      out += kidShow('B', t, 950, 1250, { s: 0.45, start: cue(1) - 0.7, n: 0, bubble: false, end: c2 + 0.2 });
      out += talkBubble('B', 760, 1060, 925, 1100, 40);
      return out;
    },
    // 4. けの ながさの ちがいは「なんにち のびつづけるか」の ちがい
    length(t) {
      let out = bg();
      const c0 = cue(0), BY = 1150;
      out += head('ちがいは「なんにち のびつづけるか」', t, 0.3, { col: C.accent, size: 48 });
      const k = eo(prog(t, 0.6, 2.2));
      const col = (x, name, colr, h, lbl, st) => {
        let s = `<line x1="${x}" y1="${BY}" x2="${x}" y2="${BY - Math.max(1, h * k)}" stroke="${HAIRC}" stroke-width="16" stroke-linecap="round"/>`;
        s += `<rect x="${x - 120}" y="${BY}" width="240" height="20" rx="6" fill="${SKIN2}"/>`;
        s += pop(badge(name, { fill: colr, size: 44, pad: 34 }), t, st, x, BY + 70);
        s += g(text(0, 0, lbl, { size: 46, w: 900, fill: colr }), { x: x + (h > 100 ? 0 : 0), y: BY - h * k - 50, o: prog(t, 1.0, 0.3) });
        return s;
      };
      out += col(300, 'まつげ', STOPC, 40, 'やく 34にち', 0.4);
      out += col(780, 'かみ', C.blueUi, 560, '2〜6ねん', 0.6);
      out += kidShow('S', t, 540, 1250, { s: 0.42, start: c0 + 1.0, n: 0, bubble: false });
      return out;
    },
  },
  outro(t) {
    let out = bg() + g(card(760, 560) + g(lashEye('otev', LASH_BASE), { x: 0, y: 80, s: 0.9 }), { x: 540, y: 820, s: 0.85 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'まつげは のびる じきが', { size: 60, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'みじかい！', { size: 100, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('まつげは ぬかないでね', { fill: C.red, size: 36 }), t, 1.0, 540, 1130);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
