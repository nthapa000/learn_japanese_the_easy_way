"""The first working call: one course line from English to Hindi, in text and sound."""
from common import ROOT, client, to_hindi, to_sound

ja, en = "この駅はどこですか。", "Where is this station?"
c = client()
hi = to_hindi(c, en, "f")
out = ROOT / "tools" / "sarvam" / "out" / "first.mp3"
to_sound(c, hi, "f", out)
print("Japanese:", ja)
print("English: ", en)
print("Hindi:   ", hi)
print("Sound:   ", out.relative_to(ROOT))
