'use strict';

(() => {
  const key = 'key2school-demo-v1';
  const sessionKey = 'key2school-demo-session';
  const prefixes = {
    training: 'TR',
    trainers: 'TN',
    resources: 'RS',
    jobs: 'JB',
    candidates: 'CD',
    applications: 'AP',
    registrations: 'RG',
    schools: 'SC',
    inquiries: 'IQ',
    recruitmentRequests: 'RQ',
    testimonials: 'TS',
    faq: 'FQ',
    team: 'TM',
    categories: 'CT',
    roles: 'RL',
    users: 'AD',
    downloads: 'DL',
    newsletter: 'NL',
    audit: 'AU',
    gallery: 'PHOTO',
  };
  let snapshot;
  let serialized;
  let fixtures;
  let activeUser;
  let sessionStorageAvailable = true;
  let storageAvailable = true;
  let operationQueue = Promise.resolve();
  const timestamp = () => new Date().toISOString();
  const date = () => {
    const now = new Date();
    return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const reference = (collection) =>
    prefixes[collection] +
    '-' +
    (
      window.crypto?.randomUUID?.().replaceAll('-', '').slice(0, 12) ||
      Math.random().toString(36).slice(2) + Date.now().toString(36)
    ).toUpperCase();
  function restoreFields(record, example) {
    if (!example) return record;
    const recovered = { ...record };
    for (const [key, value] of Object.entries(example)) {
      const field = recovered[key];
      if (value == null || (field == null && typeof value === 'object' && !Array.isArray(value))) continue;
      if (Array.isArray(value)) {
        recovered[key] = Array.isArray(field)
          ? field.filter((item) => item != null && (typeof item === 'string' || typeof item === 'object'))
          : [];
      } else if (typeof value === 'object') {
        if (!field || typeof field !== 'object' || Array.isArray(field)) recovered[key] = value;
      } else if (typeof field !== typeof value) {
        recovered[key] =
          typeof value === 'number'
            ? Number(field) || 0
            : typeof value === 'boolean'
              ? false
              : typeof field === 'number'
                ? String(field)
                : '';
      }
    }
    return recovered;
  }
  function upgradeProfile(state, existing, defaults) {
    const profile = defaults.content?.find((record) => record.id === 'site');
    if (
      profile?.profileVersion !== 2 ||
      (Array.isArray(existing.content)
        ? existing.content.find((record) => record?.id === 'site')?.profileVersion || 0
        : 0) >= 2
    )
      return;
    const restored = state.content.find((record) => record.id === 'site');
    state.content = [
      {
        ...restored,
        ...window.K2Brand.details,
        id: 'site',
        privacy: restored?.privacy || profile.privacy,
        terms: restored?.terms || profile.terms,
      },
    ];
    const officialTraining = new Map(
      defaults.training.filter((training) => training.legacyTitle).map((training) => [training.id, training]),
    );
    const resourceGroups = new Map(
      defaults.resources
        .filter((resource) => resource.legacyCategory)
        .map((resource) => [resource.id, resource]),
    );
    state.training = state.training.map((record) => {
      const update = officialTraining.get(record.id);
      return update && record.title === update.legacyTitle && !record.updatedAt
        ? {
            ...record,
            title: update.title,
            category: update.category,
            description: update.description,
            objectives: update.objectives,
            outline: update.outline,
            venue: update.venue,
          }
        : record;
    });
    state.resources = state.resources.map((record) => {
      const update = resourceGroups.get(record.id);
      return update && record.category === update.legacyCategory && !record.updatedAt
        ? { ...record, category: update.category }
        : record;
    });
    window.K2Brand.resourceCategories.forEach((name) => {
      if (!state.categories.some((category) => category.module === 'resources' && category.name === name)) {
        const category = defaults.categories.find(
          (entry) => entry.module === 'resources' && entry.name === name,
        );
        if (category && !state.categories.some((entry) => entry.id === category.id))
          state.categories.push(category);
      }
    });
  }
  const read = () => {
    try {
      if (!storageAvailable && snapshot) return snapshot;
      const saved = localStorage.getItem(key);
      if (snapshot && saved === serialized) return snapshot;
      if (saved) {
        const state = JSON.parse(saved);
        if (state && typeof state === 'object' && !Array.isArray(state)) {
          fixtures ||= window.K2Seed();
          snapshot = Object.fromEntries(
            Object.entries(fixtures).map(([name, records]) => {
              const supplied = Array.isArray(state[name]) ? state[name] : records;
              const restored = supplied
                .filter((record) => record && typeof record === 'object' && typeof record.id === 'string')
                .map((record) =>
                  restoreFields(
                    ['content', 'settings'].includes(name) ? { ...records[0], ...record } : record,
                    records[0],
                  ),
                );
              return [name, !restored.length && ['content', 'settings'].includes(name) ? records : restored];
            }),
          );
          upgradeProfile(snapshot, state, fixtures);
          serialized = saved;
          return snapshot;
        }
      }
    } catch {
      // A damaged or unavailable browser store can be replaced with sample records.
    }
    if (!snapshot) {
      snapshot = window.K2Seed();
      persist(snapshot);
    }
    return snapshot;
  };
  const persist = (state, requireStorage = false) => {
    try {
      const encoded = JSON.stringify(state);
      localStorage.setItem(key, encoded);
      serialized = encoded;
      storageAvailable = true;
    } catch {
      if (requireStorage)
        throw new Error('This browser could not save the gallery. Free some storage and try again.');
      storageAvailable = false;
    }
    snapshot = state;
  };
  const list = (name) => copy(read()[name] || []);
  const get = (name, id) => list(name).find((entry) => entry.id === id);
  const emailOf = (value) =>
    String(value || '')
      .trim()
      .toLowerCase();
  const sameEmail = (left, right) => emailOf(left) === emailOf(right);
  const publicRecord = (record) => record?.status === 'Published';
  const open = (record) =>
    publicRecord(record) &&
    typeof record.deadline === 'string' &&
    /^\d{4}-\d{2}-\d{2}/.test(record.deadline) &&
    record.deadline.slice(0, 10) >= date();
  const seats = (id, state = read()) => {
    const program = state.training.find((item) => item.id === id);
    const used = state.registrations.filter(
      (item) => item.trainingId === id && item.status !== 'Cancelled',
    ).length;
    return Math.max(0, (Number(program?.capacity) || 0) - used);
  };
  const sessionId = () => {
    try {
      return sessionStorageAvailable ? localStorage.getItem(sessionKey) : activeUser;
    } catch {
      return activeUser;
    }
  };
  const session = () => {
    const user = get('users', sessionId());
    if (user?.status !== 'Active') return null;
    const role = get('roles', user.roleId);
    return role ? { ...user, role } : null;
  };
  const setSession = (value) => {
    activeUser = value;
    try {
      if (value) localStorage.setItem(sessionKey, value);
      else localStorage.removeItem(sessionKey);
      sessionStorageAvailable = true;
    } catch {
      sessionStorageAvailable = false;
      // In-memory sessions are sufficient when storage is disabled.
    }
  };
  const createRecord = (name, fields) => ({ ...fields, id: reference(name), createdAt: timestamp() });
  const audit = (state, action, collection, id) => {
    const actor = state.users?.find((item) => item.id === sessionId())?.name || 'Demo visitor';
    state.audit.unshift(createRecord('audit', { action, collection, recordId: id, actor }));
  };
  function change(action, name, update, requireStorage = false) {
    const run = () => {
      const state = copy(read());
      const record = update(state);
      const changes = Array.isArray(record) ? record : [record];
      changes.forEach((entry) => audit(state, action, name, entry.id));
      persist(state, requireStorage);
      return copy(record);
    };
    const pending = operationQueue.then(() =>
      window.navigator?.locks ? window.navigator.locks.request(key, run) : run(),
    );
    operationQueue = pending.catch(() => {});
    return pending;
  }
  function saveGallery(fields, id = '', remove = false) {
    return change(
      remove ? 'Removed gallery photo' : 'Published gallery photo',
      'content',
      (state) => {
        if (!allowed('content')) throw new Error('This account lacks content permissions.');
        const content = state.content.find((record) => record.id === 'site');
        const gallery = content.gallery || [];
        const index = gallery.findIndex((entry, i) => (entry.id || String(i)) === id);
        if (id && index < 0) throw new Error('This gallery entry is no longer available.');
        const next = [...gallery];
        if (remove) next.splice(index, 1);
        else {
          const previous = next[index];
          const entry = { ...previous, ...fields, id: previous?.id || reference('gallery') };
          if (index < 0) next.push(entry);
          else next[index] = entry;
        }
        if (next.reduce((total, entry) => total + (entry.photo?.length || 0), 0) > 1500000)
          throw new Error('The demo gallery is full. Remove an uploaded photo before adding another.');
        content.gallery = next;
        return content;
      },
      true,
    );
  }
  const allowed = (module) => {
    const modules = session()?.role.modules;
    return Array.isArray(modules) && (modules.includes('*') || modules.includes(module));
  };
  function save(name, fields, id) {
    return change(id ? 'Updated' : 'Created', name, (state) => {
      const entries = state[name];
      if (!entries || (!prefixes[name] && name !== 'content' && name !== 'settings'))
        throw new Error('Unknown record type.');
      const index = id ? entries.findIndex((item) => item.id === id) : -1;
      if (id && index < 0) throw new Error('This record is no longer available.');
      if (
        name === 'users' &&
        fields.email &&
        entries.some((item) => item.id !== id && sameEmail(item.email, fields.email))
      )
        throw new Error('A user already has that email.');
      if (name === 'users' && id === sessionId() && fields.status && fields.status !== 'Active')
        throw new Error('Switch users before deactivating this account.');
      if (name === 'users' && id === sessionId() && fields.roleId && fields.roleId !== entries[index]?.roleId)
        throw new Error('Switch users before changing your role.');
      if (
        name === 'categories' &&
        entries.some(
          (item) =>
            item.id !== id &&
            item.module === fields.module &&
            item.name.toLowerCase() === fields.name?.toLowerCase(),
        )
      )
        throw new Error('This category already exists.');
      const previous = entries[index];
      if (name === 'registrations' && previous) {
        const nextStatus = fields.status || previous.status;
        if (nextStatus !== 'Cancelled') {
          const email = fields.email || previous.email;
          if (previous.status === 'Cancelled' && !seats(previous.trainingId, state))
            throw new Error('This program has no available seats.');
          if (
            entries.some(
              (item) =>
                item.id !== id &&
                item.trainingId === previous.trainingId &&
                item.status !== 'Cancelled' &&
                sameEmail(item.email, email),
            )
          )
            throw new Error('This email is already registered for the program.');
        }
      }
      if (
        name === 'training' &&
        previous &&
        fields.capacity !== undefined &&
        state.registrations.filter((item) => item.trainingId === id && item.status !== 'Cancelled').length >
          Number(fields.capacity)
      )
        throw new Error('The limit cannot be lower than the number of current registrations.');
      if (name === 'candidates' && fields.email) {
        if (entries.some((item) => item.id !== id && sameEmail(item.email, fields.email)))
          throw new Error('A candidate already has that email.');
        fields = { ...fields, email: emailOf(fields.email) };
        if (previous && !sameEmail(previous.email, fields.email)) {
          if (
            state.applications.some((item) => item.candidateId !== id && sameEmail(item.email, fields.email))
          )
            throw new Error('That email belongs to another application.');
          state.applications
            .filter((item) => item.candidateId === id)
            .forEach((item) => {
              item.email = fields.email;
            });
        }
      }
      const record = previous
        ? { ...previous, ...fields, id, updatedAt: timestamp() }
        : createRecord(name, fields);
      if (name === 'inquiries' && fields.status && fields.status !== previous?.status) {
        record.history = [{ status: fields.status, date: timestamp() }, ...(previous?.history || [])];
        state.recruitmentRequests
          .filter((item) => item.inquiryId === id)
          .forEach((item) => {
            item.status = fields.status;
          });
      }
      if (
        name === 'categories' &&
        previous &&
        record.name !== previous.name &&
        record.module === previous.module
      ) {
        state[previous.module]
          ?.filter((item) => item.category === previous.name)
          .forEach((item) => {
            item.category = record.name;
          });
      }
      if (index < 0) entries.unshift(record);
      else entries[index] = record;
      return record;
    });
  }
  function remove(name, id) {
    return change('Deleted', name, (state) => {
      const record = state[name]?.find((item) => item.id === id);
      if (!record) throw new Error('This record is no longer available.');
      const references = {
        training: [['registrations', 'trainingId']],
        jobs: [['applications', 'jobId']],
        candidates: [['applications', 'candidateId']],
        schools: [
          ['jobs', 'schoolId'],
          ['recruitmentRequests', 'schoolId'],
          ['inquiries', 'schoolId'],
        ],
        resources: [['downloads', 'resourceId']],
        trainers: [['training', 'trainerId']],
        roles: [['users', 'roleId']],
        inquiries: [['recruitmentRequests', 'inquiryId']],
      };
      const referralField = name === 'schools' ? 'schoolId' : name === 'jobs' ? 'jobId' : '';
      const referred =
        referralField &&
        state.candidates.some((candidate) => candidate.referrals?.some((item) => item[referralField] === id));
      if (
        referred ||
        references[name]?.some(([table, field]) => state[table].some((item) => item[field] === id))
      )
        throw new Error('Linked records exist. Keep this record to preserve their history.');
      if (name === 'categories' && state[record.module]?.some((item) => item.category === record.name))
        throw new Error('Update records that still use this category first.');
      if (name === 'users' && id === sessionId())
        throw new Error('Switch users before removing this account.');
      state[name] = state[name].filter((item) => item.id !== id);
      return record;
    });
  }
  function register(fields) {
    return change('Registered', 'registrations', (state) => {
      const program = state.training.find((item) => item.id === fields.trainingId);
      if (!open(program)) throw new Error('Registration is closed for this program.');
      if (
        state.registrations.some(
          (item) =>
            item.trainingId === program.id &&
            item.status !== 'Cancelled' &&
            sameEmail(item.email, fields.email),
        )
      )
        throw new Error('This email is already registered for the program.');
      if (!seats(program.id, state)) throw new Error('This program has no available seats.');
      const record = createRecord('registrations', {
        ...fields,
        email: emailOf(fields.email),
        status: 'Confirmed',
        attendance: 'Unmarked',
      });
      state.registrations.unshift(record);
      return record;
    });
  }
  function apply(fields, jobId) {
    return change(jobId ? 'Applied' : 'Submitted CV', jobId ? 'applications' : 'candidates', (state) => {
      const existing = state.candidates.find((item) => sameEmail(item.email, fields.email));
      if (jobId && !open(state.jobs.find((item) => item.id === jobId)))
        throw new Error('Applications are closed for this vacancy.');
      if (
        jobId &&
        state.applications.some(
          (item) =>
            item.jobId === jobId &&
            (sameEmail(item.email, fields.email) || (existing && item.candidateId === existing.id)),
        )
      )
        throw new Error('This email has already applied for this vacancy.');
      if (!jobId && existing) throw new Error('This email already has a candidate profile.');
      if (existing?.status === 'Archived')
        throw new Error('This demo profile is archived. Use a different fictional email.');
      const status = 'New Application';
      const history = [{ status, date: timestamp() }];
      const email = emailOf(fields.email);
      // Persist a fixed fictional filename and size. The selected file is never read.
      const cv = fields.cv
        ? { name: 'sample-cv.pdf', type: 'application/pdf', size: Number(fields.cv.size) }
        : null;
      const candidate =
        existing ||
        createRecord('candidates', {
          ...fields,
          cv,
          email,
          status,
          history,
          notes: [],
          interviews: [],
          referrals: [],
        });
      if (!existing) state.candidates.unshift(candidate);
      if (!jobId) return candidate;
      if (existing) statusEntry(candidate, status);
      const job = state.jobs.find((item) => item.id === jobId);
      const application = createRecord('applications', {
        jobId,
        candidateId: candidate.id,
        schoolId: job.schoolId,
        email,
        status,
        history,
      });
      state.applications.unshift(application);
      return application;
    });
  }
  function statusEntry(record, status) {
    if (record.status === status) return;
    record.status = status;
    record.history = [{ status, date: timestamp() }, ...(record.history || [])];
  }
  const applicationsFor = (records, id) =>
    records
      .filter((item) => item.candidateId === id)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  function placements() {
    const state = read();
    const hired = state.applications.filter((item) => item.status === 'Hired');
    const fromApp = hired.map((app) => {
      const candidate = state.candidates.find((item) => item.id === app.candidateId);
      const job = state.jobs.find((item) => item.id === app.jobId);
      return {
        id: app.id,
        candidateId: app.candidateId,
        jobId: app.jobId,
        schoolId: app.schoolId || job?.schoolId,
        name: candidate?.name,
        position: job?.title || candidate?.position,
        date: app.history?.find((entry) => entry.status === 'Hired')?.date || app.createdAt,
      };
    });
    const standalone = state.candidates
      .filter((item) => item.status === 'Hired' && !hired.some((app) => app.candidateId === item.id))
      .map((item) => ({
        id: item.id,
        candidateId: item.id,
        name: item.name,
        position: item.position,
        date: item.history?.find((entry) => entry.status === 'Hired')?.date || item.createdAt,
      }));
    return [...fromApp, ...standalone];
  }
  const recentOpenApplication = (records, id) =>
    applicationsFor(records, id).find(
      (item) => !['Hired', 'Rejected', 'Withdrawn', 'Archived'].includes(item.status),
    );
  function updateCandidateStatus(state, record, status, applicationId) {
    if (status !== 'Archived' && window.K2Config && !window.K2Config.stages.includes(status))
      throw new Error('Select a valid recruitment stage.');
    const selected = applicationId
      ? state.applications.find((item) => item.id === applicationId && item.candidateId === record.id)
      : applicationId === null
        ? null
        : recentOpenApplication(state.applications, record.id);
    if (applicationId && !selected) throw new Error('Select an application for this candidate.');
    statusEntry(record, status);
    if (selected && status !== 'Archived') statusEntry(selected, status);
  }
  function moveCandidate(id, status, applicationId) {
    return change('Updated recruitment stage', 'candidates', (state) => {
      const record = state.candidates.find((item) => item.id === id);
      if (!record) throw new Error('This candidate is no longer available.');
      updateCandidateStatus(state, record, status, applicationId);
      return record;
    });
  }
  function moveCandidates(ids, status) {
    return change('Updated recruitment stage', 'candidates', (state) => {
      const selected = state.candidates.filter((record) => ids.includes(record.id));
      if (selected.length !== new Set(ids).size)
        throw new Error('One or more selected candidates are no longer available.');
      selected.forEach((record) => updateCandidateStatus(state, record, status));
      return selected;
    });
  }
  function recordCandidateAction(id, kind, fields, status) {
    return change(
      kind === 'interviews' ? 'Scheduled interview' : 'Recorded referral',
      'candidates',
      (state) => {
        const record = state.candidates.find((item) => item.id === id);
        if (!record || !['interviews', 'referrals'].includes(kind))
          throw new Error('This candidate action is unavailable.');
        record[kind] = [fields, ...(record[kind] || [])];
        const related = fields.jobId
          ? applicationsFor(state.applications, id).find((item) => item.jobId === fields.jobId)
          : null;
        updateCandidateStatus(
          state,
          record,
          status,
          fields.applicationId === null
            ? null
            : fields.applicationId || related?.id || (fields.jobId ? null : undefined),
        );
        return record;
      },
    );
  }
  function inquiry(fields) {
    return change('Submitted inquiry', 'inquiries', (state) => {
      const duplicate = state.inquiries.some(
        (item) =>
          sameEmail(item.email, fields.email) &&
          Date.now() - new Date(item.createdAt).getTime() < 300000 &&
          Object.entries(fields).every(([key, value]) => key === 'email' || item[key] === value),
      );
      if (duplicate) throw new Error('This inquiry was already submitted.');
      const school = state.schools?.find(
        (item) => item.name.toLowerCase() === fields.institution?.toLowerCase(),
      );
      const record = createRecord('inquiries', {
        ...fields,
        schoolId: school?.id || '',
        status: 'New',
        priority: 'Normal',
        notes: [],
        history: [{ status: 'New', date: timestamp() }],
      });
      state.inquiries.unshift(record);
      if (fields.type === 'Recruitment') {
        state.recruitmentRequests.unshift(
          createRecord('recruitmentRequests', {
            ...fields,
            schoolId: record.schoolId,
            inquiryId: record.id,
            status: 'New',
          }),
        );
      }
      return record;
    });
  }
  function download(id) {
    return change('Downloaded resource', 'resources', (state) => {
      const record = state.resources.find((item) => item.id === id);
      if (!publicRecord(record)) throw new Error('This resource is unavailable.');
      record.downloads = (Number(record.downloads) || 0) + 1;
      state.downloads.unshift(createRecord('downloads', { resourceId: id, category: record.category }));
      return record;
    });
  }
  function subscribe(email) {
    return change('Subscribed', 'newsletter', (state) => {
      if (state.newsletter.some((item) => sameEmail(item.email, email)))
        throw new Error('This email is already subscribed.');
      const record = createRecord('newsletter', { email: emailOf(email) });
      state.newsletter.unshift(record);
      return record;
    });
  }
  async function reset() {
    const run = () => persist(window.K2Seed());
    const pending = operationQueue.then(() =>
      window.navigator?.locks ? window.navigator.locks.request(key, run) : run(),
    );
    operationQueue = pending.catch(() => {});
    await pending;
  }
  function login(id) {
    const account = get('users', id);
    if (account?.status !== 'Active' || !get('roles', account.roleId))
      throw new Error('Select an active demo account.');
    setSession(id);
    return session();
  }
  window.K2DB = Object.freeze({
    list,
    get,
    save,
    remove,
    apply,
    register,
    moveCandidate,
    moveCandidates,
    recordCandidateAction,
    inquiry,
    download,
    subscribe,
    reset,
    login,
    session,
    logout: () => setSession(null),
    allowed,
    saveGallery,
    publicRecord,
    open,
    seats,
    date,
    timestamp,
    placements,
    recentOpenApplication: (id) => recentOpenApplication(list('applications'), id),
    storageAvailable: () => storageAvailable,
  });
})();
