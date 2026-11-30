/* Dati di esempio della demo. Nella versione reale arriverebbero dal server
   e dai portali di monitoraggio degli inverter (Huawei, SMA, Fronius, SolarEdge…). */
window.SEED = function () {
  const today = new Date();
  const d = (offset, h, m) => {
    const x = new Date(today);
    x.setDate(x.getDate() + offset);
    x.setHours(h, m || 0, 0, 0);
    return x.toISOString();
  };

  return {
    version: 3,
    tecnici: [
      { id: 't1', nome: 'Marco Bianchi', ruolo: 'Tecnico senior', tel: '333 111 2233', zona: 'Nord' },
      { id: 't2', nome: 'Luca Esposito', ruolo: 'Tecnico', tel: '333 444 5566', zona: 'Centro' },
      { id: 't3', nome: 'Sara Romano', ruolo: 'Tecnica elettrica', tel: '333 777 8899', zona: 'Sud' }
    ],
    impianti: [
      { id: 'i1', nome: 'Capannone Rossi Srl', tipo: 'Industriale', comune: 'Bergamo', kwp: 199.8, inverter: 'Huawei SUN2000 ×2', stato: 'ok', prod: 812, atteso: 840, installato: '2021-05' },
      { id: 'i2', nome: 'Villa Ferri', tipo: 'Residenziale', comune: 'Brescia', kwp: 6.0, inverter: 'SMA Sunny Boy 6.0', stato: 'ok', prod: 24.1, atteso: 25.0, installato: '2022-03' },
      { id: 'i3', nome: 'Agricola Colombo', tipo: 'Agrivoltaico', comune: 'Cremona', kwp: 450.0, inverter: 'Fronius Tauro ×5', stato: 'fault', prod: 1210, atteso: 1890, installato: '2020-09' },
      { id: 'i4', nome: 'Condominio Aurora', tipo: 'Condominiale', comune: 'Milano', kwp: 39.6, inverter: 'SolarEdge SE40K', stato: 'warning', prod: 131, atteso: 166, installato: '2023-01' },
      { id: 'i5', nome: 'Hotel Belvedere', tipo: 'Commerciale', comune: 'Lecco', kwp: 82.5, inverter: 'Huawei SUN2000-50KTL ×2', stato: 'ok', prod: 338, atteso: 347, installato: '2022-07' },
      { id: 'i6', nome: 'Casa Marino', tipo: 'Residenziale', comune: 'Como', kwp: 4.5, inverter: 'Fronius Primo 4.6', stato: 'ok', prod: 18.4, atteso: 18.9, installato: '2024-04' },
      { id: 'i7', nome: 'Officina Galli', tipo: 'Industriale', comune: 'Monza', kwp: 120.0, inverter: 'SMA Sunny Tripower ×2', stato: 'ok', prod: 497, atteso: 504, installato: '2021-11' },
      { id: 'i8', nome: 'Scuola Don Milani', tipo: 'Pubblico', comune: 'Pavia', kwp: 60.0, inverter: 'SolarEdge SE30K ×2', stato: 'warning', prod: 201, atteso: 252, installato: '2019-06' }
    ],
    // produzione totale ultimi 7 giorni (MWh) – ultimo valore = oggi
    storico: [3.42, 3.88, 2.61, 3.95, 4.10, 3.74, 3.23],
    allarmi: [
      { id: 'a1', impiantoId: 'i3', titolo: 'Inverter 3 offline', dettaglio: 'Nessun dato dall’inverter 3 dalle 09:12. Possibile intervento della protezione.', gravita: 'alta', ora: d(0, 9, 12), stato: 'assegnato', tecnicoId: 't1' },
      { id: 'a2', impiantoId: 'i4', titolo: 'Produzione sotto l’atteso (-21%)', dettaglio: 'Probabile sporcizia sui moduli o ombreggiamento.', gravita: 'media', ora: d(0, 11, 40), stato: 'aperto' },
      { id: 'a3', impiantoId: 'i8', titolo: 'Isolamento basso stringa 2', dettaglio: 'Resistenza di isolamento sotto la soglia, da verificare.', gravita: 'media', ora: d(-1, 15, 5), stato: 'aperto' },
      { id: 'a4', impiantoId: 'i2', titolo: 'Comunicazione persa', dettaglio: 'Datalogger tornato online dopo 40 minuti.', gravita: 'bassa', ora: d(-2, 8, 30), stato: 'risolto' }
    ],
    interventi: [
      { id: 'n1', impiantoId: 'i3', tecnicoId: 't1', tipo: 'Guasto', titolo: 'Ripristino inverter 3', data: d(0, 14, 0), stato: 'in corso', note: 'Portare scheda di comunicazione di ricambio.', checklist: [] },
      { id: 'n2', impiantoId: 'i5', tecnicoId: 't1', tipo: 'Manutenzione ordinaria', titolo: 'Controllo annuale', data: d(1, 9, 0), stato: 'da fare', note: '', checklist: [] },
      { id: 'n3', impiantoId: 'i7', tecnicoId: 't2', tipo: 'Manutenzione ordinaria', titolo: 'Termografia moduli', data: d(0, 10, 0), stato: 'da fare', note: 'Accesso dal cancello sul retro.', checklist: [] },
      { id: 'n4', impiantoId: 'i6', tecnicoId: 't3', tipo: 'Manutenzione ordinaria', titolo: 'Pulizia moduli', data: d(-1, 9, 0), stato: 'completato', note: '', checklist: [true, true, true, true, true], chiusoIl: d(-1, 11, 20) },
      { id: 'n5', impiantoId: 'i8', tecnicoId: 't3', tipo: 'Verifica', titolo: 'Verifica isolamento stringa 2', data: d(2, 8, 30), stato: 'da fare', note: '', checklist: [] }
    ],
    notifiche: [
      { id: 'm1', tecnicoId: 't1', titolo: 'Allarme: Agricola Colombo', testo: 'Inverter 3 offline. Intervento assegnato a te.', ora: d(0, 9, 15), letta: false, tipo: 'allarme' },
      { id: 'm2', tecnicoId: 'all', titolo: 'Avviso dall’ufficio', testo: 'Venerdì riunione sicurezza alle 8:00 in sede.', ora: d(-1, 17, 0), letta: true, tipo: 'avviso' }
    ]
  };
};

window.CHECKLIST = [
  'Controllo visivo moduli e strutture',
  'Verifica quadri elettrici e protezioni',
  'Lettura parametri inverter',
  'Foto dell’impianto a fine lavoro',
  'Firma o conferma del cliente'
];
