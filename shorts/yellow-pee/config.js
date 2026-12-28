// おしっこの いろ ショート：縦の画面（1080×1920）用に描いた場面。道具（しずく・赤いつぶ・体の絵・細菌・はぐるま・つぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;

window.SHORT = {
  words: ['黄色いもの', '黄色のもと', '黄色い', '赤いつぶ', '赤血球', 'こわれます', 'オレンジ色', '腸', '細菌', '酵素', '色のないもの', 'ウロビリン'],
  capMax: 11,
  override: {
    // 1. おしっこは黄色い → どうして黄色い？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), DX = 680, DY = 840;
      let out = bgV(YP.wall);
      for (let x = 60; x <= W; x += 160) out += `<line x1="${x}" y1="0" x2="${x}" y2="1120" stroke="${YP.tile}" stroke-width="5"/>`;
      for (let y = 80; y <= 1120; y += 160) out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${YP.tile}" stroke-width="5"/>`;
      out += `<rect y="1120" width="${W}" height="800" fill="${YP.floor}"/><rect y="1112" width="${W}" height="16" fill="#d5c7a6"/>`;
      out += g(toilet(1.25), { x: 240, y: 960 });
      out += pop(peeDrop(1.7), t, c0 + 0.2, DX, DY);
      out += pop(badge('きいろ', { fill: YP.peeDk, size: 52 }), t, c0 + 0.9, DX, 1180);
      const qO = prog(t, c1 + 0.4, 0.3);
      out += `<circle cx="${DX}" cy="${DY + 14}" r="${236 + 5 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 14" opacity="${qO}"/>`;
      out += g(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre, extra: `stroke="${YP.wall}" stroke-width="18" paint-order="stroke"` }), { x: 330, y: 640, o: prog(t, mid(1, 0.4), 0.3) });
      out += head('おしっこは きいろい', t, c0 + 0.3, c1 - 0.1, YP.peeDk, 50);
      out += head('どうして きいろいの？', t, c1 + 0.2, 1e9, C.redUi, 50);
      return out;
    },
    // 2. 血の中の赤いつぶ（赤血球）→ 古くなるとこわれる → オレンジ色のもとができる → 腸へ送られる
    blood(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = bgV();
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        let a = `<rect x="0" y="600" width="${W}" height="440" fill="#fbdcd6"/><rect x="0" y="586" width="${W}" height="26" fill="${PC.cellDk}"/><rect x="0" y="1028" width="${W}" height="26" fill="${PC.cellDk}"/>`;
        for (let i = 0; i < 9; i++) { const x = ((i * 171 + t * 130) % 1539) - 200, y = 820 + (rnd(i, 2) - 0.5) * 270 + Math.sin(t * 2 + i) * 8; a += redCell(x, y, 0.6 + rnd(i, 4) * 0.16, rnd(i, 5) * 40 - 20 + Math.sin(t * 1.5 + i) * 10); }
        a += pop(badge('せっけっきゅう', { fill: '#fff', color: PC.cellDk, size: 48 }), t, mid(0, 0.6), 540, 1140);
        out += g(a, { o: aO });
        out += head('ちの なかの あかい つぶ', t, c0 + 0.3, c1 - 0.1, PC.cellDk, 48);
      }
      const bO = prog(t, c1 - 0.3, 0.4);
      if (bO > 0) {
        const CX = 540, CY = 830, R = 210, BX = 770, BY = 890, BS = 0.74, TX = lerp(540, 300, eio(prog(t, c3 - 0.2, 0.7))), TY = 830;
        const old = prog(t, c1 + 0.2, 1.2), bS = mid(1, 0.6), brk = prog(t, bS, 0.9), gone = 1 - prog(t, c3 - 0.3, 0.4);
        const col = mix(PC.cell, PC.cellOld, old), dk = mix(PC.cellDk, PC.cellOldDk, old);
        let b = '';
        const bodyO = prog(t, c3 - 0.1, 0.5);
        if (bodyO > 0) b += g(bodyMap(t, { hi: 'sm' }), { x: BX, y: BY, s: BS, o: bodyO }) + g(arrow2(450, 830, 590, 900, C.ochre, 16), { o: win(t, c3 + 0.5, c3 + 1.6, 0.3) }) + tag(BX + 10, BY + 150 * BS, 300, 1150, 'ちょう', prog(t, c3 + 0.8, 0.3), { col: PC.tubeDk, size: 46 });
        if (brk <= 0) { const wob = old > 0 ? 1 + 0.015 * Math.sin(t * 9) * old : 1; b += `<g transform="translate(${CX} ${CY}) scale(${wob} ${2 - wob})"><circle r="${R}" fill="${col}" stroke="${dk}" stroke-width="12"/><circle r="${R * 0.52}" fill="${dk}" opacity="0.22"/><path d="M -146 -95 Q -106 -157 -33 -172" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.4"/></g>`; }
        else if (gone > 0) for (let k = 0; k < 6; k++) {
          const a0 = k * Math.PI / 3, a1 = a0 + Math.PI / 3, am = (a0 + a1) / 2, d = eo(brk) * 70;
          b += `<path transform="translate(${CX + Math.cos(am) * d} ${CY + Math.sin(am) * d}) rotate(${brk * 14 * (k % 2 ? 1 : -1)})" d="M 0 0 L ${Math.cos(a0) * R} ${Math.sin(a0) * R} A ${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z" fill="${col}" stroke="${dk}" stroke-width="10" stroke-linejoin="round" opacity="${lerp(1, 0.3, brk) * gone}"/>`;
        }
        // オレンジ色のもと：こわれた所から出て、まん中に集まり、腸へ
        const ND = 14;
        for (let i = 0; i < ND; i++) {
          const a = i * 2.4 + rnd(i, 1) * 0.6, rr = (0.2 + 0.55 * Math.sqrt((i + 0.5) / ND)) * R;
          const x0 = CX + Math.cos(a) * rr, y0 = CY + Math.sin(a) * rr;
          const b2 = i * 2.4 + 1, q = 30 + 80 * Math.sqrt((i + 0.5) / ND);
          const x1 = TX + Math.cos(b2) * q * 1.15 + Math.sin(t * 1.4 + i) * 4, y1 = TY + Math.sin(b2) * q + Math.cos(t * 1.7 + i) * 4;
          const st = c2 + 0.2 + i * 0.08, m = eio(prog(t, st + 0.2, 1.3)), m2 = eio(prog(t, c3 + 1.0 + i * 0.1, 1.5));
          const x2 = BX + (Math.cos(b2) * 46) * BS, y2 = BY + (150 + Math.sin(b2) * 60) * BS;
          const x = lerp(lerp(x0, x1, m), x2, m2), y = lerp(lerp(y0, y1, m) - Math.sin(m * Math.PI) * 50, y2, m2) - Math.sin(m2 * Math.PI) * 40;
          b += dot(x, y, lerp(23, 9, m2), YP.ora, prog(t, st, 0.3));
        }
        b += pop(badge('オレンジいろの もと', { fill: YP.oraDk, size: 44 }), t, c2 + 1.6, 540, 1140, { end: c3 - 0.1 });
        out += g(b, { o: bO });
        out += head('ふるく なると こわれる', t, c1 + 0.1, c2 - 0.1, PC.cellOldDk, 48) + head('オレンジいろの もとが できる', t, c2 + 0.1, c3 - 0.1, YP.oraDk, 44) + head('オレンジいろの もとは ちょうへ', t, c3 + 0.1, 1e9, YP.oraDk, 44);
      }
      return out;
    },
    // 3. 腸の中には小さな細菌 → 細菌は「酵素」という道具をもつ → 酵素がオレンジ色のもとを色のないものに変える
    bacteria(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV(PC.inside), top = 'M 0 0 L 0 520', bot = 'M 0 1920 L 0 1210';
      for (let i = 0; i < 7; i++) { top += ` Q ${i * 160 + 80} ${570 + 8 * Math.sin(t * 1.2 + i)} ${(i + 1) * 160} 520`; bot += ` Q ${i * 160 + 80} ${1160 - 8 * Math.sin(t * 1.2 + i * 2)} ${(i + 1) * 160} 1210`; }
      out += `<path d="${top} L 1120 0 Z" fill="${PC.tube}" stroke="${PC.tubeDk}" stroke-width="8"/><path d="${bot} L 1120 1920 Z" fill="${PC.tube}" stroke="${PC.tubeDk}" stroke-width="8"/>`;
      const dim = lerp(1, 0.35, prog(t, c1 - 0.2, 0.5));
      [[170, 720, 0.95, 0], [860, 680, 0.8, 1], [230, 1050, 0.9, 2], [850, 1060, 1.0, 1], [540, 880, 1.1, 0], [560, 1100, 0.7, 2]].forEach(([x, y, s, ci], i) => { out += g(pop(bug(0, 0, s, t, PC.bug[ci], i), t, c0 + 0.3 + i * 0.25, x, y), { o: i === 4 ? 1 - prog(t, c1 - 0.2, 0.4) : dim }); });
      // 大きな細菌と、道具（酵素）
      const BX = 330, BY = 960, GX = 620, GY = 790;
      out += pop(bug(0, 0, 1.9, t, PC.bug[0], 20), t, c1 + 0.1, BX, BY);
      const gk = prog(t, c1 + 0.9, 0.5), work = prog(t, c2 + 0.2, 0.4);
      if (gk > 0) {
        out += `<line x1="${BX + 105}" y1="${BY - 50}" x2="${GX - 40}" y2="${GY + 36}" stroke="${PC.bugInk}" stroke-width="12" stroke-linecap="round" opacity="${gk}"/>`;
        out += g(gear(1.35 * Math.max(back(gk), 0.001), t * (40 + 140 * work)), { x: GX, y: GY });
        out += tag(GX + 40, GY - 40, 800, 650, 'こうそ（どうぐ）', win(t, c1 + 1.4, c2 + 0.2, 0.3), { col: '#4763ad', size: 44 });
      }
      // オレンジ色のもと → 道具を通ると 色がなくなる
      const ND = 10;
      for (let i = 0; i < ND; i++) {
        const st = c2 + 0.3 + i * 0.36, p = prog(t, st, 2.0); if (p <= 0) continue;
        const fx = 740 + (i % 5) * 62, fy = 930 + Math.floor(i / 5) * 62;
        let x, y; if (p < 0.5) { x = lerp(-30, GX, p * 2); y = lerp(660, GY, p * 2); } else { const u = eo((p - 0.5) * 2); x = lerp(GX, fx, u); y = lerp(GY, fy, u); }
        out += fadeDot(x, y, 24, YP.ora, clamp((p - 0.46) / 0.1));
      }
      out += pop(badge('オレンジいろの もと', { fill: YP.oraDk, size: 36 }), t, c2 + 0.3, 260, 640, { end: cueE(2) - 0.6 });
      out += pop(badge('いろの ない もの', { fill: YP.noneDk, size: 40 }), t, mid(2, 0.62), 850, 1090);
      out += head('ちょうの なかの ちいさな さいきん', t, c0 + 0.2, c1 - 0.1, PC.bugInk, 42) + head('「こうそ」と いう どうぐを もつ', t, c1 + 0.1, c2 - 0.1, '#4763ad', 44) + head('いろの ない ものに かえる', t, c2 + 0.2, 1e9, '#4763ad', 46);
      return out;
    },
    // 4. ひとりでに変わって黄色いものに → 名前はウロビリン。おしっこの黄色のもと
    uro(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const fall = eio(prog(t, mid(1, 0.45), 1.0)), DX = 540, DY = 1010;
      const dO = prog(t, mid(1, 0.4), 0.4);
      if (dO > 0) out += g(peeDrop(1.15), { x: DX, y: DY, o: dO, s: lerp(0.8, 1, back(dO)) });
      for (let i = 0; i < 8; i++) {
        const x = 240 + (i % 4) * 200, y = 730 + Math.floor(i / 4) * 140 + Math.sin(t * 1.5 + i) * 6;
        const yk = prog(t, c0 + 0.9 + i * 0.3, 0.7);
        out += fadeDot(lerp(x, DX + (i % 4 - 1.5) * 18, fall), lerp(y, DY + 20, fall), lerp(44, 12, fall), YP.pee, 1 - yk, 1 - prog(t, mid(1, 0.45) + 0.7, 0.3));
      }
      out += g(ctext(540, 990, 'いろの ない もの', { size: 40, w: 900, fill: YP.noneDk }), { o: win(t, 0.2, c0 + 1.2, 0.3) });
      out += pop(badge('ウロビリン', { fill: YP.peeDk, size: 64, pad: 50 }), t, c1 + 0.5, 540, 600);
      out += head('ひとりでに きいろい ものに', t, c0 + 0.3, c1 - 0.1, YP.peeDk, 46);
      out += head('なまえは…', t, c1 + 0.1, mid(1, 0.38), YP.peeDk, 48);
      out += head('おしっこの きいろの もと', t, mid(1, 0.4), 1e9, YP.peeDk, 48);
      return out;
    },
  },
  outro(t) {
    let out = bgV(YP.wall);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ふるく なった ちの', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('あかい つぶから できる！', 76, PC.cellDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(redCell(-200, 0, 0.9) + arrow2(-80, 0, 60, 0, C.ochre, 14) + g(peeDrop(0.9), { x: 190, y: -10 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
