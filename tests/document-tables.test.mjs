import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {JSDOM}=require(process.env.PALLAY_JSDOM_PATH||'jsdom');
const runtime=await readFile(new URL('../src/targets/mechanisms/document.js',import.meta.url),'utf8');
const plan={schema:'pallay.document-plan.v1',protectedBindings:[],views:[],panes:[],graphs:[],commands:[],docks:[],inspectors:[]};
const filter=(key)=>`<div data-table-filter="${key}" data-status-column="1" data-status-label="Filter by status" data-all-label="All" data-empty-text="No matches" data-chips-class="chips" data-chip-class="chip" data-status-class="status" data-empty-class="empty"><label>Filter <input type="search" data-filter-table="${key}"></label></div><div data-table="${key}"><table><thead><tr><th>Title</th><th>Status</th></tr></thead><tbody><tr><td><a href="/guide/">Parser</a></td><td>Done</td></tr><tr><td>Testing</td><td>Draft</td></tr><tr><td>Runner</td><td>Done</td></tr></tbody></table></div>`;
const disclosures=`<div data-disclosure-table><table><tbody><tr><td><button type="button" data-disclosure-target="first">First</button></td><td>Focus one</td></tr><tr><td><button type="button" data-disclosure-target="second">Second</button></td><td>Focus two</td></tr></tbody></table></div><details id="first" open><summary>First</summary><p><a href="/proof/">First proof</a></p></details><details id="second"><summary>Second</summary><p>Second proof</p></details>`;
function fixture(html,url='https://example.test/corpus/'){
 const dom=new JSDOM(`${html}<script id="pallay-document-plan" type="application/json">${JSON.stringify(plan)}</script>`,{url,runScripts:'outside-only'});return dom;
}
test('filters stay scoped; query, chips, status badges, counts and Escape retain reader behavior',()=>{
 const dom=fixture(filter('rfcs')+filter('other')+'<table id="unrelated"><tbody><tr><td>Unrelated</td></tr></tbody></table>'),d=dom.window.document;
 try{
  const originalLink=d.querySelector('a');dom.window.eval(runtime);
  const input=d.querySelector('[data-filter-table="rfcs"]'),rows=[...d.querySelector('[data-table="rfcs"]').querySelectorAll('tbody tr')],other=[...d.querySelector('[data-table="other"]').querySelectorAll('tbody tr')];
  const controls=input.closest('[data-table-filter]');
  assert.deepEqual([...controls.querySelectorAll('button')].map(b=>b.textContent),['All · 3','Done · 2','Draft · 1']);
  input.value='testing';input.dispatchEvent(new dom.window.Event('input',{bubbles:true}));assert.deepEqual(rows.map(r=>r.hidden),[true,false,true]);
  assert(other.every(row=>!row.hidden));assert.equal(d.querySelector('#unrelated tr').hidden,false);
  controls.querySelector('[data-table-status="Done"]').click();assert.equal(input.value,'Done');assert.deepEqual(rows.map(r=>r.hidden),[false,true,false]);assert.equal(controls.querySelector('[data-table-status="Done"]').getAttribute('aria-pressed'),'true');
  input.value='no-such-rfc';input.dispatchEvent(new dom.window.Event('input'));assert.equal(d.querySelector('[data-table="rfcs"] .empty').hidden,false);
  input.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(input.value,'');assert(rows.every(row=>!row.hidden));assert.equal(d.querySelector('[data-table="rfcs"] .empty').hidden,true);
  assert.equal(rows[0].cells[1].firstChild.className,'status status--done');assert.equal(d.querySelector('a'),originalLink);assert.equal(originalLink.getAttribute('href'),'/guide/');
 }finally{dom.window.close();}
});
test('duplicate filter hosts fail before replacing any content',()=>{
 const dom=fixture(filter('rfcs')+'<div data-table="rfcs"><table></table></div>');try{const before=dom.window.document.body.innerHTML;assert.throws(()=>dom.window.eval(runtime),/duplicate table filter host/);assert.equal(dom.window.document.body.innerHTML,before);}finally{dom.window.close();}
});
test('table disclosures preserve actual native detail nodes, links and keyboard/hash selection',async()=>{
 const dom=fixture(disclosures),d=dom.window.document;
 try{const first=d.getElementById('first'),second=d.getElementById('second'),link=d.querySelector('a');dom.window.eval(runtime);
  assert.equal(first.closest('tr').hidden,false);assert.equal(second.closest('tr').hidden,true);
  const button=d.querySelector('[data-disclosure-target="second"]');button.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:' ',bubbles:true}));
  assert.equal(first.open,false);assert.equal(second.open,true);assert.equal(first.closest('tr').hidden,true);assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(dom.window.location.hash,'#second');
  first.open=true;first.dispatchEvent(new dom.window.Event('toggle'));assert.equal(second.open,false);assert.equal(d.getElementById('first'),first);assert.equal(first.querySelector('a'),link);assert.equal(link.getAttribute('href'),'/proof/');
  first.open=false;first.dispatchEvent(new dom.window.Event('toggle'));assert.equal(first.closest('tr').hidden,true);
  await new Promise(resolve=>setTimeout(resolve,5));
 }finally{dom.window.close();}
});
test('existing fragment opens its native disclosure and leaves summaries intact',async()=>{
 const dom=fixture(disclosures,'https://example.test/corpus/#second');try{dom.window.eval(runtime);assert.equal(dom.window.document.getElementById('second').open,true);assert.equal(dom.window.document.getElementById('first').open,false);assert.equal(dom.window.document.querySelectorAll('summary').length,2);await new Promise(resolve=>setTimeout(resolve,5));}finally{dom.window.close();}
});
test('without target runtime native disclosures and their content remain available',()=>{
 const dom=fixture(disclosures);try{assert.equal(dom.window.document.getElementById('first').open,true);assert.equal(dom.window.document.querySelectorAll('details > summary').length,2);assert.equal(dom.window.document.querySelector('a').textContent,'First proof');}finally{dom.window.close();}
});
test('duplicate controls and missing disclosure targets fail without partial mounting',()=>{
 const inputs=filter('rfcs').split('<div data-table="rfcs">')[0];
 for(const html of [inputs+filter('rfcs'),disclosures.replace('data-disclosure-target="second"','data-disclosure-target="missing"')]){
  const dom=fixture(html);try{const before=dom.window.document.body.innerHTML;assert.throws(()=>dom.window.eval(runtime),/Duplicate table filter control|Invalid table disclosure target/);assert.equal(dom.window.document.body.innerHTML,before);}finally{dom.window.close();}
 }
});
test('declared initial fragment scrolling and two-frame viewport restoration retain reader motion',async()=>{
 const dom=fixture(disclosures.replace('data-disclosure-table','data-disclosure-table data-disclosure-fragment-scroll="smooth" data-disclosure-preserve-viewport="true"'),'https://example.test/corpus/#second');
 const frames=[],motions=[];dom.window.requestAnimationFrame=callback=>{frames.push(callback);return frames.length;};
 dom.window.Element.prototype.scrollIntoView=function(options){motions.push({kind:'target',id:this.id,options});};
 dom.window.scrollTo=options=>{motions.push({kind:'viewport',options});};
 const flushFrame=()=>{const batch=frames.splice(0);batch.forEach(callback=>callback());};
 try{
  dom.window.eval(runtime);assert.equal(frames.length,1);flushFrame();
  assert.deepEqual(motions.map(m=>JSON.parse(JSON.stringify(m))),[{kind:'target',id:'second',options:{behavior:'smooth',block:'start'}}]);
  motions.length=0;dom.window.scrollX=37;dom.window.scrollY=820;
  dom.window.document.querySelector('[data-disclosure-target="first"]').click();
  dom.window.scrollX=0;dom.window.scrollY=100;assert.equal(frames.length,1);flushFrame();assert.equal(motions.length,0);assert.equal(frames.length,1);flushFrame();
  assert.deepEqual(motions.map(m=>JSON.parse(JSON.stringify(m))),[{kind:'viewport',options:{left:37,top:820}}]);
  assert.equal(dom.window.location.hash,'#first');assert.equal(dom.window.document.getElementById('second').open,false);
  await new Promise(resolve=>setTimeout(resolve,5));
 }finally{dom.window.close();}
});
test('native runtime carrier contains the current reviewed table mechanism byte for byte',async()=>{
 const carrier=await readFile(new URL('../src/targets/document_runtime.incn',import.meta.url),'utf8');
 const encoded=carrier.match(/pub def document_runtime\(\) -> str:[\s\S]*?\n    return ("[^\n]*")/);
 assert(encoded,'Missing generated document runtime carrier');assert.equal(JSON.parse(encoded[1]),runtime);
});
