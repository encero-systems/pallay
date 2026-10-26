import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {JSDOM}=require(process.env.PALLAY_JSDOM_PATH || 'jsdom');
const source=await readFile(new URL('../src/targets/mechanisms/document.js',import.meta.url),'utf8');
const ids=['query','status','count','results','diagram'];
const component='<input id="query"><div id="status">Browse</div><span id="count"></span><ul id="results"><li><a href="/guide/">Browse</a></li></ul><figure id="diagram">graph TD; A --&gt; B</figure>';
function fixture(kind, relation='ancestor', protectedPage=true){
  const attribute=kind==='time'?'data-unix="0"':kind==='pane'?'data-collapse="first"':'';
  const tag=kind==='time'?'time':'section';
  let region=`<section id="region">${component}</section>`, target='region';
  if(relation==='ancestor')region=`<${tag} id="region" ${attribute}>${component}</${tag}>`;
  if(relation==='same'){region=region.replace('<div id="status">Browse</div>',`<${tag} id="status" ${attribute}>Browse</${tag}>`);target='status';}
  if(relation==='descendant'){region=region.replace('Browse</div>',`<${tag} id="label" ${attribute}>Label</${tag}></div>`);target='label';}
  if(relation==='disjoint'){region+=`<${tag} id="label" ${attribute}>Label</${tag}>`;target='label';}
  const plan={schema:'pallay.document-plan.v1',protectedBindings:protectedPage?ids:[],views:[],panes:[],graphs:[],commands:[],docks:[],inspectors:[]};
  const view={id:'remote',selector:'#root',target:'#remote',endpoint:'/api/view',fields:[],parameters:[],gestures:[],listen:'',storage:'',notice:'',interval:0};
  if(kind==='dock')plan.docks=[{selector:'#root',handle:'#drag',toggle:'#'+target,initial:352,storage:''}];
  if(kind==='pane'){
    plan.views=[view];plan.panes=[{view:'remote',selector:'#root',separator:'#drag',attribute:'data-collapse',first:'first',second:'second',initial:50,prefix:'',firstMin:100,secondMin:150,collapsedFirst:42,firstContent:'',secondContent:'',storage:''}];
  }
  if(kind==='remote')plan.views=[{...view,target:'#'+target}];
  if(kind==='notice')plan.views=[{...view,notice:'#'+target}];
  if(kind==='command')plan.commands=[{selector:'#run',endpoint:'/api/run',inputs:[],output:'#'+target}];
  const dom=new JSDOM(`<main id="root">${region}<div id="remote"></div><button id="run">Run</button><div id="drag" tabindex="0"></div></main><script type="application/json" id="pallay-document-plan">${JSON.stringify(plan)}</script>`,{url:'https://example.test/corpus/',runScripts:'outside-only'});
  dom.window.fetch=async()=>({ok:true,text:async()=>'<p>Refreshed</p>',json:async()=>({ok:true,output:'Completed'})});
  return {dom,plan,target};
}
for(const kind of ['dock','pane','time','remote','notice','command'])for(const relation of ['ancestor','same','descendant'])test(`${kind} refuses ${relation} ownership before mutating DOM`,()=>{
  const {dom}=fixture(kind,relation),document=dom.window.document,before=document.body.innerHTML;
  try{assert.throws(()=>dom.window.eval(source),/overlapping component mutation/);assert.equal(document.body.innerHTML,before);for(const id of ids)assert(document.getElementById(id));}finally{dom.window.close();}
});
for(const kind of ['dock','pane','time','remote','notice','command'])test(`${kind} disjoint mutation executes without replacing component nodes`,async()=>{
  const {dom,target}=fixture(kind,'disjoint'),document=dom.window.document,original=ids.map(id=>document.getElementById(id));
  try{
    dom.window.eval(source);
    if(kind==='dock')document.getElementById('drag').dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
    if(kind==='pane')document.getElementById(target).click();
    if(kind==='command')document.getElementById('run').click();
    await new Promise(resolve=>setImmediate(resolve));
    assert.notEqual(document.getElementById(target).textContent,'Label');
    ids.forEach((id,index)=>assert.equal(document.getElementById(id),original[index]));
    assert.equal(document.querySelector('#results a').getAttribute('href'),'/guide/');
  }finally{dom.window.close();}
});
for(const kind of ['dock','pane','time'])test(`${kind} retains legacy-only behavior in original reproduction`,()=>{
  const {dom}=fixture(kind,'ancestor',false),document=dom.window.document;
  try{dom.window.eval(source);if(kind==='dock')document.getElementById('drag').dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));assert.equal(document.getElementById('query'),null);}finally{dom.window.close();}
});

test('localization rechecks later actual DOM ownership before replacing text',()=>{
  const {dom}=fixture('time','disjoint'),document=dom.window.document;
  try{
    dom.window.eval(source);
    const label=document.getElementById('label');document.getElementById('status').append(label);
    const before=document.body.innerHTML;
    assert.throws(()=>dom.window.PallayDocument.localize(document),/overlapping component mutation/);
    assert.equal(document.body.innerHTML,before);
  }finally{dom.window.close();}
});

test('fragment completion rechecks a target moved into a protected subtree',async()=>{
  const {dom}=fixture('remote','disjoint'),document=dom.window.document;
  let resolve;dom.window.fetch=()=>new Promise(done=>resolve=done);
  try{
    dom.window.eval(source);
    const label=document.getElementById('label');document.getElementById('status').append(label);
    resolve({ok:true,text:async()=>'<p>Must not install</p>'});
    await new Promise(done=>setImmediate(done));
    assert.equal(label.textContent,'Label');
    assert.match(document.getElementById('root').getAttribute('data-pallay-error'),/overlapping component mutation/);
    for(const id of ids)assert(document.getElementById(id));
  }finally{dom.window.close();}
});
