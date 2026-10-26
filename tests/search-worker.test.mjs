import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {createHash,webcrypto} from 'node:crypto';
import {createRequire} from 'node:module';
const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
const read=name=>readFile(new URL('../src/targets/mechanisms/'+name+'.js',import.meta.url),'utf8');
const [runtime,selection,session,client,workerSource,activityRuntime]=await Promise.all(['search','search-selection','search-session','search-client','search-worker','component-activity'].map(read));
const tables=JSON.parse(await readFile(new URL('../src/markdown/search-unicode.json',import.meta.url),'utf8'));
const identity='unicode16-nfd-fold-nfd-v1:'+JSON.parse(await readFile(new URL('../tools/unicode/provenance.json',import.meta.url),'utf8')).tableSha256;
const hash=bytes=>'sha256:'+createHash('sha256').update(bytes).digest('hex');
const clean=value=>JSON.parse(JSON.stringify(value));
const bindings={input:'query',results:'results',status:'status',count:'count',messages:{idle:'Enter words.',empty:'No matches.',invalid:'Use at most {limit} characters.',unavailable:'Search unavailable. Browse below.',results:'{count} matches.',preparing:'Preparing search. Browse below.',searching:'Searching…'}};
const plan={schema:'pallay.ranked-search.v1',normalization:identity,entries:[{route:'/corpus/guide to oven/',title:'Straße <img src=x>','text':'Build 😀 oven',headings:[],boost:0.4}],weights:{title:10,body:1,heading:4},maxQuery:200,limit:20,excerptLength:240,contextLength:80};
const bootstrap=p=>({schema:'pallay.search-bootstrap.v1',protocol:'pallay.search-worker.v1',digest:hash(JSON.stringify(p)),normalization:identity,worker:'/corpus/search-worker.js',plan:'/corpus/search-plan.json',maxQuery:p.maxQuery,limit:p.limit,excerptLength:p.excerptLength,bindings});
const waitFor=async predicate=>{const end=Date.now()+2000;while(!predicate()){if(Date.now()>end)throw Error('Worker did not respond');await new Promise(resolve=>setTimeout(resolve,2));}};
function harness(p,{bytes=Buffer.from(JSON.stringify(p)),ok=true}={}){
 const messages=[],fetched=[],listeners={},ctx=vm.createContext({URL,Uint8Array,TextDecoder,crypto:webcrypto,location:{href:'https://example.test/corpus/search-worker.js'},PallaySearchUnicode:tables,PallaySearchUnicodeIdentity:identity,postMessage:m=>messages.push(clean(m)),addEventListener:(kind,fn)=>listeners[kind]=fn,fetch:async(url)=>{fetched.push(url);return {ok,arrayBuffer:async()=>Uint8Array.from(bytes).buffer};}});
 ctx.importScripts=url=>{assert.equal(url,'./search-runtime.js');vm.runInContext(selection,ctx);vm.runInContext(runtime,ctx);};vm.runInContext(workerSource,ctx);
 const config=bootstrap(p),message={schema:config.protocol,kind:'prepare',generation:'current',digest:config.digest,normalization:identity,plan:'https://example.test'+config.plan,maxQuery:p.maxQuery,limit:p.limit,excerptLength:p.excerptLength};
 const send=m=>listeners.message({data:m});return {messages,fetched,send,message,context:ctx};
}

test('shared native/browser lifecycle fixtures coalesce without stale outcomes',async()=>{
 const ctx=vm.createContext({});vm.runInContext(session,ctx);const api=ctx.PallaySearchSession;
 const fixtures=JSON.parse(await readFile(new URL('./fixtures/search/session.json',import.meta.url),'utf8'));
 for(const fixture of fixtures){let state=api.start('current',fixture.maxQuery);for(const event of fixture.events){state=api.advance(state,{generation:'current',...event,outcome:{status:event.status || 'idle',hits:[]}});if(event.expect){const actual={...state,status:state.outcome.status};for(const [key,value]of Object.entries(event.expect))assert.deepEqual(clean(actual[key]),value,fixture.name+':'+key);}}}
 assert.equal(api.start('',200).phase,'unavailable');assert.equal(api.start('current',0).phase,'unavailable');
});

test('worker verifies exact bytes and uses all shared evaluator cases',async()=>{
 const fixtures=JSON.parse(await readFile(new URL('./fixtures/search/parity.json',import.meta.url),'utf8'));
 for(const fixture of fixtures){
  const h=harness(fixture.plan);h.send(h.message);await waitFor(()=>h.messages.length);
  if(h.messages[0].kind==='failed'){assert.equal(fixture.status,'unavailable',fixture.name);continue;}
  assert.equal(h.messages[0].kind,'ready');h.send({...h.message,kind:'query',revision:1,query:fixture.query});
  assert.deepEqual(h.messages[1].outcome,{status:fixture.status,hits:fixture.hits,total:fixture.total},fixture.name);
  assert.deepEqual(h.fetched,['https://example.test/corpus/search-plan.json']);
 }
});

test('worker refuses mismatched bytes, unsupported identity, fetch failure and malformed UTF8',async()=>{
 for(const options of [{bytes:Buffer.from(JSON.stringify({...plan,entries:[]}))},{ok:false},{bytes:Buffer.from([0xff,0xfe])}]){
  const h=harness(plan,options);if(options.bytes?.[0]===0xff)h.message.digest=hash(options.bytes);h.send(h.message);await waitFor(()=>h.messages.length);assert.equal(h.messages[0].kind,'failed');
 }
 const h=harness(plan);h.send({...h.message,normalization:'wrong'});await waitFor(()=>h.messages.length);assert.equal(h.messages[0].kind,'failed');assert.equal(h.fetched.length,0);
 const other=harness(plan);other.send({...other.message,plan:'https://evil.test/corpus/search-plan.json'});await waitFor(()=>other.messages.length);assert.equal(other.messages[0].kind,'failed');assert.equal(other.fetched.length,0);
});

function page({blocked=false,auto=false,arrange=null,activity=false}={}){
 const config=bootstrap(plan),observations=[];
 if(activity)config.activity={declaration:{component:'docs.search',kind:'search',contents:['oven']},contents:[{route:'/corpus/guide to oven/',content:'oven'}]};
 const html='<form><label for="query">Search</label><input id="query" disabled><button disabled>Search</button></form><p id="status">Browse</p><span id="count"></span><ul id="results"><li><a href="/corpus/guide to oven/#build">Browse heading</a></li></ul>'+(auto?'<script type="application/json" id="pallay-search-bootstrap">'+JSON.stringify(config)+'</script>':'');
 const dom=new JSDOM(html,{url:'https://example.test/corpus/search/?q=STRASSE',runScripts:'outside-only'}),requests=[],workers=[];
 class Worker{constructor(url){if(blocked)throw Error('CSP denies worker');this.url=url;this.listeners={};this.terminated=false;workers.push(this);}addEventListener(kind,fn){this.listeners[kind]=fn;}postMessage(message){requests.push(clean(message));}terminate(){this.terminated=true;}emit(value){this.listeners.message({data:value});}error(){this.listeners.error({});}}
 dom.window.Worker=Worker;if(arrange)arrange(dom.window.document);dom.window.eval(selection);dom.window.eval(session);dom.window.eval(activityRuntime);dom.window.eval(client);
 const options={activity:{enabled:activity,context:{site:'incan.io',route:'/docs/search/',publication:'sha256:'+'a'.repeat(64)},observe:e=>observations.push(clean(e))}};
 const document=dom.window.document,mounted=auto?null:dom.window.PallayStaticSearch.mount(config,document,null,options),worker=workers[0];
 const reply=(kind,extra={})=>worker.emit({schema:config.protocol,generation:requests[0].generation,digest:config.digest,kind,...extra});
 return {dom,document,mounted,worker,requests,reply,config,observations};
}

test('actual shared binding emits current counts and declared activation, never input or hit text',async()=>{
 const p=page({activity:true}),input=p.document.getElementById('query');
 input.value='PRIVATE QUERY marker';input.dispatchEvent(new p.dom.window.Event('input'));p.reply('ready');
 const revision=p.requests.at(-1).revision;
 p.reply('result',{revision,outcome:{status:'results',total:7,hits:[{route:'/corpus/guide to oven/',title:'PRIVATE TITLE marker',excerpt:'PRIVATE EXCERPT marker',score:1}]}});
 const link=p.document.querySelector('#results a');link.addEventListener('click',event=>event.preventDefault());
 link.focus();link.click();p.reply('result',{revision,outcome:{status:'empty',hits:[],total:0}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(p.observations.map(x=>[x.outcome,x.displayedCount,x.totalCount,x.content]),[['results',1,7,null],['activated',null,null,'oven']]);
 assert.ok(!JSON.stringify(p.observations).includes('PRIVATE'));assert.ok(!JSON.stringify(p.observations).includes('guide to oven'));
 input.value='another';input.dispatchEvent(new p.dom.window.Event('input'));link.click();await new Promise(resolve=>setImmediate(resolve));assert.equal(p.observations.length,2,'detached stale links are not observed');
 p.dom.window.close();
});

test('auto mounting never enables a declared observer implicitly',async()=>{
 const p=page({auto:true,activity:true});p.reply('ready');p.reply('result',{revision:p.requests.at(-1).revision,outcome:{status:'empty',hits:[],total:0}});
 await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(p.observations,[]);p.dom.window.close();
});

test('preparation is asynchronous, keeps browse links, coalesces input, and retains ordinary navigation',()=>{
 const {dom,document,mounted,worker,requests,reply}=page();const input=document.getElementById('query'),fallback=document.querySelector('#results a');
 assert.equal(worker.url,'https://example.test/corpus/search-worker.js');assert.equal(requests.length,1);assert.equal(requests[0].kind,'prepare');assert.equal(input.disabled,false);assert.match(document.getElementById('status').textContent,/Preparing/);
 const change=value=>{input.value=value;input.dispatchEvent(new dom.window.Event('input'));};change('old');change('STRASSE');assert.equal(requests.length,1);assert.equal(document.querySelector('#results a'),fallback);
 reply('ready');assert.equal(requests.length,2);assert.equal(requests[1].query,'STRASSE');assert.equal(requests[1].revision,3);
 const result={status:'results',hits:[{route:'/corpus/guide to oven/',title:'Straße <img src=x>',excerpt:'Build 😀 oven',score:4}]};reply('result',{revision:3,outcome:result});
 assert.equal(mounted.getOutcome().status,'results');const link=document.querySelector('#results a');assert.equal(link.href,'https://example.test/corpus/guide%20to%20oven/');assert.equal(document.querySelector('#results img'),null);
 const key=(target,k)=>{const event=new dom.window.KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true});target.dispatchEvent(event);return event;};input.focus();key(input,'ArrowDown');assert.equal(document.activeElement,link);assert.equal(key(link,'Enter').defaultPrevented,false);assert.equal(key(link,'Tab').defaultPrevented,false);key(link,'Escape');assert.equal(document.activeElement,input);
 reply('result',{revision:2,outcome:{status:'empty',hits:[]}});assert.equal(document.querySelector('#results a'),link,'stale completions do not recreate anchors');
 let clicks=0;link.addEventListener('click',event=>{event.preventDefault();clicks++;});key(input,'ArrowDown');input.focus();key(input,'Enter');assert.equal(clicks,1);
 change('');assert.equal(document.querySelector('#results a'),fallback);worker.error();assert.equal(mounted.getOutcome().status,'unavailable');assert.equal(document.querySelector('#results a'),fallback);assert.equal(worker.terminated,true);dom.window.close();
});

test('latest query, generation, failure and disposal are enforced at the binding boundary',()=>{
 const {dom,document,mounted,worker,requests,reply}=page();const input=document.getElementById('query'),fallback=document.querySelector('#results a');const change=value=>{input.value=value;input.dispatchEvent(new dom.window.Event('input'));};
 change('first');reply('ready');const first=requests.at(-1).revision;change('second');change('third');assert.equal(requests.filter(r=>r.kind==='query').length,1);
 reply('result',{generation:'stale',revision:first,outcome:{status:'empty',hits:[]}});assert.equal(mounted.getState().busy,true);
 reply('result',{revision:first,outcome:{status:'empty',hits:[]}});assert.equal(requests.at(-1).query,'third');assert.equal(mounted.getOutcome().status,'idle');assert.equal(document.querySelector('#results a'),fallback);
 reply('result',{revision:requests.at(-1).revision,outcome:{status:'empty',hits:[]}});assert.equal(mounted.getOutcome().status,'empty');assert.equal(document.querySelector('#results a'),null);
 mounted.dispose();reply('failed');assert.equal(mounted.getState().phase,'disposed');assert.equal(worker.terminated,true);const before=requests.length;change('ignored');assert.equal(requests.length,before);dom.window.close();
});

test('denied workers, malformed outcomes and corpus mismatch restore original fallback',()=>{
 const blocked=page({blocked:true});assert.equal(blocked.mounted.getState().phase,'unavailable');assert.equal(blocked.document.querySelector('#results a').getAttribute('href'),'/corpus/guide to oven/#build');blocked.dom.window.close();
 for(const message of [{kind:'result',revision:1,outcome:{status:'results',hits:[{route:'//evil.test/',title:'test',excerpt:'',score:1}]}},{kind:'ready',digest:'sha256:'+'0'.repeat(64)},{kind:'unknown'}]){
  const p=page();const original=p.document.querySelector('#results a');p.reply(message.kind,message);assert.equal(p.mounted.getState().phase,'unavailable');assert.equal(p.document.querySelector('#results a'),original);p.dom.window.close();
 }
});

test('small bootstrap auto-mounts a prefixed page without loading evaluator or corpus',()=>{
 const p=page({auto:true});assert.equal(p.document.getElementById('query').value,'STRASSE');assert.equal(p.requests[0].plan,'https://example.test/corpus/search-plan.json');assert.equal(p.dom.window.PallaySearch,undefined);assert.equal(p.dom.window.PallaySearchUnicode,undefined);assert.equal(p.document.querySelector('#results a').hash,'#build');p.reply('ready');assert.equal(p.requests[1].query,'STRASSE');p.dom.window.close();
});

test('generated carriers contain exact worker, client, session and selection mechanisms',async()=>{
 const carrier=await readFile(new URL('../src/targets/search_runtime.incn',import.meta.url),'utf8');for(const code of [runtime,selection,session,client,workerSource])assert.ok(carrier.includes(JSON.stringify(code)));
});

test('typing during preparation does not detach and reinsert the browse corpus',()=>{
 const p=page(),input=p.document.getElementById('query'),results=p.document.getElementById('results');
 let replacements=0;const replace=results.replaceChildren.bind(results);results.replaceChildren=(...nodes)=>{replacements++;replace(...nodes);};
 for(let i=0;i<25;i++){input.value='query'+i;input.dispatchEvent(new p.dom.window.Event('input'));}
 assert.equal(replacements,0);assert.equal(p.requests.length,1);p.mounted.dispose();p.dom.window.close();
});

test('an unavailable query restores browse links without disabling a healthy worker',()=>{
 const p=page(),input=p.document.getElementById('query'),original=p.document.querySelector('#results a');input.value='test';input.dispatchEvent(new p.dom.window.Event('input'));p.reply('ready');
 const revision=p.requests.at(-1).revision;p.reply('result',{revision,outcome:{status:'unavailable',hits:[]}});
 assert.equal(p.document.querySelector('#results a'),original);assert.equal(input.disabled,false);assert.equal(p.worker.terminated,false);
 input.value='other';input.dispatchEvent(new p.dom.window.Event('input'));assert.equal(p.requests.at(-1).query,'other');p.mounted.dispose();p.dom.window.close();
});

test('remount disposes the prior binding and ignores its late replies',()=>{
 const p=page(),original=p.document.querySelector('#results a'),input=p.document.getElementById('query');input.value='test';input.dispatchEvent(new p.dom.window.Event('input'));p.reply('ready');
 p.reply('result',{revision:p.requests.at(-1).revision,outcome:{status:'results',hits:[{route:'/old/',title:'Old',excerpt:'',score:1}]}});
 const newer=p.dom.window.PallayStaticSearch.mount(p.config,p.document);assert.equal(p.mounted.getState().phase,'disposed');assert.equal(p.worker.terminated,true);assert.equal(p.document.querySelector('#results a'),original);
 p.reply('failed');assert.equal(newer.getState().phase,'preparing');assert.equal(input.disabled,false);newer.dispose();p.dom.window.close();
});

test('binding admission refuses every overlapping subtree without mutation or worker startup',()=>{
 const roles=['input','results','status','count'],tags={input:'input',results:'ul',status:'div',count:'span'};
 for(const outer of roles)for(const inner of roles)if(outer!==inner)for(const wrapped of [false,true])for(const auto of [false,true]){
  const config=bootstrap(plan),dom=new JSDOM('',{url:'https://example.test/corpus/search/?q=replaced',runScripts:'outside-only'}),doc=dom.window.document,nodes={};let starts=0;
  for(const role of roles){const node=doc.createElement(tags[role]);node.id=bindings[role];doc.body.append(node);nodes[role]=node;}
  nodes.input.value='original';const link=doc.createElement('a');link.href='/corpus/guide/';link.textContent='Browse';nodes.results.append(link);
  if(wrapped){const wrapper=doc.createElement('div');nodes[outer].append(wrapper);wrapper.append(nodes[inner]);}else nodes[outer].append(nodes[inner]);
  if(auto){const script=doc.createElement('script');script.type='application/json';script.id='pallay-search-bootstrap';script.textContent=JSON.stringify(config);doc.body.append(script);}
  dom.window.Worker=class{constructor(){starts++;}};
  const before=doc.body.innerHTML;
  dom.window.eval(selection);dom.window.eval(session);dom.window.eval(client);
  if(!auto)assert.equal(dom.window.PallayStaticSearch.mount(config,doc),null,outer+' contains '+inner);
  assert.equal(doc.body.innerHTML,before,outer+' contains '+inner+' must preserve markup');
  assert.equal(nodes.input.value,'original','invalid auto-mount must not assign query');
  assert.equal(starts,0);assert.equal(link.isConnected,true);for(const node of Object.values(nodes))assert.equal(node.isConnected,true);
  dom.window.close();
 }
});

test('binding admission rejects duplicate identities and non-list results before mutation',()=>{
 for(const kind of ['duplicate','wrong-tag']){
  const dom=new JSDOM('<input id="query"><div id="shared"><p id="status">Browse</p><span id="count"></span></div><ul id="results"><li>Browse</li></ul>',{url:'https://example.test/corpus/',runScripts:'outside-only'}),doc=dom.window.document;
  if(kind==='duplicate'){const extra=doc.createElement('input');extra.id='query';doc.body.append(extra);}else{const wrong=doc.createElement('div');wrong.id='results';doc.getElementById('results').replaceWith(wrong);}
  const before=doc.body.innerHTML;let starts=0;dom.window.Worker=class{constructor(){starts++;}};
  dom.window.eval(selection);dom.window.eval(session);dom.window.eval(client);
  assert.equal(dom.window.PallayStaticSearch.mount(bootstrap(plan),doc),null);assert.equal(doc.body.innerHTML,before);assert.equal(starts,0);dom.window.close();
 }
});

test('disjoint sibling bindings mount through shared non-bound wrappers',()=>{
 const p=page({arrange(doc){const group=doc.createElement('section'),list=doc.createElement('main');doc.body.append(group,list);group.append(doc.querySelector('form'),doc.getElementById('status'),doc.getElementById('count'));list.append(doc.getElementById('results'));}});
 assert(p.mounted);assert.equal(p.requests[0].kind,'prepare');const input=p.document.getElementById('query');input.value='test';p.mounted.refresh();p.reply('ready');
 p.reply('result',{revision:p.requests.at(-1).revision,outcome:{status:'results',hits:[{route:'/corpus/guide/',title:'Guide',excerpt:'test',score:1}]}});
 assert.equal(p.document.getElementById('query'),input);assert.equal(p.document.querySelector('#results a').textContent,'Guide');assert.equal(p.document.getElementById('count').textContent,'1');p.mounted.dispose();p.dom.window.close();
});
