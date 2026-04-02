function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const users = getUsers();
  return users.find((user) => user.id === session.userId) || null;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function loginUser(email, password) {
  const users = getUsers();
  const user = users.find((entry) => entry.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    showToast('No account found with that email.', 'error');
    return false;
  }
  if (user.password !== password) {
    showToast('Incorrect password. Try again.', 'error');
    return false;
  }
  saveSession({ userId: user.id, loggedAt: Date.now() });
  showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
  return true;
}

function signupUser(name, email, password) {
  if (!validateEmail(email)) {
    showToast('Enter a valid email address.', 'error');
    return false;
  }
  const users = getUsers();
  if (users.some((entry) => entry.email.toLowerCase() === email.toLowerCase())) {
    showToast('Email already exists. Use another email.', 'error');
    return false;
  }
  const user = {
    id: generateId('user'),
    name,
    email,
    password,
    createdAt: Date.now(),
  };
  users.push(user);
  saveUsers(users);
  saveSession({ userId: user.id, loggedAt: Date.now() });
  showToast(`Welcome to Sellify, ${name.split(' ')[0]}!`);
  return true;
}

function handleSignupPage() {
  const form = document.getElementById('signup-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    if (!name || !email || !password) {
      showToast('Fill in every field.', 'error');
      return;
    }
    if (signupUser(name, email, password)) {
      window.location.href = 'dashboard.html';
    }
  });
}

function handleLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    if (!email || !password) {
      showToast('Enter your email and password.', 'error');
      return;
    }
    if (loginUser(email, password)) {
      window.location.href = 'dashboard.html';
    }
  });
}

function logoutUser() {
  clearSession();
  showToast('You have been logged out.');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 800);
}

function setupLogoutButton() {
  const logoutButton = document.getElementById('logout-button');
  if (!logoutButton) return;
  logoutButton.addEventListener('click', (event) => {
    event.preventDefault();
    logoutUser();
  });
}

function renderAccountLinks() {
  const session = getSession();
  if (!session) return;
  document.querySelectorAll('.nav-actions').forEach((container) => {
    const loggedIn = document.createElement('a');
    loggedIn.href = 'dashboard.html';
    loggedIn.className = 'btn btn-outline';
    loggedIn.textContent = 'Dashboard';
    const logout = document.createElement('button');
    logout.type = 'button';
    logout.className = 'btn btn-muted';
    logout.textContent = 'Logout';
    logout.addEventListener('click', (event) => {
      event.preventDefault();
      logoutUser();
    });
    const loginLink = container.querySelector('a[href="login.html"]');
    const signupLink = container.querySelector('a[href="signup.html"]');
    if (loginLink) loginLink.remove();
    if (signupLink) signupLink.remove();
    if (!container.querySelector('a[href="dashboard.html"]')) {
      container.insertAdjacentElement('afterbegin', logout);
      container.insertAdjacentElement('afterbegin', loggedIn);
    }
  });
}
