import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {selectPackages,licenseIdentifiers} from './fixtures/catalog/legacy-model.mjs';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
const table=JSON.parse(read('src/catalog/unicode.json'));
const cased=new Set(table.cased),ignorable=new Set(table.ignorable),white=new Set(table.white);
// QA projection only. Expected strings below and the frozen legacy model are independent oracles.
function pinnedLower(text){
 const characters=Array.from(text);
 return characters.map((c,i)=>{
  if(c==='-'||c==='_')return ' ';
  if(c==='Σ'){
   let before=i-1,after=i+1;
   while(before>=0&&ignorable.has(characters[before]))before--;
   while(after<characters.length&&ignorable.has(characters[after]))after++;
   if(before>=0&&cased.has(characters[before])&&!(after<characters.length&&cased.has(characters[after])))return 'ς';
  }
  return Object.hasOwn(table.lower,c)?table.lower[c]:c;
 }).join('');
}
function terms(text){const out=[];let word='';for(const c of text){if(white.has(c)){if(word)out.push(word);word='';}else word+=c;}if(word)out.push(word);return out;}
const entry=(name,description,versions,license,categories,targets,keywords=[])=>({name,description,versions,license,categories,'build-targets':targets,keywords});
const entries=[entry('z/serde','JSON tools',1,'MIT',['encoding'],[],['fast']),entry('a/json','serde helper',4,'Apache-2.0',['encoding'],['x86_64-unknown-linux-gnu']),entry('a/serde_json','JSON serializer',2,'MIT OR Apache-2.0',['encoding'],[]),entry('a/net','HTTP tools',4,'MIT',['network'],['aarch64-apple-darwin'],['fast']),entry('a/serde','JSON tools',2,'MIT',['encoding'],['x86_64-pc-windows-msvc'])];
const ids=params=>selectPackages(entries,new URLSearchParams(params)).items.map(x=>x.name);

test('pinned input files and generated carrier retain their identities',()=>{
 const legacy=JSON.parse(read('tests/fixtures/catalog/legacy-provenance.json'));
 assert.equal(hash(read('tests/fixtures/catalog/legacy-model.mjs')),legacy.files[0].sha256);
 const p=JSON.parse(read('tools/unicode/catalog-provenance.json'));
 for(const [name,source] of Object.entries(p.files))assert.equal(hash(read('tools/unicode/'+name)),source.sha256);
 assert.equal(hash(read('tools/unicode/'+p.delta.path)),p.delta.sha256);
 const json=read('src/catalog/unicode.json').trimEnd();assert.equal(hash(json),p.tableSha256);
 const carrier=read('src/catalog/unicode_data.incn');const literal=carrier.split('\n').find(line=>line.startsWith('    return ')).slice(11);assert.equal(JSON.parse(literal),json);
 assert.match(carrier,new RegExp('unicode17-default-lower-ecmascript-space-v1:'+p.tableSha256));
});

test('independent Unicode fixtures agree with legacy behavior and pinned lowercase projection',()=>{
 for(const f of JSON.parse(read('tests/fixtures/catalog/text.json'))){
  assert.equal(f.source.toLowerCase().replace(/[-_]/g,' '),f.normalized);
  assert.equal(pinnedLower(f.source),f.normalized);
  assert.deepEqual(terms(f.normalized),f.terms);
  assert.deepEqual(f.normalized.trim().split(/\s+/).filter(Boolean),f.terms);
 }
});

test('all scalar lowercase mappings agree with the current legacy host',()=>{
 const differences=[];
 for(let cp=0;cp<=0x10ffff;cp++){
  if(cp>=0xd800&&cp<=0xdfff)continue;
  const c=String.fromCodePoint(cp),actual=pinnedLower(c),expected=c.toLowerCase().replace(/[-_]/g,' ');
  if(actual!==expected)differences.push({cp,actual,expected});
 }
 assert.deepEqual(differences,[],`Host Unicode ${process.versions.unicode} differs from pinned17; classify before promoting`);
});

test('all source properties exercise final-sigma context, including cased-ignorable overlaps',()=>{
 for(const c of new Set(table.cased+table.ignorable)){
  for(const source of [c+'Σ','A'+c+'Σ','AΣ'+c,'AΣ'+c+'A'])assert.equal(pinnedLower(source),source.toLowerCase(),JSON.stringify(source));
 }
});

test('whitespace explicitly includes FEFF and excludes NEL',()=>{
 assert(white.has('\ufeff'));assert(!white.has('\u0085'));
 for(let cp=0;cp<=0xffff;cp++){const c=String.fromCharCode(cp);assert.equal(white.has(c),/\s/u.test(c),'U+'+cp.toString(16));}
});

test('hand-authored name and all-term ordering expectations match retained behavior',()=>{
 assert.deepEqual(ids({}),['a/json','a/net','a/serde','a/serde_json','z/serde']);
 assert.deepEqual(ids({q:'SERDE'}),['a/serde','z/serde','a/serde_json','a/json']);
 assert.deepEqual(ids({q:'JSON fast'}),['z/serde']);
 assert.deepEqual(ids({q:'serde_json'}),['a/serde_json','a/json','a/serde','z/serde']);
});

test('version and build sorts preserve filtering and scoped-name ties',()=>{
 assert.deepEqual(ids({q:'serde',sort:'versions'}),['a/json','a/serde','a/serde_json','z/serde']);
 assert.deepEqual(ids({q:'serde',sort:'builds'}),['a/json','a/serde','a/serde_json','z/serde']);
 assert.deepEqual(ids({sort:'builds'}),['a/json','a/net','a/serde','a/serde_json','z/serde']);
});

test('license identifier, expression and category/platform expectations are independent',()=>{
 assert.deepEqual(licenseIdentifiers('(MIT OR Apache-2.0) AND GPL-2.0-only WITH Classpath-exception-2.0'),['MIT','Apache-2.0','GPL-2.0-only']);
 assert.deepEqual(ids({license:'id:MIT'}),['a/net','a/serde','a/serde_json','z/serde']);
 assert.deepEqual(ids({license:'expression:MIT'}),['a/net','a/serde','z/serde']);
 assert.deepEqual(ids({category:'encoding',platform:'windows'}),['a/serde']);
 assert.deepEqual(ids({category:'encoding',platform:'none'}),['a/serde_json','z/serde']);
 assert.deepEqual(ids({category:'encoding',platform:'apple'}),[]);
});

test('pagination expectations include exact total and the final lexical item',()=>{
 const source=Array.from({length:101},(_,i)=>entry('test/item-'+i,'',1,'MIT',[],[]));
 const r=selectPackages(source,new URLSearchParams({page:'999'}));
 assert.deepEqual({total:r.total,pages:r.pages,page:r.page,ids:r.items.map(x=>x.name)},{total:101,pages:3,page:3,ids:['test/item-99']});
});

test('legacy numeric coercions are documented intentional migration cases',()=>{
 const source=Array.from({length:101},(_,i)=>entry('test/item-'+i,'',1,'MIT',[],[]));
 for(const [value,legacy] of [['2.0',2],['0x2',2],['02',2],[' 2 ',2],['1e1',3]])assert.equal(selectPackages(source,new URLSearchParams({page:value})).page,legacy);
});

test('native tests cover independent expectations and declared session races',()=>{
 const evaluator=read('tests/test_catalog.incn'),session=read('tests/test_catalog_session.incn');
 assert.equal([...evaluator.matchAll(/^def test_/gm)].length,16);
 assert.equal([...session.matchAll(/^def test_/gm)].length,9);
 assert(!evaluator.includes('.is_err(')&&!session.includes('.is_err('));
 for(const body of [...evaluator.split(/^def test_/m).slice(1),...session.split(/^def test_/m).slice(1)]){
  assert(body.includes('Arrange'));assert(body.includes('Act'));assert(body.includes('Assert'));
 }
});

test('full frozen catalog text matches the retained normalization', {skip:!process.env.PALLAY_CATALOG_COMPARATOR},()=>{
 const bytes=fs.readFileSync(process.env.PALLAY_CATALOG_COMPARATOR);
 assert.equal(hash(bytes),process.env.PALLAY_CATALOG_COMPARATOR_SHA256,'Exact retained source required');
 const source=JSON.parse(bytes);assert.equal(source.length,1311);
 for(const item of source){const text=[item.name,item.description,...(item.keywords||[])].join(' ');assert.equal(pinnedLower(text),text.toLowerCase().replace(/[-_]/g,' '),item.name);}
});


test('retained scoped plus names remain searchable with ordinary routes',()=>{
 const source=[entry('test/c++','C++ tools',1,'MIT',[],[]),entry('test/c','C tools',1,'MIT',[],[])];
 assert.deepEqual(selectPackages(source,new URLSearchParams()).items.map(x=>x.name),['test/c','test/c++']);
 assert.deepEqual(selectPackages(source,new URLSearchParams({q:'C++'})).items.map(x=>x.name),['test/c++']);
 assert.equal(new URL('/packages/test/c++/','https://example.test').pathname,'/packages/test/c++/');
});


test('native DEL guard contains the actual named scalar, not an unsupported escape',()=>{
 const source=read('src/catalog/evaluator.incn');
 const literal=source.match(/ascii_delete = "([^"]*)"/)[1];
 assert.deepEqual([...literal].map(c=>c.codePointAt(0)),[0x7f]);
 assert(source.includes('U+007F DELETE'));
});
