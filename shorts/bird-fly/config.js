// とりが とぶ ショート：縦の画面（1080×1920）用に描いた場面。道具（ハト・はばたき・矢印・はね・まえから 見た からだの なか・100この しかく）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
const lab2 = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0.01) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o: clamp(o) });
};
const skyV = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BD.sky}"/><stop offset="0.7" stop-color="${BD.sky2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
const cloudsV = (t, sp = 40) => [[200, 470, 0.8], [760, 560, 0.6], [1300, 440, 0.9]].map(([x, y, s], i) => cloud((((x - t * sp * (0.7 + i * 0.15)) % 1500) + 1500) % 1500 - 200, y, s, '#fff', 0.9)).join('');
const groundV = () => `<path d="M 0 1060 Q 300 1020 600 1050 T ${W} 1040 L ${W} 1920 L 0 1920 Z" fill="${BD.grass}"/>` + tree(90, 1070, 1.4) + tree(1000, 1060, 1.2, '#4c9a57');

window.SHORT = {
  words: ['ハト', 'バタバタ', 'つばさ', '空気', '下と後ろ', '持ち上がって', '前へ', '羽根', '重なり合って', 'ブラインド', 'すきま', '筋肉', '5分の1', '200分の1'],
  capMax: 11,
  override: {
    // 1. 公園のハトが バタバタと飛び立つ。つばさを大きく上げては、強く打ちおろす。鳥は どうして空を飛べる？
    hook(t) {
      const c1 = cue(1);
      let out = '';
      const aO = 1 - prog(t, c1 - 0.6, 0.5);
      if (aO > 0) {
        let a = skyV('hkv') + cloud(220, 520, 0.8) + cloud(820, 460, 0.6) + groundV();
        a += pigeon(260, 1110, 0.55, { k: null, legs: true, head: 22 + Math.max(0, Math.sin(t * 6)) * 26 });
        const fly = (x0, y0, st, dx, dy, dir, s) => {
          const f = prog(t, st, 3.4);
          if (f <= 0) return pigeon(x0, y0, s, { k: null, legs: true, dir, head: 10 + Math.max(0, Math.sin(t * 5 + st)) * 20 });
          const [k, op] = flap((t - st) * 4.2);
          return pigeon(x0 + dir * dx * f, y0 - dy * eo(f) + Math.sin(t * 9) * 6, s, { k, open: op, dir });
        };
        a += fly(520, 1100, cue(0) + 0.2, 420, 560, 1, 0.7) + fly(760, 1130, cue(0) + 0.7, 520, 480, -1, 0.65);
        const bt = at(0, 0.45);
        a += pop(g(olText(0, 0, 'バタ', { size: 84, sw: 16 }), { r: -10 }), t, bt, 800, 560, { end: c1 - 0.5 }) + pop(g(olText(0, 0, 'バタ', { size: 68, sw: 14 }), { r: 8 }), t, bt + 0.35, 380, 650, { end: c1 - 0.5 });
        out += g(a, { o: aO });
      }
      const bO = prog(t, c1 - 0.4, 0.5);
      if (bO > 0) {
        const [k, op] = flap((t - c1) * 0.9, 0.4);
        let b = skyV('hkv2') + cloudsV(t, 120);
        b += pigeon(560, 800 + k * 14, 1.35, { k, open: op });
        const up = clamp((k - 0.2) * 2), down = clamp((-k - 0.1) * 2.4);
        b += g(badge('おおきく あげる', { fill: BD.dark, size: 44 }), { x: 780, y: 470, o: up * prog(t, c1 + 0.3, 0.3) });
        b += g(badge('つよく うちおろす', { fill: BD.air, size: 44 }), { x: 640, y: 1130, o: down * prog(t, c1 + 0.3, 0.3) });
        out += g(b, { o: bO });
        out += kidShow('S', t, 150, 1250, { s: 0.55, start: cue(2) - 0.6, n: 0, look: [8, -6], side: 'right', size: 34 });
      }
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke"' }), t, cue(3) + 0.4, 900, 1080);
      return out;
    },
    // 2. 鳥は つばさで 空気を 下と後ろへ 押している。すると 体が 持ち上がって、前へ進む
    push(t) {
      const [k, op, dn, f] = flap(t * 0.8, 0.5);
      const lift = prog(t, cue(1), 0.6);
      let out = skyV('psv') + cloudsV(t, 90 + 90 * lift);
      const BX = 600, BY = 800 - 30 * eo(lift) + k * 14;
      out += pigeon(BX, BY, 1.25, { k, open: op });
      const pk = prog(t, at(0, 0.3), 0.5);
      if (pk > 0) [[-150, 110, 0], [-30, 150, 0.12], [90, 130, 0.24]].forEach(([dx, dy, dl]) => {
        const pu = dn ? clamp(f * 1.6 - dl) : 1, x1 = BX + dx, y1 = 800 + dy;
        out += arrow(x1, y1, x1 - 130, y1 + 130, BD.air, 18, eo(pk) * (0.55 + 0.45 * pu), 0.95);
      });
      out += pop(badge('くうきを、したと うしろへ おす', { fill: BD.air, size: 42 }), t, at(0, 0.45), 540, 1200);
      out += arrow(200, 640, 200, 480, BD.go, 24, eo(prog(t, at(1, 0.2), 0.5))) + pop(olText(0, 0, 'うく', { size: 62, ol: BD.go }), t, at(1, 0.25), 200, 430);
      out += arrow(830, 1010, 1010, 1010, BD.go, 24, eo(prog(t, at(1, 0.55), 0.5))) + pop(olText(0, 0, 'すすむ', { size: 62, ol: BD.go }), t, at(1, 0.6), 910, 940);
      return out;
    },
    // 3. 打ちおろすとき、さきの羽根は 重なり合って 前へ進む力。上げるときは ブラインドのように 開く。すきまを 空気が すりぬけるので じゃまされにくい
    feather(t) {
      let out = skyV('stv') + cloudsV(t, 70);
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      const seg = (a, b) => clamp((t - a) / (b - a));
      const d1a = c0 + 0.5, d1b = d1a + 2.2, u1b = d1b + 1.0, d2a = u1b + 0.3, d2b = d2a + 2.2, ua = c1 - 0.2, ub = c1 + 3.0, lp = cueE(2) + 0.2;
      let k = 1, op = 0, dn = 0, f = 0, lb = '';
      if (t < d1a) { k = 1; }
      else if (t < d1b) { f = seg(d1a, d1b); k = lerp(1, -0.85, eio(f)); dn = 1; lb = 'うちおろし'; }
      else if (t < u1b) { f = seg(d1b + 0.2, u1b); k = lerp(-0.85, 1, eio(f)); op = Math.sin(f * Math.PI); }
      else if (t < d2a) { k = 1; }
      else if (t < ua) { f = seg(d2a, d2b); k = lerp(1, -0.85, eio(f)); dn = f < 1 ? 1 : 0; lb = 'うちおろし'; }
      else if (t < lp) { f = seg(ua, ub); k = lerp(-0.85, 0.95, eio(f)); op = clamp(f * 5); lb = 'うちあげ'; }
      else { const st = flap((t - lp) / 3.6 + 0.3, 0.3); k = st[0]; op = Math.max(st[1], 1 - (t - lp) / 0.25); dn = st[2]; f = st[3]; lb = dn ? 'うちおろし' : 'うちあげ'; }
      const BX = 330, BY = 680, S = 0.95;
      if (dn) { const a = Math.sin(f * Math.PI); [[-160, 80], [-90, 140]].forEach(([dx, dy]) => { out += arrow(BX + dx, BY + dy + f * 20, BX + dx - 60, BY + dy + f * 20 + 70, BD.air, 14, 1, a * 0.95); }); out += arrow(BX + 190, BY - 10, BX + 300, BY - 10, BD.go, 18, 1, a); }
      out += pigeon(BX + (dn ? Math.sin(f * Math.PI) * 10 : 0), BY + k * 10, S, { k, open: op });
      if (!dn && op > 0.3 && k > -0.6) for (let i = 0; i < 4; i++) { const x = BX - 110 + i * 36, y0 = BY - 20 - k * 130, u = (t * 1.3 + i * 0.27) % 1; out += `<line x1="${x}" y1="${y0 - 50 + u * 110}" x2="${x}" y2="${y0 - 14 + u * 110}" stroke="${BD.air}" stroke-width="6" stroke-linecap="round" opacity="${0.8 * op * Math.sin(u * Math.PI)}"/>`; }
      // さきの はねを 大きく
      const CX = 760, CY = 860, R = 200, zk = prog(t, c0 + 0.3, 0.5);
      if (zk > 0) {
        let z = `<clipPath id="stcv"><circle cx="0" cy="0" r="${R}"/></clipPath><g transform="translate(${CX} ${CY})"><g clip-path="url(#stcv)"><rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" fill="#e3f2fb"/>`;
        for (let i = 0; i < 5; i++) { const x = (i - 2) * 70, w = lerp(48, 14, op); z += `<g transform="translate(${x} 206) rotate(${(i - 2) * 5})">${leaf(390, w, i % 2 ? BD.wing2 : BD.wing, BD.dark, 5)}</g>`; }
        if (op > 0.2) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = (i - 1.5) * 70, u = (t * 0.9 + i * 0.23 + j * 0.5) % 1, y = lerp(-190, 190, u); z += arrow(x, y - 44, x, y + 26, BD.air, 11, 1, op * Math.sin(u * Math.PI) * 0.9); }
        z += `</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="16"/></g>`;
        out += g(z, { o: zk }) + g(text(CX, CY - R - 34, 'さきの はね', { size: 40, w: 900, fill: BD.dark }), { o: zk });
      }
      if (lb) out += g(olText(0, 0, lb, { size: 58, ol: lb === 'うちおろし' ? BD.dark : BD.air, sw: 12 }), { x: 300, y: 960, o: (t < lp ? 1 : Math.min(1, Math.sin(clamp(f) * Math.PI) * 4)) * (1 - win2(t, cue(2) - 0.7, cueE(2) + 0.2)) });
      out += lab2(540, 1200, 'はねが かさなって、まえへ すすむ ちから', win2(t, at(0, 0.45), c1 - 0.3), { col: BD.dark, size: 34 });
      out += lab2(540, 1200, 'ブラインド みたいに ひらく', win2(t, at(1, 0.5), c3 - 0.2), { col: BD.air, size: 38 });
      out += lab2(540, 1200, 'くうきが すりぬける → じゃまされにくい', prog(t, at(3, 0.4), 0.3), { col: BD.air, size: 34 });
      out += kidShow('B', t, 130, 1250, { s: 0.5, start: cue(2) - 0.6, n: 0, side: 'right', size: 30 });
      return out;
    },
    // 4. つばさを動かすのは 胸の大きな筋肉。合わせて 体の重さの 5分の1ほど。人の 胸の筋肉は 200分の1ほど
    muscle(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const c1 = cue(1), aO = 1 - prog(t, c1 - 0.4, 0.4), bO = prog(t, c1 - 0.2, 0.4);
      if (aO > 0) {
        const u = ((t - 0.4) * 0.5) % 1, w = u < 0.5 ? eio(u / 0.5) : 1 - eio((u - 0.5) / 0.5), th = lerp(30, -28, w), glowR = u < 0.5 ? Math.sin(u / 0.5 * Math.PI) : 0;
        const X = 540, Y = 780;
        let a = g(chestFront(th, { red: prog(t, at(0, 0.2), 0.5), glowR }), { x: X, y: Y, s: 0.75 });
        a += pop(text(0, 0, 'まえから みた、からだの なか', { size: 34, w: 900, fill: C.muted }), t, 0.3, 540, 450);
        a += pop(badge('むねの おおきな きんにく', { fill: BD.meat, size: 42 }), t, at(0, 0.35), 540, 1120) + pointer(600, 1090, X + 64, Y + 76, BD.meat, prog(t, at(0, 0.35) + 0.2, 0.3));
        a += pop(badge('つばさを うごかす', { fill: BD.dark, size: 36 }), t, at(0, 0.65), 540, 1200);
        out += g(a, { o: aO });
      }
      if (bO > 0) {
        let b = pop(text(0, 0, 'からだの おもさを 100この しかくに', { size: 42, w: 900 }), t, c1 - 0.1, 540, 450);
        const n1 = 20 * eo(prog(t, at(1, 0.12), 1.6)), n2 = 0.5 * eo(prog(t, at(1, 0.58), 0.6));
        b += g(pigeon(0, 0, 0.42, { k: null, legs: true }), { x: 220, y: 560 }) + text(380, 570, 'とり', { size: 46, w: 900 });
        b += g(grid100(n1, BD.meat), { x: 280, y: 820, s: 0.98 * 0.62 });
        b += pop(badge('20こ ＝ 5ぶんの1', { fill: BD.meat, size: 38 }), t, at(1, 0.3), 280, 1010);
        const hO = prog(t, at(1, 0.5), 0.4);
        b += g(`<g transform="translate(700 600) scale(0.3)">${brother(t, { pose: 'stand' })}</g>` + text(840, 570, 'ひと', { size: 46, w: 900 }), { o: hO });
        b += g(grid100(n2, BD.meat), { x: 800, y: 820, s: 0.98 * 0.62, o: hO });
        b += pop(badge('はんぶん ＝ 200ぶんの1', { fill: BD.dark, size: 36 }), t, at(1, 0.66), 800, 1010);
        b += g(`<circle cx="${800 - 196 * 0.61 + 12}" cy="${820 - 196 * 0.61 + 12}" r="26" fill="none" stroke="${C.red}" stroke-width="6"/>`, { o: prog(t, at(1, 0.62), 0.4) * (0.6 + 0.4 * Math.sin(t * 6)) });
        b += g(text(540, 1180, 'むねの きんにくを くらべると', { size: 34, w: 900, fill: C.muted }), { o: prog(t, at(1, 0.2), 0.4) });
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
    const [k, op] = flap(t * 0.9, 0.4);
    let out = skyV('otv') + cloudsV(t, 80) + pigeon(560, 1000 + k * 14, 1.1, { k, open: op }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'つばさで くうきを', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'したと うしろへ おす！', { size: 78, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ハトには ちかづかないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
