// ゾウの はな：ゾウの鼻には、骨が入っているの？
// ---------- ゾウの道具 ----------
const EL = { body: '#a7afb8', dark: '#8b949e', deep: '#77808a', ear: '#98a1ab', tusk: '#fff8e6', nail: '#e6e1d6',
  muscle: '#e98477', muscleD: '#c95c50', muscleL: '#f6b3a8', bone: '#fffdf2', boneL: '#bfb39a', nose: '#6fa3d8', lip: '#ee93a8',
  sky: '#d5ecf8', sand: '#e6d3a4', sandD: '#d6c08c', wood: '#b07a45', woodD: '#8c5d30', grass: '#5fae4f' };
// 鼻：つけ根 (x0,y0) から長さ len。af(u) は u（0〜1）の場所での向き（度。0=前、90=下、-90=上）
function trunkGeo(af, { x0 = 400, y0 = -400, len = 430, w0 = 112, w1 = 46, N = 30 } = {}) {
  const pts = []; let x = x0, y = y0; const ds = len / N;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = af(u) * Math.PI / 180;
    pts.push({ x, y, a, w: lerp(w0, w1, u), u });
    x += Math.cos(a) * ds; y += Math.sin(a) * ds;
  }
  return pts;
}
const tSide = (p, sd, k = 0.5) => `${(p.x + sd * Math.sin(p.a) * p.w * k).toFixed(1)} ${(p.y - sd * Math.cos(p.a) * p.w * k).toFixed(1)}`;
function trunkDraw(pts, { fill = EL.body, wr = EL.dark, wrinkles = true } = {}) {
  const e = pts[pts.length - 1], b = pts[0];
  let out = `<circle cx="${b.x}" cy="${b.y}" r="${b.w / 2}" fill="${fill}"/><circle cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" r="${e.w / 2}" fill="${fill}"/>`;
  out += `<path d="M ${pts.map(p => tSide(p, 1)).join(' L ')} L ${pts.slice().reverse().map(p => tSide(p, -1)).join(' L ')} Z" fill="${fill}"/>`;
  if (wrinkles) for (let i = 4; i < pts.length - 1; i += 3) out += `<path d="M ${tSide(pts[i], 1, 0.46)} L ${tSide(pts[i], -1, 0.1)}" stroke="${wr}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`;
  return out;
}
// 鼻の半分（sd=1 前がわ、sd=-1 うしろがわ）
const trunkHalf = (pts, sd, fill) => `<path d="M ${pts.map(p => tSide(p, sd)).join(' L ')} L ${pts.slice().reverse().map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')} Z" fill="${fill}"/>`;
// 鼻の形
const TP = {
  rest: (t = 0) => u => 62 + 38 * Math.sin(u * 2.6) - 70 * u * u * u + Math.sin(t * 1.8) * 9 * u,
  down: u => 48 + 50 * u - 40 * u * u * u,
  up: u => 35 - 170 * u,
  curl: u => 70 + 400 * Math.pow(u, 1.4),
  mouth: u => 75 + 250 * Math.pow(u, 1.2),
  grip: u => 52 + 14 * u + 265 * Math.pow(clamp((u - 0.55) / 0.45), 1.3),
  carry: u => 5 - 25 * u + 265 * Math.pow(clamp((u - 0.55) / 0.45), 1.3),
  wave: t => u => 20 + Math.sin(u * 5 - t * 3) * 55 * u,
  side: u => 10 + 60 * Math.sin(u * 3.1),
};
const tmix = (f1, f2, k) => u => lerp(f1(u), f2(u), k);
function poseAt(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return tmix(keys[i - 1][1], keys[i][1], eio(prog(t, keys[i - 1][0], keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
}
const curlC = pts => { const q = pts.filter(p => p.u >= 0.66); return [q.reduce((a, p) => a + p.x, 0) / q.length, q.reduce((a, p) => a + p.y, 0) / q.length]; };
// ゾウ（右向き、足もとが 0,0）。af は鼻の形。hold(pts) は { behind, front }（鼻のうしろ・前に描くもの）
function elephant(t, af, { tr = {}, hold = null, eye = 'open', trunkFn = null } = {}) {
  const pts = trunkGeo(af, tr), h = hold ? hold(pts) : {};
  const ear = Math.sin(t * 1.7) * 5, tail = Math.sin(t * 2.3) * 8;
  const leg = (x, col, y1 = 0) => `<rect x="${x - 50}" y="-250" width="100" height="${250 + y1}" rx="38" fill="${col}"/>` +
    [-28, 0, 28].map(d => `<path d="M ${x + d - 12} ${y1} a 12 13 0 0 1 24 0 Z" fill="${EL.nail}" opacity="0.9"/>`).join('');
  let o = `<path d="M -285 -420 Q ${-350 + tail} -360 ${-332 + tail * 1.6} -240" stroke="${EL.dark}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="${-332 + tail * 1.6}" cy="-236" r="15" fill="${EL.deep}"/>`;
  o += leg(-110, EL.dark, -10) + leg(230, EL.dark, -10);
  o += `<ellipse cx="0" cy="-350" rx="300" ry="195" fill="${EL.body}"/>`;
  o += leg(-200, EL.body) + leg(140, EL.body);
  o += `<circle cx="300" cy="-450" r="150" fill="${EL.body}"/>`;
  o += `<path d="M 330 -335 Q 372 -300 410 -330 L 380 -372 Z" fill="${EL.dark}"/>`;  // 下あご
  o += (h.behind || '') + (trunkFn ? trunkFn(pts) : trunkDraw(pts));
  o += `<path d="M 372 -352 Q 420 -318 474 -322 Q 430 -342 400 -376 Z" fill="${EL.tusk}"/>`;
  o += `<g transform="rotate(${ear} 250 -500)"><ellipse cx="205" cy="-425" rx="92" ry="128" fill="${EL.ear}"/><path d="M 262 -520 Q 300 -430 250 -330" fill="none" stroke="${EL.dark}" stroke-width="6" stroke-linecap="round" opacity="0.6"/></g>`;
  if (eye === 'happy') o += `<path d="M 346 -488 Q 360 -504 374 -488" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  else o += `<circle cx="360" cy="-492" r="13" fill="${C.ink}"/><circle cx="364" cy="-497" r="4.5" fill="#fff"/>`;
  o += `<circle cx="340" cy="-440" r="16" fill="#e9a9a0" opacity="0.5"/>`;
  return o + (h.front || '');
}
const elAt = (inner, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
// 丸太（横むき）・草
const logShape = (len = 300, r = 34) => `<rect x="${-len / 2}" y="${-r}" width="${len}" height="${r * 2}" rx="${r}" fill="${EL.wood}"/><ellipse cx="${len / 2 - 10}" cy="0" rx="12" ry="${r - 6}" fill="#d9b98a"/><path d="M ${-len / 2 + 40} -10 h 90 M ${-len / 2 + 70} 12 h 120" stroke="${EL.woodD}" stroke-width="5" stroke-linecap="round"/>`;
const grassTuft = (s = 1) => `<g transform="scale(${s})">` + [-40, -24, -8, 8, 24, 40].map((d, i) => `<path d="M ${d * 0.5} 26 Q ${d * 0.8} -10 ${d * 1.3} ${-44 - (i % 2) * 14}" stroke="${i % 2 ? '#4c9a41' : EL.grass}" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('') + '</g>';
const boneIcon = (len = 200, r = 16, fill = EL.bone, st = EL.boneL) => `<g stroke="${st}" stroke-width="5" fill="${fill}"><rect x="${-len / 2}" y="${-r * 0.6}" width="${len}" height="${r * 1.2}" rx="${r * 0.6}"/>` +
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => `<circle cx="${a * len / 2}" cy="${b * r * 0.75}" r="${r}"/>`).join('') + `</g><rect x="${-len / 2 - 4}" y="${-r * 0.6 + 2.5}" width="${len + 8}" height="${r * 1.2 - 5}" fill="${fill}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// うで（肩が 0,0。a1 上うで・a2 ひじ・a3 手首の曲がり、度）。bones 0〜1 で骨が見える
function armDraw(a1, a2, a3, { bones = 0, rings = 0, t = 0 } = {}) {
  const r = d => d * Math.PI / 180, U = 330, F = 290, H = 96;
  const E = [Math.cos(r(a1)) * U, Math.sin(r(a1)) * U], b2 = a1 + a2, W = [E[0] + Math.cos(r(b2)) * F, E[1] + Math.sin(r(b2)) * F], b3 = b2 + a3;
  const Hd = [W[0] + Math.cos(r(b3)) * H, W[1] + Math.sin(r(b3)) * H];
  const ln = (p, q, w, col, o = 1) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const sk = mix(CH.skin, '#fbe9dc', bones * 0.6);
  let o = ln([0, 0], E, 128, sk) + ln(E, W, 108, sk) + ln(W, Hd, 92, sk);
  o += `<g transform="translate(${Hd[0]} ${Hd[1]}) rotate(${b3})"><ellipse cx="34" cy="0" rx="56" ry="50" fill="${sk}"/><ellipse cx="6" cy="-50" rx="34" ry="17" fill="${sk}" transform="rotate(-28 6 -50)"/></g>`;
  o += `<g transform="rotate(${a1})"><rect x="-90" y="-78" width="170" height="156" rx="40" fill="${C.blueUi}"/></g>`;
  if (bones > 0) {
    const off = (p, q, d) => { const n = [-(q[1] - p[1]), q[0] - p[0]], L = Math.hypot(...n); return [[p[0] + n[0] / L * d, p[1] + n[1] / L * d], [q[0] + n[0] / L * d, q[1] + n[1] / L * d]]; };
    const sh = (p, q, k1, k2) => [[lerp(p[0], q[0], k1), lerp(p[1], q[1], k1)], [lerp(p[0], q[0], k2), lerp(p[1], q[1], k2)]];
    const bone = (p, q, w) => ln(p, q, w + 8, EL.boneL) + ln(p, q, w, EL.bone);
    let b = bone(...sh([0, 0], E, 0.3, 0.9), 34);
    const fa = sh(E, W, 0.1, 0.93); b += bone(...off(...fa, -17), 20) + bone(...off(...fa, 17), 20);
    b += bone(...sh(W, Hd, 0.25, 1.25), 30);
    o += g(b, { o: bones });
  }
  if (rings > 0) [E, W].forEach((p, i) => { o += `<circle cx="${p[0]}" cy="${p[1]}" r="${(i ? 64 : 76) + Math.sin(t * 5) * 4}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="20 12" opacity="${rings}"/>`; });
  return { svg: o, E, W, Hd };
}

// 1. つかみ：力もちの長い鼻
const zooBg = () => `<rect width="1920" height="1080" fill="${EL.sky}"/>` + cloud(300, 210, 0.8) + cloud(1500, 170, 0.6, '#fff', 0.85) +
  tree(120, 720, 1.5, '#5aa85a') + tree(1830, 720, 1.3, '#4f9a55') + tree(1500, 700, 0.9, '#62b062') +
  `<path d="M 0 700 Q 480 660 960 700 T 1920 690 L 1920 1080 L 0 1080 Z" fill="${EL.sand}"/><ellipse cx="500" cy="930" rx="260" ry="30" fill="${EL.sandD}" opacity="0.6"/><ellipse cx="1400" cy="990" rx="320" ry="34" fill="${EL.sandD}" opacity="0.6"/>`;
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = zooBg() + topBadge();
    const EX = 640, EY = 820, ES = 0.95;
    const a = cue(1), D = cueE(1) - cue(1), at = k => a + D * k;
    const rest = TP.rest(t);
    const af = poseAt(t, [[at(0), rest], [at(0.11), TP.down], [at(0.15), TP.down], [at(0.3), TP.mouth], [at(0.36), TP.mouth], [at(0.47), TP.grip], [at(0.51), TP.grip], [at(0.64), TP.carry], [at(0.74), TP.carry], [at(0.84), TP.grip], [at(0.88), TP.grip], [at(1.0), TP.curl], [cueE(1) + 0.9, TP.curl], [cueE(1) + 1.6, rest]]);
    // 草（地面）と丸太おき
    const dTip = trunkGeo(TP.down).pop(), gp = curlC(trunkGeo(TP.grip));
    const gx = EX + dTip.x * ES + 30, gy = EY + dTip.y * ES;
    const grassOn = t < at(0.13), carried = t >= at(0.13) && t < at(0.33);
    out += elAt(grassTuft(1.1), gx + 70, gy + 10, 1) + (grassOn ? elAt(grassTuft(1), gx, gy, 1) : '');
    const lx = EX + gp[0] * ES, ly = EY + gp[1] * ES;
    out += `<rect x="${lx - 120}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/><rect x="${lx + 94}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/>`;
    const holding = t >= at(0.5) && t < at(0.85);
    if (!holding) out += elAt(logShape(), lx, ly, ES);
    out += elAt(elephant(t, af, {
      eye: t > at(0.3) && t < cueE(1) ? 'happy' : 'open',
      hold: pts => {
        const e = pts[pts.length - 1], c = curlC(pts);
        return { behind: holding ? elAt(logShape(), c[0], c[1], 1) : '', front: carried ? g(grassTuft(0.9), { x: e.x, y: e.y, o: 1 - prog(t, at(0.3), D * 0.03) }) : '' };
      },
    }), EX, EY, ES);
    // ことば
    const tags = [['くさを つかむ', 0.02, 0.36], ['おもい ものを もちあげる', 0.46, 0.86], ['くるっと まるめる', 0.9, 1.25]];
    tags.forEach(([s, k0, k1]) => { out += pop(badge(s, { fill: C.accent, size: 44 }), t, at(k0), 640, 180, { end: at(k1) }); });
    // 子どもたち
    out += kidShow('S', t, 1610, 850, { s: 0.5, start: 0.3, n: 0, side: 'left', look: [-7, -3], enter: 'pop' });
    out += kidShow('B', t, 1770, 850, { s: 0.5, start: 0.5, n: 1, bubble: false, look: [-7, -3], enter: 'pop', eyes: t > cue(1) ? 'wide' : 'open' });
    // ふしぎ：鼻の中に骨は？
    const qO = win(t, cue(3), cueE(3) + 0.5, 0.4);
    if (qO > 0) {
      const c = card(560, 250) + g(boneIcon(220, 20), { x: -90, y: -30 }) + text(150, -30, '？', { size: 130, w: 900, fill: C.ochre }) + text(0, 76, 'はなの なかに ほねは ある？', { size: 36, w: 900 });
      out += g(c, { x: 1380, y: 300 - (1 - eo(prog(t, cue(3), 0.5))) * 40, o: qO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ゾウの <tspan fill="${C.blueUi}">はな</tspan>には、</text>`, { x: 960, y: 420, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.redUi}">ほね</tspan>が はいって いるの？</text>`, { x: 960, y: 590, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(elAt(elephant(t, TP.rest(t)), -40, 150, 0.36) + g(boneIcon(150, 15), { x: 250, y: 60 }) + text(380, 56, '？', { size: 90, w: 900, fill: C.ochre }), t, t0 + 1.8, 860, 760);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうなっていると思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'ほねは なくて、きんにくが つまっている'], ['②', 'ちいさな ほねが、たくさん つながっている'], ['③', 'ながい ほねが、1ぽんだけ とおっている']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 46, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 860, 390 + i * 168);
    });
    out += kidShow('B', t, 1710, 900, { s: 0.8, start: 0, n: 0, bubble: false, pose: 'think', mouth: 'flat', look: [-5, -7], enter: 'pop' });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1620, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うでは、関節で曲がる
SCENES.push({
  id: 'arm',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'じぶんの うで', { size: 60, w: 900 }), t, 0.3, 960, 190);
    // 曲げのばし（ひじ → 手首）
    const stop = eio(prog(t, cue(1) - 0.4, 0.6)) * (1 - eio(prog(t, cue(2) + 2.2, 0.8)));
    const w1 = 0.5 - 0.5 * Math.cos((t - 0.8) * 2.0), w2 = Math.sin((t - 0.8) * 4.0);
    const a2 = -lerp(lerp(12, 100, t > 0.8 ? w1 : 0), 55, stop), a3 = lerp(t > 0.8 ? w2 * 32 : 0, 0, stop);
    const bones = prog(t, cue(2) + 0.3, 0.8);
    const A = armDraw(4, a2, a3, { bones, rings: Math.max(win(t, cue(0) + 2.2, cue(1) - 0.2, 0.3), prog(t, cue(2) + 2.6, 0.4)), t });
    const SX = 330, SY = 640;
    out += `<g transform="translate(${SX} ${SY})">${A.svg}</g>`;
    const P = p => [SX + p[0], SY + p[1]];
    const [ex, ey] = P(A.E), [wx, wy] = P(A.W);
    out += g(badge('ひじ', { fill: C.redUi, size: 42 }), { x: ex + 10, y: ey + 130, o: win(t, cue(0) + 2.4, cue(1) - 0.2, 0.3) });
    out += g(badge('てくび', { fill: C.redUi, size: 42 }), { x: wx + 190, y: wy, o: win(t, cue(0) + 3.2, cue(1) - 0.2, 0.3) });
    // あいだは曲がらない
    const mO = win(t, cue(1) + 0.2, cue(2) - 0.1, 0.3);
    if (mO > 0) {
      const mx = (ex + wx) / 2, my = (ey + wy) / 2;
      out += `<line x1="${ex + 150}" y1="${ey - 20}" x2="${wx + 150}" y2="${wy + 30}" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round" opacity="${mO}"/>`;
      out += g(badge('ここは まがらない', { fill: C.blueUi, size: 44 }), { x: mx + 420, y: my, o: mO });
    }
    // 骨と関節
    out += pop(badge('ほね', { fill: '#8d8168', size: 40 }), t, cue(2) + 0.9, SX + 170, SY - 130, { end: cue(3) + 30 });
    out += pop(badge('かんせつ（ほねと ほねの つなぎめ）', { fill: C.redUi, size: 44 }), t, cue(2) + 2.8, 1280, 420);
    const jO = prog(t, cue(2) + 3.0, 0.4);
    if (jO > 0) out += `<path d="M 960 450 L ${ex + 70} ${ey - 40} M 1080 462 L ${wx + 60} ${wy + 30}" stroke="${C.redUi}" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 14" opacity="${jO}"/>`;
    out += pop(card(820, 130, { fill: C.ochreSoft }) + text(0, 2, 'まがる ところが きまっている', { size: 50, w: 900 }), t, cue(3) + 0.3, 1330, 640);
    return out;
  },
});

// 4. ゾウの鼻には、骨がない
SCENES.push({
  id: 'nobone',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 390, EY = 840;
    out += `<ellipse cx="${EX + 30}" cy="${EY}" rx="420" ry="26" fill="${C.line}"/>`;
    const af = TP.rest(t * 0.6), pts = trunkGeo(af), mp = pts[17];
    out += elAt(elephant(t, af), EX, EY, 1);
    // ルーペの中
    const LX = 1150, LY = 420, R = 200;
    const lk = eo(prog(t, cue(0) + 0.5, 0.8));
    if (lk > 0) {
      const sx = EX + mp.x, sy = EY + mp.y;
      out += g(`<circle cx="${sx}" cy="${sy}" r="46" fill="none" stroke="${C.blueUi}" stroke-width="8"/><path d="M ${sx + 44} ${sy - 16} L ${LX - R + 8} ${LY + 60}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: lk });
      const open = eo(prog(t, cue(1) - 0.2, 0.8));   // 中が見える
      const mus = prog(t, cue(2) - 0.1, 1.6);        // 筋肉がうまる
      let v = `<clipPath id="lensc"><circle cx="0" cy="0" r="${R}"/></clipPath><g clip-path="url(#lensc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="#f1f7fa"/>`;
      v += `<rect x="-170" y="${-R}" width="340" height="${R * 2}" fill="${EL.body}"/>`;
      [-150, -60, 40, 130].forEach(y => { v += `<path d="M -170 ${y} q 60 16 120 4" stroke="${EL.dark}" stroke-width="6" fill="none" opacity="0.5"/>`; });
      v += `<rect x="-128" y="${-R}" width="256" height="${R * 2}" fill="${mix(EL.body, '#fbe3dc', open)}"/>`;
      if (mus > 0) {
        v += `<rect x="-128" y="${-R}" width="256" height="${R * 2 * eo(mus)}" fill="${EL.muscle}"/>`;
        for (let i = 0; i < 9; i++) { const x = -112 + i * 28; v += `<line x1="${x}" y1="${-R}" x2="${x}" y2="${-R + R * 2 * eo(mus)}" stroke="${i % 2 ? EL.muscleD : EL.muscleL}" stroke-width="7" opacity="0.8"/>`; }
      }
      v += '</g>';
      v += `<circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><rect x="${R * 0.66}" y="${R * 0.74}" width="34" height="112" rx="17" fill="${C.ochre}" transform="rotate(-42 ${R * 0.7} ${R * 0.7})"/>`;
      v += g(text(0, 0, '？', { size: 190, w: 900, fill: '#fff' }), { o: 1 - open });
      // 骨のかげ → ばつ
      const bo = win(t, cue(1) + 0.4, cue(2) - 0.1, 0.35);
      if (bo > 0) {
        v += g(`<g transform="rotate(90)" opacity="0.75">${boneIcon(250, 26, '#ffffff', '#b9ad95')}</g>`, { o: bo });
        v += g(cross(0, 0, 1.25), { o: bo * prog(t, cue(1) + 1.9, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(1) + 1.9, 0.3))) });
      }
      out += g(v, { x: LX, y: LY, s: lerp(0.5, 1, lk), o: lk });
      out += pop(badge('ほねは 1ぽんも ない', { fill: C.redUi, size: 48 }), t, cue(1) + 2.2, LX, 760, { end: cue(2) - 0.1 });
      out += pop(badge('きんにくが ぎっしり', { fill: EL.muscleD, size: 48 }), t, cue(2) + 1.0, LX, 760);
    }
    // カメレオン（ルーペのほうを向く）。吹き出しのしっぽは頭へ
    out += pop(`<g transform="scale(-0.62 0.62)">${chameleon(NOW.t, { holdLens: true, mouth: lineOf('K') ? 'open' : 'smile' })}</g>`, t, cue(2) + 1.4, 1720, 850);
    out += talkBubble('K', 1560, 610, 1640, 742);
    return out;
  },
});

// 5. 鼻と上くちびるが合わさって、のびたもの
SCENES.push({
  id: 'lip',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const EX = 480, EY = 840;
    out += `<ellipse cx="${EX + 30}" cy="${EY}" rx="420" ry="26" fill="${C.line}"/>`;
    const grow = eio(prog(t, cue(0) + 2.6, 3.0));
    const colK = 1 - prog(t, cue(1) - 0.2, 0.9);
    const mv = t - cue(1);
    const rest = TP.rest(t);
    const af = poseAt(t, [[cue(1) + 0.3, rest], [cue(1) + 1.4, TP.up], [cue(1) + 2.2, TP.up], [cue(1) + 3.3, TP.curl], [cue(1) + 4.0, TP.curl], [cue(1) + 5.0, TP.wave(t)], [cue(1) + 60, TP.wave(t)]]);
    const tr = { len: lerp(90, 430, grow), w1: lerp(84, 46, grow) };
    out += elAt(elephant(t, af, {
      tr, eye: mv > 0.3 ? 'happy' : 'open',
      trunkFn: pts => trunkDraw(pts, { wrinkles: colK < 0.5 }) + g(trunkHalf(pts, 1, EL.nose) + trunkHalf(pts, -1, EL.lip) +
        `<circle cx="${pts[pts.length - 1].x}" cy="${pts[pts.length - 1].y}" r="${pts[pts.length - 1].w / 2 - 4}" fill="${EL.nose}"/>`, { o: colK * prog(t, cue(0) + 0.5, 0.5) }),
    }), EX, EY, 1);
    // 色の見出し
    const lg = (col, s, x, y, st) => pop(`<rect x="-200" y="-44" width="400" height="88" rx="44" fill="#fff" filter="url(#shadow)"/><circle cx="-150" cy="0" r="26" fill="${col}"/>` + text(-106, 2, s, { size: 42, w: 900, anchor: 'start' }), t, st, x, y, { end: cue(1) - 0.1 });
    out += lg(EL.nose, 'はな', 1560, 330, cue(0) + 0.9) + lg(EL.lip, 'うえの くちびる', 1560, 480, cue(0) + 1.7);
    out += pop(text(0, 0, '＋', { size: 64, w: 900, fill: C.muted }), t, cue(0) + 1.7, 1560, 405, { end: cue(1) - 0.1 });
    out += pop(badge('あわさって ながく のびた', { fill: C.accent, size: 44 }), t, cue(0) + 4.2, 1560, 640, { end: cue(1) - 0.1 });
    out += pop(badge('じゆうに うごかせる', { fill: C.blueUi, size: 48 }), t, cue(1) + 0.6, 1590, 380);
    out += pop(badge('きんにくが はったつ', { fill: EL.muscleD, size: 48 }), t, cue(1) + 3.2, 1590, 520);
    return out;
  },
});

// 6. 筋肉の数
const personIcon = () => `<circle cx="0" cy="-92" r="34" fill="#f1c7a8"/><rect x="-40" y="-52" width="80" height="104" rx="30" fill="${C.blueUi}"/><rect x="-36" y="40" width="30" height="78" rx="14" fill="#5a6772"/><rect x="6" y="40" width="30" height="78" rx="14" fill="#5a6772"/><rect x="-74" y="-46" width="28" height="84" rx="14" fill="#f1c7a8" transform="rotate(12 -60 -46)"/><rect x="46" y="-46" width="28" height="84" rx="14" fill="#f1c7a8" transform="rotate(-12 60 -46)"/>`;
SCENES.push({
  id: 'muscles',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4);
    if (aO > 0) {
      const n1 = Math.round(650 * eo(prog(t, cue(0) + 1.6, 1.2))), n2 = Math.round(40000 * eo(prog(t, cue(1) + 1.9, 1.6)) / 100) * 100;
      let a = pop(card(700, 320) + g(personIcon(), { x: -230, y: -10, s: 1.05 }) + text(90, -100, 'ひとの からだ ぜんぶ', { size: 38, w: 900 }) +
        text(-70, 30, 'やく', { size: 40, w: 900, fill: C.muted }) + text(140, 30, String(n1), { size: 130, w: 900, fill: C.blueUi }), t, cue(0) + 0.1, 540, 300);
      const tp = trunkGeo(TP.rest(t), { x0: 0, y0: 0, len: 250, w0: 66, w1: 28 });
      a += pop(card(820, 320) + g(trunkDraw(tp), { x: -340, y: -120 }) + text(110, -100, 'ゾウの はな だけ', { size: 38, w: 900 }) +
        text(-170, 30, 'やく', { size: 40, w: 900, fill: C.muted }) + text(120, 30, n2 > 0 ? String(n2) : '？', { size: 130, w: 900, fill: EL.muscleD }), t, cue(1) + 0.1, 1340, 300);
      a += g(text(0, 0, '（きんにくの かず。ゾウの ほうは「…と いわれる」かず）', { size: 30, w: 700, fill: C.muted }), { x: 960, y: 510, o: prog(t, cue(1) + 3.6, 0.4) * (1 - prog(t, cue(2) - 0.2, 0.2)) });
      out += g(a, { o: aO });
      out += kidShow('B', t, 960, 860, { s: 0.6, start: cue(1) + 2.6, n: 0, end: cue(3) - 0.4, side: 'right' });
    }
    // たてと輪
    const bO = prog(t, cue(3) - 0.2, 0.5);
    if (bO > 0) {
      const X0 = 330, X1 = 1590, CY = 430, RY = 150, MID = 960;
      let b = `<rect x="${X0}" y="${CY - RY}" width="${X1 - X0}" height="${RY * 2}" fill="${EL.muscle}"/><ellipse cx="${X0}" cy="${CY}" rx="46" ry="${RY}" fill="${EL.muscle}"/><ellipse cx="${X1}" cy="${CY}" rx="46" ry="${RY}" fill="${EL.muscleL}" stroke="${EL.muscleD}" stroke-width="6"/>`;
      const k1 = eo(prog(t, cue(3) + 1.2, 1.2)), k2 = eo(prog(t, cue(3) + 3.6, 1.2));
      for (let i = 0; i < 7; i++) { const y = CY - 120 + i * 40; b += `<line x1="${X0}" y1="${y}" x2="${lerp(X0, MID - 20, k1)}" y2="${y}" stroke="${EL.muscleD}" stroke-width="9" stroke-linecap="round"/>`; }
      for (let i = 0; i < 9; i++) { const x = MID + 40 + i * 62; if (i / 9 < k2) b += `<path d="M ${x} ${CY - RY} A 46 ${RY} 0 0 1 ${x} ${CY + RY}" fill="none" stroke="#fff3ef" stroke-width="10" stroke-linecap="round"/>`; }
      b += `<line x1="${MID}" y1="${CY - RY - 26}" x2="${MID}" y2="${CY + RY + 26}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="10 12"/>`;
      b += text(960, 200, 'はなの きんにく', { size: 54, w: 900 });
      b += pop(badge('たてに ならぶ', { fill: EL.muscleD, size: 46 }), t, cue(3) + 1.2, 640, 680);
      b += pop(badge('わのように ならぶ', { fill: C.blueUi, size: 46 }), t, cue(3) + 3.6, 1280, 680);
      b += g(text(960, 780, 'この ふたつが かさなっている', { size: 40, w: 900, fill: C.muted }), { o: prog(t, cue(3) + 5.0, 0.4) });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. 筋肉の力で、重いものも持てる
SCENES.push({
  id: 'power',
  draw(t) {
    let out = zooBg() + topBadge();
    const EX = 470, EY = 820, ES = 0.95;
    const rest = TP.rest(t);
    const af = poseAt(t, [[cue(1) - 0.2, rest], [cue(1) + 0.9, TP.grip], [cue(1) + 1.4, TP.grip], [cue(1) + 2.8, TP.carry], [cue(1) + 60, TP.carry]]);
    const gp = curlC(trunkGeo(TP.grip)), lx = EX + gp[0] * ES, ly = EY + gp[1] * ES;
    out += `<rect x="${lx - 120}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/><rect x="${lx + 94}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/>`;
    const holding = t >= cue(1) + 1.3;
    if (!holding) out += elAt(logShape(), lx, ly, ES);
    const lift = Math.sin(Math.max(0, t - cue(1) - 2.8) * 2.4) * 2;
    out += elAt(elephant(t, u => af(u) + (holding ? lift * u : 0), { eye: holding ? 'happy' : 'open', hold: pts => { const c = curlC(pts); return { behind: holding ? elAt(logShape(), c[0], c[1], 1) : '' }; } }), EX, EY, ES);
    // 筋肉がちぢむ・ゆるむ
    const cO = win(t, cue(0) + 0.2, cue(1) - 0.2, 0.4);
    if (cO > 0) {
      const ph = t - cue(0) - 0.8, k = ph > 0 ? 0.5 - 0.5 * Math.cos(ph * 2.2) : 0;   // 0 ゆるむ 〜 1 ちぢむ
      const half = lerp(210, 130, k), fat = lerp(40, 68, k);
      let c = card(720, 400) + text(0, -140, 'きんにく', { size: 46, w: 900 });
      c += `<rect x="${-half - 60}" y="-20" width="60" height="40" rx="8" fill="${EL.boneL}"/><rect x="${half}" y="-20" width="60" height="40" rx="8" fill="${EL.boneL}"/>`;
      c += `<path d="M ${-half} 0 Q 0 ${-fat * 2} ${half} 0 Q 0 ${fat * 2} ${-half} 0 Z" fill="${EL.muscle}"/>` + [-0.5, 0, 0.5].map(d => `<path d="M ${-half + 20} 0 Q 0 ${d * fat * 2} ${half - 20} 0" fill="none" stroke="${EL.muscleD}" stroke-width="5" opacity="0.7"/>`).join('');
      const sh = k > 0.5;
      c += `<path d="${sh ? 'M -260 110 h 70 m -22 -18 l 22 18 l -22 18 M 260 110 h -70 m 22 -18 l -22 18 l 22 18' : 'M -120 110 h -80 m 22 -18 l -22 18 l 22 18 M 120 110 h 80 m -22 -18 l 22 18 l -22 18'}" stroke="${sh ? EL.muscleD : C.blueUi}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      c += text(0, 110, sh ? 'ちぢむ' : 'ゆるむ', { size: 50, w: 900, fill: sh ? EL.muscleD : C.blueUi });
      out += g(c, { x: 1420, y: 400, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    out += pop(badge('きんにくの ちからで もちあげる', { fill: EL.muscleD, size: 46 }), t, cue(1) + 3.0, 1300, 250);
    out += pop(text(0, 0, 'よいしょ！', { size: 60, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"' }), t, cue(1) + 1.6, 1250, 500, { end: cue(1) + 3.4 });
    return out;
  },
});

// 8. 骨がないから、どの向きにも曲がる
SCENES.push({
  id: 'bend',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // 左：うで（決まった所で曲がる）
    const w1 = 0.5 - 0.5 * Math.cos(t * 2.0);
    const A = armDraw(4, -lerp(15, 95, w1), Math.sin(t * 4) * 25, { bones: 1, rings: 1, t });
    out += pop(card(600, 470) + `<g transform="translate(-230 110) scale(0.5)">${A.svg}</g>` + text(0, -180, 'うで', { size: 46, w: 900 }) + text(0, 190, 'きまった ところで まがる', { size: 36, w: 900, fill: C.redUi }), t, 0.3, 370, 440);
    // 右：ゾウの鼻
    const EX = 1060, EY = 840;
    out += `<ellipse cx="${EX + 30}" cy="${EY}" rx="420" ry="26" fill="${C.line}"/>`;
    const c1 = cue(1), rest = TP.rest(t);
    const af = poseAt(t, [[cue(0) + 1.0, rest], [cue(0) + 2.4, TP.side], [cue(0) + 3.6, TP.down], [c1 - 0.3, TP.down], [c1 + 0.8, TP.up], [c1 + 1.5, TP.up], [c1 + 2.6, TP.curl], [c1 + 3.3, TP.curl], [c1 + 4.4, TP.wave(t)], [c1 + 60, TP.wave(t)]]);
    out += elAt(elephant(t, af, { eye: t > c1 ? 'happy' : 'open' }), EX, EY, 1);
    out += pop(badge('ほねも かんせつも ない', { fill: C.redUi, size: 44 }), t, cue(0) + 0.8, 1180, 170, { end: c1 + 0.8 });
    out += pop(badge('どの むきにも じゆうに まがる', { fill: C.blueUi, size: 46 }), t, c1 + 1.0, 1180, 170);
    return out;
  },
});

// 9. 鼻の大きさ（京都市動物園のトモ）
SCENES.push({
  id: 'size',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('きょうとし どうぶつえんに いた ゾウ「トモ」の はな', { fill: C.accent, size: 40 }), t, 0.3, 960, 180);
      const X0 = 420, Y0 = 470, LEN = 1080;
      const pts = trunkGeo(u => Math.sin(u * 6) * 5, { x0: X0, y0: Y0, len: LEN, w0: 190, w1: 64, N: 36 });
      a += g(trunkDraw(pts), { o: prog(t, 0.5, 0.5) });
      // 長さ
      const lk = eo(prog(t, cue(0) + 3.4, 1.2)), ty = 310;
      a += `<line x1="${X0 - 60}" y1="${ty}" x2="${lerp(X0 - 60, X0 + LEN + 30, lk)}" y2="${ty}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" opacity="${prog(t, cue(0) + 3.3, 0.2)}"/>`;
      if (lk > 0) for (let i = 0; i <= 18; i++) { const x = X0 - 60 + (LEN + 90) * i / 18; if (i / 18 <= lk) a += `<line x1="${x}" y1="${ty - (i % 9 ? 12 : 22)}" x2="${x}" y2="${ty + (i % 9 ? 12 : 22)}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`; }
      a += pop(card(520, 110) + text(-220, 2, 'ながさ', { size: 40, w: 900, anchor: 'start', fill: C.muted }) + text(230, 2, '182センチ', { size: 60, w: 900, anchor: 'end', fill: C.blueUi }), t, cue(0) + 4.4, 960, 310);
      a += pop(card(560, 110) + text(-240, 2, 'おもさ', { size: 40, w: 900, anchor: 'start', fill: C.muted }) + text(250, 2, '34.2キロ', { size: 60, w: 900, anchor: 'end', fill: EL.muscleD }), t, cue(0) + 6.9, 1490, 700);
      // 太い所のまわり
      const rk = prog(t, cue(1) + 0.3, 0.6);
      if (rk > 0) {
        a += g(`<ellipse cx="${X0 + 20}" cy="${Y0}" rx="40" ry="112" fill="none" stroke="${C.red}" stroke-width="10" stroke-dasharray="${rk * 520} 600"/>`, {});
        a += pop(card(960, 110) + text(-450, 2, 'いちばん ふとい ところの まわり', { size: 34, w: 900, anchor: 'start', fill: C.muted }) + text(450, 2, '78.4センチ', { size: 50, w: 900, anchor: 'end', fill: C.red }), t, cue(1) + 1.0, 580, 700);
      }
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.5);
    if (bO > 0) {
      let b = `<ellipse cx="960" cy="800" rx="800" ry="26" fill="${C.line}"/>`;
      [[330, 0.42, 0.8], [840, 0.62, 1.0], [1420, 0.78, 1.1]].forEach(([x, s, tl], i) => {
        b += pop(elAt(elephant(t + i * 1.3, TP.rest(t + i * 1.3), { tr: { len: 430 * tl } }), 0, 0, s), t, cue(2) + i * 0.5, x, 800);
      });
      b += pop(badge('ながさや おもさは 1とうごとに ちがう', { fill: C.accent, size: 46 }), t, cue(2) + 1.6, 960, 190);
      b += chipsRow([['ねんれい', C.blueUi], ['オスか メスか', C.redUi], ['しゅるい', C.ochre]], t, 620, 300, { start: cue(2) + 2.2, step: 0.5, size: 36 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'ほねは なくて、きんにくが つまっている', { size: 52, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ほねも かんせつも ない', C.redUi], ['きんにくが ぎっしり', EL.muscleD], ['どの むきにも まがる', C.blueUi]], t, 960, 660, { size: 38, start: 2.6, step: 1.2 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const armIc = `<g transform="translate(-40 26) scale(0.2)">${armDraw(0, -80, 0, {}).svg}</g>`;
      const elIc = `<g transform="translate(-22 50) scale(0.17)">${elephant(t, TP.rest(t))}</g>`;
      const items = [
        [armIc, 'じぶんの うでを まげて、どこで まがるか みる', C.ink],
        [elIc, 'ゾウの はなが、どこで どの むきに まがるか みる', C.ink],
        [warnIcon(0.8), 'どうぶつえんでは、さくから みを のりださない', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 220, 370 + i * 150);
      });
      b += pop(`<g transform="scale(0.8)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1640, 830, { s: 1 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 11. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「ゾウ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
