#include <iostream>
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
        std::cout << "Blocco rotto\n";
    }
};

// 6. POLIMORFISMO: la stessa chiamata produce il verso del tipo concreto.
void faiParlare(const Animale& a) { std::cout << a.verso() << "\n"; }

// 7. ASSOCIAZIONE: il veterinario usa il paziente, non lo possiede.
class Veterinario {
public:
    void visita(const Animale& paziente) const {
        std::cout << "Visita: " << paziente.verso() << "\n";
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
    std::cout << "Vita di Alex: " << alex.vita() << "\n";
    std::cout << "Diamanti di Alex: " << alex.diamanti() << "\n";

    Piccone piccone;
    piccone.rompiBlocco();
    Veterinario vet;
    vet.visita(rex);

    {
        Squadra squadra;
        squadra.aggiungi(alex);
        std::cout << "Giocatori nella squadra: " << squadra.quanti() << "\n";
    } // si distrugge la squadra, Alex esiste ancora
    std::cout << "Alex esiste ancora: " << alex.vita() << "\n";
} // si distruggono Alex e il suo Inventario, oltre agli altri oggetti locali
