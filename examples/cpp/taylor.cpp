#include <cmath>
#include <iostream>
int main() {
    const double x = 1.0; // radianti
    const int termini = 4;
    double termine = x, seno = 0;
    for (int k = 0; k < termini; ++k) {
        seno += termine;
        termine *= -x*x / ((2*k + 2.0)*(2*k + 3.0));
    }
    double e = 1, t = 1;
    for (int k = 1; k <= termini; ++k) { t /= k; e += t; }
    std::cout << seno << " " << std::abs(seno - std::sin(x))
              << " " << e << "\n";
}
