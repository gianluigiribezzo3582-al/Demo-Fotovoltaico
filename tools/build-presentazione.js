// Genera docs/Senergie_Proposta_Gestionale.pptx
// Uso: NODE_PATH=<cartella con pptxgenjs, react-icons, react, react-dom, sharp> node tools/build-presentazione.js
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa6");
const { applyTheme } = require(process.env.APPLY_THEME);

const OUT = path.join(__dirname, "..", "docs", "Senergie_Proposta_Gestionale.pptx");

const THEME = {
  name: "Senergie Proposta",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B2A24", lt1: "FFFFFF", dk2: "0D4A38", lt2: "EAF4EF",
    accent1: "13795B", accent2: "F2B705", accent3: "2C7DA0", accent4: "D1495B",
    accent5: "B9D8C9", accent6: "5E6E68", hlink: "13795B", folHlink: "0D4A38",
  },
};
const HEX = THEME.colors;

async function icon(name, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(fa[name], { color: "#" + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
  pres.author = "Gianluigi";
  pres.title = "Senergie: proposta di gestionale unico";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  // ---------- Layout ----------
  pres.defineSlideMaster({
    title: "TITOLO",
    background: { color: C.text2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.55, w: 8.4, h: 1.5, fontSize: 38, bold: true, color: C.background1, align: "left", valign: "bottom", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.2, w: 8.4, h: 0.9, fontSize: 18, color: C.accent5, align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENUTO",
    background: { color: C.background1 },
    margin: [0.5, 0.5, 0.5, 0.5],
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.7, fontSize: 26, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { text: { text: "Senergie · Proposta di gestionale unico · bozza da validare", options: { x: 0.5, y: 5.25, w: 7, h: 0.25, fontSize: 9, color: C.accent6, margin: 0 } } },
    ],
    slideNumber: { x: 9.1, y: 5.25, w: 0.4, h: 0.25, fontSize: 9, color: C.accent6, align: "right" },
  });
  pres.defineSlideMaster({
    title: "CHIUSURA",
    background: { color: C.text2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.35, w: 9.0, h: 0.7, fontSize: 26, bold: true, color: C.background1, align: "left", valign: "middle", margin: 0 }, text: "" } },
    ],
  });

  // ---------- Helper ----------
  const T = (slide, text, o) => slide.addText(text, Object.assign({ isTextBox: true, margin: 0, fontFace: THEME.bodyFontFace, color: C.text1 }, o));
  async function circleIcon(slide, x, y, d, ico, bg, fg, name) {
    slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { type: "none" }, objectName: name + " cerchio" });
    const pad = d * 0.26;
    slide.addImage({ data: await icon(ico, fg), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, objectName: name + " icona" });
  }
  const card = (slide, x, y, w, h, fill, name) =>
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { type: "none" }, objectName: name });
  const titleOnly = (sectionTitle, title) => {
    const s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle });
    s.addText(title, { placeholder: "title" });
    return s;
  };

  // ===== 1. Copertina =====
  pres.addSection({ title: "Apertura" });
  {
    const s = pres.addSlide({ masterName: "TITOLO", sectionTitle: "Apertura" });
    s.addText("Un unico gestionale per Senergie", { placeholder: "title" });
    s.addText("Dagli appunti del brainstorming a uno schema concreto da validare insieme", { placeholder: "body" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 0.6, w: 2.3, h: 0.42, rectRadius: 0.2, fill: { color: C.accent2 }, line: { type: "none" }, objectName: "Etichetta bozza" });
    T(s, "Bozza di lavoro", { x: 0.6, y: 0.6, w: 2.3, h: 0.42, fontSize: 14, bold: true, align: "center", valign: "middle", color: C.text2 });
    T(s, "Incontro del 16 dicembre 2026", { x: 0.6, y: 4.75, w: 6, h: 0.35, fontSize: 14, color: C.background1 });
    s.addImage({ data: await icon("FaSolarPanel", HEX.accent2), x: 7.55, y: 3.85, w: 1.45, h: 1.45, objectName: "Icona pannello" });
    s.addNotes("Apertura. Ricordare che questa non è ancora un'offerta economica: è lo schema del gestionale costruito su quanto ci siamo detti il 3 dicembre. Obiettivo dell'incontro: correggerlo insieme fino ad arrivare all'80-90%, poi preparare il preventivo.");
  }

  // ===== 2. Cosa abbiamo capito =====
  pres.addSection({ title: "Situazione attuale" });
  {
    const s = titleOnly("Situazione attuale", "Cosa abbiamo capito: dati sparsi in troppi posti");
    const items = [
      ["FaServer", "Programmi solo in sede", "Le applicazioni create da voi girano sul NAS: fuori dall'ufficio non si aprono."],
      ["FaWhatsapp", "Ordini di servizio a mano", "Assegnati tra venerdì sera e sabato, via WhatsApp o SMS."],
      ["FaBuilding", "Due sedi, doppi passaggi", "Chi decide i cantieri è spesso in centro: i dati vengono ricopiati."],
      ["FaHourglassHalf", "Gestionale lento", "CRM e magazzino macchinosi: una ricerca può richiedere ore."],
      ["FaFileSignature", "Rapportini da rigirare", "Ore e straordinari passano a mano all'ufficio per le buste paga."],
      ["FaChartLine", "Monitoraggio su più portali", "Ogni marca di inverter ha il suo portale; i report sono da unire."],
    ];
    const cw = 2.85, ch = 1.85, gx = 0.225, gy = 0.25, x0 = 0.5, y0 = 1.2;
    for (let i = 0; i < items.length; i++) {
      const [ico, t, d] = items[i];
      const x = x0 + (i % 3) * (cw + gx), y = y0 + Math.floor(i / 3) * (ch + gy);
      card(s, x, y, cw, ch, C.background2, "Problema " + (i + 1));
      await circleIcon(s, x + 0.2, y + 0.2, 0.55, ico, C.accent4, "FFFFFF", "Problema " + (i + 1));
      T(s, t, { x: x + 0.9, y: y + 0.2, w: cw - 1.05, h: 0.55, fontSize: 14, bold: true, valign: "middle", color: C.text2 });
      T(s, d, { x: x + 0.2, y: y + 0.88, w: cw - 0.4, h: ch - 1.0, fontSize: 12, valign: "top" });
    }
    s.addNotes("Riassumere con parole loro. Il motivo per cui ci hanno chiamati: portare fuori dall'ufficio quello che oggi funziona solo sul NAS, a partire da ordini di servizio e rapportini. Durante il brainstorming è emerso che il problema vero è la frammentazione: ogni dato viene inserito più volte, in posti diversi, da persone diverse.");
  }

  // ===== 3. Obiettivo =====
  {
    const s = titleOnly("Situazione attuale", "L'obiettivo: ogni dato si inserisce una volta sola");
    T(s, "Un solo gestionale online, raggiungibile dall'ufficio, dalla sede in centro e dal cantiere, in cui ognuno vede solo quello che gli serve.", { x: 0.5, y: 1.2, w: 9, h: 0.9, fontSize: 18, color: C.text1 });
    const stats = [
      ["1", "database unico", "Clienti, commesse, magazzino, rapportini: tutto collegato."],
      ["0", "copie a mano", "Un ordine di servizio aggiorna da solo le fasi della commessa."],
      ["A→Z", "storia del cliente", "Dal primo contatto al pagamento, fino alla manutenzione."],
    ];
    for (let i = 0; i < 3; i++) {
      const x = 0.5 + i * 3.05;
      card(s, x, 2.35, 2.85, 2.55, C.background2, "Obiettivo " + (i + 1));
      T(s, stats[i][0], { x: x + 0.25, y: 2.5, w: 2.4, h: 0.95, fontSize: 48, bold: true, color: C.accent1, fontFace: THEME.headFontFace });
      T(s, stats[i][1], { x: x + 0.25, y: 3.45, w: 2.4, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
      T(s, stats[i][2], { x: x + 0.25, y: 3.9, w: 2.4, h: 0.85, fontSize: 13 });
    }
    s.addNotes("Decisione chiave emersa in riunione: lavorare a sistemi separati oppure in modo unificato. Proponiamo l'unificato: meno tempo perso, meno errori, e quando c'è un errore si vede subito dove è nato.");
  }

  // ===== 4. La città divisa in quartieri =====
  pres.addSection({ title: "La proposta" });
  {
    const s = titleOnly("La proposta", "Una città divisa in quartieri, con un solo centro");
    const cx = 5.0, cy = 3.1, d = 1.9;
    s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: C.text2 }, line: { type: "none" }, objectName: "Centro database" });
    s.addImage({ data: await icon("FaDatabase", HEX.accent2), x: cx - 0.28, y: cy - 0.68, w: 0.56, h: 0.56, objectName: "Icona database" });
    T(s, "Database unico", { x: cx - 0.85, y: cy - 0.05, w: 1.7, h: 0.6, fontSize: 15, bold: true, align: "center", valign: "top", color: C.background1 });
    const mods = [
      ["FaHandshake", "Clienti e offerte"], ["FaFileContract", "Contratti e commesse"],
      ["FaListCheck", "Fasi impianto"], ["FaClipboardList", "Ordini di servizio"],
      ["FaFileSignature", "Rapportini e firma"], ["FaWarehouse", "Magazzino e DDT"],
      ["FaChartLine", "Monitoraggio e report"], ["FaWrench", "Post-vendita"],
    ];
    const cw = 2.85, ch = 0.72, gy = 0.2, y0 = 1.25;
    for (let i = 0; i < 8; i++) {
      const left = i < 4, r = i % 4;
      const x = left ? 0.5 : 6.65, y = y0 + r * (ch + gy);
      card(s, x, y, cw, ch, C.background2, "Modulo " + mods[i][1]);
      await circleIcon(s, x + 0.12, y + 0.11, 0.5, mods[i][0], C.accent1, "FFFFFF", "Modulo " + mods[i][1]);
      T(s, mods[i][1], { x: x + 0.75, y, w: cw - 0.85, h: ch, fontSize: 14, bold: true, valign: "middle", color: C.text2 });
      // collegamento verso il centro
      const lx = left ? x + cw : cx + d / 2 - 0.05, lw = left ? cx - d / 2 + 0.05 - (x + cw) : x - (cx + d / 2 - 0.05);
      s.addShape(pres.shapes.LINE, { x: lx, y: y + ch / 2, w: lw, h: 0, line: { color: HEX.accent5, width: 1.5 }, objectName: "Collegamento " + (i + 1) });
    }
    s.addNotes("Riprende la metafora nata in riunione: una grande città divisa in quartieri. Ogni reparto ha il suo quartiere (la sua schermata), ma le strade portano tutte allo stesso centro: il database. Per questo un'azione in un modulo aggiorna gli altri senza ricopiare nulla.");
  }

  // ===== 5. Percorso del cliente =====
  {
    const s = titleOnly("La proposta", "Il percorso di un cliente, dalla A alla Z");
    const steps = ["Contatto", "Offerta", "Contratto", "Commessa", "Fasi impianto", "Ordine di servizio", "Lavori e rapportino", "Collaudo firmato", "Allaccio e fattura", "Post-vendita"];
    const subs = ["anagrafica", "anche dopo mesi", "finanziamento, assicurazione", "materiale riservato", "documenti, sopralluogo, progetto", "al tecnico, in sola lettura", "ore, materiale, note", "prova a vita", "pratica chiusa", "manutenzione"];
    const n = 5, x0 = 0.97, step = 1.85, d = 0.56;
    for (let row = 0; row < 2; row++) {
      const y = row === 0 ? 1.35 : 3.15;
      s.addShape(pres.shapes.LINE, { x: x0 + d / 2, y: y + d / 2, w: step * (n - 1), h: 0, line: { color: HEX.accent5, width: 2.5 }, objectName: "Linea percorso " + (row + 1) });
      for (let k = 0; k < n; k++) {
        const i = row * n + k, x = x0 + k * step;
        s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: i === 5 || i === 6 ? C.accent2 : C.accent1 }, line: { color: "FFFFFF", width: 2 }, objectName: "Tappa " + (i + 1) });
        T(s, String(i + 1), { x, y, w: d, h: d, fontSize: 16, bold: true, align: "center", valign: "middle", color: i === 5 || i === 6 ? C.text2 : C.background1 });
        T(s, steps[i], { x: x + d / 2 - 0.85, y: y + d + 0.08, w: 1.7, h: 0.32, fontSize: 14, bold: true, align: "center", color: C.text2 });
        T(s, subs[i], { x: x + d / 2 - 0.85, y: y + d + 0.4, w: 1.7, h: 0.5, fontSize: 11, align: "center", valign: "top", color: C.accent6 });
      }
    }
    card(s, 0.5, 4.65, 9, 0.5, C.background2, "Nota percorso");
    T(s, [{ text: "Cercando il nome del cliente ", options: {} }, { text: "si vede tutta la sua storia", options: { bold: true } }, { text: ", anche quando ha più impianti.", options: {} }], { x: 0.7, y: 4.65, w: 8.6, h: 0.5, fontSize: 14, valign: "middle" });
    s.addNotes("La 'blockchain' di cui si è parlato in riunione: ogni passaggio lascia traccia ed è legato al precedente. In giallo le tappe che risolvono il problema da cui siamo partiti (ordini di servizio e rapportini). Esempio: se l'ordine di servizio ha come attività 'inizio cantiere', la fase corrispondente della commessa si sblocca da sola.");
  }

  // ===== 6. Ordini di servizio =====
  pres.addSection({ title: "I moduli principali" });
  {
    const s = titleOnly("I moduli principali", "Ordini di servizio: dall'ufficio al telefono del tecnico");
    const colW = 4.35;
    const cols = [
      { x: 0.5, head: "Oggi", fill: "FBE9EC", ink: C.accent4, steps: ["L'amministratore decide i cantieri, spesso dalla sede in centro", "Scrive al collega via WhatsApp", "Il collega ricopia nel programma sul NAS", "Il tecnico riceve un messaggio tra venerdì e sabato"] },
      { x: 5.15, head: "Con il gestionale", fill: C.background2, ink: C.accent1, steps: ["L'amministratore crea l'ordine da PC o telefono, ovunque sia", "Il tecnico lo vede subito, con un avviso", "Il tecnico può solo leggerlo e aggiungere note", "Un'attività come «inizio cantiere» aggiorna da sola la commessa"] },
    ];
    for (const c of cols) {
      card(s, c.x, 1.2, colW, 3.8, c.fill, "Colonna " + c.head);
      T(s, c.head, { x: c.x + 0.3, y: 1.35, w: colW - 0.6, h: 0.45, fontSize: 18, bold: true, color: c.ink });
      for (let i = 0; i < 4; i++) {
        const y = 1.95 + i * 0.75;
        s.addShape(pres.shapes.OVAL, { x: c.x + 0.3, y: y + 0.08, w: 0.42, h: 0.42, fill: { color: c.ink }, line: { type: "none" }, objectName: c.head + " passo " + (i + 1) });
        T(s, String(i + 1), { x: c.x + 0.3, y: y + 0.08, w: 0.42, h: 0.42, fontSize: 13, bold: true, align: "center", valign: "middle", color: C.background1 });
        T(s, c.steps[i], { x: c.x + 0.9, y, w: colW - 1.2, h: 0.6, fontSize: 14, valign: "middle" });
      }
    }
    s.addImage({ data: await icon("FaArrowRight", HEX.accent2), x: 4.88, y: 2.9, w: 0.25, h: 0.25, objectName: "Freccia" });
    s.addNotes("È la priorità numero uno, perché è il motivo per cui ci hanno chiamati. In riunione si è deciso: ordine di servizio in sola lettura per il tecnico, al massimo un campo note; le difformità trovate sul posto vanno nel rapportino. Le notifiche pop-up sul telefono non sono state indicate come fondamentali: proponiamo avvisi nell'app ed email, con le notifiche push come possibile aggiunta.");
  }

  // ===== 7. Rapportino =====
  {
    const s = titleOnly("I moduli principali", "Il rapportino digitale, firmato dal cliente sul posto");
    const rows = [
      ["FaUserClock", "Orari, squadra e capo manutentore", "Inizio e fine lavoro: alimentano ore e straordinari per le buste paga."],
      ["FaWrench", "Attività, materiale usato e anomalie", "Pezzi danneggiati, lavori da completare, note per l'ufficio."],
      ["FaPenNib", "Foto e firma del cliente", "Su telefono o tablet; con una penna la firma resta leggibile."],
      ["FaCircleCheck", "Aperto finché non è finito", "Si chiude solo a lavoro collaudato e firmato; altrimenti resta aperto."],
    ];
    for (let i = 0; i < rows.length; i++) {
      const y = 1.2 + i * 0.95;
      await circleIcon(s, 0.5, y + 0.05, 0.62, rows[i][0], C.accent1, "FFFFFF", "Rapportino " + (i + 1));
      T(s, rows[i][1], { x: 1.3, y, w: 4.9, h: 0.36, fontSize: 15, bold: true, color: C.text2 });
      T(s, rows[i][2], { x: 1.3, y: y + 0.36, w: 4.9, h: 0.5, fontSize: 13, valign: "top" });
    }
    // telefono
    const px = 6.85, py = 1.15, pw = 2.35, ph = 3.95;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px, y: py, w: pw, h: ph, rectRadius: 0.25, fill: { color: C.text1 }, line: { type: "none" }, objectName: "Telefono" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: px + 0.12, y: py + 0.2, w: pw - 0.24, h: ph - 0.4, rectRadius: 0.14, fill: { color: C.background1 }, line: { type: "none" }, objectName: "Schermo" });
    const sx = px + 0.25, sw = pw - 0.5;
    T(s, "Rapportino", { x: sx, y: py + 0.35, w: sw, h: 0.3, fontSize: 13, bold: true, color: C.text2 });
    T(s, "Cantiere: impianto 6 kWp", { x: sx, y: py + 0.65, w: sw, h: 0.25, fontSize: 10, color: C.accent6 });
    const fields = [["Inizio", "08:15"], ["Fine", "12:40"], ["Materiale", "1 fusibile"]];
    fields.forEach((f, i) => {
      const fy = py + 1.0 + i * 0.4;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx, y: fy, w: sw, h: 0.32, rectRadius: 0.05, fill: { color: C.background2 }, line: { type: "none" }, objectName: "Campo " + f[0] });
      T(s, f[0], { x: sx + 0.08, y: fy, w: 0.8, h: 0.32, fontSize: 10, valign: "middle", color: C.accent6 });
      T(s, f[1], { x: sx + 0.85, y: fy, w: sw - 0.93, h: 0.32, fontSize: 10, bold: true, align: "right", valign: "middle" });
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx, y: py + 2.25, w: sw, h: 0.8, rectRadius: 0.05, fill: { color: C.background1 }, line: { color: HEX.accent5, width: 1, dashType: "dash" }, objectName: "Riquadro firma" });
    T(s, "Firma del cliente", { x: sx + 0.08, y: py + 2.28, w: sw - 0.16, h: 0.22, fontSize: 9, color: C.accent6 });
    T(s, "M. Rossi", { x: sx + 0.1, y: py + 2.5, w: sw - 0.2, h: 0.5, fontSize: 20, italic: true, fontFace: "Times New Roman", color: C.accent3, align: "center", valign: "middle" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx, y: py + 3.2, w: sw, h: 0.4, rectRadius: 0.08, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "Pulsante chiudi" });
    T(s, "Chiudi e invia", { x: sx, y: py + 3.2, w: sw, h: 0.4, fontSize: 11, bold: true, align: "center", valign: "middle", color: C.background1 });
    s.addNotes("Il rapportino sostituisce sia il programma rapportini attuale sia quello nel CRM. Regola emersa in riunione: il report si chiude solo quando il lavoro è finito, testato, collaudato e firmato; se manca un pezzo o va sostituito qualcosa, resta aperto. Il collaudo firmato diventa la prova da mostrare se un cliente contesta. Le ore passano in automatico all'ufficio per buste paga e straordinari.");
  }

  // ===== 8. Magazzino =====
  {
    const s = titleOnly("I moduli principali", "Un magazzino che lavora insieme alle commesse");
    const flow = [
      ["FaFileContract", "Commessa creata", "Il materiale si decide qui, non nel contratto: in sei mesi i modelli cambiano."],
      ["FaTruck", "Ordine al fornitore", "Legato alla commessa e al cliente a cui è destinato."],
      ["FaBoxesStacked", "Arrivo con DDT", "Anche parziale: l'ordine resta aperto finché non arriva tutto."],
      ["FaKey", "Merce riservata", "Bloccata per quel cliente: nessun altro può impegnarla."],
      ["FaBarcode", "Uscita in cantiere", "Matricole lette con la pistola e caricate sulla commessa."],
    ];
    const w = 1.66, gap = 0.17, y = 1.3;
    for (let i = 0; i < flow.length; i++) {
      const x = 0.5 + i * (w + gap);
      card(s, x, y, w, 2.75, C.background2, "Magazzino " + (i + 1));
      await circleIcon(s, x + (w - 0.62) / 2, y + 0.2, 0.62, flow[i][0], C.accent3, "FFFFFF", "Magazzino " + (i + 1));
      T(s, flow[i][1], { x: x + 0.12, y: y + 0.95, w: w - 0.24, h: 0.55, fontSize: 14, bold: true, align: "center", valign: "middle", color: C.text2 });
      T(s, flow[i][2], { x: x + 0.12, y: y + 1.5, w: w - 0.24, h: 1.15, fontSize: 11.5, align: "center", valign: "top" });
    }
    card(s, 0.5, 4.3, 9, 0.75, C.text2, "Nota magazzino");
    T(s, [{ text: "Si conservano i codici articolo che avete già. ", options: { bold: true, color: C.accent2 } }, { text: "La giacenza si aggiorna da sola a ogni entrata e uscita, e si vede sempre cosa è arrivato con ogni ordine.", options: { color: C.background1 } }], { x: 0.75, y: 4.3, w: 8.5, h: 0.75, fontSize: 14, valign: "middle" });
    s.addNotes("Problemi del magazzino attuale citati in riunione: non gestisce gli ordini parziali, non mostra quali prodotti sono arrivati con un ordine, non permette di riservare merce a un cliente (es. 20 pannelli per una commessa). Punto da chiarire insieme: il materiale si riserva alla creazione della commessa e non alla firma del contratto, con le variazioni (es. pannello da 520 W che diventa 530 W) annotate nella commessa.");
  }

  // ===== 9. Monitoraggio =====
  {
    const s = titleOnly("I moduli principali", "Monitoraggio: i dati di tutti i portali in un solo report");
    const portals = ["Portale Huawei", "Portale SMA", "Portale Fronius", "Altri portali"];
    portals.forEach((p, i) => {
      const y = 1.3 + i * 0.85;
      card(s, 0.5, y, 2.1, 0.65, C.background2, "Portale " + p);
      T(s, p, { x: 0.5, y, w: 2.1, h: 0.65, fontSize: 14, bold: true, align: "center", valign: "middle", color: C.text2 });
    });
    s.addImage({ data: await icon("FaArrowRight", HEX.accent5), x: 2.85, y: 2.55, w: 0.45, h: 0.45, objectName: "Freccia 1" });
    s.addShape(pres.shapes.OVAL, { x: 3.55, y: 1.9, w: 1.75, h: 1.75, fill: { color: C.text2 }, line: { type: "none" }, objectName: "Raccolta dati" });
    s.addImage({ data: await icon("FaDatabase", HEX.accent2), x: 4.18, y: 2.15, w: 0.5, h: 0.5, objectName: "Icona raccolta" });
    T(s, "Raccolta automatica", { x: 3.6, y: 2.7, w: 1.65, h: 0.6, fontSize: 13, bold: true, align: "center", valign: "top", color: C.background1 });
    s.addImage({ data: await icon("FaArrowRight", HEX.accent5), x: 5.55, y: 2.55, w: 0.45, h: 0.45, objectName: "Freccia 2" });
    const outs = [["FaEnvelope", "Report mensile al cliente", "Inviato per email, in automatico."], ["FaRepeat", "Frequenza decisa da voi", "Ogni settimana o ogni mese, senza chiamare un tecnico."], ["FaBell", "Avviso di calo produzione", "Diventa un intervento da assegnare."]];
    for (let i = 0; i < 3; i++) {
      const y = 1.3 + i * 1.15;
      await circleIcon(s, 6.25, y + 0.05, 0.55, outs[i][0], C.accent1, "FFFFFF", "Uscita " + (i + 1));
      T(s, outs[i][1], { x: 6.95, y, w: 2.55, h: 0.35, fontSize: 14, bold: true, color: C.text2 });
      T(s, outs[i][2], { x: 6.95, y: y + 0.35, w: 2.55, h: 0.6, fontSize: 12, valign: "top" });
    }
    T(s, "I nomi dei portali sono esempi: l'elenco reale lo costruiamo con voi.", { x: 0.5, y: 4.75, w: 9, h: 0.3, fontSize: 11, italic: true, color: C.accent6 });
    s.addNotes("In riunione è emerso che avete già iniziato a mandare report mensili via API, ricevuti per email. Il passaggio più impegnativo è collegare ogni portale del produttore; una volta che i dati arrivano, impaginare il report è semplice. Il terzo punto (avviso se un impianto rende poco) è una nostra proposta, da validare.");
  }

  // ===== 10. Chi vede cosa =====
  pres.addSection({ title: "Regole e sicurezza" });
  {
    const s = titleOnly("Regole e sicurezza", "Chi vede cosa: i permessi per ruolo");
    const head = ["Modulo", "Amministratori", "Ufficio amministrativo", "Commerciali", "Magazzino", "Tecnici"];
    const Y = "●", R = "lettura", N = "—";
    const data = [
      ["Clienti e offerte", Y, R, Y, N, N],
      ["Contratti, commesse e fasi", Y, R, R, R, N],
      ["Ordini di servizio", Y, R, N, R, "i propri, lettura"],
      ["Rapportini", Y, R, N, N, "i propri"],
      ["Magazzino e DDT", Y, N, R, Y, N],
      ["Ore, straordinari, report", Y, Y, N, N, N],
      ["Log e impostazioni", Y, N, N, N, N],
    ];
    const hdr = head.map((h, i) => ({ text: h, options: { bold: true, color: C.background1, fill: { color: C.text2 }, align: i ? "center" : "left", valign: "middle" } }));
    const body = data.map((r, ri) => r.map((v, i) => ({ text: v, options: { color: v === Y ? C.accent1 : v === N ? C.accent6 : C.text1, bold: i === 0 || v === Y, align: i ? "center" : "left", valign: "middle", fill: { color: ri % 2 ? C.background1 : C.background2 }, fontSize: v === Y ? 16 : 12 } })));
    s.addTable([hdr].concat(body), { x: 0.5, y: 1.2, w: 9, colW: [2.4, 1.3, 1.4, 1.3, 1.2, 1.4], rowH: 0.42, fontSize: 12, fontFace: THEME.bodyFontFace, border: { type: "solid", pt: 0.5, color: "FFFFFF" }, margin: [0, 0.08, 0, 0.08], objectName: "Tabella permessi" });
    T(s, "● accesso completo   ·   lettura = vede ma non modifica   ·   — nessun accesso.  Proposta iniziale, da confermare con voi.", { x: 0.5, y: 4.7, w: 9, h: 0.35, fontSize: 11, italic: true, color: C.accent6 });
    s.addNotes("Proposta da correggere insieme: è una delle cose da confermare oggi. Principio emerso in riunione: l'amministrazione vede tutto; il tecnico non riceve informazioni che non gli servono, solo i lavori da svolgere e gli avvisi. I permessi sono controllati dal server, non solo nascosti nell'interfaccia.");
  }

  // ===== 11. Tracciabilità =====
  {
    const s = titleOnly("Regole e sicurezza", "Tutto tracciato, per correggere gli errori");
    const items = [
      ["FaClockRotateLeft", "Registro delle attività", "Chi ha fatto cosa e quando: caricamenti, modifiche, chiusure."],
      ["FaTrashCan", "Nulla sparisce senza traccia", "Se si elimina un contratto resta scritto chi l'ha fatto, quando e su quale cliente."],
      ["FaUserClock", "Tempi previsti ed effettivi", "Se un intervento da 24 ore ne dura 78, si capisce dove si è inceppato."],
      ["FaCircleQuestion", "Guida in ogni schermata", "Un «?» spiega ogni funzione, utile dopo le ferie o per chi è nuovo."],
    ];
    for (let i = 0; i < 4; i++) {
      const x = 0.5 + (i % 2) * 4.6, y = 1.2 + Math.floor(i / 2) * 1.9;
      card(s, x, y, 4.4, 1.7, C.background2, "Tracciabilità " + (i + 1));
      await circleIcon(s, x + 0.25, y + 0.3, 0.7, items[i][0], C.accent1, "FFFFFF", "Tracciabilità " + (i + 1));
      T(s, items[i][1], { x: x + 1.2, y: y + 0.25, w: 3.0, h: 0.45, fontSize: 15, bold: true, valign: "middle", color: C.text2 });
      T(s, items[i][2], { x: x + 1.2, y: y + 0.72, w: 3.0, h: 0.85, fontSize: 13, valign: "top" });
    }
    s.addNotes("Concetto espresso più volte in riunione: un sistema automatizzato serve a correggere gli errori umani, non a dare la colpa. Il log fa vedere dove si è rotta la catena. La guida contestuale arriva nelle fasi finali, quando le funzioni sono stabili.");
  }

  // ===== 12. Dove gira =====
  {
    const s = titleOnly("Regole e sicurezza", "Dove gira e come è protetto");
    // dispositivi
    const devs = [["FaLaptop", "PC in ufficio"], ["FaBuilding", "Sede in centro"], ["FaMobileScreen", "Telefono o tablet in cantiere"]];
    for (let i = 0; i < 3; i++) {
      const y = 1.3 + i * 1.15;
      await circleIcon(s, 0.5, y, 0.7, devs[i][0], C.accent3, "FFFFFF", "Dispositivo " + (i + 1));
      T(s, devs[i][1], { x: 1.35, y, w: 1.9, h: 0.7, fontSize: 14, bold: true, valign: "middle", color: C.text2 });
    }
    s.addImage({ data: await icon("FaArrowRight", HEX.accent5), x: 3.35, y: 2.35, w: 0.45, h: 0.45, objectName: "Freccia dispositivi" });
    card(s, 4.0, 1.25, 5.5, 3.45, C.text2, "Riquadro server");
    s.addImage({ data: await icon("FaGlobe", HEX.accent2), x: 4.3, y: 1.5, w: 0.5, h: 0.5, objectName: "Icona dominio" });
    T(s, "Sul vostro dominio, sull'hosting Aruba che avete già", { x: 4.95, y: 1.45, w: 4.35, h: 0.6, fontSize: 15, bold: true, valign: "middle", color: C.background1 });
    const pts = [
      "Web app: si apre da un indirizzo riservato, senza installare nulla e senza store",
      "Sviluppata in Laravel (PHP), gratuito e senza licenze",
      "Accesso con nome utente e password per ogni persona",
      "Collegamento cifrato (HTTPS) e backup automatici del database",
    ];
    T(s, pts.map((p, i) => ({ text: p, options: { bullet: true, breakLine: i < pts.length - 1 } })), { x: 4.3, y: 2.2, w: 5.0, h: 2.35, fontSize: 13, color: C.background1, paraSpaceAfter: 6, valign: "top" });
    T(s, "Da verificare: piano Aruba attuale ed eventuale potenziamento.", { x: 0.5, y: 4.8, w: 9, h: 0.3, fontSize: 11, italic: true, color: C.accent6 });
    s.addNotes("In parole semplici: il gestionale è un sito riservato sul vostro dominio. Laravel è il framework proposto in riunione. Da dire con trasparenza: se l'hosting o la connessione non funzionano, il gestionale non si raggiunge; per questo servono backup e un piano adeguato. Probabile un potenziamento del piano Aruba per ospitare il database.");
  }

  // ===== 13. Fasi =====
  pres.addSection({ title: "Come procediamo" });
  {
    const s = titleOnly("Come procediamo", "Si costruisce a fasi, dal problema più urgente");
    const phases = [
      ["Fase 1", "Fondamenta", "Utenti e permessi, clienti e impianti, ordini di servizio, rapportini con firma", C.accent2, C.text2],
      ["Fase 2", "Commesse", "Fasi impianto (dal vostro schema attuale), storia del cliente, registro attività", C.accent1, C.background1],
      ["Fase 3", "Magazzino", "Articoli, ordini fornitori, DDT, merce riservata alle commesse", C.accent3, C.background1],
      ["Fase 4", "Monitoraggio e post-vendita", "Collegamento ai portali, report automatici, manutenzioni", C.text2, C.background1],
    ];
    const w = 2.1, gap = 0.2;
    for (let i = 0; i < 4; i++) {
      const x = 0.5 + i * (w + gap);
      card(s, x, 1.25, w, 0.95, phases[i][3], "Fase " + (i + 1));
      T(s, phases[i][0], { x: x + 0.2, y: 1.32, w: w - 0.4, h: 0.35, fontSize: 12, bold: true, color: phases[i][4] });
      T(s, phases[i][1], { x: x + 0.2, y: 1.65, w: w - 0.4, h: 0.5, fontSize: 15, bold: true, valign: "top", color: phases[i][4] });
      card(s, x, 2.3, w, 1.65, C.background2, "Contenuto fase " + (i + 1));
      T(s, phases[i][2], { x: x + 0.2, y: 2.4, w: w - 0.4, h: 1.45, fontSize: 13, valign: "top" });
    }
    card(s, 0.5, 4.15, 9, 0.9, C.background2, "Nota fasi");
    await circleIcon(s, 0.7, 4.3, 0.6, "FaRepeat", C.accent1, "FFFFFF", "Nota fasi");
    T(s, "A ogni fase: prova con voi, piccola formazione e correzioni. Le esigenze nuove che emergono durante lo sviluppo si possono aggiungere.", { x: 1.5, y: 4.15, w: 7.8, h: 0.9, fontSize: 14, valign: "middle" });
    s.addNotes("La fase 1 risolve il motivo per cui ci hanno chiamati e si può usare subito. I vostri programmi attuali non si buttano: ci servono come descrizione delle procedure e da lì importiamo i dati (codici articolo, clienti). Prima di stimare tempi e costi vogliamo vedere il codice dei programmi e un'esportazione dei dati.");
  }

  // ===== 14. Da decidere insieme =====
  {
    const s = titleOnly("Come procediamo", "Da decidere insieme oggi");
    const qs = [
      ["Sistema unico o separato?", "Noi consigliamo il sistema unico, con il magazzino dentro il gestionale e non sul NAS."],
      ["Le figure e i permessi", "La tabella «chi vede cosa» è corretta? Mancano ruoli?"],
      ["Quando si riserva il materiale", "Alla creazione della commessa, con le variazioni annotate?"],
      ["Il post-vendita", "Quali passaggi ha la manutenzione dopo l'allaccio?"],
      ["Cosa ci serve da voi", "Codice dei programmi attuali, esportazione di CRM e magazzino, dati dell'hosting Aruba."],
      ["La firma sul campo", "Telefono o tablet con penna per i tecnici?"],
    ];
    for (let i = 0; i < qs.length; i++) {
      const x = 0.5 + (i % 2) * 4.6, y = 1.2 + Math.floor(i / 2) * 1.27;
      card(s, x, y, 4.4, 1.12, C.background2, "Domanda " + (i + 1));
      s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.22, w: 0.5, h: 0.5, fill: { color: C.accent2 }, line: { type: "none" }, objectName: "Numero domanda " + (i + 1) });
      T(s, String(i + 1), { x: x + 0.2, y: y + 0.22, w: 0.5, h: 0.5, fontSize: 15, bold: true, align: "center", valign: "middle", color: C.text2 });
      T(s, qs[i][0], { x: x + 0.9, y: y + 0.1, w: 3.35, h: 0.36, fontSize: 14, bold: true, color: C.text2 });
      T(s, qs[i][1], { x: x + 0.9, y: y + 0.46, w: 3.35, h: 0.6, fontSize: 12, valign: "top" });
    }
    s.addNotes("Il cuore dell'incontro. Annotare ogni risposta: da qui nasce la versione finale dello schema e poi il preventivo.");
  }

  // ===== 15. Prossimi passi =====
  {
    const s = pres.addSlide({ masterName: "CHIUSURA", sectionTitle: "Come procediamo" });
    s.addText("I prossimi passi", { placeholder: "title" });
    const steps = [["Oggi", "Correggiamo insieme questo schema"], ["Dopo l'incontro", "Schema finale condiviso, almeno all'80-90%"], ["Poi", "Preventivo dettagliato, fase per fase"], ["Dopo le feste", "Avvio della fase 1, con date da concordare"]];
    const w = 2.1, gap = 0.2;
    for (let i = 0; i < 4; i++) {
      const x = 0.5 + i * (w + gap);
      s.addShape(pres.shapes.OVAL, { x: x, y: 1.5, w: 0.7, h: 0.7, fill: { color: i === 0 ? C.accent2 : C.accent1 }, line: { type: "none" }, objectName: "Passo " + (i + 1) });
      T(s, String(i + 1), { x, y: 1.5, w: 0.7, h: 0.7, fontSize: 20, bold: true, align: "center", valign: "middle", color: i === 0 ? C.text2 : C.background1 });
      if (i < 3) s.addShape(pres.shapes.LINE, { x: x + 0.8, y: 1.85, w: w + gap - 0.9, h: 0, line: { color: HEX.accent5, width: 1.5 }, objectName: "Collegamento passo " + (i + 1) });
      T(s, steps[i][0], { x, y: 2.4, w, h: 0.4, fontSize: 16, bold: true, color: C.accent2 });
      T(s, steps[i][1], { x, y: 2.8, w, h: 0.9, fontSize: 14, valign: "top", color: C.background1 });
    }
    T(s, "Grazie. Domande?", { x: 0.5, y: 4.3, w: 9, h: 0.6, fontSize: 24, bold: true, color: C.background1, fontFace: THEME.headFontFace });
    s.addNotes("Come concordato a fine riunione: prima si arriva a uno schema condiviso, poi segue il preventivo, per non doverlo rifare. Ricordare la chiusura natalizia (dal 24 al 30 dicembre) per fissare le date.");
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("Creato", OUT);
})();
