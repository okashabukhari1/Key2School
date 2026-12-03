'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    C = K2Config;
  const req = (name, label, extra = {}) => ({ name, label, required: true, ...extra });
  const optional = (name, label, extra = {}) => ({ name, label, ...extra });
  const text = (name, label, required = false) => ({ name, label, type: 'textarea', required });
  const email = req('email', 'Demo email', {
    type: 'email',
    placeholder: 'alex@example.com',
    hint: 'Use example.com, example.org or a .test address.',
  });
  const phone = req('phone', 'Fictional phone number', { type: 'tel', placeholder: '+92 300 000 0101' });
  const city = req('city', 'City', { options: C.cities });
  const consent = req(
    'consent',
    'I am using fictional information and accept the demo privacy policy and terms.',
    { type: 'checkbox' },
  );
  const person = [req('name', 'Full name'), email, phone];
  const experience = [
    'Less than 1 year',
    '1 year',
    '2 years',
    '3 years',
    '4 years',
    '5 years',
    '6 years',
    '7 years',
    '8 years',
    '9 years',
    '10 years',
    '11+ years',
  ];
  const qualifications = [
    'Higher Secondary',
    'Bachelor’s degree',
    'B.Ed.',
    'M.Ed.',
    'BS Education',
    'MA English',
    'MSc Mathematics',
    'Montessori Diploma',
    'Master’s degree',
    'MPhil Education',
    'Doctorate',
    'Other',
  ];
  const types = ['Full-time', 'Part-time', 'Contract', 'Any'];
  const professional = [
    req('qualification', 'Highest qualification', { options: qualifications }),
    req('experience', 'Professional experience', { options: experience }),
    req('designation', 'Current designation'),
    req('position', 'Preferred position'),
    optional('specialization', 'Subject specialization'),
    req('preferredCity', 'Preferred job location', { options: C.cities }),
    req('type', 'Employment preference', { options: types }),
    optional('salary', 'Expected monthly salary (PKR)', { type: 'number', min: 0, max: 10000000 }),
    text('cover', 'Cover letter or professional introduction'),
    req('cv', 'Sample PDF CV (up to 5 MB)', {
      type: 'file',
      hint: 'Use the supplied sample PDF. Only fictional file metadata is stored.',
    }),
  ];
  const definitions = {
    'training-registration': {
      title: 'Training Registration',
      button: 'Register for program',
      desc: 'Reserve a place in a scheduled professional development program.',
      parent: ['training', 'Training Programs'],
      fields: () => [
        ...person,
        req('institution', 'Institution name'),
        req('designation', 'Current designation'),
        city,
        req('qualification', 'Qualification', { options: qualifications }),
        req('experience', 'Professional experience', { options: experience }),
        req('trainingId', 'Training program', {
          options: K2Catalogues.collection('training')
            .filter(K2Catalogues.openTraining)
            .map((record) => ({ value: record.id, label: record.title })),
        }),
        text('requirements', 'Additional requirements'),
      ],
    },
    'customized-training': {
      title: 'Customized School Training',
      button: 'Send training request',
      desc: 'Tell us which skills your school team needs to develop and when you would like the training to take place.',
      parent: ['training', 'Training Programs'],
      type: 'Training',
      fields: () => [
        req('institution', 'Institution name'),
        req('name', 'Contact person'),
        email,
        phone,
        city,
        req('subject', 'Training topic'),
        req('participants', 'Number of participants', { type: 'number', min: 1, max: 10000 }),
        req('preferredDate', 'Preferred date', { type: 'date', min: D.date() }),
        req('mode', 'Training mode', { options: ['Online', 'Physical', 'Hybrid'] }),
        text('message', 'Additional requirements'),
      ],
    },
    'request-resource': {
      title: 'Request a Resource',
      button: 'Send resource request',
      desc: 'Describe the teaching or school operations material you need.',
      parent: ['resources', 'School Resources'],
      type: 'Resource',
      fields: () => [
        ...person,
        req('institution', 'Institution name'),
        req('kind', 'Resource request type', {
          options: [
            { value: 'digital', label: 'Digital teaching resource' },
            { value: 'physical', label: 'Physical teaching toolkit' },
          ],
          value: 'digital',
        }),
        req('subject', 'Resource title or topic'),
        req('category', 'Category', { options: K2Catalogues.categories('resources') }),
        optional('format', 'Preferred digital file type', { options: C.format, empty: 'No preference' }),
        text('message', 'How should the resource work?', true),
      ],
    },
    'submit-cv': {
      title: 'Submit Your CV',
      button: 'Submit demo CV',
      desc: 'Create a fictional candidate profile for future school opportunities.',
      parent: ['jobs', 'School Jobs'],
      fields: () => [...person, city, ...professional],
    },
    'apply-job': {
      title: 'Apply for a Job',
      button: 'Submit demo application',
      desc: 'Apply to a specific vacancy using a fictional profile and the sample CV.',
      parent: ['jobs', 'School Jobs'],
      fields: () => [
        req('jobId', 'Vacancy', {
          options: K2Catalogues.collection('jobs')
            .filter(D.open)
            .map((record) => ({
              value: record.id,
              label: record.title + ' · ' + (K2Catalogues.schoolOf(record)?.name || record.city),
            })),
        }),
        ...person,
        city,
        ...professional,
      ],
    },
    'hire-staff': {
      title: 'Hire School Staff',
      button: 'Send recruitment request',
      desc: 'Share your hiring brief, from the role and required qualifications to your expected start date.',
      parent: ['jobs', 'School Jobs'],
      type: 'Recruitment',
      fields: () => [
        req('institution', 'School name'),
        req('name', 'Contact person'),
        req('designation', 'Designation'),
        email,
        phone,
        city,
        req('position', 'Required position'),
        req('vacancies', 'Number of vacancies', { type: 'number', min: 1, max: 1000 }),
        req('qualification', 'Required qualification'),
        req('experience', 'Required experience'),
        req('salary', 'Monthly salary range (PKR)'),
        req('typeEmployment', 'Employment type', { options: types.slice(0, 3) }),
        text('message', 'Job description', true),
        req('joiningDate', 'Expected joining date', { type: 'date', min: D.date() }),
        text('requirements', 'Additional requirements'),
      ],
    },
    contact: {
      title: 'Contact Us',
      button: 'Send demo inquiry',
      desc: 'Tell us what your school or team needs help with.',
      type: 'General',
      fields: () => [
        ...person,
        optional('institution', 'Institution name'),
        req('inquiryType', 'Inquiry type', {
          options: [
            { value: 'General', label: 'General inquiry' },
            { value: 'Consultancy', label: 'Consultancy or service request' },
            { value: 'Partnership', label: 'School partnership' },
          ],
          value: 'General',
        }),
        req('service', 'Required service', {
          options: [
            { value: 'general', label: 'General question' },
            ...K2Brand.details.services.map((service) => ({ value: service.id, label: service.title })),
          ],
          value: 'general',
        }),
        req('subject', 'Subject'),
        text('message', 'Message', true),
      ],
    },
  };
  function formPanel(page, options = {}) {
    const { id, service, type, kind } = options;
    const def = definitions[page];
    const training = page === 'training-registration';
    const application = page === 'apply-job';
    const cv = page === 'submit-cv' || application;
    const fields = def.fields();
    const selection = fields.find((field) => ['trainingId', 'jobId'].includes(field.name));
    const selected = selection?.options.find((entry) => entry.value === id);
    if (selection && (id ? !selected : !selection.options.length)) {
      return U.empty('This listing is closed', 'Choose an open listing to continue.', 'circle-alert');
    }
    const initial = {};
    if (selected) initial[selection.name] = id;
    if (application && selected) initial.position = D.get('jobs', id)?.title;
    if (page === 'contact') {
      if (K2Brand.details.services.some((entry) => entry.id === service)) initial.service = service;
      if (['General', 'Consultancy', 'Partnership'].includes(type)) initial.inquiryType = type;
      else if (initial.service) initial.inquiryType = 'Consultancy';
    }
    if (page === 'request-resource' && kind === 'physical') initial.kind = kind;
    const legal = (route, label) =>
      `<a class="link" href="${U.e(U.url(route))}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    const cvHelp = cv
      ? `<div class="actions full"><a class="link" href="${U.e(U.asset(C.sampleCV))}" download>${U.icon('file-text', 16)} Download the fictional sample CV</a><output data-file-feedback role="status"></output></div>`
      : '';
    const selectedName = selected ? `<p><strong>${U.e(selected.label)}</strong></p>` : '';
    return `<div class="workflow-form">${selectedName}<p class="notice">This preview stores fictional submissions in this browser.</p><form class="form-grid" data-public-form="${page}" novalidate><div class="notice danger full" role="alert" data-form-error hidden></div>${fields.map((spec) => U.field(spec, initial)).join('')}${cvHelp}${U.field(consent)}<div class="actions full">${legal('privacy', 'Privacy Policy')}${legal('terms', 'Terms &amp; Conditions')}</div><div class="actions full"><button class="button primary" type="submit">${def.button} </button></div></form></div>`;
  }
  function fileFeedback(target) {
    const feedback = target.form?.querySelector('[data-file-feedback]');
    if (!feedback) return;
    const selected = target.files[0];
    feedback.textContent = selected ? K2Safe.pdfError(selected) || 'PDF selected' : '';
  }
  function demoEmail(value) {
    return /^[^\s@]+@(?:example\.(?:com|net|org)|[a-z0-9.-]+\.(?:test|invalid))$/i.test(value);
  }
  function validate(form, publicForm = false) {
    form.querySelectorAll('.field-error').forEach((node) => node.remove());
    form.querySelectorAll('[aria-invalid]').forEach((node) => {
      node.removeAttribute('aria-invalid');
      const hint = document.getElementById(node.id + '-hint');
      if (hint) node.setAttribute('aria-describedby', hint.id);
      else node.removeAttribute('aria-describedby');
    });
    const values = U.values(form);
    const problems = [];
    for (const control of form.elements) {
      if (!control.name || !control.willValidate) continue;
      const value = values[control.name];
      let problem = '';
      if (control.required && (control.type === 'file' ? !value?.size : !value))
        problem = 'This field is required.';
      else if (!control.validity.valid) problem = control.validationMessage;
      else if (publicForm && control.type === 'email' && value && !demoEmail(value))
        problem = 'Use a fictional demo email address such as alex@example.com.';
      else if (
        control.type === 'tel' &&
        value &&
        (!/^\+?[0-9][0-9()\s-]*$/.test(value) || !/^\d{8,15}$/.test(value.replace(/[^0-9]/g, '')))
      )
        problem = 'Enter a fictional phone number with eight to fifteen digits.';
      else if (control.type === 'file' && value?.size && control.name === 'cv')
        problem = K2Safe.pdfError(value);
      if (!problem) continue;
      problems.push(control);
      control.setAttribute('aria-invalid', 'true');
      const label = control.closest('.field');
      if (label) {
        const error = document.createElement('small');
        error.className = 'field-error';
        error.id = control.id + '-error';
        error.textContent = problem;
        label.append(error);
        control.setAttribute(
          'aria-describedby',
          [control.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' '),
        );
      }
    }
    if (problems.length) {
      problems[0].focus();
      throw new Error('Review the highlighted fields and try again.');
    }
    return values;
  }
  function formError(form, message) {
    const target = form.querySelector('[data-form-error]');
    if (!target) return U.toast(message, true);
    target.textContent = message;
    target.hidden = !message;
  }
  async function submit(form) {
    if (form.dataset.pending) return;
    const route = form.dataset.publicForm;
    const button = form.querySelector('button[type=submit]');
    try {
      formError(form, '');
      const values = validate(form, true);
      form.dataset.pending = '1';
      form.setAttribute('aria-busy', 'true');
      button.disabled = true;
      let record, label;
      const fields = { ...values };
      delete fields.consent;
      if (route === 'training-registration') {
        record = await D.register(fields);
        label = 'Training registration confirmed';
      } else if (route === 'submit-cv' || route === 'apply-job') {
        const { jobId, ...candidate } = fields;
        record = await D.apply(candidate, jobId);
        label = route === 'submit-cv' ? 'Candidate profile submitted' : 'Job application submitted';
      } else if (route === 'newsletter') {
        record = await D.subscribe(fields.email);
        form.reset();
        U.toast('You are subscribed in the demo.');
        return;
      } else {
        const requestedType = fields.inquiryType || definitions[route].type;
        const serviceType = {
          training: 'Training',
          resources: 'Resource',
          creative: 'Creative',
          curriculum: 'Consultancy',
          consultancy: 'Consultancy',
          recruitment: 'Consultancy',
        };
        const type =
          route === 'contact' && requestedType !== 'Partnership' && Object.hasOwn(serviceType, fields.service)
            ? serviceType[fields.service]
            : requestedType;
        if (route === 'hire-staff') fields.subject = fields.position;
        record = await D.inquiry({ ...fields, type, employmentType: fields.typeEmployment });
        label = 'Your request was received';
      }
      const confirmation = document.createElement('div');
      confirmation.className = 'notice success workflow-success';
      confirmation.tabIndex = -1;
      confirmation.innerHTML = `<h2>${U.icon('circle-check', 24)} ${U.e(label)}</h2><p>Reference <strong>${U.e(record.id)}</strong></p><p>A confirmation for ${U.e(fields.email)} was simulated locally.</p>${U.link(definitions[route].parent?.[0] || 'index', 'Continue browsing', 'button secondary', '')}`;
      form.replaceWith(confirmation);
      confirmation.focus();
      U.toast(label);
      U.refreshIcons();
    } catch (error) {
      formError(form, error.message);
    } finally {
      delete form.dataset.pending;
      form.removeAttribute('aria-busy');
      if (button) button.disabled = false;
    }
  }
  window.K2Forms = Object.freeze({
    formPanel,
    definitions,
    validate,
    formError,
    submit,
    demoEmail,
    fileFeedback,
  });
})();
