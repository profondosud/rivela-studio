# Rivela Studio

Il sito di Rivela: siti web, presentazioni, dossier e video con IA per aziende e attività locali.

Versione dell'11 dicembre 2026.

## Pagine

- **Home**: hero con il "velo" animato (WebGL), il monumento 3D che racconta il metodo (Ascoltiamo, Diamo forma, Riveliamo), accesso alle sezioni, progetto in evidenza.
- **Servizi**: i quattro servizi con prezzi, raccontati da un secondo monumento 3D; progetti; domande frequenti.
- **Contatti**: modulo con invio a rivelaastudio@gmail.com tramite Web3Forms.
- `come-funziona.html` e `vantaggi.html` rimandano a Servizi e alla Home (i vecchi link continuano a funzionare).
- Italiano, inglese e spagnolo.

## File

- `rivela.css`: tutto lo stile in un unico file.
- `laip.js`: traduzioni, menu, modulo.
- `rivela-motion.js`, `rivela-gsap.js`: animazioni (GSAP, ScrollTrigger, Lenis da CDN).
- `rivela-hero-gl.js`, `rivela-monument.js`, `rivela-services-3d.js`: effetti WebGL (Three.js da CDN).
- `rivela-intro.js`: intro, una volta per sessione.
- `demo/`: copia di lavoro per provare le modifiche prima di pubblicarle (non indicizzata).

Con "riduci movimento" attivo nel sistema, il sito resta completo e senza animazioni.

## Pubblicazione

Sito statico, nessuna compilazione. GitHub Pages: branch `main`, cartella `/ (root)`.
Per un dominio personale: impostarlo in Settings → Pages e nel pannello DNS del dominio, poi aggiornare gli indirizzi in `sitemap.xml`, nei tag `canonical` e `og:url`.
