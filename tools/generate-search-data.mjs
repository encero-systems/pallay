// Build-time Unicode data projection. No host Unicode casing or normalization.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url), read=name=>readFile(new URL('tools/unicode/'+name,root),'utf8');
const names=['UnicodeData.txt','CaseFolding.txt','PropList.txt'];
const sources=await Promise.all(names.map(read));
const expected=['ff58e5823bd095166564a006e47d111130813dcf8bf234ef79fa51a870edb48f','6f1f9c588eb4a5c718d9e8f93b782685e5c7fec872cf05e8e6878053599e09bb','53d614508e2a0b2305a8aa21cd60d993de9326cdf65993660dfcce4503548583'];
sources.forEach((source,i)=>{if(createHash('sha256').update(source).digest('hex')!==expected[i])throw Error('Unicode source identity mismatch: '+names[i]);});
const scalar=x=>String.fromCodePoint(parseInt(x,16));
const raw=new Map(),classes={},fold={},white=[];
for(const line of sources[0].trim().split('\n')){const f=line.split(';'),c=scalar(f[0]);if(+f[3])classes[c]=+f[3];if(f[5]&&!f[5].startsWith('<'))raw.set(c,f[5].split(' ').map(scalar).join(''));}
// Hangul decomposition is algorithmic in the Unicode normalization specification.
for(let s=0;s<11172;s++){const l=0x1100+Math.floor(s/588),v=0x1161+Math.floor(s%588/28),t=s%28;raw.set(String.fromCodePoint(0xac00+s),String.fromCodePoint(l,v)+(t?String.fromCodePoint(0x11a7+t):''));}
const expand=c=>raw.has(c)?Array.from(raw.get(c)).map(expand).join(''):c;
const decomposition=Object.fromEntries([...raw.keys()].map(c=>[c,expand(c)]));
for(const line of sources[1].split('\n')){const f=line.split('#')[0].trim().split(';').map(x=>x.trim());if(['C','F'].includes(f[1]))fold[scalar(f[0])]=f[2].split(' ').map(scalar).join('');}
for(const line of sources[2].split('\n')){const [range,property]=line.split('#')[0].split(';').map(x=>x.trim());if(property!=='White_Space')continue;const [a,b=a]=range.split('..').map(x=>parseInt(x,16));for(let cp=a;cp<=b;cp++)white.push(String.fromCodePoint(cp));}
const data={version:'unicode16-nfd-fold-nfd-v1',decomposition,fold,classes,white:white.join('')};
const encoded=JSON.stringify(data);const digest=createHash('sha256').update(encoded).digest('hex');
await writeFile(new URL('src/markdown/search-unicode.json',root),encoded+'\n');
// Double-quoted JSON string syntax is also accepted for an Incan string literal.
await writeFile(new URL('src/markdown/search_unicode_data.incn',root),'"""Generated Unicode16 search data; see tools/unicode/LICENSE.txt and provenance.json."""\n\n\npub def search_unicode_json() -> str:\n    """Return pinned normalization tables without runtime files or host Unicode APIs."""\n    return '+JSON.stringify(encoded)+'\n\n\npub def search_unicode_identity() -> str:\n    """Bind the normalization algorithm and exact data into every search projection."""\n    return "unicode16-nfd-fold-nfd-v1:'+digest+'"\n');
await writeFile(new URL('tools/unicode/provenance.json',root),JSON.stringify({version:'16.0.0',license:'LICENSE.txt',files:Object.fromEntries(names.map((name,i)=>[name,{url:'https://www.unicode.org/Public/16.0.0/ucd/'+name,sha256:createHash('sha256').update(sources[i]).digest('hex')}])),tableSha256:digest,tableBytes:Buffer.byteLength(encoded),entries:{decomposition:Object.keys(decomposition).length,fold:Object.keys(fold).length,classes:Object.keys(classes).length}},null,2)+'\n');
console.log({tableBytes:Buffer.byteLength(encoded),digest});
