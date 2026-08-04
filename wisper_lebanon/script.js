// script.js – Wisper Lebanon (FULL AUTH + ERROR HANDLING + ALL FEATURES)

let currentUser = null;
let currentPayment = 'cash';
let currentStep = 1;
let allTrips = [];

const API_BASE = 'backend/api/';

// ── Toast Notification System ──
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">
      ${type === 'error' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️'}
    </span>
    <span class="toast-message">${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

async function apiFetch(url, options = {}) {
  const res = await fetch(API_BASE + url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

// --------------- AUTH (مع معالجة أخطاء راقية) ---------------
function clearFormErrors() {
  document.querySelectorAll('.form-error').forEach(el => {
    el.classList.remove('show');
    el.textContent = '';
  });
  document.querySelectorAll('.auth-input input').forEach(input => {
    input.classList.remove('invalid', 'valid', 'shake');
  });
}

function showError(elementId, message, relatedInputId = null) {
  const errorDiv = document.getElementById(elementId);
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
  }
  if (relatedInputId) {
    const input = document.getElementById(relatedInputId);
    if (input) {
      input.classList.add('invalid', 'shake');
      input.addEventListener('input', () => {
        input.classList.remove('invalid', 'shake');
      }, { once: true });
    }
  }
}

async function checkSession() {
  try {
    const data = await apiFetch('session.php');
    if (data.loggedIn) {
      currentUser = data.user.name;
      updateNavForLogin(data.user.name);
      const notice = document.getElementById('tripsLoginNotice');
      if (notice) notice.style.display = 'none';
    } else {
      // Ensure guides link is hidden when not logged in
      const guidesLink = document.getElementById('guidesNavLink');
      if (guidesLink) guidesLink.style.display = 'none';
    }
  } catch (e) {}
}

function openAuth(mode) {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  clearFormErrors();
  switchAuth(mode);
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

function switchAuth(mode) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginTab = document.getElementById('tabLogin');
  const signupTab = document.getElementById('tabSignup');

  clearFormErrors();

  if (loginForm && registerForm) {
    [loginForm, registerForm].forEach(form => form.style.transition = 'opacity 0.25s ease');
    if (mode === 'login') {
      loginForm.classList.add('active');
      registerForm.classList.remove('active');
      if (loginTab) loginTab.classList.add('active');
      if (signupTab) signupTab.classList.remove('active');
    } else {
      registerForm.classList.add('active');
      loginForm.classList.remove('active');
      if (signupTab) signupTab.classList.add('active');
      if (loginTab) loginTab.classList.remove('active');
    }
  }
}

async function handleLogin(e) {
  e.preventDefault();
  clearFormErrors();

  const emailInput = document.getElementById('loginEmail');
  const passInput = document.getElementById('loginPass');
  const email = emailInput.value.trim();
  const pass = passInput.value;

  if (!email) {
    showError('loginError', 'Please enter your email address', 'loginEmail');
    return;
  }
  if (!pass) {
    showError('loginError', 'Please enter your password', 'loginPass');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showError('loginError', 'Please enter a valid email address', 'loginEmail');
    return;
  }

  try {
    const data = await apiFetch('login.php', {
      method: 'POST',
      body: JSON.stringify({ email, password: pass })
    });
    currentUser = data.user.name;
    updateNavForLogin(data.user.name);
    closeAuthModal();
    clearFormErrors();
    showToast('Login successful! Welcome back.', 'success');
  } catch (error) {
    showError('loginError', error.message);
    const submitBtn = document.querySelector('#loginForm .auth-btn');
    if (submitBtn) {
      submitBtn.classList.add('shake');
      setTimeout(() => submitBtn.classList.remove('shake'), 400);
    }
  }
}

async function handleRegister(e) {
  e.preventDefault();
  clearFormErrors();

  const nameInput = document.getElementById('regName');
  const emailInput = document.getElementById('regEmail');
  const phoneInput = document.getElementById('regPhone');
  const passInput = document.getElementById('regPass');

  const full_name = nameInput ? nameInput.value.trim() : '';
  const email = emailInput.value.trim();
  const phone = phoneInput ? phoneInput.value.trim() : '';
  const password = passInput.value;

  if (!full_name) {
    showError('registerError', 'Please enter your full name', 'regName');
    return;
  }
  if (!email) {
    showError('registerError', 'Please enter your email address', 'regEmail');
    return;
  }
  if (!password) {
    showError('registerError', 'Please enter a password', 'regPass');
    return;
  }
  if (password.length < 8) {
    showError('registerError', 'Password must be at least 8 characters', 'regPass');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showError('registerError', 'Please enter a valid email address', 'regEmail');
    return;
  }

  try {
    const data = await apiFetch('register.php', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, phone, password })
    });
    currentUser = data.user.name;
    updateNavForLogin(data.user.name);
    closeAuthModal();
    clearFormErrors();
    showToast('Account created successfully! Welcome to Wisper.', 'success');
  } catch (error) {
    showError('registerError', error.message);
    const submitBtn = document.querySelector('#registerForm .auth-btn');
    if (submitBtn) {
      submitBtn.classList.add('shake');
      setTimeout(() => submitBtn.classList.remove('shake'), 400);
    }
  }
}

async function logout() {
  await apiFetch('logout.php');
  currentUser = null;
  updateNavForLogout();
  showToast('You have been logged out successfully.', 'info');
}

function updateNavForLogin(name) {
  document.getElementById('navBrand').textContent = 'Welcome, ' + name;
  document.getElementById('loginBtn').style.display = 'none';
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.style.display = 'flex';

  // Show Guides link
  const guidesLink = document.getElementById('guidesNavLink');
  if (guidesLink) guidesLink.style.display = 'inline-block';
}

function updateNavForLogout() {
  document.getElementById('navBrand').textContent = 'Wisper Lebanon';
  document.getElementById('loginBtn').style.display = 'flex';
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.style.display = 'none';

  // Hide Guides link
  const guidesLink = document.getElementById('guidesNavLink');
  if (guidesLink) guidesLink.style.display = 'none';
}

// --------------- PLACES MODAL (real images) ---------------
const placeData = {
  jeita: {
    name: 'Jeita Grotto',
    region: 'Mount Lebanon',
    img: 'images/Jeita Grotto.jpg',
    desc: 'Jeita Grotto is a compound of two separate but interconnected karstic limestone caves spanning an overall length of nearly 9 kilometres. The caves, located 18km north of Beirut, are filled with stalactites and stalagmites of extraordinary formations.',
    meta: [
      {icon:'map',label:'Area',val:'9 km caves'},
      {icon:'ticket',label:'Entry Cost',val:'$15 per person'},
      {icon:'phone',label:'Contact',val:'+961 9 220 840'},
      {icon:'clock',label:'Open',val:'9AM – 5PM'}
    ]
  },
  baalbek: {
    name: 'Baalbek Temples',
    region: 'Bekaa Valley',
    img: 'images/Baalbek Temples.jpg',
    desc: 'The ancient city of Baalbek, with its colossal structures, is one of the finest examples of Imperial Roman architecture at its peak. The Temple of Jupiter is the largest Roman temple ever built — its six remaining columns stand 22 metres tall.',
    meta: [
      {icon:'map',label:'Area',val:'UNESCO World Heritage'},
      {icon:'ticket',label:'Entry Cost',val:'$10 per person'},
      {icon:'phone',label:'Contact',val:'+961 8 370 528'},
      {icon:'clock',label:'Open',val:'8AM – Sunset'}
    ]
  },
  cedars: {
    name: 'Cedars of God',
    region: 'North Lebanon',
    img: 'images/Cedars of God.jpg',
    desc: 'The Cedars of God is a small forest of cedar trees in northern Lebanon — one of the last remnants of the extensive cedar forests that once covered Mount Lebanon. Some trees are over 3,000 years old, mentioned in the Epic of Gilgamesh and the Bible.',
    meta: [
      {icon:'map',label:'Area',val:'102 hectares'},
      {icon:'ticket',label:'Entry Cost',val:'Free'},
      {icon:'phone',label:'Contact',val:'+961 6 671 000'},
      {icon:'clock',label:'Open',val:'All day'}
    ]
  },
  pigeon: {
    name: 'Pigeon Rocks',
    region: 'Beirut',
    img: 'images/Pigeon Rocks.jpg',
    desc: "Pigeons' Rock (Raouché) are two massive rock formations that rise dramatically off Beirut's western shoreline. They are among Beirut's most iconic and beloved landmarks, viewable from the Raouché promenade and stunning at sunset.",
    meta: [
      {icon:'map',label:'Area',val:'Raouché, Beirut'},
      {icon:'ticket',label:'Entry Cost',val:'Free'},
      {icon:'phone',label:'Contact',val:'+961 1 959 000'},
      {icon:'clock',label:'Open',val:'All day'}
    ]
  },
  afqa: {
    name: 'Afqa Waterfall',
    region: 'Byblos',
    img: 'images/Afqa Waterfall.jpg',
    desc: 'The Afqa waterfall emerges from a cave high in the mountains of Byblos district. According to ancient mythology, it is the source of the Adonis River and the birthplace of the myth of Adonis and Aphrodite. The cave and surrounding nature are breathtaking year-round.',
    meta: [
      {icon:'map',label:'Area',val:'1,300m altitude'},
      {icon:'ticket',label:'Entry Cost',val:'Free'},
      {icon:'phone',label:'Contact',val:'+961 9 540 000'},
      {icon:'clock',label:'Open',val:'Sunrise – Sunset'}
    ]
  },
  tyre: {
    name: 'Tyre Beach',
    region: 'South Lebanon',
    img: 'images/Tyre Beach.jpg',
    desc: 'Tyre (Sour) is home to one of the most remarkable beaches in the Mediterranean — white sand stretching alongside Roman ruins, colonnaded streets, and a UNESCO World Heritage hippodrome. Swimming here feels like swimming through history.',
    meta: [
      {icon:'map',label:'Area',val:'UNESCO World Heritage'},
      {icon:'ticket',label:'Entry Cost',val:'$5 for ruins'},
      {icon:'phone',label:'Contact',val:'+961 7 740 000'},
      {icon:'clock',label:'Open',val:'8AM – 7PM'}
    ]
  }
};

function openModal(id) {
  const d = placeData[id];
  if (!d) return;
  document.getElementById('modalName').textContent = d.name;
  document.getElementById('modalRegion').textContent = d.region;
  document.getElementById('modalDesc').textContent = d.desc;
  document.getElementById('modalImg').src = d.img;
  const metaEl = document.getElementById('modalMeta');
  metaEl.innerHTML = d.meta.map(m => `
    <div class="modal-meta-item">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--cedar)" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      <div>
        <div style="font-size:0.7rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em">${m.label}</div>
        <strong style="font-size:0.875rem">${m.val}</strong>
      </div>
    </div>
  `).join('');
  document.getElementById('placeModal').classList.add('active');
}
function closeModal(e) {
  if (e.target.id === 'placeModal') document.getElementById('placeModal').classList.remove('active');
}

// --------------- DYNAMIC TRIPS ---------------
function observeElements(selector) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(selector).forEach(el => observer.observe(el));
}

async function fetchTrips() {
  try {
    allTrips = await apiFetch('trips.php');
    renderTripCards(allTrips);
    observeElements('.reveal, .reveal-left, .reveal-right');
  } catch (e) {
    console.error('Failed to load trips:', e);
    showToast('Could not load trips. Please try again later.', 'error');
  }
}

function renderTripCards(trips) {
  const container = document.getElementById('tripsGrid');
  if (!container) return;
  container.innerHTML = '';
  if (!trips || trips.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:var(--muted);">No trips available at the moment.</p>';
    return;
  }
  trips.forEach((trip, index) => {
    const date = new Date(trip.trip_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const card = document.createElement('div');
    card.className = `trip-card reveal stagger-${(index % 4) + 1}`;
    card.innerHTML = `
      <div class="trip-image">
        <img src="${trip.image_url || 'images/default.jpg'}" alt="${trip.title}" loading="lazy">
      </div>
      <div class="trip-content">
        <div class="trip-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${trip.title.split(' ').slice(0,3).join(' ')}
        </div>
        <h3>${trip.title}</h3>
        <p class="trip-dests">${trip.destinations}</p>
        <div class="trip-meta">
          <div class="trip-meta-item"><div class="trip-meta-icon"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></div><div><span>Date</span><strong>${date}</strong></div></div>
          <div class="trip-meta-item"><div class="trip-meta-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div><div><span>Departs</span><strong>${trip.departure_time}</strong></div></div>
          <div class="trip-meta-item"><div class="trip-meta-icon"><svg viewBox="0 0 24 24"><path d="M3 17l2-2m0 0l7-7 7 7M5 15v6"/></svg></div><div><span>Returns</span><strong>${trip.return_time}</strong></div></div>
          <div class="trip-meta-item"><div class="trip-meta-icon"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg></div><div><span>Price</span><strong>$${trip.price}</strong></div></div>
        </div>
        <div class="trip-footer">
          <div class="trip-contact">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.9 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9a16 16 0 0 0 6.29 6.29l1.09-1.09a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            ${trip.contact_phone || ''}
          </div>
          <button class="btn-book" onclick="openBooking(${trip.id})">Book Now <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg></button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// --------------- BOOKING ---------------
function openBooking(tripId) {
  if (!currentUser) {
    showToast('Please log in to book a trip.', 'error');
    openAuth('login');
    return;
  }
  document.getElementById('bookingModal').dataset.tripId = tripId;
  const trip = allTrips.find(t => t.id == tripId);
  if (trip) {
    document.getElementById('bookingTripName').textContent = trip.title;
    document.getElementById('confirmedTrip').textContent = trip.title;
  }
  goToStep(1);
  document.getElementById('bookingModal').classList.add('active');
}
function closeBookingModal(e) { if (e.target.id === 'bookingModal') document.getElementById('bookingModal').classList.remove('active'); }
function goToStep(n) {
  for (let i=1;i<=3;i++) {
    document.getElementById('stepPanel'+i).classList.toggle('active', i===n);
    document.getElementById('bstep'+i).classList.toggle('active', i===n);
  }
  currentStep=n;
}
function selectPayment(el, method) {
  document.querySelectorAll('.payment-method').forEach(m=>m.classList.remove('selected'));
  el.classList.add('selected');
  currentPayment=method;
}
async function submitBooking() {
  const tripId = document.getElementById('bookingModal').dataset.tripId;
  const full_name = document.getElementById('bkName').value;
  const phone = document.getElementById('bkPhone').value;
  const emergency_phone = document.getElementById('bkEmerg').value;
  const number_of_people = document.getElementById('bkPeople').value;
  const pickup = document.getElementById('bkPickup').value;
  if (!full_name || !phone || !number_of_people || !pickup) {
    showToast('Please fill all required fields.', 'error');
    return;
  }
  try {
    const data = await apiFetch('bookings.php',{ method:'POST', body: JSON.stringify({ trip_id: tripId, full_name, phone, emergency_phone, number_of_people, pickup_location: pickup, payment_method: currentPayment }) });
    document.getElementById('bookingId').textContent = data.booking_id;
    goToStep(3);
    showToast('Booking confirmed! Check your email for details.', 'success');
  } catch(e) {
    showToast('Booking failed. Please try again.', 'error');
  }
}

async function handleContact(e) {
  e.preventDefault();
  const name = document.getElementById('contact_name').value;
  const subject = document.getElementById('contact_subject').value;
  const message = document.getElementById('contact_msg').value;
  try {
    await apiFetch('contact.php',{ method:'POST', body: JSON.stringify({ full_name: name, subject, message }) });
    document.getElementById('contactSuccess').style.display='block';
    e.target.reset();
    setTimeout(()=>document.getElementById('contactSuccess').style.display='none',5000);
    showToast('Message sent! We\'ll be in touch within 24 hours.', 'success');
  } catch(err) {
    showToast('Failed to send message. Please try again.', 'error');
  }
}

function toggleMenu() { document.getElementById('navLinks').classList.toggle('open'); }
function setActiveNav() {
  const links = document.querySelectorAll('.nav-links a:not(.btn-nav)');
  const path = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link=>{
    const href=link.getAttribute('href');
    if(href===path||(path===''&&href==='index.html')||(path==='index.html'&&href==='index.html')) link.classList.add('active');
    else link.classList.remove('active');
  });
}

function initScrollReveal() {
  observeElements('.reveal, .reveal-left, .reveal-right');
}

// ═══════════════════════════════════════
//  GLOBAL AUTH MODAL SETUP (ALL PAGES)
// ═══════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  initScrollReveal();
  if (document.getElementById('tripsGrid')) fetchTrips();
  checkSession();

  const loginBtn = document.getElementById('loginBtn');
  const authModal = document.getElementById('authModal');
  const authCloseBtn = document.getElementById('authCloseBtn');
  const tabLogin = document.getElementById('tabLogin');
  const tabSignup = document.getElementById('tabSignup');
  const logoutBtn = document.getElementById('logoutBtn');

  if (loginBtn && authModal) {
    loginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openAuth('login');
    });

    if (authCloseBtn) {
      authCloseBtn.addEventListener('click', closeAuthModal);
    }

    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) closeAuthModal();
    });

    if (tabLogin) tabLogin.addEventListener('click', () => switchAuth('login'));
    if (tabSignup) tabSignup.addEventListener('click', () => switchAuth('register'));
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
});