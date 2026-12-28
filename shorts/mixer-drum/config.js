// ミキサーしゃ ショート：縦の画面（1080×1920）用に描いた場面。道具（ミキサーしゃ・ドラム・ざいりょう・なまコンの やま・まわる やじるし）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, GY = 1140;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
// たての まち（scroll で うしろへ ながれる）
function streetV(t, scroll = 0) {
  let b = bgV(MX.sky) + cloud(200 + t * 6, 640, 0.8) + cloud(820 + t * 4, 560, 0.55, '#fff', 0.85);
  const ox = -(scroll % 640);
  for (let i = -1; i < 4; i++) { const x = ox + i * 640; b += house(x + 140, GY - 76, 1.9) + tree(x + 420, GY - 76, 1.6) + house(x + 560, GY - 76, 1.5, '#e8dcc0', '#5f84a8'); }
  b += `<rect y="${GY - 84}" width="${W}" height="50" fill="${MX.walk}"/><rect y="${GY - 40}" width="${W}" height="900" fill="${MX.road}"/><rect y="${GY - 40}" width="${W}" height="8" fill="${MX.roadDk}"/>`;
  for (let i = -1; i < 6; i++) b += `<rect x="${F1(-(scroll % 260) + i * 260)}" y="${GY + 80}" width="130" height="12" fill="#e9e6dc" opacity="0.8"/>`;
  return b;
}

window.SHORT = {
  words: ['ミキサー車', '赤信号', '背中の大きな筒', 'ゆっくり回って', 'ドラム', '生コン', 'セメント', '砂利', '砂', '水', '分かれて', '回し続けて'],
  capMax: 11,
  override: {
    // 1. 赤信号でとまった → タイヤは止まっているのに筒は回っている → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), TX = 560, S = 1.12;
      const arr = eo(prog(t, c0 - 0.4, cueE(0) - c0 + 0.2)), bx = lerp(-520, TX, arr);
      let out = streetV(t);
      out += `<rect x="1010" y="560" width="18" height="${GY - 84 - 560}" fill="${MX.frameDk}"/><rect x="960" y="612" width="60" height="12" fill="${MX.frameDk}"/>` + g(signalH(0, 0, { r: 1 }), { x: 716, y: 576, s: 0.6 });
      out += truck(bx, GY, S, { ph: t / 7, spin: bx * 1.1, id: 'h' });
      out += tag(TX + 270 * S, GY - 40 * S, 700, GY + 60, 'タイヤは とまってる', win(t, c1 + 0.4, c2 - 0.2, 0.3), { col: C.blueUi, size: 40 });
      const dO = win(t, mid(1, 0.45), 1e9, 0.3), DX = TX - 70 * S, DY = GY - 238 * S;
      out += g(spinArrow(150, 1, C.red, 14, -160, -40), { x: DX, y: DY, s: S, o: dO });
      out += tag(DX - 60, DY - 130, 250, 600, 'つつは まわってる', win(t, mid(1, 0.45), c2 - 0.2, 0.3), { col: C.red, size: 40 });
      [[200, 640, 130, -12], [560, 590, 110, 10]].forEach(([x, y, sz, r], i) => {
        out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${MX.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c2 + 0.5 + i * 0.5, 0.3) });
      });
      out += head('あかしんごうで とまった', t, c0 + 0.6, c1 - 0.1, C.redUi, 48);
      out += head('タイヤは とまって いるのに…', t, c1 + 0.2, mid(1, 0.45) - 0.1, C.blueUi, 44);
      out += head('つつは ゆっくり まわって いる', t, mid(1, 0.45) + 0.1, c2 - 0.1, C.red, 44);
      out += head('どうして まわって いるの？', t, c2 + 0.2, 1e9, C.redUi, 46);
      return out;
    },
    // 2. 背中の筒は「ドラム」→ 中は まだ固まっていないコンクリート「生コン」→ セメント・砂・砂利・水をまぜたもの
    namakon(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 520, Y = 1080, S = 1.15;
      let out = bgV(MX.room);
      const aO = 1 - prog(t, c2 - 0.5, 0.4), cut = prog(t, c1 + 0.2, 0.8);
      if (aO > 0) {
        let a = `<ellipse cx="${X}" cy="${Y + 4}" rx="${460 * S}" ry="${18 * S}" fill="#000" opacity="0.08"/>`;
        a += truck(X, Y, S, { ph: t / 7, cut, id: 'n', cutOpts: { mixT: t, blades: 0 } });
        a += tag(X - 150 * S, Y - 350 * S, 280, 560, 'ドラム', win(t, c0 + 0.9, c2, 0.3), { col: MX.stripeDk, size: 56 });
        a += tag(X + 20 * S, Y - 190 * S, 760, 560, 'なまコン', win(t, c1 + 2.4, c2, 0.3), { col: MX.shell, size: 56 });
        out += g(a, { o: aO });
        out += head('せなかの つつは「ドラム」', t, c0 + 0.3, c1 - 0.1, MX.stripeDk, 46);
        out += head('なかみは…', t, c1 + 0.2, c1 + 2.3, MX.shell, 48);
        out += head('かたまる まえの コンクリート', t, c1 + 2.5, c2 - 0.5, MX.shell, 44);
      }
      const rO = prog(t, c2 - 0.1, 0.4);
      if (rO > 0) {
        const L2 = TL.scenes[NOW.i].lines[2], dd = (L2.end - L2.start);
        [['cement', 'セメント'], ['sand', 'すな'], ['gravel', 'じゃり'], ['water', 'みず']].forEach(([k, name], i) => {
          const x = 150 + i * 260, st = c2 + 0.5 + dd * 0.16 * i;
          out += pop(`<circle r="92" fill="#fff" filter="url(#shadow)"/>` + ingr[k] + ctext(0, 142, name, { size: 44, w: 900 }), t, st, x, 640);
          if (i) out += g(text(0, 0, '＋', { size: 56, w: 900, fill: C.ochre }), { x: x - 130, y: 640, o: prog(t, st, 0.3) });
        });
        const st2 = c2 + 0.5 + dd * 0.72;
        out += g(arrow2(540, 850, 540, 940, C.ochre, 18), { o: prog(t, st2, 0.4) });
        out += g(ctext(690, 895, 'まぜる', { size: 48, w: 900, fill: C.ochre }), { o: prog(t, st2, 0.4) });
        out += pop(heap(170, 12, 0, 5) + ctext(0, 96, 'なまコン', { size: 52, w: 900, fill: MX.shell }), t, st2 + 0.4, 540, 1070, { s: 1.25 });
        out += head('なまコンの ざいりょう', t, c2 + 0.2, 1e9, MX.shell, 48);
      }
      return out;
    },
    // 3. ドラムを回さないでおくと → まぜたものが分かれてしまう → だから運ぶあいだ ずっと回し続ける
    separate(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const aO = 1 - prog(t, c2 - 0.5, 0.5);
      let out = bgV(MX.room);
      if (aO > 0) {
        const stop = c0 + 1.6, sep = eio(prog(t, c1 + 0.3, 3.2)), X = 540, Y = 800, S = 2.15;
        let a = g(drumCut(0, 'sp', { mixT: Math.min(t, stop), sep, blades: 0 }), { x: X, y: Y, s: S, r: 12 });
        a += g(spinArrow(150, 1, C.accent, 14, -160, -40), { x: X, y: Y, s: S * 0.95, o: 1 - prog(t, stop - 0.3, 0.4) });
        a += pop(badge('まわす', { fill: C.accent, size: 50 }), t, 0.4, 540, 1150, { end: stop });
        a += pop(badge('とめる', { fill: C.red, size: 50 }), t, stop, 540, 1150, { end: c1 + 2.4 });
        const lO = win(t, c1 + 2.6, c2 - 0.5, 0.3);
        a += tag(X - 40, Y + 78, 270, 1160, 'うえに みず', lO, { col: MX.waterDk, size: 48 });
        a += tag(X + 250, Y + 150, 800, 1160, 'したに じゃり', lO, { col: MX.gravel, size: 48 });
        out += g(a, { o: aO });
        out += head('ドラムを まわさないと…', t, c0 + 0.3, c1 - 0.1, C.ochre, 48);
        out += head('ざいりょうが わかれて しまう', t, c1 + 0.3, c2 - 0.5, C.red, 46);
      }
      const bO = prog(t, c2 - 0.3, 0.5);
      if (bO > 0) {
        const TX = 560, S = 1.12;
        let b = streetV(t, (t - c2) * 260);
        b += truck(TX, GY, S, { ph: t / 5, spin: (t - c2) * 300, cut: 1, id: 'sd', cutOpts: { mixT: t, blades: 0 } });
        b += g(spinArrow(150, 1, C.red, 14, -160, -40), { x: TX - 70 * S, y: GY - 238 * S, s: S });
        out += g(b, { o: bO });
        out += head('はこぶ あいだ ずっと まわす', t, c2 + 0.3, 1e9, C.accent, 46);
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV(MX.room);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('なかみが わかれないよう', 76, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('まぜて いるから！', 88, MX.stripeDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(truck(0, 130, 0.55, { ph: t / 5, id: 'ot' }) + g(spinArrow(150, 1, C.red, 16, -160, -40), { x: -38, y: -1, s: 0.55 }), t, 0.9, 540, 1080);
    return out;
  },
};
})();
