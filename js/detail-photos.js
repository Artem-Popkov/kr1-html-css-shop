const visual = document.querySelector(".product-visual");
const photo = visual.querySelector(":scope > img");
const original = {src:photo.getAttribute("src"), srcset:photo.getAttribute("srcset"), alt:photo.alt};
const baseView = document.createElement("div");
baseView.className = "base-photo";
baseView.hidden = true;
baseView.setAttribute("role", "img");
baseView.setAttribute("aria-label", "Подставка · " + document.querySelector("h1").textContent);
photo.after(baseView);
const controls = [...visual.querySelectorAll("[data-photo]")];
for (const button of controls) {
  button.addEventListener("click", () => {
    const zoom = button.hasAttribute("data-base-view");
    baseView.hidden = !zoom;
    photo.hidden = zoom;
    if (zoom) baseView.style.backgroundImage = "url(" + button.dataset.photo + ")";
    const first = button === controls[0];
    if (first && original.srcset) photo.setAttribute("srcset", original.srcset);
    else photo.removeAttribute("srcset");
    photo.src = first ? original.src : button.dataset.photo;
    photo.alt = first ? original.alt : button.textContent.trim() + " · " + document.querySelector("h1").textContent;
    controls.forEach(control => control.setAttribute("aria-pressed", String(control === button)));
  });
}
