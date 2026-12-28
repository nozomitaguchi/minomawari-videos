// よつばの クローバー ショート：縦の画面（1080×1920）用に描いた場面。道具（クローバー・いでんし・おひさま・おんどけい・じょうけんの カード）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const roomV = () => `<rect width="${W}" height="1920" fill="${CL.room}"/>`;
// はらっぱ（縦）
const FIELDV = Array.from({ length: 24 }, (_, i) => [70 + (i % 6) * 180 + rnd(i, 1) * 70 + (Math.floor(i / 6) % 2) * 50, 1040 + Math.floor(i / 6) * 62 + rnd(i, 2) * 22, 22 + rnd(i, 3) * 8, rnd(i, 4) * 120]);
function fieldV(t, show = 0) {
  let o = `<rect width="${W}" height="1920" fill="${CL.sky}"/><ellipse cx="540" cy="1640" rx="1100" ry="700" fill="${CL.grass}"/><ellipse cx="200" cy="1760" rx="800" ry="640" fill="${CL.grassDk}" opacity="0.5"/>`;
  FIELDV.forEach(([x, y, r, rot], i) => { const k = prog(t, show + i * 0.04, 0.4); if (k > 0) o += g(clover(3, r, { stem: r * 1.6, rot }), { x, y: y + Math.sin(t * 1.3 + i) * 2, s: Math.max(back(k), 0.001) }); });
  return o;
}

window.SHORT = {
  words: ['クローバー', '3枚', '四つ葉', 'なかなか見つからない', '目印', '遺伝子', '生まれつきの性質', '日の長さ', '温度', 'まわりの様子', '両方'],
  capMax: 11,
  override: {
    // 1. 原っぱのクローバー → 葉はふつう3枚 → ときどき4枚の「四つ葉」→ なかなか見つからないのは、どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = fieldV(t, 0.1);
      const LX = 540, LY = 730, R = 225, lk = prog(t, c1 - 0.3, 0.6);
      if (lk > 0) {
        const four = prog(t, c2 + 0.2, 0.5), n = four > 0.5 ? 4 : 3, sw = four > 0 && four < 1 ? Math.abs(1 - four * 2) : 1;
        let b = `<circle r="${R}" fill="#f6fbef" stroke="${C.blueUi}" stroke-width="16"/>` + g(clover(n, 125, { stem: 205 }), { y: 10, s: Math.max(sw, 0.05) });
        for (let i = 0; i < n; i++) { const [px, py] = leafPos(n, i, 125); b += numDot(i + 1, px, py + 10, n === 3 ? win(t, c1 + 0.5 + i * 0.5, c2 + 0.3, 0.25) : prog(t, c2 + 1.0 + i * 0.45, 0.25), n === 4 ? C.red : C.ochre); }
        out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      }
      out += head('はらっぱの クローバー', t, c0 + 0.3, c1 - 0.1, C.accent, 48);
      out += head('はっぱは ふつう 3まい', t, c1 + 0.3, c2 - 0.1, C.accent, 48);
      out += head('ときどき 4まいの「よつば」', t, c2 + 0.6, c3 - 0.1, CL.red, 46);
      out += head('どうして みつからないの？', t, c3 + 0.3, 1e9, C.redUi, 46);
      [[150, 600, 130, -12], [930, 560, 120, 10], [900, 900, 100, 8]].forEach(([x, y, sz, r], i) => {
        out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c3 + 0.5 + i * 0.5, 0.3) });
      });
      return out;
    },
    // 2. ジョージア大学のチームが、四つ葉になる性質に関わる遺伝子の目印を見つけた → 遺伝子＝生まれつきの性質を決めるもの
    gene(t) {
      const c0 = cue(0), c1 = cue(1), CX = 540, CY = 770, S = 0.94;
      let out = roomV();
      const mk = prog(t, cueF(0, 0.45), 0.4);
      let p = card(860, 520) + g(dnaPic(1.7, mk, t * 0.6), { x: -250, y: -30 });
      p += g(arrow2(-140, -30, 20, -30, C.ochre, 16), { o: prog(t, cueF(0, 0.55), 0.3) });
      p += g(clover(4, 100, { stem: 170 }), { x: 220, y: -60, o: prog(t, cueF(0, 0.62), 0.4) });
      p += text(0, 206, 'よつばに かかわる「いでんしの めじるし」', { size: fit('よつばに かかわる「いでんしの めじるし」', 780, 40, 900), w: 900, fill: CL.dnaDk });
      if (mk > 0) p += g(`<path d="M -210 -40 L -150 -170" stroke="${CL.red}" stroke-width="6" stroke-linecap="round"/>` + g(badge('めじるし', { fill: CL.red, size: 36 }), { x: -120, y: -200 }), { o: mk });
      out += pop(p, t, c0 + 0.5, CX, CY, { s: S });
      out += head('アメリカ・ジョージアだいがくの チーム', t, c0 + 0.3, cueF(0, 0.55), C.blueUi, 40);
      out += head('いでんしの めじるしを みつけた', t, cueF(0, 0.55) + 0.1, c1 - 0.1, CL.dnaDk, 44);
      // 遺伝子とは
      let d = card(900, 210) + g(dnaPic(0.62, 0, t * 0.6), { x: -380 }) + text(-320, -40, 'いでんし', { size: 46, w: 900, anchor: 'start', fill: CL.dnaDk }) + text(-320, 30, '＝ うまれつきの せいしつを きめる もの', { size: 36, w: 900, anchor: 'start' });
      out += pop(d, t, c1 + 0.3, CX, 1150);
      out += head('いでんし ＝ うまれつきの せいしつ', t, c1 + 0.3, 1e9, CL.dnaDk, 42);
      return out;
    },
    // 3. 四つ葉の遺伝子をもっていても、いつも出るわけではない → 日の長さや温度が合わないと、出てこない
    weather(t) {
      const c0 = cue(0), c1 = cue(1), CX = 540, CY = 810, S = 1.04;
      let out = roomV();
      out += pop(condCard(t, false, prog(t, cueF(0, 0.45), 1.6)), t, c0 + 0.4, CX, CY, { s: S });
      // 合わない所を 目立たせる
      const hO = win(t, c1 + 0.2, cueE(1) + 0.3, 0.3);
      if (hO > 0) out += g(`<rect x="-360" y="-270" width="720" height="210" rx="30" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="22 14" opacity="${0.65 + 0.35 * Math.sin(t * 7)}"/>`, { x: CX, y: CY, s: S, o: hO });
      out += pop(badge('よつばが でない', { fill: C.redUi, size: 46 }), t, cueF(0, 0.7), CX, 1180);
      out += head('よつばの いでんしを もっていても…', t, c0 + 0.3, cueF(0, 0.55), CL.dnaDk, 42);
      out += head('いつも でる わけでは ない', t, cueF(0, 0.55) + 0.1, c1 - 0.1, C.redUi, 46);
      out += head('ひの ながさや おんどが あわないと…', t, c1 + 0.3, 1e9, C.ochre, 40);
      return out;
    },
    // 4. 生まれつきの性質と、まわりの様子。その両方がそろう必要があるらしい
    both(t) {
      const c0 = cue(0), Y = 700, S = 0.92;
      let out = roomV();
      out += pop(card(460, 400) + g(dnaPic(1.1, 1, t * 0.6), { y: -40 }) + text(0, 146, 'うまれつきの せいしつ', { size: 34, w: 900, fill: CL.dnaDk }), t, c0 + 0.2, 270, Y, { s: S });
      out += pop(text(0, 0, '＋', { size: 100, w: 900, fill: C.ochre }), t, cueF(0, 0.3), 540, Y);
      out += pop(card(460, 400) + g(sunPic(0.9, t), { x: -80, y: -50 }) + g(thermoPic(0.9, 0.62), { x: 100, y: -56 }) + text(0, 146, 'まわりの ようす', { size: 36, w: 900, fill: C.ochre }), t, cueF(0, 0.35), 810, Y, { s: S });
      out += g(arrow2(540, 905, 540, 985, C.ochre, 18), { o: prog(t, cueF(0, 0.6), 0.3) });
      out += pop(g(clover(4, 88, { stem: 120 }), { y: 0 }), t, cueF(0, 0.65), 540, 1100);
      out += head('うまれつきと まわりの ようす', t, c0 + 0.3, cueF(0, 0.55), C.accent, 46);
      out += head('りょうほうが そろう ひつようが あるらしい', t, cueF(0, 0.55) + 0.1, 1e9, C.accent, 38);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${CL.sky}"/><ellipse cx="540" cy="1740" rx="1100" ry="700" fill="${CL.grass}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('うまれつきと まわりの ようす', 62, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('りょうほうが いるから！', 80, CL.leafDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(clover(4, 80, { stem: 120 }), t, 0.9, 540, 1080);
    return out;
  },
};
})();
