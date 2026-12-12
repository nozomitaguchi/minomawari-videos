// 冬のバチッ ショート：縦の画面（1080×1920）用。道具（ドア・手・歩く子・火花・＋−のつぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const bump = (t, t0, d) => { const k = (t - t0) / d; return k <= 0 || k >= 1 ? 0 : Math.pow(Math.sin(Math.PI * k), 2); };
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const room = (fy = 1250) => `<rect width="1080" height="1920" fill="#ffe9c7"/>` + Array.from({ length: 12 }, (_, k) => `<rect x="${k * 100}" y="0" width="50" height="${fy}" fill="#ffe1b5"/>`).join('') + `<rect x="0" y="${fy}" width="1080" height="${1920 - fy}" fill="${ST.floor}"/><rect x="0" y="${fy - 8}" width="1080" height="16" fill="${ST.floorDk}"/>`;

window.SHORT = {
  words: ['バチッ', '電気', 'たまって', 'からから', '1500ボルト', '3万5000ボルト', 'ドアノブ', 'すきま', '一気に', 'かみなり'],
  capMax: 11,
  override: {
    // 1. ドアノブに手をのばすと、さわる前にバチッ
    hook(t) {
      let out = room();
      out += door(170, 430, 560, 820, 650, 860, 46);
      const T0 = cue(0) + 0.3, hit = cue(0) + 1.5;
      const fx = lerp(1150, 760, eio(prog(t, T0, 1.2))) + (t > hit ? 40 * eo(prog(t, hit, 0.3)) : 0);
      out += handL(fx, 870, 0.75, { sleeve: ST.sweater });
      const sk = bump(t, hit, 0.45);
      out += spark(fx, 870, 700, 860, 9, 3, sk) + burst(705, 860, 110, sk);
      out += pop(BIG('バチッ！', 150, '#ff7a1a'), t, hit, 540, 620, { end: cue(2) - 0.2 });
      out += kidShow('B', t, 130, 1250, { s: 0.75, start: 0.2, n: 0 });
      out += pop(BIG('？', 200, C.ochre), t, cue(2) + 0.3, 300, 760);
      return out;
    },
    // 2. 歩くたびに、くつとゆかがくっついてはなれて、体に電気がたまる
    walk(t) {
      let out = room(1180) + `<rect x="0" y="1180" width="1080" height="80" fill="${ST.carpet}"/><rect x="0" y="1180" width="1080" height="10" fill="${ST.carpetDk}"/>`;
      out += walker(540, 1185, 1.35, t * 5.2, 1);
      const n = Math.floor(clamp((t - cue(0) - 0.5) / (cueE(1) - cue(0) - 0.5)) * 18);
      for (let i = 0; i < n; i++) {
        const x = 540 + (rnd(i, 4) - 0.5) * 220, y = 640 + rnd(i, 5) * 420;
        out += g(sign(0, 0, false, 26), { x, y, s: back(clamp((t - cue(0) - 0.5 - i * (cueE(1) - cue(0) - 0.5) / 18) / 0.3)) });
      }
      const fk = win(t, cue(0) + 0.6, cue(1) + 0.2, 0.3);
      if (fk > 0) out += g(`<ellipse cx="540" cy="1188" rx="200" ry="34" fill="none" stroke="${C.red}" stroke-width="8"/>`, { o: fk });
      out += pop(badge('くつ と ゆかが くっついて はなれる', { fill: C.ink, size: 40, pad: 32 }), t, cue(0) + 0.6, 540, 460, { end: cue(1) + 0.2 });
      out += pop(badge('でんきが たまっていく', { fill: ST.minus, size: 48, pad: 38 }), t, cue(1) + 0.3, 540, 460);
      return out;
    },
    // 3. 冬の空気はからから：しめった日 1500ボルト、かわいた日 3万5000ボルト
    dry(t) {
      let out = BG('#eef4ff', '#e0eaff');
      // 上：しめった日
      const hO = prog(t, cue(1) + 0.2, 0.4);
      let h = `<rect x="70" y="420" width="940" height="360" rx="36" fill="${ST.humid}" stroke="#9cc4dc" stroke-width="6"/>`;
      for (let i = 0; i < 10; i++) h += drop(130 + i * 90 + Math.sin(t * 2 + i) * 6, 470 + ((t * 60 + i * 37) % 260), 0.8, 0.7);
      out += g(h, { o: hO });
      out += g(badge('しめった ひ', { fill: ST.waterDk, size: 44 }), { x: 250, y: 480, o: hO });
      out += pop(BIG('1500 ボルト', 100, ST.waterDk), t, cue(1) + 1.0, 560, 640);
      // 下：かわいた冬の日
      let d = `<rect x="70" y="830" width="940" height="400" rx="36" fill="${ST.dry}" stroke="#e5c48f" stroke-width="6"/>`;
      for (let i = 0; i < 7; i++) d += flake(140 + i * 130, 880 + ((t * 40 + i * 53) % 300), 16, '#9fc3e6', 0.9);
      out += g(d, { o: prog(t, 0.1, 0.4) });
      out += g(badge('ふゆの かわいた ひ', { fill: '#d08a2a', size: 44 }), { x: 300, y: 890, o: prog(t, 0.3, 0.3) });
      const m = Math.floor(clamp((t - 0.6) / 2.5) * 12);
      for (let i = 0; i < m; i++) out += sign(140 + rnd(i, 9) * 800, 980 + rnd(i, 10) * 200, false, 22);
      out += pop(BIG('3まん5000 ボルト！', 92, C.red), t, cue(1) + 3.6, 540, 1080);
      out += pop(badge('たまった まま', { fill: ST.minus, size: 44 }), t, cue(0) + 2.6, 800, 890, { end: cue(1) + 3.4 });
      return out;
    },
    // 4. たまった電気が、すきまの空気をとびこえて一気に流れる＝小さなかみなり
    jump(t) {
      let out = BG('#fff4d9', '#ffeabb');
      out += `<rect x="-40" y="420" width="420" height="820" fill="${ST.door}"/><rect x="-40" y="420" width="420" height="820" fill="none" stroke="${ST.doorDk}" stroke-width="10"/>`;
      out += knob(300, 820, 110);
      const fx = lerp(1150, 610, eio(prog(t, 0.2, cue(1) + 1.6)));
      out += handL(fx, 820, 1.0);
      for (let i = 0; i < 10; i++) out += sign(fx + 120 + rnd(i, 3) * 300, 720 + rnd(i, 4) * 200, false, 20, prog(t, 0.4, 0.4));
      const gk = win(t, cue(1) + 0.6, cue(1) + 2.4, 0.3);
      if (gk > 0) out += g(`<line x1="440" y1="690" x2="440" y2="950" stroke="${C.ink}" stroke-width="5" stroke-dasharray="10 10"/><line x1="600" y1="690" x2="600" y2="950" stroke="${C.ink}" stroke-width="5" stroke-dasharray="10 10"/>`, { o: gk });
      out += g(badge('くうきの すきま', { fill: C.ink, size: 42 }), { x: 520, y: 640, o: gk });
      const hit = cue(1) + 2.6, sk = bump(t, hit, 0.6) + bump(t, hit + 0.7, 0.3) * 0.7;
      out += spark(fx, 820, 410, 820, 14, 5, Math.min(1, sk)) + burst(420, 820, 160, Math.min(1, sk));
      out += pop(BIG('バチッ！', 140, '#ff7a1a'), t, hit, 540, 520, { end: cue(2) });
      const kk = prog(t, cue(2), 0.4);
      if (kk > 0) {
        out += g(`<ellipse cx="0" cy="0" rx="150" ry="70" fill="${ST.cloud}"/><ellipse cx="-90" cy="20" rx="90" ry="55" fill="${ST.cloud}"/><ellipse cx="90" cy="20" rx="100" ry="58" fill="${ST.cloudDk}"/>` + bolt(0, 40, 180), { x: 780, y: 470, s: back(kk) * 0.8 });
        out += pop(BIG('ちいさな かみなり！', 84, '#ff7a1a'), t, cue(2) + 0.5, 540, 1150);
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('からだに たまった でんきが', 70), { x: 540, y: 650, o: prog(t, 0.3, 0.3) });
    out += g(BIG('とびうつった！', 110, '#ff7a1a'), { x: 540, y: 800, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'わざと バチッと させないでね', { size: 46, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 190, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
