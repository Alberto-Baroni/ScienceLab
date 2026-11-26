const {test,expect}=require('@playwright/test');

test('Percorso C/C++ visibile dalla terza, programmi completi e scene interattive',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?subject=computing');
 await page.locator('#cpp-nav').click();await expect(page.locator('h1')).toHaveText('Programmare in C e C++');
 for(const year of [3,4,5])await expect(page.locator(`[data-cpp-year="${year}"]`)).toBeVisible();
 await page.locator('[data-cpp-year="3"] [data-lab="i-cpp-functions"]').click();
 await page.locator('[data-tab="theory"]').click();await expect(page.locator('.course-code')).toHaveCount(2);await expect(page.locator('.course-code').first()).toContainText('int main(void)');
 const source=await page.locator('.course-code a[download]').first().getAttribute('href');const response=await page.request.get(source);expect(response.ok()).toBe(true);expect(await response.text()).toContain('void modifica(int *p');
 await page.locator('[data-tab="explore"]').click();await page.locator('select[data-param="mode"]').selectOption('2');
 await expect(page.locator('#course-scene')).toContainText('Riferimento C++');
 await page.locator('[data-back]').click();await expect(page.locator('h1')).toHaveText('Programmare in C e C++');await expect(page.locator('#cpp-nav')).toHaveClass(/active/);
 await page.locator('#curriculum-nav').click();await page.locator('[data-grade="3"]').click();await expect(page.locator('[data-unit="cpp-3"]')).toContainText('C/C++');
 await page.setViewportSize({width:390,height:844});await page.locator('#cpp-nav').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'test-results/cpp-percorso-mobile.png',fullPage:true});expect(errors).toEqual([]);
});

async function solveRound(page,id,level,round){
 const q=await page.evaluate(({id,level,round})=>CourseGames.challenge(id,level,round),{id,level,round});
 if(q.type==='choice')await page.locator(`[data-game-choice="${q.answer}"]`).click();
 else if(q.type==='order'){
  for(let i=0;i<q.items.length;i++)await page.locator(`[data-game-order="${i}"]`).click();
  await page.locator('[data-game-check]').click();
 }else for(let i=0;i<q.pairs.length;i++){await page.locator(`[data-game-left="${i}"]`).click();await page.locator(`[data-game-right="${i}"]`).click();}
 await expect(page.locator('#game-feedback')).toContainText('Round completato');await page.locator('[data-game-next]').click();
}

for(const subject of ['physics','chemistry','mathematics','computing','biology'])test(subject+': minigiochi giocabili nei tre livelli, punteggi e persistenza',async({page})=>{
 test.setTimeout(180000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?subject='+subject);await page.locator('#games-nav').click();
 const ids=await page.evaluate(()=>LABS.filter(l=>GAMES[l.id]?.courseGame).map(l=>l.id));expect(ids.length).toBe(subject==='computing'?8:5);
 for(const id of ids){
  await page.locator(`.card-open[data-lab="${id}"]`).click();
  for(const level of ['facile','medio','difficile']){
   await page.locator(`[data-case-level="${level}"]`).click();await page.locator('[data-tab="game"]').click();
   await expect(page.locator('.game-score')).toContainText('Round 1/3');
   for(let round=0;round<3;round++)await solveRound(page,id,level,round);
   await expect(page.locator('.course-game')).toContainText('Punteggio: 300/300');
   expect(await page.evaluate(({id,level})=>{const key=document.documentElement.dataset.subject==='physics'?'physiclab-progress':document.documentElement.dataset.subject==='chemistry'?'chemistrylab-progress':document.documentElement.dataset.subject+'lab-progress';return JSON.parse(localStorage.getItem(key)||'{}')['game:'+id+':'+level];},{id,level})).toBe(true);
  }
  await page.locator('[data-back]').click();
 }
 await page.reload();await expect(page.locator('#progress-count')).toHaveText(String(ids.length));expect(errors).toEqual([]);
});

test('Errori, reset e cambio di livello non assegnano vittorie; giochi usabili su mobile',async({page})=>{
 await page.goto('/?subject=computing');await page.locator('.card-open[data-lab="computing-7"]').click();await page.locator('[data-tab="game"]').click();
 await page.locator('[data-game-choice="2"]').click();await expect(page.locator('#game-feedback')).toContainText('Riprova');await expect(page.locator('.game-score')).toContainText('Errori nel round: 1');
 await page.locator('[data-game-restart]').click();await expect(page.locator('.game-score')).toContainText('Errori nel round: 0');
 await page.locator('[data-case-level="difficile"]').click();await page.locator('[data-tab="game"]').click();await expect(page.locator('.game-score')).toContainText('Round 1/3');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('computinglab-progress')||'{}')['game:computing-7:difficile'])).toBeUndefined();
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'test-results/cpp-minigioco-mobile.png',fullPage:true});
});

test('Carte ordinate e abbinamenti: errore recuperabile e penalità reale',async({page})=>{
 await page.goto('/?subject=mathematics');await page.locator('.card-open[data-lab="mathematics-4"]').click();await page.locator('[data-tab="game"]').click();
 for(const i of [4,3,2,1,0])await page.locator(`[data-game-order="${i}"]`).click();await page.locator('[data-game-check]').click();await expect(page.locator('#game-feedback')).toContainText('Riprova');await expect(page.locator('[data-game-next]')).toHaveCount(0);
 for(let i=0;i<5;i++)await page.locator('[data-game-undo]').click();
 await solveRound(page,'mathematics-4','facile',0);await expect(page.locator('.game-score')).toContainText('Punti 75/300');
 await solveRound(page,'mathematics-4','facile',1);await solveRound(page,'mathematics-4','facile',2);await expect(page.locator('.course-game')).toContainText('Punteggio: 275/300');
 await page.locator('[data-back]').click();await page.locator('.card-open[data-lab="mathematics-15"]').click();await page.locator('[data-tab="game"]').click();
 await page.locator('[data-game-left="0"]').click();await page.locator('[data-game-right="1"]').click();await expect(page.locator('#game-feedback')).toContainText('non corrispondono');
 await solveRound(page,'mathematics-15','facile',0);await expect(page.locator('.game-score')).toContainText('Punti 75/300');
});
