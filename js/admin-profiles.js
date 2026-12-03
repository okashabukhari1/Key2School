'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    C = K2Config,
    S = K2AdminSchema,
    R = K2AdminRecords,
    Cat = K2Catalogues;
  const { e, link, btn, badge, icon } = U;
  const adminLink = (page, label, style = 'link', glyph = '', values = {}) =>
    link(page, label, style, glyph, values, 'admin');
  const lookup = (store, id, key = 'name') => D.get(store, id)?.[key] || 'Unavailable';
  const pairs = (values) => Cat.detailRows(values.filter(([, value]) => value !== '' && value != null));
  const history = (entries) =>
    entries?.length
      ? `<ol class="timeline">${entries.map((entry) => `<li>${R.status(entry.status)} <time>${e(U.formatDate(entry.date || entry.createdAt, true))}</time></li>`).join('')}</ol>`
      : '<p>No activity recorded.</p>';
  const notes = (entries) =>
    entries?.length
      ? `<ul class="note-list">${entries.map((note) => `<li>${e(typeof note === 'string' ? note : note.message || note.text)}</li>`).join('')}</ul>`
      : '<p>No internal notes yet.</p>';
  const rowColumns = (defs) => defs.map(([label, value]) => ({ label, value }));
  const section = (title, body, action = '') =>
    `<section class="panel profile-panel"><div class="admin-section-title"><h2>${e(title)}</h2>${action}</div>${body}</section>`;
  function candidate(id) {
    if (!D.allowed('candidates') && !D.allowed('recruitment')) return K2Public.errorPage('403');
    const entry = D.get('candidates', id);
    if (!entry)
      return U.empty(
        'Candidate unavailable',
        'Choose a current record from the candidate database.',
        'users',
      );
    const canEdit = D.allowed('candidates');
    const canMove = canEdit || D.allowed('recruitment');
    const data = { store: 'candidates', id };
    const actions =
      (canEdit ? btn('Edit profile', 'record-edit', 'button secondary', 'pencil', data) : '') +
      (canMove ? btn('Change stage', 'candidate-stage', 'button primary', 'kanban', { id }) : '') +
      (canEdit && entry.status !== 'Archived'
        ? btn('Archive', 'record-status', 'button secondary', 'archive', { ...data, status: 'Archived' })
        : '') +
      btn('Print profile', 'print-dialog', 'button secondary', 'printer');
    const vacancyApps = D.list('applications').filter((item) => item.candidateId === id);
    const applicationColumns = rowColumns([
      ['Reference', (item) => item.id],
      ['Vacancy', (item) => lookup('jobs', item.jobId, 'title')],
      ['Stage', (item) => item.status],
      ['Applied', (item) => U.formatDate(item.createdAt, true)],
    ]);
    if (canMove)
      applicationColumns.push({
        label: 'Action',
        html: (item) =>
          btn('Update stage', 'candidate-stage', 'button secondary small', '', { id, application: item.id }),
      });
    const applicationTable = U.table(applicationColumns, vacancyApps, 'Candidate application history');
    const concerns = entry.referrals
      ?.map(
        (item) =>
          `<li><strong>${e(lookup('schools', item.schoolId))}</strong> · ${e(item.jobId ? lookup('jobs', item.jobId, 'title') : 'General referral')} · ${e(U.formatDate(item.createdAt, true))}</li>`,
      )
      .join('');
    const interviews = entry.interviews
      ?.map(
        (item) =>
          `<li><strong>${e(U.formatDate(item.date, true))} ${e(item.time)}</strong> · ${e(item.location)}${item.notes ? `<p>${e(item.notes)}</p>` : ''}</li>`,
      )
      .join('');
    const events = D.list('audit')
      .filter((item) => item.recordId === id)
      .slice(0, 15);
    const eventList = events.length
      ? `<ul class="note-list">${events.map((item) => `<li>${e(item.action)} · ${e(item.actor)} · ${e(U.formatDate(item.createdAt, true))}</li>`).join('')}</ul>`
      : '<p>No demo updates recorded for this profile.</p>';
    const whatsapp = String(entry.phone || '').replace(/[^0-9]/g, '');
    const contact = `<div class="actions">${U.contactLink('mailto', entry.email, 'Draft email')}${whatsapp ? `<a href="https://wa.me/${e(whatsapp)}" target="_blank" rel="noopener noreferrer">Open WhatsApp</a>` : ''}</div><p>These links refer to fictional contact details.</p>`;
    return `<div class="panel profile-head"><div><span class="eyebrow">${e(id)}</span><h2>${e(entry.name)}</h2><p>${e(entry.designation)} · ${e(entry.city)}</p>${R.status(entry.status)}</div><div class="actions">${actions}</div></div><div class="profile-grid">${section(
      'Personal information',
      pairs([
        ['Name', entry.name],
        ['Email', entry.email],
        ['Phone', entry.phone],
        ['City', entry.city],
        ['Profile date', U.formatDate(entry.createdAt, true)],
      ]) + contact,
    )}${section(
      'Professional information',
      pairs([
        ['Qualification', entry.qualification],
        ['Experience', entry.experience],
        ['Preferred role', entry.position],
        ['Specialization', entry.specialization],
        ['Preferred location', entry.preferredCity],
        ['Employment', entry.type],
        ['Expected salary', entry.salary ? U.money(entry.salary) : ''],
      ]) + (entry.cover ? `<p>${e(entry.cover)}</p>` : ''),
    )}${section('Application history', applicationTable)}${section('Mock CV', entry.cv ? `<p>Fictional PDF metadata · ${e(Math.round((entry.cv.size || 0) / 1024))} KB</p>${btn('Preview example CV', 'candidate-cv', 'button secondary', 'file-text')}` : '<p>No sample CV metadata is attached.</p>')}${section('Recruiter notes', notes(entry.notes), canEdit ? btn('Add note', 'candidate-note', 'button secondary small', 'plus', { id }) : '')}${section('Interview schedule', interviews ? `<ul>${interviews}</ul>` : '<p>No interviews scheduled.</p>', canMove ? btn('Schedule', 'candidate-interview', 'button secondary small', 'calendar-days', { id }) : '')}${section('School referrals', concerns ? `<ul>${concerns}</ul>` : '<p>No referrals recorded.</p>', canMove ? btn('Add referral', 'candidate-referral', 'button secondary small', 'plus', { id }) : '')}${section('Status history', history(entry.history))}${section('Activity timeline', eventList)}</div>`;
  }
  function openCandidate(id) {
    if (!D.allowed('candidates') && !D.allowed('recruitment')) return;
    const record = D.get('candidates', id);
    if (!record) return U.toast('This candidate is no longer available.', true);
    U.dialog('Candidate record', candidate(id), true, 'drawer');
  }
  let pipelineView = 'board';
  let pipelineQuery = '';
  function pipeline() {
    return `<section class="panel pipeline-panel"><div class="admin-section-title"><div><h2>Recruitment stages</h2><p>Move a card to update the candidate and their most recent open application. Use the stage selector to switch applications.</p></div><div class="toolbar-tabs">${btn('Kanban', 'pipeline-view', 'button secondary small', 'kanban', { view: 'board' })}${btn('Table', 'pipeline-view', 'button secondary small', 'list', { view: 'table' })}</div></div><form id="pipeline-search" class="actions">${U.field({ name: 'q', label: 'Find a candidate', type: 'search', placeholder: 'Name, city or position' }, { q: pipelineQuery })}<button class="button primary" type="submit">Search</button></form><div id="pipeline-output"></div></section>`;
  }
  function updatePipeline() {
    const output = document.getElementById('pipeline-output');
    if (!output) return;
    document
      .querySelectorAll('[data-action=pipeline-view]')
      .forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.view === pipelineView)));
    const records = D.list('candidates').filter(
      (entry) =>
        C.stages.includes(entry.status) &&
        [entry.name, entry.city, entry.position, entry.id].join(' ').toLowerCase().includes(pipelineQuery),
    );
    if (!records.length) output.innerHTML = U.empty();
    else if (pipelineView === 'table')
      output.innerHTML = U.table(
        [
          {
            label: 'Candidate',
            html: (entry) => adminLink('jobs', entry.name, 'link', '', { tab: 'pipeline', id: entry.id }),
          },
          { label: 'Position', value: (entry) => entry.position },
          { label: 'City', value: (entry) => entry.city },
          { label: 'Stage', html: (entry) => R.status(entry.status) },
          {
            label: 'Actions',
            html: (entry) =>
              btn('Change stage', 'candidate-stage', 'button secondary small', 'kanban', { id: entry.id }),
          },
        ],
        records,
        'Recruitment pipeline',
      );
    else
      output.innerHTML = `<div class="kanban" role="region" aria-label="Recruitment board" tabindex="0">${C.stages
        .map((stage) => {
          const group = records.filter((entry) => entry.status === stage);
          return `<section class="lane" data-stage="${e(stage)}"><header><h3>${e(stage)}</h3>${badge(group.length)}</header>${group.length ? group.map((entry) => `<article class="kanban-card" draggable="true" data-candidate="${e(entry.id)}">${adminLink('jobs', entry.name, 'link', '', { tab: 'pipeline', id: entry.id })}<p>${e(entry.position)} · ${e(entry.city)}</p>${btn('Move', 'candidate-stage', 'button secondary small', '', { id: entry.id })}</article>`).join('') : '<p class="lane-empty">Drop a candidate here.</p>'}</section>`;
        })
        .join('')}</div>`;
    U.refreshIcons();
  }
  let dragged = '';
  function drag(event) {
    if (event.type === 'dragstart') {
      const card = event.target.closest('[data-candidate]');
      if (!card) return;
      dragged = card.dataset.candidate;
      event.dataTransfer.setData('text/plain', dragged);
      event.dataTransfer.effectAllowed = 'move';
    } else if (event.type === 'dragend') {
      dragged = '';
      document.querySelectorAll('.lane.drag-over').forEach((node) => node.classList.remove('drag-over'));
    } else {
      const lane = event.target.closest('[data-stage]');
      if (!lane || !dragged) return;
      if (event.type === 'dragover') {
        event.preventDefault();
        lane.classList.add('drag-over');
      } else if (event.type === 'dragleave') {
        if (!lane.contains(event.relatedTarget)) lane.classList.remove('drag-over');
      } else {
        event.preventDefault();
        const id = dragged;
        dragged = '';
        lane.classList.remove('drag-over');
        D.moveCandidate(id, lane.dataset.stage)
          .then(() => {
            updatePipeline();
            const moved = [...document.querySelectorAll('[data-candidate]')].find(
              (card) => card.dataset.candidate === id,
            );
            if (moved && !matchMedia('(prefers-reduced-motion: reduce)').matches)
              moved.animate(
                [
                  { opacity: 0.6, transform: 'translateY(5px)' },
                  { opacity: 1, transform: 'none' },
                ],
                { duration: 200, easing: 'ease-out' },
              );
            U.toast('Recruitment stage updated.');
          })
          .catch((error) => U.toast(error.message, true));
      }
    }
  }
  const pipelineFilter = (form) => {
    pipelineQuery = U.values(form).q.toLowerCase();
    updatePipeline();
  };
  function candidateForm(kind, id, selectedApplication) {
    const record = D.get('candidates', id);
    if (!record) return;
    const applications = D.list('applications').filter((item) => item.candidateId === id);
    const options = applications.map((item) => ({
      value: item.id,
      label: lookup('jobs', item.jobId, 'title') + ' · ' + item.status,
    }));
    const application = S.select('applicationId', 'Update which application?', [
      ...options,
      { value: 'profile', label: 'Candidate profile only' },
    ]);
    const prefill = {
      status: applications.find((item) => item.id === selectedApplication)?.status || record.status,
      applicationId: selectedApplication || D.recentOpenApplication(id)?.id || 'profile',
    };
    const common = {
      date: S.date('date', 'Interview date'),
      time: S.required('time', 'Time', { type: 'time' }),
      school: S.select('schoolId', 'Partner school', S.entities('schools')),
    };
    const forms = {
      stage: [
        'Change recruitment stage',
        [S.select('status', 'Stage', C.stages), ...(options.length ? [application] : [])],
      ],
      note: ['Add recruiter note', [S.text('note', 'Internal note', true)]],
      interview: [
        'Schedule interview',
        [
          common.date,
          common.time,
          S.required('location', 'Venue or meeting location'),
          S.text('notes', 'Interview notes'),
          ...(options.length ? [application] : []),
        ],
      ],
      referral: [
        'Refer candidate to school',
        [
          common.school,
          S.select('jobId', 'Related job', S.entities('jobs', 'title'), '', false),
          S.text('notes', 'Referral notes'),
        ],
      ],
    };
    const [title, fields] = forms[kind];
    U.dialog(
      title,
      `<form class="form-grid" data-admin-form="candidate-${kind}" data-id="${e(id)}" novalidate><div class="notice danger full" data-form-error hidden role="alert"></div>${fields.map((spec) => U.field(spec, prefill)).join('')}<div class="actions full"><button type="submit" class="button primary">Save</button></div></form>`,
    );
  }
  async function saveCandidateForm(kind, form) {
    const id = form.dataset.id;
    const record = D.get('candidates', id);
    if (!record || !(D.allowed('candidates') || D.allowed('recruitment')))
      throw new Error('This candidate is unavailable for your account.');
    if (kind === 'note' && !D.allowed('candidates'))
      throw new Error('This account lacks permission to edit notes.');
    const value = K2Forms.validate(form, true);
    if (kind === 'stage')
      await D.moveCandidate(id, value.status, value.applicationId === 'profile' ? null : value.applicationId);
    else if (kind === 'note')
      await D.save('candidates', { notes: [value.note, ...(record.notes || [])] }, id);
    else if (kind === 'interview') {
      if (value.date < D.date()) throw new Error('Choose an interview date on or after today.');
      await D.recordCandidateAction(
        id,
        'interviews',
        { ...value, applicationId: value.applicationId === 'profile' ? null : value.applicationId },
        'Interview Scheduled',
      );
    } else if (kind === 'referral') {
      if (value.jobId && D.get('jobs', value.jobId)?.schoolId !== value.schoolId)
        throw new Error('The selected job belongs to a different school.');
      await D.recordCandidateAction(
        id,
        'referrals',
        { ...value, createdAt: D.timestamp() },
        'Referred to School',
      );
    }
  }
  const overview = (name, record) => {
    if (name === 'schools') {
      const vacancies = D.allowed('jobs')
        ? D.list('jobs').filter((entry) => entry.schoolId === record.id && D.open(entry))
        : [];
      const requests = D.allowed('inquiries')
        ? D.list('recruitmentRequests').filter(
            (entry) => entry.schoolId === record.id || entry.institution === record.name,
          )
        : [];
      const canRecruit = D.allowed('candidates') || D.allowed('recruitment');
      const candidates = canRecruit
        ? D.list('candidates').filter((entry) => entry.referrals?.some((item) => item.schoolId === record.id))
        : [];
      const placements = canRecruit ? D.placements().filter((entry) => entry.schoolId === record.id) : [];
      const training = D.allowed('inquiries')
        ? D.list('inquiries').filter(
            (entry) =>
              entry.type === 'Training' &&
              (entry.schoolId === record.id || entry.institution === record.name),
          )
        : [];
      const snippet = (label, items, key) =>
        `<h3>${label} (${items.length})</h3>${items.length ? `<ul>${items.map((item) => `<li>${e(item[key])}</li>`).join('')}</ul>` : '<p>No related records.</p>'}`;
      return (
        pairs([
          ['School', record.name],
          ['City', record.city],
          ['Contact', record.contact],
          ['Email', record.email],
          ['Phone', record.phone],
          ['Partnership', record.status],
        ]) +
        snippet('Active vacancies', vacancies, 'title') +
        snippet('Recruitment requests', requests, 'position') +
        snippet('Referred candidates', candidates, 'name') +
        snippet('Successful placements', placements, 'name') +
        snippet('Training requests', training, 'subject') +
        '<h3>Internal notes</h3>' +
        notes(record.notes)
      );
    }
    if (name === 'inquiries' || name === 'recruitmentRequests') {
      const inbox =
        name === 'recruitmentRequests' && record.inquiryId ? D.get('inquiries', record.inquiryId) : record;
      return (
        pairs([
          ['Reference', record.id],
          ['Type', record.type],
          ['Contact', record.name],
          ['Email', record.email],
          ['Phone', record.phone],
          ['Institution', record.institution],
          ['City', record.city],
          ['Priority', record.priority],
          ['Status', record.status],
          ['Position', record.position],
          ['Vacancies', record.vacancies],
          ['Salary range', record.salary],
          ['Qualification', record.qualification],
          ['Experience', record.experience],
          ['Employment', record.employmentType || record.typeEmployment],
          ['Topic', record.subject],
          ['Requested service', record.service],
          ['Participants', record.participants],
          ['Preferred date', record.preferredDate],
          ['Preferred mode', record.mode],
          ['Resource category', record.category],
          [
            'Resource request type',
            record.kind === 'physical'
              ? 'Physical toolkit'
              : record.kind === 'digital'
                ? 'Digital teaching resource'
                : '',
          ],
          ['File format', record.format],
          ['Joining date', record.joiningDate],
        ]) +
        (record.message ? `<h3>Message</h3><p>${e(record.message)}</p>` : '') +
        (record.requirements ? `<h3>Additional requirements</h3><p>${e(record.requirements)}</p>` : '') +
        '<h3>Internal notes</h3>' +
        notes(inbox?.notes) +
        '<h3>Status history</h3>' +
        history(inbox?.history)
      );
    }
    if (name === 'resources')
      return (
        pairs([
          ['Reference', record.id],
          ['Category', record.category],
          ['Downloads', record.downloads],
          ['Visibility', record.status],
        ]) +
        `<p>${e(record.description)}</p>` +
        Cat.preview(record)
      );
    const def = S.definitions[name];
    const fields = def.fields?.() || def.columns.map(([name, label]) => ({ name, label }));
    return pairs(
      fields.map((spec) => {
        const value = record[spec.name];
        const option = Array.isArray(spec.options)
          ? spec.options.find((item) => typeof item === 'object' && item.value === value)
          : null;
        return [spec.label, option?.label || (Array.isArray(value) ? value.join(' · ') : value)];
      }),
    );
  };
  function recordView(name, id) {
    if (!R.allowed(name)) return;
    const def = S.definitions[name];
    const record = D.get(name, id);
    if (!record) return U.toast('This record is unavailable.', true);
    const data = { store: name, id };
    const related = (page, label, values) => adminLink(page, label, 'button secondary small', '', values);
    let actions = def.fields ? btn('Edit', 'record-edit', 'button primary small', 'pencil', data) : '';
    if (name === 'jobs' && (D.allowed('jobs') || D.allowed('candidates')))
      actions += related('jobs', 'View applications', { tab: 'applications', jobId: id });
    if (name === 'training' && D.allowed('registrations'))
      actions += related('training', 'View participants', { tab: 'registrations', trainingId: id });
    if (name === 'recruitmentRequests' && record.inquiryId)
      actions += btn('Update request', 'record-edit', 'button secondary small', 'inbox', {
        store: 'inquiries',
        id: record.inquiryId,
      });
    if (def.publish) {
      if (D.publicRecord(record))
        actions += link(def.preview, 'Public page', 'button secondary small', '', {
          [def.previewKey]: id,
        });
      actions += btn(
        D.publicRecord(record) ? 'Unpublish' : 'Publish',
        'record-status',
        'button secondary small',
        'eye',
        { ...data, status: D.publicRecord(record) ? 'Draft' : 'Published' },
      );
      actions += btn('Duplicate', 'record-duplicate', 'button secondary small', 'copy', data);
      if (record.status !== 'Archived')
        actions += btn('Archive', 'record-status', 'button secondary small', 'archive', {
          ...data,
          status: 'Archived',
        });
      if (name === 'jobs' && record.status === 'Published')
        actions += btn('Close listing', 'record-status', 'button secondary small', 'archive', {
          ...data,
          status: 'Closed',
        });
    }
    if (name === 'schools' || name === 'registrations')
      actions += btn('Print record', 'print-dialog', 'button secondary small', 'printer');
    if (!def.readonly && name !== 'audit' && name !== 'inquiries' && name !== 'candidates')
      actions += btn('Delete', 'record-delete', 'button destructive small', 'trash-2', data);
    U.dialog(
      record.title || record.name || record.subject || def.singular,
      `<div class="prose">${overview(name, record)}</div><hr><div class="actions">${actions}</div>`,
      true,
      'drawer',
    );
  }
  async function mutation(action, target) {
    const { store: name, id, status } = target.dataset;
    if (!R.writable(name)) return U.toast('This account cannot change that record.', true);
    const record = D.get(name, id);
    if (!record) return U.toast('This record is no longer available.', true);
    try {
      if (action === 'record-delete') {
        if (
          !(await U.confirmAction(
            'Delete this record?',
            'The selected fictional record will be removed from this browser.',
            'Delete',
          ))
        )
          return;
        await D.remove(name, id);
      } else if (action === 'record-duplicate') {
        const { id, createdAt, updatedAt, ...copy } = record;
        await D.save(name, {
          ...copy,
          title: copy.title + ' (copy)',
          status: 'Draft',
          ...(name === 'resources' ? { downloads: 0 } : {}),
        });
      } else {
        if (
          status === 'Archived' &&
          !(await U.confirmAction(
            'Archive this record?',
            'Archived records remain available to administrators.',
            'Archive',
          ))
        )
          return;
        if (name === 'candidates') await D.moveCandidate(id, status);
        else await D.save(name, { status }, id);
      }
      document.getElementById('dialog').close();
      K2Admin.refresh();
      U.toast(
        action === 'record-delete'
          ? 'Record deleted.'
          : action === 'record-duplicate'
            ? 'Draft copy created.'
            : 'Record updated.',
      );
    } catch (error) {
      U.toast(error.message, true);
    }
  }
  function handle(action, target) {
    if (action === 'record-view') recordView(target.dataset.store, target.dataset.id);
    else if (['record-status', 'record-duplicate', 'record-delete'].includes(action))
      mutation(action, target);
    else if (action === 'pipeline-view') {
      pipelineView = target.dataset.view;
      updatePipeline();
    } else if (
      ['candidate-stage', 'candidate-note', 'candidate-interview', 'candidate-referral'].includes(action)
    )
      candidateForm(action.slice(10), target.dataset.id, target.dataset.application);
    else if (action === 'candidate-cv')
      U.dialog(
        'Sample CV metadata',
        `<p>The browser holds fictional file metadata only. Open the fictional CV below.</p><a class="button primary" href="${e(U.asset(C.sampleCV))}" target="_blank" rel="noopener noreferrer">${icon('file-text')} Open sample CV</a>`,
      );
    else if (action === 'print-dialog') {
      document.body.classList.add('print-dialog');
      window.addEventListener('afterprint', () => document.body.classList.remove('print-dialog'), {
        once: true,
      });
      window.print();
    } else return false;
    return true;
  }
  window.K2AdminProfiles = Object.freeze({
    candidate,
    openCandidate,
    pipeline,
    updatePipeline,
    pipelineFilter,
    drag,
    handle,
    saveCandidateForm,
  });
})();
