/* Unicode data license (applies to the embedded normalization tables):
UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 1991-2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.
*/
/* Pallay ranked-search target. Policy and Unicode data are emitted by Incan. */
(function (host, tables, identity) {
  'use strict';
  const outcome = (status, hits = []) => ({status, hits});
  const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const scalarText = value => typeof value === 'string' && !/[\uD800-\uDFFF]/u.test(value);
  const route = value => scalarText(value) && value.startsWith('/') && !value.startsWith('//') && !/[\u0000-\u0020\\?#"<>]/u.test(value);
  const integer = (value, low, high) => Number.isSafeInteger(value) && value >= low && value <= high;
  function valid(plan) {
    return plan && plan.schema === 'pallay.ranked-search.v1' && plan.normalization === identity &&
      integer(plan.maxQuery, 1, 2000) && integer(plan.limit, 0, 10000) &&
      integer(plan.excerptLength, 0, 10000) && integer(plan.contextLength, 0, 10000) &&
      plan.weights && ['title','body','heading'].every(key => integer(plan.weights[key], 0, 1000000)) &&
      Array.isArray(plan.entries) && plan.entries.every(entry => entry && route(entry.route) && scalarText(entry.title) && scalarText(entry.text) && Array.isArray(entry.headings) && entry.headings.length <= 10000 && entry.headings.every(scalarText)) &&
      new Set(plan.entries.map(entry => entry.route)).size === plan.entries.length;
  }
  function expand(value, mapping, reorder) {
    const characters = [], origins = [];
    value.characters.forEach((character, index) => {
      for (const part of owns(mapping, character) ? mapping[character] : character) {
        characters.push(part); origins.push(value.origins[index]);
        const order = tables.classes[part] || 0;
        let at = characters.length - 1;
        while (reorder && order > 0 && at > 0 && (tables.classes[characters[at-1]] || 0) > order) {
          [characters[at-1], characters[at]] = [characters[at], characters[at-1]];
          [origins[at-1], origins[at]] = [origins[at], origins[at-1]];
          at--;
        }
      }
    });
    return {characters, origins};
  }
  function normalized(text) {
    const characters = Array.from(text), original = {characters, origins:characters.map((_, i) => i)};
    return expand(expand(expand(original, tables.decomposition, true), tables.fold, false), tables.decomposition, true);
  }
  function evaluate(plan, query) {
    try {
      if (!tables || !valid(plan) || !scalarText(query)) return outcome('unavailable');
      if (Array.from(query).length > plan.maxQuery) return outcome('invalid');
      const terms = normalized(query).characters.map(c => tables.white.includes(c) ? ' ' : c).join('').split(' ').filter(Boolean);
      if (!terms.length) return outcome('idle');
      const candidates = [];
      for (const entry of plan.entries) {
        const title = normalized(entry.title).characters.join(''), display = entry.text.replaceAll('\n',' ');
        const normalizedText = normalized(display), text = normalizedText.characters.join('');
        const headings = entry.headings.map(heading => normalized(heading).characters.join(''));
        let score = 0, matches = true;
        for (const term of terms) {
          if (!title.includes(term) && !text.includes(term)) matches = false;
          if (title.includes(term)) score += plan.weights.title;
          if (text.includes(term)) score += plan.weights.body;
          for (const heading of headings) if (heading.includes(term)) score += plan.weights.heading;
        }
        if (matches) {
          const prefix = text.split(terms[0])[0];
          const at = text.includes(terms[0]) ? normalizedText.origins[Array.from(prefix).length] : 0;
          const beginning = Math.max(0, at-plan.contextLength);
          candidates.push({route:entry.route, title:entry.title, excerpt:Array.from(display).slice(beginning, beginning+plan.excerptLength).join(''), score});
        }
      }
      // Explicit original index is the tie-breaker, independent of host sort stability.
      const hits = candidates.map((hit,index)=>({hit,index})).sort((a,b)=>b.hit.score-a.hit.score || a.index-b.index).slice(0,plan.limit).map(value=>value.hit);
      return outcome(hits.length ? 'results' : 'empty', hits);
    } catch (_) { return outcome('unavailable'); }
  }
  function transition(result, selected, operation) {
    const empty = {selected:'',navigate:''};
    if (!result || result.status !== 'results' || !Array.isArray(result.hits) || !result.hits.length || operation === 'clear') return empty;
    const routes = result.hits.map(hit=>hit.route);
    if (!routes.every(route) || !['next','previous','activate'].includes(operation)) return empty;
    let index = routes.indexOf(selected);
    if (operation === 'activate') return index >= 0 ? {selected,navigate:selected} : empty;
    index = operation === 'next' ? Math.min(index+1,routes.length-1) : Math.max(0,index-1);
    return {selected:routes[index],navigate:''};
  }
  function mount(plan, document) {
    const bindings = plan && plan.bindings;
    if (!bindings || !['input','results','status','count'].every(key=>typeof bindings[key]==='string' && bindings[key])) return null;
    if (new Set(['input','results','status','count'].map(key=>bindings[key])).size !== 4 || !bindings.messages || !['idle','empty','invalid','unavailable','results'].every(key=>typeof bindings.messages[key]==='string')) return null;
    const input=document.getElementById(bindings.input), results=document.getElementById(bindings.results), status=document.getElementById(bindings.status), count=document.getElementById(bindings.count);
    if (!input || input.tagName !== 'INPUT' || !results || !status || !count) return null;
    let current=outcome('idle'), selected='', anchors=[];
    input.setAttribute('aria-controls',bindings.results);
    status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const notices=bindings.messages;
    function render() {
      current=evaluate(plan,input.value);selected='';anchors=[];
      status.textContent=notices[current.status].replaceAll('{count}',String(current.hits.length)).replaceAll('{limit}',String(plan.maxQuery));
      count.textContent=current.status==='results' ? String(current.hits.length) : '';
      if(current.status==='unavailable') return; // Keep the published, ordinary-link fallback.
      results.replaceChildren();
      for(const hit of current.hits) {
        const item=document.createElement('li'), heading=document.createElement('h2'), anchor=document.createElement('a'), excerpt=document.createElement('p');
        anchor.setAttribute('href',hit.route);anchor.textContent=hit.title;excerpt.textContent=hit.excerpt;
        anchor.addEventListener('focus',()=>{selected=hit.route;});
        heading.append(anchor);item.append(heading,excerpt);results.append(item);anchors.push(anchor);
      }
    }
    function keydown(event) {
      if(event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const operation={ArrowDown:'next',ArrowUp:'previous',Escape:'clear',Enter:'activate'}[event.key];
      if(!operation) return;
      if(event.key==='Enter' && event.target!==input) return; // Native link activation remains intact.
      const next=transition(current,selected,operation);selected=next.selected;
      if(operation==='activate') {
        const anchor=anchors.find(anchor=>anchor.getAttribute('href')===next.navigate);
        if(anchor){event.preventDefault();anchor.click();}
        return;
      }
      if(operation==='clear'){event.preventDefault();input.focus();return;}
      const anchor=anchors.find(anchor=>anchor.getAttribute('href')===selected);
      if(anchor){event.preventDefault();anchor.focus();}
    }
    input.addEventListener('input',render);input.addEventListener('keydown',keydown);results.addEventListener('keydown',keydown);
    input.disabled=!valid(plan);
    const form=input.form;
    const submit=form && form.querySelector('button[type=submit],button:not([type])');
    if(submit) submit.disabled=input.disabled;
    if(form) form.addEventListener('submit',event=>{event.preventDefault();render();});
    render();
    return {getOutcome:()=>current,getSelection:()=>selected,refresh:render};
  }
  host.PallaySearch={evaluate,transition,mount};
  if(host.document) {
    const node=host.document.getElementById('pallay-search-plan');
    if(node) {
      try {
        const plan=JSON.parse(node.textContent), input=host.document.getElementById(plan.bindings.input);
        const initial=new URLSearchParams(host.location.search).get('q');
        if(input && initial!==null) input.value=initial;
        mount(plan,host.document);
      } catch (_) { /* Existing browse links remain available if the plan cannot load. */ }
    }
  }
})(globalThis,globalThis.PallaySearchUnicode,globalThis.PallaySearchUnicodeIdentity);
