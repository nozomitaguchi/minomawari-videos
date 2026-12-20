// 耳あか ショート：縦の画面（1080×1920）用に描いた場面。道具（横顔・耳の入り口・耳の穴の断面・鼓膜・インクの点・ベルトコンベア）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });

window.SHORT = {
  words: ['耳あか', '入り口', 'おく', '鼓膜', 'インク', '外へ外へ', 'ゆっくり', 'ベルトコンベア', '運ぶ'],
  capMax: 11,
  override: {
    // 1. おふろあがり、耳の入り口に耳あか。でも、おくにはたまっていない。どうして入り口に？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="${EW.room}"/><rect x="0" y="1180" width="${W}" height="740" fill="${EW.floor}"/>`;
      for (let i = 0; i < 7; i++) { const f = (t * 0.07 + i * 0.137) % 1, x = 90 + (i * 233) % 900 + Math.sin(t * 0.7 + i) * 26; out += `<circle cx="${x}" cy="${1200 - f * 760}" r="${34 + (i % 3) * 14}" fill="#fff" opacity="${0.55 * Math.sin(f * Math.PI)}"/>`; }
      const HX = 260, HY = 640, HS = 0.6;
      out += g(sideHead(t), { x: HX, y: HY, s: HS });
      out += at('おふろあがり', t, 0.5, cue(1) - 0.2, C.blueUi, 450, 40);
      const zk = prog(t, fr(0, 0.4), 0.5), IX = 600, IY = 930, IR = 300, IS = 0.9;
      const ex = HX - 30 * HS + 4, ey = HY + 22 * HS + 3;
      if (zk > 0) {
        out += `<circle cx="${ex}" cy="${ey}" r="40" fill="none" stroke="${C.blueUi}" stroke-width="8" opacity="${zk}"/>`;
        const bk = eio(prog(t, cue(2) - 0.3, 0.7));
        let ins = `<circle r="${IR}" fill="${mix(EW.room, '#ffffff', 0.6)}"/><clipPath id="hkc2"><circle r="${IR - 6}"/></clipPath><g clip-path="url(#hkc2)">`;
        if (bk < 1) {
          let a = g(earFront(prog(t, cue(1) - 0.1, 0.9)), { s: 1.2, x: -50, y: -24 });
          const lk = prog(t, fr(1, 0.35), 0.4);
          a += g(arrow(80, 160, 6, 78, { col: EW.waxD, w: 8 }) + text(84, 200, 'みみあか', { size: 48, w: 900, fill: EW.waxD, anchor: 'middle' }), { o: lk });
          ins += g(a, { o: 1 - bk });
        }
        if (bk > 0) {
          let b = g(canal(t, { th: 300 }), { x: -246, y: 20, s: 0.44 });
          b += text(0, -196, 'よこから みると', { size: 36, w: 900, fill: C.muted });
          const dk = prog(t, fr(2, 0.3), 0.5);
          b += g(`<ellipse cx="110" cy="20" rx="160" ry="56" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-dasharray="14 10"/>` + text(110, 112, 'おくには ない', { size: 40, w: 900, fill: C.blueUi }), { o: dk });
          b += g(arrow(-176, -108, -190, 28, { col: EW.waxD, w: 6, head: 16 }) + text(-150, -134, 'みみあか', { size: 36, w: 900, fill: EW.waxD }), { o: prog(t, cue(2) + 0.3, 0.4) });
          ins += g(b, { o: bk });
        }
        ins += `</g><circle r="${IR}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>`;
        out += g(ins, { x: IX, y: IY, s: IS * Math.max(back(zk), 0.001), o: zk });
        out += at('みみの いりぐち', t, fr(0, 0.75), cue(2) - 0.1, C.accent, 450, 42);
        out += at('おくには たまって いない', t, cue(2) + 0.2, 1e9, C.blueUi, 450, 42);
      }
      out += kidShow('S', t, 130, 1250, { s: 0.36, start: cue(2) + 0.4, n: 0, side: 'right', size: 38 });
      out += pop(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), t, cue(4) + 0.6, 900, 620);
      return out;
    },
    // 2. 鼓膜にインクで点をつけると、点は少しずつ外へ外へ。耳の穴の皮ふは、鼓膜のまん中から外へ ゆっくり動いている
    ink(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const X0 = 70, CY = 1080, S = 0.72, FX = 540, FY = 700, FR = 200;
      const lx = x => X0 + x * S, ly = y => CY + y * S;
      const T1 = cue(1) + 0.2, T2 = fr(1, 0.62), T3 = cue(3) + (cueE(3) - cue(3)) * 0.85;
      const p1 = eio(prog(t, T1, T2 - T1)), p2 = prog(t, T2, T3 - T2);
      const dotOn = prog(t, fr(0, 0.6), 0.25);
      out += g(canal(t, { th: 215, wax: 1 }), { x: X0, y: CY, s: S });
      out += g(text(lx(40), ly(-250), 'いりぐち', { size: 34, w: 900 }) + text(lx(CW) - 40, ly(-250), 'こまく', { size: 36, w: 900, fill: '#56728a' }), { o: prog(t, 0.4, 0.4) });
      out += `<g opacity="0.5"><line x1="${lx(CW)}" y1="${ly(-wallY(CW))}" x2="${FX + 120}" y2="${FY + FR - 30}" stroke="${EW.drum}" stroke-width="5" stroke-dasharray="14 12"/></g>`;
      let f = `<circle r="${FR}" fill="${EW.drumLt}" stroke="${EW.drum}" stroke-width="14"/><circle r="${FR - 34}" fill="#fff" opacity="0.14"/>`;
      const spk = prog(t, cue(1) + 0.2, 0.6);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; f += `<line x1="${Math.cos(a) * 22}" y1="${Math.sin(a) * 22}" x2="${Math.cos(a) * (FR - 20)}" y2="${Math.sin(a) * (FR - 20)}" stroke="#fff" stroke-width="5" stroke-dasharray="4 16" stroke-dashoffset="${-t * 22}" opacity="${0.75 * spk}"/>`; }
      f += `<circle r="10" fill="${EW.drum}"/>`;
      const DA = [Math.PI * 0.72, -Math.PI * 0.2, Math.PI * 1.32];
      if (dotOn > 0) DA.forEach((a, i) => {
        const r = lerp(28, FR - 14, i === 0 ? p1 : p1 * 0.86), x = Math.cos(a) * r, y = Math.sin(a) * r;
        f += `<line x1="${Math.cos(a) * 28}" y1="${Math.sin(a) * 28}" x2="${x}" y2="${y}" stroke="${EW.ink}" stroke-width="6" stroke-linecap="round" opacity="0.3"/>`;
        f += g(`<circle r="17" fill="${EW.ink}"/><circle cx="-5" cy="-5" r="5" fill="#fff" opacity="0.5"/>`, { x, y, s: Math.max(back(dotOn), 0.001) });
      });
      const pk = win(t, fr(0, 0.3), fr(0, 0.95), 0.3), pd = eo(prog(t, fr(0, 0.3), fr(0, 0.6) - fr(0, 0.3)));
      if (pk > 0) f += g(`<g transform="rotate(-38)"><rect x="-10" y="-250" width="20" height="200" rx="8" fill="${C.ochre}"/><rect x="-12" y="-70" width="24" height="34" fill="#b9b9b9"/><path d="M -12 -36 Q 0 4 0 4 Q 0 4 12 -36 Z" fill="${EW.ink}"/></g>`, { x: Math.cos(DA[0]) * 28 + 2 + (1 - pd) * 90, y: Math.sin(DA[0]) * 28 - 2 - (1 - pd) * 110, o: pk });
      out += g(f, { x: FX, y: FY });
      out += at('こまくを しょうめんから', t, 0.4, cue(1) + 0.4, '#56728a', 450, 40);
      out += pop(badge('インクの てん', { fill: EW.ink, size: 38 }), t, fr(0, 0.7), 260, 900, { end: cue(1) + 0.4 });
      out += at('てんが そとへ うごく', t, cue(1) + 0.6, cue(3) + 0.6, EW.ink, 450, 42);
      if (dotOn > 0) {
        let px, py;
        if (p2 <= 0) { px = CW - 14 + p1 * 4; py = p1 * (wallY(CW) - 16); }
        else { const xx = lerp(CW - 16, 150, p2); px = xx; py = wallY(xx) - 16; }
        const trail = p2 > 0 ? `<path d="M ${lx(CW - 16)} ${ly(wallY(CW) - 16)} ${Array.from({ length: 21 }, (_, i) => { const xx = lerp(CW - 16, px, i / 20); return `L ${lx(xx).toFixed(1)} ${ly(wallY(xx) - 16).toFixed(1)}`; }).join(' ')}" fill="none" stroke="${EW.ink}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 14" opacity="0.6"/>` : '';
        out += trail + g(`<circle r="13" fill="${EW.ink}"/><circle cx="-4" cy="-4" r="4" fill="#fff" opacity="0.5"/>`, { x: lx(px), y: ly(py), s: Math.max(back(dotOn), 0.001) });
      }
      const ak = prog(t, cue(3) + 0.3, 0.5);
      if (ak > 0) for (let i = 0; i < 5; i++) {
        const xx = 1100 - i * 215 - ((t * 60) % 215), o = ak * clamp((xx - 40) / 120) * clamp((1150 - xx) / 120);
        if (xx < 60) continue;
        out += arrow(lx(xx + 70), ly(-wallY(xx) + 40), lx(xx - 30), ly(-wallY(xx) + 40), { col: C.redUi, w: 7, head: 18, o }) + arrow(lx(xx + 70), ly(wallY(xx) - 46), lx(xx - 30), ly(wallY(xx) - 46), { col: C.redUi, w: 7, head: 18, o });
      }
      out += at('そとへ そとへ', t, cue(3) + 0.8, 1e9, C.redUi, 450, 46);
      out += kidShow('B', t, 930, 1250, { s: 0.32, start: cue(1) + 0.6, n: 0, side: 'left', size: 38 });
      return out;
    },
    // 3. 耳の穴の皮ふは、ベルトコンベアのように外へ動いて、耳あかと古い皮ふをのせて入り口まで運ぶ
    belt(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const tb = -0.3, v1 = 95, off = 2000 + v1 * (t - tb);
      let R = card(980, 520) + text(0, -200, 'みみの あなの ひふ', { size: 48, w: 900 });
      R += g(beltPic(t, off), { x: -12, y: 26, s: 1.4 });
      R += text(-360, -70, 'いりぐち', { size: 34, w: 900 }) + text(370, -110, 'こまく', { size: 34, w: 900, fill: '#56728a' });
      R += g(arrow(200, -96, -200, -96, { col: C.redUi, w: 10, head: 26 }) + text(0, -130, 'そとへ', { size: 40, w: 900, fill: C.redUi }), { o: prog(t, cue(0) + 0.8, 0.4) });
      R += g(text(0, 210, 'みみあかと ふるい ひふを のせて はこぶ', { size: 36, w: 900, fill: C.muted }), { o: prog(t, cue(1) + 0.3, 0.4) });
      out += g(pop(R, t, 0.1, 0, 0), { x: 540, y: 800 });
      out += at('ベルトコンベアの よう', t, cue(0) + 1.4, 1e9, C.accent, 450, 46);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(canal(t, { th: 215, wax: 1 }), { x: 70, y: 900, s: 0.72 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'みみの なかの ひふが', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'そとへ はこんでいた！', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('みみの あなに ぼうや ゆびを いれないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
