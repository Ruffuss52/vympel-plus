document.addEventListener("DOMContentLoaded", async () => {
  const root = document.getElementById("product-root");
  if (!root) return;
  const id = root.getAttribute("data-product-id");
  const products = await loadProducts();
  const p = products.find((x) => x.id === id);
  if (!p) {
    root.innerHTML = "<p>Позиция не найдена.</p>";
    return;
  }
  document.title = p.name + " — ВЫМПЕЛ-ПЛЮС";

  const related = (p.related || [])
    .map((rid) => products.find((x) => x.id === rid))
    .filter(Boolean);

  const specs = (p.specs || [])
    .map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`)
    .join("");

  root.innerHTML = `
    <p class="breadcrumb"><a href="index.html">Главная</a> / <a href="catalog.html">Каталог</a> / ${escapeHtml(p.name)}</p>
    <div class="product-layout">
      <div class="gallery"><img src="${p.img}" alt="${escapeHtml(p.name)}"></div>
      <div>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.75rem">
          <span class="tag">${p.code}</span>
          <span class="tag tag-amber">${p.stock ? "В наличии" : "Под заказ"}</span>
          <span class="tag">Источник цены: ${p.source === "pdf" ? "прайс-лист PDF" : "сайт"}</span>
        </div>
        <h1 style="font-size:clamp(1.6rem,3vw,2.2rem);margin-bottom:0.6rem">${escapeHtml(p.name)}</h1>
        <div class="price" style="font-size:2rem">${money(p.price)}</div>
        <p class="vat" style="margin:0.35rem 0 1rem">Налог на добавленную стоимость: уточняется при подготовке коммерческого предложения${p.site_price_note ? ". " + escapeHtml(p.site_price_note) : ""}</p>
        <p class="lead">${escapeHtml(p.short || "")}</p>
        <div class="card" style="margin-top:1rem">
          <h3 style="margin-bottom:0.75rem">Получить коммерческое предложение по электронной почте</h3>
          <label for="email">Адрес электронной почты</label>
          <input id="email" type="email" placeholder="name@organization.ru">
          <label for="qty" style="display:block;margin-top:0.5rem">Количество, штук</label>
          <input id="qty" type="number" min="1" value="1">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.9rem">
            <button class="btn" type="button" id="rfq-one">Запросить коммерческое предложение</button>
            <button class="btn btn-ghost" type="button" data-price-list>Запросить прайс-лист</button>
            <button class="btn btn-ghost" type="button" data-tz="${escapeHtml(p.name)}">Скачать техническое задание</button>
          </div>
        </div>
      </div>
    </div>

    <h2 style="margin:2rem 0 0.8rem">Характеристики</h2>
    <div class="card"><table class="specs"><tbody>${specs}</tbody></table></div>

    <div class="grid grid-2" style="margin-top:1.25rem">
      <article class="card"><h3>Комплектация</h3><p class="lead" style="margin-top:0.6rem">${escapeHtml(p.kit || "")}</p></article>
      <article class="card"><h3>Документы</h3>
        <ul class="doc-list">
          <li>Паспорт и руководство по эксплуатации — PDF по запросу / после проверки файла</li>
          <li>Сертификат или декларация соответствия — PDF (номер и срок не выдуманы на демо)</li>
          <li>
            <span>Техническое задание на данную модель (демо-файл PDF)</span>
            <button class="btn btn-ghost" type="button" data-tz="${escapeHtml(p.name)}">Скачать техническое задание</button>
          </li>
        </ul>
      </article>
    </div>

    <h2 style="margin:2rem 0 0.8rem">Сопутствующие товары</h2>
    <div class="grid grid-3" id="related"></div>
  `;

  const relatedRoot = document.getElementById("related");
  relatedRoot.innerHTML = related.map((item) => productCard(item)).join("");
  bindCommonActions(root);
  document.getElementById("rfq-one").addEventListener("click", () => {
    addToRfq(p.id);
    const email = document.getElementById("email").value.trim();
    const qty = document.getElementById("qty").value || "1";
    mailtoRfq(`\nПозиция: ${p.name}\nКоличество: ${qty}\nЭлектронная почта для ответа: ${email || "(укажите)"}`);
  });
});
