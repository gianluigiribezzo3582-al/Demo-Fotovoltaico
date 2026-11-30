# SolarDesk: progetto e brainstorming

*Bozza di lavoro per il primo incontro con il cliente (azienda di manutenzione/O&M e monitoraggio di impianti fotovoltaici).*

---

## 1. Cosa ci ha chiesto il cliente (per quanto sappiamo)

- Una **dashboard di amministrazione**, riservata all'ufficio e **non accessibile ai dipendenti**.
- Per i **dipendenti** (tecnici sul campo): funzioni di **controllo** e soprattutto **notifiche** sul proprio telefono.
- Settore: **manutenzione/O&M** e **monitoraggio della produzione**.
- Dubbio aperto: **app** (dagli store) o **web app**?

## 2. La raccomandazione in breve

> **Partire con una web app installabile (PWA)**, cioè un sito che si installa sul telefono come un'app, con icona e notifiche push.
> Il codice si può poi "impacchettare" come app per gli store (con Capacitor) **solo se** emerge davvero il bisogno, senza riscrivere tutto.

Perché:

1. **Un solo prodotto** per computer (ufficio), Android e iPhone: si sviluppa una volta sola.
2. **Niente store**: nessuna revisione Apple/Google e nessun costo annuale, e gli aggiornamenti arrivano subito a tutti.
3. **Le notifiche push funzionano** su Android e anche su iPhone (da iOS 16.4), a una condizione: su iPhone l'app va aggiunta alla schermata Home. È un'operazione da fare una volta sola, che si spiega al dipendente in 30 secondi.
4. Per uno strumento **interno** (non venduto al pubblico) la presenza negli store non porta vantaggi.

## 3. Web app o app nativa: il confronto

| | Web app (PWA) | App negli store (nativa o ibrida) |
|---|---|---|
| Piattaforme | Computer + Android + iPhone, **un solo codice** | Due app (iOS + Android), più la dashboard web per l'ufficio |
| Notifiche push | ✅ Android: sì<br>✅ iPhone: sì, dopo l'aggiunta alla Home (iOS 16.4+) | ✅ Sì, le più affidabili |
| Installazione | Si apre un link e si tocca «Aggiungi alla Home» | Dallo store, o con distribuzione aziendale privata |
| Aggiornamenti | Immediati, per tutti | Passano dalla revisione degli store (ore o giorni) |
| Costi fissi store | **0 €** | Apple 99 $/anno + Google 25 $ una tantum |
| Pubblicazione di un'app interna | Nessun problema | Apple può rifiutare le app "solo aziendali" negli store pubblici: servono Apple Business Manager o TestFlight |
| Fotocamera, GPS | ✅ Sì | ✅ Sì |
| Lavoro in background, Bluetooth, NFC | Limitati | ✅ Completi |
| Funzionamento offline | Base (consultazione, checklist) | Completo |
| Costo di sviluppo (indicativo) | **1×** | **1,4–2×** |

**Quando conviene l'app nativa?** Quando servono notifiche "critiche" che suonano anche in modalità silenziosa, il tracciamento GPS continuo dei mezzi, il collegamento Bluetooth con strumenti di misura, oppure un uso offline intenso in zone senza campo. Sono domande da fare al cliente (vedi §6).

**La via di mezzo:** PWA subito e, in un secondo momento, la stessa base di codice impacchettata con **Capacitor** come app per gli store. Così si spende per gli store solo se e quando serve.

## 4. Ruoli e permessi

| Funzione | Amministrazione | Tecnico |
|---|:-:|:-:|
| Panoramica produzione e KPI di tutti gli impianti | ✅ | — |
| Anagrafica impianti e clienti | ✅ | — |
| Gestione allarmi (assegnazione) | ✅ | — |
| Pianificazione degli interventi | ✅ | — |
| Invio di avvisi al team | ✅ | — |
| I propri interventi, la checklist e le foto | ✅ (in lettura) | ✅ |
| Allarmi degli impianti assegnati | ✅ | ✅ |
| Notifiche push | (opzionale) | ✅ |

Nella versione reale i permessi si controllano **sul server**: un tecnico non può leggere i dati riservati nemmeno conoscendo l'indirizzo della pagina. Nella demo il controllo è solo nell'interfaccia.

Da valutare: un terzo ruolo **"capo squadra"** o **"responsabile"**, che vede il proprio team ma non i dati economici.

## 5. Architettura proposta (versione reale)

```
┌──────────────┐   API dei portali   ┌───────────────────────┐
│  Inverter    │ ──────────────────▶ │  Server SolarDesk      │
│  Huawei, SMA │   (ogni 15 min)     │  - raccolta dati       │
│  Fronius,    │                     │  - regole d'allarme    │
│  SolarEdge…  │                     │  - utenti e permessi   │
└──────────────┘                     │  - database            │
                                     └─────────┬─────────────┘
                                   Web Push    │   HTTPS
                          ┌────────────────────┴───────────────┐
                          ▼                                    ▼
                 📱 PWA tecnico                       💻 Dashboard ufficio
```

- **Frontend**: un'unica PWA, con interfaccia diversa a seconda del ruolo.
- **Backend**: API e database (ad es. Node.js o Laravel + PostgreSQL, oppure Supabase/Firebase per partire più in fretta).
- **Notifiche**: Web Push con il protocollo standard (VAPID), senza servizi a pagamento obbligatori.
- **Dati di produzione**: integrazione con le API dei portali dei produttori di inverter. Huawei FusionSolar, SMA, Fronius Solar.web e SolarEdge hanno tutti API, con condizioni di accesso diverse. **È questa la voce che pesa di più sulla stima, e dipende da quali marche usa il cliente.**
- **Hosting**: un server europeo (per il GDPR), con un costo indicativo di 20–60 €/mese all'inizio.

## 6. Domande per il cliente

Formulate in modo semplice, da usare durante l'incontro.

**Sull'azienda e sulle persone**
1. Quanti tecnici avete? E quante persone in ufficio userebbero la dashboard?
2. I tecnici usano un telefono aziendale o il proprio? Sono iPhone, Android o misti?
3. Lavorano spesso in posti senza campo?

**Sugli impianti**
4. Quanti impianti seguite? Di che marche sono gli inverter?
5. Oggi come vi accorgete che un impianto non funziona? (Portale del produttore, email automatiche, telefonata del cliente?)
6. Avete già gli accessi ai portali di monitoraggio dei vostri clienti?

**Sul lavoro di tutti i giorni**
7. Oggi come assegnate gli interventi ai tecnici? (WhatsApp, telefono, Excel, un gestionale?)
8. Quando un tecnico finisce un lavoro, cosa deve lasciare? (Foto, firma del cliente, verbale, ore lavorate, materiale usato?)
9. Usate già un gestionale o un software di fatturazione con cui collegarsi?

**Sulle notifiche (il punto ancora da definire)**
10. Per cosa volete che il telefono del tecnico suoni? Esempi: nuovo intervento, allarme grave, cambio di programma, avviso dall'ufficio.
11. Gli allarmi devono arrivare anche di notte o nel fine settimana? C'è una reperibilità?
12. Serve sapere se il tecnico ha **letto** la notifica o **preso in carico** l'intervento?

**Su priorità e budget**
13. Fra tutto quello che avete visto, cosa vi serve **subito** e cosa può aspettare?
14. Avete un budget di riferimento e una data entro cui volete partire?

## 7. Fasi e stima indicativa dell'impegno

*Giornate/uomo indicative, da tarare dopo l'incontro. Il costo si ottiene moltiplicando per la propria tariffa giornaliera.*

| Fase | Contenuto | PWA | Store (in più) |
|---|---|---|---|
| 0. Analisi | Incontri, requisiti, schermate definitive | 2–3 gg | — |
| 1. MVP | Login e ruoli, impianti, interventi, checklist e foto, notifiche push, dashboard base | 15–25 gg | +8–15 gg (Capacitor, pubblicazione, account) |
| 2. Monitoraggio | Integrazione con 1 portale di inverter, allarmi automatici, grafici | 8–15 gg per portale | — |
| 3. Estensioni | Rapportini PDF, firma del cliente, offline avanzato, calendario, statistiche | da definire | — |

**Costi ricorrenti indicativi:** hosting 20–60 €/mese; con gli store, in più, Apple 99 $/anno e Google 25 $ una tantum; manutenzione e assistenza da concordare (tipicamente un canone annuo).

## 8. Cosa mostra la demo (e cosa no)

**Mostra:**
- la differenza tra **amministrazione** e **tecnico**, incluso il blocco dell'area riservata;
- la panoramica della produzione, gli impianti con il loro stato, gli allarmi e gli interventi;
- il flusso completo: **allarme → assegnazione → notifica al tecnico → checklist → chiusura → l'ufficio viene avvisato**;
- l'installazione come app sul telefono e le notifiche di sistema.

**Non fa ancora (è una demo):**
- i dati sono finti e restano solo nel browser;
- le notifiche arrivano solo tra schede o finestre **dello stesso browser**, perché manca il server Web Push;
- i permessi sono controllati solo nell'interfaccia, non da un server.
