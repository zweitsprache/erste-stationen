// Stationsseite: Stufe wählen (Adresse #1 bis #3) und bei Hörstationen die Tracks der Stufe abspielen. Es wird nichts gespeichert.
const stufen = [...document.querySelectorAll('.stufen button')], teile = [...document.querySelectorAll('.stufe')], spuren = [...document.querySelectorAll('.spur')], ton = new Audio(); let jetzt = null;
const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>', PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>';
const zeige = () => spuren.forEach(b => { const an = b === jetzt && !ton.paused; b.classList.toggle('laeuft', b === jetzt); b.querySelector('.links').innerHTML = an ? PAUSE : PLAY; b.setAttribute('aria-label', `${an ? 'Anhalten' : 'Hören'}: ${b.querySelector('strong').textContent}`); });
const fertig = () => { jetzt?.querySelector('i').style.removeProperty('width'); jetzt = null; ton.pause(); zeige(); };
const waehle = i => { fertig(); stufen.forEach((b, j) => { b.setAttribute('aria-pressed', i === j); teile[j].hidden = i !== j; }); }, ausAdresse = () => waehle(/^#[123]$/.test(location.hash) ? location.hash[1] - 1 : 0);
stufen.forEach((b, i) => b.onclick = () => { waehle(i); history.replaceState(null, '', '#' + (i + 1)); });
spuren.forEach(b => b.onclick = () => { if (b !== jetzt) { fertig(); jetzt = b; ton.src = b.dataset.ton; ton.play(); } else ton.paused ? ton.play() : ton.pause(); });
ton.onplay = ton.onpause = zeige; ton.onended = fertig; ton.ontimeupdate = () => { if (jetzt && ton.duration) jetzt.querySelector('i').style.width = ton.currentTime / ton.duration * 100 + '%'; };
addEventListener('hashchange', ausAdresse); addEventListener('pagehide', () => ton.pause()); ausAdresse();
