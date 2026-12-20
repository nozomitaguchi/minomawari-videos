// ねぐせ ショート：縦の画面（1080×1920）用に描いた場面。道具（かがみ・こども・かみの くさり・よわい て・ベッド・まくら）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const pillowPic = t => {

    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3), d4 = cueE(4) - cue(4);
    const morn = eio(prog(t, cue(4) - 0.2, 1.4));
    let out = `<rect width="1920" height="1080" fill="${mix('#d5d6ea', BH.wall, morn)}"/><rect y="800" width="1920" height="280" fill="${mix('#b7b3c4', BH.wallD, morn)}"/>`;
    // まど（よる → あさ）
    const WX = 790, WY = 110, WW = 320, WH = 270, mk = prog(t, cue(2), d2 + 1.0);
    out += `<clipPath id="plw"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="14"/></clipPath><g clip-path="url(#plw)"><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="${mix('#2a3a5e', '#bfe3f7', morn)}"/>`;
    [[40, 50, 4], [120, 30, 3], [250, 60, 3], [200, 150, 4], [70, 190, 3], [290, 210, 3]].forEach(([x, y, r]) => { out += `<circle cx="${WX + x}" cy="${WY + y}" r="${r}" fill="#fff" opacity="${0.8 * (1 - morn)}"/>`; });
    const mx = WX + lerp(70, 250, mk), my = WY + 110 - Math.sin(mk * Math.PI) * 50 + morn * 260;
    out += `<path d="M ${f1(mx)} ${f1(my - 40)} a 40 40 0 1 0 28 68 a 31 31 0 1 1 -28 -68 Z" fill="${C.yellow}"/>`;
    if (morn > 0) out += sunDisc(WX + 90, WY + WH + 60 - morn * 190, 40, 0.15);
    out += `</g><rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="14" fill="none" stroke="#fff" stroke-width="16"/><line x1="${WX + WW / 2}" y1="${WY}" x2="${WX + WW / 2}" y2="${WY + WH}" stroke="#fff" stroke-width="10"/>`;
    // ベッド（よこから）
    out += `<rect x="150" y="500" width="46" height="290" rx="14" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="5"/><rect x="180" y="740" width="1100" height="40" rx="10" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="5"/>` +
      `<rect x="190" y="664" width="1080" height="80" rx="22" fill="${BH.sheet}" stroke="${BH.pillowD}" stroke-width="5"/><rect x="1240" y="610" width="40" height="180" rx="12" fill="${BH.wood}" stroke="${BH.woodD}" stroke-width="5"/>`;
    // 頭の おもさで しずむ
    const press = eio(prog(t, cue(1) + d1 * 0.3, 0.8)), HX = 430, HY = 522 + press * 10;
    const sq = 1 - press * 0.18;
    out += `<path d="M 206 668 Q 200 608 256 608 Q ${HX} ${f1(608 + press * 26)} 604 608 Q 656 608 650 668 Z" fill="${BH.pillow}" stroke="${BH.pillowD}" stroke-width="5"/>`;
    // かみの たば：まくらに おされて まがる
    const kb = press, A = [HX - 76, HY + 52], Cc = [lerp(300, 258, kb), lerp(590, 628, kb)], T = [lerp(236, 290, kb), lerp(594, 516, kb)];
    const dry = prog(t, cue(2) + 0.3, d2 + 0.4), wet = 1 - dry, hc = mix(BH.hair, '#120c08', wet * 0.4);
    const lockD = `M ${A[0]} ${f1(A[1])} Q ${f1(Cc[0])} ${f1(Cc[1])} ${f1(T[0])} ${f1(T[1])}`;
    out += `<path d="${lockD}" fill="none" stroke="${hc}" stroke-width="30" stroke-linecap="round"/><path d="M ${A[0] + 16} ${f1(A[1] - 22)} Q ${f1(Cc[0] + 8)} ${f1(Cc[1] - 34)} ${f1(T[0] + 26)} ${f1(T[1] + 4)}" fill="none" stroke="${hc}" stroke-width="18" stroke-linecap="round"/>`;
    // ふとん と からだ
    out += `<ellipse cx="572" cy="612" rx="70" ry="52" fill="${BH.pj}"/><path d="M 540 668 Q 548 520 700 512 L 1100 528 Q 1236 536 1246 668 Z" fill="${BH.blanket}" stroke="${BH.blanketD}" stroke-width="5" stroke-linejoin="round"/>`;
    for (let i = 0; i < 6; i++) out += sparkle(660 + i * 96, 590 + (i % 2) * 34, 13, 0.75, '#fff');
    out += `<path d="M 546 640 Q 560 560 700 548" fill="none" stroke="${BH.blanketL}" stroke-width="16" stroke-linecap="round"/>`;
    // 頭（あおむけ。よこから 見た ところ）
    out += `<g transform="translate(${HX} ${f1(HY)}) rotate(-90)">${lyingHead(hc)}</g>`;
    // しめった しずく → かわく
    [[262, 540], [316, 478], [376, 430]].forEach(([x, y], i) => {
      const u = clamp(dry * 1.4 - i * 0.2);
      out += wdrop(x, y + Math.sin(t * 2 + i) * 4 + press * 8 - u * 70, 20, prog(t, 0.5 + i * 0.2, 0.3) * (1 - u));
      if (u > 0 && u < 1) out += vapor(x, y - 30, t, Math.sin(u * Math.PI), { seed: i });
    });
    out += `<text x="930" y="560" font-size="40" font-weight="900" fill="#fff" opacity="${0.7 + 0.3 * Math.sin(t * 2)}" letter-spacing="0.2em">z z z</text>`;
    const wO = prog(t, cue(1) + 0.1, 0.3) * (1 - prog(t, cue(2) - 0.2, 0.3));
    out += g(arrow2(HX, 300, HX, 404 + press * 10, C.redUi, 18), { o: wO }) + lab(HX, 250, 'あたまの おもさ', wO, { col: C.redUi, size: 44 });
    out += big(196, 430, 'ぎゅっ', 64, C.redUi, { o: win(t, cue(1) + d1 * 0.55, cue(2) - 0.1, 0.25), r: -10 });
    // のぞいて みると：まがった 形で て が つながる
    const zO = prog(t, cue(3) - 0.1, 0.4);
    if (zO > 0) {
      const ZX = 262, ZY = 262, ZR = 172, bond = eio(prog(t, cue(3) + d3 * 0.4, 1.2));
      let z = `<line x1="274" y1="526" x2="268" y2="${ZY + ZR}" stroke="${C.ochre}" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round"/><circle cx="274" cy="566" r="40" fill="none" stroke="${C.ochre}" stroke-width="7"/>`;
      z += `<clipPath id="plz"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="#fff"/><g clip-path="url(#plz)">` + chains(ZX, ZY + 6, 306, { bend: 1.25, bond, n: 5, gap: 90, w: 24, t, stagger: 0.4 }) + `</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.ochre}" stroke-width="9"/>`;
      if (bond > 0.9) z += sparkle(ZX + 130, ZY - 120, 26 * Math.abs(Math.sin(t * 4)), 0.9) + sparkle(ZX - 140, ZY + 90, 20 * Math.abs(Math.cos(t * 4)), 0.9);
      out += g(z, { o: zO });
    }

  return out;
};

window.SHORT = {
  words: ['髪', '寝ぐせ', '弱い手', 'ぬれる', 'はなれます', 'かわく', 'つながります', '頭の重さ', 'まくら', '曲がったまま', 'かたく'],
  capMax: 11,
  override: {
    // 1. 朝おきて鏡を見ると、髪がぴょんとはねている。きのうの夜はまっすぐだったのに。どうして寝ぐせがつく？
    hook(t) {
      const d0 = cueE(0) - cue(0), d3 = cueE(3) - cue(3);
      let out = `<rect width="${W}" height="1920" fill="${BH.wall}"/><rect y="1100" width="${W}" height="820" fill="${BH.wallD}"/>`;
      const rise = eo(prog(t, 0.3, 0.9)), notice = cue(0) + d0 * 0.5, awake = t > notice;
      const wob = boing(t, 0.9, 14) + boing(t, notice, 22) + boing(t, cue(2), 14) + boing(t, cue(3) + d3 * 0.6, 12);
      const kid = g(bust(t, { k: 1, a: 38 + wob, eyes: awake ? 'wide' : 'closed', mouth: awake ? 'o' : 'flat', look: [6, -8] }), { x: 540, y: lerp(1200, 860, rise), s: 1.6 });
      out += mirror('hkmv', 200, 440, 680, 620, kid);
      out += `<rect x="140" y="1090" width="800" height="44" rx="16" fill="#fff" stroke="${BH.pillowD}" stroke-width="5"/>`;
      const py = prog(t, notice, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3));
      out += big(820, 520, 'ぴょん', 76, C.redUi, { o: py, r: -8, s: lerp(0.7, 1, back(prog(t, notice, 0.4))) });
      const nO = prog(t, cue(1) - 0.1, 0.4);
      if (nO > 0) {
        let c = `<rect x="-200" y="-230" width="400" height="460" rx="30" fill="${C.night2}" filter="url(#shadow)"/><clipPath id="hknv"><rect x="-200" y="-230" width="400" height="460" rx="30"/></clipPath>`;
        c += `<g clip-path="url(#hknv)"><path d="M 120 -196 a 34 34 0 1 0 24 58 a 27 27 0 1 1 -24 -58 Z" fill="${C.yellow}"/>` + g(bust(t, { k: 0, eyes: 'smile' }), { x: 0, y: 70, s: 1.05 }) + `</g>`;
        c += `<rect x="-150" y="-286" width="300" height="72" rx="36" fill="#fff" stroke="${C.blueUi}" stroke-width="4"/>` + ctext(0, -248, 'きのうの よる', { size: 40, w: 900, fill: C.blueUi });
        out += g(pop(c, t, cue(1) - 0.1, 0, 0), { x: 850, y: 960, s: 0.62 });
        out += lab(850, 1190, 'まっすぐ', prog(t, cue(1) + 0.6, 0.3), { col: C.blueUi, size: 44 });
      }
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"' }), t, cue(3) + d3 * 0.5, 820, 560);
      out += kidShow('S', t, 110, 1250, { s: 0.45, start: 0.5, n: 0, side: 'right', size: 34, look: [8, -6] });
      return out;
    },
    // 2. 髪の毛の中には、手をつなぐ「弱い手」がたくさん。水にぬれると、ぱっとはなれる。かわくと、またつながる
    bond(t) {
      const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const PX = 40, PY = 560, PW = 1000, PH = 520, CX = 540, CY = 820;
      let p = `<rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="36" fill="#fff" stroke="${C.ochre}" stroke-width="8"/>`;
      const wetT = cue(1) + d1 * 0.3, apart = eio(prog(t, cue(1) + d1 * 0.5, 0.9)), dryT = cue(2) + 0.2, join = eio(prog(t, cue(2) + d2 * 0.45, 1.0));
      p += chains(CX, CY, 860, { bond: 1 - apart + join, n: 6, gap: 190, w: 44, t, show: prog(t, cue(0) + 0.2, d0 * 0.5) });
      for (let i = 0; i < 5; i++) {
        const x = CX - 340 + i * 170, fall = eo(prog(t, wetT + i * 0.1, 0.6)), up = prog(t, dryT + i * 0.08, 1.1);
        if (fall <= 0 || up >= 1) continue;
        p += wdrop(x + Math.sin(t * 2 + i) * 5, lerp(PY - 40, CY + 6 + (i % 2 ? 16 : -16), fall) - up * 170, 26, Math.min(prog(t, wetT + i * 0.1, 0.2), 1 - up));
        if (up > 0) p += vapor(x, CY - 80, t, Math.sin(up * Math.PI), { seed: i });
      }
      out += g(`<clipPath id="bdpv"><rect x="${PX + 4}" y="${PY + 4}" width="${PW - 8}" height="${PH - 8}" rx="32"/></clipPath><g clip-path="url(#bdpv)">${p}</g><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="36" fill="none" stroke="${C.ochre}" stroke-width="8"/>`, { o: prog(t, 0.3, 0.3) });
      out += lab(CX, 470, 'かみの けの なか（おおきく した え）', prog(t, 0.5, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), { col: C.ochre, size: 38 });
      out += tag(CX - 125, CY, 380, 1180, 'よわい て', prog(t, cue(0) + d0 * 0.45, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), { col: BH.bondD, size: 48 });
      out += lab(CX, 470, 'ぬれると、て が はなれる', prog(t, cue(1) + d1 * 0.5, 0.3) * (1 - prog(t, cue(2) - 0.2, 0.3)), { col: BH.waterD, size: 48 });
      out += lab(CX, 470, 'かわくと、また つながる', prog(t, cue(2) + d2 * 0.45, 0.3), { col: BH.bondD, size: 48 });
      return out;
    },
    // 3. 髪がしめったままねると、頭の重さで髪がまくらにおされる。曲がったままかわいて、弱い手が曲がった形のままつながる。かたくなって形がのこる＝寝ぐせ
    pillow(t) {
      const d4 = cueE(4) - cue(4), morn = eio(prog(t, cue(4) - 0.2, 1.4));
      let out = `<rect width="${W}" height="1920" fill="${mix('#d5d6ea', BH.wall, morn)}"/><rect y="1040" width="${W}" height="880" fill="${mix('#b7b3c4', BH.wallD, morn)}"/>`;
      out += g(pillowPic(t), { x: -60, y: 360, s: 0.85 });
      out += lab(540, 1170, 'かみが しめった まま ねる', prog(t, cue(0) + 0.6, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), { col: BH.waterD, size: 44 });
      out += lab(540, 1170, 'まがった まま かわく', prog(t, cue(2) + 0.2, 0.3) * (1 - prog(t, cue(3) - 0.2, 0.3)), { col: BH.chainD, size: 44 });
      out += lab(540, 1170, 'まがった かたちで つながる', prog(t, cue(3) + 1.0, 0.3) * (1 - prog(t, cue(4) - 0.2, 0.3)), { col: BH.bondD, size: 44 });
      const nO = cue(4) + d4 * 0.45;
      let c = card(430, 440) + `<clipPath id="plcv"><rect x="-215" y="-220" width="430" height="440" rx="28"/></clipPath><g clip-path="url(#plcv)">` + g(bust(t, { k: 1, a: 38 + boing(t, nO + 0.2, 18), eyes: 'wide', mouth: 'o' }), { x: -20, y: 60, s: 1.15 }) + `</g>`;
      out += g(pop(c, t, nO, 0, 0), { x: 820, y: 640, s: 0.75 }) + lab(820, 450, 'ねぐせ', prog(t, nO + 0.3, 0.3), { col: C.redUi, size: 50 });
      out += lab(540, 1170, 'かたちが のこる', prog(t, cue(4) + 0.3, 0.3), { col: BH.chainD, size: 46 });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${BH.wall}"/>` + g(bust(t, { k: 1, a: 38, eyes: 'wide', mouth: 'o' }), { x: 540, y: 1000, s: 1.6 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'しめった かみが', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'まがった まま かわく！', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ドライヤーは おとなに つかって もらってね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
