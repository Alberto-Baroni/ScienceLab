#include <algorithm>
#include <iostream>
#include <vector>
int main() {
    std::vector<int> dati{8, 3, 5, 1};
    std::sort(dati.begin(), dati.end());
    const int cercato = 5;
    auto it = std::lower_bound(dati.begin(), dati.end(), cercato);
    if (it != dati.end() && *it == cercato)
        std::cout << (it - dati.begin()) << "\n";
    else std::cout << "assente\n";
}
