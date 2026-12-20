// ハト ショート：縦の画面（1080×1920）用に描いた場面。道具（ハト・ヒナ・す・飛ぶ うごき）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const fr = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const sky = id => skyRect(id, 0, { w: W, h: 1920 });
const GR = 1000;   // 公園の じめん
const parkV = (t, id) => sky(id) + cloud(300 + t * 5, 470, 0.55) + cloud(860 - t * 4, 560, 0.45, '#fff', 0.85) +
  `<rect x="0" y="${GR}" width="${W}" height="${1920 - GR}" fill="${PB.grass}"/><path d="M 0 ${GR} Q 540 ${GR - 30} ${W} ${GR}" fill="${PB.grass}"/>` +
  `<g transform="translate(130 ${GR - 10}) scale(1.1)"><rect x="-14" y="-260" width="28" height="260" fill="#8a6340"/><circle cx="0" cy="-300" r="110" fill="${PB.grass2}"/><circle cx="-70" cy="-250" r="80" fill="${PB.grass2}"/><circle cx="70" cy="-250" r="80" fill="${PB.grass2}"/></g>`;
const FL = [[370, 1080, 0.8, 1, 16], [610, 1155, 0.9, -1, 12], [830, 1060, 0.75, 1, 0], [905, 1165, 0.8, -1, 0]];
const flockV = (t, { young = -1 } = {}) => FL.map(([x0, y, s, dir, sp], i) => { const x = x0 + dir * sp * Math.sin(t * 0.4 + i) ; return pigeon(x, y - 92 * s, s, { dir, young: i === young, head: Math.max(0, Math.sin(t * 3 + i * 2)) * 18, step: sp ? t * 6 + i : null }); }).join('');

window.SHORT = {
  words: ['ハト', '赤ちゃん', 'でっぱり', '橋の下', '雨', 'すきま', '巣', '見えにくい', '1か月', '親と同じ大きさ', 'わからない'],
  capMax: 11,
  override: {
    // 1. 公園にはハトがたくさん。でも、ふわふわの赤ちゃんのハトは見かけない。赤ちゃんはどこにいる？
    hook(t) {
      let out = parkV(t, 'pkh') + flockV(t);
      out += lab(600, 880, 'ハトが いっぱい', win(t, cue(0) + 0.8, cue(1) - 0.2, 0.3), { col: PB.dark, size: 46 });
      const th = win(t, cue(1) + 0.5, cue(3) + 0.2, 0.35);
      if (th > 0) {
        const TX = 600, TY = 620;
        let b = `<circle cx="${TX - 170}" cy="${TY + 230}" r="16" fill="#fff"/><circle cx="${TX - 130}" cy="${TY + 180}" r="26" fill="#fff"/>`;
        b += `<g filter="url(#shadow)"><ellipse cx="${TX}" cy="${TY}" rx="300" ry="185" fill="#fff"/></g>`;
        b += `<g opacity="0.5">${squab(TX - 60, TY - 30, 1.3, { stage: 1, t })}</g><ellipse cx="${TX - 60}" cy="${TY - 30}" rx="120" ry="82" fill="none" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/>`;
        b += text(TX + 160, TY - 40, '？', { size: 120, w: 900, fill: C.ochre });
        b += ctext(TX, TY + 112, 'ちいさな あかちゃんは？', { size: 38, w: 900, fill: C.ochre });
        out += g(b, { o: th });
      }
      out += pop(text(0, 0, '？', { size: 220, w: 900, fill: '#fff', extra: `stroke="${PB.dark}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.5, 600, 640);
      out += lab(600, 1240, 'どこに いる？', prog(t, cue(3) + 0.6, 0.3), { col: PB.dark, size: 46 });
      out += kidShow('S', t, 110, 1250, { s: 0.55, start: 0.3, n: 0, side: 'right', size: 36, look: [8, -3] });
      return out;
    },
    // 2. ハトが飛んでいったのは、ビルのでっぱりの下や橋の下。雨のかからないすきま。枝を組んだお皿の形の巣。地面からは見えにくい
    nest(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), GY = 1160, PS = 0.34;
      let out = sky('nsk');
      const rain = win(t, c1 + 0.1, c2 - 0.2, 0.5);
      if (rain > 0) out += `<rect width="${W}" height="1920" fill="#8795a3" opacity="${0.45 * rain}"/>`;
      out += cloud(300, 470, 0.6, mix('#ffffff', '#b9c2cc', rain)) + cloud(820, 430, 0.5, mix('#ffffff', '#b9c2cc', rain));
      out += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${PB.grass}"/><rect x="600" y="${GY}" width="480" height="${1920 - GY}" fill="#9cc9e8"/>`;
      // ビル（左）：でっぱりの 下の すきまに す
      out += `<rect x="-10" y="400" width="340" height="${GY - 400}" fill="${PB.wall}" stroke="${PB.wallD}" stroke-width="6"/>`;
      [[60, 470], [200, 470], [60, 1000], [200, 1000]].forEach(([x, y]) => { out += `<rect x="${x}" y="${y}" width="90" height="110" rx="6" fill="#a9c6d8" stroke="${PB.wallD}" stroke-width="5"/>`; });
      out += `<rect x="-10" y="700" width="330" height="200" fill="${PB.recess}"/>`;
      out += `<rect x="-10" y="650" width="470" height="54" fill="${PB.slab}" stroke="${PB.wallDD}" stroke-width="5"/><rect x="-10" y="896" width="420" height="40" fill="${PB.slab}" stroke="${PB.wallDD}" stroke-width="5"/>`;
      // はし（右）
      out += `<rect x="520" y="790" width="580" height="56" fill="#c9b79a" stroke="#8f7f66" stroke-width="5"/><rect x="520" y="776" width="580" height="16" fill="#b7a586"/><rect x="800" y="846" width="90" height="${GY - 846}" fill="#c9b79a" stroke="#8f7f66" stroke-width="5"/><rect x="770" y="926" width="150" height="24" fill="#b7a586" stroke="#8f7f66" stroke-width="4"/>`;
      if (rain > 0) {
        let r = '';
        for (let i = 0; i < 90; i++) { const x = rnd(i, 31) * W, sp = 900 + rnd(i, 32) * 300, y = 380 + ((rnd(i, 33) * 900 + t * sp) % 820); r += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 8).toFixed(0)}" y2="${(y + 50).toFixed(0)}" stroke="#eaf3fb" stroke-width="5" stroke-linecap="round"/>`; }
        out += `<clipPath id="nrv"><path d="M 0 380 L ${W} 380 L ${W} 776 L 520 776 L 520 ${GY} L 460 ${GY} L 460 650 L 330 650 L 330 380 Z"/></clipPath><g clip-path="url(#nrv)" opacity="${0.85 * rain}">${r}</g>`;
      }
      const NX = 230, NYN = 896;
      out += nestBack(NX, NYN, 0.4) + pigeon(NX + 4, NYN - 4, 0.36, { sit: true, dir: -1 }) + nestFront(NX, NYN, 0.4);
      out += flyTo(t, c0 + 0.3, 2.2, 700, GY - 20, NX + 120, NYN - 92 * PS, PS, { arc: 60 });
      out += flyTo(t, c0 + 1.6, 2.2, 420, GY - 20, 850, 926 - 92 * PS, PS, { arc: 80 });
      out += tag(330, 760, 330, 470, 'ビルの でっぱりの した', win(t, c0 + 2.6, c1 + 0.2, 0.3), { col: PB.dark, size: 40 });
      out += tag(850, 900, 820, 640, 'はしの した', win(t, c0 + 3.6, c1 + 0.2, 0.3), { col: PB.dark, size: 40 });
      out += tag(330, 800, 330, 470, 'ここは ぬれない', win(t, c1 + 0.8, c2 - 0.2, 0.3), { col: C.blueUi, size: 42 });
      out += tag(860, 890, 820, 640, 'ここも ぬれない', win(t, c1 + 1.3, c2 - 0.2, 0.3), { col: C.blueUi, size: 42 });
      const zO = win(t, c2 - 0.1, c3 - 0.1, 0.35);
      if (zO > 0) {
        const ZX = 700, ZY = 590, ZR = 190;
        let z = `<rect x="140" y="820" width="190" height="96" rx="10" fill="none" stroke="${C.ochre}" stroke-width="6"/><line x1="330" y1="830" x2="${ZX - 170}" y2="${ZY + 90}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/>`;
        z += `<circle cx="${ZX}" cy="${ZY}" r="${ZR + 8}" fill="#fff" filter="url(#shadow)"/><clipPath id="nzv"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><g clip-path="url(#nzv)">` +
          `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="${PB.back}"/><rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="70" fill="${PB.slab}"/>` +
          `<rect x="${ZX - ZR}" y="${ZY + 90}" width="${ZR * 2}" height="${ZR}" fill="${PB.slab}"/>` +
          nestBack(ZX, ZY + 90, 0.85) + pigeon(ZX + 12, ZY + 84, 0.7, { sit: true, dir: -1, head: Math.sin(t * 1.8) * 5 }) + nestFront(ZX, ZY + 90, 0.85) + `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
        out += g(z, { o: zO });
        out += lab(560, 1235, 'えだを くんだ、おさらの かたちの す', zO * prog(t, c2 + 0.4, 0.3), { col: PB.nestD, size: 40 });
      }
      const gO = prog(t, c3 - 0.1, 0.4);
      if (gO > 0) {
        out += g(`<line x1="610" y1="1060" x2="340" y2="900" stroke="${C.ochre}" stroke-width="7" stroke-dasharray="16 14" stroke-linecap="round"/>` + text(440, 900, '？', { size: 80, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"' }), { o: prog(t, c3 + 0.8, 0.4) });
        out += lab(560, 1235, 'じめんからは みえにくい', prog(t, c3 + 1.2, 0.3), { col: PB.dark, size: 44 });
        out += kidShow('B', t, 640, GY + 70, { s: 0.42, start: c3 - 0.1, n: 0, bubble: false, look: [-7, -9], enter: 'pop' });
      }
      return out;
    },
    // 3. 巣の中で1か月ほど育つ。巣を出るころには親と同じ大きさで羽もそっくり。だから公園で見ても赤ちゃんだとわからない
    grow(t) {
      const c0 = cue(0), e0 = cueE(0), c1 = cue(1), c2 = cue(2), F = 940, S = 0.95, NS = 1.0, NX = 300, NY = nestY(F, NS), standY = F - 92 * S;
      let out = '';
      const aO = 1 - prog(t, c2 - 0.4, 0.5);
      if (aO > 0) {
        let a = `<rect width="${W}" height="1920" fill="${PB.back}"/><rect x="0" y="380" width="${W}" height="150" fill="${PB.wall}"/><rect x="0" y="526" width="${W}" height="12" fill="${PB.wallD}"/>`;
        a += `<rect x="0" y="${F}" width="${W}" height="80" fill="${PB.slab}" stroke="${PB.wallDD}" stroke-width="5"/><rect x="0" y="${F + 80}" width="${W}" height="${1920 - F - 80}" fill="${PB.wall}"/>`;
        const gk = prog(t, c0 + 0.5, e0 - c0);
        const o0 = 1 - prog(gk, 0.3, 0.05), o1 = Math.min(prog(gk, 0.3, 0.05), 1 - prog(gk, 0.66, 0.05)), o2 = prog(gk, 0.66, 0.05);
        const yw = walker(t, [[0, NX], [c1 + 0.3, NX], [c1 + 1.5, 560]]), sk = eio(clamp(1 - Math.abs(yw.x - NX) / 190));
        a += nestBack(NX, NY, NS);
        a += squab(NX - 6, NY - 22, lerp(0.8, 1.2, clamp(gk / 0.33)), { stage: 0, dir: 1, t, o: o0 });
        a += squab(NX - 6, NY - 30, lerp(1.0, 1.3, clamp((gk - 0.3) / 0.36)), { stage: 1, dir: 1, t, o: o1 });
        const yb = o2 > 0 ? g(pigeon(yw.x, lerp(standY, NY - 6 * S, sk), lerp(0.86, 1, o2) * S, { young: true, dir: 1, sit: sk > 0.6, step: yw.moving ? t * 11 : null, head: yw.moving ? 4 + Math.sin(t * 11) * 6 : 0 }), { o: o2 }) : '';
        a += (sk > 0.2 ? yb : '') + nestFront(NX, NY, NS) + (sk <= 0.2 ? yb : '');
        a += pigeon(860, standY, S, { dir: -1, head: Math.sin(t * 1.4) * 5 });
        const bO = win(t, c0 + 0.3, c1 - 0.1, 0.3);
        if (bO > 0) {
          const BX0 = 160, BW = 760, BY = 640;
          let b = `<rect x="${BX0 - 30}" y="${BY - 96}" width="${BW + 60}" height="150" rx="30" fill="#fff" filter="url(#shadow)"/>`;
          b += ctext(BX0 + BW / 2, BY - 52, 'すの なかで 1かげつ ほど', { size: 42, w: 900 });
          b += `<rect x="${BX0}" y="${BY - 14}" width="${BW}" height="36" rx="18" fill="${C.line}"/><rect x="${BX0}" y="${BY - 14}" width="${Math.max(36, BW * gk)}" height="36" rx="18" fill="${C.ochre}"/>`;
          b += `<circle cx="${BX0 + Math.max(18, BW * gk - 18)}" cy="${BY + 4}" r="26" fill="#fff" stroke="${C.ochre}" stroke-width="8"/>`;
          a += g(b, { o: bO });
        }
        const sO = prog(t, c1 + 1.8, 0.4);
        if (sO > 0) {
          const topY = standY - 96 * S, x0 = 400, x1 = 1040;
          let m = `<line x1="${x0}" y1="${topY}" x2="${x1}" y2="${topY}" stroke="${C.red}" stroke-width="6" stroke-dasharray="18 14" stroke-linecap="round"/><line x1="${x0}" y1="${F + 6}" x2="${x1}" y2="${F + 6}" stroke="${C.red}" stroke-width="6" stroke-dasharray="18 14" stroke-linecap="round"/>`;
          m += arrow2(720, (topY + F) / 2, 720, topY + 8, C.red, 8) + arrow2(720, (topY + F) / 2, 720, F - 2, C.red, 8);
          a += g(m, { o: sO }) + lab(720, topY - 60, 'おなじ おおきさ', sO, { col: C.red, size: 48 });
          a += lab(540, F + 150, 'すを でる ころの こども', sO, { col: '#5d615c', size: 40 }) + lab(890, F + 150, 'おや', sO, { col: PB.dark, size: 40 });
          a += lab(540, 1235, 'はねも おやと そっくり', prog(t, c1 + 4.4, 0.3), { col: PB.dark, size: 46 });
        }
        out += g(a, { o: aO });
      }
      const pO = prog(t, c2 - 0.4, 0.5);
      if (pO > 0) {
        let b = parkV(t, 'pkg') + flockV(t, { young: 1 });
        [[0, c2 + 1.0], [1, c2 + 1.6], [2, c2 + 2.2], [3, c2 + 2.8]].forEach(([i, st]) => { const [x, y, s] = FL[i]; b += pop(text(0, 0, '？', { size: 90, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), t, st, x, y - 92 * s - 150 * s - 30); });
        b += lab(560, 1240, 'あかちゃんだと わからない', prog(t, fr(2, 0.5), 0.3), { col: PB.dark, size: 48 });
        out += g(b, { o: pO });
      }
      return out;
    },
  },
  outro(t) {
    let out = parkV(0, 'pko') + flockV(0) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'たてものの すきまや はしの した', { size: 54, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'すの なかで そだつ！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('すを みつけても さわらずに そっと はなれてね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
