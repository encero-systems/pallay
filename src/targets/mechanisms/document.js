/* Pallay document target: delegated projection bindings, fragment transport and split-pane mechanics. */
(() => {
  'use strict';
  const plan = JSON.parse(document.getElementById('pallay-document-plan').textContent);
  if (plan.schema !== 'pallay.document-plan.v1') throw Error('Unsupported document plan');
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // Ownership is declared by the Incan plan; this target only resolves actual DOM roots.
  const protectedNodes=(plan.protectedBindings||[]).map(id=>{
    const matches=Array.from(document.querySelectorAll('[id]')).filter(node=>node.id===id);
    if(matches.length!==1)throw Error('Missing or duplicate protected component binding: '+id);
    return matches[0];
  });
  function guardMutation(root){
    if(root&&protectedNodes.some(node=>root===node||root.contains(node)||node.contains(root)))throw Error('Refusing overlapping component mutation');
  }
  function checkPane(spec,root){
    root.querySelectorAll('['+spec.attribute+']').forEach(guardMutation);
  }
  // Fail before mounting any mechanism, including implicit timestamp localization.
  if(protectedNodes.length){
    if(plan.graphs.length)throw Error('Graph mutation roots are not supported with protected components');
    document.querySelectorAll('time[data-unix]').forEach(guardMutation);
    for(const spec of plan.views){
      const root=document.querySelector(spec.selector);if(!root)continue;
      guardMutation(spec.target?root.querySelector(spec.target):root);
      if(spec.notice)guardMutation(document.querySelector(spec.notice));
      for(const pane of plan.panes.filter(p=>p.view===spec.id))checkPane(pane,root);
    }
    for(const spec of plan.commands)if(spec.output)guardMutation(document.querySelector(spec.output));
    for(const spec of plan.docks){const root=document.querySelector(spec.selector);if(root)guardMutation(root.querySelector(spec.toggle));}
  }
  function localize(root) {
    root.querySelectorAll('time[data-unix]').forEach(el => {
      guardMutation(el);
      const date = new Date(Number(el.dataset.unix) * 1000);
      if (!Number.isFinite(date.valueOf())) return;
      el.dateTime = date.toISOString(); el.title = date.toISOString();
      el.textContent = el.closest('.native-axis') ? date.toLocaleTimeString('en-US', {hour12:false,hour:'2-digit',minute:'2-digit'}) : date.toLocaleString('en-US',{hour12:false,month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
    });
  }
  function retain(root) {
    const active = document.activeElement;
    const attrs = active && root.contains(active) ? Array.from(active.attributes).filter(a => a.name.startsWith('data-')) : [];
    const caret = active?.selectionStart;
    const scrolls = Array.from(root.querySelectorAll('[class]')).filter(el => el.scrollTop || el.scrollLeft).map(el => ({classes:el.className,top:el.scrollTop,left:el.scrollLeft}));
    return () => {
      for (const saved of scrolls) {const el=Array.from(root.querySelectorAll('[class]')).find(el=>el.className===saved.classes);if(el){el.scrollTop=saved.top;el.scrollLeft=saved.left;}}
      if(attrs.length){const el=Array.from(root.querySelectorAll('button,input,select')).find(el=>attrs.every(a=>el.getAttribute(a.name)===a.value));el?.focus({preventScroll:true});if(el&&caret!=null&&typeof el.setSelectionRange==='function')try{el.setSelectionRange(caret,caret);}catch{}}
    };
  }
  function reduceView(before,binding,element){
    const next={...before};
    for(const edit of binding.edits){
      if(!own(before,edit.field))throw Error('Undeclared projection field: '+edit.field);
      const value=edit.source==='value'?element.value:edit.source==='attribute'?element.getAttribute(edit.value):edit.source==='state'?before[edit.value]:edit.value;
      if(value!==null)next[edit.field]=String(value);
    }
    for(const edit of binding.edits)if(edit.toggle&&before[edit.field]===next[edit.field]&&(!edit.toggleScope||before[edit.toggleScope]===next[edit.toggleScope]))next[edit.field]='';
    return next;
  }
  const mounted = new Map(), paneStates = new Map(), paneRoots = new WeakMap(), displayBeforeCollapse = new WeakMap();
  for (const spec of plan.views) {
    const root = document.querySelector(spec.selector); if (!root) continue;
    const hash = new URLSearchParams(location.hash.slice(1));
    const target=spec.target?root.querySelector(spec.target):root;if(!target)throw Error('Missing projection target: '+spec.id);
    const state = Object.fromEntries(spec.fields.map(f=>[f.name,f.hash&&hash.has(f.hash)?hash.get(f.hash):f.initial]));
    if(spec.storage)try{const saved=JSON.parse(sessionStorage.getItem(spec.storage)||'{}');for(const key of Object.keys(state))if(typeof saved[key]==='string')state[key]=saved[key];}catch{}
    let revision = 0, timer;
    const persist=()=>{if(spec.storage)try{sessionStorage.setItem(spec.storage,JSON.stringify(state));}catch{}};
    const installed = () => {localize(root);for(const pane of plan.panes.filter(p=>p.view===spec.id))mountPane(pane,root);document.dispatchEvent(new CustomEvent('pallay:fragment',{detail:{id:spec.id}}));};
    async function refresh(){
      const current=++revision, notice=spec.notice?document.querySelector(spec.notice):null;
      guardMutation(target);guardMutation(notice);
      persist();root.setAttribute('aria-busy','true');
      if(notice)notice.textContent='Refreshing engine records…';
      try{
        const params=new URLSearchParams(spec.parameters.map(key=>[key,state[key]]));
        const response=await fetch(spec.endpoint+'?'+params);if(!response.ok)throw Error('View unavailable ('+response.status+')');
        const html=await response.text();if(current!==revision)return;
        guardMutation(target);guardMutation(notice);const restore=retain(target);target.innerHTML=html;installed();restore();root.removeAttribute('aria-busy');
        if(notice){guardMutation(notice);notice.textContent='Engine records · refreshed '+new Date().toLocaleTimeString('en-US',{hour12:false});}
      }catch(error){if(current!==revision)return;root.removeAttribute('aria-busy');if(notice){guardMutation(notice);notice.textContent='Recorded snapshot · live refresh unavailable. '+error.message;}else{root.setAttribute('data-pallay-error',error.message);}}
    }
    for(const event of new Set(spec.gestures.map(g=>g.event)))(event==='keydown'?document:root).addEventListener(event,e=>{
      for(const binding of spec.gestures.filter(g=>g.event===event)){
        if(event==='keydown'&&(e.key!==binding.key||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target.closest('input,textarea,select,[contenteditable]')))continue;
        const el=event==='keydown'?root.querySelector(binding.selector):e.target.closest(binding.selector);if(!el||!root.contains(el)||el.disabled)continue;
        if(event==='keydown')e.preventDefault();
        const next=reduceView(state,binding,el);
        Object.assign(state,next);persist();
        if(binding.emit)document.dispatchEvent(new CustomEvent(binding.emit,{detail:{...state}}));
        if(binding.refresh){clearTimeout(timer);timer=setTimeout(refresh,binding.debounce);}
        break;
      }
    });
    if(spec.listen)document.addEventListener(spec.listen,event=>{for(const field of spec.fields)if(own(event.detail||{},field.name)&&typeof event.detail[field.name]==='string')state[field.name]=event.detail[field.name];refresh();});
    mounted.set(spec.id,{state,refresh});installed();refresh();if(spec.interval>0)setInterval(()=>{if(!document.hidden&&root.getAttribute('aria-busy')!=='true')refresh();},spec.interval);
  }
  function mountPane(spec,root){
    const stack=root.matches(spec.selector)?root:root.querySelector(spec.selector),handle=root.querySelector(spec.separator);
    if(!stack||!handle)return;if(handle.dataset.pallayMounted){paneStates.get(spec.view)?.render?.(false);return;}
    handle.dataset.pallayMounted='true';
    if(!paneStates.has(spec.view)){
      const initial={split:spec.initial,collapsed:''};
      if(spec.storage)try{const saved=JSON.parse(sessionStorage.getItem(spec.storage)||'{}');if(Number.isFinite(saved.split)&&saved.split>=20&&saved.split<=80)initial.split=saved.split;if([spec.first,spec.second,''].includes(saved.collapsed))initial.collapsed=saved.collapsed;}catch{}
      paneStates.set(spec.view,initial);
    }
    const state=paneStates.get(spec.view), selector='['+spec.attribute+']';
    function render(notify=true){
      checkPane(spec,root);
      const first=state.collapsed===spec.first?(spec.collapsedFirst+'px'):state.collapsed===spec.second?'minmax(100px,1fr)':`minmax(${spec.firstMin}px,${state.split}fr)`;
      const second=state.collapsed===spec.second?'42px':state.collapsed===spec.first?'minmax(150px,1fr)':`minmax(${spec.secondMin}px,${100-state.split}fr)`;
      stack.style.gridTemplateRows=spec.prefix+first+' 8px '+second;stack.dataset.collapsed=state.collapsed;
      for(const [selector,key] of [[spec.firstContent,spec.first],[spec.secondContent,spec.second]])if(selector)root.querySelectorAll(selector).forEach(el=>{
        if(state.collapsed===key){if(!displayBeforeCollapse.has(el))displayBeforeCollapse.set(el,el.style.display);el.style.display='none';}
        else if(displayBeforeCollapse.has(el)){el.style.display=displayBeforeCollapse.get(el);displayBeforeCollapse.delete(el);}
      });
      handle.setAttribute('aria-valuenow',String(Math.round(state.split)));
      if(spec.storage)try{sessionStorage.setItem(spec.storage,JSON.stringify({split:state.split,collapsed:state.collapsed}));}catch{}
      root.querySelectorAll(selector).forEach(el=>{const key=el.getAttribute(spec.attribute);el.textContent=(state.collapsed===key?'Expand ':'Collapse ')+key;el.setAttribute('aria-expanded',String(state.collapsed!==key));});
      // Collapsed tracks retain their heading; CSS clips their content to the track.
      if(notify)window.dispatchEvent(new Event('resize'));
    }
    state.render=render;
    if(!paneRoots.has(root))paneRoots.set(root,new Set());
    if(!paneRoots.get(root).has(spec.view)){paneRoots.get(root).add(spec.view);root.addEventListener('click',e=>{const el=e.target.closest(selector);if(!el)return;const key=el.getAttribute(spec.attribute);state.collapsed=state.collapsed===key?'':key;state.render();});}
    let dragging=false;
    handle.addEventListener('pointerdown',e=>{dragging=true;state.collapsed='';handle.setPointerCapture(e.pointerId);e.preventDefault();});
    handle.addEventListener('pointermove',e=>{if(!dragging)return;const r=stack.getBoundingClientRect();let top=r.top;if(spec.prefix)top=root.querySelector('.toolbar').getBoundingClientRect().bottom;state.split=Math.max(20,Math.min(80,100*(e.clientY-top)/(r.bottom-top)));render();});
    for(const type of ['pointerup','pointercancel'])handle.addEventListener(type,()=>dragging=false);
    handle.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();state.split=e.key==='Home'?spec.initial:Math.max(20,Math.min(80,state.split+(e.key==='ArrowUp'?-5:5)));state.collapsed='';render();});
    handle.addEventListener('dblclick',()=>{state.split=spec.initial;state.collapsed='';render();});render();
  }
  // Fragment replacement may introduce a new history heading; bind its collapse control too.
  document.addEventListener('pallay:fragment',()=>{for(const spec of plan.panes){const view=plan.views.find(v=>v.id===spec.view);const root=view&&document.querySelector(view.selector);if(!root)continue;mountPane(spec,root);}});
  // Incan declares component meaning and presentation; this mechanism binds only
  // matching named hosts, never all tables on a page or an interpolated selector.
  const filterBindings=[];
  document.querySelectorAll('[data-table-filter]').forEach(controls=>{
    const input=controls.querySelector('input[type="search"][data-filter-table]');
    if(!input||input.dataset.filterTable!==controls.dataset.tableFilter)throw Error('Invalid table filter control');
    const hosts=Array.from(document.querySelectorAll('[data-table]')).filter(host=>host.dataset.table===input.dataset.filterTable);
    if(hosts.length!==1)throw Error('Missing or duplicate table filter host');
    const tables=hosts[0].querySelectorAll('table');
    if(tables.length!==1)throw Error('A table filter requires one table');
    guardMutation(controls);guardMutation(hosts[0]);
    const rows=Array.from(tables[0].tBodies).flatMap(body=>Array.from(body.rows));
    const column=Number(controls.dataset.statusColumn);
    if(!Number.isInteger(column)||column<0||rows.some(row=>!row.cells[column]))throw Error('Invalid table filter status column');
    filterBindings.push({controls,input,host:hosts[0],rows,column});
  });
  if(new Set(filterBindings.map(binding=>binding.input.dataset.filterTable)).size!==filterBindings.length)throw Error('Duplicate table filter control');
  for(const {controls,input,host,rows,column} of filterBindings){
    let selected='';const counts=new Map();
    for(const row of rows){const status=row.cells[column].textContent.trim();counts.set(status,(counts.get(status)||0)+1);}
    const chips=document.createElement('div');chips.className=controls.dataset.chipsClass;chips.setAttribute('aria-label',controls.dataset.statusLabel);
    const choices=['',...Array.from(counts.keys()).filter(value=>value!=='').sort((left,right)=>left.localeCompare(right))];
    for(const value of choices){const button=document.createElement('button');button.type='button';button.className=controls.dataset.chipClass;button.dataset.tableStatus=value;button.textContent=(value||controls.dataset.allLabel)+' · '+(value===''?rows.length:counts.get(value));chips.append(button);}
    const empty=document.createElement('p');empty.className=controls.dataset.emptyClass;empty.textContent=controls.dataset.emptyText;empty.hidden=true;host.append(empty);controls.append(chips);
    const statuses=rows.map(row=>row.cells[column].textContent.trim());
    rows.forEach((row,index)=>{const badge=document.createElement('span');const category=statuses[index].split(/[\s(]/,1)[0].toLowerCase().replace(/[^a-z0-9]+/g,'-');badge.className=controls.dataset.statusClass+' '+controls.dataset.statusClass+'--'+category;badge.textContent=statuses[index];row.cells[column].replaceChildren(badge);});
    function apply(){const query=input.value.trim().toLowerCase();let visible=0;rows.forEach((row,index)=>{row.hidden=selected!==''?statuses[index]!==selected:query!==''&&!row.textContent.toLowerCase().includes(query);if(!row.hidden)visible++;});empty.hidden=visible!==0;chips.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tableStatus===selected)));}
    input.addEventListener('input',()=>{selected='';apply();});
    input.addEventListener('keydown',event=>{if(event.key==='Escape'){input.value='';selected='';apply();}});
    chips.addEventListener('click',event=>{const button=event.target.closest('button[data-table-status]');if(!button||!chips.contains(button))return;selected=button.dataset.tableStatus;input.value=selected;apply();});apply();
  }
  // Each declared row retains a real button and a native details element. With
  // scripting absent the summaries remain usable in their authored location.
  document.querySelectorAll('[data-disclosure-table]').forEach(host=>{
    guardMutation(host);
    const bindings=Array.from(host.querySelectorAll('button[data-disclosure-target]')).map(button=>{
      const targets=Array.from(document.querySelectorAll('[id]')).filter(node=>node.id===button.dataset.disclosureTarget);
      const row=button.closest('tr');
      if(targets.length!==1||targets[0].tagName!=='DETAILS'||!row||!host.contains(row))throw Error('Invalid table disclosure target');
      guardMutation(targets[0]);return {button,row,target:targets[0]};
    });
    if(new Set(bindings.map(binding=>binding.target)).size!==bindings.length)throw Error('Duplicate table disclosure target');
    function select(current,hash=true){for(const item of bindings){const open=item===current;item.target.open=open;item.detailRow.hidden=!open;item.button.setAttribute('aria-expanded',String(open));}if(hash&&current)history.replaceState(null,'','#'+current.target.id);}
    for(const item of bindings){const detailRow=document.createElement('tr');detailRow.className=host.dataset.detailClass||'table-disclosure-detail';const cell=document.createElement('td');cell.colSpan=item.row.cells.length;detailRow.append(cell);cell.append(item.target);item.row.after(detailRow);item.detailRow=detailRow;detailRow.hidden=!item.target.open;item.button.setAttribute('aria-expanded',String(item.target.open));}
    for(const item of bindings){
      const open=()=>{
        const viewport={left:window.scrollX,top:window.scrollY};select(item);
        if(host.dataset.disclosurePreserveViewport==='true')requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo(viewport)));
      };
      item.button.addEventListener('click',event=>{event.stopPropagation();open();});
      item.button.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}});
      item.row.addEventListener('click',event=>{if(!event.target.closest('a,button,input,summary'))open();});
      item.target.addEventListener('toggle',()=>{item.detailRow.hidden=!item.target.open;item.button.setAttribute('aria-expanded',String(item.target.open));if(item.target.open)select(item);});
    }
    host.setAttribute('data-disclosure-enhanced','');
    let fragment='';try{fragment=decodeURIComponent(location.hash.slice(1));}catch{}
    const targeted=bindings.find(item=>item.target.id===fragment);
    const initial=targeted||bindings.find(item=>item.target.open);
    select(initial,false);
    if(targeted&&host.dataset.disclosureFragmentScroll==='smooth')requestAnimationFrame(()=>targeted.target.scrollIntoView({behavior:'smooth',block:'start'}));
  });
  document.addEventListener('click',async e=>{
    const spec=plan.commands.find(c=>e.target.closest(c.selector));if(!spec)return;
    const button=e.target.closest(spec.selector);if(button.disabled)return;e.preventDefault();
    const form=button.closest('form')||document;
    const params=new URLSearchParams();
    for(const input of spec.inputs){
      let value=input.value;
      if(input.source==='attribute')value=button.getAttribute(input.value)||'';
      if(input.source==='view'){const [id,key]=input.value.split('.');value=mounted.get(id)?.state[key]||'';}
      if(input.source==='form')value=Array.from(form.querySelectorAll('[name]')).find(el=>el.name===input.value)?.value||'';
      if(input.source==='json-form'){const values={};form.querySelectorAll('[data-parameter]').forEach(el=>{if(el.value!=='')values[el.getAttribute('data-parameter')]=el.value;});value=JSON.stringify(values);}
      params.set(input.name,value);
    }
    const output=spec.output?document.querySelector(spec.output):null;
    guardMutation(output);
    button.disabled=true;if(output){output.hidden=false;output.textContent='Working…';}
    try{const response=await fetch(spec.endpoint+'?'+params,{method:'POST'});if(!response.ok)throw Error('Command unavailable ('+response.status+')');const result=await response.json();guardMutation(output);if(output)output.textContent=result.output||(result.ok?'Completed':'Failed');if(result.ok){if(spec.completedEvent)document.dispatchEvent(new CustomEvent(spec.completedEvent,{detail:{arguments:Object.fromEntries(params)}}));if(spec.reload)location.reload();}}
    catch(error){if(output){guardMutation(output);output.textContent=error.message;}else button.setAttribute('title',error.message);}
    finally{button.disabled=false;}
  });
  for(const spec of plan.docks){
    const root=document.querySelector(spec.selector),handle=root?.querySelector(spec.handle),toggle=root?.querySelector(spec.toggle);if(!handle||!toggle)continue;
    let width=spec.initial,dragging=false;if(spec.storage)try{const saved=Number(sessionStorage.getItem(spec.storage));if(saved>=290&&saved<=root.clientWidth*.75)width=saved;}catch{}
    const render=()=>{guardMutation(toggle);root.style.gridTemplateColumns=`minmax(0,1fr) ${width}px`;toggle.textContent=width>spec.initial?'Narrow dock':'Expand dock';handle.setAttribute('aria-valuenow',String(Math.round(width)));if(spec.storage)try{sessionStorage.setItem(spec.storage,String(width));}catch{}window.dispatchEvent(new Event('resize'));};
    if(width!==spec.initial&&root.clientWidth>650)render();
    toggle.addEventListener('click',()=>{width=width>spec.initial?spec.initial:Math.max(spec.initial,root.clientWidth*.55);render();});
    handle.addEventListener('pointerdown',e=>{dragging=true;handle.setPointerCapture(e.pointerId);e.preventDefault();});
    handle.addEventListener('pointermove',e=>{if(!dragging)return;const r=root.getBoundingClientRect();width=Math.max(290,Math.min(r.width*.75,r.right-e.clientX));render();});
    for(const type of ['pointerup','pointercancel'])handle.addEventListener(type,()=>dragging=false);
    handle.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();width=e.key==='Home'?spec.initial:Math.max(290,Math.min(root.clientWidth*.75,width+(e.key==='ArrowLeft'?40:-40)));render();});
  }
  const inspectors = new Map();
  function mountInspector(spec) {
    const root=document.querySelector(spec.selector);if(!root)return;
    const previous=inspectors.get(spec.id);
    if(previous?.root===root){previous.render();return previous;}
    const rows=()=>Array.from(root.querySelectorAll(spec.rows)),panels=()=>Array.from(root.querySelectorAll(spec.panels));
    const valid=key=>panels().some(panel=>panel.getAttribute(spec.panelAttribute)===key);
    if(!panels().length)return;
    const fallback=()=>valid(spec.initial)?spec.initial:valid('')?'':panels()[0].getAttribute(spec.panelAttribute);
    const fromHash=()=>{const value=spec.hash?new URLSearchParams(location.hash.slice(1)).get(spec.hash):null;return value!==null&&valid(value)?value:fallback();};
    let selected=fromHash(),hovered='',focused='';
    function render(){
      if(!valid(selected))selected=fallback();
      const preview=hovered||focused,key=preview&&valid(preview)?preview:selected;
      panels().forEach(panel=>panel.hidden=panel.getAttribute(spec.panelAttribute)!==key);
      rows().forEach(row=>{
        const value=row.getAttribute(spec.keyAttribute),pinned=value===selected;
        row.classList.toggle(spec.selectedClass,pinned);row.classList.toggle(spec.previewClass,value===key&&value!==selected);
        if(pinned)row.setAttribute('aria-current','true');else row.removeAttribute('aria-current');
        row.querySelectorAll('button[aria-controls]').forEach(button=>button.setAttribute('aria-pressed',String(pinned)));
      });
      root.setAttribute('data-pallay-inspection',key);root.setAttribute('data-pallay-pinned',selected);
    }
    function writeHash(){
      if(!spec.hash)return;
      const params=new URLSearchParams(location.hash.includes('=')?location.hash.slice(1):'');
      if(selected)params.set(spec.hash,selected);else params.delete(spec.hash);
      history.replaceState(null,'',params.size?'#'+params:location.pathname+location.search);
    }
    const rowOf=target=>{const row=target?.closest?.(spec.rows);return row&&root.contains(row)?row:null;};
    function clear(){selected=fallback();hovered='';focused='';writeHash();render();panels().find(panel=>!panel.hidden)?.focus({preventScroll:true});}
    root.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button>0)return;
      if(spec.clearSelector&&event.target.closest(spec.clearSelector)){event.preventDefault();clear();return;}
      const row=rowOf(event.target);if(!row)return;
      // Nested navigation and form controls keep their native behavior. The
      // authored inspector button and otherwise empty row area select the row.
      if(event.target.closest('a[href],input,select,textarea,summary,[contenteditable=true]'))return;
      const button=event.target.closest('button');if(button&&!button.hasAttribute('aria-controls'))return;
      if(window.getSelection?.()?.toString())return;
      event.preventDefault();selected=row.getAttribute(spec.keyAttribute);hovered='';focused='';writeHash();render();row.querySelectorAll('button[aria-controls]')[0]?.focus({preventScroll:true});
    });
    if(spec.previewHover){
      root.addEventListener('pointerover',event=>{if(event.pointerType==='touch')return;const row=rowOf(event.target);if(!row||row.contains(event.relatedTarget))return;hovered=row.getAttribute(spec.keyAttribute);render();});
      root.addEventListener('pointerout',event=>{const row=rowOf(event.target);if(!row||row.contains(event.relatedTarget))return;hovered='';render();});
    }
    if(spec.previewFocus){
      root.addEventListener('focusin',event=>{const row=rowOf(event.target);if(row)focused=row.getAttribute(spec.keyAttribute);else if(!event.target.closest(spec.panels))focused='';render();});
      root.addEventListener('focusout',event=>{if(!root.contains(event.relatedTarget)){focused='';render();}});
    }
    root.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.isComposing){event.preventDefault();clear();}});
    window.addEventListener('hashchange',()=>{selected=fromHash();hovered='';focused='';render();});
    const mounted={root,render};inspectors.set(spec.id,mounted);render();return mounted;
  }
  const mountInspectors=()=>{for(const spec of plan.inspectors||[])mountInspector(spec);};
  document.addEventListener('pallay:fragment',mountInspectors);
  mountInspectors();localize(document);
  window.PallayDocument={plan,views:mounted,localize,reduceView,mountInspector,
    observeActivity:options=>window.PallayComponentActivity?.mountDocument(plan,document,options) ?? null};
})();
