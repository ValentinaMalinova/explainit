/* Shared data-only experiment engine. No eval, Function, HTML or SVG from AI. */
(() => {
  'use strict';
  const MAX = 1e12;
  const colors = ['green','blue','gold','violet','red','muted'];
  const idPattern = /^[a-z][a-z0-9_]{0,19}$/;
  const unary = {sqrt:Math.sqrt,abs:Math.abs,sin:Math.sin,cos:Math.cos,exp:Math.exp,ln:Math.log,log10:Math.log10,round:Math.round,floor:Math.floor,ceil:Math.ceil};
  const binary = {'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>a/b,pow:Math.pow,min:Math.min,max:Math.max};
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const bounded=n=>Number.isFinite(n)&&Math.abs(n)<=MAX;
  const text=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
  const arr=(v,n)=>Array.isArray(v)&&v.length<=n?v:null;
  const fmt=n=>!Number.isFinite(n)?'—':new Intl.NumberFormat('bg-BG',{maximumSignificantDigits:5}).format(n);
  function compile(formula, allowed){
    if(typeof formula!=='string'||formula.length>240)return null;
    const tokens=formula.trim().split(/\s+/);if(!tokens[0]||tokens.length>48)return null;
    let depth=0;const ops=[];
    for(const token of tokens){
      if(own(unary,token)){if(depth<1)return null;ops.push([1,unary[token]]);}
      else if(own(binary,token)){if(depth<2)return null;depth--;ops.push([2,binary[token]]);}
      else if(token==='pi'||token==='e'){depth++;ops.push([0,token==='pi'?Math.PI:Math.E]);}
      else if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(token)&&bounded(Number(token))){depth++;ops.push([0,Number(token)]);}
      else if(allowed.has(token)){depth++;ops.push([3,token]);}
      else return null;
    }
    if(depth!==1)return null;
    return values=>{const stack=[];for(const [type,value] of ops){let n;if(type===0)n=value;else if(type===3)n=values[value];else if(type===1)n=value(stack.pop());else{const b=stack.pop(),a=stack.pop();n=value(a,b);}if(!bounded(n))return NaN;stack.push(n);}return stack[0];};
  }
  function sanitize(raw){
    if(!raw||raw.enabled!==true)return null;
    const title=text(raw.title,100),description=text(raw.description,400),assumptions=text(raw.assumptions,400),challenge=text(raw.challenge,250);
    const input=arr(raw.controls,5),output=arr(raw.metrics,4),shapes=arr(raw.shapes??[],12),series=arr(raw.series??[],3);
    if(!title||!description||!assumptions||!input?.length||!output?.length||!shapes||!series)return null;
    const allowed=new Set(),controls=[],metrics=[],cleanShapes=[],cleanSeries=[];
    for(const c of input){
      if(!c||typeof c.id!=='string'||!idPattern.test(c.id)||allowed.has(c.id)||['pi','e','__proto__','constructor','prototype'].includes(c.id)||own(unary,c.id)||own(binary,c.id))return null;
      const label=text(c.label,60),unit=text(c.unit,20);const {min,max,step,value}=c;
      if(!label||![min,max,step,value].every(bounded)||Math.abs(min)>1e8||Math.abs(max)>1e8||max<=min||step<=0||step>max-min||value<min||value>max)return null;
      const count=(max-min)/step;if(!Number.isFinite(count)||count>10000||count<1||Math.abs(count-Math.round(count))>1e-6)return null;
      const snap=Number((min+Math.round((value-min)/step)*step).toPrecision(12));
      controls.push({id:c.id,label,unit,min,max,step,value:Math.min(max,Math.max(min,snap))});allowed.add(c.id);
    }
    for(const m of output){
      if(!m||typeof m.id!=='string'||!idPattern.test(m.id)||allowed.has(m.id)||['pi','e','__proto__','constructor','prototype'].includes(m.id)||own(unary,m.id)||own(binary,m.id))return null;
      const label=text(m.label,70),unit=text(m.unit,20),formula=text(m.formula,240);
      if(!label||!compile(formula,allowed))return null;
      metrics.push({id:m.id,label,unit,formula});allowed.add(m.id);
    }
    const xControl=controls.some(c=>c.id===raw.xControl)?raw.xControl:'';
    for(const s of series){if(!s||!metrics.some(m=>m.id===s.metric)||cleanSeries.some(m=>m.metric===s.metric))return null;cleanSeries.push({metric:s.metric,color:colors.includes(s.color)?s.color:colors[cleanSeries.length]});}
    for(const s of shapes){
      if(!s||!['circle','rect','line'].includes(s.kind))return null;
      const clean={kind:s.kind,color:colors.includes(s.color)?s.color:'green',label:text(s.label,40)};
      for(const k of ['x','y','a','b']){const f=text(s[k],240);if(!compile(f,allowed))return null;clean[k]=f;}
      cleanShapes.push(clean);
    }
    if(!cleanShapes.length&&!(xControl&&cleanSeries.length))return null;
    if(cleanSeries.length&&!xControl)return null;
    if(new Set(cleanSeries.map(s=>metrics.find(m=>m.id===s.metric).unit)).size>1)return null;
    const spec={enabled:true,title,description,assumptions,challenge,controls,metrics,xControl,series:cleanSeries,shapes:cleanShapes};
    const runtime=prepare(spec);const initial=runtime.calculate(Object.fromEntries(controls.map(c=>[c.id,c.value])));
    if(metrics.some(m=>!bounded(initial[m.id])))return null;
    // Reject scenes with no finite default geometry;
    // runtime still handles singularities at other settings as undefined, not fake zeros.
    if(cleanShapes.length&&!runtime.geometry(initial).length)return null;
    if(cleanSeries.length&&!runtime.curves(initial).some(s=>s.points.filter(p=>bounded(p.y)).length>=2))return null;
    // Reject static 'experiments': require some output or geometry to change.
    const signature=env=>JSON.stringify([metrics.map(m=>env[m.id]),runtime.geometry(env).map(s=>s.coords)]);
    const baseline=signature(initial);
    const changed=controls.some(c=>[c.min,c.max,c.min+(c.max-c.min)/2].some(v=>signature(runtime.calculate({...initial,[c.id]:v}))!==baseline));
    if(!changed)return null;
    return spec;
  }
  function prepare(spec){
    const ids=new Set(spec.controls.map(c=>c.id));const ms=spec.metrics.map(m=>{const fn=compile(m.formula,ids);ids.add(m.id);return [m,fn];});
    const ss=spec.shapes.map(s=>[s,...['x','y','a','b'].map(k=>compile(s[k],ids))]);
    function calculate(values){const env=Object.create(null);for(const c of spec.controls){const n=values[c.id];env[c.id]=bounded(n)?Math.max(c.min,Math.min(c.max,n)):c.value;}for(const [m,f] of ms)env[m.id]=f(env);return env;}
    function geometry(env){return ss.map(([s,...fs])=>({...s,coords:fs.map(f=>f(env))})).filter(s=>s.coords.every(bounded));}
    function curves(values){const x=spec.controls.find(c=>c.id===spec.xControl);if(!x)return [];const samples=Array.from({length:81},(_,i)=>{const val=x.min+(x.max-x.min)*i/80;return {x:val,env:calculate({...values,[x.id]:val})};});return spec.series.map(s=>({...s,points:samples.map(p=>({x:p.x,y:p.env[s.metric]}))}));}
    return {calculate,geometry,curves};
  }
  const demo={enabled:true,title:'Как расте площта на правоъгълника?',description:'Промени ширината и височината. Фигурата и площта се променят веднага; графиката показва зависимостта от ширината.',assumptions:'Идеален правоъгълник, без физически ограничения. Размерите на рисунката са схематични.',challenge:'Направи площ точно 24 cm² по два различни начина.',controls:[{id:'w',label:'Ширина',unit:'cm',min:1,max:10,step:1,value:4},{id:'h',label:'Височина',unit:'cm',min:1,max:10,step:1,value:6}],metrics:[{id:'area',label:'Площ',unit:'cm²',formula:'w h *'},{id:'perim',label:'Периметър',unit:'cm',formula:'w h + 2 *'}],xControl:'w',series:[{metric:'area',color:'green'}],shapes:[{kind:'rect',color:'green',label:'Правоъгълник',x:'50 w 3 * -',y:'50 h 3 * -',a:'w 6 *',b:'h 6 *'}]};
  // Explicit, reviewed fallback for a narrow educational question. Not AI-generated.
  function localFallback(question){
    const q=String(question||'').toLocaleLowerCase('bg-BG').normalize('NFC');
    if(!/\bice\b|ледът|леда|леден|ледът|(?:^|[^\p{L}])лед(?:$|[^\p{L}])/u.test(q) || !/плув|плав|потъ|плътност|float|sink|density/u.test(q) || !/вод|water/u.test(q))return null;
    if(/оръж|взрив|отров|самонараня|убий|бомб|weapon|explos|poison/u.test(q))return null;
    const spec=sanitize({enabled:true,title:'Защо ледът плава във водата?',description:'Промени плътността на твърдото тяло и наблюдавай каква част от него е под водата. При плътност на леда около 0,917 g/cm³ приблизително 91,7% от обема е потопен.',assumptions:'Прясна вода с приблизителна плътност 1 g/cm³, еднородно тяло, без топене и повърхностно напрежение. При равни плътности тялото е в неутрална плавателност. Рисунката е схематична.',challenge:'Настрой 0,917 g/cm³, после 1,000 и 1,100. Сравни потопената част и положението на тялото.',controls:[{id:'rho',label:'Плътност на твърдото тяло',unit:'g/cm³',min:0.85,max:1.15,step:0.001,value:0.917}],metrics:[{id:'fraction',label:'Потопен обем',unit:'%',formula:'rho 1 min 100 *'},{id:'above',label:'Обем над водата',unit:'%',formula:'100 fraction -'}],xControl:'rho',series:[{metric:'fraction',color:'blue'},{metric:'above',color:'gold'}],shapes:[{kind:'rect',color:'blue',label:'Вода',x:'6',y:'48',a:'88',b:'48'},{kind:'rect',color:'muted',label:'Твърдо тяло',x:'38',y:'48 100 fraction - 100 / 30 * - rho 1 - 1000 * 0 max 1 min 18 * +',a:'24',b:'30'},{kind:'line',color:'blue',label:'',x:'6',y:'48',a:'94',b:'48'}]});
    return {spec,title:'Защо ледът плава?',text:'При замръзване водните молекули образуват по-отворена кристална структура. Същата маса заема по-голям обем и плътността намалява. Ледът е по-малко плътен от течната вода, затова плава. Твърдото състояние само по себе си не определя дали едно тяло потъва.',steps:['Масата се запазва, а обемът се увеличава.','Плътността на леда е около 0,917 g/cm³, а на прясната вода — около 1 g/cm³.','При плаване подемната сила уравновесява теглото. Около 92% от обема на леда е под водата.']};
  }
  globalThis.ExplainItExperiments={sanitize,prepare,compile,fmt,demo,localFallback};
})();
