#include <stdio.h>
int main(void) {
    int a = 7, b = 3;
    printf("%d %d %.6f\n", a / b, a % b, (double)a / b);
    return 0;
}
