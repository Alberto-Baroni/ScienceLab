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

## Licenza

Il progetto è distribuito con licenza [MIT](LICENSE). Copyright © 2026 Alberto Baroni.

