'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    C = K2Config,
    { e, link, btn, badge, icon, formatDate, money } = U;
  const types = {
    training: {
      title: 'Training Programmes',
      detail: 'training-details',
      intro:
        'Build practical skills alongside other educators. Find online and in-person programmes for teachers, leaders and school teams.',
    },
    resources: {
      title: 'School Resources',
      detail: 'resource-details',
      intro:
        'Find planning templates, teaching materials and school operations documents you can adapt for your team.',
    },
    jobs: {
      title: 'School Jobs',
      detail: 'job-details',
      intro:
        'Explore opportunities with fictional partner schools across Pakistan, from classroom teaching to leadership and operations.',
    },
  };
  const categories = (name) =>
    D.list('categories')
      .filter((entry) => entry.module === name)
      .map((entry) => entry.name);
  const collection = (name) => D.list(name).filter(D.publicRecord);
  const schoolOf = (entry) => D.get('schools', entry.schoolId);
  const schoolMark = (name) =>
    name
      ? `<span class="school-emblem" aria-hidden="true">${e(
          name
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word[0] || '')
            .join('')
            .toUpperCase(),
        )}</span>`
      : icon('building-2', 22);
  const trainerOf = (entry) => D.get('trainers', entry.trainerId);
  const openTraining = (entry) => D.open(entry) && D.seats(entry.id) > 0;
  const formatSample = (format) =>
    C.format.includes(format)
      ? U.asset('assets/sample-documents/education-template.' + format.toLowerCase())
      : '';
  const subtitle = (glyph, value) => `<span>${icon(glyph, 15)}${e(value)}</span>`;
  const salary = (entry) =>
    `${money(entry.salaryMin)}–${Number(entry.salaryMax || entry.salaryMin || 0).toLocaleString('en-PK')}`;
  const trainingLabel = (entry) =>
    entry.date < D.date()
      ? 'Completed'
      : !D.open(entry)
        ? 'Registration closed'
        : D.seats(entry.id)
          ? D.seats(entry.id) + ' seats available'
          : 'Fully booked';
  function card(name, entry, list = false) {
    const detail = types[name].detail;
    const key = { id: entry.id };
    let picture = '',
      info,
      actions,
      category = entry.category,
      summary = entry.description;
    if (name === 'training') {
      picture = U.image(entry.image, 'Educators in a professional learning setting');
      info = [
        subtitle('user-round', trainerOf(entry)?.name || 'Trainer to be announced'),
        subtitle('calendar-days', formatDate(entry.date, true)),
        subtitle('clock', entry.duration),
        subtitle('map-pin', entry.mode === 'Online' ? 'Online' : entry.city),
        subtitle('circle-dollar-sign', money(entry.fee)),
        subtitle('users', trainingLabel(entry)),
      ];
      actions =
        link(detail, 'View details', 'button secondary small', '', key) +
        (openTraining(entry)
          ? link('training-registration', 'Register now', 'button primary small', '', key)
          : badge(trainingLabel(entry)));
    } else if (name === 'resources') {
      picture = '';
      info = [
        subtitle('file-text', entry.format + ' · ' + (C.sampleSize[entry.format] || entry.size)),
        subtitle('calendar-days', formatDate(entry.createdAt, true)),
        `<span>${icon('file-text', 15)}<span data-resource-download-count="${e(entry.id)}">${Number(entry.downloads) || 0}</span> downloads</span>`,
      ];
      category = entry.category;
      actions =
        link(detail, 'Preview', 'button secondary small', '', key) +
        btn('Download', 'download', 'button primary small', 'file-text', key);
    } else {
      summary = schoolOf(entry)?.name || 'Partner school';
      info = [
        subtitle('map-pin', entry.city),
        subtitle('briefcase-business', entry.type),
        subtitle('graduation-cap', entry.qualification),
        subtitle('users', entry.experience),
        subtitle('circle-dollar-sign', salary(entry)),
        subtitle('calendar-days', 'Deadline ' + formatDate(entry.deadline, true)),
        subtitle('clock', 'Posted ' + formatDate(entry.createdAt, true)),
      ];
      actions =
        link(detail, 'View details', 'button secondary small', '', key) +
        (D.open(entry)
          ? link('apply-job', 'Apply now', 'button primary small', '', key)
          : badge('Applications closed'));
    }
    return `<article class="card ${list ? 'list-item ' : ''}${picture ? '' : 'no-picture'}">${picture}<div class="card-body">${picture ? '' : `<div class="card-icon">${name === 'jobs' ? schoolMark(schoolOf(entry)?.name) : icon('file-text', 22)}</div>`}<div class="meta">${badge(category, 'teal')}${name === 'resources' ? badge(entry.access, entry.access === 'Premium' ? 'gold' : '') : ''}</div><h3>${link(detail, entry.title, '', '', key)}</h3><p>${e(summary)}</p><div class="meta">${info.join('')}</div></div><div class="card-actions">${actions}</div></article>`;
  }
  const filterField = (name, label, options) => ({ name, label, options });
  const filterDefinitions = {
    training: () => [
      filterField('category', 'Category', categories('training')),
      filterField('city', 'Location', unique('training', 'city')),
      filterField('mode', 'Training mode', ['Online', 'Physical']),
      { name: 'from', label: 'From date', type: 'date' },
      { name: 'to', label: 'To date', type: 'date' },
    ],
    resources: () => [
      filterField('category', 'Category', categories('resources')),
      filterField('format', 'File type', C.format),
      filterField('access', 'Access', ['Free', 'Premium']),
    ],
    jobs: () => [
      filterField('category', 'Job category', categories('jobs')),
      filterField('city', 'City', unique('jobs', 'city')),
      filterField('experience', 'Experience', unique('jobs', 'experience')),
      filterField('qualification', 'Qualification', unique('jobs', 'qualification')),
      filterField('type', 'Employment type', unique('jobs', 'type')),
      filterField('salary', 'Salary range', [
        { value: '1', label: 'Below PKR 50,000' },
        { value: '50000', label: 'PKR 50,000–99,999' },
        { value: '100000', label: 'PKR 100,000 and above' },
      ]),
    ],
  };
  const unique = (name, field) =>
    [
      ...new Set(
        collection(name)
          .map((entry) => entry[field])
          .filter(Boolean),
      ),
    ].sort((a, b) => String(a).localeCompare(b, undefined, { numeric: true }));
  let current;
  function mount(name, before = '') {
    current = { name, page: 1, view: 'grid', sort: name === 'training' ? 'earliest' : 'newest' };
    const type = types[name];
    const fields = [
      { name: 'q', label: 'Search', type: 'search', placeholder: 'Search by keyword' },
      ...filterDefinitions[name](),
      ...(name === 'training'
        ? [{ name: 'period', label: 'Programme status', options: ['Upcoming', 'Completed'] }]
        : []),
    ];
    const supplemental = {
      training: link('customized-training', 'Request customized training', 'button secondary', ''),
      resources:
        link('request-resource', 'Request a resource', 'button secondary', '') +
        link('request-resource', 'Ask about physical toolkits', 'link', '', {
          kind: 'physical',
        }),
      jobs: '',
    };
    return (
      U.intro(type.title, type.intro) +
      before +
      `<section class="section tight"><div class="shell">${name === 'training' ? '<p class="catalog-context">Programme names follow the company profile. Dates, trainers, fees and availability are illustrative.</p>' : ''}${supplemental[name] ? `<div class="actions catalog-actions">${supplemental[name]}</div>` : ''}<div id="categories" class="catalogue"><dialog id="catalog-filter-drawer" class="drawer filter-drawer" aria-labelledby="catalog-filter-title"><header><h2 id="catalog-filter-title">Filters</h2><form method="dialog"><button class="button secondary small">Close</button></form></header><form id="catalog-filter" class="dialog-content filters">${fields.map((spec) => U.field(spec, { category: U.params.get('category') })).join('')}<div class="actions"><button class="button primary" type="submit">Apply filters</button>${btn('Clear', 'catalog-clear', 'button secondary')}</div></form></dialog><div class="catalogue-results"><div class="results-bar"><div class="catalog-results-summary"><button class="button secondary catalog-filter-toggle" type="button" data-action="catalog-filter-toggle" aria-controls="catalog-filter-drawer" aria-haspopup="dialog" aria-expanded="false">${icon('sliders-horizontal', 16)} Filters</button><p id="catalog-count" role="status"></p></div><div class="actions catalog-view-controls">${U.field(
        {
          name: 'catalog-sort',
          label: 'Sort by',
          options: [
            { value: 'newest', label: 'Most recent' },
            ...(name === 'training'
              ? [
                  { value: 'earliest', label: 'Upcoming first' },
                  { value: 'price', label: 'Lowest fee' },
                ]
              : name === 'resources'
                ? [{ value: 'popular', label: 'Most downloaded' }]
                : [{ value: 'deadline', label: 'Deadline' }]),
            { value: 'az', label: 'Title A–Z' },
          ],
        },
        { 'catalog-sort': current.sort },
      )}<button type="button" class="icon-button" data-action="catalog-view" data-view="grid" aria-label="Grid view" aria-pressed="true">${icon('grid-2x2')}</button><button type="button" class="icon-button" data-action="catalog-view" data-view="list" aria-label="List view" aria-pressed="false">${icon('list')}</button></div></div><div id="catalog-output"></div></div></div></div></section>`
    );
  }
  function update() {
    const form = document.getElementById('catalog-filter');
    if (!form) return;
    const { name, view, sort } = current;
    const filters = U.values(form);
    const query = (filters.q || '').toLowerCase();
    const options = Object.entries(filters).filter(
      ([key, value]) => value && !['q', 'from', 'to', 'salary', 'period'].includes(key),
    );
    const records = collection(name).filter((record) => {
      const keywords = [
        record.title,
        record.category,
        record.description,
        record.city,
        name === 'jobs' ? schoolOf(record)?.name : name === 'training' ? trainerOf(record)?.name : '',
      ]
        .join(' ')
        .toLowerCase();
      if (!keywords.includes(query) || !options.every(([key, value]) => record[key] === value)) return false;
      if ((filters.from && record.date < filters.from) || (filters.to && record.date > filters.to))
        return false;
      if (filters.period && (record.date < D.date() ? 'Completed' : 'Upcoming') !== filters.period)
        return false;
      if (filters.salary) {
        const minimum = Number(filters.salary);
        const maximum = minimum < 50000 ? 49999 : minimum < 100000 ? 99999 : Infinity;
        return Number(record.salaryMax) >= minimum && Number(record.salaryMin) <= maximum;
      }
      return true;
    });
    const compare = {
      price: (a, b) => a.fee - b.fee,
      popular: (a, b) => b.downloads - a.downloads,
      deadline: (a, b) => a.deadline.localeCompare(b.deadline),
      earliest: (a, b) => Number(openTraining(b)) - Number(openTraining(a)) || a.date.localeCompare(b.date),
      az: (a, b) => a.title.localeCompare(b.title),
      newest: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
    };
    records.sort(compare[sort] || compare.newest);
    const size = name === 'jobs' ? 8 : 10;
    const pages = Math.max(1, Math.ceil(records.length / size));
    current.page = Math.max(1, Math.min(current.page, pages));
    const row = records.slice((current.page - 1) * size, current.page * size);
    document.getElementById('catalog-count').textContent =
      records.length + (records.length === 1 ? ' result' : ' results');
    document.getElementById('catalog-output').innerHTML = row.length
      ? `<div class="${view === 'list' ? 'list-grid' : 'card-grid'} catalog-grid">${row.map((entry) => card(name, entry, view === 'list')).join('')}</div>${U.pagination(current.page, pages, records.length)}`
      : U.empty();
    U.refreshIcons();
  }
  function handle(action, target) {
    if (!document.getElementById('catalog-filter')) return false;
    if (action === 'catalog-filter-toggle') {
      const drawer = document.getElementById('catalog-filter-drawer');
      drawer.showModal();
      target.setAttribute('aria-expanded', 'true');
      drawer.addEventListener(
        'close',
        () => {
          target.setAttribute('aria-expanded', 'false');
          target.focus({ preventScroll: true });
        },
        { once: true },
      );
      return true;
    }
    if (action === 'catalog-clear') {
      document.getElementById('catalog-filter').reset();
      document
        .getElementById('catalog-filter')
        .querySelectorAll('select,input')
        .forEach((control) => {
          control.value = '';
        });
    } else if (action === 'catalog-view') {
      current.view = target.dataset.view;
      document
        .querySelectorAll('[data-action=catalog-view]')
        .forEach((button) => button.setAttribute('aria-pressed', String(button === target)));
    } else if (action !== 'paginate') return false;
    current.page = action === 'paginate' ? Number(target.dataset.page) : 1;
    update();
    if (action === 'paginate') document.querySelector('.results-bar').scrollIntoView({ block: 'nearest' });
    return true;
  }
  const changed = (target) => {
    if (target.name === 'catalog-sort') current.sort = target.value;
    current.page = 1;
    update();
  };
  const detailRows = (pairs) =>
    `<dl class="detail-list">${pairs.map(([key, value, resourceId]) => `<div><dt>${e(key)}</dt><dd ${resourceId ? `data-resource-download-count="${e(resourceId)}"` : ''}>${e(value)}</dd></div>`).join('')}</dl>`;
  const textSection = (title, data) =>
    data &&
    (Array.isArray(data)
      ? `<h2>${e(title)}</h2><ul>${data.map((item) => `<li>${e(item)}</li>`).join('')}</ul>`
      : `<h2>${e(title)}</h2><p>${e(data)}</p>`);
  const sampleNames = {
    PDF: 'Lesson observation checklist',
    DOCX: 'School improvement action plan',
    XLSX: 'Training attendance tracker',
    PPTX: 'Formative assessment workshop',
  };
  const sampleInfo = {
    PDF: 'Observe learning, capture objective classroom evidence and agree on a follow-up.',
    DOCX: 'Set a priority, choose a success measure, assign an owner and schedule a review.',
    XLSX: 'Track workshop attendance and compare participant totals in a sample workbook.',
    PPTX: 'Explore formative checks with a short practice activity and exit ticket.',
  };
  const sampleExcerpts = {
    PDF: [
      'The teacher explains what students should learn.',
      'Students explain their thinking in their own words.',
      'The teacher checks understanding across the class.',
    ],
    DOCX: [
      'Sample priority: increase accurate grade-level reading from 55% to 75%.',
      'The English lead coordinates the baseline assessment.',
      'Class teachers record guided-reading sessions.',
    ],
    XLSX: [
      'Workshop dates and fictional participants',
      'Attendance entries for each session',
      'Calculated totals for participants and sessions',
    ],
    PPTX: [
      'Choose one idea every student needs to grasp.',
      'Give everyone two minutes to respond in writing.',
      'Scan the answers for a misconception you can address now.',
    ],
  };
  function preview(entry) {
    const name = sampleNames[entry.format];
    return `<div class="doc-preview"><div class="card-icon">${icon('file-text', 22)}</div><h3>${e(name || 'Education sample')}</h3><p>${e(sampleInfo[entry.format] || 'Fictional education template.')}</p>${sampleExcerpts[entry.format] ? `<ul>${sampleExcerpts[entry.format].map((item) => `<li>${e(item)}</li>`).join('')}</ul>` : ''}<p>Demonstration download. Listings in this format share this sample file.</p>${entry.format === 'PDF' ? `<a class="link" href="${e(formatSample(entry.format))}" target="_blank" rel="noopener noreferrer">Open sample PDF </a>` : ''}</div>`;
  }
  function detail(name, id) {
    const closedJob = name === 'jobs';
    const entry = D.get(name, id);
    if (
      !entry ||
      (id && entry.id !== id) ||
      !(D.publicRecord(entry) || (closedJob && entry.status === 'Closed'))
    )
      return null;
    let body, info, actions;
    if (name === 'training') {
      const trainer = trainerOf(entry);
      body =
        U.image(entry.image, 'Educators in a professional learning setting').replace(
          '<img',
          '<img class="detail-image"',
        ) +
        textSection('Program overview', entry.description) +
        textSection('Learning objectives', entry.objectives) +
        textSection('Course outline', entry.outline) +
        (entry.schedule?.length ? textSection('Training schedule', entry.schedule) : '') +
        textSection(
          'Trainer profile',
          trainer
            ? trainer.name + ', ' + trainer.designation + '. ' + trainer.bio
            : 'Trainer confirmation is pending.',
        ) +
        textSection('Who should attend', entry.audience) +
        textSection('Eligibility', entry.eligibility) +
        textSection('Certification', entry.certificate);
      info = [
        ['Date', formatDate(entry.date)],
        ['Duration', entry.duration],
        ['Venue', entry.venue],
        ['Mode', entry.mode],
        ['Registration fee', money(entry.fee)],
        ['Available seats', D.seats(entry.id)],
        ['Registration deadline', formatDate(entry.deadline)],
      ];
      actions = openTraining(entry)
        ? link('training-registration', 'Register now', 'button primary', '', { id: entry.id })
        : badge(trainingLabel(entry), 'gold');
    } else if (name === 'resources') {
      body =
        textSection('About this resource', entry.description) + '<h2>Document preview</h2>' + preview(entry);
      info = [
        ['Category', entry.category],
        ['File type', entry.format],
        ['Sample size', C.sampleSize[entry.format] || entry.size],
        ['Published', formatDate(entry.createdAt)],
        ['Access', entry.access],
        ['Downloads', entry.downloads, entry.id],
      ];
      actions = btn('Download sample', 'download', 'button primary', 'file-text', { id: entry.id });
    } else {
      const school = schoolOf(entry);
      body =
        textSection('Role overview', entry.description) +
        textSection('Responsibilities', entry.responsibilities) +
        textSection('Qualifications and experience', entry.qualification + ' · ' + entry.experience) +
        textSection('Employment benefits', entry.benefits) +
        textSection(
          'About the school',
          school
            ? school.name + ' is a fictional partner school in ' + school.city + '.'
            : 'This vacancy is provided by a fictional partner school.',
        );
      info = [
        ['School', school?.name || 'Partner school'],
        ['Location', entry.city],
        ['Employment', entry.type],
        ['Qualification', entry.qualification],
        ['Experience', entry.experience],
        ['Salary range', salary(entry)],
        ['Posted', formatDate(entry.createdAt)],
        ['Deadline', formatDate(entry.deadline)],
        ['Status', D.open(entry) ? 'Open' : 'Closed'],
      ];
      actions = D.open(entry)
        ? link('apply-job', 'Apply now', 'button primary', '', { id: entry.id })
        : badge('Applications closed', 'gold');
    }
    const related = collection(name)
      .filter((item) => item.id !== entry.id)
      .sort((a, b) => Number(b.category === entry.category) - Number(a.category === entry.category))
      .slice(0, 3);
    return {
      title: entry.title,
      html: `<div class="listing-detail"><div class="detail-summary">${badge(entry.category)}${detailRows(info)}${actions}</div><article class="prose">${body}</article>${related.length ? `<section class="related-links"><h3>Related listings</h3><ul>${related.map((item) => `<li>${link(types[name].detail, item.title, 'link', '', { id: item.id })}</li>`).join('')}</ul></section>` : ''}</div>`,
    };
  }
  async function download(target) {
    try {
      const entry = await D.download(target.dataset.id);
      const sample = formatSample(entry.format);
      if (!sample) throw new Error('No sample is available in this format.');
      U.file(sample, 'key2school-' + entry.format.toLowerCase() + '-sample.' + entry.format.toLowerCase());
      U.toast('Sample download prepared.');
      update();
      document.querySelectorAll('[data-resource-download-count]').forEach((counter) => {
        if (counter.dataset.resourceDownloadCount === entry.id) counter.textContent = String(entry.downloads);
      });
    } catch (error) {
      U.toast(error.message, true);
    }
  }
  window.K2Catalogues = Object.freeze({
    mount,
    update,
    handle,
    changed,
    detail,
    card,
    download,
    preview,
    formatSample,
    categories,
    collection,
    trainerOf,
    schoolOf,
    schoolMark,
    openTraining,
    detailRows,
  });
})();
