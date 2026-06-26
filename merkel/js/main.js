import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildFigures } from './figures.js';
import { pulseGlow } from './effects.js';

gsap.registerPlugin(ScrollTrigger);

// ─── PRELOADER ─────────────────────────────────────
(function () {
  const preloader = document.getElementById('preloader');
  const letters = preloader.querySelectorAll('.preloader__letter');
  const strips = preloader.querySelectorAll('.preloader__face-strip');
  const final = preloader.querySelector('.preloader__final');

  document.documentElement.classList.add('is-loading');
  gsap.set(letters, { opacity: 0, scale: 0.5 });

  // Загружаем все картинки страницы параллельно пока идёт прелоадер
  const IMAGES = [
    'images/face.webp',
    'images/about1.webp',
    'images/best1.webp',
    'images/best2.webp',
    'images/best3.webp',
    'images/best4.webp',
    'images/best5.webp',
    'images/best6.webp',
    'images/best7.webp',
    'images/best8.webp',
    'images/best9.webp',
    'images/caterpillar.webp',
  ];

  const imagesReady = Promise.all(
    IMAGES.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = img.onerror = resolve;
          img.src = src;
        })
    )
  );

  function dismiss() {
    preloader.style.display = 'none';
    document.documentElement.classList.remove('is-loading');
  }

  // Ждём оба условия: анимация закончена И картинки загружены
  let resolveAnim;
  const animReady = new Promise((resolve) => {
    resolveAnim = resolve;
  });
  Promise.all([imagesReady, animReady]).then(dismiss);

  const tl = gsap.timeline();

  // 0–0.6s: буквы появляются
  tl.to(letters, {
    opacity: 1,
    scale: 1,
    duration: 0.5,
    stagger: 0.08,
    ease: 'back.out(1.4)',
  });

  // 0.6–3s: буквы волной + пульс масштаба
  letters.forEach((letter, i) => {
    tl.to(
      letter,
      {
        y: -24,
        scale: 1.08 + (i % 2) * 0.06,
        rotation: i % 2 === 0 ? 4 : -4,
        duration: 1.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: 3,
      },
      0.6 + i * 0.1
    );
  });

  // 0.6–3s: полосы лица смещаются
  tl.to(strips[0], { x: -20, duration: 0.8, ease: 'power1.inOut', yoyo: true, repeat: 2 }, 0.7);
  tl.to(strips[1], { x: 18, duration: 0.9, ease: 'power1.inOut', yoyo: true, repeat: 2 }, 0.9);
  tl.to(strips[2], { x: -14, duration: 1.0, ease: 'power1.inOut', yoyo: true, repeat: 2 }, 0.8);

  // 3–3.8s: затухание в чёрный
  tl.to(
    [letters, '.preloader__face'],
    {
      opacity: 0,
      duration: 0.8,
      ease: 'power2.in',
    },
    3.0
  );

  // 3.8–4.5s: появляется MERKEL
  tl.to(final, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 3.8);

  // 4.5–5s: MERKEL уходит
  tl.to(final, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 4.5);

  // 5s: fadeout прелоадера, резолвим анимацию — dismiss сработает когда загрузятся и картинки
  tl.to(
    preloader,
    {
      opacity: 0,
      duration: 0.3,
      ease: 'power1.in',
      onComplete: resolveAnim,
    },
    4.7
  );
})();

// ─── HERO + FACE ───────────────────────────────────
gsap.set('.site-face', { opacity: 0 });

// После прелоадера проявляем лицо по центру и подтягиваем заголовок хиро.
gsap.delayedCall(5.0, () => {
  gsap.to('.site-face', { opacity: 1, duration: 1, ease: 'power2.out' });
  gsap.from('.hero__content', { opacity: 0, duration: 1.2, ease: 'power2.out' });
});

// ДВИЖЕНИЕ ГОЛОВЫ: пока секция .intro въезжает снизу, лицо едет ПО ДИАГОНАЛИ
// (влево и чуть вниз) в левую часть intro. Без пина — лицо честно fixed,
// привязано к прокрутке появления секции, поэтому без дёрганья.
gsap.to('.site-face', {
  x: -350,
  y: 250,
  ease: 'none',
  scrollTrigger: {
    trigger: '.intro',
    start: 'top bottom', // intro только появилась снизу — голова ещё по центру
    end: 'top 25%', // intro заполнила экран — голова припаркована слева-внизу
    scrub: 0.6,
    invalidateOnRefresh: true,
  },
});

// ПОСЛЕ ПАРКОВКИ: голова перестаёт «висеть» на экране и едет вверх вместе
// с секцией. Обёртка двигается ровно на величину скролла (lock 1:1) —
// относительно .intro голова стоит на месте.
// Дистанция = пол-экрана + запас, чтобы низ головы гарантированно ушёл за
// верх вьюпорта на любой высоте экрана (иначе кусок торчит под хэдером).
const faceExit = () => window.innerHeight * 0.5 + 700;
gsap.to('.site-face-wrap', {
  y: () => -faceExit(),
  ease: 'none',
  scrollTrigger: {
    trigger: '.intro',
    start: 'top 25%', // ровно там, где закончилась диагональ
    end: () => '+=' + faceExit(), // travel == дистанция скролла → lock 1:1
    scrub: true,
    invalidateOnRefresh: true,
  },
});

// Контент справа мягко проявляется вместе с приездом головы.
gsap.from('.intro__content', {
  x: 60,
  opacity: 0,
  ease: 'none',
  scrollTrigger: {
    trigger: '.intro',
    start: 'top 70%',
    end: 'top 25%',
    scrub: 0.6,
  },
});

// ─── VIDEO REVEAL ──────────────────────────────────
// Плейсхолдер стартует свёрнутым в точку (за надписью РЕКЛАМА).
// При скролле до центра секции — пин + GSAP разворачивает круг на весь экран.
// Видео запускается когда раскрытие завершено.
(function videoReveal() {
  const placeholder = document.querySelector('.video-section__placeholder');
  const video = placeholder && placeholder.querySelector('video');
  if (!placeholder) return;

  gsap.set(placeholder, { clipPath: 'circle(0% at 50% 50%)' });

  let played = false;
  function playOnce() {
    if (played || !video) return;
    played = true;
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {});
    });
  }

  gsap.to(placeholder, {
    clipPath: 'circle(150% at 50% 50%)',
    ease: 'power3.inOut',
    scrollTrigger: {
      trigger: '.video-section',
      start: 'center center',
      end: '+=700',
      pin: true,
      scrub: 1,
      onUpdate: (self) => { if (self.progress >= 0.6) playOnce(); },
    },
  });
})();

// ─── ABOUT ─────────────────────────────────────────
gsap.from('.about__title', {
  scrollTrigger: { trigger: '.about', start: 'top 75%' },
  duration: 1,
  y: 40,
  opacity: 0,
  ease: 'power2.out',
});

gsap.from('.about__link', {
  scrollTrigger: { trigger: '.about', start: 'top 65%' },
  duration: 0.8,
  y: 20,
  opacity: 0,
  ease: 'power2.out',
  delay: 0.3,
});

// Плавная пульсация-глоу жёлтой кнопки
pulseGlow('.about__link');

// ─── ДЕКОРАТИВНЫЕ ФИГУРЫ (about + engraving) ───────
// Процедурная россыпь звёзд/искр/кружков (референс — /images/фигуры 1.png,
// /images/Frame 53.png). Каждая фигура — отдельный inline-SVG: появляется
// со stagger при въезде секции и бесконечно слегка дрейфует.
// type: star5 (5-конечная), spark8 (8-лучевая искра), dot (кружок)
// x/y — позиция центра в % секции, s — размер в px, c — цвет
(function decorFigures() {
  // hero: чёрная россыпь (референс — /images/главная черные.png, 1377×718).
  // Верхний и нижний кластеры, центр пуст — там лицо и заголовок.
  const HERO_FIGS = [
    { t: 'star5', x: 38.5, y: 15, s: 110, c: '#111111' },
    { t: 'spark8', x: 6.9, y: 27.2, s: 185, c: '#111111' },
    { t: 'star5', x: 27.2, y: 35.5, s: 55, c: '#111111' },
    { t: 'spark8', x: 69, y: 24.8, s: 95, c: '#111111' },
    { t: 'dot', x: 89.9, y: 23, s: 72, c: '#111111' },
    { t: 'star5', x: 3.8, y: 77.7, s: 52, c: '#111111' },
    { t: 'dot', x: 13.1, y: 97.1, s: 32, c: '#111111' },
    { t: 'spark8', x: 31.2, y: 91.9, s: 92, c: '#111111' },
    { t: 'dot', x: 78.1, y: 76.9, s: 42, c: '#111111' },
    { t: 'spark8', x: 98.2, y: 72.4, s: 46, c: '#111111' },
    { t: 'star5', x: 91.7, y: 88, s: 46, c: '#111111' },
  ];

  // about: россыпь по всей секции
  const ABOUT_FIGS = [
    { t: 'spark8', x: 4, y: 13, s: 70, c: '#f2c94c' },
    { t: 'dot', x: 13, y: 13, s: 34, c: '#111111' },
    { t: 'spark8', x: 26, y: 16, s: 92, c: '#5fe3d0' },
    { t: 'dot', x: 45, y: 7, s: 22, c: '#ff2e93' },
    { t: 'star5', x: 38, y: 22, s: 58, c: '#7fb2f0' },
    { t: 'spark8', x: 49, y: 24, s: 60, c: '#27ae60' },
    { t: 'dot', x: 59, y: 26, s: 34, c: '#5fe3d0' },
    { t: 'star5', x: 63, y: 13, s: 30, c: '#9ee43a' },
    { t: 'spark8', x: 75, y: 16, s: 66, c: '#e01b1b' },
    { t: 'dot', x: 87, y: 21, s: 26, c: '#f2912b' },
    { t: 'spark8', x: 95, y: 19, s: 58, c: '#111111' },
    { t: 'dot', x: 84, y: 4, s: 26, c: '#a44bf0' },
    { t: 'star5', x: 84, y: 30, s: 40, c: '#ff79c0' },
    { t: 'star5', x: 69, y: 41, s: 92, c: '#2222e0' },
    { t: 'dot', x: 18, y: 37, s: 22, c: '#a44bf0' },
    { t: 'spark8', x: 31, y: 57, s: 52, c: '#111111' },
    { t: 'spark8', x: 14, y: 63, s: 74, c: '#ff2e93' },
    { t: 'star5', x: 6, y: 52, s: 56, c: '#e01b1b' },
    { t: 'dot', x: 4, y: 78, s: 22, c: '#ff79c0' },
    { t: 'spark8', x: 39, y: 90, s: 80, c: '#f2912b' },
    { t: 'dot', x: 51, y: 95, s: 26, c: '#c0152b' },
    { t: 'star5', x: 18, y: 87, s: 94, c: '#111111' },
    { t: 'star5', x: 7, y: 91, s: 30, c: '#2222e0' },
    { t: 'dot', x: 31, y: 84, s: 44, c: '#a44bf0' },
    { t: 'spark8', x: 91, y: 55, s: 72, c: '#9ee43a' },
    { t: 'spark8', x: 97, y: 67, s: 30, c: '#5fe3d0' },
    { t: 'star5', x: 62, y: 80, s: 40, c: '#2222e0' },
    { t: 'star5', x: 77, y: 90, s: 66, c: '#f2c94c' },
    { t: 'star5', x: 86, y: 92, s: 40, c: '#2222e0' },
    { t: 'dot', x: 96, y: 86, s: 44, c: '#a44bf0' },
    { t: 'dot', x: 73, y: 77, s: 26, c: '#7fb2f0' },
  ];
   
  // engraving: раскладка снята с /images/Frame 53.png (1418×1194).
  // Левая-центральная зона пустая — туда ложится фото (662×883).
  // a:"photo" — фигура обрамляет фото (привязка к его боксу),
  // без флага — фон секции в % (дальние правые фигуры за текстом).
  const ENGRAVING_FIGS = [
    // верхняя полоса
    { t: 'spark8', x: 2.5, y: 3.5, s: 92, c: '#f2c94c', a: 'photo' },
    { t: 'dot', x: 12, y: 5, s: 46, c: '#111111', a: 'photo' },
    { t: 'spark8', x: 26, y: 7, s: 108, c: '#5fe3d0', a: 'photo' },
    { t: 'star5', x: 38, y: 8.5, s: 70, c: '#7fb2f0', a: 'photo' },
    { t: 'dot', x: 45.5, y: 2.5, s: 24, c: '#ff2e93', a: 'photo' },
    { t: 'dot', x: 84.5, y: 1.5, s: 28, c: '#a44bf0' },
    { t: 'star5', x: 64, y: 5.5, s: 40, c: '#9ee43a' },
    { t: 'spark8', x: 76, y: 6.5, s: 76, c: '#e01b1b' },
    { t: 'dot', x: 88.5, y: 9, s: 28, c: '#f2912b' },
    { t: 'spark8', x: 96.5, y: 8.5, s: 70, c: '#111111' },
    { t: 'spark8', x: 51, y: 11, s: 62, c: '#27ae60', a: 'photo' },
    { t: 'dot', x: 59.5, y: 12.5, s: 46, c: '#5fe3d0' },
    { t: 'star5', x: 84.5, y: 14, s: 36, c: '#ff79c0' },
    // средняя зона
    { t: 'star5', x: 2, y: 23, s: 44, c: '#9ee43a', a: 'photo' },
    { t: 'star5', x: 66, y: 21, s: 96, c: '#2222e0' },
    { t: 'dot', x: 89.5, y: 24, s: 62, c: '#111111' },
    { t: 'dot', x: 1.5, y: 40, s: 30, c: '#ff2e93', a: 'photo' },
    { t: 'dot', x: 53, y: 23, s: 24, c: '#a44bf0', a: 'photo' },
    { t: 'dot', x: 80, y: 33, s: 48, c: '#a44bf0' },
    { t: 'star5', x: 98, y: 31, s: 30, c: '#5fe3d0' },
    { t: 'star5', x: 54.5, y: 35, s: 36, c: '#f2912b', a: 'photo' },
    { t: 'dot', x: 61.5, y: 35.5, s: 26, c: '#7fb2f0' },
    { t: 'spark8', x: 90, y: 36, s: 80, c: '#f2912b' },
    { t: 'star5', x: 73.5, y: 40, s: 88, c: '#f2c94c' },
    { t: 'dot', x: 53, y: 43, s: 24, c: '#c0152b', a: 'photo' },
    { t: 'star5', x: 90, y: 44.5, s: 40, c: '#2222e0' },
    // нижняя-средняя
    { t: 'star5', x: 2, y: 53.5, s: 48, c: '#2222e0', a: 'photo' },
    { t: 'dot', x: 87.5, y: 52, s: 26, c: '#f2912b' },
    { t: 'star5', x: 59.5, y: 55, s: 38, c: '#9ee43a' },
    { t: 'spark8', x: 97.5, y: 58, s: 64, c: '#111111' },
    { t: 'dot', x: 2, y: 71, s: 44, c: '#5fe3d0', a: 'photo' },
    { t: 'spark8', x: 74.5, y: 60, s: 62, c: '#e01b1b' },
    { t: 'dot', x: 59.5, y: 63, s: 40, c: '#5fe3d0' },
    { t: 'spark8', x: 53.5, y: 69.5, s: 62, c: '#27ae60', a: 'photo' },
    { t: 'star5', x: 73.5, y: 69, s: 92, c: '#2222e0' },
    { t: 'spark8', x: 89, y: 68, s: 94, c: '#9ee43a' },
    { t: 'spark8', x: 64, y: 77, s: 92, c: '#ff2e93' },
    { t: 'spark8', x: 2.5, y: 81.5, s: 62, c: '#27ae60', a: 'photo' },
    { t: 'dot', x: 80.5, y: 79, s: 62, c: '#111111' },
    { t: 'star5', x: 98.5, y: 81, s: 36, c: '#5fe3d0' },
    // нижняя полоса
    { t: 'dot', x: 2.5, y: 88, s: 28, c: '#ff79c0', a: 'photo' },
    { t: 'star5', x: 55, y: 84.5, s: 56, c: '#e01b1b', a: 'photo' },
    { t: 'star5', x: 62.5, y: 90, s: 40, c: '#2222e0' },
    { t: 'dot', x: 73.5, y: 87.5, s: 26, c: '#7fb2f0' },
    { t: 'star5', x: 16.5, y: 92.5, s: 96, c: '#111111', a: 'photo' },
    { t: 'star5', x: 6, y: 96.5, s: 36, c: '#2222e0', a: 'photo' },
    { t: 'dot', x: 32, y: 93.5, s: 52, c: '#a44bf0', a: 'photo' },
    { t: 'spark8', x: 39, y: 96, s: 76, c: '#f2912b', a: 'photo' },
    { t: 'dot', x: 51.5, y: 96, s: 24, c: '#c0152b', a: 'photo' },
    { t: 'spark8', x: 59.5, y: 95, s: 84, c: '#5fe3d0' },
    { t: 'star5', x: 76.5, y: 94, s: 70, c: '#f2c94c' },
    { t: 'star5', x: 84.5, y: 96, s: 40, c: '#2222e0' },
    { t: 'dot', x: 93, y: 92, s: 52, c: '#a44bf0' },
  ];

  // hero: чёрные фигуры, появляются после прелоадера (~5с), без скролл-триггера
  buildFigures(document.getElementById('heroFigures'), HERO_FIGS, { appearDelay: 5.2 });
  buildFigures(document.getElementById('aboutFigures'), ABOUT_FIGS);
  // engraving: фигуры с a:"photo" обрамляют фикс. фото (662px) — привязка к его боксу
  buildFigures(document.getElementById('engravingFigures'), ENGRAVING_FIGS, {
    anchorEl: document.querySelector('.engraving__media'),
    anchorBox: { L: 4.2, W: 46.7, T: 13, H: 74 },
  });
})();

// ─── BESTSELLERS ───────────────────────────────────
gsap.from('.bestsellers__card', {
  scrollTrigger: { trigger: '.bestsellers__grid', start: 'top 80%' },
  duration: 0.9,
  y: 60,
  opacity: 0,
  stagger: 0.15,
  ease: 'power2.out',
});

// ─── ENGRAVING ─────────────────────────────────────
gsap.from('.engraving__content', {
  scrollTrigger: { trigger: '.engraving', start: 'top 75%' },
  duration: 1,
  x: 60,
  opacity: 0,
  ease: 'power2.out',
  delay: 0.2,
});

const cleanImage = document.querySelector('.engraving__image--clean');

gsap.to(cleanImage, {
  clipPath: 'inset(0 100% 0 0)',
  ease: 'none',

  scrollTrigger: {
    trigger: '#engraving',
    start: '35% center',
    end: '60% center',
    scrub: true,
  },
});

// ─── QUIZ ──────────────────────────────────────────
gsap.from('.quiz__title', {
  scrollTrigger: { trigger: '.quiz', start: 'top 80%' },
  duration: 1.1,
  scale: 0.9,
  opacity: 0,
  ease: 'power3.out',
});

// Плавная пульсация-глоу жёлтой кнопки (как в about)
pulseGlow('.quiz__link');

// ─── FOOTER ────────────────────────────────────────
gsap.from('.footer__logo', {
  scrollTrigger: { trigger: '.footer', start: 'top 90%' },
  duration: 1.2,
  y: 80,
  opacity: 0,
  ease: 'power3.out',
});

// ─── CATERPILLAR ───────────────────────────────────
(function caterpillar() {
  const IMG_SRC = 'images/caterpillar.webp';
  const SEGMENTS = 12;
  const BASE_W = 70;
  const BASE_H = 94;
  const DECAY = 0.88; // уменьшение размера к хвосту
  const SPACING = 25; // расстояние между центрами сегментов (px)
  const HEAD_LERP = 0.16; // плавность следования головы за курсором
  const WANDER_X = 110; // полуширина «восьмёрки» блуждания вокруг курсора
  const WANDER_Y = 64; // полувысота «восьмёрки»
  const WANDER_SPD = 0.009; // скорость блуждания (рад/кадр)

  const quizSection = document.querySelector('.quiz');

  const segments = Array.from({ length: SEGMENTS }, (_, i) => {
    const w = BASE_W * Math.pow(DECAY, i);
    const h = BASE_H * Math.pow(DECAY, i);
    const img = new Image();
    img.src = IMG_SRC;
    Object.assign(img.style, {
      position: 'fixed',
      pointerEvents: 'none',
      zIndex: String(50 - i), // ранние сегменты (голова) поверх поздних (хвост)
      width: w + 'px',
      height: h + 'px',
      objectFit: 'contain',
      opacity: '0',
      top: '0',
      left: '0',
      willChange: 'transform',
      transformOrigin: 'center center',
      transition: 'opacity 0.4s',
    });
    document.body.appendChild(img);
    return { el: img, w, h, x: 0, y: 0, a: -Math.PI / 2 };
  });

  let mx = 0,
    my = 0;
  let wander = 0; // фаза кругового блуждания
  let initialized = false;
  let visible = false; // секция .quiz во вьюпорте
  let secRect = quizSection.getBoundingClientRect(); // кеш: обновляем в tick и observer

  // Удерживаем точку в границах секции (с учётом половины головы)
  function clampToSection(x, y, r) {
    const padX = BASE_W / 2;
    const padY = BASE_H / 2;
    return {
      x: Math.min(Math.max(x, r.left + padX), r.right - padX),
      y: Math.min(Math.max(y, r.top + padY), r.bottom - padY),
    };
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        visible = e.isIntersecting;
        if (e.isIntersecting) {
          secRect = quizSection.getBoundingClientRect();
          if (!initialized) {
            const r = secRect;
            const s = clampToSection(r.left + r.width * 0.5, r.top + r.height * 0.5, r);
            mx = s.x;
            my = s.y;
            // выстраиваем гусеничку сразу в линию, без схлопывания в точку
            segments.forEach((seg, i) => {
              seg.x = s.x - i * SPACING;
              seg.y = s.y;
              seg.a = 0;
            });
            initialized = true;
          }
          segments.forEach((s) => (s.el.style.opacity = '1'));
        } else {
          segments.forEach((s) => (s.el.style.opacity = '0'));
        }
      });
    },
    { threshold: 0.15 }
  );
  observer.observe(quizSection);

  document.addEventListener('mousemove', (e) => {
    // Цель обновляется только пока курсор внутри секции .quiz —
    // вне секции гусеничка не преследует курсор, а блуждает на месте.
    // Используем кешированный secRect (обновляется в tick) — без reflow на каждое движение.
    if (!visible) return;
    const r = secRect;
    const inside =
      e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) return;
    mx = e.clientX;
    my = e.clientY;
  });

  function tick() {
    // Пока секция вне вьюпорта — гусеничка скрыта, не считаем ничего (без reflow)
    if (!visible) {
      requestAnimationFrame(tick);
      return;
    }

    secRect = quizSection.getBoundingClientRect();
    const r = secRect;

    // Цель = курсор + офсет по «восьмёрке» (лемниската Жероно) → голова
    // никогда не застывает, а рисует бесконечность вокруг точки курсора
    wander += WANDER_SPD;
    const target = clampToSection(
      mx + Math.cos(wander) * WANDER_X,
      my + Math.sin(wander * 2) * WANDER_Y,
      r
    );

    // Голова плавно тянется к курсору (в границах секции)
    const head = segments[0];
    const tx = target.x - head.x;
    const ty = target.y - head.y;
    head.x += tx * HEAD_LERP;
    head.y += ty * HEAD_LERP;
    if (tx || ty) head.a = Math.atan2(ty, tx); // смотрит по направлению движения

    // Тело тянется за головой, сохраняя расстояние между сегментами
    for (let i = 1; i < SEGMENTS; i++) {
      const prev = segments[i - 1];
      const seg = segments[i];
      const ahead = Math.atan2(prev.y - seg.y, prev.x - seg.x); // к сегменту впереди
      seg.x = prev.x - Math.cos(ahead) * SPACING;
      seg.y = prev.y - Math.sin(ahead) * SPACING;
      seg.a = ahead;
    }

    segments.forEach((s) => {
      const rot = s.a * (180 / Math.PI) + 90;
      s.el.style.transform = `translate(${s.x - s.w / 2}px, ${s.y - s.h / 2}px) rotate(${rot}deg) scaleY(-1)`;
    });

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
