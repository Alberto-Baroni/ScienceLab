/* Unici canali del modulo WASM: input fornito, output limitato, orologio e casualità.
   Nessuna directory preaperta e nessuna funzione host per file o rete. */
self.onmessage=async event=>{
 let memory,offset=0,written=0,stdout='',stderr='';
 const input=new TextEncoder().encode(event.data.input||''),closed=new Set(),decoders={1:new TextDecoder(),2:new TextDecoder()};
 const view=()=>new DataView(memory.buffer),bytes=()=>new Uint8Array(memory.buffer);
 const wasi={
  args_sizes_get(a,b){view().setUint32(a,0,true);view().setUint32(b,0,true);return 0;},args_get(){return 0;},
  environ_sizes_get(a,b){view().setUint32(a,0,true);view().setUint32(b,0,true);return 0;},environ_get(){return 0;},
  fd_prestat_get(){return 8;},fd_prestat_dir_name(){return 8;},
  fd_close(fd){if(fd>2||closed.has(fd))return 8;closed.add(fd);return 0;},
  fd_fdstat_get(fd,p){if(fd>2||closed.has(fd))return 8;bytes().fill(0,p,p+24);view().setUint8(p,2);view().setBigUint64(p+8,fd===0?2n:64n,true);return 0;},
  fd_filestat_get(fd,p){if(fd>2||closed.has(fd))return 8;bytes().fill(0,p,p+64);view().setUint8(p+16,2);return 0;},
  fd_read(fd,iovs,count,out){if(fd!==0||closed.has(fd))return 8;let total=0;for(let i=0;i<count;i++){const p=view().getUint32(iovs+8*i,true),len=view().getUint32(iovs+8*i+4,true),n=Math.min(len,input.length-offset);bytes().set(input.subarray(offset,offset+n),p);offset+=n;total+=n;}view().setUint32(out,total,true);return 0;},
  fd_write(fd,iovs,count,out){if(![1,2].includes(fd)||closed.has(fd))return 8;let total=0;for(let i=0;i<count;i++){const p=view().getUint32(iovs+8*i,true),len=view().getUint32(iovs+8*i+4,true);if(written+len>16384)throw Error('Output oltre il limite di 16 KB.');const text=decoders[fd].decode(bytes().subarray(p,p+len),{stream:true});if(fd===1)stdout+=text;else stderr+=text;written+=len;total+=len;}view().setUint32(out,total,true);return 0;},
  fd_seek(){return 70;},fd_tell(){return 70;},fd_sync(){return 0;},fd_datasync(){return 0;},
  clock_time_get(id,precision,p){view().setBigUint64(p,BigInt(Date.now())*1000000n,true);return 0;},
  clock_res_get(id,p){view().setBigUint64(p,1000000n,true);return 0;},
  random_get(p,len){for(let i=0;i<len;i+=65536)crypto.getRandomValues(bytes().subarray(p+i,p+Math.min(i+65536,len)));return 0;},
  proc_exit(status){throw {exitStatus:status};},sched_yield(){return 0;}
 };
 try{
  const module=await WebAssembly.compile(event.data.wasm),imports={wasi_snapshot_preview1:{}};
  for(const entry of WebAssembly.Module.imports(module)){
   if(entry.module!=='wasi_snapshot_preview1'||entry.kind!=='function')throw Error('Il programma richiede funzioni non disponibili nel laboratorio.');
   imports.wasi_snapshot_preview1[entry.name]=wasi[entry.name]||(()=>76);
  }
  const instance=await WebAssembly.instantiate(module,imports);memory=instance.exports.memory;
  if(!memory||memory.buffer.byteLength>16*1024*1024)throw Error('Memoria del programma oltre il limite.');
  let status=0;try{instance.exports._start();}catch(error){if(Number.isInteger(error?.exitStatus))status=error.exitStatus;else throw error;}
  stdout+=decoders[1].decode();stderr+=decoders[2].decode();self.postMessage({status,stdout,stderr});
 }catch(error){self.postMessage({status:1,stdout,stderr,error:error.message||'Errore durante l’esecuzione del programma.'});}
};
