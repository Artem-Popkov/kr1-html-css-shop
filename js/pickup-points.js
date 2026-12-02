// Адреса для локальных подсказок. Полный список доступен на картах перевозчиков.
(() => {
  const points = [
    {method:"cdek", city:"Москва", address:"ул. Барклая, 7/1", code:"MSK126"},
    {method:"cdek", city:"Новозыбков", address:"ул. Комсомольская, 12", code:""},
    {method:"post", city:"Москва", address:"Багратионовский проезд, 1, стр. 1", code:"121087"},
    {method:"post", city:"Москва", address:"ул. Кастанаевская, 25, к. 1", code:"121108"},
    {method:"post", city:"Новозыбков", address:"ул. Коммунистическая, 50", code:"243020"},
  ];
  const method = document.querySelector("#delivery-method");
  const city = document.querySelector("#delivery-city");
  const address = document.querySelector("#delivery-point");
  const results = document.querySelector("#pickup-point-results");
  const status = document.querySelector("#pickup-point-status");

  function tokens(value) {
    return value.toLocaleLowerCase("ru").replaceAll("ё", "е").match(/[\p{L}\d]+/gu) || [];
  }

  function renderPoints() {
    results.replaceChildren();
    results.hidden = true;
    status.textContent = "";
    const enteredCity = tokens(city.value).join(" ");
    if (address.disabled || enteredCity.length < 2) return;

    const query = tokens(address.value);
    const available = points.filter(point => point.method === method.value && tokens(point.city).join(" ").startsWith(enteredCity));
    const matches = available.filter(point => {
      const words = tokens(point.address + " " + point.code);
      return query.every(term => words.some(word => word.startsWith(term)));
    });
    if (!matches.length) {
      status.textContent = "В списке подсказок совпадений нет. Можно указать адрес вручную.";
      return;
    }

    for (const point of matches) {
      const entry = document.createElement("li");
      const choose = document.createElement("button");
      choose.type = "button";
      choose.textContent = [point.city, point.address, point.code].filter(Boolean).join(" · ");
      choose.addEventListener("click", () => {
        city.value = point.city;
        address.value = point.address;
        address.focus();
        results.replaceChildren();
        results.hidden = true;
        status.textContent = "Выбран пункт: " + point.address;
      });
      entry.append(choose);
      results.append(entry);
    }
    results.hidden = false;
    status.textContent = "Выберите пункт из списка или введите адрес вручную.";
  }

  if (typeof variantApiEnabled !== "undefined" && variantApiEnabled) {
    const home = document.querySelector("#home-address");
    document.querySelector("#nearby-search").hidden = false;
    document.querySelector("#nearby-actions").hidden = false;
    const map = document.querySelector("#pickup-map");
    const frame = map.querySelector("iframe");
    const mapLink = map.querySelector("a");
    function hideMap() {
      map.hidden = true;
      frame.removeAttribute("src");
    }

    function showMap(data, index = -1) {
      const origin = data.origin;
      const locations = [origin, ...data.points.map(p => [p.lon, p.lat])];
      const xs = locations.map(p => p[0]), ys = locations.map(p => p[1]);
      const spanX = Math.max(.012,(Math.max(...xs)-Math.min(...xs))*1.6);
      const spanY = Math.max(.008,(Math.max(...ys)-Math.min(...ys))*1.6);
      const params = new URLSearchParams({
        ll: [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2].join(","),
        z: String(Math.max(1,Math.min(17,Math.floor(Math.log2(Math.min(
          (map.parentElement.clientWidth || 320)*360/(256*spanX),
          340*360*Math.cos(origin[1]*Math.PI/180)/(256*spanY)
        )))))),
        pt: locations.map((p,i) => p.join(",") + (i ? ",pm2blm"+i : ",pm2gnm")).join("~")
      });
      const caption = document.querySelector("#pickup-map-caption");
      caption.textContent = "На карте — ваш дом и найденные пункты. Выберите адрес в списке, чтобы увидеть путь от дома.";
      mapLink.textContent = "Открыть карту";
      if (index >= 0) {
        const dest = locations[index+1];
        params.set("rtext", origin.slice().reverse().join(",")+"~"+dest.slice().reverse().join(","));
        params.set("rtt","pd");
        mapLink.textContent = "Открыть пеший маршрут в Яндекс Картах";
        caption.textContent = "Пешком до пункта № " + (index+1) + ". Время и длина пути — на карте.";
      }
      frame.src = "https://yandex.ru/map-widget/v1/?"+params;
      mapLink.href = "https://yandex.ru/maps/?"+params;
      map.hidden = false;
    }

    function setupSuggestions(input, requestURL, noMatches, select) {
      const field = input.closest(".field");
      const dropdown = field.querySelector(".address-dropdown");
      const options = dropdown.querySelector("ul");
      const hint = dropdown.querySelector('[role="status"]');
      let timer;
      let request;

      function clear() {
        clearTimeout(timer);
        request?.abort();
        options.replaceChildren();
        dropdown.hidden = true;
        hint.hidden = true;
      }

      function showHint(message) {
        hint.textContent = message;
        hint.hidden = false;
        dropdown.hidden = false;
      }

      function refresh() {
        clear();
        const url = requestURL(input.value.trim());
        if (!url) return;
        timer = setTimeout(async () => {
          const controller = new AbortController();
          request = controller;
          try {
            const response = await fetch(url, {signal: controller.signal});
            if (!response.ok) throw new Error("Address lookup failed");
            const rows = await response.json();
            if (controller.signal.aborted) return;
            for (const label of rows) {
              const item = document.createElement("li");
              const choice = document.createElement("button");
              choice.type = "button";
              choice.textContent = label;
              choice.addEventListener("click", () => {
                input.value = label;
                input.focus({preventScroll: true});
                clear();
                select?.();
              });
              item.append(choice);
              options.append(item);
            }
            if (rows.length) dropdown.hidden = false;
            else showHint(noMatches);
          } catch {
            if (!controller.signal.aborted) showHint("Подсказки недоступны. Можно продолжить вручную.");
          }
        }, 400);
      }

      input.addEventListener("input", refresh);
      field.addEventListener("keydown", event => {
        if (dropdown.hidden) return;
        if (event.key === "Escape") {
          clear();
          input.focus();
          return;
        }
        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
        const choices = [...options.querySelectorAll("button")];
        if (!choices.length) return;
        event.preventDefault();
        const current = choices.indexOf(document.activeElement);
        const next = event.key === "ArrowDown" ? current + 1 : current - 1;
        (choices[next] || input).focus();
      });
      // Keep focus on the input until the click selects an address in Safari.
      options.addEventListener("mousedown", event => {
        if (event.button === 0 && event.target.closest("button")) event.preventDefault();
      });
      function closeOutside(event) {
        if (!field.contains(event.target)) clear();
      }
      document.addEventListener("pointerdown", closeOutside);
      document.addEventListener("focusin", closeOutside);
      return {clear, refresh};
    }

    const streetSuggestions = setupSuggestions(home, query => {
      if (query.length < 3 || !city.value.trim()) return null;
      return "/api/address-suggestions?" + new URLSearchParams({city: city.value.trim(), q: query});
    }, "Совпадений нет. Уточните улицу или номер дома.");

    const citySuggestions = setupSuggestions(city, query => {
      if (query.length < 2) return null;
      return "/api/city-suggestions?" + new URLSearchParams({q: query});
    }, "Город не найден. Проверьте написание.", () => {
      home.focus({preventScroll: true});
      streetSuggestions.refresh();
    });

    let revision = 0;
    for (const field of [method, city, home, address]) {
      field.addEventListener("input", () => {
        revision++;
        if (field !== home) streetSuggestions.clear();
        if (field !== city) citySuggestions.clear();
        hideMap();
        results.replaceChildren();
        status.textContent = "";
        if (field !== address) address.value = "";
      });
    }
    document.querySelector("#find-nearby").addEventListener("click", async () => {
      citySuggestions.clear();
      streetSuggestions.clear();
      hideMap();
      const current = ++revision;
      results.replaceChildren();
      address.value = "";
      status.textContent = "Ищем пункты…";
      const params = new URLSearchParams({method: method.value, city:city.value, address:home.value});
      try {
        const response = await fetch("/api/pickup-points?" + params);
        if (!response.ok) throw new Error((await response.text()).trim() || "Сервис поиска недоступен.");
        const data = await response.json();
        if (current !== revision) return;
        if (!data.points.length) {
          status.textContent = "Дом найден: " + data.house + ". На карте поблизости нет подходящих пунктов. Можно указать пункт вручную.";
          return;
        }
        status.textContent = (method.value === "cdek" ? "По справочнику СДЭК" : data.offline ? "По локальному справочнику" : "По данным карты") + ". Расстояние по прямой от дома: " + data.house;
        results.hidden = false;
        showMap(data);
        for (const [index,point] of data.points.entries()) {
          const li = document.createElement("li");
          const button = document.createElement("button");
          button.type = "button";
          const destination = point.code && !point.address.endsWith("Отделение " + point.code)
            ? point.address + " · " + point.code : point.address;
          button.textContent = (index+1) + ". " + destination + " · " + point.meters + " м";
          button.onclick = () => {
            address.value = destination;
            showMap(data,index);
            for (const entry of results.querySelectorAll("button")) entry.setAttribute("aria-pressed",String(entry === button));
            status.textContent = "Выбран пункт: " + address.value;

          };
          li.append(button);
          results.append(li);
        }
      } catch (error) {
        if (current === revision) status.textContent = error.message;
      }
    });
    return;
  }
  city.addEventListener("input", renderPoints);
  address.addEventListener("input", renderPoints);
  method.addEventListener("change", () => {
    address.value = "";
    renderPoints();
  });
  window.addEventListener("pageshow", renderPoints);
  renderPoints();
})();
