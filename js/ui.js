function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function parseQueryParams() {
  return Object.fromEntries(new URLSearchParams(window.location.search));
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(value);
}

function setupThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  applyTheme();
  toggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    const isDark = document.documentElement.classList.contains('dark');
    localStorage.setItem('sellify_theme', isDark ? 'dark' : 'light');
  });
}

function applyTheme() {
  const theme = localStorage.getItem('sellify_theme') || 'light';
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  }
}

function setupMobileMenu() {
  const toggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (!toggle || !mobileNav) return;
  toggle.addEventListener('click', () => {
    mobileNav.classList.toggle('hidden');
  });
}

function buildCardElement(ad, options = {}) {
  const card = document.createElement('article');
  card.className = 'card';
  const imageSrc = ad.images?.[0] || 'assets/images/placeholder.svg';
  card.innerHTML = `
    <img src="${imageSrc}" alt="${ad.title}" />
    <div class="card-content">
      <h3>${ad.title}</h3>
      <p class="price">${formatCurrency(ad.price)}</p>
      <p>${ad.location} · ${ad.category}</p>
      <div class="card-footer">
        <a class="btn btn-outline" href="product.html?ad=${ad.id}">View details</a>
        <span class="badge">${getRelativeTime(ad.postedAt)}</span>
      </div>
    </div>
  `;
  if (options.favorite) {
    const fav = document.createElement('button');
    fav.className = 'btn btn-outline';
    fav.textContent = 'Save';
    fav.addEventListener('click', () => {
      toggleFavorite(ad.id);
    });
    card.querySelector('.card-footer').prepend(fav);
  }
  return card;
}

function setupCategoryButtons() {
  document.querySelectorAll('.category-pill').forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.dataset.category;
      window.location.href = `listing.html?category=${encodeURIComponent(category)}`;
    });
  });
}

function protectPage(redirectUrl = 'login.html') {
  const session = getSession();
  if (!session) {
    window.location.href = redirectUrl;
  }
}

function fetchQueryValue(key) {
  const params = parseQueryParams();
  return params[key] || '';
}

function parseNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}
