// Ereditarietà pubblica: ContoRisparmio è un tipo di Conto.
// Schema: Conto (base) -> ContoRisparmio (derivata).
#include <iostream>
#include <iomanip>

class Conto {
    double saldo_; // privato: anche la derivata usa il getter
public:
    explicit Conto(double saldo) : saldo_(saldo) {}
    virtual ~Conto() = default;
    double saldo() const { return saldo_; }
    virtual double saldoDopoUnAnno() const { return saldo_; }
};

class ContoRisparmio : public Conto {
    double tasso_;
public:
    ContoRisparmio(double saldo, double tasso)
        : Conto(saldo), tasso_(tasso) {} // inizializza anche la base
    double saldoDopoUnAnno() const override {
        return saldo() * (1.0 + tasso_ / 100.0);
    }
};

void mostra(const Conto& conto) {
    // virtual seleziona il metodo del tipo dinamico dell’oggetto.
    std::cout << conto.saldoDopoUnAnno() << "\n";
}

int main() {
    Conto ordinario(100.0);
    ContoRisparmio risparmio(100.0, 5.0);
    std::cout << std::fixed << std::setprecision(2);
    mostra(ordinario); // 100.00: metodo della base
    mostra(risparmio); // 105.00: override della derivata
}
// Previsione: quale output otterresti con tasso = 10?
// Risposta: 100.00 e 110.00. Nessun saldo viene modificato.
// Il riferimento evita lo slicing: copiare risparmio in un Conto
// conserverebbe soltanto la parte base, perdendo il comportamento derivato.
