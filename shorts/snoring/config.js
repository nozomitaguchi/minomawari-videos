// いびき ショート：縦の画面（1080×1920）用に描いた場面。道具（ねて いる 人・頭の だんめん・音の なみ・Zzz）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
const OX = 520, OY = 850, S = 1.0, P = p => [OX + p[0] * S, OY + p[1] * S];
const nightV = () => {
  let s = `<rect width="${W}" height="1920" fill="${SN.night}"/>`;
  s += `<rect x="700" y="430" width="300" height="250" rx="14" fill="#101a2e" stroke="#5a6a88" stroke-width="12"/><line x1="850" y1="430" x2="850" y2="680" stroke="#5a6a88" stroke-width="7"/><line x1="700" y1="555" x2="1000" y2="555" stroke="#5a6a88" stroke-width="7"/>`;
  s += `<path transform="translate(930 500) scale(0.6)" d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="${C.yellow}"/>` + [[740, 480], [780, 640], [900, 640], [760, 590]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 2) * 2}" fill="#fff" opacity="0.8"/>`).join('');
  s += `<rect x="0" y="1060" width="${W}" height="860" fill="#39445c"/><rect x="0" y="1060" width="${W}" height="8" fill="#2c3650"/>`;
  return s;
};

window.SHORT = {
  words: ['いびき', '起きている', '空気の通り道', '広く', 'ねむる', 'ゆるみ', '舌', 'せまく', 'いきおい', 'ブルブル', 'ふるえ'],
  capMax: 11,
  override: {
    // 1. 夜、お父さんが ねむると「グーッ、ガーッ」。起きているときは出ないのに、どうして？
    hook(t) {
      let out = nightV();
      const FY = 1020, on = prog(t, cue(1) - 0.3, 0.6), ph = t * 1.5, breath = 0.5 + 0.5 * Math.sin(ph);
      out += sleeper(t, 110, FY, { mode: 'back', s: 0.36, len: 760, breath, mouth: on * (0.45 + 0.55 * breath) });
      out += zzz(300, 780, t, 1 - on, '#cfe0f5', 1.2);
      out += waves(250, 824, -62, t, { o: on, n: 3, r0: 30, dr: 30 });
      const loud = on * (0.5 + 0.5 * Math.sin(ph));
      out += burst(360, 600, 'グーッ', t, cue(1) + 0.5, { col: SN.vibDk, size: 72, shake: 3 * loud, fill: SN.vibLt });
      out += burst(560, 470, 'ガーッ', t, cue(1) + 1.8, { col: SN.vibDk, size: 80, shake: 4 * loud, fill: SN.vibLt });
      out += kidShow('S', t, 880, 1250, { s: 0.5, start: cue(2) - 0.6, n: 0, look: [-8, 0], side: 'left', size: 34 });
      out += pop(text(0, 0, '？', { size: 160, w: 900, fill: C.yellow, extra: `stroke="${SN.night2}" stroke-width="14" paint-order="stroke"` }), t, cue(3) + 0.4, 880, 860);
      return out;
    },
    // 2. 起きているときは、空気の通り道が広い。ねむると、のどの筋肉がゆるむ。舌が おくへ下がって、通り道がせまくなる
    narrow(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const relax = eio(prog(t, cue(2) + 0.2, 2.2)), hiA = Math.max(win2(t, cue(0) + 1.0, cueE(0) + 0.2), prog(t, at(2, 0.6), 0.4));
      const asleep = t > cue(1) + 0.3;
      out += g(headCut(t, { flow: 1, relax, eye: asleep ? 'closed' : 'open', hiAir: hiA }), { x: OX, y: OY, s: S, o: prog(t, 0.1, 0.4) });
      out += lab(OX, 450, 'おきて いる', (1 - prog(t, cue(1) + 0.1, 0.3)) * prog(t, 0.2, 0.3), { size: 44 });
      out += lab(OX, 450, 'ねむって いる', prog(t, cue(1) + 0.3, 0.3), { size: 44, col: C.blueUi });
      out += zzz(OX - 300, 540, t, prog(t, cue(1) + 0.6, 0.4), C.blueUi, 1.1);
      const a = P([66 + 50 * relax + (142 - 66 - 50 * relax) / 2, 150]);
      out += tag(a[0], a[1], 900, 760, 'ひろい', win2(t, cue(0) + 1.0, cue(1) + 0.2), { col: SN.airDk, size: 44 });
      out += burst(790, 600, 'のどが ゆるむ', t, cue(1) + 1.0, { col: SN.softDk, size: 44, end: cue(2) + 0.2 });
      const tO = win2(t, cue(2) + 0.2, cueE(2) + 0.3), tp = P([-110 + 50 * relax, 130]);
      out += g(arrow2(tp[0], tp[1], tp[0] + 100, tp[1], SN.softDk, 12), { o: tO });
      out += burst(790, 600, 'したが さがる', t, cue(2) + 0.6, { col: SN.softDk, size: 44 });
      out += tag(a[0], a[1], 900, 760, 'せまい', prog(t, at(2, 0.6), 0.4), { col: SN.vibDk, size: 44 });
      return out;
    },
    // 3. 通り道がせまいほど、空気のいきおいが強い。ゆるんだ やわらかいところが ブルブル。このふるえが いびきの音
    shake(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const vib = prog(t, cue(1) + 0.2, 0.5), snd = prog(t, cue(2) - 0.1, 0.5);
      out += g(headCut(t, { relax: 1, flow: 1, speed: 0.3, vib, eye: 'closed', hiAir: win2(t, cue(0) + 0.4, cue(1)), hiSoft: win2(t, cue(1) + 0.2, cue(2)) }), { x: OX, y: OY, s: S, o: prog(t, 0.1, 0.4) });
      const fO = prog(t, cue(0) + 0.8, 0.4);
      if (fO > 0) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1, p = P([126 + (i - 1) * 9, 90 + u * 110]); out += `<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1] + 30}" stroke="${SN.flow}" stroke-width="6" stroke-linecap="round" opacity="${(fO * Math.sin(Math.PI * u)).toFixed(2)}"/>`; }
      const q = P([129, 150]);
      out += tag(q[0], q[1], 860, 1200, 'いきおいが つよい', win2(t, cue(0) + 1.0, cue(1) + 0.2), { col: SN.flow, size: 40 });
      const sp = P([86, 56]);
      out += tag(sp[0], sp[1], 800, 470, 'やわらかい ところ', win2(t, cue(1) + 0.3, cue(2) + 0.2), { col: SN.softDk, size: 40 });
      out += burst(830, 650, 'ブルブル', t, cue(1) + 1.0, { col: SN.vibDk, size: 56, shake: 3, fill: SN.vibLt, end: cue(2) + 0.2 });
      // いびきの 音（鼻・口から）
      const m = P([-262, 40]);
      out += waves(m[0], m[1], 180, t, { o: snd, n: 3, r0: 30, dr: 34, spread: 40 });
      out += burst(250, 500, 'グーッ', t, cue(2) + 0.4, { col: SN.vibDk, size: 72, shake: 3, fill: SN.vibLt });
      out += burst(750, 640, 'いびきの おと！', t, cue(2) + 0.9, { col: SN.vibDk, size: 48, fill: SN.vibLt });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${SN.night}"/><rect x="0" y="1060" width="${W}" height="860" fill="#39445c"/>` + sleeper(t, 110, 1020, { mode: 'back', s: 0.36, len: 760, breath: 0.5 + 0.5 * Math.sin(t * 1.5), mouth: 0.6 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'のどの やわらかい ところが', { size: 58, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ふるえて いる おと！', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ねて いる ひとの くちや はなを ふさがないでね', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
