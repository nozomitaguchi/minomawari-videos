// じゃぐち ショート：縦の画面（1080×1920）用に描いた場面。道具（蛇口・管・おす力の矢印・配水池・家）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const tileWall = () => {
  let o = `<rect width="${W}" height="1920" fill="${FC.tile}"/>`;
  for (let y = 420; y < 1100; y += 90) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${FC.tileLn}" stroke-width="4"/>`;
  for (let x = 90; x < W; x += 90) o += `<line x1="${x}" y1="0" x2="${x}" y2="1100" stroke="${FC.tileLn}" stroke-width="4"/>`;
  return o;
};
// 洗面台（受け皿）。cx はまん中、y は ふちの高さ
const basin = (cx, y, w = 520) => `<rect x="0" y="${y + 40}" width="${W}" height="${1920 - y - 40}" fill="#efe6d4"/><rect x="0" y="${y + 40}" width="${W}" height="12" fill="#d9cab0"/>` +
  `<path d="M ${cx - w / 2} ${y} Q ${cx - w / 2 + 20} ${y + 90} ${cx - w / 4} ${y + 90} H ${cx + w / 4} Q ${cx + w / 2 - 20} ${y + 90} ${cx + w / 2} ${y} Z" fill="#fff" stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"/>` +
  `<ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="22" fill="#e9f3f6" stroke="${C.ink}" stroke-width="8"/>`;
const soilV = (gy, seed = 3) => {
  let s = `<rect x="0" y="${gy}" width="${W}" height="${1920 - gy}" fill="${FC.soil}"/>`;
  for (let i = 0; i < 40; i++) s += `<ellipse cx="${(rnd(i, seed) * W).toFixed(0)}" cy="${(gy + 24 + rnd(i, seed + 1) * (1920 - gy - 40)).toFixed(0)}" rx="${8 + rnd(i, seed + 2) * 12}" ry="${5 + rnd(i, seed + 3) * 6}" fill="${FC.soilDk}" opacity="0.55"/>`;
  return s;
};
const bigT = (x, y, str, size, fill, o = 1, s = 1, r = 0) => big(x, y, str, size, fill, { o, s, r, stroke: '#fff', sw: 16 });

window.SHORT = {
  words: ['蛇口', 'ジャーッ', 'いつでも', '太い管', 'つながって', 'ずっと', 'ぎゅっと', 'おされて', 'とたんに', '配水池', '高い所', '低い所', 'ぐいぐい'],
  capMax: 11,
  override: {
    // 1. 洗面台の蛇口。ひねると、すぐジャーッ。どうして いつでも出る？
    hook(t) {
      const X = 110, Y = 560, S = 2.6, c0 = cue(0), c2 = cue(2);
      const op = prog(t, c0 + 1.2, 0.9), open = eio(op);
      const mx = X + 199 * S, my = Y + 110 * S, BY = 1110;
      let out = tileWall() + basin(mx, BY, 560);
      out += `<rect x="0" y="380" width="44" height="720" fill="${FC.wallCut}"/>`;
      out += stream(mx, my, 50 * clamp(open * 2), (BY - my) * clamp(open * 1.6), t, {});
      out += faucet(X, Y, S, { open, cut: false, turn: op * Math.PI * 2, pipe: 60 });
      // ハンドルを回す矢印
      const [hx, hy] = [X + 100 * S, Y - 30 * S], ao = win(t, c0 + 0.8, c0 + 2.6, 0.3);
      if (ao > 0) out += g(`<path d="M ${hx - 120} ${hy - 20} Q ${hx} ${hy - 90} ${hx + 120} ${hy - 20}" fill="none" stroke="${FC.handle}" stroke-width="12" stroke-linecap="round"/><path d="M ${hx + 132} ${hy - 6} l -36 -8 l 22 -28 Z" fill="${FC.handle}"/>`, { o: ao });
      out += bigT(300, 1060, 'ジャーッ！', 74, FC.waterDk, win(t, c0 + 2.4, c2 + 0.2, 0.25), 1 + 0.05 * Math.sin(t * 9), -6);
      out += kidShow('S', t, 1000, 1250, { s: 0.42, start: 0.3, n: 0, side: 'left', look: [-6, -4], size: 38 });
      out += pop(badge('いつでも すぐ でる', { fill: FC.waterDk, size: 46, pad: 36 }), t, c2 + 0.3, 760, 450);
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, c2 + 1.6, 900, 660);
      return out;
    },
    // 2. 蛇口の管は道路の下の太い管までつながっていて、水はいつも ぎゅっと おされている → 開けたとたんに出る
    pipes(t) {
      const GY = 960, MY = 1150, c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const FX = 500, FY = 690, FS = 0.9, mx = FX + 199 * FS, my = FY + 110 * FS, SB = 880;
      const hop = eo(prog(t, c3 + 0.4, 0.5));
      let out = `<rect width="${W}" height="${GY}" fill="${FC.skyB}"/>` + cloud(170, 520, 0.6) + cloud(900, 470, 0.45) + soilV(GY, 3);
      out += `<rect x="0" y="${GY}" width="330" height="22" fill="${FC.road}"/><rect x="330" y="${GY}" width="${W - 330}" height="14" fill="${FC.grass}"/>`;
      out += g(carIcon(0.5, '#e0715f'), { x: 150, y: GY - 28 });
      // 家（中が見える）
      out += `<path d="M 290 580 L 660 430 L 1030 580 Z" fill="#c0624c" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
      out += `<rect x="330" y="574" width="660" height="${GY - 574}" fill="#fbf3e2" stroke="${C.ink}" stroke-width="6"/><rect x="333" y="577" width="22" height="${GY - 580}" fill="${FC.wallCut}"/>`;
      out += `<rect x="820" y="620" width="110" height="90" fill="${FC.glass}" stroke="${C.ink}" stroke-width="5"/><line x1="875" y1="620" x2="875" y2="710" stroke="${C.ink}" stroke-width="4"/>`;
      // 管：道路の下の太い管 → 家の管 → 蛇口
      const inY = FY + 123 * FS, inX = FX - 40 * FS;
      const HP = [[inX + 6, inY], [420, inY], [420, MY]];
      const FP = [[W + 20, MY], [420, MY], [420, inY], [inX + 6, inY]];
      out += pipeLine(HP, 26);
      out += `<rect x="-10" y="${MY - 34}" width="${W + 20}" height="68" fill="${FC.water}" stroke="${C.ink}" stroke-width="6"/>` + [180, 640, 900].map(x => `<rect x="${x}" y="${MY - 41}" width="16" height="82" rx="5" fill="${FC.metalDk}" stroke="${C.ink}" stroke-width="4"/>`).join('');
      out += `<rect x="410" y="${MY - 42}" width="20" height="18" fill="${FC.water}"/>`;
      const gf = prog(t, c1 + 0.2, 2.8);
      if (gf > 0 && gf < 1) { const [gx, gy] = polyAt(FP, gf); out += `<circle cx="${gx}" cy="${gy}" r="34" fill="#fff" opacity="0.85" filter="url(#soft)"/>`; }
      out += flowDots(FP, t, { n: 12, r: 6, sp: 0.16, o: hop });
      // 洗面台と蛇口
      out += `<path d="M ${mx - 110} ${SB} Q ${mx - 100} ${SB + 40} ${mx - 50} ${SB + 40} H ${mx + 50} Q ${mx + 100} ${SB + 40} ${mx + 110} ${SB}" fill="none" stroke="${C.ink}" stroke-width="16" stroke-linecap="round"/><path d="M ${mx - 110} ${SB} Q ${mx - 100} ${SB + 40} ${mx - 50} ${SB + 40} H ${mx + 50} Q ${mx + 100} ${SB + 40} ${mx + 110} ${SB}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><rect x="${mx - 12}" y="${SB + 40}" width="24" height="${GY - SB - 40}" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`;
      out += stream(mx, my, 16 * hop, (SB + 20 - my) * Math.min(1, hop * 2), t, { splash: false }) + faucet(FX, FY, FS, { open: hop, cut: false, pipe: 40, turn: hop * 4 });
      out += kidShow('B', t, 880, GY - 2, { s: 0.36, start: 0.2, n: 0, enter: 'pop', bubble: false, pose: hop > 0.5 ? 'cheer' : 'stand', eyes: hop > 0.5 ? 'smile' : 'open', look: [-7, -2] });
      // 名前
      out += tag(FX + 120 * FS, FY + 40 * FS, 690, 640, 'じゃぐち', prog(t, c0 + 0.3, 0.3), { size: 40 });
      out += tag(420, 1040, 190, 1040, 'いえの くだ', prog(t, c0 + 1.2, 0.3), { size: 38, col: FC.waterDk });
      out += tag(760, MY - 34, 760, 1050, 'みちの したの ふとい くだ', prog(t, c0 + (cueE(0) - c0) * 0.5, 0.3), { size: 36, col: FC.waterDk });
      out += pop(badge('みずが ずっと つながっている', { fill: FC.waterDk, size: 44 }), t, c1 + 0.5, 540, 1250, { end: c2 - 0.1 });
      // いつも おされている（オレンジの矢印）
      const po = prog(t, c2 + 0.2, 0.3), kk = 12 * Math.max(0, Math.sin(t * 5));
      [560, 820].forEach(x => { out += pushArrow(x + 170, MY, x, MY, po, 14, kk); });
      out += pushArrow(376, 1100, 376, 860, po, 11, kk * 0.7);
      out += bigT(190, 800, 'ぎゅっ', 70, FC.pushDk, win(t, c2 + 0.6, c3 + 0.4, 0.25), 1 + 0.07 * Math.sin(t * 5), -8);
      out += pop(badge('いつも ぎゅっと おされている', { fill: FC.push, size: 44 }), t, c2 + 0.5, 540, 1250, { end: c3 + 0.2 });
      out += pop(badge('あけた とたんに、でる！', { fill: C.redUi, size: 48, pad: 36 }), t, c3 + 0.4, 540, 1250);
      return out;
    },
    // 3. だれが おしている？ 高台の配水池。高い所から低い所へ流れようとする力が、管の水を おす
    hill(t) {
      const GY = 1000, MY = 1150, c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let out = `<rect width="${W}" height="${GY}" fill="${FC.skyB}"/>` + cloud(880, 470, 0.6) + cloud(560, 640, 0.4) + soilV(GY, 5) + `<rect x="0" y="${GY}" width="${W}" height="14" fill="${FC.grass}"/>`;
      // 家と枝の管
      out += pipeLine([[920, MY], [920, GY - 30]], 22) + house(960, GY, 1.2, '#f4ead8', '#c0624c');
      out += pipeLine([[230, 600], [230, MY], [W + 20, MY]], 46) + `<rect x="908" y="${MY - 26}" width="24" height="10" fill="${FC.water}"/>`;
      // 高台と配水池
      let h = `<path d="M -20 ${GY + 8} L -20 640 Q 60 600 140 600 L 380 600 Q 500 620 640 ${GY + 8} Z" fill="${FC.grass}" stroke="${FC.grassDk}" stroke-width="6"/>`;
      h += pipeLine([[230, 590], [230, GY + 6]], 46);
      h += `<rect x="90" y="490" width="280" height="110" rx="8" fill="${FC.concrete}" stroke="${C.ink}" stroke-width="6"/><rect x="104" y="520" width="252" height="72" fill="${FC.water}"/>`;
      h += `<path d="M 104 520 ${[0, 1, 2, 3, 4, 5].map(i => `q 10.5 ${(i % 2 ? 6 : -6) * Math.sin(t * 2 + i)} 21 0 t 21 0`).join(' ')} V 528 H 104 Z" fill="${FC.waterLt}" opacity="0.8"/>`;
      h += `<rect x="212" y="574" width="36" height="24" fill="${FC.water}"/><rect x="76" y="472" width="308" height="26" rx="8" fill="#aeb8c0" stroke="${C.ink}" stroke-width="6"/>`;
      h += text(118, 800, 'たかだい', { size: 44, w: 900, fill: '#fff' });
      out += g(h, { o: eo(prog(t, 0.1, 0.6)) });
      out += flowDots([[230, 610], [230, MY], [W + 10, MY]], t, { n: 14, r: 7, sp: 0.14, o: prog(t, c2 + 0.5, 0.5) });
      out += pop(`<circle r="62" fill="#fff" filter="url(#shadow)"/>` + tapIc(0.45, 1, t), t, c3 + 1.2, 960, GY - 250);
      // だれが おしている？
      out += pop(card(600, 250) + text(-60, -48, 'だれが', { size: 60, w: 900 }) + text(-60, 38, 'おしている', { size: 60, w: 900, fill: FC.pushDk }) + text(210, -4, '？', { size: 140, w: 900, fill: C.ochre }), t, c0 + 0.2, 700, 600, { end: c1 - 0.3 });
      // 配水池
      out += tag(370, 530, 720, 470, 'はいすいち', prog(t, c1 + 0.9, 0.3), { size: 46, col: FC.waterDk });
      out += pop(badge('みずを ためて おく ところ', { fill: FC.waterDk, size: 38 }), t, c1 + (cueE(1) - c1) * 0.6, 720, 570, { end: c2 - 0.2 });
      // 高い所 → 低い所
      const ho = win(t, c2 + 0.3, c4 - 0.2, 0.3);
      out += g(`<line x1="374" y1="520" x2="700" y2="520" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="14 10"/><line x1="650" y1="546" x2="650" y2="${GY - 26}" stroke="${C.blueUi}" stroke-width="8"/><path d="M 650 528 l -18 30 h 36 Z M 650 ${GY - 6} l -18 -30 h 36 Z" fill="${C.blueUi}"/>`, { o: ho });
      out += pop(badge('たかい', { fill: C.blueUi, size: 40 }), t, c2 + 0.5, 770, 560, { end: c4 - 0.2 }) + pop(badge('ひくい', { fill: C.blueUi, size: 40 }), t, c2 + 1.3, 770, 950, { end: c4 - 0.9 });
      out += pop(badge('たかい ところから ひくい ところへ', { fill: FC.waterDk, size: 42 }), t, c2 + (cueE(2) - c2) * 0.4, 540, 1250, { end: c3 });
      // おす力
      const kk = 12 * Math.max(0, Math.sin(t * 5)), p3 = prog(t, c3 + 0.3, 0.4);
      out += pushArrow(290, 640, 290, 900, p3, 14, kk);
      [370, 640].forEach(x => { out += pushArrow(x, MY, x + 170, MY, p3, 14, kk); });
      out += bigT(520, 1062, 'ぐいぐい', 64, FC.pushDk, win(t, c3 + 0.6, c4 + 0.3, 0.25), 1 + 0.06 * Math.sin(t * 5), -6);
      out += pop(badge('その ちからが、くだの みずを おす', { fill: FC.push, size: 42 }), t, c3 + 0.4, 540, 1250);
      out += kidShow('B', t, 790, GY + 2, { s: 0.36, start: c4 - 0.8, n: 0, side: 'left', look: [-6, -4] });
      return out;
    },
  },
  outro(t) {
    const X = 110, Y = 560, S = 2.6, mx = X + 199 * S, my = Y + 110 * S;
    let out = tileWall() + basin(mx, 1110, 560) + stream(mx, my, 50, 1110 - my, t, {}) + faucet(X, Y, S, { open: 1, cut: false, pipe: 60 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'くだの なかの みずが', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'いつも おされている！', { size: 84, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('おゆの じゃぐちは あついので さわらないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
