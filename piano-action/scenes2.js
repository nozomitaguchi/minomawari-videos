// みのまわり図鑑 動画「ピアノの けんばんを おすと、なかで なにが うごくの？」の場面
// 絵は cue(k)（その場面の k 番目の行が始まる秒）に合わせて動く。

// 1. つかみ：鍵盤を押すと音が出る。中には弦がならんでいる
const GP = 'M 360 700 L 360 150 Q 360 100 420 100 L 700 100 Q 880 100 950 270 Q 1010 410 1200 440 Q 1560 480 1560 600 L 1560 700 Z';
const gpTop = x => (x < 700 ? 100 : x < 950 ? lerp(100, 270, (x - 700) / 250) : x < 1200 ? lerp(270, 440, (x - 950) / 250) : lerp(440, 540, (x - 1200) / 360));
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${PN.panel}"/><rect y="860" width="1920" height="220" fill="#e6d6b8"/>`;
    const open = eio(prog(t, cue(1) - 0.2, 1.2));
    // ピアノの中（上から見たところ）
    out += `<path d="${GP}" fill="${PN.body}" stroke="${PN.body}" stroke-width="26" stroke-linejoin="round"/>`;
    out += `<path d="${GP}" fill="#e2c382"/>`;
    for (let x = 400, i = 0; x <= 1520; x += 20, i++) {
      const top = gpTop(x) + 46, k = prog(t, cue(1) + 0.3 + i * 0.03, 0.4);
      out += `<line x1="${x}" y1="672" x2="${x}" y2="${lerp(672, top, eo(k))}" stroke="${i % 2 ? '#9a7a2a' : '#b99a45'}" stroke-width="${x < 800 ? 5 : 3}"/>`;
    }
    out += `<rect x="372" y="640" width="1176" height="40" rx="8" fill="#7a5a3a"/>`;
    // ふた
    if (open < 1) out += `<g opacity="${1 - open}"><path d="${GP}" fill="${PN.body}"/><path d="M 420 640 L 420 180 Q 420 150 450 150 L 680 150" fill="none" stroke="#5a4c44" stroke-width="10" stroke-linecap="round"/></g>`;
    // 鍵盤と、押すゆび
    const tp = [cue(0) + 0.9, cue(0) + 2.6], ki = [10, 12];
    const down = {};
    let notes = '';
    tp.forEach((a, j) => {
      down[ki[j]] = Math.min(prog(t, a, 0.12), 1 - prog(t, a + 0.9, 0.2));
      for (let n = 0; n < 3; n++) {
        const k = prog(t, a + 0.15 + n * 0.18, 1.8);
        if (k > 0 && k < 1) notes += noteMark(430 + ki[j] * 57 + 60 + n * 70 + Math.sin(k * 5 + n) * 20, 640 - k * 300 - n * 30, 0.8 + n * 0.15, [C.redUi, C.blueUi, C.ochre][(n + j) % 3], Math.min(1, (1 - k) * 2.5));
      }
    });
    out += keysRow(360, 712, 1200, 120, 21, down);
    tp.forEach((a, j) => {
      const fo = win(t, a - 0.5, a + 1.3, 0.25), x = 360 + ki[j] * 57.14 + 28;
      if (fo > 0) out += `<g transform="translate(${x} ${786 + (1 - down[ki[j]]) * 30}) rotate(180)" opacity="${fo}">${fingerDown()}</g>`;
    });
    if (open < 0.5) out += notes;
    out += pop(badge('ポーン', { fill: C.redUi, size: 50, pad: 40 }), t, tp[0] + 0.15, 1240, 300, { end: cue(1) - 0.2 });
    out += pop(badge('げん', { fill: C.ochre, size: 50, pad: 40 }), t, cue(1) + 1.6, 620, 380);
    out += pop(badge('つよく はって ある', { fill: C.ink, size: 40 }), t, cue(1) + 2.6, 760, 480);
    out += kidShow('B', t, 180, 850, { s: 0.52, start: cue(1) + 3.2, n: 0 });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ピアノの <tspan fill="${C.blueUi}">けんばん</tspan>を おすと、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なかで <tspan fill="${C.redUi}">なにが</tspan> うごくの？</text>`, { x: 960, y: 610, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(keysRow(-200, -50, 400, 100, 7, { 3: 1 }), t, t0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'なにが うごくと 思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'ちいさな つめが、げんを はじく'], ['②', 'ゆみが、げんを こする'], ['③', 'ちいさな ハンマーが、げんを たたく']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.72)">${brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1690, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 210, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 上下の矢印
const arrowV = (x, y, len, up, col) => `<g transform="translate(${x} ${y}) scale(1 ${up ? -1 : 1})"><path d="M 0 0 L 0 ${len} M -22 ${len - 26} L 0 ${len} L 22 ${len - 26}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g>`;

// 3. 鍵盤は長い棒。手前を押すと奥が上がり、ハンマーをはね上げる
SCENES.push({
  id: 'lever',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${PN.panel}"/>` + topBadge();
    const presses = [[cue(1) + 0.5, cue(1) + 1.9], [cue(1) + 2.5, cueE(1) + 0.4]];
    const slowP = [[cue(2) + 1.0, cueE(2) + 0.5]], fastP = [[cue(3) + 0.6, cue(3) + 1.6], [cue(3) + 2.2, cue(3) + 3.4]];
    const st = t < cue(2) - 0.2 ? pianoSim(t, presses, { slow: 2.5 }) : t < cue(3) ? pianoSim(t, slowP, { slow: 7 }) : pianoSim(t, fastP);
    const po = lerp(0.16, 1, prog(t, cue(2) - 0.3, 0.6));
    const fo = Math.max(win(t, cue(1), cueE(1) + 0.9, 0.3), win(t, cue(2) + 0.4, cueE(2) + 1.0, 0.3), win(t, cue(3) + 0.2, cue(3) + 3.9, 0.3));
    out += mech(st, t, { po, finger: fo, hi: t < cue(2) - 0.3 ? 'key' : t > cue(2) + 1.0 && t < cue(3) ? 'ham' : null,
      labels: { key: prog(t, 0.5, 0.4), ham: prog(t, cue(2) + 0.6, 0.4), str: prog(t, cue(2) + 1.2, 0.4) } });
    // 奥まで続く長い棒
    const bO = win(t, cue(0) + 1.2, cue(1) - 0.1, 0.3);
    if (bO > 0) {
      const [x0, y0] = mechXY(-540, 172), [x1] = mechXY(640, 172);
      out += g(`<path d="M ${x0} ${y0 - 18} L ${x0} ${y0} L ${x1} ${y0} L ${x1} ${y0 - 18}" fill="none" stroke="${C.redUi}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
        g(badge('おくまで つづく ながい ぼう', { fill: C.redUi, size: 40 }), { x: (x0 + x1) / 2, y: y0 + 2 }), { o: bO });
    }
    // 手前が下がると、奥が上がる
    const aO = win(t, cue(1) + 0.3, cue(2) - 0.4, 0.3);
    if (aO > 0 && st.key > 0.05) {
      const [fx, fy] = mechXY(-330, 150), [rx, ry] = mechXY(640, 20);
      out += g(arrowV(fx, fy - 20, 90, false, C.blueUi) + g(badge('さがる', { fill: C.blueUi, size: 38 }), { x: fx + 130, y: fy + 30 }) +
        arrowV(rx + 60, ry + 20, 90, true, C.redUi) + g(badge('あがる', { fill: C.redUi, size: 38 }), { x: rx + 60, y: ry + 70 }), { o: aO * clamp(st.key * 3) });
    }
    out += pop(badge('したから はねあげる', { fill: C.redUi, size: 42 }), t, cue(2) + 3.6, 1000, 110, { end: cue(3) - 0.1 });
    out += pop(badge('アクション', { fill: C.accent, size: 64, pad: 54 }), t, cue(3) + 0.9, 1000, 110);
    return out;
  },
});

// 小さい絵：弦とハンマーの先
const miniStrike = (t, touch, vib) => vibString(-280, 280, -60, vib, t, { w: 8 }) +
  `<circle cx="-280" cy="-60" r="12" fill="${PN.rail}"/><circle cx="280" cy="-60" r="12" fill="${PN.rail}"/>` +
  `<g transform="translate(300 ${touch ? 37 : 110}) scale(1)">${hammerShape()}</g>`;

// 4. 打ったら、すぐはなれる
SCENES.push({
  id: 'escape',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${PN.panel}"/>` + topBadge();
    const presses = [[cue(0) + 0.5, cue(0) + 3.3], [cue(0) + 3.9, cueE(0) + 0.5]];
    const st = pianoSim(t, presses, { slow: 6 });
    const mo = lerp(1, 0.12, prog(t, cue(1) - 0.4, 0.5));
    out += g(mech(st, t, { finger: win(t, 0.2, cueE(0) + 1.0, 0.3), hi: 'ham', labels: { ham: 1, str: 1 } }), { o: mo });
    out += pop(badge('うったら すぐ はなれる', { fill: C.redUi, size: 46 }), t, cue(0) + 2.4, 1000, 110, { end: cue(1) - 0.3 });
    const cO = prog(t, cue(1) - 0.2, 0.5);
    if (cO > 0) {
      const mk = prog(t, cue(1) + 2.2, 0.3);
      let a = card(760, 400) + text(0, -140, 'あたった まま', { size: 50, w: 900 }) + miniStrike(t, true, 0) +
        text(0, 158, 'げんを おさえて しまう', { size: 42, w: 900, fill: C.redUi }) + g(cross(290, -150, 0.5), { o: mk });
      let b = card(760, 400) + text(0, -140, 'すぐ はなれる', { size: 50, w: 900 }) + miniStrike(t, false, 11) +
        text(0, 158, 'げんが ふるえる', { size: 42, w: 900, fill: C.accent }) + g(`<circle cx="290" cy="-150" r="34" fill="none" stroke="${C.green}" stroke-width="12"/>`, { o: mk });
      out += g(a, { x: 520, y: 370, o: cO, s: lerp(0.95, 1, eo(cO)) }) + g(b, { x: 1400, y: 370, o: prog(t, cue(1) + 0.6, 0.5) });
    }
    out += pop(badge('1700ねんごろ クリストフォリが かんがえた', { fill: C.ochre, size: 40 }), t, cue(2) + 0.4, 1060, 110);
    out += kidShow('K', t, 230, 900, { s: 0.6, start: cue(2) + 1.5, n: 0 });
    return out;
  },
});

// 5. 音を止めるのは、フェルトのダンパー
SCENES.push({
  id: 'damper',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${PN.panel}"/>` + topBadge();
    const presses = [[cue(0) + 0.4, cue(0) + 2.2], [cue(2) + 0.8, cue(3) + 1.3]];
    const st = pianoSim(t, presses, { slow: 1.6 });
    const hiD = t > cue(1) - 0.2;
    out += mech(st, t, { finger: Math.max(win(t, 0.1, cue(0) + 2.8, 0.3), win(t, cue(2) + 0.3, cue(3) + 2.0, 0.3)), hi: hiD ? 'damp' : null,
      labels: { damp: prog(t, cue(1) + 0.4, 0.4), str: 1, ham: 1 - prog(t, cue(1) - 0.3, 0.4) } });
    out += pop(text(0, 0, 'おとは どうやって とまる？', { size: 60, w: 900 }), t, cue(0) + 0.3, 960, 120, { end: cue(1) - 0.2 });
    out += pop(badge('フェルトで できて いる', { fill: C.ochre, size: 40 }), t, cue(1) + 2.6, 960, 120, { end: cue(2) - 0.1 });
    out += pop(badge('はなれる → げんが ふるえる', { fill: C.accent, size: 44 }), t, cue(2) + 1.4, 960, 120, { end: cue(3) + 1.1 });
    out += pop(badge('もどる → ふるえが とまる', { fill: C.redUi, size: 44 }), t, cue(3) + 1.6, 960, 120);
    return out;
  },
});

// 6. 糸電話も同じ：つまむと、ふるえが止まる
SCENES.push({
  id: 'pinch',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('いとでんわ', { fill: C.blueUi, size: 52, pad: 44 }), t, 0.3, 960, 180);
    const tp = cue(1) + 2.2, pk = eo(prog(t, tp, 0.4)), stop = prog(t, tp + 0.3, 0.3);
    const X0 = 520, Y0 = 600, X1 = 1400, Y1 = 640, PX = 960;
    const yAt = x => lerp(Y0, Y1, (x - X0) / (X1 - X0));
    // 糸（ふるえが 左から右へ つたわる）
    let d = '';
    for (let x = X0; x <= X1; x += 8) {
      const amp = 9 * (x > PX ? 1 - stop : 1 - stop * clamp((x - (PX - 120)) / 120)) * Math.min(1, (x - X0) / 60, (X1 - x) / 60);
      d += `${x === X0 ? 'M' : 'L'} ${x} ${yAt(x) + Math.sin(x * 0.07 - t * 22) * amp} `;
    }
    out += `<path d="${d}" fill="none" stroke="#c0564a" stroke-width="5" stroke-linecap="round"/>`;
    const cup = (x, y, dir) => `<g transform="translate(${x} ${y}) scale(${dir} 1)"><path d="M 0 -30 L -110 -56 L -110 56 L 0 30 Z" fill="#fff" stroke="${C.blueUi}" stroke-width="7" stroke-linejoin="round"/><path d="M -80 -49 L -80 49" stroke="${C.blueUi}" stroke-width="5" opacity="0.5"/></g>`;
    out += cup(X0, Y0, 1) + cup(X1, Y1, -1);
    out += kidShow('S', t, 300, 840, { s: 0.56, start: 0.2, n: 0, enter: 'pop' });
    out += kidShow('B', t, 1630, 840, { s: 0.56, start: 0.4, n: 1, bubble: false, enter: 'pop' });
    // 声のしるし
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.9 + i / 3) % 1;
      out += `<path d="M ${1480 + k * 50} ${Y1 - 30 - k * 24} q ${16 + k * 10} ${30 + k * 24} 0 ${60 + k * 48}" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round" opacity="${(1 - k) * (1 - stop)}"/>`;
    }
    out += pop(badge('きこえる', { fill: C.accent, size: 40 }), t, cue(0) + 2.4, 1500, 440, { end: tp + 0.3 });
    // つまむ ゆび
    if (pk > 0) {
      const py = yAt(PX), gap = lerp(60, 5, pk);
      out += `<g opacity="${prog(t, tp, 0.2)}"><g transform="translate(${PX} ${py - gap}) rotate(0)">${fingerDown()}</g><g transform="translate(${PX} ${py + gap}) rotate(180)"><rect x="-26" y="-150" width="52" height="150" rx="26" fill="${PN.skin}" stroke="${PN.skinD}" stroke-width="4"/></g></g>`;
    }
    out += pop(badge('ふるえが とまる', { fill: C.redUi, size: 42 }), t, tp + 0.8, 1180, 520);
    out += pop(badge('きこえない', { fill: C.ink, size: 40 }), t, tp + 1.6, 1500, 440);
    return out;
  },
});

// 7. 右のペダル：ダンパーが ぜんぶ 持ち上がる
SCENES.push({
  id: 'pedal',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${PN.panel}"/>` + topBadge();
    const pOn = cue(1) + 1.6, pOff = D - 1.5;
    const ped = Math.min(eo(prog(t, pOn, 0.3)), 1 - prog(t, pOff, 0.2));
    const hitT = cue(2) + 0.7, relT = cue(2) + 1.9;
    const vib = t < hitT ? 0 : Math.exp(-(Math.min(t, pOff) - hitT) * 0.12) * (t > pOff ? Math.exp(-(t - pOff) * 12) : 1);
    const lift = 44 * ped, struck = [2, 3];
    // 弦とダンパー（ななめから見たところ）
    let rail = `<rect x="400" y="${540 - lift}" width="1120" height="26" rx="10" fill="${PN.rail}"/>`;
    let strs = '', damps = '';
    for (let i = 0; i < 7; i++) {
      const x = 480 + i * 160, a = struck.includes(i) ? 8 * vib * Math.sin(t * 46 + i) : 0, env = struck.includes(i) ? 8 * vib : 0;
      if (env > 0.6) strs += `<path d="M ${x - 100} 470 Q ${x + env * 2} ${350 + env * 1.6} ${x + 100} 230 Q ${x - env * 2} ${350 - env * 1.6} ${x - 100} 470 Z" fill="${PN.str}" opacity="0.3"/>`;
      strs += `<path d="M ${x - 100} 470 Q ${x + a * 2} ${350 + a * 1.6} ${x + 100} 230" fill="none" stroke="${PN.str}" stroke-width="7" stroke-linecap="round"/>`;
      damps += `<line x1="${x}" y1="${340 - lift}" x2="${x}" y2="${544 - lift}" stroke="#8d8676" stroke-width="6"/>`;
      damps += `<g transform="translate(${x} ${346 - lift})"><rect x="-40" y="-46" width="80" height="28" rx="8" fill="${PN.dampTop}"/><rect x="-36" y="-20" width="72" height="20" rx="5" fill="${PN.felt}" stroke="${PN.feltD}" stroke-width="3"/></g>`;
    }
    out += strs + damps + rail;
    out += g(badge('げん', { fill: C.ochre, size: 36 }), { x: 300, y: 440, o: prog(t, 0.5, 0.4) });
    out += g(badge('ダンパー', { fill: C.ink, size: 36 }), { x: 300, y: 310, o: prog(t, 0.8, 0.4) });
    // ペダル
    const pk = prog(t, cue(0) + 0.6, 0.5);
    out += `<line x1="1180" y1="${564 - lift}" x2="1180" y2="${700 - lift}" stroke="#8d8676" stroke-width="10" opacity="${pk}"/>`;
    let pd = `<rect x="860" y="650" width="400" height="56" rx="14" fill="${PN.body}"/>`;
    [940, 1060, 1180].forEach((x, i) => { const dn = i === 2 ? ped * 16 : 0; pd += `<rect x="${x - 30}" y="${676 + dn}" width="60" height="${116 - dn * 0.4}" rx="28" fill="${PN.gold}" stroke="#a8842a" stroke-width="5"/>`; });
    out += g(pd, { o: pk });
    out += pop(badge('ペダル', { fill: C.ochre, size: 46 }), t, cue(0) + 1.4, 700, 700);
    out += pop(badge('みぎ', { fill: C.redUi, size: 40 }), t, cue(1) + 0.3, 1380, 740);
    // くつ
    const so = win(t, pOn - 0.6, pOff + 0.8, 0.3);
    if (so > 0) out += g(`<path d="M -44 -64 Q -44 -100 0 -100 Q 44 -100 44 -64 L 50 130 L -50 130 Z" fill="#d85a4a" stroke="#a8402f" stroke-width="5" stroke-linejoin="round"/><path d="M -30 -50 L 30 -50 M -30 -24 L 30 -24" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`, { x: 1180, y: 752 - (1 - ped) * 30 + ped * 10, o: so, s: 0.72 });
    out += pop(badge('ぜんぶ いっしょに もちあがる', { fill: C.redUi, size: 46 }), t, pOn + 0.5, 1040, 130, { end: cue(2) - 0.1 });
    // 鍵盤をひいて、指をはなす
    const kO = prog(t, cue(2) - 0.2, 0.4);
    if (kO > 0) {
      const dn = Math.min(prog(t, hitT - 0.12, 0.12), 1 - prog(t, relT, 0.15));
      let k = keysRow(-150, -60, 300, 130, 5, { 2: dn });
      const fy = lerp(-120, 0, dn) - eo(prog(t, relT + 0.1, 0.5)) * 90;
      k += `<g transform="translate(0 ${fy + 30})" opacity="${1 - prog(t, relT + 0.5, 0.4)}">${fingerDown()}</g>`;
      out += g(k, { x: 250, y: 690, o: kO });
      out += pop(badge('ゆびを はなしても', { fill: C.blueUi, size: 40 }), t, relT + 0.3, 260, 800);
    }
    if (vib > 0.05) for (let n = 0; n < 3; n++) {
      const k = ((t - hitT) * 0.45 + n / 3) % 1;
      out += noteMark(760 + n * 110 + Math.sin(k * 6 + n) * 16, 210 - k * 100, 0.7, [C.redUi, C.blueUi, C.accent][n], Math.min(1, (1 - k) * 2, k * 6) * clamp(vib * 3));
    }
    out += pop(badge('おとが のこる', { fill: C.accent, size: 50, pad: 40 }), t, relT + 1.2, 1380, 130, { end: pOff + 0.2 });
    return out;
  },
});

// 8. 途中までもどったら、また打てる
SCENES.push({
  id: 'repeat',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${PN.panel}"/>` + topBadge();
    const fast = t > cue(2) + 1.2 && t < cueE(2) + 1.0;
    const t0 = cue(0) + 0.5, per = fast ? 1 / 15 : 1.5;
    let st = { key: 0, ham: 0, damp: 0, vib: 0, hit: 0 };
    if (t > t0) {
      const first = t - t0 < 0.5, e = eio(prog(t, t0, 0.5));
      const u = first ? 0 : ((t - t0 - 0.5) / per) % 1;
      const key = first ? 0.75 * e : u < 0.3 ? lerp(0.75, 1, u / 0.3) : u < 0.6 ? 1 : lerp(1, 0.75, (u - 0.6) / 0.4);
      const ham = first ? 0.7 * key : u < 0.3 ? 0.7 * key : u < 0.4 ? lerp(0.7, 1, (u - 0.3) / 0.1) : u < 0.6 ? lerp(1, 0.7, eo((u - 0.4) / 0.2)) : 0.7 * key;
      const end = 1 - prog(t, cueE(2) + 1.0, 0.2);
      st = { key: key * end, ham: ham * end, damp: key * end, vib: first ? 0 : 0.75 * end, hit: !first && !fast && u > 0.4 && u < 0.6 ? 1 - (u - 0.4) / 0.2 : fast ? 0.6 : 0 };
    }
    out += mech(st, t, { finger: prog(t, 0.2, 0.3), hi: 'ham', labels: { ham: 1 - prog(t, cue(2), 0.3) } });
    // とちゅうの高さ
    const [lx, ly] = mechXY(-120, -205);
    out += g(`<line x1="${lx}" y1="${ly}" x2="${lx + 330}" y2="${ly}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="16 12"/>` + g(badge('とちゅう', { fill: C.blueUi, size: 36 }), { x: lx - 90, y: ly }), { o: win(t, cue(0) + 2.4, cue(2) - 0.2, 0.3) });
    out += pop(badge('とちゅうから また うてる', { fill: C.redUi, size: 46 }), t, cue(0) + 4.2, 1000, 110, { end: cue(1) - 0.1 });
    out += pop(badge('1821ねん フランスの エラールが はつめい', { fill: C.ochre, size: 40 }), t, cue(1) + 0.4, 1040, 110, { end: cue(2) - 0.1 });
    // 1秒間に 15回
    const cO = prog(t, cue(2) + 0.3, 0.4);
    if (cO > 0) {
      let c = card(1000, 150) + text(-460, -34, '1びょうに', { size: 42, w: 900, anchor: 'start' }) + text(460, -34, 'さいこう 15かい ほど', { size: 42, w: 900, anchor: 'end', fill: C.redUi });
      const n = fast ? Math.min(15, Math.floor(((t - cue(2) - 1.2) % 1.6) * 15) + 1) : t >= cueE(2) + 1.0 ? 15 : 0;
      for (let i = 0; i < 15; i++) c += `<circle cx="${-434 + i * 62}" cy="30" r="19" fill="${i < n ? C.redUi : '#e6dcc8'}"/>`;
      out += g(c, { x: 1160, y: 92, o: cO });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.redUi}"/>` + text(-530, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(-440, 2, 'ちいさな ハンマーが、げんを たたく', { size: 54, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['うったら すぐ はなれる', C.redUi], ['ダンパーが おとを とめる', C.blueUi], ['ペダルで おとが のこる', C.accent]], t, 960, 660, { start: 2.4, step: 0.8 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [`<rect x="-62" y="-44" width="124" height="88" rx="14" fill="${C.blueUi}"/><path d="M -16 -24 L 26 0 L -16 24 Z" fill="#fff"/>`, 'えんそうの えいぞうで、きょくの さいごを みる', C.ink],
        [`<circle r="48" fill="${C.ochre}"/>` + text(0, 3, '？', { size: 60, w: 900, fill: '#fff' }), 'てが はなれる とき？ みぎあしが あがる とき？', C.ink],
        [`<circle r="48" fill="${C.accent}"/>` + text(0, 3, '♪', { size: 60, w: 900, fill: '#fff' }), 'ひびきが きえるのは どっち？ よそうして きく', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'ピアノの ふたで、ゆびを はさまないように', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(100, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1) + (i === 0 ? 0.6 : 0), 220, 340 + i * 128);
      });
      b += pop(chameleon(NOW.t, { holdLens: true }), t, cue(1) + 0.8, 1590, 790, { s: 0.8 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「ピアノ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR), 372, face(kR));
    out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
    return out;
  },
});

// ---------- 描く ----------
const svg = document.getElementById('stage');
const capEl = document.querySelector('#cap span');
function sceneDur(i) { return window.TL ? TL.scenes[i].dur : 10; }
function show(i, t) {
  const sc = SCENES[i];
  const D = sceneDur(i);
  NOW = { i, t };
  const edge = i === 0 ? 1 - prog(t, D - 0.3, 0.3) : i === SCENES.length - 1 ? prog(t, 0, 0.3) : Math.min(prog(t, 0, 0.3), 1 - prog(t, D - 0.3, 0.3));
  svg.innerHTML = DEFS + sc.draw(t) + (edge < 1 ? `<rect width="1920" height="1080" fill="${C.paper}" opacity="${1 - edge}"/>` : '');
  const L = SL().find(l => l.who === 'N' && l.text && t >= l.start - 0.15 && t < l.end + 0.35);
  capEl.textContent = L ? L.text : '';
  capEl.className = sc.night ? 'night' : '';
  capEl.style.opacity = L ? String(win(t, L.start - 0.15, L.end + 0.35, 0.15)) : '0';
}
window.sceneDur = sceneDur;
window.SCENES = SCENES;
window.show = show;
window.TOTAL = SCENES.reduce((a, s, i) => a + sceneDur(i), 0);
