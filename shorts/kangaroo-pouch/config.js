// カンガルーの ふくろ ショート：縦の画面（1080×1920）用に描いた場面。道具（カンガルー・生まれたばかりの赤ちゃん・じょうぎ・毛）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, GY = 1190;
const cf = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const outbackV = () => `<rect width="${W}" height="1920" fill="${KG.sky}"/><path d="M 0 1090 Q 240 1040 480 1080 Q 780 1120 1080 1050 L 1080 1920 L 0 1920 Z" fill="${KG.groundDk}" opacity="0.55"/><rect y="1130" width="${W}" height="790" fill="${KG.ground}"/>` +
  [[90, 1140, 1.0], [1010, 1150, 1.1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-30" rx="80" ry="44" fill="${KG.bush}"/><ellipse cx="-50" cy="-14" rx="46" ry="28" fill="${KG.bush}"/><ellipse cx="54" cy="-16" rx="50" ry="30" fill="${KG.bush}"/></g>`).join('');
const qm = (x, y, sz, r, o) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${KG.sky}" stroke-width="16" paint-order="stroke"` }), { x, y, r, o });

window.SHORT = {
  words: ['ふくろの外', 'ふくろの中', 'ふくろ', '赤ちゃん', 'どうやって', '2センチ', '1グラム', '自分で', '前足だけ', '何か月も', 'ずいぶん大きくなった', 'おっぱい'],
  capMax: 11,
  override: {
    // 1. お母さんのおなかに ふくろ → 赤ちゃんが顔を出している → さいしょは どうやって入った？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), KX = 520, KS = 0.95;
      let out = outbackV();
      const pk = eo(prog(t, c1 + 0.2, 0.9)) * (1 + 0.06 * Math.sin(t * 2.2));
      out += g(roo({ peek: Math.min(pk, 1.06), bulge: 1, t }), { x: KX, y: GY, s: KS });
      out += tag(KX + 64 * KS, GY - 160 * KS, 880, 1090, 'ふくろ', win(t, cf(0, 0.45), c2 - 0.2, 0.3), { col: KG.furDk, size: 54 });
      out += tag(KX + 78 * KS, GY - 292 * KS, 860, 830, 'あかちゃん', win(t, c1 + 1.2, c2 - 0.2, 0.3), { col: KG.hi, size: 54 });
      out += head('おなかに ふくろが ある', t, c0 + 0.3, c1 - 0.1, KG.furDk);
      out += head('あかちゃんが かおを だしている', t, c1 + 0.3, c2 - 0.1, KG.hi, 44);
      out += head('さいしょは どうやって はいった？', t, c2 + 0.2, 1e9, C.redUi, 42);
      [[890, 700, 140, 10], [170, 760, 120, -12]].forEach(([x, y, sz, r], i) => { out += qm(x, y + Math.sin(t * 3 + i) * 6, sz, r, prog(t, c2 + 0.5 + i * 0.4, 0.3)); });
      return out;
    },
    // 2. あまり育たないうちに ふくろの外で生まれる → 体の長さ およそ2センチ、重さ およそ1グラム
    bean(t) {
      const c0 = cue(0), c1 = cue(1), KX = 520, KS = 0.95;
      let out = '';
      const B = prog(t, c1 - 0.3, 0.4);
      if (B < 1) {
        let a = outbackV() + g(roo({ t }), { x: KX, y: GY, s: KS });
        const bx = KX + 40 * KS, by = GY - 96 * KS, bO = prog(t, c0 + 0.8, 0.4);
        a += g(`<circle r="30" fill="${KG.hi}" opacity="${0.25 + 0.15 * Math.sin(t * 6)}"/><ellipse rx="9" ry="12" fill="${KG.pink}" stroke="${KG.pinkDk}" stroke-width="4"/>`, { x: bx, y: by, o: bO });
        a += tag(bx, by, 860, 1170, 'ここで うまれる', prog(t, c0 + 1.2, 0.3), { col: KG.hi, size: 44 });
        a += tag(KX + 64 * KS, GY - 170 * KS, 890, 960, 'ふくろ', prog(t, c0 + 0.5, 0.3), { col: KG.furDk, size: 46 });
        out += a;
        out += head('ふくろの そとで うまれる', t, c0 + 0.4, c1 - 0.3, KG.hi);
      }
      if (B > 0) {
        const X0 = 140, PX = 200, RY = 880;
        let b = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
        b += ruler(X0, RY, PX, 4, { hi: prog(t, cf(1, 0.3), 0.5) });
        b += ctext(X0 + 4 * PX - 40, RY + 150, 'センチ', { size: 34, w: 900, fill: C.muted });
        b += pop(g(neo(t * 1.6), { r: 90, s: 1.84 }), t, c1 + 0.2, X0 + PX + 6, 700);
        b += g(`<path d="M ${X0} 1016 L ${X0} 1036 L ${X0 + 2 * PX} 1036 L ${X0 + 2 * PX} 1016" fill="none" stroke="${KG.hi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, cf(1, 0.3), 0.4) });
        b += pop(badge('ながさ およそ 2センチ', { fill: KG.hi, size: 46 }), t, cf(1, 0.3), 360, 1110);
        b += pop(badge('おもさ およそ 1グラム', { fill: C.blueUi, size: 46 }), t, cf(1, 0.68), 700, 1200);
        out += g(b, { o: B });
        out += head('うまれた ときの おおきさ', t, c1 + 0.2, 1e9, KG.furDk);
      }
      return out;
    },
    // 3. お母さんのおなかを 自分ではい上がる → 使うのは前足だけ → ふくろの中へ
    climb(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), PX0 = 60, PY0 = 520, PW = 960, PH = 720, SX = 480, SY = 170;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      let p = `<clipPath id="vbelly"><rect x="0" y="0" width="${PW}" height="${PH}" rx="36"/></clipPath><g clip-path="url(#vbelly)"><rect width="${PW}" height="${PH}" fill="${KG.belly}"/>` + fur(PW, PH, 170);
      p += `<path d="M ${SX - 300} ${SY + 30} Q ${SX} ${SY - 70} ${SX + 300} ${SY + 30} Q ${SX} ${SY + 50} ${SX - 300} ${SY + 30} Z" fill="#6b3f26"/>`;
      p += `<path d="M ${SX - 320} ${SY + 34} Q ${SX} ${SY + 62} ${SX + 320} ${SY + 34}" fill="none" stroke="${KG.furDk}" stroke-width="12" stroke-linecap="round"/>`;
      const k = ramp(t, [[c0 + 1.0, cueE(1), 0, 0.86], [c2 + 0.1, c2 + 1.2, 0.86, 1]]);
      const pos = kk => [SX + Math.sin(kk * 9) * 46 * (1 - kk), lerp(610, SY + 120, kk)];
      for (let i = 0; i < 26; i++) { const kk = i / 26; if (kk < k - 0.03) { const [x, y] = pos(kk); p += `<circle cx="${F1(x)}" cy="${F1(y + 60)}" r="7" fill="${KG.hi}" opacity="0.55"/>`; } }
      const [nx, ny] = pos(k), inK = prog(t, c2 + 1.2, 0.8), ph = k < 1 ? t * 5 : 0;
      const dxk = (pos(Math.min(k + 0.01, 1))[0] - pos(Math.max(k - 0.01, 0))[0]), ang = Math.max(-22, Math.min(22, dxk * 1.6));
      p += g(neo(ph), { x: nx, y: ny - inK * 150, s: lerp(0.86, 0.5, inK), r: ang, o: 1 - prog(t, c2 + 1.5, 0.5) });
      p += `</g><rect x="0" y="0" width="${PW}" height="${PH}" rx="36" fill="none" stroke="${KG.furDk}" stroke-width="8"/>`;
      out += g(p, { x: PX0, y: PY0 });
      out += pop(badge('おかあさんの おなか', { fill: KG.furDk, size: 38 }), t, 0.4, PX0 + 210, PY0 + PH - 50);
      out += pop(badge('ふくろの いりぐち', { fill: '#6b3f26', size: 38 }), t, c0 + 0.6, PX0 + SX, PY0 + 60);
      const gz = win(t, c1 + 1.4, cueE(1) + 0.3, 0.2), gp = Math.floor((t - c1) * 1.6) % 2;
      out += g(text(0, 0, 'ぎゅっ', { size: 70, w: 900, fill: KG.hi, extra: `stroke="${KG.belly}" stroke-width="14" paint-order="stroke"` }), { x: PX0 + nx + (gp ? 210 : -210), y: PY0 + ny - 40, r: gp ? 8 : -8, o: gz });
      out += head('じぶんで はいあがる', t, c0 + 0.3, c1 - 0.1, KG.hi, 50);
      out += head('つかうのは まえあし だけ', t, c1 + 0.3, c2 - 0.1, KG.hi);
      out += head('ふくろの なかへ', t, c2 + 0.2, 1e9, C.accent, 50);
      out += pop(badge('ふくろに はいった！', { fill: C.accent, size: 52, pad: 42 }), t, c2 + 1.9, PX0 + SX, PY0 + SY + 230);
      return out;
    },
    // 4. ふくろの中には おっぱい → 何か月も ふくろの中で おっぱいを飲んで育つ
    teat(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${KG.belly}"/>` + g(fur(W, 900, 110, 11), { y: 400 });
      let p = `<path d="M -480 -250 Q 0 -380 480 -250 Q 560 120 300 310 Q 0 380 -300 310 Q -560 120 -480 -250 Z" fill="${KG.in}" stroke="${KG.furDk}" stroke-width="14" stroke-linejoin="round"/>`;
      const TX = -80, TY = -296, tl = 64;
      [TX, TX + 240].forEach((x, i) => { const y0 = i ? TY + 6 : TY; p += `<path d="M ${x - 30} ${y0} Q ${x - 16} ${y0 + tl} ${x} ${y0 + tl + 8} Q ${x + 16} ${y0 + tl} ${x + 30} ${y0} Z" fill="#ee9a94" stroke="${KG.pinkDk}" stroke-width="6" stroke-linejoin="round"/>`; });
      p += tag(TX + 240, TY + 50, 300, -60, 'おっぱい', prog(t, c0 + 0.5, 0.3), { col: KG.pinkDk, size: 50 });
      const gk = eio(prog(t, c1 + 0.6, cueE(1) - c1)), s = lerp(1.15, 1.9, gk);
      p += g(neo(t * 1.2, { col: mix(KG.pink, '#d9a888', gk * 0.6), dk: mix(KG.pinkDk, KG.furDk, gk * 0.6), hind: 1 + gk * 1.2 }), { x: TX, y: TY + tl + 104 * s - 2 + Math.sin(t * 7) * 2, s });
      p += g(badge('ふくろの なか', { fill: KG.furDk, size: 44 }), { x: 210, y: 240 });
      out += g(p, { x: 540, y: 890, s: 0.92 });
      out += head('ふくろの なかに おっぱい', t, c0 + 0.3, c1 - 0.1, KG.pinkDk);
      out += head('なんかげつも おっぱいを のむ', t, c1 + 0.2, 1e9, C.accent, 44);
      return out;
    },
    // 5. ふくろから顔を出している赤ちゃんは、もう ずいぶん大きくなった子
    peek(t) {
      const c0 = cue(0), KX = 600, KS = 0.95;
      let out = outbackV();
      out += g(roo({ peek: eo(prog(t, 0.2, 0.9)), bulge: 1, t }), { x: KX, y: GY, s: KS });
      const fx = KX + 90 * KS, fy = GY - 244 * KS;
      out += g(`<circle r="80" fill="none" stroke="${KG.hi}" stroke-width="8"/>`, { x: fx, y: fy, o: prog(t, c0 + 1.0, 0.3) });
      out += tag(fx + 60, fy - 52, 850, 780, 'もう おおきい！', prog(t, cf(0, 0.6), 0.3), { col: KG.hi, size: 44 });
      out += pop(card(270, 300) + g(neo(t * 1.6), { y: -40, s: 0.55 }) + ctext(0, 80, 'うまれた とき', { size: 32, w: 900, fill: C.muted }) + ctext(0, 120, 'およそ 2センチ', { size: 32, w: 900, fill: KG.hi }), t, c0 + 0.4, 170, 700);
      out += head('かおを だす こは もう おおきい', t, c0 + 0.3, 1e9, KG.furDk, 44);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('じぶんで よじのぼって', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ふくろに はいる！', 96, KG.hi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(roo({ peek: 1, bulge: 1, t }), { x: 40, y: 130, s: 0.42 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
