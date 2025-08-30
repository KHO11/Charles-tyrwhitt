(() => {
  const slot = document.querySelector('#cq_recomm_slot-ec7754554bf9ecef07410fd1ce');
  if (!slot || slot.dataset.gridApplied) return;
  slot.dataset.gridApplied = 'true';

  const applyGrid = () => {
    // Find the real recommendations container
    const container = slot.querySelector('.recommendations');
    if (!container) return;
    const items = container.querySelectorAll('.product-tile');
    if (!items.length) return;

    // Kill Slick if running
    if ($(container).hasClass('slick-initialized')) {
      $(container).slick('unslick');
    }

    // Reset Slick wrappers
    container.querySelectorAll('.slick-track, .slick-list').forEach(el => {
      while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el);
      el.remove();
    });
    container.querySelectorAll('.slick-slide').forEach(el => {
      el.classList.remove('slick-slide');
      el.style.width = '';
    });

    // Make container a grid
    container.style.display = 'grid';
    container.style.gap = '16px';
    container.style.justifyItems = 'center';
    container.style.alignItems = 'start';
    container.style.width = '100%';

    // Responsive column rules
    const setCols = () => {
      const w = window.innerWidth;
      if (w >= 1024) {
        container.style.gridTemplateColumns = 'repeat(4, 1fr)';
      } else if (w >= 768 && w < 1024) {
        container.style.gridTemplateColumns = 'repeat(3, 1fr)';
      } else {
        container.style.gridTemplateColumns = 'repeat(2, 1fr)';
      }
    };
    setCols();
    window.addEventListener('resize', setCols);

    // Add numbered badges
    items.forEach((item, i) => {
      if (!item.querySelector('.position-badge')) {
        const badge = document.createElement('div');
        badge.className = 'position-badge';
        badge.innerText = i + 1;
        Object.assign(badge.style, {
          position: 'absolute',
          top: '8px',
          left: '8px',
          background: '#000',
          color: '#fff',
          width: '20px',
          height: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          fontSize: '12px',
          fontWeight: 'bold',
          zIndex: '10'
        });
        item.style.position = 'relative';
        item.appendChild(badge);
      }
    });
  };

  // Run once
  applyGrid();

  // Watch for AJAX-loaded recommendations
  new MutationObserver(() => applyGrid())
    .observe(slot, { childList: true, subtree: true });
})();