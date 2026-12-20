// うんち ショート：縦の画面（1080×1920）用に描いた場面。道具（おにぎり・トイレ・うんち・体の管の絵・胃・小腸の突起・大腸）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bigQ = (x, y, size = 200) => text(x, y, '？', { size, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['長い管', 'どろどろ', '小腸', 'いちばん長い', '栄養', '大腸', '水', 'かたまって', 'うんち'],
  capMax: 11,
  override: {
    // 1. ごはんを もぐもぐ、ごっくん → やがて うんちに → おなかの中で何が？
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${DG.room}"/><rect y="1150" width="${W}" height="770" fill="${DG.floor}"/>`;
      out += `<rect x="620" y="430" width="360" height="270" rx="16" fill="#cfe6f2" stroke="#fff" stroke-width="16"/><line x1="800" y1="430" x2="800" y2="700" stroke="#fff" stroke-width="12"/><line x1="620" y1="565" x2="980" y2="565" stroke="#fff" stroke-width="12"/>` + cloud(720, 510, 0.32) + cloud(890, 640, 0.25);
      // テーブルと おにぎり（右）
      const tO = 1 - prog(t, c2 - 0.2, 0.4);
      if (tO > 0) {
        let tb = `<rect x="600" y="1000" width="440" height="30" rx="12" fill="#c9a77c"/><rect x="640" y="1030" width="28" height="140" fill="#b8946a"/><rect x="970" y="1030" width="28" height="140" fill="#b8946a"/><ellipse cx="820" cy="994" rx="190" ry="16" fill="#fff" stroke="#d9cfba" stroke-width="4"/>`;
        out += g(tb, { o: tO });
      }
      const KX = 330, KY = 1240, KS = 1.15, MX = KX, MY = KY - 258 * KS;
      const chew = win(t, c0 + 0.8, c0 + 3.4, 0.2);
      for (let i = 0; i < 3; i++) {
        const st = c0 + 0.1 + i * 1.0, k = prog(t, st, 0.8), hx = 720 + i * 100;
        if (k <= 0) out += g(onigiri(1.1), { x: hx, y: 935, o: tO });
        else if (k < 1) out += g(onigiri(1.1 * (1 - 0.75 * Math.pow(k, 3))), { x: lerp(hx, MX, eio(k)), y: lerp(935, MY, eio(k)) - Math.sin(k * Math.PI) * 220, o: 1 - prog(k, 0.9, 0.1) });
      }
      out += kidShow('B', t, KX, KY, { s: KS, start: -1, n: 0, side: 'right', size: 50, mouth: chew > 0.5 && Math.sin(t * 14) > 0 ? 'open' : null, eyes: chew > 0.5 ? 'smile' : null });
      out += g(text(0, 0, 'もぐもぐ', { size: 64, w: 900, fill: C.ochre }), { x: 300 + Math.sin(t * 14) * 4, y: 560, o: win(t, c0 + 0.9, c0 + 2.4, 0.2), r: -6 });
      out += g(text(0, 0, 'ごっくん', { size: 64, w: 900, fill: C.redUi }), { x: 300, y: 560, o: win(t, c0 + 2.5, cueE(0) + 0.15, 0.2), r: -6 });
      // やがて、トイレで うんちに
      const eO = c3 + 0.2;
      out += pop(toiletIcon(1.5), t, c2 + 0.6, 820, 1080, { end: eO });
      out += pop(badge('やがて…', { fill: C.ochre, size: 46 }), t, c2 + 0.2, 540, 470, { end: eO });
      out += pop(poopIcon(1.3), t, c2 + 1.6, 820, 800, { end: eO });
      if (t > c2 + 1.8 && t < eO) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + t * 0.8; out += `<circle cx="${820 + Math.cos(a) * 120}" cy="${804 + Math.sin(a) * 96}" r="${6 + 3 * Math.sin(t * 5 + i)}" fill="${C.yellow}" opacity="${prog(t, c2 + 1.8, 0.3)}"/>`; }
      // おなかの中で、何が？
      const bO = prog(t, c3 + 0.3, 0.3), by = KY - 150 * KS;
      out += `<circle cx="${KX}" cy="${by}" r="${96 + 6 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="18 14" opacity="${bO}"/>`;
      out += pop(bigQ(0, 0), t, c3 + 0.8, 760, 900);
      return out;
    },
    // 2. 口から おしりまでは、1本の長い管
    tube(t) {
      const c0 = cue(0), B = { x: 540, y: 905, s: 0.9 }, D = sceneDur(NOW.i);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const rv = prog(t, c0 + 0.3, cueE(0) - c0 - 0.3);
      const mk = t > cueE(0) - 0.6 ? prog(t, cueE(0) - 0.6, D - cueE(0)) * 0.4 : null;
      out += mapAt(t, { reveal: rv, mark: mk }, B);
      const lab = [[0, -262, 170, 590, 'くち', 0.0, C.ink], [2, -186, 910, 640, 'しょくどう', TR.kE * 0.6, DG.tubeDk], [112, -70, 920, 780, 'い', TR.kS * 0.8, DG.tubeDk], [-140, 130, 150, 880, 'だいちょう', TR.kM + 0.12, DG.largeDk], [40, 168, 910, 1000, 'しょうちょう', TR.kS + 0.2, DG.tubeDk], [0, 386, 200, 1160, 'おしり', 0.995, C.ink]];
      lab.forEach(([lx, ly, bx, by, str, k, col]) => { const [x, y] = bmAt(lx, ly, B); out += tag(x, y, bx, by, str, rv >= k ? prog(t, c0 + 0.3 + k * (cueE(0) - c0 - 0.3), 0.3) : 0, { col, size: 36 }); });
      out += head('くちから おしりまで、1ぽんの ながい くだ', t, c0 + 1.0, 1e9, C.ink, 38);
      return out;
    },
    // 3. ごっくん → 食道 → 胃。胃液と胃の動きで どろどろに
    stomach(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const SX = 580, SY = 900, SS = 1.15;
      const bol = prog(t, c0 + 0.5, 2.4);
      out += g(stomachPic(t, { level: 0.22 + 0.42 * prog(t, c1 + 0.4, 2.6), mush: prog(t, c1 + 1.6, cueE(1) - c1 - 0.8), wob: prog(t, c1 + 0.3, 0.5), bitsIn: prog(t, c0 + 2.8, 0.4), bolus: t > c0 + 0.5 && bol < 1 ? bol : -1 }), { x: SX, y: SY, s: SS });
      out += tag(SX - 145 * SS, SY - 300 * SS, 220, 560, 'しょくどう', prog(t, c0 + 0.8, 0.3), { col: DG.tubeDk, size: 40 });
      out += tag(SX + 200 * SS, SY - 150 * SS, 900, 600, 'い', prog(t, c0 + 2.6, 0.3), { col: DG.tubeDk, size: 46 });
      out += tag(SX + 90 * SS, SY + 60 * SS, 900, 1180, 'いえき', prog(t, c1 + 1.0, 0.3), { col: '#8f8212', size: 42 });
      // ぎゅっ、ぎゅっ（胃の動き）
      const wO = prog(t, c1 + 2.2, 0.3);
      for (let i = 0; i < 2; i++) { const sg = i ? 1 : -1, d = 8 * Math.sin(t * 5.5); out += g(arrow2(sg * 330, 60, sg * (262 + d), 60, C.redUi, 11), { x: SX + (i ? 0 : -50) * SS, y: SY + 30 * SS, o: wO, s: SS }); }
      out += head('しょくどうを とおって、いへ', t, c0 + 0.2, c1, DG.tubeDk);
      out += head('いえきと いの うごきで', t, c1 + 0.3, c1 + 3.2, '#8f8212');
      out += head('どろどろに！', t, c1 + 3.4, 1e9, DG.mush, 54);
      return out;
    },
    // 4. 小腸：6メートルくらい・いちばん長い → 栄養を 体の中に とりこむ
    small(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        const x0 = 120, x1 = 960, y = 760, gk = eio(prog(t, c0 + 1.0, 3.4)), xe = lerp(x0, x1, gk);
        let a = ctext(540, 620, 'まっすぐに のばすと…', { size: 44, w: 900, fill: DG.tubeDk });
        a += `<line x1="${x0}" y1="${y}" x2="${xe}" y2="${y}" stroke="${DG.tubeDk}" stroke-width="56" stroke-linecap="round"/><line x1="${x0}" y1="${y}" x2="${xe}" y2="${y}" stroke="${DG.tube}" stroke-width="40" stroke-linecap="round"/>`;
        a += `<line x1="${x0}" y1="${y + 90}" x2="${x1}" y2="${y + 90}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
        for (let i = 0; i <= 6; i++) { const x = x0 + i * 140, on = xe >= x - 2; a += `<line x1="${x}" y1="${y + 70}" x2="${x}" y2="${y + 110}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` + (i ? ctext(x, y + 150, String(i), { size: 50, w: 900, fill: on ? C.ink : C.line }) : ''); }
        a += ctext(x1 - 20, y + 210, 'メートル', { size: 30, w: 900, fill: C.muted });
        a += pop(badge('6メートル くらい', { fill: DG.tubeDk, size: 56, pad: 44 }), t, c0 + 4.2, 540, 1060) + pop(badge('いちばん ながい', { fill: C.ochre, size: 48 }), t, c0 + 5.4, 540, 1180);
        out += g(a, { o: aO });
        out += head('しょうちょう', t, c0 + 0.3, c1 - 0.4, DG.tubeDk, 50);
      }
      // 内がわの 小さな突起 と 栄養
      const bO = prog(t, c1 - 0.2, 0.4);
      if (bO > 0) {
        const X0 = 70, X1 = 1010, Y0 = 540, Y1 = 1130, WY = 1010, VH = 260, nV = 6, sp = (X1 - X0) / nV;
        let b = `<clipPath id="vclipv"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="24"/></clipPath><g clip-path="url(#vclipv)"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="${DG.inside}"/>`;
        for (let i = 0; i < 8; i++) { const x = X0 + (((i * 150 + t * 34) % 1100) + 1100) % 1100 - 60, yy = 600 + rnd(i, 2) * 40 + Math.sin(t * 1.4 + i) * 6; b += `<ellipse cx="${x}" cy="${yy}" rx="${44 + rnd(i, 3) * 26}" ry="${24 + rnd(i, 4) * 10}" fill="${DG.mush}" opacity="0.9"/>`; }
        b += `<rect x="${X0}" y="${WY}" width="${X1 - X0}" height="${Y1 - WY}" fill="${DG.tube}"/><line x1="${X0}" y1="${WY + 50}" x2="${X1}" y2="${WY + 50}" stroke="${DG.blood}" stroke-width="16"/>`;
        const VX = i => X0 + sp / 2 + i * sp, nO = prog(t, c1 + 0.3, 0.5);
        for (let i = 0; i < nV; i++) {
          const x = VX(i), sw = Math.sin(t * 1.3 + i * 0.9) * 2.5;
          b += `<g transform="rotate(${sw} ${x} ${WY})"><path d="M ${x - 50} ${WY + 6} L ${x - 50} ${WY - VH + 50} A 50 50 0 0 1 ${x + 50} ${WY - VH + 50} L ${x + 50} ${WY + 6} Z" fill="${DG.tube}" stroke="${DG.tubeDk}" stroke-width="7" stroke-linejoin="round"/>` +
            `<path d="M ${x - 15} ${WY + 50} L ${x - 15} ${WY - VH + 64} A 15 15 0 0 1 ${x + 15} ${WY - VH + 64} L ${x + 15} ${WY + 50}" fill="none" stroke="${DG.blood}" stroke-width="7" opacity="0.85"/></g>`;
        }
        if (nO > 0) for (let i = 0; i < 12; i++) {
          const p = (t * 0.21 + i * 0.083 + rnd(i, 5) * 0.3) % 1, vi = i % nV, x = VX(vi) + (i % 2 ? 15 : -15);
          let nx, ny;
          if (p < 0.3) { const u = p / 0.3; nx = x - 70 + 70 * u; ny = lerp(620, WY - VH + 30, eio(u)); }
          else if (p < 0.72) { const u = (p - 0.3) / 0.42; nx = x; ny = lerp(WY - VH + 30, WY + 50, u); }
          else { const u = (p - 0.72) / 0.28; nx = x + u * 220; ny = WY + 50; }
          b += `<circle cx="${nx}" cy="${ny}" r="14" fill="${DG.nut}" stroke="#fff" stroke-width="4" opacity="${nO * Math.min(1, p * 8, (1 - p) * 8)}"/>`;
        }
        b += `</g><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="24" fill="none" stroke="${DG.tubeDk}" stroke-width="8"/>`;
        b += g(`<rect x="-150" y="-36" width="300" height="72" rx="36" fill="#fff" stroke="${DG.nut}" stroke-width="5"/><circle cx="-102" cy="0" r="15" fill="${DG.nut}"/>` + text(-70, 2, 'えいよう', { size: 40, w: 900, anchor: 'start', fill: '#b86a10' }), { x: 250, y: 610, o: nO });
        b += g(`<rect x="-176" y="-32" width="352" height="64" rx="32" fill="#fff" stroke="${DG.blood}" stroke-width="5"/>` + ctext(-22, 2, 'からだの なかへ', { size: 36, w: 900, fill: DG.blood }) + arrow2(120, 0, 156, 0, DG.blood, 7), { x: 780, y: 1190, o: prog(t, c1 + 1.6, 0.4) });
        out += g(b, { o: bO });
        out += head('ここで えいようを とりこむ', t, c1 + 0.2, 1e9, '#b86a10');
      }
      return out;
    },
    // 5. 大腸：水がたっぷり → 水を すいとる → だんだん かたまって うんちに
    large(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const X0 = 60, X1 = 1020, CY = 820, H = 120, n = 8, bw = (X1 - X0) / n;
      let top = `M ${X0} ${CY - H}`, bot = `M ${X0} ${CY + H}`;
      for (let i = 0; i < n; i++) { top += ` Q ${X0 + (i + 0.5) * bw} ${CY - H - 50} ${X0 + (i + 1) * bw} ${CY - H}`; bot += ` Q ${X0 + (i + 0.5) * bw} ${CY + H + 50} ${X0 + (i + 1) * bw} ${CY + H}`; }
      out += `<rect x="${X0}" y="${CY - H}" width="${X1 - X0}" height="${H * 2}" fill="${DG.inside}"/>`;
      for (let i = 0; i < n; i++) out += `<ellipse cx="${X0 + (i + 0.5) * bw}" cy="${CY}" rx="${bw / 2 + 2}" ry="${H + 24}" fill="${DG.inside}"/>`;
      out += `<path d="${top}" fill="none" stroke="${DG.largeDk}" stroke-width="16" stroke-linecap="round"/><path d="${bot}" fill="none" stroke="${DG.largeDk}" stroke-width="16" stroke-linecap="round"/>`;
      out += pop(badge('だいちょう', { fill: DG.largeDk, size: 42 }), t, c0 + 0.5, 540, 548);
      // 中身：水たっぷり → かたまる
      const d = prog(t, c1 + 0.4, cueE(2) - c1 - 0.6), bx = lerp(240, 820, eio(prog(t, c0 + 0.3, cueE(2) - c0)));
      const wO = Math.pow(1 - d, 0.8);
      if (wO > 0.02) { const hw = lerp(190, 70, d), ht = lerp(120, 30, d); let wv = `M ${bx - hw} ${CY + 100}`; for (let k = 0; k <= 20; k++) { const u = k / 20, x = bx - hw + u * hw * 2; wv += ` L ${x} ${CY + 100 - Math.pow(Math.sin(u * Math.PI), 0.45) * ht + Math.sin(u * 14 + t * 4) * 4}`; } out += `<path d="${wv} Z" fill="${DG.water}" opacity="${0.75 * wO}"/>`; }
      const lump = prog(d, 0.72, 0.28), col = mix(DG.mush, DG.poop, d);
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, sp = lerp(1, 0.42, d), x = bx + Math.cos(a) * 92 * sp + Math.sin(t * 2 + i) * 6 * (1 - d), y = CY + 34 + Math.sin(a) * 34 * sp + Math.cos(t * 2.4 + i) * 5 * (1 - d); out += `<ellipse cx="${x}" cy="${y}" rx="${lerp(34, 40, d)}" ry="${lerp(22, 28, d)}" fill="${col}" opacity="${1 - lump}"/>`; }
      if (lump > 0) out += g(`<path d="M -96 6 C -100 -34 -44 -46 -10 -38 C 30 -52 96 -40 98 4 C 100 40 40 46 0 42 C -40 48 -94 42 -96 6 Z" fill="${DG.poop}"/><path d="M -62 -10 Q -40 -26 -14 -20" fill="none" stroke="${DG.poopLt}" stroke-width="8" stroke-linecap="round"/>`, { x: bx, y: CY + 34, o: lump, s: lerp(0.8, 1.1, lump) });
      out += pop(badge('みず たっぷり', { fill: DG.waterDk, size: 40 }), t, c0 + 1.4, bx, CY + 230, { end: c1 + 0.2 });
      // 水が かべへ すいとられる
      const dO = win(t, c1 + 0.2, cueE(2) + 0.2, 0.4);
      if (dO > 0) for (let i = 0; i < 8; i++) { const p = (t * 0.55 + i / 8) % 1, up = i % 2 === 0, x = bx + (rnd(i, 3) - 0.5) * 220, y = up ? lerp(CY - 10, CY - H - 90, p) : lerp(CY + 80, CY + H + 100, p); out += waterDrop(x, y, 1.1, dO * Math.min(1, p * 6) * (1 - prog(p, 0.75, 0.25))); }
      out += g(arrow2(bx - 160, CY - H - 60, bx - 160, CY - H - 116, DG.waterDk, 10) + arrow2(bx + 160, CY + H + 60, bx + 160, CY + H + 116, DG.waterDk, 10), { o: dO });
      out += head('まだ みずが たっぷり', t, c0 + 0.3, c1 - 0.1, DG.waterDk);
      out += head('みずを すいとる', t, c1 + 0.2, c2 - 0.1, DG.waterDk, 48);
      out += head('だんだん かたまって、うんちに', t, c2 + 0.2, 1e9, DG.poopDk);
      out += tag(bx, CY + 30, bx - 120, CY + 260, 'うんち', prog(t, cueE(2) - 0.6, 0.3), { col: DG.poopDk, size: 46 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${DG.room}"/><rect y="1150" width="${W}" height="770" fill="${DG.floor}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(big('ながい くだで', 80, C.ink), { x: 540, y: 620, o: prog(t, 0.3, 0.3) });
    out += g(big('えいようと みずを とられた', 64, C.ink), { x: 540, y: 740, o: prog(t, 0.6, 0.3) });
    out += g(big('のこりが うんち！', 88, DG.poopDk), { x: 540, y: 870, o: prog(t, 0.9, 0.3), s: lerp(0.8, 1, back(prog(t, 0.9, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.5, 540, 1010);
    out += pop(poopIcon(1.4), t, 1.1, 540, 1180);
    return out;
  },
};
})();
