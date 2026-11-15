#include <iostream>
int main() {
    int a = 7, b = 3;
    std::cout << a / b << " " << a % b << " "
              << static_cast<double>(a) / b << "\n";
}
