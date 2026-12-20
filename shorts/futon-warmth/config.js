// おふとん ショート：縦の画面（1080×1920）用。道具（上から見たふとん・横から切ったふとん・ねている子・熱のつぶ・空気のつぶ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const f1 = v => (+v).toFixed(1);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const TATAMI = () => `<pattern id="ttv" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${FT.tatami}"/><line x1="0" y1="8" x2="16" y2="8" stroke="${FT.tatamiDk}" stroke-width="2" opacity="0.6"/></pattern>` +
  `<rect width="${W}" height="1920" fill="url(#ttv)"/><rect x="40" y="0" width="24" height="1920" fill="${FT.heri}"/><rect x="${W - 64}" y="0" width="24" height="1920" fill="${FT.heri}"/>`;
const FLOOR = y => `<rect x="0" y="${y}" width="${W}" height="${1920 - y}" fill="${FT.tatami}"/><rect x="0" y="${y}" width="${W}" height="10" fill="${FT.tatamiDk}"/>`;
const arrowUp = (x, y, len, o, col) => o <= 0 ? '' : g(`<path d="M 0 0 L 0 ${-len} M -18 ${-len + 20} L 0 ${-len} L 18 ${-len + 20}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x, y, o });

// 空気の箱（かけぶとんの中を大きくした絵）
const BX0 = 90, BX1 = 990, BY0 = 650, BY1 = 1150, NC = 4, NR = 4;
function fibers(o) {
  if (o <= 0.01) return '';
  const cw = (BX1 - BX0) / NC, ch = (BY1 - BY0) / NR;
  let b = '';
  for (let i = 0; i < 30; i++) {
    const x = BX0 + 30 + rnd(i, 1) * (BX1 - BX0 - 60), y = BY0 + 24 + rnd(i, 2) * (BY1 - BY0 - 48), a = rnd(i, 3) * 6.28, L = 40 + rnd(i, 4) * 60;
    b += `<path d="M ${f1(x - Math.cos(a) * L)} ${f1(y - Math.sin(a) * L)} Q ${f1(x + Math.sin(a) * 26)} ${f1(y - Math.cos(a) * 26)} ${f1(x + Math.cos(a) * L)} ${f1(y + Math.sin(a) * L)}" fill="none" stroke="#e3d6b8" stroke-width="3" stroke-linecap="round"/>`;
  }
  for (let k = 1; k < NC; k++) {
    let d = `M ${BX0 + k * cw} ${BY0}`;
    for (let j = 0; j < 6; j++) d += ` q ${f1((j % 2 ? -1 : 1) * (12 + 6 * rnd(k, j)))} ${f1((BY1 - BY0) / 12)} 0 ${f1((BY1 - BY0) / 6)}`;
    b += `<path d="${d}" fill="none" stroke="#c4a875" stroke-width="7" stroke-linecap="round"/>`;
  }
  for (let j = 1; j < NR; j++) {
    let d = `M ${BX0} ${BY0 + j * ch}`;
    for (let k = 0; k < 8; k++) d += ` q ${f1((BX1 - BX0) / 16)} ${f1((k % 2 ? -1 : 1) * (10 + 6 * rnd(j, k)))} ${f1((BX1 - BX0) / 8)} 0`;
    b += `<path d="${d}" fill="none" stroke="#c4a875" stroke-width="7" stroke-linecap="round"/>`;
  }
  return g(b, { o });
}

window.SHORT = {
  words: ['ひやっ', 'つめたい', 'ぽかぽか', 'あなたの体', '熱を出している', 'にげていきます', 'にがしにくく', 'わたのすき間', '伝えにくい', '熱を運んで', '細い糸', '小さな部屋', '動かない空気'],
  override: {
    // 1. 入ると ひやっ → だんだん ぽかぽか
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      const FX = 540, FY = 470, FS = 0.82;
      let out = TATAMI();
      const pull = eo(prog(t, c0 + 1.3, 0.9));
      const cold = prog(t, c0 + 2.4, 0.4) * (1 - prog(t, c2 + 0.8, 2.0));
      const warm = eio(prog(t, c2 + 1.4, 3.0));
      const shk = cold * Math.sin(t * 38) * 4;
      out += futonTopUnder(FX, FY, FS);
      const [footY, ks] = topKid('B', FY, FS);
      out += g(kidShow('B', t, FX, footY, { s: ks, start: 0, n: 0, enter: 'pop', act: 'nod', bubble: false, mouth: cold > 0.5 ? 'o' : null, eyes: warm > 0.6 ? 'smile' : cold > 0.5 ? 'wide' : 'open' }), { x: shk });
      out += g(futonTopOver(FX + shk, FY, FS, { tint: warm - cold, dy: (1 - pull) * 420 }), { o: prog(t, c0 + 1.3, 0.35) });
      out += shakeLines(FX, FY + 300, 180, t, cold, FT.coldDk, 300);
      [[150, 640, 1.3], [935, 720, 1.5], [150, 990, 1.1], [935, 1040, 1.0]].forEach(([x, y, s], i) => { out += coldMark(x, y, s, t + i, cold); });
      out += talkBubble('B', 800, 480, FX + 70, FY + 112 * FS);
      out += pop(BIG('ひやっ', 110, FT.coldDk), t, c0 + 2.5, 540, 1200, { end: c2 + 0.8 });
      [[150, 720], [935, 800], [160, 1060], [930, 1080]].forEach(([x, y], i) => { out += heatLines(x, y, t + i, warm * (1 - prog(t, c3 + 0.4, 0.4)), FT.warmDk); });
      out += pop(BIG('ぽかぽか', 104, FT.warmDk), t, c2 + 3.0, 540, 1200, { end: c3 + 0.4 });
      out += pop(bigQ(150), t, c3 + 0.4, 150, 620);
      out += g(bigQ(120), { x: 935, y: 700, o: prog(t, c3 + 1.0, 0.3), r: 12 });
      out += pop(badge('なんで？', { fill: C.ochre, size: 56, pad: 40 }), t, c3 + 1.4, 540, 1200);
      return out;
    },
    // 2. 熱を出しているのは体 → そのままだと にげる → ふとんが にがしにくくする
    heater(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const FL = 1040, X = 180, Y = FL + 20, S = 0.9, H = 70;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + FLOOR(FL);
      const lift = eio(prog(t, c2 + 0.2, 0.8)) * (1 - eio(prog(t, c3 + 0.3, 0.9)));
      const warm = eio(prog(t, 0.4, 3.0)) * (1 - lift) + 0.3 * lift;
      out += sideShiki(X, Y, S, H);
      out += lyingKid(X, Y, S, H, t, { eyes: lift > 0.5 ? 'open' : 'closed', mouth: lift > 0.5 ? 'flat' : 'smile', cold: lift, glow: prog(t, c0 + 0.8, 0.6) });
      // 熱のつぶ：ふとんがあると中にとどまる／ないと上へにげる
      const hO = prog(t, c0 + 1.2, 0.5), rise = lerp(24, 430, lift);
      for (let i = 0; i < 10; i++) {
        const ph = (t * 0.4 + i * 0.37) % 1;
        const [px, py] = sidePt(X, Y, S, H, 160 + i * 66 + Math.sin(t * 1.6 + i) * lerp(5, 24, lift), -100 - ph * rise);
        out += heatBall(px, py, 10, hO * Math.min(1, (1 - ph) * lerp(3, 2, lift)));
      }
      out += sideKake(X, Y, S, H, { warmIn: warm, warmOut: 0.4 * warm, dy: -lift * 260, o: 1 - lift });
      out += callout(...sidePt(X, Y, S, H, 300, -64), 540, 600, 'からだが ねつを だす', prog(t, c0 + 1.6, 0.4) * (1 - prog(t, c2 - 0.2, 0.3)), { col: C.red, size: 48 });
      // そのままだと にげる
      const aO = win(t, c2 + 0.8, c3 + 0.5, 0.4);
      [300, 540, 780].forEach((x, i) => { out += arrowUp(x, 820 + Math.sin(t * 3 + i) * 8, 120, aO, C.red); });
      out += shakeLines(...sidePt(X, Y, S, H, 0, -62), 110, t, lift, FT.coldDk, 80);
      out += pop(badge('ねつが にげる', { fill: C.red, size: 54, pad: 40 }), t, c2 + 1.0, 540, 600, { end: c3 + 0.4 });
      out += pop(badge('さむい…', { fill: FT.coldDk, size: 42 }), t, c2 + 1.6, 230, 770, { end: c3 + 0.6 });
      // ふとんが にがしにくくする
      out += pop(badge('ふとんが ねつを にがしにくい', { fill: C.accent, size: 50, pad: 40 }), t, c3 + 1.0, 540, 600);
      out += pop(badge('ぽかぽか', { fill: FT.warmDk, size: 42 }), t, c3 + 1.8, 230, 770);
      out += kidShow('S', t, 965, 1260, { s: 0.48, start: c1 - 0.8, n: 0, side: 'left', size: 40, end: c2 + 0.4 });
      return out;
    },
    // 3. わたのすき間の空気。動くと熱を運ぶ → 細い糸が小さな部屋に分けて「動かない空気」
    air(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      const cw = (BX1 - BX0) / NC, ch = (BY1 - BY0) / NR;
      let out = BG('#fff9ee', '#fbefd6');
      out += `<rect x="${BX0}" y="560" width="${BX1 - BX0}" height="110" rx="24" fill="#cfe4f5"/><rect x="${BX0}" y="${BY1 - 20}" width="${BX1 - BX0}" height="110" rx="24" fill="#ffd9b0"/>`;
      out += `<rect x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" fill="#fffdf4" stroke="${FT.kakeDk}" stroke-width="8"/>`;
      out += text(BX0 + 30, 606, 'そと（つめたい）', { size: 36, w: 900, fill: FT.coldDk, anchor: 'start' });
      out += text(BX0 + 30, BY1 + 48, 'からだの ほう（あったかい）', { size: 36, w: 900, fill: C.redUi, anchor: 'start' });
      out += g(futonIcon(0.55), { x: 880, y: 606, o: prog(t, 0.4, 0.4) });
      const fib = 1 - 0.92 * prog(t, c2 - 0.2, 0.7) * (1 - prog(t, c3 + 1.8, 1.2));
      out += fibers(fib);
      const mv = eio(prog(t, c2 + 0.5, 0.9)) * (1 - eio(prog(t, c3 + 2.2, 1.6)));
      const grad = eio(prog(t, c1 + 0.6, 1.6));
      const bO = prog(t, c0 + 0.9, 0.5);
      for (let i = 0; i < NC * NR; i++) {
        const col = i % NC, row = Math.floor(i / NC);
        const sx = BX0 + (col + 0.5) * cw + Math.sin(t * 2.3 + i * 1.7) * 5 * (1 - mv), sy = BY0 + (row + 0.5) * ch + Math.cos(t * 2.9 + i) * 4 * (1 - mv);
        const left = col < 2, k8 = (left ? col : col - 2) * 4 + row;
        const a = k8 / 8 * Math.PI * 2 + t * 1.15, rr = k8 % 2 ? 1 : 0.6;
        const cx = left ? BX0 + cw : BX1 - cw, cy = (BY0 + BY1) / 2;
        const mx = cx + (left ? 1 : -1) * Math.cos(a) * 150 * rr, my = cy + Math.sin(a) * 190 * rr;
        const tempStill = lerp(0.1, [0.06, 0.28, 0.6, 0.92][row], grad);
        const temp = lerp(tempStill, 0.5 + 0.5 * Math.sin(a), mv);
        out += airBall(lerp(sx, mx, mv), lerp(sy, my, mv), 40, t, { temp, i, o: bO });
      }
      // 体のほうから来る熱
      const hO = prog(t, c1 + 0.4, 0.5);
      for (let i = 0; i < 6; i++) out += heatLines(BX0 + 90 + i * 144, BY1 + 6, t + i * 0.4, hO * 0.9, C.red, 2, 30);
      // 動くと、熱が外へ にげる
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.6 + i * 0.29) % 1;
        const x = (i % 2 ? BX1 - cw - 60 : BX0 + cw + 60) + Math.sin(i * 2.1) * 90;
        out += heatBall(x + Math.sin(t * 2 + i) * 8, BY0 - ph * 90, 12, mv * (1 - ph));
      }
      const TB = (s, col, st, en, size = 46) => pop(badge(s, { fill: col, size, pad: 36 }), t, st, 540, 480, { end: en });
      out += TB('わたの すきまの くうき', C.blueUi, c0 + 1.2, c1 - 0.1);
      out += TB('くうきは ねつを つたえにくい', C.blueUi, c1 + 0.6, c2 - 0.2);
      out += TB('うごくと ねつを はこんでしまう', C.red, c2 + 1.2, c3 - 0.1);
      out += TB('いとが ちいさな へやに わける', C.ochre, c3 + 2.0, c4 - 0.1);
      out += TB('ねつを まもる「うごかない くうき」', C.accent, c4 + 0.6, 1e9, 44);
      out += kidShow('K', t, 945, 1275, { s: 0.46, start: c4 - 0.4, n: 0, enter: 'slideR', act: 'nod', bubble: false });
      return out;
    },
  },
  outro(t) {
    let out = BG('#fff1e0', '#fde2c4');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('からだの ねつを', 72), { x: 540, y: 610, o: prog(t, 0.3, 0.3) });
    out += g(BIG('うごかない くうきが', 84, FT.warmDk), { x: 540, y: 740, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('まもる！', 100, FT.warmDk), { x: 540, y: 870, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(futonIcon(1.5) + heatLines(-20, -90, t, 1, FT.warmDk), t, 1.0, 540, 1060);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1200);
    return out;
  },
};
})();
