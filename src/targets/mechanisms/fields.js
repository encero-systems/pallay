// The same straight-line integer tape and generic SVG sinks serve every drawing.
function fieldProgram(module, drawing) {
  const {version,rows,inputs,plots}=drawing
  valid(version===1&&rows.length>0&&rows.length<=2048&&inputs.length<=64&&plots.length<=128)
  const ops=['w','+','-','*','/','%','>','<','=']
  const tape=[]
  const emit=(op,arg=0)=>tape.push(op,arg)
  for(const [index,row] of rows.entries()){
    let level=0
    for(const word of row.split(' ')){
      const op=ops.indexOf(word)
      if(op>=0){
        if(op>0)level--
        emit(op+3)
      }else if(word.startsWith('$')){
        const key=inputs.indexOf(word.slice(1))
        valid(key>=0)
        emit(1,key)
        level++
      }else if(/^r\d+$/.test(word)){
        const key=Number(word.slice(1))
        valid(integer(key,0,index-1))
        emit(1,inputs.length+key)
        level++
      }else{
        valid(/^-?\d+$/.test(word)&&integer(+word,-2147483648,2147483647))
        emit(0,+word)
        level++
      }
      valid(level>=1&&level<=64&&tape.length<=56000)
    }
    valid(level===1)
    emit(2,inputs.length+index)
  }
  const {memory,fields}=new WebAssembly.Instance(module).exports
  const stop=tape.length*4, stack=stop+8*(inputs.length+rows.length)
  const pages=Math.ceil((stack+512)/65536)
  valid(pages<=4)
  if(pages>1)memory.grow(pages-1)
  const data=new DataView(memory.buffer)
  for(let i=0;i<tape.length;i+=2){
    const address=tape[i]===1||tape[i]===2
    data.setInt32(4*i,tape[i],true)
    data.setInt32(4*i+4,address?stop+8*tape[i+1]:tape[i+1],true)
  }
  for(const [,kind,refs,edges] of plots){
    valid(refs.length<=512&&refs.every(i=>integer(i,0,rows.length-1)))
    valid(edges.length<=512&&edges.every(i=>integer(i,0,refs.length/3-1)))
    valid(['channel','point','mesh','trail','bolt','tangent','dust','particles','lights'].includes(kind))
  }
  return values=>{
    for(const [i,key] of inputs.entries()){
      valid(Number.isSafeInteger(values[key]))
      data.setBigInt64(stop+8*i,BigInt(values[key]),true)
    }
    fields(stop,stack)
    return plots.map(([,kind,refs])=>refs.map(i=>Number(data.getBigInt64(stop+8*(inputs.length+i),true))))
  }
}

function svgSink(root,[name,kind,refs,edges]){
  valid(/^[a-zA-Z][\w-]*$/.test(name))
  if(kind==='channel')return ([v])=>root.style.setProperty('--pmv-'+name,String(v))
  const node=root.querySelector('[data-part="'+name+'"]')
  valid(node?.localName==='g')
  const paths=Array.from(node.querySelectorAll(':scope > path'))
  const set=(el,key,v)=>{if(el.getAttribute(key)!==String(v))el.setAttribute(key,v)}
  const dim=v=>set(node,'opacity',Math.max(0,Math.min(1,v/1000)))
  if(['dust','lights','particles'].includes(kind)){
    const nodes=Array.from(node.children)
    const stride={dust:3,lights:1,particles:4}[kind]
    valid(nodes.length*stride===refs.length)
    return values=>nodes.forEach((item,i)=>{
      const j=i*stride
      if(stride>1){
        let t='translate('+values[j]/1000+' '+values[j+1]/1000+')'
        if(stride===4)t+=' scale('+values[j+2]/1000+')'
        set(item,'transform',t)
      }
      set(item,'opacity',Math.min(1,values[j+stride-1]/1000))
    })
  }
  if(kind==='mesh'){
    valid(paths.length===3)
    return a=>{
      const xy=i=>a[i*3]/10+' '+a[i*3+1]/10
      const lines=['','','']
      for(let j=0;j<edges.length;j+=2){
        const i=edges[j],k=edges[j+1]
        const side=a[3*i+2]+a[3*k+2]>0?1:0
        lines[side]+='M'+xy(i)+'L'+xy(k)
      }
      for(let i=0;i<a.length/3;i++)lines[2]+='M'+xy(i)+'h.1'
      paths.forEach((p,i)=>set(p,'d',lines[i]))
    }
  }
  if(kind==='point'||kind==='tangent')return ([x,y,size,dx,dy])=>{
    let pose='translate('+x/1000+' '+y/1000+')'
    if(kind==='point')dim(size)
    else pose+=' rotate('+Math.atan2(dy,dx)*180/Math.PI+') scale('+size/1000+')'
    set(node,'transform',pose)
  }
  const head=node.querySelector(':scope > g')
  valid(paths.length&&(!head||kind==='trail'))
  return a=>{
    dim(a[0])
    if(a[0]<=0)return
    let d='M'+a[1]/1000+' '+a[2]/1000
    const limit=(a.length-1)/2
    for(let i=1;i<limit;i++){
      d+='L'+a[i*2+1]/1000+' '+a[i*2+2]/1000
      if(kind==='trail'&&paths.length>1&&i===Math.floor(limit/2))set(paths.at(-1),'d',d)
    }
    for(let i=0;i<paths.length;i++)if(i<paths.length-1||paths.length===1||kind==='bolt')set(paths[i],'d',d)
    if(head)set(head,'transform','translate('+a[1]/1000+' '+a[2]/1000+')')
  }
}

function fieldPainter(root,module,drawing){
  const evaluate=fieldProgram(module,drawing)
  const sinks=drawing.plots.map(plot=>svgSink(root,plot))
  return (a,b,f)=>{
    const start=evaluate(a),end=f?evaluate(b):null
    sinks.forEach((draw,i)=>draw(f?start[i].map((x,j)=>x+(end[i][j]-x)*f):start[i]))
  }
}
