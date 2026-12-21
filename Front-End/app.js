function renderSongs(songs, container, isSearch = false) {
    if (!songs.length) {
      container.innerHTML = '<p>No songs found.</p>';
      return;
    }
  
    container.innerHTML = songs.map(song => `
      <article class="card">
        <img src="${song.artworkUrl100}" alt="Album cover">
        <h3>${isSearch ? song.trackName : song.name}</h3>
        <p>${song.artistName}</p>
        <p>${isSearch ? song.primaryGenreName : song.genres?.[0]?.name || 'Music'}</p>
      </article>
    `).join('');
  }
  
  async function initHome() {
    const grid = document.getElementById('trending-grid');
    if (!grid) return;
  
    try {
      const res = await fetch('/api/trending');
      renderSongs(await res.json(), grid);
    } catch {
      grid.innerHTML = '<p>Could not load songs.</p>';
    }
  }
  
  let ratingsChart;
  
  function updateChart(ratings) {
    const ctx = document.getElementById('ratings-chart');
    if (!ctx) return;
  
    const counts = [0, 0, 0, 0, 0];
  
    ratings.forEach(r => counts[r.rating - 1]++);
  
    if (ratingsChart) ratingsChart.destroy();
  
    ratingsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
        datasets: [{
          label: 'Number of Ratings',
          data: counts,
          backgroundColor: '#ff4da6'
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } }
        }
      }
    });
  }
  
  async function loadRatings() {
    const list = document.getElementById('ratings-list');
    if (!list) return;
  
    const res = await fetch('/api/ratings');
    const ratings = await res.json();
  
    list.innerHTML = ratings.map(r => `
      <article class="card">
        <h3>${r.song} — ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</h3>
        <p>${r.artist}</p>
        <p>${r.comment || 'No comment provided.'}</p>
      </article>
    `).join('');
  
    updateChart(ratings);
  }
  
  function initDiscover() {
    const searchForm = document.getElementById('search-form');
    const results = document.getElementById('search-results');
  
    if (searchForm) {
      searchForm.addEventListener('submit', async e => {
        e.preventDefault();
  
        const term = document.getElementById('search-input').value.trim();
        if (!term) return;
  
        results.innerHTML = '<p>Searching...</p>';
  
        try {
          const res = await fetch(`/api/search?term=${encodeURIComponent(term)}`);
          renderSongs(await res.json(), results, true);
        } catch {
          Swal.fire('Error', 'Search failed.', 'error');
        }
      });
    }
  
    const form = document.getElementById('rating-form');
    if (!form) return;
  
    loadRatings();
  
    form.addEventListener('submit', async e => {
      e.preventDefault();
  
      const payload = {
        song: document.getElementById('song-input').value.trim(),
        artist: document.getElementById('artist-input').value.trim(),
        rating: document.getElementById('rating-select').value,
        comment: document.getElementById('comment-input').value.trim()
      };
  
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
  
      if (res.ok) {
        form.reset();
        await loadRatings();
        Swal.fire('Saved!', 'Your rating has been posted.', 'success');
      } else {
        Swal.fire('Error', 'Could not save your rating.', 'error');
      }
    });
  }
  
  function initAbout() {
    const form = document.getElementById('suggestion-form');
    if (!form) return;
  
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.reset();
      Swal.fire('Thanks!', 'Your suggestion has been received.', 'success');
    });
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    initHome();
    initDiscover();
    initAbout();
  });