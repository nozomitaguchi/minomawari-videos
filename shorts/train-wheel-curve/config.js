// 電車のカーブ ショートの設定：カメラ・強調することば・こたえの場面
window.SHORT = {
  words: ['外がわ', '内がわ', '車輪', '太いところ', '細いところ', '細く', '1本のじく', '同じだけ', '長く', 'カーブ', 'ハンドル'],
  capMax: 12,
  bg: { hook: TR.grass },
  // [いつ, 中心x, 見えるはば, 中心y]  いつ：秒 / 'c1+0.5'＝1番目の行の始まり+0.5秒 / 'e1'＝終わり
  cam: {
    hook: [[0, 700, 1250, 520], ['c3', 1150, 1250, 520]],
    curve: [[0, 600, 1300], ['c2', 950, 1900]],
    axle: [[0, 900, 1500, 560]],
    cone: [[0, 960, 1550, 600]],
    shift: [[0, 960, 1750, 600]],
    roll: [[0, 800, 1500], ['c1-0.3', 1000, 1900]],
    outro: [[0, 960, 1500]],
  },
  outro(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 60, pad: 46 }), t, 0.15, 960, 230);
    out += g(text(0, 0, 'しゃりんが', { size: 110, w: 900 }), { x: 960, y: 420, o: prog(t, 0.35, 0.3) });
    out += g(`<text x="0" y="0" font-size="150" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${TR.out || C.redUi}">ななめ だから！</text>`, { x: 960, y: 600, o: prog(t, 0.7, 0.3), s: lerp(0.85, 1, back(prog(t, 0.7, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 52, pad: 42 }), t, 1.4, 960, 820);
    return out;
  },
};
