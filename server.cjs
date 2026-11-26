const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const compilerService = require('./scripts/compiler-service.cjs');
const pythonRuntime = require('./scripts/setup-python.cjs');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const server = http.createServer(async(req,res)=>{
  if(req.url==='/api/python/status'){const available=pythonRuntime.files.every(name=>fs.existsSync(path.join(pythonRuntime.root,name)));res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({available,version:pythonRuntime.version}));return;}
  if(req.url.startsWith('/runtime/python/')){const name=req.url.slice('/runtime/python/'.length);if(!pythonRuntime.files.includes(name)){res.writeHead(404).end();return;}fs.readFile(path.join(pythonRuntime.root,name),(error,data)=>{if(error){res.writeHead(404).end('Esegui npm run setup:python');return;}res.writeHead(200,{'Content-Type':name.endsWith('.wasm')?'application/wasm':name.endsWith('.js')?'text/javascript':name.endsWith('.json')?'application/json':'application/octet-stream','Cache-Control':'public, max-age=3600'}).end(data);});return;}
  if(await compilerService.route(req,res))return;
  let name;
  try { name = decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
  if(name.split('/').some(part=>part.startsWith('.'))){res.writeHead(403).end();return;}
  const target = path.resolve(root,'.'+(name==='/'?'/index.html':name));
  if (!target.startsWith(root+path.sep)) {res.writeHead(403).end();return;}
  fs.readFile(target,(err,data)=>{if(err){res.writeHead(404).end('File non trovato');return;}res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-cache'}).end(data);});
});
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'La porta 4173 è già in uso. Se ScienceLab è già avviato, apri http://127.0.0.1:4173.':error.message);process.exitCode=1;});
server.listen(4173,'127.0.0.1',()=>{
  console.log('ScienceLab disponibile su http://127.0.0.1:4173');
  console.log('Premi Ctrl+C per arrestare il laboratorio.');
  if(process.argv.includes('--open')&&process.platform==='win32')require('node:child_process').exec('start "" "http://127.0.0.1:4173"');
});
