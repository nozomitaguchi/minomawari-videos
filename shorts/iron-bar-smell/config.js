// てつの におい ショート：縦の画面（1080×1920）用に描いた場面。道具（てつぼう・よこから見た子ども・かお・てのひら・においの線・あせ・てつの つぶ・あぶら・キノコ・ナット・ひふ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, f1 = v => (+v).toFixed(1), cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const roomV = () => `<rect width="${W}" height="1920" fill="${IB.room}"/>`;
// 大きくして見る まる（中の絵は ±340 の ざひょう）
const LX = 540, LY = 860, LR = 320, K = 300 / 320;
const P = (x, y) => [LX + x * K, LY + y * K];
function vLens(id, inner, t, st) {
  const k = prog(t, st, 0.6); if (k <= 0) return '';
  return g(`<defs><clipPath id="${id}"><circle r="${LR}"/></clipPath></defs><circle r="${LR}" fill="#fff7ea"/><g clip-path="url(#${id})">${inner}</g><circle r="${LR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`,
    { x: LX, y: LY, s: K * Math.max(back(k), 0.001), o: Math.min(1, k * 3) });
}

window.SHORT = {
  words: ['鉄棒', '手のにおい', '鉄くさいにおい', '鉄そのもの', '手のあせ', '鉄のつぶ', 'あぶら', 'こわします', 'キノコと金属'],
  capMax: 11,
  override: {
    // 1. 鉄棒でぐるん → 手のにおいをかぐと… → 鉄くさい
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), GY = 1110;
      let out = `<rect width="${W}" height="1920" fill="${IB.sky}"/>${cloud(240, 600, 0.8)}${cloud(860, 540, 0.6)}<rect y="${GY}" width="${W}" height="${1920 - GY}" fill="${IB.ground}"/><rect y="${GY}" width="${W}" height="14" fill="${IB.groundDk}"/>${tree(960, GY + 10, 1.5)}${tree(90, GY + 10, 1.2, '#57a35e')}`;
      const BX = 520, BY = 780;
      out += `<rect x="${BX - 16}" y="${BY}" width="32" height="${GY - BY}" rx="12" fill="${IB.iron}" stroke="${IB.ironDk}" stroke-width="5"/>`;
      const sp0 = c0 + 1.0, spD = Math.max(1.6, cueE(0) - c0 - 1.4), a = eio(prog(t, sp0, spD)) * 360;
      out += g(sideKid(), { x: BX, y: BY, r: a, s: 1.15 });
      out += `<circle cx="${BX}" cy="${BY}" r="22" fill="${IB.ironLt}" stroke="${IB.ironDk}" stroke-width="6"/>`;
      const gr = win(t, sp0 + 0.2, sp0 + spD + 0.4, 0.3);
      out += g(`<path d="M 0 -250 A 250 250 0 0 1 250 0" fill="none" stroke="${C.ochre}" stroke-width="12" stroke-linecap="round" stroke-dasharray="26 20"/><path d="M 250 30 L 222 -16 L 278 -16 Z" fill="${C.ochre}"/>` + text(250, -230, 'ぐるん', { size: 64, w: 900, fill: C.ochre, extra: `stroke="${IB.sky}" stroke-width="14" paint-order="stroke"` }), { x: BX, y: BY, o: gr });
      out += head('てつぼうで ぐるん！', t, c0 + 0.4, c1 - 0.4, C.accent, 50);
      const zk = prog(t, c1 - 0.3, 0.5);
      if (zk > 0) {
        const FX = 400, FY = 820;
        let z = roomV();
        const sn = cueF(1, 0.55), sniff = t >= sn;
        z += g(kidFace(t, { eyes: t >= c2 ? 'closed' : 'open', mouth: t >= c2 ? 'flat' : sniff ? 'o' : 'smile' }), { x: FX, y: FY, s: 1.3 });
        const ha = eio(prog(t, c1 + 0.2, Math.max(1.0, sn - c1 - 0.2)));
        const HX = lerp(900, 770, ha), HY = lerp(1500, 960, ha);
        z += g(palm(1.2), { x: HX, y: HY, r: -18 });
        if (sniff) {
          const so = prog(t, sn, 0.5);
          for (let i = 0; i < 3; i++) { const yy = HY - 60 + i * 46; let d = `M ${HX - 130} ${yy}`; for (let j = 1; j <= 8; j++) d += ` L ${f1(lerp(HX - 130, FX + 30, j / 8))} ${f1(lerp(yy, FY + 46, j / 8) + Math.sin(j * 1.1 + t * 4 + i * 2) * 14 * Math.sin(j / 8 * Math.PI))}`; z += `<path d="${d}" fill="none" stroke="${IB.smell}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(so * 0.85)}"/>`; }
          z += smells(HX + 30, HY - 250, 120, t, so * 0.8);
        }
        z += pop(text(0, 0, 'てつくさい…', { size: 84, w: 900, fill: IB.ironDk, extra: `stroke="${IB.room}" stroke-width="18" paint-order="stroke"` }), t, c2 + 0.3, 540, 1190);
        [[150, 560, 110, -12], [930, 640, 120, 10]].forEach(([x, y, sz, r], i) => {
          z += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${IB.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, cueF(2, 0.6) + i * 0.4, 0.3) });
        });
        out += g(z, { o: zk });
        out += head('ての においを かいで みると…', t, c1 + 0.2, c2 - 0.1, C.blueUi, 46);
        out += head('なんだか てつくさい！', t, c2 + 0.2, 1e9, IB.ironDk, 50);
      }
      return out;
    },
    // 2. じつは、鉄そのものがにおっているのではない
    notmetal(t) {
      const c0 = cue(0);
      let out = roomV();
      out += pop(ironBar(-400, 400, 0, 90), t, 0.2, 540, 1000);
      out += g(ctext(540, 1110, 'てつ', { size: 56, w: 900, fill: IB.ironDk }), { o: prog(t, 0.4, 0.3) });
      const so = prog(t, c0 + 0.4, 0.5), xo = prog(t, cueF(0, 0.45), 0.3);
      out += smells(540, 930, 260, t, so * (1 - xo * 0.6), IB.smell, 4, 150);
      out += g(`<path d="M -150 -150 L 150 150 M 150 -150 L -150 150" stroke="${C.red}" stroke-width="36" stroke-linecap="round"/>`, { x: 540, y: 780, o: xo, s: Math.max(back(xo), 0.001) });
      out += head('じつは…', t, c0 + 0.2, cueF(0, 0.3), C.blueUi, 50);
      out += head('てつ そのものは におわない', t, cueF(0, 0.3) + 0.1, 1e9, C.redUi, 46);
      return out;
    },
    // 3. 手のあせが、鉄を少しずつとかす → 小さな鉄のつぶができる
    sweat(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = roomV();
      out += pop(g(card(420, 330, { fill: '#fff' }) + ironBar(-190, 190, 0, 44) + fist(1.25), { s: 0.5 }), t, 0.2, 150, 620);
      const IY = -80, SY = 120;
      let inner = ironBand(IY) + skinBand(SY, t);
      const grow = eio(prog(t, c0 + 0.5, 1.6));
      SW.forEach((p, i) => {
        const h = (SY - IY + 10) * clamp(grow * 1.2);
        if (h <= 0) return;
        if (i === 0) inner += `<rect x="-340" y="${f1(SY + 12 - h)}" width="680" height="${f1(h + 6)}" fill="${IB.sweat}" opacity="0.9"/><rect x="-340" y="${f1(SY + 8 - h)}" width="680" height="6" fill="${IB.sweatDk}" opacity="${f1(h < SY - IY ? 0.9 : 0)}"/>`;
        const dis = prog(t, cueF(0, 0.5) + i * 0.2, 1.4);
        inner += `<ellipse cx="${p.x}" cy="${IY - 2}" rx="${f1(p.w * 0.8 * dis)}" ry="${f1(16 * dis)}" fill="${IB.sweat}" opacity="0.92"/>`;
        for (let j = 0; j < 4; j++) {
          const k = prog(t, c1 - 0.3 + j * 0.35 + i * 0.15, 1.2); if (k <= 0) continue;
          inner += ion(p.x + (j - 1.5) * p.w * 0.36 + Math.sin(t * 2 + j + i) * 5, lerp(IY, IY + 50 + j * 34, eo(k)) + Math.sin(t * 1.6 + j * 2) * 5, 13 * Math.min(1, k * 2));
        }
      });
      out += vLens('vsw', inner, t, 0.5);
      out += tag(...P(180, -220), 940, 600, 'てつ', prog(t, 1.3, 0.3), { col: IB.ironDk });
      out += tag(...P(200, 240), 900, 1200, 'ての ひふ', prog(t, 1.6, 0.3), { col: '#a8684a' });
      out += tag(...P(-250, 40), 110, 900, 'あせ', prog(t, c0 + 1.6, 0.3), { col: IB.sweatDk });
      out += tag(...P(SW[0].x - 20, IY + 60), 200, 1200, 'てつの つぶ', prog(t, c1 + 0.9, 0.3), { col: IB.ionDk });
      out += head('あせが てつを すこしずつ とかす', t, c0 + 0.4, c1 - 0.1, IB.sweatDk, 44);
      out += head('ちいさな てつの つぶが できる', t, c1 + 0.2, 1e9, IB.ionDk, 44);
      return out;
    },
    // 4. 皮ふにはあぶら → 体のはたらきや日の光で少し変わる → 鉄のつぶがこわす → キノコと金属がまざったようなにおい
    oil(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = roomV();
      out += pop(g(card(300, 330, { fill: '#fff' }) + g(palm(0.62), { y: 30 }), { s: 0.5 }), t, 0.2, 130, 620);
      const SY = 140;
      let inner = skinBand(SY, t);
      const sun = win(t, cueF(1, 0.45), c2 - 0.2, 0.4);
      if (sun > 0) { inner += g(sunDisc(0, 0, 54, 0.2), { x: -170, y: -210, o: sun }); for (let i = 0; i < 4; i++) inner += `<line x1="${-130 + i * 34}" y1="${-150 + i * 8}" x2="${-60 + i * 62}" y2="${20 - i * 8}" stroke="#ffcf4a" stroke-width="9" stroke-linecap="round" stroke-dasharray="20 18" stroke-dashoffset="${f1(-t * 60)}" opacity="${f1(sun * 0.8)}"/>`; }
      const chg = eio(prog(t, cueF(1, 0.5), Math.max(1.0, cueE(1) - cueF(1, 0.5) - 0.3)));
      const hitT = i => cueF(2, 0.45) + i * 0.5;
      OL.forEach((p, i) => {
        const ap = prog(t, c0 + 0.6 + i * 0.3, 0.4); if (ap <= 0) return;
        const brk = prog(t, hitT(i), 0.5);
        if (brk < 1) inner += oilBlob(p.x + (brk > 0 ? Math.sin(t * 50) * 5 : 0), p.y, p.r * Math.min(1, back(ap)) * (1 - brk * 0.5), chg, 1 - brk);
        if (brk > 0) for (let j = 0; j < 3; j++) {
          const rise = prog(t, c3 + 0.2 + j * 0.25 + i * 0.15, 2.6), ang = -Math.PI / 2 + (j - 1) * 0.9;
          const fx = p.x + Math.cos(ang) * 50 * eo(brk) + Math.sin(t * 2 + j + i) * 10 * rise, fy = p.y - 20 + Math.sin(ang) * 40 * eo(brk) - rise * (250 + j * 40);
          inner += `<circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(15 + rise * 5)}" fill="${mix(IB.oil2, IB.smell, clamp(rise * 3))}" stroke="${mix(IB.oil2Dk, '#6a3f99', clamp(rise * 3))}" stroke-width="4" opacity="${f1(1 - clamp((rise - 0.75) * 4))}"/>`;
        }
        const fl = prog(t, hitT(i) - 0.9, 0.9);
        if (fl > 0 && brk < 1) inner += ion(lerp(p.x + 180, p.x + 20, eo(fl)), lerp(-260, p.y - p.r * 0.6, fl * fl), 16, 1 - brk);
      });
      inner += smells(-40, -40, 220, t, prog(t, c3 + 1.2, 0.6) * 0.75, IB.smell, 3, 150);
      out += vLens('vol', inner, t, 0.5);
      const op = P(OL[2].x + 30, OL[2].y - 30);
      out += tag(op[0], op[1], 940, 640, 'あぶら', win(t, c0 + 1.2, cueF(1, 0.5), 0.3), { col: IB.oilDk });
      out += tag(op[0], op[1], 880, 600, 'かわった あぶら', win(t, cueF(1, 0.5) + 0.8, hitT(2), 0.3), { col: IB.oil2Dk, size: 36 });
      out += tag(...P(-230, 250), 170, 1200, 'ての ひふ', win(t, 1.2, c3 + 0.3, 0.3), { col: '#a8684a' });
      out += head('ての ひふには あぶらが ある', t, c0 + 0.3, c1 - 0.1, IB.oilDk, 46);
      out += head('すこし かわった あぶらに なる', t, c1 + 0.3, c2 - 0.1, IB.oil2Dk, 46);
      out += head('てつの つぶが あぶらを こわす', t, c2 + 0.3, c3 - 0.1, IB.ionDk, 46);
      out += head('においの する ものが できる', t, c3 + 0.3, 1e9, '#6a3f99', 46);
      out += pop(g(card(560, 196) + g(mushroom(0.85), { x: -160, y: -22 }) + text(-30, -30, '＋', { size: 56, w: 900 }) + g(nut(0.78), { x: 110, y: -34 }) + smells(210, 0, 70, t, 1, IB.smell, 2, 30) +
        ctext(0, 62, 'キノコと きんぞくの ような におい', { size: 30, w: 900, fill: '#6a3f99' }), { s: 0.95 }), t, c3 + 0.6, 540, 1160);
      return out;
    },
  },
  outro(t) {
    let out = roomV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ての あせと あぶらが', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('てつで かわった におい！', 72, '#6a3f99'), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(palm(0.6), { y: 60 }) + smells(0, -70, 80, t, 1, IB.smell, 3, 34), t, 0.9, 540, 1110);
    return out;
  },
};
})();
