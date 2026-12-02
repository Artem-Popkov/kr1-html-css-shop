// ПР15. Функции обработки данных отделены от интерфейса.
function validatePrice(price) {
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    throw new RangeError("Цена должна быть конечным неотрицательным числом.");
  }
}

function formatPrice(price) {
  validatePrice(price);
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

// Возвращает сумму скидки, а не итоговую цену.
function calculateDiscount(price, discountPercent) {
  validatePrice(price);
  if (
    typeof discountPercent !== "number" ||
    !Number.isFinite(discountPercent) ||
    discountPercent < 0 ||
    discountPercent > 100
  ) {
    throw new RangeError("Процент скидки должен быть числом от 0 до 100.");
  }
  return Math.round(((price * discountPercent) / 100) * 100) / 100;
}

function calculateFinalPrice(price, discountPercent) {
  const discount = calculateDiscount(price, discountPercent);
  return Math.round((price - discount) * 100) / 100;
}

function getProductStatus(product) {
  const canOrder = product.isAvailable === true && product.price > 0;
  if (!canOrder) return "Пока недоступна";
  if (product.discountPercent > 0) return "Доступна со скидкой";
  return "Доступна для выбора";
}

function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(
    product.price,
    product.discountPercent,
  );
  return `${product.title}: от ${formatPrice(finalPrice)}. ${getProductStatus(product)}.`;
}

console.group("ПР15 — Тихий лес: данные и функции");
console.log("Объект:", demoProduct);
console.log(
  "Типы:",
  typeof demoProduct.title,
  typeof demoProduct.price,
  typeof demoProduct.isAvailable,
  typeof demoProduct,
);
console.log("Цена:", formatPrice(demoProduct.price));
console.log(
  "Сумма скидки:",
  calculateDiscount(demoProduct.price, demoProduct.discountPercent),
);
console.log(
  "Цена после скидки:",
  calculateFinalPrice(demoProduct.price, demoProduct.discountPercent),
);
console.log("Статус:", getProductStatus(demoProduct));
console.log("Описание:", createProductSummary(demoProduct));
console.log(
  "Сравнение и логические операторы:",
  demoProduct.price > 0 && demoProduct.isAvailable,
  demoProduct.discountPercent === 0 || !demoProduct.isAvailable,
);
console.groupEnd();

const productSection = document.querySelector("[data-model]");
if (productSection) {
  const product = shopProducts.find(
    (item) => item.id === productSection.dataset.model,
  );
  const requestedHeight = Number(new URLSearchParams(location.search).get("height"));
  if (product.variants.some(v => v.available && v.height === requestedHeight)) {
    const radio = productSection.querySelector('input[name="height"][value="' + requestedHeight + '"]');
    if (radio) radio.checked = true;
  }
  productSection.querySelectorAll(".variant-panel").forEach((panel) => {
    const variant = product.variants.find(
      (item) => item.height === Number(panel.dataset.size),
    );
    panel.querySelector(".price").textContent = formatPrice(
      calculateFinalPrice(variant.price, product.discountPercent),
    );
    if (product.discountPercent > 0) {
      const note = document.createElement("p");
      note.className = "small";
      note.textContent = `До скидки: ${formatPrice(variant.price)}. Скидка модели ${product.discountPercent}%: ${formatPrice(calculateDiscount(variant.price, product.discountPercent))}.`;
      panel.querySelector(".price").after(note);
    }
  });
  if (typeof variantApiEnabled !== "undefined" && variantApiEnabled) {
    async function loadVariant(height) {
      const panel = productSection.querySelector(`.variant-panel[data-size="${height}"]`);
      const dimensions = panel.querySelector("p.small:last-of-type");
      try {
        const response = await fetch(`/api/products/${product.id}/variant?height=${height}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const variant = await response.json();
        panel.querySelector(".price").textContent = formatPrice(variant.finalPrice);
        dimensions.textContent = `Высота ${variant.height} см · ширина по веткам около ${variant.diameter} см`;
      } catch (error) {
        dimensions.textContent = "Показана цена каталога. Не удалось обновить данные с сервера.";
        console.warn("Ошибка загрузки варианта", error);
      }
    }
    productSection.querySelectorAll('input[name="height"]').forEach((radio) => {
      radio.addEventListener("change", () => loadVariant(radio.value));
      if (radio.checked) loadVariant(radio.value);
    });
  }

}

document.querySelectorAll(".product-card").forEach((card) => {
  const product = shopProducts.find(
    (item) => item.title.toLocaleLowerCase("ru") === card.dataset.name,
  );
  const price = calculateFinalPrice(product.price, product.discountPercent);
  card.dataset.price = String(price);
  card.querySelector(".product-card__bottom strong").textContent =
    `от ${formatPrice(price)}`;
});

const catalogTools = document.querySelector("#catalog-tools");
if (catalogTools) {
  const grid = document.querySelector("#collection .products-grid");
  const existing = new Set([...grid.querySelectorAll(".product-card__photo")].map(a => a.pathname.split("/").pop()));
  for (const model of catalogProducts) {
    const file = model.id + ".html";
    if (existing.has(file)) continue;
    const card = document.querySelector("#catalog-item").content.firstElementChild.cloneNode(true);
    Object.assign(card.dataset, {name: model.title.toLocaleLowerCase("ru"), material: model.material || "",
      price: model.price, led: Boolean(model.led), snow: Boolean(model.snow)});
    card.dataset.department = model.category || "trees";
    card.querySelectorAll("a").forEach(a => a.href = "products/" + file);
    const img = card.querySelector("img");
    img.src = model.image || "images/trees/" + model.id + "-480.webp";
    img.alt = model.title;
    card.querySelector("h3 a").textContent = model.title;
    card.querySelector(".eyebrow").textContent = accessoryCategories[model.category] || model.material + " хвоя";
    grid.append(card);
  }
  const cards = [...grid.children];
  const searchable = new Map(catalogProducts.map(model => [model.title.toLocaleLowerCase("ru"), storeSearch.modelText(model)]));
  const categories = [...document.querySelectorAll("[data-category]")];
  const params = new URLSearchParams(location.search);
  function inCategory(card, category) {
    return category === "all" || (card.dataset.department || "trees") === category || card.dataset[category] === "true";
  }
  categories.forEach(button => {
    const category = button.dataset.category;
    button.querySelector("span").textContent = cards.filter(card => inCategory(card, category)).length;
  });
  const initialCategory = params.get("category") || ({"#snow-collection":"snow","#light-collection":"led"})[location.hash];
  let category = categories.some(button => button.dataset.category === initialCategory) ? initialCategory : "all";
  catalogTools.elements.search.value = params.get("q") || "";
  categories.forEach(button => button.addEventListener("click", () => {
    category = button.dataset.category;
    filterCatalog();
    const filters = catalogTools.closest("aside");
    const top = matchMedia("(max-width:767px)").matches ? filters.getBoundingClientRect().bottom : document.querySelector(".site-header").offsetHeight;
    if (grid.getBoundingClientRect().top < top) window.scrollBy(0,grid.getBoundingClientRect().top-top-12);
  }));
  function filterCatalog() {
    categories.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.category === category)));
    const query = catalogTools.elements.search.value
      .trim()
      .toLocaleLowerCase("ru");
    const materialField = catalogTools.elements.material;
    materialField.closest(".field").hidden = Boolean(accessoryCategories[category]);
    const material = accessoryCategories[category] ? "" : materialField.value;
    const direction = catalogTools.elements.sort.value;
    let visible = 0;
    const ordered = [...cards];
    if (direction === "asc" || direction === "desc") {
      ordered.sort((a, b) =>
        direction === "asc"
          ? Number(a.dataset.price) - Number(b.dataset.price)
          : Number(b.dataset.price) - Number(a.dataset.price),
      );
    }
    ordered.forEach((card) => {
      const matches =
        (!query || storeSearch.matches(searchable.get(card.dataset.name) || card.dataset.name, query)) &&
        inCategory(card, category) &&
        (!material || card.dataset.material === material);
      card.hidden = !matches;
      if (matches) visible++;
      grid.append(card);
    });
    document.querySelector("#catalog-count").textContent =
      `Найдено ${visible} из ${cards.length} товаров`;
    document.querySelector("#catalog-empty").hidden = visible !== 0;
  }
  catalogTools.addEventListener("submit", (event) => event.preventDefault());
  catalogTools.addEventListener("input", filterCatalog);
  catalogTools.addEventListener("change", filterCatalog);
  catalogTools.addEventListener("reset", () => { category = "all"; setTimeout(filterCatalog, 0); });
  filterCatalog();
}

// Появление ряда по образцу карточек TurboKart.
const collectionCards = document.querySelectorAll(".home-preview .products-grid .product-card, #collection .products-grid .product-card");
if (collectionCards.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || target.hidden) continue;
      target.classList.add("in-frame");
      observer.unobserve(target);
    }
  }, {threshold: .25, rootMargin: "0px 0px -64px 0px"});
  collectionCards.forEach((card, index) => {
    card.classList.add("scroll-frame");
    card.style.setProperty("--card-delay", (index % 3) * 90 + "ms");
    observer.observe(card);
  });
}
