# ScienceLab

ScienceLab è un laboratorio didattico interattivo in italiano per lo studio di **fisica, chimica, matematica, informatica e biologia** al liceo. Unisce simulazioni, percorsi dalla prima alla quinta classe, teoria ed esercizi per imparare attraverso l'esplorazione: modificare un parametro, formulare una previsione e confrontarla con il risultato.

L'applicazione funziona nel browser, si avvia in locale e non richiede un account. Nasce come PhysicLab, nome ancora presente in alcuni componenti e nel nome del pacchetto npm.

## Materie e contenuti

| Materia | Esempi di argomenti |
| --- | --- |
| Fisica | Misure e vettori, cinematica, dinamica, leve e carrucole, fluidi, termodinamica, elettromagnetismo e fisica moderna. |
| Chimica | Struttura della materia, tavola periodica, legami, stechiometria, equilibri, acidi e basi, elettrochimica e biochimica. |
| Matematica | Insiemi e logica, algebra, geometria e modelli matematici interattivi. |
| Informatica | Algoritmi, programmazione, percorsi C/C++, programmazione a oggetti e mappe di Karnaugh. |
| Biologia | Metodo scientifico, microscopia, cellule e processi biologici. |
| Finanza personale | Budget, riserva per imprevisti, interesse composto, inflazione, prestiti, depositi, obbligazioni, azioni, fondi, ETF, previdenza e rischi. |

### FinanceLab

Il corso aggiuntivo di finanza personale comprende **12 laboratori e 36 casi guidati**, organizzati in cinque moduli progressivi. Si apre dalla selezione delle materie oppure da `/?subject=finance`.

La lezione sull’**interesse composto** spiega il reinvestimento degli interessi e il confronto con l’interesse semplice. Il simulatore permette di cambiare capitale iniziale, tasso nominale, durata, frequenza di capitalizzazione, versamenti a fine mese e inflazione. Grafico e tabella annuale distinguono denaro versato, interessi, montante e potere d’acquisto. Sei esempi pratici possono essere caricati direttamente nei controlli, compresi tasso zero e rendimenti negativi.

Le risorse educative di Banca d’Italia e CONSOB sono collegate nella sezione delle fonti. Le simulazioni usano ipotesi dichiarate e non costituiscono previsioni o raccomandazioni di investimento.

## Funzionalità

- **Laboratori interattivi** con parametri modificabili, misure aggiornate e rappresentazioni 2D e 3D per i modelli supportati.
- **Esplora, La sfida e La teoria**: tre modalità per osservare i fenomeni, risolvere esercizi e consultare formule e spiegazioni.
- **Casi guidati** con livelli facile, medio e difficile, quiz ed esempi svolti.
- **Percorsi per classe**, biblioteca di teoria e formulari, strumenti di studio e minigiochi dedicati.
- **Teoria sempre accessibile**: il pulsante “Teoria, formule ed esempi” e gli aiuti dei singoli controlli aprono una scheda senza perdere parametri e risposte. Tutti i 267 laboratori includono confronti svolti agli estremi dei controlli, variando un parametro alla volta; gli approfondimenti dedicati distinguono questi estremi dai casi limite matematici e spiegano gli errori più comuni.
- **Progressi e preferenze salvati nel browser**, tramite archiviazione locale.
- **Configurazioni degli esperimenti** salvabili, importabili ed esportabili, ed esportazione delle misure in CSV.
- **Personalizzazione della vista**, del tema e dei controlli di visualizzazione.

Le simulazioni sono modelli didattici con ipotesi e semplificazioni indicate nei laboratori. I percorsi seguono la scansione scelta per il progetto; la sezione dedicata a copertura e fonti permette di consultare i riferimenti utilizzati.

## Avvio in locale

Sono necessari Node.js con npm e un browser moderno. Per le scene 3D è richiesto il supporto WebGL.

Dalla cartella del progetto:

```sh
npm install
npm start
```

Apri [ScienceLab in locale](http://127.0.0.1:4173). Per arrestare il server premi `Ctrl+C` nel terminale.

Su Windows puoi anche eseguire **Avvia ScienceLab.bat**, che avvia il server e apre il browser. Node.js deve essere disponibile nel `PATH`.

Il server serve i file sulla sola interfaccia locale `127.0.0.1`. Progressi e preferenze restano nel browser utilizzato: non vengono sincronizzati tra dispositivi e possono andare persi cancellando i dati del sito.

## Tecnologie e struttura

L'interfaccia è realizzata con HTML, CSS e JavaScript, con rendering Canvas e WebGL. I motori di calcolo sono scritti in TypeScript; un piccolo server HTTP Node.js distribuisce i file locali.

```text
index.html          Pagina principale e caricamento dei moduli
server.cjs          Server HTTP locale, porta 4173
src/                Interfaccia, stili, cataloghi, lezioni e simulazioni
  physics.ts        Motore di calcolo per la fisica
  science.ts        Motore di calcolo scientifico
  physics.js        Output compilato dei due motori TypeScript
  data/             Dati locali, inclusi quelli degli elementi chimici
examples/           Esempi di codice C e C++
tests/              Test automatici dei modelli e dei contenuti
  browser/          Test dell'interfaccia con Playwright
Docs/               Report di verifica della copertura didattica
```

## Sviluppo e verifiche

### Scrivere e compilare programmi C/C++

Nei laboratori introduttivi di **Informatica**, per esempio **C/C++ · dal sorgente al programma**, la scheda **Scrivi codice** propone sei verifiche: somma, massimo, cicli, conteggio dei positivi, fattoriale e divisione controllata. Ogni esercizio è disponibile in C11 e C++17, con quattro casi di prova che includono zero, uguaglianze, valori negativi o limiti del dominio. Puoi leggere gli errori di compilazione, confrontare output atteso e ottenuto, provare un input libero e consultare la teoria. Le bozze si salvano nel browser.

Su Windows x64 installa le toolchain portabili nella cartella del progetto:

```sh
npm run setup:compilers
npm start
```

L’installatore scarica LLVM-MinGW e WASI SDK dai rispettivi progetti ufficiali e verifica gli SHA-256 fissati nello script. I pacchetti restano in `.tools/`, esclusa da Git; il PATH di Windows non viene modificato. Se il server era già aperto prima dell’installazione o dell’aggiornamento, riavvialo e ricarica la pagina.

Il codice dello studente viene compilato localmente verso WebAssembly ed eseguito in un worker con input/output testuali, senza directory preaperte o funzioni host per file e rete. Ogni prova ha 16 MB di memoria, 1,5 secondi e 16 KB di output. Per questi esercizi sono ammessi gli header standard elencati in `scripts/compiler-service.cjs`; macro, include di file locali, pragma e assembly sono esclusi. Gli esempi sui file si verificano invece con la suite nativa, usando dati di prova isolati.

Per compilare ed eseguire **tutti i 22 programmi autonomi e i 20 frammenti didattici**, con librerie e contesto espliciti per i frammenti:

```sh
npm run test:cpp
```

La suite usa C11/C++17, `-Wall -Wextra -pedantic -Werror` e UndefinedBehaviorSanitizer; confronta gli output con i risultati documentati e i modelli del laboratorio. Il rapporto viene scritto in `.tmp/cpp-verification/cpp-verification.json`. I test non eseguono codice libero presente nel computer: compilano gli esempi del repository e i contesti di verifica dichiarati. Puoi indicare toolchain equivalenti con `CC`, `CXX`, `SCIENCELAB_COMPILER_DIR` e `SCIENCELAB_WASI_SDK`.

### Percorso Python

In **Informatica → Percorso Python** trovi nove tappe: variabili e input/output, operatori, selezioni e cicli, funzioni e ricorsione, liste, stringhe Unicode, record e dizionari, file ed eccezioni, classi. Ogni laboratorio ha esplorazione, sfide su tre livelli, teoria e formule consultabili, esempi svolti e casi limite. Tre minigiochi allenano tipi, divisione con segno e limiti dei cicli. I nove programmi Python delle lezioni sono scaricabili con input e output dichiarati.

La scheda **Scrivi codice** propone dieci esercizi Python: i sei fondamentali e quattro verifiche su Unicode, record, righe numeriche ed eccezioni, classi con invarianti, con quattro casi di verifica, input libero, errori di sintassi/esecuzione, teoria e salvataggio delle bozze separato per linguaggio. La divisione usa la semantica Python: `-7 // 3 == -3`; in C/C++ la divisione intera tronca verso zero.

```sh
npm run setup:python
npm start
```

L’installatore scarica la distribuzione Pyodide 0.28.3 nella cartella ignorata `.tools/pyodide-0.28.3` e verifica gli SHA-256 fissati nello script. Non serve installare Python in Windows. Dopo la preparazione gli esercizi funzionano anche senza Internet: il server locale fornisce il runtime. Ogni prova usa un nuovo interprete in un worker del browser, con limite di 2 secondi dopo il caricamento e 16 KB di output; i file sono virtuali e vengono eliminati con il worker. La memoria è gestita dal browser, senza il limite di 16 MB del runtime C/C++. Non sono previsti pacchetti Python aggiuntivi o interfacce grafiche native.

Per verificare programmi delle lezioni, tutti i 40 casi pratici, navigazione, errori e limiti:

```sh
npx playwright test tests/browser/python.spec.cjs
```

Riferimenti: [tutorial ufficiale Python](https://docs.python.org/3/tutorial/), [Pyodide nei worker](https://pyodide.org/en/0.28.3/usage/webworker.html), [gestione degli stream](https://pyodide.org/en/0.28.3/usage/streams.html).

Il [rapporto delle verifiche Python](Docs/verifica-python-2026-11-26.json) riporta programmi, prove pratiche, controlli dell’interfaccia, checksum e limiti del runtime.

Per ricompilare i motori dopo una modifica ai file TypeScript:

```sh
npm run build
```

Per compilare ed eseguire i test automatici:

```sh
npm test
```

Per preparare Chromium nella cache locale usata dal progetto ed eseguire i test dell'interfaccia, in PowerShell:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD/.browser-cache"
npx playwright install chromium
npm run test:ui
```

La configurazione Playwright avvia il server locale quando necessario e riutilizza un'istanza già attiva sulla porta 4173.

La [revisione dei contenuti del 26 novembre 2026](Docs/verifica-contenuti-2026-11-26.json) documenta correzioni, fonti e limiti delle verifiche su dati, teoria, formule ed esercizi. La suite include controlli su tutti gli 801 casi guidati e su 7.390 configurazioni, inclusi i nove laboratori Python, oltre a calcoli indipendenti e verifiche delle conservazioni.

## Licenza

Il progetto è distribuito con licenza [MIT](LICENSE). Copyright © 2026 Alberto Baroni.

Le dipendenze, i runtime opzionali e le fonti esterne sono documentate in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

