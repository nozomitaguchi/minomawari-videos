// 月 ショート：縦の画面（1080×1920）用に描いた場面。道具（月の形・宇宙の月・地球・太陽）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff', ol = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="${ol}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const starsV = (seed, n) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(rnd(i, seed) * W).toFixed(0)}" cy="${(rnd(i, seed + 1) * 1920).toFixed(0)}" r="${(1.5 + rnd(i, seed + 2) * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.35 + rnd(i, seed + 3) * 0.5).toFixed(2)}"/>`; return s; };
const nightV = () => `<linearGradient id="nskyv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16213b"/><stop offset="1" stop-color="#33456e"/></linearGradient><rect width="${W}" height="1920" fill="url(#nskyv)"/>` + starsV(3, 80);
const townV = (col = '#0f1626') => `<path d="M 0 1160 L 0 1090 L 110 1090 L 110 1040 L 200 1040 L 200 1110 L 320 1110 L 320 1060 L 380 1020 L 440 1060 L 440 1120 L 600 1120 L 600 1070 L 720 1070 L 720 1120 L 860 1120 L 860 1050 L 940 1010 L 1020 1050 L 1020 1100 L ${W} 1100 L ${W} 1160 Z" fill="${col}"/><rect y="1158" width="${W}" height="762" fill="${col}"/>`;
const spaceV = () => `<rect width="${W}" height="1920" fill="${MN.space}"/>` + starsV(13, 90);
function kidV(who, t, x, y, sc, start, look = [0, 0]) {
  const T = talking(who), f = who === 'S' ? sister : brother;
  const body = f(NOW.t, { pose: T ? (who === 'B' ? 'cheer' : 'point') : 'stand', eyes: 'wide', mouth: T ? 'open' : 'smile', talk: T, look, hop: T && who === 'B' ? Math.abs(Math.sin(NOW.t * 9)) * 14 : 0 });
  return pop(`<g transform="scale(${sc})">${body}</g>`, t, start, x, y);
}
// 太陽は上、地球はまん中。th = 月のいる角度（-π/2 = 太陽のほう＝上）
const EV = { x: 540, y: 730, R: 210 };
function orbitV(t, th, { eye = 0 } = {}) {
  let s = spaceV() + sunL(540, 440, 56);
  for (let i = 0; i < 5; i++) { const x = 380 + i * 80, off = ((t * 120 + i * 37) % 120); s += `<line x1="${x}" y1="${505 + off}" x2="${x}" y2="${545 + off}" stroke="#ffe7a0" stroke-width="5" stroke-linecap="round" opacity="0.4"/>`; }
  s += `<circle cx="${EV.x}" cy="${EV.y}" r="${EV.R}" fill="none" stroke="#5a6a90" stroke-width="4" stroke-dasharray="10 14"/>`;
  s += earth(EV.x, EV.y, 64).replace('M 0 -64 A 64 64 0 0 1 0 64 Z" fill="#06101f"', 'M -64 0 A 64 64 0 0 0 64 0 Z" fill="#06101f"');
  const mx = EV.x + Math.cos(th) * EV.R, my = EV.y + Math.sin(th) * EV.R;
  if (eye > 0) s += g(`<line x1="${EV.x}" y1="${EV.y}" x2="${mx}" y2="${my}" stroke="#9fb6e6" stroke-width="5" stroke-dasharray="8 10"/>`, { o: eye });
  s += moonSpace(mx, my, 40, -Math.PI / 2);
  return s;
}

window.SHORT = {
  words: ['三日月', '満月', '形が変わって', '自分では光りません', 'はね返して', '明るい', '新月', '半月', '直角', '反対'],
  capMax: 11,
  override: {
    // 1. 細い三日月、まんまるの満月。形が変わって見える。どうして？
    hook(t) {
      const c1 = cue(1), c2 = cue(2), c4 = cue(4);
      let out = nightV();
      let e = t < c1 - 0.3 ? 0.9 : lerp(0.9, Math.PI, eio(prog(t, c1 - 0.3, 1.2)));
      if (t > c2 + 0.5) e = Math.PI + (t - c2 - 0.5) * 0.9;
      out += g(moonPhase(0, 0, 230, e), { x: 540, y: 720 });
      out += townV();
      out += pop(badge('みかづき', { fill: C.ochre, size: 48, pad: 40 }), t, 0.9, 540, 1035, { end: c1 - 0.2 });
      out += pop(badge('まんげつ', { fill: C.ochre, size: 48, pad: 40 }), t, c1 + 0.8, 540, 1035, { end: c2 + 0.4 });
      out += pop(badge('ひによって かたちが かわる', { fill: '#3d5a8a', size: 44, pad: 40 }), t, c2 + 0.6, 540, 450, { end: c4 + 0.1 });
      out += pop(text(0, 0, '？', { size: 200, w: 900, fill: C.yellow, extra: 'stroke="#16213b" stroke-width="16" paint-order="stroke" stroke-linejoin="round"' }), t, c4 + 0.3, 880, 500);
      out += kidV('S', t, 160, 1250, 0.45, cue(3) - 0.9, [6, -8]);
      out += sayBubble('S', 300, 1000, { tail: 'left', size: 42 });
      return out;
    },
    // 2. 月は自分では光らない。太陽の光をはね返して光る。太陽のほうの半分が、いつも明るい
    light(t) {
      const c1 = cue(1), c2 = cue(2);
      let out = spaceV();
      const sunO = prog(t, c1 - 0.2, 0.5), litK = prog(t, c1 + 0.4, 1.0);
      out += g(sunL(540, 450, 80), { o: sunO });
      out += g(text(0, 0, 'たいよう', { size: 46, w: 900, fill: '#ffe7a0' }), { x: 790, y: 465, o: sunO });
      if (sunO > 0) for (let i = 0; i < 5; i++) {
        const x = 380 + i * 80, p = ((t * 0.7 + i * 0.2) % 1), y1 = 560, y2 = 900 - Math.sqrt(230 * 230 - (x - 540) * (x - 540));
        out += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${lerp(y1, y2, Math.min(1, p * 1.6))}" stroke="#ffe7a0" stroke-width="6" stroke-linecap="round" opacity="${0.7 * sunO}"/>`;
        if (p > 0.62) { const q = (p - 0.62) / 0.38; out += `<line x1="${x}" y1="${y2}" x2="${x + (x - 540) * q * 0.9}" y2="${y2 - 160 * q}" stroke="#fff6cc" stroke-width="5" stroke-linecap="round" opacity="${(1 - q) * sunO}"/>`; }
      }
      out += `<circle cx="540" cy="900" r="230" fill="${MN.dark}"/>`;
      out += g(`<path d="M 310 900 A 230 230 0 0 1 770 900 Z" fill="${MN.lit}"/>`, { o: litK });
      out += pop(badge('じぶんでは ひからない', { fill: '#3d5a8a', size: 46, pad: 40 }), t, cue(0) + 0.6, 540, 1210, { end: c1 + 0.1 });
      out += pop(badge('ひかりを はねかえして ひかる', { fill: C.ochre, size: 46, pad: 40 }), t, c1 + 1.4, 540, 1210, { end: c2 + 0.1 });
      out += pop(badge('たいようの ほうの はんぶんが あかるい', { fill: C.ochre, size: 42, pad: 36 }), t, c2 + 0.9, 540, 1210);
      return out;
    },
    // 3. 地球のまわりを回る。太陽と同じほう＝新月、直角＝半月、反対＝満月
    phases(t) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const seg = (a, b, s0, d = 1.6) => lerp(a, b, eio(prog(t, s0, d)));
      const P = Math.PI;
      let th = seg(-P / 2 - 1.6, -P / 2, 0.6, c1 - 1.2);
      if (t > c2 - 0.6) th = seg(-P / 2, 0, c2 - 0.4);
      if (t > c3 - 0.6) th = seg(0, P / 2, c3 - 0.4);
      let out = orbitV(t, th, { eye: prog(t, c1 - 0.2, 0.4) });
      out += callout(EV.x + 50, EV.y + 40, 820, 860, 'ちきゅう', win(t, cue(0) + 0.6, c1 - 0.2, 0.3), { col: '#9fc6ff', size: 40, bg: MN.space2 });
      const vO = prog(t, c1 + 0.6, 0.4);
      out += g(`<circle r="112" fill="#0d1322" stroke="#6b7ba3" stroke-width="6"/>` + moonPhase(0, 0, 82, th + P / 2) + text(0, -136, 'ちきゅうから みると', { size: 30, w: 900, fill: '#e6ecfa' }), { x: 840, y: 1130, o: vO });
      const rel = [['たいようと おなじ ほう', c1 + 0.4, c2 - 0.4], ['たいようと ちょっかく', c2 + 0.4, c3 - 0.4], ['たいようと はんたい', c3 + 0.4, 1e9]];
      rel.forEach(([s, a, b]) => { out += g(badge(s, { fill: '#3d5a8a', size: 36, pad: 30 }), { x: 360, y: 1070, o: win(t, a, b, 0.3) }); });
      const nm = [['しんげつ', c1 + 3.4, c2 - 0.4], ['はんげつ', c2 + 2.4, c3 - 0.4], ['まんげつ', c3 + 2.8, 1e9]];
      nm.forEach(([s, a, b]) => { out += g(badge(s, { fill: C.ochre, size: 48, pad: 40 }), { x: 400, y: 1180, o: win(t, a, b, 0.3) }); });
      out += kidV('B', t, 140, 1255, 0.42, cue(4) - 0.8);
      out += sayBubble('B', 120, 930, { tail: 'left', size: 42 });
      return out;
    },
  },
  outro(t) {
    let out = nightV() + g(moonPhase(0, 0, 170, Math.PI), { x: 540, y: 1040 }) + townV() + `<rect width="${W}" height="1920" fill="#000" opacity="0.3"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('てらされた ところの', 68), { x: 540, y: 660, o: prog(t, 0.3, 0.3) });
    out += g(big('みえかたが かわる！', 76, '#ffd21f'), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
