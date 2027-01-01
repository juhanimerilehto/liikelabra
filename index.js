'use strict';
const fs=require('node:fs'),path=require('node:path');
const specs=require('./src/specs.json'), makeLab=require('./src/core.js');
const solvers={},examples={};
for(const entry of specs.tools){
 const id=entry.id;
 solvers[id]=require('./src/methods/'+id+'.js');
 examples[id]=fs.readFileSync(path.join(__dirname,'examples',id+'.csv'),'utf8');
}
const models=solvers[39]?{39:require('./src/rank39.json')}:{};
const cases=require('./src/cases.json');
function caseData(id,j){
 const item=cases[id]?.[j];
 return item?fs.readFileSync(path.join(__dirname,'examples',item.file),'utf8'):undefined;
}
const lab=makeLab(specs,solvers,examples,models,caseData);
function caseList(id){
 const n=lab.describe(id).id;
 return cases[n].map((e,j)=>({number:j+1,...structuredClone(e)}))
}
function caseInput(id,number=1){
 const n=lab.describe(id).id;
 if(!Number.isInteger(number)||number<1||number>cases[n].length)throw Error('Tuntematon esimerkki. / Unknown case number.');
 return {data:caseData(n,number-1),options:{...cases[n][number-1].options},source:'case'+(number-1)}
}
function runCase(id,number=1,overrides={},lang='fi'){
 const {data,options}=caseInput(id,number);
 return lab.run(id,data,{...options,...overrides},lang)
}
module.exports=Object.assign(lab,{cases:caseList,caseInput,runCase});
