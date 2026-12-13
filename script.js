'use strict';

// ======================================================
// 1. ЕЛЕМЕНТИ ОТ СТРАНИЦАТА
// ======================================================

const $ = (selector) => document.querySelector(selector);

const questionForm = $('#questionForm');
const questionInput = $('#questionInput');
const suggestionBox = $('#questionSuggestions');

const answer = $('#answer');
const answerTitle = $('#answerTitle');
const answerText = $('#answerText');
const answerSteps = $('#answerSteps');

// ======================================================
// 2. ПОКАЗВАНЕ НА ОТГОВОРА
// ======================================================

// Показва AI отговор.
function renderAnswer(title, text, steps = [], options = {}) {
  answer.hidden = false;
  answerTitle.textContent = title;
  answerText.textContent = text;
  answerSteps.replaceChildren();

  steps.forEach((step) => {
    const li = document.createElement('li');
    li.textContent = step;
    answerSteps.appendChild(li);
  });

  const source = $('#answerSource');
  const labCard = $('#relatedExperiment');

  if (source) {
    source.hidden = !options.source;
    source.textContent = options.source || '';
  }

  if (labCard) {
    labCard.replaceChildren();
    labCard.hidden = true;

    if (options.experiment) {
      const [name, url, description] = options.experiment;

      const heading = document.createElement('div');

      const eyebrow = document.createElement('span');
      eyebrow.textContent = '✳ ПРОБВАЙ САМ';
      eyebrow.className = 'related-eyebrow';

      const title = document.createElement('strong');
      title.textContent = name;

      const detail = document.createElement('small');
      detail.textContent = description;

      heading.append(eyebrow, title, detail);

      const link = document.createElement('a');
      link.href = url;
      link.className = 'button primary related-experiment-button';
      link.textContent = 'Отвори експеримента ↗';

      labCard.append(heading, link);
      labCard.hidden = false;
    }
  }

  // Изчистваме предишната анимация.
  const generated = window.ExplainItGenerated;
  generated?.clear();

  const built = options.generated && generated?.render(
    options.generated,
    {
      source: options.generatedSource || 'ai',
      question: window.ExplainItCurrentQuestion,
      title,
      text,
      steps,
      savedId: options.savedId,
      demo: options.demo
    }
  );

  if (options.generatedNotice) {
    generated?.message(
      options.generatedNotice,
      options.retryExperiment
        ? () => showAnswer(window.ExplainItCurrentQuestion)
        : null
    );
  } else if (options.generated && !built) {
    generated?.message(
      'Новият модел не премина проверката. Показваме наличното обяснение.'
    );
  }

  const visuals = window.ExplainItVisuals;

  if (visuals) {
    if (options.visualization && !built) {
      visuals.render(options.visualization, options.visualSource);
    } else {
      visuals.clear();
    }
  }

  if (
    window.ExplainItPlus &&
    typeof window.ExplainItPlus.render === 'function'
  ) {
    window.ExplainItPlus.render({
      title,
      text,
      steps,
      options,
      question: window.ExplainItCurrentQuestion || title
    });
  }

  answer.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest'
  });
}


// ======================================================
// 3. ИЗПРАЩАНЕ НА ВЪПРОСА КЪМ AI
// ======================================================

// Gemini API ключът остава защитен във Vercel Environment Variables.
async function askAI(question, generateExperiment, signal) {
  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    signal,
    body: JSON.stringify({
      question,
      generateExperiment
    })
  });

  let data = null;

  try {
    data = await response.json();
  } catch (error) {
    // Отговорът не е JSON — ще покажем обща грешка.
  }

  if (!response.ok || !data || !data.text) {
    const message = data && data.error
      ? data.error
      : 'AI услугата не е достъпна в момента.';

    throw new Error(message);
  }

  return data;
}


// ======================================================
// 4. ОБРАБОТКА НА AI ОТГОВОРА
// ======================================================

// Пази от застъпване на отговори.
let latestRequestId = 0;
let activeRequest = null;

async function showAnswer(question) {
  const cleanedQuestion = String(question || '').trim();

  if (!cleanedQuestion) return;

  window.ExplainItCurrentQuestion = cleanedQuestion;

  activeRequest?.abort();

  const generate = $('#generateExperiment')?.checked === true;

  const fallback = generate
    ? window.ExplainItExperiments?.localFallback?.(cleanedQuestion) || null
    : null;

  const requestId = ++latestRequestId;

  const controller = new AbortController();
  activeRequest = controller;

  const timeout = setTimeout(
    () => controller.abort(),
    55000
  );

  const askButton = $('#askButton');

  if (askButton) {
    askButton.disabled = true;
  }

  renderAnswer(
    'Мисля…',
    generate
      ? 'ExplainIt подготвя обяснение и интерактивен експеримент.'
      : 'ExplainIt подготвя обяснение за твоя въпрос.',
    [],
    {
      source: 'AI генерира отговор'
    }
  );

  try {
    const data = await askAI(
      cleanedQuestion,
      generate,
      controller.signal
    );

    if (requestId !== latestRequestId) return;

    const experiments = window.ExplainItExperiments;
    const visualModels = window.ExplainItVisualModels;

    const model = generate
      ? experiments?.sanitize?.(data.experiment) || null
      : null;

    const useFallback = generate && !model && fallback?.spec
      ? fallback.spec
      : null;

    const localModel = Boolean(
      useFallback ||
      (model && data.experimentSource === 'local')
    );

    const visualization =
      visualModels?.sanitize?.(data.visualization) || null;

    renderAnswer(
      data.title || 'Обяснение',
      data.text,
      Array.isArray(data.steps) ? data.steps : [],
      {
        source: 'Отговор, генериран от AI',

        visualization,
        visualSource: 'ai',

        generated: model || useFallback,

        generatedSource: localModel ? 'local' : 'ai',

        generatedNotice: localModel
          ? 'AI не върна валиден експеримент. Показваме интерактивен резервен модел.'
          : generate && !model
            ? 'Не беше получен валиден експеримент. Можеш да опиташ отново.'
            : '',

        retryExperiment: generate && !model && !localModel
      }
    );

  } catch (error) {
    if (requestId !== latestRequestId) return;

    if (fallback?.spec) {
      renderAnswer(
        'AI услугата временно не е достъпна',
        'Не успях да получа обяснение от AI. По-долу е наличен само резервният интерактивен модел.',
        [],
        {
          source: 'Резервен интерактивен модел',
          generated: fallback.spec,
          generatedSource: 'local'
        }
      );

    } else {
      renderAnswer(
        'Не успях да получа отговор',
        error.name === 'AbortError'
          ? 'AI услугата не отговори навреме. Опитай отново.'
          : (
              error.message ||
              'AI услугата е недостъпна в момента. Опитай отново след малко.'
            ),
        [],
        {
          source: 'AI услугата е недостъпна'
        }
      );
    }

  } finally {
    clearTimeout(timeout);

    if (activeRequest === controller) {
      activeRequest = null;
    }

    if (askButton && requestId === latestRequestId) {
      askButton.disabled = false;
    }
  }
}


// ======================================================
// 5. ИЗПРАЩАНЕ НА ВЪПРОСА
// ======================================================

questionForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const question = questionInput.value.trim();

  if (!question) {
    questionInput.focus();
    return;
  }

  if (suggestionBox) {
    suggestionBox.hidden = true;
  }

  showAnswer(question);
});


// Автоматичните предложения от готовата библиотека са премахнати.


// ======================================================
// 7. ГОТОВИ БУТОНИ С ВЪПРОСИ
// ======================================================

document.querySelectorAll('.suggestions button').forEach((button) => {
  button.addEventListener('click', () => {
    const question = button.textContent.trim();

    questionInput.value = question;
    suggestionBox.hidden = true;

    showAnswer(question);
  });
});


// ======================================================
// 8. КАРТИ С ТЕМИ
// ======================================================

document.querySelectorAll('.topic-card').forEach((button) => {
  button.addEventListener('click', () => {
    const topic = button.dataset.topic || 'space';

    window.location.href =
      `topic.html?topic=${encodeURIComponent(topic)}`;
  });
});


// ======================================================
// 9. ИНТЕРАКТИВЕН МОДЕЛ НА ВУЛКАН
// ======================================================

const pressure = $('#pressure');
const pressureValue = $('#pressureValue');
const pressureStatus = $('#pressureStatus');
const stage = $('#volcanoStage');
const caption = $('#stageCaption');
const eruptButton = $('#eruptButton');

function updatePressure() {
  const value = Number(pressure.value);

  pressureValue.textContent = `${value}%`;

  stage.classList.remove('erupting');
  pressureStatus.classList.remove('high');

  if (value < 35) {
    pressureStatus.textContent = '● Ниско налягане';
    caption.textContent = '● Моделът е спокоен';

  } else if (value < 75) {
    pressureStatus.textContent = '● Натрупва се налягане';
    pressureStatus.classList.add('high');
    caption.textContent = '● Налягането се увеличава';

  } else {
    pressureStatus.textContent = '● Високо налягане';
    pressureStatus.classList.add('high');
    caption.textContent = '● Моделът е близо до изригване';
  }
}

// Проверяваме дали елементите съществуват.
if (pressure) {
  pressure.addEventListener('input', updatePressure);
}

if (eruptButton) {
  eruptButton.addEventListener('click', () => {
    if (Number(pressure.value) < 60) {
      pressure.value = '75';
      updatePressure();
    }

    stage.classList.add('erupting');

    pressureStatus.textContent =
      '● Демонстрационно изригване!';

    pressureStatus.classList.add('high');

    caption.textContent =
      '● Изригване в учебния модел!';
  });
}


// ======================================================
// 10. МИНИ ТЕСТ
// ======================================================

const quizOptions = $('#quizOptions');
const quizFeedback = $('#quizFeedback');
const quizReset = $('#quizReset');
const quizTitle = $('#quizQuestion');
const quizCounter = $('#quizCounter');
const quizScore = $('#quizScore');

const quizBank = [
  {
    question: 'Как се нарича разтопената скала под земята?',
    options: ['Лава', 'Магма', 'Пепел'],
    correct: 1,
    why: 'Под земята е магма, а на повърхността — лава.'
  },
  {
    question: 'Защо има сезони?',
    options: [
      'Заради наклона на земната ос',
      'Защото Земята спира',
      'Защото Слънцето се върти около Земята'
    ],
    correct: 0,
    why: 'Наклонът на земната ос променя ъгъла на слънчевите лъчи и дължината на деня.'
  },
  {
    question: 'Какво означава ДНК?',
    options: [
      'Вид планета',
      'Молекула, която носи наследствена информация',
      'Вид радиовълна'
    ],
    correct: 1,
    why: 'ДНК съхранява генетична информация.'
  },
  {
    question: 'Каква е ролята на GPS спътниците?',
    options: [
      'Изпращат сигнали за време и позиция',
      'Изпращат въздух',
      'Създават Wi-Fi във всеки дом'
    ],
    correct: 0,
    why: 'GPS приемникът сравнява сигнали от няколко спътника, за да изчисли местоположение.'
  },
  {
    question: 'Какво се случва със звука при по-висока честота?',
    options: [
      'Става с по-нисък тон',
      'Тонът става по-висок',
      'Звукът спира'
    ],
    correct: 1,
    why: 'По-високата честота се възприема като по-висок тон.'
  },
  {
    question: 'Кое е вярно за Луната?',
    options: [
      'Свети със собствена светлина',
      'Отразява слънчева светлина',
      'Винаги е пълнолуние'
    ],
    correct: 1,
    why: 'Луната отразява светлината на Слънцето.'
  },
  {
    question: 'Кои цветове светлина се използват при RGB?',
    options: [
      'Червен, зелен и син',
      'Червен, жълт и черен',
      'Бял, сив и черен'
    ],
    correct: 0,
    why: 'Екраните смесват червена, зелена и синя светлина.'
  },
  {
    question: 'Какво влияе на електрическия ток при постоянно напрежение?',
    options: [
      'Цветът на жицата',
      'Съпротивлението',
      'Денят от седмицата'
    ],
    correct: 1,
    why: 'Според закона на Ом токът намалява, когато съпротивлението се увеличи.'
  },
  {
    question: 'Какво е фотосинтеза?',
    options: [
      'Процес, при който растенията използват светлина',
      'Движение на планетите',
      'Образуване на звукова вълна'
    ],
    correct: 0,
    why: 'Растенията използват светлинна енергия, за да произвеждат органични вещества.'
  },
  {
    question: 'Кое тяло пада по-бързо във вакуум от една и съща височина?',
    options: [
      'По-тежкото',
      'По-лекото',
      'И двете едновременно'
    ],
    correct: 2,
    why: 'Без съпротивление на въздуха телата падат с еднакво ускорение на едно и също място.'
  },
  {
    question: 'Как работи Wi-Fi?',
    options: [
      'Чрез радиовълни',
      'Чрез звукови вълни',
      'Само чрез спътници'
    ],
    correct: 0,
    why: 'Wi-Fi свързва устройства в мрежа чрез радиосигнали.'
  },
  {
    question: 'Кога се образува слънчево затъмнение?',
    options: [
      'Когато Луната застане между Земята и Слънцето',
      'При всяко пълнолуние',
      'Когато Слънцето угасне'
    ],
    correct: 0,
    why: 'Слънчевото затъмнение настъпва, когато Луната закрива Слънцето от определени места на Земята.'
  }
];

const QUIZ_LENGTH = 5;

let quizQuestions = [];
let quizPosition = 0;
let quizCorrect = 0;
let quizAnswered = false;

function startQuiz() {
  quizQuestions = [...quizBank]
    .sort(() => Math.random() - .5)
    .slice(0, QUIZ_LENGTH);

  quizPosition = 0;
  quizCorrect = 0;

  showQuizQuestion();
}

function showQuizQuestion() {
  quizAnswered = false;

  quizFeedback.textContent = '';
  quizReset.hidden = true;
  quizOptions.replaceChildren();

  quizScore.textContent =
    `Верни отговори: ${quizCorrect}`;

  if (quizPosition >= quizQuestions.length) {
    quizCounter.textContent =
      'ПРЕДИЗВИКАТЕЛСТВОТО Е ГОТОВО';

    quizTitle.textContent =
      `Твоят резултат: ${quizCorrect} от ${QUIZ_LENGTH}`;

    quizFeedback.textContent =
      quizCorrect === QUIZ_LENGTH
        ? 'Отлично! Позна всички отговори.'
        : 'Браво, че опита! Можеш да играеш отново с други въпроси.';

    quizReset.textContent = 'Нов тест ↻';
    quizReset.hidden = false;

    return;
  }

  const item = quizQuestions[quizPosition];

  quizCounter.textContent =
    `ВЪПРОС ${quizPosition + 1} ОТ ${QUIZ_LENGTH}`;

  quizTitle.textContent = item.question;

  item.options.forEach((label, index) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.dataset.answer = String(index);
    button.textContent = label;

    quizOptions.appendChild(button);
  });
}

quizOptions.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-answer]');

  if (!button || quizAnswered) return;

  quizAnswered = true;

  const item = quizQuestions[quizPosition];

  const correct =
    Number(button.dataset.answer) === item.correct;

  if (correct) {
    quizCorrect++;
  }

  quizScore.textContent =
    `Верни отговори: ${quizCorrect}`;

  quizOptions.querySelectorAll('button').forEach((option) => {
    option.disabled = true;

    if (Number(option.dataset.answer) === item.correct) {
      option.classList.add('correct');
    }
  });

  if (!correct) {
    button.classList.add('incorrect');
  }

  quizFeedback.textContent =
    `${correct ? 'Правилно!' : 'Почти!'} ${item.why}`;

  quizReset.textContent =
    quizPosition === QUIZ_LENGTH - 1
      ? 'Виж резултата →'
      : 'Следващ въпрос →';

  quizReset.hidden = false;
});

quizReset.addEventListener('click', () => {
  if (quizPosition >= quizQuestions.length) {
    startQuiz();
  } else {
    quizPosition++;
    showQuizQuestion();
  }
});

startQuiz();


// 11–12. Общото меню и темата се управляват от navigation.js.


// ======================================================
// 13. АВТОМАТИЧНА ГОДИНА ВЪВ FOOTER
// ======================================================

$('#year').textContent = new Date().getFullYear();


// ======================================================
// 14. ПЪРВОНАЧАЛНО СЪСТОЯНИЕ НА ВУЛКАНА
// ======================================================

if (pressure && stage) {
  updatePressure();
}


// Малък 3D ефект върху интерактивните карти с теми.
(() => {
  const reduceMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (
    reduceMotion ||
    window.matchMedia('(hover: none)').matches
  ) {
    return;
  }

  document.querySelectorAll('.topic-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      card.style.setProperty('--pointer-x', `${x * 100}%`);
      card.style.setProperty('--pointer-y', `${y * 100}%`);

      card.style.setProperty(
        '--tilt-x',
        `${(0.5 - y) * 2.5}deg`
      );

      card.style.setProperty(
        '--tilt-y',
        `${(x - 0.5) * 2.5}deg`
      );
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--pointer-x', '50%');
      card.style.setProperty('--pointer-y', '25%');
    });
  });
})();


// ======================================================
// 15. ДЕМО И ЗАПАЗЕНИ ЕКСПЕРИМЕНТИ
// ======================================================

// Отваряне на демонстрация или запазен експеримент.
function openGeneratedSnapshot(item) {
  const spec = window.ExplainItExperiments.sanitize(
    item.generated
  );

  if (!spec) return false;

  activeRequest?.abort();
  latestRequestId++;

  $('#askButton').disabled = false;

  window.ExplainItCurrentQuestion =
    item.question || spec.title;

  questionInput.value =
    window.ExplainItCurrentQuestion;

  suggestionBox.hidden = true;

  renderAnswer(
    item.answer?.title || spec.title,
    item.answer?.text || spec.description,
    item.answer?.steps || [],
    {
      source: item.demo
        ? 'Готова демонстрация без AI'
        : item.local
          ? 'Запазен резервен експеримент'
          : 'Запазен AI експеримент',

      generated: spec,

      generatedSource: item.local
        ? 'local'
        : item.id
          ? 'saved'
          : 'demo',

      demo: item.demo === true,
      savedId: item.id
    }
  );

  return true;
}

$('#experimentDemo')?.addEventListener('click', () => {
  openGeneratedSnapshot({
    generated: window.ExplainItExperiments.demo,
    demo: true,
    question: 'Как се променя площта на правоъгълника?',
    answer: {
      title: 'Площ и периметър на правоъгълник',

      text: 'Площта е произведението на ширината и височината. Периметърът е два пъти сборът им.',

      steps: [
        'Избери ширина и височина.',
        'Промени ширината и виж графиката.',
        'Сравни площта при различни размери.'
      ]
    }
  });
});