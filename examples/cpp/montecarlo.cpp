#include <cstdint>
#include <iostream>
int main() {
    std::uint32_t stato = 7;
    auto uniforme = [&stato]() {
        stato = stato * 1664525u + 1013904223u;
        return static_cast<double>(stato) / 4294967296.0;
    };
    const int campioni = 1000;
    int interni = 0;
    for (int i = 0; i < campioni; ++i) {
        const double x = uniforme(), y = uniforme();
        if (x*x + y*y <= 1) ++interni;
    }
    std::cout << 4.0 * interni / campioni << "\n";
}
