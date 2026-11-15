#include <stdio.h>
int main(void) {
    int a[] = {3, 4, 5, 6, 7};
    size_t n = sizeof a / sizeof a[0], i = 2;
    if (i < n) printf("%d\n", a[i]);
    return 0;
}
