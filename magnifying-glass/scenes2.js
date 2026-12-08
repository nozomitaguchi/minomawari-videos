
// ---------- この動画（むしめがね）の道具 ----------
// 色の約束：ひかり＝だいだいの線、レンズ＝みずいろ、ほんもの＝あかい てんとうむし・ピンクの はな、めに「みえる かたち」＝うすい てんせん
const M = { ray: '#ff8a1f', rayL: '#ffc27a', lens: '#bfe6f5', lensD: '#5fa9c8', bug: '#e23b2e', bugD: '#2b2320', petal: '#f58fb0', petalD: '#e0668f', leaf: '#5fae5f', leafD: '#3f8f4a', wall: '#f3ead8' };
const frac = (k, f) => lerp(cue(k), cueE(k), f);
// てんとうむし（あたまが 上）
const ladybug = (s = 1, t = 0) => `<g transform="scale(${s})">
  <path d="M -34 -22 l -20 -12 M -42 4 l -22 2 M -34 28 l -18 14 M 34 -22 l 20 -12 M 42 4 l 22 2 M 34 28 l 18 14" stroke="${M.bugD}" stroke-width="6" stroke-linecap="round"/>
  <path d="M -8 -60 q -8 -18 -20 -16 M 8 -60 q 8 -18 20 -16" fill="none" stroke="${M.bugD}" stroke-width="5" stroke-linecap="round" transform="rotate(${Math.sin(t * 3) * 5} 0 -50)"/>
  <circle cx="0" cy="-42" r="22" fill="${M.bugD}"/><circle cx="-9" cy="-50" r="4.5" fill="#fff"/><circle cx="9" cy="-50" r="4.5" fill="#fff"/>
  <ellipse cx="0" cy="4" rx="44" ry="50" fill="${M.bug}"/><path d="M 0 -44 L 0 54" stroke="${M.bugD}" stroke-width="4"/>
  <circle cx="-20" cy="-16" r="9" fill="${M.bugD}"/><circle cx="20" cy="-16" r="9" fill="${M.bugD}"/><circle cx="-25" cy="16" r="8" fill="${M.bugD}"/><circle cx="25" cy="16" r="8" fill="${M.bugD}"/><circle cx="-11" cy="38" r="6" fill="${M.bugD}"/><circle cx="11" cy="38" r="6" fill="${M.bugD}"/>
  <path d="M -30 -22 Q -22 -38 -8 -40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.55"/></g>`;
// はな（はなの まんなかが 原点）
const flowerHead = (s = 1) => `<g transform="scale(${s})">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-44" rx="26" ry="36" fill="${M.petal}" stroke="${M.petalD}" stroke-width="3" transform="rotate(${a})"/>`).join('')}<circle r="24" fill="${C.yellow}" stroke="#d99a00" stroke-width="3"/></g>`;
// むしめがね（まえから）。handle = もちての むき（度）
function magGlass(r, { handle = 40, glass = 0.35 } = {}) {
  const a = handle * Math.PI / 180, hx = Math.cos(a), hy = Math.sin(a);
  return `<line x1="${hx * r}" y1="${hy * r}" x2="${hx * r * 2.15}" y2="${hy * r * 2.15}" stroke="#9a7438" stroke-width="${r * 0.22}" stroke-linecap="round"/>` +
    `<circle r="${r}" fill="#dff1f8" fill-opacity="${glass}" stroke="${C.blueUi}" stroke-width="${r * 0.13}"/>` +
    `<path d="M ${-r * 0.62} ${-r * 0.42} A ${r * 0.76} ${r * 0.76} 0 0 1 ${-r * 0.1} ${-r * 0.75}" fill="none" stroke="#fff" stroke-width="${r * 0.07}" stroke-linecap="round" opacity="0.9"/>`;
}
// レンズの なかに inner を うつす（inner は 画面の座標で かいた絵）
function lensView(id, lx, ly, r, inner, { handle = 40, bg = '#fff' } = {}) {
  return `<clipPath id="${id}"><circle cx="${lx}" cy="${ly}" r="${r}"/></clipPath><g clip-path="url(#${id})"><rect x="${lx - r}" y="${ly - r}" width="${r * 2}" height="${r * 2}" fill="${bg}"/>${inner}</g>` + g(magGlass(r, { handle, glass: 0.12 }), { x: lx, y: ly });
}
// とつレンズ（よこから）
const lensSide = (h, w) => `<path d="M 0 ${-h} Q ${w} 0 0 ${h} Q ${-w} 0 0 ${-h} Z" fill="${M.lens}" fill-opacity="0.85" stroke="${M.lensD}" stroke-width="6" stroke-linejoin="round"/><path d="M ${-w * 0.18} ${-h * 0.62} Q ${-w * 0.36} 0 ${-w * 0.18} ${h * 0.62}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`;
// め（よこから。左を むいて いる）
const eyeSide = (R = 100) => `<circle r="${R}" fill="#fff" stroke="${C.ink}" stroke-width="6"/>
  <path d="M ${R * 0.55} ${-R * 0.82} A ${R} ${R} 0 0 1 ${R * 0.55} ${R * 0.82}" fill="none" stroke="#e58aa0" stroke-width="12" stroke-linecap="round"/>
  <path d="M ${-R * 0.8} ${-R * 0.6} Q ${-R * 1.3} 0 ${-R * 0.8} ${R * 0.6}" fill="#e6f3fa" stroke="${C.ink}" stroke-width="6"/>
  <path d="M ${-R * 0.83} ${-R * 0.58} L ${-R * 0.74} ${-R * 0.42} M ${-R * 0.83} ${R * 0.58} L ${-R * 0.74} ${R * 0.42}" stroke="#7a5a3a" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="${-R * 0.66}" cy="0" rx="${R * 0.15}" ry="${R * 0.4}" fill="${M.lens}" stroke="${M.lensD}" stroke-width="4"/>`;
// ひかりの線（k=0〜1 で のびる）
const ray = (x1, y1, x2, y2, k = 1, { w = 7, col = M.ray, o = 1, dash = '' } = {}) => k <= 0 ? '' :
  `<line x1="${x1}" y1="${y1}" x2="${lerp(x1, x2, k)}" y2="${lerp(y1, y2, k)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
const blurDef = (id, b) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${Math.max(0.01, b)}"/></filter>`;

// 1. つかみ：むしめがねで のぞくと、ちいさな てんとうむしが おおきく
const BUG = [1180, 500];
function leafBits(t) {
  let o = `<path d="M 620 760 C 700 300 1300 180 1740 300 C 1700 620 1200 860 620 760 Z" fill="${M.leaf}"/><path d="M 640 752 C 900 560 1300 380 1730 304" fill="none" stroke="${M.leafD}" stroke-width="10" stroke-linecap="round"/>`;
  [[900, 590, -50], [1080, 500, -55], [1280, 420, -60], [1000, 640, 30], [1220, 560, 25], [1440, 470, 20]].forEach(([x, y, a]) => { o += `<path d="M ${x} ${y} l ${Math.cos(a * Math.PI / 180) * 150} ${Math.sin(a * Math.PI / 180) * 150}" stroke="${M.leafD}" stroke-width="6" stroke-linecap="round" opacity="0.7"/>`; });
  o += g(ladybug(0.36, t), { x: BUG[0], y: BUG[1], r: 62 });
  return o;
}
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eef7e6"/><rect x="0" y="800" width="1920" height="280" fill="#dcecd0"/>`;
    out += leafBits(t);
    // むしめがねの うごき：くる → どける → もういちど
    const a = eio(prog(t, cue(0) - 0.2, 1.1)), b = eio(prog(t, cue(2) + 0.2, 1.0)), c = eio(prog(t, frac(3, 0.2), 1.0));
    const k = a - b + c;
    const lx = lerp(1640, BUG[0], k), ly = lerp(170, BUG[1] - 6, k), R = 235, m = 2.7;
    out += lensView('hk', lx, ly, R, `<rect width="1920" height="1080" fill="#eef7e6"/><g transform="translate(${lx} ${ly}) scale(${m}) translate(${-lx} ${-ly})">${leafBits(t)}</g>`, { handle: 38 });
    out += pop(text(0, 0, 'おおきい！', { size: 72, w: 900, fill: M.bug }), t, frac(0, 0.55), 1560, 150, { end: cue(2) + 0.3 });
    out += pop(badge('もとの おおきさ', { fill: C.ink, size: 40 }), t, frac(2, 0.45), BUG[0] - 10, BUG[1] - 130, { end: frac(3, 0.2) });
    out += pop(text(0, 0, '？', { size: 180, w: 900, fill: C.ochre }), t, frac(3, 0.5), 1700, 170);
    out += kidShow('S', t, 170, 842, { s: 0.6, start: 0.3, n: 0, bubble: false, look: [7, -3], eyes: 'wide' });
    out += kidShow('B', t, 350, 842, { s: 0.6, start: 0.5, n: 1, side: 'right', size: 42, look: [7, -4] });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 270);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">虫めがね</tspan>で のぞくと、</text>`, { x: 960, y: 450, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${M.bug}">大きく</tspan> 見えるの？</text>`, { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(ladybug(0.5, t), { x: -160, y: 6 }) + g(magGlass(70, { handle: 40 }), { x: 60, y: -6 }) + g(ladybug(0.95, t), { x: 60, y: -2 }) + `<circle cx="60" cy="-6" r="70" fill="none" stroke="${C.blueUi}" stroke-width="9"/>`, t, t0 + 1.8, 960, 810);
    }
    return out;
  },
});

// 2. 予想（正解は2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'ガラスが ものを ふくらませるから'], ['②', 'ちかくでも みえるように ひかりを まげるから'], ['③', 'のぞくと めが おおきく ひらくから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 44, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('B', t, 1710, 840, { s: 0.66, start: 0.1, n: 0, bubble: false, pose: 'think', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ものは ちかいほど おおきく みえる。でも ちかすぎると ぼやける
SCENES.push({
  id: 'near',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/><rect x="0" y="842" width="1920" height="238" fill="#efe6d2"/>` + topBadge();
    const EYE = [236, 622], FY = 600;
    // はなの ばしょ：とおい → ちかい → もっと → ちかすぎ
    const k1 = eio(prog(t, cue(1) - 0.2, 1.4)), k2 = eio(prog(t, cue(2), cueE(2) - cue(2))), k3 = eio(prog(t, cue(3) - 0.1, 1.0));
    const fx = 900 - 330 * k1 - 110 * k2 - 66 * k3;
    const dist = fx - EYE[0], sc = 340 / dist, blur = 30 * clamp((460 - fx) / 66);
    // 見えかた（右の まる）
    const VX = 1420, VY = 450, VR = 250;
    out += pop(badge('めに みえる ようす', { fill: C.blueUi, size: 40 }), t, 0.4, VX, 140);
    out += blurDef('nb', blur) + `<clipPath id="nv"><circle cx="${VX}" cy="${VY}" r="${VR}"/></clipPath><circle cx="${VX}" cy="${VY}" r="${VR}" fill="#fff"/>`;
    out += `<g clip-path="url(#nv)"><g filter="url(#nb)"><path d="M ${VX} ${VY} L ${VX} ${VY + 400}" stroke="${M.leafD}" stroke-width="${16 * sc}" stroke-linecap="round"/>${g(flowerHead(sc), { x: VX, y: VY })}</g></g>`;
    out += `<circle cx="${VX}" cy="${VY}" r="${VR}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>`;
    out += pop(badge('ちいさい', { fill: C.muted, size: 46 }), t, cue(0) + 0.8, VX, 760, { end: cue(1) + 0.3 });
    out += pop(badge('おおきい！', { fill: M.petalD, size: 50, pad: 40 }), t, cue(1) + 1.3, VX, 760, { end: cue(3) + 0.3 });
    out += pop(badge('ぼやぼや…', { fill: C.ink, size: 50, pad: 40 }), t, cue(3) + 0.9, VX, 760);
    // 左：おねえちゃんと はな
    out += `<path d="M ${fx} ${FY + 30} L ${fx} 770" stroke="${M.leafD}" stroke-width="12" stroke-linecap="round"/><path d="M ${fx} 700 q 46 -34 70 -4 q -40 20 -70 4 M ${fx} 730 q -46 -34 -70 -4 q 40 20 70 4" fill="${M.leaf}"/>`;
    out += `<path d="M ${fx - 56} 768 L ${fx + 56} 768 L ${fx + 42} 842 L ${fx - 42} 842 Z" fill="#c98a5a" stroke="#a36a3e" stroke-width="5" stroke-linejoin="round"/>`;
    out += g(flowerHead(1), { x: fx, y: FY });
    // 目から はなの 上と下への線（ちかいほど ひらく）
    const so = prog(t, cue(0) + 0.5, 0.4);
    out += ray(EYE[0], EYE[1], fx - 8, FY - 76, 1, { w: 5, o: so * 0.9, dash: '14 10' }) + ray(EYE[0], EYE[1], fx - 8, FY + 76, 1, { w: 5, o: so * 0.9, dash: '14 10' });
    out += kidShow('S', t, 200, 842, { s: 0.6, start: 0.1, n: 0, side: 'right', look: [8, -1], eyes: t > cue(3) + 0.9 ? 'closed' : 'open', size: 44 });
    out += pop(badge('とおい', { fill: C.muted, size: 38 }), t, cue(0) + 0.3, 600, 330, { end: cue(1) }) + pop(badge('ちかい', { fill: M.petalD, size: 38 }), t, cue(1) + 1.2, 600, 330, { end: cue(2) + 0.2 });
    out += pop(badge('もっと ちかく…', { fill: C.ochre, size: 38 }), t, cue(2) + 0.3, 600, 330, { end: cue(3) }) + pop(badge('ちかすぎ！', { fill: C.red, size: 42 }), t, cue(3) + 0.9, 600, 330, { end: cue(4) - 0.1 });
    return out;
  },
});

// 4. むしめがねは とつレンズ。ひかりを うちがわに まげて しょうてんに あつめる
SCENES.push({
  id: 'lens', night: true,
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.night}"/>` + topBadge(true);
    const CY = 460, mv = eio(prog(t, cue(1) - 0.5, 0.9)), LX = lerp(1280, 760, mv), LH = 230, LW = 130;
    // A まえから → よこから
    const aO = 1 - prog(t, cue(1) - 0.6, 0.4);
    if (aO > 0) {
      let a = pop(magGlass(180, { handle: 50, glass: 0.5 }), t, 0.3, 500, 430);
      a += pop(badge('むしめがね', { fill: C.blueUi, size: 42 }), t, 0.5, 500, 150);
      const ak = eo(prog(t, cue(0) + 1.0, 0.6));
      a += g(`<path d="M 770 ${CY} L ${lerp(770, 1010, ak)} ${CY}" stroke="#fff" stroke-width="12" stroke-linecap="round"/>` + (ak > 0.9 ? `<path d="M 1040 ${CY} L 1000 ${CY - 26} L 1000 ${CY + 26} Z" fill="#fff"/>` : '') + text(900, CY - 50, 'よこから みると', { size: 38, w: 900, fill: '#fff' }), { o: prog(t, cue(0) + 1.0, 0.3) });
      const p1 = prog(t, frac(0, 0.32), 0.4), p2 = prog(t, frac(0, 0.5), 0.4);
      a += g(`<path d="M ${LX + 40} ${CY} L 1470 ${CY - 60}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` + g(badge('まんなかが あつい', { fill: '#fff', color: C.ink, size: 38 }), { x: 1640, y: CY - 66 }), { o: p1 });
      a += g(`<path d="M ${LX + 12} ${CY + LH - 26} L 1470 ${CY + 190}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` + g(badge('ふちは うすい', { fill: '#fff', color: C.ink, size: 38 }), { x: 1610, y: CY + 196 }), { o: p2 });
      out += g(a, { o: aO });
    }
    // ひかり（左から まっすぐ → レンズで まがる → しょうてん）
    const FX = 1290, YS = [-160, -80, 0, 80, 160];
    const r1 = prog(t, cue(1) + 0.3, 1.0), r2 = prog(t, cue(1) + 1.3, Math.max(1.2, cue(2) + 1.6 - (cue(1) + 1.3))), r3 = prog(t, cue(2) + 1.7, 0.9);
    if (r1 > 0) {
      YS.forEach(dy => {
        out += ray(110, CY + dy, 760, CY + dy, r1, { w: 9 });
        out += ray(760, CY + dy, FX, CY, r2, { w: 9 });
        out += ray(FX, CY, FX + 520, CY - dy * (520 / (FX - 760)), r3, { w: 9, o: 0.55 });
      });
      out += g(sunDisc(0, 0, 44, 0, { glow: 0.5 }) + text(0, 86, 'ひかり', { size: 36, w: 900, fill: '#ffe6b8' }), { x: 160, y: 190, o: prog(t, cue(1) + 0.2, 0.4) });
    }
    out += pop(lensSide(LH, LW), t, frac(0, 0.25), LX, CY);
    out += pop(badge('とつレンズ', { fill: M.lensD, size: 52, pad: 44 }), t, frac(0, 0.72), LX, 150);
    // まがる ところ
    const bk = win(t, cue(1) + 1.3, cue(2) + 0.2, 0.3);
    if (bk > 0) {
      [-160, 160].forEach(dy => { out += `<circle cx="760" cy="${CY + dy}" r="${30 + Math.sin(t * 6) * 4}" fill="none" stroke="#fff" stroke-width="6" opacity="${bk}"/>`; });
      out += g(text(0, 0, 'くいっ', { size: 56, w: 900, fill: '#fff' }), { x: 900, y: CY - 230, o: bk }) + g(text(0, 0, 'くいっ', { size: 56, w: 900, fill: '#fff' }), { x: 900, y: CY + 240, o: bk });
    }
    out += pop(badge('うちがわへ まがる', { fill: M.ray, size: 44 }), t, cue(2) + 0.3, 1230, 270, { end: cue(3) - 0.1 });
    // しょうてん
    const fk = prog(t, cue(3) - 0.1, 0.5);
    if (fk > 0) {
      out += `<circle cx="${FX}" cy="${CY}" r="${60 + Math.sin(t * 5) * 8}" fill="#ffd27a" opacity="${0.5 * fk}" filter="url(#glow)"/><circle cx="${FX}" cy="${CY}" r="16" fill="#fff3c4" opacity="${fk}"/>`;
      out += `<path d="M ${FX} ${CY - 34} L ${FX} ${CY - 150}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${fk}"/>`;
    }
    out += pop(badge('しょうてん', { fill: C.ochre, size: 56, pad: 46 }), t, cue(3), FX, CY - 200);
    out += pop(badge('ひかりが あつまる ところ', { fill: 'rgba(255,250,240,0.16)', size: 38 }), t, frac(3, 0.5), FX + 120, CY + 200);
    return out;
  },
});

// 5. めの まえに レンズを おくと、ちかくでも ピントが あう
function eyeRow(t, cy, withLens, st, { uid, rayK = 1, viewK = 1, lensK = 1 } = {}) {
  const OX = 640, EXC = 1220, R = 105, PL = EXC - R * 0.66, RET = EXC + R * 0.97, LXm = 930, VX = 1600, VR = 125;
  let o = '';
  // もの
  o += pop(ladybug(0.46, t), t, st, OX, cy);
  o += pop(eyeSide(R), t, st + 0.2, EXC, cy);
  const tops = [-1, 1];
  if (!withLens) {
    tops.forEach(sg => {
      o += ray(OX + 20, cy, PL, cy + sg * 42, clamp(rayK * 2), { w: 7 });
      const k2 = clamp(rayK * 2 - 1);
      o += ray(PL, cy + sg * 42, RET, cy + sg * 20, k2, { w: 7 });
      o += ray(RET, cy + sg * 20, EXC + 235, cy + sg * 3, k2 >= 1 ? 1 : 0, { w: 5, o: 0.55, dash: '10 10' });
    });
    if (rayK >= 1) o += `<circle cx="${RET - 4}" cy="${cy}" r="26" fill="${M.ray}" opacity="0.55" filter="url(#soft)"/>` + pop(badge('ピントが あわない', { fill: C.ink, size: 34 }), t, st + 2.2, EXC + 30, cy + 142);
  } else {
    o += pop(lensSide(105, 46), t, st + 0.6, LXm, cy);
    tops.forEach(sg => {
      const k1 = clamp(rayK * 3), k2 = clamp(rayK * 3 - 1), k3 = clamp(rayK * 3 - 2);
      o += ray(OX + 20, cy, LXm, cy + sg * 62, k1, { w: 7 });
      o += ray(LXm, cy + sg * 62, PL, cy + sg * 42, k2, { w: 7 });
      o += ray(PL, cy + sg * 42, RET, cy, k3, { w: 7 });
      // レンズが なかったら（うすい線）
      o += ray(LXm, cy + sg * 62, PL + 40, cy + sg * 118, k2 >= 1 ? 1 : 0, { w: 4, o: 0.3, dash: '8 10' });
    });
    if (rayK >= 1) o += `<circle cx="${RET - 4}" cy="${cy}" r="11" fill="${M.ray}"/><circle cx="${RET - 4}" cy="${cy}" r="${20 + Math.sin(t * 6) * 4}" fill="none" stroke="${M.ray}" stroke-width="4" opacity="0.7"/>`;
    o += pop(badge('うちがわへ まげる', { fill: M.ray, size: 36 }), t, cue(2) + 0.6, LXm, cy + 150, { end: cue(4) - 0.1 });
  }
  // 見えかた
  if (viewK > 0) {
    const b = withLens ? 0 : 16;
    let v = blurDef('eb' + uid, b) + `<clipPath id="ev${uid}"><circle r="${VR}"/></clipPath><circle r="${VR}" fill="#fff"/><g clip-path="url(#ev${uid})"><g filter="url(#eb${uid})">${ladybug(1.5, t)}</g></g><circle r="${VR}" fill="none" stroke="${C.blueUi}" stroke-width="11"/>`;
    v += g(badge(withLens ? 'くっきり！' : 'ぼやける', { fill: withLens ? M.bug : C.muted, size: 40 }), { y: -VR - 26 });
    o += g(v, { x: VX, y: cy, o: viewK, s: lerp(0.9, 1, eo(viewK)) });
    o += `<path d="M ${EXC + R + 40} ${cy} L ${VX - VR - 40} ${cy}" stroke="${C.muted}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 18" opacity="${viewK}"/>`;
  }
  return o;
}
SCENES.push({
  id: 'focus',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const Y1 = 270, Y2 = 600;
    out += pop(badge('むしめがね なし', { fill: C.muted, size: 40 }), t, cue(0), 300, Y1);
    out += eyeRow(t, Y1, false, cue(0) + 0.2, { uid: 'a', rayK: prog(t, cue(0) + 1.2, 2.2), viewK: prog(t, frac(0, 0.72), 0.5) });
    out += pop(text(0, 0, 'ちかい！', { size: 40, w: 900, fill: C.red }), t, cue(0) + 0.9, 640, Y1 - 78);
    const st2 = cue(1) - 0.2;
    if (t > st2) {
      out += pop(badge('むしめがね あり', { fill: C.blueUi, size: 40 }), t, st2, 300, Y2);
      out += eyeRow(t, Y2, true, st2, { uid: 'b', rayK: prog(t, cue(2) + 0.2, 2.6), viewK: prog(t, cue(3) + 0.2, 0.5) });
      out += pop(badge('とつレンズ', { fill: M.lensD, size: 36 }), t, st2 + 0.9, 930, Y2 - 146);
    }
    out += pop(badge('ものを おおきく して いるのでは ない', { fill: C.ink, size: 40 }), t, cue(4) + 0.3, 610, 790);
    out += pop(badge('ちかくで みるのを たすける', { fill: C.accent, size: 44 }), t, frac(4, 0.5), 1370, 790);
    return out;
  },
});

// 6. めには、レンズの むこうに おおきな ものが あるように みえる
SCENES.push({
  id: 'virtual',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const Y = 470, OXv = 920, LXv = 1090, IX = 640, h = 46, H = 115, PX = 1440;
    const yl = H * (LXv - IX) / (PX - IX) - H;       // レンズを とおる たかさ（上がわ。マイナス）
    out += `<line x1="330" y1="${Y}" x2="1560" y2="${Y}" stroke="${C.line}" stroke-width="5" stroke-dasharray="6 14"/>`;
    // みえる かたち（うすい てんせん）
    const vk = prog(t, cue(0) + 2.6, 0.7);
    out += g(ladybug(H / 52, t), { x: IX, y: Y, o: 0.38 * vk }) + `<circle cx="${IX}" cy="${Y}" r="${H * 1.45}" fill="none" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="14 12" opacity="${vk}"/>`;
    out += pop(ladybug(h / 52, t), t, 0.3, OXv, Y);
    out += pop(lensSide(190, 70), t, 0.5, LXv, Y) + pop(eyeSide(105), t, 0.6, PX + 70, Y);
    const k1 = prog(t, cue(0) + 0.5, 0.8), k2 = prog(t, cue(0) + 1.2, 0.8), k3 = prog(t, cue(0) + 1.9, 0.9);
    [-1, 1].forEach(sg => {
      out += ray(OXv, Y + sg * h, LXv, Y - sg * yl, k1, { w: 7 }) + ray(LXv, Y - sg * yl, PX, Y, k2, { w: 7 });
      out += ray(LXv, Y - sg * yl, IX, Y + sg * H, k3, { w: 5, o: 0.75, dash: '12 12', col: C.blueUi });
    });
    out += pop(badge('ほんもの', { fill: M.bug, size: 36 }), t, 0.6, OXv - 20, Y + 150);
    out += pop(badge('めには こう みえる', { fill: C.blueUi, size: 44 }), t, cue(0) + 2.8, IX, Y - 240);
    out += pop(badge('レンズ', { fill: M.lensD, size: 36 }), t, 0.8, LXv, Y - 250);
    out += pop(text(0, 0, 'おおきい！', { size: 64, w: 900, fill: M.bug }), t, cue(0) + 3.4, IX - 40, Y + 250);
    return out;
  },
});

// 7. とおくを のぞくと、さかさまで ちいさい
const WIN = { x: 480, y: 150, w: 960, h: 560 };
function farBits(id) {
  // まどの そとの けしき
  return skyRect(id, 0, { x: WIN.x, y: WIN.y, w: WIN.w, h: WIN.h }) + cloud(WIN.x + 250, WIN.y + 130, 0.7) + cloud(WIN.x + 740, WIN.y + 190, 0.5) +
    `<path d="M ${WIN.x} ${WIN.y + 400} Q ${WIN.x + 480} ${WIN.y + 340} ${WIN.x + WIN.w} ${WIN.y + 410} L ${WIN.x + WIN.w} ${WIN.y + WIN.h} L ${WIN.x} ${WIN.y + WIN.h} Z" fill="#8fcf86"/>` +
    house(WIN.x + 420, WIN.y + 440, 1.7) + tree(WIN.x + 660, WIN.y + 440, 1.35);
}
SCENES.push({
  id: 'far',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${M.wall}"/><rect x="0" y="842" width="1920" height="238" fill="#e3d3b6"/>` + topBadge();
    // A まどの そとを のぞく
    const aO = 1 - prog(t, cue(3) - 0.6, 0.4);
    if (aO > 0) {
      let a = `<clipPath id="fw"><rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" rx="8"/></clipPath><g clip-path="url(#fw)">${farBits('fs1')}</g>`;
      a += `<rect x="${WIN.x - 14}" y="${WIN.y - 14}" width="${WIN.w + 28}" height="${WIN.h + 28}" rx="14" fill="none" stroke="#fff" stroke-width="28"/><rect x="${WIN.x - 28}" y="${WIN.y - 28}" width="${WIN.w + 56}" height="${WIN.h + 56}" rx="20" fill="none" stroke="#cdbb9a" stroke-width="6"/>`;
      a += `<rect x="${WIN.x - 50}" y="${WIN.y + WIN.h + 26}" width="${WIN.w + 100}" height="26" rx="10" fill="#fff" stroke="#cdbb9a" stroke-width="5"/>`;
      // むしめがね
      const mk = eio(prog(t, cue(0) + 0.6, 1.1)), lx = 950, ly = lerp(1300, 450, mk), R = 215;
      const rev = prog(t, cue(1) - 0.1, 0.5);
      const TX = WIN.x + 520, TY = WIN.y + 330, m = 0.46;
      let inner = `<rect x="${lx - R}" y="${ly - R}" width="${R * 2}" height="${R * 2}" fill="#bfe0f2"/>`;
      inner += `<g opacity="${rev}"><g transform="translate(${lx} ${ly}) scale(${-m}) translate(${-TX} ${-TY})"><rect x="${WIN.x - 900}" y="${WIN.y - 900}" width="2800" height="1100" fill="#3f93dc"/><rect x="${WIN.x - 900}" y="${WIN.y + 430}" width="2800" height="900" fill="#8fcf86"/>${farBits('fs2')}</g></g>`;
      inner += g(text(lx, ly + 6, '？', { size: 200, w: 900, fill: '#fff' }), { o: (1 - rev) * mk });
      a += lensView('fl', lx, ly, R, inner, { handle: 62, bg: '#bfe0f2' });
      a += pop(text(0, 0, 'さかさま！', { size: 64, w: 900, fill: C.red }), t, cue(1) + 0.5, 1690, 330, { end: cue(3) - 0.3 });
      a += pop(badge('しかも ちいさい', { fill: C.ink, size: 40 }), t, frac(1, 0.6), 1690, 430, { end: cue(3) - 0.3 });
      a += pop(badge('とおくの いえ', { fill: C.accent, size: 38 }), t, 0.5, 250, 260, { end: cue(3) - 0.3 });
      out += g(a, { o: aO });
      out += kidShow('K', t, 250, 835, { s: 0.85, start: cue(1) + 0.3, n: 0, end: cue(3) - 0.5, bubble: false });
      // 吹き出しの しっぽは カメレオンの あたまへ（あたまは 右がわ）
      out += talkBubble('K', 300, 560, 345, 688, 46);
    }
    // B しょうてんより とおいと さかさま
    const bO = Math.min(prog(t, cue(3) - 0.3, 0.5), 1 - prog(t, cue(4) - 0.6, 0.4));
    if (bO > 0) {
      const Y = 470, LXd = 1040, f = 180, OXd = 400, th = 190, di = (LXd - OXd) * f / (LXd - OXd - f), mg = di / (LXd - OXd), IXd = LXd + di;
      let b = card(1640, 640, { fill: '#fffdf7' });
      b = g(b, { x: 960, y: 450 });
      b += `<line x1="200" y1="${Y}" x2="1720" y2="${Y}" stroke="${C.line}" stroke-width="5" stroke-dasharray="6 14"/>`;
      b += tree(OXd, Y, th / 144);
      b += g(lensSide(210, 60), { x: LXd, y: Y });
      [-1, 1].forEach(sg => { b += `<circle cx="${LXd + sg * f}" cy="${Y}" r="13" fill="${C.ochre}"/>`; });
      b += text(LXd - f, Y + 50, 'しょうてん', { size: 32, w: 900, fill: C.ochre });
      const k1 = prog(t, cue(3) + 0.4, 1.0), k2 = prog(t, cue(3) + 1.4, 1.0);
      const top = [OXd, Y - th], img = [IXd, Y + th * mg];
      b += ray(top[0], top[1], LXd, Y - th, k1, { w: 7 }) + ray(LXd, Y - th, img[0], img[1], k2, { w: 7 });
      b += ray(top[0], top[1], LXd, lerp(top[1], img[1], (LXd - OXd) / (IXd - OXd)), k1, { w: 7, col: M.rayL }) + ray(LXd, lerp(top[1], img[1], (LXd - OXd) / (IXd - OXd)), img[0], img[1], k2, { w: 7, col: M.rayL });
      const ik = prog(t, cue(3) + 2.3, 0.5);
      b += g(tree(0, 0, th / 144), { x: IXd, y: Y, s: -mg * Math.max(back(ik), 0.001), o: ik });
      b += g(eyeSide(70), { x: 1600, y: Y });
      b += pop(badge('しょうてんより とおい', { fill: C.accent, size: 38 }), t, cue(3) + 0.2, OXd + 150, 200);
      b += pop(badge('さかさまに みえる', { fill: C.red, size: 42 }), t, cue(3) + 2.5, IXd + 60, Y + 190);
      b += pop(badge('レンズ', { fill: M.lensD, size: 34 }), t, cue(3) + 0.3, LXd, 190);
      out += g(b, { o: bO });
    }
    // C おなじ レンズでも みえかたが かわる
    const cO = prog(t, cue(4) - 0.3, 0.5);
    if (cO > 0) {
      let c = '';
      c += pop(card(760, 560), t, cue(4) - 0.2, 500, 430) + pop(card(760, 560), t, cue(4), 1420, 430);
      // ちかくの じ
      const paperL = `<rect x="240" y="270" width="520" height="330" rx="12" fill="#f7f3ea" stroke="${C.line}" stroke-width="5"/>` + [0, 1, 2, 3].map(j => text(500, 320 + j * 76, 'あいうえお かきくけこ', { size: 40, w: 700, fill: C.muted })).join('');
      const l1 = [500, 430];
      c += pop(g(paperL + lensView('cl1', l1[0], l1[1], 140, `<rect x="0" y="0" width="1920" height="1080" fill="#f7f3ea"/><g transform="translate(${l1[0]} ${l1[1]}) scale(2.4) translate(${-l1[0]} ${-l1[1] + 4})">${[0, 1, 2, 3].map(j => text(500, 320 + j * 76, 'あいうえお かきくけこ', { size: 40, w: 700, fill: C.ink })).join('')}</g>`, { handle: 48 }), { x: -500, y: -430 }), t, cue(4) + 0.1, 500, 400);
      c += pop(badge('ちかくの じ', { fill: C.blueUi, size: 38 }), t, cue(4) + 0.2, 500, 196) + pop(text(0, 0, 'おおきい', { size: 54, w: 900, fill: M.bug }), t, frac(4, 0.2), 500, 656);
      // とおくの けしき
      const l2 = [1420, 420], TX = WIN.x + 520, TY = WIN.y + 330;
      c += pop(g(lensView('cl2', l2[0], l2[1], 150, `<g transform="translate(${l2[0]} ${l2[1]}) scale(-0.4) translate(${-TX} ${-TY})"><rect x="${WIN.x - 900}" y="${WIN.y - 900}" width="2800" height="1100" fill="#3f93dc"/><rect x="${WIN.x - 900}" y="${WIN.y + 430}" width="2800" height="900" fill="#8fcf86"/>${farBits('fs3')}</g>`, { handle: 48, bg: '#bfe0f2' }), { x: -1420, y: -430 }), t, frac(4, 0.35), 1420, 400);
      c += pop(badge('とおくの けしき', { fill: C.accent, size: 38 }), t, frac(4, 0.35), 1420, 196) + pop(text(0, 0, 'さかさま', { size: 54, w: 900, fill: C.red }), t, frac(4, 0.5), 1420, 656);
      c += pop(badge('おなじ レンズでも みえかたが かわる', { fill: C.ink, size: 42, pad: 38 }), t, frac(4, 0.62), 960, 780);
      out += g(c, { o: cO });
    }
    return out;
  },
});

// 8. しょうてんには たいようの ひかりも あつまる
SCENES.push({
  id: 'sun',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fff6e0"/>` + topBadge();
    const CY = 480, LXs = 640, FX = 1060;
    out += pop(sunDisc(0, 0, 70, 0.15), t, 0.2, 190, 250);
    const r1 = prog(t, cue(0) + 0.2, 0.8), r2 = prog(t, cue(0) + 0.9, 0.8);
    [-150, -75, 0, 75, 150].forEach(dy => { out += ray(110, CY + dy, LXs, CY + dy, r1, { w: 10 }) + ray(LXs, CY + dy, FX, CY, r2, { w: 10 }); });
    out += pop(lensSide(215, 110), t, 0.3, LXs, CY);
    // かみ と けむり
    out += `<rect x="${FX - 6}" y="${CY - 170}" width="26" height="340" rx="6" fill="#6b5b4a"/>` + g(text(FX + 8, CY + 210, 'かみ', { size: 36, w: 900, fill: '#6b5b4a' }), { o: prog(t, 0.6, 0.4) });
    const hot = prog(t, cue(0) + 1.7, 0.6);
    out += `<circle cx="${FX}" cy="${CY}" r="${54 + Math.sin(t * 6) * 8}" fill="#ffb347" opacity="${0.75 * hot}" filter="url(#glow)"/><circle cx="${FX}" cy="${CY}" r="16" fill="#fff3c4" opacity="${hot}"/>`;
    const sm = prog(t, cue(1) + 0.2, 0.8);
    for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; out += `<path d="M ${FX + 30 + i * 16} ${CY - 30 - ph * 190} q 26 -22 0 -46 q -26 -24 0 -48" fill="none" stroke="#9a948a" stroke-width="9" stroke-linecap="round" opacity="${sm * (1 - ph) * 0.8}"/>`; }
    const fl = prog(t, frac(1, 0.55), 0.4), fw = 1 + Math.sin(t * 13) * 0.08;
    out += g(`<path d="M 0 -70 C 44 -24 40 20 0 34 C -40 20 -44 -24 0 -70 Z" fill="#ff7a2e"/><path d="M 0 -30 C 20 -8 18 14 0 22 C -18 14 -20 -8 0 -30 Z" fill="#ffd23a"/>`, { x: FX + 14, y: CY - 16, s: Math.max(back(fl), 0.001) * 1.2 * fw, o: fl });
    out += pop(badge('たいようの ひかりも あつまる', { fill: C.ochre, size: 44 }), t, cue(0) + 1.4, 860, 160);
    out += pop(text(0, 0, 'あつい！', { size: 60, w: 900, fill: C.red }), t, cue(0) + 2.0, FX + 170, CY + 110, { end: cue(1) + 0.3 });
    // まどぎわに おかない
    const cO = prog(t, cue(1) + 0.3, 0.5);
    if (cO > 0) {
      let c = card(560, 520);
      c += `<rect x="-200" y="-200" width="400" height="250" rx="10" fill="#bfe0f2" stroke="#fff" stroke-width="14"/><rect x="-214" y="-214" width="428" height="278" rx="14" fill="none" stroke="#cdbb9a" stroke-width="5"/>` + sunDisc(-110, -120, 34, 0.1, { glow: 0.5 });
      c += `<rect x="-230" y="62" width="460" height="22" rx="8" fill="#e9d9b8" stroke="#cdbb9a" stroke-width="4"/>` + g(magGlass(52, { handle: 20, glass: 0.5 }), { x: 10, y: 6 });
      c += g(cross(0, -40, 1.5), { o: prog(t, frac(1, 0.5), 0.25), s: lerp(1.3, 1, eo(prog(t, frac(1, 0.5), 0.3))) });
      c += text(0, 150, 'まどぎわに おかない', { size: 44, w: 900, fill: C.red }) + text(0, 206, '（火が でる ことが ある）', { size: 34, w: 700, fill: C.ink });
      out += g(c, { x: 1560, y: 470, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-440, 2, 'ちかくでも みえるように ひかりを まげるから', { size: 46, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ちかいほど おおきく みえる', M.petalD], ['ちかすぎると ぼやける', C.muted], ['レンズが ひかりを まげて たすける', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9, size: 34, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [g(magGlass(44, { handle: 45, glass: 0.9 }), {}) + text(0, 2, 'あ', { size: 50, w: 900 }), 'めの ちかくに もって、じに ちかづけたり はなしたり', C.ink],
        [g(magGlass(44, { handle: 45, glass: 0.7 }), {}) + g(house(0, 0, 0.42), { y: -22, s: -1 }), 'うでを のばして、とおくの いえを のぞく', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'たいようは ぜったいに のぞかない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, [350, 490, 630][i]);
      });
      b += pop(text(110, 0, 'さかさまかな？', { size: 40, w: 900, anchor: 'start', fill: C.ochre }), t, frac(2, 0.7), 1190, 492);
      b += pop(text(110, 0, 'つかったら ひきだしに しまう', { size: 44, w: 900, anchor: 'start', fill: C.red }), t, frac(3, 0.55), 230, 706);
      b += pop(`<g transform="scale(-1 1)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1690, 835, { s: 0.8 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「むしめがね」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
