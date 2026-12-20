// テープ ショート：縦の画面（1080×1920）用に描いた場面。道具（紙・テープ・指・紙とテープの断面・つぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });
const deskV = () => `<rect width="${W}" height="1920" fill="${TP.desk}"/>` + Array.from({ length: 15 }, (_, i) => `<path d="M 0 ${60 + i * 128} Q 270 ${40 + i * 128 + rnd(i, 31) * 50} 540 ${64 + i * 128} T 1080 ${56 + i * 128}" fill="none" stroke="${TP.deskDk}" stroke-width="5" opacity="0.55"/>`).join('');

window.SHORT = {
  words: ['はし', 'ういて', 'ペタッ', 'すぐに', 'でこぼこ', 'てっぺん', 'ぐにゃっ', '底まで', '近づきます', '引き合います', 'くっつく'],
  capMax: 11,
  override: {
    // 1. のせただけだと はしがういている。こするとペタッ。のりみたいに かわくのを待たないのに、どうして すぐくっつく？
    hook(t) {
      let out = deskV();
      out += tornPaper(90, 460, 900, 640);
      const xa = 180, xb = 900, yc = 820, h = 86, ex = xb - 150;
      const rub = eio(prog(t, cue(1) + 0.5, 2.2)), fx = lerp(xa, xb + 10, rub);
      const lift = 1 - eio(prog(t, cue(1) + 2.1, 0.5)), wob = lift * (1 + 0.12 * Math.sin(t * 3));
      out += `<clipPath id="hkA2"><rect x="${xa - 20}" y="${yc - 80}" width="${Math.max(0, Math.min(fx, ex) - xa + 20)}" height="160"/></clipPath>`;
      out += `<clipPath id="hkB2"><rect x="${Math.min(fx, ex)}" y="${yc - 80}" width="${Math.max(0, ex - Math.min(fx, ex))}" height="160"/></clipPath>`;
      out += `<g clip-path="url(#hkA2)">${tapeStrip(xa, xb, yc, h, { o: 0.3 })}<line x1="${xa + 10}" y1="${yc - h / 2 + 14}" x2="${xb}" y2="${yc - h / 2 + 14}" stroke="#fff" stroke-width="6" opacity="0.8"/></g>`;
      out += `<g clip-path="url(#hkB2)">${tapeStrip(xa, xb, yc, h, { fill: '#f1f9fc', o: 0.82 })}</g>`;
      out += `<rect x="${ex + 6}" y="${yc - h / 2 + 16 * wob}" width="150" height="${h}" fill="#3d311f" opacity="${0.2 * lift}" filter="url(#soft)"/>`;
      out += `<clipPath id="hkC2"><rect x="${ex}" y="${yc - 200}" width="220" height="400"/></clipPath>`;
      out += `<g clip-path="url(#hkC2)"><g transform="translate(${ex} ${yc}) skewY(${-9 * wob}) translate(${-ex} ${-yc})">${tapeStrip(xa, xb, yc, h, lift > 0.05 ? { fill: '#f1f9fc', o: 0.9 } : { o: 0.3 })}</g></g>`;
      out += g(badge('はしが ういている', { fill: C.blueUi, size: 40 }) + `<path d="M 40 40 L 70 96" stroke="${C.blueUi}" stroke-width="8" stroke-linecap="round"/>`, { x: 760, y: 680, o: win(t, cue(0) + 2.6, cue(1) + 0.2, 0.3) });
      const inK = eo(prog(t, cue(1) - 0.2, 0.7)), outK = eio(prog(t, cue(1) + 3.0, 0.7));
      if (inK > 0 && outK < 1) {
        const px = lerp(lerp(900, xa, inK), 1100, outK) + (fx - xa) * (1 - outK), py = lerp(lerp(1500, yc + 6, inK), 1600, outK);
        out += g(finger({ nail: true, w: 120, len: 900 }), { x: px, y: py, r: 165 });
      }
      const pk = cue(1) + 2.5;
      out += pop(text(0, 0, 'ペタッ！', { size: 110, w: 900, fill: C.red, extra: `stroke="#fffaf0" stroke-width="18" paint-order="stroke" stroke-linejoin="round"` }), t, pk, 540, 620, { end: cue(3) - 0.1 });
      [[240, 720, 30], [820, 710, 36], [330, 930, 24], [760, 940, 28]].forEach(([x, y, r], i) => { const k = win(t, pk + 0.1 + i * 0.1, pk + 1.6 + i * 0.1, 0.25); if (k > 0) out += g(sparkle(0, 0, r), { x, y, s: Math.max(k, 0.001), o: k }); });
      out += kidShow('S', t, 130, 1250, { s: 0.4, start: 0.2, n: 0, side: 'right', size: 38, look: [6, -4] });
      const cO = win(t, cue(3) + 0.2, cueE(3) + 0.5, 0.4);
      if (cO > 0) {
        let c = card(920, 420);
        c += g(glueBottle(1), { x: -300, y: -30 }) + g(clockIcon(54, (t - cue(3)) * 70), { x: -150, y: -40 });
        c += text(-230, 150, 'かわくまで まつ', { size: 42, w: 900 });
        c += `<rect x="110" y="-10" width="300" height="70" rx="6" fill="${TP.paper}" stroke="${TP.paperDk}" stroke-width="4"/>` + tapeStrip(150, 370, 6, 50, { o: 0.75 });
        c += sparkle(400, -90, 30) + sparkle(130, -80, 20);
        c += text(260, -110, 'テープ', { size: 44, w: 900, fill: C.blueUi }) + text(260, 150, 'すぐ くっつく', { size: 42, w: 900 });
        c += text(0, -20, '？', { size: 100, w: 900, fill: C.ochre });
        out += g(c, { x: 540, y: 780 - (1 - eo(prog(t, cue(3) + 0.2, 0.5))) * 40, o: cO, s: 0.98 });
      }
      return out;
    },
    // 2. 紙にも小さなでこぼこ。のせただけでは てっぺんにしかさわらない。指でおすと、ねばねばがぐにゃっと底まで入りこむ
    bumps(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const yP = 900, yPeak = yP + BUMP_MIN, nebaH = 58, celloH = 64;
      const down = eio(prog(t, c1 - 0.2, 1.3)), lift = 190 * (1 - down);
      const fK = prog(t, c2 + 1.0, 5.4), fx = lerp(40, 1060, fK);
      const kAt = x => (t < c2 + 0.9 ? 0 : eio(clamp((fx - x + 70) / 220)));
      let out = `<rect width="${W}" height="1920" fill="${TP.air}"/>` + crossSec({ x0: 0, x1: W, yP, kAt, lift, nebaH, celloH, bottom: 1920 });
      const nO = win(t, 0.3, c2 + 0.6, 0.3);
      out += g(text(0, 0, 'セロハン', { size: 34, w: 900, fill: C.blueUi }), { x: 150, y: yPeak - nebaH - celloH / 2 + 6 - lift, o: nO });
      out += g(text(0, 0, 'ねばねば', { size: 34, w: 900, fill: '#8a6200' }), { x: 150, y: yPeak - nebaH / 2 + 2 - lift, o: nO });
      out += g(text(0, 0, 'かみ', { size: 56, w: 900, fill: '#a8915a' }), { x: 160, y: 1060, o: prog(t, 0.4, 0.4) });
      const bO = win(t, c0 + 0.3, c1 - 0.1, 0.3);
      if (bO > 0) {
        out += at('めに みえない でこぼこ', t, c0 + 0.3, c1 - 0.1, C.ochre, 450, 46);
        [[300, 1], [560, -1], [820, 1]].forEach(([x0, dir], i) => {
          let best = x0; for (let x = x0 - 80; x <= x0 + 80; x += 4) if (dir * bumpY(x) < dir * bumpY(best)) best = x;
          const k = prog(t, c0 + 1.0 + i * 0.35, 0.3), y = yP + bumpY(best);
          out += g(`<circle r="16" fill="none" stroke="${C.red}" stroke-width="7"/>`, { x: best, y, o: Math.min(k, bO), s: lerp(2, 1, eo(k)) });
        });
      }
      const gO = win(t, c1 + 1.2, c2 + 0.7, 0.3);
      if (gO > 0) {
        const peaks = [], vals = [];
        for (let x = 30; x < W - 20; x += 4) { const a = bumpY(x - 4), b = bumpY(x), c = bumpY(x + 4); if (b < a && b <= c && b < BUMP_MIN + 30) peaks.push(x); if (b > a && b >= c && b > 30 && x > 60) vals.push(x); }
        peaks.forEach((x, i) => { const k = prog(t, c1 + 1.2 + i * 0.15, 0.3); out += g(`<circle r="${14 + Math.sin(t * 6 + i) * 3}" fill="${C.red}" opacity="0.9"/>`, { x, y: yP + bumpY(x) - 2, o: Math.min(k, gO) }); });
        vals.slice(0, 4).forEach((x, i) => { if (i % 2) return; const k = prog(t, c1 + 2.6 + i * 0.2, 0.3); out += g(text(0, 0, 'すきま', { size: 32, w: 900, fill: C.blueUi }), { x, y: yPeak + 46, o: Math.min(k, gO) }); });
        out += at('さわるのは てっぺんだけ', t, c1 + 1.6, c2 + 0.7, C.red, 450, 46);
      }
      const fin = eo(prog(t, c2 + 0.1, 0.8)), fout = eio(prog(t, c2 + 6.6, 0.7));
      if (fin > 0 && fout < 1) {
        const ty = yPeak - nebaH - celloH + 20 * kAt(fx) - 4;
        out += g(finger({ w: 150, len: 900 }), { x: fx + 30, y: lerp(lerp(0, ty, fin), -60, fout), r: 14 });
      }
      [[260, 1.2], [560, 2.6], [860, 4.0]].forEach(([x, dt]) => {
        const st = c2 + 1.0 + dt, k = win(t, st, st + 1.6, 0.25);
        if (k > 0) out += g(text(0, 0, 'ぐにゃっ', { size: 50, w: 900, fill: '#b07a00', extra: `stroke="${TP.air}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x, y: 1140 - eo(prog(t, st, 0.5)) * 30, o: k, r: -6 });
      });
      out += at('でこぼこの そこまで はいった', t, c2 + 6.6, 1e9, '#b07a00', 450, 44);
      out += kidShow('B', t, 960, 1250, { s: 0.36, start: c3 - 0.7, n: 0, side: 'left', size: 38 });
      return out;
    },
    // 3. ねばねばのつぶと紙のつぶが うんと近づく。近いつぶどうしは引き合う。この力でくっつく
    close(t) {
      const c0 = cue(0), c1 = cue(1);
      const k = eio(prog(t, c0 + 0.9, 2.6));
      const yPp = 1000, yN = lerp(660, yPp - 116, k), R = 44;
      const pull = prog(t, c1 + 0.3, 0.5);
      let a = `<rect width="${W}" height="1920" fill="#f4f7fa"/>`;
      a += `<rect x="0" y="0" width="${W}" height="${yN + 20}" fill="#fdf1b6"/><rect x="0" y="${yPp - 20}" width="${W}" height="${1920 - yPp + 20}" fill="#f6ead0"/>`;
      for (let i = 0; i < 8; i++) {
        const x = 70 + i * 130, tug = pull * (3 + Math.sin(t * 6 + i) * 3);
        for (let r = 1; r >= 0; r--) a += `<circle cx="${x + (r % 2 ? 65 : 0)}" cy="${yPp + r * 92 - (r === 0 ? tug : 0)}" r="${R}" fill="#e6cf9a" stroke="#c9ae72" stroke-width="5"/><circle cx="${x + (r % 2 ? 65 : 0) - 14}" cy="${yPp + r * 92 - 14 - (r === 0 ? tug : 0)}" r="10" fill="#fff" opacity="0.5"/>`;
        for (let r = 1; r >= 0; r--) a += `<circle cx="${x + (r % 2 ? 65 : 0) + Math.sin(t * 2 + i + r) * 3}" cy="${yN - r * 92 + (r === 0 ? tug : 0)}" r="${R}" fill="${TP.neba}" stroke="${TP.nebaDk}" stroke-width="5"/><circle cx="${x + (r % 2 ? 65 : 0) - 14}" cy="${yN - r * 92 - 14 + (r === 0 ? tug : 0)}" r="10" fill="#fff" opacity="0.6"/>`;
        if (pull > 0) { const my = (yN + yPp) / 2, w = 0.6 + 0.4 * Math.sin(t * 6 + i); a += `<ellipse cx="${x}" cy="${my}" rx="${40 + w * 8}" ry="${22 + w * 6}" fill="#ff6a8a" opacity="${pull * (0.45 + 0.35 * w)}" filter="url(#soft)"/>`; }
      }
      [[200, 0.0], [540, 0.5], [880, 1.0]].forEach(([x, dt]) => { const st = c1 + 0.9 + dt; a += pop(text(0, 0, 'ぎゅっ', { size: 48, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, st, x, (yN + yPp) / 2 + 2); });
      a += g(badge('ねばねばの つぶ', { fill: '#c98f00', size: 38 }), { x: 780, y: yN - 160, o: prog(t, 0.4, 0.4) });
      a += g(badge('かみの つぶ', { fill: '#a8915a', size: 40 }), { x: 780, y: 1200, o: prog(t, 0.7, 0.4) });
      a += g(`<path d="M 0 ${-(yPp - yN) / 2 + 60} L 0 ${(yPp - yN) / 2 - 60} M -16 ${-(yPp - yN) / 2 + 84} L 0 ${-(yPp - yN) / 2 + 60} L 16 ${-(yPp - yN) / 2 + 84} M -16 ${(yPp - yN) / 2 - 84} L 0 ${(yPp - yN) / 2 - 60} L 16 ${(yPp - yN) / 2 - 84}" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
        text(30, 0, 'はなれている', { size: 42, w: 900, fill: C.blueUi, anchor: 'start' }), { x: 380, y: (yN + yPp) / 2, o: win(t, 0.5, c0 + 1.4, 0.3) });
      a += at('うんと ちかい！', t, c0 + 3.2, c1 + 0.3, C.blueUi, 450, 48);
      a += at('ちかい つぶどうしは ひきあう', t, c1 + 0.5, c1 + 3.6, C.red, 450, 44);
      a += at('この ちからで くっつく', t, c1 + 3.8, 1e9, C.accent, 450, 50);
      return a;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${TP.air}"/>` + crossSec({ x0: 0, x1: W, yP: 900, kAt: () => 1, lift: 0, bottom: 1920 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ねばねばが かみの', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'でこぼこに はいりこむ！', { size: 74, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('テープカッターの ギザギザに ゆびを あてないでね', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
