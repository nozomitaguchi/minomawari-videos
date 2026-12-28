// でんせんの ヒュー ショート：縦の画面（1080×1920）用に描いた場面。道具（かぜの すじ・でんせんの きりくち・うずの れつ・おとの わ・「ヒュー」の もじ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const skyV = (id = 'vsky') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f5"/><stop offset="1" stop-color="#f4f9fb"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
const windLab = (x, y, o) => o > 0 ? g(arrow2(x - 90, y, x + 90, y, WW.windD, 13) + lab(x, y - 62, 'かぜ', 1, { col: WW.windD, size: 42 }), { o }) : '';
// たての がめんの くらべっこ：ひだりに でんせん、みぎへ うずの れつ、みぎはしに おんぷ
function laneV(t, y, { R, P, U, left, right, col, st, lo }) {
  const x = 170;
  let o = windDash(t, { x1: 0, x2: 900, ys: [y - R * 2.3 - 22, y + R * 2.3 + 22], speed: U * 1.5, len: 80, gap: 300, w: 6, o: 0.8, seed: Math.round(y) });
  o += street(t, x, y, R, { P, U, t0: st, xmax: 900 }) + g(wireX(R), { x, y });
  const sh = shed(t, st, P), pulse = sh ? 1 - clamp(sh.age / Math.min(0.3, P * 0.6)) : 0;
  o += g(g(`<circle r="50" fill="#fff" stroke="${col}" stroke-width="6"/>` + note(60, col), { s: 1 + 0.16 * pulse }), { x: 975, y });
  o += lab(250, y - 175, left, 1, { col: C.ink, size: 40 }) + g(lab(800, y - 175, right, 1, { col, size: 42 }), { o: lo });
  return o;
}

window.SHORT = {
  words: ['ヒューヒュー', 'ヒュー', '電線', '細いもの', '空気のうず', 'かわりばんこ', 'おされます', 'くり返し', '風が速い', '線が細い', '高い音'],
  capMax: 11,
  override: {
    // 1. 風の強い日、「ヒューヒュー」→ 風が電線のような細いものにあたって出る → どうして鳴る？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), PX = 700, PY = 640, GY = 1150;
      let out = skyV();
      for (let i = 0; i < 3; i++) out += cloud(-200 + ((t * (50 + i * 16) + i * 480) % (W + 400)), 560 + i * 120, 0.6 + 0.1 * i, '#fff', 0.85);
      out += `<path d="M 0 ${GY - 40} Q 300 ${GY - 110} 620 ${GY - 50} T ${W} ${GY - 70} L ${W} 1920 L 0 1920 Z" fill="#a9cf9a"/>`;
      out += house(430, GY + 10, 0.8) + house(960, GY, 0.62, '#f4ead8', '#5d7fa8');
      out += `<rect x="0" y="${GY}" width="${W}" height="800" fill="#8fbf82"/>`;
      out += `<g transform="translate(170 ${GY + 30}) rotate(${f1(7 + Math.sin(t * 3.1) * 5)})">${tree(0, 0, 1.9)}</g>`;
      // でんちゅうと でんせん
      out += `<rect x="${PX - 14}" y="${PY - 34}" width="28" height="${GY + 60 - PY}" fill="#8c7a66"/><rect x="${PX - 128}" y="${PY + 6}" width="256" height="18" rx="4" fill="#6f6052"/>`;
      let mid = [0, 0];
      for (let j = 0; j < 3; j++) {
        const ax = PX + (j - 1) * 100, vib = Math.sin(t * 38 + j * 2.1) * 3;
        out += `<rect x="${ax - 9}" y="${PY - 8}" width="18" height="18" rx="4" fill="#e9eef0" stroke="#6f6052" stroke-width="3"/>`;
        const y0 = PY + 40 + j * 10, cy = PY + 110 + vib;
        out += `<path d="M -30 ${y0} Q ${ax / 2 - 15} ${f1(cy)} ${ax} ${PY}" fill="none" stroke="#2e3238" stroke-width="6" stroke-linecap="round"/><path d="M ${W + 30} ${y0} Q ${(W + 30 + ax) / 2} ${f1(cy - 20)} ${ax} ${PY}" fill="none" stroke="#2e3238" stroke-width="6" stroke-linecap="round"/>`;
        if (j === 1) mid = [(-30 + ax) / 4 + (ax / 2 - 15) / 2, (y0 + PY) / 4 + cy / 2];
      }
      // かぜの すじ と はっぱ（ひだりから みぎへ）
      out += windDash(t, { x1: 0, x2: W, ys: [560, 700, 860, 1000], speed: 620, len: 150, gap: 520, col: '#ffffff', w: 7, o: 0.9 });
      for (let i = 0; i < 8; i++) {
        const lx = -40 + ((t * (300 + rnd(i, 31) * 160) + i * 170) % (W + 80)), ly = 620 + rnd(i, 32) * 420 + Math.sin(t * 4 + i) * 26;
        out += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="16" ry="8" fill="${['#6fae5a', '#d9a53a', '#c9713a'][i % 3]}" transform="rotate(${f1(t * 300 + i * 50)} ${f1(lx)} ${f1(ly)})"/>`;
      }
      const hy = c0 + 1.6;
      out += hyuu(120, 600, t, hy, { size: 84, end: c1 + 0.2 }) + hyuu(640, 960, t, hy + 0.9, { size: 64, rot: 6, end: c1 + 0.2 });
      out += head('かぜの つよい ひ', t, c0 + 0.2, c1 - 0.1, WW.windD, 48);
      // ほそい でんせんに かぜが あたる
      const to = win(t, c1 + 1.6, c2 + 0.2, 0.3);
      out += tag(mid[0], mid[1], 330, 930, 'ほそい でんせん', to, { size: 44 });
      out += windLab(170, 640, to);
      out += head('かぜが ほそい ものに あたる おと', t, c1 + 0.3, c2 - 0.1, WW.windD, 42);
      out += head('どうして ヒューヒュー なるの？', t, c2 + 0.3, 1e9, C.redUi, 44);
      out += pop(bigQ(150), t, cueF(2, 0.4), 330, 900);
      out += hyuu(560, 560, t, c2 + 0.6, { size: 70 });
      return out;
    },
    // 2. 風が電線にあたると、うしろに空気のうず → 両がわから、かわりばんこにはがれて流れる
    vortex(t) {
      const c0 = cue(0), c1 = cue(1), x = 230, y = 850, R = 84, P = 1.05, U = 250;
      let out = skyV('vsky2');
      out += windDash(t, { x1: 0, x2: W, ys: [y - 300, y - 215, y - 135, y - 50, y + 50, y + 135, y + 215, y + 300], speed: 300, len: 110, gap: 360, o: 1, yf: around(x, y, R), skip: wake(x, y, R) });
      out += windLab(150, 600, prog(t, 0.2, 0.3));
      const v0 = c0 + 1.6;
      out += street(t, x, y, R, { P, U, t0: v0, xmax: 1140 });
      const sh = shed(t, v0, P);
      if (sh && t > c1 - 0.2) { const k = 1 - clamp(sh.age / 0.5); out += `<path d="M ${x - R * 0.2} ${y + (sh.top ? -1 : 1) * (R + 14)} A ${R + 14} ${R + 14} 0 0 ${sh.top ? 1 : 0} ${x + R + 10} ${y + (sh.top ? -1 : 1) * R * 0.45}" fill="none" stroke="${C.yellow}" stroke-width="12" stroke-linecap="round" opacity="${f2(k)}"/>`; }
      out += g(wireX(R), { x, y });
      out += tag(x - 20, y + R - 6, 300, 1170, 'でんせんの きりくち', prog(t, 0.3, 0.3), { size: 42 });
      out += head('かぜが でんせんに あたると…', t, c0 + 0.2, v0 + 0.3, WW.windD, 44);
      out += head('うしろに くうきの うず', t, v0 + 0.5, c1 - 0.1, WW.vortD, 48);
      out += head('りょうがわから かわりばんこ', t, c1 + 0.3, 1e9, WW.vortD, 46);
      const co = prog(t, c1 + 0.6, 0.3);
      if (co > 0) out += g(`<line x1="${x + 120}" y1="${y - R * 0.92}" x2="${W}" y2="${y - R * 0.92}" stroke="${WW.vortD}" stroke-width="4" stroke-dasharray="6 16" opacity="0.5"/><line x1="${x + 120}" y1="${y + R * 0.92}" x2="${W}" y2="${y + R * 0.92}" stroke="${WW.vortD}" stroke-width="4" stroke-dasharray="6 16" opacity="0.5"/>`, { o: co });
      out += lab(760, 1170, 'くうきの うず', prog(t, v0 + 0.8, 0.3), { col: WW.vortD, size: 42 });
      return out;
    },
    // 3. うずがはがれるたびに、まわりの空気がぐっとおされる → このくり返しが「ヒュー」
    sound(t) {
      const c0 = cue(0), c1 = cue(1), x = 330, y = 860, R = 84, P = 0.8, U = 250;
      let out = skyV('vsky3');
      const sh = shed(t, 0, P), bobY = sh ? (sh.top ? 1 : -1) * 7 * Math.sin(Math.min(1, sh.age / 0.4) * Math.PI) : 0;
      out += windDash(t, { x1: 0, x2: W, ys: [y - 330, y - 235, y - 140, y - 55, y + 55, y + 140, y + 235, y + 330], speed: 320, len: 110, gap: 380, o: 0.75, yf: around(x, y, R), skip: wake(x, y, R) });
      out += street(t, x, y, R, { P, U, t0: 0, xmax: 1140 });
      const po = prog(t, c0 + 0.8, 0.4);
      out += rings(x, y - R * 0.5, t, { P: P * 2, t0: 0, c: 230, rmax: 330, a1: -Math.PI * 0.85, a2: -Math.PI * 0.15, o: po, w: 9 });
      out += rings(x, y + R * 0.5, t, { P: P * 2, t0: P, c: 230, rmax: 330, a1: Math.PI * 0.85, a2: Math.PI * 0.15, o: po, w: 9 }).replace(/0 0 1/g, '0 0 0');
      out += g(wireX(R), { x, y: y + bobY });
      if (sh && t > c0 + 0.8 && t < c1 - 0.2) out += g(text(0, 0, 'ぐっ', { size: 58, w: 900, fill: WW.sound, extra: `stroke="#fff" stroke-width="9" paint-order="stroke" stroke-linejoin="round"` }), { x: x - 170, y: y + (sh.top ? -1 : 1) * (R + 70), o: 1 - clamp((sh.age - 0.35) / 0.3), s: lerp(0.7, 1, eo(clamp(sh.age / 0.2))) });
      out += head('うずが はがれると…', t, c0 + 0.2, cueF(0, 0.45), WW.vortD, 46);
      out += head('くうきが ぐっと おされる', t, cueF(0, 0.45) + 0.2, c1 - 0.1, WW.sound, 46);
      out += head('この くりかえしが「ヒュー」', t, c1 + 0.2, 1e9, WW.sound, 46);
      out += hyuu(560, 600, t, cueF(1, 0.4), { size: 100 });
      return out;
    },
    // 4. 風が速いほど → うずがたくさん → 高い音。線が細いほど → やっぱり高い音
    pitch(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = skyV('vsky4');
      const ao = 1 - prog(t, c1 - 0.3, 0.3);
      if (ao > 0) {
        let a = laneV(t, 760, { R: 40, P: 1.5, U: 150, left: 'ゆっくりの かぜ', right: 'ひくい おと', col: WW.low, st: c0 - 5, lo: prog(t, c0 + 0.8, 0.3) });
        a += laneV(t, 1110, { R: 40, P: 0.68, U: 330, left: 'はやい かぜ', right: 'たかい おと', col: WW.high, st: c0 - 5, lo: prog(t, cueF(0, 0.6), 0.3) });
        out += g(a, { o: ao });
        out += head('かぜが はやいほど、たかい おと', t, c0 + 0.2, c1 - 0.2, WW.windD, 44);
      }
      const bo = prog(t, c1 - 0.1, 0.3);
      if (bo > 0) {
        let b = laneV(t, 760, { R: 54, P: 1.3, U: 240, left: 'ふとい せん', right: 'ひくい おと', col: WW.low, st: c1 - 5, lo: prog(t, c1 + 0.8, 0.3) });
        b += laneV(t, 1110, { R: 22, P: 0.53, U: 240, left: 'ほそい せん', right: 'たかい おと', col: WW.high, st: c1 - 5, lo: prog(t, cueF(1, 0.6), 0.3) });
        out += g(b, { o: bo });
        out += head('せんが ほそいほど、たかい おと', t, c1 + 0.2, 1e9, C.ink, 44);
      }
      return out;
    },
  },
  outro(t) {
    let out = skyV('vsky5');
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('でんせんの うしろに', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('くうきの うずが できるから！', 66, WW.vortD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    const o = prog(t, 0.8, 0.3);
    out += g(street(t + 6, 300, 1090, 60, { P: 0.9, U: 200, t0: 0, xmax: 900 }) + g(wireX(60), { x: 300, y: 1090 }), { o });
    return out;
  },
};
})();
