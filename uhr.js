// Uhrzeiten (Einheit 2, Übung 13). Läuft mit den Bausteinen aus ueben.js. Nichts wird gespeichert.
// Fünf Schritte nach den Minuten, pro Stapel nur eine Form (inhalte.py, k_uhr; t.form): hören und Uhr wählen · Uhr sehen und Uhrzeit wählen · Uhrzeit lesen und Uhr wählen · hören und Uhrzeit tippen. Sprechen ist seit dem 28.12.2026 draussen (User).
window.EIGEN = { uhr(t, nr) {
  const U = KACHEL.uhr, teil = z => z.split(':').map(Number), text = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, gibt = new Set(t.zeiten), alle = {};
  const X = z => alle[z] ||= { z, ton: U.toene[z] }, gesicht = z => { const [h, m] = teil(z); return h % 12 * 60 + m; };   // 3 Uhr und 15 Uhr sehen auf der Uhr gleich aus
  const uhr = z => { const [h, m] = teil(z); return U.blatt.replace('{h}', 30 * (h % 12) + m / 2).replace('{m}', 6 * m); };
  // Falsche Antworten, die man leicht verwechselt: eine Stunde daneben, 15 und 50, Zeiger vertauscht oder gespiegelt
  const KLANG = { 5: [50, 55, 15], 10: [20, 50], 15: [50, 45, 5], 20: [25, 10], 25: [20, 35], 30: [40, 20, 15], 35: [25, 45], 40: [45, 30], 45: [40, 15, 50], 50: [15, 5, 55], 55: [50, 45, 5] };
  function falsche(z) {
    const [h, m] = teil(z), nah = [text((h + 1) % 24, m), text((h + 23) % 24, m)], rest = m ? (KLANG[m] || []).map(n => text(h, n)).concat(text(h, (60 - m) % 60), text(h, (m + 30) % 60), text(m / 5 % 12 + (h > 12 ? 12 : 0), h % 12 * 5)) : [text(h, 30), text((h + 2) % 24, 0), text((h + 6) % 24, 0), text((h > 12 ? 36 : 12) - h, 0)];
    const l = [], schon = new Set([gesicht(z)]), nimm = y => { if (l.length < 3 && gibt.has(y) && !schon.has(gesicht(y))) { schon.add(gesicht(y)); l.push(y); } };
    nimm(mische(nah)[0]); mische(rest).forEach(nimm); mische(nah).forEach(nimm); mische(t.zeiten).forEach(nimm); return l;
  }
  const zeit = z => `<span class="wort">${z}</span>`, zeigeZeit = z => { const p = main.querySelector('.oben .gross'); p.textContent = z; p.classList.add('da'); };
  const FORMEN = {
    uhr(x, fertig) {
      const l = verteile([x.z, ...falsche(x.z)]); rahmen({ frage: 'Hören Sie. Welche Uhr passt?' }, l.map((z, i) => karte(uhr(z), '', 'button', `Uhr ${i + 1}`)), 'uhren', '<div class="oben"><p class="gross">--:--</p></div>').onclick = () => spiele(x);
      waehlen(x, l, fertig, x.z, b => { gruen(b); zeigeZeit(x.z); }); spiele(x);
    },
    zeit(x, fertig) {
      const l = verteile([x.z, ...falsche(x.z)]); rahmen({ frage: 'Wie spät ist es?' }, l.map(z => karte(zeit(z))), 'worte', `<div class="oben"><div class="uhr-gross">${uhr(x.z)}</div></div>`, false).onclick = () => spiele(x);
      stopp(); waehlen(x, l, fertig, x.z, b => gruen(b));
    },
    lesen(x, fertig) {   // Umkehrung von zeit: die Uhrzeit steht da, man wählt die Uhr
      const l = verteile([x.z, ...falsche(x.z)]); rahmen({ frage: 'Lesen Sie. Welche Uhr passt?' }, l.map((z, i) => karte(uhr(z), '', 'button', `Uhr ${i + 1}`)), 'uhren', `<div class="oben"><p class="gross da">${x.z}</p></div>`, false).onclick = () => spiele(x);
      stopp(); waehlen(x, l, fertig, x.z, b => gruen(b));
    },
    tippen(x, fertig) {   // was schon dasteht: die Null vor 1 bis 9
      const soll = [...x.z.replace(':', '')], fest = soll.map((c, i) => i === 0 && c === '0' && x.z.slice(0, 2) !== '00'); let hat = [], fehler = 0, fertigGetippt = false; const offen = fest.map((f, i) => f ? -1 : i).filter(i => i >= 0);
      const LOESCHEN = ico('M21 5H9l-6 7 6 7h12zM17 9.5l-5 5M12 9.5l5 5', 2), felder = () => soll.map((c, i) => { const k = offen.indexOf(i), w = fest[i] ? c : hat[k]; return `${i === 2 ? '<b>:</b>' : ''}<i class="${fest[i] ? 'fest' : k === hat.length ? 'jetzt' : ''}">${w ?? ''}</i>`; }).join('');
      rahmen({ frage: 'Hören Sie. Tippen Sie die Uhrzeit.' }, [...'123456789', '', '0', 'x'].map(c => c === '' ? '<span></span>' : karte(c === 'x' ? LOESCHEN : `<span class="wort">${c}</span>`, '', 'button', c === 'x' ? 'Löschen' : c)), 'ziffern', `<div class="oben"><p class="eingabe">${felder()}</p></div>`).onclick = () => spiele(x);
      const p = main.querySelector('.eingabe'), male = () => p.innerHTML = felder();
      main.querySelectorAll('.antworten .karte').forEach(b => b.onclick = () => {
        if (fertigGetippt || p.classList.contains('nein')) return; const c = b.textContent.trim();
        if (!c) { hat.pop(); return male(); } hat.push(c); male(); if (hat.length < offen.length) return;
        const ok = offen.every((i, k) => hat[k] === soll[i]);
        if (!ok && ++fehler < 3) { p.classList.add('nein'); setTimeout(() => { p.classList.remove('nein'); hat = []; male(); spiele(x); }, 800); return; }   // nochmals hören und tippen, beim dritten Mal steht die Lösung da
        fertigGetippt = true; hat = offen.map(i => soll[i]); male(); p.classList.add('richtig'); main.querySelectorAll('.antworten .karte').forEach(k => { k.disabled = true; k.classList.add('weg'); }); weiter(fehler, fertig); spiele(x);
      }); spiele(x);
    }
    };
  // Zwölf Aufgaben, dann «Fertig!» (User, 28.12.2026). Jede Minutenzahl kommt gleich oft dran, «Noch einmal» bringt zuerst Uhrzeiten, die noch nicht dran waren. Was falsch war, kommt nach drei bis fünf Aufgaben einmal wieder
  const ANZAHL = 12, minuten = [...new Set(t.zeiten.map(z => z.slice(3)))], rest = t.rest ||= {}, nimm = m => { if (!rest[m]?.length) rest[m] = mische(t.zeiten.filter(z => z.slice(3) === m)); return rest[m].pop(); };
  const l = mische(Array.from({ length: ANZAHL }, (_, i) => nimm(minuten[i % minuten.length]))).map(z => ({ z })); let jetzt;
  oben(`<button class="zurueck" aria-label="Zurück">${ZURUECK}</button>`, t.name, ANZAHL); kopf.querySelector('.zurueck').onclick = () => history.back();
  geloest = ok => { if (ok || jetzt.nochmals) feldVoll(); };
  const naechste = () => {
    if (!l.length) return ende(nr); jetzt = l.shift(); if (l[0]) lade(X(l[0].z)); const a = jetzt;
    FORMEN[t.form](X(a.z), ok => { if (!ok && !a.nochmals) l.splice(3 + Math.floor(Math.random() * 3), 0, { z: a.z, nochmals: true }); naechste(); });
  };
  naechste();
} };
