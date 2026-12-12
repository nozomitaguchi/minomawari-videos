// 風 ショート：縦の画面（1080×1920）用に描いた場面。道具（旗・空気のつぶ・矢印・温度計・角の丸い道）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const skyV = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY.dayTop}"/><stop offset="0.35" stop-color="${SKY.dayMid}"/><stop offset="0.6" stop-color="${SKY.dayBot}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
const LEAVESV = Array.from({ length: 7 }, (_, i) => [rnd(i, 31) * 1400, 480 + rnd(i, 32) * 500, 0.7 + rnd(i, 33) * 0.6]);
// 箱の中の空気（左ぎゅうぎゅう、右すいている）。門があくと、全体に広がる
const BX = { x0: 70, x1: 1010, y0: 520, y1: 860, gate: 540 };
const PV = (() => {
  const a = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) a.push([BX.x0 + 34 + c * 56 + (r % 2) * 12 + rnd(r * 9 + c, 51) * 8, BX.y0 + 34 + r * 54 + rnd(r * 9 + c, 52) * 8]);
  for (let i = 0; i < 8; i++) a.push([BX.gate + 70 + (i % 4) * 110 + rnd(i, 53) * 30, BX.y0 + 70 + Math.floor(i / 4) * 160 + rnd(i, 54) * 30]);
  const ord = a.map((p, i) => i).sort((i, j) => a[i][0] - a[j][0]), cols = 14, rows = 4, tgt = a.map(() => [0, 0]);
  for (let cI = 0; cI < cols; cI++) ord.slice(cI * rows, cI * rows + rows).sort((i, j) => a[i][1] - a[j][1]).forEach((id, k) => { tgt[id] = [BX.x0 + 40 + cI * ((BX.x1 - BX.x0 - 80) / (cols - 1)) + (k % 2) * 14, BX.y0 + 46 + k * 82]; });
  return a.map((p, i) => ({ h: p, g: tgt[i] }));
})();
// あたたかい まん中で のぼって、両がわで下りる（右の輪を左右にうつす）
const CELLV = { cx: 750, cy: 790, hw: 200, hh: 220, r: 90 };
// 海辺（左が海、右が陸）
const SEAY = 1060;
function beachV(t, warm) {
  let o = skyV('skbv');
  o += `<rect x="0" y="${SEAY + 10}" width="560" height="900" fill="${WD.sea}"/>`;
  for (let j = 0; j < 3; j++) { const x = 40 + j * 160 + Math.sin(t * 1.3 + j) * 12; o += `<path d="M ${x} ${SEAY + 40 + (j % 2) * 26} q 30 -16 60 0 t 60 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.7"/>`; }
  o += `<path d="M 480 1920 L 480 ${SEAY + 30} Q 540 ${SEAY + 4} 600 ${SEAY} L ${W} ${SEAY} L ${W} 1920 Z" fill="${mix(WD.sand, '#f3c489', 0.45 * warm)}"/>`;
  o += `<path d="M 700 1920 L 700 ${SEAY + 4} Q 740 ${SEAY - 6} 790 ${SEAY - 8} L ${W} ${SEAY - 8} L ${W} 1920 Z" fill="${mix(WD.land, '#e9c070', 0.38 * warm)}"/>`;
  if (warm > 0) o += `<ellipse cx="880" cy="${SEAY}" rx="240" ry="40" fill="#ffb060" opacity="${0.5 * warm}" filter="url(#glow)"/>`;
  o += house(960, SEAY - 6, 0.55) + olText(200, SEAY + 80, 'うみ', { size: 50 }) + olText(960, SEAY + 150, 'りく', { size: 50, ol: '#2f5f38' });
  return o;
}
const LOOPV = { cx: 540, cy: 790, hw: 420, hh: 210, r: 120 };
function loopV(adv, o, heat) {
  let out = '';
  for (let L = 0; L < 3; L++) { const m = 20 - L * 3; for (let i = 0; i < m; i++) {
    const u = (i + rnd(i, 20 + L) * 0.35) / m - adv * (1 + L * 0.12);
    const [x, y] = rrPos(LOOPV.cx, LOOPV.cy, LOOPV.hw - L * 44, LOOPV.hh - L * 44, LOOPV.r - L * 30, u);
    const h = heat * clamp((x - 640) / 200) * clamp((y - 600) / 180);
    out += airDot(x, y, 10, mix(WD.air, WD.hot, h), o);
  } }
  return out;
}

window.SHORT = {
  words: ['旗', '目に見えません', '動いている空気', '押す力の強いほう', '弱いほう', '風', 'あたたかさのちがい', '軽くなって', 'のぼります', '流れこむ', '陸の上の空気', '海から', 'うみかぜ'],
  capMax: 11,
  override: {
    // 1. 旗がパタパタ。風がふいている。でも風は見えない。どうしてふく？
    hook(t) {
      const c1 = cue(1), d1 = cueE(1) - c1, c3 = cue(3);
      let out = skyV('skhv') + sunDisc(900, 470, 56, 0);
      out += cloud(((200 + t * 26) % 1500) - 180, 560, 0.8) + cloud(((900 + t * 20) % 1500) - 180, 470, 0.55);
      out += `<path d="M 0 1060 Q 300 990 600 1050 T ${W} 1030 L ${W} 1920 L 0 1920 Z" fill="#93cf8c"/>`;
      const lean = 5 + Math.sin(t * 2.6) * 2.5;
      out += `<g transform="translate(930 1060) rotate(${lean})">${tree(0, 0, 1.1)}</g>`;
      out += `<path d="M 0 1130 Q 400 1080 760 1140 T ${W} 1120 L ${W} 1920 L 0 1920 Z" fill="#5fae5f"/>`;
      out += flag(520, 1140, t, { h: 520, w: 240, dir: 1, k: 0.82 + 0.18 * Math.sin(t * 1.7), pw: 16 });
      LEAVESV.forEach(([x0, y0, s], i) => {
        const x = ((x0 + t * 300 * s) % 1400) - 150, y = y0 + Math.sin(t * 2.4 + i * 1.7) * 40;
        out += `<g transform="translate(${x} ${y}) rotate(${t * 220 * s + i * 50}) scale(${s})"><path d="M -22 0 Q 0 -18 22 0 Q 0 18 -22 0 Z" fill="${['#6fb85a', '#d9a23a', '#8cc46a'][i % 3]}"/><path d="M -22 0 L 22 0" stroke="#4d7f3a" stroke-width="3"/></g>`;
      });
      const gk = prog(t, c1 + d1 * 0.5, 0.5);
      if (gk > 0) {
        const sh = Math.sin(t * 5) * 10;
        out += g(`<path d="M -170 -34 L 60 -34 L 60 -74 L 170 0 L 60 74 L 60 34 L -170 34 Z" fill="rgba(255,255,255,0.18)" stroke="#fff" stroke-width="8" stroke-dasharray="20 16" stroke-linejoin="round"/>` + olText(-50, 2, '？', { size: 84 }), { x: 290 + sh, y: 760, o: gk, s: 0.9 });
        out += pop(badge('かぜは めに みえない', { fill: C.blueUi, size: 44, pad: 38 }), t, c1 + d1 * 0.5 + 0.4, 540, 460);
      }
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c3 + 0.3, 860, 760);
      const eyes = t > c1 ? 'wide' : 'open';
      out += kidShow('S', t, 160, 1265, { s: 0.48, start: 0, n: 0, eyes, look: [7, -5], bubble: false });
      out += kidShow('B', t, 330, 1265, { s: 0.48, start: 0, n: 1, eyes, look: [7, -5] });
      return out;
    },
    // 2. 風は動いている空気。押す力の強いほうから、弱いほうへ押し出される。これが風
    push(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      out += `<rect x="${BX.x0 - 14}" y="${BX.y0 - 14}" width="${BX.x1 - BX.x0 + 28}" height="${BX.y1 - BX.y0 + 28}" rx="30" fill="#e3f0f8" stroke="#8fb3c6" stroke-width="10"/>`;
      const tOpen = c1 + d1 * 0.45, open = eo(prog(t, tOpen, 0.6));
      PV.forEach(({ h, g: gg }, i) => {
        const delay = Math.max(0, (BX.gate - h[0]) / 470) * 1.6, k = eio(prog(t, tOpen + 0.2 + delay, 3.4));
        const amp = lerp(h[0] < BX.gate ? 5 : 3, 4, k);
        out += airDot(lerp(h[0], gg[0], k) + Math.sin(t * 9 + i * 1.9) * amp, lerp(h[1], gg[1], k) + Math.cos(t * 8 + i * 2.7) * amp, 21, mix(h[0] < BX.gate ? '#6fb4e8' : '#bfe0f5', '#9fd0f0', k), 1, true);
      });
      out += `<rect x="${BX.gate - 8}" y="${BX.y0 - 14}" width="16" height="${(BX.y1 - BX.y0 + 28) * (1 - open)}" rx="6" fill="#6f8fa3"/>`;
      out += pop(badge('かぜ ＝ うごいて いる くうき', { fill: WD.blue, size: 46, pad: 38 }), t, c0 + d0 * 0.4, 540, 440, { end: c1 - 0.1 });
      const lab = 1 - prog(t, c2 - 0.4, 0.5);
      out += g(pop(badge('おす ちから：つよい', { fill: C.redUi, size: 38, pad: 30 }), t, c1 + 0.3, 300, 440) + pop(badge('よわい', { fill: C.blueUi, size: 38, pad: 30 }), t, c1 + 0.9, 790, 440), { o: lab });
      out += arrow(200, 940, 880, 940, WD.blue, 26, eo(prog(t, tOpen + 0.5, 0.9)), 1 - prog(t, cue(3) - 0.6, 0.4));
      out += pop(badge('これが かぜ', { fill: WD.blue, size: 60, pad: 46 }), t, c2, 540, 440);
      out += flag(700, 1240, t, { h: 230, w: 120, dir: 1, k: 0.12 + 0.88 * eio(prog(t, tOpen + 1.0, 1.6)) });
      out += kidShow('S', t, 220, 1265, { s: 0.5, start: cue(3) - 0.9, n: 0, look: [8, -4] });
      return out;
    },
    // 3. あたたかさのちがい。あたたまった空気は軽くなって のぼる。下の押す力が弱くなり、まわりから流れこむ
    warm(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), d2 = cueE(2) - c2;
      let out = skyV('skwv') + sunDisc(540, 470, 54, 0);
      const wk = prog(t, c0 + 0.6, 1.2);
      out += `<rect x="0" y="1050" width="${W}" height="870" fill="${mix('#8fca7e', '#7fb6b0', wk * 0.6)}"/>`;
      out += `<path d="M 360 1050 L 720 1050 Q 760 1180 700 1260 L 380 1260 Q 320 1180 360 1050 Z" fill="${mix('#8fca7e', '#f2a65a', wk)}"/>`;
      if (wk > 0) {
        out += `<ellipse cx="540" cy="1050" rx="200" ry="34" fill="#ffb060" opacity="${0.55 * wk}" filter="url(#glow)"/>`;
        [-70, 0, 70].forEach(dx => { out += `<line x1="${540 + dx * 0.3}" y1="540" x2="${540 + dx}" y2="1030" stroke="#fff3b8" stroke-width="9" stroke-linecap="round" stroke-dasharray="24 20" stroke-dashoffset="${-t * 80}" opacity="${0.45 * wk * (1 - prog(t, c1 + 1.5, 1.0) * 0.7)}"/>`; });
      }
      out += pop(olText(0, 0, 'あたたかい', { size: 42, ol: '#b5551f' }), t, c0 + 1.0, 540, 1100);
      out += pop(olText(0, 0, 'つめたい', { size: 38, ol: '#2f5f8a' }), t, c0 + 1.5, 230, 1190) + pop(olText(0, 0, 'つめたい', { size: 38, ol: '#2f5f8a' }), t, c0 + 1.7, 850, 1190);
      const dO = prog(t, c0 + 0.4, 0.6), adv = ramp(t - c1 - 0.3, 2.2) * 0.05;
      if (dO > 0) for (let side = -1; side <= 1; side += 2) for (let L = 0; L < 3; L++) {
        const m = 16 - L * 3;
        for (let i = 0; i < m; i++) {
          const u = (i + rnd(i, 60 + L) * 0.3) / m + adv * (1 + L * 0.15);
          let [x, y] = rrPos(CELLV.cx, CELLV.cy, CELLV.hw - L * 46, CELLV.hh - L * 46, CELLV.r - L * 26, u);
          const h = clamp((660 - x) / 100) * clamp((y - 640) / 160) * prog(t, c0 + 1.2, 1.6);
          if (side < 0) x = W - x;
          out += airDot(x, y, 11, mix(WD.air, WD.hot, h), dO);
        }
      }
      out += pop(badge('ばしょに よる あたたかさの ちがい', { fill: C.ochre, size: 40, pad: 34 }), t, c0 + 0.4, 540, 430, { end: c1 - 0.1 });
      out += arrow(540, 960, 540, 640, WD.hotDk, 28, eo(prog(t, c1 + 0.6, 1.0)), 0.92);
      out += pop(badge('かるく なって のぼる', { fill: WD.hotDk, size: 44, pad: 36 }), t, c1 + 1.4, 540, 430, { end: c2 + d2 * 0.3 });
      const ik = eo(prog(t, c2 + d2 * 0.4, 0.9));
      out += arrow(80, 1010, 400, 1010, WD.blue, 24, ik, 0.95) + arrow(1000, 1010, 680, 1010, WD.blue, 24, ik, 0.95);
      out += pop(badge('まわりから ながれこむ ＝ かぜ', { fill: WD.blue, size: 44, pad: 38 }), t, c2 + d2 * 0.4 + 0.8, 540, 430);
      const fk = 0.1 + 0.9 * eio(prog(t, c2 + d2 * 0.4 + 0.3, 1.4));
      out += flag(90, 1240, t, { h: 200, w: 100, dir: 1, k: fk }) + flag(990, 1240, t, { h: 200, w: 100, dir: -1, k: fk, seed: 2 });
      return out;
    },
    // 4. 晴れた日のお昼、陸の上の空気があたたかい。陸でのぼって、海から流れこむ。うみかぜ
    sea(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), d1 = cueE(1) - c1, c2 = cue(2);
      const warm = eio(prog(t, c0 + 0.4, 3.0));
      let out = beachV(t, warm) + sunDisc(900, 430, 48, 0);
      out += pop(badge('はれた ひの おひる', { fill: C.blueUi, size: 40, pad: 34 }), t, 0.3, 260, 440, { end: c2 + 0.3 });
      const thO = win(t, c0 + d0 * 0.2, c1 + 0.4, 0.4);
      if (thO > 0) out += g(thermo(200, 960, 0.32 + 0.1 * warm, 1.0) + thermo(880, 920, 0.32 + 0.58 * warm, 1.0), { o: thO });
      const adv = ramp(t - (c1 + 0.3), 2.4) * 0.034, dO = prog(t, c0 + 0.5, 0.8);
      if (dO > 0) out += loopV(adv, dO, prog(t, c0 + 1.0, 2.0));
      out += arrow(140, 1010, 760, 1010, WD.blue, 28, eo(prog(t, c1 + d1 * 0.5, 1.0)), 0.9);
      out += arrow(900, 960, 900, 640, WD.hotDk, 24, eo(prog(t, c1 + 0.3, 0.9)), 0.9);
      out += pop(badge('りくの くうきが あたたかい', { fill: WD.hotDk, size: 38, pad: 32 }), t, c0 + d0 * 0.5, 540, 530, { end: c1 + d1 * 0.5 });
      out += pop(badge('うみから ながれこむ', { fill: WD.blue, size: 40, pad: 34 }), t, c1 + d1 * 0.5 + 0.5, 290, 935, { end: c2 - 0.1 });
      out += flag(560, SEAY, t, { h: 240, w: 120, dir: 1, k: 0.1 + 0.9 * eio(prog(t, c1 + d1 * 0.5 + 0.4, 1.6)) });
      out += pop(badge('うみかぜ', { fill: WD.blue, size: 64, pad: 48 }), t, c2 + 0.6, 540, 520);
      out += kidShow('B', t, 640, 1265, { s: 0.5, start: cue(3) - 0.9, n: 0, look: [-7, -2] });
      return out;
    },
  },
  outro(t) {
    let out = skyV('skov') + `<path d="M 0 1060 Q 300 990 600 1050 T ${W} 1030 L ${W} 1920 L 0 1920 Z" fill="#93cf8c"/>` + flag(860, 1180, t, { h: 300, w: 150, dir: 1, k: 0.9, pw: 12 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.28"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(olText(0, 0, 'あたたかさの ちがいで', { size: 64, sw: 12 }), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(olText(0, 0, 'くうきが ながれる！', { size: 84, fill: '#ffd21f', ol: C.ink, sw: 14 }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
