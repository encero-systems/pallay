// Static target for discrete Incan inputs, sampled SVG tracks and timed effects.
// The host only selects a compiled state and displays its bindings.
(() => {
  "use strict";
  const {states,frames,effects,playback} = window.motionData;
  const root = document.querySelector("[data-fps]");
  const all = selector => [...root.querySelectorAll(selector)];
  const el = selector => root.querySelector(selector);
  const fields = all("[data-input]");
  const timeline = el("[data-time]");
  const play = el("[data-play]");
  const sound = el("[data-sound]");
  const fps = Number(root.dataset.fps);
  let frame = +timeline.value, state, playing=false, animation=0, origin=0;
  let context=null, enabled=false;
  const active = new Set();
  // A prediction gates the reveal. It never writes to the selected simulation.
  const predict=el("[data-predict]"), answers=el("[data-answers]"), result=el("[data-result]");
  const spoilers=all("[data-spoiler]");
  const notes=fields.map(f=>f.getAttribute("aria-describedby"));
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let predicting=false, choice=null, lastPhase="";
  function limit(){
    return predicting && choice===null ? playback.hold : frames.length-1;
  }
  function updatePrompt(){
    const locked=predicting && choice===null;
    const asking=locked && frame===playback.hold;
    let phase="explore";
    if(predicting){
      if(locked)phase=asking?"ask":"wait";
      else if(frame<=playback.hold)phase="rewound";
      else phase=frame<playback.brake?"decision":"result";
    }
    if(phase===lastPhase)return;
    lastPhase=phase;
    const hidden=phase!=="explore" && phase!=="result";
    for(const node of spoilers)node.hidden=hidden;
    fields.forEach((f,i)=>{
      if(hidden)f.removeAttribute("aria-describedby");
      else if(notes[i])f.setAttribute("aria-describedby",notes[i]);
    });
    predict.setAttribute("aria-pressed",String(predicting));
    predict.textContent=predicting?"Exit prediction":"Predict";
    timeline.max=limit();
    const wasPlayingControl=document.activeElement===play || document.activeElement===el("[data-skip]");
    play.disabled=asking;
    el("[data-forecast]").hidden=!locked;
    el("[data-skip]").hidden=asking;
    el("[data-watching]").hidden=asking;
    el("[data-options]").hidden=!asking;
    el("[data-return]").hidden=phase!=="result" && phase!=="decision";
    el("[data-retry]").hidden=phase!=="result";
    if(phase==="decision"){
      delete result.dataset.match;
      result.textContent=state.verdict+".";
    }
    if(asking && playing && wasPlayingControl){
      answers.firstElementChild.focus({preventScroll:true});
    }
    if(phase==="result"){
      const actual=playback.alternatives.indexOf(state[root.dataset.state]);
      result.dataset.match=String(choice===actual);
      result.textContent=choice===actual
        ? "Correct! "+playback.captions[actual]+"."
        : "You chose “"+playback.captions[choice]+"”. The result was “"+playback.captions[actual]+"”.";
    }
  }
  function attempt(){
    choice=null;
    if(reduced.matches){pause();draw(playback.hold)}
    else start(playback.replay);
  }
  el("[data-question]").textContent=playback.question;
  el("[data-skip]").onclick=()=>{
    pause();draw(playback.hold);
    answers.firstElementChild.focus({preventScroll:true});
  };
  predict.onclick=()=>{
    predicting=!predicting;
    if(predicting)attempt();
    else {choice=null;draw(frames.length-1);pause()}
  };
  el("[data-retry]").onclick=attempt;
  playback.captions.forEach((title,i)=>{
    const option=document.createElement("button");
    option.type="button";option.textContent=title;
    option.onclick=()=>{
      if(!predicting || frame!==playback.hold || choice!==null)return;
      choice=i;
      if(reduced.matches){draw(frames.length-1);pause()}
      else start(playback.hold+1);
      result.focus({preventScroll:true});
    };
    answers.append(option);
  });
  const attrs = name => all("["+name+"]").flatMap(node => node.getAttribute(name).split(";").map(item => {
    const colon=item.indexOf(":");
    const target=item.slice(0,colon), template=item.slice(colon+1);
    return data => {
      const value=template.replace(/\{(@?\w+)\}/g,(_,key)=>data[key.startsWith("@") ? state[key.slice(1)] : key]);
      if(node.getAttribute(target)!==value) node.setAttribute(target,value);
    };
  }));
  const fixed=attrs("data-attr"), dynamic=attrs("data-pose");
  const movingText=all("[data-dynamic]");
  const masks=all("[data-if],[data-unless],[data-mode-show],[data-after],[data-shots]").map(node=>{
    const d=node.dataset, shots=d.shots?.split(" ");
    return shot=>node.classList.toggle("off",Boolean(
      (shots && !shots.includes(shot)) || (d.after && frame < +d.after) ||
      (d.if && !state[d.if]) || (d.unless && state[d.unless]) ||
      (d.modeShow && d.modeShow!==root.dataset.mode)
    ));
  });
  const cleanAudio=()=>{ for(const source of active)source.stop();active.clear() };
  function effect(sound) {
    if(!enabled || !context || context.state!=="running") return;
    const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*sound.length),context.sampleRate);
    const samples=buffer.getChannelData(0);
    let seed=1+sound.at;
    for(let i=0;i<samples.length;i++) samples[i]=((seed=seed*16807%2147483647)/1073741824-1)*Math.exp(-5*i/samples.length)*.32;
    const n=context.createBufferSource(),filter=context.createBiquadFilter();
    n.buffer=buffer;filter.type="lowpass";filter.frequency.value=sound.cutoff;
    n.connect(filter).connect(context.destination);n.onended=()=>active.delete(n);active.add(n);n.start();
  }
  sound.onclick=async()=>{
    if(enabled){cleanAudio();enabled=false}
    else {
      try {context ||= new (window.AudioContext||window.webkitAudioContext)();await context.resume();enabled=true}
      catch {sound.textContent="No audio";sound.disabled=true;return}
    }
    sound.setAttribute("aria-pressed",String(enabled));sound.textContent=enabled?"Sound on":"Sound off";
  };
  function draw(next,forward=false){
    const previous=frame;
    frame=Math.max(0,Math.min(limit(),next));
    const pose=frames[frame];
    for(const bind of dynamic)bind(pose);
    for(const node of movingText){
      const value=state[pose[node.dataset.dynamic]];
      if (node.textContent!==value)node.textContent=value;
    }
    for(const mask of masks)mask(pose.shot);
    updatePrompt();
    timeline.value=frame;
    const secs=Math.floor((frame+1)/fps);
    el("[data-clock]").textContent="0:"+String(secs).padStart(2,"0");
    timeline.setAttribute("aria-valuetext",secs+" seconds, "+pose.shot);
    if(forward) for(const event of effects) {
      if(previous<event.at && frame>=event.at && (!event.when || state[event.when]))effect(event);
    }
  }
  function select(restoring=false){
    const values=fields.map(f=>f.value);
    const previousKey=state?.key;
    state=states[[root.dataset.mode,...values].join(":")];
    cleanAudio();
    el("[data-events]").replaceChildren(...state.events.map(line=>{
      const item=document.createElement("li");
      item.textContent=line;
      return item;
    }));
    root.dataset.path=state[root.dataset.state];
    for(const node of all("[data-text]")){
      const value=state[node.dataset.text];
      if(node.textContent!==value)node.textContent=value;
      node.dataset.value=value;
    }
    for(const n of all("[data-mode-set]"))n.setAttribute("aria-pressed",String(n.dataset.modeSet===root.dataset.mode));
    for(const n of all("[data-set]"))n.setAttribute("aria-pressed",String(n.dataset.set===values.join(",")));
    for(const bind of fixed)bind(state);
    for(const f of fields)f.setAttribute("aria-valuetext",state[f.dataset.input]);
    if(restoring!==true && predicting && previousKey!==state.key){
      choice=null;
      if(frame>=playback.hold){draw(playback.hold);pause();return}
    }
    draw(frame);
  }
  function pause(){
    playing=false;cancelAnimationFrame(animation);cleanAudio();
    play.textContent=frame===frames.length-1?"Play story":"Play";
  }
  function tick(now){
    if(!playing)return;
    const next=Math.max(frame,Math.floor((now-origin)*fps/1000));
    if(next!==frame)draw(next,true);
    if(recording){
      const segment=recording.events.at(-1),before=segment.end;
      segment.end=frame;
      if(recording.events.reduce((n,e)=>n+e.end-e.at+1+(e.end===playback.hold && e.predict && e.choice===-1?recording.hold:e.end===frames.length-1?24:e.at===e.end?5:0),0)>4320){
        segment.end=before;finish();return;
      }
    }
    if(frame===limit()){pause();return}
    animation=requestAnimationFrame(tick);
  }
  function start(index){
    pause();draw(index);
    if(frame===limit()){pause();return}
    playing=true;origin=performance.now()-frame*1000/fps;
    play.textContent="Pause";animation=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if(playing){pause();return}
    if(frame===frames.length-1 && predicting)choice=null;
    start(frame===frames.length-1?0:frame);
  };
  timeline.oninput=()=>{draw(+timeline.value);pause()};
  for(const node of all("[data-jump]"))node.onclick=()=>{
    if(predicting)attempt();
    else start(+node.dataset.jump);
  };
  for(const field of fields)field.oninput=select;
  for(const n of all("[data-step]"))n.onclick=()=>{
    const input=el("#"+n.getAttribute("aria-controls"));
    if(+n.dataset.step>0)input.stepUp();else input.stepDown();
    select();
  };
  for(const n of all("[data-mode-set]"))n.onclick=()=>{root.dataset.mode=n.dataset.modeSet;select()};
  for(const n of all("[data-set]"))n.onclick=()=>{
    const values=n.dataset.set.split(",");
    fields.forEach((f,i)=>f.value=values[i]);select();
  };
  // Only application actions enter the take. Record no keystrokes, wall clock or identity.
  const rec=el("[data-record]"),review=el("[data-review]"),save=el("[data-save]"),
    load=el("[data-load]"),file=el("[data-file]"),hold=el("[data-hold]"),
    info=el("[data-info]"),tape=el("[data-tape]"),exporter=el("[data-export]");
  const localHost=location.protocol==="http:" && location.hostname==="127.0.0.1" &&
    root.hasAttribute("data-local-export");
  exporter.hidden=!localHost;
  let recording=null,edit=null,viewing=false,running=false,cursor=0,raf=0,epoch=0;
  let saved=null,exporting=false;
  function snapshot(op){
    return {op,at:frame,end:frame,mode:root.dataset.mode,a:+fields[0].value,b:+fields[1].value,
      predict:predicting,choice:choice??-1};
  }
  function note(op){
    if(!recording)return;
    const event=snapshot(op);
    // Reduced motion still records the full release from the question.
    if(op==="answer")event.at=playback.hold+1;
    recording.events.push(event);
    try{MotionTake.decode(JSON.stringify(recording),window.motionData)}
    catch{recording.events.pop();finish();info.textContent="Recording limit reached. The last complete interaction was kept.";return}
    info.textContent="Recording · "+recording.events.length+" interactions · Stop when your story is complete.";
  }
  function wrap(node,name,op){
    const original=node[name];
    node[name]=function(...args){
      if(viewing)return;
      const action=typeof op==="function"?op():op;
      original.apply(this,args);note(action);
    };
  }
  function toolbar(){
    rec.disabled=viewing;
    rec.textContent=recording?"■ Stop recording":"● Record";
    rec.setAttribute("aria-pressed",String(!!recording));
    load.disabled=hold.disabled=!!recording || viewing;
    save.disabled=review.disabled=!!recording || !edit;
    exporter.disabled=exporting || save.disabled;
    el("[data-scrub]").hidden=!viewing;
    review.textContent=running?"Pause take":viewing && cursor<tape.max?"Resume take":"Replay take";
    for(const n of all(".layout, [data-predict]"))n.inert=viewing;
    el("[data-journal]").hidden=!edit || !!recording;
  }
  function label(e){
    const names={input:"Change",start:"Start",answer:"Prediction",mode:"Mode",pause:"Pause",
      play:"Play",seek:"Seek",replay:"Replay",retry:"Retry",skip:"Skip"};
    return names[e.op]+" · "+e.mode+" · "+e.a+" / "+e.b+" m"+
      (e.choice<0?"":" · "+playback.captions[e.choice]);
  }
  function install(next){
    edit=next;
    hold.value=String(edit.take.hold);
    tape.max=edit.frames.length-1;
    el("[data-entries]").replaceChildren(...edit.take.events.map((e,i)=>{
      const li=document.createElement("li");li.textContent=label(e)+" · frames "+e.at+"–"+e.end;return li;
    }));
    info.textContent=edit.cuts.length+" interactions · "+(edit.frames.length/fps).toFixed(2)+" s · Ready to replay.";
    toolbar();
  }
  function finish(){
    pause();
    const next=MotionTake.decode(JSON.stringify(recording),window.motionData);
    recording=null;install(next);
  }
  rec.onclick=()=>{
    if(recording){finish();return}
    predicting=true;attempt();
    recording={version:1,revision:window.motionData.revision,fps,hold:+hold.value,events:[]};
    note("start");toolbar();
  };
  hold.onchange=()=>{
    if(edit)install(MotionTake.decode(JSON.stringify({...edit.take,hold:+hold.value}),window.motionData));
  };
  const download=(blob,name)=>{
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  };
  function payload(){return JSON.stringify(edit.take)}
  async function send(path,body){
    const response=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body});
    if(!response.ok)throw Error((await response.text()).slice(0,200));
    return response;
  }
  save.onclick=async()=>{
    const body=payload();
    download(new Blob([body],{type:"application/json"}),"flight.json");
    if(localHost){
      try{const response=await send("/save",body);info.textContent="Saved locally · "+await response.text()}
      catch(e){info.textContent="Local copy failed. "+e.message}
    }
  };
  load.onclick=()=>file.click();
  file.onchange=async()=>{
    const chosen=file.files[0];file.value="";
    if(!chosen)return;
    try{
      if(chosen.size>32768)throw Error("Choose a recording under 32 KB.");
      const next=MotionTake.decode(await chosen.text(),window.motionData);
      if(!recording && !viewing)install(next);
    }catch(e){info.textContent=e.message}
  };
  exporter.onclick=async()=>{
    const body=payload();
    exporting=true;exporter.disabled=true;info.textContent="Rendering the film locally…";
    try{
      const response=await send("/movie",body);
      download(await response.blob(),"The-Docking-Paradox.mp4");
      info.textContent="Movie ready · "+response.headers.get("X-Film");
    }catch(e){info.textContent=e.message}
    finally{exporting=false;toolbar()}
  };
  function applyFrame(e,source){
    const key=[e.mode,e.a,e.b].join(":");
    const fresh=state.key!==key;
    if(predicting!==e.predict || (choice??-1)!==e.choice)lastPhase="";
    root.dataset.mode=e.mode;
    predicting=e.predict;choice=e.choice<0?null:e.choice;
    fields[0].value=e.a;fields[1].value=e.b;
    if(fresh){frame=source;lastPhase="";select(true)}
    else draw(source);
  }
  function sample(index,forward=false){
    const old=cursor;
    cursor=Math.max(0,Math.min(edit.frames.length-1,index));
    const cell=edit.frames[cursor],e=edit.take.events[cell.index];
    applyFrame(e,cell.source);
    tape.value=cursor;
    info.textContent=(cell.index+1)+"/"+edit.cuts.length+" · "+label(e)+" · "+(cursor/fps).toFixed(2)+" s";
    if(forward)for(const fx of edit.sounds)if(old<fx.at && fx.at<=cursor)effect(fx);
  }
  function stopReview(){
    running=false;cancelAnimationFrame(raf);cleanAudio();toolbar();
  }
  function roll(now){
    if(!running)return;
    sample(Math.max(cursor,Math.floor((now-epoch)*fps/1000)),true);
    if(cursor===edit.frames.length-1)stopReview();
    else raf=requestAnimationFrame(roll);
  }
  review.onclick=()=>{
    if(running){stopReview();return}
    if(!viewing){
      pause();saved=snapshot("pause");viewing=true;sample(0);
    }else if(cursor===edit.frames.length-1)sample(0);
    running=true;epoch=performance.now()-cursor*1000/fps;
    toolbar();raf=requestAnimationFrame(roll);
  };
  tape.oninput=()=>{stopReview();sample(+tape.value);toolbar()};
  function stepCut(offset){
    stopReview();
    const i=edit.frames[cursor].index+offset;
    sample(edit.cuts[i]?.start??(offset<0?0:edit.frames.length-1));toolbar();
  }
  el("[data-back]").onclick=()=>stepCut(-1);
  el("[data-next]").onclick=()=>stepCut(1);
  el("[data-exit]").onclick=()=>{
    stopReview();applyFrame(saved,saved.at);viewing=false;saved=null;pause();install(edit);
  };
  wrap(play,"onclick",()=>playing?"pause":"play");
  wrap(timeline,"oninput","seek");
  wrap(predict,"onclick","mode");
  wrap(el("[data-retry]"),"onclick","retry");
  wrap(el("[data-skip]"),"onclick","skip");
  for(const node of answers.children)wrap(node,"onclick","answer");
  for(const node of all("[data-mode-set],[data-step],[data-set]"))wrap(node,"onclick","input");
  for(const field of fields)wrap(field,"oninput","input");
  for(const node of all("[data-jump]"))wrap(node,"onclick","replay");
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden)return;
    if(viewing)stopReview();
    else if(playing){pause();note("pause")}
  });
  toolbar();
  predicting=location.hash==="#predict" || root.hasAttribute("data-start-predict");
  if(predicting)frame=playback.replay;
  select();pause();
  if(predicting)attempt();
})();
