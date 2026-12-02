// Декоративный свет повторяет кадрирование фотографии object-fit: cover.
// Данные каталога и пользовательские формы этот скрипт не меняет.
const festiveHero = document.querySelector(".hero");
const festivePicture = festiveHero?.querySelector(".hero__picture");
const festiveImage = festivePicture?.querySelector("img");
const festiveLights = festiveHero?.querySelector(".hero-lights");
const topper = document.querySelector(".tree-topper");
const replayLights = festiveHero?.querySelector(".hero-replay");

if (festiveHero && festiveImage && festiveLights) {
  const frameWidth = 1536;
  const frameHeight = 1024;
  function alignFestiveLights() {
    const frame = festivePicture.getBoundingClientRect();
    const heroFrame = festiveHero.getBoundingClientRect();
    const scale = Math.max(
      frame.width / frameWidth,
      frame.height / frameHeight,
    );
    const [horizontal, vertical] =
      getComputedStyle(festiveImage).objectPosition.split(" ");
    const position = (value) =>
      value?.endsWith("%") ? parseFloat(value) / 100 : 0.5;
    const width = frameWidth * scale;
    const height = frameHeight * scale;
    const left = frame.left + (frame.width - width) * position(horizontal);
    const top = frame.top + (frame.height - height) * position(vertical);
    // Центр звезды совпадает с верхушкой в исходном кадре.
    topper.style.width = 120 * scale + "px";
    topper.style.left = left + window.scrollX + 1063 * scale + "px";
    topper.style.top = top + window.scrollY + 62 * scale + "px";
    festiveLights.style.width = `${width}px`;
    festiveLights.style.height = `${height}px`;
    festiveLights.style.left = `${left - heroFrame.left}px`;
    festiveLights.style.top = `${top - heroFrame.top}px`;
  }
  function playFestiveLights() {
    topper.classList.remove("is-lights-ready");
    festiveHero.classList.remove("is-lights-ready");
    requestAnimationFrame(() => {
      alignFestiveLights();
      requestAnimationFrame(() => {
        festiveHero.classList.add("is-lights-ready");
        topper.classList.add("is-lights-ready");
      });
    });
  }
  const observer = new ResizeObserver(alignFestiveLights);
  observer.observe(festivePicture);
  observer.observe(festiveHero);
  observer.observe(document.querySelector(".site-header"));
  festiveImage.addEventListener("load", alignFestiveLights);
  const ready = festiveImage.decode ? festiveImage.decode() : Promise.resolve();
  ready
    .catch(() => {})
    .then(() => {
      // Не рисуем свет на пустом фоне при ошибке загрузки фотографии.
      if (festiveImage.naturalWidth > 0) playFestiveLights();
    });
  replayLights?.addEventListener("click", playFestiveLights);
}

const stats = document.querySelector(".forest-stats");
if (stats) {
  const heights = shopProducts.flatMap(model => model.variants.map(v => v.height));
  const targets = {min:Math.min(...heights),models:shopProducts.length,height:Math.max(...heights)};
  const fields = [...stats.querySelectorAll("[data-count]")];
  function draw(progress) {
    fields.forEach(field => field.textContent = Math.round(targets[field.dataset.count]*progress));
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  const watch = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    watch.disconnect();
    const start = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - start) / 600);
      draw(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  });
  if (!motion.matches) watch.observe(stats);
  motion.addEventListener("change", () => {
    watch.disconnect();
    cancelAnimationFrame(frame);
    draw(1);
  });
}
