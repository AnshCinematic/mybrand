(() => {
  const PHONE = '9083553302';
  const WHATSAPP_NUMBER = '919083553302';
  const EMAIL = 'anshsrivasrava2004@gmail.com';

  // Header scroll state & mobile nav toggle
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const siteNav = document.getElementById('siteNav');

  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Subtle 24fps Viewfinder Timecode Counter
  const timecodeEl = document.getElementById('liveTimecode');
  if (timecodeEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let frame = 8;
    let sec = 24;
    let min = 0;
    setInterval(() => {
      frame += 1;
      if (frame >= 24) {
        frame = 0;
        sec += 1;
      }
      if (sec >= 60) {
        sec = 0;
        min += 1;
      }
      const pad = (n) => String(n).padStart(2, '0');
      timecodeEl.textContent = `00:${pad(min)}:${pad(sec)}:${pad(frame)}`;
    }, 1000 / 24);
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  };

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Contact: ${value}`);
      }
    });
  });

  // Scroll Reveal Observer
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.getAttribute('data-delay') || 0);
            setTimeout(() => {
              entry.target.classList.add('is-visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // Chip selector helpers
  const setupSingleSelect = (containerId) => {
    const container = document.getElementById(containerId);
    if (!container) return () => '';
    const chips = container.querySelectorAll('.chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');
      });
    });
    return () => {
      const active = container.querySelector('.chip.is-selected');
      return active ? active.getAttribute('data-value') || active.textContent.trim() : '';
    };
  };

  const getSelectedService = setupSingleSelect('serviceChips');
  const getSelectedFormat = setupSingleSelect('formatChips');

  const selectServiceAndScroll = (serviceName) => {
    const chips = document.querySelectorAll('#serviceChips .chip');
    chips.forEach((chip) => {
      const val = chip.getAttribute('data-value');
      chip.classList.toggle('is-selected', val === serviceName);
    });
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        document.getElementById('clientName')?.focus({ preventScroll: true });
      }, 450);
    }
    showToast(`Selected: ${serviceName}`);
  };

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const service = btn.getAttribute('data-select-service');
      if (service) selectServiceAndScroll(service);
    });
  });

  // Gallery filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = btn.getAttribute('data-filter');

      galleryItems.forEach((item) => {
        const cat = item.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Cinema Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxBook = document.getElementById('lightboxBook');

  let visibleItems = galleryItems;
  let currentIndex = 0;

  const renderLightbox = (index) => {
    visibleItems = galleryItems.filter((item) => !item.classList.contains('is-hidden'));
    if (!visibleItems.length) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    const img = item.querySelector('img');
    if (!img || !lightboxImg || !lightboxTitle || !lightboxCaption) return;

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = item.getAttribute('data-title') || '';
    lightboxCaption.textContent = item.getAttribute('data-caption') || '';
  };

  const openLightbox = (item) => {
    visibleItems = galleryItems.filter((el) => !el.classList.contains('is-hidden'));
    const idx = visibleItems.indexOf(item);
    renderLightbox(idx >= 0 ? idx : 0);
    if (lightbox) {
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  };

  const closeLightbox = () => {
    if (lightbox) {
      lightbox.hidden = true;
      document.body.style.overflow = '';
    }
  };

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => renderLightbox(currentIndex - 1));
  lightboxNext?.addEventListener('click', () => renderLightbox(currentIndex + 1));

  lightboxBook?.addEventListener('click', () => {
    const activeItem = visibleItems[currentIndex];
    const service = activeItem?.getAttribute('data-service') || 'On-Demand Shoot, Photo & Editing';
    closeLightbox();
    selectServiceAndScroll(service);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      if (videoTheater && !videoTheater.hidden) closeTheater();
    }
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
    if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
  });

  // Featured Films: single-active playback & Theater Mode modal
  const inlineVideos = Array.from(document.querySelectorAll('.film-video'));
  const videoTheater = document.getElementById('videoTheater');
  const theaterVideo = document.getElementById('theaterVideo');
  const theaterTitle = document.getElementById('theaterTitle');
  const theaterCaption = document.getElementById('theaterCaption');
  const theaterClose = document.getElementById('theaterClose');
  const theaterBackdrop = document.getElementById('theaterBackdrop');
  const theaterBook = document.getElementById('theaterBook');
  let activeTheaterService = 'On-Demand Shoot, Photo & Editing';

  document.querySelectorAll('video').forEach((vid) => {
    vid.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  inlineVideos.forEach((vid) => {
    vid.addEventListener('play', () => {
      inlineVideos.forEach((other) => {
        if (other !== vid && !other.paused) other.pause();
      });
    });
  });

  const closeTheater = () => {
    if (!videoTheater) return;
    if (theaterVideo) {
      theaterVideo.pause();
      theaterVideo.removeAttribute('src');
      theaterVideo.load();
    }
    videoTheater.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.theater-open-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-video-src');
      const poster = btn.getAttribute('data-video-poster') || '';
      const title = btn.getAttribute('data-video-title') || '';
      const caption = btn.getAttribute('data-video-caption') || '';
      activeTheaterService = btn.getAttribute('data-service') || 'On-Demand Shoot, Photo & Editing';

      inlineVideos.forEach((v) => {
        if (!v.paused) v.pause();
      });

      if (theaterVideo && src) {
        theaterVideo.poster = poster;
        theaterVideo.src = src;
        theaterVideo.load();
      }
      if (theaterTitle) theaterTitle.textContent = title;
      if (theaterCaption) theaterCaption.textContent = caption;
      if (videoTheater) {
        videoTheater.hidden = false;
        document.body.style.overflow = 'hidden';
      }
      theaterVideo?.play().catch(() => {});
    });
  });

  theaterClose?.addEventListener('click', closeTheater);
  theaterBackdrop?.addEventListener('click', closeTheater);
  theaterBook?.addEventListener('click', () => {
    closeTheater();
    selectServiceAndScroll(activeTheaterService);
  });

  // Brief Builder Actions
  const buildBriefText = () => {
    const service = getSelectedService();
    const format = getSelectedFormat();
    const name = document.getElementById('clientName')?.value.trim() || 'Not specified';
    const dateCity = document.getElementById('shootDate')?.value.trim() || 'Flexible';
    const notes = document.getElementById('shootNotes')?.value.trim() || 'Looking forward to discussing shoot/edit details.';

    return [
      'Hi Ansh (Ansh Cinematic),',
      '',
      `Name: ${name}`,
      `Service: ${service}`,
      `Deliverable: ${format}`,
      `Date / City: ${dateCity}`,
      `Notes: ${notes}`,
    ].join('\n');
  };

  document.getElementById('sendWhatsAppBtn')?.addEventListener('click', () => {
    const text = encodeURIComponent(buildBriefText());
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
  });

  document.getElementById('sendEmailBtn')?.addEventListener('click', () => {
    const service = getSelectedService();
    const subject = encodeURIComponent(`Ansh Cinematic Inquiry — ${service}`);
    const body = encodeURIComponent(buildBriefText());
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  });

  document.getElementById('copyBriefBtn')?.addEventListener('click', async () => {
    const brief = buildBriefText();
    try {
      await navigator.clipboard.writeText(brief);
      showToast(`Brief copied! Reach Ansh at ${PHONE}`);
    } catch {
      showToast('Unable to copy automatically — please use WhatsApp or Email.');
    }
  });

  // Dynamic footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
