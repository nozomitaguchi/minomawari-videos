// シャボン玉の にじ色 ショート：縦の画面（1080×1920）用に描いた場面。道具（シャボン玉・コップ・まくの だんめん・なみ・色の玉）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const paperV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
// こかげ（くらい いけがき）の前
const hedgeV = () => {
  let o = `<rect width="${W}" height="1920" fill="#274233"/>`;
  for (let i = 0; i < 46; i++) { const x = rnd(i, 5) * W, y = 380 + rnd(i, 6) * 1500; o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="50" ry="28" fill="${i % 2 ? '#2f4f3c' : '#213a2c'}" transform="rotate(${f1(rnd(i, 7) * 60 - 30)} ${f1(x)} ${f1(y)})"/>`; }
  return o;
};

window.SHORT = {
  words: ['すきとおった', 'にじ色', 'おもて', 'うら', '2か所', '遠回り', '波', '強く', '消えて', 'まくの厚さ', '青緑', 'にじのもよう'],
  capMax: 11,
  override: {
    // 1. すきとおった石けん水 → ふくらませると にじ色 → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 560, BY = 830, R = 280;
      let out = hedgeV();
      out += pop(soapCup(1.25), t, 0.2, 200, 1130);
      out += head('すきとおった せっけんみず', t, c0 + 0.4, c1 - 0.1, C.blueUi);
      const gk = eo(prog(t, c1 - 0.2, 1.8));
      if (gk > 0) {
        const r = R * gk, cx = lerp(300, BX, gk), cy = lerp(860, BY, gk) + Math.sin(t * 1.3) * 8;
        const top = keyed(t, [[c1, 0.95], [c2 + 2, 0.5]]);
        out += sbubble('vhk', cx, cy, r, (v, u) => top + (1.15 - top) * v + Math.sin(v * 8 + t * 1.6 + u * 2) * 0.07, { rot: Math.sin(t * 0.7) * 10, cols: 4 });
      }
      out += head('ふくらませると にじいろ', t, c1 + 0.4, c2 - 0.1, BC.mag);
      out += head('どうして こんな いろ？', t, c2 + 0.2, 1e9, C.redUi);
      out += pop(bigQ(170), t, cueF(2, 0.35), 900, 620);
      return out;
    },
    // 2. まくに光が当たると、おもてと うらの 2か所で はね返る → うらの光は 遠回り
    film(t) {
      const c0 = cue(0), c1 = cue(1), PX = 540, PW = 980, YT = 800, TH = 140, PT = 530, PB = 1230;
      let out = paperV();
      let p = `<rect x="${PX - PW / 2}" y="${PT}" width="${PW}" height="${PB - PT}" rx="28" fill="#fff" filter="url(#shadow)"/>`;
      p += `<clipPath id="vfmc"><rect x="${PX - PW / 2}" y="${PT}" width="${PW}" height="${PB - PT}" rx="28"/></clipPath><g clip-path="url(#vfmc)">` + slab(PX, YT, PW, TH) + `</g>`;
      p += ctext(900, YT + TH / 2 + 2, 'まく', { size: 44, w: 900, fill: C.blueUi });
      const A = [150, 640], H1 = [400, YT], Bk = [470, YT + TH], H2 = [540, YT], R1 = [650, 640], R2 = [830, 640];
      const seg = (P, Q, k, col, w = 12) => k <= 0 ? '' : (k < 1 ? `<line x1="${P[0]}" y1="${P[1]}" x2="${f1(lerp(P[0], Q[0], k))}" y2="${f1(lerp(P[1], Q[1], k))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` : arrow2(P[0], P[1], Q[0], Q[1], col, w));
      const line = (P, Q, k, col, w = 12) => k <= 0 ? '' : `<line x1="${P[0]}" y1="${P[1]}" x2="${f1(lerp(P[0], Q[0], k))}" y2="${f1(lerp(P[1], Q[1], k))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
      const m = cueF(0, 0.5);
      const k1 = prog(t, c0 + 0.2, 0.8), k2 = prog(t, m - 0.4, 0.7), k3 = prog(t, m + 0.4, 0.4), k4 = prog(t, m + 0.8, 0.4), k5 = prog(t, m + 1.2, 0.7);
      const hl = t > c1 ? 0.5 + 0.5 * Math.sin((t - c1) * 6) : 0;
      p += seg(A, H1, k1, BC.lin, 14) + seg(H1, R1, k2, BC.front);
      p += line(H1, Bk, k3, BC.back, 12 + hl * 8) + line(Bk, H2, k4, BC.back, 12 + hl * 8) + seg(H2, R2, k5, BC.back);
      p += lab(170, 590, 'ひかり', prog(t, c0 + 0.3, 0.3), { size: 40, col: '#b98600' });
      p += lab(590, 590, '① おもて', prog(t, m + 0.2, 0.3), { size: 38, col: BC.front });
      p += lab(850, 590, '② うら', prog(t, m + 1.6, 0.3), { size: 38, col: BC.back });
      p += tag(Bk[0], Bk[1] + 8, 540, 1070, 'うらで はねかえる', win(t, m + 1.0, c1 + 0.2, 0.3), { size: 40, col: BC.back });
      p += tag(Bk[0], Bk[1] + 8, 540, 1070, 'いって かえる ぶん とおまわり', prog(t, c1 + 0.5, 0.3), { size: 40, col: BC.back });
      out += p;
      out += head('おもてと うらで はねかえる', t, c0 + 0.3, c1 - 0.1, C.blueUi);
      out += head('うらの ひかりは とおまわり', t, c1 + 0.3, 1e9, BC.back);
      return out;
    },
    // 3. 光は波 → 山と山がそろうと強く → 山と谷が重なると消える
    waves(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), X0 = 140, X1 = 940, LAM = 200, A = 46;
      let out = paperV();
      const aO = win(t, c0 - 0.1, c1 - 0.15, 0.25);
      if (aO > 0) {
        let a = wave(X0, X0 + (X1 - X0) * eo(prog(t, c0, 1.0)), 840, 90, LAM, 0, BC.lin, 16);
        a += tag(X0 + LAM * 0.25, 840 - 90, 330, 620, 'やま', prog(t, c0 + 0.5, 0.3), { size: 48, col: C.redUi });
        a += tag(X0 + LAM * 0.75, 840 + 90, 430, 1070, 'たに', prog(t, c0 + 0.8, 0.3), { size: 48, col: C.blueUi });
        out += g(a, { o: aO });
      }
      out += head('ひかりは なみ', t, c0 + 0.1, c1 - 0.1, '#b98600', 52);
      const bO = prog(t, c1 - 0.1, 0.4);
      if (bO > 0) {
        const sh = eio(prog(t, c2 + 0.3, 1.6)) * Math.PI, amp = 2 * A * Math.cos(sh / 2);
        const Y1 = 640, Y2 = 820, Y3 = 1070;
        let b = text(X0, Y1 - 82, 'おもての ひかり', { size: 40, w: 900, fill: BC.front, anchor: 'start' }) + text(X0, Y2 - 82, 'うらの ひかり', { size: 40, w: 900, fill: BC.back, anchor: 'start' });
        for (let i = 0; i < 4; i++) { const x = X0 + LAM * (0.25 + i); b += `<line x1="${x}" y1="${Y1 - 60}" x2="${x}" y2="${Y3 + 100}" stroke="${C.line}" stroke-width="4" stroke-dasharray="10 12"/>`; }
        b += wave(X0, X1, Y1, A, LAM, 0, BC.front) + wave(X0, X1, Y2, A, LAM, sh, BC.back);
        const sk = prog(t, c1 + 1.2, 0.8);
        b += g(text(X0, Y3 - 122, 'かさなると', { size: 40, w: 900, fill: C.ink, anchor: 'start' }) + `<line x1="${X0}" y1="${Y3}" x2="${X1}" y2="${Y3}" stroke="${C.line}" stroke-width="4"/>` + wave(X0, X1, Y3, amp * eo(sk), LAM, sh / 2, mix('#f2a000', '#9a968a', prog(t, c2 + 0.3, 1.6)), 18), { o: sk });
        b += pop(badge('つよく なる', { fill: '#e08a00', size: 50, pad: 40 }), t, cueF(1, 0.6), 760, Y3 - 122, { end: c2 + 0.4 });
        b += pop(badge('きえる', { fill: C.muted, size: 50, pad: 40 }), t, c2 + 2.0, 760, Y3 - 122);
        out += g(b, { o: bO });
        out += head('やまと やまが そろうと…', t, c1 + 0.3, c2 - 0.1, C.redUi);
        out += head('やまと たにが かさなると…', t, c2 + 0.3, 1e9, C.blueUi);
      }
      return out;
    },
    // 4. どの色が強くなり、どの色が消えるかは まくの厚さで決まる → 赤が消える厚さは青緑 → 場所ごとに厚さがちがうので にじのもよう
    thick(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = paperV();
      const aO = win(t, c0 - 0.1, c1 - 0.2, 0.3);
      if (aO > 0) {
        let a = '';
        [[200, 150, 'あつい', BC.mag], [540, 96, 'ちゅうくらい', BC.cyan], [880, 60, 'うすい', '#f2a23a']].forEach(([x, th, s, col], i) => {
          const st = c0 + 0.4 + i * 0.7;
          let q = slab(0, 960 - th, 230, th);
          q += ctext(0, 1060, s, { size: 44, w: 900 });
          q += pop(colDot(0, 0, 72, col), t, st + 0.6, 0, 660);
          a += pop(q, t, st, x, 0);
        });
        out += g(a, { o: aO });
      }
      out += head('まくの あつさで いろが きまる', t, c0 + 0.3, c1 - 0.1, C.blueUi, 44);
      const bO = win(t, c1 - 0.1, c2 - 0.2, 0.3);
      if (bO > 0) {
        const xk = prog(t, cueF(1, 0.3), 0.4), rk = prog(t, cueF(1, 0.62), 0.5);
        let b = g(card(980, 660), { x: 540, y: 880 });
        b += ctext(540, 610, 'いろんな いろの ひかり', { size: 40, w: 900, fill: C.muted });
        [[C.red, 'あか'], ['#3cc35a', 'みどり'], ['#2f86ff', 'あお']].forEach(([col, s], i) => {
          const y = 740 + i * 130;
          b += g(colDot(150, y, 40, col), { o: i === 0 ? 1 - xk * 0.75 : 1 }) + text(220, y + 2, s, { size: 44, w: 900, anchor: 'start' });
          if (i === 0) b += g(batsu(36), { x: 150, y, o: xk, s: lerp(1.5, 1, eo(xk)) });
        });
        b += g(arrow2(440, 870, 580, 870, C.ink, 14), { o: rk });
        b += g(colDot(790, 840, 110, BC.bg), { o: rk }) + g(ctext(790, 1040, 'あおみどりに', { size: 46, w: 900, fill: '#178f76' }) + ctext(790, 1100, 'みえる', { size: 46, w: 900, fill: '#178f76' }), { o: rk });
        out += g(b, { o: bO });
      }
      out += head('あかが きえる あつさ', t, c1 + 0.3, c2 - 0.1, C.redUi);
      const cO = prog(t, c2 - 0.1, 0.4);
      if (cO > 0) {
        let c = `<rect x="90" y="520" width="900" height="720" rx="32" fill="${BC.wall}"/>`;
        c += sbubble('vth', 540, 890, 300, (v, u) => 0.5 + 0.75 * v + Math.sin(v * 6 + u * 2.6 + t * 0.9) * 0.2 + Math.sin(u * 4 - t * 0.6) * 0.08, { rot: Math.sin(t * 0.5) * 6 + 14, cols: 6 });
        c += tag(440, 730, 780, 590, 'ここは うすい', prog(t, c2 + 0.8, 0.3), { size: 44 });
        c += tag(640, 1070, 780, 1180, 'ここは あつい', prog(t, c2 + 1.5, 0.3), { size: 44 });
        out += g(c, { o: cO });
        out += head('ばしょごとに あつさが ちがう', t, c2 + 0.3, cueF(2, 0.6), C.blueUi, 44);
        out += head('だから にじの もよう', t, cueF(2, 0.6) + 0.1, 1e9, C.accent, 50);
      }
      return out;
    },
  },
  outro(t) {
    let out = paperV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('はねかえった ひかりが', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('かさなって にじいろ！', 84, BC.mag), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(`<circle r="150" fill="${BC.wall}"/>` + sbubble('vot', 0, 0, 124, (v, u) => 0.3 + 0.9 * v + Math.sin(v * 7 + t * 1.2 + u * 2) * 0.06, { rot: -8, cols: 3 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
