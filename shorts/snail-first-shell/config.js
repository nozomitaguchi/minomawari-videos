// カタツムリ ショート：縦の画面（1080×1920）用に描いた場面。道具（カタツムリ・から・たまご・葉っぱ・しずく）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const fr = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const LY = 980;   // 葉っぱの 上の 線
const yard = (t, id) => {
  let b = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SN.sky}"/><stop offset="1" stop-color="${SN.sky2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  ['#f08a7a', '#f6c35a', '#8fd08a', '#7fb6ea'].forEach((c, i) => { b += `<path d="M ${520 + i * 26} 900 A ${420 - i * 26} ${420 - i * 26} 0 0 1 ${1360 - i * 26} 900" fill="none" stroke="${c}" stroke-width="24" opacity="0.35"/>`; });
  b += cloud(240, 470, 0.6, '#fff', 0.9);
  b += `<rect x="0" y="${LY + 40}" width="${W}" height="${1920 - LY - 40}" fill="#9ed694"/>`;
  b += `<ellipse cx="540" cy="${LY + 120}" rx="640" ry="120" fill="${SN.leaf}" stroke="${SN.leafD}" stroke-width="8"/><path d="M -60 ${LY + 120} Q 540 ${LY + 70} 1140 ${LY + 100}" fill="none" stroke="${SN.leafD}" stroke-width="6" opacity="0.6"/>`;
  b += dew(160, LY + 60, 16) + dew(930, LY + 50, 14);
  return b;
};

window.SHORT = {
  words: ['カタツムリ', '赤ちゃん', '殻', '卵の中', 'すきとおった', 'まく', '口のふち', '外へ外へ', 'いちばん古い'],
  capMax: 11,
  override: {
    // 1. 雨上がりの葉っぱの上にカタツムリ。小さな赤ちゃんにもちゃんと殻がある。最初の殻はどこで見つけた？
    hook(t) {
      let out = yard(t, 'hkg');
      const ax = 700 + t * 6, bx = 330 + t * 4;
      out += snail(ax, LY + 6, 0.85, { t, lip: 1 }) + snail(bx, LY + 6, 0.3, { t: t + 1, turns: 1.6 });
      out += lab(700, 640, 'カタツムリ', win(t, cue(0) + 1.4, cue(1) - 0.2, 0.3), { col: SN.shellD, size: 48 });
      const zO = prog(t, cue(1) + 0.4, 0.35);
      if (zO > 0) {
        const ZX = 420, ZY = 610, ZR = 180, by = LY + 6;
        let z = `<line x1="${bx - 50}" y1="${by - 95}" x2="${ZX - 130}" y2="${ZY + 120}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/><line x1="${bx + 60}" y1="${by - 95}" x2="${ZX + 130}" y2="${ZY + 120}" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12"/>`;
        z += `<rect x="${bx - 72}" y="${by - 100}" width="144" height="108" rx="14" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
        z += `<circle cx="${ZX}" cy="${ZY}" r="${ZR + 8}" fill="#fff" filter="url(#shadow)"/><clipPath id="hkz2"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><g clip-path="url(#hkz2)"><rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#e6f5f0"/><rect x="${ZX - ZR}" y="${ZY + 100}" width="${ZR * 2}" height="100" fill="${SN.leaf}"/>` +
          snail(ZX - 10, ZY + 106, 0.85, { t: t + 1, turns: 1.6 }) + `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
        out += g(z, { o: zO });
        out += lab(560, 1190, 'あかちゃんにも から', zO * prog(t, cue(1) + 1.6, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: SN.babyD, size: 46 });
      }
      out += pop(text(0, 0, '？', { size: 200, w: 900, fill: '#fff', extra: `stroke="${SN.shellD}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.4, 820, 560);
      out += lab(560, 1190, 'さいしょの からは どこで？', prog(t, cue(3) + 0.3, 0.3), { col: SN.shellD, size: 46 });
      out += kidShow('B', t, 960, 1250, { s: 0.55, start: 0.3, n: 0, side: 'left', size: 38, look: [-8, -3] });
      return out;
    },
    // 2. 殻づくりは卵の中にいるうちにはじまる。生まれるときにはもう小さな殻。すきとおったうすい殻をせおって出てくる
    inside(t) {
      const GY = 1050, EX = 420, EY = 720, ER = 240;
      const c0 = cue(0), c2 = cue(2), e1 = cueE(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/><rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${SN.soil}"/><rect x="0" y="${GY}" width="${W}" height="12" fill="${SN.soilD}" opacity="0.5"/>`;
      const k = prog(t, c0 + 0.3, e1 - c0 - 0.6), k2 = clamp((k - 0.12) / 0.88);
      const hat = prog(t, c2 + 0.4, 0.5), go = eio(prog(t, c2 + 0.9, 3.0));
      let eg = `<circle cx="${EX}" cy="${EY}" r="${ER}" fill="${SN.egg}" stroke="${SN.eggD}" stroke-width="12"/><circle cx="${EX}" cy="${EY}" r="${ER - 30}" fill="#fffdf6" opacity="0.8"/>`;
      if (hat > 0) {
        const P = [[0.86, -0.56], [0.7, -0.4], [0.82, -0.22], [0.66, -0.06], [0.8, 0.1], [0.64, 0.26], [0.8, 0.44]];
        const pts = [...P, [1.3, 0.5], [1.3, -0.62]].map(([a, b]) => `${EX + a * ER} ${EY + b * ER}`).join(' L ');
        eg += g(`<path d="M ${pts} Z" fill="${C.paper}"/><path d="M ${P.map(([a, b]) => `${EX + a * ER} ${EY + b * ER}`).join(' L ')}" fill="none" stroke="${SN.eggD}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`, { o: hat });
      }
      out += eg;
      out += lab(540, 450, 'たまごの なか', win(t, c0 + 0.3, cue(1) - 0.2, 0.3), { col: SN.soilD, size: 46 });
      const sc = lerp(0.42, 0.82, eo(k)) * lerp(1, 0.9, go), bx = lerp(EX - 10, 830, go), by = lerp(EY + 130, GY + 4, clamp(go * 2.2));
      out += snail(bx, by, sc, { t, baby: true, turns: lerp(1.0, 1.3, k2), sr: k2 <= 0 ? 0.001 : lerp(0.14, 1, eo(k2)), stalk: clamp((k - 0.3) / 0.5), happy: go > 0.9 });
      const shx = bx - 20 * sc, shy = by - 150 * sc;
      out += lab(540, 1190, 'からが できはじめる', win(t, fr(0, 0.45), cue(1) - 0.1, 0.3), { col: SN.babyD, size: 46 });
      out += tag(shx + 30, shy - 20, 780, 450, 'もう ちいさな から', win(t, cue(1) + 0.6, c2 - 0.1, 0.3), { col: SN.babyD, size: 46 });
      out += tag(shx, shy - 40, 700, 450, 'すきとおった、うすい から', prog(t, c2 + 3.6, 0.3), { col: SN.babyD, size: 44 });
      out += kidShow('S', t, 110, 1250, { s: 0.55, start: cue(3) - 0.9, n: 0, side: 'right', size: 38, look: [8, -3] });
      return out;
    },
    // 3. まくが口のふちに新しい殻を足す。足すのはいつも口のふち。うずは外へ外へ。だから、まん中がいちばん古い殻
    grow(t) {
      const c0 = cue(0), e0 = cueE(0), c1 = cue(1), e1 = cueE(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const SX = 540, SY = 710, unit = 240 / Math.pow(SPW, 3.4), DT = 0.15;
      const stair = (u, n) => { const uu = clamp(u, 0, n); return (Math.floor(uu) + eio(clamp((uu - Math.floor(uu)) * 2))) * DT; };
      const n1 = 4, n2 = 10, u1 = (t - c0 - 2.0) / ((e0 - c0 - 2.0) / n1), u2 = (t - c1 - 0.3) / ((e1 - c1 - 0.6) / n2);
      const turns = 1.3 + stair(u1, n1) + stair(u2, n2), thEnd = turns * TAU, phiAp = 0.9 + (turns - 1.3) * TAU;
      const pulse = Math.max(u1 > 0 && u1 < n1 ? 1 - ((u1 % 1) * 2) : 0, u2 > 0 && u2 < n2 ? 1 - ((u2 % 1) * 2) : 0);
      let b = shell(SX, SY, unit, thEnd, { phiAp, mantle: 1, fresh: turns > 1.31 ? DT * TAU : 0, line: 6 });
      const [ox, oy] = spPt(SX, SY, unit, thEnd, phiAp - thEnd), R = spR(unit, thEnd), ux = Math.cos(phiAp), uy = Math.sin(phiAp);
      if (pulse > 0) b += sparkle(ox - ux * R * 0.2, oy - uy * R * 0.2, 30 * pulse + 8, pulse, '#fff7c9');
      out += pop(b, t, 0.1, 0, 0, { d: 0.01 });
      const mx = ox - ux * R * 0.3 - uy * 10, my = oy - uy * R * 0.3 + ux * 10;
      out += tag(mx, my, 540, 425, 'からを つくる まく', win(t, c0 + 0.6, c1 - 0.2, 0.3), { col: SN.mantle, size: 46 });
      out += tag(ox, oy, 540, 425, 'くちの ふちに たす', win(t, c1 + 0.4, c2 - 0.2, 0.3), { col: SN.shellD, size: 46 });
      const chO = 1 - prog(t, c2 - 0.2, 0.3);
      out += g(chipsRow([['もも色：たまごの なかで できた から', SN.babyD]], t, 540, 1160, { start: c0 + 0.3, size: 34 }) + chipsRow([['ちゃいろ：あとから たした から', SN.shellD]], t, 540, 1226, { start: c0 + 3.0, size: 34 }), { o: chO });
      const mO = prog(t, c2 + 1.0, 0.4);
      if (mO > 0) {
        const rb = spR(unit, TB) * 1.06;
        out += `<circle cx="${SX}" cy="${SY}" r="${rb + Math.sin(t * 5) * 5}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="20 14" opacity="${mO}"/>`;
        out += tag(SX + rb * 0.7, SY - rb * 0.7, 540, 425, 'まんなかが いちばん ふるい', mO, { col: C.red, size: 46 });
      }
      out += kidShow('B', t, 960, 1250, { s: 0.5, start: cue(3) - 0.9, n: 0, side: 'left', size: 36, look: [-8, -3] });
      return out;
    },
  },
  outro(t) {
    let out = yard(0, 'otg') + snail(560, LY + 6, 1.1, { lip: 1 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'たまごの なかで つくって', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'せおって うまれる！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('さわったら よく てを あらってね', { fill: C.red, size: 34 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
