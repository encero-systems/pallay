// Assemble a single reusable runtime resource into the dev.17 browser package.
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
const dir=new URL('../src/targets/mechanisms/',import.meta.url)
const binary=join(process.argv[2],'motion.wasm')
const kernel=read(new URL('motion.wat',dir),'utf8').trimEnd().slice(0,-1).replace('1 2)','1 4)')
const src=binary+'.wat'
write(src,kernel+read(new URL('fields.wat',dir),'utf8')+'\n)')
execFileSync(process.env.WAT2WASM||'wat2wasm',[src,'-o',binary])
const wasm=read(binary)
new WebAssembly.Module(wasm)

const contents=['motion-comic.mjs','fields.js','motion-web.js'].map(file=>read(new URL(file,dir),'utf8').replace(/^export /gm,'')).join('\n')
const file=`(()=>{
${contents}
if(typeof WebAssembly==='undefined')return
const bytes=Uint8Array.from(atob('${wasm.toString('base64')}'),c=>c.charCodeAt(0))
WebAssembly.compile(bytes).then(module=>{
  for(const root of document.querySelectorAll('[data-pm-program]')){
    try{
      const {scene,gesture,drawing,alternate}=motionProgram(root.dataset.pmProgram)
      root.motion=mount(root,module,scene,gesture,drawing,alternate)
    }catch(error){console.warn('Invalid motion scene',error.message)}
  }
}).catch(e=>console.warn('Motion unavailable',e.message))
})()`
write(join(process.argv[2],'src/targets/motion_runtime.incn'),'pub def motion_runtime() -> str:\n    return '+'"'+file.replaceAll('\\','\\\\').replaceAll('"','\\"').replaceAll('\n','\\n').replaceAll('\r','\\r').replaceAll('\t','\\t')+'"'+'\n')
