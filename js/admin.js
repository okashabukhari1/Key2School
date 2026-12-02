'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    S = K2AdminSchema,
    R = K2AdminRecords,
    P = K2AdminProfiles,
    Reports = K2Reports;
  const { e, icon, link, btn, badge } = U;
  const navigation = [
    ['dashboard', 'Overview', 'layout-dashboard', 'Workspace'],
    ['training', 'Training programs', 'graduation-cap', 'Learning'],
    ['registrations', 'Registrations', 'clipboard-check', 'Learning'],
    ['resources', 'Resource library', 'book-open', 'Learning'],
    ['categories', 'Categories', 'tags', 'Learning'],
    ['jobs', 'Job vacancies', 'briefcase-business', 'Recruitment'],
    ['candidates', 'Candidates', 'users', 'Recruitment'],
    ['recruitment', 'Recruitment pipeline', 'kanban', 'Recruitment'],
    ['schools', 'Partner schools', 'building-2', 'Recruitment'],
    ['inquiries', 'Inquiry inbox', 'inbox', 'Operations'],
    ['content', 'Website content', 'panels-top-left', 'Operations'],
    ['reports', 'Reports and analytics', 'chart-no-axes-combined', 'Operations'],
    ['users', 'Users and roles', 'shield-check', 'Administration'],
    ['audit-logs', 'Activity logs', 'scroll-text', 'Administration'],
    ['settings', 'Settings', 'settings', 'Administration'],
  ];
  const pages = {
    dashboard: ['Overview', 'Track training, recruitment and school support from one workspace.'],
    training: ['Training Management', 'Manage professional development programs and trainer profiles.'],
    registrations: ['Training Registrations', 'Review participants, mark attendance and export records.'],
    resources: [
      'Resource Management',
      'Manage the public resource library, access labels and download records.',
    ],
    categories: ['Category Management', 'Organize programs, resources and vacancies.'],
    jobs: ['Job Management', 'Publish school vacancies and track applications.'],
    candidates: ['Candidate Management', 'Review candidate profiles and their progress through recruitment.'],
    'candidate-details': [
      'Candidate Details',
      'Review applications, interviews, referrals and recruiter notes.',
    ],
    recruitment: ['Recruitment Pipeline', 'Move candidates through the recruitment process.'],
    schools: [
      'School Management',
      'Manage partnerships and review school recruitment and training activity.',
    ],
    inquiries: ['Inquiry Management', 'Review and assign priorities to submissions from the public site.'],
    content: ['Website Content Management', 'Edit content that appears on the public site.'],
    reports: ['Reports and Analytics', 'Build, export and print reports from the demonstration records.'],
    users: ['Users and Roles', 'Manage demo accounts and simulate access to different modules.'],
    'audit-logs': ['Audit and Activity Logs', 'Review the latest actions performed in the demo workspace.'],
    settings: [
      'Settings and Account Management',
      'Manage workspace settings, switch accounts or restore the sample records.',
    ],
  };
  const groups = {
    training: [
      ['training', 'Programs'],
      ['trainers', 'Trainer profiles'],
      ['categories', 'Training categories'],
    ],
    resources: [
      ['resources', 'Library'],
      ['downloads', 'Download activity'],
      ['resource-inquiries', 'Resource requests'],
      ['categories', 'Resource categories'],
    ],
    jobs: [
      ['jobs', 'Vacancies'],
      ['applications', 'Applications'],
      ['categories', 'Job categories'],
    ],
    candidates: [
      ['candidates', 'Candidates'],
      ['applications', 'Applications'],
    ],
    content: [
      ['site', 'Site content'],
      ['team', 'Team'],
      ['testimonials', 'Testimonials'],
      ['faq', 'FAQs'],
      ['clientele', 'Clientele'],
    ],
    inquiries: [
      ['inquiries', 'All inquiries'],
      ['recruitmentRequests', 'Recruitment requests'],
      ['newsletter', 'Newsletter'],
    ],
    users: [
      ['users', 'Demo users'],
      ['roles', 'Module permissions'],
    ],
  };
  let route = 'dashboard',
    tab = '';
  const adminLink = (page, label, style = 'link', glyph = '', values = {}) =>
    link(page, label, style, glyph, values, 'admin');
  const login = () => {
    const accounts = D.list('users').filter((user) => user.status === 'Active');
    const fallback =
      accounts.find((user) => D.get('roles', user.roleId)?.modules.includes('*'))?.id || accounts[0]?.id;
    U.app.innerHTML = `<main id="main" class="login-layout"><aside class="login-aside">${U.logo()}<div><div class="eyebrow">Key2School administration</div><h1>Manage your school support programs.</h1><p>One workspace for professional development, school resources and recruitment.</p></div>${link('index', 'Return to public site', 'button invert', 'arrow-left')}</aside><section class="login-content"><div class="login-panel"><div class="card-icon">${icon('shield-check', 25)}</div><h2>Sign in to the demo</h2><p>Choose a fictional account to explore the workspace and its permissions.</p><form class="form-grid" data-admin-form="login" novalidate><div class="notice danger full" data-form-error hidden role="alert"></div>${U.field({ name: 'account', label: 'Demo account', options: accounts.map((user) => ({ value: user.id, label: user.name + ' · ' + (D.get('roles', user.roleId)?.name || 'Role') })), required: true, wide: true }, { account: fallback })}<button class="button primary full" type="submit">Enter demo workspace ${icon('arrow-right')}</button></form><p class="notice">Simulated sign-in. No password or real credentials are required.</p></div></section></main>`;
  };
  function sidebar() {
    let last = '';
    const menu = navigation
      .filter(([page]) => D.allowed(page))
      .map(([page, label, glyph, group]) => {
        const section = group === last ? '' : `<p class="sidebar-group">${e(group)}</p>`;
        last = group;
        const selected = page === route || (page === 'candidates' && route === 'candidate-details');
        return (
          section +
          `<a class="side-link ${selected ? 'active' : ''}" ${selected ? 'aria-current="page"' : ''} href="${e(U.url(page, {}, 'admin'))}">${icon(glyph, 17)}${e(label)}</a>`
        );
      })
      .join('');
    return `<aside class="sidebar" id="admin-sidebar">${U.logo('admin')}<nav aria-label="Admin navigation">${menu || '<p class="sidebar-group">No modules assigned</p>'}</nav><div class="sidebar-bottom">${link('index', 'View public website', 'side-link', 'arrow-up-right')}</div></aside>`;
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
    return `<header class="admin-topbar"><div class="admin-top-start"><button class="icon-button admin-menu-toggle" type="button" data-action="admin-menu" aria-expanded="false" aria-controls="admin-sidebar" aria-label="Toggle sidebar">${icon('panel-left')}</button><button class="global-search" type="button" data-action="global-search">${icon('search', 17)} <span>Search workspace</span><kbd>/</kbd></button></div><div class="admin-top-end"><button type="button" class="icon-button notification-button" data-action="notifications" aria-label="Notifications${unread ? ' (' + unread + ' new inquiries)' : ''}">${icon('bell')}${unread ? '<span></span>' : ''}</button><details class="admin-account"><summary><span class="avatar">${e(initial)}</span><span class="account-name"><strong>${e(user.name)}</strong><small>${e(user.role.name)}</small></span>${icon('chevron-down', 14)}</summary><div class="dropdown">${D.allowed('settings') ? adminLink('settings', 'Account settings') : ''}${adminLink('login', 'Switch demo account')}${btn('Sign out', 'logout', 'button secondary small', 'log-out')}</div></details></div></header>`;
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
  const contentSections = () => {
    const record = D.get('content', 'site') || {};
    return `<div class="content-grid">${S.contentFields.map(([key, title]) => `<article class="panel"><div class="card-icon">${icon('panels-top-left', 20)}</div><h3>${e(title)}</h3>${key === 'hero' ? `<p>${e(record.heroTitle)}</p>` : ''}${btn('Edit content', 'edit-content', 'button secondary', 'pencil', { section: key })}</article>`).join('')}</div>`;
  };
  function editor(key) {
    if (!D.allowed('content')) return;
    const asset = D.get('content', 'site') || {};
    const config = S.contentFields.find(([id]) => id === key);
    if (!config) return;
    let fields = config[2],
      prefill = { ...asset, ...asset.social };
    if (key === 'services') {
      fields = asset.services.flatMap((entry, index) => [
        S.required('title' + index, 'Service ' + (index + 1) + ' title'),
        S.text('description' + index, 'Service ' + (index + 1) + ' description', true),
      ]);
      prefill = Object.fromEntries(
        asset.services.flatMap((entry, index) => [
          ['title' + index, entry.title],
          ['description' + index, entry.description],
        ]),
      );
    } else if (key === 'stats') {
      fields = Object.keys(asset.stats).map((label) => S.numeric(label, label));
      prefill = asset.stats;
    }
    U.dialog(
      config[1],
      `<form class="form-grid" data-admin-form="content" data-section="${e(key)}" novalidate><div class="notice danger full" data-form-error role="alert" hidden></div>${fields.map((spec) => U.field(spec, prefill)).join('')}<button type="submit" class="button primary full">Publish changes</button></form>`,
      true,
    );
  }
  async function saveContent(form) {
    if (!D.allowed('content')) throw new Error('This account lacks content permissions.');
    const data = K2Forms.validate(form, true);
    const key = form.dataset.section;
    let patch = data;
    if (key === 'services') {
      patch = {
        services: D.get('content', 'site').services.map((entry, index) => ({
          title: data['title' + index],
          description: data['description' + index],
        })),
      };
    } else if (key === 'stats') {
      patch = {
        stats: Object.fromEntries(Object.entries(data).map(([label, count]) => [label, Number(count)])),
      };
    } else if (key === 'contact') {
      const { linkedin, facebook, instagram, ...details } = data;
      const social = { linkedin, facebook, instagram };
      if (Object.values(social).some((value) => value && !K2Safe.https(value)))
        throw new Error('Social links must use https.');
      patch = { ...details, social };
    }
    await D.save('content', patch, 'site');
  }
  function settings() {
    const values = D.get('settings', 'site');
    return `<div class="profile-grid"><section class="panel"><h2>Workspace settings</h2><form class="form-grid" data-admin-form="settings" novalidate><div class="notice danger full" data-form-error role="alert" hidden></div>${[S.required('name', 'Workspace name'), S.email(), S.field('maintenance', 'Show maintenance page on the public site', { type: 'checkbox' })].map((spec) => U.field(spec, values)).join('')}<div class="full"><button class="button primary" type="submit">Save settings</button></div></form></section><section class="panel"><h2>Demo account</h2><p>${e(D.session().name)} · ${e(D.session().role.name)}</p><div class="actions">${adminLink('login', 'Switch demo account', 'button secondary', 'user-round')}${btn('Sign out', 'logout', 'button secondary', 'log-out')}</div></section><section class="panel"><h2>Reset demo data</h2><p>Restore the original fictional records and remove changes and submissions from this browser.</p>${D.session().role.modules.includes('*') ? btn('Reset demo data', 'reset-demo', 'button destructive', 'archive') : '<p>A Super Admin can reset the demonstration.</p>'}</section></div>`;
  }
  function body() {
    if (route === 'dashboard') return Reports.dashboard();
    if (route === 'candidate-details') return P.candidate(U.params.get('id'));
    if (route === 'recruitment') return P.pipeline();
    if (route === 'reports') return Reports.reports();
    if (route === 'settings') return settings();
    if (route === 'audit-logs') return R.mount('audit');
    if (route === 'registrations' || route === 'categories' || route === 'schools') {
      const key = route === 'registrations' ? 'trainingId' : route === 'categories' ? 'module' : '';
      return R.mount(route, key ? { [key]: U.params.get(key) || '' } : {});
    }
    if (groups[route]) {
      const entries = groups[route].filter(
        ([value]) =>
          value === 'site' ||
          (value === 'resource-inquiries' && D.allowed('inquiries')) ||
          (value === 'clientele' && D.allowed('schools')) ||
          R.allowed(value),
      );
      const selected = entries.some(([value]) => value === tab) ? tab : entries[0]?.[0];
      if (!selected) return K2Public.errorPage('403');
      let main;
      if (selected === 'site') main = contentSections();
      else if (selected === 'resource-inquiries') main = R.mount('inquiries', { type: 'Resource' });
      else if (selected === 'clientele') main = R.mount('schools');
      else if (selected === 'categories') main = R.mount('categories', { module: route });
      else if (selected === 'applications') main = R.mount(selected, { jobId: U.params.get('jobId') || '' });
      else main = R.mount(selected);
      return navTabs(entries, selected) + main;
    }
    return K2Public.errorPage('404');
  }
  function permitted() {
    return route === 'candidate-details'
      ? D.allowed('candidates') || D.allowed('recruitment')
      : D.allowed(route);
  }
  function render(page) {
    Reports.clearCharts();
    route = Object.hasOwn(pages, page) ? page : page === 'login' ? 'login' : '404';
    tab = U.params.get('tab');
    const user = D.session();
    if (route === 'login' || !user) return login();
    const [title, description] = pages[route] || ['Page not found', 'The requested page is unavailable.'];
    const allowed = permitted();
    const pageTitle = allowed ? title : route === '404' ? 'Page not found' : 'Access denied';
    const breadcrumb = `<nav aria-label="Breadcrumb" class="breadcrumb">${adminLink(D.allowed('dashboard') ? 'dashboard' : route, 'Workspace')}${icon('chevron-right', 13)}<span aria-current="page">${e(pageTitle)}</span></nav>`;
    U.app.innerHTML = `<div class="admin-layout">${sidebar()}<div class="admin-main">${topbar(user)}<main id="main" class="admin-content"><div class="admin-page-title"><div>${breadcrumb}<h1>${e(pageTitle)}</h1><p>${e(allowed ? description : 'Your current demo permissions do not include this page.')}</p></div>${allowed && route === 'dashboard' ? quick() : ''}</div><div id="admin-body">${allowed ? body() : U.empty(pageTitle, 'Use the sidebar to open an available module.', 'shield-check')}</div></main><footer class="admin-footer">${e(D.get('settings', 'site')?.name || K2Config.brand)} · Fictional information only</footer></div></div>`;
    if (U.local || page !== route) document.title = pageTitle + ' | Key2School';
    hydrate();
  }
  function hydrate() {
    U.refreshIcons();
    R.update();
    P.updatePipeline();
    Reports.update();
    if (route === 'dashboard') Reports.draw(Reports.chartsData());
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
      ['candidates', 'candidate-details', 'name', 'Candidate'],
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
      ? `<div class="list-grid search-results">${matches.map(([store, page, title, label, id]) => `<div>${page === 'candidate-details' ? adminLink(page, title, 'link', '', { id }) : btn(title, 'record-view', 'button secondary small', 'eye', { store, id })} ${badge(label)}</div>`).join('')}</div>`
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
  function handle(action, target) {
    if (action === 'admin-menu') {
      const open = target.getAttribute('aria-expanded') !== 'true';
      target.setAttribute('aria-expanded', String(open));
      document.getElementById('admin-sidebar').classList.toggle('open', open);
    } else if (action === 'logout') {
      D.logout();
      location.assign(U.url('login', {}, 'admin'));
    } else if (action === 'notifications') notifications();
    else if (action === 'global-search') globalSearch();
    else if (action === 'edit-content') editor(target.dataset.section);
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
        const user = D.login(account);
        const module = user.role.modules.includes('*')
          ? 'dashboard'
          : navigation.find(([key]) => user.role.modules.includes(key))?.[0] || 'dashboard';
        const next = U.params.get('next');
        const destination =
          next &&
          Object.hasOwn(pages, next) &&
          (next === 'candidate-details'
            ? D.allowed('candidates') || D.allowed('recruitment')
            : D.allowed(next))
            ? next
            : module;
        location.assign(
          U.url(
            destination,
            destination === next && U.params.get('nextId') ? { id: U.params.get('nextId') } : {},
            'admin',
          ),
        );
        return;
      } else if (kind === 'record') await R.save(form);
      else if (kind === 'bulk-stage') await R.saveStage(form);
      else if (kind.startsWith('candidate-')) await P.saveCandidateForm(kind.slice(10), form);
      else if (kind === 'content') await saveContent(form);
      else if (kind === 'settings') {
        if (!D.allowed('settings')) throw new Error('This account lacks settings permissions.');
        const data = K2Forms.validate(form, true);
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
      U.toast('Changes saved.');
    } catch (error) {
      K2Forms.formError(form, error.message);
    } finally {
      delete form.dataset.pending;
      form.removeAttribute('aria-busy');
      if (button) button.disabled = false;
    }
  }
  window.K2Admin = Object.freeze({ render, refresh, handle, submit, search, navigation, globalSearch });
})();
