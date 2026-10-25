import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

const source=await readFile(new URL('../src/targets/mechanisms/document.js',import.meta.url),'utf8');
function harness(views=[],extra={}){
  const requests=[],events=new Map(),attrs=new Map();
  const root={innerHTML:'snapshot',querySelectorAll:()=>[],querySelector:()=>null,contains:()=>true,matches:()=>false,addEventListener(){},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),removeAttribute:k=>attrs.delete(k)};
  const plan={schema:'pallay.document-plan.v1',views,panes:[],commands:[],docks:[],graphs:[],...extra};
  const document={activeElement:null,hidden:false,getElementById:()=>({textContent:JSON.stringify(plan)}),querySelector:s=>s==='#root'?root:null,querySelectorAll:()=>[],addEventListener:(type,listener)=>{if(!events.has(type))events.set(type,[]);events.get(type).push(listener);},dispatchEvent:e=>{for(const fn of events.get(e.type)||[])fn(e);}};
  const context=vm.createContext({document,window:{},URLSearchParams,location:{hash:''},CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail;}},sessionStorage:{getItem:()=>null,setItem(){}},setTimeout,clearTimeout,setInterval:()=>0,fetch:url=>new Promise(resolve=>requests.push({url,resolve}))});
  vm.runInContext(source,context);
  return {api:context.window.PallayDocument,root,requests,attrs,document,context};
}
const element=values=>({getAttribute:key=>values[key]??null,value:values.value});

test('same execution/task toggles off; another execution keeps the selected task',()=>{
  const {api}=harness();
  const binding={edits:[{field:'run',source:'attribute',value:'data-run'},{field:'task',source:'attribute',value:'data-task',toggle:true,toggleScope:'run'}]};
  assert.equal(api.reduceView({run:'one',task:'orders'},binding,element({'data-run':'one','data-task':'orders'})).task,'');
  assert.equal(api.reduceView({run:'one',task:'orders'},binding,element({'data-run':'two','data-task':'orders'})).task,'orders');
});

test('all assignments read pre-transition state and rejected updates do not mutate it',()=>{
  const {api}=harness(),before={run:'one',task:'orders'};
  const next=api.reduceView(before,{edits:[{field:'run',source:'literal',value:'two'},{field:'task',source:'state',value:'run'}]},element({}));
  assert.equal(next.task,'one');assert.equal(before.run,'one');
  assert.throws(()=>api.reduceView(before,{edits:[{field:'run',source:'literal',value:'two'},{field:'missing',source:'literal',value:'x'}]},element({})),/Undeclared/);
  assert.equal(before.run,'one');
});

test('missing optional attributes preserve the independent selection dimension',()=>{
  const {api}=harness();
  const next=api.reduceView({run:'one',task:'orders'},{edits:[{field:'run',source:'attribute',value:'data-run'}]},element({}));
  assert.equal(next.run,'one');assert.equal(next.task,'orders');
});

test('late fragment responses cannot replace a more recent run selection',async()=>{
  const h=harness([{id:'view',selector:'#root',target:'',endpoint:'/api/history',fields:[{name:'run',initial:'one',hash:''}],parameters:['run'],gestures:[],listen:'',storage:'',notice:''}]);
  h.api.views.get('view').state.run='two';const refreshed=h.api.views.get('view').refresh();
  h.requests[1].resolve({ok:true,text:async()=>'<p>two</p>'});await refreshed;
  h.requests[0].resolve({ok:true,text:async()=>'<p>one</p>'});await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.root.innerHTML,'<p>two</p>');assert.equal(h.attrs.has('aria-busy'),false);
});

test('transport failure preserves the recorded snapshot and clears busy state',async()=>{
  const h=harness([{id:'view',selector:'#root',target:'',endpoint:'/api/history',fields:[],parameters:[],gestures:[],listen:'',storage:'',notice:''}]);
  h.requests[0].resolve({ok:false,status:502});await new Promise(resolve=>setImmediate(resolve));
  assert.equal(h.root.innerHTML,'snapshot');assert.equal(h.attrs.has('aria-busy'),false);assert.match(h.attrs.get('data-pallay-error'),/502/);
});


test('command completion carries the exact requested execution for recovery observers',async()=>{
  const h=harness([],{commands:[{selector:'[data-restart]',endpoint:'/api/run',inputs:[{name:'run',source:'attribute',value:'data-run'}],output:'',completedEvent:'recovery:done',reload:false}]});
  const button={disabled:false,closest:()=>null,getAttribute:()=> 'older-execution',setAttribute(){}};
  let completion;
  h.document.addEventListener('recovery:done',event=>completion=event.detail);
  h.document.dispatchEvent({type:'click',target:{closest:selector=>selector==='[data-restart]'?button:null},preventDefault(){}});
  assert.match(h.requests[0].url,/run=older-execution/);assert.equal(button.disabled,true);
  h.requests[0].resolve({ok:true,json:async()=>({ok:true})});await new Promise(resolve=>setImmediate(resolve));
  assert.equal(completion.arguments.run,'older-execution');assert.equal(button.disabled,false);
});


function inspectionHarness(){
  const h=harness(),handlers=new Map(),classes=new Map();
  const spec={id:'member',selector:'#root',rows:'[data-row]',panels:'[data-panel]',keyAttribute:'data-row',panelAttribute:'data-panel',initial:'',hash:'parameter',clearSelector:'[data-clear]',previewHover:true,previewFocus:true,selectedClass:'selected',previewClass:'preview'};
  const panels=['','source','limit'].map(key=>({hidden:false,getAttribute:name=>name==='data-panel'?key:null,focus(){}}));
  const rows=['source','limit'].map(key=>{
    const attrs=new Map([['data-row',key]]),tokens=new Set();classes.set(key,tokens);
    const button={setAttribute:(name,value)=>attrs.set(name,value),getAttribute:name=>attrs.get(name),hasAttribute:name=>name==='aria-controls',focus(){}};
    const row={getAttribute:name=>attrs.get(name),setAttribute:(name,value)=>attrs.set(name,value),removeAttribute:name=>attrs.delete(name),classList:{toggle(name,on){on?tokens.add(name):tokens.delete(name);}},querySelectorAll:()=>[button],contains:node=>node===row||node===button};
    row.closest=selector=>selector===spec.rows?row:null;
    button.closest=selector=>selector===spec.rows?row:selector==='button'?button:null;
    row.button=button;return row;
  });
  h.root.querySelectorAll=selector=>selector===spec.rows?rows:selector===spec.panels?panels:[];
  h.root.contains=node=>node===h.root||rows.some(row=>row.contains(node))||panels.includes(node);
  h.root.addEventListener=(type,handler)=>handlers.set(type,handler);
  h.context.location.pathname='/reference/';h.context.location.search='';
  h.context.history={replaceState(_state,_title,url){h.context.location.hash=url.startsWith('#')?url:'';}};
  h.context.window.addEventListener=()=>{};
  h.api.mountInspector(spec);
  const send=(type,target,extra={})=>{const event={target,button:0,relatedTarget:null,preventDefault(){this.prevented=true;},...extra};handlers.get(type)?.(event);return event;};
  return {...h,rows,panels,classes,send};
}

test('hover previews restore the pinned row without changing its deep link or requesting a fragment',()=>{
  const h=inspectionHarness();
  h.send('click',h.rows[1]);assert.equal(h.attrs.get('data-pallay-pinned'),'limit');
  assert.equal(h.context.location.hash,'#parameter=limit');
  h.send('pointerover',h.rows[0]);assert.equal(h.attrs.get('data-pallay-inspection'),'source');
  assert.equal(h.context.location.hash,'#parameter=limit');assert.equal(h.classes.get('source').has('preview'),true);
  h.send('pointerout',h.rows[0]);assert.equal(h.attrs.get('data-pallay-inspection'),'limit');
  assert.equal(h.panels[2].hidden,false);assert.equal(h.requests.length,0);
});

test('focus offers the same preview and Escape restores the default panel',()=>{
  const h=inspectionHarness();
  h.send('click',h.rows[1]);h.send('focusin',h.rows[0].button);
  assert.equal(h.attrs.get('data-pallay-inspection'),'source');
  h.send('focusout',h.rows[0].button);assert.equal(h.attrs.get('data-pallay-inspection'),'limit');
  h.send('keydown',h.rows[1].button,{key:'Escape'});
  assert.equal(h.attrs.get('data-pallay-pinned'),'');assert.equal(h.panels[0].hidden,false);assert.equal(h.context.location.hash,'');
});

test('native type links, touch hover, and selecting text do not pin another row',()=>{
  const h=inspectionHarness();
  h.send('click',h.rows[1]);
  const link={closest:selector=>selector==='[data-row]'?h.rows[0]:selector.startsWith('a[href]')?link:null};
  assert.equal(h.send('click',link).prevented,undefined);
  h.send('pointerover',h.rows[0],{pointerType:'touch'});
  assert.equal(h.attrs.get('data-pallay-inspection'),'limit');
  h.context.window.getSelection=()=>({toString:()=> 'selected code'});
  h.send('click',h.rows[0]);assert.equal(h.attrs.get('data-pallay-pinned'),'limit');
});
