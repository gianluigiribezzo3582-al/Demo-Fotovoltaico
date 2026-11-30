# SolarDesk: demo per un'azienda fotovoltaica

Demo cliccabile di una **web app installabile (PWA)** per la manutenzione e il monitoraggio di impianti fotovoltaici, con due profili:

- **Amministrazione**: panoramica della produzione, impianti, allarmi, pianificazione degli interventi, team e avvisi.
- **Tecnico**: la propria giornata, checklist e foto, allarmi, notifiche sul telefono. L'area di amministrazione gli è bloccata.

Il documento di progetto, con il confronto web app / app nativa, la stima dei costi e le domande da fare al cliente, è in [`docs/PROGETTO.md`](docs/PROGETTO.md).

## Avviarla

**Il modo più semplice:** apri `dist/solardesk-demo.html` con un doppio clic. È tutta la demo in un unico file, funziona anche senza internet. Per rigenerarlo dopo una modifica: `python3 tools/build-single.py`.

Versione completa, con installazione sul telefono e notifiche di sistema (servono file statici serviti in HTTP/HTTPS):

```bash
cd app
python3 -m http.server 8080
# apri http://localhost:8080
```

Per aprirla **dal telefono** (installazione e notifiche) serve un indirizzo HTTPS. Le strade più veloci:
- **Netlify Drop** (app.netlify.com/drop): si trascina la cartella `app` e si ottiene subito un link;
- oppure GitHub Pages, Vercel o Cloudflare Pages.

## Copione per l'incontro (circa 10 minuti)

1. **Login**: «Ognuno entra con il suo profilo e vede solo quello che gli serve».
2. **Amministrazione → Panoramica**: produzione di oggi rispetto all'atteso, impianti con problemi, grafico della settimana.
3. **Impianti**: elenco con la resa del giorno; si apre un impianto per vedere storico e allarmi.
4. Sul telefono, **entrare come tecnico** (ad es. Luca), toccare **Attiva notifiche** e, se si vuole, installare l'app sulla Home.
5. Sul computer: **⚡ Simula un allarme → assegna a Luca → Assegna e notifica**. *Il telefono riceve la notifica.*
6. Sul telefono: aprire l'intervento → **Inizia** → spuntare la checklist → foto → **Chiudi intervento**. *Sul computer compare "Aggiornamento dal campo".*
7. **Team → Invia un avviso** a tutti i tecnici.
8. Dal profilo del tecnico, provare ad aprire l'area di amministrazione: **«Area riservata»**.
9. Chiudere con le domande di `docs/PROGETTO.md` §6.

> ⚠️ Nella demo le notifiche passano tra schede e finestre **dello stesso browser** (ad es. due finestre di Chrome sullo stesso PC, oppure tutto sul telefono). Per farle arrivare da un dispositivo all'altro serve il server Web Push, previsto nella versione reale. Se si vuole mostrare il flusso su due schermi, il modo più sicuro è affiancare due finestre dello stesso browser sul portatile.

«↺ Ripristina dati demo» nella pagina di login riporta tutto allo stato iniziale.

## Struttura

```
app/
  index.html            pagina unica
  app.js                logica, viste e ruoli
  data.js               dati di esempio
  styles.css            stile (chiaro/scuro, responsive)
  sw.js                 service worker: offline, clic sulle notifiche, push
  manifest.webmanifest  installabilità
docs/PROGETTO.md        brainstorming, confronto e stime
```
