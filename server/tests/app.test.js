const { test, before, after } = require('node:test');
const assert = require('node:assert');
const app = require('../app');

let server, base;
before(() => new Promise((done) => {
  server = app.listen(0, () => {
    base = `http://127.0.0.1:${server.address().port}`;
    done();
  });
}));
after(() => server.close());

test('health check returns the success shape', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).success, true);
  assert.ok(res.headers.get('content-security-policy'));
});

test('unknown route returns 404 JSON', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).success, false);
});

test('malformed JSON returns 400', async () => {
  const res = await fetch(`${base}/api/health`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad',
  });
  assert.equal(res.status, 400);
});

test('oversized body returns 413', async () => {
  const res = await fetch(`${base}/api/health`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ a: 'x'.repeat(30000) }),
  });
  assert.equal(res.status, 413);
});

test('CORS allows only listed origins', async () => {
  const get = (origin) => fetch(`${base}/api/health`, { headers: { Origin: origin } });
  const ok = await get('http://localhost:5173');
  assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const bad = await get('http://evil.example');
  assert.equal(bad.headers.get('access-control-allow-origin'), null);
});
