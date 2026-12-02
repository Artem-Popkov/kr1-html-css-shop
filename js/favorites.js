(() => {
  const root = new URL("../", document.currentScript.src);
  const key = "forest-favorites-v1";
  const models = new Map(catalogProducts.map(model => [model.id, model]));
  const grid = document.querySelector("#saved-list");
  const preview = document.querySelector("#saved-preview");
  function read() {
    try {
      const ids = JSON.parse(localStorage.getItem(key));
      return new Set(Array.isArray(ids) ? ids.filter(id => models.has(id)) : []);
    } catch { return new Set(); }
  }
  let saved = read();
  function heart(model) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "favorite-toggle";
    button.dataset.favorite = model.id;
    button.setAttribute("aria-label", "В избранном · " + model.title);
    return button;
  }
  function link(path, text) {
    const a = document.createElement("a");
    a.href = new URL(path, root);
    a.textContent = text;
    return a;
  }
  function savedCard(model) {
    const card = document.createElement("article");
    const photo = link("products/" + model.id + ".html", "");
    const img = document.createElement("img");
    img.src = new URL(model.image || "images/trees/" + model.id + "-480.webp", root);
    img.alt = model.title;
    img.loading = "lazy";
    photo.append(img);
    const title = document.createElement("h2");
    title.append(link(photo.href, model.title));
    const details = document.createElement("p");
    const prices = (model.variants || []).filter(v => v.available).map(v => calculateFinalPrice(v.price, model.discountPercent));
    details.textContent = model.category ? formatPrice(model.price) : prices.length ? "от " + formatPrice(Math.min(...prices)) : "Нет в наличии";
    card.append(photo, title, details, heart(model));
    return card;
  }
  function render() {
    if (grid) {
      grid.replaceChildren(...Array.from(saved, id => savedCard(models.get(id))));
      if (!saved.size) {
        const hint = document.createElement("p");
        hint.textContent = "Нажмите сердечко рядом с ёлкой, чтобы вернуться к ней позже.";
        const browse = link("catalog.html", "Выбрать ёлку");
        browse.className = "button";
        grid.append(hint, browse);
      }
    }
    if (preview) {
      preview.replaceChildren(...Array.from(saved).slice(0, 3).map(id => link("products/" + id + ".html", models.get(id).title)));
      if (!saved.size) preview.textContent = "Здесь появятся ёлки, отмеченные сердечком.";
    }
    document.querySelectorAll("[data-favorite]").forEach(button => {
      const active = saved.has(button.dataset.favorite);
      button.setAttribute("aria-pressed", String(active));
      button.textContent = active ? "♥" : "♡";
      button.title = active ? "Убрать из избранного" : "В избранное";
    });
  }
  document.querySelectorAll(".product-card").forEach(card => {
    const photo = card.querySelector(".product-card__photo");
    const id = photo?.pathname.split("/").pop().replace(/\.html$/, "");
    if (models.has(id)) photo.after(heart(models.get(id)));
  });
  const accessory = document.querySelector("[data-accessory]");
  if (accessory) accessory.querySelector("h1").after(heart(models.get(accessory.dataset.accessory)));
  const detail = document.querySelector("[data-model]");
  if (detail && models.has(detail.dataset.model)) detail.querySelector("h1").after(heart(models.get(detail.dataset.model)));
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-favorite]");
    if (!button) return;
    saved = read();
    const id = button.dataset.favorite;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    try { localStorage.setItem(key, JSON.stringify([...saved])); }
    catch { document.querySelector(".bag-status").textContent = "Избранное не удалось сохранить."; saved = read(); }
    render();
    if (grid) grid.querySelector("button, a")?.focus();
  });
  function refresh() { saved = read(); render(); }
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", e => { if (!e.key || e.key === key) refresh(); });
  render();
})();
