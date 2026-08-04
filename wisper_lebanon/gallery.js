// ── Fetch Guides from Database ──
(async function () {
  const grid = document.getElementById('guidesGrid');
  if (!grid) return;

  grid.innerHTML = '<p class="loading-msg">Loading guides…</p>';

  try {
    const res = await fetch('backend/api/get_guides.php');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const guides = await res.json();

    if (!Array.isArray(guides) || guides.length === 0) {
      grid.innerHTML = '<p class="loading-msg">No guides available at the moment.</p>';
      return;
    }

    let html = '';
    guides.forEach(guide => {
      const stars = '★'.repeat(Math.round(guide.rating)) + '☆'.repeat(5 - Math.round(guide.rating));
      html += `
        <div class="guide-card reveal">
          <div class="guide-img-wrapper">
            <img src="${guide.image || ''}" alt="${guide.full_name}" class="guide-img"
                 onerror="this.parentElement.classList.add('no-image'); this.style.display='none';">
            <span class="guide-avatar-fallback">${guide.full_name.charAt(0)}</span>
          </div>
          <h3 class="guide-name">${guide.full_name}</h3>
          <div class="guide-specialization">${guide.specialization}</div>
          <div class="guide-rating">${stars}</div>
          <p class="guide-bio">${guide.bio || ''}</p>
          <div class="guide-meta">
            <span>🗓️ ${guide.experience_years} years exp</span>
            <span>🌐 ${guide.languages}</span>
          </div>
          <button class="btn-view-profile" data-guide-name="${guide.full_name}" data-guide-phone="+961 70 123 456">View More Info</button>
        </div>
      `;
    });

    grid.innerHTML = html;

    document.querySelectorAll('.btn-view-profile').forEach(btn => {
      btn.addEventListener('click', function() {
        const guideName = this.dataset.guideName;
        const phone = this.dataset.guidePhone || '+961 70 123 456';
        openGuideContactModal(guideName, phone);
      });
    });

    if (typeof observeElements === 'function') {
      observeElements('.reveal');
    }
  } catch (err) {
    console.error('Guides error:', err);
    grid.innerHTML = '<p class="loading-msg" style="color:red;">Failed to load guides.</p>';
  }
})();

// ─ـ نافذة التواصل ─ـ
function openGuideContactModal(guideName, phone) {
  const existing = document.getElementById('guideContactModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'guideContactModal';
  modal.className = 'guide-contact-overlay';
  modal.innerHTML = `
    <div class="guide-contact-card">
      <button class="guide-contact-close" id="closeGuideContact">&times;</button>
      <div class="guide-contact-icon">📞</div>
      <h3>Your Guide: ${guideName}</h3>
      <p>To connect with this guide, please call the number below:</p>
      <div class="guide-contact-number">${phone}</div>
      <p class="guide-contact-note">Or contact us via WhatsApp and we’ll arrange your trip with ${guideName} directly.</p>
      <button class="btn-whatsapp" onclick="window.open('https://wa.me/${phone.replace(/[^0-9]/g,'')}','_blank')">
        💬 Chat on WhatsApp
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#closeGuideContact').addEventListener('click', () => modal.remove());
  modal.addEventListener('click', function(e) {
    if (e.target === modal) modal.remove();
  });
}

// ─ـ التمرير السلس ─ـ
document.addEventListener('DOMContentLoaded', () => {
  const exploreBtn = document.querySelector('.btn-hero');
  if (exploreBtn) {
    exploreBtn.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
});

// ═══════════════════════════════════════
//  GALLERY CODE – بدون الصور المفقودة
// ═══════════════════════════════════════
const IMAGE_LIST = [
  "Afqa Waterfall", "alkhil", "alsky", "altalg", "Anjar Ruins",
  "baloa", "Batroun Old Souk",
  "Beaufort Castle", "Beirut Souks", "Beiteddine Palace", "Byblos Old Souk",
  "Ehden", "Horsh Ehden Nature Reserve", "Jeita Grotto",
  "Mohammad Al-Amin Mosque", "Naqoura Coast", "Our Lady of Lebanon (Harissa)",
  "Pigeon Rocks", "rhlijabl", "Sidon Sea Castle",
  "Tyre Beach", "vibe", "Zaitunay Bay", "alsd",
  "shish", "sfiha", "mfark", "wark", "kbamkliy", "brk",
  "karif", "alazir", "alnahr", "kamouaa"
];

const CATEGORIES = {
  "Afqa Waterfall": "nature",
  "alkhil": "adventure",
  "alsky": "adventure",
  "altalg": "adventure",
  "Anjar Ruins": "history",
  "baloa": "nature",
  "Batroun Old Souk": "nature",
  "Beaufort Castle": "nature",
  "Beirut Souks": "nature",
  "Beiteddine Palace": "history",
  "Byblos Old Souk": "history",
  "Ehden": "nature",
  "Horsh Ehden Nature Reserve": "nature",
  "Jeita Grotto": "nature",
  "Mohammad Al-Amin Mosque": "history",
  "Naqoura Coast": "nature",
  "Our Lady of Lebanon (Harissa)": "history",
  "Pigeon Rocks": "nature",
  "rhlijabl": "adventure",
  "Sidon Sea Castle": "history",
  "Tyre Beach": "nature",
  "vibe": "nature",
  "Zaitunay Bay": "nature",
  "alsd": "adventure",
  "shish": "food",
  "sfiha": "food",
  "mfark": "food",
  "wark": "food",
  "kbamkliy": "food",
  "brk": "food",
  "karif": "nature",
  "alazir": "nature",
  "alnahr": "nature",
  "kamouaa": "nature"
};

const galleryImages = IMAGE_LIST
  .filter(name => name && typeof name === 'string')
  .map(name => ({
    src: `images/${name}.jpg`,
    title: name.replace(/([A-Z])/g, ' $1').trim(),
    category: CATEGORIES[name] || "nature"
  }));

(function() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  let currentIndex = 0;
  let filteredImages = [...galleryImages];

  function renderGallery(images) {
    let html = '';
    images.forEach((img, idx) => {
      if (!img || !img.src) return;
      html += `
        <div class="gallery-item reveal" data-index="${idx}">
          <img src="${img.src}" alt="${img.title}" loading="lazy"
               onerror="this.parentElement.classList.add('no-image'); this.style.display='none';">
          <div class="img-placeholder">${img.title}</div>
          <div class="item-overlay">
            <h3 class="item-title">${img.title}</h3>
          </div>
        </div>
      `;
    });
    grid.innerHTML = html;

    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', function() {
        const idx = parseInt(this.dataset.index);
        const image = images[idx];
        if (image) openLightbox(image, idx);
      });
    });

    if (typeof observeElements === 'function') {
      observeElements('.reveal');
    }
  }

  function openLightbox(image, idx) {
    currentIndex = idx;
    filteredImages = getCurrentFilteredImages();
    lightboxImg.src = image.src;
    lightboxTitle.textContent = image.title;
    lightboxDesc.textContent = `Discover the beauty of ${image.title}.`;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function getCurrentFilteredImages() {
    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    return activeFilter === 'all' ? galleryImages : galleryImages.filter(img => img.category === activeFilter);
  }

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.getElementById('lightboxPrev').addEventListener('click', () => {
    const images = getCurrentFilteredImages();
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    const img = images[currentIndex];
    lightboxImg.src = img.src;
    lightboxTitle.textContent = img.title;
    lightboxDesc.textContent = `Discover the beauty of ${img.title}.`;
  });

  document.getElementById('lightboxNext').addEventListener('click', () => {
    const images = getCurrentFilteredImages();
    currentIndex = (currentIndex + 1) % images.length;
    const img = images[currentIndex];
    lightboxImg.src = img.src;
    lightboxTitle.textContent = img.title;
    lightboxDesc.textContent = `Discover the beauty of ${img.title}.`;
  });

  document.addEventListener('keydown', function(e) {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') document.getElementById('lightboxPrev').click();
    if (e.key === 'ArrowRight') document.getElementById('lightboxNext').click();
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const filter = this.dataset.filter;
      filteredImages = filter === 'all' ? galleryImages : galleryImages.filter(img => img.category === filter);
      renderGallery(filteredImages);
    });
  });

  filteredImages = [...galleryImages];
  renderGallery(filteredImages);
})();