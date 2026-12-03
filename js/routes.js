'use strict';

(() => {
  const publicPages = [
    'index',
    'about',
    'services',
    'gallery',
    'training',
    'resources',
    'jobs',
    'contact',
    'legal',
    '404',
  ];
  const adminPages = [
    'login',
    'dashboard',
    'training',
    'resources',
    'jobs',
    'schools',
    'content',
    'settings',
  ];
  const publicAliases = {
    team: ['about', {}, 'founder'],
    'training-details': ['training', { id: 'programme' }],
    'training-registration': ['training', { id: 'programme', form: 'register' }],
    'customized-training': ['training', { form: 'customized' }],
    'resource-category': ['resources', {}, 'categories'],
    'resource-details': ['resources', { id: 'resource' }],
    'request-resource': ['resources', { form: 'request' }],
    'job-details': ['jobs', { id: 'vacancy' }],
    'apply-job': ['jobs', { id: 'vacancy', form: 'apply' }],
    'submit-cv': ['jobs', { tab: 'cv' }],
    'hire-staff': ['jobs', { tab: 'hire' }],
    clientele: ['about', {}, 'clientele'],
    testimonials: ['about', {}, 'testimonials'],
    faq: ['contact', {}, 'faq'],
    privacy: ['legal', {}, 'privacy'],
    terms: ['legal', {}, 'terms'],
    403: ['404'],
    500: ['404'],
    maintenance: ['index'],
  };
  const adminAliases = {
    registrations: ['training', { tab: 'registrations' }],
    categories: ['resources', { tab: 'categories' }],
    candidates: ['jobs', { tab: 'candidates' }],
    'candidate-details': ['jobs', { tab: 'candidates' }],
    recruitment: ['jobs', { tab: 'pipeline' }],
    inquiries: ['schools', { tab: 'general' }],
    reports: ['training', { tab: 'reports' }],
    users: ['settings', { tab: 'users' }],
    'audit-logs': ['settings', { tab: 'activity' }],
  };
  const legacyPublicDetail = new Set([
    'training-details',
    'training-registration',
    'resource-details',
    'job-details',
    'apply-job',
  ]);
  function resolve(page, input, area) {
    const admin = area === 'admin';
    const routes = admin ? adminPages : publicPages;
    const aliases = admin ? adminAliases : publicAliases;
    const mapped = Object.hasOwn(aliases, page) ? aliases[page] : null;
    if (!mapped) return { page: routes.includes(page) ? page : admin ? 'dashboard' : '404', values: input };
    const [target, defaults, hash] = mapped;
    const values = { ...defaults, ...input };
    if (!admin && legacyPublicDetail.has(page)) {
      delete values.id;
      values[defaults.id] = input.id;
    }
    return { page: target, values, hash };
  }
  window.K2Routes = Object.freeze({ resolve, publicPages, adminPages });
})();
