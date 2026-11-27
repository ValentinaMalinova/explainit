'use strict';
/* Extra learning tools for the answer panel; original rendering is preserved. */
(() => {
  const $=selector=>document.querySelector(selector);
  const store=window.ExplainItStore;
  const topicList=window.ExplainItTopics||[];
  const container=$('#answerEnhancements');
  if(!container||!store)return;
  let active=null,renderVersion=0,quizVersion=0;
  const examples=[
    'Например, когато отвориш навигацията, телефонът сравнява сигнали от няколко GPS спътника, за да постави точка върху картата.',
    'При залез слънчевата светлина преминава през повече въздух. Голяма част от синята светлина се разсейва по пътя и небето близо до Слънцето изглежда по-червено.',
    'При активен вулкан магмата може да се придвижи нагоре, а разширяващите се газове да допринесат за изригването.',
    'Ако звезда обикаля около невидим много масивен обект, движението ѝ може да подсказва, че там има черна дупка.',
    'Когато две части на земната кора се движат покрай разлом и напрежението внезапно се освободи, усещаме земетресение.',
    'След дъжд, ако Слънцето е зад теб и капчиците пред теб, може да забележиш дъга.',
    'Когато в България е лято, Северното полукълбо е наклонено повече към Слънцето и получава по-пряка светлина.',
    'Когато се отдалечиш от рутера или между него и телефона има стени, Wi-Fi сигналът може да отслабне.',
    'Когато тичаш, сърцето ускорява ритъма си, за да изпомпва повече кръв към работещите мускули.',
    'Ако пуснеш два предмета от една височина във вакуум, те падат с еднакво ускорение, независимо от масата си.',
    'Постави растение близо до прозорец: то използва светлината, водата и въглеродния диоксид в процеса на фотосинтеза.',
    'При батерия и крушка в затворена верига може да протече ток. Ако съпротивлението нарасне при същото напрежение, токът намалява.',
    'Когато телефонът разпознава реч, AI модел обработва звук и определя кои думи най-вероятно са казани.',
    'Ако от 20 въпроса отговориш вярно на 15, това са 75% от въпросите.',
    'Астрономите могат да откриват черни дупки по влиянието им върху близки звезди и газ.',
    'Силната парола и двуфакторната защита затрудняват неоторизирания достъп до онлайн профил.',
    'Когато отвориш уебстраница, устройството ти изпраща заявка към сървър, който връща необходимите данни.',
    'Земята обикаля около Слънцето, а Луната — около Земята. И двете движения се влияят от гравитацията.',
    'В тъмна вечер Луната се вижда, защото слънчевата светлина се отразява от нейната повърхност.',
    'При слънчево затъмнение Луната застава между нас и Слънцето и закрива част от слънчевия диск.',
    'Светлината от много далечна звезда може да пътува години, преди да стигне до телескопа ни.',
    'Тиранозавърът е живял в края на периода креда, много преди появата на хората.',
    'Ако наследствена особеност помага на организмите да оцеляват и да оставят поколение, с поколенията тя може да стане по-честа.',
    'Буквите A, T, C и G в ДНК образуват последователности, които носят наследствена информация.',
    'Бактериите в киселото мляко участват във ферментацията — не всички бактерии са вредни.',
    'Вирусът на настинката използва клетки на гостоприемника, за да създаде нови вирусни частици.',
    'Когато тялото се срещне с познат причинител, имунната система може да реагира по-бързо благодарение на имунната памет.',
    'При вдишване въздухът достига белите дробове, където кислородът преминава в кръвта.',
    'Когато научаваш ново умение, мозъкът променя връзките между нервните клетки.',
    'По време на сън мозъкът продължава да е активен и може да създава сънища.',
    'Лимоновият сок е киселинен и има pH под 7, а чистата вода при обичайни условия е близо до 7.',
    'Една капка вода се състои от огромен брой молекули H₂O, изградени от атоми на водород и кислород.',
    'Дървено кубче може да плава във вода, защото средната му плътност е по-малка от плътността на водата.',
    'При китара вибриращата струна предизвиква трептения на въздуха, които достигат до ухото като звук.',
    'Европа и Азия често се разглеждат като два континента, въпреки че са част от една голяма суша.',
    'На избори гражданите могат да избират свои представители, които участват във вземането на обществени решения.',
    'Когато напишеш код за сортиране, компютърът изпълнява последователни инструкции, за да подреди числата.'
  ];
  const related={0:[7,16,12],1:[5,6,33],2:[4,34,6],3:[9,17,20],4:[2,34,6],5:[1,33,31],6:[17,18,1],7:[0,16,15],8:[27,26,28],9:[17,3,32],10:[6,22,30],11:[31,36,12],12:[36,16,15],13:[36,32,31],14:[9,17,20],15:[16,7,12],16:[7,0,15],17:[18,19,9],18:[17,19,6],19:[18,17,20],20:[17,3,19],21:[22,34,23],22:[21,23,10],23:[22,24,26],24:[25,26,23],25:[24,26,23],26:[24,25,8],27:[8,28,26],28:[29,8,27],29:[28,27,8],30:[31,10,32],31:[11,30,32],32:[9,31,13],33:[5,31,7],34:[4,21,6],35:[36,13,16],36:[12,16,13]};
  function el(tag,cl,txt){const node=document.createElement(tag);if(cl)node.className=cl;if(txt!==undefined)node.textContent=txt;return node;}
  function status(msg){const p=$('#plusToast');if(!p)return;p.textContent=msg;p.hidden=false;window.clearTimeout(status.timer);status.timer=window.setTimeout(()=>p.hidden=true,2800);}
  function answerId(question){return 'ans:'+store.normalize(question).slice(0,160);}
  function createTemplate(){
    container.innerHTML=`
      <div class="plus-content">
        <div><p class="plus-label">ОБЯСНЕНИЕТО Е В ТВОИ РЪЦЕ</p><div class="plus-actions" role="group" aria-label="Избери начин на обяснение">
          <button class="plus-btn" type="button" data-explain="simple" aria-pressed="true">✦ По-просто</button>
          <button class="plus-btn" type="button" data-explain="example" aria-pressed="false">☼ С пример</button>
          <button class="plus-btn" type="button" data-explain="detail" aria-pressed="false">▤ По-подробно</button>
          <button class="plus-btn" type="button" id="plusSave">☆ Запази</button>
        </div></div>
        <div class="plus-panel" id="plusModePanel" hidden role="status" aria-live="polite"></div>
        <div><p class="plus-label">ПРОВЕРИ КАКВО НАУЧИ</p><div class="plus-actions"><button class="plus-btn" type="button" id="plusQuizStart">▶ Тест по тази тема (3 въпроса)</button></div></div>
        <div class="plus-quiz" id="plusQuiz" hidden aria-live="polite"></div>
        <div><p class="plus-label">КАРТА НА ЗНАНИЯТА</p><div class="plus-knowledge" id="plusConnections"></div></div>
        <div><p class="plus-label">НАУЧИ ПОВЕЧЕ ОТ ИЗТОЧНИК</p><div id="plusSources"></div></div>
      </div>`;
  }
  async function requestAI(mode,question,context){
    const response=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,mode,context:context.slice(0,1800)})});
    const payload=await response.json();
    if(!response.ok)throw Error(payload.error||'Няма връзка с AI');
    return payload;
  }
  function renderTopicLinks(topic){const root=$('#plusConnections');root.replaceChildren();
    if(!topic){root.append(el('span','plus-mini-tip','За този нов въпрос още няма подбрани връзки. Разгледай общата карта на знанията.'));}
    else (related[topic.id]||[]).forEach(id=>{const data=topicList[id];if(!data)return;const a=el('a','',data.title.replace(/^Какво (е|представлява) /i,'').slice(0,70));a.href=`index.html?question=${encodeURIComponent(data.question)}#ask`;root.append(a);});
    const a=el('a','', 'Виж цялата карта ↗');a.href='knowledge.html';root.append(a);
  }
  function renderSources(topic,isAI){const root=$('#plusSources');root.replaceChildren();if(topic?.source){const a=el('a','plus-source-link',topic.source.name+' ↗');a.href=topic.source.url;a.target='_blank';a.rel='noopener noreferrer';root.append(a);root.append(el('p','plus-source-note','Външен образователен материал по темата. Не е автоматична проверка на генериран от AI отговор.'));
    }else root.append(el('p','plus-source-note','За този въпрос няма предварително проверен конкретен линк. Сравнявай важните факти с надеждни източници.'));
    if(isAI)root.append(el('p','plus-source-note','⚠ Този отговор е генериран от AI и може да съдържа неточности.'));
  }
  function refreshSave(){const b=$('#plusSave');if(!active||!b)return;const added=store.has(answerId(active.question));b.textContent=added?'★ Запазено':'☆ Запази';b.setAttribute('aria-pressed',String(added));}
  function showMode(mode){
    if(!active)return;const original=active;const version=renderVersion;
    container.querySelectorAll('[data-explain]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.explain===mode)));
    const panel=$('#plusModePanel');panel.replaceChildren();
    if(mode==='simple'){panel.hidden=true;return;}
    panel.hidden=false;
    const newLocal=window.ExplainItVisualModels?.offline.find(item=>item.title===original.title && original.source.includes('библиотеката'));
    if(original.topic||newLocal){
      if(mode==='example'){
        panel.append(el('p','',original.topic?examples[original.topic.id]:window.ExplainItVisualModels.examples[newLocal.visualId]));
        panel.append(el('p','plus-meta','Пример от библиотеката на ExplainIt · работи и без интернет'));
      }else{
        panel.append(el('p','',original.text));
        original.steps.forEach((step,i)=>panel.append(el('p','',`${i+1}. ${step}`)));
        panel.append(el('p','plus-meta','Допълнителни стъпки от библиотеката на ExplainIt.'));
      }
      const generate=el('button','plus-btn','✦ Генерирай нов вариант с AI');
      generate.type='button';
      generate.addEventListener('click',async()=>{
        generate.disabled=true;generate.textContent='AI подготвя нов вариант…';
        try{
          const data=await requestAI(mode,original.question,`${original.title}\n${original.text}\n${original.steps.join('\n')}`);
          if(version!==renderVersion||!active||active.question!==original.question)return;
          panel.replaceChildren();panel.append(el('p','',data.text||'Няма получен текст.'));
          (data.steps||[]).forEach((step,i)=>panel.append(el('p','',`${i+1}. ${step}`)));
          panel.append(el('p','plus-meta','Генерирано от AI · възможни са неточности'));
        }catch{
          if(version!==renderVersion)return;
          generate.disabled=false;generate.textContent='✦ Опитай отново с AI';
          status('AI не е достъпен. Библиотечният вариант остава наличен.');
        }
      });
      panel.append(generate);return;
    }
    panel.append(el('p','', 'Генерирам ново обяснение…'));
    requestAI(mode,original.question,`${original.title}\n${original.text}\n${original.steps.join('\n')}`).then(data=>{
      if(version!==renderVersion||!active||active.question!==original.question)return;
      panel.replaceChildren();panel.append(el('p','',data.text||'Няма получен текст.'));
      (data.steps||[]).forEach((step,i)=>panel.append(el('p','',`${i+1}. ${step}`)));
      panel.append(el('p','plus-meta','Ново обяснение, генерирано от AI · провери важните факти'));
    }).catch(()=>{if(version!==renderVersion)return;panel.replaceChildren();panel.append(el('p','', 'AI услугата не е достъпна. Оригиналният отговор остава горе, а за по-подробни стъпки можеш да използваш Лабораторията.'));});
  }
  function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function localQuiz(item){
    if(!item.steps.length)return [];
    const steps=item.steps.slice(0,3);
    const others=(typeof explanations!=='undefined'?explanations:[]).filter(e=>e.title!==item.title&&e.steps?.length&&e.text!==item.text);
    return steps.map((step,i)=>{
      const a=others.filter(e=>store.normalize(e.title)!==store.normalize(item.title) && topicList.find(t=>t.title===e.title)?.category!==item.topic?.category);
      const bad=shuffle(a).slice(0,2).map(e=>e.steps[(i+2)%e.steps.length]);
      if(bad.length<2)return null;
      const options=shuffle([step,...bad]);
      return {question:`Кое твърдение е част от обяснението „${item.title}“?`,options,correct:options.indexOf(step),why:step};
    }).filter(Boolean);
  }
  function verifyQuiz(data){if(!Array.isArray(data))return [];
    return data.slice(0,3).filter(q=>q&&typeof q.question==='string'&&Array.isArray(q.options)&&q.options.length===3&&q.options.every(s=>typeof s==='string')&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<=2)
      .map(q=>({question:q.question.slice(0,200),options:q.options.map(o=>o.slice(0,200)),correct:q.correct,why:String(q.why||'').slice(0,350)}));
  }
  function presentQuiz(questions){if(!active)return;const root=$('#plusQuiz');root.hidden=false;let position=0,score=0;
    function draw(){root.replaceChildren();if(position>=questions.length){root.append(el('p','plus-label','КРАЙ НА ТЕСТА'));root.append(el('h4','',`Резултат: ${score} от ${questions.length}`));root.append(el('p','plus-feedback','Прегледай обяснението и пробвай друг въпрос!'));const again=el('button','plus-btn','↻ Нов тест');again.type='button';again.addEventListener('click',()=>presentQuiz(shuffle(questions)));root.append(again);return;}
      const q=questions[position],heading=el('p','plus-label',`ВЪПРОС ${position+1} ОТ ${questions.length} · ВЕРНИ: ${score}`),title=el('h4','',q.question),options=el('div','plus-quiz-options'),feedback=el('p','plus-feedback','');
      root.append(heading,title,options,feedback);
      q.options.forEach((text,index)=>{const b=el('button','',text);b.type='button';b.addEventListener('click',()=>{if([...options.children].some(x=>x.disabled))return;const correct=index===q.correct;if(correct)score++;
        [...options.children].forEach((opt,j)=>{opt.disabled=true;if(j===q.correct)opt.classList.add('correct');});if(!correct)b.classList.add('incorrect');feedback.textContent=(correct?'Правилно! ':'Не съвсем. ')+(q.why||'');const next=el('button','plus-btn',position===questions.length-1?'Виж резултата →':'Следващ въпрос →');next.type='button';next.addEventListener('click',()=>{position++;draw();});root.append(next);
      });options.append(b);});
    }
    draw();root.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  async function startQuiz(){if(!active)return;const thisItem=active,version=++quizVersion,root=$('#plusQuiz');root.hidden=false;root.replaceChildren();root.append(el('p','', 'Подготвям три въпроса по текущата тема…'));
    if(thisItem.topic||thisItem.steps.length===3){const local=localQuiz(thisItem);if(local.length===3){presentQuiz(local);return;}}
    try{const payload=await requestAI('quiz',thisItem.question,`${thisItem.title}\n${thisItem.text}\n${thisItem.steps.join('\n')}`);
      if(quizVersion!==version)return;const questions=verifyQuiz(payload.questions);if(questions.length!==3)throw Error('Quiz incomplete');presentQuiz(questions);
    }catch{if(quizVersion!==version)return;root.replaceChildren();root.append(el('p','plus-feedback','Няма готови въпроси, а AI услугата не е достъпна. Пробвай тема от библиотеката на ExplainIt.'));}
  }
  container.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;
    if(button.dataset.explain){showMode(button.dataset.explain);return;}
    if(button.id==='plusSave'&&active){const result=store.toggle({id:answerId(active.question),kind:'answer',title:active.title,question:active.question,text:active.text,steps:active.steps});refreshSave();status(result==='added'?'Запазено в „Моите открития“':result==='removed'?'Премахнато от „Моите открития“':'Браузърът не разреши запазването.');return;}
    if(button.id==='plusQuizStart')startQuiz();
  });
  createTemplate();
  window.ExplainItPlus={render({title,text,steps,options,question}){
    renderVersion++;quizVersion++;const valid=title!=='Мисля…'&&title!=='Нещо се обърка'&&!!text;
    container.hidden=!valid;if(!valid){active=null;return;}
    const topic=store.findTopic(title);
    active={title,text,steps:Array.isArray(steps)?steps:[],question:question||title,topic,source:options.source||''};
    $('#plusQuiz').hidden=true;$('#plusQuiz').replaceChildren();$('#plusModePanel').hidden=true;
    container.querySelectorAll('[data-explain]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.explain==='simple')));
    refreshSave();renderTopicLinks(topic);renderSources(topic,active.source.includes('генериран'));
  }};
  // Allow direct links from the notebook and the knowledge map.
  const params=new URLSearchParams(window.location.search);
  const savedExperiment=params.get('savedExperiment');
  const param=params.get('question');
  if(savedExperiment){const item=store.list().find(x=>x.id===savedExperiment);if(!item||!openGeneratedSnapshot(item)){renderAnswer('Нещо се обърка','Запазеният експеримент липсва или не е валиден.',[],{source:'Локално запазване'});}}
  else if(param&&param.trim().length>1){const question=param.slice(0,300);$('#questionInput').value=question;showAnswer(question);}
})();
