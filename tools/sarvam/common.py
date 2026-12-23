"""Reads the key and calls Sarvam. The key is never printed."""
import base64, json, os, sys, time
import urllib.error, urllib.request
from pathlib import Path

# Windows terminals need this to print Japanese and Hindi
sys.stdout.reconfigure(encoding="utf-8")
URL = os.environ.get("SARVAM_URL", "https://api.sarvam.ai")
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
        sys.exit("No key found. Put your Sarvam key in the .env file, after SARVAM_API_KEY=")
    return key


def call(key, path, body):
    # plain HTTPS, so it runs on any Python from 3.7 with nothing to install
    head = {"api-subscription-key": key, "Content-Type": "application/json", "User-Agent": "learn-japanese/1.0"}
    req = urllib.request.Request(URL + path, json.dumps(body).encode("utf-8"), head)
    for i in range(6):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            # wait and try again when Sarvam is busy, stop on anything else
            if e.code not in (429, 500, 502, 503, 504) or i == 5:
                why = {401: "the key was refused", 403: "the key was refused", 402: "no credits left"}.get(e.code, "see below")
                sys.exit("Sarvam said no ({}, {}): {}".format(e.code, why, e.read().decode("utf-8", "replace")[:400]))
        except (urllib.error.URLError, OSError) as e:
            if i == 5:
                sys.exit("Could not reach Sarvam. Check the internet connection. ({})".format(e))
        time.sleep(2 ** i)


def to_hindi(key, text, sex, casual=False):
    r = call(key, "/translate", {
        "input": text, "source_language_code": "en-IN", "target_language_code": "hi-IN", "model": "mayura:v1",
        "mode": "modern-colloquial" if casual else "formal", "speaker_gender": "Female" if sex == "f" else "Male"})
    return r["translated_text"].strip()


def to_sound(key, text, sex, path):
    r = call(key, "/text-to-speech", {
        "text": text, "language_code": "hi-IN", "model": "bulbul:v4-flash", "speaker": SPEAK[sex],
        "speech_sample_rate": 24000, "output_audio_codec": "mp3"})
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(base64.b64decode(r["audios"][0]))
