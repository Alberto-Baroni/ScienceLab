#include <iostream>
#include <vector>
int main() {
    std::vector<int> a{3, 4, 5, 6, 7};
    std::size_t i = 2;
    if (i < a.size()) std::cout << a.at(i) << "\n";
}
