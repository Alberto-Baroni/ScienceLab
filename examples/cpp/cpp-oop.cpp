#include <iostream>
class Figura {
public:
    virtual double area() const = 0;
    virtual ~Figura() = default;
};
class Rettangolo : public Figura {
    double b_, h_;
public:
    Rettangolo(double b, double h) : b_(b), h_(h) {}
    double area() const override { return b_ * h_; }
};
class Quadrato : public Figura {
    double l_;
public:
    explicit Quadrato(double l) : l_(l) {}
    double area() const override { return l_ * l_; }
};
double misura(const Figura& f) { return f.area(); }
int main() {
    Rettangolo r(4, 3); Quadrato q(2);
    std::cout << misura(r) + misura(q) << "\n";
}
