// ぬれた服 ショート：縦の画面（1080×1920）用に描いた場面。道具（シャツ・しみ・コップ・しずく・布のだんめん・光のすじ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
// 名前の札（px,py を指す線と、lx,ly の札）
const note = (px, py, lx, ly, str, o, col, size = 40) => o <= 0 ? '' : g(`<path d="M ${px} ${py} L ${lx} ${ly}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="9" fill="${col}"/>` + g(badge(str, { fill: col, size }), { x: lx, y: ly }), { o });
// 布のだんめん（本編の 1200×620）を 縦の画面に置く
const SX = 540, SY = 930, SS = 0.8;
const up = P => [[P[0][0], -440], ...P.slice(1)];   // 光は 上の ほうから 入る
const upOut = P => [P[0], P[1], [P[2][0] + (P[2][0] - P[1][0]) * 0.5, -440]];

window.SHORT = {
  words: ['ぬれたところ', '色がこく', 'すきとおった水', '小さなすき間', 'さかい目', '白っぽい光', '水でうまります', '光の進み方', 'はね返る光', '色のもと'],
  capMax: 11,
  override: {
    // 1. シャツに水をこぼす → ぬれたところだけ こい → すきとおった水なのに どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV(WD.wall) + `<rect y="1130" width="${W}" height="800" fill="${WD.table}"/>`;
      const wetK = eo(prog(t, c0 + 1.9, 1.6)), dark = prog(t, c0 + 2.1, 1.3);
      out += g(shirt('hs', WD.dry, blot(10, 20, 105, wetK, mix(WD.dry, WD.wet, dark))), { x: 540, y: 900, s: 1.45 });
      // コップが かたむいて、水が こぼれる
      const tilt = eio(prog(t, c0 + 0.7, 0.8)) * (1 - eio(prog(t, c0 + 2.9, 0.7)));
      const gx = lerp(250, 200, eio(prog(t, c2 - 0.2, 0.6))), gs = lerp(0.5, 0.62, eio(prog(t, c2 - 0.2, 0.6)));
      out += g(glass(lerp(0.75, 0.4, prog(t, c0 + 1.3, 1.3)), { id: 'hg' }), { x: gx, y: 590, s: gs, r: tilt * 70 });
      for (let i = 0; i < 7; i++) {
        const a = (t - (c0 + 1.3 + i * 0.2)) / 0.5;
        if (a > 0 && a < 1) out += drop(lerp(350, 550, a), lerp(560, 900, a * a), 0.9);
      }
      const rk = win(t, c1 + 0.5, c2 - 0.2, 0.4);
      if (rk > 0) out += `<circle cx="555" cy="930" r="215" fill="none" stroke="${C.ochre}" stroke-width="9" stroke-dasharray="24 18" stroke-dashoffset="${f1(-t * 30)}" opacity="${rk}"/>`;
      out += head('ぬれた ところだけ こい', t, c1 + 0.3, c2 - 0.1, WD.vivid, 50);
      out += note(280, 600, 420, 560, 'すきとおった みず', prog(t, c2 + 0.3, 0.3), C.blueUi, 40);
      out += head('どうして こく みえる？', t, c2 + 0.2, 1e9, C.redUi, 50);
      out += pop(ctext(0, 0, '？', { size: 200, w: 900, fill: C.ochre }), t, cueF(2, 0.45), 900, 700);
      return out;
    },
    // 2. 糸のあいだは 空気のすき間 → さかい目で 光が少しずつ はね返る → 白っぽい光が たくさん 目にもどる
    dry(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      let p = section('dsec');
      const lO = win(t, c0 + 0.8, c1 - 0.1, 0.3);
      if (lO > 0) for (let k = -4; k <= 4; k++) p += `<circle cx="${k * 130 + 65}" cy="-160" r="${f1(15 + Math.sin(t * 4 + k) * 4)}" fill="none" stroke="${C.ochre}" stroke-width="6" opacity="${lO * 0.9}"/>`;
      DRYRAYS.forEach((P, i) => { p += bounce(i % 2 ? upOut(up(P)) : upOut(up(P)), t, c1 + 0.4 + i * 0.55, i); });
      out += g(p, { x: SX, y: SY, s: SS });
      out += g(ctext(540, 1215, 'ぬのを よこから みた ところ', { size: 36, w: 700, fill: C.muted }), { o: prog(t, 0.3, 0.4) });
      out += note(SX - 325 * SS, SY + 140 * SS, 250, 620, 'いと', lO, WD.vivid, 44);
      out += note(SX + 130 * SS, SY + 92 * SS, 770, 620, 'くうきの すきま', lO, C.ochre, 44);
      out += head('いとの あいだは くうきの すきま', t, c0 + 0.3, c1 - 0.1, C.ochre, 44);
      out += head('さかいめで ひかりが はねかえる', t, c1 + 0.2, c2 - 0.1, '#d4761a', 44);
      out += head('しろっぽい ひかりが めに もどる', t, c2 + 0.2, 1e9, '#d4761a', 44);
      return out;
    },
    // 3. すき間が水でうまる → 糸と水は 光の進み方がにている → はね返る光がへる → おくまで進んで 色のもとに すいこまれる
    wet(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = bgV();
      const water = eio(prog(t, c0 + 0.5, 3.0));
      let p = section('wsec', { water });
      WETRAYS.forEach((P, i) => {
        const st = c3 + 0.4 + i * 0.45, ak = prog(t, st + 0.9, 0.8);
        if (ak > 0) p += `<circle cx="${P[2][0]}" cy="${P[2][1]}" r="${f1(46 + Math.sin(ak * Math.PI) * 10)}" fill="#163f78" opacity="${f1(0.75 * ak)}"/>`;
      });
      WETRAYS.forEach((P, i) => {
        const Q = up(P);
        p += ray([Q[0], Q[1]], prog(t, c2 + 0.4 + i * 0.3, 0.8), t, { seed: i, flow: t < c3 });
        const st = c3 + 0.4 + i * 0.45;
        p += ray([Q[1], Q[2]], prog(t, st, 0.9), t, { seed: i + 2, flow: false });
        if (t > st + 0.9) for (let j = 0; j < 2; j++) { const q = pcut(Q, (t * 0.4 + j / 2 + i * 0.37) % 1).pop(); p += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="7" fill="#fff6c9" opacity="0.95"/>`; }
        p += spark(P[2][0], P[2][1], prog(t, st + 0.9, 0.7), '#fff6c9');
      });
      out += g(p, { x: SX, y: SY, s: SS });
      for (let i = 0; i < 3; i++) { const a = (t - (c0 + 0.1 + i * 0.25)) / 0.5; if (a > 0 && a < 1) out += drop(340 + i * 200, lerp(520, 680, a * a), 0.9); }
      // くらべ：糸と空気は ちがう／糸と水は にている
      const pO = win(t, c1 + 0.2, c2 - 0.1, 0.3);
      if (pO > 0) {
        const th = x => `<circle cx="${x}" cy="0" r="38" fill="${WD.thread}" stroke="${WD.threadD}" stroke-width="5"/>`;
        const sq = (x, col) => `<rect x="${x - 38}" y="-38" width="76" height="76" rx="12" fill="${col}" stroke="#9db4c4" stroke-width="5"/>`;
        let q = card(1000, 200);
        q += pop(th(-420) + sq(-330, '#fff') + ctext(-420, 66, 'いと', { size: 28, w: 900 }) + ctext(-330, 66, 'くうき', { size: 28, w: 900 }) + ctext(-175, 4, 'ちがう', { size: 42, w: 900, fill: C.redUi }), t, cueF(1, 0.3), 0, -14);
        q += pop(th(70) + sq(160, WD.water) + ctext(70, 66, 'いと', { size: 28, w: 900 }) + ctext(160, 66, 'みず', { size: 28, w: 900 }) + ctext(345, 4, 'にている', { size: 42, w: 900, fill: C.blueUi }), t, cueF(1, 0.05), 0, -14);
        out += g(q, { x: 540, y: 590, o: pO });
      }
      out += note(SX - 262 * SS, SY + 20 * SS, 300, 1215, 'いろの もと', prog(t, cueF(3, 0.6), 0.3), '#163f78', 42);
      out += head('すきまが みずで うまる', t, c0 + 0.5, c1 - 0.1, C.blueUi, 48);
      out += head('ひかりの すすみかたが にている', t, c1 + 0.2, c2 - 0.1, C.blueUi, 44);
      out += head('はねかえる ひかりが へる', t, c2 + 0.2, c3 - 0.1, '#d4761a', 48);
      out += head('おくで いろの もとに すいこまれる', t, c3 + 0.2, 1e9, '#163f78', 42);
      return out;
    },
  },
  outro(t) {
    let out = bgV(WD.wall);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('はねかえる ひかりが', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('へるから！', 100, WD.vivid), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 910);
    out += pop(g(shirt('os', WD.dry, blot(10, 20, 105, 1, WD.wet)), { s: 0.62 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
