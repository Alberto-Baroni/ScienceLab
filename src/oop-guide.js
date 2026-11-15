/* Scheda OOP originale: esempi per il liceo ispirati a giochi, animali e persone. */
window.OopGuide=(()=>{
const e=LearningContent.escape;
const cards=[
 {id:'classe',title:'Classe',idea:'Il progetto con cui descrivi oggetti dello stesso tipo.',example:'In un gioco puoi progettare la classe Lupo: ogni lupo ha un nome e sa ululare. La classe descrive le caratteristiche; non è ancora un lupo particolare.',left:'Classe Lupo',link:'descrive',right:'nome e ulula()',remember:'Classe = progetto.',code:'class Lupo {\npublic:\n    std::string nome;\n    void ulula() const {\n        std::cout << "Auu!\\n";\n    }\n};'},
 {id:'oggetto',title:'Oggetto',idea:'Un esemplare concreto creato da una classe.',example:'Luna e Neve sono due lupi diversi. Hanno la stessa struttura, ma ciascuno conserva il proprio nome. Cambiare il nome di Luna non cambia quello di Neve.',left:'Classe Lupo',link:'crea',right:'Luna e Neve',remember:'Oggetto = singolo esemplare. Si chiama anche istanza.',code:'Lupo luna;\nluna.nome = "Luna";\nLupo neve;\nneve.nome = "Neve";\nluna.ulula(); // Auu!\n// luna e neve sono due oggetti distinti.'},
 {id:'incapsulamento',title:'Incapsulamento',idea:'Proteggi i dati e permetti modifiche attraverso operazioni controllate.',example:'Un giocatore parte con 20 punti vita. Il resto del programma non può assegnargli direttamente −500 punti: deve chiamare subisciDanno(), che controlla il valore e non fa scendere la vita sotto zero.',left:'Danno ricevuto',link:'controllo',right:'Vita privata',remember:'private protegge l’accesso; il metodo deve anche far rispettare le regole.',code:'class Giocatore {\n    int vita_ = 20; // accesso privato\npublic:\n    void subisciDanno(int punti) {\n        if (punti <= 0) return;\n        vita_ = punti >= vita_ ? 0 : vita_ - punti;\n    }\n    int vita() const { return vita_; }\n};\n// alex.vita_ = -500; // errore: membro privato'},
 {id:'astrazione',title:'Astrazione',idea:'Offri un comando semplice e nascondi i dettagli necessari per realizzarlo.',example:'Per rompere un blocco chiami piccone.rompiBlocco(). Non devi riscrivere ogni volta come viene calcolata l’usura. L’astrazione riguarda ciò che puoi chiedere all’oggetto; l’incapsulamento protegge come mantiene il proprio stato.',left:'rompiBlocco()',link:'nasconde',right:'calcolo usura',remember:'Un’interfaccia semplice può nascondere un lavoro complesso.',code:'class Piccone {\n    int usura_ = 0;\n    void aggiornaUsura() { ++usura_; }\npublic:\n    void rompiBlocco() {\n        aggiornaUsura();\n        std::cout << "Blocco rotto\\n";\n    }\n};\n// Il giocatore usa solo rompiBlocco().'},
 {id:'ereditarieta',title:'Ereditarietà',idea:'Definisci una classe più specifica a partire da una più generale.',example:'Un cane è un animale. Cane eredita il contratto di Animale e specifica il proprio verso. È un rapporto “è un”: un giocatore possiede un piccone, ma non è un piccone, quindi quel rapporto non richiede ereditarietà.',left:'Cane',link:'è un',right:'Animale',remember:'Ereditarietà pubblica: l’oggetto derivato deve poter essere usato dove è previsto il tipo base.',code:'class Animale {\npublic:\n    virtual std::string verso() const = 0;\n    virtual ~Animale() = default;\n};\nclass Cane : public Animale {\npublic:\n    std::string verso() const override {\n        return "Bau";\n    }\n};\n// : public Animale dichiara l’ereditarietà.'},
 {id:'polimorfismo',title:'Polimorfismo',idea:'La stessa richiesta può avere risposte diverse secondo l’oggetto.',example:'Chiedi verso() a un cane e a un gatto: ottieni “Bau” e “Miao”. La funzione faiParlare riceve un riferimento ad Animale; grazie a virtual viene chiamato il metodo dell’animale concreto.',left:'verso()',link:'dipende dal tipo',right:'Bau / Miao',remember:'virtual abilita la scelta a runtime; override verifica che il metodo riscriva quello della base.',code:'// Gatto deriva da Animale e restituisce "Miao".\nvoid faiParlare(const Animale& a) {\n    std::cout << a.verso() << "\\n";\n}\nCane rex;\nGatto mia;\nfaiParlare(rex); // Bau\nfaiParlare(mia); // Miao\n// Il riferimento evita di copiare solo la parte base.'},
 {id:'associazione',title:'Associazione',idea:'Due oggetti collaborano, senza che uno debba possedere l’altro.',example:'Una veterinaria visita un cane. Cane e veterinaria esistono anche quando la visita finisce. Nell’esempio il metodo riceve un riferimento al cane solo per svolgere la visita e non ne diventa proprietario.',left:'Veterinaria',link:'visita',right:'Animale',remember:'Domanda utile: “questo oggetto usa o conosce quell’altro?”',code:'class Veterinario {\npublic:\n    void visita(const Animale& paziente) const {\n        std::cout << "Visita: "\n                  << paziente.verso() << "\\n";\n    }\n};\n// vet.visita(rex): rex non appartiene a vet.'},
 {id:'aggregazione',title:'Aggregazione',idea:'Un insieme raggruppa oggetti che possono esistere anche senza di lui.',example:'Una squadra raggruppa Alex e Steve. Se sciogli la squadra, i giocatori continuano a esistere. Nel codice la squadra conserva collegamenti ai giocatori, ma non li crea e non li distrugge.',left:'Squadra',link:'raggruppa',right:'Alex e Steve',remember:'I componenti hanno una vita indipendente. In questo esempio devono esistere finché la squadra li usa.',code:'class Squadra {\n    std::vector<Giocatore*> membri_;\npublic:\n    void aggiungi(Giocatore& g) {\n        membri_.push_back(&g);\n    }\n};\nGiocatore alex;\n{\n    Squadra squadra;\n    squadra.aggiungi(alex);\n} // finisce la squadra, non alex\n// * indica un puntatore; &g ottiene l’indirizzo di g.'},
 {id:'composizione',title:'Composizione',idea:'Un oggetto possiede un componente e ne gestisce la durata.',example:'Nel nostro modello ogni Giocatore contiene il proprio Inventario. Quando termina la vita dell’oggetto Giocatore, viene distrutto anche quell’Inventario. Si parla della durata degli oggetti nel programma: arrivare a zero punti vita non distrugge automaticamente un oggetto C++.',left:'Giocatore',link:'possiede',right:'Inventario',remember:'Qui Inventario è un membro per valore. Un semplice collegamento a un inventario esterno non direbbe la stessa cosa.',code:'struct Inventario {\n    int diamanti = 0;\n};\nclass Giocatore {\n    Inventario inventario_; // componente posseduto\npublic:\n    void raccogliDiamante() {\n        ++inventario_.diamanti;\n    }\n};\n// Quando il Giocatore viene distrutto,\n// anche il suo membro inventario_ viene distrutto.'}
];
const program=`#include <iostream>
#include <string>
#include <vector>

// 1. CLASSE e 5. EREDITARIETA: un Cane e un Gatto sono Animali.
class Animale {
public:
    virtual std::string verso() const = 0;
    virtual ~Animale() = default;
};
class Cane : public Animale {
public:
    std::string verso() const override { return "Bau"; }
};
class Gatto : public Animale {
public:
    std::string verso() const override { return "Miao"; }
};

struct Inventario { int diamanti = 0; };
class Giocatore {
    int vita_ = 20;             // 3. INCAPSULAMENTO: stato privato
    Inventario inventario_;    // 9. COMPOSIZIONE: componente per valore
public:
    void subisciDanno(int punti) {
        if (punti <= 0) return;
        vita_ = punti >= vita_ ? 0 : vita_ - punti;
    }
    int vita() const { return vita_; }
    void raccogliDiamante() { ++inventario_.diamanti; }
    int diamanti() const { return inventario_.diamanti; }
};

// 4. ASTRAZIONE: chi usa il piccone vede un comando semplice.
class Piccone {
    int usura_ = 0;
    void aggiornaUsura() { ++usura_; }
public:
    void rompiBlocco() {
        aggiornaUsura();
        std::cout << "Blocco rotto\\n";
    }
};

// 6. POLIMORFISMO: la stessa chiamata produce il verso del tipo concreto.
void faiParlare(const Animale& a) { std::cout << a.verso() << "\\n"; }

// 7. ASSOCIAZIONE: il veterinario usa il paziente, non lo possiede.
class Veterinario {
public:
    void visita(const Animale& paziente) const {
        std::cout << "Visita: " << paziente.verso() << "\\n";
    }
};

// 8. AGGREGAZIONE: i puntatori non possiedono i giocatori.
// I giocatori devono restare vivi finche' la squadra li usa.
class Squadra {
    std::vector<Giocatore*> membri_;
public:
    void aggiungi(Giocatore& g) { membri_.push_back(&g); }
    std::size_t quanti() const { return membri_.size(); }
};

int main() {
    // 2. OGGETTI: esemplari concreti delle classi.
    Cane rex;
    Gatto mia;
    faiParlare(rex); // Bau
    faiParlare(mia); // Miao

    Giocatore alex;
    alex.subisciDanno(6);
    alex.raccogliDiamante();
    alex.raccogliDiamante();
    alex.raccogliDiamante();
    std::cout << "Vita di Alex: " << alex.vita() << "\\n";
    std::cout << "Diamanti di Alex: " << alex.diamanti() << "\\n";

    Piccone piccone;
    piccone.rompiBlocco();
    Veterinario vet;
    vet.visita(rex);

    {
        Squadra squadra;
        squadra.aggiungi(alex);
        std::cout << "Giocatori nella squadra: " << squadra.quanti() << "\\n";
    } // si distrugge la squadra, Alex esiste ancora
    std::cout << "Alex esiste ancora: " << alex.vita() << "\\n";
} // si distruggono Alex e il suo Inventario, oltre agli altri oggetti locali
`;
const output='Bau\nMiao\nVita di Alex: 14\nDiamanti di Alex: 3\nBlocco rotto\nVisita: Bau\nGiocatori nella squadra: 1\nAlex esiste ancora: 14';
function render(){return `<section class="oop-guide" aria-labelledby="oop-guide-title"><span class="eyebrow">SCHEMA OOP · NOVE CONCETTI</span><h3 id="oop-guide-title">OOP con Minecraft, animali e persone</h3><p>Parti da situazioni che conosci: un lupo, un giocatore, una squadra. Poi riconosci il concetto nel codice. Gli esempi del gioco sono modelli semplificati scelti per spiegare la programmazione, non regole ufficiali di Minecraft.</p><p>I frammenti nelle schede sono separati: alcune classi vengono riscritte per isolare un concetto. Non incollarli tutti insieme. Più sotto trovi un programma completo che li riunisce senza duplicazioni.</p><div class="oop-grid">${cards.map((c,i)=>`<article class="oop-card" data-oop-concept="${c.id}"><h4><span>${i+1}</span> ${e(c.title)}</h4><p><strong>${e(c.idea)}</strong></p><figure class="oop-relation"><div>${e(c.left)}</div><figcaption>${e(c.link)} ↓</figcaption><div>${e(c.right)}</div></figure><p>${e(c.example)}</p><p class="oop-remember">${e(c.remember)}</p><details><summary>C++ · esempio commentato</summary><pre><code>${e(c.code)}</code></pre></details></article>`).join('')}</div><h4>I quattro pilastri</h4><ul class="oop-pillars"><li><strong>Incapsulamento:</strong> proteggi lo stato.</li><li><strong>Astrazione:</strong> offri comandi comprensibili.</li><li><strong>Ereditarietà:</strong> specializza un tipo.</li><li><strong>Polimorfismo:</strong> una richiesta, risposte diverse.</li></ul><h4>Come scegliere la relazione</h4><p><strong>“È un”:</strong> Cane è un Animale → ereditarietà. <strong>“Usa”:</strong> il Veterinario visita un Animale → associazione. <strong>“Raggruppa”:</strong> Squadra riunisce Giocatori indipendenti → aggregazione. <strong>“Possiede un componente”:</strong> Giocatore contiene il proprio Inventario → composizione.</p><p>Aggregazione e composizione descrivono relazioni tutto–parte. Non basta dire “ha un”: chiediti chi possiede il componente e chi ne gestisce la durata. Una classe C++ non rende automaticamente corretta questa scelta progettuale.</p><details class="oop-complete"><summary>Programma C++17 completo · leggi e prevedi l’output</summary><pre><code>${e(program)}</code></pre><a class="secondary" href="examples/cpp/oop-minecraft.cpp" download>Scarica il programma C++</a><p>Compila nel tuo ambiente con un compilatore C++17:</p><pre><code>g++ -std=c++17 -Wall -Wextra -pedantic oop-minecraft.cpp -o oop-minecraft</code></pre><h4>Output atteso</h4><pre>${e(output)}</pre><p>Traccia: Rex e Mia rispondono con versi diversi; Alex passa da 20 a 14 punti vita; raccoglie tre diamanti. Alla fine del blocco della Squadra, Alex esiste ancora.</p></details><h4>Verifica se hai capito</h4>${Study.quiz('oop-guide:ereditarieta',{type:'choice',text:'Quale frase descrive correttamente un’ereditarietà pubblica?',options:['Cane è un Animale','Giocatore possiede un Piccone','Veterinario visita un Animale'],answer:'Cane è un Animale',explain:'Il rapporto “è un” permette di usare Cane dove è previsto Animale, rispettandone il contratto.'},'computing')}${Study.quiz('oop-guide:aggregazione',{type:'choice',text:'La squadra viene sciolta, ma Alex e Steve continuano a esistere. Quale relazione stiamo modellando?',options:['Aggregazione','Composizione con proprietà esclusiva','Ereditarietà'],answer:'Aggregazione',explain:'La squadra raggruppa giocatori con durata indipendente: non è responsabile della loro distruzione.'},'computing')}${Study.quiz('oop-guide:polimorfismo',{type:'choice',text:'faiParlare riceve const Animale& e invoca il metodo virtuale verso(). Cosa stampa per Cane e Gatto?',options:['Bau e Miao','Sempre Bau','Nessun output: il riferimento cancella il tipo concreto'],answer:'Bau e Miao',explain:'Il dispatch virtuale sceglie il metodo del tipo dinamico; il riferimento conserva il collegamento all’oggetto concreto.'},'computing')}</section>`;}
const priorLesson=LearningContent.lesson;
LearningContent.lesson=(lab,p,scenario)=>{
 const html=priorLesson(lab,p,scenario),model=CourseEngine.registry[lab.id]?.model;
 return lab.subject==='computing'&&['oop','cpp-oop'].includes(model)?html.replace('<h3>Formulario e condizioni</h3>',render()+'<h3>Formulario e condizioni</h3>'):html;
};
return {cards,program,output,render};
})();
