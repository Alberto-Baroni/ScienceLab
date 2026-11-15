#include <stdio.h>
int main(void) {
    int n = 5, somma = 0;
    for (int i = 1; i <= n; ++i) somma += i;
    printf("%d\n", somma);
    return 0;
}
