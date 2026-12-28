// かいの うみの おと ショート：縦の画面（1080×1920）用に描いた場面。道具（まきがい・ザーッ・おとの なみ・かいを みみに あてた子）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const roomV = (fy = 1150) => `<rect width="${W}" height="1920" fill="${SH.wall}"/><rect x="0" y="${fy}" width="${W}" height="${1920 - fy}" fill="${SH.floor}"/><rect x="0" y="${fy - 14}" width="${W}" height="14" fill="${mix(SH.floor, '#000000', 0.12)}"/>`;
const paperV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const qMark = (size = 150) => text(0, 0, '？', { size, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="${size * 0.14}" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['波のような音', '海の音', 'まわりにある音', 'からっぽ', 'はね返って', '貝に合う高さ', '共鳴', '管楽器', 'ザーッ', '波の音'],
  capMax: 11,
  override: {
    // 1. 巻き貝を耳に当てると「ザーッ」→ 貝の中に海が入っているみたい → 正体は？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = roomV() + `<ellipse cx="420" cy="1200" rx="360" ry="60" fill="#c9dbe6" opacity="0.7"/>`;
      out += listener('S', t, 380, 1200, 1.12, { start: 0.2, bubble: false });
      const zO = prog(t, c0 + 1.6, 0.4);
      if (zO > 0) out += arcs(600, 800, 14, t, { o: zO }) + g(zaa(0, 0, t, { size: 84 }), { x: 820, y: 1010, o: zO });
      out += head('かいを みみに あてると「ザーッ」', t, c0 + 0.4, c1 - 0.1, SH.seaD, 42);
      // 貝の中に海？
      const sk = prog(t, c1 + 0.2, 0.5);
      if (sk > 0) {
        [0, 1].forEach(k => { out += g(`<circle r="${14 + k * 10}" fill="#fff"/>`, { x: 560 + k * 60, y: 700 - k * 30, o: prog(t, c1 + 0.2 + k * 0.15, 0.2) }); });
        out += pop(`<circle r="190" fill="#fff" filter="url(#shadow)"/>` + shell(-8, -8, 1.1, { sea: true, t, id: 'vhks' }), t, c1 + 0.5, 810, 690);
        out += head('かいの なかに うみが？', t, c1 + 0.3, c2 - 0.1, SH.seaD);
      }
      out += head('この おとの しょうたいは？', t, c2 + 0.2, 1e9, C.redUi);
      out += pop(qMark(150), t, cueF(2, 0.4), 150, 620);
      return out;
    },
    // 2. 聞こえているのは海の音ではない → 冷蔵庫・車・話し声。いま、まわりにある音
    around(t) {
      const c0 = cue(0), c1 = cue(1), KX = 540, KY = 1250, KS = 1.0;
      let out = roomV();
      const EX = KX + 88 * KS * 1.12 + 20, EY = KY - 282 * KS + 10;
      const sO = prog(t, c1 - 0.2, 0.4);
      if (sO > 0) {
        let s = '';
        // れいぞうこ（左）
        s += `<rect x="70" y="600" width="200" height="350" rx="16" fill="#eef1f2" stroke="#b7bfc4" stroke-width="8"/><path d="M 70 740 L 270 740" stroke="#b7bfc4" stroke-width="8"/><rect x="232" y="650" width="12" height="60" rx="6" fill="#9aa3aa"/><rect x="232" y="770" width="12" height="100" rx="6" fill="#9aa3aa"/>`;
        // まど（外を車が右へ走る。車は進む向きに頭）
        const cx = 360 + (((t * 110) % 560) + 560) % 560;
        s += `<clipPath id="varw"><rect x="360" y="560" width="360" height="210" rx="8"/></clipPath><rect x="360" y="560" width="360" height="210" rx="8" fill="#cfe8f6"/><g clip-path="url(#varw)"><rect x="360" y="720" width="360" height="50" fill="#9aa3aa"/>` +
          `<g transform="translate(${cx - 100} 722)"><path d="M -70 0 L -70 -34 L -36 -38 L -18 -66 L 40 -66 L 58 -38 L 76 -32 L 76 0 Z" fill="#e0564a"/><path d="M -10 -58 L 34 -58 L 46 -38 L -22 -38 Z" fill="#dff1fa"/><circle cx="-36" cy="0" r="15" fill="#2b2f33"/><circle cx="44" cy="0" r="15" fill="#2b2f33"/></g></g>` +
          `<rect x="360" y="560" width="360" height="210" rx="8" fill="none" stroke="#b9a27c" stroke-width="14"/>`;
        // となりの へやの 入り口（右）
        s += `<rect x="820" y="600" width="190" height="540" fill="#e3d6bb"/><rect x="820" y="600" width="190" height="540" fill="none" stroke="#b9a27c" stroke-width="14"/>`;
        out += g(s, { o: sO });
      }
      out += listener('B', t, KX, KY, KS, { start: 0.2, bubble: false });
      const src = [[c1 + 0.2, 270, 800, 'ブーン', 170, 540], [c1 + 2.2, 540, 780, 'ブロロ…', 540, 830], [c1 + 4.0, 830, 860, 'ぺちゃ くちゃ', 880, 540]];
      src.forEach(([st, x, y, s, lx, ly], i) => {
        const k = prog(t, st, 0.4); if (k <= 0) return;
        out += arcs(x, y, Math.atan2(EY - y, EX - x) * 180 / Math.PI, t + i * 0.3, { col: C.ochre, o: k, r0: 26, gap: 22 });
        out += `<line x1="${x}" y1="${y}" x2="${lerp(x, EX, eo(prog(t, st + 0.3, 0.8)))}" y2="${lerp(y, EY, eo(prog(t, st + 0.3, 0.8)))}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 18" stroke-dashoffset="${-t * 90}" stroke-linecap="round" opacity="${0.8 * k}"/>`;
        out += pop(badge(s, { fill: C.ochre, size: 38 }), t, st, lx, ly);
      });
      // 海の音ではない
      const cO = win(t, c0 + 0.3, c1 - 0.1, 0.4);
      if (cO > 0) {
        let c = card(760, 420) + `<rect x="-300" y="-150" width="600" height="230" rx="18" fill="${SH.seaL}"/><rect x="-300" y="-40" width="600" height="120" rx="18" fill="${SH.sea}"/>` + seaWaves(-280, -20, 560, t, 2);
        c += text(0, 150, 'うみの おと？', { size: 52, w: 900 });
        c += g(cross(0, -36, 1.3), { o: prog(t, cueF(0, 0.55), 0.25), s: lerp(1.4, 1, eo(prog(t, cueF(0, 0.55), 0.3))) });
        out += g(c, { x: 540, y: 690, o: cO, s: 0.88 * lerp(0.95, 1, eo(cO)) });
      }
      out += head('うみの おとでは ない', t, cueF(0, 0.5), c1 - 0.1, C.red, 48);
      out += head('いま まわりに ある おと', t, cueF(1, 0.72), 1e9, C.blueUi, 48);
      return out;
    },
    // 3. 貝の中はからっぽ。入った音は中ではね返る → 貝に合う高さの音だけが大きくなる
    echo(t) {
      const c0 = cue(0), c1 = cue(1), K = 0.8, OX = 540 - 965 * K, OY = 850 - 500 * K, ry = y => OY + y * K;
      let out = paperV();
      const inK = eo(prog(t, 0.2, 1.4)), fit = eo(prog(t, c1 + 0.3, 1.2)), outK = eo(prog(t, c1 + 0.2, 1.4));
      ROWS.forEach(([y, col, L]) => { out += wave(24, 24 + 270 * inK, ry(y), L * 0.6, 13, t, col, { sw: 9 }); });
      out += g(text(0, 0, 'ひくい おと', { size: 38, w: 900, fill: SH.low, anchor: 'start' }), { x: 30, y: 630, o: prog(t, 0.6, 0.4) });
      out += g(text(0, 0, 'たかい おと', { size: 38, w: 900, fill: SH.hi2, anchor: 'start' }), { x: 30, y: 1070, o: prog(t, 0.9, 0.4) });
      out += pop(badge('まわりの おと', { fill: C.ochre, size: 36 }), t, 0.4, 170, 1160);
      // 貝の中（からっぽ）
      let c = `<path d="M 690 500 C 690 320 820 240 960 250 C 1130 262 1240 360 1240 500 C 1240 640 1130 742 960 752 C 820 760 690 680 690 500 Z" fill="#fff8ea" stroke="${SH.shellD}" stroke-width="14"/><path d="M 760 380 Q 900 300 1040 330 M 760 620 Q 900 700 1040 672" fill="none" stroke="${SH.shellD}" stroke-width="7" stroke-linecap="round" opacity="0.45"/>`;
      c += `<rect x="676" y="440" width="30" height="120" fill="#fff8ea"/><rect x="1226" y="440" width="30" height="120" fill="#fff8ea"/>`;
      ROWS.forEach(([y, col], i) => {
        const on = FIT.includes(i), k2 = prog(t, cueF(0, 0.3) + i * 0.25, 0.4); if (k2 <= 0) return;
        const u = t * (0.55 + i * 0.07) + i * 0.37, tri = v => Math.abs(((v % 2) + 2) % 2 - 1);
        const x = 770 + tri(u) * 390, yy = 500 + (tri(u * 1.7 + i) - 0.5) * (300 - Math.abs(x - 965) * 0.5);
        const r = on ? lerp(17, 34, fit) : lerp(17, 10, fit);
        c += `<circle cx="${x}" cy="${yy}" r="${r * 1.9}" fill="${col}" opacity="${(on ? 0.3 : 0.12) * k2}" filter="url(#soft)"/><circle cx="${x}" cy="${yy}" r="${r}" fill="${col}" opacity="${(on ? 1 : lerp(1, 0.45, fit)) * k2}"/>`;
      });
      out += g(c, { x: OX, y: OY, s: K, o: prog(t, 0.1, 0.4) });
      out += pop(badge('かいの なか', { fill: SH.shellD, size: 38 }), t, c0 + 0.2, 540, 590);
      // 出てくる音
      if (outK > 0) {
        ROWS.forEach(([y, col, L], i) => { const on = FIT.includes(i); out += wave(790, lerp(790, 1056, outK), ry(y), L * 0.6, on ? lerp(13, 36, fit) : lerp(13, 4, fit), t, col, { sw: on ? 11 : 7, o: on ? 1 : lerp(1, 0.4, fit) }); });
        out += pop(badge('おおきく！', { fill: C.red, size: 40 }), t, c1 + 1.6, 910, 1160);
      }
      out += head('かいの なかは からっぽ', t, c0 + 0.3, cueF(0, 0.4), SH.shellD, 48);
      out += head('おとが なかで はねかえる', t, cueF(0, 0.4) + 0.1, c1 - 0.1, C.ink, 46);
      out += head('あう たかさの おとだけ おおきく', t, c1 + 0.3, 1e9, C.red, 42);
      return out;
    },
    // 4. これを「共鳴」という。貝は管楽器のよう → 大きくなった音がまざって、ひとつの「ザーッ」に。波の音のように聞こえる
    reso(t) {
      const c0 = cue(0), c1 = cue(1), T1 = cueF(1, 0.42), T2 = cueF(1, 0.72);
      let out = paperV();
      out += pop(shell(0, 0, 1.45, {}), t, 0.2, 330, 730);
      out += g(arcs(440, 770, 10, t, { n: 3 }), { o: prog(t, 0.6, 0.3) });
      out += pop(badge('きょうめい', { fill: C.blueUi, size: 64, pad: 50 }), t, c0 + 0.5, 540, 455, { end: c1 - 0.1 });
      // 管楽器（リコーダー）
      const rec = `<g transform="rotate(-8)"><rect x="-150" y="-18" width="300" height="36" rx="16" fill="#f1e2c0" stroke="#b9a27c" stroke-width="5"/><rect x="-176" y="-22" width="50" height="44" rx="12" fill="#b9a27c"/>${[-60, -20, 20, 60, 100].map(x => `<circle cx="${x}" cy="0" r="8" fill="#6b5a3c"/>`).join('')}</g>`;
      out += pop(card(620, 230) + g(rec, { x: 0, y: -40, s: 1.2 }) + text(0, 62, 'かんがっきに にている', { size: 44, w: 900 }), t, cueF(0, 0.45), 540, 1070, { end: c1 - 0.1 });
      // 大きくなった音がまざる → ひとつの「ザーッ」
      const wK = eo(prog(t, c1 + 0.2, 1.2)), wO = 1 - prog(t, T1 - 0.2, 0.4);
      if (t > c1 && wO > 0) FIT.forEach((i, k) => { const [, col, L] = ROWS[i]; out += wave(560, 560 + 470 * wK, 700 + k * 120, L * 0.7, 34, t, col, { sw: 11, o: wO }); });
      const zk = prog(t, T1, 0.5);
      if (zk > 0) {
        out += g(zaa(0, 0, t, { size: 110 }), { x: 780, y: 740, o: zk, s: lerp(0.8, 1, back(zk)) });
        const nk = prog(t, T2, 0.5);
        out += g(card(820, 250) + `<g transform="translate(-330 -50)">${seaWaves(0, 0, 660, t, 3, SH.sea)}</g>` + text(0, 78, 'なみの おと みたい', { size: 46, w: 900, fill: SH.seaD }), { x: 540, y: 1080, o: nk, s: lerp(0.9, 1, eo(nk)) });
      }
      out += head('おおきく なった おとが まざる', t, c1 + 0.2, T1 - 0.1, C.red, 44);
      out += head('ひとつの「ザーッ」に なる', t, T1 + 0.1, 1e9, SH.seaD, 48);
      return out;
    },
  },
  outro(t) {
    let out = paperV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('まわりの おとが', 88, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('かいで ひびいていた！', 80, SH.seaD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(shell(-170, 0, 1.0, {}) + arcs(-60, 20, 10, t, { n: 2 }) + zaa(170, 10, t, { size: 70 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
