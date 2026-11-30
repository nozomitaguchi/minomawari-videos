
// みのまわり図鑑 動画「おもちは、やくと どうして ふくらむの？」（おもち）
// 出どころ：everyday-trivia trivia/rice-mochi-puff.md（絵の見本：assets/figures-mochi.js、メモ：ideas/notes/mochi-puff.md）
// 色の約束：おもち＝しろ、やけた かわ＝うすい ちゃいろ、みず＝あおい丸、すいじょうき（見えない気体）＝みずいろの小さな輪、ねつ＝オレンジの ゆらゆら、でんぷん＝むらさきの えだ。

// ---------- 道具 ----------
const MP = {
  mochi: '#fffdf8', top: '#f6efdf', side: '#e9dfca', crust: '#e8cf9a', crustDk: '#d2ad6c', burnt: '#b0835a',
  vapor: '#4fa3d4', vaporBg: '#e3f1f9', drop: '#2f7fd0', heat: '#f08a2e', heatDk: '#d9641a', starch: '#8f7fd0', starchDk: '#6a59b8',
  wood: '#c79a68', woodDk: '#8a6442', wall: '#fbf1de', floor: '#e6d6ba', counter: '#d9c7a8', counterDk: '#c4b08c', steel: '#5d676d', body: '#ece5d6',
};
const rad = a => a * Math.PI / 180;
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// 指し線なしのラベル
const note = (x, y, str, o = 1, { col = C.ink, size = 40 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${-w / 2}" y="${-size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(0, 2, str, { size, w: 900, fill: col }), { x, y, o, s: lerp(0.9, 1, eo(o)) });
};
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const big = (x, y, str, size, fill, { o = 1, r = 0, s = 1, stroke = '#fff', sw = 16 } = {}) => g(text(0, 0, str, { size, w: 900, fill, extra: `stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` }), { x, y, o, r, s });
// すいじょうき（見えない気体）＝ 小さな輪
const vring = (x, y, r = 10, o = 1, col = MP.vapor) => o <= 0 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff" fill-opacity="0.55" stroke="${col}" stroke-width="${Math.max(3, r * 0.34)}" opacity="${o.toFixed(2)}"/>`;
// みずの つぶ ＝ あおい丸
const drop = (x, y, r = 10, o = 1, col = MP.drop) => o <= 0 ? '' : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${col}" opacity="${o.toFixed(2)}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${r * 0.3}" fill="#fff" opacity="${(0.7 * o).toFixed(2)}"/>`;
// ねつ（下からの オレンジの ゆらゆら）。(x, y) は いちばん下の まん中
function heatWaves(x, y, w, t, { n = 5, h = 54, o = 1, sw = 8 } = {}) {
  if (o <= 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const xx = x - w / 2 + (i + 0.5) * (w / n), ph = t * 5 + i * 1.3;
    let d = '';
    for (let j = 0; j <= 8; j++) d += `${j ? 'L' : 'M'} ${(xx + Math.sin(ph - j * 0.9) * 9).toFixed(1)} ${(y - h * j / 8).toFixed(1)} `;
    s += `<path d="${d}" fill="none" stroke="${MP.heat}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<g opacity="${o}">${s}</g>`;
}
// やきあみ。(x, y) は あみの まん中
const grillRack = (x, y, w) => {
  let s = `<line x1="${x - w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y}" stroke="${MP.steel}" stroke-width="9" stroke-linecap="round"/>`;
  const n = Math.round(w / 44);
  for (let i = 0; i <= n; i++) { const xx = x - w / 2 + 6 + (w - 12) * i / n; s += `<line x1="${xx}" y1="${y - 6}" x2="${xx}" y2="${y + 10}" stroke="${MP.steel}" stroke-width="5" stroke-linecap="round"/>`; }
  return s;
};
// きりもち（少し上から見た箱）。(x, y) は 前の面の 下の まん中
function mochiBlock(x, y, w, h, { dx = w * 0.16, dy = w * 0.1, slit = false, front = MP.mochi, topc = MP.top, side = MP.side, sw = 6 } = {}) {
  const l = x - w / 2, r = x + w / 2, t = y - h;
  let s = `<path d="M ${l} ${t} L ${l + dx} ${t - dy} H ${r + dx} L ${r} ${t} Z" fill="${topc}"/>`;
  s += `<path d="M ${r} ${t} L ${r + dx} ${t - dy} V ${y - dy} L ${r} ${y} Z" fill="${side}"/>`;
  s += `<rect x="${l}" y="${t}" width="${w}" height="${h}" fill="${front}"/>`;
  s += `<path d="M ${l} ${t} L ${l + dx} ${t - dy} H ${r + dx} V ${y - dy} L ${r} ${y} H ${l} V ${t} H ${r} V ${y} M ${r} ${t} L ${r + dx} ${t - dy}" fill="none" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (slit) s += `<path d="M ${l + sw} ${t + h / 2} H ${r} L ${r + dx - 2} ${t + h / 2 - dy}" fill="none" stroke="${C.ink}" stroke-width="${sw * 0.8}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s;
}
// やけて いく きりもち。k: ふくらみ 0〜1。lean: かたより（右へ +）。hk: ふくらみの 高さ（はばに たいして）
function puffMochi(x, y, w, h, k, { lean = 0, dx = w * 0.16, dy = w * 0.1, slit = false, hk = 0.62, sw = 6 } = {}) {
  const cr = clamp(k * 1.6);
  let s = mochiBlock(x, y, w, h, { dx, dy, slit, sw, front: mix(MP.mochi, MP.crust, 0.6 * cr), topc: mix(MP.top, MP.crust, 0.55 * cr), side: mix(MP.side, MP.crustDk, 0.55 * cr) });
  if (k <= 0.01) return s;
  const t = y - h, a = x - w / 2 + dx * 0.5 + w * 0.03, c = x + w / 2 + dx * 0.5 - w * 0.03, yb = t - dy * 0.5, H = k * w * hk, b = k * w * 0.1, ln = lean * k;
  const d = `M ${a} ${yb} C ${a - b + ln} ${yb - H * 1.3} ${c + b + ln} ${yb - H * 1.3} ${c} ${yb}`;
  s += `<path d="${d} Z" fill="${MP.mochi}"/><path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const cx = (a + c) / 2 + ln * 0.6, ty = yb - H * 0.97;
  s += `<ellipse cx="${cx - w * 0.13}" cy="${ty + H * 0.36}" rx="${w * 0.085 * k}" ry="${w * 0.04 * k}" fill="${MP.crust}" opacity="${k}" transform="rotate(-18 ${cx - w * 0.13} ${ty + H * 0.36})"/>`;
  s += `<ellipse cx="${cx + w * 0.12}" cy="${ty + H * 0.24}" rx="${w * 0.06 * k}" ry="${w * 0.03 * k}" fill="${MP.crust}" opacity="${k}" transform="rotate(14 ${cx + w * 0.12} ${ty + H * 0.24})"/>`;
  return s;
}
// よこに ぐるりと きりこみの ある きりもち。k: うえが もちあがる 0〜1（0 なら きりこみの 線だけ）
function monaka(x, y, w, h, k, { dx = w * 0.16, dy = w * 0.1, sw = 6 } = {}) {
  const L = k * h * 1.5, hh = h / 2, cr = clamp(k * 1.6), b = k * w * 0.05;
  const fr = mix(MP.mochi, MP.crust, 0.6 * cr), tp = mix(MP.top, MP.crust, 0.55 * cr), sd = mix(MP.side, MP.crustDk, 0.55 * cr);
  const l = x - w / 2, r = x + w / 2, y1 = y - hh, y2 = y - hh - L, ym = (y1 + y2) / 2;
  let s = mochiBlock(x, y, w, hh, { dx, dy, sw, front: fr, topc: tp, side: sd });
  if (L > 1) {
    s += `<path d="M ${l + 3} ${y1} Q ${l - b * 2} ${ym} ${l + 3} ${y2} L ${r - 3} ${y2} L ${r + dx - 3} ${y2 - dy} Q ${r + dx + b * 2} ${ym - dy} ${r + dx - 3} ${y1 - dy} L ${r - 3} ${y1} Z" fill="${MP.mochi}" stroke="${C.ink}" stroke-width="${sw * 0.8}" stroke-linejoin="round"/>`;
    s += `<path d="M ${r - 3} ${y1} Q ${r + b * 1.4} ${ym} ${r - 3} ${y2}" fill="none" stroke="#d6ccb6" stroke-width="${sw * 0.7}" stroke-linecap="round"/>`;
  }
  return s + mochiBlock(x, y2, w, hh, { dx, dy, sw, front: fr, topc: tp, side: sd });
}
// トースター。(x, y) は まん中。on: ヒーターの あかるさ 0〜1。inner: まどの 中に 描くもの
const toasterGeo = (x, y, W, H) => { const wx = x - W / 2 + W * 0.05, wy = y - H / 2 + H * 0.11, ww = W * 0.68, wh = H * 0.78; return { wx, wy, ww, wh, rackY: wy + wh * 0.74, cx: wx + ww / 2 }; };
function toaster(x, y, W, H, t, on, inner, id = 'tw') {
  const G = toasterGeo(x, y, W, H), l = x - W / 2, tp = y - H / 2, lw = Math.max(4, H * 0.0125);
  let s = `<rect x="${l + W * 0.07}" y="${tp + H - 6}" width="${W * 0.1}" height="${H * 0.055}" rx="6" fill="${MP.steel}"/><rect x="${l + W * 0.83}" y="${tp + H - 6}" width="${W * 0.1}" height="${H * 0.055}" rx="6" fill="${MP.steel}"/>`;
  s += `<rect x="${l}" y="${tp}" width="${W}" height="${H}" rx="${H * 0.07}" fill="${MP.body}" stroke="${C.ink}" stroke-width="${lw}"/>`;
  s += `<clipPath id="${id}"><rect x="${G.wx}" y="${G.wy}" width="${G.ww}" height="${G.wh}" rx="${H * 0.04}"/></clipPath>`;
  s += `<rect x="${G.wx}" y="${G.wy}" width="${G.ww}" height="${G.wh}" rx="${H * 0.04}" fill="${mix('#6b625c', '#9a5a2c', on)}"/><g clip-path="url(#${id})">`;
  if (on > 0) s += `<rect x="${G.wx}" y="${G.wy}" width="${G.ww}" height="${G.wh}" fill="#ffb347" opacity="${(0.25 * on * (0.9 + 0.1 * Math.sin(t * 6))).toFixed(3)}"/>`;
  [G.wy + G.wh * 0.07, G.wy + G.wh * 0.93].forEach(yy => {
    if (on > 0) s += `<line x1="${G.wx + 24}" y1="${yy}" x2="${G.wx + G.ww - 24}" y2="${yy}" stroke="#ff9a3a" stroke-width="${H * 0.07}" stroke-linecap="round" opacity="${0.5 * on}" filter="url(#soft)"/>`;
    s += `<line x1="${G.wx + 24}" y1="${yy}" x2="${G.wx + G.ww - 24}" y2="${yy}" stroke="${mix('#9a928c', '#ff8a2a', on)}" stroke-width="${H * 0.024}" stroke-linecap="round"/>`;
  });
  s += `<line x1="${G.wx}" y1="${G.rackY}" x2="${G.wx + G.ww}" y2="${G.rackY}" stroke="#2b2622" stroke-width="${Math.max(4, H * 0.014)}"/>`;
  for (let i = 1; i < 12; i++) { const xx = G.wx + G.ww * i / 12; s += `<line x1="${xx}" y1="${G.rackY - H * 0.008}" x2="${xx}" y2="${G.rackY + H * 0.016}" stroke="#2b2622" stroke-width="${Math.max(3, H * 0.008)}"/>`; }
  s += inner + `</g>`;
  s += `<path d="M ${G.wx + G.ww * 0.05} ${G.wy + G.wh * 0.42} L ${G.wx + G.ww * 0.17} ${G.wy + G.wh * 0.1} M ${G.wx + G.ww * 0.11} ${G.wy + G.wh * 0.5} L ${G.wx + G.ww * 0.2} ${G.wy + G.wh * 0.26}" stroke="#fff" stroke-width="${H * 0.02}" stroke-linecap="round" opacity="0.25"/>`;
  s += `<rect x="${G.wx}" y="${G.wy}" width="${G.ww}" height="${G.wh}" rx="${H * 0.04}" fill="none" stroke="${C.ink}" stroke-width="${lw}"/>`;
  const px = l + W * 0.865, da = on > 0 ? t * 50 : 0;
  s += `<circle cx="${px}" cy="${tp + H * 0.28}" r="${H * 0.09}" fill="#fff" stroke="${C.ink}" stroke-width="${lw * 0.8}"/><line x1="${px}" y1="${tp + H * 0.28}" x2="${px + Math.sin(rad(da)) * H * 0.06}" y2="${tp + H * 0.28 - Math.cos(rad(da)) * H * 0.06}" stroke="${C.ink}" stroke-width="${lw * 0.9}" stroke-linecap="round"/>`;
  s += `<circle cx="${px}" cy="${tp + H * 0.56}" r="${H * 0.09}" fill="#fff" stroke="${C.ink}" stroke-width="${lw * 0.8}"/><line x1="${px}" y1="${tp + H * 0.56}" x2="${px + H * 0.045}" y2="${tp + H * 0.52}" stroke="${C.ink}" stroke-width="${lw * 0.9}" stroke-linecap="round"/>`;
  s += `<circle cx="${px}" cy="${tp + H * 0.82}" r="${H * 0.035}" fill="${mix('#a39c93', '#ff6a1a', on)}" stroke="${C.ink}" stroke-width="${lw * 0.6}"/>`;
  return s;
}
// えだわかれした でんぷん（アミロペクチン）
const branch = (x, y, s = 1, rot = 0, col = MP.starch, o = 1) => o <= 0 || s <= 0.01 ? '' : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round" opacity="${o}"><path d="M 0 26 V -26 M 0 10 l -12 -10 M 0 -4 l 13 -10 M 0 18 l 11 -8 M 0 -16 l -10 -9 M -12 0 l -6 -9 M 13 -14 l 4 -9"/></g>`;
// からみあった あみの め。sx: 横に のびる 倍率
function meshNet(cx, cy, w, h, { cell = 50, sx = 1, o = 1, col = MP.starch, sw = 5 } = {}) {
  if (o <= 0) return '';
  let s = ''; const n = Math.ceil((w + 2 * h) / cell / 2) + 1;
  for (let i = -n; i <= n; i++) { const x0 = i * cell; s += `<path d="M ${x0 - h} ${-h} L ${x0 + h} ${h} M ${x0 + h} ${-h} L ${x0 - h} ${h}"/>`; }
  for (let i = -n; i <= n; i++) for (let j = -4; j <= 4; j++) {
    const nx = i * cell + (j % 2 ? cell / 2 : 0), ny = j * cell / 2, a = rnd(i * 13 + j, 31) * 6.28, q = cell * 0.26;
    if (Math.abs(ny) > h) continue;
    s += `<path d="M ${(nx + cell * 0.25).toFixed(1)} ${(ny + cell * 0.25).toFixed(1)} l ${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}"/>`;
  }
  return `<g transform="translate(${cx} ${cy}) scale(${sx} 1)" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${o}">${s}</g>`;
}
// ルーペでのぞいた丸（柄は右下）
const lens = (x, y, r, inner, { fill = '#fff', id = 'ln' } = {}) => `<path d="M ${x + r * 0.72} ${y + r * 0.72} l ${r * 0.42} ${r * 0.42}" stroke="${C.ochre}" stroke-width="${r * 0.16}" stroke-linecap="round"/><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r - 4}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.blueUi}" stroke-width="${Math.max(8, r * 0.07)}"/>`;
const grownup = (x, y, s = 1, col = '#5f8f7a') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-17" y="-70" width="14" height="70" rx="7" fill="#35657f"/><rect x="3" y="-70" width="14" height="70" rx="7" fill="#35657f"/><rect x="-26" y="-160" width="52" height="100" rx="18" fill="${col}"/><circle cx="0" cy="-192" r="30" fill="${CH.skin}"/><path d="M -30 -196 A 30 30 0 0 1 30 -196 Q 0 -214 -30 -196 Z" fill="${CH.hairB}"/></g>`;
// 台所（かべ・ゆか・右がわの 台）。台の上は topY
function kitchen(topY = 790, x0 = 600) {
  let s = `<rect width="1920" height="1080" fill="${MP.wall}"/>`;
  for (let i = 0; i < 9; i++) s += `<line x1="${i * 240}" y1="0" x2="${i * 240}" y2="832" stroke="#f3e6cd" stroke-width="5"/>`;
  s += `<rect x="0" y="832" width="1920" height="248" fill="${MP.floor}"/><rect x="0" y="832" width="1920" height="10" fill="#d3c09e"/>`;
  s += `<rect x="${x0}" y="${topY}" width="${1920 - x0}" height="${1080 - topY}" fill="${MP.counter}"/><rect x="${x0 - 24}" y="${topY}" width="${1944 - x0}" height="26" rx="8" fill="${MP.counterDk}"/>`;
  s += `<rect x="${x0 + 60}" y="${topY + 60}" width="560" height="300" rx="12" fill="none" stroke="${MP.counterDk}" stroke-width="6"/><rect x="${x0 + 680}" y="${topY + 60}" width="560" height="300" rx="12" fill="none" stroke="${MP.counterDk}" stroke-width="6"/>`;
  return s;
}
// 丸い ふくらみの 形（おもちを 切った ところ）。(x, yb) は 下の まん中。H: 高さ、b: 横への はり出し、ins: 内がわへ
const domePath = (x, yb, w, H, b = 0, ins = 0) => `M ${x - w / 2 + ins} ${yb - ins * 0.3} C ${x - w / 2 - b + ins * 0.6} ${yb - (H - ins) * 1.3} ${x + w / 2 + b - ins * 0.6} ${yb - (H - ins) * 1.3} ${x + w / 2 - ins} ${yb - ins * 0.3} Z`;
// はこ（少し上から見た立方体）。(x, y) は 前の面の 左下。a: 1辺
const cubeBox = (x, y, a, { front = '#fff', top = '#fff', side = '#fff', fo = 1, sw = 5, col = C.ink } = {}) => {
  const dx = a * 0.3, dy = a * 0.2;
  return `<path d="M ${x} ${y - a} l ${dx} ${-dy} h ${a} l ${-dx} ${dy} Z" fill="${top}" fill-opacity="${fo}"/><path d="M ${x + a} ${y - a} l ${dx} ${-dy} v ${a} l ${-dx} ${dy} Z" fill="${side}" fill-opacity="${fo}"/><rect x="${x}" y="${y - a}" width="${a}" height="${a}" fill="${front}" fill-opacity="${fo}"/>` +
    `<path d="M ${x} ${y - a} l ${dx} ${-dy} h ${a} v ${a} l ${-dx} ${dy} h ${-a} v ${-a} h ${a} v ${a} M ${x + a} ${y - a} l ${dx} ${-dy}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
};
const tri = u => 1 - Math.abs((((u % 2) + 2) % 2) - 1);

// 1. つかみ：かちかちの きりもちが、トースターで ぷくーっ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3);
    let out = kitchen(790, 640);
    const TX = 1200, TY = 500, TW = 980, TH = 560, G = toasterGeo(TX, TY, TW, TH);
    const on = prog(t, c1 + 0.2, 0.6), k = eio(prog(t, c1 + d1 * 0.4, d1 * 0.6 + 1.4));
    const wob = k > 0.02 && k < 1 ? Math.sin(t * 9) * 5 * (1 - k) : 0;
    out += toaster(TX, TY, TW, TH, t, on, puffMochi(G.cx - 24, G.rackY - 5, 290 + wob, 92, k), 'htw');
    out += tag(G.cx - 130, G.rackY - 54, G.cx - 170, G.wy + 96, 'かちかち', win(t, c0 + 0.7, c1 + 0.3, 0.3), { size: 48 });
    out += pop(badge('はやおくり ▶▶', { fill: C.ochre, size: 40 }), t, c1 + d1 * 0.4, 1560, 150, { end: c3 + 0.2 });
    out += pop(big(0, 0, 'ぷくーっ', 112, MP.heatDk), t, c1 + d1 * 0.75, 1010, 132, { end: c3 - 0.1, d: 0.4 });
    out += pop(big(0, 0, 'どうして？', 112, C.ochre), t, c3 + 0.6, 1010, 132, { d: 0.4 });
    const wide = t > c1 + d1 * 0.7;
    out += kidShow('B', t, 410, 846, { s: 0.56, start: 0, n: 1, bubble: false, look: [8, -6], eyes: wide ? 'wide' : 'open', mouth: wide ? 'o' : null });
    out += kidShow('S', t, 200, 846, { s: 0.56, start: 0, n: 0, look: [8, -6], eyes: wide ? 'wide' : 'open' });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">おもちは、やくと</text>`, { x: 960, y: 400, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${MP.heatDk}">ふくらむ</tspan>の？</text>`, { x: 960, y: 580, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(mochiBlock(-330, 60, 220, 70) + arrow2(-120, 10, 30, 10, C.muted, 12) + puffMochi(250, 60, 220, 70, 1), t, t0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'ふくらませて いるのは なに？', { size: 80, w: 900 }), t, 0.3, 960, 220);
    const io = win(t, 0.5, cue(1) - 0.5, 0.4);
    if (io > 0) out += g(grillRack(0, 150, 620) + heatWaves(0, 236, 480, t) + puffMochi(-30, 142, 400, 126, 0.55 + 0.45 * eio(tri(t * 0.5))) + big(390, -110, '？', 190, C.ochre), { x: 860, y: 560, o: io });
    const opts = [['①', 'おもちの なかの みずが かわった もの'], ['②', 'なかに はいって いた くうき'], ['③', 'あつく なって おもちが のびた だけ']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 48, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 400 + i * 168);
    });
    out += kidShow('B', t, 1720, 850, { s: 0.58, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1720, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. おもちは、もちごめを むして ついた もの。えだわかれした でんぷんが、からみあって あみの めに
const stBowl = () => {
  let gr = '';
  for (let i = 0; i < 16; i++) { const x = -78 + rnd(i, 41) * 156, y = -28 - rnd(i, 42) * 30; gr += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="17" ry="9" fill="${MP.mochi}" stroke="#8f9aa0" stroke-width="3.5" transform="rotate(${(rnd(i, 43) * 70 - 35).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  return `<path d="M -124 -34 H 124 Q 112 84 0 84 Q -112 84 -124 -34 Z" fill="#cfe4f2" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>` + gr + `<path d="M -124 -34 H 124" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><rect x="-46" y="82" width="92" height="14" rx="6" fill="${C.ink}"/>`;
};
const stSeiro = t => {
  let s = '';
  for (let i = 0; i < 3; i++) { let d = ''; const xx = -56 + i * 56; for (let j = 0; j <= 8; j++) d += `${j ? 'L' : 'M'} ${(xx + Math.sin(t * 4 - j * 0.9 + i) * 8).toFixed(1)} ${(-92 - j * 9).toFixed(1)} `; s += `<path d="${d}" fill="none" stroke="#a9b3b8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return s + `<path d="M -112 -32 Q 0 -86 112 -32 Z" fill="#dcbc8e" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><rect x="-112" y="-32" width="224" height="56" rx="8" fill="${MP.wood}" stroke="${C.ink}" stroke-width="7"/><rect x="-112" y="24" width="224" height="56" rx="8" fill="${MP.woodDk}" stroke="${C.ink}" stroke-width="7"/><rect x="-18" y="-74" width="36" height="14" rx="7" fill="${MP.woodDk}" stroke="${C.ink}" stroke-width="5"/>`;
};
const stUsu = (ang, squish) => `<path d="M -104 -22 H 104 L 84 92 H -84 Z" fill="${MP.wood}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><ellipse cx="0" cy="-22" rx="104" ry="24" fill="${MP.woodDk}" stroke="${C.ink}" stroke-width="7"/>` +
  `<ellipse cx="0" cy="${-26 + squish * 3}" rx="${64 + squish * 8}" ry="${17 - squish * 4}" fill="${MP.mochi}" stroke="#8f9aa0" stroke-width="4"/>` +
  `<g transform="rotate(${ang} 210 -104)"><line x1="210" y1="-104" x2="-14" y2="-104" stroke="${C.ink}" stroke-width="22" stroke-linecap="round"/><line x1="210" y1="-104" x2="-14" y2="-104" stroke="${MP.woodDk}" stroke-width="12" stroke-linecap="round"/><rect x="-38" y="-152" width="50" height="114" rx="12" fill="${MP.wood}" stroke="${C.ink}" stroke-width="7"/></g>`;
SCENES.push({
  id: 'make',
  draw(t) {
    const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const up = eio(prog(t, c1 - 0.5, 0.9)), RS = lerp(1, 0.56, up), RY = lerp(500, 218, up);
    const X = [-610, -110, 400], st = [c0 + 0.2, c0 + d0 * 0.42, c0 + d0 * 0.6], P = 1.36;
    const lab = s => text(0, 156, s, { size: 58, w: 900 });
    let row = pop(stBowl() + lab('もちごめ'), t, st[0], X[0], 0);
    row += g(arrow2(X[0] + 170, 10, X[1] - 170, 10, C.muted, 13), { o: prog(t, st[1] - 0.3, 0.3) });
    row += pop(stSeiro(t) + lab('むす'), t, st[1], X[1], 0);
    row += g(arrow2(X[1] + 170, 10, X[2] - 170, 10, C.muted, 13), { o: prog(t, st[2] - 0.3, 0.3) });
    const ph = t > st[2] + 0.5 ? (((t - st[2] - 0.5) / P) % 1) : 0.99, raise = ph < 0.7 ? eio(ph / 0.7) : 1 - Math.pow((ph - 0.7) / 0.3, 2);
    const hits = Math.floor((t - st[2] - 0.5) / P), since = ph * P;
    row += pop(stUsu(48 * raise, since < 0.25 && hits >= 1 ? 1 - since / 0.25 : 0) + lab('つく'), t, st[2], X[2], 0);
    if (hits >= 1 && since < 0.7) row += big(X[2] + (hits % 2 ? -150 : 60), -250 - since * 30, 'ペッタン', 60, MP.woodDk, { o: Math.min(1, (0.7 - since) * 4), r: hits % 2 ? -8 : 8 });
    const tm = c0 + d0 * 0.84;
    row += g(arrow2(X[2] + 240, 10, X[2] + 330, 10, C.muted, 13), { o: prog(t, tm - 0.3, 0.3) });
    row += pop(mochiBlock(-16, 50, 170, 56) + lab('おもち'), t, tm, X[2] + 460, 0);
    out += g(row, { x: 960 - 125 * RS, y: RY, s: RS });
    // ルーペ：えだわかれした でんぷん
    const L1 = [640, 606], L2 = [1380, 606], R = 176;
    const o1 = prog(t, c1 - 0.1, 0.4);
    if (o1 > 0) {
      out += g(chameleon(NOW.t, { holdLens: true, eyeL: -12, eyeR: -12 }), { x: 170, y: 836, s: 0.6, o: o1 });
      const b1 = back(prog(t, c1 + 0.2, 0.6));
      out += g(lens(L1[0], L1[1], R, branch(L1[0], L1[1] + 6, 5.6 * Math.max(b1, 0.01), -8), { id: 'mk1' }), { o: o1 });
      out += tag(L1[0] - 30, L1[1] - 150, L1[0] - 40, L1[1] - R - 52, 'えだわかれした でんぷん', prog(t, c1 + 0.9, 0.3), { col: MP.starchDk });
    }
    // ルーペ：つくと、からみあって あみの めに
    const o2 = prog(t, c2 - 0.1, 0.4);
    if (o2 > 0) {
      const kk = eio(prog(t, c2 + d2 * 0.3, d2 * 0.45 + 0.6));
      let inn = '';
      for (let i = 0; i < 9; i++) {
        const cl = i % 3, rw = Math.floor(i / 3);
        const ex = (cl - 1) * 66 + (rnd(i, 21) - 0.5) * 30, ey = (rw - 1) * 62 + (rnd(i, 22) - 0.5) * 30;
        const jx = Math.sin(t * 1.7 + i) * 6 * (1 - kk), jy = Math.cos(t * 1.3 + i * 2) * 6 * (1 - kk);
        inn += branch(L2[0] + lerp((cl - 1) * 112, ex, kk) + jx, L2[1] + lerp((rw - 1) * 108, ey, kk) + jy, lerp(1.7, 2.3, kk), lerp(rnd(i, 23) * 40 - 20, rnd(i, 24) * 300, kk));
      }
      inn += meshNet(L2[0], L2[1], 2 * R, R, { cell: 58, o: eo(prog(t, c2 + d2 * 0.55, 0.9)) * 0.85 });
      out += g(arrow2(L1[0] + R + 34, L1[1], L2[0] - R - 44, L2[1], C.muted, 13), { o: o2 }) + pop(badge('つく', { fill: MP.woodDk, size: 46 }), t, c2 + 0.1, (L1[0] + L2[0]) / 2 - 6, L1[1] - 66);
      out += g(lens(L2[0], L2[1], R, inn, { id: 'mk2' }), { o: o2 });
      out += tag(L2[0] + 40, L2[1] - 150, L2[0] + 50, L2[1] - R - 52, 'からみあって あみの めに', prog(t, c2 + d2 * 0.62, 0.3), { col: MP.starchDk });
    }
    return out;
  },
});

// 4. つきたては やわらかい、おいて おくと かちかち。やくと やわらかく なって、ゴムのように のびる
SCENES.push({
  id: 'soft',
  draw(t) {
    const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const up = eio(prog(t, c1 - 0.5, 0.9));
    // A：つきたて → おいて おくと → かちかち
    const jig = Math.sin(t * 5) * 6, tb = c0 + d0 * 0.55;
    let a = pop(`<path d="M -190 60 Q ${-210 - jig} ${-70 + jig} -90 ${-84 - jig} Q 0 ${-104 - jig} 96 ${-82 - jig} Q ${214 + jig} ${-66 + jig} 190 60 Q 0 84 -190 60 Z" fill="${MP.mochi}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M -120 -30 Q -90 -62 -40 -66" fill="none" stroke="${MP.top}" stroke-width="12" stroke-linecap="round"/>` +
      text(0, -190, 'つきたて', { size: 64, w: 900 }) + g(badge('やわらかい', { fill: C.accent, size: 46 }), { y: 160, o: 1 - up }), t, c0 + 0.2, -420, 60);
    a += g(arrow2(-170, 40, 150, 40, C.muted, 14), { o: prog(t, tb - 0.5, 0.3) }) + g(pop(badge('おいて おくと', { fill: C.ochre, size: 40 }), t, tb - 0.4, -10, -40), { o: 1 - up });
    a += pop(mochiBlock(-26, 70, 330, 106) + text(0, -190, 'かちかち', { size: 64, w: 900 }) + g(badge('かたい', { fill: '#7f8b90', size: 46 }), { y: 160, o: 1 - up }), t, tb, 440, 60);
    out += g(a, { x: lerp(960, 390, up), y: lerp(500, 250, up), s: lerp(1, 0.5, up) });
    // B：やいて あたためると、でんぷんが みずを ふくんで やわらかく
    const bO = prog(t, c1 - 0.2, 0.5);
    if (bO > 0) {
      const MX = 600, GY = 716, sf = eo(prog(t, c1 + d1 * 0.25, 1.8)), st = t > c2 ? eio(prog(t, c2 + 0.3, 1.2)) * (0.88 + 0.12 * Math.sin((t - c2) * 3)) : 0;
      let b = grillRack(MX, GY, 560) + heatWaves(MX, GY + 82, 480, t, { o: prog(t, c1 + 0.2, 0.5) });
      const w = 350 + sf * 30, h = 118 - sf * 16, rx = lerp(8, 52, sf), col = mix(MP.mochi, MP.crust, 0.18 * sf);
      // のびーる
      if (st > 0) {
        const x1 = MX + 60 + st * 70, y1 = GY - 9 - h - 215 * st;
        b += `<path d="M ${MX - 70} ${GY - 9 - h + 20} Q ${MX - 10} ${lerp(GY - h, y1, 0.75)} ${x1 - 16} ${y1} L ${x1 + 16} ${y1} Q ${MX + 60} ${lerp(GY - h, y1, 0.6)} ${MX + 100} ${GY - 9 - h + 20} Z" fill="${col}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`;
        b += `<line x1="${x1 - 14}" y1="${y1 + 18}" x2="${x1 + 200}" y2="${y1 - 72}" stroke="${C.ink}" stroke-width="15" stroke-linecap="round"/><line x1="${x1 - 14}" y1="${y1 + 18}" x2="${x1 + 200}" y2="${y1 - 72}" stroke="${MP.wood}" stroke-width="8" stroke-linecap="round"/>`;
        b += `<line x1="${x1 + 12}" y1="${y1 + 24}" x2="${x1 + 218}" y2="${y1 - 44}" stroke="${C.ink}" stroke-width="15" stroke-linecap="round"/><line x1="${x1 + 12}" y1="${y1 + 24}" x2="${x1 + 218}" y2="${y1 - 44}" stroke="${MP.wood}" stroke-width="8" stroke-linecap="round"/>`;
      }
      b += `<rect x="${MX - w / 2}" y="${GY - 9 - h}" width="${w}" height="${h}" rx="${rx}" fill="${col}" stroke="${C.ink}" stroke-width="7"/>`;
      if (st > 0) b += `<rect x="${MX - 74}" y="${GY - 9 - h - 4}" width="178" height="30" fill="${col}"/>`;
      b += pop(badge('やいて あたためる', { fill: MP.heatDk, size: 40 }), t, c1 + 0.2, 330, 500, { end: c2 + 0.2 });
      // ルーペ
      const LX = 1400, LY = 560, R = 215, kk = eio(prog(t, c1 + d1 * 0.3, d1 * 0.6 + 0.8));
      let inn = '';
      for (let i = 0; i < 7; i++) {
        const a0 = i / 7 * 6.28, px = lerp((i - 3) * 30, Math.cos(a0) * (i ? 112 : 0), kk), py = lerp((i % 2 ? 12 : -12), Math.sin(a0) * (i ? 104 : 0), kk);
        inn += branch(LX + px + Math.sin(t * 1.5 + i) * 5 * kk, LY + py + Math.cos(t * 1.2 + i * 2) * 5 * kk, 2.5, lerp((i % 2 ? 6 : -6), rnd(i, 51) * 120 - 60, kk));
      }
      for (let i = 0; i < 12; i++) {
        const a0 = i / 12 * 6.28 + 0.3, r0 = R - 34, r1 = 40 + rnd(i, 52) * 118, a1 = a0 + 0.26;
        const ki = clamp(kk * 1.4 - i * 0.03);
        inn += drop(LX + lerp(Math.cos(a0) * r0, Math.cos(a1) * r1, ki) + Math.sin(t * 2 + i) * 4, LY + lerp(Math.sin(a0) * r0, Math.sin(a1) * r1, ki) + Math.cos(t * 1.7 + i) * 4, 14);
      }
      b += `<line x1="${MX + w / 2 + 14}" y1="${GY - 70}" x2="${LX - R - 16}" y2="${LY + 30}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round" opacity="${prog(t, c1 + 0.4, 0.4)}"/>`;
      b += pop(lens(LX, LY, R, inn, { id: 'sf1' }), t, c1 + 0.3, 0, 0, { d: 0.01 });
      b += tag(LX - 40, LY - R + 60, LX - 20, LY - R - 56, 'でんぷんが みずを ふくむ', prog(t, c1 + d1 * 0.5, 0.3), { col: C.blueUi, size: 40 });
      b += pop(big(0, 0, 'のびーる', 104, MP.heatDk), t, c2 + 0.5, 1010, 176, { d: 0.4 });
      b += pop(badge('ゴムの ように', { fill: C.ochre, size: 40 }), t, c2 + d2 * 0.5, 330, 500);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. おもちの なかの みずが、めに みえない すいじょうきに
const SDROP = Array.from({ length: 27 }, (_, i) => { const cl = i % 9, rw = Math.floor(i / 9); return [444 + cl * 104 + (rnd(i, 61) - 0.5) * 44, 376 + rw * 96 + (rnd(i, 62) - 0.5) * 34, (2 - rw) * 9 + Math.floor(rnd(i, 63) * 9)]; });
SCENES.push({
  id: 'steam',
  draw(t) {
    const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const hot = prog(t, c1 + 0.2, 0.6), K = prog(t, c1 + d1 * 0.3, d1 * 0.7 + 1.0);
    out += grillRack(860, 660, 1070) + heatWaves(860, 754, 900, t, { n: 8, o: hot, h: 62 });
    out += `<rect x="360" y="300" width="1000" height="350" rx="150" fill="${mix(MP.mochi, '#fff3dc', hot * 0.6)}" stroke="${C.ink}" stroke-width="9"/>`;
    out += pop(badge('おもちを きった ところ', { fill: C.ochre, size: 40 }), t, 0.3, 1060, 236);
    SDROP.forEach(([x, y, ord], i) => {
      const a = back(prog(t, c0 + 0.3 + i * 0.05, 0.4)), kk = clamp(K * 30 - ord);
      if (a <= 0) return;
      const jx = Math.sin(t * (2 + kk * 5) + i * 1.9) * (3 + kk * 9), jy = Math.cos(t * (1.7 + kk * 5) + i * 2.3) * (3 + kk * 9);
      if (kk < 1) out += g(drop(0, 0, 17, 1 - kk), { x: x + jx, y: y + jy, s: Math.max(a, 0.01) });
      if (kk > 0) out += vring(x + jx, y + jy, 17, kk);
    });
    out += tag(SDROP[1][0], SDROP[1][1] - 18, 580, 228, 'みず', win(t, c0 + 0.9, c1 + d1 * 0.3 + 1.2, 0.3), { col: C.blueUi, size: 46 });
    out += pop(badge('やいて あたためる', { fill: MP.heatDk, size: 40 }), t, c1 + 0.2, 300, 800);
    out += tag(SDROP[17][0] + 16, SDROP[17][1] - 8, 1610, 300, 'すいじょうき', prog(t, c1 + d1 * 0.62, 0.3), { col: MP.vapor, size: 46 });
    out += pop(badge('めに みえない', { fill: C.blueUi, size: 42 }), t, c1 + d1 * 0.7, 1610, 408);
    out += g(vring(-176, 0, 13, 1) + text(-150, 2, 'えでは、わで かいて います', { size: 32, w: 700, fill: C.muted, anchor: 'start' }), { x: 1566, y: 492, o: prog(t, c1 + d1 * 0.8, 0.4) });
    out += g(`<g transform="scale(-1 1)">${chameleon(NOW.t, { holdLens: true, eyeL: -14, eyeR: -14 })}</g>`, { x: 1640, y: 836, s: 0.62, o: prog(t, 0.4, 0.4) });
    return out;
  },
});

// 6. かさは やく1700ばい（箱の大きさは ほんとうの わりあい：1辺が 約12倍）
SCENES.push({
  id: 'big',
  draw(t) {
    const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const A0 = 46, A1 = 549, BX = 900, BY = 780;
    const k0 = eo(prog(t, c0 + d0 * 0.5, d0 * 0.5 + 0.6)) * 0.14, k1 = eio(prog(t, c1 - 0.1, d1 + 0.5));
    const kk = Math.max(k0, k1 > 0 ? lerp(0.14, 1, k1) : 0), a = lerp(A0, A1, kk), n = kk >= 0.999 ? 1700 : Math.max(1, Math.round(Math.pow(a / A0, 3)));
    out += g(text(0, 0, 'みずが すいじょうきに なると…', { size: 68, w: 900 }), { x: 960, y: 300, o: win(t, c0 + 0.2, c1 - 0.4, 0.4) });
    // もとの みず
    const wc = { front: MP.drop, top: '#7fb8ea', side: '#2569b3', sw: 4 };
    out += pop(cubeBox(-A0 / 2, 0, A0, wc), t, c0 + 0.3, 520, BY) + g(text(520, BY + 44, 'みず', { size: 44, w: 900, fill: C.blueUi }), { o: prog(t, c0 + 0.6, 0.3) });
    const ao = prog(t, c0 + d0 * 0.35, 0.4);
    out += g(arrow2(600, BY - 22, 850, BY - 22, MP.heatDk, 13), { o: ao }) + pop(badge('あたためる', { fill: MP.heatDk, size: 36 }), t, c0 + d0 * 0.35, 716, BY - 84);
    // すいじょうきの はこ
    const vo = prog(t, c0 + d0 * 0.45, 0.4);
    if (vo > 0) {
      let v = cubeBox(BX, BY, a, { front: MP.vaporBg, top: '#f2f9fd', side: '#cfe6f3', fo: 0.75, sw: lerp(4, 6, kk), col: mix(C.ink, MP.vapor, 0.25) });
      for (let i = 0; i < 26; i++) {
        const u = tri(rnd(i, 71) * 2 + t * (0.18 + rnd(i, 73) * 0.2)), w = tri(rnd(i, 72) * 2 + t * (0.16 + rnd(i, 74) * 0.2)), dz = rnd(i, 75);
        const r = lerp(3, 13, clamp(kk * 3));
        v += vring(BX + a * 0.3 * dz + r + u * Math.max(0, a - 2 * r), BY - a * 0.2 * dz - r - w * Math.max(0, a - 2 * r), r, 0.5 + 0.5 * (1 - dz));
      }
      v += g(cubeBox(BX, BY, A0, wc), { o: 1 - prog(kk, 0.01, 0.1) });
      out += g(v, { o: vo });
      out += g(text(BX + a / 2, BY + 44, 'すいじょうき（みえない）', { size: 44, w: 900, fill: MP.vapor }), { o: prog(t, c1 + d1 * 0.5, 0.4) });
    }
    // かさが やく ○○ばい
    const no = prog(t, c1 - 0.1, 0.3);
    if (no > 0) {
      const done = kk >= 0.999, ps = done ? 1 + 0.12 * Math.max(0, 1 - (t - (c1 + d1 + 0.4)) / 0.4) : 1;
      out += g(text(0, -150, 'かさが やく', { size: 66, w: 900 }) + g(text(170, 0, String(n), { size: 190, w: 900, fill: MP.heatDk, anchor: 'end', ls: 0 }) + text(186, 22, 'ばい', { size: 92, w: 900, fill: MP.heatDk, anchor: 'start' }), { s: ps }), { x: 400, y: 400, o: no });
    }
    out += kidShow('B', t, 190, 846, { s: 0.5, start: 0.3, n: 0, look: [8, 2], eyes: kk > 0.3 ? 'wide' : 'open' });
    return out;
  },
});

// 7. なかから おす すいじょうき。のびる あみの めが ふうせんの ゴムに。そとがわは さきに かたく なる
SCENES.push({
  id: 'balloon',
  draw(t) {
    const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c4 = cue(4), d4 = cueE(4) - c4;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const sh = eio(prog(t, c1 - 1.0, 0.9)), MX = lerp(960, 500, sh), YB = 700, MW = 560;
    const g1 = eo(prog(t, c0 + 0.4, d0)), g2 = eio(prog(t, c2 + 0.2, d2 + 0.8)), g3 = eio(prog(t, c4 + d4 * 0.5, d4 * 0.5 + 0.8));
    const H = 100 + 90 * g1 + 110 * g2 + 30 * g3, bb = 10 + 16 * g1 + 34 * g2 + 8 * g3;
    let m = grillRack(MX, YB + 72, 680) + heatWaves(MX, YB + 150, 560, t, { n: 6, h: 56 });
    m += `<rect x="${MX - MW / 2}" y="${YB - 4}" width="${MW}" height="66" rx="12" fill="${MP.crust}" stroke="${C.ink}" stroke-width="7"/>`;
    const cr = prog(t, c4 + 0.3, 1.0);
    m += `<path d="${domePath(MX, YB, MW - 16, H, bb)}" fill="${MP.mochi}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`;
    if (cr > 0) m += `<path d="${domePath(MX, YB, MW - 16, H, bb, 9).replace(' Z', '')}" fill="none" stroke="${MP.crustDk}" stroke-width="15" stroke-linecap="round" opacity="${cr}"/>`;
    m += `<path d="${domePath(MX, YB, MW - 16, H, bb, 30)}" fill="${MP.vaporBg}" stroke="#d9cfba" stroke-width="4" stroke-linejoin="round"/>`;
    // なかの すいじょうき
    const nr = Math.round(lerp(7, 24, prog(t, c0 + 0.2, d0 * 0.8)));
    for (let i = 0; i < nr; i++) {
      const u = tri(rnd(i, 81) * 2 + t * (0.3 + rnd(i, 83) * 0.3)), v = tri(rnd(i, 82) * 2 + t * (0.27 + rnd(i, 84) * 0.3));
      const hh = (H - 30) * 0.92 - 34, yy = YB - 28 - v * hh, half = (MW / 2 - 62 + bb * 0.5) * Math.sqrt(Math.max(0.05, 1 - Math.pow(v, 1.6) * 0.9));
      m += vring(MX + (u - 0.5) * 2 * half, yy, 13, 1);
    }
    // おす やじるし
    const po = win(t, c0 + d0 * 0.45, c1 + 0.6, 0.3);
    if (po > 0) {
      const cy = YB - H * 0.36, pl = 0.5 + 0.5 * Math.sin(t * 7);
      [-158, -124, -90, -56, -22].forEach(a => { const r1 = H * 0.2 + pl * 12, r2 = H * 0.2 + 70 + pl * 16, ex = a === -90 ? 1 : 1.5; m += g(arrow2(MX + Math.cos(rad(a)) * r1 * ex, cy + Math.sin(rad(a)) * r1, MX + Math.cos(rad(a)) * r2 * ex, cy + Math.sin(rad(a)) * r2, MP.heatDk, 12), { o: po }); });
    }
    const MS = lerp(1.45, 1, sh);
    out += `<g transform="translate(${MX} ${YB + 72}) scale(${MS}) translate(${-MX} ${-(YB + 72)})">${m}</g>`;
    out += pop(badge('なかから ぐいぐい おす', { fill: MP.heatDk, size: 46 }), t, c0 + d0 * 0.5, MX, lerp(250, 330, sh), { end: c2 - 0.2 });
    // ルーペ：のびる あみの め
    const lo = prog(t, c1 - 0.1, 0.4);
    if (lo > 0) {
      const LX = 1050, LY = 300, R = 172, wx = MX + (MW / 2 + bb * 0.4) * 0.74, wy = YB - H * 0.62;
      const sx = 1 + 0.55 * (0.5 - 0.5 * Math.cos((t - c1) * 2.6));
      let q = `<line x1="${wx}" y1="${wy}" x2="${LX - R * 0.8}" y2="${LY + R * 0.62}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round"/><circle cx="${wx}" cy="${wy}" r="20" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`;
      q += lens(LX, LY, R, `<rect x="${LX - R}" y="${LY - R}" width="${2 * R}" height="${2 * R}" fill="${MP.mochi}"/>` + meshNet(LX, LY, 2 * R, R, { cell: 54, sx }), { id: 'bl1' });
      q += `<path d="M ${LX - 96} ${LY + R + 44} h -44 l 20 -14 m -20 14 l 20 14 M ${LX + 96} ${LY + R + 44} h 44 l -20 -14 m 20 14 l -20 14" fill="none" stroke="${MP.starchDk}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${prog(t, c1 + d1 * 0.5, 0.3)}"/>`;
      q += g(ctext(LX, LY + R + 46, 'のびる', { size: 46, w: 900, fill: MP.starchDk }), { o: prog(t, c1 + d1 * 0.5, 0.3) });
      out += g(q, { o: lo });
      out += pop(badge('あみの めは きれにくい', { fill: MP.starchDk, size: 38 }), t, c1 + d1 * 0.25, LX, 600, { end: c2 + d2 * 0.6 - 0.2 });
    }
    // ふうせん
    const fo = prog(t, c2 - 0.1, 0.4);
    if (fo > 0) {
      const FX = 1500, FY = 272, r = lerp(60, 124, g2), by = FY + r * 1.14;
      let f = `<path d="M ${FX} ${by + 14} q -16 30 0 60 t 0 60" fill="none" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`;
      f += `<ellipse cx="${FX}" cy="${FY}" rx="${r}" ry="${r * 1.14}" fill="#e8604a" stroke="${C.ink}" stroke-width="7"/><path d="M ${FX - 14} ${by + 20} L ${FX} ${by - 2} L ${FX + 14} ${by + 20} Z" fill="#e8604a" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
      f += `<path d="M ${FX - r * 0.6} ${FY - r * 0.3} Q ${FX - r * 0.5} ${FY - r * 0.78} ${FX - r * 0.1} ${FY - r * 0.86}" fill="none" stroke="#fff" stroke-width="${r * 0.1}" stroke-linecap="round" opacity="0.7"/>`;
      out += g(f, { o: fo });
      out += pop(badge('ふうせんの ゴム', { fill: '#c44a36', size: 40 }), t, c2 + 0.4, FX + 20, 84);
      out += pop(badge('とじこめたまま ふくらむ', { fill: C.accent, size: 40 }), t, c2 + d2 * 0.6, 1080, 640, { end: c4 + 0.1 });
    }
    out += kidShow('S', t, 1780, 846, { s: 0.5, start: c2 + d2 * 0.4, n: 0, enter: 'slideR' });  // 左から来ると おもちの 上を 横切るので、右から
    // そとがわは さきに かたく なる
    out += tag(MX + (MW / 2 + bb) * 0.83, YB - H * 0.46, 1200, 620, 'そとがわは さきに かたく なる', prog(t, c4 + 0.5, 0.3), { col: MP.burnt, size: 40 });
    out += pop(badge('すいじょうきが にげにくい', { fill: C.blueUi, size: 40 }), t, c4 + d4 * 0.5, 1200, 730);
    return out;
  },
});

// 8. きりこみの ひみつ：よこに ぐるりと きりこみが あると、うえが もちあがる
SCENES.push({
  id: 'slit',
  draw(t) {
    const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), d3 = cueE(3) - c3;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const p = eio(prog(t, c2 - 0.5, 0.9)), kb = eio(prog(t, c2 + d2 * 0.3, d2 * 0.7 + 1.0));
    const GY = 660, bx = lerp(900, 1390, p), by = lerp(680, GY - 8, p), bw = lerp(640, 380, p), bh = lerp(200, 120, p);
    // くらべる：やきあみと ねつ
    if (p > 0) {
      out += g(grillRack(520, GY, 560) + grillRack(1420, GY, 560) + heatWaves(520, GY + 84, 440, t, { h: 54 }) + heatWaves(1420, GY + 84, 440, t, { h: 54 }), { o: p });
      out += pop(badge('きりこみ なし', { fill: '#7f8b90', size: 42 }), t, c2 - 0.1, 520, 236) + pop(badge('よこに ぐるりと きりこみ', { fill: C.accent, size: 42 }), t, c2 - 0.1, 1420, 236);
      // きりこみ なし：かたよって ふくらむ
      const lk = Math.max(kb, 0), bo = eo(prog(t, c3 + 0.3, 1.2));
      let lft = puffMochi(490, GY - 8, 380, 120, lk, { lean: 120, hk: 0.46 });
      if (bo > 0) lft += `<path d="M 716 ${GY - 150} q ${40 * bo} ${-26 * bo} ${78 * bo} ${4 * bo} q ${30 * bo} ${34 * bo} ${-6 * bo} ${58 * bo} q ${-40 * bo} ${14 * bo} ${-72 * bo} ${-8 * bo}" fill="${MP.mochi}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
      out += pop(lft, t, c2 - 0.2, 0, 0, { d: 0.01 });
      out += note(520, 788, 'かたよって ふくらみやすい', prog(t, c2 + d2 * 0.75, 0.3), { col: '#6b777c', size: 38 });
    }
    // きりこみの ある きりもち（大きく → 右の あみの 上へ）
    out += pop(monaka(bx, by, bw, bh, kb), t, 0.3, 0, 0, { d: 0.01 });
    const hl = win(t, c0 + d0 * 0.35, c2 - 0.6, 0.3);
    if (hl > 0) {
      const pk = 0.55 + 0.45 * Math.sin(t * 5);
      out += `<path d="M 566 580 H 1226 L 1326 518" fill="none" stroke="${C.red}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" opacity="${0.3 * pk * hl}"/>`;
      out += tag(1290, 546, 1560, 380, 'よこの きりこみ', hl, { col: C.red, size: 46 });
    }
    out += pop(badge('ふくらむ ばしょを きめる くふう', { fill: C.accent, size: 50, pad: 42 }), t, c1 + 0.3, 960, 240, { end: c2 - 0.6 });
    if (p > 0) {
      out += note(1420, 788, 'うえが もちあがる', win(t, c2 + d2 * 0.75, c3 + 0.3, 0.3), { col: C.accent, size: 38 });
      out += note(1420, 788, 'なかみが ふきだしにくい', prog(t, c3 + 0.5, 0.3), { col: C.accent, size: 38 });
      // うえへの やじるし
      const L = kb * 180, ao = win(t, c2 + d2 * 0.45, c3 + 0.3, 0.3);
      out += g(arrow2(1700, GY - 90, 1700, GY - 130 - L, C.accent, 12), { o: ao });
    }
    return out;
  },
});

// 9. 答え と みてみよう（やく ときの ちゅうい、たべる ときの ちゅうい）
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), c4 = cue(4), c5 = cue(5), d5 = cueE(5) - c5, c6 = cue(6);
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-440, 2, 'おもちの なかの みずが かわった もの', { size: 50, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['みずが すいじょうきに', C.blueUi], ['かさが やく1700ばい', MP.heatDk], ['のびる あみの めが とじこめる', MP.starchDk]], t, 960, 660, { start: 2.6, step: 1.3, size: 36, gap: 30 });
      out += g(a, { o: aO });
    }
    const row = (ic, s1, s2, col, y, st, size = 38) => pop(ic + (s2 ? text(80, -30, s1, { size, w: 900, anchor: 'start', fill: col }) + text(80, 30, s2, { size, w: 900, anchor: 'start', fill: col }) : text(80, 2, s1, { size, w: 900, anchor: 'start', fill: col })), t, st, 1000, y);
    // みてみよう：おとなが やく ところを、はなれて みる
    const bO = win(t, c1 - 0.3, c4 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 190);
      let q = `<clipPath id="lkk"><rect x="70" y="270" width="860" height="540" rx="28"/></clipPath><rect x="70" y="270" width="860" height="540" rx="28" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#lkk)"><rect x="70" y="270" width="860" height="540" fill="${MP.wall}"/><rect x="70" y="700" width="860" height="110" fill="${MP.counter}"/><rect x="70" y="700" width="860" height="10" fill="${MP.counterDk}"/>`;
      const TX = 450, TY = 544, TW = 480, TH = 300, G = toasterGeo(TX, TY, TW, TH);
      const xa = G.wx + G.ww * 0.27, xb = G.wx + G.ww * 0.73;
      const lb = prog(t, c2 + 0.2, 0.3), wt = (x, str) => text(x, G.rackY + 34, str, { size: 27, w: 900, fill: '#fff' });
      const inner = monaka(xa - 8, G.rackY - 4, 104, 36, 0, { sw: 4 }) + mochiBlock(xb - 8, G.rackY - 4, 104, 36, { sw: 4 }) + g(wt(xa, 'きりこみ あり') + wt(xb, 'なし'), { o: lb });
      q += toaster(TX, TY, TW, TH, t, 1, inner, 'lkt') + grownup(140, 706, 1.25) + `</g>`;
      q += pop(big(0, 0, '？', 64, C.yellow, { stroke: C.ink, sw: 10 }), t, c2 + d2 * 0.45, xa, G.wy + 70) + pop(big(0, 0, '？', 64, C.yellow, { stroke: C.ink, sw: 10 }), t, c2 + d2 * 0.45 + 0.3, xb, G.wy + 70);
      q += kidShow('S', t, 850, 716, { s: 0.42, start: c1 + 0.2, n: 0, enter: 'pop', bubble: false, pose: 'pointL', look: [-8, -5], eyes: 'wide' });
      q += g(`<line x1="716" y1="762" x2="786" y2="762" stroke="${C.accent}" stroke-width="8" stroke-linecap="round"/><path d="M 704 762 l 26 -16 v 32 Z M 798 762 l -26 -16 v 32 Z" fill="${C.accent}"/>`, { o: prog(t, c1 + d1 * 0.55, 0.3) }) + pop(badge('はなれて みる', { fill: C.accent, size: 36 }), t, c1 + d1 * 0.55, 752, 336);
      q += row(g(eyeIcon(0.24), {}), 'おとなが やく ところを、', 'まどから はなれて みる', C.ink, 350, c1 + 0.1);
      q += row(text(0, 4, '？', { size: 70, w: 900, fill: C.ochre }), 'きりこみ あり・なし、', 'どこから ふくらむか くらべる', C.ink, 530, c2 + 0.1);
      q += row(warnIcon(0.62), 'やくのは おとな。やきたては あつい', 'さわらない・かおを ちかづけない', C.red, 710, c3 + 0.1);
      out += g(b + q, { o: bO });
    }
    // たべる ときは
    const eO = prog(t, c4 - 0.2, 0.5);
    if (eO > 0) {
      let e = pop(g(warnIcon(0.8), { x: -470 }) + text(-400, 2, 'おもちは のどに つまりやすい', { size: 62, w: 900, anchor: 'start', fill: C.red }), t, c4, 1010, 230);
      const cardAt = (x, st, ic, s1) => pop(card(400, 400) + ic + ctext(0, 150, s1, { size: 38, w: 900 }), t, st, x, 580);
      // のどに つまりやすい：おさらの やいた おもち（カードが 出たら 消える）
      const po = win(t, c4 + 0.4, c5 - 0.1, 0.4);
      if (po > 0) e += g(`<ellipse cx="0" cy="96" rx="330" ry="50" fill="#fff" stroke="${C.ink}" stroke-width="7"/><ellipse cx="0" cy="90" rx="230" ry="30" fill="#f1ece2"/>` + puffMochi(-24, 96, 300, 90, 1, { hk: 0.5 }), { x: 960, y: 560, o: po });
      const pieces = [-96, 0, 96].map((x, i) => mochiBlock(x - 8, i === 1 ? -4 : 34, 70, 44, { sw: 5 })).join('') + `<path d="M -48 -86 V 50 M 48 -86 V 50" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.0"/>`;
      const cup = `<path d="M -70 -104 H 70 L 58 30 Q 56 44 42 44 H -42 Q -56 44 -58 30 Z" fill="#7fb59a" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><ellipse cx="0" cy="-104" rx="70" ry="16" fill="#b9d37c" stroke="${C.ink}" stroke-width="7"/><rect x="-36" y="44" width="72" height="12" rx="5" fill="${C.ink}"/>` + drop(104, -70, 15, 1) + drop(126, -20, 11, 1);
      e += cardAt(300, c5 + 0.1, g(pieces, { y: -30 }), 'ちいさく きる');
      e += cardAt(740, c5 + d5 * 0.3, g(cup, { y: -20 }), 'のどを しめらせる');
      e += cardAt(1180, c5 + d5 * 0.72, `<g transform="translate(0 90) scale(0.62)">${brother(NOW.t, { eyes: 'smile', talk: 0.8 })}</g>` + big(120, -110, 'もぐ', 36, C.ochre, { r: 10, sw: 8 }) + big(-124, -70, 'もぐ', 36, C.ochre, { r: -10, sw: 8 }), 'よく かむ');
      e += cardAt(1620, c6 + 0.1, grownup(-56, 96, 1.0) + `<g transform="translate(70 96) scale(0.4)">${sister(NOW.t, { eyes: 'smile' })}</g>`, 'おとなと いっしょに');
      out += g(e, { o: eO });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「おこめ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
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
