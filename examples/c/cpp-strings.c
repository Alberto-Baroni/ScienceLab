#include <stdio.h>
#include <string.h>
int main(void) {
    char testo[32];
    if (fgets(testo, sizeof testo, stdin) == NULL) return 1;
    size_t fine = strcspn(testo, "\n");
    if (testo[fine] == '\n') testo[fine] = '\0';
    else {
        int prossimo = getchar();
        if (prossimo != '\n' && prossimo != EOF) return 1;
        if (ferror(stdin)) return 1;
    }
    printf("%zu\n", strlen(testo));
    return 0;
} /* Rifiuta righe oltre 31 caratteri, senza contare il newline. */
