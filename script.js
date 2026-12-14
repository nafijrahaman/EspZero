(() => {
  'use strict';

  // Mobile navigation drawer
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (navToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const nextOpen = mobileDrawer.hidden;
      mobileDrawer.hidden = !nextOpen;
      navToggle.setAttribute('aria-expanded', String(nextOpen));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        closeDrawer();
        navToggle.focus();
      }
    });
  }

  // Interactive UI Preview tiles
  const demoTiles = document.querySelectorAll('[data-demo-tile]');
  const activeCountEl = document.getElementById('demo-active-count');

  const updateDemoCount = () => {
    if (!activeCountEl) return;
    let active = 0;
    demoTiles.forEach((tile) => {
      if (tile.classList.contains('is-on')) active++;
    });
    activeCountEl.textContent = `${active} / ${demoTiles.length} Active`;
  };

  demoTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const isOn = tile.classList.toggle('is-on');
      tile.setAttribute('aria-pressed', String(isOn));
      const label = tile.querySelector('.tile-state-label');
      if (label) label.textContent = isOn ? 'ON' : 'OFF';
      updateDemoCount();
    });
  });
  updateDemoCount();

  // Instant download feedback toast
  const toastEl = document.getElementById('download-toast');
  const toastMsg = document.getElementById('toast-message');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  };

  document.querySelectorAll('.download-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('data-file-label') || 'file';
      showToast(`Downloading ${label}...`);
    });
  });

  // Sync only the Latest Release cards (v2.3+); keep pre-downloaded local mirror cards untouched
  const LATEST_RELEASE_API = 'https://api.github.com/repos/nafijrahaman/EspZero/releases/latest';
  fetch(LATEST_RELEASE_API, { headers: { Accept: 'application/vnd.github+json' } })
    .then((res) => (res.ok ? res.json() : null))
    .then((rel) => {
      if (!rel || !Array.isArray(rel.assets)) return;
      const tag = rel.tag_name ? `v${String(rel.tag_name).replace(/^v/i, '')}` : 'v2.3';
      const binAsset = rel.assets.find((a) => a.name && a.name.toLowerCase().endsWith('.bin'));
      const apkAsset = rel.assets.find((a) => a.name && a.name.toLowerCase().endsWith('.apk'));

      if (binAsset && binAsset.browser_download_url) {
        document.querySelectorAll('[data-latest-asset="bin"]').forEach((el) => {
          el.setAttribute('href', binAsset.browser_download_url);
          el.setAttribute('download', binAsset.name);
        });
        const kb = Math.round((binAsset.size || 0) / 1024);
        document.querySelectorAll('[data-bin-meta]').forEach((el) => {
          el.textContent = `Latest Release · ${kb} KB · ${tag}`;
        });
        document.querySelectorAll('[data-bin-size-label]').forEach((el) => {
          el.textContent = `${tag} · ${kb} KB`;
        });
      }

      if (apkAsset && apkAsset.browser_download_url) {
        document.querySelectorAll('[data-latest-asset="apk"]').forEach((el) => {
          el.setAttribute('href', apkAsset.browser_download_url);
          el.setAttribute('download', apkAsset.name);
        });
        const kb = Math.round((apkAsset.size || 0) / 1024);
        document.querySelectorAll('[data-apk-meta]').forEach((el) => {
          el.textContent = `Latest Release · ${kb} KB · ${tag}`;
        });
        document.querySelectorAll('[data-apk-size-label]').forEach((el) => {
          el.textContent = `${tag} · ${kb} KB`;
        });
      }
    })
    .catch(() => {
      // Static v2.3 release URLs remain active as fallback
    });
})();
