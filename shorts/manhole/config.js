// マンホール ショート：縦の画面（1080×1920）用。道具（ふた・あな・ななめ上から見た絵 lid3d / hole3d）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
// どうろ（縦）：上に ほどう、下は アスファルト
const SPK = Array.from({ length: 110 }, (_, i) => [rnd(i, 31) * W, 420 + rnd(i, 32) * 1500, 3 + rnd(i, 33) * 4]);
const road = () => `<rect width="${W}" height="1920" fill="${MH.road}"/>` + SPK.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${MH.roadD}"/>`).join('') +
  `<rect width="${W}" height="400" fill="${MH.walk}"/><rect y="400" width="${W}" height="20" fill="${MH.walkD}"/>`;
// ほどう（縦）：おくゆきの ある しきいし
function walk(y0) {
  let o = `<rect y="${y0}" width="${W}" height="${1920 - y0}" fill="${MH.walk}"/>`;
  [0.06, 0.16, 0.3, 0.5, 0.78].forEach(k => { o += `<line x1="0" y1="${y0 + (1920 - y0) * k}" x2="${W}" y2="${y0 + (1920 - y0) * k}" stroke="${MH.walkD}" stroke-width="5"/>`; });
  for (let i = -6; i <= 6; i++) o += `<line x1="${540 + i * 170}" y1="${y0}" x2="${540 + i * 520}" y2="1920" stroke="${MH.walkD}" stroke-width="5"/>`;
  return o + `<rect y="${y0 - 6}" width="${W}" height="12" fill="${MH.walkD}"/>`;
}
const LAB = (s, x, y, o, col = C.ink, size = 48) => lab(x, y, s, o, { col, size });

window.SHORT = {
  words: ['まんまる', '丸い鉄のふた', 'マンホール', '引っかかって', '落ちません', 'ななめ', 'ストン', 'かどからかどまで', '長い', '広く', 'はばが同じ', '通りぬけない'],
  capMax: 11,
  override: {
    // 1. あしもとに まるい てつの ふた
    hook(t) {
      const c0 = cue(0), c2 = cue(2), LX = 540, LY = 905, R = 230;
      let out = `<rect width="${W}" height="1920" fill="#d8ecf7"/>` + cloud(200 + t * 6, 470, 0.5, '#ffffff', 0.9) + cloud(860 - t * 5, 430, 0.42, '#ffffff', 0.85);
      out += bldg(-30, 300, 230, '#f0d9b5', { door: true }) + bldg(300, 230, 170, '#e8b7a0', { cols: 2, rows: 1 }) + bldg(560, 260, 210, '#c9dcc0', { door: true }) + bldg(850, 260, 190, '#d9c8e6', { rows: 1 });
      out += walk(600);
      out += `<g transform="${mstr(planeM(LX, LY, 0, 0, 0))}">${shp('round', R * 1.14, `fill="${MH.frame}" stroke="${MH.ironD}" stroke-width="5"`)}</g>` + lid3d('hk', 'round', R, LX, LY, { th: 5 });
      const lk = prog(t, cueF(0, 0.3), 0.4), ringO = lk * (0.7 + 0.3 * Math.sin(t * 6));
      out += `<ellipse cx="${LX}" cy="${LY}" rx="${R * 1.3}" ry="${R * 1.3 * KY}" fill="none" stroke="${t > c2 ? C.red : MH.hi}" stroke-width="12" opacity="${ringO}"/>`;
      out += LAB('マンホールの ふた', LX, 690, prog(t, cueF(0, 0.62), 0.3) * (1 - prog(t, c2 - 0.2, 0.3)));
      out += LAB('どうして まるいの？', LX, 690, prog(t, c2 + 0.3, 0.3), C.redUi);
      out += kidShow('S', t, 190, 1255, { s: 0.5, start: 0.2, n: 0, bubble: false, look: [6, 6] });
      out += kidShow('B', t, 880, 1255, { s: 0.5, start: 0.4, n: 1, side: 'left', look: [-6, 6] });
      out += pop(bigQ(150), t, c2 + 1.0, 880, 690);
      return out;
    },
    // 2. しかくい ふた：まっすぐなら ひっかかる → たてて ななめに むけると ストン
    square(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), R = 200, r = R * 0.9, CX = 540, CY = 960;
      let out = road();
      const up1 = eio(prog(t, c0 + 0.8, 0.8)) - eio(prog(t, c0 + 3.0, 0.8));
      out += hole3d('sqh', 'square', r, CX, CY, 45, { R, hi: up1 * (0.6 + 0.4 * Math.sin(t * 7)) });
      const land = eo(prog(t, 0.2, 0.9)), st = eio(prog(t, c1 + 0.1, 1.3));
      const ta = c1 + 1.5, tb = Math.max(ta + 1.0, c2 - 0.3), turn = eio(prog(t, ta, tb - ta));
      const fall = prog(t, c2 + 0.05, 0.7);
      const tilt = 90 * st, yaw = lerp(45, 0, turn);
      const pz = lerp(420, 0, land) + 130 * up1 + lerp(0, R, st) + 60 * Math.sin(Math.PI * st) - (R * 2 + 360) * fall * fall;
      if (pz > 4 && fall <= 0) out += shadow3d('square', R, CX, CY, yaw, tilt, 0.2 * Math.min(1, land * 2));
      out += lid3d('sql', 'square', R, CX, CY, { yaw, tilt, pz, holeClip: 'sqh', o: prog(t, 0.2, 0.25) });
      // ふだ
      const LB = (s, a, b, col) => LAB(s, 540, 500, win(t, a, b, 0.3), col);
      out += LB('もしも ふたが しかくだったら', 0.3, c0 + 1.0, C.ink);
      out += LB('ふちに ひっかかる', c0 + 1.0, c1 + 0.1, C.accent);
      out += g(maru(40), { x: 900, y: 640, o: win(t, c0 + 2.2, c1 + 0.1, 0.3), s: lerp(1.4, 1, eo(prog(t, c0 + 2.2, 0.3))) });
      out += LB('ふたを たてて', c1 + 0.2, ta + 0.2, C.blueUi);
      out += LB('ななめに むける', ta + 0.2, c2 + 0.2, C.blueUi);
      const ao = win(t, ta + 0.1, tb + 0.2, 0.3);
      if (ao > 0) out += g(`<path d="M ${CX + 250} ${CY - 330} Q ${CX + 310} ${CY - 240} ${CX + 232} ${CY - 180}" fill="none" stroke="${C.blueUi}" stroke-width="12" stroke-linecap="round"/><path d="M ${CX + 214} ${CY - 168} l 44 -6 l -18 -36 Z" fill="${C.blueUi}"/>`, { o: ao });
      out += burst(CX, 690, 'ストン！', t, c2 + 0.35, { col: C.red, size: 90, shake: prog(t, c2 + 0.35, 0.1) * (1 - prog(t, c2 + 0.9, 0.3)) * 6 });
      out += LB('あなに おちた！', c2 + 1.0, 99, C.red);
      out += g(batsu(40), { x: 900, y: 640, o: prog(t, c2 + 1.3, 0.3), s: lerp(1.4, 1, eo(prog(t, c2 + 1.3, 0.3))) });
      out += kidShow('S', t, 150, 1260, { s: 0.5, start: 0.3, n: 0, look: [6, -2], eyes: fall > 0 ? 'wide' : null });
      out += kidShow('B', t, 930, 1260, { s: 0.5, start: 0.5, n: 1, bubble: false, look: [-6, -2], eyes: fall > 0 ? 'wide' : null, mouth: fall > 0 ? 'o' : null });
      return out;
    },
    // 3. しかくは ふちより かどから かどが ながい → ななめだと あなの ほうが ひろい
    diag(t) {
      const c0 = cue(0), c1 = cue(1), A = 160, SX = 540, SY = 700, D = 2 * A * Math.SQRT2;
      let out = BG('#fff6e3', '#ffecc4');
      const ln = (p, q, col, w, o = 1) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
      // 前半：ふたの ふち と かどから かど
      const pO = 1 - prog(t, c1 - 0.6, 0.4);
      if (pO > 0) {
        let p = g(lidFace('square', A), { x: SX, y: SY, s: back(prog(t, 0.2, 0.5)) });
        const eb = eo(prog(t, cueF(0, 0.12), 0.7)), er = eo(prog(t, cueF(0, 0.45), 0.9));
        if (eb > 0) p += ln([SX - A, SY + A + 36], [SX - A + 2 * A * eb, SY + A + 36], C.blue, 14);
        if (er > 0) p += ln([SX - A, SY + A], [SX - A + 2 * A * er, SY + A - 2 * A * er], C.red, 14);
        p += LAB('ふち', SX, SY + A + 100, prog(t, cueF(0, 0.12) + 0.5, 0.3) * (1 - prog(t, cueF(0, 0.72), 0.3)), C.blueUi, 44);
        p += LAB('かどから かど', SX, SY - A - 64, prog(t, cueF(0, 0.45) + 0.7, 0.3), C.redUi, 44);
        // くらべる ぼう
        const bo = prog(t, cueF(0, 0.78), 0.4), BX = 540 - D / 2;
        if (bo > 0) {
          p += g(text(BX, 1000, 'ふち', { size: 40, w: 900, fill: C.blueUi, anchor: 'start' }) + ln([BX, 1040], [BX + 2 * A, 1040], C.blue, 26) +
            text(BX, 1110, 'かどから かど', { size: 40, w: 900, fill: C.redUi, anchor: 'start' }) + ln([BX, 1150], [BX + D, 1150], C.red, 26) +
            `<line x1="${BX + 2 * A}" y1="1010" x2="${BX + 2 * A}" y2="1180" stroke="${C.ink}" stroke-width="5" stroke-dasharray="12 10"/>`, { o: bo });
          p += pop(badge('ながい！', { fill: C.red, size: 44, pad: 34 }), t, cueF(0, 0.85), BX + D + 115, 1150);
        }
        out += g(p, { o: pO });
      }
      // 後半：うえから みた あな。たてた ふた（ほそい ぼう）を ななめに むけると おちる
      const hO = prog(t, c1 - 0.3, 0.5);
      if (hO > 0) {
        const HX = 540, HY = 800, hr = 230 * 0.9, AA = 230, ang = 45 * eio(prog(t, cueF(1, 0.12), 1.5)), fl = prog(t, cueF(1, 0.66), 0.7);
        let h = shp('square', AA * 1.14, `fill="${MH.frame}" stroke="${MH.ironD}" stroke-width="5"`) + shp('square', AA * 1.01, `fill="${MH.ledge}"`) + shp('square', hr, `fill="${MH.hole}"`);
        h += g(`<line x1="${-hr}" y1="${hr}" x2="${hr}" y2="${-hr}" stroke="${C.red}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: prog(t, cueF(1, 0.25), 0.4) * 0.9 });
        const on = ang < 20 ? 1 : 0;
        h += g(`<rect x="${-AA}" y="-20" width="${2 * AA}" height="40" rx="6" fill="${MH.iron}" stroke="${MH.ironD}" stroke-width="5"/><rect x="${-AA + 10}" y="-11" width="${2 * AA - 20}" height="9" rx="4" fill="${MH.ironL}"/>` +
          (on ? `<circle cx="${-AA + 10}" cy="0" r="18" fill="none" stroke="${MH.hi}" stroke-width="7"/><circle cx="${AA - 10}" cy="0" r="18" fill="none" stroke="${MH.hi}" stroke-width="7"/>` : ''), { r: -ang, s: lerp(1, 0.5, fl * fl), o: 1 - fl * fl });
        out += g(h, { x: HX, y: HY, o: hO });
        out += LAB('うえから みると', HX, 460, hO, C.ink, 44);
        out += LAB('ななめだと あなの ほうが ひろい', HX, 1160, prog(t, cueF(1, 0.4), 0.3), C.redUi, 42);
        out += burst(HX, HY, 'ストン！', t, cueF(1, 0.66) + 0.5, { col: C.red, size: 64 });
      }
      return out;
    },
    // 4. まるは どの むきでも はばが おなじ → どう まわしても とおりぬけない
    round(t) {
      const c0 = cue(0), c1 = cue(1), R = 170, r = R * 0.9, CX = 540, CY = 1080, h0 = Math.sqrt(R * R - r * r);
      let out = road();
      out += hole3d('rdh', 'round', r, CX, CY, 0, { R });
      const land = eo(prog(t, 0.2, 0.8)), st = eio(prog(t, c0 + 0.8, 1.2)), dr = prog(t, c0 + 2.2, 0.35), tau = t - (c0 + 2.55);
      const sp0 = c0 + 2.9, sp1 = cueE(1) + 0.4;
      const yaw = 540 * eio(prog(t, sp0, sp1 - sp0));
      const tilt = 90 * st - 38 * Math.pow(Math.sin(Math.PI * prog(t, c0 + 3.4, 2.6)), 2) - 32 * Math.pow(Math.sin(Math.PI * prog(t, c1 + 0.2, 2.6)), 2);
      let pz = lerp(380, 0, land) + lerp(0, R + 50, st);
      if (dr > 0) pz = lerp(R + 50, h0, dr * dr) + (tau > 0 ? 14 * Math.exp(-5 * tau) * Math.abs(Math.sin(16 * tau)) : 0);
      const caught = dr >= 1;
      if (pz > 4 && dr <= 0) out += shadow3d('round', R, CX, CY, yaw, tilt, 0.2 * Math.min(1, land * 2));
      out += lid3d('rdl', 'round', R, CX, CY, { yaw, tilt, pz, holeClip: 'rdh', o: prog(t, 0.2, 0.25) });
      if (caught) {
        const q = rad(tilt), p = rad(yaw), v0 = -h0 / Math.sin(q), u0 = Math.sqrt(Math.max(0, R * R - v0 * v0)), pu = 0.6 + 0.4 * Math.sin(t * 8);
        [-1, 1].forEach(sg => {
          const wx = sg * u0 * Math.cos(p) - v0 * Math.cos(q) * Math.sin(p), wy = sg * u0 * Math.sin(p) + v0 * Math.cos(q) * Math.cos(p);
          out += `<circle cx="${f1(CX + wx)}" cy="${f1(CY - wy * KY)}" r="${f1(18 + 6 * pu)}" fill="none" stroke="${MH.hi}" stroke-width="9" opacity="${prog(tau, 0, 0.3)}"/>`;
        });
      }
      // はばは どの むきでも おなじ（うえの カード）
      const cO = win(t, 0.3, c1 + 0.1, 0.4);
      if (cO > 0) {
        const a = (t - 0.3) * 50, RR = 110;
        let c = card(880, 290) + g(lidFace('round', RR), { x: -270 });
        c += `<g transform="translate(-270 0) rotate(${f1(a)})"><line x1="${-RR}" y1="0" x2="${RR}" y2="0" stroke="${C.red}" stroke-width="11" stroke-linecap="round"/><path d="M ${-RR} -24 v 48 M ${RR} -24 v 48" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/></g>`;
        c += text(130, -34, 'はばは どの むきでも', { size: 42, w: 900 }) + text(130, 36, 'おなじ', { size: 58, w: 900, fill: C.red });
        out += g(c, { x: 540, y: 570, o: cO, s: lerp(0.95, 1, eo(cO)) });
      }
      out += LAB('たてても ななめでも ひっかかる', 540, 790, win(t, c0 + 2.7, cueE(1) + 0.6, 0.3), C.accent, 40);
      out += burst(540, 560, 'とおりぬけない！', t, c1 + 0.5, { col: C.accent, size: 64 });
      out += g(maru(46), { x: 540, y: 710, o: prog(t, c1 + 1.0, 0.3), s: lerp(1.4, 1, eo(prog(t, c1 + 1.0, 0.3))) });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('まるい ふたは', 76), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(BIG('あなに おちない！', 92, C.red), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    const xx = lerp(-120, 540, eo(prog(t, 0.4, 1.4)));
    out += g(lidFace('round', 90), { x: xx, y: 960, r: (xx - 540) / 90 * 180 / Math.PI });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1150);
    return out;
  },
};
})();
