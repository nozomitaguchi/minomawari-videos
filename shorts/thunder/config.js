// かみなり ショート：縦の画面（1080×1920）用。道具（いなずま・音の波・耳・目）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
// 明るめの 雨の空
const SKY0 = '#6f7fc8', SKY1 = '#a9b8ee', CL = '#f1f3fb', CLD = '#d5dbf1', YEL = '#ffd84a', YELD = '#e0a400', SND = '#8a63f0', SNDD = '#6a44d6', HOT = '#ff7a3a';
const panel = (id, x, y, w, h) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY0}"/><stop offset="1" stop-color="${SKY1}"/></linearGradient><clipPath id="${id}c"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="url(#${id})"/>`;
const clouds = (y, s = 1) => cloud(250, y + 10, 2.0 * s, CLD, 1) + cloud(560, y - 30, 2.7 * s, CL, 1) + cloud(850, y + 6, 2.1 * s, CLD, 1);

window.SHORT = {
  words: ['ピカッ', 'ゴロゴロ', '電気', '一気に', 'ふくらんで', 'ふるわせます', '同じとき', '30万キロメートル', '340メートル', '目', '耳', 'おくれて'],
  capMax: 11,
  override: {
    // 1. 雨の日、ピカッ …… ゴロゴロゴロ。どうして光ってから音がするの？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      const tF = c0 + (cueE(0) - c0) * 0.45, tG = c1 + (cueE(1) - c1) * 0.4;
      const fl = t < tF ? 0 : Math.max(0, 1 - (t - tF) / 1.1) * (0.75 + 0.25 * Math.sin((t - tF) * 40));
      const sh = t < tG ? 0 : clamp(1 - (t - tG) / 1.8), dx = Math.sin(t * 46) * 6 * sh;
      let out = BG('#eef0ff', '#dfe3ff') + `<rect y="1180" width="1080" height="740" fill="#e9cfa8"/><rect y="1172" width="1080" height="14" fill="#d6b384"/>`;
      // まど
      const WX = 110, WY = 420, WW = 860, WH = 620;
      let w = panel('hk', WX, WY, WW, WH);
      w += `<path d="M ${WX} 930 Q 400 880 640 930 T ${WX + WW} 910 L ${WX + WW} ${WY + WH} L ${WX} ${WY + WH} Z" fill="#7d9a86"/>`;
      w += rainFx(WX, WX + WW, WY + 60, WY + WH, t, { n: 50, seed: 2, col: '#e8f0ff' });
      w += flashGlow(640, 760, 220, fl) + bolt(640, 560, 400, clamp(1 - (t - tF - 0.75) / 0.3) * (t >= tF ? 1 : 0), null, YEL);
      w += clouds(560);
      w += `<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="#fffbe0" opacity="${0.75 * fl}"/>`;
      out += `<g transform="translate(${dx} 0)">` + w.replace(/^/, '') + `</g>`;
      out = out.replace(`<g transform="translate(${dx} 0)">`, `<g transform="translate(${dx} 0)"><g clip-path="url(#hkc)">`).replace(/<\/g>$/, '</g></g>');
      out += `<g transform="translate(${dx} 0)"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="36" fill="none" stroke="#fff" stroke-width="22"/><line x1="${WX + WW / 2}" y1="${WY}" x2="${WX + WW / 2}" y2="${WY + WH}" stroke="#fff" stroke-width="14"/></g>`;
      out += pop(BIG('ピカッ', 150, YELD), t, tF, 540, 560, { end: tF + 1.7, d: 0.3 });
      [0, 1, 2].forEach(i => { const st = tF + 1.3 + i * 0.6; if (st < tG - 0.2) out += `<circle cx="${470 + i * 70}" cy="720" r="20" fill="#fff" opacity="${0.95 * win(t, st, tG + 0.1, 0.2)}"/>`; });
      if (t >= tG - 0.1) {
        const o = win(t, tG, c3 - 0.2, 0.25);
        out += arcs(640, 600, 4, 90, 70, 120, 220, '#fff', 10, o, ((t - tG) * 1.4) % 1);
        out += g(BIG('ゴロゴロゴロ', 130, SND), { x: 540 + dx * 2, y: 640, o, r: Math.sin(t * 30) * 2 * sh, s: Math.max(back(prog(t, tG, 0.35)), 0.001) });
      }
      const eyes = (t > tF && t < tF + 1.6) || (t > tG && t < tG + 1.8) ? 'wide' : 'open';
      out += kidShow('S', t, 270, 1250, { s: 0.85, start: 0, n: 1, eyes, look: [6, -8], bubble: false });
      out += kidShow('B', t, 800, 1250, { s: 0.85, start: 0, n: 0, eyes, look: [-6, -8], side: 'left' });
      out += pop(card(900, 220) + g(boltIc(0.7), { x: -360, y: 0 }) + text(-230, 6, 'ピカッ', { size: 60, w: 900, fill: YELD }) + arrow2(-110, 2, -40, 2, C.muted, 12) +
        text(40, 6, '…', { size: 60, w: 900, fill: C.muted }) + arrow2(90, 2, 160, 2, C.muted, 12) + text(290, 6, 'ゴロゴロ', { size: 56, w: 900, fill: SNDD }) + text(410, 4, '？', { size: 90, w: 900, fill: C.ochre }), t, c3 + 0.2, 540, 760);
      return out;
    },
    // 2. 電気が流れてピカッ → 空気がふくらみ、まわりをふるわせる → ゴロゴロ。光と音は ほとんど同じとき
    born(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const tF = c0 + (cueE(0) - c0) * 0.55, lit = t < tF ? 0 : 1, fl = t < tF ? 0 : Math.max(0, 1 - (t - tF) / 1.2);
      let out = BG('#f3efff', '#e6deff');
      const PX = 60, PY = 420, PW = 960, PH = 640, BX = 540, BY = 560, BH = 460;
      let p = panel('bn', PX, PY, PW, PH) + `<g clip-path="url(#bnc)">`;
      const hot = prog(t, c1, 0.6), ex = eo(prog(t, c1 + 0.6, 1.2)), hw = lerp(40, 130, ex), pulse = 1 + 0.06 * Math.sin(t * 9);
      if (hot > 0) p += `<rect x="${BX - hw * pulse}" y="${BY}" width="${hw * 2 * pulse}" height="${BH}" rx="${hw}" fill="${HOT}" opacity="${hot * lerp(0.8, 0.45, ex)}" filter="url(#soft)"/>`;
      const wv = prog(t, c1 + 1.6, 0.6);
      if (wv > 0) for (let i = 0; i < 4; i++) {
        const ph = ((t - c1 - 1.6) * 0.5 + i / 4) % 1, d = 150 + ph * 380, o = wv * (1 - ph);
        [1, -1].forEach(sg => { p += `<path d="M ${BX + sg * d} ${BY + 20} Q ${BX + sg * (d + 50)} ${BY + BH / 2} ${BX + sg * d} ${BY + BH - 10}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="${o}"/>`; });
      }
      p += flashGlow(BX, BY + BH / 2, 300, fl) + bolt(BX + 10, BY - 20, BH, lit * lerp(0.9, 1, fl), null, YEL);
      p += clouds(560, 1) + `</g>`;
      out += p;
      out += pop(BIG('ピカッ', 120, YELD), t, tF, 300, 740, { end: c1 - 0.1, d: 0.3 });
      out += pop(badge('でんきが いっきに ながれる', { fill: YELD, size: 42, pad: 34 }), t, c0 + 0.4, 540, 1130, { end: c1 - 0.1 });
      out += pop(badge('くうきが きゅうに ふくらむ', { fill: HOT, size: 42, pad: 34 }), t, c1 + 0.4, 540, 1130, { end: c2 - 0.1 });
      if (t >= c2) {
        const o = win(t, c2 + 0.2, c3 - 0.2, 0.3);
        out += g(BIG('ゴロゴロ', 120, SND), { x: 540, y: 1130, o, r: Math.sin(t * 24) * 1.5, s: Math.max(back(prog(t, c2 + 0.2, 0.35)), 0.001) });
        out += pop(badge('ふるえ ＝ おと', { fill: SNDD, size: 44, pad: 34 }), t, c2 + 0.9, 540, 980, { end: c3 - 0.2 });
      }
      const so = prog(t, c3 + 0.2, 0.4);
      if (so > 0) {
        let c = card(820, 420);
        c += g(boltIc(1.0), { x: -300, y: -90 }) + text(-220, -86, 'ひかり', { size: 64, w: 900, anchor: 'start', fill: YELD });
        c += g(waveIc(1.0, SNDD), { x: -300, y: 50 }) + text(-220, 54, 'おと', { size: 64, w: 900, anchor: 'start', fill: SNDD });
        c += `<path d="M 30 -120 Q 80 -120 80 -70 L 80 -44 Q 80 -20 110 -20 Q 80 -20 80 4 L 80 30 Q 80 80 30 80" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>`;
        c += text(230, -20, 'どうじ！', { size: 66, w: 900, fill: C.redUi });
        c += text(0, 160, 'ほとんど おなじ ときに うまれる', { size: 42, w: 900 });
        out += g(c, { x: 540, y: 820, o: so, s: lerp(0.92, 1, eo(so)) });
      }
      return out;
    },
    // 3. 光と音のきょうそう：光は1秒で30万km、音は340m。光が先に目に、音はおくれて耳に
    race(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(2), c4 = cue(3);
      let out = BG('#fff6dc', '#ffecb8');
      const X0 = 330, X1 = 840, Y1 = 620, Y2 = 880;
      out += pop(badge('ひかりと おとの きょうそう', { fill: C.ink, size: 48, pad: 40 }), t, 0.2, 540, 450, { end: c0 + 1.1 });
      [[Y1, 'ひかり', YELD], [Y2, 'おと', SNDD]].forEach(([y, name, col], i) => {
        out += pop(`<rect x="-430" y="-80" width="860" height="160" rx="36" fill="#fff" filter="url(#shadow)"/>` + text(-345, 4, name, { size: 46, w: 900, fill: col }) +
          `<line x1="${X0 - 590}" y1="-60" x2="${X0 - 590}" y2="60" stroke="${C.line}" stroke-width="8"/>`, t, 0.4 + i * 0.2, 590, y);
      });
      out += pop(boltIc(1.3), t, 0.7, 80, (Y1 + Y2) / 2);
      out += pop(eyeIcon(0.36), t, 0.9, 930, Y1) + pop(earIcon(0.55), t, 1.0, 930, Y2);
      const tS = c0 + 0.6, pL = eo(prog(t, tS, 0.3)), earT = cueE(3) - 0.6, pS = prog(t, tS, earT - tS);
      const lx = lerp(X0, X1, pL), sx = lerp(X0, X1, pS);
      if (pL > 0) out += `<line x1="${X0}" y1="${Y1}" x2="${lx}" y2="${Y1}" stroke="${YEL}" stroke-width="16" stroke-linecap="round" opacity="0.6"/>`;
      out += g(ballG(lx, Y1, YEL, 26), { o: prog(t, 1.0, 0.3) });
      if (pS > 0) out += `<line x1="${X0}" y1="${Y2}" x2="${sx}" y2="${Y2}" stroke="${SND}" stroke-width="12" stroke-linecap="round" opacity="0.45"/>`;
      out += g(g(waveIc(0.9, SNDD), { x: sx, y: Y2 + Math.sin(t * 8) * 4 }), { o: prog(t, 1.1, 0.3) });
      const eyeO = pL >= 1 ? win(t, tS + 0.3, tS + 1.6, 0.25) : 0;
      if (eyeO > 0) out += `<circle cx="930" cy="${Y1}" r="${60 + 20 * eyeO}" fill="none" stroke="${YEL}" stroke-width="10" opacity="${eyeO}"/>`;
      const earO = win(t, earT, earT + 1.6, 0.25);
      if (earO > 0) out += `<circle cx="930" cy="${Y2}" r="${60 + 20 * earO}" fill="none" stroke="${SND}" stroke-width="10" opacity="${earO}"/>`;
      out += pop(badge('1びょうで やく 30まんキロメートル', { fill: YELD, size: 38, pad: 30 }), t, c0 + 1.2, 590, 490, { end: c4 });
      out += pop(badge('1びょうで やく 340メートル', { fill: SNDD, size: 38, pad: 30 }), t, c1 + 0.5, 590, 760, { end: c4 });
      out += pop(badge('さきに めに とどく', { fill: YELD, size: 40, pad: 32 }), t, c4 + 0.8, 700, 490);
      out += pop(badge('おくれて みみに とどく', { fill: SNDD, size: 40, pad: 32 }), t, earT + 0.1, 680, 1000);
      out += kidShow('K', t, 300, 1250, { s: 0.7, start: c3 - 0.6, end: c4 + 0.3, n: 0, size: 40 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('ひかりの ほうが', 76), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('ずっと はやい！', 110, YELD), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'ゴロゴロが きこえたら たてものの なかへ', { size: 40, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 110, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
