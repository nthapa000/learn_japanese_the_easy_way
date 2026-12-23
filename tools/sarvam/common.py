"""Reads the key and calls Sarvam. The key is never printed."""
import base64, os, sys, time
from pathlib import Path

# Windows terminals need this to print Japanese and Hindi
sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parents[2]
# Hindi voices: one woman, one man. Names are from Sarvam's own list.
SPEAK = {"f": "simran_hi_conversation", "m": "aditya_hi_conversational"}


def client():
    # an exported variable wins, then the .env file
    key, f = os.environ.get("SARVAM_API_KEY", ""), ROOT / ".env"
    if not key and f.exists():
        for l in f.read_text("utf-8-sig").splitlines():
            if l.strip().startswith("SARVAM_API_KEY="):
                key = l.split("=", 1)[1].strip().strip("\"'")
    if not key:
        sys.exit("No key found. Copy .env.example to .env and put your Sarvam key in it.")
    try:
        from sarvamai import SarvamAI
    except ImportError:
        sys.exit("Run this first: pip install -r tools/sarvam/requirements.txt")
    return SarvamAI(api_subscription_key=key, timeout=60)


def call(fn, **kw):
    # wait and try again when Sarvam is busy, stop on anything else
    from sarvamai.core.api_error import ApiError
    for i in range(6):
        try:
            return fn(**kw)
        except ApiError as e:
            if e.status_code not in (429, 500, 502, 503, 504) or i == 5:
                why = {401: "the key was refused", 403: "the key was refused", 402: "no credits left"}.get(e.status_code, "")
                sys.exit(f"Sarvam said no ({e.status_code}{', ' + why if why else ''}): {e.body}")
            time.sleep(2 ** i)


def to_hindi(c, text, sex, casual=False):
    r = call(c.text.translate, input=text, source_language_code="en-IN", target_language_code="hi-IN",
             model="mayura:v1", mode="modern-colloquial" if casual else "formal",
             speaker_gender="Female" if sex == "f" else "Male")
    return r.translated_text.strip()


def to_sound(c, text, sex, path):
    r = call(c.text_to_speech.convert, text=text, language_code="hi-IN", model="bulbul:v4-flash",
             speaker=SPEAK[sex], speech_sample_rate=24000, output_audio_codec="mp3")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(base64.b64decode(r.audios[0]))
