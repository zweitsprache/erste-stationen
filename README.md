# Erste Stationen · Audios

Hörspuren zum Brückenkurs Alpha–A1, Einheit 1 und 2. Jede Seite zeigt ihre Tracks als Zeilen mit Play-Knopf, nummeriert wie auf dem Blatt. Die QR-Codes auf den Arbeitsblättern zeigen auf diese Seiten.

| Seite | Inhalt |
|---|---|
| `/e1/dialoge-1` … `-3` | Dialoge «Hallo! – Guten Tag!», Stufe 1–3 |
| `/e1/sie-oder-du-1` … `-3` | Station 7 «Sie oder du?», Stufe 1–3 |
| `/e1/zahlendiktat` | Hausaufgabe Zahlendiktat 0–20, ein Track pro Buchstabe |
| `/e2/zahlendiktat` | Hausaufgabe Zahlendiktat 20–100, ein Track pro Buchstabe |

Neu erzeugen: `python3 build_web.py` (liest die fertigen mp3 aus dem Materialordner). Statische Seite, Deployment über Vercel, Domain intro.stationen.ch.

## Mobile Lernumgebung (`/`, `/1` bis `/8`)

Startseite, Audios zum Buch (`/3/a2`), Übungen (`/3/u5`) und Stationen (`/3/s15`). Die Dateien kommen fertig aus dem Ordner `mobile` (`python3 mobile/veroeffentlichen.py ZIELORDNER`), hier nicht von Hand ändern. Die Umleitungen in `vercel.json` nehmen dieselben Adressen auch in Grossbuchstaben an, für kleine QR-Codes.
