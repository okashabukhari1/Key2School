'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    Cat = K2Catalogues,
    Schema = K2AdminSchema;
  const { e, link, btn, icon, badge } = U;
  const badgeTone = (status) =>
    ['Published', 'Active', 'Hired', 'Confirmed', 'Present', 'Resolved'].includes(status)
      ? 'success'
      : ['Archived', 'Closed', 'Rejected', 'Inactive', 'Absent', 'Urgent', 'Cancelled', 'Expired'].includes(
            status,
          )
        ? 'danger'
        : ['New', 'Draft', 'New Application', 'Shortlisted', 'High', 'Pending', 'Unmarked'].includes(status)
          ? 'gold'
          : 'teal';
  let state;
  const selectLabel = (table, id, field = 'name') => D.get(table, id)?.[field] || '—';
  const refs = {
    schoolId: ['schools', 'name'],
    trainingId: ['training', 'title'],
    jobId: ['jobs', 'title'],
    roleId: ['roles', 'name'],
  };
  const fieldValue = (table, record, key) => {
    if (key === 'status' && table === 'jobs' && record.status === 'Published' && !D.open(record))
      return 'Expired';
    if (key === 'program') return selectLabel('training', record.trainingId, 'title');
    if (key === 'school') return selectLabel('schools', record.schoolId);
    if (key === 'candidate') return selectLabel('candidates', record.candidateId);
    if (key === 'job') return selectLabel('jobs', record.jobId, 'title');
    if (key === 'role') return selectLabel('roles', record.roleId);
    if (key === 'resource') return selectLabel('resources', record.resourceId, 'title');
    if (key === 'approved') return record.approved === true ? 'Approved' : 'Demo only';
    if (key === 'seats') return D.seats(record.id);
    if (key === 'applicationCount')
      return D.list('applications').filter((item) => item.jobId === record.id).length;
    if (key === 'moduleCount')
      return record.modules?.includes('*') ? 'All modules' : (record.modules?.length || 0) + ' modules';
    return record[key] ?? '';
  };
  const ownerPage = {
    trainers: 'training',
    registrations: 'registrations',
    attendance: 'registrations',
    downloads: 'resources',
    applications: 'jobs',
    recruitmentRequests: 'inquiries',
    testimonials: 'content',
    faq: 'content',
    team: 'content',
    audit: 'audit-logs',
    roles: 'users',
    newsletter: 'inquiries',
  };
  const writable = (name) => D.allowed(ownerPage[name] || name);
  const canRecruit = () => D.allowed('candidates') || D.allowed('recruitment');
  const allowed = (name) => {
    if (name === 'applications') return D.allowed('jobs') || canRecruit();
    if (name === 'interviews' || name === 'placements') return canRecruit();
    return writable(name);
  };
  const collection = (name) => (name === 'attendance' ? 'registrations' : name);
  function sourceRows(name) {
    if (name === 'placements') return D.placements();
    if (name === 'interviews') {
      const applications = new Map(D.list('applications').map((record) => [record.id, record]));
      return D.list('candidates').flatMap((record) =>
        (record.interviews || []).map((interview) => ({
          ...interview,
          candidateId: record.id,
          jobId: applications.get(interview.applicationId)?.jobId || '',
        })),
      );
    }
    return D.list(collection(name));
  }
  const status = (value) => badge(value, badgeTone(value));
  function recordActions(name, record) {
    let actions = '';
    const data = { store: name, id: record.id };
    if (['candidates', 'applications', 'interviews', 'placements'].includes(name) && canRecruit()) {
      const id = name === 'candidates' ? record.id : record.candidateId;
      const tab = name === 'candidates' ? 'candidates' : name;
      actions += link('jobs', 'View candidate', 'button secondary small', 'eye', { tab, id }, 'admin');
    }
    if (name === 'attendance')
      actions += btn('Mark attendance', 'record-edit', 'button secondary small', 'pencil', data);
    else if (!['interviews', 'placements'].includes(name) && !(name === 'applications' && canRecruit())) {
      const details = btn('View', 'record-view', 'button secondary small', 'eye', data);
      const edit = Schema.definitions[name].fields
        ? btn('Edit', 'record-edit', 'button secondary small', 'pencil', data)
        : '';
      actions += details + edit;
    }
    return actions ? `<div class="actions">${actions}</div>` : '—';
  }
  function mount(name, initial = {}, options = {}) {
    const def = Schema.definitions[name];
    if (!allowed(name)) return K2Public.errorPage('403');
    state = {
      name,
      title: options.title || def.title,
      predicate: options.predicate || (() => true),
      module: options.module,
      page: 1,
      size: 12,
      query: '',
      filters: { ...initial },
      sort: '',
      order: 1,
      hidden: new Set(),
      selection: new Set(),
      rows: [],
      columns: [],
    };
    const listing = sourceRows(name).filter(state.predicate);
    const filterSpecs = (def.filters || [])
      .filter((key) => !options.hiddenFilters?.includes(key))
      .map((key) => {
        const values = [...new Set(listing.map((record) => fieldValue(name, record, key)).filter(Boolean))];
        const options = values
          .map((value) => ({
            value,
            label: refs[key] ? selectLabel(...[refs[key][0], value, refs[key][1]]) : value,
          }))
          .sort((a, b) => String(a.label).localeCompare(b.label, undefined, { numeric: true }));
        if (initial[key] && !options.some((item) => item.value === initial[key]))
          options.push({
            value: initial[key],
            label: refs[key] ? selectLabel(refs[key][0], initial[key], refs[key][1]) : initial[key],
          });
        return { name: key, label: Schema.filterLabels[key] || key, options };
      });
    const initialSort =
      (['interviews', 'placements'].includes(name) ? 'date' : '') ||
      def.columns.find(([key]) => key === 'createdAt')?.[0] ||
      def.columns.find(([key]) => ['date', 'name', 'title'].includes(key))?.[0] ||
      def.columns[0][0];
    state.sort = initialSort;
    state.order = initialSort === 'createdAt' || ['interviews', 'placements'].includes(name) ? -1 : 1;
    const add =
      def.fields && !def.restricted && writable(name)
        ? btn('Add ' + def.singular, 'record-edit', 'button primary', 'plus', { store: name })
        : '';
    return `<section class="panel admin-record-panel" data-record-table="${e(name)}"><div class="admin-section-title"><div><h2>${e(state.title)}</h2><p id="admin-count" role="status"></p></div><div class="actions">${options.links || ''}${add}${btn('Export CSV', 'records-export', 'button secondary', 'file-text')}${btn('Print', 'records-print', 'button secondary', 'printer')}</div></div><form id="admin-record-filters" class="admin-filters">${U.field({ name: 'q', label: 'Search records', type: 'search', placeholder: 'Search by name, title or reference' })}${filterSpecs.map((spec) => U.field(spec, initial)).join('')}${U.field({ name: 'sort', label: 'Sort by', options: def.columns.map(([value, label]) => ({ value, label })) }, { sort: initialSort })}${U.field(
      {
        name: 'order',
        label: 'Order',
        options: [
          { value: '1', label: 'Ascending' },
          { value: '-1', label: 'Descending' },
        ],
      },
      { order: state.order },
    )}<div class="actions"><button type="submit" class="button primary">Apply</button>${btn('Clear', 'records-clear', 'button secondary')}</div></form>${name === 'candidates' ? `<div class="candidate-toolbar"><details><summary>Visible columns</summary><div class="column-picker">${def.columns.map(([key, label]) => `<label><input type="checkbox" data-column="${key}" checked> ${e(label)}</label>`).join('')}</div></details><div class="actions"><output id="selected-count">0 selected</output>${btn('Export selected', 'bulk-export', 'button secondary small', 'file-text')}${btn('Change stage', 'bulk-stage', 'button secondary small', 'kanban')}</div></div>` : ''}<p class="admin-scroll-tip">Scroll the table to view more columns.</p><div id="admin-records-output"></div></section>`;
  }
  function update() {
    const output = document.getElementById('admin-records-output');
    if (!output || !state) return;
    const { name, filters, query, sort, order } = state;
    const def = Schema.definitions[name];
    const filterList = Object.entries(filters).filter(([, value]) => value);
    const all = sourceRows(name).filter(state.predicate);
    state.rows = all
      .filter((entry) => {
        const search = [
          ...def.columns.map(([key]) => fieldValue(name, entry, key)),
          entry.description,
          entry.message,
          entry.id,
        ]
          .join(' ')
          .toLowerCase();
        return (
          search.includes(query) &&
          filterList.every(([key, value]) => String(fieldValue(name, entry, key)) === value)
        );
      })
      .sort(
        (a, b) =>
          String(fieldValue(name, a, sort)).localeCompare(String(fieldValue(name, b, sort)), undefined, {
            numeric: true,
          }) * order,
      );
    state.columns = def.columns
      .filter(([key]) => !state.hidden.has(key))
      .map(([key, label]) => ({
        label,
        value: (record) =>
          ['createdAt', 'date', 'deadline'].includes(key)
            ? U.formatDate(record[key], true)
            : fieldValue(name, record, key),
        ...(['status', 'attendance', 'priority'].includes(key)
          ? { html: (record) => status(fieldValue(name, record, key)) }
          : {}),
      }));
    const pages = Math.max(1, Math.ceil(state.rows.length / state.size));
    state.page = Math.min(pages, Math.max(1, state.page));
    const listing = state.rows.slice((state.page - 1) * state.size, state.page * state.size);
    const columns = [...state.columns, { label: 'Actions', html: (record) => recordActions(name, record) }];
    if (name === 'candidates')
      columns.unshift({
        label: 'Select',
        html: (record) =>
          `<input type="checkbox" data-select-id="${e(record.id)}" aria-label="${e('Select ' + record.name)}" ${state.selection.has(record.id) ? 'checked' : ''}>`,
      });
    const selectAll =
      listing.length && name === 'candidates'
        ? `<label class="select-page"><input type="checkbox" data-select-page ${listing.every((record) => state.selection.has(record.id)) ? 'checked' : ''}> Select page</label>`
        : '';
    output.innerHTML =
      selectAll + U.table(columns, listing, state.title) + U.pagination(state.page, pages, state.rows.length);
    document.getElementById('admin-count').textContent =
      state.rows.length + (state.rows.length === 1 ? ' record' : ' records');
    const selection = document.getElementById('selected-count');
    if (selection) selection.textContent = state.selection.size + ' selected';
    U.refreshIcons();
  }
  function filter(form) {
    const { q, sort, order, ...options } = U.values(form);
    Object.assign(state, {
      query: q.toLowerCase(),
      sort,
      order: Number(order) || 1,
      filters: options,
      page: 1,
    });
    update();
  }
  function changed(target) {
    if (!state) return false;
    if (target.dataset.column) {
      if (!target.checked && state.hidden.size >= Schema.definitions[state.name].columns.length - 1) {
        target.checked = true;
        U.toast('Keep at least one visible column.', true);
        return true;
      }
      if (target.checked) state.hidden.delete(target.dataset.column);
      else state.hidden.add(target.dataset.column);
    } else if (target.dataset.selectId) {
      if (target.checked) state.selection.add(target.dataset.selectId);
      else state.selection.delete(target.dataset.selectId);
    } else if (Object.hasOwn(target.dataset, 'selectPage')) {
      state.rows.slice((state.page - 1) * state.size, state.page * state.size).forEach((record) => {
        if (target.checked) state.selection.add(record.id);
        else state.selection.delete(record.id);
      });
    } else return false;
    update();
    return true;
  }
  function editor(name, id) {
    const def = Schema.definitions[name];
    if (!def?.fields || !writable(name)) return;
    const record = id ? D.get(collection(name), id) : {};
    if (!record) return U.toast('This record is no longer available.', true);
    const fields = def.fields();
    const prefill = { ...record };
    if (name === 'categories' && state?.module) {
      const moduleField = fields.find((spec) => spec.name === 'module');
      moduleField.options = moduleField.options.filter((option) => option.value === state.module);
      prefill.module = state.module;
    }
    fields
      .filter((spec) => spec.array)
      .forEach((spec) => {
        prefill[spec.name] = Array.isArray(prefill[spec.name])
          ? prefill[spec.name].join('\n')
          : prefill[spec.name];
      });
    const role =
      name === 'roles'
        ? `<div class="full"><h3>Module access</h3><p>Module access is simulated in this browser.</p><div class="column-picker">${K2Admin.permissions.map(([module, label]) => `<label><input type="checkbox" value="${module}" data-permission ${record.modules?.includes('*') || record.modules?.includes(module) ? 'checked' : ''} ${record.modules?.includes('*') ? 'disabled' : ''}> ${e(label)}</label>`).join('')}</div></div>`
        : '';
    U.dialog(
      name === 'attendance' ? 'Mark attendance' : id ? 'Edit ' + def.singular : 'Add ' + def.singular,
      `<form class="form-grid" data-admin-form="record" data-store="${e(name)}" data-id="${e(id || '')}" novalidate><div class="notice danger full" data-form-error hidden role="alert"></div>${fields.map((spec) => U.field(spec, prefill)).join('')}${role}<div class="actions full"><button type="submit" class="button primary">Save changes</button></div></form>`,
      true,
      'drawer',
    );
  }
  async function save(form) {
    const { store: name, id } = form.dataset;
    if (!writable(name)) throw new Error('This account lacks permission for that change.');
    const fields = Schema.definitions[name].fields();
    const data = K2Forms.validate(form, true);
    fields
      .filter((spec) => spec.array)
      .forEach((spec) => {
        data[spec.name] = (data[spec.name] || '')
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean);
      });
    fields
      .filter((spec) => spec.type === 'number' && data[spec.name] !== '')
      .forEach((spec) => {
        data[spec.name] = Number(data[spec.name]);
      });
    if (name === 'training' && data.deadline > data.date)
      throw new Error('The registration deadline must be on or before the program start date.');
    if (name === 'jobs' && data.salaryMin > data.salaryMax)
      throw new Error('Maximum salary must be at least the minimum salary.');
    if (name === 'categories' && id && D.get(name, id)?.module !== data.module)
      throw new Error('Create a new category to use the same label in a different module.');
    if (name === 'roles')
      data.modules = D.get('roles', id)?.modules?.includes('*')
        ? ['*']
        : [...form.querySelectorAll('[data-permission]:checked')].map((input) => input.value);
    if (name === 'candidates' && !id) {
      Object.assign(data, {
        status: 'New Application',
        history: [{ status: 'New Application', date: D.timestamp() }],
        notes: [],
        interviews: [],
        referrals: [],
        cv: null,
      });
    }
    if (name === 'testimonials') data.approved = Boolean(data.approved);
    if (name === 'resources') {
      data.size = K2Config.sampleSize[data.format];
      if (!id) data.downloads = 0;
    }
    if (
      name === 'roles' &&
      id === D.session()?.role.id &&
      !data.modules.includes('*') &&
      !data.modules.includes('users')
    )
      throw new Error('Switch roles before removing your own access to user management.');
    await D.save(collection(name), data, id);
  }
  const exportSelection = () => {
    const records = D.list('candidates').filter((record) => state.selection.has(record.id));
    if (!records.length) return U.toast('Select candidates first.', true);
    U.csv('selected-candidates', state.columns, records);
  };
  function bulkStage() {
    if (!state.selection.size) return U.toast('Select candidates first.', true);
    U.dialog(
      'Change selected candidates’ stage',
      `<form class="form-grid" data-admin-form="bulk-stage" novalidate><div class="notice danger full" data-form-error hidden role="alert"></div>${U.field({ name: 'status', label: 'Recruitment stage', options: K2Config.stages, required: true })}<div class="actions full"><button type="submit" class="button primary">Update ${state.selection.size} candidates</button></div></form>`,
    );
  }
  async function saveStage(form) {
    const data = K2Forms.validate(form);
    if (!D.allowed('candidates')) throw new Error('This account lacks candidate access.');
    await D.moveCandidates([...state.selection], data.status);
    state.selection.clear();
  }
  function handle(action, target) {
    if (action === 'record-edit') editor(target.dataset.store, target.dataset.id);
    else if (action === 'records-export' && state && allowed(state.name))
      U.csv(state.name, state.columns, state.rows);
    else if (action === 'records-print') {
      if (state && allowed(state.name) && document.getElementById('admin-records-output'))
        U.printTable(state.title, state.columns, state.rows);
      else window.print();
    } else if (action === 'bulk-export') exportSelection();
    else if (action === 'bulk-stage') bulkStage();
    else if (action === 'records-clear') {
      const form = document.getElementById('admin-record-filters');
      form.querySelectorAll('input,select').forEach((control) => {
        if (!['sort', 'order'].includes(control.name)) control.value = '';
      });
      filter(form);
    } else if (action === 'paginate' && document.getElementById('admin-records-output')) {
      state.page = Number(target.dataset.page);
      update();
      document.getElementById('admin-records-output').scrollIntoView({ block: 'nearest' });
    } else return false;
    return true;
  }
  window.K2AdminRecords = Object.freeze({
    mount,
    update,
    filter,
    changed,
    handle,
    editor,
    save,
    saveStage,
    status,
    writable,
    allowed,
    fieldValue,
  });
})();
