(() => {
  const slotId = 'cq_recomm_slot-ec7754554bf9ecef07410fd1ce';            // slot id you provided
  const slot = document.getElementById(slotId);
  if (!slot) { console.warn('CT recs slot not found'); return; }
  if (slot.dataset.ctGridified) { console.info('CT recs already processed'); return; }
  slot.dataset.ctGridified = '1';

  // helper to safely call jQuery.slick('unslick') if available
  const tryUnslick = el => {
    if (!el) return;
    const jq = window.jQuery || window.$;
    if (jq && jq(el) && typeof jq(el).slick === 'function') {
      try { jq(el).slick('unslick'); console.info('unslicked', el); } catch (e) { /* ignore */ }
    }
  };

  const run = () => {
    console.group('ct-recs-grid run');

    // 1) Try to find Slick root(s) inside slot and unslick them
    const possibleSlickRoots = Array.from(slot.querySelectorAll('.slick-initialized, .slick-slider, [data-slick]'));
    if (possibleSlickRoots.length) {
      possibleSlickRoots.forEach(r => tryUnslick(r));
    }

    // 2) Unwrap slick wrappers (.slick-track, .slick-list)
    Array.from(slot.querySelectorAll('.slick-track, .slick-list')).forEach(w => {
      while (w.firstChild) w.parentNode.insertBefore(w.firstChild, w);
      w.remove();
    });

    // 3) Remove slick leftover classes & inline widths
    Array.from(slot.querySelectorAll('.slick-slide, .slick-cloned, .slick-current, .slick-active')).forEach(el => {
      el.classList.remove('slick-slide','slick-cloned','slick-current','slick-active');
      el.style.width = '';
      el.style.transform = '';
    });

    // 4) Find the best candidate element that holds the product tiles:
    //    look for element that has the most immediate children containing <img>
    let best = null, bestCount = 0;
    Array.from(slot.querySelectorAll('*')).forEach(el => {
      // count how many immediate children contain an <img> (likely tiles)
      const cnt = Array.from(el.children).filter(c => c.querySelector && c.querySelector('img')).length;
      if (cnt > bestCount) { bestCount = cnt; best = el; }
    });

    // If a class-based guess helps, prefer nodes with product/recommend names
    const prefer = slot.querySelector('.recommendations, .recommendations__peerius, .js-product-recs, .product-list, .product-listing, .product-recs, ul, .cards');
    const gridContainer = (bestCount >= 2 && best) ? best : (prefer || slot);

    console.info('chosen grid container:', gridContainer, ' | tiles count estimate:', bestCount);

    // 5) Remove in-slot arrow/dot controls (they are useless after unslick)
    Array.from(slot.querySelectorAll('.slick-arrow, .slick-dots, .carousel-controls')).forEach(el => el.remove());

    // 6) Inject/replace scoped CSS (media queries) to enforce 4/3/2 columns and override inline styles
    const styleId = 'ct-recs-grid-style-' + slotId;
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        /* Scoped to the specific slot only */
        #${slotId} .ct-recs-grid {
          display: grid !important;
          gap: 16px !important;
          justify-content: center !important;
          justify-items: center !important;
          align-items: start !important;
          width: 100% !important;
          margin: 0 auto !important;
        }
        /* Desktop: 4 columns */
        @media (min-width: 1024px) {
          #${slotId} .ct-recs-grid { grid-template-columns: repeat(4, minmax(200px, 1fr)) !important; }
        }
        /* Tablet: 3 columns */
        @media (min-width: 768px) and (max-width: 1023.98px) {
          #${slotId} .ct-recs-grid { grid-template-columns: repeat(3, minmax(180px, 1fr)) !important; }
        }
        /* Mobile: 2 columns */
        @media (max-width: 767.98px) {
          #${slotId} .ct-recs-grid { grid-template-columns: repeat(2, minmax(140px, 1fr)) !important; }
        }
        /* Make immediate children behave as normal grid items (override leftover inline rules) */
        #${slotId} .ct-recs-grid > * {
          width: auto !important;
          max-width: none !important;
          display: block !important;
        }
        /* Ensure images inside the slot show and keep aspect ratio */
        #${slotId} .ct-recs-grid img {
          max-width: 100% !important;
          height: auto !important;
          display: block !important;
          opacity: 1 !important;
          visibility: visible !important;
        }
        /* Hide any leftover slick controls inside slot */
        #${slotId} .slick-arrow, #${slotId} .slick-dots { display: none !important; }
        /* Badge basic style (can be overridden later) */
        #${slotId} .position-badge {
          position: absolute; top: 8px; left: 8px;
          width: 20px; height: 20px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: #000; color: #fff; font-size: 12px; font-weight: 700; z-index: 10;
        }
      `;
      document.head.appendChild(style);
    }

    // 7) Apply the grid class to the chosen grid container
    gridContainer.classList.add('ct-recs-grid');

    // 8) Post-process children: ensure they can be positioned and not hidden
    const items = Array.from(gridContainer.children).filter(ch => ch.querySelector && ch.querySelector('img'));
    if (!items.length) {
      console.warn('No product-like children detected inside chosen grid container. Trying fallback: find imgs directly inside slot.');
      // fallback: take any elements that contain images in slot
      const fallbackItems = Array.from(slot.querySelectorAll(':scope > *')).filter(ch => ch.querySelector && ch.querySelector('img'));
      if (fallbackItems.length) {
        fallbackItems.forEach(fi => fi.classList.add('ct-fallback-item'));
        document.getElementById(slotId).classList.add('ct-recs-grid'); // grid on slot
      }
    }

    // 9) Add badges idempotently and ensure each item is positioned relatively
    (items.length ? items : Array.from(gridContainer.querySelectorAll('*'))).forEach((item, i) => {
      if (!item.querySelector('img')) return; // skip non-product nodes
      if (!item.querySelector('.position-badge')) {
        const b = document.createElement('div');
        b.className = 'position-badge';
        b.textContent = i + 1;
        item.style.position = item.style.position || 'relative';
        item.appendChild(b);
      }
      // remove any inline transforms/hide that could be hiding images
      item.style.transform = item.style.transform || '';
      item.style.opacity = item.style.opacity || '';
      item.style.visibility = item.style.visibility || '';
    });

    // 10) Force-load lazy images commonly used by carousels (data-src, data-lazy, data-original, data-srcset)
    Array.from(slot.querySelectorAll('img')).forEach(img => {
      const ds = img.getAttribute('data-src') || img.getAttribute('data-lazy') || img.getAttribute('data-original') || img.dataset.src;
      const dss = img.getAttribute('data-srcset') || img.getAttribute('data-lazy-srcset') || img.dataset.srcset;
      if (ds && !img.src) { img.src = ds; console.debug('set src from data-*', ds); }
      if (dss && !img.srcset) { img.srcset = dss; console.debug('set srcset from data-*', dss); }
      // ensure visible
      img.style.display = img.style.display || 'block';
      img.style.opacity = '1';
      img.style.visibility = 'visible';
    });

    console.info('ct-recs-grid applied. items detected:', items.length || 'fallback');
    console.groupEnd();
  };

  // run immediately and observe changes if recs are injected later
  run();
  new MutationObserver(run).observe(slot, { childList: true, subtree: true });
})();
