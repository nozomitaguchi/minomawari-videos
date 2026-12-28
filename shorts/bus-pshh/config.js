// バスの プシュー ショート：縦の画面（1080×1920）用に描いた場面。道具（バス・空気のけむり・バス停・ブレーキのしくみ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
// まち（たて）：そら・いえ・ほどう・みち
const streetV = () => {
  let b = `<rect width="${W}" height="1920" fill="${BS.sky}"/>`;
  b += house(170, 1070, 1.9) + tree(470, 1070, 1.6) + house(660, 1070, 1.5, '#e8dcc0', '#5f84a8') + tree(1010, 1070, 1.5);
  b += `<rect y="1062" width="${W}" height="50" fill="${BS.walk}"/><rect y="1106" width="${W}" height="814" fill="${BS.road}"/><rect y="1106" width="${W}" height="8" fill="${BS.roadDk}"/>`;
  return b;
};
const GY = 1200, BX0 = 500;

window.SHORT = {
  words: ['プシュー', '空気の力', 'おしこめた空気', 'エアブレーキ', '駐車ブレーキ', 'ばね', '空気がぬけます', 'タイヤを止める'],
  capMax: 11,
  override: {
    // 1. バスがバス停にとまると「プシュー」。何の音？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const arr = eo(prog(t, c0 - 0.3, cueE(0) - c0 + 0.2)), bx = lerp(-460, BX0, arr);
      let out = streetV() + busStop(960, 1100);
      out += bus(bx, GY, 1.0, { spin: bx * 0.95 });
      const pk = prog(t, c1 + 0.5, 1.6);
      if (pk > 0) out += puff(BX0 - 130 - pk * 90, GY - 60 - pk * 150, 0.9 + pk * 1.1, win(t, c1 + 0.5, c2 + 0.2, 0.4), 'プシュー');
      out += head('バスが バスていに とまった', t, c0 + 0.3, c1 - 0.1, BS.greenDk, 44);
      out += head('「プシュー」と おおきな おと', t, c1 + 0.5, c2 - 0.1, BS.airDk, 44);
      out += head('なんの おと？', t, c2 + 0.3, 1e9, C.redUi, 54);
      [[250, 640, 150, -12], [560, 700, 120, 8], [840, 620, 130, 10]].forEach(([x, y, sz, r], i) => { out += g(bigQ(sz), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c2 + 0.4 + i * 0.4, 0.3) }); });
      return out;
    },
    // 2. 大きなバスやトラックは空気の力でブレーキを動かす。おしこめた空気 ＝ エアブレーキ
    air(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${BS.room}"/><rect y="1090" width="${W}" height="830" fill="#e9dcc3"/>`;
      const BX = 540, BY = 1090, S = 1.3;
      out += bus(BX, BY, S, { o: 0.4 });
      const wx = [BX - 212 * S, BX + 204 * S], wy = BY - 58 * S, TX = BX - 10, TY = BY - 130;
      const k0 = prog(t, c0 + 0.4, 0.5);
      let sys = `<path d="M ${TX - 150} ${TY} L ${wx[0]} ${TY} L ${wx[0]} ${wy} M ${TX + 150} ${TY} L ${wx[1]} ${TY} L ${wx[1]} ${wy}" fill="none" stroke="${BS.metalDk}" stroke-width="16" stroke-linejoin="round"/><path d="M ${TX - 150} ${TY} L ${wx[0]} ${TY} L ${wx[0]} ${wy} M ${TX + 150} ${TY} L ${wx[1]} ${TY} L ${wx[1]} ${wy}" fill="none" stroke="${BS.air}" stroke-width="8" stroke-linejoin="round"/>`;
      const pulse = 1 + 0.04 * Math.sin(t * 8) * win(t, c1, cueE(1), 0.3);
      let tank = `<rect x="-160" y="-52" width="320" height="104" rx="52" fill="${BS.air}" stroke="${BS.airDk}" stroke-width="8"/>`;
      for (let i = 0; i < 26; i++) tank += `<circle cx="${F1(-128 + rnd(i, 3) * 256 + Math.sin(t * 6 + i) * 3)}" cy="${F1(-30 + rnd(i, 4) * 60 + Math.cos(t * 5 + i * 2) * 3)}" r="8" fill="${BS.airDk}" opacity="0.85"/>`;
      sys += g(tank, { x: TX, y: TY, s: pulse });
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
        const u = ((t * 0.5 + i / 4) % 1), sx = j ? TX + 150 : TX - 150, L1 = Math.abs(wx[j] - sx), L2 = wy - TY, d = u * (L1 + L2);
        const px = d < L1 ? sx + Math.sign(wx[j] - sx) * d : wx[j], py = d < L1 ? TY : TY + (d - L1);
        sys += `<circle cx="${F1(px)}" cy="${F1(py)}" r="11" fill="#fff" stroke="${BS.airDk}" stroke-width="5" opacity="${F1(prog(t, c0 + 1.0, 0.5))}"/>`;
      }
      wx.forEach(x => { sys += g(`<circle r="${F1(36 + 3 * Math.sin(t * 6))}" fill="${BS.pad}" stroke="#8a3226" stroke-width="6"/>`, { x, y: wy }); });
      out += g(sys, { o: k0 });
      out += tag(TX + 60, TY - 46, 420, 570, 'くうきの タンク', prog(t, c0 + 1.0, 0.3), { col: BS.airDk });
      out += tag(wx[1], wy + 34, 800, 1190, 'ブレーキ', prog(t, mid(0, 0.6), 0.3), { col: '#8a3226' });
      out += head('くうきの ちからで ブレーキ', t, c0 + 0.5, c1 - 0.1, BS.airDk, 44);
      out += head('ぎゅっと おしこめた くうき', t, c1 + 0.2, c2 - 0.1, BS.airDk, 44);
      out += head('エアブレーキ', t, c2 + 0.3, 1e9, C.redUi, 58);
      return out;
    },
    // 3. とまっているときの長い「プシュー」＝ 駐車ブレーキをかけたときの音（と考えられている）
    park(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = streetV() + busStop(960, 1100) + bus(BX0, GY, 1.0);
      for (let i = 0; i < 3; i++) { const st = c0 + 0.5 + i * 0.5, k = prog(t, st, 2.6); if (k > 0) out += puff(BX0 - 150 - k * (60 + i * 40), GY - 60 - k * (90 + i * 60), 0.7 + k * (0.8 + i * 0.2), Math.min(1, k * 4) * (1 - prog(t, cueE(0) + 0.2, 0.6)), ''); }
      out += pop(text(0, 0, 'プシュー', { size: 110, w: 900, fill: BS.airDk, extra: `stroke="#fff" stroke-width="20" paint-order="stroke"` }), t, c0 + 0.7, 540, 640, { end: c1 + 0.3 });
      out += pop(g(`<circle r="70" fill="${C.red}" stroke="#fff" stroke-width="10"/>` + text(0, 4, 'P', { size: 92, w: 900, fill: '#fff', ls: 0 })), t, mid(1, 0.3), 540, 620);
      out += pop(badge('…と かんがえられて いる', { fill: C.ochre, size: 38 }), t, mid(1, 0.78), 540, 760);
      out += head('ながくて おおきな「プシュー」', t, c0 + 0.3, c1 - 0.1, BS.airDk, 44);
      out += head('とめて おく ための ブレーキ', t, c1 + 0.3, mid(1, 0.3), C.blueUi, 44);
      out += head('ちゅうしゃブレーキを かけた おと', t, mid(1, 0.3) + 0.1, 1e9, C.redUi, 40);
      return out;
    },
    // 4. ブレーキには ばね。走っているあいだは空気がばねをおしこめる → 空気がぬける → ばねがのびてタイヤを止める
    spring(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), K = 0.76, OX = -154, OY = 570;
      let out = `<rect width="${W}" height="1920" fill="${BS.room}"/>`;
      const rel = mid(2, 0.5), air = 1 - eio(prog(t, rel, 1.4)), stopT = rel + 1.1;
      let d = brakeDia(t, air, { ang: spinAng(t, stopT) });
      const lk = win(t, rel, rel + 2.0, 0.3);
      if (lk > 0) { for (let i = 0; i < 7; i++) { const u = ((t - rel) * 0.9 + i / 7) % 1; d += `<circle cx="${F1(792 + Math.sin(i * 2.1) * 26 * u)}" cy="${F1(170 - u * 120)}" r="${F1(10 + u * 8)}" fill="${BS.air}" stroke="${BS.airDk}" stroke-width="4" opacity="${F1(lk * (1 - u))}"/>`; }
        d += puff(1010, 110, 0.95, lk, 'プシュー'); }
      out += g(d, { x: OX, y: OY, s: K, o: prog(t, 0.2, 0.4) });
      const P = (x, y) => [OX + x * K, OY + y * K], cy = (BD.y0 + BD.y1) / 2;
      const [sx, sy] = P(380, cy + 80), [ax, ay] = P(760, cy + 90), [wx, wy] = P(BD.wx, cy + BD.wr - 20);
      out += tag(sx, sy, 190, 1100, 'ばね', prog(t, c0 + 0.8, 0.3), { col: BS.springDk, size: 48 });
      out += tag(ax, ay, 480, 1100, 'くうき', win(t, c1 + 0.6, rel + 1.2, 0.3), { col: BS.airDk, size: 48 });
      out += tag(wx, wy, wx, 1100, 'タイヤ', prog(t, c0 + 1.2, 0.3), { col: BS.tire, size: 44 });
      out += head('ブレーキには ばねが ある', t, c0 + 0.4, c1 - 0.1, BS.springDk, 46);
      out += head('くうきが ばねを おしこめる', t, c1 + 0.5, c2 - 0.1, BS.airDk, 44);
      out += head('くうきが ぬける', t, c2 + 0.3, c3 - 0.1, BS.airDk, 52);
      out += head('ばねが のびて、タイヤを とめる', t, c3 + 0.4, 1e9, BS.springDk, 42);
      const sT = Math.max(stopT + 0.9, mid(3, 0.5));
      if (t > sT) out += pop(text(0, 0, 'ストップ！', { size: 70, w: 900, fill: C.red, extra: `stroke="${BS.room}" stroke-width="14" paint-order="stroke"` }), t, sT, 880, 585);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${BS.sky}"/><rect y="1180" width="${W}" height="740" fill="${BS.road}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ブレーキの くうきが', 70, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('そとへ でる おと！', 84, BS.airDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(bus(0, 0, 0.55) + puff(-250, -50, 0.6, 1, ''), t, 0.9, 600, 1230);
    return out;
  },
};
})();
