'use strict';

(() => {
  const U = K2UI;
  const body = document.body;
  const adminPage = U.local
    ? U.params.get('admin')
    : body.dataset.area === 'admin'
      ? body.dataset.page
      : null;
  const publicPage = U.local ? U.params.get('view') || body.dataset.page : body.dataset.page;
  const pageTitle = () => {
    if (U.local && publicPage !== 'index' && !adminPage) {
      const title = document.querySelector('main h1')?.textContent;
      if (title) document.title = title + ' | ' + K2Config.brand;
    }
  };
  if (U.local && body.dataset.page !== 'index') {
    const values = Object.fromEntries(U.params.entries());
    const target = U.url(body.dataset.page, values, body.dataset.area);
    location.replace(target.includes('#') ? target : target + location.hash);
    return;
  }
  if (U.local) {
    const area = adminPage ? 'admin' : 'public';
    const route = adminPage || publicPage;
    const values = Object.fromEntries(U.params);
    if (K2Routes.resolve(route, values, area).page !== route) {
      location.replace(U.url(route, values, area));
      return;
    }
  }
  const signInUrl = () =>
    U.url(
      'login',
      {
        next: adminPage,
        nextId: U.params.get('id'),
        nextTab: U.params.get('tab'),
        nextTrainingId: U.params.get('trainingId'),
        nextJobId: U.params.get('jobId'),
        nextReport: U.params.get('report'),
      },
      'admin',
    );
  try {
    if (adminPage && adminPage !== 'login' && !K2DB.session()) location.replace(signInUrl());
    else if (adminPage) K2Admin.render(adminPage);
    else K2Public.render(publicPage);
    pageTitle();
    U.app.querySelector('main')?.setAttribute('tabindex', '-1');
    U.refreshIcons();
    K2Motion.scan();
    if (!K2DB.storageAvailable())
      U.toast('Browser storage is unavailable. Demo changes last until the page reloads.', true);
  } catch (error) {
    console.error('Key2School could not render the page.', error);
    U.app.innerHTML = `<main id="main">${K2Public.errorPage('500')}</main>`;
    U.refreshIcons();
  }

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (target) {
      if (adminPage) K2Admin.handle(target.dataset.action, target);
      else K2Public.handle(target.dataset.action, target);
    }
    document.querySelectorAll('.admin-account[open],.row-actions[open]').forEach((menu) => {
      if (!menu.contains(event.target)) menu.open = false;
    });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !document.getElementById('dialog').open) {
      [...document.querySelectorAll(' .admin-account[open], .row-actions[open]')].forEach((menu) => {
        menu.open = false;
      });
    }
    if (
      adminPage &&
      event.key === '/' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.target.closest('input,textarea,select,dialog') &&
      document.querySelector('.global-search')
    ) {
      event.preventDefault();
      K2Admin.globalSearch();
    }
  });
  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.method === 'dialog') return;
    const submitters = {
      'catalog-filter': () => {
        K2Catalogues.changed(form);
        document.getElementById('catalog-filter-drawer').close();
      },
      'admin-record-filters': () => K2AdminRecords.filter(form),
      'pipeline-search': () => K2AdminProfiles.pipelineFilter(form),
      'report-filters': () => K2Reports.update(),
      'workspace-search': () => K2Admin.search(form),
    };
    const run = form.dataset.publicForm
      ? () => K2Forms.submit(form)
      : form.dataset.adminForm
        ? () => K2Admin.submit(form)
        : submitters[form.id];
    if (run) {
      event.preventDefault();
      run();
    }
  });
  document.addEventListener('change', (event) => {
    const target = event.target;
    if (target.type === 'file' && target.form?.dataset.publicForm) K2Forms.fileFeedback(target);
    if (target.name === 'catalog-sort' || target.closest('#catalog-filter')) K2Catalogues.changed(target);
    if (adminPage) K2AdminRecords.changed(target);
  });
  for (const type of ['dragstart', 'dragover', 'dragleave', 'dragend', 'drop']) {
    document.addEventListener(type, (event) => {
      if (adminPage && document.getElementById('pipeline-output')) K2AdminProfiles.drag(event);
    });
  }
  window.addEventListener('storage', (event) => {
    if (
      adminPage &&
      adminPage !== 'login' &&
      ['key2school-demo-v1', 'key2school-demo-session'].includes(event.key) &&
      !K2DB.session()
    ) {
      location.replace(signInUrl());
      return;
    }
    if (adminPage && adminPage !== 'login' && event.key === 'key2school-demo-session') {
      document.getElementById('dialog').close();
      K2Admin.render(adminPage);
      return;
    }
    if (event.key === 'key2school-demo-v1' && !document.getElementById('dialog').open) {
      if (adminPage && adminPage !== 'login' && K2DB.session()) K2Admin.refresh();
      else if (!adminPage && !document.querySelector('main [data-public-form]')) {
        if (document.getElementById('catalog-filter') && !K2DB.get('settings', 'site')?.maintenance)
          K2Catalogues.update();
        else K2Public.render(publicPage);
      }
      U.refreshIcons();
      K2Motion.scan();
    }
  });
})();
