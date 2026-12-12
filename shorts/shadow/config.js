// かげ ショート：縦の画面（1080×1920）用に描いた場面。道具（ねたかげ・光の線・電球・星の紙）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff', ol = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="${ol}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const PAPERV = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const GY = 880;
const parkV = () => skyRect('skv', 0, { w: W, h: GY + 40 }) + cloud(700, 500, 0.7) + cloud(980, 640, 0.5, '#fff', 0.85) +
  `<path d="M 0 ${GY - 40} Q 540 ${GY - 110} ${W} ${GY - 50} L ${W} ${GY + 40} L 0 ${GY + 40} Z" fill="#8ccf86"/><rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${SAND}"/>`;

window.SHORT = {
  words: ['かげ', '手をふる', '同じ形', '光を通さない', '光がとどかない', '光が少ない', 'ふち', 'さえぎられ', 'なぞった線'],
  capMax: 11,
  override: {
    // 1. 晴れた日、足もとから かげ。手をふると、かげも手をふる。どうして同じ形？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = SDEFS + parkV() + sunDisc(150, 480, 66, 0);
      const gk = lerp(0.12, 1, eo(prog(t, c0 + 0.5, 1.8))), GX = 1.45 * gk, GY2 = 0.5 * gk, so = prog(t, 0.7, 0.5);
      out += lieShadow(tree(0, 0, 0.75, '#3f8f4a'), 860, GY + 10, GX, GY2, 0.4 * so) + tree(860, GY + 10, 0.75, '#3f8f4a');
      const wave = t >= c1 - 0.15;
      out += lyingShadow('S', 330, 1010, 0.78, GX, GY2, { pose: wave ? 'wave' : 'stand', o: 0.52 * so });
      out += kidShow('S', t, 330, 1010, { s: 0.78, start: 0, n: 0, enter: 'pop', act: 'wave', pose: wave ? 'wave' : null, look: [7, 5], bubble: false });
      out += talkBubble('S', 360, 520, 360, 640, 44);
      const lk = win(t, c0 + (cueE(0) - c0) * 0.55, c1 - 0.1, 0.3);
      out += g(badge('かげ', { fill: SHC, size: 50 }), { x: 760, y: 1210, o: lk }) + pointer(720, 1170, 640, 1110, SHC, lk);
      out += pop(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), t, c3 + 0.3, 760, 600);
      return out;
    },
    // 2. 光を通さないものに当たると、光は先へ進めない。とどかないところが かげ。黒いものではなく、光が少ない場所
    block(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const S = [540, 470], FL = 1150, BX = 540, BY = 720, BW = 70, BH = 70;
      let out = PAPERV + SDEFS;
      // ゆか
      out += `<rect x="60" y="${FL}" width="960" height="26" rx="8" fill="${WALL}" stroke="#cdbf9a" stroke-width="6"/>`;
      // とどかない場所
      const sh = prog(t, c1 - 0.1, 0.6);
      const ex = (bx, by) => S[0] + (bx - S[0]) * (FL - S[1]) / (by - S[1]);
      const lx = ex(BX - BW, BY - BH), rx = ex(BX + BW, BY - BH);
      out += `<path d="M ${BX - BW} ${BY} L ${lx} ${FL} L ${rx} ${FL} L ${BX + BW} ${BY} Z" fill="${SHC}" opacity="${0.2 * sh}"/>`;
      out += `<rect x="${lx}" y="${FL}" width="${rx - lx}" height="26" fill="${SHC}" opacity="${0.75 * sh}"/>`;
      // とどく光・止まる光
      [120, 220, 860, 960].forEach((fx, i) => { out += ray(S[0], S[1], fx, FL, eo(prog(t, c0 + 0.3 + i * 0.1, 1.5)), { seed: i }); });
      [-40, 0, 40].forEach((dx, i) => {
        const k = eo(prog(t, c0 + 0.5 + i * 0.1, 0.8));
        out += ray(S[0], S[1], BX + dx, BY - BH, k, { seed: i + 5, col: '#f28a3c' });
        const hit = prog(t, c0 + 1.3 + i * 0.1, 0.3);
        if (hit > 0) out += `<circle cx="${BX + dx}" cy="${BY - BH}" r="${10 + 8 * Math.abs(Math.sin(t * 5 + i))}" fill="#fff" stroke="#f28a3c" stroke-width="5" opacity="${hit}"/>`;
      });
      out += bulb(S[0], S[1], 46);
      out += text(700, 485, 'ひかり', { size: 40, w: 900, fill: C.ochre });
      out += pop(`<rect x="${-BW}" y="${-BH}" width="${BW * 2}" height="${BH * 2}" rx="8" fill="#b98a5a" stroke="#8a6a4a" stroke-width="6"/>`, t, 0.3, BX, BY);
      out += pop(badge('ひかりを とおさない もの', { fill: '#8a6a4a', size: 38, pad: 32 }), t, c0 + 0.8, 540, 850, { end: c1 + 0.2 });
      out += g(text(540, 1090, 'ひかりが とどかない', { size: 44, w: 900, fill: C.ink }), { o: prog(t, c1 + 0.3, 0.4) });
      out += pop(badge('かげ', { fill: SHC, size: 52, pad: 40 }), t, c1 + (cueE(1) - c1) * 0.55, 540, 1235);
      const d2 = cueE(2) - c2;
      out += pop(badge('× くろい ものが ある', { fill: '#8c8c86', size: 40 }), t, c2 + 0.1, 540, 860);
      out += pop(badge('○ ひかりが すくない ばしょ', { fill: C.accent, size: 40 }), t, c2 + d2 * 0.55, 540, 960);
      return out;
    },
    // 3. 星の形の紙。ふちをかすめた光はとどく、内がわの光はさえぎられる。かげのふちは、もののふちをなぞった線
    outline(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const sx = 150, sy = 600, px = 400, py = 740, K = 2.0, R = 90, qx = sx + (px - sx) * K, qy = sy + (py - sy) * K;
      const sp = starPts(R), sq = starPts(R * K);
      const st = prog(t, c0 + 0.6, 0.4);
      let out = PAPERV + SDEFS;
      out += `<path d="${obPath(qx, qy, sq4(220, 230))}" fill="${WALL}" stroke="#cdbf9a" stroke-width="6" stroke-linejoin="round"/>`;
      out += text(qx + 140, qy - 300, 'かべ', { size: 40, w: 900, fill: C.muted });
      out += `<g opacity="${0.62 * st}"><path d="${obPath(qx, qy, sq)}" fill="${SHC}"/></g>`;
      for (let i = 0; i < 5; i++) {
        const Q = OB(qx, qy, sq[i * 2][0], sq[i * 2][1]), k = eo(prog(t, c1 - 2.6 + i * 0.14, 1.0));
        out += ray(sx, sy, Q[0], Q[1], k, { w: 6, seed: i });
        if (k >= 1) out += `<circle cx="${Q[0]}" cy="${Q[1]}" r="10" fill="#fff" stroke="${LY}" stroke-width="5"/>`;
      }
      const IN = [[0, 0], [-22, -26], [26, 22]].map(([u, v]) => OB(px, py, u, v));
      IN.forEach(([x, y], i) => {
        const far = [sx + (x - sx) * K, sy + (y - sy) * K], o2 = prog(t, c1 + 1.0 + i * 0.1, 0.3);
        out += `<line x1="${x}" y1="${y}" x2="${far[0]}" y2="${far[1]}" stroke="#9aa0a5" stroke-width="5" stroke-dasharray="10 12" opacity="${0.75 * o2}"/>`;
      });
      out += pop(`<line x1="0" y1="32" x2="0" y2="230" stroke="#9a7438" stroke-width="9" stroke-linecap="round"/><ellipse cx="0" cy="234" rx="50" ry="12" fill="#9a7438"/><path d="${obPath(0, 0, sp)}" fill="#f28a3c" stroke="#c9652a" stroke-width="5" stroke-linejoin="round"/>`, t, c0 + 0.6, px, py);
      IN.forEach(([x, y], i) => {
        const k = eo(prog(t, c1 + 0.2 + i * 0.12, 0.7));
        out += ray(sx, sy, x, y, k, { w: 6, seed: i + 7, col: '#ffd76a' });
        if (k >= 1) out += `<circle cx="${x}" cy="${y}" r="${8 + 5 * Math.abs(Math.sin(t * 5 + i))}" fill="#fff" stroke="${C.red}" stroke-width="5"/>`;
      });
      out += bulb(sx, sy, 42);
      out += text(sx, sy + 110, 'ひかり', { size: 40, w: 900, fill: C.ochre });
      const tr = prog(t, c2 + (cueE(2) - c2) * 0.35, 0.5);
      if (tr > 0) {
        out += `<path d="${obPath(px, py, sp)}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="22 14" stroke-dashoffset="${(-t * 70).toFixed(1)}" stroke-linejoin="round" opacity="${tr}"/>`;
        out += `<path d="${obPath(qx, qy, sq)}" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="26 16" stroke-dashoffset="${(-t * 70).toFixed(1)}" stroke-linejoin="round" opacity="${tr}"/>`;
      }
      out += pop(badge('ふちを かすめた ひかりは とどく', { fill: C.ochre, size: 40, pad: 34 }), t, c0 + 2.2, 540, 450, { end: c1 + 0.1 });
      out += pop(badge('うちがわは さえぎられる', { fill: C.redUi, size: 42, pad: 36 }), t, c1 + 0.9, 540, 450, { end: c2 + 0.1 });
      out += pop(badge('もののふちを なぞった せん', { fill: C.accent, size: 44, pad: 38 }), t, c2 + (cueE(2) - c2) * 0.35, 540, 450);
      out += kidShow('B', t, 150, 1255, { s: 0.48, start: cue(3) - 0.9, n: 0, bubble: false, look: [8, -4] });
      out += talkBubble('B', 260, 1000, 190, 1060, 40);
      return out;
    },
  },
  outro(t) {
    let out = SDEFS + parkV() + sunDisc(150, 480, 66, 0) + lyingShadow('S', 330, 1010, 0.78, 1.45, 0.5, { pose: 'wave', o: 0.52 }) + kidShow('S', t + 99, 330, 1010, { s: 0.78, start: 0, n: 0, pose: 'wave', bubble: false }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.35"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('まっすぐ すすむ ひかりを', 66), { x: 540, y: 680, o: prog(t, 0.3, 0.3) });
    out += g(big('からだが さえぎるから！', 74, '#ffd21f'), { x: 540, y: 820, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
