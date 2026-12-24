const {test,expect}=require('@playwright/test');
test('Tutti i laboratori renderizzano anche agli estremi',async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?subject=physics');
 await expect(page.locator('.lab-card')).toHaveCount(107);await page.screenshot({path:'test-results/home.png',fullPage:true});
 const ids=await page.evaluate(()=>LABS.filter(l=>!l.science).map(l=>l.id));
 for(const id of ids){
  await page.locator(`.card-open[data-lab="${id}"]`).click();await page.getByRole('button',{name:'Pausa'}).click();await expect(page.locator('.metric')).toHaveCount(3);
  if(['vettori','prodotti','proiettile','circolare','armonico','newton','energia','urti','rotolamento','leva'].includes(id)){
   await expect(page.locator('#scene-3d')).toBeVisible();
   expect(await page.locator('#scene-3d').evaluate(c=>c.getContext('webgl').getError()),id).toBe(0);
   if(['prodotti','proiettile','newton','rotolamento'].includes(id))await page.screenshot({path:`test-results/${id}.png`,fullPage:true});
  }
  for(const edge of ['min','max']){
   await page.locator('[data-param]').evaluateAll((nodes,edge)=>{for(const n of nodes){n.value=n[edge];n.dispatchEvent(new Event('input',{bubbles:true}));}},edge);
   await expect(page.locator('#metrics')).not.toContainText('NaN');
  }
  await page.getByRole('tab',{name:'03 · La teoria'}).click();await expect(page.locator('#lesson')).toContainText('Formulario completo del laboratorio');
  await page.getByRole('button',{name:'Torna ai laboratori'}).click();
 }expect(errors).toEqual([]);
});
test('Sfida con virgola e persistenza',async({page})=>{
 await page.goto('/?subject=physics');await page.locator('.card-open[data-lab="misure"]').click();await page.getByRole('tab',{name:'02 · La sfida'}).click();
 await page.locator('#answer').fill('10');await page.getByRole('button',{name:'Verifica'}).click();await expect(page.locator('#feedback')).toContainText('Quasi');
 await page.getByRole('button',{name:'Mi dai un indizio?'}).click();await expect(page.locator('#feedback')).toContainText('dividi per 5');
 await page.locator('#answer').fill('12,4');await page.getByRole('button',{name:'Verifica'}).click();await expect(page.locator('#feedback')).toContainText('Esatto');
 await page.reload();await expect(page.locator('#progress-count')).toHaveText('1');await page.getByRole('button',{name:'I miei progressi'}).click();await expect(page.locator('.lab-card')).toHaveCount(1);
});
test('Ricerca, filtro e assenza di connessioni esterne',async({page})=>{
 const remote=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173')&&!r.url().startsWith('data:'))remote.push(r.url());});await page.goto('/?subject=physics');
 await page.getByRole('textbox',{name:'Cerca laboratori'}).fill('parabolico');
 await expect(page.locator('.lab-card')).toHaveCount(2);
 await expect(page.locator('.card-open[data-lab="proiettile"]')).toBeVisible();
 await expect(page.locator('.card-open[data-lab="f-composizione"]')).toBeVisible();
 await page.getByRole('textbox',{name:'Cerca laboratori'}).fill('');await page.locator('.filter[data-filter="0"]').click();await expect(page.locator('.lab-card')).toHaveCount(6);expect(remote).toEqual([]);
});
test('Mobile senza overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/?subject=physics');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('.card-open[data-lab="vettori"]').click();await expect(page.locator('.metric')).toHaveCount(3);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'test-results/mobile.png',fullPage:true});
});
test('Pausa ed esportazione CSV',async({page})=>{
 await page.goto('/?subject=physics');await page.locator('.card-open[data-lab="rettilineo"]').click();await page.getByRole('button',{name:'Pausa'}).click();const before=await page.locator('#time').innerText();await page.waitForTimeout(150);expect(await page.locator('#time').innerText()).toBe(before);
 const pending=page.waitForEvent('download');await page.locator('#download').click();const file=await pending;expect(file.suggestedFilename()).toBe('physiclab-rettilineo.csv');const stream=await file.createReadStream();const chunks=[];for await(const chunk of stream)chunks.push(chunk);expect(Buffer.concat(chunks).toString('utf8')).toContain('Accelerazione');
});

test('Camera da tastiera e fallback senza WebGL',async({page})=>{
 await page.goto('/?subject=physics');await page.locator('.card-open[data-lab="prodotti"]').click();
 await page.getByRole('button',{name:'Pausa'}).click();const canvas=page.locator('#scene-3d');await canvas.focus();
 const before=await canvas.screenshot();await page.keyboard.press('ArrowRight');await page.waitForTimeout(100);const after=await canvas.screenshot();expect(before.equals(after)).toBe(false);
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl')return null;return original.call(this,type,...args);};});
 await page.reload();await page.locator('.card-open[data-lab="vettori"]').click();await expect(page.locator('#scene-3d')).toBeHidden();await expect(page.locator('#scene')).toBeVisible();await expect(page.locator('.metric')).toHaveCount(3);
});
