const STORE = {
  products: "frag_products",
  suppliers: "frag_suppliers",
  sales: "frag_sales",
  purchases: "frag_purchases",
  movements: "frag_movements",
  seeded: "frag_seeded_v1"
};

const LEGACY_STORE = {
  products: "stockpro_products",
  suppliers: "stockpro_suppliers",
  sales: "stockpro_sales",
  purchases: "stockpro_purchases",
  movements: "stockpro_movements",
  seeded: "stockpro_seeded_v1"
};

const state = {
  products: [],
  suppliers: [],
  sales: [],
  purchases: [],
  movements: [],
  saleCart: [],
  purchaseCart: []
};

const pageTitles = {
  dashboard: "Dashboard",
  produtos: "Cadastro de Produto",
  consulta: "Consulta de Produto",
  venda: "Nova Venda / PDV",
  compra: "Nova Compra",
  fornecedores: "Fornecedores",
  estoque: "Controle de Estoque",
  movimentacoes: "Movimentações",
  relatorios: "Relatórios"
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short"
});

function makeId(prefix) {
  if (window.crypto && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function parseNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function persistAll() {
  save(STORE.products, state.products);
  save(STORE.suppliers, state.suppliers);
  save(STORE.sales, state.sales);
  save(STORE.purchases, state.purchases);
  save(STORE.movements, state.movements);
}

function migrateLegacyData() {
  if (localStorage.getItem(STORE.seeded) || !localStorage.getItem(LEGACY_STORE.seeded)) {
    return;
  }

  Object.keys(STORE).forEach((key) => {
    const legacyValue = localStorage.getItem(LEGACY_STORE[key]);
    if (legacyValue !== null) {
      localStorage.setItem(STORE[key], legacyValue);
    }
  });
}

function showToast(title, message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(message)}</span>`;
  $("#toastContainer").appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3600);
}

function emptyRow(message, colspan) {
  return `<tr><td colspan="${colspan}" class="empty-state">${escapeHtml(message)}</td></tr>`;
}

function formatDate(dateValue) {
  return dateFormatter.format(new Date(dateValue));
}

function productStatus(stock) {
  if (stock <= 0) {
    return { className: "status-out", label: "Esgotado" };
  }

  if (stock <= 5) {
    return { className: "status-low", label: "Estoque baixo" };
  }

  return { className: "status-ok", label: "Disponível" };
}

// Dados fictícios iniciais para permitir demonstração imediata do sistema.
function seedData(force = false) {
  if (!force && localStorage.getItem(STORE.seeded)) {
    return;
  }

  const products = [
    {
      id: "prod-iphone-15",
      name: "iPhone 15 Pro Max 256GB",
      code: "APL-IP15PM",
      category: "Smartphones",
      salePrice: 8999,
      purchasePrice: 7200,
      stock: 12
    },
    {
      id: "prod-macbook-air",
      name: 'MacBook Air M3 15"',
      code: "APL-MBA15",
      category: "Notebooks",
      salePrice: 12499,
      purchasePrice: 10200,
      stock: 5
    },
    {
      id: "prod-monitor-dell",
      name: "Monitor Dell UltraSharp 27",
      code: "DEL-U2724",
      category: "Monitores",
      salePrice: 2899,
      purchasePrice: 2150,
      stock: 8
    },
    {
      id: "prod-teclado-logitech",
      name: "Teclado Mecânico Logitech G915",
      code: "LOG-G915",
      category: "Periféricos",
      salePrice: 1299,
      purchasePrice: 800,
      stock: 3
    },
    {
      id: "prod-headset-hyperx",
      name: "Headset HyperX Cloud III",
      code: "HYP-CLOUD3",
      category: "Áudio",
      salePrice: 599,
      purchasePrice: 360,
      stock: 18
    },
    {
      id: "prod-impressora-brother",
      name: "Impressora Brother Laser",
      code: "BRO-HL1212",
      category: "Impressoras",
      salePrice: 1099,
      purchasePrice: 760,
      stock: 4
    },
    {
      id: "prod-cadeira-flex",
      name: "Cadeira Ergonômica Flex",
      code: "MOB-FLEX",
      category: "Mobiliário",
      salePrice: 1599,
      purchasePrice: 900,
      stock: 6
    },
    {
      id: "prod-ssd-kingston",
      name: "SSD Kingston NV2 1TB",
      code: "KIN-NV2-1TB",
      category: "Armazenamento",
      salePrice: 429,
      purchasePrice: 265,
      stock: 22
    }
  ];

  const suppliers = [
    {
      id: "sup-techmax",
      name: "TechMax Distribuidora",
      cnpj: "12.345.678/0001-90",
      phone: "(11) 4002-8899",
      email: "vendas@techmax.com"
    },
    {
      id: "sup-eletroprime",
      name: "EletroPrime Atacado",
      cnpj: "42.111.987/0001-20",
      phone: "(21) 3200-1400",
      email: "comercial@eletroprime.com"
    },
    {
      id: "sup-officeplus",
      name: "OfficePlus Suprimentos",
      cnpj: "08.222.333/0001-70",
      phone: "(31) 3444-5566",
      email: "contato@officeplus.com"
    }
  ];

  const sales = [
    {
      id: "sale-demo-1",
      date: "2026-05-07T14:20:00",
      invoice: true,
      total: 4097,
      items: [
        {
          productId: "prod-monitor-dell",
          productName: "Monitor Dell UltraSharp 27",
          code: "DEL-U2724",
          quantity: 1,
          unitPrice: 2899,
          subtotal: 2899
        },
        {
          productId: "prod-headset-hyperx",
          productName: "Headset HyperX Cloud III",
          code: "HYP-CLOUD3",
          quantity: 2,
          unitPrice: 599,
          subtotal: 1198
        }
      ]
    },
    {
      id: "sale-demo-2",
      date: "2026-05-11T10:45:00",
      invoice: false,
      total: 10286,
      items: [
        {
          productId: "prod-iphone-15",
          productName: "iPhone 15 Pro Max 256GB",
          code: "APL-IP15PM",
          quantity: 1,
          unitPrice: 8999,
          subtotal: 8999
        },
        {
          productId: "prod-ssd-kingston",
          productName: "SSD Kingston NV2 1TB",
          code: "KIN-NV2-1TB",
          quantity: 3,
          unitPrice: 429,
          subtotal: 1287
        }
      ]
    }
  ];

  const purchases = [
    {
      id: "purchase-demo-1",
      date: "2026-05-05T09:15:00",
      supplierId: "sup-techmax",
      supplierName: "TechMax Distribuidora",
      total: 59400,
      items: [
        {
          productId: "prod-macbook-air",
          productName: 'MacBook Air M3 15"',
          code: "APL-MBA15",
          quantity: 3,
          unitCost: 10200,
          subtotal: 30600
        },
        {
          productId: "prod-iphone-15",
          productName: "iPhone 15 Pro Max 256GB",
          code: "APL-IP15PM",
          quantity: 4,
          unitCost: 7200,
          subtotal: 28800
        }
      ]
    },
    {
      id: "purchase-demo-2",
      date: "2026-05-10T16:30:00",
      supplierId: "sup-officeplus",
      supplierName: "OfficePlus Suprimentos",
      total: 5520,
      items: [
        {
          productId: "prod-teclado-logitech",
          productName: "Teclado Mecânico Logitech G915",
          code: "LOG-G915",
          quantity: 5,
          unitCost: 800,
          subtotal: 4000
        },
        {
          productId: "prod-impressora-brother",
          productName: "Impressora Brother Laser",
          code: "BRO-HL1212",
          quantity: 2,
          unitCost: 760,
          subtotal: 1520
        }
      ]
    }
  ];

  const movements = [
    {
      id: "mov-demo-1",
      date: "2026-05-05T09:15:00",
      productId: "prod-macbook-air",
      productName: 'MacBook Air M3 15"',
      type: "Entrada",
      quantity: 3,
      origin: "compra"
    },
    {
      id: "mov-demo-2",
      date: "2026-05-05T09:15:00",
      productId: "prod-iphone-15",
      productName: "iPhone 15 Pro Max 256GB",
      type: "Entrada",
      quantity: 4,
      origin: "compra"
    },
    {
      id: "mov-demo-3",
      date: "2026-05-07T14:20:00",
      productId: "prod-monitor-dell",
      productName: "Monitor Dell UltraSharp 27",
      type: "Saída",
      quantity: 1,
      origin: "venda"
    },
    {
      id: "mov-demo-4",
      date: "2026-05-07T14:20:00",
      productId: "prod-headset-hyperx",
      productName: "Headset HyperX Cloud III",
      type: "Saída",
      quantity: 2,
      origin: "venda"
    },
    {
      id: "mov-demo-5",
      date: "2026-05-10T16:30:00",
      productId: "prod-teclado-logitech",
      productName: "Teclado Mecânico Logitech G915",
      type: "Entrada",
      quantity: 5,
      origin: "compra"
    },
    {
      id: "mov-demo-6",
      date: "2026-05-10T16:30:00",
      productId: "prod-impressora-brother",
      productName: "Impressora Brother Laser",
      type: "Entrada",
      quantity: 2,
      origin: "compra"
    },
    {
      id: "mov-demo-7",
      date: "2026-05-11T10:45:00",
      productId: "prod-iphone-15",
      productName: "iPhone 15 Pro Max 256GB",
      type: "Saída",
      quantity: 1,
      origin: "venda"
    },
    {
      id: "mov-demo-8",
      date: "2026-05-11T10:45:00",
      productId: "prod-ssd-kingston",
      productName: "SSD Kingston NV2 1TB",
      type: "Saída",
      quantity: 3,
      origin: "venda"
    }
  ];

  save(STORE.products, products);
  save(STORE.suppliers, suppliers);
  save(STORE.sales, sales);
  save(STORE.purchases, purchases);
  save(STORE.movements, movements);
  localStorage.setItem(STORE.seeded, "true");
}

function loadState() {
  state.products = load(STORE.products, []);
  state.suppliers = load(STORE.suppliers, []);
  state.sales = load(STORE.sales, []);
  state.purchases = load(STORE.purchases, []);
  state.movements = load(STORE.movements, []);
}

function filterProducts(query) {
  const search = normalize(query);

  if (!search) {
    return [...state.products];
  }

  return state.products.filter((product) => {
    return [product.name, product.code, product.category].some((field) =>
      normalize(field).includes(search)
    );
  });
}

function categories() {
  return [...new Set(state.products.map((product) => product.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"));
}

function totalRevenue() {
  return state.sales.reduce((sum, sale) => sum + parseNumber(sale.total), 0);
}

function totalPurchasesValue() {
  return state.purchases.reduce((sum, purchase) => sum + parseNumber(purchase.total), 0);
}

function renderDashboard() {
  $("#metricProducts").textContent = state.products.length;
  $("#metricStock").textContent = state.products.reduce((sum, product) => sum + parseNumber(product.stock), 0);
  $("#metricSales").textContent = state.sales.length;
  $("#metricPurchases").textContent = state.purchases.length;
  $("#metricRevenue").textContent = money.format(totalRevenue());

  const lowStock = state.products.filter((product) => product.stock <= 5);
  $("#dashboardLowStock").innerHTML = lowStock.length
    ? lowStock
        .slice(0, 8)
        .map((product) => `
          <tr class="low-stock-row">
            <td>${escapeHtml(product.name)}</td>
            <td>${escapeHtml(product.code)}</td>
            <td>${escapeHtml(product.category)}</td>
            <td><strong>${product.stock}</strong></td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhum produto com estoque baixo.", 4);

  const movements = [...state.movements]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8);

  $("#dashboardMovements").innerHTML = movements.length
    ? movements
        .map((movement) => `
          <tr>
            <td>${formatDate(movement.date)}</td>
            <td>${escapeHtml(movement.productName)}</td>
            <td>${escapeHtml(movement.type)}</td>
            <td>${movement.quantity}</td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhuma movimentação registrada.", 4);
}

function renderProductsTable() {
  $("#productsTable").innerHTML = state.products.length
    ? state.products
        .map((product) => `
          <tr class="${product.stock <= 5 ? "low-stock-row" : ""}">
            <td>${escapeHtml(product.name)}</td>
            <td>${escapeHtml(product.code)}</td>
            <td>${escapeHtml(product.category)}</td>
            <td>${money.format(product.salePrice)}</td>
            <td>${money.format(product.purchasePrice)}</td>
            <td>${product.stock}</td>
            <td>
              <div class="row-actions">
                <button class="small-button" data-action="edit-product" data-id="${product.id}">Editar</button>
                <button class="danger-button small-button" data-action="delete-product" data-id="${product.id}">Excluir</button>
              </div>
            </td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhum produto cadastrado.", 7);
}

function renderProductConsultation() {
  const results = filterProducts($("#productSearch").value);

  $("#productSearchResults").innerHTML = results.length
    ? results
        .map((product) => {
          const status = productStatus(product.stock);
          return `
            <tr class="${product.stock <= 5 ? "low-stock-row" : ""}">
              <td>${escapeHtml(product.name)}</td>
              <td>${escapeHtml(product.code)}</td>
              <td>${escapeHtml(product.category)}</td>
              <td>${money.format(product.salePrice)}</td>
              <td>${product.stock} <span class="status-pill ${status.className}">${status.label}</span></td>
            </tr>
          `;
        })
        .join("")
    : emptyRow("Nenhum produto encontrado.", 5);
}

function productResultCard(product, mode) {
  const price = mode === "sale" ? product.salePrice : product.purchasePrice;
  const disabled = mode === "sale" && product.stock <= 0 ? "disabled" : "";
  const action = mode === "sale" ? "add-sale-item" : "add-purchase-item";

  return `
    <article class="result-card">
      <div>
        <h3>${escapeHtml(product.name)}</h3>
        <p>Cód: ${escapeHtml(product.code)} · Estoque: ${product.stock} · ${escapeHtml(product.category)}</p>
      </div>
      <strong class="result-price">${money.format(price)}</strong>
      <button class="small-button add" data-action="${action}" data-id="${product.id}" ${disabled}>Adicionar</button>
    </article>
  `;
}

function renderSaleProducts() {
  const results = filterProducts($("#saleProductSearch").value);
  $("#saleFoundCount").textContent = `${results.length} produto(s) encontrado(s)`;
  $("#saleProductResults").innerHTML = results.length
    ? results.map((product) => productResultCard(product, "sale")).join("")
    : `<div class="empty-state">Nenhum produto encontrado.</div>`;
}

function renderSaleCart() {
  const total = state.saleCart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const itemCount = state.saleCart.reduce((sum, item) => sum + item.quantity, 0);

  $("#saleItemsCount").textContent = itemCount;
  $("#saleTotal").textContent = money.format(total);

  $("#saleCartTable").innerHTML = state.saleCart.length
    ? state.saleCart
        .map((item) => `
          <tr>
            <td>${escapeHtml(item.productName)}</td>
            <td>
              <div class="qty-control">
                <input type="number" min="1" max="${item.stockAvailable}" value="${item.quantity}" data-action="change-sale-qty" data-id="${item.productId}">
              </div>
            </td>
            <td>${money.format(item.unitPrice)}</td>
            <td>${money.format(item.quantity * item.unitPrice)}</td>
            <td><button class="danger-button small-button" data-action="remove-sale-item" data-id="${item.productId}">Remover</button></td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhum item adicionado. Busque um produto acima.", 5);
}

function renderPurchaseProducts() {
  const results = filterProducts($("#purchaseProductSearch").value);
  $("#purchaseProductResults").innerHTML = results.length
    ? results.map((product) => productResultCard(product, "purchase")).join("")
    : `<div class="empty-state">Nenhum produto encontrado.</div>`;
}

function renderPurchaseCart() {
  const total = state.purchaseCart.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
  $("#purchaseTotal").textContent = money.format(total);

  $("#purchaseCartTable").innerHTML = state.purchaseCart.length
    ? state.purchaseCart
        .map((item) => `
          <tr>
            <td>${escapeHtml(item.productName)}</td>
            <td>
              <div class="qty-control">
                <input type="number" min="1" value="${item.quantity}" data-action="change-purchase-qty" data-id="${item.productId}">
              </div>
            </td>
            <td>
              <div class="qty-control">
                <input type="number" min="0" step="0.01" value="${item.unitCost}" data-action="change-purchase-cost" data-id="${item.productId}">
              </div>
            </td>
            <td>${money.format(item.quantity * item.unitCost)}</td>
            <td><button class="danger-button small-button" data-action="remove-purchase-item" data-id="${item.productId}">Remover</button></td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhum item adicionado à compra.", 5);
}

function renderSuppliersTable() {
  $("#suppliersTable").innerHTML = state.suppliers.length
    ? state.suppliers
        .map((supplier) => `
          <tr>
            <td>${escapeHtml(supplier.name)}</td>
            <td>${escapeHtml(supplier.cnpj)}</td>
            <td>${escapeHtml(supplier.phone)}</td>
            <td>${escapeHtml(supplier.email)}</td>
            <td>
              <div class="row-actions">
                <button class="small-button" data-action="edit-supplier" data-id="${supplier.id}">Editar</button>
                <button class="danger-button small-button" data-action="delete-supplier" data-id="${supplier.id}">Excluir</button>
              </div>
            </td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhum fornecedor cadastrado.", 5);
}

function renderSupplierSelect() {
  $("#purchaseSupplier").innerHTML = state.suppliers.length
    ? `<option value="">Selecione um fornecedor</option>` +
      state.suppliers
        .map((supplier) => `<option value="${supplier.id}">${escapeHtml(supplier.name)}</option>`)
        .join("")
    : `<option value="">Cadastre um fornecedor primeiro</option>`;
}

function renderStockFilter() {
  const current = $("#stockCategoryFilter").value;
  const options = categories()
    .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
    .join("");

  $("#stockCategoryFilter").innerHTML = `<option value="">Todas as categorias</option>${options}`;

  if (categories().includes(current)) {
    $("#stockCategoryFilter").value = current;
  }
}

function renderStockTable() {
  const category = $("#stockCategoryFilter").value;
  const products = category
    ? state.products.filter((product) => product.category === category)
    : state.products;

  $("#stockTable").innerHTML = products.length
    ? products
        .map((product) => {
          const status = productStatus(product.stock);
          return `
            <tr class="${product.stock <= 5 ? "low-stock-row" : ""}">
              <td>${escapeHtml(product.name)}</td>
              <td>${escapeHtml(product.code)}</td>
              <td>${escapeHtml(product.category)}</td>
              <td>${money.format(product.salePrice)}</td>
              <td><strong>${product.stock}</strong></td>
              <td><span class="status-pill ${status.className}">${status.label}</span></td>
            </tr>
          `;
        })
        .join("")
    : emptyRow("Nenhum produto encontrado para o filtro selecionado.", 6);
}

function renderMovements() {
  const movements = [...state.movements].sort((a, b) => new Date(b.date) - new Date(a.date));

  $("#movementsTable").innerHTML = movements.length
    ? movements
        .map((movement) => `
          <tr>
            <td>${formatDate(movement.date)}</td>
            <td>${escapeHtml(movement.productName)}</td>
            <td>${escapeHtml(movement.type)}</td>
            <td>${movement.quantity}</td>
            <td>${escapeHtml(movement.origin)}</td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhuma movimentação registrada.", 5);
}

function salesRanking() {
  const ranking = new Map();

  state.sales.forEach((sale) => {
    sale.items.forEach((item) => {
      const current = ranking.get(item.productId) || {
        productName: item.productName,
        quantity: 0,
        total: 0
      };

      current.quantity += parseNumber(item.quantity);
      current.total += parseNumber(item.subtotal);
      ranking.set(item.productId, current);
    });
  });

  return [...ranking.values()].sort((a, b) => b.quantity - a.quantity);
}

function renderReports() {
  const ranking = salesRanking();
  const lowStock = state.products.filter((product) => product.stock <= 5);

  $("#reportSalesTotal").textContent = state.sales.length;
  $("#reportPurchasesTotal").textContent = state.purchases.length;
  $("#reportBestProduct").textContent = ranking[0]?.productName || "-";
  $("#reportLowStockCount").textContent = lowStock.length;
  $("#reportRevenueTotal").textContent = money.format(totalRevenue());

  $("#bestProductsTable").innerHTML = ranking.length
    ? ranking
        .map((item) => `
          <tr>
            <td>${escapeHtml(item.productName)}</td>
            <td>${item.quantity}</td>
            <td>${money.format(item.total)}</td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhuma venda registrada.", 3);

  $("#reportLowStockTable").innerHTML = lowStock.length
    ? lowStock
        .map((product) => `
          <tr class="low-stock-row">
            <td>${escapeHtml(product.name)}</td>
            <td>${escapeHtml(product.category)}</td>
            <td>${product.stock}</td>
          </tr>
        `)
        .join("")
    : emptyRow("Nenhum produto com estoque baixo.", 3);
}

function renderAll() {
  renderDashboard();
  renderProductsTable();
  renderProductConsultation();
  renderSaleProducts();
  renderSaleCart();
  renderPurchaseProducts();
  renderPurchaseCart();
  renderSuppliersTable();
  renderSupplierSelect();
  renderStockFilter();
  renderStockTable();
  renderMovements();
  renderReports();
}

function resetProductForm() {
  $("#productForm").reset();
  $("#productId").value = "";
}

function resetSupplierForm() {
  $("#supplierForm").reset();
  $("#supplierId").value = "";
}

function validateProductForm() {
  const data = {
    id: $("#productId").value,
    name: $("#productName").value.trim(),
    code: $("#productCode").value.trim(),
    category: $("#productCategory").value.trim(),
    salePrice: parseNumber($("#productSalePrice").value),
    purchasePrice: parseNumber($("#productPurchasePrice").value),
    stock: Math.floor(parseNumber($("#productStock").value))
  };

  if (!data.name || !data.code || !data.category) {
    showToast("Campos obrigatórios", "Preencha nome, código e categoria do produto.", "error");
    return null;
  }

  if (data.salePrice <= 0 || data.purchasePrice < 0 || data.stock < 0) {
    showToast("Valores inválidos", "Informe preços e estoque com valores válidos.", "error");
    return null;
  }

  const duplicateCode = state.products.some((product) => {
    return normalize(product.code) === normalize(data.code) && product.id !== data.id;
  });

  if (duplicateCode) {
    showToast("Código duplicado", "Já existe um produto cadastrado com esse código.", "error");
    return null;
  }

  return data;
}

function saveProduct(event) {
  event.preventDefault();
  const data = validateProductForm();

  if (!data) {
    return;
  }

  if (data.id) {
    const index = state.products.findIndex((product) => product.id === data.id);
    state.products[index] = { ...state.products[index], ...data };
    showToast("Produto atualizado", "As alterações foram salvas no estoque.");
  } else {
    state.products.push({ ...data, id: makeId("prod") });
    showToast("Produto cadastrado", "O novo produto foi salvo no navegador.");
  }

  resetProductForm();
  persistAll();
  renderAll();
}

function editProduct(id) {
  const product = state.products.find((item) => item.id === id);

  if (!product) {
    return;
  }

  $("#productId").value = product.id;
  $("#productName").value = product.name;
  $("#productCode").value = product.code;
  $("#productCategory").value = product.category;
  $("#productSalePrice").value = product.salePrice;
  $("#productPurchasePrice").value = product.purchasePrice;
  $("#productStock").value = product.stock;

  navigateTo("produtos");
  $("#productName").focus();
}

function deleteProduct(id) {
  const product = state.products.find((item) => item.id === id);

  if (!product || !confirm(`Excluir o produto "${product.name}"?`)) {
    return;
  }

  state.products = state.products.filter((item) => item.id !== id);
  state.saleCart = state.saleCart.filter((item) => item.productId !== id);
  state.purchaseCart = state.purchaseCart.filter((item) => item.productId !== id);
  persistAll();
  renderAll();
  showToast("Produto excluído", "O produto foi removido do cadastro.");
}

function validateSupplierForm() {
  const data = {
    id: $("#supplierId").value,
    name: $("#supplierName").value.trim(),
    cnpj: $("#supplierCnpj").value.trim(),
    phone: $("#supplierPhone").value.trim(),
    email: $("#supplierEmail").value.trim()
  };

  if (!data.name || !data.cnpj || !data.phone || !data.email) {
    showToast("Campos obrigatórios", "Preencha todos os dados do fornecedor.", "error");
    return null;
  }

  return data;
}

function saveSupplier(event) {
  event.preventDefault();
  const data = validateSupplierForm();

  if (!data) {
    return;
  }

  if (data.id) {
    const index = state.suppliers.findIndex((supplier) => supplier.id === data.id);
    state.suppliers[index] = { ...state.suppliers[index], ...data };
    showToast("Fornecedor atualizado", "As alterações do fornecedor foram salvas.");
  } else {
    state.suppliers.push({ ...data, id: makeId("sup") });
    showToast("Fornecedor cadastrado", "O novo fornecedor está disponível para compras.");
  }

  resetSupplierForm();
  persistAll();
  renderAll();
}

function editSupplier(id) {
  const supplier = state.suppliers.find((item) => item.id === id);

  if (!supplier) {
    return;
  }

  $("#supplierId").value = supplier.id;
  $("#supplierName").value = supplier.name;
  $("#supplierCnpj").value = supplier.cnpj;
  $("#supplierPhone").value = supplier.phone;
  $("#supplierEmail").value = supplier.email;

  navigateTo("fornecedores");
  $("#supplierName").focus();
}

function deleteSupplier(id) {
  const supplier = state.suppliers.find((item) => item.id === id);

  if (!supplier || !confirm(`Excluir o fornecedor "${supplier.name}"?`)) {
    return;
  }

  state.suppliers = state.suppliers.filter((item) => item.id !== id);
  persistAll();
  renderAll();
  showToast("Fornecedor excluído", "O fornecedor foi removido do cadastro.");
}

function addSaleItem(productId) {
  const product = state.products.find((item) => item.id === productId);

  if (!product) {
    return;
  }

  if (product.stock <= 0) {
    showToast("Sem estoque", "Esse produto não está disponível para venda.", "error");
    return;
  }

  const existing = state.saleCart.find((item) => item.productId === productId);

  if (existing) {
    if (existing.quantity >= product.stock) {
      showToast("Estoque insuficiente", "A quantidade no carrinho já atingiu o estoque disponível.", "error");
      return;
    }

    existing.quantity += 1;
  } else {
    state.saleCart.push({
      productId: product.id,
      productName: product.name,
      code: product.code,
      quantity: 1,
      unitPrice: product.salePrice,
      stockAvailable: product.stock
    });
  }

  renderSaleCart();
  showToast("Item adicionado", "Produto inserido no carrinho da venda.");
}

function updateSaleQuantity(productId, quantity) {
  const item = state.saleCart.find((cartItem) => cartItem.productId === productId);
  const product = state.products.find((productItem) => productItem.id === productId);

  if (!item || !product) {
    return;
  }

  const nextQuantity = Math.max(1, Math.floor(parseNumber(quantity)));

  if (nextQuantity > product.stock) {
    item.quantity = product.stock;
    showToast("Estoque insuficiente", "A quantidade foi limitada ao estoque disponível.", "error");
  } else {
    item.quantity = nextQuantity;
  }

  renderSaleCart();
}

function removeSaleItem(productId) {
  state.saleCart = state.saleCart.filter((item) => item.productId !== productId);
  renderSaleCart();
}

function finishSale() {
  if (!state.saleCart.length) {
    showToast("Carrinho vazio", "Adicione pelo menos um produto antes de finalizar a venda.", "error");
    return;
  }

  const unavailable = state.saleCart.find((item) => {
    const product = state.products.find((productItem) => productItem.id === item.productId);
    return !product || product.stock < item.quantity;
  });

  if (unavailable) {
    showToast("Estoque insuficiente", `Revise a quantidade de ${unavailable.productName}.`, "error");
    return;
  }

  const now = new Date().toISOString();
  const items = state.saleCart.map((item) => ({
    productId: item.productId,
    productName: item.productName,
    code: item.code,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    subtotal: item.quantity * item.unitPrice
  }));
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  items.forEach((item) => {
    const product = state.products.find((productItem) => productItem.id === item.productId);
    product.stock -= item.quantity;

    state.movements.push({
      id: makeId("mov"),
      date: now,
      productId: item.productId,
      productName: item.productName,
      type: "Saída",
      quantity: item.quantity,
      origin: "venda"
    });
  });

  state.sales.push({
    id: makeId("sale"),
    date: now,
    invoice: $("#saleInvoice").checked,
    total,
    items
  });

  state.saleCart = [];
  $("#saleInvoice").checked = false;
  persistAll();
  renderAll();
  showToast("Venda finalizada", `Venda registrada no valor de ${money.format(total)}.`);
}

function addPurchaseItem(productId) {
  const product = state.products.find((item) => item.id === productId);

  if (!product) {
    return;
  }

  const existing = state.purchaseCart.find((item) => item.productId === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    state.purchaseCart.push({
      productId: product.id,
      productName: product.name,
      code: product.code,
      quantity: 1,
      unitCost: product.purchasePrice
    });
  }

  renderPurchaseCart();
  showToast("Item adicionado", "Produto inserido na compra.");
}

function updatePurchaseQuantity(productId, quantity) {
  const item = state.purchaseCart.find((cartItem) => cartItem.productId === productId);

  if (!item) {
    return;
  }

  item.quantity = Math.max(1, Math.floor(parseNumber(quantity)));
  renderPurchaseCart();
}

function updatePurchaseCost(productId, value) {
  const item = state.purchaseCart.find((cartItem) => cartItem.productId === productId);

  if (!item) {
    return;
  }

  item.unitCost = Math.max(0, parseNumber(value));
  renderPurchaseCart();
}

function removePurchaseItem(productId) {
  state.purchaseCart = state.purchaseCart.filter((item) => item.productId !== productId);
  renderPurchaseCart();
}

function finishPurchase() {
  const supplier = state.suppliers.find((item) => item.id === $("#purchaseSupplier").value);

  if (!supplier) {
    showToast("Fornecedor obrigatório", "Selecione um fornecedor para finalizar a compra.", "error");
    return;
  }

  if (!state.purchaseCart.length) {
    showToast("Compra vazia", "Adicione pelo menos um produto antes de finalizar a compra.", "error");
    return;
  }

  const now = new Date().toISOString();
  const items = state.purchaseCart.map((item) => ({
    productId: item.productId,
    productName: item.productName,
    code: item.code,
    quantity: item.quantity,
    unitCost: item.unitCost,
    subtotal: item.quantity * item.unitCost
  }));
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  items.forEach((item) => {
    const product = state.products.find((productItem) => productItem.id === item.productId);
    product.stock += item.quantity;
    product.purchasePrice = item.unitCost;

    state.movements.push({
      id: makeId("mov"),
      date: now,
      productId: item.productId,
      productName: item.productName,
      type: "Entrada",
      quantity: item.quantity,
      origin: "compra"
    });
  });

  state.purchases.push({
    id: makeId("purchase"),
    date: now,
    supplierId: supplier.id,
    supplierName: supplier.name,
    total,
    items
  });

  state.purchaseCart = [];
  $("#purchaseSupplier").value = "";
  persistAll();
  renderAll();
  showToast("Compra finalizada", `Entrada registrada no valor de ${money.format(total)}.`);
}

function navigateTo(viewName) {
  $$(".nav-link").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  $$(".view").forEach((view) => {
    view.classList.toggle("active", view.id === `view-${viewName}`);
  });

  $("#pageTitle").textContent = pageTitles[viewName] || "Sistema";
  $("#sidebar").classList.remove("open");
}

function handleDocumentClick(event) {
  const button = event.target.closest("[data-action]");

  if (!button) {
    return;
  }

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "edit-product") editProduct(id);
  if (action === "delete-product") deleteProduct(id);
  if (action === "edit-supplier") editSupplier(id);
  if (action === "delete-supplier") deleteSupplier(id);
  if (action === "add-sale-item") addSaleItem(id);
  if (action === "remove-sale-item") removeSaleItem(id);
  if (action === "add-purchase-item") addPurchaseItem(id);
  if (action === "remove-purchase-item") removePurchaseItem(id);
}

function handleDocumentInput(event) {
  const target = event.target;
  const action = target.dataset.action;

  if (action === "change-sale-qty") updateSaleQuantity(target.dataset.id, target.value);
  if (action === "change-purchase-qty") updatePurchaseQuantity(target.dataset.id, target.value);
  if (action === "change-purchase-cost") updatePurchaseCost(target.dataset.id, target.value);
}

function bindEvents() {
  $$(".nav-link").forEach((button) => {
    button.addEventListener("click", () => navigateTo(button.dataset.view));
  });

  $("#menuToggle").addEventListener("click", () => {
    $("#sidebar").classList.toggle("open");
  });

  $("#resetDemoData").addEventListener("click", () => {
    if (!confirm("Restaurar os dados fictícios da demonstração? Os dados atuais serão substituídos.")) {
      return;
    }

    state.saleCart = [];
    state.purchaseCart = [];
    seedData(true);
    loadState();
    renderAll();
    showToast("Demonstração restaurada", "Os dados fictícios foram carregados novamente.");
  });

  $("#productForm").addEventListener("submit", saveProduct);
  $("#supplierForm").addEventListener("submit", saveSupplier);
  $("#cancelProductEdit").addEventListener("click", resetProductForm);
  $("#cancelSupplierEdit").addEventListener("click", resetSupplierForm);

  $("#productSearch").addEventListener("input", renderProductConsultation);
  $("#saleProductSearch").addEventListener("input", renderSaleProducts);
  $("#purchaseProductSearch").addEventListener("input", renderPurchaseProducts);
  $("#stockCategoryFilter").addEventListener("change", renderStockTable);

  $("#finishSale").addEventListener("click", finishSale);
  $("#finishPurchase").addEventListener("click", finishPurchase);

  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("input", handleDocumentInput);
}

function init() {
  migrateLegacyData();
  seedData();
  loadState();
  bindEvents();
  renderAll();
}

init();
