// Deliberately narrow COMIC reader for the Motion records emitted by Incan.
// Only signed integers, booleans and literal strings in the Motion alphabet.
const headers={
  Take:'version:i64 asset:string revision:string variant:boolean duration:i64',
  TakeEvent:'at:i64 action:string x:i64 y:i64 proximity:i64 position:i64',
  Clock:'name:string version:i64 step:i64 duration:i64 loop:i64',
  Track:'clock:string channel:string start:i64 length:i64 stop:i64 first:i64 last:i64 mode:i64',
  Port:'name:string',Formula:'code:string',Plot:'name:string kind:string refs:string edges:string',
  Resource:'path:string digest:string width:i64 height:i64'
}
function insist(ok){if(!ok)throw new TypeError('Invalid Motion COMIC document')}
const fieldsOf=key=>headers[key].split(' ').map(item=>item.split(':'))
function records(source,allowed){
  insist(typeof source==='string'&&source.length<=1048576)
  const token=/\s*(<<|[a-zA-Z_][\w.]*|[=(){}:,\[\]]|-?(?:0|[1-9]\d*)|"[^"\\\r\n]*")/y
  const rows=Object.create(null)
  const next=()=>{
    if(token.lastIndex===source.length)return ''
    const m=token.exec(source)
    if(!m){insist(!source.slice(offset).trim());return ''}
    offset=token.lastIndex
    return m[1]
  }
  let offset=0
  let word=next()
  function accept(value){if(word!==value)return false;word=next();return true}
  function expect(value){insist(accept(value))}
  let count=0
  while(word){
    insist(word.startsWith('motion.'))
    const key=word.slice(7)
    insist(allowed.includes(key))
    word=next()
    const fields=fieldsOf(key)
    if(accept('=')){
      insist(!rows[key])
      rows[key]=[]
      expect('Record');expect('{')
      for(const [name,type] of fields){expect(name);expect(':');expect(type);accept(',')}
      expect('}')
      continue
    }
    insist(rows[key])
    expect('<<')
    const block=accept('[')
    do{
      expect('(')
      const row=[]
      const named=word===fields[0][0]
      for(const [name,type] of fields){
        if(row.length)expect(',')
        if(named){expect(name);expect('=')}
        if(type==='string'){
          insist(word.startsWith('"'))
          row.push(word.slice(1,-1))
        }else if(type==='boolean'){
          insist(word==='false'||word==='true')
          row.push(word==='true')
        }else{
          insist(/^-?\d+$/.test(word)&&Number.isSafeInteger(Number(word)))
          row.push(Number(word))
        }
        word=next()
      }
      accept(',');expect(')')
      insist(++count<=16000)
      rows[key].push(row)
    }while(block&&accept(',')&&word!==']')
    if(block)expect(']')
  }
  return rows
}
function declaration(name){
  return 'motion.'+name+' = Record {\n'+fieldsOf(name).map(([field,type])=>'    '+field+': '+type).join('\n')+'\n}'
}
function rowText(key,row,named){
  const values=fieldsOf(key).map(([name,type],i)=>{
    const val=row[i]
    if(type==='string')insist(/^[a-zA-Z][\w-]{0,127}$/.test(val))
    return (named?name+'=':'')+(type==='string'?'"'+val+'"':String(val))
  })
  return '('+values.join(', ')+')'
}
export function encodeTake(take){
  const {version,asset,revision,variant,duration,inputs}=take
  const data=[declaration('Take'),declaration('TakeEvent'),
    'motion.Take << '+rowText('Take',[version,asset,revision,variant,duration],true)]
  const rows=inputs.map(([at,action,value])=>{
    const point=action==='pointer'?value:[0,0,0]
    return rowText('TakeEvent',[at,action,...point,action==='seek'?value:0],inputs.length===1)
  })
  if(rows.length)data.push('motion.TakeEvent << '+(rows.length===1?rows[0]:'[\n    '+rows.join(',\n    ')+',\n]'))
  return data.join('\n\n')+'\n'
}
export function decodeTake(source){
  insist(source.length<=524288)
  const rows=records(source,['Take','TakeEvent'])
  insist(rows.Take?.length===1&&rows.TakeEvent?.length<=4096)
  const [version,asset,revision,variant,duration]=rows.Take[0]
  const inputs=rows.TakeEvent.map(([at,action,x,y,z,position])=>{
    insist(action==='pointer'||(x===0&&y===0&&z===0))
    insist(action==='seek'||position===0)
    return [at,action,action==='pointer'?[x,y,z]:action==='seek'?position:null]
  })
  return {version,asset,revision,variant,duration,inputs}
}
export function motionProgram(source){
  const rows=records(source,['Clock','Track','Port','Formula','Plot'])
  const program=Object.create(null)
  for(const [name,version,step,duration,loop] of rows.Clock){
    insist(['scene','gesture','alternate'].includes(name)&&!program[name])
    program[name]={version,step,duration,loop,spans:[]}
  }
  for(const [clock,...span] of rows.Track)program[clock].spans.push(span)
  if(rows.Plot){
    const refs=value=>value===''?[]:value.split(',').map(s=>{insist(/^\d+$/.test(s));return +s})
    program.drawing={version:1,inputs:(rows.Port||[]).flat(),rows:rows.Formula.flat(),
      plots:rows.Plot.map(([name,kind,values,edges])=>[name,kind,refs(values),refs(edges)])}
  }
  return program
}
export function motionResources(source){
  return records(source,['Resource']).Resource.map(([path,digest,width,height])=>({path,digest,width,height}))
}
