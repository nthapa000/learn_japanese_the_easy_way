# N5 app: starter files

These files go at the top of your new, empty repo. `plan.md` is the full build plan.

## Start

1. Make an empty private repo on GitHub, then clone it.
2. Copy everything from this folder into the clone. Include the hidden folders `.claude` and `.githooks`.
3. In the clone, run this with your own name and email:

```sh
git config user.name "YOUR NAME"
git config user.email "YOUR GITHUB EMAIL"
git config core.hooksPath .githooks
chmod +x .githooks/commit-msg
git add .
git commit -m "chore: add starter files"
git push -u origin HEAD
```

4. For Hindi, copy `.env.example` to `.env`, put your Sarvam key in it, and run the commands in section 10.2b of `plan.md`.
5. Open Claude Code in the folder and say: `Do task F-02 from plan.md. The starter files are already here, so check them and finish what is missing.`

## What is inside

| Folder or file | What it is | Task it helps |
|---|---|---|
| `plan.md` | 111 tasks, each component explained | All |
| `CLAUDE.md` | Rules Claude reads at the start of every session | F-02 |
| `.claude/settings.json` | Turns off AI credit lines, asks before merging | F-02 |
| `.githooks/commit-msg` | Refuses a commit with an AI credit line | F-02 |
| `.claude/skills`, `.claude/agents` | 18 skills and 4 review agents from ECC, unchanged, MIT licence | F-07 |
| `content/pack` | The N5 course: words, kanji, grammar, 51 scenes, 201 exam questions, sources, credits | C-01 |
| `content/audio` | 2,075 Japanese starter clips and 6 effect sounds | C-05, W-02 |
| `content/hindi_bridge.json` | How 32 Japanese patterns map to Hindi | W-45 |
| `tools/sarvam` | Makes the Hindi text and sound, once | C-12, C-13 |
| `tools/audio`, `tools/art`, `tools/content` | Remake sound, mascot and fonts, and check the content | C-05, C-03 |
| `app/public`, `app/assets` | Mascot in 12 poses, fonts, icons, splash screens | F-08, W-32, A-17 |
| `prototype` | The playable scene theatre | W-11 |
| `core`, `platform`, `app` | Three small files: action types, device interface, Android config | K-01, K-08, A-01 |
| `supabase/migrations` | The first database table with its access rules | B-01 |
| `docs/research` | The research playbook as PDF and text, with the notes and links behind it | Reasons |
| `docs/image-prompts.md` | Prompts for the 15 exam pictures | C-10 |
| `docs/N5-study-book.pdf` | The course as a book | Reading |
| `CREDITS.md` | Who to credit, and where | W-37 |

## Good to know

- This is not a running app yet. The app starts at task F-03.
- The Japanese clips read correctly but sound robotic. They are for building and testing. Task C-04 replaces them.
- Python 3.10 or newer runs the tools. Check the content any time with `python tools/content/check.py`.
- Read the skill files once before you rely on them. They are copied from ECC as they were.
- Change `dev.example.n5` in `app/capacitor.config.ts` before the first Android build.
- To play the prototype on your computer, run `python3 -m http.server 8000` inside `prototype`, then open `http://localhost:8000`. The microphone check needs Chrome or Edge.
- Some data files must be shared under the same licence if you change them. See `CREDITS.md` and `content/pack/CREDITS.md`.
