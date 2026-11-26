/* Un interprete nuovo per ogni prova: nessuno stato condiviso tra programmi. */
'use strict';
self.onmessage=async({data:{source,input}})=>{
 let stdout='',stderr='',count=0;
 const decoder=new TextDecoder(),capture=which=>buffer=>{
  count+=buffer.length;if(count>16384)throw Error('Output oltre il limite di 16 KB.');
  const text=decoder.decode(buffer);if(which==='stdout')stdout+=text;else stderr+=text;return buffer.length;
 };
 try{
  importScripts('/runtime/python/pyodide.js');
  const python=await loadPyodide({indexURL:'/runtime/python/',stdout:()=>{},stderr:()=>{}});
  const bytes=new TextEncoder().encode(input);let offset=0;
  python.setStdin({stdin:()=>offset<bytes.length?bytes[offset++]:null,isatty:false});
  python.setStdout({write:capture('stdout'),isatty:false});python.setStderr({write:capture('stderr'),isatty:false});
  python.globals.set('_student_source',source);
  self.postMessage({phase:'ready'});
  python.runPython('try:\n    exec(compile(_student_source, "programma.py", "exec"), {"__name__": "__main__"})\nexcept SystemExit as _exit:\n    if _exit.code not in (None, 0):\n        raise');
  self.postMessage({status:0,stdout,stderr});
 }catch(error){
  const full=String(error.message||error),studentFrame=full.indexOf('  File "programma.py"'),message=(studentFrame<0?full:full.slice(studentFrame)).slice(0,16384),syntax=/\b(SyntaxError|IndentationError|TabError)\b/.test(message);
  self.postMessage({status:1,stdout,stderr,error:count>16384?'Output oltre il limite di 16 KB.':message,kind:syntax?'syntax':'runtime'});
 }
};
