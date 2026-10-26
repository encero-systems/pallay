// Deterministic data projection only. Catalog semantics are authored in Incan.
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {project,applyDelta} from './catalog-unicode-source.mjs';
const root=new URL('../',import.meta.url);
const files={
  'UnicodeData.txt':'ff58e5823bd095166564a006e47d111130813dcf8bf234ef79fa51a870edb48f',
  'SpecialCasing.txt':'8d5de354eef79f2395a54c9c7dcebbaf3d30fc962d0f85611ea97aa973a0c451',
  'DerivedCoreProperties.txt':'39d35161f2954497f69e08bdb9e701493f476a3d30222de20028feda36c1dabd',
};
const hash=text=>createHash('sha256').update(text).digest('hex');
const sources={};
for(const [name,expected] of Object.entries(files)){
  const text=await fs.readFile(new URL('tools/unicode/'+name,root),'utf8');
  if(hash(text)!==expected)throw Error('Unicode source changed: '+name);
  sources[name]=text;
}
const deltaText=await fs.readFile(new URL('tools/unicode/catalog17-delta.json',root),'utf8');
const deltaSha='c303d232c147dd8ab48313b6bd7f8aa7210cd18873d850b09e14e342c8f5bdd3';
if(hash(deltaText)!==deltaSha)throw Error('Audited Unicode17 delta changed');
const delta=JSON.parse(deltaText);
const data=applyDelta(project('unicode16-default-lower-ecmascript-space-v1',sources),delta);
const encoded=JSON.stringify(data),digest=hash(encoded);
await fs.writeFile(new URL('src/catalog/unicode.json',root),encoded+'\n');
await fs.writeFile(new URL('src/catalog/unicode_data.incn',root),'"""Generated Unicode17 catalog data; see tools/unicode/LICENSE.txt and catalog-provenance.json."""\n\n\npub def catalog_unicode_json() -> str:\n    """Return pinned lowercase and contextual-casing properties, without host casing."""\n    return '+JSON.stringify(encoded)+'\n\n\npub def catalog_unicode_identity() -> str:\n    """Identify both catalog text policy and its exact Unicode data."""\n    return "unicode17-default-lower-ecmascript-space-v1:'+digest+'"\n');
await fs.writeFile(new URL('tools/unicode/catalog-provenance.json',root),JSON.stringify({version:'17.0.0',license:'LICENSE.txt',baseVersion:'16.0.0',files:Object.fromEntries(Object.entries(files).map(([name,sha256])=>[name,{url:'https://www.unicode.org/Public/16.0.0/ucd/'+name,sha256}])),delta:{path:'catalog17-delta.json',sha256:deltaSha,upstream:delta.upstream},tableSha256:digest,tableBytes:Buffer.byteLength(encoded),entries:{lower:Object.keys(data.lower).length,cased:Array.from(data.cased).length,ignorable:Array.from(data.ignorable).length,white:Array.from(data.white).length}},null,2)+'\n');
console.log({tableBytes:Buffer.byteLength(encoded),digest});
