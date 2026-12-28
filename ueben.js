// Übungen fürs Handy. Es wird nichts gespeichert, gezählt oder verschickt: Beim Schliessen ist alles weg.
// Die Seite liefert KACHEL = { woerter: [{ a: 'die', e: 'eine', w: 'Tafel', s: ['Ta', 'fel'], bild, ton }], bei Zahlen { z: 7, w: 'sieben', ton }, bei Geschichten { w: Satz, szene, teile, viel, auch, ton } und dazu szenen: [{ bild, kern }], trainings: [{ art, name, pik, frage, pool, ton }] } und PIK (Piktogramme)
// Ein Training kann eigene Inhalte haben (KACHEL.pools[t.pool]). Bei «Alles gemischt» hat jede Aufgabe ihre eigenen: t.mix = [{ art, pool, … }]
// Aufgaben zum Wählen: { w: ganzer Satz, r: richtig, x: [falsch], f: Zeile mit _ als Lücke, text, gross, bild, p: Porträt, tafel: [[…]], vor: [Töne vor der Antwort], ton: Ton nach der Antwort }
const T = KACHEL.trainings; let W, S, ARTIKEL, POOL, aktuell;
const setze = t => { const q = KACHEL.pools?.[t?.pool] || KACHEL; if (!q.woerter || W === q.woerter) return; W = q.woerter; S = q.szenen; POOL = q.silben ? W.filter(x => x.s?.length > 1) : W; ARTIKEL = ['der', 'das', 'die', 'ein', 'eine'].filter(a => W.some(x => art(x) === a)); };   // ARTIKEL: was in dieser Kachel vorkommt
const main = document.querySelector('main'), kopf = document.querySelector('header'), fuss = document.body.appendChild(document.createElement('footer')), stand = document.createElement('div'), RUNDE = 8; stand.className = 'stand'; kopf.after(stand);   // Fortschritt steht oben (stand) und unten (fuss)
const ico = (d, b = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const JA = ico('M5 12.5l4.5 4.5L19 7.5', 3), NEIN = ico('M6 6l12 12M18 6L6 18', 3), PFEIL = ico('M5 12h14M13 6l6 6-6 6'), ZURUECK = ico('M15 5l-7 7 7 7'), NOCHMAL = ico('M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5');
const mische = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// Antworten mischen, die richtige steht vorn in der Liste. Reiner Zufall legt sie manchmal mehrmals hintereinander an die gleiche Stelle (User, 28.12.2026). Darum kommt in einer Runde jede Stelle etwa gleich oft dran und höchstens zweimal nacheinander
const PLAETZE = {}, ZULETZT = [], verteile = l => { const n = l.length, p = PLAETZE[n] ??= { offen: [] }, dreimal = i => ZULETZT.length === 2 && ZULETZT.every(j => j === i); if (n < 2) return l;
  if (p.offen.every(dreimal)) p.offen.push(...mische([...Array(n * (n < 4 ? 2 : 1)).keys()].map(i => i % n))); const i = p.offen.splice(p.offen.findIndex(i => !dreimal(i)), 1)[0]; ZULETZT.push(i); if (ZULETZT.length > 2) ZULETZT.shift();
  const r = mische(l.slice(1)); r.splice(i, 0, l[0]); return r; };
// Bausteine: alles ist eine Karte
const art = x => x.e || x.a, ganz = x => `${art(x)} ${x.w}`.trim();   // ein und eine, sonst der, das, die
const tagZeit = y => y.replace(/^(MO|DI|MI|DO|FR|SA|SO) (?=\d\d:)/, '<span class="wtag">$1 </span>');   // «DI 16:00»: die Uhrzeiten stehen bündig untereinander (User, 28.12.2026)
const farbe = x => x.fa || x.a, kurz = x => x.k ?? x.z;   // fa: eigene Farbe für die Mehrzahl, wie im Buch
const wort = x => `<span class="wort${x.w.includes('\u00AD') || !x.a && x.w.includes(' ') ? ' lang' : ''}">${x.a ? `<span class="${farbe(x)}">${art(x)}</span> ` : ''}<span>${x.w}</span></span>`, img = (b, klasse = '') => `<img src="${b}" alt=""${/\/foto_/.test(b) ? ' class="foto"' : klasse}>`, foto = x => x.bild ? img(x.bild) : `<span class="zahl">${kurz(x)}</span>`;   // bei Zahlen und Wochentagen steht die Ziffer oder «Mo» am Platz des Fotos
const karte = (innen, klasse = '', el = 'button', label = '') => `<${el} class="karte ${klasse}"${label ? ` aria-label="${label}"` : ''}>${innen}</${el}>`;
const fotokarte = (x, i) => karte(foto(x), '', 'button', x.bild ? `Foto ${i + 1}` : `${kurz(x)}`), zahlen = n => `<span class="zahlen">${Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join('')}</span>`;
const passe = () => main.querySelectorAll('.wort').forEach(w => { const p = w.parentElement, l = p.matches('.liste .karte') ? p.clientWidth * (innerWidth < 350 ? .66 : .58) - 6 : p.clientWidth - 12; let g = parseFloat(getComputedStyle(w).fontSize); while (w.scrollWidth > l && g > 11) w.style.fontSize = --g + 'px'; }) || main.querySelectorAll('.zeile').forEach(z => { let g = parseFloat(getComputedStyle(z).fontSize); while (z.scrollWidth > z.clientWidth && g > 13) z.style.fontSize = --g + 'px'; });   // lange Wörter etwas kleiner
// Wortzeile über den Antworten: Artikel und Silben, was fehlt, ist ein graues Feld
const BOGEN = '<svg viewBox="0 0 20 5" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1Q10 7 19 1"/></svg>', LUECKE = '<span class="luecke"></span>', artikel = (a, text = a) => `<span class="${a}">${text}</span>`;
const zeile = innen => `<p class="zeile${innen.includes('\u00AD') ? ' klein' : ''}">${innen}</p>`, silben = (x, da) => `<span class="silben">${x.s.map((y, i) => `<span>${da(i) ? y : LUECKE}${BOGEN}</span>`).join('')}</span>`, bild = x => `<div class="bild">${foto(x)}</div>`;
const einmal = l => [...new Set(l)];
const KOPFZEILE = z => z.some(c => c === '' || ['Uhr', 'Tag', 'Zeit', 'Beruf'].includes(c));   // Ist die erste Zeile einer Tafel die Kopfzeile? Eine leere Zelle oder eines dieser Wörter, sonst beginnt sie gleich mit den Angaben
const andere = (x, n) => mische(W.filter(y => y !== x)).sort((p, q) => !!x.nah?.includes(q.z) - !!x.nah?.includes(p.z)).slice(0, n);   // nah: was man leicht verwechselt, ist immer dabei (13 und 30)

// Geschichte: Szenenbild, Satzkarten, Bild mit Kernsatz
const szene = i => `<div class="szene"><img src="${S[i].bild}" alt=""></div>`, satz = x => karte(`${x.p ? `<img class="kopf" src="${x.p}" alt="">` : ''}<span class="satz">${x.w}</span>`, x.p ? 'person' : ''), saetze = i => W.filter(x => x.szene === i), kern = i => saetze(i)[S[i].kern];
const szenenkarte = (i, innen = LUECKE) => karte(`<img src="${S[i].bild}" alt="">${innen}`, 'breit', 'button', `Bild ${i + 1}`), kernsatz = i => `<span class="satz">${kern(i).w}</span>`;
const mitBild = () => !!S?.[0]?.bild;   // Geschichte mit Bildern, sonst ein Gespräch

// Bewegung nur, wo sie etwas zeigt: neue Aufgabe, Foto rückt zum Wort, «jetzt weiter». Wer am Handy Bewegungen abstellt, sieht keine
const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), bewege = (e, bilder, ms = 260, warte = 0) => { if (e && !ruhig.matches) e.animate(bilder, { duration: ms, delay: warte, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'backwards' }); };
const herein = () => main.querySelectorAll('.bild, .szene, .antworten :is(.karte, .zeilen), .liste .karte').forEach((e, i) => bewege(e, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 280, i * 30));

// ---------- Ton: ein einziges Audio, das iPhone gibt es nach dem ersten Tippen frei ----------
const ton = new Audio(); let lauf = 0;
// Schlechtes Netz: Ein Foto, das nicht geladen hat, wird bis zu dreimal nachgeladen
document.addEventListener('error', e => { const b = e.target, n = +(b.dataset?.neu || 0); if (b.tagName === 'IMG' && n < 3) setTimeout(() => { b.dataset.neu = n + 1; b.src = b.src.split('?')[0] + '?' + (n + 1); }, 400 * (n + 1)); }, true);
const lade = x => { if (!x || x.da) return; x.da = 1; [x.bild, x.p, x.r, ...(x.x || [])].forEach(b => { if (/\.(jpg|svg)$/.test(b)) new Image().src = b; }); x.vor?.forEach(lade); if (x.ton) fetch(x.ton).then(r => r.blob()).then(b => x.ton = URL.createObjectURL(b)).catch(() => {}); };
const ladeAlle = q => { q.woerter?.forEach(lade); q.szenen?.forEach(lade); };
const stopp = () => { lauf++; ton.pause(); document.querySelector('.ton')?.classList.remove('an'); };
async function spiele(...l) { return spieleAlle(l); }
async function spieleAlle(l, dabei) {   // true: alles bis zum Schluss gespielt. dabei(i): welches Wort gerade kommt
  stopp(); const ich = lauf, knopf = document.querySelector('.ton'); knopf?.classList.add('an');
  for (const [i, x] of l.entries()) {
    dabei?.(i);
    const ok = await new Promise(f => { ton.onended = () => f(true); ton.onerror = () => f(false); ton.src = x.ton; ton.play().catch(() => f(false)); });
    if (ich !== lauf) return false; if (!ok) break;
    if (i < l.length - 1) await new Promise(f => setTimeout(f, 250)); if (ich !== lauf) return false;
  }
  knopf?.classList.remove('an'); return true;
}

// ---------- Aufgaben: oben Foto oder Zahlen und die Antworten, unten immer gestapelt Ohr (hören) und Pfeil (weiter), nur Icons ----------
// Keine sichtbare Anweisung (Wunsch vom 23.12.2026), die Frage bleibt für Vorleseprogramme. Gefüllt ist immer nur der Knopf, der als Nächstes dran ist
const rahmen = (t, antworten, art = '', oben = '', tonDa = true) => { main.ariaLabel = t.frage; main.innerHTML = `${oben}<div class="antworten ${art}">${antworten.join('')}</div><div class="knoepfe"><button class="knopf ton voll" aria-label="Hören"${tonDa ? '' : ' disabled'}>${PIK.hoeren}</button><button class="knopf voll weiter" aria-label="Weiter" disabled>${PFEIL}</button></div>`; passe(); herein(); return main.querySelector('.ton'); };
let geloest = () => {};   // füllt das nächste Feld im Balken
const weiter = (fehler, fertig) => { geloest(!fehler); const [h, b] = main.querySelectorAll('.knopf'); h.disabled = false; b.onclick = () => fertig(!fehler);
  // Gesperrt, solange das Audio zur richtigen Antwort läuft. Bleibt der Ton 3 Sekunden stehen (schlechtes Netz, Anruf), geht es trotzdem weiter
  const frei = () => { h.classList.remove('voll'); b.disabled = false; bewege(b.firstElementChild, [{ transform: 'none' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 500, 100); };
  queueMicrotask(() => { if (!h.classList.contains('an')) return frei(); let stelle = '', seit = Date.now();
    const uhr = setInterval(() => { const jetzt = ton.src + ton.currentTime; if (jetzt !== stelle) { stelle = jetzt; seit = Date.now(); } if (!b.isConnected) clearInterval(uhr); else if (!h.classList.contains('an') || Date.now() - seit > 3000) { clearInterval(uhr); frei(); } }, 50); }); };
const falsch = b => { b.classList.add('falsch', 'nein'); b.insertAdjacentHTML('beforeend', `<span class="marke">${NEIN}</span>`); b.disabled = true; };
const richtig = (b, x, text = JA, mitFoto = true) => { const allein = !x.bild && x.z?.toLowerCase?.() === x.w; /* Buchstaben: der kleine darunter braucht es nicht (User, 28.12.2026) */ const vorher = b.querySelector('img, .zahl')?.getBoundingClientRect(); b.className = 'karte richtig' + (mitFoto && !allein ? ' mit' : ''); b.innerHTML = `${mitFoto ? foto(x) : ''}${allein ? '' : wort(x)}<span class="marke">${text}</span>`; b.setAttribute('aria-label', ganz(x)); b.onclick = () => spiele(x); passe();
  if (mitFoto && vorher) { const e = b.querySelector('img, .zahl'), n = e.getBoundingClientRect(); bewege(e, [{ transform: `translate(${(vorher.left + vorher.right - n.left - n.right) / 2}px, ${(vorher.top + vorher.bottom - n.top - n.bottom) / 2}px) scale(${vorher.height / n.height})` }, { transform: 'none' }], 320); if (!allein) bewege(b.querySelector('.wort'), [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], 260, 120); }
};
const restWeg = l => l.forEach(b => { if (!b.classList.contains('richtig')) { b.disabled = true; b.classList.add('weg'); } });
const kurzFalsch = b => { falsch(b); setTimeout(() => { b.classList.remove('falsch', 'nein'); b.querySelector('.marke').remove(); b.disabled = false; }, 600); };
const geschafft = e => { e.classList.add('geschafft'); e.insertAdjacentHTML('beforeend', `<span class="marke">${JA}</span>`); bewege(e.lastElementChild, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], 260, 260); };   // der ganze Satz oder das ganze Wort steht richtig da
const gruen = (b, text = JA) => { b.classList.remove('falsch', 'nein'); b.classList.add('richtig'); b.insertAdjacentHTML('beforeend', `<span class="marke">${text}</span>`); };
const einreihen = b => {   // eine gewählte Zeile rutscht nach oben, hinter die schon gewählten: die Liste steht am Schluss in der richtigen Reihenfolge (User, 28.12.2026)
  const k = [...b.parentElement.children], vorher = k.map(e => e.getBoundingClientRect().top), ziel = k.find(e => e !== b && !e.classList.contains('richtig')), aktiv = document.activeElement === b;
  if (!ziel || k.indexOf(ziel) > k.indexOf(b)) return; b.parentElement.insertBefore(b, ziel); if (aktiv) b.focus({ preventScroll: true });
  k.forEach((e, i) => { const d = vorher[i] - e.getBoundingClientRect().top; if (d) bewege(e, [{ transform: `translateY(${d}px)`, ...(e === b ? { zIndex: 3, background: '#fff' } : {}) }, { transform: 'none', ...(e === b ? { zIndex: 3, background: '#fff' } : {}) }], 360); });
};
const fuelle = (luecke, innen, von) => { const a = von.querySelector('.wort').getBoundingClientRect(); luecke.outerHTML = `<span class="neu">${innen}</span>`; const e = main.querySelector('.neu'), z = e.getBoundingClientRect(); e.className = 'da'; bewege(e, [{ transform: `translate(${(a.left + a.right - z.left - z.right) / 2}px, ${(a.top + a.bottom - z.top - z.bottom) / 2}px)` }, { transform: 'none' }], 320); };   // die Antwort fliegt von der Karte in die Lücke
function waehlen(x, liste, fertig, ziel = x, treffer = b => richtig(b, x, JA, !b.querySelector('.wort')), danach = () => spiele(x)) {
  const k = [...main.querySelectorAll('.antworten .karte')]; let fehler = 0;
  k.forEach((b, i) => b.onclick = () => { if (liste[i] !== ziel) { fehler++; return falsch(b); } treffer(b); restWeg(k); weiter(fehler, fertig); danach(); });
}
const ARTEN = {
  hoeren(x, t, fertig) {   // Ton → Foto
    const l = verteile([x, ...andere(x, 5)]); rahmen(t, l.map(fotokarte)).onclick = () => spiele(x); waehlen(x, l, fertig); spiele(x);
  },
  lesen(x, t, fertig) {   // Foto → Wort. Den Ton gibt es erst zur Antwort
    const l = verteile([x, ...andere(x, 3)]); stopp(); rahmen(t, l.map(y => karte(wort(y))), 'worte', t.ton ? '' : bild(x), !!t.ton).onclick = () => spiele(x);   // mit t.ton: hören, dann das Wort wählen
    waehlen(x, l, fertig); if (t.ton) spiele(x);
  },
  zahl(x, t, fertig) {   // Zahlwort lesen → Ziffer
    const l = verteile([x, ...andere(x, 3)]); stopp(); rahmen(t, l.map(fotokarte), '', `<div class="oben"><p class="gross">${x.w}</p></div>`, false).onclick = () => spiele(x);
    waehlen(x, l, fertig);
  },
  tippen(x, t, fertig) {   // Zahl hören (t.ton) oder als Wort lesen und mit Ziffern schreiben. x.tipp: Preis, Uhrzeit oder Telefonnummer, Punkt und Doppelpunkt stehen schon da. x.tag: zuerst den Wochentag antippen
    const vorlage = [...(x.tipp ?? String(x.z))], soll = [...(x.tag ? [x.tag] : []), ...vorlage.filter(c => /\d/.test(c))], lang = soll.length > 6, LOESCHEN = ico('M21 5H9l-6 7 6 7h12zM17 9.5l-5 5M12 9.5l5 5', 2); let hat = [], fehler = 0, da = false, tage; if (!t.ton) stopp();
    rahmen(t, [], 'ziffern', `<div class="oben">${t.ton ? '' : `<p class="gross">${x.w}</p>`}<p class="eingabe${lang ? ' lang' : x.tag ? ' mit-tag' : ''}"></p></div>`, !!t.ton).onclick = () => spiele(x);
    const p = main.querySelector('.eingabe'), f = main.querySelector('.antworten'), feld = (i, klasse = '') => `<i class="${klasse}${i === hat.length ? ' jetzt' : ''}">${hat[i] ?? ''}</i>`;
    const male = () => { let n = x.tag ? 1 : 0; p.innerHTML = (x.davor ? `<b class="davor">${x.davor}</b>` : '') + (x.tag ? feld(0, 'tag') : '') + vorlage.map(c => /\d/.test(c) ? feld(n++) : `<b>${c}</b>`).join(''); tasten(); };
    const tasten = () => { const w = !!x.tag && !hat.length; if (w === tage) return; tage = w; f.classList.toggle('tage', w); f.innerHTML = (w ? ['MO', 'DI', 'MI', 'DO', 'FR', 'SA'] : [...'123456789', '', '0', 'x']).map(c => c === '' ? '<span></span>' : karte(c === 'x' ? LOESCHEN : `<span class="wort">${c}</span>`, '', 'button', c === 'x' ? 'Löschen' : c)).join(''); f.querySelectorAll('.karte').forEach(b => b.onclick = () => tippe(b.textContent.trim())); };
    const tippe = c => {
      if (da || p.classList.contains('nein')) return; if (!c) { hat.pop(); return male(); } hat.push(c); male(); if (hat.length < soll.length) return;
      const erste = hat.findIndex((c, i) => c !== soll[i]); if (erste >= 0 && ++fehler < 3) { p.classList.add('nein'); setTimeout(() => { p.classList.remove('nein'); hat = lang ? hat.slice(0, erste) : []; male(); if (t.ton) spiele(x); }, 800); return; }   // bei langen Nummern bleibt stehen, was vor dem ersten Fehler richtig ist
      da = true; hat = soll; male(); p.classList.add('richtig'); f.querySelectorAll('.karte').forEach(b => { b.disabled = true; b.classList.add('weg'); }); weiter(fehler, fertig); spiele(x);
    }; male(); if (t.ton) spiele(x);
  },
  merken(x, t, fertig, n) {   // Töne → Fotos in der gleichen Reihenfolge. Die Zahlen zeigen, welches Wort gerade kommt
    const folge = [x, ...andere(x, n - 1)], l = mische([...folge, ...mische(W.filter(y => !folge.includes(y))).slice(0, 6 - n)]); let k = 0, fehler = 0;
    const knopf = rahmen(t, l.map(fotokarte), '', zahlen(n));
    const f = main.querySelector('.antworten'), alle = [...f.children], z = [...main.querySelectorAll('.zahlen i')], jetzt = i => z.forEach((e, j) => e.classList.toggle('jetzt', i === j));
    const vor = async () => { const offen = k < n; f.inert = offen; f.classList.toggle('zu', offen); if (await spieleAlle(folge, jetzt)) { jetzt(k); f.inert = false; f.classList.remove('zu'); } }; knopf.onclick = vor;
    alle.forEach((b, i) => b.onclick = () => {
      if (l[i] !== folge[k]) { fehler++; return kurzFalsch(b); }
      z[k].classList.add('voll'); richtig(b, l[i], String(++k)); jetzt(k); if (k < n) return b.onclick = null;
      restWeg(alle); alle.forEach((c, j) => { if (folge.includes(l[j])) c.onclick = () => spiele(l[j]); }); weiter(fehler, fertig); spieleAlle(folge, jetzt).then(ok => ok && jetzt(-1));
    }); vor();
  },
  artikel(x, t, fertig) {   // Foto und Wort → der, das, die oder ein, eine. Mit t.ton hört man den Artikel zuerst, mit t.paar steht «der Stuhl» darüber (der → ein, das → ein, die → eine)
    const l = ARTIKEL, k = rahmen(t, l.map(a => karte(`<span class="wort">${artikel(a)}</span>`)), l.length > 2 ? 'worte drei' : 'worte', bild(x) + (t.paar ? `<p class="zeile paar">${artikel(x.a)}<span>${x.w}</span>${LUECKE}<span>${x.w}</span></p>` : zeile(`${LUECKE} ${x.w}`)), !!t.ton); k.onclick = () => spiele(x);
    waehlen(x, l, fertig, art(x), b => { gruen(b); fuelle(main.querySelector('.luecke'), artikel(farbe(x), art(x)), b); }); t.ton ? spiele(x) : stopp();
  },
  suchen(x, t, fertig) {   // Artikel → drei Fotos. Die Felder neben dem Artikel zeigen, wie viele noch fehlen, und nehmen das gefundene Wort auf
    const l = mische([...x.drei, ...mische(W.filter(y => art(y) !== x.a)).slice(0, 3)]), da = []; let fehler = 0; stopp();
    rahmen(t, l.map(fotokarte), '', zeile(`${artikel(x.a)} <span class="zahlen">${'<i></i>'.repeat(3)}</span>`), false).onclick = () => spieleAlle(da);
    const k = [...main.querySelectorAll('.antworten .karte')];
    k.forEach((b, i) => b.onclick = () => {
      if (art(l[i]) !== x.a) { fehler++; return falsch(b); }
      const z = main.querySelectorAll('.zahlen i')[da.length]; z.classList.add('voll'); z.textContent = l[i].w.replaceAll('\u00AD', ''); da.push(l[i]); richtig(b, l[i]); spiele(l[i]); if (da.length === 3) { restWeg(k); weiter(fehler, fertig); }
    });
  },
  reihe(x, t, fertig, rueck) {   // Zahlenstrahl mit leeren Kreisen: vier Zahlen hören, dann stoppt es, die fünfte wählen. Rückwärts läuft es von rechts nach links. Ziffern sieht man erst nach der Antwort
    const n = W.indexOf(x), folge = rueck ? W.slice(n, n + 5).reverse() : W.slice(n - 4, n + 1), platz = i => rueck ? 4 - i : i, l = verteile([x, ...mische(W.filter(y => y !== x).sort((p, q) => Math.abs(W.indexOf(p) - n) - Math.abs(W.indexOf(q) - n)).slice(0, 4)).slice(0, 3)]); let da = false;
    const knopf = rahmen(t, l.map(y => karte(`<span class="wort">${kurz(y)}</span>`)), 'worte', `<p class="reihe">${folge.map((_, i) => `<i>${i === platz(4) ? LUECKE : ''}</i>`).join('')}</p>`);
    const f = main.querySelector('.antworten'), k = [...main.querySelectorAll('.reihe i')], jetzt = i => k.forEach((e, j) => { e.classList.toggle('jetzt', j === platz(i)); if (!da) e.classList.toggle('war', (rueck ? 4 - j : j) < i); });
    const vor = async () => { f.inert = !da; f.classList.toggle('zu', !da); if (await spieleAlle(da ? folge : folge.slice(0, 4), jetzt)) { jetzt(da ? -1 : 4); f.inert = false; f.classList.remove('zu'); } }; knopf.onclick = vor;
    waehlen(x, l, fertig, x, b => {
      da = true; gruen(b); fuelle(main.querySelector('.luecke'), kurz(x), b); k[platz(4)].classList.add('voll');
      folge.slice(0, 4).forEach((y, i) => { const e = k[platz(i)]; e.innerHTML = `<span>${kurz(y)}</span>`; bewege(e.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], 260, 200 + i * 60); });
    }, vor); vor();
  },
  mitlesen(x, t, fertig) {   // Bild und zwei Sätze. Der Satz, den man gerade hört, ist hinterlegt. Antippen: diesen Satz nochmals hören. Weiter geht immer
    const l = x.saetze, vor = rahmen(t, l.map(y => `<button class="zeilen${y.p ? ' blase' + (y.rechts ? ' rechts' : '') : ''}">${y.p ? `<img class="kopf" src="${y.p}" alt="">` : ''}<span class="satz">${y.w}</span></button>`), 'saetze lesen' + (mitBild() ? '' : ' gespraech'), mitBild() ? szene(x.szene) : ''), z = [...main.querySelectorAll('.zeilen')], w = main.querySelector('.weiter'); let da = false;
    const jetzt = i => z.forEach((e, j) => e.classList.toggle('jetzt', i === j)), los = () => { if (!da) weiter(0, fertig); da = true; w.classList.add('voll'); };
    const alle = async () => { if (await spieleAlle(l, jetzt)) { jetzt(-1); los(); } }; vor.onclick = alle; z.forEach((e, j) => e.onclick = async () => { jetzt(j); if (await spiele(l[j])) jetzt(-1); });
    w.disabled = false; w.classList.remove('voll'); w.onclick = () => { los(); fertig(true); }; alle();
  },
  passt(x, t, fertig) {   // Bild → Satz. Falsch sind nur Sätze, die sicher nicht zum Bild passen. Den Ton gibt es erst zur Antwort
    const l = verteile([x, ...mische([...W.filter(y => y.szene !== x.szene && !y.auch.includes(x.szene)), ...(S[x.szene].falsch ? [{ w: S[x.szene].falsch }] : [])]).slice(0, 2)]); stopp(); rahmen(t, l.map(satz), 'saetze', szene(x.szene), false).onclick = () => spiele(x);
    waehlen(x, l, fertig, x, b => gruen(b));
  },
  zuviel(x, t, fertig) {   // Satz mit einem Wort zu viel: antippen, es verschwindet, der richtige Satz bleibt stehen
    stopp(); rahmen(t, x.teile.map(w => karte(`<span class="satz">${w}</span>`)), 'teile', x.szene == null ? '' : szene(x.szene), false).onclick = () => spiele(x);
    const f = main.querySelector('.antworten'), k = [...f.children]; let fehler = 0;
    k.forEach((b, i) => b.onclick = () => {
      if (i !== x.viel) { fehler++; return kurzFalsch(b); }
      f.style.height = f.offsetHeight + 'px'; const vorher = k.map(e => e.getBoundingClientRect()); b.remove(); f.classList.add('fertig');
      k.forEach((e, j) => { if (e === b) return; e.disabled = true; const n = e.getBoundingClientRect(); bewege(e, [{ transform: `translate(${vorher[j].left - n.left}px, ${vorher[j].top - n.top}px)` }, { transform: 'none' }], 380); });
      geschafft(f); weiter(fehler, fertig); spiele(x);
    });
  },
  folge(x, t, fertig) {   // Szene hören, dann die Sätze der Reihe nach antippen. Zum Schluss die drei Bilder
    const bilder = x.szene == null, folge = bilder ? S.map((_, i) => i) : saetze(x.szene), l = mische(folge); let n = 0, fehler = 0; if (l.every((y, i) => y === folge[i])) l.reverse();
    const knopf = rahmen(t, l.map(y => bilder ? szenenkarte(y) : satz(y)), bilder ? 'szenen' : 'saetze', bilder || !mitBild() ? '' : szene(x.szene)), f = main.querySelector('.antworten'), k = [...f.children], ton = bilder ? W : folge;
    const vor = async () => { const zu = !bilder && n < folge.length; f.inert = zu; f.classList.toggle('zu', zu); if (await spieleAlle(ton)) { f.inert = false; f.classList.remove('zu'); } }; knopf.onclick = vor;
    k.forEach((b, i) => b.onclick = () => {
      if (l[i] !== folge[n]) { fehler++; return kurzFalsch(b); }
      b.onclick = null; if (bilder) { b.querySelector('.luecke').outerHTML = kernsatz(l[i]); bewege(b.querySelector('.satz'), [{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], 260); }
      gruen(b, String(++n)); einreihen(b); if (n < folge.length) return; k.forEach((c, j) => c.onclick = () => bilder ? spieleAlle(saetze(l[j])) : spiele(l[j])); weiter(fehler, fertig); if (!bilder) stopp();
    }); bilder ? stopp() : vor();
  },
  klopfen(x, t, fertig) {   // Foto sehen, Wort hören und klopfen → ein bis vier Bögen. Das geschriebene Wort kommt erst, wenn die Antwort stimmt
    const l = [1, 2, 3, 4]; rahmen(t, l.map(n => karte(`<span class="boegen">${BOGEN.repeat(n)}</span>`, '', 'button', `${n}`)), 'worte', bild(x) + zeile(`<span class="silben ganz"><span>${LUECKE}</span></span>`)).onclick = () => spiele(x);
    waehlen(x, l, fertig, x.s.length, b => {
      gruen(b); main.querySelector('.silben').outerHTML = silben(x, () => true); main.querySelectorAll('.silben svg').forEach((e, i) => bewege(e, [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'none' }], 260, 250 + i * 220));
    }); spiele(x);
  },
  silbe(x, t, fertig) {   // eine Silbe fehlt, die erste oder die letzte. Zur Auswahl stehen Silben von der gleichen Stelle
    const vorn = Math.random() < .5, an = y => vorn ? y.s[0] : y.s.at(-1), l = verteile([an(x), ...einmal(mische(POOL.filter(y => y !== x)).map(an)).filter(y => y !== an(x)).slice(0, 3)]);
    rahmen(t, l.map(y => karte(`<span class="wort">${y}</span>`)), 'worte', bild(x) + zeile(`${silben(x, i => i !== (vorn ? 0 : x.s.length - 1))}`)).onclick = () => spiele(x);
    waehlen(x, l, fertig, an(x), b => { gruen(b); fuelle(main.querySelector('.luecke'), an(x), b); }); spiele(x);
  },
  bauen(x, t, fertig) {   // Silben in der richtigen Reihenfolge antippen, ein oder zwei sind zu viel
    const fremd = einmal(mische(POOL.filter(y => y !== x)).flatMap((y, i) => i % 2 ? y.s[0] : y.s.at(-1))).filter(y => !x.s.includes(y)), l = mische([...x.s, ...fremd.slice(0, 4 - x.s.length)]); let n = 0, fehler = 0;
    rahmen(t, l.map(y => karte(`<span class="wort">${y}</span>`)), 'worte', bild(x) + zeile(`${silben(x, () => false)}`)).onclick = () => spiele(x);
    const k = [...main.querySelectorAll('.antworten .karte')];
    k.forEach((b, i) => b.onclick = () => {
      if (l[i] !== x.s[n]) { fehler++; return kurzFalsch(b); }
      b.onclick = null; gruen(b, String(++n)); fuelle(main.querySelector('.luecke'), l[i], b); if (n === x.s.length) { restWeg(k); weiter(fehler, fertig); spiele(x); }
    }); spiele(x);
  },
  wahl(x, t, fertig) {   // oben eine Frage (Satz, Foto, Person, Tafel, Uhrzeit), unten zwei bis vier Antworten: Wörter, Sätze oder Fotos. Mit t.ton hört man zuerst etwas, mit t.stumm gibt es keinen Ton und kein Ohr
    const l = verteile([x.r, ...mische(x.x).slice(0, 3)]), bilder = /\.jpg$/.test(x.r), getan = x.r.startsWith('<span class="getan'), zeichen = x.r.startsWith('<'), text = l.map(y => y.replace(/<[^>]+>/g, '')), breit = Math.max(...text.map(y => y.length)), vor = x.vor || [x], hoer = () => spieleAlle(vor);
    const frage = !x.p && /\?/.test(x.text || '') && x.text;   // eine echte Frage steht ganz oben, statt der allgemeinen Anweisung und ohne Wiederholung darunter
    const oben = [x.tafel && `<table class="tafel">${x.tafel.map((z, i) => `<tr${!i && KOPFZEILE(z) ? ' class="kopfzeile"' : ''}>${z.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`, x.p && (x.text ? `<p class="rede"><img class="kopf" src="${x.p}" alt=""><span class="satz">${x.text}</span></p>` : `<div class="portraet"><img src="${x.p}" alt=""></div>`), !x.p && x.text && !frage && `<p class="frage-zeile satz">${x.text}</p>`, x.bild && bild(x), x.zeichen && `<div class="zeichen">${x.zeichen}</div>`, x.gross && `<p class="gross">${x.gross}</p>`].filter(Boolean).join(''), mitLuecke = innen => `<span>${x.f.replace(/_([.?!]?)/, (_, p) => p ? `<span class="schluss">${innen}${p}</span>` : innen)}</span>${x.von ? `<img class="kopf" src="${x.von}" alt="">` : ''}`, lueckensatz = x.f ? `<p class="zeile lueckensatz${/_\p{L}|\p{L}_/u.test(x.f) ? ' wortteil' : ''}${x.von ? ' antwort' : ''}">${mitLuecke(LUECKE)}</p>` : '', buehne = x.f && x.bild && !x.tafel && !x.p && !x.text && !x.gross ? bild(x) : oben && `<div class="oben">${oben}</div>`;   // der Lückensatz steht unter der Bühne, nicht im Rahmen
    const name = y => { const n = y.match(/figur_(\p{L})(\p{L}+)\.jpg$/u), w = n && n[1].toUpperCase() + n[2]; return x.tafel?.flat().includes(w) ? w : ''; };   // steht der Name in der Tafel, gehört er auch unter das Foto
    const kurze = zeichen || breit <= (l.length === 3 ? 7 : 13);   // drei lange Antworten stehen untereinander, sonst bliebe eine Karte allein
    const knopf = rahmen(frage ? { ...t, frage } : t, l.map(y => bilder ? karte(img(y) + (name(y) ? `<span class="name">${name(y)}</span>` : ''), /figur_/.test(y) ? 'figur' + (name(y) ? ' mit-name' : '') : '', 'button', name(y) || 'Foto') : getan ? karte(y) : karte(`<span class="${kurze ? 'wort' : 'satz'}${/^[.?!]$/.test(y) ? ' satzzeichen' : ''}">${tagZeit(y)}</span>`)), bilder || getan ? '' : kurze ? 'worte' + (l.length === 3 ? ' drei' : '') : 'saetze', buehne + lueckensatz + (x.danach ? `<p class="zeile danach" style="visibility:hidden">${x.danach}</p>` : ''), !!t.ton); knopf.hidden = !!t.stumm;
    const zl = main.querySelector('.lueckensatz'); if (zl) { const leer = zl.innerHTML, hoch = () => zl.firstElementChild.offsetHeight, setz = w => { zl.style.setProperty('--luecke', w + 'px'); return hoch(); };
      if (zl === main.firstElementChild) {   // allein im Rahmen: so gross wie die anderen Wörter im Rahmen, wenn alle Sätze der Übung auf eine Zeile passen
        const passt = () => W.every(y => !y.f || [y.r, ...y.x].every(w => { zl.innerHTML = `<span>${y.f.replace('_', `<span class="da mass">${w}</span>`)}</span>`; return hoch() < parseFloat(getComputedStyle(zl).fontSize) * 1.8; }));
        for (const g of ['gross', 'mittel', '']) { zl.classList.remove('gross', 'mittel'); if (g) zl.classList.add(g); if (!g || passt()) break; } zl.innerHTML = leer; }
      let breite = Math.ceil(Math.max(...[x.r, ...x.x].map(w => { zl.innerHTML = `<span class="da mass">${w}</span>`; return zl.firstChild.getBoundingClientRect().width; }))); zl.innerHTML = leer; const niedrig = setz(44); while (setz(breite) > niedrig && breite > 48) breite -= 4; }   // die Linie ist so lang wie die längste Antwort (verrät nichts), aber nie so lang, dass sie allein auf eine neue Zeile rutscht
    const z = main.querySelector('.lueckensatz'); if (z) { const h = z.offsetHeight, leer = z.innerHTML; z.innerHTML = mitLuecke(`<span class="da">${x.r}</span>`); z.style.minHeight = Math.max(h, z.offsetHeight) + 'px'; z.innerHTML = leer; }   // Platz für die Antwort freihalten, damit nichts springt
    knopf.onclick = () => t.ton && !main.querySelector('.weiter').onclick ? hoer() : spieleAlle(x.vor ? [...x.vor, ...(x.ton ? [x] : [])] : [x]);
    waehlen(x, l, fertig, x.r, b => { gruen(b); const dz = main.querySelector('.danach'); if (dz) dz.style.visibility = ''; const o = main.querySelector('.lueckensatz .luecke'); if (o) { b.querySelector('.satz')?.classList.add('wort'); fuelle(o, x.r, b); b.querySelector('.satz')?.classList.remove('wort'); } }, () => x.ton ? spiele(x) : 0); t.ton ? hoer() : stopp();
  },
  ordnen(x, t, fertig) {   // ohne Ton: Wörter oder Sätze der Reihe nach antippen. x.zuviel passt nicht dazu und verschwindet am Schluss
    const l = mische([...x.teile, ...(x.zuviel ? [x.zuviel] : [])]), kurze = l.every(y => y.length <= 13); let n = 0, fehler = 0; if (x.teile.every((y, i) => y === l[i])) l.reverse(); stopp();
    rahmen(t, l.map(y => karte(`<span class="${kurze ? 'wort' : 'satz'}">${y}</span>`)), kurze ? 'worte' : 'saetze', `<div class="oben"><div class="zeichen">${x.zeichen}</div></div>`, false).hidden = true; const k = [...main.querySelectorAll('.antworten .karte')];
    k.forEach((b, i) => b.onclick = () => { if (l[i] !== x.teile[n]) { fehler++; return kurzFalsch(b); } b.onclick = null; gruen(b, String(++n)); einreihen(b); if (n === x.teile.length) { restWeg(k); weiter(fehler, fertig); } });
  },
  anhoeren(x, t, fertig) {   // t.vorspiel: zuerst alles hören, dann kommen die Aufgaben dazu. Weiter geht immer
    const knopf = rahmen(t, [], 'leer', bild(x)), w = main.querySelector('.weiter'); let da = false;
    const los = () => { if (!da) weiter(0, fertig); da = true; w.classList.add('voll'); }, alles = async () => { if (await spiele(x)) los(); };
    knopf.onclick = alles; w.disabled = false; w.classList.remove('voll'); w.onclick = () => { los(); fertig(true); }; alles();
  },
  legen(x, t, fertig) {   // Wörter der Reihe nach antippen, oben entsteht der Satz. Der Punkt und der grosse Anfang zeigen, wo er aufhört und beginnt. Ein falscher Teil bleibt rot liegen, antippen legt ihn zurück (User, 28.12.2026)
    const l = mische(x.teile), liegt = x.teile.map(() => null), leer = y => `<span class="luecke">${y}</span>`; let fehler = 0; if (l.every((y, i) => y === x.teile[i])) l.reverse();   // liegt: welche Karte liegt auf welchem Platz
    rahmen(t, l.map(y => karte(`<span class="satz wort">${y}</span>`)), 'teile', `<p class="legen">${x.teile.map(leer).join(' ')}</p>`, !!t.ton).onclick = () => spiele(x);
    const satz = main.querySelector('.legen'); satz.style.minHeight = satz.offsetHeight + 'px';   // springt nicht, wenn der fertige Satz knapp auf eine Zeile weniger passt
    const k = [...main.querySelectorAll('.antworten .karte')], zurueck = j => {   // ein falscher Teil geht auf seine Karte zurück, der Platz ist wieder frei
      const b = k[liegt[j]], a = satz.children[j].getBoundingClientRect(); liegt[j] = null; satz.children[j].outerHTML = leer(x.teile[j]); b.disabled = false; b.classList.remove('benutzt');
      const w = b.querySelector('.wort'), z = w.getBoundingClientRect(); bewege(w, [{ transform: `translate(${(a.left + a.right - z.left - z.right) / 2}px, ${(a.top + a.bottom - z.top - z.bottom) / 2}px)` }, { transform: 'none' }], 320);
    };
    k.forEach((b, i) => b.onclick = () => {
      const j = liegt.indexOf(null); if (j < 0) return; liegt[j] = i; b.disabled = true; fuelle(satz.children[j], l[i], b); b.classList.add('benutzt');
      if (l[i] !== x.teile[j]) { fehler++; const e = satz.children[j]; e.classList.add('nein'); e.setAttribute('role', 'button'); e.setAttribute('aria-label', `${l[i]}: falsch, zurücklegen`); e.tabIndex = 0; e.onclick = () => zurueck(j); e.onkeydown = v => { if (v.key === 'Enter') zurueck(j); }; return; }
      if (liegt.every((c, m) => c !== null && l[c] === x.teile[m])) { geschafft(satz); weiter(fehler, fertig); spiele(x); }
    });
    t.ton ? spiele(x) : stopp();
  },
  buchstabe(x, t, fertig) {   // ein Buchstabe fehlt. Zur Auswahl stehen ähnliche: Vokale bei Vokalen, sonst Konsonanten
    const w = [...x.w], vokal = c => /[aeiouäöü]/i.test(c), gross = c => c !== c.toLowerCase(), stellen = w.map((c, i) => i).filter(i => /[a-zäöü]/i.test(w[i])), i = mische(stellen.filter(i => vokal(w[i]) || /[bdgkptszfvw]/i.test(w[i])))[0], fremd = [...(vokal(w[i]) ? 'aeiouäöü' : 'bdgkptszfvwlmnr')].filter(c => c !== w[i].toLowerCase());
    const l = verteile([w[i], ...mische(fremd).slice(0, 3).map(c => gross(w[i]) ? c.toUpperCase() : c)]);
    rahmen(t, l.map(c => karte(`<span class="wort">${c}</span>`)), 'worte', bild(x) + zeile(`<span class="buchstaben">${w.map((c, j) => j === i ? LUECKE : c).join('')}</span>`)).onclick = () => spiele(x);
    waehlen(x, l, fertig, w[i], b => { gruen(b); fuelle(main.querySelector('.luecke'), w[i], b); }); spiele(x);
  },
  buchstaben(x, t, fertig) {   // das ganze Wort aus Buchstaben. Mit t.ton hört man es zuerst, sonst sieht man nur das Foto und zwei Buchstaben sind zu viel
    const w = [...x.w], klein = x.w.toLowerCase(), l = mische([...w, ...(t.ton ? [] : mische([...'aeiournstlmdk'].filter(c => !klein.includes(c))).slice(0, 2))]); let n = 0, fehler = 0;
    rahmen(t, l.map(c => karte(`<span class="wort">${c}</span>`)), 'tasten', (t.blind ? '' : bild(x)) + zeile(`<span class="buchstaben">${LUECKE.repeat(w.length)}</span>`), !!t.ton).onclick = () => spiele(x);
    const k = [...main.querySelectorAll('.antworten .karte')];
    k.forEach((b, i) => b.onclick = () => { if (l[i] !== w[n]) { fehler++; return kurzFalsch(b); } b.onclick = null; b.disabled = true; fuelle(main.querySelector('.luecke'), l[i], b); b.classList.add('benutzt'); if (++n === w.length) { geschafft(main.querySelector('.zeile')); restWeg(k.filter(c => !c.classList.contains('benutzt'))); weiter(fehler, fertig); spiele(x); } });
    t.ton ? spiele(x) : stopp();
  } };

// ---------- Ablauf ----------
let stapel = [], quelle;   // damit «Noch einmal» zuerst die Wörter bringt, die noch nicht dran waren
const ziehe = n => { const r = []; if (quelle !== POOL) { quelle = POOL; stapel = []; } n = Math.min(n, POOL.length); while (r.length < n) { if (!stapel.length) stapel = mische(POOL.filter(x => !r.includes(x))); r.push(stapel.pop()); } return r; };
const jeArtikel = () => { const l = mische(ARTIKEL); return Array.from({ length: 6 }, (_, i) => l[i % l.length]).map(a => ({ a, drei: mische(W.filter(x => art(x) === a)).slice(0, 3) })); };   // sechs Aufgaben, jeder Artikel gleich oft, nie direkt nacheinander
const zaehlen = () => { const r = mische(W.slice(0, -4)).slice(0, 4), v = mische(W.slice(4).filter(x => !r.includes(x))).slice(0, 4); return [...v.map(x => [x, false]), ...r.map(x => [x, true])]; };   // viermal vorwärts, dann viermal rückwärts zählen
const gemischt = () => { const g = [1, 2, 3, 4].map(n => mische(W.filter(x => x.s.length === n))).filter(l => l.length), r = []; while (r.length < Math.min(RUNDE, W.length)) for (const l of mische(g)) if (l.length && r.length < RUNDE) r.push(l.pop()); return mische(r); };   // nicht nur Wörter mit zwei Silben
const wuerfeln = t => { const l = [], schon = new Set(), m = mische(t.mix); for (let i = 0; l.length < 10 && i < 60; i++) { const q = m[i % m.length]; setze(q); const x = mische((q.art === 'silbe' || q.art === 'bauen' ? POOL : W).filter(y => !schon.has(y.w)))[0]; if (x) { schon.add(x.w); lade(x); l.push([x, undefined, q]); } } return l; };   // zehn Aufgaben aus allen Kacheln der Einheit, keine zweimal
const oben = (links, name, felder = 0) => { kopf.innerHTML = `${links}<h1>${KACHEL.zurueck ? `<b role="img" aria-label="Einheit ${KACHEL.einheit}">${KACHEL.einheit}</b>` : ''}${name}</h1><img src="${KACHEL.logo}" alt="Stationen">`; stand.innerHTML = fuss.innerHTML = felder ? `<div class="balken" aria-hidden="true">${'<i></i>'.repeat(felder)}</div>` : ''; };
const feldVoll = () => [stand, fuss].forEach(e => e.querySelector('i:not(.voll)')?.classList.add('voll'));
// Was in einer Runde drankommt. Ohne Eintrag: acht Wörter
const RUNDEN = {
  suchen: () => jeArtikel().map(x => [x]), reihe: () => zaehlen(), gemischt: t => wuerfeln(t), klopfen: () => gemischt().map(x => [x]), zuviel: () => ziehe(RUNDE).map(x => [x]),
  mitlesen: () => !mitBild() ? Array.from({ length: Math.ceil(W.length / 2) }, (_, i) => [{ saetze: W.slice(i * 2, i * 2 + 2) }]) : S.flatMap((_, i) => { const l = saetze(i), m = Math.floor(l.length / 2); return [l.slice(0, m), l.slice(m)].map(y => [{ szene: i, saetze: y }]); }),   // zwei Seiten pro Bild
  passt: () => { const l = S.map((_, i) => mische(saetze(i))); return Array.from({ length: RUNDE }, (_, i) => [l[i % l.length].pop()]); },   // Bilder abwechselnd
  folge: () => [...S.map((_, i) => [{ szene: i }]), ...(mitBild() ? [[{}]] : [])] };
const start = i => { const h = '#' + (i + 1); if (location.hash !== h) history[location.hash ? 'replaceState' : 'pushState'](null, '', h); training(i); };   // direkt im Tippen starten, sonst bleibt das iPhone stumm
function training(i) {
  if (window.EIGEN?.[T[i].art]) return EIGEN[T[i].art](T[i], i);   // Übung mit eigenem Ablauf (uhr.js)
  const t = T[i], nochmals = new Set(); setze(t); const l = t.laengen ? ziehe(t.laengen.length).map((x, j) => [x, t.laengen[j]]) : RUNDEN[t.art]?.(t) ?? ziehe(t.runde || RUNDE).map(x => [x]); let jetzt; if (t.vorspiel) l.unshift([t.vorspiel, undefined, { art: 'anhoeren', frage: t.vorspiel.frage }]);
  oben(`<button class="zurueck" aria-label="Zurück">${ZURUECK}</button>`, t.name, l.length); kopf.querySelector('.zurueck').onclick = () => history.back();
  geloest = ok => { if (ok || nochmals.has(jetzt)) feldVoll(); };   // ein Feld pro Wort. War etwas falsch, füllt es sich erst, wenn das Wort wiederkommt
  const naechste = () => { const a = aktuell = l.shift(); jetzt = a?.[0]; if (!a) return ende(i); const q = a[2] || t; setze(q); ARTEN[q.art](a[0], q, ok => { if (!ok && !nochmals.has(a[0])) { nochmals.add(a[0]); l.push(a); } naechste(); }, a[1]); };   // was falsch war, kommt am Schluss einmal wieder
  naechste();
}
function ende(i) {   // nur «Fertig!», dann noch einmal oder weiter
  stopp(); const n = T[i + 1];
  main.ariaLabel = ''; main.innerHTML = `<h2 class="frage">${PIK.gut}Fertig!</h2><div class="knoepfe"><button class="knopf" aria-label="Noch einmal">${NOCHMAL}</button>${n ? `<button class="knopf voll" aria-label="Weiter: ${n.name}">${PFEIL}</button>` : ''}</div>`; passe(); herein();
  const k = main.querySelectorAll('.knopf'); k[0].onclick = () => start(i); if (n) k[1].onclick = () => start(i + 1);
}
function auswahl() {
  stopp(); oben(KACHEL.zurueck ? `<a class="zurueck" href="${KACHEL.zurueck}" aria-label="Zurück">${ZURUECK}</a>` : `<b>${KACHEL.einheit}</b>`, KACHEL.titel);
  main.ariaLabel = ''; main.innerHTML = `<div class="auswahl">${T.map((t, i) => `${t.gruppe && t.gruppe !== T[i - 1]?.gruppe ? `<h2 class="gruppe">${t.gruppe}</h2>` : ''}<button class="karte wahl"><span class="links">${PIK[t.pik]}</span><strong>${t.name}</strong>${ico('M9 5l7 7-7 7')}</button>`).join('')}</div>`;
  main.querySelectorAll('.wahl').forEach((b, i) => b.onclick = () => start(i));
}
setze(); T.forEach(t => { if (!t.mix) ladeAlle(KACHEL.pools?.[t.pool] || KACHEL); });
const zeige = () => { const i = Number(location.hash.slice(1)); T[i - 1] ? training(i - 1) : auswahl(); };
addEventListener('popstate', zeige); if (location.hash) history.replaceState(null, '', location.pathname); auswahl(); document.fonts?.ready.then(passe);   // ohne Tippen spielt das Handy keinen Ton, darum immer mit der Auswahl beginnen
