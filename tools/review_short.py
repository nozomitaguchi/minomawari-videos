"""ショートの検品。書き出した動画（音と絵）を Gemini に見せて、
  - ナレーションの声と、字幕（テロップ）が同じことを言っているか
  - 画面の絵や文字（ラベル・バッジ・こたえ）が、そのとき話している内容と合っているか
  - 概要欄の説明が、ショートで話している・見せている内容と合っているか
を確かめる。結果は shorts/<名前>/short_review.md に書き、問題があれば終了コード1。
  python tools/review_short.py <名前> [<名前> ...]   （動画は shorts/<名前>/<名前>_short_v.mp4）
GEMINI_API_KEY（あれば GEMINI_LISTEN_KEY）が要る。GitHub Actions の「ショートの検品」から使う。"""
import base64, json, pathlib, re, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from review_audio import generate  # noqa: E402  （モデルの切りかえ・やり直しは耳レビューと同じ）
import os  # noqa: E402

PROMPT = """あなたは、親子で見る子ども向け YouTube ショート（縦型・60秒以内）の検品係です。
動画を、音も絵も、はじめから終わりまで実際に見て聞いてください。
下に、この動画の「字幕の台本」（何秒から何秒に、ナレーターが何と言うはずか）と「概要欄の説明」をつけます。

調べること：
1. 声と字幕：その時間に聞こえるナレーションが、字幕の台本と同じ言葉か。別の行が流れている、途中で切れている、余分な言葉が入っている、時間が大きくずれている（1秒以上）、などは問題。
2. 声と絵：その時間に画面に出ている絵や文字（ラベル・バッジ・吹き出し・「こたえ」）が、ナレーションの内容と合っているか。話していないことを示している、話していることと反対・ちがう物を指している、話している物が画面にない、などは問題。吹き出し（声なし）は子どもの感想なので、そのままでよい。
3. 概要欄：概要欄の説明に、このショートの声でも絵でも出てこない話（数字・理由・手順など）が書かれていないか。書かれていたら問題（本編へのリンクや出典の行は問題にしない）。

漢字とかなの違い、句読点、言い方の小さなゆれは問題にしません。
JSON だけを返してください：{"ok": true/false, "problems": [{"time": "秒（数字）", "kind": "声と字幕" | "声と絵" | "概要欄", "detail": "何がどうちがうか（日本語で短く）"}]}
問題がなければ problems は空にしてください。"""


def captions(name):
    tl = json.loads(re.sub(r'^window.TL = |;\s*$', '', (pathlib.Path("shorts") / name / "timeline.js").read_text()))
    rows, st = [], 0.0
    for sc in tl["scenes"]:
        for l in sc["lines"]:
            if l["who"] == "N":
                rows.append(f'{st + l["start"]:.1f}〜{st + l["end"]:.1f}秒 ナレーター：{l["text"]}')
            elif l["who"] in "SBK" and l["text"]:
                rows.append(f'{st + l["start"]:.1f}秒ごろ 吹き出し（声なし）：{l["text"]}')
        st += sc["dur"]
    rows.append(f"{st - tl['scenes'][-1]['dur']:.1f}秒から おわりの画面（こたえ・注意・本編の案内。声なし）")
    return "\n".join(rows)


def summary(name):
    text = (pathlib.Path("shorts") / name / "youtube-description.txt").read_text(encoding="utf-8-sig")
    body = text.split("【概要欄】", 1)[1]
    return body.split("▶", 1)[0].strip()


def review(key, name):
    mp4 = pathlib.Path("shorts") / name / f"{name}_short_v.mp4"
    parts = [{"text": PROMPT},
             {"text": "【字幕の台本】\n" + captions(name)},
             {"text": "【概要欄の説明】\n" + summary(name)},
             {"inline_data": {"mime_type": "video/mp4", "data": base64.b64encode(mp4.read_bytes()).decode()}}]
    payload = {"contents": [{"role": "user", "parts": parts}],
               "generationConfig": {"temperature": 0, "responseMimeType": "application/json", "maxOutputTokens": 8192}}
    response = generate(key, payload)
    out = "".join(p.get("text", "") for p in response["candidates"][0]["content"]["parts"])
    res = json.JSONDecoder().raw_decode(out[out.index("{"):])[0]
    probs = res.get("problems") or []
    lines = [f"# {name} ショートの検品（動画を Gemini に見せて、声・字幕・絵・概要欄を照合）", "",
             f"問題 {len(probs)}件。" + (" OK" if not probs else "")]
    lines += [f"- {p.get('time', '?')}秒［{p.get('kind', '')}］{p.get('detail', '')}" for p in probs]
    (pathlib.Path("shorts") / name / "short_review.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines) + "\n")
    return not probs


def main():
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GEMINI_LISTEN_KEY")
    if not key:
        raise SystemExit("GEMINI_API_KEY が未登録です。")
    bad = []
    for name in sys.argv[1:]:
        try:
            if not review(key, name): bad.append(name)
        except Exception as error:  # 1本の失敗で、ほかの検品を止めない
            print(f"{name}: 検品できませんでした（{error}）\n"); bad.append(name)
    print("問題あり：" + (" ".join(bad) if bad else "なし"))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
