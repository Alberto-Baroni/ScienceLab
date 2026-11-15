const {test,expect}=require('@playwright/test');

test('Ogni anteprima scientifica usa il proprio laboratorio, senza immagini mancanti',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const subject of ['physics','chemistry','mathematics','computing','biology']){
  await page.goto('/?subject='+subject);
  const result=await page.evaluate(async()=>{
   const failures=[];
   for(const l of LABS){
    const art=document.querySelector(`.card-art[data-lab="${l.id}"]`);
    if(l.course){if(!art.querySelector('svg[data-scene-kind]'))failures.push(l.id);}
    else if(l.science||l.extended){
     const img=art.querySelector('img');
     if(!img||img.dataset.previewLab!==l.id){failures.push(l.id);continue;}
     await img.decode();
     const canvas=document.createElement('canvas');canvas.width=80;canvas.height=42;
     const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,80,42);
     const rgba=ctx.getImageData(0,0,80,42).data,colors=new Set();
     for(let i=0;i<rgba.length;i+=4)colors.add(`${rgba[i]},${rgba[i+1]},${rgba[i+2]}`);
     if(colors.size<15)failures.push(l.id+': immagine vuota');
    }else if(!art.querySelector('svg'))failures.push(l.id);
   }
   return failures;
  });
  expect(result,subject).toEqual([]);
 }
 expect(errors).toEqual([]);
});

test('Le nove schede segnalate hanno immagini distinte e pertinenti anche dopo ricerca e resize',async({page})=>{
 await page.goto('/?subject=physics');
 const ids=['strumenti','proporzioni','equilibrio-funi','temperatura','calorimetria','passaggi','gas','rifrazione','lenti'];
 const sources=[];
 for(const id of ids){const img=page.locator(`.card-art[data-lab="${id}"] img`);await expect(img).toBeVisible();sources.push(await img.getAttribute('src'));}
 expect(new Set(sources).size).toBe(ids.length);
 await page.locator('#search').fill('dilatazione');
 await expect(page.locator('.lab-preview')).toHaveCount(1);
 await expect(page.locator('.lab-preview')).toHaveAttribute('data-preview-lab','temperatura');
 await page.locator('#search').fill('');
 await page.evaluate(ids=>{for(const card of document.querySelectorAll('.lab-card'))card.hidden=!ids.includes(card.querySelector('[data-lab]').dataset.lab);},ids);
 await page.locator('#cards').screenshot({path:'test-results/anteprime-corrette-desktop.png'});
 await page.setViewportSize({width:390,height:844});
 await expect(page.locator('.card-art[data-lab="temperatura"] img')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('#cards').screenshot({path:'test-results/anteprime-corrette-mobile.png'});
});
