/* App event integration tests using a minimal DOM harness.
 * These verify grading, persistence and handlers, not real browser layout.
 * Run: node scripts/test-ccna-discovery-app.cjs
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const E = require(root + '/assets/ccna-discovery/engine.js');
const scenarios = require(root + '/assets/ccna-discovery/scenarios.js');
const html = fs.readFileSync(root + '/ccna-cdp-lldp.html', 'utf8');
const js = fs.readFileSync(root + '/assets/ccna-discovery/app.js', 'utf8');
const key = 'englishstudy-ccna-discovery-v1';
class Node {
  constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.attrs={};this.dataset={};this.hidden=false;this.disabled=false;this.value='';this._text='';this.className='';}
  get textContent(){return this._text + this.children.map(c=>typeof c==='string'?c:c.textContent).join('');}
  set textContent(v){this._text=String(v);this.children=[];}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=[];this._text='';this.append(...nodes);}
  setAttribute(k,v){this.attrs[k]=String(v);}
  getAttribute(k){return this.attrs[k];}
  addEventListener(name,fn){(this.listeners[name] ||= []).push(fn);}
  emit(name, extra={}){let event={target:this,preventDefault(){},...extra};for(const fn of this.listeners[name]||[])fn(event);}
  focus(){}
  setSelectionRange(){}
  showModal(){this.open=true;}
  close(){this.open=false;}
}
const storage = new Map();
function boot({blocked=false, hash=''}={}) {
 const nodes=Object.create(null);
 for(const m of html.matchAll(/id="([^"]+)"/g))nodes[m[1]]=new Node();
 const window=new Node();window.DiscoveryEngine=E;window.DiscoveryScenarios=scenarios;
 const location={hash};
 const sandbox={window,document:{getElementById:id=>nodes[id],createElement:tag=>new Node(tag),createTextNode:text=>{const n=new Node();n.textContent=text;return n;}},localStorage:{getItem:k=>{if(blocked)throw Error('blocked');return storage.get(k)||null;},setItem:(k,v)=>{if(blocked)throw Error('blocked');storage.set(k,v);}},location,history:{replaceState:(a,b,url)=>location.hash=url},requestAnimationFrame:fn=>fn(),console};
 vm.runInNewContext(js,sandbox);
 const $=id=>nodes[id];
 const select=id=>{$('scenario-select').value=id;$('scenario-select').emit('change');};
 const command=c=>{$('command-input').value=c;$('command-form').emit('submit');};
 const click=id=>$(id).emit('click');
 const check=()=>click('check');
 const saved=()=>JSON.parse(storage.get(key));
 const solve=s=>{for(const c of s.solution)command(c);check();};
 const filter=(name,value)=>{$('filter-'+name).value=value;$('filter-'+name).emit('change');};
 return {$,select,command,click,check,saved,solve,filter,window,location};
}
let passes=0;
const test=(name,fn)=>{fn();passes++;console.log('PASS '+name);};
let a=boot();
test('Actual app boots with 30 options and starting prompt',()=>{assert.equal(a.$('scenario-select').children.length,30);assert.equal(a.$('prompt').textContent,'OFFICE-SW#');});
test('Wrong-mode failure, correction, fixed first result, and review',()=>{a.command('cdp run');a.check();a.command('sh cdp nei');a.check();assert.equal(a.saved().progress[scenarios[0].id].completed,true);assert.equal(a.saved().progress[scenarios[0].id].firstCheck,false);assert.equal(a.saved().progress[scenarios[0].id].needsReview,true);});
test('Clean retry clears review; repeated checks and later show stay clean',()=>{a.click('reset-lab');a.solve(scenarios[0]);a.check();a.command('show cdp neighbors detail');a.check();assert.equal(a.saved().progress[scenarios[0].id].needsReview,false);assert.equal(a.saved().progress[scenarios[0].id].firstCheck,false);});
test('Hints/solutions do not execute commands and remain assisted after reload',()=>{a.select(scenarios[1].id);a.click('hint');a.click('reveal');assert.equal(a.saved().sessions[scenarios[1].id].commands.length,0);a=boot();assert.equal(a.$('solution-panel').hidden,false);a.solve(scenarios[1]);assert.equal(a.saved().progress[scenarios[1].id].needsReview,true);a.click('reset-lab');a.solve(scenarios[1]);assert.equal(a.saved().progress[scenarios[1].id].needsReview,false);});
test('Incomplete session restores mode and configuration after reload',()=>{a.select('cdp-global-enable');a.command('cdp run');a=boot();assert.equal(a.$('prompt').textContent,'R1(config)#');a.command('end');a.command('show cdp neighbors');a.check();assert.match(a.$('feedback').className,/pass/);});
test('Multiline paste executes sequentially through real handler',()=>{a.select('cdp-two-gates');const s=scenarios.find(s=>s.id==='cdp-two-gates');a.$('command-input').emit('paste',{clipboardData:{getData:()=>s.solution.join('\n')}});a.check();assert.match(a.$('feedback').className,/pass/);});
test('Filters produce correct counts, no-review empty state, shuffle unique',()=>{for(const topic of ['CDP','LLDP','Mixed']){a.filter('topic',topic);assert.equal(a.$('scenario-select').children.length,scenarios.filter(s=>s.topic===topic).length);}a.filter('topic','all');a.filter('scope','review');assert.equal(a.$('empty-state').hidden,false);a.click('clear-filters');a.click('shuffle');assert.equal(new Set(a.$('scenario-select').children.map(c=>c.value)).size,30);});
test('All 30 model solutions through real app event handlers',()=>{for(const s of scenarios){a.select(s.id);a.click('reset-lab');a.solve(s);assert.match(a.$('feedback').className,/pass/,s.id);assert.equal(a.saved().progress[s.id].completed,true,s.id);}assert.match(a.$('stat-completed').textContent,/^30/);assert.equal(a.$('stat-review').textContent,'0');});
test('Reset cancellation preserves progress and confirmed reset is scoped',()=>{storage.set('other-lesson','keep');a.click('reset-progress');a.click('cancel-reset');assert.match(a.$('stat-completed').textContent,/^30/);a.click('reset-progress');a.click('confirm-reset');assert.match(a.$('stat-completed').textContent,/^0/);assert.equal(storage.get('other-lesson'),'keep');});
test('Arrow key command history',()=>{a.command('show cdp');a.command('show cdp neighbors');a.$('command-input').emit('keydown',{key:'ArrowUp'});assert.equal(a.$('command-input').value,'show cdp neighbors');a.$('command-input').emit('keydown',{key:'ArrowUp'});assert.equal(a.$('command-input').value,'show cdp');});
test('Blocked storage fallback remains usable',()=>{const b=boot({blocked:true});assert.match(b.$('storage-note').textContent,/unavailable/);b.solve(scenarios[0]);assert.match(b.$('feedback').className,/pass/);});
test('Malformed storage degrades without runtime exception',()=>{storage.set(key,'{oops');const b=boot();b.solve(scenarios[0]);assert.match(b.$('feedback').className,/pass/);});
console.log(passes+' app event integration checks passed. DOM harness does not test visual browser rendering.');
