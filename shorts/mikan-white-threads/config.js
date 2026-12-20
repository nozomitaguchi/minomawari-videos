// みかん ショート：縦の画面（1080×1920）用に描いた場面。道具（みかん・むいた みかん・たての 断面・すじ・つぶの ながれ・ふさの 断面）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, DX = -220, DY = 360;   // 本編の 断面（FX, FY）を 画面の まん中へ ずらす
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fr = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const room = () => {
  let s = `<rect width="${W}" height="1920" fill="#f7ead4"/>`;
  s += `<rect x="60" y="420" width="260" height="230" rx="14" fill="#cfe6f3" stroke="#b48a5c" stroke-width="14"/><line x1="190" y1="420" x2="190" y2="650" stroke="#b48a5c" stroke-width="9"/>`;
  for (let i = 0; i < 7; i++) s += `<circle cx="${f1(80 + rnd(i, 61) * 220)}" cy="${f1(445 + rnd(i, 62) * 180)}" r="${f1(5 + rnd(i, 63) * 4)}" fill="#fff" opacity="0.9"/>`;
  s += `<path d="M 0 1000 L ${W} 1000 L ${W} 1920 L 0 1920 Z" fill="#d56d57"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) s += `<circle cx="${f1(60 + c * 160 + (r % 2 ? 80 : 0))}" cy="${1090 + r * 80}" r="16" fill="#f3c7a8" opacity="0.75"/>`;
  s += `<rect x="0" y="930" width="${W}" height="70" fill="#c59058" stroke="#9c6b3a" stroke-width="6"/>`;
  return s;
};

window.SHORT = {
  words: ['みかん', '白いすじ', '水と栄養', 'へた', '管', '維管束', '血管', '3本', '背中', '両わき'],
  capMax: 11,
  override: {
    // 1. こたつでみかんをむいた。房のまわりに白いすじがあみの目のように。何のためにある？
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1;
      let out = room() + mikanWhole(860, 900, 50) + mikanWhole(970, 912, 44);
      const MX = 540, MY = 720, R = 230, RY = R * 0.88;
      const pk = eio(prog(t, c0 + d0 * 0.4, 1.1)), zk = eo(prog(t, c1 + 0.2, 0.8));
      let m = '';
      if (pk > 0) [-78, -40, 0, 40, 78].forEach(a => {
        const L = 190 * pk;
        m += `<g transform="translate(0 ${f1(RY * 0.82)}) rotate(${a})"><path d="M 0 0 Q -70 ${f1(L * 0.45)} 0 ${f1(L)} Q 70 ${f1(L * 0.45)} 0 0 Z" fill="${MK.albedo}" stroke="${MK.peel}" stroke-width="13" stroke-linejoin="round" opacity="${f1(pk)}"/></g>`;
      });
      m += g(mikanPeeled(0, 0, R * 0.93, RY * 0.93, { w: lerp(8, 10, zk) + Math.sin(t * 4) * zk }), { o: pk });
      m += g(mikanWhole(0, 0, R), { o: 1 - pk });
      out += pop(m, t, c0 + 0.1, MX, MY, { s: lerp(1, 1.08, zk) });
      const lk = prog(t, fr(1, 0.25), 0.4);
      out += pointer(760, 470, 640, 600, MK.peelD, lk) + pop(olText(0, 0, 'しろい すじ', { size: 64, sw: 16 }), t, fr(1, 0.25), 760, 440);
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), t, cue(3) + 0.4, 880, 640);
      out += kidShow('S', t, 110, 1250, { s: 0.55, start: cue(2) - 0.9, n: 0, side: 'right', size: 38, look: [8, -3] });
      return out;
    },
    // 2. 水と栄養は枝を通り、へたから実の中へ。へたから実のまんなかへ管。この管のたばが白いすじ「維管束」。人の体でいえば血管
    pipe(t) {
      const c = [0, 1, 2, 3, 4].map(k => cue(k)), d = c.map((x, k) => cueE(k) - x);
      let b = cutaway();
      const tk = eo(prog(t, c[1] + d[1] * 0.25, 1.4));
      b += thread(`M ${FX} 214 L ${FX} ${f1(lerp(214, FY, tk))}`, 18, prog(t, c[1], 0.3));
      const ak = eo(prog(t, c[2] + 0.2, 1.6));
      [-1, 1].forEach(sd => { b += thread(dorsalD(sd), 13, 1, ak); });
      b += flow([[FX, 40], [FX, 214]], t, c[0] + 0.4, [MK.water, MK.food], { v: 150, gap: 70, r: 12 });
      b += flow([[FX, 214], [FX, FY]], t, c[1] + 0.6, [MK.water, MK.food], { v: 170, gap: 76, r: 11 });
      [-1, 1].forEach(sd => { b += flow(DORSAL(sd), t, c[2] + 1.2, [MK.food, MK.water], { v: 190, gap: 110, r: 11, off: sd > 0 ? 55 : 0 }); });
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(b, { x: DX, y: DY });
      const HX = FX + DX, HY = 214 + DY, CY = FY + DY;
      // みずと えいようの つぶ（見本）
      const lgO = win(t, c[0] + 0.6, c[2] - 0.1, 0.3);
      out += g(dot(-250, 0, MK.water, 16) + text(-220, 2, 'みず', { size: 48, w: 900, anchor: 'start', fill: MK.water }) + dot(60, 0, MK.food, 16) + text(90, 2, 'えいよう', { size: 48, w: 900, anchor: 'start', fill: MK.food }), { x: 540, y: 1190, o: lgO });
      out += pointer(330, 440, HX - 30, HY - 4, MK.leafD, prog(t, fr(0, 0.55), 0.3)) + pop(olText(0, 0, 'へた', { size: 54, ol: MK.leafD, sw: 12 }), t, fr(0, 0.55), 290, 440);
      out += pointer(170, 616, HX - 12, CY - 100, C.muted, prog(t, fr(1, 0.4), 0.3) * (1 - prog(t, c[2] - 0.1, 0.3))) + pop(text(0, -30, 'まんなかへ', { size: 44, w: 900 }) + text(0, 26, 'のびる くだ', { size: 44, w: 900 }), t, fr(1, 0.4), 150, 560, { end: c[2] - 0.1 });
      out += pop(badge('いかんそく', { fill: MK.peelD, size: 56, pad: 40 }), t, fr(2, 0.55), 800, 450);
      out += pop(text(0, 0, 'くだの たば ＝ しろい すじ', { size: 48, w: 900, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke"' }), t, c[2] + 0.3, 540, 1190, { end: c[4] - 0.2 });
      const vk = prog(t, c[4] + 0.2, 0.4);
      if (vk > 0) {
        let v = card(620, 250);
        v += `<g transform="translate(-232 6)"><path d="M 0 30 C -60 -10 -44 -62 0 -34 C 44 -62 60 -10 0 30 Z" fill="${C.red}"/><path d="M 34 -6 Q 70 -30 96 -8 M 30 12 Q 66 40 100 30 M 60 -22 Q 74 -48 96 -50" fill="none" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/><path d="M -30 20 Q -40 56 -20 76" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round"/></g>`;
        v += text(80, -70, 'ひとの からだで いえば', { size: 36, w: 700, fill: C.muted }) + text(80, -4, 'けっかん', { size: 70, w: 900, fill: C.red }) + text(80, 68, 'の ような やくめ', { size: 38, w: 900 });
        out += g(v, { x: 540, y: 1120, o: vk, s: lerp(0.94, 1, eo(vk)) });
      }
      out += kidShow('K', t, 950, 1250, { s: 0.55, start: c[3] - 0.9, n: 0, side: 'left', size: 38, end: c[4] + 0.1 });
      return out;
    },
    // 3. 房のひとつひとつに太いすじが3本。房の背中に1本。房と房のさかい目の両わきに2本
    three(t) {
      const c = [0, 1].map(k => cue(k)), d = c.map((x, k) => cueE(k) - x);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const AX = 540, AY = 1110, RW = 580, HA = 24 * Math.PI / 180, sx = RW * Math.sin(HA), sy = RW * Math.cos(HA);
      const wd = `M 0 0 L ${f1(-sx)} ${f1(-sy)} A ${RW} ${RW} 0 0 1 ${f1(sx)} ${f1(-sy)} Z`;
      const sacs = [[-13, 445, 64], [-4, 470, 68], [6, 460, 66], [15, 435, 60], [-9, 310, 58], [2, 330, 62], [11, 305, 54], [-3, 190, 45], [5, 170, 40]].map(([ang, rr, rx]) => `<ellipse cx="0" cy="${-rr}" rx="15" ry="${rx}" fill="${MK.sac}" opacity="0.9" transform="rotate(${ang})"/>`).join('');
      const wk = prog(t, 0.3, 0.5);
      [-50, 50].forEach(rot => { out += g(`<path d="${wd}" fill="${MK.seg}" stroke="${MK.thread}" stroke-width="8" stroke-linejoin="round"/>`, { x: AX, y: AY, r: rot, o: 0.3 * wk }); });
      out += g(`<path d="${wd}" fill="${MK.seg}" stroke="${MK.thread}" stroke-width="8" stroke-linejoin="round"/>${sacs}<path d="${wd}" fill="none" stroke="${MK.segD}" stroke-width="6" stroke-linejoin="round"/>`, { x: AX, y: AY, o: wk, s: lerp(0.9, 1, eo(wk)) });
      out += lab(540, 450, 'ふさを よこに きると…', win(t, 0.3, fr(0, 0.4), 0.3), { col: MK.peelD, size: 44 });
      const B3 = [[AX, AY - RW - 2, 28], [AX - 360 * Math.sin(HA) - 10, AY - 360 * Math.cos(HA), 23], [AX + 360 * Math.sin(HA) + 10, AY - 360 * Math.cos(HA), 23]];
      const NP = [[0, -64], [-64, -30], [64, -30]];
      B3.forEach(([x, y, r], i) => {
        const st = fr(0, 0.4) + i * 0.5, pulse = 1 + 0.25 * Math.sin(Math.PI * prog(t, st, 0.5));
        out += pop(`<circle r="${r}" fill="${MK.thread}" stroke="${MK.threadL}" stroke-width="7"/>`, t, st - 0.2, x, y, { s: pulse });
        out += pop(`<circle r="32" fill="${C.ochre}"/>` + text(0, 3, i + 1, { size: 42, w: 900, fill: '#fff' }), t, st, x + NP[i][0], y + NP[i][1], { end: c[1] + 0.1 });
      });
      out += pop(badge('ふとい すじが 3ぼん', { fill: MK.peelD, size: 48 }), t, fr(0, 0.4), 540, 450, { end: c[1] + 0.1 });
      const l1 = c[1] + 0.2, l2 = fr(1, 0.42);
      out += pointer(760, 470, B3[0][0] + 26, B3[0][1] - 4, C.muted, prog(t, l1, 0.3)) + pop(text(0, 0, 'せなかに 1ぽん', { size: 50, w: 900, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke"' }), t, l1, 790, 440);
      out += pointer(900, 680, B3[2][0] + 22, B3[2][1], C.muted, prog(t, l2, 0.3)) + pop(text(0, 0, 'わきに 1ぽん', { size: 46, w: 900, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke"' }), t, l2, 900, 650);
      out += pointer(180, 680, B3[1][0] - 22, B3[1][1], C.muted, prog(t, l2 + 0.4, 0.3)) + pop(text(0, 0, 'わきに 1ぽん', { size: 46, w: 900, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke"' }), t, l2 + 0.4, 180, 650);
      return out;
    },
  },
  outro(t) {
    let out = room() + g(mikanPeeled(0, 0, 214, 188), { x: 540, y: 760 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'しろい すじは', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'みずと えいようの', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 750, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(text(0, 0, 'とおりみち！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 870, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(badge('むく まえに、てを あらってね', { fill: C.red, size: 34 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
