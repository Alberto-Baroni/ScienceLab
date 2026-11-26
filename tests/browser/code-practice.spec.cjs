const {test,expect}=require('@playwright/test');
const solutions={
 cpp:{sum:'int a,b;std::cin>>a>>b;std::cout<<a+b;',max:'int a,b;std::cin>>a>>b;std::cout<<(a>=b?a:b);','sum-loop':'int n,s=0;std::cin>>n;for(int i=1;i<=n;i++)s+=i;std::cout<<s;',positive:'int n,v,c=0;std::cin>>n;for(int i=0;i<n;i++){std::cin>>v;if(v>0)c++;}std::cout<<c;',factorial:'int n,p=1;std::cin>>n;for(int i=1;i<=n;i++)p*=i;std::cout<<p;',division:'int a,b;std::cin>>a>>b;if(b==0)std::cout<<"ERRORE";else std::cout<<a/b;'},
 c:{sum:'int a,b;scanf("%d %d",&a,&b);printf("%d",a+b);',max:'int a,b;scanf("%d %d",&a,&b);printf("%d",a>=b?a:b);','sum-loop':'int n,s=0;scanf("%d",&n);for(int i=1;i<=n;i++)s+=i;printf("%d",s);',positive:'int n,v,c=0;scanf("%d",&n);for(int i=0;i<n;i++){scanf("%d",&v);if(v>0)c++;}printf("%d",c);',factorial:'int n,p=1;scanf("%d",&n);for(int i=1;i<=n;i++)p*=i;printf("%d",p);',division:'int a,b;scanf("%d %d",&a,&b);if(b==0)printf("ERRORE");else printf("%d",a/b);'}
};
const program=(language,body)=>(language==='c'?'#include <stdio.h>\nint main(void){':'#include <iostream>\nint main(){')+body+'return 0;}';
async function open(page){await page.goto('/?subject=computing');await page.locator('.card-open[data-lab="i-cpp-start"]').click();await page.getByRole('tab',{name:'Scrivi codice'}).click();await expect(page.locator('#code-verify')).toBeEnabled();}
for(const language of ['c','cpp'])test(`${language}: sei programmi scritti dallo studente, casi limite e salvataggio`,async({page})=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await open(page);await page.locator('#code-language').selectOption(language);
 for(const [id,body]of Object.entries(solutions[language])){
  await page.locator('#code-exercise').selectOption(id);await page.locator('#code-source').fill(program(language,body));await page.locator('#code-verify').click();await expect(page.locator('#code-status')).toContainText('Verifica superata',{timeout:30000});await expect(page.locator('.code-result.success')).toHaveCount(4);
 }
 await page.locator('.theory-help').click();await expect(page.locator('#theory-dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#code-source')).toHaveValue(program(language,solutions[language].division));
 await page.reload();await page.locator('.card-open[data-lab="i-cpp-start"]').click();await page.getByRole('tab',{name:'Scrivi codice'}).click();await page.locator('#code-language').selectOption(language);await page.locator('#code-exercise').selectOption('division');await expect(page.locator('#code-source')).toHaveValue(program(language,solutions[language].division));await expect(page.locator('#code-verify')).toBeEnabled();await page.locator('#code-reset').click();await expect(page.locator('#code-status')).toContainText('Programma modificato');await expect(page.locator('#code-source')).not.toHaveValue(program(language,solutions[language].division));expect(errors).toEqual([]);
});
test('Errori reali di compilazione, output errato e programma che non termina',async({page})=>{
 test.setTimeout(60000);await open(page);await page.locator('#code-verify').click();await expect(page.locator('#code-status')).toContainText('0/4 casi corretti');
 await page.locator('#code-source').fill('int main(){ manca il codice }');await page.locator('#code-verify').click();await expect(page.locator('#code-status')).toContainText('errori di compilazione');await expect(page.locator('#code-diagnostics')).toContainText('error:');
 await page.locator('details').filter({has:page.locator('#code-input')}).locator('summary').click();await page.locator('#code-source').fill('int main(){for(;;){}}');await page.locator('#code-run').click();await expect(page.locator('#code-output')).toContainText('Tempo massimo superato',{timeout:30000});await expect(page.locator('#code-verify')).toBeEnabled();
 await page.setViewportSize({width:390,height:844});expect(await page.locator('.code-practice').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);await page.screenshot({path:'test-results/code-practice-mobile.png'});
});
test('Il modulo WebAssembly non legge file del computer e limita memoria e output',async({page})=>{
 test.setTimeout(60000);await open(page);await page.locator('#code-language').selectOption('c');await page.locator('details').filter({has:page.locator('#code-input')}).locator('summary').click();
 for(const [source,expected]of [
  ['#include <stdio.h>\nint main(void){printf("%d",fopen("README.md","r")==NULL);}','1'],
  ['#include <stdio.h>\n#include <stdlib.h>\nint main(void){printf("%d",malloc(32*1024*1024)==NULL);}','1'],
  ['#include <stdio.h>\nint main(void){for(;;)puts("x");}','Output oltre il limite']
 ]){await page.locator('#code-source').fill(source);await page.locator('#code-run').click();await expect(page.locator('#code-output')).toContainText(expected,{timeout:30000});await expect(page.locator('#code-run')).toBeEnabled();}
});
test('Endpoint locale: origine, tipo richiesta e cartelle private',async({request})=>{
 const data={language:'c',source:'int main(void){return 0;}'};
 expect((await request.post('/api/compiler/compile',{data,headers:{Origin:'https://example.com'}})).status()).toBe(403);
 expect((await request.post('/api/compiler/compile',{data:'x',headers:{Origin:'http://127.0.0.1:4173','Content-Type':'text/plain'}})).status()).toBe(403);
 expect((await request.get('/.tools/compiler-install.json')).status()).toBe(403);
});
