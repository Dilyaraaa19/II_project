/* =========================================
   ИИ в робототехнике
   Полный скрипт сайта
========================================= */

/* Мобильное меню */

const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

if (burger && menu) {
  burger.addEventListener('click', () => {
    menu.classList.toggle('open');
  });

  document.querySelectorAll('#menu a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
    });
  });
}

/* =========================================
   Плавное появление секций при прокрутке
========================================= */

const revealItems = document.querySelectorAll('.reveal');

function showRevealItem(item) {
  item.classList.add('visible');
}

/* Показываем элементы, которые уже видны при загрузке страницы */
function checkVisibleReveals() {
  const windowHeight = window.innerHeight;

  revealItems.forEach(item => {
    const rect = item.getBoundingClientRect();

    if (rect.top < windowHeight * 0.9 && rect.bottom > 0) {
      showRevealItem(item);
    }
  });
}

const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        showRevealItem(entry.target);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0,
    rootMargin: '0px 0px -10% 0px'
  }
);

revealItems.forEach(item => {
  revealObserver.observe(item);
});

window.addEventListener('load', checkVisibleReveals);
window.addEventListener('scroll', checkVisibleReveals);
window.addEventListener('resize', checkVisibleReveals);

checkVisibleReveals();

/* =========================================
   Анимированные счётчики
========================================= */

const counterObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        return;
      }

      const element = entry.target;
      const target = Number(element.dataset.target);
      const duration = 1800;
      const startTime = performance.now();

      function updateCounter(now) {
        const progress = Math.min((now - startTime) / duration, 1);

        /* Плавное замедление в конце анимации */
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.floor(target * easedProgress);

        element.textContent = currentValue.toLocaleString('ru-RU');

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      }

      requestAnimationFrame(updateCounter);

      counterObserver.unobserve(element);
    });
  },
  {
    threshold: 0.3
  }
);

document.querySelectorAll('.stat-value').forEach(item => {
  counterObserver.observe(item);
});

/* =========================================
   Плавная прокрутка по ссылкам меню
========================================= */

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const targetId = link.getAttribute('href');

    if (targetId === '#') {
      return;
    }

    const target = document.querySelector(targetId);

    if (!target) {
      return;
    }

    event.preventDefault();

    const header = document.querySelector('header');
    const headerHeight = header ? header.offsetHeight : 0;

    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - headerHeight,
      behavior: 'smooth'
    });
  });
});

/* =========================================
   Небольшой параллакс для светящихся орбов
========================================= */

const orbs = document.querySelectorAll('.orb');

window.addEventListener('scroll', () => {
  const scrollPosition = window.scrollY;

  orbs.forEach((orb, index) => {
    const speed = 0.05 + index * 0.02;
    orb.style.transform = `translateY(${scrollPosition * speed}px)`;
  });
});

/* =========================================
   Анимированный робот
========================================= */

const robotWalker = document.querySelector('.robot-walker');
const robotThoughts = document.querySelectorAll('.robot-thought');

let currentThought = 0;
let robotStopped = false;
let robotTimeout = null;

/* Мысли робота во время движения */

if (robotThoughts.length > 0) {
  setInterval(() => {
    if (robotStopped) {
      return;
    }

    robotThoughts.forEach(thought => {
      thought.classList.remove('active');
    });

    robotThoughts[currentThought].classList.add('active');

    currentThought++;

    if (currentThought >= robotThoughts.length) {
      currentThought = 0;
    }
  }, 2600);
}

/* Очистка реакции робота */

function resetRobotReaction() {
  if (!robotWalker) {
    return;
  }

  clearTimeout(robotTimeout);

  robotWalker.classList.remove(
    'stopped',
    'look-left',
    'look-right',
    'pointing'
  );

  document.querySelectorAll('.text-selected').forEach(item => {
    item.classList.remove('text-selected');
  });

  document.querySelectorAll('.target-thought').forEach(item => {
    item.remove();
  });

  robotStopped = false;
}

/* Нажатие на текст: робот останавливается и указывает на него */

const clickableTexts = document.querySelectorAll(
  'h1, h2, h3, h4, p, li, .stat-label, .timeline-item, .company, .card, .problem'
);

clickableTexts.forEach(text => {
  text.addEventListener('click', event => {
    if (!robotWalker) {
      return;
    }

    event.stopPropagation();

    /* Если нажали на уже выбранный текст — возвращаем робота в движение */
    if (text.classList.contains('text-selected')) {
      resetRobotReaction();
      return;
    }

    resetRobotReaction();

    robotStopped = true;

    const textRect = text.getBoundingClientRect();
    const robotRect = robotWalker.getBoundingClientRect();

    const textCenterX = textRect.left + textRect.width / 2;
    const robotCenterX = robotRect.left + robotRect.width / 2;

    robotWalker.classList.add('stopped');

    if (textCenterX < robotCenterX) {
      robotWalker.classList.add('look-left');
    } else {
      robotWalker.classList.add('look-right');
    }

    robotWalker.classList.add('pointing');
    text.classList.add('text-selected');

    /* Убираем обычные мысли и показываем реакцию */
    robotThoughts.forEach(thought => {
      thought.classList.remove('active');
    });

    const targetThought = document.createElement('div');
    targetThought.className = 'robot-thought active target-thought';
    targetThought.textContent = 'Смотрю на этот текст';

    robotWalker.appendChild(targetThought);

    /* Через 4 секунды робот продолжает ехать */
    robotTimeout = setTimeout(() => {
      resetRobotReaction();
    }, 4000);
  });
});

/* Клик по пустому месту возвращает робота в движение */

document.addEventListener('click', event => {
  if (!robotWalker) {
    return;
  }

  if (
    event.target.closest('.robot-walker') ||
    event.target.closest(
      'h1, h2, h3, h4, p, li, .stat-label, .timeline-item, .company, .card, .problem'
    )
  ) {
    return;
  }

  resetRobotReaction();
});