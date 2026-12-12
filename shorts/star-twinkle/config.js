// 星のまたたき ショート：縦の画面（1080×1920）用に描いた場面。道具（星・空気のかたまり・光の線）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const SKY = (id, a = '#0b1236', b = '#1d2c6b', c = '#3a4f9a') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
const big = (str, size, fill = '#fff') => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#0b1236" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const stars = (t, seed, n, amt, ymax = 1250) => skyStars(t, seed, n, { x1: W, ymax, amt });
// 空気の層（帯）
const BAND = { top: 700, bot: 1010 };
const band = (o = 1) => `<rect x="0" y="${BAND.top}" width="${W}" height="${BAND.bot - BAND.top}" fill="${TW.air}" opacity="${0.28 * o}"/>` +
  `<line x1="0" y1="${BAND.top}" x2="${W}" y2="${BAND.top}" stroke="#dcebff" stroke-width="4" stroke-dasharray="16 12" opacity="${0.8 * o}"/>`;
const hill = () => `<path d="M 0 1150 Q 300 1090 540 1110 Q 800 1130 1080 1080 L 1080 1920 L 0 1920 Z" fill="${TW.hill}"/>`;
const EYE = [540, 1095];
// 空気のかたまりが動いて、光の道がゆれる。miss>0 で目からそれる
function wobbleRay(t, amp, k = 1) {
  const off = y => amp * (Math.sin(t * 1.7 + y * 0.012) * 0.6 + Math.sin(t * 2.9 + y * 0.02 + 1) * 0.4) * (y - BAND.top) / (BAND.bot - BAND.top);
  const P = [[540, 470], [540, BAND.top]];
  for (let y = BAND.top + 40; y <= BAND.bot; y += 40) P.push([540 + off(y), y]);
  const end = P[P.length - 1][0] - 540;
  P.push([540 + end * 1.9, EYE[1]]);
  return { pts: polyPart(P, k), end: end * 1.9 };
}
const blobs = (t, o = 1) => [[200, 0, 1], [470, 1.3, 0], [760, 2.2, 1], [980, 3.1, 0], [330, 4.0, 0], [640, 5.2, 1]].map(([x, ph, warm], i) =>
  blob(x + Math.sin(t * 0.7 + ph) * 30, (BAND.top + BAND.bot) / 2 + Math.sin(t * 1.1 + ph) * 90 * (i % 2 ? 1 : -1), 120, 70, warm, { o })).join('');

window.SHORT = {
  words: ['キラキラ', '空気', 'かたまり', '曲がり方', '消えた', '現れます', 'またたき', '長く', '低い星', 'まったく'],
  capMax: 11,
  override: {
    // 1. 夜空の星がキラキラ
    hook(t) {
      let out = SKY('hk') + stars(t, 3, 140, 0.9);
      [[160, 520, 26], [880, 470, 30], [300, 860, 20], [820, 900, 22], [110, 1010, 16], [980, 760, 18]].forEach(([x, y, r], i) => { out += twStar(x, y, r, t, i + 1, 1, { glow: 1.3 }); });
      out += pop(twStar(0, 0, 90, t, 7, 1, { glow: 1.6 }), t, 0.2, 540, 690);
      out += hill();
      out += kidShow('S', t, 440, 1200, { s: 0.5, start: 0.3, n: 0, look: [3, -10], bubble: false });
      out += kidShow('B', t, 640, 1200, { s: 0.5, start: 0.5, n: 1, look: [-3, -10], bubble: false });
      out += pop(badge('キラキラ！', { fill: '#ffb21f', size: 52, pad: 40 }), t, cue(0) + 1.2, 300, 560, { end: cue(1) });
      out += pop(big('？', 200, TW.star), t, cue(1) + 0.4, 820, 640);
      return out;
    },
    // 2. 星の光は、空気の中を通って目に届く
    bend(t) {
      let out = SKY('bd') + stars(t, 5, 80, 0.2, 690) + band(prog(t, 0.2, 0.5));
      out += pop(badge('くうき', { fill: '#3a7bd5', size: 46 }), t, cue(0) + 1.4, 150, 860);
      out += pop(twStar(0, 0, 60, t, 2, 0.1, { glow: 1.5 }), t, 0.1, 540, 470);
      const k = eio(prog(t, cue(0) + 0.6, 2.6));
      out += rayLine(polyPart([[540, 470], [540, EYE[1]]], k), { w: 10 });
      out += hill();
      out += kidShow('S', t, 540, 1260, { s: 0.45, start: 0.2, n: 0, look: [0, -10], bubble: false });
      out += pop(badge('め', { fill: '#ffb21f', size: 40 }), t, cue(0) + 3.4, 690, 1030);
      return out;
    },
    // 3. 空気のかたまりが動いて、光がゆれる → 消えたり現れたり
    move(t) {
      let out = SKY('mv') + stars(t, 5, 80, 0.2, 690) + band();
      out += blobs(t, prog(t, cue(0) + 0.3, 0.6));
      out += upDown(200, 1080 - 230, t, win(t, cue(0) + 1.0, cue(1) + 1, 0.4)) + upDown(880, 850, t, win(t, cue(0) + 1.2, cue(1) + 1, 0.4));
      const amp = lerp(20, 95, prog(t, cue(1), 1.0)) * (1 + 0.5 * prog(t, cue(2), 0.6));
      const r = wobbleRay(t, amp);
      const hit = clamp(1 - (Math.abs(r.end) - 40) / 50);
      out += rayLine(r.pts, { w: 10 });
      out += star4(540, 470, 60 * (0.55 + 0.45 * hit), { o: 0.25 + 0.75 * hit, glow: 1.5 });
      out += hill();
      out += kidShow('S', t, 540, 1260, { s: 0.45, start: 0, n: 0, look: [0, -10], bubble: false });
      const sO = prog(t, cue(2), 0.3) * (1 - prog(t, cue(3) - 0.2, 0.3));
      if (sO > 0) out += g(hit < 0.5 ? badge('きえた！', { fill: '#5b6a9a', size: 50, pad: 40 }) : badge('みえた！', { fill: '#ffb21f', size: 50, pad: 40 }), { x: 820, y: 470, o: sO });
      out += pop(big('これが またたき！', 84, TW.star), t, cue(3) + 0.1, 540, 590);
      return out;
    },
    // 4. 低い星の光は、空気の中を長く通る
    horizon(t) {
      const CX = 540, CY = 2150, R = 900, RA = 1150, O = [540, 1205];
      const exitPt = deg => { const a = deg * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a), px = O[0] - CX, py = O[1] - CY, b = px * ux + py * uy, c = px * px + py * py - RA * RA; const d = -b + Math.sqrt(b * b - c); return [O[0] + ux * d, O[1] + uy * d, ux, uy]; };
      let out = SKY('hz', '#060a22', '#101a44', '#1a2a5e') + stars(t, 17, 90, 0.3, 1000);
      out += `<circle cx="${CX}" cy="${CY}" r="${RA}" fill="${TW.air}" fill-opacity="0.3" stroke="#dcebff" stroke-opacity="0.7" stroke-width="4" stroke-dasharray="16 12"/><circle cx="${CX}" cy="${CY}" r="${R}" fill="${TW.ground}"/>`;
      out += g(text(0, 0, 'くうきの そう', { size: 40, w: 900, fill: '#e3f1ff' }), { x: 860, y: 1110, o: prog(t, 0.3, 0.4) });
      const [hx, hy] = exitPt(90), [lx, ly, ux, uy] = exitPt(155);
      const HI = [540, 470], LO = [lx + ux * 150, ly + uy * 150];
      const lowAmt = lerp(0.3, 1, prog(t, cue(1), 0.5));
      out += pop(twStar(0, 0, 44, t, 2, 0.25, { glow: 1.3 }), t, 0.2, HI[0], HI[1]);
      out += g(text(0, 0, 'まうえの ほし', { size: 44, w: 900, fill: TW.star }), { x: 790, y: 470, o: prog(t, 0.5, 0.4) });
      out += pop(twStar(0, 0, 44, t, 6, lowAmt, { glow: 1.3 }), t, 0.5, LO[0], LO[1]);
      out += g(text(0, 0, 'ひくい ほし', { size: 44, w: 900, fill: TW.star }), { x: LO[0] + 80, y: LO[1] - 90, o: prog(t, 0.8, 0.4) });
      const k = eo(prog(t, cue(0) + 0.3, 1.4));
      out += rayLine(polyPart([HI, O], k), { w: 7, o: 0.85 }) + rayLine(polyPart([LO, O], k), { w: 7, o: 0.85 });
      const hk = prog(t, cue(0) + 1.8, 0.4);
      if (hk > 0) {
        out += g(`<line x1="${hx}" y1="${hy}" x2="${O[0]}" y2="${O[1]}" stroke="${TW.warm}" stroke-width="20" stroke-linecap="round"/><line x1="${lx}" y1="${ly}" x2="${O[0]}" y2="${O[1]}" stroke="${TW.warm}" stroke-width="20" stroke-linecap="round"/>`, { o: hk });
        out += pop(badge('みじかい', { fill: '#5b6a9a', size: 40 }), t, cue(0) + 2.0, 680, 920);
        out += pop(badge('ながい！', { fill: TW.warmDk, size: 46, pad: 36 }), t, cue(0) + 2.6, 300, 1010);
      }
      out += kidShow('S', t, O[0], O[1] + 45, { s: 0.25, start: 0.1, n: 0, look: [-4, -10], bubble: false });
      out += pop(big('ひくい ほしほど キラキラ！', 66, TW.star), t, cue(1) + 0.4, 540, 640);
      return out;
    },
    // 5. 空気のないお月さまから見ると、星はまたたかない
    space(t) {
      let out = `<rect width="${W}" height="1920" fill="#05060f"/>` + stars(t, 21, 160, 0, 1150);
      [[160, 520, 22], [900, 760, 20], [280, 900, 16], [700, 470, 18]].forEach(([x, y, r], i) => { out += star4(x, y, r, { glow: 1.2 }); });
      out += g(`<circle r="130" fill="#7fb6e6" opacity="0.35"/><circle r="100" fill="#2f7de1"/><path d="M -60 -40 Q -20 -70 20 -40 Q 50 -10 20 20 Q -20 40 -50 10 Z" fill="#36b24a"/><path d="M 30 40 Q 60 30 70 60 Q 40 80 20 60 Z" fill="#36b24a"/>`, { x: 820, y: 560, o: prog(t, 0.2, 0.5) });
      out += g(text(0, 0, 'ちきゅう', { size: 40, w: 900, fill: '#cfe3ff' }), { x: 820, y: 720, o: prog(t, 0.5, 0.4) });
      out += `<circle cx="540" cy="2050" r="900" fill="#b9bcc6"/>` + [[300, 1240, 60], [700, 1300, 90], [520, 1200, 34], [900, 1330, 46]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.4}" fill="#9a9eab"/>`).join('');
      out += pop(badge('おつきさま', { fill: '#6b7085', size: 44 }), t, 0.6, 220, 1110);
      out += pop(badge('くうきが ない', { fill: '#5b6a9a', size: 46, pad: 36 }), t, cue(0) + 1.6, 540, 900);
      out += pop(big('ほしが またたかない！', 76, TW.star), t, cue(0) + 3.2, 540, 1030);
      return out;
    },
  },
  outro(t) {
    let out = SKY('ot') + stars(t, 33, 120, 0.9);
    [[150, 560, 24], [930, 600, 26], [200, 1130, 18], [880, 1150, 20]].forEach(([x, y, r], i) => { out += twStar(x, y, r, t, i + 3, 1, { glow: 1.3 }); });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 520);
    out += g(big('ちきゅうの くうきが', 84), { x: 540, y: 700, o: prog(t, 0.3, 0.3) });
    out += g(big('ひかりを ゆらしていた！', 80, TW.star), { x: 540, y: 850, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1060);
    return out;
  },
};
})();
