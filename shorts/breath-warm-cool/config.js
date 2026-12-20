// はーっとふーっ ショート：縦の画面（1080×1920）用に描いた場面。道具（横顔・手のひら・息のつぶ・部屋の空気）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const R = { fx: 230, fy: 790, fs: 1.0, hx: 900, hy: 820, hs: 0.9 };
const roomV = () => `<rect width="${W}" height="1920" fill="${BW.room}"/><rect x="0" y="1180" width="${W}" height="740" fill="#e3ebe6"/>`;

window.SHORT = {
  words: ['はーっ', 'ふーっ', 'ぽかぽか', 'ひんやり', '同じ息', 'ゆっくり', 'そのまま', '速い息', 'まきこみながら', '部屋の空気'],
  capMax: 11,
  override: {
    // 1. 手に「はーっ」→ぽかぽか。「ふーっ」→ひんやり。同じ口から出る同じ息なのに、どうして？
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      const { fx, fy, fs, hx, hy, hs } = R;
      let out = roomV() + snowWindow(820, 560, t);
      const haK = win(t, cueF(0, 0.45), c2 + 0.3, 0.5), fuK = win(t, cueF(2, 0.5), c4 - 0.3, 0.4);
      const md = haK > 0.2 ? 'ha' : fuK > 0.2 ? 'fu' : t > c3 ? 'o' : 'smile';
      const [mx, my] = mouthPt(fx, fy, fs, md === 'fu' ? 'fu' : 'ha');
      const warmG = clamp(prog(t, cueF(0, 0.6), 1.2) - prog(t, c2 + 0.2, 0.8)), coolG = clamp(prog(t, cueF(2, 0.62), 0.8) - prog(t, c4 - 0.3, 0.6));
      out += haFlow(t, mx, my, hx, haK) + fuFlow(t, mx, my, hx, fuK, { plain: true, mixOn: false });
      out += palm(hx, hy, hs, { glow: warmG - coolG });
      out += face(fx, fy, fs, md, { eye: warmG > 0.5 ? 'smile' : coolG > 0.5 ? 'wide' : 'open' });
      out += word(mx + 160, my - 150, 'はーっ', haK, { col: BW.warmD, size: 76 });
      out += word(mx + 170, my - 140, 'ふーっ', fuK, { col: BW.coolD, size: 76 });
      out += lab(hx - 20, 1060, 'ぽかぽか', warmG, { col: BW.warmD, size: 54 });
      out += lab(hx - 20, 1060, 'ひんやり', coolG, { col: BW.coolD, size: 54 });
      out += word(760, 1130, 'あれ？', win(t, cueF(2, 0.62), c3 - 0.2, 0.25), { col: BW.ink, size: 60 });
      const sO = win(t, c3 + 0.1, c4 + 1.2, 0.3);
      out += tag(mx - 14, my, 540, 1130, 'おなじ くち・おなじ いき', sO, { col: C.ink, size: 46 });
      out += pop(bigQ(160), t, c4 + 1.0, 560, 560);
      out += kidShow('S', t, 980, 1250, { s: 0.38, start: c0 + 1.5, n: 0, side: 'left', size: 38 });
      return out;
    },
    // 2. 「はーっ」は、あたたかい息がゆっくり、そのまま手にとどく。あたたかさが手にうつる時間もある
    ha(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const { fx, fy, fs, hx, hy, hs } = R, [mx, my] = mouthPt(fx, fy, fs, 'ha');
      let out = roomV() + roomAir(t, 30, 0.4, [40, 480, 1040, 1200]);
      const gl = clamp(0.25 + 0.75 * prog(t, c0 + 1.0, c2 - c0));
      out += haFlow(t, mx, my, hx, 1, 26);
      out += palm(hx, hy, hs, { glow: gl });
      out += face(fx, fy, fs, 'ha', { eye: 'smile' });
      out += pop(badge('「はーっ」', { fill: BW.warmD, size: 52, pad: 40 }), t, 0.3, 540, 450);
      out += lab(560, 590, 'ゆっくり', prog(t, cueF(0, 0.5), 0.3), { col: BW.warmD, size: 52 });
      out += g(arrow2(380, 1030, 800, 1030, BW.warmD, 24), { o: prog(t, cueF(0, 0.62), 0.3) });
      out += lab(590, 1110, 'そのまま とどく', prog(t, cueF(0, 0.7), 0.3), { col: BW.warmD, size: 46 });
      out += lab(560, 680, 'あたたかさが うつる', win(t, cueF(1, 0.4), c2 - 0.2, 0.3), { col: C.ink, size: 42 });
      out += burst(hx - 20, 600, 'ぽかぽか', t, c2 + 0.4, { col: BW.warmD, size: 56 });
      return out;
    },
    // 3. 「ふーっ」：速い息は、まわりの部屋の空気をまきこみながら進む。部屋の空気はひんやり → 手にとどくころには部屋の空気に近い温度
    fu(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const { fx, fy, fs, hx, hy, hs } = R, [mx, my] = mouthPt(fx, fy, fs, 'fu');
      let out = roomV() + roomAir(t, 40, 0.6, [40, 480, 1040, 1200]);
      const eK = prog(t, cueF(0, 0.42), 0.6);
      out += entrain(t, mx, my, hx + 200, eK);
      out += fuFlow(t, mx, my, hx, prog(t, c0 + 0.3, 0.4), { mixOn: eK > 0.3, n: 40 });
      out += palm(hx, hy, hs, { glow: -prog(t, c2 + 0.3, 1.2) * 0.9 });
      out += face(fx, fy, fs, 'fu');
      out += pop(badge('「ふーっ」', { fill: BW.coolD, size: 52, pad: 40 }), t, 0.3, 540, 450);
      out += tag(mx + 120, my - 12, 520, 600, 'はやい いき', win(t, cueF(0, 0.28), c1 - 0.2, 0.3), { col: BW.warmD, size: 46 });
      const aO = prog(t, cueF(0, 0.5), 0.3);
      [[560, -1], [760, -1], [560, 1], [760, 1]].forEach(([x, sd]) => {
        out += g(`<path d="M${x - 70} ${my + sd * 220}Q${x - 20} ${my + sd * 140} ${x + 50} ${my + sd * 84}" fill="none" stroke="${BW.coolD}" stroke-width="12" stroke-linecap="round"/><path d="M${x + 66} ${my + sd * 70}L${x + 20} ${my + sd * 76}L${x + 44} ${my + sd * 116}Z" fill="${BW.coolD}"/>`, { o: aO });
      });
      out += lab(540, 530, 'へやの くうきを まきこむ', prog(t, cueF(0, 0.6), 0.3), { col: BW.coolD, size: 44 });
      out += lab(540, 1150, 'へやの くうきは ひんやり', win(t, c1 + 0.2, c2 - 0.2, 0.3), { col: BW.coolD, size: 42 });
      const bO = prog(t, c2 + 0.2, 0.4);
      out += g(`<linearGradient id="fugr2" x1="0" x2="1"><stop offset="0" stop-color="${BW.warm}"/><stop offset="0.75" stop-color="${BW.cool}"/></linearGradient><rect x="${mx + 40}" y="1080" width="${hx - mx - 80}" height="22" rx="11" fill="url(#fugr2)"/>` +
        ctext(mx + 110, 1140, 'あたたかい いき', { size: 32, w: 900, fill: BW.warmD }) + ctext(hx - 130, 1140, 'へやの くうきに ちかい', { size: 32, w: 900, fill: BW.coolD }), { o: bO });
      out += burst(hx - 20, 600, 'ひんやり', t, cueF(2, 0.55), { col: BW.coolD, size: 52 });
      out += kidShow('B', t, 980, 1250, { s: 0.36, start: c3 - 0.6, n: 0, side: 'left', size: 38, look: [-7, -3] });
      return out;
    },
  },
  outro(t) {
    const { fx, fy, fs, hx, hy, hs } = R, [mx, my] = mouthPt(fx, fy, fs, 'fu');
    let out = roomV() + entrain(t, mx, my, hx + 200, 1) + fuFlow(t, mx, my, hx, 1, { mixOn: true, n: 40 }) + palm(hx, hy, hs, { glow: -0.8 }) + face(fx, fy, fs, 'fu') + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, '「ふーっ」は へやの', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'くうきを まきこむ！', { size: 84, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('つよく ふきつづけると くらくら するので、なんかいかで やめようね', { fill: C.red, size: 24 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
