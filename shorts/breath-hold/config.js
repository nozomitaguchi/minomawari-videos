// いきを とめる ショート：縦の画面（1080×1920）用に描いた場面。道具（体の絵・二酸化炭素のつぶ・メーター・はく息）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, BX = 540, BY = 905, BS = 0.85;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const shout = (str, col, size = 84) => text(0, 0, str, { size, w: 900, fill: col, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['息を止める', '苦しくなって', 'ぷはっ', 'センサー', '酸素', '二酸化炭素', 'エネルギー', '外へ出ていきます', 'どんどんたまって', '呼吸中枢', '息をして！', '止めていられない'],
  capMax: 11,
  override: {
    // 1. 「せーの」で息を止める → 苦しくなって「ぷはっ」→ どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV('#fdf3dc') + `<rect y="1140" width="${W}" height="800" fill="#ead9b4"/>`;
      const hS = mid(0, 0.55), rS = mid(1, 0.66), held = t > hS && t < rS, hard = prog(t, c1 + 0.2, Math.max(1, rS - c1 - 0.4)), rel = prog(t, rS, 1.0);
      const shake = held ? Math.sin(t * 34) * 5 * hard : 0;
      out += g(breathBody(t, { see: 0, eyes: held ? (hard > 0.4 ? 'tight' : 'closed') : 'open', mouth: held ? 'puff' : rel > 0 && rel < 1 ? 'o' : 'smile', red: held ? hard : (1 - rel) * (t > rS ? 1 : 0) }), { x: BX + shake, y: BY, s: BS });
      out += head('せーの！', t, c0 + 0.2, hS - 0.05, C.accent, 60);
      out += head('いきを とめる', t, hS, mid(1, 0.25) - 0.05, C.blueUi, 54);
      out += head('くるしい…', t, mid(1, 0.25), rS, C.redUi, 56);
      if (rel > 0) out += puffs(BX + 30, BY - 212 * BS, rel) + pop(shout('ぷはっ！', C.blueUi, 80), t, rS + 0.1, 890, 610, { end: c2 + 0.2 });
      out += head('どうして とめて いられない？', t, c2 + 0.2, 1e9, C.redUi, 46);
      out += pop(shout('？', C.ochre, 190), t, mid(2, 0.4), 890, 640);
      return out;
    },
    // 2. 体の中には 血の中を見はるセンサー → 酸素と二酸化炭素の量を感じとる
    sensor(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      out += g(breathBody(t, { inf: Math.sin(t * Math.PI / 2), sens: prog(t, c0 + 0.5, 0.5) }), { x: BX, y: BY, s: BS });
      out += tag(BX + 26 * BS, BY - 180 * BS, 190, 640, 'センサー', prog(t, mid(0, 0.5), 0.3), { col: '#a87400', size: 46 });
      // 下：血の中の 酸素と 二酸化炭素
      const pO = prog(t, c1 - 0.1, 0.4);
      if (pO > 0) {
        let p = card(1000, 110);
        p += `<rect x="-480" y="-34" width="380" height="68" rx="10" fill="#fbdcd6" stroke="${BH.bloodDk}" stroke-width="6"/>`;
        for (let i = 0; i < 8; i++) { const x = -462 + ((i * 97 + t * 70) % 344), y = (rnd(i, 2) - 0.5) * 34; p += dot(x, y, 12, i % 2 ? BH.co2 : BH.o2, Math.min(1, (x + 470) / 20, (-110 - x) / 20)); }
        p += dot(-60, 0, 15, BH.o2) + text(-36, 3, 'さんそ', { size: 36, w: 900, anchor: 'start', fill: '#2c6fb0' }) + dot(130, 0, 15, BH.co2) + text(154, 3, 'にさんかたんそ', { size: 36, w: 900, anchor: 'start', fill: BH.co2Dk });
        out += g(p, { x: 540, y: 1200, o: pO });
      }
      out += head('ちの なかを みはる センサー', t, c0 + 0.2, c1 - 0.1, '#a87400');
      out += head('2つの りょうを かんじとる', t, c1 + 0.2, 1e9, '#a87400');
      return out;
    },
    // 3. 二酸化炭素は エネルギーを使うとできる → 息をはくと外へ
    co2(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const n = 16 * prog(t, c0 + 0.6, cueE(0) - c0 - 0.6) - 10 * prog(t, c1 + 0.3, cueE(1) - c1);
      out += g(breathBody(t, { inf: Math.sin(t * Math.PI / 2), co2: Math.max(0, n), mouth: t > c1 ? 'o' : 'smile', seed: 2 }), { x: BX, y: BY, s: BS });
      out += tag(BX - 110 * BS, BY + 150 * BS, 200, 1195, 'にさんかたんそ', win(t, mid(0, 0.3), c1 + 0.3, 0.3), { col: BH.co2Dk, size: 42 });
      const mx = BX + 20, my = BY - 212 * BS;
      for (let i = 0; i < 9; i++) { const st = c1 + 0.2 + i * (cueE(1) - c1) / 9, f = prog(t, st, 1.6); if (f <= 0 || f >= 1) continue; out += co2Dot(mx + f * 420, my - f * 120 + Math.sin(f * 6 + i) * 14, 15, 1 - f * f); }
      out += g(arrow2(mx + 70, my - 20, mx + 270, my - 78, C.ochre, 12), { o: prog(t, c1 + 0.2, 0.3) });
      out += head('エネルギーを つかうと できる', t, c0 + 0.2, c1 - 0.1, BH.co2Dk);
      out += head('いきを はくと そとへ', t, c1 + 0.15, 1e9, C.blueUi, 50);
      return out;
    },
    // 4. 息を止めると 二酸化炭素がたまる → センサーが気づいて「息をして！」が強くなる → ずっとは止めていられない
    why(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = bgV();
      const hS = mid(0, 0.5), rS = mid(3, 0.55), held = t > hS && t < rS, fill = prog(t, c1, cueE(2) - c1), rel = prog(t, rS, 1.2), sg = prog(t, c2 + 0.4, 0.5) * (1 - rel);
      const n = 6 + 36 * fill - 30 * eo(rel);
      const shake = held ? Math.sin(t * 34) * 5 * sg : 0;
      if (sg > 0) { const gr = prog(t, c2 + 0.6, cueE(2) - c2); for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; out += `<circle cx="${BX}" cy="${BY - 304 * BS}" r="${50 + f * 110}" fill="none" stroke="${BH.sig}" stroke-width="${8 * gr + 3}" opacity="${sg * (1 - f) * 0.8}"/>`; } }
      out += g(breathBody(t, { inf: held ? 0.4 : Math.sin(t * Math.PI / 2 * (rel > 0 ? 2 : 1)) * (rel > 0 ? 1.5 : 1), co2: n, eyes: held ? (sg > 0.3 ? 'tight' : 'closed') : 'open', mouth: held ? 'puff' : rel > 0 && rel < 1 ? 'o' : 'smile', red: held ? fill * 0.9 : (1 - rel) * (t > rS ? 0.9 : 0), sens: sg, center: sg, sig: sg, seed: 3 }), { x: BX + shake, y: BY, s: BS });
      out += g(g(gauge(0.14 + 0.86 * fill - 0.8 * eo(rel), t, { h: 300, hot: fill - rel }), { x: 900, y: 1130 }), { o: prog(t, c1 - 0.2, 0.4) });
      if (sg > 0) {
        const gr = prog(t, c2 + 0.6, cueE(2) - c2), sz = lerp(0.8, 1.08, gr) * (1 + 0.04 * Math.sin(t * 12));
        out += g(g(badge('「いきを して！」', { fill: C.red, size: 44, pad: 40 }), { s: sz }), { x: 275, y: 1195, o: sg });
        out += tag(BX, BY - 304 * BS, 190, 640, 'こきゅうちゅうすう', prog(t, mid(2, 0.3), 0.3) * sg, { col: '#a87400', size: 34 });
      }
      if (rel > 0) {
        out += puffs(BX + 30, BY - 212 * BS, rel);
        for (let i = 0; i < 12; i++) { const f = prog(t, rS + i * 0.12, 1.5); if (f > 0 && f < 1) out += co2Dot(BX + 20 + f * 440, BY - 212 * BS - f * 110 + Math.sin(f * 6 + i) * 16, 14, 1 - f * f); }
        out += pop(shout('ぷはっ！', C.blueUi, 80), t, rS + 0.1, 890, 630);
      }
      out += head('いきを とめると…', t, c0 + 0.2, c1 - 0.1, C.blueUi, 50);
      out += head('にさんかたんそが たまる', t, c1 + 0.2, c2 - 0.1, BH.co2Dk, 48);
      out += head('あいずが どんどん つよく なる', t, c2 + 0.2, c3 - 0.1, C.redUi, 44);
      out += head('ずっとは とめて いられない', t, c3 + 0.2, 1e9, C.accent, 46);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fdf3dc');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('にさんかたんそが', 88, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('たまるから！', 100, C.redUi), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 910);
    out += pop(g(breathBody(1, { see: 0, eyes: 'tight', mouth: 'puff', red: 0.8 }), { s: 0.36, y: 120 }), t, 0.9, 540, 1060);
    return out;
  },
};
})();
