// こおり ショート：縦の画面（1080×1920）用に描いた場面。道具（氷・板・熱のつぶ・温度計・手）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const AX = 290, FX = 790, BY = 930, SW = 400, TH = 80, SD = 56;
// へやの かべと つくえ
const roomV = () => `<rect width="${W}" height="1920" fill="${IC.wall}"/><rect x="0" y="880" width="${W}" height="200" fill="${IC.wood}"/><rect x="0" y="880" width="${W}" height="10" fill="#d6ad80"/><rect x="0" y="1076" width="${W}" height="58" fill="${IC.woodDk}"/><rect x="0" y="1134" width="${W}" height="786" fill="#e7d6b8"/>`;
const nameV = (x, str, o = 1) => g(text(x, 1105, str, { size: 40, w: 900, fill: '#fff6e4' }), { o });
const slabs = (t, s0 = 0.2) => [['alu', AX], ['foam', FX]].map(([k, x], i) => pop(slab(0, 0, SW, k, { th: TH, d: SD }), t, s0 + i * 0.25, x, BY)).join('');
const iceOn = (x, m, k = 1) => k <= 0 ? '' : g(iceCube(x + 22, BY - 22 - (1 - k) * 150, 130, m), { o: Math.min(1, k * 3) });
const thermos = (o) => o <= 0 ? '' : g(thermo(AX - 120, BY - 70, 0.5, { h: 170, s: 0.8 }) + thermo(FX - 120, BY - 70, 0.5, { h: 170, s: 0.8 }) +
  `<line x1="${AX - 80}" y1="${BY - 70 - (12 + 85) * 0.8}" x2="${FX - 150}" y2="${BY - 70 - (12 + 85) * 0.8}" stroke="${C.redUi}" stroke-width="5" stroke-dasharray="12 10"/>`, { o });
// アルミの板へ、下や横から 熱が流れこむ
function heatIn(t, from, k) {
  if (k <= 0) return '';
  let s = '';
  const tx = AX + 22, ty = BY + 4;
  for (let i = 0; i < 16; i++) {
    const f = ((t - from) * 0.75 + rnd(i, 51)) % 1, side = i % 3;
    const sx = side === 0 ? AX - SW / 2 + 12 : side === 1 ? AX + SW / 2 - 12 : AX - SW / 2 + 36 + rnd(i, 52) * (SW - 72);
    const sy = side === 2 ? BY + TH - 10 : BY + 16 + rnd(i, 53) * (TH - 30);
    s += heatDot(lerp(sx, tx + (rnd(i, 54) - 0.5) * 80, eio(f)), lerp(sy, ty + 6, eio(f)), 9, Math.min(1, f * 6, (1 - f) * 5) * k);
  }
  const pu = 8 * Math.sin(t * 5);
  s += g(arrow2(AX - SW / 2 - 80 - pu, BY + 44, AX - SW / 2 - 10, BY + 44, IC.heat, 12) + arrow2(AX + SW / 2 + 120 + pu, BY + 24, AX + SW / 2 + 44, BY + 24, IC.heat, 12), { o: k });
  return s;
}
// あわの板は、熱が ゆっくりしか通らない
function heatSlow(t, from, k) {
  if (k <= 0) return '';
  let s = '';
  for (let i = 0; i < 5; i++) {
    const f = ((t - from) * 0.06 + rnd(i, 55) * 0.25) % 1, sx = FX - SW / 2 + 50 + i * (SW - 100) / 4;
    s += heatDot(sx + Math.sin(t * 2 + i) * 3, lerp(BY + TH - 12, BY + 10, f), 9, k);
  }
  return s;
}
const stopW = (a) => `<rect x="-12" y="-104" width="24" height="26" rx="6" fill="${C.ink}"/><circle r="80" fill="#fff" stroke="${C.ink}" stroke-width="10"/>` +
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => `<line x1="0" y1="-66" x2="0" y2="${k % 3 ? -59 : -51}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round" transform="rotate(${k * 30})"/>`).join('') +
  `<path d="M 0 0 L 0 -58 A 58 58 0 ${a > 180 ? 1 : 0} 1 ${58 * Math.sin(a * Math.PI / 180)} ${-58 * Math.cos(a * Math.PI / 180)} Z" fill="${C.ochre}" opacity="0.35"/><line x1="0" y1="0" x2="0" y2="-54" stroke="${C.redUi}" stroke-width="8" stroke-linecap="round" transform="rotate(${a})"/><circle r="9" fill="${C.ink}"/>`;

window.SHORT = {
  words: ['アルミの板', 'あわでできた板', '早くとける', '同じ温度', '半分以上', 'こおったまま', '熱をとてもよく伝えます', '冷たく感じます', '手の熱を早くうばう', '氷を早くとかす'],
  capMax: 11,
  override: {
    // 1. アルミの板と、あわの板に、同じ氷をのせる。早くとけるのは、どっち？
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1);
      let out = roomV() + slabs(t, c0 + d0 * 0.15);
      out += nameV(AX, 'アルミの いた', prog(t, c0 + d0 * 0.25, 0.3)) + nameV(FX, 'あわの いた', prog(t, c0 + d0 * 0.45, 0.3));
      out += iceOn(AX, 0, eo(prog(t, c0 + d0 * 0.72, 0.5))) + iceOn(FX, 0, eo(prog(t, c0 + d0 * 0.78, 0.5)));
      out += pop(badge('おなじ こおり', { fill: IC.waterDk, size: 44, pad: 36 }), t, c0 + d0 * 0.85, 540, 600, { end: c1 - 0.1 });
      out += pop(badge('はやく とけるのは？', { fill: C.ochre, size: 50, pad: 40 }), t, c1, 540, 600);
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c1 + 0.2, 540, 760);
      return out;
    },
    // 2. どちらも部屋と同じ温度。1分ほどで、アルミの上は半分以上とける。あわの上はこおったまま。アルミは熱をよく伝える
    compare(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), c3 = cue(3), c4 = cue(4), d4 = cueE(4) - c4;
      const tS = c1 + d1 * 0.2, TT = Math.min(3.4, d1 * 0.55), tp = eio(prog(t, tS, TT)), late = prog(t, c4, d4);
      const mA = 0.62 * tp + 0.25 * late, mF = 0.05 * tp + 0.05 * late;
      let out = roomV() + slabs(t, 0.1) + nameV(AX, 'アルミの いた') + nameV(FX, 'あわの いた');
      out += heatIn(t, c4, prog(t, c4 + 0.3, 0.5)) + heatSlow(t, c4, prog(t, c4 + d4 * 0.6, 0.5));
      out += iceOn(AX, mA, eo(prog(t, c1 + 0.1, 0.5))) + iceOn(FX, mF, eo(prog(t, c1 + 0.25, 0.5)));
      // どちらも、部屋と同じ温度
      out += thermos(win(t, c0 + d0 * 0.45, c1 - 0.1, 0.3));
      out += pop(badge('どちらも へやと おなじ おんど', { fill: C.redUi, size: 42, pad: 36 }), t, c0 + d0 * 0.5, 540, 480, { end: c1 - 0.1 });
      // ストップウォッチ：やく1分
      const wo = win(t, c1 + 0.2, c4 - 0.3, 0.3);
      if (wo > 0) out += g(stopW(prog(t, tS, TT) * 360), { x: 540, y: 540, o: wo });
      out += pop(badge('やく 1ぷん', { fill: C.ochre, size: 42, pad: 34 }), t, tS + TT * 0.9, 540, 680, { end: c4 - 0.3 });
      out += tag(AX + 50, BY - 60, AX, 770, 'はんぶん いじょう とけた', win(t, tS + TT + 0.1, c4 - 0.3, 0.3), { col: IC.waterDk, size: 34 });
      out += tag(FX + 30, BY - 130, FX, 770, 'ほとんど こおった まま', win(t, c2 + 0.3, c4 - 0.3, 0.3), { col: IC.waterDk, size: 34 });
      out += kidShow('B', t, 190, 1270, { s: 0.6, start: c3 - 0.8, n: 0, end: c4 + 0.2, look: [8, -6] });
      // アルミは、熱をとてもよく伝える
      out += pop(badge('ねつを とても よく つたえる', { fill: IC.heatDk, size: 42, pad: 36 }), t, c4 + d4 * 0.15, 540, 500);
      out += pop(badge('したや よこから ねつが ながれこむ', { fill: '#fff', color: IC.heatDk, size: 36, pad: 32 }), t, c4 + d4 * 0.5, 540, 600);
      return out;
    },
    // 3. さわると、アルミのほうが冷たく感じる。同じ温度なのに、手の熱を早くうばう。冷たく感じる板ほど、氷を早くとかす
    feel(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2;
      const BW = 400, BH = 330, PY = 800;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      [['alu', AX, 'アルミの いた'], ['foam', FX, 'あわの いた']].forEach(([k, x, name], i) => {
        const alu = k === 'alu';
        let b = `<rect x="${-BW / 2}" y="${-BH / 2}" width="${BW}" height="${BH}" rx="24" fill="${IC.board}" filter="url(#shadow)"/>`;
        if (alu) b += `<path d="M ${-BW / 2 + 30} ${-BH / 2} h 70 l -90 ${BH} h -10 Z" fill="#fff" opacity="0.12"/><rect x="${-BW / 2}" y="${-BH / 2}" width="${BW}" height="${BH}" rx="24" fill="none" stroke="#c9d2da" stroke-width="6"/>`;
        else for (let j = 0; j < 34; j++) b += `<circle cx="${-BW / 2 + 18 + rnd(j, 71) * (BW - 36)}" cy="${-BH / 2 + 18 + rnd(j, 72) * (BH - 36)}" r="4" fill="#646b74"/>`;
        b += text(0, -BH / 2 - 40, name, { size: 42, w: 900 });
        out += pop(b, t, 0.2 + i * 0.2, x, PY);
        // 手の熱が板へ（アルミは早く・たくさん、あわはゆっくり・少し）
        const hs = c0 + d0 * 0.3;
        if (t > hs && t < c2 + 0.3) {
          let dots = '';
          const n = alu ? 14 : 4, sp = alu ? 0.8 : 0.14, R = alu ? 230 : 95;
          for (let j = 0; j < n; j++) {
            const f = ((t - hs) * sp + j / n) % 1, a = (j / n) * Math.PI * 2 + (alu ? 0.3 : 1.1), r = lerp(70, R, f);
            dots += heatDot(x + Math.cos(a) * r, PY + 20 + Math.sin(a) * r * 0.72, 10, Math.min(1, f * 5, (1 - f) * 4) * prog(t, hs, 0.4) * (1 - prog(t, c2, 0.3)));
          }
          out += `<clipPath id="fcv${i}"><rect x="${x - BW / 2}" y="${PY - BH / 2}" width="${BW}" height="${BH}" rx="24"/></clipPath><g clip-path="url(#fcv${i})">${dots}</g>`;
        }
        out += g(pop(handTop(0.6), t, c0 + d0 * 0.15 + i * 0.2, x, PY + 10), { o: 1 - prog(t, c2, 0.3) });
        // 氷：冷たく感じる板ほど、早くとける
        const io = prog(t, c2 + 0.3 + i * 0.15, 0.4);
        if (io > 0) out += g(iceCube(x + 10, PY + 40, 110, (alu ? 0.72 : 0.06) * eio(prog(t, c2 + 0.8, Math.max(1.5, d2 - 1.0)))), { o: io });
      });
      out += pop(big(0, 0, 'ひやっ', 72, IC.waterDk, { r: -8 }), t, c0 + d0 * 0.5, AX + 60, 470, { end: c2 - 0.1 });
      out += pop(big(0, 0, 'ふつう', 56, C.muted, { r: 6 }), t, c0 + d0 * 0.7, FX + 60, 470, { end: c2 - 0.1 });
      // 同じ温度なのに
      out += pop(badge('おなじ おんど なのに', { fill: C.redUi, size: 40, pad: 34 }), t, c1 + 0.2, 540, 1210, { end: c2 - 0.1 });
      out += pop(badge('ての ねつを はやく うばう', { fill: IC.heatDk, size: 34, pad: 28 }), t, c1 + d1 * 0.45, AX, 1100, { end: c2 - 0.1 });
      out += pop(badge('ゆっくり', { fill: C.blueUi, size: 34, pad: 28 }), t, c1 + d1 * 0.7, FX, 1100, { end: c2 - 0.1 });
      out += pop(badge('つめたい いたほど はやく とける', { fill: IC.waterDk, size: 40, pad: 34 }), t, c2 + 0.5, 540, 1120);
      return out;
    },
  },
  outro(t) {
    let out = roomV() + slabs(t, -1) + iceOn(AX, 0.95, 1) + iceOn(FX, 0.1, 1) + `<rect width="${W}" height="1920" fill="#000" opacity="0.28"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(big(0, 0, 'アルミの いた！', 84, '#ffd21f', { stroke: C.ink, sw: 14 }), { x: 540, y: 640, o: prog(t, 0.3, 0.3), s: lerp(0.8, 1, back(prog(t, 0.3, 0.45))) });
    out += g(big(0, 0, 'ねつを よく つたえるから', 56, '#fff', { stroke: C.ink, sw: 12 }), { y: 760, x: 540, o: prog(t, 0.7, 0.3) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
