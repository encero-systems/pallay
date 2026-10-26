/* Target counterpart of weave.component_activity and markdown.search_activity. */
(function(host){
  'use strict';
  const runtimeVersion='pallay.component-observation.v1';
  function serialize(record){
    const fields=['schema','site','route','publication','component','kind','stage','outcome','displayedCount','totalCount','content'];
    if(!record || typeof record!=='object' || Array.isArray(record) || Reflect.ownKeys(record).length!==fields.length || fields.some(key=>!Object.hasOwn(record,key)))throw TypeError('Invalid component observation shape');
    const output={};
    for(const key of fields){
      const value=record[key];
      if(key==='displayedCount' || key==='totalCount'){
        if(value!==null && !Number.isSafeInteger(value))throw TypeError('Invalid component observation count');
      }else if(key==='content'){
        if(value!==null && typeof value!=='string')throw TypeError('Invalid component observation content');
      }else if(typeof value!=='string')throw TypeError('Invalid component observation string');
      if(typeof value==='string' && /[\uD800-\uDFFF]/u.test(value))throw TypeError('Invalid Unicode component observation string');
      output[key]=value;
    }
    return JSON.stringify(output).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
  }
  const existing=host.PallayComponentActivity;
  if(existing?.runtimeVersion===runtimeVersion){
    if(typeof existing.serialize!=='function')host.PallayComponentActivity=Object.freeze({...existing,serialize});
    return;
  }
  const identity=value=>typeof value==='string' && /^[A-Za-z0-9_.-]{1,128}$/.test(value);
  const integer=value=>Number.isSafeInteger(value) && value>=0 && value<=1000000;
  function summary(kind,outcome,displayedCount=null,totalCount=null,content=null,contents=[]){
    if(!['document','search','catalog'].includes(kind))return null;
    let stage='applied';
    if(outcome==='presented' || outcome==='activated'){
      if(displayedCount!==null || totalCount!==null || !contents.includes(content))return null;
      if(outcome==='presented' && kind!=='document')return null;
      stage=outcome==='presented'?'presented':'intent';
    }else{
      if(kind==='document' || content!==null)return null;
      if(outcome==='invalid' || outcome==='unavailable'){
        if(displayedCount!==null || totalCount!==null)return null;
        stage='rejected';
      }else if(outcome==='results' || outcome==='empty'){
        if(!integer(displayedCount) || (outcome==='empty' && displayedCount!==0))return null;
        if(totalCount!==null && (!integer(totalCount) || totalCount<displayedCount || (outcome==='empty' && totalCount!==0 && kind==='catalog') || (outcome==='results' && totalCount===0)))return null;
        if(kind==='catalog' && totalCount===null)return null;
      }else return null;
    }
    return Object.freeze({stage,outcome,displayedCount,totalCount,content});
  }
  function create(declaration,options){
    const noop=()=>{};
    try{
      const config=options?.activity;
      if(!config || config.enabled!==true)return noop;
      const observe=config.observe,input=config.context;
      if(typeof observe!=='function' || !input)return noop;
      const context=Object.freeze({site:input.site,route:input.route,publication:input.publication});
      if(!identity(context.site) || typeof context.route!=='string' || !context.route.startsWith('/') || context.route.startsWith('//') || [...context.route].length>2048 || /[?#\\ \t\r\n]/.test(context.route) || typeof context.publication!=='string' || !/^sha256:[0-9a-f]{64}$/.test(context.publication))return noop;
      const component=declaration.component,kind=declaration.kind,inputContents=declaration.contents;
      if(!identity(component) || !['document','search','catalog'].includes(kind) || !Array.isArray(inputContents) || inputContents.length>10000)return noop;
      const contents=Object.freeze(Array.from(inputContents));
      if(contents.some(value=>!identity(value)) || new Set(contents).size!==contents.length)return noop;
      return (outcome,displayedCount=null,totalCount=null,content=null)=>{
        const value=summary(kind,outcome,displayedCount,totalCount,content,contents);
        if(!value)return;
        const observation=Object.freeze({schema:'pallay.component-observation.v1',...context,component,kind,...value});
        Promise.resolve().then(()=>observe(observation)).catch(()=>{});
      };
    }catch(_){return noop;}
  }
  function searchCompletion(previous,event,next,resultLimit){
    if(!Number.isSafeInteger(resultLimit) || resultLimit<0 || resultLimit>10000)return null;
    if(event.generation!==previous.generation || previous.phase==='disposed' || previous.phase==='unavailable')return null;
    let accepted=false;
    if(event.kind==='result')accepted=previous.phase==='ready' && previous.busy && event.revision===previous.sentRevision && event.revision===previous.revision;
    else if(event.kind==='failed')accepted=next.phase==='unavailable';
    else if(event.kind==='query')accepted=next.outcome.status==='invalid';
    if(!accepted)return null;
    const outcome=next.outcome;
    if(outcome.status==='results')return summary('search','results',outcome.hits.length,outcome.total??null);
    if(outcome.status==='empty'){
      if(resultLimit>0 && outcome.total!=null && outcome.total!==0)return null;
      return summary('search','empty',0,outcome.total??null);
    }
    if(outcome.status==='invalid' || outcome.status==='unavailable')return summary('search',outcome.status);
    return null;
  }
  const mountedDocuments=new WeakMap();
  function mountDocument(plan,document,options={}){
    const empty={dispose(){}};
    mountedDocuments.get(document)?.dispose();
    mountedDocuments.delete(document);
    try{
      const config=options.activity;
      if(!config || config.enabled!==true)return empty;
      const input=config.context,observe=config.observe;
      if(!input || typeof observe!=='function')return empty;
      const snapshot={activity:{enabled:true,context:{site:input.site,route:input.route,publication:input.publication},observe}};
      const declarations=plan.activities;
      if(!Array.isArray(declarations) || declarations.length>10000)return empty;
      const ids=new Set(),nodes=Array.from(document.querySelectorAll('[id]'));
      const bindings=declarations.map(value=>{
        const declaration=value.declaration;
        if(!declaration || declaration.kind!=='document' || ids.has(declaration.component))throw Error('Invalid document activity');
        ids.add(declaration.component);
        const present=value.presented,activate=value.activations;
        if(!Array.isArray(present) || !Array.isArray(activate) || present.length+activate.length>10000)throw Error('Invalid document activity bindings');
        const resolve=(entries,click)=>{
          const seen=new Set();
          return entries.map(binding=>{
            const {node,content}=binding;
            if(!identity(node) || seen.has(node) || !declaration.contents.includes(content))throw Error('Invalid document activity binding');
            seen.add(node);const found=nodes.filter(element=>element.id===node);
            if(found.length!==1 || (click && !['A','BUTTON'].includes(found[0].tagName)))throw Error('Missing document activity control');
            return Object.freeze({element:found[0],content});
          });
        };
        return {emit:create(declaration,snapshot),present:resolve(present,false),activate:resolve(activate,true)};
      });
      const listeners=[];
      for(const binding of bindings){
        for(const item of binding.present)binding.emit('presented',null,null,item.content);
        for(const item of binding.activate){
          const handler=()=>{if(document.contains(item.element) && !item.element.disabled)binding.emit('activated',null,null,item.content);};
          item.element.addEventListener('click',handler);listeners.push([item.element,handler]);
        }
      }
      const controller={dispose(){for(const [element,handler] of listeners)element.removeEventListener('click',handler);}};
      mountedDocuments.set(document,controller);return controller;
    }catch(_){return empty;}
  }
  host.PallayComponentActivity=Object.freeze({runtimeVersion,create,summary,searchCompletion,mountDocument,serialize});
})(globalThis);
