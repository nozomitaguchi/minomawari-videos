// あおあざ ショート：縦の画面（1080×1920）用に描いた場面。道具（すね・ひふの だんめん・テーブルの かど・ひかり）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const roomV = () => `<rect width="${W}" height="1920" fill="${BZ.wall}"/><rect x="0" y="1200" width="${W}" height="720" fill="${BZ.floor}"/><rect x="0" y="1200" width="${W}" height="10" fill="${BZ.floorDk}"/>` +
  `<rect x="684" y="1190" width="16" height="62" fill="${BZ.woodDk}"/><rect x="998" y="1190" width="16" height="62" fill="${BZ.woodDk}"/><rect x="660" y="1172" width="380" height="22" rx="6" fill="${BZ.wood}" stroke="${BZ.woodDk}" stroke-width="4"/>`;
// ルーペの え（本編の ざひょう）を、縦の画面の (QX, QY) に QS ばいで おく
const QX = 540, QY = 740, QS = 0.9, ZX = 620, ZY = 470, ZR = 330;
const qx = x => QX + (x - ZX) * QS, qy = y => QY + (y - ZY) * QS;

window.SHORT = {
  words: ['ゴツン', '青く', '青い', 'あざ', '血管', 'プチッ', '血', 'たまります', '皮ふ', '赤い血', '青っぽく'],
  capMax: 11,
  override: {
    // 1. すねを テーブルの かどに ゴツン。ちは でて いないのに、つぎの ひ あおく なって いた
    hook(t) {
      const T0 = cue(0) + 0.2, Th = cueE(0) - 0.8, Tn = cue(1) + 2.3;
      let out = BZDEFS + roomV();
      const walk = eio(prog(t, T0, Th - T0)), rec = eo(prog(t, Th, 0.3)), hit = t > Th && t < Tn - 0.4;
      const next = eio(prog(t, Tn - 0.2, 0.8));
      const lx = lerp(lerp(470, 724, walk) - 44 * rec, 600, next);
      const sh = t > Th ? Math.sin((t - Th) * 60) * 10 * (1 - prog(t, Th, 0.4)) : 0;
      const bo = eo(prog(t, Tn + 0.2, 1.2)), mark = 0.5 * prog(t, Th + 0.5, 0.8);
      let z = `<rect x="${ZX - ZR}" y="${ZY - ZR}" width="${ZR * 2}" height="${ZR * 2}" fill="#fffaf0"/><rect x="${ZX - ZR}" y="720" width="${ZR * 2}" height="120" fill="${BZ.floor}"/><rect x="${ZX - ZR}" y="720" width="${ZR * 2}" height="8" fill="${BZ.floorDk}"/>`;
      z += g(`<rect x="880" y="466" width="40" height="258" fill="${BZ.woodDk}"/><rect x="760" y="420" width="300" height="50" rx="10" fill="${BZ.wood}" stroke="${BZ.woodDk}" stroke-width="6"/><path d="M 790 436 H 960 M 800 452 H 960" stroke="${BZ.woodDk}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`, { x: sh * 0.4, o: 1 - prog(t, Tn - 0.3, 0.6) });
      z += g(legSide({ bruise: mix(BZ.red, BZ.blue, bo), br: 1.25, bo: Math.max(mark, bo), id: 'lgzv' }), { x: lx + sh, y: 720, s: 3 });
      z += impact(762, 444, prog(t, Th, 0.5), C.yellow, 90);
      out += `<clipPath id="zcv"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath>`;
      out += pop(`<g transform="scale(${QS}) translate(${-ZX} ${-ZY})"><rect x="-16" y="0" width="32" height="130" rx="16" fill="${C.ochre}" transform="translate(853 703) rotate(-45)"/><g clip-path="url(#zcv)">${z}</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><path d="M ${ZX - 250} ${ZY - 150} A 290 290 0 0 1 ${ZX - 130} ${ZY - 260}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.8"/></g>`, t, 0.3, QX, QY, { d: 0.5 });
      out += tag(qx(lx + 34), qy(444), 860, 1060, 'ちは でて いない', win(t, cue(1) + 0.3, Tn - 0.3, 0.3), { size: 40 });
      out += burst(790, 500, 'ゴツン！', t, Th, { col: C.redUi, size: 76, end: cue(1) + 0.2, shake: 4 * (1 - prog(t, Th, 0.8)), fill: '#fff3df' });
      out += pop(badge('つぎの ひ', { fill: C.ochre, size: 48, pad: 44 }), t, Tn, 210, 460);
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 1.4, 880, 560);
      // おとうと（あるいて きて、ひくい テーブルに ぶつかる）と おねえちゃん
      const bx = lerp(lerp(378, 638, walk) - 24 * rec, 614, next);
      out += kidShow('B', t, bx, 1250, { s: 0.5, start: 0.2, n: 1, enter: 'pop', bubble: false, eyes: hit ? 'closed' : t > Tn ? 'wide' : 'open', mouth: hit ? 'o' : t > Tn ? 'flat' : 'smile', look: t > Tn ? [3, 9] : [5, 3] });
      out += `<ellipse cx="${bx + 9}" cy="1226" rx="5" ry="7" fill="${BZ.blue}" opacity="${(0.85 * bo).toFixed(2)}"/>`;
      out += impact(bx + 24, 1212, prog(t, Th, 0.5), C.yellow, 34);
      out += kidShow('S', t, 150, 1250, { s: 0.5, start: cue(2) - 0.7, n: 0, side: 'right', size: 40, look: [8, 8] });
      return out;
    },
    // 2. つよく ぶつけると ほそい けっかんが プチッ。ちが もれて ひふの したに たまる。ひふは きれて いないので そとに でない
    vessel(t) {
      let out = BZDEFS + `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const X0 = 540 - CUT.gx, Y0 = 680, GX = 540;
      const Th = c0 + 1.5, Tb = c0 + 3.9, Tl = c0 + 5.2;
      const down = eo(prog(t, c0 + 0.3, Th - c0 - 0.3)), up = eio(prog(t, Tl, 0.9));
      const press = Math.min(prog(t, Th, 0.12), 1 - up) * (1 + 0.12 * Math.sin((t - Th) * 26) * (1 - prog(t, Th, 0.6)));
      const dip = 46 * clamp(press, 0, 1.2);
      const bk = eo(prog(t, Tb, 0.35));
      const pool = 0.16 * eo(prog(t, Tb + 0.2, 1.6)) + 0.84 * eo(prog(t, c1 + 0.3, 4.6));
      const hi = prog(t, c2 + 0.4, 0.5);
      out += g(cutaway(t, { id: 'ctvv', dip, bk, pool, leak: t - Tb - 0.1, reveal: 1, hi }), { x: X0, y: Y0, o: prog(t, 0.1, 0.4) });
      out += g(text(0, 0, 'ひふ', { size: 44, w: 900, fill: BZ.dermTx, anchor: 'start' }), { x: 28, y: Y0 + 86, o: prog(t, 0.6, 0.4) });
      out += g(text(0, 0, 'あぶら', { size: 40, w: 900, fill: BZ.fatTx, anchor: 'start' }), { x: 28, y: Y0 + 404, o: prog(t, 0.8, 0.4) });
      out += tag(X0 + 1060, Y0 + cutVy(1060) - 14, 820, 1200, 'ほそい けっかん', win(t, 0.4, Th - 0.2, 0.3), { col: BZ.bloodDk });
      const cy = lerp(-80, Y0 + dip - 4, down) - up * 700;
      if (t > c0 && up < 1) {
        out += g(g(tableCorner(), { s: 0.5 }) + g(lab(0, 0, 'テーブルの かど', 1, { col: BZ.woodDk, size: 36 }), { x: -250, y: -50 }), { x: GX, y: cy, o: 1 - prog(t, Tl + 0.5, 0.4) });
        const fo = win(t, Th + 0.1, Tb + 0.3, 0.2);
        if (fo > 0) [-70, 0, 70].forEach((dx, i) => { const u = (t * 1.6 + i * 0.33) % 1; out += g(arrow2(0, 0, 0, 44, C.redUi, 9), { x: GX + dx, y: Y0 + 60 + Math.abs(dx) * 0.25 + u * 26, o: fo * (1 - u * 0.6) }); });
      }
      out += impact(GX, Y0 + 20, prog(t, Th, 0.5), C.yellow, 110);
      out += burst(810, 560, 'ゴツン！', t, Th, { col: C.redUi, size: 72, end: Th + 1.9, shake: 4 * (1 - prog(t, Th, 0.8)), fill: '#fff3df' });
      out += impact(GX, Y0 + cutVy(CUT.gx) + dip * 0.8, prog(t, Tb, 0.45), BZ.blood, 60);
      out += burst(820, 1200, 'プチッ', t, Tb, { col: BZ.bloodDk, size: 72, end: c1 + 0.6, fill: '#ffe9e4' });
      out += tag(GX + 190, Y0 + 205, 820, 1200, 'ちが たまる', win(t, c1 + 1.6, c2 + 0.2, 0.3), { col: BZ.bloodDk });
      const ok = prog(t, c2 + 0.6, 0.3);
      if (ok > 0) out += g(g(okIcon(), { x: -(tw('ひふは きれて いない', 44, 900) + 52) / 2 - 2, s: 1.15 }) + lab(34, 0, 'ひふは きれて いない', 1, { col: C.accent, size: 44 }), { x: 520, y: 450, o: ok });
      const no = prog(t, c2 + 2.4, 0.3);
      if (no > 0) {
        [-150, 0, 150].forEach((dx, i) => {
          const u = (t * 0.9 + i * 0.37) % 1, y = lerp(Y0 + 140, Y0 + 58, eo(Math.min(1, u * 1.6)));
          out += g(arrow2(0, 30, 0, 0, BZ.bloodDk, 9), { x: GX + dx, y, o: no * (u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3) });
          out += g(cross(0, 0, 0.26, C.red), { x: GX + dx, y: Y0 + 16, o: no * clamp((u - 0.45) * 5) * (u < 0.85 ? 1 : 1 - (u - 0.85) / 0.15) });
        });
        out += g(lab(0, 0, 'ちは そとに でない', 1, { col: C.red, size: 44 }), { x: 540, y: 560, o: no });
      }
      out += tag(GX, Y0 + 262, GX, 1200, 'これが「あざ」', prog(t, c2 + 3.9, 0.3), { col: BZ.blueDk, size: 54 });
      return out;
    },
    // 3. ちは あかい はず。でも ひふごしだと あおっぽく みえる
    blue(t) {
      let out = BZDEFS + `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const c0 = cue(0), c1 = cue(1);
      const aO = win(t, 0.1, c1 - 0.2, 0.4);
      if (aO > 0) {
        let a = pop(card(760, 500) + text(0, -196, 'ひふの した', { size: 46, w: 900 }) + g(cutaway(t, { id: 'ctav', bk: 1, pool: 1, leak: 20 }), { x: -340, y: -100, s: 0.425 }) + text(0, 190, 'あかい ち', { size: 50, w: 900, fill: BZ.bloodDk }), t, 0.2, 540, 650, { s: 0.8 });
        a += pop(card(760, 500) + text(0, -196, 'そとから みると', { size: 46, w: 900 }) + g(patch(520, 260, 1), { y: -4 }) + text(0, 190, 'あおい あざ', { size: 50, w: 900, fill: BZ.blueDk }), t, c0 + 1.4, 540, 1060, { s: 0.8 });
        a += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, c0 + 2.6, 960, 860);
        out += g(a, { o: aO });
      }
      const cO = prog(t, c1 - 0.3, 0.4);
      if (cO > 0) {
        const X0 = 80, Y0 = 450, S = 0.68, c3 = c1 - 0.4, c4 = c1 + 1.2;
        const tint = prog(t, c4 + 1.2, 1.0);
        let c = g(cutaway(t, { id: 'ctcv', bk: 1, pool: 1, leak: 20, tint }), { x: X0, y: Y0, s: S });
        c += g(text(0, 0, 'ひふ', { size: 38, w: 900, fill: BZ.dermTx, anchor: 'start' }), { x: X0 + 20, y: Y0 + 56 });
        c += tag(760, 590, 900, 690, 'あかい ち', 1, { col: BZ.bloodDk, size: 40 });
        c += sunDisc(200, 230, 54, 0) + g(text(0, 0, 'ひかり', { size: 42, w: 900, fill: '#b8741c' }), { x: 200, y: 146 });
        [[370, Y0], [500, Y0], [640, Y0]].forEach(([ex, ey], i) => {
          const k = eo(prog(t, c3 + 0.3 + i * 0.25, 0.7));
          if (k > 0) c += `<line x1="250" y1="256" x2="${lerp(250, ex, k)}" y2="${lerp(256, ey, k)}" stroke="${BZ.light}" stroke-width="11" stroke-linecap="round"/>`;
        });
        const Z = [
          [[370, Y0], [410, Y0 + 70], [345, Y0 + 105], [315, Y0 + 50], [285, Y0], [245, Y0 - 78]],
          [[500, Y0], [540, Y0 + 80], [490, Y0 + 125], [545, Y0 + 150]],
          [[640, Y0], [680, Y0 + 75], [625, Y0 + 110], [700, Y0 + 125], [745, Y0 + 55]],
        ];
        Z.forEach((P, i) => {
          const Ln = polyLen(P), k = eo(prog(t, c3 + 1.1 + i * 0.3, 1.5)), absorbed = i === 1;
          if (k <= 0) return;
          const a = []; for (let d = 0; d <= Ln * k; d += 8) a.push(polyAt(P, d).map(v => v.toFixed(1)).join(' '));
          if (a.length < 2) return;
          c += `<path d="M ${a.join(' L ')}" fill="none" stroke="${BZ.light}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${absorbed ? '10 12' : 'none'}" opacity="${absorbed ? 0.95 - 0.45 * k : 0.95}"/>`;
          const [hx, hy] = polyAt(P, Ln * k);
          if (absorbed) c += `<circle cx="${hx}" cy="${hy}" r="${16 * (1 - k) + 5}" fill="${BZ.light}" opacity="${0.85 * (1 - k * 0.6)}"/>`;
          else if (i === 0 && k >= 1) { const q = P[P.length - 2]; c += arrow2(q[0], q[1], hx, hy, BZ.light, 8); }
        });
        if (t > c4 + 0.2) {
          c += pop(eyeIcon(0.62), t, c4 + 0.3, 1060, 285);
          const k = eo(prog(t, c4 + 1.6, 0.9));
          if (k > 0) c += `<line x1="745" y1="${Y0 + 55}" x2="768" y2="${Y0 - 2}" stroke="${BZ.blue}" stroke-width="12" stroke-linecap="round"/>` + arrow2(768, Y0 - 2, lerp(768, 990, k), lerp(Y0 - 2, 322, k), BZ.blue, 14);
        }
        out += g(c, { x: -60, y: 300, s: 0.95, o: cO });
        out += lab(600, 1110, 'ひふごしだと あおっぽく みえる', prog(t, c4 + 2.6, 0.4), { col: BZ.blueDk, size: 44 });
        out += kidShow('B', t, 170, 1250, { s: 0.5, start: cue(2) - 0.8, n: 0, side: 'right', size: 40 });
      }
      return out;
    },
  },
  outro(t) {
    let out = BZDEFS + `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(cutaway(t, { id: 'ctov', bk: 1, pool: 1, leak: 20 }), { x: 540 - CUT.gx, y: 680 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ひふの したに', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ちが たまった！', { size: 96, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('あざは おしたり たたいたり しないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1130);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
