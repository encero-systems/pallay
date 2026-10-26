// Host test of the checked-in generic browser mechanism, using the pinned real renderer.
// Native parser/configuration/publication acceptance is a separate gate.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
function arg(name) { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; }
const runtime = fs.readFileSync(arg('--runtime'));
const license = fs.readFileSync(arg('--license'));
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
assert.equal(digest(runtime), '74d7c46dabca328c2294733910a8aa1ed0c37451776e8d5295da38a2b758fb9b');
assert.equal(digest(license), 'a21fd31e82ecd3739be615360c117c6a014bab576695e3f46718a2ba3ce516f4');
const mechanism = fs.readFileSync(path.join(root, 'src/targets/mechanisms/mermaid.js'));
const native = fs.readFileSync(path.join(root, 'src/markdown/mermaid.incn'), 'utf8');
const policyLiteral = native.match(/return '''(\{"schema":"pallay\.mermaid-browser\.v1".*?)''' \+ ","\.join\(transitions\) \+ '''(.*?)'''/s);
assert(policyLiteral, 'Incan presentation/configuration literal is readable');
const transitions = { source: { begin: 'deferred' }, deferred: { success: 'rendered', 'load-failure': 'failed', 'render-failure': 'failed', 'policy-failure': 'failed' }, rendered: { 'policy-failure': 'failed' }, failed: { retry: 'deferred' } };
const configuration = JSON.parse(policyLiteral[1] + JSON.stringify(transitions).slice(1, -1) + policyLiteral[2]);
const css = native.match(/pub def mermaid_styles\(\).*?return '''(.*?)'''/s)[1];
let examples = [{source:'flow',body:'flowchart TD\n A[Input] --> B[Output]'}, {source:'sequence',body:'sequenceDiagram\n Alice->>Bob: Hello'}];
if (arg('--corpus')) examples = JSON.parse(fs.readFileSync(arg('--corpus'), 'utf8'));
const corpusRoot = path.resolve(arg('--root') || root);
function expanded(body) {
  return body.replace(/\n$/, '').split('\n').map(line => {
    if (!line.startsWith('--8<-- ')) return line;
    const name = line.slice(7).trim().replace(/^["']|["']$/g, '');
    const resolved = path.resolve(corpusRoot, name);
    assert(!path.relative(corpusRoot, resolved).startsWith('..'), 'include stays inside supplied frozen root');
    return fs.readFileSync(resolved, 'utf8').replace(/\n+$/, '');
  }).join('\n');
}
const escaped = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const integrity = bytes => 'sha256-' + crypto.createHash('sha256').update(bytes).digest('base64');
const partialRuntime = Buffer.from('globalThis.mermaid={initialize(){},async run({nodes}){nodes[0].innerHTML="<svg viewBox=\"0 0 10 10\"><text>partial</text></svg>";throw Error("injected partial mutation")}};');
let loadAttempts = 0;
const requests = [];
function fragment(mode, entries, suffix='') {
  const records = entries.map((entry, index) => ({id:'diagram-'+index+suffix,origin:entry.source,expanded:expanded(entry.body),source:entry.body,state:'deferred',links:entry.links||[]}));
  const plan = {schema:'pallay.mermaid-page.v1',runtime:'/nested/project/assets/pallay/mermaid.min.js?mode='+mode,integrity:integrity(mode==='partial' ? partialRuntime : runtime),configuration,diagrams:records};
  const figures = records.map(record => `<figure id="${record.id}" data-pallay-diagram="${record.id}" data-render-state="deferred"><div class="pallay-diagram-preview" hidden></div><details class="pallay-diagram-source" open><summary>Diagram source</summary><pre><code>${escaped(record.expanded)}</code></pre></details>${record.links.length?'<details class="pallay-diagram-links"><summary>Diagram links</summary><nav><ul>'+record.links.map(link=>'<li><a href="'+escaped(link.href)+'">'+escaped(link.label)+'</a></li>').join('')+'</ul></nav></details>':''}<output class="pallay-diagram-status"></output><button class="pallay-diagram-retry" hidden>Retry</button></figure>`).join('');
  return figures + `<script type="application/json" data-pallay-diagram-plan>${JSON.stringify(plan).replaceAll('<','\\u003c')}</script>`;
}
const server = http.createServer((req,res) => {
  const url = new URL(req.url, 'http://localhost'); requests.push(url.pathname);
  if(url.pathname.endsWith('/mermaid.min.js')) {
    const mode=url.searchParams.get('mode');
    if(mode==='load' && loadAttempts++===0) {res.writeHead(503);res.end();return;}
    res.setHeader('Content-Type','application/javascript');res.end(mode==='partial'?partialRuntime:runtime);return;
  }
  if(url.pathname.endsWith('/diagrams.js')) {res.setHeader('Content-Type','application/javascript');res.end(mechanism);return;}
  if(url.pathname.endsWith('/diagrams.css')) {res.setHeader('Content-Type','text/css');res.end(css);return;}
  const mode=url.searchParams.get('mode')||'all';
  let policy="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; base-uri 'none'";
  if(mode==='csp-runtime') policy=policy.replace("script-src 'self'", "script-src 'sha256-"+crypto.createHash('sha256').update(mechanism).digest('base64')+"'");
  if(mode==='csp-style') policy=policy.replace("style-src 'self' 'unsafe-inline'", "style-src 'self'");
  if(mode==='csp-mechanism') policy=policy.replace("script-src 'self'", "script-src 'none'");
  res.setHeader('Content-Security-Policy', policy);res.setHeader('Content-Type','text/html');
  const entries=mode==='all'?examples:mode==='invalid'?[{source:'invalid',body:'flowchart TD\n A --> ['}]:examples.slice(0,1);
  let body=fragment(mode,entries);
  if(mode==='closed') body='<details id="outer"><summary>Reveal</summary>'+body+'</details>';
  res.end('<!doctype html><html><head><link rel="stylesheet" href="/nested/project/assets/pallay/diagrams.css"><script defer src="/nested/project/assets/pallay/diagrams.js" integrity="'+integrity(mechanism)+'" crossorigin="anonymous"></script></head><body>'+body+'</body></html>');
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/nested/project/docs/';
  const browser=await chromium.launch({headless:true});
  const context=await browser.newContext();
  const external=[];
  await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==new URL(base).origin){external.push(u.href);return route.abort();}return route.continue();});
  const page=await context.newPage();
  const results=[];
  async function state(value,count=1){await page.waitForFunction(({value,count})=>document.querySelectorAll('[data-render-state="'+value+'"]').length===count,{value,count},{timeout:60000});}
  async function retained(count=1){assert.equal(await page.locator('.pallay-diagram-source pre>code').count(),count);assert.equal(await page.locator('.pallay-diagram-pending').count(),0);assert.equal(await page.locator('.pallay-diagram-source[open]').count(),count);}
  async function usableLinks(){
    const expected=(examples[0].links||[]).map(link=>link.href);
    assert.deepEqual(await page.locator('.pallay-diagram-links a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href'))),expected);
    if(expected.length){await page.locator('.pallay-diagram-links>summary').click();await page.locator('.pallay-diagram-links a').first().click({trial:true});}
  }
  try {
    await page.goto(base+'?mode=all');await state('rendered',examples.length);
    const measurements=await page.locator('.pallay-diagram-preview>svg').evaluateAll(nodes=>nodes.map(n=>({width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height,text:n.textContent.length})));
    assert.equal(measurements.length,examples.length);assert(measurements.every(x=>x.width>0&&x.height>0&&x.text>0));
    assert.equal(await page.locator('.pallay-diagram-source pre>code').count(),examples.length);
    await page.locator('.pallay-diagram-controls button').nth(1).click();assert.equal(await page.locator('.pallay-diagram-controls output').first().textContent(),'125%');
    await page.locator('.pallay-diagram-controls button').nth(2).click();assert.equal(await page.locator('.pallay-diagram-controls output').first().textContent(),'100%');
    const expectedLinks=examples.flatMap(entry=>entry.links||[]).map(link=>link.href);
    const renderedLinks=await page.locator('.pallay-diagram-preview svg a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('xlink:href')||node.getAttribute('href')));
    assert.deepEqual(renderedLinks.sort(),[...expectedLinks].sort());
    const fallbackLinks=await page.locator('.pallay-diagram-links a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
    assert.deepEqual(fallbackLinks.sort(),[...expectedLinks].sort());
    results.push({test:'actual pinned renderer, non-root mount, retained source, zoom and exact admitted links',diagrams:examples.length,links:expectedLinks.length,measurements});
    await page.goto(base+'?mode=closed');await page.waitForTimeout(150);assert.equal(await page.locator('svg').count(),0);await page.locator('#outer>summary').click();await state('rendered');results.push({test:'closed disclosure renders on reveal'});
    await page.evaluate(html=>{document.body.innerHTML=html;document.dispatchEvent(new Event('pallay:fragment'));},fragment('navigation',examples.slice(0,1)));await state('rendered');assert.equal(await page.locator('.pallay-diagram-controls').count(),1);results.push({test:'navigation to a new page reusing the same local ID and idempotent controls'});
    await page.goto(base+'?mode=load');await state('failed');await retained();await usableLinks();await page.locator('.pallay-diagram-retry').click();await state('rendered');results.push({test:'load refusal retains source, retry succeeds'});
    for(const mode of ['invalid','partial','csp-runtime','csp-style']){await page.goto(base+'?mode='+mode);await state('failed');await retained();
      if(mode!=='invalid')await usableLinks();
      results.push({test:mode+' retains visible source and ordinary links'});}
    await page.goto(base+'?mode=csp-mechanism');await page.waitForTimeout(150);assert.equal(await page.locator('[data-render-state="deferred"]').count(),1);await retained();await usableLinks();results.push({test:'blocked mechanism retains deferred visible source and actionable ordinary links'});
    assert.deepEqual(external,[]);assert(requests.filter(p=>p.endsWith('.js')).every(p=>p.startsWith('/nested/project/')));
    console.log(JSON.stringify({scope:'host browser mechanism, not native Incan acceptance',runtime:digest(runtime),license:digest(license),mechanism:digest(mechanism),externalRequests:external,results},null,2));
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
