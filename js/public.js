'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    C = K2Config,
    Cat = K2Catalogues;
  const { e, icon, link, btn, image, heading } = U;
  const nav = [
    ['index', 'Home'],
    ['about', 'About Us'],
    ['services', 'Our Services'],
    [
      'training',
      'Training',
      [
        ['training', 'Training Programs'],
        ['training-registration', 'Register for Training'],
        ['customized-training', 'Customized School Training'],
      ],
    ],
    [
      'resources',
      'School Resources',
      [
        ['resources', 'Resource Library'],
        ['resource-category', 'Resource Categories'],
        ['request-resource', 'Request a Resource'],
      ],
    ],
    [
      'jobs',
      'School Jobs',
      [
        ['jobs', 'Browse School Jobs'],
        ['submit-cv', 'Submit Your CV'],
        ['hire-staff', 'Hire School Staff'],
      ],
    ],
    ['clientele', 'Our Clientele'],
    ['contact', 'Contact Us'],
  ];
  const offerings = [
    {
      title: 'Training and Professional Development',
      page: 'training',
      icon: 'graduation-cap',
      image: 'leadership',
      description:
        'Practical workshops and tailored development programs for teachers, school leaders and whole teams.',
    },
    {
      title: 'School Resources and Support',
      page: 'resources',
      icon: 'book-open',
      image: 'planning',
      description:
        'Adaptable teaching materials and school operations templates that help teams spend less time starting from scratch.',
    },
    {
      title: 'School Recruitment and Jobs',
      page: 'jobs',
      icon: 'briefcase-business',
      image: 'team',
      description:
        'Connect schools with education professionals and help candidates find roles that fit their experience.',
    },
  ];
  const serviceList = (content) =>
    offerings.map((entry, index) => ({
      ...entry,
      title: content.services?.[index]?.title || entry.title,
      description: content.services?.[index]?.description || entry.description,
    }));
  const section = (content, kind = '') =>
    `<section class="section ${kind}"><div class="shell">${content}</div></section>`;
  function header(page, content) {
    const social = U.safeSocial(content.social);
    const navigation = nav
      .map(([path, label, children]) =>
        children
          ? `<details class="nav-dropdown"><summary>${e(label)} ${icon('chevron-down', 13)}</summary><div class="dropdown">${children.map(([route, name]) => link(route, name)).join('')}</div></details>`
          : `<a href="${e(U.url(path))}" ${page === path ? 'aria-current="page"' : ''}>${e(label)}</a>`,
      )
      .join('');
    return `<div class="topbar"><div class="shell"><div class="topbar-contact"><span>${icon('phone', 13)} ${U.contactLink('tel', content.phone)}</span><span>${icon('mail', 13)} ${U.contactLink('mailto', content.email)}</span></div><div class="topbar-right"><div class="social">${social}</div><span class="demo-banner">Fictional demo</span></div></div></div><header class="header"><div class="shell">${U.logo()}<button type="button" class="icon-button mobile-toggle" data-action="open-menu" aria-label="Toggle navigation" aria-expanded="false" aria-controls="site-nav">${icon('menu', 22)}</button><nav id="site-nav" aria-label="Main" class="nav">${navigation}</nav>${link('contact', 'Get in touch', 'button primary header-cta', 'arrow-up-right')}</div></header>`;
  }
  function footer(content) {
    return `<footer class="footer"><div class="shell footer-grid"><div>${U.logo()}<p>${e(content.footer || content.company)}</p><div class="social">${U.safeSocial(content.social)}</div></div><div><h3>Explore</h3>${link('about', 'About Us', '')}${link('team', 'Our Team', '')}${link('clientele', 'Our Clientele', '')}${link('testimonials', 'Success Stories', '')}${link('faq', 'Frequently Asked Questions', '')}</div><div><h3>Services</h3>${link('training', 'Professional Development', '')}${link('resources', 'School Resources', '')}${link('jobs', 'School Jobs', '')}${link('hire-staff', 'Hire School Staff', '')}${link('contact', 'Contact Us', '')}</div><div><h3>Stay informed</h3><p>${e(content.address)}</p><p>${U.contactLink('mailto', content.email)}${U.contactLink('tel', content.phone)}</p><form class="newsletter" data-public-form="newsletter" novalidate><input name="email" aria-label="Fictional newsletter email" type="email" placeholder="alex@example.com" required><button type="submit" class="button gold">Subscribe</button></form></div></div><div class="shell footer-bottom"><span>© ${new Date().getFullYear()} ${e(C.brand)}. Demonstration data only.</span><div>${link('privacy', 'Privacy Policy', '')}${link('terms', 'Terms and Conditions', '')}${link('login', 'Demo Admin', '', '', {}, 'admin')}</div></div></footer>`;
  }
  const cards = (entries) => `<div class="card-grid">${entries.join('')}</div>`;
  const serviceCards = (content) =>
    cards(
      serviceList(content).map(
        (entry) =>
          `<article class="card">${image(entry.image, 'Education professionals collaborating')}<div class="card-body"><div class="card-icon">${icon(entry.icon, 22)}</div><h3>${e(entry.title)}</h3><p>${e(entry.description)}</p></div><div class="card-actions">${link(entry.page, 'Explore more', 'link', 'arrow-up-right')}</div></article>`,
      ),
    );
  const listCards = (name, entries) =>
    entries.length
      ? cards(entries.map((record) => Cat.card(name, record)))
      : U.empty('No public listings yet', 'Check back for new additions.', 'clipboard-list');
  const clientele = (limit) => {
    const schools = D.list('schools')
      .filter((item) => item.status === 'Active')
      .slice(0, limit);
    return schools.length
      ? `<div class="clientele-grid">${schools.map((school) => `<div class="client-mark">${Cat.schoolMark(school.name)}<span>${e(school.name)}</span><small>${e(school.city)}</small></div>`).join('')}</div>`
      : U.empty('No active partner schools', 'Partner schools will appear here.', 'building-2');
  };
  const faq = (limit) => {
    const entries = D.list('faq').slice(0, limit);
    return entries.length
      ? `<div class="faq">${entries.map((record) => `<details><summary>${e(record.question)}${icon('chevron-down')}</summary><p>${e(record.answer)}</p></details>`).join('')}</div>`
      : U.empty('No frequently asked questions yet', 'Contact us for help.', 'circle-help');
  };
  let quoteIndex = 0;
  function quote(controls = true, selected) {
    const entries = D.list('testimonials');
    if (!entries.length)
      return U.empty('No testimonials yet', 'Fictional success stories will appear here.', 'handshake');
    quoteIndex = (quoteIndex + entries.length) % entries.length;
    const record = selected || entries[quoteIndex];
    return `<div class="quote-card"><blockquote>“${e(record.quote)}”</blockquote><cite><strong>${e(record.name)}</strong> · ${e(record.designation)}, ${e(record.institution)}</cite></div>${controls ? `<div class="slider-controls"><button type="button" class="icon-button" data-action="testimonial" data-direction="-1" aria-label="Previous testimonial">${icon('arrow-left')}</button><button type="button" class="icon-button" data-action="testimonial" data-direction="1" aria-label="Next testimonial">${icon('arrow-right')}</button><span>${quoteIndex + 1} / ${entries.length}</span></div>` : ''}`;
  }
  const cta = () =>
    `<section class="cta section tight"><div class="shell"><div><h2>What does your school need next?</h2><p>Tell us about your priorities and we’ll help you find a starting point.</p></div>${link('contact', 'Get in touch', 'button gold', 'arrow-up-right')}</div></section>`;
  const benefits = () =>
    cards(
      [
        [
          'target',
          'Practical by design',
          'Use session exercises, planning tools and recruitment criteria in your school’s day-to-day work.',
        ],
        [
          'shield-check',
          'Reviewed for school use',
          'Program materials and templates are structured for clear ownership, simple adaptation and follow-up.',
        ],
        [
          'handshake',
          'Support that fits your team',
          'Plan training around your context and find recruitment support that matches the role you need to fill.',
        ],
      ].map(
        ([glyph, title, description]) =>
          `<article class="panel"><div class="card-icon">${icon(glyph, 22)}</div><h3>${title}</h3><p>${description}</p></article>`,
      ),
    );
  function home(content) {
    const heroTitle =
      content.heroTitle || 'Empowering Educators. Strengthening Schools. Transforming Education.';
    const headline =
      heroTitle === 'Empowering Educators. Strengthening Schools. Transforming Education.'
        ? 'Empowering Educators.<br>Strengthening Schools.<br><span>Transforming Education.</span>'
        : e(heroTitle);
    const services = serviceList(content);
    const stats = Object.entries(content.stats || {});
    const training = Cat.collection('training')
      .filter(Cat.openTraining)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 3);
    const resources = Cat.collection('resources')
      .sort((a, b) => b.downloads - a.downloads)
      .slice(0, 3);
    const jobs = Cat.collection('jobs')
      .filter(D.open)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 3);
    return `<section class="hero"><div class="hero-grid"><div class="hero-copy"><div class="eyebrow">Education consultancy</div><h1>${headline}</h1><p>${e(content.heroDescription)}</p><div class="actions">${link('services', 'Explore our services', 'button gold', 'arrow-right')}${link('contact', 'Get in touch', 'button invert')}</div></div><div class="hero-media">${image('workshop', 'Educators collaborating during a professional development workshop', true)}</div></div></section>
      <nav class="service-strip" aria-label="Core services"><div class="shell">${services.map((entry, index) => `<a href="${e(U.url(entry.page))}">${icon(entry.icon, 20)}<span>${['Professional Development', 'School Resources', 'Recruitment & Jobs'][index]}</span>${icon('arrow-up-right', 14)}</a>`).join('')}</div></nav>
      ${section(heading('How we support schools', 'Find professional development, classroom resources and recruitment support in one place.') + serviceCards(content))}
      ${section(`<div class="split">${image('classroom', 'Education adviser facilitating a discussion')}<div><div class="eyebrow">About ${e(C.brand)}</div><h2>A partner for your school’s next step</h2><p>${e(content.company)}</p><p>${e(content.mission)}</p>${link('about', 'Read more about us', 'button secondary', 'arrow-right')}</div></div>`, 'muted')}
      <section class="section tight stat-band"><div class="shell"><h2>Business impact</h2><p>Fictional figures for the demonstration.</p><div class="stats">${stats.map(([label, value]) => `<div class="stat"><strong data-counter="${e(value)}">${e(Number(value).toLocaleString('en-PK'))}</strong><span>${e(label)}</span></div>`).join('')}</div></div></section>
      ${section(heading('Upcoming training programs', 'Explore scheduled workshops for teachers and school leaders.', link('training', 'View all programs', 'link', 'arrow-right')) + listCards('training', training))}
      ${section(heading('Featured school resources', 'Preview teaching and operations materials and download a sample.', link('resources', 'Browse the library', 'link', 'arrow-right')) + listCards('resources', resources), 'muted')}
      ${section(heading('Latest school jobs', 'Recently posted vacancies from fictional partner schools.', link('jobs', 'Browse school jobs', 'link', 'arrow-right')) + listCards('jobs', jobs))}
      ${section(heading('Why schools work with us') + benefits(), 'muted')}
      ${section(heading('Our clientele', 'Fictional schools and logo placeholders for this demonstration.', link('clientele', 'View clientele', 'link', 'arrow-right')) + clientele(5))}
      ${section(heading('What school teams say', 'Fictional testimonials illustrating common school projects.', link('testimonials', 'Read success stories', 'link', 'arrow-right')) + `<div id="testimonial-slider" aria-live="polite">${quote()}</div>`)}
      ${section(heading('Frequently asked questions', 'Find out how training, downloads and recruitment work.', link('faq', 'View all questions', 'link', 'arrow-right')) + faq(5), 'muted')}
      ${cta()}`;
  }
  const errorPages = {
    403: [
      'Access denied',
      'The requested page is available only to accounts with the appropriate demo permissions.',
    ],
    404: ['Page not found', 'The address may have changed or the listing is no longer public.'],
    500: [
      'Something went wrong',
      'The demonstration couldn’t load this page. Return to the homepage or try again.',
    ],
    maintenance: ['Scheduled maintenance', 'The public site is temporarily paused. Please check back soon.'],
  };
  const errorPage = (page) =>
    U.intro(errorPages[page][0], errorPages[page][1]) +
    section(
      `<div class="actions">${link('index', 'Return home', 'button primary', 'arrow-left')}${link('login', 'Open demo admin', 'button secondary', '', {}, 'admin')}</div>`,
      'tight',
    );
  function markup(page, content) {
    if (page === 'index') return home(content);
    if (Object.hasOwn(CatPages, page)) return Cat.mount(page);
    if (Object.hasOwn(detailPages, page))
      return Cat.detail(detailPages[page], U.params.get('id')) || errorPage('404');
    if (Object.hasOwn(K2Forms.definitions, page)) return K2Forms.formPage(page, content);
    if (Object.hasOwn(errorPages, page)) return errorPage(page);
    if (page === 'about')
      return (
        U.intro('About Us', 'Education consultancy for schools, leaders and educators.') +
        section(
          `<div class="split">${image('leadership', 'School leaders meeting with an education adviser')}<article class="prose"><h2>Who we are</h2><p>${e(content.company)}</p><h2>Our mission</h2><p>${e(content.mission)}</p><h2>Our vision</h2><p>${e(content.vision)}</p>${link('team', 'Meet our team', 'button primary', 'arrow-right')}</article></div>`,
        ) +
        cta()
      );
    if (page === 'team')
      return (
        U.intro('Our Team', 'Meet the fictional education and recruitment specialists behind the demo.', [
          'about',
          'About Us',
        ]) +
        section(
          cards(
            D.list('team').map(
              (entry) =>
                `<article class="panel"><div class="card-icon">${icon('user-round', 22)}</div><h3>${e(entry.name)}</h3>${U.badge(entry.designation, 'teal')}<p>${e(entry.bio)}</p></article>`,
            ),
          ),
          'tight',
        )
      );
    if (page === 'services')
      return (
        U.intro(
          'Our Services',
          'Choose support for your school’s people, classroom practice or day-to-day operations.',
        ) +
        section(serviceCards(content), 'tight') +
        section(heading('How we work with schools') + benefits(), 'muted') +
        cta()
      );
    if (page === 'clientele')
      return (
        U.intro(
          'Our Clientele',
          'These fictional partner schools illustrate the types of institutions served by Key2School.',
        ) +
        section(clientele(Infinity), 'tight') +
        cta()
      );
    if (page === 'testimonials')
      return (
        U.intro(
          'Testimonials and Success Stories',
          'Fictional accounts of school improvement, training and recruitment projects.',
        ) +
        section(
          `<div class="list-grid">${D.list('testimonials')
            .map((record) => quote(false, record))
            .join('')}</div>`,
          'tight',
        )
      );
    if (page === 'resource-category')
      return (
        U.intro('Resource Categories', 'Find materials by their intended use.', [
          'resources',
          'School Resources',
        ]) +
        section(
          cards(
            Cat.categories('resources').map(
              (name) =>
                `<article class="panel"><div class="card-icon">${icon('files', 22)}</div><h3>${e(name)}</h3><p>${Cat.collection('resources').filter((record) => record.category === name).length} resources</p>${link('resources', 'Browse category', 'link', 'arrow-right', { category: name })}</article>`,
            ),
          ),
          'tight',
        )
      );
    if (page === 'faq')
      return (
        U.intro(
          'Frequently Asked Questions',
          'Find answers about programs, resource downloads and the hiring process.',
        ) +
        section(faq(Infinity), 'tight') +
        cta()
      );
    if (page === 'privacy' || page === 'terms')
      return (
        U.intro(
          page === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions',
          'Key2School demonstration terms for fictional use.',
        ) + section(`<div class="prose legal">${e(content[page])}</div>`, 'tight')
      );
    return errorPage('404');
  }
  const CatPages = { training: true, resources: true, jobs: true };
  const detailPages = {
    'training-details': 'training',
    'resource-details': 'resources',
    'job-details': 'jobs',
  };
  function animateStats() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const final = Number(entry.target.dataset.counter);
        const start = performance.now();
        const draw = (now) => {
          const progress = Math.min(1, (now - start) / 600);
          entry.target.textContent = Math.round(final * progress).toLocaleString('en-PK');
          if (progress < 1) requestAnimationFrame(draw);
        };
        requestAnimationFrame(draw);
      }),
    );
    document.querySelectorAll('[data-counter]').forEach((node) => observer.observe(node));
  }
  function render(requested) {
    quoteIndex = 0;
    const content = D.get('content', 'site') || {};
    const page =
      D.get('settings', 'site')?.maintenance && !Object.hasOwn(errorPages, requested)
        ? 'maintenance'
        : requested;
    U.app.innerHTML =
      header(page, content) + `<main id="main">${markup(page, content)}</main>` + footer(content);
    Cat.update();
    animateStats();
  }
  function handle(action, target) {
    if (action === 'open-menu') {
      const open = target.getAttribute('aria-expanded') !== 'true';
      target.setAttribute('aria-expanded', String(open));
      document.getElementById('site-nav').classList.toggle('open', open);
    } else if (action === 'testimonial') {
      quoteIndex += Number(target.dataset.direction);
      const slider = document.getElementById('testimonial-slider');
      slider.innerHTML = quote();
      slider.querySelector('[data-direction="' + Number(target.dataset.direction) + '"]')?.focus();
      U.refreshIcons();
    } else if (action === 'download') Cat.download(target);
    else return Cat.handle(action, target);
    return true;
  }
  window.K2Public = Object.freeze({ render, handle, markup, errorPage });
})();
