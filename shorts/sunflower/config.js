// ひまわり ショート：縦の画面（1080×1920）用に描いた場面。道具（ひまわり・お日さま・月・ハチ・立てふだ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。画面の左が東、右が西。
(() => {
const W = 1080, GY = 1200;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const skyV = (id, nk = 0, dawn = 0) => {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#7fc4ef', '#141d33', nk)}"/><stop offset="0.65" stop-color="${mix('#e3f4fc', '#33426c', nk)}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  if (nk > 0.05) for (let i = 0; i < 40; i++) o += `<circle cx="${f1(rnd(i, 3) * W)}" cy="${f1(400 + rnd(i, 4) * 650)}" r="${f1(2 + rnd(i, 5) * 3)}" fill="#fff" opacity="${f1(nk * (0.5 + 0.5 * rnd(i, 6)))}"/>`;
  if (dawn > 0) o += `<ellipse cx="0" cy="1150" rx="600" ry="400" fill="#ffb37a" opacity="${f1(0.6 * dawn)}" filter="url(#glow)"/>`;
  return o;
};
const groundV = (nk = 0) => `<path d="M 0 1150 Q 270 1120 540 1150 T 1080 1140 L 1080 1920 L 0 1920 Z" fill="${mix('#8fcf7e', '#3c5a4a', nk)}"/><path d="M 0 1196 Q 340 1176 680 1200 T 1080 1192 L 1080 1920 L 0 1920 Z" fill="${mix('#b98a55', '#55473a', nk)}"/>`;
const signsV = () => sign(120, GY + 30, 'ひがし', SF.east) + sign(960, GY + 30, 'にし', SF.west);
const sunV = sp => [lerp(110, 970, sp), 1060 - Math.sin(clamp(sp) * Math.PI) * 470];

window.SHORT = {
  words: ['お日さまを追いかけて', 'ずっと', '東', '西', '夜のうちに', '咲ききる', '動かなく', '東を向いたまま', '朝早くから', '5倍', '育っているあいだだけ'],
  capMax: 11,
  override: {
    // 1. お日さまを追いかけて回る花だ、といわれる → ほんとうに ずっと？
    hook(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = skyV('vsh') + g(cloudG(0.7), { x: 300 + t * 8, y: 640, o: 0.9 });
      const sp = lerp(0.14, 0.86, eio(prog(t, c0 + 0.6, cueE(0) - c0 + 1.2))), [sx, sy] = sunV(sp);
      let d = ''; for (let i = 0; i <= 20; i++) { const [x, y] = sunV(0.14 + 0.72 * i / 20); d += `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#fff" opacity="${0.75 * prog(t, c0 + 0.6 + i * 0.05, 0.3)}"/>`; }
      out += d + sunDisc(sx, sy, 62, 0) + groundV();
      [270, 540, 810].forEach((x, i) => { out += pop(g(sunflower({ face: 0, H: 350 }), { r: Math.sin(t * 1.3 + i) * 1.5, s: 0.95 }), t, 0.1 + i * 0.12, x, GY); });
      out += head('おひさまを おいかけて まわる？', t, c0 + 0.5, c1 - 0.1, SF.east, 44);
      out += head('ほんとうに ずっと？', t, c1 + 0.2, 1e9, C.redUi, 50);
      out += pop(bigQ(170), t, cueF(1, 0.35), 540, 700);
      return out;
    },
    // 2. 育っているひまわり：朝は東 → 昼にかけて西へ → 夜のうちに東へもどる
    track(t) {
      const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c2 = cue(2), e2 = cueE(2);
      const nk = eio(prog(t, c2 - 0.5, 1.2));
      const sp = t < c2 - 0.6 ? lerp(0.1, 0.9, eio(prog(t, c1 + 0.3, e1 - c1 - 0.5))) : lerp(0.9, 1.15, prog(t, c2 - 0.6, 1.0)), [sx, sy] = sunV(sp);
      const face = t < c2 ? lerp(-1, 1, eio(prog(t, c1 + 0.3, e1 - c1 - 0.5))) : lerp(1, -1, eio(prog(t, c2 + 0.8, e2 - c2 - 0.8)));
      let out = skyV('vst', nk);
      if (sp <= 1.0) out += sunDisc(sx, sy, 62, sp > 0.75 ? (sp - 0.75) * 3 : 0);
      out += g(moonG(), { x: 800, y: 640, o: prog(t, c2 + 0.2, 0.8) });
      out += groundV(nk) + signsV();
      [[300, 0.8], [800, 0.8], [550, 1.15]].forEach(([x, s], i) => { out += g(sunflower({ face, H: 330, bloom: 0.25, eyes: false }), { x, y: GY, s, o: prog(t, 0.1 + i * 0.1, 0.3) }); });
      out += tag(590, 830, 830, 760, 'まだ そだっている', win(t, 0.5, c1 - 0.1, 0.3), { col: SF.stemD, size: 40 });
      out += head('あさは ひがしを むいている', t, c0 + 0.4, c1 - 0.1, SF.east);
      out += head('おひさまを おって にしへ', t, c1 + 0.3, c2 - 0.6, SF.west);
      out += head('よるの うちに ひがしへ もどる', t, c2 + 0.3, 1e9, SF.east, 44);
      const tb = t < c1 + 0.3 ? 'あさ' : t < c2 - 0.6 ? (sp < 0.66 ? 'ひる' : 'ゆうがた') : 'よる';
      out += g(badge(tb, { fill: nk > 0.5 ? '#fdf3c4' : C.ochre, color: nk > 0.5 ? C.ink : '#fff', size: 44, pad: 36 }), { x: 540, y: 550 });
      return out;
    },
    // 3. 花が咲ききるころ、昼も動かなくなる → 東を向いたまま止まる
    stop(t) {
      const c0 = cue(0), c1 = cue(1), e1 = cueE(1), m = cueF(0, 0.6);
      let out = skyV('vss') + g(cloudG(0.6), { x: 820 - t * 5, y: 700, o: 0.8 });
      const sp = lerp(0.1, 0.9, prog(t, c0 + 1.2, e1 - c0 - 0.6)), [sx, sy] = sunV(sp), bl = lerp(0.25, 1, eio(prog(t, 0.4, 2.6)));
      out += sunDisc(sx, sy, 62, 0) + groundV() + signsV();
      out += g(sunflower({ face: -1, H: lerp(330, 370, bl), bloom: bl, eyes: bl > 0.9 }), { x: 560, y: GY, s: 1.2 });
      out += head('はなが さききる ころ…', t, c0 + 0.3, m - 0.1, SF.stemD);
      out += head('ひるも うごかなく なる', t, m + 0.1, c1 - 0.1, C.ochre);
      out += head('ひがしを むいた まま とまる', t, c1 + 0.3, 1e9, SF.east);
      out += pop(g(arrowR(110, SF.east), { r: 180 }), t, c1 + 0.5, 250, 760);
      return out;
    },
    // 4. 東を向いた花は朝早くから温まる → 虫が5倍も来た → 追いかけるのは育っているあいだだけ
    bees(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), EX = 360, WX = 800, FS = 0.95, HY = GY - 350 * FS;
      let out = '';
      const aO = 1 - prog(t, c2 - 0.4, 0.4);
      if (aO > 0) {
        let a = skyV('vsb') + sunDisc(110, 640, 62, 0.25) + groundV() + signsV();
        const rk = prog(t, c0 + 0.2, 0.8);
        if (rk > 0) [-40, 0, 40].forEach(d => { a += `<line x1="160" y1="${680 + d * 0.3}" x2="${f1(lerp(160, EX - 120, rk))}" y2="${f1(lerp(680 + d * 0.3, HY + d, rk))}" stroke="#fff3b0" stroke-width="12" stroke-linecap="round" stroke-dasharray="30 18" stroke-dashoffset="${f1(-t * 60)}" opacity="0.9"/>`; });
        const warm = prog(t, c0 + 0.9, 1.2);
        if (warm > 0) a += `<circle cx="${EX - 36}" cy="${f1(HY)}" r="${f1(150 + Math.sin(t * 4) * 8)}" fill="${SF.warm}" opacity="${f1(0.42 * warm)}" filter="url(#glow)"/>`;
        a += g(sunflower({ face: -1, H: 350 }), { x: EX, y: GY, s: FS }) + g(sunflower({ face: 1, H: 350 }), { x: WX, y: GY, s: FS });
        a += pop(badge('ひがしむき', { fill: SF.east, size: 42 }), t, 0.3, EX + 20, 650) + pop(badge('にしむき', { fill: SF.west, size: 42 }), t, 0.5, WX, 650);
        [[190, 800], [170, 930], [250, 1010], [260, 740], [130, 860]].forEach((p, i) => { a += beeFly(t, c1 + 0.3 + i * 0.3, [-80 - i * 40, 560 + i * 90], p, i); });
        a += beeFly(t, c1 + 0.9, [1160, 600], [950, 860], 7);
        out += g(a, { o: aO });
        out += head('あさ はやくから あたたまる', t, c0 + 0.4, c1 - 0.1, SF.warm);
        out += head('むしが 5ばいも きた', t, c1 + 0.4, c2 - 0.4, SF.east, 50);
      }
      const bO = prog(t, c2 - 0.3, 0.4);
      if (bO > 0) {
        const sp = lerp(0.1, 0.9, prog(t, c2 + 0.3, cueE(2) - c2 + 0.5)), [sx, sy] = sunV(sp);
        let b = skyV('vsb2') + sunDisc(sx, sy, 62, 0) + groundV();
        b += g(sunflower({ face: lerp(-1, 1, eio(prog(t, c2 + 0.3, cueE(2) - c2 + 0.5))), H: 330, bloom: 0.25, eyes: false }), { x: 300, y: GY, s: 0.95 });
        b += g(sunflower({ face: -1, H: 360 }), { x: 790, y: GY, s: 0.95 });
        b += lab(300, 700, 'そだっている あいだ', prog(t, c2 + 0.3, 0.3), { size: 38, col: SF.stemD }) + lab(790, 700, 'さいた あと', prog(t, c2 + 0.6, 0.3), { size: 38, col: SF.east });
        out += g(b, { o: bO });
        out += head('おいかけるのは そだつ あいだだけ', t, c2 + 0.3, 1e9, SF.stemD, 42);
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('さいた ひまわりは', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('みんな ひがしむき！', 90, SF.east), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(headG(1), { s: 1.0 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
