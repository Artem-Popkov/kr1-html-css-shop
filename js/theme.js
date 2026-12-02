const systemTheme = matchMedia("(prefers-color-scheme: dark)");
let preferredTheme;
try { preferredTheme = localStorage.getItem("forest-theme"); } catch {}
function applyTheme() {
  document.documentElement.dataset.theme = ["dark","light"].includes(preferredTheme)
    ? preferredTheme : (systemTheme.matches ? "dark" : "light");
}
applyTheme();
document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("#theme-switch");
  function render() {
    const dark = document.documentElement.dataset.theme === "dark";
    button.textContent = dark ? "☀" : "☾";
    button.setAttribute("aria-pressed", String(dark));
  }
  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    preferredTheme = next;
    applyTheme();
    try { localStorage.setItem("forest-theme", next); } catch {}
    render();
  });
  systemTheme.addEventListener("change", () => { applyTheme(); render(); });
  window.addEventListener("storage", event => {
    if (event.key === "forest-theme" || event.key === null) {
      preferredTheme = event.newValue;
      applyTheme();
      render();
    }
  });
  render();
});
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  new ResizeObserver(() => document.documentElement.style.setProperty("--header-height", header.offsetHeight+"px")).observe(header);
});
