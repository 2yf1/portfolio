const test = require('node:test');
const assert = require('node:assert/strict');
const { handler } = require('../netlify/functions/admin-api');

const originalEnv = {};
const envNames = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'PORTFOLIO_ADMIN_EMAIL', 'ADMIN_BOOTSTRAP_TOKEN', 'GOOGLE_TRANSLATE_API_KEY'];
let originalFetch;
let originalConsoleError;
let requests;
function reply(payload, status = 200) {
  return { ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(payload), json: async () => payload };
}
function event(action, { method = 'GET', body, authorization } = {}) {
  return {
    httpMethod: method,
    headers: authorization ? { authorization: `Bearer ${authorization}` } : {},
    queryStringParameters: { action },
    body: body === undefined ? null : JSON.stringify(body),
    isBase64Encoded: false
  };
}
function setBaseEnv(serviceKey = 'test-service-key-not-a-jwt') {
  process.env.SUPABASE_URL = 'https://supabase.test.invalid';
  process.env.SUPABASE_ANON_KEY = 'test-publishable-key';
  process.env.SUPABASE_SERVICE_ROLE_KEY = serviceKey;
}
test.beforeEach(() => {
  for (const name of envNames) {
    originalEnv[name] = process.env[name];
    delete process.env[name];
  }
  originalFetch = global.fetch;
  originalConsoleError = console.error;
  console.error = () => {};
  requests = [];
});
test.afterEach(() => {
  for (const name of envNames) {
    if (originalEnv[name] === undefined) delete process.env[name];
    else process.env[name] = originalEnv[name];
  }
  global.fetch = originalFetch;
  console.error = originalConsoleError;
});

test('status reports missing server configuration without exposing values', async () => {
  const result = await handler(event('status'));
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), { configured: false, hasAdmin: false, bootstrapReady: false });
});

test('live config exposes only the public Supabase URL and anon key', async () => {
  setBaseEnv('private-service-role-secret');
  const result = await handler(event('live-config'));
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), {
    configured: true,
    supabaseUrl: 'https://supabase.test.invalid',
    anonKey: 'test-publishable-key'
  });
  assert.equal(result.body.includes('private-service-role-secret'), false);
});

test('admin translation uses the server-side provider key and keeps it out of the response', async () => {
  setBaseEnv('private-service-role-secret');
  process.env.GOOGLE_TRANSLATE_API_KEY = 'private-google-translate-key';
  global.fetch = async (url, options) => {
    const target = String(url);
    requests.push({ url: target, options });
    if (target.endsWith('/auth/v1/user')) return reply({ id: 'admin-user', email: 'owner@example.test' });
    if (target.includes('/rest/v1/user_permissions?')) return reply([{ user_id: 'admin-user', role: 'admin', permissions: [] }]);
    if (target.startsWith('https://translation.googleapis.com/')) return reply({ data: { translations: [{ translatedText: 'Hello &amp; welcome' }] } });
    throw new Error(`Unexpected request ${target}`);
  };
  const result = await handler(event('translate', { method: 'POST', authorization: 'admin-session', body: { section: 'about', text: 'مرحباً بك' } }));
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), { translation: 'Hello & welcome' });
  assert.equal(requests.length, 3);
  assert.match(requests[2].url, /key=private-google-translate-key/);
  assert.deepEqual(JSON.parse(requests[2].options.body), { q: 'مرحباً بك', source: 'ar', target: 'en', format: 'text' });
  assert.equal(result.body.includes('private-google-translate-key'), false);
  assert.equal(result.body.includes('private-service-role-secret'), false);
});

test('translation reports the missing server-side key without calling a provider', async () => {
  setBaseEnv('private-service-role-secret');
  global.fetch = async url => {
    const target = String(url);
    requests.push(target);
    if (target.endsWith('/auth/v1/user')) return reply({ id: 'admin-user', email: 'owner@example.test' });
    if (target.includes('/rest/v1/user_permissions?')) return reply([{ user_id: 'admin-user', role: 'admin', permissions: [] }]);
    throw new Error('Translation provider must not be called without its API key.');
  };
  const result = await handler(event('translate', { method: 'POST', authorization: 'admin-session', body: { section: 'about', text: 'نص عربي' } }));
  assert.equal(result.statusCode, 503);
  assert.match(JSON.parse(result.body).error, /GOOGLE_TRANSLATE_API_KEY/);
  assert.equal(requests.length, 2);
});

test('translation requires an allowed section and leaves Google uncalled without permission', async () => {
  setBaseEnv('private-service-role-secret');
  process.env.GOOGLE_TRANSLATE_API_KEY = 'private-google-translate-key';
  global.fetch = async url => {
    const target = String(url);
    requests.push(target);
    if (target.endsWith('/auth/v1/user')) return reply({ id: 'editor-user', email: 'editor@example.test' });
    if (target.includes('/rest/v1/user_permissions?')) return reply([{ user_id: 'editor-user', role: 'editor', permissions: ['about'] }]);
    throw new Error('Translation provider must not be called for a forbidden section.');
  };
  const result = await handler(event('translate', { method: 'POST', authorization: 'editor-session', body: { section: 'projects', text: 'نص عربي' } }));
  assert.equal(result.statusCode, 403);
  assert.equal(requests.length, 2);
});

test('status accepts existing empty tables as an uninitialized first-admin state', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  process.env.PORTFOLIO_ADMIN_EMAIL = 'owner@example.test';
  process.env.ADMIN_BOOTSTRAP_TOKEN = 'test-bootstrap-token';
  global.fetch = async (url, options) => {
    requests.push({ url: String(url), headers: options.headers });
    return reply([]);
  };
  const result = await handler(event('status'));
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), {
    configured: true,
    supabaseUrl: 'https://supabase.test.invalid',
    anonKey: 'test-publishable-key',
    hasAdmin: false,
    bootstrapReady: true
  });
  assert.match(requests[0].url, /\/rest\/v1\/user_permissions\?/);
});

test('status surfaces safe Supabase diagnostics for an upstream 404', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  global.fetch = async () => reply({ code: 'PGRST205', message: 'private upstream detail' }, 404);
  const result = await handler(event('status'));
  const body = JSON.parse(result.body);
  assert.equal(result.statusCode, 404);
  assert.equal(body.code, 'PGRST205');
  assert.equal(body.resource, '/rest/v1/user_permissions');
  assert.match(body.error, /Supabase REST/);
  assert.equal(JSON.stringify(body).includes('private upstream detail'), false);
});

test('public content lookup sends opaque current-style key only in apikey', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  global.fetch = async (url, options) => { requests.push({ url: String(url), headers: options.headers }); return reply([{ content: { headline: 'Published' }, updated_at: '2026-12-11T12:00:00.000Z' }]); };
  const result = await handler(event('content'));
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), { content: { headline: 'Published' }, updatedAt: '2026-12-11T12:00:00.000Z' });
  assert.equal(requests.length, 1);
  assert.match(requests[0].url, /select=content,updated_at/);
  assert.equal(requests[0].headers.apikey, 'non-jwt-current-secret-key-test');
  assert.equal('Authorization' in requests[0].headers, false);
});

test('legacy JWT server key remains supported, without disclosing it', async () => {
  const legacyKey = ['eyJmock', 'header', 'signature'].join('.');
  setBaseEnv(legacyKey);
  global.fetch = async (url, options) => { requests.push({ url: String(url), headers: options.headers }); return reply([]); };
  await handler(event('content'));
  assert.equal(requests[0].headers.apikey, legacyKey);
  assert.equal(requests[0].headers.Authorization === `Bearer ${legacyKey}`, true);
});

test('a missing user session cannot reach protected database operations', async () => {
  setBaseEnv();
  global.fetch = async () => { throw new Error('unexpected upstream request'); };
  const result = await handler(event('users'));
  assert.equal(result.statusCode, 401);
  assert.equal(requests.length, 0);
});

test('user session is sent as bearer token while current server key stays apikey-only', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  global.fetch = async (url, options) => {
    requests.push({ url: String(url), headers: options.headers });
    if (String(url).includes('/auth/v1/user')) return reply({ id: 'user-test-id', email: 'editor@example.test' });
    if (String(url).includes('/rest/v1/user_permissions')) return reply([{ user_id: 'user-test-id', email: 'editor@example.test', role: 'editor', permissions: ['projects'] }]);
    return reply({});
  };
  const result = await handler(event('me', { authorization: 'test-user-session' }));
  assert.equal(result.statusCode, 200);
  assert.equal(requests[0].headers.Authorization, 'Bearer test-user-session');
  assert.equal(requests[0].headers.apikey, 'test-publishable-key');
  assert.equal(requests[1].headers.apikey, 'non-jwt-current-secret-key-test');
  assert.equal('Authorization' in requests[1].headers, false);
});

test('an editor cannot alter global visibility even when allowed to edit projects', async () => {
  setBaseEnv();
  global.fetch = async url => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return reply({ id: 'editor-id', email: 'editor@example.test' });
    if (target.includes('/rest/v1/user_permissions')) return reply([{ user_id: 'editor-id', role: 'editor', permissions: ['projects'] }]);
    if (target.includes('/rest/v1/portfolio_content?')) return reply([{ content: { projects: [{ name: 'Existing' }], visibility: { projects: true } } }]);
    if (target.includes('/rest/v1/portfolio_content')) throw new Error('unauthorized content write was attempted');
    return reply({});
  };
  const result = await handler(event('content', { method: 'PUT', authorization: 'test-editor-session', body: { sections: { visibility: { projects: false } } } }));
  assert.equal(result.statusCode, 403);
  assert.match(JSON.parse(result.body).error, /صلاحية/);
});

test('an editor can update an assigned section without overwriting the rest of the record', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  let savedRecord;
  global.fetch = async (url, options) => {
    const target = String(url);
    requests.push({ url: target, method: options.method, headers: options.headers });
    if (target.includes('/auth/v1/user')) return reply({ id: 'editor-id', email: 'editor@example.test' });
    if (target.includes('/rest/v1/user_permissions')) return reply([{ user_id: 'editor-id', role: 'editor', permissions: ['projects'] }]);
    if (target.includes('/rest/v1/portfolio_content?')) return reply([{ content: { projects: [{ name: 'Old' }], visibility: { projects: true } } }]);
    if (target.includes('/rest/v1/portfolio_content')) { savedRecord = JSON.parse(options.body); return reply(null, 201); }
    return reply({});
  };
  const result = await handler(event('content', { method: 'PUT', authorization: 'test-editor-session', body: { sections: { projects: [{ name: 'Updated' }] } } }));
  assert.equal(result.statusCode, 200);
  assert.equal(savedRecord.content.projects[0].name, 'Updated');
  assert.equal(savedRecord.content.visibility.projects, true);
  const saveCall = requests.at(-1);
  assert.equal(saveCall.headers.apikey, 'non-jwt-current-secret-key-test');
  assert.equal('Authorization' in saveCall.headers, false);
});

test('administrator can publish full content and change visibility settings', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  let savedRecord;
  global.fetch = async (url, options) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return reply({ id: 'admin-id', email: 'owner@example.test' });
    if (target.includes('/rest/v1/user_permissions')) return reply([{ user_id: 'admin-id', role: 'admin', permissions: [] }]);
    if (target.includes('/rest/v1/portfolio_content?')) return reply([{ content: { visibility: { projects: true }, projects: [] } }]);
    if (target.includes('/rest/v1/portfolio_content')) { savedRecord = JSON.parse(options.body); return reply(null, 201); }
    return reply({});
  };
  const result = await handler(event('content', { method: 'PUT', authorization: 'test-admin-session', body: { content: { visibility: { projects: false }, projects: [{ name: 'New item' }] } } }));
  assert.equal(result.statusCode, 200);
  assert.equal(savedRecord.content.visibility.projects, false);
  assert.equal(savedRecord.content.projects[0].name, 'New item');
});

test('only an administrator can create editor accounts; requested grants are allow-listed', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  let newAccount;
  let insertedGrant;
  global.fetch = async (url, options) => {
    const target = String(url);
    if (target.includes('/auth/v1/user')) return reply({ id: 'admin-id', email: 'owner@example.test' });
    if (target.includes('/rest/v1/user_permissions?')) return reply([{ user_id: 'admin-id', role: 'admin', permissions: [] }]);
    if (target.endsWith('/auth/v1/admin/users')) { newAccount = JSON.parse(options.body); return reply({ id: 'created-editor-id' }, 201); }
    if (target.endsWith('/rest/v1/user_permissions')) { insertedGrant = JSON.parse(options.body); return reply(null, 201); }
    return reply({});
  };
  const result = await handler(event('users', { method: 'POST', authorization: 'test-admin-session', body: { email: 'editor@example.test', password: 'long-test-password-not-real', permissions: ['projects', 'visibility', 'admin'] } }));
  assert.equal(result.statusCode, 201);
  assert.equal(newAccount.email, 'editor@example.test');
  assert.equal(insertedGrant.user_id, 'created-editor-id');
  assert.deepEqual(insertedGrant.permissions, ['projects']);
  assert.equal(insertedGrant.role, 'editor');
});

test('administrator bootstrap rejects a wrong token before calling Supabase', async () => {
  setBaseEnv();
  process.env.PORTFOLIO_ADMIN_EMAIL = 'owner@example.test';
  process.env.ADMIN_BOOTSTRAP_TOKEN = 'configured-bootstrap-test-token';
  global.fetch = async () => { throw new Error('unexpected upstream request'); };
  const result = await handler(event('bootstrap', { method: 'POST', body: { email: 'owner@example.test', password: 'not-a-real-password', bootstrapToken: 'wrong-test-token' } }));
  assert.equal(result.statusCode, 403);
  assert.equal(requests.length, 0);
});

test('administrator bootstrap creates the configured account with the one-time token', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  process.env.PORTFOLIO_ADMIN_EMAIL = 'owner@example.test';
  process.env.ADMIN_BOOTSTRAP_TOKEN = 'bootstrap-placeholder-only-for-tests';
  let newAccount;
  let insertedGrant;
  global.fetch = async (url, options) => {
    const target = String(url);
    requests.push({ url: target, method: options.method, headers: options.headers });
    if (target.includes('/rest/v1/user_permissions?')) return reply([]);
    if (target.endsWith('/auth/v1/admin/users')) { newAccount = JSON.parse(options.body); return reply({ id: 'first-admin-id' }, 201); }
    if (target.endsWith('/rest/v1/user_permissions')) { insertedGrant = JSON.parse(options.body); return reply(null, 201); }
    return reply({});
  };
  const result = await handler(event('bootstrap', { method: 'POST', body: { email: 'owner@example.test', password: 'bootstrap-password-placeholder', bootstrapToken: 'bootstrap-placeholder-only-for-tests' } }));
  assert.equal(result.statusCode, 201);
  assert.equal(newAccount.email, 'owner@example.test');
  assert.equal(insertedGrant.role, 'admin');
  assert.equal(insertedGrant.user_id, 'first-admin-id');
  assert.equal(requests.every(call => call.headers.apikey === 'non-jwt-current-secret-key-test'), true);
  assert.equal(requests.some(call => 'Authorization' in call.headers), false);
});

test('password updates require a permission profile and preserve the user bearer token', async () => {
  setBaseEnv('non-jwt-current-secret-key-test');
  global.fetch = async (url, options) => {
    const target = String(url);
    requests.push({ url: target, method: options.method, headers: options.headers });
    if (target.includes('/auth/v1/user')) return reply({ id: 'editor-id', email: 'editor@example.test' });
    if (target.includes('/rest/v1/user_permissions')) return reply([{ user_id: 'editor-id', role: 'editor', permissions: ['about'] }]);
    return reply({});
  };
  const result = await handler(event('password', { method: 'PUT', authorization: 'test-editor-session', body: { password: 'new-long-password-placeholder' } }));
  assert.equal(result.statusCode, 200);
  const passwordCall = requests.at(-1);
  assert.equal(passwordCall.headers.Authorization, 'Bearer test-editor-session');
  assert.equal(passwordCall.headers.apikey, 'test-publishable-key');
});
