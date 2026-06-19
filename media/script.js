(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const header = qs('[data-header]');
  const nav = qs('[data-nav]');
  const menuToggle = qs('[data-menu-toggle]');

  const updateHeader = () => {
    header?.classList.toggle('scrolled', window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    nav?.classList.toggle('open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
  });

  qsa('.nav a').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle?.setAttribute('aria-expanded', 'false');
      nav?.classList.remove('open');
      document.body.classList.remove('menu-open');
    });
  });

  const revealItems = qsa('.reveal');
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('revealed'));
  }

  const sections = qsa('.section-anchor[id]');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        qsa('.nav a').forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      });
    }, { threshold: 0.35, rootMargin: '-20% 0px -55% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  const tiltTarget = qs('[data-tilt]');
  if (tiltTarget && !prefersReduced) {
    tiltTarget.addEventListener('pointermove', (event) => {
      const rect = tiltTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      tiltTarget.style.setProperty('--ry', `${x * 8}deg`);
      tiltTarget.style.setProperty('--rx', `${y * -8}deg`);
    });
    tiltTarget.addEventListener('pointerleave', () => {
      tiltTarget.style.setProperty('--ry', '0deg');
      tiltTarget.style.setProperty('--rx', '0deg');
    });
  }

  qsa('[data-tilt-card]').forEach((card) => {
    if (prefersReduced) return;
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${y * -4}deg) rotateY(${x * 5}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  if (!prefersReduced) {
    const parallaxItems = qsa('.parallax');
    let ticking = false;
    const updateParallax = () => {
      const viewport = window.innerHeight || 1;
      parallaxItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const speed = Number(item.dataset.speed || 0);
        const progress = (rect.top + rect.height / 2 - viewport / 2) / viewport;
        item.style.setProperty('--scroll-y', `${progress * speed * -120}px`);
        item.style.translate = `0 var(--scroll-y)`;
      });
      ticking = false;
    };
    const requestParallax = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    };
    updateParallax();
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
  }



  qsa('[data-hover-parallax]').forEach((wrap) => {
    if (prefersReduced) return;

    const resetHover = () => {
      wrap.classList.remove('is-hovered');
      ['--track-rx','--track-ry','--left-x','--left-y','--active-x','--active-y','--right-x','--right-y'].forEach((name) => {
        wrap.style.removeProperty(name);
      });
    };

    wrap.addEventListener('pointermove', (event) => {
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      wrap.classList.add('is-hovered');
      wrap.style.setProperty('--track-rx', `${y * -7}deg`);
      wrap.style.setProperty('--track-ry', `${x * 9}deg`);
      wrap.style.setProperty('--left-x', `${x * -18}px`);
      wrap.style.setProperty('--left-y', `${y * -10}px`);
      wrap.style.setProperty('--active-x', `${x * 18}px`);
      wrap.style.setProperty('--active-y', `${y * 14}px`);
      wrap.style.setProperty('--right-x', `${x * 14}px`);
      wrap.style.setProperty('--right-y', `${y * -12}px`);
    });

    wrap.addEventListener('pointerleave', resetHover);
    wrap.addEventListener('blur', resetHover, true);
  });

  const storyCards = qsa('.story-card');
  const axisWidget = qs('.axis-widget');
  if ('IntersectionObserver' in window && storyCards.length) {
    const storyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          storyCards.forEach((card) => card.classList.remove('active'));
          entry.target.classList.add('active');
          axisWidget?.setAttribute('data-state', entry.target.dataset.story || '');
        }
      });
    }, { threshold: 0.58, rootMargin: '-18% 0px -28% 0px' });
    storyCards.forEach((card) => storyObserver.observe(card));
  }

  qsa('[data-tabs]').forEach((tabs) => {
    const buttons = qsa('[data-tab]', tabs);
    const panels = qsa('[data-panel]', tabs);
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const target = button.dataset.tab;
        buttons.forEach((item) => {
          const active = item === button;
          item.classList.toggle('active', active);
          item.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === target));
      });
    });
  });

  qsa('[data-faq]').forEach((faq) => {
    qsa('.faq-item button', faq).forEach((button) => {
      button.addEventListener('click', () => {
        const item = button.closest('.faq-item');
        const isOpen = item.classList.contains('open');
        qsa('.faq-item', faq).forEach((current) => {
          current.classList.remove('open');
          qs('button', current)?.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('open');
          button.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });



  qsa('[data-carousel]').forEach((carousel) => {
    const viewport = qs('[data-carousel-viewport]', carousel);
    const cards = qsa('.process-card', carousel);
    const prev = qs('[data-carousel-prev]', carousel);
    const next = qs('[data-carousel-next]', carousel);
    const progress = qs('[data-carousel-progress]', carousel);
    if (!viewport || !cards.length) return;

    const getActiveIndex = () => {
      const viewportRect = viewport.getBoundingClientRect();
      const center = viewportRect.left + viewportRect.width / 2;
      return cards.reduce((closestIndex, card, index) => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const currentDistance = Math.abs(cardCenter - center);
        const closestRect = cards[closestIndex].getBoundingClientRect();
        const closestCenter = closestRect.left + closestRect.width / 2;
        return currentDistance < Math.abs(closestCenter - center) ? index : closestIndex;
      }, 0);
    };

    const setActive = (index = getActiveIndex()) => {
      cards.forEach((card, cardIndex) => card.classList.toggle('active', cardIndex === index));
      if (prev) prev.disabled = index <= 0;
      if (next) next.disabled = index >= cards.length - 1;
      if (progress) {
        const width = 100 / cards.length;
        progress.style.width = `${width}%`;
        progress.style.transform = `translateX(${index * 100}%)`;
      }
    };

    const scrollToIndex = (index) => {
      const safeIndex = Math.max(0, Math.min(cards.length - 1, index));
      cards[safeIndex].scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      window.setTimeout(() => setActive(safeIndex), prefersReduced ? 0 : 320);
    };

    prev?.addEventListener('click', () => scrollToIndex(getActiveIndex() - 1));
    next?.addEventListener('click', () => scrollToIndex(getActiveIndex() + 1));
    viewport.addEventListener('scroll', () => window.requestAnimationFrame(() => setActive()), { passive: true });
    window.addEventListener('resize', () => setActive());

    if (carousel.hasAttribute('data-drag-carousel')) {
      let isDragging = false;
      let hasMoved = false;
      let startX = 0;
      let startScrollLeft = 0;
      let pointerId = null;

      const stopDragging = () => {
        if (!isDragging) return;
        isDragging = false;
        pointerId = null;
        carousel.classList.remove('is-dragging');
        window.requestAnimationFrame(() => setActive());
      };

      viewport.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        isDragging = true;
        hasMoved = false;
        pointerId = event.pointerId;
        startX = event.clientX;
        startScrollLeft = viewport.scrollLeft;
        carousel.classList.add('is-dragging');
        viewport.setPointerCapture?.(event.pointerId);
      });

      viewport.addEventListener('pointermove', (event) => {
        if (!isDragging) return;
        const delta = event.clientX - startX;
        if (Math.abs(delta) > 4) hasMoved = true;
        viewport.scrollLeft = startScrollLeft - delta;
        event.preventDefault();
      });

      viewport.addEventListener('pointerup', stopDragging);
      viewport.addEventListener('pointercancel', stopDragging);
      viewport.addEventListener('lostpointercapture', (event) => {
        if (pointerId === event.pointerId) stopDragging();
      });
      viewport.addEventListener('mouseleave', () => {
        if (isDragging && pointerId === null) stopDragging();
      });
      viewport.addEventListener('click', (event) => {
        if (!hasMoved) return;
        event.preventDefault();
        event.stopPropagation();
        hasMoved = false;
      }, true);
    }

    setActive(0);
  });

  const fileInput = qs('[data-file-input]');
  const fileName = qs('[data-file-name]');
  fileInput?.addEventListener('change', () => {
    const files = Array.from(fileInput.files || []);
    if (!fileName) return;
    if (!files.length) {
      fileName.textContent = 'PDF, DOCX, ZIP или другое — необязательно';
      return;
    }
    if (files.length === 1) {
      fileName.textContent = files[0].name;
      return;
    }
    fileName.textContent = `${files.length} файла(ов) прикреплено`;
  });

  const form = qs('[data-form]');
  const status = qs('[data-form-status]');
  const submitButton = qs('[data-submit]');

  const setStatus = (type, message) => {
    if (!status) return;
    status.className = `form-status visible ${type}`;
    status.textContent = message;
  };

  const clearErrors = () => {
    qsa('.error', form).forEach((item) => item.classList.remove('error'));
    if (status) {
      status.className = 'form-status';
      status.textContent = '';
    }
  };

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();

    const org = qs('[name="org"]', form);
    const name = qs('[name="name"]', form);
    const phone = qs('[name="phone"]', form);
    const email = qs('[name="email"]', form);
    const orgType = qs('[name="orgType"]', form);
    const whatNeed = qs('[name="whatNeed"]', form);
    const description = qs('[name="description"]', form);
    const materials = qs('[name="materials"]', form).files;    

    const invalid = [];

    if (!name.value.trim()) invalid.push(name);
    if (!phone.value.trim() && !email.value.trim()) invalid.push(phone, email);
    if (!orgType.value.trim()) invalid.push(orgType);
    if (!description.value.trim()) invalid.push(description);

    if (email.value.trim() && !/^\S+@\S+\.\S+$/.test(email.value.trim())) {
      invalid.push(email);
    }

    if (invalid.length) {
      invalid.forEach((field) => field.classList.add('error'));
      setStatus('error', 'Заполните обязательные поля: имя, телефон или email, тип организации и описание задачи.');
      invalid[0].focus({ preventScroll: false });
      return;
    }

    const formData = new FormData();

    formData.append('org', org.value.trim());
    formData.append('name', name.value.trim());
    formData.append('phone', phone.value.trim());
    formData.append('email', email.value.trim());
    formData.append('orgType', orgType.value.trim());
    formData.append('whatNeed', whatNeed.value.trim());
    formData.append('description', description.value.trim());

    let fileReaders = [];

    if (materials[0]) {
      formData.append('fileCount', materials.length);

      for (let i = 0; i < materials.length; i++) {
        const file = materials[i];
        
        const promise = new Promise((resolve) => {
          const reader = new FileReader(); // Важно: создаем новый reader внутри цикла
          reader.onload = function() {
            formData.append(`file${i}`, reader.result);
            formData.append(`filename${i}`, file.name);
            resolve();
          };
          reader.readAsDataURL(file);
        });
        
        fileReaders.push(promise);
      }
    }

    submitButton.classList.add('loading');
    submitButton.textContent = 'Отправляем...';    
    // Ждем, пока ВСЕ файлы прочитаются, и только потом отправляем
    Promise.all(fileReaders).then(async () => {
      try {
        // const response = await fetch('/123', {
        const response = await fetch('https://script.google.com/macros/s/AKfycbxvTZoddPQ1O8I6g6dB7A-E8bnOpPXP_Fup93QnBeJkmb5WQWixvg5BvBv7D2rK-mWH/exec', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Ошибка отправки формы');
        }

        setStatus('success', 'Спасибо. Мы получили вашу заявку и свяжемся с вами, чтобы уточнить объект, сроки и удобный формат работы.');
        form.reset();

        if (fileName) {
          fileName.textContent = 'PDF, DOCX, ZIP или другое — необязательно';
        }
      } catch (error) {
        setStatus('error', 'Не удалось отправить заявку. Попробуйте еще раз или свяжитесь с нами другим способом.');
      } finally {
        submitButton.classList.remove('loading');
        submitButton.textContent = 'Получить расчет и условия';
      }
    });
  });
})();
