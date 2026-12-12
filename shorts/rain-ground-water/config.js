// 雨水のゆくえ ショート：縦の画面（1080×1920）用に描いた場面。道具（雨・水たまり・土や砂のつぶの箱・水蒸気・太陽）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const yardV = (col) => `<path d="M 0 800 Q 540 770 1080 800 L 1080 1920 L 0 1920 Z" fill="${col}"/>`;

window.SHORT = {
  words: ['水たまり', 'すき間', 'しみこみます', '砂', 'つぶが大きい', '速く', 'つぶの細かい土', 'ゆっくり', '蒸発して', '水蒸気', 'かわいたり'],
  capMax: 11,
  override: {
    // 1. 雨の日の水たまり。やむと、なくなっている。水はどこへ？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3);
      const rainK = 1 - prog(t, c1 - 0.3, 1.2), clr = eio(prog(t, c1 - 0.2, 2.4));
      let out = skyG('hskyv', mix('#8a9cae', '#7fc4ee', clr), mix('#c6d0d9', '#dcf1fb', clr), { w: W, h: 1920 });
      out += sunG(880, 520, 64, t, clr);
      const cc = mix('#8d98a4', '#ffffff', clr);
      out += cloud(250 - t * 6, 470, 1.4, cc, lerp(1, 0.9, clr)) + cloud(760 - t * 9, 440, 1.6, cc, lerp(1, 0.4, clr));
      // 校舎
      const wall = mix('#d9cdb9', '#f6ecd8', clr), SX = 300;
      out += `<rect x="${SX}" y="600" width="480" height="200" fill="${wall}"/><rect x="${SX - 16}" y="584" width="512" height="26" rx="6" fill="${mix('#8b6f62', '#b0685a', clr)}"/>`;
      for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) if (!(r === 1 && k === 2)) out += `<rect x="${SX + 26 + k * 92}" y="${626 + r * 84}" width="58" height="56" rx="6" fill="${mix('#aebccb', '#bfe0f2', clr)}"/>`;
      out += `<rect x="${SX + 210}" y="708" width="60" height="92" rx="6" fill="${mix('#7a685c', '#9a7b62', clr)}"/>`;
      out += tree(150, 810, 1.4, mix('#4d7a5a', '#4a9a54', clr)) + tree(950, 810, 1.3, mix('#4d7a5a', '#4a9a54', clr));
      const dry = eio(prog(t, c1 + 0.5, d1 + 1.5));
      out += yardV(mix(RG.yardWet, RG.yard, dry));
      const grow = eo(prog(t, c0 + 0.2, 3.6)), shr = eio(prog(t, c1 + 0.6, d1 - 0.4)), rx = 300 * grow * (1 - shr), PX = 580, PY = 1010;
      out += `<ellipse cx="${PX}" cy="${PY}" rx="${350 * grow}" ry="${64 * grow}" fill="${RG.yardWet}" opacity="${(1 - dry) * 0.9}"/>`;
      out += puddleG(PX, PY, rx, rx * 0.17);
      if (rainK > 0 && rx > 40) for (let i = 0; i < 5; i++) { const f = (t * 0.9 + i / 5) % 1, ex = PX + (rnd(i + Math.floor(t * 0.9 + i / 5), 7) - 0.5) * rx * 1.2, ey = PY + (rnd(i, 8) - 0.5) * rx * 0.14; out += `<ellipse cx="${ex}" cy="${ey}" rx="${10 + f * 40}" ry="${3 + f * 9}" fill="none" stroke="#fff" stroke-width="4" opacity="${(1 - f) * 0.8 * rainK}"/>`; }
      out += rainFx(-40, 1120, 380, 1250, t, { n: 70, seed: 2, o: rainK, u: 1.1 });
      const k0 = c1 + d1 * 0.5;
      out += kidShow('B', t, 150, 1250, { s: 0.5, start: k0 + 0.3, n: 1, look: [8, 4], bubble: false, enter: 'slideL' });
      out += kidShow('S', t, 320, 1250, { s: 0.5, start: k0, n: 0, look: [8, 4], eyes: lineOf('S') ? 'wide' : 'open', side: 'right' });
      const q0 = c3 + 0.5;
      [[-130, -40, -2.2], [0, -80, -Math.PI / 2], [130, -40, -0.95]].forEach(([dx, dy, a], i) => { out += pop(g(arrowL(0, 0, Math.cos(a) * 70, Math.sin(a) * 70, RG.waterDk, 14, 1)) + big(Math.cos(a) * 120, Math.sin(a) * 120, '？', 90, C.ochre), t, q0 + i * 0.3, PX + dx, PY + dy - 10); });
      out += pop(pill('みずは どこへ？', { col: RG.waterDk, size: 50 }), t, q0 + 1.0, PX, PY + 6);
      return out;
    },
    // 2. つぶのすき間にしみこむ。砂は速く、細かい土はゆっくり
    soak(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        const X = 90, Y = 560, BW = 900, H = 480, R = 56, st = R * 2 * 1.2;
        let a = pop(badge('しみこむ', { fill: RG.waterDk, size: 46, pad: 40 }), t, 0.3, 540, 440);
        const front = prog(t, c0 + d0 * 0.3, 3.6);
        a += soilBox('skAv', X, Y, BW, H, R, front, { seed: 22 });
        for (let i = 0; i < 6; i++) { const f = (t * 1.3 + rnd(i, 23)) % 1; a += dropG(X + 90 + i * 145, Y - 100 + f * 90, 13, RG.water, Math.min(1, f * 5, (1 - f) * 5)); }
        const gx = X + R + 2 + 4 * st, gy = Y + R + 2;
        a += tag(gx, gy + st * 0.88 * 2, 790, 1140, 'つぶ', prog(t, c0 + 0.6, 0.3), { col: RG.soilDk, size: 42 });
        a += tag(gx - st / 2, gy + st * 0.88 * 3 - st * 0.44, 300, 1140, 'すきま', prog(t, c0 + d0 * 0.5, 0.3), { col: RG.waterDk, size: 42 });
        out += g(a, { o: aO });
      }
      const bO = prog(t, c1 - 0.2, 0.4);
      if (bO > 0) {
        const Y = 600, BW = 440, H = 400, t0 = c1 + 1.0;
        const fS = prog(t, t0, 2.8), fT = prog(t, t0, 34);
        let b = '';
        [[60, 'すな', 'つぶが おおきい', '#a8801e'], [580, 'こまかい つち', 'つぶが ちいさい', RG.soilDk]].forEach(([x, nm, sub, col], i) => {
          b += g(text(x + BW / 2, 460, nm, { size: 54, w: 900, fill: col }) + text(x + BW / 2, 520, sub, { size: 34, w: 900, fill: C.muted }), { o: prog(t, (i ? c2 : c1) + 0.2, 0.4) });
          const tt = i ? c2 + 0.6 : t0, pour = win(t, tt - 0.3, i === 0 ? tt + 2.4 : 1e9, 0.3), ff = i ? prog(t, tt, 34) : fS;
          if (i === 1) { const pool = clamp((t - tt) / 3) * 24; b += `<rect x="${x + 8}" y="${Y - pool}" width="${BW - 16}" height="${pool + 6}" rx="8" fill="${RG.water}" opacity="${prog(t, tt, 0.5)}"/>`; }
          b += i === 0 ? soilBox('skSv', x, Y, BW, H, 32, ff, { c1: RG.sandG, c2: RG.sandG2, dry: '#fbf3dc', seed: 31 }) : soilBox('skTv', x, Y, BW, H, 12, ff, { seed: 32 });
          for (let k = 0; k < 5; k++) { const f = (t * 1.6 + k / 5 + i * 0.37) % 1; b += dropG(x + 60 + k * 80, Y - 40 + f * 30 - (i === 1 ? clamp((t - tt) / 3) * 24 : 0), 10, RG.water, pour * Math.min(1, f * 4, (1 - f) * 4)); }
        });
        const outO = prog(t, t0 + 2.8, 0.4);
        for (let k = 0; k < 4; k++) { const f = (t * 1.2 + k / 4) % 1; b += dropG(60 + 80 + k * 95, Y + H + 20 + f * 50, 10, RG.water, outO * (1 - f)); }
        b += pop(badge('はやい', { fill: RG.waterDk, size: 46, pad: 40 }), t, t0 + 2.9, 60 + BW / 2, 1060);
        b += pop(badge('ゆっくり', { fill: RG.soilDk, size: 46, pad: 40 }), t, c2 + d2 * 0.6, 580 + BW / 2, 1060);
        out += g(b, { o: bO });
      }
      out += kidShow('K', t, 960, 1260, { s: 0.5, start: c3 - 0.8, n: 0, bubble: false }) + talkBubble('K', 690, 1200, 905, 1170, 44);
      return out;
    },
    // 3. 水面から蒸発して水蒸気に。水たまりが小さくなる
    sky(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1;
      const day = eio(prog(t, c1 + 0.3, d1 - 0.2));
      let out = skyG('yskyv', mix('#7fc4ee', '#7f9ed6', day * day), mix('#dcf1fb', '#ffd7a6', day * day), { w: W, h: 1920 });
      const sx = lerp(160, 920, day), sy = 600 - 140 * Math.sin(Math.PI * day);
      out += sunG(sx, sy, 56, t, 1);
      out += tree(990, 810, 1.3, '#4a9a54');
      out += yardV(RG.yard);
      const PX = 420, PY = 1030, rx = lerp(300, 100, day);
      out += `<ellipse cx="${PX}" cy="${PY}" rx="${360}" ry="${66}" fill="${RG.yardWet}" opacity="${0.85 * (1 - day)}"/>`;
      out += puddleG(PX, PY, rx, rx * 0.17);
      const k0 = eo(prog(t, c0 + 0.2, 1.6));
      for (let i = 0; i < 5; i++) out += vaporG(PX + (i - 2) * rx * 0.42, PY - 14, (280 + (i % 2) * 50) * k0, t, prog(t, c0 + 0.1 + i * 0.12, 0.4) * 0.95, '#ffffff', 9);
      out += pop(pill('そらへ もどる', { col: '#3d8fc4', size: 46 }), t, c0 + 0.6, 300, 450, { end: c1 - 0.2 });
      const zO = win(t, c0 + d0 * 0.3, c1 - 0.1, 0.35);
      if (zO > 0) {
        const ZX = 800, ZY = 600, ZR = 170, WY = ZY + 30;
        let z = `<line x1="${PX + rx * 0.7}" y1="${PY - 20}" x2="${ZX - ZR * 0.5}" y2="${ZY + ZR * 0.85}" stroke="${C.ink}" stroke-width="4" stroke-dasharray="10 10" opacity="0.6"/>`;
        z += `<clipPath id="yzv"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><g clip-path="url(#yzv)"><rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#eef8fe"/><path d="M ${ZX - ZR} ${WY} q 40 -10 80 0 t 80 0 t 80 0 t 80 0 t 80 0 L ${ZX + ZR} ${ZY + ZR} L ${ZX - ZR} ${ZY + ZR} Z" fill="${RG.waterLt}"/>`;
        for (let i = 0; i < 12; i++) z += `<circle cx="${ZX - 140 + (i % 6) * 56 + Math.sin(t * 5 + i) * 6}" cy="${WY + 40 + Math.floor(i / 6) * 56 + Math.cos(t * 4.3 + i * 2) * 6}" r="12" fill="${RG.water}"/>`;
        for (let i = 0; i < 5; i++) { const f = (t * 0.33 + i / 5) % 1, x = ZX - 120 + i * 60 + Math.sin(f * 7 + i) * 14; z += `<circle cx="${x}" cy="${WY - 6 - f * 170}" r="${12 - f * 3}" fill="${RG.water}" opacity="${(1 - f) * 0.9}"/>`; }
        z += `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ink}" stroke-width="7"/>`;
        z += pop(pill('じょうはつ', { col: RG.waterDk, size: 44 }), t, c0 + d0 * 0.5, ZX, ZY - ZR - 10);
        z += tag(ZX + 60, ZY - 70, ZX + 40, ZY + ZR + 60, 'すいじょうき', prog(t, c0 + d0 * 0.7, 0.3), { col: '#3d8fc4', size: 38 });
        out += g(z, { o: zO });
      }
      out += pop(pill('だんだん ちいさく なる', { col: RG.waterDk, size: 42 }), t, c1 + d1 * 0.3, 540, 850, { end: cue(2) - 0.1 });
      out += kidShow('B', t, 900, 1250, { s: 0.5, start: cue(2) - 0.8, n: 0, look: [-8, 2], side: 'left' });
      return out;
    },
  },
  outro(t) {
    let out = skyG('oskyv', '#7fc4ee', '#dcf1fb', { w: W, h: 1920 }) + yardV(RG.yard) + puddleG(540, 1080, 150, 26) + `<rect width="${W}" height="1920" fill="#000" opacity="0.22"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(big(0, 0, 'つちに しみこんだり', 66, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big(0, 0, 'そらへ もどったり！', 84, RG.waterDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('みずたまりの みずは くちに いれないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
