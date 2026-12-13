'use strict';
/* ExplainIt Lab: an independent new page. The existing script.js/topic.js are unchanged. */
(() => {
  const $ = (selector) => document.querySelector(selector);
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const PI = Math.PI;
  const experiments = [
    {id:'original-space',category:'Космос',title:'Тайните на Вселената',description:'Управлявай гравитацията и скоростта, за да задържиш планета в орбита.',icon:'◉',tint:'#403571',original:'space',badge:'ОРИГИНАЛНА СИМУЛАЦИЯ'},
    {id:'original-earth',category:'Земя',title:'Нашата жива планета',description:'Повиши налягането и газовете, за да симулираш изригване на вулкан.',icon:'▲',tint:'#693e27',original:'earth',badge:'ОРИГИНАЛНА СИМУЛАЦИЯ'},
    {id:'original-tech',category:'Технологии',title:'Технологии около нас',description:'Провери как стените, разстоянието и честотата влияят на Wi-Fi сигнала.',icon:'⌁',tint:'#25515a',original:'tech',badge:'ОРИГИНАЛНА СИМУЛАЦИЯ'},
    {id:'rgb',category:'Физика',title:'Смеси светлината',description:'Комбинирай червена, зелена и синя светлина и създай нови цветове.',icon:'◕',tint:'#583a75',fact:'Екраните създават цветове чрез червени, зелени и сини светлинни компоненти. Това е адитивно смесване.',challenge:'Можеш ли да получиш жълто, циан и чисто бяло?',controls:[['r','Червена светлина',0,255,255,1,''],['g','Зелена светлина',0,255,130,1,''],['b','Синя светлина',0,255,60,1,'']]},
    {id:'gravity',category:'Физика',title:'Падащи тела',description:'Виж как ускорението и височината променят времето за падане.',icon:'↓',tint:'#2d546a',fact:'Без съпротивление на въздуха тежки и леки тела падат с еднакво ускорение на едно и също място.',challenge:'Промени гравитацията, без да променяш височината. Какво става с времето?',controls:[['g','Гравитация',1,20,9.8,0.2,' m/s²'],['h','Височина',10,100,50,5,' m']],action:'Пусни падането'},
    {id:'sound',category:'Физика',title:'Нарисувай звук',description:'Регулирай честота и амплитуда и наблюдавай формата на звуковата вълна.',icon:'∿',tint:'#20585c',fact:'Честотата определя височината на тона, а амплитудата е свързана със силата на звука.',challenge:'Направи вълна с много гъсти върхове. Коя настройка промени?',controls:[['freq','Честота',120,1000,360,20,' Hz'],['amp','Амплитуда',5,100,55,5,'%']]},
    {id:'circuit',category:'Технологии',title:'Електрическа верига',description:'Промени напрежението и съпротивлението, за да видиш как се изменя токът.',icon:'ϟ',tint:'#5f4d1f',fact:'Опростеният модел използва закона на Ом: токът е напрежението, разделено на съпротивлението.',challenge:'Увеличи съпротивлението и следи как се променя токът.',controls:[['v','Напрежение',1,12,6,1,' V'],['r','Съпротивление',2,24,8,1,' Ω']]},
    {id:'orbits',category:'Космос',title:'Обиколка около Слънцето',description:'Пусни планета по орбита и промени размера и скоростта на обиколката.',icon:'☼',tint:'#4f3f69',fact:'Това е опростена кинематична визуализация. В реалността скоростта на орбитата зависи и от гравитацията и разстоянието.',challenge:'Направи две бързи обиколки и после намали скоростта.',controls:[['distance','Размер на орбитата',65,170,110,5,''],['speed','Скорост на анимацията',1,10,4,1,'×']]},
    {id:'moon',category:'Космос',title:'Фазите на Луната',description:'Завърти Луната в нейната обиколка и виж как се променя осветената част.',icon:'◑',tint:'#394c72',fact:'Луната не променя формата си. Виждаме различна част от осветената ѝ половина.',challenge:'Открий новолуние, първа четвърт, пълнолуние и последна четвърт.',controls:[['angle','Ъгъл на обиколката',0,360,120,5,'°']]},
    {id:'photosynthesis',category:'Биология',title:'Зелена енергия',description:'Осигури на растението слънчева светлина и вода и виж как се променя растежът.',icon:'❀',tint:'#35592e',fact:'При фотосинтезата растенията използват светлина, вода и въглероден диоксид, за да произвеждат органични вещества и кислород.',challenge:'Открий какво се случва, когато липсва светлина или вода.',controls:[['sun','Слънчева светлина',0,100,75,5,'%'],['water','Наличие на вода',0,100,65,5,'%']]},
    {id:'greenhouse',category:'Земя',title:'Парников ефект',description:'Промени концентрацията на парникови газове и наблюдавай задържането на топлина.',icon:'◍',tint:'#614233',fact:'Парниковите газове поглъщат и излъчват инфрачервено лъчение. Моделът показва тенденция, не точна температура.',challenge:'Намали и увеличи газовете. Как се променят топлинните стрелки?',controls:[['gases','Парникови газове (условно)',0,100,35,5,'%']]},
    {id:'tectonics',category:'Земя',title:'Танцът на плочите',description:'Пробвай три вида движение на тектонични плочи.',icon:'⟁',tint:'#615039',fact:'Движението на тектоничните плочи може да води до планини, земетресения и образуване на нова кора.',challenge:'Превключи между сблъсък, раздалечаване и приплъзване.',controls:[['type','Вид движение',0,2,0,1,''],['speed','Скорост на модела',1,10,5,1,'×']]},
    {id:'magnets',category:'Физика',title:'Невидимите магнити',description:'Приближи два магнита, обърни полюсите и наблюдавай взаимодействието.',icon:'⊕',tint:'#5b3c48',fact:'Едноименните магнитни полюси се отблъскват, а разноименните се привличат.',challenge:'Направи магнитите да се отблъскват, после да се привличат.',controls:[['distance','Разстояние',1,10,5,1,''],['poles','Полюси един срещу друг',0,1,1,1,'']]},
    {id:'density',category:'Физика',title:'Ще потъне ли?',description:'Сравни плътността на тялото и течността и провери дали то плава.',icon:'▣',tint:'#275468',fact:'Тяло с по-ниска средна плътност от течността обикновено плава. При плаване потопената част зависи от отношението на плътностите.',challenge:'Направи тялото наполовина потопено.',controls:[['object','Плътност на тялото',0.2,2.4,0.6,0.1,' g/cm³'],['fluid','Плътност на течността',0.6,1.6,1,0.1,' g/cm³']]},
    {id:'lens',category:'Физика',title:'Светът през леща',description:'Промени фокусното разстояние и мястото на предмета, за да видиш образа.',icon:'◈',tint:'#315b6b',fact:'При тънка събирателна леща образът зависи от разстоянието до предмета спрямо фокусното разстояние.',challenge:'Премести предмета по-близо от фокуса. Какъв става образът?',controls:[['f','Фокусно разстояние',40,100,70,5,''],['d','Разстояние до предмета',35,240,175,5,'']]},
    {id:'dna',category:'Биология',title:'Кодът на живота',description:'Промени буква в ДНК и виж как се обновява комплементарната верига.',icon:'⧓',tint:'#3b4b75',fact:'В ДНК аденинът (A) се свързва с тимин (T), а цитозинът (C) с гуанин (G).',challenge:'Измени няколко бази и провери дали двойките A–T и C–G се запазват.',controls:[['position','Позиция за промяна',1,12,6,1,'']],action:'Промени базата'},
    {id:'dice',category:'Математика',title:'Шансът в действие',description:'Хвърли виртуален зар десетки пъти и сравни резултатите с теорията.',icon:'⚄',tint:'#54502e',fact:'За честен шестстенен зар всяко число има вероятност 1/6. При повече опити честотите обикновено се приближават до нея.',challenge:'Направи 30 и после 600 хвърляния. Сравни разпределенията.',controls:[['n','Брой хвърляния',30,600,180,30,'']],action:'Хвърли заровете'},
    {id:'sorting',category:'Технологии',title:'Машината за подреждане',description:'Гледай как алгоритъмът Bubble Sort подрежда разбъркани числа.',icon:'▥',tint:'#2d4f56',fact:'Bubble Sort сравнява съседни елементи и ги разменя, ако са в грешен ред. Подходящ е за учене, но не е най-бързият алгоритъм.',challenge:'Подреди 8 числа, после пробвай 18. Колко сравнения са нужни?',controls:[['count','Брой числа',6,18,10,1,''],['speed','Скорост на стъпките',1,10,5,1,'×']],action:'Сортирай числата'},
  ];
  const originals = experiments.filter((e) => e.original);
  const newExperiments = experiments.filter((e) => !e.original);
  if (experiments.length !== 18 || originals.length !== 3 || newExperiments.length !== 15) throw new Error('Expected 3 original + 15 new experiments');
  const state = { current:null, values:{}, clock:0, last:0, running:true, actionLabel:'', gravityClock:0, dna:'ATGCTACGATCG'.split(''), diceCounts:[0,0,0,0,0,0], sorting:[], sortI:0, sortJ:0, sortComparisons:0, sortElapsed:0, sortDone:false, sortHighlight:-1, visited:new Set(), filter:'all', query:'' };
  // Missions are evaluated against actual simulator settings, not manual self-reporting.
  const missionRules = {
    rgb:{goal:'Получѝ бяла светлина: настрой всички три цвята на поне 245.',test:()=>['r','g','b'].every(x=>get(x)>=245)},
    gravity:{goal:'Настрой падане, което продължава поне 5 секунди.',test:()=>Math.sqrt(2*get('h')/get('g'))>=5},
    sound:{goal:'Създай висок и тих звук: честота поне 800 Hz и амплитуда до 30%.',test:()=>get('freq')>=800&&get('amp')<=30},
    circuit:{goal:'Постигни ток поне 2 A, като промениш напрежението и съпротивлението.',test:()=>get('v')/get('r')>=2},
    orbits:{goal:'Направи голяма, бърза орбита: размер поне 130 и скорост поне 8×.',test:()=>get('distance')>=130&&get('speed')>=8},
    moon:{goal:'Намери пълнолуние: настрой ъгъл на обиколката 180°.',test:()=>Math.abs(get('angle')-180)<=10},
    photosynthesis:{goal:'Осигури поне 85% вода и поне 85% слънчева светлина.',test:()=>get('water')>=85&&get('sun')>=85},
    greenhouse:{goal:'Намали условните парникови газове до 10% или по-малко.',test:()=>get('gases')<=10},
    tectonics:{goal:'Избери раздалечаване на плочите и скорост поне 6×.',test:()=>get('type')===1&&get('speed')>=6},
    magnets:{goal:'Направи еднакви полюси един срещу друг на разстояние до 3.',test:()=>get('poles')===0&&get('distance')<=3},
    density:{goal:'Накарай тялото да плава приблизително наполовина потопено (плътностите в отношение 1:2).',test:()=>Math.abs(get('object')/get('fluid')-.5)<=.06},
    lens:{goal:'Премести предмета по-близо от фокусното разстояние.',test:()=>get('d')<get('f')},
    dna:{goal:'Промени поне една буква в ДНК с бутона „Промени базата“.',test:()=>state.dna.join('')!=='ATGCTACGATCG'},
    dice:{goal:'Направи поне 450 хвърляния и виж разпределението на всички 6 стойности.',test:()=>get('n')>=450&&state.diceCounts.every(n=>n>0)},
    sorting:{goal:'Подреди поне 12 числа чрез алгоритъма до завършване.',test:()=>get('count')>=12&&state.sortDone}
  };

// ======================================================
// ОБРАЗОВАТЕЛНИ ОБЯСНЕНИЯ КЪМ ЕКСПЕРИМЕНТИТЕ
// ======================================================

const learningContent = {

  // 1. СМЕСВАНЕ НА СВЕТЛИНА
  rgb: {
    idea: 'Светлината може да се смесва по различен начин от боите. Чрез комбиниране на червена, зелена и синя светлина можем да създадем милиони цветове.',

    why: 'Когато светлините се наслагват, техните яркости се събират. Червено и зелено дават жълто, зелено и синьо дават циан, а червено и синьо дават магента.',

    formula: 'RGB — Red, Green, Blue. Всеки от трите цвята има стойност от 0 до 255.',

    real: 'Телефоните, телевизорите и мониторите използват милиони малки RGB пиксели, за да създават цветни изображения.',

    task: 'Настрой червеното и зеленото на 255, а синьото на 0. Какъв цвят получаваш? След това увеличи и синьото.',

    limit: 'Този експеримент показва смесване на светлина, а не смесване на бои.'
  },


  // 2. ГРАВИТАЦИЯ
  gravity: {
    idea: 'Гравитацията е взаимодействие, чрез което телата с маса се привличат. Тя ни задържа върху повърхността на Земята.',

    why: 'Без въздушно съпротивление леките и тежките тела падат с еднакво ускорение. По-силната гравитация намалява времето за падане, а по-голямата височина го увеличава.',

    formula: 'h = ½ × g × t². Времето за падане е t = √(2h/g), когато началната скорост е нула.',

    real: 'Гравитацията определя движението на планетите, падащите предмети и траекториите на много спортни движения.',

    task: 'Запази височината еднаква и намали гравитацията. Сравни времето за падане с предишното.',

    limit: 'Симулацията не отчита въздушното съпротивление, формата на телата и вятъра.'
  },


  // 3. ЗВУКОВИ ВЪЛНИ
  sound: {
    idea: 'Звукът възниква, когато даден предмет трепти. Тези трептения се предават през въздуха или друга материална среда.',

    why: 'Честотата определя височината на тона. По-високата честота означава повече трептения за секунда. По-голямата амплитуда обикновено означава по-силен звук.',

    formula: 'T = 1/f. Честотата се измерва в херци (Hz), а периодът — в секунди.',

    real: 'Музикалните инструменти, високоговорителите и човешкият глас създават звук чрез трептене.',

    task: 'Увеличи честотата, без да променяш амплитудата. След това направи обратното. Сравни формите на вълните.',

    limit: 'Графиката е опростено представяне на звукова вълна и не възпроизвежда реален звук.'
  },


  // 4. ЕЛЕКТРИЧЕСКА ВЕРИГА
  circuit: {
    idea: 'Електрическата верига е затворен път, по който могат да се движат електрически заряди.',

    why: 'Напрежението създава условия за движение на зарядите, а съпротивлението затруднява движението им. При постоянно напрежение увеличаването на съпротивлението намалява тока.',

    formula: 'Закон на Ом: I = U / R. Електрическа мощност: P = U × I.',

    real: 'Електрически вериги има в телефоните, компютрите, лампите, автомобилите и домакинските уреди.',

    task: 'Настрой напрежение 6 V и съпротивление 6 Ω. Получаваш ток 1 A. Удвои съпротивлението и провери какво ще стане.',

    limit: 'Моделът представя идеализирана верига и не отчита нагряването и вътрешното съпротивление на батерията.'
  },


  // 5. ОРБИТИ
  orbits: {
    idea: 'Орбитата е траекторията, по която едно небесно тяло се движи около друго под действието на гравитацията.',

    why: 'Планетата има скорост, която я движи напред, докато гравитацията непрекъснато променя посоката на движението ѝ. Така може да се образува орбита.',

    formula: 'Третият закон на Кеплер: T² ∝ a³ за тела, които обикалят около едно и също централно тяло.',

    real: 'Земята обикаля около Слънцето, а Луната и изкуствените спътници обикалят около Земята.',

    task: 'Промени размера на орбитата и наблюдавай траекторията. След това промени скоростта на анимацията.',

    limit: 'Размерът и скоростта на анимацията тук се управляват независимо. Това не е точно физическо изчисление на планетарните орбити.'
  },


  // 6. ФАЗИ НА ЛУНАТА
  moon: {
    idea: 'Луната не произвежда собствена видима светлина. Тя отразява светлината на Слънцето.',

    why: 'Слънцето осветява приблизително половината от Луната. Докато тя обикаля около Земята, ние виждаме различна част от осветената ѝ повърхност.',

    formula: 'Един пълен цикъл на лунните фази продължава приблизително 29,5 дни.',

    real: 'Фазите на Луната определят как изглежда тя на нощното небе и кога можем да я наблюдаваме.',

    task: 'Настрой последователно ъглите 0°, 90°, 180° и 270°. Намери четирите основни фази на Луната.',

    limit: 'Симулацията показва осветяването схематично и не отчита наклона на лунната орбита.'
  },


  // 7. ФОТОСИНТЕЗА
  photosynthesis: {
    idea: 'Фотосинтезата е процесът, чрез който растенията използват светлинна енергия, за да произвеждат захари.',

    why: 'Хлорофилът улавя светлинната енергия. Растенията използват вода и въглероден диоксид за изграждане на органични вещества, като отделят кислород.',

    formula: '6CO₂ + 6H₂O + светлинна енергия → C₆H₁₂O₆ + 6O₂.',

    real: 'Фотосинтезата поддържа растежа на растенията, много хранителни вериги и кислорода в атмосферата.',

    task: 'Настрой светлината на 100%, а водата на 0%. След това увеличи водата. Наблюдавай условния темп на растеж.',

    limit: 'Моделът разглежда само водата и светлината. Реалната фотосинтеза зависи и от температурата, въглеродния диоксид и други фактори.'
  },


  // 8. ПАРНИКОВ ЕФЕКТ
  greenhouse: {
    idea: 'Парниковият ефект е естествен процес, който влияе върху температурата на земната повърхност.',

    why: 'Земята поглъща слънчева енергия и излъчва инфрачервено лъчение. Парниковите газове поглъщат част от него и го излъчват отново в различни посоки.',

    formula: 'Повече парникови газове обикновено водят до по-силен парников ефект при равни други условия.',

    real: 'Човешките емисии на въглероден диоксид и метан засилват естествения парников ефект и допринасят за глобалното затопляне.',

    task: 'Намали условната концентрация на газовете до минимум. След това я увеличи до максимум и сравни топлинните стрелки.',

    limit: 'Процентите са илюстративни. Те не представляват реални атмосферни концентрации или температурни прогнози.'
  },


  // 9. ТЕКТОНИЧНИ ПЛОЧИ
  tectonics: {
    idea: 'Външната твърда обвивка на Земята е разделена на големи тектонични плочи, които се движат бавно.',

    why: 'Когато плочите се сближават, могат да се образуват планини или едната плоча да потъне под другата. При раздалечаване може да възникне нова кора, а при приплъзване — земетресения.',

    formula: 'Три основни вида граници: конвергентни, дивергентни и трансформни.',

    real: 'Хималаите, много океански хребети и земетръсни зони са резултат от движението на тектоничните плочи.',

    task: 'Изпробвай и трите вида движение. Определи при кое движение се образува нова земна кора.',

    limit: 'Реалните плочи се движат обикновено с няколко сантиметра годишно. Анимацията е силно ускорена.'
  },


  // 10. МАГНИТИ
  magnets: {
    idea: 'Всеки обикновен магнит има северен и южен полюс и създава магнитно поле около себе си.',

    why: 'Еднаквите полюси се отблъскват, а различните се привличат. Магнитното взаимодействие обикновено отслабва при увеличаване на разстоянието.',

    formula: 'N + N → отблъскване. S + S → отблъскване. N + S → привличане.',

    real: 'Магнитите се използват в електромотори, компаси, високоговорители и медицински апарати.',

    task: 'Постави еднакви полюси един срещу друг. Намали разстоянието, а след това обърни единия магнит.',

    limit: 'Линиите показват схематично магнитното поле. Силата не се изчислява в нютони.'
  },


  // 11. ПЛЪТНОСТ И ПЛАВАНЕ
  density: {
    idea: 'Плътността показва колко маса се съдържа в определен обем.',

    why: 'Течността упражнява върху потопеното тяло сила нагоре, наречена подемна сила. Ако средната плътност на тялото е по-малка от тази на течността, то може да плава.',

    formula: 'Плътност: ρ = m / V. Сила на Архимед: F = ρ × g × V, където V е обемът на изместената течност.',

    real: 'Корабите плават, защото средната им плътност, включително въздухът в тях, е по-малка от плътността на водата.',

    task: 'Настрой плътността на течността на 1 g/cm³, а плътността на тялото на 0,5 g/cm³. Каква част от тялото е потопена?',

    limit: 'При равни плътности е възможно неутрално плаване. Опростеният модел не представя отделно този граничен случай.'
  },


  // 12. ОПТИЧНИ ЛЕЩИ
  lens: {
    idea: 'Събирателната леща пречупва светлината и събира успоредните лъчи във фокус.',

    why: 'Когато предметът е извън фокусното разстояние, се получава реален обърнат образ. Когато предметът е между фокуса и лещата, се получава мним, прав и увеличен образ.',

    formula: '1/f = 1/do + 1/di. Това е формулата на тънката леща.',

    real: 'Лещите се използват в лупите, очилата, фотоапаратите, микроскопите и телескопите.',

    task: 'Премести предмета от положение извън фокуса до положение между фокуса и лещата. Сравни двата образа.',

    limit: 'Използва се идеален модел на тънка събирателна леща, без оптични изкривявания.'
  },


  // 13. ДНК
  dna: {
    idea: 'ДНК е молекулата, която съхранява наследствената информация в клетките на организмите.',

    why: 'Двете вериги на ДНК се свързват чрез комплементарни азотни бази. Аденинът се свързва с тимин, а цитозинът — с гуанин. Промяната на база е вид мутация.',

    formula: 'A ↔ T и C ↔ G.',

    real: 'ДНК се изследва в медицината, генетиката, биологията и криминалистиката.',

    task: 'Избери позиция и натисни „Промени базата“. Проследи как се променя съответната база в другата верига.',

    limit: 'Не всяка мутация е вредна. Моделът показва свързването на базите, но не и биологичните последствия от мутациите.'
  },


  // 14. ВЕРОЯТНОСТ
  dice: {
    idea: 'Вероятността е математически начин да измерваме шанса за настъпване на дадено събитие.',

    why: 'При честен зар всяка от шестте страни има еднаква вероятност. При малко хвърляния резултатите могат да се различават значително, но при много опити относителните честоти обикновено се приближават до теоретичната вероятност.',

    formula: 'P = благоприятни случаи / всички еднакво вероятни случаи. За една страна на честен зар: P = 1/6 ≈ 16,7%.',

    real: 'Вероятностите се използват в статистиката, научните изследвания, прогнозите и игрите.',

    task: 'Направи първо 30, а след това 600 хвърляния. Сравни разпределението на резултатите.',

    limit: 'Дори при много хвърляния резултатите не са задължително напълно равномерни.'
  },


  // 15. АЛГОРИТМИ
  sorting: {
    idea: 'Алгоритъмът е последователност от определени стъпки, чрез които се решава задача.',

    why: 'Bubble Sort сравнява две съседни числа. Ако са в грешен ред, ги разменя. След всяко пълно преминаване най-голямото от останалите числа достига правилната си позиция.',

    formula: 'В този вариант броят на сравненията е n × (n − 1) / 2. Времевата сложност е O(n²).',

    real: 'Сортирането се използва при подреждане на оценки, цени, имена, файлове и резултати от търсене.',

    task: 'Сортирай 8 числа, а след това 16. Сравни броя на необходимите сравнения.',

    limit: 'Bubble Sort е удобен за обучение, но при големи количества данни съществуват значително по-ефективни алгоритми.'
  }

};


// ======================================================
// СЪЗДАВАНЕ НА ОБРАЗОВАТЕЛНИЯ ПАНЕЛ
// ======================================================

function renderLearningPanel(experiment) {

  const content = learningContent[experiment.id];
  const mission = $('#missionPanel');

  // Премахваме обяснението от предишния експеримент.
  document.querySelector('.lab-learning')?.remove();

  if (!content || !mission) return;

  // Основна секция.
  const panel = document.createElement('section');

  panel.className = 'lab-learning';

  panel.setAttribute(
    'aria-labelledby',
    'labLearningTitle'
  );


  // Заглавна част.
  const heading = document.createElement('div');

  heading.className = 'lab-learning-heading';


  const kicker = document.createElement('p');

  kicker.className = 'lab-learning-label';

  kicker.textContent = 'НАУКАТА ЗАД СИМУЛАЦИЯТА';


  const title = document.createElement('h3');

  title.id = 'labLearningTitle';

  title.textContent = 'Разбери какво всъщност се случва.';


  const intro = document.createElement('p');

  intro.className = 'lab-learning-intro';

  intro.textContent = content.idea;


  heading.append(
    kicker,
    title,
    intro
  );

  panel.append(heading);


  // Решетка с научните обяснения.
  const grid = document.createElement('div');

  grid.className = 'lab-learning-grid';


  const blocks = [

    {
      icon: '01',
      title: 'Защо се получава?',
      text: content.why
    },

    {
      icon: '02',
      title: 'Формула или правило',
      text: content.formula
    },

    {
      icon: '03',
      title: 'Къде го срещаме?',
      text: content.real
    },

    {
      icon: '04',
      title: 'Опитай сам',
      text: content.task
    }

  ];


  blocks.forEach((block) => {

    const card = document.createElement('article');

    card.className = 'lab-learning-card';


    const number = document.createElement('span');

    number.className = 'lab-learning-number';

    number.textContent = block.icon;


    const cardTitle = document.createElement('h4');

    cardTitle.textContent = block.title;


    const paragraph = document.createElement('p');

    paragraph.textContent = block.text;


    card.append(
      number,
      cardTitle,
      paragraph
    );

    grid.append(card);

  });


  panel.append(grid);


  // Информация за ограниченията на симулацията.
  const notice = document.createElement('div');

  notice.className = 'lab-learning-notice';


  const noticeTitle = document.createElement('strong');

  noticeTitle.textContent = 'Важно за модела';


  const noticeText = document.createElement('p');

  noticeText.textContent = content.limit;


  notice.append(
    noticeTitle,
    noticeText
  );


  panel.append(notice);


  // Показваме обяснението преди мисията.
  mission.before(panel);

}

  const MISSION_KEY='explainit-lab-missions-v1';
  const completedMissions=new Set((()=>{try{const a=JSON.parse(localStorage.getItem(MISSION_KEY)||'[]');return Array.isArray(a)?a:[];}catch{return [];}})());
  function missionProgress(){const label=$('#missionsCount');if(label)label.textContent=`${completedMissions.size} / 15 мисии изпълнени`;}
  function updateMission(){
    const e=state.current;if(!e)return;const mission=missionRules[e.id];
    $('#missionObjective').textContent=mission.goal;
    $('#missionResult').textContent=completedMissions.has(e.id)?'✓ Вече е изпълнена!':'';
    $('#missionCheck').textContent=completedMissions.has(e.id)?'↻ Провери отново':'✓ Провери мисията';
    const save=$('#saveExperiment'),id=`exp:${e.id}`;
    save.textContent=window.ExplainItStore?.has(id)?'★ Запазен експеримент':'☆ Запази експеримента';
    save.setAttribute('aria-pressed',String(!!window.ExplainItStore?.has(id)));
  }
  $('#missionCheck').addEventListener('click',()=>{
    const e=state.current;if(!e)return;
    if(missionRules[e.id].test()){
      completedMissions.add(e.id);
      try{localStorage.setItem(MISSION_KEY,JSON.stringify([...completedMissions]));}catch{}
      $('#missionResult').textContent='✓ Успя! Мисията е изпълнена.';
      $('#missionCheck').textContent='↻ Провери отново';
      missionProgress();
    }else $('#missionResult').textContent='Още не е изпълнено. Виж условието и промени настройките.';
  });
  $('#saveExperiment').addEventListener('click',()=>{
    const e=state.current,store=window.ExplainItStore;if(!e||!store)return;
    const id=`exp:${e.id}`, result=store.toggle({id,kind:'experiment',title:e.title,text:e.description,url:`lab.html?experiment=${encodeURIComponent(e.id)}`});
    $('#saveExperiment').textContent=result==='added'?'★ Запазен експеримент':result==='removed'?'☆ Запази експеримента':'Запазването е недостъпно';
    $('#saveExperiment').setAttribute('aria-pressed',String(result==='added'));
  });
  missionProgress();
  const KEY = 'explainit-lab-explored-v1';
  const readArray = (key) => { try { const value = JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(value) ? value : []; } catch (_) { return []; } };
  state.visited = new Set(readArray(KEY).filter((id) => newExperiments.some((e) => e.id === id)));
  const getCompleted = () => readArray('explainit-lab-completed').filter((id) => ['space','earth','tech'].includes(id));
  function setProgress(){ const total = new Set([...state.visited,...getCompleted()]); $('#hubProgress').textContent = `${total.size} / 18 разгледани`; }
  function createCards() {
    const grid=$('#labCards');
    experiments.forEach((e,index) => {
      const card=document.createElement('article');
      card.className='hub-card';card.dataset.category=e.category;card.dataset.search=`${e.category} ${e.title} ${e.description}`.toLocaleLowerCase('bg-BG');
      card.style.setProperty('--lab-tint',e.tint);
      const cover=document.createElement('div');cover.className='hub-card-cover';
      const rings=document.createElement('span');rings.className='cover-rings';cover.append(rings);
      const code=document.createElement('span');code.className='hub-cover-code';code.textContent=`EXP / ${String(index+1).padStart(2,'0')}`;
      const icon=document.createElement('span');icon.className='hub-cover-icon';icon.textContent=e.icon;
      const detail=document.createElement('span');detail.className='hub-cover-right';detail.textContent=e.original?'ПЪЛНА СИМУЛАЦИЯ':'ИНТЕРАКТИВЕН ОПИТ';cover.append(code,icon,detail);
      const body=document.createElement('div');body.className='hub-card-body';
      const cats=document.createElement('div');cats.className='hub-card-cats';
      const category=document.createElement('span');category.textContent=e.category.toLocaleUpperCase('bg-BG');
      const badge=document.createElement('span');badge.textContent=e.original?'ОРИГИНАЛЕН':'НОВ ОПИТ';cats.append(category,badge);
      const title=document.createElement('h3');title.textContent=e.title;
      const desc=document.createElement('p');desc.textContent=e.description;
      const button=document.createElement(e.original?'a':'button');button.className='hub-card-action';
      if(e.original)button.href=`topic.html?topic=${encodeURIComponent(e.original)}`;else button.type='button';
      const label=document.createElement('span');label.textContent=e.original?'Отвори симулацията':'Започни експеримента';
      const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';button.append(label,arrow);
      if(!e.original)button.addEventListener('click', () => openExperiment(e,index));
      body.append(cats,title,desc,button);card.append(cover,body);grid.append(card);
    });
  }
  function applyFilters() {
    let visible=0;
    document.querySelectorAll('.hub-card').forEach((card) => { const show=(state.filter==='all'||card.dataset.category===state.filter)&&card.dataset.search.includes(state.query);card.hidden=!show;if(show)visible+=1; });
    $('#resultCount').textContent=`Показани са ${visible} от 18 експеримента`;
    $('#labEmpty').hidden=visible!==0;
  }
  function initFilters(){
    $('#labFilters').addEventListener('click', (event)=>{const b=event.target.closest('[data-filter]');if(!b)return;state.filter=b.dataset.filter;document.querySelectorAll('.hub-filter').forEach((button)=>{const active=button===b;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});applyFilters();});
    $('#labSearch').addEventListener('input', (event)=>{state.query=event.target.value.toLocaleLowerCase('bg-BG').trim();applyFilters();});
  }
  const get=(key)=>Number(state.values[key]);
  const fmt=(value,digits=1)=>Number(value).toLocaleString('bg-BG',{maximumFractionDigits:digits});
  function resetModel(){
    state.clock=0;state.last=0;state.gravityClock=0;state.running=true;state.sortElapsed=0;state.sortComparisons=0;state.sortI=0;state.sortJ=0;state.sortDone=false;state.sortHighlight=-1;
    if(state.current.id==='dna')state.dna='ATGCTACGATCG'.split('');
    if(state.current.id==='dice')rollDice();
    if(state.current.id==='sorting')shuffleSorting();
  }
  function shuffleSorting(){const n=get('count');state.sorting=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[state.sorting[i],state.sorting[j]]=[state.sorting[j],state.sorting[i]];}state.sortI=0;state.sortJ=0;state.sortComparisons=0;state.sortElapsed=0;state.sortDone=false;state.sortHighlight=-1;state.running=false;}
  function rollDice(){state.diceCounts=[0,0,0,0,0,0];for(let i=0;i<get('n');i++)state.diceCounts[Math.floor(Math.random()*6)]++;}
  function markVisited(id){state.visited.add(id);try{localStorage.setItem(KEY,JSON.stringify([...state.visited]));}catch(_){}setProgress();}
  function openExperiment(e,index){
    state.current=e;state.values=Object.fromEntries(e.controls.map(([name,, , ,val])=>[name,val]));resetModel();markVisited(e.id);
    $('#workspaceIndex').textContent=String(index+1).padStart(2,'0');$('#workspaceTitle').textContent=e.title;$('#workspaceDesc').textContent=e.description;$('#labFact').textContent=e.fact;$('#labChallenge').textContent=e.challenge;
    $('#labControlFields').replaceChildren();
    e.controls.forEach(([id,label,min,max,value,step,unit])=>{
      const container=document.createElement('div');container.className='lab-control';
      const top=document.createElement('div');top.className='lab-control-label';
      const name=document.createElement('label');name.textContent=label;name.htmlFor=`lab-${id}`;
      const output=document.createElement('output');output.id=`lab-${id}-value`;
      const slider=document.createElement('input');slider.id=`lab-${id}`;slider.type='range';slider.min=min;slider.max=max;slider.step=step;slider.value=value;
      const ends=document.createElement('div');ends.className='lab-control-ends';
      const low=document.createElement('span');low.textContent=String(min)+unit;
      const high=document.createElement('span');high.textContent=String(max)+unit;
      ends.append(low,high);top.append(name,output);container.append(top,slider,ends);$('#labControlFields').append(container);
      const updateOutput=()=>{ const number=get(id);let display=`${fmt(number,step<1?2:0)}${unit}`;if(e.id==='tectonics'&&id==='type')display=['Сблъсък','Раздалечаване','Приплъзване'][number];if(e.id==='magnets'&&id==='poles')display=number?'Различни':'Еднакви';output.textContent=display;};
      slider.addEventListener('input',()=>{state.values[id]=Number(slider.value);updateOutput();if(e.id==='sorting'&&id==='count')shuffleSorting();if(e.id==='dice'&&id==='n')rollDice();if(e.id==='gravity')state.gravityClock=0;updateReadout();});updateOutput();
    });
    $('#labAction').textContent=e.action||'Спри / Пусни ▶';
    $('#labAction').hidden=false;
    $('#labReset').textContent=e.id==='sorting'?'↻ Разбъркай':'↻ Нулирай';
    $('#workspace').hidden = false;

renderLearningPanel(e);
    $('#sceneState').textContent='НАСТРОЙ И НАБЛЮДАВАЙ';
    updateReadout();
    updateMission();
    requestAnimationFrame(()=>$('#workspace').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));
  }
  function updateReadout(){
    const e=state.current;if(!e)return;
    let stat='',observation='';const v=state.values;
    switch(e.id){
      case 'rgb':{const hex='#'+[v.r,v.g,v.b].map(x=>Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase();stat=`Получен цвят: ${hex}`;observation=`Смесваш R=${v.r}, G=${v.g}, B=${v.b}. Когато всички са 255, получаваш бяла светлина.`;break;}
      case 'gravity':{const t=Math.sqrt(2*v.h/v.g);stat=`Време за падане: ≈ ${fmt(t,2)} s`;observation=`В този модел и двете топчета падат за около ${fmt(t,2)} секунди, независимо от масата им. Съпротивлението на въздуха не се отчита.`;break;}
      case 'sound':stat=`Период: ≈ ${fmt(1000/v.freq,2)} ms`;observation=`По-високата честота (${v.freq} Hz) означава повече трептения за секунда. Амплитудата е ${v.amp}% от условния максимум.`;break;
      case 'circuit':{const i=v.v/v.r;stat=`Ток: ${fmt(i,2)} A`;observation=`При ${v.v} V и ${v.r} Ω протича ток ${fmt(i,2)} A според закона на Ом. Светенето на крушката е условно представено.`;break;}
      case 'orbits':stat=`Размер: ${v.distance} • Скорост: ${v.speed}×`;observation='Това е опростен анимиран модел на кръгова орбита, а не прецизно изчисление на движението на планетите.';break;
      case 'moon':{const fraction=(1-Math.cos(v.angle*PI/180))/2;stat=`Осветена видима част: ${Math.round(fraction*100)}%`;const labels=['Новолуние','Нарастващ сърп','Първа четвърт','Нарастваща Луна','Пълнолуние','Намаляваща Луна','Последна четвърт','Намаляващ сърп'];const phase=labels[Math.floor(((v.angle+22.5)%360)/45)];observation=`Фаза: ${phase}. Виждаш около ${Math.round(fraction*100)}% от осветената половина на Луната.`;break;}
      case 'photosynthesis':{const rate=Math.min(v.sun,v.water);stat=`Условен темп: ${rate}% • Светлина ${v.sun}% / Вода ${v.water}%`;observation=rate<20?'Слабата светлина или недостигът на вода ограничава фотосинтезата в този учебен модел.':'При наличие на светлина и вода растението може да произвежда органични вещества и да отделя кислород.';break;}
      case 'greenhouse':stat=`Условно задържане: ${Math.round(25+v.gases*.65)}%`;observation='При по-висока условна концентрация на парникови газове повече топлинно излъчване се задържа в модела. Процентът е илюстративен.';break;
      case 'tectonics':{const names=['Сблъсък','Раздалечаване','Приплъзване'];stat=`Режим: ${names[v.type]}`;observation=["Две плочи се приближават. В природата това може да издигне планини или да доведе до потъване на плоча.","Плочите се отдалечават и може да се образува нова земна кора.","Плочите се плъзгат една покрай друга. По разломите може да се натрупва напрежение."][v.type];break;}
      case 'magnets':stat=v.poles?'Разноименни полюси: привличане':'Едноименни полюси: отблъскване';observation=`При разстояние ${v.distance}/10 влиянието е ${v.distance<4?'по-силно':'по-слабо'}. Линиите показват условна картина на полето.`;break;
      case 'density':{const ratio=v.object/v.fluid;stat=ratio<1?`Плава • потопено: ${Math.round(ratio*100)}%`:'Потъва';observation=ratio<1?`Тялото е по-малко плътно от течността. В покой около ${Math.round(ratio*100)}% от него е под водата.`:'Тялото е по-плътно от течността и потъва (в този опростен модел).';break;}
      case 'lens':{const denom=v.d-v.f;if(Math.abs(denom)<0.01){stat='Образ на много голямо разстояние';observation='Предметът е във фокуса. Успоредните след лещата лъчи не образуват краен реален образ.';}else{const di=v.f*v.d/denom;stat=`Образ: ${denom>0?'реален, обърнат':'мним, прав'}`;observation=`Опростен модел на събирателна леща: ${denom>0?'образът е от другата страна на лещата и е обърнат':'образът е от страната на предмета и е прав'}. Изчислено разстояние: ${fmt(Math.abs(di),1)} условни единици.`;}break;}
      case 'dna':{const pairs={'A':'T','T':'A','C':'G','G':'C'};stat=`Верига: ${state.dna.join('')}`;observation=`На позиция ${v.position} има база ${state.dna[v.position-1]}, която се свързва с ${pairs[state.dna[v.position-1]]}. Натисни „Промени базата“, за да направиш мутация в модела.`;break;}
      case 'dice':{const max=state.diceCounts.indexOf(Math.max(...state.diceCounts))+1;stat=`Най-често: ${max} • ${Math.max(...state.diceCounts)} пъти`;observation=`Симулирани са ${v.n} независими хвърляния на честен зар. Очакваният дял за всяка страна е около 16,7%.`;break;}
      case 'sorting':stat=`Сравнения: ${state.sortComparisons}${state.sortDone?' • готово ✓':''}`;observation=state.sortDone?'Всички числа вече са подредени.':state.running?'Алгоритъмът сравнява съседни стойности и разменя тази двойка, когато е в грешен ред.':'Натисни „Сортирай числата“, за да проследиш всяка стъпка на алгоритъма.';break;
    }
    $('#labReadout').textContent=stat;$('#labObservation').textContent=observation;
  }
  $('#labAction').addEventListener('click',()=>{
    const e=state.current;if(!e)return;
    if(e.id==='dice')rollDice();
    else if(e.id==='dna'){const bases=['A','T','C','G'];const pos=get('position')-1;state.dna[pos]=bases[(bases.indexOf(state.dna[pos])+1)%4];}
    else if(e.id==='gravity'){state.gravityClock=0;state.running=true;}
    else if(e.id==='sorting'){if(state.sortDone)shuffleSorting();state.running=!state.running;}
    else state.running=!state.running;
    $('#sceneState').textContent=state.running?'СИМУЛАЦИЯТА Е АКТИВНА':'СИМУЛАЦИЯТА Е СПРЯНА';updateReadout();
  });
  $('#labReset').addEventListener('click',()=>{
    const e=state.current;if(!e)return;
    e.controls.forEach(([id,, , ,val])=>{state.values[id]=val;const slider=document.getElementById(`lab-${id}`);slider.value=val;slider.dispatchEvent(new Event('input'));});resetModel();if(e.id==='sorting')$('#sceneState').textContent='НАТИСНИ „СОРТИРАЙ“';else $('#sceneState').textContent='ГОТОВА ЗА ОПИТ';updateReadout();
  });
  function closeWorkspace(){state.current=null;$('#workspace').hidden=true;$('#experiments').scrollIntoView({behavior:'smooth'});}
  $('#closeWorkspace').addEventListener('click',closeWorkspace);
  $('#backToExperiments').addEventListener('click',()=>{state.current=null;$('#workspace').hidden=true;});

  /* Canvas utilities. All coordinates use a stable 760 × 400 design space. */
  const canvas=$('#labCanvas'),ctx=canvas.getContext('2d');
  function line(points,color='#9cdb80',width=2,dash=[]){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function circle(x,y,r,color,stroke=null){ctx.beginPath();ctx.arc(x,y,Math.max(r,0),0,PI*2);if(color){ctx.fillStyle=color;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
  function box(x,y,w,h,color,r=0){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function text(s,x,y,size=14,color='#b6c8b9',weight='500',align='left'){ctx.fillStyle=color;ctx.font=`${weight} ${size}px 'DM Sans', sans-serif`;ctx.textAlign=align;ctx.fillText(String(s),x,y);ctx.textAlign='left';}
  function arrow(x1,y1,x2,y2,color='#c7f36b',width=3){line([[x1,y1],[x2,y2]],color,width);const a=Math.atan2(y2-y1,x2-x1);line([[x2-Math.cos(a-.45)*12,y2-Math.sin(a-.45)*12],[x2,y2],[x2-Math.cos(a+.45)*12,y2-Math.sin(a+.45)*12]],color,width);}
  function poly(points,color){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
  function glow(x,y,r,color){const gr=ctx.createRadialGradient(x,y,3,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,'transparent');circle(x,y,r,gr);}
  function drawBackground(){ctx.fillStyle='#101a23';ctx.fillRect(0,0,760,400);ctx.lineWidth=1;ctx.strokeStyle='#ffffff0a';for(let x=20;x<760;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,400);ctx.stroke();}for(let y=20;y<400;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(760,y);ctx.stroke();}circle(28,25,3,'#aaf96b');text('EXPLAINIT / LAB',43,30,10,'#9bb5a0','700');text('МОДЕЛ · НЕ Е В РЕАЛЕН МАЩАБ',738,377,9,'#64797d','500','right');}
  function drawRGB(t){const v=state.values;ctx.save();ctx.globalCompositeOperation='screen';[[292,185,v.r,'255,75,90'],[464,185,v.g,'90,255,125'],[378,275,v.b,'80,125,255']].forEach(([x,y,n,c])=>{const a=n/255;const gr=ctx.createRadialGradient(x,y,0,x,y,135);gr.addColorStop(0,`rgba(${c},${a*.92})`);gr.addColorStop(.55,`rgba(${c},${a*.58})`);gr.addColorStop(1,`rgba(${c},0)`);circle(x,y,135,gr);});ctx.restore();const mix=`rgb(${v.r},${v.g},${v.b})`;circle(380,204,52,mix,'#f8f9ff99');text('R',292,66,14,'#ff8a94','800','center');text('G',464,66,14,'#83ff99','800','center');text('B',380,350,14,'#879dff','800','center');text('ЦВЕТОВА СМЕС',380,210,12,(v.r+v.g+v.b)>460?'#152022':'#fff','800','center');}
  function drawGravity(t){const v=state.values;const flight=Math.sqrt(2*v.h/v.g);if(state.running)state.gravityClock+=Math.min(t,.05);const clock=(state.gravityClock%(flight+1.2));const y=clamp(80+(.5*v.g*clock*clock/v.h)*235,80,315);line([[85,327],[677,327]],'#638373',3);for(let i=0;i<17;i++)line([[100+i*35,327],[91+i*35,341]],'#55706c',1);for(let i=0;i<2;i++){const x=i===0?290:480;line([[x,85],[x,315]],'#56788133',2,[5,6]);circle(x,y,i===0?19:32,i===0?'#c7f36b':'#ffad76');glow(x,y,50,i===0?'#b2ef6122':'#ffad7622');text(i===0?'ЛЕКО ТЯЛО':'ТЕЖКО ТЯЛО',x,65,11,'#cfdfd3','700','center');}text('ВРЕМЕ: '+fmt(Math.min(clock,flight),2)+' s',380,370,14,'#c7f36b','700','center');text('ЕДНАКВО УСКОРЕНИЕ',380,26,12,'#8ba6a3','600','center');}
  function drawSound(t){const v=state.values,amp=v.amp*1.05,cycles=v.freq/95;line([[60,205],[700,205]],'#6d8384',1);ctx.save();ctx.shadowBlur=10;ctx.shadowColor='#7ce5ba';ctx.beginPath();for(let x=65;x<=695;x+=2){const y=205-Math.sin((x-65)/630*cycles*2*PI-state.clock*2.5)*amp;x===65?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.strokeStyle='#93f8c4';ctx.lineWidth=4;ctx.stroke();ctx.restore();for(let i=0;i<9;i++)line([[100+i*65,285],[100+i*65,295]],'#617f8b',1);text('НИСКА ЧЕСТОТА',85,80,12,'#a5c7c5');text('ВИСОКА ЧЕСТОТА',675,80,12,'#a5c7c5','500','right');text(v.freq+' Hz',380,344,25,'#c7f36b','800','center');}
  function drawCircuit(t){const v=state.values,I=v.v/v.r;const brightness=clamp(I/3,0,1);ctx.save();ctx.shadowColor='#ffd87b';ctx.shadowBlur=12+brightness*80;circle(510,100,25,`rgba(255,218,107,${.2+brightness*.8})`);ctx.restore();line([[200,100],[480,100]],'#a5d48d',5);line([[540,100],[598,100],[598,302],[199,302],[199,100]],'#a5d48d',5);circle(510,100,29,'#18222c','#c6dc9a');circle(510,100,19,`rgba(255,218,113,${.3+brightness*.7})`);line([[502,92],[518,108],[518,92],[502,108]],'#654d2c',2);box(184,178,31,61,'#18222c',4);line([[175,187],[226,187]],'#f4c86b',5);line([[183,205],[219,205]],'#f4c86b',2);box(400,288,75,28,'#283b3b',4);text('R',437,306,13,'#e0f0ea','800','center');text('БАТЕРИЯ',115,165,12,'#c1d5cb');text(v.v+' V',115,185,15,'#c7f36b','800');text('КРУШКА',510,52,12,'#c1d5cb','500','center');const path=[[215,100],[480,100],[540,100],[598,100],[598,302],[200,302],[200,115]],lens=[];path.forEach((p,i)=>{if(i===0)return;const prev=path[i-1],dx=p[0]-prev[0],dy=p[1]-prev[1],len=Math.hypot(dx,dy);for(let u=0;u<len;u+=6)lens.push([prev[0]+dx*u/len,prev[1]+dy*u/len]);});for(let a=0;a<12;a++){const p=lens[Math.floor((a/12+state.clock*I*.07)%1*lens.length)];if(p)circle(p[0],p[1],3,'#ffe39a');}text('I = U / R = '+fmt(I,2)+' A',375,355,17,'#c7f36b','700','center');}
  function drawOrbits(t){const v=state.values;const x=380,y=202,r=v.distance;ctx.strokeStyle='#93b9ae55';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,r*1.7,r*.93,0,0,2*PI);ctx.stroke();for(let i=0;i<45;i++){const sx=(i*157)%740+10,sy=(i*97)%385+6;circle(sx,sy,(i%4)/4+.5,'#a7d0c388');}glow(x,y,100,'#e9af3d27');circle(x,y,47,'#ffca64');circle(x-13,y-14,11,'#fff3b8bb');const a=state.clock*v.speed*.45,px=x+Math.cos(a)*r*1.7,py=y+Math.sin(a)*r*.93;circle(px,py,20,'#8db9ed','#c9e1fc');circle(px-7,py-6,6,'#b3daff');text('СЛЪНЦЕ',380,282,13,'#ffe5ad','700','center');text('ПЛАНЕТА',px,py-30,11,'#ceddef','700','center');}
  function drawMoon(t){const angle=get('angle')*PI/180;glow(125,200,85,'#fff2a727');circle(126,200,39,'#ffd882');text('СЛЪНЦЕ',126,264,11,'#e5d8ac','700','center');line([[180,200],[330,200]],'#e3c87555',2,[5,8]);const cx=465,cy=200,rad=101;circle(cx,cy,rad,'#263342','#748695');ctx.save();ctx.beginPath();ctx.arc(cx,cy,rad,0,2*PI);ctx.clip();for(let xx=-rad;xx<=rad;xx+=2){const half=Math.sqrt(Math.max(0,rad*rad-xx*xx));for(let yy=-half;yy<=half;yy+=3){const nx=xx/rad,ny=yy/rad,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));const brightness=nx*Math.sin(angle)+nz*(-Math.cos(angle));if(brightness>0){ctx.fillStyle=`rgba(215,228,232,${clamp(brightness*.85+.1,.1,1)})`;ctx.fillRect(cx+xx,cy+yy,3,4);}}}ctx.restore();circle(cx,cy,rad,null,'#9cacbb');text('ВИДИМА ЧАСТ',465,339,12,'#bcccd9','700','center');}
  function drawPhotosynthesis(t){const v=state.values,rate=Math.min(v.sun,v.water)/100;glow(143,109,65,`rgba(252,206,67,${v.sun/500})`);circle(143,109,32,'#f3ca65');for(let i=0;i<8;i++){const a=i*PI/4;line([[143+Math.cos(a)*42,109+Math.sin(a)*42],[143+Math.cos(a)*60,109+Math.sin(a)*60]],'#e3bf62',3);}box(296,309,170,34,'#7f5941',7);box(318,284,126,31,'#855e42',3);let height=65+rate*110;line([[381,288],[381,288-height]],'#78b969',9);for(let j=0;j<5;j++){const yy=288-height*.2-j*height*.15;const side=j%2?1:-1;ctx.save();ctx.translate(381,yy);ctx.rotate(side*.58);ctx.fillStyle=rate>.15?'#93db73':'#718c59';ctx.beginPath();ctx.ellipse(side*39,-4,48,17,0,0,PI*2);ctx.fill();ctx.restore();}circle(381,278-height,22,'#a7ef80');for(let k=0;k<6;k++){const x=460+k*30,y=240+Math.sin(state.clock+k)*12-k*14;circle(x,y,6,'#94deee66','#88dbe988');}arrow(213,148,338,183,'#f6d279');arrow(236,309,331,268,'#77c9e1');text('СВЕТЛИНА',192,175,11,'#f4d48a','600');text('ВОДА',225,349,11,'#a3dbec');text('O₂',575,166,22,'#a5e4eb','700');}
  function drawGreenhouse(t){const v=state.values;glow(150,94,50,'#ffbb5b55');circle(150,94,25,'#ffd475');circle(380,318,154,'#23536c');circle(330,291,60,'#508e76');circle(455,255,55,'#598667');for(let i=0;i<12;i++){const a=i*PI/6;const r=176;const x=380+Math.cos(a)*r,y=318+Math.sin(a)*r;circle(x,y,3,'#bddeee44');}ctx.strokeStyle=`rgba(246,160,105,${.1+v.gases/180})`;ctx.lineWidth=15+v.gases/10;ctx.beginPath();ctx.arc(380,318,177,PI*1.1,PI*1.9);ctx.stroke();arrow(185,123,270,200,'#f6d16e',4);arrow(308,255,312,161,'#fd9b7e',4);const trapped=Math.round(v.gases/20);for(let i=0;i<trapped;i++){const x=359+i*38;arrow(x,166,x-5,227,'#f7a16b',3);}arrow(462,196,506,91,'#f8aa78',3);text('КОСМОС',544,79,12,'#bccdcc');text('ЗЕМЯ',380,350,13,'#c9f4d9','800','center');text('ПАРНИКОВИ ГАЗОВЕ',380,106,12,'#ffc398','700','center');}
  function drawTectonics(t){const v=state.values;const move=Math.sin(state.clock*v.speed*.8)*25;const type=v.type;box(63,110,315,180,'#475e57',10);box(382,110,315,180,'#586b58',10);if(type===0){const shift=Math.abs(move);poly([[63,289],[378,289],[378-shift,220],[320,175],[260,211],[190,240],[63,249]],'#815d47');poly([[382,289],[697,289],[697,239],[593,217],[510,197],[416,227],[382+shift,209]],'#997457');poly([[313,203],[378,115],[440,203]],'#bbc0a7');poly([[351,201],[378,160],[404,203]],'#d7ddd1');arrow(265,333,345,333,'#c7f36b');arrow(497,333,415,333,'#c7f36b');}if(type===1){box(330,112,100,180,'#9d4d39');for(let i=0;i<6;i++)poly([[342+i*13,227],[349+i*13,179],[359+i*13,227]],'#fa9661');arrow(326,331,218,331,'#c7f36b');arrow(434,331,543,331,'#c7f36b');}if(type===2){line([[378,113],[378,292]],'#efb579',5,[15,9]);arrow(330,140,330,220,'#c7f36b');arrow(426,253,426,163,'#c7f36b');for(let i=0;i<5;i++){line([[70+i*50,120],[170+i*50,270]],'#ffffff1d',4);line([[402+i*50,120],[502+i*50,270]],'#ffffff1d',4);}}text(['СБЛЪСЪК','РАЗДАЛЕЧАВАНЕ','ПРИПЛЪЗВАНЕ'][type],380,67,21,'#d5efb4','800','center');}
  function drawMagnets(t){const v=state.values;const gap=35+v.distance*13,left=380-gap/2-150,right=380+gap/2;function magnet(x,flip=false){box(x,172,150,62,'#313e4c',7);box(x,172,75,62,flip?'#4b7fd1':'#e86b65',7);box(x+75,172,75,62,flip?'#e86b65':'#4b7fd1',7);text(flip?'S':'N',x+38,211,18,'#fff','800','center');text(flip?'N':'S',x+112,211,18,'#fff','800','center');}magnet(left,false);magnet(right,!v.poles);for(let i=0;i<9;i++){const yy=90+i*24;const offset=Math.sin(i/8*PI)*35;const y2=yy+Math.sin(state.clock*.8+i)*2;ctx.beginPath();ctx.moveTo(left+130,203);ctx.bezierCurveTo(340,yy-offset,420,yy+offset,right+20,203);ctx.strokeStyle=i%2?'#a4eebb55':'#83bdf955';ctx.lineWidth=1.5;ctx.stroke();}if(v.poles){arrow(left+155,260,left+190,260,'#c7f36b');arrow(right-5,260,right-38,260,'#c7f36b');}else{arrow(left+166,266,left+116,266,'#ffb77a');arrow(right-16,266,right+34,266,'#ffb77a');}text(v.poles?'ПРИВЛИЧАНЕ':'ОТБЛЪСКВАНЕ',380,67,21,v.poles?'#b9f088':'#ffb38c','800','center');}
  function drawDensity(t){const v=state.values,ratio=v.object/v.fluid;box(205,92,350,250,'#142533',10);box(218,156,324,172,'#326887',2);for(let j=0;j<5;j++){const x=245+j*64;line([[x,156],[x+17,156]],'#9cddf966',2);}const size=103;const submerged=clamp(ratio,0,1);const y=ratio<=1?156-size*(1-submerged):220;box(329,y,size,size,ratio>1?'#dd9966':'#d7ce91',10);box(341,y+12,80,16,'#ffffff3a',5);ctx.strokeStyle='#a1e9f0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(218,156);for(let x=218;x<=542;x+=5)ctx.lineTo(x,156+Math.sin(x*.065+state.clock)*3);ctx.stroke();text('ТЕЧНОСТ',238,298,13,'#acdef4','800');text(v.object<v.fluid?'ПЛАВА':'ПОТЪВА',380,66,23,v.object<v.fluid?'#a7eea0':'#ffb57d','800','center');text('ρ тяло: '+fmt(v.object)+' • ρ течност: '+fmt(v.fluid),380,369,12,'#c8dada','600','center');}
  function drawLens(t){const v=state.values,f=v.f,d=v.d,lx=390,axis=215,scale=1.35,objx=lx-d*scale,objh=77;line([[45,axis],[728,axis]],'#879ca5',2);line([[lx,75],[lx,348]],'#8ac0d6',2);ctx.save();ctx.strokeStyle='#9fe7f1';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(lx,215,20,125,0,0,PI*2);ctx.stroke();ctx.restore();for(const side of [-1,1]){circle(lx+side*f*scale,axis,4,'#ffd681');text('F',lx+side*f*scale,axis+24,12,'#ffd681','700','center');}arrow(objx,axis,objx,axis-objh,'#abf083',4);text('ПРЕДМЕТ',objx,axis+44,11,'#abf083','700','center');const den=d-f;if(Math.abs(den)<.01){arrow(objx,axis-objh,lx,axis-objh,'#f5b96d',2);arrow(lx,axis-objh,698,axis-objh-60,'#f5b96d',2);text('ОБРАЗ В БЕЗКРАЙНОСТ',555,75,12,'#fac28a','700','center');return;}const di=f*d/den, magnification=-di/d;const ix=clamp(lx+di*scale,70,700), ih=clamp(magnification*objh,-135,135);const iy=axis-ih;line([[objx,axis-objh],[lx,axis-objh]],'#ebba73',2);line([[lx,axis-objh],[ix,iy]],'#ebba73',2,di<0?[7,6]:[]);line([[objx,axis-objh],[lx,axis],[ix,iy]],'#9be0e6',2,di<0?[7,6]:[]);arrow(ix,axis,ix,iy,di>0?'#f5ac87':'#aad4fa',4);text(di>0?'РЕАЛЕН ОБРАЗ':'МНИМ ОБРАЗ',clamp(ix,140,626),ih>0?iy-18:axis+58,12,'#f5d5aa','700','center');}
  function drawDNA(t){const pairs={A:'T',T:'A',C:'G',G:'C'},colors={A:'#a3ef84',T:'#ffc77d',C:'#86d5f7',G:'#e3a7f7'};for(let i=0;i<12;i++){const y=54+i*25.2,ang=i*.69+state.clock*.28,x1=350+Math.sin(ang)*58,x2=410-Math.sin(ang)*58,a=state.dna[i],b=pairs[a];line([[x1,y],[x2,y]],'#9ba7c588',4);circle(x1,y,10,colors[a]);circle(x2,y,10,colors[b]);text(a,x1,y+4,10,'#162023','800','center');text(b,x2,y+4,10,'#162023','800','center');if(i===get('position')-1){ctx.strokeStyle='#f8efbe';ctx.lineWidth=2;ctx.strokeRect(Math.min(x1,x2)-18,y-14,Math.abs(x2-x1)+36,28);}if(i<11){const next=i+1,y2=54+next*25.2;line([[x1,y],[350+Math.sin(next*.69+state.clock*.28)*58,y2]],'#82cae7',4);line([[x2,y],[410-Math.sin(next*.69+state.clock*.28)*58,y2]],'#a1d29a',4);}}text('A ↔ T',120,169,20,'#d0e4d3','800','center');text('C ↔ G',615,169,20,'#d0e4d3','800','center');text('ПРОМЕНИ ПОЗИЦИЯ '+get('position'),380,380,12,'#d7e2dd','700','center');}
  function drawDice(t){const max=Math.max(...state.diceCounts,1),n=get('n');for(let i=0;i<6;i++){const x=116+i*88,height=state.diceCounts[i]/max*205;box(x,301-height,54,height,'#8cd5bd',6);box(x,301,54,2,'#a4b9aa');text(i+1,x+27,332,16,'#d5e3dd','800','center');text(state.diceCounts[i],x+27,286-height,13,'#d2f0bd','700','center');}line([[86,301],[676,301]],'#849ba2',2);text('ХВЪРЛЯНИЯ: '+n,380,65,16,'#d1e5d4','800','center');text('Очакван дял за всяка страна: 16,7%',380,372,12,'#b3caca','600','center');}
  function drawSorting(t){const a=state.sorting,n=a.length;if(!n)return;const startX=71,total=615,gap=5,width=(total-(n-1)*gap)/n;for(let i=0;i<n;i++){const h=40+a[i]/n*205,x=startX+i*(width+gap),y=322-h;box(x,y,width,h,i===state.sortHighlight||i===state.sortHighlight+1?'#ffb56e':state.sortDone?'#b5f186':'#61b6c0',5);text(a[i],x+width/2,y-8,12,'#d6e7dc','700','center');}line([[68,323],[692,323]],'#849b9c',2);text(state.sortDone?'ПОДРЕДЕНО ✓':state.running?'АЛГОРИТЪМЪТ РАБОТИ':'НАТИСНИ „СОРТИРАЙ“',380,62,16,'#d3edd5','800','center');}
  const render={rgb:drawRGB,gravity:drawGravity,sound:drawSound,circuit:drawCircuit,orbits:drawOrbits,moon:drawMoon,photosynthesis:drawPhotosynthesis,greenhouse:drawGreenhouse,tectonics:drawTectonics,magnets:drawMagnets,density:drawDensity,lens:drawLens,dna:drawDNA,dice:drawDice,sorting:drawSorting};
  function tickSorting(dt){if(!state.running||state.sortDone)return;state.sortElapsed+=dt;const period=.65/(get('speed')*.6+1);let steps=0;while(state.sortElapsed>period&&steps++<6){state.sortElapsed-=period;const a=state.sorting,n=a.length;if(state.sortI>=n-1){state.sortDone=true;state.running=false;state.sortHighlight=-1;updateReadout();return;}state.sortHighlight=state.sortJ;state.sortComparisons++;if(a[state.sortJ]>a[state.sortJ+1])[a[state.sortJ],a[state.sortJ+1]]=[a[state.sortJ+1],a[state.sortJ]];state.sortJ++;if(state.sortJ>=n-state.sortI-1){state.sortI++;state.sortJ=0;}updateReadout();}}
  let frameLast=0;
  function frame(timestamp){requestAnimationFrame(frame);if(timestamp-frameLast<30)return;const dt=Math.min((timestamp-frameLast)/1000||0,.075);frameLast=timestamp;if(!state.current||document.hidden||$('#workspace').hidden)return;if(state.running)state.clock+=dt;if(state.current.id==='sorting')tickSorting(dt);ctx.setTransform(canvas.width/760,0,0,canvas.height/400,0,0);drawBackground();render[state.current.id](dt);}
  createCards();initFilters();setProgress();$('#labYear').textContent=new Date().getFullYear();requestAnimationFrame(frame);
  // Връзка от AI обяснението отваря направо съответния експеримент.
  const requestedExperiment = new URLSearchParams(window.location.search).get('experiment');
  if (requestedExperiment) {
    const index = experiments.findIndex(experiment => experiment.id === requestedExperiment);
    if (index >= 0) {
      const selected = experiments[index];
      if (selected.original) {
        window.location.replace(`topic.html?topic=${encodeURIComponent(selected.original)}`);
      } else {
        openExperiment(selected, index);
      }
    }
  }
})();
