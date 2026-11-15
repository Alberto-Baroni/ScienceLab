/* Verifica isolata: porta temporanea, nessuna modifica ai report degli altri test. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
process.env.PLAYWRIGHT_BROWSERS_PATH=path.resolve(__dirname,'../.browser-cache');
const temporaryRoot=process.env.KARNAUGH_TEST_OUTPUT||path.resolve(__dirname,'../.tmp/karnaugh-browser');
fs.mkdirSync(temporaryRoot,{recursive:true});process.env.TEMP=temporaryRoot;process.env.TMP=temporaryRoot;
const {chromium}=require('playwright');
(async()=>{
 const root=path.resolve(__dirname,'..'),output=process.env.KARNAUGH_TEST_OUTPUT;
 const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(data);});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?subject=computing`);
  await page.locator('.card-open[data-lab="computing-2"]').click();
  const panel=page.locator('.karnaugh-lesson');await panel.waitFor();
  assert.match(await panel.locator('.kmap-result').innerText(),/F = C/);
  await panel.locator('[data-kmap-cell="0"]').click();
  assert.equal(await panel.locator('[data-kmap-cell="0"] strong').innerText(),'1');
  await panel.locator('[data-kmap-vars]').selectOption('2');
  assert.equal(await panel.locator('[data-kmap-cell]').count(),4);
  await panel.locator('[data-kmap-example]').selectOption('4');
  assert.match(await panel.locator('.kmap-result').innerText(),/F = ¬B·¬D/);
  await panel.locator('[data-kmap-group="0"]').click();
  assert.equal(await panel.locator('.is-group').count(),4);
  assert.deepEqual(await panel.locator('.is-group').evaluateAll(els=>els.map(el=>Number(el.dataset.kmapCell)).sort((a,b)=>a-b)),[0,2,8,10]);
  await panel.locator('[data-kmap-truth] summary').click();
  assert.equal(await panel.locator('.kmap-truth tbody tr').count(),16);
  if(output){fs.mkdirSync(output,{recursive:true});await panel.screenshot({path:path.join(output,'karnaugh-desktop.png')});}
  await panel.locator('[data-kmap-example]').selectOption('dc');
  assert.equal(await panel.locator('.is-dc').count(),2);
  assert.match(await panel.locator('.kmap-result').innerText(),/F = C/);
  await panel.locator('[data-kmap-clear]').click();
  assert.match(await panel.locator('.kmap-result').innerText(),/F = 0/);
  await page.locator('[data-tab="theory"]').first().click();
  assert.equal(await panel.count(),1);
  const quiz=panel.locator('.study-quiz').last();await quiz.locator('[name="response"]').fill('2');
  await quiz.getByRole('button',{name:'Verifica la comprensione'}).click();
  assert.match(await quiz.locator('.study-feedback').innerText(),/Corretto/);
  await page.setViewportSize({width:390,height:844});
  const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('main *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>({tag:el.tagName,cls:el.className,right:el.getBoundingClientRect().right})).slice(0,12)}));
  assert.ok(layout.scroll<=layout.width,JSON.stringify(layout));
  if(output)await panel.screenshot({path:path.join(output,'karnaugh-mobile.png')});
  await page.locator('[data-back]').click();await page.locator('#search').fill('Karnaugh');
  assert.equal(await page.locator('.lab-card').count(),1);
  assert.deepEqual(errors,[]);
  console.log('Karnaugh: navigazione, celle, esempi, gruppi ai bordi, tabella, quiz, ricerca e mobile verificati.');
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
