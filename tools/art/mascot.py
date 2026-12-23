"""Draws the mascot, a paper lantern called Chochi, in twelve poses, plus the app icons.

  python tools/art/mascot.py        writes the SVG files
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "app" / "public" / "mascot"
INK, RED, DEEP, PAPER, GLOW, PINK, BLUE = "#1d1a4b", "#ee4b32", "#c9301b", "#fff3d6", "#ffcf2b", "#ff9d8a", "#2f56c6"
LINE = f'stroke="{INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"'

EYES = {
    "open": f'<ellipse cx="98" cy="138" rx="7" ry="10" fill="{INK}"/><ellipse cx="142" cy="138" rx="7" ry="10" fill="{INK}"/><circle cx="101" cy="134" r="2.6" fill="#fff"/><circle cx="145" cy="134" r="2.6" fill="#fff"/>',
    "smile": f'<path d="M88 141q10-13 20 0M132 141q10-13 20 0" fill="none" {LINE}/>',
    "shut": f'<path d="M88 137q10 10 20 0M132 137q10 10 20 0" fill="none" {LINE}/>',
    "up": f'<ellipse cx="98" cy="138" rx="9" ry="11" fill="#fff" stroke="{INK}" stroke-width="4"/><ellipse cx="142" cy="138" rx="9" ry="11" fill="#fff" stroke="{INK}" stroke-width="4"/><circle cx="101" cy="132" r="5" fill="{INK}"/><circle cx="145" cy="132" r="5" fill="{INK}"/>',
    "wink": f'<ellipse cx="98" cy="138" rx="7" ry="10" fill="{INK}"/><circle cx="101" cy="134" r="2.6" fill="#fff"/><path d="M132 141q10-13 20 0" fill="none" {LINE}/>',
    "worry": f'<ellipse cx="98" cy="141" rx="7" ry="9" fill="{INK}"/><ellipse cx="142" cy="141" rx="7" ry="9" fill="{INK}"/><path d="M86 126l16-5M154 126l-16-5" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>',
}
MOUTH = {
    "smile": f'<path d="M110 156q10 10 20 0" fill="none" {LINE}/>',
    "big": f'<path d="M106 153h28q-2 18-14 18t-14-18z" fill="{DEEP}" {LINE}/>',
    "small": f'<path d="M115 159h10" fill="none" {LINE}/>',
    "o": f'<ellipse cx="120" cy="160" rx="6" ry="7.5" fill="{DEEP}" stroke="{INK}" stroke-width="5"/>',
    "wavy": f'<path d="M107 161q6-7 13 0t13 0" fill="none" {LINE}/>',
}
# where each arm goes, from the shoulder to the hand
ARM = {
    "down_l": "M61 158q-14 10-14 24", "down_r": "M179 158q14 10 14 24",
    "up_l": "M62 146q-20-10-24-38", "up_r": "M178 146q20-10 24-38",
    "ear_r": "M178 150q30-2 13-34", "chin_r": "M178 164q-2 24-36 15",
    "out_r": "M179 154q18 2 34-8", "hold_l": "M61 162q8 26 32 26", "hold_r": "M179 162q-8 26-32 26",
    "cheek_l": "M62 160q14 16 22 2",
}
HAND = {"down_l": (47, 184), "down_r": (193, 184), "up_l": (37, 105), "up_r": (203, 105), "ear_r": (190, 114), "chin_r": (140, 178),
        "out_r": (215, 145), "hold_l": (95, 188), "hold_r": (145, 188), "cheek_l": (85, 160)}
STAR = "M0-13 4-4 13-3 6 3 8 13 0 8-8 13-6 3-13-3-4-4z"


def star(x, y, s=1, c=GLOW):
    return f'<path d="{STAR}" transform="translate({x} {y}) scale({s})" fill="{c}" stroke="{INK}" stroke-width="{4 / s:.1f}" stroke-linejoin="round"/>'


BOOK = f'<path d="M80 184q22-9 40 3 18-12 40-3v32q-22-8-40 3-18-11-40-3z" fill="#fff" {LINE}/><path d="M120 187v32M91 196q10-2 19 3M130 199q10-5 19-3" fill="none" stroke="{BLUE}" stroke-width="4" stroke-linecap="round"/>'
BRUSH = f'<path d="M206 140l-15-52" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M206 140l-15-52" stroke="{GLOW}" stroke-width="5" stroke-linecap="round"/><path d="M182 90q-3-20 1-30 12 10 16 26z" fill="{INK}"/><path d="M168 44q22-16 42 0" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
HEAR = f'<path d="M210 94q9 14 1 29M222 84q15 23 2 47" fill="none" stroke="{BLUE}" stroke-width="6" stroke-linecap="round"/>'
TALK = f'<path d="M172 34h48q10 0 10 10v22q0 10-10 10h-26l-14 13 1-13h-9q-10 0-10-10v-22q0-10 10-10z" fill="#fff" {LINE}/><path d="M178 55h.1M196 55h.1M214 55h.1" stroke="{BLUE}" stroke-width="9" stroke-linecap="round"/>'
DOTS = f'<circle cx="196" cy="92" r="5" fill="{INK}"/><circle cx="210" cy="72" r="8" fill="#fff" stroke="{INK}" stroke-width="5"/><circle cx="216" cy="42" r="13" fill="#fff" stroke="{INK}" stroke-width="5"/>'
ZZ = f'<path d="M186 62h18l-18 20h18M212 32h14l-14 16h14" fill="none" stroke="{BLUE}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
SWEAT = f'<path d="M196 78q14 18 0 25-14-7 0-25z" fill="#8fc7ff" stroke="{INK}" stroke-width="4"/>'
FLAME = f'<path d="M120 2q24 22 13 40 9-2 10-11 13 26-10 35h-26q-23-10-8-36 2 10 9 11-5-22 12-39z" fill="{GLOW}" {LINE}/>'
WIND = f'<path d="M12 128h26M4 152h26M14 176h20" stroke="{BLUE}" stroke-width="6" stroke-linecap="round"/>'
# name: tilt, eyes, mouth, left arm, right arm, behind, in front
POSE = {
    "hello": (-4, "open", "big", "down_l", "up_r", "", ""),
    "happy": (0, "smile", "smile", "down_l", "down_r", "", ""),
    "cheer": (0, "smile", "big", "up_l", "up_r", star(24, 62) + star(216, 58, .9) + star(178, 26, .7, "#fff"), ""),
    "think": (5, "up", "small", "down_l", "chin_r", DOTS, ""),
    "listen": (7, "shut", "smile", "down_l", "ear_r", HEAR, ""),
    "speak": (-3, "open", "o", "down_l", "out_r", TALK, ""),
    "oops": (-6, "worry", "wavy", "cheek_l", "down_r", SWEAT, ""),
    "sleep": (9, "shut", "small", "down_l", "down_r", ZZ, ""),
    "read": (0, "shut", "smile", "hold_l", "hold_r", "", BOOK),
    "write": (-4, "open", "smile", "down_l", "out_r", BRUSH, ""),
    "point": (4, "wink", "smile", "down_l", "out_r", star(222, 112, .7), ""),
    "streak": (8, "open", "big", "up_l", "out_r", WIND + FLAME, ""),
}


def body(name, feet=True):
    tilt, eyes, mouth, la, ra, back, front = POSE[name]
    arms = "".join(f'<path d="{ARM[a]}" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><circle cx="{HAND[a][0]}" cy="{HAND[a][1]}" r="9" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>' for a in (la, ra))
    held = la.startswith("hold") or ra.startswith("chin") or la.startswith("cheek")
    legs = f'<path d="M100 224v16M140 224v16" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M88 244h18M134 244h18" stroke="{INK}" stroke-width="11" stroke-linecap="round"/>' if feet else ""
    hoop = "" if name == "streak" else f'<path d="M102 66q0-26 18-26t18 26" fill="none" {LINE}/>'
    shell = "M88 78h64q36 26 36 65t-36 65h-64q-36-26-36-65t36-65z"
    return (f'<g transform="rotate({tilt} 120 200)">{back if name != "streak" else FLAME}{legs}{hoop}{"" if held else arms}'
            f'<path d="{shell}" fill="{RED}" {LINE}/>'
            f'<path d="M66 104q54 13 108 0M66 182q54 13 108 0" fill="none" stroke="{DEEP}" stroke-width="5" stroke-linecap="round"/>'
            f'<path d="M76 118q44 9 88 0 9 25 0 52-44 9-88 0-9-27 0-52z" fill="{PAPER}"/>'
            f'<ellipse cx="84" cy="155" rx="8" ry="5" fill="{PINK}"/><ellipse cx="156" cy="155" rx="8" ry="5" fill="{PINK}"/>{EYES[eyes]}{MOUTH[mouth]}'
            f'<rect x="80" y="64" width="80" height="18" rx="7" fill="{INK}"/><rect x="80" y="204" width="80" height="18" rx="7" fill="{INK}"/><path d="M92 73h56M92 213h56" stroke="{GLOW}" stroke-width="4" stroke-linecap="round"/>'
            f'{front}{arms if held else ""}</g>' + (WIND if name == "streak" else ""))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for n in POSE:
        (OUT / f"{n}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -6 268 262">{body(n)}</svg>\n', "utf-8")
    face = body("happy", feet=False)
    icon = ROOT / "app" / "assets"
    icon.mkdir(parents=True, exist_ok=True)
    # icon-only.png and the two layers are the names the Capacitor asset tool expects
    fit = lambda s: f'<g transform="translate(512 512) scale({s}) translate(-120 -136)">{face}</g>'
    (icon / "icon-only.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="{GLOW}"/>{fit(4.1)}</svg>\n', "utf-8")
    (icon / "icon-foreground.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{fit(2.75)}</svg>\n', "utf-8")
    (icon / "icon-background.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="{GLOW}"/></svg>\n', "utf-8")
    print(len(POSE), "poses and 3 icon layers")


if __name__ == "__main__":
    main()
