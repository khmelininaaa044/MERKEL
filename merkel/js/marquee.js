// ─── БЕСШОВНЫЕ БЕГУЩИЕ СТРОКИ ───────────────────────
// Заполняет каждый трек двумя идентичными половинами, каждая шире вьюпорта,
// и задаёт длительность пропорционально ширине → анимация translateX(-50%)
// зацикливается без рывка и пустот на любом разрешении.
(function () {
  // селектор трека → скорость в px/сек
  const CONFIG = [
    { sel: ".marquee__track", speed: 50 },
    { sel: ".bestsellers__marquee-track", speed: 90 },
    { sel: ".engr__marquee-track", speed: 60 },
  ];

  const bases = new WeakMap(); // исходный HTML трека (одна порция контента)

  function build(track, speed) {
    const container = track.parentElement;
    if (!bases.has(track)) bases.set(track, track.innerHTML);
    const baseHTML = bases.get(track);

    // измеряем ширину одной порции контента
    track.innerHTML = baseHTML;
    const baseWidth = track.scrollWidth;
    if (!baseWidth) return;

    // повторяем порцию, пока одна «половина» не станет шире вьюпорта (+запас)
    const reps = Math.min(
      50,
      Math.max(1, Math.ceil(container.offsetWidth / baseWidth) + 1),
    );
    const groupHTML = baseHTML.repeat(reps);

    // трек = две идентичные половины → translateX(-50%) бесшовен
    track.innerHTML = groupHTML + groupHTML;

    const groupWidth = track.scrollWidth / 2;
    track.style.animationDuration = (groupWidth / speed).toFixed(2) + "s";
  }

  function buildAll() {
    CONFIG.forEach(({ sel, speed }) =>
      document.querySelectorAll(sel).forEach((t) => build(t, speed)),
    );
  }

  buildAll();
  // перестраиваем после загрузки шрифтов (иначе ширина меряется по фолбэку)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(buildAll);
  }

  // и после полной загрузки (картинки в треках получают реальную ширину)
  window.addEventListener("load", buildAll);

  // и при ресайзе, чтобы половина всегда оставалась шире экрана
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(buildAll, 200);
  });
})();
