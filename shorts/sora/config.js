// 夕やけ ショート：縦の画面（1080×1920）用。道具（空のグラデーション・太陽・光の玉・空気の層）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const ORANGE = '#ec6a2c';
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const clipR = (id, x, y, w, h, r = 36) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>`;
const frame = (x, y, w, h, r = 36) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="#fff" stroke-width="14"/>`;

window.SHORT = {
  words: ['青', '赤', 'オレンジ', '色が変わる', '小さなつぶ', '飛びちります', '青い光', '何倍も', '明るく青い', 'ななめに', '長い道のり', '飛びちりきって', '夕やけ'],
  capMax: 11,
  override: {
    // 1. 昼の青い空が、夕方には赤やオレンジに
    hook(t) {
      const c1 = cue(1), c3 = cue(3), k = eio(prog(t, c1 + 0.3, 3.2));
      let out = BG(mix('#e8f4ff', '#fff0e4', k), mix('#d6eaff', '#ffe0c8', k));
      const X = 60, Y = 420, W = 960, H = 760;
      let s = skyRect('skh', k, { x: X, y: Y, w: W, h: H });
      s += sunDisc(lerp(760, 900, k), lerp(560, 960, eio(k)), 70, k);
      const cc = mix('#ffffff', '#ffc9b3', k);
      s += cloud(220 + t * 10, 560, 0.9, cc) + cloud(560 + t * 6, 500, 0.7, cc) + cloud(380 - t * 5, 700, 0.55, cc, 0.85);
      s += `<path d="M 0 1010 Q 300 950 560 1010 T 1080 990 L 1080 1200 L 0 1200 Z" fill="${mix('#93cf8c', '#7a6d8f', k)}"/>`;
      s += house(700, 1040, 0.9, mix('#f4ead8', '#d9b9a8', k), mix('#c0624c', '#8a4a4a', k)) + tree(880, 1040, 0.9, mix('#3f8f4a', '#3d3f5a', k));
      s += `<path d="M 0 1090 Q 400 1040 700 1100 T 1080 1080 L 1080 1200 L 0 1200 Z" fill="${mix('#5fae5f', '#4a4766', k)}"/>`;
      out += clipR('hkc', X, Y, W, H) + `<g clip-path="url(#hkc)">${s}</g>` + frame(X, Y, W, H);
      out += pop(badge(k < 0.5 ? 'おひる' : 'ゆうがた', { fill: k < 0.5 ? C.blueUi : ORANGE, size: 44, pad: 36 }), t, 0.3, 200, 480);
      const eyes = t > c1 + 2 ? 'wide' : 'open';
      out += kidShow('S', t, 230, 1250, { s: 0.75, start: 0, n: 0, eyes, look: [5, -9] });
      out += kidShow('B', t, 420, 1250, { s: 0.75, start: 0, n: 1, eyes, look: [3, -9], bubble: false });
      const cO = win(t, c3 - 0.1, 1e9, 0.4);
      if (cO > 0) {
        let c = card(860, 330);
        c += skyRect('skc0', 0, { x: -400, y: -140, w: 360, h: 210, rx: 20 }) + sunDisc(-140, -80, 26, 0, { glow: 0.5 });
        c += skyRect('skc1', 1, { x: 40, y: -140, w: 360, h: 210, rx: 20 }) + sunDisc(320, 50, 26, 1, { glow: 0.5 });
        c += text(-220, 120, 'おひる', { size: 46, w: 900, fill: C.blueUi }) + text(220, 120, 'ゆうがた', { size: 46, w: 900, fill: ORANGE });
        c += text(0, -34, '？', { size: 96, w: 900, fill: C.ochre });
        out += g(c, { x: 540, y: 760 - (1 - eo(prog(t, c3 - 0.1, 0.5))) * 40, o: cO });
      }
      return out;
    },
    // 2. 光が空気のつぶにぶつかって飛びちる。青は赤の何倍も飛びちりやすい → どこを見ても青い
    blue(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#eaf5ff', '#d8ecff');
      const X = 60, Y = 420, W = 960, H = 600;
      let s = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#f6fbff"/>`;
      for (let i = 0; i < 48; i++) { const x = X + 50 + (i % 8) * 120 + rnd(i, 1) * 50, y = Y + 70 + Math.floor(i / 8) * 90 + rnd(i, 2) * 40; s += `<circle cx="${x}" cy="${y + Math.sin(t * 1.5 + i) * 4}" r="9" fill="#a9bccb"/>`; }
      // 光の玉（左から入って、つぶにぶつかると飛びちる）
      const names = Object.keys(LIGHT), PD = { red: 0.12, orange: 0.2, yellow: 0.3, green: 0.45, blue: 0.85, violet: 0.9 }, rate = 0.13, t0 = c0 + 0.2;
      const n = Math.floor((t - t0) / rate);
      for (let i = Math.max(0, n - 50); i <= n && t > t0; i++) {
        const age = t - (t0 + i * rate); if (age < 0) continue;
        const name = names[i % 6], col = LIGHT[name], y0 = Y + 60 + rnd(i, 3) * (H - 120), v = 420;
        const hit = rnd(i, 4) < PD[name], xd = X + 140 + rnd(i, 5) * 640;
        let x = X - 30 + v * age, y = y0, dx = 1, dy = 0, ring = '';
        if (hit && x > xd) {
          const a = (0.35 + rnd(i, 6) * 1.3) * Math.PI * (rnd(i, 7) < 0.5 ? 1 : -1), d = x - xd;
          dx = Math.cos(a); dy = Math.sin(a); x = xd + dx * d; y = y0 + dy * d;
          const rk = clamp(d / v / 0.35);
          if (rk < 1) ring = `<circle cx="${xd}" cy="${y0}" r="${16 + 46 * rk}" fill="none" stroke="${col}" stroke-width="6" opacity="${1 - rk}"/>`;
        }
        s += ring + `<line x1="${x - dx * 56}" y1="${y - dy * 56}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity="0.45"/>` + ballG(x, y, col, 14);
      }
      // どこを見ても青い（N18）
      const eO = prog(t, c3 - 0.2, 0.5);
      if (eO > 0) {
        let e = skyRect('ske', 0, { x: X, y: Y, w: W, h: H }) + sunDisc(X + 140, Y + 120, 56, 0) + `<path d="M ${X} ${Y + 520} Q 540 ${Y + 470} ${X + W} ${Y + 520} L ${X + W} ${Y + H} L ${X} ${Y + H} Z" fill="#6fba68"/>`;
        const EX = 720, EY = Y + 400;
        for (let i = 0; i < 18; i++) {
          const x = X + 260 + rnd(i, 8) * 680, y = Y + 40 + rnd(i, 9) * 300, k = prog(t, c3 + 0.2 + i * 0.08, 0.4); if (k <= 0) continue;
          const lk = prog(t, c3 + 0.6 + i * 0.08, 0.8);
          e += `<line x1="${x}" y1="${y}" x2="${lerp(x, EX, lk)}" y2="${lerp(y, EY, lk)}" stroke="#fff" stroke-width="4" stroke-dasharray="14 12" stroke-dashoffset="${-t * 60}" opacity="${0.6 * k}"/>` + g(ballG(0, 0, LIGHT.blue, 11), { x, y, s: Math.max(back(k), 0.001) });
        }
        e += `<g transform="translate(${EX} ${Y + 590}) scale(0.5)">${sister(NOW.t, { pose: 'stand', eyes: 'open', mouth: 'smile', look: [6, -9] })}</g>`;
        s += g(e, { o: eO });
      }
      out += clipR('blc', X, Y, W, H) + `<g clip-path="url(#blc)">${s}</g>` + frame(X, Y, W, H);
      out += pop(badge('くうきの つぶ（とても ちいさい）', { fill: '#7f95a6', size: 38, pad: 30 }), t, 0.3, 540, 1080, { end: c1 - 0.2 });
      out += pop(badge('ぶつかって とびちる！', { fill: C.blueUi, size: 46, pad: 36 }), t, c0 + 2.6, 540, 1170, { end: c1 - 0.2 });
      const pk = win(t, c1 + 0.2, c3 - 0.3, 0.4);
      if (pk > 0) {
        const bl = eo(prog(t, c1 + 0.6, 1.0)), rl = eo(prog(t, c1 + 1.2, 0.8));
        let c = card(700, 230);
        c += ballG(-280, -46, LIGHT.blue, 22) + `<rect x="-230" y="-66" width="${300 * bl}" height="40" rx="20" fill="${LIGHT.blue}"/>` + text(-230 + 300 * bl + 20, -44, 'とびちりやすい', { size: 36, w: 900, anchor: 'start', fill: C.blueUi });
        c += ballG(-280, 46, LIGHT.red, 22) + `<rect x="-230" y="26" width="${60 * rl}" height="40" rx="20" fill="${LIGHT.red}"/>` + text(-230 + 60 * rl + 20, 48, 'とびちりにくい', { size: 36, w: 900, anchor: 'start', fill: C.redUi });
        out += g(c, { x: 430, y: 1135, o: pk, s: lerp(0.95, 1, eo(pk)) });
      }
      out += kidShow('B', t, 940, 1250, { s: 0.55, start: c2 - 0.8, end: c3 - 0.2, n: 0, side: 'left', size: 42 });
      out += pop(badge('おひさまの ない ほうも あおい', { fill: C.blueUi, size: 44, pad: 36 }), t, c3 + 1.2, 540, 1130);
      return out;
    },
    // 3. 夕方は光がななめに長い道のりを通る → 青は途中で飛びちりきる → 赤やオレンジが残る
    sunset(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const skyK = eio(prog(t, c2 - 0.3, 2.0));
      let out = BG(mix('#eef6ff', '#fff0e4', skyK), mix('#dcecff', '#ffe0c8', skyK));
      const X = 60, Y = 420, W = 960, H = 640, SS = 0.65, TX = -190, TY = 413;
      const O = [EARTH.cx, EARTH.cy - EARTH.R];
      let s = `<g transform="translate(${TX} ${TY}) scale(${SS})">` + skyRect('sks', skyK, { x: 0, y: 0, w: 1920, h: 1100 });
      s += `<circle cx="${EARTH.cx}" cy="${EARTH.cy}" r="${EARTH.R + EARTH.H}" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-opacity="0.7" stroke-width="5" stroke-dasharray="16 12"/>`;
      s += `<circle cx="${EARTH.cx}" cy="${EARTH.cy}" r="${EARTH.R}" fill="${mix('#69b36a', '#4f5f5a', skyK)}"/>`;
      const mv = eio(prog(t, c0 + 0.6, 3.2)), ang = lerp(90, 5, mv) * Math.PI / 180, ux = Math.cos(ang), uy = -Math.sin(ang);
      const se = exitDist(O[0], O[1] - 30, ux, uy), B0 = [O[0] + ux * se, O[1] - 30 + uy * se], sd = se + 80, S = [O[0] + ux * sd, O[1] - 30 + uy * sd];
      s += sunDisc(S[0], S[1], 52, mv * 0.6);
      const red = eo(prog(t, c1 + 1.0, 1.6));
      s += `<linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="${S[0]}" y1="${S[1]}" x2="${O[0]}" y2="${O[1] - 30}"><stop offset="0" stop-color="#fffbe6"/><stop offset="0.5" stop-color="${mix('#fffbe6', '#ffc06a', red)}"/><stop offset="1" stop-color="${mix('#fffbe6', '#ff7a32', red)}"/></linearGradient>`;
      s += `<line x1="${S[0]}" y1="${S[1]}" x2="${O[0]}" y2="${O[1] - 30}" stroke="url(#beam)" stroke-width="24" stroke-linecap="round" opacity="0.95"/>`;
      const peel = (a, b, n) => { let o = ''; for (let i = 0; i < n; i++) { const ts = a + (b - a) * i / n, age = t - ts; if (age < 0 || age > 1.6) continue; const f = rnd(i, 11) * 0.92, px = lerp(B0[0], O[0], f), py = lerp(B0[1], O[1] - 30, f), q = rnd(i, 12) * Math.PI * 2, d = age * 260; o += ballG(px + Math.cos(q) * d, py + Math.sin(q) * d, LIGHT.blue, 14).replace(/<circle/, `<circle opacity="${1 - age / 1.6}"`); } return o; };
      s += peel(0.2, c0 + 0.6, 10) + peel(c1 - 0.2, c2 + 0.2, 80);
      s += `<g transform="translate(${O[0]} ${O[1] + 6}) scale(0.36)">${sister(NOW.t, { pose: 'stand', eyes: 'open', mouth: 'smile', look: [6, -6] })}</g></g>`;
      out += clipR('ssc', X, Y, W, H) + `<g clip-path="url(#ssc)">${s}</g>` + frame(X, Y, W, H);
      out += g(text(0, 0, 'くうきの そう', { size: 40, w: 900, fill: '#fff' }), { x: 860, y: 975, o: win(t, 0.3, c1, 0.4) });
      out += pop(badge(mv < 0.5 ? 'おひる' : 'ゆうがた', { fill: mv < 0.5 ? C.blueUi : ORANGE, size: 44, pad: 36 }), t, 0.3, 200, 480);
      out += pop(badge('みじかい みち', { fill: C.blueUi, size: 46, pad: 36 }), t, 0.3, 540, 1140, { end: c0 + 2.4 });
      out += pop(badge('ななめに ながい みちのり', { fill: C.ochre, size: 46, pad: 36 }), t, c0 + 3.8, 540, 1140, { end: c1 - 0.1 });
      out += pop(badge('あおは とちゅうで とびちる', { fill: C.blueUi, size: 46, pad: 36 }), t, c1 + 0.3, 540, 1140, { end: c2 - 0.1 });
      out += pop(badge('あか・オレンジが のこる！', { fill: ORANGE, size: 48, pad: 38 }), t, c2 + 0.2, 540, 1140);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('くうきが ひかりを', 76), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('とびちらせている！', 100, C.blueUi), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'たいようは ぜったいに ちょくせつ みないでね', { size: 38, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 100, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
