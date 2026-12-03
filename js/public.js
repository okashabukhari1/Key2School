'use strict';

(() => {
  const U = K2UI;
  const D = K2DB;
  const C = K2Config;
  const Cat = K2Catalogues;
  const { e, icon, link, btn, image } = U;
  const navigation = [
    ['index', 'Home'],
    ['about', 'About Us'],
    ['services', 'Our Services'],
    ['training', 'Training'],
    ['resources', 'School Resources'],
    ['jobs', 'School Jobs'],
    ['gallery', 'Gallery'],
    ['contact', 'Contact'],
  ];
  const workflowPages = new Set(['training', 'resources', 'jobs', 'contact']);
  const partnerQuery = { type: 'Partnership' };
  const serviceImages = [
    ['workshop', 'Teachers taking part in a professional development workshop', 'graduation-cap'],
    ['planning', 'Teachers planning and preparing classroom materials', 'clipboard-list'],
    ['leadership', 'School leaders reviewing a school improvement plan together', 'target'],
    ['classroom', 'Primary pupils working together in a classroom', 'book-open'],
    ['team', 'Education professionals working together in a school office', 'users'],
    ['concept-reading', 'Illustrative school reading corner concept', 'sparkles'],
  ];
  const process = [
    [
      'Initial Meeting',
      'Discuss your school, the challenges you want to address and the outcomes you’re looking for.',
    ],
    ['Needs Assessment', 'Review current practice and identify the priorities that will make a difference.'],
    ['Customized Proposal', 'Agree on the scope, delivery plan and school team responsibilities.'],
    ['Implementation', 'Deliver the agreed support alongside your teachers and school leadership.'],
    ['Review and Feedback', 'Review progress, gather feedback and agree on practical next steps.'],
  ];
  const errorPages = {
    403: ['Access denied', 'This workspace is available to demo accounts with the relevant permissions.'],
    404: ['Page not found', 'The page may have moved or the listing may have closed.'],
    500: ['Something went wrong', 'Try returning to the homepage to continue browsing.'],
    maintenance: ['Scheduled maintenance', 'The public site is temporarily paused. Please check back soon.'],
  };
  let galleryEntries = [];
  let galleryIndex = 0;
  let galleryTrigger;
  let renderedPage;

  const paragraphs = (value) =>
    String(value || '')
      .trim()
      .split(/\n\s*\n/)
      .filter(Boolean)
      .map((text) => `<p>${e(text)}</p>`)
      .join('');
  const list = (items) => (Array.isArray(items) ? items.filter(Boolean) : []);
  const sectionHeading = (title, description = '', action = '') =>
    `<div class="editorial-heading fade-up"><div><h2>${e(title)}</h2>${description ? `<p>${e(description)}</p>` : ''}</div>${action}</div>`;
  const section = (body, kind = '', id = '') =>
    `<section${id ? ` id="${e(id)}"` : ''} class="editorial-section ${kind}"><div class="shell">${body}</div></section>`;
  const anchor = (id, label, style = 'link', glyph = '') =>
    `<a class="${style}" href="#${e(encodeURIComponent(id))}">${e(label)}${glyph ? icon(glyph) : ''}</a>`;
  const partnerLink = (style = 'button primary') =>
    link('contact', 'Partner With Us', style, '', partnerQuery);
  const legalLink = (id, label, style = '') =>
    `<a class="${style}" href="${e(U.url('legal'))}#${id}">${label}</a>`;

  function header(page) {
    const entries = navigation
      .map(
        ([route, title]) =>
          `<a href="${e(U.url(route))}"${page === route ? ' aria-current="page"' : ''}>${e(title)}</a>`,
      )
      .join('');
    return `<header class="editorial-header" id="site-header"><div class="shell editorial-header-inner">${U.logo()}
      <button class="icon-button editorial-menu-toggle" type="button" id="site-menu-toggle" data-action="open-menu" aria-label="Open navigation" aria-expanded="false" aria-controls="site-nav"><span class="menu-open-icon">${icon('menu', 22)}</span><span class="menu-close-icon">${icon('x', 22)}</span></button>
      <nav id="site-nav" class="editorial-nav" aria-label="Main navigation">${entries}<div class="editorial-mobile-cta">${partnerLink()}</div></nav>
      <div class="editorial-header-cta">${partnerLink()}</div>
    </div></header>`;
  }

  function footer(content) {
    const services = navigation.filter(([route]) =>
      ['services', 'training', 'resources', 'jobs'].includes(route),
    );
    const location = content.location || content.address;
    const links = [
      location ? `<li>${icon('map-pin', 16)}<span>${e(location)}</span></li>` : '',
      content.email ? `<li>${icon('mail', 16)}${U.contactLink('mailto', content.email)}</li>` : '',
      content.phone ? `<li>${icon('phone', 16)}${U.contactLink('tel', content.phone)}</li>` : '',
    ].join('');
    return `<footer class="editorial-footer">
      <div class="shell editorial-footer-grid">
        <div class="editorial-footer-brand">${U.logo()}<p>${e(content.tagline || 'Your Complete Educational Solutions Partner')}</p></div>
        <nav aria-label="Services"><h2>Services</h2>${services.map(([route, label]) => link(route, label, '')).join('')}</nav>
        <nav aria-label="Company"><h2>Company</h2>${link('about', 'About Us', '')}${link('contact', 'Contact', '')}${link('login', 'Demo Admin', '', '', {}, 'admin')}</nav>
        <div><h2>Get in touch</h2><ul class="editorial-footer-contact">${links}</ul><div class="social">${U.safeSocial(content.social)}</div>
          <form class="editorial-newsletter" data-public-form="newsletter" novalidate>
            <label for="newsletter-email">Newsletter</label>
            <div><input name="email" id="newsletter-email" type="email" placeholder="alex@example.com" aria-label="Fictional newsletter email" required><button type="submit" class="button gold small">Subscribe</button></div>
          </form>
        </div>
      </div>
      <div class="shell editorial-footer-bottom"><span>© ${new Date().getFullYear()} Key2School Solutions</span><nav aria-label="Legal information">${legalLink('privacy', 'Privacy Policy')}${legalLink('terms', 'Terms &amp; Conditions')}</nav></div>
    </footer>
    <button type="button" class="button secondary small editorial-top" data-action="back-to-top" aria-label="Back to top">Back to top</button>`;
  }

  const callToAction = (title, description) =>
    section(
      `<div class="editorial-cta-inner fade-up"><div><span class="editorial-rule line-reveal" aria-hidden="true"></span><h2>${e(title)}</h2><p>${e(description)}</p></div>${partnerLink('button gold')}</div>`,
      'editorial-cta',
    );

  function home(content) {
    const defaultTitle = 'Empowering Educators. Strengthening Schools.';
    const heroTitle = content.heroTitle || defaultTitle;
    const heroCopy =
      content.heroDescription ||
      'Training, academic consultancy, teaching materials and recruitment support for schools and educators across Pakistan.';
    const services = list(content.services);
    const headline =
      heroTitle === defaultTitle
        ? '<span>Empowering Educators.</span> <span>Strengthening Schools.</span>'
        : e(heroTitle);
    return `<section class="editorial-hero"><div class="shell editorial-hero-grid">
      <div class="editorial-hero-copy">
        <p class="editorial-hero-tagline fade-in">${e(content.tagline || 'Your Complete Educational Solutions Partner')}</p>
        <h1 class="fade-up">${headline}</h1>
        <p class="editorial-hero-description fade-in">${e(heroCopy)}</p>
        <div class="actions editorial-hero-actions stagger-reveal">${link('services', 'Explore Our Services', 'button primary', '')}${partnerLink('button secondary')}</div>
        <span class="editorial-rule line-reveal" aria-hidden="true"></span>
      </div>
      <div class="editorial-hero-photo image-reveal">${image('workshop', 'A facilitator leads an interactive teacher development workshop', true)}</div>
    </div></section>
    ${
      services.length
        ? section(
            sectionHeading(
              'How we support schools',
              '',
              link('services', 'Explore all services', 'link', ''),
            ) +
              `<div class="editorial-services-index stagger-reveal">${services
                .map(
                  (entry, index) =>
                    `<a class="editorial-service-index-item" href="${e(U.url('services'))}#${e(encodeURIComponent(entry.id || 'services'))}">${icon(serviceImages[index % serviceImages.length][2], 23)}<h3>${e(entry.title)}</h3></a>`,
                )
                .join('')}</div>`,
            '',
            'services',
          )
        : ''
    }
    ${featuredTraining()}
    ${section(`<div class="editorial-feature-pair">${featuredResources()}${featuredJobs()}</div>`)}
    ${callToAction('How can we help your school?', 'Tell us what you would like to improve, and we can discuss the support your team needs.')}`;
  }

  const cardGrid = (type, records) =>
    `<div class="card-grid editorial-catalogue-cards stagger-reveal">${records.map((record) => Cat.card(type, record)).join('')}</div>`;

  function featuredTraining() {
    const training = Cat.collection('training')
      .filter(Cat.openTraining)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .slice(0, 3);
    const heading = sectionHeading(
      'Upcoming training programmes',
      '',
      link('training', 'View all training', 'link', ''),
    );
    return section(
      heading +
        (training.length
          ? cardGrid('training', training)
          : `<p>Browse the training catalogue or ask about a workshop tailored to your school.</p>${link('training', 'Explore training programmes', 'button secondary', '')}`),
      'editorial-ivory',
      'featured-training',
    );
  }

  function featuredResources() {
    const resources = Cat.collection('resources')
      .filter((record) => record.id !== 'RES-005')
      .sort((a, b) => Number(b.downloads) - Number(a.downloads))
      .slice(0, 3);
    return `<div class="editorial-feature-column fade-up"><h2>Featured school resources</h2>
      <ul class="editorial-feature-list">${resources
        .map(
          (record) =>
            `<li><span class="editorial-feature-icon">${icon('file-text', 19)}</span><div><h3>${link('resource-details', record.title, '', '', { id: record.id })}</h3><p>${e(record.category)} · ${e(record.format)}</p></div>${link('resource-details', 'Preview', 'link', '', { id: record.id })}</li>`,
        )
        .join('')}</ul>${link('resources', 'Browse the resource library', 'link', '')}</div>`;
  }

  function featuredJobs() {
    const jobs = Cat.collection('jobs')
      .filter(D.open)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 3);
    return `<div class="editorial-feature-column fade-up"><h2>Latest school jobs</h2>
      <ul class="editorial-feature-list">${jobs
        .map(
          (record) =>
            `<li><span class="editorial-feature-icon">${icon('briefcase-business', 19)}</span><div><h3>${link('job-details', record.title, '', '', { id: record.id })}</h3><p>${e(record.city)} · ${e(record.type)}</p></div>${link('job-details', 'View job', 'link', '', { id: record.id })}</li>`,
        )
        .join('')}</ul>${link('jobs', 'Browse school jobs', 'link', '')}</div>`;
  }

  function editorialIntro(label, title, description = '') {
    return `<section class="editorial-page-intro"><div class="shell"><nav class="editorial-breadcrumb" aria-label="Breadcrumb">${link('index', 'Home', '')}<span aria-current="page">${e(label)}</span></nav><h1 class="fade-up">${e(title)}</h1>${description ? `<p class="fade-in">${e(description)}</p>` : ''}<span class="editorial-rule line-reveal" aria-hidden="true"></span></div></section>`;
  }

  function about(content) {
    const values = list(content.values);
    const founder = content.founder;
    return (
      editorialIntro('About Us', 'About Key2School Solutions') +
      section(`<div class="editorial-split editorial-about-intro">
        <div class="editorial-split-photo image-reveal">${image('leadership', 'School leaders discussing academic improvement')}</div>
        <div class="editorial-prose fade-up"><h2>Who we are</h2>${paragraphs(content.company)}${link('services', 'Explore Our Services', 'link', '')}</div>
      </div>`) +
      (founder?.name ? founderSection(founder) : '') +
      section(`<div class="editorial-purpose stagger-reveal">
        <article><span class="editorial-rule line-reveal" aria-hidden="true"></span><h2>Our mission</h2>${paragraphs(content.mission)}</article>
        <article><span class="editorial-rule line-reveal" aria-hidden="true"></span><h2>Our vision</h2>${paragraphs(content.vision)}</article>
      </div>`) +
      (values.length
        ? section(
            sectionHeading('Our values') +
              `<div class="editorial-values stagger-reveal">${values
                .map((value) => `<article><h3>${e(value.title)}</h3><p>${e(value.description)}</p></article>`)
                .join('')}</div>`,
            'editorial-ivory',
          )
        : '') +
      section(
        sectionHeading('How we work', content.approach) +
          processTimeline() +
          link('services', 'See our consultancy services', 'link', ''),
      ) +
      verifiedSections() +
      callToAction(
        'Let’s talk about your school',
        'Tell us about your team and what you’d like to work on together.',
      )
    );
  }

  function founderSection(founder) {
    const portrait =
      founder.image && C.images.includes(founder.image)
        ? image(founder.image, founder.name)
        : `<div class="editorial-portrait-placeholder"><span class="editorial-portrait-icon" aria-hidden="true">${icon('user-round', 44)}</span><span>Founder portrait placeholder</span></div>`;
    return section(
      `<div class="editorial-founder">
      <div class="editorial-founder-portrait image-reveal">${portrait}</div>
      <article class="editorial-prose fade-up">
        <h2>${e(founder.name)}</h2><p class="editorial-founder-role">${e(founder.designation)}</p>
        ${paragraphs(founder.bio)}
        ${founder.quote ? `<blockquote>“${e(founder.quote)}”</blockquote>` : ''}
      </article>
    </div>`,
      'editorial-ivory',
      'founder',
    );
  }

  function verifiedSections() {
    const schools = D.list('schools').filter(
      (record) => record.verified === true && record.status === 'Active',
    );
    const testimonials = D.list('testimonials').filter((record) => record.approved === true);
    return (
      (schools.length
        ? section(
            sectionHeading('Our clientele') +
              `<ul class="editorial-clientele stagger-reveal">${schools
                .map(
                  (school) =>
                    `<li>${Cat.schoolMark(school.name)}<strong>${e(school.name)}</strong>${school.city ? `<span>${e(school.city)}</span>` : ''}</li>`,
                )
                .join('')}</ul>`,
            'editorial-ivory',
            'clientele',
          )
        : '') +
      (testimonials.length
        ? section(
            sectionHeading('Testimonials') +
              `<div class="editorial-purpose editorial-testimonials stagger-reveal">${testimonials
                .map(
                  (record) =>
                    `<figure><blockquote>“${e(record.quote)}”</blockquote><figcaption><strong>${e(record.name)}</strong><span>${e([record.designation, record.institution].filter(Boolean).join(', '))}</span></figcaption></figure>`,
                )
                .join('')}</div>`,
            '',
            'testimonials',
          )
        : '')
    );
  }

  function servicesPage(content) {
    const services = list(content.services);
    return (
      editorialIntro(
        'Our Services',
        'Services for schools and educators',
        'Explore support for teaching, academic planning, school improvement, resources, recruitment and creative learning spaces.',
      ) +
      section(
        `<div class="editorial-services-grid stagger-reveal">${services.map(serviceCard).join('')}</div>`,
        '',
        'services',
      ) +
      section(
        sectionHeading('How we work with schools') + processTimeline(),
        'editorial-ivory',
        'consultancy',
      ) +
      section(
        sectionHeading(
          'Creative learning spaces',
          'Explore illustrated school environments and photos.',
          link('gallery', 'View gallery', 'button secondary'),
        ),
        '',
        'gallery',
      ) +
      callToAction(
        'Discuss your school’s priorities',
        'Let us know where you need support and we can plan the next step together.',
      )
    );
  }

  function serviceCard(entry, index) {
    const [photo, alt, glyph] = serviceImages[index % serviceImages.length];
    const details = Array.isArray(entry.details)
      ? `<ul>${entry.details.map((detail) => `<li>${e(detail)}</li>`).join('')}</ul>`
      : paragraphs(entry.details);
    const picture = C.images.includes(photo) ? image(photo, alt) : icon(glyph, 48);
    return `<article class="editorial-service-card" id="${e(entry.id || 'service-' + (index + 1))}">
      <div class="editorial-service-photo">${picture}</div>
      <div class="editorial-service-body">
        <span class="editorial-service-line" aria-hidden="true"></span>
        <h2>${e(entry.title)}</h2><p>${e(entry.description)}</p>
        <div class="editorial-service-actions">
          ${details ? `<details class="editorial-service-details"><summary>Service details </summary><div class="editorial-details-content">${details}</div></details>` : ''}
          ${link('contact', 'Request This Service', 'link', '', { service: entry.id || entry.title })}
        </div>
      </div>
    </article>`;
  }

  const processTimeline = () =>
    `<ol class="editorial-process stagger-reveal">${process
      .map(
        ([title, description], index) =>
          `<li><span class="editorial-process-marker" aria-hidden="true">${index + 1}</span><h3>${title}</h3><p>${description}</p></li>`,
      )
      .join('')}</ol>`;

  function gallerySection(content) {
    galleryEntries = list(content.gallery).filter(
      (record) =>
        C.images.includes(record.image) ||
        /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(record.photo || ''),
    );
    if (!galleryEntries.length)
      return section(U.empty('No photos yet', 'Published photos will appear here.', 'images'));
    const creativeService = list(content.services).find((record) =>
      /creative/i.test(record.id + ' ' + record.title),
    );
    return section(
      sectionHeading('Photos and concepts', 'Illustrative concepts are identified in their captions.') +
        `<div class="editorial-gallery stagger-reveal">${galleryEntries
          .map(
            (record, index) =>
              `<button type="button" class="editorial-gallery-item" data-action="gallery-open" data-index="${index}" aria-label="View ${e(record.title)}"><span class="editorial-gallery-photo">${U.galleryImage(record)}</span><span class="editorial-gallery-label">${e(record.title)}</span></button>`,
          )
          .join('')}</div>` +
        link('contact', 'Request This Service', 'button secondary', '', {
          service: creativeService?.id || 'creative',
        }),
      '',
      'gallery',
    );
  }

  function openGallery(index, trigger, direction) {
    const wasOpen = document.getElementById('dialog').open;
    galleryIndex = (index + galleryEntries.length) % galleryEntries.length;
    const entry = galleryEntries[galleryIndex];
    if (trigger) galleryTrigger = trigger;
    const controls =
      galleryEntries.length > 1
        ? `<div class="editorial-gallery-controls"><span role="status">${galleryIndex + 1} of ${galleryEntries.length}</span><div>${btn('Previous', 'gallery-move', 'button secondary small', '', { direction: -1 })}${btn('Next', 'gallery-move', 'button secondary small', '', { direction: 1 })}</div></div>`
        : '';
    const dialog = U.dialog(
      entry.title,
      `<figure class="editorial-lightbox-image">${U.galleryImage(entry)}<figcaption><strong>${entry.photo ? 'Gallery photo' : 'Illustrative concept'}</strong>${entry.description ? `<p>${e(entry.description)}</p>` : ''}</figcaption></figure>${controls}`,
      true,
    );
    dialog.classList.add('editorial-lightbox');
    if (direction) {
      dialog.querySelector(`[data-direction="${direction}"]`)?.focus({ preventScroll: true });
    } else {
      dialog.querySelector('header button')?.focus({ preventScroll: true });
    }
    if (!wasOpen)
      dialog.addEventListener(
        'close',
        () => {
          dialog.classList.remove('editorial-lightbox');
          if (galleryTrigger?.isConnected) galleryTrigger.focus({ preventScroll: true });
          galleryTrigger = undefined;
        },
        { once: true },
      );
  }

  function legalPage(content) {
    return (
      editorialIntro('Legal Information', 'Legal Information') +
      section(`<div class="editorial-legal-layout"><nav class="editorial-legal-nav" aria-label="Legal sections">${anchor('privacy', 'Privacy Policy', '', '')}${anchor('terms', 'Terms & Conditions', '', '')}</nav>
        <div class="editorial-prose editorial-legal-copy">
          <article id="privacy" tabindex="-1"><h2>Privacy Policy</h2>${paragraphs(content.privacy)}</article>
          <article id="terms" tabindex="-1"><h2>Terms &amp; Conditions</h2>${paragraphs(content.terms)}</article>
        </div></div>`)
    );
  }

  function errorPage(page) {
    const [title, description] = errorPages[page] || errorPages[404];
    return (
      editorialIntro(title, title, description) +
      section(
        `<div class="actions">${link('index', 'Return to Home', 'button primary', '')}${link('contact', 'Contact Us', 'button secondary')}</div>`,
      )
    );
  }

  function markup(page, content) {
    if (page === 'index') return home(content);
    if (page === 'about') return about(content);
    if (page === 'services') return servicesPage(content);
    if (page === 'gallery')
      return (
        editorialIntro('Gallery', 'Gallery', 'Explore school photos and creative learning spaces.') +
        gallerySection(content)
      );
    if (page === 'legal') return legalPage(content);
    if (Object.hasOwn(errorPages, page)) return errorPage(page);
    if (workflowPages.has(page)) return window.K2PublicWorkflows.mount(page, content);
    return errorPage('404');
  }

  function updateScrollState() {
    document.getElementById('site-header')?.classList.toggle('is-scrolled', window.scrollY > 8);
    document.querySelector('.editorial-top')?.classList.toggle('is-visible', window.scrollY > 560);
  }

  function setMenu(open) {
    const toggle = document.getElementById('site-menu-toggle');
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.getElementById('site-nav').classList.toggle('is-open', open);
  }

  function scrollToHash() {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    if (id) {
      const target = document.getElementById(id);
      if (!target) return;
      requestAnimationFrame(() => {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    }
  }

  function render(requested) {
    const content = D.get('content', 'site') || {};
    const page =
      D.get('settings', 'site')?.maintenance && !Object.hasOwn(errorPages, requested)
        ? 'maintenance'
        : requested;
    const firstRender = renderedPage !== page;
    renderedPage = page;
    galleryEntries = [];
    document.documentElement.classList.add('editorial-public');
    U.app.innerHTML = header(page) + `<main id="main">${markup(page, content)}</main>` + footer(content);
    window.K2PublicWorkflows?.afterRender(page);
    updateScrollState();
    if (firstRender && location.hash) scrollToHash();
  }

  function handle(action, target) {
    if (action === 'open-menu') {
      setMenu(target.getAttribute('aria-expanded') !== 'true');
    } else if (action === 'back-to-top') {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
      document.querySelector('#site-header .brand')?.focus({ preventScroll: true });
    } else if (action === 'gallery-open' && galleryEntries.length) {
      openGallery(Number(target.dataset.index), target);
    } else if (action === 'gallery-move' && galleryEntries.length) {
      const direction = Number(target.dataset.direction);
      openGallery(galleryIndex + direction, undefined, direction);
    } else if (window.K2PublicWorkflows?.handle(action, target)) {
      return true;
    } else if (action === 'download') {
      Cat.download(target);
    } else {
      return false;
    }
    return true;
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  matchMedia('(max-width: 1030px)').addEventListener('change', () => setMenu(false));
  document.addEventListener('click', (event) => {
    const toggle = document.getElementById('site-menu-toggle');
    if (toggle?.getAttribute('aria-expanded') === 'true' && !event.target.closest('#site-header'))
      setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    const toggle = document.getElementById('site-menu-toggle');
    if (
      event.key === 'Escape' &&
      toggle?.getAttribute('aria-expanded') === 'true' &&
      !document.getElementById('dialog').open
    ) {
      setMenu(false);
      toggle.focus();
    }
    if (galleryEntries.length < 2 || !document.querySelector('.editorial-lightbox[open]')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      openGallery(galleryIndex + direction, undefined, direction);
    }
  });

  window.K2Public = Object.freeze({ render, handle, markup, errorPage });
})();
