// みのまわり図鑑 動画「いぬには、どんな いろが みえて いるの？」
// 出どころ：everyday-trivia trivia/dog-basics.md「目：白黒ではなく、2種類の錐体で色を見る」（絵の見本：assets/figures-dog2.js の db-cones・db-redgreen・db-acuity・db-look-toys、メモ：ideas/notes/dog-colors.md）
// 色の約束：いぬ＝ちゃいろ、むらさきの すいたい＝むらさき、きみどりの すいたい＝きみどり、ひとの みえかた＝そのままの いろ、いぬの みえかた＝あかと みどりを まぜた いろ（そうぞうの え）
const DG = {
  dog: '#dba66c', dogD: '#a8743f', muzzle: '#eccba3', line: '#6b4a2f', tongue: '#ee8f9c', tongueD: '#c25a6a', mouth: '#7a3b3b', nose: '#3a2a22', blood: '#d9483b', collar: '#3f78c4',
};
const DC = { sky: '#dff1fb', grass: '#5aaa3c', grassD: '#3f7a36', ball: '#d9443a', blue: '#3f78c4', vio: '#8f6fd6', vioD: '#5d43a0', yg: '#9bbf3a', ygD: '#6c8a1e', cell: '#e8d9c0', cellD: '#b59f7c',
  hr: '#e8412c', hg: '#36b24a', hb: '#2f7de1', dusk: '#1b2536' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1), F2 = v => v.toFixed(2);
const note = (str, t, start, end, fill, x, y = 150, maxW = 650) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
const warnIcon = () => `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
const qMark = (x, y, t, o = 1, size = 150, col = C.ochre) => g(text(0, 0, '？', { size, w: 900, fill: col, extra: 'stroke="#fffaf0" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), { x, y: y + Math.sin(t * 3) * 8, o });
const titleLine = (inner, y, t, st, size = 108) => g(`<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
const outl = 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"';
// いぬの みえかた（あかと みどりを まぜる。そうぞうの え）と、しろくろ
const FILT = `<filter id="dogvis" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="matrix" values="0.5 0.5 0 0 0  0.5 0.5 0 0 0  0 0 1 0 0  0 0 0 1 0"/></filter>` +
  `<filter id="gray" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="saturate" values="0"/></filter>`;
const asDog = inner => `<g filter="url(#dogvis)">${inner}</g>`;
const asGray = (inner, o = 1) => o <= 0.001 ? '' : `<g filter="url(#gray)" opacity="${F2(clamp(o))}">${inner}</g>`;
// しばふ（gy から 下）
const lawn = (gy, x0 = 0, w = 1920, h = 1080) => `<rect x="${x0}" y="${gy}" width="${w}" height="${h - gy}" fill="${DC.grass}"/>` +
  Array.from({ length: Math.ceil(w / 84) }, (_, i) => `<path d="M ${x0 + i * 84 + 20} ${gy + 4} q 6 -34 16 -44 q -2 24 6 44 Z" fill="${DC.grassD}"/>`).join('') +
  Array.from({ length: Math.ceil(w / 120) }, (_, i) => `<path d="M ${x0 + i * 120 + 60} ${gy + 90 + (i % 3) * 60} q 5 -26 12 -34 q -1 18 6 34 Z" fill="${DC.grassD}" opacity="0.7"/>`).join('');
const skyBg = () => `<rect width="1920" height="1080" fill="${DC.sky}"/>` + cloud(1560, 170, 0.9) + cloud(360, 230, 0.6);
// ボール（rot: ころがる かいてん）
const ball = (r, col, rot = 0) => `<ellipse cx="0" cy="${r * 0.96}" rx="${r * 0.9}" ry="${r * 0.16}" fill="#000" opacity="0.12"/><circle r="${r}" fill="${col}"/><g transform="rotate(${F1(rot)})"><path d="M ${-r * 0.7} ${-r * 0.2} Q 0 ${-r * 0.55} ${r * 0.7} ${-r * 0.2}" fill="none" stroke="#fff" stroke-width="${r * 0.12}" opacity="0.55" stroke-linecap="round"/><path d="M ${-r * 0.6} ${r * 0.4} Q 0 ${r * 0.1} ${r * 0.6} ${r * 0.4}" fill="none" stroke="#000" stroke-width="${r * 0.1}" opacity="0.14" stroke-linecap="round"/></g><circle cx="${-r * 0.35}" cy="${-r * 0.4}" r="${r * 0.18}" fill="#fff" opacity="0.5"/>`;
// いぬの かお（まえから。まん中が 0,0、よこ ±190、たて -150〜140）
function dogFace(t, { eye = 'open', tongue = 0 } = {}) {
  const bl = (t % 3.7) < 0.14;
  let s = `<path d="M -118 -96 Q -206 -112 -196 10 Q -186 86 -140 60 Q -104 0 -118 -96 Z" fill="${DG.dogD}" stroke="${DG.line}" stroke-width="6" stroke-linejoin="round"/><path d="M 118 -96 Q 206 -112 196 10 Q 186 86 140 60 Q 104 0 118 -96 Z" fill="${DG.dogD}" stroke="${DG.line}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<ellipse cx="0" cy="-10" rx="146" ry="136" fill="${DG.dog}" stroke="${DG.line}" stroke-width="6"/><ellipse cx="0" cy="56" rx="80" ry="62" fill="${DG.muzzle}"/>`;
  if (tongue > 0) s += `<path d="M -22 84 Q -24 ${F1(84 + 50 * tongue)} 0 ${F1(88 + 54 * tongue)} Q 24 ${F1(84 + 50 * tongue)} 22 84 Z" fill="${DG.tongue}" stroke="${DG.tongueD}" stroke-width="4"/>`;
  s += `<ellipse cx="0" cy="26" rx="28" ry="20" fill="${DG.nose}"/><ellipse cx="-8" cy="20" rx="8" ry="5" fill="#fff" opacity="0.5"/><path d="M 0 46 L 0 66 M -34 76 Q -16 92 0 66 Q 16 92 34 76" fill="none" stroke="${DG.line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  [-1, 1].forEach(sd => { s += (bl || eye === 'closed') ? `<path d="M ${sd * 62 - 18} -34 q 18 12 36 0" fill="none" stroke="${DG.nose}" stroke-width="7" stroke-linecap="round"/>` : `<circle cx="${sd * 62}" cy="-36" r="19" fill="${DG.nose}"/><circle cx="${sd * 62 + 6}" cy="-42" r="6" fill="#fff"/>`; });
  return s;
}
// すいたい（いろを かんじる さいぼう。上が とがった ほう。たて -80〜90）
function coneCell(col, lit = 0, t = 0) {
  const dk = mix(col, '#000000', 0.3), lt = mix(col, '#ffffff', 0.4);
  return (lit > 0 ? `<ellipse cx="0" cy="-10" rx="60" ry="96" fill="${col}" opacity="${F2(0.4 * lit)}" filter="url(#soft)"/>` : '') +
    `<rect x="-5" y="44" width="10" height="34" fill="${dk}"/><ellipse cx="0" cy="82" rx="18" ry="8" fill="${dk}"/>` +
    `<path d="M -9 -78 Q 0 -86 9 -78 L 24 -12 L -24 -12 Z" fill="${col}" stroke="${dk}" stroke-width="4" stroke-linejoin="round"/>` +
    `<ellipse cx="0" cy="18" rx="27" ry="34" fill="${lt}" stroke="${dk}" stroke-width="4"/><circle cx="0" cy="24" r="10" fill="${dk}"/>` +
    `<path d="M -12 -56 L -4 -24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.5"/>`;
}
// おとなと こども（みてみようの 小さな 絵）
const adultPic = `<rect x="-30" y="-150" width="60" height="110" rx="24" fill="${C.blueUi}"/><rect x="-22" y="-50" width="18" height="52" rx="8" fill="#3b4a5c"/><rect x="4" y="-50" width="18" height="52" rx="8" fill="#3b4a5c"/><circle cx="0" cy="-184" r="34" fill="#f6d6bd"/><path d="M -35 -186 Q -36 -224 0 -222 Q 36 -224 35 -186 Q 20 -206 0 -206 Q -20 -206 -35 -186 Z" fill="#3a2a22"/>`;
const kidPic = `<rect x="-22" y="-96" width="44" height="66" rx="18" fill="#e0715f"/><rect x="-16" y="-36" width="13" height="38" rx="6" fill="#35657f"/><rect x="3" y="-36" width="13" height="38" rx="6" fill="#35657f"/><circle cx="0" cy="-122" r="28" fill="#f6d6bd"/><path d="M -29 -124 Q -30 -154 0 -152 Q 30 -154 29 -124 Q 16 -140 0 -140 Q -16 -140 -29 -124 Z" fill="#3a2a22"/>`;
//   pant: ハアハアの つよさ 0〜1（口があいて 舌が出る。1びょうに 5かいの 速さで うごく）
//   walk: 足の うごき 0〜1（run で 大きく）、red: 舌の 赤さ 0〜1、hl: むねを 目立たせる 0〜1
function dogPic(t, { pant = 0, walk = 0, run = 0, red = 0, hl = 0, wag = 1, eye = 'open' } = {}) {
  const ph = t * Math.PI * 10, br = pant * Math.sin(ph), col = DG.dog, dk = DG.dogD, ln = DG.line, sp = run ? 13 : 7, am = (run ? 34 : 20) * walk;
  const leg = (x, back, off) => { const a = Math.sin(t * sp + off) * am; return `<g transform="rotate(${F1(a)} ${x} -104)"><rect x="${x - 16}" y="-118" width="32" height="112" rx="15" fill="${back ? dk : col}" stroke="${ln}" stroke-width="5"/><ellipse cx="${x + 7}" cy="-8" rx="23" ry="12" fill="${back ? dk : col}" stroke="${ln}" stroke-width="5"/></g>`; };
  let o = `<ellipse cx="10" cy="4" rx="170" ry="14" fill="#000" opacity="0.08"/>`;
  o += `<g transform="translate(0 ${F1(-Math.abs(Math.sin(t * sp)) * (run ? 14 : 4) * walk)})">`;
  o += `<path d="M -112 -132 Q -168 -150 -160 -222" fill="none" stroke="${ln}" stroke-width="30" stroke-linecap="round" transform="rotate(${F1(Math.sin(t * 9) * 9 * wag)} -112 -132)"/><path d="M -112 -132 Q -168 -150 -160 -222" fill="none" stroke="${dk}" stroke-width="21" stroke-linecap="round" transform="rotate(${F1(Math.sin(t * 9) * 9 * wag)} -112 -132)"/>`;
  o += leg(-92, true, Math.PI) + leg(84, true, 0);
  o += `<ellipse cx="0" cy="-116" rx="124" ry="${F1(60 + 3.5 * br)}" fill="${col}" stroke="${ln}" stroke-width="5"/><ellipse cx="14" cy="-84" rx="78" ry="${F1(24 + 2 * br)}" fill="${DG.muzzle}" opacity="0.7"/>`;
  if (hl > 0.01) o += `<ellipse cx="44" cy="-112" rx="${F1(66 + 5 * br)}" ry="${F1(52 + 5 * br)}" fill="none" stroke="${C.yellow}" stroke-width="9" opacity="${F2(hl)}"/>`;
  o += leg(-62, false, 0) + leg(56, false, Math.PI);
  // くび・あたま
  o += `<path d="M 62 -160 Q 92 -206 112 -244 L 176 -196 Q 150 -140 104 -92 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/><path d="M 86 -178 L 150 -150" stroke="${DG.collar}" stroke-width="17" stroke-linecap="round"/><circle cx="124" cy="-150" r="9" fill="${C.yellow}" stroke="#b98a00" stroke-width="3"/>`;
  let h = '';
  const ja = pant * (18 + 3 * Math.sin(ph)), wv = 6 * Math.sin(ph) * pant, jr = ja * Math.PI / 180;
  if (pant > 0.05) {
    // 下あご・口の中・舌
    h += `<g transform="rotate(${F1(ja)} 30 12)"><path d="M 26 8 L 88 4 Q 102 10 92 20 L 30 28 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/></g>`;
    h += `<path d="M 30 10 L 104 4 L ${F1(30 + 66 * Math.cos(jr) - 2 * Math.sin(jr))} ${F1(12 + 66 * Math.sin(jr) + 2 * Math.cos(jr))} Z" fill="${DG.mouth}"/>`;
    const tc = mix(DG.tongue, DG.blood, clamp(red) * 0.75), ty = 46 * clamp(pant * 1.3) + wv;
    h += `<path d="M 44 12 Q 80 4 94 16 Q 110 ${F1(14 + ty)} 94 ${F1(26 + ty)} Q 76 ${F1(30 + ty)} 74 ${F1(10 + ty * 0.55)} Q 68 22 44 24 Z" fill="${tc}" stroke="${DG.tongueD}" stroke-width="4" stroke-linejoin="round"/><path d="M 86 18 Q 92 ${F1(14 + ty * 0.6)} 88 ${F1(18 + ty * 0.8)}" fill="none" stroke="${DG.tongueD}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // あたま と はなづら（ひとつづきの形）
  h += `<path d="M -52 -20 Q -50 -62 -2 -60 Q 38 -58 60 -38 L 102 -34 Q 124 -30 120 -10 Q 116 6 94 8 L 32 14 Q 40 42 12 54 Q -34 64 -50 30 Q -58 6 -52 -20 Z" fill="${col}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>`;
  h += `<path d="M 60 -14 Q 96 -22 114 -10 Q 112 4 94 5 L 44 10 Q 46 -8 60 -14 Z" fill="${DG.muzzle}"/>`;
  if (pant <= 0.05) h += `<path d="M 34 14 Q 62 22 92 9" fill="none" stroke="${ln}" stroke-width="5" stroke-linecap="round"/>`;
  h += `<ellipse cx="112" cy="-24" rx="15" ry="12" fill="${DG.nose}"/><circle cx="108" cy="-28" r="3.5" fill="#fff" opacity="0.6"/>`;
  h += eye === 'closed' ? `<path d="M 12 -24 q 9 7 18 0" fill="none" stroke="${DG.nose}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="22" cy="-24" r="9" fill="${DG.nose}"/><circle cx="25" cy="-27" r="3" fill="#fff"/>`;
  h += `<path d="M -30 -52 Q -72 -54 -68 12 Q -58 42 -34 22 Q -12 -10 -30 -52 Z" fill="${dk}" stroke="${ln}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<g transform="translate(134 ${F1(-216 + 2 * br)})">${h}</g></g>`;
  return o;
}


// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const GY = 520, T = 5.2, q = ((t - 0.2) % T + T) % T / T;
    const bx = lerp(-80, 2400, q), dx = bx - 330;
    const park = lawn(GY) + g(ball(34, DC.ball, bx * 1.7), { x: bx, y: 580 }) + g(dogPic(t, { walk: 1, run: 1, pant: 0.6 }), { x: dx, y: 618, s: 0.72 });
    let out = FILT + skyBg() + park;
    const gO = win(t, mid(1, 0.25), cue(3) + 0.5, 0.6);
    out += asGray(skyBg() + park, gO) + topBadge();
    out += g(text(0, 0, 'しろくろ？', { size: 120, w: 900, fill: C.ink, extra: outl }), { x: 960, y: 250, o: win(t, mid(1, 0.45), cue(3) + 0.3, 0.3), s: lerp(0.9, 1, eo(prog(t, mid(1, 0.45), 0.4))) });
    out += kidShow('S', t, 1690, 900, { s: 0.5, start: cue(2) - 1.0, n: 0, bubble: false });
    out += talkBubble('S', 1390, 770, 1632, 752);   // 走りぬける犬にかぶらないよう、吹き出しは犬の通り道より下・左に置く
    out += qMark(960, 250, t, win(t, cue(3) + 0.5, cueE(3) + 0.6, 0.3), 200);
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 210);
      out += titleLine('いぬには', 360, t, t0 + 0.6);
      out += titleLine(`どんな <tspan fill="${DC.vioD}">いろ</tspan>が みえて いるの？`, 530, t, t0 + 1.1, 96);
      out += pop(g(dogFace(t), { s: 0.62 }), t, t0 + 1.7, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'いぬには せかいが どう みえる？', { size: 62, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'しろと くろだけ'], ['②', 'いろは あるけど あかと みどりが にがて'], ['③', 'ひとと まったく おなじ いろ']];
    const cur = curLine(), osz = Math.min(...opts.map(o => fit(o[1], 900, 54)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += pop(g(dogFace(t), { s: 0.5 }), t, 0.8, 1690, 220);
    out += kidShow('S', t, 1700, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 目の おくの すいたい：人は 3しゅるい、いぬは 2しゅるい
SCENES.push({
  id: 'cones',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.4);
    if (aO > 0) {
      const EX = 470, EY = 480, ZX = 1330, ZY = 500, ZR = 270;
      let a = g(eyeIcon(2.3), { x: EX, y: EY }) + ctext(EX, EY + 290, 'め', { size: 60, w: 900, fill: C.muted });
      const zO = prog(t, mid(0, 0.3), 0.5);
      if (zO > 0) {
        let cells = `<rect x="-300" y="-300" width="600" height="600" fill="#fbe9dc"/><rect x="-300" y="150" width="600" height="150" fill="#e9b9a0"/>`;
        for (let i = 0; i < 7; i++) { const x = -240 + i * 80, lit = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3); cells += g(coneCell(DC.cell, lit * 0.8, t), { x, y: 60 + Math.sin(t * 2 + i) * 4, s: 1.25 }); }
        a += g(`<line x1="${EX + 110}" y1="${EY - 10}" x2="${ZX - ZR}" y2="${ZY}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12"/><circle cx="${EX + 60}" cy="${EY}" r="60" fill="none" stroke="${C.blueUi}" stroke-width="7"/>` +
          g(`<clipPath id="cnz"><circle r="${ZR - 6}"/></clipPath><circle r="${ZR}" fill="#fff" stroke="${C.blueUi}" stroke-width="12" filter="url(#shadow)"/><g clip-path="url(#cnz)">${cells}</g>`, { x: ZX, y: ZY, s: lerp(0.85, 1, eo(zO)) }), { o: zO });
        a += g(ctext(ZX, ZY + 200, 'めの おく', { size: 40, w: 900, fill: C.redUi }), { o: zO });
      }
      a += note('いろを かんじる ちいさな さいぼう', t, mid(0, 0.5), cue(1) - 0.2, C.ink, ZX, 130, 760);
      a += pop(badge('すいたい', { fill: C.blueUi, size: 68, pad: 54 }), t, cue(1) + 0.3, ZX, 130);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.4);
    if (bO > 0) {
      const HX = 440, DX = 1120, CY = 500, st2 = mid(2, 0.25), st4 = mid(4, 0.45);
      let b = note('いろを かんじる さいぼう「すいたい」', t, cue(2) - 0.1, 1e9, C.blueUi, 1180, 118, 800);
      b += pop(card(600, 600) + ctext(0, -246, 'ひと', { size: 52, w: 900, fill: C.blueUi }) + g(eyeIcon(0.72), { y: -120 }), t, cue(2), HX, CY);
      [[DC.hr, 'あか'], [DC.hg, 'みどり'], [DC.hb, 'あお']].forEach(([c, lab], i) => {
        b += pop(coneCell(c, 0.5 + 0.5 * Math.sin(t * 4 + i * 2)) + ctext(0, 122, lab, { size: 34, w: 900, fill: c }), t, st2 + i * 0.75, HX - 150 + i * 150, CY + 70);
      });
      b += pop(ctext(0, 0, '3しゅるい', { size: 60, w: 900, fill: C.blueUi }), t, mid(2, 0.8), HX, CY + 252);
      b += pop(card(600, 600) + ctext(0, -246, 'いぬ', { size: 52, w: 900, fill: DG.dogD }) + g(dogFace(t), { y: -116, s: 0.52 }), t, cue(3) + 0.2, DX, CY);
      b += pop(card(430, 200) + ctext(0, -56, '1989ねん', { size: 40, w: 900, fill: C.ink }) + ctext(0, 0, 'アメリカの だいがくの', { size: 32, w: 700, fill: C.muted }) + ctext(0, 48, 'けんきゅう', { size: 32, w: 700, fill: C.muted }), t, mid(3, 0.15), 1670, 330);
      const qO = win(t, mid(3, 0.5), st4, 0.3);
      b += qMark(DX, CY + 90, t, qO, 150);
      [DC.vio, DC.yg].forEach((c, i) => { b += pop(coneCell(c, 0.5 + 0.5 * Math.sin(t * 4 + i * 2)), t, st4 + i * 0.5, DX - 80 + i * 160, CY + 70); });
      b += pop(ctext(0, 0, '2しゅるい', { size: 60, w: 900, fill: DG.dogD }), t, st4 + 1.0, DX, CY + 252);
      out += g(b, { o: bO });
    }
    out += kidShow('K', t, 1700, 850, { s: 0.8, start: cue(5) - 1.0, n: 0, bubble: false });
    out += talkBubble('K', 1660, 560, 1780, 716);
    return out;
  },
});

// 4. むらさきと きみどりの 2しゅるい。しろくろでは ない
SCENES.push({
  id: 'two',
  draw(t) {
    let out = FILT + `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      const X0 = 260, X1 = 1660, BY = 690, xV = 420, xY = 1010;
      let a = `<linearGradient id="spec" x1="0" x2="1"><stop offset="0" stop-color="#7a4fd0"/><stop offset="0.18" stop-color="#3f6fe0"/><stop offset="0.36" stop-color="#2fb6c4"/><stop offset="0.5" stop-color="#3cc35a"/><stop offset="0.62" stop-color="#d7dc3a"/><stop offset="0.76" stop-color="#ffb02e"/><stop offset="1" stop-color="#e8412c"/></linearGradient>`;
      a += g(`<rect x="${X0}" y="${BY}" width="${X1 - X0}" height="70" rx="20" fill="url(#spec)"/>` + ctext(960, BY + 108, 'ひかりの いろ', { size: 36, w: 900, fill: C.muted }), { o: prog(t, 0.4, 0.5) });
      const bell = (cx, col, k) => { let d = ''; for (let i = -30; i <= 30; i++) { const x = cx + i * 9, y = BY - 4 - 250 * k * Math.exp(-i * i / 130); d += `${i === -30 ? 'M' : ' L'} ${F1(x)} ${F1(y)}`; } return `<path d="${d} L ${cx + 270} ${BY - 4} L ${cx - 270} ${BY - 4} Z" fill="${col}" opacity="0.28"/><path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`; };
      const d0 = cueE(0) - cue(0), sV = mid(0, 0.38), sY = mid(0, 0.62);
      [[xV, DC.vio, DC.vioD, 'むらさきの ひかり', sV], [xY, DC.yg, DC.ygD, 'きみどりの ひかり', sY]].forEach(([x, c, dk, lab, st], i) => {
        const k = eo(prog(t, st, 0.7));
        if (k > 0) a += bell(x, c, k);
        a += pop(coneCell(c, prog(t, st + 0.4, 0.4) * (0.7 + 0.3 * Math.sin(t * 6 + i))), t, cue(0) + 0.3 + i * 0.3, x, 300, { s: 1.5 });
        a += pop(badge(lab, { fill: dk, size: 38 }), t, st + 0.3, x + 280, 240);
      });
      a += g(ctext(1500, 530, 'いちばん よく はんのう', { size: 40, w: 900, fill: C.ink }), { o: prog(t, mid(0, 0.8), 0.4) });
      a += note('すいたいの かずも、ひとより ずっと すくない', t, cue(1) + 0.3, 1e9, C.ink, 1300, 120, 860);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      const LX = 500, RX = 1400, CY = 500;
      const park = `<clipPath id="twc"><rect x="-330" y="-190" width="660" height="400" rx="24"/></clipPath><g clip-path="url(#twc)"><rect x="-330" y="-190" width="660" height="400" fill="${DC.sky}"/>${lawn(60, -330, 660, 210)}` + g(ball(30, DC.ball), { x: 210, y: 150 }) + g(dogPic(t, { wag: 1 }), { x: -70, y: 180, s: 0.85 }) + `</g>`;
      let b = '';
      const xO = prog(t, mid(2, 0.42), 0.3), lx = eo(prog(t, cue(2) - 0.2, 0.5));
      const cardL = (inner, lab, col) => card(740, 600) + ctext(0, -240, lab, { size: fit(lab, 660, 46, 900), w: 900, fill: col }) + inner;
      b += g(cardL(asGray(park), 'しろくろの せかい', C.muted) + g(cross(0, 10, 2.4), { o: xO, s: lerp(1.3, 1, eo(xO)) }) + g(ctext(0, 262, 'これは まちがい', { size: 44, w: 900, fill: C.red }), { o: xO }), { x: LX, y: CY, o: lx, s: lerp(0.92, 1, lx) });
      b += pop(badge('いぬも いろを みて いる', { fill: DC.vioD, size: 56, pad: 44 }), t, mid(2, 0.7), 1380, 300, { end: cue(3) - 0.2 });
      b += pop(g(dogFace(t, { tongue: 0.6 }), { s: 0.9 }), t, mid(2, 0.7) + 0.3, 1380, 560, { end: cue(3) - 0.2 });
      const rO = prog(t, cue(3), 0.4);
      if (rO > 0) {
        let r = card(820, 600) + ctext(0, -240, 'どうぶつの めの おいしゃさんに よると', { size: fit('どうぶつの めの おいしゃさんに よると', 740, 40, 900), w: 900, fill: C.muted });
        const s3 = mid(3, 0.2);
        r += pop(`<circle r="84" fill="${DC.hr}"/>` + ctext(0, 130, 'あか', { size: 44, w: 900, fill: DC.hr }), t, s3, -200, -50) + pop(`<circle r="84" fill="${DC.hg}"/>` + ctext(0, 130, 'みどり', { size: 44, w: 900, fill: DC.hg }), t, s3 + 0.3, 200, -50);
        r += pop(text(0, 0, '？', { size: 110, w: 900, fill: C.ochre }), t, s3 + 0.7, 0, -50);
        r += pop(ctext(0, 0, 'くべつが つきにくい ひとに にて いる', { size: fit('くべつが つきにくい ひとに にて いる', 740, 44, 900), w: 900, fill: C.ink }), t, mid(3, 0.55), 0, 200);
        b += g(r, { x: RX - 10, y: CY, o: rO, s: lerp(0.92, 1, eo(rO)) });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. あかい ボールが めだたない（みせば）
SCENES.push({
  id: 'redgreen',
  draw(t) {
    const GY = 430, BX = 1090, BY = 640;
    const ground = lawn(GY) + g(ball(52, DC.ball), { x: BX, y: BY });
    let out = FILT + skyBg() + ground;
    const w0 = mid(1, 0.35), wk = eio(prog(t, w0, 1.8)), wx = wk * 1960 - 20;
    if (wk > 0) {
      out += `<clipPath id="rgw"><rect x="0" y="${GY - 60}" width="${F1(wx)}" height="${1080 - GY + 60}"/></clipPath><g clip-path="url(#rgw)">${asDog(ground)}</g>`;
      if (wk < 1) out += `<rect x="${F1(wx - 5)}" y="${GY - 60}" width="10" height="${1080 - GY + 60}" fill="#fff" opacity="0.9"/>`;
    }
    out += topBadge();
    // めだつ（ひとの みえかた）
    const hi = win(t, mid(0, 0.55), w0 - 0.1, 0.3);
    if (hi > 0) {
      const p = 1 + 0.06 * Math.sin(t * 7);
      out += g(`<circle r="${F1(84 * p)}" fill="none" stroke="${C.yellow}" stroke-width="9"/>` + Array.from({ length: 8 }, (_, i) => `<line x1="${F1(Math.cos(i * 0.785) * 104)}" y1="${F1(Math.sin(i * 0.785) * 104)}" x2="${F1(Math.cos(i * 0.785) * 132)}" y2="${F1(Math.sin(i * 0.785) * 132)}" stroke="${C.yellow}" stroke-width="9" stroke-linecap="round"/>`).join(''), { x: BX, y: BY, o: hi });
      out += g(text(0, 0, 'めだつ！', { size: 64, w: 900, fill: C.red, extra: outl }), { x: BX + 250, y: BY - 110, o: hi });
    }
    out += g(text(0, 0, 'めだたない…', { size: 60, w: 900, fill: C.ink, extra: outl }), { x: BX + 280, y: BY - 110, o: win(t, mid(2, 0.5), cue(3) - 0.2, 0.3) });
    // みて いる いぬ（右むきで ボールを みる）
    out += g(dogPic(t, { wag: wk < 1 ? 1 : 0.3 }), { x: 430, y: 760, s: 1.15 });
    out += qMark(700, 400, t, win(t, mid(2, 0.3), cue(4) - 0.2, 0.3), 130);
    out += note('ひとの みえかた', t, 0.5, w0 + 0.6, C.blueUi, 960, 190, 700);
    out += note('いぬの みえかた（そうぞうの え）', t, w0 + 0.9, cue(4) - 0.2, DG.dogD, 960, 190, 900);
    out += kidShow('B', t, 1640, 860, { s: 0.6, start: cue(3) - 1.0, n: 0, end: cue(4) + 0.4 });
    // あか・オレンジ・きいろ・みどり
    const cO = prog(t, cue(4), 0.4);
    if (cO > 0) {
      const cols = [['#e8412c', 'あか'], ['#ff8a2e', 'オレンジ'], ['#ffd23a', 'きいろ'], ['#36b24a', 'みどり']], d4 = cueE(4) - cue(4);
      let c = card(1160, 330) + ctext(-470, -66, 'ひと', { size: 44, w: 900, fill: C.blueUi }) + ctext(-470, 60, 'いぬ', { size: 44, w: 900, fill: DG.dogD }) + ctext(-470, 108, '（そうぞう）', { size: 26, w: 700, fill: C.muted }) + `<line x1="-540" y1="0" x2="540" y2="0" stroke="${C.line}" stroke-width="4"/>`;
      cols.forEach(([col, lab], i) => {
        const x = -250 + i * 230, st = cue(4) + 0.3 + i * 0.12 * d4;
        c += pop(`<circle r="44" fill="${col}"/>` + ctext(0, -70, lab, { size: 32, w: 900, fill: C.ink }), t, st, x, -50);
        c += pop(asDog(`<circle r="44" fill="${col}"/>`), t, mid(4, 0.5) + i * 0.15, x, 78);
      });
      out += g(c, { x: 1190, y: 215, o: cO, s: lerp(0.92, 1, eo(cO)) });
      out += note('いろだけで みわけるのは むずかしいかも', t, mid(4, 0.62), 1e9, C.ink, 1300, 470, 900);
    }
    return out;
  },
});

// 6. こまかい かたちは ひと、うすぐらい ところは いぬ
SCENES.push({
  id: 'acuity',
  draw(t) {
    const GY = 700, SX = 1720, KX = 200, DX = 1150, d1 = cueE(1) - cue(1);
    let out = skyBg() + `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="#b9dba6"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.5);
    if (aO > 0) {
      // かんばん（こまかい もよう）
      let a = `<rect x="${SX - 8}" y="${GY - 250}" width="16" height="250" fill="#7a5a3a"/>` + g(`<rect x="-80" y="-110" width="160" height="220" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="6"/>` +
        [[-56, 38, 0], [30, 24, 90], [84, 13, 180]].map(([y, r, a2]) => `<g transform="translate(0 ${y}) rotate(${a2})"><circle r="${r}" fill="none" stroke="${C.ink}" stroke-width="${r * 0.4}"/><rect x="${r * 0.5}" y="${-r * 0.2}" width="${r}" height="${r * 0.4}" fill="#fff"/></g>`).join(''), { x: SX, y: GY - 330 });
      a += kidShow('S', t, KX, GY + 40, { s: 0.42, start: 0, n: 0, bubble: false, enter: 'pop', pose: 'point', look: [8, -2] });
      a += g(dogPic(t, { wag: 1 }), { x: DX, y: GY + 40, s: 0.72 });
      const ar = (x0, x1, y, col, lab, o) => g(`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${col}" stroke-width="8" stroke-linecap="round"/><path d="M ${x0 + 22} ${y - 16} L ${x0} ${y} L ${x0 + 22} ${y + 16} M ${x1 - 22} ${y - 16} L ${x1} ${y} L ${x1 - 22} ${y + 16}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<rect x="${(x0 + x1) / 2 - tw(lab, 44, 900) / 2 - 20}" y="${y - 36}" width="${tw(lab, 44, 900) + 40}" height="72" rx="16" fill="#fff"/>` + ctext((x0 + x1) / 2, y + 2, lab, { size: 44, w: 900, fill: col }), { o });
      const hO = prog(t, mid(1, 0.12), 0.4), gO = prog(t, mid(1, 0.55), 0.4);
      // みる せん
      a += g(`<line x1="${KX + 30}" y1="${GY - 120}" x2="${SX - 90}" y2="${GY - 330}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: hO * 0.8 });
      a += g(`<line x1="${DX + 180}" y1="${GY - 120}" x2="${SX - 90}" y2="${GY - 300}" stroke="${DG.dogD}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: gO * 0.8 });
      a += ar(KX, SX, GY + 96, C.blueUi, 'ひと やく 23メートル', hO) + ar(DX + 176, SX, GY + 14, DG.dogD, 'やく 6メートル', gO);
      a += note('こまかい かたちは ひとが とくい', t, cue(0) + 0.3, cue(1) - 0.2, C.blueUi, 900, 190, 800);
      a += note('おなじ ものを みわけられる きょり', t, cue(1) + 0.3, 1e9, C.ink, 900, 190, 800);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.6);
    if (bO > 0) {
      let b = `<rect width="1920" height="1080" fill="${DC.dusk}"/>` + g(stars(11, 40), { o: 0.6 }) + `<circle cx="1620" cy="170" r="60" fill="#f4efd0" opacity="0.9"/><circle cx="1596" cy="156" r="56" fill="${DC.dusk}"/>` +
        `<rect x="0" y="${GY}" width="1920" height="${1080 - GY}" fill="#2c4238"/>` + topBadge(true);
      // ひとは くらくて みえにくい
      b += g(kidShow('S', t, 300, GY + 40, { s: 0.42, start: 0, n: 1, bubble: false, enter: 'pop', pose: 'think', mouth: 'flat' }), { o: 0.4 }) + qMark(300, GY - 290, t, prog(t, cue(2) + 0.6, 0.3), 100, '#cfd8e6');
      // いぬ（めが ひかる）
      const DX2 = 800, DY2 = GY + 50, S2 = 1.0;
      b += g(`<ellipse cx="30" cy="-150" rx="330" ry="220" fill="#f4efd0" opacity="0.10" filter="url(#glow)"/>` + dogPic(t, { wag: 1 }), { x: DX2, y: DY2, s: S2 });
      b += `<circle cx="${DX2 + 156}" cy="${DY2 - 240}" r="13" fill="#d8ff9a"/><circle cx="${DX2 + 156}" cy="${DY2 - 240}" r="28" fill="#d8ff9a" opacity="0.35" filter="url(#soft)"/>`;
      b += note('うすぐらい ところは いぬが ずっと とくい', t, cue(2) + 0.5, cue(3) - 0.2, DG.dogD, 960, 190, 900);
      // うごく もの（ボールが 左へ ころがって くる）
      const mv = prog(t, cue(3) - 0.2, 3.2);
      if (mv > 0) {
        const mx = lerp(1980, 1250, eo(mv));
        b += g(ball(30, '#8fa3b8', -mx * 1.9), { x: mx, y: GY + 16 });
        b += g(text(0, 0, '！', { size: 110, w: 900, fill: C.yellow }), { x: DX2 + 190, y: DY2 - 380 + Math.sin(t * 9) * 5, o: prog(t, cue(3) + 0.3, 0.2) });
        b += note('うごく ものにも よく きづく', t, cue(3) + 0.2, 1e9, DG.dogD, 960, 190, 900);
      }
      out += g(b, { o: bO });
    }
    return out;
  },
  night: false,
});

// 7. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = FILT + `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -540, L1 = 'いろは あるけど あかと みどりが にがて';
      let a = pop(card(1260, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 90, 2, L1, { size: fit(L1, 960, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(g(dogFace(t, { tongue: 0.6 }), { s: 0.7 }), t, 1.8, 560, 640);
      a += pop(coneCell(DC.vio, 0.8), t, 2.2, 860, 630, { s: 1.2 }) + pop(coneCell(DC.yg, 0.8), t, 2.4, 990, 630, { s: 1.2 });
      a += pop(badge('すいたいが 2しゅるい', { fill: DC.vioD, size: 44 }), t, 2.8, 1400, 630);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'しばふの あかい ボールと あおい ボールを おもいうかべる', C.ink, mid(1, 0.12)],
        [dot(C.accent), 'ひとには あかが めだつ。いぬには？', C.ink, cue(2) + 0.2],
        [dot(C.ochre), 'みせで、いぬの おもちゃの いろを みる', C.ink, cue(3) + 0.2],
        [warnIcon(), 'しらない いぬには ちかづかない', C.red, cue(4)],
        [warnIcon(), 'さわる ときは、かいぬしさんに きいてから', C.red, cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1080, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1590, PY = 510, W = 520, H = 540, clip = (s, id) => `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2 + 80}" width="${W}" height="${H - 80}" rx="28"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
      const panel = (inner, lab, col) => card(W, H) + inner + ctext(0, -222, lab, { size: fit(lab, 470, 40, 900), w: 900, fill: col });
      const p1 = win(t, mid(1, 0.1), cue(3) - 0.1, 0.3);
      if (p1 > 0) {
        const sc = `<rect x="-260" y="-190" width="520" height="460" fill="${DC.sky}"/>` + lawn(0, -260, 520, 270) + g(ball(44, DC.ball), { x: -110, y: 110 }) + g(ball(44, DC.blue), { x: 110, y: 110 });
        const lab = t < cue(2) ? 'あかい ボールと あおい ボール' : 'いぬには どう みえる？';
        b += g(panel(clip(sc, 'lk1') + ctext(-110, 30, 'あか', { size: 36, w: 900, fill: '#fff' }) + ctext(110, 30, 'あお', { size: 36, w: 900, fill: '#fff' }) + qMark(0, -90, t, prog(t, cue(2) + 0.3, 0.3), 110), lab, C.blueUi), { x: PX, y: PY, o: p1 });
      }
      const p3 = win(t, cue(3) - 0.1, cue(4) - 0.1, 0.3);
      if (p3 > 0) {
        const bone = col => `<g fill="${col}"><rect x="-34" y="-9" width="68" height="18" rx="6"/><circle cx="-36" cy="-10" r="13"/><circle cx="-36" cy="10" r="13"/><circle cx="36" cy="-10" r="13"/><circle cx="36" cy="10" r="13"/></g>`;
        const ringT = col => `<circle r="26" fill="none" stroke="${col}" stroke-width="16"/>`;
        let sh = `<rect x="-260" y="-190" width="520" height="460" fill="#f6efe0"/>`;
        [-40, 100, 240].forEach(y => { sh += `<rect x="-230" y="${y}" width="460" height="16" rx="6" fill="#b08a5a"/>`; });
        const toys = [[ball(30, '#e8412c'), -150, -74], [bone('#3f78c4'), 0, -64], [ringT('#ffd23a'), 150, -74], [bone('#36b24a'), -150, 76], [ball(30, '#ff8a2e'), 0, 66], [ringT('#8f6fd6'), 150, 66], [ball(30, '#3f78c4'), -150, 206], [ringT('#e8412c'), 0, 206], [bone('#ffd23a'), 150, 216]];
        toys.forEach(([s, x, y], i) => { sh += pop(s, t, cue(3) + 0.2 + i * 0.12, x, y); });
        b += g(panel(clip(sh, 'lk3'), 'おもちゃは どんな いろ？', C.ochre), { x: PX, y: PY, o: p3 });
      }
      const yard = `<rect x="-260" y="-190" width="520" height="460" fill="${DC.sky}"/><rect x="-260" y="150" width="520" height="120" fill="#b9dba6"/>`;
      const p4 = win(t, cue(4) - 0.1, cue(5) - 0.1, 0.3);
      if (p4 > 0) {
        b += g(panel(clip(yard + g(kidPic, { x: -180, y: 220, s: 1.25 }) + g(adultPic, { x: 200, y: 226, s: 1.0 }) + `<path d="M 176 100 Q 150 150 140 96" fill="none" stroke="${C.ink}" stroke-width="4"/>` + g(dogPic(t, { wag: 1 }), { x: 60, y: 226, s: 0.42 }) +
          `<path d="M -130 60 L -60 60 M -84 40 L -58 60 L -84 80" fill="none" stroke="${C.muted}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>` + g(cross(0, 0, 0.42), { x: -96, y: 60 }), 'lk4'), 'ちかづかない', C.red), { x: PX, y: PY, o: p4 });
      }
      const p5 = prog(t, cue(5) - 0.1, 0.3);
      if (p5 > 0) {
        b += g(panel(clip(yard + g(kidPic, { x: -150, y: 220, s: 1.25 }) + g(adultPic, { x: 200, y: 226, s: 1.0 }) + `<path d="M 176 100 Q 150 150 140 96" fill="none" stroke="${C.ink}" stroke-width="4"/>` + g(dogPic(t, { wag: 1 }), { x: 60, y: 226, s: 0.42 }) +
`<line x1="-128" y1="118" x2="-96" y2="92" stroke="#f6d6bd" stroke-width="14" stroke-linecap="round"/>` + qMark(-90, 20, t, 1, 70), 'lk5'), 'かいぬしさんに きく', C.red), { x: PX, y: PY, o: p5 });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「いぬ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR), 372, face(kR));
    out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
    return out;
  },
});

// ---------- 描く ----------
const svg = document.getElementById('stage');
const capEl = document.querySelector('#cap span');
function sceneDur(i) { return window.TL ? TL.scenes[i].dur : 10; }
function show(i, t) {
  const sc = SCENES[i];
  const D = sceneDur(i);
  NOW = { i, t };
  const edge = i === 0 ? 1 - prog(t, D - 0.3, 0.3) : i === SCENES.length - 1 ? prog(t, 0, 0.3) : Math.min(prog(t, 0, 0.3), 1 - prog(t, D - 0.3, 0.3));
  svg.innerHTML = DEFS + sc.draw(t) + (edge < 1 ? `<rect width="1920" height="1080" fill="${C.paper}" opacity="${1 - edge}"/>` : '');
  const L = SL().find(l => l.who === 'N' && l.text && t >= l.start - 0.15 && t < l.end + 0.35);
  capEl.textContent = L ? L.text : '';
  capEl.className = sc.night ? 'night' : '';
  capEl.style.opacity = L ? String(win(t, L.start - 0.15, L.end + 0.35, 0.15)) : '0';
}
window.sceneDur = sceneDur;
window.SCENES = SCENES;
window.show = show;
window.TOTAL = SCENES.reduce((a, s, i) => a + sceneDur(i), 0);
