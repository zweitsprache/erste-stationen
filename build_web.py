#!/usr/bin/env python3
"""Baut die statische Website für die Audios (GitHub-Repo zweitsprache/erste-stationen → Vercel).
Pro Audio eine Seite mit grossem Play-Knopf; darauf zeigen die QR-Codes auf den Arbeitsblättern.
Aufruf: python3 web/build_web.py   (kopiert die fertigen mp3 aus Material/Einheit_n/audio)"""
import pathlib, shutil, html
HIER = pathlib.Path(__file__).resolve().parent
PROJ = HIER.parent
def quelle(pfad): return PROJ / "Material" / f"Einheit_{pfad[1]}" / "audio"      # «e2/…» → Einheit_2

def station(e, nr, pfad, name, titel, stufen=(1, 2, 3)):
    """Eine Seite pro Stufe (Stufe 0: nur eine Seite). Die Tracks stehen in der Reihenfolge der Nummern oder Buchstaben."""
    for n in stufen:
        dateien = [f.name for f in quelle(e).glob(f"0{e[1]}-00.5{nr}.0{n}_{name}_*.mp3")]
        assert dateien, (e, nr, n)
        yield f"{e}/{pfad}" + (f"-{n}" if n else ""), sorted(dateien, key=lambda d: marke(d).zfill(2)), titel, n, f"Einheit {e[1]} | Station {nr}"
def marke(datei): return pathlib.Path(datei).stem.rsplit("_", 1)[1]

# Blätter ohne Nummern: Im Player steht der Vorname, wie beim Foto auf dem Blatt
NAMEN = {"e2/steckbriefe-3": ["Lea", "Andreas", "Enzo", "Mina", "Omar", "Rosa", "Daria", "Samir"],
         "e4/einkaufsliste-1": ["Mina", "Omar", "Daria"], "e4/einkaufsliste-2": ["Rosa", "Samir", "Mina"],
         "e5/informationen-fischen-1": ["Daria", "Omar", "Mina"], "e5/informationen-fischen-2": ["Rosa", "Marco"]}

# Pfad auf der Website, Audiodatei(en), Titel, Stufe (0 = keine), Einheit und Station für den Header (ohne Station nur die Einheit, nie «Kurstag»). Eine Liste von Dateien = Seite mit einem Player pro Spur (Nummer oder Buchstabe wie auf dem Blatt = letzter Teil des Dateinamens)
DIALOGE_ANZAHL = {1: 8, 2: 2, 3: 2}
AUDIOS = [
    *[(f"e1/dialoge-{n}", [f"01-02.21.0{n}_dialog_{k}.mp3" for k in range(1, DIALOGE_ANZAHL[n] + 1)], "Hallo! – Guten Tag!", n, "Einheit 1") for n in (1, 2, 3)],
    ("e1/sie-oder-du-1", [f"01-00.54.01_sie_oder_du_{k}.mp3" for k in range(1, 9)], "Sie oder du?", 1, "Einheit 1 | Station 7"),
    ("e1/sie-oder-du-2", [f"01-00.54.02_sie_oder_du_{k}.mp3" for k in range(1, 9)], "Sie oder du?", 2, "Einheit 1 | Station 7"),
    ("e1/sie-oder-du-3", [f"01-00.54.03_sie_oder_du_{k}.mp3" for k in range(1, 9)], "Sie oder du?", 3, "Einheit 1 | Station 7"),
    ("e1/zahlendiktat", [f"01-05.71.00_zahlendiktat_{b}.mp3" for b in "ABCDEFGHIJ"], "Zahlendiktat 0–20", 0, "Einheit 1"),
    ("e2/zahlendiktat", [f"02-09.71.00_zahlendiktat_{b}.mp3" for b in "ABCDEFGHIJ"], "Zahlendiktat 20–100", 0, "Einheit 2"),
    # Einheit 2 bis 5: aufgenommen mit Material/audio_einheiten.py. Titel wie auf dem Blatt
    *station("e2", 1, "steckbriefe", "steckbriefe", "Steckbriefe", (3,)),
    *station("e2", 9, "formular", "formular", "Formular"),
    *station("e2", 10, "familie", "familie", "Familie"),
    *station("e3", 7, "wann-ist-der-kurs", "wann_ist_der_kurs", "Wann ist der Kurs?"),
    *station("e3", 8, "uhrzeit", "uhrzeiten", "Uhrzeit", (0,)),
    *station("e4", 1, "welcher-korb", "welcher_korb", "Welcher Korb passt?"),
    *station("e4", 8, "preise", "preise", "Preise", (0,)),
    *station("e4", 9, "einkaufsliste", "einkaufsliste", "Einkaufsliste", (1, 2)),
    *station("e4", 11, "dialog-legen", "supermarkt", "Dialog legen"),
    *station("e5", 4, "was-bin-ich", "was_bin_ich", "Was bin ich?"),
    *station("e5", 7, "informationen-fischen", "personen", "Informationen fischen"),
    *station("e5", 8, "arbeitszeit", "arbeitszeit", "Arbeitszeit", (0,)),
]

CSS = """
@font-face { font-family: "Outfit"; src: url("/schrift/Outfit-Variable.ttf") format("truetype"); font-weight: 100 900; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Outfit", system-ui, sans-serif; color: #07304B; background: #F5F7F9; }
/* kompakt: acht Dialoge passen ohne Scrollen auf ein Handy (sichtbar ab 375 x 550 px) */
main { max-width: 480px; margin: 0 auto; padding: 22px 16px 4px; }
header { background: #fff; border-bottom: 1px solid #DCE3EA; } header > div { max-width: 480px; height: 44px; margin: 0 auto; padding: 0 16px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; } header svg { width: 24px; height: 24px; } .ort { grid-column: 2; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 400; } .ort .stufe { font-size: 13px; letter-spacing: 1px; } header img { grid-column: 3; grid-row: 1; justify-self: end; height: 26px; }
h1 { font-size: 19px; font-weight: 700; margin: 0; line-height: 1.15; }
.stufe { font-size: 15px; letter-spacing: 2px; line-height: 1.2; }
.knopf { padding: 0; border-radius: 9px; border: 0; background: #07304B; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; flex: none; }
.knopf:active { transform: scale(.95); }
.leiste { height: 6px; background: #DCE3EA; border-radius: 3px; overflow: hidden; flex: 1; }
.leiste div { height: 100%; width: 0; background: #0092D0; }
h2 { font-size: 16px; line-height: 1.2; margin: 24px 0 8px; padding-bottom: 5px; border-bottom: 1.5px solid #8C99A6; }
h1 + h2 { margin-top: 16px; } h1 + .spur { margin-top: 12px; }
.spur { display: flex; align-items: center; gap: 12px; height: 43px; border-bottom: 1px solid #DCE3EA; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.nr { flex: none; width: 22px; text-align: center; font-weight: 700; font-size: 18px; }
.nr.name { width: 66px; text-align: left; font-size: 16px; font-weight: 600; }
.klein { width: 32px; height: 32px; } .klein svg { width: 19px; height: 19px; }
ul { list-style: none; padding: 0; margin: 0; }
li a { display: flex; justify-content: space-between; align-items: center; height: 48px; border-bottom: 1px solid #DCE3EA; color: inherit; text-decoration: none; font-size: 18px; }
"""
PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'
PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>'

# Platzhalter für das spätere Menü, noch ohne Funktion
MENUE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'

def punkte(n): return "●" * n + "○" * (3 - n) if n else ""

def seite(titel, inhalt, kopf=None, stufe=0, ort=""):
    punkte_ = f'<div class="stufe">{punkte(stufe)}</div>' if stufe else ""
    return f"""<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>{html.escape(titel)}</title>
<link rel="stylesheet" href="/stil.css"></head><body><header><div>{MENUE}<div class="ort">{ort}{punkte_}</div><img src="/logo.svg" alt=""></div></header><main>
<h1>{html.escape(kopf or titel)}</h1>{inhalt}</main></body></html>"""

def player(titel, stufe, dateien, ort, zwischentitel, namen=None):
    assert not namen or len(namen) == len(dateien), titel
    m = lambda i, d: namen[i - 1] if namen else marke(d)
    # eine einzelne Hörspur ist eine Zeile ohne Nummer und ohne Zwischentitel
    einzeln = len(dateien) == 1
    # Zwischentitel wie auf dem Blatt: zuerst die Dialoge per du, dann per Sie (gleich viele)
    # nicht bei «Sie oder du?»: Dort wären sie die Lösung
    titel_bei = {} if not zwischentitel else {0: "du | informell", len(dateien) // 2: "Sie | formell"}
    zeilen = "".join((f'<h2>{titel_bei[i - 1]}</h2>' if i - 1 in titel_bei else '') + f'''<div class="spur">{"" if einzeln else f'<span class="nr{" name" if namen else ""}">{m(i, d)}</span>'}<button class="knopf klein" data-i="{i - 1}" aria-label="{"Abspielen" if einzeln else f"{m(i, d)} abspielen"}">{PLAY}</button>
<div class="leiste"><div></div></div><audio src="/audio/{d}" preload="metadata"></audio></div>''' for i, d in enumerate(dateien, 1))
    return seite(titel, f"""{zeilen}
<script>
const PLAY={PLAY!r}, PAUSE={PAUSE!r};
const spuren=[...document.querySelectorAll('.spur')];
spuren.forEach(s=>{{ const a=s.querySelector('audio'), k=s.querySelector('button'), b=s.querySelector('.leiste div');
  s.onclick=()=>{{ if(a.paused){{ spuren.forEach(x=>{{const y=x.querySelector('audio'); if(y!==a){{y.pause(); y.currentTime=0;}}}}); a.currentTime=a.ended?0:a.currentTime; a.play(); }} else a.pause(); }};
  a.onplay=()=>k.innerHTML=PAUSE; a.onpause=()=>k.innerHTML=PLAY; a.onended=()=>{{k.innerHTML=PLAY; b.style.width='0';}};
  a.ontimeupdate=()=>b.style.width=(a.currentTime/a.duration*100||0)+'%'; }});
</script>""", stufe=stufe, ort=ort)

if __name__ == "__main__":
    (HIER / "audio").mkdir(exist_ok=True); (HIER / "schrift").mkdir(exist_ok=True)
    shutil.copy(PROJ / "Material/Einheit_1/schrift/Outfit-Variable.ttf", HIER / "schrift")
    shutil.copy(PROJ / "Material/Einheit_1/schrift/OFL.txt", HIER / "schrift")
    shutil.copy(PROJ / "Stilsystem/logo/stationen_logo.svg", HIER / "logo.svg")
    (HIER / "stil.css").write_text(CSS)
    listen = {}
    for alt in (HIER / "audio").glob("*.mp3"): alt.unlink()
    for pfad, datei, titel, stufe, ort in AUDIOS:
        dateien = datei if isinstance(datei, list) else [datei]
        for x in dateien: shutil.copy(quelle(pfad) / x, HIER / "audio" / x)
        d = HIER / pfad; d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(player(titel, stufe, dateien, ort, zwischentitel="/dialoge-" in pfad, namen=NAMEN.get(pfad)))
        listen.setdefault(f"Einheit {pfad[1]}", []).append(f'<li><a href="/{pfad}/"><span>{html.escape(titel)}</span><span class="stufe">{punkte(stufe)}</span></a></li>')
    (HIER / "index.html").write_text(seite("Erste Stationen · Audios", "".join(f"<h2>{e}</h2><ul>{''.join(z)}</ul>" for e, z in listen.items()), kopf="Audios"))
    print(f"ok: {len(AUDIOS)} Player-Seiten")
