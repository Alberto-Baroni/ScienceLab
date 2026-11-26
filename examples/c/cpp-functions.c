#include <stdio.h>
void copia(int x, int d) { x += d; (void)x; /* la copia locale viene scartata */ }
void modifica(int *p, int d) { if (p != NULL) *p += d; }
int main(void) {
    int x = 5;
    copia(x, 3); printf("%d\n", x); /* 5 */
    modifica(&x, 3); printf("%d\n", x); /* 8 */
    return 0;
}
