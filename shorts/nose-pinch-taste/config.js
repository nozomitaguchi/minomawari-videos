// はなを つまむと あじが わからない ショート：縦の画面（1080×1920）用に描いた場面。道具（前むきの顔・コップ・いちご・りんご・した・よこがおの だんめん・くうきと においの つぶ・のう）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size: fit(str, 960, size, 900) }), t, st, 540, 450, { end: en });
const bg = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const md = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;

window.SHORT = {
  words: ['鼻をつまんで', 'あまい', '何の味', 'いちご味', '5つ', 'いちごらしさ', 'りんごらしさ', '鼻', 'においのセンサー', '何百万', 'のどのおく', '空気の流れ', '止まって'],
  capMax: 11,
  override: {
    // 1. 鼻をつまんでジュースをひとくち → あまいのはわかるのに何の味かわからない →（なにあじ？）→ 手をはなすと「いちご味だ」
    hook(t) {
      let out = bg();
      const FX = 540, FY = 860, rel = t >= cue(3);
      const pinch = rel ? 1 - prog(t, cue(3), 0.4) : prog(t, cue(0) + 0.2, 0.5);
      const sip = t > cue(0) + 0.9 && t < cue(1) - 0.2;
      out += g(cup('#f08aa0'), { x: FX - 250, y: FY + 270 + (sip ? Math.sin(t * 9) * 3 : 0), s: 0.95 });
      out += g(bigFace(t, { pinch, straw: !rel, eyes: rel ? 'smile' : t > cue(1) ? 'wide' : 'open', mouth: rel ? 'open' : 'smile' }), { x: FX, y: FY, s: 0.95 });
      out += head('はなを つまんで ひとくち', t, cue(0) + 0.3, cue(1) - 0.1, C.blueUi, 46);
      out += head('あまいのは わかる けど…', t, cue(1), md(1, 0.45), C.accent, 46);
      out += head('なにあじかは わからない', t, md(1, 0.45), cue(3) - 0.1, C.ochre, 46);
      out += kidShow('S', t, 110, 1250, { s: 0.48, start: cue(2) - 1.0, n: 0, side: 'right', end: cue(3) + 0.3 });
      const rb = md(3, 0.5);
      out += pop(berry(1.0), t, rb, 870, 640);
      out += head('てを はなすと「いちごあじ だ！」', t, cue(3) + 0.1, 1e9, NP.berry, 44);
      return out;
    },
    // 2. 舌でわかる味は、あまい・しょっぱい・すっぱい・にがい・うまみの5つ → いちごらしさ・りんごらしさは舌だけではわからない
    five(t) {
      let out = bg();
      const TX = 300, TY = 860, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
      let tg = `<path d="M -250 -300 L 250 -300 Q 270 40 180 190 Q 0 360 -180 190 Q -270 40 -250 -300 Z" fill="${NP.tongue}" stroke="${NP.tongueDk}" stroke-width="7" stroke-linejoin="round"/><path d="M 0 -280 Q 6 -40 0 150" fill="none" stroke="${NP.tongueDk}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`;
      for (let i = 0; i < 70; i++) { const x = (rnd(i, 1) - 0.5) * 430, y = -270 + rnd(i, 2) * 500; if (Math.abs(x) > 228 - Math.max(0, y) * 0.55 || Math.abs(x) < 14) continue;
        tg += `<circle cx="${F1(x)}" cy="${F1(y)}" r="7" fill="${NP.soft}" opacity="${0.55 + 0.3 * Math.sin(t * 2 + i)}"/>`; }
      out += pop(g(tg, { s: 0.85 }), t, 0.2, TX, TY);
      out += g(ctext(TX, 1200, 'した', { size: 50, w: 900, fill: NP.tongueDk }), { o: prog(t, 0.4, 0.3) });
      out += head('したで わかる あじは…', t, cue(0) + 0.2, cue(1) - 0.1, NP.tongueDk, 46);
      const fo = 1 - prog(t, cue(1) - 0.2, 0.4);
      TASTES.forEach(([s, col], i) => { out += g(pop(badge(s, { fill: col, size: 50, pad: 40 }), t, cue(0) + (0.16 + 0.13 * i) * d0, 760, 560 + i * 112), { o: fo }); });
      out += g(pop(`<circle r="80" fill="${C.ink}"/>` + ctext(0, 4, '5つ', { size: 66, w: 900, fill: '#fff' }), t, cue(0) + 0.86 * d0, 760, 1150), { o: fo });
      // いちごらしさ・りんごらしさ
      out += pop(berry(1.1), t, cue(1) + 0.1, 720, 720) + pop(apple(1.1), t, cue(1) + 0.3 * d1, 920, 980);
      out += qMark(820, 640, t, prog(t, cue(1) + 0.6 * d1, 0.3), 110) + qMark(1000, 880, t + 1, prog(t, cue(1) + 0.6 * d1 + 0.2, 0.3), 110);
      out += head('いちごらしさ・りんごらしさは？', t, cue(1) + 0.2, 1e9, C.ochre, 44);
      return out;
    },
    // 3. 「何の味か」を教えるのは、じつは鼻 → 鼻にはにおいのセンサーが何百万も
    brain(t) {
      let out = bg();
      const OX = 560, OY = 860, S = 1.05, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
      const hi = win(t, cue(0) + 0.3 * d0, cue(1) - 0.1, 0.3), gl = prog(t, cue(1) + 0.2, 0.4) * (0.75 + 0.25 * Math.sin(t * 5));
      out += g(headCut(t, { hiNose: hi, glow: gl }), { x: OX, y: OY, s: S });
      const [nx, ny] = hp(OX, OY, S, [-120, -40]), [sx, sy] = hp(OX, OY, S, [-10, -86]);
      out += tag(170, 1200, 'はな', nx, ny + 30, win(t, cue(0) + 0.3 * d0, cue(1) - 0.1, 0.3), { col: C.blueUi, size: 50 });
      out += head('なにあじかを おしえるのは、はな', t, cue(0) + 0.5 * d0, cue(1) - 0.1, C.blueUi, 44);
      out += tag(540, 1200, 'においの センサー', sx, sy + 20, prog(t, cue(1) + 0.2, 0.3), { col: NP.sensorDk, size: 46 });
      out += head('センサーが なんびゃくまんも ある', t, cue(1) + 0.4 * d1, 1e9, NP.sensorDk, 44);
      return out;
    },
    // 4. かむと口の空気がのどのおくを通って鼻のおくへ → 鼻をつまむと空気の流れが止まる → あまいのはわかっても何の味かはわからない
    pinch(t) {
      let out = bg();
      const OX = 600, OY = 860, S = 1.05, d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
      const tp = cue(1) + 0.12 * d1;
      const pin = prog(t, tp, 0.5), air = prog(t, md(0, 0.3), 0.5), fl = air * (1 - prog(t, tp + 0.4, 0.5));
      const gl = fl * (0.75 + 0.25 * Math.sin(t * 5));
      let in1 = flowDots(P_RETRO, t * 0.22, { n: 10, o: fl, u1: 0.84 }) + smellFlow(P_RETRO, t * 0.22 + 0.05, { n: 5, o: fl, u1: 0.62 }) + smellStay(t, -30, 62, 5, t > tp ? 1 - fl : 0);
      out += g(headCut(t, { glow: gl, food: prog(t, 0.2, 0.4), pinch: pin, eye: pin > 0.5 ? 'closed' : 'open' }) + in1, { x: OX, y: OY, s: S });
      const [px, py] = hp(OX, OY, S, [120, 20]), [hx, hy] = hp(OX, OY, S, [-150, -30]), [tx, ty] = hp(OX, OY, S, [0, 130]), [sx, sy] = hp(OX, OY, S, [30, -90]);
      out += head('かむと くうきが のどの おくから はなへ', t, md(0, 0.25), cue(1) - 0.1, C.blueUi, 42);
      out += tag(880, 1200, 'のどの おく', px, py + 60, win(t, md(0, 0.45), cue(1) - 0.1, 0.3), { col: C.blueUi, size: 44 });
      out += head('はなを つまむと ながれが とまる', t, tp + 0.5, cue(2) - 0.1, C.redUi, 44);
      out += pop(cross(0, 0, 0.55), t, tp + 0.8, hx, hy);
      out += tag(260, 1200, 'した：あまい', tx, ty, prog(t, cue(2) + 0.25 * d2, 0.3), { col: NP.tongueDk, size: 44 });
      out += tag(780, 1200, 'においは とどかない', sx, sy, prog(t, cue(2) + 0.55 * d2, 0.3), { col: C.muted, size: 40 });
      out += head('あまいけど、なにあじか わからない', t, cue(2) + 0.2, 1e9, C.ochre, 44);
      return out;
    },
  },
  outro(t) {
    let out = bg();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('においが はなの おくに', 72, C.ink), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(big('とどかないから！', 92, NP.smell), { x: 540, y: 780, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 920);
    out += pop(berry(0.9), t, 0.9, 420, 1110) + pop(cup('#f08aa0', { s: 0.8 }), t, 1.0, 640, 1110);
    return out;
  },
};
})();
