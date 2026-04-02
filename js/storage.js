const STORAGE_KEYS = {
  users: 'sellify_users',
  ads: 'sellify_ads',
  session: 'sellify_session',
  favorites: 'sellify_favorites',
  chats: 'sellify_chats',
};

function getLocalData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function setLocalData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUsers() {
  return getLocalData(STORAGE_KEYS.users, []);
}

function saveUsers(users) {
  setLocalData(STORAGE_KEYS.users, users);
}

function getAds() {
  return getLocalData(STORAGE_KEYS.ads, []);
}

function saveAds(ads) {
  setLocalData(STORAGE_KEYS.ads, ads);
}

function getSession() {
  return getLocalData(STORAGE_KEYS.session, null);
}

function saveSession(session) {
  setLocalData(STORAGE_KEYS.session, session);
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
}

function getFavorites() {
  return getLocalData(STORAGE_KEYS.favorites, []);
}

function saveFavorites(favorites) {
  setLocalData(STORAGE_KEYS.favorites, favorites);
}

function getChats() {
  return getLocalData(STORAGE_KEYS.chats, []);
}

function saveChats(chats) {
  setLocalData(STORAGE_KEYS.chats, chats);
}

function generateId(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 11)}_${Date.now()}`;
}

function copyToLocalStorage(key, value) {
  setLocalData(key, value);
}

function ensureDefaultData() {
  if (!getAds().length) {
    const sellerId = 'seller_system';
    const now = Date.now();
    const ads = [
      {
        id: generateId('ad'),
        title: 'Tokunbo Toyota Corolla 2018',
        price: 1850000,
        location: 'Lagos',
        category: 'Cars',
        condition: 'Used',
        description: 'Well-maintained Toyota Corolla with full service history, comfortable interior and low mileage.',
        images: ['assets/images/item-1.svg', 'assets/images/item-2.svg', 'assets/images/item-3.svg'],
        postedAt: now - 3600 * 1000 * 5,
        sellerId,
        featured: true,
      },
      {
        id: generateId('ad'),
        title: 'Samsung Galaxy S24 Ultra',
        price: 680000,
        location: 'Abuja',
        category: 'Phones',
        condition: 'New',
        description: 'Brand new Galaxy S24 Ultra with 512GB storage, fast charging and premium camera.',
        images: ['assets/images/item-4.svg', 'assets/images/item-5.svg'],
        postedAt: now - 3600 * 1000 * 10,
        sellerId,
        featured: true,
      },
      {
        id: generateId('ad'),
        title: 'Modern 2-bedroom apartment for rent',
        price: 420000,
        location: 'Abuja',
        category: 'Real Estate',
        condition: 'New',
        description: 'Comfortable apartment with balcony, gym access and quick move-in option.',
        images: ['assets/images/item-6.svg'],
        postedAt: now - 3600 * 1000 * 20,
        sellerId,
        featured: false,
      },
      {
        id: generateId('ad'),
        title: 'Graphic designer needed for remote contract',
        price: 95000,
        location: 'Nationwide',
        category: 'Jobs',
        condition: 'New',
        description: 'Remote freelance role for a creative designer. Must know Figma and Adobe suite.',
        images: ['assets/images/item-7.svg'],
        postedAt: now - 3600 * 1000 * 2,
        sellerId,
        featured: false,
      },
      {
        id: generateId('ad'),
        title: 'Quality leather sofa set',
        price: 145000,
        location: 'Port Harcourt',
        category: 'Home',
        condition: 'Used',
        description: 'Comfortable 3-seater leather sofa set with matching chairs. Great condition.',
        images: ['assets/images/item-8.svg'],
        postedAt: now - 3600 * 1000 * 12,
        sellerId,
        featured: false,
      },
    ];
    saveAds(ads);
  }
  if (!getUsers().length) {
    const users = [
      {
        id: 'seller_system',
        name: 'Sellify Team',
        email: 'support@sellify.ng',
        password: 'sellify123',
        createdAt: Date.now() - 3600 * 1000 * 24 * 3,
      },
    ];
    saveUsers(users);
  }
  if (!getFavorites().length) {
    saveFavorites([]);
  }
  if (!getChats().length) {
    saveChats([]);
  }
}

function getRelativeTime(timestamp) {
  const diff = Math.floor((Date.now() - timestamp) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
