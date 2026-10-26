/* Small static binding: corpus decoding and all ranking stay in the dedicated worker. */
(function(host){
  'use strict';
  const protocol='pallay.search-worker.v1', sessions=host.PallaySearchSession;
  const scalarText=value=>typeof value==='string' && !/[\uD800-\uDFFF]/u.test(value);
  const route=value=>scalarText(value) && value.startsWith('/') && !value.startsWith('//') && !/[\u0000-\u001F\\?#"<>]/u.test(value);
  const integer=(n,min,max)=>Number.isSafeInteger(n) && n>=min && n<=max;
  let sequence=0;
  const mountedInputs=new WeakMap();
  function validOutcome(value,bootstrap){
    if(!value || !['idle','results','empty','invalid','unavailable'].includes(value.status) || !Array.isArray(value.hits) || value.hits.length>bootstrap.limit)return false;
    const total=value.total;
    if(total!==undefined && total!==null){
      if(!integer(total,0,Number.MAX_SAFE_INTEGER) || !['results','empty'].includes(value.status) || total<value.hits.length)return false;
      if(value.status==='results' && total===0)return false;
      if(value.status==='empty' && bootstrap.limit>0 && total!==0)return false;
    }
    if(value.status!=='results')return value.hits.length===0;
    return value.hits.length>0 && new Set(value.hits.map(hit=>hit && hit.route)).size===value.hits.length && value.hits.every(hit=>hit && route(hit.route) && scalarText(hit.title) && scalarText(hit.excerpt) && Array.from(hit.excerpt).length<=bootstrap.excerptLength && typeof hit.score==='number' && Number.isFinite(hit.score) && hit.score>=0);
  }
  function mount(bootstrap,document,initial=null,options={}){
    const binding=bootstrap && bootstrap.bindings;
    if(!binding || !['input','results','status','count'].every(key=>typeof binding[key]==='string' && binding[key]) || new Set(['input','results','status','count'].map(key=>binding[key])).size!==4 || !binding.messages || !['idle','empty','invalid','unavailable','results','preparing','searching'].every(key=>typeof binding.messages[key]==='string'))return null;
    const input=document.getElementById(binding.input),results=document.getElementById(binding.results),status=document.getElementById(binding.status),count=document.getElementById(binding.count);
    if(!input || input.tagName!=='INPUT' || !results || !['UL','OL'].includes(results.tagName) || !status || !count)return null;
    const nodes=[input,results,status,count],identified=Array.from(document.querySelectorAll('[id]'));
    if(nodes.some(node=>identified.filter(candidate=>candidate.id===node.id).length!==1) || nodes.some(node=>nodes.some(other=>other!==node && node.contains(other))))return null;
    const previousBinding=mountedInputs.get(input);if(previousBinding)previousBinding.dispose();
    if(typeof initial==='string')input.value=initial;
    const fallback=Array.from(results.childNodes),form=input.form,button=form && form.querySelector('button[type=submit],button:not([type])');
    const generation=String(bootstrap.digest)+':'+(++sequence),messages=binding.messages;
    let state=sessions.start(generation,bootstrap.maxQuery),worker=null,selected='',anchors=[],fallbackVisible=true;
    const component=host.PallayComponentActivity;
    let observe=()=>{},contentBindings=[];
    try{
      const activity=bootstrap.activity;
      if(component && activity && activity.declaration.kind==='search' && Array.isArray(activity.contents) && activity.contents.length<=10000){
        const bindings=activity.contents.map(value=>Object.freeze({route:value.route,content:value.content}));
        if(bindings.every(value=>route(value.route) && activity.declaration.contents.includes(value.content)) && new Set(bindings.map(value=>value.route)).size===bindings.length){
          contentBindings=Object.freeze(bindings);observe=component.create(activity.declaration,options);
        }
      }
    }catch(_){/* Invalid optional observation configuration leaves search usable. */}
    input.setAttribute('aria-controls',binding.results);status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    function render(){
      selected='';anchors=[];
      const result=state.outcome;
      const notice=state.phase==='unavailable'?'unavailable':result.status==='invalid'?'invalid':state.phase==='preparing'?'preparing':state.busy && state.query!==''?'searching':result.status;
      status.textContent=messages[notice].replaceAll('{limit}',String(state.maxQuery)).replaceAll('{count}',String(result.hits.length));
      count.textContent=result.status==='results'?String(result.hits.length):'';
      input.disabled=state.phase==='unavailable' || state.phase==='disposed';if(button)button.disabled=input.disabled;
      results.setAttribute('aria-busy',String(state.phase==='preparing' || state.busy));
      if(state.phase==='preparing' || notice==='searching' || notice==='idle' || notice==='unavailable'){if(!fallbackVisible)results.replaceChildren(...fallback);fallbackVisible=true;return;}
      fallbackVisible=false;results.replaceChildren();
      for(const hit of result.hits){
        const item=document.createElement('li'),heading=document.createElement('h2'),anchor=document.createElement('a'),excerpt=document.createElement('p');
        anchor.setAttribute('href',hit.route);anchor.textContent=hit.title;excerpt.textContent=hit.excerpt;
        anchor.addEventListener('click',()=>{
          if(state.outcome.status!=='results' || !anchors.includes(anchor) || !state.outcome.hits.some(value=>value.route===hit.route))return;
          const binding=contentBindings.find(value=>value.route===hit.route);
          if(binding)observe('activated',null,null,binding.content);
        });
        anchor.addEventListener('focus',()=>{selected=hit.route;});heading.append(anchor);item.append(heading,excerpt);results.append(item);anchors.push(anchor);
      }
    }
    function apply(event){
      const previous=state,acceptedEvent={generation,...event};state=sessions.advance(state,acceptedEvent);
      if(state.phase==='disposed')return;
      if(component){const value=component.searchCompletion(previous,acceptedEvent,state,bootstrap.limit);if(value)observe(value.outcome,value.displayedCount,value.totalCount);}
      if(state.phase!==previous.phase || state.outcome!==previous.outcome || state.revision!==previous.revision || state.busy!==previous.busy)render();
      if(state.phase==='unavailable'){if(worker)worker.terminate();return;}
      if(state.dispatch){
        try{worker.postMessage({schema:protocol,kind:'query',generation,digest:bootstrap.digest,revision:state.sentRevision,query:state.sentQuery});}
        catch(_){apply({kind:'failed'});}
      }
    }
    function refresh(){apply(scalarText(input.value)?{kind:'query',query:input.value}:{kind:'failed'});}
    function keydown(event){
      if(event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
      const operation={ArrowDown:'next',ArrowUp:'previous',Escape:'clear',Enter:'activate'}[event.key];
      if(!operation || (event.key==='Enter' && event.target!==input))return;
      const next=host.PallaySearchSelection(state.outcome,selected,operation);selected=next.selected;
      if(operation==='activate'){const anchor=anchors.find(a=>a.getAttribute('href')===next.navigate);if(anchor){event.preventDefault();anchor.click();}return;}
      if(operation==='clear'){event.preventDefault();input.focus();return;}
      const anchor=anchors.find(a=>a.getAttribute('href')===selected);if(anchor){event.preventDefault();anchor.focus();}
    }
    function submit(event){event.preventDefault();refresh();}
    function dispose(){state=sessions.advance(state,{kind:'dispose',generation});if(worker)worker.terminate();input.disabled=true;if(button)button.disabled=true;results.setAttribute('aria-busy','false');if(!fallbackVisible)results.replaceChildren(...fallback);fallbackVisible=true;status.textContent=messages.unavailable;input.removeEventListener('input',refresh);input.removeEventListener('keydown',keydown);results.removeEventListener('keydown',keydown);if(form)form.removeEventListener('submit',submit);host.removeEventListener('pagehide',onPageHide);}
    function onPageHide(event){if(!event.persisted)dispose();}
    input.addEventListener('input',refresh);input.addEventListener('keydown',keydown);results.addEventListener('keydown',keydown);if(form)form.addEventListener('submit',submit);host.addEventListener('pagehide',onPageHide);
    render();refresh();
    try{
      if(bootstrap.schema!=='pallay.search-bootstrap.v1' || bootstrap.protocol!==protocol || !/^sha256:[0-9a-f]{64}$/.test(bootstrap.digest) || !scalarText(bootstrap.normalization) || !integer(bootstrap.maxQuery,1,2000) || !integer(bootstrap.limit,0,10000) || !integer(bootstrap.excerptLength,0,10000) || !route(bootstrap.worker) || !route(bootstrap.plan))throw Error('Invalid bootstrap');
      const workerUrl=new URL(bootstrap.worker,host.location.href),planUrl=new URL(bootstrap.plan,host.location.href),own=new URL(host.location.href);
      if(!['https:','http:'].includes(own.protocol) || workerUrl.origin!==own.origin || planUrl.origin!==own.origin || workerUrl.pathname!==new URL('./search-worker.js',workerUrl).pathname || planUrl.pathname!==new URL('./search-plan.json',workerUrl).pathname)throw Error('Invalid search assets');
      if(state.phase==='unavailable')throw Error('Invalid session');
      worker=new host.Worker(workerUrl.href,{name:'Pallay documentation search'});
      worker.addEventListener('error',()=>apply({kind:'failed'}));worker.addEventListener('messageerror',()=>apply({kind:'failed'}));
      worker.addEventListener('message',event=>{
        if(state.phase==='disposed' || state.phase==='unavailable')return;
        const value=event.data;
        if(!value || value.schema!==protocol){apply({kind:'failed'});return;}
        if(value.generation!==generation)return;
        if(value.digest!==bootstrap.digest){apply({kind:'failed'});return;}
        if(value.kind==='ready'){apply({kind:'ready'});return;}
        if(value.kind==='failed'){apply({kind:'failed'});return;}
        if(value.kind!=='result' || !integer(value.revision,0,Number.MAX_SAFE_INTEGER) || !validOutcome(value.outcome,bootstrap)){apply({kind:'failed'});return;}
        apply({kind:'result',revision:value.revision,outcome:value.outcome});
      });
      worker.postMessage({schema:protocol,kind:'prepare',generation,digest:bootstrap.digest,normalization:bootstrap.normalization,plan:planUrl.href,maxQuery:bootstrap.maxQuery,limit:bootstrap.limit,excerptLength:bootstrap.excerptLength});
    }catch(_){apply({kind:'failed'});}
    const controller={getState:()=>state,getOutcome:()=>state.outcome,getSelection:()=>selected,refresh,dispose};mountedInputs.set(input,controller);return controller;
  }
  host.PallayStaticSearch={mount};
  if(host.document){
    const node=host.document.getElementById('pallay-search-bootstrap');
    if(node){try{const bootstrap=JSON.parse(node.textContent),initial=new URLSearchParams(host.location.search).get('q');mount(bootstrap,host.document,initial);}catch(_){/* Published browse links and fallback text remain intact. */}}
  }
})(globalThis);
