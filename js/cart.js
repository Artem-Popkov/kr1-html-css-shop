(() => {
  const key = "forest-cart-v1";
  const opener = document.querySelector(".bag-open");
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(text, action, label) {
    const node = element("button", text);
    node.type = "button";
    if (label) node.setAttribute("aria-label", label);
    node.onclick = action;
    return node;
  }
  const assets = new URL("../images/trees/", document.currentScript.src);
  const list = document.querySelector("#basket-lines");
  const total = document.querySelector("#basket-total");
  const summaryPanel = document.querySelector("#basket-summary");
  const form = document.querySelector("#order-form");
  const basketMode = form && new URLSearchParams(location.search).has("cart");
  const status = element("p", "", "bag-status");
  status.setAttribute("role", "status");
  document.body.append(status);
  const models = new Map(catalogProducts.map(model => [model.id, model]));
  function variantFor(id, height) {
    const model = models.get(id);
    if (model?.category) return height === null ? model : undefined;
    return model?.variants.find(v => v.height === height && v.available);
  }
  function selection(item) {
    return models.get(item.id).label || item.height + " см";
  }
  const giftModels = new Set(["slim", "elegant"]);
  const giftName = "Гирлянда «Роса», 5 м";
  function giftLine(lines) {
    const count = lines.reduce((n, item) => n + (giftModels.has(item.id) ? item.qty : 0), 0);
    return count > 0 ? giftName + " · " + count + " шт. в подарок · 0 ₽" : "";
  }
  function addGiftBadge(container, model) {
    if (!giftModels.has(model.id)) return;
    const badge = element("details", undefined, "gift-badge");
    const trigger = element("summary", "Подарок");
    trigger.setAttribute("aria-label", "Подарок к ёлке «" + model.title + "»");
    badge.append(trigger, element("p", giftName + " в подарок к каждой ёлке «" + model.title + "» любой высоты."));
    container.append(badge);
    // На сенсорном экране и с клавиатуры работает штатное раскрытие details.
    let preview = false;
    badge.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && !badge.open) {
        preview = true;
        badge.open = true;
      }
    });
    trigger.addEventListener("click", event => {
      if (preview) { event.preventDefault(); preview = false; }
    });
    badge.addEventListener("pointerleave", () => {
      if (preview) badge.open = false;
      preview = false;
    });
    badge.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        badge.open = false;
        preview = false;
        trigger.focus();
      }
    });
  }
  function read() {
    try {
      const items = JSON.parse(localStorage.getItem(key));
      return Array.isArray(items) ? items.filter(i => i && variantFor(i.id,i.height) && Number.isSafeInteger(i.qty) && i.qty > 0) : [];
    } catch { return []; }
  }
  let items = read();
  let timer;
  function notify(text) {
    status.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ""; }, 3500);
  }
  function price(id,height) {
    return calculateFinalPrice(variantFor(id,height).price, models.get(id).discountPercent || 0);
  }
  function render() {
    opener.querySelector("span").textContent = items.reduce((n,i) => n+i.qty,0);
    if (form) renderSummary();
    if (!list) return;
    summaryPanel.hidden = !items.length;
    list.replaceChildren();
    let sum = 0;
    if (!items.length) {
      const link = element("a", "Выбрать ёлку", "button");
      link.href = "catalog.html";
      list.append(element("h2", "Корзина пока пуста"), link);
    }
    items.forEach(item => {
      const line = element("div", undefined, "bag-line");
      const name = models.get(item.id).title + " · " + selection(item);
      const amount = price(item.id,item.height)*item.qty;
      sum += amount;
      const photo = element("img");
      photo.src = models.get(item.id).image || new URL(item.id + "-240.webp", assets).href;
      photo.alt = "";
      const info = element("div", undefined, "bag-info");
      const productLink = element("a", models.get(item.id).title);
      productLink.href = "products/" + item.id + ".html" + (item.height ? "?height=" + item.height : "");
      info.append(productLink,element("small",selection(item)+" · "+formatPrice(price(item.id,item.height))+" за шт."));
      const quantity = element("div", undefined, "bag-stepper");
      for (const delta of [-1,1]) {
        const control = button(delta < 0 ? "−" : "+", () => {
          item.qty += delta;
          save();
          const updated = list.children[items.indexOf(item)].querySelectorAll(".bag-stepper button");
          (delta < 0 && item.qty > 1 ? updated[0] : updated[1]).focus();
        }, (delta < 0 ? "Уменьшить" : "Увеличить")+" количество: "+name);
        control.disabled = delta < 0 && item.qty === 1;
        quantity.append(control);
        if (delta < 0) quantity.append(element("output",item.qty));
      }
      const remove = button("Удалить", () => { items = items.filter(i => i !== item); save(); (list.querySelector("a") || opener).focus(); }, "Удалить "+name);
      remove.className = "bag-remove";
      line.append(photo,info,quantity,element("b",formatPrice(amount)),remove);
      list.append(line);
    });
    const gift = giftLine(items);
    if (gift) list.append(element("p", gift, "gift-line"));
    total.textContent = "Итого " + formatPrice(sum);
  }
  function save() {
    render();
    try { localStorage.setItem(key,JSON.stringify(items)); } catch { notify("Корзина сохранена только до обновления страницы."); }
  }
  window.addEventListener("pageshow", () => { items = read(); render(); });
  window.addEventListener("storage",event => { if (event.key === key || event.key === null) { items = read(); render(); } });
  function quantityControls(initial, onChange) {
    const stepper = element("div", undefined, "bag-stepper");
    const count = element("output");
    let quantity = initial;
    const minus = button("−", () => set(quantity - 1), "Уменьшить количество");
    const plus = button("+", () => set(quantity + 1), "Увеличить количество");
    function set(value) {
      quantity = value;
      count.value = String(value);
      minus.disabled = value === 1;
      plus.disabled = value === 99;
      onChange(value);
    }
    stepper.append(minus, count, plus);
    set(initial);
    return stepper;
  }
  function addItem(model, height, qty) {
    const item = items.find(i => i.id === model.id && i.height === height);
    if (item) item.qty += qty;
    else items.push({id:model.id, height, qty});
    save();
    notify("Добавлено: " + model.title + " · " + qty + " шт.");
  }
  function accessoryControls(container, model) {
    let qty = 1;
    container.append(quantityControls(1, value => qty = value),
      button("В корзину", () => addItem(model, null, qty)));
  }
  const accessoryDetail = document.querySelector("[data-accessory]");
  if (accessoryDetail) accessoryControls(accessoryDetail.querySelector(".bag-controls"), models.get(accessoryDetail.dataset.accessory));
  document.querySelectorAll(".product-card").forEach(card => {
    const model = catalogProducts.find(p => p.title.toLocaleLowerCase("ru") === card.dataset.name);
    if (!model) return;
    if (model.category) {
      card.querySelector(".product-card__sizes").textContent = model.label;
      const group = element("div", undefined, "bag-controls");
      group.append(element("strong",formatPrice(model.price)));
      accessoryControls(group, model);
      card.querySelector(".product-card__bottom").replaceWith(group);
      return;
    }
    addGiftBadge(card, model);
    const available = model.variants.filter(v => v.available);
    if (!available.length) return;
    card.querySelector(".product-card__sizes").textContent = available.map(v => v.height + " см").join(" · ");
    const group = element("div", undefined, "bag-controls");
    const link = element("a", "Выбрать размер", "button");
    const url = new URL(card.querySelector(".product-card__photo").href);
    url.hash = "choose-height";
    const unit = Math.min(...available.map(v => price(model.id, v.height)));
    const stepper = quantityControls(1, qty => {
      url.searchParams.set("qty", qty);
      link.href = url.href;
    });
    if (card.id === "slim") {
      const sizes = card.querySelector(".product-card__sizes");
      sizes.before(element("strong", "от " + formatPrice(unit), "slim-price"));
      group.append(stepper, link);
    } else {
      group.append(stepper, element("span", "от " + formatPrice(unit) + " за штуку"), link);
    }
    card.querySelector(".product-card__bottom").hidden = true;
    card.querySelector(".product-card__body").append(group);
  });
  const detail = document.querySelector("[data-model]");
  if (detail) {
    const model = models.get(detail.dataset.model);
    addGiftBadge(detail.querySelector(".product-visual"), model);
    const picker = detail.querySelector(".size-picker");
    const group = element("div", undefined, "bag-controls");
    const unit = element("span");
    const requested = Number(new URLSearchParams(location.search).get("qty"));
    let qty = Number.isInteger(requested) && requested >= 1 && requested <= 99 ? requested : 1;
    function selectedHeight() { return Number(picker.querySelector(":checked").value); }
    function update() {
      const height = selectedHeight();
      if (!variantFor(model.id, height)) { group.remove(); return; }
      const each = price(model.id, height);
      unit.textContent = qty > 1 ? formatPrice(each) + " × " + qty + " = " + formatPrice(each * qty) : formatPrice(each) + " за штуку";
      const panel = detail.querySelector('.variant-panel[data-size="' + height + '"]');
      const quickBuy = panel.querySelector('a[href*="order.html"]');
      const url = new URL(quickBuy.href);
      url.searchParams.set("qty", qty);
      quickBuy.href = url.href;
      if (model.id === "slim") {
        unit.textContent = "Итого " + formatPrice(each * qty);
        unit.setAttribute("aria-live", "polite");
        quickBuy.before(group);
      } else {
        panel.append(group);
      }
    }
    const stepper = quantityControls(qty, value => { qty = value; update(); });
    const add = button("В корзину", () => {
      const height = selectedHeight();
      addItem(model, height, qty);
    });
    group.append(stepper, unit, add);
    picker.addEventListener("change", update);
  }
  function orderLines() {
    if (basketMode) return items;
    return [{id: form.elements.model.value, height: form.elements.height.value ? Number(form.elements.height.value) : null, qty: Number(form.elements.quantity.value)}];
  }
  function describe(item) {
    return models.get(item.id).title + " · " + selection(item) + " · " + item.qty + " шт. · " + formatPrice(price(item.id,item.height)*item.qty);
  }
  function orderTotal(lines) {
    return lines.reduce((sum, item) => sum + price(item.id,item.height)*item.qty, 0);
  }
  function renderSummary() {
    const lines = orderLines();
    const valid = lines.length > 0 && lines.every(item => Number.isInteger(item.qty) && item.qty >= 1 && (basketMode || item.qty <= 99) && variantFor(item.id, item.height));
    const details = document.querySelector("#order-items");
    details.replaceChildren();
    if (valid) {
      for (const item of lines) details.append(element("p", describe(item)));
      const gift = giftLine(lines);
      const giftNote = document.querySelector("#order-gift");
      giftNote.textContent = gift;
      giftNote.hidden = !gift;
    } else {
      document.querySelector("#order-gift").hidden = true;
      details.textContent = lines.length ? "Укажите количество от 1 до 99." : "Корзина пуста.";
    }
    document.querySelector("#order-calculation").textContent = valid ? formatPrice(orderTotal(lines)) : "—";
    form.querySelector("[type=submit]").disabled = !valid;
  }
  if (form) {
    const choices = document.querySelector("#order-choice");
    choices.hidden = basketMode;
    document.querySelector("#order-items").hidden = !basketMode;
    if (basketMode) choices.querySelectorAll("input, select").forEach(field => field.disabled = true);
    form.addEventListener("input", renderSummary);
    form.addEventListener("change", renderSummary);
    const email = sessionStorage.getItem("forest-session");
    const user = email && JSON.parse(localStorage.getItem("forest-user:" + email));
    if (user) {
      form.elements.namedItem("name").value = user.name;
      form.elements.email.value = email;
      if (user.phone && form.elements.phone) form.elements.phone.value = user.phone;
    }
    const {deliveryMethod, deliveryCity, deliveryPoint} = form.elements;
    const pickup = document.querySelector("#delivery-pickup");
    const address = document.querySelector("#delivery-address");
    function updateDelivery() {
      const carrier = deliveryMethod.value === "cdek" || deliveryMethod.value === "post";
      pickup.hidden = deliveryMethod.value !== "pickup";
      address.hidden = deliveryCity.disabled = deliveryPoint.disabled = !carrier;
      address.querySelectorAll("[data-delivery-link]").forEach(link => {
        link.hidden = link.dataset.deliveryLink !== deliveryMethod.value;
      });
    }
    deliveryMethod.addEventListener("change", updateDelivery);
    window.addEventListener("pageshow", updateDelivery);
    updateDelivery();
    let calculating = false;
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (calculating) return;
      if (basketMode) { items = read(); render(); }
      const lines = orderLines();
      if (!form.reportValidity() || !lines.length) return;
      const method = deliveryMethod.selectedOptions[0].textContent;
      const parts = [deliveryCity, deliveryPoint];
      const missingAddress = parts.find(input => !input.disabled && !input.value.trim());
      if (missingAddress) {
        missingAddress.value = "";
        missingAddress.reportValidity();
        return;
      }
      const destination = deliveryMethod.value === "pickup"
        ? pickup.querySelector("p").textContent
        : parts.map(input => input.value.trim()).join(", ");
      const delivery = method + " · " + destination;
      const payment = form.querySelector("[name=paymentMethod]:checked").labels[0].textContent.trim();
      const receipt = {date: new Date().toISOString(), lines: lines.map(describe), total: orderTotal(lines), delivery, payment};
      const gift = giftLine(lines);
      if (gift) receipt.lines.push(gift);
      if (typeof variantApiEnabled !== "undefined" && variantApiEnabled) {
        calculating = true;
        try {
          const response = await fetch("/api/order-total", {
            method: "POST", headers: {"Content-Type":"application/json"},
            body: JSON.stringify({items: lines.map(({id,height,qty}) => ({id,height,qty}))})
          });
          if (!response.ok) throw new Error();
          const quote = await response.json();
          if (basketMode && JSON.stringify(read()) !== JSON.stringify(lines)) {
            items = read(); render();
            document.querySelector(".form-note").textContent = "Корзина изменилась. Проверьте состав и подтвердите заказ ещё раз.";
            return;
          }
          receipt.total = quote.total;
          receipt.lines = quote.lines;
        } catch {
          document.querySelector(".form-note").textContent = "Не удалось проверить сумму на сервере. Проверьте заказ и повторите.";
          return;
        } finally { calculating = false; }
      }
      if (user && sessionStorage.getItem("forest-session") === email) {
        const historyKey = "forest-orders:" + email;
        try {
          const history = JSON.parse(localStorage.getItem(historyKey)) || [];
          history.unshift(receipt);
          localStorage.setItem(historyKey, JSON.stringify(history));
        } catch {
          document.querySelector(".form-note").textContent = "Не удалось сохранить заказ. Проверьте доступ браузера к хранилищу.";
          return;
        }
      }
      document.querySelector("#order-result").textContent = receipt.lines.join("; ") + ". Итого " + formatPrice(receipt.total) + " без доставки.";
      document.querySelector("#order-delivery-result").textContent = delivery;
      document.querySelector("#order-payment-result").textContent = "Оплата: " + payment;
      if (basketMode) { items = []; save(); }
      document.querySelector("#order-dialog").showModal();
    });
  }
  render();
})();
