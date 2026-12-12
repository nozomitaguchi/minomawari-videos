// おふろの指しわしわ ショート：縦の画面（1080×1920）用。道具（手・指のはら・指先のだんめん）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const tiles = () => { let o = `<rect width="1080" height="1920" fill="#e2f6fb"/>`; for (let x = 0; x <= 1080; x += 180) o += `<line x1="${x}" y1="0" x2="${x}" y2="1920" stroke="#c6e9f2" stroke-width="6"/>`; for (let y = 40; y <= 1920; y += 180) o += `<line x1="0" y1="${y}" x2="1080" y2="${y}" stroke="#c6e9f2" stroke-width="6"/>`; return o; };

window.SHORT = {
  words: ['しわしわ', 'つるつる', '神経', 'しわになりません', '自分で', '汗の出口', '合図', '血管', 'きゅっと', '引っぱられて'],
  capMax: 11,
  override: {
    // 1. おふろで、指先がしわしわに
    hook(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1);
      let out = tiles();
      for (let i = 0; i < 4; i++) { const x = 140 + i * 260, f = (t * 0.22 + i * 0.27) % 1; out += `<path d="M ${x} ${1000 - f * 300} q 34 -44 0 -88 q -34 -44 0 -88" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="${0.8 * Math.min(1, f * 4, (1 - f) * 3)}"/>`; }
      const WY = 1120;
      out += `<ellipse cx="540" cy="${WY}" rx="520" ry="80" fill="#fff" stroke="#cfd9de" stroke-width="8"/><ellipse cx="540" cy="${WY}" rx="484" ry="60" fill="#bfe0f7"/>`;
      const wr = eio(prog(t, c0 + 0.8, Math.max(2, d0 - 1.0)));
      let kids = kidShow('B', t, 250, 1250, { s: 0.6, start: 0.1, n: 1, enter: 'rise', look: [8, -4], bubble: false });
      kids += kidShow('S', t, 560, 1290, { s: 0.6, start: 0.2, n: 0, enter: 'rise', look: [8, -6], bubble: false, eyes: wr > 0.5 ? 'wide' : null });
      kids += g(handPalm(0.3, wr), { x: 760, y: 1060 + (1 - eo(prog(t, 0.5, 0.6))) * 130 });
      out += `<clipPath id="hbath"><rect x="0" y="0" width="1080" height="${WY - 6}"/></clipPath><g clip-path="url(#hbath)">${kids}</g>`;
      out += `<path d="M 20 ${WY} A 520 80 0 0 0 1060 ${WY} L 1060 1920 L 20 1920 Z" fill="#fff" stroke="#cfd9de" stroke-width="8"/>`;
      out += `<g transform="translate(${940 + Math.sin(t * 1.1) * 10} ${WY - 18 + Math.sin(t * 2.2) * 4})"><ellipse cx="0" cy="8" rx="44" ry="26" fill="${C.yellow}"/><circle cx="30" cy="-22" r="22" fill="${C.yellow}"/><path d="M 48 -22 l 22 5 l -22 8 Z" fill="#f08a3c"/><circle cx="34" cy="-27" r="4" fill="${C.ink}"/></g>`;
      // 手を大きく（まるの中）→ くらべる
      const zo = win(t, 0.7, c1 - 0.1, 0.4);
      if (zo > 0) out += g(`<line x1="760" y1="990" x2="640" y2="860" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/><circle cx="540" cy="640" r="250" fill="#fff" stroke="${C.blueUi}" stroke-width="12"/><clipPath id="hzc"><circle cx="540" cy="640" r="244"/></clipPath><g clip-path="url(#hzc)">${g(handPalm(1.15, wr), { x: 555, y: 700 })}</g>`, { o: zo });
      out += pop(badge('しわしわ', { fill: '#b47c5c', size: 56, pad: 40 }), t, c0 + d0 * 0.7, 820, 440, { end: c1 - 0.1 });
      const co = prog(t, c1 - 0.1, 0.4);
      if (co > 0) {
        let c = card(860, 520);
        c += g(fingerPad(0), { x: -210, y: -20, s: 0.78 }) + g(fingerPad(1, { seed: 3 }), { x: 210, y: -20, s: 0.78 });
        c += text(-210, -210, 'はいった ばかり', { size: 40, w: 900, fill: C.muted }) + text(210, -210, 'しばらく すると', { size: 40, w: 900, fill: C.muted });
        c += text(-210, 216, 'つるつる', { size: 56, w: 900, fill: FW.waterDk }) + text(210, 216, 'しわしわ', { size: 56, w: 900, fill: FW.wr });
        c += arrow2(-60, -20, 60, -20, C.ink, 14);
        out += g(c, { x: 540, y: 680 - (1 - eo(co)) * 30, o: co });
      }
      out += talkBubble('S', 780, 985, 610, 1060, 44);
      out += pop(BIG('？', 200, C.ochre), t, cue(3) + 0.5, 540, 700);
      return out;
    },
    // 2. 神経がはたらかない指は、しわにならない → 体が自分でつくっている
    nerve(t) {
      const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2);
      let out = BG('#fff7d6', '#ffefb0');
      out += pop(badge('てがかりは「しんけい」', { fill: FW.nerve, color: C.ink, size: 54, pad: 44 }), t, c0 + 0.2, 540, 470);
      const soak = c1 + d1 * 0.45, wr = eio(prog(t, soak, 2.2)), pulse = 0.75 + 0.25 * Math.sin(t * 6);
      [[290, true, 'はたらく'], [790, false, 'はたらかない']].forEach(([x, ok, name], i) => {
        let c = card(460, 640);
        c += text(0, -284, 'しんけいが', { size: 34, w: 900, fill: C.muted }) + text(0, -240, name, { size: 44, w: 900, fill: ok ? FW.nerveDk : C.muted });
        c += `<g transform="translate(0 -20) rotate(180) scale(0.72)">${fingerPad(ok ? wr : 0, { seed: 3 })}</g>`;
        const nl = `M 0 -190 Q 14 -140 0 -100 T 0 -30`;
        c += ok ? `<path d="${nl}" fill="none" stroke="#ffe27a" stroke-width="18" stroke-linecap="round" opacity="${0.45 * pulse}"/><path d="${nl}" fill="none" stroke="${FW.nerve}" stroke-width="8" stroke-linecap="round"/>` + zap(34, -140 + ((t * 60) % 90), 1.1, 0.9)
          : `<path d="${nl}" fill="none" stroke="#a9a9a2" stroke-width="8" stroke-linecap="round" stroke-dasharray="14 14"/><g transform="translate(46 -120)"><circle r="26" fill="#fff" stroke="${C.red}" stroke-width="6"/><path d="M -11 -11 L 11 11 M 11 -11 L -11 11" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/></g>`;
        c += `<rect x="-150" y="20" width="300" height="130" fill="${FW.water}" opacity="0.4"/><path d="M -160 -20 V 134 Q -160 154 -140 154 H 140 Q 160 154 160 134 V -20" fill="none" stroke="#8fb3c6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
        c += g(text(0, 230, ok ? 'しわしわ' : 'しわに ならない', { size: ok ? 56 : 46, w: 900, fill: ok ? FW.wr : FW.waterDk }), { o: prog(t, soak + 1.8 + i * 0.6, 0.4) });
        out += pop(c, t, c1 + 0.1 + i * 0.6, x, 870);
      });
      const so = prog(t, c2 - 0.1, 0.4);
      if (so > 0) {
        out += `<rect width="1080" height="1920" fill="#fff7d6" opacity="${0.97 * so}"/>`;
        out += g(BIG('しわは、からだが', 76), { x: 540, y: 640, o: so });
        out += g(BIG('じぶんで つくって いる！', 84, '#b47c5c'), { x: 540, y: 780, o: prog(t, c2 + 0.5, 0.3), s: lerp(0.85, 1, back(prog(t, c2 + 0.5, 0.45))) });
        out += kidShow('B', t, 700, 1250, { s: 0.55, start: cue(3) - 0.8, n: 0, side: 'left' });
      }
      return out;
    },
    // 3. しわができる順番：水がしみこむ → 神経が合図 → 血管がちぢむ → 中身がへる → 皮ふが引っぱられる
    steps(t) {
      let out = BG('#ffeef0', '#ffdfe3');
      const k = [0, 1, 2, 3, 4].map(i => cue(i));
      const water = prog(t, k[0] + 1.0, 2.5), sig = prog(t, k[1] + 0.3, 1.0) * (1 - 0.6 * prog(t, k[3], 1.5));
      const shrink = eio(prog(t, k[2] + 1.0, 2.0)), pull = eio(prog(t, k[4] + 0.8, 2.4));
      const s = 0.9;
      out += g(`<g transform="translate(${540 - 650 * s} ${770 - 505 * s}) scale(${s})">${tipSection(t, { water, sig, shrink, pull })}</g>`, { o: prog(t, 0.1, 0.4) });
      const ST = [['1', 'みずが しみこむ', FW.waterDk], ['2', 'しんけいが あいず', FW.nerveDk], ['3', 'けっかんが ちぢむ', FW.vesselDk], ['4', 'なかみが すこし へる', FW.vesselDk], ['5', 'ひふが ひっぱられる', C.ochre]];
      const now = t < k[1] ? 0 : t < k[2] ? 1 : t < k[3] ? 2 : t < k[4] ? 3 : 4;
      const [n, str, col] = ST[now];
      const bw = tw(str, 54, 900) + 80;
      out += g(`<circle cx="0" cy="0" r="44" fill="${col}"/>` + text(0, 3, n, { size: 52, w: 900, fill: '#fff', ls: 0 }), { x: 580 - bw / 2 - 64, y: 1130 });
      out += g(badge(str, { fill: col, size: 54, pad: 40 }), { x: 580, y: 1130, s: lerp(0.85, 1, back(prog(t, k[now] - 0.1, 0.4))) });
      out += pop(badge('ゆびさきの なかを おおきく', { fill: '#b47c5c', size: 40, pad: 30 }), t, 0.3, 540, 460);
      out += kidShow('K', t, 960, 1250, { s: 0.45, start: cue(5) - 0.8, n: 0, side: 'left', size: 40 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('けっかんが ちぢんで', 72), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('ひふが ひっぱられる！', 92, '#b47c5c'), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'おふろは おとなと いっしょに', { size: 46, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 180, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
