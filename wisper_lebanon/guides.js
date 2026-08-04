// ── Fetch Guides from Database & Render Horizontal Cards ──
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
          <img src="${guide.image || 'images/default-guide.jpg'}" alt="${guide.full_name}" class="guide-img" onerror="this.src='images/default-guide.jpg'">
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

    // ربط زر "View More Info" بكل بطاقة
    document.querySelectorAll('.btn-view-profile').forEach(btn => {
      btn.addEventListener('click', function() {
        const guideName = this.dataset.guideName;
        const phone = this.dataset.guidePhone || '+961 70 123 456';
        openGuideContactModal(guideName, phone);
      });
    });

    // تشغيل تأثيرات الظهور (reveal) إذا كانت الدالة العالمية موجودة
    if (typeof observeElements === 'function') {
      observeElements('.reveal');
    }
  } catch (err) {
    console.error('Guides error:', err);
    grid.innerHTML = '<p class="loading-msg" style="color:red;">Failed to load guides.</p>';
  }
})();

// ─ـ نافذة التواصل مع المرشد ─ـ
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
// ── Cinematic Dual Video Sound Control ──
(function() {
  function setupDualSound(btnId, videoId) {
    const btn = document.getElementById(btnId);
    const video = document.getElementById(videoId);
    if (!btn || !video) return;

    const unmutedIcon = btn.querySelector('.sound-icon-unmuted');
    const mutedIcon = btn.querySelector('.sound-icon-muted');

    // بدء التشغيل بصمت
    video.muted = true;
    video.play().catch(() => {});

    btn.addEventListener('click', () => {
      video.muted = !video.muted;
      if (video.muted) {
        unmutedIcon.style.display = 'block';
        mutedIcon.style.display = 'none';
      } else {
        unmutedIcon.style.display = 'none';
        mutedIcon.style.display = 'block';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupDualSound('leftSoundBtn', 'leftVideo');
    setupDualSound('rightSoundBtn', 'rightVideo');
  });
})();