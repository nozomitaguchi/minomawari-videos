// くしゃみ ショート：縦の画面（1080×1920）用。道具（からだの よこの だんめん・ほこり・かふん・けむり）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const CLIP = `<clipPath id="szv"><rect x="0" y="395" width="1080" height="870"/></clipPath>`;

window.SHORT = {
  words: ['ムズムズ', 'ハクション', 'かってに', '見張り役', '神経', 'ほこり', '花粉', 'けむり', '脳', '吸う', 'ためる', 'ドカン', 'いっきに'],
  capMax: 11,
  override: {
    // 1. はなが ムズムズ → はっ はっ ハクション！ かってに でちゃう
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3);
      const KX = 400, KY = 1250, KS = 1.2, NX = KX, NY = KY - 338 * KS;
      let out = BG('#fff6df', '#ffeec2');
      const f1 = (t - c1) / d1, sn = c1 + d1 * 0.6, imp = t > sn ? Math.exp(-(t - sn) * 1.6) : 0;
      for (let i = 0; i < 22; i++) {
        const x = 60 + rnd(i, 61) * 960 + Math.sin(t * 0.5 + i * 1.3) * 22 + imp * (260 + rnd(i, 63) * 300), y = 420 + rnd(i, 62) * 380 + Math.cos(t * 0.4 + i) * 16 - imp * 60;
        out += dustDot(x, y, 5 + rnd(i, 64) * 4, 0.5 * (1 - imp * 0.8));
      }
      [[820, 470], [180, 520], [760, 700]].forEach(([sx, sy], i) => {
        const k = eio(prog(t, c0 - 0.4 + i * 0.25, d0 * 0.8));
        if (t < sn) out += dustDot(lerp(sx, NX - 14 + i * 14, k) + Math.sin(t * 5 + i) * 8 * (1 - k * 0.5), lerp(sy, NY + 6, k) + Math.cos(t * 4 + i) * 6, 9, 0.9);
        else { const a = t - sn; out += dustDot(NX + 60 + a * (700 + i * 160), NY + 20 + (i - 1) * 50 * a + a * a * 80, 9, clamp(1 - a / 1.4)); }
      });
      const muz = t >= c0 + d0 * 0.2 && t < c1, ha1 = f1 >= 0 && f1 < 0.3, ha2 = f1 >= 0.3 && f1 < 0.6, hx = t >= sn && t < sn + 0.9;
      const rot = hx ? lerp(11, 0, eo(prog(t, sn + 0.25, 0.6))) * eo(prog(t, sn, 0.1)) : ha2 ? -8 * eo(prog(t, c1 + d1 * 0.3, 0.2)) : ha1 ? -4 * eo(prog(t, c1, 0.2)) : 0;
      const kid = kidShow('S', t, KX, KY, { s: KS, start: 0, n: 0, enter: 'pop', side: 'right', size: 44,
        eyes: hx ? 'closed' : (ha1 || ha2) ? 'wide' : muz ? 'open' : null, mouth: hx ? 'open' : (ha1 || ha2) ? 'o' : muz ? 'flat' : null });
      out += `<g transform="rotate(${rot.toFixed(2)} ${KX} ${KY})">${kid}</g>`;
      const mo = win(t, c0 + d0 * 0.2, c1 + 0.1, 0.25);
      if (mo > 0) out += g(olText(0, 0, 'ムズムズ…', { size: 96, fill: SZ.cmd, ol: '#fff', sw: 16 }), { x: 760, y: 560, o: mo, r: Math.sin(t * 16) * 2.5 });
      [[0, 700, 560, 100], [0.3, 860, 470, 124]].forEach(([fr, x, y, size]) => { const st = c1 + d1 * fr; out += pop(olText(0, 0, 'はっ', { size, fill: SZ.in, ol: '#fff', sw: 16 }), t, st, x, y, { d: 0.3, end: sn + 0.05 }); });
      const bk = prog(t, sn, 0.25), bo = Math.min(bk * 4, 1 - prog(t, cueE(1) + 0.1, 0.3));
      if (bo > 0) {
        out += g(blastLines(bk, SZ.out, 200, 14), { x: NX + 110, y: NY + 30, o: bo });
        out += g(burst(170, 225) + olText(0, 8, 'ハクション！', { size: 76, fill: SZ.out, ol: '#fff', sw: 8 }), { x: 780, y: 560, s: Math.max(back(bk), 0.001) * (1 + Math.sin(t * 30) * 0.012), o: bo });
      }
      out += pop(olText(0, 0, 'どうして？', { size: 130, fill: C.ochre, ol: '#fff', sw: 20 }), t, c3 + 0.3, 760, 520);
      return out;
    },
    // 2. はなの なかの みはりやく（しんけい）が、ほこり・かふん・けむりに きづいて、のうに しらせる
    guard(t) {
      const P = { x: -240, y: 330, s: 6 };
      const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3), d3 = cueE(3) - c3;
      let out = BG('#eef6ff', '#ddeeff') + CLIP;
      const hit = c1 + d1 * 0.62;
      const fl = h => t > h ? clamp(1 - (t - h - 2.2) / 0.8) * (0.55 + 0.45 * Math.sin((t - h) * 11)) : 0;
      const base = prog(t, c0 + 0.6, 0.5) * (0.25 + 0.15 * Math.sin(t * 3));
      const sig = t > c3 + 0.3;
      const ng = sig ? 0.5 + 0.4 * Math.sin(t * 8) : Math.max(base, fl(hit));
      out += `<g clip-path="url(#szv)">${put(P, sbody({ nerve: prog(t, c0 + 0.6, 0.5), nglow: ng, nw: 0.5, brain: prog(t, c3, 0.5), trunk: sig, eye: t > hit && t < hit + 1.6 ? 'wide' : 'open' }))}</g>`;
      const [nx, ny] = at(P, 132, 59);
      out += pointer(700, 470, nx, ny, SZ.nerveDk, win(t, c0 + 1.2, c3, 0.3));
      out += pop(badge('みはりやくの しんけい', { fill: SZ.nerveDk, size: 44, pad: 34 }), t, c0 + 1.0, 700, 450, { end: c3 });
      const cards = [['ほこり', [[-50, -44], [-10, -62], [36, -40], [-28, -14], [14, -22], [58, -66]].map(([x, y], i) => dustDot(x, y, 8 + (i % 3) * 2)).join(''), 200],
        ['かふん', pollenDot(-42, -42, 15) + pollenDot(10, -58, 18) + pollenDot(46, -22, 13) + pollenDot(-8, -14, 11), 470],
        ['けむり', smokeWisp(-44, 34, 0.85, t * 2) + smokeWisp(0, 34, 0.95, t * 2 + 1) + smokeWisp(44, 34, 0.75, t * 2 + 2), 740]];
      const cO = 1 - prog(t, cue(2) - 0.6, 0.4), [hx, hy] = at(P, 160, 67);
      cards.forEach(([label, icon, cdx], i) => {
        const st = c1 + d1 * (0.02 + i * 0.16);
        out += g(pop(trigCard(label, icon), t, st, cdx, 1120), { o: cO });
        for (let j = 0; j < 2; j++) {
          const n = i * 2 + j, st2 = st + 0.5 + j * 0.2, k = eio(prog(t, st2, Math.max(0.4, hit - st2)));
          if (k <= 0) continue;
          const [sx, sy] = at(P, STUCK[n][0], STUCK[n][1]), k2 = eo(prog(t, hit, 0.5));
          const x = k < 1 ? lerp(cdx + (j ? 30 : -30), hx + 30, k) : lerp(hx + 30, sx, k2), y = k < 1 ? lerp(1080, hy, k) - Math.sin(k * Math.PI) * 60 : lerp(hy, sy, k2);
          out += i === 1 ? pollenDot(x, y, 9) : dustDot(x, y, i === 2 ? 6 : 8, i === 2 ? 0.7 : 1);
        }
      });
      out += pop(burst(96, 132, 12, '#fff8d8', SZ.nerveDk, 7) + text(0, 4, 'きづいた！', { size: 44, w: 900, fill: SZ.nerveDk }), t, hit + 0.15, 900, 700, { end: cue(2) - 0.15 });
      out += kidShow('K', t, 820, 1250, { s: 0.95, start: cue(2) - 0.9, n: 0, end: c3 + 0.3, side: 'left', size: 42 });
      // のうへ しらせる
      if (t > c3) {
        const [bx, by] = at(P, 100, 40);
        out += pop(badge('じゃまものが きた！', { fill: SZ.cmd, size: 46, pad: 36 }), t, c3 + d3 * 0.3, 540, 450);
        out += pop(burst(80, 110, 12, '#fff', SZ.medDk, 6) + text(0, 4, 'のう', { size: 48, w: 900, fill: SZ.medDk }), t, c3 + d3 * 0.55, 860, 700);
        out += g(arrow(780, 660, bx + 40, by + 10, SZ.medDk, 10, eo(prog(t, c3 + d3 * 0.6, 0.4))), {});
      }
      return out;
    },
    // 3. めいれいは いつも 同じ じゅんばん：すう → ためる → ドカン
    steps(t) {
      const s1 = cue(0), d1 = cueE(0) - s1, s2 = cue(1), d2 = cueE(1) - s2, s3 = cue(2), d3 = cueE(2) - s3;
      const boom = s3 + d3 * 0.5, shake = t > boom ? Math.sin((t - boom) * 40) * 8 * Math.exp(-(t - boom) * 5) : 0;
      const P = { x: 60 + shake, y: 380, s: 2.9 };
      let out = BG('#fff3ea', '#ffe5d2');
      const step = t >= s3 ? 3 : t >= s2 ? 2 : 1;
      const lung = eio(prog(t, s1 + d1 * 0.25, 2.4)) * (1 - eo(prog(t, boom, 0.3)));
      const pal = eio(prog(t, s2 + d2 * 0.3, 0.8)) * (1 - prog(t, boom - 0.2, 0.2));
      const glot = prog(t, boom - 0.1, 0.1);
      const inh = win(t, s1 + d1 * 0.2, s2 - 0.2, 0.4), exh = t > boom ? clamp(1 - (t - boom - 1.6) / 0.6) : 0;
      out += put(P, sbody({ lung, palate: pal, glot, mouth: inh > 0.3 && t < s2 ? 0.8 : 0, eye: exh > 0.3 ? 'squint' : inh > 0.3 ? 'wide' : 'open' }));
      const [tx0, ty0] = at(P, 170, 65);
      STUCK.slice(0, 4).forEach(([x, y], i) => {
        const [sx, sy] = at(P, x, y);
        if (t < boom) out += dustDot(sx, sy, 4.5);
        else { const a = t - boom; out += dustDot(tx0 + 40 + a * (420 + i * 110), ty0 + (i - 1.5) * 46 * a + a * a * 60, 9, clamp(1 - (a - 1.2) / 0.5)); }
      });
      [['1', 'すう', SZ.in], ['2', 'ためる', SZ.cmd], ['3', 'ドカン', SZ.out]].forEach(([n, label, col], i) => {
        out += pop(stepChip(n, label, col, step === i + 1), t, 0.2 + i * 0.25, 880, 820 + i * 140);
      });
      if (inh > 0) {
        const pk = t - s1;
        out += put(P, flow(IN_NOSE, pk, { col: SZ.in, n: 7, sp: 0.55, r: 2.9, o: inh }) + flow(IN_MOUTH, pk + 0.3, { col: SZ.in, n: 5, sp: 0.55, r: 2.6, o: inh }) +
          flow([[108, 130], [98, 148], [96, 164]], pk, { col: SZ.in, n: 3, sp: 0.9, r: 2.4, o: inh }) + flow([[108, 130], [121, 148], [136, 164]], pk + 0.2, { col: SZ.in, n: 3, sp: 0.9, r: 2.4, o: inh }));
        const [ax, ay] = at(P, 206, 58), [bx, by] = at(P, 176, 64);
        out += arrow(ax + 60, ay - 10, bx + 10, by, SZ.in, 13, 1, inh);
        out += g(BIG('すいこむ', 70, SZ.inDk), { x: 860, y: 520, o: inh });
      }
      const o2 = win(t, s2 + d2 * 0.25, s3 - 0.2, 0.3);
      if (o2 > 0) {
        const [rx, ry] = at(P, 113, 77);
        out += `<circle cx="${rx}" cy="${ry}" r="44" fill="none" stroke="${SZ.cmd}" stroke-width="6" stroke-dasharray="12 9" opacity="${o2}"/>`;
        const [ux, uy0] = at(P, 126, 70), [, uy1] = at(P, 126, 86), dk = eio(prog(t, s2 + d2 * 0.3, 0.8));
        out += arrow(ux - 100, uy0 - 10, ux - 100, lerp(uy0, uy1 + 10, dk), SZ.cmd, 13, 1, o2);
        out += pointer(640, 590, rx + 40, ry, SZ.cmd, o2) + g(BIG('のどちんこが さがって', 44, SZ.cmd) + g(BIG('みちを ふさぐ', 44, SZ.cmd), { y: 58 }), { x: 800, y: 470, o: o2 });
      }
      if (exh > 0) {
        out += put(P, flow(OUT_NOSE, t - boom, { col: SZ.out, n: 9, sp: 2.2, r: 3.2, o: exh }));
        out += g(blastLines(prog(t, boom, 0.25), SZ.out, 200, 14), { x: tx0 + 14, y: ty0, o: exh });
      }
      if (t > boom) {
        const bk = prog(t, boom, 0.25);
        out += g(burst(150, 200) + olText(0, 8, 'ハクション！', { size: 66, fill: SZ.out, ol: '#fff', sw: 8 }), { x: 820, y: 560, s: Math.max(back(bk), 0.001) * (1 + Math.sin(t * 30) * 0.012 * exh), o: Math.min(1, bk * 4) });
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('はなの じゃまものを', 72), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('おいだす ため！', 100, SZ.outDk), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'くしゃみは そでの うちがわで おおってね', { size: 38, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 100, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
