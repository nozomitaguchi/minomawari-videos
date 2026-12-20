// か（ふゆ）ショート：縦の画面（1080×1920）用に描いた場面。道具（か・たまご・バケツ・ゆき・おんどけい）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;

window.SHORT = {
  words: ['蚊', '冬', '春', '夏', '種類', 'ヒトスジシマカ', '卵', 'アカイエカ', 'メス', 'チカイエカ', 'かわき', 'マイナス10度'],
  capMax: 11,
  override: {
    // 1. 夏にはあんなにいた蚊。冬になると見かけない。でも、春から夏になると、また出てくる。冬のあいだ、どうしている？
    hook(t) {
      const c1 = cue(1), c3 = cue(3);
      const w = eio(prog(t, c1 - 0.3, 1.8)), sp = eio(prog(t, cueF(3, 0.2), 1.6)), cold = w * (1 - sp);
      const sky = sp > 0 ? mix(MW.winSky, MW.sprSky, sp) : mix(MW.sumSky, MW.winSky, w);
      const g1 = sp > 0 ? mix(MW.snow, MW.sprG, sp) : mix(MW.sumG, MW.snow, w);
      let out = `<rect width="${W}" height="1920" fill="${sky}"/>` + sunDisc(900, 560, 70, 0, { glow: 1 - 0.7 * cold }) + cloud(260 + t * 8, 520, 0.7, '#fff', 0.9);
      out += `<path d="M 0 1000 Q 300 940 600 990 T ${W} 970 L ${W} 1920 L 0 1920 Z" fill="${g1}"/>`;
      out += house(760, 1010, 1.0) + g(`<path d="M 678 -74 L 760 -144 L 842 -74 L 824 -72 L 760 -124 L 696 -72 Z" fill="#fff" transform="translate(0 1010)"/>`, { o: cold });
      out += seasonTree(300, 1030, 1.0, sp > 0 ? 0 : 1 - w, cold, sp);
      out += bucketSide(560, 1110, 0.8, cold) + potSaucer(900, 1120, 0.7, cold);
      if (sp > 0.3) [[180, 1120], [460, 1150], [1000, 1150]].forEach(([x, y], i) => { out += pop(flower(0, 0, 0.3, i % 2 ? '#f6a9c0' : '#ffd66b', 110), t, cueF(3, 0.3) + i * 0.25, x, y - 30); });
      out += snowfall(t, cold, 26, 3, 1250);
      const M = [[300, 620, 0.9, 1.7], [620, 720, 1.03, 1.9], [820, 640, 1.16, 2.1], [460, 840, 1.29, 2.3], [760, 880, 1.42, 2.5]];
      const mo = prog(t, 0.2, 0.5) * (1 - prog(t, c1 + 0.2, 1.2));
      if (mo > 0) M.forEach(([cx, cy, w1, w2], i) => { out += g(mqPath(u => cx + 120 * Math.sin(u * w1 + i * 1.7), u => cy + 50 * Math.sin(u * w2 + i), 0.62, t, { kind: i % 2 ? 'brown' : 'tiger' }), { o: mo }); });
      const so = prog(t, cueF(3, 0.45), 0.8);
      if (so > 0) [M[0], M[2], M[4]].forEach(([cx, cy, w1, w2], i) => { out += g(mqPath(u => cx + 120 * Math.sin(u * w1 + i * 2.3), u => cy + 50 * Math.sin(u * w2 + i), 0.62, t, { kind: i % 2 ? 'brown' : 'tiger' }), { o: so }); });
      out += pop(badge('なつ', { fill: '#2f9a55', size: 52, pad: 44 }), t, 0.3, 540, 460, { end: c1 - 0.1 });
      out += pop(badge('ふゆ', { fill: MW.cold, size: 52, pad: 44 }), t, c1 + 0.2, 540, 460, { end: cueF(3, 0.25) });
      out += pop(badge('はる', { fill: MW.spring, size: 52, pad: 44 }), t, cueF(3, 0.3), 540, 460);
      out += g(text(0, 0, '？', { size: 180, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="18" paint-order="stroke"' }), { x: 540, y: 680, o: prog(t, cueF(3, 0.8), 0.3) });
      out += kidShow('B', t, 110, 1250, { s: 0.5, start: 0.4, n: 0, side: 'right', size: 36, look: [6, -6] });
      return out;
    },
    // 2. 冬のこし方は、蚊の種類でちがう。ヒトスジシマカは卵で。アカイエカはおとなのメスがかくれて。チカイエカは冬も休まない
    ways(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += pop(badge('ふゆの こしかたは、しゅるいで ちがう', { fill: C.ink, size: 40 }), t, 0.3, 540, 440);
      const row = (i, st, head, kind, name, pic, label, labCol) => {
        let c = card(1000, 236);
        c += `<g transform="translate(-370 4) scale(0.5)">${mq(NOW.t + i, { kind })}</g>`;
        c += text(-250, -54, head, { size: 30, w: 900, fill: C.muted, anchor: 'start' }) + text(-250, 6, name, { size: fit(name, 340, 46, 900), w: 900, fill: kind === 'brown' ? MW.brown : MW.tiger, anchor: 'start' });
        c += g(pic, { x: 270, y: -150, s: 0.75, o: prog(t, st, 0.4) });
        c += g(text(270, 0, '？', { size: 90, w: 900, fill: C.line }), { o: 1 - prog(t, st - 0.2, 0.3) });
        c += pop(badge(label, { fill: labCol, size: 30, pad: 24 }), t, st + 0.3, 270, 78) ;
        return pop(c, t, cue(0) + 0.6 + i * 0.4, 540, 620 + i * 260);
      };
      const eggs = [-110, -55, 0, 55, 110].map((x, i) => egg(x, 150 + (i % 2) * 8, 1.1, 74 + (i % 3) * 8)).join('') + zzz(130, 124, 0.8, NOW.t);
      out += row(0, cue(1), 'ひるに さす', 'tiger', 'ヒトスジシマカ', eggs, 'たまごで ふゆを こす', MW.cold);
      const hide = `<path d="M -120 196 L -120 150 Q -120 96 0 96 Q 120 96 120 150 L 120 196 Z" fill="${MW.cave}"/><path d="M -84 196 L -84 156 Q -84 122 0 122 Q 84 122 84 156 L 84 196 Z" fill="${MW.caveD}"/>` + restM(-30, 160, 2.2, -20) + restM(34, 152, 2.2, 15);
      out += row(1, cue(2), 'よるに さす', 'brown', 'アカイエカ', hide, 'おとなの メスで ふゆを こす', MW.brown);
      const awake = flake(-120, 130, 22, 1, MW.cold) + flake(120, 170, 16, 1, MW.cold) + `<g transform="translate(10 ${150 + Math.sin(NOW.t * 3) * 6}) scale(0.5)">${mq(NOW.t, { kind: 'brown', fly: 1 })}</g>`;
      out += row(2, cue(3), 'ビルの ちかの すいそう など', 'brown', 'チカイエカ', awake, 'ふゆも やすまない', C.redUi);
      return out;
    },
    // 3. ヒトスジシマカの卵は、かわきに強く、水がなくなってもたえられる。ヨーロッパの研究では、マイナス10度の寒さでも生きのびた
    tough(t) {
      const c0 = cue(0), c1 = cue(1);
      const cold = eio(prog(t, c1 - 0.3, 1.2));
      let out = `<rect width="${W}" height="1920" fill="${mix('#f6eedd', '#dbe7f0', cold)}"/>`;
      const CX = 520, TOP = 620, WT = 560, H = 400, BOT = TOP + H, EY = 830;
      const dry = eio(prog(t, c0 + 1.6, 2.2)), WY = lerp(870, BOT, dry);
      out += bucketCut(CX, TOP, WT, H, WY, { snow: cold });
      const EX = i => CX - 195 + i * 56;
      for (let i = 0; i < 8; i++) out += egg(EX(i), EY + (i % 2) * 6, 1, 76 + (i % 3) * 7);
      out += tag(EX(3), EY, 520, 520, 'ヒトスジシマカの たまご', prog(t, 0.3, 0.3) * (1 - prog(t, c0 + 1.4, 0.3)), { col: MW.tiger, size: 40 });
      out += pop(badge('かわきに つよい', { fill: C.ochre, size: 48, pad: 40 }), t, c0 + 1.5, 540, 470, { end: c1 - 0.2 });
      out += sunIcon(900, 560, 50, win(t, c0 + 0.6, c1 - 0.2, 0.4));
      out += lab(540, 1150, 'みずが なくなっても へいき', win(t, cueF(0, 0.6), c1 - 0.2, 0.3), { col: C.ochre, size: 44 });
      out += snowfall(t, cold, 26, 5, 1250);
      out += pop(badge('さむさにも つよい', { fill: MW.cold, size: 48, pad: 40 }), t, c1 + 0.3, 540, 470);
      const thO = prog(t, c1 + 0.8, 0.4);
      if (thO > 0) {
        const lv = lerp(0.72, 0.16, eio(prog(t, c1 + 1.2, 2.0)));
        let th = `<rect x="-22" y="-190" width="44" height="340" rx="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="0" cy="170" r="42" fill="${MW.cold}" stroke="${C.ink}" stroke-width="6"/><rect x="-10" y="${150 - 320 * lv}" width="20" height="${320 * lv + 10}" rx="8" fill="${MW.cold}"/>`;
        th += [0, 1, 2, 3, 4].map(i => `<line x1="30" y1="${-160 + i * 70}" x2="48" y2="${-160 + i * 70}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`).join('');
        out += g(th, { x: 940, y: 860, s: 0.7, o: thO });
        out += g(text(0, 0, '−10℃', { size: 64, w: 900, fill: MW.cold, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke"' }), { x: 900, y: 640, o: thO });
        out += lab(540, 1150, 'ヨーロッパの けんきゅう', prog(t, c1 + 1.0, 0.3), { col: C.muted, size: 40 });
      }
      out += zzz(EX(7) + 40, EY - 40, 0.9, t, MW.cold, prog(t, c1 + 0.6, 0.4));
      out += kidShow('S', t, 110, 1250, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'right', size: 36 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${MW.winSky}"/><path d="M 0 1000 Q 300 940 600 990 T ${W} 970 L ${W} 1920 L 0 1920 Z" fill="${MW.snow}"/>` + bucketSide(540, 1110, 1.0, 1) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ちかくで たまごや おとなの', { size: 58, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'すがたで じっと！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('たまごは さわらずに みるだけに してね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
