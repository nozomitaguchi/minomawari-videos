// 雪 ショート：縦の画面（1080×1920）用に描いた場面。道具（氷のつぶ・光の線・雪の断面・雪だるま）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const winterV = () => `<linearGradient id="wbgv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SN.sky}"/><stop offset="0.5" stop-color="${SN.sky2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#wbgv)"/>`;
const fallV = (t, n = 40, o = 1) => { let s = ''; for (let i = 0; i < n; i++) { const sp = 70 + rnd(i, 31) * 80, x = rnd(i, 32) * W + Math.sin(t * 0.9 + i) * 26, y = (rnd(i, 33) * 1920 + t * sp) % 1920; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4 + rnd(i, 34) * 6}" fill="#fff" opacity="${(0.55 + rnd(i, 35) * 0.4) * o}"/>`; } return s; };
const groundV = () => `<ellipse cx="300" cy="1010" rx="700" ry="150" fill="${SN.shade}"/><ellipse cx="900" cy="990" rx="560" ry="130" fill="#eef5fa"/>` +
  snowTree(110, 930, 1.25) + snowTree(270, 900, 0.95) + snowHouse(880, 930, 1.5) + `<ellipse cx="540" cy="1500" rx="1100" ry="560" fill="#fff"/>` + snowman(620, 1150, 0.9);
// 本編の「雪の断面」を 0.64 倍にして、y 470〜900 に置く
const SEC = { s: 0.64, x: (W - 1600 * 0.64) / 2 - 160 * 0.64, y: 470 - 150 * 0.64 };
const secPt = ([x, y]) => [SEC.x + x * SEC.s, SEC.y + y * SEC.s];
const iceBlock = (t, c1, d1) => {
  let a = `<rect x="-370" y="-300" width="740" height="600" rx="36" fill="${SN.sky}"/><rect x="-370" y="200" width="740" height="100" fill="#f4f9fc"/>`;
  a += g(redMitt(1.5), { x: 0, y: 60 });
  a += `<path d="M -150 -90 L -90 -150 L 190 -150 L 190 150 L 130 210 L -150 210 Z" fill="rgba(215,238,250,0.42)" stroke="${SN.iceLine}" stroke-width="8" stroke-linejoin="round"/><path d="M -150 -90 L 130 -90 L 130 210 M 130 -90 L 190 -150" fill="none" stroke="${SN.iceLine}" stroke-width="7" stroke-linejoin="round" opacity="0.8"/><path d="M -120 -40 L -80 -70 M -124 10 L -100 -8" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`;
  const rk = prog(t, c1 + 0.2, 1.4), lp = ((t - c1) * 0.5) % 1;
  if (t > c1) {
    a += ray([[-300, -170], [300, 190]], rk, { w: 12, head: rk < 1 });
    if (rk >= 1) a += `<circle cx="${lerp(-300, 300, lp)}" cy="${lerp(-170, 190, lp)}" r="13" fill="#fff"/>`;
  }
  return a;
};

window.SHORT = {
  words: ['水がこおって', 'すきとおって', 'まっしろ', 'すきま', 'さかいめ', '向きを変えます', '外へもどって', '明るく', 'すきまがありません', '通りぬける', 'いろいろな色', '同じように', '白く見える'],
  capMax: 11,
  override: {
    // 1. 雪は水がこおったもの。水も氷も すきとおっている。なのに 雪は まっしろ。どうして？
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c4 = cue(4);
      let out = winterV() + groundV() + fallV(t);
      const cardO = 1 - prog(t, c2 - 0.5, 0.4);
      if (cardO > 0) {
        let cd = card(900, 440);
        cd += `<clipPath id="hkcv"><rect x="-400" y="-170" width="800" height="270" rx="20"/></clipPath><g clip-path="url(#hkcv)">${Array.from({ length: 20 }, (_, i) => `<rect x="${-400 + i * 40}" y="-170" width="40" height="270" fill="${i % 2 ? '#f6d9a8' : '#fbeed6'}"/>`).join('')}</g>`;
        cd += `<path d="M -300 -120 L -140 -120 L -160 70 L -280 70 Z" fill="rgba(150,200,235,0.28)" stroke="${SN.iceLine}" stroke-width="7" stroke-linejoin="round"/><path d="M -294 -70 L -146 -70 L -160 70 L -280 70 Z" fill="rgba(120,185,230,0.35)"/><path d="M -294 -70 L -146 -70" stroke="#fff" stroke-width="5"/><path d="M -270 -100 L -262 30" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.8"/>`;
        const ik = prog(t, c0 + d0 * 0.5, 0.4);
        cd += arrow(-90, -20, 60, -20, C.muted, 14, eo(ik));
        cd += g(`<rect x="-90" y="-90" width="180" height="180" rx="22" fill="rgba(190,225,245,0.35)" stroke="${SN.iceLine}" stroke-width="7"/><path d="M -60 -50 L -20 -70 M -64 -14 L -40 -26" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M 30 60 L 62 30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`, { x: 220, y: -20, o: ik, s: Math.max(back(ik), 0.001) });
        cd += text(-220, 150, 'みず', { size: 50, w: 900, fill: SN.iceDk }) + g(text(220, 150, 'こおり', { size: 50, w: 900, fill: SN.iceDk }), { o: ik });
        out += g(pop(cd, t, c0 + 0.1, 0, 0), { x: 540, y: 680, o: cardO, s: 1.05 });
        out += g(pop(badge('どちらも すきとおって いる', { fill: SN.iceDk, size: 46, pad: 40 }), t, c1 + d1 * 0.3, 540, 960), { o: cardO });
      }
      const wk = prog(t, c2 + d2 * 0.3, 0.4);
      if (wk > 0) {
        out += pop(olText(0, 0, 'まっしろ', { size: 120, sw: 18 }), t, c2 + d2 * 0.3, 540, 560);
        for (let i = 0; i < 9; i++) { const x = 80 + rnd(i, 41) * 920, y = 1050 + rnd(i, 42) * 150, tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7); out += `<path d="M ${x} ${y - 18} L ${x + 6} ${y - 6} L ${x + 18} ${y} L ${x + 6} ${y + 6} L ${x} ${y + 18} L ${x - 6} ${y + 6} L ${x - 18} ${y} L ${x - 6} ${y - 6} Z" fill="${SN.iceLine}" opacity="${wk * tw * 0.8}"/>`; }
      }
      out += pop(text(0, 0, '？', { size: 180, w: 900, fill: C.yellow, extra: `stroke="${SN.iceDk}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, c4 + 0.3, 880, 720);
      out += kidShow('B', t, 200, 1260, { s: 0.55, start: cue(3) - 0.9, n: 0, look: [8, -4] });
      return out;
    },
    // 2. つもった雪には すきま。光は さかいめで向きを変えて、あちこちへ ちらばり、外へもどる。だから明るい
    scatter(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), d3 = cueE(3) - c3;
      const gl = prog(t, c3, 0.8) * (0.8 + 0.2 * Math.sin(t * 3));
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      let s = snowSection(t, { glow: gl }) + sunDisc(250, 232, 46, 0, { glow: 0.8 });
      s += ray(RAYS[0], prog(t, c1 + 0.2, d1 - 0.4));
      s += ray(RAYS[1], prog(t, c2 + 0.1, d2 * 0.8)) + ray(RAYS[2], prog(t, c2 + 0.9, d2 * 0.75));
      [RAYS[0], RAYS[1], RAYS[2]].forEach((R, i) => { const e = R[R.length - 1], st = [cueE(1) - 0.3, c2 + 0.1 + d2 * 0.8, c2 + 0.9 + d2 * 0.75][i], k = prog(t, st, 0.4); if (k > 0) s += `<circle cx="${e[0]}" cy="${e[1] + 20}" r="${26 + 6 * Math.sin(t * 5 + i)}" fill="#fff" opacity="${0.9 * k}" filter="url(#soft)"/>`; });
      out += pop(g(s, { x: SEC.x, y: SEC.y, s: SEC.s }), t, 0.1, 0, 0);
      out += g(olText(80, 885, 'ゆきの なか', { size: 34, ol: SN.navy, anchor: 'start' }), { o: prog(t, 0.4, 0.4) });
      // すきま（くうき）と こおり
      const [gx, gy] = secPt(BGRAINS[1]);
      out += pop(badge('こおりの つぶ', { fill: SN.iceDk, size: 38, pad: 32 }), t, c0 + d0 * 0.2, 270, 1000) + pointer(270, 975, gx, gy, SN.iceDk, prog(t, c0 + d0 * 0.2 + 0.2, 0.3));
      out += pop(badge('すきま（くうき）', { fill: SN.navy2, size: 38, pad: 32 }), t, c0 + d0 * 0.5, 790, 1000) + pointer(790, 975, 720, 720, SN.navy2, prog(t, c0 + d0 * 0.5 + 0.2, 0.3));
      out += pop(badge('さかいめで、むきが かわる', { fill: SN.rayDk, size: 44, pad: 38 }), t, c1 + d1 * 0.35, 540, 1130, { end: c2 - 0.2 });
      out += pop(badge('あちこちへ ちらばって、そとへ もどる', { fill: SN.rayDk, size: 40, pad: 34 }), t, c2 + d2 * 0.45, 540, 1130, { end: c3 - 0.2 });
      out += pop(olText(0, 0, 'あかるい！', { size: 90, ol: SN.rayDk }), t, c3 + d3 * 0.3, 540, 1130);
      return out;
    },
    // 3. 氷のかたまりは すきまがない。光は ちらばらずに 通りぬけて、すきとおって見える
    block(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += pop(text(0, 0, 'こおりの かたまり', { size: 56, w: 900, fill: SN.navy }), t, 0.2, 540, 470);
      out += pop(g(iceBlock(t, c1, d1), { s: 1.2 }), t, 0.1, 540, 860);
      out += pop(badge('すきまが ない', { fill: SN.iceDk, size: 46, pad: 40 }), t, c0 + d0 * 0.45, 540, 1230, { end: c1 + d1 * 0.4 });
      out += pop(badge('とおりぬける → すきとおる', { fill: SN.rayDk, size: 46, pad: 40 }), t, c1 + d1 * 0.45, 540, 1230);
      return out;
    },
    // 4. 太陽の光には いろいろな色。雪は どの色も同じようにちらす。かたよらずにもどるので、白
    color(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2;
      let a = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      a += `<clipPath id="clcv"><rect x="40" y="420" width="1000" height="820" rx="36"/></clipPath><g clip-path="url(#clcv)"><rect x="40" y="420" width="1000" height="820" fill="${SN.navy}"/><rect x="40" y="960" width="1000" height="300" fill="#f6fafc"/>`;
      for (let i = 0; i < 17; i++) a += grain(70 + i * 60 + (i % 2) * 10, 1006 + (i % 3) * 66 + rnd(i, 71) * 20, 26, rnd(i, 72) * 3, { fo: 0.5, sw: 3 });
      a += `<path d="M 40 960 ${Array.from({ length: 13 }, (_, i) => `q 20 ${i % 2 ? 9 : -11} 40 0 t 40 0`).join(' ')}" fill="none" stroke="#fff" stroke-width="12"/></g>`;
      a += olText(1010, 1210, 'ゆき', { size: 42, ol: SN.navy, anchor: 'end' });
      const sp = eo(prog(t, c0 + d0 * 0.4, 0.9));
      const XS = LCOL.map((_, i) => 190 + i * 140);
      const TOPY = 640, drop = c1 + 0.3, back2 = c1 + d1 * 0.55, merge = c2 + d2 * 0.35;
      a += g(sunDisc(0, 0, 44, 0, { glow: 0.9 }), { x: 170, y: 520, o: prog(t, 0.3, 0.4) });
      const mv = eo(prog(t, 0.6, Math.max(0.6, c0 + d0 * 0.4 - 0.6))), wO = prog(t, 0.6, 0.4) * (1 - sp);
      if (wO > 0) a += g(`<circle r="46" fill="#fff" opacity="0.5" filter="url(#soft)"/><circle r="30" fill="#fff"/>`, { x: lerp(170, 540, mv), y: lerp(520, TOPY, mv), o: wO });
      const mk = eio(prog(t, merge, 0.9));
      LCOL.forEach((col, i) => {
        if (sp <= 0) return;
        let x = lerp(540, XS[i], sp), y = TOPY;
        const dn = prog(t, drop + i * 0.12, 1.0), up = prog(t, back2 + i * 0.12, 1.1);
        if (dn > 0 && up <= 0) { y = lerp(TOPY, 1080, eio(dn)); x += Math.sin(dn * Math.PI * 3) * 22 * (dn > 0.55 ? 1 : 0); }
        else if (up > 0) { y = lerp(1080, TOPY, eio(up)); x += Math.sin(up * Math.PI * 3) * 22 * (up < 0.45 ? 1 : 0); }
        x = lerp(x, 540, mk); y = lerp(y, TOPY + 30, mk);
        a += g(ballG(0, 0, col, 24), { x, y, o: 1 - prog(t, merge + 0.6, 0.3) });
      });
      if (mk > 0.6) a += g(`<circle r="${120 + 10 * Math.sin(t * 4)}" fill="#fff" opacity="0.55" filter="url(#glow)"/><circle r="62" fill="#fff"/>`, { x: 540, y: TOPY + 30, o: prog(t, merge + 0.6, 0.3), s: Math.max(back(prog(t, merge + 0.6, 0.4)), 0.001) });
      a += pop(badge('たいようの ひかり ＝ いろいろな いろ', { fill: C.ochre, size: 40, pad: 34 }), t, c0 + d0 * 0.55, 540, 790, { end: c1 + 0.2 });
      a += pop(badge('どの いろも、おなじように ちらす', { fill: SN.iceDk, size: 42, pad: 34 }), t, c1 + d1 * 0.3, 540, 860, { end: c2 - 0.2 });
      a += pop(badge('いろが かたよらない → しろ', { fill: C.ochre, size: 48, pad: 40 }), t, merge + 0.9, 540, 830);
      return a;
    },
  },
  outro(t) {
    let out = winterV() + groundV() + fallV(t, 30) + `<rect width="${W}" height="1920" fill="#000" opacity="0.28"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(olText(0, 0, 'すきまで ひかりが ちらばる', { size: 58, ol: SN.iceDk, sw: 12 }), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(olText(0, 0, 'だから しろい！', { size: 96, ol: SN.iceDk, sw: 16 }), { x: 540, y: 780, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
