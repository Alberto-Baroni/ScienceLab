class Conto:
    def __init__(self, saldo=0):
        if saldo < 0:
            raise ValueError("saldo negativo")
        self.saldo = saldo

    def versa(self, importo):
        if importo < 0:
            raise ValueError("importo negativo")
        self.saldo += importo

conto = Conto(20)
altro = Conto()
conto.versa(5)
print(conto.saldo, altro.saldo)
