#include <iostream>
int main() {
    const int n = 5;
    int somma = 0, i = 1;
    while (i <= n) { somma += i; ++i; }
    std::cout << somma << "\n";
}
