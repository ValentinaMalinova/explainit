import assert from 'node:assert/strict';
import '../experiment-engine.js';
import handler from '../api/ask.js';
const e=globalThis.ExplainItExperiments;
const clone=()=>structuredClone(e.demo);
const spec=e.sanitize(clone());assert.ok(spec);const r=e.prepare(spec);assert.equal(r.calculate({w:3,h:8}).area,24);assert.equal(r.calculate({w:5,h:8}).perim,26);assert.equal(r.curves({w:3,h:8})[0].points[80].y,80);assert.equal(r.geometry(r.calculate({w:3,h:8}))[0].coords[2],18);
for(const invalid of ['alert(1)','w constructor','w 1 1','w /','w 0 /','w h * 1 + +','w window +','w 1e99 *']){const s=clone();s.metrics[0].formula=invalid;assert.equal(e.sanitize(s),null,invalid);}
for(const mutate of [s=>s.controls[0].step=0,s=>s.controls[0].max=1e9,s=>s.controls[0].value=100,s=>s.controls[0].id='__proto__',s=>s.controls[1].id=s.controls[0].id,s=>s.shapes[0].kind='script',s=>s.series[0].metric='missing',s=>s.controls.push(...Array(5).fill(s.controls[0]))]){const s=clone();mutate(s);assert.equal(e.sanitize(s),null);}
const singular=clone();singular.metrics[0].formula='1 w 1 - /';const clean=e.sanitize(singular);assert.ok(clean);assert.ok(Number.isNaN(e.prepare(clean).calculate({w:1,h:2}).area));
const oldFetch=globalThis.fetch;process.env.GEMINI_API_KEY='mock-not-a-real-key';let request;
let result={title:'Тест',text:'Обяснение',steps:['Стъпка'],visualization:{id:'none',values:[]},experiment:clone()};
globalThis.fetch=async(url,options)=>{request=JSON.parse(options.body);assert.equal(options.headers['x-goog-api-key'],'mock-not-a-real-key');return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]})};};
const call=async(body,method='POST')=>{const res={code:0,payload:null,setHeader(){},status(code){this.code=code;return this;},json(payload){this.payload=payload;return this;}};await handler({method,body},res);return res;};
let res=await call({question:'Каква е площта?',generateExperiment:true});assert.equal(res.code,200);assert.ok(res.payload.experiment);assert.ok(request.generationConfig.responseSchema.properties.experiment);result.experiment.metrics[0].formula='alert(1)';res=await call({question:'Каква е площта?',generateExperiment:true});assert.equal(res.code,200);assert.equal(res.payload.experiment,null);assert.equal(res.payload.text,'Обяснение');res=await call({question:'Каква е площта?'});assert.equal(res.payload.experiment,null);assert.ok(!request.generationConfig.responseSchema.properties.experiment);assert.equal((await call({question:''})).code,400);assert.equal((await call({},'GET')).code,405);delete process.env.GEMINI_API_KEY;assert.equal((await call({question:'test'})).code,503);globalThis.fetch=oldFetch;console.log('Engine and mocked endpoint tests passed.');
