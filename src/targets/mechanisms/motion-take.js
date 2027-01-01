// Wire format for a finite recording. The same reader runs in the local export host.
(function (host) {
  "use strict";
  const actions=["start","answer","input","seek","pause","play","mode","retry","skip","replay"];
  function decode(text, data) {
    const {revision,playback,states}=data;
    const fail=reason=>{throw Error(reason)};
    if(typeof text!=="string" || text.length>32768)fail("Choose a recording under 32 KB.");
    let take;
    try{take=JSON.parse(text)}catch{fail("This file is not a recording.")}
    function exact(obj,keys){
      if(!obj || typeof obj!=="object" || Object.keys(obj).sort().join(" ")!==keys)fail("Invalid recording fields.");
    }
    exact(take,"events fps hold revision version");
    if(take.version!==1 || take.fps!==playback.fps || take.revision!==revision)fail("This take belongs to a different production revision.");
    if(!Array.isArray(take.events)||!take.events.length||take.events.length>128||
      ![24,48,72,120].includes(take.hold))fail("Invalid recording length.");
    const frames=[],cuts=[],sounds=[];
    const last=playback.length-1,gate=playback.hold;
    for(const [index,e] of take.events.entries()){
      exact(e,"a at b choice end mode op predict");
      const prev=take.events[index-1],key=[e.mode,e.a,e.b].join(":");
      if(!actions.includes(e.op) || (index===0)!==(e.op==="start") ||
        ![e.a,e.b,e.at,e.end,e.choice].every(Number.isSafeInteger) ||
        typeof e.mode!=="string" || !Object.hasOwn(states,key) || typeof e.predict!=="boolean" ||
        e.at<0 || e.at>e.end || e.end>last || e.choice< -1 || e.choice>=playback.captions.length ||
        (!e.predict && e.choice!==-1) || (e.predict && e.choice===-1 && e.end>gate))fail("Invalid interaction "+(index+1)+".");
      const changed=prev && (e.mode!==prev.mode||e.a!==prev.a||e.b!==prev.b);
      if(!prev){
        if(e.choice!==-1 || !e.predict || ![playback.replay,gate].includes(e.at))fail("Invalid initial prediction.");
      }else{
        if(changed && e.op!=="input" || (prev.predict!==e.predict)!==(e.op==="mode"))fail("Unrecorded control change.");
        if(e.op==="answer"){
          if(!prev.predict || prev.end!==gate || prev.choice!==-1 || e.choice===-1 || e.at!==gate+1)fail("Unexpected answer.");
        }else if(e.choice!==-1 && (changed || e.choice!==prev.choice))fail("Unrecorded answer.");
        if(["retry","replay","mode"].includes(e.op)){
          const starts=e.predict?[gate,playback.replay]:[e.op==="mode"?last:playback.replay];
          if(!starts.includes(e.at))fail("Invalid restart.");
        }
        if(e.op==="play" && (e.at!==(prev.end===last?0:prev.end) || e.choice!==(prev.end===last?-1:prev.choice)))fail("Invalid play.");
        if((e.op==="pause" || e.op==="input" && !changed) && e.choice!==prev.choice)fail("Lost prediction.");
        if(e.op==="input" && e.at!==(changed && e.predict ? Math.min(prev.end,gate):prev.end))fail("Input moved the playhead.");
        if(["retry","replay","mode","skip"].includes(e.op) && e.choice!==-1)fail("A fresh attempt cannot contain an answer.");
        if(e.op==="skip" && (!e.predict||e.at!==gate))fail("Invalid skip.");
        if(e.op==="retry" && !e.predict)fail("Invalid retry.");
        if(e.op==="pause" && (e.at!==prev.end || e.at!==e.end))fail("Invalid pause.");
        if(e.op==="seek" && (e.choice!==prev.choice||e.at!==e.end))fail("Invalid seek.");
      }
      const pad=e.predict && e.choice===-1 && e.end===gate?take.hold:e.end===last?24:e.at===e.end?5:0;
      const duration=e.end-e.at+1+pad;
      if(frames.length+duration>4320)fail("The take exceeds three minutes.");
      cuts.push({index,start:frames.length,duration});
      for(const effect of data.effects){
        if(effect.at>e.at && effect.at<=e.end && (!effect.when||states[key][effect.when])){
          sounds.push({...effect,at:frames.length+effect.at-e.at});
        }
      }
      for(let f=0;f<duration;f++)frames.push({index,source:Math.min(e.at+f,e.end),key});
    }
    return {take,frames,cuts,sounds};
  }
  host.MotionTake={decode};
})(globalThis);
