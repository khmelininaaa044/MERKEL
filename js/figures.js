// ─── ДЕКОРАТИВНЫЕ ФИГУРЫ ────────────────────────────
// Процедурная россыпь звёзд/искр/кружков (референсы — /images/фигуры 1.png,
// Frame 53*.png, главная черные.png). Каждая фигура — отдельный inline-SVG:
// появляется со stagger и бесконечно слегка дрейфует. Общий генератор для
// всех страниц (index, about и т.д.) — позиции задаются массивом FIGS.
//
// FIGS: [{ t, x, y, s, c, a? }]
//   t — 'star5' | 'spark8' | 'dot'
//   x/y — центр в % слоя, s — размер px, c — цвет
//   a:'photo' — привязка к боксу anchorEl (а не к % слоя)
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const NS = "http://www.w3.org/2000/svg";
const rand = (min, max) => min + Math.random() * (max - min);

// Точки звезды: spikes лучей, чередуем внешний/внутренний радиус
function starPoints(spikes, outerR, innerR) {
  const pts = [];
  const step = Math.PI / spikes;
  let ang = -Math.PI / 2;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(
      (50 + Math.cos(ang) * r).toFixed(2) + "," + (50 + Math.sin(ang) * r).toFixed(2),
    );
    ang += step;
  }
  return pts.join(" ");
}

// Фоновый дрейф: у каждой фигуры свои амплитуда/скорость, рассинхрон.
// Возвращает массив твинов → их можно ставить на паузу вне вьюпорта.
function drift(els) {
  return els.map((el) =>
    gsap.to(el, {
      x: rand(-20, 20),
      y: rand(-20, 20),
      rotation: rand(-24, 24),
      duration: rand(2, 4),
      yoyo: true,
      repeat: -1,
      delay: rand(0, 1.5),
    })
  );
}

/**
 * Генерирует SVG-фигуры в слое layer.
 * opts:
 *   anchorEl   — элемент, к боксу которого привязываются фигуры с a:'photo'
 *   anchorBox  — { L, W, T, H } положение «дырки» в координатах референса (%)
 *   appearDelay — число: появление по таймеру (иначе по въезду секции в viewport)
 */
export function buildFigures(layer, FIGS, opts = {}) {
  if (!layer) return [];
  layer.classList.add('fig-layer');
  const { anchorEl, anchorBox, appearDelay } = opts;
  const section = layer.closest("section") || layer.parentElement;
  const anchored = []; // {el, fx, fy} — позиционируются от бокса anchorEl

  const els = FIGS.map((f) => {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    Object.assign(svg.style, {
      width: f.s + "px",
      height: f.s + "px",
      marginLeft: -f.s / 2 + "px",
      marginTop: -f.s / 2 + "px",
    });

    if (f.a === "photo" && anchorEl) {
      anchored.push({ el: svg, fx: f.x, fy: f.y }); // left/top зададим ниже
    } else {
      svg.style.left = f.x + "%";
      svg.style.top = f.y + "%";
    }

    let shape;
    if (f.t === "dot") {
      shape = document.createElementNS(NS, "circle");
      shape.setAttribute("cx", "50");
      shape.setAttribute("cy", "50");
      shape.setAttribute("r", "44");
    } else {
      shape = document.createElementNS(NS, "polygon");
      shape.setAttribute(
        "points",
        f.t === "spark8" ? starPoints(8, 50, 17) : starPoints(5, 48, 19),
      );
    }
    shape.setAttribute("fill", f.c);
    svg.appendChild(shape);
    layer.appendChild(svg);
    return svg;
  });

  // Пересчёт позиций привязанных к боксу фигур (фикс. размер элемента →
  // обрамляют его при любой ширине)
  if (anchored.length && anchorEl && anchorBox) {
    const reposition = () => {
      const sr = section.getBoundingClientRect();
      const pr = anchorEl.getBoundingClientRect();
      const x0 = pr.left - sr.left;
      const y0 = pr.top - sr.top;
      anchored.forEach(({ el, fx, fy }) => {
        el.style.left = x0 + ((fx - anchorBox.L) / anchorBox.W) * pr.width + "px";
        el.style.top = y0 + ((fy - anchorBox.T) / anchorBox.H) * pr.height + "px";
      });
    };
    reposition();
    window.addEventListener("resize", reposition);
  }

  // Появление: scale+fade со случайным stagger.
  // appearDelay (число) → по таймеру, иначе → по въезду секции (ScrollTrigger).
  gsap.set(els, { opacity: 0, scale: 0, rotation: () => rand(-30, 30) });
  const appearVars = {
    opacity: 1,
    scale: 1,
    rotation: 0,
    duration: 0.6,
    ease: "back.out(1.7)",
    stagger: { each: 0.04, from: "random" },
    onComplete: () => {
      // Дрейф работает только пока секция во вьюпорте — экономит CPU
      const driftTweens = drift(els);
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) =>
          driftTweens.forEach((t) => (self.isActive ? t.resume() : t.pause())),
      });
    },
  };
  if (typeof appearDelay === "number") {
    appearVars.delay = appearDelay;
  } else {
    appearVars.scrollTrigger = { trigger: section, start: "top 70%" };
  }
  gsap.to(els, appearVars);

  return els;
}
