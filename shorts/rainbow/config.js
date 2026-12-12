// にじ ショート：縦の画面（1080×1920）用に描いた場面。道具（にじの弧・雨・雨つぶ・光のすじ・天気の小さな絵）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff') => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#22305c" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const VS = { w: W, h: 1920 };
// 縦の画面用の雨つぶ（まん中 D）。本編の dropPath と同じ計算
const D = { cx: 560, cy: 840, R: 240 };
function dp(r = 40.2, i = 59.4) {
  const { cx, cy, R } = D, P = a => [cx + R * Math.cos(rad(a)), cy - R * Math.sin(rad(a))];
  const aE = 180 - i, aB = aE - (180 - 2 * r), aX = aB - (180 - 2 * r), Dg = 180 + 2 * i - 4 * r;
  return { E: P(aE), B: P(aB), X: P(aX), d: [Math.cos(rad(Dg)), Math.sin(Dg * Math.PI / 180)] };
}
const nightBg = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a2a"/><stop offset="1" stop-color="${C.night2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>` +
  Array.from({ length: 50 }, (_, i) => `<circle cx="${(rnd(i, 21) * W).toFixed(1)}" cy="${(400 + rnd(i, 22) * 880).toFixed(1)}" r="${(1.5 + rnd(i, 23) * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.2 + rnd(i, 24) * 0.45).toFixed(2)}"/>`).join('');

window.SHORT = {
  words: ['にじ', '雨のあと', '反対がわ', '背中', '白い光', 'いろいろな色', '曲がる角度', '色に分かれます', '雲にかくれて', '雨つぶがなくなります', 'すぐにお日さまが出たとき', 'ねらいめ'],
  capMax: 11,
  override: {
    // 1. 夕立がやんで、うしろからお日さま。前の空に にじ
    hook(t) {
      const k = eio(prog(t, cue(0) - 0.2, 3.4));
      let out = skyG('skh', mix('#76828f', '#4c97dc', k), mix('#bcc4cc', '#d6edfa', k), VS);
      out += g(sunDisc(150, 540, 70, 0), { o: eo(prog(t, cue(0) + 1.4, 2.2)) });
      out += rainFx(lerp(-40, 760, k), 1120, 460, 1120, t, { n: 60, seed: 3, o: lerp(1, 0.6, k) });
      out += bow(640, 1170, 470, 22, { k: eo(prog(t, cue(1) - 0.3, 1.8)), o: 0.92 });
      const cx = lerp(0, 760, k);
      out += cloud(150 + cx * 1.4, 540, 1.5, RB.cloudDk, 1) + cloud(560 + cx, 500, 1.7, RB.cloud, 1) + cloud(960 + cx * 0.6, 550, 1.5, RB.cloudDk, 1);
      out += `<path d="M 0 1110 Q 300 1050 560 1090 T 1080 1070 L 1080 1920 L 0 1920 Z" fill="${mix('#7d9d83', '#93cf8c', k)}"/>`;
      out += house(780, 1092, 0.75) + tree(960, 1088, 0.75, mix('#3d7a52', '#3f8f4a', k));
      out += `<path d="M 0 1190 Q 400 1140 760 1200 T 1080 1180 L 1080 1920 L 0 1920 Z" fill="${mix('#5f8a66', '#5fae5f', k)}"/>`;
      const eyes = t > cue(1) + 0.6 ? 'wide' : 'open';
      out += kidShow('S', t, 230, 1250, { s: 0.45, start: 0, n: 0, eyes, look: [6, -8] });
      out += kidShow('B', t, 420, 1250, { s: 0.45, start: 0.2, n: 1, eyes, look: [6, -8], bubble: false });
      out += pop(text(0, 0, '？', { size: 220, w: 900, fill: '#fff', extra: STROKE }), t, cue(3) + 0.4, 820, 830);
      return out;
    },
    // 2. にじが出るのは、いつも お日さまの反対がわ
    where(t) {
      const GY = 1130;
      let out = skyG('skw', '#4f93d6', '#d4ecfa', VS);
      const k1 = prog(t, 0.1, 0.6);
      out += rainFx(520, 1100, 600, GY - 30, t, { n: 40, seed: 4, o: k1 });
      out += bow(840, GY, 360, 14, { k: eo(prog(t, cue(0) + 0.8, 1.4)), o: 0.95 });
      out += g(cloud(720, 580, 1.3, RB.cloudDk, 1) + cloud(990, 550, 1.5, RB.cloud, 1), { o: k1 });
      out += pop(sunDisc(0, 0, 64, 0), t, 0.2, 150, 640);
      out += g(text(150, 760, 'おひさま', { size: 40, w: 900, fill: '#fff', extra: STROKE }), { o: prog(t, 0.6, 0.4) });
      out += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${RB.grass}"/><rect x="0" y="${GY}" width="${W}" height="14" fill="${RB.grassDk}"/>`;
      out += pop(badge('いつも おひさまの はんたいがわ', { fill: C.blueUi, size: 44 }), t, cue(0) + 0.4, 540, 450);
      const a1 = win(t, cue(0) + 1.0, cue(1) - 0.1, 0.3);
      out += g(arrow2(290, 940, 190, 730, C.ink, 9) + arrow2(390, 940, 640, 860, C.ink, 9), { o: a1 });
      const L = eo(prog(t, cue(1) + 0.2, 1.4)), lo = prog(t, cue(1), 0.3);
      [[190, 650, 790, 900], [190, 670, 860, 990], [185, 630, 720, 820]].forEach(([x1, y1, x2, y2], i) => { out += seg([x1, y1], [x2, y2], L, RB.ray, 12 - i * 2, 0.9 * lo) + drop(x2, y2, 16, lo); });
      out += tag(300, 1030, 230, 900, 'せなかに おひさま', prog(t, cue(1) + 0.8, 0.3));
      out += tag(800, 905, 800, 1060, 'まえに あめつぶ', prog(t, cue(1) + (cueE(1) - cue(1)) * 0.5, 0.3), { col: C.blueUi });
      out += kidShow('B', t, 340, GY + 6, { s: 0.4, start: 0.2, n: 0, look: [7, -5], bubble: false });
      return out;
    },
    // 3. 白い光には いろいろな色。色ごとに曲がる角度がちがうので、色に分かれる
    colors(t) {
      let out = nightBg('ncl');
      const W0 = dp();
      out += sunDisc(80, W0.E[1], 44, 0) + drop(D.cx, D.cy, D.R) + beam([130, W0.E[1]], W0.E, eo(prog(t, 0.2, 0.8)));
      const mk = prog(t, cue(0) + 0.8, 0.5) * (1 - prog(t, cue(1) + 0.4, 0.4));
      if (mk > 0) for (let i = 0; i < 10; i++) {
        const f = (t * 0.3 + i / 10) % 1, x = lerp(150, W0.E[0] - 12, f);
        out += `<circle cx="${x.toFixed(1)}" cy="${W0.E[1].toFixed(1)}" r="8" fill="${RBC[i % 6]}" opacity="${mk}"/>`;
      }
      RBC.forEach((c, j) => { out += pop(ballG(0, 0, c, 22), t, cue(0) + 1.6 + j * 0.18, 315 + j * 90, 470, { end: cue(2) - 0.3 }); });
      out += pop(badge('いろいろな いろが まざっている', { fill: 'rgba(255,250,240,0.16)', color: '#f4efe2', size: 36 }), t, cue(0) + 2.8, 540, 555, { end: cue(2) - 0.3 });
      // 白い道（うすく）→ 色ごとの道
      const wO = 0.5 * (1 - prog(t, cue(1) + 0.1, 0.5)), wEnd = [W0.X[0] + W0.d[0] * 230, W0.X[1] + W0.d[1] * 230];
      const wk = eo(prog(t, cue(0) + 0.6, 1.2));
      out += seg(W0.E, W0.B, wk, '#fffbea', 8, wO) + seg(W0.B, W0.X, eo(prog(t, cue(0) + 1.4, 0.8)), '#fffbea', 8, wO) + seg(W0.X, wEnd, eo(prog(t, cue(0) + 2.0, 0.8)), '#fffbea', 8, wO);
      const kA = eo(prog(t, cue(1) + 0.3, 1.0)), kB = eo(prog(t, cue(1) + 1.3, 1.0)), kC = eo(prog(t, cue(1) + 2.3, 1.2));
      const ends = [];
      RBC.forEach((c, j) => {
        const p = dp(lerp(42.0, 38.4, j / 5)), e = [p.X[0] + p.d[0] * 200, p.X[1] + p.d[1] * 200];
        ends.push(p);
        out += seg(W0.E, p.B, kA, c, 8) + seg(p.B, p.X, kB, c, 8) + seg(p.X, e, kC, c, 9);
      });
      const at = (j, len) => [ends[j].X[0] + ends[j].d[0] * len, ends[j].X[1] + ends[j].d[1] * len];
      const lo = prog(t, cue(1) + 3.6, 0.3);
      out += tag(...at(0, 150), 780, 1200, 'あか', lo, { col: '#d43a30', size: 42 });
      out += tag(...at(5, 150), 200, 1110, 'むらさき', lo, { col: '#6f45d6', size: 42 });
      out += kidShow('K', t, 950, 760, { s: 0.4, start: cue(2) - 0.6, n: 0, side: 'left' });
      return out;
    },
    // 4. だから雨のあと：3つがそろうのは、雨雲が通りすぎた すぐあと
    after(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += chipsRow([['おひさまが うしろ', C.ochre], ['まえに あめつぶ', C.blueUi], ['ひかりが あたる', '#d4612a']], t, 540, 445, { size: 30, gap: 14, start: 0.2, step: 0.15 });
      const P = [
        ['rain', 'あめの あいだ', 'おひさまが くもの なか', cue(0) - 0.1, false],
        ['clear', 'すっかり やんだ あと', 'あめつぶが ない', cue(1) - 0.1, false],
        ['after', 'とおりすぎた すぐあと', '3つ そろった！', cue(2) - 0.1, true],
      ];
      P.forEach(([kind, ttl, why, st, ok], i) => {
        const y = 640 + i * 250, mt = ok ? cue(2) + 3.0 : st + 2.0, mk = prog(t, mt, 0.3);
        let p = (ok && mk > 0 ? `<rect x="-510" y="-118" width="1020" height="236" rx="30" fill="none" stroke="${C.ochre}" stroke-width="10" opacity="${mk}"/>` : '');
        p += g(wx(kind, 400, 200, t, 'af' + i, { bowK: eo(prog(t, cue(2) + 0.8, 1.6)) }), { x: -270 });
        p += g(ok ? okMark(-110, -60, 0.9) : ngMark(-110, -60, 0.9), { o: mk });
        p += g(badge(ttl, { fill: ok ? C.accent : C.ink, size: 36 }), { x: 230, y: -40 });
        p += g(text(230, 45, why, { size: 38, w: 900, fill: ok ? C.accent : C.redUi }), { o: prog(t, mt - 0.4, 0.3) });
        out += pop(p, t, st, 540, y);
      });
      return out;
    },
  },
  outro(t) {
    let out = skyG('sko', '#4c97dc', '#d6edfa', VS);
    out += bow(540, 1320, 400, 24, { k: eo(prog(t, 0.1, 1.2)), o: 0.9 });
    out += `<rect x="0" y="1180" width="${W}" height="740" fill="${RB.grass}"/><rect x="0" y="1180" width="${W}" height="14" fill="${RB.grassDk}"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('あまぐもが とおりすぎて', 76), { x: 540, y: 660, o: prog(t, 0.3, 0.3) });
    out += g(big('すぐ おひさまが でたとき！', 70, '#ffd21f'), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1270);
    return out;
  },
};
})();
