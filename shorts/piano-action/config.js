// ピアノ ショート：縦の画面（1080×1920）用に描いた場面。道具（上から見たピアノ・鍵盤・横から見たアクション・ハンマー・ふるえる弦）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = PN.panel) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const note = (px, py, lx, ly, str, o, col = C.ink, size = 40) => o <= 0 ? '' : g(`<path d="M ${px} ${py} L ${lx} ${ly}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${px}" cy="${py}" r="8" fill="${col}"/>` + g(badge(str, { fill: col, size, pad: 28 }), { x: lx, y: ly }), { o });
const bigQv = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
// 横から見たアクション（本編の絵は よこ 1350）を 縦の画面に置く
const MS = 0.76, MX = 467, MY = 1000;
const mxy = (lx, ly) => [MX + lx * MS, MY + ly * MS];
// ハンマーの あたま（フェルト）の いち。軸 (470,-150)、あたまは 軸から (-300,-60)、かたむきは ham で かわる
const hamTip = st => { const a = lerp(-17.6, 10.7, st.ham) * Math.PI / 180, x = -300, y = -60; return mxy(470 + x * Math.cos(a) - y * Math.sin(a), -150 + x * Math.sin(a) + y * Math.cos(a)); };
const mechV = (st, t, opt) => `<g transform="translate(${MX} ${MY}) scale(${MS})">${pianoAction(st, t, { ...opt, labels: {} })}</g>`;

window.SHORT = {
  words: ['鍵盤', 'ポーン', '弦', '何が動いて', '長い棒', '奥が上がります', 'ハンマー', 'はね上げます', 'アクション', 'すぐに弦からはなれて', 'おさえてしまう'],
  capMax: 11,
  override: {
    // 1. 鍵盤を押すと ポーン → 中には 強くはった弦がならんでいる → 中で何が動く？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const open = eio(prog(t, c1 - 0.2, 1.2));
      let p = `<path d="${GP}" fill="${PN.body}" stroke="${PN.body}" stroke-width="26" stroke-linejoin="round"/><path d="${GP}" fill="#e2c382"/>`;
      for (let x = 400, i = 0; x <= 1520; x += 20, i++) {
        const top = gpTop(x) + 46, k = prog(t, c1 + 0.3 + i * 0.03, 0.4);
        p += `<line x1="${x}" y1="672" x2="${x}" y2="${lerp(672, top, eo(k))}" stroke="${i % 2 ? '#9a7a2a' : '#b99a45'}" stroke-width="${x < 800 ? 5 : 3}"/>`;
      }
      p += `<rect x="372" y="640" width="1176" height="40" rx="8" fill="#7a5a3a"/>`;
      if (open < 1) p += `<g opacity="${1 - open}"><path d="${GP}" fill="${PN.body}"/><path d="M 420 640 L 420 180 Q 420 150 450 150 L 680 150" fill="none" stroke="#5a4c44" stroke-width="10" stroke-linecap="round"/></g>`;
      const tp = [c0 + 0.9, c0 + 2.6, c2 + 1.2], ki = [10, 12, 8], down = {};
      let notes = '';
      tp.forEach((a, j) => {
        down[ki[j]] = Math.min(prog(t, a, 0.12), 1 - prog(t, a + 0.9, 0.2));
        if (j < 2) for (let n = 0; n < 3; n++) {
          const k = prog(t, a + 0.15 + n * 0.18, 1.8);
          if (k > 0 && k < 1) notes += noteMark(430 + ki[j] * 57 + 60 + n * 70 + Math.sin(k * 5 + n) * 20, 640 - k * 300 - n * 30, 0.9 + n * 0.15, [C.redUi, C.blueUi, C.ochre][(n + j) % 3], Math.min(1, (1 - k) * 2.5));
        }
      });
      p += keysRow(360, 712, 1200, 120, 21, down);
      tp.forEach((a, j) => {
        const fo = win(t, a - 0.5, a + 1.3, 0.25), x = 360 + ki[j] * 57.14 + 28;
        if (fo > 0) p += `<g transform="translate(${x} ${786 + (1 - down[ki[j]]) * 30}) rotate(180)" opacity="${fo}">${fingerDown()}</g>`;
      });
      if (open < 0.5) p += notes;
      out += `<g transform="translate(-276 440) scale(0.85)">${p}</g>`;
      out += head('ポーン', t, tp[0] + 0.15, c1 - 0.2, C.redUi, 60);
      out += head('つよく はった「げん」が ならぶ', t, c1 + 1.2, c2 - 0.1, C.ochre, 46);
      out += head('なかで なにが うごく？', t, c2 + 0.2, 1e9, C.redUi, 50);
      out += pop(bigQv(190), t, cueF(2, 0.5), 760, 760);
      return out;
    },
    // 2. 鍵盤は奥まで続く長い棒 → 手前を押し下げると奥が上がる → 部品から部品へ伝わってハンマーを下から弦へはね上げる →「アクション」
    lever(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = bgV();
      const presses = [[c1 + 0.5, c1 + 1.9], [c1 + 2.5, cueE(1) + 0.4]];
      const slowP = [[c2 + 1.0, cueE(2) + 0.5]], fastP = [[c3 + 0.6, c3 + 1.6], [c3 + 2.2, c3 + 3.4]];
      const st = t < c2 - 0.2 ? pianoSim(t, presses, { slow: 2.5 }) : t < c3 ? pianoSim(t, slowP, { slow: 7 }) : pianoSim(t, fastP);
      const po = lerp(0.16, 1, prog(t, c2 - 0.3, 0.6));
      const fo = Math.max(win(t, c1, cueE(1) + 0.9, 0.3), win(t, c2 + 0.4, cueE(2) + 1.0, 0.3), win(t, c3 + 0.2, c3 + 3.9, 0.3));
      out += mechV(st, t, { po, finger: fo, hi: t < c2 - 0.3 ? 'key' : t > c2 + 1.0 && t < c3 ? 'ham' : null });
      out += g(ctext(540, 640, 'ピアノの なかを よこから みた ところ', { size: 34, w: 700, fill: C.muted }), { o: prog(t, 0.2, 0.4) });
      out += note(...mxy(-300, 100), 200, 1215, 'けんばん', prog(t, 0.4, 0.4) * (1 - win(t, c1 + 0.1, c2 - 0.2, 0.3)));
      out += note(...hamTip(st), 170, 900, 'ハンマー', prog(t, c2 + 0.6, 0.4) * (st.ham < 0.75 ? 1 : 0.35));
      out += note(...mxy(-20, -300), 150, 700, 'げん', prog(t, c2 + 1.2, 0.4), C.ochre);
      // 手前が下がると、奥が上がる
      const aO = win(t, c1 + 0.3, c2 - 0.4, 0.3);
      if (aO > 0 && st.key > 0.05) {
        const [fx, fy] = mxy(-330, 150), [rx, ry] = mxy(640, 20);
        out += g(arrowV(fx, fy + 40, 70, false, C.blueUi) + g(badge('さがる', { fill: C.blueUi, size: 40 }), { x: fx + 170, y: fy + 110 }) +
          arrowV(rx + 20, ry - 10, 80, true, C.redUi) + g(badge('あがる', { fill: C.redUi, size: 40 }), { x: rx - 40, y: ry - 140 }), { o: aO * clamp(st.key * 3) });
      }
      out += head('おくまで つづく ながい ぼう', t, c0 + 0.3, c1 - 0.1, C.redUi);
      out += head('てまえを おすと おくが あがる', t, c1 + 0.2, c2 - 0.1, C.blueUi);
      out += head('ハンマーを したから はねあげる', t, c2 + 0.4, c3 - 0.1, C.redUi, 44);
      out += head('この しかけが「アクション」', t, c3 + 0.2, 1e9, C.accent, 48);
      return out;
    },
    // 3. ハンマーは 弦を打つと すぐはなれて下へもどる → 当たったままだと ふるえはじめた弦を おさえてしまうから
    escape(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const presses = [[c0 + 0.5, c0 + 3.3], [c0 + 3.9, cueE(0) + 0.5]];
      const st = pianoSim(t, presses, { slow: 6 });
      const mo = 1 - prog(t, c1 - 0.4, 0.4);
      if (mo > 0) {
        out += g(mechV(st, t, { finger: win(t, 0.2, cueE(0) + 1.0, 0.3), hi: 'ham' }) + note(...hamTip(st), 170, 900, 'ハンマー', st.ham < 0.75 ? 1 : 0.35) + note(...mxy(-20, -300), 150, 700, 'げん', 1, C.ochre), { o: mo });
        out += head('うったら すぐ はなれる', t, c0 + 0.4, c1 - 0.3, C.redUi, 50);
      }
      const cO = prog(t, c1 - 0.2, 0.5);
      if (cO > 0) {
        const mk = prog(t, cueF(1, 0.55), 0.3);
        const a = card(760, 400) + text(0, -140, 'あたった まま', { size: 50, w: 900 }) + miniStrike(t, true, 0) +
          text(0, 158, 'げんを おさえて しまう', { size: 44, w: 900, fill: C.redUi }) + g(cross(290, -150, 0.5), { o: mk });
        const b = card(760, 400) + text(0, -140, 'すぐ はなれる', { size: 50, w: 900 }) + miniStrike(t, false, 11) +
          text(0, 158, 'げんが ふるえる', { size: 44, w: 900, fill: C.accent }) + g(`<circle cx="290" cy="-150" r="34" fill="none" stroke="${C.green}" stroke-width="12"/>`, { o: mk });
        out += g(a, { x: 540, y: 700, o: cO, s: 0.86 }) + g(b, { x: 540, y: 1065, o: prog(t, c1 + 0.6, 0.5), s: 0.86 });
        out += head('あたった ままだと…', t, c1 + 0.2, 1e9, C.ink, 48);
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ちいさな ハンマーが', 86, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('げんを たたく！', 100, C.redUi), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 910);
    out += pop(g(miniStrike(t, false, 9), { s: 0.8 }), t, 0.9, 540, 1110);
    return out;
  },
};
})();
