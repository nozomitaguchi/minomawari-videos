// ショートの縦画面。本編の場面（1920×1080）を、カメラ（中心 cx と見えるはば w）で切りとって縦の画面に置き、
// 上に問い、下に短く区切ったテロップを出す。LAYOUT：a＝全面（場面の色が画面いっぱい）、b＝上下の帯（紺）
(() => {
  const S = window.SHORT, LAY = window.LAYOUT || 'a';
  const keep = TL.scenes.map(s => s.id);
  // TL の順に場面を作る：override にあれば それ（縦用に描いた場面）、なければ本編の場面
  const src = Object.fromEntries(SCENES.map(s => [s.id, s]));
  const ov = S.override || {};
  SCENES.splice(0, SCENES.length, ...keep.map(id => id === 'outro' ? { id, draw: S.outro } : ov[id] ? { id, draw: ov[id] } : src[id]));
  if (SCENES.map(s => s.id).join() !== keep.join()) throw new Error('scene order mismatch: ' + SCENES.map(s => s.id));

  const GEO = { a: { top: 0, h: 1920, fy: 930 }, b: { top: 470, h: 900, fy: 450 }, v: { top: 0, h: 1920 } }[LAY];
  const stage = document.getElementById('stage');
  stage.setAttribute('preserveAspectRatio', 'none');
  Object.assign(stage.style, { position: 'absolute', left: '0px', top: GEO.top + 'px', width: '1080px', height: GEO.h + 'px' });
  document.getElementById('cap').style.display = 'none';

  const tv = v => {
    if (typeof v === 'number') return v;
    const m = /^([ce])(\d+)([+-][\d.]+)?$/.exec(v); const k = +m[2], off = m[3] ? +m[3] : 0;
    return (m[1] === 'c' ? cue(k) : cueE(k)) + off;
  };
  function camera(id, t) {
    const ks = (S.cam[id] || [[0, 960, 1600]]).map(([at, cx, w, cy = 540]) => ({ at: tv(at), cx, w, cy }));
    let c = ks[0];
    for (let j = 1; j < ks.length; j++) {
      const k = eio(prog(t, ks[j].at, 0.9));
      if (k <= 0) break;
      c = { cx: lerp(c.cx, ks[j].cx, k), w: lerp(c.w, ks[j].w, k), cy: lerp(c.cy, ks[j].cy, k) };
    }
    return c;
  }
  // テロップ：「、」「。」で区切り、短いものはつなげて、声の長さを文字数で割りふる
  function chunks(s) {
    const cap = S.capMax || 13;
    // 長すぎる区切りは、まん中に近い助詞（と・を・が・は・に・で・も）のあとで2つに分ける（1文字だけ次の行に落ちるのをふせぐ）
    const hira = ch => /[\u3041-\u309f]/.test(ch);
    const split2 = p => {
      const q = p.replace(/[、。？！]$/, '');
      if (q.length <= cap + 1) return [p];
      let best = -1;
      for (let i = 3; i < q.length - 3; i++) if ('とをがはにでも'.includes(q[i]) && !(hira(q[i - 1]) && hira(q[i + 1])) && !'っゃゅょぁぃぅぇぉんらりるれろはもうわ'.includes(q[i + 1]) && (best < 0 || Math.abs(i + 1 - q.length / 2) < Math.abs(best + 1 - q.length / 2))) best = i;
      return best < 0 ? [p] : [p.slice(0, best + 1), p.slice(best + 1)];
    };
    const parts = s.replace(/\n/g, '').split(/(?<=[、。？！])(?![」』）])/).filter(x => x.trim()).flatMap(split2);
    const out = [];
    for (const p of parts) { if (out.length && (out[out.length - 1] + p).length <= cap) out[out.length - 1] += p; else out.push(p); }
    return out.map(x => x.replace(/[、。]$/, ''));
  }
  const capEl = document.getElementById('tel');
  const hl = s => (S.words || []).reduce((a, w) => a.split(w).join(`\u0001${w}\u0002`), s).replace(/\u0001/g, '<em>').replace(/\u0002/g, '</em>');
  function telop(i, t) {
    const L = TL.scenes[i].lines.find(l => l.who === 'N' && t >= l.start - 0.1 && t < l.end + 0.25);
    if (!L) { capEl.innerHTML = ''; return; }
    const cs = chunks(L.text), tot = cs.reduce((a, c) => a + c.length, 0), D = L.end - L.start;
    // 区切りの時刻：文字数でわりふった時刻を、声の息つぎ（L.pauses、行の頭からの秒）のいちばん近いところへ寄せる
    const bounds = []; let acc = 0, prev = 0;
    for (let j = 0; j < cs.length - 1; j++) {
      acc += cs[j].length; let b = D * acc / tot;
      const ps = (L.pauses || []).filter(p => p > prev + 0.3 && Math.abs(p - b) < 0.9);
      if (ps.length) b = ps.reduce((x, y) => Math.abs(y - b) < Math.abs(x - b) ? y : x);
      bounds.push(b); prev = b;
    }
    let k = 0;
    while (k < bounds.length && t - L.start >= bounds[k]) k++;
    const key = i + ':' + L.start + ':' + k;
    if (capEl.dataset.key !== key) { capEl.dataset.key = key; capEl.innerHTML = `<span>${hl(cs[k])}</span>`; capEl.dataset.t0 = t; }
    const a = clamp((t - +capEl.dataset.t0) / 0.12);
    capEl.firstChild.style.transform = `scale(${lerp(0.86, 1, back(a))})`;
  }
  const orig = window.show;
  window.show = (i, t) => {
    orig(i, t);
    const id = SCENES[i].id;
    if (LAY === 'v') {
      // 縦の画面用に描いた場面：そのまま 1080×1920。本編の場面がえ（1920×1080 の幕）は消して、全面で出し入れする
      stage.setAttribute('viewBox', '0 0 1080 1920');
      const D = sceneDur(i), last = SCENES.length - 1;
      const edge = i === 0 ? 1 - prog(t, D - 0.25, 0.25) : i === last ? prog(t, 0, 0.25) : Math.min(prog(t, 0, 0.25), 1 - prog(t, D - 0.25, 0.25));
      stage.innerHTML = DEFS + SCENES[i].draw(t) + (edge < 1 ? `<rect width="1080" height="1920" fill="#fff" opacity="${(1 - edge) * 0.85}"/>` : '');
      telop(i, t); return;
    }
    const c = camera(id, t), s = 1080 / c.w;
    stage.setAttribute('viewBox', `${c.cx - 540 / s} ${c.cy - GEO.fy / s} ${1080 / s} ${GEO.h / s}`);
    const bg = (S.bg && S.bg[id]) || C.paper;
    stage.insertAdjacentHTML('afterbegin', `<rect x="-4000" y="-6000" width="10000" height="14000" fill="${bg}"/>`);
    telop(i, t);
  };
})();
