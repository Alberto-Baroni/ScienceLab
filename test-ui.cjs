const path=require('node:path');
const fs=require('node:fs');
const {spawnSync}=require('node:child_process');
const tmp=path.join(__dirname,'.tmp');fs.mkdirSync(tmp,{recursive:true});
const cli=path.join(path.dirname(require.resolve('playwright/package.json')),'cli.js');
const result=spawnSync(process.execPath,[cli,'test',...process.argv.slice(2)],{stdio:'inherit',env:{...process.env,TEMP:tmp,TMP:tmp,PLAYWRIGHT_BROWSERS_PATH:path.join(__dirname,'.browser-cache')}});
process.exit(result.status??1);
