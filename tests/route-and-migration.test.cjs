const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

function workspace(stored) {
  const context = vm.createContext({
    localStorage: { getItem: () => stored && JSON.stringify(stored), setItem: () => {} },
  });
  context.window = context;
  for (const name of ['routes', 'brand-content', 'demo-data', 'data-service']) {
    vm.runInContext(fs.readFileSync('js/' + name + '.js', 'utf8'), context);
  }
  return context;
}

test('previous detail links resolve to the corresponding shared catalogue route', () => {
  const { K2Routes: routes } = workspace();
  for (const [old, page, param] of [
    ['training-details', 'training', 'programme'],
    ['resource-details', 'resources', 'resource'],
    ['job-details', 'jobs', 'vacancy'],
  ]) {
    const mapped = routes.resolve(old, { id: 'demo-123' }, 'public');
    assert.equal(mapped.page, page);
    assert.equal(mapped.values[param], 'demo-123');
    assert.equal(Object.hasOwn(mapped.values, 'id'), false);
  }
  assert.equal(routes.resolve('privacy', {}, 'public').hash, 'privacy');
  assert.equal(routes.resolve('terms', {}, 'public').hash, 'terms');
  assert.equal(routes.resolve('candidate-details', { id: 'CAN-001' }, 'admin').values.tab, 'candidates');
});

test('migration upgrades old branding and preserves existing registration and customized records', () => {
  const key2school = workspace();
  const previous = key2school.K2Seed();
  const official = previous.training.find((item) => item.legacyTitle);
  official.title = official.legacyTitle;
  previous.training[1].title = 'Custom school workshop';
  previous.training[1].updatedAt = new Date().toISOString();
  previous.categories = previous.categories.filter((entry) => entry.name !== 'Mathematics Toolkits');
  previous.content = [{ id: 'site', phone: '+92 000 0009000', privacy: 'Locally edited policy' }];
  const registration = previous.registrations[0];
  const { K2DB: db } = workspace(previous);
  assert.equal(db.get('content', 'site').phone, '0321-3767392');
  assert.equal(db.get('content', 'site').privacy, 'Locally edited policy');
  assert.equal(db.get('content', 'site').services.length, 6);
  assert.equal(db.get('training', official.id).title, 'Effective Lesson Planning and Classroom Instruction');
  assert.equal(db.get('training', previous.training[1].id).title, 'Custom school workshop');
  assert.equal(db.get('registrations', registration.id).trainingId, registration.trainingId);
  assert(db.list('categories').some((entry) => entry.name === 'Mathematics Toolkits'));
});
