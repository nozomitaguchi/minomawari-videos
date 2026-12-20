// ポストの てがみ ショート：縦の画面（1080×1920）用に描いた場面。道具（ポスト・てがみ・ちいさい てがみ・バーコード・まど）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, GY = 1080;
const town = () => {
  let o = `<linearGradient id="plskyv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="${W}" height="${GY}" fill="url(#plskyv)"/>`;
  o += cloud(240, 470, 0.7, '#fff', 0.92) + cloud(860, 520, 0.5, '#fff', 0.9);
  [[120, 0, 1.5], [420, 1, 1.3], [980, 3, 1.5]].forEach(([x, i, s]) => { o += house(x, GY, s, '#f4ead8', ['#c98a78', '#d9a25f', '#b98f6a', '#9fb3c4'][i]); });
  o += tree(700, GY, 1.4, '#8cc48a');
  o += `<rect x="0" y="${GY - 10}" width="${W}" height="20" fill="#cfc6b0"/><rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="#d9d2c0"/><rect x="0" y="${GY}" width="${W}" height="8" fill="#bfb69e"/>`;
  return o;
};
const PILE = Array.from({ length: 12 }, (_, i) => [-150 + (i % 4) * 100 + (rnd(i, 41) - 0.5) * 30, 120 - Math.floor(i / 4) * 60 - rnd(i, 42) * 18, (rnd(i, 43) - 0.5) * 70, i]);

window.SHORT = {
  words: ['ポスト', '手紙', '行き先', 'ばらばら', '区分機', '郵便番号', '住所', 'バーコード', '透明なインク', '見えません', '1回だけ', '行き先ごとに'],
  capMax: 11,
  override: {
    // 1. おばあちゃんへの手紙を赤いポストにことん。ポストの中は手紙がいっぱい。行き先はばらばら。どうやって届く？
    hook(t) {
      const c2 = cue(2), c3 = cue(3), px = 800, ps = 0.85, sx = 380, ks = 0.62;
      let out = town();
      const slot = [px - 58 * ps, GY - 417 * ps];
      const tIn = cueF(0, 0.55), k = eio(prog(t, tIn, 0.9)), gone = prog(t, tIn + 0.75, 0.2);
      out += postBox(px, GY, ps, { slotHi: win(t, tIn + 0.6, tIn + 1.5, 0.2) });
      out += kidShow('B', t, 140, GY, { s: ks, start: 0.2, n: 1, side: 'right', size: 38, look: [8, -4] });
      out += kidShow('S', t, sx, GY, { s: ks, start: 0, n: 0, bubble: false, pose: t < tIn + 1.0 ? 'point' : 'stand', eyes: 'open', mouth: 'smile', look: [8, -4], enter: 'pop' });
      const hand = [sx + 165 * ks, GY - 310 * ks];
      if (gone < 1 && t > 0.5) {
        const lx = lerp(hand[0], slot[0], k), ly = lerp(hand[1], slot[1], k) - Math.sin(k * Math.PI) * 30;
        out += g(envelope(), { x: lx, y: ly, s: lerp(0.26, 0.17, k) * Math.max(back(prog(t, 0.5, 0.4)), 0.001), r: lerp(-14, 0, k), o: 1 - gone });
      }
      out += burst(slot[0] + 40, slot[1] - 110, 'ことん', t, tIn + 0.85, { col: PL.redD, size: 50, end: cue(1) + 0.2 });
      const wk = prog(t, c2 + 0.1, 0.5);
      if (wk > 0) {
        const cx = 540, cy = 640, r = 220;
        let inner = `<rect x="${cx - r}" y="${cy + 150}" width="${r * 2}" height="100" fill="#e9dcc0"/>`;
        PILE.forEach(([dx, dy, rot, i]) => { const a = prog(t, c2 + 0.4 + i * 0.07, 0.35); if (a <= 0) return; inner += `<g transform="translate(${f1(cx + dx)} ${f1(cy + dy - (1 - eo(a)) * 260)}) rotate(${f1(rot)})">${miniEnv(i, { dot: 0, bars: 0 })}</g>`; });
        out += g(wipe('hkwv', cx, cy, r, inner) + otext(cx, cy - r + 56, 'ポストの なか', { size: 38, fill: C.accent }), { o: wk });
        const tB = cueF(2, 0.5), lo = 1 - prog(t, c3 - 0.1, 0.3);
        [['やまの まち', 270, 1150, 0], ['うみの まち', 810, 1150, 1], ['とおくの しま', 270, 1228, 3], ['おばあちゃんの いえ', 780, 1228, 4]].forEach(([s, x, y, ci], i) => { out += lab(x, y, s, prog(t, tB + i * 0.4, 0.3) * lo, { col: DEST[ci], size: 34 }); });
        out += pop(bigQ(170), t, c3 + 0.5, cx, cy + 10);
        out += lab(540, 1190, 'どうやって とどくの？', prog(t, c3 + 0.9, 0.3), { col: PL.redD, size: 48 });
      }
      return out;
    },
    // 2. 郵便局の「区分機」。郵便番号とあて名の住所をいっしょに読み取る。住所をまるごとしましまの「バーコード」にしてシュッ。透明なインクだから、目には見えない
    read(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), e1 = cueE(1), e2 = cueE(2);
      const EX = 540, EY = 800, ES = 1.9;
      let out = `<rect width="${W}" height="1920" fill="#eef4f7"/><rect x="0" y="${EY + 135 * ES - 4}" width="${W}" height="40" rx="0" fill="${PL.belt}"/>`;
      for (let i = 0; i < 16; i++) { const x = wrapX(i * 70 + Math.min(t, c1) * 300, 1120) - 20; out += `<rect x="${f1(x)}" y="${EY + 135 * ES + 12}" width="26" height="6" rx="3" fill="#6d777d"/>`; }
      const inK = eo(prog(t, c0 + 0.2, 1.4)), lx = lerp(-500, EX, inK);
      out += pop(badge('くぶんき', { fill: C.blueUi, size: 60, pad: 48 }), t, cueF(0, 0.3), 540, 460, { end: c1 - 0.1 });
      // よみとる ところ
      const scanOn = win(t, c1 + 0.1, e1 + 0.2, 0.25);
      out += `<rect x="${EX - 130}" y="430" width="260" height="62" rx="14" fill="${PL.steelDD}" opacity="${f1(prog(t, c1 - 0.3, 0.3) * (1 - prog(t, e1 + 0.3, 0.3)))}"/>`;
      // しるしを つける ところ（ノズル）
      const pk = prog(t, cueF(2, 0.3), Math.max(1.2, cueF(2, 0.8) - cueF(2, 0.3)));
      const barsFrom = lerp(240, -230, pk), nzx = EX + barsFrom * ES, by = EY + 100 * ES;
      const printed = t >= cueF(2, 0.3), ghost = eio(prog(t, c3 + 0.5, 1.4)), pulse = t > c3 + 2.0 ? 0.10 + 0.05 * Math.sin(t * 5) : 1;
      out += g(envelope({ zipHi: win(t, c1 + 0.5, cueF(1, 0.5), 0.25), addrHi: win(t, cueF(1, 0.45), e1 + 0.3, 0.25), bars: printed ? (ghost > 0 ? lerp(1, pulse, ghost) : 1) : 0, barsFrom }), { x: lx, y: EY, s: ES });
      if (scanOn > 0) { const u = (t - c1) * 0.9 % 1, sxx = EX + (-215 + 430 * (u < 0.5 ? u * 2 : 2 - u * 2)) * ES; out += `<rect x="${f1(sxx - 6)}" y="${f1(EY - 135 * ES)}" width="12" height="${f1(270 * ES)}" fill="#ffd400" opacity="${f1(0.8 * scanOn)}"/><line x1="${EX}" y1="492" x2="${f1(sxx)}" y2="${f1(EY - 135 * ES)}" stroke="#ffd400" stroke-width="4" opacity="${f1(0.6 * scanOn)}"/>`; }
      const nO = win(t, cueF(2, 0.2), cueE(2) + 0.2, 0.25);
      if (nO > 0) { const sp = 0.5 + 0.5 * Math.sin(t * 60); out += g(`<rect x="${f1(nzx - 12)}" y="${f1(by - 130)}" width="24" height="90" rx="8" fill="#59656c"/><path d="M${f1(nzx - 16)} ${f1(by - 44)}h32l-9 22h-14Z" fill="#2b3338"/><path d="M${f1(nzx - 4)} ${f1(by - 22)}l-10 ${f1(24 + sp * 8)}h28l-10 ${f1(-24 - sp * 8)}Z" fill="${PL.bar}" opacity="0.5"/>`, { o: nO }); }
      out += tag(EX - 196 * ES, EY - 102 * ES, 300, 1180, 'ゆうびんばんごう', win(t, c1 + 0.5, cueF(1, 0.5), 0.25), { col: PL.zip, size: 42 });
      out += tag(EX - 120 * ES, EY - 36 * ES, 400, 1180, 'あてなの じゅうしょ', win(t, cueF(1, 0.5), e1 + 0.2, 0.25), { col: C.ochre, size: 42 });
      out += burst(880, 450, 'シュッ', t, cueF(2, 0.35), { col: '#0f86a8', size: 50, end: c3 + 0.1 });
      out += tag(EX, by, 540, 1180, 'バーコード', win(t, cueF(2, 0.75), c3 + 0.3, 0.25), { col: '#0f86a8', size: 48 });
      out += tag(EX, by, 540, 1180, 'とうめいな インク', win(t, c3 + 0.3, 1e9, 0.3), { col: '#0f86a8', size: 46 });
      const gh = prog(t, c3 + 1.8, 0.4);
      if (gh > 0) out += g(`<rect x="${f1(EX - 200 * ES)}" y="${f1(by - 30)}" width="${f1(400 * ES)}" height="60" rx="12" fill="none" stroke="#0f86a8" stroke-width="5" stroke-dasharray="12 10"/>`, { o: gh });
      out += burst(540, 500, 'めには みえない', t, c3 + 1.8, { col: C.redUi, size: 46 });
      out += kidShow('S', t, 960, 1250, { s: 0.5, start: cue(4) - 0.9, n: 0, side: 'left', size: 38 });
      return out;
    },
    // 3. 字を読むのは最初の1回だけ。そのあとは、機械が読みやすいバーコードだけを読んで、行き先ごとに分けていける
    once(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="#eef4f7"/>`;
      const aO = 1 - prog(t, c1 - 0.3, 0.4);
      if (aO > 0) {
        out += g(envelope({ bars: 0.25 + 0.2 * Math.sin(t * 3), addrHi: win(t, c0 + 0.2, c1, 0.25), zipHi: win(t, c0 + 0.2, c1, 0.25) }), { x: 540, y: 760, s: 1.6, o: aO });
        out += g(lab(540, 460, 'じを よむのは', prog(t, c0 + 0.1, 0.3), { col: C.ochre, size: 50 }) + burst(540, 1120, 'さいしょの 1かいだけ', t, c0 + 0.8, { col: C.redUi, size: 50 }), { o: aO });
      }
      const bO = prog(t, c1 - 0.2, 0.4);
      if (bO > 0) {
        const belt = 760, x0 = 40, sx = 190, bins = [400, 650, 900], v = 300;
        let b = '';
        bins.forEach((bx, k) => { b += `<path d="M${bx - 112} ${belt + 70}h224l-16 200h-192Z" fill="#fff" stroke="${DEST[[0, 1, 4][k]]}" stroke-width="8" stroke-linejoin="round"/>` + ctext(bx, belt + 312, ONDEST[k], { size: 26, w: 900, fill: DEST[[0, 1, 4][k]] }); });
        b += `<rect x="0" y="${belt}" width="${W}" height="26" rx="13" fill="${PL.belt}"/>`;
        for (let i = 0; i < 16; i++) { const x = wrapX(i * 70 + t * v, 1120) - 20; b += `<rect x="${f1(x)}" y="${belt + 7}" width="24" height="5" rx="2.5" fill="#6d777d"/>`; }
        let flash = 0; const lets = [];
        for (let j = 0; j < 10; j++) {
          const ts = c1 - 0.2 + j * 0.95, x = x0 - 120 + v * (t - ts); if (t < ts) continue;
          const k = [2, 0, 1][j % 3], bx = bins[k], ci = [0, 1, 4][k];
          if (Math.abs(x - sx) < 34) flash = 1;
          let y = belt - 48, o = 1, rot = 0, xx = x;
          if (x > bx) { const f = (x - bx) / v; xx = bx + Math.min(30, (x - bx) * 0.5); y = belt - 48 + Math.min(230, 900 * f * f + 60 * f); rot = Math.min(1, f * 4) * 78; o = 1 - prog(f, 0.55, 0.2); }
          if (o > 0) lets.push(`<g transform="translate(${f1(xx)} ${f1(y)}) rotate(${f1(rot)})" opacity="${f1(o)}">${miniEnv(ci, { dot: prog(x, sx, 40), bars: 0.9 })}</g>`);
        }
        b += lets.join('');
        bins.forEach((bx, k) => { b += `<path d="M${bx - 104} ${belt + 150}h208l-10 114h-188Z" fill="#fff" opacity="0.92"/>` + g(`<circle r="24" fill="${DEST[[0, 1, 4][k]]}"/>`, { x: bx, y: belt + 210 }); });
        b += `<rect x="${sx - 46}" y="${belt - 190}" width="92" height="64" rx="12" fill="${PL.steelDD}"/><rect x="${sx - 20}" y="${belt - 130}" width="40" height="18" rx="6" fill="#2b3338"/>`;
        b += `<path d="M${sx - 12} ${belt - 112}L${sx - 50} ${belt - 4}H${sx + 50}L${sx + 12} ${belt - 112}Z" fill="${PL.bar}" opacity="${flash ? 0.5 : 0.16}"/>`;
        if (flash) b += otext(sx + 90, belt - 200, 'ピッ', { size: 46, fill: '#0f86a8' });
        out += g(b, { o: bO });
        out += lab(540, 460, 'あとは バーコードだけ よむ', bO * prog(t, c1 + 0.2, 0.3), { col: '#0f86a8', size: 44 });
        out += lab(540, 1190, 'いきさきごとに わける', bO * prog(t, cueF(1, 0.55), 0.3), { col: C.accent, size: 46 });
      }
      return out;
    },
  },
  outro(t) {
    let out = town() + postBox(540, GY, 0.9) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'きかいが みえない', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'しるしを つける！', { size: 92, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ポストの くちには てを いれないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
