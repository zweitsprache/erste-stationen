#!/usr/bin/env python3
"""Baut die statische Website für die Audios (GitHub-Repo zweitsprache/erste-stationen → Vercel).
Pro Audio eine Seite mit grossem Play-Knopf; darauf zeigen die QR-Codes auf den Arbeitsblättern.
Aufruf: python3 web/build_web.py   (kopiert die fertigen mp3 aus Material/Einheit_1/audio)"""
import pathlib, shutil, html
HIER = pathlib.Path(__file__).resolve().parent
PROJ = HIER.parent
AUDIO_QUELLE = PROJ / "Material" / "Einheit_1" / "audio"

# Pfad auf der Website, Audiodatei, Titel, Stufe (0 = keine)
AUDIOS = [
    ("e1/dialoge-1", "01-02.21.01_dialoge.mp3", "Hallo! – Guten Tag!", 1),
    ("e1/dialoge-2", "01-02.21.02_dialoge.mp3", "Hallo! – Guten Tag!", 2),
    ("e1/dialoge-3", "01-02.21.03_dialoge.mp3", "Hallo! – Guten Tag!", 3),
    ("e1/sie-oder-du-1", "01-00.54.01_sie_oder_du.mp3", "Sie oder du?", 1),
    ("e1/sie-oder-du-2", "01-00.54.02_sie_oder_du.mp3", "Sie oder du?", 2),
    ("e1/sie-oder-du-3", "01-00.54.03_sie_oder_du.mp3", "Sie oder du?", 3),
    ("e1/zahlendiktat", "01-05.71.00_zahlendiktat.mp3", "Zahlendiktat", 0),
]

CSS = """
@font-face { font-family: "Outfit"; src: url("/schrift/Outfit-Variable.ttf") format("truetype"); font-weight: 100 900; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Outfit", system-ui, sans-serif; color: #1E2A3A; background: #F5F7F9; }
main { max-width: 520px; margin: 0 auto; padding: 32px 24px 48px; min-height: 100vh; display: flex; flex-direction: column; }
header { display: flex; justify-content: flex-end; } header img { height: 34px; }
h1 { font-size: 30px; font-weight: 700; margin: 40px 0 6px; line-height: 1.15; }
.stufe { font-size: 22px; letter-spacing: 3px; color: #1E2A3A; }
.knopf { margin: 48px auto 20px; width: 190px; height: 190px; border-radius: 50%; border: 0; background: #1E2A3A; color: #fff;
         display: flex; align-items: center; justify-content: center; cursor: pointer; }
.knopf svg { width: 86px; height: 86px; } .knopf:active { transform: scale(.97); }
.leiste { height: 8px; background: #DCE3EA; border-radius: 4px; overflow: hidden; margin: 8px 0 6px; }
.leiste div { height: 100%; width: 0; background: #0092D0; }
.zeit { font-size: 18px; color: #5A6878; text-align: center; }
.nochmal { margin: 28px auto 0; font: inherit; font-size: 19px; padding: 12px 22px; border-radius: 30px; border: 2px solid #1E2A3A; background: #fff; color: #1E2A3A; cursor: pointer; display: flex; align-items: center; gap: 10px; }
.nochmal svg { width: 22px; height: 22px; }
ul { list-style: none; padding: 0; margin: 24px 0 0; } li a { display: flex; justify-content: space-between; padding: 16px 4px; border-bottom: 1px solid #DCE3EA; color: inherit; text-decoration: none; font-size: 20px; }
"""
PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'
PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>'
NOCHMAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>'

def punkte(n): return "●" * n + "○" * (3 - n) if n else ""

def seite(titel, inhalt):
    return f"""<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>{html.escape(titel)}</title>
<link rel="stylesheet" href="/stil.css"></head><body><main>
<header><img src="/logo.svg" alt=""></header>{inhalt}</main></body></html>"""

def player(titel, stufe, datei):
    return seite(titel, f"""<h1>{html.escape(titel)}</h1><div class="stufe">{punkte(stufe)}</div>
<button class="knopf" id="knopf" aria-label="Abspielen">{PLAY}</button>
<div class="leiste"><div id="balken"></div></div><div class="zeit" id="zeit">0:00</div>
<button class="nochmal" id="nochmal">{NOCHMAL}<span>Noch einmal</span></button>
<audio id="a" src="/audio/{datei}" preload="metadata"></audio>
<script>
const a=document.getElementById('a'), k=document.getElementById('knopf'), b=document.getElementById('balken'), z=document.getElementById('zeit');
const PLAY={PLAY!r}, PAUSE={PAUSE!r};
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
k.onclick=()=>a.paused?a.play():a.pause();
document.getElementById('nochmal').onclick=()=>{{a.currentTime=0;a.play();}};
a.onplay=()=>k.innerHTML=PAUSE; a.onpause=a.onended=()=>k.innerHTML=PLAY;
a.ontimeupdate=()=>{{b.style.width=(a.currentTime/a.duration*100||0)+'%'; z.textContent=mmss(a.currentTime)+' / '+mmss(a.duration||0);}};
a.onloadedmetadata=a.ontimeupdate;
</script>""")

if __name__ == "__main__":
    (HIER / "audio").mkdir(exist_ok=True); (HIER / "schrift").mkdir(exist_ok=True)
    shutil.copy(PROJ / "Material/Einheit_1/schrift/Outfit-Variable.ttf", HIER / "schrift")
    shutil.copy(PROJ / "Material/Einheit_1/schrift/OFL.txt", HIER / "schrift")
    shutil.copy(PROJ / "Stilsystem/logo/stationen_logo.svg", HIER / "logo.svg")
    (HIER / "stil.css").write_text(CSS)
    liste = []
    for pfad, datei, titel, stufe in AUDIOS:
        shutil.copy(AUDIO_QUELLE / datei, HIER / "audio" / datei)
        d = HIER / pfad; d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(player(titel, stufe, datei))
        liste.append(f'<li><a href="/{pfad}/"><span>{html.escape(titel)}</span><span class="stufe">{punkte(stufe)}</span></a></li>')
    (HIER / "index.html").write_text(seite("Erste Stationen · Audios", "<h1>Audios</h1><div>Einheit 1</div><ul>" + "".join(liste) + "</ul>"))
    print(f"ok: {len(AUDIOS)} Player-Seiten")
