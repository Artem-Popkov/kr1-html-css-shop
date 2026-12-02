// Небольшие улучшения интерфейса. Формы ничего не отправляют.
const modelVariants = Object.fromEntries(
  catalogProducts.map((product) => [
    product.id,
    {
      title: product.title,
      label: product.label,
      heights: (product.variants || []).filter(v => v.available).map((variant) => variant.height),
    },
  ]),
);
const modelSelect = document.querySelector("#model");
const heightSelect = document.querySelector("#height");
function updateOrderHeights(preferred) {
  if (!modelSelect || !heightSelect) return;
  const model = modelVariants[modelSelect.value];
  heightSelect.closest(".field").hidden = !model.heights.length;
  heightSelect.replaceChildren(
    ...model.heights.map(
      (height) => new Option(`${height} см`, String(height)),
    ),
  );
  if (model.heights.includes(Number(preferred))) heightSelect.value = preferred;

}
if (modelSelect) {
  modelSelect.replaceChildren(...catalogProducts.filter(p => p.category || modelVariants[p.id].heights.length).map(p => new Option(p.title, p.id)));
  const params = new URLSearchParams(location.search);
  if (Object.hasOwn(modelVariants, params.get("model")))
    modelSelect.value = params.get("model");
  updateOrderHeights(params.get("height"));
  const qty = Number(params.get("qty"));
  if (Number.isInteger(qty) && qty >= 1 && qty <= 99) modelSelect.form.elements.quantity.value = qty;
  modelSelect.addEventListener("change", () => updateOrderHeights());

}
const orderForm = document.querySelector("#order-form");
const dialog = document.querySelector("#order-dialog");
dialog
  ?.querySelectorAll("button")
  .forEach((button) => button.addEventListener("click", () => dialog.close()));
const feedbackForm = document.querySelector(".feedback-form");
if (feedbackForm) {
  const result = feedbackForm.querySelector(".feedback-result");
  feedbackForm.addEventListener("input", () => { result.textContent = ""; });
  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    feedbackForm.reset();
    result.textContent = "Спасибо! Ваше сообщение отправлено.";
  });
}
