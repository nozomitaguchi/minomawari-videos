// でんしゃの ウィーン ショート：縦の画面（1080×1920）用に描いた場面。道具（でんしゃ・せんろ・えき・おとの なみ・ウィーンの もじ・インバーター・モーターの わぎり・つけたり けしたりの なみ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
// けしき（縦）。off：ながれた きょり、Y：レールの たかさ
function bgV(off, Y, wireY) {
  let o = `<rect width="${W}" height="1920" fill="${R.sky}"/>` + cloud(mod(300 - off * 0.05, 1400) - 160, 560, 0.7, '#fff', 0.85);
  for (let i = 0; i < 4; i++) { const x = mod(i * 420 - off * 0.2, 1680) - 300; o += `<ellipse cx="${f1(x)}" cy="${Y - 60}" rx="300" ry="${150 + (i % 2) * 50}" fill="${i % 2 ? R.hill : R.hill2}"/>`; }
  o += `<rect x="0" y="${Y - 80}" width="${W}" height="${1920 - Y + 80}" fill="#9fd08f"/>`;
  for (let i = 0; i < 3; i++) { const x = mod(i * 600 + 900 - off, 1800) - 200; o += `<rect x="${f1(x)}" y="${f1(wireY - 46)}" width="14" height="${f1(Y - wireY + 76)}" fill="#8d949b"/><rect x="${f1(x - 70)}" y="${f1(wireY - 26)}" width="84" height="8" fill="#8d949b"/>`; }
  return o + `<line x1="-20" y1="${f1(wireY)}" x2="${W + 20}" y2="${f1(wireY)}" stroke="#5c6873" stroke-width="5"/>`;
}
const trackV = (Y, off) => g(trackSide(Y, { off }), {});
// せんの うえを うごく てん
function along(pts, u) {
  const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = ls.reduce((a, b) => a + b, 0);
  let d = mod(u, 1) * tot;
  for (let i = 0; i < ls.length; i++) { if (d <= ls[i]) { const k = d / ls[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= ls[i]; }
  return pts[pts.length - 1];
}

window.SHORT = {
  words: ['ウィーン', '高く', 'インバーター', 'つけたり消したり', '鉄の芯', 'のびたり', 'ちぢんだり', 'ふるえ', '空気をゆらして'],
  capMax: 11,
  override: {
    // 1. 駅で電車が動き出す → 床の下から「ウィーン」→ だんだん高く → 何の音？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), Y = 1040, S = 1.0, TX = 70;
      const A = 30, VM = 520, tm = VM / A, dt = Math.max(0, t - (c0 + 1.0));
      const off = dt < tm ? 0.5 * A * dt * dt : 0.5 * A * tm * tm + VM * (dt - tm);
      let out = bgV(off, Y, Y - WIRE * S) + station(-300 - off, 1200 - off, Y, S) + trackSide(Y, { off });
      out += g(car(off / (30 * S) * 180 / Math.PI, { front: true, w: 940, panto: 470 }), { x: TX, y: Y, s: S });
      const sO = prog(t, c1 - 0.1, 0.4);
      if (sO > 0) {
        [TX + 250, TX + 690].forEach((x, i) => { out += sndArcs(x, Y - 50, t + i * 0.3, { dir: 90, spread: 62, r0: 24, r1: 110, o: sO, speed: 1.1 + Math.min(1.2, dt * 0.08) }); });
        const ph = mod(t - c1 - 0.1, 2.8);
        out += wiin(330, 1220, ph / 1.3, { size: 70, step: 18, n: 2, o: sO * (1 - prog(ph, 2.3, 0.4)) * (1 - prog(t, c3 - 0.3, 0.3)) });
      }
      out += head('ゆかの したから「ウィーン」', t, c1 + 0.3, c2 - 0.1, R.snd);
      // だんだん たかく
      const pO = win(t, c2 - 0.1, c3 + 0.1, 0.3);
      if (pO > 0) {
        const p = clamp((t - c2) / (cueE(2) - c2 + 0.6));
        let c = card(460, 220) + text(-200, -74, 'おとの たかさ', { size: 34, w: 900, anchor: 'start' });
        c += `<path d="M -190 -40 L -190 80 L 200 80" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
        const X = k => -170 + 350 * k, Yv = k => 66 - 110 * Math.pow(k, 0.9);
        const pts = []; for (let i = 0; i <= 30; i++) { const k = p * i / 30; pts.push([X(k), Yv(k)]); }
        c += pline(pts, 10, R.snd) + g(note(R.snd, 0.8), { x: X(p) + 4, y: Yv(p) - 30 });
        out += g(c, { x: 540, y: 600, o: pO, s: lerp(0.94, 1, eo(pO)) });
        out += head('だんだん たかく なる', t, c2 + 0.2, c3 - 0.1, R.snd);
      }
      out += head('なんの おと？', t, c3 + 0.2, 1e9, C.redUi, 54);
      out += pop(bigQ(150), t, cueF(3, 0.4), 540, 610);
      return out;
    },
    // 2. 上の電線から電気をもらい、床の下のモーターを回す → あいだにインバーター → とても速く、つけたり消したり
    motor(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const WY = 560, IX = 320, IY = 980, MX = 770, MY = 985, RY = 1100;
      out += `<line x1="0" y1="${WY}" x2="${W}" y2="${WY}" stroke="#5c6873" stroke-width="6"/>` + g(ctext(130, WY - 34, 'でんせん', { size: 36, w: 900, fill: C.muted }), { o: prog(t, 0.3, 0.3) });
      // しゃたい（きりぬき）
      out += `<g transform="translate(480 ${WY + 8})"><rect x="-46" y="0" width="92" height="12" rx="4" fill="${R.under}"/>` + pline([[-22, 70], [24, 36], [-8, 6]], 8, R.under) + `<rect x="-46" y="70" width="92" height="12" rx="4" fill="${R.under}"/></g>`;
      out += `<rect x="70" y="${WY + 90}" width="940" height="250" rx="26" fill="${R.body}" stroke="${R.railD}" stroke-width="4"/><rect x="72" y="${WY + 220}" width="936" height="30" fill="${R.band}"/>`;
      for (let i = 0; i < 6; i++) out += `<rect x="${110 + i * 150}" y="${WY + 120}" width="110" height="84" rx="10" fill="${R.glass}"/>`;
      out += `<rect x="70" y="${WY + 340}" width="940" height="30" fill="${R.under}"/>`;
      out += trackSide(RY, { off: 0 });
      [[220, RY - 34], [860, RY - 34]].forEach(([x, y]) => { out += g(wheel(34, t * 60), { x, y }); });
      out += g(invBox(220, 110), { x: IX, y: IY, s: 1 + 0.05 * win(t, c1, c2, 0.2) * Math.sin(t * 10) });
      out += g(motorSide(230, 110), { x: MX, y: MY });
      out += g(ctext(MX, MY + 2, 'モーター', { size: 36, w: 900, fill: '#fff' }), { o: prog(t, cueF(0, 0.6), 0.3) });
      // でんきの ながれ
      const P = [[480, WY], [480, WY + 90], [480, WY + 300], [IX, WY + 300], [IX, IY - 55]], P2 = [[IX + 110, IY], [MX - 115, MY]];
      const fl = prog(t, c0 + 0.6, 0.4);
      for (let i = 0; i < 6; i++) { const p = along(P, t * 0.35 + i / 6); out += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${R.elec}" stroke="#fff" stroke-width="3" opacity="${fl}"/>`; }
      const on2 = t > c2 ? (mod(t * 6, 1) < 0.5 ? 1 : 0.15) : 1;
      out += `<line x1="${P2[0][0]}" y1="${P2[0][1]}" x2="${P2[1][0]}" y2="${P2[1][1]}" stroke="${R.elecD}" stroke-width="10" opacity="${f1(fl * on2)}"/>`;
      out += head('でんきで モーターを まわす', t, c0 + 0.6, c1 - 0.1, R.elecD);
      out += tag(IX - 60, IY - 40, 230, 830, 'インバーター', prog(t, c1 + 0.3, 0.3), { size: 42, col: R.invD });
      out += head('あいだに インバーター', t, c1 + 0.3, c2 - 0.1, R.invD);
      // とても はやく つけたり けしたり
      const qO = prog(t, c2 + 0.2, 0.4);
      if (qO > 0) {
        let q = card(920, 110) + ctext(-330, 0, 'つける', { size: 30, w: 900, fill: R.elecD }) + ctext(-330, 34, 'けす', { size: 30, w: 900, fill: C.muted });
        q += sqWave('tmsq', -250, 420, 30, 60, 46, t * 260, R.elecD, 8);
        out += g(q, { x: 540, y: 1200, o: qO });
        out += head('とても はやく つけたり けしたり', t, c2 + 0.2, 1e9, R.elecD, 42);
      }
      return out;
    },
    // 3. 電気がふるえると、モーターの鉄の芯がのびたりちぢんだり → ふるえる鉄が空気をゆらして「ウィーン」
    core(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const v = prog(t, cueF(0, 0.35), 0.4), osc = Math.sin(t * 22) * 0.035 * v;
      const MX = 540, MY = 840;
      out += pop(motorCut(300, t * 120, 1 + osc, 1 - osc), t, 0.2, MX, MY);
      out += tag(MX + 210, MY - 210, 880, 600, 'てつの しん', prog(t, cueF(0, 0.25), 0.3), { size: 44, col: R.coreD });
      out += head('のびたり ちぢんだり', t, cueF(0, 0.45), c1 - 0.1, R.coreD, 48);
      out += g(ctext(0, 0, 'ほんの すこし（おおきく かいています）', { size: 32, w: 900, fill: C.muted }), { x: MX, y: 1200, o: win(t, cueF(0, 0.5), c1, 0.3) });
      // くうきが ゆれて おとに
      const sO = prog(t, c1 + 0.1, 0.4);
      if (sO > 0) {
        out += sndArcs(MX, MY, t, { n: 4, dir: -45, spread: 30, r0: 330, r1: 520, o: sO }) + sndArcs(MX, MY, t + 0.4, { n: 4, dir: 225, spread: 30, r0: 330, r1: 520, o: sO });
        const ph = mod(t - c1, 2.6);
        out += wiin(330, 1220, ph / 1.2, { size: 70, step: 16, n: 2, o: sO * (1 - prog(ph, 2.2, 0.3)) });
        out += head('くうきを ゆらして「ウィーン」', t, c1 + 0.2, 1e9, R.snd);
      }
      return out;
    },
    // 4. ふるえが速くなるほど、音は高く → 電車が速くなるにつれ「ウィーン」も高く
    pitch(t) {
      const c0 = cue(0), c1 = cue(1), D = sceneDur(NOW.i);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const sp = prog(t, 0.2, D - 1.0), f = lerp(1.2, 7, sp * sp), ph = t * (2 + 10 * sp);
      let c = card(960, 300) + text(-450, -110, 'ふるえ', { size: 36, w: 900, anchor: 'start', fill: R.elecD });
      c += wavePath(-420, 420, x => 20 + 80 * Math.sin((x / 840) * f * Math.PI * 2 - ph), R.elecD, 8, 2);
      out += g(c, { x: 540, y: 680, o: prog(t, 0.2, 0.4) });
      out += g(ctext(0, 0, sp < 0.5 ? 'ゆっくり' : 'はやい！', { size: 40, w: 900, fill: sp < 0.5 ? C.muted : R.snd }), { x: 900, y: 570, o: prog(t, 0.4, 0.3) });
      out += head('ふるえが はやいほど、たかい おと', t, c0 + 0.2, c1 - 0.1, R.snd, 42);
      // でんしゃが はやく なる
      const Y = 1180, off = 400 * t * t * 0.08 + 60 * t;
      out += `<rect x="0" y="${Y - 140}" width="${W}" height="${Y + 120 - (Y - 140)}" fill="#dff1f7"/>` + trackSide(Y, { off });
      out += g(car(off / 30 * 180 / Math.PI, { front: true, w: 720 }), { x: 180, y: Y, s: 0.6 });
      for (let i = 0; i < 3; i++) out += `<line x1="${f1(mod(i * 330 - off * 1.4, 1200) - 60)}" y1="${Y - 110 + i * 26}" x2="${f1(mod(i * 330 - off * 1.4, 1200) + 40)}" y2="${Y - 110 + i * 26}" stroke="#9fb8c4" stroke-width="5" stroke-linecap="round" opacity="${f1(sp)}"/>`;
      // おんぷが あがる
      for (let i = 0; i < 6; i++) { const st = 0.5 + i * (D - 1.5) / 6; out += pop(note(R.snd, 0.9), t, st, 150 + i * 150, 1000 - i * 28); }
      out += head('はやく なると「ウィーン」も たかく', t, c1 + 0.2, 1e9, R.snd, 40);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${R.sky}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('モーターの てつが', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('でんきで ふるえる おと！', 74, R.snd), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += trackSide(1190, { off: t * 200 }) + g(car(t * 300, { front: true, w: 720 }), { x: 180, y: 1190, s: 0.6 });
    return out;
  },
};
})();
