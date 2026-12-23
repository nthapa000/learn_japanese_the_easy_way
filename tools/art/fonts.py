"""Cuts the three open fonts down to the characters the course uses.

  pip install fonttools brotli
  npm pack @expo-google-fonts/klee-one @expo-google-fonts/noto-sans-jp @expo-google-fonts/noto-sans-devanagari
  unpack them, then: python tools/art/fonts.py FOLDER

Run it again when new text brings new characters.
"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "app" / "public" / "fonts"
SRC = Path(sys.argv[1])
text = "".join(f.read_text("utf-8") for f in (ROOT / "content").rglob("*.json"))
used = {c for c in text if not "\u0900" <= c <= "\u097f"}
# all kana, both widths of basic signs, plain Latin
used |= {chr(i) for i in list(range(0x20, 0x7F)) + list(range(0x3000, 0x3100)) + list(range(0xFF01, 0xFF5F))}
used |= set("’‘“”…・ー→←↑↓○×●■□★☆✓₹")
OUT.mkdir(parents=True, exist_ok=True)
(OUT / "chars.txt").write_text("".join(sorted(used - {"\n", "\t"})), "utf-8")
JOBS = {"KleeOne_600SemiBold": "klee-600", "KleeOne_400Regular": "klee-400", "NotoSansJP_400Regular": "noto-jp-400", "NotoSansJP_700Bold": "noto-jp-700",
        "NotoSansDevanagari_400Regular": "noto-hi-400", "NotoSansDevanagari_700Bold": "noto-hi-700"}
for n in JOBS:
    f = next(SRC.rglob(n + ".ttf"))
    # Hindi keeps every letter shape, or joined letters break
    what = "--unicodes=U+0900-097F,U+200C,U+200D,U+25CC,U+0020-007E,U+0964,U+0965,U+20B9" if "Devanagari" in n else f"--text-file={OUT / 'chars.txt'}"
    subprocess.run([sys.executable, "-m", "fontTools.subset", str(f), what, "--flavor=woff2", "--layout-features=*", f"--output-file={OUT / JOBS[n]}.woff2"], check=True)
FACE = [("Klee One", 400, "klee-400"), ("Klee One", 600, "klee-600"), ("Noto Sans JP", 400, "noto-jp-400"), ("Noto Sans JP", 700, "noto-jp-700"),
        ("Noto Sans Devanagari", 400, "noto-hi-400"), ("Noto Sans Devanagari", 700, "noto-hi-700")]
(OUT / "fonts.css").write_text("".join(f"@font-face{{font-family:'{a}';font-weight:{w};font-display:swap;src:url('./{f}.woff2') format('woff2')}}\n" for a, w, f in FACE), "utf-8")
print(len(used), "characters,", sum(f.stat().st_size for f in OUT.glob("*.woff2")) // 1024, "KB in total")
