// ゾウの はな ショート：縦の画面（1080×1920）用に描いた場面。道具（ゾウ・鼻の形・丸太・草・骨・人のしるし）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const f1 = v => (Math.round(v * 10) / 10).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const zooV = () => `<rect width="${W}" height="1920" fill="${EL.sky}"/>` + cloud(820, 560, 0.6, '#fff', 0.85) +
  `<path d="M 0 1010 Q 270 980 540 1010 T 1080 1000 L 1080 1920 L 0 1920 Z" fill="${EL.sand}"/><ellipse cx="420" cy="1190" rx="300" ry="26" fill="${EL.sandD}" opacity="0.6"/>`;
const paperV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;

window.SHORT = {
  words: ['力もち', '骨', '筋肉', '650', '4万', 'たて', '輪', '自由に'],
  capMax: 11,
  override: {
    // 1. 長くて力もちの鼻。草をつかむ・重いものを持ち上げる・くるっと丸める。中に骨は？
    hook(t) {
      let out = zooV();
      const EX = 330, EY = 1180, ES = 0.82, c0 = cue(0), c2 = cue(2);
      const a = cue(1), D = cueE(1) - cue(1), at = k => a + D * k;
      const rest = TP.rest(t);
      const af = poseAt(t, [[at(0), rest], [at(0.11), TP.down], [at(0.15), TP.down], [at(0.3), TP.mouth], [at(0.36), TP.mouth], [at(0.47), TP.grip], [at(0.51), TP.grip], [at(0.64), TP.carry], [at(0.74), TP.carry], [at(0.84), TP.grip], [at(0.88), TP.grip], [at(1.0), TP.curl], [cueE(1) + 0.9, TP.curl], [cueE(1) + 1.6, rest]]);
      const dTip = trunkGeo(TP.down).pop(), gp = curlC(trunkGeo(TP.grip));
      const gx = EX + dTip.x * ES + 30, gy = EY + dTip.y * ES;
      const grassOn = t < at(0.13), carried = t >= at(0.13) && t < at(0.33);
      out += elAt(grassTuft(1.1), gx + 70, gy + 10, 1) + (grassOn ? elAt(grassTuft(1), gx, gy, 1) : '');
      const lx = EX + gp[0] * ES, ly = EY + gp[1] * ES;
      out += `<rect x="${lx - 120}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/><rect x="${lx + 94}" y="${ly + 26}" width="26" height="${EY - ly - 10}" rx="8" fill="${EL.woodD}"/>`;
      const holding = t >= at(0.5) && t < at(0.85);
      if (!holding) out += elAt(logShape(), lx, ly, ES);
      out += elAt(elephant(t, af, {
        eye: t > at(0.3) && t < cueE(1) ? 'happy' : 'open',
        hold: pts => {
          const e = pts[pts.length - 1], c = curlC(pts);
          return { behind: holding ? elAt(logShape(), c[0], c[1], 1) : '', front: carried ? g(grassTuft(0.9), { x: e.x, y: e.y, o: 1 - prog(t, at(0.3), D * 0.03) }) : '' };
        },
      }), EX, EY, ES);
      out += head('ながくて ちからもち', t, c0 + 0.6, a - 0.1, C.accent, 50);
      [['くさを つかむ', 0.02, 0.36], ['おもい ものを もちあげる', 0.46, 0.86], ['くるっと まるめる', 0.9, 1.0]].forEach(([s, k0, k1]) => { out += head(s, t, at(k0), k1 >= 1 ? c2 - 0.1 : at(k1), C.accent, 46); });
      out += head('はなの なかに ほねは ある？', t, c2 + 0.4, 1e9, C.redUi, 44);
      out += pop(boneIcon(200, 18), t, c2 + 0.9, 200, 600) + pop(bigQ(130), t, c2 + 1.2, 400, 595);
      return out;
    },
    // 2. ゾウの鼻には骨が1本もない。かわりに筋肉がぎっしり
    nobone(t) {
      let out = paperV();
      const c0 = cue(0), c1 = cue(1), EX = 290, EY = 1235, ES = 0.72;
      out += `<ellipse cx="${EX + 20}" cy="${EY}" rx="310" ry="20" fill="${C.line}"/>`;
      const af = TP.rest(t * 0.6), pts = trunkGeo(af), mp = pts[17];
      out += elAt(elephant(t, af), EX, EY, ES);
      const LX = 740, LY = 730, R = 215;
      const lk = eo(prog(t, 0.15, 0.5));
      if (lk > 0) {
        const sx = EX + mp.x * ES, sy = EY + mp.y * ES;
        out += g(`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="40" fill="none" stroke="${C.blueUi}" stroke-width="8"/><path d="M ${f1(sx + 10)} ${f1(sy - 42)} L ${LX - 20} ${LY + R + 6}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="6 14" stroke-linecap="round"/>`, { o: lk });
        const open = eo(prog(t, c0 + 0.3, 0.7)), Tx = cueF(0, 0.62), mus = prog(t, c1 + 0.9, 1.5);
        let v = `<clipPath id="vlensc"><circle cx="0" cy="0" r="${R}"/></clipPath><g clip-path="url(#vlensc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="#f1f7fa"/>`;
        v += `<rect x="-170" y="${-R}" width="340" height="${R * 2}" fill="${EL.body}"/>`;
        [-150, -60, 40, 130].forEach(y => { v += `<path d="M -170 ${y} q 60 16 120 4" stroke="${EL.dark}" stroke-width="6" fill="none" opacity="0.5"/>`; });
        v += `<rect x="-128" y="${-R}" width="256" height="${R * 2}" fill="${mix(EL.body, '#fbe3dc', open)}"/>`;
        if (mus > 0) {
          v += `<rect x="-128" y="${-R}" width="256" height="${f1(R * 2 * eo(mus))}" fill="${EL.muscle}"/>`;
          for (let i = 0; i < 9; i++) { const x = -112 + i * 28; v += `<line x1="${x}" y1="${-R}" x2="${x}" y2="${f1(-R + R * 2 * eo(mus))}" stroke="${i % 2 ? EL.muscleD : EL.muscleL}" stroke-width="7" opacity="0.8"/>`; }
        }
        v += '</g>';
        v += `<circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><rect x="${R * 0.66}" y="${R * 0.74}" width="34" height="112" rx="17" fill="${C.ochre}" transform="rotate(-42 ${R * 0.7} ${R * 0.7})"/>`;
        v += g(text(0, 0, '？', { size: 190, w: 900, fill: '#fff' }), { o: 1 - open });
        const bo = win(t, c0 + 0.8, c1 + 0.8, 0.35);
        if (bo > 0) {
          v += g(`<g transform="rotate(90)" opacity="0.75">${boneIcon(250, 26, '#ffffff', '#b9ad95')}</g>`, { o: bo });
          v += g(cross(0, 0, 1.25), { o: bo * prog(t, Tx, 0.25), s: lerp(1.4, 1, eo(prog(t, Tx, 0.3))) });
        }
        out += g(v, { x: LX, y: LY, s: lerp(0.5, 1, lk), o: lk });
        out += head('ゾウの はなの なかは…', t, 0.3, Tx - 0.1, C.blueUi, 46);
        out += head('ほねは 1ぽんも ない', t, Tx + 0.1, c1 + 0.7, C.redUi, 50);
        out += head('きんにくが ぎっしり', t, c1 + 0.9, 1e9, EL.muscleD, 50);
      }
      return out;
    },
    // 3. 人の体ぜんぶの筋肉は およそ650、ゾウは鼻だけで およそ4万。たてと輪の筋肉が重なる
    muscles(t) {
      let out = paperV();
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const aO = 1 - prog(t, c2 - 0.5, 0.4);
      if (aO > 0) {
        const n1 = Math.round(650 * eo(prog(t, cueF(0, 0.55), 1.0))), n2 = Math.round(40000 * eo(prog(t, cueF(1, 0.5), 1.4)) / 100) * 100;
        let a = pop(card(760, 320) + g(personIcon(), { x: -260, y: -10, s: 1.05 }) + text(70, -100, 'ひとの からだ ぜんぶ', { size: 40, w: 900 }) +
          text(-100, 30, 'やく', { size: 40, w: 900, fill: C.muted }) + text(120, 30, n1 > 0 ? String(n1) : '？', { size: 130, w: 900, fill: C.blueUi }), t, c0 + 0.1, 540, 700);
        const tp = trunkGeo(TP.rest(t), { x0: 0, y0: 0, len: 250, w0: 66, w1: 28 });
        a += pop(card(860, 320) + g(trunkDraw(tp), { x: -370, y: -120 }) + text(110, -100, 'ゾウの はな だけ', { size: 40, w: 900 }) +
          text(-190, 30, 'やく', { size: 40, w: 900, fill: C.muted }) + text(120, 30, n2 > 0 ? String(n2) : '？', { size: 130, w: 900, fill: EL.muscleD }), t, c1 + 0.1, 540, 1050);
        out += g(a, { o: aO });
        out += head('ひとの きんにくは やく650', t, c0 + 0.4, c1 - 0.1, C.blueUi, 44);
        out += head('ゾウは はなだけで やく4まん！', t, cueF(1, 0.5), c2 - 0.5, EL.muscleD, 42);
      }
      const bO = prog(t, c2 - 0.2, 0.5);
      if (bO > 0) {
        const X0 = 130, X1 = 930, CY = 800, RY = 150, MID = 530;
        let b = `<rect x="${X0}" y="${CY - RY}" width="${X1 - X0}" height="${RY * 2}" fill="${EL.muscle}"/><ellipse cx="${X0}" cy="${CY}" rx="46" ry="${RY}" fill="${EL.muscle}"/><ellipse cx="${X1}" cy="${CY}" rx="46" ry="${RY}" fill="${EL.muscleL}" stroke="${EL.muscleD}" stroke-width="6"/>`;
        const T1 = cueF(2, 0.12), T2 = cueF(2, 0.42), k1 = eo(prog(t, T1, 1.0)), k2 = eo(prog(t, T2, 1.0));
        for (let i = 0; i < 7; i++) { const y = CY - 120 + i * 40; b += `<line x1="${X0}" y1="${y}" x2="${f1(lerp(X0, MID - 20, k1))}" y2="${y}" stroke="${EL.muscleD}" stroke-width="9" stroke-linecap="round"/>`; }
        for (let i = 0; i < 7; i++) { const x = MID + 40 + i * 52; if (i / 7 < k2) b += `<path d="M ${x} ${CY - RY} A 46 ${RY} 0 0 1 ${x} ${CY + RY}" fill="none" stroke="#fff3ef" stroke-width="10" stroke-linecap="round"/>`; }
        b += `<line x1="${MID}" y1="${CY - RY - 26}" x2="${MID}" y2="${CY + RY + 26}" stroke="${C.muted}" stroke-width="5" stroke-dasharray="10 12"/>`;
        b += ctext(540, 580, 'はなの きんにく', { size: 54, w: 900 });
        b += pop(badge('たてに ならぶ', { fill: EL.muscleD, size: 44 }), t, T1, 300, 1040);
        b += pop(badge('わのように ならぶ', { fill: C.blueUi, size: 44 }), t, T2, 760, 1040);
        b += g(ctext(540, 1150, 'この ふたつが かさなって いる', { size: 44, w: 900, fill: C.muted }), { o: prog(t, cueF(2, 0.75), 0.4) });
        out += g(b, { o: bO });
        out += head('たてと わの きんにく', t, c2 + 0.2, 1e9, EL.muscleD, 48);
      }
      return out;
    },
    // 4. 骨も関節もないので、曲がるところが決まっていない → どの向きにも自由に曲がる
    bend(t) {
      let out = paperV();
      const c0 = cue(0), c1 = cue(1), EX = 330, EY = 1170, ES = 0.86;
      out += `<ellipse cx="${EX + 30}" cy="${EY}" rx="350" ry="24" fill="${C.line}"/>`;
      const rest = TP.rest(t);
      const af = poseAt(t, [[c0 + 1.0, rest], [c0 + 2.4, TP.side], [c0 + 3.6, TP.down], [c1 - 0.3, TP.down], [c1 + 0.8, TP.up], [c1 + 1.5, TP.up], [c1 + 2.6, TP.curl], [c1 + 3.3, TP.curl], [c1 + 4.4, TP.wave(t)], [c1 + 60, TP.wave(t)]]);
      out += elAt(elephant(t, af, { eye: t > c1 ? 'happy' : 'open' }), EX, EY, ES);
      out += head('ほねも かんせつも ない', t, c0 + 0.6, cueF(0, 0.55), C.redUi, 48);
      out += head('まがる ところが きまって いない', t, cueF(0, 0.55) + 0.1, c1 - 0.1, C.redUi, 40);
      out += head('どの むきにも じゆうに まがる', t, c1 + 0.3, 1e9, C.blueUi, 42);
      return out;
    },
  },
  outro(t) {
    let out = zooV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('ほねは 1ぽんも なくて', 68, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('きんにくが ぎっしり！', 80, EL.muscleD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(elAt(elephant(t, TP.wave(t), { eye: 'happy' }), 0, 0, 0.42), t, 0.9, 440, 1235);
    return out;
  },
};
})();
