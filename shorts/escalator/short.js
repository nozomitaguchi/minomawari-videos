// ショート用：本編 escalator の場面のうち TL にあるものだけ残し、loop を短くし、outro を足す。
(() => {
  const keep = TL.scenes.map(s => s.id);
  // loop：モーターの行をはずした版（行は「チェーン」「大きな輪」「ぐるぐる！」の3つ）
  const loopDraw = function (t) {
    const xr = eio(prog(t, cue(0) - 0.3, 1.2));
    let out = escalator(t, { xray: xr, speed: 40, chain: prog(t, cue(0) + 1.0, 0.6) });
    out += topBadge();
    out += callout(900, 630, 760, 960 - 160, 'チェーン', prog(t, cue(0) + 1.6, 0.3) * (1 - prog(t, cue(1) + 0.2, 0.3)), { col: '#a8702c', size: 44 });
    const lk = prog(t, cue(1) + 0.2, 2.4);
    if (lk > 0) out += `<path d="${escLoopD}" fill="none" stroke="${C.ochre}" stroke-width="16" stroke-linejoin="round" opacity="0.55" pathLength="1" stroke-dasharray="${lk} 1" transform="translate(0 14)"/>`;
    out += pop(badge('おおきな わっか', { fill: C.ochre, size: 46 }), t, cue(1) + 1.6, 900, 900 - 360);
    out += kidShow('B', t, 1800, 850, { s: 0.5, start: cue(2) - 0.9, n: 0, side: 'left' });
    return out;
  };
  const outro = {
    id: 'outro',
    draw(t) {
      let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
      out += pop(badge('こたえ', { fill: C.accent, size: 56, pad: 44 }), t, 0.15, 960, 150);
      out += g(text(0, 0, 'ゆかの したを とおって', { size: 96, w: 900 }), { x: 960, y: 350, o: prog(t, 0.4, 0.35) });
      out += g(`<text x="0" y="0" font-size="110" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.redUi}">のりくちへ もどる！</text>`, { x: 960, y: 520, o: prog(t, 0.8, 0.35), s: lerp(0.9, 1, eo(prog(t, 0.8, 0.5))) });
      out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.5, 960, 760);
      out += kidShow('S', t, 230, 900, { s: 0.55, start: 0.3, n: 0, bubble: false, enter: 'pop', act: 'cheer' });
      out += kidShow('B', t, 1690, 900, { s: 0.55, start: 0.5, n: 1, bubble: false, enter: 'pop', act: 'cheer' });
      return out;
    },
  };
  for (let i = SCENES.length - 1; i >= 0; i--) if (!keep.includes(SCENES[i].id)) SCENES.splice(i, 1);
  SCENES.find(s => s.id === 'loop').draw = loopDraw;
  SCENES.push(outro);
  if (SCENES.map(s => s.id).join() !== keep.join()) throw new Error('scene order mismatch: ' + SCENES.map(s => s.id));
})();
