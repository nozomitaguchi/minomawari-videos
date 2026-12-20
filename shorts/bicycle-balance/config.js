// じてんしゃ ショート：縦の画面（1080×1920）用に描いた場面。道具（じてんしゃ・うしろから みた じてんしゃ・からだの おもさの せん）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const roadV = (t, GY) => {
  let o = `<linearGradient id="bkskyv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="${W}" height="${GY}" fill="url(#bkskyv)"/>`;
  o += cloud(260, 470, 0.7, '#fff', 0.9);
  o += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="#d9d2c0"/><rect x="0" y="${GY - 12}" width="${W}" height="24" fill="#9ccf8a"/><rect x="0" y="${GY}" width="${W}" height="8" fill="#bfb69e"/>`;
  return o;
};
const behindV = (t, hz) => {
  let o = `<linearGradient id="rbskyv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="${W}" height="${hz}" fill="url(#rbskyv)"/>`;
  o += cloud(220, 470, 0.6, '#fff', 0.9) + `<rect x="0" y="${hz}" width="${W}" height="${1920 - hz}" fill="#bfe0ad"/>`;
  o += tree(150, hz + 6, 0.6, '#8cc48a') + tree(900, hz + 6, 0.7, '#7fba86');
  o += `<path d="M 480 ${hz} L 600 ${hz} L 1300 1920 L -220 1920 Z" fill="${BL.road}"/>`;
  for (let i = 0; i < 6; i++) { const f = ((i + t * 0.9) % 6) / 6, f2 = f * f, y = hz + (1920 - hz) * f2, w = 5 + 30 * f2, h = 12 + 120 * f2; o += `<rect x="${f1(540 - w / 2)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="#fff" opacity="0.85"/>`; }
  return o;
};

window.SHORT = {
  words: ['自転車', '倒れます', 'まっすぐ', '倒れない', 'ハンドル', '右へ', '前のタイヤ', '体の下'],
  capMax: 11,
  override: {
    // 1. 止めてある自転車は、スタンドを立てないとすぐ倒れる。でも、こいで走りだすと、まっすぐ立って進む。どうして倒れない？
    hook(t) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), GYr = 1060;
      let out = '';
      const bk = prog(t, c1 - 0.5, 0.5);
      if (bk < 1) {
        const bs = 3.4, bx = 540 - 46 * bs, by = 960, r = 30 * bs, GY = by + r, mid = bx + 46 * bs;
        let a = `<rect width="${W}" height="1920" fill="${C.paper}"/><rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${BK.gnd}"/><rect x="0" y="${GY}" width="${W}" height="8" fill="${BK.gndD}"/>`;
        const tf = cueF(0, 0.55), f = clamp((t - tf) / 0.9), fall = f * f;
        const k = lerp(1, 0.13, fall), wob = t < tf ? Math.sin(t * 5) * 1.6 * clamp(t / 1.2) : 0;
        a += `<ellipse cx="${mid}" cy="${GY + 10}" rx="${f1(250 + 60 * (1 - k))}" ry="${f1(12 + 60 * (1 - k))}" fill="#3d311f" opacity="0.14"/>`;
        a += `<g transform="translate(${mid} ${GY}) rotate(${f1(wob)}) skewX(${f1(-18 * (1 - k))}) scale(1 ${f1(k)}) translate(${-mid} ${-GY})">${bike(bx, by, bs, { crank: 30 })}</g>`;
        a += lab(540, 470, 'とめて ある じてんしゃ', win(t, 0.4, tf + 0.3, 0.3), { col: C.ink, size: 46 });
        a += burst(800, 700, 'パタン', t, tf + 0.8, { col: C.redUi, size: 64 });
        out += g(a, { o: 1 - bk });
      }
      if (bk > 0) {
        const s = 3.4, X = 540 - 46 * s, Y = GYr - 30 * s, tb = t - (c1 - 0.5), w = 250, rot = w * tb, crank = 25 + (w / 1.727) * tb;
        let b = roadV(t, GYr);
        for (let i = 0; i < 5; i++) { const x = wrapX(i * 250 - rad(w) * 30 * s * tb, 1250) - 130; b += `<rect x="${f1(x)}" y="${GYr + 66}" width="130" height="14" rx="7" fill="#fff" opacity="0.85"/>`; }
        b += speedLines(X - 150, 800, 1, t);
        b += bike(X, Y, s, { rot, crank, rider: true });
        b += lab(540, 470, 'まっすぐ たって すすむ', prog(t, cueF(1, 0.5), 0.3), { col: C.accent, size: 48 });
        b += pop(bigQ(150), t, c3 + 0.5, 880, 600);
        b += kidShow('S', t, 110, 1250, { s: 0.5, start: c2 - 0.9, n: 0, side: 'right', size: 36, look: [7, -3] });
        out += g(b, { o: bk });
      }
      return out;
    },
    // 2. 右へ倒れかけたら、ハンドルを右へ。前のタイヤが右へ曲がって進み、倒れかけた体の下へもどる。倒れそうな方へハンドルを切って、タイヤを体の下へ。だから倒れない
    steer(t) {
      const c = [0, 1, 2, 3].map(k => cue(k)), GY = 1235, S = 1.5, L = 16, D = Math.sin(rad(L)) * 250 * S, CX = 540;
      let out = behindV(t, 700);
      let lean = 0, steer = 0, cx = CX;
      if (t < c[3]) {
        const a = eio(prog(t, c[0] + 0.1, 1.3)), b = eio(prog(t, cueF(0, 0.55), 0.8)), m = eio(prog(t, c[1] + 0.5, 3.0));
        lean = L * a * (1 - m); steer = b * (1 - eio(prog(t, c[1] + 2.2, 1.4))); cx = CX + D * m;
      } else {
        const t1 = c[3] + 0.5, a = eio(prog(t, t1, 1.1)), b = eio(prog(t, t1 + 0.9, 0.7)), m = eio(prog(t, t1 + 1.7, 2.4));
        lean = -L * a * (1 - m); steer = -b * (1 - eio(prog(t, t1 + 3.0, 1.2))); cx = CX + D - D * m;
      }
      const gO = win(t, c[1] + 0.5, c[3] - 0.2, 0.4);
      out += g(`<rect x="${CX - 13}" y="${GY - 6}" width="26" height="14" rx="7" fill="${BK.ink}" opacity="0.3"/>` + arrow2(CX + 30, GY + 28, CX + D - 6, GY + 28, BK.tireD, 9), { o: gO });
      out += `<ellipse cx="${f1(cx)}" cy="${GY + 6}" rx="70" ry="12" fill="#3d311f" opacity="0.18"/>`;
      out += rearBike(cx, GY, S, { lean, steer });
      out += comDrop(cx, GY, S, lean, prog(t, c[0] - 0.1, 0.4));
      const hO = win(t, cueF(0, 0.55), c[1] + 2.4, 0.3), hL = t > c[3] ? win(t, c[3] + 1.4, c[3] + 3.6, 0.3) : 0;
      const hx = cx + Math.sin(rad(lean)) * 268 * S, hy = GY - Math.cos(rad(lean)) * 268 * S + 30;
      out += g(arcArrow(hx, hy + 150, 190, 250, 292, BL.com, 12, 1), { o: hO }) + g(arcArrow(hx, hy + 150, 190, 290, 248, BL.com, 12, -1), { o: hL });
      const stO = 1 - prog(t, c[3] - 0.3, 0.3);
      out += lab(540, 420, '① みぎへ たおれそう', prog(t, c[0] + 0.3, 0.3) * stO, { col: BL.com, size: 38 });
      out += lab(540, 487, '② ハンドルを みぎへ', prog(t, cueF(0, 0.55), 0.3) * stO, { col: C.ink, size: 38 });
      out += lab(540, 554, '③ タイヤが からだの したへ', prog(t, cueF(1, 0.5), 0.3) * stO, { col: BK.tireD, size: 38 });
      out += tag(cx + Math.sin(rad(lean)) * 250 * S + 14, GY - Math.cos(rad(lean)) * 250 * S, 880, 720, 'からだの おもさ', win(t, c[0] + 0.6, c[1] + 0.3, 0.3), { col: BL.com, size: 36 });
      out += lab(540, 430, 'たおれそうな ほうへ ハンドル', prog(t, c[3] + 0.4, 0.3), { col: C.ink, size: 42 });
      out += lab(540, 492, 'タイヤが からだの したへ もどる', prog(t, c[3] + 2.4, 0.3), { col: BK.tireD, size: 42 });
      out += kidShow('B', t, 960, 1250, { s: 0.5, start: c[2] - 0.8, n: 0, side: 'left', size: 36, end: c[3] + 0.3 });
      return out;
    },
  },
  outro(t) {
    const s = 3.4;
    let out = roadV(t, 1060) + bike(540 - 46 * s, 1060 - 30 * s, s, { rot: t * 250, crank: t * 145, rider: true }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'たおれそうな ほうへ', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ハンドルが きれる！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('のる ときは ヘルメットを かぶろうね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
