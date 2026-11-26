const fs=require('node:fs'),fsp=fs.promises,path=require('node:path'),crypto=require('node:crypto'),{Readable}=require('node:stream'),{pipeline}=require('node:stream/promises'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),tools=path.join(root,'.tools'),downloads=path.join(tools,'downloads');
const packages=[
 {id:'llvm-mingw-20261117-ucrt-x86_64',archive:'llvm-mingw-20261117-ucrt-x86_64.zip',url:'https://github.com/mstorsjo/llvm-mingw/releases/download/20261117/llvm-mingw-20261117-ucrt-x86_64.zip',sha256:'4d002e330a0f703625aa5ccbc37e96f8f824413e163bfc7336774aabd2c3a412'},
 {id:'wasi-sdk-34.0-x86_64-windows',archive:'wasi-sdk-34.0-x86_64-windows.tar.gz',url:'https://github.com/WebAssembly/wasi-sdk/releases/download/wasi-sdk-34/wasi-sdk-34.0-x86_64-windows.tar.gz',sha256:'cccb5c323a9b34f0349a9b09e8804a0a7632c68c3310f4b5f437ed57d7e71d8f'}
];
async function sha(file){const h=crypto.createHash('sha256');for await(const chunk of fs.createReadStream(file))h.update(chunk);return h.digest('hex');}
async function setup(){
 if(process.platform!=='win32'||process.arch!=='x64')throw Error('Questo installatore contiene pacchetti Windows x64. Per altri sistemi imposta CC, CXX e SCIENCELAB_WASI_SDK con toolchain equivalenti.');
 await fsp.mkdir(downloads,{recursive:true});
 for(const p of packages){const archive=path.join(downloads,p.archive);
  if(!fs.existsSync(archive)||await sha(archive)!==p.sha256){console.log('Scarico '+p.archive);const response=await fetch(p.url);if(!response.ok)throw Error('Download fallito: '+response.status);await pipeline(Readable.fromWeb(response.body),fs.createWriteStream(archive));}
  if(await sha(archive)!==p.sha256)throw Error('SHA-256 non corrispondente: '+p.archive);
  if(!fs.existsSync(path.join(tools,p.id,'bin','clang++.exe'))){
   console.log('Estraggo '+p.id);
   const result=p.archive.endsWith('.zip')?spawnSync('powershell.exe',['-NoProfile','-Command','Expand-Archive -LiteralPath $env:SCIENCELAB_ARCHIVE -DestinationPath $env:SCIENCELAB_TOOLS -Force'],{env:{...process.env,SCIENCELAB_ARCHIVE:archive,SCIENCELAB_TOOLS:tools},encoding:'utf8',windowsHide:true}):spawnSync('tar.exe',['-xzf',archive,'-C',tools],{encoding:'utf8',windowsHide:true});
   if(result.error||result.status!==0)throw Error(result.error?.message||result.stderr||'Estrazione fallita');
  }
  console.log(p.id+': installato, SHA-256 verificato.');
 }
 await fsp.writeFile(path.join(tools,'compiler-install.json'),JSON.stringify({date:new Date().toISOString(),packages},null,2)+'\n');
 console.log('Esegui npm run test:cpp per gli esempi e npm start per gli esercizi nel browser.');
}
setup().catch(error=>{console.error(error.message);process.exitCode=1;});
