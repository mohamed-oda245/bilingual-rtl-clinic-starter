// Run: node test/check.js   (no dependencies)
const fs = require("fs"), path = require("path");
const { STRINGS } = require("../demo/i18n.js");
const html = fs.readFileSync(path.join(__dirname, "../demo/index.html"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "../demo/style.css"), "utf8");
const js = fs.readFileSync(path.join(__dirname, "../demo/app.js"), "utf8");
let n = 0, fail = 0;
function check(name, ok, detail) { n++; if (!ok) fail++; console.log((ok ? "PASS " : "FAIL ") + name + (ok || !detail ? "" : " -> " + detail)); }

const en = Object.keys(STRINGS.en), ar = Object.keys(STRINGS.ar);
check("English and Arabic have the same keys", en.length === ar.length && en.every(k => k in STRINGS.ar), en.filter(k => !(k in STRINGS.ar)).concat(ar.filter(k => !(k in STRINGS.en))).join(","));
const used = [...html.matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)].map(m => m[1]);
check("every key used in the page exists in both languages", used.every(k => k in STRINGS.en && k in STRINGS.ar), used.filter(k => !(k in STRINGS.en && k in STRINGS.ar)).join(","));
check("no string is empty", [...en.map(k => STRINGS.en[k]), ...ar.map(k => STRINGS.ar[k])].every(v => v.trim().length > 0));
check("Arabic strings contain Arabic letters (except brand/phone-only keys)", ar.filter(k => !["price.unit","lang.switch"].includes(k)).every(k => /[\u0600-\u06FF]/.test(STRINGS.ar[k]) || k === "footer"), ar.filter(k => !/[\u0600-\u06FF]/.test(STRINGS.ar[k]) && k !== "footer" && k !== "price.unit" && k !== "lang.switch").join(","));
check("English strings contain no Arabic letters", en.filter(k => k !== "lang.switch").every(k => !/[\u0600-\u06FF]/.test(STRINGS.en[k])), en.filter(k => k !== "lang.switch" && /[\u0600-\u06FF]/.test(STRINGS.en[k])).join(","));
check("placeholders {name} {phone} {service} present in both result strings", ["{name}", "{phone}", "{service}"].every(p => STRINGS.en["form.result"].includes(p) && STRINGS.ar["form.result"].includes(p)));
check("the language button names the OTHER language (Arabic label on the English page, English label on the Arabic page)", /[\u0600-\u06FF]/.test(STRINGS.en["lang.switch"]) && /^English$/.test(STRINGS.ar["lang.switch"]));
const physical = css.match(/(margin|padding)-(left|right)|\b(left|right)\s*:|text-align\s*:\s*(left|right)|border-(left|right)/g) || [];
check("CSS uses logical properties only (no left/right)", physical.length === 0, physical.join(" "));
check("page sets dir on <html> at start and the script flips it", /dir="ltr"/.test(html) && /documentElement\.dir\s*=\s*lang === "ar" \? "rtl" : "ltr"/.test(js));
check("script sets lang on <html>", /documentElement\.lang\s*=\s*lang/.test(js));
check("phone input is forced left-to-right so digits do not reorder", /name="phone"[^>]*dir="ltr"/.test(html));
check("numbers in prices are isolated with <bdi>", (html.match(/<bdi>/g) || []).length === 3);
check("no external requests (no http/https URLs in page, css or script)", !/https?:\/\//.test(html + css + js));
check("form never sends: no fetch, XHR, or form action", !/fetch\(|XMLHttpRequest|sendBeacon|action=/.test(html + js));
check("sample banner present in both languages", "banner" in STRINGS.en && "banner" in STRINGS.ar && /data-i18n="banner"/.test(html));
check("both languages say it is not a real clinic", /not a real clinic|No real clinic/i.test(STRINGS.en.banner + STRINGS.en.footer) && /ليست عيادة حقيقية|لا توجد عيادة حقيقية/.test(STRINGS.ar.banner + STRINGS.ar.footer));
console.log(`\n${n - fail}/${n} checks pass`);
process.exit(fail ? 1 : 0);
