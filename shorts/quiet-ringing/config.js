// しずかな ときの キーン ショート：縦の画面（1080×1920）用に描いた場面。道具（耳・脳・音の 弧・キーンの 文字・無響室・人の しるし）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const win2 = (t, a, b, d = 0.3) => Math.min(prog(t, a, d), 1 - prog(t, b, d));
// ふとんで ねて いる 子（本編の 絵を そのまま、まん中の 原点は 本編と 同じ）
function bedKid(t, awake) {
  const br = Math.sin(t * 1.4) * 6;
  let out = `<rect x="250" y="640" width="1120" height="150" rx="40" fill="#3b4c70"/><rect x="270" y="520" width="300" height="150" rx="60" fill="#e9eef7"/>`;
  out += `<circle cx="430" cy="545" r="96" fill="${SKIN}"/><path d="M 334 545 Q 330 440 430 440 Q 530 440 526 545 Q 500 480 430 486 Q 360 480 334 545 Z" fill="${HAIRK}"/>`;
  out += awake ? `<ellipse cx="400" cy="560" rx="10" ry="14" fill="${HAIRC}"/><ellipse cx="462" cy="560" rx="10" ry="14" fill="${HAIRC}"/><ellipse cx="431" cy="598" rx="9" ry="7" fill="#8e3b33"/>`
    : `<path d="M 388 562 Q 400 570 412 562 M 450 562 Q 462 570 474 562" fill="none" stroke="${HAIRC}" stroke-width="5" stroke-linecap="round"/><path d="M 420 596 Q 431 604 442 596" fill="none" stroke="${HAIRC}" stroke-width="5" stroke-linecap="round"/>`;
  out += `<circle cx="524" cy="556" r="20" fill="${SKIN}" stroke="${SKIN2}" stroke-width="5"/>`;
  out += `<path d="M 500 ${640 + br} Q 900 ${560 + br} 1370 ${640} L 1370 800 Q 1370 830 1340 830 L 290 830 Q 250 830 250 790 L 250 700 Q 380 ${690 + br} 500 ${640 + br} Z" fill="#6f8fc4"/>`;
  out += `<path d="M 560 720 q 30 -30 60 0 M 800 700 q 30 -30 60 0 M 1040 730 q 30 -30 60 0" fill="none" stroke="#8fabd8" stroke-width="8" stroke-linecap="round"/>`;
  return out;
}
const BK = { x: -150, y: 330, s: 0.85 };           // ふとんの 絵の おき方
const bkP = (x, y) => [BK.x + x * BK.s, BK.y + y * BK.s];
const nightRoom = () => {
  let s = `<rect width="${W}" height="1920" fill="${NIGHT}"/>`;
  s += [[150, 720], [420, 470], [980, 760], [600, 420], [900, 1160]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 2) * 2}" fill="#fff" opacity="0.5"/>`).join('');
  s += `<rect x="70" y="420" width="260" height="220" rx="16" fill="#2c3d5e" stroke="#46587c" stroke-width="12"/><line x1="200" y1="420" x2="200" y2="640" stroke="#46587c" stroke-width="8"/><line x1="70" y1="530" x2="330" y2="530" stroke="#46587c" stroke-width="8"/>`;
  s += `<path d="M 290 450 A 36 36 0 1 0 290 520 A 28 28 0 1 1 290 450 Z" fill="#f6dc8a"/>`;
  return s;
};

window.SHORT = {
  words: ['静か', 'キーン', '無響室', '9割以上', '音', 'とだえる', 'はたらき', '強まります', 'ボリューム'],
  capMax: 11,
  override: {
    // 1. 夜、ふとんに入って しーんと静かになったとき。耳の中で「キーン」。音を出すものは どこにもないのに
    hook(t) {
      let out = nightRoom();
      const awake = t > cue(1) - 0.3;
      out += g(bedKid(t, awake), BK);
      const s1 = win2(t, cue(0) + 1.6, cue(1) + 0.2, 0.5);
      out += g(text(0, 0, 'しーん…', { size: 96, w: 900, fill: '#93a4c4' }), { x: 700, y: 560 + Math.sin(t) * 6, o: s1 });
      const kk = prog(t, cue(1) + 0.4, 0.5), ep = bkP(524, 556);
      if (kk > 0) {
        out += g(arcs(3, 0.9, RING), { x: ep[0] + 40, y: ep[1], s: -0.6 - 0.05 * Math.sin(t * 8), o: kk });
        out += g(kiin(t, { size: 84 }), { x: 720, y: 560 + Math.sin(t * 3) * 5, o: kk, s: Math.max(back(kk), 0.001) });
      }
      out += kidShow('S', t, 900, 1250, { s: 0.55, start: cue(2) - 0.6, n: 0, side: 'left', size: 36 });
      const qk = prog(t, cue(3) + 0.8, 0.4);
      out += g(text(0, 0, '？', { size: 170, w: 900, fill: RING }), { x: 560, y: 1150, o: qk, s: Math.max(back(qk), 0.001), r: 8 });
      return out;
    },
    // 2. 音をはね返さない、とても静かな部屋「無響室」。9割以上の人が「キーン」などの音を聞いた
    room(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      let r = `<rect x="-360" y="-280" width="720" height="560" rx="26" fill="#efe9da" stroke="#b9ad92" stroke-width="12"/>`;
      for (let i = 0; i < 9; i++) {
        const x = -340 + i * 85;
        r += `<path d="M ${x - 30} -268 L ${x} -200 L ${x + 30} -268 Z" fill="#cdbf9f"/>`;
        if (i < 7) { const y = -230 + i * 76; r += `<path d="M -348 ${y - 30} L -280 ${y} L -348 ${y + 30} Z" fill="#cdbf9f"/><path d="M 348 ${y - 30} L 280 ${y} L 348 ${y + 30} Z" fill="#cdbf9f"/>`; }
      }
      r += `<rect x="-360" y="210" width="720" height="70" fill="#d9cfb8"/>`;
      r += `<rect x="-58" y="120" width="116" height="20" rx="8" fill="#8a7a5c"/><rect x="-50" y="140" width="14" height="80" fill="#8a7a5c"/><rect x="36" y="140" width="14" height="80" fill="#8a7a5c"/>`;
      r += g(person(C.blueUi), { y: 40, s: 3.4 });
      const hear = prog(t, at(1, 0.4), 0.4);
      if (hear > 0) r += g(kiin(t, { size: 50, w: 180 }), { x: 170, y: -80, o: clamp(hear), r: -6 });
      out += pop(g(r, { s: 0.8 }), t, 0.3, 540, 630);
      out += pop(badge('むきょうしつ（おとを はねかえさない へや）', { fill: C.blueUi, size: 34, pad: 28 }), t, cue(0) + 1.6, 540, 900);
      const st = cue(1) + 0.6;
      for (let i = 0; i < 10; i++) {
        const on = i < 9 ? prog(t, st + i * 0.12, 0.25) : 0;
        out += pop(g(person(mix('#b9c2c9', '#d9960c', on)), { s: 1.5 }), t, cue(1) + 0.1 + i * 0.06, 190 + i * 78, 1010, { d: 0.3 });
      }
      out += pop(text(0, 0, '9わり いじょうの ひとが', { size: 54, w: 900 }), t, st + 0.8, 540, 1130);
      out += pop(text(0, 0, '「キーン」などを きいた', { size: 54, w: 900, fill: '#d9960c' }), t, st + 1.2, 540, 1215);
      return out;
    },
    // 3. まわりからの音が とだえると、耳から脳へ音を伝える道すじで はたらきが強まる。ボリュームが上がったようになって、音として聞こえる（と考えられている）
    why(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const quiet = prog(t, at(0, 0.55), 1.0), strong = eio(prog(t, at(1, 0.5), 1.6)), vol = eio(prog(t, cue(2) + 0.4, 2.4)), hear = prog(t, at(2, 0.45), 0.5);
      const EX = 250, EY = 1060, BX = 760, BY = 600;
      const pO = prog(t, cue(0) + 0.8, 0.5);
      const A = [EX + 110, EY - 120], B1 = [420, 820], C1 = [720, 960], D = [BX - 20, BY + 150];
      out += `<path d="M ${A[0]} ${A[1]} C ${B1[0]} ${B1[1]} ${C1[0]} ${C1[1]} ${D[0]} ${D[1]}" fill="none" stroke="${mix('#ddd2b8', '#f2c75a', strong)}" stroke-width="${26 + 16 * strong}" stroke-linecap="round" opacity="${pO}"/>`;
      const P = k => { const u = 1 - k; return [0, 1].map(i => u * u * u * A[i] + 3 * u * u * k * B1[i] + 3 * u * k * k * C1[i] + k * k * k * D[i]); };
      const nDot = 3 + Math.round(5 * strong);
      for (let i = 0; i < nDot; i++) { const k = ((t * (0.22 + 0.12 * strong)) + i / nDot) % 1, [x, y] = P(k); out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${9 + 7 * strong}" fill="${mix('#b9a878', '#e39b00', strong)}" opacity="${pO * Math.sin(k * Math.PI)}"/>`; }
      out += pop(g(earShape(), { s: 1.1 }), t, cue(0) + 0.4, EX, EY);
      out += pop(text(0, 0, 'みみ', { size: 44, w: 900 }), t, cue(0) + 0.5, EX + 170, EY + 110);
      out += pop(g(brain(Math.max(strong * 0.5, hear)), { s: 1.1 }), t, cue(0) + 0.6, BX, BY);
      out += pop(text(0, 0, 'のう', { size: 44, w: 900 }), t, cue(0) + 0.7, BX + 210, BY + 120);
      const so = prog(t, cue(0) + 1.0, 0.4) * (1 - quiet);
      if (so > 0) out += g(arcs(3, 1, C.blueUi), { x: EX - 120, y: EY, s: 0.9 + 0.05 * Math.sin(t * 7), o: so }) + g(text(0, 0, 'まわりの おと', { size: 36, w: 900, fill: C.blueUi }), { x: 200, y: EY - 190, o: so });
      out += g(text(0, 0, 'しーん…', { size: 54, w: 900, fill: '#93a4c4' }), { x: 190, y: EY - 190, o: quiet });
      const vO = prog(t, at(1, 0.5) - 0.2, 0.5);
      if (vO > 0) {
        const lv = 0.2 + 0.3 * strong + 0.45 * vol;
        let v = `<rect x="-190" y="-70" width="380" height="140" rx="30" fill="#fff" filter="url(#shadow)"/>` + text(0, -32, 'ボリューム', { size: 34, w: 900, fill: C.muted });
        for (let i = 0; i < 8; i++) v += `<rect x="${-150 + i * 38}" y="${36 - (10 + i * 6)}" width="26" height="${10 + i * 6}" rx="5" fill="${i / 8 < lv ? '#e0a21a' : C.line}"/>`;
        out += g(v, { x: 270, y: 560, o: vO, s: lerp(0.9, 1, eo(vO)) });
        out += pop(badge('はたらきが つよまる', { fill: '#c98a00', size: 38, pad: 28 }), t, at(1, 0.5) + 0.6, 760, 1010);
      }
      if (hear > 0) out += g(kiin(t, { size: 64, w: 220 }), { x: BX, y: 440, o: hear, s: Math.max(back(hear), 0.001) });
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${NIGHT}"/>` + g(bedKid(t, true), BK) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'のうが きこえの', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ボリュームを あげる！', { size: 78, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(text(0, 0, '（と かんがえられて いる）', { size: 40, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 860, o: prog(t, 0.9, 0.3) });
    out += pop(badge('ずっと なりやまない ときは おとなに いってね', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1240);
    return out;
  },
};
})();
