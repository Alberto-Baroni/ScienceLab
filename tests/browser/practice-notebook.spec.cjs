const {test, expect} = require('@playwright/test');

test('Ricerca globale dei problemi per più parole, materia e macroarea', async ({page}) => {
  await page.goto('/?subject=mathematics');
  await page.getByRole('button',{name:'Problemi con svolgimento'}).click();
  const search = page.getByRole('searchbox',{name:'Parole chiave'});
  const articles = page.locator('#problem-results article');
  const total = await page.evaluate(() => WorkedProblems.length);
  await expect(articles).toHaveCount(total);
  await search.fill('CULMINE parabolico velocita');
  const problem = articles.filter({hasText:'Una pallina lascia la mano'});
  await expect(problem).toBeVisible();
  await problem.locator('summary').click();
  await expect(problem.locator('ol')).toContainText('3,2 m');
  await search.fill('nessunarispostapossibile');
  await expect(page.getByRole('status')).toContainText('Nessun problema');
  await search.fill('');
  await expect(articles).toHaveCount(total);
});

test('Quaderni di fisica e matematica, copertura e correzione in seconda', async ({page}) => {
  for (const [subject, id, answer] of [['physics','frenata','50'], ['mathematics','mathematics-10','3']]) {
    await page.goto('/?subject=' + subject);
    const coverage = await page.evaluate(subject => {
      const catalog = ScienceCatalogs[subject];
      const ids = new Set(catalog.years.filter(y => y.year >= 2).flatMap(y => y.units.flatMap(u => u.labs)));
      let total = 0;
      for (const id of ids) {
        const html = PracticeNotebook.render(ScienceCatalogs.byId[id]);
        const count = (html.match(/data-study-quiz=/g) || []).length;
        if (count < 6 || /undefined|NaN|Infinity/.test(html)) throw Error(id);
        total += count;
      }
      return {labs:ids.size, total};
    }, subject);
    console.log(subject, coverage);
    await page.locator('.card-open[data-lab="'+id+'"]').click();
    await page.getByRole('tab',{name:'Quaderno di esercizi'}).click();
    const card = page.locator('#lesson section > details').first();
    await card.locator('summary').first().click();
    await card.locator('[name=response]').fill(answer);
    await card.getByRole('button',{name:'Verifica la comprensione'}).click();
    await expect(card.locator('.study-feedback')).toContainText('Corretto');
    await card.getByText('Confronta il procedimento').click();
    await expect(card.locator('ol')).toBeVisible();
    await page.locator('#library-nav').click();
    await page.locator('#reading-topic').selectOption(id);
    const chapter=page.locator('#reading-chapter');
    await expect(chapter).toContainText('Formule e condizioni');
    await chapter.getByText('Mostra lo svolgimento',{exact:true}).first().click();
    await expect(chapter.getByText('Controllo e altri casi',{exact:true}).first()).toBeVisible();
    await expect(chapter.locator('form')).toHaveCount(0);
  }
});
