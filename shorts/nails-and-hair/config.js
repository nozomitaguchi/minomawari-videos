// つめと髪 ショート：縦の画面（1080×1920）用に描いた場面。道具（上から見た指・横から見た指・髪のたば・頭の皮ふ・細胞・爪切り・はさみ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const at = (str, t, st, en, col, y = 450, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, y, { end: en });
const nailCard = (t, tipK = 1) => card(520, 640) + fingerTop(0, 40, 0.85, t, { tip: tipK, base: 250 });

window.SHORT = {
  words: ['ぱちん', 'ちょきちょき', '痛くありません', '根元', '新しい細胞', '押し出して', 'ケラチン', '生きるのをやめて', '生きていない', '痛くない'],
  capMax: 11,
  override: {
    // 1. つめを ぱちん、髪を ちょきちょき。切っても痛くない。どうして？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="#f4f0e6"/>`;
      const aO = prog(t, 0.3, 0.5);
      const cutT = cue(0) + 1.4, ck = prog(t, cutT, 0.25);
      let a = nailCard(t, 1 - ck);
      if (ck > 0) a += g(`<path d="M -80 -170 Q -80 -258 0 -258 Q 80 -258 80 -170 Q 40 -190 0 -190 Q -40 -190 -80 -170 Z" fill="${NAILW}" stroke="#e3d6bd" stroke-width="4"/>`, { s: 0.85, x: 0, y: 40 + eio(prog(t, cutT, 1.0)) * 120, o: 1 - prog(t, cutT + 0.7, 0.4), r: ck * 20 });
      a += g(clipper(1 - ck), { x: 20, y: -230, s: 0.7, o: win(t, cue(0) + 0.6, cutT + 0.8, 0.3) });
      a += g(text(0, 0, 'ぱちん！', { size: 60, w: 900, fill: C.ochre }), { x: 120, y: -110, o: win(t, cutT, cutT + 1.4, 0.2) });
      out += g(a, { x: 285, y: 790, o: aO, s: 0.75 * lerp(0.94, 1, eo(aO)) });
      const bO = prog(t, cue(0) + 1.8, 0.5);
      if (bO > 0) {
        const cT = cue(0) + 2.8, hk = prog(t, cT, 1.6);
        let b = card(520, 640) + hairLock(0, 40, t, hk);
        const sn = Math.abs(Math.sin(clamp((t - (cT - 0.8)) / 1.2) * Math.PI * 3));
        b += g(scissors(sn), { x: -150, y: 160, o: win(t, cT - 0.8, cT + 1.0, 0.3) });
        b += g(text(0, 0, 'ちょきちょき', { size: 54, w: 900, fill: C.ochre }), { x: 40, y: -270, o: win(t, cT - 0.6, cT + 1.6, 0.2) });
        out += g(b, { x: 795, y: 790, o: bO, s: 0.75 * lerp(0.94, 1, eo(bO)) });
      }
      out += at('いたくない', t, cue(1) + 0.4, cueE(3) + 0.4, C.accent, 450, 48);
      out += kidShow('B', t, 540, 1250, { s: 0.36, start: 0.6, n: 0, side: 'right', size: 38 });
      out += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: 900, y: 460, o: win(t, cue(3), cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. つめは指の根元の皮ふの下で作られ、新しい細胞が うしろから つめを押し出していく
    root(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const FX = 860, FY = 820, FS = 0.95;
      out += fingerSide(FX, FY, FS, t, { flow: prog(t, cue(1) + 0.4, 0.5), matrixGlow: win(t, cue(0) + 1.2, 99, 0.4) });
      out += at('ゆびを よこから みると', t, 0.3, cue(0) + 2.4, C.muted, 450, 38);
      out += callout(FX - 320 * FS, FY - 76 * FS, 300, 1150, 'つめの ねもと', prog(t, cue(0) + 1.4, 0.3), { col: '#c25a4a', size: 42 });
      out += callout(FX - 100 * FS, FY - 100 * FS, 760, 560, 'つめ', prog(t, cue(0) + 0.6, 0.3) * (1 - prog(t, cue(1), 0.3)), { col: C.ochre, size: 40 });
      const fO = prog(t, cue(1) + 0.2, 0.4);
      if (fO > 0) {
        for (let i = 0; i < 6; i++) {
          const ph = (t * 0.25 + i / 6) % 1;
          const x = FX + lerp(-330, -60, ph) * FS, y = FY - 100 * FS;
          out += g(`<circle r="${14 * FS}" fill="#f7c1b5" stroke="#de8e82" stroke-width="3"/>`, { x, y: y + 2, o: fO * Math.min(1, (1 - ph) * 4) });
        }
        out += g(arrowR(FX - 300 * FS, FY - 190 * FS, FX + 40 * FS, C.ochre, 12), { o: fO });
        out += at('あたらしい さいぼうが おしだす', t, cue(1) + 1.0, 1e9, C.ochre, 450, 42);
      }
      return out;
    },
    // 3. 押し出されるあいだに ケラチンでいっぱいになって、生きるのをやめる → 見えているつめや髪は生きていない
    keratin(t) {
      let out = `<rect width="${W}" height="1920" fill="#fbf4ea"/>`;
      const bO = prog(t, 0.2, 0.5) * (1 - prog(t, cue(2) - 0.3, 0.4));
      if (bO > 0) {
        const run = prog(t, cue(0) + 0.4, 0.5), N = 6, X0 = 140, X1 = 940, BY = 820;
        let belt = `<rect x="${X0 - 80}" y="${BY - 60}" width="${X1 - X0 + 160}" height="120" rx="60" fill="#efe3cf"/>`;
        for (let i = 0; i < N; i++) {
          const ph = ((i / N) + t * 0.035 * run) % 1;
          const x = lerp(X0, X1, ph), k = clamp((ph - 0.25) / 0.55) * prog(t, cue(0) + 1.0, 1.5);
          belt += g(cellK(x, BY, cue(1) - 0.4 > t ? Math.min(k, 0.7) : k, t, i), { o: Math.min(1, ph * 12, (1 - ph) * 12) });
        }
        belt += g(badge('いきている', { fill: '#d9776b', size: 38 }), { x: 200, y: 690 });
        belt += g(badge('もう いきていない', { fill: C.muted, size: 38 }), { x: 800, y: 690, o: prog(t, cue(1) + 0.3, 0.4) });
        belt += g(badge('ケラチンで いっぱい', { fill: '#b8923e', size: 38 }), { x: 540, y: 950, o: prog(t, cue(0) + 2.2, 0.4) });
        belt += g(arrowR(X0 + 60, 1050, X1 - 60, '#c9b48e', 12), {});
        out += g(belt, { o: bO });
        out += at('ケラチン ＝ かたい たんぱくしつ', t, cue(0) + 3.4, cue(2) - 0.3, '#b8923e', 450, 40);
      }
      const cO = prog(t, cue(2) - 0.1, 0.5);
      if (cO > 0) {
        let c = card(620, 520) + fingerTop(0, 70, 0.62, t, { base: 180 }) + `<ellipse cx="0" cy="${70 - 212 * 0.62}" rx="80" ry="54" fill="none" stroke="${C.muted}" stroke-width="7" stroke-dasharray="14 9"/>`;
        c += text(0, -210, 'つめ', { size: 48, w: 900, fill: '#c46b62' });
        let d = card(620, 520) + `<rect x="-300" y="80" width="600" height="150" fill="#f7dccb"/><rect x="-300" y="80" width="600" height="26" fill="#efc2a6"/>`;
        for (let i = 0; i < 5; i++) d += `<path d="M ${-120 + i * 60} 90 Q ${-110 + i * 60 + Math.sin(t + i) * 8} -40 ${-130 + i * 60} -150" fill="none" stroke="${HAIRC}" stroke-width="16" stroke-linecap="round"/>`;
        d += `<rect x="-200" y="-160" width="400" height="240" fill="none" stroke="${C.muted}" stroke-width="7" stroke-dasharray="14 9" rx="20"/>` + text(0, -210, 'かみ', { size: 48, w: 900, fill: '#7a5638' });
        out += g(c, { x: 285, y: 820, o: cO, s: 0.8 * lerp(0.95, 1, eo(cO)) });
        out += g(d, { x: 795, y: 820, o: cO, s: 0.8 * lerp(0.95, 1, eo(cO)) });
        out += at('みえている ところは もう いきていない', t, cue(2) + 1.0, 1e9, C.muted, 450, 40);
      }
      return out;
    },
    // 4. 皮ふから外に出ている髪も、生きるのをやめた細胞のたんぱく質。だから切っても痛くない
    hair(t) {
      let out = `<rect width="${W}" height="1920" fill="#f6f1ea"/>`;
      const SY = 860, len = lerp(330, 380, eio(prog(t, 0.4, 10)));
      out += scalp(540, SY, 1.0, t, { len, cells: 1 });
      out += g(text(0, 0, 'あたまの ひふ', { size: 34, w: 900, fill: '#b9806a' }), { x: 760, y: SY + 80 });
      const dO = prog(t, cue(0) + 0.6, 0.4);
      out += `<rect x="${540 - 40}" y="${SY - len}" width="80" height="${len - 8}" rx="30" fill="none" stroke="${C.muted}" stroke-width="7" stroke-dasharray="14 9" opacity="${dO}"/>`;
      out += callout(540 + 40, SY - len * 0.6, 820, SY - len * 0.6, 'もう いきていない', dO, { col: C.muted, size: 38 });
      const sO = prog(t, cue(1) - 0.1, 0.4);
      if (sO > 0) {
        const sn = Math.abs(Math.sin(clamp((t - cue(1)) / 1.4) * Math.PI * 3));
        out += g(scissors(sn), { x: 400, y: SY - len * 0.75, o: sO });
      }
      out += at('きっても いたくない', t, cue(1) + 0.8, 1e9, C.accent, 450, 46);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#f4f0e6"/>` + g(nailCard(t), { x: 285, y: 860, s: 0.7 }) + g(card(520, 640) + hairLock(0, 40, t, 0), { x: 795, y: 860, s: 0.7 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'みえている ところは', { size: 64, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'もう いきていない！', { size: 84, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('つめは しろい さきを すこし のこして きろうね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
