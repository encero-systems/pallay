import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const read=name=>readFile(new URL('../src/targets/mechanisms/'+name+'.js',import.meta.url),'utf8');
const [source,session]=await Promise.all(['component-activity','search-session'].map(read));
const clean=value=>JSON.parse(JSON.stringify(value));
const host=()=>{const context=vm.createContext({});vm.runInContext(source,context);vm.runInContext(session,context);return context;};
const context={site:'incan.io',route:'/docs/search/',publication:'sha256:'+'a'.repeat(64)};
const declaration={component:'docs.search',kind:'search',contents:['testing']};
const flush=async()=>{await new Promise(resolve=>setImmediate(resolve));};

test('closed summaries share the independent native oracle including limit zero',async()=>{
 const api=host().PallayComponentActivity;
 const cases=JSON.parse(await readFile(new URL('./fixtures/component-activity/summaries.json',import.meta.url),'utf8'));
 for(const c of cases){const result=api.summary(c.kind,c.outcome,c.displayed,c.total,c.content,['testing']);
  if(c.stage===null)assert.equal(result,null,JSON.stringify(c));
  else assert.deepEqual(clean(result),{stage:c.stage,outcome:c.outcome,displayedCount:c.displayed,totalCount:c.total,content:c.content});
 }
});

test('enablement is explicit and context/declarations are snapshotted without raw fields',async()=>{
 const api=host().PallayComponentActivity,seen=[];
 api.create(declaration,{activity:{context,observe:e=>seen.push(e)}})('results',1);
 const mutable={...context},decl={...declaration,contents:['testing']};
 const emit=api.create(decl,{activity:{enabled:true,context:mutable,observe:e=>seen.push(e)}});
 mutable.route='/secret';decl.contents.push('secret');decl.component='wrong';
 emit('activated',null,null,'secret');emit('results',0,null);emit('activated',null,null,'testing');await flush();
 assert.equal(seen.length,2);assert.equal(seen[0].route,context.route);assert.equal(seen[0].component,'docs.search');
 assert.deepEqual(Object.keys(seen[0]).sort(),['schema','site','route','publication','component','kind','stage','outcome','displayedCount','totalCount','content'].sort());
 assert.ok(Object.isFrozen(seen[0]));assert.equal(seen[0].outcome,'results');assert.equal(seen[0].totalCount,null);
});

test('invalid publication, unsafe context and unknown declarations disable delivery',async()=>{
 const api=host().PallayComponentActivity,seen=[];
 for(const ctx of [{...context,publication:'latest'},{...context,route:'/docs/?q=private'},{...context,site:'incan/io'}])api.create(declaration,{activity:{enabled:true,context:ctx,observe:e=>seen.push(e)}})('empty',0,0);
 for(const decl of [{...declaration,contents:['testing','testing']},{...declaration,kind:'unknown'},{...declaration,component:'query/private'}])api.create(decl,{activity:{enabled:true,context,observe:e=>seen.push(e)}})('empty',0,0);
 await flush();assert.equal(seen.length,0);
});

test('callback errors and unresolved observers do not stop later deliveries',async()=>{
 const api=host().PallayComponentActivity;let calls=0;
 const emit=api.create(declaration,{activity:{enabled:true,context,observe:()=>{calls++;if(calls===1)throw Error('private');if(calls===2)return new Promise(()=>{});}}});
 emit('empty',0,0);emit('empty',0,0);emit('empty',0,0);await flush();assert.equal(calls,3);
});

test('only current accepted completion produces a summary; empty differs from unavailable',()=>{
 const h=host(),api=h.PallayComponentActivity,s=h.PallaySearchSession;let state=s.start('g',3),observed=[];
 function step(event){const full={generation:'g',...event},next=s.advance(state,full),summary=api.searchCompletion(state,full,next,20);if(summary)observed.push(clean(summary));state=next;}
 step({kind:'query',query:'a'});step({kind:'ready'});step({kind:'query',query:'b'});
 step({kind:'result',revision:1,outcome:{status:'empty',hits:[]}});assert.equal(observed.length,0);
 step({kind:'result',revision:2,outcome:{status:'results',hits:[]}});
 step({kind:'result',revision:2,outcome:{status:'results',hits:[]}});assert.equal(observed.length,1);
 step({kind:'query',query:'bad!'});step({kind:'failed'});step({kind:'failed'});
 assert.deepEqual(observed.map(x=>x.outcome),['results','invalid','unavailable']);
 assert.equal(observed[0].displayedCount,0);assert.equal(observed[0].totalCount,null);
 assert.equal(observed[1].displayedCount,null);assert.equal(observed[2].displayedCount,null);
});

test('limit-zero empty display retains exact total and older unknown stays unknown',()=>{
 const h=host(),api=h.PallayComponentActivity,s=h.PallaySearchSession;
 let state=s.start('g',200);state=s.advance(state,{generation:'g',kind:'query',query:'testing'});state=s.advance(state,{generation:'g',kind:'ready'});
 const event={generation:'g',kind:'result',revision:1,outcome:{status:'empty',hits:[],total:3}},next=s.advance(state,event);
 assert.equal(api.searchCompletion(state,event,next,0).totalCount,3);
 assert.equal(api.searchCompletion(state,event,next,20),null);
 const legacy={...event,outcome:{status:'empty',hits:[]}};
 assert.equal(api.searchCompletion(state,legacy,s.advance(state,legacy),0).totalCount,null);
});

test('declared document bindings emit only mounted identities and enabled activations',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const dom=new JSDOM('<main id="guide">PRIVATE page content</main><a id="install" href="/private-url?secret=x">PRIVATE link text</a><input id="input" value="PRIVATE input">',{runScripts:'outside-only'});
 dom.window.eval(source);const api=dom.window.PallayComponentActivity,seen=[];
 const plan={activities:[{declaration:{component:'guide',kind:'document',contents:['testing','install']},presented:[{node:'guide',content:'testing'}],activations:[{node:'install',content:'install'}]}]};
 api.mountDocument(plan,dom.window.document);dom.window.document.getElementById('install').addEventListener('click',e=>e.preventDefault());dom.window.document.getElementById('install').click();await flush();assert.equal(seen.length,0);
 const control=api.mountDocument(plan,dom.window.document,{activity:{enabled:true,context,observe:value=>seen.push(clean(value))}});
 dom.window.document.getElementById('input').dispatchEvent(new dom.window.Event('input',{bubbles:true}));dom.window.document.getElementById('install').click();await flush();
 assert.deepEqual(seen.map(value=>[value.outcome,value.content]),[['presented','testing'],['activated','install']]);assert.ok(!JSON.stringify(seen).includes('PRIVATE'));assert.ok(!JSON.stringify(seen).includes('private-url'));
 control.dispose();dom.window.document.getElementById('install').click();await flush();assert.equal(seen.length,2);dom.window.close();
});

test('disabled document remount removes an earlier enabled observer',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const dom=new JSDOM('<button id="go">Go</button>',{runScripts:'outside-only'});dom.window.eval(source);const api=dom.window.PallayComponentActivity,seen=[];
 const plan={activities:[{declaration:{component:'doc',kind:'document',contents:['testing']},presented:[],activations:[{node:'go',content:'testing'}]}]};
 api.mountDocument(plan,dom.window.document,{activity:{enabled:true,context,observe:x=>seen.push(x)}});dom.window.document.getElementById('go').click();await flush();assert.equal(seen.length,1);
 api.mountDocument(plan,dom.window.document,{activity:{enabled:false}});dom.window.document.getElementById('go').click();await flush();assert.equal(seen.length,1);dom.window.close();
});

async function embedded(name,fn){
 const carrier=await readFile(new URL('../src/targets/'+name+'.incn',import.meta.url),'utf8');
 const body=carrier.slice(carrier.indexOf('pub def '+fn+'('));
 const expression=body.split('\n').find(line=>line.startsWith('    return ')).slice(11);
 const literals=expression.match(/"(?:[^"\\]|\\.)*"/g);
 assert.ok(literals?.length);assert.equal(expression.replace(/"(?:[^"\\]|\\.)*"/g,'').replaceAll('+','').trim(),'');
 return literals.map(value=>JSON.parse(value)).join('');
}

for(const order of ['document-first','search-first'])test('generated '+order+' composition keeps observer cleanup across repeated loads',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const [component,documentRuntime,searchClient]=await Promise.all([embedded('component_activity_runtime','component_activity_runtime'),embedded('document_runtime','document_runtime'),embedded('search_runtime','search_client')]);
 const plan={schema:'pallay.document-plan.v1',views:[],panes:[],docks:[],graphs:[],commands:[],inspectors:[],activities:[{declaration:{component:'doc',kind:'document',contents:['testing']},presented:[],activations:[{node:'go',content:'testing'}]}]};
 const dom=new JSDOM('<button id="go">Go</button><script id="pallay-document-plan" type="application/json">'+JSON.stringify(plan)+'</script>',{runScripts:'outside-only',url:'https://example.test/'});
 const seen=[],options={activity:{enabled:true,context,observe:value=>seen.push(value)}};
 if(order==='search-first')dom.window.eval(searchClient);
 dom.window.eval(component);dom.window.eval(documentRuntime);
 const api=dom.window.PallayComponentActivity;
 dom.window.PallayDocument.observeActivity(options);
 if(order==='document-first')dom.window.eval(searchClient);else dom.window.eval(component);
 assert.equal(dom.window.PallayComponentActivity,api);
 dom.window.PallayDocument.observeActivity({activity:{enabled:false}});
 dom.window.document.getElementById('go').click();await flush();assert.equal(seen.length,0);
 dom.window.PallayDocument.observeActivity(options);dom.window.eval(searchClient);
 dom.window.PallayDocument.observeActivity(options);dom.window.document.getElementById('go').click();await flush();assert.equal(seen.length,1);
 dom.window.PallayDocument.observeActivity({activity:{enabled:false}});dom.window.document.getElementById('go').click();await flush();assert.equal(seen.length,1);
 dom.window.close();
});

test('canonical serializer matches independent byte fixtures and rejects extra fields',async()=>{
 const api=host().PallayComponentActivity,cases=JSON.parse(await readFile(new URL('./fixtures/component-activity/encoding.json',import.meta.url),'utf8'));
 for(const item of cases){
  const record={schema:'pallay.component-observation.v1',...context,route:item.route,component:'doc',kind:'document',stage:'presented',outcome:'presented',displayedCount:null,totalCount:null,content:'testing'};
  assert.equal(api.serialize(record),item.expected,item.name);
  assert.deepEqual(JSON.parse(api.serialize(record)),record);
  assert.throws(()=>api.serialize({...record,rawQuery:'PRIVATE'}));
  const alias={...record,displayed_count:null};delete alias.displayedCount;assert.throws(()=>api.serialize(alias));
  assert.throws(()=>api.serialize({...record,totalCount:NaN}));
  assert.throws(()=>api.serialize({...record,route:'\ud800'}));
  const hidden={...record};Object.defineProperty(hidden,'rawQuery',{value:'PRIVATE'});assert.throws(()=>api.serialize(hidden));
 }
});

test('serializer upgrade retains the earlier compatible runtime cleanup registry',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const old=await readFile(new URL('./fixtures/component-activity/runtime-v1.js',import.meta.url),'utf8');
 const dom=new JSDOM('<button id="go">Go</button>',{runScripts:'outside-only'}),seen=[];
 dom.window.eval(old);const previous=dom.window.PallayComponentActivity;
 const plan={activities:[{declaration:{component:'doc',kind:'document',contents:['testing']},presented:[],activations:[{node:'go',content:'testing'}]}]};
 previous.mountDocument(plan,dom.window.document,{activity:{enabled:true,context,observe:value=>seen.push(value)}});
 dom.window.eval(source);const current=dom.window.PallayComponentActivity;
 assert.equal(current.mountDocument,previous.mountDocument);assert.equal(typeof current.serialize,'function');
 current.mountDocument(plan,dom.window.document,{activity:{enabled:false}});dom.window.document.getElementById('go').click();await flush();assert.equal(seen.length,0);
 dom.window.eval(source);assert.equal(dom.window.PallayComponentActivity,current);dom.window.close();
});
