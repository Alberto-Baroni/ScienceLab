#include <stdio.h>
int main(void) {
    FILE *f = fopen("dati.txt", "r");
    if (f == NULL) return 1;
    int id = 0, esito = 0; double valore = 0, totale = 0;
    while ((esito = fscanf(f, "%d %lf", &id, &valore)) == 2)
        if (id != 2 && valore >= 10) totale += valore;
    int errore = ferror(f) || esito != EOF;
    if (fclose(f) != 0) errore = 1;
    if (errore) return 1;
    printf("%.2f\n", totale);
    return 0;
}
