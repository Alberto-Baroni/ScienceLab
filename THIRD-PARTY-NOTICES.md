# Terze parti e fonti

Il codice principale di ScienceLab e la documentazione originale sono distribuiti con la licenza MIT descritta in [LICENSE](LICENSE). Questa nota distingue contenuti e componenti esterni; non modifica i diritti MIT attribuiti al progetto originale.

## Dipendenze di sviluppo

Le dipendenze dichiarate in `package.json` sono installate tramite npm e restano soggette alle rispettive licenze:

- `@playwright/test`, `playwright` e `playwright-core`: Apache License 2.0
- `typescript`: Apache License 2.0
- `fsevents`: MIT

## Runtime opzionali

Il repository non include i toolchain o le distribuzioni runtime. Gli script di installazione possono scaricare, nella cartella locale `.tools/`:

- LLVM-MinGW, distribuito dal progetto LLVM-MinGW
- WASI SDK, distribuito dal progetto WebAssembly/WASI
- Pyodide, distribuzione ufficiale

Questi componenti conservano licenze e avvisi indipendenti da quelli del progetto. Le licenze e le condizioni dei rispettivi progetti devono essere consultate prima della redistribuzione dei runtime o dei pacchetti compilati.

## Fonti educative e dati

ScienceLab contiene materiali didattici originali, formule fattuali, dati scientifici elaborati e collegamenti a risorse esterne. Il repository non contiene copie dei manuali scolastici consultati come riferimenti.

Tra le fonti esterne menzionate o consultate si trovano, a titolo esemplificativo:

- OpenStax, per riferimenti di fisica e biologia
- PubChem, per dati della tavola periodica
- NIST, per dati atomici e configurazioni elettroniche
- Edutecnica e l'Universita di Verona, per esercizi e riferimenti didattici
- Zanichelli, DeAScuola, Sanoma e altri istituti scolastici, per indici, programmi e materiali pubblici citati come riferimenti

I nomi, marchi e collegamenti delle organizzazioni sono proprieta dei rispettivi titolari e non implicano approvazione o affiliazione. I dati e i testi provenienti da queste fonti restano soggetti alle loro licenze o condizioni d'uso originali. ScienceLab non concede diritti su tali risorse esterne.

Le formule scientifiche, i dati fattuali e i risultati dei modelli matematici non sono tutelabili come semplice idea o fatto in modo identico alla licenza MIT del software. Eventuali spiegazioni o testi specificamente formulati nel progetto restano materia originale del progetto, salvo indicazioni esplicite.
