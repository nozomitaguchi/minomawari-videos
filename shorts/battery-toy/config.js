// でんち ショート：縦の画面（1080×1920）用に描いた場面。道具（おもちゃの くるま・かんでんち・きった でんち・でんし・わの え）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
// わの え（本編の 座標）を 画面へ：x' = (x - 900)*0.75 + 540、y' = (y - 465)*0.75 + 820
const CS = 0.7, cx = x => (x - 900) * CS + 520, cy = y => (y - 465) * CS + 820;
const room = () => {
  let o = `<rect width="${W}" height="1920" fill="${BT.wall}"/>` + [...Array(8)].map((_, i) => `<rect x="${i * 160 - 20}" y="0" width="60" height="760" fill="${BT.wallD}" opacity="0.7"/>`).join('');
  o += `<rect x="0" y="760" width="${W}" height="1160" fill="${BT.floor}"/><rect x="0" y="748" width="${W}" height="14" fill="#b9d3cc"/>`;
  for (let i = 0; i < 6; i++) o += `<line x1="0" y1="${840 + i * 100}" x2="${W}" y2="${840 + i * 100}" stroke="${BT.floorD}" stroke-width="3" opacity="0.6"/>`;
  return o;
};

window.SHORT = {
  words: ['乾電池', '電池', 'スイッチ', '亜鉛', '二酸化マンガン', '2つの材料', '電子', 'マイナス', 'プラス', '輪'],
  capMax: 11,
  override: {
    // 1. おもちゃの車に乾電池を入れてスイッチを入れるとブーン。スイッチを切るとぴたっ。電池を入れると、どうして動く？
    hook(t) {
      const c2 = cue(2), c3 = cue(3), GY = 1060, X0 = 540, CSc = 0.85;
      const Tin = cueF(0, 0.26), Ton = cueF(0, 0.52), Toff = cueF(2, 0.5);
      let out = room();
      const u = clamp((t - Ton) / (Toff - Ton)), dist = 1700 * (0.7 * u + 0.3 * eio(u)), run = t > Ton && t < Toff;
      const carX = mod(X0 + 300 + dist, 1700) - 300, sw = t < Toff ? prog(t, Ton - 0.25, 0.25) : 1 - prog(t, Toff - 0.05, 0.2);
      out += `<ellipse cx="${f1(carX)}" cy="${GY + 4}" rx="${250 * CSc}" ry="16" fill="#000" opacity="0.12"/>`;
      out += g(toyCar(dist / 52 * 180 / Math.PI, { on: sw, batt: t >= Tin }), { x: carX, y: GY - (run ? Math.abs(Math.sin(t * 40)) * 2 : 0), s: CSc });
      const k = prog(t, Tin - 1.3, 1.3);
      if (t < Tin && k > 0) out += g(battery(), { x: X0 - 128 * CSc, y: lerp(GY - 520, GY - 106 * CSc, eio(k)), s: 0.86 * CSc, o: prog(t, Tin - 1.3, 0.2) });
      if (t >= Tin && t < Tin + 0.5) out += kachi(X0 - 128 * CSc, GY - 330, t - Tin, 'カチャッ', { size: 50, life: 0.5, col: C.blueUi });
      out += lab(540, 470, 'でんちを いれる', win(t, Tin - 1.2, Tin + 0.5, 0.25), { size: 48, col: C.blueUi });
      out += lab(540, 470, 'スイッチ オン', win(t, Ton - 0.3, Ton + 1.3, 0.25), { size: 50, col: '#2a8f3c' });
      if (run) { const sh = Math.sin(t * 30) * 4; out += g(ctext(0, 0, 'ブーン', { size: 110, w: 900, fill: BT.carD, extra: 'stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"' }), { x: 600 + sh, y: 640, o: Math.min(prog(t, Ton + 0.2, 0.3), 1 - prog(t, Toff - 0.3, 0.3)), r: -5 }); }
      out += lab(540, 470, 'スイッチ オフ', win(t, Toff - 0.2, c3 - 0.2, 0.25), { size: 50, col: C.redUi });
      out += burst(800, 650, 'ぴたっ', t, Toff, { col: C.redUi, size: 60, end: c3 - 0.2 });
      out += pop(bigQ(150), t, cueF(3, 0.4), 540, 620);
      out += lab(540, 1200, 'どうして うごくの？', prog(t, c3 + 0.3, 0.3), { size: 52, col: C.redUi });
      out += kidShow('B', t, 110, 1250, { s: 0.5, start: 0.3, n: 0, side: 'right', size: 36, look: [8, -2] });
      return out;
    },
    // 2. 電池の中に電気がつまっているわけではない。入っているのは亜鉛と二酸化マンガンの2つの材料。亜鉛は「電子」という小さなつぶを出す
    inside(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 540, BY = 800;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const open = eio(prog(t, c1 - 0.4, 0.9));
      out += pop(batteryCut(open), t, 0.2, BX, BY, { d: 0.5 });
      const aO = win(t, c0 + 0.2, c1 - 0.5, 0.3);
      if (aO > 0) {
        let a = '';
        [-150, 0, 150].forEach((dx, i) => { a += g(bolt(1.1), { x: BX - 60 + dx, y: BY + Math.sin(t * 5 + i) * 8, o: 0.9 }); });
        a += g(batsu(86), { x: BX - 60, y: BY, o: prog(t, cueF(0, 0.5), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(0, 0.5), 0.3))) });
        a += lab(BX, 460, 'でんきが つまって いる？', 1 - prog(t, cueF(0, 0.5), 0.2), { size: 48 });
        a += lab(BX, 460, 'つまって いる わけでは ない', prog(t, cueF(0, 0.5), 0.3), { size: 48, col: C.redUi });
        out += g(a, { o: aO });
      }
      out += lab(BX, 460, 'はいって いるのは 2つの ざいりょう', win(t, c1 + 0.2, c2 - 0.3, 0.3), { size: 42, col: C.accent });
      out += tag(BX - 240, BY + 30, 280, 1100, 'あえん', prog(t, cueF(1, 0.3), 0.3), { size: 52, col: '#5f6b76' });
      out += tag(BX + 300, BY + 94, 760, 1100, 'にさんかマンガン', prog(t, cueF(1, 0.5), 0.3), { size: 46, col: BT.mn });
      const eO = prog(t, c2 + 0.2, 0.3);
      if (eO > 0) {
        let e = '';
        for (let i = 0; i < 12; i++) {
          const st = c2 + 0.6 + i * 0.32, a = t - st; if (a < 0) continue;
          const x0 = BX - 330 + rnd(i, 21) * 560, y0 = BY - 34 + rnd(i, 22) * 68, k = eio(clamp(a / 2.2));
          const x = lerp(x0, BX - 392 + rnd(i, 23) * 40, k), y = lerp(y0, BY - 44 + (i % 7) * 14.6, k) + Math.sin(a * 6 + i) * 3;
          e += `<circle cx="${f1(x0)}" cy="${f1(y0)}" r="${f1(12 + a * 60)}" fill="none" stroke="${BT.el}" stroke-width="4" opacity="${f1(Math.max(0, 0.8 - a * 2))}"/>` + electron(x, y, 13, clamp(a / 0.2));
        }
        out += g(e, { o: eO });
        out += lab(BX, 460, 'あえんが「でんし」を だす', prog(t, c2 + 0.3, 0.3), { size: 48, col: C.blueUi });
        out += tag(BX - 392, BY - 60, 260, 600, 'でんし（ちいさな つぶ）', prog(t, cueF(2, 0.45), 0.3), { size: 40, col: C.blueUi });
      }
      return out;
    },
    // 3. 電子は、マイナスの端から出て、導線とモーターを通り、プラスの端へぐるっと戻る。ひとつながりの輪ができたときだけ電気は流れる
    loop(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), UM = 0.71;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const f0 = c0 + 0.9, f1_ = cueE(0) - 0.2, f2 = cueF(1, 0.85);
      const front = t < f1_ ? UM * prog(t, f0, f1_ - f0) : lerp(UM, 1, prog(t, c1, f2 - c1));
      const tm = f0 + (f1_ - f0) * 0.97, mrot = 290 * Math.max(0, t - tm);
      out += g(circuit(t, { ph: t * 0.085, front: t < f0 ? -1 : front, mrot, glow: prog(t, cueF(2, 0.2), 0.5) }), { x: 520 - 900 * CS, y: 820 - 465 * CS, s: CS });
      out += tag(cx(590), cy(700), 260, 1130, 'マイナスの はし', prog(t, c0 + 0.5, 0.3), { size: 40, col: C.blueUi });
      out += tag(cx(700), cy(250), 400, 540, 'どうせん', prog(t, cueF(0, 0.5), 0.3), { size: 42, col: BT.wire });
      out += lab(cx(1500) - 30, cy(465) + 110, 'モーター', prog(t, cueF(0, 0.75), 0.3) * (1 - prog(t, cue(3) - 0.4, 0.3)), { size: 40, col: '#5f6b76' });
      out += tag(cx(944), cy(700), 760, 1130, 'プラスの はし', prog(t, cueF(1, 0.3), 0.3), { size: 40, col: BT.carD });
      const aO = prog(t, c0 + 1.2, 0.3);
      out += g(arrow2(cx(470), cy(640), cx(350), cy(640), BT.el, 9), { o: aO }) + g(arrow2(cx(820), cy(210), cx(1000), cy(210), BT.el, 9), { o: prog(t, cueF(0, 0.55), 0.3) }) + g(arrow2(cx(1300), cy(640), cx(1120), cy(640), BT.el, 9), { o: prog(t, cueF(1, 0.3), 0.3) });
      out += lab(540, 460, 'ひとつながりの わ', prog(t, cueF(2, 0.25), 0.3), { size: 52, col: C.accent });
      out += lab(540, 540, 'わが できると ながれる', prog(t, cueF(2, 0.6), 0.3), { size: 38 });
      out += kidShow('S', t, 960, 1250, { s: 0.45, start: cue(3) - 0.9, n: 0, side: 'left', size: 36 });
      return out;
    },
  },
  outro(t) {
    let out = room() + g(toyCar(t * 400, { on: 1, batt: 1 }), { x: 540, y: 1060, s: 0.85 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'でんきを おこす', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, '2つの ざいりょう！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('でんちは ぜったいに くちに いれないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
