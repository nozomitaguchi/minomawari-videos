// ガタンゴトン ショート：縦の画面（1080×1920）用に描いた場面。道具（せんろ・レール・つなぎめ・しゃりん・でんしゃ・おんどけい）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
// そら と おか（縦の画面いっぱい）。Y：せんろの レールの うえ
function sceneryV(off, Y) {
  let o = `<rect width="${W}" height="1920" fill="${R.sky}"/>` + cloud(mod(300 - off * 0.05, 1500) - 200, 520, 0.7, '#fff', 0.85) + cloud(mod(900 - off * 0.05, 1500) - 200, 600, 0.5, '#fff', 0.8);
  for (let i = 0; i < 4; i++) { const x = mod(i * 420 - off * 0.2, 1680) - 300; o += `<ellipse cx="${f1(x)}" cy="${Y + 40}" rx="300" ry="${140 + (i % 2) * 50}" fill="${i % 2 ? R.hill : R.hill2}"/>`; }
  o += `<rect x="0" y="${Y + 20}" width="${W}" height="${1920 - Y}" fill="#9fd08f"/>`;
  for (let i = 0; i < 3; i++) { const x = mod(i * 560 - off * 0.7, 1680) - 300; o += `<rect x="${f1(x)}" y="${Y - 330}" width="12" height="360" fill="#8d949b"/><rect x="${f1(x - 6)}" y="${Y - 300}" width="70" height="8" fill="#8d949b"/>`; }
  return o;
}
const ground = Y => `<rect width="${W}" height="1920" fill="${R.sky}"/><rect x="0" y="${Y + 60}" width="${W}" height="${1920 - Y - 60}" fill="#9fd08f"/>`;
// おとの なみ（つなぎめから ひろがる）
const waves = (JX, Y, age) => {
  let o = '';
  if (age > 0 && age < 2.2) for (let i = 0; i < 3; i++) { const k = mod(age * 1.6 + i / 3, 1); o += `<path d="M ${JX - 70 - k * 90} ${Y - 30 - k * 70} Q ${JX} ${Y - 80 - k * 120} ${JX + 70 + k * 90} ${Y - 30 - k * 70}" fill="none" stroke="${R.snd}" stroke-width="8" stroke-linecap="round" opacity="${f1((1 - k) * (1 - prog(age, 1.6, 0.6)))}"/>`; }
  return o;
};
// しゃりんが みぎへ ころがる（tHit に つなぎめ JX を とおる）
function rollWheel(t, tHit, JX, Y, rr = 130, sp = 420) {
  const wx = JX + (t - tHit) * sp;
  if (wx < -300 || wx > W + 300) return '';
  const dip = Math.max(0, 1 - Math.abs(wx - JX) / 30) * 7;
  return `<rect x="${f1(wx - 230)}" y="${f1(Y - rr - 36 + dip)}" width="460" height="64" rx="24" fill="${R.under}"/>` + g(wheel(rr, (wx / rr) * 180 / Math.PI), { x: wx, y: Y - rr + dip });
}

window.SHORT = {
  words: ['ガタンゴトン', 'ガタン', 'レール', 'つなぎ目', 'すき間', '車輪', '暑い', '寒い', 'のびて', 'ちぢむ', 'ちぢんで', 'ゆとり', '夏の昼', '冬の朝'],
  capMax: 11,
  override: {
    // 1. でんしゃに のると ガタンゴトン。どこから なって いる？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), Y = 900;
      const off = 520 * t;
      let out = sceneryV(off, Y) + trackSide(Y, { off, pitch: 420 });
      const bob = Math.abs(Math.sin(t * Math.PI * 2)) < 0.25 ? 2 : 0;
      out += g(train(off / 30 * 180 / Math.PI), { x: 70, y: Y - bob, s: 0.64 });
      // さく（こどもは さくの そとから みる）
      out += `<rect x="0" y="${Y + 150}" width="${W}" height="10" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/><rect x="0" y="${Y + 186}" width="${W}" height="10" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/>`;
      for (let x = 30; x < W; x += 110) out += `<rect x="${x}" y="${Y + 128}" width="16" height="96" rx="4" fill="#f4f1ea" stroke="#b9b4aa" stroke-width="2"/>`;
      // ガタン ゴトン
      const ph = mod(t - c0 - 0.2, 1.0), on = t > c0 + 0.2 && t < c2 - 0.2 ? 1 : 0;
      if (on) out += gatan(330, 560, ph, 'ガタン', { size: 80, life: 0.5 }) + gatan(730, 540, ph - 0.5, 'ゴトン', { size: 80, life: 0.5 });
      out += kidShow('S', t, 130, 1250, { s: 0.5, start: 0.1, n: 0, look: [8, -4], bubble: false });
      out += kidShow('B', t, 300, 1250, { s: 0.5, start: 0.3, n: 1, look: [8, -4], side: 'right', size: 40 });
      // どこから？
      out += pop(bigQ(150), t, c2 + 0.2, 540, 610);
      out += lab(540, 450, 'どこから なって いる？', prog(t, cueF(2, 0.45), 0.3), { size: 54, col: C.redUi });
      return out;
    },
    // 2. レールは なんぼんも つないで ある。つなぎめの すきまに しゃりんが あたって ガタン
    joint(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), Y = 880, JX = 540;
      let out = `<rect width="${W}" height="1920" fill="${R.sky}"/>`;
      // A：ひきの え
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        const sp = prog(t, cueF(0, 0.5), 0.5), P = 300, X0 = 90;
        let a = `<rect x="0" y="${Y + 40}" width="${W}" height="${1920 - Y}" fill="#9fd08f"/>` + trackSide(Y, { pitch: P, gap: 10 * sp, h: 30, x0: X0 });
        for (let k = 0; k < 4; k++) {
          const x = X0 + k * P, kk = prog(t, cueF(0, 0.55) + k * 0.18, 0.3);
          if (k < 3) a += g(`<path d="M ${x + 14} ${Y - 36} v -18 h ${P - 28} v 18" fill="none" stroke="${C.accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + ctext(x + P / 2, Y - 92, '1ぽん', { size: 42, w: 900, fill: C.accent }), { o: kk });
          a += g(`<path d="M ${x} ${Y - 8} l -14 -26 h 28 Z" fill="${R.snd}"/>`, { o: kk });
        }
        a += lab(540, 560, 'ながい 1ぽんの てつ？', win(t, c0 + 0.4, cueF(0, 0.48), 0.3), { size: 52 });
        a += lab(540, 560, 'なんぼんも つないで ある', prog(t, cueF(0, 0.6), 0.3), { size: 52, col: C.accent });
        out += g(a, { o: aO });
      }
      // B：よりの え
      const bO = prog(t, c1 - 0.3, 0.4);
      if (bO > 0) {
        let b = ground(Y) + bedBig(Y) + jointBig(JX, Y, 26);
        b += `<rect x="${JX - 50}" y="${Y - 20}" width="100" height="96" rx="16" fill="none" stroke="${R.snd}" stroke-width="${f1(8 + 3 * Math.sin(t * 6))}" opacity="${f1(win(t, c1 + 0.3, c2 - 0.2, 0.3))}"/>`;
        b += tag(JX - 40, Y + 30, 260, 1150, 'つなぎめ', prog(t, c1 + 0.3, 0.3) * (1 - prog(t, c2 + 0.2, 0.3)), { size: 50 });
        b += tag(JX, Y + 10, 800, 1150, 'すきま', prog(t, cueF(1, 0.55), 0.3) * (1 - prog(t, c2 + 0.2, 0.3)), { size: 50, col: R.snd });
        const tHit = cueF(2, 0.6);
        if (t > c2 - 0.3) b += rollWheel(t, tHit, JX, Y);
        b += waves(JX, Y, t - tHit);
        b += burst(JX, 520, 'ガタン！', t, tHit, { col: R.snd, size: 96, shake: t - tHit < 0.4 ? 5 : 0 });
        out += g(b, { o: bO });
      }
      return out;
    },
    // 3. どうして すきまを あける？ あついと のびて、さむいと ちぢむ。なつの ひるは せまく、ふゆの あさは ひろく。すきまは のびる ぶんの ゆとり
    gap(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), Y = 900, JX = 540;
      let out = `<rect width="${W}" height="1920" fill="${R.sky}"/>`;
      // A：つなぎめの おおきい え と おんど
      const aO = 1 - prog(t, c2 - 0.5, 0.4);
      if (aO > 0) {
        const hot = win(t, cueF(1, 0.12), cueF(1, 0.5), 0.9), cold = win(t, cueF(1, 0.56), cueE(1) + 0.6, 0.9), T = hot - cold;
        const gw = 26 - 18 * hot + 20 * cold;
        let a = ground(Y) + bedBig(Y) + jointBig(JX, Y, gw, { tint: T });
        a += pop(bigQ(150), t, cueF(0, 0.3), JX, 640, { end: c1 - 0.1 }) + lab(JX, 460, 'どうして すきまを あける？', win(t, cueF(0, 0.4), c1 - 0.2, 0.3), { size: 50, col: C.redUi });
        const th = prog(t, c1 - 0.1, 0.4);
        if (th > 0) {
          a += g(thermo(0.5 + 0.45 * T, 1.0), { x: 140, y: 640, o: th });
          a += g(sunIcon(1.0), { x: 900, y: 620, o: hot * th, s: 0.8 + 0.2 * hot }) + g(snowIcon(1.0), { x: 900, y: 620, o: cold * th, s: 0.8 + 0.2 * cold });
          if (hot > 0.05) a += g(arrow2(JX - 330, Y - 60, JX - 90, Y - 60, R.hot, 16) + arrow2(JX + 330, Y - 60, JX + 90, Y - 60, R.hot, 16), { o: hot * th });
          if (cold > 0.05) a += g(arrow2(JX - 90, Y - 60, JX - 330, Y - 60, R.cold, 16) + arrow2(JX + 90, Y - 60, JX + 330, Y - 60, R.cold, 16), { o: cold * th });
          a += lab(JX, 460, 'あつい → のびる', hot * th, { size: 60, col: '#d4551f' }) + lab(JX, 460, 'さむい → ちぢむ', cold * th, { size: 60, col: '#2a7cc0' });
        }
        out += g(a, { o: aO });
      }
      // B：なつの ひる と ふゆの あさ（うえ と した）
      const bO = win(t, c2 - 0.2, c3 + 0.2, 0.4);
      if (bO > 0) {
        const mk = (hotSide, k) => {
          const gw = hotSide ? lerp(26, 8, k) : lerp(26, 46, k), bg = hotSide ? '#ffe9cf' : '#dcecfa';
          let c = `<rect x="-380" y="-200" width="760" height="400" rx="28" fill="${bg}" filter="url(#shadow)"/>`;
          c += `<rect x="-380" y="96" width="760" height="104" fill="${R.stone}" opacity="0.9"/>`;
          c += `<rect x="-250" y="56" width="120" height="50" rx="8" fill="${R.tie}"/><rect x="130" y="56" width="120" height="50" rx="8" fill="${R.tie}"/>`;
          c += jointBig(0, 0, gw, { tint: hotSide ? 0.9 * k : -0.9 * k, x1: -372, x2: 372 });
          c += g(hotSide ? sunIcon(0.62) : snowIcon(0.62), { x: 300, y: -130 });
          c += text(-340, -140, hotSide ? 'なつの ひる' : 'ふゆの あさ', { size: 50, w: 900, anchor: 'start', fill: hotSide ? '#d4551f' : '#2a7cc0' });
          c += `<path d="M ${-gw / 2} -12 v -34 M ${gw / 2} -12 v -34" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
          c += g(ctext(0, -78, hotSide ? 'すきまが せまい' : 'すきまが ひろい', { size: 42, w: 900 }), { o: prog(k, 0.6, 0.4) });
          return `<clipPath id="gpv${hotSide ? 1 : 0}"><rect x="-380" y="-200" width="760" height="400" rx="28"/></clipPath><g clip-path="url(#gpv${hotSide ? 1 : 0})">${c}</g>`;
        };
        out += g(pop(mk(true, eio(prog(t, cueF(2, 0.1), 1.4))), t, c2 - 0.1, 540, 620) + pop(mk(false, eio(prog(t, cueF(2, 0.55), 1.4))), t, cueF(2, 0.45), 540, 1050), { o: bO });
      }
      // C：すきまは のびる ぶんの ゆとり
      const cO = prog(t, c3 - 0.1, 0.4);
      if (cO > 0) {
        const br = 0.5 + 0.5 * Math.sin((t - c3) * 2.4), gw = lerp(8, 44, br), T = lerp(0.8, -0.8, br);
        let c = ground(Y) + bedBig(Y) + jointBig(JX, Y, gw, { tint: T });
        c += `<path d="M ${JX - gw / 2} ${Y - 14} v -40 M ${JX + gw / 2} ${Y - 14} v -40" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
        c += g(arrow2(JX - 300, Y - 80, JX - 70, Y - 80, R.hot, 14) + arrow2(JX + 300, Y - 80, JX + 70, Y - 80, R.hot, 14), { o: br });
        out += g(c, { o: cO });
        out += kidShow('S', t, 170, 1250, { s: 0.5, start: c3 - 0.4, n: 0, side: 'right', size: 42 });
        out += burst(540, 520, 'すきま＝のびる ぶんの ゆとり', t, cueF(4, 0.35), { col: C.accent, size: 50 });
      }
      return out;
    },
  },
  outro(t) {
    let out = ground(900) + bedBig(900) + jointBig(540, 900, 26) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'しゃりんが すきまに', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'あたる おと！', { size: 96, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('せんろには ぜったいに はいらないでね', { fill: C.red, size: 34 }), t, 1.0, 540, 1130);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
