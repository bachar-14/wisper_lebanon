// About.js – Scroll reveal animation
(function() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  });
})();
// Hero Slider – Lebanon Moods
(function() {
  const slider = document.getElementById('hero-slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.hero-slide');
  const dots = slider.querySelectorAll('.dot');
  let current = 0;
  const totalSlides = slides.length;
  const intervalTime = 4000; // 6 ثوان
  let slideInterval;

  function goToSlide(index) {
    if (index === current) return;
    // إزالة النشط من القديم
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    // تنشيط الجديد
    slides[index].classList.add('active');
    dots[index].classList.add('active');
    current = index;
  }

  function nextSlide() {
    const next = (current + 1) % totalSlides;
    goToSlide(next);
  }

  // تفعيل التنقل التلقائي
  function startAuto() {
    slideInterval = setInterval(nextSlide, intervalTime);
  }

  function stopAuto() {
    clearInterval(slideInterval);
  }

  // النقر على النقاط
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.getAttribute('data-index'));
      stopAuto();
      goToSlide(index);
      startAuto();
    });
  });

  // بدء التشغيل
  startAuto();

  // إيقاف مؤقت عند تحويم الفأرة (اختياري)
  slider.addEventListener('mouseenter', stopAuto);
  slider.addEventListener('mouseleave', startAuto);
})();
// Layers Parallax & Reveal
(function() {
  const layers = document.querySelectorAll('.layer');
  if (!layers.length) return;

  // كشف المحتوى عند التمرير
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const content = entry.target.querySelector('.layer-content');
      if (entry.isIntersecting && content) {
        content.classList.add('revealed');
      } else if (content) {
        // يمكن إخفاؤه مجدداً إذا أردت تأثير متكرر
        // content.classList.remove('revealed');
      }
    });
  }, { threshold: 0.4 });

  layers.forEach(layer => observer.observe(layer));

  // تأثير بارالاكس عند التمرير – حركة طفيفة للخلفية
  window.addEventListener('scroll', () => {
    layers.forEach(layer => {
      const bg = layer.querySelector('.layer-bg');
      if (!bg) return;
      const rect = layer.getBoundingClientRect();
      // نحسب النسبة من منتصف الشاشة
      const centerOffset = (rect.top + rect.height/2 - window.innerHeight/2) / window.innerHeight;
      // تحريك طفيف للخلفية (scale 1.1 + shift)
      const moveY = centerOffset * 15; // 15px max
      bg.style.transform = `scale(1.1) translateY(${moveY}px)`;
    });
  });
})();
// Experiences Carousel – manual navigation
(function() {
  document.addEventListener('DOMContentLoaded', function () {
    const carousel = document.getElementById('expCarousel');
    if (!carousel) return;

    const prevBtn = document.getElementById('expPrev');
    const nextBtn = document.getElementById('expNext');

    const scrollAmount = () => {
      const card = carousel.querySelector('.exp-card');
      // card width + gap (1.8rem ≈ 28.8px, but we use card.offsetWidth + gap)
      return card ? card.offsetWidth + 28 : 400;
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
      });
    }
  });
})();