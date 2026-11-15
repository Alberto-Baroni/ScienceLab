const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const server = http.createServer((req,res)=>{
  let name;
  try { name = decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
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
