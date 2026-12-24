const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
module.exports=()=>{
 const c=require('./science-fixture.cjs')();c.document={addEventListener(){}};c.localStorage={getItem(){return null;}};
 for(const file of ['science-view','science-panels','study-data','study-practice','study','course-engine','course-math','course-computing','course-biology','course-physical','course-advanced','course-algorithms','course-frontiers','course-web','course-code','course-cpp','course-python','course-visuals','course-finance','curriculum-units','course-install','finance-learning','course-games'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',file+'.js'),'utf8'),c,{filename:file});
 return c;
};
