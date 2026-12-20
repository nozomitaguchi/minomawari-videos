// しんぞう ショート：縦の画面（1080×1920）用に描いた場面。道具（しんぞう・ドキの もじ・きんにく・ち・さんそ・コップ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const VESV = [[-20, 900], [200, 850], [380, 830], [540, 826], [700, 830], [880, 850], [1100, 900]];

window.SHORT = {
  words: ['心臓', 'ドキドキ', '筋肉', '酸素', '血', '回数', '強く', '血の量', '4倍から5倍'],
  capMax: 11,
  override: {
    // 1. 公園でかけっこ。走ったあと、むねに手を当ててみると、心臓が速く強く打っている。走ると、どうしてドキドキする？
    hook(t) {
      let out = skyRect('skhv', 0, { w: W, h: 1920 }) + sunDisc(900, 500, 56, 0) + cloud(260 + t * 8, 520, 0.7);
      out += `<path d="M 0 1000 Q 300 930 600 980 T ${W} 960 L ${W} 1920 L 0 1920 Z" fill="#93cf8c"/>` + tree(960, 1030, 0.9) + tree(120, 1030, 0.8, '#4c9a57');
      out += `<path d="M 0 1100 Q 400 1050 800 1110 T ${W} 1100 L ${W} 1920 L 0 1920 Z" fill="#6fba68"/>`;
      out += kidShow('B', t, 360, 1240, { s: 0.75, start: 0.2, n: 0, enter: 'slideL', side: 'right', size: 38 });
      out += kidShow('S', t, 760, 1240, { s: 0.68, start: 0.7, n: 1, enter: 'slideL', bubble: false, look: [-6, 0] });
      const tH = at(0, 0.62);
      if (t > tH) {
        const p = (t - tH) * 2.5, k = pulseOf(p), a = back(prog(t, tH, 0.4));
        out += g(heartG(k) + beatRing(k, 150), { x: 360, y: 1110, s: 0.3 * a });
        const i = Math.floor(p), f = frac(p), sd = i % 2 ? 1 : -1;
        out += g(text(0, 0, 'ドキ', { size: 60, w: 900, fill: HB.red, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"' }), { x: 360 + sd * 170, y: 860 - (i % 3) * 22 - f * 24, o: Math.min(1, f * 6) * (1 - f * f) * (1 - prog(t, cue(2), 0.3)), s: 0.8 + f * 0.4, r: sd * 8 });
      }
      const tZ = cue(2) + 0.2, zk = prog(t, tZ, 0.5);
      if (zk > 0) { const k = pulseOf((t - tZ) * 2.4); out += pop(`<circle r="190" fill="#fff" filter="url(#shadow)"/>` + g(heartG(k) + beatRing(k, 150), { s: 0.62 }), t, tZ, 540, 600); out += lab(540, 450, 'はやく、つよく', prog(t, tZ + 0.6, 0.3), { col: HB.red, size: 44 }); }
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke"' }), t, cue(3) + 0.6, 860, 560);
      return out;
    },
    // 2. 走っている足の筋肉は、酸素を使って力を出す。その酸素を運んでくるのは血。だから走ると、筋肉は酸素をもっとほしがる
    muscle(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const c1 = cue(1), c2 = cue(2);
      const ph = rampBeats(t, c2 + 0.2, c2 + 1.4, 1.5, 2.6), c = 0.5 - 0.5 * Math.cos(ph * Math.PI * 2);
      const vO = prog(t, cue(0) + 1.0, 0.5), dp = 'M ' + VESV.map(q => q.join(' ')).join(' L ');
      out += `<g opacity="${vO}"><path d="${dp}" fill="none" stroke="${HB.redL}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><path d="${dp}" fill="none" stroke="#fff6f3" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      const fl = rampBeats(t, c2 + 0.2, c2 + 1.4, 0.16, 0.3);
      if (vO > 0) for (let i = 0; i < 8; i++) {
        const u = frac(fl + i / 8), [x, y] = along(VESV, u), give = clamp((u - 0.4) / 0.12);
        out += drop(x, y, 19, u < 0.46 ? 1 : 0, vO * Math.min(1, u * 10, (1 - u) * 10));
        if (give > 0 && u < 0.78) { const g2 = clamp((u - 0.4) / 0.3), ox = x - 30 + (i % 3) * 30, oy = lerp(y - 10, 660, eo(g2)); out += `<circle cx="${ox}" cy="${oy}" r="12" fill="${HB.o2}" stroke="#fff" stroke-width="3" opacity="${vO * (1 - prog(g2, 0.8, 0.2))}"/>`; }
      }
      out += pop(g(muscleG(c), { s: 1.1 }), t, 0.3, 540, 620);
      const sp = prog(t, cue(0) + 2.2, 0.4);
      if (sp > 0) for (let i = 0; i < 6; i++) { const f = frac(ph * 0.5 + i / 6), a = (i / 6) * Math.PI * 2 + 0.4, r = 120 + f * 120; out += g(`<path d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill="${C.yellow}"/>`, { x: 540 + Math.cos(a) * r * 1.8, y: 620 + Math.sin(a) * r * 0.75, o: sp * (1 - f), s: 0.7 + f * 0.8 }); }
      out += pop(badge('あしの きんにく', { fill: HB.musD, size: 46 }), t, 0.5, 540, 450);
      out += lab(540, 1020, 'さんそを つかって ちからを だす', win(t, cue(0) + 1.6, c1 - 0.1, 0.3), { size: 42 });
      const l1 = prog(t, c1 + 0.2, 0.4);
      out += g(`<circle cx="-150" cy="0" r="17" fill="${HB.o2}" stroke="#fff" stroke-width="3"/>` + text(-118, 2, 'さんそ', { size: 42, w: 900, anchor: 'start', fill: '#b98a00' }), { x: 250, y: 1020, o: l1 });
      out += g(text(0, 0, 'さんそを はこぶのは「ち」', { size: 46, w: 900, fill: HB.red }), { x: 600, y: 1020, o: l1 * (1 - prog(t, c2 - 0.2, 0.3)) });
      out += pop(`<rect x="-250" y="-66" width="500" height="132" rx="40" fill="${HB.o2}" stroke="#fff" stroke-width="8"/>` + text(0, 2, 'さんそ、もっと！', { size: 54, w: 900 }), t, at(2, 0.45), 540, 1160, { s: 1 + 0.04 * Math.sin(t * 9) });
      return out;
    },
    // 3. 心臓は打つ回数をふやす。そのうえ強くちぢんで、1回に送り出す血の量もふやす。両方をふやすので、送り出す血は休んでいるときの4倍から5倍
    twoways(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const c1 = cue(1), c2 = cue(2), grow = eio(prog(t, c1 + 0.3, 1.0));
      const rows = [{ y: 470, name: 'やすんで いる とき', col: C.blueUi, rate: 1.0, big: 0 }, { y: 800, name: 'はしって いる とき', col: HB.red, rate: 2.2, big: 1 }];
      const fade = 1 - prog(t, c2 - 0.2, 0.3) * 0.0;
      rows.forEach((cl, n) => {
        const p = t * cl.rate, k = pulseOf(p), amp = 1 + cl.big * grow * 0.9, Y = cl.y;
        let c = pop(badge(cl.name, { fill: cl.col, size: 40 }), t, 0.3 + n * 0.3, 540, Y);
        c += pop(g(heartG(k * amp) + beatRing(k, 160), { s: 0.7 }), t, 0.5 + n * 0.3, 180, Y + 150);
        const tk0 = cue(0) + 0.4, tO = prog(t, tk0, 0.4) * (1 - prog(t, cue(3) - 1.0, 0.3));
        if (tO > 0) {
          const Wb = 420, x0 = 600, win2 = 4.2;
          c += g(text(0, 0, 'うつ かいすう', { size: 32, w: 900, fill: C.muted, anchor: 'start' }), { x: x0 + 6, y: Y + 92, o: tO });
          c += `<g opacity="${tO}"><rect x="${x0}" y="${Y + 116}" width="${Wb}" height="64" rx="18" fill="#fff" filter="url(#shadow)"/>`;
          const b0 = Math.ceil((t - win2) * cl.rate);
          for (let b = Math.max(b0, Math.ceil(tk0 * cl.rate)); b <= Math.floor(p); b++) { const age = t - b / cl.rate, x = x0 + Wb - 24 - age / win2 * (Wb - 48); c += `<path d="M ${x} ${Y + 166} L ${x} ${Y + 130}" stroke="${cl.col}" stroke-width="10" stroke-linecap="round" opacity="${1 - prog(age, win2 - 0.5, 0.5)}"/>`; }
          c += `</g>`;
        }
        const dO = prog(t, c1 + 0.2, 0.4);
        if (dO > 0) {
          const cx = 440, dy = Y - 230, r = lerp(15, cl.big ? 30 : 15, grow), f = frac(p), lv = 36 + (cl.big ? 96 * grow : 0);
          c += `<g opacity="${dO}" transform="translate(0 ${dy})"><path d="M ${cx - 60} 310 L ${cx - 50} 476 Q ${cx - 48} 494 ${cx - 28} 494 L ${cx + 28} 494 Q ${cx + 48} 494 ${cx + 50} 476 L ${cx + 60} 310" fill="#fff" stroke="#8fb3c6" stroke-width="8" stroke-linejoin="round"/>`;
          c += `<path d="M ${cx - 51} ${486 - lv} L ${cx - 49} 476 Q ${cx - 47} 487 ${cx - 28} 487 L ${cx + 28} 487 Q ${cx + 47} 487 ${cx + 49} 476 L ${cx + 51} ${486 - lv} Z" fill="${HB.red}" opacity="0.85"/>`;
          if (f < 0.5) { const q = f / 0.5; c += `<path d="M 0 ${-r * 1.5} C ${r * 0.9} ${-r * 0.2} ${r} ${r * 0.4} 0 ${r} C ${-r} ${r * 0.4} ${-r * 0.9} ${-r * 0.2} 0 ${-r * 1.5} Z" fill="${HB.red}" stroke="#fff" stroke-width="3" transform="translate(${lerp(300, cx, eo(q))} ${lerp(370, 410, q * q) - Math.sin(q * Math.PI) * 20})"/>`; }
          c += text(cx + 80, 470, '← 1かいの りょう', { size: 30, w: 900, fill: C.muted, anchor: 'start' }) + `</g>`;
        }
        out += g(c, { o: fade });
      });
      const bO = prog(t, c2 + 0.2, 0.4);
      if (bO > 0) {
        const gk = eo(prog(t, at(2, 0.35), 1.6)), U = 90;
        let b = text(60, 1110, 'おくりだす ち', { size: 34, w: 900, anchor: 'start' });
        b += `<rect x="60" y="1140" width="${U}" height="52" rx="14" fill="${C.blueUi}"/>` + text(60 + U + 16, 1168, 'やすみ', { size: 28, w: 900, anchor: 'start', fill: C.blueUi });
        b += `<rect x="330" y="1140" width="${U * lerp(1, 4.5, gk)}" height="52" rx="14" fill="${HB.red}"/>`;
        for (let i = 1; i <= 4; i++) if (lerp(1, 4.5, gk) > i + 0.05) b += `<line x1="${330 + U * i}" y1="1144" x2="${330 + U * i}" y2="1188" stroke="#fff" stroke-width="4"/>`;
        out += g(b, { o: bO });
        out += pop(text(0, 0, '4〜5ばい！', { size: 64, w: 900, fill: HB.red, extra: 'stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), t, at(2, 0.62), 600, 1235, { s: 1 + 0.03 * Math.sin(t * 8) });
      }
      out += kidShow('S', t, 960, 1250, { s: 0.45, start: cue(3) - 0.9, n: 0, side: 'left', size: 34 });
      return out;
    },
  },
  outro(t) {
    const k = pulseOf(t * 2.2);
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(heartG(k) + beatRing(k, 160), { x: 540, y: 1000, s: 1.1 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'かいすうも りょうも', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'りょうほう ふやす！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('むねが いたい ときは すぐ とまって おとなに いおう', { fill: C.red, size: 26 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
