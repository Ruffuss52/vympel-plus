const STORAGE_KEY = "vympel-demo-rfq";

function money(n) {
  return new Intl.NumberFormat("ru-RU").format(n) + " рублей";
}

function getRfq() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function setRfq(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  updateRfqUi();
}

function addToRfq(id) {
  const ids = getRfq();
  if (!ids.includes(id)) ids.push(id);
  setRfq(ids);
  toast("Позиция добавлена в запрос на коммерческое предложение");
}

function updateRfqUi() {
  const n = getRfq().length;
  document.querySelectorAll("[data-rfq-count]").forEach((el) => {
    el.textContent = String(n);
  });
}

function toast(msg) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function mailtoRfq(extra = "") {
  const ids = getRfq();
  const subject = encodeURIComponent("Запрос коммерческого предложения — ООО «ВЫМПЕЛ-ПЛЮС»");
  const body = encodeURIComponent(
    "Здравствуйте!\n\nПрошу подготовить коммерческое предложение по следующим позициям:\n" +
      (ids.length ? ids.map((id, i) => `${i + 1}. ${id}`).join("\n") : "(укажите позиции)") +
      "\n\nОрганизация:\nКонтактное лицо:\nТелефон:\n" +
      extra
  );
  window.location.href = `mailto:info@vympelplus.ru?subject=${subject}&body=${body}`;
}

function requestPriceList() {
  const subject = encodeURIComponent("Запрос прайс-листа — ООО «ВЫМПЕЛ-ПЛЮС»");
  const body = encodeURIComponent(
    "Здравствуйте!\n\nПрошу направить актуальный прайс-лист на лесопожарное оборудование.\n\nОрганизация:\nКонтактное лицо:\nТелефон:\n"
  );
  window.location.href = `mailto:info@vympelplus.ru?subject=${subject}&body=${body}`;
}

function downloadTzStub(name) {
  const text =
    "Техническое задание (демо-макет)\n\n" +
    "Изделие: " +
    name +
    "\n\nЭто демонстрационный файл. На рабочем сайте здесь будет актуальный PDF технического задания от производителя.\n\nООО «ВЫМПЕЛ-ПЛЮС»\n";
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "TZ-demo-" + name.replace(/[^\wа-яё-]+/gi, "_").slice(0, 40) + ".txt";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Скачан демонстрационный файл технического задания");
}

async function loadProducts() {
  const res = await fetch("products.json");
  return res.json();
}

function productHref(id, base = "") {
  const dedicated = {
    "linda-3": "product-linda-3.html",
    "linda-12-170": "product-linda-12-170.html",
    "linda-pro-mobil": "product-linda-pro.html",
    "linda-pro-stihl": "product-linda-pro.html",
  };
  return base + (dedicated[id] || `product.html?id=${encodeURIComponent(id)}`);
}

function productCard(p, base = "") {
  const img = base + p.img;
  const href = productHref(p.id, base);
  return `<article class="card product-card" data-code="${p.code}" data-id="${p.id}" data-price="${p.price}">
    <a class="media" href="${href}"><img src="${img}" alt="${escapeHtml(p.name)}"></a>
    <div class="body">
      <div><span class="tag">${p.code}</span></div>
      <h3><a href="${href}" style="color:inherit;text-decoration:none">${escapeHtml(p.name)}</a></h3>
      <div class="price">${money(p.price)}</div>
      <div class="vat">Налог на добавленную стоимость: уточняется при подготовке коммерческого предложения</div>
      <div class="actions">
        <button class="btn btn-block" type="button" data-add="${p.id}">Добавить в запрос</button>
        <button class="btn btn-ghost btn-block" type="button" data-tz="${escapeHtml(p.name)}">Скачать техническое задание</button>
      </div>
    </div>
  </article>`;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function bindCommonActions(root = document) {
  root.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToRfq(btn.getAttribute("data-add")));
  });
  root.querySelectorAll("[data-tz]").forEach((btn) => {
    btn.addEventListener("click", () => downloadTzStub(btn.getAttribute("data-tz")));
  });
  root.querySelectorAll("[data-rfq-send]").forEach((btn) => {
    btn.addEventListener("click", () => mailtoRfq());
  });
  root.querySelectorAll("[data-price-list]").forEach((btn) => {
    btn.addEventListener("click", () => requestPriceList());
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateRfqUi();
  bindCommonActions();
});
