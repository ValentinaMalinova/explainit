'use strict';
(() => {
  const engine=window.ExplainItExperiments,root=document.querySelector('#generatedExperiment'),notice=document.querySelector('#generatedNotice');
  if(!engine||!root)return;
  const colors={green:'#84b849',blue:'#4b9fcf',gold:'#dfa34e',violet:'#a58de1',red:'#df7777',muted:'#94a397'};
  const ns='http://www.w3.org/2000/svg';
  const make=(tag,cl,txt)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e;};
  const svg=(tag,attrs={},txt)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt!==undefined)e.textContent=txt;return e;};
  const fmt=engine.fmt, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  let stop=()=>{};
  function clear(){stop();stop=()=>{};root.replaceChildren();root.hidden=true;notice.hidden=true;notice.textContent='';}
  function message(t){notice.textContent=t||'';notice.hidden=!t;}
  function render(raw,options={}){
    clear();const spec=engine.sanitize(raw);if(!spec)return false;
    const runtime=engine.prepare(spec),defaults=Object.fromEntries(spec.controls.map(c=>[c.id,c.value])),values={...defaults};
    const source=options.source==='demo'?'Готова демонстрация':options.source==='saved'?(options.demo?'Запазена демонстрация':'Запазен AI модел'):'Нов модел от AI';
    const header=make('div','viz-heading'),group=make('div');group.append(make('p','viz-kicker','✦ '+(options.source==='demo'?'ДЕМОНСТРАЦИЯ НА ГЕНЕРАТОРА':'ЕКСПЕРИМЕНТ ПО ТВОЯ ВЪПРОС')),make('h4','viz-title',spec.title));header.append(group,make('span','viz-source',source));
    const layout=make('div','viz-layout'),display=make('div','viz-display'),controls=make('div','viz-controls');
    const scene=spec.shapes.length?svg('svg',{viewBox:'0 0 400 250',class:'viz-stage',role:'img','aria-label':'Схематичен модел: '+spec.title}):null;
    const chart=spec.series.length?svg('svg',{viewBox:'0 0 400 240',class:'viz-stage',role:'img','aria-label':'Графика: '+spec.title}):null;
    if(scene)display.append(scene);if(chart){display.append(chart);const legend=make('div','gen-legend');for(const s of spec.series){const item=make('span'),dot=make('i');dot.style.backgroundColor=colors[s.color];item.append(dot,document.createTextNode(spec.metrics.find(m=>m.id===s.metric).label+(spec.metrics.find(m=>m.id===s.metric).unit?' ('+spec.metrics.find(m=>m.id===s.metric).unit+')':'')));legend.append(item);}display.append(legend);}
    const metrics=make('div','viz-metrics'),metricEls=spec.metrics.map(m=>{const item=make('div','viz-metric'),label=make('span','',m.label),val=make('strong');item.append(label,val);metrics.append(item);return [m,val];});display.append(metrics);
    controls.append(make('p','viz-kicker','ПРОМЕНИ НАСТРОЙКИТЕ'));
    let timer=null,playing=false;
    const refs=spec.controls.map((c,i)=>{const field=make('div','viz-field'),label=make('label','viz-field-label',c.label),out=make('output','viz-value'),input=make('input','viz-range');input.type='range';input.id=`gen-control-${i}`;input.min=c.min;input.max=c.max;input.step=c.step;input.value=c.value;label.htmlFor=input.id;out.htmlFor=input.id;label.append(out);field.append(label,input);controls.append(field);input.addEventListener('input',()=>{pause();values[c.id]=Number(input.value);update();});return [c,input,out];});
    const actions=make('div','viz-buttons'),reset=make('button','plus-btn','↻ Нулирай'),play=make('button','plus-btn','▶ Промени автоматично'),save=make('button','plus-btn','☆ Запази експеримента');for(const b of [reset,play,save])b.type='button';actions.append(reset,play,save);controls.append(actions);
    const status=make('p','gen-status');status.setAttribute('role','status');controls.append(status);
    function pause(){playing=false;if(timer!==null)clearInterval(timer);timer=null;play.textContent='▶ Промени автоматично';play.setAttribute('aria-pressed','false');}
    stop=pause;play.setAttribute('aria-pressed','false');
    play.addEventListener('click',()=>{if(playing){pause();return;}const c=spec.controls.find(c=>c.id===spec.xControl)||spec.controls[0];playing=true;play.textContent='Ⅱ Пауза';play.setAttribute('aria-pressed','true');timer=setInterval(()=>{const count=Math.round((c.max-c.min)/c.step),idx=Math.round((values[c.id]-c.min)/c.step);const next=idx+Math.max(1,Math.ceil(count/60));values[c.id]=next>count?c.min:Number((c.min+next*c.step).toPrecision(12));update();},120);});
    reset.addEventListener('click',()=>{pause();Object.assign(values,defaults);status.textContent='Началните настройки са възстановени.';update();});
    save.addEventListener('click',()=>{pause();const store=window.ExplainItStore;const snapshot={...spec,controls:spec.controls.map(c=>({...c,value:values[c.id]}))};const id=options.savedId||('generated:'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8));const ok=store?.save({id,kind:'experiment',title:spec.title,text:spec.description,question:options.question||spec.title,generated:snapshot,demo:options.source==='demo'||options.demo===true,answer:{title:options.title,text:options.text,steps:options.steps}});if(ok){options.savedId=id;status.textContent='Запазено в „Моите открития“. Можеш да го отвориш и без AI.';save.textContent='✓ Обнови запазеното';}else status.textContent='Не успях да запазя експеримента. Провери дали стойностите са допустими и дали браузърът разрешава запазване.';});
    layout.append(display,controls);root.append(header,make('p','viz-description',spec.description),layout);
    if(spec.challenge){const challenge=make('div','gen-challenge');challenge.append(make('strong','','Твоята задача'),make('span','',spec.challenge));root.append(challenge);}
    root.append(make('p','viz-note','ⓘ '+spec.assumptions+' '+(options.source==='demo'||options.demo?'Това е предварително подготвена демонстрация, не нов AI отговор.':'AI моделът е учебно приближение. Формулите може да съдържат неточности; сравни ги с учебен източник.')));
    function drawScene(env){scene.replaceChildren();scene.append(svg('rect',{x:0,y:0,width:400,height:250,fill:'transparent'}));const X=n=>75+clamp(n,0,100)*2.5,Y=n=>clamp(n,0,100)*2.5;for(const s of runtime.geometry(env)){const [x,y,a,b]=s.coords,col=colors[s.color];let node;if(s.kind==='circle')node=svg('circle',{cx:X(x),cy:Y(y),r:clamp(a,0,50)*2.5,fill:col,'fill-opacity':.7,stroke:col,'stroke-width':1.5});else if(s.kind==='rect')node=svg('rect',{x:X(x),y:Y(y),width:Math.min(Y(a),325-X(x)),height:Math.min(Y(b),250-Y(y)),rx:2,fill:col,'fill-opacity':.65,stroke:col,'stroke-width':1.5});else node=svg('line',{x1:X(x),y1:Y(y),x2:X(a),y2:Y(b),stroke:col,'stroke-width':3,'stroke-linecap':'round'});scene.append(node);if(s.label)scene.append(svg('text',{x:clamp(X(x),8,392),y:clamp(Y(y)-6,13,240),'text-anchor':X(x)>280?'end':'start'},s.label));}}
    function drawChart(env){chart.replaceChildren();const curves=runtime.curves(env),valid=curves.flatMap(s=>s.points.map(p=>p.y)).filter(Number.isFinite);const c=spec.controls.find(c=>c.id===spec.xControl);const left=62,right=385,top=18,bottom=192;if(!valid.length){chart.append(svg('text',{x:200,y:110,'text-anchor':'middle'},'Няма определени стойности'));return;}
      let ymin=Math.min(...valid),ymax=Math.max(...valid);if(ymin===ymax){const pad=Math.max(1,Math.abs(ymin)*.1);ymin-=pad;ymax+=pad;}const X=x=>left+(x-c.min)/(c.max-c.min)*(right-left),Y=y=>bottom-(y-ymin)/(ymax-ymin)*(bottom-top);
      for(let i=0;i<=4;i++){const y=top+(bottom-top)*i/4;chart.append(svg('line',{x1:left,y1:y,x2:right,y2:y,class:'gen-grid'}),svg('text',{x:left-6,y:y+4,'text-anchor':'end',class:'gen-label'},fmt(ymax-(ymax-ymin)*i/4)));const x=left+(right-left)*i/4;chart.append(svg('text',{x,y:bottom+14,'text-anchor':'middle',class:'gen-label'},fmt(c.min+(c.max-c.min)*i/4)));}
      chart.append(svg('line',{x1:left,y1:top,x2:left,y2:bottom,class:'gen-axis'}),svg('line',{x1:left,y1:bottom,x2:right,y2:bottom,class:'gen-axis'}),svg('text',{x:(left+right)/2,y:232,'text-anchor':'middle',class:'gen-label'},c.label+(c.unit?' ('+c.unit+')':'')));
      for(const s of curves){let d='',next=true;for(const p of s.points){if(!Number.isFinite(p.y)){next=true;continue;}d+=(next?'M':'L')+X(p.x).toFixed(2)+' '+Y(p.y).toFixed(2)+' ';next=false;}chart.append(svg('path',{d,fill:'none',stroke:colors[s.color],'stroke-width':2.5}));const current=env[s.metric];if(Number.isFinite(current)&&current>=ymin&&current<=ymax)chart.append(svg('circle',{cx:X(env[c.id]),cy:Y(current),r:4.5,fill:colors[s.color],stroke:'var(--bg)','stroke-width':1.5}));}}
    function update(){const env=runtime.calculate(values);for(const [c,input,out] of refs){input.value=values[c.id];out.textContent=fmt(values[c.id])+(c.unit?' '+c.unit:'');}for(const [m,val] of metricEls){val.textContent=Number.isFinite(env[m.id])?fmt(env[m.id])+(m.unit?' '+m.unit:''):'Неопределено';}if(scene)drawScene(env);if(chart)drawChart(env);}
    root.hidden=false;update();return true;
  }
  window.ExplainItGenerated={clear,render,message};
})();
