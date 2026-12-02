const roomForm = document.querySelector("#room-form");
const roomStatus = document.querySelector("#room-status");
const roomResults = document.querySelector("#room-results");

const roomMore = document.querySelector("#room-more");
const roomLess = document.querySelector("#room-less");
const batchSize = 3;
let matches = [];

function showRoomMatches() {
  matches = [];
  roomMore.hidden = true;
  roomLess.hidden = true;
  roomResults.replaceChildren();
  if (!roomForm.checkValidity()) {
    roomStatus.textContent = "Укажите размеры в сантиметрах. Запас на верхушку может быть нулевым.";
    return;
  }
  const maxHeight = roomForm.elements.ceiling.valueAsNumber - roomForm.elements.reserve.valueAsNumber;
  const maxWidth = roomForm.elements.width.valueAsNumber;
  for (const model of shopProducts) {
    const [variant] = model.variants.filter(v => v.available && v.height <= maxHeight && v.diameter <= maxWidth)
      .sort((a,b) => b.height - a.height);
    if (variant) matches.push({model, variant, price:calculateFinalPrice(variant.price, model.discountPercent)});
  }
  if (!matches.length) {
    roomStatus.textContent = "Для этих размеров подходящих ёлок в коллекции нет.";
    return;
  }
  matches.sort((a,b) => b.variant.height - a.variant.height || a.price - b.price);
  const count = matches.length;
  const form = new Intl.PluralRules("ru").select(count);
  const noun = {one: "вариант", few: "варианта", many: "вариантов"};
  roomStatus.textContent = `Найдено ${count} ${noun[form]}. Для каждой ёлки выбран самый высокий подходящий размер.`;
  appendRoomMatches();
}

function appendRoomMatches() {
  const start = roomResults.children.length;
  for (const {model,variant,price} of matches.slice(start, start + batchSize)) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = "products/" + model.id + ".html?height=" + variant.height + "#choose-height";
    const image = document.createElement("img");
    image.src = "images/trees/" + model.id + "-240.webp";
    image.alt = "";
    const info = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = model.title;
    const sizes = document.createElement("small");
    sizes.textContent = variant.height + " см · ширина по веткам ≈ " + variant.diameter + " см";
    info.append(name,sizes);
    const amount = document.createElement("b");
    amount.textContent = formatPrice(price);
    link.append(image,info,amount);
    item.append(link);
    roomResults.append(item);
  }
  const shown = roomResults.children.length;
  roomMore.hidden = shown >= matches.length;
  roomLess.hidden = shown <= batchSize;

  if (start) roomResults.children[start].querySelector("a").focus({preventScroll:true});
}
roomLess.addEventListener("click", () => {
  showRoomMatches();
  roomMore.focus();
});
roomMore.addEventListener("click", appendRoomMatches);
roomForm.addEventListener("input",showRoomMatches);
roomForm.addEventListener("submit",event => { event.preventDefault(); showRoomMatches(); });
showRoomMatches();
