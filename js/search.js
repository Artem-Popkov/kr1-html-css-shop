(() => {
  const root = new URL("../", document.currentScript.src);
  const panel = document.createElement("dialog");
  panel.className = "forest-search";
  panel.setAttribute("aria-labelledby","search-title");
  panel.innerHTML = `<header><h2 id="search-title">Поиск по магазину</h2><button type="button" aria-label="Закрыть поиск">×</button></header>
    <input type="search" aria-label="Поиск товаров и ответов" placeholder="Модель, тип хвои, размер…">
    <div class="search-suggestions"></div><div class="search-results"></div>`;
  const input = panel.querySelector("input");
  const results = panel.querySelector(".search-results");
  const suggestions = panel.querySelector(".search-suggestions");
  const guides = [
    ["Как выбрать тип хвои","guide.html#tree-types","Литые иголки объёмные, у ПВХ они плоские и мягкие. В смешанной кроне сочетаются оба материала.","литая литые ПВХ комбинированная смешанная тип хвои ветки"],
    ["Какая у ёлки подставка","guide.html#tree-stand","Подставки бывают пластиковыми и металлическими. При выборе проверьте ширину ножек и способ крепления ствола.","ножки основание подставка пластиковая металлическая крепление"],
    ["Подбор по комнате","guide.html#room","Подберите высоту и диаметр под свободное место.","размер высота ширина потолок диаметр"]
  ];
  const pages = [["Каталог ёлок","catalog.html"],["Ёлки со снегом","catalog.html?category=snow"],["Ёлки с огнями","catalog.html?category=led"],["Доставка","delivery.html"],["Контакты","contacts.html"],["Корзина","cart.html"],["Избранное","favorites.html"],["Личный кабинет","account.html"]];
  function section(title, entries) {
    if (!entries.length) return;
    const heading = document.createElement("h3");
    heading.textContent = title;
    results.append(heading);
    for (const [name,path,detail] of entries) {
      const a = document.createElement("a");
      a.href = new URL(path,root);
      a.textContent = name;
      if (detail) {
        const note = document.createElement("small");
        note.textContent = detail;
        a.append(note);
      }
      results.append(a);
    }
  }
  function search() {
    results.replaceChildren();
    const query = input.value.trim();
    if (!query) return;
    section("Ответы на вопросы", guides.filter(row => storeSearch.matches([row[0], row[2], row[3]].join(" "), query)));
    const models = shopProducts.filter(model => storeSearch.matches(storeSearch.modelText(model),query));
    section("Модели", models.map(model => [model.title,"products/"+model.id+".html",
      model.material+" хвоя · "+model.variants.filter(v=>v.available).map(v=>v.height).join(" / ")+" см"]));
    section("Украшения и декор", accessories.filter(p => storeSearch.matches(storeSearch.modelText(p),query)).map(p => [p.title,"products/"+p.id+".html",p.label+" · "+formatPrice(p.price)]));
    section("Разделы", pages.filter(([name]) => storeSearch.matches(name,query)));
    if (!results.childElementCount) results.textContent = "Совпадений нет. Попробуйте материал хвои, высоту в сантиметрах или название.";
  }
  for (const term of ["Литая","Со снегом","180 см"]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = term;
    button.onclick = () => { input.value = term; search(); input.focus(); };
    suggestions.append(button);
  }
  panel.querySelector("header button").onclick = () => panel.close();
  results.addEventListener("click", event => { if (event.target.closest("a")) panel.close(); });
  input.oninput = search;
  document.body.append(panel);
  document.querySelector(".search-open").onclick = () => {
    input.value = ""; search(); panel.showModal(); input.focus();
  };
})();
