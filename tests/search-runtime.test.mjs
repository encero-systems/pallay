import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/targets/mechanisms/search.js',import.meta.url),'utf8');
const selection=await readFile(new URL('../src/targets/mechanisms/search-selection.js',import.meta.url),'utf8');
const tables=JSON.parse(await readFile(new URL('../src/markdown/search-unicode.json',import.meta.url),'utf8'));
const identity="unicode16-nfd-fold-nfd-v1:"+JSON.parse(await readFile(new URL("../tools/unicode/provenance.json",import.meta.url),"utf8")).tableSha256;
const ctx=vm.createContext({PallaySearchUnicode:tables,PallaySearchUnicodeIdentity:identity}); vm.runInContext(selection,ctx);vm.runInContext(source,ctx);const api=ctx.PallaySearch;
const entry=(route,title,text,headings=[])=>({route,title,text,headings});
const plan=entries=>({schema:'pallay.ranked-search.v1',normalization:identity,entries,weights:{title:10,body:1,heading:4},maxQuery:200,limit:20,excerptLength:240,contextLength:80});
const clean=x=>JSON.parse(JSON.stringify(x));
const bindings={input:'query',results:'results',status:'status',count:'count',messages:{idle:'Enter words.',empty:'No matching pages.',invalid:'Use at most {limit} characters.',unavailable:'Search is unavailable. Browse below.',results:'{count} matching pages.'}};
test('typed idle, empty, invalid and unavailable statuses',()=>{
 const p=plan([]); assert.equal(api.evaluate(p,' \t ').status,'idle');assert.equal(api.evaluate(p,'unknown').status,'empty');assert.equal(api.evaluate(p,'😀'.repeat(201)).status,'invalid');assert.equal(api.evaluate(null,'x').status,'unavailable');
});
test('all terms, 10/1/4 weights, corpus ties and limit',()=>{
 const p=plan([entry('/a/','Test','test alpha',['Test']),entry('/b/','Test','test alpha',['Test']),entry('/c/','Alpha','test alpha',[])]);
 assert.deepEqual(clean(api.evaluate(p,'test alpha').hits).map(x=>[x.route,x.score]),[['/a/',16],['/b/',16],['/c/',12]]);
 p.limit=1;assert.deepEqual(clean(api.evaluate(p,'test').hits).map(x=>x.route),['/a/']);assert.equal(api.evaluate(p,'test absent').status,'empty');
});
test('pinned Unicode canonical equivalence, folding and whitespace',()=>{
 const p=plan([entry('/unicode/','Straße CAFÉ Σ 𐐀','가 İ 😀')]);
 for(const query of ['STRASSE café σ 𐐨','가','i̇','😀','strasse\u0085café']) assert.equal(api.evaluate(p,query).status,'results',query);
});
test('excerpt uses original code points after expansion and astral characters',()=>{
 const text='ß😀'.repeat(90)+'needle'+' tail'.repeat(80); const p=plan([entry('/x/','Example',text)]);
 assert.equal(api.evaluate(p,'needle').hits[0].excerpt,Array.from(text).slice(100,340).join(''));
});
test('closed selection transitions never invent routes',()=>{
 const result=api.evaluate(plan([entry('/a/','test',''),entry('/b/','test','')]),'test');
 let state=api.transition(result,'','next');assert.equal(state.selected,'/a/');state=api.transition(result,state.selected,'next');assert.equal(state.selected,'/b/');assert.equal(api.transition(result,state.selected,'next').selected,'/b/');assert.equal(api.transition(result,state.selected,'activate').navigate,'/b/');assert.equal(api.transition(result,'/injected/','activate').navigate,'');assert.equal(api.transition(result,state.selected,'clear').selected,'');
});

test('shared native/browser expected fixtures',async()=>{
 const fixtures=JSON.parse(await readFile(new URL('./fixtures/search/parity.json',import.meta.url),'utf8'));
 for(const fixture of fixtures) assert.deepEqual(clean(api.evaluate(fixture.plan,fixture.query)),{status:fixture.status,hits:fixture.hits,total:fixture.total},fixture.name);
});

test('malformed policies, routes and identities fail closed',()=>{
 const good=plan([entry('/good/','test','text')]);
 for(const bad of [{...good,schema:'unknown'},{...good,normalization:'unknown'},{...good,limit:-1},{...good,weights:{title:Infinity,body:1,heading:4}},{...good,entries:[entry('//evil.test/','test','')]},{...good,entries:[entry('/\\evil','test','')]},{...good,entries:[entry('/same/','test',''),entry('/same/','test','')]},{...good,entries:[{route:'/x/',title:13,text:'',headings:[]}]}]) assert.equal(api.evaluate(bad,'test').status,'unavailable');
});

test('keyboard bindings preserve ordinary links and render hostile text inertly',async()=>{
 const {createRequire}=await import('node:module');
 const require=createRequire(import.meta.url);
 const {JSDOM}=require(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const dom=new JSDOM('<form><label for="query">Search</label><input id="query"><button>Search</button></form><p id="status"></p><span id="count"></span><ul id="results"><li><a href="/fallback/">Browse</a></li></ul>',{url:'https://example.test/search/'});
 const document=dom.window.document,p=plan([entry('/a/','test <img src=x onerror=alert(1)>','<script>evil</script>'),entry('/b/','test two','')]);
 p.bindings=bindings;
 const mounted=api.mount(p,document),input=document.getElementById('query');
 Object.defineProperty(p,'entries',{get(){throw Error('Mounted queries must use prepared state');}});
 input.value='test';input.dispatchEvent(new dom.window.Event('input'));
 const links=[...document.querySelectorAll('#results a')];
 assert.equal(links.length,2);assert.equal(document.querySelectorAll('#results img,#results script').length,0);
 assert.equal(document.getElementById('status').getAttribute('role'),'status');
 const key=(target,value)=>{const event=new dom.window.KeyboardEvent('keydown',{key:value,bubbles:true,cancelable:true});target.dispatchEvent(event);return event;};
 input.focus();key(input,'ArrowDown');assert.equal(document.activeElement,links[0]);assert.equal(mounted.getSelection(),'/a/');
 key(links[0],'ArrowDown');assert.equal(document.activeElement,links[1]);
 assert.equal(key(links[1],'Enter').defaultPrevented,false,'native anchor Enter remains available');
 assert.equal(key(links[1],'Tab').defaultPrevented,false,'ordinary Tab order remains available');
 key(links[1],'Escape');assert.equal(document.activeElement,input);assert.equal(mounted.getSelection(),'');
 let clicks=0;links[0].addEventListener('click',e=>{e.preventDefault();clicks++;});
 key(input,'ArrowDown');input.focus();key(input,'Enter');assert.equal(clicks,1);
 input.value='missing';input.dispatchEvent(new dom.window.Event('input'));assert.equal(mounted.getOutcome().status,'empty');assert.equal(document.querySelectorAll('#results a').length,0);
 dom.window.close();
});

test('invalid plan leaves published fallback links usable',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const dom=new JSDOM('<input id="query"><p id="status"></p><span id="count"></span><ul id="results"><li><a href="/fallback/">Browse</a></li></ul>');
 const p=plan([]);p.schema='bad';p.bindings=bindings;
 api.mount(p,dom.window.document);assert.equal(dom.window.document.querySelector('#results a').getAttribute('href'),'/fallback/');assert.match(dom.window.document.getElementById('status').textContent,/unavailable/);dom.window.close();
});

test('generated carriers retain the exact reviewed target and pinned data',async()=>{
 const {createHash}=await import('node:crypto');
 const carrier=await readFile(new URL('../src/targets/search_runtime.incn',import.meta.url),'utf8');
 const dataCarrier=await readFile(new URL('../src/markdown/search_unicode_data.incn',import.meta.url),'utf8');
 assert.equal(carrier.includes(JSON.stringify(source)),true);
 assert.equal(dataCarrier.includes(JSON.stringify(JSON.stringify(tables))),true);
 assert.equal('unicode16-nfd-fold-nfd-v1:'+createHash('sha256').update(JSON.stringify(tables)).digest('hex'),identity);
 assert.equal(api.evaluate(plan([]),'\ud800').status,'unavailable');
 assert.equal(api.evaluate(plan([entry('/bad/','\ud800','')]),'x').status,'unavailable');
});

test('non-root publication binds initial query and retains prefixed link targets',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const p=plan([entry('/corpus/guide/','test','test',['test'])]);p.bindings=bindings;
 const html='<input id="query" disabled><p id="status"></p><span id="count"></span><ul id="results"><li><a href="/corpus/guide/#test">Test heading</a></li></ul><script type="application/json" id="pallay-search-plan">'+JSON.stringify(p)+'</script>';
 const dom=new JSDOM(html,{url:'https://example.test/corpus/search/?q=test',runScripts:'outside-only'});
 assert.equal(dom.window.document.querySelector('#results a').href,'https://example.test/corpus/guide/#test','published heading anchor survives without target execution');
 dom.window.PallaySearchUnicode=tables;dom.window.PallaySearchUnicodeIdentity=identity;dom.window.eval(selection);dom.window.eval(source);
 assert.equal(dom.window.document.getElementById('query').disabled,true,'compatibility runtime never automatically prepares a document');
 dom.window.document.getElementById('query').value=new dom.window.URLSearchParams(dom.window.location.search).get('q');dom.window.PallaySearch.mount(p,dom.window.document);
 assert.equal(dom.window.document.getElementById('query').value,'test');assert.equal(dom.window.document.getElementById('query').disabled,false);
 const link=dom.window.document.querySelector('#results a');assert.equal(link.getAttribute('href'),'/corpus/guide/');assert.equal(link.href,'https://example.test/corpus/guide/');
 dom.window.close();
});

test('prepared evaluator snapshots corpus once and preserves every expected result',async()=>{
 const fixtures=JSON.parse(await readFile(new URL('./fixtures/search/parity.json',import.meta.url),'utf8'));
 for(const fixture of fixtures){const prepared=api.prepare(fixture.plan);assert.deepEqual(clean(api.evaluatePrepared(prepared,fixture.query)),{status:fixture.status,hits:fixture.hits,total:fixture.total},fixture.name);}
 const p=plan([entry('/safe/','Test','test')]),prepared=api.prepare(p);
 p.entries[0].route='//unsafe/';p.entries[0].text='changed';p.entries[0].title='Changed';p.weights.title=999;p.limit=0;
 Object.defineProperty(p,'entries',{get(){throw Error('Corpus must never be reread');}});
 for(let i=0;i<4;i++)assert.deepEqual(clean(api.evaluatePrepared(prepared,'test').hits),[{route:'/safe/',title:'Test',excerpt:'test',score:11}]);
 assert.equal(api.evaluatePrepared({},'test').status,'unavailable');
});

test('publication routes with internal spaces retain ordinary non-root links',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 const dom=new JSDOM('<input id="query" value="oven"><p id="status"></p><span id="count"></span><ul id="results"></ul>',{url:'https://example.test/corpus/search/'});
 const p=plan([entry('/corpus/guide to oven/','Oven','Build')]);p.bindings=bindings;
 const mounted=api.mount(p,dom.window.document);assert.equal(mounted.getOutcome().status,'results');
 const a=dom.window.document.querySelector('#results a');assert.equal(a.getAttribute('href'),'/corpus/guide to oven/');assert.equal(a.href,'https://example.test/corpus/guide%20to%20oven/');dom.window.close();
});

test('unavailable restores original browse nodes after idle and after results',async()=>{
 const {createRequire}=await import('node:module');const {JSDOM}=createRequire(import.meta.url)(process.env.PALLAY_JSDOM_PATH || 'jsdom');
 for(const initial of ['', 'test']){
  const dom=new JSDOM('<input id="query"><p id="status"></p><span id="count"></span><ul id="results"><li><a href="/corpus/guide/#anchor">Browse</a></li></ul>');
  const doc=dom.window.document,input=doc.getElementById('query'),original=doc.querySelector('#results a');input.value=initial;
  const p=plan([entry('/result/','test','test')]);p.bindings=bindings;const mounted=api.mount(p,doc);
  input.value='\ud800';input.dispatchEvent(new dom.window.Event('input'));assert.equal(mounted.getOutcome().status,'unavailable');
  assert.equal(doc.querySelector('#results a'),original);assert.equal(original.getAttribute('href'),'/corpus/guide/#anchor');
  input.value='test';input.dispatchEvent(new dom.window.Event('input'));assert.equal(mounted.getOutcome().status,'results');
  input.value='\ud800';input.dispatchEvent(new dom.window.Event('input'));assert.equal(doc.querySelector('#results a'),original);dom.window.close();
 }
});

test('boost is finite nonnegative ranking metadata, never a match filter',()=>{
 const p=plan([{...entry('/reduced/','Test','test'),boost:0.4},entry('/neutral/','Test','test'),{...entry('/zero/','Test','test'),boost:0}]);
 assert.deepEqual(clean(api.evaluate(p,'test').hits).map(hit=>[hit.route,hit.score]),[['/neutral/',11],['/reduced/',4.4],['/zero/',0]]);
 p.weights={title:0,body:0,heading:0};assert.deepEqual(clean(api.evaluate(p,'test').hits).map(hit=>[hit.route,hit.score]),[['/reduced/',0],['/neutral/',0],['/zero/',0]]);
 for(const boost of [-1,null,'0.4',false,NaN,Infinity,-Infinity,undefined]){const bad=plan([{...entry('/bad/','Test','test'),boost}]);assert.equal(api.evaluate(bad,'test').status,'unavailable',String(boost));}
 assert.equal(api.evaluate(plan([{...entry('/overflow/','Test','test'),boost:1e308}]),'test').status,'unavailable');
});
