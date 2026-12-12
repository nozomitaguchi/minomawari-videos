// 湯気と白い息 ショート：縦の画面（1080×1920）用に描いた場面。道具（やかん・こんろ・湯気・ルーペの丸・輪とつぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const winterV = (id, gy) => skyG(id, WB.skyT, WB.skyB, { w: W, h: gy }) + `<circle cx="900" cy="500" r="60" fill="#fff6d0" opacity="0.9"/><circle cx="900" cy="500" r="104" fill="#fff6d0" opacity="0.25"/>` +
  `<path d="M 0 ${gy - 60} Q 260 ${gy - 140} 540 ${gy - 60} T ${W} ${gy - 80} L ${W} ${gy} L 0 ${gy} Z" fill="${WB.snowDk}"/><rect x="0" y="${gy}" width="${W}" height="${1920 - gy}" fill="${WB.snow}"/><rect x="0" y="${gy}" width="${W}" height="10" fill="${WB.snowDk}"/>`;
const roomV = (gy) => `<rect width="${W}" height="1920" fill="${WB.wall}"/><rect x="0" y="${gy}" width="${W}" height="${1920 - gy}" fill="${WB.counter}"/><rect x="0" y="${gy}" width="${W}" height="14" fill="${WB.counterDk}"/>`;
const pill = (str, col, size = 36) => { const w = tw(str, size, 900) + 44; return `<rect x="${-w / 2}" y="${-size * 0.78}" width="${w}" height="${size * 1.56}" rx="${size * 0.78}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(0, 2, str, { size, w: 900, fill: col }); };

window.SHORT = {
  words: ['白いもや', '湯気', '白い息', '水蒸気', '目に見えません', '小さな水のつぶ', '光', 'ちらす', 'あたたか', '冷たい空気', 'もちきれなく'],
  capMax: 11,
  override: {
    // 1. 寒い朝、外で「はー」。白いもや。湯気や白い息が白く見えるのは、どうして？
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c2 = cue(2);
      let out = winterV('hskv', 1130) + house(860, 1132, 1.6, '#e9dcc6', '#9a6a55') + bareTree(620, 1132, 1.3);
      const BX = 470, BY = 1250, BS = 0.75, mx = BX + 26, my = BY - 242 * BS;
      const tB = c0 + d0 * 0.38, bo = prog(t, tB, 0.5);
      out += breathPuffs(mx, my, t, { o: bo, len: 380, dir: -30, r1: 80 });
      out += kidShow('S', t, 210, 1250, { s: 0.68, start: 0, n: 1, bubble: false, look: [8, -2], eyes: t > tB && t < tB + 2 ? 'wide' : 'open' });
      out += kidShow('B', t, BX, BY, { s: BS, start: 0, n: 0, mouth: t > tB ? 'o' : null });
      out += pop(big(0, 0, 'はー', 120, WB.coldDk), t, tB, 820, 620, { end: c2 - 0.2, d: 0.3 });
      // やかんの湯気も、しろい
      const ko = prog(t, c2 - 0.2, 0.4);
      if (ko > 0) {
        let k = `<clipPath id="hkv"><rect x="-230" y="-200" width="460" height="400" rx="28"/></clipPath><rect x="-230" y="-200" width="460" height="400" rx="28" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#hkv)"><rect x="-230" y="-200" width="460" height="400" fill="${WB.wall}"/><rect x="-230" y="130" width="460" height="70" fill="${WB.counter}"/>`;
        k += stove(-70, 110, 260, t) + kettle(-70, 104, 2.3) + steam(-70 + 65 * 2.3, 104 - 64 * 2.3, t, { gap: 34, len: 170, dir: -64, r1: 44 }) + `</g>`;
        k += g(badge('やかんの ゆげ', { fill: C.ochre, size: 36 }), { y: -200 });
        out += g(k, { x: 780, y: 640, o: ko, s: lerp(0.9, 1, eo(ko)) });
        out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c2 + 1.0, 280, 600);
      }
      return out;
    },
    // 2. 水蒸気は見えない。白いのは、冷えてできた小さな水のつぶ。つぶが光をちらす
    vapor(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), d3 = cueE(3) - c3;
      let out = roomV(1220);
      const KX = 200, KY = 1210, KS = 3.0, sx = KX + 65 * KS, sy = KY - 64 * KS;
      out += stove(KX, KY + 6, 360, t) + kettle(KX, KY, KS) + steam(sx, sy, t, { gap: 56, len: 330, dir: -68, r1: 70 });
      const LX = 810, AY = 570, BY = 1040, R = 140;
      // すいじょうき（気体）
      const aO = prog(t, c0 + 0.8, 0.4);
      if (aO > 0) {
        let a = `<line x1="${sx + 16}" y1="${sy - 24}" x2="${LX - R + 10}" y2="${AY + 60}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="12 10"/><circle cx="${sx + 14}" cy="${sy - 26}" r="30" fill="none" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="12 8"/>`;
        let inn = `<rect x="${LX - R}" y="${AY - R}" width="${R * 2}" height="${R * 2}" fill="#f4fafd"/>` + specks(LX, AY, R, 14, t, { k: 0, seed: 3, rr: 14 });
        const lo = prog(t, c3 + 0.3, 0.4);
        if (lo > 0) for (let i = 0; i < 3; i++) { const y = AY - 60 + i * 60, f = ((t - c3) * 0.7 + i * 0.3) % 1; inn += `<line x1="${LX - R}" y1="${y}" x2="${LX + R}" y2="${y}" stroke="${WB.light}" stroke-width="10" opacity="${0.5 * lo}"/><circle cx="${LX - R + f * R * 2}" cy="${y}" r="10" fill="${WB.light}" opacity="${lo}"/>`; }
        a += lens(LX, AY, R, inn, { id: 'vva' }) + g(badge('すいじょうき', { fill: WB.vapor, size: 42, pad: 34 }), { x: LX, y: AY - R });
        out += g(a, { o: aO });
        out += pop(badge('めに みえない', { fill: C.ink, size: 36 }), t, c1 + 0.4, LX, AY + R + 40, { end: c3 - 0.1 });
        out += pop(badge('ひかりが とおりぬける', { fill: '#b98a00', size: 32 }), t, c3 + 0.6, LX, AY + R + 40);
      }
      // 小さな 水のつぶ
      const bO = prog(t, c2 + 0.3, 0.4);
      if (bO > 0) {
        const px = sx + Math.cos(rad(-68)) * 250, py = sy + Math.sin(rad(-68)) * 250;
        let b = `<path d="M ${px + 50} ${py + 10} Q ${LX - R - 60} ${BY - 60} ${LX - R + 6} ${BY - 20}" fill="none" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="12 10"/><circle cx="${px}" cy="${py}" r="56" fill="none" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="12 8"/>`;
        let inn = `<rect x="${LX - R}" y="${BY - R}" width="${R * 2}" height="${R * 2}" fill="#f1f4f6"/>` + specks(LX, BY, R, 20, t, { k: 1, seed: 7, rr: 14 });
        const lo = prog(t, c3 + d3 * 0.35, 0.4);
        if (lo > 0) {
          for (let i = 0; i < 3; i++) { const y = BY - 60 + i * 60; inn += `<line x1="${LX - R}" y1="${y}" x2="${LX - 50 + i * 22}" y2="${y}" stroke="${WB.light}" stroke-width="10" opacity="${0.55 * lo}"/>`; }
          for (let i = 0; i < 9; i++) { const q = i / 9 * Math.PI * 2 + 0.3, f = ((t - c3) * 0.9 + rnd(i, 4)) % 1, ox = LX - 34 + (i % 3) * 26, oy = BY - 52 + (i % 3) * 54; inn += `<line x1="${ox + Math.cos(q) * (12 + f * 52)}" y1="${oy + Math.sin(q) * (12 + f * 52)}" x2="${ox + Math.cos(q) * (34 + f * 52)}" y2="${oy + Math.sin(q) * (34 + f * 52)}" stroke="${WB.light}" stroke-width="8" stroke-linecap="round" opacity="${lo * (1 - f)}"/>`; }
        }
        b += lens(LX, BY, R, inn, { id: 'vvb' }) + g(badge('ちいさな みずの つぶ', { fill: WB.drop, size: 40, pad: 32 }), { x: LX, y: BY - R });
        out += g(b, { o: bO });
        out += g(arrow2(LX - 90, AY + R + 84, LX - 90, BY - R - 34, WB.cold, 12) + text(LX + 10, (AY + BY) / 2 + 26, 'ひえる', { size: 36, w: 900, fill: WB.coldDk, anchor: 'start' }), { o: prog(t, c2 + d2 * 0.3, 0.4) * (1 - prog(t, c3, 0.3)) });
        out += pop(badge('しろく みえる', { fill: C.ink, size: 36 }), t, c2 + d2 * 0.6, LX, BY + R + 40, { end: c3 - 0.1 });
        out += pop(badge('ひかりを ちらす', { fill: '#b98a00', size: 34 }), t, c3 + d3 * 0.4, LX, BY + R + 40);
      }
      return out;
    },
    // 3. 白い息：あたたかくて水蒸気がいっぱいの息 ＋ 冷たい外の空気 → もちきれず、小さな水のつぶ
    breath(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2;
      let out = winterV('bskv', 1150);
      const BX = 170, BY = 1260, BS = 0.66, mx = BX + 26, my = BY - 242 * BS;
      out += breathPuffs(mx, my, t, { o: 1, len: 300, dir: -14, r1: 62, n: 6 });
      out += kidShow('B', t, BX, BY, { s: BS, start: 0, n: 0, bubble: false, mouth: 'o', enter: 'pop' });
      const R = 135, Y = 570, X1 = 290, X2 = 790, X3 = 720, Y3 = 930;
      const o1 = prog(t, c0 + 0.3, 0.4), o2 = prog(t, c1 + 0.2, 0.4), o3 = prog(t, c1 + d1 * 0.6, 0.4);
      if (o1 > 0) {
        out += g(lens(X1, Y, R, `<rect x="${X1 - R}" y="${Y - R}" width="${R * 2}" height="${R * 2}" fill="${WB.warmLt}"/>` + specks(X1, Y, R, 20, t, { k: 0, seed: 21, rr: 12 }), { id: 'bv1' }) + g(badge('はく いき', { fill: WB.warm, size: 38 }), { x: X1, y: Y - R }), { o: o1 });
        out += pop(pill('あたたかい', WB.warmDk, 36), t, c0 + d0 * 0.3, X1, Y + R + 40) + pop(pill('すいじょうきが いっぱい', WB.warmDk, 28), t, c0 + d0 * 0.55, X1, Y + R + 100);
      }
      if (o2 > 0) {
        out += g(text((X1 + X2) / 2, Y + 2, '＋', { size: 64, w: 900, fill: C.ink }) + lens(X2, Y, R, `<rect x="${X2 - R}" y="${Y - R}" width="${R * 2}" height="${R * 2}" fill="${WB.coldLt}"/>` + specks(X2, Y, R, 5, t, { k: 0, seed: 25, rr: 12 }), { id: 'bv2' }) + g(badge('そとの くうき', { fill: WB.cold, size: 38 }), { x: X2, y: Y - R }), { o: o2 });
        out += pop(pill('つめたい', WB.coldDk, 36), t, c1 + 0.5, X2, Y + R + 40);
      }
      if (o3 > 0) {
        const k = eio(prog(t, c2 + 0.2, 1.6)) * 0.62, wh = prog(t, c2 + 0.9, 1.0);
        out += g(lens(X3, Y3, R, `<rect x="${X3 - R}" y="${Y3 - R}" width="${R * 2}" height="${R * 2}" fill="${mix('#e6eef5', '#f6f8f9', wh)}"/>` + specks(X3, Y3, R, 20, t, { k, seed: 21, rr: 12 }), { id: 'bv3' }), { o: o3 });
        out += pop(badge('まざると…', { fill: C.ink, size: 38 }), t, c1 + d1 * 0.6, 380, Y3 - 40, { end: c2 + d2 * 0.5 });
        out += pop(pill('もちきれない！', C.redUi, 36), t, c1 + d1 * 0.8, X3, Y3 + R + 44, { end: c2 + 0.5 });
        out += pop(pill('みずの つぶが できる', WB.drop, 32), t, c2 + 0.6, X3, Y3 + R + 44);
        out += pop(badge('これが しろい いき', { fill: WB.drop, size: 40, pad: 34 }), t, c2 + d2 * 0.5, 380, Y3 - 40);
      }
      return out;
    },
  },
  outro(t) {
    let out = winterV('skov', 1150) + breathPuffs(500, 1100, t, { o: 0.9, len: 300, dir: -40, r1: 70 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.26"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(big(0, 0, 'ひえて できた', 66, C.ink, { sw: 14 }), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(big(0, 0, 'ちいさな みずの つぶ！', 76, WB.drop, { sw: 14 }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ゆげは あつい。ちかづかないでね', { fill: C.red, size: 38 }), t, 1.0, 540, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
