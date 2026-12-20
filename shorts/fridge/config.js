// 冷蔵庫 ショート：縦の画面（1080×1920）用に描いた場面。道具（冷蔵庫・切った絵・熱のつぶ・なみ線・温度計）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, FLOOR = 1190;
const roomV = () => `<rect width="${W}" height="1920" fill="${FR.wall}"/><rect y="${FLOOR}" width="${W}" height="${1920 - FLOOR}" fill="${FR.floor}"/><rect y="${FLOOR - 8}" width="${W}" height="12" fill="#cfb38a"/>`;

window.SHORT = {
  words: ['ひんやり', 'あたたかい', 'あたたかく', '冷たさ', '熱', '外へ', '運び出して', '横やうしろ', '50度以上', 'モーター', '多い', '開けっぱなし', 'すずしくなりません'],
  capMax: 11,
  override: {
    // 1. 中はひんやり、でも横はほんのりあたたかい。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      const FX = 470, FY = FLOOR, op = eio(prog(t, c0 + 0.2, 0.9)) - eio(prog(t, c1 - 0.5, 0.7)), touch = mid(1, 0.42), wm = eo(prog(t, touch + 0.3, 1.2));
      let out = roomV();
      out += g(fridge3D(t, { open: op, warm: wm * 0.8 }), { x: FX, y: FY });
      out += pop(badge('なかは ひんやり', { fill: FR.cold, size: 46 }), t, c0 + 1.0, 540, 450, { end: c1 + 0.3 }) + g(flake(150, 640, 30) + flake(110, 780, 22) + flake(200, 880, 26), { o: win(t, c0 + 1.2, c1 + 0.3, 0.3) });
      const hk = eo(prog(t, touch - 0.7, 0.7)), HX = FX + SIDE_C[0] + 8, HY = FY + SIDE_C[1];
      if (hk > 0) out += g(adultHand(), { x: HX + (1 - hk) * 420, y: HY + (1 - hk) * 60, o: Math.min(1, hk * 3) * (1 - prog(t, cueE(3) + 0.3, 0.3)) });
      out += heatUp(FX + SIDE_C[0], FY - 470, t, { n: 2, gap: 40, o: wm * 0.9 }) + heatUp(FX + SIDE_C[0], FY - 150, t, { n: 2, gap: 40, o: wm * 0.9, ph: 0.4 });
      out += pop(badge('よこは ほんのり あったかい', { fill: FR.hot, size: 44 }), t, touch + 0.6, 540, 450);
      out += kidShow('S', t, 150, 1250, { s: 0.48, start: 0.4, n: 0, side: 'right', size: 38, look: [6, -4] });
      out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: `stroke="${FR.wall}" stroke-width="18" paint-order="stroke"` }), { x: 920, y: 620, o: win(t, c3 + 0.6, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 冷たさを作るのではなく、中の熱を外へ運び出している
    carry(t) {
      const c0 = cue(0), c1 = cue(1);
      const CX = 250, CY = 520;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const cO = win(t, 0.1, c1 - 0.1, 0.3);
      if (cO > 0) out += g(card(520, 380) + flake(0, -50, 84, FR.cold, 13) + text(0, 120, 'つめたさを つくる？', { size: 48, w: 900 }) + g(cross(0, -20, 1.7), { o: prog(t, mid(0, 0.62), 0.25) }), { x: 540, y: 800, o: cO, s: lerp(0.9, 1, eo(prog(t, 0.1, 0.4))) });
      const kO = prog(t, c1 - 0.2, 0.4);
      if (kO > 0) {
        let dots = '';
        HSTART.forEach(([sx, sy], i) => {
          const P = [[sx, sy], [298, 100 + i * 24], [298, 300], ...P_TOCOMP.slice(1), ...P_COND.slice(0, 5 + i), [620, P_COND[4 + i][1]]], L = plen(P);
          const ph = (t - c1 - 0.1 - i * 0.4) / 4.2; if (ph < 0) { dots += heatDot(sx, sy, 13, 1); return; }
          const f = ph % 1, [x, y] = pat(P, f * L), o = Math.min(1, (1 - f) * 6);
          dots += heatDot(x, y, 13, o);
        });
        out += g(cutaway(t, { flow: 1 }) + dots, { x: CX, y: CY, o: kO });
        out += tag(CX + 150, CY + 250, 290, 470, 'なかの ねつ', kO, { col: FR.hot, size: 44 });
        const ok = prog(t, mid(1, 0.35), 0.4);
        out += heatRight(CX + 640, CY + 300, t, { n: 4, gap: 90, len: 90, w: 10, o: ok, run: 40 });
        out += pop(badge('そとへ', { fill: FR.hot, size: 50, pad: 36 }), t, mid(1, 0.35) + 0.2, 900, 600);
        out += pop(badge('ねつを はこびだす きかい', { fill: C.accent, size: 44 }), t, mid(1, 0.6), 540, 1250);
      }
      return out;
    },
    // 3. だから横やうしろはあたたかい。まわり30度で、横の面が50度以上の冷蔵庫も
    side(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const FX = 250, FY = FLOOR, S = 0.9;
      let out = roomV();
      out += g(fridge3D(t, { warm: 0.85, open: 0 }), { x: FX, y: FY, s: S });
      const sx = FX + SIDE_C[0] * S;
      out += heatUp(sx, FY - 430, t, { n: 2, gap: 40, h: 80, w: 9 }) + heatUp(sx, FY - 260, t, { n: 2, gap: 40, ph: 0.3, h: 80, w: 9 }) + heatUp(sx, FY - 100, t, { n: 2, gap: 40, ph: 0.6, h: 80, w: 9 });
      out += heatRight(sx + 70, FY - 300, t, { n: 3, gap: 140, len: 70, w: 9 });
      out += pop(badge('よこや うしろは あたたかい', { fill: FR.hot, size: 44 }), t, c0 + 0.4, 540, 450, { end: c1 - 0.1 });
      const a = prog(t, c1 + 0.2, 0.5), b = prog(t, mid(1, 0.4), 0.5);
      out += g(g(thermoPic(0.42 * eo(prog(t, c1 + 0.4, 0.8)), '#e9963a'), { s: 0.8 }) + text(0, 110, 'まわり', { size: 38, w: 900 }) + text(0, -262, '30ど', { size: 56, w: 900, fill: '#c97a1e' }), { x: 650, y: 880, o: a });
      out += g(g(thermoPic(0.86 * eo(prog(t, mid(1, 0.4) + 0.2, 1.0)), FR.hot), { s: 0.8 }) + text(0, 110, 'よこの めん', { size: 38, w: 900 }) + text(0, -290, '50ど', { size: 56, w: 900, fill: FR.hot }) + text(0, -236, 'いじょう', { size: 32, w: 900, fill: FR.hot }), { x: 920, y: 880, o: b });
      out += g(arrow2(710, 780, 850, 780, C.ochre, 12), { o: b });
      out += pop(badge('まわりが 30どの とき', { fill: C.blueUi, size: 40 }), t, c1 + 0.4, 540, 450);
      out += kidShow('S', t, 820, 1250, { s: 0.4, start: c2 - 0.8, n: 0, side: 'left', size: 40, look: [-6, -4] });
      return out;
    },
    // 4. モーターの電気も熱に → 外へ出す熱は多い → ドアを開けっぱなしでも、すずしくならない
    balance(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = roomV();
      const aO = 1 - prog(t, c2 - 0.5, 0.4);
      if (aO > 0) {
        let a = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
        a += pop(card(420, 290) + g(cutaway(0, { food: 0 }), { x: -50, y: -130, s: 0.17 }) + text(0, 30, 'なかから はこんだ ねつ', { size: 32, w: 900 }) + g(dotsRow(4, t, 0.5, 18, 48), { y: 96 }), t, 0.3, 270, 560);
        a += pop(text(0, 0, '＋', { size: 100, w: 900, fill: C.ochre }), t, c0 + 0.6, 540, 560);
        a += pop(card(420, 290) + g(bolt(1.2), { y: -76 }) + text(0, 30, 'モーターの でんきの ぶん', { size: 32, w: 900 }) + g(dotsRow(2, t, mid(0, 0.6), 18, 48), { y: 96 }), t, c0 + 0.9, 810, 560);
        a += pop(text(0, 0, '＝', { size: 100, w: 900, fill: C.ochre, extra: 'transform="rotate(90)"' }), t, c1 + 0.2, 540, 780);
        a += pop(`<rect x="-300" y="-150" width="600" height="300" rx="36" fill="none" stroke="${FR.hot}" stroke-width="8"/>` + card(580, 280) + text(0, -76, 'そとへ だす ねつ', { size: 46, w: 900, fill: FR.hot }) + g(dotsRow(6, t, c1 + 0.8), { y: 20 }) + heatUp(0, 130, t, { n: 4, gap: 70, h: 50, w: 8 }), t, c1 + 0.5, 540, 1000);
        a += pop(badge('なかから はこんだ ねつより おおい', { fill: FR.hot, size: 42 }), t, mid(1, 0.5), 540, 1250);
        out += g(a, { o: aO });
      }
      const bO = prog(t, c2 - 0.3, 0.5);
      if (bO > 0) {
        const FX = 360, FY = FLOOR, up = eo(prog(t, c3 + 0.2, 2.0));
        let b = g(fridge3D(t, { open: eio(prog(t, c2 - 0.1, 0.9)), warm: 0.9 }), { x: FX, y: FY, s: 0.9 });
        const sx = FX + SIDE_C[0] * 0.9;
        b += heatUp(sx, FY - 430, t, { n: 2, gap: 40, h: 90, w: 11 }) + heatUp(sx, FY - 260, t, { n: 2, gap: 40, ph: 0.3, h: 90, w: 11 }) + heatUp(sx, FY - 100, t, { n: 2, gap: 40, ph: 0.6, h: 90, w: 11 });
        for (let i = 0; i < 3; i++) { const f = ((t * 0.5 + i / 3) % 1); b += `<path d="M ${F1(FX - 150 - f * 60)} ${F1(FY - 420 + i * 40 + f * 60)} q -24 14 -48 0" fill="none" stroke="${FR.cold}" stroke-width="8" stroke-linecap="round" opacity="${F1(Math.sin(f * Math.PI) * 0.8)}"/>`; }
        b += pop(badge('ドアを あけっぱなし', { fill: C.blueUi, size: 44 }), t, c2 + 0.2, 540, 450);
        b += g(g(thermoPic(lerp(0.4, 0.66, up), mix('#e9963a', FR.hot, up)), { s: 0.8 }) + text(0, 110, 'へやの おんど', { size: 36, w: 900 }), { x: 900, y: 860 });
        b += g(arrow2(980, 820, 980, 700, FR.hot, 14), { o: prog(t, c3 + 0.4, 0.4) });
        b += pop(badge('すずしく ならない', { fill: FR.cold, size: 46 }), t, mid(2, 0.5), 540, 1250, { end: c3 + 0.1 });
        b += pop(badge('かえって あたたかく なる', { fill: FR.hot, size: 46 }), t, c3 + 0.4, 540, 1250);
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
    let out = roomV() + g(fridge3D(t, { warm: 0.85 }), { x: 470, y: FLOOR }) + heatUp(470 + SIDE_C[0], FLOOR - 470, t, { n: 2, gap: 40 }) + heatUp(470 + SIDE_C[0], FLOOR - 150, t, { n: 2, gap: 40, ph: 0.4 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'なかの ねつを', { size: 66, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'そとへ はこびだす！', { size: 86, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('うしろや したの きかいに てを いれないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
