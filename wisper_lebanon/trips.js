// ── Premium Trips – Fetch & Render ──
(async function () {
  const grid = document.getElementById('tripsGrid');
  if (!grid) return;

  grid.innerHTML = '<p style="text-align:center; color:var(--muted);">Loading journeys…</p>';

  try {
    const res = await fetch('backend/api/trips.php');    // adjust path if needed
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const trips = await res.json();

    if (!Array.isArray(trips) || trips.length === 0) {
      grid.innerHTML = '<p style="text-align:center; color:var(--muted);">No trips available at the moment.</p>';
      return;
    }

    let html = '';
    trips.forEach(trip => {
      const date = new Date(trip.trip_date).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric'
      });

      html += `
        <div class="trip-card reveal">
          <div class="trip-image" style="background-image: url('${trip.image_url || 'images/default_trip.jpg'}');"></div>
          <div class="trip-content">
            <h3>${trip.title}</h3>
            <p class="trip-dests">${trip.destinations}</p>
            <div class="trip-meta">
              <div class="trip-meta-item">
                <div class="trip-meta-icon">
                  <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                </div>
                <div><span>Date</span><strong>${date}</strong></div>
              </div>
              <div class="trip-meta-item">
                <div class="trip-meta-icon">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <div><span>Duration</span><strong>${trip.departure_time} – ${trip.return_time}</strong></div>
              </div>
              <div class="trip-meta-item">
                <div class="trip-meta-icon">
                  <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg>
                </div>
                <div><span>Group</span><strong>Max 15</strong></div>
              </div>
            </div>
            <div class="trip-footer">
              <div class="trip-price">$${trip.price} <span>/ person</span></div>
              <button class="btn-book" onclick="openBooking(${trip.id})">
                Book Now
                <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    grid.innerHTML = html;

    // optional: reveal animation
    if (typeof observeElements === 'function') {
      observeElements('.reveal');
    }
  } catch (err) {
    console.error('Trips error:', err);
    grid.innerHTML = '<p style="text-align:center; color:red;">Failed to load trips.</p>';
  }
})();