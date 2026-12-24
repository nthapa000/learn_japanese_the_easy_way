"""Makes the Hindi for the whole course, once.

  python tools/sarvam/make_hindi.py --count     shows size and cost, calls nothing
  python tools/sarvam/make_hindi.py --limit 20  a small trial
  python tools/sarvam/make_hindi.py             everything that is still missing

Text goes to content/hindi.json, sound to content/audio/hi. It is safe to stop
and start again: finished lines are kept. To correct a line, put its id and your
Hindi in content/hindi_fixes.json and run this again. Only that clip is remade.
"""
import argparse, json, re, sys

from common import ROOT, client, to_hindi, to_sound

sys.path.insert(0, str(ROOT / "tools" / "content"))
import clips

BOOK, FIXES = ROOT / "content" / "hindi.json", ROOT / "content" / "hindi_fixes.json"
SOUND = ROOT / "content" / "audio" / "hi"
# rupees per 1,000 characters, Sarvam pay as you go, checked 24 December 2026
RATE = {"text": 2.0, "sound": 2.0}


def read(f):
    return json.loads(f.read_text("utf-8")) if f.exists() else {}


def casual(r):
    # polite Japanese ends in desu or masu. Anything else in a scene is friendly talk
    return r["kind"] == "line" and not re.search(r"(です|ます|ません|ました|ましょう|ください|ございます|でした|でしょう)", r["ja"])


def spoken(t):
    """A note in brackets is for reading. The voice does not say it."""
    return " ".join(re.sub(r"\([^()]*\)", " ", t).split()).replace(" ;", ";").replace(" ?", "?")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--count", action="store_true")
    a.add_argument("--limit", type=int, default=0)
    a.add_argument("--no-sound", action="store_true")
    a = a.parse_args()
    rows, book, fix = clips.course(), read(BOOK), read(FIXES)
    # a changed English line, or a new correction, is done again
    todo = []
    for r in rows:
        b = book.get(r["id"])
        old = not b or b["en"] != r["en"] or (r["id"] in fix and fix[r["id"]] != b["hi"])
        mute = not a.no_sound and not (SOUND / f"{r['id']}.mp3").exists()
        if old or mute:
            todo.append((r, old))
    todo = todo[: a.limit] if a.limit else todo
    # the same English said the same way is translated once
    n = sum(len(k[0]) for k in {(r["en"], r["sex"], casual(r)) for r, old in todo if old})
    m = 0 if a.no_sound else sum(len(r["en"]) for r, old in todo)
    print(f"{len(rows)} lines in the course, {len(todo)} to do, about {n:,} letters to translate and {m:,} to speak")
    print(f"Cost: about Rs {n / 1000 * RATE['text'] + m / 1000 * RATE['sound']:.0f} at the prices of 24 December 2026")
    if a.count or not todo:
        return
    c, same = client(), {}
    for i in range(len(todo)):
        r, old = todo[i]
        if old:
            k = (r["en"], r["sex"], casual(r))
            hi = fix.get(r["id"]) or same.get(k) or to_hindi(c, r["en"], r["sex"], casual(r))
            same[k] = hi
            book[r["id"]] = {"ja": r["ja"], "en": r["en"], "hi": hi, "by": "hand" if r["id"] in fix else "sarvam"}
        if not a.no_sound:
            to_sound(c, spoken(book[r["id"]]["hi"]), r["sex"], SOUND / f"{r['id']}.mp3")
        # save after every line, so nothing is paid for twice
        BOOK.write_text(json.dumps(book, ensure_ascii=False, indent=1), "utf-8")
        if (i + 1) % 25 == 0 or i + 1 == len(todo):
            print(f"{i + 1} of {len(todo)}  {r['en']}  ->  {book[r['id']]['hi']}")


if __name__ == "__main__":
    main()
