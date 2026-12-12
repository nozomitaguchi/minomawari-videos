// 車についてくる月 ショート：縦の画面（1080×1920）用。道具（車・月・山・木・電柱・さく）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const SKY = (id, a = '#0f1a48', b = '#24408a', c = '#4a68b8') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><rect width="${W}" height="1920" fill="url(#${id})"/>`;
const big = (str, size, fill = '#fff') => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#0f1a48" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const twinkles = (seed, n, ymax) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle cx="${rnd(i, seed) * W}" cy="${rnd(i, seed + 1) * ymax}" r="${2 + rnd(i, seed + 2) * 3}" fill="#fff" opacity="${0.35 + rnd(i, seed + 3) * 0.5}"/>`; return o; };
const MOUNTS = [[150, 300, 230, '#a7a0e0'], [480, 220, 170, '#8c84cf'], [800, 340, 260, '#a7a0e0'], [1150, 260, 190, '#8c84cf']];
// 走っている車（横から）。景色は左へ流れ、月は動かない
function drive(t, { M = [760, 560, 96], carX = 440, carY = 1236, talkS = 0, id = 'dv' } = {}) {
  const near = t * 600;
  let o = SKY(id) + twinkles(7, 70, 900);
  o += moonDisc(M[0], M[1], M[2]);
  o += strip(t * 9, 1300, MOUNTS.map(([x, w, h, c]) => [x, X => mount(X, 940, w, h, c)]), { x0: -300, x1: 1400 });
  o += `<rect x="0" y="936" width="${W}" height="80" fill="#3a4c8c"/>`;
  o += strip(t * 26, 760, [[120, X => farHouse(X, 952, 1)], [250, X => farHouse(X, 954, 0.8)], [560, X => tree(X, 956, 0.42, '#7d7dc0')]], { x0: -200, x1: 1300 });
  o += `<rect x="0" y="972" width="${W}" height="60" fill="#2a3a70"/>`;
  o += fence(near, 1030);
  o += strip(near, 1100, [[200, X => tree(X, 1034, 1.5, '#4fbf68')], [620, X => pole(X, 1034, 1)], [930, X => tree(X, 1034, 1.2, '#3aa556')]], { x0: -300, x1: 1400 });
  o += `<rect x="0" y="1030" width="${W}" height="890" fill="#3d4660"/><rect x="0" y="1030" width="${W}" height="8" fill="#6a7494"/>`;
  o += strip(t * 800, 240, [[0, X => `<rect x="${X}" y="1268" width="120" height="10" rx="5" fill="#9aa3b8"/>`]], { x0: -200, x1: 1300 });
  o += `<ellipse cx="${carX}" cy="${carY + 4}" rx="330" ry="16" fill="#000" opacity="0.3"/>`;
  o += g(carSide(t, { talkS }), { x: carX, y: carY });
  return o;
}

window.SHORT = {
  words: ['ついて', 'うしろ', '近く', '遠く', 'ゆっくり', '速く', '38万キロメートル', 'ほとんど変わりません', 'お月さま'],
  capMax: 11,
  override: {
    // 1. 夜の車。木や電柱はうしろへ流れるのに、月だけ同じところ
    hook(t) {
      const M = [760, 560, 96], CX = 440, CY = 1236;
      let out = drive(t, { M, carX: CX, carY: CY, talkS: talking('S'), id: 'hk' });
      const a1 = win(t, cue(0) + 0.3, cue(1) - 0.1, 0.3);
      if (a1 > 0) out += g(arrowBadge('うしろへ ながれる', 300, '#3aa556', { size: 46, dx: -((t * 260) % 60) }), { x: 600, y: 860, o: a1 });
      const a2 = win(t, cue(1) + 0.3, cueE(3) + 0.4, 0.3);
      if (a2 > 0) {
        out += `<circle cx="${M[0]}" cy="${M[1]}" r="${M[2] + 34}" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="22 18" stroke-dashoffset="${-t * 40}" opacity="${a2 * 0.9}"/>`;
        out += pop(badge('ずっと おなじ ところ', { fill: '#c99512', size: 46 }), t, cue(1) + 0.8, 380, 700, { end: cue(3) + 0.2 });
      }
      out += talkBubble('S', CX + 90, CY - 420, CX + SIS_TOP[0], CY + SIS_TOP[1] - 4, 50);
      out += pop(big('？', 200, MF.moon), t, cue(3) + 0.6, 300, 560);
      return out;
    },
    // 2. まどから：近いものは びゅーん、遠いものは ゆっくり
    window(t) {
      const near = t * 1000, MX = 780, MY = 560;
      let o = SKY('wn') + twinkles(3, 50, 900);
      o += moonDisc(MX, MY, 80);
      o += strip(t * 12, 1300, MOUNTS.map(([x, w, h, c]) => [x, X => mount(X, 880, w * 1.1, h * 1.05, c)]), { x0: -300, x1: 1400 });
      o += `<rect x="0" y="876" width="${W}" height="140" fill="#3a4c8c"/>`;
      o += strip(t * 34, 760, [[130, X => farHouse(X, 900, 1.3)], [300, X => farHouse(X, 902, 1.0)], [580, X => tree(X, 904, 0.5, '#7d7dc0')]], { x0: -200, x1: 1300 });
      o += `<rect x="0" y="930" width="${W}" height="400" fill="#2a3a70"/>`;
      o += strip(near, 1300, [[200, X => streak(X, 760, 300) + tree(X, 1190, 2.4, '#4fbf68')], [850, X => streak(X, 700, 360) + pole(X, 1190, 1.4)]], { x0: -500, x1: 1500 });
      o += fence(near, 1196, { k: 1.5, period: 160 });
      // 車の中（まどわく）
      o += `<path fill-rule="evenodd" d="M 0 0 H ${W} V 1920 H 0 Z M 130 410 H 950 Q 1010 410 1010 470 V 1210 H 70 V 470 Q 70 410 130 410 Z" fill="#1c2240"/><path d="M 130 410 H 950 Q 1010 410 1010 470 V 1210 H 70 V 470 Q 70 410 130 410 Z" fill="none" stroke="#3a4470" stroke-width="16"/><rect x="0" y="1210" width="${W}" height="30" fill="#3a4470"/>`;
      o += `<rect x="0" y="0" width="${W}" height="400" fill="#1c2240"/>`;
      const a0 = win(t, cue(0) + 0.5, cue(2) - 0.2, 0.3);
      if (a0 > 0) o += g(arrowBadge('ちかく：びゅーん！', 440, '#3aa556', { size: 48, dx: -((t * 520) % 90) }), { x: 540, y: 1060, o: a0 });
      const a1 = win(t, cue(1) + 0.4, 99, 0.3);
      if (a1 > 0) o += g(arrowBadge('とおく：ゆっくり', 150, '#7a73c4', { size: 48, dx: -((t * 26) % 40) }), { x: 330, y: 760, o: a1 });
      const a2 = win(t, cue(2) + 0.2, 99, 0.3);
      if (a2 > 0) o += g(arrowBadge('ちかい ほど はやい！', 440, '#ff7a1a', { size: 48, dx: -((t * 520) % 90) }), { x: 540, y: 1060, o: a2 });
      return o;
    },
    // 3. 月は けたちがいに遠い。車が走っても、見える向きはほとんど変わらない
    distance(t) {
      let out = `<rect width="${W}" height="1920" fill="#0f1a48"/>` + twinkles(21, 120, 1920);
      const EY = 1130, MY = 480;
      out += pop(moonDisc(0, 0, 80) + big('おつきさま', 46, MF.moon).replace('y="0"', 'y="130"'), t, 0.3, 540, MY);
      out += pop(`<clipPath id="ecd"><rect x="-600" y="-200" width="1200" height="200"/></clipPath><g clip-path="url(#ecd)">` + earth(0, 900, 1000, 0.2, 'ec2') + `</g>`, t, 0.1, 540, EY + 120);
      out += g(big('ちきゅう', 42, '#cfe4ff'), { x: 900, y: 1200, o: prog(t, 0.4, 0.3) });
      const lk = eo(prog(t, cue(0) + 0.3, 1.4));
      if (lk > 0) out += `<line x1="540" y1="${EY - 20}" x2="540" y2="${lerp(EY - 20, MY + 100, lk)}" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="6 24" opacity="0.9"/>`;
      out += pop(big('やく <tspan fill="#ffd84a">38まん</tspan> キロメートル', 76), t, cue(0) + 1.2, 540, 820, { end: cue(1) - 0.1 });
      // 車が走っても、月を見る向きはほとんど同じ
      const ck = win(t, cue(1) - 0.2, 99, 0.3);
      if (ck > 0) {
        const m = eio(prog(t, cue(1) + 0.6, 3.0)), cx = lerp(300, 780, m);
        out += g(`<line x1="300" y1="${EY - 40}" x2="540" y2="${MY + 90}" stroke="${MF.sight}" stroke-width="8" stroke-linecap="round" stroke-dasharray="20 16" opacity="0.6"/>`, { o: ck });
        out += g(`<line x1="${cx}" y1="${EY - 40}" x2="540" y2="${MY + 90}" stroke="${MF.sight}" stroke-width="10" stroke-linecap="round" stroke-dasharray="20 16" stroke-dashoffset="${-t * 60}"/>`, { o: ck });
        out += g(carSide(t, { kids: false, beam: false }), { x: cx, y: EY - 6, s: 0.5, o: ck });
        out += pop(badge('むきは ほとんど かわらない', { fill: '#d9741a', size: 48, pad: 36 }), t, cue(1) + 3.2, 540, 860);
      }
      return out;
    },
    // 4. だから、ついてくるように感じる
    feel(t) {
      const M = [760, 560, 96], CX = 440, CY = 1236;
      let out = drive(t + 20, { M, carX: CX, carY: CY, id: 'fl' });
      out += `<circle cx="${M[0]}" cy="${M[1]}" r="${M[2] + 34}" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="22 18" stroke-dashoffset="${-t * 40}" opacity="0.9"/>`;
      out += pop(badge('ついて くる みたい！', { fill: '#c99512', size: 56, pad: 40 }), t, cue(0) + 0.5, 520, 790);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f0ff', '#d6e4ff');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('おつきさまが', 74), { x: 540, y: 650, o: prog(t, 0.3, 0.3) });
    out += g(BIG('とても とおいから！', 100, '#e09a00'), { x: 540, y: 800, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'まどから かおや てを ださないでね', { size: 42, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 150, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
