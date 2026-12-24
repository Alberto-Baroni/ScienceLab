const {test, expect} = require('@playwright/test');

test('La sfida accetta zero esatto e il flusso elettrico mostrato nei risultati', async ({page}) => {
  for (const [subject,id,level,params,expected] of [
    ['mathematics','m-esponenziali','medio',{b:3,a:3,n:27},'0'],
    ['physics','f-spostamento','difficile',{C:4,V:6,t:3},'2710639']
  ]) {
    await page.goto('/?subject='+subject);
    await page.locator('.card-open[data-lab="'+id+'"]').click();
    await page.locator('[data-case-level="'+level+'"]').click();
    for (const [key,value] of Object.entries(params)) {
      const input=page.locator('[data-number="'+key+'"]');
      await input.fill(String(value));
      await input.blur();
    }
    await page.locator('.lab-tab[data-tab="challenge"]').click();
    const metric=page.locator('#metrics .metric strong').nth(level==='medio'?1:2);
    await expect(metric).toContainText(expected);
    await page.locator('#answer').fill(expected);
    await page.locator('#answer-form button').click();
    await expect(page.locator('#feedback')).toContainText('Esatto');
  }
});

test('Le integrazioni dalla seconda alla quinta sono consultabili anche senza simulatore', async ({page}) => {
  for (const subject of ['physics','mathematics']) {
    await page.goto('/?subject='+subject);
    await page.locator('#library-nav').click();
    const ids = await page.evaluate(subject => CurriculumUnits.labs[subject].map(row => row[0]),subject);
    for (const id of ids) {
      await page.locator('#reading-topic').selectOption(id);
      const chapter = page.locator('#reading-chapter');
      await expect(chapter).toContainText('Formule e condizioni');
      await expect(chapter).toContainText('Altri casi risolti');
      await expect(chapter.locator('.worked-problem')).toHaveCount(6);
      await expect(chapter.locator('.worked-problem .eyebrow')).toHaveText([
        'Base','Base','Intermedio','Intermedio','Avanzato','Avanzato · Caso limite'
      ]);
      await chapter.getByText('Mostra lo svolgimento',{exact:true}).first().click();
      await expect(chapter.getByText('Controllo e altri casi',{exact:true}).first()).toBeVisible();
      await expect(chapter).not.toContainText(/undefined|NaN|Infinity/);
    }
  }
});

test('Filtri dei problemi per difficoltà, casi limite e argomento', async ({page}) => {
  await page.goto('/?subject=physics');
  await page.locator('[data-problem-search]').first().click();
  const results=page.locator('#problem-results article');
  for(const level of ['Base','Intermedio','Avanzato']){
    await page.locator('#problem-level').selectOption(level);
    await expect(results).toHaveCount(84);
  }
  await page.locator('#problem-boundary').check();
  await expect(results).toHaveCount(42);
  await page.locator('#problem-search').fill('Atwood');
  await expect(results).toHaveCount(1);
  await results.locator('summary').click();
  await expect(results.locator('ol')).toContainText('2,4 m');
});

test('Composizione del moto in seconda, dal laboratorio ai problemi svolti', async ({page}) => {
  await page.goto('/?subject=physics');
  await page.locator('.card-open[data-lab="f-composizione"]').click();
  const scene = page.locator('[data-scene-kind="motion-composition"]');
  await expect(scene).toContainText('Δx = 6 m');
  await expect(scene).toContainText('Δy = 8 m');
  for (const [key,value] of [['vx','-3'],['vy','0']]) {
    const control = page.locator('[data-number="'+key+'"]');
    await control.fill(value);
    await control.blur();
  }
  await expect(scene).toContainText('Fermo rispetto al pavimento');
  await page.getByRole('tab',{name:'Quaderno di esercizi'}).click();
  await expect(page.locator('#lesson')).toContainText('Quaderno di esercizi · 2ª');
  await page.getByRole('button',{name:'Cerca in tutti i problemi'}).click();
  await page.locator('#problem-search').fill('composizione del moto');
  await expect(page.locator('#problem-results article').filter({hasText:'Composizione del moto nel piano'})).toHaveCount(5);
});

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
