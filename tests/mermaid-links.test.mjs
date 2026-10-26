// Host checks of the actual SVG admission mechanism; Incan source admission is tested natively.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {JSDOM}=require(process.env.PALLAY_JSDOM_PATH||'jsdom');
const mechanism=await readFile(new URL('../src/targets/mechanisms/mermaid.js',import.meta.url),'utf8');
const safeSvg=new Function(mechanism.slice(mechanism.indexOf('  function exactLinks('),mechanism.indexOf('  function controls('))+';return safeSvg;')();
const policy={forbiddenTags:['script','foreignObject','iframe','object','embed','image'],fragmentUrlsOnly:true};
const links=[{node:'issue',href:'https://example.test/42',label:'Issue'}];
const anchor='<a xlink:href="https://example.test/42" transform="translate(0,0)" data-look="classic"><g class="node default clickable" id="mermaid-123-flowchart-issue-0"><rect width="10" height="10"/><text>Issue</text></g></a>';
function check(body,records=links){
 const dom=new JSDOM('<svg id="mermaid-123" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 20 20">'+body+'</svg>');
 try{return safeSvg(dom.window.document.querySelector('svg'),policy,records);}finally{dom.window.close();}
}
test('exact admitted node and HTTPS link survive SVG projection',()=>assert.equal(check(anchor),true));
test('unlinked fragment-only SVG remains accepted',()=>assert.equal(check('<defs><marker id="arrow"/></defs><path marker-end="url(#arrow)"/>',[]),true));
for(const [name,body] of [
 ['different URL',anchor.replace('https://example.test/42','https://other.test/42')],
 ['credential URL',anchor.replace('https://example.test/42','https://user@example.test/42')],
 ['callback event',anchor.replace('<a ','<a onclick="callback()" ')],
 ['new window target',anchor.replace('<a ','<a target="_blank" ')],
 ['extra link attribute',anchor.replace('<a ','<a ping="https://other.test" ')],
 ['conflicting href',anchor.replace('<a ','<a href="https://other.test" ')],
 ['substring node identity',anchor.replace('flowchart-issue-0','flowchart-preissue-0')],
 ['extended node identity',anchor.replace('flowchart-issue-0','flowchart-issue_extra-0')],
 ['other SVG root identity',anchor.replace('mermaid-123-flowchart','mermaid-1234-flowchart')],
 ['nonnumeric identity suffix',anchor.replace('issue-0','issue-0x')],
 ['duplicate anchors',anchor+anchor],
 ['duplicate node identity',anchor+'<g id="mermaid-123-flowchart-issue-0"/>'],
 ['missing anchor','<g class="node" id="mermaid-123-flowchart-issue-0"/>'],
 ['extra anchor child',anchor.replace('</a>','<text>Unexpected</text></a>')],
 ['external non-anchor reference',anchor+'<use href="https://example.test/42"/>'],
 ['external CSS resource',anchor+'<style>rect{fill:url(https://example.test/42)}</style>'],
 ['executable element',anchor+'<script>callback()</script>'],
 ['HTML payload',anchor+'<foreignObject><div>HTML</div></foreignObject>'],
])test(name+' is refused',()=>assert.equal(check(body),false));
test('no admitted links means no SVG links',()=>assert.equal(check(anchor,[]),false));
test('duplicate typed node binding is refused',()=>assert.equal(check(anchor,[links[0],links[0]]),false));
