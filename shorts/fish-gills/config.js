// さかなのえら ショート：縦の画面（1080×1920）用。道具（きんぎょ goldfish・ぱくぱく paku・水の流れ flowFish/streaks・ひだ lamellaeView）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const WATER = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FC.water}"/><stop offset="1" stop-color="${FC.water2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
// 水そう（縦の画面用）
const TK = { x: 80, y: 440, w: 920, h: 620 };
function tankV(t) {
  const { x, y, w, h } = TK;
  let o = `<rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 32}" rx="28" fill="#e6f2f6" stroke="#9fb8c4" stroke-width="8"/>`;
  o += `<clipPath id="tkv"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#tkv)">`;
  o += `<rect x="${x}" y="${y + 46}" width="${w}" height="${h}" fill="${FC.water}"/><rect x="${x}" y="${y + h * 0.55}" width="${w}" height="${h}" fill="${FC.water2}" opacity="0.5"/>`;
  o += `<path d="M ${x - 40} ${y + 46} ${Array.from({ length: 13 }, (_, i) => `q 20 ${i % 2 ? 8 : -8} 40 0 t 40 0`).join(' ')}" fill="none" stroke="#fff" stroke-width="6" opacity="0.8" transform="translate(${(Math.sin(t * 1.2) * 10).toFixed(1)} 0)"/>`;
  o += weed(x + 90, y + h - 30, 240, t, '#5aa86a', 1) + weed(x + 140, y + h - 30, 160, t, '#6fba78', 2) + weed(x + w - 100, y + h - 30, 280, t, '#5aa86a', 3) + weed(x + w - 50, y + h - 30, 170, t, '#6fba78', 4);
  o += `<rect x="${x}" y="${y + h - 56}" width="${w}" height="60" fill="${FC.sand}"/>`;
  for (let i = 0; i < 14; i++) o += `<ellipse cx="${x + 30 + i * 64 + rnd(i, 91) * 26}" cy="${y + h - 44 + rnd(i, 92) * 22}" rx="${12 + rnd(i, 93) * 10}" ry="9" fill="${['#cdb88a', '#b9a47a', '#d9c79c'][i % 3]}"/>`;
  return o + `</g>`;
}
// えらの話で使う、流れる金魚の場面（oneway の後半と pump で同じ絵）
const FX = 600, FY = 800, FS = 4.2;
function fishFlow(t, T) {
  let b = WATER('owv') + streaks(1060, 520, 20, 520, t, { n: 4, o: 0.45, len: 60, speed: 0.4, col: '#8fc7e0', spread: 50, seed: 7 }) + streaks(1060, 1100, 20, 1100, t, { n: 4, o: 0.45, len: 60, speed: 0.4, col: '#8fc7e0', spread: 50, seed: 8 });
  return b + flowFish(FX, FY, FS, t, { T, inLen: 190, outLen: 400 });
}

window.SHORT = {
  words: ['ぱくぱく', '同じ口や鼻', '口から入って', 'えらぶた', '一方通行', '口がとじる', 'かわりばんこ', '赤いくし', 'えら', '小さなひだ', 'とても広く'],
  override: {
    // 1. 金魚はずっと水の中。口をぱくぱく
    hook(t) {
      const c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="#f6efe0"/><rect x="0" y="1090" width="${W}" height="830" fill="#c9a77a"/><rect x="0" y="1090" width="${W}" height="16" fill="#b08a5c"/>`;
      out += `<rect x="40" y="1076" width="1000" height="36" rx="12" fill="#8a6a4a"/>`;
      out += tankV(t);
      const fx = 620, fy = 730 + Math.sin(t * 1.3) * 10, S = 3.6, { m, c } = paku(t, 1.5);
      out += goldfish(fx, fy, S, { dir: -1, m, c, wag: Math.sin(t * 3.4) * 9 });
      const pk = prog(t, c1 + d1 * 0.3, 0.4);
      if (pk > 0) {
        const mx = fx - 64 * S, pr = 60 + m * 10;
        out += g(`<circle r="${pr}" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="18 14" opacity="0.9"/>`, { x: mx, y: fy, o: pk, r: t * 40 });
        out += g(olText(0, 0, 'ぱく', { size: 62, fill: '#fff', ol: FC.waveDk, sw: 12 }), { x: mx - 40, y: fy - 120, o: pk * (0.5 + 0.5 * m), s: 1 + m * 0.08 });
        out += g(olText(0, 0, 'ぱく', { size: 62, fill: '#fff', ol: FC.waveDk, sw: 12 }), { x: mx + 90, y: fy - 170, o: pk * (0.5 + 0.5 * c), s: 1 + c * 0.08 });
      }
      const eyes = t > c1 ? 'wide' : 'open';
      out += kidShow('S', t, 170, 1255, { s: 0.42, start: 0, n: 0, eyes, look: [8, -6], side: 'right', size: 42 });
      out += kidShow('B', t, 910, 1255, { s: 0.42, start: 0, n: 1, eyes, look: [-8, -6], bubble: false });
      out += pop(bigQ(150), t, c3 + 0.5, 860, 560);
      return out;
    },
    // 2. 人は同じ口や鼻から。魚の水は口から入って えらぶたから出る、一方通行
    oneway(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2);
      let out = BG('#fff9ee', '#fbefd6');
      const aO = 1 - prog(t, c1 - 0.5, 0.4);
      if (aO > 0) {
        let a = pop(badge('ひと', { fill: C.accent, size: 54, pad: 44 }), t, 0.3, 540, 470);
        const ph = Math.sin((t - c0) * 2.4), inn = clamp(ph * 2), outt = clamp(-ph * 2), on = prog(t, c0 + d0 * 0.3, 0.4);
        a += arrow(960, 820, 600, 820, FC.wave, 22, 1, on * (0.25 + 0.75 * inn)) + g(text(790, 760, 'すう', { size: 56, w: 900, fill: FC.waveDk }), { o: on * (0.3 + 0.7 * inn) });
        a += arrow(600, 910, 960, 910, '#e08a3c', 22, 1, on * (0.25 + 0.75 * outt)) + g(text(790, 980, 'はく', { size: 56, w: 900, fill: '#c8602c' }), { o: on * (0.3 + 0.7 * outt) });
        a += pop(badge('おなじ くちや はなから', { fill: C.blueUi, size: 48, pad: 38 }), t, c0 + d0 * 0.45, 540, 1170);
        out += g(a, { o: aO });
        out += kidShow('S', t, 330, 1110, { s: 0.8, start: 0.1, n: 0, bubble: false, look: [8, 0], end: c1 - 0.3 });
      }
      const bO = prog(t, c1 - 0.3, 0.5);
      if (bO > 0) {
        let b = fishFlow(t, 1.6);
        b += pop(badge('くち', { fill: FC.waveDk, size: 48 }), t, c1 + d1 * 0.3, 900, 590) + pointer(900, 628, FX + 64 * FS + 4, FY - 10, FC.waveDk, prog(t, c1 + d1 * 0.3 + 0.2, 0.3));
        b += pop(badge('えらぶた', { fill: '#b85a2a', size: 48 }), t, c1 + d1 * 0.6, 520, 520) + pointer(560, 556, FX + 30 * FS, FY - 80, '#b85a2a', prog(t, c1 + d1 * 0.6 + 0.2, 0.3));
        b += pop(badge('いっぽうつうこう', { fill: C.blueUi, size: 58, pad: 46 }), t, c2 + 0.2, 540, 1120);
        out += g(b, { o: bO });
      }
      return out;
    },
    // 3. 口がとじると えらぶたがひらく。かわりばんこ
    pump(t) {
      const c0 = cue(0), c1 = cue(1);
      const T = 2.6, { m, c } = paku(t, T);
      let out = fishFlow(t, T);
      const s1 = prog(t, c0 + 0.3, 0.4), s2 = prog(t, c0 + 1.2, 0.4);
      out += g(badge('① くちが ひらく → みずが はいる', { fill: FC.waveDk, size: 40 }), { x: 540, y: 470, o: s1 * (0.4 + 0.6 * clamp(m * 2)), s: 1 + 0.04 * clamp(m * 2) });
      out += g(badge('② くちが とじる → えらぶたが ひらく', { fill: '#b85a2a', size: 40 }), { x: 540, y: 560, o: s2 * (0.4 + 0.6 * clamp(c * 2)), s: 1 + 0.04 * clamp(c * 2) });
      out += pop(badge('かわりばんこ', { fill: C.ochre, size: 54, pad: 42 }), t, cueF(1, 0.4), 380, 1120);
      out += kidShow('B', t, 930, 1260, { s: 0.46, start: c1 + 0.6, n: 0, side: 'left', size: 42, look: [-8, -6] });
      return out;
    },
    // 4. えらぶたの下の赤いくし → 小さなひだがぎっしり → 水にふれるところが広い
    gill(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2);
      let out = WATER('glv');
      const mv = eio(prog(t, c1 - 0.6, 0.8));
      const fx = lerp(560, 500, mv), fy = lerp(820, 610, mv), S = lerp(5.6, 3.2, mv);
      const peel = eo(prog(t, c0 + d0 * 0.25, 0.9));
      out += goldfish(fx, fy, S, { peel, wag: Math.sin(t * 3) * 6 });
      const gx = fx + 16 * S, gy = fy;
      out += pop(badge('えらぶたを めくると…', { fill: '#b85a2a', size: 48 }), t, c0 + 0.3, 540, 470, { end: c1 - 0.5 });
      const eO = prog(t, c0 + d0 * 0.45, 0.3) * (1 - prog(t, c1 - 0.8, 0.3));
      out += g(badge('えら', { fill: '#a83a2c', size: 58, pad: 46 }) + olText(0, 92, 'あかい くし みたい', { size: 46, ol: '#7a2a20' }), { x: 760, y: 1110, o: eO });
      out += pointer(720, 1068, gx, gy + 24 * S, '#a83a2c', eO);
      // ルーペで1本に寄る
      const zk = prog(t, c1 - 0.2, 0.5);
      if (zk > 0) {
        const CX = 540, CY = 1010, R = 210;
        let z = `<line x1="${gx}" y1="${gy + 40}" x2="${CX - 160}" y2="${CY - 140}" stroke="#fff" stroke-width="6" stroke-dasharray="14 12"/><line x1="${gx}" y1="${gy + 40}" x2="${CX + 160}" y2="${CY - 140}" stroke="#fff" stroke-width="6" stroke-dasharray="14 12"/>`;
        z += `<circle cx="${gx}" cy="${gy + 20}" r="40" fill="none" stroke="#fff" stroke-width="6"/>`;
        z += `<clipPath id="glcv"><circle cx="0" cy="0" r="${R}"/></clipPath><g transform="translate(${CX} ${CY})"><g clip-path="url(#glcv)">${lamellaeView(t, R)}</g>`;
        z += `<circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="16"/><path d="M ${-R * 0.62} ${-R * 0.5} A ${R * 0.8} ${R * 0.8} 0 0 1 ${-R * 0.1} ${-R * 0.79}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.7"/></g>`;
        z += g(olText(CX + 280, CY - 150, 'ひだ', { size: 58, ol: '#7a2a20' }), { o: prog(t, c1 + d1 * 0.4, 0.3) });
        out += g(z, { o: zk });
        out += pop(badge('ちいさな ひだが ぎっしり', { fill: '#a83a2c', size: 48, pad: 38 }), t, c1 + d1 * 0.45, 540, 470, { end: c2 + 0.2 });
        out += pop(badge('みずに ふれる ところが ひろい', { fill: FC.waveDk, size: 48, pad: 38 }), t, c2 + 0.5, 540, 470);
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#e4f4fb', '#cfeaf5');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('ぱくぱくで', 72), { x: 540, y: 600, o: prog(t, 0.3, 0.3) });
    out += g(BIG('えらに みずを とおして', 80, FC.waveDk), { x: 540, y: 725, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('いきを してる！', 96, '#c8602c'), { x: 540, y: 850, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(flowFish(0, 0, 2.2, t, { inLen: 160, outLen: 200 }), t, 1.0, 560, 1030);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1200);
    return out;
  },
};
})();
