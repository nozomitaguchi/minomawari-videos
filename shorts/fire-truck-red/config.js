// しょうぼうしゃ ショート：縦の画面（1080×1920）用に描いた場面。道具（しょうぼうしゃ・きまりの ほん・じょうきポンプ・ふね・ほのお など）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。くるまは みんな みぎむき。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const arrow2 = (x1, y1, x2, y2, col = C.ink, w = 10) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
};
const burst = (x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) => {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
};
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const skyV = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcdf2"/><stop offset="0.7" stop-color="#e9f6fc"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;

window.SHORT = {
  words: ['消防車', '赤い', '赤', '国の決まり', '朱色', '外国', '蒸気ポンプ', '注意をひく色', '炎'],
  capMax: 11,
  override: {
    // 1. サイレンを鳴らして走る消防車 → まっ赤な車体はすぐわかる → どうして赤い？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = skyV('skh') + g(cloudG(0.8), { x: 300 + t * 6, y: 600, o: 0.9 }) + g(cloudG(0.55), { x: 860 - t * 5, y: 720, o: 0.8 });
      [[110, 250, '#e9dcc3'], [370, 330, '#d6e0e8'], [640, 240, '#f0d9c8'], [900, 300, '#dfe6d2']].forEach(([x, h, c]) => {
        out += `<rect x="${x - 120}" y="${1010 - h}" width="240" height="${h}" fill="${c}"/>`;
        for (let r = 0; r < Math.floor(h / 90); r++) for (let k = 0; k < 3; k++) out += `<rect x="${x - 90 + k * 68}" y="${1010 - h + 28 + r * 86}" width="42" height="48" rx="5" fill="#bcd9ea" opacity="0.9"/>`;
      });
      out += `<rect y="1006" width="${W}" height="40" fill="#d8d3c6"/><rect y="1040" width="${W}" height="880" fill="${FT.road}"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="${((i * 220 - t * 160) % 1320 + 1320) % 1320 - 120}" y="1200" width="120" height="10" rx="5" fill="#f4f1e6" opacity="0.8"/>`).join('');
      const mv = eo(prog(t, c0 - 0.2, 1.6)), TX = lerp(-500, 540, mv), lamp = 0.5 + 0.5 * Math.sin(t * 9);
      out += g(fireTruck(FT.red, { lamp, spin: t * 300 }), { x: TX, y: 1170 + Math.sin(t * 14) * 2, s: 1.45 });
      out += burst(820, 700, 'ウーウー', t, c0 + 0.8, { col: FT.redD, size: 54, end: c1 + 0.1, shake: 2 });
      out += head('サイレンを ならして はしる', t, c0 + 0.4, c1 - 0.1, FT.redD);
      out += head('まっかな しゃたい', t, c1 + 0.2, c2 - 0.1, FT.red, 52);
      out += head('どうして あかいの？', t, c2 + 0.2, 1e9, C.redUi, 52);
      out += pop(bigQ(190), t, c2 + 0.5, 860, 610);
      return out;
    },
    // 2. 消防車の色は国の決まりで決められている → 書いてある色は「朱色」 → ふだんは赤とよぶ
    rule(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      out += pop(ruleBook(), t, c0 + 0.3, 300, 760, { s: 0.95 });
      out += pop(g(fireTruck(FT.red), { s: 0.5 }), t, cueF(0, 0.4), 300, 900);
      out += g(arrow2(500, 760, 590, 760, C.ochre, 14), { o: prog(t, c1 - 0.1, 0.3) });
      out += pop(`<circle r="130" fill="${FT.red}"/><circle r="130" fill="url(#lampshine)" opacity="0.5"/>`, t, c1 + 0.2, 800, 730);
      out += pop(lab(0, 0, 'しゅいろ', 1, { size: 70, col: FT.redD }), t, cueF(1, 0.5), 800, 950);
      out += pop(lab(0, 0, 'ふだんは「あか」と よぶ', 1, { size: 50, col: C.ink }), t, c2 + 0.4, 540, 1150);
      out += head('いろは くにの きまりで きまっている', t, c0 + 0.3, c1 - 0.1, C.blueUi, 40);
      out += head('きまりの いろは「しゅいろ」', t, c1 + 0.2, c2 - 0.1, FT.redD);
      out += head('でも ふだんは「あか」', t, c2 + 0.2, 1e9, FT.red, 50);
      return out;
    },
    // 3. いちばんよくいわれるわけ → 外国から入ってきた蒸気ポンプや消防車が赤かった → それで日本の消防車も赤くなった、といわれている
    import(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.4, 0.4);
      if (aO > 0) {
        let a = `<rect x="90" y="1016" width="900" height="16" rx="8" fill="#d8d3c6"/>` + g(fireTruck(FT.red), { x: 500, y: 1020, s: 1.35 }) + pop(bigQ(200), t, c0 + 0.4, 820, 640);
        out += g(a, { o: aO });
        out += head('いちばん よく いわれる わけ', t, c0 + 0.3, c1 - 0.3, C.accent);
      }
      const bO = prog(t, c1 - 0.1, 0.5);
      if (bO > 0) {
        const arr = cueF(1, 0.5), mv = eo(prog(t, c1 + 0.1, arr - c1 - 0.1)), sx = lerp(-380, 430, mv), bobv = Math.sin(t * 2) * 5;
        let b = skyV('ski') + g(cloudG(0.7), { x: 300 + t * 6, y: 560, o: 0.9 });
        b += `<rect x="0" y="1090" width="${W}" height="830" fill="${FT.sea}"/>`;
        b += g(ship(t) + g(steamPump(t), { x: 170, y: -4, s: 0.42 }), { x: sx, y: 1100 + bobv, s: 1.0 });
        b += `<rect x="0" y="1160" width="${W}" height="760" fill="${FT.seaD}"/>` + Array.from({ length: 5 }, (_, i) => `<path d="M ${f1(i * 260 - 60 + Math.sin(t * 1.5 + i) * 20)} 1200 q 40 -22 80 0 t 80 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`).join('');
        b += `<path d="M 830 1050 H 1080 V 1920 H 830 Z" fill="#b9a27c"/><rect x="830" y="1040" width="250" height="26" fill="#9a8560"/>` + [0, 1].map(i => `<rect x="${850 + i * 60}" y="1066" width="18" height="200" fill="#8a7550"/>`).join('');
        b += pop(lab(0, 0, 'にほん', 1, { size: 44, col: C.ink }), t, c1 + 0.3, 960, 990);
        b += pop(lab(0, 0, 'がいこくから', 1, { size: 44, col: C.blueUi }), t, c1 + 0.3, 200, 880, { end: arr + 0.4 });
        const pc = (x, inner, title, col, st) => pop(g(card(600, 350) + inner + g(badge(title, { fill: col, size: 40, pad: 30 }), { y: -175 }), { s: 0.82 }), t, st, x, 720);
        b += pc(282, g(steamPump(t), { y: 150, s: 0.62 }), 'むかしの じょうきポンプ', FT.redD, arr + 0.3);
        b += pop(lab(0, 0, 'あかかった', 1, { size: 44, col: FT.red }), t, arr + 1.0, 400, 640);
        b += g(arrow2(506, 720, 574, 720, C.ochre, 12), { o: prog(t, c2 + 0.2, 0.3) });
        b += pc(798, g(fireTruck(FT.red), { y: 104, s: 0.82 }) + g(ctext(0, 142, '（と いわれて いる）', { size: 34, w: 900, fill: C.muted }), { o: prog(t, cueF(2, 0.6), 0.4) }), 'にほんの しょうぼうしゃ', FT.red, c2 + 0.5);
        out += g(b, { o: bO });
        out += head('がいこくから きた ポンプが あかかった', t, c1 + 0.3, c2 - 0.1, FT.redD, 40);
        out += head('それで にほんでも あかに', t, c2 + 0.3, 1e9, FT.red, 48);
      }
      return out;
    },
    // 4. ほかにもわけがあげられている → 赤は注意をひく色 → 炎を思い出させて「火に気をつけよう」と思わせる
    notice(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const P = (x, title, col, inner, st, note) => pop(g(card(560, 470) + `<rect x="-280" y="-235" width="560" height="92" rx="28" fill="${col}"/><rect x="-280" y="-180" width="560" height="38" fill="${col}"/>` + ctext(0, -186, title, { size: fit(title, 500, 44, 900), w: 900, fill: '#fff' }) + inner + `<rect x="-262" y="158" width="524" height="60" rx="20" fill="#fff"/>` + ctext(0, 188, note, { size: fit(note, 510, 40, 900), w: 900, fill: col }), { s: 0.9 }), t, st, x, 850);
      let a = `<rect x="-250" y="96" width="500" height="10" rx="5" fill="#d8d3c6"/>` + g(grayHouse(), { x: -190, y: 98, s: 0.8 }) + g(grayHouse('#cfd2d5'), { x: 196, y: 98, s: 0.7 }) + g(grayCar(), { x: -180, y: 100, s: 0.5 }) + g(grayCar('#c2c6ca'), { x: 200, y: 100, s: 0.5 });
      a += g(fireTruck(FT.red, { lamp: 0.5 }), { x: 0, y: 100, s: 0.56 }) + spark(0, 34, 150 + Math.sin(t * 5) * 6, prog(t, c1 + 0.8, 0.3) * 0.9, C.ochre);
      out += P(278, 'ちゅういを ひく いろ', C.ochre, a, c1 + 0.1, 'あかは めだつ');
      let b = g(flame(t), { x: -110, y: 110, s: 0.78 }) + g(`<ellipse cx="0" cy="0" rx="130" ry="84" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="-104" cy="78" r="16" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="-130" cy="108" r="9" fill="#fff" stroke="${C.ink}" stroke-width="5"/>` + ctext(0, -18, 'ひに', { size: 38, w: 900 }) + ctext(0, 26, 'きを つけよう', { size: 34, w: 900 }), { x: 122, y: -40, o: prog(t, cueF(2, 0.5), 0.3), s: lerp(0.8, 1, eo(prog(t, cueF(2, 0.5), 0.4))) });
      out += P(802, 'ほのおを おもいだす', FT.red, b, c2 + 0.1, 'あか → ひ');
      out += head('ほかにも わけが ある', t, c0 + 0.3, c1 - 0.1, C.accent, 50);
      out += head('あかは ちゅういを ひく いろ', t, c1 + 0.2, c2 - 0.1, C.ochre);
      out += head('ほのおを おもいださせる いろ', t, c2 + 0.2, 1e9, FT.red);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fdf1e7');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('がいこくから きた', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ポンプが あかかった！', 80, FT.red), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(ctext(540, 850, '（と いわれて いる）', { size: 40, w: 900, fill: C.muted }), { o: prog(t, 0.9, 0.3) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 950);
    out += pop(g(fireTruck(FT.red), { s: 0.8 }), t, 0.9, 540, 1230);
    return out;
  },
};
})();
