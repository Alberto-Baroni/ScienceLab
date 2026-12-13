const {test,expect}=require('@playwright/test');
for(const [subject,id] of [['physics','vettori'],['chemistry','c-soluzioni'],['mathematics','m-ruffini'],['computing','computing-9'],['biology','biology-8'],['finance','fin-compound']]){
 test(`${subject}: teoria contestuale senza perdere la sfida`,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/?subject='+subject);await page.locator(`.card-open[data-lab="${id}"]`).click();
  await page.locator('.lab-tab[data-tab="challenge"]').click();
  const answer=page.locator('#answer');if(await answer.count())await answer.fill('123');
  const before=await page.locator('#metrics').innerText();
  await page.locator('.theory-help').click();
  const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Procedimento con i tuoi dati');
  await expect(dialog.locator('.formula-table tbody tr').first()).toBeVisible();
  await dialog.locator('.theory-boundary summary').first().click();
  await expect(dialog.locator('.theory-boundary').first().locator('article').first()).toBeVisible();
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
  expect(await page.locator('#metrics').innerText()).toBe(before);
  if(await answer.count())await expect(answer).toHaveValue('123');
  await page.locator('.theory-control-help').first().click();await expect(dialog).toContainText('Capire il controllo');
  expect(await dialog.evaluate(el=>el.scrollTop)).toBe(0);
  await dialog.getByRole('button',{name:'Chiudi teoria'}).click();
  await page.locator('[data-tab="theory"]').click();await expect(page.locator('#lesson .theory-extension')).toBeVisible();
  await page.setViewportSize({width:390,height:844});await page.locator('.theory-help').click();
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await page.screenshot({path:`test-results/theory-${subject}.png`,fullPage:true});
  expect(errors).toEqual([]);
 });
}
test('Biblioteca: approfondimento e ritorno al laboratorio',async({page})=>{
 await page.goto('/?subject=mathematics');await page.locator('#library-nav').click();
 await page.locator('#library-search').fill('Ruffini');
 await page.locator('[data-theory-lab="m-ruffini"]').click();
 await expect(page.locator('[data-tab="theory"]')).toHaveAttribute('aria-selected','true');
 await expect(page.locator('#lesson')).toContainText('R=−1');
});

test('Biblioteca: ricerca per macroarea e principio applicato', async ({page}) => {
  await page.goto('/?subject=physics');
  await page.locator('#library-nav').click();
  const search = page.locator('#library-search');
  const card = page.locator('.knowledge-card').filter({has: page.locator('[data-lab="proiettile"]')});
  await expect(card).not.toHaveAttribute('open', '');
  await expect(card.locator('.library-topic')).toBeVisible();
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 900});
    const title = await card.locator('.library-title').boundingBox();
    const metadata = await card.locator('.library-topic b').first().boundingBox();
    expect(metadata.y).toBeGreaterThan(title.y + title.height);
    expect(metadata.x + metadata.width).toBeLessThanOrEqual(width);
  }
  for (const query of ['moto parabolico', 'indipendenza dei moti di Galileo']) {
    await search.fill(query);
    await expect(card.locator('summary')).toBeVisible();
    await expect(card.locator('summary')).toContainText(query, {ignoreCase:true});
  }
});
