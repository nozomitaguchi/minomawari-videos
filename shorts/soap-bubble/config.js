// シャボン玉 ショート：縦の画面（1080×1920）用に描いた場面。道具（シャボン玉・まく・輪・矢印）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff') => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#22305c" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const PAPERV = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
// 縦の画面の外（空としばふ）
const outdoorV = (id, t = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SB.sky}"/><stop offset="1" stop-color="${SB.sky2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>` +
  cloud(860 + Math.sin(t * 0.3) * 20, 470, 0.8, '#fff', 0.85) + cloud(170 + Math.sin(t * 0.25 + 1) * 20, 560, 0.55, '#fff', 0.8) +
  `<ellipse cx="540" cy="1560" rx="1100" ry="400" fill="${SB.grass}"/><ellipse cx="200" cy="1600" rx="700" ry="380" fill="${SB.grassDk}" opacity="0.5"/>`;

window.SHORT = {
  words: ['ぐにゃっと', 'まんまる', 'まく', '引っぱられて', 'ちぢもう', '空気の量', '変わりません', 'ちぢんで', 'おし返します', 'いちばん小さく', 'まるい玉', '星の輪'],
  capMax: 11,
  override: {
    // 1. ふくと ぐにゃっと のびる。はなれると まんまる
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1;
      let out = outdoorV('hkv', t);
      const SX = 230, SY = 1250, S = 0.72, RX = SX + 136, RY = SY - 248, RYR = 62;
      const td = c1 + d1 * 0.22;
      const blowing = t > c0 + d0 * 0.1 && t < td;
      for (let i = 0; i < 6; i++) {
        const st = td + 1.0 + i * 0.55, k = t - st; if (k <= 0) continue;
        const x = 520 + rnd(i, 3) * 480 + Math.sin(t * 0.9 + i * 2) * 22, y = 980 - k * (26 + rnd(i, 4) * 22) - rnd(i, 5) * 260;
        out += bub(x, y, 22 + rnd(i, 6) * 26, { o: clamp(k * 2) * clamp((y - 420) / 120) });
      }
      if (t < td) {
        const gk = eo(prog(t, c0 + d0 * 0.12, d0 * 0.75)), len = 30 + 400 * gk;
        out += blownFilm(RX, RY, RYR, len, gk, t);
      } else {
        const tau = t - td, R = 120, e = 0.85 * Math.exp(-2.0 * tau) * Math.cos(7.5 * tau);
        const mv = eo(clamp(tau / 3.2)), cx = lerp(RX + 150, 660, mv) + Math.sin(t * 0.8) * 12, cy = lerp(RY, 700, mv) + Math.sin(t * 1.1) * 10;
        out += bub(cx, cy, R, { rx: R * (1 + e), ry: R / (1 + e) });
        out += burst(RX + 30, RY, 50 + tau * 100, '#fff', clamp(1 - tau * 3), 8);
      }
      out += kidShow('S', t, SX, SY, { s: S, start: -1, n: 0, pose: 'point', mouth: blowing ? 'o' : 'smile', eyes: t > td ? 'wide' : 'open', look: t > td ? [8, -6] : [6, 0], bubble: false });
      out += sideRing(RX, RY, 20, RYR, SX + 125.6 * S, SY - 281 * S + Math.sin(t * 2.2) * 3 * S);
      if (blowing) for (let i = 0; i < 3; i++) { const f = ((t * 1.6 + i / 3) % 1), mx = SX + 80 * S, my = SY - 300 * S; out += `<line x1="${mx + f * 50}" y1="${my - 10 + i * 10}" x2="${mx + f * 50 + 20}" y2="${my - 10 + i * 10}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${Math.sin(f * Math.PI) * 0.9}"/>`; }
      out += pop(olText(0, 0, 'ぐにゃ〜', { size: 70 }), t, c0 + d0 * 0.4, 640, 820, { end: td });
      out += pop(olText(0, 0, 'まんまる！', { size: 76, ol: SB.pull }), t, td + 0.9, 660, 500, { end: cue(3) });
      out += kidShow('B', t, 880, 1250, { s: 0.55, start: cue(2) - 0.9, n: 1, look: [-7, -8], side: 'left' });
      out += pop(olText(0, 0, '？', { size: 200, ol: SB.filmDk, sw: 16 }), t, cue(3) + 0.3, 660, 500);
      return out;
    },
    // 2. 糸のかたがわの まくを わると、のこった まくが 糸を引っぱる
    thread(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), c3 = cue(3), d3 = cueE(3) - c3;
      let out = PAPERV;
      const CX = 540, CY = 780, R = 280, LX = CX - R * Math.cos(0.17), RX = CX + R * Math.cos(0.17), TY = CY + R * Math.sin(0.17);
      const tp = c0 + d0 * 0.85;
      const k = back(prog(t, tp + 0.12, 0.5));
      const sway = Math.sin(t * 1.7) * 10 * (1 - clamp(k));
      const P = (ax, ay, bx, by) => `${lerp(ax, bx, k).toFixed(1)} ${(lerp(ay, by, k) + (ay > TY ? sway : -sway * 0.3) * (1 - clamp(k))).toFixed(1)}`;
      const thr = `M ${LX.toFixed(1)} ${TY.toFixed(1)} C ${P(CX - 190, TY + 145, CX - 200, TY - 70)}, ${P(CX - 100, TY + 22, CX - 100, TY - 125)}, ${P(CX, TY + 116, CX, TY - 125)} C ${P(CX + 100, TY + 210, CX + 100, TY - 125)}, ${P(CX + 170, TY + 34, CX + 200, TY - 70)}, ${RX.toFixed(1)} ${TY.toFixed(1)}`;
      out += `<line x1="${CX}" y1="${CY + R}" x2="${CX}" y2="${CY + R + 150}" stroke="${SB.stick}" stroke-width="18" stroke-linecap="round"/>`;
      out += `<clipPath id="thv"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath><g clip-path="url(#thv)">`;
      out += `<rect x="${CX - R}" y="${CY - R}" width="${2 * R}" height="${2 * R}" fill="${SB.water}" opacity="0.8"/>`;
      out += `<path d="M ${CX - 210} ${CY - 70} Q ${CX - 170} ${CY - 190} ${CX - 35} ${CY - 225}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="0.85"/>`;
      const popK = prog(t, tp, 0.12);
      if (popK > 0) out += `<path d="${thr} L ${CX + R + 20} ${CY + R + 20} L ${CX - R - 20} ${CY + R + 20} Z" fill="${C.paper}" opacity="${popK}"/>`;
      out += `</g>`;
      out += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${SB.wand}" stroke-width="18"/><circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${SB.wandDk}" stroke-width="5" stroke-dasharray="8 14" opacity="0.55"/>`;
      out += `<path d="${thr}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="${thr}" fill="none" stroke="#d2553f" stroke-width="8" stroke-linecap="round"/>`;
      out += `<circle cx="${LX}" cy="${TY}" r="11" fill="#d2553f"/><circle cx="${RX}" cy="${TY}" r="11" fill="#d2553f"/>`;
      const lo = prog(t, 0.2, 0.3) * (1 - prog(t, tp - 0.5, 0.3));
      out += g(badge('いと', { fill: '#d2553f', size: 44, pad: 40 }), { x: 900, y: 1120, o: lo }) + pointer(860, 1090, CX + 160, TY + 60, '#d2553f', lo);
      out += g(badge('せっけんすいの まく', { fill: SB.filmDk, size: 42 }), { x: 540, y: 440, o: lo }) + pointer(540, 470, CX - 60, CY - 140, SB.filmDk, lo);
      const pk = eio(prog(t, c0 + 0.2, d0 * 0.6)), pr = 1 - prog(t, tp + 0.3, 0.4);
      if (pk > 0 && pr > 0) {
        const px = lerp(980, CX + 40, pk), py = lerp(1180, CY + 190, pk);
        out += g(`<line x1="${px}" y1="${py}" x2="${px + 160}" y2="${py + 130}" stroke="#c9a06a" stroke-width="12" stroke-linecap="round"/><path d="M ${px} ${py} l 26 8 l -12 14 Z" fill="#8a6a3a"/>`, { o: pr });
      }
      out += burst(CX + 30, CY + 185, 50 + prog(t, tp, 0.5) * 70, SB.pull, win(t, tp, tp + 0.7, 0.1));
      out += pop(olText(0, 0, 'ぱちん！', { size: 76, ol: SB.pull }), t, tp, 840, 1150, { end: c1 + 0.4, d: 0.3 });
      const ak = prog(t, tp + 0.5, 0.4);
      if (ak > 0) {
        const pl = 0.5 + 0.5 * Math.sin(t * 4);
        [-170, -85, 0, 85, 170].forEach(dx => { const yy = TY - 125 + (Math.abs(dx) > 120 ? 38 : Math.abs(dx) > 60 ? 9 : 0); out += arrow(CX + dx, yy - 26, CX + dx, yy - 110 - pl * 12, SB.pull, 11, 1, ak); });
        out += pop(olText(0, 0, 'ぴん！', { size: 76, ol: '#d2553f' }), t, tp + 0.5, 190, 560, { end: c3 - 0.3 });
        out += pop(badge('まくが ちぢもうと して ひっぱる', { fill: SB.pull, size: 44 }), t, c3 + d3 * 0.2, 540, 450);
      }
      out += kidShow('S', t, 170, 1250, { s: 0.5, start: cue(2) - 0.9, n: 0, look: [8, -6] });
      return out;
    },
    // 3. 輪からはなれると、空気をつつんだまま ちぢんで、まるい玉に
    shrink(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), d3 = cueE(3) - c3;
      let out = PAPERV;
      const WX = 110, WY = 800, RYR = 100, td = c0 + d0 * 0.12;
      const CX = 590, CY = 800, R = 190;
      if (t < td) {
        const gk = eo(prog(t, 0.1, Math.max(0.3, td - 0.2))), len = 60 + 820 * gk;
        out += blownFilm(WX, WY, RYR, len, gk, t);
      } else {
        const k = 1 - 0.55 * eio(prog(t, c1 + d1 * 0.15, d1 * 0.9)) - 0.45 * eio(prog(t, c2 + d2 * 0.2, c3 + d3 * 0.25 - c2 - d2 * 0.2));
        const fn = lumpFn(R, k, Math.sin(t * 2.4) * 0.5 * k), bob = Math.sin(t * 1.2) * 8;
        out += blob(CX, CY + bob, fn);
        const airO = prog(t, c0 + d0 * 0.4, 0.4);
        for (let i = 0; i < 16; i++) {
          const a = rnd(i, 21) * Math.PI * 2 + Math.sin(t * 0.7 + i) * 0.25, rho = 0.4 + rnd(i, 22) * 0.4;
          out += `<circle cx="${(CX + Math.cos(a) * fn(a) * rho).toFixed(1)}" cy="${(CY + bob + Math.sin(a) * fn(a) * rho).toFixed(1)}" r="12" fill="${SB.air}" opacity="${0.85 * airO}"/>`;
        }
        out += g(text(CX, CY + bob + 6, 'くうき', { size: 54, w: 900, fill: SB.filmDk }), { o: airO });
        out += burst(WX + 60, WY, 50 + (t - td) * 140, SB.film, clamp(1 - (t - td) * 2.5), 8);
        out += pop(badge('くちが とじる', { fill: SB.filmDk, size: 42 }), t, td + 0.1, 300, 470, { end: c1 - 0.3 });
        out += pop(badge('くうきの りょうは もう かわらない', { fill: C.blueUi, size: 42 }), t, c0 + d0 * 0.5, 540, 1150, { end: c1 + d1 * 0.9 });
        const pl = 0.5 + 0.5 * Math.sin(t * 4.2);
        const rO = prog(t, c1 + 0.1, 0.4) * (1 - prog(t, c3 + d3 * 0.3, 0.5));
        out += arrowsAround(CX, CY + bob, fn, { n: 8, len: 58, o: rO, pulse: pl * 16, off: 0.4 });
        out += pop(badge('まくが ちぢむ', { fill: SB.pull, size: 46, pad: 40 }), t, c1 + d1 * 0.3, 540, 450, { end: c3 + d3 * 0.3 });
        const gO = prog(t, c2 + d2 * 0.45, 0.4) * (1 - prog(t, c3 + d3 * 0.3, 0.5));
        out += arrowsAround(CX, CY + bob, fn, { n: 8, len: 46, col: SB.push, inward: false, o: gO, pulse: pl * 12, off: 0.4 + Math.PI / 8 });
        out += pop(badge('なかの くうきが おしかえす', { fill: SB.push, size: 42 }), t, c2 + d2 * 0.5, 540, 1150, { end: c3 + d3 * 0.3 });
        const fin = prog(t, c3 + d3 * 0.35, 0.4);
        if (fin > 0) {
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3, sp = prog(t, c3 + d3 * 0.35, 0.9); if (sp < 1) out += `<circle cx="${CX + Math.cos(a) * (R + 40 + 110 * eo(sp))}" cy="${CY + Math.sin(a) * (R + 40 + 110 * eo(sp))}" r="${12 * (1 - sp)}" fill="${[C.yellow, SB.pink, SB.film][i % 3]}"/>`; }
          out += pop(badge('いちばん ちいさい かたち', { fill: C.accent, size: 48, pad: 44 }), t, c3 + d3 * 0.4, 540, 1110);
          out += pop(olText(0, 0, '＝ まるい たま！', { size: 64, ol: C.accent }), t, c3 + d3 * 0.55, 540, 1210);
        }
      }
      out += g(sideRing(WX, WY, 26, RYR, WX - 10, WY + RYR + 170), { o: t < td ? 1 : lerp(1, 0.45, prog(t, td, 0.6)) });
      return out;
    },
    // 4. だから、ほしの輪でふいても、まるい玉
    star(t) {
      let out = PAPERV;
      out += wand('star', 290, 1010, 160, { film: 0.9, stick: 140, sw: 16 });
      for (let i = 0; i < 4; i++) { const f = (t - 0.3 - i * 1.4) / 4.6; out += leaving('star', 290, 1010, 760 + (i % 2) * 150, 560 + (i % 2) * 120, f, 110, i); }
      out += pop(badge('ほしの わ', { fill: SB.wandDk, size: 44, pad: 40 }), t, 0.3, 290, 780);
      out += pop(badge('でて くるのは、まるい たま', { fill: SB.filmDk, size: 46, pad: 40 }), t, cue(0) + 2.6, 540, 450);
      out += kidShow('B', t, 880, 1250, { s: 0.5, start: cue(1) - 0.9, n: 0, look: [-8, -4], side: 'left' });
      return out;
    },
  },
  outro(t) {
    let out = outdoorV('otv', t);
    [[170, 1000, 60], [900, 990, 80], [330, 1110, 40], [720, 1110, 50], [130, 420, 36], [960, 430, 44]].forEach(([x, y, r], i) => { out += pop(bub(0, 0, r), t, 0.2 + i * 0.15, x, y + Math.sin(t * 1.5 + i) * 8); });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('まくが ちぢんで', 80), { x: 540, y: 700, o: prog(t, 0.3, 0.3) });
    out += g(big('まるい たまに なる！', 80, '#ffd21f'), { x: 540, y: 850, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1250);
    return out;
  },
};
})();
