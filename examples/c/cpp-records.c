#include <stdio.h>
struct Studente { int id; double voto; };
int main(void) {
    struct Studente classe[] = {{1, 7}, {2, 5}, {3, 8}};
    for (size_t i = 0; i < 3; ++i)
        if (classe[i].voto >= 6) printf("%d\n", classe[i].id);
    return 0;
}
