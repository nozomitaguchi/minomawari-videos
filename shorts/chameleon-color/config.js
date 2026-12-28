// カメレオンの いろ ショート：縦の画面（1080×1920）用に描いた場面。道具（カメレオン・えだ・はっぱ・けっしょうの つぶの ならび・ひかりの すじ・えのぐ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const jungleV = () => `<rect width="${W}" height="1920" fill="#e3f1df"/><circle cx="120" cy="620" r="300" fill="#d3e9cd"/><circle cx="980" cy="1000" r="340" fill="#d3e9cd"/>` + leaf(20, 640, 20, 1.5, '#9fcf96') + leaf(1070, 1180, 190, 1.5, '#9fcf96') + leaf(900, 560, 150, 1.1, '#b5dbaa');
const BLUE = '#2f86ff';

window.SHORT = {
  words: ['色を変える', '黄色や赤', '特別な細胞', '結晶のつぶ', '光をはね返して', '光のはね返し', 'つまっています', '青い光', '広がります'],
  capMax: 11,
  override: {
    // 1. カメレオンは色を変える → 緑が黄色や赤に → どうやって？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = jungleV();
      out += branch(60, 1020, 960, 34) + leaf(900, 960, -30, 1.1) + leaf(170, 968, 200, 1.0);
      const k = eio(prog(t, c1 + 0.4, 2.4));
      out += rcAt(560, 960, 1.3, 1, rc(t, { ...cmix(CALM, EXC, k), eye: Math.sin(t * 0.9) * 0.8 }), prog(t, 0.2, 0.4));
      out += head('からだの いろを かえる', t, c0 + 0.5, c1 - 0.1, C.accent, 50);
      out += head('みどり → きいろ・あか', t, c1 + 0.3, c2 - 0.1, C.redUi, 50);
      out += head('どうやって かえて いるの？', t, c2 + 0.2, 1e9, C.redUi, 48);
      out += pop(bigQ(170), t, cueF(2, 0.4), 860, 640);
      return out;
    },
    // 2. 皮ふの表がわに特別な細胞 → 中に小さな結晶のつぶがならぶ → ならびが光をはね返して色をつくる → 絵の具ではない
    crystal(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), ZX = 560, ZY = 985, ZS = 0.88, ZR = 290;
      let out = `<rect width="${W}" height="1920" fill="#f3efe6"/>`;
      out += g(branch(60, 560, 690, 26) + rcAt(330, 690, 0.66, 1, rc(t, { eye: Math.sin(t * 0.8) * 0.6, ring: prog(t, c0 + 0.3, 0.3) })), { o: prog(t, 0.2, 0.4) });
      const zo = prog(t, c0 + 0.6, 0.5);
      out += g(`<path d="M 290 640 L ${ZX - 200} ${ZY - 170} M 350 640 L ${ZX + 190} ${ZY - 180}" stroke="${C.red}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round" fill="none"/>`, { o: zo });
      let z = `<clipPath id="vzc"><circle r="${ZR}"/></clipPath><circle r="${ZR}" fill="#eaf3e2"/><g clip-path="url(#vzc)">`;
      z += `<rect x="-300" y="-300" width="600" height="150" fill="#f3efe6"/><rect x="-300" y="-160" width="600" height="44" fill="${CALM.a}"/>`;
      [-330, 0, 330].forEach(x => { z += `<rect x="${x - 152}" y="-100" width="304" height="330" rx="46" fill="#fbfdf7" stroke="#b9cfa9" stroke-width="6"/>`; });
      const lo = prog(t, c1 + 0.3, 0.5);
      [-330, 0, 330].forEach(x => { z += g(lat(6, 6, 42, 12, LCOL), { x, y: 66, o: lo }); });
      z += `<rect x="-300" y="244" width="600" height="80" fill="#d9e6cf"/></g><circle r="${ZR}" fill="none" stroke="${C.ink}" stroke-width="10"/>`;
      const r1 = prog(t, c2 + 0.3, 0.6), r2 = prog(t, c2 + 0.9, 0.6);
      z += ray(-190, -280, -20, -30, WHITE_RAY, t, r1) + ray(-20, -30, 170, -280, BLUE, t, r2);
      out += g(z, { x: ZX, y: ZY, o: zo, s: ZS * lerp(0.9, 1, eo(zo)) });
      out += lab(840, 770, 'ひふの おもて', win(t, c0 + 1.0, c2 - 0.1, 0.3), { size: 38, col: '#3f8f4a' });
      out += tag(ZX + 110, ZY + 170, 800, 1215, 'さいぼう', win(t, cueF(0, 0.55), c1 + 0.6, 0.3), { size: 40, col: '#6c8a55' });
      out += tag(ZX - 60, ZY + 120, 300, 1215, 'けっしょうの つぶ', win(t, c1 + 0.9, c3 - 0.1, 0.3), { size: 40, col: '#3f7fae' });
      out += lab(300, 760, 'ひかり', win(t, c2 + 0.3, c3 + 0.2, 0.3), { size: 40, col: '#b98a00' });
      out += head('ひふに とくべつな さいぼう', t, c0 + 0.4, c1 - 0.1, '#3f8f4a', 46);
      out += head('ちいさな つぶが ならんでいる', t, c1 + 0.3, c2 - 0.1, '#3f7fae', 46);
      out += head('つぶの ならびが ひかりを はねかえす', t, c2 + 0.3, c3 - 0.1, C.blueUi, 40);
      // えのぐでは ない
      const po = prog(t, c3 + 0.3, 0.4);
      out += g(g(paintIcon(), { s: 1.0 }) + cross(0, 0, 0.8), { x: 850, y: 600, o: po });
      out += head('えのぐでは なく、ひかりの いろ', t, c3 + 0.3, 1e9, C.blueUi, 44);
      return out;
    },
    // 3. 落ち着いているとき、つぶの間はつまる → 青い光 → こうふんすると広がる → 黄色や赤の光
    lattice(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const row = (yc, name, col, gap, rays, ch, light, lcol, lst) => {
        let p = `<rect x="40" y="${yc - 170}" width="1000" height="340" rx="36" fill="#fff" stroke="${C.line}" stroke-width="4"/>`;
        p += `<rect x="70" y="${yc - 150}" width="320" height="300" rx="28" fill="#f1f6ee" stroke="#b9cfa9" stroke-width="5"/>` + g(lat(5, 5, gap, 12, LCOL), { x: 230, y: yc + 10 });
        p += g(rays, { x: 230, y: yc + 10 });
        p += branch(520, 1000, yc + 130, 18) + rcAt(750, yc + 130, 0.56, 1, rc(t, ch));
        p += lab(740, yc - 122, name, 1, { size: 36, col });
        p += pop(badge(light, { fill: lcol, size: 36 }), t, lst, 500, yc - 60);
        return p;
      };
      const raysL = ray(-150, -155, -10, -20, WHITE_RAY, t, prog(t, c1, 0.5), 11) + ray(-10, -20, 140, -155, BLUE, t, prog(t, c1 + 0.3, 0.6), 11);
      out += pop(row(690, 'おちついて いる', C.accent, 44, raysL, { ...CALM, eye: 0.3 }, 'あおい ひかり', BLUE, c1 + 0.8), t, c0 + 0.2, 0, 0);
      const wk = eio(prog(t, c2 + 0.5, 1.4));
      const raysR = ray(-150, -155, -10, -20, WHITE_RAY, t, prog(t, c3, 0.5), 11) + ray(-10, -20, 150, -150, '#f0a500', t, prog(t, c3 + 0.3, 0.6), 11) + ray(-10, -20, 80, -160, '#e8412c', t, prog(t, c3 + 0.6, 0.6), 11);
      out += g(row(1060, 'こうふん', C.redUi, lerp(44, 68, wk), raysR, { ...cmix(CALM, EXC, eio(prog(t, c3 + 0.4, 1.6))), eye: -0.3 }, 'きいろ・あかの ひかり', '#e07a1f', c3 + 0.9), { o: prog(t, c2 - 0.1, 0.4) });
      out += head('つぶの あいだが つまって いる', t, c0 + 0.4, c1 - 0.1, C.accent, 44);
      out += head('あおい ひかりを はねかえす', t, c1 + 0.2, c2 - 0.1, BLUE, 46);
      out += head('こうふんすると ひろがる', t, c2 + 0.2, c3 - 0.1, C.redUi, 48);
      out += head('きいろや あかを はねかえす', t, c3 + 0.2, 1e9, '#e07a1f', 46);
      return out;
    },
  },
  outro(t) {
    let out = jungleV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ひふの なかの つぶの', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ならびを かえる！', 88, '#3f7fae'), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(branch(-260, 260, 0, 22) + g(rc(t, { ...cmix(CALM, EXC, eio(prog(t, 1.2, 1.6))) }), { s: 0.7 }), t, 0.9, 540, 1200);
    return out;
  },
};
})();
