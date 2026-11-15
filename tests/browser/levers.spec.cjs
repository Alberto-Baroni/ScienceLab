const {test,expect}=require('@playwright/test');
test('Tre generi nella stessa sezione, etichette fisiche e teoria',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?subject=physics');await page.locator('.filter[data-filter="3"]').click();
 for(const [id,kind]of [['leva','primo'],['leva-secondo','secondo'],['leva-terzo','terzo']]){
  await page.locator(`.card-open[data-lab="${id}"]`).click();await expect(page.locator('h1')).toContainText(kind+' genere');await expect(page.locator('#scene-3d')).toBeVisible();expect(await page.locator('#scene-3d').evaluate(c=>c.getContext('webgl').getError())).toBe(0);
  await page.locator('.simulation').screenshot({path:'test-results/'+id+'.png'});await page.getByRole('tab',{name:'03 · La teoria'}).click();await expect(page.locator('#lesson')).toContainText('Formulario completo');await expect(page.locator('#lesson')).toContainText('V =');
  await page.getByRole('button',{name:'Torna ai laboratori'}).click();
 }expect(errors).toEqual([]);
});
test('Equilibrio nei tre minigiochi e fallback 2D',async({page})=>{
 test.setTimeout(45000);for(const [id,params]of Object.entries({leva:{m:2,n:2,left:1,right:1},'leva-secondo':{load:60,power:196.2,arm:.6,extra:1.2},'leva-terzo':{load:5,power:147.15,arm:.5,extra:1}})){
  await page.goto('/?subject=physics');await page.locator(`.card-open[data-lab="${id}"]`).click();for(const [key,n]of Object.entries(params))await page.locator(`[data-number="${key}"]`).fill(String(n));await page.locator('.customization summary').click();await page.locator('#playback').selectOption('4');await page.locator('#view-mode').selectOption('2d');await expect(page.locator('#scene')).toBeVisible();await page.getByRole('tab',{name:'04 · Minigioco'}).click();await expect(page.locator('.game-components')).toContainText('Fulcro O');await page.locator('#start-game').click();await expect(page.locator('#game-feedback')).toContainText('Obiettivo raggiunto',{timeout:12000});
 }
});
test('Ricerca leve mostra le tre casistiche',async({page})=>{
 await page.goto('/?subject=physics');await page.locator('#search').fill('leve');await expect(page.locator('.lab-card')).toHaveCount(3);await expect(page.locator('.nav-item[data-category="3"]')).toContainText('Sistemi e corpi rigidi');
});
