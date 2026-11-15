const {test,expect}=require('@playwright/test');

test('Schema OOP nelle due lezioni, codice scaricabile e quiz con progressi',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const id of ['computing-12','i-cpp-oop']){
  await page.goto('/?subject=computing');
  await page.locator(`.card-open[data-lab="${id}"]`).click();
  await page.locator('[data-tab="theory"]').click();
  const guide=page.locator('.oop-guide');
  await expect(guide.locator('[data-oop-concept]')).toHaveCount(9);
  await expect(guide).toContainText('arrivare a zero punti vita non distrugge automaticamente un oggetto C++');
  await guide.locator('[data-oop-concept="ereditarieta"] summary').click();
  await expect(guide.locator('[data-oop-concept="ereditarieta"] code')).toContainText('class Cane : public Animale');
  await expect(guide.locator('.study-quiz')).toHaveCount(3);
 }
 const quiz=page.locator('[data-study-quiz="oop-guide:aggregazione"]');
 await quiz.getByRole('radio',{name:'Ereditarietà',exact:true}).check();
 await quiz.getByRole('button',{name:'Verifica la comprensione'}).click();
 await expect(quiz.locator('.study-feedback')).toContainText('Da rivedere');
 await quiz.getByRole('radio',{name:'Aggregazione',exact:true}).check();
 await quiz.getByRole('button',{name:'Verifica la comprensione'}).click();
 await expect(quiz.locator('.study-feedback')).toContainText('Corretto');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sciencelab-study-computing'))['oop-guide:aggregazione'])).toBe(true);
 const response=await page.request.get('/examples/cpp/oop-minecraft.cpp');
 expect(response.ok()).toBe(true);
 expect(await response.text()).toContain('class Squadra');
 expect(errors).toEqual([]);
});

test('Schema OOP leggibile su desktop e telefono',async({page})=>{
 await page.goto('/?subject=computing');
 await page.locator('.card-open[data-lab="i-cpp-oop"]').click();
 await page.locator('[data-tab="theory"]').click();
 await page.locator('.oop-guide').screenshot({path:'test-results/oop-schema-desktop.png'});
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-oop-concept="polimorfismo"] summary').click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('[data-oop-concept="polimorfismo"]').screenshot({path:'test-results/oop-polimorfismo-mobile.png'});
});
