// おなかのグー ショート：縦の画面（1080×1920）用に描いた場面。道具（胴と胃・腸・のびた腸・音の波）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
// 子ども（この回の本編は kidShow より前の作り方なので、かんたんな出し方）。(x, y) は足もと
const kid = (who, t, x, y, s, start, end = 1e9, look = [0, 0]) => { const o = win(t, start, end, 0.3); if (o <= 0) return ''; const T = !!lineOf(who);
  const body = (who === 'S' ? sister : brother)(NOW.t, { pose: T ? (who === 'B' ? 'cheer' : 'point') : 'stand', eyes: 'wide', mouth: T ? 'open' : 'o', talk: T, look, hop: T && who === 'B' ? Math.abs(Math.sin(NOW.t * 9)) * 14 : 0 });
  return g(body, { x, y, s: s * lerp(0.6, 1, back(prog(t, start, 0.35))), o }); };
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });

window.SHORT = {
  words: ['グー', '大きな音', '何が', '胃', '腸', '筋肉', 'しぼるように', '歯みがき粉', '液体', 'ガス', 'ゴロゴロ', 'からっぽ', 'ひびいて'],
  capMax: 11,
  override: {
    // 1. しずかなときに「グー」。何が鳴っている？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/><rect x="0" y="1180" width="${W}" height="740" fill="#efe3cc"/>`;
      out += `<rect x="120" y="900" width="560" height="36" rx="10" fill="#c9a77c"/><rect x="150" y="936" width="28" height="250" fill="#b8946a"/><rect x="622" y="936" width="28" height="250" fill="#b8946a"/>`;
      out += `<path d="M 270 890 L 400 874 L 400 898 L 270 902 Z M 400 874 L 530 890 L 530 902 L 400 898 Z" fill="#fff" stroke="${C.line}" stroke-width="3"/>`;
      const sT = talking('S');
      out += `<g transform="translate(560 1250) scale(0.5)">${sister(NOW.t, { pose: sT ? 'point' : 'stand', eyes: t > cue(0) + 0.6 ? 'wide' : 'open', mouth: sT ? 'open' : (t > cue(0) + 0.6 ? 'o' : 'smile'), talk: sT, look: [6, 4] })}</g>`;
      out += `<g transform="translate(860 1250) scale(0.46)">${brother(NOW.t + 1, { pose: 'stand', eyes: t > cue(0) + 0.6 ? 'wide' : 'open', mouth: 'o', look: [-8, 4] })}</g>`;
      out += guu(880, 800, t, cue(0) + 0.6, 100) + guu(900, 840, t, cue(1) + 1.2, 80);
      out += g(soundWaves(930, 1060, t, 0.7), { o: win(t, cue(0) + 0.6, cue(0) + 2.8, 0.2) + win(t, cue(1) + 1.2, cue(1) + 3.4, 0.2) });
      out += g(text(0, 0, 'しーん', { size: 54, w: 900, fill: C.muted }), { x: 540, y: 560, o: win(t, 0.1, cue(0) + 0.5, 0.3) });
      out += sayBubble('S', 420, 920, { tail: 'right', size: 40 });
      out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 540, y: 600, o: win(t, cue(3), cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 胃と腸のかべは筋肉。根元から順に しぼるように縮んで、中身を先へ。歯みがき粉のチューブ
    tube(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, cue(2) - 0.3, 0.4);
      if (aO > 0) {
        let a = g(torso(t, { inner: prog(t, cue(0) + 0.2, 0.6), glowStomach: win(t, cue(0) + 1.2, cue(1), 0.3), glowGut: win(t, cue(0) + 2.4, cue(1), 0.3) }), { x: 480, y: 830, s: 0.95 });
        a += callout(480 + 110, 830 - 150, 840, 560, 'い', prog(t, cue(0) + 1.2, 0.3), { col: GT.wallDark, size: 50 });
        a += callout(480 + 110, 830 + 110, 830, 1060, 'ちょう', prog(t, cue(0) + 2.4, 0.3), { col: GT.wallDark, size: 50 });
        a += g(badge('かべは きんにく', { fill: GT.wallDark, size: 46 }), { x: 540, y: 450, o: prog(t, cue(1) + 0.4, 0.3) });
        out += g(a, { o: aO });
      }
      const bO = win(t, cue(2) - 0.3, cue(3) - 0.2, 0.4);
      if (bO > 0) {
        const wx = lerp(60, 1040, ((t - cue(2)) * 0.36) % 1);
        let b = gutTube(20, 1060, 800, 240, t, { wx, sq: 0.75, liquid: 0.3, gas: 0, seed: 2 });
        b += arrow2(wx + 110, 620, wx + 270, 620, C.accent, 12);
        b += g(badge('ねもとから じゅんに しぼる', { fill: C.accent, size: 44 }), { x: 540, y: 450, o: prog(t, cue(2) + 0.4, 0.3) });
        out += g(b, { o: bO });
      }
      const cO = prog(t, cue(3) - 0.3, 0.4);
      if (cO > 0) {
        const sq = eio(prog(t, cue(3) + 0.5, 2.6));
        let c = `<path d="M 0 -80 L 700 -60 Q 720 0 700 60 L 0 80 Z" fill="#e8eef4" stroke="#9aa5b1" stroke-width="6"/>`;
        c += `<rect x="700" y="-40" width="60" height="80" rx="10" fill="#4a7fb0"/>`;
        c += `<path d="M 760 -16 Q ${800 + sq * 120} -20 ${820 + sq * 140} 0 Q ${800 + sq * 120} 20 760 16 Z" fill="#fff" stroke="#c9d6e0" stroke-width="4"/>`;
        c += `<g transform="translate(${lerp(40, 560, sq)} 0)"><rect x="-40" y="-110" width="80" height="220" rx="36" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="6"/></g>`;
        c += `<rect x="0" y="-80" width="${lerp(40, 560, sq)}" height="160" fill="#c9d6e0" opacity="0.6"/>`;
        out += g(c, { x: 60, y: 800, s: 1.0, o: cO });
        out += g(badge('はみがきこの チューブ と おなじ', { fill: C.blueUi, size: 42 }), { x: 540, y: 450, o: prog(t, cue(3) + 0.3, 0.3) });
      }
      return out;
    },
    // 3. 中には液体とガス。縮む波がガスと液体を押し流すと、ゴロゴロ
    sound(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const run = t > cue(1) ? ((t - cue(1)) * 0.36) % 1.2 : -1;
      const wx = run < 0 ? -1e9 : lerp(-60, 1140, run / 1.2);
      out += gutTube(20, 1060, 780, 280, t, { wx, sq: 0.8, liquid: 0.35, gas: 7, push: run < 0 ? 0 : 1, seed: 4 });
      out += callout(330, 870, 260, 1080, 'えきたい', prog(t, cue(0) + 0.8, 0.3), { col: '#c08a1a', size: 44 });
      out += callout(600, 720, 640, 520, 'ガス', prog(t, cue(0) + 1.6, 0.3), { col: '#9a7b70', size: 44 });
      if (run >= 0) {
        const px = Math.min(820, Math.max(260, wx + 160));
        out += g(text(0, 0, 'ゴロゴロ', { size: 70, w: 900, fill: C.redUi }), { x: px, y: 1060 + Math.sin(t * 18) * 4, o: prog(t, cue(1) + 0.8, 0.3) });
        out += soundWaves(Math.min(980, wx + 220), 780, t, 0.8);
      }
      out += at('ガスと えきたいを おしながすと…', t, cue(1) + 0.3, 1e9, C.redUi, 450, 42);
      out += kid('B', t, 940, 1250, 0.4, cue(2) - 0.8) + sayBubble('B', 760, 1000, { tail: 'right', size: 40 });
      return out;
    },
    // 4. からっぽのときは、音をやわらげる食べものがないので、ひびいて大きく
    empty(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const wx1 = lerp(0, 1080, ((t * 0.3) % 1));
      out += gutTube(20, 900, 800, 260, t, { wx: wx1, sq: 0.7, liquid: 0.22, gas: 5, seed: 6 });
      out += at('からっぽ', t, 0.3, 1e9, C.ink, 450, 52);
      out += g(soundWaves(910, 800, t, 1.2, C.redUi), { o: prog(t, cue(0) + 0.8, 0.3) });
      out += pop(badge('たべものが ないので ひびいて おおきい', { fill: C.redUi, size: 40 }), t, cue(0) + 2.0, 540, 1160);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(torso(t, { inner: 1, glowGut: 1 }), { x: 540, y: 800, s: 0.95 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'いや ちょうが ガスと えきたいを', { size: 54, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'おしながす おと！', { size: 86, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
