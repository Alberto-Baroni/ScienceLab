testo = "àà"
frequenze = {}
for carattere in testo:
    frequenze[carattere] = frequenze.get(carattere, 0) + 1
print(len(testo), len(testo.encode("utf-8")), len(frequenze))
