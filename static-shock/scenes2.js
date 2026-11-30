
// みのまわり図鑑 動画「ふゆに ドアを さわると、どうして バチッと なるの？」（せいでんき）
// 出どころ：everyday-trivia trivia/static-shock-door.md（絵の見本：assets/figures-static.js、メモ：ideas/notes/static-shock.md）
// 色の約束：プラス＝あか、マイナス（でんし）＝あお、ひばな＝きいろ、みずの つぶ＝みずいろ

// ---------- せいでんきの道具 ----------
const ST = {
  plus: '#e2574c', minus: '#3f7fd0', spark: '#ffd84a', sparkDk: '#e0a400', water: '#8fc7ea', waterDk: '#5aa5d6',
  wall: '#f3e6cf', wallDk: '#e7d6b6', wood: '#8a6240', floor: '#c79b6b', floorDk: '#b08455',
  door: '#cfa06c', doorDk: '#ad7f4c', metal: '#bcc3c9', metalDk: '#7f888f',
  carpet: '#9a8fca', carpetDk: '#7d72b0', sweater: '#e0715f', sweaterDk: '#c25a49', rubber: '#4a4a48', pants: '#35657f',
  skin: '#f6d6bd', skinSh: '#ecc0a2', hair: '#3a2a22', gold: '#e9c15a', goldDk: '#c79a2e',
  humid: '#dcecf5', dry: '#f8ead6', cloud: '#7d8794', cloudDk: '#5f6975',
};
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
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okMark = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="40" fill="#3d9a5c"/><circle r="20" fill="none" stroke="#fff" stroke-width="9"/></g>`;
const ngMark = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="40" fill="#c94435"/><path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`;
// 大きな文字（ふちつき）
const big = (x, y, str, size, fill, { o = 1, r = 0, s = 1, stroke = C.ink, sw = 14 } = {}) => g(text(0, 0, str, { size, w: 900, fill, extra: `stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` }), { x, y, o, r, s });
// 左にアイコンをつけたバッジ（アイコンは バッジの外、左どなり）
const badgeIc = (ic, str, o = {}) => { const size = o.size || 40, w = tw(str, size, 700, 0.04) + (o.pad ?? 34) * 2; return g(ic, { x: -w / 2 - 58 }) + badge(str, o); };
// ＋ と − のつぶ（プラス＝あか、マイナス＝あお）
const sign = (x, y, plus, r = 22, o = 1) => o <= 0 ? '' : `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}" fill="${plus ? ST.plus : ST.minus}"/><path d="M ${x - r * 0.5} ${y} h ${r} ${plus ? `M ${x} ${y - r * 0.5} v ${r}` : ''}" stroke="#fff" stroke-width="${r * 0.28}" stroke-linecap="round"/></g>`;
// ひばな（ぎざぎざ）。(x1, y1) から (x2, y2) へ
function spark(x1, y1, x2, y2, w = 10, seed = 0, o = 1) {
  if (o <= 0) return '';
  const n = 5, dx = (x2 - x1) / n, dy = (y2 - y1) / n, len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  let d = `M ${x1} ${y1}`;
  for (let i = 1; i < n; i++) { const a = (i % 2 ? 1 : -1) * Math.max(w * 1.6, len * 0.09) * (0.6 + 0.8 * rnd(i, seed)); d += ` L ${(x1 + dx * i + nx * a).toFixed(1)} ${(y1 + dy * i + ny * a).toFixed(1)}`; }
  d += ` L ${x2} ${y2}`;
  return `<g opacity="${o}"><path d="${d}" fill="none" stroke="${ST.spark}" stroke-width="${w * 3}" stroke-linejoin="round" stroke-linecap="round" opacity="0.5" filter="url(#soft)"/>` +
    `<path d="${d}" fill="none" stroke="${ST.sparkDk}" stroke-width="${w * 1.5}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff8c9" stroke-width="${w * 0.7}" stroke-linejoin="round" stroke-linecap="round"/></g>`;
}
// ひかりの ぎざぎざ（バチッの まわり）
const burst = (x, y, r, o = 1) => o <= 0 ? '' : `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="#fff3a8" opacity="0.7" filter="url(#glow)"/>` +
  [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k / 8 * Math.PI * 2 + 0.35, r1 = r * (k % 2 ? 0.62 : 0.5), r2 = r * (k % 2 ? 0.86 : 1.05); return `<line x1="${(x + Math.cos(a) * r1).toFixed(1)}" y1="${(y + Math.sin(a) * r1).toFixed(1)}" x2="${(x + Math.cos(a) * r2).toFixed(1)}" y2="${(y + Math.sin(a) * r2).toFixed(1)}" stroke="${ST.sparkDk}" stroke-width="${Math.max(5, r * 0.09)}" stroke-linecap="round"/>`; }).join('') + `</g>`;
// きんぞくの ドアノブ（まえから）
const knob = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 1.36}" fill="${ST.metalDk}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${ST.metal}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#lampshine)" opacity="0.9"/><circle cx="${x - r * 0.34}" cy="${y - r * 0.36}" r="${r * 0.2}" fill="#fff" opacity="0.85"/>`;
// ドア（まえから）。(x, y) は左上
function door(x, y, w, h, kx, ky, kr) {
  let o = `<rect x="${x - 22}" y="${y - 22}" width="${w + 44}" height="${h + 22}" fill="${ST.wood}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ST.door}"/>`;
  o += `<rect x="${x + w * 0.14}" y="${y + h * 0.07}" width="${w * 0.72}" height="${h * 0.36}" rx="12" fill="none" stroke="${ST.doorDk}" stroke-width="9"/><rect x="${x + w * 0.14}" y="${y + h * 0.56}" width="${w * 0.72}" height="${h * 0.36}" rx="12" fill="none" stroke="${ST.doorDk}" stroke-width="9"/>`;
  return o + knob(kx, ky, kr);
}
// ひとさしゆびを のばした て（左を さす）。(x, y) は ゆびさき。うでは 右へ のびる
function handL(x, y, s = 1, { sleeve = ST.sweater, len = 1500 } = {}) {
  let o = `<rect x="330" y="-92" width="${len}" height="204" rx="50" fill="${sleeve}"/><rect x="300" y="-106" width="74" height="232" rx="26" fill="${mix(sleeve, '#000000', 0.16)}"/>`;
  o += `<rect x="120" y="-80" width="210" height="184" rx="64" fill="${ST.skin}"/>`;
  o += `<rect x="150" y="-112" width="140" height="52" rx="26" fill="${ST.skin}" stroke="${ST.skinSh}" stroke-width="4" transform="rotate(-10 220 -86)"/>`;
  o += `<rect x="0" y="-36" width="250" height="62" rx="31" fill="${ST.skin}"/><rect x="8" y="-33" width="42" height="24" rx="12" fill="#fdeee2"/>`;
  o += [0, 1, 2].map(i => `<rect x="${134 + i * 6}" y="${22 + i * 28}" width="${120 - i * 10}" height="36" rx="18" fill="${ST.skin}" stroke="${ST.skinSh}" stroke-width="4"/>`).join('');
  return g(o, { x, y, s });
}
// かぎを にぎった て。(x, y) は かぎの さき
function handKey(x, y, s = 1, { sleeve = '#5f8fb5', len = 1500 } = {}) {
  let o = `<rect x="470" y="-96" width="${len}" height="204" rx="50" fill="${sleeve}"/><rect x="440" y="-110" width="74" height="232" rx="26" fill="${mix(sleeve, '#000000', 0.16)}"/>`;
  o += `<rect x="0" y="-12" width="210" height="24" rx="8" fill="${ST.gold}"/><path d="M 22 10 v 26 h 22 v -26 Z M 62 10 v 18 h 20 v -18 Z M 100 10 v 28 h 22 v -28 Z" fill="${ST.gold}"/><circle cx="246" cy="0" r="60" fill="${ST.gold}" stroke="${ST.goldDk}" stroke-width="6"/><circle cx="232" cy="0" r="15" fill="#fff8e0"/>`;
  o += `<rect x="270" y="-78" width="200" height="180" rx="64" fill="${ST.skin}"/>`;
  o += `<rect x="212" y="-58" width="150" height="52" rx="26" fill="${ST.skin}" stroke="${ST.skinSh}" stroke-width="4"/>`;
  o += [0, 1, 2, 3].map(i => `<rect x="${226 + i * 14}" y="${2 + i * 26}" width="${130 - i * 8}" height="34" rx="17" fill="${ST.skin}" stroke="${ST.skinSh}" stroke-width="4"/>`).join('');
  return g(o, { x, y, s });
}
// よこむきの こども（右を むいて あるく）。(x, y) は 足もと。ph は あるく位相、amp は あしの ふれ（0 で とまる）
function walker(x, y, s, ph, amp = 1) {
  const a = Math.sin(ph) * 26 * amp, up = v => Math.max(0, v) * 14 * amp;
  const leg = (ang, lift, back) => `<g transform="translate(0 ${-150 - lift}) rotate(${ang})"><rect x="-18" y="-10" width="36" height="140" rx="17" fill="${back ? '#2c5269' : ST.pants}"/><path d="M -22 124 h 46 q 30 0 30 26 h -76 Z" fill="${back ? '#b04a3c' : '#d85f4f'}"/><rect x="-24" y="146" width="80" height="14" rx="5" fill="${ST.rubber}"/></g>`;
  let o = leg(-a, up(Math.cos(ph)), true);
  o += `<g transform="translate(0 -300) rotate(${a * 0.8})"><rect x="-15" y="0" width="30" height="118" rx="15" fill="${ST.sweaterDk}"/><circle cx="0" cy="122" r="17" fill="${ST.skinSh}"/></g>`;
  o += `<rect x="-56" y="-336" width="112" height="200" rx="48" fill="${ST.sweater}"/><path d="M -56 -160 h 112" stroke="${ST.sweaterDk}" stroke-width="10"/>`;
  o += leg(a, up(-Math.cos(ph)), false);
  o += `<g transform="translate(0 -300) rotate(${-a * 0.8})"><rect x="-15" y="0" width="30" height="118" rx="15" fill="${ST.sweaterDk}"/><circle cx="0" cy="122" r="17" fill="${ST.skin}"/></g>`;
  o += `<g transform="translate(6 -404)"><circle r="68" fill="${ST.skin}"/><circle cx="66" cy="8" r="9" fill="${ST.skin}"/><path d="M 62 -30 Q 50 -74 -4 -72 Q -72 -70 -70 0 Q -70 34 -48 54 Q -46 6 -20 -20 Q 18 -46 62 -30 Z" fill="${ST.hair}"/>` +
    `<ellipse cx="34" cy="2" rx="8" ry="10" fill="${ST.hair}"/><circle cx="37" cy="-2" r="3" fill="#fff"/><path d="M 30 32 Q 42 40 54 30" fill="none" stroke="${ST.hair}" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="26" r="11" fill="#f2a99a" opacity="0.75"/><circle cx="-34" cy="6" r="13" fill="${ST.skinSh}"/></g>`;
  return g(o, { x, y, s });
}
// みずの つぶ
const drop = (x, y, s = 1, o = 1) => o <= 0 ? '' : `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" d="M 0 -30 Q 22 -4 22 10 A 22 22 0 0 1 -22 10 Q -22 -4 0 -30 Z" fill="${ST.water}" stroke="${ST.waterDk}" stroke-width="3" opacity="${o}"/>`;
// ゆきの けっしょう（かんたん）
const flake = (x, y, r, col = '#fff', o = 1) => `<g transform="translate(${x} ${y})" opacity="${o}">${[0, 60, 120].map(a => `<line x1="${-r}" y1="0" x2="${r}" y2="0" stroke="${col}" stroke-width="${r * 0.22}" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>`;
// いなずま。(x, y) から下へ h
function bolt(x, y, h, o = 1, w = null, col = ST.spark) {
  if (o <= 0) return '';
  const k = h / 80, u = 10 * (w ?? k * 0.8);
  const d = `M ${x} ${y} l ${-1.0 * u} ${30 * k} h ${1.2 * u} l ${-1.2 * u} ${30 * k} h ${1.2 * u} l ${-1.4 * u} ${20 * k} l ${2.6 * u} ${-28 * k} h ${-1.2 * u} l ${1.2 * u} ${-26 * k} h ${-1.2 * u} l ${0.8 * u} ${-26 * k} Z`;
  return `<path d="${d}" fill="${col}" stroke="${ST.sparkDk}" stroke-width="${Math.max(3, 0.22 * u)}" stroke-linejoin="round" opacity="${o}"/>`;
}
// へやの かべと ゆか
const roomBg = (fy = 850) => `<rect width="1920" height="1080" fill="${ST.wall}"/><rect x="0" y="${fy}" width="1920" height="${1080 - fy}" fill="${ST.floor}"/><rect x="0" y="${fy - 8}" width="1920" height="16" fill="${ST.floorDk}"/>`;
// ふゆの まど（ゆきが ふっている）。(x, y) は左上
function winterWindow(x, y, w, h, t, id) {
  let o = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#b9cfe0"/>`;
  o += `<path d="M ${x} ${y + h * 0.78} Q ${x + w * 0.3} ${y + h * 0.62} ${x + w * 0.6} ${y + h * 0.76} T ${x + w} ${y + h * 0.7} V ${y + h} H ${x} Z" fill="#f4f8fb"/>`;
  for (let i = 0; i < 18; i++) { const f = (t * (0.10 + rnd(i, 5) * 0.06) + rnd(i, 6)) % 1; o += `<circle cx="${(x + rnd(i, 7) * w + Math.sin(t * 1.2 + i) * 8).toFixed(1)}" cy="${(y + f * h).toFixed(1)}" r="${5 + rnd(i, 8) * 4}" fill="#fff" opacity="0.9"/>`; }
  o += `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${ST.wood}" stroke-width="20"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${ST.wood}" stroke-width="12"/><rect x="${x - 24}" y="${y + h + 6}" width="${w + 48}" height="20" rx="6" fill="${ST.wood}"/>`;
  return o;
}

// 1. つかみ：ふゆ、ドアノブに てを のばすと バチッ！（さわる まえに ひばな）
SCENES.push({
  id: 'hook',
  draw(t) {
    const KX = 990, KY = 470, KR = 38, c0 = cue(0), d0 = cueE(0) - c0, tZ = c0 + d0 * 0.78, c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = roomBg() + winterWindow(1400, 130, 380, 250, t, 'hwin') + topBadge();
    out += door(640, 90, 420, 760, KX, KY, KR);
    // て：右から のびる → バチッで ひっこめる
    const RIM = KX + Math.round(KR * 1.36), stopX = RIM + 44, appr = eo(prog(t, 0.4, tZ - 0.45)), back2 = eo(prog(t, tZ + 0.3, 0.22));
    const hx = lerp(lerp(1700, stopX, appr), stopX + 150, back2) + (t > tZ + 0.3 && t < tZ + 1.1 ? Math.sin(t * 60) * 6 * (1 - (t - tZ - 0.3) / 0.8) : 0);
    out += handL(hx, KY, 0.6);
    // ひばな
    const zo = t >= tZ && t < tZ + 0.32 ? 1 : 0;
    if (zo) out += burst((RIM + stopX) / 2, KY, 90, 1) + spark(RIM - 4, KY, stopX, KY, 5, Math.floor(t * 30));
    out += `<rect width="1920" height="1080" fill="#fffbe0" opacity="${t >= tZ ? 0.35 * clamp(1 - (t - tZ) / 0.35) : 0}"/>`;
    out += pop(big(0, 0, 'バチッ！', 130, ST.spark), t, tZ, 1380, 680, { end: c2 - 0.2, d: 0.3 });
    // おとうとの かお（まるい まどの なか）
    const eyes = t > tZ && t < tZ + 3.2 ? 'wide' : 'open', RX = 270, RY = 610, RR = 178;
    out += `<clipPath id="hface"><circle cx="${RX}" cy="${RY}" r="${RR}"/></clipPath><circle cx="${RX}" cy="${RY}" r="${RR + 12}" fill="#fff" filter="url(#shadow)"/><circle cx="${RX}" cy="${RY}" r="${RR}" fill="${ST.wallDk}"/>`;
    out += `<g clip-path="url(#hface)">${kidShow('B', t, RX, RY + 272, { s: 0.9, start: 0, n: 0, eyes, look: [8, -2], bubble: false, mouth: t > tZ && t < tZ + 3.2 ? 'o' : null })}</g>`;
    out += talkBubble('B', 480, 372, 296, 536, 50);
    // スローで もういちど：さわる まえに ひばなが とぶ
    const zO = win(t, c2 + 0.1, c3 - 0.2, 0.35);
    if (zO > 0) {
      const ZX = 1500, ZY = 440, ZR = 250, cyc = 2.4, ph = ((t - c2 - 0.3) % cyc + cyc) % cyc, GAP = 84;
      const fx = ZX - 60 + GAP + (1 - eo(clamp(ph / 0.9))) * 130, on = ph > 0.9 && ph < 1.7;
      let z = `<circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="${ST.wall}" stroke="#fff" stroke-width="12"/><clipPath id="hz"><circle cx="${ZX}" cy="${ZY}" r="${ZR - 6}"/></clipPath><g clip-path="url(#hz)">`;
      z += `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="140" height="${ZR * 2}" fill="${ST.door}"/>` + knob(ZX - 150, ZY, 66) + handL(fx, ZY, 0.95, { len: 600 });
      if (on) z += burst(ZX - 60 + GAP / 2, ZY, 80, 0.9) + spark(ZX - 64, ZY, ZX - 60 + GAP, ZY, 6, Math.floor(t * 14));
      z += `</g>`;
      z += `<path d="M ${ZX - 60} ${ZY + 84} v 26 h ${GAP} v -26" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` + ctext(ZX - 60 + GAP / 2, ZY + 148, 'すきま', { size: 40, w: 900 });
      z += g(badge('スロー', { fill: C.blueUi, size: 34 }), { x: ZX, y: ZY - ZR + 2 });
      out += `<line x1="${KX + 60}" y1="${KY - 40}" x2="${ZX - ZR + 30}" y2="${ZY - 130}" stroke="#fff" stroke-width="5" stroke-dasharray="12 12" opacity="${zO}"/><line x1="${KX + 60}" y1="${KY + 40}" x2="${ZX - ZR + 30}" y2="${ZY + 130}" stroke="#fff" stroke-width="5" stroke-dasharray="12 12" opacity="${zO}"/>`;
      out += g(z, { o: zO });
      out += pop(badge('さわる まえに ひばなが とぶ', { fill: ST.spark, color: C.ink, size: 42 }), t, c2 + (cueE(2) - c2) * 0.25, ZX - 20, ZY + ZR + 62, { end: c3 - 0.2 });
    }
    // なつや あめの ひは、あまり おきない
    const sunIc = `<circle r="44" fill="#ffb92e"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(k => `<line x1="0" y1="-62" x2="0" y2="-84" stroke="#ffb92e" stroke-width="12" stroke-linecap="round" transform="rotate(${k * 45})"/>`).join('');
    const rainIc = `<path d="M -84 10 A 84 84 0 0 1 84 10 Z" fill="${C.blueUi}"/><path d="M 0 10 V 78 Q 0 96 -18 92" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>` + [[-70, -70], [10, -96], [80, -66]].map(([x, y]) => drop(x, y, 0.6)).join('');
    out += pop(card(640, 330) + g(sunIc, { x: -160, y: -30 }) + text(-160, 112, 'なつ', { size: 46, w: 900 }) + g(rainIc, { x: 160, y: -30 }) + text(160, 112, 'あめの ひ', { size: 46, w: 900 }), t, c3 + 0.3, 1560, 238, { end: c4 - 0.2 });
    out += pop(badge('あまり おきない', { fill: C.blueUi, size: 50, pad: 44 }), t, c3 + (cueE(3) - c3) * 0.55, 1475, 660, { end: c4 - 0.2 });
    // ふゆ ＋ ドア → バチッ … どうして？
    out += pop(card(900, 200) + g(flake(0, 0, 36, C.blueUi), { x: -390 }) + text(-270, 4, 'ふゆ', { size: 60, w: 900, fill: C.blueUi }) + text(-150, 0, '＋', { size: 56, w: 900, fill: C.muted }) +
      text(-40, 4, 'ドア', { size: 60, w: 900, fill: ST.doorDk }) + g(arrow2(50, 0, 120, 0, C.muted, 10), {}) + text(250, 4, 'バチッ', { size: 64, w: 900, fill: '#d49a00' }) + text(400, 4, '？', { size: 100, w: 900, fill: C.ochre }), t, c4 + 0.5, 1340, 690, { end: cueE(4) + 0.6 });
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ふゆに ドアを さわると、</text>`, { x: 960, y: 410, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="#d49a00">バチッ</tspan>と なるの？</text>`, { x: 960, y: 590, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(knob(-150, 0, 44) + burst(-10, 0, 70) + spark(-100, 0, 80, 0, 6, 3) + g(handL(0, 0, 0.42, { len: 260 }), { x: 84 }), t, t0 + 1.8, 900, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと おもう？', { size: 84, w: 900 }), t, 0.3, 900, 210);
    const opts = [['①', 'からだに たまった でんきが、とびうつる'], ['②', 'ドアノブに、でんきが ながれている'], ['③', 'さむくて、ゆびが ちぢむ']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 50, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('S', t, 1720, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1720, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ものの なかの プラスと マイナス：ふだんは おなじ かず。くっついて はなれると、でんしが ひっこし
SCENES.push({
  id: 'atom',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2, c4 = cue(4);
    const tJoin = c2 + d2 * 0.16, tHop = c2 + d2 * 0.42, tPart = c2 + d2 * 0.76;
    const join = eio(prog(t, tJoin, 0.9)) - eio(prog(t, tPart, 0.9));
    const AX = lerp(560, 710, join), BX = lerp(1360, 1210, join), Y = 420, W = 500, H = 370, R = 28;
    const PAIR = [[-155, -108], [155, -108], [0, 0], [-155, 108], [155, 108]], PO = 32;
    const MOVE = [[1, [-180, 0]], [2, [0, -128]], [4, [0, 128]]];   // A の何番目の でんしが、B の どこへ ひっこすか
    const bo = prog(t, 0.2, 0.4);
    out += g(`<rect x="${AX - W / 2}" y="${Y - H / 2}" width="${W}" height="${H}" rx="40" fill="#f8dfc4" stroke="#e4b98c" stroke-width="8"/><rect x="${BX - W / 2}" y="${Y - H / 2}" width="${W}" height="${H}" rx="40" fill="#dcd6f0" stroke="#b3a8dc" stroke-width="8"/>`, { o: bo });
    // つぶ：プラスは うごかない。マイナス（でんし）の 3つが ひっこす
    const pk = i => prog(t, c0 + 0.5 + i * 0.12, 0.3);
    [AX, BX].forEach((X, b) => PAIR.forEach(([px, py], i) => {
      out += sign(X + px - PO, Y + py, true, R, pk(i + b * 5));
      if (b === 0 && MOVE.some(m => m[0] === i)) return;
      out += sign(X + px + PO, Y + py, false, R, pk(i + b * 5 + 0.5));
    }));
    MOVE.forEach(([i, [qx, qy]], k) => {
      const st = tHop + k * d2 * 0.075, h = eio(prog(t, st, 0.6));
      const x = lerp(AX + PAIR[i][0] + PO, BX + qx, h), y = lerp(Y + PAIR[i][1], Y + qy, h) - Math.sin(h * Math.PI) * 80;
      out += (h > 0 && h < 1 ? `<circle cx="${x}" cy="${y}" r="${R + 12}" fill="${ST.minus}" opacity="0.3" filter="url(#soft)"/>` : '') + sign(x, y, false, R, pk(i + 0.5));
    });
    // なまえ
    out += pop(sign(-170, 0, true, 26) + text(-130, 2, 'プラスの つぶ', { size: 46, w: 900, anchor: 'start', fill: ST.plus }), t, c0 + d0 * 0.3, 760, 680, { end: c4 - 0.3 });
    out += pop(sign(-190, 0, false, 26) + text(-150, 2, 'マイナスの つぶ', { size: 46, w: 900, anchor: 'start', fill: ST.minus }), t, c0 + d0 * 0.62, 1240, 680, { end: c4 - 0.3 });
    out += pop(badge('おなじ かず ＝ つりあっている', { fill: C.accent, size: 46, pad: 44 }), t, c1 + 0.5, 1000, 780, { end: c2 - 0.2 });
    // くっつく → ひっこし → はなれる
    out += pop(badge('くっつく', { fill: C.ochre, size: 44 }), t, tJoin + 0.4, 960, 170, { end: tHop - 0.1 });
    out += pop(badge('はなれる', { fill: C.ochre, size: 44 }), t, tPart + 0.1, 960, 170, { end: tPart + 2.0 });
    const ho = win(t, tHop - 0.1, tPart, 0.25);
    out += g(arrow2(820, 196, 1100, 196, ST.minus, 12) + ctext(960, 146, 'ひっこし', { size: 46, w: 900, fill: ST.minus }), { o: ho });
    out += pop(badge('マイナスの つぶ ＝「でんし」', { fill: ST.minus, size: 44, pad: 40 }), t, c2 + d2 * 0.5, 1100, 782, { end: c4 - 0.3 });
    // はなれた あと：へった ほうは プラス、ふえた ほうは マイナス
    out += pop(badge('プラスが おおい', { fill: ST.plus, size: 40 }), t, tPart + 1.1, 560, 180, { end: 1e9 });
    out += pop(badge('マイナスが おおい', { fill: ST.minus, size: 40 }), t, tPart + 1.5, 1360, 180, { end: 1e9 });
    // カメレオン
    out += kidShow('K', t, 170, 850, { s: 0.56, start: cue(3) - 0.9, n: 0, bubble: false, mouth: lineOf('K') ? 'open' : 'smile' });
    out += talkBubble('K', 480, 790, 262, 770, 44);
    // つりあいが くずれる ＝ せいでんき
    out += pop(badge('つりあいが くずれる ＝ せいでんき', { fill: C.ochre, size: 58, pad: 54 }), t, c4 + (cueE(4) - c4) * 0.45, 1060, 730);
    return out;
  },
});

// 4. あるくと たまる：くつと ゆかが くっついて はなれる。ゴムの くつぞこは でんきを とおしにくい
SCENES.push({
  id: 'walk',
  draw(t) {
    const FY = 770, c0 = cue(0), c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2, S = 0.78;
    const tStop = c2 - 0.5, tw0 = 0.3, wt = clamp(t, tw0, tStop) - tw0, ph = wt * 6.2, amp = clamp((tStop - t) / 0.4);
    const stride = 2 * 140 * S * Math.sin(26 * Math.PI / 180), dist = wt * 6.2 / Math.PI * stride;
    const X = lerp(330, 640, eio(prog(t, tw0, tStop - tw0)));
    let out = `<rect width="1920" height="1080" fill="${ST.wall}"/>`;
    // かべの もの（ゆかと いっしょに うしろへ ながれる）
    const sc = dist - (X - 330), scEnd = (tStop - tw0) * 6.2 / Math.PI * stride - (640 - 330);
    for (let k = -1; k < 9; k++) {
      const x = k * 940 + (scEnd - sc) + 900 - 940 * 4;
      if (x < -500 || x > 2300) continue;
      out += k % 2 === 0 ? winterWindow(x, 130, 320, 230, t, 'ww' + (k + 1)) : `<rect x="${x + 60}" y="160" width="200" height="160" rx="6" fill="#fff" stroke="${ST.wood}" stroke-width="16"/><circle cx="${x + 130}" cy="230" r="34" fill="#f6b500"/><path d="M ${x + 76} 304 l 60 -60 l 44 40 l 30 -24 l 34 44 Z" fill="${C.accent}"/>`;
    }
    out += `<rect x="0" y="${FY - 26}" width="1920" height="26" fill="${ST.wallDk}"/><rect x="0" y="${FY}" width="1920" height="${1080 - FY}" fill="${ST.carpet}"/>`;
    for (let i = -1; i < 34; i++) { const x = i * 60 - ((sc % 60) + 60) % 60; out += `<path d="M ${x} ${FY + 26} l 10 -14 l 10 14 M ${x + 30} ${FY + 62} l 10 -14 l 10 14" fill="none" stroke="${ST.carpetDk}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; }
    out += topBadge();
    // ゆかに のこる プラス（あしあと）
    const nStep = Math.floor(ph / Math.PI);
    for (let k = Math.max(1, nStep - 9); k <= nStep; k++) { const x = X - (dist - k * stride) + 20; if (x > -40) out += sign(x, FY + 26, true, 17, 0.95); }
    out += walker(X, FY + 14, S, ph, amp);
    // からだに たまる でんし
    const BODY = [[-24, -300], [24, -272], [-22, -228], [24, -196], [-30, -440], [14, -464], [-2, -164], [0, -330]];
    const nB = Math.min(BODY.length, Math.floor(nStep / 2));
    BODY.forEach(([bx, by], i) => { if (i < nB) { const k = back(prog(ph / Math.PI, (i + 1) * 2, 0.6)); out += g(sign(0, 0, false, 15), { x: X + bx * S + Math.sin(t * 5 + i) * 2, y: FY + 14 + by * S, s: Math.max(k, 0.001) }); } });
    // 大きく見た図（くつの うらと ゆか）
    const ZX = 1440, ZY = 430, ZR = 270, mB = prog(t, c2 - 0.2, 0.5);
    const zo = prog(t, c0 + 0.5, 0.4);
    if (zo > 0) {
      const cyc = 2.0, q = ((t - c0 - 0.6) % cyc + cyc) % cyc, down = mB > 0 ? 1 : q < 0.9 ? eo(clamp(q / 0.25)) : 1 - eio(clamp((q - 0.9) / 0.5)), lift = (1 - down) * 96;
      const CY = ZY + 120, SY = CY - 44 - lift;   // CY: カーペットの上。SY: くつぞこの上
      let z = `<circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="${ST.wall}" stroke="#fff" stroke-width="12"/><clipPath id="wz"><circle cx="${ZX}" cy="${ZY}" r="${ZR - 6}"/></clipPath><g clip-path="url(#wz)">`;
      z += `<rect x="${ZX - ZR}" y="${CY}" width="${ZR * 2}" height="${ZR}" fill="${ST.carpet}"/>` + [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => `<path d="M ${ZX + i * 56} ${CY + 20} l 12 -18 l 12 18" fill="none" stroke="${ST.carpetDk}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
      // あし と くつ（つまさきは 右）
      z += `<rect x="${ZX - 150}" y="${SY - 420}" width="130" height="330" fill="${ST.pants}"/>`;
      z += `<path d="M ${ZX - 170} ${SY} v -80 q 0 -40 40 -40 h 110 q 30 0 60 30 l 90 44 q 44 22 44 46 Z" fill="#d85f4f"/><path d="M ${ZX - 60} ${SY - 96} l 60 44 M ${ZX - 20} ${SY - 112} l 60 44" stroke="#fff3df" stroke-width="9" stroke-linecap="round"/>`;
      z += `<rect x="${ZX - 180}" y="${SY}" width="370" height="44" rx="12" fill="${ST.rubber}"/>`;
      const EX = [-110, 0, 110];
      if (mB <= 0) {
        // くっつくと、ゆかの でんしが くつぞこへ。はなれると、ゆかに プラスが のこる
        const mv = eo(clamp((q - 0.3) / 0.45)), got = q >= 0.3;
        EX.forEach((ex, i) => {
          z += sign(ZX + ex - 24, CY + 62, true, 19, 1);
          z += sign(ZX + ex + 24, got ? lerp(CY + 62, SY + 22, mv) : CY + 62, false, 19, q > 1.75 ? 1 - (q - 1.75) / 0.25 : 1);
        });
      } else {
        // ゴムの くつぞこ：からだの でんしは ゆかへ おりられない
        EX.forEach(ex => { z += sign(ZX + ex - 24, CY + 62, true, 19, 1); });
        for (let i = 0; i < 5; i++) {
          const f = ((t - c2) * 0.55 + i / 5) % 1, yy = f < 0.5 ? lerp(SY - 330, SY - 124, eo(f / 0.5)) : lerp(SY - 124, SY - 330, eio((f - 0.5) / 0.5));
          z += sign(ZX - 124 + (i % 3) * 38, yy, false, 17, mB);
        }
        z += `<rect x="${ZX - 184}" y="${SY - 4}" width="378" height="52" rx="14" fill="none" stroke="${ST.spark}" stroke-width="8" opacity="${mB}"/>`;
      }
      z += `</g>`;
      if (mB <= 0) z += g(badge(down > 0.5 ? 'くっつく' : 'はなれる', { fill: C.ochre, size: 40 }), { x: ZX, y: ZY - ZR + 4 });
      else z += g(badge('ゴムの くつぞこ', { fill: ST.rubber, size: 40 }), { x: ZX, y: ZY - ZR + 4, o: mB }) + g(ngMark(ZX + 96, SY - 150, 0.9), { o: prog(t, c2 + d2 * 0.55, 0.3) });
      out += `<line x1="${X + 40}" y1="${FY - 10}" x2="${ZX - ZR + 40}" y2="${ZY + 150}" stroke="#fff" stroke-width="5" stroke-dasharray="12 12" opacity="${zo}"/>`;
      out += g(z, { o: zo });
    }
    out += pop(badge('あるく たびに、でんきが たまる', { fill: ST.minus, size: 44, pad: 40 }), t, c1 + 0.4, 600, 190, { end: c2 - 0.2 });
    out += pop(badge('でんきを とおしにくい', { fill: ST.rubber, size: 42 }), t, c2 + d2 * 0.25, 600, 170);
    out += pop(badge('ゆかへ にげられない', { fill: C.redUi, size: 42 }), t, c2 + d2 * 0.6, 600, 262);
    return out;
  },
});

// 5. どうして ふゆ？ みずは でんきを とおす。しめった ひは にげる、かわいた ふゆは たまった まま。1500ボルト と 3まん5000ボルト
SCENES.push({
  id: 'winter',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2, c3 = cue(3), d3 = cueE(3) - c3, c4 = cue(4), d4 = cueE(4) - c4;
    // はじめ：どうして ふゆに おおい？ ／ みずは でんきを よく とおす
    const iO = 1 - prog(t, c2 - 0.5, 0.4);
    if (iO > 0) {
      let a = pop(g(flake(-620, 0, 44, C.blueUi) + flake(620, 0, 44, C.blueUi), {}) + text(0, 0, 'どうして ふゆに おおいの？', { size: 80, w: 900 }), t, 0.3, 960, 250);
      const wo = prog(t, c1 - 0.2, 0.4);
      if (wo > 0) {
        let w = `<path d="M 0 -210 Q 150 -30 150 70 A 150 150 0 0 1 -150 70 Q -150 -30 0 -210 Z" fill="${ST.water}" stroke="${ST.waterDk}" stroke-width="8"/><path d="M -84 30 Q -92 100 -30 140" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.7"/>`;
        for (let i = 0; i < 6; i++) { const f = ((t - c1) * 0.42 + i / 6) % 1, x = lerp(-520, 520, f); w += sign(x, 60 + Math.sin(f * Math.PI * 4 + i) * 10, false, 24, Math.min(1, f * 8, (1 - f) * 8)); }
        w += arrow2(-520, 150, -330, 150, ST.minus, 10) + arrow2(330, 150, 520, 150, ST.minus, 10);
        a += g(w, { x: 960, y: 530, o: wo, s: 0.9 });
        a += pop(badge('みずは でんきを よく とおす', { fill: ST.waterDk, size: 50, pad: 46 }), t, c1 + d1 * 0.35, 960, 770);
      }
      out += g(a, { o: iO });
    }
    // 2まいの え：しめった ひ ／ かわいた ふゆの ひ
    const PW = 820, PY = 130, PH = 700, KY = 770, KS = 1.12;
    const CHG = [[0, -380], [-74, -350], [74, -350], [-24, -158], [24, -130], [-70, -168], [70, -168], [-20, -92], [22, -90]];
    const panel = (px, humid, st, body) => { const o = prog(t, st, 0.5); return o <= 0 ? '' : g(`<rect x="${px}" y="${PY}" width="${PW}" height="${PH}" rx="36" fill="${humid ? ST.humid : ST.dry}" filter="url(#shadow)"/>` + body, { o }); };
    // しめった ひ
    {
      const px = 60, kx = px + 240;
      let b = '';
      for (let i = 0; i < 16; i++) { const f = (t * 0.05 + rnd(i, 11)) % 1; b += drop(px + 50 + rnd(i, 12) * (PW - 100) + Math.sin(t * 0.9 + i) * 12, PY + 150 + ((rnd(i, 13) + f) % 1) * 480, 0.55 + rnd(i, 14) * 0.35, 0.8); }
      b += `<g transform="translate(${kx} ${KY}) scale(${KS})">${brother(t, { eyes: 'open', mouth: 'smile' })}</g>`;
      // でんしが みずの つぶに のって、すこしずつ にげていく
      CHG.forEach(([cx, cy], i) => {
        const st = c2 + d2 * 0.3 + i * d2 * 0.085, f = i < 7 ? clamp((t - st) / 2.6) : 0, a = 0.15 - rnd(i, 21) * 0.65, dist = eo(f) * 320;
        const x = kx + cx * KS + Math.cos(a) * dist + Math.sin(t * 5 + i) * 2, y = KY + cy * KS + Math.sin(a) * dist * 0.8;
        if (f > 0 && f < 1) b += drop(x, y + 8, 1.25, 0.9 * (1 - f));
        b += sign(x, y, false, 19, f > 0 ? 1 - f : 1);
      });
      b += pop(badge('でんきが にげていく', { fill: ST.waterDk, size: 40 }), t, c2 + d2 * 0.45, px + 580, PY + 170, { end: c4 - 0.2 });
      b += g(badge('しめった ひ', { fill: C.blueUi, size: 44, pad: 40 }), { x: px + PW / 2, y: PY + 56 });
      out += panel(px, true, c2 - 0.2, b);
    }
    // かわいた ふゆの ひ
    {
      const px = 1040, kx = px + 240;
      let b = g(badge('かわいた ふゆの ひ', { fill: C.redUi, size: 44, pad: 40 }), { x: px + PW / 2, y: PY + 56 });
      [[560, 330], [690, 520]].forEach(([x, y], i) => { b += drop(px + x + Math.sin(t * 0.9 + i) * 10, PY + y, 0.6, 0.6); });
      b += `<g transform="translate(${kx} ${KY}) scale(${KS})">${brother(t + 2, { eyes: 'wide', mouth: 'o' })}</g>`;
      CHG.forEach(([cx, cy], i) => { b += sign(kx + cx * KS + Math.sin(t * 7 + i * 1.7) * 3, KY + cy * KS + Math.cos(t * 6 + i) * 3, false, 19, 1); });
      b += pop(badge('たまった まま', { fill: ST.minus, size: 40 }), t, c3 + d3 * 0.5, px + 580, PY + 170, { end: c4 - 0.2 });
      b += pop(text(0, 0, 'からから', { size: 54, w: 900, fill: C.ochre }), t, c3 + d3 * 0.2, px + 580, PY + 290, { end: c4 - 0.2 });
      out += panel(px, false, c3 - 0.3, b);
    }
    // ぼうグラフ：1500ボルト と 3まん5000ボルト（カーペットを あるいた とき）
    const BY = 760, BW = 130, MAX = 430;
    [[60 + 600, 1500, '1500ボルト', C.blueUi, c4 + d4 * 0.42], [1040 + 600, 35000, '3まん5000ボルト', C.redUi, c4 + d4 * 0.72]].forEach(([x, v, label, col, st]) => {
      const k = eo(prog(t, st, 0.9)), h = MAX * v / 35000 * k, o = prog(t, st - 0.2, 0.3);
      out += g(`<line x1="${x - 110}" y1="${BY}" x2="${x + 110}" y2="${BY}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><rect x="${x - BW / 2}" y="${BY - h}" width="${BW}" height="${h}" rx="8" fill="${col}"/>` +
        text(x, BY - h - 44, label, { size: 46, w: 900, fill: col, ls: 0 }), { o });
    });
    out += g(ctext(60 + PW / 2, 804, 'カーペットを あるいた ときの れい', { size: 28, w: 700, fill: C.muted }) + ctext(1040 + PW / 2, 804, 'カーペットを あるいた ときの れい', { size: 28, w: 700, fill: C.muted }), { o: prog(t, c4 + 0.4, 0.4) });
    // おねえちゃん
    out += kidShow('S', t, 960, 850, { s: 0.45, start: cue(5) - 0.9, n: 0, bubble: false });
    out += talkBubble('S', 960, 520, 960, 640, 40);
    return out;
  },
});

// 6. きんぞくに ちかづくと、すきまの くうきを とびこえて いっきに ながれる。いっしゅんで おわる。ちいさな かみなり
SCENES.push({
  id: 'jump',
  draw(t) {
    const KX = 480, KY = 470, KR = 120, EDGE = KX + Math.round(KR * 1.36), c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), c3 = cue(3), d3 = cueE(3) - c3, c4 = cue(4), d4 = cueE(4) - c4, c5 = cue(5);
    let out = `<rect width="1920" height="1080" fill="${ST.wall}"/><rect x="0" y="0" width="760" height="1080" fill="${ST.door}"/><rect x="760" y="0" width="26" height="1080" fill="${ST.wood}"/>`;
    out += `<rect x="90" y="-40" width="560" height="330" rx="14" fill="none" stroke="${ST.doorDk}" stroke-width="10"/><rect x="90" y="660" width="560" height="500" rx="14" fill="none" stroke="${ST.doorDk}" stroke-width="10"/>`;
    out += knob(KX, KY, KR) + topBadge();
    const tS = c1 + d1 * 0.42, tEnd = cueE(2) + 0.2, tTouch = c3 + d3 * 0.5, GAP = 96;
    // て：ちかづく → すきまを のこして とまる → あとで さわる
    const hx = lerp(lerp(1500, EDGE + GAP + 60, eo(prog(t, 0.4, c1 - 0.6))), EDGE + GAP, eio(prog(t, c1, tS - c1))) - eio(prog(t, tTouch, 0.8)) * (GAP + 4);
    out += handL(hx, KY, 1.0);
    // からだに たまった でんし：ひばなと いっしょに、じゅんばんに ドアノブへ とびうつる
    const EL = [[52, -5], [122, -5], [192, -5], [176, 48], [236, -40], [270, 28], [226, 78], [420, -30], [500, 40], [590, -24], [680, 34], [770, -20]];
    const LAND = [[-40, -30], [30, 40], [-60, 50], [50, -50], [0, 0], [-20, 86], [70, 10], [-86, -6], [10, -84], [-70, -70], [60, 76], [-30, 30]];
    EL.forEach(([ex, ey], i) => {
      const st = tS + 0.05 + i * (tEnd - tS - 0.5) / EL.length, f = clamp((t - st) / 0.3);
      const sx = hx + ex + Math.sin(t * 6 + i * 1.3) * 3, sy = KY + ey + Math.cos(t * 5 + i) * 3;
      const x = lerp(sx, KX + LAND[i][0], eo(f)), y = lerp(sy, KY + LAND[i][1], eo(f)) - Math.sin(f * Math.PI) * 26;
      out += sign(x, y, false, 20, (f >= 1 ? clamp(1 - (t - st - 0.3 - 1.4) / 1.2) : 1) * prog(t, 0.3, 0.3));
    });
    // ひばな（スロー）
    const on = t >= tS && t < tEnd;
    if (on) { const fl = 0.75 + 0.25 * Math.sin(t * 31); out += burst(EDGE + GAP / 2, KY, 150, fl * (t < tS + 0.4 ? 1 : 0.55)) + spark(EDGE - 6, KY, hx + 2, KY, 9, Math.floor(t * 12), fl); }
    out += `<rect width="1920" height="1080" fill="#fffbe0" opacity="${t >= tS ? 0.3 * clamp(1 - (t - tS) / 0.4) : 0}"/>`;
    out += pop(badge('でんきが たまった からだ', { fill: ST.minus, size: 44, pad: 40 }), t, c0 + 1.0, 1380, 250, { end: c1 - 0.1 });
    out += tag(KX + 40, KY + 100, 430, 760, 'きんぞくの ドアノブ', win(t, c0 + 1.8, c1 - 0.1, 0.3), { col: ST.metalDk, size: 40 });
    out += pop(badge('スロー', { fill: C.blueUi, size: 36 }), t, tS - 0.5, 1700, 150, { end: tEnd });
    out += pop(big(0, 0, 'バチッ！', 140, ST.spark), t, tS, 1010, 230, { end: tEnd, d: 0.3 });
    out += pop(badge('くうきを とびこえて、いっきに ながれる', { fill: ST.spark, color: C.ink, size: 44, pad: 40 }), t, tS + 0.9, 1260, 720, { end: c2 - 0.1 });
    // すきま（まだ さわっていない）
    const go = win(t, c2 + 0.2, tEnd, 0.3);
    out += g(`<path d="M ${EDGE} ${KY + 110} v 34 h ${GAP} v -34" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: go });
    out += tag(EDGE + GAP / 2, KY + 146, 1000, 720, 'すきま ＝ まだ さわっていない', go, { col: C.redUi, size: 44 });
    // いっしゅんで おわる：ドアノブには でんきが ながれつづけて いない
    out += pop(card(760, 300) + `<rect x="-330" y="-70" width="110" height="140" rx="16" fill="#fff" stroke="${C.ink}" stroke-width="7"/><rect x="-296" y="-34" width="14" height="40" rx="5" fill="${C.ink}"/><rect x="-258" y="-34" width="14" height="40" rx="5" fill="${C.ink}"/>` +
      `<path d="M -220 0 Q -150 -60 -90 0" fill="none" stroke="${C.ink}" stroke-width="8" stroke-dasharray="14 12" stroke-linecap="round"/>` + knob(-40, 0, 44) + ngMark(-150, -24, 0.95) +
      text(60, -34, 'ドアノブに', { size: 40, w: 900, anchor: 'start' }) + text(60, 22, 'でんきは', { size: 40, w: 900, anchor: 'start' }) + text(-330, 112, 'ずっと ながれている わけでは ない', { size: 40, w: 900, anchor: 'start', fill: C.redUi }), t, c3 + 0.3, 1400, 230, { end: c4 - 0.3 });
    out += pop(badge('バチッは いっしゅんで おわり', { fill: C.accent, size: 46, pad: 42 }), t, c3 + d3 * 0.62, 1300, 720, { end: c4 - 0.3 });
    out += pop(text(0, 0, 'しーん', { size: 70, w: 900, fill: C.muted }), t, tTouch + 0.9, 830, 300, { end: c4 - 0.3 });
    // かみなりも おなじ なかま
    const fo = prog(t, c4 - 0.2, 0.5);
    if (fo > 0) {
      let f = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      // かみなり（大きい）
      const cyc = 3.2, q = ((t - c4 - 0.8) % cyc + cyc) % cyc, bo = q < 0.9 ? 1 : 0, CXL = 560;
      let L = `<rect x="-470" y="-330" width="940" height="660" rx="36" fill="#39465c" filter="url(#shadow)"/><rect x="-470" y="250" width="940" height="80" fill="#4f7a58"/><path d="M -470 250 h 940 v 44 q 0 36 -36 36 h -868 q -36 0 -36 -36 Z" fill="#4f7a58"/>`;
      L += bo ? `<circle cx="0" cy="130" r="170" fill="#fff7c8" opacity="0.5" filter="url(#glow)"/>` + bolt(10, 10, 244, 1) : '';
      L += cloud(-180, -70, 1.7, ST.cloudDk, 1) + cloud(30, -110, 2.2, ST.cloud, 1) + cloud(230, -74, 1.7, ST.cloudDk, 1);
      [[-150, -230], [0, -260], [150, -236]].forEach(([x, y]) => { L += sign(x, y, true, 22); });
      [[-230, -60], [-110, -44], [10, -50], [130, -44], [250, -60]].forEach(([x, y]) => { L += sign(x, y, false, 22); });
      f += pop(L + g(badge('かみなり', { fill: C.ink, size: 46, pad: 40 }), { y: -330 }), t, c4, CXL, 478);
      // ドアの バチッ（小さい）
      const q2 = ((t - c4 - 1.4) % cyc + cyc) % cyc, so = q2 < 0.9 ? 1 : 0;
      let Rr = card(660, 460) + `<rect x="-330" y="-230" width="170" height="460" rx="28" fill="${ST.door}"/><rect x="-190" y="-230" width="30" height="460" fill="${ST.door}"/>` + knob(-150, 0, 60) + `<clipPath id="jr"><rect x="-330" y="-230" width="660" height="460" rx="28"/></clipPath><g clip-path="url(#jr)">${handL(-8, 0, 0.62, { len: 600 })}</g>`;
      Rr += so ? burst(-50, 0, 80) + spark(-90, 0, -8, 0, 6, Math.floor(t * 12)) : '';
      f += pop(Rr + g(badge('ドアの バチッ', { fill: C.ink, size: 46, pad: 40 }), { y: -230 }), t, c4 + d4 * 0.45, 1440, 470);
      f += pop(badge('でんきが いっきに ながれる', { fill: ST.spark, color: C.ink, size: 46, pad: 42 }), t, c4 + d4 * 0.7, 1440, 778, { end: c5 - 0.2 });
      f += pop(badge('とても ちいさな かみなり', { fill: C.ochre, size: 56, pad: 50 }), t, c5 + (cueE(5) - c5) * 0.25, 1440, 784);
      out += g(f, { o: fo });
    }
    return out;
  },
});

// 7. どれくらいの でんき？ ちくっは 3000ボルトくらいから。ながれる でんきは ほんの すこし。おとなは かぎの さきで
SCENES.push({
  id: 'level',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const c0 = cue(0), c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2), d2 = cueE(2) - c2;
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = '';
      const finger = k => `<rect x="-20" y="-26" width="230" height="52" rx="26" fill="${ST.skin}"/><rect x="-14" y="-23" width="36" height="20" rx="10" fill="#fdeee2"/>` +
        (k === 1 ? [0, 1, 2].map(i => `<path d="M ${-50 - i * 22} ${-24} q -12 12 0 24 q 12 12 0 24" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round" opacity="${0.9 - i * 0.25}"/>`).join('') : '') +
        (k === 2 ? burst(-56, 0, 62) + spark(-104, 0, -20, 0, 5, Math.floor(t * 10)) : '');
      [['1000ボルト', 'なにも かんじない', C.muted], ['2000ボルト', 'かんじるけど いたくない', C.ochre], ['3000ボルト', 'はりで さされた ような チクッ', C.redUi]].forEach(([v, s, col], i) => {
        const hi = i === 2 ? prog(t, c0 + 1.6, 0.4) : 0;
        a += pop((hi > 0 ? `<rect x="-292" y="-202" width="584" height="404" rx="40" fill="none" stroke="${C.ochre}" stroke-width="10" opacity="${hi}"/>` : '') + card(560, 380) +
          text(0, -130, v, { size: 62, w: 900, fill: col, ls: 0 }) + g(finger(i), { x: -40, y: -16 }) + text(0, 124, s, { size: i === 2 ? 34 : 38, w: 900, fill: i === 2 ? C.redUi : C.ink }), t, 0.3 + i * 0.35, 350 + i * 610, 350);
      });
      a += pop(g(arrow2(-90, 0, 90, 0, C.redUi, 12), { r: -90, x: 0, y: 0 }) , t, c0 + 1.8, 1570, 604, { end: c1 - 0.2 });
      a += pop(badge('チクッは 3000ボルトくらいから', { fill: C.redUi, size: 46, pad: 42 }), t, c0 + 1.9, 1120, 700, { end: c1 - 0.2 });
      a += pop(badge('かずは おおきい けれど…', { fill: C.ochre, size: 44, pad: 40 }), t, c1 + 0.3, 520, 640);
      a += pop(badge('ながれる でんきは ほんの すこし', { fill: ST.minus, size: 44, pad: 40 }), t, c1 + d1 * 0.28, 1260, 640);
      a += pop(badgeIc(okMark(0, 0, 1.1), 'いのちに かかわる ことは ない', { fill: C.accent, size: 50, pad: 46 }), t, c1 + d1 * 0.62, 1010, 770);
      out += g(a, { o: aO });
    }
    // かぎの さきで さきに さわる（おとな）
    const bO = prog(t, c2 - 0.2, 0.5);
    if (bO > 0) {
      const KX = 400, KY = 470, KR = 110, EDGE = KX + Math.round(KR * 1.36), tK = c2 + d2 * 0.5;
      let b = `<rect width="1920" height="1080" fill="${ST.wall}"/><rect x="0" y="0" width="680" height="1080" fill="${ST.door}"/><rect x="680" y="0" width="26" height="1080" fill="${ST.wood}"/>`;
      b += `<rect x="80" y="-40" width="500" height="320" rx="14" fill="none" stroke="${ST.doorDk}" stroke-width="10"/><rect x="80" y="670" width="500" height="500" rx="14" fill="none" stroke="${ST.doorDk}" stroke-width="10"/>` + knob(KX, KY, KR) + topBadge();
      const kx = lerp(lerp(1500, EDGE + 40, eo(prog(t, c2 + 0.2, tK - c2 - 0.3))), EDGE - 2, eio(prog(t, tK + 0.5, 0.5)));
      b += handKey(kx, KY, 0.95);
      if (t >= tK && t < tK + 0.5) b += burst(EDGE + 20, KY, 70, 0.9) + spark(EDGE - 6, KY, kx, KY, 5, Math.floor(t * 14));
      b += pop(badge('おとなは、かぎの さきで さきに タッチ', { fill: C.ochre, size: 48, pad: 44 }), t, c2 + 0.6, 1250, 200);
      b += tag(kx + 100, KY + 20, 730, 716, 'でんきは かぎを とおる', win(t, tK + 0.3, 1e9, 0.3), { col: '#a87c14', size: 38 });
      b += pop(badgeIc(okMark(0, 0, 1.0), 'ゆびさきは バチッと ならない', { fill: C.accent, size: 44, pad: 40 }), t, tK + 1.0, 1440, 716);
      out += g(b, { o: bO });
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
      let a = pop(card(1300, 170) + `<circle cx="-560" cy="0" r="50" fill="${C.blueUi}"/>` + text(-560, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-470, 2, 'からだに たまった でんきが、とびうつる', { size: 54, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 400, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['あるくと たまる', ST.minus], ['かわいた ふゆは にげない', C.redUi], ['きんぞくへ とびうつる', '#c98f00']], t, 960, 660, { start: 2.6, step: 1.2 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const hatIc = `<path d="M -46 20 Q -46 -44 0 -44 Q 46 -44 46 20 Z" fill="${C.redUi}"/><rect x="-52" y="12" width="104" height="24" rx="10" fill="#fff3df" stroke="${C.redUi}" stroke-width="5"/><circle cx="0" cy="-52" r="15" fill="#fff3df" stroke="${C.redUi}" stroke-width="5"/>`;
      const keyIc = `<g transform="rotate(-20)"><rect x="-56" y="-7" width="70" height="14" rx="5" fill="${ST.gold}"/><path d="M -48 6 v 14 h 12 v -14 Z M -26 6 v 10 h 12 v -10 Z" fill="${ST.gold}"/><circle cx="32" cy="0" r="26" fill="${ST.gold}" stroke="${ST.goldDk}" stroke-width="5"/><circle cx="36" cy="0" r="8" fill="#fff8e0"/></g>`;
      const items = [
        [hatIc, 'かわいた ふゆの ひ と あめの ひ。ぼうしを', 'ぬいだ あと、かがみで かみのけを くらべる', C.ink, 320],
        [keyIc, 'おとなが かぎの さきで さわる ところを みる', null, C.ink, 458],
        [warnIcon(0.9), 'わざと バチッと させる あそびは しない', null, C.red, 566],
        [warnIcon(0.9), 'ガソリンスタンドでは、きかいに さわるのは', 'おとなだけ。こどもは くるまの なかで まつ', C.red, 700],
      ];
      items.forEach(([ic, s1, s2, col, y], i) => {
        b += pop(ic + (s2 ? text(100, -30, s1, { size: 42, w: 900, anchor: 'start', fill: col }) + text(100, 30, s2, { size: 42, w: 900, anchor: 'start', fill: col }) : text(100, 2, s1, { size: 42, w: 900, anchor: 'start', fill: col })), t, cue(i + 1), 190, y);
      });
      // かがみの まえ：かわいた ひは ふわっ、あめの ひは ぺたん
      const head = (x, up) => `<g transform="translate(${x} 0)"><rect x="-96" y="-150" width="192" height="250" rx="90" fill="#dff0fa" stroke="${ST.wood}" stroke-width="12"/>` +
        (up ? [-60, -40, -20, 0, 20, 40, 60].map((h, i) => `<path d="M ${h * 0.8} -62 Q ${h * 1.05 + Math.sin(t * 3 + i) * 4} -96 ${h * 1.3 + Math.sin(t * 3 + i) * 7} ${-122 + Math.abs(h) * 0.25}" fill="none" stroke="${ST.hair}" stroke-width="7" stroke-linecap="round"/>`).join('') : '') +
        `<circle cx="0" cy="0" r="62" fill="${ST.skin}"/><path d="M -64 -2 Q -68 -68 0 -68 Q 68 -68 64 -2 Q 40 -36 0 -36 Q -40 -36 -64 -2 Z" fill="${ST.hair}"/>` +
        `<circle cx="-22" cy="4" r="7" fill="${ST.hair}"/><circle cx="22" cy="4" r="7" fill="${ST.hair}"/><path d="M -14 28 Q 0 40 14 28" fill="none" stroke="${ST.hair}" stroke-width="5" stroke-linecap="round"/><circle cx="-40" cy="24" r="10" fill="#f2a99a" opacity="0.7"/><circle cx="40" cy="24" r="10" fill="#f2a99a" opacity="0.7"/></g>`;
      let p = card(540, 440) + head(-128, true) + head(128, false);
      p += text(-128, -186, 'かわいた ひ', { size: 34, w: 900, fill: C.redUi }) + text(128, -186, 'あめの ひ', { size: 34, w: 900, fill: C.blueUi });
      p += text(-128, 150, 'ふわっ', { size: 46, w: 900, fill: C.ochre }) + text(128, 150, 'ぺたん', { size: 46, w: 900, fill: C.muted });
      b += pop(p, t, cue(1) + 0.6, 1590, 420);
      b += kidShow('K', t, 1620, 826, { s: 0.6, start: cue(1) + 1.2, n: 0, bubble: false, enter: 'slideR' });  // 右から入って左を向く（うしろ向きに進まないように）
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「せいでんき」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
