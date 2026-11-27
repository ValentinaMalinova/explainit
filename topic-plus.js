'use strict';
(()=>{
 const data={space:{title:'Тайните на Вселената',text:'Интерактивна симулация на орбитално движение.'},earth:{title:'Нашата жива планета',text:'Интерактивна симулация на вулкан.'},tech:{title:'Технологии около нас',text:'Интерактивна симулация на Wi-Fi.'}};
 const param=new URLSearchParams(location.search).get('topic'),topic=Object.hasOwn(data,param)?param:'space';
 const store=window.ExplainItStore,button=document.querySelector('#topicSave');if(!store||!button)return;
 const id=`exp:original-${topic}`,item={id,kind:'experiment',title:data[topic].title,text:data[topic].text,url:`topic.html?topic=${topic}`};
 function refresh(){const saved=store.has(id);button.textContent=saved?'★ Запазен експеримент':'☆ Запази експеримента';button.setAttribute('aria-pressed',String(saved));}
 button.addEventListener('click',()=>{store.toggle(item);refresh();});refresh();
})();
