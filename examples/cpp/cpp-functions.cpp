#include <iostream>
void copia(int x, int d) { x += d; (void)x; /* la copia locale viene scartata */ }
void modifica(int& x, int d) { x += d; }
int main() {
    int x = 5;
    copia(x, 3); std::cout << x << "\n"; // 5
    modifica(x, 3); std::cout << x << "\n"; // 8
}
