/* Generated-target counterpart of markdown.search_session; no ranking implementation. */
(function(host){
  'use strict';
  const outcome=status=>({status,hits:[]});
  const scalarText=value=>typeof value==='string' && !/[\uD800-\uDFFF]/u.test(value);
  function start(generation,maxQuery=200){
    const valid=scalarText(generation) && generation!=='' && Number.isSafeInteger(maxQuery) && maxQuery>=1 && maxQuery<=2000;
    return {generation,maxQuery,phase:valid?'preparing':'unavailable',outcome:outcome(valid?'idle':'unavailable'),query:'',revision:0,sentRevision:-1,sentQuery:'',busy:false,pending:false,dispatch:false};
  }
  function advance(state,event){
    const next={...state,dispatch:false};
    if(state.phase==='disposed' || event.generation!==state.generation)return next;
    if(event.kind==='dispose'){next.phase='disposed';next.busy=false;next.pending=false;return next;}
    if(state.phase==='unavailable')return next;
    if(event.kind==='failed'){next.phase='unavailable';next.busy=false;next.pending=false;next.outcome=outcome('unavailable');return next;}
    if(event.kind==='query'){
      next.query=event.query;next.revision++;next.outcome=outcome('idle');next.pending=event.query!=='';
      if(Array.from(event.query).length>state.maxQuery){next.pending=false;next.outcome=outcome('invalid');}
    }else if(event.kind==='ready'){
      if(state.phase!=='preparing')return next;
      next.phase='ready';
    }else if(event.kind==='result'){
      if(state.phase!=='ready' || !state.busy || event.revision!==state.sentRevision)return next;
      next.busy=false;
      if(event.revision===state.revision){
        next.outcome=event.outcome;
      }
    }
    if(next.phase==='ready' && !next.busy && next.pending){next.dispatch=true;next.busy=true;next.pending=false;next.sentRevision=next.revision;next.sentQuery=next.query;}
    return next;
  }
  host.PallaySearchSession={start,advance};
})(globalThis);
