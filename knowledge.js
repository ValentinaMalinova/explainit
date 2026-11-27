'use strict';
(()=>{
 const topics=window.ExplainItTopics||[],$=q=>document.querySelector(q), categories=['Всички','Космос','Земя','Живот','Физика','Технологии','Общество'];let active='Космос',query='';
 const map=$('#knowledgeMap'),svg=$('#knowledgeLines');
 function linkFor(t){return `index.html?question=${encodeURIComponent(t.question)}#ask`;}
 function filtered(){return topics.filter(t=>(active==='Всички'||t.category===active)&&(!query||t.title.toLocaleLowerCase('bg-BG').includes(query)));}
 function render(){const list=filtered();$('#selectedKnowledge').textContent=`${active} · ${list.length} теми`;
 $('#knowledgeFilters').replaceChildren();categories.forEach(cat=>{const b=document.createElement('button');b.className='plus-btn';b.type='button';b.textContent=cat;b.setAttribute('aria-pressed',String(cat===active));b.addEventListener('click',()=>{active=cat;render();});$('#knowledgeFilters').append(b);});
 map.querySelectorAll('.plus-map-node').forEach(n=>n.remove());svg.replaceChildren();
 list.slice(0,8).forEach((t,i,items)=>{const angle=(i/items.length)*Math.PI*2-Math.PI/2, x=50+37*Math.cos(angle),y=50+35*Math.sin(angle);const b=document.createElement('button');b.className='plus-map-node';b.type='button';b.textContent=t.title;b.style.left=`${x}%`;b.style.top=`${y}%`;b.addEventListener('click',()=>{window.location.href=linkFor(t);});map.append(b);
 const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('d',`M 450 255 L ${x*9} ${y*5.1}`);line.setAttribute('fill','none');line.setAttribute('stroke','var(--accent)');line.setAttribute('stroke-width','1.6');line.setAttribute('opacity','0.36');svg.append(line);
 });
 const all=$('#knowledgeAll');all.replaceChildren();list.forEach(t=>{const a=document.createElement('a');a.href=linkFor(t);a.textContent=t.title;all.append(a);});if(!list.length){const p=document.createElement('p');p.textContent='Няма намерени теми.';all.append(p);}
 }
 $('#knowledgeSearch').addEventListener('input',e=>{query=e.target.value.trim().toLocaleLowerCase('bg-BG');render();});render();
})();
