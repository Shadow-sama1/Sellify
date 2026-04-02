function renderFeaturedAds() {
  const container = document.getElementById('featured-grid');
  if (!container) return;
  const ads = getAds().filter((ad) => ad.featured).slice(0, 4);
  container.innerHTML = '';
  ads.forEach((ad) => container.appendChild(buildCardElement(ad, { favorite: true })));
}

function renderRecentAds() {
  const container = document.getElementById('recent-grid');
  if (!container) return;
  const ads = getAds().sort((a, b) => b.postedAt - a.postedAt).slice(0, 6);
  container.innerHTML = '';
  ads.forEach((ad) => container.appendChild(buildCardElement(ad, { favorite: true })));
}

let listingPage = 1;
const listingPageSize = 6;

function getFilteredAds() {
  const ads = getAds();
  const keyword = document.getElementById('filter-keyword')?.value.trim().toLowerCase() || fetchQueryValue('q').toLowerCase();
  const category = document.getElementById('filter-category')?.value || fetchQueryValue('category');
  const location = document.getElementById('filter-location')?.value.trim().toLowerCase() || fetchQueryValue('location').toLowerCase();
  const condition = document.getElementById('filter-condition')?.value || '';
  const minPrice = parseNumber(document.getElementById('filter-price-min')?.value);
  const maxPrice = parseNumber(document.getElementById('filter-price-max')?.value);
  const queryCategory = fetchQueryValue('category');

  return ads.filter((ad) => {
    const matchesKeyword = !keyword || ad.title.toLowerCase().includes(keyword) || ad.description.toLowerCase().includes(keyword);
    const matchesCategory = !category || category === '' || ad.category === category;
    const matchesLocation = !location || ad.location.toLowerCase().includes(location);
    const matchesCondition = !condition || ad.condition === condition;
    const matchesPrice = (!minPrice || ad.price >= minPrice) && (!maxPrice || ad.price <= maxPrice);
    const matchesQueryCategory = !queryCategory || queryCategory === '' || ad.category === queryCategory;
    return matchesKeyword && matchesCategory && matchesLocation && matchesCondition && matchesPrice && matchesQueryCategory;
  });
}

function sortAds(ads) {
  const sortSelect = document.getElementById('sort-by');
  if (!sortSelect) return ads.sort((a, b) => b.postedAt - a.postedAt);
  if (sortSelect.value === 'low') {
    return ads.sort((a, b) => a.price - b.price);
  }
  if (sortSelect.value === 'high') {
    return ads.sort((a, b) => b.price - a.price);
  }
  return ads.sort((a, b) => b.postedAt - a.postedAt);
}

function renderListingAds(reset = false) {
  const container = document.getElementById('listing-grid');
  if (!container) return;
  const ads = sortAds(getFilteredAds());
  if (reset) listingPage = 1;
  const start = 0;
  const end = listingPage * listingPageSize;
  const visible = ads.slice(start, end);
  container.innerHTML = '';
  if (!visible.length) {
    container.innerHTML = '<p class="small-text">No ads found. Try updating your search.</p>';
  } else {
    visible.forEach((ad) => container.appendChild(buildCardElement(ad, { favorite: true })));
  }
  const loadMore = document.getElementById('load-more');
  if (loadMore) {
    loadMore.classList.toggle('hidden', visible.length >= ads.length);
  }
  const count = document.getElementById('listing-count');
  if (count) count.textContent = `${visible.length} of ${ads.length} ads`; 
}

function setupListingPage() {
  renderListingAds(true);
  document.querySelectorAll('#filter-keyword, #filter-category, #filter-location, #filter-condition, #filter-price-min, #filter-price-max').forEach((element) => {
    if (!element) return;
    element.addEventListener('input', () => renderListingAds(true));
    element.addEventListener('change', () => renderListingAds(true));
  });
  const reset = document.getElementById('filter-reset');
  if (reset) {
    reset.addEventListener('click', (event) => {
      event.preventDefault();
      document.getElementById('filter-keyword').value = '';
      document.getElementById('filter-category').value = '';
      document.getElementById('filter-location').value = '';
      document.getElementById('filter-condition').value = '';
      document.getElementById('filter-price-min').value = '';
      document.getElementById('filter-price-max').value = '';
      renderListingAds(true);
    });
  }
  const sortSelect = document.getElementById('sort-by');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const ads = getFilteredAds();
      if (sortSelect.value === 'low') {
        ads.sort((a, b) => a.price - b.price);
      } else if (sortSelect.value === 'high') {
        ads.sort((a, b) => b.price - a.price);
      } else {
        ads.sort((a, b) => b.postedAt - a.postedAt);
      }
      renderListingAds(true);
    });
  }
  const loadMore = document.getElementById('load-more');
  if (loadMore) {
    loadMore.addEventListener('click', () => {
      listingPage += 1;
      renderListingAds();
    });
  }
}

function renderProductPage() {
  const adId = fetchQueryValue('ad');
  const ad = getAds().find((entry) => entry.id === adId);
  if (!ad) {
    document.body.innerHTML = '<main class="container"><p class="small-text">Item not found.</p></main>';
    return;
  }
  const mainImage = document.getElementById('main-image');
  mainImage.style.backgroundImage = `url('${ad.images?.[0] || 'assets/images/placeholder.svg'}')`;
  document.getElementById('detail-title').textContent = ad.title;
  document.getElementById('detail-price').textContent = formatCurrency(ad.price);
  document.getElementById('detail-location').textContent = ad.location;
  document.getElementById('detail-condition').textContent = ad.condition;
  document.getElementById('detail-description').textContent = ad.description;
  const seller = getUsers().find((user) => user.id === ad.sellerId) || { name: 'Seller', email: 'support@sellify.ng', createdAt: Date.now() };
  document.getElementById('seller-name').textContent = seller.name;
  document.getElementById('seller-email').textContent = seller.email;
  document.getElementById('seller-since').textContent = `Member since ${new Date(seller.createdAt).toLocaleDateString()}`;

  const thumbnailRow = document.getElementById('thumbnail-row');
  thumbnailRow.innerHTML = '';
  ad.images.forEach((src) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = `<img src="${src}" alt="Thumbnail" />`;
    btn.addEventListener('click', () => {
      mainImage.style.backgroundImage = `url('${src}')`;
    });
    thumbnailRow.appendChild(btn);
  });

  document.getElementById('call-seller')?.addEventListener('click', () => {
    showToast('Calling seller...');
  });
  document.getElementById('chat-seller')?.addEventListener('click', () => {
    openChatModal(ad.id);
  });
  document.getElementById('close-chat')?.addEventListener('click', closeChatModal);
  document.getElementById('chat-form')?.addEventListener('submit', handleChatSubmit);
  renderRelatedAds(ad);
}

function renderRelatedAds(parentAd) {
  const container = document.getElementById('related-grid');
  if (!container) return;
  const related = getAds().filter((ad) => ad.category === parentAd.category && ad.id !== parentAd.id).slice(0, 4);
  container.innerHTML = '';
  if (!related.length) {
    container.innerHTML = '<p class="small-text">No related ads available.</p>';
    return;
  }
  related.forEach((ad) => container.appendChild(buildCardElement(ad, { favorite: true })));
}

function openChatModal(adId) {
  const session = getSession();
  if (!session) {
    showToast('Login to chat with the seller.', 'error');
    setTimeout(() => { window.location.href = 'login.html'; }, 500);
    return;
  }
  const modal = document.getElementById('chat-modal');
  const chatLog = document.getElementById('chat-log');
  if (!modal || !chatLog) return;
  modal.classList.remove('hidden');
  chatLog.innerHTML = '';
  const chats = getChats().filter((chat) => chat.adId === adId);
  chats.forEach((chat) => {
    const message = document.createElement('div');
    message.className = `chat-bubble ${chat.sender === 'seller' ? 'incoming' : ''}`;
    message.textContent = chat.message;
    chatLog.appendChild(message);
  });
}

function closeChatModal() {
  document.getElementById('chat-modal')?.classList.add('hidden');
}

function handleChatSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  if (!input || !input.value.trim()) return;
  const adId = fetchQueryValue('ad');
  const chats = getChats();
  chats.push({
    id: generateId('chat'),
    adId,
    sender: 'user',
    message: input.value.trim(),
    createdAt: Date.now(),
  });
  saveChats(chats);
  showToast('Message sent. Seller will reply soon.');
  input.value = '';
  setTimeout(() => {
    const autoReply = {
      id: generateId('chat'),
      adId,
      sender: 'seller',
      message: 'Thanks for reaching out! I will respond shortly.',
      createdAt: Date.now(),
    };
    const updatedChats = getChats();
    updatedChats.push(autoReply);
    saveChats(updatedChats);
    openChatModal(adId);
  }, 900);
}

function renderPostAdPage() {
  protectPage('login.html');
  const preview = document.getElementById('image-preview');
  const inputImage = document.getElementById('ad-image');
  inputImage?.addEventListener('input', () => {
    const value = inputImage.value.trim();
    preview.src = value || 'assets/images/placeholder.svg';
  });

  const form = document.getElementById('post-ad-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = document.getElementById('ad-title').value.trim();
    const description = document.getElementById('ad-description').value.trim();
    const price = parseNumber(document.getElementById('ad-price').value);
    const category = document.getElementById('ad-category').value;
    const location = document.getElementById('ad-location').value.trim();
    const condition = document.getElementById('ad-condition').value;
    const imageUrl = document.getElementById('ad-image').value.trim() || 'assets/images/placeholder.svg';
    if (!title || !description || !price || !location) {
      showToast('Please complete all required fields.', 'error');
      return;
    }
    const user = getCurrentUser();
    if (!user) {
      showToast('Login before posting your ad.', 'error');
      window.location.href = 'login.html';
      return;
    }
    const ads = getAds();
    const newAd = {
      id: generateId('ad'),
      title,
      description,
      price,
      category,
      location,
      condition,
      images: [imageUrl],
      postedAt: Date.now(),
      sellerId: user.id,
      featured: false,
    };
    ads.unshift(newAd);
    saveAds(ads);
    showToast('Your ad is live on Sellify.ng!');
    setTimeout(() => { window.location.href = 'listing.html'; }, 700);
  });
}

function renderDashboardPage() {
  protectPage('login.html');
  const user = getCurrentUser();
  if (!user) return;
  document.getElementById('profile-name').textContent = user.name;
  document.getElementById('profile-email').textContent = user.email;
  document.getElementById('profile-member-since').textContent = `Member since ${new Date(user.createdAt).toLocaleDateString()}`;
  const ads = getAds().filter((ad) => ad.sellerId === user.id).sort((a, b) => b.postedAt - a.postedAt);
  const container = document.getElementById('dashboard-grid');
  const message = document.getElementById('no-ads-message');
  if (container) container.innerHTML = '';
  if (!ads.length) {
    if (message) message.textContent = 'You have not posted any ads yet. Create your first listing!';
    return;
  }
  if (message) message.textContent = '';
  ads.forEach((ad) => {
    const card = buildCardElement(ad, { favorite: false });
    const actions = document.createElement('div');
    actions.className = 'button-row';
    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-outline';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => promptEditAd(ad.id));
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteAd(ad.id));
    actions.append(editBtn, deleteBtn);
    card.querySelector('.card-content')?.appendChild(actions);
    container.appendChild(card);
  });
}

function promptEditAd(adId) {
  const ads = getAds();
  const ad = ads.find((entry) => entry.id === adId);
  if (!ad) return;
  const updateTitle = window.prompt('Edit title', ad.title);
  if (updateTitle === null) return;
  const updatePrice = window.prompt('Edit price', String(ad.price));
  if (updatePrice === null) return;
  ad.title = updateTitle.trim() || ad.title;
  ad.price = parseNumber(updatePrice);
  saveAds(ads);
  showToast('Ad updated successfully.');
  renderDashboardPage();
}

function deleteAd(adId) {
  if (!window.confirm('Delete this ad permanently?')) return;
  const ads = getAds().filter((entry) => entry.id !== adId);
  saveAds(ads);
  showToast('Ad deleted.');
  renderDashboardPage();
}

function renderSavedAdsPage() {
  const savedIds = getFavorites();
  const ads = getAds().filter((ad) => savedIds.includes(ad.id));
  const container = document.getElementById('saved-grid');
  const emptyText = document.getElementById('empty-saved');
  if (!container) return;
  container.innerHTML = '';
  if (!ads.length) {
    if (emptyText) emptyText.textContent = 'You have no saved ads yet. Browse listings and save your favorites.';
    return;
  }
  if (emptyText) emptyText.textContent = '';
  ads.forEach((ad) => container.appendChild(buildCardElement(ad, { favorite: true })));
}

function toggleFavorite(adId) {
  const favorites = getFavorites();
  const index = favorites.indexOf(adId);
  if (index === -1) {
    favorites.push(adId);
    showToast('Saved to favorites.');
  } else {
    favorites.splice(index, 1);
    showToast('Removed from saved ads.');
  }
  saveFavorites(favorites);
}
