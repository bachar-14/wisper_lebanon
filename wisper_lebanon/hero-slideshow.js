/**
 * Premium Hero Slideshow
 * - بدء تلقائي بالكامل
 * - تزامن مثالي بين شريط التقدم وانتقالات الصور
 * - مؤقت واحد setInterval للتحكم بكل شيء
 */
(function() {
  'use strict';

  const SLIDE_DURATION = 6500;   // 6.5 ثوان
  const TIMER_STEP     = 40;     // تحديث كل 40 مللي

  // قائمة الصور – عدّلها حسب ملفاتك
  const IMAGES = [
    
    'images/Jeita Grotto.jpg',
    'images/Cedars of God.jpg',
    'images/Pigeon Rocks.jpg',
    'images/Tyre Beach.jpg',
    'images/Afqa Waterfall.jpg',
    
    'images/Byblos Old Souk.jpg'
  ];

  let slideshowEl, thumbPanel, progressFill;
  let slides = [], thumbs = [];
  let currentIndex = 0;
  let timer = null;
  let elapsed = 0;

  document.addEventListener('DOMContentLoaded', setupHero);

  function setupHero() {
    slideshowEl = document.getElementById('heroSlideshow');
    thumbPanel   = document.getElementById('thumbnailsPanel');
    progressFill = document.getElementById('progressFill');

    if (!slideshowEl || !thumbPanel || !progressFill) return;

    // إخفاء مؤقت لمنع الوميض
    slideshowEl.style.visibility = 'hidden';

    // تحميل جميع الصور مسبقاً
    const preloads = IMAGES.map(src => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => reject(src);
      img.src = src;
    }));

    Promise.all(preloads)
      .then(() => {
        buildInterface();
        slideshowEl.style.visibility = 'visible';
        startAutoPlay();       // بدء تلقائي مباشرة
      })
      .catch(() => {
        buildInterface();
        slideshowEl.style.visibility = 'visible';
        startAutoPlay();
      });
  }

  function buildInterface() {
    IMAGES.forEach((src, idx) => {
      // شريحة الصورة
      const slideDiv = document.createElement('div');
      slideDiv.className = 'hero-slide';
      if (idx === 0) slideDiv.classList.add('active');
      slideDiv.dataset.index = idx;

      const imgEl = document.createElement('img');
      imgEl.src = src;
      imgEl.alt = '';
      imgEl.loading = 'eager';
      slideDiv.appendChild(imgEl);
      slideshowEl.appendChild(slideDiv);
      slides.push(slideDiv);

      // معاينة مصغرة
      const thumbDiv = document.createElement('div');
      thumbDiv.className = 'hero-thumb';
      if (idx === 0) thumbDiv.classList.add('active');
      thumbDiv.dataset.index = idx;
      thumbDiv.addEventListener('click', () => goToSlide(idx));

      const thumbImg = document.createElement('img');
      thumbImg.src = src;
      thumbImg.alt = '';
      thumbImg.loading = 'lazy';
      thumbDiv.appendChild(thumbImg);
      thumbPanel.appendChild(thumbDiv);
      thumbs.push(thumbDiv);
    });
  }

  function goToSlide(index) {
    if (index === currentIndex || !slides.length) return;

    // إزالة القديم
    slides[currentIndex].classList.remove('active');
    thumbs[currentIndex].classList.remove('active');

    // تعيين الجديد
    currentIndex = index;
    slides[currentIndex].classList.add('active');
    thumbs[currentIndex].classList.add('active');

    // إعادة ضبط التقدم عند أي تغيير (سواء تلقائي أو يدوي)
    elapsed = 0;
  }

  function startAutoPlay() {
    clearInterval(timer);
    elapsed = 0;
    timer = setInterval(() => {
      elapsed += TIMER_STEP / SLIDE_DURATION * 100; // نسبة مئوية
      if (elapsed >= 100) {
        // انتقل للصورة التالية
        const next = (currentIndex + 1) % slides.length;
        goToSlide(next);
      }
      // تحديث شريط التقدم من 1 (كامل) إلى 0
      const progress = 1 - Math.min(elapsed / 100, 1);
      progressFill.style.transform = `scaleX(${progress})`;
    }, TIMER_STEP);
  }

  // دالة عامة (إن احتجت استدعاءها من الخارج)
  window.goToSlide = function(index) {
    clearInterval(timer);
    goToSlide(index);
    startAutoPlay(); // إعادة التشغيل التلقائي بعد التبديل اليدوي
  };

  // إيقاف مؤقت عند التحويم (اختياري)
  if (slideshowEl) {
    slideshowEl.addEventListener('mouseenter', () => clearInterval(timer));
    slideshowEl.addEventListener('mouseleave', startAutoPlay);
  }
})();
// ──────────────── LEBANON STORIES WALL ────────────────
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('storiesContainer');
  if (!container) return;

  // خريطة لربط عنوان الرحلة بصورة خلفية (يمكنك تعديلها)
  const tripImages = {
    'Bekaa Wine & Ruins':          'images/Jeita Grotto.jpg',
    'Cedar Mountain Escape':       'images/Cedars of God.jpg',
    'Coastal Heritage Tour':       'images/Byblos Old Souk.jpg',
    'Beirut & Grotto Day':         'images/Jeita Grotto.jpg',
    'South Lebanon & Tyre':        'images/Ehden.jpg',
    // أضف المزيد حسب الحاجة
  };
  const defaultImage = 'images/Qadisha Valley.jpg'; // صورة افتراضية

  fetch('backend/api/get-reviews.php')
    .then(res => res.json())
    .then(data => {
      if (!Array.isArray(data) || data.length === 0) {
        container.innerHTML = `
          <div class="stories-empty">
            <div class="empty-icon">📖</div>
            <h3>No stories yet</h3>
            <p>Be the first to share your Lebanon memory with us.</p>
          </div>`;
        return;
      }

      const reviews = data.slice(0, 3); // عدد مناسب للتصميم
      let html = '<div class="stories-grid" id="storiesGrid">';

      reviews.forEach((review, index) => {
        const image = tripImages[review.trip_title] || defaultImage;
        const isFeatured = index === 0 ? ' featured' : '';
        const staggerClass = `stagger-${(index % 5) + 1}`;

        html += `
          <div class="story-card reveal${staggerClass}${isFeatured}"
               style="background-image: url('${image}');"
               data-tilt
               data-tilt-max="5"
               data-tilt-speed="400">
            <div class="story-content">
              <h4 class="story-name">${escapeHtml(review.user_name)}</h4>
              <div class="story-trip">${escapeHtml(review.trip_title)}</div>
              <div class="story-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</div>
              <p class="story-text">“${escapeHtml(review.comment)}”</p>
            </div>
          </div>`;
      });

      html += '</div>';
      // أزرار التنقل للجوال فقط
      html += `
        <div class="stories-nav">
          <button class="btn-outline" id="prevStory">Previous</button>
          <button class="btn-outline" id="nextStory">Next</button>
        </div>`;

      container.innerHTML = html;

      // تفعيل تأثير الـ reveal للمراقب
      if (typeof observeElements === 'function') {
        observeElements('.reveal');
      }

      initStoriesSlider();
    })
    .catch(err => {
      container.innerHTML = '<p class="stories-loader">Unable to load stories at the moment.</p>';
      console.error('Stories fetch error:', err);
    });

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initStoriesSlider() {
    const grid = document.getElementById('storiesGrid');
    if (!grid || window.innerWidth > 768) return; // فقط للجوال

    const prevBtn = document.getElementById('prevStory');
    const nextBtn = document.getElementById('nextStory');

    const scrollAmount = () => grid.clientWidth;

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        grid.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        grid.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
      });
    }
  }
});