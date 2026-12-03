'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    Cat = K2Catalogues,
    Forms = K2Forms;
  const { e, link, url, icon } = U;
  const jobsTabs = [
    ['', 'Find School Jobs'],
    ['cv', 'Submit Your CV'],
    ['hire', 'Hire School Staff'],
  ];
  const selectedTab = () =>
    jobsTabs.some(([key]) => key === U.params.get('tab')) ? U.params.get('tab') : '';
  const jobNav = () =>
    `<div class="shell"><nav class="workflow-tabs" aria-label="Recruitment options">${jobsTabs.map(([key, label]) => `<a href="${e(url('jobs', { tab: key }))}" ${selectedTab() === key ? 'aria-current="page"' : ''}>${e(label)}</a>`).join('')}</nav></div>`;
  const faq = () => {
    const records = D.list('faq').filter((item) => item.question && item.answer);
    if (!records.length) return '';
    return `<section id="faq" class="section tight"><div class="shell workflow-faq fade-up"><h2>Frequently asked questions</h2><div class="faq">${records.map((item) => `<details><summary>${e(item.question)}</summary><div class="faq-body"><p>${e(item.answer)}</p></div></details>`).join('')}</div></div></section>`;
  };
  function contact(content) {
    const number = String(content.whatsapp || content.phone || '').replace(/[^0-9]/g, '');
    const phone = number.length === 11 && number.startsWith('0') ? '92' + number.slice(1) : number;
    const whatsapp = /^\d{8,15}$/.test(phone)
      ? `<a class="button secondary" href="https://wa.me/${e(phone)}" target="_blank" rel="noopener noreferrer">${icon('message-circle', 17)} Open WhatsApp</a>`
      : '';
    return (
      U.intro(
        'Contact Us',
        'Discuss a school partnership, ask about our services, or tell us what your school needs.',
      ) +
      `<section class="section tight"><div class="shell contact-layout"><aside class="contact-info fade-up"><h2>Get in touch</h2><dl><div><dt>${icon('map-pin', 17)} Location</dt><dd>${e(content.address)}</dd></div><div><dt>${icon('mail', 17)} Email</dt><dd>${U.contactLink('mailto', content.email)}</dd></div><div><dt>${icon('phone', 17)} Phone</dt><dd>${U.contactLink('tel', content.phone)}</dd></div></dl>${whatsapp}</aside><div class="panel workflow-panel"><h2>Send an inquiry</h2>${Forms.formPanel('contact', { service: U.params.get('service'), type: U.params.get('type') })}</div></div></section>` +
      faq()
    );
  }
  function mount(page, content) {
    if (page === 'contact') return contact(content);
    if (page === 'jobs') {
      const selected = selectedTab();
      if (!selected) return Cat.mount('jobs', jobNav());
      const form = selected === 'cv' ? 'submit-cv' : 'hire-staff';
      const def = Forms.definitions[form];
      return (
        U.intro('School Jobs', 'Find school roles, submit a candidate profile, or request help hiring.') +
        jobNav() +
        `<section class="section tight"><div class="shell workflow-panel panel"><h2>${e(def.title)}</h2><p>${e(def.desc)}</p>${Forms.formPanel(form)}</div></section>`
      );
    }
    if (page === 'resources' || page === 'training') return Cat.mount(page);
    return '';
  }
  const details = { training: 'programme', resources: 'resource', jobs: 'vacancy' };
  const drawerForms = {
    training: { register: 'training-registration', customized: 'customized-training' },
    resources: { request: 'request-resource' },
    jobs: { apply: 'apply-job' },
  };
  let routedDialog;
  function openRoute(page) {
    const key = details[page];
    if (!key) return;
    const id = U.params.get(key);
    const selected = U.params.get('form');
    const form = Object.hasOwn(drawerForms[page], selected) ? drawerForms[page][selected] : null;
    if (!id && !form) return;
    const detail = id ? Cat.detail(page, id) : null;
    if (form) {
      const config = Forms.definitions[form];
      const back = detail
        ? link({ training: 'training-details', jobs: 'job-details' }[page], 'Back to details', 'link', '', {
            id,
          })
        : '';
      routedDialog = U.dialog(
        config.title,
        `<p>${e(config.desc)}</p>${Forms.formPanel(form, { id, kind: U.params.get('kind') })}${back}`,
        true,
        'drawer',
      );
    } else if (detail) {
      routedDialog = U.dialog(detail.title, detail.html, true, page === 'resources' ? '' : 'drawer');
    } else {
      routedDialog = U.dialog(
        'Listing unavailable',
        U.empty('We could not find this listing', 'Browse current listings from this page.', 'file-text'),
      );
    }
    routedDialog.addEventListener(
      'close',
      () => {
        const current = new URL(location.href);
        [key, 'form', 'kind'].forEach((param) => current.searchParams.delete(param));
        history.replaceState(history.state, '', current);
        for (const param of [key, 'form', 'kind']) U.params.delete(param);
        document.getElementById('main')?.focus({ preventScroll: true });
      },
      { once: true },
    );
  }
  function afterRender(page) {
    Cat.update();
    openRoute(page);
    if (location.hash)
      requestAnimationFrame(() => {
        const target = document.getElementById(location.hash.slice(1));
        target?.scrollIntoView();
      });
  }
  function handle(action, target) {
    if (action === 'download') {
      Cat.download(target);
      return true;
    }
    return Cat.handle(action, target);
  }
  window.K2PublicWorkflows = Object.freeze({ mount, afterRender, handle });
})();
