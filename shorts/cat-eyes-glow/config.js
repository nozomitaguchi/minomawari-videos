// ネコの め ショート：縦の画面（1080×1920）用に描いた場面。道具（ネコ・ライト・ひかり・めの だんめん・へや）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
// よるの そら（たて）
const nightV = (id) => {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CE.n1}"/><stop offset="1" stop-color="${CE.n2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 46; i++) o += `<circle cx="${f1(rnd(i, 1) * W)}" cy="${f1(rnd(i, 2) * 1000)}" r="${f1(1.5 + rnd(i, 3) * 2.5)}" fill="#fff" opacity="${f2(0.35 + rnd(i, 4) * 0.5)}"/>`;
  return o;
};
// よるの みち（たて）：いえ と へい
const streetV = (id, wallY = 1010) => {
  let o = nightV(id) + moon(900, 600, 0.9);
  [[150, 1.2], [560, 1.5], [960, 1.1]].forEach(([x, s], i) => { o += `<g transform="translate(${x} ${wallY}) scale(${s})"><rect x="-90" y="-150" width="180" height="150" fill="#1d2743"/><path d="M -110 -146 L 0 -230 L 110 -146 Z" fill="#161f38"/><rect x="${i % 2 ? -50 : 14}" y="-110" width="40" height="40" fill="#ffd98a" opacity="0.85"/></g>`; });
  o += `<rect x="0" y="${wallY}" width="${W}" height="120" fill="${CE.wall}"/><rect x="0" y="${wallY}" width="${W}" height="14" fill="#4c587b"/>`;
  for (let x = 50; x < W; x += 190) o += `<line x1="${x}" y1="${wallY + 14}" x2="${x}" y2="${wallY + 120}" stroke="#333c58" stroke-width="4"/>`;
  o += `<rect x="0" y="${wallY + 120}" width="${W}" height="${1920 - wallY - 120}" fill="#2a3350"/>`;
  return o;
};
const CX = 720, CY = 1010, CS = 1.7, EX = CX - 30, EYY = CY - 190 * CS;   // ネコ（へいの うえ）と かおの あたり

window.SHORT = {
  words: ['ピカッ', '緑や黄色', '光る', '光りません', '自分で', 'はね返して', '網膜', '鏡', 'タペタム', 'もう一度', '2回目', 'よく見えます'],
  capMax: 11,
  override: {
    // 1. 夜の道。ライトがあたると、ネコの目がピカッ → 緑や黄色に光る → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), SX = 170, SY = 1250, SS = 0.45;
      let out = streetV('vh');
      const P0 = cueF(0, 0.52), on = prog(t, P0, 0.35), [hx, hy] = handOf(SX, SY, SS), tx = hx + 60, ty = hy;
      out += beam('vhb', tx, ty, EX, EYY, 18, 170, on);
      out += g(catSit(t, on > 0.6 ? CE.glow : null, { dim: 0.6 }), { x: CX, y: CY, s: CS });
      if (on > 0.6) out += sparkle(CX - 150, EYY - 110, 40 * prog(t, P0 + 0.3, 0.3), t) + sparkle(CX + 170, EYY + 60, 30 * prog(t, P0 + 0.5, 0.3), t);
      out += burst(330, 640, 'ピカッ', t, P0 + 0.4, { col: CE.tapD, size: 70, end: c1 + 0.1 });
      out += kidShow('S', t, SX, SY, { s: SS, start: 0.1, n: 0, pose: 'point', look: [8, -5], eyes: on > 0.6 ? 'wide' : 'open', bubble: false, enter: 'pop' });
      out += g(torch(on > 0 ? 1 : 0), { x: tx, y: ty, s: 0.5, r: Math.atan2(EYY - ty, EX - tx) * 180 / Math.PI, o: prog(t, 0.5, 0.3) });
      out += head('ライトが あたると…', t, c0 + 0.3, P0 + 0.3, '#4a5677');
      out += head('ネコの めが ピカッ！', t, P0 + 0.4, c1 - 0.1, CE.tapD, 48);
      out += head('みどりや きいろに ひかる', t, c1 + 0.2, c2 - 0.1, CE.tapD);
      out += head('どうして ひかるの？', t, c2 + 0.3, 1e9, C.redUi, 50);
      out += pop(bigQ(150), t, cueF(2, 0.4), 330, 660);
      return out;
    },
    // 2. ライトを消すと光らない → 自分で光を出しているのではない → そこにある光をはね返している
    notemit(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), TX = 200, TY = 1170;
      let out = streetV('vn');
      const on = t < c2 - 1 ? 1 - prog(t, c0 + 0.5, 0.3) : prog(t, c2 + 0.2, 0.3);
      out += beam('vnb', TX, TY, EX, EYY, 22, 170, on);
      out += g(catSit(t, on > 0.5 ? CE.glow : null, { dim: 0.7 }), { x: CX, y: CY, s: CS });
      out += g(torch(on > 0.5 ? 1 : 0), { x: TX, y: TY, s: 1.0, r: Math.atan2(EYY - TY, EX - TX) * 180 / Math.PI, o: prog(t, 0.1, 0.3) });
      out += lab(250, 1040, on > 0.5 ? 'ライト あり' : 'ライト なし', prog(t, c0 + 0.6, 0.3), { col: on > 0.5 ? C.ochre : '#69685f', size: 42 });
      out += lab(330, 660, 'ひからない', win(t, c0 + 0.9, c2 + 0.2, 0.25), { col: '#69685f', size: 52 });
      // はねかえった ひかりが もどる
      const ro = prog(t, c2 + 0.6, 0.4);
      out += back2(EX - 50, EYY + 40, TX + 70, TY - 40, t, ro, 12);
      out += lab(330, 660, 'ひかる！', prog(t, c2 + 0.5, 0.25), { col: CE.tapD, size: 52 });
      out += head('ライトを けすと ひからない', t, c0 + 0.3, c1 - 0.1, '#4a5677');
      out += head('じぶんで ひかりを だして いない', t, c1 + 0.2, c2 - 0.1, '#4a5677', 42);
      out += head('ひかりを はねかえして いる', t, c2 + 0.3, 1e9, CE.tapD, 46);
      return out;
    },
    // 3. 目を横から切った絵：光はひとみから入って奥の網膜へ → 網膜のすぐうしろに、鏡のように光をはね返す層（タペタム）
    tapetum(t) {
      const c0 = cue(0), c1 = cue(1), x = 560, y = 840, S = 1.3, r = EY.r * S;
      let out = `<rect width="${W}" height="1920" fill="#f3efe6"/>`;
      const tp = prog(t, cueF(1, 0.35), 0.6), rt = win(t, cueF(0, 0.5), c1 + 0.3, 0.4);
      out += pop(eyeSec(t, { tap: tp, ret: rt }), t, 0.1, x, y, { d: 0.4, s: S });
      out += pop(`<circle r="80" fill="${CE.n2}"/>` + g(catFace(CE.glow, { dim: 0.6 }), { y: 10, s: 0.62 }), t, 0.2, 130, 1080);
      out += g(ctext(130, 1190, 'ネコの めを', { size: 30, w: 900, fill: C.muted }) + ctext(130, 1228, 'よこから みた え', { size: 30, w: 900, fill: C.muted }), { o: prog(t, 0.4, 0.3) });
      // はいる ひかり（きいろ）
      const X0 = 0, XP = x - r * 0.8, XR = x + r * 0.84, XT = x + r * 0.9, inK = eo(prog(t, c0 + 0.3, 1.6));
      const reach = tp > 0 ? XT : XR, xe = lerp(X0, reach, inK);
      if (inK > 0) {
        const ye = lerp(y - 14, y, (xe - X0) / (reach - X0));
        out += `<line x1="${X0}" y1="${y - 14}" x2="${f1(xe)}" y2="${f1(ye)}" stroke="${CE.beam}" stroke-width="22" stroke-linecap="round" opacity="0.9"/><line x1="${X0}" y1="${y - 14}" x2="${f1(xe)}" y2="${f1(ye)}" stroke="#fff7cf" stroke-width="8" stroke-linecap="round"/>`;
        out += lab(110, y - 80, 'ひかり', prog(t, c0 + 0.5, 0.3), { col: C.ochre, size: 38 });
      }
      // もどる ひかり（みどりの てんせん）
      const bk = prog(t, cueF(1, 0.6), 1.4);
      if (bk > 0) out += back2(XT, y + 6, lerp(XT, X0, eo(bk)), lerp(y + 6, y + 50, eo(bk)), t, 1, 12);
      out += tag(XP + 4, y - r * 0.3, 330, 570, 'ひとみ', win(t, c0 + 0.6, c1 + 0.2, 0.3), { size: 42 });
      out += tag(x + Math.cos(-0.6) * r * 0.84, y + Math.sin(-0.6) * r * 0.84, 900, 570, 'もうまく', prog(t, cueF(0, 0.5), 0.3), { size: 44, col: CE.retD });
      out += tag(x + Math.cos(0.5) * r * 0.93, y + Math.sin(0.5) * r * 0.93, 800, 1215, 'タペタム（かがみの そう）', prog(t, cueF(1, 0.4), 0.3), { size: 38, col: CE.tapD });
      out += lab(170, y + 120, 'はねかえる', prog(t, cueF(1, 0.75), 0.3), { col: CE.tapD, size: 36 });
      out += head('ひかりは ひとみから もうまくへ', t, c0 + 0.3, c1 - 0.1, CE.retD, 42);
      out += head('もうまくの うしろに かがみの そう', t, c1 + 0.3, 1e9, CE.tapD, 40);
      return out;
    },
    // 4. 網膜を通りぬけた光はタペタムではね返ってもう一度網膜へ → 2回目でつかまえるチャンス → だから暗くてもよく見える
    twice(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), rx = 560, rw = 150, tx = 790, tW = 46, y0 = 680, dy = 90, n = 5;
      let out = `<rect width="${W}" height="1920" fill="#f3efe6"/>`;
      const aO = 1 - prog(t, c2 - 0.4, 0.4);
      if (aO > 0) {
        let a = `<rect x="${rx}" y="${y0 - 70}" width="${rw}" height="${dy * (n - 1) + 140}" rx="30" fill="#fbd9e0" stroke="${CE.ret}" stroke-width="6"/>`;
        a += `<rect x="${tx}" y="${y0 - 70}" width="${tW}" height="${dy * (n - 1) + 140}" rx="14" fill="${CE.tap}"/>`;
        for (let i = 0; i < 6; i++) a += sparkle(tx + tW / 2, y0 - 40 + i * 88, 13, t + i * 0.7);
        a += lab(rx + rw / 2, y0 - 122, 'もうまく', 1, { col: CE.retD, size: 40 }) + lab(tx + 130, y0 - 122, 'タペタム', 1, { col: CE.tapD, size: 40 });
        const P = 0.9, V = 520, XS = 40, XC = rx + rw / 2, XM = tx, nb = Math.floor((t - c0 - 0.3) / P);
        const flash = Array(n).fill(0), hit = Array(n).fill(0);
        let balls = '';
        for (let i = Math.max(0, nb - 6); i <= nb; i++) {
          const ts = c0 + 0.3 + i * P, age = t - ts, ln = (i * 3) % n, yy = y0 + ln * dy, d = age * V;
          const first = ts > c1 && i % 2 === 0;           // 1かいめで つかまる つぶ
          const d1 = XC - XS, d2 = XM - XS, d3 = d2 + (XM - XC);
          let bx, col = CE.beam;
          if (d < d1) bx = XS + d;
          else if (first) { hit[ln] = 1; flash[ln] = Math.max(flash[ln], 1 - clamp((d - d1) / V / 0.7)); continue; }
          else if (d < d2) bx = XS + d;
          else if (d < d3 || ts <= c1) { bx = XM - (d - d2); col = CE.glow; if (bx < XS - 100) continue; }
          else { hit[ln] = 2; flash[ln] = Math.max(flash[ln], 1 - clamp((d - d3) / V / 0.7)); continue; }
          balls += ballG(bx, yy, col, 16);
        }
        for (let k = 0; k < n; k++) {
          const yy = y0 + k * dy;
          a += `<rect x="${rx + 30}" y="${yy - 26}" width="${rw - 60}" height="52" rx="26" fill="${mix('#f4a9b9', '#ffe27a', flash[k])}" stroke="${CE.retD}" stroke-width="5"/>`;
          if (flash[k] > 0.05 && hit[k]) a += g(text(0, 0, hit[k] === 1 ? '1かいめ' : '2かいめ！', { size: 40, w: 900, fill: hit[k] === 1 ? C.ochre : CE.tapD, extra: 'stroke="#f3efe6" stroke-width="8" paint-order="stroke"' }), { x: rx - 130, y: yy - 46, o: flash[k] });
        }
        a += balls;
        a += g(arrow2(170, y0 - 122, 380, y0 - 122, C.ochre, 12) + lab(90, y0 - 122, 'ひかり', 1, { col: C.ochre, size: 38 }), { o: prog(t, c0 + 0.3, 0.3) });
        a += lab(540, 1180, 'はねかえって もう いちど とおる', win(t, cueF(0, 0.45), c1 + 0.2, 0.3), { col: CE.tapD, size: 42 });
        a += lab(540, 1180, '2かいめで つかまえる チャンス', prog(t, cueF(1, 0.4), 0.3), { col: CE.tapD, size: 42 });
        out += g(a, { o: aO });
        out += head('タペタムで はねかえる', t, c0 + 0.3, c1 - 0.1, CE.tapD, 46);
        out += head('ひかりを つかまえる チャンスが 2かい', t, c1 + 0.2, c2 - 0.3, CE.retD, 38);
      }
      const bO = prog(t, c2 - 0.2, 0.4);
      if (bO > 0) {
        let b = pop(roomPic('vrh', 0.9), t, c2 + 0.1, 540, 660, { s: 0.7 }) + pop(roomPic('vrc', 0.42), t, c2 + 0.5, 540, 1010, { s: 0.7 });
        b += lab(540, 835, 'タペタムが ない め', prog(t, c2 + 0.4, 0.3), { size: 38, col: '#4a5677' }) + lab(540, 1190, 'ネコの め：よく みえる', prog(t, c2 + 0.8, 0.3), { size: 42, col: CE.tapD });
        out += g(b, { o: bO });
        out += head('くらい ところでも よく みえる', t, c2 + 0.2, 1e9, CE.tapD, 44);
      }
      return out;
    },
  },
  outro(t) {
    let out = nightV('vo');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('めの おくの かがみが', 78, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ひかりを はねかえす！', 80, CE.tapD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(catFace(CE.glow, { dim: 0.6 }), t, 0.9, 540, 1110, { s: 1.5 });
    return out;
  },
};
})();
