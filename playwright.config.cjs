const {defineConfig}=require('@playwright/test');
process.env.PLAYWRIGHT_BROWSERS_PATH=require('node:path').join(__dirname,'.browser-cache');
process.env.TEMP=require('node:path').join(__dirname,'.tmp');
process.env.TMP=process.env.TEMP;
module.exports=defineConfig({testDir:'./tests/browser',timeout:30000,workers:1,use:{baseURL:'http://127.0.0.1:4173',viewport:{width:1440,height:1000},launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}},webServer:{command:'node server.cjs',url:'http://127.0.0.1:4173',reuseExistingServer:true}});
