// End-to-end smoke test against a throwaway in-memory MongoDB.
// Verifies auth gating, public read, content updates, and project CRUD/reorder.
//
//   npm run smoke
//
import { MongoMemoryServer } from 'mongodb-memory-server';

// Configure env BEFORE importing anything that reads it (config/env.js).
const mongod = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongod.getUri();
process.env.JWT_SECRET = 'smoke-test-secret';
process.env.OWNER_EMAIL = 'owner@test.com';
process.env.OWNER_PASSWORD = 'Sup3rSecret!';
process.env.NODE_ENV = 'test';
process.env.CLIENT_ORIGINS = 'http://localhost:3000';

const { connectDB } = await import('./config/db.js');
const { createApp } = await import('./app.js');
const { seedAll } = await import('./seed.js');
const mongoose = (await import('mongoose')).default;

let passed = 0;
let failed = 0;
const ok = (cond, label) => {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${label}`);
  }
};

await connectDB();
await seedAll();

const app = createApp();
const server = app.listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

// Small fetch helper.
const call = async (path, { method = 'GET', body, token } = {}) => {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base}/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  return { status: res.status, data };
};

try {
  console.log('\nPublic read');
  let r = await call('/portfolio');
  ok(r.status === 200, 'GET /portfolio is public (200)');
  ok(r.data?.hero?.name === 'Abdalrahman Hajjo', 'hero.name seeded');
  ok(Array.isArray(r.data?.projects) && r.data.projects.length === 5, '5 projects seeded');
  ok(r.data?.site?.brand === 'Abdalrahman Hajjo', 'site.brand seeded (editable heading)');

  console.log('\nAuth gating');
  r = await call('/portfolio', { method: 'PUT', body: { hero: { name: 'x' } } });
  ok(r.status === 401, 'PUT /portfolio without auth → 401');
  r = await call('/projects', { method: 'POST', body: {} });
  ok(r.status === 401, 'POST /projects without auth → 401');
  r = await call('/upload-image', { method: 'POST' });
  ok(r.status === 401, 'POST /upload-image without auth → 401');

  console.log('\nLogin');
  r = await call('/login', { method: 'POST', body: { email: 'owner@test.com', password: 'wrong' } });
  ok(r.status === 401, 'login with wrong password → 401');
  r = await call('/login', { method: 'POST', body: { email: 'owner@test.com', password: 'Sup3rSecret!' } });
  ok(r.status === 200 && r.data?.token, 'login with correct password → 200 + token');
  const token = r.data.token;
  r = await call('/me', { token });
  ok(r.status === 200 && r.data?.user?.email === 'owner@test.com', 'GET /me with Bearer token');
  ok(r.data?.user?.passwordHash === undefined, 'password hash not leaked in /me');

  console.log('\nContent update (auth)');
  r = await call('/portfolio', {
    method: 'PUT',
    token,
    body: { hero: { name: 'New Name', badge: 'Hire me' }, site: { brand: 'NN' } },
  });
  ok(r.status === 200, 'PUT /portfolio with auth → 200');
  r = await call('/portfolio');
  ok(r.data?.hero?.name === 'New Name', 'hero.name persisted');
  ok(r.data?.site?.brand === 'NN', 'site.brand persisted');

  console.log('\nProject CRUD + reorder (auth)');
  r = await call('/projects', { method: 'POST', token, body: { title: 'Sixth Project' } });
  ok(r.status === 201 && r.data?._id, 'POST /projects → 201 with id');
  const newId = r.data._id;
  r = await call('/portfolio');
  ok(r.data.projects.length === 6, 'project count is 6 after add');

  r = await call(`/projects/${newId}`, { method: 'PUT', token, body: { title: 'Renamed', tech: 'A, B, C' } });
  ok(r.status === 200 && r.data?.title === 'Renamed', 'PUT /projects/:id updates title');
  ok(Array.isArray(r.data?.tech) && r.data.tech.length === 3, 'comma tech string parsed to array');

  // Reorder: move the new project to the front.
  r = await call('/portfolio');
  const ids = r.data.projects.map((p) => p._id);
  const reordered = [newId, ...ids.filter((id) => id !== newId)];
  r = await call('/projects/reorder', { method: 'PUT', token, body: { order: reordered } });
  ok(r.status === 200 && r.data[0]?._id === newId, 'reorder puts new project first');

  r = await call(`/projects/${newId}`, { method: 'DELETE', token });
  ok(r.status === 200, 'DELETE /projects/:id → 200');
  r = await call('/portfolio');
  ok(r.data.projects.length === 5, 'project count back to 5 after delete');

  console.log('\nValidation');
  r = await call('/portfolio', { method: 'PUT', token, body: { notASection: 1 } });
  ok(r.status === 400, 'PUT /portfolio with no valid section → 400');
} catch (err) {
  failed += 1;
  console.error('Unexpected error:', err);
} finally {
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
}

console.log(`\n${passed} passed, ${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
