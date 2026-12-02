// Учебный кабинет хранится в этом браузере.
const form = document.querySelector("#account-form");
const profile = document.querySelector("#profile");
const message = document.querySelector("#account-status");
const switchMode = document.querySelector("#account-mode");
const nameField = form.elements.namedItem("displayName");
let registering = false;
const sectionLinks = profile.querySelectorAll("[data-section]");
const requested = new URLSearchParams(location.search).get("section");
const activeSection = Array.from(sectionLinks).some(link => link.dataset.section === requested)
  ? requested : "orders";
for (const link of sectionLinks) {
  if (link.dataset.section === activeSection) link.setAttribute("aria-current", "page");
}
for (const panel of profile.querySelectorAll("[data-panel]")) {
  panel.hidden = panel.dataset.panel !== activeSection;
}
window.addEventListener("pageshow", renderProfile);

function renderMode() {
  document.querySelector("#entry-title").textContent = registering ? "Регистрация" : "Вход";
  nameField.parentElement.hidden = !registering;
  nameField.required = registering;
  form.elements.password.autocomplete = registering ? "new-password" : "current-password";
  form.querySelector("button").textContent = registering ? "Создать кабинет" : "Войти";
  switchMode.textContent = registering ? "У меня уже есть кабинет" : "Зарегистрироваться";
}

function renderProfile() {
  const email = sessionStorage.getItem("forest-session");
  const user = email && JSON.parse(localStorage.getItem("forest-user:" + email));
  document.querySelector("#entry").hidden = Boolean(user);
  profile.hidden = !user;
  const history = document.querySelector("#order-history");
  history.replaceChildren();
  if (!user) return;
  document.querySelector("#profile-name").textContent = user.name;
  document.querySelector("#profile-avatar").textContent = user.name.trim().charAt(0).toLocaleUpperCase("ru");
  document.querySelector("#profile-email").textContent = email;
  details.elements.displayName.value = user.name;
  details.elements.phone.value = user.phone || "";
  const orders = JSON.parse(localStorage.getItem("forest-orders:" + email)) || [];
  document.querySelector("#order-count").textContent = orders.length;
  if (!orders.length) history.textContent = "Пока нет заказов. После оформления здесь появятся модели, размеры и сумма.";

  for (const order of orders) {
    const receipt = document.createElement("article");
    const title = document.createElement("strong");
    title.textContent = new Date(order.date).toLocaleDateString("ru-RU") + " · " + formatPrice(order.total);
    receipt.append(title);
    for (const description of order.lines) {
      const line = document.createElement("p");
      line.textContent = description;
      receipt.append(line);
    }
    if (order.delivery) {
      const destination = document.createElement("p");
      destination.textContent = order.delivery;
      receipt.append(destination);
    }
    if (order.payment) {
      const payment = document.createElement("p");
      payment.textContent = "Оплата: " + order.payment;
      receipt.append(payment);
    }
    history.append(receipt);
  }
}

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name: "PBKDF2", salt: Uint8Array.from(salt), iterations: 600000, hash: "SHA-256"}, key, 256);
  return Array.from(new Uint8Array(bits)).join(",");
}

switchMode.onclick = () => {
  registering = !registering;
  message.textContent = "";
  renderMode();
};
form.onsubmit = async (event) => {
  event.preventDefault();
  const email = form.elements.email.value.trim().toLowerCase();
  const storageKey = "forest-user:" + email;
  const submit = form.querySelector("button");
  submit.disabled = switchMode.disabled = true;
  try {
    let user = JSON.parse(localStorage.getItem(storageKey));
    if (registering) {
      if (user) { message.textContent = "Кабинет с этой почтой уже есть."; return; }
      const name = nameField.value.trim();
      if (!name) { message.textContent = "Введите имя."; return; }
      const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
      user = {name, salt, hash: await passwordHash(form.elements.password.value, salt)};
      localStorage.setItem(storageKey, JSON.stringify(user));
    } else if (!user || await passwordHash(form.elements.password.value, user.salt) !== user.hash) {
      message.textContent = "Проверьте почту и пароль.";
      return;
    }
    sessionStorage.setItem("forest-session", email);
    form.reset();
    renderProfile();
    message.textContent = registering ? "Кабинет создан." : "Вы вошли.";
  } catch {
    message.textContent = "Кабинет недоступен. Проверьте доступ браузера к локальному хранилищу.";
  } finally {
    submit.disabled = switchMode.disabled = false;
  }
};
document.querySelector("#logout").onclick = () => {
  sessionStorage.removeItem("forest-session");
  registering = false;
  renderMode();
  renderProfile();
  message.textContent = "Вы вышли.";
};
const details = document.querySelector("#profile-details");
details.addEventListener("submit", event => {
  event.preventDefault();
  const email = sessionStorage.getItem("forest-session");
  const user = JSON.parse(localStorage.getItem("forest-user:" + email));
  if (!user) return;
  const name = details.elements.displayName.value.trim();
  if (!name) { details.elements.displayName.focus(); return; }
  user.name = name;
  user.phone = details.elements.phone.value.trim();
  try {
    localStorage.setItem("forest-user:" + email, JSON.stringify(user));
    renderProfile();
    document.querySelector("#details-status").textContent = "Данные сохранены";
  } catch {
    document.querySelector("#details-status").textContent = "Не удалось сохранить данные";
  }
});
renderMode();
renderProfile();
