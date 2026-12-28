// トンボの め ショート：縦の画面（1080×1920）用に描いた場面。道具（よこから見たトンボ・かお・うえから見たトンボ・レンズ・虫・フクロウ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const meadowV = (gy = 1120) => `<rect width="${W}" height="1920" fill="${DF.sky}"/>` + cloud(880, 620, 0.7) + cloud(160, 700, 0.5) + `<rect x="0" y="${gy}" width="${W}" height="${1920 - gy}" fill="${DF.grass}"/>` +
  Array.from({ length: 14 }, (_, i) => `<path d="M ${i * 80 + 20} ${gy + 4} q 6 -34 16 -44 q -2 24 6 44 Z" fill="${DF.grassDk}"/>`).join('');
const paperV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const zoomLens = (id, R, inner) => `<clipPath id="${id}"><circle r="${R - 6}"/></clipPath><circle r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="12" filter="url(#shadow)"/><g clip-path="url(#${id})">${inner}</g>`;

window.SHORT = {
  words: ['大きな2つの目', '小さなレンズ', 'たくさん集まって', '複眼', '約2万8千個', '真後ろ以外', 'ほとんどの方向', '虫をつかまえて', '約95パーセント', '約25パーセント'],
  capMax: 11,
  override: {
    // 1. トンボの頭をよく見ると… → 頭のほとんどが大きな2つの目 → どうしてあんなに大きい？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = meadowV();
      const DX = 470, DY = 720, DS = 0.75;
      out += reed(DX + 40, DY + 40, 1250) + g(dragonfly(t, { flap: 0 }), { x: DX, y: DY + Math.sin(t * 1.6) * 3, s: DS });
      const zO = prog(t, cueF(0, 0.35), 0.5), ZX = 540, ZY = 1010, ZR = 230;
      if (zO > 0) {
        const hi = win(t, cueF(1, 0.4), 1e9, 0.3) * (0.7 + 0.3 * Math.sin(t * 5));
        const hx = DX + 104 * DS, hy = DY - 12 * DS;
        out += g(`<circle cx="${hx}" cy="${hy}" r="44" fill="none" stroke="${C.blueUi}" stroke-width="7"/><line x1="${hx}" y1="${hy + 44}" x2="${ZX + 40}" y2="${ZY - ZR}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: zO });
        out += g(zoomLens('hkzv', ZR, `<rect x="-300" y="-300" width="600" height="600" fill="${DF.sky}"/>` + g(dfFace(t, { hiC: hi }), { y: -6, s: 0.74 })), { x: ZX, y: ZY, o: zO, s: lerp(0.85, 1, eo(zO)) });
        const mO = win(t, cueF(1, 0.4), 1e9, 0.3);
        out += tag(150, 1000, 'め', ZX - 110, ZY - 30, mO, { col: DF.eyeDk, size: 54 }) + tag(930, 1000, 'め', ZX + 110, ZY - 30, mO, { col: DF.eyeDk, size: 54 });
      }
      out += head('トンボの あたまを みると…', t, c0 + 0.3, c1 - 0.1, C.blueUi, 48);
      out += head('あたまの ほとんどが め！', t, c1 + 0.2, c2 - 0.1, DF.eyeDk, 50);
      out += head('どうして こんなに おおきい？', t, c2 + 0.2, 1e9, C.redUi, 46);
      out += qMark(900, 640, t, prog(t, cueF(2, 0.5), 0.3), 170);
      return out;
    },
    // 2. ひとつの目ではない → 小さなレンズのついた目がたくさん → 「複眼」 → 約2万8千個（種類によっては）
    compound(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = paperV();
      const zk = prog(t, c1 - 0.1, 0.6);
      // まえから見た かお（大きく）→ 目を 大きく
      out += g(dfFace(t, { hiC: win(t, c0 + 0.2, c1, 0.3) * 0.8 }), { x: 540, y: 820, s: lerp(1.15, 0.42, eio(zk)), o: 1 });
      if (zk > 0) {
        const fx = 540, fy = 820, s = lerp(1.15, 0.42, eio(zk));
        // ちいさく なった かおは 左上へ
        out = paperV() + g(dfFace(t), { x: lerp(fx, 200, eio(zk)), y: lerp(fy, 600, eio(zk)), s });
        const ex = lerp(fx, 200, eio(zk)) + 132 * s, ey = lerp(fy, 600, eio(zk)) - 24 * s;
        const ZX = 620, ZY = 800, ZR = 300;
        out += g(`<circle cx="${F1(ex)}" cy="${F1(ey)}" r="32" fill="none" stroke="${C.blueUi}" stroke-width="7"/><line x1="${F1(ex + 30)}" y1="${F1(ey + 12)}" x2="${ZX - ZR + 40}" y2="${ZY - 150}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/>`, { o: zk });
        out += g(zoomLens('cpzv', ZR, hexLens(ZR, t)), { x: ZX, y: ZY, o: zk, s: lerp(0.8, 1, eo(zk)) });
      }
      out += head('ひとつの めでは ない', t, cueF(0, 0.4), c1 - 0.1, DF.eyeDk, 50);
      out += head('ちいさな めが たくさん あつまる', t, c1 + 0.2, c2 - 0.1, DF.eyeDk, 44);
      out += head('これが「ふくがん」', t, c2 + 0.1, c3 - 0.1, DF.eyeDk, 56);
      out += head('レンズが やく 2まん8せんこ', t, c3 + 0.2, 1e9, C.ochre, 46);
      out += pop(card(620, 170) + ctext(0, -34, '1つの ふくがんに やく 2まん8せんこ', { size: 38, w: 900, fill: DF.eyeDk }) + ctext(0, 34, '（しゅるいに よっては）', { size: 32, w: 700, fill: C.muted }), t, cueF(3, 0.45), 540, 1185);
      return out;
    },
    // 3. 大きな複眼が頭をおおっている → すぐ真後ろ以外の ほとんどの方向が見える
    view(t) {
      const c0 = cue(0), d0 = cueE(0) - c0;
      let out = paperV();
      const CX = 540, CY = 905, R = 310, cy = CY - 66;
      const h = lerp(0, 164, eio(prog(t, c0 + 0.3 * d0, 0.45 * d0)));
      if (h > 1) {
        const a0 = (-90 - h) * RAD, a1 = (-90 + h) * RAD;
        out += `<path d="M ${CX} ${cy} L ${F1(CX + Math.cos(a0) * R)} ${F1(cy + Math.sin(a0) * R)} A ${R} ${R} 0 ${h > 90 ? 1 : 0} 1 ${F1(CX + Math.cos(a1) * R)} ${F1(cy + Math.sin(a1) * R)} Z" fill="${DF.see}" opacity="0.75" stroke="${C.yellow}" stroke-width="5" stroke-linejoin="round"/>`;
      }
      out += g(dragonflyTop(t), { x: CX, y: CY, s: 0.9 });
      [[-60, 0.86], [-150, 0.8], [-10, 0.72], [150, 0.82], [215, 0.7], [-255, 0.78]].forEach(([a, k], i) => {
        const x = CX + Math.cos(a * RAD) * R * k, y = cy + Math.sin(a * RAD) * R * k, seen = Math.abs(((a + 90 + 540) % 360) - 180) < h;
        out += g(bug(t + i, 1.2), { x, y: y + Math.sin(t * 3 + i) * 5, o: prog(t, c0 + 0.2 + i * 0.12, 0.3) }) + (seen ? g(text(0, 0, '！', { size: 46, w: 900, fill: C.red }), { x: x + 30, y: y - 36 }) : '');
      });
      const bO = prog(t, c0 + 0.78 * d0, 0.4);
      out += g(ctext(870, 1170, 'まうしろ', { size: 42, w: 900, fill: C.muted }) + `<line x1="${800}" y1="${1160}" x2="${CX + 26}" y2="${CY + 240}" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`, { o: bO });
      out += g(ctext(210, 1240, 'うえから みた ところ', { size: 30, w: 700, fill: C.muted }), { o: prog(t, 0.2, 0.4) });
      out += head('おおきな ふくがんが あたまを おおう', t, c0 + 0.2, cueF(0, 0.45), DF.eyeDk, 40);
      out += head('まうしろ いがい ほとんど みえる', t, cueF(0, 0.45) + 0.1, 1e9, C.ochre, 44);
      return out;
    },
    // 4. この目で、飛びながら小さな虫をつかまえて食べる → 約95パーセント → フクロウやタカなどは約25パーセント
    catch(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d1 = cueE(1) - c1, d2 = cueE(2) - c2;
      let out = meadowV(1320);
      // おいかける（左から 右へ。トンボも 虫も 右むき）
      const T = 3.6, q = (Math.max(0, t - c0) % T) / T;
      if (t >= c0) {
        const bx = lerp(220, 760, q) + 40, by = 650 + Math.sin(q * 9) * 30, dx = lerp(-200, 740, Math.pow(q, 1.25)), dy = lerp(820, 660, eo(q)) + Math.sin(q * 9 - 0.6) * 20 * q;
        const got = q > 0.88, e = Math.min(clamp(q / 0.06), clamp((1 - q) / 0.05));
        if (!got) out += g(bug(t, 1.3), { x: bx, y: by, o: e });
        out += g(dragonfly(t, { flap: 1, legs: false, head: -8 }), { x: dx, y: dy, s: 0.5, r: -10 * (1 - q), o: e });
        if (got) out += g(text(0, 0, 'パクッ', { size: 60, w: 900, fill: C.red, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x: Math.min(dx + 90, 960), y: dy - 100, o: e });
      }
      // くらべる
      const BW = 760;
      const row = (lab, icon, pct, col, k, numO) => card(940, 170) + g(icon, { x: -390, y: 0 }) + text(-320, -40, lab, { size: 38, w: 900, fill: C.ink, anchor: 'start' }) +
        `<rect x="-320" y="4" width="${BW - 50}" height="50" rx="25" fill="${C.paperSoft}"/><rect x="-320" y="4" width="${F1((BW - 50) * pct / 100 * k)}" height="50" rx="25" fill="${col}"/>` +
        g(text(430, -40, `やく ${pct}パーセント`, { size: 40, w: 900, fill: col, anchor: 'end' }), { o: numO });
      const pO = prog(t, c1 + 0.1, 0.4);
      out += g(`<rect x="40" y="860" width="1000" height="440" rx="30" fill="#fffaf0" opacity="0.92"/>` + ctext(540, 905, 'つかまえるのに せいこうする わりあい', { size: 36, w: 900, fill: C.muted }) + ctext(540, 950, '（トンボは かこいの なかに はなした むしで・2013ねん）', { size: 26, w: 700, fill: C.muted }), { o: pO });
      out += pop(row('トンボ', g(dfFace(t), { s: 0.16 }), 95, DF.eyeDk, eo(prog(t, c1 + 0.55 * d1, 1.0)), prog(t, c1 + 0.55 * d1 + 0.5, 0.3)), t, c1 + 0.2, 540, 1060);
      out += pop(row('フクロウや タカなど', g(owlG(), { s: 0.62 }), 25, C.ochre, eo(prog(t, c2 + 0.5 * d2, 0.8)), prog(t, c2 + 0.5 * d2 + 0.4, 0.3)), t, c2 + 0.1, 540, 1225);
      out += head('とびながら むしを つかまえる', t, c0 + 0.3, c1 - 0.1, C.accent, 46);
      out += head('トンボは やく 95パーセント', t, c1 + 0.2, c2 - 0.1, DF.eyeDk, 48);
      out += head('フクロウや タカと くらべると', t, c2 + 0.2, 1e9, C.ochre, 46);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${DF.sky}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('とびながら むしを', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('つかまえる ため！', 96, DF.eyeDk), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 910);
    out += pop(g(dfFace(t), { s: 0.42 }), t, 0.9, 540, 1130);
    return out;
  },
};
})();
