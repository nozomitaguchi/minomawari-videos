// デザートは べつばら ショート：縦の画面（1080×1920）用に描いた場面。道具（い・のう・マウス・ケーキ・さとう・さいぼう）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;

window.SHORT = {
  words: ['おなかいっぱい', 'デザート', '別腹', '胃はひとつだけ', '2つめの胃', 'マウス', '甘いえさ', '合図を出す細胞', '砂糖', 'べつの物質', '「ごほうび」の物質', '食べつづけ'],
  capMax: 11,
  override: {
    // 1. ごはんで おなか いっぱい → ケーキが出ると まだ食べられる気が → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), TY = 1040;
      let out = bgV(DS.wall);
      out += `<rect x="90" y="540" width="230" height="170" rx="10" fill="#fff" stroke="${DS.tableD}" stroke-width="10"/><circle cx="160" cy="610" r="28" fill="#f6b500"/><path d="M 105 700 L 190 630 L 245 675 L 305 640 L 305 700 Z" fill="#7cc49a"/>`;
      out += `<rect x="740" y="530" width="260" height="210" rx="14" fill="#cfe8f5" stroke="#fff" stroke-width="14"/><path d="M 870 530 L 870 740 M 740 635 L 1000 635" stroke="#fff" stroke-width="9"/>`;
      const cakeIn = prog(t, c1 + 0.6, 0.5), see = t > c1 + 0.9;
      out += kidShow('B', t, 240, 1180, { s: 0.92, start: 0.1, n: 1, bubble: false, enter: 'pop', eyes: see ? 'wide' : 'smile', mouth: see ? 'o' : 'smile', look: see ? [9, 6] : [0, 0] });
      out += kidShow('S', t, 840, 1210, { s: 0.86, start: 0.15, n: 0, bubble: false, enter: 'pop', eyes: see ? 'wide' : 'smile', mouth: see ? 'o' : 'smile', look: see ? [-9, 5] : [0, 0] });
      // テーブル
      out += `<rect x="30" y="${TY}" width="1020" height="60" rx="14" fill="${DS.table}"/><rect x="60" y="${TY + 54}" width="960" height="900" fill="${DS.tableD}"/>`;
      out += g(bowl(0), { x: 150, y: TY + 2, s: 0.8 }) + g(plate(80), { x: 300, y: TY - 14, s: 0.75 });
      out += g(bowl(0), { x: 930, y: TY + 2, s: 0.8 }) + g(plate(80), { x: 780, y: TY - 14, s: 0.75 });
      if (cakeIn > 0) {
        out += g(plate(120) + cake(), { x: 540, y: TY - 40 - (1 - eo(cakeIn)) * 260, s: 1.6, o: cakeIn });
        if (cakeIn >= 1) out += sparkle(370, 900, 30, t, '#fff7c2') + sparkle(710, 850, 24, t + 0.4, '#fff7c2') + sparkle(690, 1010, 18, t + 0.8, '#fff7c2');
      }
      out += head('おなか いっぱい〜', t, c0 + 1.0, c1 - 0.1, C.accent, 50);
      out += head('ケーキは まだ たべられる？', t, c1 + 1.0, c2 - 0.1, C.redUi);
      out += head('どうして たべられるの？', t, c2 + 0.2, 1e9, C.redUi, 48);
      out += pop(bigQ(160), t, cueF(2, 0.4), 540, 660);
      return out;
    },
    // 2. 甘いものは「別腹」と言う → でも胃はひとつだけ → 2つめの胃があるわけではない
    nosecond(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), GX = 330, RX = 730, SY = 900, S = 1.15;
      let out = bgV();
      out += pop(`<rect x="-460" y="-340" width="920" height="680" rx="130" fill="#fbe3d0" stroke="#e9bfa0" stroke-width="8"/>`, t, 0.1, 540, 880, { d: 0.4 });
      out += lab(540, 590, 'おなかの なか', prog(t, 0.3, 0.3), { col: C.ochre, size: 42 });
      out += pop(stomach(0, 0.85, 'stn'), t, 0.3, RX, SY, { s: S });
      const no = prog(t, c2 + 0.7, 0.3);
      out += g(pop(stomach(0, 0, '', { ghost: true }), t, c0 + 1.0, GX, SY, { s: S }), { o: 1 - 0.55 * no });
      out += lab(GX, 1130, '「べつばら」？', win(t, c0 + 1.4, 99, 0.3), { col: C.muted, size: 42 });
      out += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: GX + 10, y: SY, o: prog(t, c0 + 1.6, 0.3) * (1 - prog(t, c2 + 0.5, 0.3)) });
      out += lab(RX, 1130, '「い」は ひとつ', prog(t, c1 + 0.8, 0.3), { col: DS.stD, size: 42 });
      if (no > 0) out += g(cross2(1.9, C.red, 13), { x: GX, y: SY, o: no, s: lerp(1.4, 1, eo(no)) });
      out += head('あまい ものは「べつばら」？', t, c0 + 0.3, c1 - 0.1, C.ochre);
      out += head('でも「い」は ひとつだけ', t, c1 + 0.2, c2 - 0.1, DS.stD, 48);
      out += head('デザートようの「い」は ない', t, c2 + 0.2, 1e9, C.redUi);
      return out;
    },
    // 3. 2025年、ドイツの研究チームがマウスで調べた → おなかいっぱいのマウスでも、甘いえさは食べつづけた
    mice(t) {
      const c0 = cue(0), c1 = cue(1), FY = 1120, MS = 1.9;
      let out = bgV(DS.lab) + `<rect y="${FY}" width="${W}" height="${1920 - FY}" fill="${DS.labD}"/>`;
      // あまい えさ
      const walkT = cueF(1, 0.3), eatT = cueF(1, 0.58);
      const left = 6 - Math.floor(clamp((t - eatT) / Math.max(1, cueE(1) + 0.4 - eatT)) * 3.99);
      let sw = '';
      [[-44, -22], [-6, -22], [34, -22], [-26, -62], [14, -62], [-6, -102]].forEach(([x, y], i) => { if (i < left) sw += g(sugarCube(0.9), { x, y }); });
      out += pop(dish(90) + sw, t, c1 + 0.2, 920, FY - 26);
      out += lab(900, FY + 80, 'あまい えさ', prog(t, c1 + 0.5, 0.3), { col: C.redUi, size: 40 });
      // マウス（みぎむき）：あまい えさへ あるいて、たべつづける
      const wk = prog(t, walkT, 1.0), mx = lerp(345, 505, eio(wk)), walking = wk > 0 && wk < 1, eat = t > eatT;
      if (t > c0 + 0.4) out += `<g transform="translate(${f1(mx)} ${f1(FY - (walking ? Math.abs(Math.sin(t * 12)) * 8 : 0))}) scale(${MS})" opacity="${f2(prog(t, c0 + 0.4, 0.3))}">${mouse(t, { eat })}</g>`;
      out += tag(345, FY - 122 * MS, 300, 620, 'マウス', win(t, c0 + 1.6, c1 - 0.1, 0.3), { col: DS.mouseD, size: 46 });
      out += tag(mx - 10, FY - 122 * MS, 300, 620, 'おなか いっぱい', win(t, c1 + 0.4, 99, 0.3), { col: C.accent, size: 44 });
      out += burst(800, 680, 'ぱくぱく', t, eatT + 0.3, { col: C.redUi, size: 50, shake: 2 });
      out += head('2025ねん ドイツの けんきゅう', t, c0 + 0.3, c1 - 0.1, C.ochre, 44);
      out += head('あまい えさは たべつづけた', t, c1 + 0.3, 1e9, C.redUi);
      return out;
    },
    // 4. 脳に「おなかいっぱい」の合図を出す細胞 → 砂糖を食べると べつの物質も → 「ごほうび」の物質 → だから食べつづけた
    pomc(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 190, BY = 630, BS = 2.0, ZX = 600, ZY = 890, ZR = 262;
      let out = bgV();
      const bo = 1 - prog(t, c3 - 0.2, 0.4);
      const px = BX + SPOT[0] * BS, py = BY + SPOT[1] * BS, zo = prog(t, c0 + 0.6, 0.5);
      if (zo > 0 && bo > 0) out += g(`<path d="M ${px} ${py} L ${ZX - 150} ${ZY - 215} M ${px} ${py} L ${ZX - 255} ${ZY + 60}" stroke="${DS.brainD}" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round" fill="none"/>`, { o: zo * bo });
      if (bo > 0) {
        out += g(pop(`<g transform="scale(${BS})">${brain()}</g>`, t, 0.2, BX, BY) + lab(BX, BY + 125, 'マウスの のう', prog(t, 0.6, 0.3), { col: DS.brainD, size: 34 }), { o: bo });
        if (zo > 0) out += `<circle cx="${px}" cy="${py}" r="${f1(14 + Math.sin(t * 4) * 2)}" fill="#fff" stroke="${C.red}" stroke-width="6" opacity="${f2(zo * bo)}"/>`;
      }
      if (zo > 0) {
        let z = `<circle r="${ZR}" fill="#fff" stroke="${DS.brainD}" stroke-width="10"/><clipPath id="zcv"><circle r="${ZR - 6}"/></clipPath><g clip-path="url(#zcv)">`;
        z += emit('dot', t, c0 + 1.6);
        const sugarT = cueF(1, 0.3), starT = cueF(1, 0.62);
        z += emit('star', t, starT);
        z += cellBody(t) + `</g>`;
        const sg = prog(t, sugarT, 0.6);
        if (sg > 0) z += g(sugarCube(1.5), { x: -30, y: lerp(-330, -170, eo(sg)), o: Math.min(1, sg * 3) }) + g(lab(100, -175, 'さとう', 1, { col: C.muted, size: 34 }), { o: prog(t, sugarT + 0.5, 0.3) });
        out += pop(z, t, c0 + 0.6, ZX, ZY);
        // はんれい
        const l1 = prog(t, c0 + 2.2, 0.3), l2 = prog(t, c2 + 0.2, 0.3);
        out += g(dot(70, 1205, 20) + text(104, 1207, '「もう いっぱい」の あいず', { size: 32, w: 900, fill: C.blueUi, anchor: 'start' }), { o: l1 });
        out += g(star(600, 1205, 28) + text(640, 1207, '「ごほうび」の ぶっしつ', { size: 34, w: 900, fill: DS.joyD, anchor: 'start' }), { o: l2 });
        out += head('「おなか いっぱい」の さいぼう', t, c0 + 0.5, c1 - 0.1, DS.brainD, 44);
        out += head('さとうを たべると…', t, c1 + 0.2, starT - 0.1, C.ochre, 48);
        out += head('べつの ぶっしつも でた！', t, starT + 0.1, c2 - 0.1, DS.joyD, 48);
        out += head('「ごほうび」の ぶっしつ', t, c2 + 0.2, c3 - 0.1, DS.joyD, 50);
      }
      // だから、おなか いっぱいでも たべつづけた
      const mo = prog(t, c3 + 0.2, 0.4);
      if (mo > 0) {
        out += g(`<g transform="translate(150 720) scale(0.8)">${mouse(t, { eat: 1 })}</g>` + g(dish(46) + g(sugarCube(0.6), { x: -14, y: -15 }) + g(sugarCube(0.6), { x: 16, y: -15 }), { x: 322, y: 700 }), { o: mo });
        out += g(ctext(150, 560, 'ぱくぱく', { size: 40, w: 900, fill: C.redUi }), { o: prog(t, c3 + 0.7, 0.3) });
      }
      out += head('だから たべつづけた', t, c3 + 0.2, 1e9, C.redUi, 50);
      return out;
    },
  },
  outro(t) {
    let out = bgV(DS.wall);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('あたまが あまい ものに', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('「ごほうび」を だすから！', 76, C.redUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(`<g transform="scale(1.9)">${brain()}</g>` + star(110, -80, 34, Math.sin(t * 3) * 0.2) + star(-120, -60, 24, -Math.sin(t * 3) * 0.2), t, 0.9, 360, 1100);
    out += pop(plate(120) + cake(), t, 1.0, 740, 1120, { s: 1.2 });
    return out;
  },
};
})();
