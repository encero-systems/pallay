/* Target counterpart of markdown.search.select_search. */
(function(host){
  const route=value=>typeof value==='string' && value.startsWith('/') && !value.startsWith('//') && !/[\u0000-\u001F\\?#"<>\uD800-\uDFFF]/u.test(value);
  host.PallaySearchSelection=function(result, selected, operation) {
    const empty = {selected:'',navigate:''};
    if (!result || result.status !== 'results' || !Array.isArray(result.hits) || !result.hits.length || operation === 'clear') return empty;
    const routes = result.hits.map(hit=>hit.route);
    if (!routes.every(route) || !['next','previous','activate'].includes(operation)) return empty;
    let index = routes.indexOf(selected);
    if (operation === 'activate') return index >= 0 ? {selected,navigate:selected} : empty;
    index = operation === 'next' ? Math.min(index+1,routes.length-1) : Math.max(0,index-1);
    return {selected:routes[index],navigate:''};
  };
})(globalThis);
