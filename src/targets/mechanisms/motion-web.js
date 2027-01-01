// motion/1 host. The module is shared. Each distinct score owns its memory.
function valid(ok) {
  if (!ok) throw new RangeError("Invalid Pallay Motion program")
}
const integer = (x,lo,hi) => Number.isSafeInteger(x) && x>=lo && x<=hi

// Synchronous samples return detached values. Identical scenes on the same
// module may reuse one scratch buffer even when their clocks disagree.
const libraries=new WeakMap()
function acquire(module,program){
  if(!libraries.has(module))libraries.set(module,new Map())
  const entries=libraries.get(module)
  const key=[program.version,program.duration,program.step,program.loop,...program.spans.map(row=>row.join(','))].join(';')
  if(!entries.has(key))entries.set(key,{sample:compile(module,program),owners:0})
  const entry=entries.get(key)
  entry.owners++
  return {sample:entry.sample,release(){if(--entry.owners===0)entries.delete(key)}}
}

// At the seam the next sample is the start of the loop, including held channels.
export function phaseAt(scene,tick){
  return scene.loop>=0&&tick===scene.duration?scene.loop:tick
}

export function mount(root,module,program,gesture=null,drawing=null,alternate=null){
  const {step,duration,loop}=program
  const end=step*duration,rest=(loop<0?duration:loop)*step
  const tapEnd=gesture?gesture.step*gesture.duration:0
  const render=drawing?fieldPainter(root,module,drawing):null
  const owned=[]
  function sampler(spec){
    const instance=acquire(module,spec)
    owned.push(instance)
    return instance.sample
  }
  let scene,tap,alternative
  try{
    scene=sampler(program)
    tap=gesture&&sampler(gesture)
    alternative=alternate&&sampler(alternate)
    if(alternate)valid(alternate.step===step&&alternate.loop===loop&&alternate.duration===duration)
    const keys=[...Object.keys(scene(0)),...(tap?Object.keys(tap(0)).map(k=>'input-'+k):[])]
    valid(keys.length===new Set(keys).size&&keys.every(k=>/^[A-Za-z][A-Za-z0-9_-]*$/.test(k)))
  }catch(error){owned.forEach(s=>s.release());throw error}
  const controls=Array.from(root.querySelectorAll('[data-command]'))
  const slider=root.querySelector('[data-seek]')
  const surface=root.querySelector('[data-surface]')
  const notice=root.querySelector('[data-notice]')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const events=new AbortController()
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal})
  let id=0,previous=null,time=0,age=tapEnd,visible=false,paused=false,dead=false
  let pointer=[0,0,0],variant=false,take=null,recording=false,playing=false,elapsed=0,next=0
  const last=new Map()
  function paint(sample,at,clock,prefix){
    const t=at/clock.step, tick=Math.floor(t), mix=t-tick
    const a=sample(phaseAt(clock,tick)),b=mix?sample(phaseAt(clock,tick+1)):a
    for(const key in a){
      const v=a[key]+(b[key]-a[key])*mix
      const name=prefix+key
      if(last.get(name)!==v)root.style.setProperty('--pmv-'+name,String(v))
      last.set(name,v)
    }
    return {a,b,tick,mix}
  }
  function draw(){
    const frame=paint(variant?alternative:scene,time,program,'')
    const reaction=tap&&paint(tap,age,gesture,'input-')
    if(render){
      const values=(sample,tick,r)=>{
        const v={...sample,tick:phaseAt(program,tick),pointerX:pointer[0],pointerY:pointer[1],proximity:pointer[2]}
        if(r)for(const k in r)v['input-'+k]=r[k]
        return v
      }
      render(values(frame.a,frame.tick,reaction?.a),values(frame.b,frame.tick+1,reaction?.b),frame.mix)
    }
    if(slider)slider.value=time
    for(const c of controls){
      const cmd=c.dataset.command
      let label
      if(cmd==='toggle')label=paused||!active()?'Play':'Pause'
      if(cmd==='record')label=recording?'Stop':'Record'
      if(cmd==='variant'&&c.getAttribute('aria-pressed')!==String(variant))c.setAttribute('aria-pressed',String(variant))
      if(cmd==='load')c.disabled=reduce.matches||recording
      if(cmd==='playback'||cmd==='save')c.disabled=reduce.matches||!take||recording
      if(label&&label!==c.textContent)c.textContent=label
    }
    if(notice){
      const msg=recording?'Recording':playing?'Replaying':take?'Take ready':''
      if(notice.textContent!==msg)notice.textContent=msg
    }
  }
  const active=()=>recording||playing||time<end||loop>=0||age<tapEnd
  function update(){
    if(id)cancelAnimationFrame(id)
    id=0
    previous=null
    if(!dead&&!paused&&!reduce.matches&&visible&&!document.hidden&&active())id=requestAnimationFrame(tick)
  }
  function advance(dt){
    time=scene.advance(time,dt,end,rest)
    age=scene.advance(age,dt,tapEnd,tapEnd)
  }
  function apply(kind,value){
    if(kind==='seek'){time=Math.min(end,Math.max(0,value));age=tapEnd;pointer=[0,0,0]}
    else if(kind==='pointer')pointer=value
    else if(kind==='pulse'&&tap){time=Math.max(time,rest);age=0}
    else if(kind==='variant'&&alternative)variant=!variant
    else if(kind==='restart'){time=0;age=tapEnd;pointer=[0,0,0]}
    else throw new RangeError('Unknown command')
  }
  function replayTo(until){
    const stop=Math.min(until,take.duration)
    while(next<take.inputs.length&&take.inputs[next][0]<=stop){
      const [at,kind,value]=take.inputs[next++]
      advance(at-elapsed)
      elapsed=at
      apply(kind,value)
    }
    advance(stop-elapsed)
    elapsed=stop
    if(elapsed>=take.duration){playing=false;paused=true}
  }
  function tick(stamp){
    id=0
    stamp=Math.round(stamp)
    const dt=previous===null?0:Math.max(0,stamp-previous)
    previous=stamp
    if(playing)replayTo(elapsed+dt)
    else if(recording){
      const step=Math.min(60000-elapsed,dt)
      elapsed+=step
      take.duration=elapsed
      advance(step)
      if(elapsed>=60000)recording=false
    }else advance(dt)
    draw()
    if(active()&&!paused)id=requestAnimationFrame(tick)
  }
  function load(data){
    valid(!dead&&!recording&&render&&data?.version===1&&data.asset===root.dataset.pmAsset&&data.revision===root.dataset.revision)
    valid(integer(data.duration,0,60000)&&typeof data.variant==='boolean'&&(!data.variant||alternative))
    valid(Array.isArray(data.inputs)&&data.inputs.length<=4096)
    let previousAt=0
    for(const row of data.inputs){
      valid(Array.isArray(row)&&row.length===3)
      const [at,kind,v]=row
      valid(integer(at,previousAt,data.duration))
      previousAt=at
      if(kind==='pointer')valid(Array.isArray(v)&&v.length===3&&v.every(n=>integer(n,-1000,1000))&&v[2]>=0)
      else if(kind==='seek')valid(integer(v,0,end))
      else valid((kind==='restart'||kind==='variant'&&alternative||kind==='pulse'&&tap)&&v==null)
    }
    take=structuredClone(data)
    command('frame',0)
    draw()
  }
  function command(kind,value){
    if(dead||reduce.matches)return
    if(kind==='pointer'){
      valid(Array.isArray(value)&&value.length===3&&value.every(v=>integer(v,-1000,1000)))
      if(playing||paused)return
      value=value.slice()
    }
    if(kind==='seek'||kind==='frame'){valid(Number.isFinite(value));value=Math.round(value)}
    if(kind==='seek')value=Math.min(end,Math.max(0,value))
    if(kind==='load'&&render&&!recording){
      const input=document.createElement('input')
      input.type='file';input.accept='.comic'
      input.onchange=async()=>{
        try{
          const file=input.files[0]
          valid(file.size<524288)
          load(decodeTake(await file.text()))
          command('playback')
        }catch{if(notice)notice.textContent='Incompatible take'}
      }
      input.click()
      return
    }
    if(kind==='record'&&render){
      if(recording)recording=false
      else{
        recording=true;playing=false;elapsed=0;time=rest;age=tapEnd;paused=false;pointer=[0,0,0]
        take={version:1,asset:root.dataset.pmAsset,revision:root.dataset.revision,variant,duration:0,inputs:[]}
      }
    }else if((kind==='playback'||kind==='frame')&&take&&!recording){
      elapsed=0;next=0;time=rest;age=tapEnd;pointer=[0,0,0];variant=take.variant
      playing=true;paused=kind==='frame'
      replayTo(paused?Math.max(0,value):0)
    }else if(kind==='save'&&take&&!recording){
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([encodeTake(take)],{type:'text/plain;charset=utf-8'}))
      link.download='motion-take.comic'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),1000)
      return
    }else if(kind==='toggle'&&active())paused=!paused
    else{
      if(kind==='toggle')kind='restart'
      if(recording&&take.inputs.length>=4096)recording=false
      if(recording)take.inputs.push([elapsed,kind,value??null])
      apply(kind,value)
      if(kind!=='pointer'){
        playing=false
        if(kind!=='variant')paused=kind==='seek'&&!recording
      }
    }
    if(kind==='pointer'){
      if(!id)draw()
      return
    }
    draw();update()
  }
  function preference(){
    recording=false;playing=false;pointer=[0,0,0]
    time=reduce.matches?rest:0
    age=tapEnd;paused=reduce.matches
    for(const c of controls)c.disabled=paused
    if(slider)slider.disabled=paused
    draw();update()
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting
    update()
  })
  for(const control of controls)listen(control,'click',()=>command(control.dataset.command))
  bindReplays(root,listen,command)
  if(slider){
    slider.max=end
    listen(slider,'input',()=>command('seek',slider.valueAsNumber))
  }
  if(surface&&render){
    const zone=root.querySelector('[data-part="'+surface.dataset.surface+'"]')
    valid(zone)
    const position=e=>{
      const r=zone.getBoundingClientRect()
      const x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1
      const norm=v=>Math.round(Math.max(-1,Math.min(1,v))*1000)
      return [norm(x),norm(y),norm(Math.max(0,1-Math.hypot(x,y)))]
    }
    listen(surface,'pointermove',e=>command('pointer',position(e)))
    listen(surface,'pointerleave',()=>command('pointer',[0,0,0]))
    listen(surface,'click',e=>{if(position(e)[2]>0)command('pulse')})
  }
  listen(document,'visibilitychange',update)
  listen(reduce,'change',preference)
  try{preference()}catch(error){events.abort();owned.forEach(s=>s.release());throw error}
  observer.observe(root)
  root.setAttribute('data-playing-ready','')
  return {
    command,
    load,
    take:()=>take?structuredClone(take):null,
    status:()=>({time,running:!!id,paused,recording,playing,variant}),
    destroy(){
      if(dead)return
      dead=true
      owned.forEach(s=>s.release())
      update();events.abort();observer.disconnect()
      root.removeAttribute('data-playing-ready')
      for(const key of last.keys())root.style.removeProperty('--pmv-'+key)
    }
  }
}
