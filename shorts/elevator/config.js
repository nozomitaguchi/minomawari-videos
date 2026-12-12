// エレベーター ショート：縦の画面（1080×1920）用。道具（建物のたて断面・かご・滑車・ロープ・おもり）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// 本編の たて断面（x 600〜1320、y 20〜846）を 縦の画面の x 180〜900、y 400〜1226 に
const TX = -420, TY = 380, SV = s => `<g transform="translate(${TX} ${TY})">${s}</g>`, P = (x, y) => [x + TX, y + TY];

const kid = (who, t, x, y, s, start, end = 1e9) => { const o = win(t, start, end, 0.3); if (o <= 0) return ''; const T = !!lineOf(who);
  const body = who === 'K' ? chameleon(NOW.t, { holdLens: true, mouth: T ? 'open' : 'smile' }) : (who === 'S' ? sister : brother)(NOW.t, { pose: T ? (who === 'B' ? 'cheer' : 'point') : 'stand', eyes: 'wide', mouth: T ? 'open' : 'smile', talk: T, hop: T && who === 'B' ? Math.abs(Math.sin(NOW.t * 9)) * 14 : 0 });
  return g(body, { x, y, s: s * lerp(0.6, 1, back(prog(t, start, 0.35))), o }); };

window.SHORT = {
  words: ['すーっと', '重いへや', 'モーター', '滑車', '巻きとる', 'かけてあるだけ', 'こすれる力', 'おもり', 'つり合う', '下がります', 'シーソー', '少しの力'],
  capMax: 11,
  override: {
    // 1. ボタンをおすと、へやがすーっと上がる。重いへやを、どうやって？
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      let out = BG('#fbf5ea', '#f3e8d3');
      const up = eio(prog(t, c0 + 1.2, 4.0)), cy = lerp(floorY(1), floorY(4), up);
      const people = t > c2 ? Math.min(5, Math.floor((t - c2) / 0.35) + 1) : 0;
      let sv = shaftView(cy, { cw: false, motor: false, t: NOW.t, kids: people ? 0 : 1, people });
      sv += `<rect x="660" y="56" width="600" height="194" rx="12" fill="${EL.room}"/>`;
      const qO = prog(t, c3, 0.4);
      sv += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: 960, y: 158, o: qO, s: lerp(1.3, 1, eo(qO)) });
      sv += g(ropeLine(cageX(), 250, cageX(), cy - 14, 1, EL.rope), { o: qO });
      out += SV(sv);
      const press = t > c0 + 0.6 && t < c0 + 1.3;
      out += g(`<rect x="-70" y="-120" width="140" height="240" rx="24" fill="${EL.steel}"/><circle cx="0" cy="-40" r="40" fill="${t > c0 + 0.6 ? '#ffd76a' : '#e9edf0'}" stroke="${EL.steelDark}" stroke-width="6"/>` +
        `<path d="M -18 -30 L 0 -56 L 18 -30 Z" fill="${C.ink}"/><circle cx="0" cy="50" r="40" fill="#e9edf0" stroke="${EL.steelDark}" stroke-width="6"/><path d="M -18 40 L 0 66 L 18 40 Z" fill="${C.ink}"/>`,
        { x: 990, y: 820, s: (press ? 0.96 : 1) * 0.75, o: prog(t, 0.2, 0.4) * (1 - prog(t, c2 - 0.3, 0.4)) });
      out += g(arrow(100, 1050, 100, 700, C.accent, 14), { o: win(t, c0 + 1.2, c0 + 5.6, 0.3) });
      out += g(BIG('すーっ', 60, C.accent), { x: 100, y: 640, o: win(t, c0 + 1.6, c0 + 5.6, 0.3) });
      out += (t < c2 + 0.2 ? kid('S', t, 990, 1250, 0.4, c0 + 4.6, c2 + 0.2) + (lineOf('S') ? sayBubble('S', 800, 1000, { tail: 'right', size: 40 }) : '') : '');
      out += pop(badge('おもい へや', { fill: C.redUi, size: 46, pad: 36 }), t, c2 + 1.0, 540, 1170, { end: c3 + 0.2 });
      return out;
    },
    // 2. 建物の上のモーターが滑車をまわす。ロープは巻きとらず、かけてあるだけ。こすれる力で送られる
    sheave(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#eef5f1', '#dbece2');
      const X = 400, Y = 640, R = 170;
      const run = prog(t, c1 + 0.8, 0.6), sp = t > c1 + 0.8 ? (t - c1 - 0.8) * 1.2 * run : 0;
      const bO = 1 - prog(t, c2 - 0.3, 0.4) * (1 - prog(t, c3 - 0.4, 0.5));
      let a = `<rect x="${X}" y="${Y - 16}" width="${R + 80}" height="32" fill="${EL.steelDark}"/><rect x="${X + R + 50}" y="${Y - 80}" width="280" height="160" rx="24" fill="${EL.motor}"/>` + text(X + R + 190, Y + 2, 'モーター', { size: 44, w: 900, fill: '#fff' });
      a += `<path d="M ${X - R} ${Y} A ${R} ${R} 0 0 1 ${X + R} ${Y}" fill="none" stroke="${EL.rope}" stroke-width="18"/>` + sheave(X, Y, R, sp);
      const ropeMove = t > c3 + 0.4 ? (t - c3 - 0.4) * 60 : 0;
      a += `<line x1="${X - R}" y1="${Y}" x2="${X - R}" y2="1200" stroke="${EL.rope}" stroke-width="18"/><line x1="${X + R}" y1="${Y}" x2="${X + R}" y2="1200" stroke="${EL.rope}" stroke-width="18"/>`;
      a += `<line x1="${X - R}" y1="${Y}" x2="${X - R}" y2="1200" stroke="#c8ccd0" stroke-width="6" stroke-dasharray="14 40" stroke-dashoffset="${ropeMove}"/><line x1="${X + R}" y1="${Y}" x2="${X + R}" y2="1200" stroke="#c8ccd0" stroke-width="6" stroke-dasharray="14 40" stroke-dashoffset="${-ropeMove}"/>`;
      out += g(a, { o: bO });
      out += pop(badge('たてものの いちばん うえ', { fill: C.ochre, size: 42, pad: 32 }), t, c0 + 0.3, 540, 450, { end: c1 + 0.6 });
      out += g(BIG('モーター', 60, EL.motor), { x: X + R + 190, y: Y + 150, o: win(t, c0 + 0.8, c1 + 0.6, 0.3) });
      out += pop(badge('かっしゃ（くるま）を まわす', { fill: C.blueUi, size: 42, pad: 32 }), t, c1 + 1.0, 540, 450, { end: c2 - 0.3 });
      const cO = win(t, c2 - 0.2, c3 - 0.3, 0.4);
      if (cO > 0) {
        let c = card(640, 560) + text(0, -230, 'まきとる', { size: 50, w: 900 }) + `<rect x="-150" y="-140" width="300" height="200" rx="30" fill="${EL.steel}"/>`;
        for (let k = 0; k < 9; k++) c += `<line x1="${-140 + k * 35}" y1="-140" x2="${-140 + k * 35 + 20}" y2="60" stroke="${EL.rope}" stroke-width="12"/>`;
        c += `<line x1="140" y1="0" x2="140" y2="200" stroke="${EL.rope}" stroke-width="12"/>` + g(cross(0, -40, 0.9), { o: prog(t, c2 + 0.9, 0.3) });
        out += g(c, { x: 280, y: 830, o: cO, s: 0.76 });
        let d = card(640, 560) + text(0, -230, 'かけて あるだけ', { size: 50, w: 900 });
        d += `<path d="M -110 -40 A 110 110 0 0 1 110 -40" fill="none" stroke="${EL.rope}" stroke-width="14"/>` + sheave(0, -40, 110, t) + ropeLine(-110, -40, -110, 220, 1, EL.rope, 14) + ropeLine(110, -40, 110, 220, 1, EL.rope, 14);
        d += g(okMark(0, -40, 1.5), { o: prog(t, c2 + 2.2, 0.3) });
        out += g(d, { x: 800, y: 830, o: cO, s: 0.76 });
      }
      const fO = prog(t, c3 + 0.6, 0.4);
      if (fO > 0) {
        for (let k = 0; k < 5; k++) { const ang = Math.PI + 0.35 + k * 0.6, px = X + Math.cos(ang) * (R + 4), py = Y + Math.sin(ang) * (R + 4); out += g(`<path d="M -12 -12 L 12 12 M 12 -12 L -12 12" stroke="${C.yellow}" stroke-width="7" stroke-linecap="round"/>`, { x: px, y: py, o: fO * (0.6 + 0.4 * Math.sin(t * 9 + k)), s: 1 + 0.15 * Math.sin(t * 9 + k) }); }
        out += pop(badge('こすれる ちから', { fill: C.ochre, size: 50, pad: 40 }), t, c3 + 0.6, 540, 450);
        out += g(arrow(X - R - 70, 900, X - R - 70, 1040, C.accent, 12) + arrow(X + R + 70, 1040, X + R + 70, 900, C.accent, 12), { o: prog(t, c3 + 1.6, 0.4) });
        out += g(BIG('ロープが おくられる', 52, C.accent), { x: 540, y: 1245, o: prog(t, c3 + 2.0, 0.4) });
      }
      return out;
    },
    // 3. ロープの反対がわには、かごとつり合う おもり。かごが上がると おもりは下がる。シーソーと同じ
    weight(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = BG('#fbf5ea', '#f3e8d3');
      const sO = 1 - prog(t, c2 - 0.3, 0.5), mv = eio(prog(t, c1 + 0.2, 3.0)), cy = lerp(floorY(1), floorY(4), mv);
      if (sO > 0) {
        let s = SV(shaftView(cy, { cw: true, t: NOW.t, kids: 1, spin: -mv * 6, cwO: prog(t, c0 + 0.6, 0.5) }));
        const [ox, oy] = P(cwX() + SH.cwW / 2, SH.K - cy + 80);
        s += callout(ox, oy, 960, oy, 'おもり', prog(t, c0 + 1.2, 0.4), { col: C.redUi, size: 46, anchor: 'end' });
        const [ax, ay] = P(cwX() + 80, 560), [bx] = P(cageX() - SH.cageW / 2 - 40, 0);
        s += g(arrow(ax + 50, ay, ax + 50, ay + 160, C.redUi, 12), { o: win(t, c1 + 0.4, c1 + 3.6, 0.3) });
        s += g(arrow(bx - 10, 1020, bx - 10, 780, C.accent, 12), { o: win(t, c1 + 0.4, c1 + 3.6, 0.3) });
        s += pop(badge('かごが あがる', { fill: C.accent, size: 40, pad: 30 }), t, c1 + 0.6, 300, 1180, { end: c2 });
        s += pop(badge('おもりが さがる', { fill: C.redUi, size: 40, pad: 30 }), t, c1 + 0.9, 780, 1180, { end: c2 });
        s += pop(badge('かごと つりあう', { fill: C.ochre, size: 42, pad: 32 }), t, c0 + 2.6, 540, 1180, { end: c1 });
        out += g(s, { o: sO });
      }
      const qO = prog(t, c2 - 0.2, 0.5);
      if (qO > 0) {
        const tilt = Math.sin(t * 1.4) * 12;
        let q = `<path d="M -70 0 L 0 -120 L 70 0 Z" fill="${C.ochre}"/>`;
        q += `<g transform="translate(0 -120) rotate(${tilt})"><rect x="-470" y="-16" width="940" height="32" rx="16" fill="#c99a5a"/>` +
          `<g transform="translate(-360 -16)">${cageBox(0, -150, 180, 140, { kids: 1, t: NOW.t })}</g>` +
          `<g transform="translate(360 -16)"><rect x="-70" y="-150" width="140" height="150" rx="10" fill="${EL.weight}"/>${text(0, -75, 'おもり', { size: 38, w: 900, fill: '#fff' })}</g></g>`;
        out += g(q, { x: 540, y: 960, o: qO });
        out += pop(badge('シーソーと おなじ', { fill: C.accent, size: 52, pad: 40 }), t, c2 + 0.3, 540, 470);
        out += pop(badge('すこしの ちからで うごく', { fill: C.blueUi, size: 44, pad: 34 }), t, c2 + 2.4, 440, 1200);
        out += kid('B', t, 960, 1250, 0.42, cue(3) - 0.6) + sayBubble('B', 790, 1020, { tail: 'right', size: 42 });
      }
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('ロープの はんたいがわの', 70), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('おもりと つりあう！', 96, C.redUi), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'ドアが うごいている ときは ちかづかないでね', { size: 34, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 100, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
