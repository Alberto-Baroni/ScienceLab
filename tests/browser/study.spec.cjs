const {test,expect}=require('@playwright/test');
test('Nuove materie: laboratori completi, cinque classi e progressi',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.locator('.subject-card')).toHaveCount(5);
 for(const [subject,count]of [['mathematics',39],['computing',42],['biology',31]]){
  await page.locator(`[data-subject="${subject}"]`).click();await expect(page.locator('.lab-card')).toHaveCount(count);await page.locator('#curriculum-nav').click();for(let year=1;year<=5;year++){await page.locator(`[data-grade="${year}"]`).click();expect(await page.locator('.curriculum-units [data-lab]').count()).toBeGreaterThan(0);}
  await page.locator('[data-home]').click();await page.locator('.card-open').first().click();await expect(page.locator('#course-scene svg')).toBeVisible();await expect(page.locator('.metric')).toHaveCount(3);await page.locator('[data-tab="theory"]').first().click();await expect(page.locator('.formula-table tbody tr')).toHaveCount(3);await expect(page.locator('.study-quiz')).toHaveCount(4);
  await page.locator('[data-tab="challenge"]').first().click();const answer=await page.evaluate(()=>{const id=LABS[0].id,p=Object.fromEntries([...document.querySelectorAll('[data-number],select[data-param]')].map(el=>[el.dataset.number||el.dataset.param,Number(el.value)]));return ScenarioBank.question(id,p,'facile').answer;});await page.locator('#answer').fill(String(answer).replace('.',','));await page.locator('#answer-form button').click();await expect(page.locator('#feedback')).toContainText('Esatto');await page.reload();await expect(page.locator('#progress-count')).toHaveText('1');await page.locator('#subjects-nav').click();
 }expect(errors).toEqual([]);
});
test('Quiz precedenti: virgola e valori non finiti',async({page})=>{
 for(const [subject,id]of [['physics','vettori'],['chemistry','c-mole']]){
  await page.goto('/?subject='+subject);await page.locator(`.card-open[data-lab="${id}"]`).click();await page.locator('.lab-tab[data-tab="theory"]').click();await expect(page.locator('.study-quiz')).toHaveCount(6);const form=page.locator('.study-quiz').nth(4);await form.locator('[name=response]').fill(subject==='physics'?'0,1':'0,4');await form.getByRole('button',{name:'Verifica la comprensione'}).click();await expect(form.locator('.study-feedback')).toContainText('Corretto');await form.locator('[name=response]').fill('Infinity');await form.getByRole('button',{name:'Verifica la comprensione'}).click();await expect(form.locator('.study-feedback')).toContainText('numero valido');
 }expect(await page.evaluate(()=>Boolean(localStorage.getItem('sciencelab-study-physics')&&localStorage.getItem('sciencelab-study-chemistry')))).toBe(true);
});
