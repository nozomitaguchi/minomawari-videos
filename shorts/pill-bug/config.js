// ダンゴムシ ショート：縦の画面（1080×1920）用に描いた場面。道具（ダンゴムシ・ゆび・アリ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff', ol = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="${ol}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const PAPERV = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const groundV = (gy = 1000, stone = true) => `<rect width="${W}" height="1920" fill="#eaf3e1"/><rect y="${gy}" width="${W}" height="${1920 - gy}" fill="${GROUND.soil}"/>` +
  `<path d="M 0 ${gy} Q 270 ${gy - 16} 540 ${gy} T ${W} ${gy}" fill="${GROUND.soil}"/>` +
  leaf(120, gy + 50, 1.0, 12) + leaf(930, gy + 70, 1.1, -18, GROUND.leaf2) + leaf(700, gy + 160, 0.9, 30) + leaf(300, gy + 190, 1, -8, GROUND.leaf2) +
  (stone ? `<ellipse cx="960" cy="${gy - 10}" rx="160" ry="80" fill="${GROUND.stone}"/><ellipse cx="930" cy="${gy - 40}" rx="95" ry="26" fill="#bdb8ae"/>` : '');
// アリと いっしょの へや（まん中が 0,0）
function arena(t, cous, c1, c2) {
  let s = `<circle r="250" fill="#e3cfa9" stroke="#b8946a" stroke-width="10"/>`;
  const rolled = !cous && t > c2 - 0.6;
  s += rolled ? pillSide(0, 40, 230, 1, { t }) : pillTop(0, 0, 220, { t, cousin: cous, walk: cous ? 0.5 : 0.3 });
  const nA = cous ? 6 : 2, bite = t > c2 + 0.2;
  for (let i = 0; i < nA; i++) {
    const ang = i / nA * Math.PI * 2 + t * 0.3 * (bite ? 0 : 1) + (cous ? 0 : 1.2);
    const rr = bite && cous ? 120 : 190;
    s += g(antIcon(0.9), { x: Math.cos(ang) * rr, y: Math.sin(ang) * rr * 0.8, r: ang * 57 + (bite ? 0 : -90) });
    if (bite && cous) s += g(text(0, 0, 'がぶっ', { size: 34, w: 900, fill: C.redUi }), { x: Math.cos(ang) * 215, y: Math.sin(ang) * 185, o: 0.5 + 0.5 * Math.sin(t * 8 + i) });
  }
  return s;
}

// 子ども（本編の sister / brother / chameleon）。x, y は足もと
function kidV(who, t, x, y, sc, start, look = [0, 0]) {
  const T = talking(who), f = who === 'S' ? sister : brother;
  const body = who === 'K' ? chameleon(NOW.t, { holdLens: true, mouth: T ? 'open' : 'smile' }) : f(NOW.t, { pose: T ? (who === 'B' ? 'cheer' : 'point') : 'stand', eyes: 'wide', mouth: T ? 'open' : 'smile', talk: T, look, hop: T && who === 'B' ? Math.abs(Math.sin(NOW.t * 9)) * 14 : 0 });
  return pop(`<g transform="scale(${sc})">${body}</g>`, t, start, x, y);
}

window.SHORT = {
  words: ['くるん', 'ボール', 'かたい殻', 'やわらかい', 'おなかをかくし', '触角', 'たたみます', 'まんまるの球', '丸くなれない', 'たくさんおそわれ', 'つるつる'],
  capMax: 11,
  override: {
    // 1. さわると くるんと まるくなる
    hook(t) {
      const c1 = cue(1), c3 = cue(3);
      let out = groundV(1080, false);
      const roll = eio(prog(t, c1 + 1.6, 0.6));
      const walkX = lerp(380, 620, clamp((t - 0.4) / Math.max(1, c1 + 1.4 - 0.4)));
      out += pillSide(walkX, 1082, 600, roll, { t, walk: roll > 0 ? 0 : 1 });
      const fd = prog(t, c1 + 0.4, 1.0), fu = prog(t, c1 + 1.9, 0.8);
      const fy = lerp(560, 975, eio(fd)) - lerp(0, 450, eio(fu));
      if (fd > 0 && fu < 1) out += g(finger(walkX + 130, fy, 1.1), { o: Math.min(fd * 3, 1 - fu) });
      out += g(big('くるん', 76, '#fff', C.ochre), { x: walkX + 60, y: 760, o: win(t, c1 + 1.8, c1 + 3.6, 0.2) });
      out += kidV('S', t, 160, 1250, 0.5, cue(2) - 0.9, [7, 4]);
      out += sayBubble('S', 330, 860, { tail: 'left' });
      out += pop(text(0, 0, '？', { size: 220, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"' }), t, c3 + 0.3, 700, 620);
      return out;
    },
    // 2. せなかは かたい殻、おなかは やわらかい。敵が来ると 丸くなって おなかを かくす
    guard(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = PAPERV;
      const aO = 1 - prog(t, c2 - 0.4, 0.4);
      if (aO > 0) {
        let a = pop(pillSide(0, 0, 860, 0, { t, walk: 0.3, glowBack: win(t, c0 + 0.6, c1 - 0.2, 0.3), glowBelly: prog(t, c1 + 0.4, 0.4) }), t, 0.2, 490, 900);
        a += pop(badge('かたい から', { fill: PB.dark, size: 54, pad: 46 }), t, c0 + 1.0, 540, 470);
        a += pop(badge('やわらかい おなか', { fill: C.redUi, size: 54, pad: 46 }), t, c1 + 0.6, 540, 1110);
        out += g(a, { o: aO });
      }
      const bO = prog(t, c2 - 0.4, 0.4);
      if (bO > 0) {
        let b = groundV(1000, false);
        const roll = eio(prog(t, c2 + 1.6, 0.6));
        b += pillSide(640, 1002, 440, roll, { t, walk: roll > 0 ? 0 : 0.8, glowBelly: win(t, c2 + 0.6, c2 + 1.8, 0.2) });
        const ax = lerp(-80, 290, eo(prog(t, c2, 2.0)));
        b += g(antIconR(2.4), { x: ax, y: 960 });
        b += pop(badge('てき', { fill: C.redUi, size: 46, pad: 40 }), t, c2 + 0.6, 220, 820, { end: c2 + 2.4 });
        b += g(badge('おなかを かくす', { fill: C.redUi, size: 50, pad: 44 }), { x: 540, y: 470, o: win(t, c2 + 2.2, c2 + 5.0, 0.3) });
        b += g(badge('かたい からで まもる', { fill: PB.dark, size: 50, pad: 44 }), { x: 540, y: 470, o: prog(t, c2 + 5.0, 0.3) });
        b += kidV('B', t, 920, 1250, 0.46, cue(3) - 0.9);
        b += sayBubble('B', 800, 760, { tail: 'right' });
        out += g(b, { o: bO });
      }
      return out;
    },
    // 3. 触角を たたみ、脚を しまって、すき間のない まんまるの 球
    ball(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = PAPERV + `<rect y="1000" width="${W}" height="920" fill="${GROUND.soil}"/>`;
      const bend = lerp(0.35, 0.72, eio(prog(t, 0.3, 2.0)));
      const ak = eio(prog(t, c0 + 0.8, 1.4));
      const lk = Math.max(bend, eio(prog(t, c0 + 2.4, 1.4)));
      const fin = eio(prog(t, c1 + 0.2, 1.0));
      out += pillSide(540, 1002, 900, lerp(bend, 1, fin), { t, legsK: lk, antK: Math.max(ak, fin) });
      out += g(badge('しょっかくは あたまの くぼみへ', { fill: C.ochre, size: 44, pad: 40 }), { x: 540, y: 460, o: win(t, c0 + 0.6, c1 - 0.2, 0.3) });
      out += g(badge('あしは おなかの みぞへ', { fill: C.blueUi, size: 44, pad: 40 }), { x: 540, y: 1130, o: win(t, c0 + 2.4, c1 + 0.4, 0.3) });
      out += pop(badge('すきまの ない まんまるの たま', { fill: C.accent, size: 46, pad: 40 }), t, c1 + 1.2, 540, 460);
      out += kidV('K', t, 880, 1250, 0.5, cue(2) - 0.9);
      out += sayBubble('K', 790, 1110, { tail: 'right' });
      return out;
    },
    // 4. アリと いっしょにすると、丸くなれない なかまの方が おそわれた。丸い体は つるつる
    ants(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = PAPERV;
      const aO = 1 - prog(t, c2 - 0.3, 0.4);
      if (aO > 0) {
        let a = pop(arena(t, false, c0, c1), t, c0 + 0.6, 360, 650, { s: 0.76 }) + pop(arena(t, true, c0, c1), t, c0 + 1.4, 360, 1050, { s: 0.76 });
        a += pop(badge('アメリカの けんきゅう', { fill: C.blueUi, size: 38, pad: 34 }), t, c0 + 0.2, 540, 430, { end: c1 + 0.6 });
        a += g(text(0, -24, 'ダンゴムシ', { size: 46, w: 900 }), { x: 820, y: 650, o: prog(t, c0 + 1.0, 0.3) });
        a += g(text(0, -24, 'まるく なれない', { size: 40, w: 900, fill: '#7a6a58' }) + text(0, 30, 'なかま', { size: 40, w: 900, fill: '#7a6a58' }), { x: 840, y: 1040, o: prog(t, c0 + 1.8, 0.3) });
        a += pop(badge('まるく なって まもる', { fill: C.accent, size: 36, pad: 30 }), t, c1 + 0.4, 830, 740);
        a += pop(badge('たくさん おそわれた', { fill: C.redUi, size: 40, pad: 34 }), t, c1 + 1.0, 830, 1150);
        out += g(a, { o: aO });
      }
      const bO = prog(t, c2 - 0.3, 0.4);
      if (bO > 0) {
        let b = `<rect y="1060" width="${W}" height="860" fill="${GROUND.soil}"/>`;
        b += pillSide(540, 1062, 900, 1, { t });
        const R0 = 900 / (2 * Math.PI * 0.985), BC = 1062 - R0;
        b += `<path d="M ${540 - R0 * 0.6} ${BC - R0 * 0.6} A ${R0 * 0.85} ${R0 * 0.85} 0 0 1 ${540 + R0 * 0.1} ${BC - R0 * 0.85}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.6"/>`;
        const p = ((t - c2) * 0.45) % 1, ang = -Math.PI * 0.55 + p * Math.PI * 0.55;
        b += g(antIconR(1.3), { x: 540 + Math.cos(ang) * (R0 + 26), y: BC + Math.sin(ang) * (R0 + 26), r: ang * 57 + 90 });
        b += pop(badge('つるつる', { fill: C.blueUi, size: 56, pad: 46 }), t, c2 + 0.6, 540, 520);
        b += pop(badge('かみつく ところが ない', { fill: C.redUi, size: 46, pad: 40 }), t, c2 + 2.4, 540, 1180);
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
    let out = groundV(1060, false);
    [[200, 1062, 300], [860, 1062, 380]].forEach(([x, y, L], i) => { out += pop(pillSide(0, 0, L, 1, { t }), t, 0.2 + i * 0.2, x, y); });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('やわらかい おなかを かくして', 64), { x: 540, y: 690, o: prog(t, 0.3, 0.3) });
    out += g(big('からだを まもる！', 90, '#ffd21f'), { x: 540, y: 840, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
