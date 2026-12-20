// うんちの いろ ショート：縦の画面（1080×1920）用に描いた場面。道具（たべもの・うんち・赤いつぶ・色の つぶ・肝臓・胆汁の しずく・腸の 細菌）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
const lab2 = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
const head = (str, t, st, en, col) => pop(badge(str, { fill: col, size: 40 }), t, st, 540, 450, { end: en });
const polyAtV = (P, k) => {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const s = clamp(k) * L[L.length - 1]; let i = 1; while (i < P.length - 1 && L[i] < s) i++;
  const u = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)];
};

window.SHORT = {
  words: ['うんち', '茶色', '赤いつぶ', '古くなる', 'こわされ', '黄色', '肝臓', '胆汁', '小腸', '細菌', 'べつのもの'],
  capMax: 11,
  override: {
    // 1. にんじんは オレンジ、ほうれんそうは 緑。いろいろな色のものを食べても、うんちは だいたい茶色。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${PC.room}"/><rect y="1180" width="${W}" height="740" fill="${PC.floor}"/>`;
      out += `<rect x="60" y="740" width="960" height="34" rx="14" fill="#c9a77c"/><ellipse cx="540" cy="732" rx="420" ry="18" fill="#fff" stroke="#d9cfba" stroke-width="4"/>`;
      const lE = cueE(1) + 0.2;
      out += pop(carrot(1.4), t, c0 + 0.1, 290, 630) + pop(badge('オレンジ', { fill: '#d06f18', size: 40 }), t, c0 + 0.6, 290, 460, { end: lE });
      out += pop(spinach(1.35), t, at(0, 0.5), 760, 622) + pop(badge('みどり', { fill: '#2f8a3e', size: 40 }), t, at(0, 0.5) + 0.5, 760, 460, { end: lE });
      out += pop(tomato(0.9), t, c1 + 0.2, 520, 680) + pop(riceBowl(0.85), t, c1 + 0.5, 960, 690) + pop(tomato(0.65), t, c1 + 0.35, 110, 700);
      const pS = at(1, 0.5), PX = 400, PY = 990;
      out += g(arrow2(500, 800, 440, 880, C.ochre, 16), { o: prog(t, pS - 0.5, 0.3) });
      out += pop(poopPic(1.7), t, pS, PX, PY);
      out += pop(badge('だいたい ちゃいろ', { fill: PC.poopDk, size: 42 }), t, pS + 0.7, PX, 1170);
      out += kidShow('S', t, 920, 1250, { s: 0.6, start: cue(2) - 0.6, n: 0, side: 'left', size: 34 });
      const qO = prog(t, cue(3) + 0.4, 0.3);
      out += `<circle cx="${PX}" cy="${PY}" r="${130 + 5 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 14" opacity="${qO}"/>`;
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: `stroke="${PC.room}" stroke-width="16" paint-order="stroke"` }), t, cue(3) + 0.8, 640, 920);
      return out;
    },
    // 2. はじまりは 血の中の 赤いつぶ。古くなると こわされる。赤い色のもとは 黄色っぽいものに 変わる
    red(t) {
      const c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        let a = `<rect x="0" y="560" width="${W}" height="420" fill="#fbdcd6"/><rect x="0" y="546" width="${W}" height="26" fill="${PC.cellDk}"/><rect x="0" y="968" width="${W}" height="26" fill="${PC.cellDk}"/>`;
        for (let i = 0; i < 9; i++) { const x = ((i * 171 + t * 150) % 1383) - 150, y = 770 + (rnd(i, 2) - 0.5) * 260 + Math.sin(t * 2 + i) * 8; a += redCell(x, y, 0.55 + rnd(i, 4) * 0.14, rnd(i, 5) * 40 - 20 + Math.sin(t * 1.5 + i) * 10); }
        a += g(ctext(540, 1060, 'ちの なかの あかい つぶ', { size: 44, w: 900, fill: PC.cellDk }), { o: prog(t, cue(0) + 0.6, 0.4) });
        out += g(a, { o: aO });
      }
      const bO = prog(t, c1 - 0.3, 0.4);
      if (bO > 0) {
        const CX = 540, CY = 700, R = 170, TX = 540, TY = 1060;
        const old = prog(t, c1 + 0.2, 1.2), bS = at(1, 0.6), brk = prog(t, bS, 0.9);
        const col = mix(PC.cell, PC.cellOld, old), dk = mix(PC.cellDk, PC.cellOldDk, old);
        let b = '';
        if (brk <= 0) { const wob = old > 0 ? 1 + 0.015 * Math.sin(t * 9) * old : 1; b += `<g transform="translate(${CX} ${CY}) scale(${wob} ${2 - wob})"><circle r="${R}" fill="${col}" stroke="${dk}" stroke-width="12"/><circle r="${R * 0.52}" fill="${dk}" opacity="0.25"/></g>`; }
        else for (let k = 0; k < 6; k++) {
          const a0 = k * Math.PI / 3, a1 = a0 + Math.PI / 3, am = (a0 + a1) / 2, d = eo(brk) * 54;
          b += `<path transform="translate(${CX + Math.cos(am) * d} ${CY + Math.sin(am) * d}) rotate(${brk * 14 * (k % 2 ? 1 : -1)})" d="M 0 0 L ${Math.cos(a0) * R} ${Math.sin(a0) * R} A ${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z" fill="${col}" stroke="${dk}" stroke-width="8" opacity="${1 - 0.6 * brk}"/>`;
        }
        const ND = 14;
        for (let i = 0; i < ND; i++) {
          const a = i * 2.4 + rnd(i, 1) * 0.6, rr = (0.25 + 0.6 * Math.sqrt((i + 0.5) / ND)) * R * (1 + 0.25 * eo(brk));
          const x0 = CX + Math.cos(a) * rr + Math.sin(t * 1.6 + i) * 5, y0 = CY + Math.sin(a) * rr + Math.cos(t * 1.9 + i * 2) * 5;
          const b2 = i * 2.4 + 1, q = 30 + 70 * Math.sqrt((i + 0.5) / ND);
          const x1 = TX + Math.cos(b2) * q * 1.6, y1 = TY + Math.sin(b2) * q * 0.7;
          const m = eio(prog(t, c2 + 0.2 + i * 0.08, 1.3)), yk = prog(t, c2 + 0.9 + i * 0.08, 0.9);
          b += dot(lerp(x0, x1, m), lerp(y0, y1, m), 18, mix(PC.heme, PC.bili, yk));
        }
        b += pop(badge('きいろい もと', { fill: PC.biliDk, size: 44 }), t, c2 + 2.0, 540, 1200);
        b += g(text(840, 560, 'あかい いろの もと', { size: 30, w: 900, fill: PC.heme }), { o: win2(t, c1 + 0.3, c2 + 0.4) });
        out += g(b, { o: bO });
      }
      out += head('ちの なかの あかい つぶ', t, cue(0) + 0.2, c1 - 0.1, PC.cellDk) + head('ふるく なると、こわされる', t, c1 + 0.2, c2 - 0.1, PC.cellOldDk) + head('あかい いろの もとが きいろく', t, c2 + 0.2, 1e9, PC.biliDk);
      out += kidShow('B', t, 950, 1250, { s: 0.5, start: cue(3) - 0.6, n: 0, side: 'left', size: 32 });
      return out;
    },
    // 3. 黄色いもとは、肝臓がつくる 胆汁という液に まざる。胆汁と いっしょに 小腸へ
    bile(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const LX = 540, LY = 600, TY = 1080, TX0 = 60, TX1 = 1020, DX = 540;
      const flow = prog(t, c1 + 0.2, 1.0), pool = prog(t, at(0, 0.42), 0.7);
      let p = `<line x1="${TX0}" y1="${TY}" x2="${TX1}" y2="${TY}" stroke="${PC.tubeDk}" stroke-width="112"/><line x1="${TX0}" y1="${TY}" x2="${TX1}" y2="${TY}" stroke="${PC.inside}" stroke-width="88"/>`;
      p += `<line x1="${DX}" y1="${LY + 40}" x2="${DX}" y2="${TY - 40}" stroke="${PC.bileDk}" stroke-width="40"/><line x1="${DX}" y1="${LY + 40}" x2="${DX}" y2="${TY - 30}" stroke="${PC.inside}" stroke-width="24"/>`;
      if (flow > 0) {
        p += `<line x1="${DX}" y1="${LY + 40}" x2="${DX}" y2="${lerp(LY + 40, TY - 10, flow)}" stroke="${PC.bile}" stroke-width="24"/>`;
        const sp = prog(t, c1 + 1.2, 3.0);
        if (sp > 0) p += `<rect x="${DX - 40}" y="${TY - 34}" width="${40 + lerp(0, TX1 - DX - 20, sp)}" height="68" rx="34" fill="${PC.bile}" opacity="0.55"/>`;
      }
      out += p + g(liverPic(0.95), { x: LX, y: LY });
      const PX = LX + 24, PY = LY + 4;
      if (pool > 0) out += `<ellipse cx="${PX}" cy="${PY}" rx="${120 * pool}" ry="${44 * pool}" fill="${PC.bile}" stroke="${PC.bileDk}" stroke-width="5" opacity="${pool}"/>`;
      const FP = [[PX, PY], [DX, LY + 60], [DX, TY - 10], [DX + 60, TY], [TX1 - 40, TY]];
      for (let i = 0; i < 7; i++) {
        const k = eio(prog(t, c0 + 0.4 + i * 0.28, 1.5)), a = i * 0.9 + t * 0.7;
        const hx = PX + Math.cos(a) * 80, hy = PY + Math.sin(a) * 22;
        let x = lerp(80 + i * 20, hx, k), y = lerp(440 + i * 10, hy, k) - Math.sin(k * Math.PI) * 30, o = prog(t, c0 + 0.4 + i * 0.28, 0.2);
        const f = prog(t, c1 + 0.4 + i * 0.38, 3.0);
        if (f > 0) { const [fx, fy] = polyAtV(FP, f); x = lerp(hx, fx, clamp(f * 12)); y = lerp(hy, fy, clamp(f * 12)); }
        out += dot(x, y, 16, PC.bili, o);
      }
      out += tag(LX - 150, LY + 40, 200, 830, 'かんぞう', prog(t, c0 + 0.4, 0.3), { col: PC.liverDk, size: 40 });
      out += tag(PX + 80, PY + 24, 860, 830, 'たんじゅう', prog(t, at(0, 0.5), 0.3), { col: PC.bileDk, size: 40 });
      out += tag(860, TY + 30, 860, 1210, 'しょうちょう', prog(t, c1 + 1.2, 0.3), { col: PC.tubeDk, size: 40 });
      out += head('きいろい もとは、たんじゅうに まざる', t, c0 + 0.3, c1 - 0.1, PC.bileDk) + head('たんじゅうと いっしょに、しょうちょうへ', t, c1 + 0.2, 1e9, PC.tubeDk);
      return out;
    },
    // 4. 腸の中には 小さな細菌。細菌が 黄色いもとを べつのものに 変える。残りは もっと茶色いものに 変わって、うんちを 茶色くする
    germ(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const X0 = -40, X1 = 1120, CY = 760, H = 130, n = 6, bw = (X1 - X0) / n;
      let top = `M ${X0} ${CY - H}`, bot = `M ${X0} ${CY + H}`, fillB = '';
      for (let i = 0; i < n; i++) { top += ` Q ${X0 + (i + 0.5) * bw} ${CY - H - 40} ${X0 + (i + 1) * bw} ${CY - H}`; bot += ` Q ${X0 + (i + 0.5) * bw} ${CY + H + 40} ${X0 + (i + 1) * bw} ${CY + H}`; fillB += `<ellipse cx="${X0 + (i + 0.5) * bw}" cy="${CY}" rx="${bw / 2}" ry="${H + 36}" fill="${PC.inside}"/>`; }
      out += `<rect x="${X0}" y="${CY - H}" width="${X1 - X0}" height="${H * 2}" fill="${PC.inside}"/>` + fillB + `<path d="${top}" fill="none" stroke="${PC.largeDk}" stroke-width="16" stroke-linecap="round"/><path d="${bot}" fill="none" stroke="${PC.largeDk}" stroke-width="16" stroke-linecap="round"/>`;
      for (let i = 0; i < 9; i++) {
        const x = 330 + (i % 3) * 150 + rnd(i, 7) * 40, y = CY - 70 + Math.floor(i / 3) * 70 + (rnd(i, 8) - 0.5) * 16;
        out += pop(bug(0, 0, 0.6 + rnd(i, 9) * 0.12, t, PC.bug[i % 3], i), t, c0 + 0.5 + i * 0.13, x, y);
      }
      const sO = prog(t, c1 - 0.2, 0.5), NS = 12;
      if (sO > 0) for (let i = 0; i < NS; i++) {
        const p = (t * 0.1 + i / NS) % 1, x = lerp(-30, 1110, p), y = CY + (rnd(i, 3) - 0.5) * 150 + Math.sin(t * 2 + i) * 8;
        let col = mix(PC.bili, PC.uro, clamp((x - 320) / 300));
        if (x > 700 && t > c2) col = mix(PC.uro, PC.poop, clamp((x - 700) / 200) * prog(t, c2, 0.6));
        out += dot(x, y, 16, col, sO);
      }
      out += tag(140, CY - 40, 200, 560, 'きいろい もと', prog(t, c1 + 0.5, 0.3), { col: PC.biliDk, size: 36 });
      out += tag(640, CY - 60, 640, 560, 'べつの もの', prog(t, at(1, 0.6), 0.3), { col: PC.uroDk, size: 36 });
      out += lab2(540, 990, 'めに みえないほど ちいさい さいきん', win2(t, c0 + 1.4, c1), { col: PC.bugInk, size: 34 });
      const lS = c2 + 0.4, lk = prog(t, lS + 0.8, 2.4);
      out += pop(poopPic(1.3, { col: mix('#d9cdb6', PC.poop, lk), lt: mix('#ece4d2', PC.poopLt, lk) }), t, lS, 540, 1090);
      out += pop(badge('うんちの ちゃいろ', { fill: PC.poopDk, size: 40 }), t, lS + 2.0, 540, 1225);
      out += head('ちょうの なかに すむ、ちいさな さいきん', t, c0 + 0.3, c1 - 0.1, PC.bugInk) + head('さいきんが、きいろい もとを べつの ものに', t, c1 + 0.2, c2 - 0.1, PC.bugInk) + head('のこりは、もっと ちゃいろい ものに', t, c2 + 0.2, 1e9, PC.poopDk);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${PC.room}"/>` + g(poopPic(1.9), { x: 540, y: 1000 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ふるい ちの いろの もとを', { size: 58, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'さいきんが ちゃいろに！', { size: 76, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('うんちは みるだけ。さわらないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
