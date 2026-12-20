// 石けん ショート：縦の画面（1080×1920）用に描いた場面。道具（手・石けん・石けんのつぶ・油の玉・布）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const clothV = () => {
  let o = `<rect x="-20" y="-20" width="260" height="1960" fill="${SP.cloth}"/>`;
  for (let y = 10; y < 1920; y += 34) o += `<line x1="0" y1="${y}" x2="240" y2="${y}" stroke="${SP.clothL}" stroke-width="5"/>`;
  for (let x = 20; x < 240; x += 40) o += `<line x1="${x}" y1="0" x2="${x}" y2="1920" stroke="${SP.clothL}" stroke-width="5" opacity="0.6"/>`;
  return o + `<line x1="240" y1="0" x2="240" y2="1920" stroke="#b9ad98" stroke-width="8"/>`;
};

window.SHORT = {
  words: ['油のよごれ', '水だけでは', '石けん', 'すっきり', 'マッチぼう', '丸い頭', '水となかよし', '長いしっぽ', '油となかよし', 'とりかこみます', '小さなつぶ', '水の中へ', 'もどりません', '流れていきます'],
  capMax: 11,
  override: {
    // 1. 水だけでは落ちない油のよごれが、石けんで落ちる
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="#f1efe4"/>`;
      for (let x = 0; x < W; x += 135) out += `<line x1="${x}" y1="0" x2="${x}" y2="1920" stroke="#e4e0d2" stroke-width="4"/>`;
      for (let y = 120; y < 1920; y += 135) out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#e4e0d2" stroke-width="4"/>`;
      // 蛇口
      out += `<rect x="-20" y="430" width="560" height="46" rx="20" fill="#b9c4cb"/><rect x="476" y="430" width="64" height="96" rx="22" fill="#b9c4cb"/><rect x="200" y="392" width="110" height="34" rx="14" fill="#8fa0ad"/><rect x="238" y="418" width="34" height="24" fill="#8fa0ad"/>`;
      const c1 = cue(1);
      const oil = 1 - prog(t, c1 + 1.5, 1.5), foam = win(t, c1 + 1.2, c1 + 4.4, 0.7);
      out += hand(508, 900, 0.82, { oil, foam, t });
      out += `<rect x="486" y="520" width="44" height="250" rx="20" fill="#7cc4ea" opacity="0.6"/>`;
      for (let i = 0; i < 6; i++) { const f = (t * 1.6 + i / 6) % 1; out += `<line x1="${494 + (i % 3) * 14}" y1="${lerp(530, 720, f)}" x2="${494 + (i % 3) * 14}" y2="${lerp(530, 720, f) + 36}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`; }
      for (let i = 0; i < 8; i++) { const f = (t * 1.2 + i / 8) % 1, sd = i % 2 ? 1 : -1; out += `<circle cx="${508 + sd * (40 + f * 120)}" cy="${770 + f * f * 260 - f * 60}" r="${9 * (1 - f * 0.5)}" fill="#7cc4ea" opacity="${0.8 * (1 - f)}"/>`; }
      const sIn = eio(prog(t, c1 + 0.2, 0.9)), sOut = eio(prog(t, c1 + 3.2, 0.8));
      if (sIn > 0 && sOut < 1) {
        const rub = win(t, c1 + 1.0, c1 + 3.2, 0.3);
        out += g(soapBar(0.95), { x: lerp(1200, 524, sIn) + Math.cos(t * 7) * 40 * rub + sOut * 700, y: 860 + Math.sin(t * 7) * 50 * rub - sOut * 60, r: -12 + Math.sin(t * 7) * 8 * rub });
      }
      const sp = prog(t, c1 + 4.2, 0.5);
      if (sp > 0) [[380, 720, 28], [640, 760, 32], [620, 960, 22], [400, 930, 20], [510, 650, 24]].forEach(([x, y, r], i) => { out += sparkle(x, y, r * (0.8 + 0.3 * Math.sin(t * 5 + i * 1.7)) * back(prog(t, c1 + 4.2 + i * 0.12, 0.4)), sp); });
      out += pop(badge('みずだけでは おちない', { fill: C.blueUi, size: 44 }), t, cue(0) + 2.0, 540, 1250, { end: c1 + 0.2 });
      out += pop(badge('せっけんで あらうと おちた！', { fill: C.redUi, size: 44 }), t, c1 + 4.3, 540, 1250);
      out += kidShow('B', t, 900, 1250, { s: 0.42, start: cue(2) - 0.9, n: 0, side: 'left', size: 40, look: [-8, -4] });
      out += g(text(0, 0, '？', { size: 160, w: 900, fill: C.ochre, extra: `stroke="#f1efe4" stroke-width="16" paint-order="stroke"` }), { x: 840, y: 620, o: win(t, cue(3) + 0.6, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 石けんのつぶは、マッチぼうの形。丸い頭は水となかよし、長いしっぽは油となかよし
    match(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const zo = eio(prog(t, cue(0) + 1.6, 1.3));
      if (zo < 1) {
        out += g(soapBar(1), { x: 540, y: 800, s: lerp(1.6, 6, zo), o: 1 - zo });
        out += g(lensIcon(), { x: 620 + Math.sin(t * 1.6) * 30, y: 760 + Math.cos(t * 1.6) * 16, s: 1.1, o: prog(t, 0.4, 0.4) * (1 - zo) });
        out += g(badge('せっけんを おおきく して みると…', { fill: C.ink, size: 42 }), { x: 540, y: 450, o: win(t, 0.4, cue(0) + 2.0, 0.4) });
      }
      if (zo > 0) {
        const MX = 230, MY = 830;
        out += g(mol(0, 0, 0, 6.2), { x: MX, y: MY, s: lerp(0.3, 1, zo), o: zo });
        out += g(badge('せっけんの つぶ', { fill: C.ink, size: 44 }), { x: 540, y: 450, o: win(t, cue(0) + 2.8, cue(1) - 0.1, 0.4) });
        const mk = prog(t, cue(1) + 0.2, 0.5);
        if (mk > 0) {
          const m = `<rect x="-20" y="-15" width="420" height="30" rx="8" fill="#e8c88f" stroke="#c9a468" stroke-width="4"/><ellipse cx="-36" cy="0" rx="56" ry="42" fill="#b3402e"/><ellipse cx="-50" cy="-12" rx="16" ry="10" fill="#fff" opacity="0.35"/>`;
          out += pop(m, t, cue(1) + 0.2, MX + 20, 600);
          out += pop(badge('マッチぼう みたいな かたち', { fill: '#b3402e', size: 44 }), t, cue(1) + 0.6, 540, 450);
        }
        const c2 = cue(2);
        for (let i = 0; i < 3; i++) out += pop(`<path d="M 0 -26 C 12 -8 20 2 20 12 A 20 20 0 0 1 -20 12 C -20 2 -12 -8 0 -26 Z" fill="${SP.waterD}"/>`, t, c2 + 0.5 + i * 0.15, 70 + (i % 2) * 50, 760 + i * 80);
        for (let i = 0; i < 3; i++) out += pop(oilBlob(0, 0, 22), t, c2 + 3.0 + i * 0.15, 900 + (i % 2) * 60, 760 + i * 74);
        out += tagAt(t, c2 + 0.3, 420, 1060, 'まるい あたま：みずと なかよし', C.blueUi, MX, MY + 100, { size: 38 });
        out += tagAt(t, c2 + 2.8, 600, 1190, 'ながい しっぽ：あぶらと なかよし', SP.oilInk, 560, MY + 50, { size: 38 });
      }
      return out;
    },
    // 3. 石けんのつぶが集まり、しっぽが油にささって、とりかこむ → 小さなつぶになって水の中へ
    wrap(t) {
      let out = `<rect width="${W}" height="1920" fill="${SP.water}"/>`;
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const dk = eio(prog(t, c2 + 0.3, 2.2)), mv = eio(prog(t, c2 + 0.8, 3.0));
      const bx = lerp(330, 640, mv), by = 800 + Math.sin(t * 1.5) * 8 * mv, r = lerp(150, 112, dk);
      out += oilBlob(bx, by, r);
      const N = 13, S = 1.3;
      let mols = '';
      for (let i = 0; i < N; i++) {
        const a = lerp(-82 + i * (164 / (N - 1)), -180 + (i + 0.5) * (360 / N), dk) + mv * 40, rad = a * Math.PI / 180;
        const k1 = eio(prog(t, c0 + 0.4 + i * 0.15, 2.0)), k2 = eio(prog(t, c1 + 0.3 + i * 0.13, 0.7));
        const x0 = 720 + rnd(i, 51) * 320, y0 = 480 + rnd(i, 52) * 700, a0 = rnd(i, 53) * 360;
        const d = lerp(r + 120, r + 13 * S, k2), hx = bx + Math.cos(rad) * d, hy = by + Math.sin(rad) * d;
        mols += mol(lerp(x0, hx, k1), lerp(y0, hy, k1) + Math.sin(t * 2 + i) * 6 * (1 - k2), lerp(a0, a + 180, k1), S, prog(t, c0 + 0.3 + i * 0.15, 0.3));
      }
      out += clothV() + mols;
      out += g(text(0, 0, 'ぬの', { size: 60, w: 900, fill: '#8a7d68' }), { x: 120, y: 560 });
      const cl = prog(t, c2 + 2.4, 0.5);
      if (cl > 0) [[270, 720, 22], [280, 840, 28], [266, 920, 18]].forEach(([x, y, rr], i) => { out += sparkle(x, y, rr * back(prog(t, c2 + 2.4 + i * 0.15, 0.4)), cl); });
      out += pop(badge('あぶらの よごれ', { fill: SP.oilInk, size: 44 }), t, c0 + 0.3, 540, 450, { end: c1 - 0.2 });
      out += pop(badge('しっぽが あぶらに ささる', { fill: C.ink, size: 44 }), t, c1 + 0.8, 600, 450, { end: c1 + 2.8 });
      out += pop(badge('ぐるりと とりかこむ', { fill: C.redUi, size: 44 }), t, c1 + 2.8, 600, 450, { end: c2 - 0.1 });
      out += pop(badge('ちいさな つぶに なって、みずの なかへ', { fill: C.blueUi, size: 40 }), t, c2 + 1.8, 600, 450);
      out += kidShow('K', t, 920, 1240, { s: 0.48, start: cue(3) - 0.9, n: 0, side: 'left' });
      return out;
    },
    // 4. まわりが水となかよしのよごれは、布にもどらず、すすぎの水と流れていく
    noreturn(t) {
      let out = `<rect width="${W}" height="1920" fill="${SP.water}"/>`;
      const c0 = cue(0), c1 = cue(1);
      const flow = prog(t, c1 + 0.5, 3.0), fx = 1100 * flow * flow;
      if (flow > 0) for (let i = 0; i < 14; i++) {
        const f = (t * 0.6 + rnd(i, 71)) % 1, x = lerp(240, 1200, f), y = 450 + rnd(i, 72) * 800;
        out += `<line x1="${x - 70}" y1="${y}" x2="${x + 70}" y2="${y}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="${0.7 * clamp(flow * 3) * Math.sin(Math.PI * f)}"/>`;
      }
      const bounce = -230 * Math.sin(Math.PI * prog(t, c0 + 1.0, 2.6));
      const ox = 640 + bounce + fx, oy = 820 + Math.sin(t * 1.5) * 8;
      out += wrapped(ox, oy, 76, 'oil', 11, { s: 0.9, spin: t * 8 });
      out += clothV() + g(text(0, 0, 'ぬの', { size: 60, w: 900, fill: '#8a7d68' }), { x: 120, y: 560 });
      out += pop(badge('まわりが みずと なかよし', { fill: C.blueUi, size: 44 }), t, c0 + 0.3, 600, 450, { end: c1 - 0.1 });
      out += g(cross(330, 820, 0.42), { o: win(t, c0 + 2.2, c1 - 0.1, 0.3) });
      out += pop(badge('ぬのに もどらない', { fill: C.redUi, size: 46 }), t, c0 + 2.6, 600, 1180, { end: c1 - 0.1 });
      out += pop(badge('すすぎの みずと いっしょに ながれる', { fill: C.blueUi, size: 40 }), t, c1 + 0.8, 600, 450);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${SP.water}"/>` + wrapped(540, 820, 110, 'oil', 14, { s: 1.1, spin: t * 8 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'せっけんが よごれを', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'かこんで はこぶ！', { size: 86, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('せっけんみずは のまない・めに いれないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
