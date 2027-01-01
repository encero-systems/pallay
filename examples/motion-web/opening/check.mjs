import assert from 'node:assert/strict'
import {readFileSync as read, readdirSync, mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
const {OUT,PLAYWRIGHT_MODULE,WEBKIT_BIN,URL_BASE}=process.env
const base=URL_BASE||'http://127.0.0.1:49874/'
const web=OUT+'/web/',proof=OUT+'/proof/'
mkdirSync(proof,{recursive:true})
const {compile,motionProgram}=await import(pathToFileURL(web+'motion.mjs'))
const wasm=new WebAssembly.Module(read(web+'motion.wasm'))
const files=readdirSync(web)
assert.ok(!files.some(s=>/\.(jsonl?|png|jpg|webp|mp4)$/i.test(s)))
for(const file of files.filter(s=>s.endsWith('.svg'))){
 const source=read(web+file,'utf8')
 assert.equal(source.match(/<g id=/g).length,6)
 assert.doesNotMatch(source,/data:image|<image|<script|href=/)
}
for(const name of ['camera','pluck','light']){
 const doc=motionProgram(read(web+name+'.comic','utf8')).scene
 const sample=compile(wasm,doc)
 const poses=Array.from({length:doc.duration+1},(_,i)=>sample(i))
 for(let i=doc.duration;i>=0;i--)assert.deepEqual(sample(i),poses[i])
 if(name==='camera'){
  assert.equal(poses[0].pull,0);assert.equal(poses.at(-1).pull,1000)
  assert.equal(poses.at(-1).caption,1000)
  for(const key of ['tilt','roll','tension','draw','spread','center'])assert.equal(poses.at(-1)[key],0)
 }
 if(name==='pluck')assert.equal(poses.at(-1).energy,0)
 console.log(name,poses.length,'reversible ticks')
}
console.log('compressed bytes',files.reduce((sum,file)=>sum+gzipSync(read(web+file)).length,0))
const lib=await import(PLAYWRIGHT_MODULE||'playwright')
for(const name of ['webkit','chromium']){
 const b=await lib[name].launch(name==='chromium'?{chromiumSandbox:true}:{executablePath:WEBKIT_BIN})
 try{
 const errors=[]
 const p=await b.newPage({viewport:{width:820,height:1180},hasTouch:true,deviceScaleFactor:1})
 p.setDefaultTimeout(18500)
 p.on('pageerror',err=>errors.push(err.message))
 p.on('console',m=>{if(m.text().includes('vector edition'))errors.push(m.text())})
 const shot=async n=>p.screenshot({path:proof+name+n+'.png'})
 // Observe drag in the rendered scene, including release damping.
 await p.addInitScript(()=>{
   const gl=WebGL2RenderingContext.prototype
   const locate=gl.getUniformLocation,set=gl.uniform2f,drags=new WeakSet()
   gl.getUniformLocation=function(program,key){
     const result=locate.call(this,program,key)
     if(key==='drag'&&result)drags.add(result)
     return result
   }
   gl.uniform2f=function(loc,x,y){
     if(drags.has(loc))window.dragX=x
     return set.call(this,loc,x,y)
   }
 })
 await p.goto(base)
 await p.locator('.ready').waitFor()
 await p.waitForTimeout(1000)
 await shot('portrait')
 const canvas=p.locator('canvas')
 const touch=p.locator('.pluck')
 await p.locator('#pause').tap()
 assert.equal(await p.locator('#pause').getAttribute('aria-label'),'Play motion')
 const before=await canvas.screenshot()
 await touch.tap()
 await p.waitForTimeout(155)
 assert.equal(await p.locator('#pause').getAttribute('aria-label'),'Pause motion')
 assert.notDeepEqual(before,await canvas.screenshot())
 await p.locator('#pause').tap()
 const scrub=async v=>{
   await p.evaluate(t=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*t),v)
   await p.waitForTimeout(220)
 }
 await scrub(.5);await shot('crossing')
 await p.mouse.move(410,302)
 await p.mouse.down()
 await p.mouse.move(570,302,{steps:4})
 await p.waitForFunction(()=>window.dragX>110)
 await shot('drag')
 await p.mouse.up()
 await p.waitForFunction(()=>Math.abs(window.dragX)<1)
 assert.equal(await p.locator('#pause').getAttribute('aria-label'),'Pause motion')
 await p.locator('#pause').tap()
 await scrub(1);await shot('reveal')
 assert.equal(await p.locator('.second').getAttribute('aria-hidden'),'false')
 await scrub(0)
 assert.equal(await p.locator('.intro').getAttribute('aria-hidden'),'false')
 await p.locator('.intro .primary').tap()
 await p.waitForFunction(()=>window.scrollY>100)
 await p.locator('#pause').tap()
 const stopped=await p.evaluate(()=>scrollY)
 await p.waitForTimeout(140)
 assert.equal(await p.evaluate(()=>scrollY),stopped)
 await p.locator('#pause').tap()
 await p.waitForFunction(()=>document.querySelector('.second').getAttribute('aria-hidden')==='false')
 await p.waitForTimeout(500)
 await p.locator('.second .primary').tap()
 await p.locator('#permission').uncheck()
 assert.ok(await p.locator('#export').isDisabled())
 assert.equal(await p.locator('#preview').textContent(),'Email export blocked')
 await p.locator('#permission').check()
 await p.locator('#export').tap()
 assert.match(await p.locator('output').textContent(),/alex@example.org/)
 await p.keyboard.press('Escape')
 await p.locator('.mark').tap()
 assert.equal(await p.locator('.downloads a').count(),4)
 assert.ok(await p.locator('.master').evaluate(async n=>{await n.decode();return n.naturalWidth>0}))
 await shot('identity')
 await p.locator('#identity .close').tap()
 await p.setViewportSize({width:1180,height:820})
 await scrub(1);await shot('landscape')
 await scrub(0);await shot('wide')
 for(const w of [390,320]){
   await p.setViewportSize({width:w,height:w===390?844:640})
   await scrub(0);await shot('phone'+w)
   assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
   await scrub(1)
   assert.ok(await p.evaluate(()=>document.querySelector('.second').getBoundingClientRect().right<=innerWidth+2))
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForSelector('#pause',{state:'hidden'})
 await scrub(0)
 assert.ok(await touch.isDisabled())
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.locator('#pause').waitFor()
 const disabled=await b.newPage()
 await disabled.addInitScript(()=>Object.defineProperty(window,'WebAssembly',{value:undefined}))
 await disabled.goto(base)
 await disabled.locator('.still').waitFor()
 assert.ok(await disabled.locator('.still').evaluate(async n=>{await n.decode();return n.naturalWidth>0}))
 assert.deepEqual(errors,[])
 console.log(name,'touch, pull and release, reverse scroll, pause, consent example, vectors, tablet, phone, fallback passed')
 }finally{await b.close()}
}
