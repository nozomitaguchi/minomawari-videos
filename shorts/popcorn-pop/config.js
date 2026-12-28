// ポップコーン ショート：縦の画面（1080×1920）用に描いた場面。道具（つぶ・きった つぶ・はじけた ポップコーン・ほのお・「ポンッ」）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const qmark = (x, y, sz, r, o, i, t) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="16" paint-order="stroke"' }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o });
// なべの中の つぶ（本編の HK を つかう。x は なべの まんなかが 0）
const HV = HK.map(k => ({ ...k, x: k.x - 740 }));

window.SHORT = {
  words: ['とうもろこし', 'つぶ', 'ポンッ', 'ポップコーン', '水', '皮', 'にがしません', '湯気', 'ぎゅうぎゅう', '圧力なべ', '180度', 'やぶれます', 'でんぷん', 'ふくらみます'],
  capMax: 11,
  override: {
    // 1. かたくて小さい とうもろこしの つぶ → ふたをした なべで 熱すると ポンッ → 「ポンッて なった！」 → どうして はじける？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const PX = 420, PY = 400, PS = 0.85;
      let out = bgV('#fbf1dc') + `<rect x="0" y="${790 * PS + PY}" width="${W}" height="${1920 - 790 * PS - PY}" fill="#d9cdb8"/>`;
      const tHeat = c1, t0 = c1 + 2.2, step = Math.max(0.25, (cueE(1) - t0 + 1.2) / 17);
      let p = `<rect x="-470" y="790" width="940" height="34" rx="8" fill="#58616b"/>`;
      if (t > tHeat - 0.3) p += g(flames(-300, 300, 770, t, 7, 0.62), { o: prog(t, tHeat - 0.3, 0.5) });
      let lidHop = 0, pons = '', ks = '';
      HV.forEach((k, i) => {
        const tp = t0 + k.ord * step, a = t - tp;
        if (a < 0) { const sh = t > tHeat ? Math.sin(t * 30 + i) * 1.5 * prog(t, tHeat, 2) : 0; ks += g(kernel(), { x: k.x + sh, y: 668, s: 0.42, r: (i % 2 ? 80 : -70) + i * 9 }); return; }
        const u = clamp(a / 0.7), hop = Math.sin(u * Math.PI) * (110 + 70 * rnd(i, 25)), y = lerp(650, k.fy, eo(u)) - hop;
        ks += g(popped({}), { x: k.x + (rnd(i, 26) - 0.5) * 60 * eo(u), y, s: 0.36 * Math.max(back(clamp(a / 0.25)), 0.3), r: k.rot + a * 200 * (1 - u) });
        if (a < 0.25) lidHop = Math.max(lidHop, Math.sin(a / 0.25 * Math.PI) * 10);
        if (k.ord % 3 === 0 && a < 0.7) pons += ponText(k.x + 40, 330 - (k.ord % 2) * 40, a / 0.7, 72);
      });
      p += `<rect x="-400" y="430" width="800" height="270" rx="18" fill="#eef5f8" fill-opacity="0.6" stroke="${PC.pot}" stroke-width="10"/>` + ks;
      p += `<rect x="-410" y="696" width="820" height="30" rx="10" fill="${PC.potDark}"/>`;
      p += `<rect x="-480" y="470" width="84" height="26" rx="12" fill="${PC.potDark}"/><rect x="396" y="470" width="84" height="26" rx="12" fill="${PC.potDark}"/>`;
      p += g(`<path d="M -420 0 Q 0 -150 420 0 Z" fill="#dfeef7" fill-opacity="0.55" stroke="${PC.pot}" stroke-width="10" stroke-linejoin="round"/><rect x="-36" y="-104" width="72" height="30" rx="12" fill="${PC.potDark}"/>`, { y: 430 - lidHop });
      p += pons;
      out += g(p, { x: PX, y: PY, s: PS });
      // つぶを おおきく
      out += pop(g(kernel(), { s: 1.3 }), t, c0 + 0.5, 880, 640, { end: c1 + 0.6 }) + pop(text(0, 0, 'かたい！', { size: 40, w: 900, fill: PC.skinDark }), t, c0 + 1.2, 880, 760, { end: c1 + 0.6 });
      out += kidShow('S', t, 950, 1071, { s: 0.6, start: c2 - 1.2, n: 0, side: 'left', look: [-7, -2] });
      [[220, 620, 120, -12], [540, 580, 110, 10], [800, 650, 90, 6]].forEach(([x, y, sz, r], i) => { out += qmark(x, y, sz, r, prog(t, c3 + 0.4 + i * 0.4, 0.3), i, t); });
      out += head('かたくて ちいさい つぶ', t, c0 + 0.3, c1 - 0.1, C.ochre, 48);
      out += head('なべで ねっすると ポンッ！', t, c1 + 0.3, c3 - 0.1, '#e8541e', 48);
      out += head('どうして ポンッと はじけるの？', t, c3 + 0.1, 1e9, C.redUi, 46);
      return out;
    },
    // 2. つぶの中には 水が少し → 外がわの皮は かたくて 水を にがさない
    water(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const KX = 500, KY = 840, KS = 5.2;
      const hi = win(t, c1 + 0.2, 99, 0.4) * (0.7 + 0.3 * Math.sin(t * 5));
      out += pop(kernelCut(t, { drops: prog(t, c0 + 0.6, 1.6), hi }), t, 0.1, KX, KY, { s: KS });
      const wl = prog(t, at(0, 0.55), 0.4);
      if (wl > 0) out += g(`<path d="M ${KX + 70} ${KY - 30} L ${830} ${650}" stroke="${PC.water}" stroke-width="6" stroke-linecap="round"/><circle cx="${KX + 70}" cy="${KY - 30}" r="9" fill="${PC.water}"/>`, { o: wl }) + pop(badge('みず', { fill: PC.water, size: 52, pad: 40 }), t, at(0, 0.55), 880, 620);
      const sl = prog(t, c1 + 0.3, 0.4);
      if (sl > 0) out += g(`<path d="M ${KX + 255} ${KY + 40} L ${860} ${1040}" stroke="${PC.skinDark}" stroke-width="6" stroke-linecap="round"/><circle cx="${KX + 255}" cy="${KY + 40}" r="9" fill="${PC.skinDark}"/>`, { o: sl }) + pop(badge('かたい かわ', { fill: PC.skinDark, size: 48, pad: 36 }), t, c1 + 0.3, 860, 1080);
      out += head('つぶを きった ところ', t, 0.2, c0 + 1.0, C.muted, 46);
      out += head('なかには みずが すこし', t, c0 + 1.1, c1 - 0.1, PC.water, 50);
      out += head('かたい かわが みずを にがさない', t, c1 + 0.2, 1e9, PC.skinDark, 44);
      return out;
    },
    // 3. 熱すると 水が湯気に なろうとして 皮を内がわから おす → 圧力なべのよう → 180度くらいで 皮が 一気に やぶれる
    pressure(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV('#fdf3e3');
      const KX = 400, KY = 780, KS = 4.2, tBreak = at(2, 0.72);
      const hk = prog(t, c0 + 0.5, Math.max(4, tBreak - c0 - 0.5)), temp = Math.round(lerp(20, 180, hk) / 5) * 5;
      out += `<rect x="${KX - 300}" y="1090" width="600" height="26" rx="10" fill="${PC.potDark}"/>` + flames(KX - 220, KX + 220, 1180, t, 5, 0.7);
      const heat = eo(clamp(hk * 1.6)), push = prog(t, at(0, 0.45), 1.2) * (0.6 + 0.4 * hk), brk = prog(t, tBreak, 0.5);
      const sh = hk * 3 * (1 - brk);
      out += g(kernelCut(t, { heat, push: push * (1 - brk), crack: brk }), { x: KX + Math.sin(t * 40) * sh, y: KY + Math.cos(t * 33) * sh * 0.5, s: KS * (1 + 0.03 * hk) });
      if (brk > 0 && brk < 1) out += `<circle cx="${KX}" cy="${KY - 160}" r="${F1(60 + 260 * brk)}" fill="#fff" opacity="${F1(0.8 * (1 - brk))}"/>`;
      if (t > tBreak && t < tBreak + 0.9) out += ponText(KX + 300, 600, (t - tBreak) / 0.9, 96);
      // 温度計（あつりょくなべの カードが でて いる あいだは かくす）
      const pO = win(t, c1 - 0.1, c2 - 0.1, 0.4);
      const TX = 880, T0 = 1040, T1 = 700, ty = lerp(T0, T1, hk);
      let th = `<rect x="${TX - 22}" y="${T1 - 30}" width="44" height="${T0 - T1 + 50}" rx="22" fill="#fff" stroke="#b9c0c8" stroke-width="6"/><circle cx="${TX}" cy="${T0 + 40}" r="40" fill="#e8412c" stroke="#b9c0c8" stroke-width="6"/>`;
      th += `<rect x="${TX - 10}" y="${F1(ty)}" width="20" height="${F1(T0 + 30 - ty)}" rx="8" fill="#e8412c"/>`;
      th += `<path d="M ${TX + 34} ${T1} l 30 0" stroke="${C.ink}" stroke-width="5"/>` + text(TX + 72, T1 + 2, '180ど', { size: 34, w: 900, anchor: 'start', fill: C.muted });
      th += `<rect x="${TX - 100}" y="${T1 - 150}" width="200" height="84" rx="20" fill="${hk >= 1 ? '#e8412c' : C.ink}"/>` + ctext(TX, T1 - 106, temp + 'ど', { size: 50, w: 900, fill: '#fff' });
      out += g(th, { o: prog(t, 0.4, 0.5) * (1 - pO) });
      if (pO > 0) {
        let c = card(420, 380);
        c += `<rect x="-120" y="-40" width="240" height="150" rx="22" fill="#9aa7b4" stroke="#6f7d8a" stroke-width="6"/><rect x="-140" y="-66" width="280" height="34" rx="14" fill="#6f7d8a"/><rect x="-185" y="-10" width="50" height="22" rx="10" fill="#3d4650"/><rect x="135" y="-10" width="50" height="22" rx="10" fill="#3d4650"/>`;
        c += `<rect x="-12" y="${F1(-104 + Math.sin(t * 9) * 3)}" width="24" height="38" rx="6" fill="#3d4650"/>`;
        for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; c += `<circle cx="${F1(Math.sin(t * 2 + i * 2) * 14)}" cy="${F1(-116 - f * 60)}" r="${F1(8 + f * 12)}" fill="#dfe9f0" opacity="${F1((1 - f) * 0.9)}"/>`; }
        c += ctext(0, 156, 'あつりょくなべ', { size: 38, w: 900 });
        out += g(c, { x: 840, y: 820, o: pO, s: lerp(0.95, 1, eo(pO)) });
      }
      out += head('みずが ゆげに なろうと する', t, c0 + 0.3, at(0, 0.45), PC.water, 46);
      out += head('かわを うちがわから ぎゅうぎゅう', t, at(0, 0.45) + 0.1, c1 - 0.1, '#e8412c', 44);
      out += head('かたい かわが あつりょくなべの よう', t, c1 + 0.2, c2 - 0.1, '#6f7d8a', 42);
      out += head('180どくらいに なると…', t, c2 + 0.2, tBreak + 0.1, C.ink, 46);
      out += head('かわが いっきに やぶれる！', t, tBreak + 0.2, 1e9, '#e8412c', 48);
      return out;
    },
    // 4. そのしゅんかん、熱で やわらかく なった でんぷんが 湯気と いっしょに ふくらむ
    foam(t) {
      const c0 = cue(0), CX = 540, CY = 820;
      let out = bgV();
      const gk = eo(prog(t, c0 + 0.4, 2.6));
      for (let i = 0; i < 8; i++) { const f = ((t - c0) * 0.5 + i / 8) % 1, an = i * 0.785 + 0.3; out += `<circle cx="${F1(CX + Math.cos(an) * (130 + f * 200) * gk)}" cy="${F1(CY + Math.sin(an) * (130 + f * 200) * gk - f * 60)}" r="${F1(16 + f * 26)}" fill="#e6eef4" opacity="${F1(gk * (1 - f) * 0.9)}"/>`; }
      if (gk < 0.35) out += g(kernelCut(t, { heat: 1, crack: 1 }), { x: CX, y: CY, s: 3.2 * (1 + gk * 0.4), o: 1 - prog(gk, 0.2, 0.15) });
      if (gk > 0.05) out += g(popped({}), { x: CX, y: CY, s: lerp(0.5, 2.9, gk), r: lerp(-30, 0, gk), o: prog(gk, 0.05, 0.15) });
      out += pop(badge('ゆげ', { fill: '#7f95a6', size: 42 }), t, c0 + 2.6, 900, 600);
      out += pop(badge('ふわふわの ポップコーン', { fill: C.ochre, size: 44 }), t, cueE(0) + 0.1, 540, 1210);
      out += head('ねつで やわらかく なった でんぷん', t, c0 + 0.2, at(0, 0.5), C.ochre, 42);
      out += head('ゆげと いっしょに ふくらむ', t, at(0, 0.5) + 0.1, 1e9, C.ochre, 48);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fbf1dc');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('なかの みずが ゆげに', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('なって おすから！', 92, '#e8541e'), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(kernel(), { x: -170, s: 0.9 }) + `<path d="M -60 0 L 40 0 M 14 -24 L 40 0 L 14 24" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` + g(popped({}), { x: 170, s: 0.9 }), t, 0.9, 540, 1110);
    return out;
  },
};
})();
