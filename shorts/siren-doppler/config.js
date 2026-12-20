// 救急車のサイレン ショート：縦の画面（1080×1920）用。道具（きゅうきゅうしゃ・なみの わ dopRings・まち・みみ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const road1080 = (y0, y1, off = 0) => {
  let s = `<rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" fill="${SD.road}"/>`;
  const ym = (y0 + y1) / 2, m = ((off % 240) + 240) % 240;
  for (let x = -240 - m; x < 1200; x += 240) s += `<rect x="${x.toFixed(1)}" y="${ym - 6}" width="120" height="12" rx="6" fill="${SD.roadLn}" opacity="0.9"/>`;
  return s;
};
const pill = (str, col, size = 56) => { const w = tw(str, size, 900) + 80; return `<rect x="${-w / 2}" y="${-size * 0.85}" width="${w}" height="${size * 1.7}" rx="${size * 0.85}" fill="#fff" stroke="${col}" stroke-width="6"/>` + ctext(0, 3, str, { size, w: 900, fill: col }); };

window.SHORT = {
  words: ['ピーポー', '高かった', '低い', '多いと高い音', '少ないと', '変えていない', 'ぎゅっとつまって', '広がって', '少し前へ', 'ふえる', '高く', 'へる', '低く'],
  capMax: 11,
  override: {
    // 1. ピーポーが ちかづいて、とおりすぎると ひくく なる
    hook(t) {
      const c0 = cue(0), c2 = cue(2), tm = cue(1) - 0.2, t0 = c0 + 2.2, v = 800 / (tm - t0), ax = -260 + v * (t - t0);
      let out = skyRect('skh', 0, { w: W, h: 1920 }) + cloud(200 + t * 6, 520, 0.6) + cloud(880 - t * 4, 460, 0.5, '#fff', 0.85);
      out += `<rect x="0" y="780" width="${W}" height="20" fill="#9fcf8e"/>` + g(town(790, 300, 0.8), {});
      out += road1080(794, 960) + `<rect x="0" y="960" width="${W}" height="960" fill="${SD.walk}"/><rect x="0" y="960" width="${W}" height="12" fill="${SD.curb}"/>`;
      const AY = 935, S = 1.15, sx = ax + SIREN[0] * S, sy = AY + SIREN[1] * S;
      const passed = prog(t, tm, 0.25), col = mix(SD.hi, SD.lo, passed);
      out += g(ambulance(t, { roll: ax / 34 }), { x: ax, y: AY, s: S });
      out += sirenArcs(sx, sy, t, { s: 1.0, col, o: ax > -200 && ax < 1250 ? 0.9 : 0 });
      const px = clamp(ax + 10, 190, 890), pO = prog(t, c0 + 0.7, 0.5) * (ax < -150 ? 0.6 : 1) * (1 - prog(ax, 1000, 200));
      out += g(pill('ピーポー', col), { x: px, y: lerp(560, 590, passed), o: pO, s: 1 + 0.04 * Math.sin(t * 9) });
      const look = [clamp((ax - 540) / 300, -1, 1) * 7, -5];
      out += kidShow('S', t, 400, 1230, { s: 0.48, start: 0.2, n: 0, side: 'right', look });
      out += kidShow('B', t, 640, 1230, { s: 0.48, start: 0.4, n: 1, bubble: false, look });
      out += pop(lab(0, 0, 'くる とき：たかい ピーポー', 1, { col: SD.hi, size: 42 }) + g(note(SD.hi, 1.1), { x: -330, y: -30 }), t, c2 + 0.2, 560, 470);
      out += pop(lab(0, 0, 'いった あと：ひくい ピーポー', 1, { col: SD.lo, size: 42 }) + g(note(SD.lo, 1.1), { x: 350, y: 30 }), t, c2 + 1.8, 520, 620);
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` }), t, c2 + 3.2, 900, 1060);
      return out;
    },
    // 2. 1びょうに とどく ふるえの かず：おおいと たかい、すくないと ひくい → サイレンは おとを かえていない
    pitch(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = BG('#f6f1ff', '#ebe3fb');
      const aO = 1 - prog(t, c1 - 0.3, 0.4);
      if (aO > 0) {
        let b = pop(badge('1びょうに とどく ふるえの かず', { fill: C.ink, size: 44, pad: 38 }), t, 0.3, 540, 460);
        const lane = (y, gap, col, soft, name, cnt, st) => {
          const k = prog(t, st, 0.4); if (k <= 0) return '';
          let s = `<rect x="40" y="${y - 80}" width="790" height="160" rx="30" fill="${soft}"/>`;
          s += `<clipPath id="ln${y}"><rect x="50" y="${y - 80}" width="770" height="160"/></clipPath><g clip-path="url(#ln${y})">`;
          const sp = 230, m = ((t * sp) % gap + gap) % gap;
          for (let x = 40 - gap + m; x < 840; x += gap) s += `<path d="M ${(x - 14).toFixed(1)} ${y - 54} Q ${(x + 16).toFixed(1)} ${y} ${(x - 14).toFixed(1)} ${y + 54}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>`;
          s += `</g>`;
          const since = (((t * sp) - (830 - 40)) % gap + gap) % gap / sp, fl = Math.exp(-since * 9);
          s += `<circle cx="935" cy="${y}" r="${74 + fl * 14}" fill="${col}" opacity="${(0.12 + 0.3 * fl).toFixed(2)}"/>` + g(earBig(0.6), { x: 940, y });
          s += g(badge(name, { fill: col, size: 42 }), { x: 200, y: y - 125 }) + ctext(640, y - 125, cnt + ' とどく', { size: 40, w: 900, fill: col });
          return g(s, { o: k });
        };
        b += lane(700, 70, SD.hi, SD.hiSoft, 'たかい おと', 'たくさん', cueF(0, 0.3));
        b += lane(1010, 190, SD.lo, SD.loSoft, 'ひくい おと', 'すこし', cueF(0, 0.62));
        out += g(b, { o: aO });
      }
      const bO = prog(t, c1 - 0.2, 0.4);
      if (bO > 0) {
        const AX = 380, AY = 1000, S = 1.3, P = 0.65, n = Math.floor((t - c1) / P), isPi = n % 2 === 0, u = ((t - c1) / P) % 1, col = isPi ? SD.pi : SD.po;
        let b = g(ambulance(t, {}), { x: AX, y: AY, s: S });
        if (t > c1) {
          b += sirenArcs(AX + SIREN[0] * S, AY + SIREN[1] * S, t, { s: 1.2, col });
          b += g(pill(isPi ? 'ピー' : 'ポー', col, 60), { x: AX + 20, y: isPi ? 620 : 660, s: lerp(1.12, 1, eo(clamp(u * 3))) });
        }
        b += pop(lab(0, 0, 'サイレンは おとを かえていない', 1, { col: C.red, size: 44 }), t, c1 + 0.4, 540, 470);
        out += g(b, { o: bO });
      }
      out += kidShow('B', t, 880, 1240, { s: 0.48, start: c1 + 0.6, n: 0, side: 'left' });
      return out;
    },
    // 3. はしりながら なみを だすと、まえでは つまり、うしろでは ひろがる
    bunch(t) {
      const c0 = cue(0), c1 = cue(1);
      const V = 112, CS = 300, T = 0.6, AX = 540, AY = 1140, S = 1.3, off = V * t;
      let out = `<rect width="${W}" height="1920" fill="#eaf4fb"/>` + cloud(900 - off * 0.15, 520, 0.6) + cloud(1600 - off * 0.15, 600, 0.5);
      out += `<rect x="0" y="1088" width="${W}" height="20" fill="#9fcf8e"/>` + g(town(1098, off, 0.62), { o: 0.9 });
      out += road1080(1104, 1206, off) + `<rect x="0" y="1206" width="${W}" height="720" fill="${SD.walk}"/><rect x="0" y="1206" width="${W}" height="10" fill="${SD.curb}"/>`;
      const sx = AX + SIREN[0] * S, sy = AY + SIREN[1] * S;
      out += hiLoGrad('bg5', sx, prog(t, c1 - 0.2, 0.8));
      out += clipTop('cl5', 1104, dopRings(sx, sy, t, { v: V, c: CS, T, maxR: 900, col: 'url(#bg5)', w: 8, o: 0.95, dots: prog(t, c0 + 0.4, 0.4) }));
      out += g(ambulance(t, { roll: off / 39 }), { x: AX, y: AY, s: S });
      out += g(arrow2(780, 1150, 960, 1150, '#fff', 12) + ctext(870, 1116, 'すすむ', { size: 34, w: 900, fill: '#fff' }), { o: prog(t, 0.4, 0.4) });
      out += pop(badge('はしりながら なみを だす', { fill: SD.snd, size: 46, pad: 40 }), t, 0.3, 540, 460, { end: c1 - 0.1 });
      const dO = win(t, c0 + 1.0, c1 - 0.1, 0.3);
      if (dO > 0) {
        const ph = t % T, ageA = ph + T, ageB = ph + 2 * T;
        out += g(`<line x1="${sx - V * ageA}" y1="${sy + 14}" x2="${sx - V * ageA}" y2="${sy + 64}" stroke="${SD.snd}" stroke-width="5"/>` + `<line x1="${sx - V * ageB}" y1="${sy + 14}" x2="${sx - V * ageB}" y2="${sy + 64}" stroke="${SD.snd}" stroke-width="5"/>`, { o: dO });
        out += g(lab(0, 0, 'なみを だした ばしょ', 1, { col: SD.snd, size: 36 }), { x: 240, y: sy - 150, o: dO });
        out += g(`<line x1="${240}" y1="${sy - 120}" x2="${sx - V * ageB - 4}" y2="${sy - 14}" stroke="${SD.snd}" stroke-width="4" stroke-linecap="round"/>`, { o: dO });
        out += g(lab(0, 0, 'すこし まえへ すすむ', 1, { col: C.ink, size: 36 }), { x: 820, y: sy - 150, o: win(t, c0 + 3.0, c1 - 0.1, 0.3) });
      }
      out += pop(lab(0, 0, 'まえ：ぎゅっと つまる', 1, { col: SD.hi, size: 42 }), t, c1 + 1.0, 690, 470);
      out += pop(lab(0, 0, 'うしろ：ひろがる', 1, { col: SD.lo, size: 42 }), t, c1 + 3.4, 280, 580);
      return out;
    },
    // 4. まえの ひとには なみが たくさん とどいて たかく、うしろの ひとには すこしで ひくく きこえる
    frontback(t) {
      const c0 = cue(0), c1 = cue(1);
      const tA = c0 - 0.4, tB = cueE(1) + 0.8, V = 380 / (tB - tA), CS = 3 * V, T = 0.75, S = 0.85, GY = 1040;
      const tt = Math.min(t, tB), X = u => 350 + V * (u - tA), ax = X(tt);
      const XB = 110, XF = 975;
      let out = `<rect width="${W}" height="1920" fill="#eef6fb"/>`;
      out += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${SD.walk}"/><rect x="0" y="${GY - 6}" width="${W}" height="12" fill="${SD.curb}"/>`;
      const sx = ax + SIREN[0] * S, sy = GY + SIREN[1] * S;
      out += hiLoGrad('bg6', sx, 1);
      out += clipTop('cl6', GY - 4, dopRings(sx, sy, tt, { v: V, c: CS, T, maxR: 1300, col: 'url(#bg6)', w: 8, o: 0.95 }));
      out += g(ambulance(tt, { roll: (ax - 350) / 25.5, flash: 1 }), { x: ax, y: GY, s: S });
      out += g(arrow2(ax + 150, GY - 50, ax + 250, GY - 50, C.muted, 9), { o: 0.9 * (1 - prog(t, tB - 0.5, 0.5)) });
      const arrivals = (xL, from) => {
        let n = 0, last = -9;
        for (let i = Math.floor((from - 12) / T); i * T <= tt; i++) {
          const te = i * T, arr = te + Math.abs(xL - (X(te) + SIREN[0] * S)) / CS;
          if (arr > from && arr <= tt) { n++; last = Math.max(last, arr); }
        }
        return [n, last];
      };
      const tally = (cx, n, col, title, o) => {
        if (o <= 0) return '';
        let s = `<rect x="${cx - 220}" y="420" width="440" height="230" rx="26" fill="#fff" filter="url(#shadow)"/>` + ctext(cx, 466, title, { size: 36, w: 900, fill: C.ink });
        for (let i = 0; i < Math.min(n, 30); i++) s += `<circle cx="${cx - 180 + (i % 10) * 40}" cy="${522 + Math.floor(i / 10) * 40}" r="13" fill="${col}"/>`;
        return g(s, { o });
      };
      const [nF, lastF] = arrivals(XF, c0 + 0.4), [nB, lastB] = arrivals(XB, c0 + 0.4);
      const tO = prog(t, c0 + 0.2, 0.4);
      out += tally(785, nF, SD.hi, 'まえに とどいた なみ', tO);
      out += tally(295, nB, SD.lo, 'うしろに とどいた なみ', tO);
      out += pop(badge('たくさん → たかい', { fill: SD.hi, size: 38 }), t, c0 + 3.4, 785, 700);
      out += pop(badge('すこし → ひくい', { fill: SD.lo, size: 38 }), t, c1 + 2.4, 295, 700);
      const fl = (x, y, last, col) => { const k = Math.exp(-(tt - last) * 7); return t >= tB ? '' : `<circle cx="${x}" cy="${y}" r="${60 + 26 * k}" fill="${col}" opacity="${(0.42 * k).toFixed(2)}"/>`; };
      out += fl(XF, GY - 160, lastF, SD.hi) + fl(XB, GY - 126, lastB, SD.lo);
      out += kidShow('S', t, XF, GY, { s: 0.44, start: 0, n: 0, bubble: false, look: [-7, -2], enter: 'pop' });
      out += kidShow('B', t, XB, GY, { s: 0.44, start: 0, n: 1, bubble: false, look: [7, -2], enter: 'pop' });
      out += g(lab(0, 0, 'まえ', 1, { col: SD.hi, size: 40 }), { x: XF - 20, y: GY + 90, o: tO }) + g(lab(0, 0, 'うしろ', 1, { col: SD.lo, size: 40 }), { x: XB + 30, y: GY + 90, o: tO });
      return out;
    },
  },
  outro(t) {
    let out = BG('#f6f1ff', '#ebe3fb');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('はしりながら おとを だすので', 60), { x: 540, y: 610, o: prog(t, 0.3, 0.3) });
    out += g(BIG('まえは たかく', 84, SD.hi), { x: 540, y: 740, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('うしろは ひくく きこえる！', 76, SD.lo), { x: 540, y: 860, o: prog(t, 0.9, 0.3), s: lerp(0.8, 1, back(prog(t, 0.9, 0.45))) });
    const ax = lerp(-200, 540, eo(prog(t, 0.3, 1.4)));
    out += g(ambulance(t, { roll: ax / 30 }), { x: ax, y: 1090, s: 0.8 });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1200);
    return out;
  },
};
})();
