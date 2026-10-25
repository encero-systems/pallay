import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Exercise the generic mechanism embedded in Incan, without claiming native codegen coverage.
const source=await readFile(new URL('../src/targets/browser_runtime.incn',import.meta.url),'utf8');
const literal=source.match(/^    return (".*")$/m);
assert.ok(literal,'runtime is an Incan string literal');
const api=await import('data:text/javascript;base64,'+Buffer.from(JSON.parse(literal[1])).toString('base64'));
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const context={site:'incan.io',route:'/learn/testing/',publication:'sha256:'+'a'.repeat(64)};
function fixture(){
  return {schema:'pallay.browser-plan.v1',name:'lesson',semanticContract:'lesson-contract',
    state:[{name:'selected',kind:'text',initial:''}],
    transitions:[{name:'select',payloadKind:'text',mutations:[{state:'selected',value:{op:'payload'}}]}],
    presentations:[],events:[],
    activities:[{id:'lesson.select',transition:'select',projection:'',stages:['intent','applied','rejected'],
      fields:[{name:'section',kind:'text',value:'testing',minimization:'literal'}]}]};
}
const root={getElementById:()=>null};
const mount=(plan,observe,extra={},surface=root)=>api.mount(plan,surface,{activity:{enabled:true,context,observe,...extra}});

test('ordered lifecycle carries declared labels and publication, never raw input or state',async()=>{
  // Arrange
  const plan=fixture(),observations=[];
  const runtime=mount(plan,value=>observations.push(value));
  // Act
  assert.equal(runtime.dispatch('select','secret@example.test').applied,true);
  assert.equal(runtime.dispatch('select',false).applied,false);
  assert.equal(observations.length,0,'observer runs after synchronous dispatch');
  await settle();
  // Assert
  assert.deepEqual(observations.map(value=>value.stage),['intent','applied','intent','rejected']);
  assert.equal(runtime.getState().selected,'secret@example.test');
  for(const value of observations){
    assert.equal(value.schema,'pallay.activity-observation.v1');
    assert.equal(value.publication,context.publication);
    assert.equal(value.semanticContract,'lesson-contract');
    assert.deepEqual(value.fields,[{name:'section',kind:'text',value:'testing'}]);
    assert.equal(JSON.stringify(value).includes('secret@'),false);
    assert.equal(Object.isFrozen(value),true);
    assert.equal(Object.isFrozen(value.fields[0]),true);
  }
});

test('presented projection is emitted once and undeclared transitions are not collected',async()=>{
  // Arrange
  const plan=fixture(),observations=[];
  plan.activities.push({id:'lesson.visible',transition:'',projection:'lesson-panel',stages:['presented'],fields:[]});
  // Act
  const panel={hidden:false,isConnected:true,getClientRects:()=>[{}]};
  const surface={getElementById:id=>id==='lesson-panel'?panel:null};
  const runtime=mount(plan,value=>observations.push(value),{},surface);
  runtime.dispatch('unknown');
  await settle();
  // Assert
  assert.equal(observations.length,1);
  assert.equal(observations[0].stage,'presented');
  assert.equal(observations[0].projection,'lesson-panel');
});

test('absent, denied and incomplete context observers leave application behavior unchanged',async()=>{
  // Arrange
  let calls=0;
  const options=[{enabled:false},{context:{}},{context:{...context,route:'/learn/?secret=1'}},
    {context:{...context,publication:'latest'}},{context:{...context,publication:{toString:()=>context.publication}}},{context:{...context,site:'https://incan.io'}}];
  // Act & Assert
  for(const extra of options){
    const runtime=mount(fixture(),()=>calls++,extra);
    assert.equal(runtime.dispatch('select','orders').applied,true);
    assert.equal(runtime.getState().selected,'orders');
  }
  const legacy=fixture();delete legacy.activities;
  assert.equal(api.mount(legacy,root).dispatch('select','orders').applied,true);
  await settle();assert.equal(calls,0);
});

test('throws, rejected and unresolved promises cannot interrupt state or hold later observations',async()=>{
  // Arrange
  const seen=[];
  const runtime=mount(fixture(),value=>{
    seen.push(value.stage);
    if(seen.length===1)throw Error('unavailable');
    if(seen.length===2)return Promise.reject(Error('offline'));
    return new Promise(()=>{});
  });
  // Act
  runtime.dispatch('select','one');runtime.dispatch('select','two');runtime.dispatch('select',false);
  // Assert
  assert.equal(runtime.getState().selected,'two');
  await settle();
  assert.deepEqual(seen,['intent','applied','intent','applied','intent','rejected']);
});

test('snapshot is detached from caller changes and protected from observer mutation',async()=>{
  // Arrange
  const plan=fixture(),seen=[];
  const selectedContext={...context};
  const runtime=mount(plan,value=>{
    seen.push(value);
    value.fields[0].value='injected';
  },{context:selectedContext});
  // Act
  runtime.dispatch('select','one');
  plan.activities[0].fields[0].value='changed';selectedContext.site='changed';
  runtime.dispatch('select','two');
  await settle();
  // Assert
  assert.equal(seen.length,4);
  assert.ok(seen.every(value=>value.fields[0].value==='testing'&&value.site==='incan.io'));
  assert.equal(runtime.getState().selected,'two');
});

test('malformed activity plans disable observation without breaking dispatch',async()=>{
  // Arrange
  let calls=0;
  const changes=[p=>p.activities[0].fields[0].minimization='raw',
    p=>p.activities[0].fields.push({...p.activities[0].fields[0]}),
    p=>p.activities[0].stages=['unknown'],p=>p.activities[0].fields[0].value={},
    p=>p.activities.push({...p.activities[0]})];
  // Act & Assert
  for(const change of changes){
    const plan=fixture();change(plan);
    const runtime=mount(plan,()=>calls++);
    assert.equal(runtime.dispatch('select','one').applied,true);
  }
  await settle();assert.equal(calls,0);
});

test('bounded in-memory observer retains order and can be cleared',async()=>{
  // Arrange
  const memory=api.memoryActivityObserver(3),runtime=mount(fixture(),memory.observe);
  // Act
  runtime.dispatch('select','one');runtime.dispatch('select',false);
  await settle();
  // Assert
  assert.deepEqual(memory.observations().map(value=>value.stage),['applied','intent','rejected']);
  const snapshot=memory.observations();snapshot.length=0;
  assert.equal(memory.observations().length,3);
  memory.clear();assert.equal(memory.observations().length,0);
  assert.throws(()=>api.memoryActivityObserver(0),/capacity/);
});


test('observer modes preserve the full reference reducer trace',async()=>{
  // Arrange
  const plan=fixture(),commands=[['select','one'],['select',false],['select','two'],['missing',null]];
  const observers=[undefined,()=>{},()=>{throw Error('failed');},()=>Promise.reject(Error('failed')),()=>new Promise(()=>{})];
  // Act & Assert
  for(const observer of observers){
    const runtime=mount(plan,observer);
    let expected=api.initialState(plan);
    for(const [name,value] of commands){
      const result=api.reduce(plan,expected,name,value);
      assert.deepEqual(runtime.dispatch(name,value),result);
      assert.deepEqual(runtime.getState(),result.state);
      expected=result.state;
    }
  }
  await settle();
});

test('typed literals remain typed and hostile adapter access disables observation',async()=>{
  // Arrange
  const plan=fixture(),records=[];
  plan.activities[0].fields=[{name:'version',kind:'number',value:6,minimization:'literal'},{name:'stable',kind:'flag',value:true,minimization:'literal'}];
  const denied={};Object.defineProperty(denied,'activity',{get(){throw Error('denied');}});
  // Act
  const runtime=mount(plan,value=>records.push(value));
  runtime.dispatch('select','one');
  assert.equal(api.mount(plan,root,denied).dispatch('select','one').applied,true);
  await settle();
  // Assert
  assert.deepEqual(records[0].fields,[{name:'version',kind:'number',value:6},{name:'stable',kind:'flag',value:true}]);
});


test('accessor-backed inputs are read once and only validated snapshots reach the observer',async()=>{
  // Arrange
  const plan=fixture(),seen=[],reads=new Map();
  function accessor(object,key,first,second){
    Object.defineProperty(object,key,{enumerable:true,get(){
      const count=(reads.get(key)||0)+1;reads.set(key,count);return count===1?first:second;
    }});
  }
  const input={route:context.route,publication:context.publication};
  accessor(input,'site','incan.io','private@example.test');
  const field={name:'version',kind:'number',minimization:'literal'};
  accessor(field,'value',6,{secret:'private input'});
  plan.activities[0].fields=[field];
  accessor(plan.activities[0],'id','lesson.select','private@example.test');
  const adapter={enabled:true,context:input};
  accessor(adapter,'observe',value=>seen.push(value),()=>{throw Error('reread callback');});
  // Act
  const runtime=api.mount(plan,root,{activity:adapter});
  runtime.dispatch('select','one');
  await settle();
  // Assert
  assert.deepEqual(Object.fromEntries(reads),{site:1,observe:1,id:1,value:1});
  assert.deepEqual(seen.map(value=>value.stage),['intent','applied']);
  assert.ok(seen.every(value=>value.site==='incan.io'&&value.activity==='lesson.select'));
  assert.deepEqual(seen[0].fields,[{name:'version',kind:'number',value:6}]);
  assert.equal(JSON.stringify(seen).includes('private'),false);
});

test('a failed input snapshot disables observations without changing dispatch',async()=>{
  // Arrange
  const plan=fixture(),seen=[];
  Object.defineProperty(plan.activities[0].fields[0],'value',{get(){throw Error('unavailable');}});
  // Act
  const runtime=mount(plan,value=>seen.push(value));
  const result=runtime.dispatch('select','one');
  await settle();
  // Assert
  assert.equal(result.applied,true);assert.equal(runtime.getState().selected,'one');
  assert.equal(seen.length,0);
});

test('missing or unbound projections never emit Presented',async()=>{
  // Arrange
  const variants=[null];
  const seen=[];
  // Act
  for(const panel of variants){
    const plan=fixture();
    plan.activities=[{id:'lesson.visible',transition:'',projection:'lesson-panel',stages:['presented'],fields:[]}];
    const surface={getElementById:()=>panel};
    const runtime=mount(plan,value=>seen.push(value),{},surface);
    assert.equal(runtime.dispatch('select','one').applied,true);
  }
  const plan=fixture();
  plan.activities=[{id:'lesson.visible',transition:'',projection:'lesson-panel',stages:['presented'],fields:[]}];
  const outside={ownerDocument:{getElementById:()=>({})},contains:()=>false};
  mount(plan,value=>seen.push(value),{},outside);
  await settle();
  // Assert
  assert.equal(seen.length,0);
});

test('Presented describes mounted membership, not visibility or viewport exposure',async()=>{
  // Arrange
  const plan=fixture(),seen=[],panel={hidden:false,isConnected:true,getClientRects:()=>[{}]};
  plan.activities=[{id:'lesson.visible',transition:'',projection:'lesson-panel',stages:['presented'],fields:[]}];
  plan.presentations=[{node:'lesson-panel',kind:'visible',value:{op:'literal',value:false}}];
  const surface={getElementById:()=>panel};
  // Act
  mount(plan,value=>seen.push(value),{},surface);
  await settle();
  // Assert
  assert.equal(panel.hidden,true);assert.equal(seen.length,1);
  assert.equal(seen[0].stage,'presented');
});
