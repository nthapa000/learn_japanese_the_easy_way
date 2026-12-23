"""Makes the Japanese clips, offline and free.

  pip install pyopenjtalk-plus numpy      (ffmpeg must be on the PATH)
  python tools/audio/make_ja.py           makes only what is missing
  python tools/audio/make_ja.py --check   lists readings, makes nothing
"""
import json, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
import pyopenjtalk as oj

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "content"))
import clips

# Windows terminals need this to print Japanese
sys.stdout.reconfigure(encoding="utf-8")
OUT = clips.ROOT / "content" / "audio" / "ja"
RATE = 24000
# voice: pitch change in half tones, size of the mouth (below 1 is a bigger speaker)
TONE = {"a": (-4.5, 0.95), "c": (-2, 1.0), "b": (-12.5, 0.80), "d": (-10, 0.84)}
# words the engine reads wrongly, or cannot read
FIX = {"Python": "パイソン", "Go": "ゴー", "React": "リアクト", "API": "エーピーアイ", "ABC": "エービーシー",
       "朝会": "あさかい", "何色": "なにいろ",
       "何曜日": "なんようび", "辛いの": "からいの", "十分ぐらい": "じゅっぷんぐらい", "黒い靴": "くろいくつ",
       "降ります": "ふります", "描く": "かく"}
# lines written out by hand: letters, a foreign word, a phone number
SAY = {"c_d10-3": "エムを おねがいします。しちゃくしても いいですか。", "c_d10-5": "ちょっと おおきいです。エスは ありますか。",
       "c_d15-4": "チケットゲートです。", "x1_49-2": "さんハチの、ヨン、イチ、ナナ、ニイです。",
       "x1_49-3": "さんハチの、ヨン、ナナ、イチ、ニイですね。", "x1_49-4": "いいえ、ヨン、イチ、ナナ、ニイです。"}
WA = ("こんにちは", "こんばんは", "それでは", "では", "は")
ROWS = {}
for vowel, row in {"あ": "かさたなはまやらわがざだばぱゃ", "い": "きしちにひみりぎじぢびぴ", "う": "くすつぬふむゆるぐずづぶぷゅ",
                   "え": "けせてねへめれげぜでべぺ", "お": "こそとのほもよろをごぞどぼぽょ"}.items():
    for c in row + vowel:
        ROWS[c] = vowel


def hira(s):
    return "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in s)


def norm(s):
    # one spelling, so こうえん and こーえん count as the same sound
    s, r, last = hira(re.sub(r"[^ぁ-んァ-ヶー]", "", s)), "", ""
    for c in s:
        long = c == "ー" or (c in "あいうえお" and last and (c == last or last + c in ("えい", "おう")))
        r += "ー" if long else c
        last = last if long else ROWS.get(c, "")
    return r.replace("を", "お").replace("ぢ", "じ").replace("づ", "ず")


def said(k):
    # particles as they sound: は is wa, へ is e
    k = re.sub(r"では(?=ありま| ありま)", "でわ", k)
    k = re.sub(r"^(こんにち|こんばん|それで|で)は$", r"\1わ", k)
    return re.sub(r"は(?= |$|[、。？?])", "わ", re.sub(r"へ(も?)(?= |$|[、。])", r"え\1", k))


def sound(njd):
    return norm("".join(f["pron"] for f in njd))


def parse(c):
    """Returns (features, ok). ok means the engine says exactly our kana."""
    if c["kind"] == "kana":
        k = "".join(chr(ord(x) + 96) if "ぁ" <= x <= "ゖ" else x for x in c["kana"])
        njd = oj.run_frontend(k)
        if k in ("ハ", "ヘ"):
            njd[0]["pron"] = k
        return njd, True
    # a line without its spaces reads best; words are single already
    txt, k = c["ja"].replace("〜", ""), c["kana"].replace("〜", "")
    if c["id"] in SAY:
        txt = k = SAY[c["id"]]
    word = c["kind"] == "word"
    for a in FIX:
        txt = txt.replace(a, FIX[a])
        if re.search("[A-Za-z]", a):
            k = k.replace(a, FIX[a])
    if not word or k in WA:
        k = said(k)
    want = norm(k)
    # はち in kana is easily taken for a particle, so send it in katakana
    k = k.replace("はち", "ハチ")
    for t in [txt, txt.replace("はち", "ハチ"), k.replace(" ", ""), k.replace(" ", "、")]:
        njd = oj.run_frontend(t)
        got = sound(njd)
        # key phrases have no spaces, so the particle は cannot be seen in them
        ok = got == want or (c["kind"] == "phrase" and got.replace("わ", "は") == want.replace("わ", "は"))
        if ok:
            break
    p = c.get("pitch", "").split(",")[0]
    if ok and word and p.isdigit():
        # say a single word as one phrase with the dictionary accent
        for i in range(len(njd)):
            njd[i]["chain_flag"] = -1 if i == 0 else 1
        njd[0]["acc"] = int(p)
    return njd, ok


def make(c):
    njd, ok = parse(c)
    tone, size = TONE[c["voice"]]
    slow = 0.88 if c["kind"] in ("word", "kana") else 0.95
    y, sr = oj.synthesize(oj.make_label(njd), speed=slow / size, half_tone=tone)
    y = np.asarray(y, dtype=np.float64)
    # trim silence, keep 60 ms on each side
    on = np.where(np.abs(y) > 0.015 * np.abs(y).max())[0]
    pad = int(0.06 * sr)
    y = y[max(0, on[0] - pad): on[-1] + pad]
    # same loudness everywhere, without clipping
    voiced = y[np.abs(y) > 0.05 * np.abs(y).max()]
    y = y / np.sqrt(np.mean(voiced ** 2)) * 0.14
    y = y * min(1, 0.9 / np.abs(y).max())
    f = OUT / f"{c['id']}.mp3"
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(int(sr * size)), "-ac", "1", "-i", "-",
           "-ar", str(RATE), "-b:a", "32k", "-map_metadata", "-1", str(f)]
    subprocess.run(cmd, input=(y * 32767).astype("<i2").tobytes(), check=True)
    return c["id"], {"text": c["ja"], "voice": c["voice"], "ms": round(1000 * len(y) / (sr * size))}


def main():
    todo = clips.course() + clips.extra()
    bad = [(c["id"], c["ja"], c["kana"], sound(parse(c)[0])) for c in todo if not parse(c)[1]]
    print(len(todo), "clips,", len(bad), "with a reading problem")
    for b in bad:
        print("  ", *b)
    if "--check" in sys.argv:
        return
    OUT.mkdir(parents=True, exist_ok=True)
    book = OUT.parent / "ja.json"
    done = json.loads(book.read_text("utf-8")) if book.exists() else {}
    miss = [c for c in todo if not (c["id"] in done and done[c["id"]]["text"] == c["ja"] and done[c["id"]]["voice"] == c["voice"] and (OUT / f"{c['id']}.mp3").exists())]
    with ProcessPoolExecutor() as pool:
        for i, row in pool.map(make, miss, chunksize=20):
            done[i] = row
    keep = {c["id"]: done[c["id"]] for c in todo}
    book.write_text(json.dumps(keep, ensure_ascii=False, indent=0), "utf-8")
    print("made", len(miss), "kept", len(keep) - len(miss))


if __name__ == "__main__":
    main()
