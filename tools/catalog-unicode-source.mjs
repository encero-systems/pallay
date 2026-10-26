// Shared data-file projection used by the generator and audited Unicode delta builder.
export function canonical(data){
 const order=(a,b)=>a.codePointAt(0)-b.codePointAt(0);
 const characters=value=>[...new Set(value)].sort(order).join('');
 return {version:data.version,lower:Object.fromEntries(Object.keys(data.lower).sort(order).map(c=>[c,data.lower[c]])),cased:characters(data.cased),ignorable:characters(data.ignorable),white:characters(data.white)};
}
export function project(version,sources){
 const scalar=value=>String.fromCodePoint(parseInt(value,16));
 const lower={},cased=[],ignorable=[],white=['\t','\n','\v','\f','\r','\ufeff'];
 for(const line of sources['UnicodeData.txt'].trim().split('\n')){const f=line.split(';'),c=scalar(f[0]);if(f[13])lower[c]=scalar(f[13]);if(f[2]==='Zs')white.push(c);}
 white.push('\u2028','\u2029');
 for(const line of sources['SpecialCasing.txt'].split('\n')){const f=line.split('#')[0].split(';').map(x=>x.trim());if(f.length<5||!f[0]||f[4])continue;lower[scalar(f[0])]=f[1].split(' ').map(scalar).join('');}
 for(const line of sources['DerivedCoreProperties.txt'].split('\n')){
  const [range,property]=line.split('#')[0].split(';').map(x=>x.trim());const out=property==='Cased'?cased:property==='Case_Ignorable'?ignorable:null;if(!out)continue;
  const [start,end=start]=range.split('..').map(x=>parseInt(x,16));for(let cp=start;cp<=end;cp++)out.push(String.fromCodePoint(cp));
 }
 return canonical({version,lower,cased:cased.join(''),ignorable:ignorable.join(''),white:[...new Set(white)].join('')});
}
export function applyDelta(base,delta){
 const lower={...base.lower};for(const c of delta.lower.remove)delete lower[c];Object.assign(lower,delta.lower.set);
 const properties={};for(const name of ['cased','ignorable','white']){const removed=new Set(delta[name].remove);properties[name]=[...base[name]].filter(c=>!removed.has(c)).join('')+delta[name].add;}
 return canonical({version:delta.to,lower,...properties});
}
