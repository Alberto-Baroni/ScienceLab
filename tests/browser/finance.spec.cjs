const {test,expect}=require('@playwright/test');
test('Finanza: accesso, cinque moduli e simulazioni pratiche dell’interesse composto',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('[data-subject="finance"]').click();
 await expect(page.locator('h1')).toContainText('Finanza personale');await expect(page.locator('.card-open')).toHaveCount(12);
 await page.locator('#curriculum-nav').click();await expect(page.locator('[data-grade]')).toHaveCount(5);await expect(page.locator('.grade-card').first()).toContainText('Modulo 1');
 await page.locator('[data-grade="2"]').click();await page.locator('[data-unit="unit-fin-compound"] [data-lab="fin-compound"]').click();
 await expect(page.locator('#course-scene svg')).toBeVisible();await page.locator('[data-tab="theory"]').click();
 await expect(page.locator('.finance-deep-dive')).toContainText('interessi precedenti');await expect(page.locator('[data-finance-example]')).toHaveCount(6);
 await page.locator('[data-finance-example="2"]').click();await expect(page.locator('[data-number="monthly"]')).toHaveValue('100');await expect(page.locator('[data-number="capital"]')).toHaveValue('0');await expect(page.locator('#metrics')).toContainText('40.580');
 await page.locator('[data-tab="explore"]').click();await expect(page.locator('.finance-schedule tbody tr')).toHaveCount(21);
 await page.locator('[data-number="rate"]').fill('0');await page.locator('[data-number="rate"]').dispatchEvent('input');await expect(page.locator('#metrics')).toContainText('24.000');await expect(page.locator('.finance-schedule tbody tr').last()).toContainText('24.000,00');
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'test-results/finance-mobile.png',fullPage:true});
 await page.setViewportSize({width:1440,height:1000});await page.locator('[data-tab="theory"]').click();await page.screenshot({path:'test-results/finance-theory.png',fullPage:true});
 expect(errors).toEqual([]);
});
