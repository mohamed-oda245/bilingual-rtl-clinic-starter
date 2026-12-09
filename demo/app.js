const KEY = "rtlStarter.lang.v1";
function apply(lang) {
  const s = STRINGS[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = s["title"];
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = s[el.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = s[el.dataset.i18nPlaceholder]; });
  document.getElementById("form-result").textContent = "";
  try { localStorage.setItem(KEY, lang); } catch (e) {}
}
function current() { return document.documentElement.lang === "ar" ? "ar" : "en"; }
document.getElementById("lang-toggle").addEventListener("click", () => apply(current() === "ar" ? "en" : "ar"));
document.getElementById("appt").addEventListener("submit", e => {
  e.preventDefault();
  const s = STRINGS[current()], f = e.target, out = document.getElementById("form-result");
  const name = f.name.value.trim(), phone = f.phone.value.trim();
  if (!name || !phone) { out.textContent = s["form.missing"]; return; }
  const svc = f.service.options[f.service.selectedIndex].textContent;
  out.textContent = s["form.result"].replace("{name}", name).replace("{phone}", phone).replace("{service}", svc);
});
let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
apply(saved === "ar" ? "ar" : "en");
