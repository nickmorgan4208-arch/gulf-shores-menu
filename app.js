(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Flip = window.Flip;
  const locations = {
    creve: { name: 'Creve Coeur', address: '12528 Olive Blvd, Creve Coeur, MO 63141', phone: '314-878-3306', tel: '3148783306', maps: '12528+Olive+Blvd+Creve+Coeur+MO+63141', hours: 'Mon–Thu 11:00am–9:00pm · Fri–Sat 11:00am–10:00pm · Sun 11:00am–9:00pm' },
    peters: { name: 'St. Peters', address: '5256 N Service Road, St. Peters, MO 63376', phone: '636-279-1610', tel: '6362791610', maps: '5256+N+Service+Road+St.+Peters+MO+63376', hours: 'Mon–Thu 11:00am–9:00pm · Fri–Sat 11:00am–10:00pm · Sun 11:00am–9:00pm' },
    edwardsville: { name: 'Edwardsville', address: '215 Harvard Dr, Edwardsville, IL 62025', phone: '618-650-9106', tel: '6186509106', maps: '215+Harvard+Dr+Edwardsville+IL+62025', hours: 'Permanently closed (Google Maps). Relocated to Fairview Heights, IL.' }
  };
  const images = [
    'gs_AdobeStock_721885966.webp', 'gs_Header_Image_for_Home_page_-tinypng.webp', 'gs_297944524_10160073187581125_3960542467291904546_n.webp',
    'gs_299932721_10160093214846125_89568892353165140_n.webp', 'gs_image.webp', 'gs_AdobeStock_629976407__1__crawfish_gumbo.webp',
    'gs_AdobeStock_491681265.webp', 'gs_AdobeStock_624929745.webp', 'gs_image.webp', 'gs_355694215_639003584924326_7392430921866966686_n.webp'
  ];
  const locationTextSelectors = ['#location-name', '#location-address', '#location-hours', '#location-phone', '#location-note'];
  const state = { data: null, category: 'dinner', location: localStorage.getItem('gs-location') || 'creve', query: '', activeSection: '', lenis: null, lastScroll: 0, switcherBusy: false, locationSwitchTween: null };

  const htmlEscape = (value = '') => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  const formatPrice = (value = '') => {
    if (!value) return 'Market';
    if (/market/i.test(value)) return value;
    if (value.includes('·') || value.includes('/')) return value;
    return `$${value}`;
  };
  const flatten = category => category.sections.flatMap(section => section.items.map(item => ({ ...item, section: section.title })));

  function splitHeadline() {
    $$('.headline-line').forEach(line => {
      const text = line.textContent;
      line.setAttribute('aria-label', text);
      line.innerHTML = [...text].map(char => `<span class="headline-char" aria-hidden="true">${char === ' ' ? '&nbsp;' : htmlEscape(char)}</span>`).join('');
    });
  }

  function setupLenis() {
    if (prefersReduced || typeof window.Lenis === 'undefined' || !hasGSAP) return;
    state.lenis = new window.Lenis({ duration: 1.05, lerp: 0.075, smoothWheel: true, syncTouch: true, touchMultiplier: 1.1 });
    state.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => state.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function setupCursor() {
    if (prefersReduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const cursor = $('#cursor-follower');
    let x = -100, y = -100, tx = -100, ty = -100;
    window.addEventListener('pointermove', event => { tx = event.clientX; ty = event.clientY; cursor.style.opacity = '1'; }, { passive: true });
    const loop = () => { x += (tx - x) * .18; y += (ty - y) * .18; cursor.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`; requestAnimationFrame(loop); };
    loop();
    $$('[data-cursor]').forEach(element => {
      element.addEventListener('pointerenter', () => { cursor.classList.add('is-active'); $('span', cursor).textContent = element.dataset.cursor || 'View'; });
      element.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
    });
  }

  function setupPressFeedback() {
    $$('a, button, .menu-row').forEach(element => {
      element.addEventListener('pointerdown', () => element.classList.add('is-pressed'));
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => element.addEventListener(type, () => element.classList.remove('is-pressed')));
    });
  }

  function setupMagnetic() {
    if (prefersReduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.magnetic').forEach(element => {
      let frame = 0;
      element.addEventListener('pointermove', event => {
        const rect = element.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * .18;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * .18;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => { element.style.transform = `translate3d(${dx}px,${dy}px,0)`; });
      });
      element.addEventListener('pointerleave', () => { element.style.transform = ''; });
    });
  }

  function heroEntrance() {
    if (!hasGSAP) return;
    if (prefersReduced) { $$('.headline-char,.hero-copy,.hero-actions,.hero-edge,.hero-kicker').forEach(element => gsap.set(element, { clearProps: 'all', opacity: 1, y: 0 })); return; }
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    timeline.to('.hero-media img', { filter: 'blur(0px)', scale: 1, duration: 1.8, ease: 'expo.out' }, 0)
      .to('.hero-vignette', { opacity: 1, duration: 1.1 }, .1)
      .to('.logo-badge', { y: 0, scale: 1, opacity: 1, duration: .75, ease: 'back.out(1.7)' }, .2)
      .to('.hero-kicker', { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: .75, ease: 'power4.out' }, .42)
      .to('.headline-char', { y: 0, opacity: 1, duration: .78, stagger: { each: .028, from: 'start' }, ease: 'back.out(1.45)' }, .52)
      .to('.hero-copy', { y: 0, opacity: 1, duration: .6 }, '>-0.28')
      .to('.hero-actions', { y: 0, opacity: 1, duration: .6 }, '>-0.4')
      .to('.hero-edge', { opacity: 1, duration: .6 }, '>-0.3');
  }

  function heroScroll() {
    if (!hasGSAP || prefersReduced || !ScrollTrigger) return;
    const hero = $('.hero');
    const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1, pin: false } });
    tl.to('.hero-media img', { scale: 1.16, yPercent: 8, ease: 'none' }, 0)
      .to('.hero-copy-wrap', { yPercent: -20, ease: 'none' }, 0)
      .to('.headline-line:nth-child(1)', { xPercent: -7, ease: 'none' }, 0)
      .to('.headline-line:nth-child(2)', { xPercent: 8, ease: 'none' }, 0)
      .to('.hero-vignette', { opacity: .72, ease: 'none' }, 0)
      .to('.hero-media', { clipPath: 'inset(0 0 10% 0 round 0 0 42% 42%)', ease: 'none' }, .55);
    gsap.to('.marquee-track', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '.marquee-band', start: 'top bottom', end: 'bottom top', scrub: .6, onUpdate: self => gsap.set('.marquee-track', { skewX: clamp(self.getVelocity() / 1400, -8, 8) }) } });
  }

  function headerMotion() {
    if (!hasGSAP || !ScrollTrigger) return;
    let lastY = 0;
    ScrollTrigger.create({ start: 10, end: 'max', onUpdate: self => {
      const y = self.scroll();
      const header = $('#site-header');
      header.classList.toggle('is-scrolled', y > 40);
      if (window.innerWidth > 800 && y > lastY + 8 && y > 130) header.classList.add('is-hidden');
      if (y < lastY - 8) header.classList.remove('is-hidden');
      if (window.innerWidth <= 800) header.classList.remove('is-hidden');
      lastY = y;
    }});
    gsap.to('.scroll-progress span', { width: '100%', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .2 } });
  }

  function locationGlider(key, animate = true) {
    const active = $(`[data-location="${key}"]`);
    const glider = $('.switch-glider');
    if (!active || !glider) return;
    const stateBefore = Flip && animate ? Flip.getState(glider) : null;
    glider.style.width = `${active.offsetWidth}px`;
    glider.style.transform = `translateX(${active.offsetLeft - 5}px)`;
    if (stateBefore && !prefersReduced) Flip.from(stateBefore, { duration: .6, ease: 'back.out(1.45)', absolute: true });
  }

  function updateLocationText(location, note, animate) {
    const elements = locationTextSelectors.map(selector => $(selector)).filter(Boolean);
    if (!elements.length) return;
    if (state.locationSwitchTween) state.locationSwitchTween.kill();
    if (!hasGSAP || prefersReduced || !animate) {
      elements.forEach(element => { element.textContent = element.id === 'location-name' ? location.name : element.id === 'location-address' ? location.address : element.id === 'location-hours' ? location.hours : element.id === 'location-phone' ? location.phone : note; });
      if (hasGSAP) gsap.set(elements, { clearProps: 'transform,opacity', y: 0, yPercent: 0, opacity: 1 });
      return;
    }
    gsap.killTweensOf(elements);
    gsap.set(elements, { clearProps: 'transform,opacity', y: 0, yPercent: 0, opacity: 1 });
    state.locationSwitchTween = gsap.timeline();
    state.locationSwitchTween.to(elements, { y: -10, opacity: 0, duration: .2, stagger: .03, ease: 'power2.in' })
      .add(() => elements.forEach(element => { element.textContent = element.id === 'location-name' ? location.name : element.id === 'location-address' ? location.address : element.id === 'location-hours' ? location.hours : element.id === 'location-phone' ? location.phone : note; }))
      .fromTo(elements, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .03, ease: 'power3.out', clearProps: 'transform,opacity' });
  }

  function setLocation(key, animate = true) {
    const location = locations[key];
    if (!location) return;
    state.location = key;
    localStorage.setItem('gs-location', key);
    $$('#locations [data-location]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.location === key)));
    const maps = `https://www.google.com/maps/search/?api=1&query=${location.maps}`;
    ['#location-call', '#header-call', '#dock-call'].forEach(selector => { const element = $(selector); if (element) element.href = `tel:${location.tel}`; });
    ['#location-directions', '#header-directions', '#dock-directions'].forEach(selector => { const element = $(selector); if (element) element.href = maps; });
    const note = key === 'edwardsville' ? 'Brunch is not available at Edwardsville, IL. Last table seated 30 minutes before closing · Last takeout 1 hour before closing.' : 'Last table seated 30 minutes before closing · Last takeout 1 hour before closing.';
    updateLocationText(location, note, animate);
    locationGlider(key, animate);
    const path = $('.route-line');
    if (path && hasGSAP && !prefersReduced) gsap.fromTo(path, { strokeDashoffset: 130 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.out' });
    const activeCategory = state.category === 'brunch' && key === 'edwardsville' ? 'dinner' : state.category;
    if (activeCategory !== state.category) { state.category = activeCategory; renderMealTabs(); renderMenu(); }
  }

  function setupLocations() {
    $$('#locations [data-location]').forEach(button => button.addEventListener('click', () => setLocation(button.dataset.location)));
    requestAnimationFrame(() => { setLocation(state.location, false); });
  }

  function signatureItems() {
    return flatten(state.data.categories.signatures).slice(0, 6);
  }

  function renderSignatures() {
    const imageAlts = [
      'Bajun Cajun platter with shrimp jambalaya, sausage and seafood',
      'Bourbon Street Combo with shrimp jambalaya, Andouille sausage and crab cake',
      'Gulf Shores oysters on the half shell with fried sides',
      'Crab cakes with golden baked seafood',
      'Seaside Combo with battered fish and fried shrimp',
      'Gumbo with crawfish, chicken, Andouille sausage and shrimp'
    ];
    $('#signature-track').innerHTML = signatureItems().map((item, index) => `<article class="signature-card" data-card-index="${index}"><img src="assets/opt/${images[index]}" width="900" height="1100" alt="${htmlEscape(imageAlts[index] || item.name + ' signature dish')}" loading="lazy"><div class="card-copy"><p class="kicker">Signature favorite</p><h3>${htmlEscape(item.name)}</h3><div class="card-rule"></div><p class="card-desc">${htmlEscape(item.description)}</p><span class="price">${htmlEscape(formatPrice(item.price))}</span></div></article>`).join('');
    if (!hasGSAP || prefersReduced || !ScrollTrigger) return;
    $$('.signature-card').forEach(card => {
      const image = $('img', card);
      gsap.to(image, { yPercent: 12, scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo($('.card-copy', card), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .8, scrollTrigger: { trigger: card, start: 'top 78%', toggleActions: 'play none none reverse' } });
    });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) setupCardTilt();
  }

  function setupCardTilt() {
    $$('.signature-card').forEach(card => {
      let rx = 0, ry = 0, tx = 0, ty = 0, raf = 0;
      card.addEventListener('pointermove', event => { const rect = card.getBoundingClientRect(); tx = ((event.clientY - rect.top) / rect.height - .5) * -6; ty = ((event.clientX - rect.left) / rect.width - .5) * 7; if (!raf) raf = requestAnimationFrame(loop); });
      card.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
      function loop() { rx += (tx - rx) * .13; ry += (ty - ry) * .13; card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`; raf = Math.abs(rx - tx) + Math.abs(ry - ty) > .02 ? requestAnimationFrame(loop) : 0; }
    });
  }

  function signatureScroll() {
    if (!hasGSAP || prefersReduced || !ScrollTrigger || window.innerWidth < 801) return;
    const track = $('#signature-track');
    const pin = $('.signature-pin');
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
    const horizontal = gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${distance() + window.innerHeight * .35}`, pin: true, scrub: 1, invalidateOnRefresh: true, onUpdate: self => gsap.set('.signature-progress', { scaleX: self.progress }) } });
    if (horizontal.scrollTrigger) horizontal.scrollTrigger.refresh();
  }

  function renderMealTabs() {
    const tabs = $('#meal-tabs');
    const keys = Object.keys(state.data.categories);
    tabs.innerHTML = `<span class="meal-glider" aria-hidden="true"></span>` + keys.map(key => `<button role="tab" aria-selected="${key === state.category}" data-category="${key}">${htmlEscape(state.data.categories[key].label)}</button>`).join('');
    $$('#meal-tabs [data-category]').forEach(button => button.addEventListener('click', () => changeCategory(button.dataset.category)));
    positionMealGlider(false);
  }

  function positionMealGlider(animate = true) {
    const active = $(`#meal-tabs [data-category="${state.category}"]`);
    const glider = $('.meal-glider');
    if (!active || !glider) return;
    const before = Flip && animate ? Flip.getState(glider) : null;
    glider.style.width = `${active.offsetWidth}px`; glider.style.transform = `translateX(${active.offsetLeft}px)`;
    if (before && !prefersReduced) Flip.from(before, { duration: .5, ease: 'back.out(1.45)' });
    active.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
  }

  function changeCategory(category) {
    if (!state.data.categories[category] || (category === 'brunch' && state.location === 'edwardsville')) return;
    const oldRows = $$('.menu-row:not([data-hidden=true])');
    state.category = category;
    if (hasGSAP && oldRows.length && !prefersReduced) gsap.to(oldRows, { opacity: 0, y: 14, stagger: .008, duration: .22, ease: 'power2.in' });
    renderMealTabs();
    window.setTimeout(renderMenu, prefersReduced ? 0 : 140);
  }

  function highlight(text, query) {
    if (!query) return htmlEscape(text);
    const safe = htmlEscape(text); const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escaped})`, 'ig'), '<mark>$1</mark>');
  }

  function renderSectionChips(sections) {
    const chips = $('#section-chips');
    chips.innerHTML = sections.map((section, index) => `<button class="section-chip ${index === 0 ? 'is-active' : ''}" data-section="${htmlEscape(section.title)}">${htmlEscape(section.title)}</button>`).join('');
    $$('.section-chip', chips).forEach(button => button.addEventListener('click', () => {
      const target = document.querySelector(`[data-section-id="${CSS.escape(button.dataset.section)}"]`);
      if (target) { state.lenis ? state.lenis.scrollTo(target, { offset: -190 }) : target.scrollIntoView({ behavior: 'smooth' }); }
    }));
  }

  function renderMenu() {
    const category = state.data.categories[state.category];
    const sections = category.sections;
    const query = state.query.trim().toLowerCase();
    const previousLayout = hasGSAP && Flip && !prefersReduced && $$('.menu-row').length ? Flip.getState($$('.menu-row')) : null;
    renderSectionChips(sections);
    const groups = sections.map((section, sectionIndex) => {
      const rows = section.items.map((item, itemIndex) => {
        const haystack = `${item.name} ${item.description} ${item.tag}`.toLowerCase();
        if (query && !haystack.includes(query)) return '';
        return `<article class="menu-row" data-reveal data-item-name="${htmlEscape(item.name)}"><div class="menu-row-main"><strong class="menu-row-name">${highlight(item.name, query)}</strong><span class="menu-leader"></span><span class="menu-price">${highlight(formatPrice(item.price), query)}</span></div><p class="menu-row-desc">${highlight(item.description, query)}</p></article>`;
      }).join('');
      if (!rows) return '';
      return `<section class="menu-group" data-section-id="${htmlEscape(section.title)}"><div class="menu-group-heading"><h3>${htmlEscape(section.title)}</h3><span></span></div>${rows}</section>`;
    }).join('');
    $('#menu-output').innerHTML = groups || `<div class="empty-state">No dishes found. Try “gumbo”, “crab”, or “beignets”.</div>`;
    const count = query ? $$('.menu-row').length : flatten(category).length;
    $('#menu-status').textContent = query ? `${count} ${count === 1 ? 'dish' : 'dishes'} found` : `${count} dishes`;
    if (hasGSAP && !prefersReduced) {
      const rows = $$('.menu-row'); gsap.fromTo(rows, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .42, stagger: .012, ease: 'power3.out', clearProps: 'transform' });
      if (previousLayout && $$('.menu-row').length) Flip.from(previousLayout, { duration: .58, stagger: .012, ease: 'power3.out', absolute: true, onComplete: () => gsap.set('.menu-row', { clearProps: 'transform' }) });
      setupMenuBatch();
    }
    setupScrollSpy();
  }

  function setupMenuBatch() {
    if (!ScrollTrigger) return;
    ScrollTrigger.batch('.menu-row[data-reveal]', { interval: .08, batchMax: 8, start: 'top 92%', once: true, onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, stagger: .025, duration: .45, ease: 'power3.out', overwrite: true }) });
  }

  function setupScrollSpy() {
    if (!ScrollTrigger || prefersReduced) return;
    $$('.menu-group').forEach(group => ScrollTrigger.create({ trigger: group, start: 'top 35%', end: 'bottom 35%', onToggle: self => { if (self.isActive) { state.activeSection = group.dataset.sectionId; $$('.section-chip').forEach(chip => chip.classList.toggle('is-active', chip.dataset.section === state.activeSection)); } } }));
  }

  function setupSearch() {
    $('#menu-search').addEventListener('input', event => { state.query = event.target.value; renderMenu(); });
  }

  function setupPhotoReveals() {
    if (!hasGSAP || !ScrollTrigger || prefersReduced) { $$('.quality-photo,.reserve-photo').forEach(element => element.style.clipPath = 'inset(0 round 18px)'); return; }
    gsap.to('.quality-photo', { clipPath: 'inset(0 0 0 0 round 18px)', duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: '.quality-section', start: 'top 72%' } });
    gsap.to('.quality-photo img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.quality-section', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.reserve-photo', { clipPath: 'inset(0 0 0 0 round 18px)', duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: '.reserve-section', start: 'top 75%' } });
    gsap.to('.reserve-photo img', { scale: 1.1, ease: 'none', scrollTrigger: { trigger: '.reserve-section', start: 'top bottom', end: 'bottom top', scrub: true } });
    $$('.photo-interlude').forEach(interlude => { gsap.to($('img', interlude), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: interlude, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    gsap.to('.closing-section h2', { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.closing-section', start: 'top bottom', end: 'center center', scrub: 1 } });
  }

  function setupResizeRefresh() {
    let timer = 0;
    window.addEventListener('resize', () => { window.clearTimeout(timer); timer = window.setTimeout(() => { positionMealGlider(false); locationGlider(state.location, false); if (ScrollTrigger) ScrollTrigger.refresh(); }, 200); });
  }

  function setupKeyboardTabs() {
    $$('[role="tablist"]').forEach(list => {
      const tabs = $$('[role="tab"]', list);
      tabs.forEach((tab, index) => tab.addEventListener('keydown', event => {
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + direction + tabs.length) % tabs.length;
        tabs[nextIndex].focus();
        tabs[nextIndex].click();
      }));
    });
  }

  function setupHeroPointerLight() {
    if (prefersReduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const hero = $('.hero');
    let frame = 0;
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        gsap.set('.ambient-one', { x: x * 80, y: y * 50 });
        gsap.set('.ambient-two', { x: x * -50, y: y * -34 });
        gsap.set('.hero-media img', { x: x * -10, y: y * -7 });
      });
    }, { passive: true });
  }

  function setupMobileCarouselProgress() {
    const track = $('#signature-track');
    const progress = $('.signature-progress');
    if (!track || !progress) return;
    const update = () => {
      const max = Math.max(1, track.scrollWidth - track.clientWidth);
      progress.style.transform = `scaleX(${clamp(track.scrollLeft / max, 0, 1) || .01})`;
    };
    track.addEventListener('scroll', update, { passive: true });
    update();
  }

  function setupImageAudit() {
    $$('img').forEach(image => {
      if (!image.hasAttribute('width')) image.setAttribute('width', '1200');
      if (!image.hasAttribute('height')) image.setAttribute('height', '800');
      if (!image.alt) image.alt = 'Gulf Shores Restaurant & Grill';
      image.addEventListener('error', () => image.closest('.photo-interlude,.signature-card,.quality-photo,.reserve-photo')?.classList.add('image-missing'), { once: true });
    });
  }

  function setupAnchorFocus() {
    $$('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      window.setTimeout(() => { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }, 450);
    }));
  }

  function setupRoutePulse() {
    const path = $('.route-line');
    if (!path || !hasGSAP || prefersReduced) return;
    const pulse = document.createElement('span');
    pulse.className = 'route-pulse';
    pulse.setAttribute('aria-hidden', 'true');
    $('.route-wrap').appendChild(pulse);
    gsap.to(pulse, { x: '+=24', opacity: .25, repeat: -1, yoyo: true, duration: 1.15, ease: 'sine.inOut' });
  }

  function setupLocationPersistence() {
    const saved = localStorage.getItem('gs-location');
    if (saved && locations[saved]) state.location = saved;
    window.addEventListener('storage', event => { if (event.key === 'gs-location' && locations[event.newValue]) setLocation(event.newValue); });
  }

  function setupBrunchGuard() {
    $$('#meal-tabs [data-category="brunch"]').forEach(tab => tab.addEventListener('click', event => {
      if (state.location !== 'edwardsville') return;
      event.preventDefault();
      const notice = $('#menu-notice');
      notice.hidden = false;
      notice.textContent = 'Brunch is not available at Edwardsville, IL. Choose Creve Coeur or St. Peters for brunch service.';
      if (hasGSAP && !prefersReduced) gsap.fromTo(notice, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, ease: 'power3.out' });
    }));
  }

  async function init() {
    try {
      const response = await fetch('menu-data.json');
      if (!response.ok) throw new Error(`menu-data.json ${response.status}`);
      state.data = await response.json();
      if (hasGSAP && ScrollTrigger) gsap.registerPlugin(ScrollTrigger, Flip);
      splitHeadline(); setupLenis(); setupCursor(); setupPressFeedback(); setupMagnetic();
      setupLocationPersistence(); setupImageAudit(); setupAnchorFocus(); setupKeyboardTabs();
      renderSignatures(); renderMealTabs(); renderMenu(); setupSearch(); setupLocations();
      setupBrunchGuard();
      heroEntrance(); heroScroll(); headerMotion(); signatureScroll(); setupPhotoReveals(); setupResizeRefresh();
      setupHeroPointerLight(); setupMobileCarouselProgress(); /* route pulse removed: stray dot above THREE SHORES, ONE TABLE */
      if (hasGSAP && ScrollTrigger) { ScrollTrigger.refresh(); window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }); }
      document.body.classList.add('is-ready');
    } catch (error) {
      console.error(error);
      $('#menu-output').innerHTML = '<p class="empty-state">The menu is taking a quick break. Please call your nearest shore.</p>';
    }
  }

  init();
})();
