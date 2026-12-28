// スケートのスピン ショート：縦の画面（1080×1920）用に描いた場面。道具（まわる人・うえから見た人・まわる はやさ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bigQv = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
// たての スケートリンク
function rinkV() {
  let o = `<rect width="${W}" height="1920" fill="#d5e7f2"/>`;
  for (let i = 0; i < 9; i++) o += `<circle cx="${60 + i * 122}" cy="${560 + (i % 2) * 34}" r="26" fill="${['#f2b8a6', '#f6d28c', '#b8d8b0', '#c3b8e6'][i % 4]}" opacity="0.55"/>`;
  o += `<rect x="0" y="640" width="${W}" height="110" fill="#ffffff"/><rect x="0" y="640" width="${W}" height="16" fill="#d9614f"/><rect x="0" y="738" width="${W}" height="12" fill="#b9cbd8"/>`;
  o += `<linearGradient id="icegv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK.ice2}"/><stop offset="1" stop-color="${SK.ice}"/></linearGradient><rect x="0" y="750" width="${W}" height="1170" fill="url(#icegv)"/>`;
  [[120, 880, 220], [700, 840, 260], [380, 1330, 320], [820, 1150, 180]].forEach(([x, y, w]) => { o += `<path d="M ${x} ${y} q ${w / 2} -14 ${w} 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`; });
  return o;
}
const paperV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;

window.SHORT = {
  words: ['スピン', 'ぎゅっと', '速く回り', 'じくから遠い', '大きな円', '変えにくく', '変えにくさ', '回るいきおい', '同じまま', '回る速さ'],
  capMax: 11,
  override: {
    // 1. くるくる回るスピン → うでをぎゅっとよせると きゅうに速く → けりなおしていないのに どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const tIn = cueF(1, 0.5), armF = x => 1 - eio(prog(x, tIn, 0.9));
      const arm = armF(t), phi = spinPhi(t, armF, 0.42, 6);
      let out = rinkV();
      out += iceShadow(540, 1222, 1.9) + g(skater(phi, arm, { spd: 1 - arm }), { x: 540, y: 1220, s: 1.7 });
      out += head('くるくる まわる「スピン」', t, c0 + 0.6, c1 - 0.1, C.blueUi, 50);
      out += head('うでを ぎゅっと よせると', t, c1 + 0.2, tIn + 1.2, SK.dressDark, 50);
      out += head('きゅうに はやく！', t, tIn + 1.3, c2 - 0.1, '#d4612a', 54);
      out += head('けりなおして いないのに？', t, c2 + 0.2, 1e9, C.redUi, 48);
      out += pop(bigQv(170), t, cueF(2, 0.5), 880, 700);
      return out;
    },
    // 2. うでを広げると手はじくから遠くで大きな円 → 遠いほど回り方を変えにくい → よせると「変えにくさ」が小さく
    top(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const armF = x => 1 - eio(prog(x, c2 + 0.6, 1.0));
      const arm = armF(t), phi = spinPhi(t, armF, 0.16, 4);
      const TX = 540, TY = 820, R = 270;
      let out = paperV();
      let a = `<circle r="${R + 62}" fill="${SK.ice}" stroke="${SK.ice2}" stroke-width="6"/>`;
      const r = lerp(R * 0.2, R, arm);
      a += `<circle r="${F1(r)}" fill="none" stroke="#e58a2a" stroke-width="8" stroke-dasharray="18 14" opacity="${prog(t, c0 + 1.4, 0.5)}"/>`;
      a += skaterTop(phi, arm, { R, glow: win(t, c1, c2 + 0.6, 0.4) * (0.7 + 0.3 * Math.sin(t * 6)) });
      a += `<circle r="10" fill="${C.red}"/>`;
      out += g(a, { x: TX, y: TY, o: prog(t, 0.1, 0.4) });
      out += g(ctext(540, 1200, 'まわる ひとを うえから みた ところ', { size: 34, w: 700, fill: C.muted }), { o: prog(t, 0.2, 0.4) });
      // じくの しるし
      out += g(`<path d="M ${TX + 14} ${TY + 14} L 870 1130" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>` + g(badge('じく', { fill: C.red, size: 40 }), { x: 900, y: 1140 }), { o: prog(t, 0.4, 0.4) });
      out += head('てが とおくで おおきな えん', t, c0 + 0.3, c1 - 0.1, '#d4762a', 48);
      out += head('とおい おもさほど かえにくい', t, c1 + 0.2, c2 - 0.1, C.ink, 46);
      out += head('よせると「かえにくさ」が へる', t, c2 + 0.2, 1e9, SK.dressDark, 46);
      return out;
    },
    // 3. 回るいきおい → 外から力がはたらかなければ同じまま → 変えにくさが小さくなると 回る速さが大きく
    keep(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const tIn = c2 + 1.6, armF = x => 1 - eio(prog(x, tIn, 1.2));
      const arm = armF(t), phi = spinPhi(t, armF, 0.3, 4);
      let out = paperV();
      out += `<ellipse cx="870" cy="764" rx="110" ry="16" fill="${SK.ice2}"/>` + g(skater(phi, arm, { spd: (1 - arm) * 0.9 }), { x: 870, y: 760, s: 0.7 });
      // 四角：よこ＝変えにくさ、たて＝速さ、広さ＝回るいきおい（同じ）
      const A = 600 * 200, Wd = lerp(240, 600, arm), H = A / Wd, X0 = 540 - Wd / 2, Y0 = 1060;
      const rO = prog(t, c0 + 0.4, 0.5);
      if (rO > 0) {
        let rr = `<rect x="${F1(X0)}" y="${F1(Y0 - H)}" width="${F1(Wd)}" height="${F1(H)}" rx="18" fill="#ffd98a" stroke="#d4762a" stroke-width="8"/>`;
        rr += ctext(540, Y0 - H / 2 - (Wd < 420 ? 30 : 0), Wd < 420 ? 'まわる' : 'まわる いきおい', { size: 46, w: 900, fill: '#8a4a12' });
        if (Wd < 420) rr += ctext(540, Y0 - H / 2 + 30, 'いきおい', { size: 46, w: 900, fill: '#8a4a12' });
        out += g(rr, { o: rO });
        const dO = prog(t, c2 + 0.3, 0.4);
        if (dO > 0) {
          let d = `<path d="M ${F1(X0)} ${Y0 + 44} L ${F1(X0 + Wd)} ${Y0 + 44} M ${F1(X0 + 18)} ${Y0 + 30} L ${F1(X0)} ${Y0 + 44} L ${F1(X0 + 18)} ${Y0 + 58} M ${F1(X0 + Wd - 18)} ${Y0 + 30} L ${F1(X0 + Wd)} ${Y0 + 44} L ${F1(X0 + Wd - 18)} ${Y0 + 58}" fill="none" stroke="${SK.dressDark}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
          d += ctext(540, Y0 + 100, 'かえにくさ', { size: 42, w: 900, fill: SK.dressDark });
          d += `<path d="M ${F1(X0 - 44)} ${Y0} L ${F1(X0 - 44)} ${F1(Y0 - H)} M ${F1(X0 - 58)} ${Y0 - 18} L ${F1(X0 - 44)} ${Y0} L ${F1(X0 - 30)} ${Y0 - 18} M ${F1(X0 - 58)} ${F1(Y0 - H + 18)} L ${F1(X0 - 44)} ${F1(Y0 - H)} L ${F1(X0 - 30)} ${F1(Y0 - H + 18)}" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
          d += text(X0 - 70, Y0 - H / 2, 'はやさ', { size: 42, w: 900, fill: C.blueUi, anchor: 'end' });
          out += g(d, { o: dO });
        }
      }
      out += head('「まわる いきおい」', t, c0 + 0.3, c1 - 0.1, '#d4762a', 50);
      out += head('いきおいは おなじ まま', t, c1 + 0.2, c2 - 0.1, '#d4762a', 50);
      out += head('かえにくさ へる → はやく なる', t, c2 + 0.2, 1e9, C.blueUi, 46);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#e6f3fa"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('うでの おもさが じくに', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ちかづくから！', 100, SK.dress), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 910);
    out += pop(g(skater(spinPhi(t, () => 0, 0.42, 6), 0, { spd: 1 }), { s: 0.62 }), t, 0.9, 540, 1240);
    return out;
  },
};
})();
