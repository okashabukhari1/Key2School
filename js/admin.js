'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    S = K2AdminSchema,
    R = K2AdminRecords,
    P = K2AdminProfiles,
    Reports = K2Reports;
  const { e, icon, link, btn, badge } = U;
  const pages = {
    dashboard: [
      'Dashboard',
      'Track training, resources, recruitment and school support from one workspace.',
      'layout-dashboard',
    ],
    training: [
      'Training Management',
      'Manage programmes, trainers, registrations and attendance.',
      'graduation-cap',
    ],
    resources: [
      'Resource Management',
      'Organize educational materials and track requests and downloads.',
      'book-open',
    ],
    jobs: [
      'Jobs & Candidates',
      'Manage vacancies and follow candidates through recruitment.',
      'briefcase-business',
    ],
    schools: [
      'Schools & Inquiries',
      'Review partnerships and requests from schools and education professionals.',
      'building-2',
    ],
    content: [
      'Website Content',
      'Manage the current content of the Key2School Solutions website.',
      'panels-top-left',
    ],
    settings: ['Settings', 'Manage the workspace, demo access and activity records.', 'settings'],
  };
  const navigation = Object.entries(pages).map(([page, [label, , glyph]]) => [page, label, glyph]);
  const permissions = [
    ['dashboard', 'Dashboard'],
    ['training', 'Training programmes and trainers'],
    ['registrations', 'Training registrations and attendance'],
    ['resources', 'Resources and downloads'],
    ['categories', 'Listing categories'],
    ['jobs', 'Vacancies'],
    ['candidates', 'Candidate database'],
    ['recruitment', 'Recruitment pipeline'],
    ['schools', 'Partner schools'],
    ['inquiries', 'Inquiry inbox'],
    ['content', 'Website content and publication'],
    ['reports', 'Module reporting'],
    ['users', 'Users and roles'],
    ['audit-logs', 'Activity logs'],
    ['settings', 'General settings'],
  ];
  const manageRecruitment = () => D.allowed('candidates') || D.allowed('recruitment');
  const groups = {
    training: [
      ['programmes', 'Training Programmes', 'training'],
      ['registrations', 'Registrations', 'registrations'],
      ['trainers', 'Trainers', 'training'],
      ['attendance', 'Attendance', 'registrations'],
      [
        'reports',
        'Reports',
        () => D.allowed('reports') && (D.allowed('training') || D.allowed('registrations')),
      ],
    ],
    resources: [
      ['library', 'All Resources', 'resources'],
      ['categories', 'Categories', 'categories'],
      ['requests', 'Resource Requests', 'inquiries'],
      ['downloads', 'Download Statistics', 'resources'],
    ],
    jobs: [
      ['vacancies', 'Job Vacancies', 'jobs'],
      ['candidates', 'Candidate Database', 'candidates'],
      ['applications', 'Job Applications', () => D.allowed('jobs') || manageRecruitment()],
      ['pipeline', 'Recruitment Pipeline', 'recruitment'],
      ['interviews', 'Interviews', manageRecruitment],
      ['placements', 'Placements', manageRecruitment],
    ],
    schools: [
      ['partners', 'Partner Schools', 'schools'],
      ['general', 'General Inquiries', 'inquiries'],
      ['consultancy', 'Consultancy Requests', 'inquiries'],
      ['customized-training', 'Customized Training', 'inquiries'],
      ['recruitment', 'Staff Recruitment Requests', 'inquiries'],
      ['creative', 'Creative Solution Requests', 'inquiries'],
    ],
    content: [
      ['homepage', 'Homepage', 'content'],
      ['company', 'Company Profile', 'content'],
      ['services', 'Services', 'content'],
      ['founder', 'Founder', 'content'],
      ['gallery', 'Gallery', 'content'],
      ['testimonials', 'Testimonials', 'content'],
      ['faq', 'FAQs', 'content'],
      ['clientele', 'Clientele', 'content'],
    ],
    settings: [
      ['general', 'General Settings', 'settings'],
      ['users', 'Users', 'users'],
      ['roles', 'Roles and Permissions', 'users'],
      ['activity', 'Activity Logs', 'audit-logs'],
      ['demo-data', 'Demo Data Management', 'settings'],
    ],
  };
  const tabsFor = (page) =>
    (groups[page] || []).filter(([, , scope]) => (typeof scope === 'function' ? scope() : D.allowed(scope)));
  const canOpen = (page) => (page === 'dashboard' ? D.allowed(page) : Boolean(tabsFor(page).length));
  const inquiryTypes = {
    general: ['General', 'Partnership'],
    consultancy: ['Consultancy'],
    'customized-training': ['Training'],
    creative: ['Creative'],
  };
  const narrowScreen = matchMedia('(max-width: 970px)');
  let route = 'dashboard';
  let tab = '';
  let activeTab = '';
  const adminLink = (page, label, style = 'link', glyph = '', values = {}) =>
    link(page, label, style, glyph, values, 'admin');
  const login = () => {
    const accounts = D.list('users').filter((user) => user.status === 'Active');
    const fallback =
      accounts.find((user) => D.get('roles', user.roleId)?.modules.includes('*'))?.id || accounts[0]?.id;
    U.app.innerHTML = `<main id="main" class="login-layout"><aside class="login-aside">${U.logo()}<div><div class="eyebrow">Key2School Solutions</div><h1>Manage your school support programmes.</h1><p>One workspace for professional development, school resources and recruitment.</p></div>${link('index', 'Return to public site', 'button invert', '')}</aside><section class="login-content"><div class="login-panel"><div class="card-icon">${icon('shield-check', 25)}</div><h2>Sign in to the demo</h2><p>Choose a fictional account to explore the workspace and its permissions.</p><form class="form-grid" data-admin-form="login" novalidate><div class="notice danger full" data-form-error hidden role="alert"></div>${U.field({ name: 'account', label: 'Demo account', options: accounts.map((user) => ({ value: user.id, label: user.name + ' · ' + (D.get('roles', user.roleId)?.name || 'Role') })), required: true, wide: true }, { account: fallback })}<button class="button primary full" type="submit">Enter demo workspace </button></form><p class="notice">Simulated sign-in. No password or real credentials are required.</p></div></section></main>`;
  };
  function sidebar() {
    const menu = navigation
      .filter(([page]) => canOpen(page))
      .map(
        ([page, label, glyph]) =>
          `<a class="side-link ${page === route ? 'active' : ''}" ${page === route ? 'aria-current="page"' : ''} href="${e(U.url(page, {}, 'admin'))}">${icon(glyph, 17)}${e(label)}</a>`,
      )
      .join('');
    return `<aside class="sidebar" id="admin-sidebar">${U.logo('admin')}<nav aria-label="Admin navigation">${menu || '<p class="sidebar-group">No modules assigned</p>'}</nav><div class="sidebar-bottom">${link('index', 'View public website', 'side-link', '')}</div></aside>`;
  }
  function topbar(user) {
    const unread = D.allowed('inquiries')
      ? D.list('inquiries').filter((entry) => entry.status === 'New').length
      : 0;
    const initial = String(user.name || 'A')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((piece) => piece[0])
      .join('');
    return `<header class="admin-topbar"><div class="admin-top-start"><button class="icon-button admin-menu-toggle" type="button" data-action="admin-menu" aria-expanded="${String(!narrowScreen.matches)}" aria-controls="admin-sidebar" aria-label="Toggle sidebar">${icon('panel-left')}</button><button class="global-search" type="button" data-action="global-search">${icon('search', 17)} <span>Search workspace</span><kbd>/</kbd></button></div><div class="admin-top-end"><button type="button" class="icon-button notification-button" data-action="notifications" aria-label="Notifications${unread ? ' (' + unread + ' new inquiries)' : ''}">${icon('bell')}${unread ? '<span></span>' : ''}</button><details class="admin-account"><summary><span class="avatar">${e(initial)}</span><span class="account-name"><strong>${e(user.name)}</strong><small>${e(user.role.name)}</small></span></summary><div class="dropdown">${D.allowed('settings') ? adminLink('settings', 'Account settings') : ''}${adminLink('login', 'Switch demo account')}${btn('Sign out', 'logout', 'button secondary small', '')}</div></details></div></header>`;
  }
  const quick = () => {
    const options = [
      ['training', 'Add program'],
      ['jobs', 'Add vacancy'],
      ['resources', 'Add resource'],
    ].filter(([store]) => D.allowed(store));
    return options.length
      ? `<div class="actions">${options.map(([store, title]) => btn(title, 'record-edit', store === options[0][0] ? 'button primary small' : 'button secondary small', 'plus', { store })).join('')}</div>`
      : '';
  };
  const navTabs = (entries, current) =>
    `<nav class="admin-tabs" aria-label="Section">${entries.map(([value, label]) => `<a href="${e(U.url(route, { tab: value }, 'admin'))}" ${value === current ? 'aria-current="page"' : ''}>${e(label)}</a>`).join('')}</nav>`;
  const contentRecord = () => D.get('content', 'site') || {};
  const editButton = (section, label = 'Edit', id) =>
    btn(label, 'edit-content', 'button secondary small', id ? 'pencil' : 'plus', { section, id: id || '' });
  const contentLists = {
    services: ['Official services', 'Edit service titles, summaries and expandable details.'],
    gallery: [
      'Website gallery',
      'Upload photos or choose an illustration. Published images appear on the Gallery page in this browser.',
    ],
  };
  function contentBody(section) {
    const content = contentRecord();
    if (section === 'testimonials' || section === 'faq') return R.mount(section);
    if (section === 'clientele') {
      const schools = D.list('schools');
      return `<section class="panel"><div class="admin-section-title"><div><h2>Clientele publication</h2><p>Mark only confirmed partner schools for display on the public website.</p></div></div>${U.table(
        [
          { label: 'School', value: (record) => record.name },
          { label: 'City', value: (record) => record.city },
          {
            label: 'Publication',
            html: (record) =>
              badge(
                record.verified === true ? 'Verified' : 'Demo only',
                record.verified === true ? 'success' : '',
              ),
          },
          {
            label: 'Action',
            html: (record) =>
              btn('Edit verification', 'edit-content', 'button secondary small', 'pencil', {
                section,
                id: record.id,
              }),
          },
        ],
        schools,
        'Clientele publication',
      )}</section>`;
    }
    if (Object.hasOwn(contentLists, section)) {
      const [title, description] = contentLists[section];
      const rows = (content[section] || []).map((entry, index) => ({
        ...entry,
        key: entry.id || String(index),
      }));
      return `<section class="panel"><div class="admin-section-title"><div><h2>${e(title)}</h2><p>${e(description)}</p></div>${section === 'gallery' ? editButton(section, 'Add photo') : ''}</div>${U.table(
        [
          ...(section === 'gallery'
            ? [
                {
                  label: 'Image',
                  html: (record) => `<span class="admin-gallery-thumbnail">${U.galleryImage(record)}</span>`,
                },
              ]
            : []),
          { label: 'Title', value: (record) => record.title },
          { label: 'Description', value: (record) => record.description },
          {
            label: 'Actions',
            html: (record) =>
              editButton(section, 'Edit', record.key) +
              (section === 'gallery'
                ? btn('Remove', 'remove-concept', 'button secondary small', 'trash-2', { id: record.key })
                : ''),
          },
        ],
        rows,
        title,
      )}</section>`;
    }
    const sections = section === 'company' ? ['company', 'contact', 'legal'] : [section];
    return `<div class="content-grid">${sections
      .map((key) => {
        const [title, , preview] = S.contentFields[key];
        return `<section class="panel cms-summary"><h2>${e(title)}</h2><p>${e(preview(content))}</p>${editButton(key, 'Edit content')}</section>`;
      })
      .join('')}</div>`;
  }
  const galleryImages = () =>
    [
      ...new Set([
        ...(K2Config.galleryImages || []),
        ...(K2Config.images || []),
        ...(contentRecord().gallery || []).map((entry) => entry.image),
      ]),
    ].filter((image) => /^[a-z0-9-]+$/i.test(image));
  function editor(key, id) {
    if (!D.allowed('content')) return;
    const asset = contentRecord();
    let title;
    let fields;
    let prefill;
    if (key === 'clientele') {
      const record = D.get('schools', id);
      if (!record) return U.toast('This school is no longer available.', true);
      title = 'Clientele publication';
      fields = [S.field('verified', 'Verify ' + record.name + ' for public display', { type: 'checkbox' })];
      prefill = record;
    } else if (Object.hasOwn(contentLists, key)) {
      const entries = asset[key] || [];
      const record = id ? entries.find((entry, index) => (entry.id || String(index)) === id) : null;
      if (id && !record) return U.toast('This content is no longer available.', true);
      title = key === 'services' ? 'Edit service' : id ? 'Edit gallery photo' : 'Add gallery photo';
      fields =
        key === 'gallery'
          ? [
              S.required('title', 'Title', { placeholder: 'e.g. Teacher workshop in Karachi' }),
              S.required('description', 'Description', {
                type: 'textarea',
                placeholder: 'e.g. Teachers sharing classroom activities during a workshop.',
              }),
            ]
          : [
              S.required('title', 'Title', { placeholder: 'e.g. School Leadership Support' }),
              S.text('description', 'Description', true),
            ];
      if (key === 'services') fields.push(S.text('details', 'Expanded details, one item per line', true));
      else
        fields.push(
          S.required('alt', 'Image description for screen readers'),
          S.field('upload', 'Upload photo', {
            type: 'file',
            accept: 'image/jpeg,image/png,image/webp',
            hint: 'JPG, PNG or WebP, up to 8 MB. You can also choose an existing illustration.',
          }),
          S.field('image', 'Built-in illustration', {
            options: galleryImages(),
            empty: record ? 'Keep current image' : 'Choose an illustration',
          }),
        );
      prefill = {
        ...record,
        image: record?.image,
        details: record?.details?.join('\n'),
      };
    } else {
      const config = S.contentFields[key];
      if (!Object.hasOwn(S.contentFields, key)) return;
      [title, fields] = config;
      prefill = key === 'founder' ? asset.founder || {} : { ...asset, ...asset.social };
      if (key === 'company') {
        const values = asset.values || [];
        fields = [
          ...fields,
          ...values.flatMap((entry, index) => [
            S.required('valueTitle' + index, 'Value ' + (index + 1) + ' name'),
            S.text('valueDescription' + index, 'Value ' + (index + 1) + ' description', true),
          ]),
        ];
        values.forEach((entry, index) => {
          prefill['valueTitle' + index] = entry.title;
          prefill['valueDescription' + index] = entry.description;
        });
      }
    }
    const preview =
      key === 'gallery'
        ? `<figure class="admin-gallery-preview full"><figcaption>Image preview</figcaption><div data-gallery-preview>${id ? U.galleryImage(prefill) : ''}</div><p data-gallery-feedback role="status">${id ? 'Current published photo' : 'Choose a photo or illustration to preview it.'}</p></figure>`
        : '';
    const dialog = U.dialog(
      title,
      `<form class="form-grid" data-admin-form="content" data-section="${e(key)}" data-id="${e(id || '')}" novalidate><div class="notice danger full" data-form-error role="alert" hidden></div>${fields.map((spec) => U.field(spec, key === 'gallery' && spec.name === 'image' ? {} : prefill)).join('')}${preview}<button type="submit" class="button primary full">Publish changes</button></form>`,
      true,
      'drawer',
    );
    if (key === 'gallery')
      bindGalleryPreview(dialog.querySelector('[data-section="gallery"]'), id ? prefill : null);
  }
  function bindGalleryPreview(form, current) {
    const fileInput = form.elements.upload;
    const illustration = form.elements.image;
    const preview = form.querySelector('[data-gallery-preview]');
    const feedback = form.querySelector('[data-gallery-feedback]');
    let revision = 0;
    async function update() {
      const request = ++revision;
      const file = fileInput.files[0];
      if (!file) {
        const selected = illustration.value;
        preview.innerHTML = selected
          ? U.galleryImage({ image: selected, alt: 'Selected illustration' })
          : current
            ? U.galleryImage(current)
            : '';
        feedback.textContent = selected
          ? 'Selected illustration'
          : current
            ? 'Current published photo'
            : 'Choose a photo or illustration to preview it.';
        return;
      }
      preview.replaceChildren();
      feedback.textContent = 'Preparing photo preview…';
      try {
        const photo = await prepareGalleryPhoto(file);
        if (request !== revision || !form.isConnected) return;
        preview.innerHTML = U.galleryImage({ ...photo, alt: 'Selected photo' });
        feedback.textContent = 'Photo ready to publish';
      } catch (error) {
        if (request === revision) feedback.textContent = error.message;
      }
    }
    fileInput.addEventListener('change', update);
    illustration.addEventListener('change', () => {
      fileInput.value = '';
      update();
    });
  }

  async function prepareGalleryPhoto(file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024)
      throw new Error('Choose a JPG, PNG or WebP photo under 8 MB.');
    const source = URL.createObjectURL(file);
    try {
      const photo = new Image();
      photo.src = source;
      await photo.decode().catch(() => {
        throw new Error('This file could not be opened as a photo.');
      });
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 1000 / Math.max(photo.naturalWidth, photo.naturalHeight));
      canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
      const context = canvas.getContext('2d', { alpha: false });
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(photo, 0, 0, canvas.width, canvas.height);
      const encoded = canvas.toDataURL('image/jpeg', 0.75);
      if (encoded.length > 300000)
        throw new Error('This photo is too detailed for demo storage. Choose a smaller image.');
      return { photo: encoded, width: canvas.width, height: canvas.height, image: '' };
    } finally {
      URL.revokeObjectURL(source);
    }
  }
  async function saveContent(form) {
    if (!D.allowed('content')) throw new Error('This account lacks content permissions.');
    const { section, id } = form.dataset;
    const data = K2Forms.validate(form);
    if (section === 'clientele') {
      return D.save('schools', { verified: Boolean(data.verified) }, id);
    }
    if (section === 'gallery') {
      const { upload, image, ...fields } = data;
      if (upload?.size) Object.assign(fields, await prepareGalleryPhoto(upload));
      else if (image && galleryImages().includes(image))
        Object.assign(fields, { image, photo: '', width: null, height: null });
      else if (!id || image) throw new Error('Upload a photo or choose a built-in illustration.');
      return D.saveGallery(fields, id);
    }
    let patch = data;
    if (Object.hasOwn(contentLists, section)) {
      const entries = contentRecord()[section] || [];
      if (section === 'services')
        data.details = data.details
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
      if (id && !entries.some((entry, index) => (entry.id || String(index)) === id))
        throw new Error('This content is no longer available.');
      const next = id
        ? entries.map((entry, index) => ((entry.id || String(index)) === id ? { ...entry, ...data } : entry))
        : [...entries, { ...data, id: 'concept-' + Date.now().toString(36) }];
      patch = { [section]: next };
    } else if (section === 'company') {
      const { company, mission, vision, approach } = data;
      const values = (contentRecord().values || []).map((entry, index) => ({
        ...entry,
        title: data['valueTitle' + index],
        description: data['valueDescription' + index],
      }));
      patch = { company, mission, vision, approach, values };
    } else if (section === 'founder') {
      patch = { founder: data };
    } else if (section === 'contact') {
      const { linkedin, facebook, instagram, ...details } = data;
      const social = { linkedin, facebook, instagram };
      if (Object.values(social).some((value) => value && !K2Safe.https(value)))
        throw new Error('Social links must use https.');
      patch = { ...details, social };
    }
    return D.save('content', patch, 'site');
  }
  async function removeConcept(id) {
    if (!D.allowed('content')) return;
    if (
      !(await U.confirmAction(
        'Remove gallery photo?',
        'The photo will be removed from the website gallery.',
        'Remove',
      ))
    )
      return;
    try {
      await D.saveGallery({}, id, true);
      refresh();
      U.toast('Gallery photo removed.');
    } catch (error) {
      U.toast(error.message, true);
    }
  }
  function settings() {
    const values = D.get('settings', 'site');
    return `<div class="profile-grid"><section class="panel"><h2>Workspace settings</h2><form class="form-grid" data-admin-form="settings" novalidate><div class="notice danger full" data-form-error role="alert" hidden></div>${[
      S.required('name', 'Workspace name'),
      S.required('email', 'Workspace email', { type: 'email' }),
      S.field('maintenance', 'Show maintenance page on the public site', { type: 'checkbox' }),
    ]
      .map((spec) => U.field(spec, values))
      .join(
        '',
      )}<div class="full"><button class="button primary" type="submit">Save settings</button></div></form></section><section class="panel"><h2>Demo account</h2><p>${e(D.session().name)} · ${e(D.session().role.name)}</p><div class="actions">${adminLink('login', 'Switch demo account', 'button secondary', 'user-round')}${btn('Sign out', 'logout', 'button secondary', '')}</div></section></div>`;
  }
  function demoData() {
    return `<section class="panel"><h2>Reset demo data</h2><p>Restore the original fictional records and remove changes and submissions from this browser.</p>${D.session().role.modules.includes('*') ? btn('Reset demo data', 'reset-demo', 'button destructive', 'archive') : '<p>A Super Admin can reset the demonstration.</p>'}</section>`;
  }
  const relatedTab = (page, name, label) =>
    adminLink(page, label, 'button secondary small', '', { tab: name });
  const openReports = () =>
    adminLink(route, 'Run reports', 'button secondary small', 'chart-no-axes-combined', {
      tab: activeTab,
      report: '1',
    });
  const scopedCategories = () => D.allowed('categories') && D.allowed(route);
  const categoryManager = () =>
    R.mount(
      'categories',
      {},
      {
        title:
          route === 'training'
            ? 'Training programme categories'
            : route === 'jobs'
              ? 'Vacancy categories'
              : 'Resource categories',
        module: route,
        predicate: (record) => record.module === route,
        hiddenFilters: ['module'],
      },
    );
  const inbox = (title, types) =>
    R.mount(
      'inquiries',
      {},
      {
        title,
        predicate: (record) => types.includes(record.type),
        hiddenFilters: types.length === 1 ? ['type'] : [],
      },
    );
  function tabBody(label) {
    if (activeTab === 'categories') return categoryManager();
    if (activeTab === 'reports' || (U.params.get('report') && Reports.hasReports(route)))
      return Reports.reports(route, U.params.get('report'));
    if (route === 'content') return contentBody(activeTab);
    if (route === 'training') {
      if (activeTab === 'programmes')
        return R.mount(
          'training',
          {},
          {
            links: scopedCategories() ? relatedTab(route, 'categories', 'Manage categories') : '',
          },
        );
      if (activeTab === 'trainers') return R.mount('trainers');
      return R.mount(activeTab, { trainingId: U.params.get('trainingId') || '' });
    }
    if (route === 'resources') {
      if (activeTab === 'requests') return inbox(label, ['Resource', 'Toolkit']);
      return R.mount(activeTab === 'library' ? 'resources' : 'downloads');
    }
    if (route === 'jobs') {
      if (activeTab === 'pipeline') return P.pipeline();
      if (activeTab === 'vacancies')
        return R.mount(
          'jobs',
          {},
          {
            links: scopedCategories() ? relatedTab(route, 'categories', 'Manage categories') : '',
          },
        );
      return R.mount(activeTab, activeTab === 'applications' ? { jobId: U.params.get('jobId') || '' } : {});
    }
    if (route === 'schools') {
      if (activeTab === 'partners') return R.mount('schools');
      if (activeTab === 'recruitment') return R.mount('recruitmentRequests');
      if (activeTab === 'newsletter') return R.mount('newsletter');
      return inbox(label, inquiryTypes[activeTab]);
    }
    if (activeTab === 'general') return settings();
    if (activeTab === 'demo-data') return demoData();
    return R.mount(activeTab === 'activity' ? 'audit' : activeTab);
  }
  function body() {
    if (route === 'dashboard') return Reports.dashboard();
    const entries = tabsFor(route);
    const auxiliary = [
      ...((route === 'training' || route === 'jobs') && scopedCategories()
        ? [['categories', 'Categories']]
        : []),
      ...(route === 'schools' && D.allowed('inquiries') ? [['newsletter', 'Newsletter subscriptions']] : []),
    ];
    const selected = [...entries, ...auxiliary].find(([id]) => id === tab) || entries[0];
    activeTab = selected?.[0] || '';
    const rail = navTabs(entries, activeTab);
    const notes =
      route === 'schools' && activeTab === 'general'
        ? relatedTab(route, 'newsletter', 'Newsletter subscriptions')
        : '';
    const contextualReports =
      route !== 'training' && route !== 'content' && (route !== 'settings' || activeTab === 'activity');
    const reports =
      contextualReports && Reports.hasReports(route)
        ? U.params.get('report')
          ? relatedTab(route, activeTab, 'Return to records')
          : openReports()
        : '';
    const localActions =
      notes || reports ? `<div class="actions admin-view-actions">${notes}${reports}</div>` : '';
    return rail + localActions + tabBody(selected[1]);
  }
  const permitted = () => canOpen(route);
  function render(page) {
    Reports.clearCharts();
    route = Object.hasOwn(pages, page) ? page : page === 'login' ? 'login' : '404';
    tab = U.params.get('tab');
    const user = D.session();
    if (route === 'login' || !user) return login();
    const [title, description] = pages[route] || ['Page not found', 'The requested page is unavailable.'];
    const allowed = permitted();
    const pageTitle = allowed ? title : route === '404' ? 'Page not found' : 'Access denied';
    const breadcrumb = `<nav aria-label="Breadcrumb" class="breadcrumb">${adminLink(D.allowed('dashboard') ? 'dashboard' : route, 'Workspace')}<span aria-current="page">${e(pageTitle)}</span></nav>`;
    U.app.innerHTML = `<div class="admin-layout">${sidebar()}<div class="admin-main">${topbar(user)}<main id="main" class="admin-content"><div class="admin-page-title"><div>${breadcrumb}<h1>${e(pageTitle)}</h1><p>${e(allowed ? description : 'Your current demo permissions do not include this page.')}</p></div>${allowed && route === 'dashboard' ? quick() : ''}</div><div id="admin-body">${allowed ? body() : U.empty(pageTitle, 'Use the sidebar to open an available module.', 'shield-check')}</div></main><footer class="admin-footer">${e(D.get('settings', 'site')?.name || K2Config.brand)} · Fictional information only</footer></div></div>`;
    document.getElementById('admin-sidebar').inert = narrowScreen.matches;
    document.title = pageTitle + ' | ' + K2Config.brand;
    hydrate(true);
    if (allowed && route === 'jobs' && manageRecruitment() && U.params.get('id'))
      P.openCandidate(U.params.get('id'));
  }
  function hydrate(animate = false) {
    U.refreshIcons();
    R.update();
    P.updatePipeline();
    Reports.update();
    if (route === 'dashboard' && D.allowed('dashboard')) {
      Reports.draw(Reports.chartsData(), animate);
      if (animate) Reports.animateMetrics();
    }
  }
  function refresh() {
    const display = document.getElementById('admin-body');
    if (!display) return;
    if (!permitted()) return render(route);
    if (document.getElementById('admin-records-output')) R.update();
    else if (document.getElementById('pipeline-output')) P.updatePipeline();
    else {
      display.innerHTML = body();
      hydrate();
    }
  }
  function globalSearch() {
    U.dialog(
      'Search workspace',
      `<form id="workspace-search" class="actions">${U.field({ name: 'q', label: 'Search by name or title', type: 'search', placeholder: 'Vacancies, candidates, programs…', required: true })}<button class="button primary" type="submit">Search</button></form><div id="workspace-results"></div>`,
      true,
    );
    document.querySelector('#workspace-search input')?.focus();
  }
  function search(form) {
    const query = U.values(form).q.toLowerCase();
    const results = document.getElementById('workspace-results');
    const collections = [
      ['candidates', 'jobs', 'name', 'Candidate'],
      ['jobs', 'jobs', 'title', 'Vacancy'],
      ['training', 'training', 'title', 'Program'],
      ['resources', 'resources', 'title', 'Resource'],
      ['schools', 'schools', 'name', 'School'],
      ['inquiries', 'inquiries', 'subject', 'Inquiry'],
    ];
    const matches = query
      ? collections
          .filter(([store]) => D.allowed(store))
          .flatMap(([store, page, key, label]) =>
            D.list(store)
              .filter((record) =>
                [record[key], record.id, record.city].join(' ').toLowerCase().includes(query),
              )
              .slice(0, 6)
              .map((record) => [store, page, record[key], label, record.id]),
          )
      : [];
    results.innerHTML = matches.length
      ? `<div class="list-grid search-results">${matches.map(([store, page, title, label, id]) => `<div>${store === 'candidates' ? adminLink(page, title, 'link', '', { tab: 'candidates', id }) : btn(title, 'record-view', 'button secondary small', 'eye', { store, id })} ${badge(label)}</div>`).join('')}</div>`
      : U.empty();
    U.refreshIcons();
  }
  function notifications() {
    const items = D.allowed('inquiries')
      ? D.list('inquiries')
          .filter((item) => item.status === 'New')
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 10)
      : [];
    U.dialog(
      'Notifications',
      items.length
        ? `<div class="list-grid">${items.map((record) => `<article class="panel"><h3>${e(record.subject)}</h3><p>${e(record.type)} · ${e(U.formatDate(record.createdAt, true))}</p>${btn('Open inquiry', 'record-view', 'button secondary small', 'inbox', { store: 'inquiries', id: record.id })}</article>`).join('')}</div>`
        : U.empty('You’re up to date', 'There are no new entries available for this account.', 'bell'),
    );
  }
  async function reset() {
    if (!D.session()?.role.modules.includes('*')) return;
    if (
      !(await U.confirmAction(
        'Reset all demo data?',
        'This will replace this browser’s demo changes and submissions with the original fictional records.',
        'Reset demo data',
      ))
    )
      return;
    try {
      await D.reset();
      render('settings');
      U.toast('Original demo data restored.');
    } catch (error) {
      U.toast(error.message, true);
    }
  }
  function setSidebar(open) {
    const sidebar = document.getElementById('admin-sidebar');
    if (!sidebar) return;
    sidebar.inert = !open;
    sidebar.classList.toggle('open', narrowScreen.matches && open);
    sidebar.closest('.admin-layout').classList.toggle('sidebar-collapsed', !narrowScreen.matches && !open);
    document.querySelector('[data-action="admin-menu"]').setAttribute('aria-expanded', String(open));
  }
  narrowScreen.addEventListener('change', () => setSidebar(!narrowScreen.matches));
  document.addEventListener('keydown', (event) => {
    const toggle = document.querySelector('[data-action="admin-menu"]');
    if (
      event.key === 'Escape' &&
      narrowScreen.matches &&
      toggle?.getAttribute('aria-expanded') === 'true' &&
      !document.getElementById('dialog').open
    ) {
      setSidebar(false);
      toggle.focus();
    }
  });
  function handle(action, target) {
    if (action === 'admin-menu') {
      setSidebar(target.getAttribute('aria-expanded') !== 'true');
    } else if (action === 'logout') {
      D.logout();
      location.assign(U.url('login', {}, 'admin'));
    } else if (action === 'notifications') notifications();
    else if (action === 'global-search') globalSearch();
    else if (action === 'edit-content') editor(target.dataset.section, target.dataset.id);
    else if (action === 'remove-concept') removeConcept(target.dataset.id);
    else if (action === 'reset-demo') reset();
    else return R.handle(action, target) || P.handle(action, target) || Reports.handle(action);
    return true;
  }
  async function submit(form) {
    if (form.dataset.pending) return;
    const kind = form.dataset.adminForm;
    const button = form.querySelector('button[type=submit]');
    form.dataset.pending = '1';
    form.setAttribute('aria-busy', 'true');
    if (button) button.disabled = true;
    try {
      K2Forms.formError(form, '');
      if (kind === 'login') {
        const { account } = K2Forms.validate(form);
        D.login(account);
        const next = U.params.get('next');
        const destination =
          next && Object.hasOwn(pages, next) && canOpen(next)
            ? next
            : navigation.find(([page]) => canOpen(page))?.[0] || 'dashboard';
        const context =
          destination === next
            ? {
                id: U.params.get('nextId'),
                tab: U.params.get('nextTab'),
                trainingId: U.params.get('nextTrainingId'),
                jobId: U.params.get('nextJobId'),
                report: U.params.get('nextReport'),
              }
            : {};
        location.assign(U.url(destination, context, 'admin'));
        return;
      } else if (kind === 'record') await R.save(form);
      else if (kind === 'bulk-stage') await R.saveStage(form);
      else if (kind.startsWith('candidate-')) await P.saveCandidateForm(kind.slice(10), form);
      else if (kind === 'content') await saveContent(form);
      else if (kind === 'settings') {
        if (!D.allowed('settings')) throw new Error('This account lacks settings permissions.');
        const data = K2Forms.validate(form);
        await D.save('settings', { ...data, maintenance: Boolean(data.maintenance) }, 'site');
      }
      const dialog = document.getElementById('dialog');
      if (dialog.open) dialog.close();
      if (
        (kind === 'record' && form.dataset.store === 'users') ||
        (kind === 'record' && form.dataset.store === 'roles')
      )
        render(route);
      else refresh();
      if (
        route === 'jobs' &&
        U.params.get('id') &&
        (kind.startsWith('candidate-') || (kind === 'record' && form.dataset.store === 'candidates'))
      )
        P.openCandidate(U.params.get('id'));
      U.toast('Changes saved.');
    } catch (error) {
      K2Forms.formError(form, error.message);
    } finally {
      delete form.dataset.pending;
      form.removeAttribute('aria-busy');
      if (button) button.disabled = false;
    }
  }
  window.K2Admin = Object.freeze({
    render,
    refresh,
    handle,
    submit,
    search,
    navigation,
    permissions,
    tabsFor,
    globalSearch,
  });
})();
