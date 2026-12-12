// くも ショート：縦の画面（1080×1920）用に描いた場面。道具（雲・雨のすじ・水のつぶ・白い光・散らばる光・ジグザグの光）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const fieldV = (k = 0) => `<path d="M 0 1130 Q 300 1090 600 1120 T 1080 1110 L 1080 1920 L 0 1920 Z" fill="${mix('#93cf8c', '#5d7a63', k)}"/><path d="M 0 1200 Q 360 1160 720 1210 T 1080 1190 L 1080 1920 L 0 1920 Z" fill="${mix('#6fba68', '#4c6b52', k)}"/>`;
const ZIGV = [
  [[300, 400], [320, 520], [240, 600], [380, 690], [280, 620], [180, 540], [110, 440]],
  [[540, 400], [560, 540], [660, 620], [520, 720], [620, 780], [760, 700], [860, 600], [980, 520]],
  [[780, 400], [760, 540], [680, 640], [800, 740], [840, 660], [940, 560], [900, 460], [990, 380]],
];
const olText2 = (str, size, fill = '#fff') => text(0, 0, str, { size, w: 900, fill, extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['雲', '雨', '灰色', '黒っぽく', '水や氷のつぶ', '光', '白', '色がかたよらない', '大きな水のつぶ', '向きを変えます', 'まっすぐ下へ', 'さえぎって'],
  capMax: 11,
  override: {
    // 1. 白い雲と、黒っぽい雨雲。同じ水のつぶなのに、どうして？
    hook(t) {
      const k = eio(prog(t, cue(1) - 0.2, 2.0));
      let out = skyRect('skhv', 0, { w: W, h: 1920 });
      out += `<linearGradient id="dkv" x1="0" x2="1"><stop offset="0" stop-color="#5b6b7a" stop-opacity="0"/><stop offset="0.4" stop-color="#5b6b7a" stop-opacity="0.75"/><stop offset="1" stop-color="#3e4a56" stop-opacity="0.95"/></linearGradient><rect width="${W}" height="1920" fill="url(#dkv)" opacity="${k}"/>`;
      out += sunDisc(160, 500, 60, 0, { glow: 0.7 });
      out += puff(330 + t * 4, 680, 0.62, { id: 'hv1' }) + puff(250 + t * 3, 900, 0.4, { id: 'hv2' });
      const rx = lerp(1450, 790, k);
      out += rainLines(rx - 220, rx + 220, 820, 1120, t, { n: 26, o: prog(t, cue(1) + 1.4, 0.6), col: '#c3d0dc' });
      out += puff(rx, 720, 1.0, { top: '#7c8794', bot: '#3d4651', id: 'hv3' });
      out += pop(badge('しろい', { fill: C.blueUi, size: 40 }), t, cue(0) + 0.8, 330, 800);
      out += pop(badge('くろっぽい', { fill: '#4a5560', size: 40 }), t, cue(1) + 1.6, 800, 560);
      out += fieldV(k * 0.6);
      out += kidShow('S', t, 190, 1250, { s: 0.5, start: 0.2, n: 0, look: [5, -9], side: 'right' });
      out += kidShow('B', t, 360, 1250, { s: 0.5, start: 0.5, n: 1, look: [6, -9], bubble: false });
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cue(3) + 0.5, 560, 1000);
      return out;
    },
    // 2. 雲は小さな水や氷のつぶ。大きなつぶは、どの色の光も同じだけ散らす。太陽の光は白 → 雲は白のまま
    white(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let out = skyRect('skwv', 0, { w: W, h: 1920 }) + fieldV(0);
      const CX = 560, CY = 620;
      // 太陽と白い光（c2 から）
      const so = prog(t, c2 - 0.2, 0.4);
      if (so > 0) {
        out += g(sunDisc(150, 470, 62, 0), { o: so });
        out += pop(badge('しろい ひかり', { fill: 'rgba(255,255,255,0.9)', color: C.ink, size: 36 }), t, c2 + 0.3, 170, 590);
        out += whiteBeam(210, 500, 380, 580, prog(t, c2 + 0.6, 0.9), 6);
      }
      // 雲が白く光る（c3 から）
      const sc = prog(t, c3 + 0.3, 0.8);
      out += scatterRays(CX, CY - 20, t, COLS, { r0: 230, len: 100, n: 18, k: sc, w: 7, seed: 6 });
      out += `<circle cx="${CX}" cy="${CY - 20}" r="${280 + 16 * Math.sin(t * 2)}" fill="#fff" opacity="${0.45 * sc}" filter="url(#glow)"/>`;
      out += puff(CX, CY, 1.0, { id: 'wv1', edge: '#c9dcea' });
      out += pop(badge('いろが かたよらない → しろ', { fill: C.blueUi, size: 42 }), t, c3 + 1.6, 540, 900, { end: c4 - 0.2 });
      // ルーペ：雲の中のつぶ（c0〜c2）
      const lo = win(t, c0 + 0.5, c2 + 0.1, 0.4);
      if (lo > 0) {
        const LX = 540, LY = 1000, R = 190, big = prog(t, c1 - 0.1, 0.5);
        let q = `<line x1="${CX + 60}" y1="${CY + 50}" x2="${LX + 40}" y2="${LY - R}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="6 14" stroke-linecap="round"/><circle cx="${CX + 60}" cy="${CY + 50}" r="22" fill="none" stroke="${C.blueUi}" stroke-width="6"/>`;
        q += `<circle cx="${LX}" cy="${LY}" r="${R}" fill="${SKY.dayBot}" stroke="${C.blueUi}" stroke-width="10"/>`;
        let inner = '';
        for (let i = 0; i < 22; i++) {
          const a = rnd(i, 31) * Math.PI * 2, d = Math.sqrt(rnd(i, 32)) * (R - 34);
          inner += drop(LX + Math.cos(a) * d, LY + Math.sin(a) * d + Math.sin(t * 1.4 + i) * 4, 12 + rnd(i, 33) * 6, 1 - big);
        }
        if (big > 0) inner += g(scatterRays(0, 0, t, COLS, { r0: 66, len: 80, n: 12, k: prog(t, c1 + 0.5, 0.8), w: 7, seed: 9 }) + drop(0, 0, 56), { x: LX, y: LY, o: big });
        q += inner;
        out += g(q, { o: lo });
        out += pop(badge('ちいさな みずや こおりの つぶ', { fill: C.blueUi, size: 36 }), t, c0 + 1.2, 540, 1230, { end: c1 - 0.1 });
        out += pop(badge('どの いろも おなじくらい ちらす', { fill: C.blueUi, size: 36 }), t, c1 + 1.0, 540, 1230, { end: c2 - 0.1 });
      }
      out += kidShow('B', t, 900, 1250, { s: 0.5, start: c4 - 0.8, n: 0, side: 'left' });
      return out;
    },
    // 3. 雨雲は大きな水のつぶがいっぱい。光は何度もぶつかって向きを変え、下までぬけられない → 黒っぽい
    rain(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<linearGradient id="rskv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55606c"/><stop offset="1" stop-color="#2f363e"/></linearGradient><rect width="${W}" height="1920" fill="url(#rskv)"/>`;
      out += fieldV(0.85);
      out += rainLines(60, 1020, 860, 1140, t, { n: 34, col: '#aebccb', o: 0.9 });
      let c = '';
      [[180, 600, 150], [380, 510, 180], [640, 530, 190], [880, 590, 160], [540, 680, 220]].forEach(([x, y, r]) => { c += `<circle cx="${x}" cy="${y}" r="${r}"/>`; });
      out += `<linearGradient id="rclv" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="860"><stop offset="0" stop-color="#9aa4ae"/><stop offset="1" stop-color="#2c333b"/></linearGradient><g fill="url(#rclv)">${c}<rect x="30" y="620" width="1020" height="220" rx="110"/></g>`;
      const dO = prog(t, c0 + 0.6, 0.6);
      for (let i = 0; i < 30; i++) {
        const x = lerp(110, 970, rnd(i, 21)), y = lerp(440, 800, rnd(i, 22));
        out += drop(x, y + Math.sin(t + i) * 4, 16 + rnd(i, 23) * 9, dO * 0.85, '#b9cfe0');
      }
      out += pop(badge('おおきな みずの つぶが いっぱい', { fill: 'rgba(30,36,44,0.85)', size: 38 }), t, c0 + 1.2, 540, 950, { end: c1 + 0.2 });
      const zk = prog(t, c1 - 0.2, 4.5);
      ZIGV.forEach((P, j) => {
        const k = clamp((zk - j * 0.12) / 0.8);
        if (k <= 0) return;
        const h = zigAt(P, k);
        let d = `M ${P[0][0]} ${P[0][1]}`; for (let i = 1; i < h.i; i++) d += ` L ${P[i][0]} ${P[i][1]}`; d += ` L ${h.x} ${h.y}`;
        out += `<path d="${d}" fill="none" stroke="#fff2a8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
        out += `<circle cx="${h.x}" cy="${h.y}" r="18" fill="#fff6c8" filter="url(#soft)"/><circle cx="${h.x}" cy="${h.y}" r="10" fill="#fffbe8"/>`;
      });
      out += pop(badge('なんども むきを かえる', { fill: 'rgba(30,36,44,0.85)', size: 38 }), t, c1 + 1.2, 540, 950, { end: c2 + 0.6 });
      const xO = prog(t, c2 + 1.2, 0.4);
      if (xO > 0) {
        out += g(arrow2(0, -70, 0, 70, '#fff2a8', 12) + `<path d="M -46 -46 L 46 46 M 46 -46 L -46 46" stroke="${C.red}" stroke-width="16" stroke-linecap="round"/>`, { x: 540, y: 980, o: xO });
        out += pop(badge('したまで ぬけられない', { fill: C.redUi, size: 42 }), t, c2 + 2.0, 540, 1100);
      }
      out += kidShow('S', t, 900, 1250, { s: 0.5, start: c3 - 0.8, n: 0, side: 'left' });
      return out;
    },
  },
  outro(t) {
    let out = `<linearGradient id="oskv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55606c"/><stop offset="1" stop-color="#2f363e"/></linearGradient><rect width="${W}" height="1920" fill="url(#oskv)"/>` + fieldV(0.85);
    out += puff(540, 1000, 0.9, { top: '#7c8794', bot: '#3d4651', id: 'ov1' }) + rainLines(320, 760, 1060, 1180, t, { n: 16, col: '#aebccb', o: 0.8 });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(olText2('ひかりが したまで', 66), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(olText2('ぬけられない！', 86, '#ffd21f'), { x: 540, y: 780, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('たいようは ちょくせつ みないでね', { fill: C.red, size: 36 }), t, 1.0, 540, 1140);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1225);
    return out;
  },
};
})();
