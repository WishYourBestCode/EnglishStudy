'use strict';
// Dependency-free state/event smoke test. This does not claim browser visual testing.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','ccna-firewall-acl.html'),'utf8');
const scripts=new Map();
for(const m of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
 const id=m[1].match(/\bid=["']([^"']+)["']/)?.[1];if(id)scripts.set(id,m[2]);
}
const bank=JSON.parse(scripts.get('bank-data'));
const copy=x=>JSON.parse(JSON.stringify(x));
function boot(initial={}){
 const store=new Map(Object.entries(initial)),elements=new Map(),blobs=new Map(),downloads=[];
 class Element{
  constructor(id){this.id=id;this.dataset={};this.innerHTML='';this.textContent='';this.value='';this.open=false;this.style={};this.classList={add(){},remove(){},toggle(){}};}
  querySelectorAll(){return [];}
  querySelector(){return null;}
  focus(){}scrollIntoView(){}setAttribute(){}removeAttribute(){}appendChild(){}remove(){}
  getBoundingClientRect(){return {top:0,bottom:600};}
  showModal(){this.open=true;}close(){this.open=false;}
  click(){if(this.download)downloads.push({name:this.download,blob:blobs.get(this.href)});}
 }
 for(const id of ['app','savebar','storageStatus','theme-label','toast','app-name','app-tag','app-subtitle','file-scope','mistakes-nav-count','utility-dialog','confirm-dialog','image-dialog','import-file','file-backup-status'])elements.set(id,new Element(id));
 for(const id of ['bank-data','asset-data','saved-state']){const el=new Element(id);el.textContent=scripts.get(id);elements.set(id,el);}
 const document={getElementById:id=>elements.get(id)||null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},removeEventListener(){},documentElement:{dataset:{}},body:new Element('body'),createElement:tag=>new Element(tag),visibilityState:'visible'};
 const context={document,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console,Date,Math,JSON,Map,Set,Promise,Uint8Array,Uint32Array,ArrayBuffer,DataView,TextEncoder,TextDecoder,Blob,atob,btoa,
  URL:{createObjectURL:b=>{const u='blob:'+blobs.size;blobs.set(u,b);return u;},revokeObjectURL(){}},
  setTimeout:fn=>setTimeout(fn,0),clearTimeout,setImmediate,clearImmediate,setInterval(){return 1;},clearInterval(){},addEventListener(){},removeEventListener(){},scrollTo(){},scrollY:0};
 context.window=context;context.globalThis=context;vm.createContext(context);
 for(const name of ['offline-zip-library','excel-backup-engine','backup-controller','acl-command-engine']){
  assert.ok(scripts.has(name),'Required inline module: '+name);vm.runInContext(scripts.get(name),context,{filename:name});
 }
 let app=scripts.get('study-application');
 app=app.replace(/\}\)\(\);\s*$/,"window.__test={rec,openQuestion,aclPracticeStart,aclReference,aclCheck,selfAssess,newLabAttempt,sourceMatch,validAttempt,validateProgress,backupPayload,restoreSnapshot,finishSession,recordAttemptHistory,labSnapshotHTML,labAssessmentControlsHTML,readerHTML,homeHTML,mistakesHTML,coverageHTML,sessionsHTML,visibleMistakes,historyStatistics,get:()=>({progress,settings,notes}),setDraft:(s)=>{rec(current().id).draft=s;},loadProgress:(x)=>{progress=validateProgress(x);},state:()=>JSON.parse(JSON.stringify({progress,settings,notes})),setNote:(id,text)=>{notes[id]={text,updatedAt:stamp()};},render};})();");
 vm.runInContext(app,context,{filename:'study-application'});
 return {context,t:context.__test,downloads,store,elements};
}
let checks=0;
function check(condition,message){assert.ok(condition,message);checks++;}
(async()=>{
 const h=boot(),q=bank.questions[0],uiProblems=[];
 check(bank.questions.length===20,'public bank has exactly20 original questions');
 check(bank.questions.every(q=>q.commandPractice&&q.bank==='practice-acl'),'public bank contains no uploaded question-bank records');
 check(Object.keys(JSON.parse(scripts.get('asset-data'))).length===0,'public page contains no private source figures');
 function inspectUI(name,text){const matches=text.match(/V38\.\d+|current PDFs|retained legacy|self-assess(?:ment|ed|ments)?|I got it right|I got it wrong|Chapters 1–6|labs, matching/gi);if(matches)uiProblems.push(name+': '+[...new Set(matches)].join(', '));}
 inspectUI('home',h.t.homeHTML());inspectUI('coverage',h.t.coverageHTML());
 inspectUI('header subtitle',h.elements.get('app-subtitle').textContent);
 h.t.aclPracticeStart();let s=h.t.state();
 check(s.progress.session.ids.length===20,'practice menu starts20');
 check(h.t.readerHTML().includes('Check commands'),'automatic checking control');
 check(!h.t.readerHTML().includes('data-action="lab-assess-right"'),'no self-gradecontrols');
 inspectUI('reader',h.t.readerHTML());
 h.t.aclCheck();check(h.t.state().progress.attemptLog.length===0,'blanknotcounted');
 h.t.setDraft('access-list 10 permit 10.0.0.0 255.255.255.0');h.t.aclCheck();
 check(h.t.state().progress.mistakes[q.id].wrongCount===1,'wrongattemptcount');
 h.t.aclCheck();check(h.t.state().progress.mistakes[q.id].wrongCount===1,'duplicate protection');
 h.t.newLabAttempt();h.t.setDraft(q.commandPractice.commands.join('\n'));h.t.aclCheck();
 s=h.t.state();check(s.progress.mistakes[q.id].wrongCount===1,'correct preservesearliermistake');
 check(s.progress.mistakes[q.id].latest.correct===true,'latestcorrectsaved');
 check(s.progress.attemptLog.every(a=>a.source==='command-check'),'allattemptsautomaticallygraded');
 inspectUI('mistakes',h.t.mistakesHTML());
 h.t.aclReference();const ref=h.elements.get('utility-dialog').innerHTML;
 check(ref.includes('All 29 commands'),'allcommandreferenceentries');check(ref.includes('ip access-group 10 in'),'screenshotcorrectcommand');
 inspectUI('commandreference',ref);h.elements.get('utility-dialog').close();
 for(const item of bank.questions){
  h.t.openQuestion(item.id,[item.id],{fresh:true,mode:'practice'});h.t.setDraft(item.commandPractice.commands.join('\n'));h.t.aclCheck();
  check(h.t.state().progress.session.results[item.id].last.correct===true,'modelanswer '+item.id);
 }
 h.t.setNote(q.id,'ACL wildcard uses 0 to match a bit.');
 h.t.finishSession();await Promise.resolve();await Promise.resolve();
 check(h.downloads.length===1,'Finish exportsoneExcel');h.t.finishSession();await Promise.resolve();check(h.downloads.length===1,'repeatFinishnotduplicate');
 check(h.downloads[0].name.endsWith('.xlsx'),'realXLSXextension');
 const payload=copy(await h.context.CCNAExcel.decode(new Uint8Array(await h.downloads[0].blob.arrayBuffer())));
 check(payload.scope==='englishstudy-firewall-acl','module scopeinbackup');
 const clean=boot();clean.t.restoreSnapshot(payload);const restored=clean.t.state();
 check(restored.progress.mistakes[q.id].wrongCount===1,'restoredwrongcount');
 check(restored.progress.attemptLog.length===payload.progress.attemptLog.length,'restoredattemptledger');
 check(restored.notes[q.id].text==='ACL wildcard uses 0 to match a bit.','restorednotes');
 check(restored.progress.session.pos===payload.progress.session.pos,'restoredposition');
 check([...h.store.keys()].every(k=>k.startsWith('englishstudy-ccna-firewall-acl-v1')),'isolatedstorage namespace');
 const unrelated={...payload,scope:'another-module'},before=JSON.stringify(clean.t.state());
 let rejected=false;try{clean.t.restoreSnapshot(unrelated);}catch(_){rejected=true;}
 if(!rejected)uiProblems.push('Restore scope guard: a payload explicitly marked scope=another-module is accepted.');
 else{checks++;check(JSON.stringify(clean.t.state())===before,'crossmodulerestoreunchanged');}
 console.log(checks+' public-page state assertions passed.');
 if(uiProblems.length){console.error('Public UI labels needing review:\n'+uiProblems.join('\n'));process.exitCode=1;}else console.log('Public rendered views contain no PDF-bank or self-assessment claims.');
})().catch(e=>{console.error(e);process.exitCode=1;});
