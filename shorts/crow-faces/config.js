// カラスと ひとの かお ショート：縦の画面（1080×1920）用に描いた場面。道具（カラス・お面・お面の人・ガア！）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cf = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const sky = () => `<rect width="${W}" height="1920" fill="${CR.sky}"/>` + cloud(200, 600, 0.6) + cloud(880, 560, 0.5);
const jii = (x, y, o) => g(text(0, 0, 'じーっ', { size: 56, w: 900, fill: C.ochre, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x, y, o });

window.SHORT = {
  words: ['カラス', '人の顔', 'お面', '7羽', '目じるしの輪', '原始人', 'ガアガア', 'ひな', '親がいないとき'],
  capMax: 11,
  override: {
    // 1. ゴミ置き場や公園のカラス → じっと こっちを見ている → 人の顔を おぼえている？
    hook(t) {
      let out = sky();
      // へい
      out += `<rect x="0" y="800" width="${W}" height="250" fill="#d9d4c8"/><rect x="0" y="790" width="${W}" height="20" fill="#c4beb0"/>`;
      for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) out += `<rect x="${-52 + i * 120 + (r % 2) * 60}" y="${820 + r * 72}" width="110" height="62" rx="4" fill="none" stroke="#c4beb0" stroke-width="3"/>`;
      out += `<rect x="0" y="1040" width="${W}" height="880" fill="#b9bcc0"/><rect x="0" y="1040" width="${W}" height="10" fill="#a4a7ab"/>`;
      // ゴミ置き場（ふくろとネット）
      const bag = (x, y, r, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${c}" stroke="#c9cdd2" stroke-width="3"/><path d="M ${x - 8} ${y - r * 0.8} l 8 -18 l 8 18 Z" fill="${c}" stroke="#c9cdd2" stroke-width="3"/>`;
      out += bag(640, 1010, 58, '#f4f6f8') + bag(760, 1002, 66, '#eef1f4') + bag(880, 1014, 54, '#f4f6f8') + bag(700, 944, 50, '#eef1f4') + bag(820, 936, 52, '#f4f6f8');
      let net = `<path d="M 570 880 L 950 880 L 975 1066 L 550 1066 Z" fill="#f6d86b" opacity="0.28"/>`;
      for (let i = 0; i <= 11; i++) net += `<line x1="${570 + i * 34.5}" y1="880" x2="${550 + i * 38.6}" y2="1066" stroke="#e2b93b" stroke-width="3"/>`;
      for (let i = 0; i <= 4; i++) net += `<line x1="${570 - i * 4}" y1="${880 + i * 46}" x2="${950 + i * 6}" y2="${880 + i * 46}" stroke="#e2b93b" stroke-width="3"/>`;
      out += net;
      const st = prog(t, cue(1) - 0.2, 0.4);
      // 地面のカラス（ついばむ → こっちを見る）
      const peck = st > 0 ? 0 : Math.max(0, Math.sin(t * 5)) * 26;
      out += at(crow(t, {}), 470, 1130, 1.1, st > 0.5 ? -1 : 1, 1, st > 0.5 ? 0 : peck);
      // へいの上のカラス
      out += at(crow(t, {}), 880, 792, 1.4, -1, 1, st > 0 ? -6 * st : Math.sin(t * 1.2) * 3);
      const lO = win(t, cue(1) + 0.3, cue(3) - 0.2, 0.3);
      if (lO > 0) out += g(`<line x1="790" y1="650" x2="300" y2="960" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 20" stroke-linecap="round"/><line x1="390" y1="1010" x2="280" y2="1000" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 20" stroke-linecap="round"/>`, { o: lO }) + jii(820, 590, lO);
      const wide = t > cue(1) && t < cue(3) ? 'wide' : null;
      out += kidShow('B', t, 190, 1235, { s: 0.55, start: 0.1, n: 0, enter: 'pop', eyes: wide, look: [6, -3], side: 'right' });
      out += head('ゴミおきばや こうえんの カラス', t, cue(0) + 0.3, cue(1) - 0.1, C.ink, 42);
      out += head('じっと こっちを みている', t, cue(1) + 0.2, cue(3) - 0.1, C.ochre);
      out += head('ひとの かおを おぼえている？', t, cue(3) + 0.2, 1e9, C.redUi);
      return out;
    },
    // 2. こわいお面の人が カラスを7羽つかまえた → 足に目じるしの輪をつけて はなす
    trap(t) {
      let out = sky();
      out += `<rect x="90" y="640" width="900" height="240" fill="#eadfca"/><path d="M 50 644 L 540 520 L 1030 644 Z" fill="#b9735c"/>`;
      for (let i = 0; i < 7; i++) out += `<rect x="${130 + i * 130}" y="676" width="30" height="204" fill="#f7efe0"/>`;
      for (let i = 0; i < 6; i++) out += `<rect x="${184 + i * 130}" y="712" width="44" height="64" rx="6" fill="#bcd9e8"/>`;
      out += `<rect x="0" y="870" width="${W}" height="1050" fill="${CR.grass}"/>`;
      const PX = 250, PY = 1235, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
      out += at(person('cave', { net: t > cue(0) + 0.45 * d0 }), PX, PY, 0.8);
      out += tag(PX + 40, 560, 'こわい おめん', PX + 20, PY - 330, prog(t, cue(0) + 0.8, 0.3), { col: C.redUi, size: 42 });
      // 7わ
      const fl0 = cue(1) + 0.6 * d1;
      const pos = [[560, 1010], [700, 1010], [840, 1010], [980, 1010], [620, 1190], [760, 1190], [900, 1190]];
      pos.forEach(([x0, y0], i) => {
        const st = cue(0) + 0.3 * d0 + i * 0.12, ct = cue(0) + 0.6 * d0 + i * 0.12;
        const ft = Math.max(0, t - fl0 - i * 0.12), flying = ft > 0;
        const x = x0 + 120 * ft * ft + 40 * ft, y = y0 - 420 * ft * ft - 60 * ft;
        const ring = t > cue(1) + 0.2 * d1 + i * 0.08 ? CR.ring : null;
        out += pop(at(crow(t, { ph: i, fly: flying, ring }), 0, 0, 0.72, 1, 1, flying ? -22 : 0), t, st, x, y);
        if (!flying) out += pop(`<circle r="24" fill="${C.blueUi}"/>` + text(0, 2, String(i + 1), { size: 32, w: 900, fill: '#fff' }), t, ct, x0 + 10, y0 - 130, { end: cue(1) - 0.1 });
      });
      // 足のアップ
      const zO = win(t, cue(1) + 0.1, fl0 + 0.4, 0.3);
      if (zO > 0) out += g(`<circle r="150" fill="#fff" stroke="${C.ochre}" stroke-width="8"/><clipPath id="trzv"><circle r="144"/></clipPath><g clip-path="url(#trzv)"><ellipse cx="-10" cy="-170" rx="190" ry="110" fill="${CR.body}"/>` +
        `<path d="M -46 -80 L -46 110 M -46 110 l -46 13 M -46 110 l 42 15 M 54 -80 L 54 110 M 54 110 l -42 15 M 54 110 l 46 13" stroke="#6a6a72" stroke-width="20" stroke-linecap="round" fill="none"/>` +
        `<rect x="-68" y="0" width="44" height="40" rx="9" fill="${CR.ring}" stroke="#a87a00" stroke-width="5"/></g>`, { x: 800, y: 700, o: zO, s: Math.max(0.001, back(prog(t, cue(1) + 0.1, 0.45))) });
      out += head('こわい おめんで 7わ つかまえた', t, cue(0) + 0.3, cue(1) - 0.1, C.redUi);
      out += head('あしに めじるしの わを つけて はなす', t, cue(1) + 0.2, 1e9, C.ochre, 40);
      return out;
    },
    // 3. お面をかぶって歩く → 原始人のお面の人にだけ ガアガア → 「かおを おぼえてる！」
    scold(t) {
      let out = sky() + `<rect x="0" y="960" width="${W}" height="960" fill="${CR.grass}"/>`;
      const WY = 680;
      out += wire(40, 1040, WY) + `<rect x="34" y="${WY - 30}" width="12" height="320" fill="${CR.wire}"/><rect x="1034" y="${WY - 30}" width="12" height="320" fill="${CR.wire}"/>`;
      const ang = eo(prog(t, cue(1) + 0.3, 0.6)), sl = (1 - eo(prog(t, cue(0), 2.0))) * -520;
      const PX = 470 + sl;
      [130, 310, 690, 880].forEach((x, i) => {
        const hop = ang > 0 ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 16 * ang : 0, dir = x < 540 ? 1 : -1;
        out += at(crow(t, { open: ang, angry: ang > 0.5, ph: i }), x, WY - hop, 1.0, dir, 1, 20 * dir * ang);
      });
      if (ang > 0.5) [[200, 560], [790, 560], [140, 800], [930, 790]].forEach(([x, y], i) => { out += gaa(x, y, Math.sin(t * 4 + i * 1.6) > -0.3 ? 1 : 0, t, 0.85, i); });
      out += at(person('cave'), PX, 1235 - Math.abs(Math.sin(t * 6)) * (sl < -1 ? 10 : 2), 0.9);
      out += tag(PX + 200, 1100, 'げんしじんの おめん', PX + 30, 1235 - 350 * 0.9, prog(t, cue(1) + 0.5, 0.3), { col: C.redUi, size: 38 });
      out += kidShow('S', t, 965, 1235, { s: 0.5, start: cue(2) - 1.2, n: 0, bubble: false });
      out += talkBubble('S', 780, 880, 955, 1235 - 452 * 0.5 - 8);
      out += head('おめんを かぶって あるく', t, cue(0) + 0.3, cue(1) - 0.1, C.muted);
      out += head('この おめんの ひとに だけ ガアガア', t, cue(1) + 0.2, 1e9, CR.gaa, 40);
      return out;
    },
    // 4. さわぐカラスの多くは つかまった7羽ではない → 親がさわぐのを見たひなは、親がいなくても さわぐ
    learn(t) {
      let out = sky() + `<rect x="0" y="1000" width="${W}" height="920" fill="${CR.grass}"/>`;
      const d1 = cueE(1) - cue(1);
      const B = prog(t, cue(1) - 0.2, 0.4);
      if (B < 1) {
        let a = '';
        const rows = [[620, [120, 300, 480, 660, 840, 1000]], [830, [200, 380, 560, 740, 920]]], ringed = ['0:2', '1:3'];
        let n = 0;
        rows.forEach(([WY, xs], r) => {
          a += wire(30, 1050, WY);
          xs.forEach((x, i) => {
            const rg = ringed.includes(r + ':' + i), dir = x < 540 ? 1 : -1; n++;
            a += at(crow(t, { open: rg ? 0 : 1, angry: !rg, ph: n, ring: rg ? CR.ring : null }), x, WY - (rg ? 0 : Math.abs(Math.sin(t * 8 + n * 1.3)) * 12), 0.66, dir, 1, rg ? 0 : 12 * dir);
            if (rg) a += `<circle cx="${x - 4 * dir}" cy="${WY - 9}" r="18" fill="none" stroke="${CR.ring}" stroke-width="6" opacity="${0.6 + 0.4 * Math.sin(t * 5)}"/>`;
          });
        });
        a += gaa(220, 540, 1, t, 0.75, 1) + gaa(860, 530, 1, t, 0.75, 2) + gaa(560, 750, 1, t, 0.75, 3);
        a += tag(300, 960, 'わ＝つかまった カラス', 476, 822, prog(t, cue(0) + 0.6, 0.3), { col: C.ochre, size: 38 });
        a += at(person('cave'), 760, 1240, 0.52);
        out += g(a, { o: 1 - B });
        out += head('さわぐのは つかまって いない カラス', t, cue(0) + 0.3, cue(1) - 0.2, CR.gaa, 40);
      }
      if (B > 0) {
        const alone = prog(t, cue(1) + 0.52 * d1, 0.6);
        let b = `<rect x="70" y="520" width="80" height="720" fill="#7a5a3a"/><path d="M 130 930 L 900 900 L 900 922 L 130 974 Z" fill="#7a5a3a"/><circle cx="100" cy="620" r="170" fill="#3f8f4a"/><circle cx="290" cy="700" r="110" fill="#4a9a55"/>`;
        // 親
        b += at(crow(t, { open: 1 - alone, angry: true, ph: 1 }), 700, 904 - Math.abs(Math.sin(t * 8)) * 12 * (1 - alone), 1.3, 1, 1 - alone * 0.85, 10);
        if (alone > 0.3) b += g(`<ellipse cx="700" cy="820" rx="100" ry="90" fill="none" stroke="${C.muted}" stroke-width="5" stroke-dasharray="12 12"/>` + ctext(700, 690, 'おやは いない', { size: 38, w: 900, fill: C.muted }), { o: alone });
        // ひなと 巣
        b += at(crow(t, { open: alone, angry: alone > 0.5, col: CR.chick, chick: true, ph: 2 }), 390, 908 - Math.abs(Math.sin(t * 9)) * 8 * alone, 0.7, 1, 1, 8 * alone);
        b += `<path d="M 290 900 Q 390 990 490 900 Q 468 944 390 950 Q 312 944 290 900 Z" fill="#9a7438"/><path d="M 282 902 L 500 898 M 296 916 L 486 908 M 304 930 L 466 934" stroke="#7a5a2a" stroke-width="5" stroke-linecap="round"/>`;
        b += tag(390, 1090, 'ひな', 390, 958, 1, { col: C.blueUi, size: 42 }) + tag(640, 1090, 'おや', 690, 930, 1 - alone, { col: C.ink, size: 42 });
        b += gaa(880, 760, alone < 0.5 ? 1 : 0, t, 0.85) + gaa(480, 780, alone > 0.6 ? 1 : 0, t, 0.75, 2);
        if (alone < 0.4) b += `<path d="M 440 830 Q 530 760 620 790" fill="none" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="6 18" stroke-linecap="round"/>`;
        // お面の人（下から見上げる）
        b += at(person('cave'), 900, 1240, 0.5);
        out += g(b, { o: B });
        out += head('おやが さわぐのを みた ひな', t, cue(1) + 0.2, cf(1, 0.5), C.blueUi);
        out += head('おやが いなくても さわぐ', t, cf(1, 0.52), 1e9, CR.gaa);
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('おめんの かおを おぼえて', 76, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ひなにも つたわった！', 88, C.blueUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(at(crow(t, {}), 0, 0, 1.3, 1), t, 0.9, 420, 1220) + pop(g(mask('cave'), { s: 1.1 }), t, 1.1, 700, 1120);
    return out;
  },
};
})();
