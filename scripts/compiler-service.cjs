const fs=require('node:fs/promises'),path=require('node:path'),{execFile}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const sdk=process.env.SCIENCELAB_WASI_SDK||path.join(root,'.tools','wasi-sdk-34.0-x86_64-windows');
const headers=new Set('stdio.h stdlib.h string.h ctype.h math.h limits.h stdint.h stdbool.h errno.h iostream vector string algorithm iomanip cmath limits cstdint numeric cstdio cstdlib cstring cctype cerrno'.split(' '));
let active=false;
// Maschera stringhe e commenti mantenendo le posizioni delle direttive reali.
function codeOnly(source){return source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,m=>m.replace(/[^\n]/g,' '));}
function validate(source,language){
 if(!['c','cpp'].includes(language)||typeof source!=='string'||!source.trim()||Buffer.byteLength(source)>32768)throw Error('Scegli C o C++ e inserisci un programma di massimo 32 KB.');
 if(/\\\r?\n|%:|\?\?/.test(source))throw Error('Per queste verifiche non usare continuazioni di riga o forme alternative delle direttive.');
 const clean=codeOnly(source);
 if(/\b(?:asm|__asm|__asm__|_Pragma|__pragma)\b/.test(clean))throw Error('Il laboratorio accetta programmi C/C++ senza assembly o pragma.');
 for(const line of clean.split('\n'))if(line.includes('#')){
  const match=/^\s*#\s*include\s*<([\w.]+)>\s*$/.exec(line);
  if(!match||!headers.has(match[1]))throw Error('Usa soltanto #include di header standard disponibili, per esempio <stdio.h>, <iostream>, <string> o <vector>. Le altre direttive non sono ammesse.');
 }
}
function compiler(language){return path.join(sdk,'bin',language==='c'?'clang.exe':'clang++.exe');}
async function available(){try{await fs.access(compiler('cpp'));return true;}catch{return false;}}
async function compile(source,language){
 validate(source,language);
 if(active){const e=Error('Una compilazione è già in corso. Riprova fra poco.');e.status=429;throw e;}
 active=true;let dir;
 try{
  if(!await available())throw Error('Compilatore WASI non installato. Esegui npm run setup:compilers nella cartella del progetto.');
  const jobs=path.join(root,'.tmp','code-practice');await fs.mkdir(jobs,{recursive:true});dir=await fs.mkdtemp(path.join(jobs,'job-'));
  await fs.writeFile(path.join(dir,'programma.'+language),source);
  const env={...process.env,TEMP:dir,TMP:dir};
  const args=['-std='+ (language==='c'?'c11':'c++17'),'-O0','-Wall','-Wextra','-pedantic','-fno-color-diagnostics','-fno-caret-diagnostics','-ferror-limit=8','-Wl,--initial-memory=2097152','-Wl,--max-memory=16777216','-Wl,-z,stack-size=1048576'];
  if(language==='cpp')args.push('-ftemplate-depth=64','-fconstexpr-depth=64','-fconstexpr-steps=100000');
  args.push('programma.'+language,'-o','programma.wasm');
  const result=await new Promise(resolve=>execFile(compiler(language),args,{cwd:dir,env,timeout:20000,maxBuffer:65536,windowsHide:true},(error,stdout,stderr)=>resolve({error,diagnostics:stderr||stdout||''})));
  const diagnostics=result.diagnostics.split(dir).join('').slice(0,16000);
  if(result.error)return {ok:false,diagnostics:diagnostics||'Compilazione interrotta: tempo o risorse disponibili superati.'};
  const wasm=await fs.readFile(path.join(dir,'programma.wasm'));
  if(wasm.length>4*1024*1024)return {ok:false,diagnostics:'Programma troppo grande per questa verifica.'};
  return {ok:true,diagnostics,wasm:wasm.toString('base64')};
 }finally{
  active=false;
  if(dir&&path.dirname(path.resolve(dir))===path.join(root,'.tmp','code-practice'))await fs.rm(dir,{recursive:true,force:true});
 }
}
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
async function route(req,res){
 if(!req.url.startsWith('/api/compiler'))return false;
 const hosts=['127.0.0.1:4173','localhost:4173'];
 if(!hosts.includes(req.headers.host)){json(res,403,{error:'Host non consentito.'});return true;}
 if(req.url==='/api/compiler/status'&&req.method==='GET'){json(res,200,{available:await available(),languages:['c','cpp'],runtime:'WebAssembly',memoryMB:16,timeLimitMs:1500});return true;}
 if(req.url!=='/api/compiler/compile'||req.method!=='POST'){json(res,405,{error:'Richiesta non supportata.'});return true;}
 if(req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']?.split(';')[0]!=='application/json'||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')){json(res,403,{error:'Richiesta consentita soltanto dalla pagina locale del laboratorio.'});return true;}
 let size=0;const chunks=[];
 try{
  for await(const chunk of req){size+=chunk.length;if(size>65536){json(res,413,{error:'Programma troppo grande.'});return true;}chunks.push(chunk);}
  const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));json(res,200,await compile(data.source,data.language));
 }catch(error){json(res,error.status||400,{error:error.message});}
 return true;
}
module.exports={route,compile,validate,available};
