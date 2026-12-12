// ろくおんした こえ ショート：縦の画面（1080×1920）用。道具（よこむきの あたま・くうきの みち・ほねの みち・スマホ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');

window.SHORT = {
  words: ['録音', 'いつもの声', 'ちがう', '空気', '骨', 'まざった', 'マイク', '空気のふるえ', '家族', '友だち'],
  capMax: 11,
  override: {
    // 1. スマホで ろくおん → きいてみると、あれ？
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, tP = c0 + d0 * 0.6, c1 = cue(1), c3 = cue(3);
      let out = BG('#eaf4ff', '#d7e9ff');
      const PX = 540, PY = 700, PS = 1.45, play = t >= tP, phO = 1 - prog(t, c3, 0.3);
      if (phO > 0) out += g(pop(phoneG(0, 0, PS, play ? 'play' : 'rec', { r: Math.sin(t * 2) * 2 }), t, 0.3, PX, PY), { o: phO });
      const recO = win(t, c0 + 0.3, tP - 0.1, 0.25);
      if (recO > 0) out += arcs(PX, PY + 230, 4, 40, 50, -125, -55, VR.air, 10, recO, (t * 1.3) % 1) + g(BIG('あー', 100, VR.air), { x: 840, y: 860 + Math.sin(t * 5) * 6, o: recO });
      const plO = win(t, tP + 0.1, c3 - 0.1, 0.3);
      if (plO > 0) {
        out += arcs(PX - 110, PY, 3, 50, 60, 150, 210, VR.air, 10, plO, (t * 1.3) % 1) + arcs(PX + 110, PY, 3, 50, 60, -30, 30, VR.air, 10, plO, (t * 1.3) % 1);
        out += g(BIG('あー', 84, VR.airDk), { x: 860, y: 470 + Math.sin(t * 5) * 5, o: plO });
      }
      [[190, 520, 0, -10], [890, 640, 0.25, 12]].forEach(([x, y, dl, r]) => { out += pop(BIG('？', 130, C.ochre), t, c1 + 0.2 + dl, x, y + Math.sin(t * 3 + dl * 9) * 8, { end: c3 - 0.1 }); });
      const eyes = t > c1 ? 'wide' : 'open';
      out += kidShow('S', t, 250, 1250, { s: 0.72, start: 0, n: 1, eyes, bubble: false });
      out += kidShow('B', t, 820, 1250, { s: 0.72, start: 0, n: 0, eyes, side: 'left', size: 42, mouth: t > c0 + 0.3 && t < tP ? 'open' : null });
      out += pop(card(860, 360) + text(0, -110, 'いつもの こえ', { size: 66, w: 900 }) + text(0, 0, '≠', { size: 100, w: 900, fill: C.red }) +
        text(0, 110, 'ろくおんの こえ', { size: 66, w: 900, fill: VR.airDk }) + text(350, 0, '？', { size: 110, w: 900, fill: C.ochre }), t, c3 + 0.2, 540, 680);
      return out;
    },
    // 2. じぶんの こえは、くうきの みち ＋ ほねの みち
    mix(t) {
      const c = cue, d = k => cueE(k) - cue(k);
      let out = BG('#fff3ea', '#ffe5d2');
      const HX = 480, HY = 830, HS = 3.9;
      const speak = t > c(0) + 0.2 && t < cueE(1) + 0.3 ? 1 : 0;
      const kA = prog(t, c(0) + d(0) * 0.3, d(0) * 0.55), kB = prog(t, c(1) + d(1) * 0.3, d(1) * 0.4);
      const gl = Math.max(prog(t, c(0) + d(0) * 0.85, 0.4) * 0.6, prog(t, c(2) + 0.3, 0.5) * (0.8 + 0.2 * Math.sin(t * 5)));
      out += phead(HX, HY, HS, { who: 'S', talk: speak, inner: true, glow: gl, skull: prog(t, c(1), 0.5) });
      out += airLoop(HX, HY, HS, kA) + boneIn(HX, HY, HS, kB);
      out += g(BIG('あー', 76), { x: HX + 80 * HS, y: HY + 52 * HS + Math.sin(t * 5) * 5, o: win(t, c(0) + 0.3, cueE(1) + 0.3, 0.3) });
      out += tag(...hp(HX, HY, HS, 6, 4), 150, 1000, 'うずまき', prog(t, c(0) + d(0) * 0.8, 0.3), { col: VR.cochDk });
      out += pop(badge('くうきの みち', { fill: VR.air, size: 44, pad: 34 }), t, c(0) + d(0) * 0.3, 270, 465);
      out += pop(BIG('＋', 70), t, c(1) + 0.2, 545, 465);
      out += pop(badge('ほねの みち', { fill: VR.bone, size: 44, pad: 34 }), t, c(1) + 0.4, 810, 465);
      out += pop(`<rect x="-420" y="-58" width="840" height="116" rx="28" fill="${VR.cochSoft}" stroke="${VR.coch}" stroke-width="7" filter="url(#shadow)"/>` +
        text(0, 2, '＝ いつもの じぶんの こえ', { size: 54, w: 900, fill: VR.cochDk }), t, c(2) + 0.3, 540, 1215);
      return out;
    },
    // 3. マイクは くうきの ふるえ だけ → ろくおんの こえは、みんなが きいている こえ
    rec(t) {
      const c = cue, d = k => cueE(k) - cue(k);
      let out = BG('#eef8ff', '#dcefff');
      const HX = 300, HY = 740, HS = 3.6, PX = 830, PY = 800, PS = 1.25;
      out += phead(HX, HY, HS, { who: 'S', talk: t < cueE(1) ? 1 : 0, inner: true, glow: 0.7, skull: 1 });
      out += boneIn(HX, HY, HS, prog(t, 0.3, 0.8));
      const m = hp(HX, HY, HS, 49, 22), kA = prog(t, c(0) + 0.4, 1.2);
      out += arcs(m[0], m[1], 3, 40, 70, -28, 22, VR.air, 9, prog(t, 0.4, 0.4) * 0.8, (t * 1.2) % 1);
      out += road(`M ${m[0] + 16} ${m[1]} C ${m[0] + 120} ${m[1] - 60} ${PX - 220} ${PY - 140} ${PX - 112} ${PY - 40}`, VR.air, 12, kA) + (kA >= 0.97 ? arrowHead(PX - 104, PY - 32, Math.atan2(100, 108), VR.air, 32) : '');
      out += phoneG(PX, PY, PS, t > c(1) + d(1) * 0.5 ? 'wave' : 'rec');
      out += tag(PX, PY + 122 * PS, PX, PY + 290, 'マイク', prog(t, c(0) + d(0) * 0.35, 0.3));
      out += pop(badge('マイクは くうきの ふるえ だけ', { fill: VR.airDk, size: 42, pad: 34 }), t, c(0) + d(0) * 0.5, 540, 470, { end: c(1) + d(1) * 0.6 });
      const xo = hp(HX, HY, HS, 50, 40), kO = prog(t, c(1) + 0.3, 0.8);
      out += zig([[xo[0] + 20, xo[1] + 20], [xo[0] + 200, xo[1] + 120]], kO, { amp: 12, step: 22, w: 9, head: 0, o: 0.8 });
      out += pop(cross(0, 0, 0.45), t, c(1) + 1.1, xo[0] + 240, xo[1] + 145, { d: 0.3 });
      out += pop(badge('ほねの みちは はいらない', { fill: VR.boneDk, size: 40, pad: 30 }), t, c(1) + d(1) * 0.4, 330, 1215, { end: c(2) });
      out += pop(badge('ろくおん ＝ くうきの みち だけ', { fill: VR.air, size: 44, pad: 36 }), t, c(1) + d(1) * 0.6, 540, 470);
      // みんなが きいている こえ
      const fo = prog(t, c(2) + 0.1, 0.4);
      if (fo > 0) {
        out += `<rect y="400" width="1080" height="870" fill="#eef8ff" opacity="${0.92 * fo}"/>`;
        out += pop(card(900, 330) + text(0, -95, 'ろくおんの こえ ＝', { size: 62, w: 900, fill: VR.airDk }) + text(0, 5, 'かぞくや ともだちが', { size: 62, w: 900 }) +
          text(0, 105, 'いつも きいている こえ！', { size: 62, w: 900, fill: C.redUi }), t, c(2) + 0.3, 540, 650);
        out += kidShow('S', t, 360, 1250, { s: 0.6, start: c(2) + 0.8, n: 0, bubble: false, eyes: 'wide' });
        out += kidShow('B', t, 720, 1250, { s: 0.6, start: c(2) + 1.0, n: 1, bubble: false, eyes: 'wide' });
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('いつもの こえには', 72), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('ほねの おとが まざる！', 92, VR.boneDk), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'みみの あなに ゆびや ものを いれないでね', { size: 38, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 90, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
