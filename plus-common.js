'use strict';
/* Shared, local-only learning notebook. No passwords or accounts. */
(() => {
  const KEY='explainit-discoveries-v2';
  const LIMIT=80;
  function read(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(saved)?saved.filter(x=>x&&typeof x.id==='string'):[];}catch{return [];}}
  function write(items){try{localStorage.setItem(KEY,JSON.stringify(items.slice(0,LIMIT)));return true;}catch{return false;}}
  function saved(id){return read().some(x=>x.id===id);}
  function put(item){
    if(!item||!item.id||!item.title)return false;
    const trimmed={id:String(item.id).slice(0,350),kind:item.kind==='experiment'?'experiment':'answer',title:String(item.title).slice(0,180),question:String(item.question||'').slice(0,300),text:String(item.text||'').slice(0,1300),steps:Array.isArray(item.steps)?item.steps.slice(0,5).map(x=>String(x).slice(0,450)):[],url:String(item.url||'').slice(0,350),added:new Date().toISOString()};
    if(item.generated){const spec=window.ExplainItExperiments?.sanitize(item.generated);if(!spec)return false;trimmed.generated=spec;trimmed.demo=item.demo===true;trimmed.local=item.local===true;const a=item.answer||{};trimmed.answer={title:String(a.title||item.title).slice(0,160),text:String(a.text||item.text||'').slice(0,1500),steps:Array.isArray(a.steps)?a.steps.slice(0,5).map(x=>String(x).slice(0,400)):[]};}
    return write([trimmed,...read().filter(x=>x.id!==trimmed.id)]);
  }
  function remove(id){return write(read().filter(x=>x.id!==id));}
  function toggle(item){return saved(item.id)?(remove(item.id),'removed'):(put(item)?'added':'failed');}
  const topics=()=>window.ExplainItTopics||[];
  function normal(s){return String(s||'').toLocaleLowerCase('bg-BG').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();}
  function findTopic(title){return topics().find(t=>normal(t.title)===normal(title))||null;}
  window.ExplainItStore={list:read,has:saved,save:put,remove,toggle,topics,findTopic,normalize:normal};
})();
