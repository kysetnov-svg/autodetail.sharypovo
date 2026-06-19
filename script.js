// ============================================
// ИП «АвтоДеталь» — Единый JavaScript
// Интернет-витрина автозапчастей, г. Шарыпово
// ============================================

// ---- АВТОРИЗАЦИЯ ----
const AUTH_KEY = 'avtodetail_auth';

function isLoggedIn() {
  return localStorage.getItem(AUTH_KEY) === 'true';
}

function loginUser() {
  localStorage.setItem(AUTH_KEY, 'true');
}

function logoutUser() {
  localStorage.removeItem(AUTH_KEY);
  showToast('👋 Выход выполнен');
  setTimeout(() => window.location.href = 'index.html', 1000);
}

function checkAdminAccess() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// ---- КОРЗИНА ----
let cart = JSON.parse(localStorage.getItem('avtodetail_cart')) || [];

function saveCart() {
  localStorage.setItem('avtodetail_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

function addToCart(id, name, price, icon) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, name, price, icon, qty: 1 });
  }
  saveCart();
  showToast('✅ ' + name + ' добавлен в корзину');

  // Анимация кнопки
  if (event && event.target) {
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '✓ Добавлено';
    btn.classList.add('added');
    setTimeout(() => {
      btn.textContent = originalText;
      btn.classList.remove('added');
    }, 1500);
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find(item => item.id === id);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else { saveCart(); renderCart(); }
  }
}

function renderCart() {
  const content = document.getElementById('cartContent');
  if (!content) return;

  if (cart.length === 0) {
    content.innerHTML = '<div class="cart-empty"><div class="cart-empty-icon">🛒</div><p>Ваша корзина пуста</p></div>';
    return;
  }

  let html = '';
  let total = 0;
  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    total += itemTotal;
    html += '<div class="cart-item">' +
      '<div class="cart-item-img">' + item.icon + '</div>' +
      '<div class="cart-item-info">' +
        '<h4>' + item.name + '</h4>' +
        '<div class="cart-price">' + item.price.toLocaleString() + ' ₽</div>' +
        '<div class="cart-item-qty">' +
          '<button onclick="changeQty(' + item.id + ', -1)">−</button>' +
          '<span>' + item.qty + '</span>' +
          '<button onclick="changeQty(' + item.id + ', 1)">+</button>' +
        '</div>' +
      '</div>' +
      '<button class="cart-remove" onclick="removeFromCart(' + item.id + ')">🗑️</button>' +
    '</div>';
  });

  html += '<div class="cart-total"><span>Итого:</span><strong>' + total.toLocaleString() + ' ₽</strong></div>';
  html += '<button class="btn-checkout" onclick="checkout()">🛒 Оформить заказ</button>';
  content.innerHTML = html;
}

function openCart() {
  renderCart();
  const modal = document.getElementById('cartModal');
  if (modal) modal.classList.add('active');
}

function closeCart() {
  const modal = document.getElementById('cartModal');
  if (modal) modal.classList.remove('active');
}

function checkout() {
  if (cart.length === 0) return;
  showToast('🎉 Заказ оформлен! Мы свяжемся с вами.');
  cart = [];
  saveCart();
  setTimeout(closeCart, 2000);
}

// Закрытие модалки по клику вне
document.addEventListener('click', function(e) {
  const cartModal = document.getElementById('cartModal');
  if (cartModal && e.target === cartModal) closeCart();
});

// ---- TOAST ----
let toastTimeout;
function showToast(text) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.innerHTML = '<span id="toastText"></span>';
    document.body.appendChild(toast);
  }
  const toastText = document.getElementById('toastText');
  if (toastText) toastText.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---- ПОИСК ----
function doSearch() {
  const query = document.getElementById('searchInput');
  if (!query) return;
  const val = query.value.trim();
  if (val) {
    showToast('🔍 Поиск: ' + val);
    setTimeout(() => window.location.href = 'catalog.html?search=' + encodeURIComponent(val), 600);
  } else {
    showToast('⚠️ Введите поисковый запрос');
  }
}

// ---- ПОДБОР ПО АВТО ----
function initCarSelector() {
  const brandSelect = document.getElementById('brand-select');
  const modelSelect = document.getElementById('model-select');
  const yearSelect = document.getElementById('year-select');

  if (!brandSelect) return;

  const models = {
    toyota: ['Camry', 'Corolla', 'RAV4', 'Land Cruiser', 'Hilux'],
    nissan: ['Qashqai', 'X-Trail', 'Teana', 'Almera', 'Patrol'],
    hyundai: ['Solaris', 'Creta', 'Tucson', 'Santa Fe', 'Elantra'],
    kia: ['Rio', 'Sportage', 'Sorento', 'Optima', 'Cerato'],
    lada: ['Vesta', 'Granta', 'Niva', 'Priora', 'Kalina']
  };

  brandSelect.addEventListener('change', function() {
    const brand = this.value;
    if (!modelSelect || !yearSelect) return;

    modelSelect.innerHTML = '<option value="">Модель</option>';
    yearSelect.innerHTML = '<option value="">Год выпуска</option>';

    if (brand && models[brand]) {
      modelSelect.innerHTML = '<option value="">Загрузка...</option>';
      setTimeout(() => {
        modelSelect.innerHTML = '<option value="">Модель</option>';
        models[brand].forEach(m => {
          modelSelect.innerHTML += '<option value="' + m + '">' + m + '</option>';
        });
      }, 300);
    }
  });

  if (modelSelect) {
    modelSelect.addEventListener('change', function() {
      if (!yearSelect) return;
      yearSelect.innerHTML = '<option value="">Загрузка...</option>';
      setTimeout(() => {
        yearSelect.innerHTML = '<option value="">Год выпуска</option>';
        for (let y = 2026; y >= 2000; y--) {
          yearSelect.innerHTML += '<option value="' + y + '">' + y + '</option>';
        }
      }, 300);
    });
  }
}

function doCarSearch() {
  const brand = document.getElementById('brand-select');
  const model = document.getElementById('model-select');
  const year = document.getElementById('year-select');

  if (!brand || !model || !year) return;

  if (brand.value && model.value && year.value) {
    showToast('🔍 Подбор: ' + brand.value + ' ' + model.value + ' ' + year.value);
    setTimeout(() => window.location.href = 'catalog.html?brand=' + encodeURIComponent(brand.value) + '&model=' + encodeURIComponent(model.value), 800);
  } else {
    showToast('⚠️ Выберите все параметры');
  }
}

// ---- ПЕРЕХОД НА КАРТОЧКУ ТОВАРА ----
function goToProduct(id) {
  window.location.href = 'product.html?id=' + id;
}

// ---- ФИЛЬТРЫ КАТАЛОГА ----
function applyFilters() {
  const category = document.getElementById('filterCategory');
  const brand = document.getElementById('filterBrand');
  const search = document.getElementById('filterSearch');

  const catVal = category ? category.value : '';
  const brandVal = brand ? brand.value : '';
  const searchVal = search ? search.value.toLowerCase() : '';

  const cards = document.querySelectorAll('.product-card');
  let visible = 0;

  cards.forEach(card => {
    const cardCategory = card.dataset.category || '';
    const cardBrand = card.dataset.brand || '';
    const cardName = (card.dataset.name || '').toLowerCase();

    const matchCat = !catVal || cardCategory === catVal;
    const matchBrand = !brandVal || cardBrand === brandVal;
    const matchSearch = !searchVal || cardName.includes(searchVal);

    if (matchCat && matchBrand && matchSearch) {
      card.classList.remove('hidden');
      visible++;
    } else {
      card.classList.add('hidden');
    }
  });

  const resultsText = document.getElementById('resultsText');
  const showingText = document.getElementById('showingText');
  if (resultsText) resultsText.textContent = 'Найдено ' + visible + ' товаров';
  if (showingText) showingText.textContent = 'Показано ' + visible + ' товаров';

  if (visible === 0) {
    showToast('😕 По вашему запросу ничего не найдено');
  }
}

function resetFilters() {
  const category = document.getElementById('filterCategory');
  const brand = document.getElementById('filterBrand');
  const search = document.getElementById('filterSearch');

  if (category) category.value = '';
  if (brand) brand.value = '';
  if (search) search.value = '';
  applyFilters();
  showToast('🔄 Фильтры сброшены');
}

function sortProducts(type) {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.product-card:not(.hidden)'));

  cards.sort((a, b) => {
    if (type === 'price-asc') return parseInt(a.dataset.price || 0) - parseInt(b.dataset.price || 0);
    if (type === 'price-desc') return parseInt(b.dataset.price || 0) - parseInt(a.dataset.price || 0);
    if (type === 'name') return (a.dataset.name || '').localeCompare(b.dataset.name || '');
    return 0;
  });

  cards.forEach(card => grid.appendChild(card));
  showToast('📊 Сортировка применена');
}

// ---- ТАБЫ ----
function showTab(tabId, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const tab = document.getElementById(tabId);
  if (tab) tab.classList.add('active');
}

// ---- ГАЛЕРЕЯ ----
function setImage(thumb, icon) {
  document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  if (thumb) thumb.classList.add('active');
  const mainImage = document.getElementById('mainImage');
  if (mainImage) mainImage.textContent = icon;
}

// ---- МОДАЛЬНЫЕ ОКНА ----
function openPhoneModal() {
  showToast('📞 Звонок: +7 (39153) 2-34-56');
}

function closeOrderModal() {
  const modal = document.getElementById('orderModal');
  if (modal) modal.classList.remove('active');
}

function submitOrder() {
  showToast('🎉 Заявка отправлена! Мы перезвоним вам в ближайшее время.');
  closeOrderModal();
}

// ---- АДМИН-ПАНЕЛЬ ----
let deleteId = null;
let currentEditId = 1001;

function switchSection(sectionId, link) {
  document.querySelectorAll('.section-content').forEach(s => s.classList.remove('active'));
  const section = document.getElementById(sectionId);
  if (section) section.classList.add('active');

  document.querySelectorAll('.sidebar-menu li a').forEach(a => a.classList.remove('active'));
  if (link) link.classList.add('active');

  const pageTitle = document.getElementById('pageTitle');
  if (pageTitle) {
    const titles = {
      dashboard: '📊 Панель управления',
      products: '📦 Управление товарами',
      orders: '📝 Заявки клиентов'
    };
    pageTitle.textContent = titles[sectionId] || '📊 Панель управления';
  }
}

function editProduct(id) {
  currentEditId = id;
  const editId = document.getElementById('editId');
  if (editId) editId.textContent = id;
  showToast('✏️ Редактирование товара #' + id);

  const products = {
    1001: { name: 'Масляный фильтр MANN-FILTER W712/80', sku: 'W71280', oem: '06A115561B', price: 850, cat: 'Фильтры', stock: 12, brand: 'MANN-FILTER', country: 'Германия' },
    1002: { name: 'Амортизатор KYB Excel-G 333115', sku: '333115', oem: '48530-12760', price: 3200, cat: 'Подвеска', stock: 8, brand: 'KYB', country: 'Япония' },
    1003: { name: 'Тормозные колодки Brembo P83054', sku: 'P83054', oem: '04465-02220', price: 1450, cat: 'Тормоза', stock: 25, brand: 'Brembo', country: 'Италия' },
    1004: { name: 'Ремень ГРМ Gates 5669XS', sku: '5669XS', oem: '13568-09041', price: 2100, cat: 'Двигатель', stock: 0, brand: 'Gates', country: 'США' },
    1005: { name: 'Свеча зажигания NGK BKR6E', sku: '6962', oem: '90919-01184', price: 320, cat: 'Электрика', stock: 150, brand: 'NGK', country: 'Япония' }
  };

  const p = products[id];
  if (p) {
    const fields = {
      'editName': p.name, 'editSku': p.sku, 'editOem': p.oem,
      'editPrice': p.price, 'editCategory': p.cat, 'editStock': p.stock,
      'editBrand': p.brand, 'editCountry': p.country
    };
    for (const [fid, val] of Object.entries(fields)) {
      const el = document.getElementById(fid);
      if (el) el.value = val;
    }
  }
}

function saveProduct() {
  showToast('💾 Товар #' + currentEditId + ' успешно сохранён');
}

function confirmDelete(id) {
  deleteId = id;
  const names = {
    1001: 'Масляный фильтр MANN-FILTER W712/80',
    1002: 'Амортизатор KYB Excel-G 333115',
    1003: 'Тормозные колодки Brembo P83054',
    1004: 'Ремень ГРМ Gates 5669XS',
    1005: 'Свеча зажигания NGK BKR6E'
  };
  const deleteItemName = document.getElementById('deleteItemName');
  if (deleteItemName) deleteItemName.textContent = names[id] || 'товар #' + id;
  const confirmModal = document.getElementById('confirmModal');
  if (confirmModal) confirmModal.classList.add('active');
}

function doDelete() {
  if (deleteId) {
    const row = document.querySelector('tr[data-id="' + deleteId + '"]');
    if (row) {
      row.style.transition = 'opacity 0.3s';
      row.style.opacity = '0';
      setTimeout(() => row.remove(), 300);
    }
    showToast('🗑️ Товар #' + deleteId + ' удалён');
    const statProducts = document.getElementById('statProducts');
    if (statProducts) {
      const count = document.querySelectorAll('#productsBody tr').length - 1;
      statProducts.textContent = (1247 - (5 - count)).toLocaleString();
    }
  }
  closeConfirm();
}

function closeConfirm() {
  const confirmModal = document.getElementById('confirmModal');
  if (confirmModal) confirmModal.classList.remove('active');
  deleteId = null;
}

// Заявки
const orderStatuses = {
  2048: { status: 'Новая', class: 'badge-info' },
  2047: { status: 'В обработке', class: 'badge-warning' },
  2046: { status: 'Выполнена', class: 'badge-success' },
  2045: { status: 'Отменена', class: 'badge-danger' }
};

const statusCycle = [
  { text: 'Новая', class: 'badge-info' },
  { text: 'В обработке', class: 'badge-warning' },
  { text: 'Выполнена', class: 'badge-success' },
  { text: 'Отменена', class: 'badge-danger' }
];

function changeStatus(orderId) {
  const current = orderStatuses[orderId];
  let idx = statusCycle.findIndex(s => s.text === (current ? current.status : 'Новая'));
  idx = (idx + 1) % statusCycle.length;
  const next = statusCycle[idx];

  orderStatuses[orderId] = next;
  const badge = document.getElementById('status' + orderId);
  if (badge) {
    badge.textContent = next.text;
    badge.className = 'badge ' + next.class;
  }
  showToast('📝 Статус заявки #' + orderId + ' изменён на «' + next.text + '»');
}

function viewOrder(orderId) {
  showToast('👁️ Просмотр заявки #' + orderId);
}

function logout() {
  if (confirm('Вы уверены, что хотите выйти из системы?')) {
    logoutUser();
  }
}

// Закрытие модалки по клику вне
document.addEventListener('click', function(e) {
  const confirmModal = document.getElementById('confirmModal');
  if (confirmModal && e.target === confirmModal) closeConfirm();

  const orderModal = document.getElementById('orderModal');
  if (orderModal && e.target === orderModal) closeOrderModal();
});


// ---- ЛОГИН ----
function doLogin() {
  const user = document.getElementById('loginUser');
  const pass = document.getElementById('loginPass');
  if (!user || !pass) return;

  const u = user.value.trim();
  const p = pass.value.trim();

  // Демо-авторизация (для GitHub Pages — без сервера)
  if (u === 'admin' && p === 'admin') {
    loginUser();
    showToast('✅ Вход выполнен! Переход...');
    setTimeout(() => {
      window.location.href = 'admin.html';
    }, 1200);
  } else {
    showToast('❌ Неверный логин или пароль');
  }
}

// ---- ИНИЦИАЛИЗАЦИЯ ----
document.addEventListener('DOMContentLoaded', function() {
  updateCartCount();
  initCarSelector();

  // Проверка авторизации на admin.html
  if (window.location.pathname.includes('admin.html')) {
    checkAdminAccess();
  }

  // Применение URL-параметров для каталога
  if (window.location.pathname.includes('catalog.html')) {
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get('search');
    const brandParam = params.get('brand');

    if (searchParam) {
      const filterSearch = document.getElementById('filterSearch');
      if (filterSearch) {
        filterSearch.value = searchParam;
        applyFilters();
      }
    }
    if (brandParam) {
      showToast('🔍 Показаны запчасти для ' + brandParam);
    }
  }
});
