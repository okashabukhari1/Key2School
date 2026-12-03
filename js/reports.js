'use strict';

(() => {
  const U = K2UI,
    D = K2DB,
    { e, icon, btn } = U;
  const columns = (fieldList) =>
    fieldList.map(([key, label]) => ({
      label,
      value: (record) =>
        /^(date|deadline|createdAt)$/.test(key) ? U.formatDate(record[key], true) : record[key],
    }));
  const name = (store, key) => D.get(store, key)?.name || '—';
  const activeCandidates = () => D.list('candidates').filter((record) => record.status !== 'Archived');
  const stats = [
    [
      'Training programmes',
      'presentation',
      () => D.list('training').filter((item) => item.status !== 'Archived').length,
      'training',
      'training',
      'programmes',
    ],
    [
      'Training registrations',
      'calendar-check',
      () => D.list('registrations').length,
      'registrations',
      'training',
      'registrations',
    ],
    [
      'Educational resources',
      'book-open',
      () => D.list('resources').filter((item) => item.status !== 'Archived').length,
      'resources',
      'resources',
      'library',
    ],
    ['Resource downloads', 'files', () => D.list('downloads').length, 'downloads', 'resources', 'downloads'],
    [
      'Active jobs',
      'briefcase-business',
      () => D.list('jobs').filter(D.open).length,
      'jobs',
      'jobs',
      'vacancies',
    ],
    [
      'Candidate applications',
      'inbox',
      () => D.list('applications').length,
      'applications',
      'jobs',
      'applications',
    ],
    [
      'Shortlisted candidates',
      'badge-check',
      () => activeCandidates().filter((item) => item.status === 'Shortlisted').length,
      'candidates',
      'jobs',
      () => (D.allowed('candidates') ? 'candidates' : 'pipeline'),
    ],
    ['Successful placements', 'handshake', () => D.placements().length, 'placements', 'jobs', 'placements'],
    ['School inquiries', 'mail', () => D.list('inquiries').length, 'inquiries', 'schools', 'general'],
    [
      'Consultancy requests',
      'clipboard-list',
      () => D.list('inquiries').filter((item) => item.type === 'Consultancy').length,
      'inquiries',
      'schools',
      'consultancy',
    ],
  ];
  const scope = {
    applications: ['jobs', 'candidates', 'recruitment'],
    candidates: ['candidates', 'recruitment'],
    placements: ['candidates', 'recruitment'],
    jobs: ['jobs'],
    schools: ['schools'],
    registrations: ['registrations'],
    downloads: ['resources'],
    inquiries: ['inquiries'],
    audit: ['audit-logs'],
  };
  const hasScope = (store) => (scope[store] || [store]).some(D.allowed);
  const activityStores = ['applications', 'registrations', 'downloads', 'inquiries', 'audit'];
  const visibleActivity = () => activityStores.filter(hasScope);
  const reportModules = {
    training: ['programmes', 'registrations', 'attendance'],
    resources: ['downloads'],
    jobs: ['applications', 'candidates', 'jobs', 'placements'],
    schools: ['schools', 'inquiries'],
    settings: ['activity'],
  };
  const visibleReports = (module) =>
    Object.entries(reportDefinitions).filter(([key, definition]) => {
      if (module && !reportModules[module]?.includes(key)) return false;
      return key === 'activity' ? visibleActivity().length : hasScope(definition.store);
    });
  const hasReports = (module) => D.allowed('reports') && visibleReports(module).length > 0;
  const reportDefinitions = {
    programmes: {
      title: 'Training Programme Report',
      store: 'training',
      columns: [
        ['id', 'Reference'],
        ['title', 'Programme'],
        ['date', 'Scheduled'],
        ['mode', 'Mode'],
        ['city', 'Location'],
        ['status', 'Status'],
      ],
    },
    applications: {
      title: 'Recruitment Summary Report',
      store: 'applications',
      columns: [
        ['id', 'Reference'],
        ['candidate', 'Candidate'],
        ['job', 'Vacancy'],
        ['status', 'Status'],
        ['createdAt', 'Applied'],
      ],
    },
    candidates: {
      title: 'Candidate Registration Report',
      store: 'candidates',
      columns: [
        ['id', 'Reference'],
        ['name', 'Candidate'],
        ['city', 'City'],
        ['qualification', 'Qualification'],
        ['status', 'Status'],
        ['createdAt', 'Registered'],
      ],
    },
    jobs: {
      title: 'Job Vacancy Report',
      store: 'jobs',
      columns: [
        ['id', 'Reference'],
        ['title', 'Vacancy'],
        ['school', 'School'],
        ['status', 'Status'],
        ['deadline', 'Deadline'],
        ['createdAt', 'Posted'],
      ],
    },
    placements: {
      title: 'Successful Placement Report',
      store: 'placements',
      columns: [
        ['id', 'Reference'],
        ['name', 'Candidate'],
        ['position', 'Position'],
        ['school', 'School'],
        ['date', 'Placed'],
      ],
    },
    registrations: {
      title: 'Training Registration Report',
      store: 'registrations',
      columns: [
        ['id', 'Reference'],
        ['name', 'Participant'],
        ['program', 'Program'],
        ['status', 'Status'],
        ['createdAt', 'Registered'],
      ],
    },
    attendance: {
      title: 'Training Attendance Report',
      store: 'registrations',
      columns: [
        ['id', 'Reference'],
        ['name', 'Participant'],
        ['program', 'Program'],
        ['attendance', 'Attendance'],
        ['createdAt', 'Registered'],
      ],
    },
    schools: {
      title: 'School Partnership Report',
      store: 'schools',
      columns: [
        ['id', 'Reference'],
        ['name', 'School'],
        ['city', 'City'],
        ['contact', 'Contact'],
        ['status', 'Status'],
        ['createdAt', 'Created'],
      ],
    },
    downloads: {
      title: 'Resource Download Report',
      store: 'downloads',
      columns: [
        ['id', 'Reference'],
        ['resource', 'Resource'],
        ['category', 'Category'],
        ['createdAt', 'Downloaded'],
      ],
    },
    inquiries: {
      title: 'Inquiry Summary Report',
      store: 'inquiries',
      columns: [
        ['id', 'Reference'],
        ['subject', 'Subject'],
        ['type', 'Type'],
        ['status', 'Status'],
        ['priority', 'Priority'],
        ['createdAt', 'Received'],
      ],
    },
    activity: {
      title: 'Monthly Business Activity Report',
      store: 'audit',
      columns: [
        ['month', 'Month'],
        ['applications', 'Applications'],
        ['registrations', 'Registrations'],
        ['downloads', 'Downloads'],
        ['inquiries', 'Inquiries'],
        ['audits', 'Audit events'],
      ],
    },
  };
  const months = (count = 6) => {
    const start = new Date();
    return Array.from({ length: count }, (_, i) => {
      const month = new Date(start.getFullYear(), start.getMonth() - count + 1 + i, 1);
      return {
        key: month.getFullYear() + '-' + String(month.getMonth() + 1).padStart(2, '0'),
        label: new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(month),
      };
    });
  };
  const group = (items, key) => {
    const counts = new Map();
    items.forEach((item) => {
      const label = key(item) || 'Unspecified';
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    return [...counts].sort((a, b) => b[1] - a[1]);
  };
  const reportsRows = (key, from = '', to = '') => {
    const config = reportDefinitions[key] || reportDefinitions.applications;
    const selected = (date) => (!from || date >= from) && (!to || date <= to);
    if (key === 'activity') {
      const names = visibleActivity();
      const matching = Object.fromEntries(
        names.map((store) => [
          store,
          D.list(store).filter((item) => selected(String(item.createdAt).slice(0, 10))),
        ]),
      );
      const keys = [
        ...new Set([
          ...months().map((item) => item.key),
          ...Object.values(matching)
            .flat()
            .map((item) => String(item.createdAt).slice(0, 7)),
        ]),
      ].sort();
      return keys
        .filter((key) => (!from || key >= from.slice(0, 7)) && (!to || key <= to.slice(0, 7)))
        .map((key) => ({
          month: key,
          ...Object.fromEntries(
            names.map((store) => [
              store === 'audit' ? 'audits' : store,
              matching[store].filter((item) => String(item.createdAt).startsWith(key)).length,
            ]),
          ),
        }));
    }
    const source = key === 'placements' ? D.placements() : D.list(config.store);
    return source
      .map((item) => {
        const row = { ...item };
        if (item.candidateId) row.candidate = name('candidates', item.candidateId);
        if (item.jobId) row.job = D.get('jobs', item.jobId)?.title;
        if (item.schoolId) row.school = name('schools', item.schoolId);
        if (item.trainingId) row.program = D.get('training', item.trainingId)?.title;
        if (item.resourceId) row.resource = D.get('resources', item.resourceId)?.title;
        return row;
      })
      .filter((item) => selected(String(item.date || item.createdAt).slice(0, 10)))
      .sort((a, b) => String(b.date || b.createdAt).localeCompare(String(a.date || a.createdAt)));
  };
  let charts = [];
  const palette = () => {
    const css = getComputedStyle(document.documentElement);
    const token = (name) => css.getPropertyValue(name).trim();
    return [
      token('--navy'),
      token('--gold'),
      token('--teal'),
      '#54749d',
      '#749f8c',
      '#b96f5d',
      '#776091',
      '#b99b65',
    ];
  };
  const labelsByDate = (store) => {
    const records = D.list(store);
    return months().map((month) => [
      month.label,
      records.filter((item) => String(item.createdAt).startsWith(month.key)).length,
    ]);
  };
  const chartsData = () =>
    [
      ['applications', 'Job applications by month', 'line', () => labelsByDate('applications')],
      ['registrations', 'Training registrations by month', 'bar', () => labelsByDate('registrations')],
      [
        'downloads',
        'Resource downloads by category',
        'bar',
        () => group(D.list('downloads'), (item) => item.category).slice(0, 6),
        true,
      ],
      [
        'inquiries',
        'School inquiries by type',
        'bar',
        () => group(D.list('inquiries'), (item) => item.type),
        true,
      ],
    ]
      .filter(([scope]) => hasScope(scope))
      .map(([, title, type, getData, horizontal]) => [title, type, getData(), horizontal]);
  const chartMarkup = (series) =>
    `<div class="chart-grid">${series.map(([title], index) => `<section class="panel chart"><h3>${e(title)}</h3><div class="chart-box"><canvas id="chart-${index}" role="img" aria-label="${e(title)}"></canvas></div><details><summary>View data</summary><div id="chart-values-${index}"></div></details></section>`).join('')}</div>`;
  const clearCharts = () => {
    charts.forEach((chart) => chart.destroy());
    charts = [];
  };
  function draw(series, animate = false) {
    clearCharts();
    const colours = palette();
    const duration = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 320 : 0;
    series.forEach(([title, type, points, horizontal], index) => {
      const canvas = document.getElementById('chart-' + index);
      if (!canvas) return;
      document.getElementById('chart-values-' + index).innerHTML = U.table(
        columns([
          ['key', 'Label'],
          ['count', 'Count'],
        ]),
        points.map(([key, count]) => ({ key, count })),
        title,
      );
      if (!window.Chart) {
        canvas.closest('.chart-box').textContent =
          'Chart library unavailable. Open View data for the values.';
        return;
      }
      const compact = points.map(([label]) => String(label));
      const doughnut = type === 'doughnut';
      charts.push(
        new Chart(canvas, {
          type,
          data: {
            labels: compact,
            datasets: [
              {
                data: points.map(([, count]) => count),
                borderColor: type === 'line' ? colours[0] : undefined,
                backgroundColor: doughnut ? colours : type === 'line' ? '#087f8c30' : colours[0],
                borderWidth: type === 'line' ? 2 : 0,
                tension: 0.29,
                fill: type === 'line',
                borderRadius: type === 'bar' ? 3 : 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: duration ? { duration } : false,
            indexAxis: horizontal ? 'y' : 'x',
            plugins: {
              legend: { display: doughnut, position: 'bottom', labels: { boxWidth: 8, font: { size: 10 } } },
            },
            scales: doughnut
              ? undefined
              : {
                  x: {
                    grid: { display: horizontal },
                    ticks: {
                      font: { size: 10 },
                      maxRotation: 0,
                      callback(value) {
                        const label = String(this.getLabelForValue(value));
                        return label.length > 22 ? label.slice(0, 20) + '…' : label;
                      },
                    },
                  },
                  y: {
                    beginAtZero: true,
                    ticks: {
                      font: { size: 10 },
                      precision: 0,
                      callback(value) {
                        const label = String(this.getLabelForValue(value));
                        return label.length > 24 ? label.slice(0, 22) + '…' : label;
                      },
                    },
                  },
                },
          },
        }),
      );
    });
  }
  function animateMetrics() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nodes = [...document.querySelectorAll('[data-metric-value]')];
    if (!nodes.length) return;
    const format = new Intl.NumberFormat('en-PK');
    const started = performance.now();
    const drawFrame = (now) => {
      const progress = Math.min(1, Math.max(0, (now - started) / 480));
      const fraction = 1 - (1 - progress) ** 3;
      nodes.forEach((node) => {
        node.textContent = format.format(Math.round(Number(node.dataset.metricValue) * fraction));
      });
      if (progress < 1 && nodes[0].isConnected) requestAnimationFrame(drawFrame);
    };
    requestAnimationFrame(drawFrame);
  }
  function dashboard() {
    const metricCards = stats
      .filter(([, , , store]) => hasScope(store))
      .map(([label, glyph, calculate, , route, destination]) => {
        const value = calculate();
        const tab = typeof destination === 'function' ? destination() : destination;
        return `<article class="metric"><div class="metric-top"><span>${e(label)}</span><div class="card-icon">${icon(glyph, 17)}</div></div><strong><span class="metric-accessible-value">${value.toLocaleString('en-PK')}</span><span data-metric-value="${value}" aria-hidden="true">${value.toLocaleString('en-PK')}</span></strong>${U.link(route, 'View records', 'link', '', { tab }, 'admin')}</article>`;
      })
      .join('');
    const recent = [];
    const recentSection = (title, fields, records) =>
      `<section class="panel"><h3>${e(title)}</h3>${U.table(columns(fields), records, title)}</section>`;
    if (hasScope('applications')) {
      const records = D.list('applications')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
        .map((item) => ({
          ...item,
          candidate: name('candidates', item.candidateId),
          job: D.get('jobs', item.jobId)?.title,
        }));
      recent.push(
        recentSection(
          'Recent applications',
          [
            ['candidate', 'Candidate'],
            ['job', 'Vacancy'],
            ['status', 'Status'],
          ],
          records,
        ),
      );
    }
    if (D.allowed('training')) {
      const records = D.list('training')
        .filter(D.open)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 5);
      recent.push(
        recentSection(
          'Upcoming training',
          [
            ['title', 'Program'],
            ['date', 'Date'],
            ['mode', 'Mode'],
          ],
          records,
        ),
      );
    }
    if (D.allowed('inquiries')) {
      const records = D.list('inquiries')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5);
      recent.push(
        recentSection(
          'Recent inquiries',
          [
            ['subject', 'Subject'],
            ['type', 'Type'],
            ['status', 'Status'],
          ],
          records,
        ),
      );
    }
    const series = chartsData();
    return `<div class="notice workspace-notice">${icon('shield-check', 18)} This workspace uses fictional records. Admin access and notifications are simulated.</div>${metricCards ? `<div class="metric-grid">${metricCards}</div>` : ''}${series.length ? `<div class="admin-section-title"><h2>Activity and performance</h2></div>${chartMarkup(series)}` : ''}${recent.length ? `<div class="admin-section-title"><h2>Recent activity</h2></div><div class="dashboard-recent">${recent.join('')}</div>` : ''}${!recent.length && !series.length ? U.empty('Your demo workspace is ready', 'Use the sidebar to open your assigned modules.', 'layout-dashboard') : ''}`;
  }
  function reports(module, selected) {
    const choices = visibleReports(module).map(([value, item]) => ({ value, label: item.title }));
    if (!choices.length)
      return U.empty(
        'No reports available',
        'This account needs access to an underlying module to run its reports.',
        'file-text',
      );
    return `<section class="panel"><form id="report-filters" class="report-filters" data-module="${e(module)}">${U.field({ name: 'report', label: 'Report', required: true, options: choices }, { report: choices.some((choice) => choice.value === selected) ? selected : choices[0].value })}${U.field({ name: 'from', label: 'From', type: 'date' })}${U.field({ name: 'to', label: 'To', type: 'date' })}<button type="submit" class="button primary">Run report</button></form><div id="report-output"></div></section>`;
  }
  let active;
  function update() {
    const form = document.getElementById('report-filters');
    if (!form) return;
    const { report, from, to } = U.values(form);
    if (from && to && from > to) return U.toast('Choose an end date on or after the start date.', true);
    const module = form.dataset.module;
    const definition = visibleReports(module).find(([key]) => key === report)?.[1];
    if (!definition) return U.toast('Select a report available to this account.', true);
    const fields =
      report === 'activity'
        ? definition.columns.filter(
            ([key]) => key === 'month' || visibleActivity().includes(key === 'audits' ? 'audit' : key),
          )
        : definition.columns;
    active = {
      key: report,
      module,
      title: definition.title,
      columns: columns(fields),
      rows: reportsRows(report, from, to),
    };
    document.getElementById('report-output').innerHTML =
      `<div class="admin-section-title"><div><h2>${e(active.title)}</h2><p>${active.rows.length} records ${from || to ? ' · ' + e(U.formatDate(from, true)) + ' to ' + e(U.formatDate(to, true)) : ''}</p></div><div class="actions">${btn('Export CSV', 'report-export', 'button secondary', 'file-text')}${btn('Print', 'report-print', 'button secondary', 'printer')}</div></div>${U.table(active.columns, active.rows, active.title)}`;
    U.refreshIcons();
  }
  function handle(action) {
    const permitted =
      active && D.allowed('reports') && visibleReports(active.module).some(([key]) => key === active.key);
    if (action === 'report-export' && permitted) U.csv(active.title, active.columns, active.rows);
    else if (action === 'report-print' && permitted) U.printTable(active.title, active.columns, active.rows);
    else return false;
    return true;
  }
  window.K2Reports = Object.freeze({
    dashboard,
    reports,
    hasReports,
    animateMetrics,
    chartsData,
    draw,
    clearCharts,
    update,
    handle,
  });
})();
