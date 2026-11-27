'use strict';
(()=>{
  const store=window.ExplainItStore,$=s=>document.querySelector(s);let filter='all';
  function element(t,c,text){const e=document.createElement(t);if(c)e.className=c;if(text!==undefined)e.textContent=text;return e;}
  function render(){const items=store.list(),grid=$('#savedGrid');grid.replaceChildren();
    $('#savedAnswersCount').textContent=items.filter(x=>x.kind==='answer').length;
    $('#savedExperimentsCount').textContent=items.filter(x=>x.kind==='experiment').length;
    try{$('#missionsDoneCount').textContent=JSON.parse(localStorage.getItem('explainit-lab-missions-v1')||'[]').length;}catch{$('#missionsDoneCount').textContent='0';}
    const visible=items.filter(item=>filter==='all'||item.kind===filter);$('#savedEmpty').hidden=visible.length>0;
    visible.forEach(item=>{const card=element('article','plus-saved-card');const badge=element('p','plus-label',item.generated?(item.demo?'✳ ДЕМО ЕКСПЕРИМЕНТ':item.local?'✳ РЕЗЕРВЕН МОДЕЛ':'✦ AI ЕКСПЕРИМЕНТ'):item.kind==='experiment'?'✳ ЕКСПЕРИМЕНТ':'✦ ОБЯСНЕНИЕ'),title=element('h3','',item.title);const excerpt=element('p','',item.text.slice(0,220)+(item.text.length>220?'…':''));
      const actions=element('div','plus-card-actions'),open=element('a','plus-btn','Отвори ↗');
      const originalUrl=item.kind==='experiment'?item.url:`index.html?question=${encodeURIComponent(item.question||item.title)}#ask`;
      // Do not navigate to untrusted protocols from previously stored data.
      open.href=/^(lab\.html\?experiment=[a-z0-9-]+|topic\.html\?topic=(space|earth|tech))$/i.test(originalUrl)||item.kind==='answer'?originalUrl:'lab.html';
      if(item.generated)open.href='index.html?savedExperiment='+encodeURIComponent(item.id)+'#ask';
      const remove=element('button','plus-btn','Премахни');remove.type='button';remove.addEventListener('click',()=>{store.remove(item.id);render();});
      actions.append(open,remove);card.append(badge,title,excerpt,actions);grid.append(card);
    });
  }
  document.querySelectorAll('[data-saved-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.savedFilter;document.querySelectorAll('[data-saved-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
  render();
})();
