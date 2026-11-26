from io import StringIO

try:
    with StringIO("1\n2\n3\n") as dati:
        totale = sum(int(riga) for riga in dati)
    print(totale, dati.closed)
except ValueError:
    print("DATO NON VALIDO")
