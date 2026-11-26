#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <cctype>
#include <cmath>
int main() {
    std::ifstream f("dati.txt");
    if (!f) return 1;
    std::string riga; double totale = 0;
    while (std::getline(f, riga)) {
        std::istringstream record(riga);
        int id; double valore; std::string extra;
        if (!(record >> id)) return 1;
        const int separatore = record.peek();
        if (separatore == std::char_traits<char>::eof() ||
            !std::isspace(static_cast<unsigned char>(separatore))) return 1;
        if (!(record >> valore) || !std::isfinite(valore) || (record >> extra)) return 1;
        if (id != 2 && valore >= 10) {
            if (!std::isfinite(totale + valore)) return 1;
            totale += valore;
        }
    }
    if (f.bad()) return 1;
    std::cout << totale << "\n";
}
