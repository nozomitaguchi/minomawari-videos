// セミ ショート：縦の画面（1080×1920）用に描いた場面。道具（木・セミ・幼虫・土と根・音の波）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (str, t, st, en, col, x = 540, y = 450, size = 42, color = '#fff') => pop(badge(str, { fill: col, size, color }), t, st, x, y, { end: en });
const lightBadge = (str, t, st, en, x, y, size = 38) => pop(badge(str, { fill: 'rgba(255,250,240,0.92)', color: C.ink, size }), t, st, x, y, { end: en });

window.SHORT = {
  words: ['夏', 'セミ', '冬', '土の中', '幼虫', '木の根', '水', 'からをぬいで', '数週間から1か月', '短いあいだ'],
  capMax: 11,
  override: {
    // 1. 夏はセミの大きな声。冬の公園では聞こえない。どうして夏に鳴く？
    hook(t) {
      const c1 = cue(1), c3 = cue(3);
      const wk = eio(prog(t, c1 - 0.2, 1.3)) * (1 - eio(prog(t, c3 - 0.3, 1.0)));
      const sing = 1 - clamp(wk * 3);
      const OX = -730, OY = 300;
      let w = skyRect('skh', 0, { x: 0, y: -400, w: 1920, h: 1480 }) + `<rect y="-400" width="1920" height="1480" fill="#e6ecf2" opacity="${0.85 * wk}"/>`;
      w += cloud(((700 + t * 16) % 2300) - 180, -120, 0.8, '#fff', 0.9);
      w += `<path d="M 0 790 Q 420 700 860 770 T 1920 740 L 1920 1500 L 0 1500 Z" fill="${mix('#93cf8c', '#eef2f5', wk)}"/>`;
      w += hookTree(wk);
      w += `<path d="M 0 880 Q 620 810 1240 890 T 1920 860 L 1920 1700 L 0 1700 Z" fill="${mix('#5fae5f', '#dfe6ec', wk)}"/>`;
      const { x: TX } = HOOK_TREE, CY = 610;
      w += g(cicadaTop(0, 0, 3.4), { x: TX, y: CY + Math.sin(t * 30) * 1.2 * sing, o: sing });
      w += soundWaves(TX + 110, CY, t, { dir: 1, n: 3, r0: 30, step: 60, o: sing, w: 10 }) + soundWaves(TX - 110, CY, t, { dir: -1, n: 3, r0: 30, step: 60, o: sing, w: 10 });
      w += notesUp(TX, CY - 60, t, { n: 4, spread: 330, rise: 200, s: 3.2, o: sing });
      let out = `<rect width="${W}" height="1920" fill="${mix('#5fae5f', '#dfe6ec', wk)}"/><g transform="translate(${OX} ${OY})">${w}</g>`;
      out += g(olText(0, 0, 'ミーン ミン', { size: 64, fill: CC.sound, ol: '#fffaf0', sw: 14 }), { x: 540, y: 470 + Math.sin(t * 5) * 6, s: 1 + Math.sin(t * 9) * 0.03, o: sing * prog(t, 0.6, 0.4) });
      if (wk > 0) {
        FLAKES.forEach(([x0, y0, s], i) => { const y = (y0 * 1.6 + t * 80 * s) % 1700, x = (x0 * 0.56) + Math.sin(t * 1.2 + i) * 24; out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${5 * s}" fill="#fff" opacity="${0.9 * wk}"/>`; });
        out += g(text(0, 0, 'しーん…', { size: 70, w: 900, fill: '#8090a0' }), { x: 820, y: 820, o: wk * prog(t, c1 + 1.2, 0.5) });
      }
      const eyes = wk > 0.5 ? 'wide' : 'open';
      out += kidShow('S', t, 160, 1250, { s: 0.42, start: 0, n: 0, eyes, side: 'right', size: 38, look: [7, -6] });
      out += kidShow('B', t, 330, 1250, { s: 0.42, start: 0, n: 1, eyes, look: [7, -6], bubble: false });
      out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="14" paint-order="stroke"` }), { x: 860, y: 520, o: win(t, c3, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. ひみつは土の中。幼虫のあいだ土の中でくらし、はりのような口を木の根にさして、根がすった水をすう
    soil(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2;
      const pk = eio(prog(t, c0 + 0.6, 1.6)), S = 0.62, Y = lerp(760, 430, pk);
      const P = (x, y) => [x * S, Y + y * S];
      let w = `<rect x="0" y="-1200" width="1920" height="1510" fill="${SEASONS[1][1]}"/>`;
      w += [[0, -470, 250], [-210, -380, 170], [210, -380, 170]].map(([dx, dy, r], i) => `<circle cx="${380 + dx}" cy="${dy}" r="${r}" fill="${i ? CC.leaf2 : CC.leaf}"/>`).join('');
      w += trunk(380, -520, 300, 170);
      const sing = 1 - pk;
      w += g(cicadaTop(0, 0, 2.8), { x: 380, y: -90, o: clamp(sing * 2) }) + soundWaves(470, -90, t, { dir: 1, n: 3, r0: 26, step: 50, o: sing, w: 9 }) + soundWaves(290, -90, t, { dir: -1, n: 3, r0: 26, step: 50, o: sing, w: 9 });
      w += `<rect x="0" y="300" width="1920" height="2400" fill="${CC.soil}"/>`;
      for (let i = 0; i < 46; i++) w += `<circle cx="${rnd(i, 71) * 1920}" cy="${330 + rnd(i, 72) * 1300}" r="${5 + rnd(i, 73) * 6}" fill="${CC.soil2}" opacity="0.6"/>`;
      w += `<rect x="0" y="282" width="1920" height="30" rx="12" fill="#6fba68"/>`;
      w += `<path d="M 380 290 C 330 420 240 520 110 610" fill="none" stroke="${CC.root}" stroke-width="34" stroke-linecap="round"/><path d="M 380 290 C 400 480 470 660 580 830" fill="none" stroke="${CC.root}" stroke-width="28" stroke-linecap="round"/>`;
      w += `<path d="${SOIL_ROOT}" fill="none" stroke="${CC.rootDk}" stroke-width="56" stroke-linecap="round"/><path d="${SOIL_ROOT}" fill="none" stroke="${CC.root}" stroke-width="46" stroke-linecap="round"/>`;
      const sapO = prog(t, c2 + d2 * 0.45, 0.5);
      if (sapO > 0) w += `<path d="${SOIL_ROOT}" fill="none" stroke="${CC.sap}" stroke-width="9" stroke-linecap="round" stroke-dasharray="24 26" stroke-dashoffset="${t * 70}" opacity="${sapO}"/>`;
      const lk = prog(t, c1 - 0.1, 0.5);
      if (lk > 0) {
        let l = `<ellipse cx="1010" cy="655" rx="205" ry="112" fill="${CC.soil3}"/>`;
        const nk = eo(prog(t, c2 + 0.2, 0.6)), nx0 = 890, ny0 = 690, nx1 = 872, ny1 = 512;
        if (nk > 0) {
          l += `<line x1="${nx0}" y1="${ny0}" x2="${lerp(nx0, nx1, nk)}" y2="${lerp(ny0, ny1, nk)}" stroke="${CC.larvaDk}" stroke-width="9" stroke-linecap="round"/>`;
          if (sapO > 0) for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; l += `<circle cx="${lerp(nx1, nx0, f)}" cy="${lerp(ny1, ny0, f)}" r="7" fill="${CC.sap}" opacity="${sapO * Math.sin(f * Math.PI)}"/>`; }
        }
        l += larva(1020, 660 + Math.sin(t * 2) * 2, 6.2);
        w += g(l, { o: lk });
      }
      let out = `<rect width="${W}" height="1920" fill="${CC.soil}"/><g transform="translate(0 ${Y}) scale(${S})">${w}</g>`;
      out += at('ひみつは つちの なか', t, c0 + 0.3, c1, CC.larvaDk);
      const [lx, ly] = P(1020, 560);
      if (lk > 0) out += pop(badge('ようちゅう', { fill: CC.larvaDk, size: 42 }), t, c1 + 0.3, lx + 100, ly - 70 > 470 ? ly - 70 : 470);
      const [rx, ry] = P(700, 470);
      out += g(olText(0, 0, 'きの ね', { size: 42, fill: '#6e4c2c', ol: '#fffaf0', sw: 12 }), { x: rx - 40, y: ry - 40, o: prog(t, c2 + 0.2, 0.3) });
      const [mx, my] = P(872, 600);
      out += g(olText(0, 0, 'はりの ような くち', { size: 38, fill: CC.larvaDk, ol: '#fffaf0', sw: 12 }), { x: 300, y: my + 140, o: prog(t, c2 + 0.5, 0.3) }) + pointer(330, my + 110, mx - 4, my, CC.larvaDk, prog(t, c2 + 0.6, 0.3));
      const [sx, sy] = P(1500, 640);
      out += g(olText(0, 0, 'ねが すった みず', { size: 38, fill: '#2f6fa8', ol: '#fffaf0', sw: 12 }), { x: 800, y: sy + 120, o: sapO });
      return out;
    },
    // 3. 夏の夕方から夜に土から出て、木にのぼって、からをぬぐ。おとなは数週間〜1か月。だから声は地上の短いあいだだけ
    emerge(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), c4 = cue(4);
      const dk = eio(prog(t, c4 + 0.2, 1.8));
      const GY = 790, TX = 1290, OX = -750, OY = 260;
      let out = `<linearGradient id="emsky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#141d36', '#3f93dc', dk)}"/><stop offset="1" stop-color="${mix('#3a4a74', '#d6edfa', dk)}"/></linearGradient><rect width="${W}" height="1920" fill="url(#emsky2)"/>`;
      out += g(stars(31, 60), { o: (1 - dk) * 0.8, s: 0.7 });
      const dim = 1 - dk, leaf = mix(CC.leaf, '#16263a', 0.55 * dim), bark = mix(CC.bark, '#1a1e2c', 0.4 * dim), bark2 = mix(CC.bark2, '#1a1e2c', 0.4 * dim);
      let w = trunk(TX, -300, GY + 10, 190, bark, bark2);
      w += [[0, -90, 230], [-200, -50, 160], [200, -50, 160]].map(([dx, dy, r]) => `<circle cx="${TX + dx}" cy="${dy - 160}" r="${r}" fill="${leaf}"/>`).join('');
      w += `<rect x="0" y="${GY}" width="1920" height="1200" fill="${mix(CC.soil, '#1a1e2c', 0.45 * dim)}"/><rect x="0" y="${GY - 10}" width="1920" height="26" rx="10" fill="${mix('#6fba68', '#16263a', 0.5 * dim)}"/>`;
      const HX = 920;
      w += `<ellipse cx="${HX}" cy="${GY + 6}" rx="46" ry="15" fill="#2a1e14"/>`;
      const S = 3.2, PY = 470;
      const tA = c0 + d0 * 0.25, tB = tA + 0.9, tC = c0 + d0 * 0.68, tD = cueE(0) + 0.5;
      const shellC = mix(CC.larva, CC.shell, prog(t, c1, 0.6));
      const eT = c1 + d1 * 0.2;
      if (t < tB) {
        const k = eo(prog(t, tA, 0.9));
        w += `<clipPath id="emhole2"><rect x="0" y="-400" width="1920" height="${GY + 404}"/></clipPath><g clip-path="url(#emhole2)">${larva(HX + 20 * k, lerp(GY + 60, GY - 30, k), S, { flip: true, r: lerp(-70, 0, k), walk: t * 14 })}</g>`;
      } else if (t < tC) {
        const k = eio(prog(t, tB, tC - tB)), x = lerp(HX + 20, TX - 150, k);
        w += larva(x, GY - 30 - Math.abs(Math.sin(t * 9)) * 4, S, { flip: true, walk: t * 14 });
      } else {
        const k = eio(prog(t, tC, tD - tC));
        const ek = eio(prog(t, eT, 2.2));
        if (t > eT) {
          const col = mix('#e3ecc9', CC.body, eio(prog(t, eT + 2.4, Math.max(1, c4 - eT - 2.4))));
          const ay = lerp(PY - 6, 285, ek), sing = dk;
          w += cicadaTop(TX, ay + Math.sin(t * 30) * 1.2 * sing, S, { col, wk: eio(prog(t, eT + 1.2, 1.8)), o: prog(t, eT, 0.3) });
          w += soundWaves(TX + 105, ay, t, { dir: 1, n: 3, r0: 28, step: 56, o: sing, w: 10 }) + soundWaves(TX - 105, ay, t, { dir: -1, n: 3, r0: 28, step: 56, o: sing, w: 10 });
        }
        const x = lerp(TX - 150, TX, clamp(k * 4)), y = lerp(GY - 30, PY, clamp((k - 0.12) / 0.88)), r = lerp(0, -90, clamp(k * 5));
        w += larva(x + Math.sin(t * 9) * 2 * (k < 1 ? 1 : 0), y, S, { flip: true, r, c: shellC, walk: k < 1 ? t * 14 : 0 });
        if (t > c1) w += `<line x1="${TX - 9 * S}" y1="${PY - 17 * S}" x2="${TX - 9 * S}" y2="${PY + 1 * S}" stroke="#4a3320" stroke-width="5" stroke-linecap="round" opacity="${prog(t, c1 + 0.1, 0.3)}"/>`;
      }
      out += `<g transform="translate(${OX} ${OY})">${w}</g>`;
      out += `<rect y="${GY + OY + 200}" width="${W}" height="1000" fill="${mix(CC.soil, '#1a1e2c', 0.45 * dim)}"/>`;
      out += lightBadge('あなから でる', t, tA + 0.3, tC, 200, 900);
      out += lightBadge('きに のぼる', t, tC + 0.5, c1 + 0.2, 260, 760);
      out += lightBadge('からを ぬぐ', t, c1 + 0.3, c2 + 0.1, 260, 760);
      out += pop(badge('おとなの セミ', { fill: C.accent, size: 42 }), t, eT + 2.0, 260, 560, { end: c4 + 0.2 });
      out += pop(badge('ぬけがら', { fill: '#8a6a3a', size: 38 }), t, c4 + 0.6, 300, 740);
      const bk = c2 + 0.2;
      if (t > bk) {
        const grow = eo(prog(t, bk + 0.4, 1.2)), g2 = eo(prog(t, bk + 1.7, 0.5));
        let c = card(1000, 300);
        c += text(-140, -92, 'つちの なか（ようちゅう）', { size: 36, w: 900, fill: CC.larvaDk });
        c += `<rect x="-450" y="-52" width="${620 * grow}" height="80" rx="14" fill="${CC.soil}"/>`;
        for (let i = 0; i < 6; i++) if (grow > (i + 0.6) / 6) c += larva(-394 + i * 100, -10, 1.6, { c: '#e0bd8a' });
        c += g(text(-180, 84, '2ねん 〜 じゅうすうねん', { size: 44, w: 900, fill: CC.larvaDk }), { o: prog(t, bk + 1.0, 0.4) });
        c += g(`<rect x="178" y="-52" width="${84 * g2}" height="80" rx="14" fill="${C.yellow}"/>` + cicadaTop(220, -14, 1.15) + text(320, -92, 'おとなの セミ', { size: 34, w: 900, fill: '#a86a10' }) + text(340, 66, 'すうしゅうかん〜', { size: 32, w: 900, fill: '#a86a10' }) + text(340, 108, '1かげつ ほど', { size: 40, w: 900, fill: '#a86a10' }), { o: prog(t, bk + 1.7, 0.3) });
        out += g(c, { x: 540, y: 1160, o: prog(t, bk, 0.4), s: 0.92 * lerp(0.94, 1, eo(prog(t, bk, 0.4))) });
      }
      out += kidShow('B', t, 120, GY + OY + 6, { s: 0.36, start: cue(3) - 0.9, n: 0, side: 'right', size: 38, look: [5, -6] });
      out += at('なくのは つちから でた みじかい あいだ だけ', t, c4 + 0.4, 1e9, '#e0662c', 540, 450, 38);
      return out;
    },
  },
  outro(t) {
    let out = skyRect('sko', 0, { w: W, h: 1920 }) + `<rect y="1150" width="${W}" height="770" fill="#5fae5f"/>` + `<g transform="translate(-730 300)">${hookTree(0)}</g>` + g(cicadaTop(0, 0, 3.4), { x: 540, y: 910 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'それまで ずっと', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'つちの なかに いた！', { size: 82, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('きには のぼらないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
