// Декоративный свет повторяет кадрирование фотографии object-fit: cover.
// Данные каталога и пользовательские формы этот скрипт не меняет.
const festiveHero = document.querySelector(".hero");
const festivePicture = festiveHero?.querySelector(".hero__picture");
const festiveImage = festivePicture?.querySelector("img");
const festiveLights = festiveHero?.querySelector(".hero-lights");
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
    festiveLights.style.width = `${width}px`;
    festiveLights.style.height = `${height}px`;
    festiveLights.style.left = `${frame.left - heroFrame.left + (frame.width - width) * position(horizontal)}px`;
    festiveLights.style.top = `${frame.top - heroFrame.top + (frame.height - height) * position(vertical)}px`;
  }
  function playFestiveLights() {
    festiveHero.classList.remove("is-lights-ready");
    requestAnimationFrame(() => {
      alignFestiveLights();
      requestAnimationFrame(() => festiveHero.classList.add("is-lights-ready"));
    });
  }
  const observer = new ResizeObserver(alignFestiveLights);
  observer.observe(festivePicture);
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
