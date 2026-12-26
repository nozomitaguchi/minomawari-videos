"""ナレーションの耳レビューと切れ目直しを、Gemini を使わずにクラウドの音声認識（SenseVoice, sherpa-onnx）でやる。
  python review_local.py <repo> <slug> [--fix]
1) --fix のとき：lines をチャンクに分け、チャンクごとに文字起こしして、台本の行にいちばん合う分け方（順番どおり）で行を組み直す。
2) 1行ずつ文字起こしして、台本と読みをくらべる。結果を <slug>/audio_review.md に書く。"""
import sys, os, re, json, pathlib, shutil
import numpy as np
import sherpa_onnx, pykakasi
from rapidfuzz.distance import Levenshtein as Lv

D = os.environ.get("SENSEVOICE_DIR", "/home/user/asr/dl/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17")  # k2-fsa/sherpa-onnx の GitHub リリース asr-models から取る
rec = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=D + "/model.int8.onnx", tokens=D + "/tokens.txt", language="ja", use_itn=True, num_threads=2)
kks = pykakasi.kakasi()
KD = "〇一二三四五六七八九"

def num2kanji(m):
    s = m.group(0)
    if "." in s:
        a, b = s.split("."); return num2kanji(re.match(r"\d+", a)) + "てん" + "".join(KD[int(c)] for c in b)
    n = int(s)
    if n == 0: return "ゼロ"
    out = ""
    for unit, name in ((10000, "万"), (1000, "千"), (100, "百"), (10, "十")):
        q, n = divmod(n, unit)
        if q: out += (num2kanji(re.match(r"\d+", str(q))) if unit == 10000 else ("" if q == 1 else KD[q])) + name
    return out + (KD[n] if n else "")

def kana(text):
    text = re.sub(r"\d+(\.\d+)?", num2kanji, text)
    s = "".join(i["hira"] for i in kks.convert(text))
    s = re.sub(r"[ァ-ヶ]", lambda m: chr(ord(m.group(0)) - 96), s)
    s = re.sub(r"[^ぁ-ゖー]", "", s)
    s = s.replace("ー", "").replace("っ", "").replace("を", "お").replace("づ", "ず").replace("ぢ", "じ")
    s = re.sub(r"([おこそとのほもよろごぞどぼぽょ])う", r"\1お", s)   # おう→おお
    s = re.sub(r"([えけせてねへめれげぜでべぺ])い", r"\1え", s)       # えい→ええ
    return s

def hear(a, sr):
    st = rec.create_stream(); st.accept_waveform(sr, a); rec.decode_stream(st)
    return st.result.text

def main():
    repo, slug = sys.argv[1], sys.argv[2]; fix = "--fix" in sys.argv
    os.chdir(repo); sys.path.insert(0, "tools")
    import realign
    texts = realign.texts_of(slug); L = len(texts); tk = [kana(t) for t in texts]
    root = pathlib.Path(slug)
    if fix:
        audio, sr, chunks = realign.stream_of([slug])
        heard = [kana(hear(audio[max(0, s - int(sr * .05)): e + int(sr * .05)], sr)) for s, e, _, _ in chunks]
        C = len(chunks); INF = 10 ** 9; SPAN = 14
        dp = np.full((C + 1, L + 1), INF, dtype=np.int64); bk = np.zeros((C + 1, L + 1), int); dp[0][0] = 0
        for l in range(1, L + 1):
            for k in range(l, C + 1):
                for j in range(max(l - 1, k - SPAN), k):
                    if dp[j][l - 1] >= INF: continue
                    c = dp[j][l - 1] + Lv.distance("".join(heard[j:k]), tk[l - 1])
                    if c < dp[k][l]: dp[k][l] = c; bk[k][l] = j
        assign = [0] * C; k = C
        for l in range(L, 0, -1):
            j = bk[k][l]
            for x in range(j, k): assign[x] = l - 1
            k = j
        old = [c[3] for c in chunks]
        moved = sum(1 for a, o in zip(assign, old) if a != o)
        print(f"{slug}: チャンク {C}個、行 {L}。行を移すチャンク {moved}個")
        if moved:
            realign.realign(None, [slug], predict=lambda script, cs: assign)
    bad, lines = [], [f"# {slug} ナレーションの耳レビュー（クラウドの音声認識 SenseVoice）", ""]
    for i, t in enumerate(texts):
        a, sr = realign.load(root / "lines" / f"N_{i:02d}.wav")
        h = hear(a, sr); hk = kana(h); d = Lv.distance(hk, tk[i]); n = max(1, len(tk[i]))
        ops = Lv.editops(hk, tk[i])
        # はじめ・終わりに、まとまった余分（delete）や欠け（insert）があるか。読みの小さなちがい（replace）は数えない
        def run(seq, at_src, at_dst):
            k = 0
            for op in seq:
                if op.tag == "replace": break
                if op.tag == "delete" and op.src_pos == at_src(k): k += 1
                elif op.tag == "insert" and op.dest_pos == at_dst(k): k += 1
                else: break
            return k
        dels = [o for o in ops if o.tag == "delete"]; ins = [o for o in ops if o.tag == "insert"]
        h0 = max(run(dels, lambda k: k, lambda k: -1), run(ins, lambda k: -1, lambda k: k))
        h1 = max(run(dels[::-1], lambda k: len(hk) - 1 - k, lambda k: -1), run(ins[::-1], lambda k: -1, lambda k: len(tk[i]) - 1 - k))
        edge = ""
        if h0 >= 3: edge = "はじめに余分か欠けがある"
        if h1 >= 3: edge = (edge + "・" if edge else "") + "終わりに余分か欠けがある"
        ratio = d / n
        if ratio > 0.22 or edge or abs(len(hk) - len(tk[i])) >= max(4, n * 0.2):
            bad.append(i)
            lines.append(f"- 行 {i}: **{edge or '読みがちがって聞こえる'}**（ちがい {d}/{n}字）\n  - 台本: {t}\n  - 聞こえた: {h}")
    lines.insert(2, f"{L}行のうち、問題 {len(bad)}行。" + ("" if bad else " OK"))
    (root / "audio_review.md").write_text("\n".join(lines) + "\n")
    print("\n".join(lines[2:]))

main()
