"""Checks the content before it is used. Needs only Python.

  python tools/content/check.py            course, exams, Japanese sound
  python tools/content/check.py --hindi    also the Hindi text and sound
"""
import json, re, sys

import clips
from clips import ROOT, load

sys.stdout.reconfigure(encoding="utf-8")
bad = []


def need(ok, *what):
    if not ok:
        bad.append(" ".join(map(str, what)))


COUNT = {"units": 36, "lessons": 273, "kana": 225, "vocab": 744, "kanji": 103, "grammar": 102, "sentences": 190,
         "dialogues": 24, "conversations": 43, "mini_scenes": 8, "conjugations": 194, "counters": 18, "exercise_types": 20}
for n in COUNT:
    need(len(load(n)) == COUNT[n], n, "has", len(load(n)), "rows, expected", COUNT[n])
words, points = {v["id"] for v in load("vocab")}, {g["id"] for g in load("grammar")}
for u in load("units"):
    need(set(u["vocab_ids"]) <= words and set(u["grammar_ids"]) <= points, "unit", u["unit"], "points to a missing id")
for c in load("mini_scenes") + load("conversations"):
    need(c["learner_role"] in [l["who"] for l in c["lines"]], c["id"], "learner has no line")
    need(len(c["question"]["options"]) == 3, c["id"], "needs three options")
    need(all(l["who"] in clips.CAST for l in c["lines"]), c["id"], "speaker missing in cast.json")
    need(all(not re.search("[一-龥]", l["kana"]) for l in c["lines"]), c["id"], "kanji in a kana field")
# exam sets must match the blueprint, part by part
parts = {p[0]: p[1] for x in load("mock_exam_blueprint")["papers"] for p in x["parts"]}
for s in load("mock_exams")["sets"]:
    for p in parts:
        got = sum(q["part"] == p for q in s["questions"])
        need(got == parts[p], s["id"], p, "has", got, "expected", parts[p])
    for q in s["questions"]:
        o = [x["text"] for x in q.get("options", q.get("chunks", []))]
        need(len(set(o)) == len(o) and len(o) in (3, 4), q["id"], "options repeat or are missing")
        need(q["why"], q["id"], "has no reason")
# words and grammar: 38 a set, each marked so that the app can draw it
for s in load("mock_exams")["sets"]:
    mine = [q for q in s["questions"] if q["paper"] == "Vocabulary" or q["type"] in ("particle_slot", "find_the_star")]
    need(len(mine) == 38, s["id"], "has", len(mine), "words and grammar questions, expected 38")
    for q in mine:
        m = q.get("prompt", {}).get("markup", "")
        if q["part"] in ("Kanji reading", "Orthography"):
            marked = re.findall(r"\[([^\[\] ]+)\]", m)
            need(len(marked) == 1, q["id"], "needs one marked word")
            need(q["part"] != "Kanji reading" or "{" not in "".join(marked), q["id"], "gives the reading away")
        if q["part"] in ("Contextually-defined expressions", "Sentential grammar 1 (form)"):
            need(m.count("(   )") == 1, q["id"], "needs one blank")
        if q["part"] == "Text grammar":
            need(q["passage"]["markup"].count(f"({q['gap']})") == 1, q["id"], "has no gap in its text")
        if q["type"] == "find_the_star":
            need(sorted(q["order"]) == [0, 1, 2, 3], q["id"], "order is not the four pieces")
            need(q["order"][q["star_position"] - 1] == q["answer_chunk"], q["id"], "star and answer disagree")
    # one reason for each gap, or the first answer tells the other three
    why = [q["why"] for q in mine if q["part"] == "Text grammar"]
    need(len(set(why)) == len(why), s["id"], "text grammar shares a reason")
    # Japanese quoted in a reason is the right answer's, or the reason explains a wrong one
    for q in mine:
        if q["part"] == "Text grammar":
            right = q["options"][q["answer_index"]]["text"]
            for ja in re.findall(r"[ぁ-ヿ一-龥]+(?: [ぁ-ヿ一-龥]+)*", q["why"]):
                need(ja in right, q["id"], "reason quotes", ja, "but the answer is", right)
for x in json.loads((ROOT / "content" / "hindi_bridge.json").read_text("utf-8"))["items"]:
    need(x["grammar_id"] in points, "hindi_bridge", x["grammar_id"])


said = {f"{c['id']}-{i + 1}" for n in ("mini_scenes", "dialogues") for c in load(n) for i in range(len(c["lines"]))}
for p in json.loads((ROOT / "content" / "fair.json").read_text("utf-8"))["pairs"]:
    need(set(p) <= said, "fair", p, "names a missing line")


def sound(folder, want):
    # every line has a clip, and the clip is not empty
    d = ROOT / "content" / "audio" / folder
    for i in want:
        f = d / f"{i}.mp3"
        need(f.exists() and f.stat().st_size > 500, folder, "clip missing or empty:", i)


todo = clips.course() + clips.extra()
need(len({c["id"] for c in todo}) == len(todo), "two clips share an id")
book = json.loads((ROOT / "content" / "audio" / "ja.json").read_text("utf-8"))
sound("ja", [c["id"] for c in todo])
for c in todo:
    need(book.get(c["id"], {}).get("text") == c["ja"], "clip is older than its text:", c["id"])
if "--hindi" in sys.argv:
    f = ROOT / "content" / "hindi.json"
    hi = json.loads(f.read_text("utf-8")) if f.exists() else {}
    for c in clips.course():
        need(re.search("[\u0900-\u097f]", hi.get(c["id"], {}).get("hi", "")), "no Hindi text:", c["id"])
    sound("hi", [c["id"] for c in clips.course()])
print(len(bad), "problems")
for b in bad[:20]:
    print("  ", b)
sys.exit(1 if bad else 0)
