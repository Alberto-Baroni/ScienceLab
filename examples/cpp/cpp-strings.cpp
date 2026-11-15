#include <iostream>
#include <string>
int main() {
    std::string testo;
    if (!std::getline(std::cin, testo)) return 1;
    std::cout << testo.size() << "\n";
}
