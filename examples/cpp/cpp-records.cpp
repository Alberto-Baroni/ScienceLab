#include <iostream>
#include <vector>
struct Studente { int id; double voto; };
int main() {
    std::vector<Studente> classe{{1, 7}, {2, 5}, {3, 8}};
    for (const auto& s : classe)
        if (s.voto >= 6) std::cout << s.id << "\n";
}
