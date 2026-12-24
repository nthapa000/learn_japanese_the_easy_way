"""One list of everything that is spoken. Both sound tools read it."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PACK = ROOT / "content" / "pack" / "json"
MARK = re.compile(r"\{([^|{}]+)\|([^{}]+)\}")
CAST = json.loads((ROOT / "content" / "cast.json").read_text("utf-8"))
# two voices per gender, so two men in one scene do not sound the same
VOICES = {"f": ["a", "c"], "m": ["b", "d"]}


def load(name):
    return json.loads((PACK / f"{name}.json").read_text("utf-8"))


def plain(m):
    return MARK.sub(r"\1", m).replace(" ", "")


def kana(m):
    return MARK.sub(r"\2", m)


def pick(names):
    # give each speaker in a scene a voice of their own
    used, out = [], {}
    for n in names:
        free = [v for v in VOICES[CAST[n]] if v not in used]
        out[n] = free[0] if free else VOICES[CAST[n]][0]
        used.append(out[n])
    return out


def talk(group, sid):
    # one row per line of a scene or dialogue
    names = []
    for l in group["lines"]:
        if l["who"] not in names:
            names.append(l["who"])
    who = pick(names)
    rows = []
    for i in range(len(group["lines"])):
        l = group["lines"][i]
        rows.append({"id": f"{sid}-{i + 1}", "ja": l["ja"], "kana": kana(l["markup"]), "en": l["en"],
                     "voice": who[l["who"]], "sex": CAST[l["who"]], "kind": "line"})
    return rows


def course():
    """Words, sentences and lines. These also get Hindi."""
    out = []
    for v in load("vocab"):
        out.append({"id": v["id"], "ja": v["word"], "kana": v["kana"], "en": v["meaning"],
                    "voice": "a", "sex": "f", "kind": "word", "pitch": v["pitch"]})
    for s in load("sentences"):
        out.append({"id": s["id"], "ja": s["ja"], "kana": s["spaced_kana"], "en": s["en"],
                    "voice": "a", "sex": "f", "kind": "sentence"})
    for d in load("dialogues"):
        out += talk(d, d["id"])
    for c in load("mini_scenes") + load("conversations"):
        out += talk(c, c["id"])
        for i in range(len(c["phrases"])):
            p = c["phrases"][i]
            out.append({"id": f"{c['id']}-p{i + 1}", "ja": p["ja"], "kana": kana(p["markup"]), "en": p["en"],
                        "voice": "a", "sex": "f", "kind": "phrase"})
    return out


def extra():
    """Japanese only: kana sounds, scene questions, new words, listening papers."""
    out, seen = [], []
    for k in load("kana"):
        # the long bar has no sound of its own
        if k["char"] != "ー" and k["romaji"] not in seen:
            seen.append(k["romaji"])
            out.append({"id": f"k_{k['romaji']}", "ja": k["char"], "kana": k["char"], "voice": "a", "kind": "kana"})
    for c in load("mini_scenes") + load("conversations"):
        q = c["question"]
        out.append({"id": f"{c['id']}-q", "ja": q["ja"], "kana": kana(q["markup"]), "voice": "a", "kind": "question"})
        new = c.get("new_words", [])
        for i in range(len(new)):
            out.append({"id": f"{c['id']}-w{i + 1}", "ja": new[i]["ja"], "kana": new[i]["kana"], "voice": "a", "kind": "word"})
    # sound-alike words are also said by a second voice, so the ear cannot lean on one
    words = {v["id"]: v for v in load("vocab")}
    twins = json.loads((ROOT / "content" / "twins.json").read_text("utf-8"))["pairs"]
    for i in sorted({i for p in twins for i in p}):
        v = words[i]
        out.append({"id": f"{i}-b", "ja": v["word"], "kana": v["kana"], "en": v["meaning"], "voice": "b", "kind": "word", "pitch": v["pitch"]})
    for s in load("mock_exams")["sets"]:
        for q in s["questions"]:
            if q["paper"] != "Listening":
                continue
            def add(tail, t, v):
                out.append({"id": f"{q['id']}-{tail}", "ja": t["text"].replace(" ", ""), "kana": t["kana"], "voice": v, "kind": "exam"})
            if "setting" in q:
                add("s", q["setting"], "a")
            add("q", q["prompt"], "a")
            for i in range(len(q.get("script", []))):
                add(str(i + 1), q["script"][i], VOICES[CAST[q["script"][i]["who"]]][0])
            # in these two parts the options are heard, not read
            if q["type"] in ("picture_utterance", "dialogue_reply"):
                for i in range(len(q["options"])):
                    add(f"o{i + 1}", q["options"][i], "b")
    return out
