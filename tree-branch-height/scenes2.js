// みのまわり図鑑 動画「きが おおきく なると、ひくい えだも たかく なるの？」の場面
// 絵は cue(k)（その場面の k 番目の行が始まる秒）に合わせて動く。

const TR = { bark: '#8a5a34', barkD: '#5f3c20', inner: '#b98a5a', wood: '#ecd09a', ringC: '#c9a25e', leaf: '#4f9a52', leafD: '#3a7d40', leafL: '#79b96a', dead: '#9a8468', sky: '#e3f2f8', grass: '#b9d48f', grassD: '#9cc070', soil: '#8b6b4a', camb: '#8ccf3f', panel: '#f3ead6' };
// 木の形（k: 0=去年、1=今年。大きくなっても、枝の付け根の高さ bh は変わらない）
const BH = 235;
const tgeo = (k, fat = 1) => { const H = lerp(480, 720, k), R = lerp(80, 150, k); return { H, R, w: lerp(30, 62, k) * fat, bl: lerp(120, 170, k), cyo: H - 1.47 * R }; };
const trunkHalf = (k, h, fat = 1) => { const q = tgeo(k, fat); return lerp(q.w / 2, q.w * 0.28, h / q.cyo); };
function treeFig(x, gy, k, { fat = 1, dead = 0, leafFall = 0, noBranch = false, sway = 0 } = {}) {
  const { H, R, w, bl, cyo } = tgeo(k, fat), cy = gy - cyo;
  let s = '';
  if (!noBranch) {
    const bx = x + bl, by = gy - BH - bl * 0.42 + sway;
    s += `<path d="M ${x} ${gy - BH} Q ${x + bl * 0.5} ${gy - BH - 10} ${bx} ${by}" fill="none" stroke="${mix(TR.bark, TR.dead, dead * 0.6)}" stroke-width="${lerp(12, 18, k)}" stroke-linecap="round"/>`;
    if (leafFall < 1) s += `<g opacity="${1 - leafFall}"><circle cx="${bx - 30}" cy="${by + 4}" r="${lerp(28, 36, k)}" fill="${mix(TR.leafD, TR.dead, dead)}"/><circle cx="${bx + 6}" cy="${by - 14}" r="${lerp(40, 52, k)}" fill="${mix(TR.leaf, '#b39a6e', dead)}"/></g>`;
  }
  s += `<path d="M ${x - w / 2} ${gy} L ${x - w * 0.28} ${cy} L ${x + w * 0.28} ${cy} L ${x + w / 2} ${gy} Z" fill="${TR.bark}"/>`;
  [[-0.75, 0.2, 0.8, TR.leafD], [0.75, 0.2, 0.8, TR.leafD], [0, 0.35, 0.85, TR.leaf], [0, -0.25, 1, TR.leaf], [-0.35, -0.75, 0.72, TR.leafL], [0.4, -0.7, 0.7, TR.leaf]].forEach(([dx, dy, r, c]) => { s += `<circle cx="${x + dx * R}" cy="${cy + dy * R}" r="${R * r}" fill="${c}"/>`; });
  return s;
}
const park = (gy, soil = false) => `<rect width="1920" height="1080" fill="${TR.sky}"/>` + cloud(300, 210, 1.0) + cloud(1560, 150, 0.8) +
  `<rect y="${gy - 14}" width="1920" height="${1094 - gy}" fill="${soil ? TR.soil : TR.grass}"/>` + (soil ? `<rect y="${gy - 14}" width="1920" height="26" fill="${TR.grassD}"/>` : `<rect y="${gy - 14}" width="1920" height="10" fill="${TR.grassD}"/>`);
const dot = (x, y, r = 15) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C.red}"/>`;
const dash = (x0, y0, x1, y1, col = C.red, w = 6) => `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="${w}" stroke-dasharray="18 12" stroke-linecap="round"/>`;
const arrowV = (x, y, len, up, col) => `<g transform="translate(${x} ${y}) scale(1 ${up ? -1 : 1})"><path d="M 0 0 L 0 ${len} M -22 ${len - 26} L 0 ${len} L 22 ${len - 26}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const arrowH = (x, y, len, right, col) => `<g transform="translate(${x} ${y}) rotate(${right ? -90 : 90})"><path d="M 0 0 L 0 ${len} M -20 ${len - 24} L 0 ${len} L 20 ${len - 24}" fill="none" stroke="${col}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const glow = (x, y, t, r = 13) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#ffd23a" opacity="${0.3 + 0.15 * Math.sin(t * 6)}"/><circle cx="${x}" cy="${y}" r="${r + Math.sin(t * 6) * 2}" fill="#ffd23a" stroke="#fff" stroke-width="4"/>`;
// 幹の輪切り
function discFig(cx, cy, R, { rings = [], hi = 0, t = 0 } = {}) {
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${TR.barkD}"/><circle cx="${cx}" cy="${cy}" r="${R - 14}" fill="${TR.inner}"/><circle cx="${cx}" cy="${cy}" r="${R - 24}" fill="${TR.camb}"/><circle cx="${cx}" cy="${cy}" r="${R - 31}" fill="${TR.wood}"/>`;
  rings.forEach(r => { if (r < R - 36) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${TR.ringC}" stroke-width="5"/>`; });
  s += `<circle cx="${cx}" cy="${cy}" r="14" fill="${TR.ringC}"/>`;
  if (hi > 0) s += `<circle cx="${cx}" cy="${cy}" r="${R - 27.5}" fill="none" stroke="#e6ff6a" stroke-width="${7 + hi * 7}" opacity="${hi * (0.65 + 0.35 * Math.sin(t * 7))}"/>`;
  return s;
}

// 1. つかみ：木は高くなったのに、枝は？
SCENES.push({
  id: 'hook',
  draw(t) {
    const GY = 820, X = 860;
    let out = park(GY);
    const tm = lerp(cue(1), cueE(1), 0.52);
    const k = t < cue(1) - 0.4 ? lerp(-0.4, 0, eio(prog(t, cue(0) + 1.0, 2.6))) : eio(prog(t, tm, 1.6));
    out += treeFig(X, GY, k);
    const q = tgeo(k);
    // きょねん／ことし
    out += pop(badge('きょねん', { fill: C.blueUi, size: 50, pad: 40 }), t, cue(1) - 0.1, 1520, 250, { end: tm });
    out += pop(badge('ことし', { fill: C.redUi, size: 50, pad: 40 }), t, tm + 0.3, 1520, 250);
    // 枝の付け根の しるし
    const mO = prog(t, cue(1) + 0.4, 0.4);
    const ks = lerp(0.5, 0.56, eio(prog(t, tm, 1.6)));
    out += kidShow('S', t, 1200, GY, { s: ks, start: cue(1) - 0.3, n: 0, side: 'right' });
    if (mO > 0) out += g(dash(X, GY - BH, 1290, GY - BH) + dot(X, GY - BH), { o: mO });
    out += pop(badge('あたまの すぐ うえ', { fill: C.ink, size: 38 }), t, cue(1) + 1.2, 1500, GY - BH - 60, { end: tm });
    out += pop(badge('おでこと おなじ', { fill: C.ink, size: 38 }), t, tm + 1.8, 1500, GY - BH - 60, { end: cue(2) - 0.2 });
    // てっぺんは 高くなった
    const aO = prog(t, tm + 1.0, 0.4);
    if (aO > 0) out += g(dash(X - 330, GY - 480, X - 60, GY - 480, C.blueUi) + arrowV(X - 300, GY - 480, 210, true, C.blueUi) + g(badge('てっぺんは たかく', { fill: C.blueUi, size: 36 }), { x: X - 400, y: GY - 590 }), { o: aO });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.accent}">き</tspan>が おおきく なると、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ひくい <tspan fill="${C.redUi}">えだ</tspan>も たかく なるの？</text>`, { x: 960, y: 610, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(treeFig(0, 0, 0.3), { s: 0.26 }) + dot(0, -BH * 0.26, 9), t, t0 + 1.8, 960, 880);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'えだは どう なると 思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'きと いっしょに、うえへ あがる'], ['②', 'だんだん したへ さがる'], ['③', 'たかさは、ほとんど かわらない']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.62)">${sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1600, y: 210, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 長さを足すのは、先っぽ
SCENES.push({
  id: 'tip',
  draw(t) {
    const D = sceneDur(NOW.i), GY = 600, X = 600, SC = 0.62;
    let out = park(GY, true) + topBadge();
    const k = lerp(0.1, 0.9, prog(t, cue(0) + 0.8, D - 2.5)), q = tgeo(k), rk = 0.55 + 0.45 * k;
    // 根
    const roots = [[-200, 150], [30, 215], [215, 135]];
    roots.forEach(([dx, dy]) => { out += `<path d="M ${X} ${GY - 6} Q ${X + dx * rk * 0.3} ${GY + dy * rk * 0.75} ${X + dx * rk} ${GY + dy * rk}" fill="none" stroke="${TR.barkD}" stroke-width="13" stroke-linecap="round"/>`; });
    out += g(treeFig(0, 0, k), { x: X, y: GY, s: SC });
    // 先っぽの しるし
    const gO = prog(t, cue(0) + 1.2, 0.5);
    if (gO > 0) {
      let gl = glow(X, GY - q.H * SC, t) + glow(X - 1.2 * q.R * SC, GY - (q.cyo - 0.2 * q.R) * SC - 0.75 * q.R * SC, t + 1) + glow(X + 1.2 * q.R * SC, GY - (q.cyo - 0.2 * q.R) * SC - 0.75 * q.R * SC, t + 2) +
        glow(X + (q.bl + 44) * SC, GY - (BH + q.bl * 0.42 + 40) * SC, t + 3);
      roots.forEach(([dx, dy], i) => { gl += glow(X + dx * rk, GY + dy * rk, t + i, 11); });
      out += g(gl, { o: gO });
    }
    out += pop(badge('えだの さきっぽ', { fill: C.accent, size: 40 }), t, cue(0) + 1.6, 250, 250);
    out += pop(badge('ねの さきっぽ', { fill: C.ochre, size: 40 }), t, cue(0) + 2.8, 240, 700);
    out += pop(badge('さきっぽで のびる', { fill: C.redUi, size: 48, pad: 40 }), t, cue(0) + 3.6, 800, 110, { end: cue(2) + 1.8 });
    // 先っぽを 大きくして見る
    const iO = prog(t, cue(1) - 0.3, 0.5), CX = 1400, CY = 440, IR = 235;
    if (iO > 0) {
      const n = lerp(3, 7, prog(t, cue(1) + 0.4, cueE(2) - cue(1) - 1.0)), base = CY + 205;
      let c = `<circle cx="${CX}" cy="${CY}" r="${IR}" fill="#eef6e4"/>`;
      for (let i = 0; i < Math.ceil(n); i++) {
        const o = clamp(n - i), nw = i >= n - 2;
        for (let j = -1; j <= 1; j++) c += `<rect x="${CX + j * 60 - 27}" y="${base - (i + 1) * 46 + 3}" width="54" height="40" rx="11" fill="${nw ? '#ffe27a' : '#c5e6a6'}" stroke="${nw ? '#d9a520' : TR.leafD}" stroke-width="4" opacity="${o}"/>`;
      }
      const yT = base - n * 46;
      c += `<path d="M ${CX - 92} ${yT} Q ${CX - 92} ${yT - 86} ${CX} ${yT - 96} Q ${CX + 92} ${yT - 86} ${CX + 92} ${yT} Z" fill="${TR.leafL}" stroke="${TR.leafD}" stroke-width="5"/>`;
      c += glow(CX, yT - 44, t, 15);
      out += g(dash(X + 20, GY - q.H * SC, CX - IR + 6, CY - 60, C.ochre, 5), { o: iO });
      out += g(`<clipPath id="tipc"><circle cx="${CX}" cy="${CY}" r="${IR}"/></clipPath><g clip-path="url(#tipc)">${c}</g><circle cx="${CX}" cy="${CY}" r="${IR}" fill="none" stroke="${C.ochre}" stroke-width="10"/>`, { o: iO });
      out += pop(badge('あたらしい さいぼう', { fill: C.ochre, size: 40 }), t, cue(1) + 1.4, CX, CY + IR + 60);
      out += pop(badge('せいちょうてん', { fill: C.accent, size: 56, pad: 48 }), t, cue(2) + 2.2, CX, 110);
    }
    return out;
  },
});

// 4. 幹に打った釘は、上がらない
SCENES.push({
  id: 'nail',
  draw(t) {
    const GY = 820, X = 760, NH = 130;
    let out = park(GY) + topBadge();
    const k = lerp(0.1, 1, eio(prog(t, cue(1) + 0.3, 3.6)));
    const wrap = prog(t, cue(5) + 0.6, 4.0), fat = 1 + 0.22 * eio(wrap);
    // 釘（幹のうしろに描く。幹が太ると かくれていく）
    const nO = prog(t, cue(0) + 1.8, 0.15), sx0 = X - trunkHalf(0.1, NH), sx = X - trunkHalf(k, NH, fat);
    const nx = sx0 - 40 * (1 - eo(prog(t, cue(0) + 1.8, 0.2))) ;
    if (nO > 0) out += g(`<rect x="${nx - 52}" y="${GY - NH - 7}" width="80" height="14" rx="4" fill="#8c9096"/><rect x="${nx - 64}" y="${GY - NH - 24}" width="14" height="48" rx="5" fill="#6d7178"/>`, { o: nO });
    out += treeFig(X, GY, k, { fat });
    if (wrap > 0) out += `<ellipse cx="${sx + 4}" cy="${GY - NH}" rx="${6 + 62 * eio(wrap)}" ry="${10 + 32 * eio(wrap)}" fill="${TR.bark}"/><path d="M ${sx - 24 - 30 * eio(wrap)} ${GY - NH} q 14 -8 28 0" fill="none" stroke="${TR.barkD}" stroke-width="4" opacity="${eio(wrap)}"/>`;
    // 釘の高さ
    const lO = prog(t, cue(0) + 2.4, 0.4);
    if (lO > 0) out += g(dash(250, GY - NH, sx0 - 76, GY - NH) + g(badge('くぎの たかさ', { fill: C.redUi, size: 36 }), { x: 300, y: GY - NH - 52 }), { o: lO });
    out += pop(`<path d="M 0 -34 L 38 30 L -38 30 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 10, '!', { size: 40, w: 900 }) + text(56, 4, 'ほんものの きには うたないでね', { size: 34, w: 900, anchor: 'start', fill: C.red }), t, cue(0) + 2.2, 1200, 60);
    out += pop(badge('くぎは あがらない', { fill: C.redUi, size: 50, pad: 40 }), t, cue(1) + 2.8, 1330, 230, { end: cue(2) - 0.2 });
    // 下から 押し上げるのでは ない
    const pO = win(t, cue(2) + 1.0, cue(3) - 0.2, 0.3);
    if (pO > 0) out += g(arrowV(X - 130, GY - 20, 170, true, C.muted) + arrowV(X + 130, GY - 20, 170, true, C.muted) + g(cross(X - 130, GY - 110, 0.5) + cross(X + 130, GY - 110, 0.5), { o: prog(t, cue(2) + 2.6, 0.3) }) +
      g(badge('したから おしあげて のびるのでは ない', { fill: C.ink, size: 40 }), { x: 1440, y: 330 }), { o: pO });
    // 枝の付け根も 同じ高さ
    const bO = prog(t, cue(3) + 0.8, 0.4);
    if (bO > 0) out += g(dash(X, GY - BH, 1480, GY - BH) + dot(X, GY - BH) + g(badge('えだの つけねも おなじ たかさ', { fill: C.redUi, size: 38 }), { x: 1190, y: GY - BH + 50 }), { o: bO * (1 - prog(t, cue(5) - 0.2, 0.4) * 0.0) });
    out += kidShow('B', t, 1640, GY, { s: 0.52, start: cue(3) + 1.6, n: 0, side: 'left' });
    out += pop(badge('きが くぎを つつみこむ', { fill: C.accent, size: 50, pad: 40 }), t, cue(5) + 2.4, 1330, 230);
    return out;
  },
});

// 5. 太さを足すのは、樹皮のすぐ下の「形成層」
SCENES.push({
  id: 'cambium',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${TR.panel}"/>` + topBadge();
    const sh = eio(prog(t, cue(3) - 0.4, 0.8)), CX = lerp(960, 620, sh), CY = 470;
    const gr = eio(prog(t, cue(2) + 1.6, cueE(2) - cue(2) - 1.4)), R = lerp(205, 275, gr);
    const hi = win(t, cue(1) + 1.6, cue(3) - 0.3, 0.4);
    out += pop(text(0, 0, 'みきは どこで ふとく なる？', { size: 60, w: 900 }), t, cue(0) + 0.3, 960, 150, { end: cue(1) - 0.2 });
    out += g(discFig(0, 0, R, { rings: [58, 98, 136, 170, 204, 238], hi, t }), { x: CX, y: CY, o: prog(t, 0.3, 0.4) });
    out += pop(badge('みきの わぎり', { fill: C.ink, size: 36 }), t, cue(0) + 1.2, CX, CY + R + 54, { end: cue(2) + 1.0 });
    // 名前
    const lab = (str, col, ang, rr, lx, ly, st) => {
      const o = win(t, st, cue(3) - 0.5, 0.3); if (o <= 0) return '';
      const a = ang * Math.PI / 180, px = CX + Math.cos(a) * rr, py = CY + Math.sin(a) * rr;
      return g(`<line x1="${lx}" y1="${ly}" x2="${px}" y2="${py}" stroke="${C.ink}" stroke-width="5"/><circle cx="${px}" cy="${py}" r="8" fill="${C.ink}"/>` + g(badge(str, { fill: col, size: 42 }), { x: lx, y: ly }), { o });
    };
    out += lab('じゅひ（きの かわ）', TR.barkD, 205, R - 7, CX - 520, CY - 190, cue(1) + 0.3);
    out += lab('けいせいそう', '#4f8a1c', 160, R - 27, CX - 540, CY + 60, cue(1) + 1.8);
    // 内がわにも 外がわにも 新しい層
    const aO = win(t, cue(2) + 0.6, cue(3) - 0.5, 0.3);
    if (aO > 0) {
      let a = '';
      [-35, 40, 115].forEach(d => { const r0 = R - 27, c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180), p = 10 + 8 * Math.sin(t * 5);
        a += `<g transform="translate(${CX + c * r0} ${CY + s * r0}) rotate(${d})"><path d="M ${14 + p} -16 L ${40 + p} 0 L ${14 + p} 16 Z" fill="${C.redUi}"/><path d="M ${-14 - p} -16 L ${-40 - p} 0 L ${-14 - p} 16 Z" fill="${C.blueUi}"/></g>`; });
      out += g(a, { o: aO });
    }
    out += pop(badge('うちがわにも そとがわにも あたらしい そう', { fill: C.accent, size: 42 }), t, cue(2) + 1.2, 1060, 110, { end: cue(3) - 0.3 });
    out += pop(badge('ねんねん ふとく なる', { fill: C.redUi, size: 42 }), t, cue(2) + 5.0, 1500, 480, { end: cue(3) - 0.3 });
    // 上にのびるのは先っぽ、横に太るのは樹皮の下
    const rO = prog(t, cue(3) + 0.3, 0.5);
    if (rO > 0) {
      const TX = 1440, TG = 730, SC = 0.6, q = tgeo(0.8);
      let r = g(treeFig(0, 0, 0.8), { x: TX, y: TG, s: SC });
      r += g(glow(TX, TG - q.H * SC, t) + arrowV(TX, TG - q.H * SC - 14, 80, true, C.redUi), { o: prog(t, cue(3) + 0.8, 0.4) });
      r += pop(badge('うえに のびる ＝ さきっぽ', { fill: C.redUi, size: 38 }), t, cue(3) + 1.0, TX, TG - q.H * SC - 140);
      const ho = prog(t, cue(3) + 3.6, 0.4);
      r += g(arrowH(TX - 26, TG - 80, 70, false, C.blueUi) + arrowH(TX + 26, TG - 80, 70, true, C.blueUi), { o: ho });
      r += pop(badge('よこに ふとる ＝ かわの した', { fill: C.blueUi, size: 38 }), t, cue(3) + 3.8, TX, TG + 60);
      out += g(r, { o: rO });
    }
    return out;
  },
});

// 6. 太った跡が、年輪になる
SCENES.push({
  id: 'ring',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${TR.panel}"/>` + topBadge();
    const CX = 660, CY = 470;
    const a0 = cue(0) + 0.6, a1 = Math.min(cue(0) + 3.2, cueE(0) - 2.2), w0 = a1 + 0.5;
    const y1 = eio(prog(t, a0, a1 - a0)), y2 = eio(prog(t, cue(1) + 0.3, 1.0)), y3 = eio(prog(t, cue(1) + 1.9, 1.0));
    const R = 175 + 34 * (y1 + y2 + y3);
    const rings = [50, 84, 118, 144];
    if (t > w0) rings.push(175 + 34 - 31); if (t > cue(1) + 1.6) rings.push(175 + 68 - 31); 
    const work = (t > a0 && t < a1) || (t > cue(1) + 0.3 && t < cue(1) + 1.3) || (t > cue(1) + 1.9 && t < cue(1) + 2.9);
    out += discFig(CX, CY, R, { rings, hi: work ? 1 : 0, t });
    // きせつ
    const summer = t < w0 || (t > cue(1) + 0.2 && t < cue(1) + 1.4) || (t > cue(1) + 1.8 && t < cue(1) + 3.0);
    const sun = `<circle r="46" fill="#ffc93a"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(d => `<line x1="0" y1="-62" x2="0" y2="-84" stroke="#ffc93a" stroke-width="12" stroke-linecap="round" transform="rotate(${d + t * 20})"/>`).join('');
    const snow = [0, 60, 120].map(d => `<line x1="0" y1="-62" x2="0" y2="62" stroke="#6fb2d8" stroke-width="12" stroke-linecap="round" transform="rotate(${d})"/>`).join('') + `<circle r="14" fill="#6fb2d8"/>`;
    const so = prog(t, cue(0) + 0.2, 0.4);
    out += g(card(740, 250) + g(summer ? sun : snow, { x: -250, y: 0 }) + text(-130, -42, summer ? 'はる〜なつの おわり' : 'ふゆ', { size: 42, w: 900, anchor: 'start' }) + text(-130, 36, summer ? 'はたらく' : 'やすむ', { size: 58, w: 900, anchor: 'start', fill: summer ? C.redUi : C.blueUi }), { x: 1400, y: 400, o: so });
    out += pop(badge('けいせいそう', { fill: '#4f8a1c', size: 40 }), t, cue(0) + 0.5, CX, 130, { end: cue(1) + 0.4 });
    out += pop(badge('ねんりん', { fill: C.ochre, size: 60, pad: 50 }), t, cue(1) + 1.2, 1380, 660);
    return out;
  },
});

// 7. 下の枝は、日かげで枯れていく
SCENES.push({
  id: 'shade',
  draw(t) {
    const GY = 820, X = 900, K = 1.15, q = tgeo(K);
    let out = park(GY) + topBadge();
    const dead = eio(prog(t, cue(1) + 2.6, 2.4)), fall = prog(t, cue(1) + 4.6, 1.6), cut = t > cue(3) + 1.2;
    // 太陽と かげ
    const sO = prog(t, cue(1) - 0.2, 0.6);
    out += sunDisc(1640, 190, 70, 0);
    const cb = GY - q.cyo + 1.2 * q.R;
    out += `<path d="M ${X - 1.5 * q.R} ${cb - 60} L ${X + 1.5 * q.R} ${cb - 60} L ${X + 1.5 * q.R - 200} ${GY - 14} L ${X - 1.5 * q.R - 200} ${GY - 14} Z" fill="#20303a" opacity="${0.16 * sO}"/>`;
    for (let i = 0; i < 4; i++) { const a = prog(t, cue(1) + i * 0.15, 0.5); out += `<line x1="${1560 - i * 8}" y1="${230 + i * 34}" x2="${lerp(1560, X + q.R * (1.35 - i * 0.12), a)}" y2="${lerp(230 + i * 34, GY - q.cyo - q.R * 0.5 + i * 70, a)}" stroke="#ffc93a" stroke-width="9" stroke-linecap="round" opacity="${0.8 * sO}"/>`; }
    out += treeFig(X, GY, K, { dead, leafFall: fall, noBranch: cut });
    // 落ちる葉
    if (fall > 0 && fall < 1) for (let i = 0; i < 5; i++) { const f = clamp(fall * 1.4 - i * 0.08); out += `<ellipse cx="${X + q.bl - 40 + i * 22 + Math.sin(f * 8 + i) * 16}" cy="${lerp(GY - BH - 70, GY - 20, f * f)}" rx="15" ry="9" fill="#b39a6e" transform="rotate(${f * 300 + i * 40} ${X + q.bl - 40 + i * 22} ${lerp(GY - BH - 70, GY - 20, f * f)})"/>`; }
    if (cut) out += `<circle cx="${X + trunkHalf(K, BH) - 4}" cy="${GY - BH}" r="13" fill="${TR.wood}" stroke="${TR.barkD}" stroke-width="4"/>`;
    else out += g(dot(X, GY - BH), { o: 1 - prog(t, cue(3) + 0.9, 0.3) });
    out += pop(badge('ひくい えだ', { fill: C.ink, size: 38 }), t, cue(0) + 0.8, X + 400, GY - BH - 40, { end: cue(1) - 0.2 });
    out += pop(badge('ひが あたらない', { fill: C.blueUi, size: 44 }), t, cue(1) + 1.4, 330, 420, { end: cue(3) - 0.2 });
    out += pop(badge('やがて かれる', { fill: C.ochre, size: 44 }), t, cue(1) + 4.2, 330, 510, { end: cue(3) - 0.2 });
    out += kidShow('S', t, 1500, GY, { s: 0.5, start: cue(1) + 0.6, n: 0, side: 'left' });
    // 切り口は 樹皮におおわれる
    const iO = prog(t, cue(3) + 1.8, 0.5), CX = 360, CY = 480, IR = 205;
    if (iO > 0) {
      const cl = eio(prog(t, cue(3) + 4.4, Math.max(2, cueE(3) - cue(3) - 5.4)));
      let c = `<rect x="${CX - IR}" y="${CY - IR}" width="${IR * 2}" height="${IR * 2}" fill="${TR.bark}"/>`;
      for (let i = 0; i < 7; i++) c += `<path d="M ${CX - 180 + i * 60} ${CY - IR} q ${i % 2 ? 14 : -14} ${IR} 0 ${IR * 2}" fill="none" stroke="${TR.barkD}" stroke-width="5" opacity="0.5"/>`;
      c += `<circle cx="${CX}" cy="${CY}" r="96" fill="#a06c40" stroke="${TR.barkD}" stroke-width="6"/>`;
      const wr = lerp(78, 14, cl);
      c += `<circle cx="${CX}" cy="${CY}" r="${wr}" fill="${TR.wood}"/>` + (wr > 50 ? `<circle cx="${CX}" cy="${CY}" r="${wr - 28}" fill="none" stroke="${TR.ringC}" stroke-width="4"/>` : '') + (wr > 26 ? `<circle cx="${CX}" cy="${CY}" r="8" fill="${TR.ringC}"/>` : '');
      [0, 90, 180, 270].forEach(d => { c += `<g transform="translate(${CX} ${CY}) rotate(${d + 45})" opacity="${win(t, cue(3) + 4.2, cueE(3), 0.3)}"><path d="M 0 ${-wr - 46} L 0 ${-wr - 12} M -11 ${-wr - 26} L 0 ${-wr - 12} L 11 ${-wr - 26}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`; });
      out += g(dash(CX + IR - 10, CY + 80, X + trunkHalf(K, BH) - 20, GY - BH, C.ochre, 5) + `<clipPath id="cutc"><circle cx="${CX}" cy="${CY}" r="${IR}"/></clipPath><g clip-path="url(#cutc)">${c}</g><circle cx="${CX}" cy="${CY}" r="${IR}" fill="none" stroke="${C.ochre}" stroke-width="10"/>`, { o: iO });
      out += pop(badge('きりくち', { fill: C.ink, size: 38 }), t, cue(3) + 2.4, CX, CY - IR - 44, { end: cue(3) + 6 });
      out += pop(badge('1〜2ねんで じゅひに おおわれる', { fill: C.accent, size: 40 }), t, cue(3) + 6.2, CX + 40, CY + IR + 56);
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-440, 2, 'えだの たかさは、ほとんど かわらない', { size: 54, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['のびるのは さきっぽ', C.redUi], ['ふとるのは かわの した', C.blueUi], ['つけねは そのまま', C.accent]], t, 960, 660, { start: 2.4, step: 0.8 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 330, 190);
      // 同じ場所からとった 2まいの写真
      const photo = (id, px, k, label, st) => {
        const W = 400, Hh = 500, gy = 200, sc = 0.52, q = tgeo(k);
        let p = `<rect x="${-W / 2}" y="${-Hh / 2}" width="${W}" height="${Hh}" fill="${TR.sky}"/>`;
        for (let i = 0; i < 6; i++) p += `<rect x="${-W / 2}" y="${gy - 60 - i * 62}" width="${W}" height="54" fill="${i % 2 ? '#e8d7b4' : '#dcc79d'}"/><line x1="${-W / 2}" y1="${gy - 60 - i * 62}" x2="${W / 2}" y2="${gy - 60 - i * 62}" stroke="#b79f73" stroke-width="3"/>`;
        p += `<rect x="${-W / 2}" y="${gy - 6}" width="${W}" height="${Hh / 2 - gy + 6}" fill="${TR.grass}"/>`;
        p += g(treeFig(0, 0, k, { sway: cue(3) < 1e8 && t > cue(3) ? Math.sin(t * 3) * 14 * win(t, cue(3), cueE(3) + 0.5, 0.4) : 0 }), { x: -30, y: gy, s: sc });
        const dy = gy - BH * sc, ty = gy - q.H * sc;
        p += g(dash(-W / 2, dy, W / 2, dy, C.red, 5), { o: prog(t, cue(2) + 2.0, 0.4) }) + g(dot(-30, dy, 11), { o: prog(t, cue(2) + 1.6, 0.3) });
        p += g(dash(-W / 2, ty, W / 2, ty, C.blueUi, 5) + `<path d="M -30 ${ty} l -14 -22 l 28 0 Z" fill="${C.blueUi}"/>`, { o: prog(t, cue(2) + 4.2, 0.4) });
        const pr = win(t, cue(3) + 2.6, cueE(3) + 0.6, 0.3);
        if (pr > 0) p += `<circle cx="-30" cy="${dy}" r="${26 + Math.sin(t * 6) * 5}" fill="none" stroke="${C.red}" stroke-width="6" opacity="${pr}"/>`;
        return pop(`<rect x="${-W / 2 - 12}" y="${-Hh / 2 - 12}" width="${W + 24}" height="${Hh + 24}" rx="10" fill="#fff" filter="url(#shadow)"/><clipPath id="${id}"><rect x="${-W / 2}" y="${-Hh / 2}" width="${W}" height="${Hh}"/></clipPath><g clip-path="url(#${id})">${p}</g>` + g(badge(label, { fill: k ? C.redUi : C.blueUi, size: 36 }), { x: 0, y: -Hh / 2 - 12 }), t, st, px, 520);
      };
      b += photo('ph0', 300, 0, 'まえ', cue(1) + 0.8) + photo('ph1', 780, 1, 'いま', cue(1) + 1.4);
      b += pop(badge('つけねは おなじ', { fill: C.red, size: 34 }), t, cue(2) + 2.6, 540, 566);
      b += pop(badge('てっぺんは ちがう', { fill: C.blueUi, size: 30 }), t, cue(2) + 4.8, 520, 312);
      const items = [
        [`<rect x="-44" y="-30" width="88" height="64" rx="12" fill="${C.blueUi}"/><rect x="-18" y="-44" width="36" height="18" rx="5" fill="${C.blueUi}"/><circle cy="2" r="19" fill="#fff"/>`, 'おなじ ばしょから とった しゃしん', C.ink, cue(1) + 0.6],
        [`<rect x="-44" y="-36" width="88" height="20" fill="#dcc79d" stroke="#b79f73" stroke-width="3"/><rect x="-44" y="-10" width="88" height="20" fill="#e8d7b4" stroke="#b79f73" stroke-width="3"/><rect x="-44" y="16" width="88" height="20" fill="#dcc79d" stroke="#b79f73" stroke-width="3"/>`, 'うしろの へいを めもりに', C.ink, cue(2) + 0.4],
        [dot(0, 0, 22), 'めじるしは えだの つけね', C.ink, cue(3) + 2.4],
        [`<circle r="42" fill="${TR.bark}"/><circle r="27" fill="#a06c40" stroke="${TR.barkD}" stroke-width="4"/><circle r="10" fill="${TR.wood}"/>`, 'えだを きった あとを さがそう', C.ink, cue(4) + 0.6],
        [`<path d="M 0 -44 L 50 40 L -50 40 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 50, w: 900 }), 'くぎや きずは ×。みるだけ', C.red, cue(5) + 0.3],
      ];
      items.forEach(([ic, s, col, st], i) => { b += pop(ic + text(76, 2, s, { size: 40, w: 900, anchor: 'start', fill: col }), t, st, 1130, 300 + i * 108); });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 1.8, 1740, 190, { s: 0.55 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 9. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「き」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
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
