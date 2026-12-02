// Небольшие улучшения интерфейса. Формы ничего не отправляют.
const modelVariants = {
  vanessa: { title: "Ванесса голубая", heights: [150, 180, 210] },
  sofia: { title: "София", heights: [150, 180, 210, 230] },
  yarkaya: { title: "Яркая", heights: [180, 210, 240] },
  elegant: { title: "Элегантная", heights: [150, 180, 210, 240] },
  slim: { title: "Стройная", heights: [150, 180, 210, 240] },
  glow: { title: "Сияние LED", heights: [150, 180, 210, 240] },
  classic: { title: "Классическая", heights: [120, 150, 180, 210] },
  blue: { title: "Голубая хвоя", heights: [120, 150, 180, 210, 240] },
  taiga: { title: "Таёжная", heights: [150, 180, 210, 240] },
  snow: { title: "Заснеженная", heights: [150, 180, 210, 240] },
  frost: { title: "Иней", heights: [180, 210, 240, 270] },
  snowlight: { title: "Заснеженная LED", heights: [180, 210] },
};
const modelSelect = document.querySelector("#model");
const heightSelect = document.querySelector("#height");
function updateOrderHeights(preferred) {
  if (!modelSelect || !heightSelect) return;
  const model = modelVariants[modelSelect.value];
  heightSelect.replaceChildren(
    ...model.heights.map(
      (height) => new Option(`${height} см`, String(height)),
    ),
  );
  if (model.heights.includes(Number(preferred))) heightSelect.value = preferred;
  document.querySelector("#order-model-name").textContent = model.title;
  document.querySelector("#order-size-note").textContent =
    `Высота ${heightSelect.value} см`;
}
if (modelSelect) {
  const params = new URLSearchParams(location.search);
  if (Object.hasOwn(modelVariants, params.get("model")))
    modelSelect.value = params.get("model");
  updateOrderHeights(params.get("height"));
  modelSelect.addEventListener("change", () => updateOrderHeights());
  heightSelect.addEventListener("change", () => {
    document.querySelector("#order-size-note").textContent =
      `Высота ${heightSelect.value} см`;
  });
}
const orderForm = document.querySelector("#order-form");
const dialog = document.querySelector("#order-dialog");
orderForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!orderForm.reportValidity()) return;
  const model = modelVariants[modelSelect.value];
  document.querySelector("#order-result").textContent =
    `${model.title}, ${heightSelect.value} см, количество: ${orderForm.elements.quantity.value}.`;
  dialog.showModal();
});
dialog
  ?.querySelectorAll("button")
  .forEach((button) => button.addEventListener("click", () => dialog.close()));
document
  .querySelector(".feedback-form")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();
    event.currentTarget.querySelector(".feedback-result").textContent =
      "Сообщение проверено. Это демонстрация: отправка не выполнялась.";
  });
