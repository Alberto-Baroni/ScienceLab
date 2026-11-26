#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <errno.h>
#include <limits.h>
#include <math.h>
int main(void) {
    FILE *f = fopen("dati.txt", "r");
    if (f == NULL) return 1;
    char riga[256]; double totale = 0; int errore = 0;
    while (fgets(riga, sizeof riga, f) != NULL) {
        if (strchr(riga, '\n') == NULL) {
            int prossimo = fgetc(f);
            if (prossimo != '\n' && prossimo != EOF) { errore = 1; break; }
        }
        char *fine = NULL;
        errno = 0;
        long id = strtol(riga, &fine, 10);
        if (errno || fine == riga || id < INT_MIN || id > INT_MAX ||
            !isspace((unsigned char)*fine)) { errore = 1; break; }
        char *inizio = fine;
        errno = 0;
        double valore = strtod(inizio, &fine);
        if (errno || fine == inizio || !isfinite(valore)) { errore = 1; break; }
        while (isspace((unsigned char)*fine)) ++fine;
        if (*fine != '\0') { errore = 1; break; }
        if (id != 2 && valore >= 10) {
            if (!isfinite(totale + valore)) { errore = 1; break; }
            totale += valore;
        }
    }
    if (ferror(f)) errore = 1;
    if (fclose(f) != 0) errore = 1;
    if (errore) return 1;
    printf("%.2f\n", totale);
    return 0;
}
