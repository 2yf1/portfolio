const crypto = require('node:crypto');

const PERMISSIONS = ['profile', 'labels', 'about', 'projects', 'skills', 'experience', 'services', 'objective', 'contact'];
const corsHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff'
};
const response = (statusCode, payload) => ({ statusCode, headers: corsHeaders, body: JSON.stringify(payload) });
const env = name => (process.env[name] || '').trim();
function constantTimeEqual(left, right) {
  const a = Buffer.from(String(left || ''));
  const b = Buffer.from(String(right || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function config() {
  const url = env('SUPABASE_URL').replace(/\/$/, '');
  const anon = env('SUPABASE_ANON_KEY');
  const service = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anon || !service) throw new Error('Server setup is incomplete. Configure SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in Netlify.');
  return { url, anon, service };
}
function isLegacyJwtKey(key) {
  return /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(key);
}
async function supabase(path, { method = 'GET', body, token, service = false, prefer } = {}) {
  const cfg = config();
  const key = service ? cfg.service : cfg.anon;
  // Supabase's current short API keys are not JWTs: they belong in apikey
  // only. Legacy JWT keys remain supported. User access
  // tokens, when present, always take Authorization precedence.
  const headers = { apikey: key };
  if (token) headers.Authorization = `Bearer ${token}`;
  else if (service && isLegacyJwtKey(key)) headers.Authorization = `Bearer ${key}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;
  const result = await fetch(`${cfg.url}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await result.text();
  let payload;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = { message: text }; }
  if (!result.ok) {
    const error = new Error(payload?.msg || payload?.message || payload?.error_description || `Supabase request failed (${result.status})`);
    error.status = result.status;
    error.upstream = {
      service: 'supabase',
      status: result.status,
      code: typeof payload?.code === 'string' ? payload.code : undefined,
      resource: path.split('?')[0]
    };
    throw error;
  }
  return payload;
}
function parseBody(event) {
  if (!event.body) return {};
  const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Request JSON must be an object.');
    return parsed;
  } catch {
    throw Object.assign(new Error('Invalid request body.'), { status: 400 });
  }
}
function bearer(event) {
  const header = event.headers?.authorization || event.headers?.Authorization || '';
  return header.replace(/^Bearer\s+/i, '').trim();
}
async function verifyUser(event) {
  const token = bearer(event);
  if (!token) throw Object.assign(new Error('Sign in is required.'), { status: 401 });
  const user = await supabase('/auth/v1/user', { token });
  const rows = await supabase(`/rest/v1/user_permissions?select=user_id,email,role,permissions&user_id=eq.${encodeURIComponent(user.id)}&limit=1`, { service: true });
  return { token, user, access: rows?.[0] || null };
}
function requireAdmin(access) {
  if (!access || access.role !== 'admin') throw Object.assign(new Error('Administrator permission is required.'), { status: 403 });
}
function sanitizePermissions(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(item => PERMISSIONS.includes(item)))];
}
async function hasAdmin() {
  const rows = await supabase('/rest/v1/user_permissions?select=user_id&role=eq.admin&limit=1', { service: true });
  return rows.length > 0;
}
async function createAuthUser(email, password) {
  try {
    return await supabase('/auth/v1/admin/users', { method: 'POST', service: true, body: { email, password, email_confirm: true } });
  } catch (error) {
    if (error.status !== 422) throw error;
    const list = await supabase('/auth/v1/admin/users?page=1&per_page=100', { service: true });
    const existing = (list.users || []).find(user => user.email?.toLowerCase() === email.toLowerCase());
    if (!existing) throw error;
    // If the owner already created this Auth account, prove they know its
    // password before attaching the initial admin role. Never reset it here.
    const signedIn = await supabase('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
    if (signedIn.user?.id !== existing.id) throw Object.assign(new Error('البريد أو كلمة المرور لا يطابقان الحساب الموجود.'), { status: 401 });
    return existing;
  }
}
async function route(event) {
  const action = event.queryStringParameters?.action || '';
  const method = event.httpMethod;
  if (method === 'OPTIONS') return { statusCode: 204, headers: corsHeaders, body: '' };
  if (method === 'GET' && action === 'status') {
    const configured = Boolean(env('SUPABASE_URL') && env('SUPABASE_ANON_KEY') && env('SUPABASE_SERVICE_ROLE_KEY'));
    if (!configured) return response(200, { configured: false, hasAdmin: false, bootstrapReady: false });
    const cfg = config();
    return response(200, { configured: true, supabaseUrl: cfg.url, anonKey: cfg.anon, hasAdmin: await hasAdmin(), bootstrapReady: Boolean(env('ADMIN_BOOTSTRAP_TOKEN') && env('PORTFOLIO_ADMIN_EMAIL')) });
  }
  if (method === 'GET' && action === 'live-config') {
    const supabaseUrl = env('SUPABASE_URL').replace(/\/$/, '');
    const anonKey = env('SUPABASE_ANON_KEY');
    return response(200, {
      configured: Boolean(supabaseUrl && anonKey),
      ...(supabaseUrl && anonKey ? { supabaseUrl, anonKey } : {})
    });
  }
  if (method === 'GET' && action === 'content') {
    const rows = await supabase('/rest/v1/portfolio_content?select=content,updated_at&id=eq.main&limit=1', { service: true });
    return response(200, { content: rows?.[0]?.content || null, updatedAt: rows?.[0]?.updated_at || null });
  }

  const input = parseBody(event);
  if (method === 'POST' && action === 'bootstrap') {
    if (!env('ADMIN_BOOTSTRAP_TOKEN') || !env('PORTFOLIO_ADMIN_EMAIL') || !constantTimeEqual(input.bootstrapToken, env('ADMIN_BOOTSTRAP_TOKEN')) || String(input.email || '').toLowerCase() !== env('PORTFOLIO_ADMIN_EMAIL').toLowerCase()) {
      return response(403, { error: 'تعذّر التحقق من بيانات التهيئة الأولى.' });
    }
    if (!input.password || String(input.password).length < 8) return response(400, { error: 'كلمة المرور يجب أن تتكوّن من 8 أحرف على الأقل.' });
    if (await hasAdmin()) return response(409, { error: 'تم إنشاء حساب المسؤول مسبقاً. سجّل الدخول بدلاً من ذلك.' });
    const user = await createAuthUser(env('PORTFOLIO_ADMIN_EMAIL'), String(input.password));
    await supabase('/rest/v1/user_permissions', { method: 'POST', service: true, body: { user_id: user.id, email: env('PORTFOLIO_ADMIN_EMAIL'), role: 'admin', permissions: PERMISSIONS }, prefer: 'resolution=merge-duplicates,return=minimal' });
    return response(201, { ok: true, message: 'تم إنشاء حساب المسؤول. احذف ADMIN_BOOTSTRAP_TOKEN من متغيرات Netlify بعد نجاح تسجيل الدخول.' });
  }

  const { token, user, access } = await verifyUser(event);
  if (method === 'GET' && action === 'me') {
    if (!access) return response(403, { error: 'هذا الحساب لا يملك صلاحية لوحة التحكم.' });
    return response(200, { user: { id: user.id, email: user.email }, role: access.role, permissions: access.permissions || [] });
  }
  if (!access) return response(403, { error: 'هذا الحساب لا يملك صلاحية لوحة التحكم.' });

  if (method === 'POST' && action === 'translate') {
    const section = String(input.section || '');
    const allowed = new Set(sanitizePermissions(access.permissions));
    if (access.role !== 'admin' && !allowed.has(section)) return response(403, { error: 'ليس لديك صلاحية ترجمة هذا القسم.' });
    const text = String(input.text || '').trim();
    if (!text) return response(400, { error: 'أدخل نصاً عربياً لترجمته.' });
    if (text.length > 4500) return response(413, { error: 'قسّم النص إلى مقاطع أقصر من 4500 حرف.' });
    const apiKey = env('GOOGLE_TRANSLATE_API_KEY');
    if (!apiKey) return response(503, { error: 'الترجمة التلقائية غير مفعّلة بعد. أضف GOOGLE_TRANSLATE_API_KEY في إعدادات Netlify.' });
    let providerResult;
    try {
      const translated = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source: 'ar', target: 'en', format: 'text' })
      });
      if (!translated.ok) return response(502, { error: 'تعذرت خدمة الترجمة حالياً. حاول مجدداً بعد قليل.' });
      providerResult = await translated.json();
    } catch {
      return response(502, { error: 'تعذر الاتصال بخدمة الترجمة حالياً.' });
    }
    let output = String(providerResult?.data?.translations?.[0]?.translatedText || '').trim();
    if (!output) return response(502, { error: 'لم تُرجع خدمة الترجمة نصاً صالحاً.' });
    output = output.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/gi, "'");
    return response(200, { translation: output });
  }

  if (method === 'GET' && action === 'content') {
    const rows = await supabase('/rest/v1/portfolio_content?select=content,updated_at&id=eq.main&limit=1', { service: true });
    return response(200, { content: rows?.[0]?.content || null, updatedAt: rows?.[0]?.updated_at || null });
  }
  if (method === 'PUT' && action === 'content') {
    const rows = await supabase('/rest/v1/portfolio_content?select=content&id=eq.main&limit=1', { service: true });
    const existing = rows?.[0]?.content || {};
    let published;
    if (access.role === 'admin') {
      const incoming = input.content;
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return response(400, { error: 'صيغة المحتوى غير صالحة.' });
      published = incoming;
    } else {
      const sections = input.sections;
      if (!sections || typeof sections !== 'object' || Array.isArray(sections)) return response(400, { error: 'أرسل التعديلات على شكل أقسام.' });
      const allowed = new Set(sanitizePermissions(access.permissions));
      const requested = Object.keys(sections);
      const denied = requested.filter(key => !allowed.has(key));
      if (denied.length) return response(403, { error: `لا تملك صلاحية تعديل: ${denied.join(', ')}` });
      published = { ...existing, ...sections };
    }
    if (JSON.stringify(published).length > 3_500_000) return response(413, { error: 'حجم المحتوى كبير جداً؛ قلّل أحجام الصور.' });
    await supabase('/rest/v1/portfolio_content', { method: 'POST', service: true, body: { id: 'main', content: published, updated_by: user.id, updated_at: new Date().toISOString() }, prefer: 'resolution=merge-duplicates,return=minimal' });
    return response(200, { ok: true });
  }
  if (method === 'GET' && action === 'users') {
    requireAdmin(access);
    const users = await supabase('/rest/v1/user_permissions?select=user_id,email,role,permissions,created_at&order=created_at.asc', { service: true });
    return response(200, { users });
  }
  if (method === 'POST' && action === 'users') {
    requireAdmin(access);
    const email = String(input.email || '').trim().toLowerCase();
    const password = String(input.password || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return response(400, { error: 'أدخل بريداً إلكترونياً صالحاً.' });
    if (password.length < 12) return response(400, { error: 'استخدم كلمة مرور مؤقتة لا تقل عن 12 حرفاً.' });
    const userCreated = await supabase('/auth/v1/admin/users', { method: 'POST', service: true, body: { email, password, email_confirm: true } });
    try {
      await supabase('/rest/v1/user_permissions', { method: 'POST', service: true, body: { user_id: userCreated.id, email, role: 'editor', permissions: sanitizePermissions(input.permissions) }, prefer: 'resolution=merge-duplicates,return=minimal' });
    } catch (error) {
      await supabase(`/auth/v1/admin/users/${encodeURIComponent(userCreated.id)}`, { method: 'DELETE', service: true });
      throw error;
    }
    return response(201, { ok: true, message: 'تم إنشاء الحساب. شارك كلمة المرور المؤقتة مع العضو عبر قناة آمنة.' });
  }
  if (method === 'PATCH' && action === 'users') {
    requireAdmin(access);
    const targetId = String(input.userId || '');
    if (!targetId) return response(400, { error: 'معرّف الحساب مطلوب.' });
    const rows = await supabase(`/rest/v1/user_permissions?select=user_id,role&user_id=eq.${encodeURIComponent(targetId)}&limit=1`, { service: true });
    if (!rows.length) return response(404, { error: 'الحساب غير موجود.' });
    if (targetId === user.id && input.role !== 'admin') return response(400, { error: 'لا يمكنك إزالة صلاحية المسؤول عن حسابك الحالي.' });
    const patch = { permissions: sanitizePermissions(input.permissions) };
    if (rows[0].role !== 'admin') patch.role = 'editor';
    await supabase(`/rest/v1/user_permissions?user_id=eq.${encodeURIComponent(targetId)}`, { method: 'PATCH', service: true, body: patch, prefer: 'return=minimal' });
    return response(200, { ok: true });
  }
  if (method === 'DELETE' && action === 'users') {
    requireAdmin(access);
    const targetId = String(input.userId || '');
    if (!targetId || targetId === user.id) return response(400, { error: 'لا يمكن حذف حسابك الحالي.' });
    await supabase(`/auth/v1/admin/users/${encodeURIComponent(targetId)}`, { method: 'DELETE', service: true });
    return response(200, { ok: true });
  }
  if (method === 'PUT' && action === 'password') {
    if (String(input.password || '').length < 12) return response(400, { error: 'كلمة المرور الجديدة يجب أن تتكوّن من 12 حرفاً على الأقل.' });
    await supabase('/auth/v1/user', { method: 'PUT', token, body: { password: String(input.password) } });
    return response(200, { ok: true });
  }
  return response(404, { error: 'الإجراء المطلوب غير متاح.' });
}

exports.handler = async event => {
  try { return await route(event); }
  catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
    // Log only safe upstream diagnostics; never log request bodies, tokens, messages, or env values.
    const action = event.queryStringParameters?.action || 'unknown';
    const upstream = error.upstream;
    console.error('Admin API request failed', {
      action, status,
      upstreamService: upstream?.service,
      upstreamStatus: upstream?.status,
      upstreamCode: upstream?.code,
      upstreamResource: upstream?.resource
    });
    const safeMessage = action === 'status' && upstream?.service === 'supabase' && status === 404
      ? 'تعذر الوصول إلى جدول صلاحيات لوحة التحكم عبر Supabase REST. تحقق من رابط المشروع ومخطط public وصلاحيات service_role.'
      : status === 401 ? 'بيانات الدخول غير صحيحة أو انتهت الجلسة.'
        : status === 403 ? 'ليس لديك صلاحية تنفيذ هذا الإجراء.'
          : status === 404 ? 'المورد المطلوب غير موجود.'
            : status === 422 ? 'البيانات غير مقبولة؛ تحقق من البريد وكلمة المرور.'
              : status >= 500 ? 'حدث خطأ بالخادم. راجع إعدادات Supabase وNetlify.'
                : 'الطلب غير صالح.';
    const payload = { error: safeMessage };
    if (upstream?.code) payload.code = upstream.code;
    if (upstream?.resource) payload.resource = upstream.resource;
    return response(status, payload);
  }
};
