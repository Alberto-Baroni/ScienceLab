#include <stdio.h>
#include <string.h>
int main(void) {
    char testo[32];
    if (fgets(testo, sizeof testo, stdin) == NULL) return 1;
    testo[strcspn(testo, "\n")] = '\0';
    printf("%zu\n", strlen(testo));
    return 0;
} /* Gestire il troncamento se la riga supera il buffer. */
