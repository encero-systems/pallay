// Reproduce the small committed delta from exact official archives retained outside the source tree.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {project,applyDelta} from './catalog-unicode-source.mjs';
const directory=process.argv[2];if(!directory)throw Error('Usage: node tools/project-catalog-unicode17.mjs UPSTREAM_DIRECTORY');
const pins={'UnicodeData.txt':'2e1efc1dcb59c575eedf5ccae60f95229f706ee6d031835247d843c11d96470c','SpecialCasing.txt':'efc25faf19de21b92c1194c111c932e03d2a5eaf18194e33f1156e96de4c9588','DerivedCoreProperties.txt':'24c7fed1195c482faaefd5c1e7eb821c5ee1fb6de07ecdbaa64b56a99da22c08'};
const before={},after={};for(const [name,digest] of Object.entries(pins)){before[name]=fs.readFileSync(new URL('unicode/'+name,import.meta.url),'utf8');after[name]=fs.readFileSync(path.join(directory,name),'utf8');assert.equal(createHash('sha256').update(after[name]).digest('hex'),digest,name);}
const base=project('unicode16-default-lower-ecmascript-space-v1',before),next=project('unicode17-default-lower-ecmascript-space-v1',after);
const delta={from:base.version,to:next.version,license:'LICENSE.txt',upstream:Object.fromEntries(Object.entries(pins).map(([name,sha256])=>[name,{url:'https://www.unicode.org/Public/17.0.0/ucd/'+name,sha256}])),lower:{set:{},remove:[]}};
for(const [c,value] of Object.entries(next.lower))if(base.lower[c]!==value)delta.lower.set[c]=value;
for(const c of Object.keys(base.lower))if(!Object.hasOwn(next.lower,c))delta.lower.remove.push(c);
for(const name of ['cased','ignorable','white']){const a=new Set(base[name]),b=new Set(next[name]);delta[name]={add:[...b].filter(c=>!a.has(c)).join(''),remove:[...a].filter(c=>!b.has(c)).join('')};}
assert.deepEqual(applyDelta(base,delta),next);
const encoded=JSON.stringify(delta,null,2)+'\n';fs.writeFileSync(new URL('unicode/catalog17-delta.json',import.meta.url),encoded);console.log({bytes:Buffer.byteLength(encoded),sha256:createHash('sha256').update(encoded).digest('hex'),lower_changes:Object.keys(delta.lower.set).length});
