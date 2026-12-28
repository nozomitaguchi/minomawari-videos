// おなかがフワッ ショート：縦の画面（1080×1920）用に描いた場面。道具（liftView・onScale・person・scalePad・dial・speedArrow・fuwa・slideG・slider・tag）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
// エレベーターの たてあなを y 400〜1260 に切りとって描く（本編の liftView を 200 下げる）
const DY = 200, LCX = 310;
const liftV = (t, o) => `<defs><clipPath id="sfclip"><rect x="0" y="400" width="${W}" height="860"/></clipPath></defs><g clip-path="url(#sfclip)">` + g(liftView(t, o), { y: DY }) + `</g>`;
const DIAL = [830, 680, 0.8], SPD = [830, 1065, 0.78];

// 体重計にのった人のエレベーター。ph: [始まり, 終わり, 'upgo'|'downgo'|'upstop'|'steady']
function liftScene(t, ph) {
  const kind = ph[2], p0 = ph[0], x = Math.max(0, t - p0);
  let v = 0, off = 0, k = 0;
  if (kind === 'upgo') { v = Math.min(1, x * 0.12); off = 32 * x * x; k = 0.75 * eo(prog(x, 0.02, 0.8)); }
  else if (kind === 'downgo') { v = -Math.min(1, x * 0.16); off = -34 * x * x; k = -0.75 * eo(prog(x, 0.02, 0.8)); }
  else if (kind === 'upstop') { const D = Math.max(1, ph[1] - p0), q = clamp(x / D); v = 0.85 * (1 - q); off = 520 * D * (q - q * q / 2); k = -0.75 * eo(prog(x, 0.1, 0.7)) * (1 - prog(x, D, 0.5)); }
  else { v = -0.7; off = -420 * x; k = 0; }
  let out = liftV(t, { cx: LCX, fy: 980, off, inner: onScale(t, { up: 1 + (k > 0 ? 0.45 : 0.5) * k }) });
  out += fuwa(LCX + 10, 980 + DY - 215, k < -0.3 ? 1 : 0, t, 0.9);
  const dip = Math.min(prog(t, p0 - 0.25, 0.3), 1 - prog(t, ph[1], 0.3));
  out += `<rect x="${LCX - 300}" y="400" width="600" height="860" fill="${C.paper}" opacity="${F1((1 - dip) * 100) / 100}"/>`;
  out += g(speedArrow(0, 0, v, 1), { x: SPD[0], y: SPD[1], s: SPD[2] });
  const read = k > 0.3 ? 'おもく なる' : k < -0.3 ? 'かるく なる' : kind === 'steady' && x > 0.6 ? 'ふだんの すうじ' : '';
  out += g(dial(k, { read, readO: 1 }), { x: DIAL[0], y: DIAL[1], s: DIAL[2] });
  return out;
}
// フェーズの区切り（場面の行 k の少し前から、次の行の少し前まで）
const phases = (list) => list.map(([k, kind], i) => [i === 0 ? cue(k) + 0.5 : cue(k) - 0.1, i < list.length - 1 ? cue(list[i + 1][0]) - 0.35 : 1e9, kind]);
const pick = (t, P) => P.reduce((a, p) => (t >= p[0] - 0.1 ? p : a), P[0]);

window.SHORT = {
  words: ['エレベーター', '下へ動きだしました', 'フワッと浮いた', 'すべり台', '体重計', 'おし返す力', '地球が体を引く力', 'つり合って', '上へ速くなりはじめる', '強くおし上げ', '下へ速くなりはじめる', '弱まって', '止まりかける', '同じ速さ', 'ふだんの数字', '軽くなる一瞬'],
  capMax: 11,
  override: {
    // 1. エレベーターが下へ動きだした → おなかがフワッ（吹き出し）→ すべり台の急なところでも。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3), CX = 540, FY = 900;
      const ts = c0 + 0.5, x = Math.max(0, t - ts), A = 130, Tm = 3, off = -(x < Tm ? 0.5 * A * x * x : 0.5 * A * Tm * Tm + A * Tm * (x - Tm));
      let out = bgV();
      out += liftV(t, { cx: CX, fy: FY, off, w: 480, h: 520 });
      const wide = t > c1 && t < c3 ? 'wide' : null;
      out += kidShow('S', t, CX - 105, FY + DY, { s: 0.52, start: 0, n: 0, enter: 'pop', side: 'left', eyes: wide });
      out += kidShow('B', t, CX + 115, FY + DY, { s: 0.52, start: 0, n: 1, enter: 'pop', bubble: false, eyes: wide });
      const dO = win(t, ts, c1 + 0.5, 0.3), p = Math.max(0, Math.sin(t * 5)) * 10;
      out += arrowDn(965, 640 + p, 170, C.muted, 26, dO) + g(ctext(965, 580, 'したへ', { size: 48, w: 900, fill: C.muted }), { o: dO });
      const fO = win(t, c1 + 0.5, c3 + 0.4, 0.3);
      out += fuwa(CX - 105, FY + DY - 330, fO * (1 - win(t, cue(2) - 0.2, cueE(2) + 0.1, 0.2)), t, 0.7) + fuwa(CX + 115, FY + DY - 318, fO, t + 0.5, 0.7);
      const sO = prog(t, c3 - 0.2, 0.5);
      if (sO > 0) {
        const u = ((t - c3) % 2.6) / 2.6, ku = clamp((u - 0.12) / 0.6), [sx, sy] = slidePt(ku);
        const sc = g(`<rect x="-380" y="-330" width="760" height="660" rx="32" fill="#e3f3fb"/><rect x="-380" y="230" width="760" height="100" fill="#a9d48f"/>` +
          g(slideG() + (u > 0.9 ? '' : slider(ku, '#e0715f')), { x: 10, y: 230, s: 1.15 }) + fuwa(10 + sx * 1.15 + 150, 230 + sy * 1.15 - 70, ku > 0.15 && ku < 0.75 ? 1 : 0, t, 1.0) +
          ctext(0, -270, 'すべりだいでも', { size: 52, w: 900, fill: C.ink }), { x: 540, y: 860, o: sO });
        out += `<g filter="url(#shadow)">${sc}</g>`;
      }
      out += head('エレベーターが したへ', t, c0 + 0.3, c1 - 0.1, C.muted, 48);
      out += head('おなかが フワッ！', t, c1 + 0.2, c3 - 0.1, EV.fuwa, 50);
      out += head('すべりだいの きゅうな ところも', t, c3 + 0.2, mid(3, 0.45), C.accent, 44);
      out += head('どうして フワッと するの？', t, mid(3, 0.45) + 0.1, 1e9, EV.fuwa, 46);
      return out;
    },
    // 2. 体重計がはかっているのは、台が体を下からおし返す力 → ふだんは、地球が体を引く力とつり合う
    scale(t) {
      const c0 = cue(0), c1 = cue(1), PX = 540, PY = 1150;
      let out = bgV() + `<rect x="0" y="${PY}" width="${W}" height="140" fill="${C.paperSoft}"/><line x1="0" y1="${PY}" x2="${W}" y2="${PY}" stroke="${C.line}" stroke-width="6"/>`;
      const uO = prog(t, mid(0, 0.45), 0.4), dO = prog(t, mid(1, 0.25), 0.4), p = Math.max(0, Math.sin(t * 5)) * 8;
      out += g(scalePad() + g(person(), { y: -30, s: 0.95 }), { x: PX, y: PY });
      out += tag(250, 1222, 'たいじゅうけい', PX - 124, PY - 16, win(t, c0 + 0.2, c1 - 0.2, 0.3), { size: 42, col: C.blueUi });
      out += arrowUp(PX + 170, PY - 40 - p, 170, EV.push, 24, uO) + g(ctext(800, 830, 'だいが', { size: 46, w: 900, fill: EV.push }) + ctext(800, 886, 'おしかえす ちから', { size: 46, w: 900, fill: EV.push }), { o: uO });
      out += arrowDn(PX - 170, PY - 330 + p, 170, EV.pull, 24, dO) + g(ctext(200, 740, 'ちきゅうが', { size: 46, w: 900, fill: EV.pull }) + ctext(200, 798, 'ひく ちから', { size: 46, w: 900, fill: EV.pull }), { o: dO });
      out += head('たいじゅうけいが はかるのは…', t, c0 + 0.3, mid(0, 0.45) + 0.5, C.blueUi, 44);
      out += head('だいが からだを おしかえす ちから', t, mid(0, 0.45) + 0.6, c1 - 0.1, EV.push, 40);
      out += head('ふだんは ちょうど つりあう', t, c1 + 0.2, 1e9, C.accent, 46);
      return out;
    },
    // 3. 上へ速くなりはじめる → 重く／下へ速くなりはじめる → 床のおす力が弱まって軽く／上へ行くのが止まりかけるときも同じ
    down(t) {
      const P = phases([[0, 'upgo'], [1, 'downgo'], [2, 'upstop']]);
      let out = bgV() + liftScene(t, pick(t, P));
      out += head('うえへ はやく なりはじめる', t, cue(0) + 0.3, mid(0, 0.5), C.redUi, 46);
      out += head('ゆかが つよく おしあげる', t, mid(0, 0.5) + 0.1, cue(1) - 0.1, EV.push, 46);
      out += head('したへ はやく なりはじめる', t, cue(1) + 0.2, mid(1, 0.45), C.blueUi, 46);
      out += head('ゆかの おす ちからが よわまる', t, mid(1, 0.45) + 0.1, cue(2) - 0.1, EV.push, 44);
      out += head('うえへ いくのが とまりかける', t, cue(2) + 0.2, 1e9, C.blueUi, 44);
      return out;
    },
    // 4. 同じ速さで動いているあいだは、ふだんの数字 → フワッとするのは、軽くなる一瞬
    light(t) {
      const P = phases([[0, 'steady'], [1, 'downgo']]);
      let out = bgV() + liftScene(t, pick(t, P));
      out += head('おなじ はやさの あいだは ふだん', t, cue(0) + 0.3, cue(1) - 0.1, C.muted, 42);
      out += head('フワッは かるく なる いっしゅん', t, cue(1) + 0.2, 1e9, EV.fuwa, 44);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('うごきが かわる ときの', 76, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('かるく なる いっしゅん！', 80, EV.fuwa), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(person(), { s: 0.6 }) + fuwa(110, -250, 1, t, 0.75), t, 0.9, 540, 1250);
    return out;
  },
};
})();
