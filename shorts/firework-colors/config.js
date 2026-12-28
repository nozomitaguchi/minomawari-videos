// はなび ショート：縦の画面（1080×1920）用に描いた場面。道具（はなび・はなびだま・バーナー・さじ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f), f1 = v => (Math.round(v * 10) / 10).toString();
const arrow2 = (x1, y1, x2, y2, col = C.ink, w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6; return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - Math.cos(a) * h * 0.6)}" y2="${f1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${f1(x2)} ${f1(y2)} L ${f1(x2 - Math.cos(a - 0.5) * h)} ${f1(y2 - Math.sin(a - 0.5) * h)} L ${f1(x2 - Math.cos(a + 0.5) * h)} ${f1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`; };
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => { if (o <= 0) return ''; const w = tw(str, size, 900) + 52; return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o }); };
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => { if (o <= 0) return ''; return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>`, { o }) + lab(bx, by, str, o, { col, size }); };
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
const nightV = id => {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FW.night}"/><stop offset="1" stop-color="${FW.night2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 50; i++) o += `<circle cx="${f1(rnd(i, 1) * W)}" cy="${f1(rnd(i, 2) * 1920)}" r="${f1(1.5 + rnd(i, 3) * 2.2)}" fill="#fff" opacity="${f1(0.25 + rnd(i, 4) * 0.4)}"/>`;
  return o;
};
// よるの まち（たて）
const groundV = () => {
  let o = '';
  [[90, 110], [290, 70], [470, 130], [690, 80], [890, 120], [1040, 70]].forEach(([x, h], i) => {
    o += `<rect x="${x - 100}" y="${1200 - h}" width="200" height="${h + 10}" fill="#0a1124"/>`;
    for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) o += `<rect x="${x - 66 + k * 52}" y="${1200 - h + 22}" width="24" height="28" rx="4" fill="#ffd98a" opacity="0.55"/>`;
  });
  return o + `<rect x="0" y="1205" width="${W}" height="715" fill="#17263f"/><rect x="0" y="1201" width="${W}" height="8" fill="#22365a"/>`;
};
// したから あがって、ひらいて、きえる はなび
const shotV = (t, t0, x, y, R, col, seed = 0) => {
  const up = prog(t, t0, 0.6);
  if (up <= 0 || t > t0 + 2.6) return '';
  if (up < 1) { const yy = lerp(1190, y, eo(up)); return `<line x1="${x}" y1="${f1(yy + 60)}" x2="${x}" y2="${f1(yy)}" stroke="#ffe9b0" stroke-width="5" stroke-linecap="round" opacity="0.8"/><circle cx="${x}" cy="${f1(yy)}" r="6" fill="#fff6d8"/>`; }
  return burst(x, y, R, col, (t - t0 - 0.6) / 1.1, { seed });
};
const ntextV = (x, y, str, size, col = '#fff') => ctext(x, y, str, { size, w: 900, fill: col, extra: `stroke="${FW.night}" stroke-width="${Math.round(size * 0.22)}" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['花火', '赤', '緑', '黄色', 'いろんな色', '星', '金属', '色のついた光', '種類ごと', '炎色反応', 'ストロンチウム', 'ナトリウム', 'バリウム'],
  capMax: 11,
  override: {
    // 1. 夏の夜空に広がる花火 → 赤、緑、黄色。いろんな色 → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), e1 = cueE(1);
      let out = nightV('vh');
      out += shotV(t, c0 - 0.3, 540, 760, 290, FW.gold, 0.2);
      out += shotV(t, c0 + 1.7, 260, 660, 170, FW.orange, 0.5) + shotV(t, c0 + 2.5, 820, 900, 180, FW.purple, 0.1);
      const tri = [[c1 - 0.5, 230, 760, FW.red, 'あか'], [cueF(1, 0.3) - 0.5, 540, 650, FW.green, 'みどり'], [cueF(1, 0.62) - 0.5, 850, 760, FW.yellow, 'きいろ']];
      tri.forEach(([t0, x, y, col, nm], i) => { out += shotV(t, t0, x, y, 160, col, i * 0.4); out += g(ntextV(x, y + 215, nm, 58, col), { o: win(t, t0 + 0.8, e1 + 0.5, 0.3) }); });
      const P = [[260, 720], [800, 660], [540, 800], [330, 920], [780, 950]], CL = [FW.red, FW.green, FW.yellow, FW.orange, FW.purple];
      for (let i = 0; i < 8; i++) { const t0 = c2 - 0.4 + i * 0.8; out += shotV(t, t0, P[i % 5][0], P[i % 5][1], 150 + (i % 3) * 25, CL[i % 5], i * 0.7); }
      out += groundV();
      out += kidShow('S', t, 130, 1250, { s: 0.36, start: 0.2, n: 0, bubble: false, look: [5, -8], enter: 'pop' });
      out += kidShow('B', t, 250, 1250, { s: 0.34, start: 0.4, n: 1, bubble: false, look: [5, -8], enter: 'pop' });
      out += head('よぞらに ドーンと はなび', t, c0 + 0.3, c1 - 0.1, '#33466f', 46);
      out += head('あか、みどり、きいろ', t, c1 + 0.2, c2 - 0.1, C.ochre, 48);
      out += head('どうして いろんな いろに なるの？', t, c2 + 0.3, 1e9, C.redUi, 40);
      out += pop(bigQ(170), t, cueF(2, 0.5), 540, 1080);
      return out;
    },
    // 2. 玉の中には「星」とよばれる光るつぶ → この星に金属がまぜてある
    star(t) {
      const c0 = cue(0), c1 = cue(1), SX = 400, SY = 760, R = 230;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const hl = prog(t, cueF(0, 0.4), 0.5);
      out += pop(shell(R, hl), t, 0.1, SX, SY, { d: 0.4 });
      out += pop(lab(0, 0, 'はなびだま', 1, { size: 46, col: '#7a5a2c' }), t, c0 + 0.3, SX, SY + R + 70);
      out += tag(SX + R * 0.71, SY, 790, 590, 'ほし（ひかる つぶ）', prog(t, cueF(0, 0.45), 0.4), { col: '#8a6a00', size: 40 });
      const zO = prog(t, c1 - 0.1, 0.5);
      if (zO > 0) {
        const ZX = 820, ZY = 1040, ZR = 165;
        let z = `<path d="M ${SX + R * 0.71 + 20} ${SY + 24} L ${ZX - ZR * 0.8} ${ZY - ZR * 0.6} M ${SX + R * 0.71 + 30} ${SY - 10} L ${ZX + ZR * 0.5} ${ZY - ZR * 0.87}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12" fill="none"/>`;
        let sp = '';
        for (let i = 0; i < 26; i++) { const a = rnd(i, 5) * 6.283, r = Math.sqrt(rnd(i, 6)) * 125, tw2 = 0.55 + 0.45 * Math.sin(t * 4 + i * 2.1); sp += `<path d="M 0 -11 L 8 0 L 0 11 L -8 0 Z" transform="translate(${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}) rotate(${Math.round(rnd(i, 7) * 90)})" fill="#dfe6ec" opacity="${f1(tw2)}"/>`; }
        z += pop(`<circle r="${ZR}" fill="${FW.star}" stroke="#fff" stroke-width="10" filter="url(#shadow)"/><circle cx="-55" cy="-64" r="36" fill="#5a6474" opacity="0.6"/>` + sp, t, c1 + 0.1, ZX, ZY);
        z += pop(lab(0, 0, 'きんぞくの つぶ', 1, { size: 42, col: C.blueUi }), t, cueF(1, 0.45), 330, 1180);
        z += g(arrow2(520, 1170, 640, 1110, C.blueUi, 8), { o: prog(t, cueF(1, 0.5), 0.3) });
        out += g(z, { o: zO });
      }
      out += head('たまの なかに「ほし」', t, c0 + 0.3, c1 - 0.1, '#8a6a00', 48);
      out += head('ほしに きんぞくが まぜて ある', t, c1 + 0.2, 1e9, C.blueUi, 44);
      return out;
    },
    // 3. 金属は強く熱せられると色のついた光を出す → 色は金属の種類ごとに決まっている →「炎色反応」
    flame(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BY = 1090;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const M = [[200, FW.red, '#d63324', 'あか', 'ストロンチウム'], [540, '#ffcf1f', '#a87c00', 'きいろ', 'ナトリウム'], [880, '#35c95f', '#1f8a3d', 'みどり', 'バリウム']];
      out += `<rect x="40" y="${BY - 2}" width="1000" height="14" rx="7" fill="${C.line}"/>`;
      M.forEach(([x, col, dk, nm, metal], i) => {
        const tin = c0 + 0.9 + i * 0.5, k = eo(prog(t, tin, 0.6)), lit = prog(t, tin + 0.5, 0.5);
        const fc = mix('#bcd6f5', col, lit);
        if (lit > 0.3) out += g(spark(x, BY - 272, 140 + Math.sin(t * 6 + i) * 8, 1, col), { o: 0.5 * lit });
        out += g(burner(fc, t, i * 2), { x, y: BY });
        out += g(spoon(), { x: lerp(x - 200, x - 6, k), y: lerp(BY - 342, BY - 252, k), o: prog(t, tin, 0.2), s: 0.9 });
        out += pop(lab(0, 0, nm, 1, { size: 42, col: dk }), t, tin + 0.7, x, BY + 80);
        out += pop(lab(0, 0, metal, 1, { size: 32, col: C.ink }), t, c1 + 0.4 + i * 0.4, x, BY - 480);
      });
      out += head('きんぞくを つよく ねっすると…', t, c0 + 0.3, cueF(0, 0.5), C.ink, 44);
      out += head('いろの ついた ひかりを だす', t, cueF(0, 0.5) + 0.05, c1 - 0.1, C.redUi, 44);
      out += head('きんぞくの しゅるいで いろが きまる', t, c1 + 0.2, c2 - 0.1, C.accent, 40);
      out += head('これが「えんしょくはんのう」', t, c2 + 0.2, 1e9, C.redUi, 46);
      return out;
    },
    // 4. 赤はストロンチウム → 黄色はナトリウム、緑はバリウム → 色ごとに使う金属がちがう
    palette(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = nightV('vp');
      const IT = [[540, 660, 140, FW.red, 'あか', 'ストロンチウム', c0 + 0.3], [270, 985, 120, FW.yellow, 'きいろ', 'ナトリウム', c1 + 0.2], [810, 985, 120, FW.green, 'みどり', 'バリウム', cueF(1, 0.55)]];
      IT.forEach(([x, y, R, col, nm, metal, t0], i) => {
        out += burst(x, y, R, col, (t - t0) / 0.9, { hold: true, seed: i * 0.5, n: 14 });
        out += g(ntextV(x + (i === 0 ? 290 : 0), i === 0 ? y - 30 : y + R + 44, nm, 54, col), { o: prog(t, t0 + 0.5, 0.3) });
        out += g(ntextV(x + (i === 0 ? 290 : 0), i === 0 ? y + 34 : y + R + 100, metal, i === 0 ? 38 : 40), { o: prog(t, t0 + 0.9, 0.3) });
      });
      out += head('あかは ストロンチウム', t, c0 + 0.3, c1 - 0.1, '#d63324', 46);
      out += head('きいろは ナトリウム', t, c1 + 0.2, cueF(1, 0.5), '#a87c00', 46);
      out += head('みどりは バリウム', t, cueF(1, 0.5) + 0.2, c2 - 0.1, '#1f8a3d', 46);
      out += head('いろごとに きんぞくが ちがう', t, c2 + 0.2, 1e9, C.ochre, 44);
      return out;
    },
  },
  outro(t) {
    let out = nightV('vo');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('なかの きんぞくが', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('きまった いろで ひかる！', 72, C.redUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    [[-250, FW.red], [0, FW.green], [250, FW.yellow]].forEach(([x, c], i) => { out += burst(540 + x, 1100, 95, c, (t - 0.8 - i * 0.2) / 0.8, { hold: true, n: 12, seed: i }); });
    return out;
  },
};
})();
