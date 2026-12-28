// さくら ショート：縦の画面（1080×1920）用に描いた場面。道具（桜の木・花・花びら・遺伝子のふだ・はさみ・つぎほ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const skyV = (id, top = '#8fcdf2', bot = '#e9f6fc') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.62" stop-color="${bot}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
const groundV = (y) => `<path d="M 0 ${y} Q 270 ${y - 22} 540 ${y} T 1080 ${y - 8} L 1080 1920 L 0 1920 Z" fill="#9fd28a"/><path d="M 0 ${y + 70} Q 340 ${y + 46} 680 ${y + 74} T 1080 ${y + 62} L 1080 1920 L 0 1920 Z" fill="#86c274"/>`;
const TX = [210, 540, 870];

window.SHORT = {
  words: ['町じゅうの桜', '同じ日', '同じころ', 'いっせいに', 'ソメイヨシノ', '種ができない', '接ぎ木', 'コピー', '同じ遺伝子', '同じあたたかさ', '満開'],
  capMax: 11,
  override: {
    // 1. 町じゅうの桜が咲く → 同じ日に咲きはじめて 同じころに散る → どうして いっせいに？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const bloom = eo(prog(t, c0 + 0.3, 2.2)), fallT = cueF(1, 0.6), shed = 0.55 * eio(prog(t, fallT, 3.0));
      let out = skyV('skh') + g(cloudG(0.7), { x: 240 + t * 8, y: 560, o: 0.9 }) + g(cloudG(0.5), { x: 860 - t * 6, y: 640, o: 0.8 });
      out += `<path d="M 0 1050 Q 260 980 560 1040 T 1080 1010 L 1080 1920 L 0 1920 Z" fill="#b9dfa6"/>`;
      out += house(120, 1120, 1.0) + house(700, 1110, 0.9, '#f4ead8', '#5d7fa8') + house(1000, 1118, 0.95, '#f6e7d0', '#8a9a5b');
      out += groundV(1140);
      TX.forEach((x, i) => { out += g(sakuraTree(bloom, { seed: i, shed }), { x, y: 1190 - (i % 2) * 10, s: 1.4 }); });
      out += petals(t, fallT, 60, 20, 1060, 760, 1200, { span: 4.5, sp: 130, wind: -10 });
      out += head('まちじゅうの さくらが さく', t, c0 + 0.3, c1 - 0.1, SK.pinkD, 48);
      out += head('おなじ ひに さきはじめる', t, c1 + 0.2, fallT, SK.pinkD, 48);
      out += head('おなじ ころに ちる', t, fallT + 0.1, c2 - 0.1, C.blueUi, 52);
      out += head('どうして いっせいに さく？', t, c2 + 0.2, 1e9, C.redUi, 48);
      out += pop(bigQ(180), t, cueF(2, 0.45), 540, 640);
      return out;
    },
    // 2. 町の桜の多くは ソメイヨシノ
    somei(t) {
      const c0 = cue(0);
      let out = bgV();
      out += g(sakuraTree(eo(prog(t, 0.1, 1.0))), { x: 540, y: 1220, s: 2.0 });
      out += head('まちの さくらの おおくは…', t, c0 + 0.2, cueF(0, 0.45), C.ink, 46);
      out += head('ソメイヨシノ', t, cueF(0, 0.45), 1e9, SK.pinkD, 64);
      return out;
    },
    // 3. ソメイヨシノどうしでは種ができない → 枝を切って ほかの木につなぐ「接ぎ木」→ どの木も もとの1本のコピー
    graft(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const bO = 1 - prog(t, c1 - 0.3, 0.3);
      if (bO > 0) {
        let b = pop(blossom(1), t, c0 + 0.2, 210, 760, { s: 2.3 }) + pop(blossom(1), t, c0 + 0.5, 540, 760, { s: 2.3 });
        b += pop(text(0, 0, '＋', { size: 80, w: 900, fill: C.muted }), t, c0 + 0.5, 375, 760) + pop(arrowR(90), t, c0 + 0.9, 730, 760);
        b += pop(`<ellipse rx="56" ry="74" fill="#8a5a3a" stroke="${SK.trunkD}" stroke-width="6"/><path d="M -20 -36 Q -30 0 -18 36" fill="none" stroke="#b98a62" stroke-width="8" stroke-linecap="round"/>`, t, c0 + 1.1, 920, 760);
        const xk = prog(t, cueF(0, 0.5), 0.3);
        b += g(`<path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke="${C.red}" stroke-width="22" stroke-linecap="round"/>`, { x: 920, y: 760, o: xk });
        b += lab(210, 960, 'ソメイヨシノ', prog(t, c0 + 0.4, 0.3), { size: 38, col: SK.pinkD }) + lab(540, 960, 'ソメイヨシノ', prog(t, c0 + 0.7, 0.3), { size: 38, col: SK.pinkD });
        b += lab(900, 960, 'たね', prog(t, c0 + 1.2, 0.3), { size: 40, col: SK.trunkD });
        out += g(b, { o: bO });
        out += head('たねが できない', t, c0 + 0.3, c1 - 0.2, C.red, 56);
      }
      const gO = win(t, c1 - 0.1, c2 - 0.1, 0.4);
      if (gO > 0) {
        const cut = cueF(1, 0.22), mvA = cueF(1, 0.34), mvB = cueF(1, 0.66), mv = eio(prog(t, mvA, mvB - mvA)), grow = eo(prog(t, cueF(1, 0.82), 1.6));
        const TXg = 290, TYg = 1190, TS = 1.35, AX = TXg + 240, AY = TYg - 320, GX = 800, GY = 1010;
        let q = g(sakuraTree(1), { x: TXg, y: TYg, s: TS });
        q += lab(TXg, 660, 'ソメイヨシノ', prog(t, c1 + 0.2, 0.3), { size: 40, col: SK.pinkD });
        q += `<g transform="translate(${GX - 1360} ${GY - 620})"><path d="M 1330 800 Q 1340 700 1338 620 L 1382 620 Q 1380 700 1392 800 Z" fill="${SK.stock}"/><path d="M 1330 800 q -40 6 -70 26 M 1392 800 q 40 6 70 26 M 1360 800 v 30" stroke="${SK.stock}" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="1360" cy="620" rx="22" ry="7" fill="#d9b98a"/></g>`;
        q += lab(GX + 20, 1235, 'ほかの き', prog(t, mvA, 0.3), { size: 40, col: SK.stock });
        const sx = lerp(AX, GX, mv), sy = lerp(AY, GY + 2, mv) - Math.sin(mv * Math.PI) * 150, sr = lerp(64, 0, mv);
        if (t > cut) q += g(scion() + (grow > 0 ? g(sakuraTree(1), { y: -60, s: 0.55 * grow, o: grow }) : ''), { x: sx, y: sy, r: sr });
        else q += g(scion(), { x: AX, y: AY, r: 64 });
        q += g(scissors(t < cut ? 1 - prog(t, cut - 0.25, 0.2) : prog(t, cut, 0.2)), { x: AX - 30, y: AY + 110, r: -72, s: 1.3, o: win(t, c1 + 0.3, cut + 0.7, 0.25) });
        if (t > cut && t < cut + 0.5) q += spark(AX + 5, AY + 5, 70, 1 - prog(t, cut, 0.5), C.ochre);
        const tp = prog(t, mvB, 0.4);
        q += g(`<rect x="${GX - 26}" y="${GY - 20}" width="52" height="40" rx="8" fill="#fff" stroke="#c9c2b2" stroke-width="4"/><path d="M ${GX - 24} ${GY - 8} h 48 M ${GX - 24} ${GY + 6} h 48" stroke="#c9c2b2" stroke-width="3"/>`, { o: tp });
        out += g(q, { o: gO });
        out += head('えだを きる', t, c1 + 0.2, mvA + 0.2, C.ink, 54);
        out += head('ほかの きに つなぐ', t, mvA + 0.3, mvB + 0.2, C.ink, 52);
        out += head('「つぎき」で ふやす', t, mvB + 0.3, c2 - 0.2, C.accent, 56);
      }
      const cO = prog(t, c2 - 0.1, 0.5);
      if (cO > 0) {
        const CP = [[600, 830], [790, 830], [975, 830], [600, 1180], [790, 1180], [975, 1180]];
        let c = '';
        CP.forEach(([x, y], i) => {
          const st = cueF(2, 0.25) + i * 0.3, k = prog(t, st, 0.5);
          if (k > 0) c += `<line x1="260" y1="900" x2="${f1(lerp(260, x - 50, eo(k)))}" y2="${f1(lerp(900, y - 130, eo(k)))}" stroke="${SK.pinkD}" stroke-width="6" stroke-dasharray="6 16" stroke-linecap="round" opacity="0.7"/>`;
        });
        c += g(sakuraTree(1), { x: 230, y: 1190, s: 1.3 }) + lab(230, 700, 'もとの 1ぽん', prog(t, c2 + 0.2, 0.3), { size: 44, col: SK.pinkD });
        CP.forEach(([x, y], i) => { c += pop(sakuraTree(1, { seed: 0 }), t, cueF(2, 0.25) + i * 0.3 + 0.2, x, y, { s: 0.56 }); });
        out += g(c, { o: cO });
        out += head('どの きも もとの 1ぽんの コピー', t, c2 + 0.3, 1e9, SK.pinkD, 44);
      }
      return out;
    },
    // 4. 同じ遺伝子 → 同じあたたかさで いっせいに咲く → いっせいに満開、いっせいに散る
    together(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const warm = eio(prog(t, c1 + 0.2, cueF(1, 0.5) - c1 - 0.2)), b0 = cueF(1, 0.5), bloom = 0.62 * eo(prog(t, b0, 1.6)) + 0.38 * eo(prog(t, c2 + 0.2, 1.2));
      const fallT = cueF(2, 0.62), shed = 0.6 * eio(prog(t, fallT, 2.6));
      let out = skyV('skt', mix('#a9cfe6', '#8fcdf2', warm), mix('#eef3f6', '#fdf1e2', warm)) + g(sunDisc(900, 610, 62, 0, { glow: 0.4 + warm * 0.8 }), { o: 0.45 + 0.55 * warm });
      out += lab(900, 720, warm > 0.6 ? 'あたたかい' : 'さむい', prog(t, c1 - 0.2, 0.3), { size: 36, col: warm > 0.6 ? C.red : C.blueUi });
      out += groundV(1120);
      TX.forEach((x, i) => { out += g(sakuraTree(bloom, { seed: i, shed }), { x, y: 1150, s: 1.3 }); });
      out += petals(t, fallT, 60, 20, 1060, 780, 1165, { span: 3.5, sp: 120, wind: -8, seed: 9 });
      TX.forEach((x, i) => { out += pop(geneTag(SK.pinkD, 1.05), t, c0 + 0.5 + i * 0.25, x, 1212); });
      out += head('どの きも おなじ いでんし', t, cueF(0, 0.3), c1 - 0.1, SK.pinkD, 48);
      out += head('おなじ あたたかさで いっせいに さく', t, c1 + 0.2, c2 - 0.1, SK.pinkD, 40);
      out += head('いっせいに まんかい', t, c2 + 0.2, fallT, SK.pinkD, 52);
      out += head('いっせいに ちる', t, fallT + 0.1, 1e9, C.blueUi, 54);
      return out;
    },
  },
  outro(t) {
    let out = bgV('#fdeef3');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('どの きも もとは', 88, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('おなじ 1ぽんの き！', 84, SK.pinkD), { x: 540, y: 765, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 905);
    out += pop([-1, 0, 1].map(i => g(blossom(1), { x: i * 170, y: i ? 0 : -14, s: 1.1, r: i * 20 })).join(''), t, 0.9, 540, 1090);
    return out;
  },
};
})();
