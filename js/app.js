document.addEventListener('DOMContentLoaded', () => {
  ensureDefaultData();
  applyTheme();
  setupThemeToggle();
  setupMobileMenu();
  setupCategoryButtons();
  renderAccountLinks();
  setupLogoutButton();

  const page = document.body.dataset.page;
  if (page === 'home') {
    renderFeaturedAds();
    renderRecentAds();
  }
  if (page === 'listing') {
    prefillListingFilters();
    setupListingPage();
  }
  if (page === 'product') {
    renderProductPage();
  }
  if (page === 'post') {
    renderPostAdPage();
  }
  if (page === 'dashboard') {
    renderDashboardPage();
  }
  if (page === 'saved') {
    renderSavedAdsPage();
  }
  if (page === 'login') {
    handleLoginPage();
  }
  if (page === 'signup') {
    handleSignupPage();
  }
});

function prefillListingFilters() {
  const params = parseQueryParams();
  if (params.q) document.getElementById('filter-keyword').value = params.q;
  if (params.category) document.getElementById('filter-category').value = params.category;
  if (params.location) document.getElementById('filter-location').value = params.location;
}
