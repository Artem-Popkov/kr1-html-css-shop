// Москва: начало 1 января соответствует 21:00 UTC 31 декабря.
const seasonalBanner = document.querySelector(".new-year");
const durationFormat = new Intl.NumberFormat("ru", {style:"unit", unit:"day", unitDisplay:"long"});
const hoursFormat = new Intl.NumberFormat("ru", {style:"unit", unit:"hour", unitDisplay:"long"});
function updateNewYear(now = Date.now()) {
  const year = new Date(now + 3 * 3600000).getUTCFullYear();
  const remaining = Date.UTC(year, 11, 31, 21) - now;
  const hours = Math.floor(remaining / 3600000);
  const text = hours ? durationFormat.format(Math.floor(hours / 24)) + " " + hoursFormat.format(hours % 24) : "Меньше часа";
  document.querySelector("#new-year-time").textContent = text;
  seasonalBanner.hidden = false;
}
updateNewYear();
setInterval(updateNewYear, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) updateNewYear(); });
