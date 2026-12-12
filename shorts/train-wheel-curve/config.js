// 電車のカーブ ショート：縦の画面（1080×1920）用に描きなおした場面。道具（線路・車輪・電車）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
const W = 1080;
// あかるい色に（本編の落ちついた色を、ショートだけ上書き）
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c', muted: '#7083a8', line: '#d3dff0' });
Object.assign(TR, { out: '#ff7a1a', inn: '#1e88ff', grass: '#a9e07c', grassD: '#94d466' });
// 場面ごとの背景：うすい色＋水玉
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const big = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fffaf0" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const handleIcon = () => `<circle r="92" fill="none" stroke="${TR.dark}" stroke-width="22"/><circle r="22" fill="${TR.dark}"/>` +
  [90, 210, 330].map(a => `<line x1="0" y1="0" x2="${92 * Math.cos(a * Math.PI / 180)}" y2="${92 * Math.sin(a * Math.PI / 180)}" stroke="${TR.dark}" stroke-width="18" stroke-linecap="round"/>`).join('');
const spinArrow = (r, a, col) => { const p = q => `${r * Math.cos(q)} ${r * Math.sin(q)}`; const a0 = a, a1 = a + 4.2, h = a1;
  return `<path d="M ${p(a0)} A ${r} ${r} 0 1 1 ${p(a1)}" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round"/>` +
    `<path d="M ${(r + 22) * Math.cos(h - 0.25)} ${(r + 22) * Math.sin(h - 0.25)} L ${r * Math.cos(h + 0.12)} ${r * Math.sin(h + 0.12)} L ${(r - 22) * Math.cos(h - 0.25)} ${(r - 22) * Math.sin(h - 0.25)}" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`; };

window.SHORT = {
  words: ['外がわ', '内がわ', '車輪', '太いところ', '細いところ', '細く', '1本のじく', '同じだけ', '長く', 'カーブ'],
  capMax: 11,
  override: {
    // 1. カーブを曲がっていく電車（上から）と、ハンドルなし！？
    hook(t) {
      const CX = 1230, CY = 1420, R = 840;
      let out = `<rect width="${W}" height="1920" fill="${TR.grass}"/>`;
      out += [[160, 560, 150, 60], [900, 1650, 260, 90], [250, 1300, 170, 70], [980, 420, 140, 50]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${TR.grassD}" opacity="0.6"/>`).join('');
      out += trackArc(CX, CY, R, 240, 40, { gauge: 58, rail: 10, tieStep: 1.8, tieW: 12 });
      out += tree(120, 820, 1.0) + tree(260, 980, 0.75) + tree(1000, 1250, 0.8) + house(960, 830, 0.9);
      const aH = lerp(232, 62, prog(t, 0.0, TL.scenes[NOW.i].dur));
      out += trainOnArc(CX, CY, R, aH, { n: 3, len: 250, w: 84, gap: 18 });
      out += kidShow('S', t, 700, 1210, { s: 0.55, start: 0.2, n: 0, look: [-4, -9], bubble: false });
      out += kidShow('B', t, 860, 1210, { s: 0.55, start: 0.4, n: 1, look: [-6, -9], bubble: false });
      // ハンドルなし！？
      const hk = prog(t, cue(0) + 0.6, 0.4);
      if (hk > 0) {
        let h = `<circle r="150" fill="#fff" stroke="${TR.dark}" stroke-width="8"/>` + handleIcon() + `<line x1="-112" y1="-112" x2="112" y2="112" stroke="${C.red}" stroke-width="26" stroke-linecap="round"/>`;
        out += g(h, { x: 300, y: 560, s: back(hk), r: Math.sin(t * 3) * 5 });
        out += pop(badge('ハンドル なし！？', { fill: C.red, size: 54, pad: 40 }), t, cue(0) + 1.0, 300, 760);
      }
      out += pop(big('？', 220, C.ochre), t, cue(1) + 0.4, 790, 960);
      return out;
    },
    // 2. 外がわのレールのほうが長い → 外の車輪はたくさん進む
    curve(t) {
      const CX = 540, CY = 1080, RM = 340, GA = 150, RO = RM + GA / 2, RI = RM - GA / 2;
      let out = BG('#e7f3ff', '#d6e9ff');
      out += trackArc(CX, CY, RM, 195, -15, { gauge: GA, rail: 14, tieStep: 4, tieW: 16 });
      const dk = eio(prog(t, cue(0) + 0.3, 1.6));
      if (dk > 0) {
        out += `<path d="${arcPath(CX, CY, RO, 195, lerp(195, -15, dk))}" fill="none" stroke="${TR.out}" stroke-width="18" stroke-linecap="round"/>`;
        out += `<path d="${arcPath(CX, CY, RI, 195, lerp(195, -15, dk))}" fill="none" stroke="${TR.inn}" stroke-width="18" stroke-linecap="round"/>`;
      }
      out += pop(badge('そとがわ', { fill: TR.out, size: 44 }), t, cue(0) + 0.4, 150, 620);
      out += pop(badge('うちがわ', { fill: TR.inn, size: 44 }), t, cue(0) + 0.6, 540, 900);
      // ながさの くらべっこ（棒）
      const bk = eio(prog(t, cue(0) + 2.0, 1.0)), L = 3.66 * Math.PI / 180;
      if (bk > 0) {
        const lo = 680, li = 680 * RI / RO;
        out += g(`<rect x="0" y="-22" width="${lo * bk}" height="44" rx="22" fill="${TR.out}"/>` + `<rect x="0" y="48" width="${li * bk}" height="44" rx="22" fill="${TR.inn}"/>` +
          text(-20, 0, 'そと', { size: 40, w: 900, fill: TR.out, anchor: 'end' }) + text(-20, 70, 'うち', { size: 40, w: 900, fill: TR.inn, anchor: 'end' }), { x: 230, y: 430, o: 1 - prog(t, cue(1) + 0.2, 0.3) });
        out += pop(big('そとが ながい！', 76, TR.out), t, cue(0) + 3.0, 540, 1180, { end: cue(1) + 0.2 });
      }
      // 外と内の車輪が、同じ時間で進むきょり
      const mk = prog(t, cue(1) + 0.2, 0.4);
      if (mk > 0) {
        const a = lerp(195, -15, ((t - cue(1) - 0.2) / 3.2) % 1);
        const [ox, oy] = onArc(CX, CY, RO, a), [ix, iy] = onArc(CX, CY, RI, a);
        out += g(`<line x1="${ox}" y1="${oy}" x2="${ix}" y2="${iy}" stroke="#98a2ab" stroke-width="14"/><circle cx="${ox}" cy="${oy}" r="30" fill="${TR.out}" stroke="#fff" stroke-width="6"/><circle cx="${ix}" cy="${iy}" r="30" fill="${TR.inn}" stroke="#fff" stroke-width="6"/>`, { o: mk });
        out += pop(badge('そとの しゃりんは たくさん すすむ', { fill: TR.out, size: 46, pad: 36 }), t, cue(1) + 1.0, 540, 470);
      }
      return out;
    },
    // 3. 右と左の車輪は、1本のじくでつながっている → 同じだけしか回れない
    axle(t) {
      let out = BG('#fff4d9', '#ffeabb');
      const fv = frontView({ cx: 540, railTop: 1060 });
      out += g(fv.svg, { o: prog(t, 0.1, 0.4), s: 1 });
      out += pop(badge('まえから みた しゃりん', { fill: C.blueUi, size: 42 }), t, 0.3, 540, 470, { end: cue(1) });
      const jk = prog(t, cue(0) + 2.0, 0.4);
      if (jk > 0) out += g(`<rect x="${540 - WS.xi}" y="${fv.cy - WS.ax - 10}" width="${WS.xi * 2}" height="${WS.ax * 2 + 20}" rx="12" fill="none" stroke="${C.red}" stroke-width="10"/>`, { o: jk });
      out += pop(badge('1ぽんの じく', { fill: C.red, size: 50, pad: 38 }), t, cue(0) + 2.2, 540, fv.cy + 120);
      // 同じだけ回る
      const rk = prog(t, cue(1) + 0.1, 0.4);
      if (rk > 0) {
        const a = (t - cue(1)) * 4;
        out += g(spinArrow(120, a, TR.out), { x: 540 - WS.xr, y: fv.cy, o: rk });
        out += g(spinArrow(120, a, TR.out), { x: 540 + WS.xr, y: fv.cy, o: rk });
        out += pop(big('みぎも ひだりも おなじだけ', 64, C.red), t, cue(1) + 0.5, 540, 520);
      }
      return out;
    },
    // 4. 車輪のレールにのる面は、外がわほど細い（1つの車輪を大きく）
    cone(t) {
      let out = BG('#e6f8ee', '#d2f1df');
      const S = 1.5, X0 = 520, Y0 = 860, wk = prog(t, cue(0) + 1.6, 0.6);
      out += g(`<rect x="${-200}" y="-24" width="${WS.xi + 210}" height="48" fill="#98a2ab" stroke="${TR.dark}" stroke-width="6"/>` + wheelFront({ wedge: wk }), { x: X0 - WS.xi * S + 40, y: Y0, s: S, o: prog(t, 0.1, 0.4) });
      const xi = X0 + 40 + (WS.xt0 - WS.xi) * S, xo = X0 + 40 + (WS.xo - WS.xi) * S;
      out += pop(text(0, 0, 'ふとい', { size: 60, w: 900, fill: TR.out }), t, cue(0) + 2.4, xi - 20, Y0 - WS.rin * S - 60);
      out += pop(text(0, 0, 'ほそい', { size: 60, w: 900, fill: TR.inn }), t, cue(0) + 3.2, xo + 120, Y0 - WS.rout * S - 20);
      out += pop(text(0, 0, 'そとがわ', { size: 44, w: 900, fill: C.muted }) + arrow(100, 0, 190, 0, C.muted, 9), t, cue(0) + 2.0, xo + 130, Y0 + 60);
      out += pop(badge('しゃりんを まえから みると…', { fill: C.blueUi, size: 46 }), t, 0.3, 540, 1215, { end: cue(0) + 3.8 });
      out += pop(badge('そとへ いくほど ほそい！', { fill: TR.out, size: 56, pad: 44 }), t, cue(0) + 4.0, 540, 1215);
      return out;
    },
    // 5. カーブでは外がわへずれて、外は太い所・内は細い所でのる
    shift(t) {
      let out = BG('#f0ebff', '#e3daff');
      const sk = eio(prog(t, cue(0) + 1.0, 1.4)), ln = prog(t, cue(1) + 0.6, 0.5);
      const fv = frontView({ cx: 540, railTop: 1040, s: 26 * sk, lines: ln });
      out += fv.svg;
      out += pop(badge('カーブの そと', { fill: TR.out, size: 42 }), t, cue(0) + 0.2, 200, 480);
      out += pop(badge('カーブの うち', { fill: TR.inn, size: 42 }), t, cue(0) + 0.4, 880, 480);
      out += g(arrow(700, 0, 380, 0, C.ink, 16) + text(540, -64, 'そとへ ずれる', { size: 56, w: 900 }), { y: 640, o: win(t, cue(0) + 0.9, cue(1) + 0.3, 0.3) });
      if (ln > 0) {
        out += g(`<circle cx="${fv.xL}" cy="1040" r="30" fill="none" stroke="${TR.out}" stroke-width="10"/><circle cx="${fv.xR}" cy="1040" r="30" fill="none" stroke="${TR.inn}" stroke-width="10"/>`, { o: ln });
        out += pop(badge('ふとい ところ', { fill: TR.out, size: 48, pad: 36 }), t, cue(1) + 1.0, 250, 620);
        out += pop(badge('ほそい ところ', { fill: TR.inn, size: 48, pad: 36 }), t, cue(1) + 3.2, 830, 620);
      }
      return out;
    },
    // 6. 同じ1回転でも、太いほうが長く進む → 自然に内がわへ曲がる
    roll(t) {
      let out = BG('#e7f3ff', '#d6e9ff');
      const aO = 1 - prog(t, cue(1) - 0.4, 0.4);
      if (aO > 0) {
        const k = eio(prog(t, cue(0) + 0.8, 2.8)), X0 = 140;
        const row = (y0, r, col) => {
          const x = X0 + 2 * Math.PI * r * k;
          let o = `<line x1="60" y1="${y0}" x2="1020" y2="${y0}" stroke="${C.line}" stroke-width="10" stroke-linecap="round"/>`;
          o += `<line x1="${X0}" y1="${y0}" x2="${x}" y2="${y0}" stroke="${col}" stroke-width="18" stroke-linecap="round"/>`;
          o += `<g transform="translate(${x} ${y0 - r - 9}) rotate(${k * 360})"><circle r="${r}" fill="${TR.steelL}" stroke="${col}" stroke-width="14"/><line x1="0" y1="0" x2="0" y2="${r - 14}" stroke="${TR.steelD}" stroke-width="9" stroke-linecap="round"/><circle cx="0" cy="${r - 24}" r="14" fill="${C.red}"/><circle r="14" fill="${TR.steelD}"/></g>`;
          return o;
        };
        let a = row(820, 118, TR.out) + row(1160, 72, TR.inn);
        a += pop(badge('ふとい', { fill: TR.out, size: 42 }), t, 0.3, 140, 530) + pop(badge('ほそい', { fill: TR.inn, size: 42 }), t, 0.5, 140, 1000);
        a += pop(badge('おなじ 1かいてん', { fill: C.ink, size: 50, pad: 40 }), t, cue(0) + 0.2, 540, 460);
        a += pop(big('ながく すすむ！', 64, TR.out), t, cue(0) + 3.6, 420, 600);
        out += g(a, { o: aO });
      }
      const bO = prog(t, cue(1) - 0.2, 0.5);
      if (bO > 0) {
        const CX = 1300, CY = 1080, RM = 720, GA = 210, RO = RM + GA / 2, RI = RM - GA / 2;
        const m = eio(prog(t, cue(1) + 0.3, 3.6)), a = lerp(196, 128, m);
        let b = trackArc(CX, CY, RM, 205, 110, { gauge: GA, rail: 16, tieStep: 3.2, tieW: 16 });
        b += `<path d="${arcPath(CX, CY, RO, 196, a)}" fill="none" stroke="${TR.out}" stroke-width="22" stroke-linecap="round"/><path d="${arcPath(CX, CY, RI, 196, a)}" fill="none" stroke="${TR.inn}" stroke-width="22" stroke-linecap="round"/>`;
        const [x, y] = onArc(CX, CY, RM + 14, a);
        b += `<g transform="translate(${x} ${y}) rotate(${90 - a})">${wheelsetTop(GA, { colA: TR.out, colB: TR.inn, len: 120, w: 50 })}</g>`;
        const ak = prog(t, cue(1) + 2.4, 0.5);
        if (ak > 0) { const [hx, hy] = onArc(CX, CY, RI - 120, 136), [px, py] = onArc(CX, CY, RI - 120, 141); b += g(`<path d="${arcPath(CX, CY, RI - 120, 188, 138)}" fill="none" stroke="${C.accent}" stroke-width="16" stroke-linecap="round"/>` + arrow(px, py, hx, hy, C.accent, 16), { o: ak }); }
        b += pop(badge('うえから みると', { fill: C.blueUi, size: 42 }), t, cue(1), 250, 450);
        b += pop(big('しぜんに うちへ まがる！', 66, C.accent), t, cue(1) + 2.6, 540, 1210);
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#fff0ec', '#ffdcd3');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('しゃりんが', 120), { x: 540, y: 680, o: prog(t, 0.3, 0.3) });
    out += g(big('ななめ だから！', 124, TR.out), { x: 540, y: 850, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(wheelFront({ wedge: 1 }), { x: 540 - 340 * 0.7, y: 1080, s: 0.7, o: prog(t, 0.9, 0.3) });
    out += kidShow('S', t, 230, 1230, { s: 0.55, start: 1.0, n: 0, bubble: false, enter: 'pop' });
    out += kidShow('B', t, 860, 1230, { s: 0.55, start: 1.2, n: 1, bubble: false, enter: 'pop' });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1340);
    return out;
  },
};
