const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const fixture=require('../course-fixture.cjs')();
const solutions={sum:'a, b = map(int, input().split())\nprint(a + b)',max:'a, b = map(int, input().split())\nprint(max(a, b))','sum-loop':'n = int(input())\ns = 0\nfor i in range(1, n + 1):\n    s += i\nprint(s)',positive:'import sys\ndati = list(map(int, sys.stdin.read().split()))\nn = dati[0]\nprint(sum(x > 0 for x in dati[1:1+n]))',factorial:'n = int(input())\np = 1\nfor i in range(1, n + 1):\n    p *= i\nprint(p)',division:'a, b = map(int, input().split())\nif b == 0:\n    print("ERRORE")\nelse:\n    print(a // b)'};
Object.assign(solutions,{
 unicode:'import sys\ntesto = sys.stdin.readline().removesuffix("\\n")\nprint(len(testo), len(testo.encode("utf-8")))',
 records:'import sys\ndati = list(map(int, sys.stdin.read().split()))\nn, soglia = dati[:2]\nstudenti = [{"voto": v} for v in dati[2:2+n]]\nprint(sum(r["voto"] >= soglia for r in studenti), sum(r["voto"] for r in studenti))',
 lines:'import sys\ntry:\n    totale = sum(int(riga) for riga in sys.stdin)\n    print(totale)\nexcept ValueError:\n    print("ERRORE")',
 account:'class Conto:\n    def __init__(self, saldo=0):\n        if saldo < 0:\n            raise ValueError()\n        self.saldo = saldo\n    def versa(self, valore):\n        if valore < 0:\n            raise ValueError()\n        self.saldo += valore\ntry:\n    s, v = map(int, input().split())\n    conto, altro = Conto(s), Conto()\n    conto.versa(v)\n    print(conto.saldo, altro.saldo)\nexcept ValueError:\n    print("ERRORE")'
});
async function open(page){await page.goto('/?subject=computing');await page.locator('#python-nav').click();await page.locator('[data-lab="i-python-start"]').click();await page.getByRole('tab',{name:'Scrivi codice'}).click();await expect(page.locator('#code-verify')).toBeEnabled();await expect(page.locator('#code-language')).toHaveValue('python');}
test('Percorso Python: nove tappe, teoria, formule, esempi scaricabili e ritorno',async({page})=>{
 await page.goto('/?subject=computing');await page.locator('#python-nav').click();await expect(page.locator('[data-python-year]')).toHaveCount(3);
 for(const [id]of fixture.PythonCourse.labs){
  await page.locator(`[data-lab="${id}"]`).click();await page.getByRole('tab',{name:'La teoria',exact:false}).click();await expect(page.locator('#lesson .theory-lesson')).toContainText('Formulario e condizioni');await expect(page.locator('#lesson .theory-extension')).toContainText('Casi limite');await page.locator('.course-code summary').click();const link=page.getByRole('link',{name:'Scarica programma Python'});await expect(link).toHaveAttribute('href',`examples/python/${id.slice(2)}.py`);await page.locator('.theory-help').click();await expect(page.locator('#theory-dialog')).toBeVisible();await page.keyboard.press('Escape');await page.locator('[data-back]').click();await expect(page.locator('[data-python-year]')).toHaveCount(3);
 }
});
test('Python reale: output di tutti i nove programmi mostrati nelle lezioni',async({page})=>{
 test.setTimeout(120000);await page.goto('/?subject=computing');
 for(const [model,example]of Object.entries(fixture.PythonCourse.examples)){
  expect(fs.readFileSync(`examples/python/${model}.py`,'utf8')).toBe(example.source);
  const r=await page.evaluate(async({source,input})=>CodePractice.runPython(source,input),example);expect(r.error,model).toBeUndefined();expect(r.status,model).toBe(0);expect(r.stdout,model).toBe(example.output);
 }
});
test('Dieci verifiche Python, 40 casi inclusi limiti, salvataggio e cambio linguaggio',async({page})=>{
 test.setTimeout(120000);await open(page);
 for(const [id,source]of Object.entries(solutions)){await page.locator('#code-exercise').selectOption(id);await page.locator('#code-source').fill(source);await page.locator('#code-verify').click();await expect(page.locator('#code-status')).toContainText('Verifica superata',{timeout:30000});await expect(page.locator('.code-result.success')).toHaveCount(4);}
 await page.locator('#code-exercise').selectOption('division');await expect(page.locator('#code-task')).toContainText('meno infinito');await page.locator('#code-language').selectOption('cpp');await expect(page.locator('#code-task')).toContainText('verso zero');await page.locator('#code-language').selectOption('python');await expect(page.locator('#code-source')).toHaveValue(solutions.division);
 await page.reload();await page.locator('#python-nav').click();await page.locator('[data-lab="i-python-operators"]').click();await page.getByRole('tab',{name:'Scrivi codice'}).click();await expect(page.locator('#code-source')).toHaveValue(solutions.division);await expect(page.locator('#code-verify')).toBeEnabled();await page.locator('#code-reset').click();await expect(page.locator('#code-status')).toContainText('Programma modificato');
});
test('Python: sintassi, eccezioni, EOF, ciclo infinito, output e isolamento',async({page})=>{
 test.setTimeout(120000);await open(page);await page.locator('#code-source').fill('if True\n    print(1)');await page.locator('#code-verify').click();await expect(page.locator('#code-status')).toContainText('errori di sintassi',{timeout:30000});await expect(page.locator('#code-diagnostics')).toContainText('SyntaxError');
 for(const [source,input,expected]of [
  ['print(1 / 0)','', 'ZeroDivisionError'],['print(input())','', 'EOFError'],['while True:\n    pass','', 'Tempo massimo superato'],['while True:\n    print("x" * 1000)','', 'Output oltre il limite'],['print("àè🙂")','', 'àè🙂'],['open("prova.txt", "w").write("ok")\nprint("creato")','', 'creato'],['import os\nprint(os.path.exists("prova.txt"))','', 'False'],['import sys\nprint("uscita corretta")\nsys.exit(0)','','uscita corretta']
 ]){const r=await page.evaluate(async args=>CodePractice.runPython(args.source,args.input),{source,input});expect(r.error||r.stdout,source).toContain(expected);}
 await page.setViewportSize({width:390,height:844});expect(await page.locator('.code-practice').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);await page.screenshot({path:'test-results/python-mobile.png',fullPage:true});
});
test('Python: esecuzione locale senza richieste Internet',async({page})=>{
 await page.route('https://**/*',route=>route.abort());await page.goto('/?subject=computing');
 const r=await page.evaluate(()=>CodePractice.runPython('import math\nprint(math.isqrt(81))',''));expect(r.status).toBe(0);expect(r.stdout).toBe('9\n');
});
