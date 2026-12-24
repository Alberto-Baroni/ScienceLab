const {test,expect}=require('@playwright/test');
const open=async(page,id)=>{await page.goto('/?subject=physics');await page.locator(`.card-open[data-lab="${id}"]`).click();await expect(page.locator('.metric')).toHaveCount(3);};
const customize=async page=>{if(!await page.locator('.customization').evaluate(e=>e.open))await page.locator('.customization summary').click();};
test('Tutti i 99 casi cambiano dati e risolvono la domanda del livello',async({page})=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?subject=physics');const ids=await page.evaluate(()=>LABS.filter(l=>!l.science).map(l=>l.id));
 for(const id of ids){await page.locator(`.card-open[data-lab="${id}"]`).click();await page.getByRole('button',{name:'Pausa'}).click();for(const level of ['facile','medio','difficile']){
   await page.locator(`[data-case-level="${level}"]`).click();await expect(page.locator(`[data-case-level="${level}"]`)).toHaveAttribute('aria-pressed','true');await page.getByRole('tab',{name:'02 · La sfida'}).click();
   const answer=await page.evaluate(({id,level})=>{const p=Object.fromEntries([...document.querySelectorAll('[data-number]')].map(n=>[n.dataset.number,Number(n.value)]));return ScenarioBank.question(id,p,level).answer;},{id,level});
   await page.locator('#answer').fill(String(answer));await page.getByRole('button',{name:'Verifica'}).click();await expect(page.locator('#feedback')).toContainText('Esatto');
 }await page.getByRole('button',{name:'Torna ai laboratori'}).click();}expect(errors).toEqual([]);
});
test('Teoria, curiosità e formulario ricercabile anche su mobile',async({page})=>{
 await open(page,'stevino');await page.getByRole('tab',{name:'03 · La teoria'}).click();await expect(page.locator('.formula-table tbody tr')).toHaveCount(5);await expect(page.locator('.curiosity')).toContainText('vasi comunicanti');
 await page.locator('#library-nav').click();await expect(page.locator('.knowledge-card')).toHaveCount(107);await page.locator('#library-search').fill('barometro');await expect(page.locator('.knowledge-card:visible')).toHaveCount(1);
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/biblioteca-mobile.png',fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('Parametri numerici, tema, salvataggio e import/export configurazioni',async({page})=>{
 await open(page,'stevino');await page.locator('[data-number="depth"]').fill('7.5');await expect(page.locator('#out-depth')).toContainText('7,5');await customize(page);await page.locator('#theme').selectOption('dark');await page.locator('#playback').selectOption('2');await page.locator('#pref-grid').uncheck();await page.locator('#preset-name').fill('Sensore a 7,5 m');await page.locator('#save-preset').click();await expect(page.locator('#config-status')).toContainText('salvata');
 const pending=page.waitForEvent('download');await page.locator('#export-config').click();const file=await pending,stream=await file.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);const buffer=Buffer.concat(chunks);const config=JSON.parse(buffer.toString());expect(config.parameters.depth).toBe(7.5);expect(config.preferences.theme).toBe('dark');
 await page.locator('[data-number="depth"]').fill('2');await page.locator('#import-config').setInputFiles({name:'esperimento.json',mimeType:'application/json',buffer});await expect(page.locator('#out-depth')).toContainText('7,5');await customize(page);await expect(page.locator('#config-status')).toContainText('caricata');
 await page.locator('#view-mode').selectOption('2d');await expect(page.locator('#scene')).toBeVisible();await expect(page.locator('#scene-3d')).toBeHidden();await page.reload();expect(await page.locator('html').getAttribute('data-theme')).toBe('dark');
});
test('I cinque minigiochi valutano un tentativo corretto con componenti esplicite',async({page})=>{
 test.setTimeout(90000);const configs={proiettile:{v:17.2,angle:45,h:0},frenata:{kmh:72,reaction:1,decel:10},viaggio:{vmax:10,acc:1,cruise:10,brake:1},razzo:{mass:80,thrust:1450,burn:4},nave:{mass:10000,cargo:52500,length:12,width:4,height:2,rho:1000}};
 for(const [id,params]of Object.entries(configs)){await open(page,id);await customize(page);await page.locator('#playback').selectOption('4');for(const [key,v]of Object.entries(params))await page.locator(`[data-number="${key}"]`).fill(String(v));await page.getByRole('tab',{name:'04 · Minigioco'}).click();await expect(page.locator('.game-components')).not.toBeEmpty();await page.locator('#start-game').click();await expect(page.locator('#game-feedback')).toContainText('Obiettivo raggiunto',{timeout:20000});if(['razzo','nave'].includes(id))await page.screenshot({path:`test-results/minigioco-${id}.png`,fullPage:true});}
});
test('Nuove scene 3D e relativi fallback 2D',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const ids=['incontro','inseguimento','frenata','caduta','verticale','viaggio','pozzo','razzo','navigazione','pressione','stevino','pascal','manometro','nave'];
 for(const id of ids){await open(page,id);await expect(page.locator('#scene-3d')).toBeVisible();expect(await page.locator('#scene-3d').evaluate(c=>c.getContext('webgl').getError())).toBe(0);await customize(page);await page.locator('#view-mode').selectOption('2d');await expect(page.locator('#scene')).toBeVisible();await customize(page);await page.locator('#view-mode').selectOption('3d');}
 expect(errors).toEqual([]);
});
test('Catalogo dei giochi e tentativo fallito senza falsa vittoria',async({page})=>{
 await page.goto('/?subject=physics');await page.locator('#games-nav').click();await expect(page.locator('.lab-card')).toHaveCount(20);await page.locator('.card-open[data-lab="frenata"]').click();await customize(page);await page.locator('#playback').selectOption('4');for(const [key,v]of Object.entries({kmh:20,reaction:0,decel:10}))await page.locator(`[data-number="${key}"]`).fill(String(v));await page.getByRole('tab',{name:'04 · Minigioco'}).click();await page.locator('#start-game').click();await expect(page.locator('#game-feedback')).toContainText('Riprova regolando',{timeout:5000});expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('physiclab-progress')||'{}')['game:frenata:facile'])).toBeUndefined();
});
test('Configurazione non valida viene rifiutata senza cambiare il modello',async({page})=>{
 await open(page,'pressione');await customize(page);const old=await page.locator('[data-number="area"]').inputValue();await page.locator('#import-config').setInputFiles({name:'non-valido.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,lab:'pressione',parameters:{force:500,area:0}}))});await expect(page.locator('#config-status')).toContainText('Valore non valido');await expect(page.locator('[data-number="area"]')).toHaveValue(old);await expect(page.locator('#metrics')).not.toContainText('Infinity');
});
