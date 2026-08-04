// ── Premium Video Experience (عمل مستمر) ──
(async function() {
  const mainPlayer = document.getElementById('mainVideoPlayer');
  const mainLocationEl = document.getElementById('mainLocation');
  const mainTitleEl = document.getElementById('mainTitle');
  const mainDescription = document.getElementById('mainDescription');
  const stack = document.getElementById('videoStack');
  const soundToggle = document.getElementById('soundToggle');
  const mutedIcon = document.querySelector('.sound-muted');
  const unmutedIcon = document.querySelector('.sound-unmuted');

  if (!mainPlayer || !stack) return;

  let isMuted = true;

  stack.innerHTML = '<p style="padding:1rem; color:var(--muted);">Loading…</p>';

  try {
    const res = await fetch('backend/api/get_videos.php');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const videos = await res.json();

    if (!Array.isArray(videos) || videos.length === 0) {
      stack.innerHTML = '<p style="padding:1rem; color:var(--muted);">No videos yet.</p>';
      return;
    }

    function setMain(video) {
      mainPlayer.src = video.video_url;
      mainPlayer.poster = video.thumbnail;
      mainLocationEl.textContent = video.location || '';
      mainTitleEl.textContent = video.title || '';
      mainDescription.innerHTML = video.description ? `<p>${video.description}</p>` : '';
      mainPlayer.play().catch(() => {});
      mainPlayer.muted = isMuted;
      updateSoundIcon();
    }

    function updateSoundIcon() {
      // عرض الأيقونة الصحيحة بناءً على حالة الكتم
      if (isMuted) {
        mutedIcon.style.display = 'block';
        unmutedIcon.style.display = 'none';
      } else {
        mutedIcon.style.display = 'none';
        unmutedIcon.style.display = 'block';
      }
    }

    setMain(videos[0]);

    let html = '';
    videos.forEach((video, index) => {
      const title = video.title || '';
      const location = video.location || '';
      const thumb = video.thumbnail || '';
      html += `
        <div class="card-small" data-index="${index}">
          <div class="card-thumb">
            <img src="${thumb}" alt="${title}" loading="lazy">
          </div>
          <div class="card-info">
            <h4 class="card-title">${title}</h4>
            <span class="card-location">${location}</span>
          </div>
        </div>
      `;
    });
    stack.innerHTML = html;

    document.querySelectorAll('.card-small').forEach(card => {
      card.addEventListener('click', function() {
        const idx = this.dataset.index;
        const selected = videos[idx];
        if (selected) setMain(selected);
      });
    });

    // زر الصوت – التبديل بين الكتم وعدمه
    soundToggle.addEventListener('click', () => {
      isMuted = !isMuted;
      mainPlayer.muted = isMuted;
      updateSoundIcon();
      if (!isMuted) mainPlayer.play().catch(() => {});
    });

    // التشغيل المستمر: إعادة المحاولة إذا توقف الفيديو فجأة
    mainPlayer.addEventListener('pause', () => {
      if (!mainPlayer.ended && mainPlayer.src) {
        setTimeout(() => mainPlayer.play().catch(() => {}), 100);
      }
    });

  } catch (err) {
    console.error(err);
    stack.innerHTML = '<p style="padding:1rem; color:red;">Failed to load videos.</p>';
  }
})();
/* ═══════════════════════════════════════════════════════
   LEBANON MAP OF CURIOSITY — LEAFLET MAP (DB-POWERED)
   ═══════════════════════════════════════════════════════ */
// ── LEBANON MAP OF CURIOSITY (Static data, works immediately) ──
// ── LEBANON MAP OF CURIOSITY (Static data, fixed paths) ──
// ── LEBANON MAP OF CURIOSITY (Static data, fixed paths) ──
(function () {
  'use strict';

  var mapEl = document.getElementById('lmc-leaflet-map');
  if (!mapEl || typeof L === 'undefined') return;

  var map = L.map('lmc-leaflet-map', {
    center: [33.85, 35.86],
    zoom: 8,
    zoomControl: false,
    scrollWheelZoom: true
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
  }).addTo(map);

  function makeIcon(pulse) {
    var ring = pulse ? '<div class="lmc-marker-ring"></div>' : '';
    return L.divIcon({
      className: '',
      html: '<div class="lmc-marker">' + ring + '<div class="lmc-marker-dot"></div></div>',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      popupAnchor: [0, -14]
    });
  }

  // المسارات النسبية الصحيحة – تأكد من وجود هذه الملفات في مجلد images
  var places = [
    {
      title: 'Jeita Grotto',
      description: 'Subterranean wonder of stalactites and an underground river.',
      image: 'images/Jeita Grotto.jpg',
      lat: 33.95, lng: 35.64
    },
    {
      title: 'Baalbek Temples',
      description: 'Colossal Roman ruins that defy time.',
      image: 'images/Baalbek Temples.webp',
      lat: 34.0047, lng: 36.2053
    },
    {
      title: 'Cedars of God',
      description: 'Ancient trees that have witnessed millennia.',
      image: 'images/Cedars of God.jpg',
      lat: 34.245, lng: 36.049
    },
    {
      title: 'Pigeon Rocks',
      description: 'Iconic limestone formations at sunset.',
      image: 'images/Pigeon Rocks.jpg',
      lat: 33.89, lng: 35.46
    },
    {
      title: 'Tyre Beach',
      description: 'White sand beside a UNESCO hippodrome.',
      image: 'images/Tyre Beach.jpg',
      lat: 33.27, lng: 35.19
    },
    {
      title: 'Afqa Waterfall',
      description: 'Sacred cascade linked to Adonis and Aphrodite.',
      image: 'images/Afqa Waterfall.jpg',
      lat: 34.07, lng: 35.89
    }
  ];

  places.forEach(function (place, i) {
    var isPulse = i === 0;
    var marker = L.marker([place.lat, place.lng], {
      icon: makeIcon(isPulse),
      title: place.title
    }).addTo(map);

    // نستخدم مسارًا نسبيًا بسيطًا (بدون origin)
    var imgSrc = place.image;

    // بناء HTML للنافذة المنبثقة
    var popupHtml =
      '<div class="lmc-popup">' +
        '<img class="lmc-popup-img" src="' + imgSrc + '" alt="' + place.title + '" onerror="this.style.display=\'none\'" />' +
        '<div class="lmc-popup-body">' +
          '<h3 class="lmc-popup-name">' + place.title + '</h3>' +
          '<p class="lmc-popup-desc">' + place.description + '</p>' +
          '<a href="trips.html" class="lmc-popup-btn">Explore</a>' +
        '</div>' +
      '</div>';

    marker.bindPopup(popupHtml, {
      maxWidth: 280,
      className: 'lmc-custom-popup'
    });

    marker.bindTooltip(
      '<span style="font-family:Georgia,serif;font-style:italic;font-size:12px;color:rgba(255,248,220,0.85);">'
        + place.title +
      '</span>',
      { direction: 'top', offset: [0, -10], opacity: 1 }
    );
  });

})();