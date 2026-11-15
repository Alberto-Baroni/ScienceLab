#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
int main() {
    std::ifstream f("dati.txt");
    if (!f) return 1;
    std::string riga; double totale = 0;
    while (std::getline(f, riga)) {
        std::istringstream record(riga);
        int id; double valore; std::string extra;
        if (!(record >> id >> valore) || (record >> extra)) return 1;
        if (id != 2 && valore >= 10) totale += valore;
    }
    if (f.bad()) return 1;
    std::cout << totale << "\n";
}
