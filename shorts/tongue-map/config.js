// したの ちず ショート：縦の画面（1080×1920）用に描いた場面。道具（うえから みた した・ちずの いろわけ・ラベル・まる ばつ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
// ちずの ラベル3つ（たての がめん用。じを すこし ちいさく）
const labelsV = (t, X, Y, S, st, x2, end = 1e9) =>
  leadLabel(t, st[2], X + 150 * S, Y - 205 * S, x2, 'おく：にがい', TG.bitter, { end, size: 40 }) +
  leadLabel(t, st[1], X + 172 * S, Y, x2, 'よこ：すっぱい', TG.sour, { end, size: 40 }) +
  leadLabel(t, st[0], X + 110 * S, Y + 205 * S, x2, 'さき：あまい', TG.sweet, { end, size: 40 });

window.SHORT = {
  words: ['舌の地図', '舌の先', 'あまい', 'にがい', 'すっぱい', 'ほんとう', '教科書', 'まちがい', '1901年', '感じやすさ', '少しだけ差', '味の種類', '舌じゅう'],
  capMax: 11,
  override: {
    // 1. 「先はあまい、横はすっぱい、奥はにがい」という舌の地図 → これって、ほんとう？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), L0 = cueE(0) - c0, X = 320, Y = 850, S = 1.05;
      let out = bgV();
      const st = [c0 + L0 * 0.06, c0 + L0 * 0.3, c0 + L0 * 0.5];
      out += pop(tongue('vth', { zones: mapZones(prog(t, st[0], 0.5), prog(t, st[1], 0.5), prog(t, st[2], 0.5)) }), t, 0.2, X, Y, { d: 0.5, s: S });
      out += labelsV(t, X, Y, S, st.map(s => s + 0.3), 610);
      out += g(ctext(X, 1190, 'うえから みた した', { size: 36, w: 900, fill: C.muted }), { o: prog(t, 0.5, 0.3) });
      out += head('「したの ちず」', t, c0 + L0 * 0.6, c1 - 0.1, C.ink, 52);
      out += head('これって、ほんとう？', t, c1 + 0.3, 1e9, C.redUi, 50);
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: TG.bitter, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cueF(1, 0.55), 850, 1190);
      return out;
    },
    // 2. この地図は、長いあいだ教科書などにのってきた → でも、まちがい
    map(t) {
      const c0 = cue(0), c1 = cue(1), BX = 540, BY = 850, BS = 2.0;
      let out = bgV();
      const bk = `<path d="M -230 -150 Q -120 -180 0 -150 Q 120 -180 230 -150 V 170 Q 120 140 0 170 Q -120 140 -230 170 Z" fill="#fff" stroke="${C.ochre}" stroke-width="10" stroke-linejoin="round"/><path d="M 0 -150 V 170" stroke="${C.ochre}" stroke-width="8"/>` +
        g(tongue('vtb', { zones: mapZones() }), { x: -115, y: 6, s: 0.36 }) + [-90, -50, -10, 30, 70, 110].map((y, i) => `<line x1="40" y1="${y}" x2="${i % 3 === 2 ? 150 : 195}" y2="${y + 4}" stroke="${C.line}" stroke-width="9" stroke-linecap="round"/>`).join('');
      out += pop(g(bk, { s: BS }), t, 0.2, BX, BY);
      out += g(ctext(BX, 1240, 'きょうかしょ', { size: 44, w: 900, fill: C.ochre }), { o: prog(t, c0 + 0.5, 0.3) });
      out += head('ながい あいだ のって きた ちず', t, c0 + 0.3, c1 - 0.1, C.ochre, 44);
      const xk = prog(t, cueF(1, 0.45), 0.35);
      if (xk > 0) out += g(cross(0, 0, 2.2), { x: BX - 115 * BS, y: BY + 6 * BS, o: xk * 0.92, s: lerp(1.3, 1, eo(xk)) });
      out += head('でも、これは まちがい！', t, c1 + 0.2, 1e9, C.red, 52);
      return out;
    },
    // 3. もとは1901年のドイツの論文 → 示していたのは、感じやすさに少しだけ差があること → 味の種類がちがう、ではなかった
    paper(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), CX = 540, CY = 760, CS = 0.9;
      let out = bgV();
      const axes = `<path d="M -180 -70 V 170 H 190" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + [-30, 20, 70, 120].map(y => `<line x1="-196" y1="${y}" x2="-180" y2="${y}" stroke="${C.ink}" stroke-width="5"/>`).join('');
      const gk = eo(prog(t, c0 + 1.2, 1.2));
      let c = card(540, 500) + g(badge('1901ねん', { fill: C.ochre, size: 46, pad: 36 }), { y: -196 }) + text(0, -122, 'ドイツの ろんぶん', { size: 42, w: 900 });
      c += g(axes + [['さき', 150], ['よこ', 166], ['おく', 138]].map(([s, h], i) => `<rect x="${-130 + i * 105}" y="${170 - h * gk}" width="64" height="${Math.max(h * gk, 0.001)}" rx="8" fill="${C.blueUi}"/>` + text(-98 + i * 105, 204, s, { size: 30, w: 900, fill: C.muted })).join(''), { o: prog(t, c0 + 0.8, 0.4) });
      out += pop(g(c, { s: CS }), t, 0.2, CX, CY);
      // すこしだけの さ：ぼうの あたまを むすぶ せん
      const dO = win(t, cueF(1, 0.5), c2 + 0.3, 0.3);
      if (dO > 0) out += g(`<line x1="-150" y1="4" x2="150" y2="4" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 12"/><line x1="-150" y1="32" x2="150" y2="32" stroke="${C.red}" stroke-width="6" stroke-dasharray="10 12"/>` + text(150, -40, 'すこしの さ', { size: 34, w: 900, fill: C.red }), { x: CX, y: CY, s: CS, o: dO });
      const row = (icon, s) => card(900, 130) + g(icon, { x: -380 }) + text(-310, 2, s, { size: 46, w: 900, anchor: 'start' });
      out += pop(row(okMark(40), 'かんじやすさに すこしだけ さ'), t, cueF(1, 0.45), 540, 1070);
      out += pop(row(ngMark(40), 'あじの しゅるいが ちがう'), t, c2 + 0.5, 540, 1200);
      out += head('もとは 1901ねんの ろんぶん', t, c0 + 0.3, c1 - 0.1, C.ochre, 46);
      out += head('ろんぶんが しめして いたのは…', t, c1 + 0.2, c2 - 0.1, C.blueUi, 44);
      out += head('しゅるいが ちがう、ではなかった', t, c2 + 0.3, 1e9, C.red, 42);
      return out;
    },
    // 4. 味を受けとるしくみは、舌じゅうに広がっている
    every(t) {
      const c0 = cue(0), L = cueE(0) - c0, X = 540, Y = 800, S = 1.0;
      let out = bgV();
      let dots = '', n = 0;
      for (let r = 0; r < 6; r++) {
        const xs = r < 5 ? [-140, -47, 47, 140] : [-66, 66];
        xs.forEach((x, cc) => {
          const st = c0 + 0.2 + rnd(n, 2) * L * 0.7, col = TASTES[(r + cc) % 4][1];
          dots += pop(`<circle r="24" fill="${col}" stroke="#fff" stroke-width="6"/>`, t, st, x + (rnd(n, 5) - 0.5) * 30, -205 + r * 80 + (rnd(n, 7) - 0.5) * 24, { d: 0.4 });
          n++;
        });
      }
      out += pop(tongue('vte', { inner: dots }), t, 0.2, X, Y, { d: 0.5, s: S });
      const ws = TASTES.map(([s]) => tw(s, 38, 700) + 68), tot = ws.reduce((a, b) => a + b, 0) + 3 * 18; let x = 540 - tot / 2;
      TASTES.forEach(([s, col], i) => { out += pop(badge(s, { fill: col, size: 38 }), t, c0 + 0.3 + i * 0.35, x + ws[i] / 2, 1180); x += ws[i] + 18; });
      out += head('あじの しくみは したじゅうに', t, c0 + 0.3, 1e9, C.accent, 46);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('「したの ちず」は まちがい', 70, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('あじは したじゅうで！', 84, C.red), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(tongue('vto', { inner: [[-110, -150, 0], [80, -120, 1], [-60, -20, 2], [110, 30, 3], [-100, 110, 1], [40, 150, 0]].map(([x, y, k]) => `<circle cx="${x}" cy="${y}" r="26" fill="${TASTES[k][1]}" stroke="#fff" stroke-width="6"/>`).join('') }), { s: 0.48 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
