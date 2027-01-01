import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const load=async url=>JSON.parse(await readFile(url,'utf8'));
const hash=data=>'sha256:'+createHash('sha256').update(data).digest('hex');

for(const name of ['course','koheesio']){
  const base=new URL(`../../examples/${name}/dist/`,import.meta.url);
  test(`${name}: generated reducer matches Incan reference trace`,async()=>{
    const plan=await load(new URL('plan.json',base));
    const trace=await load(new URL('reference.json',base));
    const {reduce,initialState}=await import(new URL('runtime.mjs',base));
    let state=initialState(plan);
    assert.ok(trace.steps.length>=5,'a substantive Incan trace must exist');
    for(const step of trace.steps){
      const result=reduce(plan,state,step.transition,step.payload);
      assert.equal(result.applied,step.applied,step.transition);
      assert.deepEqual(result.state,step.state,step.transition);
      state=result.state;
    }
  });
  test(`${name}: receipt hashes exact generated files`,async()=>{
    const receipt=await load(new URL('receipt.json',base));
    assert.match(receipt.receipt.compiler,/Incan 0\.6\.0-dev\.17 sha256:[0-9a-f]{64}/i);
    assert.ok(receipt.receipt.inputs.length>=14);
    for(const file of receipt.receipt.outputs){assert.equal(hash(await readFile(new URL(file.path,base))),file.digest,file.path);}
    assert.equal(hash(JSON.stringify(receipt.receipt)),receipt.publication);
  });
  test(`${name}: DOM bindings activate, project and dispose`,async()=>{
    const plan=await load(new URL('plan.json',base));
    const {mount}=await import(new URL('runtime.mjs',base));
    const ids=new Set([...plan.events,...plan.presentations].map(b=>b.node));
    const elements=new Map([...ids].map(id=>[id,{id,value:'',textContent:'',disabled:false,hidden:false,attributes:{},listeners:new Map(),setAttribute(k,v){this.attributes[k]=v},addEventListener(k,fn){this.listeners.set(k,fn)},removeEventListener(k){this.listeners.delete(k)}}]));
    const doc={getElementById:id=>elements.get(id)};
    const runtime=mount(plan,doc);
    const binding=plan.events.find(e=>e.node===(name==='course'?'next':'node-fct_orders.run'));
    const element=elements.get(binding.node);
    element.listeners.get('click')({currentTarget:element});
    if(name==='course'){assert.equal(runtime.getState().step,1);assert.equal(elements.get('progress').textContent,'02 / 03');}
    else{assert.equal(runtime.getState().task,'fct_orders.run');assert.equal(elements.get('dock-title').textContent,'fct_orders.run');}
    runtime.destroy();
    assert.equal([...elements.values()].reduce((n,e)=>n+e.listeners.size,0),0);
  });
}

test('Koheesio: 90-run history is one plan, independent task/run selection',async()=>{
  const base=new URL('../../examples/koheesio/dist/',import.meta.url);
  const plan=await load(new URL('plan.json',base));
  const {reduce,initialState}=await import(new URL('runtime.mjs',base));
  const before=initialState(plan);
  const selected=reduce(plan,before,'select-task','fct_orders.run');
  const switched=reduce(plan,selected.state,'switch-run','1753');
  assert.equal(switched.state.task,'fct_orders.run');
  assert.equal(switched.state.run,'1753');
  const toggled=reduce(plan,switched.state,'select-task','fct_orders.run');
  assert.equal(toggled.state.task,'');
  const html=await readFile(new URL('index.html',base),'utf8');
  assert.equal((html.match(/id="option-/g)||[]).length,90);
  assert.equal((html.match(/id="execution-\d/g)||[]).length,90);
});
