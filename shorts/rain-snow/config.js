// 雨と雪 ショート：縦の画面（1080×1920）用に描いた場面。道具（雲・雨・雪の結晶・とけていく雪・温度計）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const ground = (gy) => `<rect x="0" y="${gy}" width="${W}" height="${1920 - gy}" fill="${RS.ground}"/><rect x="0" y="${gy}" width="${W}" height="10" fill="${RS.groundDk}"/>`;

window.SHORT = {
  words: ['雨', '雪', '分かれる', '高いところほど寒く', 'マイナス5度', '氷のつぶ', '水蒸気', '雪の結晶', 'あたたかく', '0度', 'とけはじめます', 'みぞれ'],
  capMax: 11,
  override: {
    // 1. 灰色の雲から雨の日も、雪の日もある。どこで分かれる？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${RS.sky}"/>`;
      // 上：雨の日
      const G1 = 800;
      out += `<rect x="0" y="${G1}" width="${W}" height="1100" fill="${RS.ground}"/>` + houseS(180, G1, 0.9) + tree(900, G1, 0.8, '#5a9a5f');
      [[480, 826, 60], [700, 836, 46]].forEach(([x, y, w], i) => {
        out += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.2}" fill="#8fbfe6"/>`;
        const p = (t * 0.9 + i * 0.5) % 1; out += `<ellipse cx="${x}" cy="${y}" rx="${w * p * 0.8}" ry="${w * 0.2 * p * 0.8}" fill="none" stroke="#fff" stroke-width="4" opacity="${(1 - p) * prog(t, c0 + 1.0, 0.5)}"/>`;
      });
      out += rainLines(120, 960, 540, G1 - 16, t, { n: 30, o: prog(t, c0 + 0.6, 0.6) });
      out += puff(540, 480, 0.95, { id: 'hv1' });
      out += pop(badge('あめの ひ', { fill: RS.rain, size: 44 }), t, c0 + 1.2, 160, 440);
      // 下：雪の日（N1 で見えてくる）
      const rO = prog(t, c1 - 0.2, 0.6), G2 = 1250;
      let R = `<rect x="0" y="866" width="${W}" height="1040" fill="${mix(RS.sky, '#ffffff', 0.25)}"/>`;
      R += `<rect x="0" y="${G2}" width="${W}" height="${1920 - G2}" fill="${RS.snowG}"/><path d="M 0 ${G2 + 4} Q 270 ${G2 - 24} 540 ${G2 + 2} T ${W} ${G2 - 6} L ${W} ${G2 + 30} L 0 ${G2 + 30} Z" fill="${RS.snowG}"/><path d="M 0 ${G2 + 4} Q 270 ${G2 - 24} 540 ${G2 + 2} T ${W} ${G2 - 6}" fill="none" stroke="${RS.snowDk}" stroke-width="5"/>`;
      R += houseS(900, G2, 0.9, 1) + snowman(640, G2, 0.85);
      R += snowFall(120, 980, 1060, G2 - 10, t, { n: 22, o: prog(t, c1 + 0.8, 0.6), seed: 5 });
      R += puff(540, 1000, 0.95, { id: 'hv2' });
      out += g(R, { o: rO }) + `<rect x="0" y="860" width="${W}" height="12" fill="${C.paper}" opacity="${rO}"/>`;
      out += pop(badge('ゆきの ひ', { fill: RS.coldDk, size: 44 }), t, c1 + 1.2, 160, 910);
      // 同じような灰色の雲
      const same = win(t, c1 + 2.2, c3 - 0.6, 0.3);
      [480, 1000].forEach(y => { out += `<ellipse cx="540" cy="${y - 20}" rx="310" ry="140" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="26 18" opacity="${same}"/>`; });
      out += g(badge('おなじような はいいろの くも', { fill: C.ochre, size: 40 }), { x: 540, y: 730, o: same });
      out += kidShow('B', t, 260, 1260, { s: 0.55, start: cue(2) - 0.8, n: 0 });
      out += g(text(0, 0, '？', { size: 180, w: 900, fill: C.ochre, extra: `stroke="${C.paper}" stroke-width="16" paint-order="stroke"` }), { x: 540, y: 880, o: prog(t, c3 + 0.6, 0.3) });
      return out;
    },
    // 2. 高いところほど寒い。マイナス5度より寒い雲の中で、ちりを芯に氷のつぶ → 雪の結晶。日本の雨のほとんどは、空の上では雪
    ice(t) {
      const GY = 1200, c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<linearGradient id="isv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5caec"/><stop offset="0.6" stop-color="#dcebf4"/><stop offset="1" stop-color="#fdf3e0"/></linearGradient><rect width="${W}" height="1920" fill="url(#isv)"/>`;
      out += ground(GY) + houseS(380, GY, 0.6) + tree(520, GY, 0.6, '#5a9a5f') + houseS(660, GY, 0.55);
      const CX = 590, CY = 480;
      const fO = prog(t, c3 + 2.4, 0.6);
      if (fO > 0) for (let i = 0; i < 7; i++) {
        const p = ((t - c3) * 0.2 + i / 7) % 1, x = 330 + rnd(i, 21) * 520 + Math.sin(t * 1.3 + i) * 14 * (1 - p), y = lerp(CY + 80, GY - 14, p);
        out += melting(x, y, 22, clamp((p - 0.55) / 0.22), { rot: t * 40 + i * 30, o: fO * Math.min(1, p * 8, (1 - p) * 12) });
      }
      out += puff(CX, CY, 1.15, { id: 'icv', top: '#f7f9fb', bot: '#a9b4c0' });
      // 高いところほど寒い
      out += g(arrow2(56, 1150, 56, 480, C.ink, 10) + text(56, 440, 'たかい', { size: 34, w: 900 }), { o: prog(t, 0.4, 0.5) });
      const up = eio(prog(t, c0 + 0.8, 2.6)), ty = lerp(1080, 560, up), lv = lerp(0.72, 0.14, up);
      out += g(thermo(lv, tempCol(lv)), { x: 140, y: ty, s: 0.7, o: prog(t, 0.5, 0.4) });
      out += pop(badge('あたたかい', { fill: C.redUi, size: 36 }), t, 0.8, 330, 1120, { end: c0 + 1.6 });
      out += pop(badge('さむい', { fill: RS.coldDk, size: 40 }), t, c0 + 3.0, 250, 680, { end: c1 + 0.1 });
      out += pop(badge('たかい ところほど さむい', { fill: C.ink, size: 42 }), t, c0 + 1.4, 600, 820, { end: c1 - 0.2 });
      // 虫めがね：ちりを芯に氷のつぶ → 雪の結晶
      const MX = 610, MY = 900, R = 205;
      const mO = win(t, c1 + 0.2, c3 - 0.1, 0.5);
      if (mO > 0) {
        out += `<line x1="${CX + 60}" y1="${CY + 40}" x2="${MX - 30}" y2="${MY - R + 8}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 10" opacity="${mO}"/><circle cx="${CX + 60}" cy="${CY + 40}" r="16" fill="none" stroke="${C.blueUi}" stroke-width="6" opacity="${mO}"/>`;
        let m = `<rect x="${R * 0.66}" y="${R * 0.66}" width="44" height="150" rx="22" fill="${C.ochre}" transform="rotate(-45 ${R * 0.66} ${R * 0.66})"/><circle r="${R}" fill="#cfe2f3"/><clipPath id="ipv"><circle r="${R - 8}"/></clipPath><g clip-path="url(#ipv)">`;
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4, d = 140 + rnd(i, 5) * 36; m += drop(Math.cos(a) * d + Math.sin(t + i) * 6, Math.sin(a) * d + Math.cos(t * 0.8 + i) * 6, 11, 0.9); }
        const vO = prog(t, c2 + 0.4, 0.6);
        if (vO > 0) for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2 + rnd(i, 6), p = (t * 0.32 + rnd(i, 7)) % 1, d = lerp(195, 34, p);
          m += `<circle cx="${Math.cos(a) * d}" cy="${Math.sin(a) * d}" r="6" fill="#fff" stroke="${RS.iceEdge}" stroke-width="2" opacity="${vO * Math.min(1, p * 6) * (1 - p) * 1.4}"/>`;
        }
        const iceK = prog(t, c1 + 3.2, 3.6), gk = eio(prog(t, c2 + 1.2, 4.6));
        if (iceK > 0) m += flake(0, 0, lerp(8, 48, eo(iceK)) + gk * 104, { grow: gk, rot: t * 6 });
        const dk = prog(t, c1 + 1.2, 0.4);
        m += g(`<path d="M -11 -4 L -3 -12 L 9 -8 L 12 3 L 3 11 L -8 9 Z" fill="${RS.dust}"/>`, { s: Math.max(back(dk), 0.001) * 1.2, o: dk });
        m += `</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`;
        out += g(m, { x: MX, y: MY, o: mO, s: lerp(0.9, 1, eo(mO)) });
        out += callout(MX + 12, MY - 2, 960, 760, 'ちり', win(t, c1 + 1.6, c2 + 1.0, 0.3) * mO, { col: RS.dust, size: 40 });
        out += g(pop(badge('マイナス5ど より さむい', { fill: RS.coldDk, size: 40 }), t, c1 + 0.6, MX, 650), { o: mO });
        const lab = t < c2 ? 'ちりを しんに、こおりの つぶ' : t < c2 + 4.6 ? 'すいじょうきを とりこんで そだつ' : 'ゆきの けっしょう';
        const lst = t < c2 ? c1 + 4.2 : t < c2 + 4.6 ? c2 + 0.6 : c2 + 4.6;
        out += g(pop(badge(lab, { fill: t < c2 + 4.6 ? C.blueUi : RS.coldDk, size: 38 }), t, lst, 540, 1160), { o: mO });
      }
      // 日本でふる雨のほとんどは、空の上では氷のつぶや雪
      const jO = prog(t, c3 + 0.2, 0.5);
      if (jO > 0) {
        ICE_IN.forEach(([dx, dy, k], i) => {
          const st = c3 + 0.4 + i * 0.12, x = CX + dx * 1.0 + Math.sin(t * 1.2 + i) * 5, y = CY + dy * 1.0 - 10 + Math.cos(t + i) * 5;
          out += pop(k ? flake(0, 0, 26, { rot: t * 14 + i * 20 }) : iceBit(0, 0, 18), t, st, x, y, { d: 0.4 });
        });
        out += pop(card(860, 200) + text(0, -42, 'にほんで ふる あめの ほとんどは', { size: 40, w: 900 }) + text(0, 38, 'そらの うえでは こおりの つぶや ゆき', { size: 40, w: 900, fill: RS.coldDk }), t, c3 + 1.2, 540, 820);
      }
      out += kidShow('K', t, 900, 1230, { s: 0.45, start: cue(4) - 0.9, n: 0, enter: 'slideR' });
      return out;
    },
    // 3. 地面に近いほどあたたかい。0度よりあたたかい空気に入ると、とけはじめる → 雨。とけきらないうちに着くと、みぞれ
    path(t) {
      const y0 = 600, GY = 1180, H = GY - y0, L = [40, 520], M = [560, 1040], ZL = 820, ZM = 1000;
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${RS.sky}"/>`;
      const kL = prog(t, c0 + 0.3, 0.8), kM = prog(t, c3 - 0.2, 0.7);
      out += `<linearGradient id="plv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(RS.neutral, RS.cold, kL)}"/><stop offset="${(ZL - y0) / H - 0.04}" stop-color="${mix(RS.neutral, RS.coldMid, kL)}"/><stop offset="${(ZL - y0) / H + 0.06}" stop-color="${mix(RS.neutral, RS.warm, kL)}"/><stop offset="1" stop-color="${mix(RS.neutral, RS.warm2, kL)}"/></linearGradient>`;
      out += `<linearGradient id="pmv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${RS.cold}"/><stop offset="${(ZM - y0) / H - 0.04}" stop-color="${RS.coldMid}"/><stop offset="${(ZM - y0) / H + 0.06}" stop-color="${RS.warm}"/><stop offset="1" stop-color="${RS.warm}"/></linearGradient>`;
      out += `<rect x="${L[0]}" y="${y0 - 60}" width="${L[1] - L[0]}" height="${H + 60}" fill="url(#plv)"/>`;
      out += g(`<rect x="${M[0]}" y="${y0 - 60}" width="${M[1] - M[0]}" height="${H + 60}" fill="url(#pmv)"/>`, { o: kM });
      // 0度の線
      out += g(`<line x1="${L[0]}" y1="${ZL}" x2="${L[1]}" y2="${ZL}" stroke="${C.red}" stroke-width="5" stroke-dasharray="18 14"/>` + g(badge('0ど', { fill: C.red, size: 34, pad: 22 }), { x: L[1] - 60, y: ZL }), { o: prog(t, c1 + 0.3, 0.5) });
      out += g(`<line x1="${M[0]}" y1="${ZM}" x2="${M[1]}" y2="${ZM}" stroke="${C.red}" stroke-width="5" stroke-dasharray="18 14"/>` + g(badge('0ど', { fill: C.red, size: 34, pad: 22 }), { x: M[1] - 60, y: ZM }), { o: prog(t, c3 + 0.6, 0.5) });
      // 寒い・あたたかい
      out += pop(badge('さむい', { fill: RS.coldDk, size: 36 }), t, c0 + 0.8, L[0] + 100, 660);
      out += pop(badge('あたたかい', { fill: RS.warmDk, size: 36 }), t, c0 + 2.2, L[0] + 130, 1000);
      out += g(thermo(0.16, tempCol(0.16)), { x: L[1] - 40, y: 690, s: 0.4, o: prog(t, c0 + 0.8, 0.4) }) + g(thermo(0.66, tempCol(0.66)), { x: L[1] - 40, y: 1060, s: 0.4, o: prog(t, c0 + 2.2, 0.4) });
      // 地面
      out += ground(GY) + g(`<rect x="${M[0]}" y="${GY}" width="${M[1] - M[0]}" height="40" fill="#cfdad8"/>`, { o: kM });
      const pud = prog(t, c2 + 0.6, 0.8);
      [[180, 1198, 56], [380, 1206, 42]].forEach(([x, y, w], i) => {
        out += `<ellipse cx="${x}" cy="${y}" rx="${w * pud}" ry="${w * 0.2 * pud}" fill="#8fbfe6"/>`;
        const p = (t * 0.9 + i * 0.5) % 1; out += `<ellipse cx="${x}" cy="${y}" rx="${w * p * 0.8}" ry="${w * 0.2 * p * 0.8}" fill="none" stroke="#fff" stroke-width="4" opacity="${(1 - p) * pud}"/>`;
      });
      // 落ちてくる雪
      const limL = lerp(700, GY, eo(prog(t, c1 + 0.2, 2.4)));
      for (let i = 0; i < 8; i++) {
        const p = (t * 0.085 + i / 8) % 1, sway = Math.sin(t * 1.2 + i * 1.9) * 16;
        const xL = lerp(L[0] + 90, L[1] - 120, rnd(i, 31));
        const yL = p < 0.72 ? lerp(y0, 1020, p / 0.72) : lerp(1020, GY - 14, eio((p - 0.72) / 0.28));
        const mk = clamp((yL - ZL) / 100);
        out += melting(xL + sway * (1 - mk), yL, 24, mk, { rot: t * 36 + i * 25, o: Math.min(1, p * 10, (1 - p) * 30) * (1 - prog(yL, limL - 50, 50)) });
      }
      if (kM > 0) for (let i = 0; i < 5; i++) {
        const p = (t * 0.08 + i / 5) % 1, x = lerp(M[0] + 80, M[1] - 120, rnd(i, 35)), y = lerp(y0, GY - 14, p);
        out += melting(x + Math.sin(t * 1.2 + i * 2.1) * 12, y, 24, clamp((y - ZM) / 110) * 0.55, { rot: t * 36 + i * 25, o: kM * Math.min(1, p * 10, (1 - p) * 24) });
      }
      // 雲（上の帯）
      out += `<rect x="0" y="0" width="${W}" height="${y0 - 90}" fill="${RS.cloudBot}" opacity="0"/>`;
      out += puff(280, 500, 0.95, { id: 'pv1', top: '#cfd6dd', bot: RS.cloudBot }) + g(puff(800, 500, 0.95, { id: 'pv2', top: '#dde3e8', bot: RS.cloudBot }), { o: Math.max(0.35, kM) });
      out += pop(badge('ちかい ほど あたたかい', { fill: RS.warmDk, size: 38 }), t, c0 + 1.2, 790, 760, { end: c1 - 0.1 });
      out += callout(L[0] + 300, ZL + 40, 620, 900, 'とけはじめる', win(t, c1 + 2.4, c3 - 0.2, 0.3), { col: C.red, size: 38 });
      // けっか
      out += pop(badge('あめ', { fill: RS.rain, size: 52, pad: 38 }), t, c2 + 1.0, 280, 1120);
      out += pop(umbrella(0, 0, 0.6), t, c2 + 1.4, 450, 1100);
      out += pop(badge('みぞれ', { fill: '#5f7f96', size: 52, pad: 34 }), t, c3 + 3.0, 800, 1120);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${RS.sky}"/>` + ground(1180) + snowFall(80, 1000, 420, 1160, t, { n: 18, seed: 9 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.26"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(olText2('おちる とちゅうで', 64), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(olText2('とけたら あめ！', 84, '#ffd21f'), { x: 540, y: 780, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
function olText2(str, size, fill = '#fff') { return text(0, 0, str, { size, w: 900, fill, extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }); }
})();
