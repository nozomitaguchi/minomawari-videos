
// ---------- カンガルー の道具 ----------
const KG = {
  fur: '#c98656', furDk: '#9c6238', belly: '#f0d9b5', pouch: '#e6c596', ink: '#5a3a22', pink: '#f6b3aa', pinkDk: '#d9776e',
  sky: '#cfeaf5', ground: '#ecc07f', groundDk: '#d9a25c', bush: '#8aa55a', hi: '#e8412c', in: '#f9dccf', inDk: '#e2a48f',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const ramp = (t, segs) => { let v = segs[0][2]; for (const [a, b, v0, v1] of segs) if (t >= a) v = lerp(v0, v1, eio(prog(t, a, b - a))); return v; };
const outback = (sun = true) => `<rect width="1920" height="1080" fill="${KG.sky}"/>` + (sun ? `<circle cx="1650" cy="210" r="90" fill="#fff3b8"/>` : '') +
  `<path d="M 0 700 Q 400 640 800 690 Q 1300 740 1920 660 L 1920 1080 L 0 1080 Z" fill="${KG.groundDk}" opacity="0.55"/><rect y="760" width="1920" height="320" fill="${KG.ground}"/>` +
  [[140, 770, 1.1], [1820, 780, 1.3], [1240, 764, 0.7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-30" rx="80" ry="44" fill="${KG.bush}"/><ellipse cx="-50" cy="-14" rx="46" ry="28" fill="${KG.bush}"/><ellipse cx="54" cy="-16" rx="50" ry="30" fill="${KG.bush}"/></g>`).join('');

// ---- カンガルー（よこむき・みぎを むく。げんてん＝あしもと） ----
//   peek: ふくろから かおを だす ぐあい 0〜1 ／ bulge: ふくろの ふくらみ ／ legCol: うしろあしの いろ
function roo({ peek = 0, pouch = true, bulge = 0, legCol = null, t = 0 } = {}) {
  const st = `stroke="${KG.furDk}" stroke-width="6" stroke-linejoin="round"`, leg = legCol || KG.fur, legSt = legCol ? `stroke="${mix(legCol, '#000000', 0.25)}" stroke-width="6" stroke-linejoin="round"` : st;
  let s = '';
  s += `<path d="M -70 -240 Q -230 -130 -384 -24 Q -400 -2 -368 0 Q -190 -30 -30 -110 Z" fill="${KG.fur}" ${st}/>`;
  // みみ
  s += `<g transform="translate(44 -548) rotate(-16)"><ellipse cx="0" cy="-40" rx="19" ry="52" fill="${KG.fur}" ${st}/><ellipse cx="0" cy="-36" rx="9" ry="36" fill="${KG.pink}"/></g>`;
  s += `<g transform="translate(84 -556) rotate(8)"><ellipse cx="0" cy="-40" rx="19" ry="52" fill="${KG.fur}" ${st}/><ellipse cx="0" cy="-36" rx="9" ry="36" fill="${KG.pink}"/></g>`;
  // どう
  s += `<path d="M -120 -130 Q -160 -310 -50 -450 Q 20 -520 80 -450 Q 128 -310 96 -160 Q 66 -66 -30 -66 Q -100 -76 -120 -130 Z" fill="${KG.fur}" ${st}/>`;
  s += `<path d="M 70 -430 Q 116 -310 88 -166 Q 62 -86 -4 -80 Q 44 -200 30 -350 Z" fill="${KG.belly}"/>`;
  // あたま
  s += `<path d="M 10 -500 Q 20 -566 86 -560 Q 130 -556 176 -520 Q 204 -500 190 -478 Q 170 -458 120 -462 Q 60 -440 20 -462 Z" fill="${KG.fur}" ${st}/>`;
  const bl = (t % 3.7) > 3.56;
  s += bl ? `<path d="M 100 -516 L 120 -516" stroke="${KG.ink}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="110" cy="-518" r="9" fill="${KG.ink}"/><circle cx="113" cy="-521" r="3" fill="#fff"/>`;
  s += `<ellipse cx="186" cy="-500" rx="11" ry="9" fill="${KG.ink}"/><path d="M 150 -476 Q 166 -470 180 -476" fill="none" stroke="${KG.ink}" stroke-width="4" stroke-linecap="round"/>`;
  // うしろあし
  s += `<ellipse cx="-52" cy="-140" rx="104" ry="80" transform="rotate(-24 -52 -140)" fill="${leg}" ${legSt}/>`;
  s += `<path d="M 6 -110 Q -10 -60 -44 -30 L -70 -30 Q -84 -14 -70 0 L 140 0 Q 160 -4 150 -22 Q 80 -40 10 -36 Q 36 -70 44 -100 Z" fill="${leg}" ${legSt}/>`;
  // あかちゃんの かお
  if (pouch && peek > 0.01) {
    const py = -232 + (1 - peek) * 90;
    s += `<g transform="translate(70 ${F1(py)}) scale(1.45)"><ellipse cx="-12" cy="-34" rx="8" ry="24" transform="rotate(-14 -12 -34)" fill="${KG.fur}" ${st}/><ellipse cx="12" cy="-36" rx="8" ry="24" transform="rotate(10 12 -36)" fill="${KG.fur}" ${st}/>` +
      `<path d="M -30 2 Q -30 -30 4 -30 Q 30 -30 52 -10 Q 62 2 50 12 Q 20 30 -10 28 Q -30 24 -30 2 Z" fill="${mix(KG.fur, '#ffffff', 0.18)}" ${st}/><circle cx="14" cy="-8" r="5" fill="${KG.ink}"/><ellipse cx="51" cy="-2" rx="5" ry="4" fill="${KG.ink}"/></g>`;
  }
  if (pouch) {
    const b = bulge;
    s += `<path d="M 16 -226 Q 60 -204 ${104 + b * 4} -230 Q ${118 + b * 26} -150 ${74 + b * 8} -104 Q 26 -96 16 -226 Z" fill="${KG.pouch}" stroke="${KG.furDk}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M 16 -226 Q 60 -204 ${104 + b * 4} -230" fill="none" stroke="${KG.ink}" stroke-width="7" stroke-linecap="round"/>`;
  }
  // まえあし
  s += `<path d="M 56 -380 Q 112 -350 124 -300" fill="none" stroke="${KG.furDk}" stroke-width="34" stroke-linecap="round"/><path d="M 56 -380 Q 112 -350 124 -300" fill="none" stroke="${KG.fur}" stroke-width="24" stroke-linecap="round"/><circle cx="126" cy="-292" r="15" fill="${KG.ink}"/>`;
  return s;
}
// ---- うまれた ばかりの あかちゃん（あたまが うえ。げんてん＝からだの まんなか。たかさは およそ 210） ----
function neo(ph = 0, { col = KG.pink, dk = KG.pinkDk, hind = 1, eye = true } = {}) {
  const r = Math.sin(ph);
  const arm = (sg, up) => {
    const hx = sg * 72, hy = -52 - up * 42, ex = sg * 60, ey = -4 - up * 10, d = `M ${sg * 26} -10 Q ${ex} ${F1(ey)} ${hx} ${F1(hy)}`;
    let s = `<path d="${d}" fill="none" stroke="${dk}" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round"/>`;
    [-1, 0, 1].forEach(j => { s += `<line x1="${hx + j * 7}" y1="${F1(hy - 10)}" x2="${hx + j * 11}" y2="${F1(hy - 24)}" stroke="${KG.ink}" stroke-width="4" stroke-linecap="round"/>`; });
    return s;
  };
  let s = `<path d="M -8 96 Q 2 132 12 96 Z" fill="${col}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/>`;
  s += [-1, 1].map(sg => `<ellipse cx="${sg * 30}" cy="86" rx="${13 * hind}" ry="${10 * hind}" fill="${col}" stroke="${dk}" stroke-width="5"/>`).join('');
  s += arm(-1, r) + arm(1, -r);
  s += `<path d="M -36 -24 Q -48 60 -14 98 Q 14 112 34 74 Q 48 20 34 -28 Z" fill="${col}" stroke="${dk}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<circle cx="0" cy="-58" r="46" fill="${col}" stroke="${dk}" stroke-width="6"/>`;
  if (eye) s += `<circle cx="-20" cy="-60" r="8" fill="${dk}" opacity="0.5"/><circle cx="20" cy="-60" r="8" fill="${dk}" opacity="0.5"/><ellipse cx="0" cy="-92" rx="9" ry="5" fill="${dk}" opacity="0.7"/>`;
  return s;
}
const NEO_HAND = (ph, sg) => [sg * 72, -52 - sg * -1 * Math.sin(ph) * 42 * (sg < 0 ? 1 : 1)];
// じょうぎ（x0 = 0 の めもり）
function ruler(x0, y, px, n, { h = 120, hi = 0 } = {}) {
  let s = `<rect x="${x0 - 34}" y="${y}" width="${n * px + 68}" height="${h}" rx="10" fill="#ffe7a0" stroke="#c9a23a" stroke-width="5"/>`;
  if (hi > 0) s += `<rect x="${x0}" y="${y}" width="${2 * px}" height="${h}" fill="${KG.hi}" opacity="${0.22 * hi}"/>`;
  for (let i = 0; i <= n * 10; i++) { const L = i % 10 === 0 ? h * 0.42 : i % 5 === 0 ? h * 0.3 : h * 0.18; s += `<line x1="${F1(x0 + i * px / 10)}" y1="${y}" x2="${F1(x0 + i * px / 10)}" y2="${F1(y + L)}" stroke="${C.ink}" stroke-width="${i % 10 === 0 ? 5 : 3}"/>`; }
  for (let i = 0; i <= n; i++) s += ctext(x0 + i * px, y + h * 0.72, String(i), { size: h * 0.36, w: 900 });
  return s;
}
const jellybean = (col = '#e9548a') => `<path d="M -100 -4 Q -104 -72 -36 -66 Q 6 -60 40 -68 Q 104 -74 102 0 Q 100 68 30 64 Q -30 60 -64 56 Q -98 48 -100 -4 Z" fill="${col}" stroke="${mix(col, '#000000', 0.25)}" stroke-width="6"/><path d="M -70 -30 Q -50 -50 -16 -46" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>`;
const fur = (W, H, n = 160, seed = 3) => { let s = ''; for (let i = 0; i < n; i++) { const x = rnd(i, seed) * W, y = rnd(i, seed + 1) * H; s += `<path d="M ${F1(x)} ${F1(y)} q 6 16 0 30" fill="none" stroke="${KG.furDk}" stroke-width="5" stroke-linecap="round" opacity="0.28"/>`; } return s; };

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    const KX = 820, KY = 836, KS = 1.12;
    let out = outback();
    const pk = eo(prog(t, c1 + 0.2, 0.9)) * (1 + 0.06 * Math.sin(t * 2.2));
    out += g(roo({ peek: Math.min(pk, 1.06), bulge: 1, t }), { x: KX, y: KY, s: KS });
    out += tag(KX + 64 * KS, KY - 160 * KS, 1330, 640, 'ふくろ', win(t, mid(0, 0.45), c3 - 0.2, 0.3), { col: KG.furDk, size: 54 });
    out += tag(KX + 78 * KS, KY - 292 * KS, 1340, 470, 'あかちゃん', win(t, c1 + 1.2, c3 - 0.2, 0.3), { col: KG.hi, size: 54 });
    out += kidShow('S', t, 300, 850, { s: 0.56, start: c1 + 0.6, n: 0, look: [6, -2], side: 'right' });
    [[1250, 300, 130, 10], [1480, 520, 110, -8], [520, 250, 110, -12]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${KG.sky}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 150);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${KG.furDk}">カンガルー</tspan>の あかちゃんは、</text>`, { x: 960, y: 300, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうやって <tspan fill="${C.red}">ふくろ</tspan>に はいるの？</text>`, { x: 960, y: 450, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(roo({ peek: 1, bulge: 1, t }), { s: 0.62 }), t, t0 + 1.8, 1000, 960);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうやって はいったのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['おかあさんが、てで ふくろに いれて あげる']], ['②', ['ふくろの なかで、うまれて くる']], ['③', ['あかちゃんが、じぶんで よじのぼって はいる']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 46))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(roo({ peek: 1, bulge: 1, t }), { s: 0.36 }), t, cue(0) + 0.6, 1680, 400);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うまれた ときの おおきさ
SCENES.push({
  id: 'bean',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = '';
    const B = prog(t, c2 - 0.5, 0.5);
    if (B < 1) {
      let a = outback() + topBadge();
      const KX = 560, KY = 836, KS = 1.0;
      a += g(roo({ t }), { x: KX, y: KY, s: KS });
      // にっすうの カード
      const n = Math.round(33 * eio(prog(t, c0 + 1.0, cueE(0) - c0 - 1.6)));
      a += pop(card(620, 330) + ctext(0, -104, 'おなかの なかに いるのは', { size: 40, w: 900, fill: C.muted }) +
        text(-30, 30, String(n), { size: 190, w: 900, fill: KG.hi }) + text(170, 60, 'にち', { size: 70, w: 900 }) + text(-250, 60, 'およそ', { size: 44, w: 900, fill: C.muted }), t, c0 + 0.5, 1380, 330);
      // うまれる
      const bO = prog(t, c1 + 0.6, 0.4);
      a += g(`<circle r="26" fill="${KG.hi}" opacity="${0.25 + 0.15 * Math.sin(t * 6)}"/><ellipse rx="9" ry="12" fill="${KG.pink}" stroke="${KG.pinkDk}" stroke-width="4"/>`, { x: KX + 40, y: KY - 96, o: bO });
      a += tag(KX + 40, KY - 96, 1330, 700, 'ふくろの そとで うまれる', win(t, c1 + 1.0, c2, 0.3), { col: KG.hi, size: 50 });
      a += tag(KX + 64, KY - 170, 1250, 570, 'ふくろ', win(t, c1 + 0.4, c2, 0.3), { col: KG.furDk, size: 46 });
      out += g(a, { o: 1 });
    }
    if (B > 0) {
      const X0 = 200, PX = 235, RY = 580;
      let b = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      b += pop(ruler(X0, RY, PX, 4, { hi: prog(t, mid(2, 0.3), 0.5) }), t, c2 - 0.3, 0, 0, { d: 0.01 });
      b += g(ctext(X0 + 4 * PX + 4, RY + 144, 'センチ', { size: 34, w: 900, fill: C.muted }), { o: prog(t, c2, 0.3) });
      b += pop(g(neo(t * 1.6), { r: 90, s: 2.16 }), t, c2 + 0.3, X0 + PX + 8, 350);
      const d1 = prog(t, mid(2, 0.3), 0.4);
      b += g(`<path d="M ${X0} 722 L ${X0} 742 L ${X0 + 2 * PX} 742 L ${X0 + 2 * PX} 722" fill="none" stroke="${KG.hi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: d1 });
      b += pop(badge('ながさ およそ 2センチ', { fill: KG.hi, size: 44 }), t, mid(2, 0.3), X0 + PX, 796);
      b += pop(badge('おもさ およそ 1グラム', { fill: C.blueUi, size: 44 }), t, mid(2, 0.72), X0 + PX * 3.5, 796);
      b += pop(g(jellybean(), { s: 2.2 }), t, c3 + 0.4, X0 + PX * 3.25, 400);
      b += pop(badge('ゼリービーンズ（おかし）', { fill: '#c23a6e', size: 42 }), t, c3 + 0.9, X0 + PX * 3.5, 180);
      b += kidShow('K', t, 1700, 836, { s: 0.66, start: cue(4) - 1.2, n: 0 });
      out += g(b, { o: B });
    }
    return out;
  },
});

// 4. まえあしが さき
SCENES.push({
  id: 'arms',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const NX = 560, NY = 540, NS = 2.55, ph = t * 1.5;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += `<ellipse cx="${NX}" cy="${NY + 20}" rx="380" ry="310" fill="${KG.in}" opacity="0.6"/>`;
    const hA = win(t, c1 + 0.3, c2 - 0.2, 0.3), hH = win(t, c2 + 0.3, c3 + 3, 0.3);
    out += g(neo(ph), { x: NX, y: NY, s: NS });
    const hand = sg => [NX + sg * 72 * NS, NY + (-52 + sg * Math.sin(ph) * 42) * NS];
    const [lx, ly] = hand(-1), [rx, ry] = hand(1);
    if (hA > 0) out += g(`<circle cx="${F1(lx)}" cy="${F1(ly - 20)}" r="74" fill="none" stroke="${KG.hi}" stroke-width="9"/><circle cx="${F1(rx)}" cy="${F1(ry - 20)}" r="74" fill="none" stroke="${KG.hi}" stroke-width="9"/>`, { o: hA });
    if (hH > 0) out += g(`<ellipse cx="${NX}" cy="${NY + 86 * NS}" rx="170" ry="62" fill="none" stroke="${C.blueUi}" stroke-width="9"/>`, { o: hH });
    // ワラビーの しょうかい
    const w0 = win(t, c0 + 0.4, c1 - 0.1, 0.35);
    if (w0 > 0) out += g(card(620, 560) + g(roo({ t }), { x: 40, y: 190, s: 0.56 }) + ctext(0, -228, 'ワラビー', { size: 56, w: 900, fill: KG.furDk }) + ctext(0, 236, 'カンガルーの ちいさな なかま', { size: 36, w: 900, fill: C.muted }), { x: 1430, y: 470, o: w0 });
    out += pop(badge('ワラビーの あかちゃん', { fill: KG.pinkDk, size: 40 }), t, c0 + 1.2, 560, 160);
    out += tag(rx + 60, ry - 10, 1400, 330, 'まえあし：うでの かたち', win(t, c1 + 0.5, c2 - 0.2, 0.3), { col: KG.hi, size: 48 });
    out += tag(rx + 30, ry - 70, 1400, 190, 'ゆびの さきに つめ', win(t, mid(1, 0.6), c2 - 0.2, 0.3), { col: KG.hi, size: 48 });
    out += tag(NX + 150, NY + 86 * NS, 1330, 690, 'うしろあし：まだ ほとんど できて いない', win(t, c2 + 0.5, c3 - 0.2, 0.3), { col: C.blueUi, size: 42 });
    // おとなの カンガルー
    const aO = prog(t, c3 + 0.3, 0.4);
    if (aO > 0) {
      out += g(roo({ t, legCol: '#e8862c' }), { x: 1500, y: 820, s: 0.8, o: aO });
      out += pop(badge('おおきく なると いちばん つよい あし', { fill: '#b85c10', size: 42 }), t, c3 + 1.0, 1400, 200);
      out += g(arrow2(NX + 190, NY + 86 * NS, 1130, NY + 86 * NS - 10, C.blueUi, 12), { o: prog(t, c3 + 1.8, 0.3) });
      out += g(ctext(960, NY + 86 * NS + 62, 'いまは まだ', { size: 42, w: 900, fill: C.blueUi }), { o: prog(t, c3 + 1.8, 0.3) });
    }
    return out;
  },
});

// 5. おなかの なかで れんしゅう
SCENES.push({
  id: 'utero',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const mO = prog(t, 0.1, 0.5), MX = 610, MY = 480;
    const mv = prog(t, c1 + 0.2, 0.6), ph = mv > 0 ? (t - c1) * 3.0 : 0;
    let m = `<rect x="-470" y="-320" width="940" height="650" rx="36" fill="#2b3a44"/><rect x="-440" y="-290" width="880" height="590" rx="18" fill="#0d1a22"/>`;
    m += `<path d="M 0 -270 L -400 230 Q 0 330 400 230 Z" fill="#1c3a4a"/>`;
    for (let i = 0; i < 70; i++) { const a = (rnd(i, 5) - 0.5) * 1.3, r = 80 + rnd(i, 6) * 430; m += `<circle cx="${F1(Math.sin(a) * r)}" cy="${F1(-270 + Math.cos(a) * r)}" r="${F1(2 + rnd(i, 7) * 4)}" fill="#9fd0e0" opacity="${F1(0.1 + 0.25 * rnd(i, 8 + Math.floor(t * 6)))}"/>`; }
    m += `<ellipse cx="0" cy="40" rx="250" ry="190" fill="#0a1218" opacity="0.8"/>`;
    m += g(neo(ph, { col: '#d9eef4', dk: '#7fb0c0', eye: false }), { y: 50 + Math.sin(ph) * 6, s: 1.35, r: Math.sin(ph) * 3 });
    const sw = (t * 0.5) % 1;
    m += `<line x1="0" y1="-270" x2="${F1(Math.sin(lerp(-0.66, 0.66, sw)) * 520)}" y2="${F1(-270 + Math.cos(lerp(-0.66, 0.66, sw)) * 520)}" stroke="#9fe6ff" stroke-width="4" opacity="0.35"/>`;
    m += text(-410, -252, 'おなかの なかの えいぞう', { size: 32, w: 700, fill: '#9fd0e0', anchor: 'start' });
    out += g(m, { x: MX, y: MY, o: mO });
    out += pop(badge('ちょうおんぱ（おなかの なかを みる どうぐ）', { fill: C.blueUi, size: 36 }), t, c0 + 1.4, 1010, 110);
    out += pop(badge('うまれる およそ 3かまえから', { fill: KG.hi, size: 44 }), t, c1 + 0.3, 1500, 240);
    // みぎ・ひだり
    const on = Math.sin(ph), lO = prog(t, c1 + 1.0, 0.4);
    [[-1, 'ひだり'], [1, 'みぎ']].forEach(([sg, s]) => {
      const k = mv * clamp(sg * -on * 2 + 0.2);
      out += g(`<circle r="74" fill="${mix('#e9e2d2', '#f6b500', k)}" stroke="${mix('#cfc6b2', '#c98a00', k)}" stroke-width="6"/>` + ctext(0, 2, s, { size: 40, w: 900, fill: mix(C.muted, C.ink, k) }), { x: 1500 + sg * 110, y: 372 - k * 14, o: lO });
    });
    out += pop(badge('つかんで のぼる うごき', { fill: C.accent, size: 44 }), t, c2 + 0.4, MX, 752);
    out += kidShow('B', t, 1660, 840, { s: 0.5, start: cue(3) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 6. じぶんで よじのぼる
SCENES.push({
  id: 'climb',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // おなかの アップ
    const PX0 = 120, PY0 = 140, PW = 1130, PH = 700;
    let p = `<clipPath id="bellyclip"><rect x="0" y="0" width="${PW}" height="${PH}" rx="36"/></clipPath><g clip-path="url(#bellyclip)"><rect width="${PW}" height="${PH}" fill="${KG.belly}"/>` + fur(PW, PH, 190) ;
    const SX = 565, SY = 170;  // ふくろの いりぐち
    p += `<path d="M ${SX - 300} ${SY + 30} Q ${SX} ${SY - 70} ${SX + 300} ${SY + 30} Q ${SX} ${SY + 50} ${SX - 300} ${SY + 30} Z" fill="#6b3f26"/>`;
    p += `<path d="M ${SX - 320} ${SY + 34} Q ${SX} ${SY + 62} ${SX + 320} ${SY + 34}" fill="none" stroke="${KG.furDk}" stroke-width="12" stroke-linecap="round"/>`;
    // のぼる みち
    const k = ramp(t, [[c0 + 1.2, cueE(1), 0, 0.86], [c2 + 0.2, c2 + 1.6, 0.86, 1]]);
    const pos = kk => [SX + Math.sin(kk * 9) * 46 * (1 - kk), lerp(600, SY + 120, kk)];
    for (let i = 0; i < 26; i++) { const kk = i / 26; if (kk < k - 0.03) { const [x, y] = pos(kk); p += `<circle cx="${F1(x)}" cy="${F1(y + 60)}" r="7" fill="${KG.hi}" opacity="0.55"/>`; } }
    const [nx, ny] = pos(k), inK = prog(t, c2 + 1.6, 1.0), ph = k < 1 ? t * 5 : 0;
    const dxk = (pos(Math.min(k + 0.01, 1))[0] - pos(Math.max(k - 0.01, 0))[0]), ang = clamp(dxk * 1.6, -22, 22);
    p += g(neo(ph), { x: nx, y: ny - inK * 150, s: lerp(0.86, 0.5, inK), r: ang, o: 1 - prog(t, c2 + 2.0, 0.6) });
    p += `</g><rect x="0" y="0" width="${PW}" height="${PH}" rx="36" fill="none" stroke="${KG.furDk}" stroke-width="8"/>`;
    out += g(p, { x: PX0, y: PY0 });
    out += pop(badge('おかあさんの おなか', { fill: KG.furDk, size: 40 }), t, 0.5, PX0 + 200, PY0 + PH - 50);
    out += tag(PX0 + SX + 250, PY0 + SY + 20, 1560, 664, 'ふくろの いりぐち', prog(t, c0 + 0.8, 0.3), { col: KG.furDk, size: 46 });
    const gz = win(t, c1 + 1.4, cueE(1) + 0.3, 0.2), gp = Math.floor((t - c1) * 1.6) % 2;
    out += g(text(0, 0, 'ぎゅっ', { size: 70, w: 900, fill: KG.hi, extra: `stroke="${KG.belly}" stroke-width="14" paint-order="stroke"` }), { x: PX0 + nx + (gp ? 210 : -210), y: PY0 + ny - 40, r: gp ? 8 : -8, o: gz });
    out += pop(badge('つかうのは まえあし だけ', { fill: KG.hi, size: 44 }), t, c1 + 0.3, 1570, 784);
    // どこを みて いるか
    out += pop(card(560, 380) + g(roo({ t }), { x: 40, y: 170, s: 0.46 }) + `<rect x="36" y="52" width="64" height="84" rx="12" fill="none" stroke="${KG.hi}" stroke-width="8"/>` + ctext(0, -150, 'ここを おおきく みて いるよ', { size: 32, w: 900, fill: C.muted }), t, 0.6, 1580, 300);
    const done = prog(t, c2 + 2.4, 0.4);
    out += pop(badge('ふくろに はいった！', { fill: C.accent, size: 52, pad: 42 }), t, c2 + 2.4, PX0 + SX, PY0 + SY + 190);
    return out;
  },
});

// 7. おっぱいに すいつく
SCENES.push({
  id: 'teat',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${KG.belly}"/>` + fur(1920, 1080, 150, 11) + topBadge();
    const CX = 660, CY = 500;
    out += `<path d="M ${CX - 480} ${CY - 250} Q ${CX} ${CY - 380} ${CX + 480} ${CY - 250} Q ${CX + 560} ${CY + 120} ${CX + 300} ${CY + 310} Q ${CX} ${CY + 380} ${CX - 300} ${CY + 310} Q ${CX - 560} ${CY + 120} ${CX - 480} ${CY - 250} Z" fill="${KG.in}" stroke="${KG.furDk}" stroke-width="14" stroke-linejoin="round"/>`;
    out += pop(badge('ふくろの なか', { fill: KG.furDk, size: 44 }), t, 0.5, CX - 230, CY + 262);
    // おっぱい
    const TX = CX - 80, TY = CY - 296, tl = 64;
    [TX, TX + 240].forEach((x, i) => { const y0 = i ? TY + 6 : TY; out += `<path d="M ${x - 30} ${y0} Q ${x - 16} ${y0 + tl} ${x} ${y0 + tl + 8} Q ${x + 16} ${y0 + tl} ${x + 30} ${y0} Z" fill="#ee9a94" stroke="${KG.pinkDk}" stroke-width="6" stroke-linejoin="round"/>`; });
    out += tag(TX + 240, TY + 50, 1500, 190, 'おっぱい', win(t, c0 + 0.6, 1e9, 0.3), { col: KG.pinkDk, size: 50 });
    // あかちゃん
    const mk = eio(prog(t, c1 + 0.6, 2.8)), gk = eio(prog(t, c2 + 0.4, 5.0));
    const s = lerp(1.15, 1.9, gk), ex = TX, ey = TY + tl + 104 * s - 2;
    const x = lerp(CX + 250, ex, mk), y = lerp(CY + 150, ey, mk), suck = mk >= 1 ? Math.sin(t * 7) * 2 : 0;
    out += g(neo(mk < 1 ? t * 5 : t * 1.2, { col: mix(KG.pink, '#d9a888', gk * 0.6), dk: mix(KG.pinkDk, KG.furDk, gk * 0.6), hind: 1 + gk * 1.2 }), { x, y: y + suck, s, r: lerp(-52, 0, eo(prog(mk, 0.6, 0.4))), o: prog(t, 0.4, 0.4) });
    // 2ふん
    const wO = prog(t, mid(1, 0.5), 0.4);
    if (wO > 0) {
      const hk = prog(t, mid(1, 0.5), 2.0);
      out += pop(card(520, 300) + `<circle cx="-150" cy="10" r="84" fill="#fff" stroke="${C.ink}" stroke-width="9"/><rect x="-164" y="-98" width="28" height="22" rx="5" fill="${C.ink}"/><path d="M -150 10 L -150 -74 A 84 84 0 0 1 ${F1(-150 + Math.sin(hk * 1.2) * 84)} ${F1(10 - Math.cos(hk * 1.2) * 84)} Z" fill="${KG.hi}" opacity="0.35"/>` +
        `<line x1="-150" y1="10" x2="${F1(-150 + Math.sin(hk * 1.2) * 64)}" y2="${F1(10 - Math.cos(hk * 1.2) * 64)}" stroke="${KG.hi}" stroke-width="9" stroke-linecap="round"/><circle cx="-150" cy="10" r="9" fill="${C.ink}"/>` +
        text(90, -34, '2ふん', { size: 80, w: 900, fill: KG.hi }) + text(90, 56, 'いないに すいつく', { size: 34, w: 900 }), t, mid(1, 0.5), 1530, 420);
    }
    out += pop(badge('なんかげつも おっぱいを のむ', { fill: C.accent, size: 42 }), t, c2 + 0.6, 1500, 700);
    return out;
  },
});

// 8. かおを だすのは 5かげつはん ごろ
SCENES.push({
  id: 'peek',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = outback(false) + topBadge();
    const XS = [360, 960, 1560], GY = 772, S = 0.62;
    out += pop(badge('どうぶつえんの ワラビーの きろく', { fill: C.blueUi, size: 34 }), t, 0.5, 1180, 70);
    out += `<line x1="150" y1="812" x2="1770" y2="812" stroke="${KG.furDk}" stroke-width="8" stroke-linecap="round"/>` + arrow2(1700, 812, 1790, 812, KG.furDk, 8);
    const st = [0.4, mid(0, 0.45), c1 + 0.3];
    const lab = [['うまれて すぐ', 'ふくろの なか'], ['5かげつはん ごろ', 'はじめて あたまを だす'], ['およそ 8かげつ', 'はじめて ぜんしんで でる']];
    XS.forEach((x, i) => {
      const o = prog(t, st[i], 0.5);
      if (o <= 0) return;
      const pk = i === 1 ? eo(prog(t, st[1] + 0.5, 0.9)) : 0;
      out += g(roo({ t: t + i, peek: pk, bulge: i === 2 ? 0 : i === 1 ? 1 : 0.5 }), { x: x - 30, y: GY, s: S, o });
      if (i === 2) out += g(roo({ t: t + 1.3, pouch: false }), { x: x + 190, y: GY, s: 0.3, o: prog(t, st[2] + 0.5, 0.5) });
      out += `<circle cx="${x}" cy="812" r="14" fill="${KG.furDk}" opacity="${o}"/>`;
      out += pop(badge(lab[i][0], { fill: [C.muted, KG.hi, C.accent][i], size: 44 }), t, st[i] + 0.2, x, 190);
      out += g(ctext(x, 270, lab[i][1], { size: 36, w: 900, fill: C.ink, extra: `stroke="${KG.sky}" stroke-width="10" paint-order="stroke"` }), { o: prog(t, st[i] + 0.5, 0.3) });
    });
    const r2 = win(t, c2 + 0.6, 1e9, 0.3);
    out += g(`<circle r="58" fill="none" stroke="${KG.hi}" stroke-width="8"/>`, { x: XS[1] - 30 + 90 * S, y: GY - 244 * S, o: r2 });
    out += tag(XS[1] - 30 + 90 * S + 50, GY - 244 * S - 28, XS[1] + 300, 440, 'もう おおきい！', prog(t, c2 + 1.2, 0.3), { col: KG.hi, size: 44 });
    return out;
  },
});

// 9. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -590, L1 = 'あかちゃんが、じぶんで よじのぼって はいる', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(g(roo({ t, peek: 1, bulge: 1 }), { s: 0.62 }), t, 1.8, 820, 820);
      const ck = (t * 0.35) % 1;
      a += pop(g(neo(t * 5), { y: lerp(120, -120, ck), s: 0.6 }) + arrow2(150, 120, 150, -120, KG.hi, 12), t, 2.4, 1200, 620);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'じょうぎの 0から 2センチを みる', C.ink, cue(1)],
        [dot(C.accent), 'そこに おさまる あかちゃんを おもいうかべる', C.ink, cue(2)],
        [dot(C.ochre), 'かおを だして いる こと くらべる', C.ink, cue(3)],
        [dot(C.redUi), 'おおきな こえは ださない', C.ink, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 120, 330 + i * 110); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: '#fff' });
      const p1 = win(t, cue(1) + 0.3, cue(3) + 0.1, 0.3);
      if (p1 > 0) {
        const n2 = prog(t, cue(2) + 0.4, 0.5);
        b += g(cd() + ruler(-210, 40, 150, 3, { h: 96, hi: 1 }) + g(neo(t * 1.5), { x: -60, y: -50, r: 90, s: 1.38, o: n2 }) + ctext(0, -218, '0から 2センチ', { size: 40, w: 900, fill: KG.hi }), { x: PX, y: PY, o: p1 });
      }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(cd() + g(roo({ t, peek: 1, bulge: 1 }), { x: 20, y: 232, s: 0.58 }) + `<circle cx="${20 + 90 * 0.58}" cy="${232 - 244 * 0.58}" r="56" fill="none" stroke="${KG.hi}" stroke-width="8"/>` + ctext(0, -222, 'かおを だして いる こ', { size: 36, w: 900, fill: KG.hi }), { x: PX, y: PY, o: p3 });
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(cd() + g(roo({ t, peek: 1, bulge: 1 }), { x: 20, y: 220, s: 0.56 }) + ctext(0, -200, 'しずかに みよう', { size: 42, w: 900, fill: C.accent }), { x: PX, y: PY, o: p4 });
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
    const pg = 'くわしくは サイトの「カンガルーの あかちゃんは どうやって ふくろに はいるの？」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, pg, { size: fit(pg, 1160, 30), w: 700, fill: '#d9e6dc' }), { x: 1040, y: 778, o: prog(t, 2.0, 0.5) });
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
