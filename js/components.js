'use strict';

(() => {
  const { escape: e, https, csvCell } = K2Safe;
  const C = K2Config;
  const app = document.getElementById('app');
  const base = document.body.dataset.base;
  const local = location.protocol === 'file:';
  const params = new URLSearchParams(location.search);
  const url = (page, values = {}, area = 'public') => {
    const route = K2Routes.resolve(page, values, area);
    const search = new URLSearchParams();
    if (local) search.set(area === 'admin' ? 'admin' : 'view', route.page);
    for (const [key, value] of Object.entries(route.values))
      if (value != null && value !== '' && !['admin', 'view'].includes(key)) search.set(key, value);
    const path = local ? 'index.html' : (area === 'admin' ? 'admin/' : '') + route.page + '.html';
    return base + path + (search.size ? '?' + search : '') + (route.hash ? '#' + route.hash : '');
  };
  const asset = (path) => base + path;
  const image = (name, alt, hero = false) => {
    const key = C.images.includes(name) ? name : 'workshop';
    const [width, height] = C.imageDimensions[key] || [960, 720];
    return `<img src="${asset('assets/images/' + key + '.webp')}" alt="${e(alt)}" width="${width}" height="${height}" ${hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
  };
  const galleryImage = (entry) =>
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(entry.photo || '')
      ? `<img src="${e(entry.photo)}" alt="${e(entry.alt || entry.title)}" width="${Number(entry.width) || 1000}" height="${Number(entry.height) || 750}" loading="lazy" decoding="async">`
      : image(entry.image, entry.alt || entry.title);
  const icons = new Set([
    'message-circle',
    'images',
    'image',
    'lightbulb',
    'palette',
    'menu',
    'x',
    'graduation-cap',
    'book-open',
    'briefcase-business',
    'phone',
    'mail',
    'map-pin',
    'clock',
    'calendar-days',
    'search',
    'list',
    'grid-2x2',
    'users',
    'circle-check',
    'shield-check',
    'target',
    'sparkles',
    'building-2',
    'handshake',
    'clipboard-check',
    'layout-dashboard',
    'files',
    'tags',
    'kanban',
    'inbox',
    'panels-top-left',
    'chart-no-axes-combined',
    'scroll-text',
    'settings',
    'bell',
    'plus',
    'printer',
    'pencil',
    'trash-2',
    'archive',
    'copy',
    'ellipsis',
    'file-text',
    'linkedin',
    'facebook',
    'instagram',
    'badge-check',
    'sliders-horizontal',
    'panel-left',
    'circle-alert',
    'circle-help',
    'user-round',
    'clipboard-list',
    'eye',
    'command',
    'circle-dollar-sign',
    'calendar-check',
    'presentation',
    'notebook-pen',
  ]);
  const icon = (name, size = 18) =>
    icons.has(name)
      ? `<i data-lucide="${name}" width="${size}" height="${size}" aria-hidden="true"></i>`
      : '';
  const refreshIcons = () => window.lucide?.createIcons();
  const link = (page, label, style = 'link', glyph = '', values = {}, area = 'public') =>
    `<a class="${e(style)}" href="${e(url(page, values, area))}">${e(label)}${glyph ? icon(glyph) : ''}</a>`;
  const btn = (label, action, style = 'button secondary', glyph = '', attrs = {}) =>
    `<button type="button" class="${e(style)}" data-action="${e(action)}" ${Object.entries(attrs)
      .map(([key, value]) => `data-${key}="${e(value)}"`)
      .join(' ')}>${glyph ? icon(glyph) : ''}${e(label)}</button>`;
  const badge = (label, tone = '') => `<span class="badge ${e(tone)}">${e(label)}</span>`;
  const logo = (area = 'public') =>
    `<a class="brand official-brand" href="${e(url(area === 'admin' ? 'dashboard' : 'index', {}, area))}" aria-label="${e(C.brand)} ${area === 'admin' ? 'workspace' : 'home'}"><img src="${e(asset(C.logo))}" alt="" width="763" height="571">${area === 'admin' ? '<span><b>Key2School</b><small>ADMIN WORKSPACE</small></span>' : ''}</a>`;
  const empty = (
    title = 'No matching records',
    message = 'Try changing the search or filters.',
    glyph = 'search',
  ) => `<div class="empty">${icon(glyph, 27)}<h3>${e(title)}</h3><p>${e(message)}</p></div>`;
  const formatDate = (value, short = false) => {
    const input = String(value || '');
    const parsed = new Date(input.length === 10 ? input + 'T12:00:00' : input);
    return input && !Number.isNaN(parsed.valueOf())
      ? new Intl.DateTimeFormat('en-PK', {
          day: 'numeric',
          month: short ? 'short' : 'long',
          year: 'numeric',
        }).format(parsed)
      : '—';
  };
  const money = (value) => 'PKR ' + (Number(value) || 0).toLocaleString('en-PK');
  const heading = (label, desc, actions = '') =>
    `<div class="section-heading"><div><h2>${e(label)}</h2>${desc ? `<p>${e(desc)}</p>` : ''}</div>${actions}</div>`;
  const intro = (title, desc, parent, extra = '') =>
    `<section class="page-intro"><div class="shell"><nav aria-label="Breadcrumb" class="breadcrumb">${link('index', 'Home')}${parent ? link(parent[0], parent[1]) + icon('', 14) : ''}<span aria-current="page">${e(title)}</span></nav><h1>${e(title)}</h1>${desc ? `<p>${e(desc)}</p>` : ''}${extra}</div></section>`;
  const toast = (message, error = false) => {
    const node = document.getElementById('toast');
    node.textContent = message;
    node.classList.toggle('danger', error);
    node.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => {
      node.hidden = true;
    }, 4600);
  };
  const dialog = (title, body, wide = false, mode = '') => {
    const node = document.getElementById('dialog');
    node.classList.toggle('wide', wide);
    node.classList.toggle('drawer', mode === 'drawer');
    node.classList.toggle('lightbox', mode === 'lightbox');
    node.innerHTML = `<header><h2 id="dialog-title">${e(title)}</h2><form method="dialog"><button class="icon-button" aria-label="Close dialog">${icon('x')}</button></form></header><div class="dialog-content">${body}</div>`;
    if (!node.open) node.showModal();
    else
      node
        .querySelector(
          '.dialog-content input,.dialog-content button,.dialog-content select,.dialog-content textarea,header button',
        )
        ?.focus();
    refreshIcons();
    return node;
  };
  const confirmAction = (title, message, label = 'Confirm') =>
    new Promise((resolve) => {
      const box = dialog(
        title,
        `<p>${e(message)}</p><form method="dialog" class="actions"><button class="button secondary" value="cancel">Cancel</button><button class="button destructive" value="yes">${e(label)}</button></form>`,
      );
      box.returnValue = '';
      box.addEventListener('close', () => resolve(box.returnValue === 'yes'), { once: true });
    });
  const file = (href, filename) => {
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
  };
  const csv = (name, columns, records) => {
    const rows = [
      columns.map((column) => csvCell(column.label)),
      ...records.map((record) => columns.map((column) => csvCell(column.value(record)))),
    ];
    const blob = new Blob(['\uFEFF', rows.map((row) => row.join(',')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const objectUrl = URL.createObjectURL(blob);
    file(objectUrl, name + '.csv');
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    toast('CSV export prepared.');
  };
  function printTable(title, columns, records) {
    const sheet = document.createElement('section');
    sheet.id = 'print-sheet';
    sheet.innerHTML = `<h1>${e(title)}</h1><p>${e(C.brand)} demonstration · ${formatDate(new Date())} · ${records.length} records</p>${table(columns, records, title)}`;
    document.getElementById(sheet.id)?.remove();
    document.body.append(sheet);
    document.body.classList.add('print-table');
    window.addEventListener(
      'afterprint',
      () => {
        document.body.classList.remove('print-table');
        sheet.remove();
      },
      { once: true },
    );
    window.print();
  }
  const table = (columns, records, label = 'Records') =>
    records.length
      ? `<div class="table-scroll" role="region" aria-label="${e(label)}" tabindex="0"><table><thead><tr>${columns.map((column) => `<th scope="col">${e(column.label)}</th>`).join('')}</tr></thead><tbody>${records.map((record) => `<tr>${columns.map((column) => `<td>${column.html ? column.html(record) : e(column.value(record))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      : empty();
  const fieldExamples = {
    name: 'e.g. Amina Malik',
    contact: 'e.g. Amina Malik',
    institution: 'e.g. Crescent Model School',
    company: 'Describe what your organization does.',
    address: 'e.g. Karachi, Pakistan',
    email: 'e.g. amina@example.com',
    phone: 'e.g. +92 300 000 0101',
    whatsapp: 'e.g. 923000000101',
    location: 'e.g. Karachi or online',
    venue: 'e.g. Main campus training room',
    designation: 'e.g. Primary school teacher',
    position: 'e.g. Mathematics teacher',
    specialization: 'e.g. Early years literacy',
    qualification: 'e.g. B.Ed.',
    experience: 'e.g. 3 years',
    subject: 'e.g. Request for a teacher workshop',
    title: 'e.g. Classroom assessment workshop',
    description: 'Summarize what this is and who it is for.',
    details: 'Enter one point per line.',
    duration: 'e.g. 2 hours',
    fee: 'e.g. 2500',
    capacity: 'e.g. 25',
    salary: 'e.g. 60000',
    participants: 'e.g. 20',
    vacancies: 'e.g. 2',
    cover: 'Summarize your teaching experience and interests.',
    message: 'Describe what you need and include any relevant details.',
    requirements: 'e.g. Weekend availability or accessibility needs',
    note: 'Record relevant observations or follow-up actions.',
    notes: 'Record relevant observations or follow-up actions.',
    bio: 'Summarize relevant experience and qualifications.',
    alt: 'e.g. Teachers discussing lesson plans at a workshop',
    question: 'e.g. Can we book a workshop for our school?',
    answer: 'Write a direct answer to the question.',
    q: 'Search by keyword',
  };
  const nativeFieldHints = {
    date: 'Choose a date.',
    time: 'Choose a time.',
    file: 'Choose a file from your device.',
  };
  let fieldId = 0;
  const field = (spec, values = {}) => {
    const {
      name,
      label,
      required = false,
      type = 'text',
      options,
      hint = nativeFieldHints[type],
      placeholder,
      min,
      max,
      pattern,
    } = spec;
    const value = values[name] ?? spec.value ?? '';
    const id = 'field-' + ++fieldId;
    const opt = (entry) => (typeof entry === 'string' ? [entry, entry] : [entry.value, entry.label]);
    const supportsPlaceholder =
      !options && ['text', 'email', 'tel', 'search', 'number', 'url', 'textarea'].includes(type);
    const fallback = { url: 'https://example.com', number: 'Enter a number' };
    const example =
      placeholder ||
      (Object.hasOwn(fieldExamples, name)
        ? fieldExamples[name]
        : fallback[type] || 'Enter ' + label.toLowerCase());
    const placeholderAttribute = supportsPlaceholder ? ` placeholder="${e(example)}"` : '';
    const shared = `id="${id}" name="${e(name)}" ${hint ? `aria-describedby="${id}-hint"` : ''} ${required ? 'required' : ''}`;
    const control = options
      ? `<span class="select-control"><select ${shared}><option value="">${e(spec.empty || (required ? 'Select ' : 'Any ') + label.toLowerCase())}</option>${options
          .map(opt)
          .map(
            ([key, text]) =>
              `<option value="${e(key)}" ${String(key) === String(value) ? 'selected' : ''}>${e(text)}</option>`,
          )
          .join('')}</select><span aria-hidden="true">…</span></span>`
      : type === 'textarea'
        ? `<textarea ${shared}${placeholderAttribute} rows="4" maxlength="${e(max || 3000)}">${e(value)}</textarea>`
        : type === 'checkbox'
          ? `<input type="checkbox" ${shared} ${value ? 'checked' : ''}>`
          : `<input type="${e(type)}" ${shared}${placeholderAttribute} ${type === 'file' ? `accept="${e(spec.accept || 'application/pdf,.pdf')}"` : `value="${e(value)}"`} ${min !== undefined ? `min="${e(min)}"` : ''} ${max !== undefined && ['number', 'date'].includes(type) ? `max="${e(max)}"` : ''} ${!['number', 'date', 'file'].includes(type) ? `maxlength="${e(max || 180)}"` : ''} ${pattern ? `pattern="${e(pattern)}"` : ''}>`;
    return `<div class="field ${spec.wide || ['textarea', 'checkbox', 'file'].includes(type) ? 'full' : ''} ${type === 'checkbox' ? 'check-field' : ''}">${type === 'checkbox' ? control : ''}<label for="${id}">${e(label)}${required ? ' <span class="required" aria-hidden="true">*</span>' : ''}</label>${type === 'checkbox' ? '' : control}${hint ? `<small id="${id}-hint">${e(hint)}</small>` : ''}</div>`;
  };
  const values = (form) =>
    Object.fromEntries(
      [...new FormData(form)].map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]),
    );
  const pagination = (page, pages, count) =>
    count
      ? `<div class="pagination"><span>Page ${page} of ${pages} · ${count} records</span><div><button class="button secondary small" type="button" data-action="paginate" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="Previous page">Previous</button><button class="button secondary small" type="button" data-action="paginate" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="Next page">Next</button></div></div>`
      : '';
  const safeSocial = (social) => {
    const links = ['linkedin', 'facebook', 'instagram']
      .map((name) => [name, https(social?.[name])])
      .filter(([, href]) => href);
    return links
      .map(
        ([name, href]) =>
          `<a href="${e(href)}" target="_blank" rel="noopener noreferrer" aria-label="${name}">${icon(name, 16)}</a>`,
      )
      .join('');
  };
  const contactLink = (type, value, label = value) => {
    const target =
      type === 'tel'
        ? String(value || '').replace(/[^+\d]/g, '')
        : /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(value)
          ? value
          : '';
    return target ? `<a href="${type}:${e(target)}">${e(label)}</a>` : e(label);
  };
  window.K2UI = Object.freeze({
    app,
    base,
    local,
    params,
    url,
    asset,
    image,
    galleryImage,
    icon,
    refreshIcons,
    link,
    btn,
    badge,
    logo,
    empty,
    formatDate,
    money,
    heading,
    intro,
    toast,
    dialog,
    confirmAction,
    file,
    csv,
    printTable,
    table,
    field,
    values,
    pagination,
    safeSocial,
    contactLink,
    e,
  });
})();
