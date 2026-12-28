// オタマジャクシの しっぽ ショート：縦の画面（1080×1920）用に描いた場面。道具（うえから みた オタマジャクシ〜こガエル・しっぽ・はすの は・も）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const waterV = () => `<rect width="${W}" height="1920" fill="#e4f3f1"/>`;
const pondV = (id, t) => {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TD.water}"/><stop offset="1" stop-color="${TD.waterD}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 5; i++) { const f = ((t * 0.18 + i / 5) % 1); o += `<ellipse cx="${150 + i * 210}" cy="${560 + (i % 3) * 250}" rx="${f1(40 + f * 90)}" ry="${f1(14 + f * 30)}" fill="none" stroke="#fff" stroke-width="5" opacity="${f1(0.5 * (1 - f))}"/>`; }
  return o + g(padLeaf(80, 200), { x: 980, y: 560 });
};
const at = (inner, x, y, s, r = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})">${inner}</g>`;

window.SHORT = {
  words: ['オタマジャクシ', 'カエル', '長いしっぽ', 'しっぽ', '切れて落ちる', 'すいとられて', '切れたしっぽ', 'えさを食べなく', '栄養', '半分ほど', 'ホルモン'],
  capMax: 11,
  override: {
    // 1. 池を泳ぐオタマジャクシ → カエルになると長いしっぽがない → しっぽはどこへ消える？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = pondV('vph', t);
      // みぎへ およぐ（あたまが みぎ）
      [[380, 660, 1.15, 0], [190, 870, 0.85, 1.3]].forEach(([x0, y, s, ph]) => { out += at(tad(t + ph), x0 + t * 24, y + Math.sin(t * 1.3 + ph) * 8, s, 90); });
      out += lab(380 + t * 24 - 170, 548, 'ながい しっぽ', win(t, c0 + 1.4, c1 + 0.2, 0.3), { size: 44 });
      out += g(padLeaf(200, 20), { x: 760, y: 1060, o: prog(t, c1 - 0.3, 0.4) });
      out += pop(at(tad(t, { tail: 0, hind: 1, fl: 1, fr: 1, frog: 1 }), 0, 0, 1.5, -90), t, c1 + 0.2, 760, 1060);
      out += pop(lab(0, 0, 'カエル', 1, { size: 44, col: TD.frogD }), t, c1 + 0.5, 760, 880, { end: c2 + 0.2 });
      out += head('すいすい およぐ オタマジャクシ', t, c0 + 0.2, c1 - 0.1, TD.body, 44);
      out += head('カエルには しっぽが ない！', t, c1 + 0.3, c2 - 0.1, TD.frogD, 46);
      out += head('しっぽは どこへ きえるの？', t, c2 + 0.2, 1e9, C.redUi, 46);
      out += pop(bigQ(170), t, cueF(2, 0.4), 330, 1080);
      return out;
    },
    // 2. 足が4本そろっても長いしっぽ → 切れて落ちるのではない → 少しずつ体にすいとられて短くなる → 池で切れたしっぽは見つかっていない
    tail(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = waterV();
      const ST = [[270, 610, 1, 0.2, 0.2], [790, 610, 0.66, 0.45, cueF(2, 0.1)], [270, 990, 0.33, 0.7, cueF(2, 0.4)], [790, 990, 0, 1, cueF(2, 0.7)]];
      ST.forEach(([x, y, tl, fg, t0], i) => { out += pop(at(tad(t + i, { tail: tl, hind: 1, fl: 1, fr: 1, frog: fg, wag: 0.5 }), 0, 0, 1.05), t, t0, x, y); });
      out += g(arrowR(90), { x: 530, y: 640, o: prog(t, ST[1][4] - 0.2, 0.3) });
      out += g(arrowR(90), { x: 530, y: 850, r: 145, o: prog(t, ST[2][4] - 0.2, 0.3) });
      out += g(arrowR(90), { x: 530, y: 1010, o: prog(t, ST[3][4] - 0.2, 0.3) });
      out += tag(270, 800, 600, 860, 'まだ ながい しっぽ', win(t, cueF(0, 0.5), c1 + 0.2, 0.3), { size: 42, col: C.ochre });
      // きれて おちるのでは ない
      const xO = win(t, c1 + 0.2, c2 - 0.2, 0.3);
      if (xO > 0) out += g(at(`<g transform="rotate(60) translate(0 -140)">${tadTail(0.4, 1, 1, TD.body)}</g>`, 800, 700, 1.3) + pop(cross(0, 0, 1.2), t, cueF(1, 0.4), 770, 720), { o: xO });
      out += head('あしが 4ほん そろっても…', t, c0 + 0.2, c1 - 0.1, TD.frogD, 46);
      out += head('きれて おちるのでは ない', t, c1 + 0.2, c2 - 0.1, C.red, 46);
      out += head('からだに すいとられて みじかく', t, c2 + 0.3, c3 - 0.1, C.blueUi, 44);
      out += head('きれた しっぽは みつかって いない', t, c3 + 0.2, 1e9, C.ochre, 40);
      return out;
    },
    // 3. 前足がそろうと、えさを食べなくなる → そのあいだ、しっぽを栄養に → しっぽは体の半分ほどもある
    food(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 330, Y = 720, S = 1.6;
      let out = waterV();
      const mO = 1 - prog(t, c2 - 0.3, 0.4);
      if (mO > 0) {
        out += g(at(tad(t, { tail: 0.75, hind: 1, fl: 1, fr: 1, frog: 0.4, wag: 0.4 }), X, Y, S), { o: mO });
        const aO = win(t, c0 + 0.4, c1 + 0.2, 0.3);
        if (aO > 0) out += g(g(algae(), { x: 800, y: 760, s: 1.5 }) + pop(cross(0, 0, 1.2), t, cueF(0, 0.55), 800, 750) + lab(800, 920, 'えさ（も）', 1, { size: 40 }), { o: aO });
        if (t > c1) for (let i = 0; i < 6; i++) { const f = ((t * 0.55 + i / 6) % 1), y = lerp(Y + 270, Y + 70, f); out += `<circle cx="${f1(X + Math.sin(i * 2.1 + t * 3) * 10)}" cy="${f1(y)}" r="12" fill="${C.yellow}" stroke="#fff" stroke-width="3" opacity="${f1(Math.sin(f * Math.PI) * prog(t, c1, 0.4) * mO)}"/>`; }
        out += g(tag(X + 30, Y + 230, 760, 1060, 'しっぽ → えいよう', win(t, c1 + 0.5, c2 - 0.2, 0.3), { size: 44, col: '#8a6a00' }), { o: mO });
        out += head('えさを たべなく なる', t, c0 + 0.3, c1 - 0.1, C.ink, 48);
        out += head('しっぽを えいように して いる', t, c1 + 0.2, c2 - 0.2, '#8a6a00', 44);
      }
      const bO = prog(t, c2 - 0.1, 0.5);
      if (bO > 0) {
        const BX = 440, BY = 700, BS = 2.0;
        let b = at(tad(t + 2, { wag: 0.3, hl: 0.6 + 0.3 * Math.sin(t * 4) }), BX, BY, BS);
        const br = (y1, y2, col) => `<path d="M 640 ${y1} h 30 V ${y2} h -30" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
        b += br(BY - 82 * BS, BY + 50 * BS, C.ink) + br(BY + 60 * BS, BY + 228 * BS, '#8a6a00');
        b += lab(800, BY - 16 * BS, 'からだ', 1, { size: 44 }) + lab(800, BY + 144 * BS, 'しっぽ', 1, { size: 44, col: '#8a6a00' });
        out += g(b, { o: bO });
        out += head('しっぽは からだの はんぶんほど', t, c2 + 0.2, 1e9, C.blueUi, 44);
      }
      return out;
    },
    // 4. しっぽをちぢめる合図は、体の中から出る「ホルモン」→ 血の中にふえると、体の変化が進む
    hormone(t) {
      const c0 = cue(0), c1 = cue(1), e1 = cueE(1), D = sceneDur(NOW.i), X = 540, Y = 690, S = 1.5;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const tl = lerp(0.8, 0.35, prog(t, c0 + 1.5, D - c0 - 2.5));
      out += at(tad(t, { tail: tl, hind: 1, fl: 1, fr: 1, frog: 0.5, wag: 0.4 }), X, Y, S);
      const hO = prog(t, c0 + 0.6, 0.4), HY = Y - 18 * S;
      for (let i = 0; i < 9; i++) { const f = ((t * 0.4 + i / 9) % 1); out += `<circle cx="${f1(X + Math.sin(i * 2.3) * 44 * (1 - f * 0.6))}" cy="${f1(HY + f * 240)}" r="9" fill="#9a6fd8" opacity="${f1(Math.sin(f * Math.PI) * hO)}"/>`; }
      out += g(`<circle cx="${X}" cy="${HY}" r="${f1(18 + 3 * Math.sin(t * 6))}" fill="#9a6fd8" stroke="#fff" stroke-width="5"/>`, { o: hO });
      out += tag(X, HY, 840, 560, 'ホルモン', prog(t, cueF(0, 0.5), 0.4), { size: 46, col: '#6b46b0' });
      out += tag(X + 10, Y + (55 + 175 * tl * 0.7) * S, 220, 1000, 'しっぽが ちぢむ', prog(t, cueF(0, 0.3), 0.4), { size: 42, col: C.ochre });
      out += head('しっぽを ちぢめる あいず', t, c0 + 0.2, cueF(0, 0.5), C.ochre, 46);
      out += head('あいずは「ホルモン」', t, cueF(0, 0.5) + 0.2, c1 - 0.1, '#6b46b0', 48);
      if (t > c1 - 0.2) {
        const k = lerp(0.2, 0.92, eo(prog(t, c1 + 0.5, e1 - c1 - 0.5)));
        const b = card(560, 250) + ctext(0, -70, 'ちの なかの ホルモン', { size: 40, w: 900, fill: '#6b46b0' }) + `<rect x="-220" y="-24" width="440" height="56" rx="28" fill="#e9e1f6"/><rect x="-220" y="-24" width="${f1(440 * k)}" height="56" rx="28" fill="#9a6fd8"/>` + ctext(0, 80, 'ふえる', { size: 40, w: 900, fill: C.ink });
        out += pop(g(b, { s: 0.9 }), t, c1 + 0.2, 700, 1130);
        out += head('ふえると、へんかが すすむ', t, c1 + 0.2, 1e9, C.accent, 46);
      }
      return out;
    },
  },
  outro(t) {
    let out = waterV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('すこしずつ からだに', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('すいとられて えいように！', 72, C.blueUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(at(tad(t, { wag: 0.4 }), -220, -60, 0.75) + g(arrowR(90), { x: 0, y: 0 }) + at(tad(t, { tail: 0, hind: 1, fl: 1, fr: 1, frog: 1 }), 220, 0, 0.85), t, 0.9, 540, 1080);
    return out;
  },
};
})();
