// スーパーのたまご ショート：縦の画面（1080×1920）用。道具（たまご・パック・めんどり・ひよこ・なや・スーパー・ふかじょう）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const grass = (y = 1180) => `<path d="M 0 ${y} Q 270 ${y - 40} 540 ${y - 10} T 1080 ${y - 20} L 1080 1920 L 0 1920 Z" fill="${EG.grass}"/><path d="M 0 ${y + 90} Q 400 ${y + 50} 760 ${y + 90} T 1080 ${y + 80} L 1080 1920 L 0 1920 Z" fill="${EG.grass2}"/>`;
const down = (x, y1, y2, o = 1) => g(arrow2(x, y1, x, y2, C.ink, 12), { o });

window.SHORT = {
  words: ['たまご', 'ひよこ', 'めんどり', 'おんどり', '無精卵', 'ふ化場', '21日間', '37度', '育つものがない', 'ほとんど'],
  capMax: 11,
  override: {
    // 1. スーパーで買ったたまご。温めたら、ひよこ？
    hook(t) {
      let out = BG('#fff3dc', '#ffe8c2');
      out += pop(pack(0, 0, 2.0), t, cue(0) + 0.2, 540, 650);
      out += pop(badge('スーパーの たまご', { fill: C.blueUi, size: 50, pad: 36 }), t, cue(0) + 0.8, 540, 500);
      const th = prog(t, cue(1) + 0.3, 0.35);
      if (th > 0) {
        const TX = 540, TY = 945;
        let b = `<g filter="url(#shadow)"><ellipse cx="${TX}" cy="${TY}" rx="340" ry="180" fill="#fff"/></g>`;
        b += warmWaves(TX - 170, TY - 100, t, 0.8) + egg(TX - 170, TY - 20, 62);
        b += arrow2(TX - 80, TY - 20, TX + 20, TY - 20, C.ochre, 12);
        b += `<g opacity="0.6">${chick(TX + 110, TY + 50, 1.25, { t, hop: 6 })}</g>`;
        b += text(TX + 250, TY - 90, '？', { size: 110, w: 900, fill: C.ochre });
        b += g(BIG('あたためたら ひよこ でる？', 42, C.ink), { x: TX, y: TY + 100, o: prog(t, cue(2) - 0.2, 0.3) });
        out += g(b, { o: th });
      }
      out += kidShow('S', t, 150, 1250, { s: 0.55, start: 0.3, n: 0, bubble: false, look: [6, -6] });
      out += kidShow('B', t, 930, 1250, { s: 0.55, start: 0.5, n: 1, bubble: false, look: [-6, -4] });
      return out;
    },
    // 2. たまごを産むのは、めんどり。おんどりがいなくても産む
    hen(t) {
      let out = BG('#e9f8ff', '#d6efff') + grass(1150);
      const HX = 340, HY = 1180, layT = cue(1) + 2.0;
      out += strawNest(HX - 30, HY + 4, 1.1);
      const lay = prog(t, layT, 0.45);
      if (lay > 0) out += g(egg(0, 0, 44, { rot: -24 }), { x: HX - 190, y: HY - 32 - Math.sin(lay * Math.PI) * 26, s: Math.max(back(lay), 0.001) });
      out += pop(BIG('ぽこっ', 52, EG.yolkD), t, layT + 0.1, 135, HY - 115, { end: layT + 1.8 });
      const dip = Math.sin(prog(t, layT - 0.5, 0.7) * Math.PI) * 16;
      out += pop(hen(0, 0, 1.0, { t, dip }), t, cue(0) + 0.2, HX, HY);
      out += pop(badge('めんどり（めす）', { fill: C.redUi, size: 50, pad: 36 }), t, cue(0) + 1.2, 400, 470);
      const rg = prog(t, cue(1) + 0.3, 0.3);
      if (rg > 0) {
        let r = `<circle cx="0" cy="-150" r="190" fill="#fff" opacity="0.6"/><g opacity="0.6">${hen(0, 0, 0.75, { rooster: true, dir: -1, t })}</g>`;
        r += `<circle cx="0" cy="-150" r="190" fill="none" stroke="${C.muted}" stroke-width="6" stroke-dasharray="16 14"/>`;
        r += g(cross(0, -150, 1.4), { o: prog(t, cue(1) + 1.0, 0.25), s: lerp(1.3, 1, eo(prog(t, cue(1) + 1.0, 0.3))) });
        r += g(badge('おんどり いなくても うむ', { fill: EG.male, size: 40, pad: 28 }), { y: 90 });
        out += g(r, { x: 790, y: 760, o: rg });
      }
      out += kidShow('B', t, 960, 1250, { s: 0.48, start: cue(2) - 0.5, n: 0, side: 'left', size: 40 });
      return out;
    },
    // 3. スーパーのたまごは、めんどりだけの農場から → 無精卵
    farm(t) {
      let out = BG('#f1fbe9', '#e1f4d3');
      out += pop(badge('めんどりだけの のうじょう', { fill: C.redUi, size: 46, pad: 34 }), t, cue(0) + 0.3, 540, 460);
      out += pop(barn(0, 0, 0.8), t, cue(0) + 0.1, 270, 760);
      [[560, 1, 0], [700, -1, 1.3], [840, 1, 2.1]].forEach(([x, dir, ph], i) => { out += pop(hen(0, 0, 0.42, { dir, t: t + ph, peck: i === 1 ? Math.max(0, Math.sin(t * 1.7 + ph * 2)) : 0 }), t, cue(0) + 0.4 + i * 0.2, x, 760); });
      out += `<rect x="60" y="760" width="960" height="12" rx="6" fill="${EG.grass}"/>`;
      out += down(400, 800, 860, prog(t, cue(0) + 1.6, 0.3));
      out += pop(pack(0, 0, 1.2), t, cue(0) + 1.8, 400, 960);
      out += down(400, 1060, 1110, prog(t, cue(0) + 2.6, 0.3));
      out += pop(store(0, 0, 0.6), t, cue(0) + 2.8, 400, 1250);
      out += pop(badge('おんどりは いない', { fill: EG.male, size: 40, pad: 28 }), t, cue(1) + 0.2, 700, 555);
      out += pop(badge('むせいらん', { fill: C.redUi, size: 58, pad: 40 }), t, cue(1) + 1.6, 830, 930);
      out += g(BIG('じゅせい して いない', 40, C.redUi), { x: 830, y: 1020, o: prog(t, cue(1) + 2.0, 0.3) });
      return out;
    },
    // 4. ひよこになるたまごは、おんどりもいる農場 → ふ化場で21日、37度
    chick(t) {
      let out = BG('#fff1e4', '#ffe2c8');
      out += pop(badge('おんどりも いる のうじょう', { fill: EG.male, size: 46, pad: 34 }), t, cue(0) + 0.3, 540, 460);
      out += pop(barn(0, 0, 0.75, EG.roof2), t, cue(0) + 0.1, 230, 720);
      out += pop(hen(0, 0, 0.5, { rooster: true, t }), t, cue(0) + 0.5, 560, 720);
      [[720, -1, 0.7], [860, 1, 1.9]].forEach(([x, dir, ph], i) => { out += pop(hen(0, 0, 0.42, { dir, t: t + ph }), t, cue(0) + 0.8 + i * 0.2, x, 720); });
      out += `<rect x="60" y="720" width="960" height="12" rx="6" fill="${EG.grass}"/>`;
      out += down(540, 760, 810, prog(t, cue(1) - 0.2, 0.3));
      const hk = prog(t, cue(1) + 0.6, 1.4);
      out += pop(incubator(t, hk), t, cue(1) - 0.1, 470, 960, { s: 1.0 });
      out += pop(badge('ふかじょう', { fill: EG.warm, size: 40, pad: 28 }), t, cue(1) + 0.2, 470, 815);
      const D = cueE(1) - cue(1);
      out += pop(badge('21にち', { fill: C.ochre, size: 46, pad: 30 }), t, cue(1) + D * 0.3, 850, 900) + pop(badge('やく 37ど', { fill: C.red, size: 46, pad: 30 }), t, cue(1) + D * 0.5, 850, 1010);
      const ck = cue(1) + D * 0.8;
      out += down(540, 1095, 1140, prog(t, ck - 0.2, 0.3));
      [[400, 1.0], [540, 1.15], [680, 1.0]].forEach(([x, s], i) => { out += pop(chick(0, 0, s, { t: t + i, hop: 10, dir: i === 2 ? -1 : 1 }), t, ck + i * 0.2, x, 1260); });
      return out;
    },
    // 5. 無精卵は、温めても中で育つものがない
    warm(t) {
      let out = BG('#2a2f5c', '#343a6c');
      const lit = eo(prog(t, 0.3, 0.6));
      out += g(candleEgg(0, 0, 200, lit, false, t), { x: 540, y: 720 });
      out += warmWaves(220, 760, t, 1.4) + warmWaves(860, 760, t, 1.4);
      out += pop(badge('むせいらん', { fill: C.ochre, size: 54, pad: 40 }), t, 0.4, 540, 450);
      out += pop(badge('そだつ ものが ない', { fill: C.redUi, size: 60, pad: 44 }), t, cue(0) + 2.0, 540, 1130);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('ほとんど うまれない！', 96, '#e09a00'), { x: 540, y: 650, o: prog(t, 0.3, 0.3), s: lerp(0.8, 1, back(prog(t, 0.3, 0.45))) });
    out += g(BIG('スーパーの たまごは むせいらん', 56), { x: 540, y: 790, o: prog(t, 0.6, 0.3) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'あたためて ためさないでね', { size: 46, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 230, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
