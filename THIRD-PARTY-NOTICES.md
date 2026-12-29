# Terze parti e fonti

Il codice principale, le spiegazioni e la documentazione **originali** di ScienceLab sono distribuiti con la licenza MIT descritta in [LICENSE](LICENSE). La licenza MIT del progetto non estende automaticamente i propri diritti a dati, testi, immagini, marchi, componenti o adattamenti di terzi. I contenuti esterni rimangono soggetti alle rispettive condizioni.

## Dipendenze di sviluppo

Le versioni dichiarate nel [lockfile](package-lock.json) sono installate tramite npm, non incluse come copie nel repository:

| Componenti | Versione | Licenza e fonte |
| --- | --- | --- |
| `@playwright/test`, `playwright`, `playwright-core` | 1.56.1 | [Apache-2.0](https://github.com/microsoft/playwright/blob/v1.56.1/LICENSE) |
| `typescript` | 5.9.3 | [Apache-2.0](https://github.com/microsoft/TypeScript/blob/v5.9.3/LICENSE.txt) |
| `fsevents` (opzionale, macOS) | 2.3.2 | [MIT](https://github.com/fsevents/fsevents/blob/v2.3.2/LICENSE) |

Chi redistribuisce questi componenti deve conservare i rispettivi avvisi di copyright, licenze e NOTICE applicabili.

## Runtime opzionali

Il repository non include i toolchain o le distribuzioni runtime. Gli script di installazione possono scaricare nella cartella locale `.tools/`, esclusa da Git:

- [LLVM-MinGW](https://github.com/mstorsjo/llvm-mingw/releases/tag/20261117), versione 20261117
- [WASI SDK](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-34), versione 34
- [Pyodide](https://pyodide.org/en/0.28.3/), versione 0.28.3

Anche il browser usato nei test è installato separatamente. Prima di redistribuire runtime, installer, browser o pacchetti compilati occorre inventariare i componenti effettivamente inclusi e conservare licenze, avvisi e altri adempimenti applicabili. La presente nota non costituisce una verifica di un bundle binario.

## Dati della tavola periodica

Il file [`src/data/elements.js`](src/data/elements.js) contiene una tabella locale di 118 elementi, ricavata da [PubChem Periodic Table / PUG-REST JSON](https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON) il 14 novembre 2026, come indicato nel sorgente. Source: National Library of Medicine (PubChem / NCBI).

Il dataset locale conserva proprietà scientifiche riportate dalla fonte (ad esempio masse, configurazioni elettroniche, elettronegatività, raggi, energie, temperature e densità), con elaborazioni indicate nel [rapporto di verifica](Docs/verifica-contenuti-2026-11-26.json):

- `ItalianName`: nomi italiani normalizzati, con confronto della [tavola periodica Zanichelli](https://tavolaperiodica.zanichelli.it/assets/zanichelli_tavola_periodica.pdf).
- Laurenzio (Lr): configurazione fondamentale aggiornata secondo la [scheda NIST](https://physics.nist.gov/cgi-bin/Elements/elInfo.pl?context=frames&element=103).
- I campi mancanti restano dichiarati come tali. I colori sono valori della tabella, non immagini di terzi.

Riferimenti di provenienza e riutilizzo: [PubChem Elements, fonte 23309](https://pubchem.ncbi.nlm.nih.gov/source/23309), [documentazione PubChem sui download e sulle licenze dei contributori](https://pubchem.ncbi.nlm.nih.gov/docs/downloads), [politiche NLM](https://www.nlm.nih.gov/web_policies.html#copyright), [NIST Copyrights & Disclaimers](https://www.nist.gov/copyrights-disclaimers). PubChem aggrega proprietà provenienti da più fonti; i diritti sui singoli contributi non sono necessariamente uniformi. Non è stata ancora completata una verifica a livello di ogni proprietà/contributore. Per tali dati si applicano le condizioni della fonte pertinente; non viene dichiarata una licenza MIT del dataset o una licenza generale concessa da tutti i contributori. Prima di una ridistribuzione separata del dataset o del suo riuso commerciale, verificare e documentare tali condizioni ed eventualmente sostituire i campi non compatibili.

## Fonti educative

ScienceLab usa formule e nozioni scientifiche, modelli parametrici, spiegazioni ed esercizi originali e collegamenti a fonti consultabili. I riferimenti bibliografici e i collegamenti sono riportati nei cataloghi, in Copertura e fonti e nei report sotto `Docs/`.

- Zanichelli, DeAScuola, Sanoma e istituti scolastici: riferimenti bibliografici, indici e programmazioni; l'accesso a una pagina o a un PDF non implica autorizzazione alla sua ripubblicazione.
- OpenStax: [University Physics Volume 1](https://openstax.org/books/university-physics-volume-1/pages/preface), [Chemistry 2e](https://openstax.org/books/chemistry-2e/pages/preface), [Biology 2e](https://openstax.org/books/biology-2e/pages/preface). Le pagine consultabili il 29 dicembre 2026 indicano CC BY-NC-SA 4.0; precedenti edizioni possono avere termini diversi. Per eventuali brani o adattamenti protetti, vale la licenza della specifica edizione, con attribuzione e condizioni applicabili; non presumerne la licenza MIT.
- [Edutecnica](https://www.edutecnica.it/meccanica/cine1x/cine1x.htm) e [Università di Verona](https://cdn.docs.univr.it/documenti/OccorrenzaIns/matdid/matdid193037.pdf): riferimenti per la varietà di esercizi di cinematica; le simulazioni hanno parametri e grafici propri.
- [University of Washington, Karnaugh Maps](https://courses.cs.washington.edu/courses/cse369/26sp/lectures/03/CSE369-Sp26-03-Kmaps_ink.pdf), [ISO C draft N1570](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [ISO C++ Tour](https://isocpp.org/tour) e [tutorial Python](https://docs.python.org/3/tutorial/): riferimenti tecnici. Gli eventuali estratti/adattamenti devono mantenere le condizioni del materiale specifico.
- [Banca d'Italia, Economia per tutti](https://economiapertutti.bancaditalia.it/) e [CONSOB, Investor education](https://www.consob.it/web/investor-education): riferimenti per la finanza personale.

I nomi e i marchi delle organizzazioni appartengono ai rispettivi titolari. Gli esempi di programmazione che richiamano Minecraft sono dimostrativi e indipendenti; ScienceLab non è un prodotto ufficiale Minecraft e non è approvato da o associato a Mojang o Microsoft. Si vedano le [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines).

## Materiali temporanei

La cartella di ricerca `tmp/` non fa parte dell'albero di distribuzione corrente ed è esclusa da Git. Non aggiungere al repository copie di indici editoriali, pagine web, risposte grezze di servizi o schermate di terzi salvo autorizzazione verificata. La rimozione dall'albero corrente non elimina automaticamente le copie presenti in commit precedenti.

Una precedente cartella di ricerca conteneva una copia di [ToyForth](https://github.com/antirez/toyforth), di Salvatore Sanfilippo, distribuito con [licenza MIT](https://github.com/antirez/toyforth/blob/f3b3a9868002ac3fdc14a229884654797b4fe246/LICENSE). Non è un componente del prodotto corrente; se venisse riutilizzato, conservare l'avviso di copyright e il testo completo della licenza originale.

Informazione di attribuzione storica (sorgente non incluso nella versione corrente):

```text
Copyright (c) 2025 Salvatore Sanfilippo.

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```
