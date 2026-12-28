// ゆめ ショート：縦の画面（1080×1920）用に描いた場面。道具（ベッド・ゆめの くも・ゆめの え・かお）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f);
const arrow2 = (x1, y1, x2, y2, col, w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6; return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`; };
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const nightV = (id, seed = 1) => {
  let o = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${DR.night}"/><stop offset="1" stop-color="${DR.night2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
  for (let i = 0; i < 44; i++) o += `<circle cx="${(rnd(i, seed) * W).toFixed(1)}" cy="${(rnd(i, seed + 1) * 1920).toFixed(1)}" r="${(1.5 + rnd(i, seed + 2) * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.25 + rnd(i, seed + 3) * 0.45).toFixed(2)}"/>`;
  return o + HEADCLIP;
};
// ねがおの アップ（中心 0,0、半径 310）。dx: まぶたの したの めの うごき、mv: やじるしの こさ
const faceUp = (dx, mv) => {
  let f = `<clipPath id="vfc"><circle r="310"/></clipPath><circle r="322" fill="#fff"/><g clip-path="url(#vfc)"><rect x="-320" y="-320" width="640" height="640" fill="${CH.skin}"/>`;
  f += `<path d="M -330 -150 Q -200 -330 0 -300 Q 200 -330 330 -150 L 330 -330 L -330 -330 Z" fill="${CH.hairB}"/><path d="M -330 -150 Q -250 -180 -200 -230 Q -120 -170 -40 -240 Q 60 -170 150 -236 Q 220 -180 330 -150 L 330 -330 L -330 -330 Z" fill="${CH.hairB}"/>`;
  [-1, 1].forEach(sd => {
    const ex = sd * 150, ey = 0;
    f += `<path d="M ${ex - 70} ${ey - 96} Q ${ex} ${ey - 120} ${ex + 70} ${ey - 96}" fill="none" stroke="${CH.line}" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
    f += `<clipPath id="vlid${sd}"><ellipse cx="${ex}" cy="${ey}" rx="108" ry="60"/></clipPath><ellipse cx="${ex}" cy="${ey}" rx="108" ry="60" fill="${CH.skinShade}"/>`;
    f += `<g clip-path="url(#vlid${sd})"><circle cx="${ex + dx}" cy="${ey + 4}" r="46" fill="#dfa888"/><circle cx="${ex + dx - 12}" cy="${ey - 10}" r="16" fill="#f2cdb4" opacity="0.8"/></g>`;
    f += `<path d="M ${ex - 108} ${ey + 4} Q ${ex} ${ey + 74} ${ex + 108} ${ey + 4}" fill="none" stroke="${CH.line}" stroke-width="11" stroke-linecap="round"/>`;
    [-60, -20, 20, 60].forEach(lx => { f += `<line x1="${ex + lx}" y1="${ey + 46 - Math.abs(lx) * 0.22}" x2="${ex + lx * 1.12}" y2="${ey + 70 - Math.abs(lx) * 0.22}" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`; });
    f += `<circle cx="${ex + sd * 60}" cy="180" r="50" fill="${CH.cheek}" opacity="0.6"/>`;
    if (mv > 0) f += g(`<path d="M -66 0 L 66 0 M -46 -18 L -66 0 L -46 18 M 46 -18 L 66 0 L 46 18" fill="none" stroke="${DR.rem}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { x: ex, y: -150, o: mv });
  });
  return f + `<path d="M -12 110 Q 0 124 12 110" fill="none" stroke="${CH.skinShade}" stroke-width="9" stroke-linecap="round"/><path d="M -40 230 Q 0 256 40 230" fill="none" stroke="${CH.line}" stroke-width="10" stroke-linecap="round"/></g>`;
};

window.SHORT = {
  words: ['夢', 'レム睡眠', 'すばやく動く', '思い出しやすい', '5回', '気持ちを整理', '練習', '決まった答え'],
  capMax: 11,
  override: {
    // 1. 夜、ふとんでねむっていると → 空を飛んだり、知らない場所にいたり。夢を見る → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 290, BY = 930, T = NOW.t;
      let out = nightV('vh');
      out += `<g transform="translate(850 1040) scale(0.75)"><rect x="-150" y="-150" width="300" height="300" rx="20" fill="#3a4c78" stroke="#8f6a45" stroke-width="16"/>${g(moonIcon(52, '#3a4c78'), { x: 20, y: -20 })}<path d="M 0 -150 L 0 150 M -150 0 L 150 0" stroke="#8f6a45" stroke-width="10"/></g>`;
      out += g(bedTop('B', T), { x: BX, y: BY, s: 0.58 });
      out += zzz(BX + 70, BY - 60, T, 1 - prog(t, c1 - 0.3, 0.4));
      const s0 = c1 - 0.2;
      if (t > s0) {
        out += thinkDots(BX + 40, BY - 70, 470, 830, t, s0);
        const half = cueF(1, 0.28), k2 = prog(t, half, 0.6), q = prog(t, c2 + 0.2, 0.5);
        let inner = g(flyPic('vp1', 440, 260, T), { o: 1 - k2 }) + g(landPic('vp2', 440, 260, T), { o: k2 * (1 - q) });
        inner += g(text(0, 10, '？', { size: 200, w: 900, fill: DR.purple }), { o: q, s: lerp(0.7, 1, eo(q)) });
        out += pop(dreamCloud(660, 400, inner), t, s0 + 0.3, 640, 710);
      }
      out += head('よる、ねむって いると…', t, c0 + 0.2, c1 - 0.1, '#40527c');
      out += head('そらを とぶ ゆめ', t, c1 + 0.4, cueF(1, 0.28), C.blueUi, 48);
      out += head('しらない ばしょの ゆめ', t, cueF(1, 0.28) + 0.2, c2 - 0.1, DR.purple, 46);
      out += head('どうして ゆめを みるの？', t, c2 + 0.3, 1e9, C.redUi, 48);
      return out;
    },
    // 2. まぶたの下で目がすばやく動くときがある →「レム睡眠」→ レム睡眠のときに起きると夢を思い出しやすい
    rem(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = nightV('vr', 5);
      const mv = prog(t, cueF(0, 0.3), 0.5), dx = Math.sin(t * 10) * 54 * mv + Math.sin(t * 23) * 10 * mv;
      out += pop(faceUp(dx, mv), t, 0.1, 540, 860, { s: 0.98, d: 0.4 });
      out += pop(badge('レムすいみん', { fill: DR.rem, size: 62, pad: 46 }), t, c1 + 0.3, 540, 1215, { end: c2 - 0.1 });
      const cO = prog(t, c2 + 0.2, 0.4);
      if (cO > 0) {
        out += pop(cloudShape(300, 190, '#fff', 'filter="url(#shadow)"') + sparkle(-30, -8, 30, 1, DR.purple) + sparkle(40, 14, 18, 1, DR.purple), t, cueF(2, 0.45), 850, 640);
        out += pop(badge('ゆめを おもいだしやすい', { fill: DR.purple, size: 48, pad: 40 }), t, cueF(2, 0.5), 540, 1215);
      }
      out += head('まぶたの したで めが うごく', t, c0 + 0.3, c1 - 0.1, '#40527c');
      out += head('これが「レムすいみん」', t, c1 + 0.2, c2 - 0.1, DR.rem, 48);
      out += head('レムすいみんの ときに おきると…', t, c2 + 0.2, 1e9, DR.rem, 40);
      return out;
    },
    // 3. レム睡眠は一晩に5回ほど → だから一晩に5回くらい夢を見ている、と考えられている
    rem5(t) {
      const c0 = cue(0), c1 = cue(1), X0 = 90, BW = 900, Y = 840;
      let out = nightV('v5', 9);
      out += `<rect x="${X0}" y="${Y - 50}" width="${BW}" height="100" rx="50" fill="#40527c"/>`;
      out += g(moonIcon(46, DR.night), { x: 130, y: 1020 }) + text(230, 1024, 'よる', { size: 42, w: 900, fill: '#dfe7f7' });
      out += sunDisc(950, 1020, 40, 0.2, { glow: 0.6 }) + text(850, 1024, 'あさ', { size: 42, w: 900, fill: '#dfe7f7' });
      out += g(arrow2(320, 1020, 760, 1020, '#8fa2c8', 8), { o: 0.8 });
      out += g(text(0, 0, 'ひとばんの ねむり', { size: 50, w: 900, fill: '#fff' }), { x: 540, y: 1110, o: prog(t, 0.3, 0.3) });
      for (let i = 0; i < 5; i++) {
        const cx = X0 + BW * (i + 0.62) / 5.1, st = c0 + 0.8 + i * 0.45;
        out += pop(`<rect x="-66" y="-50" width="132" height="100" rx="32" fill="${DR.rem}"/>` + [-1, 1].map(sd => `<path d="M ${sd * 28 - 17} -4 Q ${sd * 28} 13 ${sd * 28 + 17} -4" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`).join(''), t, st, cx, Y);
        out += pop(`<circle r="36" fill="#fff"/>` + text(0, 3, i + 1, { size: 46, w: 900, fill: DR.rem }), t, st + 0.15, cx, Y + 100);
        if (t > c1) out += pop(cloudShape(160, 106, '#fff') + sparkle(-14, -6, 18, 1, DR.purple) + sparkle(22, 8, 11, 1, DR.purple), t, c1 + 0.5 + i * 0.4, cx, Y - 150 + Math.sin(NOW.t * 2 + i) * 5);
      }
      out += g(`<rect x="-24" y="-18" width="48" height="36" rx="14" fill="${DR.rem}"/>` + text(40, 2, '＝ レムすいみん', { size: 40, w: 900, fill: '#fff', anchor: 'start' }), { x: 370, y: 1200, o: prog(t, c0 + 0.6, 0.4) });
      out += g(text(0, 0, 'ひとばんに 5かい ほど', { size: 66, w: 900, fill: '#ffd9a8' }), { x: 540, y: 580, o: win(t, cueF(0, 0.5), c1 + 0.2, 0.3) });
      out += g(text(0, 0, 'ゆめも 5かい くらい？', { size: 66, w: 900, fill: '#fff' }), { x: 540, y: 580, o: prog(t, cueF(1, 0.45), 0.4) });
      out += head('レムすいみんは なんかい？', t, c0 + 0.2, c1 - 0.1, DR.rem, 46);
      out += head('ゆめは ひとばんに なんかい？', t, c1 + 0.2, 1e9, DR.purple, 44);
      return out;
    },
    // 4. 気持ちを整理するのに役立つのかも → こわいことが起きたときの練習だという考えも → どれもまだ決まった答えではない
    why(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += pop(dreamCloud(460, 280, text(0, 6, '？', { size: 150, w: 900, fill: DR.purple }), DR.purpleSoft), t, 0.2, 540, 650);
      const mk = (title, icon) => card(820, 180) + g(icon, { x: -320 }) + text(-250, 2, title, { size: 46, w: 900, anchor: 'start' });
      const heart = `<path d="M 0 30 C -60 -10 -44 -56 -16 -52 Q 0 -50 0 -32 Q 0 -50 16 -52 C 44 -56 60 -10 0 30 Z" fill="#ef7d8e" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`;
      const shield = `<path d="M 0 -50 L 44 -34 L 40 10 Q 30 40 0 52 Q -30 40 -40 10 L -44 -34 Z" fill="#7fb0e0" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M -16 0 l 12 12 l 22 -26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
      out += pop(mk('きもちを せいりする？', heart), t, c0 + 0.5, 540, 900);
      out += pop(mk('こわい ことの れんしゅう？', shield), t, c1 + 0.5, 540, 1110);
      out += head('ゆめを みる わけの かんがえ', t, c0 + 0.2, c2 - 0.1, DR.purple, 44);
      out += head('まだ きまった こたえでは ない', t, c2 + 0.3, 1e9, C.ochre, 44);
      return out;
    },
  },
  outro(t) {
    let out = nightV('vo', 13);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('きもちの せいり？ れんしゅう？', 58, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('まだ きまって いない！', 80, DR.purple), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(cloudShape(300, 200, DR.purpleSoft) + g(moonIcon(34, DR.purpleSoft), { x: -34, y: -6 }) + sparkle(56, -22, 24) + sparkle(94, 26, 13), t, 0.9, 540, 1100);
    return out;
  },
};
})();
