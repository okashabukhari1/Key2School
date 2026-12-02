const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

function workspace(local = new Map()) {
  const context = vm.createContext({
    localStorage: {
      getItem: (key) => local.get(key) || null,
      setItem: (key, value) => local.set(key, value),
    },
    crypto: require('node:crypto').webcrypto,
    K2Seed: () => ({
      training: [{ id: 'T1', status: 'Published', capacity: 1, deadline: '2099-12-31' }],
      candidates: [],
      applications: [],
      registrations: [],
      inquiries: [],
      recruitmentRequests: [],
      jobs: [
        { id: 'J1', status: 'Published', deadline: '2099-12-31' },
        { id: 'J2', status: 'Published', deadline: '2099-12-31' },
      ],
      resources: [{ id: 'R1', status: 'Published', downloads: 0 }],
      downloads: [],
      audit: [],
      newsletter: [],
    }),
  });
  context.window = context;
  for (const file of ['security', 'data-service']) {
    if (fs.existsSync('js/' + file + '.js'))
      vm.runInContext(fs.readFileSync('js/' + file + '.js', 'utf8'), context);
  }
  return { db: context.K2DB, safe: context.K2Safe, local };
}

test('registration consumes the last seat and cannot overbook', async () => {
  const { db } = workspace();
  assert.ok(db, 'Browser data service is available');
  assert.equal((await db.register({ trainingId: 'T1', email: 'first@example.com' })).trainingId, 'T1');
  await assert.rejects(db.register({ trainingId: 'T1', email: 'second@example.com' }), /seats/);
  assert.equal(db.list('registrations').length, 1);
});

test('applications reuse profiles and reject duplicate email and vacancy pairs', async () => {
  const { db } = workspace();
  assert.ok(db, 'Browser data service is available');
  await db.apply({ email: 'first@example.com', name: 'Demo Candidate' }, 'J1');
  await assert.rejects(db.apply({ email: 'FIRST@example.com', name: 'Demo Candidate' }, 'J1'), /already/);
  assert.equal(db.list('applications').length, 1);
  assert.equal(db.list('candidates').length, 1);
});

test('pipeline moves update candidates, applications and history together', async () => {
  const { db } = workspace();
  assert.ok(db, 'Browser data service is available');
  const application = await db.apply({ email: 'first@example.com', name: 'Demo Candidate' }, 'J1');
  await db.moveCandidate(application.candidateId, 'Hired');
  assert.equal(db.get('candidates', application.candidateId).history[0].status, 'Hired');
  assert.equal(db.get('applications', application.id).status, 'Hired');
});

test('CSV exports quote fields and neutralize formula prefixes', () => {
  const { safe } = workspace();
  assert.ok(safe, 'CSV sanitization is available');
  assert.equal(safe.csvCell('  =SUM(1,2)'), '"\'  =SUM(1,2)"');
  assert.equal(safe.csvCell('a"b'), '"a""b"');
});

test('downloads survive a reload and demo reset restores the original counts', async () => {
  const { db, local } = workspace();
  assert.ok(db, 'Browser data service is available');
  await db.download('R1');
  const reloaded = workspace(local).db;
  assert.equal(reloaded.get('resources', 'R1').downloads, 1);
  assert.equal(reloaded.list('downloads').length, 1);
  await reloaded.reset();
  assert.equal(workspace(local).db.get('resources', 'R1').downloads, 0);
});

test('new applications return an existing candidate to review and preserve other vacancy outcomes', async () => {
  const { db } = workspace();
  const person = { email: 'first@example.com', name: 'Demo Candidate' };
  const first = await db.apply(person, 'J1');
  await db.moveCandidate(first.candidateId, 'Rejected');
  const second = await db.apply(person, 'J2');
  assert.equal(db.get('candidates', second.candidateId).status, 'New Application');
  await db.moveCandidate(second.candidateId, 'Hired', second.id);
  assert.equal(db.get('applications', first.id).status, 'Rejected');
  assert.equal(db.get('applications', second.id).status, 'Hired');
});

test('changing a candidate email cannot create a duplicate application', async () => {
  const { db } = workspace();
  const person = { name: 'Demo Candidate', email: 'first@example.com' };
  const first = await db.apply(person, 'J1');
  await db.save('candidates', { email: 'second@example.com' }, first.candidateId);
  await assert.rejects(db.apply({ ...person, email: 'second@example.com' }, 'J1'), /already/);
  assert.equal(db.get('applications', first.id).email, 'second@example.com');
  assert.equal(db.list('applications').length, 1);
});

test('bulk stage changes reject missing records without partially changing other candidates', async () => {
  const { db } = workspace();
  const first = await db.apply({ name: 'Demo Candidate', email: 'first@example.com' }, 'J1');
  await assert.rejects(db.moveCandidates([first.candidateId, 'unavailable'], 'Hired'), /no longer available/);
  assert.equal(db.get('candidates', first.candidateId).status, 'New Application');
  assert.equal(db.get('applications', first.id).status, 'New Application');
});
