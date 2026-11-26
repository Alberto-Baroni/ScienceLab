studenti = [{"id": 1, "voto": 7}, {"id": 2, "voto": 5}, {"id": 3, "voto": 8}]
voti = [r["voto"] for r in studenti]
print(sum(v >= 6 for v in voti), sum(voti), sum(voti) / len(voti))
