const fs=require('node:fs'),vm=require('node:vm');
module.exports=function(options={}){
 const elements={};
 const c=vm.createContext({console,structuredClone,URL,Blob,setTimeout,clearTimeout,setInterval,clearInterval,
  document:{hidden:false,getElementById:id=>elements[id]??={style:{},classList:{add(){},remove(){}},innerHTML:'',textContent:'',showModal(){},close(){}},addEventListener(){}},
  localStorage:{getItem(){return null},setItem(){}},addEventListener(){}});
 vm.runInContext('window=globalThis',c);
 const root=options.distRoot||'dist';
 const html=fs.readFileSync(root+'/index.html','utf8');
 for(const [,src] of html.matchAll(/<script\s+src="([^"]+)"/g)){if(options.stopBefore&&src.split('?')[0]===options.stopBefore)break;if(src.startsWith('http'))throw Error('External runtime dependency '+src);vm.runInContext(fs.readFileSync(root+'/'+src.split('?')[0],'utf8'),c,{filename:src});}
 const run=code=>vm.runInContext(code,c);
 run('save=()=>{};');
 // The unit harness drains synchronously; browser tests exercise the production scheduler.
 if(options.backgroundSynchronous!==false)run("if(typeof Background51!=='undefined')Background51.sliceMs=Infinity;");
 if(!options.renderReal)run('render=()=>{};');
 if(options.modelVersion!==8)run('if(typeof Legacy26!=="undefined")makeLive4=Legacy26.make');
 run('fresh();S.seed=24680;');
 run(`function settleAdmissionsForTest(e){
  if(e.qualification.policy.topSixEPT&&e.qualification.status==='pending'){
   S.day=Math.max(S.day,e.day-QUALIFIERS.snapshotLead);
   Admissions5.freeze(e);
   S.day=Math.max(S.day,e.qualification.eptSnapshot.deadline);
  }
  return Admissions5.freeze(e);
 }`);
 return {run,elements,c};
};
